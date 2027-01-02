const copy = {
  "zh-Hant": {
    title: "哪些 App 支援 Apple Watch？",
    watch: "在 Apple Watch 上",
    phone: "什麼時候需要 iPhone？",
    guide: "操作教學",
    pagekeepsakes: [
      "看最近的筆記、新增筆記或待辦。離線也能勾選完成。",
      "配對需 iOS 17 和 watchOS 10 以上。重新連線後，打開兩端的 App，到 iPhone 的已完成清單確認結果。"
    ],
    tallybud: [
      "查看支出、用預設項目快速記一筆，也能幫小苗澆水。",
      "先在 iPhone 設定最多 3 筆常用支出。離線記帳會暫存在手錶，直到 iPhone 確認入帳。"
    ],
    atc: [
      "在新北市查詢目前位置周邊 500 公尺內的當日道路施工。",
      "想查住家或公司附近的施工，先在 iPhone 設定地點。同步後就能在手錶切換。"
    ],
    "amex-web": [
      "看附近的刷卡優惠和適用條件，也能用語音向「優惠小幫手」提問。",
      "在配對的 iPhone 選好卡別，手錶就會同步。語音提問時，iPhone 需登入 App 並與手錶保持連線。"
    ]
  },
  en: {
    title: "Which apps work on Apple Watch?",
    watch: "On Apple Watch",
    phone: "When do I need my iPhone?",
    guide: "How to use it",
    pagekeepsakes: [
      "Read recent notes, add a note or task, and check off tasks even when offline.",
      "Pairing requires iOS 17 and watchOS 10 or later. After reconnecting, open both apps and check the completed tasks on your iPhone."
    ],
    tallybud: [
      "Check spending, log a preset expense or water your seedling.",
      "Set up to 3 expense presets on your iPhone. Offline entries stay on the watch until your iPhone confirms they’re saved."
    ],
    atc: [
      "In New Taipei City, check today’s roadworks within 500 metres of your current location.",
      "To check near home or work, save those places on your iPhone first. Once they sync, you can switch locations on the watch."
    ],
    "amex-web": [
      "Browse nearby card offers, check the terms or dictate a question to the offer assistant.",
      "Select a card on the paired iPhone to sync it. For voice questions, stay signed in to the iPhone app and keep the watch connected to your phone."
    ]
  },
  ja: {
    title: "Apple Watch で使えるアプリは？",
    watch: "Apple Watch でできること",
    phone: "iPhone が必要なとき",
    guide: "使い方",
    pagekeepsakes: [
      "最近のメモを読んだり、メモやタスクを追加したりできます。オフラインでもタスクを完了にできます。",
      "ペアリングには iOS 17 以降と watchOS 10 以降が必要です。再接続後は両方のアプリを開き、iPhone の完了済み一覧で確認します。"
    ],
    tallybud: [
      "支出の確認、よく使う支出の記録、苗への水やりができます。",
      "よく使う支出は iPhone で最大 3 件まで設定できます。オフラインの記録は iPhone での保存が確認できるまで時計に残ります。"
    ],
    atc: [
      "台湾の新北市で、現在地から半径 500 メートル以内の当日の道路工事を確認できます。",
      "自宅や職場の周辺を調べるには、先に iPhone で場所を登録します。同期後は時計で場所を切り替えられます。"
    ],
    "amex-web": [
      "近くのカード優待や利用条件を調べたり、「優待ナビ」に音声で質問したりできます。",
      "ペアリングした iPhone でカードを選ぶと時計に同期されます。音声で質問するには、iPhone アプリへのログインと時計との接続が必要です。"
    ]
  }
};

const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

export function watchGuide(apps, lang) {
  const t = copy[lang];
  const names = [];
  const rows = ["pagekeepsakes", "tallybud", "atc", "amex-web"].map(id => {
    const app = apps.find(a => a.id === id);
    if (!app?.tags[lang].includes("Apple Watch")) throw Error("Missing Apple Watch app: " + id);
    const name = id === "amex-web" ? (lang === "en" ? "MeiYun" : "美運優惠") : app.name[lang];
    names.push(name);
    const [watch, phone] = t[id];
    const region = lang === "ja" && id === "amex-web" ? "jp" : "tw";
    const store = app.extra.find(e => e.url.startsWith(`https://apps.apple.com/${region}/app/`));
    const guide = { pagekeepsakes: "guide#watch", tallybud: "guide#apple-watch" }[id];
    const url = guide ? new URL(guide, app.localizedUrl?.[lang] || app.url).href : store.url;
    return `<tr data-watch-app="${id}">
              <th scope="row"><a href="${escape(url)}" target="_blank" rel="noopener">${escape(name)}<span>${guide ? t.guide : store.label[lang]} ↗</span></a></th>
              <td><b aria-hidden="true">Apple Watch</b>${watch}</td>
              <td><b aria-hidden="true">iPhone</b>${phone}</td>
            </tr>`;
  });
  return `<details id="apple-watch" class="watch-guide">
        <summary>
          <svg aria-hidden="true" width="28" height="36" viewBox="0 0 28 36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="7" width="21" height="22" rx="6"></rect>
            <path d="M7 7l1-5h11l1 5M7 29l1 5h11l1-5M26.5 13v4M13.5 12v6l4 2"></path>
          </svg>
          <strong id="watch-title">${t.title}</strong>
          <span>${escape(names.join(lang === "en" ? ", " : "、"))}</span>
        </summary>
        <table aria-labelledby="watch-title">
          <thead><tr><th scope="col">App</th><th scope="col">${t.watch}</th><th scope="col">${t.phone}</th></tr></thead>
          <tbody>
            ${rows.join("\n            ")}
          </tbody>
        </table>
      </details>`;
}
