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
  const lang = document.documentElement.lang;
  const en = lang === "en";
  const ja = lang === "ja";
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
    if (count) return en ? count + (count === 1 ? " site" : " sites") : ja ? count + " 件見つかりました" : "找到 " + count + " 個作品";
    return en ? "No sites found. Try another search." : ja ? "作品が見つかりません。別のキーワードを試してください。" : "找不到作品，請換個關鍵字。";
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
    const path = document.createElementNS("http://www.w3.org/2000/svg","svg");
    path.setAttribute("viewBox","0 0 100 100");
    path.setAttribute("preserveAspectRatio","none");
    path.setAttribute("aria-hidden","true");
    const line = document.createElementNS(path.namespaceURI,"polyline");
    const coords = [];
    for (const site of members) {
      const point = part("i", "spark");
      point.style.left = (6 + (site.number - group * 10 - 1) * 8.8) + "%";
      point.style.top = (50 + Math.sin(site.number * 1.35) * 32) + "%";
      coords.push(parseFloat(point.style.left)+","+parseFloat(point.style.top));
      shape.append(point);
    }
    line.setAttribute("points",coords.join(" "));
    path.append(line);
    shape.prepend(path);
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
    sphere.refresh();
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
      sphere.refresh();
      filterSites();
      if (hash && hash !== "#directory") document.getElementById(hash.slice(1))?.scrollIntoView?.();
      updateCurrent();
    }
    if (sky || hash === "#directory") window.scrollTo?.(0,0);
  }

  const sphere = createStarSphere({viewport,chart,field,atlas,home,night,lines,inSky});
  views.hidden = false;
  window.addEventListener("hashchange", switchView);
  switchView();
})();
