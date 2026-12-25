import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";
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
  assert.ok(size("mascot.js") + size("mascot.css") < 32 * 1024, "mascot.js + mascot.css must stay under 32KB");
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
  assert.match(js, /"jump"/);
  assert.match(js, /stroll/);
  assert.match(js, /pounce/);
  assert.match(js, /meetup/);
  assert.match(js, /chase/);
  assert.match(js, /zZz/);
  assert.match(js, /pointerdown/);
  assert.match(js, /pointermove/);
  assert.match(js, /,380\)/);
  assert.match(js, /walk1.*walk2.*walk3.*walk2/);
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
  assert.match(css, /data-pose=jump/);
  assert.match(css, /mascot-leap/);
  assert.match(css, /translate3d\(0,-28px,0\)/);
  assert.match(css, /scale\(1\.16\)/);
  assert.match(css, /scaleY\(0\.92\)/);
  assert.doesNotMatch(css, /backdrop-filter/);
  assert.match(js, /pointer: coarse/);
  assert.match(js, /hover: hover/);
  assert.match(js, /pointerType/);
  assert.match(js, /1100\+300\*Math\.random\(\)/);
  assert.match(js, /2800\+2e3\*Math\.random\(\)/);
  assert.match(js, /\/mascot\.css\?v=mascot5/);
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
    assert.match(html, /\/mascot\.js\?v=mascot5/);
    assert.equal(document.querySelector('script[src="/mascot.js?v=mascot5"]'), null);
    assert.ok(document.getElementById("portfolio-snapshot"));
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
