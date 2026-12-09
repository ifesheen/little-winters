/* Postcard studio: templates, text, stickers, frames; exports a real PNG */
window.H = window.H || {};
H.postcard = (function () {
  const fa = H.fa;
  const FORMATS = { portrait: ["عمودی", 1080, 1350], square: ["مربع", 1080, 1080], landscape: ["افقی", 1500, 1000] };
  const T = {
    village: { n: "دهکده‌ی برفی", bg: "#8e111c", ink: "#fff4e0", accent: "#f3d489", art: () => H.art.village({}, { fit: "xMidYMid slice" }) },
    yalda: { n: "شب یلدا", bg: "#3c0a16", ink: "#ffeede", accent: "#f3b65c", art: () => H.scenes.korsi() },
    tree: { n: "درخت پیکسلی", bg: "#9c646f", ink: "#fff6e8", accent: "#2b1016", poster: true },
    gifts: { n: "جشن کادو", bg: "#123228", ink: "#f4fff6", accent: "#f3d489", art: () => H.scenes.events.xmas() },
    newyear: { n: "سال نو", bg: "#101c44", ink: "#eef3ff", accent: "#f3d489", art: () => H.scenes.events.newyear() },
    classic: { n: "تمبر قدیمی", bg: "#f4ecdc", ink: "#1b2038", accent: "#b3151f", classic: true },
  };
  const COLORS = ["#8e111c", "#3c0a16", "#123228", "#101c44", "#1b2c34", "#9c646f", "#e98fb0", "#f4ecdc"];
  const FONTS = { lalezar: ["درشت", "Vazirmatn"], vazir: ["ساده", "Vazirmatn"] };
  const FRAMES = { none: "بدون قاب", gold: "خط طلایی", scallop: "برفی", holly: "برگ و انار" };
  const MSG = ["جات پیش ما خیلی خالیه. یلدا و کریسمست مبارک!", "از این‌ور دنیا یه بغل گرم برات فرستادم.", "امشب بلندترین شب ساله؛ کاش کنار هم بودیم.", "سال نو برات پر از نور و خبر خوب باشه.", "مرسی که حتی از دور، خونه‌ی منی."];
  const STK = ["star", "snowflake", "heart", "tree", "gift", "bell", "candy", "pomegranate", "watermelon", "candle", "holly", "mail", "cookie", "mitten", "moon"];
  const CUTS = [1, 2, 3, 12, 13, 15, 19, 20, 22, 24];
  const cache = new Map();
  function svgImg(key, make, w, h) {
    const k = key + w + "x" + h; if (cache.has(k)) return cache.get(k);
    let s = make(); if (!/xmlns=/.test(s)) s = s.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
    s = s.replace("<svg ", `<svg width="${w}" height="${h}" `);
    const p = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); });
    cache.set(k, p); return p;
  }
  let poster; const loadPoster = () => (poster = poster || new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = "assets/img/advent-poster.jpg"; }));

  function init(root) {
    const el = root.querySelector("#studio"), S = H.store;
    const d = Object.assign({ t: "village", f: "portrait", bg: T.village.bg, font: "lalezar", frame: "gold", snow: true, msg: MSG[0], to: "", from: "", stickers: [] }, S.get("pc2", {})); if (!FONTS[d.font]) d.font = "lalezar";
    const chips = (name, obj, cur) => Object.entries(obj).map(([k, v]) => `<button type="button" data-${name}="${k}" aria-pressed="${k === cur}">${v}</button>`).join("");
    el.innerHTML = `<div class="pc-stage"><canvas id="pc" role="img" aria-label="پیش‌نمایش کارت‌پستال"></canvas><p class="note-line">استیکرها رو با انگشت یا موس بکش. استیکر انتخاب‌شده با دکمه‌های جهت‌دار هم جابه‌جا می‌شه.</p><div class="pc-sel" id="pc-sel" hidden><button type="button" class="pill" data-act="bigger">بزرگ‌تر</button><button type="button" class="pill" data-act="smaller">کوچیک‌تر</button><button type="button" class="pill" data-act="turn">بچرخون</button><button type="button" class="pill" data-act="del">حذف</button></div></div>
    <form class="pc-form" onsubmit="return false">
      <fieldset><legend>۱. قالب</legend><div class="pc-templates">${Object.entries(T).map(([k, v]) => `<button type="button" data-t="${k}" aria-pressed="${k === d.t}"><canvas width="108" height="135" data-thumb="${k}" aria-hidden="true"></canvas><span>${v.n}</span></button>`).join("")}</div></fieldset>
      <fieldset><legend>۲. اندازه</legend><div class="seg">${chips("f", Object.fromEntries(Object.entries(FORMATS).map(([k, v]) => [k, v[0]])), d.f)}</div></fieldset>
      <fieldset><legend>۳. رنگ زمینه</legend><div class="inks">${COLORS.map((c, i) => `<button type="button" data-bg="${c}" style="--c:${c}" aria-pressed="${c === d.bg}" aria-label="رنگ ${fa(i + 1)}"></button>`).join("")}</div></fieldset>
      <fieldset><legend>۴. نوشته</legend><div class="seg msgs">${MSG.map((m, i) => `<button type="button" data-msg="${i}">متن آماده ${fa(i + 1)}</button>`).join("")}</div><label>پیامت <small id="pc-n"></small><textarea id="pc-msg" maxlength="160" rows="3">${H.esc(d.msg)}</textarea></label><div class="two"><label>برای<input id="pc-to" maxlength="30" placeholder="مثلا مامان" value="${H.esc(d.to)}"></label><label>از طرف<input id="pc-from" maxlength="30" placeholder="اسم تو" value="${H.esc(d.from)}"></label></div><div class="seg">${chips("font", Object.fromEntries(Object.entries(FONTS).map(([k, v]) => [k, v[0]])), d.font)}</div></fieldset>
      <fieldset><legend>۵. قاب و برف</legend><div class="seg">${chips("frame", FRAMES, d.frame)}<button type="button" data-snow aria-pressed="${d.snow}">دونه‌ی برف</button></div></fieldset>
      <fieldset><legend>۶. استیکر</legend><div class="pc-stk">${STK.map((n) => `<button type="button" data-ic="${n}" aria-label="استیکر ${n}">${H.art.icon(n)}</button>`).join("")}${CUTS.map((n) => `<button type="button" data-cut="${n}" aria-label="زینت ${fa(n)}">${H.cut(n)}</button>`).join("")}</div></fieldset>
      <div class="pc-save"><button type="button" class="btn gold" id="pc-save">ذخیره‌ی کارت (PNG)</button><button type="button" class="btn navy" id="pc-share">فرستادن برای کسی</button><button type="button" class="pill" id="pc-reset">از اول</button></div>
    </form>`;
    const c = el.querySelector("#pc"), x = c.getContext("2d"); let sel = -1, boxes = [], seq = 0;
    const save = () => S.set("pc2", d);
    function wrap(g, t, maxW) { const out = []; for (const para of t.split("\n")) { let line = ""; for (const w of para.split(" ")) { const n = line ? line + " " + w : w; if (g.measureText(n).width > maxW && line) { out.push(line); line = w; } else line = n; } out.push(line); } return out; }
    const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
    async function paint(g, W, Hh, o, forThumb, showSel) {
      const t = T[o.t], dark = lum(o.bg) < .6, ink = dark ? "#fff6e6" : "#1b2038", accent = dark ? (t.classic ? "#f3d489" : t.accent === "#2b1016" ? "#ffe9b8" : t.accent) : "#a3121c";
      const land = W > Hh, pad = Math.round(Math.min(W, Hh) * .055);
      const A = land ? { x: pad, y: pad, w: W * .52, h: Hh - pad * 2 } : { x: pad, y: pad, w: W - pad * 2, h: Hh * (Hh > W ? .54 : .5) };
      const Tx = land ? { x: A.x + A.w + pad, w: W - A.w - pad * 3, y: pad, h: Hh - pad * 2 } : { x: pad * 1.4, w: W - pad * 2.8, y: A.y + A.h + pad * .5, h: Hh - A.h - pad * 2.5 };
      const art = t.art ? await svgImg(o.t, t.art, Math.round(A.w), Math.round(A.h)) : null, pst = t.poster || o.stickers.some((s) => s.cut) ? await loadPoster() : null;
      const icons = await Promise.all((forThumb ? [] : o.stickers).map((s) => (s.ic ? svgImg("ic" + s.ic, () => H.art.icon(s.ic), 400, 400) : null)));
      const hol = o.frame === "holly" ? await svgImg("holly", () => H.art.icon("holly"), 300, 300) : null, pom = o.frame === "holly" ? await svgImg("pom", () => H.art.icon("pomegranate"), 300, 300) : null;
      const stampIc = t.classic ? await svgImg("stamp", () => H.art.icon("tree"), 300, 300) : null;
      const vil = t.classic ? await svgImg("village", T.village.art, Math.round(A.w), Math.round(A.h)) : null;
      return () => {
        g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = o.bg; g.fillRect(0, 0, W, Hh);
        g.save(); g.beginPath(); g.roundRect(A.x, A.y, A.w, A.h, t.classic ? 6 : pad * .6); g.clip();
        if (t.poster && pst) { g.fillStyle = "#a9747a"; g.fillRect(A.x, A.y, A.w, A.h); const k = Math.min(A.w / pst.width, A.h / pst.height); g.drawImage(pst, A.x + (A.w - pst.width * k) / 2, A.y + (A.h - pst.height * k) / 2, pst.width * k, pst.height * k); }
        else if (t.classic) { vil && g.drawImage(vil, A.x, A.y, A.w, A.h); g.fillStyle = "rgba(244,236,220,.18)"; g.fillRect(A.x, A.y, A.w, A.h); }
        else if (art) { const square = o.t === "gifts" || o.t === "newyear", yk = o.t === "yalda"; if (square) { g.fillStyle = o.t === "gifts" ? "#123228" : "#101c44"; g.fillRect(A.x, A.y, A.w, A.h); const s = Math.min(A.w, A.h); g.drawImage(art, A.x + (A.w - s) / 2, A.y + (A.h - s) / 2, s, s); } else if (yk) { g.fillStyle = "#2a1219"; g.fillRect(A.x, A.y, A.w, A.h); const k = Math.min(A.w / 1200, A.h / 780) * (A.w / A.h < 1.2 ? 1.25 : 1); g.drawImage(art, A.x + (A.w - 1200 * k) / 2, A.y + (A.h - 780 * k) / 2, 1200 * k, 780 * k); } else g.drawImage(art, A.x, A.y, A.w, A.h); }
        g.restore();
        if (t.classic) { const sw = pad * 2.6, sx = A.x + pad * .5, sy = A.y + pad * .5; g.fillStyle = "#fffaf0"; g.fillRect(sx, sy, sw, sw * 1.2); g.strokeStyle = "#b3151f"; g.lineWidth = 3; g.setLineDash([8, 7]); g.strokeRect(sx + 6, sy + 6, sw - 12, sw * 1.2 - 12); g.setLineDash([]); stampIc && g.drawImage(stampIc, sx + sw * .15, sy + sw * .22, sw * .7, sw * .7); }
        /* text, shrunk until it fits */
        const family = FONTS[o.font][1]; let size = Math.round(Math.min(W, Hh) * .045), lines, lh, head, total;
        for (;;) { head = size * 1.65; lh = size * 1.7; g.font = `${o.font === "vazir" ? 500 : 800} ${size}px ${family}`; lines = wrap(g, o.msg, Tx.w); total = head * 1.25 + lines.length * lh + (o.from ? head * 1.15 : 0) + size; if (total <= Tx.h - size || size <= 18) break; size -= 2; }
        let y = Tx.y + Math.max(0, (Tx.h - total) / 2) + head; const cx = Tx.x + Tx.w / 2;
        g.fillStyle = accent; g.font = `900 ${head}px Vazirmatn`; g.fillText(o.to ? `برای ${o.to}` : "یه کارت برای تو", cx, y, Tx.w);
        g.fillStyle = ink; g.font = `${o.font === "vazir" ? 500 : 800} ${size}px ${family}`; y += head * .35; for (const l of lines) { y += lh; g.fillText(l, cx, y, Tx.w); }
        if (o.from) { y += head * 1.2; g.fillStyle = accent; g.font = `800 ${head * .82}px ${family}`; g.fillText(`با عشق، ${o.from}`, cx, y, Tx.w); }
        g.fillStyle = ink; g.globalAlpha = .6; g.font = `${Math.round(size * .55)}px Vazirmatn`; g.fillText("مجله‌ی کریسمس · دسمبر ۲۰۲۶", cx, Hh - pad * .55); g.globalAlpha = 1;
        const m = pad * .4;
        if (o.frame === "gold") { g.strokeStyle = "#e0b75c"; g.lineWidth = 6; g.strokeRect(m, m, W - m * 2, Hh - m * 2); g.lineWidth = 2; g.strokeRect(m + 12, m + 12, W - m * 2 - 24, Hh - m * 2 - 24); }
        if (o.frame === "scallop") { g.fillStyle = "#f4f6f3"; const r = pad * .34; for (let i = 0; i <= W; i += r * 1.55) { g.beginPath(); g.arc(i, 0, r, 0, 7); g.arc(i, Hh, r, 0, 7); g.fill(); } for (let i = 0; i <= Hh; i += r * 1.55) { g.beginPath(); g.arc(0, i, r, 0, 7); g.fill(); g.beginPath(); g.arc(W, i, r, 0, 7); g.fill(); } }
        if (o.frame === "holly" && hol && pom) { const s = pad * 2.7; [[0, 0], [W - s, 0], [0, Hh - s], [W - s, Hh - s]].forEach(([hx, hy], i) => g.drawImage(i === 1 || i === 2 ? pom : hol, hx, hy, s, s)); g.strokeStyle = "#2f6b4c"; g.lineWidth = 5; g.strokeRect(m, m, W - m * 2, Hh - m * 2); }
        boxes = forThumb ? boxes : [];
        if (!forThumb) o.stickers.forEach((s, i) => {
          const size2 = s.s * Math.min(W, Hh), sx = s.x * W, sy = s.y * Hh; let bw = size2, bh = size2;
          g.save(); g.translate(sx, sy); g.rotate(s.r || 0);
          if (s.ic && icons[i]) g.drawImage(icons[i], -size2 / 2, -size2 / 2, size2, size2);
          if (s.cut && pst) { const P = H.cuts[s.cut], xs = P.map((q) => q[0]), ys = P.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, k = size2 / Math.max(w, h); bw = w * k; bh = h * k; g.translate(-bw / 2, -bh / 2); g.scale(k, k); g.beginPath(); P.forEach(([px, py], n) => g[n ? "lineTo" : "moveTo"](px - x0, py - y0)); g.closePath(); g.clip(); g.drawImage(pst, x0, y0, w, h, 0, 0, w, h); }
          g.restore(); boxes[i] = { x: sx, y: sy, w: bw, h: bh };
          if (showSel && i === sel) { g.strokeStyle = "#ffd23f"; g.lineWidth = 5; g.setLineDash([14, 10]); g.strokeRect(sx - bw / 2 - 8, sy - bh / 2 - 8, bw + 16, bh + 16); g.setLineDash([]); }
        });
        if (o.snow) { g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 130; i++) { g.beginPath(); g.arc((i * 397 + 53) % W, (i * 631 + 29) % Hh, 1.6 + (i % 5) * .8, 0, 7); g.fill(); } }
      };
    }
    async function draw(showSel = true) {
      const my = ++seq, [, W, Hh] = FORMATS[d.f]; const render = await paint(x, W, Hh, d, false, showSel); if (my !== seq) return;
      if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; } render();
      el.querySelector("#pc-n").textContent = `${fa(d.msg.length)} / ${fa(160)}`; el.querySelector("#pc-sel").hidden = sel < 0 || !d.stickers[sel];
    }
    async function thumbs() { for (const cv of el.querySelectorAll("[data-thumb]")) { const k = cv.dataset.thumb, g = document.createElement("canvas"); g.width = 1080; g.height = 1350; const gx = g.getContext("2d"); (await paint(gx, 1080, 1350, { t: k, bg: T[k].bg, font: "lalezar", frame: "none", snow: false, msg: MSG[1], to: "", from: "", stickers: [] }, true))(); cv.getContext("2d").drawImage(g, 0, 0, 108, 135); } }
    const press = (attr, val) => el.querySelectorAll(`[data-${attr}]`).forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-" + attr) === val));
    el.querySelector("form").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
      if (D.t) { d.t = D.t; d.bg = T[D.t].bg; press("t", D.t); press("bg", d.bg); }
      else if (D.f) { d.f = D.f; press("f", D.f); }
      else if (D.bg) { d.bg = D.bg; press("bg", D.bg); }
      else if (D.msg !== undefined) { d.msg = MSG[+D.msg]; el.querySelector("#pc-msg").value = d.msg; }
      else if (D.font) { d.font = D.font; press("font", D.font); document.fonts.load(`40px ${FONTS[D.font][1]}`).then(() => draw()); }
      else if (D.frame) { d.frame = D.frame; press("frame", D.frame); }
      else if (b.hasAttribute("data-snow")) { d.snow = !d.snow; b.setAttribute("aria-pressed", d.snow); }
      else if (D.ic || D.cut) { if (d.stickers.length >= 20) return H.toast("کارت پر شده؛ یکی رو حذف کن."); const n = d.stickers.length; d.stickers.push({ ic: D.ic, cut: D.cut ? +D.cut : undefined, x: .2 + ((n * 37) % 60) / 100, y: .14 + ((n * 23) % 34) / 100, s: D.cut ? .2 : .14, r: 0 }); sel = d.stickers.length - 1; H.toast("استیکر اضافه شد؛ بکشش هر جا خواستی."); }
      else return;
      H.audio.sfx("tap"); save(); draw();
    });
    el.querySelector("form").addEventListener("input", (e) => { if (e.target.id === "pc-msg") d.msg = e.target.value; if (e.target.id === "pc-to") d.to = e.target.value.trim(); if (e.target.id === "pc-from") d.from = e.target.value.trim(); save(); draw(); });
    const pos = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    let drag = null; c.tabIndex = 0;
    c.addEventListener("pointerdown", (e) => { const [px, py] = pos(e); sel = -1; for (let i = d.stickers.length - 1; i >= 0; i--) { const b = boxes[i]; if (b && Math.abs(px - b.x) < Math.max(b.w / 2, 50) && Math.abs(py - b.y) < Math.max(b.h / 2, 50)) { sel = i; drag = { dx: b.x - px, dy: b.y - py }; c.setPointerCapture(e.pointerId); break; } } draw(); });
    c.addEventListener("pointermove", (e) => { if (!drag || sel < 0) return; const [px, py] = pos(e); d.stickers[sel].x = Math.min(1, Math.max(0, (px + drag.dx) / c.width)); d.stickers[sel].y = Math.min(1, Math.max(0, (py + drag.dy) / c.height)); draw(); });
    c.addEventListener("pointerup", () => { drag = null; save(); }); c.addEventListener("pointercancel", () => (drag = null));
    c.style.touchAction = "pan-y"; c.addEventListener("touchstart", (e) => { const t = e.touches[0], r = c.getBoundingClientRect(), px = (t.clientX - r.left) * c.width / r.width, py = (t.clientY - r.top) * c.height / r.height; if (boxes.some((b) => b && Math.abs(px - b.x) < Math.max(b.w / 2, 50) && Math.abs(py - b.y) < Math.max(b.h / 2, 50))) e.preventDefault(); }, { passive: false });
    c.addEventListener("keydown", (e) => { const s = d.stickers[sel]; if (!s) return; const m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); s.x += m[0]; s.y += m[1]; } else if (e.key === "Delete" || e.key === "Backspace") { d.stickers.splice(sel, 1); sel = -1; } else return; save(); draw(); });
    el.querySelector("#pc-sel").onclick = (e) => { const a = e.target.closest("[data-act]")?.dataset.act, s = d.stickers[sel]; if (!a || !s) return; if (a === "bigger") s.s = Math.min(.6, s.s * 1.18); if (a === "smaller") s.s = Math.max(.05, s.s / 1.18); if (a === "turn") s.r = (s.r || 0) + Math.PI / 12; if (a === "del") { d.stickers.splice(sel, 1); sel = -1; } save(); draw(); };
    const blob = async () => { await draw(false); return new Promise((r) => c.toBlob(r, "image/png")); };
    const download = (b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "xmas-postcard.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); };
    el.querySelector("#pc-save").onclick = async () => { const b = await blob(); draw(); if (!b) return H.toast("ذخیره نشد؛ دوباره امتحان کن."); download(b); H.audio.sfx("good"); H.toast("کارت تو پوشه‌ی دانلودها ذخیره شد."); H.secret("card"); };
    el.querySelector("#pc-share").onclick = async () => { const b = await blob(); draw(); if (!b) return; const file = new File([b], "xmas-postcard.png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: "یه کارت برای تو" }); H.secret("card"); } catch (e) {} } else { download(b); H.toast("این مرورگر ارسال مستقیم نداره؛ کارت ذخیره شد تا خودت بفرستیش."); } };
    el.querySelector("#pc-reset").onclick = () => { Object.assign(d, { t: "village", f: "portrait", bg: T.village.bg, font: "lalezar", frame: "gold", snow: true, msg: MSG[0], to: "", from: "", stickers: [] }); sel = -1; S.set("pc2", d); init(root); };
    Promise.all([document.fonts.load("900 60px Vazirmatn"), document.fonts.load("600 40px Vazirmatn")]).then(() => { draw(); thumbs(); });
  }
  return { init };
})();
