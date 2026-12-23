import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../worker/robots/index.mjs";
import { profiles } from "../worker/robots/galaxy.mjs";
import keys from "../worker/robots/public-keys.json" with { type: "json" };
const {routes} = JSON.parse(readFileSync(new URL("../worker/robots/wrangler.jsonc",import.meta.url)));
const hosts = new Set(routes.map(r=>r.pattern));
const get = (url, method="GET")=>worker.fetch(new Request(url, {method}));
test("public keys are unique per host and served only by exact routes",async()=>{
  assert.equal(hosts.size, routes.length);
  assert.equal(new Set(Object.values(keys)).size,Object.keys(keys).length);
  assert.ok(keys["offer.cards"]);
  assert.deepEqual(routes.filter(r=>r.zone_name==="offer.cards").map(r=>r.pattern),["https://offer.cards/indexnow.txt"]);
  for(const [host,key] of Object.entries(keys)){
    assert.match(key,/^[a-f0-9]{32}$/);
    if(host==="0x6.ai"){
      assert.equal(readFileSync(new URL("../indexnow.txt",import.meta.url),"utf8").trim(),key);
      continue;
    }
    const url="https://"+host+"/indexnow.txt";
    assert.ok(hosts.has(url));
    assert.equal(await (await get(url)).text(),key);
    assert.equal((await get(url,"HEAD")).body,null);
  }
});
test("sitemaps and robots agree on all existing and new static routes",async()=>{
  for(const [sub,count] of Object.entries({connect6:1,shuhai:2,history:3,x:1,"taiwan-last-train":2,amex:4,atc:3,tallybud:9})){
    const base="https://"+sub+".0x6.ai/";
    const canonical=sub==="amex"?"https://offer.cards/":base;
    const txt=await (await get(base+"robots.txt")).text();
    assert.equal(txt.split("Sitemap: ").length,2);
    assert.ok(txt.includes("Sitemap: "+canonical+"sitemap.xml\n"));
    assert.match(txt,/User-agent: Bingbot\nAllow: \//);
    assert.match(txt,/User-agent: GPTBot[\s\S]*Disallow: \/\n/);
    assert.ok(hosts.has(base+"sitemap.xml"));
    const map=await (await get(base+"sitemap.xml")).text();
    const links=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
    assert.equal(links.length,count);
    assert.equal(new Set(links).size,count);
    assert.ok(links.every(l=>l.startsWith(canonical)&&!/[?#]/.test(l)));
    if(sub==="amex"){
      assert.ok(hosts.has(base+"robots.txt"));
      assert.deepEqual(links,["","assets/info/guide.html","assets/info/privacy.html","assets/info/support.html"].map(path=>canonical+path));
      assert.doesNotMatch(txt+map,/amex\.0x6\.ai/);
    }
    assert.equal((await get(base+"sitemap.xml","HEAD")).body,null);
  }
  assert.equal(await(await get("https://unknown.0x6.ai/robots.txt")).text(),"User-agent: *\nDisallow: /\n");
  assert.match(await(await get("https://game.0x6.ai/robots.txt")).text(),/Disallow: \/auth\//);
});
test("only substantial public profiles are included across catalog pages", async()=>{
  const iu={handle:"_IUofficial",name:"IU",posts:22,bio:"A public profile",lost:false,sample:false};
  const input=[{}, {lost:true},{sample:true},{posts:1},{pending:true},{bio:""},{name:""},{handle:"../invalid"},{posts:3}]
    .map((over,i)=>({...iu,handle:i?"h"+i:iu.handle,...over}));
  const catalog=async url=>Response.json(url.endsWith("manifest.json")?
    {pages:3,page_size:4,total:input.length,version:1,sample:false}:
    input.slice((+url.slice(-9,-5)-1)*4,+url.slice(-9,-5)*4));
  assert.deepEqual(await profiles(catalog),["/c/_iuofficial/","/c/h8/"]);
  input.at(-1).handle=iu.handle;
  await assert.rejects(profiles(catalog),/Mixed/);
  await assert.rejects(profiles(async()=>new Response("Challenge",{status:403})),/Unreadable/);
});

test("Microsoft training is disallowed separately from Bing search on each managed site", async()=>{
  const pref = "User-agent: __usage_ai-training\nDisallow: /\n\n";
  for(const host of Object.keys(keys)){
    if(host==="offer.cards" || host==="newyear.gifts" || host==="keep.0x6.ai") continue;
    const body=host==="0x6.ai"?readFileSync(new URL("../robots.txt",import.meta.url),"utf8"):
      await (await get("https://"+host+"/robots.txt")).text();
    assert.equal(body.split(pref).length,2,host);
    assert.match(body,/User-agent: Bingbot\nAllow: \/\n/);
    assert.match(body,/User-agent: GPTBot\nUser-agent: ClaudeBot\nUser-agent: Google-Extended\n(?:User-agent: [^\n]+\n)*Disallow: \/\n/);
  }
  assert.doesNotMatch(await (await get("https://ma.0x6.ai/robots.txt")).text(),/__usage_ai-training/);
});
