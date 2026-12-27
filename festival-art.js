// Original, transparent cut-paper shapes. Coordinates for small props are
// centred at (0, 0) so a cat can strike the exact same shape seen in the sky.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const at = (x, y, scale, art, tilt = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${scale})">${art}</g>`;
const svg = (body, box = "-32 -32 64 64") =>
  `<svg viewBox="${box}" focusable="false" aria-hidden="true">${body}</svg>`;
const sparkle = '<path fill="currentColor" d="M0-29 Q3-3 24 0Q3 3 0 29Q-3 3-24 0Q-3-3 0-29"/>';
const star = `<path fill="#ffbf54" stroke="#fff0ac" stroke-width="3" stroke-linejoin="round" d="M0-27 8-10 27-7 14 6 17 24 0 15-17 24-14 6-27-7-8-10Z"/>
  <path fill="#fff3ad" d="M0-25V0L-25-7-7-9ZM0 0 25-7 13 6 16 22Z"/>`;
const heart = `<path fill="#fa638b" stroke="#ffd0df" stroke-width="2" d="M0 25C-59-13-11-39 0-17 11-39 59-13 0 25"/>
  <path fill="#ffafbf" d="M0 21C-52-13-11-34 0-14Z"/><path fill="none" stroke="#fff6f1" stroke-width="4" stroke-linecap="round" d="M-19-9q1-6 7-6"/>`;
const blossom = repeat(5, i => at(0, 0, 1, '<path d="M0 2C-30-25-2-35 0-24 2-35 30-25 0 2" fill="currentColor"/>', i*72)) + '<circle r="6" fill="#ffdc6b"/>';
const coin = `<path d="M0-25a25 25 0 1 1-.01 0M-7-7V7H7V-7Z" fill="#ffbd38" fill-rule="evenodd" stroke="#fff4b8" stroke-width="4"/>
  <circle r="19" fill="none" stroke="#cf691d" stroke-width="2"/>`;
const lantern = `<path stroke="#ffc85e" stroke-width="2" d="M0 14V35M-3 24-4 34M3 24 4 34"/><circle cy="22" r="3.5" fill="#e44939"/><path fill="#ffd671" d="M-11-26h22v7h-22ZM-10 14h20v6h-20Z"/>
  <ellipse cy="-3" rx="27" ry="20" fill="#d02737"/><ellipse cy="-3" rx="18" ry="20" fill="#fc5142"/>
  <ellipse cy="-3" rx="9" ry="20" fill="#ff9251"/><path stroke="#ffe599" fill="none" d="M-21-15Q0-21 21-15M-21 10Q0 15 21 10"/>`;
const skyLamp = `<path fill="#ff9651" d="M-21-20Q0-33 21-20L13 21H-13Z"/><path fill="#e85438" d="M-21-20-10-22-7 21H-13ZM21-20 10-22 7 21H13Z"/>
  <path fill="#ffdc7b" d="M-10-22Q0-26 10-22L6 20H-6Z"/><ellipse rx="13" ry="4" cy="21" fill="#8c3523"/><path fill="#fff8cf" d="M0 23Q-9 22 0 9Q9 22 0 23"/>`;
const leaf = '<path d="M-27 23Q-19-26 28-23Q20 22-27 23" fill="#59d5a6"/><path d="M-27 23 28-23Q20 22-27 23" fill="#168c7a"/>';
const dumpling = `<path d="M-27 12-3-23Q1-29 7-23L28 10Q31 16 24 19L-5 25-25 19Q-30 17-27 12" fill="#42b789" stroke="#c7f5a6" stroke-width="2"/>
  <path d="m-26 15 28-39-7 47Z" fill="#8fd76b"/><path d="M-24 18 21 2 27 15-4 24Z" fill="#137873"/>
  <path d="M-22 5 25 16M-16 0 26 13M0-23-7 23" stroke="#ffe78f" fill="none" stroke-width="3"/>`;
const cake = `<circle r="27" fill="#c16829"/><circle cy="-3" r="23" fill="#eca440" stroke="#ffe4a4" stroke-width="7" stroke-dasharray="6 3"/>
  <g fill="none" stroke="#a95320" stroke-width="2.4">${repeat(6,i=>at(0,-2,1,'<ellipse cy="-10" rx="4" ry="7"/>',60*i))}</g>`;
