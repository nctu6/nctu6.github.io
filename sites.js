// Both views use the same directory links. The full list also works without JS.
(() => {
  const nav = document.querySelector(".directory");
  const button = nav.querySelector("button");
  const panel = nav.querySelector("#site-links");
  const search = panel.querySelector("input");
  const status = panel.querySelector('[role="status"]');
  const results = panel.querySelector("#site-results");
  const label = button.querySelector("small");
  const links = [...results.querySelectorAll("a")];
  const sections = links.map(link => document.getElementById(link.getAttribute("href").slice(1)));
  const normalize = value => value.normalize("NFKC").trim().toLowerCase();
  const sites = links.filter(link => link.dataset.domain).map(link => ({
    link,
    number: Number(link.querySelector("span").textContent),
    text: normalize(link.dataset.names + " " + link.dataset.domain)
  }));
  const extras = links.filter(link => !link.dataset.domain);
  const en = document.documentElement.lang === "en";
  const views = document.querySelector(".view-switch");
  const atlas = document.querySelector(".atlas");
  const field = document.querySelector(".star-field");
  const viewport = document.querySelector(".sky-window");
  const chart = document.querySelector(".sky-map");
  const home = document.querySelector(".recenter");
  const night = document.querySelector(".night");
  const lines = document.querySelector(".star-lines");
  const back = document.querySelector(".back-sky");
  const skySearch = document.querySelector(".star-search input");
  const skyStatus = document.querySelector(".sky-bar [role=status]");
  const inSky = () => document.body.classList.contains("sky-view");
  let current;
  let selectedGroup = null;
  button.hidden = false;
  search.parentElement.hidden = false;

  function revealCurrent() {
    if (!current || !results.clientHeight || results.classList.contains("filtering")) return;
    const item = current.getBoundingClientRect();
    const box = results.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) {
      results.scrollTop += item.top - box.top - (box.height - item.height) / 2;
    }
  }

  function matches(value) {
    const raw = normalize(value);
    const query = raw.includes(".") ? raw.replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0] : raw;
    const number = /^#?\d+$/.test(query) ? Number(query.replace("#", "")) : null;
    return sites.filter(site => number === null ? site.text.includes(query) : site.number === number);
  }

  function message(count) {
    if (count) return en ? count + (count === 1 ? " site" : " sites") : "找到 " + count + " 個作品";
    return en ? "No sites found. Try another search." : "找不到作品，請換個關鍵字。";
  }

  function filterSites() {
    const query = search.value.trim();
    const hits = new Set(matches(query));
    for (const site of sites) site.link.hidden = !hits.has(site);
    for (const link of extras) link.hidden = !!query;
    results.classList.toggle("filtering", !!query);
    results.scrollTop = 0;
    status.textContent = query ? message(hits.size) : "";
    if (!query) revealCurrent();
  }

  function clearSearch() {
    if (!search.value) return;
    search.value = "";
    filterSites();
  }

  function setOpen(open) {
    button.setAttribute("aria-expanded", String(open));
    if (open) {
      panel.scrollIntoView({block:"nearest"});
      revealCurrent();
    }
  }

  search.addEventListener("input", filterSites);
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", event => {
    if (results.contains(event.target) && event.target.closest("a")) clearSearch();
    if (!nav.contains(event.target) || event.target.closest("a")) setOpen(false);
  });
  nav.addEventListener("focusout", event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
  });
  nav.addEventListener("keydown", event => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter" && event.target === search && search.value.trim()) {
      event.preventDefault();
      sites.find(site => !site.link.hidden)?.link.click();
    } else if (event.key === "Escape" && search.value) {
      event.preventDefault();
      clearSearch();
      search.focus({preventScroll:true});
    } else if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      button.focus({preventScroll:true});
    }
  });

  function updateCurrent() {
    if (inSky()) return;
    const threshold = button.offsetHeight ? nav.getBoundingClientRect().bottom + 36 : 120;
    let i = 0;
    while (i + 1 < sections.length && sections[i + 1].getBoundingClientRect().top <= threshold) i++;
    if (links[i] === current) return;
    current?.removeAttribute("aria-current");
    current = links[i];
    current.setAttribute("aria-current", "location");
    label.textContent = current.textContent.trim();
    revealCurrent();
  }

  window.addEventListener("scroll", updateCurrent, {passive:true});
  window.addEventListener("resize", () => {
    if (!button.offsetHeight) setOpen(false);
    updateCurrent();
  });
  function part(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function star(site) {
    const destination = document.getElementById(site.link.getAttribute("href").slice(1)).querySelector("h2 a");
    const a = part("a", "star");
    a.href = destination.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", site.link.textContent + " · " + site.link.dataset.domain);
    const name = part("span", "star-name", destination.textContent);
    name.prepend(part("b", "", String(site.number).padStart(2,"0")));
    a.append(part("i","spark"), name, part("span","star-domain",site.link.dataset.domain));
    return a;
  }

  // Fixed board ranges keep a site's constellation stable as new sites launch.
  // The final group includes the 101st site.
  const groupOf = site => Math.min(9, Math.floor((site.number - 1) / 10));
  function cluster(group, members) {
    const btn = part("button", "cluster");
    btn.type = "button";
    btn.dataset.group = group;
    const shape = part("span", "cluster-shape");
    for (const site of members) {
      const point = part("i", "spark");
      point.style.left = (6 + (site.number - group * 10 - 1) * 8.8) + "%";
      point.style.top = (50 + Math.sin(site.number * 1.35) * 32) + "%";
      shape.append(point);
    }
    btn.append(shape, part("span", "star-name", String(group * 10 + 1).padStart(2,"0") + " – " + (group === 9 ? 101 : group * 10)));
    btn.addEventListener("click", () => {
      selectedGroup = group;
      renderSky();
      field.querySelector("a").focus({preventScroll:true});
    });
    return btn;
  }

  function renderSky() {
    stopDrag();
    panTo(0, 0);
    const hits = matches(skySearch.value);
    const groups = new Map();
    for (const site of hits) {
      const group = groupOf(site);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(site);
    }
    const overview = selectedGroup === null && groups.size > 1 && (!skySearch.value.trim() || hits.length > 11);
    const visible = groups.get(selectedGroup) || hits;
    const nodes = overview ? [...groups].map(([group, members]) => cluster(group, members)) : visible.map(star);
    atlas.classList.toggle("dense", overview || nodes.length > 4);
    back.hidden = selectedGroup === null;
    field.replaceChildren(...nodes);
    skyStatus.textContent = skySearch.value.trim() ? message(hits.length) : "";
    paintSky();
  }

  function resetGroup() {
    selectedGroup = null;
    renderSky();
  }

  back.addEventListener("click", () => {
    const previous = selectedGroup;
    resetGroup();
    field.querySelector('[data-group="' + previous + '"]')?.focus();
  });
  skySearch.addEventListener("input", resetGroup);
  skySearch.addEventListener("keydown", event => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter" && skySearch.value.trim()) {
      event.preventDefault();
      field.firstElementChild?.click();
    } else if (event.key === "Escape") {
      event.preventDefault();
      skySearch.value = "";
      resetGroup();
    }
  });

  function switchView() {
    const hash = window.location?.hash || "";
    const sky = !hash || hash === "#stars";
    if (sky !== inSky()) {
      if (sky) skySearch.value = search.value;
      else search.value = skySearch.value;
    }
    document.body.classList.toggle("sky-view", sky);
    for (const link of views.querySelectorAll("a")) {
      link.setAttribute("aria-current", String(link.getAttribute("href") === (sky ? "#stars" : "#directory")));
    }
    if (sky) {
      setOpen(false);
      resetGroup();
    } else {
      stopDrag();
      panTo(0, 0);
      filterSites();
      if (hash && hash !== "#directory") document.getElementById(hash.slice(1))?.scrollIntoView?.();
      updateCurrent();
    }
    if (sky || hash === "#directory") window.scrollTo?.(0,0);
  }

  // Move the links and their paths as a single layer. Never repaint the sky on pointermove.
  let x = 0, y = 0, drag = null, blockClick = false;
  function panTo(nextX, nextY, smooth = false) {
    const dx = viewport.clientWidth * .44;
    const dy = viewport.clientHeight * .44;
    const bottom = Math.min(0, viewport.clientHeight - chart.offsetHeight);
    x = Math.round(Math.max(-dx, Math.min(dx, nextX))) || 0;
    y = Math.round(Math.max(bottom - dy, Math.min(dy, nextY))) || 0;
    document.body.classList.toggle("centering", smooth);
    atlas.classList.toggle("panned", x !== 0 || y !== 0);
    chart.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    night.style.transform = "translate3d(" + x * .14 + "px," + Math.max(-dy,y) * .14 + "px,0)";
  }

  function stopDrag() {
    drag = null;
    viewport.classList.remove("dragging");
  }
  viewport.addEventListener("dragstart", event => {
    if (inSky()) event.preventDefault();
  });
  viewport.addEventListener("pointerdown", event => {
    if (!inSky() || !event.isPrimary || event.button !== 0) return;
    blockClick = false;
    if (event.target.closest(".back-sky")) return;
    drag = { id:event.pointerId, startX:event.clientX, startY:event.clientY, x, y };
    // Capture on the original target so a stationary tap still activates the correct link.
    event.target.setPointerCapture?.(event.pointerId);
  });
  viewport.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
    if (!blockClick && Math.hypot(dx,dy) < 6) return;
    blockClick = true;
    viewport.classList.add("dragging");
    panTo(drag.x + dx, drag.y + dy);
  });
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) {
    viewport.addEventListener(type, event => {
      if (drag?.id === event.pointerId) stopDrag();
    });
  }
  viewport.addEventListener("click", event => {
    if (inSky() && blockClick && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
    blockClick = false;
  }, true);
  viewport.addEventListener("wheel", event => {
    if (!inSky() || event.ctrlKey || event.metaKey || !event.cancelable) return;
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
    event.preventDefault();
    panTo(x - event.deltaX * scale, y - event.deltaY * scale);
  }, { passive:false });
  function recenter() {
    stopDrag();
    panTo(0,0,true);
  }
  home.addEventListener("click", recenter);
  viewport.addEventListener("keydown", event => {
    if (!inSky() || event.altKey || event.metaKey || event.ctrlKey) return;
    const step = {ArrowLeft:[64,0],ArrowRight:[-64,0],ArrowUp:[0,64],ArrowDown:[0,-64]}[event.key];
    if (event.key === "Home") recenter();
    else if (step) panTo(x + step[0], y + step[1]);
    else return;
    event.preventDefault();
  });
  field.addEventListener("focusin", event => {
    if (drag || !event.target.matches(":focus-visible")) return;
    const rect = event.target.getBoundingClientRect(), box = viewport.getBoundingClientRect();
    const adjust = (start,end) => Math.max(0,start) - Math.max(0,end);
    panTo(x + adjust(box.left+6-rect.left,rect.right-box.right+6),
          y + adjust(box.top+6-rect.top,rect.bottom-box.bottom+6));
  });

  function canvasPen(canvas) {
    const scale = Math.min(2,window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    const pen = canvas.getContext("2d");
    pen?.scale(scale, scale);
    return pen;
  }
  function paintSky() {
    if (!inSky() || !night.clientWidth) return;
    panTo(x,y);
    let w = night.clientWidth, h = night.clientHeight;
    let pen = canvasPen(night);
    if (!pen) return;
    let seed = 124;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    function dot(x,y,r,color) {
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(x,y,r,0,Math.PI*2);
      pen.fill();
    }
    function glow(x,y,r,color) {
      const light = pen.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0, color);
      light.addColorStop(1, "transparent");
      dot(x,y,r,light);
    }
    function connect(points, color, width) {
      pen.strokeStyle = color;
      pen.lineWidth = width;
      pen.beginPath();
      for (const [x,y] of points) pen.lineTo(x,y);
      pen.stroke();
    }
    // A repeatable field of faint stars and a diagonal band of stardust.
    for (let i=0; i<w*h/345; i++) {
      const x = random()*w;
      const y = i%2 ? random()*h : h*(.88 - .8*x/w + (random()+random()+random()-1.5)*.28);
      const bright = random()**5;
      pen.globalAlpha = .22 + .75*random();
      dot(x,y,.3+bright, i%8 ? "#dce5ff" : "#ffc38f");
      if (bright>.9) glow(x,y,7,"#95bcff80");
    }
    pen.globalAlpha = 1;
    // Faint asterisms around the perimeter frame the interactive stars.
    for (let i=0; i<11; i++) {
      let x = i<6 ? w*(i%2 ? .91 : .03) : w*random();
      let y = i<6 ? h*random() : h*(i%2 ? .91 : .09);
      const points = [];
      for (let j=0;j<6;j++) {
        points.push([x,y]);
        dot(x,y,random()*1.6+.6, j===2 ? "#f3cba7b0" : "#b9ccff9c");
        x += (random()-.46)*Math.min(165,w/4);
        y += (random()-.46)*Math.min(145,h/5);
      }
      connect(points,"#99baff35",.8);
    }
    pen = canvasPen(lines);
    if (!pen) return;
    const frame = lines.getBoundingClientRect();
    w = lines.clientWidth;
    h = lines.clientHeight;
    const center = el => {
      const rect = el.getBoundingClientRect();
      return [rect.left + rect.width/2 - frame.left, rect.top + rect.height/2 - frame.top];
    };
    const groups = field.querySelectorAll(".cluster");
    if (groups.length) {
      for (const group of groups) connect([...group.querySelectorAll(".spark")].map(center),"#c3ddffbb",1.3);
    } else {
      const points = [...field.querySelectorAll(".spark")].map(center);
      if (atlas.classList.contains("dense")) {
        connect(points, "#aecfff82",1.3);
      } else if (points.length) {
        const moon = center(atlas.querySelector(".moon"));
        pen.setLineDash([2,6]);
        for (const point of points) connect([point,moon],"#a2c9ff67",1);
        pen.setLineDash([]);
        // Bend the main path around the title and leave room for site labels.
        const titleBottom = atlas.querySelector(".headline").getBoundingClientRect().bottom - frame.top;
        for (let i=1;i<points.length;i++) {
          const [x,y] = points[i-1], [u,v] = points[i];
          let join = [(x+u)/2, Math.min(y,v)-Math.min(44,h*.05)];
          const path = [[x,y]];
          if (i===2) {
            const outer = Math.min(w-14, Math.max(x,u)+Math.max(90,w*.085));
            join = [outer,(v+y)/2];
            if (w<820) path.push([outer-6,y+12]);
          } else if (i===3) {
            join[1] = Math.max(titleBottom+20,(y+v)/2+14);
          }
          connect([...path,join,[u,v]],"#c7deff8c",1.25);
          glow(...join,10,"#98bfff85");
          dot(...join,1.8,"#fff1ce");
        }
      }
    }
    // Leave the glyphs clear even when a translated title wraps onto more lines.
    for (const text of atlas.querySelectorAll(".star-name, .star-domain, .headline h1, .headline p")) {
      const rect = text.getBoundingClientRect();
      pen.clearRect(rect.left-frame.left-3,rect.top-frame.top-1,rect.width+6,rect.height+2);
    }
  }
  if (window.ResizeObserver) {
    const observer = new window.ResizeObserver(paintSky);
    observer.observe(atlas);
    observer.observe(field);
    observer.observe(viewport);
  }
  views.hidden = false;
  window.addEventListener("hashchange", switchView);
  switchView();
})();
