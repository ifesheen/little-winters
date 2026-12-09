/* The Paris picture, brought to life.
   Every effect is placed in the picture's own pixel coordinates, so each crop of it
   (bauble, cover, page) moves the same way. Pixel-square particles match the art. */
window.Paris = (() => {
const IW = 1211, IH = 1299, TAU = Math.PI * 2;
const img = new Image();
img.src = 'assets/paris.webp';

const rnd = (a, b) => a + Math.random() * (b - a);
const sprite = rgb => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.35, `rgba(${rgb},.45)`); r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return c;
};
const WARM = sprite('255,176,72'), PALE = sprite('255,236,196'), MIST = sprite('240,236,244');
const glow = (g, s, x, y, r, a) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(s, x - r, y - r, r * 2, r * 2); };
const flicker = (t, s) => .5 + .27 * Math.sin(t * 7.3 + s) + .15 * Math.sin(t * 17.1 + s * 3) + .08 * Math.sin(t * 31 + s * 7);
const plus = (g, x, y, s) => { g.fillRect(x - s * 1.5, y - s / 2, s * 3, s); g.fillRect(x - s / 2, y - s * 1.5, s, s * 3); };

/* ---- where things are in the picture ---- */
const outside = new Path2D();
[[[430,62],[986,62],[986,505],[930,560],[900,660],[890,800],[895,955],[780,955],[700,950],[530,955],[512,860],[470,770],[430,700]],
 [[256,62],[402,62],[402,540],[350,430],[300,330],[250,240],[236,180]]]
  .forEach(poly => { poly.forEach(([x, y], i) => i ? outside.lineTo(x, y) : outside.moveTo(x, y)); outside.closePath(); });
const TREE = [[46,286],[158,330],[228,309],[15,393],[250,395],[157,448],[123,472],[58,495],[177,537],[283,554],[235,565],[13,613],[134,639],[60,645],[242,734],[89,734]];
const WINDOWS = [[252,281],[266,290],[331,317],[318,430],[330,433],[395,454],[384,564],[395,564],[491,681],[857,704],[850,606],[882,572],[942,637],[913,667]];
const EIFFEL = [[720,80],[721,112],[723,149],[730,176],[709,194],[730,203],[709,230],[723,266],[737,293],[702,302],[716,311],[723,320],[744,329],[702,347],[730,365],[758,374],[688,383],[702,392],[737,410],[681,419],[751,419],[674,437],[744,437],[681,446],[772,446],[660,464],[730,473],[772,473],[653,509],[765,509],[695,527],[772,518]]
  .map(([x, y]) => ({ x, y, ph: rnd(0, TAU), sp: rnd(1.6, 3.4) }));

const snow = Array.from({ length: 240 }, () => ({ x: rnd(236, 990), y: rnd(0, 900), v: rnd(20, 55), s: Math.random() < .8 ? 3 : 6, ph: rnd(0, TAU) }));
const globe = Array.from({ length: 70 }, () => ({ x: rnd(-86, 86), y: rnd(0, 176), v: rnd(10, 28), ph: rnd(0, TAU) }));
const steam = Array.from({ length: 30 }, (_, i) => ({ o: i / 30, ph: rnd(0, TAU), dx: rnd(-26, 26) }));

function note(g, x, y, double) {
  const head = (hx, hy) => { g.fillRect(hx, hy + 3, 15, 6); g.fillRect(hx + 3, hy, 9, 12); g.fillRect(hx + 12, hy - 30, 3, 36); };
  head(x, y);
  if (double) { head(x + 24, y - 6); g.fillRect(x + 12, y - 33, 27, 6); g.fillRect(x + 24, y - 36, 15, 6); }
  else { g.fillRect(x + 15, y - 27, 6, 6); g.fillRect(x + 18, y - 21, 6, 9); }
}

