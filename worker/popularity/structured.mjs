import { products, productId, studio } from "./products.mjs";
import { observations } from "./observations.mjs";

// Only public documents. The other paths on the seven counter routes can
// include private shares, payment returns, APIs and user-generated content.
const guides = new Map([
  ["sfr.0x6.ai", ["/guide/"]],
  ["atc.0x6.ai", ["/guide"]],
  ["keep.0x6.ai", ["/guide"]],
  ["tallybud.0x6.ai", ["/guide"]],
  ["camai.cc", ["/world","/mountains","/mountains/hokkaido","/japan","/taiwan"]],
  ["offer.cards", ["/assets/info/guide.html"]],
  ["newyear.gifts", ["/new-year-wishes","/lunar-new-year-wishes"]],
  ["blog.0x6.ai", [
    "/blog/", "/blog/how-to-make-youtube-shorts/", "/blog/unsloth-inkling-2-mini-local-ai/",
    "/blog/codex-claude-gemini-taipei-animation/", "/blog/guishan-island-animation/"
  ]]
]);
const translated = new Set(["sfr.0x6.ai","keep.0x6.ai","tallybud.0x6.ai","camai.cc"]);
const pathFor = url => translated.has(url.hostname) ? url.pathname.replace(/^\/(en|ja)(?=\/)/,"") : url.pathname;

