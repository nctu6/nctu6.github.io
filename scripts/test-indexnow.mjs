import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {changes, capture, fingerprint, live, notify, pageURL} from "./indexnow.mjs";
import {skipIndexNow} from "./indexnow-pages.mjs";
import keys from "../worker/robots/public-keys.json" with { type: "json" };

const u="https://0x6.ai/", v="https://galaxy.0x6.ai/c/_iuofficial/", w="https://atc.0x6.ai/guide";
const page=(body="Guide",meta="")=>'<html><head><title>T</title>'+meta+'</head><body><main>'+body+'</main></body></html>';
const first=fingerprint(u,page()),second=fingerprint(u,page("Changed"));
test("Pages can skip notifications for one release only",()=>{
  assert.equal(skipIndexNow("Update About\n\nIndexNow: skip\n"),true);
  assert.equal(skipIndexNow("Explain IndexNow: skip"),false);
  assert.equal(skipIndexNow("IndexNow: skip\n\nNormal publication"),false);
  assert.equal(skipIndexNow("Update popularity data\n"),false);
});
function dir(t){
  const root=mkdtempSync(join(tmpdir(),"indexnow-test-"));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  return root;
}
test("unchanged HTML and deployment metadata cannot create a notification",async t=>{
  assert.equal(first,fingerprint(u,page('  Guide <script>newBuild()</script>','<style>p{color:red}</style>')));
  assert.notEqual(first,fingerprint(u,page('Guide','<meta name="description" content="Summary">')));
  assert.notEqual(first,fingerprint(u,page('<a href="/en/">Guide</a>')));
  assert.deepEqual(await notify(changes({[u]:first},{[u]:first}),dir(t),true,()=>assert.fail("network")),[]);
  assert.throws(()=>changes({[u]:first},{}));
  assert.deepEqual(changes({},{[u]:first}),[]);
});
test("reject non-public paths, queries, alternate canonicals, noindex and soft errors",async()=>{
  for(const url of ["https://evil.example/",u+"saved",u+"robots.txt",u+"sitemap.xml",u+"indexnow.txt",u+"foo#x",u+"?utm=x",u+"api/foo",u+"auth/login",u+"404.html"])assert.throws(()=>pageURL(url));
  for(const meta of ['<meta name="robots" content="noindex, follow">','<meta name="BingBot" content="none">','<link rel="canonical" href="/elsewhere">','<meta http-equiv="refresh" content="0">'])assert.throws(()=>fingerprint(u,page("foo",meta)));
  assert.throws(()=>fingerprint(u,page(),"Bingbot: noindex"));
  for(const status of [301,302,403,429,500,503]) await assert.rejects(live(u,async()=>new Response("",{status})));
  assert.equal(await live(u,async()=>new Response("",{status:410})),null);
});
test("one request per changed host, verified keyLocation, no replay on 202",async t=>{
  const receipts=dir(t), seen=[];
  const get=async(url,opts)=>{
    if(opts.method!=="POST"){
      assert.equal(new URL(url).pathname,"/indexnow.txt");
      return new Response(keys[new URL(url).host]);
    }
    const b=JSON.parse(opts.body);
    assert.equal(url,"https://api.indexnow.org/indexnow");
    assert.equal(b.keyLocation,"https://"+b.host+"/indexnow.txt");
    assert.equal(b.key,keys[b.host]);
    assert.deepEqual(b.urlList,[b.host==="0x6.ai"?u:v]);
    seen.push(b.host);return new Response("",{status:202});
  };
  const delta=changes({[u]:first,[v]:null,[w]:first},{[u]:second,[v]:first,[w]:first});
  assert.equal((await notify(delta,receipts,false,get)).length,2);
  assert.equal(seen.length,0);
  await notify(delta,receipts,true,get);
  await notify(delta,receipts,true,get);
  assert.deepEqual(seen,["0x6.ai","galaxy.0x6.ai"]);
});
test("deleted pages need a real before state and host proof; uncertain sends stay locked",async t=>{
  const receipts=dir(t);
  const after=await capture([w,w],async()=>new Response("",{status:404}));
  const delta=changes({[w]:first},after);
  assert.equal(delta[0].kind,"removed");
  await assert.rejects(notify(delta,receipts,true,async()=>new Response("invalid")));
  await assert.rejects(notify(delta,receipts,true,async(url,opts)=>{
    if(opts.method==="POST")throw Error("timed out");
    return new Response(keys["atc.0x6.ai"]);
  }),/timed out/);
  assert.deepEqual(await notify(delta,receipts,true,()=>assert.fail("replayed")),[]);
});

test("browser evidence rejects stale results, challenges, mismatches and invented removals",async()=>{
  const {observed}=await import("./indexnow.mjs");
  const row={url:v,finalURL:v,checkedAt:new Date(Date.now()-1000).toISOString(),status:200,
    challenge:false,title:"Profile",canonical:v,description:"Info",robots:"",content:"Bio",links:[]};
  assert.equal(observed(row),observed({...row,content:" Bio "}));
  assert.notEqual(observed(row),observed({...row,content:"New bio"}));
  assert.equal(observed({...row,status:410}),null);
  for(const invalid of [{status:403},{status:302},{title:"Just a moment..."},{finalURL:u},
    {challenge:true},{checkedAt:""},{canonical:u},{robots:"noindex"},{status:0}])
    assert.throws(()=>observed({...row,...invalid}));
  assert.throws(()=>observed(row,Date.now()));
});
