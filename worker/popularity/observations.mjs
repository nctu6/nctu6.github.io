// These are dated measurements, never live availability, access or pricing claims.
// Keep the notes next to the control or example used to reproduce them.
const shorts = [
  ["三支範例都是五段字幕，為什麼片長不同？",
   "我們逐格讀取上方三支公開 MP4，並對照各自的 SRT 字幕。三支都是 1080 × 1920、每秒 30 格。列車和咖啡各 629 格（20.97 秒），機器人 680 格（22.67 秒），多了 1.70 秒。",
   "試著拖到最後一句。列車在 16.77 秒換字幕，咖啡在 15.43 秒就換了。兩支片長相同，咖啡的結尾卻多留了 1.34 秒。寫分鏡時，先朗讀最長的一句，再決定畫面要停多久。"],
  ["Five captions each. Why do the samples run for different lengths?",
   "We counted frames in the three public MP4s and checked their SRT files. All three are 1080 × 1920 at 30 fps. The train and coffee clips each run for 629 frames (20.97 s). The robot runs for 680 (22.67 s), an extra 1.70 s.",
   "Scrub to the last caption. It starts at 16.77 s on the train and 15.43 s in the coffee clip. The clips end together, giving the coffee line 1.34 s more. Read your longest line aloud before timing that shot."],
  ["字幕はどれも5つ。動画の長さが違うのはなぜ？",
   "公開中のMP4をフレーム単位で数え、SRT字幕と照合しました。全て1080 × 1920、毎秒30フレームです。列車とコーヒーは各629フレーム（20.97秒）、ロボットは680フレーム（22.67秒）で、1.70秒長くなりました。",
   "最後の字幕までシークすると、列車は16.77秒、コーヒーは15.43秒で切り替わります。全体の長さは同じでも、コーヒーの最後の一文は1.34秒長く読めます。絵コンテでは長いセリフを声に出してから尺を決めてみてください。"]
];

const mountain = [
  ["同一分鐘的霧島山，兩支鏡頭的雪況相同嗎？",
   "日本時間 2026-12-30 13:48，CAMai 讀取的兩張日本氣象廳影像，AI 都判為山頂清晰。韓國岳的畫面判為積雪覆蓋，蝦野高原卻只有局部積雪。兩張照片拍到的地面範圍不同。",
   "在下方找兩張霧島山影像，先核對拍攝時間，再比較山稜線與前景。若只看「山頂清晰」，就會漏掉前景的差異。這是當時的影像判讀，無法推算現在的雪深或路況。"],
  ["Two views of Kirishima in the same minute. Did the snow match?",
   "At 13:48 JST on 2026-12-30, CAMai marked the summit clear in both JMA frames. It classified the ground at Mt. Karakuni as snow-covered and the Ebino Plateau view as patchy. The cameras frame different areas of ground.",
   "Find the two Kirishima views below. Match the capture times, then compare the ridge and foreground separately. A clear summit alone misses the difference. These image labels cannot establish present snow depth or road conditions."],
  ["同じ時刻の霧島山。2台のカメラで雪の見え方は同じ？",
   "2026年12月30日13時48分（日本時間）の気象庁の画像を比較しました。CAMaiのAIはどちらも山頂がはっきり見えると判定しましたが、韓国岳は雪に覆われ、えびの高原は一部に雪が残る判定でした。写っている地面の範囲が違います。",
   "下の霧島山の2枚で撮影時刻を合わせ、稜線と手前の地面を分けて見比べてください。山頂の見え方だけではこの差を見落とします。当時の画像から現在の積雪量や道路状況は判断できません。"]
];