export function publicDocument(url) {
  const path = pathFor(url);
  return products.has(url.hostname) && (path === "/" || !!guides.get(url.hostname)?.includes(path));
}
const ref = id => ({"@id":id});
const decode = raw => raw?.replace(/&(amp|quot|lt|gt|#39|#x27);/gi,
  (_, entity) => ({amp:"&",quot:'"',lt:"<",gt:">","#39":"'","#x27":"'"})[entity.toLowerCase()]).trim();
const attr = (tag, key) => decode(tag?.match(new RegExp(`\\s${key}\\s*=\\s*(["'])(.*?)\\1`, "i"))?.[2]);
const tags = (str, tag) => str.match(new RegExp("<"+tag+"\\b[^>]*>", "gi")) || [];
const ld = /<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
function definitions(html) {
  const ids = new Set();
  for (const [,json] of html.matchAll(ld)) {
    const data = JSON.parse(json);
    for (const node of Array.isArray(data) ? data : data["@graph"] || [data]) {
      if (node?.["@id"] && node["@type"]) ids.add(node["@id"]);
    }
  }
  return ids;
}

export function enhance(url, html) {
  if (!publicDocument(url) || html.includes('id="portfolio-graph"')) return html;
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
  const title = decode(head?.match(/<title\b[^>]*>([^<]+)<\/title>/i)?.[1]);
  if (!title) return html;
  const meta = tags(head,"meta");
  if (meta.some(t => /^(robots|googlebot|bingbot)$/i.test(attr(t,"name")) && /\b(noindex|none)\b/i.test(attr(t,"content")))) return html;
  const canonical = attr(tags(head,"link").find(t=>attr(t,"rel")==="canonical"),"href");
  const host = url.hostname, root = url.origin + "/", path = pathFor(url);
  const lang = attr(tags(html,"html")[0],"lang") || "zh-Hant";
  let page = url.origin + url.pathname;
  if (canonical) {
    const target = new URL(canonical,page);
    if (target.origin !== url.origin || target.pathname !== url.pathname) return html;
    if (host === "newyear.gifts" && /^\?lang=(en|ja)$/.test(target.search)) page += target.search;
    if (target.href !== page) return html;
  }
  if (host === "offer.cards") {
    html = html.replace(ld, tag => tag.replaceAll("https://amex.0x6.ai/","https://offer.cards/"));
  }
  const [name,type] = products.get(host), product = productId(host), website = root+"#website";
  const publisher = ref(studio), parent = ref(website), subject = ref(product);
  const ids = definitions(html), graph = [];
  function add(id, kind, fields) {
    if (ids.has(id)) return;
    ids.add(id);
    graph.push({"@type":kind,"@id":id,...fields});
  }
  add(studio,"Organization",{name:"0x6.ai",url:"https://0x6.ai/",logo:"https://0x6.ai/icon-512.png"});
  add(website,"WebSite",{name, url:root, publisher});
  {
    const extra = type === "WebApplication" ? {operatingSystem:"Web"} :
      type === "VideoGame" ? {gamePlatform:"Web browser"} :
      type === "Blog" ? {isPartOf:parent} : {};
    add(product,type,{name, url:root, publisher, ...extra});
  }
  const collection = type === "WebSite" || type === "Blog" && ["/","/blog/"].includes(path) ||
    host === "camai.cc" && path !== "/" || host === "newyear.gifts" && path !== "/";
  const about = host === "keep.0x6.ai" && ids.has(root+"#mac") ? [subject,ref(root+"#mac")] : subject;
  const fields = {url:page, name:title, inLanguage:lang, publisher, isPartOf:parent, about};
  const desc = attr(meta.find(t=>attr(t,"name")==="description"),"content");
  if (desc) fields.description = desc;
  if (path === "/" && type !== "WebSite") fields.mainEntity = about;
  if (type === "Blog" && !collection) {
    const author = attr(meta.find(t=>attr(t,"name")==="author"),"content");
    const byline = html.match(/<header\b[^>]*class="[^"]*article-heading[^"]*"[^>]*>([\s\S]*?)<\/header>/i)?.[1];
    const dates = tags(byline || html,"time").map(t=>attr(t,"datetime")).filter(d=>/^\d{4}-\d\d-\d\d/.test(d));
    if (author && dates.length) {
      const id = page+"#article", image = attr(meta.find(t=>attr(t,"property")==="og:image"),"content");
      add(id,"BlogPosting",{headline:title, url:page, inLanguage:lang, publisher,
        author:{"@type":"Person",name:author}, datePublished:dates[0],
        ...(dates[1] && {dateModified:dates[1]}), ...(image && {image}),
        ...(html.includes('href="https://pixshort.mov/') && {mentions:{
          ...ref(productId("pixshort.mov")), "@type":"WebApplication", name:"PixShort", url:"https://pixshort.mov/"
        }}),
        mainEntityOfPage:ref(page+"#page"), isPartOf:subject});
      fields.mainEntity = ref(id);
    }
  }
  if (path !== "/") {
    const home = root + (url.pathname.match(/^\/(en|ja)\//)?.[1] || "");
    const first = home === root ? root : home+"/";
    fields.breadcrumb = ref(page+"#breadcrumbs");
    add(page+"#breadcrumbs","BreadcrumbList",{itemListElement:[
      {"@type":"ListItem",position:1,name,item:first},
      {"@type":"ListItem",position:2,name:title,item:page}
    ]});
  }
  add(page+"#page",collection ? "CollectionPage" : "WebPage",fields);
  if (!graph.length) return html;
  const json = JSON.stringify({"@context":"https://schema.org","@graph":graph}).replaceAll("<","\\u003c");
  const result = html.replace(/<\/head>/i, () => '<script id="portfolio-graph" type="application/ld+json">'+json+'</script></head>');
  return observations(host,path,result,lang);
}

export async function decorate(request, response) {
  const url = new URL(request.url);
  if (!publicDocument(url) || response.status !== 200 || request.method !== "GET" ||
    !/^text\/html(?:;|$)/i.test(response.headers.get("content-type") || "") ||
    /\b(noindex|none)\b/i.test(response.headers.get("x-robots-tag") || "") ||
    response.headers.has("cf-mitigated") || response.headers.has("content-range") ||
    Number(response.headers.get("content-length")) > 1500000) return response;
  // Keep signed/private URLs and callbacks out of the graph.
  if ([...url.searchParams.keys()].some(k=>!/^((utm_.*)|lang|ref|gclid|fbclid)$/.test(k))) return response;
  try {
    const original = await response.clone().text();
    const result = enhance(url, original);
    if (result === original) return response;
    const updated = new Response(result, response);
    for (const name of ["content-length","content-encoding","etag","last-modified","content-md5","digest","accept-ranges"]) updated.headers.delete(name);
    return updated;
  } catch {
    // Unsupported markup must not take the underlying site down.
    return response;
  }
}