function effects(g, t) {
  /* snow falling beyond the window */
  g.save(); g.clip(outside);
  g.fillStyle = '#fff';
  for (const f of snow) {
    const y = 40 + (f.y + t * f.v) % 920, x = f.x + Math.sin(t * .8 + f.ph) * 11;
    g.globalAlpha = f.s > 3 ? .9 : .65;
    g.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, f.s, f.s);
  }
  g.restore();

  g.globalCompositeOperation = 'lighter';
  /* the tower sparkles */
  g.fillStyle = '#fff6d8';
  for (const e of EIFFEL) {
    const a = Math.pow(Math.max(0, Math.sin(t * e.sp + e.ph)), 18);
    if (a < .04) continue;
    glow(g, PALE, e.x, e.y, 16, a * .9);
    g.globalAlpha = a; plus(g, e.x, e.y, 3);
  }
  glow(g, WARM, 724, 330, 190, .1 + .05 * Math.sin(t * 1.1));
  /* tree lights, each on its own rhythm */
  g.fillStyle = '#fff3c4';
  TREE.forEach(([x, y], i) => {
    const w = .5 + .5 * Math.sin(t * (1.7 + (i % 5) * .35) + i * 2.4);
    glow(g, WARM, x, y, 24 + 16 * w, .12 + .7 * w);
    if (w > .86) { g.globalAlpha = (w - .86) * 7; plus(g, x, y, 4); }
  });
  /* gold star */
  const s = .5 + .5 * Math.sin(t * 1.9);
  glow(g, WARM, 118, 183, 85 + 25 * s, .25 + .3 * s);
  g.fillStyle = '#ffe9a8'; g.globalAlpha = .2 + .5 * s;
  g.fillRect(118 - 60 - 20 * s, 182, 120 + 40 * s, 3); g.fillRect(117, 183 - 60 - 20 * s, 3, 120 + 40 * s);
  /* candle, lantern, street lamp, kiosk, windows, headlights */
  const c = flicker(t, 1);
  glow(g, WARM, 303, 940, 100 + 22 * c, .22 + .3 * c);
  g.globalAlpha = .75; g.fillStyle = '#ffd36a';
  const lean = Math.sin(t * 6) * 3 + Math.sin(t * 13) * 1.5, tall = 16 + 8 * c;
  g.beginPath(); g.moveTo(296, 938); g.quadraticCurveTo(294, 928, 302 + lean, 934 - tall); g.quadraticCurveTo(311, 928, 308, 938); g.fill();
  glow(g, WARM, 1032, 296, 95, .15 + .3 * flicker(t * .8, 4));
  glow(g, WARM, 560, 674, 62, .4 + .15 * Math.sin(t * 2.2));
  glow(g, WARM, 714, 790, 70, .14 + .07 * Math.sin(t * 1.4));
  WINDOWS.forEach(([x, y], i) => glow(g, WARM, x, y, 30, .08 + .2 * Math.max(0, Math.sin(t * .55 + i * 1.9))));
  glow(g, WARM, 904, 858, 28, .55 + .15 * Math.sin(t * 9));
  glow(g, WARM, 300, 1090, 230, .05 + .05 * c);
  /* the record turns */
  g.save(); g.translate(1086, 906); g.scale(1, .33);
  g.strokeStyle = '#ffe2c0'; g.lineWidth = 6; g.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const a = t * 3.6 + k * 1.57;
    g.globalAlpha = .26; g.beginPath(); g.arc(0, 0, 118 - (k % 2) * 34, a, a + .5); g.stroke();
  }
  g.restore();
  g.globalAlpha = .8; g.fillStyle = '#ffd9b0';
  g.fillRect(1093 + Math.cos(t * 3.6) * 28, 893 + Math.sin(t * 3.6) * 8, 6, 4);
  g.globalCompositeOperation = 'source-over';

  /* music drifting out of the gramophone */
  for (let i = 0; i < 6; i++) {
    const life = (t * .14 + i / 6) % 1;
    const x = 985 - life * 190 + Math.sin(life * 9 + i) * 22, y = 660 - life * 230;
    const a = Math.min(1, Math.sin(life * Math.PI) * 1.5);
    g.globalAlpha = a * .6; g.fillStyle = '#4a2410'; note(g, x + 3, y + 3, i % 2);
    g.globalAlpha = a; g.fillStyle = i % 3 ? '#ffd56a' : '#fff0b8'; note(g, x, y, i % 2);
  }
  /* cocoa steam */
  for (const p of steam) {
    const life = (t * .22 + p.o) % 1;
    const x = 618 + p.dx * life + Math.sin(life * 7.5 - t * 1.3) * (6 + life * 24);
    glow(g, MIST, x, 986 - life * 205, 11 + life * 24, Math.sin(life * Math.PI) * .34);
  }
  /* inside the snow globe */
  g.fillStyle = '#fff';
  for (const f of globe) {
    const y = (f.y + t * f.v) % 176 - 88, x = f.x + Math.sin(t * 1.4 + f.ph) * 7;
    if (x * x + y * y > 7400) continue;
    g.globalAlpha = .9; g.fillRect(100 + x, 822 + y, 4, 4);
  }
  g.globalAlpha = 1;
}

