import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { parseHTML } from "linkedom";
import { orderedUpdates } from "./render-sites.mjs";

const read = file => readFileSync(new URL("../"+file, import.meta.url), "utf8");
const scripts = read("apps.js");
const siteScripts = read("star-sphere.js")+"\n"+read("sites.js");
const languages = JSON.parse(read("language.json"));
const sitemap = read("sitemap.xml");
const sceneNames = ["morning","streets","lunch","coffee","reading","train","books"];
const ids = document => [...document.querySelectorAll(".work-tile")].map(n=>n.id);

test("MeiYun uses the same public origin for both languages and the popularity feed",()=>{
  const {apps} = JSON.parse(read("apps.json"));
  const app = apps.find(a=>a.id==="amex-web");
  assert.equal(app.domain,"offer.cards");
  assert.equal(app.url,"https://offer.cards/");
  assert.equal(app.popularityApi,app.url+"popularity.json");
  for (const prefix of ["","en/","ja/"]) {
    const home = parseHTML(read(prefix+"index.html")).document;
    const tour = parseHTML(read(prefix+"experience/index.html")).document;
    const sites = parseHTML(read(prefix+"sites/index.html")).document;
    assert.equal(home.querySelector('[data-app-id="amex-web"]'),null);
    assert.equal(sites.querySelector("#amex-web a.visit").href,app.url);
    assert.equal(tour.querySelector('a[data-project="amex-web"]').href,app.url);
    for (const page of [home,tour]) assert.equal(page.querySelectorAll('a[href^="https://amex.0x6.ai/"]').length,0);
  }
});

test("website history requires a real launch date, valid links and complete translations",()=>{
  const make = (date,kind) => ({date,kind,title:{en:"News","zh-Hant":"消息",ja:"知らせ"},detail:{en:"Text","zh-Hant":"內文",ja:"本文"}});
  const launch = make("2026-12-12","launch");
  const update = make("2026-12-18");
  const site = {id:"example",siteUpdates:[launch,update]};
  assert.deepEqual(orderedUpdates(site),[update,launch]);
  assert.deepEqual(site.siteUpdates,[launch,update]);
  for (const siteUpdates of [
    [],[update],[launch,launch],[launch,make("2026-12-11")],[launch,make("2027-02-29")],
    [launch,make("2026-12-13","notes")],[launch,{...update,detail:{"zh-Hant":"內文"}}]
  ]) assert.throws(()=>orderedUpdates({...site,siteUpdates}),/example/);
});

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

