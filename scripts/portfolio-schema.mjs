import { studio, products, productId } from "../worker/popularity/products.mjs";

export function itemFor(app, lang) {
  const host = new URL(app.url).hostname;
  return {
    "@type": products.get(host)[1], "@id": productId(host),
    name: app.name[lang] || app.name.en, url: app.url,
    publisher: {"@id": studio}
  };
}

export function homeSchema(source, document, apps, lang) {
  const visible = new Map(apps.filter(a => products.has(a.domain))
    .map(a => [a.localizedUrl?.[lang] || a.url, a]));
  const entries = [];
  for (const a of document.querySelectorAll("#works a[href]")) {
    const url = a.getAttribute("href");
    const app = visible.get(url);
    if (!app) continue;
    visible.delete(url);
    entries.push({"@type":"ListItem", position:entries.length+1, url, item:itemFor(app, lang)});
  }
  const url = document.querySelector('link[rel="canonical"]').href;
  return source.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, start, raw, end) => {
    const data = JSON.parse(raw);
    const graph = data["@graph"].filter(n => n["@type"] !== "CollectionPage");
    graph.push({
      "@type":"CollectionPage", "@id":url+"#page", url, name:document.title, inLanguage:lang,
      isPartOf:{"@id":"https://0x6.ai/#website"}, publisher:{"@id":studio},
      mainEntity:{"@type":"ItemList", numberOfItems:entries.length, itemListElement:entries}
    });
    data["@graph"] = graph;
    return start + "\n" + JSON.stringify(data, null, 2).replaceAll("<", "\\u003c") + "\n  " + end;
  });
}
