import { mkdir, readFile, writeFile } from "node:fs/promises";
import { renderHomePortfolio, renderExperience, renderWorkPaths } from "./render-home-portfolio.mjs";
import { renderSites } from "./render-sites.mjs";
import { localeOf, otherLocales } from "./locale.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const languages = JSON.parse(await read("language.json"));
const check = process.argv.includes("--check");
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (value) => value.replace(/[&<>"]/g, (character) => entities[character]);

function languageSwitch(lang, page) {
  const links = otherLocales(lang).map((code) => {
    const meta = localeOf(code);
    const href = page === "about" ? meta.about : meta.home;
    return `<a href="${href}" lang="${meta.htmlLang}" hreflang="${meta.htmlLang}" data-language-alternate>${meta.switchLabel}</a>`;
  }).join("\n        ");
  return `<div class="lang-switch" role="group" aria-label="Language">
        ${links}
      </div>`;
}

function hreflangLinks(page) {
  const zh = page === "about" ? "https://0x6.ai/about.html" : "https://0x6.ai/";
  const en = page === "about" ? "https://0x6.ai/en/about/" : "https://0x6.ai/en/";
  const ja = page === "about" ? "https://0x6.ai/ja/about/" : "https://0x6.ai/ja/";
  return `<link rel="alternate" hreflang="zh-Hant" href="${zh}">
  <link rel="alternate" hreflang="en" href="${en}">
  <link rel="alternate" hreflang="ja" href="${ja}">
  <link rel="alternate" hreflang="x-default" href="${zh}">`;
}

function ogAlternates(lang) {
  return otherLocales(lang).map((code) => `<meta property="og:locale:alternate" content="${localeOf(code).og}">`).join("\n  ");
}

function localizeHtml(input, lang, page) {
  const meta = localeOf(lang);
  const dict = languages[lang];
  const t = (key) => {
    const translation = dict[page][key] ?? dict.common[key];
    if (typeof translation !== "string") throw new Error("Missing " + lang + " translation: " + key);
    return translation;
  };
  const destination = page === "about" ? meta.about : meta.home;
  const canonical = "https://0x6.ai" + destination;
  const sourceHome = "/";
  let html = input
    .replace("<html lang=\"zh-Hant\">", `<html lang="${meta.htmlLang}">`)
    .replace('data-fixed-lang="zh-Hant"', `data-fixed-lang="${lang}"`)
    .replace(/<title>[^<]*<\/title>/, () => "<title>" + escape(t("docTitle")) + "</title>")
    .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]+/g, "$1" + canonical)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]+/g, "$1" + escape(t("docTitle")))
    .replace(/(<meta name="twitter:description"(?: data-i18n-attr="[^"]+")? content=")[^"]+/, "$1" + escape(t("metaDesc")))
    .replace(/<link rel="alternate" hreflang="zh-Hant"[\s\S]*?<link rel="alternate" hreflang="x-default"[^>]*>/, hreflangLinks(page))
    .replace('property="og:locale" content="zh_TW"', `property="og:locale" content="${meta.og}"`)
    .replace(/<meta property="og:locale:alternate" content="[^"]+">(?:\n  <meta property="og:locale:alternate" content="[^"]+">)*/, ogAlternates(lang))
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
    .replaceAll('href="/"', `href="${meta.home}"`)
    .replaceAll('href="/#works"', `href="${meta.home}#works"`)
    .replaceAll('href="/about.html"', `href="${meta.about}"`)
    .replace(/href="(\/(?:terms\.html|privacy\.html|donate\/))"/g, `href="$1?lang=${lang}"`)
    .replaceAll('href="/privacy.html#ad-privacy"', `href="/privacy.html?lang=${lang}#ad-privacy"`)
    .replaceAll('5344394/zh-Hant" data-line-store', `5344394/${meta.line}" data-line-store`)
    .replace(/<div class="lang-switch" role="group" aria-label="Language">[\s\S]*?<\/div>/, languageSwitch(lang, page));

  if (page === "index") {
    html = html.replace('href="/experience/"', `href="${meta.experience}"`);
    html = html.replace(/"inLanguage": \[\s*"zh-Hant",\s*"en"(?:,\s*"ja")?\s*\]/, `"inLanguage": [\n        "zh-Hant",\n        "en",\n        "ja"\n      ]`);
    html = renderHomePortfolio(html, lang);
  } else {
    html = renderWorkPaths(html, lang);
    html = html.replace(/(<script type="application\/ld\+json">)\s*([\s\S]*?)\s*(<\/script>)/,
      (_, open, raw, close) => {
        const data = JSON.parse(raw);
        data.name = t("docTitle");
        data.description = t("metaDesc");
        data.url = canonical;
        data.inLanguage = lang;
        data.mainEntity.description = lang === "ja" ? "AI エンジニアの個人スタジオ" : "Personal studio of an AI engineer";
        return open + "\n" + JSON.stringify(data, null, 2).replaceAll("<", "\\u003c") + "\n  " + close;
      });
  }
  return html;
}

