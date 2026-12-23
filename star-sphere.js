// Looking out from just inside a celestial sphere. Right, down and forward
// are +X, +Y and +Z. A stereographic lens keeps the sky continuous past 90°.
function createStarSphere({ viewport, chart, field, atlas, home, night, lines, inSky }) {
  const eye = .16, tau = 2 * Math.PI, identity = [0,0,0,1];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const unit = a => {
    const n = Math.hypot(...a);
    return a.map(v => v/n);
  };
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v, z*u-x*w, x*v-y*u];
  function rotation(a, b) {
    const dot = a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
    if (dot < -.99999999) return [...unit(cross(a, Math.abs(a[0]) < .9 ? [1,0,0] : [0,1,0])),0];
    return unit([...cross(a,b), 1+dot]);
  }
  function multiply([x,y,z,w], [a,b,c,d]) {
    return unit([w*a+x*d+y*c-z*b, w*b+y*d+z*a-x*c, w*c+z*d+x*b-y*a, w*d-x*a-y*b-z*c]);
  }
  // Compute the camera basis once per frame, not once per star.
  function basis([x,y,z,w]) {
    return [1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w),
            2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w),
            2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)];
  }

  let width, height, focal, orientation = identity, zoom = 1, matrix = basis(identity);
  let targets = [], paths = [], horizon = [], background, foreground;
  let frame = 0, returning = null;
  const percent = home.querySelector(".zoom-level");
  const hero = chart.querySelector(".hero");

  // Intersect a screen ray with the sphere at the selected object's radius.
  // The offset eye gives nearby objects more parallax than distant stars.
  function ray(x,y,radius=1) {
    const u = (x-width/2)/(2*focal*zoom), v = (y-height/2)/(2*focal*zoom);
    const k = 2/(1+u*u+v*v), z = k-1;
    const t = Math.sqrt(radius*radius-eye*eye*(1-z*z))-eye*z;
    return [u*k*t, v*k*t, z*t+eye];
  }
  function project([x,y,z]) {
    const m = matrix;
    const a = m[0]*x + m[1]*y + m[2]*z;
    const b = m[3]*x + m[4]*y + m[5]*z;
    const c = m[6]*x + m[7]*y + m[8]*z - eye;
    const distance = Math.sqrt(a*a+b*b+c*c);
    const k = 2*focal*zoom/Math.max(.00001,distance+c);
    return { x:width/2+a*k, y:height/2+b*k, size:k/focal, distance, rear:c/distance < -.96 };
  }
  function steer(oldPoint, newPoint, ratio=1, radius=1) {
    returning = null;
    const from = unit(ray(oldPoint.x,oldPoint.y,radius));
    zoom = clamp(zoom*ratio,.5,3);
    const to = unit(ray(newPoint.x,newPoint.y,radius));
    orientation = multiply(rotation(from,to),orientation);
    redraw();
  }
  function radiusAt(point) {
    let best = 70, radius = 1;
    for (const node of targets) {
      const p = project(node.world);
      const distance = Math.hypot(point.x-p.x,point.y-p.y);
      if (!p.rear && distance<best) {
        best = distance;
        radius = node.radius;
      }
    }
    return radius;
  }

  // A repeatable volume of stars and dust, with more stars along an inclined belt.
  let seed = 124;
  const random = () => (seed = seed*16807 % 2147483647)/2147483647;
  function spherical(lon,lat,r=1) {
    const x = Math.sin(lon)*Math.cos(lat), y = Math.sin(lat);
    return [r*(x*.83+y*.558),r*(y*.83-x*.558),r*Math.cos(lon)*Math.cos(lat)];
  }
  const stars = [], clouds = [], figures = [];
  function populate() {
    for (let i=0;i<11500;i++) {
      const lon = random()*tau;
      const band = i%2 === 0;
      const lat = band ? (random()+random()+random()-1.5)*.32-.13 : Math.asin(random()*2-1);
      const brightness = random()**5;
      stars.push({
        point:spherical(lon,lat,1.3+random()*3.7),
        radius:(.34+brightness*.97)*(band ? .68 : 1),
        light:(.24+random()*.72)*(band ? .72 : 1),
        color: i%13===0 ? "#ffd3aa" : i%3===0 ? "#afcaff" : "#e9f3ff"
      });
    }
    for (let i=0;i<220;i++) {
      const lon = random()*tau;
      const lat = (random()+random()-1)*.26-.13;
      clouds.push({point:spherical(lon,lat,2.7),radius:.055+random()*.26,
        color:i%5===0 ? "#765bc7" : i%3===0 ? "#458bbd" : "#4752a3"});
    }
    // Decorative asterisms around the whole dome, including behind the viewer.
    for (let i=0;i<58;i++) {
      const a = i*2.39996, b = Math.asin(2*(i+.5)/58-1);
      const points = [];
      let x=-.15, y=0;
      for (let j=0;j<7;j++) {
        const offset = j===5 && i%2 ? -.11 : 0;
        x += .032+random()*.041;
        y = y*.48+(random()-.5)*.19;
        points.push(spherical(a+(x+offset)/Math.max(.35,Math.cos(b)),b+y,2.15));
      }
      figures.push(points);
    }
  }
  function setupCanvas(canvas) {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth*dpr);
    canvas.height = Math.round(canvas.clientHeight*dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr,dpr);
    const box = viewport.getBoundingClientRect(), rect = canvas.getBoundingClientRect();
    ctx.translate(box.left-rect.left,box.top-rect.top);
    return ctx;
  }
  function dot(ctx,p,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x,p.y,r,0,tau);
    ctx.fill();
  }
  const sprites = new Map();
  function glow(ctx,p,r,color) {
    if (!sprites.has(color)) {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = 96;
      const pen = sprite.getContext("2d");
      const light = pen.createRadialGradient(48,48,0,48,48,48);
      light.addColorStop(0,color);
      light.addColorStop(.33,color+"70");
      light.addColorStop(1,color+"00");
      pen.fillStyle = light;
      pen.fillRect(0,0,96,96);
      sprites.set(color,sprite);
    }
    ctx.drawImage(sprites.get(color),p.x-r,p.y-r,r*2,r*2);
  }
  function stroke(ctx,points,color,weight) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    let previous;
    for (const p of points) {
      if (!p.rear && previous && Math.hypot(p.x-previous.x,p.y-previous.y)<focal*zoom*1.8) {
        ctx.lineTo(p.x,p.y);
      } else ctx.moveTo(p.x,p.y);
      previous = p.rear ? null : p;
    }
    ctx.stroke();
  }
  function paintNight(ctx) {
    const margin = 155;
    const visible = (p,r=0) => !p.rear && p.x>=-r && p.x<=width+r &&
      p.y>=-margin-r && p.y<=height+margin+r;
    ctx.clearRect(-1,-margin,width+2,height+2*margin);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = .065;
    for (const cloud of clouds) {
      const p = project(cloud.point), r = Math.min(focal*.8, cloud.radius*focal*p.size*2.7);
      if (visible(p,r)) glow(ctx,p,r,cloud.color);
    }
    for (const star of stars) {
      const p = project(star.point);
      if (!visible(p,4)) continue;
      const r = star.radius*clamp(Math.sqrt(p.size*2.7),.72,1.6);
      ctx.globalAlpha = star.light;
      if (r>1.15) glow(ctx,p,r*5,"#779ff2");
      dot(ctx,p,r,star.color);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    for (const shape of figures) {
      const points = shape.map(project);
      stroke(ctx,points,"#a9c8f34a",.85);
      points.forEach((p,i) => {
        if (!visible(p,10)) return;
        if (i===2) glow(ctx,p,8,"#80a9e1");
        dot(ctx,p,i===2 ? 1.95 : 1.2,i===5 ? "#ffd3a6" : "#c6dcffcc");
      });
    }
    const rim = horizon.map(pair => project(pair[0]));
    stroke(ctx,rim,"#81abff0d",13);
    stroke(ctx,rim,"#abceff66",1);
    ctx.font = "600 11px system-ui";
    ctx.textAlign = "center";
    ctx.fillStyle = "#b6d2f1";
    for (let i=0;i<180;i++) {
      const p = rim[i];
      if (!visible(p,30)) continue;
      const end = project(horizon[i][1]);
      stroke(ctx,[p,end],"#adcfff77",1);
      if (i%45===0) {
        const name = ["N","E","S","W"][i/45];
        ctx.fillText(name,2*end.x-p.x,2*end.y-p.y+4);
      }
    }
  }
  // Use the responsive CSS layout as the camera's home view. Measure only
  // on reflow, then put the links and their connecting paths in world space.
  function layout() {
    if (!inSky() || !viewport.clientWidth || !viewport.clientHeight) return;
    width = viewport.clientWidth;
    height = viewport.clientHeight;
    focal = Math.max(width,height)*.51;
    const scale = zoom;
    zoom = 1;
    const box = viewport.getBoundingClientRect();
    const dense = atlas.classList.contains("dense");
    const items = [hero,...field.children];
    for (const el of items) el.style.transform = "";
    function center(el) {
      const rect = el.getBoundingClientRect();
      return {x:rect.left+rect.width/2-box.left, y:rect.top+rect.height/2-box.top};
    }
    targets = items.map((el,i) => {
      const anchor = i===0 ? el.querySelector(dense ? "h1" : ".moon") :
        el.querySelector(".cluster-shape") || el.querySelector(".spark");
      const {x,y} = center(anchor);
      const radius = i===0 ? .8 : 1+(i*7%5)*.105;
      const rect = el.getBoundingClientRect();
      el.style.transformOrigin = (x+box.left-rect.left)+"px "+(y+box.top-rect.top)+"px";
      const world = ray(x,y,radius);
      const distance = Math.hypot(world[0],world[1],world[2]-eye);
      const labels = [...el.querySelectorAll(".star-name,.star-domain,h1,p")].map(label => {
        const r = label.getBoundingClientRect();
        return [r.left-box.left-x-3,r.top-box.top-y-1,r.width+6,r.height+2];
      });
      return {el,x,y,radius,world,rect,distance,labels};
    });
    paths = [];
    const [moon,...nodes] = targets;
    if (dense) {
      if (!field.querySelector(".cluster")) paths.push(nodes.map(node => node.world));
    } else {
      for (let i=1;i<nodes.length;i++) {
        const a = nodes[i-1], b = nodes[i];
        let x = (a.x+b.x)/2, y = Math.min(a.y,b.y)-Math.min(44,height*.05);
        if (i===2) {
          x = Math.min(width-14,Math.max(a.x,b.x)+Math.max(90,width*.085));
          y = (a.y+b.y)/2;
        } else if (i===3) {
          y = Math.max(moon.rect.bottom-box.top+20,(a.y+b.y)/2+14);
        }
        const path = [a.world];
        if (i===2 && width<820) path.push(ray(x-6,a.y+12,1.25));
        paths.push([...path,ray(x,y,1.25),b.world]);
      }
    }
    const [ ,dy,dz] = ray(width/2,height*.965,3);
    const tilt = Math.atan2(dy,dz);
    horizon = Array.from({length:181},(_,i) => {
      const a = tau*i/180, s = Math.sin(a), c = Math.cos(a);
      const point = h => [3*s, 3*c*Math.sin(tilt)+h*Math.cos(tilt), 3*c*Math.cos(tilt)-h*Math.sin(tilt)];
      return [point(0),point((i%45===0 ? 11 : i%5===0 ? 6 : 3)*3/focal)];
    });
    zoom = scale;
    background = setupCanvas(night);
    foreground = setupCanvas(lines);
    if (background && !stars.length) populate();
    draw();
  }

  function draw() {
    matrix = basis(orientation);
    const changed = Math.abs(orientation[3])<.99999999 || Math.abs(zoom-1)>.00001;
    atlas.classList.toggle("panned",changed);
    atlas.classList.toggle("wide",zoom<.78);
    const level = Math.round(zoom*100)+"%";
    if (percent.textContent!==level) {
      percent.textContent = level;
      percent.hidden = level==="100%";
    }
    if (!targets.length || !inSky()) return;
    if (background) paintNight(background);
    for (const node of targets) {
      const p = project(node.world);
      const scale = clamp(Math.pow(zoom*node.distance/p.distance,.7),.6,1.65);
      const dx = p.rear ? -2*width-node.x : p.x-node.x;
      const dy = p.rear ? -2*height-node.y : p.y-node.y;
      node.el.style.transform = "translate3d("+dx+"px,"+dy+"px,0) scale("+scale+")";
      node.current = p;
      node.scale = scale;
    }
    const ctx = foreground;
    if (!ctx) return;
    ctx.clearRect(0,0,width,height);
    if (!atlas.classList.contains("dense")) {
      ctx.setLineDash([2,6]);
      for (const node of targets.slice(1)) stroke(ctx,[targets[0].current,node.current],"#9fc5ff75",1);
      ctx.setLineDash([]);
    }
    for (const path of paths) {
      const points = path.map(project);
      stroke(ctx,points,"#c7deff9c",1.25);
      for (const p of points.slice(1,-1)) {
        if (p.rear) continue;
        glow(ctx,p,10,"#7893d6");
        dot(ctx,p,1.8,"#fff1ce");
      }
    }
    // Keep lines behind the labels; the stars and moon remain connected.
    for (const {current:p,scale,labels} of targets) {
      for (const [dx,dy,w,h] of labels) ctx.clearRect(p.x+dx*scale,p.y+dy*scale,w*scale,h*scale);
    }
  }
  function animate(now) {
    frame = 0;
    if (returning) {
      returning.start ??= now;
      const t = Math.min(1,(now-returning.start)/340);
      const f = (1-t)**3;
      orientation = unit(returning.pose.map((v,i) => v*f+identity[i]*(1-f)));
      zoom = 1+(returning.zoom-1)*f;
      if (t===1) returning = null;
    }
    draw();
    if (returning) redraw();
  }
  function redraw() {
    if (!window.requestAnimationFrame) return draw();
    if (!frame) frame = window.requestAnimationFrame(animate);
  }
  function reset(smooth=false) {
    pointers.clear();
    viewport.classList.remove("dragging");
    gesture = null;
    if (smooth && window.requestAnimationFrame && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      returning = {pose:orientation[3]<0 ? orientation.map(n => -n) : orientation,zoom};
      redraw();
    } else {
      returning = null;
      orientation = identity;
      zoom = 1;
      draw();
    }
  }
  const pointers = new Map();
  let gesture = null, previous, radius, blockClick = false;
  function position(event) {
    const box = viewport.getBoundingClientRect();
    return Number.isFinite(event.clientX) && Number.isFinite(event.clientY) ?
      {x:event.clientX-box.left,y:event.clientY-box.top} : {x:width/2,y:height/2};
  }
  function midpoint() {
    const [a,b] = pointers.values();
    if (!b) return a;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function rebase() {
    previous = midpoint();
    radius = radiusAt(previous);
  }
  viewport.addEventListener("dragstart", event => {
    if (inSky()) event.preventDefault();
  });
  viewport.addEventListener("pointerdown", event => {
    if (!inSky() || event.button!==0 || pointers.size>=2) return;
    if (!pointers.size) blockClick = false;
    if (event.target.closest(".back-sky") || (pointers.size && event.pointerType!=="touch")) return;
    returning = null;
    gesture = null;
    pointers.set(event.pointerId,position(event));
    if (pointers.size===2) blockClick = true;
    rebase();
    // Preserve stationary link clicks and keep both fingers when a star moves away.
    event.target.setPointerCapture?.(event.pointerId);
  });
  viewport.addEventListener("pointermove", event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId,position(event));
    const next = midpoint();
    if (!blockClick && Math.hypot(next.x-previous.x,next.y-previous.y)<6) return;
    blockClick = true;
    viewport.classList.add("dragging");
    steer(previous,next,next.span ? next.span/previous.span : 1,radius);
    previous = next;
  });
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) {
    viewport.addEventListener(type,event => {
      if (!pointers.delete(event.pointerId)) return;
      if (pointers.size) rebase();
      else viewport.classList.remove("dragging");
    });
  }
  viewport.addEventListener("click",event => {
    if (inSky() && blockClick && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
  },true);

  // Chromium/Firefox deliver trackpad pinches as Ctrl+wheel. Safari delivers
  // gesture events. Touchscreens use the two captured pointers exclusively.
  viewport.addEventListener("wheel", event => {
    if (!inSky() || event.metaKey || event.target.closest(".back-sky")) return;
    if (event.cancelable) event.preventDefault();
    if (gesture || pointers.size || !event.deltaY) return;
    const step = event.deltaMode===1 ? 16 : event.deltaMode===2 ? height : 1;
    const change = -event.deltaY*step*(event.ctrlKey ? .01 : .0022);
    const p = position(event);
    steer(p,p,Math.exp(clamp(change,-.36,.36)),radiusAt(p));
  },{passive:false});
  for (const type of ["gesturestart","gesturechange","gestureend"]) {
    viewport.addEventListener(type,event => {
      if (!inSky()) return;
      event.preventDefault();
      if (type==="gestureend") { gesture = null; return; }
      if (pointers.size || !(event.scale>0)) return;
      if (type==="gesturestart") {
        const point = position(event);
        gesture = {point,scale:event.scale,radius:radiusAt(point)};
      } else if (gesture) {
        steer(gesture.point,gesture.point,event.scale/gesture.scale,gesture.radius);
        gesture.scale = event.scale;
      }
    },{passive:false});
  }
  home.addEventListener("click",() => reset(true));
  viewport.addEventListener("keydown", event => {
    if (!inSky() || event.altKey || event.metaKey || event.ctrlKey) return;
    const step = {ArrowLeft:[64,0],ArrowRight:[-64,0],ArrowUp:[0,64],ArrowDown:[0,-64]}[event.key];
    const center = {x:width/2,y:height/2};
    if (event.key==="Home" || event.key==="0") reset(true);
    else if (step) steer(center,{x:center.x+step[0],y:center.y+step[1]});
    else if (["+","=","-"].includes(event.key)) steer(center,center,event.key==="-" ? .8 : 1.25);
    else return;
    event.preventDefault();
  });
  field.addEventListener("focusin",event => {
    if (pointers.size || !event.target.matches(":focus-visible")) return;
    const node = targets.find(item => item.el===event.target);
    if (!node) return;
    const r = node.el.getBoundingClientRect(), box = viewport.getBoundingClientRect();
    if (r.left>=box.left && r.top>=box.top && r.right<=box.right && r.bottom<=box.bottom) return;
    // Tab can reach a link on the far side of the sky, even behind the camera.
    returning = null;
    orientation = rotation(unit(node.world),[0,0,1]);
    redraw();
  });
  if (window.ResizeObserver) {
    const observer = new window.ResizeObserver(layout);
    observer.observe(field);
    observer.observe(viewport);
  } else window.addEventListener("resize",layout);
  return {
    refresh() {
      targets = [];
      reset();
      hero.style.transform = "";
      if (inSky()) layout();
    }
  };
}
