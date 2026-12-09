/* Opening scene: a moving winter square in the storybook "navy outline" style */
window.H = window.H || {};
H.hero = (function () {
  const L = "#1c2147", K = `stroke="${L}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`, k = `stroke="${L}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"`;
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cloud = (x, y, s, cls) => `<g class="h-cloud ${cls}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40C-26 40-30 6 0 4C2-24 46-30 58-4C74-18 108-8 104 14C132 12 134 42 108 42Z" fill="#fffaf0" ${K}/></g></g>`;
  const win = (x, y, w, h, lit, d) => `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z" fill="${lit ? "#ffd166" : "#2f4b8f"}" ${k} ${lit ? `class="h-win" style="--d:${d}s"` : ""}/><path d="M${x + w / 2} ${y + 3}V${y + h}M${x} ${y + h * .55}H${x + w}" stroke="${L}" stroke-width="2"/>`;
  const roof = (x, y, w) => `<path d="M${x - 10} ${y}h${w + 20}l-18 -34h${-w + 16}Z" fill="#c9353f" ${K}/>${Array.from({ length: Math.floor(w / 26) }, (_, i) => `<path d="M${x + 12 + i * 26} ${y - 28}l-5 24" stroke="${L}" stroke-width="2" opacity=".55"/>`).join("")}<path d="M${x - 12} ${y - 2}q12 14 24 0t24 0 24 0 ${Array.from({ length: Math.max(0, Math.floor((w - 70) / 24)) }, () => "t24 0").join(" ")}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M${x + 8} ${y - 36}h${w - 16}" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`;
  const lamp = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0v-78M-12 0h24" ${K} fill="none"/><circle class="h-glow" cy="-92" r="30" fill="#ffd166" opacity=".3"/><path d="M-12-80h24l-5-24h-14Z" fill="#ffe08a" ${k}/><path d="M-13-105q13-14 26 0Z" fill="#fff" ${k}/></g>`;
  const person = (x, y, coat, hat, s, cls) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="h-walk ${cls || ""}"><path d="M-7-4l-4 22M8-4l5 22" ${K} fill="none"/><path d="M-17 2Q-17-42 0-44Q17-42 18 2Z" fill="${coat}" ${K}/><circle cy="-56" r="13" fill="#f1c19c" ${k}/><path d="M-14-60q14-24 28 0Z" fill="${hat}" ${k}/><circle cy="-74" r="5" fill="#fff" ${k}/><path d="M-11-42q11 9 22 0l4 18" stroke="#ffd166" stroke-width="6" fill="none" stroke-linecap="round"/></g></g>`;
  function scene() {
    const r = rnd(41), flakes = (n, cls) => `<g class="h-snow ${cls}">${Array.from({ length: n }, () => { const x = (r() * 1160 + 20).toFixed(0), y = r() * 520, s = (2 + r() * 3.5).toFixed(1); return `<circle cx="${x}" cy="${y.toFixed(0)}" r="${s}"/><circle cx="${x}" cy="${(y - 520).toFixed(0)}" r="${s}"/>`; }).join("")}</g>`;
    const sky = "M60 640V330C60 120 300 56 600 56s540 64 540 274v310Z";
    const deer = (x) => `<g transform="translate(${x} 0)"><g class="h-deer"><ellipse cx="20" cy="20" rx="19" ry="11" fill="#a8693a" ${k}/><path d="M34 14l10-16" stroke="#a8693a" stroke-width="8" stroke-linecap="round"/><ellipse cx="48" cy="-4" rx="10" ry="7" fill="#a8693a" ${k}/><path d="M44-10l-5-12M42-16l-8-3M52-10l5-12M54-16l8-2M8 28l-8 12M18 30v13M30 28l8 12M36 24l12 8" ${k} fill="none"/><circle cx="58" cy="-3" r="3.500" fill="#e5383b"/></g></g>`;
    const house = (x, w, h, c, d) => `<path d="M${x} 520V${520 - h}h${w}V520Z" fill="${c}" ${K}/>${roof(x, 520 - h, w)}${Array.from({ length: Math.floor((w - 20) / 44) }, (_, i) => win(x + 18 + i * 44, 520 - h + 24, 28, 44, (i + d) % 3 !== 0, i * .7 + d)).join("")}<path d="M${x + w / 2 - 20} 520v-40a20 20 0 0 1 40 0v40Z" fill="#17855c" ${k}/><circle cx="${x + w / 2}" cy="476" r="9" fill="none" stroke="#2f8f5b" stroke-width="6"/><circle cx="${x + w / 2}" cy="486" r="4" fill="#e5383b"/>`;
    return H.art.xml(`<svg class="hero-scene" viewBox="0 0 1200 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="میدون برفی شب کریسمس و یلدا">
    <defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22336f"/><stop offset=".55" stop-color="#5a6db8"/><stop offset="1" stop-color="#f4b7a8"/></linearGradient><clipPath id="harch"><path d="${sky}"/></clipPath></defs>
    <path d="M30 640V326C30 92 290 24 600 24s570 68 570 302v314" fill="none" stroke="${L}" stroke-width="3" stroke-dasharray="3 14" stroke-linecap="round" class="h-dash"/>
    <g clip-path="url(#harch)"><rect x="60" y="40" width="1080" height="610" fill="url(#hsky)"/>
      ${Array.from({ length: 36 }, (_, i) => `<circle class="h-star" style="--d:${(r() * 3).toFixed(1)}s" cx="${(80 + r() * 1040).toFixed(0)}" cy="${(70 + r() * 220).toFixed(0)}" r="${(1.5 + r() * 2).toFixed(1)}" fill="#fff"/>`).join("")}
      <path d="M958 128a40 40 0 1 0 38 56 34 34 0 1 1-38-56Z" fill="#ffe9a8" ${k}/>
      <g class="h-sleigh"><path d="M64 14Q96 6 124 16M124 16q24 4 40 6" stroke="#ffd166" stroke-width="3" fill="none"/><path d="M0 8h50q18 0 20-20 12 8 8 22-6 26-34 26H18Z" fill="#c9353f" ${k}/><path d="M-4 44h66q16 0 14-12" fill="none" stroke="#ffd166" stroke-width="5"/><circle cx="28" cy="-6" r="11" fill="#f1c19c" ${k}/><path d="M16-8q10-28 30-6l6-4" stroke="#e5383b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M20-2q10 20 22 0Z" fill="#fff" ${k}/><rect x="2" y="-14" width="15" height="22" rx="3" fill="#17855c" ${k}/>${deer(122)}${deer(188)}</g>
      ${cloud(150, 190, 1, "a")}${cloud(820, 96, .8, "b")}${cloud(430, 88, .6, "c")}
      <path d="M60 450q130-90 270-28t290-40 300 24 220-10v150H60Z" fill="#8fa2d8" ${k}/>
      ${[[110, 505, 150], [196, 510, 110], [1096, 505, 160], [1012, 512, 105], [372, 505, 100], [822, 508, 96]].map(([x, y, h]) => H.art.pine(x, y, h)).join("")}
      ${house(150, 190, 128, "#fff3dc", 0)}${house(860, 190, 128, "#ffd7c4", 1)}
      <!-- clock tower hall -->
      <path d="M390 520V350h420v170Z" fill="#fffaf0" ${K}/>${roof(390, 350, 420)}
      ${Array.from({ length: 3 }, (_, i) => win(412 + i * 50, 372, 34, 58, true, i)).join("")}${Array.from({ length: 3 }, (_, i) => win(654 + i * 50, 372, 34, 58, i !== 1, i + 2)).join("")}
      ${Array.from({ length: 3 }, (_, i) => `<path d="M${408 + i * 50} 520v-46a21 21 0 0 1 42 0v46Z" fill="#2f55c4" ${k}/>`).join("")}${Array.from({ length: 3 }, (_, i) => `<path d="M${650 + i * 50} 520v-46a21 21 0 0 1 42 0v46Z" fill="#2f55c4" ${k}/>`).join("")}
      <path d="M540 520V230h120v290Z" fill="#fffaf0" ${K}/><path d="M528 232h144v-18H528Z" fill="#fff" ${K}/><path d="M552 214v-40h96v40Z" fill="#fffaf0" ${K}/>${[562, 590, 618].map((x) => `<path d="M${x} 214v-22a10 10 0 0 1 20 0v22Z" fill="#2f55c4" ${k}/>`).join("")}
      <path d="M544 176q10-62 56-72 46 10 56 72Z" fill="#2f55c4" ${K}/><path d="M556 152q20-40 44-44t44 44q-14-6-22 0t-22 0-22 0-22 0Z" fill="#fff" ${k}/><path d="M600 104V88" ${K}/><path class="h-topstar" d="${H.art.starPath(600, 70, 24, 10)}" fill="#ffd166" ${k}/>
      <circle cx="600" cy="288" r="40" fill="#fffaf0" stroke="#d9984a" stroke-width="10"/><circle cx="600" cy="288" r="45" fill="none" stroke="${L}" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 600 288)" d="M600 256v7" stroke="${L}" stroke-width="2.500"/>`).join("")}<path class="h-hour" d="M600 288v-18" ${K}/><path class="h-min" d="M600 288v-28" stroke="#c9353f" stroke-width="3.500" stroke-linecap="round"/>
      <path d="M564 520v-74a36 36 0 0 1 72 0v74Z" fill="#233e8b" ${K}/><circle cx="600" cy="440" r="14" fill="none" stroke="#2f8f5b" stroke-width="8"/><circle cx="600" cy="454" r="6" fill="#e5383b" ${k}/>
      <g transform="translate(600 344)"><rect x="-36" y="-12" width="72" height="26" rx="7" fill="#ffd166" ${k}/><text y="8" text-anchor="middle" font-family="Vazirmatn" font-weight="900" font-size="19" fill="${L}">۲۴</text></g>
      <!-- snowy square and frozen stream -->
      <path d="M60 514q270-14 540 0t540 0v136H60Z" fill="#f4f6fb" ${K}/><path d="M486 520l-70 76h368l-70-76Z" fill="#f2cfc2" opacity=".8"/>
      <path d="M60 606q270-10 540 0t540 0v44H60Z" fill="#a9d3ea" ${K}/><g class="h-water" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">${Array.from({ length: 9 }, (_, i) => `<path d="M${90 + i * 128} ${622 + (i % 2) * 14}q16-9 32 0t32 0"/>`).join("")}</g>
      <g class="h-fish" fill="#f2994a" ${k}><path d="M330 630q26-18 52 0q-26 18-52 0Zm52 0 18-13v26Z"/></g>
      ${lamp(360, 580)}${lamp(842, 580)}
      <g transform="translate(268 560)">${H.art.pine(0, 22, 150, { lights: 1, star: 1 })}</g>
      <g transform="translate(300 566)">${H.art.gift(0, 12, .9, "#e5383b", "#ffd166")}${H.art.gift(36, 16, .65, "#2f55c4", "#fff")}</g>
      <g class="h-car"><path d="M0 0q0-20 22-20 12-26 40-26t38 26q26 2 26 20v8H0Z" fill="#f27ba5" ${K}/><path d="M32-20q10-18 28-18v18ZM66-38q18 2 24 18H66Z" fill="#cfe9ff" ${k}/><path d="M24-42q36-18 70 6" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="30" cy="10" r="13" fill="${L}"/><circle cx="96" cy="10" r="13" fill="${L}"/><circle cx="30" cy="10" r="4.500" fill="#fff"/><circle cx="96" cy="10" r="4.500" fill="#fff"/></g>
      ${person(470, 576, "#17855c", "#e5383b", 1, "b")}${person(508, 580, "#2f55c4", "#ffd166", .75)}${person(742, 578, "#c9353f", "#fff", 1.05, "c")}
      <svg x="884" y="478" width="112" height="130" viewBox="0 0 400 460">${H.chars.santa().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
      <svg x="150" y="480" width="108" height="124" viewBox="0 0 400 460">${H.chars.naneh().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
      <g fill="#fff">${flakes(48, "far")}${flakes(30, "near")}</g>
    </g>
    <path d="${sky}" fill="none" stroke="${L}" stroke-width="5"/><path d="M40 646h1120" ${K}/>
    </svg>`);
  }
  const polaroid = (art, name, to, cls) => `<button type="button" class="h-polaroid ${cls}" data-open="${to}"><span class="tape" aria-hidden="true"></span><span class="ph">${art}</span><b>${name}</b></button>`;
  function mount(el) {
    el.querySelector("#hero-art").innerHTML = scene() + polaroid(H.scenes.events.yalda(), "سفره‌ی یلدا", "table", "right") + polaroid(H.art.icon("cookie"), "کوکی زنجبیلی", "recipe", "left");
  }
  return { mount, scene };
})();