const bat = `<path fill="#231a45" stroke="#c9abff" stroke-linejoin="round" stroke-width="2" d="M-30-15Q-17-17-7-5L-8-15-2-10H2L8-15 7-5Q17-17 30-15Q23-7 28 3Q18-1 18 9Q8 4 0 19Q-8 4-18 9Q-18-1-28 3Q-23-7-30-15Z"/>
  <path fill="#ffbd50" d="M-7-4-1-2-4 1ZM7-4 1-2 4 1Z"/>`;
const flake = `<g fill="none" stroke="#e0f9ff" stroke-width="4" stroke-linecap="round">
  ${repeat(6, i => at(0,0,1,'<path d="M0 0V-28M-7-21 0-14 7-21"/>',60*i))}</g>`;
const bauble = `<path d="M-6-24h12v8H-6Z" fill="#fbdb81"/><circle cy="3" r="21" fill="#c72e4b"/><path fill="#fa6463" d="M0-18a21 21 0 0 0 0 42Z"/>
  <path d="M-20 0-10 6 0 0 10 6 20 0M-18 10H18" fill="none" stroke="#ffe497" stroke-width="3"/>`;

// One illustration sits between the current sky and the original foreground.
function firework(x, y, scale, color, alternate) {
  const rays = repeat(24, i => {
    const length = [83, 61, 76, 52][i%4];
    return at(0, 0, 1, `<path d="M0-15Q-2-${length-20} 2-${length}" fill="none" stroke="${i%2 ? color : '#ffe6ac'}" stroke-width="${i%3 ? 2 : 4}" stroke-linecap="round"/>
      <circle cx="3" cy="-${length+10}" r="2.5" fill="${color}"/>`, 15*i);
  });
  return at(x, y, scale, `<g class="festival-bloom${alternate ? ' late' : ''}">${rays}${at(0, 0, .65, sparkle)}</g>`);
}
function hanging(x, y, size, prop, start = 0) {
  return `<path d="M${x} ${start}V${y}" stroke="#ffe59c" stroke-width="1.8"/>` + at(x,y,size,prop);
}
function garland() {
  const pine = `<path stroke="#154f45" stroke-width="6" d="M-42 0H42"/>` +
    repeat(10, i => at(i*8-36,0,.76+(i%3)*.16,`<path d="M-3 0Q10-23 22-24L7 0 23 23Q9 22-3 0" fill="${["#1e765d","#30a080","#176554"][i%3]}"/>`));
  const holly = '<circle r="6" cx="-6" fill="#f04555"/><circle r="5" cx="4" fill="#ff786b"/><circle r="6" cy="8" fill="#cd203f"/>';
  return repeat(9, i=>at(i*80, 9+Math.cos(i*.78)*14, 1.2,pine,i%2?8:-9))
    + repeat(5,i=>at(i*134+56,19+Math.cos(i*1.5)*10,1,holly))
    + hanging(114,88,1.25,bauble) + hanging(192,55,.77,star) + hanging(487,64,.9,star)
    + hanging(556,113,1.5,bauble);
}
function waves() {
  const crest = '<path d="M-60 0a60 60 0 0 1 120 0v24H-60Z" fill="currentColor"/>' +
    repeat(5, i=>`<path d="M-${10+i*10} 0a${10+i*10} ${10+i*10} 0 0 1 ${20+i*20} 0" fill="none" stroke="#baffed" stroke-opacity=".55" stroke-width="3"/>`);
  return repeat(3, row => `<g color="${["#59cabe","#16969e","#12607d"][row]}">` +
    repeat(7,i=>at(i*120 - (row%2)*60,324+row*38,1,crest)) + '</g>');
}
const moon = `<circle r="100" fill="#ffde78" opacity=".13"/><circle r="84" fill="#ffe297" opacity=".24"/>
  <circle r="73" fill="#ffdc82"/><circle cx="-5" cy="-5" r="67" fill="#fff1b6"/>
  <path fill="#e7a344" d="M-42 57Q-45 29-20 20Q-35 1-12-10Q-12-46 0-53Q9-46 0-12Q17-50 27-43Q31-34 9-6Q37 14 9 24Q32 31 26 57Z"/>
  <circle r="3.6" cx="9" cy="6" fill="#80473a"/><circle r="10" cx="-39" cy="39" fill="#fffcdb"/>`;
