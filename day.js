// The first scene and all destinations are server-rendered. This controller is local only.
(() => {
  const root = document.querySelector(".day");
  const tour = document.body.classList.contains("tour");
  const lang = document.documentElement.lang;
  const copy = {
    en: { pause:"Pause", replay:"Replay", play:"Play", soundOff:"Sound off", soundOn:"Sound on", noAudio:"No audio" },
    ja: { pause:"一時停止", replay:"もう一度", play:"再生", soundOff:"音楽オフ", soundOn:"音楽オン", noAudio:"再生できません" },
    "zh-Hant": { pause:"暫停", replay:"重播", play:"播放", soundOff:"音樂關", soundOn:"音樂開", noAudio:"無法播放" }
  }[lang] || { pause:"暫停", replay:"重播", play:"播放", soundOff:"音樂關", soundOn:"音樂開", noAudio:"無法播放" };
  const slides = [...root.querySelectorAll(".moment")];
  const buttons = [...root.querySelectorAll(".chapter")];
  const screen = root.querySelector(".screen");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const small = matchMedia("(max-width: 740px)");
  const langLinks = [...document.querySelectorAll(".tour-language")];
  const play = document.querySelector(".play");
  const progress = document.querySelector(".track progress");
  const clock = document.querySelector(".clock");
  const total = 68;
  const start = index => total * index / slides.length;
  let active = 0, elapsed = 0, running = false, started = 0, frame = 0;
  let visible = true, entered = performance.now(), lastDraw = 0;
  let audio, master, soundTimer;

  function select(index, announce = true) {
    active = (index + slides.length) % slides.length;
    const slide = slides[active];
    root.dataset.current = slide.dataset.key;
    slides.forEach((el,i) => el.toggleAttribute("inert",i !== active));
    buttons.forEach((el,i) => el.setAttribute("aria-pressed", String(i === active)));
    if (tour) {
      const hash = "#" + slide.dataset.key;
      if (announce) history.replaceState(null, "", hash);
      langLinks.forEach((link) => { link.hash = hash; });
    }
    if (announce) root.querySelector(".day-status").textContent =
      buttons[active].querySelector("time").textContent + " " + slide.querySelector("h2").textContent;
    entered = performance.now();
    size();
  }

  // The light thread is a transparent layer. Stop drawing when still, hidden or off-screen.
  function size() {
    if (!ctx) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    paint(0);
    schedule();
  }
  function paint(t) {
    if (!ctx) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    ctx.clearRect(0,0,w,h);
    const x0 = small.matches ? 0 : .2;
    const pos = (u,i) => {
      const a = (u-x0)/(1-x0);
      const wave = Math.sin(a*9.4 + .08*i - t*.45) * Math.sin(a*Math.PI);
      return h*((active === 0 ? .54 : .67)+wave*(.092+i*.004)+i*.006);
    };
    const shine = ctx.createLinearGradient(w*x0,0,w,0);
    shine.addColorStop(0,"#f9cfec00");
    shine.addColorStop(.32,"#fff7e954");
    shine.addColorStop(.65,"#fffbdd8f");
    shine.addColorStop(1,"#eddefa00");
    ctx.strokeStyle = shine;
    ctx.lineWidth = .9;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 108; k++) {
        const u = x0 + (1-x0)*k/108;
        ctx.lineTo(w*u, pos(u,i));
      }
      ctx.stroke();
    }
    for (let i=1; i<=36; i++) {
      const f = (i*.618 + t*.055) % 1;
      const u = x0+(1-x0)*f;
      const y = pos(u, i%13-6) + h*.085*Math.cos(i*1.7+t*.7);
      ctx.fillStyle = "rgba(255,250,212," + Math.sin(f*Math.PI)*.9 + ")";
      ctx.beginPath();
      ctx.arc(u*w,y,i%4===0?1.9:1.05,0,2*Math.PI);
      ctx.fill();
    }
  }

  function transport() {
    if (!tour) return;
    progress.value = elapsed;
    const sec = Math.floor(elapsed);
    clock.textContent = "0"+Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")+" / 01:08";
    play.setAttribute("aria-pressed",String(running));
    play.textContent = running ? copy.pause :
      elapsed >= total ? copy.replay : copy.play;
  }
  function stop() {
    running = false;
    transport();
  }
  function choose(i, announce = true) {
    running = false;
    select(i, announce);
    elapsed = start(active);
    transport();
  }
  function draw(now) {
    frame = 0;
    if (running) {
      const second = Math.floor(elapsed);
      elapsed = Math.min(total,Math.max(elapsed,(now-started)/1000));
      const i = Math.min(slides.length-1, Math.floor(elapsed*slides.length/total));
      if (i !== active) select(i);
      if (elapsed >= total) stop();
      else {
        progress.value = elapsed;
        if (Math.floor(elapsed) !== second) transport();
      }
    }
    if (!reduced.matches && now-lastDraw > (small.matches?50:33)) {
      lastDraw = now;
      const t = Math.min((now-entered)/1000, 8);
      paint(t - t*t/16);
    }
    schedule();
  }
  function schedule() {
    if (!frame && !document.hidden && visible && (running || (!reduced.matches && performance.now()-entered<8000)))
      frame = requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && running) stop();
    schedule();
  }).observe(screen);
  new ResizeObserver(size).observe(screen);
  reduced.addEventListener("change", () => {
    root.style.removeProperty("--pan");
    root.style.removeProperty("--lift");
    stop();
    size();
  });
  screen.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || reduced.matches || small.matches) return;
    const box = screen.getBoundingClientRect();
    root.style.setProperty("--pan", (0.5-(e.clientX-box.left)/box.width)*16+"px");
    root.style.setProperty("--lift",(0.5-(e.clientY-box.top)/box.height)*10+"px");
  });
  screen.addEventListener("pointerleave", () => {
    root.style.removeProperty("--pan");
    root.style.removeProperty("--lift");
  });
  buttons.forEach((b,i)=>b.addEventListener("click",()=>choose(i)));
  screen.addEventListener("focusin",()=>{ if (running) stop(); });
  let touch;
  screen.addEventListener("touchstart",e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  screen.addEventListener("touchend",e=>{
    if (!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.6) choose(active+(dx<0?1:-1));
    touch=null;
  },{passive:true});
  document.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey || !["ArrowRight","ArrowLeft"].includes(e.key))return;
    if(!tour && !e.target.matches(".chapter"))return;
    e.preventDefault();
    choose(active+(e.key==="ArrowRight"?1:-1));
    if(e.target.matches(".chapter"))buttons[active].focus({preventScroll:true});
  });
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){stop();silence();}
    else schedule();
  });
  if (!tour) {size();return;}
  const fromHash = () => choose(Math.max(0,slides.findIndex(s=>"#"+s.dataset.key===location.hash)),false);
  fromHash();
  window.addEventListener("hashchange",fromHash);
  document.querySelector(".previous").onclick=()=>choose(active-1);
  document.querySelector(".next").onclick=()=>choose(active+1);
  play.onclick=()=>{
    if (running) return stop();
    if (elapsed>=total) choose(0);
    running=true;
    started=performance.now()-elapsed*1000;
    transport(); schedule();
  };
  // A user gesture is required for audio. Each chapter uses a different chord.
  const sound = document.querySelector(".sound");
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) sound.hidden = true;
  function silence() {
    if (!audio) return;
    clearInterval(soundTimer);
    const closing = audio;
    master.gain.setTargetAtTime(0,closing.currentTime,.025);
    setTimeout(()=>closing.close().catch(()=>{}),160);
    audio=null;
    sound.setAttribute("aria-pressed","false");
    sound.textContent=copy.soundOff;
  }
  function chime() {
    const rootNote=[50,55,52,48,53,45,50][active];
    [0,7,12,16,19].forEach((interval,i)=>{
      const note=audio.createOscillator(), envelope=audio.createGain();
      const when=audio.currentTime+i*.31;
      note.frequency.value=440*2**((rootNote+interval-69)/12);
      envelope.gain.setValueAtTime(0,when);
      envelope.gain.linearRampToValueAtTime(.045,when+.18);
      envelope.gain.exponentialRampToValueAtTime(.0001,when+3.5);
      note.connect(envelope).connect(master);
      note.start(when); note.stop(when+3.6);
    });
  }
  sound.onclick=async()=>{
    if(audio) return silence();
    try {
      const current = audio = new Audio();
      master=audio.createGain();
      master.connect(audio.destination);
      await current.resume();
      if (audio!==current) return;
      sound.setAttribute("aria-pressed","true");
      sound.textContent=copy.soundOn;
      chime();
      soundTimer=setInterval(chime,4200);
    } catch {
      silence();
      sound.textContent=copy.noAudio;
    }
  };
  window.addEventListener("pagehide",silence);
})();
