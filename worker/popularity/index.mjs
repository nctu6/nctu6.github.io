import { noteStyle } from "./observations.mjs";
import { decorate, publicDocument } from "./structured.mjs";

// These sites use Worker Routes. Forward only the allowlisted document to
// its existing service, never to a legacy origin or a different counter.
const origins = new Map([
  ["game.0x6.ai","GAME"],
  ["shuhai.0x6.ai","SHUHAI"],
  ["connect6.0x6.ai","CONNECT6"],
  ["agentusecases.0x6.ai","FIELD"]
]);

const localized = paths => ["", "/en", "/ja"].flatMap(prefix => paths.map(p => prefix + p));
const info = ["/", "/support", "/privacy", "/terms", "/refund"];
const guides = ["/", "/guide", "/support", "/privacy"];
export const sites = new Map([
  ["camai.cc", ["camai", localized([...info, "/world", "/mountains", "/mountains/hokkaido", "/japan", "/taiwan"])]],
  ["pixshort.mov", ["pixshort", info]],
  ["newyear.gifts", ["newyear-gifts", [...info, "/new-year-wishes", "/lunar-new-year-wishes"]]],
  ["sfr.0x6.ai", ["stayfocusdroom", localized(["/", "/guide/", "/support/", "/privacy/"])]],
  ["keep.0x6.ai", ["pagekeepsakes", localized(guides)]],
  ["atc.0x6.ai", ["atc", guides]],
  ["tallybud.0x6.ai", ["tallybud", localized(guides)]],
]);

const robots = /bot|crawl|spider|scrap|slurp|archiv|compatible;|headless|preview|inspection|lighthouse|pagespeed|monitor|uptime|pingdom|check|probe|scan|curl|wget|python|go-http|java\/|okhttp|httpclient|fetch|postman|insomnia|phantomjs|selenium|puppeteer|playwright|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|skype|feed|rss/i;

export function navigation(request, response) {
  const headers = request.headers;
  const agent = headers.get("user-agent") || "";
  const bot = request.cf?.botManagement;
  return request.method === "GET" && response.status === 200 &&
    /^text\/html(?:;|$)/i.test(response.headers.get("content-type") || "") &&
    /^Mozilla\//.test(agent) && agent.length <= 512 && !robots.test(agent) &&
    !bot?.verifiedBot && !(bot?.score > 0 && bot.score < 30) &&
    (!headers.has("sec-fetch-dest") || headers.get("sec-fetch-dest") === "document") &&
    (!headers.has("sec-fetch-mode") || headers.get("sec-fetch-mode") === "navigate") &&
    (headers.get("accept") || "").includes("text/html") &&
    !["purpose", "sec-purpose", "x-purpose", "x-moz"].some(k => /prefetch|prerender/i.test(headers.get(k)));
}

const day = (date, offset = 0) => new Date(+date + (8 - 24 * offset) * 3600000).toISOString().slice(0, 10);

export async function count(db, site, now) {
  await db.prepare("INSERT INTO views(site,day,count) VALUES(?,?,1) ON CONFLICT(site,day) DO UPDATE SET count=count+1")
    .bind(site, day(now)).run();
}

// The first read after midnight freezes the preceding 30 complete Taipei days.
// Concurrent readers cannot replace today's snapshot or an already newer one.
export async function snapshot(db, site, now) {
  const today = day(now), first = day(now, 30);
  const read = db.prepare("SELECT day,score,updated FROM snapshot WHERE site=?").bind(site);
  const prior = await read.first();
  if (prior?.day === today) return prior;
  const [, result] = await db.batch([
    db.prepare("INSERT INTO snapshot(site,day,score,updated) " +
      "SELECT ?,?,COALESCE(SUM(count),0),? FROM views WHERE site=? AND day>=? AND day<? " +
      "ON CONFLICT(site) DO UPDATE SET day=excluded.day, score=excluded.score, updated=excluded.updated " +
      "WHERE snapshot.day < excluded.day").bind(site, today, now.toISOString(), site, first, today),
    read,
    db.prepare("DELETE FROM views WHERE site=? AND day<?").bind(site, first),
  ]);
  return result.results[0];
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const site = sites.get(url.hostname);
    if (url.protocol !== "https:") return new Response(null, {status: 404});
    if (url.hostname === "pixshort.mov" && ["/field-checks-v1.css","/field-checks-v2.css"].includes(url.pathname) &&
        ["GET","HEAD"].includes(request.method)) {
      return new Response(request.method === "HEAD" ? null : noteStyle, {headers:{
        "Content-Type":"text/css; charset=utf-8", "Cache-Control":"public, max-age=86400",
        "X-Content-Type-Options":"nosniff"
      }});
    }
    if (!site) {
      const service = origins.get(url.hostname);
      if (!publicDocument(url)) {
        if (url.hostname === "offer.cards" && url.pathname.startsWith("/assets/info/guide.html")) return fetch(request);
        return new Response(null, {status:404});
      }
      if (!service) ctx.passThroughOnException();
      const original = await (service ? env[service].fetch(request) : fetch(request));
      return decorate(request, original);
    }
    const [id, paths] = site;
    if (url.pathname === "/popularity.json") {
      if (!["GET", "HEAD"].includes(request.method)) {
        return new Response(null, {status: 405, headers: {Allow: "GET, HEAD"}});
      }
      try {
        const {score, updated} = await snapshot(env.DB, id, new Date());
        const body = JSON.stringify({version: 1, id, metric: "pageviews_30d", score, window_days: 30, updated});
        return new Response(request.method === "HEAD" ? null : body, {headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=3600",
        }});
      } catch {
        // A failed read must not replace a good score with zero.
        return new Response(null, {status: 503, headers: {"Cache-Control": "no-store"}});
      }
    }

    // Keep uses a Worker Route, the other six use Worker Custom Domains.
    const keep = url.hostname === "keep.0x6.ai";
    if (!keep) ctx.passThroughOnException();
    // AtC rejects query strings even on its static homepage. Preserve the
    // visitor's URL, but request the plain document from this origin only.
    const plainHome = url.hostname === "atc.0x6.ai" && url.pathname === "/" &&
      url.search && (request.method === "GET" || request.method === "HEAD");
    const upstream = plainHome ? new Request(url.origin + "/", request) : request;
    const response = await (keep ? env.KEEP.fetch(upstream) : fetch(upstream));
    if (paths.includes(url.pathname) && navigation(request, response)) {
      ctx.waitUntil(count(env.DB, id, new Date()));
    }
    return decorate(request, response);
  },
};
