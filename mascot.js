(() => {
  const SLEEP_KEY = "0x6-mascot-sleep";
  const CHAT_KEY = "0x6-mascot-chat";
  const POSES = ["idle", "walk1", "walk2", "walk3", "happy", "sleep", "play", "purr", "blep"];
  const GAIT = ["walk1", "walk2", "walk3", "walk2"];
  const PETS = [
    { pose: "purr", icons: ["♥", "♪"] },
    { pose: "happy", icons: ["✨", "♥"] },
    { pose: "play", icons: ["🐾", "！"] },
    { pose: "blep", icons: ["♡", "？"] },
  ];
  const LEDGES = ".day, .moment-copy, .timebar, .popular-card, .work-tile, .tile-thumb, .section-head, .maker, .contact-panel, .site-footer";
  const KEEP_CLEAR = ".site-header, main a, main button, main input, main select, main h1, main h2, main p, .eyeline, .tile-avatar, .tile-domain, .chip, .work-tile > .icon, .site-footer a, .watch-guide summary, .watch-guide[open] thead, .watch-guide[open] td";
  const I18N = {
    "zh-Hant": {
      black: "黑貓", white: "白貓", newsHint: "點我看最新 X AI 熱門新聞", chatHint: "問我 0x6.ai 作品的事！",
      sleep: "讓貓咪休息", wake: "叫醒貓咪", toss: "丟毛線球", hint: "點空白處叫貓過來，長按貓咪摸摸牠", newsTitle: "X AI 熱門新聞", chatTitle: "問問白貓",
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
      sleep: "Let the cats rest", wake: "Wake the cats", toss: "Toss yarn", hint: "Tap an empty spot to call a cat. Press and hold to pet.", newsTitle: "Top X AI news", chatTitle: "Ask the white cat",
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
      sleep: "猫を休ませる", wake: "猫を起こす", toss: "毛糸玉を投げる", hint: "空いている場所をタップして猫を呼び、長押しでなでよう", newsTitle: "XのAI人気ニュース", chatTitle: "白猫に聞く",
      close: "閉じる", openPost: "元の投稿を開く", loading: "読み込み中…", newsFail: "ニュースを取得できません。",
      likes: "いいね", reposts: "リポスト", send: "送信", placeholder: "0x6.aiについて聞く…",
      quota: "本日の残り {n} / {limit} 回", quotaOut: "本日の質問回数を使い切りました。また明日どうぞ。",
      chatFail: "いま返事ができません。しばらくしてからどうぞ。", tooLong: "200文字以内にしてください。",
      qGame: "楽しいゲームやツールを勧めて", qBlog: "AI実践ノート", qLine: "LINEスタンプ", qMail: "開発者に連絡",
      aGame: "「{name}」をどうぞ：{summary} {url}", aBlog: "AI実践ノート：https://blog.0x6.ai/",
      aLine: "LINEスタンプ：{url}", aMail: "メール：support@0x6.ai",
    },
  };

  let drawStride;
  const views = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"];
  const catMarkup = (id) =>
    `<button class="mascot-cat ${id}" type="button" data-cat="${id}" data-pose="idle"><span class="mascot-bubble"></span><span class="mascot-heart" aria-hidden="true">♥</span><span class="mascot-mood" aria-hidden="true"></span><span class="mascot-art">${POSES.map((pose) => `<img class="mascot-sprite" data-pose="${pose}" src="/assets/mascot/${id}-${pose}.webp" alt="" width="192" height="192" decoding="async" draggable="false">`).join("")}<canvas class="mascot-stride" aria-hidden="true" width="192" height="192"></canvas></span></button>`;

  const lang = () => {
    const value = (window.I18n && I18n.lang) || document.body.dataset.fixedLang || document.documentElement.lang || "zh-Hant";
    return I18N[value] ? value : String(value).startsWith("zh") ? "zh-Hant" : String(value).startsWith("ja") ? "ja" : "en";
  };
  const t = (key) => I18N[lang()][key];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 639px)");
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
<div class="mascot-ambience" aria-hidden="true"><span class="mascot-tuft left"><i></i><i></i><i></i><i></i></span><span class="mascot-tuft right"><i></i><i></i><i></i><i></i></span></div>
<button class="mascot-toggle" type="button"></button>
<button class="mascot-toss" type="button" aria-describedby="mascot-hint">🧶</button>
<span class="sr-only" id="mascot-hint"></span>
<span class="mascot-yarn" aria-hidden="true" hidden>🧶</span>
${catMarkup("black")}${catMarkup("white")}
<div class="mascot-safe" aria-hidden="true"></div>
</div>
<section class="mascot-panel" data-panel="news" hidden><header><h2></h2><button class="mascot-close" type="button">×</button></header><div class="mascot-body"></div></section>
<section class="mascot-panel" data-panel="chat" hidden><header><h2></h2><button class="mascot-close" type="button">×</button></header><div class="mascot-body"><div class="mascot-quick"></div><div class="mascot-log"></div></div><p class="mascot-quota" hidden></p><form class="mascot-form"><input maxlength="200" autocomplete="off"><button class="mascot-send" type="submit"></button></form></section>`;
    document.body.appendChild(root);

    const cats = { black: root.querySelector('[data-cat="black"]'), white: root.querySelector('[data-cat="white"]') };
    const sleepBtn = root.querySelector(".mascot-toggle");
    const yarnBtn = root.querySelector(".mascot-toss");
    const yarn = root.querySelector(".mascot-yarn");
    const news = root.querySelector('[data-panel="news"]');
    const chat = root.querySelector('[data-panel="chat"]');
    const stage = root.querySelector(".mascot-stage");
    const safeEl = root.querySelector(".mascot-safe");
    const size = () => (mobile.matches ? 68 : 88);
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const ids = ["black", "white"];
    const makeCat = (phase) => ({
      phase, trips: 0, x: 0, y: 0, face: 1, step: 0, timer: 0, motion: null, lastPet: "", petCool: 0,
    });
    const state = {
      black: makeCat(0), white: makeCat(2),
      asleep: store(localStorage, SLEEP_KEY) === "1", paused: document.hidden,
      clickTimer: 0, scrollTimer: 0, yarnTimer: 0, tapAt: 0, tapId: "", pettedAt: 0, quota: null,
    };
    const active = () => !state.paused && !state.asleep;
    let width, height, lanes, festivals, obstacles, guideTimer;
    const sillBall = document.querySelector(".studio-yarn button");
    const seats = [...document.querySelectorAll("[data-seat]")];
    const bubbleShift = (id) => {
      const bubble = cats[id].querySelector(".mascot-bubble");
      const room = Math.min(220, width - 24);
      bubble.style.setProperty("--bx", Math.min(0, width - 8 - room - state[id].x) + "px");
      bubble.classList.toggle("below", state[id].y < 68);
    };
    const paint = (id) => {
      const el = cats[id];
      const cat = state[id];
      el.style.setProperty("--x", cat.x + "px");
      el.style.setProperty("--y", cat.y + "px");
      el.style.setProperty("--face", String(cat.face));
      bubbleShift(id);
    };
    const setPose = (id, pose) => { cats[id].dataset.pose = pose; };
    const mood = (id, icon, zzz = false) => {
      const el = cats[id];
      el.querySelector(".mascot-mood").textContent = icon;
      el.classList.add(zzz ? "is-zzz" : "is-mood");
    };

    // Cache safe places to stop, not tracks to walk along. The whole viewport
    // is one floor; a gap only needs to fit the cat at the end of its walk.
    const measureHome = () => {
      width = stage.clientWidth;
      height = stage.clientHeight - safeEl.getBoundingClientRect().height;
      const s = size();
      if (sillBall) {
        // Dock the controls above the paper edge while the sill is in view.
        const ball = sillBall.getBoundingClientRect();
        const rise = height - ball.top - ball.height / 2 - 32;
        root.style.setProperty("--rise", (rise > 0 && rise < 205 ? rise : 0) + "px");
      }
      obstacles = [sleepBtn.getBoundingClientRect(), yarnBtn.getBoundingClientRect()];
      for (const node of document.querySelectorAll(KEEP_CLEAR)) {
        if (node.closest("[inert], [hidden], .mascot-root")) continue;
        const rect = node.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= height) continue;
        // A full-width heading can have enough empty room beside the text
        // for a cat, especially on a narrow phone.
        if (node.matches("h1, h2, p, .eyeline, .tile-domain, .watch-guide td")) {
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const line of range.getClientRects()) {
            if (line.width && line.height) obstacles.push(line);
          }
        } else obstacles.push(rect);
      }
      lanes = [];
      const addLane = (left, right, y, branch) => {
        if (y < 8 || y > height - s - 6) return;
        let runs = [[Math.max(8, left), Math.min(width - s - 8, right - s)]];
        for (const box of obstacles) {
          if (box.bottom <= y + 5 || box.top >= y + s - 4) continue;
          const next = [];
          for (const [lo, hi] of runs) {
            if (lo <= box.left - s) next.push([lo, Math.min(hi, box.left - s)]);
            if (hi >= box.right) next.push([Math.max(lo, box.right), hi]);
          }
          runs = next;
          if (!runs.length) break;
        }
        for (const [lo, hi] of runs) {
          if (hi >= lo) lanes.push({ lo, hi, y, branch });
        }
      };
      // Use the same skyline anchors at every breakpoint, including after a scroll.
      for (const seat of seats) {
        const point = seat.getBoundingClientRect();
        const cat = state[seat.dataset.seat];
        const x = point.left - s / 2, y = point.top - s * .92;
        cat.seat = y >= 8 && y + s <= height - 8 ? { x, y } : null;
        if (cat.seat) addLane(8, width - 8, y, false);
      }
      for (const node of document.querySelectorAll(LEDGES)) {
        if (node.closest("[inert], [hidden]")) continue;
        const rect = node.getBoundingClientRect();
        if (rect.width < s || rect.bottom <= 0 || rect.top >= height + s) continue;
        const edge = node.matches(".tile-thumb") ? rect.bottom : rect.top;
        addLane(rect.left, rect.right, edge - s + 4, false);
      }
      // Fill the gaps between real edges, even in a single tall hero or list.
      for (let y = 12; y < height - s - 8; y += s / 5) addLane(8, width - 8, y, true);
      addLane(8, width - 8, height - s - 8, false);
      if (!lanes.length) lanes.push({ lo: 8, hi: Math.max(8, width - s - 8), y: 12, branch: true });
    };

    const landing = (x, y, pal, pair = false) => {
      const s = size();
      let best, score = Infinity;
      for (const lane of lanes) {
        const hi = lane.hi - (pair ? s : 0);
        if (hi < lane.lo) continue;
        const near = pal && Math.abs(lane.y - pal.y) < s;
        const xs = near ? [x, pal.x - s, pal.x + s] : [x];
        for (const target of xs) {
          const left = clamp(target, lane.lo, hi);
          const overlap = near && Math.abs(left - pal.x) < s - 1;
          const cost = Math.hypot(left - x, lane.y - y)
            + (lane.branch ? s * 0.20 : 0) + (overlap ? width + height : 0);
          if (cost < score) {
            best = { x: left, y: lane.y, lane };
            score = cost;
          }
        }
      }
      return best;
    };
    const windowSeat = id => {
      const spot = state[id].seat;
      if (!spot) return;
      const dest = landing(spot.x, spot.y, state[other(id)]);
      if (Math.hypot(dest.x - spot.x, dest.y - spot.y) < size() * .24) return dest;
    };
    const watch = id => {
      cats[id].classList.add("is-seated");
      schedule(id, id === "black" ? 2250 : 3100);
    };
    // Occasional longer walks between regions keep both cats exploring.
    const destination = (id, first = false) => {
      const phase = state[id].phase;
      const level = [0.16, 0.48, 0.84, 0.51][phase % 4];
      const side = [0.78, 0.33, 0.19, 0.73, 0.24, 0.64, 0.83, 0.28][phase % 8];
      const target = (width - size()) * (side + rand(-0.08, 0.08));
      const cat = state[id];
      const x = cat.lane && !first
        ? (phase % 2 ? cat.x : clamp(target, cat.x - 2 * size(), cat.x + 2 * size()))
        : target;
      const y = (height - size()) * level;
      return landing(x, y, first ? null : state[other(id)]);
    };

    const stop = (id, keepToy = false) => {
      if (!keepToy) festivals?.cancel(id);
      const cat = state[id];
      const el = cats[id];
      clearTimeout(cat.timer);
      cat.timer = 0;
      clearInterval(cat.step);
      if (cat.motion) {
        // Resume an interrupted walk from its visible position.
        const rect = el.getBoundingClientRect();
        cat.x = rect.left;
        cat.y = rect.top;
        cat.motion.onfinish = null;
        cat.motion.cancel();
        cat.motion = null;
        paint(id);
      }
      el.classList.remove("is-seated", "is-crossing", "is-striding", "is-mood", "is-zzz", "is-heart");
      delete el.dataset.view;
      setPose(id, "idle");
    };
    const translate = (x, y) => `translate3d(${x}px, ${y}px, 0)`;
    // The ball is thrown. Cats stay on the ground even when chasing it.
    const yarnArc = (x0, y0, x1, y1) => {
      const apex = Math.max(8, Math.min(y0, y1) - (reduced.matches ? 18 : 64));
      const rise = Math.sqrt(Math.max(0, y0 - apex));
      const fall = Math.sqrt(Math.max(0, y1 - apex));
      return Array.from({ length: 17 }, (_, i) => {
        const t = i / 16;
        const y = apex + (rise - (rise + fall) * t) ** 2;
        return { transform: translate(x0 + (x1 - x0) * t, y) };
      });
    };

    const move = (id, dest, done, chasing = false, quick = false) => {
      stop(id, chasing);
      const cat = state[id];
      const el = cats[id];
      const { x, y, face } = cat;
      const dx = dest.x - x, dy = dest.y - y, dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 1) cat.face = dx > 0 ? 1 : -1;
      Object.assign(cat, dest);
      paint(id);
      if (dist < 1) return done();
      const s = size();
      const duration = clamp(dist / s * (quick ? 390 : chasing ? 850 : 1170), 380, quick ? 1710 : 4600);
      const angle = Math.atan2(dy, dx);
      el.dataset.view = views[(Math.round(angle * 4 / Math.PI) + 8) % 8];
      // Keep links usable during a crossing, using only cached geometry.
      if (obstacles.some(box => box.left < Math.max(x, dest.x) + s && box.right > Math.min(x, dest.x)
        && box.top < Math.max(y, dest.y) + s && box.bottom > Math.min(y, dest.y))) el.classList.add("is-crossing");
      cat.motion = el.animate([{transform:translate(x,y)}, {transform:translate(dest.x,dest.y)}],
        {duration, easing:"cubic-bezier(.28,.05,.72,.95)"});
      const canvas = el.querySelector("canvas");
      const rig = drawStride && canvas?.getContext?.("2d");
      const cycles = Math.min(dist / (s * .39), duration / 350);
      // Turn through the shorter angle between a sitting three-quarter view
      // and the path. Paw placement follows distance, including deceleration.
      const turnFrom = facing => {
        const delta = (facing > 0 ? .72 : Math.PI - .72) - angle;
        return Math.atan2(Math.sin(delta), Math.cos(delta));
      };
      const startTurn = turnFrom(face), endTurn = turnFrom(cat.face);
      const turnMs = Math.min(duration * .23, 245);
      if (rig) el.classList.add("is-striding");
      const tick = () => {
        const p = cat.motion.effect?.getComputedTiming().progress ?? 1;
        const step = p * cycles;
        const pose = GAIT[Math.floor(step * GAIT.length) % GAIT.length];
        if (el.dataset.pose !== pose) setPose(id, pose);
        if (!rig) return;
        const ms = cat.motion.currentTime ?? 0;
        const entry = Math.max(0, 1 - ms / turnMs);
        const exit = Math.max(0, 1 - (duration - ms) / turnMs);
        const turn = reduced.matches ? 0 : startTurn * entry + endTurn * exit;
        drawStride(canvas, id === "black", angle + turn, step, .06 * Math.sin(step * Math.PI));
      };
      tick();
      cat.step = setInterval(tick, reduced.matches ? 125 : 55);
      cat.motion.onfinish = () => {
        cat.motion = null;
        clearInterval(cat.step);
        el.classList.remove("is-crossing", "is-striding");
        delete el.dataset.view;
        setPose(id, "idle");
        done();
      };
    };
    const schedule = (id, ms) => {
      clearTimeout(state[id].timer);
      if (active()) state[id].timer = setTimeout(() => roam(id), reduced.matches ? ms + 2300 : ms);
    };
    // Pick a direction on the floor. If a control or an edge is in the
    // way, fan out to either side instead of waiting in a tiny gap.
    const stroll = (id, toy) => {
      const cat = state[id], pal = state[other(id)], s = size();
      const step = s * (toy ? rand(.85, 1.4) : rand(1.15, 2.1));
      const bearing = (id === "white" ? -2 : 2) + [0, 1, -2, 3, -1, 4, -3, 2][(cat.trips - 1) % 8];
      let best, score = Infinity;
      for (const offset of [0, 1, -1, 2, -2, 3, -3, 4]) {
        const angle = (bearing + offset) * Math.PI / 4;
        const x = cat.x + Math.cos(angle) * step;
        const y = cat.y + Math.sin(angle) * step;
        const dest = landing(x, y, pal);
        const distance = Math.hypot(cat.x - dest.x, cat.y - dest.y);
        if (distance < s * .5) continue;
        const cost = Math.hypot(x - dest.x, y - dest.y) + Math.abs(offset) * s * .32;
        if (cost < score) { best = dest; score = cost; }
        if (score < s * .25) break;
      }
      return best;
    };
    const playWithToy = (id, dest, called = false) => {
      if (!festivals?.ready() || !yarn.hidden || !news.hidden || !chat.hidden) return false;
      stop(id);
      const cat = state[id];
      const face = Math.abs(dest.x - cat.x) > 1 ? Math.sign(dest.x - cat.x) : cat.face;
      const strike = festivals.offer(id, dest, size(), face, width);
      cat.timer = setTimeout(() => move(id, dest, () => {
        setPose(id, strike() || "idle");
        if (called) mood(id, "♥");
        schedule(id, rand(2200, 3700));
      }, true, called), called ? 100 : 340);
      return true;
    };
    const roam = (id) => {
      if (!active()) return;
      const cat = state[id];
      const rest = () => {
        const pose = pick(["idle", "idle", "idle", "blep", "purr", "sleep"]);
        setPose(id, pose);
        if (pose === "sleep") mood(id, "zZz", true);
        schedule(id, pose === "sleep" ? rand(5500, 8500) : rand(2300, 4000));
      };
      cat.trips++;
      if (cat.trips % 6 === 0) {
        const seat = windowSeat(id);
        if (seat) return move(id, seat, () => watch(id));
      }
      const toy = cat.trips % 3 === 1 && festivals?.ready();
      let dest;
      if (cat.trips % 3 === 0) {
        cat.phase++;
        dest = destination(id);
        if (Math.hypot(dest.x - cat.x, dest.y - cat.y) < size() * .5) dest = null;
      }
      dest ||= stroll(id, toy);
      if (!dest) return rest();
      if (toy && playWithToy(id, dest)) return;
      move(id, dest, rest);
    };
    const applyCopy = () => {
      cats.black.setAttribute("aria-label", t("black") + " · " + t("newsHint"));
      cats.white.setAttribute("aria-label", t("white") + " · " + t("chatHint"));
      cats.black.querySelector(".mascot-bubble").textContent = t("newsHint");
      cats.white.querySelector(".mascot-bubble").textContent = t("chatHint");
      sleepBtn.setAttribute("aria-label", state.asleep ? t("wake") : t("sleep"));
      sleepBtn.textContent = state.asleep ? "☀" : "☾";
      yarnBtn.setAttribute("aria-label", t("toss"));
      yarnBtn.title = t("toss") + " · " + t("hint");
      root.querySelector("#mascot-hint").textContent = t("hint");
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
    };
    const closePanels = () => { news.hidden = true; chat.hidden = true; };
    const hideBubbles = () => {
      cats.black.querySelector(".mascot-bubble").classList.remove("is-on");
      cats.white.querySelector(".mascot-bubble").classList.remove("is-on");
    };
    const clearYarn = () => {
      clearTimeout(state.yarnTimer);
      yarn.getAnimations?.().forEach((animation) => animation.cancel());
      yarn.hidden = true;
    };
    const halt = () => {
      clearYarn();
      clearTimeout(state.clickTimer);
      clearTimeout(state.scrollTimer);
      clearTimeout(guideTimer);
      state.scrollTimer = 0;
      for (const id of ids) stop(id);
    };
    const arrange = (initial = false) => {
      if (!active()) return;
      measureHome();
      clearYarn();
      for (const id of ids) {
        const cat = state[id];
        const delay = id === "black" ? 950 : 1850;
        if (initial || !cat.lane) {
          const seat = windowSeat(id);
          const dest = seat || destination(id, id === "black");
          stop(id);
          Object.assign(cat, dest);
          cat.trips = 0;
          cat.face = cat.x > width / 2 ? -1 : 1;
          paint(id);
          if (seat) watch(id);
          else schedule(id, delay);
        } else {
          if (cats[id].classList.contains("is-seated")) {
            const seat = windowSeat(id);
            if (seat && seat.y === cat.y && seat.x === cat.x) continue;
            if (seat) {
              move(id, seat, () => watch(id), false, true);
              continue;
            }
            cats[id].classList.remove("is-seated");
          }
          // Stay put after a scroll if the current spot is still safe.
          const dest = landing(cat.x, cat.y, state[other(id)]);
          if (dest.x === cat.x && dest.y === cat.y && (cat.motion || cat.timer)) {
            cat.lane = dest.lane;
            paint(id);
          } else move(id, dest, () => schedule(id, delay), false, true);
        }
      }
    };
    const queueMeasure = () => {
      clearTimeout(state.scrollTimer);
      if (active()) state.scrollTimer = setTimeout(() => {
        state.scrollTimer = 0;
        arrange();
      }, 180);
    };

    const pet = (id) => {
      const now = Date.now();
      const cat = state[id];
      if (!active() || now < cat.petCool) return;
      const invite = now - cat.petCool < 2000 && cat.petCool > 0;
      cat.petCool = now + 420;
      state.pettedAt = now;
      hideBubbles();
      clearTimeout(state.clickTimer);
      stop(id);
      const next = pick(PETS.filter((item) => item.pose !== cat.lastPet));
      cat.lastPet = next.pose;
      setPose(id, next.pose);
      mood(id, pick(next.icons));
      if (next.pose === "happy" || next.pose === "purr") cats[id].classList.add("is-heart");
      schedule(id, 2000);
      if (invite) {
        const pal = other(id);
        const side = state[pal].x < cat.x ? -1 : 1;
        move(pal, landing(cat.x + side * size(), cat.y, cat), () => {
          state[pal].face = cat.x > state[pal].x ? 1 : -1;
          paint(pal);
          setPose(pal, "purr");
          mood(pal, "♥");
          schedule(pal, 1800);
        });
      }
    };
    const callCat = (event) => {
      if (!active() || !lanes || event.defaultPrevented || !event.detail || event.button !== 0 ||
          event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
          event.target.closest(".mascot-root, a, button, input, select, label, textarea, [role=button], [contenteditable], .work-tile, .popular-card, .watch-guide") ||
          !window.getSelection().isCollapsed) return;
      const x = event.clientX - size() / 2;
      const y = event.clientY - size() * 0.9;
      const distance = (cat) => Math.hypot(cat.x - x, cat.y - y);
      const id = distance(state.black) <= distance(state.white) ? "black" : "white";
      const dest = landing(x, y, state[other(id)]);
      if (playWithToy(id, dest, true)) return;
      move(id, dest, () => {
        setPose(id, "happy");
        mood(id, "♥");
        schedule(id, 2200);
      }, false, true);
    };
    const toss = (from = yarnBtn) => {
      if (!active()) return;
      clearYarn();
      hideBubbles();
      const s = size();
      const x = rand(width * 0.28, width * 0.72);
      const y = rand(0.15, 0.76) * (height - s);
      const pair = landing(x - s, y, null, true);
      const left = pair || landing(x - s, y);
      const right = pair ? { ...pair, x: pair.x + s } : landing(left.x + s, left.y, left);
      const ballX = left.x + (right.x > left.x ? s : 0) - 14;
      const ballY = left.y + s - 32;
      yarn.style.transform = translate(ballX, ballY);
      yarn.hidden = false;
      const origin = from.getBoundingClientRect();
      yarn.animate(yarnArc(origin.left + origin.width / 2 - 14, origin.top + origin.height / 2 - 14, ballX, ballY), { duration: 650 });
      const first = state.black.x < state.white.x ? "black" : "white";
      for (const id of ids) {
        stop(id);
        setPose(id, "play");
        const chase = () => move(id, id === first ? left : right, () => {
          state[id].face = state[id].x + s / 2 < ballX + 14 ? 1 : -1;
          paint(id);
          setPose(id, "play");
          mood(id, id === first ? "✨" : "♥");
          schedule(id, 1900);
        }, false, true);
        state[id].timer = setTimeout(chase, id === first ? 120 : 290);
      }
      state.yarnTimer = setTimeout(clearYarn, 2300);
    };
    const setSleep = (asleep) => {
      halt();
      state.asleep = asleep;
      store(localStorage, SLEEP_KEY, asleep ? "1" : "0");
      cats.black.hidden = cats.white.hidden = yarnBtn.hidden = asleep;
      if (sillBall) sillBall.hidden = asleep;
      root.classList.toggle("is-asleep", asleep);
      festivals?.sync();
      if (asleep) closePanels();
      else arrange(true);
      applyCopy();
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
      state.clickTimer = setTimeout(() => { id === "black" ? openNews() : openChat(); }, 340);
    };

    root.addEventListener("click", (event) => {
      if (event.target.closest(".mascot-toggle")) return setSleep(!state.asleep);
      if (event.target.closest(".mascot-toss")) return toss();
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
        el.querySelector(".mascot-bubble").classList.remove("is-on");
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

    document.addEventListener("visibilitychange", () => {
      state.paused = document.hidden;
      festivals?.sync();
      root.classList.toggle("is-paused", state.paused);
      if (state.paused) halt();
      else arrange();
    });
    document.addEventListener("click", callCat);
    document.getElementById("apple-watch")?.addEventListener("toggle", queueMeasure);
    addEventListener("scroll", queueMeasure, { passive: true });
    addEventListener("resize", queueMeasure);
    reduced.addEventListener("change", () => { festivals?.sync(); queueMeasure(); });
    const observer = new MutationObserver(queueMeasure);
    for (const list of document.querySelectorAll("#works-list, #popular-list")) {
      observer.observe(list, { childList: true });
    }
    const day = document.querySelector(".day");
    if (day) {
      sillBall?.addEventListener("click", () => toss(sillBall));
      // Let the nearest available cat point out the chosen work. Never interrupt
      // a toy chase or move under the cursor while someone is using a link.
      const free = id => !state[id].motion && !stage.querySelector('[data-for-cat="' + id + '"]');
      const guide = (node, scene) => {
        if (!active() || reduced.matches || !news.hidden || !chat.hidden || !yarn.hidden ||
            !node.isConnected || state.scrollTimer) return;
        const box = node.getBoundingClientRect();
        if (box.top >= height || box.bottom <= 0) return;
        const s = size(), x = box.left + (box.width - s) / 2;
        const y = box.top >= s + 10 ? box.top - s : box.bottom;
        const distance = id => Math.hypot(state[id].x - x, state[id].y - y);
        const id = ids.filter(free).sort((a,b) => distance(a) - distance(b))[0];
        if (!id) return;
        const seat = scene && windowSeat(id);
        const dest = seat || landing(x, y, state[other(id)]);
        move(id, dest, () => {
          if (seat) {
            watch(id);
            const tilt = day.dataset.current === "morning" ? -9 : 8;
            cats[id].querySelector(".mascot-art").animate([
              {rotate:"0deg"}, {rotate:tilt + "deg"}, {rotate:"0deg"}
            ], { duration: 850, easing:"ease-in-out" });
            return;
          }
          state[id].face = x > dest.x ? 1 : -1;
          paint(id);
          setPose(id, "happy");
          schedule(id, 2300);
        }, false, true);
      };
      day.addEventListener("studiochange", () => {
        clearTimeout(guideTimer);
        guideTimer = setTimeout(() => guide(day, true), 270);
      });
      const previewWork = event => {
        if (event.type === "pointerover" && event.pointerType !== "mouse") return;
        const tile = event.target.closest(".popular-card, .work-tile, .moment .primary");
        if (!tile || tile.contains(event.relatedTarget)) return;
        clearTimeout(guideTimer);
        guideTimer = setTimeout(() => {
          if (tile.matches(":hover,:focus-within") && !tile.closest("[inert]")) guide(tile, false);
        }, 620);
      };
      document.addEventListener("pointerover", previewWork);
      document.addEventListener("focusin", previewWork);
      document.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse" || !active() || reduced.matches) return;
        for (const id of ids) {
          const cat = state[id], dx = event.clientX - cat.x - size() / 2;
          if (!cat.motion && cats[id].dataset.pose === "idle" && Math.abs(dx) > 26 &&
              Math.hypot(dx, event.clientY - cat.y) < 280 && cat.face !== Math.sign(dx)) {
            cat.face = Math.sign(dx);
            cats[id].style.setProperty("--face", cat.face);
          }
        }
      }, {passive:true});
      import("/mascot-walk.js?v=1").then(module => { drawStride = module.drawStride; })
        .catch(() => { /* Keep the original walk frames as a fallback. */ });
      observer.observe(day, { attributeFilter: ["data-current"] });
      import("/festivals.js?v=window1").then(({ installFestivals }) => {
        festivals = installFestivals({ stage, day, active, reduced });
        festivals.sync();
      }).catch(() => { /* The cats can still play without seasonal art. */ });
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        clearTimeout(state.clickTimer);
        closePanels();
      }
    });
    if (window.I18n && I18n.onApply) I18n.onApply(applyCopy);
    setSleep(state.asleep);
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
      link.href = "/mascot.css?v=window1";
      link.onload = boot;
      link.onerror = boot;
      document.head.appendChild(link);
    }, { timeout: 2000 });
  };
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
})();
