(() => {
  const art = $("#art"), modal = $("#modal"), stage = $("#stage");
  const KEY = "advent-feshi";
  let saved = { open: [], done: [] }, clock = null, current = 0, opening = false, opener = null;
  try {
    if (location.search.includes("reset")) localStorage.removeItem(KEY);
    saved = { ...saved, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

  const windows = {};
  for (let day = 1; day <= 24; day++) {
    const { spot } = geo(day);
    const b = H(art, "button", "win");
    b.setAttribute("aria-label", `Open window ${day}`);
    Object.assign(b.style, { left: `${spot.x / 10.24}%`, top: `${spot.y / 15.36}%`, width: `${spot.w / 10.24}%`, height: `${spot.h / 15.36}%` });
    b.onclick = () => openDoor(day);
    windows[day] = b;
  }
  function progress() {
    $("#count").textContent = saved.open.length === 24 ? "All 24 open. Merry Christmas!" : `${saved.open.length} of 24 windows opened`;
    $("#meter i").style.width = `${saved.open.length / 24 * 100}%`;
    for (const day of saved.open) windows[day]?.classList.add("opened");
  }
  progress();

  // the painted window splits in two and swings open
  function openDoor(day) {
    if (opening) return;
    opening = true;
    opener = windows[day];
    const w = windows[day], r = w.getBoundingClientRect(), a = art.getBoundingClientRect();
    const light = H(w, "div", "lightbox");
    const leaves = ["l", "r"].map((side, i) => {
      const leaf = H(w, "div", `leaf ${side}`);
      leaf.style.backgroundImage = "url(house.webp)";
      leaf.style.backgroundSize = `${a.width}px ${a.height}px`;
      leaf.style.backgroundPosition = `${a.left - r.left - i * r.width / 2}px ${a.top - r.top}px`;
      return leaf;
    });
    Sound.chime();
    w.getBoundingClientRect();
    w.classList.add("go");
    setTimeout(() => {
      show(day);
      light.remove(); leaves.forEach(l => l.remove()); w.classList.remove("go");
      opening = false;
    }, 800);
  }

  function show(day) {
    current = day;
    if (!saved.open.includes(day)) { saved.open.push(day); store(); progress(); }
    clock?.stop();
    clock = Clock();
    modal.hidden = false;
    $(".sheet").scrollTop = 0;
    const S = makeStage(stage, day, clock);
    $("#hint").textContent = TOYS[day](S);

    const d = DAYS[day - 1], info = $("#info");
    info.innerHTML = `
      <h2>December ${day}</h2>
      <section><h3>Watch tonight</h3><p class="title">${d.title}</p><small>${d.kind}</small><p>${d.why}</p></section>
      <section><h3>A bright thought</h3><p class="line">${d.line}</p></section>
      <section><h3>One good deed</h3><p>${d.deed}</p><button class="act" id="did"></button></section>
      <section class="affirm"><h3>Say it with me</h3><p>“${d.affirm}”</p><button class="act" id="say">I said it ♥</button></section>
      <p class="hand" style="font-size:24px;text-align:right;margin-top:10px">with love, ${FROM}</p>
      <div class="nav"><button id="prev">${day > 1 ? `← Dec ${day - 1}` : ""}</button><button id="next">${day < 24 ? `Dec ${day + 1} →` : ""}</button></div>`;
    info.scrollTop = 0;
    const did = $("#did", info);
    const paint = () => { const yes = saved.done.includes(day); did.textContent = yes ? "Done ✓" : "I did it"; did.setAttribute("aria-pressed", yes); };
    paint();
    did.onclick = () => {
      const i = saved.done.indexOf(day);
      if (i < 0) { saved.done.push(day); S.burst(240, 480, 40, { shape: "heart" }); Sound.chime(); } else saved.done.splice(i, 1);
      store(); paint();
    };
    $("#say", info).onclick = e => {
      e.currentTarget.textContent = "Beautiful ♥"; e.currentTarget.setAttribute("aria-pressed", true);
      S.burst(240, 480, 30, { shape: "star", vy: -420 }); Sound.chime();
    };
    $("#prev", info).onclick = () => day > 1 && show(day - 1);
    $("#next", info).onclick = () => day < 24 && show(day + 1);
    $("#close").focus({ preventScroll: true });
  }

  function close() {
    clock?.stop(); clock = null;
    modal.hidden = true; stage.innerHTML = "";
    opener?.focus({ preventScroll: true });
  }
  $("#close").onclick = close;
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) close(); });
  $("#surprise").onclick = () => {
    const left = Object.keys(windows).map(Number).filter(d => !saved.open.includes(d));
    const pool = left.length ? left : Object.keys(windows).map(Number);
    const day = pool[Math.floor(Math.random() * pool.length)];
    windows[day].scrollIntoView({ block: "center", behavior: "smooth" });
    setTimeout(() => openDoor(day), 450);
  };
  $("#sound").onclick = e => {
    const on = Sound.toggle();
    e.currentTarget.textContent = on ? "🔊" : "🔇";
    e.currentTarget.setAttribute("aria-pressed", on);
  };

  // gentle snow over everything
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const cv = $("#snow"), g = cv.getContext("2d");
    const flakes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.2, p: Math.random() * 6 }));
    Clock().loop((dt, t) => {
      if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = "#fff9";
      for (const f of flakes) {
        f.y += dt * (.015 + f.r * .012); if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
        g.beginPath(); g.arc(f.x * cv.width + Math.sin(t + f.p) * 12, f.y * cv.height, f.r, 0, 7); g.fill();
      }
    });
  }
})();
