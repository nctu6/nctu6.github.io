// IndexNow is for published page changes. Sitemap membership is not a change.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseHTML } from "linkedom";
import keys from "../worker/robots/public-keys.json" with { type: "json" };

const hash = value => createHash("sha256").update(value).digest("hex");
const text = s => (s || "").replace(/\s+/g, " ").trim();
const options = () => ({ redirect: "manual", signal: AbortSignal.timeout(18000) });

export function pageURL(input) {
  const url = new URL(input);
  if (url.protocol !== "https:" || !Object.hasOwn(keys, url.host) || url.username || url.password ||
      url.href !== input || /[?#\\]/.test(input) || /%[0-7][a-f0-9]/i.test(input) ||
      /^\/(?:api|me|auth|admin|account|saved|cdn-cgi|data|login|checkout|private)(\/|$)/i.test(url.pathname) ||
      /\.[^/]+$/.test(url.pathname) && !/\.html$/.test(url.pathname) ||
      /\/(?:404|500)\.html$/.test(url.pathname)) throw Error("Not an eligible public page: "+input);
  return url;
}

export function fingerprint(url, html, robots = "") {
  pageURL(url);
  const {document:d} = parseHTML(html);
  const meta = name => d.querySelector('meta[name="'+name+'"]')?.getAttribute("content");
  const directives = [robots, ...[...d.querySelectorAll("meta[name]")].filter(
    n => /^(robots|bingbot)$/i.test(n.getAttribute("name"))).map(n=>n.getAttribute("content"))].join(" ");
  const canonical = [...d.querySelectorAll('link[rel~="canonical" i]')];
  if (/\b(?:noindex|none)\b/i.test(directives) || canonical.length > 1 ||
      canonical.some(a => new URL(a.getAttribute("href"),url).href !== url) ||
      d.querySelector('meta[http-equiv="refresh" i]') || !text(d.title) ||
      /just a moment|access denied|attention required/i.test(d.title)) throw Error("Page is not indexable: "+url);
  for(const n of d.querySelectorAll("script,style,template,noscript,svg,[hidden],[aria-hidden=true]")) n.remove();
  const main = d.querySelector("main") || d.body;
  if(!text(main?.textContent)) throw Error("No public content: "+url);
  // Ignore asset versions, CSS, timestamps in build metadata and JSON-LD reformatting.
  const links = [...main.querySelectorAll("a[href]")].map(a=>[text(a.textContent),a.getAttribute("href")]);
  return hash(JSON.stringify([text(d.title),text(meta("description")),text(main.textContent),links]));
}

export async function live(url, get=fetch) {
  pageURL(url);
  const r = await get(url,options());
  if (r.headers.get("cf-mitigated")) throw Error("Challenge: "+url);
  if ([404,410].includes(r.status)) return null;
  if (r.status!==200 || !r.headers.get("content-type")?.includes("text/html"))
    throw Error("Cannot verify "+url+" ("+r.status+")");
  return fingerprint(url,await r.text(),r.headers.get("x-robots-tag"));
}

function checkState(s) {
  if (s !== null && (typeof s !== "string" || !/^[a-f0-9]{64}$/.test(s))) throw Error("Invalid snapshot");
}

// Both sides must be observed, even for creation and deletion. null = proven 404/410.
export function changes(before, after) {
  const delta=[];
  for(const [url, from] of Object.entries(before)){
    const host=pageURL(url).host;
    const to=after[url];
    checkState(from);checkState(to);
    if (from!==to) delta.push({host,url,from,to,kind:from===null?"created":to===null?"removed":"updated"});
  }
  return delta;
}

export async function notify(delta, receipts, send=false, get=fetch) {
  const groups=new Map();
  for(const {host,url,from,to,kind} of delta) {
    if(host!==pageURL(url).host || from===to) throw Error("Unchanged or mismatched page");
    const receipt=join(receipts,hash(JSON.stringify([url,from,to]))+".json");
    if(existsSync(receipt)) continue;
    if(!groups.has(host)) groups.set(host,new Map());
    groups.get(host).set(url,{url,receipt,kind});
  }
  const results=[];
  for(const [host,rows] of groups) {
    const list=[...rows.values()];
    if (list.length>10000) throw Error("Too many changes in one release");
    const key=keys[host], keyLocation="https://"+host+"/indexnow.txt";
    const urlList=list.map(x=>x.url);
    if(!send) {results.push({host,urlList,status:"preview"});continue;}
    const proof=await get(keyLocation,options());
    if(proof.status!==200 || !proof.headers.get("content-type")?.includes("text/plain") ||
       (await proof.text()).trim()!==key) throw Error("Missing host proof: "+host);
    mkdirSync(receipts,{recursive:true,mode:0o700});
    // Write ahead. A timeout may have been accepted; never blindly resubmit.
    const record=(item,status,flag)=>writeFileSync(item.receipt,
      JSON.stringify({url:item.url,kind:item.kind,status,at:new Date().toISOString()})+"\n",{flag,mode:0o600});
    for(const item of list) record(item,"pending","wx");
    const r=await get("https://api.indexnow.org/indexnow",{
      ...options(),method:"POST", headers:{"content-type":"application/json; charset=utf-8"},
      body:JSON.stringify({host,key,keyLocation,urlList}),
    });
    for(const item of list) record(item,r.status,"w");
    if(![200,202].includes(r.status)) throw Error("IndexNow HTTP "+r.status+" for "+host);
    results.push({host,urlList,status:r.status});
  }
  return results;
}

export async function capture(urls,get=fetch) {
  const found={};
  for (const url of new Set(urls)) found[url]=await live(url,get);
  return found;
}

// Optional evidence from the deployer's public browser check, not a crawler
// identity override. Never mix an HTTP baseline with a rendered-page result.
export function observed(row, since=0) {
  const {url,finalURL,status,checkedAt,canonical,robots,title,description,content,links}=row;
  pageURL(url);
  const when=Date.parse(checkedAt);
  if(finalURL!==url || !Number.isFinite(when) || when<=since || when>Date.now() ||
     Date.now()-when>3600000 || row.challenge!==false) throw Error("Unconfirmed public response: "+url);
  if([404,410].includes(status))return null;
  if(status!==200 || (canonical!==null && canonical!==url) ||
     [robots,title,description,content].some(s=>typeof s!=="string") ||
     /\b(noindex|none)\b/i.test(robots) || !text(title) || !text(content) ||
     /just a moment|access denied|attention required/i.test(title) ||
     !Array.isArray(links) || !links.every(l=>Array.isArray(l)&&l.length===2&&l.every(s=>typeof s==="string")))
    throw Error("Invalid public response: "+url);
  return hash(JSON.stringify([text(title),text(description),text(content),links.map(l=>l.map(text))]));
}

function browserRecords(path,urls,since) {
  const rows=JSON.parse(readFileSync(path,"utf8"));
  const wanted=new Set(urls);
  if(!Array.isArray(rows)||rows.length!==wanted.size) throw Error("Incomplete deployment evidence");
  return Object.fromEntries(rows.map(row=>{
    if(!wanted.delete(row.url)) throw Error("Unexpected or duplicate URL");
    return [row.url,observed(row,since)];
  }));
}

async function cli([action,file,...urls]) {
  if(!file||!["capture","plan","send"].includes(action)) throw Error("Use capture FILE URL... / plan FILE / send FILE");
  const browser=urls[0]==="--verified";
  const proof=browser ? urls.splice(0,2)[1] : null;
  if(browser && !proof) throw Error("Missing browser evidence");
  if(action==="capture"){
    if(!urls.length) throw Error("Explicit deployment candidates required");
    const before=browser ? browserRecords(proof,urls,0) : await capture(urls);
    writeFileSync(file,JSON.stringify({at:Date.now(),before,browser})+"\n",{flag:"wx",mode:0o600});
    return {captured:Object.keys(before).length};
  }
  if(urls.length) throw Error("Only URLs recorded before deployment are eligible");
  const {at,before,browser:kind=false}=JSON.parse(readFileSync(file,"utf8"));
  if(browser!==kind) throw Error("Use the same verification method for both snapshots");
  if(!Number.isSafeInteger(at)||at>Date.now()||Date.now()-at>86400000) throw Error("Stale deployment baseline");
  const candidates=Object.keys(before);
  const after=browser ? browserRecords(proof,candidates,at) : await capture(candidates);
  const delta=changes(before,after);
  const plan=hash(JSON.stringify(delta));
  if(action==="plan")writeFileSync(file+".plan",plan,{mode:0o600});
  else if(readFileSync(file+".plan","utf8")!==plan)throw Error("Published changes differ from preview");
  return {changed:delta.length,batches:await notify(delta,file+".receipts",action==="send")};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(await cli(process.argv.slice(2))));
