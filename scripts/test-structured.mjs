import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseHTML} from "linkedom";
import {products, productId, studio} from "../worker/popularity/products.mjs";
import {enhance, decorate} from "../worker/popularity/structured.mjs";
import worker, {sites} from "../worker/popularity/index.mjs";

const read = path => readFileSync(new URL("../"+path, import.meta.url),"utf8");
const markup = (url,body="",extra="") => `<html lang="en"><head><title>Example &amp; Test</title><link rel="canonical" href="${url}">${extra}</head><body>${body}</body></html>`;
const graph = html => JSON.parse(parseHTML(html).document.querySelector("#portfolio-graph").textContent)["@graph"];

test("every localized portfolio lists the linked products once, with stable IDs",()=>{
  for(const locale of ["","en/","ja/"]) {
    for(const page of ["","sites/"]) {
      const d = parseHTML(read(locale+page+"index.html")).document;
      const data = JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent);
      const collection = data["@graph"]?.find(v=>v["@type"]==="CollectionPage") || data;
      assert.equal(collection.url,d.querySelector('link[rel="canonical"]').href);
      const items=collection.mainEntity.itemListElement;
      assert.equal(new Set(items.map(v=>v.item["@id"])).size,page?JSON.parse(read("apps.json")).websiteCollection.members.length:products.size);
      for(const x of items) {
        assert.ok([...d.querySelectorAll("a")].some(a=>a.href===x.url));
        assert.equal(x.item["@id"],productId(new URL(x.url).hostname));
        assert.equal(x.item.publisher["@id"],studio);
      }
    }
  }
});

test("public graph covers every linked app, retains existing ratings and never duplicates IDs",()=>{
  const routes=JSON.parse(read("worker/popularity/wrangler.jsonc")).routes.map(r=>r.pattern);
  for (const host of products.keys()) {
    const url=new URL("https://"+host+"/");
    const id=productId(host);
    if(host!=="galaxy.0x6.ai") assert.ok(routes.includes(url.href)||routes.includes(url.href+"*"),host);
    const result=enhance(url,markup(url));
    const entities=graph(result);
    assert.equal(entities.find(n=>n["@id"]===id).publisher["@id"],studio);
    assert.equal(entities.find(n=>n["@id"]===url.href+"#page").about["@id"],id);
    assert.equal(enhance(url,result),result);
  }
  const url=new URL("https://keep.0x6.ai/");
  const prior='<script type="application/ld+json">{"@type":"SoftwareApplication","@id":"https://keep.0x6.ai/#app","aggregateRating":{"ratingValue":4.5}}</script>';
  const result=enhance(url,markup(url,"",prior));
  assert.ok(result.includes(prior));
  assert.ok(!graph(result).some(n=>n["@id"]===productId(url.hostname)));
});

test("the byline, article dates and product mention come from the visible tutorial",()=>{
  const url=new URL("https://blog.0x6.ai/blog/how-to-make-youtube-shorts/");
  const html=markup(url,'<time datetime="2026-12-20"></time><time datetime="2026-12-21"></time><a href="https://pixshort.mov/">PixShort</a>','<meta name="author" content="蛋餅先生">');
  const post=graph(enhance(url,html)).find(n=>n["@type"]==="BlogPosting");
  assert.equal(post.author.name,"蛋餅先生");
  assert.equal(post.datePublished,"2026-12-20");
  assert.equal(post.dateModified,"2026-12-21");
  assert.equal(post.mentions["@id"],productId("pixshort.mov"));
  assert.ok(!graph(enhance(url,markup(url))).some(n=>n["@type"]==="BlogPosting"));
});

test("private, alternate, non-HTML and noindex responses pass through unchanged", async()=>{
  const url="https://pixshort.mov/";
  const body=markup(url);
  for(const [path,method,status,headers,html] of [
    ["admin"],["?token=secret"],["?id=private"],["","POST"],["","HEAD"],["","GET",403],
    ["","GET",200,{"content-type":"application/json"}],["","GET",200,{"x-robots-tag":"noindex"}],
    ["","GET",200,{},markup(url,"",'<meta name="robots" content="noindex,follow">')],
    ["","GET",200,{},markup(url+"other")]
  ]){
    const res=new Response(html||body,{status:status||200,headers:{"content-type":"text/html",...headers}});
    assert.equal(await decorate(new Request(url+path,{method:method||"GET"}),res),res);
  }
});
test("the public route forwards to the right service and leaves counters and cookies alone",async()=>{
  for(const [host,binding] of [["shuhai","SHUHAI"],["game","GAME"],["connect6","CONNECT6"],["agentusecases","FIELD"]]){
    const url="https://"+host+".0x6.ai/";
    assert.equal(sites.has(host+".0x6.ai"),false);
    const res=await worker.fetch(new Request(url),{[binding]:{fetch:r=>{
      assert.equal(r.url,url);
      return new Response(markup(url),{headers:{"content-type":"text/html",etag:"old","set-cookie":"test=1","content-security-policy":"default-src 'self'"}});
    }}},{});
    assert.equal(res.headers.get("etag"),null);
    assert.equal(res.headers.get("set-cookie"),"test=1");
    assert.equal(res.headers.get("content-security-policy"),"default-src 'self'");
    assert.ok(graph(await res.text()).length>1);
  }
});

