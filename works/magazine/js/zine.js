/* Postcard viewer in three steps:
   1) the whole front of the card, 2) it opens into a folded accordion,
   3) it lies flat and scrolls sideways so every panel can be read. */
window.H = window.H || {};
H.zine = (function () {
  let live = null;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm");
  const HINT = ["این روی کارته. بزن روش تا باز شه.", "کارت باز شد. یه بار دیگه بزن تا صاف شه و بخونیش.", "به چپ و راست بکش یا از دکمه‌ها استفاده کن."];
  const NEXT = ["بازش کن", "صافش کن و بخون", "دوباره تاش کن"];
  function open({ title, color = "#e63946", cover, panels, cls = "" }, from) {
    close(true);
    const back = document.activeElement, o = document.createElement("div");
    o.className = "zv " + cls; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", title); o.style.setProperty("--c", color);
    o.innerHTML = `<header><h2>${title}</h2><p class="zv-hint" aria-live="polite"></p><button type="button" class="zv-btn zv-close">بستن ✕</button></header>
      <div class="zv-scroll" tabindex="0" aria-label="کارت ${title}"><div class="zv-fit"><div class="zv-strip">${[cover, ...panels].map((p, i) => `<section class="zv-panel${i ? "" : " is-cover"}">${p}</section>`).join("")}</div></div></div>
      <footer><button type="button" class="zv-btn zv-right" aria-label="صفحه‌ی قبلی کارت">→</button><button type="button" class="zv-btn zv-main"></button><button type="button" class="zv-btn zv-left" aria-label="صفحه‌ی بعدی کارت">←</button></footer>`;
    document.body.appendChild(o); H.audio.sfx("page");
    const sc = o.querySelector(".zv-scroll"), fit = o.querySelector(".zv-fit"), strip = o.querySelector(".zv-strip"), P = [...strip.children], n = P.length;
    let step = 0;
    function layout() {
      const vw = sc.clientWidth, vh = sc.clientHeight, h = Math.max(300, Math.min(600, vh - 40)), w = Math.min(Math.round(h * .74), vw - 40);
      P.forEach((p) => { p.style.width = w + "px"; p.style.height = h + "px"; });
      const a = step === 1 ? (vw < 700 ? 64 : 28) : step === 0 ? 70 : 0, cos = Math.cos(a * Math.PI / 180);
      const total = step === 0 ? w : step === 1 ? w * cos * n : w * n;
      const scale = step === 1 ? Math.min(1, (vw - 40) / total) : 1;
      P.forEach((p, i) => {
        const s = i % 2 ? -1 : 1, x = step === 0 ? 0 : step === 1 ? total - (i + 1) * w * cos - (w - w * cos) / 2 : total - (i + 1) * w;
        /* all panels share the strip's perspective, so neighbouring edges always meet */
        p.style.transform = step === 0 ? "translate3d(0,0,0) rotateY(0deg)" : `translate3d(${x}px,0,0) rotateY(${s * a}deg)`;
        p.style.opacity = step === 0 && i ? 0 : 1; p.style.zIndex = step === 0 ? n - i : 1; p.style.pointerEvents = step === 0 && i ? "none" : "";
        p.classList.toggle("shade", step === 1 && i % 2 === 1); p.inert = step === 0 && i > 0;
      });
      strip.style.width = total + "px"; strip.style.height = h + "px"; strip.style.transform = `scale(${scale})`;
      fit.style.width = Math.max(vw, total * scale + 40) + "px";
      return w;
    }
    function go(to) {
      step = to; o.dataset.step = step; layout();
      o.querySelector(".zv-hint").textContent = HINT[step]; o.querySelector(".zv-main").textContent = NEXT[step];
      o.querySelectorAll(".zv-left,.zv-right").forEach((b) => (b.hidden = step !== 2));
      const settle = () => { if (step === 2) sc.scrollLeft = sc.scrollWidth; else sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; };
      settle(); setTimeout(settle, reduce() ? 30 : 750);
    }
    const advance = () => { H.audio.sfx("page"); go(step === 2 ? 1 : step + 1); };
    const slide = (d) => sc.scrollBy({ left: d * (P[0].offsetWidth), behavior: reduce() ? "auto" : "smooth" });
    go(0);
    if (from && !reduce()) { const a = from.getBoundingClientRect(), b = P[0].getBoundingClientRect(); if (a.width) P[0].firstElementChild.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.65,0,.2,1)" }); }
    o.querySelector(".zv-main").onclick = advance; o.querySelector(".zv-close").onclick = () => close();
    o.querySelector(".zv-left").onclick = () => slide(-1); o.querySelector(".zv-right").onclick = () => slide(1);
    let down = null, moved = 0;
    sc.addEventListener("pointerdown", (e) => { moved = 0; if (step === 2 && e.pointerType === "mouse" && !e.target.closest("a,button")) { down = { x: e.clientX, s: sc.scrollLeft }; } });
    sc.addEventListener("pointermove", (e) => { if (down) { moved = Math.abs(e.clientX - down.x); sc.scrollLeft = down.s - (e.clientX - down.x); } });
    addEventListener("pointerup", () => (down = null));
    sc.addEventListener("click", (e) => { if (step < 2 && e.target.closest(".zv-panel") && !e.target.closest("a,button")) advance(); });
    sc.addEventListener("wheel", (e) => { if (step === 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX) && !e.target.closest(".zp.scrolls")) { sc.scrollLeft -= e.deltaY; e.preventDefault(); } }, { passive: false });
    const key = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.stopPropagation(); e.preventDefault(); if (step < 2) advance(); else slide(e.key === "ArrowLeft" ? -1 : 1); }
      else if (e.key === "Tab") { const f = [...o.querySelectorAll("a[href],button:not([hidden]),.zv-scroll")].filter((x) => !x.closest("[inert]")); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    };
    addEventListener("keydown", key, true); addEventListener("resize", layout);
    o.addEventListener("click", (e) => { if (e.target.closest("[data-goto]")) close(true); });
    live = { destroy(now) {
      removeEventListener("keydown", key, true); removeEventListener("resize", layout); live = null;
      const gone = () => { o.remove(); back && back.isConnected && back.focus && back.focus(); };
      if (now || reduce()) return gone();
      H.audio.sfx("page"); o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }); setTimeout(gone, 270);
    } };
    o.querySelector(".zv-main").focus();
  }
  function close(now) { live && live.destroy(now); }
  const art = (icon, h, text = "") => `<div class="zp"><div class="zp-art">${icon.startsWith("<") ? icon : H.art.icon(icon)}</div><h3>${h}</h3>${text ? `<p>${text}</p>` : ""}</div>`;
  return { open, close, art };
})();
