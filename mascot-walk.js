// Project a small four-legged rig onto the page. Angles are in screen space:
// zero faces right and +π/2 approaches the viewer. No rotated side sprites.
const tau = Math.PI * 2;
const { sin, cos, abs, max, min } = Math;
const ink = "#212027";
const snow = "#fffefa";

// The paws spend most of a stride planted. Only the returning paw lifts.
function foot(phase) {
  const t = phase % 1;
  if (t < .62) return [10 - t * 20 / .62, 0];
  const swing = (t - .62) / .38;
  return [-10 * cos(Math.PI * swing), 6 * sin(Math.PI * swing)];
}

export function drawStride(canvas, black, angle, stride, glance = 0) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const fur = black ? "#25262b" : snow;
  const shade = black ? "#16171d" : "#dcdce5";
  const eyes = black ? snow : ink;
  const edge = black ? "#edf0f6" : ink;
  const dx = cos(angle), dy = sin(angle);
  const side = abs(dx);
  const beat = stride * tau;
  const sway = sin(beat) * 1.4;
  const bob = cos(beat * 2) * .85;
  const ground = 76 + 5 * side;
  const project = (forward, across, z) => [
    50 + forward * dx - across * dy,
    ground + (forward * dy + across * dx) * .48 - z,
  ];

  ctx.setTransform(canvas.width / 100, 0, 0, canvas.height / 100, 0, 0);
  ctx.clearRect(0, 0, 100, 100);
  ctx.translate(3, 3);
  ctx.scale(.94, .94);
  ctx.lineCap = ctx.lineJoin = "round";
  function shape(fill, stroke, width = 1.8) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function oval(x, y, w, h, color, stroke, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, rotation, 0, tau);
    shape(color, stroke);
  }
  function tail() {
    const [x, y] = project(-20, -sway, 27);
    const bend = -dx * 15 + dy * 27;
    const tip = min(90, max(10, x + bend + 5 * sin(beat * .5)));
    const top = max(12, y - 35 + 3 * sin(beat * .5));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + bend * .9, y + 5, tip, top + 22, tip, top + 9);
    ctx.quadraticCurveTo(tip, top - 3, tip + 7 * (dx - dy), top);
    shape(null, edge, 10);
    shape(null, fur, 6.5);
    oval(x, y, 5, 6, fur);
  }

  // Hind paw, same-side forepaw, opposite hind, opposite fore.
  const legs = [];
  for (const flank of [-1, 1]) {
    for (const front of [false, true]) {
      const u = front ? 15 : -15;
      const v = flank * 9;
      const [step, lift] = foot(stride + (flank === 1 ? .5 : 0) + (front ? .76 : 0));
      const hip = project(u, v, 23 + bob);
      const knee = project(u + step * .24 + (front ? -3 : 4), v, 15 + lift * .6);
      const paw = project(u + step, v, lift);
      const depth = u * dy + v * dx;
      legs.push({hip, knee, paw, depth, front});
    }
  }
  function leg({hip, knee, paw, depth, front}) {
    const color = depth < 0 ? shade : fur;
    const w = front ? 10.5 : 12;
    ctx.beginPath(); ctx.moveTo(...hip);
    ctx.quadraticCurveTo(...knee, ...paw);
    shape(null, edge, w + 3.2);
    shape(null, color, w);
    oval(paw[0] + dx * 1.3, paw[1], 6, 4.8, color, edge);
    oval(paw[0], paw[1] - 3, 5, 3.8, color);
    if (depth >= 0) oval(...hip, 8.2, 8.2, fur);
  }

  function head() {
    const [x, y] = project(21, sway, 43 + min(0, dy) * 5 + bob);
    const turn = angle + glance;
    const look = cos(turn);
    const facing = sin(turn);
    const rear = facing < -.35;
    const profile = abs(look);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.028 * sin(beat));
    ctx.scale(1.045, 1.045);
    // Ears share the silhouette with the cheeks. From the rear there are
    // no facial markings; only the outside of the ears is visible.
    ctx.beginPath();
    ctx.moveTo(-19, -3);
    ctx.quadraticCurveTo(-19,-15,-17,-23);
    ctx.quadraticCurveTo(-16,-26,-8,-16);
    ctx.quadraticCurveTo(0,-18,8,-16);
    ctx.quadraticCurveTo(16,-26,17,-23);
    ctx.quadraticCurveTo(19,-15,19,-3);
    ctx.bezierCurveTo(26,19,6,19,0,19);
    ctx.bezierCurveTo(-6,19,-26,19,-19,-3);
    shape(fur, edge);
    for (const s of [-1,1]) {
      if (!rear) {
        ctx.beginPath(); ctx.moveTo(s*16,-19);
        ctx.lineTo(s*15,-12); ctx.lineTo(s*10,-14);
        shape(black ? "#a57980" : "#ffc1c8");
      }
      if (rear && s*look < .5) continue;
      for (const h of [2,6]) {
        ctx.beginPath(); ctx.moveTo(s*17,h);
        ctx.lineTo(s*25,h + (h-4)*.85);
        shape(null,edge,1.25);
      }
    }
    if (!rear) {
      ctx.translate(look * 10, 1 + facing * 2);
      const span = 8.6 - 3.4 * profile;
      for (const s of [-1,1]) {
        oval(s*span, -1, 2.1, 2.55, eyes);
        if (!black) oval(s*span - .45, -1.8, .55, .65, snow);
        oval(s*(span + 1), 4, 2.6, 1.7, black ? "#c78489" : "#ffb9c1");
      }
      oval(0, 2.3, 1.65, 1.15, eyes);
      ctx.beginPath(); ctx.moveTo(-4.5,5);
      ctx.quadraticCurveTo(-3,9,0,4.4); ctx.quadraticCurveTo(3,9,4.5,5);
      shape(null, eyes, 1.3);
    }
    ctx.restore();
  }

  legs.sort((a,b) => a.depth - b.depth);
  if (dy >= 0) tail();
  if (dy < -.35) head();
  legs.slice(0,2).forEach(leg);
  const [cx,cy] = project(0, sway * .45, 26.5 + bob);
  const angleOnPage = Math.atan2(dy * .48,dx);
  oval(cx,cy,19.5 + 12 * Math.hypot(dx,dy * .48),19.2,fur,edge,angleOnPage);
  legs.slice(2).forEach(leg);
  if (dy < 0) tail();
  if (dy >= -.35) head();
}
