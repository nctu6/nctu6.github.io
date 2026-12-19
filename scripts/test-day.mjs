import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { parseHTML } from "linkedom";

const read = file => readFileSync(new URL("../"+file, import.meta.url), "utf8");
const scripts = read("apps.js");
const languages = JSON.parse(read("language.json"));
const sitemap = read("sitemap.xml");
const sceneNames = ["morning","streets","lunch","coffee","reading","train","books"];
const ids = document => [...document.querySelectorAll(".work-tile")].map(n=>n.id);

test("Reduced motion starts still and supports direct links, swipes and explicit playback",()=>{
  const { document, window } = parseHTML(read("experience/index.html"));
  const root = document.querySelector(".day");
  const screen = root.querySelector(".screen");
  const location = { hash:"#lunch" };
  let scheduled, played = 0;
  class Observer { observe() {} }
  runInNewContext(read("day.js"),{
    document, window, location,
    history:{ replaceState:(_state,_title,hash)=>{location.hash=hash;} },
    performance:{ now:()=>0 },
    matchMedia:()=>({matches:true,addEventListener(){}}),
    IntersectionObserver:Observer, ResizeObserver:Observer,
    requestAnimationFrame:fn=>{scheduled=fn;return ++played;}
  });
  assert.equal(played,0);
  assert.equal(root.dataset.current,"lunch");
  function swipe(dx,dy) {
    const start = new window.Event("touchstart");
    start.touches = [{clientX:180,clientY:120}];
    screen.dispatchEvent(start);
    const end = new window.Event("touchend");
    end.changedTouches = [{clientX:180+dx,clientY:120+dy}];
    screen.dispatchEvent(end);
  }
  swipe(-15,80);
  assert.equal(location.hash,"#lunch");
  swipe(-100,5);
  assert.equal(location.hash,"#coffee");
  assert.equal(root.querySelector(".moment:not([inert])").dataset.key,"coffee");
  assert.equal(played,0);
  document.querySelector(".play").click();
  assert.equal(played,1);
  scheduled(68000);
  assert.equal(location.hash,"#books");
  assert.equal(document.querySelector(".play").getAttribute("aria-pressed"),"false");
  assert.equal(document.querySelector(".clock").textContent,"01:08 / 01:08");
});

