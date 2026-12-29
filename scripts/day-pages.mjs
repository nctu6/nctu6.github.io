import { foreground } from "./day-art.mjs";
import { localeOf, otherLocales, pickCopy } from "./locale.mjs";

const scenes = [
  {
    id:"morning", time:"07:00", project:"agentusecases", home:true,
    url:"https://agentusecases.0x6.ai/use-cases/building-a-self-hosted-daily-news-agent-with-openclaw",
    "zh-Hant":["讀早報","AI 辦公桌 · 案例選讀","睜開眼，","早報已經寫好。","有人讓 OpenClaw 每早整理 RSS 和 Reddit，把感興趣的消息寄到信箱。","看早報怎麼做"],
    en:["Briefing","Field Desk · Case study","Wake up to","your own briefing.","See how one reader uses OpenClaw to turn RSS and Reddit posts into a daily email.","Read the case study"],
    ja:["朝刊","AIデスク · 事例紹介","目を覚ますと、","朝刊ができている。","OpenClaw が毎朝 RSS と Reddit をまとめ、気になるニュースをメールで届ける例です。","朝刊の作り方を見る"]
  },
  {
    id:"streets", time:"08:30", project:"atc",
    "zh-Hant":["出門","巷口有動靜","轉個彎，","避開施工路段。","出門前先看新北市的施工地圖，查查住家和公司附近的核准施工時段。","查看附近施工"],
    en:["Commute","Around the Corner","A quieter","way to work.","Check approved roadwork times in New Taipei City before choosing your route.","Explore roadworks"],
    ja:["出勤","路地の工事情報","角を曲がって、","工事区間を避ける。","出かける前に新北市の工事地図を開き、自宅や職場の近くで認められた工事時間を確認します。","近くの工事を見る"]
  },
  {
    id:"lunch", time:"12:30", project:"tallybud", home:true,
    url:"https://tallybud.0x6.ai/guide#receipt-scan",
    localizedUrl:{en:"https://tallybud.0x6.ai/en/guide#receipt-scan", ja:"https://tallybud.0x6.ai/ja/guide#receipt-scan"},
    "zh-Hant":["記午餐","小帳苗 · 收據辨識","一張收據，","兩種開銷。","便當和洗衣精一起買，拍張收據，分到餐飲和日用品。帳上還是一筆 ¥980。","看收據怎麼拆"],
    en:["Lunch","Tallybud · Receipt scanning","One receipt,","two categories.","Split a bento and detergent into food and household items. Keep one ¥980 transaction.","See the receipt split"],
    ja:["昼食を記録","タリーバッド · レシート読み取り","一枚のレシート、","二つの支出。","弁当と洗剤を一緒に買い、レシートを撮ると食費と日用品に分かれます。帳簿上は ¥980 の一件のままです。","レシートの分け方を見る"]
  },
  {
    id:"coffee", time:"15:00", project:"amex-web",
    "zh-Hant":["喝咖啡","美運優惠 · 非官方","下午三點，","附近有優惠嗎？","想找間咖啡店坐坐？在地圖上看看附近有哪些美國運通卡友優惠，再確認使用條件。","打開優惠地圖"],
    en:["Coffee","MeiYun · Unofficial","Coffee break","around the corner.","Explore nearby offers for American Express cardholders and check the terms before you go.","Browse the map"],
    ja:["コーヒー","美運優惠 · 非公式","午後三時、","近くに優待はある？","カフェに座りたいときは、地図で近くのアメリカン・エキスプレス会員向け優待を見て、利用条件を確認します。","優待マップを開く"]
  },
  {
    id:"reading", time:"19:00", project:"pagekeepsakes",
    "zh-Hant":["寫筆記","讀跡 · 閱讀筆記","讀過的那句話，","留下來。","匯入 Kindle、Kobo 或讀墨的劃線。在 iPhone 或 iPad 手寫心得，也可以在 Mac 上把那句話貼到桌面。","探索讀跡"],
    en:["Notes","PageKeepsakes","Keep the line","that stayed with you.","Import highlights from Kindle, Kobo or Readmoo. Jot down a thought on iPhone or iPad, or pin a favorite line to your Mac desktop.","Explore PageKeepsakes"],
    ja:["メモ","讀跡 · 読書ノート","心に残った一文を、","手元に残す。","Kindle、Kobo、Readmoo のハイライトを取り込み、iPhone や iPad で感想を手書きに。Mac ではお気に入りの一文をデスクトップに貼れます。","讀跡を見る"]
  },
  {
    id:"train", time:"22:00", project:"taiwan-last-train", home:true,
    "zh-Hant":["查末班車","台灣末班車地圖","這麼晚了，","還有車嗎？","拖動時間軸，看末班車經過後，哪些路段會暗下來。地圖使用表定時刻。","打開末班車地圖"],
    en:["Last train","Taiwan Last Train Atlas","How late","can I get home?","Move the timeline and watch each line go dark after its last train. Times are scheduled, not live.","Open the atlas"],
    ja:["終電を調べる","台湾終電マップ","こんな時間に、","まだ電車はある？","タイムラインを動かすと、終電が通過した区間が暗くなります。地図は時刻表どおりの時刻を使います。","終電マップを開く"]
  },
  {
    id:"books", time:"23:30", project:"shuhai",
    "zh-Hant":["找本書","書海城","睡前，","逛一座書城。","每棟建築都是一種故事。進入主塔，回答三個問題，替今晚找一本小說。","進入書海城"],
    en:["Books","Shuhai City","One last story","before bed.","Each building holds a genre. Visit the central tower and answer three questions to find a Chinese novel.","Enter Shuhai City"],
    ja:["本を探す","書海城","眠る前に、","本の街を歩く。","建物ごとに物語の種類が違います。中央の塔で三つの質問に答えると、今夜の一冊が見つかります。","書海城に入る"]
  }
];

