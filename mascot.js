(() => {
  const SLEEP_KEY = "0x6-mascot-sleep";
  const HELLO_KEY = "0x6-mascot-hello";
  const CHAT_KEY = "0x6-mascot-chat";
  const POSES = ["idle", "walk1", "walk2", "walk3", "jump", "happy", "sleep", "play", "purr", "blep"];
  const GAIT = ["walk1", "walk2", "walk3", "walk2"];
  const PETS = [
    { pose: "purr", icons: ["♥", "♪"] },
    { pose: "happy", icons: ["✨", "♥"] },
    { pose: "play", icons: ["🐾", "！"] },
    { pose: "blep", icons: ["♡", "？"] },
  ];
  const ACTS = ["stroll", "pounce", "nap", "meetup", "chase", "blep", "perch", "firefly"];
  const LEDGES = ".popular-card, .works-grid:not(.is-list) .work-tile, .timebar, .moment-copy, .contact-panel, .maker";
  const I18N = {
    "zh-Hant": {
      black: "黑貓", white: "白貓", newsHint: "點我看最新 X AI 熱門新聞", chatHint: "問我 0x6.ai 作品的事！",
      sleep: "讓貓咪休息", wake: "叫醒貓咪", garden: "後花園", newsTitle: "X AI 熱門新聞", chatTitle: "問問白貓",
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
      sleep: "Let the cats rest", wake: "Wake the cats", garden: "Garden", newsTitle: "Top X AI news", chatTitle: "Ask the white cat",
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
      sleep: "猫を休ませる", wake: "猫を起こす", garden: "お庭", newsTitle: "XのAI人気ニュース", chatTitle: "白猫に聞く",
      close: "閉じる", openPost: "元の投稿を開く", loading: "読み込み中…", newsFail: "ニュースを取得できません。",
      likes: "いいね", reposts: "リポスト", send: "送信", placeholder: "0x6.aiについて聞く…",
      quota: "本日の残り {n} / {limit} 回", quotaOut: "本日の質問回数を使い切りました。また明日どうぞ。",
      chatFail: "いま返事ができません。しばらくしてからどうぞ。", tooLong: "200文字以内にしてください。",
      qGame: "楽しいゲームやツールを勧めて", qBlog: "AI実践ノート", qLine: "LINEスタンプ", qMail: "開発者に連絡",
      aGame: "「{name}」をどうぞ：{summary} {url}", aBlog: "AI実践ノート：https://blog.0x6.ai/",
      aLine: "LINEスタンプ：{url}", aMail: "メール：support@0x6.ai",
    },
  };

  const catMarkup = (id) =>
    `<button class="mascot-cat ${id}" type="button" data-cat="${id}" data-pose="idle"><span class="mascot-bubble"></span><span class="mascot-heart" aria-hidden="true">♥</span><span class="mascot-mood" aria-hidden="true"></span><span class="mascot-art">${POSES.map((pose) => `<img class="mascot-sprite" data-pose="${pose}" src="/assets/mascot/${id}-${pose}.webp" alt="" width="192" height="192" decoding="async" draggable="false">`).join("")}</span></button>`;

  const lang = () => {
    const value = (window.I18n && I18n.lang) || document.body.dataset.fixedLang || document.documentElement.lang || "zh-Hant";
    return I18N[value] ? value : String(value).startsWith("zh") ? "zh-Hant" : String(value).startsWith("ja") ? "ja" : "en";
  };
  const t = (key) => I18N[lang()][key];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 639px)");
  const coarse = matchMedia("(pointer: coarse)");
  const hoverable = matchMedia("(hover: hover)");
  const store = (storage, key, value) => {
    try { return value === undefined ? storage.getItem(key) : storage.setItem(key, value); } catch {}
  };
  const loc = (value) => (value && typeof value === "object" ? value[lang()] || value.en || value["zh-Hant"] || "" : value || "");
  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const other = (id) => (id === "black" ? "white" : "black");

  function boot() {
    if (document.querySelector(".mascot-root")) return;
    const root = document.createElement("div");
    root.className = "mascot-root";
    root.innerHTML = `<div class="mascot-stage">
<div class="mascot-ambience" aria-hidden="true"><span class="mascot-tuft left"><i></i><i></i><i></i><i></i></span><span class="mascot-tuft right"><i></i><i></i><i></i><i></i></span><span class="mascot-fly"></span><span class="mascot-fly b"></span></div>
<button class="mascot-toggle" type="button"></button>
<button class="mascot-garden-btn" type="button">🌿</button>
${catMarkup("black")}${catMarkup("white")}
<div class="mascot-party" aria-hidden="true"><span>♥</span><span>✨</span><span>♥</span></div>
<div class="mascot-safe" aria-hidden="true"></div>
</div>
<section class="mascot-panel" data-panel="news" hidden><header><h2></h2><button class="mascot-close" type="button">×</button></header><div class="mascot-body"></div></section>
<section class="mascot-panel" data-panel="chat" hidden><header><h2></h2><button class="mascot-close" type="button">×</button></header><div class="mascot-body"><div class="mascot-quick"></div><div class="mascot-log"></div></div><p class="mascot-quota" hidden></p><form class="mascot-form"><input maxlength="200" autocomplete="off"><button class="mascot-send" type="submit"></button></form></section>`;
    document.body.appendChild(root);

    const cats = { black: root.querySelector('[data-cat="black"]'), white: root.querySelector('[data-cat="white"]') };
    const sleepBtn = root.querySelector(".mascot-toggle");
    const gardenBtn = root.querySelector(".mascot-garden-btn");
    const party = root.querySelector(".mascot-party");
    const news = root.querySelector('[data-panel="news"]');
    const chat = root.querySelector('[data-panel="chat"]');
    const safeEl = root.querySelector(".mascot-safe");
    const size = () => (mobile.matches ? 68 : 88);
    const maxX = () => Math.max(8, innerWidth - size() - 8);
    const clampX = (x) => Math.max(8, Math.min(maxX(), x));
    let safePx = 0;
    const cacheSafe = () => { safePx = safeEl.getBoundingClientRect().height || 0; };
    const safeBottom = () => safePx;
    const groundY = () => innerHeight - size() - 8 - safeBottom();

    const state = {
      black: { x: 72, y: 0, face: 1, pose: "idle", walking: false, gait: 0, plat: "ground" },
      white: { x: 240, y: 0, face: -1, pose: "idle", walking: false, gait: 0, plat: "ground" },
      asleep: store(localStorage, SLEEP_KEY) === "1",
      paused: document.hidden,
      busy: false,
      petting: false,
      garden: false,
      timer: 0, fadeTimer: 0, clickTimer: 0, wait: 0, petTimer: 0, inviteTimer: 0, scrollTimer: 0,
      gen: 0, cycle: 0, lastAct: "", quota: null,
      step: { black: 0, white: 0 }, hop: { black: 0, white: 0 }, hopWait: { black: 0, white: 0 }, arrive: { black: 0, white: 0 },
      tapAt: 0, tapId: "", pettedAt: 0,
      petCool: { black: 0, white: 0 }, lastPet: { black: "", white: "" }, petStreak: { black: 0, white: 0 },
      plats: [],
    };
    cacheSafe();
    state.black.y = groundY();
    state.white.y = groundY();
    state.white.x = clampX(Math.max(mobile.matches ? 200 : 160, innerWidth * 0.48));

    const bubbleShift = (id) => {
      const bubble = cats[id].querySelector(".mascot-bubble");
      const width = Math.min(220, innerWidth - 24);
      let shift = 0;
      if (state[id].x + width > innerWidth - 8) shift = innerWidth - 8 - width - state[id].x;
      if (state[id].x + shift < 8) shift = 8 - state[id].x;
      bubble.style.setProperty("--bx", shift + "px");
    };
    const paint = (id) => {
      const el = cats[id];
      const cat = state[id];
      el.style.setProperty("--x", cat.x + "px");
      el.style.setProperty("--y", cat.y + "px");
      el.style.setProperty("--face", String(cat.face));
      el.dataset.pose = cat.pose;
      bubbleShift(id);
    };
    const setPose = (id, pose) => { state[id].pose = pose; cats[id].dataset.pose = pose; };
    const stopGait = (id) => { clearInterval(state.step[id]); state.step[id] = 0; };
    const stopHop = (id) => {
      clearTimeout(state.hop[id]); clearTimeout(state.hopWait[id]); clearTimeout(state.arrive[id]);
      state.hop[id] = state.hopWait[id] = state.arrive[id] = 0;
      cats[id].classList.remove("is-leap", "is-land", "is-air");
      cats[id].getAnimations().forEach((anim) => anim.cancel());
    };
    const idle = (id) => { state[id].walking = false; stopGait(id); stopHop(id); setPose(id, "idle"); };
    const arriveLater = (id, ms) => {
      clearTimeout(state.arrive[id]);
      state.arrive[id] = setTimeout(() => { state.arrive[id] = 0; if (!state.hopWait[id]) idle(id); paint(id); }, ms);
    };
    const wait = (ms) => new Promise((resolve) => { state.wait = setTimeout(resolve, ms); });
    const strollSpeed = () => rand(32, 44);

    const platById = (id) => state.plats.find((plat) => plat.id === id) || state.plats[0];
    const standY = (plat) => (plat.id === "ground" ? groundY() : Math.max(8, plat.top - size() + 6));
    const clampOn = (plat, x) => Math.max(plat.left + 4, Math.min(plat.right - size() - 4, x));

    const measureHome = () => {
      cacheSafe();
      const plats = [{ id: "ground", left: 8, right: innerWidth - 8, top: innerHeight - 8 - safeBottom(), kind: "ground" }];
      if (state.garden) return;
      const nodes = document.querySelectorAll(LEDGES);
      let n = 0;
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        if (rect.width < size() + 16 || rect.height < 36) continue;
        if (rect.bottom < 72 || rect.top > innerHeight - size() - 24) continue;
        if (rect.top < 64 || rect.top - size() + 6 < 56) continue;
        plats.push({
          id: "card" + n++,
          left: Math.max(8, rect.left),
          right: Math.min(innerWidth - 8, rect.right),
          top: rect.top,
          kind: "card",
        });
      }
      state.plats = plats;
    };

    const startGait = (id, speed) => {
      stopGait(id); stopHop(id);
      state[id].walking = true;
      state[id].gait = 0;
      const beat = speed >= 52 ? 140 : 190;
      const tick = () => {
        if (state.paused || state.asleep || !state[id].walking) return;
        setPose(id, GAIT[state[id].gait % 4]);
        state[id].gait += 1;
      };
      tick();
      state.step[id] = setInterval(tick, beat);
    };

    const walkTo = (id, x, speed, y) => {
      const plat = platById(state[id].plat);
      const destX = clampOn(plat, x);
      const destY = y == null ? standY(plat) : y;
      const dist = Math.hypot(destX - state[id].x, destY - state[id].y);
      if (dist < 2) { idle(id); paint(id); return 0; }
      state[id].face = destX >= state[id].x ? 1 : -1;
      state[id].x = destX;
      state[id].y = destY;
      const dur = Math.max(0.5, dist / speed);
      cats[id].style.transitionDuration = dur + "s";
      startGait(id, speed);
      paint(id);
      arriveLater(id, dur * 1000);
      return dur * 1000;
    };

    const jumpTo = (id, x, y, platId) => {
      const destX = clampX(x);
      const destY = y;
      if (Math.hypot(destX - state[id].x, destY - state[id].y) < 2) { idle(id); paint(id); return 0; }
      stopGait(id); stopHop(id);
      state[id].walking = false;
      state[id].face = destX >= state[id].x ? 1 : -1;
      const x0 = state[id].x, y0 = state[id].y;
      state[id].x = destX;
      state[id].y = destY;
      if (platId) state[id].plat = platId;
      setPose(id, "jump");
      cats[id].classList.add("is-leap", "is-air");
      const peak = Math.min(y0, destY) - (reduced.matches ? 28 : 56);
      const midX = (x0 + destX) / 2;
      const dur = reduced.matches ? 280 : 560;
      cats[id].animate(
        [
          { transform: `translate3d(${x0}px, ${y0}px, 0)` },
          { transform: `translate3d(${midX}px, ${peak}px, 0)` },
          { transform: `translate3d(${destX}px, ${destY}px, 0)` },
        ],
        { duration: dur, easing: "cubic-bezier(.2,.7,.25,1)", fill: "forwards" }
      ).finished.then(() => {
        cats[id].classList.remove("is-leap", "is-air");
        cats[id].classList.add("is-land");
        paint(id);
        cats[id].getAnimations().forEach((anim) => anim.cancel());
        state.hop[id] = setTimeout(() => { cats[id].classList.remove("is-land"); state.hop[id] = 0; }, 120);
      }).catch(() => {});
      arriveLater(id, dur + 80);
      return dur + 80;
    };

    const travel = (id, x, speed, hop) => {
      const plat = platById(state[id].plat);
      const dest = clampOn(plat, x);
      const dist = Math.abs(dest - state[id].x);
      if (dist < 2) { idle(id); paint(id); return 0; }
      if (hop !== false && dist >= 48 && Math.random() < 0.22 && plat.id === "ground") {
        const leap = Math.min(dist, rand(60, 110));
        const mid = state[id].x + (dest >= state[id].x ? leap : -leap);
        const hopMs = jumpTo(id, mid, standY(plat), plat.id);
        const rest = Math.abs(dest - clampX(mid));
        if (rest < 2) return hopMs;
        const walkMs = Math.max(500, (rest / speed) * 1000);
        clearTimeout(state.arrive[id]);
        state.arrive[id] = 0;
        state.hopWait[id] = setTimeout(() => {
          state.hopWait[id] = 0;
          if (!state.paused && !state.asleep) walkTo(id, dest, speed);
        }, hopMs);
        return hopMs + walkMs;
      }
      return walkTo(id, dest, speed);
    };

    const faceEachOther = () => {
      const left = state.black.x <= state.white.x ? "black" : "white";
      const right = other(left);
      state[left].face = 1;
      state[right].face = -1;
      paint("black");
      paint("white");
    };
    const mood = (id, icon, zzz) => {
      const el = cats[id];
      el.querySelector(".mascot-mood").textContent = icon;
      el.classList.remove("is-mood", "is-zzz");
      el.offsetWidth;
      el.classList.add(zzz ? "is-zzz" : "is-mood");
    };
    const clearMood = () => {
      for (const id of ["black", "white"]) {
        cats[id].classList.remove("is-mood", "is-zzz", "is-heart");
        cats[id].querySelector(".mascot-mood").textContent = "";
      }
    };
    const applyCopy = () => {
      cats.black.setAttribute("aria-label", t("black") + " · " + t("newsHint"));
      cats.white.setAttribute("aria-label", t("white") + " · " + t("chatHint"));
      cats.black.querySelector(".mascot-bubble").textContent = t("newsHint");
      cats.white.querySelector(".mascot-bubble").textContent = t("chatHint");
      sleepBtn.setAttribute("aria-label", state.asleep ? t("wake") : t("sleep"));
      sleepBtn.textContent = state.asleep ? "☀" : "☾";
      gardenBtn.setAttribute("aria-label", t("garden"));
      gardenBtn.title = t("garden");
      news.querySelector("h2").textContent = t("newsTitle");
      chat.querySelector("h2").textContent = t("chatTitle");
      news.querySelector(".mascot-close").setAttribute("aria-label", t("close"));
      chat.querySelector(".mascot-close").setAttribute("aria-label", t("close"));
      chat.querySelector("input").placeholder = t("placeholder");
      chat.querySelector(".mascot-send").textContent = t("send");
      chat.querySelector(".mascot-quick").replaceChildren(...["qGame", "qBlog", "qLine", "qMail"].map((key, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.quick = String(i);
        btn.textContent = t(key);
        return btn;
      }));
      bubbleShift("black");
      bubbleShift("white");
    };
    const closePanels = () => { news.hidden = true; chat.hidden = true; };
    const hideBubbles = () => {
      cats.black.querySelector(".mascot-bubble").classList.remove("is-on");
      cats.white.querySelector(".mascot-bubble").classList.remove("is-on");
    };
    const halt = () => {
      clearTimeout(state.timer); clearTimeout(state.wait); clearTimeout(state.petTimer); clearTimeout(state.inviteTimer);
      state.timer = state.wait = 0;
      stopGait("black"); stopGait("white"); stopHop("black"); stopHop("white");
      clearTimeout(state.arrive.black); clearTimeout(state.arrive.white);
      state.arrive.black = state.arrive.white = 0;
      state.black.walking = state.white.walking = false;
      state.gen += 1;
      state.busy = false;
      state.petting = false;
    };
    const alive = (gen) => gen === state.gen && !state.paused && !state.asleep;
    const settle = async (gen, ms) => {
      if (ms) await wait(ms + 40);
      if (!alive(gen)) return false;
      idle("black"); idle("white");
      return true;
    };

    const goPlat = async (id, plat, x) => {
      const destX = clampOn(plat, x == null ? rand(plat.left + 8, plat.right - size() - 8) : x);
      const destY = standY(plat);
      if (state[id].plat === plat.id) return walkTo(id, destX, strollSpeed(), destY);
      const from = platById(state[id].plat);
      const edge = clampOn(from, destX);
      const walkMs = Math.abs(edge - state[id].x) > 6 ? walkTo(id, edge, strollSpeed()) : 0;
      if (walkMs) await wait(walkMs + 40);
      return jumpTo(id, destX, destY, plat.id);
    };

    const dropIfGone = () => {
      if (state.garden || state.asleep) return;
      for (const id of ["black", "white"]) {
        const plat = platById(state[id].plat);
        const visible = plat && plat.id !== "ground" && plat.top > 56 && plat.top < innerHeight - size() - 16 && plat.right - plat.left > size() + 12;
        if (state[id].plat !== "ground" && !visible) {
          const ground = platById("ground");
          jumpTo(id, clampOn(ground, state[id].x), standY(ground), "ground");
        } else if (plat) {
          state[id].x = clampOn(plat, state[id].x);
          state[id].y = standY(plat);
          cats[id].style.transitionDuration = "0.35s";
          paint(id);
        }
      }
    };

    const onScrollEnd = () => {
      measureHome();
      dropIfGone();
    };
    const queueMeasure = () => {
      clearTimeout(state.scrollTimer);
      state.scrollTimer = setTimeout(onScrollEnd, 180);
    };

    const pet = (id) => {
      const now = Date.now();
      if (now < state.petCool[id]) return;
      state.petCool[id] = now + 420;
      state.pettedAt = now;
      hideBubbles();
      clearTimeout(state.clickTimer);
      halt();
      state.petting = true;
      state.busy = true;
      const last = state.lastPet[id];
      const choices = PETS.filter((item) => item.pose !== last);
      const next = pick(choices.length ? choices : PETS);
      state.lastPet[id] = next.pose;
      idle(id);
      setPose(id, next.pose);
      cats[id].querySelector(".mascot-heart").textContent = next.icons[0] === "♥" || next.icons[0] === "♡" ? next.icons[0] : "♥";
      mood(id, pick(next.icons));
      if (next.pose === "happy" || next.pose === "purr") {
        cats[id].classList.remove("is-heart");
        cats[id].offsetWidth;
        cats[id].classList.add("is-heart");
      }
      state.petStreak[id] += 1;
      state.petStreak[other(id)] = 0;
      if (state.petStreak[id] >= 2) {
        const pal = other(id);
        const gap = size() * 0.92;
        const dest = clampX(state[id].x + (state[pal].x <= state[id].x ? -gap : gap));
        const pose = Math.random() < 0.5 ? "play" : "blep";
        travel(pal, dest, strollSpeed());
        state.inviteTimer = setTimeout(() => {
          if (state.paused || state.asleep) return;
          idle(pal);
          state[pal].face = state[id].x >= state[pal].x ? 1 : -1;
          paint(pal);
          setPose(pal, pose);
          mood(pal, pose === "play" ? "🐾" : "？");
          state.inviteTimer = setTimeout(() => {
            if (state[pal].pose === pose) idle(pal);
            cats[pal].classList.remove("is-mood");
          }, 1600);
        }, 900);
      }
      state.petTimer = setTimeout(() => {
        cats[id].classList.remove("is-heart", "is-mood");
        if (state[id].pose === next.pose) idle(id);
        state.petting = false;
        state.busy = false;
        loop();
      }, 2000);
    };

    const setSleep = (asleep) => {
      state.asleep = asleep;
      store(localStorage, SLEEP_KEY, asleep ? "1" : "0");
      cats.black.hidden = cats.white.hidden = asleep;
      if (asleep) { closePanels(); halt(); }
      applyCopy();
      if (!asleep) loop();
    };

    const chatLog = () => {
      try { return JSON.parse(store(sessionStorage, CHAT_KEY) || "[]"); } catch { return []; }
    };
    const renderLog = () => {
      chat.querySelector(".mascot-log").replaceChildren(...chatLog().map((item) => {
        const row = document.createElement("div");
        row.className = "mascot-msg " + item.role;
        row.textContent = item.content;
        return row;
      }));
    };
    const setQuota = (quota) => {
      state.quota = quota || state.quota;
      const el = chat.querySelector(".mascot-quota");
      if (state.quota) {
        el.hidden = false;
        el.textContent = t("quota").replace("{n}", String(state.quota.remaining)).replace("{limit}", String(state.quota.limit));
      } else el.hidden = true;
    };
    const pushChat = (role, content) => {
      const log = chatLog();
      log.push({ role, content });
      store(sessionStorage, CHAT_KEY, JSON.stringify(log.slice(-4)));
      renderLog();
    };
    const snapshot = () => {
      const node = document.getElementById("portfolio-snapshot");
      if (!node) return null;
      try { return JSON.parse(node.textContent); } catch { return null; }
    };
    const quickReply = (index) => {
      const data = snapshot();
      const apps = (data && data.catalog && data.catalog.apps) || [];
      if (index === 0) {
        const app = apps.find((item) => item.id === "game") || apps.find((item) => item.category === "game") || apps[0];
        const url = !app ? "https://0x6.ai/" : app.url === "{LINE}"
          ? "https://store.line.me/stickershop/author/5344394/" + (lang() === "zh-Hant" ? "zh-Hant" : "en")
          : (app.localizedUrl && (app.localizedUrl[lang()] || app.localizedUrl.en)) || app.url;
        return t("aGame").replace("{name}", loc(app && app.name) || "0x6.ai").replace("{summary}", loc(app && app.summary) || "").replace("{url}", url);
      }
      if (index === 1) return t("aBlog");
      if (index === 2) {
        const sticker = data && data.stickers && data.stickers[0];
        return t("aLine").replace("{url}", (sticker && sticker.href) || "https://store.line.me/stickershop/author/5344394/" + (lang() === "zh-Hant" ? "zh-Hant" : "en"));
      }
      return t("aMail");
    };

    const hopBurst = async (gen, id, icon) => {
      const hops = Math.random() < 0.45 ? 2 : 1;
      let ms = 0;
      for (let i = 0; i < hops; i++) {
        ms = jumpTo(id, clampX(state[id].x + state[id].face * rand(60, 110)), state[id].y, state[id].plat);
        if (i < hops - 1) {
          clearTimeout(state.arrive[id]);
          state.arrive[id] = 0;
          await wait(ms);
          if (!alive(gen)) return 0;
        }
      }
      if (icon) mood(id, icon);
      return ms;
    };

    const visibleCards = () => state.plats.filter((plat) => plat.kind === "card" && plat.top > 64 && plat.top < groundY() - 12);

    const act = async () => {
      if (state.paused || state.asleep || state.busy || state.petting || state.garden) return;
      const gen = state.gen;
      const name = state.cycle === 0 ? "perch" : pick(ACTS.filter((item) => item !== state.lastAct));
      state.busy = true;
      state.cycle += 1;
      state.lastAct = name;
      clearMood();
      party.classList.remove("is-on");
      try {
        if (name === "stroll") {
          const id = Math.random() < 0.5 ? "black" : "white";
          const plat = platById(state[id].plat);
          const ms = travel(id, rand(plat.left + 8, plat.right - size() - 8), strollSpeed());
          if (Math.random() < 0.45) travel(other(id), rand(8, maxX()), strollSpeed());
          if (await settle(gen, ms)) {
            state[id].face = -state[id].face;
            paint(id);
            await wait(420);
            if (alive(gen)) { state[id].face = -state[id].face; paint(id); }
          }
        } else if (name === "pounce") {
          const id = Math.random() < 0.5 ? "black" : "white";
          idle(id); setPose(id, "play"); mood(id, Math.random() < 0.5 ? "🐾" : "！");
          await wait(900);
          if (!alive(gen)) return;
          const ms = await hopBurst(gen, id, Math.random() < 0.5 ? "happy" : "");
          if (await settle(gen, ms)) { setPose(id, Math.random() < 0.5 ? "happy" : "play"); await wait(700); if (alive(gen)) { idle(id); clearMood(); } }
        } else if (name === "nap") {
          const together = Math.random() < 0.5;
          if (together) {
            const leftFirst = state.black.x <= state.white.x;
            const base = clampX(Math.min(state.black.x, state.white.x, maxX() - size() * 0.9));
            const a = travel(leftFirst ? "black" : "white", base, strollSpeed());
            const b = travel(leftFirst ? "white" : "black", base + size() * 0.86, strollSpeed());
            if (!(await settle(gen, Math.max(a, b)))) return;
            state.black.face = state.white.face = 1;
            paint("black"); paint("white");
          }
          const nappers = together ? ["black", "white"] : [Math.random() < 0.5 ? "black" : "white"];
          for (const id of nappers) { idle(id); setPose(id, "sleep"); mood(id, "zZz", true); }
          await wait(rand(4000, 6000));
          if (alive(gen)) { for (const id of nappers) idle(id); clearMood(); }
        } else if (name === "meetup") {
          const id = Math.random() < 0.5 ? "black" : "white";
          const pal = other(id);
          const gap = size() * 0.78;
          const side = state[id].x <= state[pal].x ? -1 : 1;
          let dest = clampX(state[pal].x + side * gap);
          if (Math.abs(dest - state[pal].x) < gap * 0.6) dest = clampX(state[pal].x - side * gap);
          const ms = travel(id, dest, strollSpeed());
          if (!(await settle(gen, ms))) return;
          faceEachOther();
          const pose = Math.random() < 0.5 ? "happy" : "purr";
          setPose("black", pose); setPose("white", pose);
          mood("black", pose === "happy" ? "✨" : "♥");
          mood("white", pose === "happy" ? "♥" : "✨");
          party.style.setProperty("--x", (state.black.x + state.white.x) / 2 + size() / 2 + "px");
          party.style.setProperty("--y", Math.min(state.black.y, state.white.y) - 8 + "px");
          party.classList.remove("is-on"); party.offsetWidth; party.classList.add("is-on");
          setTimeout(() => party.classList.remove("is-on"), 1300);
          await wait(1800);
          if (alive(gen)) { idle("black"); idle("white"); clearMood(); }
        } else if (name === "chase") {
          const id = Math.random() < 0.5 ? "black" : "white";
          const pal = other(id);
          idle(id); setPose(id, "play"); mood(id, "🐾");
          await wait(520);
          if (!alive(gen)) return;
          const edge = Math.random() < 0.5 ? 8 : maxX();
          const mid = state[id].x + (edge - state[id].x) * rand(0.42, 0.68);
          let ms = Math.random() < 0.55 ? await hopBurst(gen, id) : travel(id, mid, rand(58, 74));
          await wait(280);
          if (!alive(gen)) return;
          const follow = (Math.random() < 0.55 ? state[id].x : mid) + (state[id].face > 0 ? -size() * 0.78 : size() * 0.78);
          const palMs = travel(pal, follow, strollSpeed());
          if (!(await settle(gen, Math.max(ms - 280, palMs)))) return;
          faceEachOther();
          const pose = Math.random() < 0.5 ? "happy" : "blep";
          setPose(id, pose); setPose(pal, pose);
          mood(id, pose === "happy" ? "✨" : "♡");
          mood(pal, pose === "happy" ? "♥" : "？");
          await wait(1500);
          if (alive(gen)) { idle("black"); idle("white"); clearMood(); }
        } else if (name === "perch") {
          measureHome();
          const cards = visibleCards();
          if (!cards.length) {
            const id = Math.random() < 0.5 ? "black" : "white";
            const ms = travel(id, rand(8, maxX()), strollSpeed());
            await settle(gen, ms);
          } else {
            const card = pick(cards);
            const id = Math.random() < 0.5 ? "black" : "white";
            const ms = await goPlat(id, card);
            if (!(await settle(gen, ms))) return;
            if (Math.random() < 0.55) {
              const walkMs = walkTo(id, rand(card.left + 8, card.right - size() - 8), strollSpeed());
              if (!(await settle(gen, walkMs))) return;
            }
            if (Math.random() < 0.4) {
              idle(id); setPose(id, "sleep"); mood(id, "zZz", true);
              await wait(rand(2800, 4200));
              if (alive(gen)) { idle(id); clearMood(); }
            }
            if (Math.random() < 0.5 && alive(gen)) {
              const down = await goPlat(id, platById("ground"));
              await settle(gen, down);
            }
          }
        } else if (name === "firefly") {
          const id = Math.random() < 0.5 ? "black" : "white";
          const dest = clampX(innerWidth * (Math.random() < 0.5 ? 0.28 : 0.68));
          idle(id); setPose(id, "blep"); mood(id, "✨");
          await wait(500);
          if (!alive(gen)) return;
          const ms = travel(id, dest, strollSpeed());
          if (await settle(gen, ms)) { setPose(id, "play"); await wait(800); if (alive(gen)) { idle(id); clearMood(); } }
        } else {
          const id = Math.random() < 0.5 ? "black" : "white";
          idle("black"); idle("white"); faceEachOther();
          setPose(id, "blep"); mood(id, Math.random() < 0.5 ? "♡" : "？");
          await wait(1800);
          if (alive(gen)) { idle(id); clearMood(); }
        }
      } finally {
        if (gen === state.gen) state.busy = false;
      }
    };

    const loop = () => {
      clearTimeout(state.timer);
      state.timer = 0;
      if (state.paused || state.asleep || state.petting || state.garden) return;
      const delay = state.cycle ? 2800 + 2e3 * Math.random() : 1100 + 300 * Math.random();
      state.timer = setTimeout(async () => { await act(); loop(); }, delay);
    };
    const setPaused = (paused) => {
      state.paused = paused;
      root.classList.toggle("is-paused", paused);
      if (paused) halt();
      else loop();
    };

    const openNews = async () => {
      closePanels();
      news.hidden = false;
      const body = news.querySelector(".mascot-body");
      body.textContent = t("loading");
      try {
        const res = await fetch("https://mascot.0x6.ai/api/ai-news?lang=" + encodeURIComponent(lang()));
        const data = await res.json();
        if (!data.ok || !data.post) throw new Error("news");
        const post = data.post;
        const when = post.created_at ? new Date(post.created_at).toLocaleString(lang() === "zh-Hant" ? "zh-TW" : lang()) : "";
        body.replaceChildren();
        const summary = document.createElement("p");
        summary.textContent = post.summary || post.text || "";
        const meta = document.createElement("div");
        meta.className = "mascot-meta";
        meta.innerHTML = `<span>@${esc(post.username || "")}</span><span class="mascot-badge">♥ ${post.like_count ?? 0} ${t("likes")} · ↻ ${post.retweet_count ?? 0} ${t("reposts")}</span><span>${esc(when)}</span>`;
        const link = document.createElement("a");
        link.href = post.url || "#";
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = t("openPost");
        body.append(summary, meta, link);
      } catch {
        body.textContent = t("newsFail");
      }
    };
    const openChat = () => {
      closePanels();
      chat.hidden = false;
      renderLog();
      setQuota(state.quota);
      chat.querySelector("input").focus();
    };
    const onCatTap = (id) => {
      const now = Date.now();
      if (now - state.pettedAt < 520) return;
      hideBubbles();
      if (now - state.tapAt < 340 && state.tapId === id) {
        clearTimeout(state.clickTimer);
        state.tapAt = 0;
        pet(id);
        return;
      }
      state.tapAt = now;
      state.tapId = id;
      clearTimeout(state.clickTimer);
      state.clickTimer = setTimeout(() => { id === "black" ? openNews() : openChat(); }, 280);
    };

    const loadGarden = () => new Promise((resolve, reject) => {
      if (window.MascotGarden) return resolve(window.MascotGarden);
      const script = document.createElement("script");
      script.src = "/mascot-garden.js?v=mascot6";
      script.onload = () => resolve(window.MascotGarden);
      script.onerror = reject;
      document.body.appendChild(script);
    });

    const host = {
      root, cats, state, lang, t, size, groundY, safeBottom, clampX, paint, idle, setPose, mood, clearMood,
      walkTo, jumpTo, goPlat, wait, halt, loop, measureHome, platById, standY, clampOn, reduced, mobile,
      setGarden(on) {
        state.garden = on;
        root.classList.toggle("is-garden", on);
        document.documentElement.style.overflow = on ? "hidden" : "";
        if (on) halt();
        else { measureHome(); loop(); }
      },
    };
    window.__0x6Mascot = host;

    const toggleGarden = async () => {
      try {
        const garden = await loadGarden();
        if (state.garden) garden.close();
        else garden.open(host);
      } catch {}
    };

    root.addEventListener("click", (event) => {
      if (event.target.closest(".mascot-toggle")) return setSleep(!state.asleep);
      if (event.target.closest(".mascot-garden-btn")) return toggleGarden();
      if (event.target.closest(".mascot-close")) return closePanels();
      const quick = event.target.closest("[data-quick]");
      if (quick) return pushChat("assistant", quickReply(Number(quick.dataset.quick)));
      const cat = event.target.closest(".mascot-cat");
      if (cat) onCatTap(cat.dataset.cat);
    });
    root.addEventListener("dblclick", (event) => {
      const cat = event.target.closest(".mascot-cat");
      if (!cat) return;
      event.preventDefault();
      clearTimeout(state.clickTimer);
      state.tapAt = 0;
      pet(cat.dataset.cat);
    });

    for (const id of ["black", "white"]) {
      const el = cats[id];
      let press = null;
      let hold = 0;
      const rub = { x: 0, dir: 0, flips: 0, dist: 0, cool: 0 };
      const resetRub = () => { rub.x = 0; rub.dir = 0; rub.flips = 0; rub.dist = 0; };
      el.addEventListener("pointerdown", (event) => {
        press = { x: event.clientX, y: event.clientY, petted: false };
        clearTimeout(hold);
        hold = setTimeout(() => { if (press && !press.petted) { press.petted = true; pet(id); } }, 380);
        try { el.setPointerCapture(event.pointerId); } catch {}
      });
      el.addEventListener("pointermove", (event) => {
        if (press) {
          const dx = event.clientX - press.x;
          const dy = event.clientY - press.y;
          if (Math.hypot(dx, dy) > 10) clearTimeout(hold);
          if (!press.petted && Math.abs(dx) > 16 && Math.abs(dx) >= Math.abs(dy)) { press.petted = true; pet(id); }
          return;
        }
        if (event.pointerType !== "mouse" || event.buttons) return;
        const x = event.clientX;
        if (!rub.x) { rub.x = x; return; }
        const dx = x - rub.x;
        if (Math.abs(dx) < 3) return;
        const dir = dx > 0 ? 1 : -1;
        if (rub.dir && dir !== rub.dir) rub.flips += 1;
        rub.dir = dir;
        rub.dist += Math.abs(dx);
        rub.x = x;
        const now = Date.now();
        if (rub.flips >= 1 && rub.dist > 28 && now > rub.cool) { rub.cool = now + 780; resetRub(); pet(id); }
      });
      const endPress = () => { clearTimeout(hold); press = null; };
      el.addEventListener("pointerup", endPress);
      el.addEventListener("pointercancel", endPress);
      el.addEventListener("pointerleave", () => { if (!press) resetRub(); });
      el.addEventListener("pointerenter", (event) => {
        if (hoverable.matches && event.pointerType === "mouse") {
          bubbleShift(id);
          el.querySelector(".mascot-bubble").classList.add("is-on");
        }
      });
      el.addEventListener("pointerleave", () => {
        if (store(sessionStorage, HELLO_KEY) === "1") el.querySelector(".mascot-bubble").classList.remove("is-on");
      });
    }

    chat.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      const value = chat.querySelector("input").value;
      if (value.length > 200) return pushChat("assistant", t("tooLong"));
      (async (text) => {
        const message = text.trim().slice(0, 200);
        if (!message) return;
        pushChat("user", message);
        chat.querySelector("input").value = "";
        try {
          const res = await fetch("https://mascot.0x6.ai/api/chat", {
            method: "POST",
            credentials: "include",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ message, lang: lang(), history: chatLog().slice(0, -1).slice(-4) }),
          });
          const data = await res.json();
          if (data.quota) setQuota(data.quota);
          if (res.status === 429 || data.error === "quota_exceeded") return pushChat("assistant", t("quotaOut"));
          if (!data.ok) throw new Error("chat");
          pushChat("assistant", data.reply || "");
        } catch {
          pushChat("assistant", t("chatFail"));
        }
      })(value);
    });

    document.addEventListener("visibilitychange", () => setPaused(document.hidden));
    addEventListener("scroll", queueMeasure, { passive: true });
    addEventListener("resize", () => {
      measureHome();
      for (const id of ["black", "white"]) {
        const plat = platById(state[id].plat) || platById("ground");
        state[id].x = clampOn(plat, state[id].x);
        state[id].y = standY(plat);
        paint(id);
      }
      if (state.garden && window.MascotGarden) window.MascotGarden.resize();
      else loop();
    });
    mobile.addEventListener("change", () => { paint("black"); paint("white"); });
    reduced.addEventListener("change", loop);
    if (coarse.matches) root.dataset.coarse = "1";
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (state.garden && window.MascotGarden) window.MascotGarden.close();
      else closePanels();
    });
    if (window.I18n && I18n.onApply) I18n.onApply(applyCopy);

    measureHome();
    applyCopy();
    paint("black");
    paint("white");
    setSleep(state.asleep);
    if (state.paused) setPaused(true);
    setTimeout(() => {
      if (state.asleep || store(sessionStorage, HELLO_KEY) === "1") return;
      bubbleShift("black");
      bubbleShift("white");
      cats.black.querySelector(".mascot-bubble").classList.add("is-on");
      cats.white.querySelector(".mascot-bubble").classList.add("is-on");
      store(sessionStorage, HELLO_KEY, "1");
      clearTimeout(state.fadeTimer);
      state.fadeTimer = setTimeout(hideBubbles, 6000);
    }, 1200);
  }

  const start = () => {
    (window.requestIdleCallback || ((fn) => setTimeout(fn, 1)))(() => {
      for (const id of ["black", "white"]) {
        for (const pose of POSES) {
          const img = new Image();
          img.decoding = "async";
          img.src = "/assets/mascot/" + id + "-" + pose + ".webp";
        }
      }
      if (document.querySelector('link[href^="/mascot.css"]')) return boot();
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "/mascot.css?v=mascot6";
      link.onload = boot;
      link.onerror = boot;
      document.head.appendChild(link);
    }, { timeout: 2000 });
  };
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
})();