const cloud = '<path fill="none" stroke="#ffe5ae" stroke-width="4" stroke-linecap="round" d="M-76 4H72Q58-17 35-9Q20-41-8-21Q-19-8-28-11Q-42-18-53 4M-23 16H92"/>';
const pumpkin = `<path stroke="#559978" stroke-width="7" fill="none" d="M0-15Q-5-29 9-28"/><ellipse rx="29" ry="21" fill="#ef6b27"/><ellipse rx="17" ry="23" fill="#ff9d38"/>
  <path fill="#40203d" d="M-20-2-14-12-6-2ZM20-2 14-12 6-2ZM-18 5-7 9-7 6H-2V10L13 6Q1 24-18 5"/>`;

const themes = {
  "new-year": {
    glow:"#b577fe", prop:star, dust:sparkle, pose:"play", reaction:"firework",
    sky:() => firework(169,111,1.04,"#ff9dc7") + firework(549,162,.74,"#fff6ac",true)
      + firework(294,58,.38,"#93efff",true),
  },
  spring: {
    glow:"#ff4c36", prop:coin, dust:blossom, pose:"happy", reaction:"flip",
    sky:() => '<path d="M0-4Q320 102 640-4" stroke="#ffcd72" stroke-width="3" fill="none"/>'
      + [[123,119,1.47],[192,85,.83],[518,86,1],[575,150,1.82]].map(([x,y,s])=>
        hanging(x,y,s,lantern,212*x/640*(1-x/640)-4)).join("") + at(490,176,.51,blossom),
  },
  lantern: {
    glow:"#ff9148", prop:skyLamp, dust:skyLamp, pose:"blep", reaction:"float",
    sky:() => [[84,188,1.2],[161,86,1.78],[292,113,.55],[453,68,.7],[522,137,1.17],[581,219,1.65]]
      .map(([x,y,s])=>at(x,y,s,`<g class="festival-sway">${skyLamp}</g>`,x%3*7-7)).join(""),
  },
  hearts: {
    glow:"#ff528e", prop:heart, dust:heart, pose:"purr", reaction:"float",
    sky:() => '<path d="M84 250Q127 196 155 234C72 128 213 92 143 47M521 245Q482 206 542 167T568 71" fill="none" stroke="#ffc9df" stroke-width="2.5"/>'
      + at(149,76,1.78,heart,-16) + at(209,122,.74,heart,22) + at(560,87,1.4,heart,17)
      + at(510,146,.67,heart,-10),
  },
  dragon: {
    glow:"#01c7a0", prop:dumpling, dust:leaf, pose:"play", reaction:"bounce",
    sky:() => waves() + at(119,262,1.5,dumpling,-17) + at(174,226,.82,leaf,30)
      + at(563,262,1.1,dumpling,21) + at(576,187,.93,leaf,-10),
  },
  moon: {
    glow:"#ffb958", prop:cake, dust:blossom, pose:"blep", reaction:"bounce",
    sky:() => at(173,111,.97,moon) + at(117,158,.9,cloud) + at(263,108,.65,cloud) + at(549,187,.92,cloud),
  },
  halloween: {
    glow:"#c665ff", prop:bat, dust:bat, pose:"play", reaction:"flutter",
    sky:() => at(138,108,1.7,bat,-18) + at(214,80,.8,bat,20) + at(558,184,1.36,bat,15)
      + at(538,312,1.84,pumpkin,6) + at(598,336,1.08,pumpkin,-12),
  },
  christmas: {
    glow:"#4abdd3", prop:flake, dust:flake, pose:"happy", reaction:"snow",
    sky:garland,
  },
};

function layer(name, type) {
  const el = document.createElement("div");
  el.className = "festival-" + name;
  el.dataset.festival = type;
  el.style.setProperty("--glow", themes[type].glow);
  el.setAttribute("aria-hidden", "true");
  return el;
}