const copy = {
  "zh-Hant": {
    tourTitle:"AI 與你的一天", tourDoc:"AI 與你的一天｜0x6.ai 七個互動場景",
    tourDesc:"跟著台灣的晨光到夜色，探索 0x6.ai 的七件作品，從 AI 早報、收據辨識、末班車地圖到書海城。",
    allWorks:"全部作品", chooseTime:"選擇時段", fullDay:"體驗完整的一天",
    galaxy:"白月光", game:"白洞彼岸",
    soundOff:"音樂關", soundOn:"音樂開", noAudio:"無法播放",
    prev:"← 上一幕", next:"下一幕 →", play:"播放", pause:"暫停", replay:"重播",
    progress:"播放進度"
  },
  en: {
    tourTitle:"A day with 0x6.ai", tourDoc:"A day with 0x6.ai | Seven interactive scenes",
    tourDesc:"Explore seven projects by an independent AI engineer in Taiwan, from a morning briefing to a city of books.",
    allWorks:"All works", chooseTime:"Choose a time", fullDay:"Explore the full day",
    galaxy:"GalaXy", game:"Beyond the White Hole",
    soundOff:"Sound off", soundOn:"Sound on", noAudio:"No audio",
    prev:"← Prev", next:"Next →", play:"Play", pause:"Pause", replay:"Replay",
    progress:"Story progress"
  },
  ja: {
    tourTitle:"0x6.ai と過ごす一日", tourDoc:"0x6.ai と過ごす一日｜7つのインタラクティブな場面",
    tourDesc:"台湾の朝から夜まで、AI の朝刊、レシート読み取り、終電マップ、書海城など 0x6.ai の7つの作品をたどります。",
    allWorks:"すべての作品", chooseTime:"時間帯を選ぶ", fullDay:"一日を通して見る",
    galaxy:"白月光", game:"ホワイトホールの向こう",
    soundOff:"音楽オフ", soundOn:"音楽オン", noAudio:"再生できません",
    prev:"← 前へ", next:"次へ →", play:"再生", pause:"一時停止", replay:"もう一度",
    progress:"再生の進行"
  }
};

const paths = lang => {
  const meta = localeOf(lang);
  return {home: meta.home, tour: meta.experience};
};
const esc = str => str.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
const arrow = '<span aria-hidden="true">↗</span>';
const newTab = 'target="_blank" rel="noopener"';
const brand = '<img src="/assets/portfolio/mark.svg" width="32" height="32" alt="">0x6.ai';

function languageLinks(lang, page) {
  return otherLocales(lang).map((code) => {
    const meta = localeOf(code);
    const href = page === "experience" ? meta.experience : meta.home;
    return `<a class="tour-language" href="${href}" lang="${meta.htmlLang}" hreflang="${meta.htmlLang}">${meta.switchLabel}</a>`;
  }).join("\n    ");
}

