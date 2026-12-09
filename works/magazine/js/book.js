/* The book itself: 3D opening from a book lying on the table, and real page turns */
window.H = window.H || {};
H.book = (function () {
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm");
  const double = () => innerWidth >= 900 && innerHeight >= 520;
  let uid = 0;
  /* complete cut-out of a poster ornament */
  H.cut = function (d, label = "") {
    const p = H.cuts[d], xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, id = "cut" + ++uid;
    const six = d === 6 ? `<rect x="316" y="746" width="48" height="54" fill="#f2c9a0"/><text x="340" y="789" text-anchor="middle" font-family="Vazirmatn,sans-serif" font-weight="700" font-size="50" fill="#321a22">6</text>` : "";
    return `<svg class="cut" viewBox="${x0 - 6} ${y0 - 6} ${w + 12} ${h + 12}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><clipPath id="${id}"><polygon points="${p.map((q) => q.join(",")).join(" ")}"/></clipPath><g clip-path="url(#${id})"><image href="assets/img/advent-poster.jpg" width="1611" height="2000"/>${six}</g></svg>`;
  };

  let copies = 0;
  function snapshot(spread) {
    const c = spread.cloneNode(true); c.hidden = false; c.classList.add("on"); c.removeAttribute("aria-label");
    /* a copy needs its own clip-path / gradient ids, or they resolve to hidden originals */
    const map = new Map(), n = ++copies; c.querySelectorAll("svg [id]").forEach((e) => { const id = e.id + "-copy" + n; map.set(e.id, id); e.id = id; });
    if (map.size) c.querySelectorAll("svg, svg *").forEach((e) => { for (const at of ["clip-path", "fill", "filter", "mask", "stroke"]) { const v = e.getAttribute(at), m = v && /url\(#([^)]+)\)/.exec(v); if (m && map.has(m[1])) e.setAttribute(at, `url(#${map.get(m[1])})`); } });
    const src = spread.querySelectorAll("canvas"); c.querySelectorAll("canvas").forEach((cv, i) => { try { if (src[i].width) cv.getContext("2d").drawImage(src[i], 0, 0); } catch (e) {} });
    return c;
  }
  /* a clipped half (or whole) of a spread, W×Hh being the full spread size */
  function slice(spread, side, W, Hh, scroll) {
    const box = document.createElement("div"); box.className = "slice slice-" + side;
    const c = snapshot(spread); const half = side === "full" ? W : W / 2;
    box.style.cssText = `width:${half}px;height:${Hh}px`;
    c.style.cssText += `;position:absolute;inset:auto;top:0;left:${side === "right" ? -W / 2 : 0}px;width:${W}px;height:${Hh}px;border-radius:0`;
    box.appendChild(c); box._after = () => { const p = c.querySelector(".page-scroll"); if (p) p.scrollTop = scroll || 0; };
    return box;
  }
  /* Page turn. Wide screens: the book splits down the middle and one leaf flips
     over the spine. Narrow screens: the whole page swings away. */
  let finishing = null;
  const el = (cls, ...kids) => { const d = document.createElement("div"); d.className = cls; kids.forEach((k) => d.appendChild(k)); return d; };
  function turn(host, dir, swap, done) {
    finishing && finishing();
    const prev = host.querySelector(".spread.on"), prevScroll = prev ? prev.firstElementChild.scrollTop : 0;
    if (reduce() || !prev || document.hidden) { swap(); const n = host.querySelector(".spread.on"); if (n && !reduce()) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); return done(); }
    H.audio.sfx("page");
    if (!double()) {
      let swapped = false; const doSwap = () => { if (!swapped) { swapped = true; swap(); } };
      if (!document.startViewTransition) { doSwap(); return done(); }
      host.style.viewTransitionName = "page"; document.documentElement.dataset.turn = dir > 0 ? "fwd" : "back";
      const t = document.startViewTransition(doSwap); let ended = false;
      const end = () => { if (ended) return; ended = true; doSwap(); finishing = null; delete document.documentElement.dataset.turn; host.style.viewTransitionName = ""; done(); };
      finishing = () => { t.skipTransition(); end(); }; t.ready.catch(() => {}); t.finished.then(end, end); setTimeout(end, 1300); return;
    }
    const W = host.clientWidth, Hh = host.clientHeight, old = snapshot(prev);
    swap(); const next = host.querySelector(".spread.on"); if (!next) return done();
    const slices = [], mk = (node, side, sc) => { const x = slice(node, side, W, Hh, sc); slices.push(x); return x; }, fwd = dir > 0;
    const layer = el("flip-layer"); layer.setAttribute("aria-hidden", "true"); layer.inert = true;
    const stay = el("stay " + (fwd ? "on-right" : "on-left"), mk(old, fwd ? "right" : "left", prevScroll));
    const leaf = el("leaf3 " + (fwd ? "on-left" : "on-right"), el("face front", mk(old, fwd ? "left" : "right", prevScroll)), el("face back", mk(next, fwd ? "right" : "left", 0)));
    const shadow = el("cast " + (fwd ? "on-left" : "on-right"));
    layer.append(shadow, stay, leaf); document.body.classList.add("turning"); host.appendChild(layer); slices.forEach((x) => x._after());
    const s = fwd ? 1 : -1, R = (a, extra = "") => `perspective(2600px) rotateY(${a}deg) ${extra}`, T = 950, ease = "cubic-bezier(.58,.04,.28,1)";
    leaf.querySelectorAll(".face").forEach((f, i) => f.animate([{ "--shade": i ? .5 : 0 }, { "--shade": i ? 0 : .5 }], { duration: T, fill: "forwards" }));
    shadow.animate([{ opacity: .55 }, { opacity: 0 }], { duration: T, easing: ease, fill: "forwards" });
    const anim = leaf.animate([{ transform: R(0) }, { transform: R(88 * s, `skewY(${-2.2 * s}deg)`), offset: .5 }, { transform: R(180 * s) }], { duration: T, easing: ease, fill: "forwards" });
    let ended = false; const end = () => { if (ended) return; ended = true; finishing = null; layer.remove(); document.body.classList.remove("turning"); done(); };
    finishing = end; anim.onfinish = end; setTimeout(end, T + 200);
  }

  /* closed book on the table -> faces the reader -> cover swings open */
  function open(tome, host, first, done) {
    if (reduce()) return done();
    const start = tome.getBoundingClientRect(), bw = tome.offsetWidth, bh = tome.offsetHeight, target = host.getBoundingClientRect(), two = double();
    const cx = start.left + start.width / 2, cy = start.top + start.height / 2;
    const stage = el("opening-stage"); stage.setAttribute("aria-hidden", "true"); document.body.appendChild(stage);
    const t = tome.cloneNode(true); t.removeAttribute("id"); t.classList.add("flying");
    const pw = two ? target.width / 2 : target.width, ph = target.height, left = target.left;
    stage.appendChild(t);
    const cover = t.querySelector(".t-cover"), page = t.querySelector(".t-paper"), inside = t.querySelector(".face.inside");
    const under = slice(first, two ? "left" : "full", target.width, ph, 0); page.appendChild(under);
    let ins; if (two) { ins = slice(first, "right", target.width, ph, 0); inside.appendChild(ins); }
    tome.style.visibility = "hidden";
    const A = { left: cx - bw / 2 + "px", top: cy - bh / 2 + "px", width: bw + "px", height: bh + "px", transform: getComputedStyle(tome).transform };
    const B = { left: left + "px", top: target.top + "px", width: pw + "px", height: ph + "px", transform: "perspective(2600px) rotateX(0deg) rotateZ(0deg)" };
    const lift = { left: (cx + left + pw / 2) / 2 - (bw + pw) / 4 + "px", top: (cy - bh / 2 + target.top) / 2 - 40 + "px", width: (bw + pw) / 2 + "px", height: (bh + ph) / 2 + "px", transform: "perspective(2600px) rotateX(16deg) rotateZ(-5deg) scale(1.04)" };
    t.animate([A, { ...lift, offset: .5 }, B], { duration: 1250, easing: "cubic-bezier(.6,0,.25,1)", fill: "forwards" });
    t.querySelector(".t-stack").animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: .35 }], { duration: 1250, fill: "forwards" });
    setTimeout(() => {
      H.audio.sfx("door");
      cover.animate(two ? [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }] : [{ transform: "rotateY(0deg)", opacity: 1 }, { transform: "rotateY(80deg)", opacity: 1, offset: .75 }, { transform: "rotateY(112deg)", opacity: 0 }], { duration: 1150, easing: "cubic-bezier(.6,.02,.28,1)", fill: "forwards" });
    }, 1180);
    setTimeout(() => (under._after(), ins && ins._after()), 60);
    let ended = false; const end = () => { if (ended) return; ended = true; done(); stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }).onfinish = () => stage.remove(); setTimeout(() => stage.remove(), 500); tome.style.visibility = ""; };
    setTimeout(end, 2400);
  }

  /* Christmas objects crowding around the open book */
  function decorate(root) {
    const A = H.art, hang = (d, cls) => `<span class="dec hang ${cls}"><i></i>${H.cut(d)}</span>`;
    const lights = `<svg class="dec-lights" viewBox="0 0 1200 70" preserveAspectRatio="none"><path d="${Array.from({ length: 6 }, (_, i) => `M${i * 200} 6Q${i * 200 + 100} 62 ${i * 200 + 200} 6`).join("")}" fill="none" stroke="#3b5a4c" stroke-width="3"/>${Array.from({ length: 48 }, (_, i) => { const x = i * 25 + 12, q = (x % 200) / 200, y = 6 + 112 * q * (1 - q); return `<ellipse class="bulb" style="--d:${(i % 7) * .3}s" cx="${x}" cy="${y + 8}" rx="5" ry="8" fill="${["#f3d489", "#d62c36", "#eef1ee", "#7fc3a5"][i % 4]}"/>`; }).join("")}</svg>`;
    root.innerHTML = lights + A.sprig("c-tl", 3) + A.sprig("c-tr", 8) + A.sprig("c-bl", 5) + A.sprig("c-br", 11)
      + hang(15, "h1") + hang(4, "h2") + hang(23, "h3") + hang(19, "h4") + hang(8, "h5") + hang(13, "h6")
      + `<span class="dec cozy-l">${H.cozy.piece("mug")}</span><span class="dec cozy-r">${H.cozy.piece("books")}</span>`
      + `<span class="dec sit s1">${H.cut(1)}</span><span class="dec sit s2">${H.cut(17)}</span><span class="dec sit s3">${H.cut(18)}</span><span class="dec sit s4">${H.cut(5)}</span><span class="dec sit s5">${H.cut(20)}</span><span class="dec sit s6">${H.cut(11)}</span>`
      + `<svg class="dec-pines pl" viewBox="0 0 220 260">${A.pine(80, 258, 245, { lights: 1, star: 1 })}${A.pine(170, 258, 150)}</svg><svg class="dec-pines pr" viewBox="0 0 220 260">${A.pine(140, 258, 245, { lights: 1, star: 1 })}${A.pine(50, 258, 150)}</svg>`;
  }
  return { turn, open, decorate };
})();
