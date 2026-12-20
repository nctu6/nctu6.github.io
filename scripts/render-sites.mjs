import { readFile } from "node:fs/promises";

const read = file => readFile(new URL("../" + file, import.meta.url), "utf8");
const { websiteCollection: group, apps } = JSON.parse(await read("apps.json"));
const { goal, members } = group;
if (!Number.isSafeInteger(goal) || goal < members.length || !members.length || new Set(members).size !== members.length) {
  throw Error("Check websiteCollection.goal and member IDs in apps.json");
}
// Append IDs in launch order. Their positions on the board stay stable when the portfolio is sorted.
const sites = members.map(id => {
  const site = apps.find(a => a.id === id && a.listed);
  if (!site?.image || !site.url.startsWith("https://")) throw Error("Missing published website or image: " + id);
  return site;
});
const escape = text => text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const number = i => String(i + 1).padStart(2, "0");
const external = 'target="_blank" rel="noopener"';

export function renderSites(en) {
  const lang = en ? "en" : "zh-Hant";
  const local = value => escape(value[lang] || value["zh-Hant"]);
  const link = entry => escape(entry.localizedUrl?.[lang] || entry.url);
  const title = (en ? "Indie Websites" : "獨立網站作品") + " | 0x6.ai";
  const count = sites.length;
  const description = en
    ? `Explore independent websites by 0x6.ai. ${count} of ${goal} launched so far, starting with ${local(sites[0].name)}.`
    : `0x6.ai 的獨立網站作品集，目標是完成 ${goal} 個網站，目前已上線 ${count} 個。從第一個作品「${local(sites[0].name)}」開始逛。`;
  const root = en ? "/en/" : "/";
  const canonical = "https://0x6.ai" + link(group);

  const cards = sites.map((site, i) => {
    const extras = (site.extra || []).map(item =>
      `<a class="guide" href="${link(item)}" ${external}>${local(item.label)} <span aria-hidden="true">↗</span></a>`).join("\n");
    return `    <article class="release" id="${escape(site.id)}">
      <a class="cover" href="${link(site)}" ${external} aria-label="${local(site.name)}">
        <img width="760" height="635" src="${escape(site.image)}" alt="${local(site.imageAlt || site.name)}">
        <span>${number(i)}</span>
      </a>
      <div class="copy">
        <h2><a href="${link(site)}" ${external}>${local(site.name)}</a></h2>
        <p class="domain">${escape(site.domain)}</p>
        <p>${local(site.description)}</p>
        ${extras}
      </div>
      <a class="visit" href="${link(site)}" ${external}>${en ? "Visit site" : "開啟網站"} <span aria-hidden="true">↗</span></a>
    </article>`;
  }).reverse().join("\n");

  const cells = Array.from({length:goal}, (_,i) => {
    const site = sites[i];
    if (site) return `      <li><a href="${link(site)}" ${external} aria-label="${number(i)} · ${local(site.name)}" title="${local(site.name)}">
        <img src="${escape(site.image)}" width="80" height="80" alt="" loading="lazy"><span>${number(i)}</span></a></li>`;
    return `      <li aria-hidden="true"><span>${number(i)}</span>${i + 1 === goal ? '<i></i>' : '+'}</li>`;
  }).join("\n");

  const ld = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: title, url: canonical, inLanguage: lang,
    isPartOf: {"@id":"https://0x6.ai/#website"},
    mainEntity: {"@type":"ItemList", numberOfItems:count, itemListElement:sites.map((s,i) => ({
      "@type":"ListItem", position:i+1, name:s.name[lang], url:s.localizedUrl?.[lang] || s.url
    }))}
  };
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="zh-Hant" href="https://0x6.ai${group.url}">
  <link rel="alternate" hreflang="en" href="https://0x6.ai${group.localizedUrl.en}">
  <link rel="alternate" hreflang="x-default" href="https://0x6.ai${group.url}">
  <meta property="og:title" content="${title}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="https://0x6.ai${group.image}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/sites.css?v=1">
  <script type="application/ld+json">${JSON.stringify(ld).replaceAll("<","\\u003c")}</script>
</head>
<body>
  <header>
    <nav aria-label="${en ? "Navigation" : "導覽"}">
      <a class="brand" href="${root}"><img src="/assets/portfolio/mark.svg" width="30" height="30" alt="">0x6.ai</a>
      <a href="${root}#works">← ${en ? "All works" : "全部作品"}</a>
      <a class="locale" hreflang="${en ? "zh-Hant" : "en"}" lang="${en ? "zh-Hant" : "en"}" href="${en ? "/sites/" : "/en/sites/"}">${en ? "繁中" : "EN"}</a>
    </nav>
  </header>
  <main>
    <div class="hero">
      <img src="${group.image}" alt="" fetchpriority="high">
      <div class="headline">
        <h1><strong>${goal}</strong> ${en ? "Indie Sites" : "個獨立網站"}</h1>
        <p><b>${count}</b> ${en ? "launched" : "個已上線"} <span>·</span> ${goal - count} ${en ? "to go" : "個待完成"}</p>
        <progress value="${count}" max="${goal}" aria-label="${en ? "Launch progress" : "上線進度"}">${count} / ${goal}</progress>
      </div>
    </div>
    <div class="sheet">
${cards}
      <section aria-labelledby="board-title">
        <div class="board-heading">
          <h2 id="board-title">${en ? "Website collection" : "作品進度"}</h2>
          <span>${count} / ${goal}</span>
        </div>
        <ol class="board">
${cells}
        </ol>
      </section>
    </div>
  </main>
  <footer>
    <a href="${root}#works">← ${en ? "All works" : "回全部作品"}</a>
    <a href="/privacy.html${en ? "?lang=en" : ""}">${en ? "Privacy" : "隱私權政策"}</a>
    <a href="mailto:support@0x6.ai">${en ? "Contact" : "聯絡"}</a>
  </footer>
</body>
</html>
`;
}
