import { mkdir, readFile, writeFile } from "node:fs/promises";
import { renderHomePortfolio, renderExperience, renderWorkPaths } from "./render-home-portfolio.mjs";
import { renderSites } from "./render-sites.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const { en } = JSON.parse(await read("language.json"));
const check = process.argv.includes("--check");
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (value) => value.replace(/[&<>"]/g, (character) => entities[character]);

for (const [page, source, destination] of [
  ["index", "/", "/en/"],
  ["about", "/about.html", "/en/about/"],
]) {
  const input = await read(page + ".html");
  if (page === "about") {
    const localized = renderWorkPaths(input, false);
    if (localized !== input) {
      if (check) throw Error("Regenerate About with npm run render");
      await writeFile(new URL("about.html", root), localized);
    }
  }
  const outputFile = new URL("." + destination + "index.html", root);
  const canonical = "https://0x6.ai" + destination;
  const t = (key) => {
    const translation = en[page][key] ?? en.common[key];
    if (typeof translation !== "string") throw new Error("Missing English translation: " + key);
    return translation;
  };

  let html = input
    .replace("<html lang=\"zh-Hant\">", '<html lang="en">')
    .replace('data-fixed-lang="zh-Hant"', 'data-fixed-lang="en"')
    .replace(/<title>[^<]*<\/title>/, () => "<title>" + escape(t("docTitle")) + "</title>")
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]+/g, "$1" + canonical)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]+/g, "$1" + escape(t("docTitle")))
    .replace(/(<meta name="twitter:description"(?: data-i18n-attr="[^"]+")? content=")[^"]+/, "$1" + escape(t("metaDesc")))
    .replace('property="og:locale" content="zh_TW"', 'property="og:locale" content="en_US"')
    .replace('property="og:locale:alternate" content="en_US"', 'property="og:locale:alternate" content="zh_TW"')
    .replace(/(<([a-z][\w-]*)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g,
      (_, open, _tag, key, close) => open + escape(t(key)) + close)
    .replace(/<[a-z][\w-]*\b[^>]*\bdata-i18n-attr="([^"]+)"[^>]*>/g, (tag, mappings) => {
      for (const pair of mappings.split(";")) {
        const [attribute, key] = pair.split(":");
        const field = new RegExp(' ' + attribute + '="[^"]*"');
        const translated = ' ' + attribute + '="' + escape(t(key)) + '"';
        tag = field.test(tag) ? tag.replace(field, () => translated) : tag.slice(0, -1) + translated + ">";
      }
      return tag;
    })
    .replace('aria-label="開啟選單"', 'aria-label="' + escape(t("menuOpen")) + '"')
    .replaceAll('href="/"', 'href="/en/"')
    .replaceAll('href="/#works"', 'href="/en/#works"')
    .replaceAll('href="/about.html"', 'href="/en/about/"')
    .replace(/href="(\/(?:terms\.html|privacy\.html|donate\/))"/g, 'href="$1?lang=en"')
    .replaceAll('href="/privacy.html#ad-privacy"', 'href="/privacy.html?lang=en#ad-privacy"')
    .replaceAll('5344394/zh-Hant" data-line-store', '5344394/en" data-line-store')
    .replace(/<a [^>]+data-language-alternate>EN<\/a>/,
      '<a href="' + source + '" lang="zh-Hant" hreflang="zh-Hant" data-language-alternate>繁中</a>');

  if (page === "index") {
    html = html.replace('href="/experience/"', 'href="/en/experience/"');
    html = renderHomePortfolio(html, "en");
  } else {
    html = renderWorkPaths(html, true);
    html = html.replace(/(<script type="application\/ld\+json">)\s*([\s\S]*?)\s*(<\/script>)/,
      (_, open, raw, close) => {
        const data = JSON.parse(raw);
        data.name = t("docTitle");
        data.description = t("metaDesc");
        data.url = canonical;
        data.inLanguage = "en";
        data.mainEntity.description = "Personal studio of an AI engineer";
        return open + "\n" + JSON.stringify(data, null, 2).replaceAll("<", "\\u003c") + "\n  " + close;
      });
  }

  if (check) {
    if (await read("." + destination + "index.html") !== html) {
      throw new Error("Regenerate English pages with node scripts/render-english-pages.mjs");
    }
  } else {
    await mkdir(new URL("./", outputFile), { recursive: true });
    await writeFile(outputFile, html);
  }
}

const chinese = await read("index.html");
const rendered = renderHomePortfolio(chinese, "zh-Hant");
if (rendered !== chinese) {
  if (check) throw new Error("Regenerate the homepage with npm run render");
  await writeFile(new URL("index.html", root), rendered);
}

for (const [path, render] of [["experience", renderExperience], ["sites", renderSites]]) {
  for (const english of [false, true]) {
    const dir = new URL((english ? "en/" : "") + path + "/", root);
    const file = new URL("index.html", dir);
    const page = render(english);
    if (check) {
      if (await readFile(file, "utf8") !== page) throw Error("Regenerate " + path + " with npm run render");
    } else {
      await mkdir(dir, {recursive:true});
      await writeFile(file, page);
    }
  }
}
