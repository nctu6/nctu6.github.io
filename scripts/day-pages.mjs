import { foreground } from "./day-art.mjs";

const scenes = [
  {
    id:"morning", time:"07:00", project:"agentusecases", home:true,
    url:"https://agentusecases.0x6.ai/use-cases/building-a-self-hosted-daily-news-agent-with-openclaw",
    zh:["讀早報","AI 辦公桌 · 案例選讀","睜開眼，","早報已經寫好。","有人讓 OpenClaw 每早整理 RSS 和 Reddit，把感興趣的消息寄到信箱。","看早報怎麼做"],
    en:["Briefing","Field Desk · Case study","Wake up to","your own briefing.","See how one reader uses OpenClaw to turn RSS and Reddit posts into a daily email.","Read the case study"]
  },
  {
    id:"streets", time:"08:30", project:"atc",
    zh:["出門","巷口有動靜","轉個彎，","避開施工路段。","出門前先看新北市的施工地圖，查查住家和公司附近的核准施工時段。","查看附近施工"],
    en:["Commute","Around the Corner","A quieter","way to work.","Check approved roadwork times in New Taipei City before choosing your route.","Explore roadworks"]
  },
  {
    id:"lunch", time:"12:30", project:"tallybud", home:true,
    url:"https://tallybud.0x6.ai/guide#receipt-scan", enUrl:"https://tallybud.0x6.ai/en/guide#receipt-scan",
    zh:["記午餐","小帳苗 · 收據辨識","一張收據，","兩種開銷。","便當和洗衣精一起買，拍張收據，分到餐飲和日用品。帳上還是一筆 ¥980。","看收據怎麼拆"],
    en:["Lunch","Tallybud · Receipt scanning","One receipt,","two categories.","Split a bento and detergent into food and household items. Keep one ¥980 transaction.","See the receipt split"]
  },
  {
    id:"coffee", time:"15:00", project:"amex-web",
    zh:["喝咖啡","美運優惠 · 非官方","下午三點，","附近有優惠嗎？","想找間咖啡店坐坐？在地圖上看看附近有哪些美國運通卡友優惠，再確認使用條件。","打開優惠地圖"],
    en:["Coffee","MeiYun · Unofficial","Coffee break","around the corner.","Explore nearby offers for American Express cardholders and check the terms before you go.","Browse the map"]
  },
  {
    id:"reading", time:"19:00", project:"pagekeepsakes",
    zh:["寫筆記","讀跡 · 閱讀筆記","讀過的那句話，","留下來。","匯入 Kindle、Kobo 或讀墨的劃線，在 iPhone 或 iPad 寫下自己的想法。","探索讀跡"],
    en:["Notes","PageKeepsakes","Keep the line","that stayed with you.","Bring in highlights from Kindle, Kobo or Readmoo and write your own notes on iPhone or iPad.","Explore PageKeepsakes"]
  },
  {
    id:"train", time:"22:00", project:"taiwan-last-train", home:true,
    zh:["查末班車","台灣末班車地圖","這麼晚了，","還有車嗎？","拖動時間軸，看末班車經過後，哪些路段會暗下來。地圖使用表定時刻。","打開末班車地圖"],
    en:["Last train","Taiwan Last Train Atlas","How late","can I get home?","Move the timeline and watch each line go dark after its last train. Times are scheduled, not live.","Open the atlas"]
  },
  {
    id:"books", time:"23:30", project:"shuhai",
    zh:["找本書","書海城","睡前，","逛一座書城。","每棟建築都是一種故事。進入主塔，回答三個問題，替今晚找一本小說。","進入書海城"],
    en:["Books","Shuhai City","One last story","before bed.","Each building holds a genre. Visit the central tower and answer three questions to find a Chinese novel.","Enter Shuhai City"]
  }
];

const paths = en => ({home:en?"/en/":"/", tour:en?"/en/experience/":"/experience/"});
const esc = str => str.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
const arrow = '<span aria-hidden="true">↗</span>';
const newTab = 'target="_blank" rel="noopener"';
const brand = '<img src="/assets/portfolio/mark.svg" width="32" height="32" alt="">0x6.ai';

