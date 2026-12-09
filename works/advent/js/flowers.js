// Walk up to the little flower museum, step inside, look around.
// A small perspective painter on canvas: x right, y up, z away from you.
function Flowers(el, clock, replay) {
  el.innerHTML = "<canvas></canvas>";
  const cv = el.firstChild, g = cv.getContext("2d");
  const tip = H(el, "div", "tip", "tap the door to come in");
  let W, h, F;
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; h = innerHeight; cv.width = W * d; cv.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    F = Math.min(h * .95, W * 1.1);
  };
  size();

  const cam = { x: 0, y: 1.7, z: -7, pitch: 0, yaw: 0 };
  let inside = false, doorOpen = 0, state = "outside", selected = -1;

  const toCam = ([x, y, z]) => {
    x -= cam.x; y -= cam.y; z -= cam.z;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    [x, z] = [x * cy - z * sy, x * sy + z * cy];
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    [y, z] = [y * cp - z * sp, y * sp + z * cp];
    return [x, y, z];
  };
  const screen = ([x, y, z]) => [W / 2 + x * F / z, h / 2 - y * F / z, F / z];
  const P = p => { const c = toCam(p); return c[2] > .15 ? screen(c) : null; };

  // polygon with near-plane clipping
  function poly(points, fill, stroke, lw = 1) {
    const src = points.map(toCam), out = [];
    src.forEach((a, i) => {
      const b = src[(i + 1) % src.length], near = .15;
      if (a[2] >= near) out.push(a);
      if ((a[2] >= near) !== (b[2] >= near)) { const t = (near - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), near]); }
    });
    if (out.length < 3) return;
    g.beginPath();
    out.forEach((p, i) => { const s = screen(p); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); });
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }
  const wallZ = (x1, y1, x2, y2, z, fill, stroke, lw) => poly([[x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]], fill, stroke, lw);
  const arch = (cx, y0, y1, r, z, fill, stroke, lw) => {
    const pts = [[cx - r, y0, z], [cx - r, y1, z]];
    for (let a = Math.PI; a >= 0; a -= Math.PI / 12) pts.push([cx + Math.cos(a) * r, y1 + Math.sin(a) * r, z]);
    pts.push([cx + r, y0, z]);
    poly(pts, fill, stroke, lw);
  };
  function dot(p, r, color, glow = 0) {
    const s = P(p); if (!s) return;
    if (glow) { const grd = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], r * s[2] * glow); grd.addColorStop(0, color); grd.addColorStop(1, "#00000000"); g.fillStyle = grd; g.beginPath(); g.arc(s[0], s[1], r * s[2] * glow, 0, 7); g.fill(); }
    g.fillStyle = color; g.beginPath(); g.arc(s[0], s[1], r * s[2], 0, 7); g.fill();
  }
  const line = (a, b, color, w) => { const p = P(a), q = P(b); if (!p || !q) return; g.strokeStyle = color; g.lineWidth = Math.max(1, w * (p[2] + q[2]) / 2); g.lineCap = "round"; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };

  const petals = Array.from({ length: 55 }, (_, i) => ({ x: (Math.random() - .5) * 10, y: Math.random() * 6, z: -2 - Math.random() * 2, p: i }));

  function outside(t) {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#21111b"); sky.addColorStop(1, "#84194b"); g.fillStyle = sky; g.fillRect(0, 0, W, h);
    wallZ(-12, 0, 12, 8, 0, "#9d1e59");
    for (let y = .25, r = 0; y < 8; y += .25, r++) {
      line([-12, y, 0], [12, y, 0], "#84194b", .015);
      for (let x = -12 + (r % 2) * .35; x < 12; x += .7) line([x, y, 0], [x, y - .25, 0], "#84194b", .015);
    }
    wallZ(-12, 3.7, 12, 3.85, -.05, "#f54b92");
    for (const x of [-4.6, -2.9, 2.9, 4.6]) {
      wallZ(x - .45, 4.2, x + .45, 5.2, -.02, "#f986b6", "#f87eb1", 5);
      line([x, 4.2, -.03], [x, 5.2, -.03], "#d52979", .05); line([x - .45, 4.7, -.03], [x + .45, 4.7, -.03], "#d52979", .05);
    }
    for (const x of [-4.4, 4.4]) { arch(x, 0, 1.8, .75, -.03, "#f87fb1", "#f87eb1", 9); line([x, 0, -.04], [x, 2.5, -.04], "#d52979", .06); }
    arch(0, 0, 2.3, 1.45, -.04, "#fa9dc4");
    arch(0, 0, 2.3, 1.2, -.05, "#faa5c8");
    // glimpse of the hall through the opening
    if (doorOpen > 0) {
      wallZ(-1.2, 0, 1.2, 2.3, -.06, "#9c1e59");
      wallZ(-1.2, 0, 1.2, .55, -.065, "#1e1018");
      [["#dc458b", -.7], ["#dc468c", 0], ["#dc468c", .7]].forEach(([c, x]) => { wallZ(x - .24, 1.15, x + .24, 1.85, -.07, "#fff1f8", "#d42878", 3); dot([x, 1.6, -.08], .14, c); line([x, 1.46, -.08], [x, 1.22, -.08], "#ac2162", .035); });
    }
    for (let a = .3; a < 2.9; a += .43) line([0, 2.3, -.08], [Math.cos(a) * 1.15, 2.3 + Math.sin(a) * 1.15, -.08], "#ce2775", .05);
    // two leaves swinging inwards
    const w = 1.2 * (1 - doorOpen * .86);
    for (const s of [-1, 1]) {
      wallZ(s * 1.2, 0, s * 1.2 - s * w, 2.3, -.09, "#26131e", "#150b11", 3);
      if (doorOpen < .3) dot([s * .16, 1.2, -.1], .05, "#f871a9");
    }
    // steps, lamps, bushes
    for (let i = 0; i < 3; i++) poly([[-1.6 - i * .2, .24 - i * .08, -.1 - i * .35], [1.6 + i * .2, .24 - i * .08, -.1 - i * .35], [1.6 + i * .2, .24 - i * .08, -.45 - i * .35], [-1.6 - i * .2, .24 - i * .08, -.45 - i * .35]], ["#f65c9c", "#df5595", "#d83581"][i]);
    poly([[-12, 0, -1.1], [12, 0, -1.1], [12, 0, -8], [-12, 0, -8]], "#24121c");
    for (const x of [-2.2, 2.2]) { line([x, 0, -1], [x, 1.5, -1], "#150b11", .09); dot([x, 1.65, -1], .16, "#fbb4d2", 6); }
    for (const s of [-1, 1]) for (let i = 0; i < 22; i++) {
      const x = s * (2 + (i * .31) % 1.6), y = .15 + (i * .17) % .55;
      dot([x, y, -.5], .22, ["#2c1723", "#361c2b", "#24131d"][i % 3]);
      if (i % 3 === 0) dot([x + .1, y + .1, -.55], .07, ["#f767a3", "#fff1f8"][i % 2]);
    }
    for (const p of petals) { p.y -= .006; if (p.y < 0) p.y = 6; dot([p.x + Math.sin(t + p.p) * .3, p.y, p.z], .035, "#f995bf"); }
  }

  // paintings on the far wall: swirl roses
  const ART = [{ x: -2.5, c: "#dc458b", d: "#a51f5d" }, { x: 0, c: "#dc468c", d: "#a92060" }, { x: 2.5, c: "#dc468c", d: "#a01f5b" }];
  const DEPTH = 10;
  function painting(a, i) {
    const z = DEPTH - .06, cy = 2.75;
    wallZ(a.x - .88, cy - 1.08, a.x + .88, cy + 1.08, z, "#d83380");
    wallZ(a.x - .74, cy - .94, a.x + .74, cy + .94, z - .01, "#fff1f8", "#871a4d", 2);
    line([a.x, cy - .75, z - .02], [a.x, cy, z - .02], "#ac2162", .06);
    for (const s of [-1, 1]) poly([[a.x, cy - .5, z - .02], [a.x + s * .28, cy - .28, z - .02], [a.x + s * .4, cy - .5, z - .02], [a.x + s * .2, cy - .58, z - .02]], "#cd2774");
    [.46, .35, .24, .13].forEach((r, k) => dot([a.x, cy + .25, z - .03 - k * .005], r, k % 2 ? "#fdd7e7" : a.c));
    dot([a.x, cy + .25, z - .06], .05, a.d);
    // ivy on the frame
    for (let k = 0; k < 9; k++) { dot([a.x - .86 + (k % 3) * .05, cy + 1.05 - k * .14, z - .05], .06, "#83194a"); dot([a.x + .86 - (k % 2) * .07, cy - 1.05 + k * .09, z - .05], .055, "#991d57"); }
  }

  function hall(t) {
    g.fillStyle = "#190d14"; g.fillRect(0, 0, W, h);
    // floor tiles
    for (let x = -5; x < 5; x++) for (let z = -2; z < DEPTH; z++) poly([[x, 0, z], [x + 1, 0, z], [x + 1, 0, z + 1], [x, 0, z + 1]], (x + z) & 1 ? "#fccce0" : "#201019");
    poly([[-.8, .01, -2], [.8, .01, -2], [.8, .01, 6.4], [-.8, .01, 6.4]], "#b62368", "#f871a9", 2);
    // ceiling with lattice
    poly([[-5, 5.2, -2], [5, 5.2, -2], [5, 5.2, DEPTH], [-5, 5.2, DEPTH]], "#26141e");
    for (let k = -14; k <= 14; k += 2) for (const s of [-1, 1]) {
      const z0 = Math.max(-2, -s * (-5 - k * 1) ), pts = [];
      for (let x = -5; x <= 5; x += .5) { const z = 4 + s * x + k; if (z >= -2 && z <= DEPTH) pts.push([x, 5.19, z]); }
      if (pts.length > 1) line(pts[0], pts.at(-1), "#b22265", .07);
    }
    // walls
    for (const s of [-1, 1]) {
      poly([[s * 5, 0, -2], [s * 5, 5.2, -2], [s * 5, 5.2, DEPTH], [s * 5, 0, DEPTH]], "#2c1723");
      for (let z = 0; z < DEPTH; z += 2.5) {
        poly([[s * 4.97, 1.6, z + .3], [s * 4.97, 3.8, z + .3], [s * 4.97, 3.8, z + 1.8], [s * 4.97, 1.6, z + 1.8]], "#2d1724", "#d83380", 3);
        dot([s * 4.8, 3.1, z + 2.3], .09, "#fa9fc5", 5);
      }
      poly([[s * 4.96, 0, -2], [s * 4.96, 1.1, -2], [s * 4.96, 1.1, DEPTH], [s * 4.96, 0, DEPTH]], "#1a0d15");
    }
    wallZ(-5, 0, 5, 5.2, DEPTH, "#881a4d");
    wallZ(-5, 0, 5, 1.2, DEPTH - .02, "#1e0f18", "#d83380", 2);
    for (let x = -4.8; x < 5; x += .8) wallZ(x, .2, x + .6, 1, DEPTH - .03, null, "#b12264", 2);
    ART.forEach(painting);
    // string lights
    for (let x = -4.8; x <= 4.8; x += .4) dot([x, 4.55 - Math.abs(Math.sin(x * 1.3)) * .25, DEPTH - .1], .035, "#fbbcd6", 3.5);
    // counter with a piano top
    wallZ(-1.7, 0, 1.7, 1.15, 7, "#160b11", "#b12264", 3);
    poly([[-1.8, 1.15, 7], [1.8, 1.15, 7], [1.8, 1.15, 7.8], [-1.8, 1.15, 7.8]], "#341b2a", "#d83380", 2);
    for (let x = -1.1; x < 1.1; x += .14) wallZ(x, 1.17, x + .12, 1.34, 7.2, "#fff1f8", "#160b11", 1);
    for (const x of [-1.45, 1.45]) { wallZ(x - .1, 1.15, x + .1, 1.45, 7.1, "#fbb3d1"); dot([x, 1.7, 7.1], .17, x < 0 ? "#f767a3" : "#f53e8a"); dot([x, 1.7, 7.08], .07, "#fff1f8"); }
    // chandelier
    const cz = 5, top = 5.2, sway = Math.sin(t * .8) * .05;
    line([0, top, cz], [sway, 4.3, cz], "#f53e8a", .04);
    for (const [r, y, n] of [[1.15, 4.1, 14], [.65, 4.45, 8]]) {
      let prev = null;
      for (let i = 0; i <= n; i++) {
        const a = i / n * 6.283 + t * .12, p = [sway + Math.cos(a) * r, y, cz + Math.sin(a) * r];
        if (prev) line(prev, p, "#f53e8a", .035);
        line([sway, 4.6, cz], p, "#f53e8a88", .015);
        dot([p[0], y + .08, p[2]], .045, "#fff1f8", 4); dot([p[0], y - .14, p[2]], .025, "#fdd1e3");
        prev = p;
      }
    }
    dot([sway, 4.05, cz], .2, "#f764a1", 4);
  }

  clock.loop((dt, t) => {
    if (innerWidth !== W || innerHeight !== h) size();
    inside ? hall(t) : outside(t);
    const v = g.createRadialGradient(W / 2, h / 2, h * .3, W / 2, h / 2, Math.max(W, h) * .75);
    v.addColorStop(0, "#00000000"); v.addColorStop(1, "#0c060a99"); g.fillStyle = v; g.fillRect(0, 0, W, h);
  });

  const move = (to, ms, done) => {
    const from = { ...cam };
    clock.tween(ms, t => { for (const k in to) cam[k] = lerp(from[k], to[k], ease(t)); }, done);
  };
  const tall = () => innerWidth < innerHeight;
  const overview = () => ({ x: 0, y: 2.1, z: tall() ? -1.6 : 1.4, pitch: .02, yaw: 0 });
  if (tall()) cam.z = -9;

  function comeIn() {
    state = "busy"; tip.hidden = true; Sound.chime();
    clock.tween(1100, t => { doorOpen = ease(t); }, () => move({ z: -.9, y: 1.5 }, 2000, () => {
      cv.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 700 });
      clock.wait(350, () => {
        inside = true; Object.assign(cam, { x: 0, y: 1.7, z: -2, pitch: 0, yaw: 0 });
        move({ z: 2.2 }, 2200, () => move({ pitch: 1.05, z: 3.2 }, 1800, () => clock.wait(900, () => move(overview(), 1800, () => {
          state = "look"; tip.hidden = false; tip.textContent = "tap a flower · drag to look around";
        }))));
      });
    }));
  }

  const seen = new Set();
  let down = null, note = null;
  el.onpointerdown = e => { if (!e.target.closest("button")) down = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false }; };
  el.onpointermove = e => {
    if (!down || state !== "look") return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 8) down.moved = true;
    if (down.moved) { cam.yaw = clamp(down.yaw - dx / F, -.7, .7); cam.pitch = clamp(down.pitch + dy / F, -.3, 1.1); }
  };
  el.onpointerup = e => {
    const d = down; down = null;
    if (!d) return;
    if (state === "outside") return comeIn();
    if (d.moved || state === "busy") return;
    if (state === "close") {
      state = "busy"; note?.remove();
      return move(overview(), 1000, () => {
        state = "look"; selected = -1;
        if (seen.size === 3) finale(); else { tip.hidden = false; tip.textContent = "tap another flower"; }
      });
    }
    if (state !== "look") return;
    const hit = ART.findIndex(a => { const s = P([a.x, 2.75, DEPTH]); return s && Math.abs(e.clientX - s[0]) < .95 * s[2] && Math.abs(e.clientY - s[1]) < 1.15 * s[2]; });
    if (hit < 0) return;
    state = "busy"; selected = hit; seen.add(hit); tip.hidden = true; Sound.chime();
    move({ x: ART[hit].x, y: 2.5, z: DEPTH - (tall() ? 4.6 : 3.4), pitch: 0, yaw: 0 }, 1300, () => {
      state = "close";
      note = H(el, "div", "tip", CONFIG.flowerNotes[hit]);
    });
  };
  function finale() {
    state = "done"; tip.hidden = true;
    const card = H(el, "div", "letter", `<small>Flowers that never wilt</small><h3>Dear ${CONFIG.to},</h3><p>I would bring you every flower in this house.</p><em>love, ${CONFIG.from}</em><button>Visit again</button>`);
    $("button", card).onclick = replay;
  }
}
