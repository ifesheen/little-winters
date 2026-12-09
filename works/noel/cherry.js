/* Nine cherry-and-gold paintings and twelve newer pictures, brought to life.
   1. A small WebGL shader bends parts of each painting: things swing on their threads, float,
      flutter and ripple. Nothing is cut out, so no holes can appear behind a moving object.
   2. Light, snow, sparks and smoke are drawn on top, placed in the picture's own pixels.
   Needs scene.js (for the soft glow sprites). Without WebGL the pictures stay still, with the effects. */
window.Cherry = (() => {
const TAU = Math.PI * 2, W = 1122, H = 1402, MAX = 28;
const WIDE = { w: 2000, h: 1116, ext: 'jpg' };                  // the landscape pictures (double pages)
const { glow, PALE, WARM, MIST } = Paris;
const rnd = (a, b) => a + Math.random() * (b - a);
const many = (n, f) => Array.from({ length: n }, f);

/* ---------- the moves: [area cx cy rx ry] [type amp speed phase] [x y hard k] ---------- */
const swing = (cx, cy, rx, ry, px, py, angle, speed, phase = 0, hard = .6) => [cx, cy, rx, ry, 0, angle, speed, phase, px, py, hard, 0];
const bob   = (cx, cy, rx, ry, dx, dy, speed, phase = 0, hard = .6) => [cx, cy, rx, ry, 1, 0, speed, phase, dx, dy, hard, 0];
// a wave travels along (dx,dy) and pushes sideways to it
const wave  = (cx, cy, rx, ry, dx, dy, amp, length, speed, hard = .4) => [cx, cy, rx, ry, 2, amp, speed, 0, dx, dy, hard, TAU / length];
const breathe = (cx, cy, rx, ry, amount, speed, phase = 0, hard = .5) => [cx, cy, rx, ry, 3, amount, speed, phase, 0, 0, hard, 0];

/* ---------- one WebGL canvas shared by all the pictures ---------- */
const GL = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = WIDE.w; canvas.height = H;                      // big enough for both shapes; never resized
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return null;
  const textures = new Map();
  let program, loc;
  function setup() {
    textures.clear();
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER,
      'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform sampler2D tex;
      uniform vec2 size;
      uniform float t;
      uniform int count;
      uniform vec4 A[${MAX}], B[${MAX}], C[${MAX}];
      void main(){
        vec2 p = uv * size, s = p;
        for (int i = 0; i < ${MAX}; i++) {
          if (i >= count) break;
          vec4 a = A[i], b = B[i], c = C[i];
          float w = 1.0 - smoothstep(c.z, 1.0, length((p - a.xy) / a.zw));
          if (w <= 0.0) continue;
          float beat = sin(t * b.z + b.w);
          if (b.x < .5) {
            float g = b.y * beat * w;
            s = c.xy + mat2(cos(g), sin(g), -sin(g), cos(g)) * (s - c.xy);
          } else if (b.x < 1.5) {
            s -= c.xy * beat * w;
          } else if (b.x < 2.5) {
            s += vec2(-c.y, c.x) * b.y * sin(dot(p - a.xy, c.xy) * c.w - t * b.z) * w;
          } else {
            s = a.xy + (s - a.xy) / (1.0 + b.y * beat * w);
          }
        }
        gl_FragColor = texture2D(tex, s / size);
      }`));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    loc = Object.fromEntries(['t', 'size', 'count', 'A', 'B', 'C'].map(n => [n, gl.getUniformLocation(program, n)]));
    return true;
  }
  if (!setup()) return null;
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', setup);
  let fresh = {};                                                // both halves of a spread share one render
  return {
    render(img, moves, t, w, h) {
      if (gl.isContextLost()) return null;
      if (fresh.img === img && fresh.t === t) return canvas;
      let tex = textures.get(img);
      if (tex) textures.delete(img);                             // re-added below: newest last
      else {
        tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
      }
      textures.set(img, tex);
      if (textures.size > 8) { const [old, gone] = textures.entries().next().value; gl.deleteTexture(gone); textures.delete(old); }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.viewport(0, canvas.height - h, w, h);                   // draws into the canvas's top-left corner
      gl.uniform2f(loc.size, w, h);
      gl.uniform1f(loc.t, t);
      gl.uniform1i(loc.count, moves.count);
      gl.uniform4fv(loc.A, moves.A); gl.uniform4fv(loc.B, moves.B); gl.uniform4fv(loc.C, moves.C);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      fresh = { img, t }; queueMicrotask(() => fresh = {});
      return canvas;
    },
  };
})();

function picture(name, list, over, { w = W, h = H, ext = 'webp' } = {}) {
  let img;                                                       // loaded the first time it is needed
  const get = () => img || (img = Object.assign(new Image(), { src: `assets/${name}.${ext}` }));
  const moves = { count: Math.min(MAX, list.length), A: new Float32Array(MAX * 4), B: new Float32Array(MAX * 4), C: new Float32Array(MAX * 4) };
  list.slice(0, MAX).forEach((m, i) => { moves.A.set(m.slice(0, 4), i * 4); moves.B.set(m.slice(4, 8), i * 4); moves.C.set(m.slice(8), i * 4); });
  return {
    w, h, get back() { return get(); },
    ready: () => { const i = get(); return i.complete && i.naturalWidth; },   // a half-loaded image already has a width
    draw(g, t) {
      const bent = GL && GL.render(get(), moves, t, w, h);
      g.drawImage(bent || get(), 0, 0, w, h, 0, 0, w, h);
      over(g, t);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    },
  };
}

/* ---------- light, snow and sparks ---------- */
const light = (g, sprite, x, y, r, a) => { g.globalCompositeOperation = 'lighter'; glow(g, sprite, x, y, r, a); g.globalCompositeOperation = 'source-over'; };
const pulse = (g, t, x, y, r, base = .3, speed = 1.7, phase = 0) => light(g, WARM, x, y, r, base * (.65 + .35 * Math.sin(t * speed + phase)));
function glint(g, x, y, size, a) {
  if (a < .03) return;
  light(g, PALE, x, y, size * 1.8, a * .8);
  g.globalAlpha = Math.min(1, a); g.fillStyle = '#fff4d8';
  g.beginPath();
  g.moveTo(x - size * 2.2, y); g.quadraticCurveTo(x, y, x, y - size * 2.2); g.quadraticCurveTo(x, y, x + size * 2.2, y);
  g.quadraticCurveTo(x, y, x, y + size * 2.2); g.quadraticCurveTo(x, y, x - size * 2.2, y); g.fill();
  g.globalAlpha = 1;
}
const glints = (g, t, points, size, sharp = 10) => points.forEach(([x, y], i) =>
  glint(g, x, y, size, Math.pow(Math.max(0, Math.sin(t * (1.1 + (i % 3) * .45) + i * 2.7)), sharp)));
// tiny lamps that each flicker on their own
const lamps = (g, t, points, r, a = .5) => points.forEach(([x, y], i) =>
  light(g, WARM, x, y, r, a * (.45 + .55 * Math.pow(Math.sin(t * (1.3 + (i % 5) * .31) + i * 1.8), 2))));
const flurry = (n, x0, x1, y0, y1, r0, r1, v0, v1) => ({ x0, x1, y0, y1, list: many(n, () => ({ x: rnd(x0, x1), y: rnd(0, y1 - y0), r: rnd(r0, r1), v: rnd(v0, v1), ph: rnd(0, TAU) })) });
function fall(g, t, f, color = '#fff6ea', alpha = .8) {
  const span = f.y1 - f.y0;
  g.fillStyle = color;
  for (const s of f.list) {
    const k = ((s.y + t * s.v) % span + span) % span;
    g.globalAlpha = alpha * Math.min(1, k / 60, (span - k) / 90);
    g.beginPath(); g.arc(s.x + Math.sin(t * .8 + s.ph) * 12, f.y0 + k, s.r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
// a bright bead travelling along a line of points, with a short tail
function bead(g, points, k, r, a = .9) {
  const at = u => {
    const i = Math.max(0, Math.min(points.length - 2, Math.floor(u * (points.length - 1)))), v = u * (points.length - 1) - i;
    return [points[i][0] + (points[i + 1][0] - points[i][0]) * v, points[i][1] + (points[i + 1][1] - points[i][1]) * v];
  };
  for (let n = 0; n < 6; n++) {
    const u = k - n * .012;
    if (u < 0 || u > 1) continue;
    const [x, y] = at(u);
    light(g, PALE, x, y, r * (1 - n * .13), a * (1 - n * .16) * Math.min(1, u / .08, (1 - u) / .08));
  }
}

/* ===================== the nine pictures ===================== */

/* the sleeping moon on a cloud that rains gold */
const rain = flurry(110, 320, 790, 590, 1290, 1, 2.8, 45, 110);
const lullaby = picture('lullaby', [
  bob(545, 350, 620, 390, 0, 9, .7, 0, .65),
  breathe(545, 420, 540, 260, .01, .9),
  swing(322, 458, 60, 85, 326, 350, .1, 1.9),
  wave(140, 640, 135, 160, 0, 1, 8, 170, 2.2),
  wave(790, 530, 130, 80, 1, 0, 4, 190, 1.8),
  swing(655, 676, 48, 62, 655, 570, .04, 1.4, 0), swing(637, 846, 48, 62, 637, 580, .028, 1.1, 2), swing(362, 818, 44, 58, 362, 580, .03, 1.2, 4),
  swing(708, 942, 38, 48, 708, 580, .022, 1, 1), swing(460, 730, 36, 36, 460, 580, .04, 1.5, 3), swing(724, 736, 36, 36, 724, 580, .04, 1.3, 5),
  swing(497, 849, 40, 40, 497, 580, .028, 1.15, 1.5),
  bob(100, 990, 260, 110, 7, 0, .3), bob(1030, 1010, 240, 110, -7, 0, .26),
], (g, t) => {
  fall(g, t, rain, '#ffdf9a', .85);
  lamps(g, t, [[410, 590], [600, 575], [655, 572], [500, 600]], 55, .3);
  glints(g, t, [[655, 674], [637, 846], [362, 818], [708, 940], [405, 766], [511, 662], [561, 886], [470, 1023], [631, 961], [590, 630]], 9, 8);
  pulse(g, t, 554, 982, 70, .55);
  lamps(g, t, [[520, 1125], [585, 1100], [540, 1180], [480, 1215], [610, 1230], [560, 1260], [505, 1250], [640, 1270]], 16, .55);
  pulse(g, t, 555, 1290, 190, .12, .9);
});

/* the red door into a starry night */
const inside = many(70, () => ({ x: rnd(512, 794), y: rnd(335, 790), ph: rnd(0, TAU), sp: rnd(.8, 2.6), r: rnd(3, 6) }));
const outSnow = flurry(90, 0, 1122, 0, 1402, 1, 3.2, 22, 55);
const spill = flurry(26, 560, 760, 760, 1085, 1, 2.4, -55, -20);
const doorway = g => { g.beginPath(); g.moveTo(509, 342); g.lineTo(795, 330); g.lineTo(797, 840); g.lineTo(509, 842); g.closePath(); };
const door = picture('door', [
  wave(433, 668, 52, 90, 0, 1, 4, 115, 2.4),
  breathe(655, 560, 142, 225, .022, .45, 0, .35),
  bob(125, 630, 180, 95, 9, 0, .26), bob(1000, 720, 175, 100, -9, 0, .22),
], (g, t) => {
  g.save(); doorway(g); g.clip();
  for (const s of inside) light(g, PALE, s.x, s.y, s.r, .15 + .85 * Math.pow(Math.max(0, Math.sin(t * s.sp + s.ph)), 5));
  for (let i = 0; i < 5; i++) { const k = (t * .08 + i / 5) % 1; light(g, WARM, 525 + 265 * k, 728 - 222 * k, 34, .28 * Math.sin(k * Math.PI)); }
  const k = (t % 5.2) / .9;                                   // a shooting star now and then
  if (k < 1) bead(g, [[790, 370], [700, 420], [610, 480], [520, 560]], k, 11, 1);
  g.restore();
  pulse(g, t, 704, 430, 95, .5, 1.4);
  glint(g, 704, 430, 24 + 5 * Math.sin(t * 1.4), .45 + .25 * Math.sin(t * 2.1));
  pulse(g, t, 655, 1078, 190, .22, 2.3);
  fall(g, t, spill, '#ffd58a', .75);
  glints(g, t, [[556, 390], [556, 489], [611, 546], [630, 716], [262, 1250], [760, 1180], [420, 1290], [900, 1220]], 7, 12);
  lamps(g, t, [[398, 445], [450, 470], [372, 520], [470, 545], [385, 575]], 12, .5);
  fall(g, t, outSnow, '#ffe9de', .7);
});

/* the ornament with toys circling it */
const RINGS = [
  [[700, 412], [820, 385], [950, 377], [1040, 400], [1072, 450], [1048, 522], [990, 592], [900, 652], [840, 690], [700, 762], [560, 826], [420, 875], [262, 912], [170, 904], [140, 870], [152, 848]],
  [[140, 628], [62, 690], [44, 736], [82, 772], [180, 790], [330, 772], [500, 722], [660, 662], [780, 604], [900, 552]],
  [[246, 1062], [370, 1092], [500, 1078], [640, 1046], [780, 1000], [880, 932], [932, 872]],
];
const orbFlakes = flurry(55, 350, 760, 560, 900, 1, 2.4, 14, 34);
const orbit = picture('orbit', [
  swing(556, 640, 300, 480, 560, -100, .013, .9, 0, .75),
  bob(205, 610, 100, 90, 3, 13, 1.1, 0), bob(918, 340, 80, 110, -3, 11, .9, 1.7), bob(944, 584, 90, 85, 4, 12, 1.25, 3.1),
  bob(910, 820, 80, 125, -4, 11, 1, 4.4), bob(192, 935, 70, 85, 3, 12, 1.2, 2.4), bob(372, 1046, 85, 90, -3, 10, .95, 5.2),
  bob(258, 420, 62, 72, 0, 9, 1.4, .8), bob(775, 976, 62, 78, 0, 10, 1.3, 3.8),
], (g, t) => {
  g.save(); g.beginPath(); g.arc(556 + Math.sin(t * .9) * 9, 745, 222, 0, TAU); g.clip(); fall(g, t, orbFlakes, '#fff', .75); g.restore();
  RINGS.forEach((ring, i) => { bead(g, ring, (t * .11 + i * .31) % 1, 17); bead(g, ring, (t * .11 + i * .31 + .5) % 1, 11, .7); });
  glints(g, t, [[258, 418], [776, 972], [566, 540], [676, 625], [564, 432], [957, 478], [478, 1124], [215, 785], [642, 1045], [838, 690]], 10, 9);
  lamps(g, t, [[540, 745], [570, 735], [597, 742], [628, 765], [650, 765]], 13, .55);
});

/* the candle whose flame holds a tree */
const embers = flurry(45, 430, 690, 40, 400, 1, 2.6, -60, -22);
const lake = flurry(40, 480, 700, 1100, 1390, 1, 2.4, 3, 9);
const candle = picture('candle', [
  bob(550, 560, 365, 650, 0, 11, .8, 0, .74),
  swing(556, 250, 125, 235, 556, 440, .028, 2.7),
  breathe(556, 300, 125, 205, .016, 5.3),
  swing(566, 792, 52, 72, 566, 700, .09, 2),
  wave(335, 825, 95, 115, 1, 0, 6, 160, 2.1),
  wave(762, 985, 75, 135, 0, 1, 7, 150, 2.4),
  bob(120, 640, 270, 140, 10, 0, .24), bob(990, 400, 200, 135, -10, 0, .2),
  wave(560, 1030, 760, 90, 1, 0, 5, 520, .6),
  wave(560, 1270, 760, 210, 0, 1, 3.5, 46, 2),
], (g, t) => {
  const f = .75 + .17 * Math.sin(t * 7.3) + .08 * Math.sin(t * 17);
  const y = Math.sin(t * .8) * 11;                              // follow the floating candle
  light(g, WARM, 556, 300 + y, 270, .22 * f);
  light(g, WARM, 556, 440 + y, 130, .3 * f);
  glint(g, 561, 180 + y, 15, .4 + .4 * Math.sin(t * 2.6));
  fall(g, t, embers, '#ffd27a', .9);
  glints(g, t, [[420, 189], [634, 29], [708, 187], [455, 156], [338, 91], [684, 108]], 6, 7);
  for (let i = 0; i < 7; i++) light(g, WARM, 575 + Math.sin(t * 1.7 + i * 2) * 22, 1110 + i * 42, 30, .18 + .16 * Math.sin(t * 3.1 + i * 1.4));
  fall(g, t, lake, '#ffe4ae', .5);
  const k = (t * .32) % 1;                                      // wax lets go of the bottom edge
  if (k < .55) { const d = (k / .55) ** 2; g.fillStyle = '#ffe9bd'; g.beginPath(); g.ellipse(628, 996 + y + d * 160, 6, 9 + d * 7, 0, 0, TAU); g.fill(); }
  else { const r = (k - .55) / .45; g.strokeStyle = '#ffe6b4'; g.lineWidth = 3; g.globalAlpha = (1 - r) * .8; g.beginPath(); g.ellipse(610, 1165, 12 + 80 * r, 3 + 15 * r, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
});

/* the moon that is also a snow globe */
const globeSnow = flurry(130, 240, 882, 290, 880, 1, 3, 20, 55);
const globe = picture('globe', [
  swing(560, 600, 480, 650, 560, -200, .014, .9, 0, .72),
  wave(174, 640, 56, 175, 0, 1, 6, 175, 2),
  wave(948, 690, 56, 150, 0, 1, 6, 165, 2.3),
  bob(100, 980, 230, 90, 8, 0, .28), bob(1030, 900, 210, 90, -8, 0, .24),
], (g, t) => {
  const x = Math.sin(t * .9) * 11;                             // follow the swinging globe
  g.save(); g.beginPath(); g.arc(560 + x, 600, 306, 0, TAU); g.clip(); fall(g, t, globeSnow, '#fff4e2', .85); g.restore();
  pulse(g, t, 562 + x, 518, 80, .55);
  glint(g, 562 + x, 518, 16, .35 + .35 * Math.sin(t * 2.2));
  lamps(g, t, [[545, 610], [585, 640], [530, 668], [602, 690], [515, 712], [575, 722], [548, 755], [612, 750], [500, 760], [590, 787]].map(([a, b]) => [a + x, b]), 15, .6);
  glints(g, t, [[795, 462], [563 + x, 915], [572 + x, 278], [560 + x, 1045]], 14, 6);
  glints(g, t, [[240, 1195], [520, 1140], [860, 1250], [370, 1300], [700, 1190]], 6, 14);
});

/* the crescent moon with a village in it */
const villageSnow = flurry(70, 280, 1000, 420, 900, 1, 2.8, 16, 40);
function smoke(g, t, x, y, dx, dy, i) {
  for (let n = 0; n < 7; n++) {
    const k = (t * .17 + n / 7 + i * .23) % 1;
    glow(g, MIST, x + dx * k + Math.sin(k * 8 - t + i) * 9 * k, y - dy * k, 7 + 20 * k, .42 * Math.sin(k * Math.PI));
  }
}
const village = picture('village', [
  bob(500, 620, 590, 720, 0, 9, .6, 0, .78),
  swing(496, 350, 58, 75, 495, 215, .09, 1.7), swing(600, 386, 58, 80, 600, 180, .06, 1.3, 2),
  swing(652, 1062, 72, 105, 652, 950, .1, 1.5, 1), swing(806, 1028, 52, 90, 806, 895, .09, 1.8, 3), swing(888, 948, 50, 88, 888, 840, .1, 1.6, 4.5),
  wave(478, 1130, 95, 170, 0, 1, 8, 155, 2.2),
  bob(90, 1085, 210, 115, 10, 0, .27), bob(1000, 340, 195, 145, -9, 0, .23), bob(985, 1170, 190, 75, -8, 0, .3),
], (g, t) => {
  const y = Math.sin(t * .6) * 9;
  smoke(g, t, 498, 512 + y, -95, 105, 0); smoke(g, t, 430, 574 + y, -30, 60, 1); smoke(g, t, 602, 644 + y, 42, 80, 2); smoke(g, t, 868, 690 + y, 20, 52, 3);
  lamps(g, t, [[379, 690], [380, 726], [425, 720], [455, 718], [447, 614], [478, 636], [516, 582], [624, 718], [657, 718], [842, 755], [878, 755], [519, 745]].map(([a, b]) => [a, b + y]), 20, .6);
  pulse(g, t, 759, 594 + y, 55, .6);
  lamps(g, t, [[745, 650], [775, 668], [735, 700], [782, 712], [755, 735], [722, 742]].map(([a, b]) => [a, b + y]), 9, .6);
  fall(g, t, villageSnow, '#fff', .8);
  glints(g, t, [[600, 384], [496, 340], [652, 1048], [806, 1015], [888, 928], [190, 100], [348, 150]], 9, 8);
});

/* the ribbon road to the moon */
const ROAD = [[8, 1158], [100, 1072], [250, 1012], [420, 955], [600, 925], [780, 890], [920, 855], [944, 828], [900, 782], [780, 746], [660, 744], [575, 668], [566, 622], [700, 592], [860, 592], [985, 572], [900, 545], [720, 522], [622, 505], [760, 494], [890, 470], [842, 455], [900, 440], [832, 420], [795, 410], [930, 408], [1030, 396]];
const roadSnow = flurry(110, 0, 1122, 0, 1402, 1, 3.4, 20, 52);
const road = picture('road', [
  wave(470, 1260, 560, 230, .92, .39, 5, 300, 1.5),
  swing(232, 460, 175, 260, 232, 720, .009, 1.1),
  bob(380, 170, 300, 125, 10, 0, .2), bob(1040, 265, 170, 105, -9, 0, .26),
], (g, t) => {
  bead(g, ROAD, (t * .085) % 1, 24); bead(g, ROAD, (t * .085 + .5) % 1, 18, .7);
  light(g, PALE, 812, 175, 150, .1 + .06 * Math.sin(t * .8));
  [[227, 258, 75], [600, 368, 30], [966, 485, 32], [918, 393, 18], [789, 382, 14], [1031, 377, 11]].forEach(([x, y, r], i) => pulse(g, t, x, y, r, .65, 1.9, i * 1.3));
  glint(g, 227, 258, 14, .3 + .4 * Math.sin(t * 2.4));
  lamps(g, t, [[240, 365], [205, 420], [270, 445], [165, 495], [244, 478], [300, 540], [138, 560], [215, 575], [290, 598], [175, 625], [330, 628], [600, 440], [615, 475], [965, 520]], 15, .55);
  glints(g, t, [[420, 955], [700, 915], [900, 852], [250, 1012], [700, 590], [850, 1180]], 9, 10);
  fall(g, t, roadSnow, '#fff0e6', .75);
});

/* the full moon asleep under a velvet cap */
const sand = flurry(40, 0, 1122, 1210, 1390, 1, 2, 2, 7);
const sleeper = picture('sleeper', [
  bob(505, 480, 520, 545, 0, 9, .55, 0, .74),
  breathe(570, 500, 440, 450, .009, 1.2),
  swing(205, 790, 90, 135, 180, 520, .018, 1.3),
  swing(238, 945, 70, 82, 240, 868, .13, 1.7),
  swing(180, 128, 48, 58, 180, -40, .06, 1.2), swing(962, 196, 100, 118, 953, -60, .035, .95, 2), swing(1002, 545, 48, 58, 1002, 300, .07, 1.35, 4),
  swing(384, 1020, 72, 88, 384, 840, .07, 1.15, 1), swing(467, 938, 30, 40, 467, 880, .14, 1.6, 3),
  bob(140, 1060, 270, 145, 10, 0, .25), bob(920, 965, 260, 115, -9, 0, .21), bob(60, 265, 125, 115, 7, 0, .3),
], (g, t) => {
  light(g, PALE, 600, 480, 470, .035 + .035 * Math.sin(t * 1.2));
  g.fillStyle = '#fff1d2'; g.textAlign = 'center';
  for (let i = 0; i < 3; i++) {                                 // z z z
    const k = (t * .19 + i / 3) % 1;
    g.globalAlpha = .85 * Math.sin(k * Math.PI);
    g.font = `italic ${30 + 40 * k}px Fraunces, Georgia, serif`;
    g.fillText('z', 905 + k * 130 + Math.sin(k * 7) * 14, 560 - k * 185);
  }
  g.globalAlpha = 1;
  glints(g, t, [[180, 125], [965, 190], [1002, 543], [384, 1016], [467, 937], [238, 925]], 12, 7);
  fall(g, t, sand, '#ffe2cf', .45);
});

/* the tree that grows down from the clouds */
const fallSnow = flurry(80, 0, 1122, 420, 1402, 1, 2.8, 18, 44);
const tumble = picture('fall', [
  swing(560, 270, 400, 350, 560, -20, .014, .85, 0, .62),
  swing(522, 388, 36, 48, 522, 340, .1, 1.8), swing(721, 422, 38, 72, 721, 350, .08, 1.5, 2), swing(443, 482, 34, 52, 443, 428, .1, 1.7, 4),
  swing(626, 508, 34, 50, 626, 462, .1, 1.6, 1), swing(718, 238, 52, 62, 718, 182, .08, 1.3, 3),
  wave(352, 355, 62, 95, 0, 1, 5, 120, 2), wave(842, 300, 52, 95, 0, 1, 5, 120, 2.3),
  bob(473, 840, 48, 58, 2, 12, 1.1, 0), bob(608, 862, 44, 50, -2, 11, 1.3, 2), bob(383, 952, 38, 58, 3, 13, .95, 4), bob(532, 985, 62, 68, -2, 10, .85, 1),
  bob(569, 770, 24, 40, 0, 9, 1.5, 3), bob(492, 699, 17, 17, 0, 8, 1.8, 1), bob(529, 724, 17, 17, 0, 7, 2, 4), bob(613, 723, 17, 17, 0, 8, 1.7, 5), bob(661, 771, 19, 19, 0, 8, 1.6, 2),
  bob(965, 640, 210, 155, -9, 0, .22), bob(90, 825, 245, 105, 9, 0, .27),
  wave(450, 1300, 270, 115, 0, 1, 2.5, 30, 2.5),
], (g, t) => {
  lamps(g, t, [[388, 113], [436, 111], [506, 118], [560, 122], [350, 200], [420, 215], [455, 322], [500, 315], [610, 285], [655, 270], [505, 438], [545, 430], [590, 418], [520, 505], [560, 490], [540, 550]], 13, .6);
  pulse(g, t, 561, 626, 85, .5);
  glint(g, 561, 626, 18, .3 + .4 * Math.sin(t * 2.2));
  for (let i = 0; i < 46; i++) {                                // gold dust spiralling down
    const k = (t * .085 + i / 46) % 1;
    light(g, PALE, 555 + Math.sin(k * 15 - t * .9) * (18 + 95 * k) - 50 * k, 660 + 420 * k, 3 + 4 * ((i * 7) % 5) / 5, .9 * Math.sin(k * Math.PI));
  }
  glints(g, t, [[473, 825], [608, 850], [383, 935], [532, 962], [385, 262], [718, 215]], 10, 8);
  for (let i = 0; i < 5; i++) light(g, WARM, 420 + i * 38, 1335 - i * 28, 28, .14 + .14 * Math.sin(t * 2.8 + i * 1.6));
  fall(g, t, fallSnow, '#fff', .75);
});

/* ===================== the newer pictures ===================== */

const stars = (n, x0, x1, y0, y1) => many(n, () => [rnd(x0, x1), rnd(y0, y1), rnd(0, TAU), rnd(.6, 2.2), rnd(3, 6)]);
const twinkle = (g, t, list) => list.forEach(([x, y, ph, sp, r]) => light(g, PALE, x, y, r, .1 + .8 * Math.pow(Math.max(0, Math.sin(t * sp + ph)), 6)));
// something small on a thread: [x, y, radius, y of the thread's top]
const hung = (list, angle = .05, hard = .6) => list.map(([x, y, r, top], i) => swing(x, y, r * 1.35, r * 1.6, x, top, angle, 1.05 + (i % 4) * .17, i * 1.9, hard));

/* a chandelier made of a cloud */
const FLAMES = [[323, 325], [143, 478], [571, 505], [819, 358], [970, 481]];
const dust = flurry(60, 130, 990, 760, 1300, 1, 2.2, 14, 40);
const chandelier = picture('chandelier', [
  swing(560, 640, 640, 760, 560, -120, .011, .8, 0, .78),
  ...hung([[236, 950, 64, 745], [388, 895, 58, 735], [466, 1000, 62, 790], [572, 912, 66, 720], [672, 990, 52, 835], [739, 868, 52, 735], [883, 965, 66, 745], [145, 882, 34, 800], [973, 884, 34, 800], [573, 1112, 66, 940]], .04),
  ...FLAMES.map(([x, y], i) => swing(x, y, 20, 34, x, y + 24, .13, 6.5 + i * .7, i * 2)),
  wave(300, 590, 90, 130, 0, 1, 5, 150, 1.8), wave(808, 545, 50, 90, 0, 1, 4, 120, 2.1),
  bob(140, 1200, 240, 110, 9, 0, .24), bob(960, 1230, 240, 120, -9, 0, .2),
], (g, t) => {
  const x = y => .011 * Math.sin(t * .8) * (y + 120);           // follow the swaying chandelier
  FLAMES.forEach(([fx, fy], i) => {
    const f = .72 + .18 * Math.sin(t * 7.3 + i * 2) + .1 * Math.sin(t * 17 + i);
    light(g, WARM, fx + x(fy), fy, 70, .5 * f);
    light(g, PALE, fx + x(fy), fy - 4, 20, .55 * f);
  });
  pulse(g, t, 560 + x(640), 660, 330, .1, .9);
  glints(g, t, [[573, 1105], [572, 880], [388, 885], [466, 975], [739, 850], [672, 985], [884, 960], [145, 880], [973, 880], [236, 930]].map(([a, b]) => [a + x(b), b]), 11, 8);
  fall(g, t, dust, '#ffd58a', .7);
}, {});

/* the ladder up to a cloud of trees */
const treeSnow = flurry(80, 140, 980, 40, 660, 1, 2.6, 14, 34);
const sandDrift = flurry(40, 0, 1122, 1140, 1390, 1, 2, 3, 8);
const ladder = picture('ladder', [
  bob(548, 440, 520, 470, 0, 9, .6, 0, .7),
  ...hung([[305, 790, 34, 655], [765, 848, 56, 655], [831, 745, 28, 655]], .075),
  wave(478, 775, 45, 90, 0, 1, 4, 110, 2), wave(638, 752, 40, 80, 0, 1, 4, 110, 2.3),
  bob(200, 170, 270, 130, 10, 0, .22), bob(1075, 440, 160, 90, -9, 0, .26), bob(150, 945, 210, 80, 8, 0, .24), bob(985, 895, 210, 110, -9, 0, .2),
], (g, t) => {
  const y = Math.sin(t * .6) * 9;
  [[570, 128, 70], [364, 293, 40], [780, 281, 40], [457, 488, 44], [767, 517, 36]].forEach(([a, b, r], i) => pulse(g, t, a, b + y, r, .55, 1.6, i * 1.4));
  glint(g, 570, 128 + y, 17, .3 + .4 * Math.sin(t * 2.2));
  lamps(g, t, [[548, 250], [592, 290], [530, 330], [610, 345], [505, 385], [575, 395], [540, 430], [635, 400], [352, 360], [385, 395], [340, 440], [400, 450], [768, 345], [800, 385], [752, 420], [815, 440]].map(([a, b]) => [a, b + y]), 11, .65);
  glints(g, t, [[305, 788], [830, 742], [765, 830]], 11, 8);
  const k = (t * .11) % 1;                                      // a light climbs the ladder
  bead(g, [[560, 1295], [561, 1080], [561, 880], [561, 660]], k, 30, .95);
  fall(g, t, treeSnow, '#fff4e6', .75);
  fall(g, t, sandDrift, '#ffd9c6', .45);
});

/* the snow globe resting on a cloud */
const bowlSnow = flurry(130, 305, 810, 150, 610, 1, 2.8, 16, 44);
const snowcloud = picture('snowcloud', [
  bob(556, 640, 530, 640, 0, 10, .65, 0, .76),
  ...hung([[378, 1068, 58, 905], [489, 1175, 44, 935], [562, 995, 52, 815], [748, 1078, 56, 912]], .055),
  wave(440, 945, 70, 110, 0, 1, 5, 130, 2), wave(690, 955, 70, 130, 0, 1, 5, 140, 2.2),
  bob(180, 150, 230, 120, 10, 0, .2), bob(110, 1055, 210, 80, 8, 0, .26), bob(1050, 1095, 190, 110, -9, 0, .22), bob(855, 1262, 180, 70, -8, 0, .28), bob(120, 1325, 200, 75, 7, 0, .24),
], (g, t) => {
  const y = Math.sin(t * .65) * 10;
  g.save(); g.beginPath(); g.arc(557, 404 + y, 250, 0, TAU); g.clip(); fall(g, t, bowlSnow, '#fff', .9); g.restore();
  pulse(g, t, 560, 265 + y, 75, .5, 1.5);
  glint(g, 560, 265 + y, 17, .3 + .4 * Math.sin(t * 2.3));
  lamps(g, t, [[548, 330], [575, 370], [520, 390], [595, 405], [500, 435], [560, 440], [610, 455], [480, 480], [535, 490], [590, 505], [510, 530], [630, 520]].map(([a, b]) => [a, b + y]), 11, .65);
  glints(g, t, [[828, 155], [228, 340], [940, 410], [131, 535]], 15, 5);
  glints(g, t, [[718, 300], [378, 1040], [489, 1168], [748, 1070], [562, 990]].map(([a, b]) => [a, b + y]), 10, 9);
});

/* the little planet with toys in orbit */
const HALO = [
  [[250, 545], [185, 505], [163, 450], [176, 400], [228, 352], [300, 320], [370, 305], [432, 312]],
  [[760, 442], [830, 418], [920, 405], [990, 430], [1022, 500], [1008, 548], [990, 585], [930, 660], [860, 712], [740, 785], [600, 845], [500, 875], [413, 888], [300, 900], [200, 893], [120, 868], [82, 830], [73, 795], [98, 740], [140, 690], [208, 645]],
  [[800, 958], [905, 936], [962, 910], [1012, 874], [1042, 842]],
];
const farStars = [[346, 190], [165, 247], [138, 812], [1034, 938], [109, 1060], [513, 1188], [772, 277]];
const planet = picture('planet', [
  swing(275, 362, 66, 72, 285, 300, .08, 1.6), bob(113, 605, 56, 105, 3, 12, 1.1, 1, .65),
  swing(950, 482, 72, 85, 920, 405, .05, 1.2, 2), swing(997, 760, 90, 80, 997, 815, .075, 1.7, 3),
  ...hung([[156, 945, 50, 880], [340, 1075, 58, 975], [857, 1010, 50, 955]], .07),
  bob(645, 1127, 50, 62, 0, 10, 1.2, .5), bob(828, 230, 48, 60, 0, 8, 1, 2),
  bob(1030, 235, 170, 90, -9, 0, .2), bob(80, 1135, 170, 90, 8, 0, .25), bob(250, 1300, 360, 110, 10, 0, .18), bob(950, 1305, 260, 110, -9, 0, .22), bob(1030, 1120, 180, 85, -8, 0, .26),
], (g, t) => {
  light(g, PALE, 548, 735, 470, .045 + .035 * Math.sin(t * .9));
  HALO.forEach((ring, i) => { bead(g, ring, (t * .12 + i * .37) % 1, 17); bead(g, ring, (t * .12 + i * .37 + .5) % 1, 11, .7); });
  pulse(g, t, 563, 102, 70, .55, 1.5);
  glint(g, 563, 102, 18, .3 + .4 * Math.sin(t * 2.2));
  lamps(g, t, [[560, 200], [540, 245], [590, 255], [520, 290], [575, 300], [615, 310], [495, 340], [550, 345], [600, 355], [650, 355]], 12, .65);
  glints(g, t, farStars, 7, 8);
  glints(g, t, [[828, 228], [645, 1125], [273, 360], [156, 940], [340, 1070]], 12, 9);
});

/* ---------- the wide ones ---------- */

/* a velvet ribbon across the snow at dusk */
const PATH = [[180, 1070], [420, 940], [640, 880], [900, 800], [1100, 720], [1250, 610], [1270, 540], [1160, 505], [1060, 470], [920, 445], [790, 420], [770, 392], [860, 372], [1000, 366], [1090, 355], [1170, 340], [1100, 326], [1012, 310], [1105, 296]];
const FIRS = [[1652, 402], [1630, 442], [1672, 434], [1645, 470], [1610, 497], [1680, 505], [1642, 522], [1662, 540], [1600, 546], [1626, 574], [1692, 570], [1602, 595], [1665, 600], [1704, 594],
  [497, 380], [490, 405], [510, 418], [480, 442], [505, 450], [520, 470], [486, 478], [538, 486], [472, 490],
  [319, 346], [315, 370], [326, 386], [306, 398], [336, 400], [1362, 324], [1355, 346], [1370, 360], [1348, 376], [1374, 384], [927, 312], [921, 330], [933, 340], [870, 300], [1247, 297]];
const duskSnow = flurry(170, 0, 2000, 0, 1116, 1, 3.4, 20, 52);
const ribbon = picture('ribbon', [
  wave(280, 955, 430, 230, .85, -.52, 5, 300, 1.4), wave(800, 745, 380, 170, .9, -.42, 4, 260, 1.6),
  wave(1190, 555, 210, 140, 0, 1, 3.5, 160, 1.8), wave(930, 425, 240, 80, 1, 0, 2.5, 120, 2),
  swing(1652, 500, 105, 140, 1652, 625, .014, 1.3), swing(502, 440, 62, 85, 502, 498, .016, 1.5, 2),
], (g, t) => {
  lamps(g, t, FIRS, 13, .8);
  [[1652, 520, 130], [502, 450, 80], [320, 380, 50], [1362, 365, 50]].forEach(([x, y, r], i) => pulse(g, t, x, y, r, .2, 1.1, i * 1.7));
  bead(g, PATH, (t * .075) % 1, 26, .8); bead(g, PATH, (t * .075 + .5) % 1, 18, .55);
  light(g, WARM, 1400, 130, 380, .06 + .04 * Math.sin(t * .6));
  glints(g, t, [[1420, 760], [1260, 900], [1520, 690], [760, 940], [1100, 1010], [250, 600]], 7, 14);
  fall(g, t, duskSnow, '#f4f6ff', .75);
}, WIDE);

/* the fir that hangs from the sky */
const LOOSE = [[642, 310, 14], [694, 266, 20], [681, 355, 20], [761, 468, 22], [683, 568, 20], [612, 421, 12], [723, 513, 14], [773, 372, 20], [821, 605, 15], [885, 626, 15], [1286, 271, 20], [1302, 348, 20], [1262, 425, 22], [1288, 514, 22], [1174, 578, 15]];
const softSnow = flurry(130, 0, 2000, 0, 1116, 1, 2.8, 16, 40);
const hanging = picture('hanging', [
  swing(1000, 420, 440, 500, 1000, -60, .012, .8, 0, .7),
  swing(1000, 868, 46, 48, 1000, 820, .13, 1.6),
  ...LOOSE.map(([x, y, r], i) => bob(x, y, r * 1.6, r * 1.8, 0, 9, .9 + (i % 5) * .17, i * 1.7)),
  bob(240, 230, 520, 320, 16, 0, .17), bob(1730, 250, 500, 330, -16, 0, .14), bob(1760, 720, 420, 190, 13, 0, .2), bob(220, 690, 440, 210, -13, 0, .19),
], (g, t) => {
  const x = y => .012 * Math.sin(t * .8) * (y + 60);
  lamps(g, t, [[800, 200], [900, 215], [1060, 200], [1150, 235], [870, 290], [1010, 310], [1120, 330], [840, 400], [960, 405], [1080, 420], [1160, 440], [900, 505], [1040, 530], [1100, 560], [940, 600], [1030, 640], [970, 700], [1040, 735], [985, 770]].map(([a, b]) => [a + x(b), b]), 13, .55);
  glints(g, t, [[1022, 238], [1038, 369], [897, 443], [979, 280], [783, 190], [1216, 206], [962, 665], [1112, 486]].map(([a, b]) => [a + x(b), b]), 10, 8);
  glint(g, 999 + x(866), 866, 19, .35 + .45 * Math.sin(t * 2.1));
  light(g, WARM, 999 + x(866), 866, 80, .28 + .12 * Math.sin(t * 1.4));
  pulse(g, t, 746, 984, 30, .75, 2.2);
  smoke(g, t, 706, 955, -36, 66, 1);
  bead(g, [[1006, 1035], [1000, 985], [996, 938]], (t * .24) % 1, 14, .9);
  fall(g, t, softSnow, '#fff', .8);
}, WIDE);

/* the winter inside a gift box */
const inBox = flurry(90, 600, 1620, 330, 660, 1, 2.8, 14, 34);
const outBox = flurry(110, 300, 1800, 380, 1110, 1, 3.2, 20, 50);
const rising = flurry(40, 620, 1520, 130, 480, 1, 2.4, -44, -16);
const BOKEH = [[1352, 20], [1394, 58], [1430, 30], [1405, 100], [1444, 82], [1500, 98], [1505, 36], [1568, 48], [1614, 68], [1670, 30], [830, 8]];
const giftbox = picture('giftbox', [
  swing(1288, 450, 100, 125, 1288, 548, .016, 1.4),
  ...BOKEH.map(([x, y], i) => breathe(x, y, 40, 40, .12, .8 + (i % 4) * .3, i * 1.6)),
], (g, t) => {
  BOKEH.forEach(([x, y], i) => light(g, WARM, x, y, 46, .26 * Math.pow(.5 + .5 * Math.sin(t * (.9 + (i % 4) * .3) + i * 1.9), 2)));
  pulse(g, t, 1288, 450, 170, .22, 1.3);
  glint(g, 1287, 340, 16, .35 + .4 * Math.sin(t * 2.4));
  lamps(g, t, [[1285, 370], [1268, 400], [1305, 405], [1282, 430], [1250, 450], [1312, 455], [1270, 480], [1330, 485], [1245, 505], [1295, 508], [1232, 528], [1340, 525], [1280, 535]], 12, .7);
  light(g, PALE, 1060, 470, 430, .045 + .035 * Math.sin(t * .8));
  g.save(); g.beginPath(); g.moveTo(520, 495); g.lineTo(760, 360); g.lineTo(1100, 320); g.lineTo(1650, 450); g.lineTo(1100, 680); g.closePath(); g.clip(); fall(g, t, inBox, '#fff', .9); g.restore();
  for (let i = 0; i < 9; i++) glow(g, MIST, 480 + ((i * 170 + t * 22) % 1250), 700 + (i % 3) * 70 + Math.sin(t * .5 + i) * 18, 110, .07);
  fall(g, t, rising, '#e8f4ff', .75);
  fall(g, t, outBox, '#fff', .65);
}, WIDE);

/* the village in the arms of the crescent */
const nightStars = stars(70, 0, 2000, 0, 640).filter(([x, y]) => !(x > 660 && x < 1330 && y > 100 && y < 780));
const calmSnow = flurry(110, 0, 2000, 0, 1116, 1, 2.6, 14, 36);
const moonvillage = picture('moonvillage', [
  bob(995, 450, 450, 470, 0, 9, .6, 0, .8),
  bob(250, 340, 430, 260, 14, 0, .16), bob(1730, 350, 440, 290, -14, 0, .13),
], (g, t) => {
  const y = Math.sin(t * .6) * 9;
  twinkle(g, t, nightStars);
  light(g, PALE, 850, 400, 360, .045 + .03 * Math.sin(t * .8));
  lamps(g, t, [[873, 603], [887, 605], [905, 607], [940, 578], [941, 606], [919, 536], [978, 567], [1153, 622], [1186, 618], [1210, 616], [1154, 590]].map(([a, b]) => [a, b + y]), 17, .75);
  smoke(g, t, 896, 532 + y, -26, 62, 0); smoke(g, t, 938, 503 + y, 8, 56, 1); smoke(g, t, 1195, 548 + y, -20, 60, 2);
  pulse(g, t, 1081, 465 + y, 42, .75, 1.7);
  glint(g, 1081, 465 + y, 10, .4 + .4 * Math.sin(t * 2.4));
  lamps(g, t, [[1080, 495], [1068, 520], [1092, 528], [1060, 548], [1085, 556], [1102, 570], [1052, 578], [1075, 590], [1096, 600], [1060, 606]].map(([a, b]) => [a, b + y]), 8, .7);
  fall(g, t, calmSnow, '#e9eefb', .7);
}, WIDE);

/* the bauble that has rings like a planet */
const RINGA = [[566, 548], [640, 610], [760, 626], [900, 606], [1050, 568], [1200, 508], [1330, 432], [1440, 346], [1478, 272], [1452, 218], [1372, 190], [1260, 188], [1140, 212], [1040, 238]];
const RINGB = [[1100, 250], [1180, 232], [1280, 234], [1345, 262], [1360, 300], [1318, 372], [1215, 446], [1095, 502], [950, 542], [830, 566], [722, 546], [680, 500], [690, 452], [760, 400], [850, 340]];
const spaceStars = stars(90, 0, 2000, 0, 700);
const glitter = flurry(50, 560, 1480, 480, 1000, 1, 2, 8, 22);
const rings = picture('rings', [
  bob(1020, 395, 580, 390, 0, 10, .65, 0, .76),
  ...[[1415, 207, 34], [1427, 281, 22], [1255, 455, 36], [635, 571, 28], [826, 622, 24], [738, 350, 22], [1385, 427, 20], [1280, 193, 20], [592, 460, 22]]
    .map(([x, y, r], i) => bob(x, y, r * 1.7, r * 1.7, 4, 6, 1.1 + (i % 4) * .22, i * 2.1)),
  bob(300, 760, 620, 270, 15, 0, .14), bob(1700, 700, 540, 280, -15, 0, .12),
], (g, t) => {
  const y = Math.sin(t * .65) * 10;
  twinkle(g, t, spaceStars);
  [RINGA, RINGB].forEach((ring, i) => {
    const r = ring.map(([a, b]) => [a, b + y]);
    for (let n = 0; n < 3; n++) bead(g, r, (t * .1 + n / 3 + i * .17) % 1, 19 - n * 3, .9 - n * .15);
  });
  pulse(g, t, 1086, 400 + y, 150, .45, 1.2);
  light(g, PALE, 1086, 400 + y, 60, .18 + .12 * Math.sin(t * 2.2));
  glints(g, t, [[738, 349], [1281, 193], [1385, 427], [975, 578], [1097, 585], [1150, 197], [1232, 228], [1303, 390]].map(([a, b]) => [a, b + y]), 10, 8);
  fall(g, t, glitter, '#ffd98f', .7);
}, WIDE);

/* the crescent wrapped in ribbon, hung with bells */
const BELLS = [[986, 330, 170], [1042, 263, 145], [1086, 304, 140], [716, 647, 520], [766, 692, 530], [742, 739, 560], [931, 779, 620], [1282, 671, 545], [1218, 775, 705], [1185, 821, 722]];
const bellStars = stars(60, 0, 2000, 0, 600).filter(([x, y]) => !(x > 700 && x < 1320 && y > 100 && y < 840));
const bellSnow = flurry(100, 0, 2000, 0, 1116, 1, 2.6, 14, 36);
const moonbells = picture('moonbells', [
  bob(1005, 450, 450, 470, 0, 8, .55, 0, .8),
  ...BELLS.map(([x, y, top], i) => swing(x, y - 8, 26, 44, x, top, .06 + (top > 600 ? .02 : 0), 1.1 + (i % 4) * .21, i * 1.7)),
  wave(1206, 700, 45, 85, 0, 1, 5, 120, 2), wave(1075, 755, 120, 55, 1, 0, 4, 160, 1.6),
  bob(1760, 430, 430, 270, -13, 0, .14), bob(250, 610, 450, 220, 13, 0, .17),
], (g, t) => {
  const y = Math.sin(t * .55) * 8;
  twinkle(g, t, bellStars);
  light(g, PALE, 900, 450, 400, .04 + .035 * Math.sin(t * .8));
  glints(g, t, BELLS.map(([a, b]) => [a, b + y - 8]), 10, 10);
  pulse(g, t, 870, 468 + y, 60, .3, 1.5);
  bead(g, [[960, 125], [915, 190], [900, 270], [868, 328]].map(([a, b]) => [a, b + y]), (t * .14) % 1, 20, .65);
  bead(g, [[760, 285], [830, 340], [866, 398]].map(([a, b]) => [a, b + y]), (t * .14 + .4) % 1, 20, .65);
  bead(g, [[925, 545], [970, 640], [1010, 720], [1070, 778], [1140, 735], [1170, 690]].map(([a, b]) => [a, b + y]), (t * .14 + .7) % 1, 20, .6);
  fall(g, t, bellSnow, '#f3ecf2', .65);
}, WIDE);

/* the cloud that rains stars on one tree */
const DROPS = [[690, 565], [742, 581], [996, 598], [935, 689], [787, 710], [1030, 661], [1155, 652], [1316, 579], [1173, 800], [1256, 813], [736, 808], [949, 720], [1064, 577], [1223, 603]];
const FLAKES = [[833, 612], [902, 774], [1054, 751], [1221, 694], [1281, 631], [847, 699], [826, 874], [1164, 894]];
const gold = flurry(130, 660, 1340, 520, 1010, 1, 2.6, 28, 80);
const wineStars = stars(60, 0, 2000, 0, 420).filter(([x, y]) => !(x > 500 && x < 1500 && y > 90));
const starcloud = picture('starcloud', [
  bob(1000, 310, 640, 290, 0, 8, .55, 0, .72),
  breathe(1060, 330, 460, 220, .013, .8),
  ...DROPS.map(([x, y], i) => swing(x, y, 17, 20, x, 505, .028, 1.1 + (i % 4) * .2, i * 1.8)),
  ...FLAKES.map(([x, y], i) => swing(x, y, 22, 22, x, y, .35, .7 + (i % 3) * .2, i * 2.3)),
  bob(240, 420, 400, 200, 14, 0, .15), bob(1740, 300, 390, 260, -14, 0, .18),
], (g, t) => {
  const y = Math.sin(t * .55) * 8;
  twinkle(g, t, wineStars);
  light(g, PALE, 800, 215 + y, 190, .1 + .07 * Math.sin(t * .9));
  glints(g, t, DROPS, 10, 7);
  fall(g, t, gold, '#ffdf9a', .85);
  pulse(g, t, 998, 824, 46, .8, 1.8);
  glint(g, 998, 822, 10, .4 + .4 * Math.sin(t * 2.5));
  lamps(g, t, [[1008, 885], [1052, 917], [978, 940], [1012, 955], [990, 972], [962, 925], [1030, 975]], 15, .75);
  pulse(g, t, 1000, 1000, 190, .16, 1);
}, WIDE);

/* the reindeer asleep under its decorations */
const BAUBLES = [[632, 281, 20], [746, 214, 18], [803, 373, 18], [681, 482, 26], [1182, 291, 22], [1239, 322, 24], [1387, 431, 22], [1469, 368, 18], [1401, 551, 22], [545, 643, 22], [499, 600, 17], [669, 828, 20], [870, 596, 23], [1092, 701, 23], [1226, 667, 27]];
const BULBS = [[1297, 170], [1352, 190], [1342, 95], [1351, 133], [1404, 260], [1441, 291], [1388, 324], [1346, 440], [1246, 436], [1171, 537], [592, 544], [697, 673], [713, 741], [773, 732], [648, 740], [697, 212], [812, 308], [1038, 591], [1023, 640], [862, 672]];
const stableSnow = flurry(60, 0, 2000, 0, 1116, 1.5, 3.4, 12, 30);
const reindeer = picture('reindeer', [
  breathe(1340, 860, 640, 330, .012, 1.15),
  bob(830, 930, 300, 200, 0, 3.5, 1.15, 0, .5),
  ...BAUBLES.map(([x, y, r], i) => swing(x, y, r * 1.35, r * 1.55, x, y - r - 12, .11, 1 + (i % 4) * .19, i * 1.7)),
], (g, t) => {
  lamps(g, t, BULBS, 24, .7);
  glints(g, t, BAUBLES.map(([x, y, r]) => [x - r * .35, y - r * .35]), 6, 12);
  g.fillStyle = '#6d4c31'; g.textAlign = 'center';
  for (let i = 0; i < 3; i++) {                                 // z z z
    const k = (t * .17 + i / 3) % 1;
    g.globalAlpha = .75 * Math.sin(k * Math.PI);
    g.font = `italic ${30 + 42 * k}px Fraunces, Georgia, serif`;
    g.fillText('z', 590 - k * 120 + Math.sin(k * 7) * 14, 880 - k * 200);
  }
  g.globalAlpha = 1;
  const b = (t * .24) % 1;                                      // a warm breath in the cold
  if (b > .45) { const k = (b - .45) / .55; glow(g, MIST, 660 - 100 * k, 1000 - 26 * k, 18 + 55 * k, .4 * Math.sin(k * Math.PI)); }
  fall(g, t, stableSnow, '#fff', .85);
}, WIDE);

return { lullaby, door, orbit, candle, globe, village, road, sleeper, fall: tumble,
  chandelier, ladder, snowcloud, planet, ribbon, hanging, giftbox, moonvillage, rings, moonbells, starcloud, reindeer, still: !GL,
  fx: { light, glint, flurry, fall, bead } };       // gate.js draws with the same lights
})();
