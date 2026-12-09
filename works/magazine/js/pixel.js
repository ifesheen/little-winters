/* Pixel-art theme: blocky UI, pixelated illustrations and bitmap Persian titles */
window.H = window.H || {};
H.pixel = (function () {
  const on = () => document.body.classList.contains("pixel");
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${[["px", 5], ["px-s", 3]].map(([id, c]) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feFlood x="${c >> 1}" y="${c >> 1}" width="1" height="1"/><feComposite width="${c}" height="${c}"/><feTile result="grid"/><feComposite in="SourceGraphic" in2="grid" operator="in"/><feMorphology operator="dilate" radius="${c >> 1}"/></filter>`).join("")}</svg>`);
  /* draw a title small, then blow it up with hard edges */
  function bitmap(el) {
    if (el.querySelector("canvas.pxt") || !el.textContent.trim()) return;
    const text = el.textContent.trim(), cs = getComputedStyle(el), size = parseFloat(cs.fontSize) || 40, cell = Math.max(2, Math.round(size / 22)), small = Math.max(14, Math.round(size / cell));
    const c = document.createElement("canvas"), x = c.getContext("2d"), font = `900 ${small}px Vazirmatn`;
    x.font = font; const w = Math.ceil(x.measureText(text).width) + 6, h = Math.ceil(small * 1.65);
    c.width = w; c.height = h; x.font = font; x.direction = "rtl"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = cs.color; x.fillText(text, w / 2, h / 2);
    const d = x.getImageData(0, 0, w, h), a = d.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 105 ? 255 : 0; x.putImageData(d, 0, 0);
    c.className = "pxt"; c.setAttribute("aria-hidden", "true"); c.style.width = w * cell + "px";
    const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = text;
    el.dataset.plain = text; el.textContent = ""; el.append(sr, c);
  }
  function title(el) {
    [...el.childNodes].forEach((n) => { if (n.nodeType === 3 && n.textContent.trim()) { const sp = document.createElement("span"); sp.textContent = n.textContent; n.replaceWith(sp); } });
    const parts = [...el.children].filter((k) => k.tagName !== "BR");
    (parts.length ? parts : [el]).forEach(bitmap);
  }
  /* repaint a static illustration at a quarter of its size */
  function snap(svg) {
    if (svg.dataset.pxd) return; const r = svg.getBoundingClientRect(); if (r.width < 20) return; svg.dataset.pxd = 1;
    const W = svg.clientWidth || r.width, Hh = svg.clientHeight || r.height, cell = W > 500 ? 4 : W > 180 ? 3 : 2, w = Math.round(W / cell), h = Math.round(Hh / cell);
    const i = new Image(); i.onload = () => { if (!on() || !svg.dataset.pxd) return; const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(i, 0, 0, w, h); c.className = "pxv"; c.setAttribute("aria-hidden", "true"); c.style.width = W + "px"; c.style.height = Hh + "px"; svg.after(c); svg.style.display = "none"; };
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.outerHTML.replace(/^<svg/, `<svg width="${w}" height="${h}"`));
  }
  function apply(root = document) {
    if (!on()) return;
    document.fonts.load("900 40px Vazirmatn").then(() => {
      if (!on()) return;
      root.querySelectorAll(".s-title,.toc-title,.hello-title,.shelf-head h2,.cv-logo b").forEach(title);
      root.querySelectorAll(".hello-art>svg,.mini-polaroid>svg,.win-photo>svg").forEach(snap);
    });
  }
  function restore() {
    document.querySelectorAll("[data-plain]").forEach((el) => { el.textContent = el.dataset.plain; delete el.dataset.plain; });
    document.querySelectorAll("canvas.pxv").forEach((c) => c.remove()); document.querySelectorAll("[data-pxd]").forEach((s) => { s.style.display = ""; delete s.dataset.pxd; });
  }
  function set(v) { document.body.classList.toggle("pixel", v); try { localStorage.setItem("xmas-dec-pixel", JSON.stringify(v)); } catch (e) {}  v ? apply() : restore(); }
  return { set, apply, get on() { return on(); } };
})();
