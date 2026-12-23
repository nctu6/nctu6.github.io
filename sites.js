// The links are always available in the HTML. Enhance them with a compact menu and scroll position.
(() => {
  const nav = document.querySelector(".directory");
  const button = nav.querySelector("button");
  const panel = nav.querySelector("#site-links");
  const label = button.querySelector("small");
  const links = [...panel.querySelectorAll("a")];
  const sections = links.map(link => document.getElementById(link.getAttribute("href").slice(1)));
  let current;
  button.hidden = false;

  function revealCurrent() {
    if (!current || !panel.clientHeight) return;
    const item = current.getBoundingClientRect();
    const box = panel.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) {
      panel.scrollTop += item.top - box.top - (box.height - item.height) / 2;
    }
  }

  function setOpen(open) {
    button.setAttribute("aria-expanded", String(open));
    if (open) {
      panel.scrollIntoView({block:"nearest"});
      revealCurrent();
    }
  }

  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", event => {
    if (!nav.contains(event.target) || event.target.closest("a")) setOpen(false);
  });
  nav.addEventListener("focusout", event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
  });
  nav.addEventListener("keydown", event => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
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