for (const lang of ["zh-Hant","en"]) {
  const prefix = lang === "en" ? "en/" : "";
  const home = read(prefix+"index.html");
  const tour = read(prefix+"experience/index.html");
  function filter(search, view="grid") {
    const { document } = parseHTML(home);
    const AppsBuildSnapshot = JSON.parse(document.getElementById("portfolio-snapshot").textContent);
    const t = languages[lang];
    const I18n = { lang, t:key=>t.index[key] ?? t.common[key] };
    runInNewContext(scripts, {
      document, window:{ I18n, AppsBuildSnapshot }, I18n, URLSearchParams,
      location:{ search }, localStorage:{ getItem:()=>view }
    });
    return document;
  }
  test(lang+" · static links and scene artwork",()=>{
    for (const [source,isTour] of [[home,false],[tour,true]]) {
      const { document } = parseHTML(source);
      const canonical = "https://0x6.ai/"+prefix+(isTour?"experience/":"");
      assert.equal(document.querySelector("link[rel=canonical]").href, canonical);
      assert.ok(sitemap.includes("<loc>"+canonical+"</loc>"));
      assert.equal(document.querySelectorAll("h1").length,1);
      assert.equal(document.documentElement.lang,lang);
      const expected = isTour ? sceneNames : ["morning","lunch","train"];
      assert.deepEqual([...document.querySelectorAll(".chapter")].map(n=>n.dataset.scene),expected);
      assert.deepEqual([...document.querySelectorAll(".moment")].map(n=>n.dataset.key),expected);
      assert.equal(document.querySelectorAll(".moment:not([inert])").length,1);
      assert.equal(document.querySelectorAll(".moment a.primary[href^='https://']").length,expected.length);
      for (const link of document.querySelectorAll(".day a")) {
        if (link.href.startsWith("https://")) {
          assert.equal(link.getAttribute("target"),"_blank");
          assert.equal(link.getAttribute("rel"),"noopener");
        } else {
          assert.equal(link.hasAttribute("target"),false);
        }
      }
      assert.equal(document.querySelectorAll(".sky[fetchpriority=high]").length,1);
      for (const img of document.querySelectorAll(".scenery img,.scenery source")) {
        const asset = img.getAttribute("src") || img.getAttribute("srcset");
        assert.ok(existsSync(new URL(".."+asset,import.meta.url)),asset);
      }
      if (isTour) {
        assert.equal(document.querySelectorAll(".day-exits a").length,2);
        assert.equal(document.querySelector(".sound").getAttribute("aria-pressed"),"false");
        assert.equal(document.querySelector(".tour-language").href,lang==="en"?"/experience/":"/en/experience/");
      } else {
        assert.equal(document.querySelector(".tour-link").href,"/"+prefix+"experience/");
        assert.ok(document.querySelector(".maker a"));
        assert.equal(document.querySelectorAll(".popular-card a.popular-copy").length,3);
        assert.equal(ids(document).length,JSON.parse(read("apps.json")).apps.filter(a=>a.listed).length);
      }
    }
  });
  test(lang+" · localized guides are present before and after filtering",()=>{
    const catalog = JSON.parse(read("apps.json")).apps;
    const docs = [parseHTML(home).document, filter(""), filter("", "list")];
    for (const id of ["pagekeepsakes", "stayfocusdroom", "atc", "newyear-gifts", "game"]) {
      const app = catalog.find(a=>a.id===id);
      const guide = app.extra.find(a=>!a.url.startsWith("https://apps.apple.com/"));
      for (const doc of docs) {
        const link = doc.querySelector("#"+id+" a.tile-extra");
        assert.equal(link.href,guide.localizedUrl?.[lang] || guide.url);
        assert.ok(link.textContent.includes(guide.label[lang]));
        assert.equal(link.getAttribute("target"),"_blank");
        assert.equal(link.getAttribute("rel"),"noopener");
      }
    }
  });
  test(lang+" · Taiwan stories and AI videos open their own YouTube channels",()=>{
    const category = filter("?category=youtube&sort=newest");
    assert.equal(ids(category)[0],"danbing-taiwan");
    for (const doc of [parseHTML(home).document, category, filter("?category=youtube","list")]) {
      const work = doc.querySelector("#danbing-taiwan");
      assert.equal(work.querySelector(".tile-link").textContent,"蛋餅看 Taiwan");
      assert.equal(work.querySelector(".tile-link").href,"https://www.youtube.com/@0x6taiwan");
      assert.equal(work.querySelector(".tile-extra").href,"https://www.youtube.com/watch?v=Hh7osNQqM4k");
      assert.equal(work.querySelector(".tile-thumb img").getAttribute("src"),"/images/danbing-taiwan.webp");
      for (const link of work.querySelectorAll("a")) {
        assert.equal(link.target,"_blank");
        assert.equal(link.getAttribute("rel"),"noopener");
      }
      assert.equal(doc.querySelector("#danbing-ai .tile-link").href,"https://www.youtube.com/@0x6ai");
    }
    assert.ok(existsSync(new URL("../images/danbing-taiwan.webp",import.meta.url)));
  });
  test(lang+" · verified sticker examples and Connect6 career links",()=>{
    const examples = [["38814933","謝謝你"],["38720501","謝啦"],["37969860","辛苦了"]];
    for (const doc of [parseHTML(home).document, filter(""), filter("", "list")]) {
      const card = doc.querySelector("#line-stickers");
      assert.match(card.querySelector(".tile-link").href,/stickershop\/author\/5344394\//);
      for (const [id,phrase] of examples) {
        const link = card.querySelector('a[href="https://store.line.me/stickershop/product/'+id+'/zh-Hant"]');
        assert.ok(link.textContent.includes(phrase));
        assert.equal(link.getAttribute("target"),"_blank");
        assert.equal(link.getAttribute("rel"),"noopener");
      }
      assert.equal(doc.querySelector("#game .tile-extra").href,"https://game.0x6.ai/games/moon-magnet/");
    }
    const about = parseHTML(read(prefix ? "en/about/index.html" : "about.html")).document;
    const paths = [...about.querySelectorAll("main .work-paths dd a")];
    const hosts = ["history","atc","tallybud","sfr","shuhai","keep","x","galaxy","blog","game","connect6"];
    const expected = hosts.map(host=>"https://"+host+".0x6.ai/"+(prefix && ["keep","sfr","tallybud"].includes(host)?"en/":""));
    assert.deepEqual(paths.map(a=>a.href).sort(), expected.sort());
    for (const link of paths) {
      assert.ok(link.textContent.trim() && link.parentElement.textContent.length > link.textContent.length);
      assert.equal(link.getAttribute("rel"), "noopener");
      assert.equal(link.getAttribute("target"), "_blank");
    }
    const role = about.querySelector('[data-i18n="roleConnect"]').parentElement;
    assert.ok(role.querySelector('a[href^="https://thesis.lib.nycu.edu.tw/"]'));
    assert.ok(role.querySelector('a[href="https://connect6.0x6.ai/#rules"]'));
  });
  test(lang+" · dual-platform works and regional App Store links",()=>{
    const store = filter("?category=ios");
    const web = ids(filter("?category=web"));
    const links = [...store.querySelectorAll('.work-tile a.tile-extra[href^="https://apps.apple.com/"]')].map(n=>n.href);
    const catalog = JSON.parse(read("apps.json")).apps.filter(a=>a.listed);
    const expected = catalog.flatMap(a=>a.extra?.map(e=>e.url).filter(u=>u.startsWith("https://apps.apple.com/")) || []);
    assert.deepEqual(links.sort(),expected.sort());
    for (const id of ["amex-web","x-galaxy"]) {
      assert.ok(web.includes(id) && ids(store).includes(id));
      assert.match(store.querySelector("#"+id+" .tile-category").textContent,/iOS/);
    }
    for (const id of ["pagekeepsakes","tallybud","atc"]) assert.ok(ids(store).includes(id));
    const list=filter("?category=ios&sort=newest","list");
    assert.ok(list.querySelector("#works-list.is-list"));
    assert.deepEqual(ids(list),catalog.filter(a=>ids(store).includes(a.id)).map(a=>a.id));
    assert.deepEqual(ids(filter("?category=ios&q=tallybud")),["tallybud"]);
  });
}
