window.H = window.H || {};
H.advent = (function () {
  const PW = 1611, PH = 2000, IMG = "assets/img/advent-poster.jpg";
  const KEY = "xmas-dec-opened";
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  let opened = new Set(store.get(KEY, [])), preview = store.get("xmas-dec-preview", false) || /[?&]preview/.test(location.search);
  const now = new Date();
  const unlockedUntil = () => { const y = now.getFullYear(), m = now.getMonth(); if (y > 2026) return 24; if (y < 2026 || m < 11) return 0; return Math.min(24, now.getDate()); };
  const can = () => true;
  const pct = (v, t) => (v / t * 100).toFixed(3) + "%";

  function html() {
    const zones = H.doors.map((o) => `<polygon class="zone" data-day="${o.d}" points="${H.cuts[o.d].map((q) => q.join(",")).join(" ")}" role="button" tabindex="0" aria-label="روز ${H.fa(o.d)}: ${o.name}"><title>${H.fa(o.d)} · ${o.name}</title></polygon>`).join("");
    const chips = H.doors.map((o) => `<button type="button" class="chip-day" data-day="${o.d}">${H.fa(o.d)}</button>`).join("");
    return `<div class="adv">
      <h2 class="s-title adv-title">ادونت <mark>کلندر</mark></h2><div class="adv-side">
        <p class="lead">هر زینت روی درخت یه دره؛ هر کدوم رو که دلت خواست باز کن. پشتش یه کار کوچیک، یه جمله‌ی خوب، یه آهنگ، یه قسمت سریال یا یه فیلمه. هر در هم موسیقی و حرکت خودش رو داره.</p>
        <div class="adv-stat"><b id="adv-count">۰</b><span>از ۲۴ در باز شده</span><i class="bar"><i id="adv-bar"></i></i></div>
                <div class="chips">${chips}</div>
        <p class="hint" id="adv-hint"></p>
      </div>
      <figure class="poster" id="poster">
        <img src="${IMG}" alt="پوستر ادونت کلندر: درخت کریسمس با ۲۴ زینت شماره‌دار" width="${PW}" height="${PH}">
        <span class="fix6" style="left:${pct(340, PW)};top:${pct(767, PH)}">6</span>
        <svg class="zones" viewBox="0 0 ${PW} ${PH}">${zones}</svg>
      </figure>
    </div>`;
  }

  function refresh(root) {
    root.querySelectorAll("[data-day]").forEach((b) => { const d = +b.dataset.day; b.classList.toggle("done", opened.has(d)); b.classList.toggle("locked", !can(d)); b.classList.toggle("today", d === unlockedUntil() && !opened.has(d)); });
    root.querySelector("#adv-count").textContent = H.fa(opened.size);
    root.querySelector("#adv-bar").style.width = (opened.size / 24 * 100) + "%";
    const u = unlockedUntil();
    root.querySelector("#adv-hint").textContent = u ? `درِ امروز (${H.fa(u)}) چشمک می‌زنه. بقیه هم بازن.` : "همه‌ی درها بازن.";
  }

  function init(root) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-day]"); if (!b) return;
      const d = +b.dataset.day;
      if (!can(d)) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); H.audio.sfx("bad"); H.toast(`در ${H.fa(d)} هنوز قفله. ${H.fa(d)} دسمبر برگرد!`); return; }
      open(d, root);
    });
    root.addEventListener("keydown", (e) => { const z = e.target.closest(".zone"); if (z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(+z.dataset.day, root); } });
    refresh(root);
  }

  function cropStyle(o, size) {
    const [x0, y0, x1, y1] = o.box[0], w = x1 - x0, h = y1 - y0, s = size / Math.max(w, h);
    return `width:${(w * s).toFixed(0)}px;height:${(h * s).toFixed(0)}px;background-image:url(${IMG});background-size:${(PW * s).toFixed(0)}px ${(PH * s).toFixed(0)}px;background-position:${(-x0 * s).toFixed(0)}px ${(-y0 * s).toFixed(0)}px`;
  }

  function body(o) {
    let s = `<p class="d-body">${o.body}</p>`;
    if (o.note) s += `<p class="d-note">${o.note}</p>`;
    if (o.show) s += `<div class="d-card"><b dir="rtl">${o.show}</b>${o.ep ? `<span dir="auto">${o.ep}</span>` : ""}<span>🍽 با چی ببینیم؟ ${o.food}</span><a class="btn small ghost" target="_blank" rel="noopener" href="https://www.google.com/search?hl=fa&q=${encodeURIComponent(o.q)}">جستجوی فارسی در گوگل</a></div>`;
    if (o.link) s += `<a class="btn small ghost" target="_blank" rel="noopener" href="${H.songLink(o.link)}">نسخه‌ی کامل تو اسپاتیفای</a>`;
    if (o.input) { const v = store.get("xmas-dec-note" + o.d, ""); s += `<textarea class="d-input" rows="3" placeholder="${o.input}">${H.esc(v)}</textarea>`; }
    if (o.type === "task") s += `<button type="button" class="btn gold d-did">${store.get("xmas-dec-did" + o.d, false) ? "انجامش دادم ✓" : "انجامش دادم"}</button>`;
    if (o.go) s += `<button type="button" class="btn small ghost d-go" data-go="${o.go}">بریم سراغش ←</button>`;
    return s;
  }

  let tuneHandle, pRaf;
  function open(d, root) {
    const o = H.doors[d - 1], tune = H.tunes[o.tune];
    if (!opened.has(d)) { opened.add(d); store.set(KEY, [...opened]); }
    refresh(root);
    const m = H.modal(`<div class="door-stage t-${o.type}" data-day="${d}">
        <div class="door-visual"><div class="dwin">
          <canvas class="door-fx" aria-hidden="true"></canvas>
          <div class="hang-it"><i class="string"></i><div class="orn"><div class="orn-img">${H.cut(o.d, o.name)}</div></div></div>
          <i class="drift" aria-hidden="true"></i>
          <div class="shut s-${["swing", "slide", "lift"][d % 3]}" aria-hidden="true"><i class="l"><b>${H.fa(d)}</b></i><i class="r"></i></div>
        </div><span class="orn-name">${o.name}</span></div>
        <div class="door-text">
          <p class="d-kicker">روز ${H.fa(d)} دسمبر · ${H.typeLabel[o.type]}</p>
          <h2>${o.title}</h2>${body(o)}
          <div class="d-music"><button type="button" class="pill d-play">▶ موسیقی در</button><span dir="auto">${tune.fa} · ${tune.t}</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
          <div class="d-nav"><button type="button" class="pill d-prev" ${d === 1 || !can(d - 1) ? "disabled" : ""}>روز قبل</button><button type="button" class="pill d-next" ${d === 24 || !can(d + 1) ? "disabled" : ""}>روز بعد</button></div>
        </div>
      </div>`, "door-modal", () => { tuneHandle && tuneHandle.stop(); cancelAnimationFrame(pRaf); H.audio.music.release("door"); });
    const q = (s) => m.querySelector(s), stage = q(".door-stage");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shut = q(".shut");
    if (reduce) shut.remove();
    else setTimeout(() => { shut.classList.add("open"); setTimeout(() => shut.remove(), 1300); }, 420);
    const orn = q(".orn");
    if (!reduce) {
      q(".hang-it").animate([{ transform: "translateY(-105%)" }, { transform: "translateY(4%)", offset: .72 }, { transform: "none" }], { duration: 1100, delay: 700, fill: "backwards", easing: "cubic-bezier(.25,.8,.3,1)" });
      orn.animate([{ transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }], { duration: 2600, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
      const img = q(".orn-img"); img.style.transformOrigin = o.origin || "50% 50%";
      img.animate(o.anim, { duration: o.dur * 1.4, iterations: Infinity, easing: "ease-in-out", delay: 1900 });
      [...q(".door-text").children].forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 480, delay: 700 + i * 80, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)" }));
      particles(q(".door-fx"), o);
    }
    H.audio.sfx("door");
    H.audio.music.hold("door");
    const playBtn = q(".d-play");
    const playing = (v) => { stage.classList.toggle("playing", v); playBtn.textContent = v ? "■ توقف" : "▶ موسیقی در"; };
    const start = () => {
      tuneHandle && tuneHandle.stop();
      if (!H.audio.enabled) return;
      tuneHandle = H.audio.play(tune.s, { inst: o.inst, bpm: o.bpm, rhythm: o.rhythm, loop: true, vol: .17, onNote: () => { const w = q(".dwin"); w && w.animate([{ boxShadow: "0 0 0 8px #ffd86b, 0 0 46px 12px #ffd86b88" }, { boxShadow: "0 0 0 8px #f2cf86, 0 0 0 0 #ffd86b00" }], { duration: 420 }); }, onEnd: () => playing(false) });
      playing(true);
    };
    playBtn.onclick = () => { if (stage.classList.contains("playing")) { tuneHandle.stop(); return; } if (!H.audio.enabled) H.audio.setEnabled(true); start(); };
    setTimeout(() => m.isConnected && stage.isConnected && start(), 750);
    const ta = q(".d-input"); if (ta) ta.addEventListener("input", () => store.set("xmas-dec-note" + d, ta.value));
    const did = q(".d-did"); if (did) did.onclick = () => { store.set("xmas-dec-did" + d, true); did.textContent = "انجامش دادم ✓"; H.audio.sfx("good"); H.confetti(did); };
    const go = q(".d-go"); if (go) go.onclick = () => { H.closeModal(); H.goTo(go.dataset.go); };
    q(".d-prev").onclick = () => open(d - 1, root); q(".d-next").onclick = () => open(d + 1, root);
    if (o.type === "finale") setTimeout(() => H.audio.sfx("jingle"), 500);
  }

  /* weather inside the window: each kind of door has its own, drawn (no stickers) */
  function particles(c, o) {
    cancelAnimationFrame(pRaf);
    const x = c.getContext("2d"), w = (c.width = c.clientWidth * 2), h = (c.height = c.clientHeight * 2), R = Math.random;
    const mode = { task: "snow", affirm: "stars", song: "notes", series: "confetti", movie: "stars", special: "embers", finale: "confetti" }[o.type] || "snow";
    const P = Array.from({ length: mode === "snow" ? 60 : 30 }, (_, i) => ({ i, x: R() * w, y: R() * h, r: 3 + R() * 7, v: .5 + R(), t: R() * 600, c: ["#ffd86b", "#ff6b7a", "#8fe3c0", "#9cc8ff"][i % 4] }));
    let f = 0;
    const spark = (r) => { x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(0, 0, r, 0); x.quadraticCurveTo(0, 0, 0, r); x.quadraticCurveTo(0, 0, -r, 0); x.quadraticCurveTo(0, 0, 0, -r); x.fill(); };
    (function tick() {
      if (!c.isConnected) return; f++; x.clearRect(0, 0, w, h);
      for (const p of P) {
        const up = mode === "notes" || mode === "embers";
        let py = mode === "stars" ? p.y : (p.y + f * p.v * (mode === "confetti" ? 2.6 : 1.4)) % (h + 40) - 20; if (up) py = h - py;
        const px = p.x + (mode === "stars" ? 0 : Math.sin((f + p.t) / 40) * 26);
        x.save(); x.translate(px, py); x.fillStyle = "#fff"; x.globalAlpha = .85;
        if (mode === "snow") { x.beginPath(); x.arc(0, 0, p.r * .7, 0, 7); x.fill(); }
        else if (mode === "stars") { x.fillStyle = "#ffe7a8"; x.globalAlpha = .25 + .75 * Math.abs(Math.sin((f + p.t) / 45)); spark(p.r * 2); }
        else if (mode === "embers") { x.fillStyle = "#ffc46b"; x.globalAlpha = Math.max(.1, py / h); spark(p.r * 1.4); }
        else if (mode === "confetti") { x.rotate((f + p.t) / 18); x.scale(1, Math.cos((f + p.t) / 11)); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); }
        else { x.fillStyle = x.strokeStyle = "#ffe7a8"; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, p.r, p.r * .75, -.4, 0, 7); x.fill(); x.beginPath(); x.moveTo(p.r * .9, 0); x.lineTo(p.r * .9, -p.r * 3.4); x.lineTo(p.r * 2.200, -p.r * 2.4); x.stroke(); }
        x.restore();
      }
      pRaf = requestAnimationFrame(tick);
    })();
  }
  return { html, init, open };
})();