test("the measured examples use three locales and preserve the original controls",async()=>{
  for(const [href,content,expected] of [
    ["https://pixshort.mov/",'<section><p class="terms"></p></section><section class="showcase"><video id="demo"></video></section>',"629"],
    ["https://camai.cc/en/mountains",'<p id="mountainIntro"></p>',"Ebino"],
    ["https://offer.cards/assets/info/guide.html",'<ol></ol><div class="info-card"><h3 data-i18n="info.loungeExample">Example</h3></div>',"MPL"]
  ]) {
    const result=enhance(new URL(href),markup(href,content));
    const d=parseHTML(result).document;
    assert.ok(d.querySelector("#field-checks").textContent.includes(expected));
    assert.equal(d.querySelectorAll("details").length,3);
    if(href.includes("pixshort")){
      assert.ok(d.querySelector("#demo"));
      assert.equal(d.querySelectorAll("style").length,0);
      const css=await worker.fetch(new Request(new URL(d.querySelector('link[rel="stylesheet"]').href,href)),{},{});
      assert.match(css.headers.get("content-type"),/^text\/css/);
    }
  }
});
test("blog archive and related dates never create a fictitious post or edit",()=>{
  const posts = new URL("https://blog.0x6.ai/blog/");
  const author = '<meta name="author" content="蛋餅先生">';
  const sample = '<header class="article-heading with-lead"><time datetime="2026-12-29"></time></header><time datetime="2026-12-22"></time>';
  assert.ok(!graph(enhance(posts,markup(posts,sample,author))).some(n=>n["@type"]==="BlogPosting"));
  const article = new URL("guishan-island-animation/",posts);
  const post=graph(enhance(article,markup(article,sample,author))).find(n=>n["@type"]==="BlogPosting");
  assert.equal(post.datePublished,"2026-12-29");
  assert.equal(post.dateModified,undefined);
  assert.equal(post.mentions,undefined);
});

test("localized viewing and payment terms stay with the sample controls and leave checkout alone",()=>{
  const url=new URL("https://pixshort.mov/");
  const src=markup(url.href,'<main><section><p class="terms"></p></section><section class="showcase"><video id="demo"></video><div class="carousel"><div id="dots"></div></div></section></main>');
  const result=enhance(url,src);
  const doc=parseHTML(result).document;
  const notes=doc.querySelectorAll(".showcase .carousel + #sample-guide .sample-info");
  assert.deepEqual(Array.from(notes,x=>x.lang),["zh-Hant","en","ja"]);
  for(const note of notes){
    for(const text of ["9:16","Google","US$1.99","US$7.99","10"])assert.ok(note.textContent.includes(text),text);
    assert.equal(note.querySelector("a").href,"/terms?lang="+note.lang);
  }
  assert.equal(enhance(url,result),result);
  assert.equal(enhance(new URL("https://pixshort.mov/paid/order"),src),src);
});

test("terminal checks accompany the original Taiwan lounge links in each language",()=>{
  const url=new URL("https://offer.cards/assets/info/guide.html");
  const body='<ol></ol><div class="info-card"><h3 data-i18n="info.loungeExample">Example</h3><a href="https://www.americanexpress.com/zh-tw/travel/lounges/the-platinum-card/TPE/">TPE</a></div>';
  const doc=parseHTML(enhance(url,markup(url.href,body))).document;
  const notes=doc.querySelectorAll("#field-checks > div.info-card");
  assert.equal(notes.length,3);
  for(const el of notes)for(const word of ["Terminal 1","Terminal 2","MPL","TPE"])assert.ok(el.textContent.includes(word));
  assert.equal(doc.querySelectorAll("a").length,1);
});
