/* The four dream pictures, brought to life: ornaments cut out of each one swing or float,
   plus a few effects placed in the picture's own pixels. Needs parts.js and scene.js. */
window.Dream = (() => {
const TAU = Math.PI * 2;
const { glow, PALE, WARM, MIST } = Paris;
// created at once, fetched the first time the picture is needed
const load = src => { let img; return () => img || (img = Object.assign(new Image(), { src })); };
const rnd = (a, b) => a + Math.random() * (b - a);
const many = (n, f) => Array.from({ length: n }, f);

function picture(name, { pad, move, over }) {
  const bg = load(`assets/${name}.jpg`), cut = load(`assets/${name}-parts.png`), P = PARTS[name];
  return {
    w: P.w, h: P.h, pad, get back() { return bg(); },
    ready: () => [bg(), cut()].every(i => i.complete && i.naturalWidth),
    draw(g, t) {
      g.drawImage(bg(), 0, 0);
      const sheet = cut();
      P.parts.forEach((q, i) => {
        const [px, py] = q.pivot, m = move(i, t);
        g.save();
        g.translate(px + (m.x || 0), py + (m.y || 0));
        g.rotate(m.a || 0);
        for (const [x0, y0, x1, y1] of q.rects) g.drawImage(sheet, x0, y0, x1 - x0, y1 - y0, x0 - px, y0 - py, x1 - x0, y1 - y0);
        g.restore();
      });
      over(g, t);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    },
  };
}
// a thread swings: two slow waves, so neighbours never move in step
const swing = amp => (i, t) => ({ a: amp * (Math.sin(t * (1.05 + (i % 4) * .13) + i * 1.9) + .3 * Math.sin(t * 2.3 + i)) });

/* a four-point glint */
function glint(g, x, y, size, a) {
  if (a < .03) return;
  g.globalCompositeOperation = 'lighter';
  glow(g, PALE, x, y, size * 1.6, a * .8);
  g.globalAlpha = Math.min(1, a); g.fillStyle = '#fff6de';
  g.beginPath();
  g.moveTo(x - size * 2, y); g.quadraticCurveTo(x, y, x, y - size * 2); g.quadraticCurveTo(x, y, x + size * 2, y);
  g.quadraticCurveTo(x, y, x, y + size * 2); g.quadraticCurveTo(x, y, x - size * 2, y); g.fill();
  g.globalCompositeOperation = 'source-over';
}
const glints = (g, t, points, size, sharp = 10) => points.forEach(([x, y], i) =>
  glint(g, x, y, size, Math.pow(Math.max(0, Math.sin(t * (1.1 + (i % 3) * .4) + i * 2.7)), sharp)));

/* a drop that swells, lets go and lands */
function drip(g, t, [x, y0, y1], i, color, light) {
  const life = (t * .27 + i * .37) % 1;
  if (life < .45) {                                       // swelling on the tip
    const r = 2 + life / .45 * 6;
    g.fillStyle = color; g.globalAlpha = .95;
    g.beginPath(); g.ellipse(x, y0 + r, r * .8, r, 0, 0, TAU); g.fill();
  } else if (life < .85) {                                // falling
    const k = (life - .45) / .4, y = y0 + 8 + (y1 - y0 - 8) * k * k;
    g.fillStyle = color; g.globalAlpha = .95;
    g.beginPath(); g.moveTo(x, y - 18 - 14 * k); g.quadraticCurveTo(x + 8, y, x, y + 7); g.quadraticCurveTo(x - 8, y, x, y - 18 - 14 * k); g.fill();
    g.fillStyle = light; g.beginPath(); g.arc(x - 2, y, 2, 0, TAU); g.fill();
  } else {                                                // the ring where it lands
    const k = (life - .85) / .15;
    g.strokeStyle = light; g.lineWidth = 3; g.globalAlpha = (1 - k) * .8;
    g.beginPath(); g.ellipse(x, y1, 8 + 34 * k, 3 + 10 * k, 0, 0, TAU); g.stroke();
  }
  g.globalAlpha = 1;
}

/* ---- the cloud that snows ---- */
const flakes = many(90, () => ({ x: rnd(590, 1420), y: rnd(0, 520), v: rnd(18, 46), r: rnd(1.4, 4), ph: rnd(0, TAU) }));
const cloud = picture('cloud', {
  pad: ['#486679', '#718a93'],
  move: swing(.032),
  over(g, t) {
    g.fillStyle = '#fff';
    for (const f of flakes) {
      const k = (f.y + t * f.v) % 520;
      g.globalAlpha = .85 * Math.min(1, k / 70, (520 - k) / 120);
      g.beginPath(); g.arc(f.x + Math.sin(t * .7 + f.ph) * 14, 610 + k, f.r, 0, TAU); g.fill();
    }
    glints(g, t, [[563, 285], [1379, 187], [307, 203], [825, 780], [1029, 790], [1137, 743], [1217, 752], [1305, 718], [1160, 205], [690, 140]], 8, 14);
    g.globalCompositeOperation = 'lighter';
    glow(g, WARM, 1000, 470, 520, .05 + .05 * Math.sin(t * .8));
  },
});

/* ---- the tree that melts ---- */
const motes = many(60, () => ({ x: rnd(0, 2000), y: rnd(560, 1100), v: rnd(20, 60), r: rnd(1, 2.6), ph: rnd(0, TAU) }));
const desert = picture('desert', {
  pad: ['#555e57', '#e4a9aa'],
  move: (i, t) => ({ x: Math.cos(t * .5 + i * 2.1) * 5, y: Math.sin(t * (.8 + (i % 4) * .12) + i * 1.3) * 13 }),
  over(g, t) {
    const floating = PARTS.desert.parts.map((q, i) => [q.pivot[0] - 5 + Math.cos(t * .5 + i * 2.1) * 5, q.pivot[1] - 5 + Math.sin(t * (.8 + (i % 4) * .12) + i * 1.3) * 13]);
    glints(g, t, floating, 7, 8);
    glints(g, t, [[1329, 505], [1220, 640], [1425, 648], [1370, 438], [1315, 362], [1439, 468]], 6);
    [[1124, 712, 812], [1196, 740, 835], [1318, 765, 852], [1522, 692, 842], [1558, 748, 848]].forEach((d, i) => drip(g, t, d, i, '#17814c', '#9ff0c0'));
    // light sliding across the green pool
    g.save();
    g.beginPath(); g.ellipse(1400, 850, 330, 92, 0, 0, TAU); g.clip();
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const x = 1060 + ((t * 46 + k * 240) % 700);
      glow(g, MIST, x, 835 + k * 22, 60, .13);
    }
    g.restore();
    g.fillStyle = '#fbe0d6';
    for (const m of motes) {
      g.globalAlpha = .55;
      g.fillRect((m.x + t * m.v) % 2000, m.y + Math.sin(t + m.ph) * 8, m.r * 2.4, m.r);
    }
  },
});

/* ---- the moon with the ladder ---- */
const stars = many(55, () => ({ x: rnd(40, 1960), y: rnd(20, 640), ph: rnd(0, TAU), sp: rnd(.7, 2.2) }))
  .filter(s => !(s.x > 720 && s.x < 1280 && s.y > 80 && s.y < 730));
const moon = picture('moon', {
  move: swing(.075),
  over(g, t) {
    g.globalCompositeOperation = 'lighter';
    glow(g, PALE, 990, 370, 430, .07 + .05 * Math.sin(t * .9));
    for (const s of stars) glow(g, PALE, s.x, s.y, 5, .2 + .75 * Math.pow(Math.max(0, Math.sin(t * s.sp + s.ph)), 4));
    g.globalCompositeOperation = 'source-over';
    glints(g, t, [[1030, 112], [800, 215], [902, 250], [762, 385], [832, 430], [978, 515], [1078, 560], [940, 626], [1216, 486], [1022, 208]], 8, 12);
    // a light climbing the ladder
    for (let i = 0; i < 6; i++) {
      const k = ((t * .13 - i * .018) % 1 + 1) % 1;
      g.globalCompositeOperation = 'lighter';
      glow(g, WARM, 1303 - 142 * k, 985 - 445 * k, 22 - i * 2.6, Math.sin(k * Math.PI) * (1 - i * .15));
    }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 6; i++) glow(g, MIST, ((i * 420 + t * 17) % 2500) - 250, 905 + (i % 3) * 38, 210, .055);
  },
});