const lounges = [
  ["實測桃園機場查詢，為什麼輸入 TPE 多一筆？",
   "在本機用台灣簽帳白金卡篩選、關閉距離限制，在 2026-12-21 版資料上用網站的搜尋程式比對。「桃園」找到 5 筆，TPE 找到 6 筆。逐筆看機場代碼，兩次都有相同的 5 筆桃園結果。多出的 1 筆是法國蒙彼利埃（MPL），英文 Mon<strong>tpe</strong>llier 也包含這三個字母。",
   "先看結果第二行是否為 TPE，再對航廈。這批資料中，環亞的蘭香軒在第一航廈，山雲軒在第二航廈。這次只測試搜尋，沒有現場刷卡或入場。出發前請用下方官方連結核對資格和費用。"],
  ["Why did a TPE search return one extra lounge?",
   "We ran the site’s search locally on the 2026-12-21 dataset with the Taiwan Platinum Card filter and no distance limit. 桃園 returned five results and TPE returned six. Five matched the same Taoyuan entries. The extra one was in Mon<strong>tpe</strong>llier, France (MPL), whose name also contains those letters.",
   "Check for TPE on the second line, then check the terminal. In this snapshot, Plaza Premium’s The Blossom was in Terminal 1 and The Crest in Terminal 2. We tested search only. Check the official links below for admission and fees."],
  ["桃園空港を TPE で検索すると1件多い理由",
   "台湾発行のプラチナ・カードを選び、距離制限なしでローカルの2026年12月21日版のデータを検索しました。「桃園」は5件、TPE は6件。桃園の5件は同じで、残りの1件は英語名に同じ3文字を含むフランスの Mon<strong>tpe</strong>llier（MPL）でした。",
   "結果の2行目が TPE かを確かめ、ターミナルを確認してください。このデータでは The Blossom は第1、The Crest は第2です。検証したのは検索のみです。入室条件と料金は下記の公式サイトでご確認ください。"]
];

function note([title, finding, method], lang, style) {
  return `<details class="field-check ${style}" lang="${lang}"><summary>${title}</summary><p><time datetime="2026-12-30">2026-12-30</time> · ${finding}</p><p>${method}</p></details>`;
}

// These two apps change the document language on the client. CAMai uses
// separate server-rendered locales and disallows inline styles.
export const noteStyle = `.field-check{display:none;font-size:.94rem;line-height:1.65;margin-block:1rem;overflow-wrap:anywhere}
html:lang(zh) .field-check:lang(zh),html:lang(en) .field-check:lang(en),html:lang(ja) .field-check:lang(ja){display:block}
.field-check summary{cursor:pointer;font-weight:650}.field-check p{margin:.65em 0 0}
.compose .field-check{border-top:1px solid currentColor;padding-top:.8rem}`;
function localized(notes, style) {
  return notes.map((entry,i) => note(entry,["zh-Hant","en","ja"][i],style)).join("");
}

export function observations(host, path, html, lang) {
  if (html.includes('id="field-checks"')) return html;
  let marker, content, style;
  if (host === "pixshort.mov" && path === "/" && html.includes('id="demo"')) {
    marker = /(<p class="terms">[^]*?<\/p>)(\s*<\/section>\s*<section class="showcase")/;
    style = '<link rel="stylesheet" href="/field-checks-v1.css">';
    content = localized(shorts, "timing");
  } else if (host === "offer.cards" && path === "/assets/info/guide.html") {
    marker = /(<\/ol>)(\s*<div class="info-card">\s*<h3 data-i18n="info.loungeExample")/;
    style = "<style>" + noteStyle + "</style>";
    content = localized(lounges, "info-card");
  } else if (host === "camai.cc" && path === "/mountains") {
    marker = /(<p id="mountainIntro"[^>]*>[^]*?<\/p>)()/;
    const index = lang.startsWith("en") ? 1 : lang.startsWith("ja") ? 2 : 0;
    content = note(mountain[index], ["zh-Hant","en","ja"][index], "explore");
  }
  if (!marker || !marker.test(html)) return html;
  if (style) html = html.replace(/<\/head>/i, () => style+"</head>");
  return html.replace(marker, (_,before,after) => before + '<div id="field-checks">'+content+'</div>' + after);
}
