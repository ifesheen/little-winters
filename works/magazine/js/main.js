(function () {
  const $ = (s) => document.querySelector(s), fa = H.fa;
  H.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let tT; H.toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => t.classList.remove("on"), 3200); };
  H.confetti = (el) => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 120); for (let i = 0; i < 36; i++) { const s = document.createElement("i"); s.className = "confetti"; s.style.cssText = `left:${x}px;top:${y}px;background:${["#ffd23f", "#ff6b8a", "#7ee0a0", "#fff", "#8fb8ff"][i % 5]}`; document.body.appendChild(s); const a = Math.random() * 6.28, d = 60 + Math.random() * 170; s.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 130}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => s.remove(); } };
  const modal = $("#modal"); let onClose, lastFocus;
  H.closeModal = () => { if (modal.hidden) return; modal.hidden = true; modal.innerHTML = ""; onClose && onClose(); onClose = null; lastFocus && lastFocus.isConnected && lastFocus.focus(); };
  H.modal = (html, cls = "", close) => { if (!modal.hidden) { onClose && onClose(); } else lastFocus = document.activeElement; onClose = close; modal.innerHTML = `<div class="m-back"></div><div class="m-box ${cls}" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="m-x" aria-label="بستن">✕</button>${html}</div>`; modal.hidden = false; modal.querySelector(".m-back").onclick = H.closeModal; modal.querySelector(".m-x").onclick = H.closeModal; modal.querySelector(".m-box").focus(); return modal.querySelector(".m-box"); };
  modal.addEventListener("keydown", (e) => { if (e.key !== "Tab") return; const f = [...modal.querySelectorAll("button:not(:disabled),a[href],textarea,input")]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } });

  H.hero.mount($("#cover"));
  const secs = H.sections, wrap = $("#spreads"), built = new Set(); let cur = -1, busy = false;
  const S = H.store, params = new URLSearchParams(location.search), muteParam = params.has("mute");
  /* sound is on by default; it starts with the first tap unless muted before */
  const wantsSound = () => !muteParam && S.get("sound", true);
  const soundOn = () => { if (!H.audio.enabled) H.audio.setEnabled(true); };

  wrap.innerHTML = secs.map((s) => `<article class="spread s-${s.id}" id="s-${s.id}" style="--accent:${s.color}" aria-label="${s.name}" hidden><div class="page-scroll"></div></article>`).join("");
  $("#dots").innerHTML = secs.map((s, i) => `<li><button type="button" data-i="${i}" aria-label="${s.name}">${H.art.icon(s.icon)}<span>${s.name}</span></button></li>`).join("");
  $("#toc").innerHTML = secs.map((s, i) => `<button type="button" data-goto="${s.id}">${H.art.icon(s.icon)}${fa(i + 1)}. ${s.name}</button>`).join("");
  H.book.decorate($("#decor"));
  function build(i) {
    if (built.has(i)) return; built.add(i); const s = secs[i], el = $("#s-" + s.id), p = el.firstElementChild; p.innerHTML = `<div class="page-inner">${s.html()}</div>`;
    if (s.id === "welcome") p.querySelector("#welcome-toc").innerHTML = secs.slice(1, -1).map((x, k) => `<li class="${["advent", "table", "postcard"].includes(x.id) ? "mk" : ""}"><button type="button" data-goto="${x.id}"><span>${x.name}</span><i></i><b>${fa((k + 1) * 2 + 2)}</b></button></li>`).join("");
    s.init && s.init(el);
  }
  const progress = () => { $("#where").textContent = `${fa(cur + 1)} از ${fa(secs.length)}`; };
  function go(i, dir) {
    i = Math.max(0, Math.min(secs.length - 1, i)); if (i === cur) return false;
    build(i); const next = $("#s-" + secs[i].id), prev = cur >= 0 ? $("#s-" + secs[cur].id) : null, fwd = dir ?? (i > cur ? 1 : -1);
    H.closeModal(); H.zine.close(true); document.dispatchEvent(new CustomEvent("xmas:leave"));
    const old = cur; cur = i; const s = secs[i];
    const swap = () => {
      if (prev) { prev.classList.remove("on"); prev.hidden = true; }
      next.hidden = false; next.classList.add("on"); next.firstElementChild.scrollTop = 0; H.pixel.apply(next);
      document.querySelectorAll("#dots button").forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-current", k === i ? "page" : "false"); });
      const dot = document.querySelector("#dots .on"), list = $("#dots"); if (dot && list.scrollWidth > list.clientWidth) { const a = dot.getBoundingClientRect(), b = list.getBoundingClientRect(); list.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2 }); }
      $("#prev").disabled = i === 0; $("#next").disabled = i === secs.length - 1; progress(); $("#where").textContent += " · " + s.name;
      H.paintTree && H.paintTree();
    };
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    const after = () => { busy = false; idle(() => { if (i + 1 < secs.length) build(i + 1); }); };
    history.replaceState(null, "", location.pathname + location.search + "#" + s.id);
    const seen = new Set(S.get("seen", [])); seen.add(s.id); S.set("seen", [...seen]);
    if (prev) { busy = true; H.book.turn(wrap, fwd, swap, after); } else { swap(); after(); }
    H.audio.music.theme(s.id === "table" || s.id === "fal" ? "yalda" : "xmas");
    return old;
  }
  H.goTo = (id) => { const i = secs.findIndex((s) => s.id === id); if (i < 0) return; if ($("#book").hidden) openBook(i); else go(i); };

  let opening = false;
  function openBook(i = 0, instant) {
    if (opening) return; opening = true;
    const cover = $("#cover"), book = $("#book");
    const finish = () => { cover.hidden = true; cover.classList.remove("opening"); book.hidden = false; book.style.visibility = ""; document.body.classList.remove("closed"); opening = false; };
    if (instant) { finish(); go(i); return; }
    /* lay the first spread out invisibly so the flying book can aim at it */
    book.hidden = false; book.style.visibility = "hidden"; go(i); const first = $("#s-" + secs[cur].id);
    /* the book drops onto the scene, then opens down the middle */
    const tome = $("#open-front"); cover.classList.add("opening"); tome.classList.add("show"); H.audio.sfx("jingle");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm");
    setTimeout(() => H.book.open(tome, wrap, first, () => { finish(); tome.classList.remove("show"); H.confetti(wrap); }), calm ? 0 : 900);
  }
  function closeBook() { H.closeModal(); H.zine.close(true); $("#book").hidden = true; const c = $("#cover"); c.hidden = false; document.body.classList.add("closed"); history.replaceState(null, "", location.pathname + location.search); H.pixel.apply(c); $("#open-front").focus(); }
  const openWithSound = () => { if (wantsSound()) soundOn(); openBook(Math.max(0, cur)); };
  $("#open-front").onclick = openWithSound; $("#open-sound").onclick = () => { S.set("sound", true); if (!muteParam) soundOn(); openBook(Math.max(0, cur)); };
  $("#open-mute").onclick = () => { S.set("sound", false); H.audio.setEnabled(false); openBook(Math.max(0, cur)); };
  $("#brand").onclick = closeBook;
  $("#open-toc").onclick = (e) => { e.stopPropagation(); setToc($("#toc").hidden); };
  $("#cover").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (!b) return; const i = secs.findIndex((x) => x.id === b.dataset.open); if (wantsSound()) soundOn(); openBook(i); });
  $("#next").onclick = () => go(cur + 1); $("#prev").onclick = () => go(cur - 1);
  $("#dots").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) go(+b.dataset.i); };
  const toc = $("#toc"), tocBtn = $("#toc-btn"), setToc = (v) => { toc.hidden = !v; tocBtn.setAttribute("aria-expanded", v); if (v) toc.querySelector("button").focus(); };
  tocBtn.onclick = () => setToc(toc.hidden);
  document.addEventListener("click", (e) => { const g = e.target.closest("[data-goto]"); if (g) { setToc(false); H.goTo(g.dataset.goto); } else if (!e.target.closest("#toc,#toc-btn")) setToc(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { H.closeModal(); setToc(false); return; } if ($("#book").hidden || !$("#modal").hidden || document.querySelector(".zv,.reward") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.closest("canvas,[data-h],.bookcase")) return; if (e.key === "ArrowLeft") go(cur + 1); if (e.key === "ArrowRight") go(cur - 1); });
  let sx, sy, ok;
  wrap.addEventListener("touchstart", (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; ok = e.touches.length === 1 && !e.target.closest("input,textarea,canvas,.bookcase,.tree-stage,.d-tabs"); }, { passive: true });
  wrap.addEventListener("touchend", (e) => { if (!ok) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) go(cur + (dx > 0 ? 1 : -1)); }, { passive: true });

  const sb = $("#sound-btn");
  sb.onclick = () => { const v = !H.audio.enabled; S.set("sound", v); H.audio.setEnabled(v); if (v) H.audio.sfx("jingle"); };
  const paintSound = (v) => { sb.classList.toggle("off", !v); sb.setAttribute("aria-pressed", v); sb.setAttribute("aria-label", v ? "صدا روشنه؛ خاموشش کن" : "صدا خاموشه؛ روشنش کن"); };
  document.addEventListener("xmas:sound", (e) => { paintSound(e.detail); if (!e.detail) document.querySelectorAll(".amb button").forEach((b) => { b.setAttribute("aria-pressed", "false"); b.parentElement.classList.remove("on"); }); });
  paintSound(false);
  /* opened straight on a page: start sound on the first tap */
  const first = (e) => { if (e.target.closest && e.target.closest("#sound-btn,#open-mute,#cover")) return; removeEventListener("pointerdown", first, true); removeEventListener("keydown", first, true); if (wantsSound() && !H.audio.enabled) soundOn(); };
  addEventListener("pointerdown", first, true); addEventListener("keydown", first, true);
  $("#snow-btn").onclick = (e) => e.currentTarget.setAttribute("aria-pressed", H.snow.toggle());
  $("#calm-btn").onclick = (e) => { const v = !document.body.classList.contains("calm"); document.body.classList.toggle("calm", v); e.currentTarget.setAttribute("aria-pressed", v); H.snow.toggle(!v); $("#snow-btn").setAttribute("aria-pressed", !v); S.set("calm", v); };
  $("#text-btn").onclick = (e) => { const v = (S.get("zoom", 0) + 1) % 3; S.set("zoom", v); document.documentElement.dataset.zoom = v; H.toast(["اندازه‌ی متن: عادی", "اندازه‌ی متن: بزرگ", "اندازه‌ی متن: خیلی بزرگ"][v]); };
  document.documentElement.dataset.zoom = S.get("zoom", 0);
  if (S.get("calm", false) || matchMedia("(prefers-reduced-motion: reduce)").matches) $("#calm-btn").click();
  const themeBtn = $("#theme-btn"), paintTheme = () => { themeBtn.textContent = H.pixel.on ? "تم بروتال" : "تم پیکسلی"; themeBtn.setAttribute("aria-label", H.pixel.on ? "تم فعلی پیکسلی؛ برو به تم نئوبروتال" : "تم فعلی نئوبروتال؛ برو به تم پیکسلی"); };
  themeBtn.onclick = () => { H.pixel.set(!H.pixel.on); paintTheme(); H.toast(H.pixel.on ? "تم پیکسل آرت روشن شد" : "تم نئوبروتال روشن شد"); };
  if (params.has("pixel") || S.get("pixel", false)) H.pixel.set(true); paintTheme();
  $("#share").onclick = async () => { const d = { title: "مجله‌ی کریسمس دسمبر", url: location.href.split("#")[0] }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); H.toast("لینک کپی شد"); } } catch (e) {} };
  $("#skip").onclick = (e) => { e.preventDefault(); if ($("#book").hidden) openBook(0, true); const p = $("#s-" + secs[cur].id + " .page-scroll"); p.tabIndex = -1; p.focus(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && H.audio.ctx) H.audio.ctx.suspend(); else if (H.audio.enabled && H.audio.ctx) { H.audio.ctx.resume(); H.audio.music.start(); } });

  const start = location.hash.slice(1); if (secs.some((s) => s.id === start)) openBook(secs.findIndex((s) => s.id === start), true);
})();
