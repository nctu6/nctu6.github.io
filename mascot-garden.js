(() => {
  const COPY = {
    "zh-Hant": { back: "返回作品集", toss: "丟毛線球", title: "黑白貓的後花園" },
    en: { back: "Back", toss: "Toss Yarn", title: "Black & White Cat Backyard Garden" },
    ja: { back: "戻る", toss: "毛糸玉", title: "黒猫と白猫のお庭" },
  };
  const SCENERY = `<svg class="garden-svg" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">
<rect width="1200" height="800" fill="#14182c"/>
<path d="M0 470 C180 430 280 500 430 468 C620 428 760 510 920 470 C1040 442 1140 468 1200 456 L1200 800 L0 800Z" fill="#2a3d34"/>
<path d="M0 530 C160 500 300 560 470 528 C680 490 820 560 1200 520 L1200 800 L0 800Z" fill="#314a3a"/>
<path d="M0 610 C220 575 380 640 560 608 C780 568 960 640 1200 600 L1200 800 L0 800Z" fill="#3b5a42"/>
</svg>
<div class="garden-moon" aria-hidden="true"></div>
<span class="garden-star s1"></span><span class="garden-star s2"></span><span class="garden-star s3"></span><span class="garden-star s4"></span><span class="garden-star s5"></span>
<div class="garden-hill h1" aria-hidden="true"></div>
<div class="garden-hill h2" aria-hidden="true"></div>
<div class="garden-hill h3" aria-hidden="true"></div>
<div class="garden-art fence" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
<div class="garden-art shed" aria-hidden="true"><em></em><strong></strong><u></u><u></u></div>
<div class="garden-art tree" aria-hidden="true"><i></i><b class="p1"></b><b class="p2"></b><b class="p3"></b></div>
<div class="garden-bush left" aria-hidden="true"></div>
<div class="garden-bush right" aria-hidden="true"></div>
<span class="garden-flower f1"></span><span class="garden-flower f2"></span><span class="garden-flower f3"></span>`;

  let host = null;
  let root = null;
  let yarn = { x: 0, y: 0, busy: false };
  let plats = [];
  let timers = [];

  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const copy = () => COPY[host.lang()] || COPY.en;

  const groundY = () => host.groundY();
  const size = () => host.size();

  const measure = () => {
    if (!root) return;
    plats = [];
    root.querySelectorAll("[data-plat]").forEach((node) => {
      const rect = node.getBoundingClientRect();
      plats.push({
        id: node.dataset.plat,
        left: rect.left,
        right: rect.right,
        top: rect.top,
        kind: node.dataset.plat === "ground" ? "ground" : "garden",
      });
    });
    host.state.plats = plats;
  };

  const platAt = (x, y) => {
    let best = plats.find((plat) => plat.id === "ground") || plats[0];
    for (const plat of plats) {
      if (x >= plat.left && x <= plat.right && y >= plat.top - 28 && y <= plat.top + 36) best = plat;
    }
    return best;
  };

  const stand = (plat) => (plat.id === "ground" ? groundY() : Math.max(8, plat.top - size() + 6));
  const clamp = (plat, x) => Math.max(plat.left + 4, Math.min(plat.right - size() - 4, x));

  const go = async (id, plat, x) => {
    const destX = clamp(plat, x);
    const destY = stand(plat);
    if (host.state[id].plat === plat.id) return host.walkTo(id, destX, 40, destY);
    const from = plats.find((item) => item.id === host.state[id].plat) || plats[0];
    const edge = clamp(from, destX);
    const walkMs = Math.abs(edge - host.state[id].x) > 6 ? host.walkTo(id, edge, 40) : 0;
    if (walkMs) await host.wait(walkMs + 40);
    host.state[id].plat = plat.id;
    return host.jumpTo(id, destX, destY, plat.id);
  };

  const nearest = (x, y) => {
    const db = Math.hypot(host.state.black.x - x, host.state.black.y - y);
    const dw = Math.hypot(host.state.white.x - x, host.state.white.y - y);
    return db <= dw ? "black" : "white";
  };

  const paw = (x, y) => {
    const mark = document.createElement("span");
    mark.className = "garden-paw";
    mark.textContent = "🐾";
    mark.style.setProperty("--x", x - 12 + "px");
    mark.style.setProperty("--y", y - 12 + "px");
    root.appendChild(mark);
    later(() => mark.remove(), 700);
  };

  const placeYarn = (x, y) => {
    yarn.x = x; yarn.y = y;
    const ball = root.querySelector(".garden-yarn");
    ball.style.setProperty("--x", x + "px");
    ball.style.setProperty("--y", y + "px");
  };

  const toss = async () => {
    if (!root || yarn.busy || host.state.asleep) return;
    yarn.busy = true;
    const ball = root.querySelector(".garden-yarn");
    const x0 = yarn.x, y0 = yarn.y;
    const x1 = Math.max(48, Math.min(innerWidth - 80, innerWidth * (0.22 + Math.random() * 0.56)));
    const ground = plats.find((plat) => plat.id === "ground");
    const y1 = (ground ? ground.top : innerHeight - 80) - 28;
    const peak = Math.min(y0, y1) - 90;
    ball.animate(
      [
        { transform: `translate3d(${x0}px, ${y0}px, 0)` },
        { transform: `translate3d(${(x0 + x1) / 2}px, ${peak}px, 0)` },
        { transform: `translate3d(${x0 + (x1 - x0) * 0.72}px, ${y1 - 36}px, 0)` },
        { transform: `translate3d(${x1}px, ${y1}px, 0)` },
      ],
      { duration: host.reduced.matches ? 420 : 980, easing: "cubic-bezier(.2,.6,.3,1)", fill: "forwards" }
    );
    later(() => {
      placeYarn(x1, y1);
      ball.getAnimations().forEach((anim) => anim.cancel());
    }, host.reduced.matches ? 420 : 980);
    const chase = async (id, delay) => {
      await host.wait(delay);
      if (!host.state.garden) return;
      const plat = ground || plats[0];
      host.state[id].plat = plat.id;
      const ms = host.jumpTo(id, clamp(plat, x1 + (id === "black" ? -18 : 22)), stand(plat), plat.id);
      await host.wait(ms + 40);
      if (!host.state.garden) return;
      host.idle(id);
      host.setPose(id, "play");
      host.mood(id, id === "black" ? "✨" : "♥");
    };
    chase("black", 80);
    chase("white", 180);
    later(() => {
      yarn.busy = false;
      host.clearMood();
      host.idle("black");
      host.idle("white");
    }, 2200);
  };

  const applyCopy = () => {
    if (!root) return;
    const text = copy();
    root.querySelector(".garden-back").textContent = text.back;
    root.querySelector(".garden-toss").textContent = "🧶 " + text.toss;
    root.setAttribute("aria-label", text.title);
  };

  const ensure = () => {
    if (root) return;
    root = document.createElement("div");
    root.className = "mascot-garden";
    root.hidden = true;
    root.innerHTML = `${SCENERY}
<div class="garden-plat ground" data-plat="ground"></div>
<div class="garden-plat fence" data-plat="fence"></div>
<div class="garden-plat shed" data-plat="shed"></div>
<div class="garden-plat tree1" data-plat="tree1"></div>
<div class="garden-plat tree2" data-plat="tree2"></div>
<div class="garden-plat tree3" data-plat="tree3"></div>
<button class="garden-yarn" type="button" aria-label="yarn">🧶</button>
<div class="garden-hud">
<button class="garden-back" type="button"></button>
<button class="garden-toss" type="button"></button>
</div>`;
    host.root.querySelector(".mascot-stage").prepend(root);
    if (!document.getElementById("mascot-garden-css")) {
      const style = document.createElement("style");
      style.id = "mascot-garden-css";
      style.textContent = `.mascot-garden{position:fixed;inset:0;z-index:1;background:#14182c;overflow:hidden;}
.mascot-garden[hidden]{display:none!important;}
.garden-svg{position:absolute;inset:0;width:100%;height:100%;}
.garden-moon{position:absolute;top:8%;right:8%;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff6d8,#e7d7a2);}
.garden-star{position:absolute;width:4px;height:4px;border-radius:50%;background:#f4f0d8;animation:garden-twinkle 2.8s ease-in-out infinite;}
.garden-star.s1{top:9%;left:12%;}.garden-star.s2{top:16%;left:28%;animation-delay:.6s;}.garden-star.s3{top:7%;left:48%;}
.garden-star.s4{top:14%;left:66%;animation-delay:.9s;}.garden-star.s5{top:20%;left:82%;}
.garden-hill{position:absolute;left:-8%;right:-8%;border-radius:50% 50% 0 0;}
.garden-hill.h1{bottom:28%;height:28%;background:#2a3d34;}
.garden-hill.h2{bottom:16%;height:26%;background:#314a3a;}
.garden-hill.h3{bottom:0;height:24%;background:#3b5a42;}
.garden-art{position:absolute;pointer-events:none;}
.garden-art.fence{left:6%;bottom:22%;width:22%;height:18%;}
.garden-art.fence i{position:absolute;bottom:0;width:12%;height:78%;background:#2c241c;border-radius:3px;}
.garden-art.fence i:nth-child(1){left:8%;}.garden-art.fence i:nth-child(2){left:44%;}.garden-art.fence i:nth-child(3){left:80%;}
.garden-art.fence b{position:absolute;left:0;right:0;top:18%;height:14%;background:#6b4a2e;border-radius:4px;}
.garden-art.shed{left:36%;bottom:22%;width:18%;height:24%;}
.garden-art.shed em{position:absolute;left:0;right:0;top:0;height:38%;background:#7a4a38;clip-path:polygon(50% 0,100% 100%,0 100%);}
.garden-art.shed strong{position:absolute;left:8%;right:8%;bottom:0;height:64%;background:#8d5a40;border-radius:4px;}
.garden-art.shed u{position:absolute;bottom:28%;width:16%;height:16%;background:#f0d48a;border-radius:2px;text-decoration:none;}
.garden-art.shed u:nth-of-type(1){left:18%;}.garden-art.shed u:nth-of-type(2){right:18%;}
.garden-art.tree{right:8%;bottom:18%;width:16%;height:52%;}
.garden-art.tree i{position:absolute;left:42%;bottom:0;width:16%;height:100%;background:#6a4a2c;border-radius:6px;}
.garden-art.tree b{position:absolute;left:8%;right:8%;height:8%;background:#8a6238;border-radius:6px;}
.garden-art.tree .p1{bottom:28%;}.garden-art.tree .p2{bottom:48%;left:16%;right:16%;}.garden-art.tree .p3{bottom:68%;left:24%;right:24%;}
.garden-bush{position:absolute;bottom:12%;width:14%;height:8%;border-radius:50%;background:#3f6a45;}
.garden-bush.left{left:6%;}.garden-bush.right{right:6%;}
.garden-flower{position:absolute;bottom:10%;width:10px;height:10px;border-radius:50%;background:#e7a0b4;}
.garden-flower.f1{left:24%;}.garden-flower.f2{left:58%;background:#f0c36a;}.garden-flower.f3{left:72%;background:#d9a0e0;}
.garden-plat{position:absolute;pointer-events:none;}
.garden-plat.ground{left:0;right:0;bottom:0;height:22%;}
.garden-plat.fence{left:6%;bottom:29%;width:22%;height:8%;}
.garden-plat.shed{left:36%;bottom:38%;width:18%;height:8%;}
.garden-plat.tree1{right:8%;bottom:30%;width:16%;height:8%;}
.garden-plat.tree2{right:8%;bottom:41%;width:16%;height:8%;}
.garden-plat.tree3{right:8%;bottom:51%;width:16%;height:8%;}
.garden-yarn{position:absolute;left:0;top:0;width:48px;height:48px;border:0;background:none;font-size:32px;transform:translate3d(var(--x,40vw),var(--y,70vh),0);z-index:3;cursor:pointer;}
.garden-hud{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));left:12px;right:12px;display:flex;justify-content:space-between;gap:8px;z-index:4;}
.garden-back,.garden-toss{min-height:44px;padding:8px 14px;border:1px solid #3a4560;border-radius:999px;background:#1b2233;color:#f1f3fc;font:600 14px/1.2 var(--sans);}
.garden-paw{position:absolute;left:0;top:0;font-size:22px;pointer-events:none;animation:garden-paw .7s ease-out forwards;transform:translate3d(var(--x,0px),var(--y,0px),0);}
.mascot-root.is-paused .garden-star,.mascot-root.is-paused .garden-paw{animation-play-state:paused!important;}
@keyframes garden-twinkle{50%{opacity:.35;}}
@keyframes garden-paw{0%{opacity:0;transform:translate3d(var(--x,0px),var(--y,0px),0) scale(.6);}30%{opacity:1;}100%{opacity:0;transform:translate3d(var(--x,0px),calc(var(--y,0px) - 18px),0) scale(1.1);}}
@media (max-width:639px){
.garden-art.fence,.garden-plat.fence{left:4%;width:34%;}
.garden-art.shed,.garden-plat.shed{left:38%;width:28%;}
.garden-art.tree,.garden-plat.tree1,.garden-plat.tree2,.garden-plat.tree3{right:4%;width:28%;}
.garden-moon{width:56px;height:56px;}
}
@media (prefers-reduced-motion:reduce){.garden-star,.garden-paw{animation:none!important;}}`;
      document.head.appendChild(style);
    }

    root.addEventListener("click", (event) => {
      if (event.target.closest(".garden-back")) return close();
      if (event.target.closest(".garden-toss") || event.target.closest(".garden-yarn")) return toss();
      if (event.target.closest(".mascot-cat")) return;
      const x = event.clientX, y = event.clientY;
      paw(x, y);
      measure();
      const plat = platAt(x, y);
      const id = nearest(x, y);
      go(id, plat, x - size() / 2);
    });
  };

  const open = (api) => {
    host = api;
    ensure();
    applyCopy();
    root.hidden = false;
    host.setGarden(true);
    measure();
    const ground = plats.find((plat) => plat.id === "ground") || plats[0];
    host.state.black.plat = "ground";
    host.state.white.plat = "ground";
    host.state.black.x = clamp(ground, innerWidth * 0.22);
    host.state.white.x = clamp(ground, innerWidth * 0.62);
    host.state.black.y = stand(ground);
    host.state.white.y = stand(ground);
    host.paint("black");
    host.paint("white");
    placeYarn(innerWidth * 0.46, stand(ground) - 8);
  };

  const close = () => {
    if (!root || !host) return;
    clearTimers();
    yarn.busy = false;
    root.hidden = true;
    host.state.black.plat = "ground";
    host.state.white.plat = "ground";
    host.setGarden(false);
    host.measureHome();
    host.state.black.y = host.groundY();
    host.state.white.y = host.groundY();
    host.paint("black");
    host.paint("white");
  };

  const resize = () => {
    if (!root || root.hidden) return;
    measure();
    for (const id of ["black", "white"]) {
      const plat = plats.find((item) => item.id === host.state[id].plat) || plats[0];
      host.state[id].x = clamp(plat, host.state[id].x);
      host.state[id].y = stand(plat);
      host.paint(id);
    }
  };

  window.MascotGarden = { open, close, resize };
})();
