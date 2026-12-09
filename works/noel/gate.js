/* The cover's red door: shut, swinging open with the scroll, then the walk into the night behind it.
   Everything is built from the one painting (assets/door.webp, painted open):
   - "plate": the same painting with the door taken away and the frame mirrored to be whole;
   - "face": the painted door straightened into a flat panel, drawn back at any angle in perspective.
   Needs scene.js and cherry.js. */
window.Gate = (() => {
const TAU = Math.PI * 2, W = 1122, H = 1402;
const { glow, PALE, WARM } = Paris;
const { light, glint, flurry, fall, bead } = Cherry.fx;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/* the doorway (picture pixels) and the camera that matches the painted open door */
const HINGE = 500, WIDTH = 298, TOP = 332, BOTTOM = 1074, FULL = 125 * Math.PI / 180;
const CX = 561, CY = 796, FOCUS = 1423, THICK = 26;
const at = (u, a) => {                             // a point of the door: u = 0 at the hinge, 1 at the free edge
  const s = FOCUS / (FOCUS - u * WIDTH * Math.sin(a));
  return { x: CX + (HINGE + u * WIDTH * Math.cos(a) - CX) * s, top: CY + (TOP - CY) * s, bottom: CY + (BOTTOM - CY) * s };
};

const img = new Image();
let built;
img.src = 'assets/door.webp';

/* a soft-edged copy of `source` limited to a polygon (small mask scaled up: no canvas filters needed);
   `fade` = [from, to] also lets it in gradually from the left */
function patch(g, source, points, fade) {
  const mask = make(Math.ceil(W / 20), Math.ceil(H / 20)), m = mask.getContext('2d');
  if (fade) {
    const in_ = m.createLinearGradient(fade[0] / 20, 0, fade[1] / 20, 0);
    in_.addColorStop(0, 'rgba(0,0,0,0)'); in_.addColorStop(.5, 'rgba(0,0,0,.5)'); in_.addColorStop(1, '#000');
    m.fillStyle = in_;
  }
  m.beginPath(); points.forEach(([x, y], i) => m[i ? 'lineTo' : 'moveTo'](x / 20, y / 20)); m.fill();
  const piece = make(W, H), p = piece.getContext('2d');
  p.drawImage(source, 0, 0);
  p.globalCompositeOperation = 'destination-in';
  p.drawImage(mask, 0, 0, W, H);
  g.drawImage(piece, 0, 0);
}
const mirrored = axis => {                          // the painting flipped about x = axis
  const c = make(W, H), g = c.getContext('2d');
  g.translate(axis * 2, 0); g.scale(-1, 1); g.drawImage(img, 0, 0);
  return c;
};

function build() {
  const plate = make(W, H), g = plate.getContext('2d');
  g.drawImage(img, 0, 0);
  const AXIS = HINGE + WIDTH / 2, other = mirrored(AXIS);
  // the open door's shadow on the snow
  patch(g, mirrored(W / 2), [[-60, 1035], [330, 1035], [360, 1090], [320, 1195], [-60, 1310]]);
  // the sky, clouds and dunes the open door was hiding
  patch(g, other, [[178, 150], [458, 150], [478, 1060], [458, 1195], [178, 1205]], [180, 276]);
  // the frame, made whole from its right half
  g.drawImage(other, 438, 232, AXIS - 438, 100, 438, 232, AXIS - 438, 100);
  g.drawImage(other, 438, 332, HINGE - 438, 752, 438, 332, HINGE - 438, 752);
  g.drawImage(other, HINGE, 332, 16, 764, HINGE, 332, 16, 764);

  /* straighten the painted door */
  const column = (c, j, x, w, top, bottom) => c.drawImage(img, x, top, w, bottom - top, j, 0, 1.5, c.canvas.height);
  const face = make(WIDTH, BOTTOM - TOP), f = face.getContext('2d');
  const x0 = at(0, FULL).x, x1 = at(1, FULL).x;
  for (let j = 0; j < WIDTH; j++) {
    const n = (at(j / WIDTH, FULL).x - x0) / (x1 - x0);
    const x = mix(507, 308, n);
    column(f, j, x, 1.5, mix(356, 256, n), mix(1073, 1130, n));
  }
  const edge = make(THICK, BOTTOM - TOP), e = edge.getContext('2d');
  for (let j = 0; j < THICK; j++) column(e, j, 283 + j, 1, mix(237, 248, j / THICK), mix(1137, 1131, j / THICK));
  built = { plate, face, edge, star: lights(648, 372, 112, 118, 70), river: lights(512, 470, 284, 300, 52) };
}

/* just the bright things of a piece of the doorway: dark sky becomes transparent, edges fade out */
function lights(x, y, w, h, floor) {
  const c = make(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h), px = data.data;
  for (let i = 0, n = 0; i < px.length; i += 4, n++) {
    const u = (n % w) / w * 2 - 1, v = Math.floor(n / w) / h * 2 - 1;
    const soft = clamp((1 - Math.hypot(u, v)) / .35);
    px[i + 3] = 255 * soft * clamp((px[i] * .6 + px[i + 1] * .4 - floor) / 110);
  }
  g.putImageData(data, 0, 0);
  return c;
}

function panel(g, a) {
  const { face, edge } = built, N = 110;
  const shade = .34 * Math.sin(Math.PI * a / FULL);
  for (let i = 0; i < N; i++) {
    const p = at(i / N, a), q = at((i + 1) / N, a);
    const x = Math.min(p.x, q.x), w = Math.abs(q.x - p.x);
    if (w < .05) continue;
    g.drawImage(face, i * WIDTH / N, 0, WIDTH / N, face.height, x - .5, p.top, w + 1, p.bottom - p.top);
    if (shade > .01) { g.fillStyle = `rgba(34,4,6,${shade})`; g.fillRect(x - .5, p.top, w + 1, p.bottom - p.top); }
  }
  // its thickness shows as it turns
  const end = at(1, a), thick = THICK * Math.sin(a) / Math.sin(FULL);
  if (thick > 1) {
    const out = end.x >= at(.97, a).x ? 0 : -thick;
    g.drawImage(edge, end.x + out, end.top, thick, end.bottom - end.top);
  }
}

/* ---------- the little lights ---------- */
const inside = Array.from({ length: 70 }, () => ({ x: rnd(505, 794), y: rnd(335, 800), ph: rnd(0, TAU), sp: rnd(.8, 2.6), r: rnd(3, 6) }));
const outSnow = flurry(90, 0, W, 0, H, 1, 3.2, 22, 55);
const spill = flurry(26, 540, 770, 760, 1085, 1, 2.4, -55, -20);

const scene = {
  w: W, h: H, open: 0,
  get back() { return built ? built.plate : img; },
  ready: () => img.complete && img.naturalWidth,        // build() needs the whole picture
  draw(g, t) {
    if (!built) build();
    const o = clamp(this.open), a = FULL * o;
    const painted = clamp((o - .9) / .1);              // the last moment hands over to the painting itself
    g.drawImage(built.plate, 0, 0);
    if (painted > 0) { g.globalAlpha = painted; g.drawImage(img, 0, 0); g.globalAlpha = 1; }

    // the night behind the doorway
    g.save(); g.beginPath(); g.rect(509, 336, 287, 506); g.clip();
    for (const s of inside) light(g, PALE, s.x, s.y, s.r, .15 + .85 * Math.pow(Math.max(0, Math.sin(t * s.sp + s.ph)), 5));
    for (let i = 0; i < 5; i++) { const k = (t * .08 + i / 5) % 1; light(g, WARM, 525 + 265 * k, 728 - 222 * k, 34, .28 * Math.sin(k * Math.PI)); }
    const k = (t % 5.2) / .9;
    if (k < 1) bead(g, [[790, 370], [700, 420], [610, 480], [520, 560]], k, 11, 1);
    light(g, WARM, 704, 430, 95, .5 * (.65 + .35 * Math.sin(t * 1.4)));
    glint(g, 704, 430, 24 + 5 * Math.sin(t * 1.4), .45 + .25 * Math.sin(t * 2.1));
    g.restore();

    // while it is shut, the step is dark
    if (o < 1) {
      const dim = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      dim.addColorStop(0, `rgba(74,34,30,${.55 * (1 - o)})`); dim.addColorStop(1, 'rgba(74,34,30,0)');
      g.save(); g.translate(645, 1098); g.scale(230, 62); g.fillStyle = dim; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
    }
    if (painted < 1) { g.globalAlpha = 1 - painted; panel(g, a); g.globalAlpha = 1; }

    // light that leaks round a shut door, and pours out of an open one
    const shut = 1 - clamp(o / .5), beat = .75 + .25 * Math.sin(t * 2.1);
    for (let x = HINGE + 24; x < HINGE + WIDTH; x += 36) light(g, WARM, x, 1077, 30, .42 * shut * beat);
    if (shut > 0) {
      g.fillStyle = `rgba(255,222,150,${.85 * shut * beat})`; g.fillRect(HINGE + 5, 1073, WIDTH - 8, 3);
      g.fillStyle = `rgba(255,214,140,${.55 * shut * beat})`; g.fillRect(HINGE + WIDTH - 2, TOP + 2, 2.5, BOTTOM - TOP - 2);
      light(g, PALE, 737, 760, 26, .7 * shut * beat);   // the keyhole
    }
    light(g, WARM, 655, 1085, 230, (.1 + .2 * o) * beat);
    if (o > 0) {
      // the first crack of light
      const gap = at(1, a).x;
      for (let y = TOP + 40; y < BOTTOM; y += 70) light(g, WARM, Math.max(gap, HINGE) + 8, y, 80, .3 * Math.sin(Math.PI * o));
      g.globalAlpha = o; fall(g, t, spill, '#ffd58a', .75);
    }
    g.globalAlpha = 1;
    fall(g, t, outSnow, '#ffe9de', .7);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },
};

/* ===================== the world behind the door ===================== */
const stars = Array.from({ length: 420 }, () => ({ x: rnd(-1, 1), y: rnd(-1, 1), z: Math.random(), warm: Math.random() < .4, r: rnd(.5, 1.6) }));
const way = Array.from({ length: 520 }, (_, i) => {
  const u = Math.random(), spread = (Math.random() - .5) * (Math.random() * .24);
  return { u, v: spread, r: i % 40 ? rnd(.6, 2) : rnd(14, 34), a: i % 40 ? rnd(.25, .9) : .1 };
});
const flakes = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.8, 2.8), v: rnd(.02, .07), ph: rnd(0, TAU) }));

