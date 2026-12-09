window.H = window.H || {};
H.games = (function () {
  const fa = H.fa, A = H.art, I = A.icon;
  const S = { get(k, d) { try { return JSON.parse(localStorage.getItem("xmas-dec-" + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("xmas-dec-" + k, JSON.stringify(v)); } catch (e) {} } };
  H.store = S;
  const gsearch = (q) => "https://www.google.com/search?hl=fa&q=" + encodeURIComponent(q);
  function checklist(ol, items, key, onChange) {
    const done = new Set(S.get(key, []));
    ol.innerHTML = items.map((t, i) => `<li><label><input type="checkbox" data-i="${i}" ${done.has(i) ? "checked" : ""}><span>${t}</span></label></li>`).join("");
    ol.onchange = (e) => { const i = +e.target.dataset.i; e.target.checked ? done.add(i) : done.delete(i); S.set(key, [...done]); H.audio.sfx("tap"); onChange(done.size); };
    onChange(done.size, true);
  }
  /* real cover / poster images from Wikipedia, with a drawn fallback */
  const wikiCache = {};
  async function wiki(titles) {
    const need = [...new Set(titles)].filter((t) => !(t in wikiCache));
    if (need.length) {
      try {
        const u = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pilicense=any&pithumbsize=500&pilimit=50&titles=" + encodeURIComponent(need.join("|"));
        const j = await (await fetch(u, { referrerPolicy: "no-referrer" })).json(), back = {};
        need.forEach((t) => (back[t] = t));
        (j.query.normalized || []).concat(j.query.redirects || []).forEach((r) => { Object.keys(back).forEach((k) => back[k] === r.from && (back[k] = r.to)); });
        const pages = Object.values(j.query.pages);
        need.forEach((t) => (wikiCache[t] = pages.find((p) => p.title === back[t])?.thumbnail?.source || null));
      } catch (e) {}
    }
    return wikiCache;
  }
  function putImage(box, src, alt) { if (!src || box.querySelector("img")) return; const i = new Image(); i.alt = alt; i.decoding = "async"; i.referrerPolicy = "no-referrer"; i.onload = () => { box.appendChild(i); box.classList.add("has-img"); }; i.src = src; }

  function events(el) {
    el.querySelector(".events").onclick = (e) => { const b = e.target.closest("[data-ev]"); if (!b) return; H.audio.sfx("tap"); H.cards.open(H.events[+b.dataset.ev].art, b.querySelector(".mg")); };
  }

  /* gramophone: pick a record, it flies onto the turntable and plays */
  function music(el) {
    const M = H.audio.music, stage = el.querySelector("#gm-stage"), svg = stage.querySelector(".gm-scene"), label = svg.querySelector(".gm-label"), screen = el.querySelector("#gm-screen");
    const say = (t) => (el.querySelector("#gm-say").textContent = t);
    const name = (k) => (k === "theme" ? "آهنگ پیش‌فرض" : H.tunes[k] ? H.tunes[k].fa : "");
    const paint = ({ key, playing }) => {
      svg.classList.toggle("playing", playing); el.querySelector("#gm-theme").hidden = !M.hasTheme; el.querySelector("#p-play").textContent = playing ? "توقف" : "پخش";
      const n = key ? name(key) : ""; label.textContent = n || "یه صفحه انتخاب کن"; el.querySelector("#p-title").textContent = n || "هنوز صفحه‌ای نیست";
      const rec = key && el.querySelector(`[data-track="${key}"]`); if (rec) svg.querySelector(".gm-disc").setAttribute("fill", rec.style.getPropertyValue("--l"));
      el.querySelectorAll("[data-track]").forEach((b) => { b.classList.toggle("on", b.dataset.track === key); b.setAttribute("aria-pressed", b.dataset.track === key && playing); });
    };
    M.on(paint); paint({ key: M.current, playing: M.playing });
    const wake = () => { if (!H.audio.enabled) H.audio.setEnabled(true); };
    const closeVideo = () => { if (screen.hidden) return; screen.hidden = true; screen.innerHTML = ""; M.release("video"); };
    document.addEventListener("xmas:leave", closeVideo); document.addEventListener("xmas:sound", (e) => !e.detail && closeVideo());
    function drop(btn) {
      const from = btn.querySelector(".vinyl-disc"), a = from.getBoundingClientRect(), s = stage.getBoundingClientRect();
      stage.scrollIntoView({ block: "nearest", behavior: "smooth" });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm")) return;
      const ghost = from.cloneNode(true); ghost.classList.add("flying"); ghost.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;--l:${btn.style.getPropertyValue("--l")};z-index:50;pointer-events:none;margin:0`; document.body.appendChild(ghost);
      const t = stage.getBoundingClientRect(), tx = t.left + t.width * .457 - (a.left + a.width / 2), ty = t.top + t.height * .72 - (a.top + a.height / 2);
      ghost.animate([{ transform: "none" }, { transform: `translate(${tx * .5}px,${ty - 150}px) rotate(200deg) scale(1.15)`, offset: .55 }, { transform: `translate(${tx}px,${ty}px) rotate(380deg) scale(${t.width * .33 / a.width},${t.width * .08 / a.height})`, opacity: .6 }], { duration: 800, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }); setTimeout(() => ghost.remove(), 820);
    }
    const sip = () => { const g = svg.querySelector(".gm-mug"); g.classList.remove("go"); void g.getBoundingClientRect(); g.classList.add("go"); H.audio.sfx("tap"); say(["یه قلپ گرم… برف رو تماشا کن.", "عجب قهوه‌ای. شونه‌هات رو شل کن.", "این قلپ برای کسیه که دلتنگشی."][Math.random() * 3 | 0]); };
    svg.querySelector("[data-sip]").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sip(); } });
    el.addEventListener("click", (e) => {
      const t = e.target.closest("[data-track]"); if (t) { closeVideo(); wake(); drop(t); say(`سوزن روی «${name(t.dataset.track)}» نشست.`); return M.pick(t.dataset.track); }
      if (e.target.closest("#p-play")) { closeVideo(); if (M.playing) M.stop(); else { wake(); M.start(); } return; }
      if (e.target.closest("#p-next")) { closeVideo(); wake(); return M.next(1); } if (e.target.closest("#p-prev")) { closeVideo(); wake(); return M.next(-1); }
      if (e.target.closest("[data-sip],#p-sip")) return sip();
      if (e.target.closest("#yt-open")) { M.hold("video"); const mute = new URLSearchParams(location.search).has("mute") ? 1 : 0; screen.hidden = false; screen.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/OoWM9_F-gQY?autoplay=1&rel=0&playsinline=1&mute=${mute}" title="کریسمس دنج در هاگزمید، یوتیوب" allow="autoplay; encrypted-media" allowfullscreen></iframe><div><button type="button" class="pill" id="yt-close">بستن ویدیو</button><a class="pill" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=OoWM9_F-gQY&list=RDOoWM9_F-gQY&start_radio=1">باز کردن تو یوتیوب</a></div>`; stage.scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
      if (e.target.closest("#yt-close")) return closeVideo();
      const a = e.target.closest(".amb button"); if (a) { const box = a.parentElement, n = box.dataset.amb, on = a.getAttribute("aria-pressed") !== "true"; if (on) { wake(); H.audio.startAmbient(n, box.querySelector("input").value / 100); } else H.audio.stopAmbient(n); a.setAttribute("aria-pressed", on); box.classList.toggle("on", on); }
    });
    el.addEventListener("input", (e) => { const b = e.target.closest(".amb"); if (b) H.audio.ambientVol(b.dataset.amb, e.target.value / 100); });
  }

  /* endless quiz: shuffled bank, streaks and levels */
  function quiz(el) {
    const box = el.querySelector("#quiz"), B = H.quizBank; let deck = [], n = 0, score = 0, streak = 0, best = S.get("best", 0);
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function show() {
      if (!deck.length) deck = shuffle([...B.keys()]);
      const [q, opts, why] = B[deck.pop()], order = shuffle([0, 1, 2, 3]); n++;
      box.innerHTML = `<div class="q-stats"><span>سؤال <b>${fa(n)}</b></span><span>امتیاز <b>${fa(score)}</b></span><span>پشت‌سرهم <b>${fa(streak)}</b></span><span>رکورد <b>${fa(best)}</b></span></div><div class="q-level" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i class="${i < (streak % 5 || (streak ? 5 : 0)) ? "on" : ""}">${I("star")}</i>`).join("")}</div><div class="q-card"><h3>${q}</h3><div class="opts">${order.map((k) => `<button type="button" data-o="${k}">${opts[k]}</button>`).join("")}</div><div class="q-why" role="status"></div></div>`;
      box.querySelector(".opts").onclick = (e) => {
        const b = e.target.closest("[data-o]"); if (!b) return; const ok = b.dataset.o === "0";
        box.querySelectorAll("[data-o]").forEach((x) => (x.disabled = true)); b.classList.add(ok ? "right" : "wrong"); box.querySelector('[data-o="0"]').classList.add("right");
        if (ok) { streak++; score += 10 + Math.min(streak - 1, 5) * 2; } else streak = 0; if (streak > best) { best = streak; S.set("best", best); }
        H.audio.sfx(ok ? "good" : "bad");
        const lvl = ok && streak && streak % 5 === 0; if (lvl) { H.confetti(box); H.audio.sfx("jingle"); } if (streak >= 3) H.secret("quiz");
        const w = box.querySelector(".q-why"); w.innerHTML = `<p><b>${lvl ? "مرحله‌ی تازه! " : ok ? "درسته! " : "نه دقیقاً. "}</b>${why}</p><button type="button" class="btn gold small">سؤال بعدی</button>`; const nx = w.querySelector("button"); nx.onclick = () => { show(); box.querySelector("[data-o]").focus({ preventScroll: true }); }; nx.focus({ preventScroll: true });
      };
    }
    show();
  }

  const NAMES = { moon: "ماه", spire: "ستاره‌ی نوک برج", chimney: "دودکش", tree: "درخت کوچیک وسط", house: "رنگ خونه‌ی چپ", person: "یه آدم", gift: "کادو", snowman: "آدم‌برفی", lamp: "چراغ خیابون", berry: "دونه‌های قرمز راست", wreath: "حلقه‌ی روی در", window: "چراغ یه پنجره", hat: "رنگ کلاه" };
  function spot(el) {
    const P1 = el.querySelector("#spot-a"), P2 = el.querySelector("#spot-b"); let Z = [], found, round = 0;
    const count = () => { el.querySelector("#spot-count").textContent = found.size === 7 ? "هر ۷ تا رو پیدا کردی!" : `دور ${fa(round)} · ${fa(found.size)} از ۷ پیدا شد`; el.querySelectorAll("#spot-dots i").forEach((d, i) => d.classList.toggle("on", i < found.size)); };
    function start() {
      round++; found = new Set(); const keys = Object.keys(A.DIFF).sort(() => Math.random() - .5).slice(0, 7); Z = keys.map((k) => [k, ...A.DIFF[k]]);
      P1.innerHTML = A.village({}, { fit: "xMidYMid meet" }); P2.innerHTML = A.village(Object.fromEntries(keys.map((k) => [k, 1])), { fit: "xMidYMid meet" }); count();
    }
    const mark = (cx, cy, r, cls) => [P1, P2].forEach((p) => { const s = p.querySelector("svg"), c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", r); c.setAttribute("class", cls); s.appendChild(c); if (cls === "hint") setTimeout(() => c.remove(), 1800); });
    function got(z) { if (found.has(z[0])) return; found.add(z[0]); mark(z[1], z[2], z[3], "found"); H.audio.sfx("good"); count(); if (found.size === 7) { H.secret("spot"); setTimeout(reward, 700); } }
    function reward() {
      H.audio.music.hold("reward");
      const o = document.createElement("div"); o.className = "reward"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "جایزه");
      const deer = (x) => `<g transform="translate(${x} 0)"><g class="gallop"><ellipse cx="40" cy="60" rx="30" ry="17" fill="#8a5530"/><path d="M62 52l18-26" stroke="#8a5530" stroke-width="13" stroke-linecap="round"/><ellipse cx="86" cy="24" rx="15" ry="11" fill="#8a5530"/><path d="M80 14l-8-18M76 6l-12-6M90 13l6-18M93 3l12-6" stroke="#e8c39a" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="27" r="4.5" fill="#e8303a"/><path d="M22 72l-14 20M36 76v20M52 74l14 18M62 68l20 12" stroke="#6b3f22" stroke-width="6" stroke-linecap="round"/></g></g>`;
      o.innerHTML = `<canvas></canvas><svg class="santa" viewBox="0 0 520 130" aria-hidden="true"><path d="M110 70Q250 40 420 56" stroke="#f3d489" stroke-width="3" fill="none"/><g transform="translate(0 20)"><path d="M10 50h86q30 0 34-34 14 8 12 28-4 42-48 44H28Z" fill="#c4202c" stroke="#14100f" stroke-width="4"/><path d="M4 100h120q24 0 24-18M38 88l-6 12M92 88l6 12" stroke="#f3d489" stroke-width="6" fill="none"/><circle cx="58" cy="24" r="17" fill="#e8b996"/><path d="M38 22q18-36 44-6l8-8" stroke="#c4202c" stroke-width="13" fill="none"/><path d="M44 30q14 28 30 0Z" fill="#fff"/><path d="M30 50q26-26 52 0Z" fill="#c4202c"/><rect x="10" y="22" width="26" height="28" rx="4" fill="#2f6b4c"/></g>${deer(180)}${deer(285)}${deer(390)}</svg>
        <div class="reward-card"><span class="medal">${I("trophy")}</span><h2>چشم تیزی داری!</h2><p>هر ۷ تا فرق دور ${fa(round)} رو پیدا کردی. جایزه‌ات: مدال «چشم تیز» برای درخت زمستونت.</p><div class="cover-btns"><button type="button" class="btn gold" data-a="next">دور بعدی</button><button type="button" class="btn ghost" data-a="close">بستن</button></div></div>`;
      document.body.appendChild(o);
      const cv = o.querySelector("canvas"), x = cv.getContext("2d"), W = (cv.width = innerWidth), Hh = (cv.height = innerHeight), calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm"); let parts = [], f = 0, raf;
      const boom = () => { const bx = W * (.12 + Math.random() * .76), by = Hh * (.1 + Math.random() * .45), hue = Math.random() * 360; for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, v = 2 + Math.random() * 5; parts.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: `hsl(${hue + Math.random() * 40} 95% 66%)`, s: 2 + Math.random() * 3 }); } };
      if (!calm) (function tick() { if (!o.isConnected) return; if (f % 32 === 0 && f < 420) boom(); for (let i = 0; i < 3; i++) parts.push({ x: Math.random() * W, y: -8, vx: 0, vy: 2 + Math.random() * 2, l: 1.4, c: ["#f3d489", "#fff", "#e8303a"][i], s: 4, flat: 1 }); f++; x.clearRect(0, 0, W, Hh); parts.forEach((p) => { p.x += p.vx; p.y += p.vy; if (!p.flat) { p.vx *= .965; p.vy = p.vy * .965 + .06; } p.l -= p.flat ? .004 : .014; x.globalAlpha = Math.max(0, Math.min(1, p.l)); x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.flat ? p.s * 1.7 : p.s); }); parts = parts.filter((p) => p.l > 0 && p.y < Hh + 20); raf = requestAnimationFrame(tick); })();
      const tune = H.audio.play(H.tunes.joy.s, { inst: "brass", bpm: 168, rhythm: "sleigh", bass: "harp", vol: .15 }); H.audio.sfx("jingle");
      const back = document.activeElement; const close = (next) => { cancelAnimationFrame(raf); tune.stop(); o.remove(); removeEventListener("keydown", key, true); H.audio.music.release("reward"); if (next) start(); back && back.focus && back.focus(); };
      const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(false); } else if (e.key.startsWith("Arrow")) e.stopPropagation(); else if (e.key === "Tab") { const b = [...o.querySelectorAll("button")]; e.preventDefault(); b[(b.indexOf(document.activeElement) + 1) % b.length].focus(); } };
      addEventListener("keydown", key, true); o.querySelector('[data-a="next"]').onclick = () => close(true); o.querySelector('[data-a="close"]').onclick = () => close(false); o.querySelector('[data-a="next"]').focus();
    }
    P2.onclick = (e) => { const s = P2.querySelector("svg"), p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(s.getScreenCTM().inverse()); const hit = Z.find((z) => !found.has(z[0]) && Math.hypot(q.x - z[1], q.y - z[2]) < z[3] * 1.15); if (hit) return got(hit); if (found.size < 7) { H.audio.sfx("bad"); mark(q.x, q.y, 18, "hint"); } };
    el.querySelector("#spot-hint").onclick = () => { const z = Z.find((z) => !found.has(z[0])); if (z) mark(z[1], z[2], z[3] * 1.5, "hint"); };
    el.querySelector("#spot-kb").onclick = () => { const z = Z.find((z) => !found.has(z[0])); if (z) { H.toast(`فرق: ${NAMES[z[0]]}`); got(z); } };
    el.querySelector("#spot-reset").onclick = start;
    start();
  }

  function table(el) {
    const svg = el.querySelector(".korsi"), touched = new Set(), keys = Object.keys(H.dishes);
    const paint = () => { const lit = ["candle1", "candle2", "candle3"].filter((c) => svg.querySelector(`[data-item="${c}"]`).classList.contains("on")).length; svg.querySelector(".dark").style.opacity = .24 - lit * .08; el.querySelector("#tally").textContent = touched.size === keys.length ? "کرسی کامل شد؛ شب یلدات گرم!" : `${fa(touched.size)} از ${fa(keys.length)} چیز رو امتحان کردی`; el.querySelector("#warm-bar").style.width = touched.size / keys.length * 100 + "%"; };
    function pick(k) {
      const g = svg.querySelector(`[data-item="${k}"]`), d = H.dishes[k], first = !touched.has(k);
      if (k.startsWith("candle")) g.classList.toggle("on"); else { g.classList.remove("on"); void g.getBoundingClientRect(); g.classList.add("on"); }
      g.setAttribute("aria-pressed", g.classList.contains("on")); touched.add(k);
      el.querySelectorAll("[data-pick]").forEach((b) => { b.classList.toggle("on", touched.has(b.dataset.pick)); });
      el.querySelector("#dish-info").innerHTML = `<h3>${d.n}</h3><b>${d.s}</b><p>${d.t}</p>`;
      H.audio.sfx(k === "samovar" || k === "tea" ? "page" : k.startsWith("candle") ? "door" : "tap"); paint();
      if (first && touched.size === keys.length) { H.secret("sofre"); H.confetti(el.querySelector("#korsi")); H.audio.sfx("jingle"); el.querySelector("#korsi").classList.add("complete"); }
    }
    svg.addEventListener("click", (e) => { const g = e.target.closest("[data-item]"); if (g) pick(g.dataset.item); });
    svg.addEventListener("keydown", (e) => { const g = e.target.closest("[data-item]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g.dataset.item); } });
    el.querySelector("#item-chips").onclick = (e) => { const b = e.target.closest("[data-pick]"); if (b) { pick(b.dataset.pick); el.querySelector("#korsi").scrollIntoView({ block: "nearest", behavior: "smooth" }); } };
    paint();
  }

  function fal(el) {
    const q = (s) => el.querySelector(s), stage = q("#fal-stage"), btn = q("#niyat"), ring = q("#ring"), step = q("#fal-step"); let raf, t0, busy = false, last = -1, cur;
    const mark = (k) => el.querySelectorAll(".fal-steps li").forEach((l, i) => l.classList.toggle("on", i === k));
    const LEN = 2 * Math.PI * 52; ring.style.strokeDasharray = LEN; ring.style.strokeDashoffset = LEN;
    const HOLD = 1800;
    function begin() { if (busy || raf) return; mark(1); t0 = performance.now(); step.textContent = "آروم نفس بکش… نیتت رو تو دلت بگو."; stage.classList.add("wishing"); const f = () => { const k = Math.min(1, (performance.now() - t0) / HOLD); ring.style.strokeDashoffset = LEN * (1 - k); if (k < 1) raf = requestAnimationFrame(f); else reveal(); }; raf = requestAnimationFrame(f); timer = setTimeout(() => raf && reveal(), HOLD + 80); }
    let timer;
    function cancel() { if (busy || !raf) return; cancelAnimationFrame(raf); clearTimeout(timer); raf = 0; ring.style.strokeDashoffset = LEN; stage.classList.remove("wishing"); step.textContent = "یه کم بیشتر نگه دار تا حلقه پر شه."; }
    function reveal() {
      cancelAnimationFrame(raf); clearTimeout(timer); raf = 0; busy = true; btn.hidden = true; stage.classList.remove("wishing"); stage.classList.add("riffle"); step.textContent = "دیوان داره ورق می‌خوره…"; H.audio.sfx("page"); setTimeout(() => H.audio.sfx("page"), 400); setTimeout(() => H.audio.sfx("page"), 800);
      do { cur = Math.random() * H.hafez.length | 0; } while (cur === last); last = cur; const [a, b, m] = H.hafez[cur];
      setTimeout(() => { q("#fal-result").innerHTML = `<div class="fal-page right"><span class="ribbon-t">غزل تو</span><p class="beit">${a}</p><span class="sep" aria-hidden="true">${I("pomegranate")}</span><p class="beit">${b}</p></div><div class="fal-page left"><span class="ribbon-t alt">تعبیر ما</span><span class="sep" aria-hidden="true">${I("candle")}</span><p class="tabir">${m}</p><p class="hafez-sign">حافظ شیرازی</p></div>`; stage.classList.remove("riffle"); stage.classList.add("opened"); mark(2); step.textContent = "این فالِ امشبِ توئه."; q("#fal-after").hidden = false; H.audio.sfx("door"); H.confetti(stage); H.secret("fal"); busy = false; }, 1500);
    }
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); btn.setPointerCapture(e.pointerId); begin(); }); btn.addEventListener("pointerup", cancel); btn.addEventListener("pointercancel", cancel);
    btn.addEventListener("click", (e) => { if (e.detail === 0) begin(); }); btn.addEventListener("contextmenu", (e) => e.preventDefault());
    q("#fal-again").onclick = () => { mark(0); stage.classList.remove("opened"); q("#fal-after").hidden = true; btn.hidden = false; ring.style.strokeDashoffset = LEN; step.textContent = "دوباره نیت کن و دکمه رو نگه دار."; btn.focus(); };
    q("#fal-save").onclick = async () => {
      await document.fonts.load("900 54px Vazirmatn"); const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), [a, b, m] = H.hafez[cur];
      x.fillStyle = "#12263d"; x.fillRect(0, 0, 1080, 1350); x.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { x.globalAlpha = .3 + (i % 5) / 8; x.beginPath(); x.arc((i * 389) % 1080, (i * 593) % 1350, 1 + (i % 3), 0, 7); x.fill(); } x.globalAlpha = 1;
      x.fillStyle = "#f8efdc"; x.beginPath(); x.roundRect(90, 200, 900, 940, [450, 450, 30, 30]); x.fill(); x.strokeStyle = "#e0b75c"; x.lineWidth = 10; x.stroke();
      x.direction = "rtl"; x.textAlign = "center"; x.fillStyle = "#e0b75c"; x.font = "900 90px Vazirmatn"; x.fillText("فال حافظ", 540, 140);
      const wrap = (t, y, font, color, lh) => { x.font = font; x.fillStyle = color; let line = ""; for (const w of t.split(" ")) { const n = line ? line + " " + w : w; if (x.measureText(n).width > 760 && line) { x.fillText(line, 540, y); y += lh; line = w; } else line = n; } x.fillText(line, 540, y); return y + lh; };
      let y = wrap(a, 520, "900 52px Vazirmatn", "#7c0f19", 92); y = wrap(b, y + 20, "900 52px Vazirmatn", "#7c0f19", 92); x.fillStyle = "#b3151f"; x.fillText("✦", 540, y + 20); wrap(m, y + 110, "500 38px Vazirmatn", "#1b2038", 66);
      x.fillStyle = "#f8efdc"; x.font = "34px Vazirmatn"; x.fillText("مجله‌ی کریسمس · شب یلدا", 540, 1250);
      c.toBlob((blob) => { if (!blob) return; const l = document.createElement("a"); l.href = URL.createObjectURL(blob); l.download = "xmas-fal.png"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 8000); H.toast("کارت فالت ذخیره شد."); });
    };
  }

  function story(el) { el.querySelector("#story-cta").onclick = () => H.modal(`<div class="sheet"><h2>نویسنده‌ی عکس‌نوشت بعدی تو باش!</h2><p>یه قصه‌ی کوتاه بر اساس یه عکس بنویس و برامون بفرست.</p><ul><li>بر اساس یه عکس</li><li>کوتاه</li><li>ارسال تو تلگرام</li></ul><a class="btn gold" target="_blank" rel="noopener" href="https://t.me/Seyedesiign">ارسال قصه در تلگرام</a></div>`); }

  function watch(el) {
    let tab = "movie", mood = "all"; const reel = el.querySelector("#reel");
    const draw = () => {
      const list = H.watch[tab].filter((m) => mood === "all" || m.mood.includes(mood));
      reel.innerHTML = list.map((m, i) => `<a class="poster-card" href="${gsearch(m.q)}" target="_blank" rel="noopener" style="--c1:${m.c[0]};--c2:${m.c[1]};--i:${i}" aria-label="${m.t}؛ جستجوی فارسی در گوگل"><span class="art"><span class="fallback">${I(m.e)}<b dir="ltr">${m.t}</b></span></span><b class="name" dir="auto">${m.t}</b><span class="meta" dir="auto">${m.m}</span><span class="why">${m.s}</span><span class="food">با: ${m.f}</span><em>جستجو در گوگل ↗</em></a>`).join("") || `<p>با این حال‌وهوا چیزی نداریم؛ یه فیلتر دیگه بزن.</p>`;
      const boxes = [...reel.querySelectorAll(".art")]; list.forEach((m, i) => m.img && putImage(boxes[i], m.img, "پوستر " + m.t));
      wiki(list.filter((m) => m.wiki).map((m) => m.wiki)).then((W) => list.forEach((m, i) => m.wiki && putImage(boxes[i], W[m.wiki], "پوستر " + m.t)));
    };
    el.querySelector(".tabs").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (!b) return; tab = b.dataset.tab; el.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("on", x === b)); draw(); };
    el.querySelector(".moods").onclick = (e) => { const b = e.target.closest("[data-mood]"); if (!b) return; mood = b.dataset.mood; el.querySelectorAll("[data-mood]").forEach((x) => x.classList.toggle("on", x === b)); draw(); };
    el.querySelector("#pick").onclick = () => { const cards = [...reel.querySelectorAll(".poster-card")]; if (!cards.length) return; let n = 0, k = 0; const total = 14 + (Math.random() * cards.length | 0); const spin = () => { cards.forEach((c) => c.classList.remove("picked")); k = n % cards.length; cards[k].classList.add("picked"); H.audio.sfx("tap"); if (++n < total) setTimeout(spin, 60 + n * 9); else { H.audio.sfx("good"); cards[k].scrollIntoView({ block: "nearest", behavior: "smooth" }); } }; spin(); };
    draw();
  }

  function library(el) {
    const B = H.books;
    wiki(B.map((b) => b.wiki)).then((W) => B.forEach((b, i) => putImage(el.querySelector(`[data-cover="${i}"]`), W[b.wiki], "جلد " + b.t)));
    el.querySelector("#books").onclick = (e) => {
      const btn = e.target.closest("[data-book]"); if (!btn) return; const b = B[+btn.dataset.book], cover = btn.querySelector(".bcover").innerHTML; H.audio.sfx("page");
      const m = H.modal(`<div class="book-sum"><div class="bcover" style="--c:${b.c}">${cover}</div><div><p class="tag">چکیده</p><h2>${b.t}</h2><small>${b.a} · ${b.year}</small>${b.sum.map((p) => `<p>${p}</p>`).join("")}<p class="why"><b>چرا این ماه؟</b> ${b.why}</p><div class="cover-btns"><button type="button" class="btn navy small" id="bk-zine">کارت‌پستالی بخون</button><a class="btn small ghost" target="_blank" rel="noopener" href="${gsearch("کتاب " + b.t + " " + b.a)}">جستجو در گوگل</a></div></div></div>`, "wide");
      m.querySelector("#bk-zine").onclick = () => { H.closeModal(); H.zine.open({ title: b.t, color: b.c, cover: `<div class="zp zp-book"><div class="bcover" style="--c:${b.c}">${cover}</div></div>`, panels: [...b.sum.map((p, i) => H.zine.art(b.e, `بخش ${fa(i + 1)}`, p)), H.zine.art("heart", "چرا این ماه؟", b.why)] }, btn.querySelector(".bcover")); };
    };
  }

  function mission(el) {
    let pick = S.get("mission", -1);
    const paint = () => el.querySelectorAll("[data-ms]").forEach((b) => { b.classList.toggle("on", +b.dataset.ms === pick); b.setAttribute("aria-pressed", +b.dataset.ms === pick); });
    el.querySelector(".missions").onclick = (e) => { const b = e.target.closest("[data-ms]"); if (!b) return; pick = +b.dataset.ms; S.set("mission", pick); paint(); H.audio.sfx("good"); H.confetti(b); };
    paint();
  }

  /* the 2026 file: seven guided pages, saved only on this device */
  function dossier(el) {
    const q = (s) => el.querySelector(s), M = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسمبر"];
    const d = Object.assign({ months: {}, proud: ["", "", ""], thanks: ["", "", ""], burned: 0, word: "", wishes: ["", "", ""], letter: "", at: 0, closed: false }, S.get("dossier", {}));
    const save = () => S.set("dossier", d);
    const inputs = (key, ph) => ph.map((p, i) => `<label class="line"><span>${fa(i + 1)}</span><input data-k="${key}" data-i="${i}" maxlength="80" placeholder="${p}" value="${H.esc(d[key][i] || "")}"></label>`).join("");
    const STEPS = [
      ["ماه‌به‌ماه", "برای هر ماه فقط چند کلمه بنویس. گوشی و عکس‌هات کمکت می‌کنن.", () => `<div class="months">${M.map((m, i) => `<label><b>${m}</b><input data-k="months" data-i="${i}" maxlength="60" placeholder="یه لحظه‌ی یادموندنی" value="${H.esc(d.months[i] || "")}"></label>`).join("")}</div>`, () => Object.values(d.months).some(Boolean)],
      ["افتخارها", "سه کاری که امسال از پسشون براومدی. کوچیک‌ها هم حسابن.", () => inputs("proud", ["مثلا: اون فرم سخت رو پر کردم", "مثلا: یه دوست تازه پیدا کردم", "مثلا: حواسم به خودم بود"]), () => d.proud.some(Boolean)],
      ["تشکرها", "کنار هر اسم بنویس چرا. بعد اگه دلت خواست براش بفرست.", () => inputs("thanks", ["از… چون…", "از… چون…", "از خودم، چون…"]), () => d.thanks.some(Boolean)],
      ["رها کردن", "چیزی که می‌خوای تو ۲۰۲۶ بمونه رو بنویس و بسوزونش. این نوشته هیچ‌جا ذخیره نمی‌شه.", () => `<div class="burn" id="burn"><textarea id="burn-text" rows="5" placeholder="خداحافظ…" aria-label="چیزی که رها می‌کنم"></textarea><span class="flames" aria-hidden="true">${Array.from({ length: 9 }, () => I("fire")).join("")}</span></div><button type="button" class="btn navy" id="burn-go">بسوزونش</button><p class="burned">${d.burned ? `تا حالا ${fa(d.burned)} چیز رو رها کردی.` : ""}</p>`, () => d.burned > 0],
      ["کلمه‌ی سال", "یه کلمه برای ۲۰۲۷ انتخاب کن تا قطب‌نمات باشه.", () => `<div class="words">${["آرامش", "شجاعت", "دوستی", "سلامتی", "شروع تازه", "صبر", "بازی", "خانه"].map((w) => `<button type="button" data-word="${w}" aria-pressed="${d.word === w}">${w}</button>`).join("")}</div><label class="line"><span>یا</span><input id="own-word" maxlength="20" placeholder="کلمه‌ی خودت" value="${H.esc(d.word)}"></label>`, () => !!d.word],
      ["آرزوهای ۲۰۲۷", "سه آرزو که اولین قدمش رو بلدی.", () => inputs("wishes", ["آرزو و اولین قدمش", "آرزو و اولین قدمش", "آرزو و اولین قدمش"]), () => d.wishes.some(Boolean)],
      ["نامه به خودت", "به خودِ دسمبر سال بعد چند خط بنویس و پرونده رو ببند.", () => `<textarea data-k="letter" rows="7" maxlength="600" placeholder="سلام منِ یه سال بعد…">${H.esc(d.letter)}</textarea>`, () => !!d.letter.trim()],
    ];
    const doneCount = () => STEPS.filter((s) => s[3]()).length;
    function tabs() { q("#d-tabs").innerHTML = STEPS.map((s, i) => `<button type="button" data-step="${i}" aria-current="${i === d.at && !d.closed ? "step" : "false"}" class="${s[3]() ? "done" : ""}"><b>${fa(i + 1)}</b><span>${s[0]}</span></button>`).join(""); q("#d-bar").style.width = doneCount() / STEPS.length * 100 + "%"; }
    function show() {
      tabs(); const pg = q("#d-page");
      if (d.closed) { pg.innerHTML = `<div class="closed-file"><div class="file-cover"><span class="tag">بایگانی شد</span><h3>پرونده‌ی ۲۰۲۶</h3><p>${d.word ? `کلمه‌ی سال بعد: <b>${H.esc(d.word)}</b>` : "پرونده بسته شد."}</p><span class="seal-wax">${I("holly")}</span></div><p>آفرین. یه سال کامل رو با مهربونی مرور کردی.</p><div class="cover-btns"><button type="button" class="btn gold" id="d-save">ذخیره‌ی کارنامه‌ی ۲۰۲۶</button><button type="button" class="pill" id="d-open">دوباره بازش کن</button></div></div>`; q("#d-open").onclick = () => { d.closed = false; save(); show(); }; q("#d-save").onclick = certificate; return; }
      const [name, help, body] = STEPS[d.at];
      pg.innerHTML = `<p class="step-no">قدم ${fa(d.at + 1)} از ${fa(STEPS.length)}</p><h3>${name}</h3><p>${help}</p>${body()}<div class="d-nav"><button type="button" class="pill" id="d-prev" ${d.at ? "" : "disabled"}>قبلی</button><button type="button" class="btn gold" id="d-next">${d.at === STEPS.length - 1 ? "پرونده رو ببند" : "قدم بعدی ←"}</button></div>`;
      q("#d-prev").onclick = () => { d.at--; save(); show(); H.audio.sfx("page"); };
      q("#d-next").onclick = () => { if (d.at < STEPS.length - 1) { d.at++; H.audio.sfx("page"); } else { d.closed = true; H.audio.sfx("jingle"); H.confetti(pg); H.secret("file"); } save(); show(); };
      const bg = q("#burn-go"); if (bg) bg.onclick = () => { const t = q("#burn-text"); if (!t.value.trim()) return H.toast("اول یه چیزی بنویس."); const b = q("#burn"); b.classList.add("burning"); bg.disabled = true; H.audio.sfx("door"); setTimeout(() => { d.burned++; save(); t.value = ""; if (b.isConnected) { b.classList.remove("burning"); bg.disabled = false; q(".burned").textContent = `رفت. تا حالا ${fa(d.burned)} چیز رو رها کردی.`; tabs(); } }, 2300); };
    }
    q("#d-tabs").onclick = (e) => { const b = e.target.closest("[data-step]"); if (b) { d.at = +b.dataset.step; d.closed = false; save(); show(); H.audio.sfx("tap"); } };
    q("#d-page").addEventListener("input", (e) => { const t = e.target; if (t.id === "own-word") { d.word = t.value.trim(); el.querySelectorAll("[data-word]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.word === d.word)); } else if (t.dataset.k === "letter") d.letter = t.value; else if (t.dataset.k) d[t.dataset.k][t.dataset.i] = t.value; else return; save(); tabs(); });
    q("#d-page").addEventListener("click", (e) => { const w = e.target.closest("[data-word]"); if (!w) return; d.word = w.dataset.word; save(); show(); H.audio.sfx("good"); });
    async function certificate() {
      await document.fonts.load("900 80px Vazirmatn"); const c = document.createElement("canvas"); c.width = 1240; c.height = 1754; const x = c.getContext("2d");
      x.fillStyle = "#f6efe0"; x.fillRect(0, 0, 1240, 1754); x.strokeStyle = "#e4d8bd"; x.lineWidth = 2; for (let i = 0; i < 1754; i += 46) { x.beginPath(); x.moveTo(0, i); x.lineTo(1240, i); x.stroke(); }
      x.strokeStyle = "#1b2038"; x.lineWidth = 6; x.strokeRect(50, 50, 1140, 1654); x.direction = "rtl"; x.textAlign = "right";
      let y = 170; x.fillStyle = "#b3151f"; x.font = "900 92px Vazirmatn"; x.fillText("کارنامه‌ی ۲۰۲۶", 1120, y); if (d.word) { x.fillStyle = "#1f5a45"; x.font = "900 48px Vazirmatn"; x.fillText(`کلمه‌ی ۲۰۲۷: ${d.word}`, 1120, (y += 90)); }
      const line = (t, font, color, lh) => { x.font = font; x.fillStyle = color; let l = ""; for (const w of t.split(/\s+/)) { const n = l ? l + " " + w : w; if (x.measureText(n).width > 1000 && l) { y < 1640 && x.fillText(l, 1120, (y += lh)); l = w; } else l = n; } y < 1640 && x.fillText(l, 1120, (y += lh)); };
      const block = (title, items) => { const f = items.filter(Boolean); if (!f.length) return; y += 30; line(title, "900 46px Vazirmatn", "#b3151f", 58); f.forEach((t) => line("• " + t, "500 30px Vazirmatn", "#1b2038", 48)); };
      block("ماه‌به‌ماه", M.map((m, i) => (d.months[i] ? `${m}: ${d.months[i]}` : ""))); block("بهشون افتخار می‌کنم", d.proud); block("ممنونم", d.thanks); block("آرزوهای ۲۰۲۷", d.wishes); block("نامه به خودم", d.letter.split("\n"));
      x.textAlign = "center"; x.fillStyle = "#1b2038"; x.font = "28px Vazirmatn"; x.fillText("مجله‌ی کریسمس · دسمبر ۲۰۲۶", 620, 1685);
      c.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "xmas-2026.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); H.toast("کارنامه‌ات ذخیره شد."); });
    }
    show();
  }

  /* hand-drawn shelf: drag things around, tap one to unfold it */
  const Z = [
    { t: "کنج دنج", s: "کنار پنجره", c: "#c96a2b", ic: "mug", go: "cozy", p: [["mug", "چای و کتاب", "یه گوشه‌ی گرم برای خودت."], ["snowflake", "پنجره‌ی برفی", "برف رو تماشا کن."], ["heart", "یادداشت", "به کسی که دلتنگشی بنویس."]] },
    { t: "بابانوئل", s: "و ننه سرما", c: "#233e8b", ic: "gift", go: "santa", p: [["gift", "بابانوئل", "از کجا اومد؟"], ["snowflake", "ننه سرما", "قصه‌ی زمستون."], ["star", "نامه برای قطب", "آرزوت رو بنویس."]] },
    { t: "فکت‌های عجیب", s: "کریسمس و یلدا", c: "#c85a78", ic: "trophy", go: "facts", p: [["star", "ده فکت", "عجیب‌ترین رسم‌ها."], ["candle", "یلدا", "شب چله چیه؟"], ["heart", "دور هم", "امشب با کی؟"]] },
    { t: "دفتر یلدا", s: "کرسی و فال", c: "#8e111c", ic: "watermelon", go: "table", p: [["candle", "شب چله", "آخرین شب آذر، بلندترین شب سال."], ["watermelon", "سفره", "هندونه، انار، آجیل و خرمالو."], ["book", "فال", "یه نیت، یه غزل، یه لبخند."], ["moon", "قصه", "از بزرگ‌ترها بخواه یه خاطره تعریف کنن."]] },
    { t: "کوکی‌نامه", s: "دستور پخت", c: "#a8622f", ic: "cookie", go: "recipe", p: [["nuts", "مواد", "آرد، زنجبیل، دارچین، کره، شکر قهوه‌ای و شیره."], ["fire", "فر", "۱۷۵ درجه، ۸ تا ۱۰ دقیقه."], ["gift", "هدیه", "چند تاش رو بپیچ و بده به همسایه."]] },
    { t: "نامه‌ی برفی", s: "عکس‌نوشت", c: "#4a4f8c", ic: "snowflake", go: "story", p: [["house", "پنجره‌ی خاموش", "ساعت چهار و ربع هوا تاریک می‌شد."], ["star", "ریسه‌ی کج", "نصف لامپ‌هاش سوخته بود."], ["heart", "بالاخره", "«بالاخره اومدی خونه!»"]] },
    { t: "جعبه‌ی آهنگ", s: "کریسمس و یلدا", c: "#1d3f66", ic: "music", go: "music", p: [["tree", "کریسمسی", "دوازده ملودی قدیمی."], ["pomegranate", "یلدایی", "چهار قطعه با سنتور و نی."], ["fire", "محیط", "شومینه، باد، زنگ سورتمه و بازار شبانه."]] },
    { t: "کارت‌خونه", s: "بساز و بفرست", c: "#b3151f", ic: "mail", go: "postcard", p: [["pencil", "بنویس", "پیام خودت رو بذار."], ["star", "بچسبون", "استیکرها رو هر جا خواستی بکش."], ["mail", "بفرست", "ذخیره کن و بفرست برای عزیزت."]] },
    { t: "پرونده‌ی ۲۰۲۶", s: "تمرین بزرگ", c: "#2f6b4c", ic: "pencil", go: "dossier", p: [["compass", "مرور", "ماه‌به‌ماه."], ["fire", "رها کن", "بنویس و بسوزون."], ["trophy", "کارنامه", "ذخیره‌اش کن."]] },
  ];
  const zine = (i) => { const z = Z[i]; return `<button type="button" class="zine drag z${i % 3}" data-z="${i}" style="--c:${z.c};--r:${[-3, 2, -1, 3, -2, 1][i % 6]}deg"><span class="tp"></span><b>${z.t}</b><span class="zart">${z.img ? `<img src="assets/img/${z.img}" alt="" draggable="false">` : I(z.ic)}</span><small>${z.s}</small></button>`; };
  const plant = `<span class="prop drag plant"><svg viewBox="0 0 90 150" aria-hidden="true"><g class="sway" stroke="#14100f" stroke-width="2.5" fill="#2f6b4c"><path d="M45 105C10 80 8 45 18 30c18 18 26 45 27 75z"/><path d="M45 105C55 55 70 30 86 25c0 35-15 65-41 80z"/><path d="M45 105C32 60 36 20 48 4c14 30 12 68-3 101z"/></g><circle cx="30" cy="48" r="6" fill="#d62c36"/><circle cx="64" cy="52" r="6" fill="#d62c36"/><circle cx="48" cy="30" r="6" fill="#f3d489"/><path d="M22 105h46l-7 42H29z" fill="#b3151f" stroke="#14100f" stroke-width="2.5"/></svg></span>`;
  const cat = `<span class="prop drag cat"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="tail" d="M74 90q28 4 18-30" fill="none" stroke="#e58a3a" stroke-width="10" stroke-linecap="round"/><path d="M22 96q-6-40 12-52L30 16l18 16h12l16-18-2 30q18 14 12 52z" fill="#e58a3a" stroke="#14100f" stroke-width="2.5"/><path d="M33 20q14-20 36-6l8-4" fill="#d62c36" stroke="#14100f" stroke-width="2.5"/><circle cx="78" cy="9" r="6" fill="#fff" stroke="#14100f" stroke-width="2"/><g class="eyes" fill="#14100f"><circle cx="43" cy="50" r="3.5"/><circle cx="64" cy="50" r="3.5"/></g><path d="M49 60q4 5 8 0M20 56l16 4M20 66l16-2M88 56l-16 4M88 66l-16-2" stroke="#14100f" stroke-width="2" fill="none"/></svg></span>`;
  const stack = `<span class="prop drag stack"><svg viewBox="0 0 90 80" aria-hidden="true">${[["#233e8b", 62, 6], ["#f3d489", 44, 14], ["#b3151f", 26, 4], ["#2f6b4c", 8, 12]].map(([c, y, x]) => `<rect x="${x}" y="${y}" width="72" height="16" rx="3" fill="${c}" stroke="#14100f" stroke-width="2.5"/><path d="M${x + 10} ${y + 8}h30" stroke="#fff" stroke-width="2"/>`).join("")}</svg></span>`;
  const thing = (n, cls) => `<span class="prop drag ${cls}">${I(n)}</span>`;
  function shelfHTML() {
    const row = (...x) => `<div class="bc-row">${x.join("")}</div>`;
    return `<div class="shelf-page"><header class="shelf-head"><div><h2>قفسه‌ی زمستونی</h2><p class="shelf-hint">روی هر دفترچه بزن تا باز شه. وسایل رو هم می‌تونی برداری و جابه‌جا کنی.</p></div><time class="clock" id="clock"></time><button type="button" class="flower" id="flower" aria-label="دونه‌ی برف رو بچرخون">${I("snowflake")}</button></header>
      <div class="bookcase" id="shelf-scroll" aria-label="قفسه"><span class="bc-crown" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<i style="--i:${i}"></i>`).join("")}</span>
        ${row(zine(0), zine(1), zine(2), plant)}
        ${row(thing("candle", "tall"), zine(3), zine(4), zine(5), cat)}
        ${row(zine(6), zine(7), zine(8), thing("pomegranate", "mid"), thing("teapot", "mid"))}
      </div>
      <footer class="farewell"><div><h3>تا شماره‌ی بعد!</h3><p>خوشحالیم که تو سومین شماره‌ی مجله‌ی کریسمس کنارمون بودی. این ماه درهای ادونت رو باز کردیم، دور کرسی نشستیم، فال گرفتیم و برای یه عزیز کارت ساختیم. <span class="hand">با عشق، تیم مجله</span></p><div class="cover-btns"><button type="button" class="btn gold small" data-goto="advent">برگرد سراغ ادونت</button><a class="btn small ghost" target="_blank" rel="noopener" href="https://xmas.netlify.app/">عضویت در ما</a></div></div></footer></div>`;
  }
  function shelf(el) {
    const clock = el.querySelector("#clock");
    const tick = () => { const d = new Date(); clock.innerHTML = `${fa(d.getDate())} ${["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسمبر"][d.getMonth()]}<br>${fa([d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":"))}`; };
    tick(); setInterval(tick, 1000);
    const sc = el.querySelector("#shelf-scroll"); let pan = null, held = null, moved = 0;
    sc.addEventListener("pointerdown", (e) => { moved = 0; const it = e.target.closest(".drag"); if (it) held = { it, x: e.clientX, y: e.clientY, id: e.pointerId }; else if (e.pointerType === "mouse") pan = { x: e.clientX, s: sc.scrollLeft }; });
    addEventListener("pointermove", (e) => { if (held) { const dx = e.clientX - held.x, dy = e.clientY - held.y; moved = Math.max(moved, Math.hypot(dx, dy)); if (moved > 6) { held.it.classList.add("held"); held.it.style.translate = `${dx}px ${dy}px`; } } else if (pan) { sc.scrollLeft = pan.s - (e.clientX - pan.x); moved = Math.abs(e.clientX - pan.x); } });
    const drop = () => { if (held) { const it = held.it; held = null; if (it.classList.contains("held")) { it.classList.remove("held"); const from = it.style.translate; it.style.translate = ""; it.animate([{ translate: from }, { translate: "0px -10px", offset: .75 }, { translate: "0px 0px" }], { duration: 650, easing: "cubic-bezier(.3,1.3,.5,1)" }); H.audio.sfx("tap"); } } pan = null; };
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    sc.addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { const before = sc.scrollLeft; sc.scrollLeft -= e.deltaY; if (before !== sc.scrollLeft) e.preventDefault(); } }, { passive: false });
    sc.addEventListener("click", (e) => { const b = e.target.closest("[data-z]"); if (!b || moved > 6) return; const z = Z[+b.dataset.z];
      const cover = `<div class="zp zp-cover" style="--c:${z.c}"><div class="zp-art">${z.img ? `<img src="assets/img/${z.img}" alt="">` : I(z.ic)}</div><h3>${z.t}</h3><p>${z.s}</p></div>`;
      const end = H.zine.art("star", "ورق بزن", "").replace("</div>$", "").replace(/<\/div>$/, `${z.url ? `<a class="btn gold small" target="_blank" rel="noopener" href="${z.url}">برو به این دفترچه</a>` : `<button type="button" class="btn gold small" data-goto="${z.go}">برو به این بخش</button>`}</div>`);
      H.zine.open({ title: z.t, color: z.c, cover, panels: [...z.p.map(([i, h, t]) => H.zine.art(i, h, t)), end] }, b); });
    let turns = 0; el.querySelector("#flower").onclick = (e) => { turns++; e.currentTarget.firstElementChild.style.transform = `rotate(${turns * 360}deg)`; H.audio.sfx("good"); if (turns >= 3) H.secret("flower"); };
  }

  /* my winter tree: every page read hangs an ornament */
  const SECRETS = { cozy: ["mug", "دنج‌نشین"], quiz: ["star", "کریسمس‌شناس"], spot: ["trophy", "چشم تیز"], flower: ["snowflake", "برف‌باز"], sofre: ["watermelon", "گرمِ کرسی"], fal: ["book", "اهل فال"], card: ["mail", "نامه‌رسون"], file: ["pencil", "پرونده‌بسته"] };
  H.secret = (k) => { const s = new Set(S.get("secrets", [])); if (s.has(k)) return; s.add(k); S.set("secrets", [...s]); H.toast(`زینت ویژه گرفتی: ${SECRETS[k][1]}`); H.paintTree && H.paintTree(); };
  function mytree(el) {
    const q = (s) => el.querySelector(s), stage = q("#tree-stage"); let lights = true;
    const list = () => H.sections.filter((s) => !["shelf", "mytree"].includes(s.id));
    const all = () => [...list().map((s) => ({ id: s.id, ic: s.icon, n: s.name, got: S.get("seen", []).includes(s.id) })), ...Object.entries(SECRETS).map(([k, [ic, n]]) => ({ id: "x-" + k, ic, n, got: S.get("secrets", []).includes(k), secret: 1 }))];
    /* neat rows on the tree: 1,2,3,4,5,6,6 (percent of the 600×720 stage) */
    const SPOTS = [[300, 130], [260, 196], [340, 196], [220, 262], [300, 262], [380, 262], [180, 328], [260, 328], [340, 328], [420, 328], [150, 394], [225, 394], [300, 394], [375, 394], [450, 394], [135, 462], [201, 462], [267, 462], [333, 462], [399, 462], [465, 462], [135, 530], [201, 530], [267, 530], [333, 530], [399, 530], [465, 530]];
    const slot = (i) => { const [x, y] = SPOTS[i % SPOTS.length]; return [x / 6, y / 7.2]; };
    const COL = ["#ff5fd2", "#ffd25f", "#46f0ff", "#ff7b8a", "#a78bff", "#5dffb4"];
    const treeSvg = () => {
      /* a holographic tree: a glass pyramid of light wrapped in two neon spirals */
      const f = (n) => n.toFixed(1), TOP = 108, H0 = 470, CYAN = "#46f0ff", PINK = "#ff5fd2";
      const halfAt = (y) => 14 + (y - TOP) / H0 * 222;
      const strand = (phase, color) => {
        const pts = Array.from({ length: 361 }, (_, i) => { const t = i / 360, a = t * Math.PI * 11 + phase, y = TOP + t * H0, r = halfAt(y); return [300 + r * Math.sin(a), y + r * .17 * Math.cos(a), Math.cos(a) > 0]; });
        let back = "", front = "", last = null;
        pts.forEach(([x, y, fr]) => { const c = `${f(x)} ${f(y)}`; if (fr) front += (last === true ? "L" : "M") + c; else back += (last === false ? "L" : "M") + c; last = fr; });
        const lit = lights ? 1 : .22;
        return `<g fill="none" stroke="${color}" stroke-linecap="round"><path d="${back}" stroke-width="2.500" opacity="${.35 * lit}"/><path d="${front}" stroke-width="16" opacity="${.14 * lit}"/><path d="${front}" stroke-width="7" opacity="${.45 * lit}"/><path class="${lights ? "flow" : ""}" d="${front}" stroke="#fff" stroke-width="2.600" stroke-dasharray="26 14" opacity="${lit}"/></g>`;
      };
      const layers = [[108, 250, 92], [196, 358, 140], [290, 470, 188], [388, 578, 236]].map(([y0, y1, w], i) => `<path d="M300 ${y0}L${300 + w} ${y1}L300 ${y1 + 22}L${300 - w} ${y1}Z" fill="url(#hg)" stroke="${CYAN}" stroke-opacity=".55" stroke-width="2"/><path d="M300 ${y0}V${y1 + 22}M300 ${y0}L${300 - w * .46} ${y1 + 10}M300 ${y0}L${300 + w * .46} ${y1 + 10}" stroke="${CYAN}" stroke-opacity=".28" stroke-width="1.500" fill="none"/><path class="${lights ? "scan" : ""}" style="--i:${i}" d="M${300 - w} ${y1}L300 ${y1 + 22}L${300 + w} ${y1}" stroke="#fff" stroke-width="3.500" fill="none" opacity=".75"/>`).join("");
      const hex = (cx, cy, rx, ry, extra) => `<path d="M${cx - rx} ${cy}L${cx - rx / 2} ${cy - ry}H${cx + rx / 2}L${cx + rx} ${cy}L${cx + rx / 2} ${cy + ry}H${cx - rx / 2}Z" ${extra}/>`;
      const cube = (x, y, w, c, i) => `<g class="cube" style="--i:${i}"><path d="M${x} ${y}l${w / 2} ${-w / 4}l${w / 2} ${w / 4}l${-w / 2} ${w / 4}Z" fill="${c}" fill-opacity=".55"/><path d="M${x} ${y}l${w / 2} ${w / 4}v${w * .55}l${-w / 2} ${-w / 4}Z" fill="${c}" fill-opacity=".25"/><path d="M${x + w} ${y}l${-w / 2} ${w / 4}v${w * .55}l${w / 2} ${-w / 4}Z" fill="${c}" fill-opacity=".38"/><path d="M${x} ${y}l${w / 2} ${-w / 4}l${w / 2} ${w / 4}v${w * .55}l${-w / 2} ${w / 4}l${-w / 2} ${-w / 4}ZM${x} ${y}l${w / 2} ${w / 4}l${w / 2} ${-w / 4}M${x + w / 2} ${y + w / 4}v${w * .55}" fill="none" stroke="${c}" stroke-width="2.500" stroke-linejoin="round"/><path d="M${x + w * .25} ${y - w / 8}l${w / 2} ${w / 4}v${w * .55}M${x + w * .75} ${y - w / 8}l${-w / 2} ${w / 4}v${w * .55}" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/></g>`;
      const floor = `<g stroke="#7a5cff" stroke-opacity=".5" stroke-width="1.500" fill="none">${Array.from({ length: 13 }, (_, i) => `<path d="M${300 + (i - 6) * 34} 590L${300 + (i - 6) * 128} 720"/>`).join("")}${[590, 606, 628, 658, 698].map((y) => `<path d="M0 ${y}H600"/>`).join("")}</g>`;
      const motes = Array.from({ length: 46 }, (_, i) => { const x = (i * 139 + 31) % 580 + 10, y = (i * 83 + 17) % 560 + 20, r = 1 + (i % 4) * .6; return `<path class="mote" style="--i:${i % 9}" d="${A.starPath(x, y, r * 2.4, r * .7, 4)}" fill="${i % 3 ? "#bfe9ff" : "#ffc7f1"}"/>`; }).join("");
      return A.xml(`<svg class="tree-bg" viewBox="0 0 600 720" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="sky-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05071c"/><stop offset=".7" stop-color="#1a1250"/><stop offset="1" stop-color="#35105a"/></linearGradient><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CYAN}" stop-opacity=".04"/><stop offset="1" stop-color="#5b6cff" stop-opacity=".3"/></linearGradient><radialGradient id="au"><stop offset="0" stop-color="#4de8ff" stop-opacity="${lights ? .38 : .1}"/><stop offset="1" stop-color="#4de8ff" stop-opacity="0"/></radialGradient></defs><rect width="600" height="720" fill="url(#sky-t)"/><ellipse cx="300" cy="340" rx="290" ry="330" fill="url(#au)"/>${motes}${floor}
        ${hex(300, 628, 236, 44, `fill="#12103c" stroke="${PINK}" stroke-width="3"`)}${hex(300, 618, 176, 31, `fill="#1c1a5c" stroke="${CYAN}" stroke-width="3"`)}${hex(300, 610, 104, 17, `fill="${CYAN}" fill-opacity="${lights ? .45 : .12}" stroke="#fff" stroke-width="2"`)}
        <path d="M262 610L296 ${TOP}h8L338 610Z" fill="#8ff6ff" opacity="${lights ? .22 : .07}"/>${layers}${strand(0, CYAN)}${strand(Math.PI, PINK)}
        ${cube(34, 622, 70, PINK, 0)}${cube(108, 652, 52, CYAN, 1)}${cube(178, 640, 44, "#ffd25f", 2)}${cube(382, 646, 48, "#a78bff", 3)}${cube(440, 656, 58, "#ffd25f", 4)}${cube(498, 618, 76, CYAN, 5)}</svg>`);
    };
    H.paintTree = () => {
      const items = all(), got = items.filter((i) => i.got), pos = S.get("tree-pos2", {}), done = list().every((s) => S.get("seen", []).includes(s.id));
      stage.classList.toggle("dim", !lights);
      stage.innerHTML = treeSvg() + `<span class="top-star ${done ? "on" : ""}">${I("star")}</span>` + items.map((it, i) => { const p = pos[it.id] || slot(i); return it.got ? `<button type="button" class="hung ${it.secret ? "gold" : ""}" data-h="${it.id}" style="left:${p[0]}%;top:${p[1]}%;--c:${COL[i % 6]};--d:${(i % 6) * .4}s" aria-label="زینت ${it.n}؛ با کلیدهای جهت‌دار جابه‌جا کن" title="${it.n}">${I(it.ic)}</button>` : `<span class="spot-empty" style="left:${slot(i)[0]}%;top:${slot(i)[1]}%" aria-hidden="true"></span>`; }).join("");
      q("#tree-count").textContent = got.length === items.length ? "درختت کامل شد! محشره." : `${fa(got.length)} زینت از ${fa(items.length)}`; q("#tree-bar").style.width = got.length / items.length * 100 + "%";
      q("#tree-missing").innerHTML = items.filter((i) => !i.got).map((i) => i.secret ? `<span class="miss secret" title="زینت مخفی">؟</span>` : `<button type="button" class="miss" data-goto="${i.id}">${I(i.ic)}<span>${i.n}</span></button>`).join("") || "<p>چیزی نمونده.</p>";
    };
    const place = (id, x, y) => { const pos = S.get("tree-pos2", {}); pos[id] = [Math.min(95, Math.max(5, x)), Math.min(94, Math.max(5, y))]; S.set("tree-pos2", pos); return pos[id]; };
    let drag = null;
    stage.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-h]"); if (b) { e.preventDefault(); drag = b; b.setPointerCapture(e.pointerId); b.classList.add("held"); b.focus(); } });
    stage.addEventListener("pointermove", (e) => { if (!drag) return; const r = stage.getBoundingClientRect(), [x, y] = place(drag.dataset.h, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); drag.style.left = x + "%"; drag.style.top = y + "%"; });
    const end = () => { if (drag) { drag.classList.remove("held"); H.audio.sfx("tap"); drag = null; } }; stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    stage.addEventListener("keydown", (e) => { const b = e.target.closest("[data-h]"), m = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (!b || !m) return; e.preventDefault(); e.stopPropagation(); const [x, y] = place(b.dataset.h, parseFloat(b.style.left) + m[0], parseFloat(b.style.top) + m[1]); b.style.left = x + "%"; b.style.top = y + "%"; });
    const name = q("#tree-name"); name.value = S.get("tree-name", ""); name.oninput = () => S.set("tree-name", name.value);
    q("#tree-light").onclick = (e) => { lights = !lights; e.currentTarget.setAttribute("aria-pressed", lights); H.paintTree(); H.audio.sfx("tap"); };
    q("#tree-shuffle").onclick = () => { S.set("tree-pos2", {}); H.paintTree(); H.audio.sfx("jingle"); };
    q("#tree-save").onclick = async () => {
      await document.fonts.load("900 60px Vazirmatn");
      const img = (svg, w, h) => new Promise((res) => { let s = svg.replace(/<svg class="[^"]*"/, "<svg"); if (!/xmlns=/.test(s)) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'); s = s.replace("<svg", `<svg width="${w}" height="${h}"`); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); });
      const c = document.createElement("canvas"); c.width = 900; c.height = 1200; const x = c.getContext("2d"); x.fillStyle = "#16110f"; x.fillRect(0, 0, 900, 1200);
      const bg = await img(stage.querySelector(".tree-bg").outerHTML, 900, 1080); bg && x.drawImage(bg, 0, 0, 900, 1080);
      const items = all(), pos = S.get("tree-pos2", {});
      for (const [i, it] of items.entries()) { if (!it.got) continue; const p = pos[it.id] || slot(i), ic = await img(I(it.ic), 200, 200), px = p[0] / 100 * 900, py = p[1] / 100 * 1080; const hx = (r) => { x.beginPath(); for (let k = 0; k < 6; k++) { const g = Math.PI / 3 * k - Math.PI / 2; x[k ? "lineTo" : "moveTo"](px + r * Math.cos(g), py + r * Math.sin(g)); } x.closePath(); }; hx(40); x.shadowColor = COL[i % 6]; x.shadowBlur = 26; x.fillStyle = COL[i % 6]; x.fill(); x.shadowBlur = 0; hx(33); x.fillStyle = "#f4fbff"; x.fill(); ic && x.drawImage(ic, px - 25, py - 25, 50, 50); }
      const star = await img(I("star"), 300, 300); if (star) { x.globalAlpha = list().every((s) => S.get("seen", []).includes(s.id)) ? 1 : .55; x.drawImage(star, 395, 30, 110, 110); x.globalAlpha = 1; }
      x.direction = "rtl"; x.textAlign = "center"; x.fillStyle = "#f3d489"; x.font = "900 64px Vazirmatn"; x.fillText(name.value.trim() || "درخت زمستونِ من", 450, 1130, 840); x.fillStyle = "#eef1ee"; x.font = "28px Vazirmatn"; x.fillText("مجله‌ی کریسمس · دسمبر ۲۰۲۶", 450, 1178);
      c.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "xmas-tree.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); H.toast("عکس درختت ذخیره شد."); });
    };
    H.paintTree();
  }
  function survey(el) {
    const form = el.querySelector("#survey"), box = el.querySelector("#sv"), ans = S.get("survey", {}); let i = 0;
    const Q = H.survey;
    function show() {
      const q = Q[i];
      box.innerHTML = `<p class="q-n">${fa(i + 1)} از ${fa(Q.length)}</p><i class="bar"><i style="width:${(i + 1) / Q.length * 100}%"></i></i><fieldset><legend>${q.q}</legend>${q.multi ? "<small>می‌تونی چندتا انتخاب کنی.</small>" : ""}${q.text ? `<textarea name="q${i}" rows="4" aria-label="${q.q}">${H.esc(ans[i] || "")}</textarea>` : q.o.map((o) => `<label class="opt"><input type="${q.multi ? "checkbox" : "radio"}" name="q${i}" value="${o}" ${[].concat(ans[i] || []).includes(o) ? "checked" : ""}><span>${o}</span></label>`).join("")}</fieldset><div class="d-nav"><button type="button" class="pill" id="sv-prev" ${i ? "" : "disabled"}>قبلی</button><button type="button" class="btn gold" id="sv-next">${i === Q.length - 1 ? "فرستادن" : "بعدی ←"}</button></div>`;
      const save = () => { const t = box.querySelector("textarea"); ans[i] = t ? t.value : [...box.querySelectorAll("input:checked")].map((c) => c.value); S.set("survey", ans); };
      box.querySelector("fieldset").addEventListener("input", save);
      box.querySelector("#sv-prev").onclick = () => { save(); i--; show(); };
      box.querySelector("#sv-next").onclick = () => { save(); if (i < Q.length - 1) { i++; H.audio.sfx("tap"); return show(); } send(); };
    }
    async function send() {
      const body = new URLSearchParams({ "form-name": "survey-dec" }); Q.forEach((_, k) => body.append("q" + k, [].concat(ans[k] || []).join("، ")));
      let sent = false;
      if (!/^(localhost|127\.|\[::1\])/.test(location.hostname) && location.protocol.startsWith("http")) { try { sent = (await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body })).ok; } catch (e) {} }
      box.innerHTML = `<div class="q-end"><span class="medal">💌</span><h3>مرسی!</h3><p>${sent ? "جواب‌هات رسید به دست ما." : "جواب‌هات روی همین دستگاه ذخیره شد، ولی هنوز برای ما ارسال نشده (این نسخه هنوز منتشر نشده). می‌تونی تو تلگرام بفرستی‌شون."}</p>${sent ? "" : '<a class="btn gold" target="_blank" rel="noopener" href="https://t.me/Seyedesiign">تلگرام ما</a>'}<button type="button" class="pill" id="sv-again">ویرایش جواب‌ها</button></div>`;
      box.querySelector("#sv-again").onclick = () => { i = 0; show(); }; H.audio.sfx("good"); H.confetti(form);
    }
    show();
  }
  return { events, music, quiz, spot, table, fal, story, watch, library, mission, dossier, shelfHTML, shelf, mytree, survey };
})();
