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
      filterSites();
      if (hash && hash !== "#directory") document.getElementById(hash.slice(1))?.scrollIntoView?.();
      updateCurrent();
    }
    if (sky || hash === "#directory") window.scrollTo?.(0,0);
  }

  const night = document.querySelector(".night");
  function paintSky() {
    if (!inSky() || !night.clientWidth) return;
    const w = night.clientWidth, h = night.clientHeight;
    const scale = Math.min(2,window.devicePixelRatio || 1);
    night.width = Math.round(w * scale);
    night.height = Math.round(h * scale);
    const pen = night.getContext("2d");
    if (!pen) return;
    pen.scale(scale, scale);
    const frame = night.getBoundingClientRect();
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
  }
  views.hidden = false;
  window.addEventListener("hashchange", switchView);
  switchView();
})();