/* ---- a moving window onto a picture (this one, or any scene from dream.js) ---- */
const PARIS = { w: IW, h: IH, ready: () => img.complete && img.naturalWidth, draw(g, t) { g.drawImage(img, 0, 0); effects(g, t); } };
function view(canvas, [cx, cy, cw, ch], { drift = 0, clip, over, box, scene = PARIS } = {}) {
  const g = canvas.getContext('2d');
  return t => {
    if (!scene.ready()) return;
    const [bx, by, bw, bh] = box || [0, 0, canvas.width, canvas.height];
    const z = 1 + drift * (1 - Math.cos(t * .42)) / 2;      // slow breathing camera
    const w = cw / z, h = ch / z;
    let x = cx + (cw - w) / 2 + Math.sin(t * .27) * drift * cw * .22, y = cy + (ch - h) / 2;
    // stay inside the picture, unless the crop is meant to reach past it into its sky
    if (w <= scene.w) x = Math.max(0, Math.min(scene.w - w, x));
    if (h <= scene.h) y = Math.max(0, Math.min(scene.h - h, y));
    const k = Math.max(bw / w, bh / h);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.save();
    if (clip) clip(g);
    g.setTransform(k, 0, 0, k, bx - x * k, by - y * k);
    if (scene.pad) {
      const sky = g.createLinearGradient(0, 0, 0, scene.h);
      sky.addColorStop(0, scene.pad[0]); sky.addColorStop(1, scene.pad[1]);
      g.fillStyle = sky; g.fillRect(x - 2, y - 2, w + 4, h + 4);
    }
    // a page taller than the picture: continue it above and below as a mirror, so no band shows
    if (scene.back) for (const [past, at] of [[y < 0, 0], [y + h > scene.h, 2 * scene.h]]) {
      if (!past) continue;
      g.save(); g.translate(0, at); g.scale(1, -1); g.drawImage(scene.back, 0, 0); g.restore();
    }
    scene.draw(g, t);
    g.restore();
    if (over) { g.save(); over(g); g.restore(); }
  };
}

/* ---- a glass bauble with a gold cap, in the 540x630 art space ---- */
const round = g => { g.beginPath(); g.arc(270, 360, 262, 0, TAU); g.clip(); };
function glassOver(g) {
  const shade = g.createRadialGradient(262, 340, 150, 270, 360, 262);
  shade.addColorStop(0, 'rgba(16,8,30,0)'); shade.addColorStop(.8, 'rgba(16,8,30,.1)'); shade.addColorStop(1, 'rgba(16,8,30,.62)');
  g.fillStyle = shade; g.beginPath(); g.arc(270, 360, 262, 0, TAU); g.fill();
  g.lineCap = 'round';
  const arc = (r, a, b, w, al) => { g.strokeStyle = `rgba(255,255,255,${al})`; g.lineWidth = w; g.beginPath(); g.arc(270, 360, r, a * Math.PI, b * Math.PI); g.stroke(); };
  arc(259, 0, 2, 4, .65); arc(226, 1.09, 1.33, 15, .5); arc(226, 1.39, 1.41, 12, .5); arc(236, .12, .34, 8, .22);
  const gold = g.createLinearGradient(212, 0, 330, 0);
  [[0, '#7a4a0c'], [.3, '#ffe9a6'], [.55, '#c58a26'], [.78, '#ffd36e'], [1, '#6d420a']].forEach(([o, c]) => gold.addColorStop(o, c));
  g.fillStyle = gold; g.fillRect(190, 0, 160, 96); g.fillRect(222, 94, 100, 18);
  g.fillStyle = 'rgba(70,36,4,.45)';
  [56, 70, 92].forEach(y => g.fillRect(212, y, 118, 3));
}
const bauble = (canvas, crop, scene) => view(canvas, crop, { drift: .09, clip: round, over: glassOver, box: [8, 98, 524, 524], scene });

return { view, bauble, size: [IW, IH], glow, WARM, PALE, MIST };
})();