// Keep all three destinations in the initial HTML, including the localized
// deep links shared with the longer seven-scene tour.
const studioCopy = {
  "zh-Hant": {
    heading: ["我把日常，", "寫成了", "程式", "。"],
    bio: ["我做過六子棋 AI，也參與過 TAIDE。", "下班以後，做些自己想用的小工具。"],
    scenes: {
      morning: ["讀早報", "早上想看的，誰幫我整理？", "AI 辦公桌"],
      lunch: ["記午餐", "便當和洗衣精，怎麼分帳？", "小帳苗"],
      train: ["趕末班車", "這麼晚了，還有車回家嗎？", "台灣末班車地圖"],
    },
    toss: "丟毛線球",
  },
  en: {
    heading: ["I turn daily life", "into ", "code", "."],
    bio: ["I worked on Connect6 AI and TAIDE.", "After hours, I build little tools I want to use."],
    scenes: {
      morning: ["Briefing", "Who’s putting my morning read together?", "Field Desk"],
      lunch: ["Lunch", "Lunch and laundry on one receipt?", "Tallybud"],
      train: ["Last train", "Can I still catch a train home?", "Taiwan Last Train Atlas"],
    },
    toss: "Toss yarn",
  },
  ja: {
    heading: ["日々の暮らしを", "", "コード", "に。"],
    bio: ["六目並べの AI と TAIDE の開発に携わりました。", "仕事のあとは、自分のための道具づくり。"],
    scenes: {
      morning: ["朝刊", "朝読みたい記事、誰がまとめてくれる？", "AIデスク"],
      lunch: ["昼食", "お弁当と洗剤、家計簿でどう分ける？", "タリーバッド"],
      train: ["終電", "今からでも、終電に間に合う？", "台湾終電マップ"],
    },
    toss: "毛糸玉を投げる",
  },
};

function windowStudio(lang, entries, projectUrl) {
  const t = studioCopy[lang];
  const [line, before, focus, after] = t.heading;
  const current = "train";
  const chapters = entries.map(({id, time}) =>
    `<button type="button" class="chapter" data-scene="${id}" aria-pressed="${id === current}"><time>${time}</time> <span>${t.scenes[id][0]}</span></button>`
  ).join("\n          ");
  const moments = entries.map(s => {
    const [, question, work] = t.scenes[s.id];
    return `<article class="moment" data-key="${s.id}"${s.id === current ? "" : " inert"}>
            <a class="primary" data-project="${s.project}" href="${esc(projectUrl(s))}" ${newTab}>
              <h2>${question}&nbsp;${arrow}</h2><span>${work}</span>
            </a>
          </article>`;
  }).join("\n          ");
  return `<section class="day studio" data-current="${current}" aria-labelledby="day-title">
      <div class="studio-art" aria-hidden="true">
        <div class="studio-stars"></div>
        <div class="studio-sun"></div>
        <div class="studio-clouds"></div>
        <img class="sky studio-city" src="/assets/window/city.svg" alt="" width="1440" height="850" fetchpriority="high">
        <div class="studio-train"></div>
        <div class="studio-plane"></div>
        <div class="studio-shade"></div>
        <div class="studio-sill"></div>
        <span class="seat" data-seat="black"></span><span class="seat" data-seat="white"></span>
      </div>
      <div class="studio-yarn"><button type="button" aria-label="${t.toss}" title="${t.toss}" hidden></button></div>
      <div class="studio-copy">
        <h1 id="day-title"><span class="sr-only">0x6.ai · </span>${line}<br>${before}<span class="ink">${focus}</span>${after}</h1>
        <p class="studio-intro">${t.bio.join("<br>")}</p>
        <div class="timebar" role="group" aria-label="${copy[lang].chooseTime}">
          ${chapters}
        </div>
        <div class="moment-copy" aria-live="polite" aria-atomic="true">
          ${moments}
        </div>
        <noscript><nav>${entries.map(s => `<a href="${esc(projectUrl(s))}" ${newTab}>${t.scenes[s.id][2]}</a>`).join(" · ")}</nav></noscript>
      </div>
    </section>
    <div class="studio-notes shell">
      <a class="tour-link" href="${paths(lang).tour}"><span aria-hidden="true">▷</span> ${copy[lang].fullDay} <small>01:08</small></a>
      <a href="#works">${copy[lang].allWorks} ↓</a>
    </div>`;
}

