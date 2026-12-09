(() => {
  const clock = Clock();
  const hint = $("#hint"), whole = $("#whole"), pola = $("#polaroid"), portal = $("#portal"), stage = $("#scene"), back = $("#back");
  const KEY = "advent-video-open";
  const SCENES = {
    sweets:    { line: "A box of sweets for you", color: "#ff7eb6", run: Sweets },
    flowers:   { line: "I would pay to bring you flowers", color: "#f45a9e", run: Flowers },
    pancake:   { line: "Breakfast is on me", color: "#ff4f93", run: Pancake },
    fireworks: { line: "Fireworks for Christmas", color: "#d9307a", run: Fireworks }
  };
  let opened = [], busy = false, sceneClock = null, zoom = false;
  try { if (location.search.includes("reset")) localStorage.removeItem(KEY); opened = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  const DOORS = 13; // 12–24 December
  opened = opened.filter(n => n >= 12 && n <= 24);

  function updateHint() {
    const left = DOORS - opened.length;
    hint.textContent = left === 0 ? `All ${DOORS} doors are open. Merry Christmas, ${CONFIG.to} ♥`
      : !zoom && !opened.length && !hint.dataset.seen ? "Tap a door to open it"
      : `${left} door${left === 1 ? "" : "s"} to open · tap or pinch to look closer`;
  }

  Calendar.init($("#world"), {
    onZoom(z) { zoom = z; hint.dataset.seen = 1; whole.hidden = !z; updateHint(); },
    onDoor(d) {
      if (busy) return;
      busy = true;
      Calendar.focus(d);
      const first = !d.open;
      if (first) {
        Calendar.swing(d, clock);
        opened.push(d.n);
        try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch {}
        updateHint();
      }
      clock.wait(first ? 1100 : 150, () => {
        const special = CONFIG.special[d.n];
        special ? enter(SCENES[special]) : polaroid(d);
      });
    }
  });
  opened.forEach(Calendar.openNow);
  updateHint();
  whole.onclick = () => Calendar.whole();

  // ---- photo cards ----
  // Illustrated stand-ins until real photos are placed in /photos.
  function drawing(n) {
    const skies = [["#ffc4de","#c4306f"],["#ff8fc0","#ffe0ee"],["#1a0a12","#d9528f"],["#ffd6e8","#ff6ca8"],["#f45a9e","#3a1226"]];
    const [a, b] = skies[n % skies.length];
    const motifs = [
      `<g fill="#3b2a55"><circle cx="170" cy="185" r="30"/><circle cx="232" cy="198" r="27"/><path d="M125 300q0-85 45-85t45 85ZM195 300q0-72 37-72t40 72Z"/></g><path d="M202 130c-34-22-22-48 0-30c22-18 34 8 0 30Z" fill="#ff4f6d"/>`,
      `<path d="M200 60l62 85h-30l52 72h-36l50 68H102l50-68h-36l52-72h-30Z" fill="#226b5a"/><g fill="#ffd45c"><circle cx="185" cy="140" r="8"/><circle cx="225" cy="195" r="8"/><circle cx="170" cy="245" r="8"/><circle cx="200" cy="60" r="14"/></g>`,
      `<path d="M120 170h140v90q-70 50-140 0Z" fill="#c93a56"/><path d="M260 190q55 8 0 52" fill="none" stroke="#c93a56" stroke-width="16"/><ellipse cx="190" cy="170" rx="70" ry="16" fill="#6b3a2a"/><path d="M165 135q-30-35 5-65M215 135q-30-35 5-65" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/>`,
      `<path d="M0 260L120 120l80 90 70-120 130 170v110H0Z" fill="#4a3d82"/><path d="M270 90l-34 58 22-8 14 14 14-16 24 12ZM120 120l-28 34 20-4 12 12 14-12 18 8Z" fill="#fff"/>`,
      `<circle cx="200" cy="230" r="75" fill="#fff"/><circle cx="200" cy="130" r="48" fill="#fff"/><path d="M200 135l60 12-58 8Z" fill="#f28a22"/><rect x="160" y="45" width="80" height="45" fill="#2d2453"/><rect x="140" y="85" width="120" height="12" fill="#2d2453"/><g fill="#2d2453"><circle cx="182" cy="120" r="6"/><circle cx="218" cy="120" r="6"/></g><path d="M155 170q45 22 90 0" stroke="#d9304c" stroke-width="18" fill="none"/>`
    ];
    let flakes = "";
    for (let i = 0; i < 40; i++) flakes += `<circle cx="${(i * 97 + n * 31) % 400}" cy="${(i * 61 + n * 17) % 300}" r="${2 + i % 3}" fill="#fff" opacity=".7"/>`;
    return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="${NS}" viewBox="0 0 400 368"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="368" fill="url(#g)"/>${flakes}<g transform="translate(0 20)">${motifs[(n * 3) % motifs.length]}</g><path d="M0 315q100-30 200 0t200-5v58H0Z" fill="#f4efff"/></svg>`);
  }

  function polaroid(d) {
    pola.innerHTML = `<div class="card"><i class="tape"></i><b class="num" style="background:${d.color}">${d.n}</b><div class="ph"><img alt=""></div><p></p><small>FROM ${CONFIG.from.toUpperCase()}</small></div><span>tap anywhere to close</span>`;
    $("p", pola).textContent = CONFIG.captions[d.n] || "Merry Christmas";
    const img = $("img", pola), exts = ["jpg", "jpeg", "png", "webp"];
    let i = 0;
    img.onload = () => $(".card", pola)?.classList.add("dev");
    img.onerror = () => { i++; img.src = i < exts.length ? `photos/${d.n}.${exts[i]}` : drawing(d.n); };
    img.src = `photos/${d.n}.${exts[0]}`;
    pola.hidden = false;
    clock.wait(350, () => { pola.onclick = close; });
    function close() { pola.hidden = true; pola.onclick = null; busy = false; }
  }
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!pola.hidden) pola.click(); else if (sceneClock) leave(); else Calendar.whole();
  });

  // ---- special scenes ----
  function portalFlash(text, color, middle, done) {
    portal.style.background = `radial-gradient(circle at 50% 45%, ${color}, #0b0409 85%)`;
    $("p", portal).textContent = text;
    portal.style.opacity = 1;
    portal.hidden = false;
    clock.wait(500, middle);
    clock.wait(2100, () => { portal.style.opacity = 0; });
    clock.wait(2800, () => { portal.hidden = true; done && done(); });
  }
  function enter(scene) {
    portalFlash(scene.line, scene.color, () => start(scene));
  }
  function start(scene) {
    sceneClock?.stop();
    sceneClock = Clock();
    stage.className = ""; stage.innerHTML = ""; stage.onpointerdown = stage.onpointermove = stage.onpointerup = null;
    stage.hidden = false; back.hidden = false;
    scene.run(stage, sceneClock, () => start(scene));
  }
  function leave() {
    sceneClock?.stop(); sceneClock = null;
    stage.hidden = true; stage.innerHTML = ""; back.hidden = true;
    busy = false;
  }
  back.onclick = leave;

  $("#sound").onclick = e => {
    const on = Sound.toggle();
    e.currentTarget.textContent = on ? "🔊" : "🔇";
    e.currentTarget.setAttribute("aria-pressed", on);
  };
})();
