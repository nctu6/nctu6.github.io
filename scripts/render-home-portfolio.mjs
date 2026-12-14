import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { parseHTML } from "linkedom";
import { homeDay, experience } from "./day-pages.mjs";

const read = (file) => readFile(new URL("../" + file, import.meta.url), "utf8");
const [appsSource, catalog, popularity, stickers, languages] = await Promise.all([
  read("apps.js"), ...["apps.json", "popularity.json", "stickers.json", "language.json"].map(async (file) => JSON.parse(await read(file)))
]);
const fields = [
  "id", "listed", "pinned", "visual", "kind", "category", "image", "domain", "url", "localizedUrl",
  "name", "shortName", "heading", "work", "popularLabel", "tags", "summary", "description",
  "extra", "statsApi", "descriptionStats"
];
const homepage = {
  catalog: {
    apps: catalog.apps.filter((app) => app.listed).map((app) =>
      Object.fromEntries(fields.filter((field) => app[field] !== undefined).map((field) => [field, app[field]]))
    ),
  },
  popularity: popularity.apps,
  stickers: stickers.items.filter((item) => typeof item.image === "string").slice(0, 3),
};
const snapshot = JSON.stringify(homepage).replaceAll("<", "\\u003c");
export const renderExperience = en => experience(en, homepage.catalog.apps);
const marker = /<!-- home-portfolio:start -->[\s\S]*?<!-- home-portfolio:end -->/;

export function renderHomePortfolio(source, lang) {
  source = homeDay(source, lang === "en", homepage.catalog.apps);
  if (!marker.test(source)) throw new Error("Missing homepage portfolio markers");
  const { document } = parseHTML(source);
  const translations = languages[lang];
  const I18n = { lang, t: (key) => translations.index[key] ?? translations.common[key] };
  const window = { I18n, AppsBuildSnapshot: homepage };
  runInNewContext(appsSource, { document, window, I18n, URLSearchParams, location: { search: "" } }, { filename: "apps.js" });
  return source.replace(marker, () => [
    "<!-- home-portfolio:start -->",
    ...["popular", "works"].map((id) => "    " + document.getElementById(id).outerHTML),
    '    <script type="application/json" id="portfolio-snapshot">' + snapshot + "</script>",
    "    <!-- home-portfolio:end -->"
  ].join("\n"));
}
