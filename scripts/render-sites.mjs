import { itemFor } from "./portfolio-schema.mjs";
import { studio } from "../worker/popularity/products.mjs";
import { readFile } from "node:fs/promises";
import { localeOf, otherLocales } from "./locale.mjs";

const read = file => readFile(new URL("../" + file, import.meta.url), "utf8");
const { websiteCollection: group, apps } = JSON.parse(await read("apps.json"));
const { goal, members } = group;
if (!Number.isSafeInteger(goal) || goal < members.length || !members.length || new Set(members).size !== members.length) {
  throw Error("Check websiteCollection.goal and member IDs in apps.json");
}
// The order in websiteCollection.members determines the site numbers across all views.
const sites = members.map(id => {
  const site = apps.find(a => a.id === id && a.listed);
  if (!site?.image || !site.url.startsWith("https://")) throw Error("Missing published website or image: " + id);
  return site;
});
const escape = text => text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const number = i => String(i + 1).padStart(2, "0");
const external = 'target="_blank" rel="noopener"';

const ui = {
  "zh-Hant": {
    title: n => `${n} 個獨立網站計畫｜開發者作品集・0x6.ai`,
    description: (count, preview) => `0x6.ai 的獨立網站開發計畫，已上線 ${count} 個，目標 ${goal} 個。探索${preview}，查看上線日期、作品更新紀錄和開發筆記。`,
    heroAlt: "背著橘色背包的登山者望向雪峰上的紅旗",
    intro: `我是 <a href="/about.html">0x6.ai 的獨立開發者</a>。我想做 ${goal} 個解決日常問題的小網站，從節慶互動賀卡到生活工具，打開瀏覽器就能用。每個已上線的網站有一個編號，所有語言版本共用一格。`,
    contents: "作品目錄", searchHint: "編號、站名或網域", boardLabel: "作品進度", updatesLabel: "作品更新紀錄",
    searchLabel: "用編號、站名或網域搜尋作品", recenter: "回到中心", notes: "開發筆記",
    readNotes: "看開發筆記", visit: "開啟網站", testTitle: "開封前一秒，讀得到祝福嗎？",
    nav: "導覽", view: "目錄檢視方式", stars: "星座目錄", directory: "作品目錄",
    launched: "個已上線", toGo: "個待完成", progress: "上線進度", allStars: "全部星座",
    skyHelp: "拖曳或使用方向鍵旋轉星空。用雙指、滾輪或加減鍵縮放。按 Home 鍵恢復原始視角和倍率。",
    jump: "跳到作品", searchPlaceholder: "搜尋編號、站名或網域", privacy: "隱私權政策", contact: "聯絡",
    backWorks: "回全部作品", allWorks: "全部作品", heading: `<strong>${goal}</strong> 個獨立網站計畫`
  },
  en: {
    title: n => `${n} Indie Websites – An Indie Developer’s Portfolio | 0x6.ai`,
    description: (count, preview) => `Follow the 0x6.ai project to build ${goal} indie websites. ${count} are live so far. Explore ${preview}, with launch dates, updates and build notes.`,
    heroAlt: "A hiker with an orange backpack looks toward a red flag on a snowy summit",
    intro: `I’m the <a href="/en/about/">indie developer behind 0x6.ai</a>. My goal is to build ${goal} websites, from interactive holiday cards to tools for everyday tasks. Each published site has one number. All its language versions share one spot.`,
    contents: "On this page", searchHint: "No., name, domain", boardLabel: "Website collection", updatesLabel: "Site updates",
    searchLabel: "Search by site number, name or domain", recenter: "Recenter map", notes: "Build notes",
    readNotes: "Read the build notes", visit: "Visit site", testTitle: "One second before opening",
    nav: "Navigation", view: "Directory view", stars: "Constellations", directory: "Site directory",
    launched: "launched", toGo: "to go", progress: "Launch progress", allStars: "All constellations",
    skyHelp: "Drag or use the arrow keys to rotate the sky. Pinch, scroll or use + and − to zoom. Press Home to reset the view and zoom.",
    jump: "Jump to a site", searchPlaceholder: "Site #, name or domain", privacy: "Privacy", contact: "Contact",
    backWorks: "All works", allWorks: "All works", heading: `Building <strong>${goal}</strong> Indie Websites`
  },
  ja: {
    title: n => `${n} の個人サイト計画｜開発者ポートフォリオ・0x6.ai`,
    description: (count, preview) => `0x6.ai が ${goal} の個人サイトをつくる計画です。これまでに ${count} 件が公開されています。${preview} を開き、公開日、更新履歴、制作ノートを確認できます。`,
    heroAlt: "オレンジのリュックを背負った登山者が、雪の山頂の赤い旗を見ている",
    intro: `私は <a href="/ja/about/">0x6.ai の個人開発者</a>です。季節のカードから日常の道具まで、ブラウザですぐ使える小さなサイトを ${goal} つつくるのが目標です。公開したサイトには番号がつき、言語版は同じ枠を共有します。`,
    contents: "このページの目次", searchHint: "番号、名前、ドメイン", boardLabel: "作品の進捗", updatesLabel: "作品の更新履歴",
    searchLabel: "番号、サイト名、ドメインで作品を検索", recenter: "中心に戻す", notes: "制作ノート",
    readNotes: "制作ノートを読む", visit: "サイトを開く", testTitle: "開封の一秒前に、メッセージは読める？",
    nav: "ナビゲーション", view: "目録の表示", stars: "星座の目録", directory: "作品目録",
    launched: "件公開済み", toGo: "件が未完成", progress: "公開の進捗", allStars: "すべての星座",
    skyHelp: "ドラッグまたは矢印キーで星空を回転します。ピンチ、スクロール、または + と − で拡大縮小します。Home キーで視点と倍率を戻します。",
    jump: "作品へ移動", searchPlaceholder: "番号、名前、ドメイン", privacy: "プライバシー", contact: "お問い合わせ",
    backWorks: "すべての作品へ戻る", allWorks: "すべての作品", heading: `<strong>${goal}</strong> の個人サイト計画`
  }
};

