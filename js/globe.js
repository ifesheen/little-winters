/* The snow globe on its cloud. Each winter lives inside the glass: asleep under mist or frost, then awake. */
window.Globe = (function () {
  const canvas = document.getElementById('glass');
  const x = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { make, lift } = Photo;

  /* measured on the picture */
  const CROP = [70, 140, 980, 1100];
  const G = { cx: 557, cy: 443, r: 259, floor: 614 };
  const S = G.r * 2, R = G.r, ground = G.floor - (G.cy - G.r);

  const state = { reveal: 0, target: 0, frost: 0, rot: 0, tiltX: 0, tiltY: 0, glow: 0, storm: 0, snow: '#fffaf2' };
  let cut = null;

  const layer = () => make(S, S);
  const artC = layer(), ghostC = layer(), glassC = layer(), tmpC = layer(), frostC = layer();
  const art = artC.getContext('2d'), glass = glassC.getContext('2d'), tmp = tmpC.getContext('2d'), frost = frostC.getContext('2d');

  const radial = (g, cx, cy, r0, r1, stops) => {
    const m = g.createRadialGradient(cx, cy, r0, cx, cy, r1);
    stops.forEach(([at, c]) => m.addColorStop(at, c));
    return m;
  };

  /* ---------- fixed layers: drift, reflections, edge, mist, frost ---------- */
  const driftC = layer();
  (g => {
    const grad = g.createLinearGradient(0, ground - 46, 0, ground + 20);
    grad.addColorStop(0, 'rgba(255,248,236,0)'); grad.addColorStop(.45, 'rgba(255,244,228,.94)'); grad.addColorStop(1, 'rgba(238,222,200,1)');
    g.fillStyle = grad; g.beginPath(); g.moveTo(0, S);
    for (let px = 0; px <= S; px += 8) g.lineTo(px, ground - 24 - Math.sin(px / S * 7.3) * 9 - Math.sin(px / S * 17) * 4);
    g.lineTo(S, S); g.fill();
  })(driftC.getContext('2d'));

  const shineC = layer();
  (g => {
    g.fillStyle = radial(g, R * .92, R * .86, R * .45, R, [[0, 'rgba(0,0,0,0)'], [.78, 'rgba(60,24,10,.14)'], [.93, 'rgba(255,236,210,.28)'], [1, 'rgba(255,250,240,.55)']]);
    g.fillRect(0, 0, S, S);
    g.lineCap = 'round';
    /* a few stacked strokes make a soft reflection on every browser */
    const arc = (rad, a0, a1, w, alpha) => {
      for (let i = 3; i >= 1; i--) { g.strokeStyle = `rgba(255,255,255,${alpha / 2.4})`; g.lineWidth = w * (.4 + i * .3); g.beginPath(); g.arc(R, R, rad, a0, a1); g.stroke(); }
    };
    arc(R * .80, -1.12, -.42, R * .07, .32);
    arc(R * .80, -.30, -.18, R * .07, .26);
    arc(R * .86, 2.45, 2.95, R * .025, .24);
  })(shineC.getContext('2d'));

  const clipC = layer();
  (g => {
    g.fillStyle = radial(g, R, R, R * .88, R * .965, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = 'destination-in';
    const low = g.createLinearGradient(0, ground + 2, 0, ground + 18);
    low.addColorStop(0, '#000'); low.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = low; g.fillRect(0, 0, S, S);
  })(clipC.getContext('2d'));

  function mistSheet(count, tint, alpha) {
    const c = layer(), g = c.getContext('2d');
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * R, r = 36 + Math.random() * 90;
      const px = R + Math.cos(a) * d, py = R + Math.sin(a) * d;
      g.fillStyle = radial(g, px, py, 0, r, [[0, `rgba(${tint},${alpha})`], [1, `rgba(${tint},0)`]]);
      g.beginPath(); g.arc(px, py, r, 0, 6.3); g.fill();
    }
    return c;
  }
  const mistA = mistSheet(46, '255,247,236', .55), mistB = mistSheet(30, '140,166,178', .55);

  const iceC = layer();
  (g => {
    g.fillStyle = 'rgba(188,207,217,.9)'; g.fillRect(0, 0, S, S);
    g.drawImage(mistSheet(34, '255,255,255', .34), 0, 0);
    /* ice ferns creeping in from the rim */
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round';
    const fern = (px, py, a, len, w) => {
      if (len < 9) return;
      const ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len;
      g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
      for (const t of [.35, .65]) {
        const bx = px + (ex - px) * t, by = py + (ey - py) * t;
        fern(bx, by, a - .9, len * .36, w * .6); fern(bx, by, a + .9, len * .36, w * .6);
      }
      fern(ex, ey, a + (Math.random() - .5) * .7, len * .64, w * .75);
    };
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * 6.283 + Math.random() * .2;
      fern(R + Math.cos(a) * R, R + Math.sin(a) * R, a + Math.PI + (Math.random() - .5) * .8, 44 + Math.random() * 40, 3);
    }
    g.fillStyle = '#fff';
    for (let i = 0; i < 420; i++) { g.globalAlpha = Math.random(); g.beginPath(); g.arc(Math.random() * S, Math.random() * S, Math.random() * 1.9, 0, 6.3); g.fill(); }
  })(iceC.getContext('2d'));

  /* ---------- the winter inside ---------- */
  function paint(g, img) {
    g.clearRect(0, 0, S, S);
    const s = Math.max(S / img.width, (ground + 20) / img.height);
    g.drawImage(img, (S - img.width * s) / 2, (ground + 20 - img.height * s) * .45, img.width * s, img.height * s);
  }

  let token = 0;
  function setArt(src) {
    const mine = ++token;
    art.clearRect(0, 0, S, S);
    ghostC.getContext('2d').clearRect(0, 0, S, S);
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      if (mine !== token) return;
      paint(art, img);
      /* a blurred hint of what is sleeping: shrink hard, then stretch back */
      const tiny = make(14, 14);
      tiny.getContext('2d').drawImage(artC, 0, 0, 14, 14);
      ghostC.getContext('2d').drawImage(tiny, 0, 0, S, S);
    };
    img.src = src;
  }

  /* ---------- frost mask ---------- */
  const mask = make(256, 256), mx = mask.getContext('2d', { willReadFrequently: true });
  let maskDirty = true;
  function frostFill() {
    mx.globalCompositeOperation = 'source-over';
    mx.fillStyle = '#fff'; mx.fillRect(0, 0, 256, 256);
    maskDirty = true;
  }
  /* px, py in glass space (-1..1, y down) */
  function melt(px, py, radius, strength) {
    const cx = (px + 1) * 128, cy = (py + 1) * 128, r = radius * 128;
    mx.globalCompositeOperation = 'destination-out';
    mx.fillStyle = radial(mx, cx, cy, 0, r, [[0, `rgba(0,0,0,${strength})`], [.65, `rgba(0,0,0,${strength * .8})`], [1, 'rgba(0,0,0,0)']]);
    mx.beginPath(); mx.arc(cx, cy, r, 0, 6.3); mx.fill();
    maskDirty = true;
  }
  function clearedShare() {
    const d = mx.getImageData(0, 0, 256, 256).data;
    let total = 0, clear = 0;
    for (let y = 8; y < 256; y += 8) for (let px = 8; px < 256; px += 8) {
      if (Math.hypot(px - 128, y - 128) > 112 || y > 215) continue;
      total++;
      if (d[(y * 256 + px) * 4 + 3] < 110) clear++;
    }
    return clear / total;
  }

  /* ---------- snow inside the glass ---------- */
  const bits = Array.from({ length: still ? 70 : 260 }, () => {
    const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * .88;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, vx: 0, vy: 0, s: Math.random(), p: Math.random() * 6.3 };
  });
  function jolt(ax, ay) {
    for (const b of bits) {
      b.vx += -ax * (.5 + b.s) + (Math.random() - .5) * Math.abs(ax + ay) * 1.7;
      b.vy += -ay * (.5 + b.s) - Math.random() * Math.hypot(ax, ay) * 1.1;
    }
    state.storm = Math.min(1, state.storm + Math.hypot(ax, ay) * .6);
  }
  function burst() {
    for (const b of bits) { const a = Math.random() * 6.283, v = .8 + Math.random() * 2.4; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v - .9; }
    state.storm = 1;
  }
  function snow(dt, t) {
    const gx = Math.sin(state.rot), gy = Math.cos(state.rot);   // "down", as the turned globe sees it
    const keep = Math.pow(.28, dt), floorY = (G.floor - G.cy) / R - .08;
    x.fillStyle = state.snow;
    for (const b of bits) {
      const fall = .1 + b.s * .14;
      b.vx = b.vx * keep + (gx * fall + Math.sin(t * 1.2 + b.p) * .09) * dt;
      b.vy = b.vy * keep + gy * fall * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > floorY) {
        if (gy > .7 && Math.abs(b.vy) < .5) { b.y = -.8 - Math.random() * .08; b.x = (Math.random() - .5) * 1.1; b.vx = b.vy = 0; }
        else { b.y = floorY; b.vy *= -.4; }
      }
      const far = Math.hypot(b.x, b.y);
      if (far > .9) { b.x *= .9 / far; b.y *= .9 / far; b.vx *= -.4; b.vy *= -.4; }
      x.globalAlpha = .4 + b.s * .55;
      x.beginPath(); x.arc(G.cx + b.x * R, G.cy + b.y * R, 1.3 + b.s * b.s * 3.6 + state.storm, 0, 6.3); x.fill();
    }
    x.globalAlpha = 1;
  }

  /* ---------- compose ---------- */
  function composeGlass(t) {
    glass.globalCompositeOperation = 'source-over';
    glass.clearRect(0, 0, S, S);
    const shiftX = state.tiltX * 7, shiftY = -state.tiltY * 7;
    if (state.reveal < .995) {
      glass.fillStyle = radial(glass, R, R * .8, 0, R * 1.2, [[0, '#f3ece1'], [.6, '#c3cfd3'], [1, '#93a9b3']]);
      glass.fillRect(0, 0, S, S);
      glass.globalAlpha = .38 + state.glow * .4;
      glass.drawImage(ghostC, shiftX, shiftY);
      for (const [sheet, speed, a] of [[mistB, -.09, .75], [mistA, .13, .82]]) {
        glass.save(); glass.translate(R, R); glass.rotate(t * speed * (1 + state.storm * 4));
        glass.globalAlpha = a * (1 - state.glow * .45);
        glass.drawImage(sheet, -R, -R); glass.restore();
      }
      glass.globalAlpha = 1;
      if (state.glow > .01) {
        glass.fillStyle = radial(glass, R, R, 0, R * (.3 + state.glow * .6), [[0, `rgba(255,214,140,${.9 * state.glow})`], [1, 'rgba(255,214,140,0)']]);
        glass.fillRect(0, 0, S, S);
      }
    }
    if (state.reveal > .995) glass.drawImage(artC, shiftX * .6, shiftY * .6);
    else if (state.reveal > .005) {
      /* the winter blooms from the middle outwards */
      const edge = state.reveal * R * 1.55;
      tmp.globalCompositeOperation = 'source-over'; tmp.clearRect(0, 0, S, S); tmp.drawImage(artC, 0, 0);
      tmp.globalCompositeOperation = 'destination-in';
      tmp.fillStyle = radial(tmp, R, R, Math.max(0, edge - 60), edge + 1, [[0, '#000'], [1, 'rgba(0,0,0,0)']]);
      tmp.fillRect(0, 0, S, S);
      glass.drawImage(tmpC, 0, 0);
      glass.strokeStyle = `rgba(255,222,160,${1 - state.reveal})`; glass.lineWidth = 16;
      glass.beginPath(); glass.arc(R, R, Math.max(1, edge - 30), 0, 6.3); glass.stroke();
    }
    glass.drawImage(driftC, 0, 0);
    if (state.frost > .005) {
      if (maskDirty) {
        frost.globalCompositeOperation = 'source-over'; frost.clearRect(0, 0, S, S); frost.drawImage(iceC, 0, 0);
        frost.globalCompositeOperation = 'destination-in'; frost.drawImage(mask, 0, 0, S, S);
        maskDirty = false;
      }
      glass.globalAlpha = state.frost; glass.drawImage(frostC, 0, 0); glass.globalAlpha = 1;
    }
    glass.drawImage(shineC, 0, 0);
    glass.globalCompositeOperation = 'destination-in';
    glass.drawImage(clipC, 0, 0);
  }

  let width = 0;
  function resize() {
    width = canvas.clientWidth;
    /* sharp, but never so large that a zoomed globe stutters */
    const d = Math.min(devicePixelRatio || 1, 2, Math.max(1, 1500 / (width || 1)));
    canvas.width = Math.round(width * d);
    canvas.height = Math.round(width * d * CROP[3] / CROP[2]);
  }

  function render(t, dt) {
    if (width !== canvas.clientWidth) resize();
    state.reveal += (state.target - state.reveal) * Math.min(1, dt * 1.7);
    state.storm *= Math.pow(.35, dt);
    const k = canvas.width / CROP[2];
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.setTransform(k, 0, 0, k, -CROP[0] * k, -CROP[1] * k);
    if (cut) x.drawImage(cut, CROP[0], CROP[1]);
    Charms.draw(x, t, dt);
    composeGlass(t);
    x.drawImage(glassC, G.cx - R, G.cy - R);
    snow(dt, t);
  }

  Photo.ready.then(img => {
    if (!img) return;
    cut = lift(img, CROP, (px, py) => {
      if (Math.hypot(px - G.cx, py - G.cy) < R - 1) return 2;
      if (Charms.covers(px, py)) return 0;          // the charms hang separately
      const box = (x0, y0, x1, y1) => px > x0 && px < x1 && py > y0 && py < y1;
      return box(70, 500, 1050, 963) || box(300, 962, 800, 1240) ? 1 : 0;
    });
  });

  /* a still portrait of the globe holding a given winter, for postcards */
  async function portrait(src) {
    await Photo.ready;
    const img = typeof src !== 'string' ? src : await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
    const c = make(CROP[2], CROP[3]), g = c.getContext('2d');
    if (cut) g.drawImage(cut, 0, 0);
    Charms.still(g);
    const inside = layer(), ig = inside.getContext('2d');
    if (img) paint(ig, img);
    ig.drawImage(driftC, 0, 0); ig.drawImage(shineC, 0, 0);
    ig.globalCompositeOperation = 'destination-in'; ig.drawImage(clipC, 0, 0);
    const ox = G.cx - R - CROP[0], oy = G.cy - R - CROP[1];
    g.drawImage(inside, ox, oy);
    g.fillStyle = '#fffaf2';
    for (let i = 0; i < 150; i++) {
      const a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * R * .86;
      g.globalAlpha = .35 + Math.random() * .6;
      g.beginPath(); g.arc(ox + R + Math.cos(a) * d, oy + R + Math.sin(a) * d * .88, 1 + Math.random() * 3.4, 0, 6.3); g.fill();
    }
    return c;
  }

  addEventListener('resize', resize);
  return { state, setArt, frostFill, melt, clearedShare, jolt, burst, render, resize, portrait };
})();
