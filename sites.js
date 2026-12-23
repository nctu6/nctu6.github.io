// Keep all links available without JavaScript. Only the directory is filtered.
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
  let current;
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

  function filterSites() {
    const raw = normalize(search.value);
    const query = raw.includes(".") ? raw.replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0] : raw;
    const number = /^#?\d+$/.test(query) ? Number(query.replace("#", "")) : null;
    let count = 0;
    for (const site of sites) {
      const match = number === null ? site.text.includes(query) : site.number === number;
      site.link.hidden = !match;
      if (match) count++;
    }
    for (const link of extras) link.hidden = !!query;
    results.classList.toggle("filtering", !!query);
    results.scrollTop = 0;
    if (!query) {
      status.textContent = "";
      revealCurrent();
    } else if (count) {
      status.textContent = en ? count + (count === 1 ? " site" : " sites") : "找到 " + count + " 個作品";
    } else {
      status.textContent = en ? "No sites found. Try another search." : "找不到作品，請換個關鍵字。";
    }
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
    const threshold = button.offsetHeight ? nav.getBoundingClientRect().bottom + 36 : 56;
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
  updateCurrent();
})();