// Dates are Taiwan calendar dates, independent of build time and board position.
export function orderedUpdates(site) {
  const updates = [...(site.siteUpdates || [])];
  const launches = updates.filter(entry => entry.kind === "launch");
  if (launches.length !== 1) throw Error("Expected one launch for " + site.id);
  for (const {date, title, detail, kind = "update"} of updates) {
    const day = new Date(date + "T00:00:00Z");
    if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10) !== date || date < launches[0].date) {
      throw Error("Invalid update date for " + site.id + ": " + date);
    }
    if (!["launch","update","notes"].includes(kind) || (kind === "notes" && !site.caseStudy)) {
      throw Error("Invalid update kind for " + site.id + ": " + kind);
    }
    for (const lang of ["zh-Hant","en","ja"]) {
      if (!title?.[lang]?.trim() || !detail?.[lang]?.trim()) throw Error("Missing " + lang + " update for " + site.id);
    }
  }
  return updates.sort((a,b) => b.date.localeCompare(a.date));
}

export function renderSites(lang) {
  if (lang === true) lang = "en";
  if (lang === false) lang = "zh-Hant";
  const meta = localeOf(lang);
  const t = ui[lang];
  const local = value => escape(value[lang] || value.en || value["zh-Hant"]);
  const link = entry => escape(entry.localizedUrl?.[lang] || entry.url);
  const title = t.title(goal);
  const count = sites.length;
  const preview = new Intl.ListFormat(lang === "zh-Hant" ? "zh-TW" : lang).format(sites.slice(0, 3).map(site => local(site.name)));
  const description = t.description(count, preview);
  const root = meta.home;
  const canonical = "https://0x6.ai" + (group.localizedUrl?.[lang] || group.url);
  const localeLinks = otherLocales(lang).map(code => {
    const other = localeOf(code);
    return `<a class="locale" hreflang="${other.htmlLang}" lang="${other.htmlLang}" href="${other.sites}">${other.switchLabel}</a>`;
  }).join("\n      ");

  const contents = t.contents;
  const searchHint = t.searchHint;
  const boardLabel = t.boardLabel;
  const updatesLabel = t.updatesLabel;
  const shortcuts = sites.map((site, i) =>
    `            <a href="#${escape(site.id)}" data-domain="${escape(site.domain)}" data-names="${escape([...new Set(Object.values(site.name))].join(" "))}"><span>${number(i)}</span> ${local(site.name)}</a>`
  ).reverse().join("\n");
  const noteLinks = sites.filter(site => site.caseStudy).map(site =>
    `            <a href="#notes-${escape(site.id)}">${t.notes} · ${local(site.name)}</a>`
  );
  const listIcon = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5h.5M3 10h.5M3 15h.5M8 5h9M8 10h9M8 15h9"/></svg>';
  const starIcon = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m4 17 4-12 8 5 4-6m-4 6 3 10"/><g fill="currentColor"><circle cx="4" cy="17" r="1.7"/><circle cx="8" cy="5" r="1.7"/><circle cx="16" cy="10" r="1.7"/><circle cx="20" cy="4" r="1.3"/><circle cx="19" cy="20" r="1.3"/></g></svg>';
  const searchIcon = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 4.5 4.5"/></svg>';
  const searchLabel = t.searchLabel;
  const recenter = t.recenter;

  const cards = sites.map((site, i) => {
    const extras = (site.extra || []).map(item =>
      `<a class="guide" href="${link(item)}" ${external}>${local(item.label)} <span aria-hidden="true">↗</span></a>`).join("\n");
    return `    <article class="release" id="${escape(site.id)}" tabindex="-1">
      <a class="cover" href="${link(site)}" ${external} aria-label="${local(site.name)}">
        <img width="760" height="635" src="${escape(site.image)}" alt="${local(site.imageAlt || site.name)}">
        <span>${number(i)}</span>
      </a>
      <div class="copy">
        <h2><a href="${link(site)}" ${external}>${local(site.name)}</a></h2>
        <p class="domain">${escape(site.domain)}</p>
        <p>${local(site.description)}</p>
        <div class="release-links">${extras}${site.caseStudy ? `
          <a class="guide notes-link" href="#notes-${escape(site.id)}">${t.readNotes} <span aria-hidden="true">↓</span></a>` : ""}</div>
      </div>
      <a class="visit" href="${link(site)}" ${external}>${t.visit} <span aria-hidden="true">↗</span></a>
    </article>`;
  }).reverse().join("\n");

  const notes = sites.map((site, i) => {
    const study = site.caseStudy;
    if (!study) return "";
    const id = "notes-" + escape(site.id);
    const screens = study.screens.map(screen => `          <figure>
            <a href="${escape(screen.src)}" ${external}><img loading="lazy" decoding="async" src="${escape(screen.src)}" width="${screen.width}" height="${screen.height}" alt="${local(screen.alt)}"></a>
            <figcaption>${local(screen.caption)}</figcaption>
          </figure>`).join("\n");
    return `      <article class="study" id="${id}" aria-labelledby="${id}-title" tabindex="-1">
        <div>
          <p class="byline">${t.notes} ${number(i)} · ${local(site.name)}</p>
          <h2 id="${id}-title">${local(study.title)}</h2>
          <p>${local(study.story)}</p>
          <p>${local(study.decision)}</p>
          <h3>${t.testTitle}</h3>
          <p>${local(study.test)}</p>
        </div>
        <div class="screens">
${screens}
        </div>
      </article>`;
  }).join("\n");

  const formatDate = new Intl.DateTimeFormat(meta.dateLocale, {
    dateStyle: "long", timeZone: "UTC"
  });
  const history = sites.map((site, i) => {
    const id = escape(site.id);
    const entries = orderedUpdates(site).map(entry => {
      const heading = entry.kind === "notes"
        ? `<a href="#notes-${id}">${local(entry.title)} <span aria-hidden="true">↑</span></a>`
        : local(entry.title);
      return `            <li>
              <time datetime="${entry.date}">${formatDate.format(new Date(entry.date))}</time>
              <div>
                <h4>${heading}</h4>
                <p>${local(entry.detail)}</p>
              </div>
            </li>`;
    }).join("\n");
    return `        <section class="update-group" aria-labelledby="updates-${id}">
          <h3 id="updates-${id}"><a href="#${id}">${number(i)} · ${local(site.name)} <span aria-hidden="true">↑</span></a></h3>
          <ol>
${entries}
          </ol>
        </section>`;
  }).reverse().join("\n");

  const cells = Array.from({length:goal}, (_,i) => {
    const site = sites[i];
    if (site) return `      <li><a href="${link(site)}" ${external} aria-label="${number(i)} · ${local(site.name)}" title="${local(site.name)}">
        <img src="${escape(site.image)}" width="80" height="80" alt="${local(site.name)}" loading="lazy"><span>${number(i)}</span></a></li>`;
    return `      <li aria-hidden="true"><span>${number(i)}</span>${i + 1 === goal ? '<i></i>' : '+'}</li>`;
  }).join("\n");

  const ld = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: title, url: canonical, inLanguage: lang,
    "@id": canonical+"#page", publisher: {"@id": studio},
    isPartOf: {"@id":"https://0x6.ai/#website"},
    mainEntity: {"@type":"ItemList", numberOfItems:count, itemListElement:sites.map((s,i) => ({
      "@type":"ListItem", position:i+1, item:itemFor(s,lang), name:s.name[lang] || s.name.en, url:s.localizedUrl?.[lang] || s.url
    }))}
  };
  return `<!DOCTYPE html>
<html lang="${meta.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="zh-Hant" href="https://0x6.ai${group.url}">
  <link rel="alternate" hreflang="en" href="https://0x6.ai${group.localizedUrl.en}">
  <link rel="alternate" hreflang="ja" href="https://0x6.ai${group.localizedUrl.ja}">
  <link rel="alternate" hreflang="x-default" href="https://0x6.ai${group.url}">
  <meta property="og:title" content="${title}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="https://0x6.ai${group.image}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/sites.css?v=11">
  <script defer src="/star-sphere.js?v=1"></script>
  <script defer src="/sites.js?v=6"></script>
  <script type="application/ld+json">${JSON.stringify(ld).replaceAll("<","\\u003c")}</script>
</head>
<body>
  <div class="sky-background" aria-hidden="true"><canvas class="night"></canvas></div>
  <header>
    <nav aria-label="${t.nav}">
      <a class="brand" href="${root}"><img src="/assets/portfolio/mark.svg" width="30" height="30" alt="">0x6.ai</a>
      <div class="view-switch" role="group" aria-label="${t.view}" hidden>
        <a href="#stars">${starIcon} ${t.stars}</a>
        <a href="#directory">${listIcon} ${t.directory}</a>
      </div>
      <a href="${root}#works">← ${t.allWorks}</a>
      ${localeLinks}
    </nav>
  </header>
  <main id="directory">
    <div class="atlas" id="stars">
    <div class="sky-window">
    <div class="sky-map">
    <canvas class="star-lines" aria-hidden="true"></canvas>
    <div class="hero">
      <img src="${group.image}" alt="${escape(t.heroAlt)}" loading="lazy">
      <div class="headline">
        <div class="moon" aria-hidden="true"></div>
        <h1>${t.heading}</h1>
        <p><b>${count}</b> ${t.launched} <span>·</span> ${goal - count} ${t.toGo}</p>
        <progress value="${count}" max="${goal}" aria-label="${t.progress}">${count} / ${goal}</progress>
      </div>
    </div>
    <section class="sky" tabindex="0" aria-label="${t.stars}" aria-describedby="sky-help">
      <div class="star-field" id="star-field"></div>
    </section>
    </div>
    <button class="back-sky" type="button" hidden>← ${t.allStars}</button>
    </div>
    <div class="sky-bar">
      <a href="#progress">${lang === "en" ? "Progress" : lang === "ja" ? "進捗" : "作品進度"} <span aria-hidden="true">↘</span></a>
      <div class="sky-actions">
        <label class="star-search">
          ${searchIcon}
          <input type="search" aria-label="${searchLabel}" placeholder="${t.searchPlaceholder}" aria-controls="star-field" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go">
        </label>
        <button class="recenter" type="button" title="${recenter}" aria-label="${recenter}" aria-controls="star-field">
          <span class="zoom-level" aria-hidden="true" hidden>100%</span>
          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg>
        </button>
      </div>
      <a href="#updates">${updatesLabel} <span aria-hidden="true">↘</span></a>
      <p role="status"></p>
      <span id="sky-help" hidden>${t.skyHelp}</span>
    </div>
    </div>
    <div class="portfolio">
      <nav class="directory" aria-label="${contents}">
        <button type="button" hidden aria-expanded="false" aria-controls="site-links">
          ${listIcon} ${t.jump}<small aria-hidden="true"></small>
        </button>
        <h2>${listIcon} ${contents}</h2>
        <div id="site-links">
          <label class="site-search" hidden>
            ${searchIcon}
            <input type="search" aria-label="${searchLabel}" placeholder="${searchHint}" aria-controls="site-results" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go">
          </label>
          <p role="status"></p>
          <div id="site-results">
${shortcuts}
            <a class="board-link" href="#progress">${boardLabel}</a>
${noteLinks.join("\n")}
            <a href="#updates">${updatesLabel}</a>
          </div>
        </div>
      </nav>
      <div class="sheet">
${cards}
      <section id="progress" tabindex="-1" aria-labelledby="board-title">
        <div class="board-heading">
          <h2 id="board-title">${boardLabel}</h2>
          <span>${count} / ${goal}</span>
        </div>
        <p class="plan">${t.intro} <a class="updates-link" href="#updates">${updatesLabel} <span aria-hidden="true">↓</span></a></p>
        <ol class="board">
${cells}
        </ol>
      </section>
${notes}
      <section class="updates" id="updates" aria-labelledby="updates-title" tabindex="-1">
        <h2 id="updates-title">${updatesLabel}</h2>
${history}
      </section>
      </div>
    </div>
  </main>
  <footer>
    <a href="${root}#works">← ${t.backWorks}</a>
    <a href="/privacy.html${lang === "zh-Hant" ? "" : "?lang=" + lang}">${t.privacy}</a>
    <a href="mailto:support@0x6.ai">${t.contact}</a>
  </footer>
</body>
</html>
`;
}
