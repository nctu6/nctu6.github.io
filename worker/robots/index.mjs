const publicSites = new Map([
  ["agentusecases.0x6.ai", {"sitemap":"/sitemap.xml"}],
  ["amex.0x6.ai", {}],
  ["atc.0x6.ai", {}],
  ["blog.0x6.ai", {"sitemap":"/sitemap-index.xml"}],
  ["connect6.0x6.ai", {}],
  ["darkia.0x6.ai", {}],
  ["gacha.0x6.ai", {}],
  ["galaxy.0x6.ai", {}],
  ["game.0x6.ai", {"sitemap":"/sitemap.xml","disallow":["/popularity.json","/me/","/api/","/auth/"]}],
  ["history.0x6.ai", {}],
  ["ma.0x6.ai", {}],
  ["poe.0x6.ai", {"disallow":["/admin","/api/","/auth/"]}],
  ["sfr.0x6.ai", {
    sitemap: "/sitemap.xml",
    extraTraining: ["anthropic-ai", "CCBot", "Applebot-Extended", "Bytespider", "Meta-ExternalAgent", "Amazonbot", "cohere-ai"],
  }],
  ["shuhai.0x6.ai", {}],
  ["taiwan-last-train.0x6.ai", {}],
  ["tallybud.0x6.ai", {}],
  ["x.0x6.ai", {}],
]);

const searchAgents = ["OAI-SearchBot","PerplexityBot","Claude-SearchBot","Googlebot","Bingbot"];
const trainingAgents = ["GPTBot","ClaudeBot","Google-Extended"];
const headers = {
  "content-type": "text/plain; charset=utf-8",
  "cache-control": "public, max-age=300",
};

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
  if (site.sitemap) groups.push(`Sitemap: ${new URL(site.sitemap, url).href}`);
  return groups.join("\n\n") + "\n";
}

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/robots.txt" || !["GET", "HEAD"].includes(request.method)) {
      return fetch(request);
    }
    return new Response(request.method === "HEAD" ? null : robots(url), { headers });
  },
};