/* the snowfield underfoot: the lower part of the moon-village painting, its sky faded away */
const field = new Image();
field.src = 'assets/moonvillage.jpg';
let ground;
function snowfield(g, w, h, walk) {
  if (!field.complete || !field.naturalWidth) return;
  if (!ground) {
    ground = make(2000, 356);
    const r = ground.getContext('2d');
    r.drawImage(field, 0, -760);
    r.globalCompositeOperation = 'destination-in';
    const rise = r.createLinearGradient(0, 0, 0, 120);
    rise.addColorStop(0, 'rgba(0,0,0,0)'); rise.addColorStop(1, '#000');
    r.fillStyle = rise; r.fillRect(0, 0, 2000, 356);
  }
  const k = Math.max(w / 2000, h * .36 / ground.height) * (1 + walk * .22);
  g.drawImage(ground, w / 2 - 1000 * k, h - ground.height * k + walk * h * .05, 2000 * k, ground.height * k);
  light(g, WARM, w / 2, h * 1.02, Math.min(w, h) * .45, .22);    // light from the open door behind you
}

/* w,h in CSS pixels; walk 0..1 is how far in the reader has gone */
function night(g, w, h, t, walk) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0b0e18'); sky.addColorStop(.55, '#1b1e2c'); sky.addColorStop(.74, '#3a3540'); sky.addColorStop(1, '#2b2c3c');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const big = Math.max(w, h), unit = Math.min(w, h) / 800, grow = 1 + walk * .3;
  g.globalCompositeOperation = 'lighter';
  const wide = Math.max(w * .92, h * .8) * grow;           // the painted river of stars, grown large
  g.globalAlpha = .8;
  g.drawImage(built.river, w / 2 - wide / 2, h * .44 - wide * .53, wide, wide * built.river.height / built.river.width);
  g.globalAlpha = 1;
  for (const s of way) {                                 // the golden river of stars
    const x = (s.u - .5) * big * 1.15, y = -x * .46 + s.v * big * .55;
    glow(g, s.r > 8 ? WARM : PALE, w / 2 + x * grow, h * .42 + y * grow, s.r * (s.r > 8 ? unit * 2 : 1.6), s.a * (.75 + .25 * Math.sin(t * 1.3 + s.u * 40)));
  }
  const travel = walk * 1.5 + t * .035;
  for (const s of stars) {                               // stars drifting past
    const z = ((s.z - travel) % 1 + 1) % 1 * .9 + .1;
    const x = w / 2 + s.x / z * w * .3, y = h * .46 + s.y / z * h * .3;
    if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
    const near = 1 - z;
    glow(g, s.warm ? WARM : PALE, x, y, s.r * (1.5 + near * 4.5), clamp(near * 1.7) * .9);
  }
  g.globalCompositeOperation = 'source-over';
  const sx = w * (w < h ? .68 : .64), sy = h * .2, size = Math.min(w, h) * .028 * (1 + walk * .8);
  light(g, WARM, sx, sy, size * 6, .45 + .1 * Math.sin(t * 1.4));
  const sw = size * 7.4;                                    // the same eight-pointed star as in the doorway
  g.drawImage(built.star, sx - sw / 2, sy - sw * .53, sw, sw * built.star.height / built.star.width);
  glint(g, sx, sy, size * .45, .5 + .3 * Math.sin(t * 2.1));
  snowfield(g, w, h, walk);
  g.fillStyle = '#fff4ea';
  for (const f of flakes) {
    g.globalAlpha = .35 + .4 * (f.r / 2.8);
    g.beginPath(); g.arc(f.x * w + Math.sin(t * .8 + f.ph) * 14, ((f.y + t * f.v) % 1) * h, f.r * (1 + walk * .5), 0, TAU); g.fill();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

/* The walk in. `rect` is the cover on screen, `crop` its part of the painting, e = 0..1 how far through:
   at 0 it draws exactly the cover, at 1 only the night. */
function walk(g, w, h, t, rect, crop, e, deeper) {
  g.clearRect(0, 0, w, h);
  const k0 = rect.width / crop[2], k1 = Math.max(w / 290, h / 640);
  const k = k0 * Math.pow(k1 / k0, e);
  // the middle of the doorway travels from where it is on the cover to the middle of the screen
  const dx = HINGE + WIDTH / 2, dy = 610;
  const px = mix(rect.left + (dx - crop[0]) * k0, w / 2, e), py = mix(rect.top + (dy - crop[1]) * k0, h / 2, e);
  const out = ease(clamp(e / .55));
  g.save();
  g.beginPath();
  g.rect(mix(rect.left, 0, out), mix(rect.top, 0, out), mix(rect.width, w, out), mix(rect.height, h, out));
  g.clip();
  g.save();
  g.translate(px - dx * k, py - dy * k);
  g.scale(k, k);
  const plate = scene.back;
  for (const at2 of [0, 2 * H]) { g.save(); g.translate(0, at2); g.scale(1, -1); g.drawImage(plate, 0, 0); g.restore(); }
  scene.draw(g, t);
  g.restore();
  const dark = ease(clamp((e - .48) / .52));
  if (dark > 0) {
    g.globalAlpha = dark;
    const offscreen = layer(g.canvas.width, g.canvas.height, w, h);
    night(offscreen.getContext('2d'), w, h, t, deeper);
    g.drawImage(offscreen, 0, 0, w, h);
    g.globalAlpha = 1;
  }
  g.restore();
}
let sheet;
function layer(cw, ch, w, h) {
  if (!sheet || sheet.width !== cw || sheet.height !== ch) sheet = make(cw, ch);
  sheet.getContext('2d').setTransform(cw / w, 0, 0, ch / h, 0, 0);
  return sheet;
}

return { scene, walk, hook: [650, 508] };          // where the last bauble hangs on the shut door
})();
