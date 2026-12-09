// Night over the bay: the words, then the show.
function Fireworks(el, clock, replay) {
  el.innerHTML = "<canvas></canvas><canvas></canvas>";
  const [bg, cv] = el.children;
  cv.style.cssText = bg.style.cssText = "position:absolute;inset:0";
  const b = bg.getContext("2d"), g = cv.getContext("2d");
  let W, H0, water;
  const rnd = (a, c) => a + Math.random() * (c - a);

  function city() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H0 = innerHeight; water = H0 * .76;
    for (const c of [bg, cv]) { c.width = W * d; c.height = H0 * d; }
    b.setTransform(d, 0, 0, d, 0, 0); g.setTransform(d, 0, 0, d, 0, 0);
    const sky = b.createLinearGradient(0, 0, 0, water);
    sky.addColorStop(0, "#180c13"); sky.addColorStop(.6, "#291521"); sky.addColorStop(1, "#9a1d58");
    b.fillStyle = sky; b.fillRect(0, 0, W, water);
    for (let i = 0; i < 220; i++) { b.fillStyle = `rgba(255,255,255,${rnd(.15, .8)})`; b.fillRect(rnd(0, W), rnd(0, water * .75), 1.4, 1.4); }
    for (let i = 0; i < 14; i++) { b.fillStyle = "rgba(255,130,190,.18)"; b.beginPath(); b.ellipse(rnd(0, W), rnd(water * .45, water * .72), rnd(60, 180), rnd(5, 13), 0, 0, 7); b.fill(); }
    const moon = b.createRadialGradient(W * .17, H0 * .3, 0, W * .17, H0 * .3, 60);
    moon.addColorStop(0, "#ffffff"); moon.addColorStop(.22, "#fff1f8"); moon.addColorStop(1, "#00000000"); b.fillStyle = moon; b.fillRect(W * .17 - 60, H0 * .3 - 60, 120, 120);
    for (const [color, max, min] of [["#301926", .17, .05], ["#1c0e16", .11, .03]])
      for (let x = 0; x < W;) {
        const w = rnd(12, 34), h = rnd(H0 * min, H0 * max);
        b.fillStyle = color; b.fillRect(x, water - h, w, h);
        for (let y = water - h + 5; y < water - 5; y += 7) for (let xx = x + 3; xx < x + w - 3; xx += 6)
          if (Math.random() < .3) { b.fillStyle = Math.random() < .7 ? "#f990bc" : "#faa4c8"; b.fillRect(xx, y, 2, 3); }
        x += w + rnd(0, 6);
      }
    const u = H0 / 100;
    // red lattice tower
    const tx = W * .83;
    b.strokeStyle = "#f5468f"; b.shadowColor = "#de5394"; b.shadowBlur = 16; b.lineWidth = 2.5; b.beginPath();
    b.moveTo(tx - 4 * u, water); b.quadraticCurveTo(tx - u, water - 12 * u, tx, water - 34 * u); b.quadraticCurveTo(tx + u, water - 12 * u, tx + 4 * u, water);
    for (let i = 1; i < 8; i++) { const y = water - i * 3.4 * u, r = 3.6 * u * Math.pow(1 - i / 9, 1.8); b.moveTo(tx - r, y); b.lineTo(tx + r, y); }
    b.stroke();
    // white spire
    const sx = W * .62;
    b.strokeStyle = "#fdd1e3"; b.shadowColor = "#faa4c8"; b.beginPath();
    b.moveTo(sx - 1.8 * u, water); b.lineTo(sx, water - 38 * u); b.lineTo(sx + 1.8 * u, water); b.moveTo(sx, water - 38 * u); b.lineTo(sx, water - 45 * u);
    b.stroke(); b.fillStyle = "#fff1f8"; b.fillRect(sx - 1.4 * u, water - 27 * u, 2.8 * u, 1.2 * u);
    // bridge
    b.strokeStyle = "#fff1f8"; b.shadowColor = "#ffffff"; b.shadowBlur = 8; b.lineWidth = 1.6; b.beginPath();
    const by = water - 3 * u;
    b.moveTo(W * .12, by); b.lineTo(W * .54, by);
    for (const px of [W * .23, W * .43]) {
      b.moveTo(px, water); b.lineTo(px, by - 13 * u);
      for (let i = 1; i <= 5; i++) { b.moveTo(px, by - 13 * u + i * u); b.lineTo(px - i * W * .019, by); b.moveTo(px, by - 13 * u + i * u); b.lineTo(px + i * W * .019, by); }
    }
    b.stroke(); b.shadowBlur = 0;
    // water + reflections
    const sea = b.createLinearGradient(0, water, 0, H0); sea.addColorStop(0, "#24131d"); sea.addColorStop(1, "#10080d");
    b.fillStyle = sea; b.fillRect(0, water, W, H0 - water);
    for (let i = 0; i < W / 2.2; i++) {
      b.fillStyle = ["#f990bc55", "#fa9fc555", "#faa4c844"][i % 3];
      const x = rnd(0, W), y = rnd(water + 2, H0);
      b.fillRect(x, y, rnd(1, 3), rnd(3, 14));
    }
    // floating lanterns
    for (let i = 0; i < W / 18; i++) {
      const x = rnd(0, W), y = rnd(water + 8, H0 * .93), s = 2 + (y - water) / (H0 - water) * 5;
      b.shadowColor = "#f764a1"; b.shadowBlur = 14; b.fillStyle = "#fbaacc"; b.fillRect(x, y, s, s * 1.4);
    }
    b.shadowBlur = 0;
  }
  city();

  const rockets = [], sparks = [];
  const COLORS = [[330], [345], [315], [355], [300], [325]];
  function launch(shape) {
    const hue = COLORS[Math.floor(Math.random() * COLORS.length)][0];
    rockets.push({ x: rnd(W * .1, W * .9), y: water, ty: rnd(H0 * .13, H0 * .45), hue, shape });
  }
  let flash = 0, flashHue = 0;
  function burst(r) {
    Sound.boom(); flash = 1; flashHue = r.hue;
    const R = Math.min(W, H0) * rnd(.35, .55);
    const n = r.shape === "heart" ? 90 : 130;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283;
      let vx, vy;
      if (r.shape === "heart") {
        vx = Math.pow(Math.sin(a), 3) * R * .9;
        vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * R * .9;
      } else {
        const sp = R * (i % 4 ? rnd(.75, 1) : rnd(.2, .6));
        vx = Math.cos(a) * sp; vy = Math.sin(a) * sp;
      }
      sparks.push({ x: r.x, y: r.y, vx: vx * 1.5, vy: vy * 1.5, life: 1, fade: rnd(.4, .65), hue: r.hue + rnd(-14, 14), heart: r.shape === "heart" });
    }
  }
  clock.loop(dt => {
    if (innerWidth !== W || innerHeight !== H0) city();
    g.globalCompositeOperation = "destination-out"; g.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 9)})`; g.fillRect(0, 0, W, H0);
    g.globalCompositeOperation = "lighter";
    if (flash > .02) {
      const f = g.createRadialGradient(W / 2, H0 * .3, 0, W / 2, H0 * .3, W * .7);
      f.addColorStop(0, `hsla(${flashHue},80%,55%,${flash * .05})`); f.addColorStop(1, "#00000000");
      g.fillStyle = f; g.fillRect(0, 0, W, H0); flash *= Math.pow(.2, dt);
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y -= H0 * .85 * dt;
      g.fillStyle = "#fcc3db"; g.fillRect(r.x - 1.2, r.y, 2.4, 12);
      if (r.y <= r.ty) { burst(r); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= s.fade * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      const drag = Math.pow(s.heart ? .08 : .16, dt), px = s.x, py = s.y;
      s.vx *= drag; s.vy = s.vy * drag + 55 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      g.strokeStyle = `hsla(${s.hue},100%,${60 + s.life * 8}%,${s.life * .85})`; g.lineWidth = 1 + s.life * 1.2;
      g.beginPath(); g.moveTo(px - s.vx * .035, py - s.vy * .035); g.lineTo(s.x, s.y); g.stroke();
      if (Math.random() < .015) { g.fillStyle = "#ffffff88"; g.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); }
    }
  });

  const cta = H(el, "button", "cta", "Light the fireworks");
  let playing = false;
  cta.onclick = () => {
    cta.remove(); playing = true;
    const big = H(el, "div", "big", CONFIG.fireworkWords.map(w => `<b>${w}</b>`).join(""));
    [...big.children].forEach((w, i) => clock.wait(300 + i * 850, () => { w.classList.add("on"); Sound.pop(); }));
    clock.wait(5000, () => { big.style.opacity = 0; clock.wait(1000, () => big.remove()); show(); });
  };
  function show() {
    const sub = H(el, "div", "sub");
    CONFIG.fireworkLines.forEach((line, i) => clock.wait(800 + i * 4200, () => { sub.textContent = line; sub.animate([{ opacity: 0 }, { opacity: 1 }], 900); }));
    for (let i = 0; i < 52; i++) clock.wait(i * 330, () => { launch(i % 9 === 5 ? "heart" : ""); if (i % 11 === 0) { launch(); launch(); } });
    for (let i = 0; i < 12; i++) clock.wait(17400 + i * 90, () => launch(i % 3 ? "" : "heart"));
    clock.wait(20500, () => {
      const again = H(el, "button", "cta", "Watch again");
      again.onclick = replay;
    });
  }
  el.onpointerdown = e => {
    if (!playing || e.target.closest("button")) return;
    rockets.push({ x: e.clientX, y: water, ty: Math.min(e.clientY, water - 40), hue: rnd(300, 358), shape: Math.random() < .25 ? "heart" : "" });
  };
}
