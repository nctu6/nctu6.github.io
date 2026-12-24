import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { parseHTML } from "linkedom";
import { homeDay, experience } from "./day-pages.mjs";

const read = (file) => readFile(new URL("../" + file, import.meta.url), "utf8");
const [appsSource, catalog, popularity, stickers, languages] = await Promise.all([
  read("apps.js"), ...["apps.json", "popularity.json", "stickers.json", "language.json"].map(async (file) => JSON.parse(await read(file)))
]);
const fields = [
  "id", "listed", "pinned", "visual", "kind", "category", "image", "avatar", "domain", "url", "localizedUrl",
  "name", "shortName", "heading", "work", "popularLabel", "tags", "summary", "description",
  "extra", "statsApi", "descriptionStats"
];
const homepage = {
  catalog: {
    websiteCollection: catalog.websiteCollection,
    apps: catalog.apps.filter((app) => app.listed).map((app) =>
      Object.fromEntries(fields.filter((field) => app[field] !== undefined).map((field) => [field, app[field]]))
    ),
  },
  popularity: popularity.apps,
  stickers: stickers.items.filter((item) => typeof item.image === "string").slice(0, 3),
};
const snapshot = JSON.stringify(homepage).replaceAll("<", "\\u003c");
export const renderExperience = en => experience(en, homepage.catalog.apps);
// Link to the same localized destinations as the portfolio cards.
export function renderWorkPaths(source, en) {
  const group = homepage.catalog.websiteCollection;
  const sites = `<a href="${en ? group.localizedUrl.en : group.url}" target="_blank" rel="noopener">${en ? `${group.goal} Indie Websites` : `${group.goal} 個獨立網站計畫`}</a>`;
  const link = (id, label) => {
    const app = homepage.catalog.apps.find(item => item.id === id);
    const url = new URL((en && app.localizedUrl?.en) || app.url);
    const isOfferMap = id === "amex-web" && url.href === "https://offer.cards/";
    if (url.protocol !== "https:" || (!url.hostname.endsWith(".0x6.ai") && !isOfferMap)) throw Error("Bad work URL: " + id);
    return `<a href="${url.href}" target="_blank" rel="noopener">${label}</a>`;
  };
  const loungeGuide = '<a href="https://offer.cards/assets/info/guide.html#airport-lounges" target="_blank" rel="noopener">' +
    (en ? "airport lounge guide for Taiwan-issued Amex cards" : "台灣美國運通機場貴賓室查詢教學") + "</a>";
  const rows = en ? [
    ["A walk through town", `Find Taipei’s old city gates on the ${link("history-map","Chronicle Map of Taiwan")}. Before you go, check local roadwork notices through ${link("atc","Around the Corner")}. Keep the lunch receipt and scan it into ${link("tallybud","Tallybud")}.`],
    ["Before a flight", `Select your card in ${link("amex-web","MeiYun")} and search for TPE. The ${loungeGuide} shows how to filter by lounge, check the terminal and confirm entry conditions.`],
    ["A quiet hour", `Set a focus period in ${link("stayfocusdroom","Stay Focusd Room")} and pick a novel in ${link("shuhai","Shuhai City")}. For books you’ve highlighted on Kindle, Kobo or Readmoo, import your notes into ${link("pagekeepsakes","PageKeepsakes")}.`],
    ["Following a story", `Check the original post and its publication time in ${link("x-feed","X News Feed")}. Look up performers’ official accounts in ${link("x-galaxy","GalaXy")}. For a closer look at running models locally, follow the tutorials in ${link("blog","Hands-on AI Notes")}.`],
    ["A break between tasks", `Try the daily challenge in ${link("game","Beyond the White Hole")}, or play ${link("connect6","Connect6")} against the computer. Black opens with one stone. From then on each player places two per turn.`],
    ["A card across time zones", `When it’s 8 pm in Taipei, it’s 9 pm in Tokyo. In ${sites}, I show how New Year Wishes lets family in both cities open the same card at the same moment.`],
  ] : [
    ["沿著老城散步", `出門前，先在${link("history-map","紀年地圖")}找臺北府城的城門，再用${link("atc","巷口有動靜")}查沿途的施工公告。午餐後拍下收據，交給${link("tallybud","小帳苗")}記帳。`],
    ["出發前查機場貴賓室", `在${link("amex-web","美運優惠")}選好卡別，輸入「桃園」或「TPE」。跟著${loungeGuide}篩選貴賓室，核對航廈和入場條件。`],
    ["留一段時間讀書", `用${link("stayfocusdroom","留白")}設定專注時段，到${link("shuhai","書海城")}挑一本小說。平常在 Kindle、Kobo 或讀墨畫下的句子，也能匯入${link("pagekeepsakes","讀跡")}，寫下自己的想法。`],
    ["從消息找到出處", `在${link("x-feed","X 動態新聞")}點發布時間，回到原帖核對消息。想找藝人或女團的官方帳號，可以查${link("x-galaxy","白月光")}。想試跑在新聞裡看到的模型，可以從${link("blog","AI 實作筆記")}的本機教學開始。`],
    ["休息一下，玩一局", `到${link("game","白洞彼岸")}試試今天的挑戰，或打開${link("connect6","六子棋")}和電腦對弈。黑棋第一手只下一子，接下來雙方每手各下兩子。`],
    ["一起拆開除夕賀卡", `台北和東京差了一小時，怎麼讓兩地的家人同時讀到祝福？我在「${sites}」裡，記下「新年祝福袋」的開封設計與測試結果。`],
  ];
  const entries = rows.map(([title, body]) => `        <div><dt>${title}</dt><dd>${body}</dd></div>`).join("\n");
  const marker = /<!-- work-paths:start -->[\s\S]*?<!-- work-paths:end -->/;
  if (!marker.test(source)) throw Error("Missing About work paths");
  return source.replace(marker, `<!-- work-paths:start -->
      <dl class="work-paths">
${entries}
      </dl>
      <!-- work-paths:end -->`);
}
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