// Each toy lives only as long as its cat's current trip. All motion is native
// transform animation; no animation frame loop or per-frame layout reads.
export function decorate(day, stage, type, still) {
  const theme = themes[type];
  const sky = layer("sky", type);
  sky.innerHTML = svg(theme.sky(), "0 0 640 400");
  if (type === "christmas" || type === "spring") sky.firstElementChild.setAttribute("preserveAspectRatio", "xMidYMin slice");
  if (type === "dragon") sky.firstElementChild.setAttribute("preserveAspectRatio", "xMidYMax slice");
  const place = () => {
    const art = day.querySelector(".studio-city, .moment:not([inert]) .day-object");
    if (art) art.before(sky);
  };
  place();
  const observer = new MutationObserver(place);
  observer.observe(day, {attributeFilter:["data-current"]});

  const weather = layer("weather", type);
  const toys = new Map();
  if (!still) {
    // Most drift paths follow the gutters; the few inside are translucent.
    const tracks = [2, 97, 5, 92, 54, 76, 1, 84, 65, 94, 4, 47];
    weather.innerHTML = tracks.map((x,i) => {
      const delay = -(i * 7.73 + 4);
      return `<i class="festival-drift" style="left:${x}%;width:${12+(i*7)%12}px;--delay:${delay}s;--period:${12+i%6*1.7}s;--alpha:${x<8 || x>92 ? .76 : .29}">${svg(theme.dust)}</i>`;
    }).join("");
  }
  stage.prepend(weather);
  const cancel = id => {
    toys.get(id)?.remove();
    toys.delete(id);
  };
  function offer(id, dest, size, face, width) {
    cancel(id);
    const toy = layer("toy", type);
    toy.dataset.forCat = id;
    const x = dest.x + size * (.5 + .32 * face);
    toy.style.left = x + "px";
    toy.style.top = (dest.y + size * .63) + "px";
    toy.innerHTML = svg(theme.prop);
    const prop = toy.firstElementChild;
    toys.set(id, toy);
    weather.append(toy);
    // Only the landing callback can trigger an impact. Interrupting the
    // flight, changing theme or putting the cats to sleep invalidates it.
    return () => {
      if (toys.get(id) !== toy) return;
      const reaction = theme.reaction;
      toy.dataset.strike = reaction;
      const sign = x > width - 96 ? -1 : x < 96 ? 1 : face;
      const transform = (x, y, angle, scale = 1) =>
        `translate3d(${sign*x}px,${y}px,0) rotate(${sign*angle}deg) scale(${scale})`;
      const paths = {
        flip: [[0,-53,180],[4,-64,300],[16,-4,540,.5]],
        bounce: [[31,-45,76],[56,1,160],[72,-17,240],[84,0,301,.6]],
        flutter: [[20,-18,18],[31,-5,-8],[52,-46,20],[64,-32,5],[84,-76,25]],
        float: [[-10,-24,-9],[16,-74,10],[4,-123,-7,.7]],
        firework: [[1,-8,16,1.25],[2,-12,35,.1]],
        snow: [[3,-7,36,1.2],[4,-10,75,.15]],
      };
      const points = [[0,0,0], ...paths[reaction]];
      const frames = points.map((p,i) => ({transform:transform(...p),opacity:i === points.length-1 ? 0 : 1}));
      const pop = reaction === "snow" || reaction === "firework";
      let last = prop.animate(frames, {duration:pop ? 230 : 1050, fill:"forwards", easing:"ease-out"});
      const count = pop ? 9 : 5;
      for (let i = 0; i < count; i++) {
        const angle = (i/count * (pop ? 2 : .86) + (pop ? 0 : 1.07)) * Math.PI;
        const piece = document.createElement("i");
        piece.innerHTML = svg(pop || type === "hearts" ? theme.dust : sparkle);
        const dx = Math.cos(angle) * (38 + (i%3)*8);
        const dy = Math.sin(angle) * 42;
        toy.append(piece);
        const fleck = piece.animate([
          {transform:transform(0,0,0,.2),opacity:0},
          {transform:transform(dx*.65,dy*.8-8,42),opacity:1,offset:.36},
          {transform:transform(dx,dy+14,84,.4),opacity:0},
        ], {duration:730, fill:"both", delay:i*12, easing:"ease-out"});
        if (pop) last = fleck;
      }
      last.onfinish = () => {
        if (toys.get(id) === toy) cancel(id);
      };
      return theme.pose;
    };
  }
  return { offer, cancel, still, remove() {
    observer.disconnect();
    sky.remove();
    weather.remove();
    toys.clear();
  }};
}