const chineseAbout = await read("about.html");
let about = renderWorkPaths(chineseAbout, "zh-Hant");
about = about
  .replace(/<link rel="alternate" hreflang="zh-Hant"[\s\S]*?<link rel="alternate" hreflang="x-default"[^>]*>/, hreflangLinks("about"))
  .replace(/<meta property="og:locale:alternate" content="[^"]+">(?:\n  <meta property="og:locale:alternate" content="[^"]+">)*/, ogAlternates("zh-Hant"))
  .replace(/<div class="lang-switch" role="group" aria-label="Language">[\s\S]*?<\/div>/, languageSwitch("zh-Hant", "about"));
if (about !== chineseAbout) {
  if (check) throw Error("Regenerate About with npm run render");
  await writeFile(new URL("about.html", root), about);
}

for (const lang of ["en", "ja"]) {
  for (const [page, destination] of [
    ["index", localeOf(lang).home],
    ["about", localeOf(lang).about],
  ]) {
    const input = page === "about" ? about : await read(page + ".html");
    const html = localizeHtml(input, lang, page);
    const outputFile = new URL("." + destination + "index.html", root);
    if (check) {
      if (await read("." + destination + "index.html") !== html) {
        throw new Error("Regenerate localized pages with node scripts/render-english-pages.mjs");
      }
    } else {
      await mkdir(new URL("./", outputFile), { recursive: true });
      await writeFile(outputFile, html);
    }
  }
}

const chineseIndex = await read("index.html");
let chinese = chineseIndex
  .replace(/<link rel="alternate" hreflang="zh-Hant"[\s\S]*?<link rel="alternate" hreflang="x-default"[^>]*>/, hreflangLinks("index"))
  .replace(/<meta property="og:locale:alternate" content="[^"]+">(?:\n  <meta property="og:locale:alternate" content="[^"]+">)*/, ogAlternates("zh-Hant"))
  .replace(/"inLanguage": \[\s*"zh-Hant",\s*"en"(?:,\s*"ja")?\s*\]/, `"inLanguage": [\n        "zh-Hant",\n        "en",\n        "ja"\n      ]`)
  .replace(/<div class="lang-switch" role="group" aria-label="Language">[\s\S]*?<\/div>/, languageSwitch("zh-Hant", "index"));
chinese = renderHomePortfolio(chinese, "zh-Hant");
if (chinese !== chineseIndex) {
  if (check) throw new Error("Regenerate the homepage with npm run render");
  await writeFile(new URL("index.html", root), chinese);
}

for (const [path, render] of [["experience", renderExperience], ["sites", renderSites]]) {
  for (const lang of ["zh-Hant", "en", "ja"]) {
    const dir = new URL(localeOf(lang).prefix + path + "/", root);
    const file = new URL("index.html", dir);
    const page = render(lang);
    if (check) {
      if (await readFile(file, "utf8") !== page) throw Error("Regenerate " + path + " with npm run render");
    } else {
      await mkdir(dir, {recursive:true});
      await writeFile(file, page);
    }
  }
}
