import keys from "./public-keys.json" with { type: "json" };
import { galaxySitemap } from "./galaxy.mjs";

const publicSites = new Map([
  ["agentusecases.0x6.ai", {"sitemap":"/sitemap.xml"}],
  ["amex.0x6.ai", {
    canonicalOrigin: "https://offer.cards",
    sitemap: "/sitemap.xml",
    sitemapPages: ["/", "/assets/info/guide.html", "/assets/info/privacy.html", "/assets/info/support.html"],
  }],
  ["atc.0x6.ai", { sitemap: "/sitemap.xml", sitemapPages: ["/", "/guide", "/support"] }],
  ["blog.0x6.ai", {"sitemap":"/sitemap-index.xml"}],
  ["connect6.0x6.ai", { sitemap: "/sitemap.xml", sitemapPages: ["/"] }],
  ["darkia.0x6.ai", {}],
  ["gacha.0x6.ai", {}],
  ["galaxy.0x6.ai", { sitemap: "/sitemap.xml", sitemapPages: ["/", "/about/"] }],
  ["game.0x6.ai", {"sitemap":"/sitemap.xml","disallow":["/popularity.json","/me/","/api/","/auth/"]}],
  ["history.0x6.ai", { sitemap: "/sitemap.xml", sitemapPages: ["/", "/list/", "/sources/"] }],
  ["ma.0x6.ai", {}],
  ["poe.0x6.ai", {"disallow":["/admin","/api/","/auth/"]}],
  ["sfr.0x6.ai", {
    sitemap: "/sitemap.xml",
    extraTraining: ["anthropic-ai", "CCBot", "Applebot-Extended", "Bytespider", "Meta-ExternalAgent", "Amazonbot", "cohere-ai"],
  }],
  ["shuhai.0x6.ai", { sitemap: "/sitemap.xml", sitemapPages: ["/", "/about/"] }],
  ["taiwan-last-train.0x6.ai", { sitemap: "/sitemap.xml", sitemapPages: ["/", "/assets/taipei-last-train.html"] }],
  ["tallybud.0x6.ai", {
    sitemap: "/sitemap.xml",
    sitemapPages: ["/", "/guide", "/support", "/en/", "/en/guide", "/en/support", "/ja/", "/ja/guide", "/ja/support"],
  }],
  ["x.0x6.ai", { sitemap: "/sitemap.xml", sitemapPages: ["/"] }],
]);

const searchAgents = ["OAI-SearchBot","PerplexityBot","Claude-SearchBot","Googlebot","Bingbot"];
const trainingAgents = ["GPTBot","ClaudeBot","Google-Extended"];
const headers = {
  "content-type": "text/plain; charset=utf-8",
  "cache-control": "public, max-age=300",
};
const sitemapHeaders = { ...headers, "content-type": "application/xml; charset=utf-8" };

function group(agents, directives) {
  return [...agents.map((agent) => `User-agent: ${agent}`), ...directives].join("\n");
}

function robots(url) {
  const site = publicSites.get(url.hostname);
  if (!site) return "User-agent: *\nDisallow: /\n";

  const directives = ["Allow: /", ...(site.disallow ?? []).map((path) => `Disallow: ${path}`)];
  const groups = [
    group(searchAgents, directives),
    group(["*"], directives),
    group([...trainingAgents, ...(site.extraTraining ?? [])], ["Disallow: /"]),
  ];
  // Microsoft treats training and answer grounding as separate preferences.
  if (Object.hasOwn(keys, url.hostname)) groups.push(group(["__usage_ai-training"], ["Disallow: /"]));
  if (site.sitemap) groups.push(`Sitemap: ${new URL(site.sitemap, site.canonicalOrigin ?? url).href}`);
  return groups.join("\n\n") + "\n";
}

function sitemap(origin, pages) {
  const entries = pages.map((path) => {
    const location = new URL(path, origin).href.replaceAll("&", "&amp;");
    return `  <url><loc>${location}</loc></url>`;
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!["GET", "HEAD"].includes(request.method)) {
      return fetch(request);
    }
    const head = request.method === "HEAD";
    const key = keys[url.hostname];
    if (key && url.pathname === "/indexnow.txt") {
      return new Response(head ? null : key, { headers });
    }
    if (url.pathname === "/robots.txt") {
      return new Response(head ? null : robots(url), { headers });
    }
    const site = publicSites.get(url.hostname);
    if (site?.sitemapPages && url.pathname === site.sitemap) {
      if (url.hostname === "galaxy.0x6.ai") {
        const generate = paths => sitemap(url.origin, [...site.sitemapPages, ...paths]);
        return galaxySitemap(url, head, generate, sitemapHeaders, ctx);
      }
      return new Response(head ? null : sitemap(site.canonicalOrigin ?? url.origin, site.sitemapPages), { headers: sitemapHeaders });
    }
    return fetch(request);
  },
};
