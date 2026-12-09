/* kitchen (multi-select), ten odd facts, and the two winter elders */
window.H = window.H || {};
(function () {
  const fa = H.fa, A = H.art, I = A.icon;
  const S = { get(k, d) { try { return JSON.parse(localStorage.getItem("xmas-dec-" + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("xmas-dec-" + k, JSON.stringify(v)); } catch (e) {} } };
  const band = (tag, title, intro, icons, cls) => `<header class="band ${cls}"><span class="tag">${tag}</span><h2 class="s-title">${title}</h2><p>${intro}</p><div class="band-art" aria-hidden="true">${icons.map((n) => I(n)).join("")}</div></header>`;
  const card = (head, body, cls = "") => `<section class="sheet-card ${cls}">${head}<div class="body">${body}</div></section><div class="divider" aria-hidden="true">${["snowflake", "holly", "star", "holly", "snowflake"].map((n) => I(n)).join("")}</div>`;
  const T = 'stroke="#16110f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

  /* ---------- drawn dishes ---------- */
  const plate = (c = "#fffaf0") => `<ellipse cx="100" cy="128" rx="88" ry="24" fill="${c}" ${T}/><ellipse cx="100" cy="124" rx="62" ry="14" fill="none" stroke="#16110f" stroke-width="2" opacity=".35"/>`;
  const bowl = (c, soup) => `<path d="M22 82h156q-8 66-78 66T22 82Z" fill="${c}" ${T}/><ellipse cx="100" cy="82" rx="78" ry="20" fill="${soup}" ${T}/><path d="M44 112q56 26 112 0" fill="none" stroke="#fffaf0" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  const steam = '<g class="dz-steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M78 52q-14-14 0-28t0-22"/><path d="M118 52q14-14 0-28t0-22"/></g>';
  const arils = (n, cx, cy, rx, ry) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + .5) / n); return `<circle cx="${(cx + Math.cos(a) * rx * r).toFixed(1)}" cy="${(cy + Math.sin(a) * ry * r).toFixed(1)}" r="5.500" fill="${i % 3 ? "#d62839" : "#ff6b7a"}" stroke="#16110f" stroke-width="1.500"/>`; }).join("");
  const man = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0-50c16 0 22 18 14 28l26 4c14 4 10 22-4 20l-18-2 12 32c4 14-14 20-20 8L0 16-10 40c-6 12-24 6-20-8l12-32-18 2C-50 4-54-14-40-18l26-4C-22-32-16-50 0-50Z" fill="#c9792f" ${T}/><circle cx="-7" cy="-34" r="3.500" fill="#16110f"/><circle cx="7" cy="-34" r="3.500" fill="#16110f"/><path d="M-7-26q7 6 14 0M-30-8l6 6M30-8l-6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cy="-6" r="4" fill="#e63946"/><circle cy="8" r="4" fill="#17855c"/></g>`;
  const DRAW = {
    cookie: plate() + man(68, 80, .95, -12) + man(138, 86, .8, 16),
    cocoa: plate("#e63946") + `<path d="M52 56h82v54q0 22-41 22t-41-22Z" fill="#17855c" ${T}/><path d="M134 68h12q22 4 14 26-6 14-26 12" fill="none" ${T} stroke-width="9"/><ellipse cx="93" cy="56" rx="41" ry="11" fill="#6b3a1f" ${T}/><rect x="70" y="44" width="20" height="17" rx="5" fill="#fff" ${T} stroke-width="3" transform="rotate(-12 80 52)"/><rect x="96" y="46" width="18" height="16" rx="5" fill="#ffd3e0" ${T} stroke-width="3" transform="rotate(14 105 54)"/>` + steam,
    potato: plate() + [[62, 108, 30, 19, -14], [118, 112, 32, 20, 10], [92, 88, 30, 19, 4], [142, 92, 24, 17, -20]].map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#f2b340" ${T} transform="rotate(${r} ${x} ${y})"/><path d="M${x - 14} ${y - 6}q10-8 24-2" fill="none" stroke="#ffe29a" stroke-width="5" stroke-linecap="round"/>`).join("") + `<path d="M60 70q30-26 74-12M76 66l-6-16M100 56l0-16M120 54l8-14" fill="none" stroke="#17855c" stroke-width="5" stroke-linecap="round"/>`,
    punch: `<path d="M44 40h112l-16 84q-4 18-40 18t-40-18Z" fill="#fff" fill-opacity=".55" ${T}/><path d="M50 66h100l-11 56q-4 14-39 14t-39-14Z" fill="#b3203a"/><circle cx="72" cy="66" r="19" fill="#ff9a3c" ${T}/><path d="M72 47v38M53 66h38M59 53l26 26M85 53 59 79" stroke="#fff3dc" stroke-width="3"/><path d="M120 22l-8 92" ${T} stroke="#8f5a2c" stroke-width="11"/>` + arils(7, 110, 96, 26, 14),
    anar: bowl("#2c6f8c", "#9d1b30") + arils(44, 100, 76, 64, 18) + `<path d="M138 60l36-42" ${T} stroke="#c9c9c9" stroke-width="9"/><path d="M52 40q10-18 28-8-4 20-28 8Z" fill="#8fae5a" ${T} stroke-width="3"/>`,
    labu: plate("#a8dcff") + [[66, 106, 32], [124, 112, 28], [102, 82, 27]].map(([x, y, r]) => `<path d="M${x - r} ${y}q0-${r} ${r}-${r}t${r} ${r}q-${r * .2} ${r * .7}-${r} ${r * .7}t-${r}-${r * .7}Z" fill="#a1154f" ${T}/><path d="M${x - r * .5} ${y - r * .35}q${r * .3}-${r * .3} ${r * .7}-${r * .25}" fill="none" stroke="#ff7bab" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${y - r}q4-18 18-20" fill="none" stroke="#17855c" stroke-width="5" stroke-linecap="round"/>`).join("") + steam,
    ash: bowl("#e0a93c", "#7a2338") + `<path d="M48 80q20-14 40 0t40 0 24-4" fill="none" stroke="#fff3dc" stroke-width="6" stroke-linecap="round"/><path d="M60 90q24-8 44 2" fill="none" stroke="#8fae5a" stroke-width="5" stroke-linecap="round"/>` + arils(9, 118, 78, 30, 9) + steam,
    jelly: plate() + `<path d="M48 116q-4-70 52-72t52 72q-52 20-104 0Z" fill="#e5304d" fill-opacity=".9" ${T}/><path d="M70 62q-14 18-12 42M130 62q14 18 12 42M100 48v76" fill="none" stroke="#9d1b30" stroke-width="3" opacity=".6"/><path d="M68 76q4-14 16-20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` + arils(6, 100, 44, 22, 8),
  };
  const dish = (k) => A.xml(`<svg class="dz" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${DRAW[k]}</svg>`);

  /* ings: [name, qty, unit] — equal name+unit are added together in the shopping list; qty 0 = to taste */
  H.kitchen = [
    { k: "cookie", f: "xmas", n: "کوکی زنجبیلی", meta: "۲ ساعت · حدود ۲۴ تا", ing: [["آرد", 350, "گرم"], ["زنجبیل پودرشده", 2, "قاشق چای‌خوری"], ["دارچین", 1, "قاشق چای‌خوری"], ["جوش شیرین", 1, "قاشق چای‌خوری"], ["کره", 115, "گرم"], ["شکر قهوه‌ای", 100, "گرم"], ["تخم‌مرغ", 1, "عدد"], ["شیره یا عسل", 100, "گرم"]],
      steps: [["آرد، ادویه‌ها و جوش شیرین رو مخلوط کن.", 0], ["کره و شکر رو بزن تا کرمی شه، بعد تخم‌مرغ و شیره رو اضافه کن.", 180], ["مواد خشک رو کم‌کم اضافه کن و خمیر رو یه ساعت بذار تو یخچال.", 3600], ["فر رو روی ۱۷۵ درجه گرم کن؛ خمیر رو باز کن و قالب بزن.", 600], ["۸ تا ۱۰ دقیقه بپز و بذار خنک شه.", 540]] },
    { k: "cocoa", f: "xmas", n: "شکلات داغ", meta: "۱۰ دقیقه · ۲ لیوان", ing: [["شیر", 500, "میلی‌لیتر"], ["شکلات تلخ", 80, "گرم"], ["پودر کاکائو", 1, "قاشق غذاخوری"], ["شکر", 1, "قاشق غذاخوری"], ["دارچین", 0.5, "قاشق چای‌خوری"], ["مارشمالو", 0, ""]],
      steps: [["شیر رو با کاکائو، شکر و دارچین روی حرارت ملایم هم بزن.", 240], ["شکلات خردشده رو اضافه کن تا کامل حل شه؛ نذار بجوشه.", 180], ["بریز تو لیوان و مارشمالو بذار روش.", 0]] },
    { k: "potato", f: "xmas", n: "سیب‌زمینی تنوری سفره", meta: "۱ ساعت · ۴ نفر", ing: [["سیب‌زمینی", 1, "کیلو"], ["روغن زیتون", 4, "قاشق غذاخوری"], ["سیر", 4, "حبه"], ["رزماری", 2, "شاخه"], ["نمک و فلفل", 0, ""]],
      steps: [["فر رو روی ۲۰۰ درجه گرم کن.", 600], ["سیب‌زمینی‌های خردشده رو ۸ دقیقه بجوشون و آبکش کن.", 480], ["قابلمه رو تکون بده تا لبه‌هاشون زبر شه.", 0], ["با روغن، سیر و رزماری ۴۰ دقیقه بپز و وسطش یه بار زیرورو کن.", 2400]] },
    { k: "punch", f: "xmas", n: "نوشیدنی گرم سیب و دارچین", meta: "۲۵ دقیقه · ۴ لیوان", ing: [["آب سیب", 1, "لیتر"], ["پرتقال", 1, "عدد"], ["چوب دارچین", 2, "عدد"], ["میخک", 5, "عدد"], ["دونه‌ی انار", 2, "قاشق غذاخوری"]],
      steps: [["آب سیب، دارچین و میخک رو تو قابلمه بریز.", 0], ["حلقه‌های پرتقال رو اضافه کن و ۲۰ دقیقه آروم گرم کن.", 1200], ["صاف کن و با دونه‌ی انار سرو کن.", 0]] },
    { k: "anar", f: "yalda", n: "انار دون‌شده با گلپر", meta: "۱۵ دقیقه · ۴ نفر", ing: [["انار", 4, "عدد"], ["گلپر", 1, "قاشق چای‌خوری"], ["نمک", 0, ""]],
      steps: [["تاج انار رو ببُر و از روی خط‌ها چند تا برش کم‌عمق بزن.", 0], ["پره‌ها رو باز کن و تو یه کاسه آب دون کن تا پوسته‌ها بیان رو.", 600], ["آبکش کن و گلپر و یه کم نمک بپاش.", 0]] },
    { k: "labu", f: "yalda", n: "لبو", meta: "۹۰ دقیقه · ۴ نفر", ing: [["چغندر", 1, "کیلو"], ["شکر", 3, "قاشق غذاخوری"], ["آب", 2, "لیوان"]],
      steps: [["چغندرها رو خوب بشور ولی پوست نکن.", 0], ["با آب، در بسته و حرارت ملایم بپز تا نرم شه.", 3600], ["پوست بگیر، خرد کن و با شکر و آب خودش ۲۰ دقیقه بجوشون تا لعاب بیفته.", 1200]] },
    { k: "ash", f: "yalda", n: "آش انار", meta: "۲ ساعت · ۶ نفر", ing: [["برنج", 150, "گرم"], ["لپه", 100, "گرم"], ["سبزی آش", 500, "گرم"], ["رب انار", 4, "قاشق غذاخوری"], ["پیاز", 2, "عدد"], ["نعناع خشک", 1, "قاشق غذاخوری"], ["دونه‌ی انار", 4, "قاشق غذاخوری"], ["شکر", 1, "قاشق غذاخوری"]],
      steps: [["لپه رو از قبل خیس کن و با پیاز داغ نیم‌پز کن.", 1800], ["برنج و آب رو اضافه کن تا نرم شه.", 2400], ["سبزی خردشده رو بریز و هم بزن.", 1800], ["رب انار و شکر رو اضافه کن تا جا بیفته.", 900], ["با نعناع داغ و دونه‌ی انار تزیین کن.", 0]] },
    { k: "jelly", f: "yalda", n: "ژله‌ی انار", meta: "۴ ساعت · ۶ نفر", ing: [["آب انار", 500, "میلی‌لیتر"], ["پودر ژلاتین", 15, "گرم"], ["شکر", 2, "قاشق غذاخوری"], ["دونه‌ی انار", 4, "قاشق غذاخوری"]],
      steps: [["ژلاتین رو تو نصف لیوان آب انار سرد خیس کن.", 300], ["بقیه‌ی آب انار رو با شکر گرم کن و ژلاتین رو توش حل کن؛ نجوشه.", 240], ["دونه‌ی انار رو ته قالب بریز و مایه رو آروم اضافه کن.", 0], ["حداقل ۴ ساعت بذار تو یخچال.", 14400]] },
  ];

  const num = (v) => { const w = Math.floor(v), q = { 0.25: "¼", 0.5: "½", 0.75: "¾" }[Math.round((v - w) * 100) / 100]; return q ? (w ? fa(w) : "") + q : fa(Math.round(v * 100) / 100).replace(".", "٫"); };
  function kitchenHTML() {
    return card(band("آشپزخونه‌ی دو تا جشن", "امشب چی <mark>بپزیم؟</mark>", "هر چندتا غذا که می‌خوای از کریسمس و یلدا انتخاب کن؛ این صفحه فهرست خریدش رو یکی می‌کنه.", ["cookie", "pomegranate", "mug"], "gingham"),
      `<div class="kit"><div class="seg kit-seg" role="group" aria-label="کدوم سفره">${[["all", "هر دو"], ["xmas", "کریسمس"], ["yalda", "یلدا"]].map(([k, n], i) => `<button type="button" data-f="${k}" aria-pressed="${!i}">${n}</button>`).join("")}</div>
      <div class="kit-grid">${H.kitchen.map((d) => `<button type="button" class="kd ${d.f}" data-d="${d.k}" aria-pressed="false">${dish(d.k)}<b>${d.n}</b><small>${d.meta}</small><em><span class="no">${d.f === "xmas" ? "کریسمس" : "یلدا"} · انتخاب کن</span><span class="yes">رفت تو سفره ✓</span></em></button>`).join("")}</div>
      <div class="kit-table"><div class="box"><h3>فهرست خرید <small id="kit-count"></small></h3><div class="seg kit-mult" role="group" aria-label="مقدار">${[[1, "عادی"], [2, "دو برابر"], [3, "سه برابر"]].map(([m, n], i) => `<button type="button" data-m="${m}" aria-pressed="${!i}">${n}</button>`).join("")}</div><ul class="checks" id="kit-list"></ul></div>
      <div class="box"><h3>سفره‌ی تو</h3><div id="kit-menu"></div></div></div>
      <div class="box deco"><h3>کوکی‌ت رو تزیین کن</h3><canvas id="cookie" width="360" height="360" aria-label="بوم تزیین کوکی"></canvas><div class="inks">${["#ffffff", "#d62c36", "#2f8f4e", "#ffd23f", "#6fc3ff"].map((c, i) => `<button type="button" data-ink="${c}" style="--c:${c}" class="${i ? "" : "on"}" aria-label="${["سفید", "قرمز", "سبز", "زرد", "آبی"][i]}"></button>`).join("")}<button type="button" class="pill" id="sprinkle">اسمارتیز بپاش</button><button type="button" class="pill" id="wipe">پاک کن</button></div><p class="kit-tip">کوکی‌ت کج شد؟ به قول رشتی‌ها «تی سر فی‌دا»؛ یعنی فدای سرت. هنوز از نوامبر یادمونه!</p></div></div>`);
  }

  function cookMode(d) {
    let i = 0, left = 0, iv;
    const m = H.modal(`<div class="sheet cook"><p class="d-kicker" id="ck-n"></p><h2 id="ck-t"></h2><div class="timer" id="ck-timer"><b id="ck-read" dir="ltr"></b><button type="button" class="pill" id="ck-go">شروع تایمر</button></div><div class="d-nav"><button type="button" class="pill" id="ck-prev">قبلی</button><button type="button" class="btn gold" id="ck-next">بعدی</button></div></div>`, "", () => clearInterval(iv));
    const q = (s) => m.querySelector(s), fmt = (s) => fa(String(s / 60 | 0).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"));
    const show = () => { clearInterval(iv); const [t, sec] = d.steps[i]; left = sec; q("#ck-n").textContent = `${d.n} · مرحله‌ی ${fa(i + 1)} از ${fa(d.steps.length)}`; q("#ck-t").textContent = t; q("#ck-timer").hidden = !sec; q("#ck-read").textContent = fmt(sec); q("#ck-go").textContent = "شروع تایمر"; q("#ck-prev").disabled = !i; q("#ck-next").textContent = i === d.steps.length - 1 ? "تموم شد" : "بعدی"; };
    q("#ck-go").onclick = () => { clearInterval(iv); q("#ck-go").textContent = "از اول"; left = d.steps[i][1]; iv = setInterval(() => { left--; q("#ck-read").textContent = fmt(Math.max(0, left)); if (left <= 0) { clearInterval(iv); H.audio.sfx("jingle"); H.toast("تایمر تموم شد!"); } }, 1000); };
    q("#ck-prev").onclick = () => { i--; show(); }; q("#ck-next").onclick = () => { if (i === d.steps.length - 1) return H.closeModal(); i++; show(); };
    if (navigator.wakeLock) navigator.wakeLock.request("screen").catch(() => {});
    show();
  }

  function kitchenInit(el) {
    const q = (s) => el.querySelector(s); let pick = new Set(S.get("menu", ["cookie", "anar"])), mult = 1; const have = new Set(S.get("have", []));
    function paint() {
      el.querySelectorAll(".kd").forEach((b) => b.setAttribute("aria-pressed", pick.has(b.dataset.d)));
      const chosen = H.kitchen.filter((d) => pick.has(d.k)), sum = new Map();
      chosen.forEach((d) => d.ing.forEach(([n, v, u]) => { const key = n + "|" + u, o = sum.get(key) || { n, u, v: 0, from: [] }; o.v += v; o.from.push(d.n); sum.set(key, o); }));
      q("#kit-count").textContent = chosen.length ? `${fa(chosen.length)} غذا · ${fa(sum.size)} قلم` : "";
      q("#kit-list").innerHTML = [...sum].map(([key, o]) => `<li><label><input type="checkbox" data-k="${key}" ${have.has(key) ? "checked" : ""}><span>${o.v ? `<b>${num(o.v * mult)}</b> ${o.u} ` : ""}${o.n}${o.v ? "" : " (به اندازه‌ی دلخواه)"}${o.from.length > 1 ? `<i>برای ${fa(o.from.length)} غذا</i>` : ""}</span></label></li>`).join("") || "<li>هنوز غذایی انتخاب نکردی.</li>";
      q("#kit-menu").innerHTML = chosen.map((d) => `<details class="kit-dish"><summary>${dish(d.k)}<span><b>${d.n}</b><small>${fa(d.steps.length)} مرحله</small></span></summary><ol>${d.steps.map((s) => `<li>${s[0]}</li>`).join("")}</ol><button type="button" class="btn gold small" data-cook="${d.k}">حالت آشپزی</button></details>`).join("") || "<p>از بالا یه غذا بردار تا دستورش اینجا بیاد.</p>";
    }
    el.addEventListener("click", (e) => {
      const d = e.target.closest(".kd"); if (d) { const k = d.dataset.d; pick.has(k) ? pick.delete(k) : pick.add(k); S.set("menu", [...pick]); H.audio.sfx(pick.has(k) ? "good" : "tap"); return paint(); }
      const f = e.target.closest("[data-f]"); if (f) { el.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === f)); el.querySelectorAll(".kd").forEach((x) => (x.hidden = f.dataset.f !== "all" && !x.classList.contains(f.dataset.f))); return; }
      const m = e.target.closest("[data-m]"); if (m) { mult = +m.dataset.m; el.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === m)); return paint(); }
      const c = e.target.closest("[data-cook]"); if (c) cookMode(H.kitchen.find((x) => x.k === c.dataset.cook));
    });
    q("#kit-list").onchange = (e) => { const k = e.target.dataset.k; e.target.checked ? have.add(k) : have.delete(k); S.set("have", [...have]); H.audio.sfx("tap"); };
    paint();
    /* decorate a cookie */
    const c = q("#cookie"), x = c.getContext("2d"); let ink = "#ffffff", drawing = false, last;
    function base() {
      x.clearRect(0, 0, 360, 360); x.fillStyle = "#b9722f"; x.strokeStyle = "#8c521f"; x.lineWidth = 6; x.lineJoin = "round"; x.lineCap = "round";
      const p = new Path2D("M180 30c40 0 62 30 62 62 0 14-4 26-12 36l70 6c30 2 34 50 2 56l-64 10 36 78c14 32-30 60-52 32l-42-60-42 60c-22 28-66 0-52-32l36-78-64-10c-32-6-28-54 2-56l70-6c-8-10-12-22-12-36 0-32 22-62 62-62z");
      x.fill(p); x.stroke(p);
    }
    base();
    const pos = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 360 / r.height]; };
    const dot = (p) => { x.globalCompositeOperation = "source-atop"; x.fillStyle = ink; x.beginPath(); x.arc(p[0], p[1], 4.5, 0, 7); x.fill(); x.globalCompositeOperation = "source-over"; };
    c.onpointerdown = (e) => { drawing = true; last = pos(e); c.setPointerCapture(e.pointerId); dot(last); };
    c.onpointermove = (e) => { if (!drawing) return; const p = pos(e); x.globalCompositeOperation = "source-atop"; x.strokeStyle = ink; x.lineWidth = 9; x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); x.globalCompositeOperation = "source-over"; last = p; };
    c.onpointerup = c.onpointercancel = () => (drawing = false);
    q(".deco .inks").onclick = (e) => { const b = e.target.closest("[data-ink]"); if (!b) return; ink = b.dataset.ink; el.querySelectorAll(".deco [data-ink]").forEach((k) => k.classList.toggle("on", k === b)); };
    q("#sprinkle").onclick = () => { x.globalCompositeOperation = "source-atop"; for (let i = 0; i < 40; i++) { x.fillStyle = ["#d6264f", "#2f8f4e", "#ffd23f", "#6fc3ff", "#fff"][i % 5]; x.beginPath(); x.arc(70 + Math.random() * 220, 40 + Math.random() * 290, 4 + Math.random() * 4, 0, 7); x.fill(); } x.globalCompositeOperation = "source-over"; H.audio.sfx("good"); };
    q("#wipe").onclick = base;
  }

  /* ---------- ten odd facts ---------- */
  H.facts = [
    ["xmas", "ژاپن", "شام کریسمسِ خیلی‌ها مرغ سوخاریِ KFC‌ـه.", "از یه کمپین تبلیغاتی دهه‌ی ۱۹۷۰ شروع شد و حالا بعضی‌ها از هفته‌ها قبل سفارش می‌دن.", "gift", "#c1213a"],
    ["xmas", "ایسلند", "یه گربه‌ی غول‌پیکر دنبال کساییه که لباس نو ندارن!", "تو افسانه‌ها «گربه‌ی یول» سراغ کسی می‌ره که قبل از کریسمس حتی یه تکه لباس نو نگرفته.", "mitten", "#2f4590"],
    ["xmas", "سوئد", "یه بز کاهیِ عظیم که بارها آتیشش زدن.", "از ۱۹۶۶ تو شهر یِوْله برپاش می‌کنن و «امسال سالم می‌مونه؟» خودش یه ماجرای سالانه‌ست.", "fire", "#c26a2c"],
    ["xmas", "اسپانیا (کاتالونیا)", "یه کنده‌ی خندون رو می‌زنن تا شیرینی پس بده.", "اسمش «کاگا تیو»ـه؛ چند روز بهش غذا می‌دن و شب کریسمس بچه‌ها آواز می‌خونن و با چوب بهش می‌زنن.", "nuts", "#8a5a2c"],
    ["xmas", "اوکراین", "تار عنکبوت رو درخت، شگون داره.", "قصه می‌گه یه عنکبوت درخت یه خانواده‌ی تنگ‌دست رو تنید و صبح تارها برق نقره‌ای زدن.", "tree", "#0f7f8a"],
    ["xmas", "نروژ", "شب کریسمس بعضی‌ها جاروها رو قایم می‌کردن.", "باور قدیمی این بود که جادوگرها اون شب دنبال جارو برای سواری می‌گردن.", "moon", "#4b2873"],
    ["xmas", "فضا", "«جینگل بلز» اولین آهنگی بود که تو فضا ساز زدنش.", "دسمبر ۱۹۶۵ فضانوردهای جمینای ۶ با سازدهنی و زنگوله اجراش کردن.", "bell", "#1d2a66"],
    ["yalda", "یلدا", "اسمش فارسی نیست!", "«یلدا» واژه‌ای سریانیه به معنی زایش. اسم ایرانیِ آشناترش «شب چله»ست.", "pencil", "#8f1226"],
    ["yalda", "یلدا", "بلندترین شب، فقط چند ثانیه از شب قبلش بلندتره.", "نزدیک انقلاب زمستانی طول شب‌ها خیلی کم تغییر می‌کنه؛ فرقش با شب‌های بغل‌دستی حس‌کردنی نیست.", "candle", "#17855c"],
    ["yalda", "یلدا", "هندونه‌ی شب چله، بیمه‌ی تابستون!", "تو باور عامیانه، هر کی شب چله هندونه بخوره تابستون کمتر از گرما و تشنگی اذیت می‌شه.", "watermelon", "#a8325e"],
  ];
  const factsHTML = () => card(band("باورت می‌شه؟", "۱۰ فکت <mark>عجیب</mark> کریسمس و یلدا", "هر کارت رو برگردون تا ماجراش رو بخونی. بعد بگو کدومش از همه عجیب‌تر بود.", ["snowflake", "star", "moon"], "night"),
    `<p class="fx-count" id="fx-count" aria-live="polite"></p><ol class="facts">${H.facts.map(([f, where, head, more, ic, c], i) => `<li><button type="button" class="fact" data-i="${i}" aria-pressed="false" style="--c:${c}"><span class="fx-front"><span class="fx-n">${fa(i + 1)}</span><span class="fx-art">${I(ic)}</span><small>${where}</small><b>${head}</b><em>برگردون ↺</em></span><span class="fx-back" aria-hidden="true"><small>${where}</small><span>${more}</span></span></button></li>`).join("")}</ol><div class="fx-vote" id="fx-vote" hidden><b>همه رو دیدی!</b> <span>عجیب‌ترینش برای تو؟ روی ستاره‌ی همون کارت بزن.</span></div>`);
  function factsInit(el) {
    const seen = new Set();
    const count = () => (el.querySelector("#fx-count").textContent = `${fa(seen.size)} از ${fa(10)} کارت رو برگردوندی`);
    el.querySelector(".facts").onclick = (e) => { const b = e.target.closest(".fact"); if (!b) return; const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); b.querySelector(".fx-back").setAttribute("aria-hidden", !on); b.querySelector(".fx-front").setAttribute("aria-hidden", on); H.audio.sfx("page"); const fresh = !seen.has(b.dataset.i); seen.add(b.dataset.i); count(); if (fresh && seen.size === 10) { H.confetti(b); H.audio.sfx("jingle"); } };
    count();
  }

  /* ---------- Santa & Naneh Sarma ---------- */
  const SANTA = ["ریشه‌اش نیکولاسِ قدیسه؛ اسقفی تو قرن چهارم (ترکیه‌ی امروزی) که به بخشندگیِ پنهانی معروف بود.", "اسم «سانتا کلاز» از «سینترکلاس» هلندی میاد.", "سورتمه و هشت گوزن با شعر معروف سال ۱۸۲۳ «دیداری از سنت نیکولاس» جا افتاد.", "نقاشی‌های هَدِن ساندبلوم برای تبلیغ کوکاکولا از ۱۹۳۱ تصویرِ تپل و قرمزپوشش رو همه‌گیر کرد.", "رودولفِ دماغ‌قرمز سال ۱۹۳۹ تو یه کتابچه‌ی تبلیغاتی به دنیا اومد.", "کانادا برای نامه‌هاش کد پستی داره: H0H 0H0."];
  const NANEH = ["ننه سرما هر سال خونه رو آب‌وجارو می‌کنه و چشم‌به‌راه عمو نوروز می‌شینه.", "سماور رو روشن می‌کنه، قالیچه پهن می‌کنه و بهترین لباسش رو می‌پوشه.", "ولی از خستگی خوابش می‌بره…", "عمو نوروز می‌رسه، دلش نمیاد بیدارش کنه؛ یه گل کنارش می‌ذاره و می‌ره.", "ننه سرما که بیدار می‌شه بهار اومده؛ باید تا زمستون بعد صبر کنه.", "می‌گن وقتی لحافش رو می‌تکونه، برف می‌باره."];
  const REPLY = ["هو هو هو! نامه‌ات رسید. آرزوت رو گذاشتم بالای فهرست؛ تو هم امسال با خودت مهربون باش.", "خوندمش و لبخند زدم. بعضی کادوها بسته‌بندی ندارن؛ یکیش تماس با همون کسیه که دلتنگشی.", "گوزن‌ها هم شنیدن! قبل از خواب یه لیوان شیر یا چای بذار؛ خستگیِ راه زیاده."];
  const elder = (who, name, sub, lines, btn) => `<article class="elder e-${who}"><div class="el-stage"><span class="el-fx" aria-hidden="true"></span><button type="button" class="el-char" data-tell="${who}" aria-label="${name}؛ بزن تا تعریف کنه">${H.chars[who]()}</button></div><h3>${name}</h3><small>${sub}</small><div class="el-say" aria-live="polite"><p id="say-${who}">${lines[0]}</p></div><div class="el-ctrl"><span id="n-${who}">${fa(1)} از ${fa(lines.length)}</span><button type="button" class="btn gold small" data-tell="${who}">بعدی‌اش رو بگو</button><button type="button" class="pill" data-act="${who}">${btn}</button></div></article>`;
  const santaHTML = () => card(band("دو مهمون زمستون", "بابانوئل و <mark>ننه سرما</mark>", "یکی با سورتمه میاد، یکی با لحافش برف می‌باره. روی هر کدوم بزن تا قصه‌اش رو بگه.", ["gift", "snowflake", "pomegranate"], "wine"),
    `<div class="elders">${elder("santa", "بابانوئل", "مهمونِ شب کریسمس", SANTA, "زنگ سورتمه")}${elder("naneh", "ننه سرما", "مهمونِ شب‌های چله", NANEH, "لحاف رو بتکون")}</div>
    <div class="letter" id="letter"><div class="lt-paper"><h3>یه نامه برای قطب (یا برای ننه سرما)</h3><label>آرزوی زمستونی‌ات<textarea id="lt-text" rows="3" maxlength="240" placeholder="امسال دلم می‌خواد…"></textarea></label><div class="cover-btns"><button type="button" class="btn gold" id="lt-send">بفرست</button></div><p class="lt-note">نامه‌ات جایی ارسال نمی‌شه؛ فقط روی دستگاه خودت می‌مونه.</p></div><div class="lt-fly" aria-hidden="true">${I("mail")}</div><p class="lt-reply" id="lt-reply" aria-live="polite" hidden></p></div>`);
  function santaInit(el) {
    const at = { santa: 0, naneh: 0 }, L = { santa: SANTA, naneh: NANEH };
    const burst = (who, icons) => { const fx = el.querySelector(`.e-${who} .el-fx`); for (let i = 0; i < 16; i++) { const s = document.createElement("i"); s.innerHTML = I(icons[i % icons.length]); s.style.cssText = `left:${(i * 37) % 92}%;--d:${(i % 8) * .09}s;--s:${14 + (i % 4) * 6}px`; fx.appendChild(s); setTimeout(() => s.remove(), 2600); } };
    el.addEventListener("click", (e) => {
      const t = e.target.closest("[data-tell]"); if (t) { const w = t.dataset.tell; at[w] = (at[w] + 1) % L[w].length; const p = el.querySelector("#say-" + w); p.textContent = L[w][at[w]]; p.animate([{ opacity: 0, translate: "0 8px" }, { opacity: 1, translate: "0 0" }], { duration: 320 }); el.querySelector("#n-" + w).textContent = `${fa(at[w] + 1)} از ${fa(L[w].length)}`; const c = el.querySelector(`.e-${w} .el-char`); c.classList.remove("hop"); void c.offsetWidth; c.classList.add("hop"); return H.audio.sfx("tap"); }
      const a = e.target.closest("[data-act]"); if (a) { const w = a.dataset.act; burst(w, w === "santa" ? ["gift", "bell", "star"] : ["snowflake"]); return H.audio.sfx(w === "santa" ? "jingle" : "good"); }
      if (e.target.closest("#lt-send")) { const box = el.querySelector("#letter"), ta = el.querySelector("#lt-text"); if (!ta.value.trim()) { ta.focus(); return H.toast("اول یه آرزو بنویس."); } S.set("letter", ta.value); box.classList.remove("sent"); void box.offsetWidth; box.classList.add("sent"); H.audio.sfx("jingle"); const r = el.querySelector("#lt-reply"); r.hidden = true; setTimeout(() => { r.textContent = REPLY[ta.value.length % REPLY.length]; r.hidden = false; }, 1200); }
    });
    el.querySelector("#lt-text").value = S.get("letter", "");
  }

  /* ---------- register and order the pages ---------- */
  const by = Object.fromEntries(H.sections.map((s) => [s.id, s]));
  by.santa = { id: "santa", name: "بابانوئل و ننه سرما", icon: "gift", color: "#c1213a", html: santaHTML, init: santaInit };
  by.facts = { id: "facts", name: "۱۰ فکت عجیب", icon: "trophy", color: "#4b2873", html: factsHTML, init: factsInit };
  by.recipe = { id: "recipe", name: "آشپزخونه", icon: "cookie", color: "#c26a2c", html: kitchenHTML, init: kitchenInit };
  H.sections = ["welcome", "cozy", "santa", "events", "advent", "mytree", "music", "facts", "recipe", "quiz", "spot", "table", "fal", "story", "watch", "library", "mission", "dossier", "survey", "postcard", "shelf"].map((id) => by[id]);
})();
