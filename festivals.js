// The three languages share the same Taipei calendar. A preview is per URL
// only; no saved preference, network date service or change to canonical URLs.
const themes = ["new-year", "spring", "lantern", "hearts", "dragon", "moon", "halloween", "christmas"];
const dayMs = 86400000;
const taipei = date => new Date(+date + 8 * 3600000);

export function festivalAt(date, preview) {
  if (preview === "off") return null;
  if (themes.includes(preview)) return preview;
  const local = taipei(date);
  const md = (local.getUTCMonth() + 1) * 100 + local.getUTCDate();
  if (md >= 1227 || md <= 103) return "new-year";
  if (md >= 1216) return "christmas";
  if (md >= 1028 && md <= 1031) return "halloween";

  // ICU versions disagree on the 2027 new moon close to midnight. Anchor
  // both holidays to Feb 6 (UTC+8), including the eve on Feb 5.
  const feb2027 = local.getUTCFullYear() === 2027 && md >= 201 && md <= 228;
  if (feb2027) {
    if (md >= 205 && md <= 211) return "spring";
    if (md === 219 || md === 220) return "lantern";
  } else {
    try {
      const lunar = new Intl.DateTimeFormat("en-u-ca-chinese", {
        timeZone: "Asia/Taipei", month: "numeric", day: "numeric",
      });
      if (lunar.resolvedOptions().calendar === "chinese") {
        const parts = when => Object.fromEntries(lunar.formatToParts(when).map(p => [p.type, p.value]));
        const { month, day } = parts(date);
        // Keep the month string intact; e.g. "6bis" is a leap month.
        if (month === "12" && +day >= 29 && parts(new Date(+date + dayMs)).month === "1") return "spring";
        if (month === "1" && +day <= 6) return "spring";
        if (month === "1" && (+day === 14 || +day === 15)) return "lantern";
        if (month === "5" && (+day === 4 || +day === 5)) return "dragon";
        if (month === "7" && +day === 7) return "hearts";
        if (month === "8" && +day >= 14 && +day <= 16) return "moon";
      }
    } catch { /* Older browsers still get the fixed-date festivals. */ }
  }
  return md === 213 || md === 214 ? "hearts" : null;
}

function stylesheet() {
  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/festivals.css?v=1";
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  });
}

export function installFestivals({ stage, day, active, reduced }) {
  const preview = new URLSearchParams(location.search).get("festival");
  let bundle, current, scene, midnight;
  function sync() {
    clearTimeout(midnight);
    const now = new Date();
    const next = active() ? festivalAt(now, preview) : null;
    if (active()) midnight = setTimeout(sync, dayMs - (+taipei(now) % dayMs) + 100);
    if (next === current && scene?.still === reduced.matches) return;
    scene?.remove();
    scene = null;
    current = next;
    if (!next) return;
    bundle ??= Promise.all([import("/festival-art.js?v=window1"), stylesheet()]);
    bundle.then(([art]) => {
      if (!active() || scene || current !== next) return;
      scene = art.decorate(day, stage, next, reduced.matches);
    }).catch(() => { /* Optional layer: leave the original scenery and interactions intact. */ });
  }
  return {
    sync,
    ready: () => !!scene && !scene.still && active() && !reduced.matches,
    offer: (...args) => scene.offer(...args),
    cancel: id => scene?.cancel(id),
  };
}
