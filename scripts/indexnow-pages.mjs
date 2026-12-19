// Runs only for the newest successful production Pages build.
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {capture, changes, fingerprint, notify} from "./indexnow.mjs";

const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:16*1024*1024});
// Only the commit checked out for this Pages build can opt out.
export function skipIndexNow(message) {
  return message.trimEnd().split("\n").at(-1) === "IndexNow: skip";
}
export function publishedDelta(before,after) {
  if(![before,after].every(id=>/^[a-f0-9]{40}$/.test(id)))throw Error("Unknown build");
  const files=git("diff","--no-renames","--name-only","-z",before,after,"--","*.html").split("\0").filter(Boolean);
  const result=[];
  for(const file of files){
    if(!/^[a-zA-Z0-9_/-]+\.html$/.test(file)||/^(?:worker|scripts|docs|assets|images)\/|(^|\/)(404|500)\.html$/.test(file))continue;
    const url="https://0x6.ai/"+file.replace(/(^|\/)index\.html$/,"$1");
    const state=id=>git("ls-tree","--name-only",id,"--",file).trim()
      ?fingerprint(url,git("show",id+":"+file)):null;
    result.push(...changes({[url]:state(before)},{[url]:state(after)}));
  }
  return result;
}

async function main(){
  const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
  const {build}=event;
  if(event.repository?.full_name!=="nctu6/nctu6.github.io"||build?.status!=="built"||
    process.env.GITHUB_RUN_ATTEMPT!=="1") return;
  if (skipIndexNow(git("log", "-1", "--format=%B", "HEAD"))) {
    return console.log("Skipped by release commit. IndexNow requests: 0");
  }
  const res=await fetch("https://api.github.com/repos/nctu6/nctu6.github.io/pages/builds?per_page=100",{
    headers:{authorization:"Bearer "+process.env.GH_TOKEN},redirect:"error"
  });
  if(!res.ok)throw Error("Pages history unavailable: "+res.status);
  const [last,previous]=(await res.json()).filter(r=>r.status==="built");
  if(!last||!previous||last.commit!==build.commit||last.url!==build.url||
      last.commit!==git("rev-parse","HEAD").trim())return console.log("No matching successful build pair.");
  const delta=publishedDelta(previous.commit,last.commit);
  if(!delta.length)return console.log("No changed pages. IndexNow requests: 0");
  const now=await capture(delta.map(d=>d.url));
  for(const d of delta)if(now[d.url]!==d.to)throw Error("Live response does not match published change: "+d.url);
  const receipts=join(process.env.RUNNER_TEMP,"indexnow-"+last.commit);
  console.log(await notify(delta,receipts,true));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)await main();
