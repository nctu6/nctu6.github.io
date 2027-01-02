import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { parseHTML } from "linkedom";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const size = (path) => statSync(new URL("../" + path, import.meta.url)).size;
const SPRITES = [
  "black-idle.webp", "black-walk1.webp", "black-walk2.webp", "black-walk3.webp", "black-jump.webp", "black-happy.webp", "black-sleep.webp", "black-play.webp", "black-purr.webp", "black-blep.webp",
  "white-idle.webp", "white-walk1.webp", "white-walk2.webp", "white-walk3.webp", "white-jump.webp", "white-happy.webp", "white-sleep.webp", "white-play.webp", "white-purr.webp", "white-blep.webp",
];

test("mascot assets stay under budget and avoid layout animation", () => {
  const js = read("mascot.js");
  const css = read("mascot.css");
  assert.equal(SPRITES.length, 20);
  assert.ok(size("mascot.js") + size("mascot.css") + size("mascot-walk.js") < 56 * 1024, "mascot code and CSS must stay under 56KB");
  let webp = 0;
  for (const name of SPRITES) {
    const path = "assets/mascot/" + name;
    assert.equal(existsSync(new URL("../" + path, import.meta.url)), true, path + " must exist");
    webp += size(path);
  }
  assert.equal(existsSync(new URL("../assets/mascot/black-walk.webp", import.meta.url)), false);
  assert.equal(existsSync(new URL("../assets/mascot/white-walk.webp", import.meta.url)), false);
  assert.ok(webp < 220 * 1024, "mascot WebP sprites must stay under 220KB");
  assert.match(js, /requestIdleCallback/);
  assert.match(js, /credentials:\s*"include"/);
  assert.match(js, /https:\/\/mascot\.0x6\.ai\/api\/ai-news/);
  assert.match(js, /https:\/\/mascot\.0x6\.ai\/api\/chat/);
  assert.match(js, /zh-Hant/);
  assert.match(js, /點我看最新 X AI 熱門新聞/);
  assert.match(js, /Tap for top X AI news/);
  assert.match(js, /最新のX AI人気ニュース/);
  assert.match(js, /問我 0x6\.ai 作品的事！/);
  assert.match(js, /Ask me about 0x6\.ai!/);
  assert.match(js, /0x6\.aiの作品を聞いてね！/);
  assert.match(js, /sessionStorage/);
  assert.match(js, /localStorage/);
  assert.match(js, /visibilitychange/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(js, /decoding="async"/);
  assert.match(js, /draggable="false"/);
  assert.match(js, /\/assets\/mascot\//);
  assert.match(js, /\.webp/);
  assert.match(js, /"sleep"/);
  assert.match(js, /"play"/);
  assert.match(js, /"purr"/);
  assert.match(js, /"blep"/);
  assert.match(js, /"walk1"/);
  assert.match(js, /"walk2"/);
  assert.match(js, /"walk3"/);
  assert.doesNotMatch(js, /setPose\(id, "jump"\)/);
  assert.match(js, /stroll/);
  assert.match(js, /chase/);
  assert.match(js, /丟毛線球/);
  assert.match(js, /Toss yarn/);
  assert.match(js, /毛糸玉/);
  assert.doesNotMatch(js + css, /mascot-garden|MascotGarden|requestFullscreen|style\.overflow/);
  assert.match(css, /mascot-toss/);
  assert.match(css, /mascot-yarn/);
  assert.match(js, /zZz/);
  assert.match(js, /pointerdown/);
  assert.match(js, /pointermove/);
  assert.match(js, /380/);
  assert.match(js, /walk1.*walk2.*walk3.*walk2/);
  assert.match(js, /getBoundingClientRect/);
  assert.match(js, /180/);
  assert.match(js, /popular-card/);
  assert.match(js, /work-tile/);
  assert.match(js, /translate3d/);
  assert.doesNotMatch(js, /"walk"===.*pose\?"idle"/);
  assert.doesNotMatch(js, /requestAnimationFrame/);
  assert.doesNotMatch(js, /<svg /);
  assert.doesNotMatch(css, /transition:[^;}]*\b(left|top|width|height)\b/);
  assert.doesNotMatch(css, /animation:[^;}]*\b(left|top|width|height)\b/);
  assert.match(css, /translate3d/);
  assert.match(css, /scaleX/);
  assert.match(css, /pointer-events:\s*none/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /max-width:\s*639px/);
  assert.match(css, /pointer:\s*coarse/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /contain:\s*layout style paint/);
  assert.match(css, /touch-action:\s*manipulation/);
  assert.match(css, /width:88px;height:88px/);
  assert.match(css, /width:68px;height:68px/);
  assert.match(css, /width:max-content/);
  assert.match(css, /user-select:none/);
  assert.match(css, /data-pose=sleep/);
  assert.match(css, /data-pose=play/);
  assert.match(css, /data-pose=purr/);
  assert.match(css, /data-pose=blep/);
  assert.match(css, /data-pose=walk1/);
  assert.match(css, /data-pose=walk2/);
  assert.match(css, /data-pose=walk3/);
  assert.match(css, /is-striding/);
  assert.doesNotMatch(css, /on-branch|mascot-land/);
  assert.match(js, /mascot-walk\.js/);
  assert.match(css, /mascot-tuft/);
  assert.doesNotMatch(js + css, /mascot-fly|mascot-drift/);
  assert.doesNotMatch(css, /backdrop-filter/);
  assert.match(js, /hover: hover/);
  assert.match(js, /pointerType/);
  assert.match(js, /\/mascot\.css\?v=window1/);
  assert.doesNotMatch(js, /classList\.contains\("is-on"\)/);
  assert.doesNotMatch(js, /matches\?0/);
  assert.doesNotMatch(css, /prefers-reduced-motion:reduce\)\{\s*\.mascot-cat/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{\s*\.mascot-art/);
});

test("homepages lazy-load the mascot after window.load", () => {
  for (const path of ["index.html", "en/index.html", "ja/index.html"]) {
    const html = read(path);
    const { document } = parseHTML(html);
    assert.equal(document.body.dataset.page, "index");
    assert.match(html, /requestIdleCallback/);
    assert.match(html, /\/mascot\.js\?v=watch1/);
    assert.equal(document.querySelector('script[src^="/mascot.js"]'), null);
    assert.ok(document.getElementById("portfolio-snapshot"));
    assert.ok(document.querySelector(".popular-card"));
    assert.ok(document.querySelector(".work-tile"));
    assert.ok(document.querySelector(".timebar"));
    assert.ok(document.querySelector(".moment-copy"));
  }
});

test("mascot.js parses and exposes both cats plus local quick actions", () => {
  const js = read("mascot.js");
  assert.doesNotThrow(() => new Function(js));
  assert.match(js, /data-cat="black"/);
  assert.match(js, /data-cat="white"/);
  assert.match(js, /qGame/);
  assert.match(js, /qBlog/);
  assert.match(js, /qLine/);
  assert.match(js, /qMail/);
  assert.match(js, /maxlength="200"/);
  assert.match(js, /quota_exceeded/);
});

// Exercise the homepage handlers with a simulated clock and layout.
function home(t, width, height, reduce = false) {
  t.mock.timers.enable({ apis: ["Date", "setTimeout", "setInterval"], now: 100000 });
  const { document, Event, MutationObserver } = parseHTML(
    '<html><head><link href="/mascot.css"></head><body><main><button>Filter</button><details id="apple-watch" class="watch-guide"></details><div id="works-list"></div></main></body></html>'
  );
  document.readyState = "complete";
  const window = {
    requestIdleCallback: (fn) => fn(),
    getSelection: () => ({ isCollapsed: true }),
  };
  const rect = (top, h) => ({ top, bottom: top + h, left: 0, right: width, width, height: h });
  let scans = 0;
  document.querySelector("main button").getBoundingClientRect = () => {
    scans++;
    return rect(height * 0.28, 42);
  };
  const animations = [], walks = {black: [], white: []};
  const append = document.body.appendChild.bind(document.body);
  document.body.appendChild = (root) => {
    const stage = root.querySelector(".mascot-stage");
    Object.defineProperties(stage, {
      clientWidth: { get: () => width }, clientHeight: { get: () => height },
    });
    for (const el of root.querySelectorAll(".mascot-cat, .mascot-yarn")) {
      el.animate = (frames, { duration }) => {
        animations.push(frames);
        if (el.dataset.cat) walks[el.dataset.cat].push({frames, view:el.dataset.view, duration});
        const timer = setTimeout(() => motion.onfinish?.(), duration);
        const motion = { cancel: () => clearTimeout(timer) };
        return motion;
      };
    }
    return append(root);
  };
  const storage = { getItem() { return null; }, setItem() {} };
  runInNewContext(read("mascot.js"), {
    Date,
    window, document, MutationObserver, Image: class {},
    localStorage: storage, sessionStorage: storage, setTimeout, clearTimeout, setInterval, clearInterval,
    Math: Object.assign(Object.create(Math), { random: () => 0.53 }),
    matchMedia: query => ({
      matches: query.includes("reduce") ? reduce : query.includes("max-width") && width <= 639,
      addEventListener() {},
    }),
    addEventListener: document.addEventListener.bind(document),
  });
  const cats = [...document.querySelectorAll(".mascot-cat")];
  const positions = () => cats.map(el => ["--x", "--y"].map(k => parseFloat(el.style.getPropertyValue(k))));
  const click = (selector) => document.querySelector(selector).dispatchEvent(Object.assign(
    new Event("click", { bubbles: true }), { button: 0, detail: 1, clientX: width * 0.7, clientY: height * 0.56 }
  ));
  const tick = (ms) => t.mock.timers.tick(ms);
  return { document, Event, animations, walks, positions, click, tick, scans: () => scans };
}

for (const [width, height, reduce] of [[1366, 768, false], [390, 844, false], [360, 640, true]]) {
  test(`both cats visit the upper, middle and lower viewport without card tops at ${width}px`, t => {
    const page = home(t, width, height, reduce);
    const size = width <= 639 ? 68 : 88;
    const first = page.positions();
    assert.equal(first.length, 2);
    assert.ok(Math.abs(first[0][1] - first[1][1]) > height / 3);
    const levels = [new Set(), new Set()];
    for (let i = 0; i < 900; i++) {
      page.tick(100);
      page.positions().forEach(([x, y], index) => {
        assert.ok(x >= 0 && x + size <= width && y >= 0 && y + size <= height);
        assert.ok(y + size - 4 <= height * 0.28 || y + 5 >= height * 0.28 + 42);
        levels[index].add(Math.floor((y + size / 2) / height * 3));
      });
    }
    for (const level of levels) assert.equal(level.size, 3);
    assert.equal(page.scans(), 1, "autonomous movement must reuse measured edges");
    assert.ok(page.animations.length >= 6);
    for (const [id, trips] of Object.entries(page.walks)) {
      const views = new Set(trips.map(t => t.view));
      assert.ok(trips.length >= 6, id + " should keep exploring");
      assert.ok(views.has("north") && views.has("south"), id + " needs a front and back view");
      assert.ok([...views].some(v => v.includes("-")), id + " should walk diagonally");
      for (const {frames, view} of trips) {
        assert.ok(frames.every(frame => !("opacity" in frame)), "the cat never fades out");
        assert.equal(frames.length, 2, "straight ground path, no jump");
        const [[x,y],[u,v]] = frames.map(frame => frame.transform.match(/(-?[\d.]+)px/g).map(parseFloat));
        if (view.includes("north")) assert.ok(v < y);
        if (view.includes("south")) assert.ok(v > y);
        if (view.includes("west")) assert.ok(u < x);
        if (view.includes("east")) assert.ok(u > x);
      }
    }
  });
}

test("opening the Watch comparison moves resting cats off the text without calling them", t => {
  const page = home(t, 390, 844);
  const guide = page.document.getElementById("apple-watch");
  guide.innerHTML = "<summary>Apple Watch</summary><table><tr><td>iPhone</td></tr></table>";
  const cell = guide.querySelector("td");
  const top = page.positions()[0][1];
  cell.getBoundingClientRect = () => ({ top, bottom:top+68, left:0, right:390, width:390, height:68 });
  page.document.createRange = () => ({
    selectNodeContents(node) { assert.equal(node,cell); },
    getClientRects() { return [cell.getBoundingClientRect()]; }
  });
  const initial = page.positions();
  page.click("summary");
  assert.deepEqual(page.positions(),initial);
  guide.setAttribute("open","");
  guide.dispatchEvent(new page.Event("toggle"));
  page.tick(180);
  assert.equal(page.scans(),2);
  for (const [,y] of page.positions()) assert.ok(y+64 <= top || y+5 >= top+68);
  guide.removeAttribute("open");
  guide.dispatchEvent(new page.Event("toggle"));
  page.tick(180);
  assert.equal(page.scans(),3);
});

test("scroll and layout changes use visible list rows without sending both cats to the floor", t => {
  const page = home(t, 390, 844);
  const list = page.document.querySelector("#works-list");
  list.className = "works-grid is-list";
  list.innerHTML = '<article class="work-tile"></article><article class="work-tile"></article>';
  const rows = [...list.children];
  [180, 704].forEach((top, i) => {
    rows[i].getBoundingClientRect = () => ({ top, bottom: top + 76, width: 350, height: 76, left: 20, right: 370 });
  });
  for (let i = 0; i < 8; i++) page.document.dispatchEvent(new page.Event("scroll"));
  page.tick(179);
  assert.equal(page.scans(), 1);
  page.tick(1);
  assert.equal(page.scans(), 2);
  assert.deepEqual(page.positions().map(p => p[1]), [116, 640]);
});

test("a white cat with just three pixels of horizontal space can walk out on its first trip", t => {
  const page = home(t, 1280, 720);
  const [x, y] = page.positions()[1];
  const size = 88;
  for (const [left, right] of [[0, x - 1], [x + size + 2, 1280]]) {
    const input = page.document.createElement("input");
    input.getBoundingClientRect = () => ({
      top: y, bottom: y + size, height: size, left, right, width: right - left,
    });
    page.document.querySelector("main").appendChild(input);
  }
  page.document.dispatchEvent(new page.Event("scroll"));
  page.tick(180);
  assert.deepEqual(page.positions()[1], [x, y]);
  page.tick(2000);
  assert.equal(page.walks.white.length, 1);
  assert.equal(page.walks.white[0].view, "north");
  assert.ok(page.positions()[1][1] < y - size / 2);
});

test("rerouting mid-walk continues from the visible cat, not its previous destination", t => {
  const { document, Event, animations, click, tick } = home(t, 390, 844);
  click("main");
  const walking = document.querySelector('.mascot-cat[data-view]');
  assert.ok(walking);
  const first = animations[0];
  const [[x,y],[u,v]] = first.map(frame => frame.transform.match(/(-?[\d.]+)px/g).map(parseFloat));
  const left = (x+u)/2, top = (y+v)/2;
  walking.getBoundingClientRect = () => ({ left, top });
  // The new layout actually blocks the previous destination.
  const end = parseFloat(first.at(-1).transform.match(/(-?[\d.]+)px/g)[1]);
  document.querySelector("main button").getBoundingClientRect = () => ({
    top: end, bottom: end + 68, height: 68, left: 0, right: 390, width: 390,
  });
  document.dispatchEvent(new Event("scroll"));
  tick(180);
  assert.equal(animations.at(-1)[0].transform, `translate3d(${left}px, ${top}px, 0)`);
  assert.notEqual(animations.at(-1)[0].transform, first.at(-1).transform);
});

test("cats keep walking across repeated layout checks", t => {
  const page = home(t, 1366, 768);
  for (let i = 0; i < 150; i++) {
    if (i % 20 === 0) page.document.dispatchEvent(new page.Event("scroll"));
    page.tick(100);
  }
  assert.ok(page.animations.length >= 2);
  assert.ok(page.animations.every(frames => frames.length === 2));
  assert.doesNotMatch(read("mascot.css"), /mascot-(bounce|hop)/);
});

test("calling, tossing, sleeping and waking happen on the portfolio itself", t => {
  const { document, click, tick, positions, animations } = home(t, 390, 844);
  click("main button");
  assert.equal(animations.length, 0);
  click("main");
  assert.equal(animations.length, 1);
  tick(1800);
  assert.ok(document.querySelector(".mascot-cat[data-pose=happy]"));
  click(".mascot-toss");
  tick(300);
  assert.equal(document.querySelector(".mascot-yarn").hidden, false);
  const [[x, y], [a, b]] = positions();
  assert.equal(y, b);
  assert.equal(Math.abs(x - a), 68);
  assert.ok(!document.documentElement.style.overflow);
  assert.equal(document.querySelector(".mascot-garden"), null);
  click(".mascot-toggle");
  assert.ok(document.querySelector(".mascot-yarn").hidden);
  const before = animations.length;
  tick(20000);
  assert.equal(animations.length, before);
  click(".mascot-toggle");
  assert.equal(document.querySelectorAll(".mascot-cat[hidden]").length, 0);
  tick(1300);
  assert.ok(animations.length > before);
});
