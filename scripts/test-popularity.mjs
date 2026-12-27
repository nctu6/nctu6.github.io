import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import worker, {sites, navigation, count, snapshot} from "../worker/popularity/index.mjs";

const read = path => readFileSync(new URL("../"+path, import.meta.url),"utf8");
const html = () => new Response("guide", {headers:{"content-type":"text/html; charset=utf-8"}});
const headers = {"user-agent":"Mozilla/5.0 Safari/605.1.15", accept:"text/html", "sec-fetch-dest":"document"};
const url = "https://keep.0x6.ai/guide";

test("all first-party works expose canonical scores and the seven counters use catalog IDs", () => {
  const works = JSON.parse(read("apps.json")).apps.filter(a=>a.listed && !a.pinned && a.popularityApi !== null);
  for (const a of works) assert.equal(a.popularityApi,"https://"+a.domain+"/popularity.json");
  const {routes} = JSON.parse(read("worker/popularity/wrangler.jsonc"));
  for (const [host,[id, paths]] of sites) {
    assert.equal(works.find(a=>a.domain===host).id,id);
    for (const p of paths.concat("/popularity.json")) {
      const u="https://"+host+p;
      assert.ok(routes.some(({pattern})=>pattern===u || (pattern.endsWith("*") && u.startsWith(pattern.slice(0,-1)))),u);
    }
  }
});

test("count only successful HTML navigations and ignore automated requests", () => {
  const req = h => new Request(url,{headers:{...headers,...h}});
  assert.ok(navigation(req(),html()));
  for (const agent of ["", "Mozilla/5.0 (Googlebot)", "Mozilla/5.0 (ClaudeBot)", "curl/8", "Mozilla/5.0 HeadlessChrome"]) {
    assert.equal(navigation(req({"user-agent":agent}), html()),false);
  }
  for (const h of [{"sec-fetch-dest":"image"},{"purpose":"prefetch"},{"sec-purpose":"prerender"},{"sec-fetch-mode":"cors"}]) {
    assert.equal(navigation(req(h),html()),false);
  }
  for (const botManagement of [{verifiedBot:true},{score:8}]) {
    assert.equal(navigation(Object.assign(req(),{cf:{botManagement}}),html()),false);
  }
  assert.equal(navigation(req(),new Response("not html")),false);
  assert.equal(navigation(req(),new Response("",{status:404,headers:{"content-type":"text/html"}})),false);
});

test("query-bearing homepages count once, omit parameters from D1 and normalize only AtC's origin request", async t => {
  const {routes} = JSON.parse(read("worker/popularity/wrangler.jsonc"));
  const bypass = JSON.parse(read("worker/popularity/bypass.json"));
  const robots = JSON.parse(read("worker/robots/wrangler.jsonc")).routes;
  const writes=[], pending=[], forwarded=[];
  const origin = async req => {
    forwarded.push(req);
    if (req.url.includes("?lang=en")) return Response.redirect("https://camai.cc/en/",301);
    return html();
  };
  t.mock.method(globalThis, "fetch", origin);
  const env={KEEP:{fetch:origin}, DB:{prepare:()=>({bind:(...args)=>({run:()=>writes.push(args)})})}};
  const ctx={waitUntil:p=>pending.push(p),passThroughOnException(){}};
  for (const [host,[id]] of sites) {
    const base="https://"+host+"/";
    assert.ok(routes.some(r=>r.pattern===base+"*"),host);
    assert.ok(!bypass[host]?.includes("*"));
    if (host.endsWith(".0x6.ai") && host!=="keep.0x6.ai") {
      assert.ok(robots.some(r=>r.pattern===base+"robots.txt"),host);
    }
    const target=base+"?utm_source=0x6.ai&utm_campaign=a%2Fb&ref=one&ref=two";
    const start=writes.length;
    for (const req of [
      new Request(target,{headers}),
      new Request(target,{headers,method:"HEAD"}),
      new Request(target,{headers:{...headers,"user-agent":"Mozilla/5.0 Googlebot"}}),
      new Request(target,{headers:{...headers,"sec-purpose":"prefetch"}}),
      new Request(base+"other?utm_source=0x6.ai",{headers}),
    ]) {
      assert.equal((await worker.fetch(req,env,ctx)).status,200);
      const upstream=forwarded.at(-1);
      assert.equal(upstream.url,host==="atc.0x6.ai" && req.url===target ? base : req.url);
      assert.equal(upstream.method,req.method);
      assert.equal(upstream.headers.get("accept"),req.headers.get("accept"));
      assert.equal(new URL(req.url).searchParams.get("utm_source"),"0x6.ai");
    }
    await Promise.all(pending);
    assert.equal(writes.length,start+1,host);
    assert.equal(writes[start][0],id);
    assert.equal(writes[start].length,2);
    assert.match(writes[start][1],/^\d{4}-\d\d-\d\d$/);
  }
  const redirect=await worker.fetch(new Request("https://camai.cc/?lang=en&utm_source=0x6.ai",{headers}),env,ctx);
  assert.equal(redirect.status,301);
  await Promise.all(pending);
  assert.equal(writes.length,sites.size);
});

