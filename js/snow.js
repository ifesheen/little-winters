/* Snow over the whole page: far dust, soft flakes, a few real crystals and big blurred ones up close. */
window.Snow = function (canvas, opts) {
  const x = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tint = (opts && opts.tint) || '255,255,255';
  let W = 0, H = 0, flakes = [], wind = 0, last = 0;

  function sprite(size, soft) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, `rgba(${tint},1)`);
    grad.addColorStop(soft, `rgba(${tint},.82)`);
    grad.addColorStop(1, `rgba(${tint},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    return c;
  }
  function crystal() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.translate(32, 32); g.strokeStyle = `rgba(${tint},.95)`; g.lineWidth = 2.4; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -29);
      for (const [d, l] of [[12, 8], [21, 6]]) { g.moveTo(-l * .8, -d - l * .7); g.lineTo(0, -d); g.lineTo(l * .8, -d - l * .7); }
      g.stroke();
    }
    return c;
  }
  const dot = sprite(32, .55), puff = sprite(64, .28), blur = sprite(96, .06), star = crystal();

  const make = (kind, y) => {
    const f = { kind, x: Math.random() * W, y: y === undefined ? Math.random() * H : y, p: Math.random() * 6.3, a: Math.random() * 6.3, spin: (Math.random() - .5) * .9 };
    if (kind === 0) Object.assign(f, { s: 2 + Math.random() * 3, v: 16 + Math.random() * 18, o: .4 + Math.random() * .4, img: dot });
    if (kind === 1) Object.assign(f, { s: 6 + Math.random() * 7, v: 34 + Math.random() * 28, o: .65 + Math.random() * .35, img: puff });
    if (kind === 2) Object.assign(f, { s: 13 + Math.random() * 13, v: 40 + Math.random() * 26, o: .55 + Math.random() * .4, img: star });
    if (kind === 3) Object.assign(f, { s: 30 + Math.random() * 46, v: 80 + Math.random() * 60, o: .22 + Math.random() * .28, img: blur });
    return f;
  };

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * d; canvas.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    const k = Math.min(1, W * H / (1440 * 900) * 1.6 + .2) * (still ? .35 : 1);
    flakes = [];
    [[0, 260], [1, 110], [2, 26], [3, 14]].forEach(([kind, n]) => { for (let i = 0; i < n * k; i++) flakes.push(make(kind)); });
  }

  function frame(ms) {
    const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t;
    wind *= Math.pow(.3, dt);
    if (!W && canvas.clientWidth) resize();
    if (!canvas.clientWidth) { requestAnimationFrame(frame); return; }
    x.clearRect(0, 0, W, H);
    for (const f of flakes) {
      if (!still) {
        f.y += f.v * dt;
        f.x += (Math.sin(t * .6 + f.p) * 18 + wind * (f.v / 60)) * dt;
        f.a += f.spin * dt;
        if (f.y > H + f.s) { f.y = -f.s; f.x = Math.random() * W; }
        if (f.x < -f.s) f.x += W + f.s * 2; else if (f.x > W + f.s) f.x -= W + f.s * 2;
      }
      x.globalAlpha = f.o;
      if (f.kind === 2) {
        x.save(); x.translate(f.x, f.y); x.rotate(f.a); x.drawImage(f.img, -f.s / 2, -f.s / 2, f.s, f.s); x.restore();
      } else x.drawImage(f.img, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
    }
    requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  addEventListener('pointermove', e => { wind = Math.max(-220, Math.min(220, wind + e.movementX * .5)); });
  resize(); requestAnimationFrame(frame);
  return { gust: v => { wind = Math.max(-320, Math.min(320, wind + v)); }, resize };
};
