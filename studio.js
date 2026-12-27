// The window starts at the last train. Only a deliberate choice changes it.
(() => {
  const root = document.querySelector(".studio");
  const tabs = [...root.querySelectorAll(".chapter")];
  const scenes = [...root.querySelectorAll(".moment")];
  let current = tabs.findIndex(tab => tab.dataset.scene === root.dataset.current);

  function select(index, focus = false) {
    current = (index + tabs.length) % tabs.length;
    const name = tabs[current].dataset.scene;
    tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", String(i === current)));
    scenes.forEach(scene => scene.toggleAttribute("inert", scene.dataset.key !== name));
    if (focus) tabs[current].focus({ preventScroll: true });
    if (root.dataset.current !== name) {
      root.dataset.current = name;
      root.dispatchEvent(new Event("studiochange"));
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const jumps = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(jumps, event.key)) return;
      event.preventDefault();
      select(jumps[event.key], true);
    });
  });

  let start;
  root.addEventListener("touchstart", e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  root.addEventListener("touchcancel", () => { start = null; });
  root.addEventListener("touchend", e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.6) select(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
