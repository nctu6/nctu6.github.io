import { test } from "node:test";
import assert from "node:assert/strict";
import { parseHTML } from "linkedom";
import { festivalAt } from "../festivals.js";
import { decorate } from "../festival-art.js";

const at = value => festivalAt(new Date(value));

test("the holiday changes at Taipei midnight, including Dec 31 and the last night of a lunar year", () => {
  assert.equal(at("2026-12-26T15:59:59Z"), "christmas");
  assert.equal(at("2026-12-26T16:00:00Z"), "new-year");
  assert.equal(at("2026-12-31T16:00:00Z"), "new-year");
  assert.equal(at("2027-01-03T16:00:00Z"), null);
  assert.equal(at("2026-02-15T15:59:59Z"), null);
  assert.equal(at("2026-02-15T16:00:00Z"), "spring");
  assert.equal(at("2026-02-17"), "spring");
  assert.equal(at("2026-02-23"), null);
  assert.equal(at("2027-02-04"), null);
  assert.equal(at("2027-02-05"), "spring");
  assert.equal(at("2027-02-11"), "spring");
  assert.equal(at("2027-02-12"), null);
  assert.equal(at("2027-02-20"), "lantern");
  assert.equal(at("2027-02-21"), null);
});

test("lunar and fixed holidays, ordinary days and allowlisted previews", () => {
  for (const [date, theme] of [
    ["02-14","hearts"], ["03-03","lantern"], ["06-19","dragon"], ["08-19","hearts"],
    ["09-25","moon"], ["10-31","halloween"], ["11-01",null], ["12-25","christmas"],
  ]) assert.equal(at("2026-" + date), theme);
  const date = new Date("2026-10-31");
  assert.equal(festivalAt(date, "off"), null);
  assert.equal(festivalAt(date, "dragon"), "dragon");
  assert.equal(festivalAt(date, "__proto__"), "halloween");
  assert.equal(festivalAt(date, "<img>"), "halloween");
});

test("festive props are tied to their own cat, slide and landing, and can be cancelled", async t => {
  const {document, MutationObserver} = parseHTML(`<html><body>
    <section><div class="moment"><img class="sky"><svg class="day-object"></svg></div>
    <div class="moment" inert><img class="sky"><svg class="day-object"></svg></div></section>
    <div class="mascot-stage"></div></body></html>`);
  Object.assign(globalThis, {document, MutationObserver});
  t.after(() => { delete globalThis.document; delete globalThis.MutationObserver; });
  const day = document.querySelector("section");
  const stage = document.querySelector(".mascot-stage");
  const slides = day.querySelectorAll(".moment");
  const sky = () => document.querySelector(".festival-sky");
  const outcomes = {
    "new-year":"firework", spring:"flip", lantern:"float", hearts:"float",
    dragon:"bounce", moon:"bounce", halloween:"flutter", christmas:"snow",
  };
  const results = new Set();
  const motions = [];
  document.defaultView.Element.prototype.animate = () => {
    const action = {};
    motions.push(action);
    return action;
  };
  for (const [name, reaction] of Object.entries(outcomes)) {
    const scene = decorate(day, stage, name, false);
    assert.equal(sky().previousElementSibling.className, "sky");
    assert.equal(sky().nextElementSibling.getAttribute("class"), "day-object");
    assert.equal(sky().getAttribute("aria-hidden"), "true");
    results.add(sky().innerHTML);
    const black = scene.offer("black", {x:12,y:64}, 68, 1, 390);
    const white = scene.offer("white", {x:215,y:240}, 68, -1, 390);
    assert.equal(stage.querySelectorAll(".festival-toy").length, 2);
    assert.equal(stage.querySelector("[data-strike]"), null);
    scene.cancel("black");
    assert.equal(black(), undefined);
    assert.ok(white());
    assert.equal(stage.querySelector("[data-for-cat=white]").dataset.strike, reaction);
    const finished = motions.find(motion => motion.onfinish);
    assert.ok(finished);
    finished.onfinish();
    motions.length = 0;
    assert.equal(stage.querySelector(".festival-toy"), null);
    slides[0].toggleAttribute("inert");
    slides[1].toggleAttribute("inert");
    day.dataset.current = name;
    await Promise.resolve();
    assert.equal(sky().parentNode, day.querySelector(".moment:not([inert])"));
    const inFlight = scene.offer("white", {x:200,y:20}, 68, 1, 390);
    scene.remove();
    assert.equal(inFlight(), undefined);
    assert.equal(sky(), null);
    assert.equal(stage.children.length, 0);
  }
  assert.equal(results.size, 8);
  const quiet = decorate(day, stage, "spring", true);
  assert.ok(sky());
  assert.equal(stage.querySelector(".festival-drift"), null);
  quiet.remove();
});