/* ---- the tree where time goes soft ---- */
function hand(g, x, y, len, angle, width) {
  g.strokeStyle = '#22160a'; g.lineWidth = width; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(angle) * len, y - Math.cos(angle) * len); g.stroke();
}
const clocks = picture('clocks', {
  move: swing(.045),
  over(g, t) {
    [[684, 322, 42], [815, 768, 54], [366, 968, 38]].forEach(([x, y, len], i) => {
      hand(g, x, y, len, t * .9 + i * 2.2, 3.5);
      hand(g, x, y, len * .6, t * .075 + i * 4, 5);
      g.fillStyle = '#22160a'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill();
    });
    [[153, 362, 520], [214, 430, 600], [301, 643, 800], [214, 836, 940], [124, 1118, 1215], [1004, 790, 940], [898, 668, 790], [357, 1192, 1262], [510, 800, 905]]
      .forEach((d, i) => drip(g, t, d, i, '#c98a17', '#ffe39a'));
    glints(g, t, [[612, 55], [566, 372], [598, 728], [884, 1040], [745, 1170], [640, 40]], 9, 9);
    g.globalCompositeOperation = 'lighter';
    glow(g, WARM, 610, 70, 120, .15 + .12 * Math.sin(t * 1.6));
  },
});

return { cloud, desert, moon, clocks };
})();