function stage(lang, apps, tour) {
  const t = copy[lang];
  const entries = scenes.filter(s=>tour || s.home);
  const {home}=paths(lang);
  const getApp=id=>{
    const app=apps.find(a=>a.id===id && a.listed);
    if(!app) throw Error("Missing featured work: "+id);
    return app.localizedUrl?.[lang] || app.url;
  };
  const projectUrl = s => s.localizedUrl?.[lang] || s.url || getApp(s.project);
  if (!tour) return windowStudio(lang, entries, projectUrl);
  const sceneCopy=s=>pickCopy(s, lang);
  const slides=entries.map((s,i)=>{
    const [,name,first,second,desc,cta]=sceneCopy(s);
    const url = projectUrl(s);
    const extra=s.id==='books'?`<div class="day-exits">
        <a href="${getApp("x-galaxy")}" ${newTab}>${t.galaxy} ${arrow}</a>
        <a href="${getApp("game")}" ${newTab}>${t.game} ${arrow}</a></div>`:"";
    return `<article class="moment" data-key="${s.id}"${i?" inert":""}>
      <div class="scenery" aria-hidden="true">
        <picture>
          <source media="(max-width: 740px)" srcset="/assets/day/${s.id}-sm.webp">
          <img class="sky" src="/assets/day/${s.id}.webp" width="1680" height="900" alt="" ${i?'loading="lazy"':'fetchpriority="high"'}>
        </picture>
        ${foreground(s.id, lang)}
      </div>
      <div class="moment-copy">
        <div class="eyeline"><time>${s.time}</time>${name}</div>
        <h2><span>${first}</span> <span>${second}</span></h2>
        <p>${desc}</p>
        <div class="moment-actions">
          <a class="button primary" data-project="${s.project}" href="${esc(url)}" ${newTab}>${cta} ${arrow}</a>
          ${extra}
        </div>
      </div>
    </article>`;
  }).join("\n    ");
  const times=entries.map((s,i)=>`<button type="button" class="chapter" data-scene="${s.id}" aria-pressed="${!i}"><time>${s.time}</time><span>${sceneCopy(s)[0]}</span></button>`).join("\n      ");
  return `<section class="day" aria-labelledby="day-title" data-current="morning">
    <h1 id="day-title" class="sr-only">0x6.ai · ${t.tourTitle}</h1>
    <div class="screen">
    ${slides}
    <canvas class="filament" aria-hidden="true"></canvas>
    </div>
    <div class="timebar">
      <div class="chapters" role="group" aria-label="${t.chooseTime}">
      ${times}
      </div>
    </div>
    <p class="sr-only day-status" role="status"></p>
    <noscript><nav class="no-script">${entries.map(s=>`<a href="${getApp(s.project)}" ${newTab}>${sceneCopy(s)[1]}</a>`).join(" · ")}</nav></noscript>
  </section>`.replace(/^ +\n/gm, "");
}

export function homeDay(html,lang,apps) {
  const block=/<!-- day:start -->[\s\S]*?<!-- day:end -->/;
  if (!block.test(html)) throw Error("Missing day markers");
  return html.replace(block,()=>`<!-- day:start -->
    ${stage(lang,apps,false)}
    <!-- day:end -->`);
}

export function experience(lang,apps) {
  const meta = localeOf(lang);
  const t = copy[lang];
  const {home,tour}=paths(lang);
  const title=t.tourDoc;
  const desc=t.tourDesc;
  const button=(name,label,extra="")=>`<button type="button" class="${name}" ${extra}>${label}</button>`;
  return `<!DOCTYPE html>
<html lang="${meta.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="https://0x6.ai${tour}">
  <link rel="alternate" hreflang="zh-Hant" href="https://0x6.ai/experience/">
  <link rel="alternate" hreflang="en" href="https://0x6.ai/en/experience/">
  <link rel="alternate" hreflang="ja" href="https://0x6.ai/ja/experience/">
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
    <span class="tour-name">${t.tourTitle}</span>
    <a href="${home}#works">${t.allWorks}</a>
    ${languageLinks(lang, "experience")}
    ${button("sound", t.soundOff, 'aria-pressed="false"')}
  </header>
  <main>
    ${stage(lang,apps,true)}
    <div class="transport">
      ${button("previous", t.prev)}
      ${button("play", t.play, 'aria-pressed="false"')}
      <div class="track"><progress max="68" value="0" aria-label="${t.progress}"></progress><span class="clock">00:00 / 01:08</span></div>
      ${button("next", t.next)}
    </div>
  </main>
  <script src="/day.js?v=day1" defer></script>
</body>
</html>
`;
}