for (const lang of ["zh-Hant","en","ja"]) {
  const prefix = lang === "zh-Hant" ? "" : lang + "/";
  const en = lang === "en";
  const ja = lang === "ja";
  const copy = (zh, english, japanese) => en ? english : ja ? japanese : zh;
  const home = read(prefix+"index.html");
  const tour = read(prefix+"experience/index.html");
  function filter(search, view="grid", snapshot) {
    const { document } = parseHTML(home);
    const AppsBuildSnapshot = snapshot ?? JSON.parse(document.getElementById("portfolio-snapshot").textContent);
    const t = languages[lang];
    const I18n = { lang, t:key=>t.index[key] ?? t.common[key] };
    runInNewContext(scripts, {
      document, window:{ I18n, AppsBuildSnapshot }, I18n, URLSearchParams,
      location:{ search, pathname:"/"+prefix, hash:"#works" }, history:{ replaceState(){} },
      localStorage:{ getItem:()=>view }
    });
    return document;
  }
  test(lang+" · the studio opens at night and changes only on a deliberate choice",()=>{
    const { document, window } = parseHTML(home);
    const studio = document.querySelector(".studio");
    const buttons = [...studio.querySelectorAll(".chapter")];
    const selected = name => {
      assert.equal(studio.dataset.current,name);
      assert.deepEqual(buttons.filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.scene),[name]);
      assert.deepEqual([...studio.querySelectorAll(".moment:not([inert])")].map(m=>m.dataset.key),[name]);
    };
    selected("train");
    assert.match(studio.querySelector(".studio-intro").textContent,/TAIDE/);
    assert.deepEqual([...studio.querySelectorAll("[data-seat]")].map(n=>n.dataset.seat),["black","white"]);
    assert.equal(studio.querySelector(".studio-city").getAttribute("src"),"/assets/window/city.svg");
    assert.ok(studio.querySelector(".studio-yarn button[aria-label]"));
    const notifications = [];
    studio.addEventListener("studiochange",()=>notifications.push(studio.dataset.current));
    runInNewContext(read("studio.js"),{document,Event:window.Event});
    buttons[2].click();
    buttons[0].click();
    selected("morning");
    buttons[0].dispatchEvent(Object.assign(new window.Event("keydown"),{key:"ArrowRight"}));
    selected("lunch");
    const touch = (type, x, y) => studio.dispatchEvent(Object.assign(new window.Event(type),{
      [type==="touchstart"?"touches":"changedTouches"]:[{clientX:x,clientY:y}]
    }));
    touch("touchstart",180,90);
    touch("touchend",90,260);
    selected("lunch");
    touch("touchstart",180,90);
    touch("touchend",80,85);
    selected("train");
    assert.deepEqual(notifications,["morning","lunch","train"]);
  });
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
        assert.deepEqual([...document.querySelectorAll(".tour-language")].map(link=>link.getAttribute("href")).sort(),
          ["/experience/","/en/experience/","/ja/experience/"].filter(href=>href!=="/"+prefix+"experience/").sort());
      } else {
        assert.equal(document.querySelector(".tour-link").href,"/"+prefix+"experience/");
        assert.ok(document.querySelector(".maker a"));
        assert.equal(document.querySelectorAll(".popular-card a.popular-copy").length,3);
        const {apps,websiteCollection} = JSON.parse(read("apps.json"));
        assert.equal(ids(document).length,apps.filter(a=>a.listed).length - websiteCollection.members.length + 1);
      }
    }
  });
  test(lang+" · localized guides are present before and after filtering",()=>{
    const catalog = JSON.parse(read("apps.json")).apps;
    const docs = [parseHTML(home).document, filter(""), filter("", "list")];
    for (const id of ["pagekeepsakes", "stayfocusdroom", "atc", "game"]) {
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
  test(lang+" · Indie Websites stays pinned ahead of LINE across views and sort orders",()=>{
    const pins = ["indie-sites","line-stickers"];
    const pages = [parseHTML(home).document];
    for (const view of ["grid","list"]) {
      for (const sort of ["popular","newest","oldest"]) pages.push(filter("?sort="+sort,view));
    }
    for (const doc of pages) {
      assert.deepEqual(ids(doc).slice(0,2),pins);
      for (const id of pins) {
        assert.equal(doc.querySelector("#"+id+" .tile-meta .chip").textContent,languages[lang].index.worksPinnedBadge);
        assert.equal(doc.querySelector('#popular-list [data-app-id="'+id+'"]'),null);
      }
    }
    assert.equal(ids(filter("?category=web&sort=oldest"))[0],"indie-sites");
    assert.deepEqual(ids(filter("?category=line")),["line-stickers"]);
  });
  test(lang+" · homepage shortcuts keep the eight highest site numbers as the collection grows",()=>{
    const snapshot = JSON.parse(parseHTML(home).document.getElementById("portfolio-snapshot").textContent);
    const {websiteCollection:group,apps} = snapshot.catalog;
    const sample = apps.find(a=>a.id==="amex-web");
    for (let i=5;i<=10;i++) {
      const id = "site-"+i;
      group.members.push(id);
      apps.push({...sample,id,name:{"zh-Hant":id,en:id,ja:id},url:"https://"+id+".example/"});
    }
    const order = [...group.members];
    const doc = filter("?category=web","grid",snapshot);
    const preview = order.slice(-8).reverse().map(id=>apps.find(a=>a.id===id));
    assert.deepEqual([...doc.querySelectorAll("#indie-sites .sites-strip a")].map(a=>a.href),
      preview.map(site=>site.localizedUrl?.[lang] || site.url));
    assert.equal(doc.querySelector("#indie-sites .tile-summary").textContent,
      preview.map(site=>site.name[lang]).join(en ? ", " : "、"));
    assert.deepEqual(group.members,order);
  });
  test(lang+" · indie sites share one home tile with localized website and guide links on the board",()=>{
    const {apps,websiteCollection:group} = JSON.parse(read("apps.json"));
    const path = "/"+prefix+"sites/";
    const site = parseHTML(read(prefix+"sites/index.html")).document;
    const target = "https://0x6.ai"+path;
    assert.equal(site.documentElement.lang,lang);
    assert.equal(site.querySelector("link[rel=canonical]").href,target);
    assert.equal(site.querySelector('link[hreflang="'+lang+'"]').href,target);
    assert.ok(sitemap.includes("<loc>"+target+"</loc>"));
    assert.deepEqual([...site.querySelectorAll(".locale")].map(link=>link.getAttribute("href")).sort(),
      ["/sites/","/en/sites/","/ja/sites/"].filter(href=>href!=="/"+prefix+"sites/").sort());
    assert.match(site.querySelector(".hero img").alt, en ? /hiker.*red flag/i : ja ? /登山者.*赤い旗/ : /登山者.*紅旗/);
    assert.equal(site.querySelector(".brand img").getAttribute("alt"),"");
    assert.equal(group.goal,101);
    assert.deepEqual(group.members.slice(0,4),["amex-web","newyear-gifts","pixshort","camai"]);
    const newestFirst = [...group.members].reverse();
    assert.deepEqual([...site.querySelectorAll(".release")].map(card=>card.id),newestFirst);
    assert.deepEqual([...site.querySelectorAll(".update-group h3 a")].map(link=>link.href),
      newestFirst.map(id=>"#"+id));
    const schema = JSON.parse(site.querySelector('script[type="application/ld+json"]').textContent);
    assert.deepEqual(schema.mainEntity.itemListElement.map(item=>item.url),
      group.members.map(id=>{ const app=apps.find(a=>a.id===id); return app.localizedUrl?.[lang] || app.url; }));
    assert.equal(site.querySelectorAll(".board li").length,group.goal);
    assert.equal(site.querySelectorAll(".board [aria-hidden=true]").length,group.goal-group.members.length);
    assert.equal(site.querySelector("progress").getAttribute("value"),String(group.members.length));
    assert.equal(site.querySelector("progress").getAttribute("max"),String(group.goal));
    const progress = group.members.length + " / " + group.goal;
    assert.equal(site.querySelector(".board-heading span").textContent,progress);
    const links = [...site.querySelectorAll(".board a")];
    assert.equal(links.length,group.members.length);
    for (const [index,id] of group.members.entries()) {
      const app=apps.find(a=>a.id===id);
      const release=site.getElementById(id);
      const href=app.localizedUrl?.[lang] || app.url;
      const number = String(index+1).padStart(2,"0");
      assert.equal(links[index].href,href);
      assert.equal(links[index].querySelector("span").textContent,number);
      assert.equal(links[index].getAttribute("aria-label"),number+" · "+app.name[lang]);
      assert.equal(schema.mainEntity.itemListElement[index].position,index+1);
      assert.ok(app.name[lang].trim());
      assert.equal(links[index].querySelector("img").alt,app.name[lang]);
      assert.equal(release.querySelector(".visit").href,href);
      const cover=release.querySelector(".cover img");
      assert.equal(cover.src,app.image);
      assert.ok(existsSync(new URL(".."+cover.src,import.meta.url)),cover.src);
      assert.equal(cover.alt,app.imageAlt[lang]);
      assert.equal(release.querySelector(".cover span").textContent,number);
      for (const extra of app.extra || []) {
        assert.ok([...release.querySelectorAll(".guide")].some(a=>a.href===(extra.localizedUrl?.[lang] || extra.url) && a.textContent.includes(extra.label[lang])));
      }
    }
    for (const link of site.querySelectorAll('a[href^="https://"]')) {
      assert.equal(link.target,"_blank");
      assert.equal(link.rel,"noopener");
    }
    for (const doc of [parseHTML(home).document,filter(""),filter("?category=web","list"),filter("?sort=newest")]) {
      for (const id of group.members) assert.equal(doc.getElementById(id),null);
      assert.equal(doc.querySelectorAll("#"+group.id).length,1);
      const tile=doc.getElementById(group.id);
      assert.equal(tile.querySelector(".tile-link").href,path);
      assert.equal(tile.querySelector(".tile-link").target,"_blank");
      assert.equal(tile.querySelector(".sites-preview img").src,group.image);
      const icons = [...tile.querySelectorAll(".sites-strip a")];
      const newest = group.members.slice(-8).reverse().map(id=>apps.find(a=>a.id===id));
      assert.deepEqual(icons.map(a=>a.href),newest.map(app=>app.localizedUrl?.[lang] || app.url));
      assert.equal(tile.querySelectorAll("a").length,icons.length + 1);
      assert.equal(tile.querySelector("button"),null);
      for (const [i,icon] of icons.entries()) {
        assert.equal(icon.querySelector("img").src,newest[i].image);
        assert.ok(icon.getAttribute("aria-label").includes(newest[i].name[lang]));
        assert.equal(icon.closest('[aria-hidden="true"]'),null);
        assert.equal(icon.target,"_blank");
        assert.equal(icon.rel,"noopener");
      }
      const names = newest.map(app=>app.name[lang]).join(en ? ", " : "、");
      assert.equal(tile.querySelector(".tile-summary").textContent,names);
      assert.equal(tile.querySelector(".tile-desc").textContent,progress+copy(" 已上線 · "," live · "," 公開中 · ")+names);
      if (doc.querySelector(".works-grid.is-list")) assert.ok(tile.querySelector(".tile-category").textContent.includes(progress));
    }
    for (const q of ["?tag=new-year","?tag=pixel-art","?tag=webcams","?tag=card-offers"]) {
      assert.deepEqual(ids(filter(q)),[group.id]);
    }
  });
  test(lang+" · Watch comparison and filters cover the same four apps, including MeiYun",()=>{
    const {apps,websiteCollection} = JSON.parse(read("apps.json"));
    const document = parseHTML(home).document;
    const guide = document.getElementById("apple-watch");
    const rows = [...guide.querySelectorAll("tbody tr")];
    const watchIds = apps.filter(a=>a.listed && a.tags?.[lang]?.includes("Apple Watch")).map(a=>a.id).sort();
    assert.equal(document.querySelectorAll("#apple-watch").length,1);
    assert.equal(guide.querySelectorAll('th[scope="col"]').length,3);
    assert.deepEqual(rows.map(r=>r.dataset.watchApp).sort(),watchIds);
    assert.deepEqual(rows.map(r=>r.querySelector("a").href),[
      `https://keep.0x6.ai/${prefix}guide#watch`,`https://tallybud.0x6.ai/${prefix}guide#apple-watch`,
      "https://apps.apple.com/tw/app/id6838525115",`https://apps.apple.com/${ja?"jp":"tw"}/app/6821340794`
    ]);
    for (const row of rows) {
      const a = row.querySelector('th[scope="row"] a');
      assert.ok(guide.querySelector("summary").textContent.includes(a.firstChild.textContent));
      assert.equal(a.target,"_blank");
      assert.equal(a.rel,"noopener");
      assert.equal(row.querySelectorAll("td").length,2);
    }
    assert.match(rows[0].textContent,/watchOS 10/);
    assert.ok(rows[1].textContent.includes(copy("離線","Offline","オフライン")));
    assert.ok(rows[2].textContent.includes(copy("新北市","New Taipei City","新北市")));
    assert.match(rows[2].textContent,/500/);
    assert.ok(rows[3].textContent.includes(copy("登入","signed in","ログイン")));
    for (const view of ["grid","list"]) {
      const filtered = filter("?tag=apple-watch",view);
      assert.deepEqual(ids(filtered).sort(),watchIds);
      assert.ok(filtered.getElementById("apple-watch").open);
      assert.deepEqual(ids(filter("?q=Apple+Watch",view)).sort(),watchIds);
      assert.deepEqual(ids(filter("?category=ios&tag=apple-watch",view)).sort(),watchIds);
      filtered.querySelector('#works-chips [data-tag="apple-watch"]').click();
      assert.ok(ids(filtered).includes(websiteCollection.id));
      assert.ok(!ids(filtered).includes("amex-web"));
    }
  });
  test(lang+" · homepage searches open individual sites in grid and list, and clear back to the collection",()=>{
    const {apps,websiteCollection:group} = JSON.parse(read("apps.json"));
    const queries = {
      "amex-web":["1","01","#01","美運優惠","MeiYun","offer.cards","https://www.OFFER.cards/en/"],
      "newyear-gifts":["０２","新年祝福袋","New Year Wishes","メッセージ","year.gifts"],
      pixshort:["#3","PixShort","short.mov"],
      camai:["04","CAMai","camai.cc"]
    };
    for (const view of ["grid","list"]) {
      const doc = filter("",view);
      const input = doc.getElementById("works-q");
      assert.equal(input.getAttribute("placeholder"),languages[lang].index.worksSearchPlaceholder);
      const type = text=>{
        input.value=text;
        input.dispatchEvent(new doc.defaultView.Event("input",{bubbles:true}));
        return ids(doc);
      };
      for (const [id,terms] of Object.entries(queries)) {
        const app = apps.find(a=>a.id===id);
        for (const term of terms) assert.deepEqual(type(term),[id],term);
        const tile = doc.getElementById(id);
        const link = tile.querySelector(".tile-link");
        const number = String(group.members.indexOf(id)+1).padStart(2,"0");
        assert.equal(link.textContent,"#"+number+" "+app.name[lang]);
        assert.equal(link.href,app.localizedUrl?.[lang] || app.url);
        assert.equal(link.target,"_blank");
        assert.equal(link.rel,"noopener");
        assert.equal(tile.querySelector(".tile-domain").textContent,app.domain);
      }
      assert.deepEqual(type("CAMai PixShort"),[]);
      assert.ok(!doc.getElementById("works-empty").hidden);
      assert.deepEqual(type("Tallybud"),["tallybud"]);
      assert.deepEqual(type("").slice(0,2),[group.id,"line-stickers"]);
      assert.equal(doc.querySelectorAll("#indie-sites .sites-strip a").length,group.members.length);
    }
    assert.deepEqual(ids(filter("?q=offer.cards&tag=card-offers")),["amex-web"]);
    assert.deepEqual(ids(filter("?q=offer.cards&tag=webcams")),[]);
    assert.deepEqual(ids(filter("?q=03&category=ios")),[]);
    assert.deepEqual(ids(filter("?q=01&category=ios")),["amex-web"]);
  });
  test(lang+" · homepage uses stable site numbers up to 101 even outside the eight previews",()=>{
    const snapshot = JSON.parse(parseHTML(home).document.getElementById("portfolio-snapshot").textContent);
    const {apps,websiteCollection:group} = snapshot.catalog;
    for (let i=group.members.length+1;i<=group.goal;i++) {
      const id = "example-"+i;
      group.members.push(id);
      apps.unshift({id,listed:true,kind:"web",name:{"zh-Hant":id,en:id,ja:id},domain:id+".example",url:"https://"+id+".example/"});
    }
    for (const i of [1,10,100,101]) {
      const doc = filter("?q="+i,"grid",snapshot);
      assert.deepEqual(ids(doc),[group.members[i-1]]);
      assert.equal(doc.querySelector(".work-tile .site-number").textContent.trim(),"#"+String(i).padStart(2,"0"));
    }
    const doc = filter("?q=獨立網站&sort=newest","list",snapshot);
    const order = [...group.members].reverse();
    assert.deepEqual(ids(doc),order.slice(0,24));
    assert.ok(doc.getElementById("works-count").textContent.includes("101"));
    assert.ok(doc.getElementById("works-count").textContent.includes(String(apps.length)));
    for (let page=2;page<=5;page++) doc.getElementById("works-more").click();
    assert.deepEqual(ids(doc),order);
    assert.ok(doc.getElementById("works-more").hidden);
  });
  test(lang+" · site directory targets the displayed cards, progress, notes and updates in order",()=>{
    const {document,window} = parseHTML(read(prefix+"sites/index.html"));
    window.location = {hash:"#directory"};
    const directory = document.querySelector("nav.directory");
    const toggle = directory.querySelector("button");
    const links = [...directory.querySelectorAll("#site-links a")];
    const sections = [...document.querySelectorAll(".sheet > [id]")];
    assert.deepEqual(links.map(a=>a.href),sections.map(s=>"#"+s.id));
    assert.equal(toggle.getAttribute("aria-controls"),"site-links");
    assert.equal(toggle.textContent.trim(),copy("跳到作品","Jump to a site","作品へ移動"));
    assert.ok(toggle.hidden);
    assert.deepEqual([...document.querySelectorAll("script[defer]")].map(el=>el.src.split("?")[0]),["/star-sphere.js","/sites.js"]);
    for (const [i,section] of sections.entries()) {
      assert.equal(section.getAttribute("tabindex"),"-1");
      assert.equal(links[i].target,"");
      if (section.matches(".release")) {
        const number = section.querySelector(".cover span").textContent;
        assert.equal(links[i].textContent,number+" "+section.querySelector("h2").textContent);
      }
    }
    let offset = 0;
    sections.forEach((section,i)=>{section.getBoundingClientRect=()=>({top:80+i*300-offset});});
    directory.getBoundingClientRect=()=>({bottom:60});
    let menuShown = false;
    directory.querySelector("#site-links").scrollIntoView = options=>{menuShown=options.block==="nearest";};
    Object.defineProperty(toggle,"offsetHeight",{value:52});
    runInNewContext(siteScripts,{window,document});
    assert.equal(toggle.hidden,false);
    assert.equal(links[0].getAttribute("aria-current"),"location");
    toggle.click();
    assert.equal(toggle.getAttribute("aria-expanded"),"true");
    assert.ok(menuShown);
    links[2].click();
    assert.equal(toggle.getAttribute("aria-expanded"),"false");
    offset=600;
    window.dispatchEvent(new window.Event("scroll"));
    assert.equal(directory.querySelectorAll("[aria-current]").length,1);
    assert.equal(links[2].getAttribute("aria-current"),"location");
    assert.equal(toggle.querySelector("small").textContent,links[2].textContent);
    toggle.click();
    const escape = new window.Event("keydown",{bubbles:true});
    escape.key="Escape";
    toggle.dispatchEvent(escape);
    assert.equal(toggle.getAttribute("aria-expanded"),"false");
    toggle.click();
    document.querySelector("h1").click();
    assert.equal(toggle.getAttribute("aria-expanded"),"false");
  });
  function fillSiteBoard(document) {
    const results = document.getElementById("site-results");
    const sheet = document.querySelector(".sheet");
    for (let i=sheet.querySelectorAll(".release").length+1; i<=101; i++) {
      const link = document.createElement("a");
      link.href = "#test-"+i;
      link.dataset.domain = "site"+i+".example";
      link.dataset.names = "Example "+i;
      link.innerHTML = "<span>"+i+"</span> Example "+i;
      results.prepend(link);
      const section = document.createElement("article");
      section.id = "test-"+i;
      section.className = "release";
      section.innerHTML = '<h2><a href="https://site'+i+'.example/">Example '+i+'</a></h2>';
      sheet.prepend(section);
    }
  }
  test(lang+" · constellations open by default, link directly and preserve searches across both views",()=>{
    const {document,window} = parseHTML(read(prefix+"sites/index.html"));
    window.location = {hash:""};
    const views = document.querySelector(".view-switch");
    assert.ok(views.hidden);
    runInNewContext(siteScripts,{window,document});
    const active = ()=>views.querySelector('[aria-current="true"]').href;
    function navigate(hash) {
      window.location.hash = hash;
      window.dispatchEvent(new window.Event("hashchange"));
    }
    assert.equal(views.hidden,false);
    assert.equal(active(),"#stars");
    assert.ok(document.body.classList.contains("sky-view"));
    assert.equal(views.querySelectorAll("a svg").length,2);
    const stars=[...document.querySelectorAll(".star-field a")];
    const destinations=[...document.querySelectorAll(".release h2 a")];
    assert.deepEqual(stars.map(a=>a.href),destinations.map(a=>a.href));
    for(const star of stars) {
      assert.equal(star.target,"_blank");
      assert.equal(star.rel,"noopener");
      assert.equal(star.querySelector(".star-domain").textContent,new URL(star.href).hostname);
    }
    const search=document.querySelector(".star-search input");
    search.value="美運";
    search.dispatchEvent(new window.Event("input"));
    assert.equal(document.querySelectorAll(".star").length,1);
    assert.equal(document.querySelector(".star").href,"https://offer.cards/");
    navigate("#directory");
    assert.equal(active(),"#directory");
    assert.equal(document.querySelector(".directory input").value,"美運");
    assert.equal(document.querySelector("#site-results a:not([hidden])").href,"#amex-web");
    navigate("#stars");
    navigate("#updates");
    assert.equal(active(),"#directory");
    assert.equal(document.body.classList.contains("sky-view"),false);
  });
  function skyFixture() {
    const {document,window} = parseHTML(read(prefix+"sites/index.html"));
    window.location = {hash:""};
    const viewport = document.querySelector(".sky-window");
    const chart = viewport.querySelector(".sky-map");
    const field = viewport.querySelector(".star-field");
    const home = document.querySelector(".recenter");
    const percent = home.querySelector(".zoom-level");
    const hero = chart.querySelector(".hero");
    Object.defineProperties(viewport,{clientWidth:{value:400},clientHeight:{value:500}});
    viewport.getBoundingClientRect = () => ({left:10,top:76,width:400,height:500});
    function position(el,x,y) {
      el.getBoundingClientRect = () => ({left:x-10,top:y-10,width:20,height:20,bottom:y+10});
    }
    position(hero,210,300);
    position(chart.querySelector(".moon"),210,300);
    const replace = field.replaceChildren.bind(field);
    field.replaceChildren = (...nodes) => {
      replace(...nodes);
      nodes.forEach((el,i) => {
        const x = [110,310,330,90][i], y = [180,150,440,470][i];
        position(el,x,y);
        position(el.querySelector(".spark"),x,y);
      });
    };
    runInNewContext(siteScripts,{window,document});
    const star = chart.querySelector("a.star");
    function send(target,type,data={}) {
      const e = new window.Event(type,{bubbles:true,cancelable:true});
      Object.assign(e,data);
      target.dispatchEvent(e);
      return e.defaultPrevented;
    }
    function point(type,x,y,pointerType="touch",pointerId=1) {
      send(star,type,{pointerId,pointerType,button:0,isPrimary:pointerId===1,clientX:x,clientY:y});
    }
    function delta(el) {
      const match = el.style.transform.match(/translate3d\(([^,]+)px,([^,]+)px,0\) scale\(([^)]+)\)/);
      assert.ok(match,el.style.transform);
      return match.slice(1).map(Number);
    }
    return {document,window,chart,viewport,home,star,hero,percent,point,send,delta};
  }
  test(lang+" · spherical drag keeps the grabbed star under the pointer and does not follow dragged links",()=>{
    const {chart,viewport,home,star,hero,point,send,delta,document} = skyFixture();
    assert.equal(home.getAttribute("aria-label"),copy("回到中心","Recenter map","中心に戻す"));
    assert.ok(chart.contains(document.querySelector(".star-lines")));
    assert.ok(chart.contains(chart.querySelector(".moon")));
    assert.equal(chart.contains(home),false);
    assert.equal(chart.contains(document.querySelector(".star-search")),false);
    const centered = star.style.transform;
    for (const kind of ["mouse","touch"]) {
      point("pointerdown",110,180,kind);
      point("pointermove",112,178,kind);
      assert.equal(star.style.transform,centered);
      point("pointermove",190,120,kind);
      const [x,y] = delta(star);
      assert.ok(Math.abs(x-80)<.01 && Math.abs(y+60)<.01);
      assert.ok(Math.abs(delta(hero)[0]-x)>1,"nearby moon and distant star rotate through different arcs");
      const dragged = star.style.transform;
      point("pointermove",125,145,kind,2);
      assert.equal(star.style.transform,dragged);
      point("pointerup",190,120,kind);
      assert.ok(send(star,"click",{detail:1}));
      assert.equal(viewport.classList.contains("dragging"),false);
      point("pointerdown",12,12,kind);
      point("pointerup",12,12,kind);
      assert.equal(send(star,"click",{detail:1}),false);
      home.click();
      assert.equal(star.style.transform,centered);
    }
    point("pointerdown",100,100);
    point("pointermove",-800,800);
    point("pointercancel",-800,800);
    const cancelled = star.style.transform;
    point("pointermove",100,100);
    assert.equal(star.style.transform,cancelled);
    send(star,"keydown",{key:"Home"});
    assert.equal(star.style.transform,centered);
  });
  test(lang+" · sky rotates past the back of the sphere and returns from the opposite side",()=>{
    const {star,send,delta,home} = skyFixture();
    const start = star.style.transform;
    const positions = [];
    for (let i=0;i<32;i++) {
      send(star,"keydown",{key:"ArrowLeft"});
      const [x,y,scale] = delta(star);
      assert.ok([x,y,scale].every(Number.isFinite));
      positions.push(110+x);
    }
    const right = positions.findIndex(x=>x>410);
    const left = positions.findIndex((x,i)=>i>right && x<10);
    assert.ok(right>0 && left>right);
    assert.ok(positions.slice(left).some(x=>x>10 && x<410));
    home.click();
    assert.equal(star.style.transform,start);
  });
  test(lang+" · two fingers zoom around their moving midpoint and transition back to one-finger rotation",()=>{
    const {home,star,percent,point,send,delta} = skyFixture();
    const centered = star.style.transform;
    point("pointerdown",60,180);
    point("pointerdown",160,180,"touch",2);
    point("pointermove",260,180,"touch",2);
    assert.equal(percent.textContent,"200%");
    assert.equal(percent.hidden,false);
    assert.ok(Math.abs(delta(star)[0]-50)<.01 && Math.abs(delta(star)[1])<.01);
    assert.ok(delta(star)[2]>1);
    const doubled = star.style.transform;
    point("pointerdown",80,80,"touch",3);
    point("pointermove",200,180,"touch",3);
    assert.equal(star.style.transform,doubled);
    point("pointermove",110,180,"touch",2);
    assert.equal(percent.textContent,"50%");
    point("pointerup",110,180,"touch",2);
    const single = star.style.transform;
    point("pointermove",85,210);
    assert.notEqual(star.style.transform,single);
    assert.equal(percent.textContent,"50%");
    point("pointerup",85,210);
    assert.ok(send(star,"click",{detail:1}));
    home.click();
    assert.equal(percent.textContent,"100%");
    assert.equal(percent.hidden,true);
    assert.equal(star.style.transform,centered);
  });
  test(lang+" · wheel, trackpad and keyboard zoom keep the focus and reset both pose and scale",()=>{
    const {chart,star,home,hero,percent,delta,send,document,window} = skyFixture();
    const centered = star.style.transform;
    const anchor = {clientX:110,clientY:180};
    const wheel = (deltaY,opts={}) => send(star,"wheel",{...anchor,deltaY,...opts});
    assert.equal(wheel(-100,{metaKey:true}),false);
    assert.equal(star.style.transform,centered);
    assert.ok(wheel(-100));
    assert.equal(percent.textContent,"125%");
    assert.ok(Math.abs(delta(star)[0])<.01 && Math.abs(delta(star)[1])<.01);
    assert.ok(delta(hero)[0]>15);
    assert.ok(wheel(100));
    assert.equal(percent.textContent,"100%");
    assert.ok(wheel(-20,{ctrlKey:true}));
    assert.equal(percent.textContent,"122%");
    for (let i=0;i<8;i++) wheel(-3,{deltaMode:2});
    assert.equal(percent.textContent,"300%");
    for (let i=0;i<20;i++) wheel(3,{deltaMode:1});
    assert.equal(percent.textContent,"50%");
    home.click();
    assert.ok(send(star,"gesturestart",{...anchor,scale:1}));
    assert.ok(send(star,"gesturechange",{...anchor,scale:1.6}));
    assert.equal(percent.textContent,"160%");
    send(star,"gestureend");
    send(star,"keydown",{key:"ArrowDown"});
    send(star,"keydown",{key:"+"});
    assert.equal(percent.textContent,"200%");
    send(star,"keydown",{key:"Home"});
    assert.equal(percent.textContent,"100%");
    assert.equal(star.style.transform,centered);
    wheel(-80);
    const search = document.querySelector(".star-search input");
    search.value="01";
    send(search,"input");
    assert.equal(percent.textContent,"100%");
    const result = chart.querySelector("a");
    assert.equal(result.href,"https://offer.cards/");
    send(result,"wheel",{...anchor,deltaY:100});
    assert.equal(percent.hidden,false);
    window.location.hash="#directory";
    send(window,"hashchange");
    assert.equal(percent.hidden,true);
    assert.equal(hero.style.transform,"");
    assert.equal(send(hero,"wheel",{deltaY:80}),false);
    assert.equal(send(hero,"gesturestart",{scale:1}),false);
    assert.equal(send(hero,"dragstart"),false);
    assert.equal(send(hero,"keydown",{key:"ArrowDown"}),false);
  });
  test(lang+" · 101 sites form 10 distinct constellations with direct search across groups",()=>{
    const {document,window} = parseHTML(read(prefix+"sites/index.html"));
    window.location = {hash:""};
    fillSiteBoard(document);
    runInNewContext(siteScripts,{window,document});
    const field = document.querySelector(".star-field");
    assert.equal(field.querySelectorAll(".cluster").length,10);
    assert.equal(field.querySelectorAll(".spark").length,101);
    const urls = [];
    for(let group=9;group>=0;group--) {
      field.querySelector('[data-group="'+group+'"]').click();
      const sites = [...field.querySelectorAll("a.star")];
      assert.equal(sites.length,group===9?11:10);
      urls.push(...sites.map(site=>site.href));
      document.querySelector(".back-sky").click();
    }
    assert.deepEqual(urls,[...document.querySelectorAll(".release h2 a")].map(a=>a.href));
    const input = document.querySelector(".star-search input");
    input.value="site10";
    input.dispatchEvent(new window.Event("input"));
    assert.deepEqual([...field.querySelectorAll("a")].map(a=>a.href),[101,100,10].map(i=>"https://site"+i+".example/"));
    for(const [q,url] of [["1","https://offer.cards/"],["#101","https://site101.example/"],["site83.example","https://site83.example/"],["MeiYun","https://offer.cards/"]]) {
      input.value=q;
      input.dispatchEvent(new window.Event("input"));
      assert.deepEqual([...field.querySelectorAll("a")].map(a=>a.href),[url]);
    }
  });
  test(lang+" · site directory searches 101 sites by exact number, localized name or domain",()=>{
    const {document,window} = parseHTML(read(prefix+"sites/index.html"));
    window.location = {hash:"#directory"};
    const directory = document.querySelector(".directory");
    const toggle = directory.querySelector("button");
    const input = directory.querySelector('input[type="search"]');
    const results = document.getElementById(input.getAttribute("aria-controls"));
    const status = directory.querySelector('[role="status"]');
    const sheet = document.querySelector(".sheet");
    assert.ok(input.parentElement.hidden);
    assert.ok(input.getAttribute("aria-label"));
    fillSiteBoard(document);
    directory.querySelector("#site-links").scrollIntoView = ()=>{};
    runInNewContext(siteScripts,{window,document});
    const visible = ()=>[...results.querySelectorAll("a:not([hidden])")].map(a=>a.href);
    function find(value) {
      input.value=value;
      input.dispatchEvent(new window.Event("input",{bubbles:true}));
      return visible();
    }
    function key(key,isComposing=false) {
      const event = new window.Event("keydown",{bubbles:true,cancelable:true});
      Object.assign(event,{key,isComposing});
      input.dispatchEvent(event);
    }
    assert.equal(input.parentElement.hidden,false);
    const all = visible();
    assert.equal(results.querySelectorAll("[data-domain]").length,101);
    for (const q of ["1","01","#01","美運"," MeIYun ","OFFER.CARDS","https://offer.cards","https://www.offer.cards/en/"]) {
      assert.deepEqual(find(q),["#amex-web"],q);
    }
    for (const q of ["０２","新年祝福","New Year","メッセージ","year.gifts"]) {
      assert.deepEqual(find(q),["#newyear-gifts"],q);
    }
    for (const i of [10,100,101]) assert.deepEqual(find(String(i)),["#test-"+i]);
    assert.deepEqual(find("site10"),["#test-101","#test-100","#test-10"]);
    assert.match(status.textContent,/3/);
    assert.equal(sheet.querySelectorAll(".release:not([hidden])").length,101);
    assert.deepEqual(find(""),all);
    toggle.click();
    assert.deepEqual(find("102"),[]);
    assert.match(status.textContent, en ? /No sites/ : ja ? /見つかりません/ : /找不到/);
    key("Enter");
    assert.equal(toggle.getAttribute("aria-expanded"),"true");
    key("Escape");
    assert.deepEqual(visible(),all);
    assert.equal(toggle.getAttribute("aria-expanded"),"true");
    let clicked;
    results.addEventListener("click",event=>{clicked=event.target.href;});
    find("short.mov");
    key("Enter",true);
    assert.equal(clicked,undefined);
    key("Enter");
    assert.equal(clicked,"#pixshort");
    assert.equal(toggle.getAttribute("aria-expanded"),"false");
    assert.equal(input.value,"");
    assert.deepEqual(visible(),all);
  });
  test(lang+" · the portfolio includes the project and a localized, illustrated build note before JavaScript",()=>{
    const site = parseHTML(read(prefix+"sites/index.html")).document;
    const aboutPath = lang === "zh-Hant" ? "/about.html" : "/"+prefix+"about/";
    const title = copy("101 個獨立網站計畫｜開發者作品集・0x6.ai","101 Indie Websites – An Indie Developer’s Portfolio | 0x6.ai","101 の個人サイト計画｜開発者ポートフォリオ・0x6.ai");
    assert.equal(site.title,title);
    assert.equal(site.querySelector('meta[property="og:title"]').content,title);
    assert.equal(site.querySelectorAll("h1").length,1);
    assert.equal(site.querySelector("h1").textContent,copy("101 個獨立網站計畫","Building 101 Indie Websites","101 の個人サイト計画"));
    assert.equal(site.querySelector(".plan a").href,aboutPath);
    assert.match(site.querySelector(".plan").textContent, en ? /language versions share/ : ja ? /言語版は同じ枠/ : /語言版本共用/);
    const note = site.querySelector(site.querySelector("#newyear-gifts .notes-link").href);
    assert.equal(note.id,"notes-newyear-gifts");
    assert.match(note.querySelector(".byline").textContent,/ 02 · /);
    assert.match(note.textContent, en ? /Taipei.*Tokyo/s : /台北.*東京/s);
    assert.match(note.textContent,/19:59:59.*20:00:00/);
    const images = [...note.querySelectorAll("figure img")];
    assert.deepEqual(images.map(img=>img.src),["/images/newyear-sealed.webp","/images/newyear-opened.webp"]);
    for(const img of images){
      assert.ok(existsSync(new URL(".."+img.src,import.meta.url)));
      assert.equal(img.parentElement.href,img.src);
      assert.equal(img.getAttribute("loading"),"lazy");
      assert.match(img.alt, en ? /Traditional Chinese/ : ja ? /繁体字中国語/ : /範例賀卡/);
      assert.ok(img.closest("figure").querySelector("figcaption").textContent.trim());
    }
    const schema = JSON.parse(site.querySelector('script[type="application/ld+json"]').textContent);
    assert.equal(schema.name,title);
    assert.equal(schema.mainEntity.numberOfItems,site.querySelectorAll(".board a").length);
    const about = parseHTML(read(lang === "zh-Hant" ? "about.html" : prefix+"about/index.html")).document;
    const links = about.querySelectorAll('main a[href="/'+prefix+'sites/"]');
    assert.equal(links.length,1);
    assert.equal(links[0].textContent,copy("101 個獨立網站計畫","101 Indie Websites","101 の個人サイト計画"));
  });
  test(lang+" · site updates are dated, localized and independent of the launch count",()=>{
    const {apps,websiteCollection:group} = JSON.parse(read("apps.json"));
    const doc = parseHTML(read(prefix+"sites/index.html")).document;
    assert.equal(doc.querySelector(".updates-link").href,"#updates");
    const log = doc.querySelector("#updates");
    assert.equal(log.querySelector("h2").textContent,copy("作品更新紀錄","Site updates","作品の更新履歴"));
    assert.equal(log.querySelectorAll(".update-group").length,group.members.length);
    for(const [i,id] of group.members.entries()){
      const app = apps.find(a=>a.id===id);
      const heading = log.querySelector("#updates-"+id);
      assert.equal(heading.querySelector("a").href,"#"+id);
      assert.ok(heading.textContent.startsWith(String(i+1).padStart(2,"0")+" · "+app.name[lang]));
      const rows = [...heading.parentElement.querySelectorAll("li")];
      const expected = [...app.siteUpdates].sort((a,b)=>b.date.localeCompare(a.date));
      assert.deepEqual(rows.map(row=>row.querySelector("time").getAttribute("datetime")),expected.map(e=>e.date));
      for (const [n,entry] of expected.entries()) {
        assert.ok(rows[n].querySelector("h4").textContent.includes(entry.title[lang]));
        assert.equal(rows[n].querySelector("p").textContent,entry.detail[lang]);
      }
    }
    for (const a of log.querySelectorAll("a")) assert.ok(doc.querySelector(a.href),a.href);
    const first = log.querySelector("#updates-newyear-gifts").parentElement;
    assert.ok(first.querySelector('a[href="#notes-newyear-gifts"]'));
    assert.equal(first.querySelector('time[datetime="2026-12-12"]').textContent,en?"December 12, 2026":"2026年12月12日");
    assert.equal(doc.querySelector(".board-heading span").textContent,group.members.length+" / "+group.goal);
  });
  test(lang+" · Taiwan stories link to the playlist on the AI channel, with the retired channel unlisted",()=>{
    assert.doesNotMatch(home,/danbing-taiwan|0x6taiwan|Hh7osNQqM4k|蛋餅看 Taiwan/);
    const docs = [parseHTML(home).document];
    for (const view of ["grid","list"]) {
      const category = filter("?category=youtube&sort=newest",view);
      assert.deepEqual(ids(category),["danbing-ai"]);
      assert.deepEqual(ids(filter("?q=0x6taiwan",view)),[]);
      const stories = filter("?q="+encodeURIComponent(copy("台灣故事","Taiwan stories","台湾の物語")),view);
      assert.ok(ids(stories).includes("danbing-ai"));
      docs.push(category,stories,filter("",view));
    }
    for (const doc of docs) {
      assert.equal(doc.querySelector("#danbing-taiwan"),null);
      const work = doc.querySelector("#danbing-ai");
      assert.equal(work.querySelector(".tile-link").textContent,"蛋餅看 AI");
      assert.equal(work.querySelector(".tile-link").href,"https://www.youtube.com/@0x6ai");
      assert.match(work.querySelector(".tile-summary").textContent, en ? /stories from Taiwan/ : ja ? /台湾の物語/ : /台灣故事/);
      assert.match(work.querySelector(".tile-desc").textContent, en ? /Taiwan playlist/ : ja ? /Taiwan/ : /台灣故事/);
      assert.ok(work.querySelector('a.tile-extra[href="https://www.youtube.com/shorts/wsYsjTwhZfw"]'));
      const playlist = work.querySelector('a.tile-extra[href="https://www.youtube.com/playlist?list=PLcmoNEKtezW8"]');
      assert.match(playlist.textContent, en ? /Taiwan playlist/ : ja ? /Taiwan の再生リスト/ : /「Taiwan」播放清單/);
      const banner = work.querySelector(".tile-thumb img");
      assert.equal(banner.getAttribute("src"),"/images/danbing-ai.webp?v=42e7f45c");
      const avatar = work.querySelector(".tile-info > img.tile-avatar");
      assert.equal(avatar.getAttribute("src"),"/images/danbing-ai-avatar.webp");
      assert.equal(avatar.getAttribute("alt"),"");
      assert.equal(doc.querySelectorAll(".work-tile .tile-avatar").length,1);
      for (const link of work.querySelectorAll("a")) {
        assert.equal(link.target,"_blank");
        assert.equal(link.getAttribute("rel"),"noopener");
      }
    }
    assert.ok(existsSync(new URL("../images/danbing-ai.webp",import.meta.url)));
    assert.ok(existsSync(new URL("../images/danbing-ai-avatar.webp",import.meta.url)));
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
    const about = parseHTML(read(lang === "zh-Hant" ? "about.html" : prefix+"about/index.html")).document;
    const paths = [...about.querySelectorAll("main .work-paths dd a")];
    const hosts = ["history","atc","tallybud","sfr","shuhai","keep","x","galaxy","blog","game","connect6"];
    const expected = hosts.map(host=>"https://"+host+".0x6.ai/"+(lang !== "zh-Hant" && ["keep","sfr","tallybud"].includes(host)?lang+"/":""));
    expected.push("/"+prefix+"sites/", "https://offer.cards/", "https://offer.cards/assets/info/guide.html#airport-lounges");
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
  test(lang+" · PageKeepsakes keeps distinct Mac and mobile downloads across views",()=>{
    const mac = filter("?category=mac");
    assert.deepEqual(ids(mac),["pagekeepsakes"]);
    assert.equal(mac.querySelector('[data-category="mac"]').getAttribute("aria-pressed"),"true");
    for (const doc of [parseHTML(home).document,mac,filter("?category=ios","list"),filter("?tag=mac","list")]) {
      const tile = doc.querySelector("#pagekeepsakes");
      assert.match(tile.querySelector(".tile-category").textContent,/iOS.*macOS/);
      assert.ok(tile.querySelector('[data-tag="mac"]'));
      assert.match(tile.querySelector(".tile-desc").textContent,/Mac/);
      assert.match(tile.querySelector(".tile-summary").textContent,/Mac/);
      for (const region of ["tw","jp"]) {
        for (const [id,platform] of [["6842395913",/Mac App Store/],["6842395459",/iPhone.*iPad/]]) {
          const link = tile.querySelector('a[href="https://apps.apple.com/'+region+'/app/id'+id+'"]');
          assert.match(link.textContent,platform);
          assert.ok(link.textContent.includes(region === "tw" ? copy("台灣","Taiwan","台湾") : copy("日本","Japan","日本")));
          assert.equal(link.getAttribute("target"),"_blank");
          assert.equal(link.getAttribute("rel"),"noopener");
        }
      }
    }
    assert.match(parseHTML(tour).document.querySelector('.moment[data-key="reading"]').textContent,/Mac/);
  });
  test(lang+" · dual-platform works and regional App Store links",()=>{
    const store = filter("?category=ios");
    const web = ids(filter("?category=web"));
    const links = [...store.querySelectorAll('.work-tile a.tile-extra[href^="https://apps.apple.com/"]')].map(n=>n.href);
    const catalog = JSON.parse(read("apps.json")).apps.filter(a=>a.listed);
    const expected = catalog.flatMap(a=>a.extra?.map(e=>e.url).filter(u=>u.startsWith("https://apps.apple.com/")) || []);
    assert.deepEqual(links.sort(),expected.sort());
    assert.ok(web.includes("indie-sites") && !web.includes("amex-web"));
    assert.ok(web.includes("x-galaxy"));
    for (const id of ["amex-web","x-galaxy"]) {
      assert.ok(ids(store).includes(id));
      assert.match(store.querySelector("#"+id+" .tile-category").textContent,/iOS/);
    }
    for (const id of ["pagekeepsakes","tallybud","atc"]) assert.ok(ids(store).includes(id));
    const list=filter("?category=ios&sort=newest","list");
    assert.ok(list.querySelector("#works-list.is-list"));
    assert.deepEqual(ids(list),catalog.filter(a=>ids(store).includes(a.id)).map(a=>a.id));
    assert.deepEqual(ids(filter("?category=ios&q=tallybud")),["tallybud"]);
    assert.deepEqual(ids(filter("?category=ios&q=offer.cards")),["amex-web"]);
    assert.deepEqual([...list.querySelectorAll("#amex-web a.tile-extra")].map(a=>a.href),
      ["https://apps.apple.com/tw/app/6821340794","https://apps.apple.com/jp/app/6821340794"]);
  });
}
