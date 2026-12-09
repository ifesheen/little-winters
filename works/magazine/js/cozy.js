/* Warm "window corner" illustrations: dusk city, knit blanket, mug, books, bottle, note */
window.H = window.H || {};
H.cozy = (function () {
  const L = "#4a281e", K = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const steam = (x, y) => `<g class="cz-steam" fill="none" stroke="#fff8f0" stroke-linecap="round">${[[0, 0, 9], [-34, 8, 6], [34, 4, 6]].map(([dx, dy, w], i) => `<path style="--i:${i}" stroke-width="${w}" d="M${x + dx} ${y + dy}c-26-24 22-40 0-66s14-36 2-56"/>`).join("")}</g>`;
  function mug(withSteam = true) {
    const win = (x, y) => `<path d="M${x} ${y + 62}V${y + 20}a20 20 0 0 1 40 0v42Z" fill="#f6cf72" stroke="#f9e7bd" stroke-width="4"/><path d="M${x + 20} ${y + 2}v60M${x} ${y + 24}h40M${x} ${y + 43}h40" stroke="#8a3a22" stroke-width="2.500"/>`;
    return `<path d="M470 452c-84-14-86 96 22 92" fill="none" stroke="${L}" stroke-width="30" stroke-linecap="round"/><path d="M470 452c-84-14-86 96 22 92" fill="none" stroke="#b9382f" stroke-width="22" stroke-linecap="round"/>
    <path d="M468 420h226l-12 162q-4 30-101 30t-101-30Z" fill="#b9382f" ${K}/><path d="M474 440q108 28 214 0" fill="none" stroke="#2f5244" stroke-width="14"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${490 + i * 23}" cy="${447 + Math.sin(i / 2.6) * 8}" r="3.500" fill="#f6cf72"/>`).join("")}
    ${win(492, 482)}<path d="M612 478l34 46h-14l28 38h-20l24 34h-104l24-34h-20l28-38h-14Z" fill="#2f5244" ${K} stroke-width="2"/><path d="${H.art.starPath(612, 474, 15)}" fill="#f6cf72" ${K} stroke-width="2"/>${[[598, 516], [626, 536], [590, 552], [640, 576], [612, 584], [576, 584]].map(([x, y], i) => `<circle class="bulb" style="--d:${i * .35}s" cx="${x}" cy="${y}" r="5" fill="${["#f6cf72", "#fff1c9"][i % 2]}"/>`).join("")}<path d="M664 500h18v30h-20ZM662 540h18l-2 24h-17Z" fill="#f6cf72" stroke="#f9e7bd" stroke-width="3"/>
    <ellipse cx="581" cy="420" rx="113" ry="30" fill="#efdcc0" ${K}/><ellipse cx="581" cy="422" rx="100" ry="23" fill="#b9783f"/><g class="latte" fill="none" stroke="#f6e3c2" stroke-linecap="round"><path d="M540 424c14-18 70-18 82-2 8 14-34 18-46 8-8-8 8-14 22-10" stroke-width="7"/><path d="M522 420c18-24 100-26 120 0" stroke-width="3"/></g>${withSteam ? steam(581, 392) : ""}`;
  }
  const books = () => `<g ${K}><path d="M24 548h268v66H24Z" fill="#8a4a2c"/><path d="M36 558h262v46H36Z" fill="#f1dcb4"/><path d="M44 570h250M44 584h250" stroke="#c9a878" stroke-width="2"/><path d="M30 478h242v62H30Z" fill="#41604c"/><path d="M40 524h238v16H40Z" fill="#f1dcb4"/><path d="M30 478l52-26h236l-46 26Z" fill="#557a5e"/><path d="M104 466l24-10h96l-20 10Z" fill="#f1dcb4"/><path d="M120 548v82l16-16 16 16v-82" fill="#b9382f"/></g>`;
  const bottle = () => `<g ${K}><path d="M1066 420h50v34q36 18 36 52v106h-122V506q0-34 36-52Z" fill="#9a6a34" fill-opacity=".85"/><path d="M1042 500h98v66h-98Z" fill="#3b2318"/><path d="M1062 392h58v32h-58Z" fill="#c78a3f"/><path d="M1048 480q-6 50 2 118" stroke="#f4cf8a" stroke-width="7" fill="none"/></g>`;
  const poinsettia = (x, y) => `<g transform="translate(${x} ${y})" ${K}>${[0, 60, 120, 180, 240, 300].map((a, i) => `<path transform="rotate(${a})" d="M0 0Q22-20 70-6 34 18 0 0Z" fill="${i % 2 ? "#b9382f" : "#9c2a28"}"/>`).join("")}<circle r="9" fill="#f6cf72"/></g>`;
  function knit() {
    return `<defs><pattern id="knit" width="22" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><rect width="22" height="18" fill="#d9b887"/><path d="M1 1q10 3 10 15-9-3-10-15ZM21 1q-10 3-10 15 9-3 10-15Z" fill="#efd9ae" stroke="#a87c50" stroke-width="1.400"/></pattern></defs>
    <path d="M262 612Q300 540 392 548Q470 520 590 590Q690 612 760 548Q860 486 962 540Q1060 560 1040 650H250Z" fill="url(#knit)" ${K}/><path d="M392 548q60 40 52 102M760 548q-30 56 20 102M900 520q40 50 8 130" stroke="#a87c50" stroke-width="5" fill="none" opacity=".7"/>`;
  }
  function view() {
    const r = rnd(97); let s = `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9aea6"/><stop offset=".45" stop-color="#f6cdb4"/><stop offset=".62" stop-color="#f3dcc9"/></linearGradient></defs><rect class="sky" x="230" width="780" height="450" fill="url(#dusk)"/><circle class="cz-sun" cx="836" cy="120" r="30" fill="#fbe7c4"/>`;
    for (let i = 0; i < 34; i++) { const x = 250 + i * 23, h = 18 + r() * (i > 8 && i < 24 ? 58 : 22); s += `<rect x="${x}" y="${(222 - h).toFixed(0)}" width="19" height="${h.toFixed(0)}" fill="#b8979f"/>`; }
    s += `<path d="M230 218h780v40H230Z" fill="#c6b0b4"/><path d="M230 250Q560 242 760 300T1010 372V450H230Z" fill="#93abb4"/><path d="M230 258q330 6 560 92t220 100H230Z" fill="#efe3dc"/><path d="M300 292q220 30 420 122" stroke="#e7c9a6" stroke-width="9" fill="none"/>`;
    for (let i = 0; i < 9; i++) { const x = 330 + i * 52, y = 292 + i * i * 1.600; s += `<path d="M${x} ${y}v-24h7" stroke="${L}" stroke-width="2" fill="none"/><circle class="cz-lamp" cx="${x + 9}" cy="${y - 23}" r="3" fill="#ffd77a"/>`; }
    const block = (x, y, w, h, c, cols) => { let b = `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${c}" ${K}/><path d="M${x - 8} ${y - 10}h${w + 16}v12h${-w - 16}Z" fill="#f3ebe4" ${K}/>`; for (let i = 0; i < cols; i++) for (let j = 0; j < Math.floor((h - 20) / 46); j++) { const lit = r() > .35; b += `<rect class="${lit ? "cz-win" : "cz-dim"}" style="--d:${(r() * 6).toFixed(1)}s" x="${(x + 14 + i * (w - 28) / cols).toFixed(0)}" y="${y + 16 + j * 46}" width="${((w - 28) / cols - 9).toFixed(0)}" height="28" fill="${lit ? "#f8d27c" : "#8f97ad"}" stroke="${L}" stroke-width="2"/>`; } return b; };
    s += block(262, 196, 132, 254, "#a9a3c0", 3) + block(842, 128, 148, 322, "#d9b7a0", 3) + block(812, 250, 40, 200, "#c59d8c", 1);
    s += [[455, 430, 148], [505, 440, 96], [760, 436, 190], [812, 450, 92]].map(([x, y, h]) => H.art.pine(x, y, h)).join("");
    s += `<g stroke="#6f5148" stroke-width="4" fill="none" stroke-linecap="round"><path d="M410 440v-86m0 30-24-30m24 12 22-28m-22 56 30-26M716 438v-70m0 20-20-24m20 8 18-22"/></g><g class="cz-birds" stroke="#6f5148" stroke-width="2" fill="none"><path d="M300 70q6-6 12 0 6-6 12 0M336 88q5-5 10 0 5-5 10 0M322 54q4-4 8 0 4-4 8 0"/></g><g class="cz-snow">${H.art.snowDots(70, 780, 450, 55, 1.800).replace(/cx="([\d.]+)"/g, (m, v) => `cx="${(+v + 230).toFixed(1)}"`)}</g><rect class="cz-night" x="230" width="780" height="450" fill="#141a3c" opacity="0"/>`;
    return s;
  }
  function gramophone() {
    const curtain = (flip) => `<g transform="${flip ? "translate(1200 0) scale(-1 1)" : ""}"><path d="M0 0h250Q238 150 150 262Q106 322 56 350Q112 430 92 560H0Z" fill="#e63946" ${K}/><path d="M60 0q30 180-30 300M128 0q16 150-66 296M196 0q-8 110-90 214" stroke="#8f1226" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M0 318q52 4 70 40" stroke="#ffc53d" stroke-width="16" fill="none" stroke-linecap="round"/></g>`;
    const flakes = (n, seed, cls) => { const r = rnd(seed); return `<g class="gm-flakes ${cls}">${Array.from({ length: n }, () => { const x = 210 + r() * 780, y = r() * 450 + 30, q = 2 + r() * 3.5; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${q.toFixed(1)}"/><circle cx="${x.toFixed(0)}" cy="${(y - 450).toFixed(0)}" r="${q.toFixed(1)}"/>`; }).join("")}</g>`; };
    return H.art.xml(`<svg class="gm-scene" viewBox="0 0 1200 760" xmlns="http://www.w3.org/2000/svg" aria-label="گرامافون کنار پنجره‌ی برفی">
    <rect width="1200" height="760" fill="#1d2a66"/>${Array.from({ length: 60 }, (_, i) => `<path d="${H.art.starPath((i % 12) * 105 + 40 + (Math.floor(i / 12) % 2) * 50, Math.floor(i / 12) * 120 + 60, 7, 2.5, 4)}" fill="#ffffff22"/>`).join("")}
    <clipPath id="gmclip"><path d="M210 30h780v450H210Z"/></clipPath><g clip-path="url(#gmclip)"><g transform="translate(-20 30)">${view().replace(/id="dusk"/, 'id="gmdusk"').replace(/url\(#dusk\)/, "url(#gmdusk)")}</g><g fill="#fff">${flakes(46, 19, "far")}${flakes(30, 83, "near")}</g></g>
    <path d="M210 30h780v450H210ZM470 30v450M730 30v450M210 255h780" fill="none" stroke="#16110f" stroke-width="28"/><path d="M210 30h780v450H210ZM470 30v450M730 30v450M210 255h780" fill="none" stroke="#fff3dc" stroke-width="16"/>
    <path d="M180 482h840v34H180Z" fill="#ffc53d" ${K}/>${curtain(false)}${curtain(true)}
    <path d="M0 590h1200v170H0Z" fill="#8f5a2c" ${K}/><path d="M0 590h1200v26H0Z" fill="#b9783f" ${K}/><path d="M0 668h1200M0 716h1200" stroke="#6d3f1b" stroke-width="5"/>
    <g class="gm-player">
      <path d="M362 576h400l-16 132H378Z" fill="#e63946" ${K} stroke-width="5"/><path d="M346 548h432v34H346Z" fill="#ffc53d" ${K} stroke-width="5"/><path d="M386 708h44v22h-44ZM694 708h44v22h-44Z" fill="#16110f"/>
      <rect x="420" y="612" width="284" height="70" rx="12" fill="#fff3dc" ${K}/><text class="gm-label" x="562" y="657" text-anchor="middle" font-family="Vazirmatn" font-weight="900" font-size="28" fill="#16110f">یه صفحه انتخاب کن</text>
      <circle cx="398" cy="646" r="14" fill="#ffc53d" ${K}/><circle cx="726" cy="646" r="14" fill="#ffc53d" ${K}/>
      <ellipse cx="548" cy="548" rx="196" ry="46" fill="#16110f"/><ellipse class="gm-groove" cx="548" cy="545" rx="164" ry="37" fill="none" stroke="#4b4553" stroke-width="3"/><ellipse class="gm-groove two" cx="548" cy="545" rx="124" ry="27" fill="none" stroke="#6b6376" stroke-width="3"/><ellipse class="gm-disc" cx="548" cy="545" rx="70" ry="16" fill="#3b62e0" stroke="#fff" stroke-width="3"/><ellipse cx="548" cy="545" rx="9" ry="3" fill="#fff"/>
      <g class="gm-arm"><path d="M752 540V470l-60 14-52 50" fill="none" stroke="#16110f" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M752 540V470l-60 14-52 50" fill="none" stroke="#e9e4da" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M622 524l30 8-8 22-30-8Z" fill="#ffc53d" ${K}/></g><circle cx="752" cy="546" r="22" fill="#ffc53d" ${K}/>
      <g class="gm-horn"><path d="M370 548q-40-120-6-170" fill="none" stroke="#16110f" stroke-width="34" stroke-linecap="round"/><path d="M370 548q-40-120-6-170" fill="none" stroke="#ffc53d" stroke-width="22" stroke-linecap="round"/><path d="M384 396Q300 360 258 224q86-52 190-16Q460 330 384 396Z" fill="#ffc53d" ${K} stroke-width="5"/><path d="M350 372q-44-48-56-130M384 362q-16-56-4-142M416 340q14-54 14-122" stroke="#e08a1e" stroke-width="7" fill="none"/><ellipse cx="350" cy="206" rx="108" ry="42" transform="rotate(12 350 206)" fill="#fff1c2" ${K} stroke-width="5"/><ellipse cx="352" cy="209" rx="72" ry="24" transform="rotate(12 352 209)" fill="#8f5a2c" ${K}/></g>
      <g class="gm-notes" font-size="46" fill="#ffc53d" stroke="#16110f" stroke-width="1.500">${["♪", "♫", "♪", "♬"].map((n, i) => `<text style="--i:${i}" x="${300 + i * 34}" y="${190 - (i % 2) * 26}">${n}</text>`).join("")}</g>
    </g>
    <g class="gm-item gm-mug" data-sip tabindex="0" role="button" aria-label="یه قلپ قهوه بنوش"><g class="gm-in"><svg x="800" y="420" width="260" height="262" viewBox="380 250 340 380" overflow="visible">${mug(true)}</svg></g></g>
    <svg x="48" y="590" width="270" height="164" viewBox="10 440 330 200">${books()}</svg>
    </svg>`);
  }
  const item = (id, label, body) => `<g class="cz-item cz-${id}" data-cz="${id}" tabindex="0" role="button" aria-label="${label}"><g class="cz-in">${body}</g></g>`;
  function scene() {
    return H.art.xml(`<svg class="cz-scene" viewBox="0 0 1200 650" xmlns="http://www.w3.org/2000/svg" aria-label="کنج دنج کنار پنجره">
    <rect width="1200" height="650" fill="#6a3a2b"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 100 + 30} 0v650" stroke="#5c3024" stroke-width="6" opacity=".6"/>`).join("")}
    ${item("window", "پنجره؛ غروب و شب", `<clipPath id="czclip"><path d="M230 0h780v450H230Z"/></clipPath><g clip-path="url(#czclip)">${view()}</g><path d="M230 0h780v450H230ZM486 0v450M752 0v450M230 232h780" fill="none" stroke="${L}" stroke-width="26"/><path d="M230 0h780v450H230ZM486 0v450M752 0v450M230 232h780" fill="none" stroke="#7a4233" stroke-width="18"/>`)}
    <path d="M190 446h860v44H190Z" fill="#8a4c38" ${K}/><path d="M0 486h1200v164H0Z" fill="#74402f" ${K}/><path d="M0 540h1200M0 600h1200" stroke="#5c3024" stroke-width="4"/>
    ${item("curtain", "پرده؛ باز و بسته", `<path d="M0 0h272Q258 110 172 214Q112 292 40 330Q96 420 70 470H0Z" fill="#e8c89a" ${K}/><path d="M60 0q30 150-34 262M130 0q20 140-80 288M204 0q-6 90-92 192" stroke="#c9a06e" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M14 306q40 6 52 34" stroke="#9c2a28" stroke-width="13" fill="none"/>`)}
    ${knit()}
    ${item("books", "کتاب‌ها؛ یه جمله بخون", books())}
    ${item("mug", "ماگ قهوه؛ یه قلپ بنوش", mug(true))}
    ${item("bottle", "شیشه‌ی دارچین", bottle())}${poinsettia(1150, 604)}
    ${item("note", "یادداشت آویزون", `<path d="M1100 0v70" stroke="#c9a06e" stroke-width="4"/><path d="M1032 92l68-30 68 30v142h-136Z" fill="#f6e5bd" ${K}/><path d="M1100 66c-40-34-62 10 0 12 62-2 40-46 0-12ZM1100 76l-22 34M1100 76l22 34" fill="none" stroke="#a8763c" stroke-width="6" stroke-linecap="round"/><g font-family="Vazirmatn" font-weight="700" text-anchor="middle" fill="${L}"><text x="1100" y="150" font-size="22">آروم باش</text><text x="1100" y="200" font-size="19">دنج بمون</text></g>`)}
    <path d="M150 0q220 90 420 24t470 40" fill="none" stroke="#35574d" stroke-width="3"/>${Array.from({ length: 22 }, (_, i) => { const t = i / 21, x = 150 + t * 890, y = t < .47 ? 4 + Math.sin(t / .47 * Math.PI) * 50 + t * 20 : 24 + Math.sin((t - .47) / .53 * Math.PI) * 34 + (t - .47) * 70; return `<ellipse class="bulb" style="--d:${(i % 6) * .4}s" cx="${x.toFixed(0)}" cy="${(y + 9).toFixed(0)}" rx="5" ry="8" fill="#ffe29a"/>`; }).join("")}
    </svg>`);
  }
  /* small pieces to scatter around the site */
  const piece = (name, cls = "") => { const P = { mug: ["380 250 340 380", mug(true)], books: ["10 440 330 200", books()], bottle: ["1010 380 170 244", bottle()], flower: ["-80 -80 160 160", poinsettia(0, 0)], still: ["0 250 740 400", books() + mug(true)] }; const [vb, body] = P[name]; return H.art.xml(`<svg class="cz-piece cz-p-${name} ${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`); };
  const LINES = ["«زمستون بهونه‌ی خوبیه برای آروم‌تر بودن.»", "«لازم نیست امشب همه‌چی رو حل کنی.»", "«یه لیوان گرم، یه آدم امن، یه پنجره؛ بس نیست؟»", "«خونه جاییه که توش نفس راحت می‌کشی.»", "«چراغ کوچیک تو هم شب رو روشن می‌کنه.»"];
  function init(el) {
    const svg = el.querySelector(".cz-scene"), info = el.querySelector("#cz-info"); let line = 0, sips = 0;
    const say = (t) => { info.textContent = t; info.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 400 }); };
    function act(k) {
      const g = svg.querySelector(`[data-cz="${k}"]`); g.classList.remove("go"); void g.getBoundingClientRect(); g.classList.add("go");
      if (k === "mug") { sips++; say(["یه قلپ گرم… شونه‌هات رو شل کن.", "قلپ دوم: یه چیز خوبِ امروز رو بگو.", "قلپ سوم: ماگت رو با دو دست بگیر و فقط نگاه کن."][(sips - 1) % 3]); H.audio.sfx("tap"); }
      if (k === "books") { say(LINES[line++ % LINES.length]); H.audio.sfx("page"); }
      if (k === "window") { const n = svg.classList.toggle("night"); say(n ? "شب شد؛ پنجره‌ها دارن روشن می‌شن." : "غروب برگشت؛ صورتی و آروم."); H.audio.sfx("door"); }
      if (k === "curtain") { const c = svg.classList.toggle("drawn"); say(c ? "پرده رو کشیدی؛ دنج‌تر شد." : "پرده کنار رفت؛ شهر رو تماشا کن."); H.audio.sfx("page"); }
      if (k === "bottle") { say("بوی دارچین و پوست پرتقال پیچید تو اتاق."); H.audio.sfx("good"); }
      if (k === "note") { say("یادداشت امروز: با خودت مهربون باش."); H.audio.sfx("tap"); H.secret && H.secret("cozy"); }
    }
    svg.addEventListener("click", (e) => { const g = e.target.closest("[data-cz]"); if (g) act(g.dataset.cz); });
    svg.addEventListener("keydown", (e) => { const g = e.target.closest("[data-cz]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act(g.dataset.cz); } });
    el.querySelector("#cz-chips").onclick = (e) => { const b = e.target.closest("[data-do]"); if (b) act(b.dataset.do); };
  }
  return { scene, piece, init, gramophone };
})();