function stage(en, apps, tour) {
  const pick=(zh,english)=>en?english:zh;
  const entries = scenes.filter(s=>tour || s.home);
  const {home}=paths(en);
  const getApp=id=>{
    const app=apps.find(a=>a.id===id && a.listed);
    if(!app) throw Error("Missing featured work: "+id);
    return (en && app.localizedUrl?.en) || app.url;
  };
  const title=tour?pick("AI 與你的一天","A day with 0x6.ai"):pick("獨立 AI 工作室","Independent AI studio");
  const copy=s=>en?s.en:s.zh;
  const slides=entries.map((s,i)=>{
    const [,name,first,second,desc,cta]=copy(s);
    const url=(en && s.enUrl)||s.url||getApp(s.project);
    const extra=s.id==='books'?`<div class="day-exits">
        <a href="${getApp("x-galaxy")}" ${newTab}>${pick("白月光","GalaXy")} ${arrow}</a>
        <a href="${getApp("game")}" ${newTab}>${pick("白洞彼岸","Beyond the White Hole")} ${arrow}</a></div>`:"";
    return `<article class="moment" data-key="${s.id}"${i?" inert":""}>
      <div class="scenery" aria-hidden="true">
        <picture>
          <source media="(max-width: 740px)" srcset="/assets/day/${s.id}-sm.webp">
          <img class="sky" src="/assets/day/${s.id}.webp" width="1680" height="900" alt="" ${i?'loading="lazy"':'fetchpriority="high"'}>
        </picture>
        ${foreground(s.id,en)}
      </div>
      <div class="moment-copy">
        <div class="eyeline">${tour?`<time>${s.time}</time>`:""}${name}</div>
        <h2><span>${first}</span> <span>${second}</span></h2>
        <p>${desc}</p>
        <div class="moment-actions">
          <a class="button primary" data-project="${s.project}" href="${esc(url)}" ${newTab}>${cta} ${arrow}</a>
          ${tour?extra:`<a class="all-day" href="#works">${pick("全部作品","All works")} ↓</a>`}
        </div>
      </div>
    </article>`;
  }).join("\n    ");
  const times=entries.map((s,i)=>`<button type="button" class="chapter" data-scene="${s.id}" aria-pressed="${!i}"><time>${s.time}</time><span>${copy(s)[0]}</span></button>`).join("\n      ");
  return `<section class="day" aria-labelledby="day-title" data-current="morning">
    <h1 id="day-title" class="sr-only">0x6.ai · ${title}${tour?"":pick("。研究語言模型，打造日常工具。"," · AI engineering. Everyday tools.")}</h1>
    <div class="screen">
    ${slides}
    <canvas class="filament" aria-hidden="true"></canvas>
    </div>
    <div class="timebar">
      <div class="chapters" role="group" aria-label="${pick("選擇時段","Choose a time")}">
      ${times}
      </div>
      ${tour?"":`<a class="tour-link" href="${paths(en).tour}"><span class="play-symbol" aria-hidden="true">▶</span>${pick("體驗完整的一天","Explore the full day")} <small>01:08</small></a>`}
    </div>
    <p class="sr-only day-status" role="status"></p>
    <noscript><nav class="no-script">${entries.map(s=>`<a href="${getApp(s.project)}" ${newTab}>${copy(s)[1]}</a>`).join(" · ")}</nav></noscript>
  </section>`.replace(/^ +\n/gm, "");
}

export function homeDay(html,en,apps) {
  const block=/<!-- day:start -->[\s\S]*?<!-- day:end -->/;
  if (!block.test(html)) throw Error("Missing day markers");
  return html.replace(block,()=>`<!-- day:start -->
    ${stage(en,apps,false)}
    <!-- day:end -->`);
}

export function experience(en,apps) {
  const {home,tour}=paths(en);
  const other=paths(!en).tour;
  const title=en?"A day with 0x6.ai | Seven interactive scenes":"AI 與你的一天｜0x6.ai 七個互動場景";
  const desc=en?"Explore seven projects by an independent AI engineer in Taiwan, from a morning briefing to a city of books.":"跟著台灣的晨光到夜色，探索 0x6.ai 的七件作品，從 AI 早報、收據辨識、末班車地圖到書海城。";
  const button=(name,zh,eng,extra="")=>`<button type="button" class="${name}" ${extra}>${en?eng:zh}</button>`;
  return `<!DOCTYPE html>
<html lang="${en?"en":"zh-Hant"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="https://0x6.ai${tour}">
  <link rel="alternate" hreflang="zh-Hant" href="https://0x6.ai/experience/">
  <link rel="alternate" hreflang="en" href="https://0x6.ai/en/experience/">
  <link rel="alternate" hreflang="x-default" href="https://0x6.ai/experience/">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://0x6.ai${tour}">
  <meta property="og:image" content="https://0x6.ai/assets/day/morning.webp">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0b0e16">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/site.css?v=day1">
  <link rel="stylesheet" href="/day.css?v=day1">
</head>
<body class="tour">
  <header class="tour-head">
    <a class="brand" href="${home}">${brand}</a>
    <span class="tour-name">${en?"A day with 0x6.ai":"AI 與你的一天"}</span>
    <a href="${home}#works">${en?"All works":"全部作品"}</a>
    <a class="tour-language" href="${other}" hreflang="${en?"zh-Hant":"en"}">${en?"繁中":"EN"}</a>
    ${button("sound","音樂關","Sound off",'aria-pressed="false"')}
  </header>
  <main>
    ${stage(en,apps,true)}
    <div class="transport">
      ${button("previous","← 上一幕","← Prev")}
      ${button("play","播放","Play",'aria-pressed="false"')}
      <div class="track"><progress max="68" value="0" aria-label="${en?"Story progress":"播放進度"}"></progress><span class="clock">00:00 / 01:08</span></div>
      ${button("next","下一幕 →","Next →")}
    </div>
  </main>
  <script src="/day.js?v=day1" defer></script>
</body>
</html>
`;
}