test("non-page services stay on their own origins",()=>{
  const bypass=JSON.parse(read("worker/popularity/bypass.json"));
  for (const [host,paths] of Object.entries({
    "camai.cc":["api/views","internal/refresh","image/12345/example.jpg"],
    "atc.0x6.ai":["api/v1/taiwan/coverage","health"],
    "tallybud.0x6.ai":["auth/apple/callback","auth/google?x=1","backup","session","account","health"],
    "sfr.0x6.ai":["assets/example.png","site.css?v=2"]
  })) {
    for (const p of paths) assert.ok(bypass[host].some(entry=>entry.endsWith("*") && p.startsWith(entry.slice(0,-1))),host+"/"+p);
  }
});

test("keep responses pass through unchanged, private routes and assets never count",async()=>{
  const calls=[], pending=[];
  const response=html();
  const env={KEEP:{fetch:async()=>response},DB:{prepare:()=>({bind:(...args)=>({run:()=>calls.push(args)})})}};
  const ctx={waitUntil:p=>pending.push(p)};
  for (const path of ["/guide?view=1","/ja/","/healthz","/private","/samples/kobo.md","/robots.txt"]) {
    assert.equal(await worker.fetch(new Request("https://keep.0x6.ai"+path,{headers}),env,ctx),response);
  }
  await Promise.all(pending);
  assert.deepEqual(calls.map(v=>v[0]),["pagekeepsakes","pagekeepsakes"]);
  assert.ok(calls.every(v=>v.length===2 && /^\d{4}-\d\d-\d\d$/.test(v[1])));
});

test("each feed is read-only, matches v1 exactly, and does not invent a score on database errors",async()=>{
  const now=new Date();
  const day=new Date(+now+28800000).toISOString().slice(0,10);
  for(const [host,[id]] of sites){
    const u="https://"+host+"/popularity.json";
    const env={DB:{prepare:()=>({bind:site=>({first:async()=>{assert.equal(site,id);return {day,score:0,updated:now.toISOString()};}})})}};
    const res=await worker.fetch(new Request(u),env);
    assert.equal(res.status,200);
    assert.equal(res.headers.get("access-control-allow-origin"),"*");
    assert.equal(res.headers.get("cache-control"),"public, max-age=3600");
    assert.deepEqual(await res.json(),{version:1,id,metric:"pageviews_30d",score:0,window_days:30,updated:now.toISOString()});
    assert.equal(await (await worker.fetch(new Request(u,{method:"HEAD"}),env)).text(),"");
    assert.equal((await worker.fetch(new Request(u,{method:"POST"}),env)).status,405);
    assert.equal((await worker.fetch(new Request(u),{})).status,503);
  }
});

test("SQLite: 30 complete Taipei days, stable midnight snapshot, isolated per site",async t=>{
  const {DatabaseSync}=await import("node:sqlite").catch(()=>({}));
  if (!DatabaseSync) return t.skip("SQLite integration requires Node 22.13+");
  const sqlite=new DatabaseSync(":memory:");
  t.after(()=>sqlite.close());
  sqlite.exec(read("worker/popularity/schema.sql"));
  const db={
    prepare(sql){
      const q=sqlite.prepare(sql);
      return {bind:(...args)=>({run:()=>q.run(...args),first:()=>q.get(...args),all:()=>q.all(...args)})};
    },
    batch:queries=>queries.map(q=>({results:q.all()}))
  };
  const now = new Date("2026-12-26T16:00:00Z");
  const at = delta => new Date(+now+delta);
  const d=86400000;
  for(const delta of [-30*d-1,-30*d,-2,-1,0]) await count(db,"atc",at(delta));
  await count(db,"camai",at(-1));
  const frozen=await snapshot(db,"atc",now);
  assert.equal(frozen.score,3);
  assert.equal(frozen.day,"2026-12-27");
  assert.deepEqual(await snapshot(db,"atc",at(6789)),frozen);
  assert.equal((await snapshot(db,"camai",now)).score,1);
  assert.equal((await snapshot(db,"pixshort",now)).score,0);
  assert.equal((await snapshot(db,"atc",at(d))).score,3);
  assert.equal((await snapshot(db,"atc",at(d*31))).score,0);
});
