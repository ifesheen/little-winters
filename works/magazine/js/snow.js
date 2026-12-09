window.H = window.H || {};
H.snow = (function () {
  const c = document.getElementById("snow"), x = c.getContext("2d");
  let w, h, flakes = [], on = true, wind = 0, target = 0, raf, dpr;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(240, Math.floor((w * h) / 6500));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random(), p: Math.random() * 6.28 }));
  }
  let t = 0;
  function frame() {
    if (!on) return;
    t += 0.016; wind += (target - wind) * 0.02; x.clearRect(0, 0, w, h);
    for (const f of flakes) {
      const r = 0.8 + f.z * 2.8;
      f.y += 0.35 + f.z * 1.1; f.x += Math.sin(t + f.p) * 0.35 + wind * (0.3 + f.z);
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      if (f.x > w + 5) f.x = -5; if (f.x < -5) f.x = w + 5;
      x.globalAlpha = 0.35 + f.z * 0.55; x.fillStyle = "#fff"; x.beginPath(); x.arc(f.x, f.y, r, 0, 6.283); x.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function toggle(v) { on = v === undefined ? !on : !!v; cancelAnimationFrame(raf); if (on) frame(); else x.clearRect(0, 0, w, h); return on; }
  addEventListener("resize", size);
  addEventListener("pointermove", (e) => (target = (e.clientX / innerWidth - 0.5) * 1.6), { passive: true });
  size(); if (!reduce) frame(); else on = false;
  return { toggle, get on() { return on; } };
})();
