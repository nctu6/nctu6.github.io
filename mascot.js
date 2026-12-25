(() => {
const API = "https://mascot.0x6.ai";
const SLEEP_KEY = "0x6-mascot-sleep";
const HELLO_KEY = "0x6-mascot-hello";
const CHAT_KEY = "0x6-mascot-chat";
const COPY = {
"zh-Hant": {
black: "黑貓", white: "白貓", newsHint: "點我看最新 X AI 熱門新聞", chatHint: "問我 0x6.ai 作品的事！",
sleep: "讓貓咪休息", wake: "叫醒貓咪", newsTitle: "X AI 熱門新聞", chatTitle: "問問白貓",
close: "關閉", openPost: "在 X 查看原文", loading: "載入中…", newsFail: "暫時無法取得新聞。",
likes: "喜歡", reposts: "轉發", send: "送出", placeholder: "問一件 0x6.ai 的事…",
quota: "今日剩餘 {n} / {limit} 次", quotaOut: "今天的提問次數用完了，明天再來找我吧。",
chatFail: "暫時無法回覆，請稍後再試。", tooLong: "請縮短到 200 字以內。",
qGame: "推薦一個好玩的遊戲或工具", qBlog: "AI 實作筆記", qLine: "LINE 貼圖", qMail: "聯絡開發者",
aGame: "可以先試試「{name}」：{summary} {url}", aBlog: "AI 實作筆記：https://blog.0x6.ai/",
aLine: "LINE 貼圖：{url}", aMail: "聯絡：support@0x6.ai",
},
en: {
black: "Black cat", white: "White cat", newsHint: "Tap for top X AI news", chatHint: "Ask me about 0x6.ai!",
sleep: "Let the cats rest", wake: "Wake the cats", newsTitle: "Top X AI news", chatTitle: "Ask the white cat",
close: "Close", openPost: "Open original post", loading: "Loading…", newsFail: "News is unavailable right now.",
likes: "likes", reposts: "reposts", send: "Send", placeholder: "Ask about 0x6.ai…",
quota: "{n} / {limit} questions left today", quotaOut: "That's all for today's questions. Come back tomorrow.",
chatFail: "I can't reply right now. Please try again later.", tooLong: "Please keep it under 200 characters.",
qGame: "Recommend a fun game or tool", qBlog: "Hands-on AI notes", qLine: "LINE stickers", qMail: "Contact the developer",
aGame: "Try “{name}”: {summary} {url}", aBlog: "Hands-on AI Notes: https://blog.0x6.ai/",
aLine: "LINE stickers: {url}", aMail: "Email: support@0x6.ai",
},
ja: {
black: "黒猫", white: "白猫", newsHint: "最新のX AI人気ニュース", chatHint: "0x6.aiの作品を聞いてね！",
sleep: "猫を休ませる", wake: "猫を起こす", newsTitle: "XのAI人気ニュース", chatTitle: "白猫に聞く",
close: "閉じる", openPost: "元の投稿を開く", loading: "読み込み中…", newsFail: "ニュースを取得できません。",
likes: "いいね", reposts: "リポスト", send: "送信", placeholder: "0x6.aiについて聞く…",
quota: "本日の残り {n} / {limit} 回", quotaOut: "本日の質問回数を使い切りました。また明日どうぞ。",
chatFail: "いま返事ができません。しばらくしてからどうぞ。", tooLong: "200文字以内にしてください。",
qGame: "楽しいゲームやツールを勧めて", qBlog: "AI実践ノート", qLine: "LINEスタンプ", qMail: "開発者に連絡",
aGame: "「{name}」をどうぞ：{summary} {url}", aBlog: "AI実践ノート：https://blog.0x6.ai/",
aLine: "LINEスタンプ：{url}", aMail: "メール：support@0x6.ai",
},
};
const SVG = `<svg viewBox="0 0 64 56" aria-hidden="true"><path class="fur tail" d="M46 34c9 2 14-5 12-12-.4-3-3.4-3.6-5-1.4 1.8 4.4-.6 8.2-7.2 9.2"/><ellipse class="fur" cx="32" cy="38" rx="16" ry="11.5"/><circle class="fur" cx="32" cy="21.5" r="13.5"/><path class="fur" d="M20.2 13.2 17.4 2.6 28.2 12.2Z"/><path class="fur" d="M43.8 13.2 46.6 2.6 35.8 12.2Z"/><path class="inner" d="M21.4 12.4 19.8 6.2 26.4 12Z"/><path class="inner" d="M42.6 12.4 44.2 6.2 37.6 12Z"/><g class="eye-open"><ellipse class="eye" cx="26.6" cy="21.6" rx="2.3" ry="3"/><ellipse class="eye" cx="37.4" cy="21.6" rx="2.3" ry="3"/><circle class="shine" cx="27.3" cy="20.6" r=".7"/><circle class="shine" cx="38.1" cy="20.6" r=".7"/></g><g class="eye-shut" fill="none" stroke-linecap="round" stroke-width="1.6"><path d="M24.2 22c1.6 1.5 3.4 1.5 5 0"/><path d="M34.8 22c1.6 1.5 3.4 1.5 5 0"/></g><path class="nose" d="M32 25.8 30.5 27.4h3Z"/><path class="mouth" fill="none" stroke-linecap="round" stroke-width="1.3" d="M32 27.5v1.5m0 0c-1.5 1.3-3.2.6-3.5-.3m3.5.3c1.5 1.3 3.2.6 3.5-.3"/><path class="mouth-happy" fill="none" stroke-linecap="round" stroke-width="1.4" d="M28.4 28.4c1.5 2.3 5.7 2.3 7.2 0"/><ellipse class="blush" cx="23.2" cy="25.6" rx="2.1" ry="1.1"/><ellipse class="blush" cx="40.8" cy="25.6" rx="2.1" ry="1.1"/><ellipse class="fur mascot-leg" cx="24.2" cy="48.2" rx="4.1" ry="2.3"/><ellipse class="fur mascot-leg b" cx="39.8" cy="48.2" rx="4.1" ry="2.3"/><text class="zzz" x="45" y="12" font-size="9">z</text></svg>`;

const lang = () => {
const code = (window.I18n && I18n.lang) || document.body.dataset.fixedLang || document.documentElement.lang || "zh-Hant";
return COPY[code] ? code : String(code).startsWith("zh") ? "zh-Hant" : String(code).startsWith("ja") ? "ja" : "en";
};
const t = (key) => COPY[lang()][key];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 639px)");
const coarse = matchMedia("(pointer: coarse)");
const docked = () => motion.matches || narrow.matches || coarse.matches;
const store = (kind, key, value) => {
try { return value === undefined ? kind.getItem(key) : kind.setItem(key, value); } catch {}
};
const pick = (obj) => (!obj || typeof obj !== "object") ? (obj || "") : (obj[lang()] || obj.en || obj["zh-Hant"] || "");
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function start() {
if (document.querySelector(".mascot-root")) return;
const root = document.createElement("div");
root.className = "mascot-root";
root.innerHTML = `<div class="mascot-strip">
<button class="mascot-toggle" type="button"></button>
<button class="mascot-cat black" type="button" data-cat="black" data-state="sit"><span class="mascot-bubble"></span><span class="mascot-heart" aria-hidden="true">♥</span><span class="mascot-art"></span></button>
<button class="mascot-cat white" type="button" data-cat="white" data-state="sit"><span class="mascot-bubble"></span><span class="mascot-heart" aria-hidden="true">♥</span><span class="mascot-art"></span></button>
</div>
<section class="mascot-panel" data-panel="news" hidden><header><h2></h2><button class="mascot-close" type="button">×</button></header><div class="mascot-body"></div></section>
<section class="mascot-panel" data-panel="chat" hidden><header><h2></h2><button class="mascot-close" type="button">×</button></header><div class="mascot-body"><div class="mascot-quick"></div><div class="mascot-log"></div></div><p class="mascot-quota" hidden></p><form class="mascot-form"><input maxlength="200" autocomplete="off"><button class="mascot-send" type="submit"></button></form></section>`;
document.body.appendChild(root);
root.querySelectorAll(".mascot-art").forEach((el) => { el.innerHTML = SVG; });

const cats = { black: root.querySelector('[data-cat="black"]'), white: root.querySelector('[data-cat="white"]') };
const toggle = root.querySelector(".mascot-toggle");
const newsPanel = root.querySelector('[data-panel="news"]');
const chatPanel = root.querySelector('[data-panel="chat"]');
const state = {
black: { x: 72, face: 1, mode: "sit" }, white: { x: 280, face: -1, mode: "sit" },
asleep: store(localStorage, SLEEP_KEY) === "1", paused: document.hidden, busy: false,
timer: 0, fadeTimer: 0, clickTimer: 0, quota: null,
};

const paint = (id) => {
const cat = cats[id], s = state[id];
cat.style.setProperty("--x", s.x + "px");
cat.style.setProperty("--face", String(s.face));
cat.dataset.state = s.mode;
};
const dock = () => {
const w = innerWidth, size = docked() && (narrow.matches || coarse.matches) ? 44 : 64;
state.white.x = Math.max(12, w - size - 12);
state.black.x = Math.max(12, w - size * 2 - 20);
state.black.face = state.white.face = 1;
state.black.mode = state.white.mode = "sit";
paint("black"); paint("white");
};
const applyCopy = () => {
cats.black.setAttribute("aria-label", t("black") + " · " + t("newsHint"));
cats.white.setAttribute("aria-label", t("white") + " · " + t("chatHint"));
cats.black.querySelector(".mascot-bubble").textContent = t("newsHint");
cats.white.querySelector(".mascot-bubble").textContent = t("chatHint");
toggle.setAttribute("aria-label", state.asleep ? t("wake") : t("sleep"));
toggle.textContent = state.asleep ? "☀" : "☾";
newsPanel.querySelector("h2").textContent = t("newsTitle");
chatPanel.querySelector("h2").textContent = t("chatTitle");
newsPanel.querySelector(".mascot-close").setAttribute("aria-label", t("close"));
chatPanel.querySelector(".mascot-close").setAttribute("aria-label", t("close"));
chatPanel.querySelector("input").placeholder = t("placeholder");
chatPanel.querySelector(".mascot-send").textContent = t("send");
chatPanel.querySelector(".mascot-quick").replaceChildren(...["qGame", "qBlog", "qLine", "qMail"].map((key, i) => {
const btn = document.createElement("button");
btn.type = "button"; btn.dataset.quick = String(i); btn.textContent = t(key);
return btn;
}));
};
const closePanels = () => { newsPanel.hidden = true; chatPanel.hidden = true; };
const hideBubbles = () => {
cats.black.querySelector(".mascot-bubble").classList.remove("is-on");
cats.white.querySelector(".mascot-bubble").classList.remove("is-on");
};
const showBubbles = () => {
if (state.asleep || store(sessionStorage, HELLO_KEY) === "1") return;
cats.black.querySelector(".mascot-bubble").classList.add("is-on");
cats.white.querySelector(".mascot-bubble").classList.add("is-on");
store(sessionStorage, HELLO_KEY, "1");
clearTimeout(state.fadeTimer);
state.fadeTimer = setTimeout(() => { hideBubbles(); schedule(); }, 6000);
};
const heart = (id) => {
const cat = cats[id];
cat.classList.remove("is-heart");
cat.offsetWidth;
cat.classList.add("is-heart");
if (!docked()) { state[id].mode = "happy"; paint(id); }
};
const setSleep = (asleep) => {
state.asleep = asleep;
store(localStorage, SLEEP_KEY, asleep ? "1" : "0");
cats.black.hidden = cats.white.hidden = asleep;
if (asleep) closePanels();
applyCopy();
if (!asleep) schedule();
};
const history = () => { try { return JSON.parse(store(sessionStorage, CHAT_KEY) || "[]"); } catch { return []; } };
const renderLog = () => {
chatPanel.querySelector(".mascot-log").replaceChildren(...history().map((turn) => {
const el = document.createElement("div");
el.className = "mascot-msg " + turn.role;
el.textContent = turn.content;
return el;
}));
};
const setQuota = (quota) => {
state.quota = quota || state.quota;
const el = chatPanel.querySelector(".mascot-quota");
if (!state.quota) { el.hidden = true; return; }
el.hidden = false;
el.textContent = t("quota").replace("{n}", String(state.quota.remaining)).replace("{limit}", String(state.quota.limit));
};
const addTurn = (role, content) => {
const items = history();
items.push({ role, content });
store(sessionStorage, CHAT_KEY, JSON.stringify(items.slice(-4)));
renderLog();
};
const catalog = () => {
const node = document.getElementById("portfolio-snapshot");
if (!node) return null;
try { return JSON.parse(node.textContent); } catch { return null; }
};
const appUrl = (app) => {
if (!app) return "https://0x6.ai/";
if (app.url === "{LINE}") return "https://store.line.me/stickershop/author/5344394/" + (lang() === "zh-Hant" ? "zh-Hant" : "en");
return (app.localizedUrl && (app.localizedUrl[lang()] || app.localizedUrl.en)) || app.url;
};
const localAnswer = (index) => {
const data = catalog();
const apps = (data && data.catalog && data.catalog.apps) || [];
if (index === 0) {
const fun = apps.find((a) => a.id === "game") || apps.find((a) => a.category === "game") || apps[0];
return t("aGame").replace("{name}", pick(fun && fun.name) || "0x6.ai").replace("{summary}", pick(fun && fun.summary) || "").replace("{url}", appUrl(fun));
}
if (index === 1) return t("aBlog");
if (index === 2) {
const sticker = data && data.stickers && data.stickers[0];
return t("aLine").replace("{url}", (sticker && sticker.href) || ("https://store.line.me/stickershop/author/5344394/" + (lang() === "zh-Hant" ? "zh-Hant" : "en")));
}
return t("aMail");
};
const openNews = async () => {
closePanels();
newsPanel.hidden = false;
const body = newsPanel.querySelector(".mascot-body");
body.textContent = t("loading");
try {
const res = await fetch("https://mascot.0x6.ai/api/ai-news?lang=" + encodeURIComponent(lang()));
const data = await res.json();
if (!data.ok || !data.post) throw new Error("news");
const p = data.post;
const when = p.created_at ? new Date(p.created_at).toLocaleString(lang() === "zh-Hant" ? "zh-TW" : lang()) : "";
body.replaceChildren();
const summary = document.createElement("p");
summary.textContent = p.summary || p.text || "";
const meta = document.createElement("div");
meta.className = "mascot-meta";
meta.innerHTML = `<span>@${escapeHtml(p.username || "")}</span><span class="mascot-badge">♥ ${p.like_count ?? 0} ${t("likes")} · ↻ ${p.retweet_count ?? 0} ${t("reposts")}</span><span>${escapeHtml(when)}</span>`;
const link = document.createElement("a");
link.href = p.url || "#"; link.target = "_blank"; link.rel = "noopener"; link.textContent = t("openPost");
body.append(summary, meta, link);
} catch { body.textContent = t("newsFail"); }
};
const openChat = () => {
closePanels();
chatPanel.hidden = false;
renderLog();
setQuota(state.quota);
chatPanel.querySelector("input").focus();
};
const sendChat = async (text) => {
const message = text.trim().slice(0, 200);
if (!message) return;
addTurn("user", message);
chatPanel.querySelector("input").value = "";
try {
const res = await fetch("https://mascot.0x6.ai/api/chat", {
method: "POST", credentials: "include",
headers: { "content-type": "application/json" },
body: JSON.stringify({ message, lang: lang(), history: history().slice(0, -1).slice(-4) }),
});
const data = await res.json();
if (data.quota) setQuota(data.quota);
if (res.status === 429 || data.error === "quota_exceeded") { addTurn("assistant", t("quotaOut")); return; }
if (!data.ok) throw new Error("chat");
addTurn("assistant", data.reply || "");
} catch { addTurn("assistant", t("chatFail")); }
};
const wander = (id) => {
const max = Math.max(16, innerWidth - 80);
const next = 16 + Math.random() * (max - 16);
const roll = Math.random();
state[id].face = next >= state[id].x ? 1 : -1;
if (roll < 0.45) { state[id].mode = "walk"; state[id].x = next; }
else state[id].mode = roll < 0.75 ? "sit" : "nap";
paint(id);
};
const interact = () => {
if (Math.abs(state.black.x - state.white.x) >= 90 || Math.random() > 0.35) return;
const kind = Math.floor(Math.random() * 3);
state.busy = true;
const left = state.black.x <= state.white.x ? "black" : "white";
const right = left === "black" ? "white" : "black";
state[left].face = 1; state[right].face = -1;
if (kind === 0) {
state.black.mode = state.white.mode = "happy";
paint("black"); paint("white"); heart("black"); heart("white");
} else if (kind === 1) {
const dest = Math.max(16, Math.min(innerWidth - 80, state[left].x + 120));
state.black.mode = state.white.mode = "walk";
state.black.face = state.white.face = 1;
state.black.x = dest; state.white.x = dest + 70;
paint("black"); paint("white");
} else {
state.white.x = state.black.x + 58;
state.black.mode = state.white.mode = "nap";
paint("black"); paint("white");
}
setTimeout(() => { state.busy = false; }, 2800);
};
const tick = () => {
if (state.paused || state.asleep || docked() || state.busy) return;
wander("black"); wander("white"); interact();
};
const schedule = () => {
clearTimeout(state.timer);
state.timer = 0;
if (state.paused || state.asleep) return;
if (docked()) { dock(); root.classList.add("is-dock"); return; }
root.classList.remove("is-dock");
if (cats.black.querySelector(".mascot-bubble").classList.contains("is-on")) return;
state.timer = setTimeout(() => { tick(); schedule(); }, 4000 + Math.random() * 4000);
};
const pause = (on) => {
state.paused = on;
root.classList.toggle("is-paused", on);
if (on) { clearTimeout(state.timer); state.timer = 0; }
else schedule();
};

root.addEventListener("click", (event) => {
if (event.target.closest(".mascot-toggle")) { setSleep(!state.asleep); return; }
if (event.target.closest(".mascot-close")) { closePanels(); return; }
const quick = event.target.closest("[data-quick]");
if (quick) { addTurn("assistant", localAnswer(Number(quick.dataset.quick))); return; }
const cat = event.target.closest(".mascot-cat");
if (!cat) return;
hideBubbles();
clearTimeout(state.clickTimer);
state.clickTimer = setTimeout(() => { cat.dataset.cat === "black" ? openNews() : openChat(); }, 220);
});
root.addEventListener("dblclick", (event) => {
const cat = event.target.closest(".mascot-cat");
if (!cat) return;
clearTimeout(state.clickTimer);
heart(cat.dataset.cat);
});
for (const id of ["black", "white"]) {
cats[id].addEventListener("pointerenter", () => cats[id].querySelector(".mascot-bubble").classList.add("is-on"));
cats[id].addEventListener("pointerleave", () => {
if (store(sessionStorage, HELLO_KEY) === "1") cats[id].querySelector(".mascot-bubble").classList.remove("is-on");
});
}
chatPanel.querySelector("form").addEventListener("submit", (event) => {
event.preventDefault();
const value = chatPanel.querySelector("input").value;
if (value.length > 200) { addTurn("assistant", t("tooLong")); return; }
sendChat(value);
});
document.addEventListener("visibilitychange", () => pause(document.hidden));
addEventListener("resize", schedule);
narrow.addEventListener("change", schedule);
coarse.addEventListener("change", schedule);
motion.addEventListener("change", schedule);
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closePanels(); });
if (window.I18n) I18n.onApply(applyCopy);

applyCopy();
setSleep(state.asleep);
if (docked()) dock();
else { paint("black"); paint("white"); }
schedule();
if (state.paused) pause(true);
setTimeout(showBubbles, 1200);
}

const boot = () => {
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1));
idle(() => {
if (document.querySelector('link[href^="/mascot.css"]')) { start(); return; }
const css = document.createElement("link");
css.rel = "stylesheet";
css.href = "/mascot.css?v=mascot1";
css.onload = start;
css.onerror = start;
document.head.appendChild(css);
}, { timeout: 2000 });
};
if (document.readyState === "complete") boot();
else addEventListener("load", boot, { once: true });
})();
