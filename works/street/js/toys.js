// Every window is a little stage with its own toy.
// makeStage() rebuilds the painted window in layers so the object can move on its own.
function makeStage(host, day, clock) {
  const { arch: A, parts, ox, oy } = geo(day);
  const img = `<image href="house.webp" x="${-ox * 3}" y="${-oy * 3}" width="3072" height="4608"/>`;
  const mid = (A.l + A.r) / 2, rad = (A.r - A.l) / 2, spring = A.t + Math.min(rad, (A.b - A.t) * .38);
  const archPath = `M${A.l} ${A.b + 14}V${spring}C${A.l} ${A.t + 20} ${mid - rad * .6} ${A.t} ${mid} ${A.t}S${A.r} ${A.t + 20} ${A.r} ${spring}V${A.b + 14}Z`;
  const poly = p => p.map(q => q.join(",")).join(" ");
  let defs = `<clipPath id="arch"><path d="${archPath}"/></clipPath><clipPath id="sill"><rect x="0" y="${A.b - 14}" width="480" height="200"/></clipPath>
    <radialGradient id="glow" cx=".5" cy=".62" r=".65"><stop offset="0" stop-color="#d98a1c"/><stop offset=".45" stop-color="#8a5210"/><stop offset="1" stop-color="#2c1a08"/></radialGradient>
    <radialGradient id="soft"><stop offset="0" stop-color="#fff8d0"/><stop offset=".4" stop-color="#ffd36b" stop-opacity=".7"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>`;
  for (const k in parts) defs += `<clipPath id="cut-${k}"><polygon points="${poly(parts[k])}"/></clipPath>`;

  // painted alcove that sits behind the loose object
  let room = `<rect width="480" height="510" fill="url(#glow)"/>`;
  for (const s of [-1, 1]) {
    const x = mid + s * rad * .66;
    room += `<g opacity=".75"><rect x="${x - 26}" y="${spring - 5}" width="52" height="${A.b - spring}" rx="20" fill="#e89a22"/><path d="M${x} ${spring - 5}V${A.b}M${x - 26} ${spring + 55}h52M${x - 26} ${spring + 130}h52" stroke="#5a350a" stroke-width="6"/></g>`;
  }
  for (let i = 0; i < 46; i++) room += `<circle cx="${A.l + (i * 71) % (A.r - A.l)}" cy="${A.t + (i * 113) % (A.b - A.t)}" r="${1.5 + i % 4}" fill="#ffe7a0" opacity="${.25 + (i % 5) * .13}"/>`;
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, x = mid + s * (rad - 26 - (i % 5) * 14), y = A.b - 8 - (i % 4) * 13;
    room += `<ellipse cx="${x}" cy="${y}" rx="27" ry="7" fill="${["#1f5a2c", "#2f7a3a", "#174622"][i % 3]}" transform="rotate(${s * (20 + (i * 17) % 70) + (i % 3) * 8} ${x} ${y})"/>`;
  }

  host.innerHTML = `<svg viewBox="0 0 480 510"><defs>${defs}</defs>${img}<g clip-path="url(#arch)">${room}</g><g class="back"></g><g class="mid"></g><g clip-path="url(#sill)" pointer-events="none">${img}</g>
    <text x="${mid}" y="${A.t + 78}" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-weight="700" font-size="78" fill="#fff0c8" stroke="#3a2306" stroke-width="5" paint-order="stroke" pointer-events="none">${day}</text>
    <g class="front" pointer-events="none"></g></svg>`;
  const svg = host.firstChild;
  const back = $(".back", svg), midG = $(".mid", svg), front = $(".front", svg);

  // a loose piece of the painting
  const piece = (k = "a", parent = midG) => {
    const g = G(parent);
    G(g, img, { "clip-path": `url(#cut-${k})` });
    return g;
  };
  const box = (k = "a") => {
    const xs = parts[k].map(p => p[0]), ys = parts[k].map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return { x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  };

  // particles, driven by one loop
  const bits = [];
  const SHAPE = {
    star: "M0-10L2.9-3.1 10-3 4.5 1.8 6.2 9 0 5-6.2 9-4.5 1.8-10-3-2.9-3.1Z",
    heart: "M0 8C-15-2-9-13 0-5C9-13 15-2 0 8Z",
    dot: "M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z",
    strip: "M-3-8h6v16h-6Z"
  };
  const COLORS = ["#ff6fa5", "#ffd36b", "#fff6ea", "#8fe3c0", "#e23d5c"];
  function emit(x, y, o = {}) {
    const el = document.createElementNS(NS, "path");
    el.setAttribute("d", SHAPE[o.shape || "dot"]);
    el.setAttribute("fill", o.color || COLORS[Math.floor(Math.random() * COLORS.length)]);
    (o.layer || front).appendChild(el);
    bits.push({ el, x, y, vx: o.vx ?? (Math.random() - .5) * 260, vy: o.vy ?? -80 - Math.random() * 200, g: o.g ?? 380, life: o.life ?? 1.5, age: 0, s: o.size ?? .7 + Math.random() * .7, r: Math.random() * 360, vr: (Math.random() - .5) * 400 });
  }
  const burst = (x, y, n = 24, o = {}) => { for (let i = 0; i < n; i++) emit(x, y, o); };

  const frames = [];
  clock.loop((dt, t) => {
    for (const f of frames) f(dt, t);
    for (let i = bits.length - 1; i >= 0; i--) {
      const p = bits[i];
      p.age += dt;
      if (p.age > p.life) { p.el.remove(); bits.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      p.el.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})`);
      p.el.setAttribute("opacity", Math.min(1, (p.life - p.age) * 2.5));
    }
  });

  // pointer in stage units
  const point = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const on = { down() {}, move() {}, up() {}, tap() {} };
  let held = null;
  host.onpointerdown = e => {
    try { host.setPointerCapture(e.pointerId); } catch {}
    const p = point(e);
    held = { x: p.x, y: p.y, lx: p.x, ly: p.y, moved: false };
    on.down(p);
  };
  host.onpointermove = e => {
    const p = point(e);
    if (held) {
      const d = { dx: p.x - held.lx, dy: p.y - held.ly, tx: p.x - held.x, ty: p.y - held.y };
      if (Math.hypot(d.tx, d.ty) > 10) held.moved = true;
      held.lx = p.x; held.ly = p.y;
      on.move(p, d);
    }
  };
  host.onpointerup = host.onpointercancel = e => {
    if (!held) return;
    const p = point(e), h = held;
    held = null;
    on.up(p, h);
    if (!h.moved && e.type === "pointerup") on.tap(p);
  };

  const bubble = (text, x = 240, y = A.t + 130) => {
    const w = text.length * 15 + 36;
    const g = G(front, `<rect x="${x - w / 2}" y="${y - 30}" width="${w}" height="46" rx="23" fill="#fff6ea"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="32" fill="#c2306b">${text}</text>`);
    g.animate([{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none", offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: "translateY(-20px)" }], { duration: 1900, fill: "forwards" });
    clock.wait(1900, () => g.remove());
  };

  return { A, mid, parts, svg, back, midG, front, piece, box, emit, burst, frames, on, bubble, clock };
}

// rotate/translate/scale an element around a point
const place = (el, { x = 0, y = 0, r = 0, s = 1, sx = s, sy = s, ox = 0, oy = 0 }) =>
  el.setAttribute("transform", `translate(${x + ox} ${y + oy}) rotate(${r}) scale(${sx} ${sy}) translate(${-ox} ${-oy})`);

// damped swing: v is the angular speed you add by touching it
function pendulum(S, el, ox, oy, { k = 28, damp = .9, max = 55, idle = 2.5, onSwing } = {}) {
  const p = { a: 0, v: 0, held: false };
  S.frames.push((dt, t) => {
    if (!p.held) { p.v += -p.a * k * dt; p.v *= Math.exp(-damp * dt); p.a += p.v * dt; }
    p.a = clamp(p.a, -max, max);
    place(el, { r: p.a + Math.sin(t * 1.7) * idle, ox, oy });
    onSwing && onSwing(p);
  });
  return p;
}
const sideKick = (p, mid, strength) => (p.x < mid ? -1 : 1) * strength;

const TOYS = {
  1(S) { // stocking: swing it, treats pop out
    const b = S.box(), sock = S.piece(), sw = pendulum(S, sock, 260, b.y0);
    S.on.tap = () => { sw.v += 150; S.burst(262, b.y0 + 15, 18, { vy: -320 - Math.random() * 80 }); S.burst(262, b.y0 + 15, 5, { shape: "heart", color: "#ff6fa5" }); Sound.chime(); };
    return "tap the stocking to see what's inside";
  },
  2(S) { // star: spin
    const b = S.box(), halo = G(S.back, `<circle cx="${b.cx}" cy="${b.cy}" r="170" fill="url(#soft)" opacity=".5"/>`), star = S.piece();
    let a = 0, v = 25;
    S.frames.push((dt, t) => { a += v * dt; v += (25 - v) * dt * .8; place(star, { r: a, s: 1 + Math.sin(t * 3) * .03, ox: b.cx, oy: b.cy }); halo.setAttribute("opacity", clamp(.6 + Math.abs(v) / 900 + Math.sin(t * 2) * .2, 0, 1)); if (Math.abs(v) > 120 && Math.random() < .4) S.emit(b.cx + (Math.random() - .5) * 220, b.cy + (Math.random() - .5) * 220, { shape: "star", color: "#fff1b8", vx: 0, vy: 0, g: 40, life: .7 }); });
    S.on.move = (p, d) => { v = clamp(v + (d.dx - d.dy) * 6, -900, 900); };
    S.on.tap = () => { v = 600; S.burst(b.cx, b.cy, 30, { shape: "star", color: "#ffe08a", g: 80 }); Sound.chime(); };
    return "swipe to spin the star";
  },
  3(S) { // gift: three taps to open
    const bx = S.box("box"), body = S.piece("box"), lid = S.piece("lid");
    let n = 0, open = false;
    S.on.tap = () => {
      if (open) { open = false; n = 0; lid.style.transition = "transform .5s"; lid.style.transform = ""; return; }
      n++; Sound.pop();
      for (const el of [body, lid]) el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-9px)" }, { transform: "translateX(9px)" }, { transform: "translateX(0)" }], { duration: 120 + n * 40, iterations: n });
      if (n === 3) {
        open = true; lid.style.transition = "transform .7s cubic-bezier(.2,1.4,.4,1)"; lid.style.transformOrigin = `${bx.cx}px ${bx.y0}px`;
        lid.style.transform = "translate(-70px,-120px) rotate(-26deg)";
        S.burst(bx.cx, bx.y0, 55, { shape: "strip", vy: -380 }); S.bubble("for you!"); Sound.chime();
      }
    };
    return "tap three times to unwrap";
  },
  4(S) { // bell
    const b = S.box(), bell = S.piece();
    let last = 0;
    const sw = pendulum(S, bell, b.cx, b.y0 + 20, { k: 55, damp: 1.1, max: 40, onSwing(p) {
      const side = Math.sign(p.a);
      if (side !== last && Math.abs(p.v) > 45) {
        last = side; Sound.chime();
        for (const s of [-1, 1]) { const w = G(S.front, `<path d="M${b.cx + s * 125} ${b.cy - 30}q${s * 34} 45 0 90M${b.cx + s * 150} ${b.cy - 50}q${s * 50} 65 0 130" stroke="#fff1b8" stroke-width="7" fill="none" stroke-linecap="round"/>`); w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }); S.clock.wait(500, () => w.remove()); }
      }
    } });
    S.on.tap = p => { sw.v -= sideKick(p, b.cx, 230); };
    S.on.move = (p, d) => { sw.v -= d.dx * 4; };
    return "ring the bell: tap or swipe";
  },
  5(S) { // candy cane: twirl like a baton
    const b = S.box(), cane = S.piece();
    let a = 0, v = 0;
    S.frames.push((dt, t) => { a += v * dt; v *= Math.exp(-1.3 * dt); if (Math.abs(v) < 60) a += (Math.round(a / 360) * 360 - a) * dt * 4; place(cane, { r: a + Math.sin(t * 2) * 4, ox: b.cx, oy: b.cy }); if (Math.abs(v) > 200 && Math.random() < .5) S.emit(b.cx + Math.cos(a / 57) * 100, b.cy + Math.sin(a / 57) * 100, { color: Math.random() < .5 ? "#e23d5c" : "#fff", vx: 0, vy: 0, g: 100, life: .6 }); });
    S.on.move = (p, d) => { v = clamp(v + d.dx * 14, -1400, 1400); };
    S.on.tap = () => { v += 900; Sound.pop(); };
    return "swipe to twirl it";
  },
  6(S) { // wreath: light it up
    const b = S.box(), w = S.piece();
    const cx = b.cx, cy = b.y0 + 140;
    let n = 0;
    S.frames.push((dt, t) => place(w, { r: Math.sin(t * 1.2) * 3, ox: cx, oy: b.y0 }));
    S.on.tap = () => {
      const color = ["#fff1b8", "#ff8fbd", "#9ff0d4"][n++ % 3];
      for (let i = 0; i < 14; i++) S.clock.wait(i * 55, () => { const a = i / 14 * 6.283 - 1.57; const l = G(w, `<circle cx="${cx + Math.cos(a) * 112}" cy="${cy + Math.sin(a) * 112}" r="${17 - n % 3 * 2}" fill="url(#soft)"/><circle cx="${cx + Math.cos(a) * 112}" cy="${cy + Math.sin(a) * 112}" r="6" fill="${color}"/>`); S.clock.wait(4000, () => l.remove()); Sound.pop(); });
      S.clock.wait(850, () => S.burst(cx, cy, 14, { shape: "heart", color: "#ff6fa5", g: 60 }));
    };
    return "tap to switch on the lights";
  },
  7(S) { // mittens: swing, then high five
    const bl = S.box("l"), br = S.box("r");
    const strg = G(S.midG, `<path d="M${bl.cx - 130} 120Q${bl.cx} 200 ${(bl.cx + br.cx) / 2} 175T${br.cx + 100} 105" stroke="#f4e3c8" stroke-width="6" fill="none"/><path d="M${bl.cx} 170V${bl.y0 + 8}M${br.cx} 160V${br.y0 + 8}" stroke="#f4e3c8" stroke-width="5"/>`);
    const L = S.piece("l"), R = S.piece("r");
    const a = pendulum(S, L, bl.cx, bl.y0 - 40), c = pendulum(S, R, br.cx, br.y0 - 40);
    const touched = new Set();
    S.on.tap = p => {
      const left = p.x < (bl.cx + br.cx) / 2;
      (left ? a : c).v += left ? 130 : -130; touched.add(left); Sound.pop();
      if (touched.size === 2) { touched.clear(); S.clock.wait(250, () => { a.v = -170; c.v = 170; }); S.clock.wait(520, () => { S.burst((bl.cx + br.cx) / 2, 340, 18, { shape: "heart", color: "#ff6fa5" }); S.bubble("warm hands"); Sound.chime(); }); }
    };
    return "tap one mitten, then the other";
  },
  8(S) { // gingerbread dance
    const b = S.box(), man = S.piece();
    const oy = b.y1;
    let move = 0, start = 0, now = 0;
    S.frames.push((dt, t) => {
      now = t;
      const q = start ? (t - start) / 1.2 : 1;
      let o = { ox: b.cx, oy, r: Math.sin(t * 3) * 3 };
      if (q < 1) {
        const hop = Math.abs(Math.sin(q * 6.283 * 1.5));
        if (move === 0) Object.assign(o, { y: -hop * 70, r: Math.sin(q * 18) * 14 });
        else if (move === 1) Object.assign(o, { sx: Math.cos(q * 12.57), y: -hop * 40 });
        else if (move === 2) Object.assign(o, { x: Math.sin(q * 12.57) * 75, r: Math.sin(q * 12.57) * -18 });
        else Object.assign(o, { r: ease(q) * 360, oy: b.cy, y: -Math.sin(q * 3.14) * 60 });
      }
      place(man, o);
    });
    S.on.tap = () => { move = start ? (move + 1) % 4 : 0; start = now; S.bubble(["hop!", "twirl!", "slide!", "wheee!"][move]); S.burst(b.cx, b.y1, 10, { shape: "star" }); Sound.chime(); };
    return "tap and he dances (four moves)";
  },
  9(S) { // candle: make a wish
    const b = S.box(), light = G(S.back, `<circle cx="${b.cx}" cy="${b.y0 - 40}" r="190" fill="url(#soft)"/>`);
    S.piece();
    const x = b.cx, y = b.y0;
    const flame = G(S.midG, `<path d="M${x} ${y}q-4-10 0-20" stroke="#3a2306" stroke-width="5" fill="none"/><g class="f"><path d="M${x} ${y - 92}C${x + 32} ${y - 52} ${x + 28} ${y - 12} ${x} ${y - 12}S${x - 32} ${y - 52} ${x} ${y - 92}Z" fill="#ffb02e"/><path d="M${x} ${y - 64}C${x + 17} ${y - 40} ${x + 14} ${y - 18} ${x} ${y - 18}S${x - 17} ${y - 40} ${x} ${y - 64}Z" fill="#fff3b0"/></g>`);
    const f = $(".f", flame);
    let lit = true;
    S.frames.push((dt, t) => {
      place(f, { sx: 1 + Math.sin(t * 13) * .07, sy: 1 + Math.sin(t * 9) * .1, r: Math.sin(t * 5) * 4, ox: x, oy: y - 12 });
      f.setAttribute("display", lit ? "inline" : "none");
      light.setAttribute("opacity", lit ? .6 + Math.sin(t * 9) * .06 : .04);
      if (!lit && Math.random() < .12) S.emit(x, y - 25, { color: "#d9d2e0", vx: (Math.random() - .5) * 25, vy: -50, g: -20, life: 1.4, size: 1.3 });
    });
    S.on.tap = () => { lit = !lit; S.bubble(lit ? "shine again" : "make a wish…"); lit ? S.burst(x, y - 50, 14, { shape: "star", color: "#ffe08a", g: 60 }) : Sound.pop(); };
    return "tap to blow it out and make a wish";
  },
  10(S) { // snow globe: shake it
    const globe = S.piece(), b = S.box();
    const cx = b.cx, cy = b.y0 + 152, R = 142;
    let energy = .25;
    const snow = Array.from({ length: 90 }, () => {
      const el = document.createElementNS(NS, "circle");
      el.setAttribute("fill", "#fff"); el.setAttribute("r", 2 + Math.random() * 3.5); globe.appendChild(el);
      return { el, x: (Math.random() - .5) * R, y: Math.random() * R * .7, vx: 0, vy: 0 };
    });
    S.frames.push((dt, t) => {
      energy = Math.max(.12, energy * Math.exp(-.7 * dt));
      for (const s of snow) {
        s.vx += (Math.random() - .5) * energy * 900 * dt - s.y * energy * dt * 3;
        s.vy += (Math.random() - .5) * energy * 900 * dt + s.x * energy * dt * 3 + 35 * dt;
        s.vx *= Math.exp(-1.5 * dt); s.vy *= Math.exp(-1.5 * dt);
        s.x += s.vx * dt; s.y += s.vy * dt;
        const d = Math.hypot(s.x, s.y);
        if (d > R - 12) { s.x *= (R - 12) / d; s.y *= (R - 12) / d; s.vx *= -.4; s.vy *= -.4; }
        s.el.setAttribute("cx", cx + s.x); s.el.setAttribute("cy", cy + s.y);
      }
      place(globe, { r: Math.sin(t * 22) * Math.max(0, energy - .25) * 6, ox: cx, oy: b.y1 });
    });
    S.on.move = (p, d) => { energy = clamp(energy + Math.hypot(d.dx, d.dy) / 220, 0, 1.4); };
    S.on.tap = () => { energy = 1.2; Sound.chime(); };
    return "shake it: drag back and forth";
  },
  11(S) { // bauble pendulum
    const b = S.box(), g = G(S.midG), anchorY = S.A.t + 10;
    G(g, `<path d="M${b.cx} ${anchorY}V${b.y0 + 12}" stroke="#ffe3a0" stroke-width="4"/>`);
    S.piece("a", g);
    const sw = pendulum(S, g, b.cx, anchorY, { k: 16, damp: .45, max: 38, idle: 1.5, onSwing(p) { if (Math.abs(p.v) > 50 && Math.random() < .25) S.emit(b.cx - Math.sin(p.a / 57) * 240, b.cy, { shape: "star", color: "#fff1b8", vx: 0, vy: 0, g: 60, life: .8 }); } });
    S.on.move = p => { sw.held = true; const a = clamp(-Math.atan2(p.x - b.cx, p.y - anchorY) * 57.3, -38, 38); sw.v = (a - sw.a) * 8; sw.a = a; };
    S.on.up = () => { sw.held = false; };
    S.on.tap = p => { sw.v += sideKick(p, b.cx, 110); Sound.chime(); };
    return "pull the bauble and let go";
  },
  12(S) { // little house: lights and chimney
    const house = S.piece(), b = S.box();
    const dx = b.x0, dy = b.y0;
    const win = [[dx + 70, dy + 188, 32, 55], [dx + 158, dy + 180, 28, 42], [dx + 212, dy + 180, 28, 42], [dx + 68, dy + 112, 22, 28]];
    const lamps = win.map(([x, y, w, h]) => G(house, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#3a1e2c" opacity=".92"/>`));
    let n = 0, lit = 0;
    S.frames.push(() => { if (lit === 4 && Math.random() < .08) S.emit(dx + 195, dy + 5, { color: "#f3eefc", vx: 12 + Math.random() * 20, vy: -55, g: -8, life: 2, size: 1.8 }); });
    S.on.tap = () => {
      if (lit < 4) { lamps[lit].setAttribute("display", "none"); lit++; Sound.pop(); if (lit === 4) { S.bubble("someone's home"); S.burst(b.cx, b.cy, 16, { shape: "heart", color: "#ffd36b" }); Sound.chime(); } }
      else { lit = 0; lamps.forEach(l => l.removeAttribute("display")); }
    };
    return "tap to switch the lights on, one by one";
  },
  13(S) { // bow: pull to untie
    const b = S.box(), bow = S.piece();
    let pull = 0, done = false, target = 0, cur = 0;
    S.frames.push((dt, t) => { cur += (target - cur) * Math.min(1, dt * 14); place(bow, { sx: 1 - cur * .15, sy: 1 + cur * .45, r: Math.sin(t * 1.8) * 2, ox: b.cx, oy: b.y0 + 50 }); });
    S.on.move = (p, d) => {
      if (done) return;
      target = pull = clamp(d.ty / 150, 0, 1);
      if (pull >= 1) { done = true; target = 0; S.burst(b.cx, b.y0 + 70, 60, { shape: "strip", color: undefined }); S.bubble("a little present: today"); Sound.chime(); }
    };
    S.on.up = () => { if (!done) target = 0; done = false; };
    S.on.tap = () => { target = .35; S.clock.wait(160, () => { target = 0; }); Sound.pop(); };
    return "pull the ribbon downwards";
  },
  14(S) { // sleigh ride
    const b = S.box(), sl = S.piece();
    let t0 = -1, now = 0, drag = 0;
    S.frames.push((dt, t) => {
      now = t;
      let x = drag, y = Math.sin(t * 2) * 5, r = 0;
      if (t0 >= 0) {
        const q = (t - t0) / 2.6;
        if (q >= 1) t0 = -1;
        else {
          x = q < .5 ? ease(q * 2) * 520 : -520 + ease(q * 2 - 1) * 520;
          y = -Math.sin(q * 3.14) * 130; r = -Math.sin(q * 6.28) * 14;
          if (Math.random() < .7) S.emit(b.x0 + x, b.y1 - 30 + y, { shape: "star", color: "#fff1b8", vx: -40, vy: 20, g: 40, life: .9 });
        }
      }
      place(sl, { x, y, r, ox: b.cx, oy: b.cy });
    });
    const go = () => { if (t0 < 0) { t0 = now; Sound.chime(); S.bubble("hold on tight!"); } };
    S.on.move = (p, d) => { if (t0 < 0) drag = clamp(d.tx, -60, 90); };
    S.on.up = () => { if (drag > 50) go(); drag = 0; };
    S.on.tap = go;
    return "tap or push the sleigh to fly";
  },
  15(S) { // snowflake: draw your own sky
    const cx = S.mid, cy = (S.A.t + S.A.b) / 2 + 35;
    const arm = `<path d="M0 0V-128M0-92l-30-26M0-92l30-26M0-56l-36-30M0-56l36-30M0-24l-18-16M0-24l18-16" />`;
    const flake = G(S.midG, `<circle r="150" fill="url(#soft)" opacity=".35"/><g stroke="#fff3dc" stroke-width="13" stroke-linecap="round" fill="none">${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${arm}</g>`).join("")}</g><circle r="17" fill="#fff3dc"/>`);
    let a = 0, v = 12, s = 1;
    S.frames.push(dt => { a += v * dt; v += (12 - v) * dt; s += (1 - s) * dt * 5; place(flake, { x: cx, y: cy, r: a, s }); });
    const drop = p => S.emit(p.x, p.y, { shape: "star", color: "#fff", vx: (Math.random() - .5) * 60, vy: 10, g: 60, life: 1.8 });
    S.on.move = (p, d) => { v = clamp(v + d.dx * 5, -600, 600); drop(p); };
    S.on.tap = p => { s = 1.18; v += 200; for (let i = 0; i < 12; i++) drop(p); Sound.chime(); };
    return "drag to paint with snow";
  },
  16(S) { // pinecone: shake off the snow, a bird visits
    const b = S.box(), cone = S.piece();
    const sw = pendulum(S, cone, b.cx, b.y1, { k: 90, damp: 3, max: 16, idle: .6 });
    let n = 0, bird;
    S.on.tap = p => {
      sw.v += sideKick(p, b.cx, 170); Sound.pop();
      S.burst(b.cx, b.y0 + 30, 16, { color: "#fff", vy: -40, g: 420 });
      if (++n === 3 && !bird) {
        bird = G(S.front, `<ellipse rx="34" ry="28" fill="#c0603a"/><ellipse cx="6" cy="8" rx="22" ry="18" fill="#f2a65a"/><circle cx="20" cy="-20" r="19" fill="#c0603a"/><circle cx="26" cy="-23" r="4" fill="#1d0f14"/><path d="M36-20l18 4-18 7Z" fill="#ffd36b"/><path d="M-28-4l-30-14 8 22Z" fill="#8a3f28"/><path d="M-5 26v12M10 26v12" stroke="#5a2c1a" stroke-width="4"/>`);
        const y = b.y0 - 16;
        S.clock.tween(900, q => place(bird, { x: lerp(-60, b.cx, ease(q)), y: y - Math.sin(q * 3.14) * 70 }), () => { S.bubble("chirp!", b.cx - 90, y - 30); Sound.chime(); });
      }
    };
    return "tap to shake off the snow… three times";
  },
  17(S) { // train
    const b = S.box(), tr = S.piece();
    let t0 = -1, now = 0;
    S.frames.push((dt, t) => {
      now = t;
      let x = 0, y = 0;
      if (t0 >= 0) {
        const q = (t - t0) / 3.4;
        if (q >= 1) t0 = -1;
        else { x = q < .5 ? -ease(q * 2) * 480 : 480 - ease(q * 2 - 1) * 480; y = Math.sin(t * 28) * 3; }
      }
      place(tr, { x, y });
      if (Math.random() < (t0 >= 0 ? .35 : .04)) S.emit(b.x0 + 100 + x, b.y0 + 2, { color: "#f4eefc", vx: 25 + Math.random() * 30, vy: -60, g: -15, life: 1.4, size: 2 });
    });
    S.on.tap = () => { if (t0 < 0) { t0 = now; S.bubble("choo choo!"); Sound.chime(); } };
    return "tap to start the engine";
  },
  18(S) { // candy: spin and unwrap
    const b = S.box(), c = S.piece();
    let a = 0, v = 0, n = 0;
    S.frames.push((dt, t) => { a += v * dt; v *= Math.exp(-1.6 * dt); if (Math.abs(v) < 90) a += (Math.round(a / 360) * 360 - a) * dt * 5; place(c, { r: a + Math.sin(t * 2.2) * 5, y: Math.sin(t * 1.6) * 8, ox: b.cx, oy: b.cy }); });
    S.on.move = (p, d) => { v = clamp(v + (d.dx + d.dy) * 10, -1200, 1200); };
    S.on.tap = () => { v += 760; n++; S.burst(b.cx, b.cy, 30, { shape: "strip" }); S.bubble(["peppermint!", "sweet like you", "one more?"][n % 3]); Sound.chime(); };
    return "tap the candy, or spin it";
  },
  19(S) { // santa hat: toss it
    const b = S.box(), hat = S.piece();
    let x = 0, y = 0, vx = 0, vy = 0, held = false, r = 0;
    S.frames.push((dt, t) => {
      if (!held) { vx += -x * 60 * dt; vy += -y * 60 * dt; vx *= Math.exp(-4 * dt); vy *= Math.exp(-4 * dt); x += vx * dt; y += vy * dt; }
      r += (clamp(x / 6, -25, 25) - r) * dt * 10;
      place(hat, { x, y, r: r + Math.sin(t * 1.5) * 1.5, ox: b.cx, oy: b.cy });
    });
    S.on.down = () => { held = true; };
    S.on.move = (p, d) => { x = clamp(x + d.dx, -150, 150); y = clamp(y + d.dy, -200, 40); };
    S.on.up = (p, h) => { held = false; if (h.moved) { S.bubble("ho ho ho!"); Sound.chime(); } };
    S.on.tap = () => { vy = -650; S.bubble("ho ho ho!"); S.burst(b.cx, b.cy, 18, { color: "#fff", g: 200 }); Sound.chime(); };
    return "pick the hat up and let go";
  },
  20(S) { // lantern: hold to brighten
    const b = S.box(), halo = G(S.back, `<circle cx="${b.cx}" cy="${b.cy + 30}" r="230" fill="url(#soft)"/>`);
    const lamp = S.piece();
    const core = G(lamp, `<circle cx="${b.cx}" cy="${b.cy + 40}" r="75" fill="url(#soft)"/>`);
    let held = false, p = .25;
    const flies = Array.from({ length: 20 }, (_, i) => { const g = G(S.front, `<circle r="13" fill="url(#soft)"/><circle r="3" fill="#fffbe0"/>`); return { g, a: i * .9, r: 130 + (i % 5) * 22, sp: .5 + (i % 4) * .25 }; });
    S.frames.push((dt, t) => {
      p = clamp(p + (held ? dt * .55 : -dt * .15), .25, 1);
      halo.setAttribute("opacity", p); core.setAttribute("opacity", p * (.85 + Math.sin(t * 11) * .15));
      flies.forEach((f, i) => { const rad = f.r + (1 - p) * 170; f.a += f.sp * dt; place(f.g, { x: b.cx + Math.cos(f.a) * rad * .9, y: b.cy + Math.sin(f.a * 1.3) * rad * .65 }); f.g.setAttribute("opacity", i / 20 < p ? 1 : 0); });
    });
    S.on.down = () => { held = true; Sound.chime(); };
    S.on.up = () => { held = false; };
    return "press and hold to gather the fireflies";
  },
  21(S) { // rocking horse
    const b = S.box(), h = S.piece();
    const p = { a: 0, v: 0 };
    S.frames.push((dt, t) => {
      p.v += -p.a * 16 * dt; p.v *= Math.exp(-.35 * dt); p.a = clamp(p.a + p.v * dt, -26, 26);
      const a = p.a + Math.sin(t * 2) * 1.5;
      place(h, { r: a, x: a * 2.2, ox: b.cx, oy: b.y1 - 210 });
    });
    S.on.move = (q, d) => { p.v += d.dx * 1.6; };
    S.on.tap = q => { p.v += sideKick(q, b.cx, 75); S.burst(b.cx, b.y1 - 20, 8, { shape: "star" }); Sound.pop(); };
    return "give him a push, again and again";
  },
  22(S) { // reindeer: boop the nose
    const b = S.box(), deer = S.piece();
    const nx = b.x0 + 48, ny = b.y0 + 147;
    const nose = G(deer, `<circle cx="${nx}" cy="${ny}" r="48" fill="url(#soft)"/><circle cx="${nx}" cy="${ny}" r="17" fill="#ff3b4e"/><circle cx="${nx - 5}" cy="${ny - 6}" r="5" fill="#ffd0d4"/>`, { display: "none" });
    let y = 0, vy = 0, n = 0;
    S.frames.push((dt, t) => {
      vy += 1500 * dt; y += vy * dt;
      if (y > 0) { y = 0; vy = 0; }
      place(deer, { y, sy: 1 + Math.sin(t * 2.4) * .012, ox: b.cx, oy: b.y1 });
    });
    S.on.tap = p => {
      if (Math.hypot(p.x - nx, p.y - ny) < 55) { nose.removeAttribute("display"); S.bubble("boop!"); S.burst(nx, ny, 20, { shape: "star", color: "#ff8f9a", g: 100 }); vy = -520; Sound.chime(); }
      else { vy = -420; if (++n === 2) S.bubble("try my nose"); Sound.pop(); }
    };
    return "boop the reindeer's nose";
  },
  23(S) { // gingerbread star: take a bite
    const b = S.box(), defs = $("defs", S.svg);
    const mask = document.createElementNS(NS, "mask");
    mask.id = "bites"; mask.setAttribute("maskUnits", "userSpaceOnUse"); mask.setAttribute("x", 0); mask.setAttribute("y", 0); mask.setAttribute("width", 480); mask.setAttribute("height", 510);
    mask.innerHTML = `<rect width="480" height="510" fill="#fff"/><g></g>`;
    defs.appendChild(mask);
    const wrap = G(S.midG), masked = G(wrap, "", { mask: "url(#bites)" });
    S.piece("a", masked);
    const holes = mask.lastChild;
    let n = 0;
    S.on.tap = p => {
      if (n >= 6) { n = 0; holes.innerHTML = ""; S.bubble("freshly baked"); Sound.chime(); return; }
      const x = clamp(p.x, b.x0 + 10, b.x1 - 10), y = clamp(p.y, b.y0 + 10, b.y1 - 10);
      G(holes, [[0, 0, 40], [34, 16, 24], [-30, 20, 22], [8, -34, 22]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#000"/>`).join(""));
      S.burst(x, y, 14, { color: "#c98a45", vy: -90, g: 600, size: .8 }); Sound.pop();
      wrap.animate([{ transform: "translateY(0)" }, { transform: "translateY(7px)" }, { transform: "translateY(0)" }], 180);
      if (++n === 6) S.bubble("yum! tap for more");
    };
    return "take a bite (tap the cookie)";
  },
  24(S) { // holly: Christmas Eve finale
    const b = S.box(), holly = S.piece();
    const sw = pendulum(S, holly, b.cx, b.cy, { k: 40, damp: 2, max: 20, idle: 2 });
    let n = 0;
    const fire = (x, y) => { const c = ["#ff6fa5", "#ffd36b", "#9ff0d4", "#fff"][n % 4]; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, v = 190 + (i % 2) * 70; S.emit(x, y, { shape: i % 5 ? "star" : "heart", color: c, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 110, life: 1.3 }); } Sound.boom(); };
    S.on.tap = p => {
      sw.v += sideKick(p, b.cx, 90); n++; fire(p.x, p.y);
      if (n === 3) { S.bubble("Merry Christmas!", 240, 190); for (let i = 0; i < 6; i++) S.clock.wait(i * 260, () => { n++; fire(80 + Math.random() * 320, 90 + Math.random() * 220); }); S.clock.wait(1800, () => { n = 0; }); }
    };
    S.clock.wait(500, () => fire(b.cx, b.cy - 60));
    return "tap for fireworks. Three for the finale";
  }
};
