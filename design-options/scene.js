/* The globe is Feshi's own rendering; each winter is set inside its glass. */
window.Scene = async function (canvas, spec) {
  const x = canvas.getContext('2d');
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const photo = await load(spec.photo);
  const PW = photo.width, PH = photo.height;
  const { cx, cy, r, floor } = spec;

  const src = make(PW, PH), sx = src.getContext('2d', { willReadFrequently: true });
  sx.drawImage(photo, 0, 0);

  /* the sky behind the picture, sampled from its own edges */
  const stops = [];
  for (let i = 0; i <= 14; i++) {
    const y = Math.min(PH - 2, Math.round(i / 14 * (PH - 1)));
    const row = sx.getImageData(0, y, PW, 1).data;
    const picks = [6, 30, 60, 90, PW - 90, PW - 60, PW - 30, PW - 6].map(px => [row[px * 4], row[px * 4 + 1], row[px * 4 + 2]])
      .sort((a, b) => spec.coolSky ? (a[0] - a[2]) - (b[0] - b[2]) : (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
    const c = picks[1];
    if (!spec.coolSky || c[0] - c[2] < -22) stops.push([i / 14, `rgb(${c[0]},${c[1]},${c[2]})`]);
  }

  /* cut the globe off its sky (for the white design) */
  let cutout = null;
  if (spec.cut) {
    cutout = make(PW, PH);
    const g = cutout.getContext('2d');
    g.drawImage(photo, 0, 0);
    const img = g.getImageData(0, 0, PW, PH), d = img.data;
    for (let y = 0; y < PH; y++) for (let px = 0; px < PW; px++) {
      const k = (y * PW + px) * 4;
      if (Math.hypot(px - cx, y - cy) < r) continue;
      const warm = d[k] - d[k + 2];                       // sky is cool, everything else is warm
      let a = Math.max(0, Math.min(1, (warm - 1) / 20));
      if (!spec.keep(px, y)) a = 0;
      if (a > 0 && a < 1) {
        /* take the blue that bled into soft edges back out */
        const sky = [134, 164, 172];
        for (let i = 0; i < 3; i++) d[k + i] = Math.max(0, Math.min(255, (d[k + i] - (1 - a) * sky[i]) / a));
      }
      d[k + 3] = a * 255;
    }
    g.putImageData(img, 0, 0);
  }

  /* things that hang in front of the glass (the velvet ribbon) are laid back on top */
  let front = null;
  if (spec.ribbon) {
    front = make(PW, PH);
    const g = front.getContext('2d');
    g.drawImage(photo, 0, 0);
    const img = g.getImageData(0, 0, PW, PH), d = img.data;
    for (let y = 0; y < PH; y++) for (let px = 0; px < PW; px++) {
      const k = (y * PW + px) * 4;
      const dist = Math.hypot(px - cx, y - cy) / r;
      const red = d[k] > 28 && d[k + 1] < d[k] * .42 && d[k + 2] < d[k] * .5;
      const gold = y < cy - r * .93 && Math.abs(px - cx) < 74;
      d[k + 3] = (dist < 1.05 && ((red && (dist > .74 || y < cy - r * .62)) || gold)) ? 255 : 0;
    }
    g.putImageData(img, 0, 0);
  }

  /* the photograph with all four edges melting into the sky colour */
  const feather = (g, w, h, horizontal, stops) => {
    const m = horizontal ? g.createLinearGradient(0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([at, a]) => m.addColorStop(at, `rgba(0,0,0,${a})`));
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  };
  let soft = null, dunes = null;
  if (!spec.cut) {
    soft = make(PW, PH);
    const g = soft.getContext('2d');
    g.drawImage(photo, 0, 0);
    feather(g, PW, PH, true, [[0, 0], [.16, 1], [.84, 1], [1, 0]]);
    if (!spec.dunes) feather(g, PW, PH, false, [[0, 0], [.07, 1], [.9, 1], [1, 0]]);
  }
  if (spec.dunes) {
    dunes = make(PW, PH - spec.dunes);
    const g = dunes.getContext('2d');
    g.drawImage(photo, 0, spec.dunes, PW, PH - spec.dunes, 0, 0, PW, PH - spec.dunes);
    feather(g, dunes.width, dunes.height, false, [[0, 0], [.22, 1], [1, 1]]);
  }

  const size = Math.round(r * 2);
  const glass = make(size, size), gx = glass.getContext('2d');
  let token = 0, fade = 1, previous = null, first = true;

  async function setArt(url) {
    const mine = ++token;
    const art = await load(url);
    if (mine !== token) return;
    previous = make(size, size); previous.getContext('2d').drawImage(glass, 0, 0);
    const R = size / 2, ground = floor - (cy - r);
    gx.globalCompositeOperation = 'source-over';
    gx.clearRect(0, 0, size, size);
    const s = Math.max(size / art.width, (ground + 20) / art.height);
    gx.drawImage(art, (size - art.width * s) / 2, (ground + 20 - art.height * s) * .45, art.width * s, art.height * s);
    /* a snow drift along the bottom of the glass */
    const drift = gx.createLinearGradient(0, ground - 46, 0, ground + 20);
    drift.addColorStop(0, 'rgba(255,248,236,0)'); drift.addColorStop(.45, 'rgba(255,244,228,.92)'); drift.addColorStop(1, spec.driftShade);
    gx.fillStyle = drift;
    gx.beginPath(); gx.moveTo(0, size);
    for (let px = 0; px <= size; px += 8) gx.lineTo(px, ground - 24 - Math.sin(px / size * 7.3) * 9 - Math.sin(px / size * 17) * 4);
    gx.lineTo(size, size); gx.fill();
    /* curvature: edges fall into shade and light */
    const v = gx.createRadialGradient(R * .92, R * .86, R * .45, R, R, R);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.78, 'rgba(60,24,10,.16)'); v.addColorStop(.93, 'rgba(255,236,210,.30)'); v.addColorStop(1, 'rgba(255,250,240,.55)');
    gx.fillStyle = v; gx.fillRect(0, 0, size, size);
    /* window reflections */
    gx.lineCap = 'round';
    const arc = (rad, a0, a1, w, alpha) => { gx.strokeStyle = `rgba(255,255,255,${alpha})`; gx.lineWidth = w; gx.beginPath(); gx.arc(R, R, rad, a0, a1); gx.stroke(); };
    gx.filter = 'blur(4px)';
    arc(R * .80, -1.12, -.42, R * .085, .30);
    arc(R * .80, -.30, -.18, R * .085, .24);
    arc(R * .86, 2.45, 2.95, R * .03, .22);
    gx.filter = 'none';
    /* soft edge so the photographed glass rim shows around the winter */
    gx.globalCompositeOperation = 'destination-in';
    const m = gx.createRadialGradient(R, R, R * .875, R, R, R * .962);
    m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
    gx.fillStyle = m; gx.fillRect(0, 0, size, size);
    const low = gx.createLinearGradient(0, ground + 2, 0, ground + 18);
    low.addColorStop(0, '#000'); low.addColorStop(1, 'rgba(0,0,0,0)');
    gx.fillStyle = low; gx.fillRect(0, 0, size, size);
    fade = first ? 1 : 0;
    first = false;
  }

  const bits = Array.from({ length: 170 }, () => ({ a: Math.random() * 6.3, d: Math.sqrt(Math.random()) * .9, s: Math.random(), p: Math.random() * 6.3 }))
    .map(b => ({ x: Math.cos(b.a) * b.d, y: Math.sin(b.a) * b.d, vx: 0, vy: 0, s: b.s, p: b.p }));
  const shake = () => bits.forEach(b => { const a = Math.random() * 6.3, v = .6 + Math.random() * 1.6; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v - .5; });

  let W = 0, H = 0, d = 1, view = { s: 1, x: 0, y: 0 };
  function resize() {
    d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * d; canvas.height = H * d;
    view = spec.place(W, H, PW, PH);
  }
  addEventListener('resize', resize); resize();

  function backdrop() {
    x.setTransform(d, 0, 0, d, 0, 0);
    const g = x.createLinearGradient(0, view.y, 0, view.y + PH * view.s);
    (spec.sky || stops).forEach(([at, c]) => g.addColorStop(at, c));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }

  let last = 0;
  function frame(ms) {
    const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t;
    backdrop();
    const bob = Math.sin(t * .9) * (spec.bob || 0);
    x.setTransform(d * view.s, 0, 0, d * view.s, d * view.x, d * (view.y + bob));
    x.drawImage(cutout || soft, 0, 0);
    if (dunes) {
      const left = -view.x / view.s, top = spec.dunes, wide = W / view.s;
      const tall = (PH - top) * Math.max(1, wide / PW);
      x.drawImage(dunes, left, top, wide, tall);
      const under = (H - view.y) / view.s - top - tall;
      if (under > 0) {
        const hex = spec.dunesFloor, blend = x.createLinearGradient(0, top + tall * .45, 0, top + tall);
        blend.addColorStop(0, hex + '00'); blend.addColorStop(1, hex);
        x.fillStyle = blend; x.fillRect(left, top + tall * .45, wide, tall * .55 + 1); x.fillStyle = spec.dunesFloor; x.fillRect(left, top + tall - 2, wide, under + 4); }
    }

    fade = Math.min(1, fade + dt * 1.6);
    if (previous && fade < 1) x.drawImage(previous, cx - r, cy - r);
    x.globalAlpha = fade; x.drawImage(glass, cx - r, cy - r); x.globalAlpha = 1;

    /* snow inside the glass */
    x.fillStyle = '#fffaf0';
    for (const b of bits) {
      const keep = Math.pow(.25, dt);
      b.vx = b.vx * keep + Math.sin(t + b.p) * .08 * dt;
      b.vy = b.vy * keep + (.12 + b.s * .1) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      const ground = (floor - cy) / r - .1;
      if (b.y > ground) { b.y = -.82; b.x = (Math.random() - .5) * 1.1; b.vx = b.vy = 0; }
      const far = Math.hypot(b.x, b.y);
      if (far > .9) { b.x *= .9 / far; b.y *= .9 / far; b.vx *= -.4; b.vy *= -.4; }
      x.globalAlpha = .45 + b.s * .5;
      x.beginPath(); x.arc(cx + b.x * r, cy + b.y * r, 1.2 + b.s * b.s * 3.4, 0, 6.3); x.fill();
    }
    x.globalAlpha = 1;
    if (front) x.drawImage(front, 0, 0);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    setArt, shake,
    inGlass(px, py) { return Math.hypot((px - view.x) / view.s - cx, (py - view.y) / view.s - cy) < r; },
    box() { return view; }
  };
};
