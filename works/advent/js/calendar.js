// The winter street: one SVG world, camera = viewBox.
const Calendar = (() => {
  // 12–24 December, top floor to bottom; Christmas Eve sits alone at the top
  const GRID = [
    [null, 24, null],
    [18, 13, 22],
    [15, 20, 12],
    [23, 17, 19],
    [14, 21, 16]
  ];
  // [door, dark shade, icon]
  const SKIN = {
    red:    ["#ff4f9a", "#9c1f58", "wreath"],
    pink:   ["#ff8fc2", "#a83a6c", "cane"],
    green:  ["#2a1420", "#0d0509", "bow"],
    gold:   ["#ffc2de", "#9c2f63", "star"],
    purple: ["#e0307c", "#7c1242", "heart"],
    blue:   ["#4a2136", "#1c0913", "bell"]
  };
  const KEYS = Object.keys(SKIN);
  const W = 56, Hh = 62, S = 1.25, colX = c => 692 + c * 108, rowY = r => 310 + r * 84;
  const WORLD = { w: 1600, h: 900 };

  const doors = {};
  let svg, cam, base, anim, onDoor, onZoom;

  const icon = {
    heart: `<path d="M0 7C-14-2-9-12 0-5C9-12 14-2 0 7Z" fill="#d93782"/>`,
    star: `<path d="M0-9L2.6-3 9-2.6 4 1.8 5.6 8 0 4.5-5.6 8-4 1.8-9-2.6-2.6-3Z" fill="#fbbcd6"/>`,
    bow: `<path d="M0 0C-13-10-16 6 0 0C13-10 16 6 0 0L-6 9M0 0L6 9" stroke="#d93984" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cane: `<path d="M-2 9V-3a5 5 0 0 1 10 0" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-2 9V-3a5 5 0 0 1 10 0" stroke="#d93984" stroke-width="4" fill="none" stroke-dasharray="3 3"/>`,
    wreath: `<circle r="7" fill="none" stroke="#321a28" stroke-width="5"/><circle r="7" fill="none" stroke="#f764a1" stroke-width="2" stroke-dasharray="1 5"/><path d="M-4 7L0 5 4 7" stroke="#d93984" stroke-width="3" fill="none"/>`,
    bell: `<path d="M-8 5C-4 3-6-9 0-9S4 3 8 5Z" fill="#311927"/><circle cy="7.5" r="2.4" fill="#f764a1"/><path d="M-5-8L0-6 5-8" stroke="#d93984" stroke-width="3" fill="none"/>`
  };

  // little treasures waiting behind each door
  const goodies = [
    `<rect x="-15" y="2" width="17" height="15" fill="#f54b92"/><rect x="2" y="8" width="13" height="9" fill="#de5494"/><path d="M-6.5 2v15M8.5 8v9" stroke="#fa9fc5" stroke-width="2.5"/>`,
    `<g fill="#d32878"><circle cy="9" r="9"/><circle cy="-4" r="7"/><circle cx="-6" cy="-10" r="3"/><circle cx="6" cy="-10" r="3"/></g><circle cy="-2" r="3" fill="#faa1c6"/>`,
    `<path d="M0-17L11-3H6L14 9H-14L-6-3H-11Z" fill="#9c1e59"/><rect x="-3" y="9" width="6" height="8" fill="#9f1e5b"/><circle cy="-17" r="3" fill="#f54991"/>`,
    `<circle cy="9" r="9" fill="#ffffff"/><circle cy="-5" r="6.5" fill="#ffffff"/><path d="M0-5l7 2-7 1Z" fill="#da3f88"/><rect x="-6" y="-17" width="12" height="7" fill="#2b1622"/>`,
    `<path d="M-11 0h18v17h-18Z" fill="#ca2773"/><path d="M7 4q10 1 0 9" stroke="#ca2773" stroke-width="3" fill="none"/><path d="M-6-5q-4-5 1-10M2-5q-4-5 1-10" stroke="#f87baf" stroke-width="2" fill="none"/>`,
    `<g fill="#fcc3db"><rect x="-13" y="-2" width="6" height="19"/><rect x="-3" y="-9" width="6" height="26"/><rect x="7" y="3" width="6" height="14"/></g><g fill="#de5293"><circle cx="-10" cy="-6" r="3"/><circle cy="-13" r="3"/><circle cx="10" cy="-1" r="3"/></g>`
  ];

  const garland = (x1, x2, y) => {
    let s = "", n = 4, step = (x2 - x1) / n;
    for (let i = 0; i < n; i++) {
      const a = x1 + i * step;
      s += `<path d="M${a} ${y}q${step / 2} 11 ${step} 0" stroke="#291520" stroke-width="4" fill="none"/>`;
      for (let k = 1; k < 6; k++) {
        const t = k / 6;
        s += `<circle class="bulb b${k % 3}" cx="${a + step * t}" cy="${y + 22 * t * (1 - t) + 2}" r="1.9"/>`;
      }
    }
    for (let i = 0; i <= n; i++) s += `<g transform="translate(${x1 + i * step} ${y}) scale(.55)">${icon.bow}</g>`;
    return s;
  };

  const PUFFS = [[-66, 8, 24], [-40, -10, 32], [-6, -26, 42], [34, -14, 34], [64, 6, 26], [-28, 10, 30], [8, 8, 34], [40, 12, 26]];
  const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#puff)"/>`;
  const cloud = (x, y, s, d, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><g class="cloud" style="animation-delay:-${d}s">${PUFFS.map(p => puff(...p)).join("")}</g></g>`;
  // the street stands on a bed of cloud
  const bank = (y, r, step, shift, o = 1) => {
    let out = `<g opacity="${o}">`;
    for (let x = -1500 + shift, i = 0; x < 3100; x += step, i++) out += puff(x, y + (i * 37) % 23, r + (i * 29) % 21);
    return out + `</g>`;
  };

  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-8" width="8" height="10" fill="#361c2b"/><path d="M0-80L18-52H10L25-30H15L30-7H-30L-15-30H-25L-10-52H-18Z" fill="#311927"/><path d="M0-80L11-63Q0-68-11-63ZM-25-30q12-6 22-1M8-52q8 0 13 8" fill="#fff1f8" stroke="#fff1f8" stroke-width="3"/><g fill="#f764a1"><circle cx="-8" cy="-42" r="2.5"/><circle cx="9" cy="-22" r="2.5"/><circle cx="-14" cy="-14" r="2.5"/><circle cx="2" cy="-60" r="2.5"/></g></g>`;

  function neighbour(x, w, h, color, gable, seed) {
    const top = 860 - h;
    let s = `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${color}" stroke="#fbb7d3" stroke-width="2"/>`;
    const m = x + w / 2;
    let roof;
    if (gable === 0) roof = `M${x} ${top}v-18h${w * .12}v-18h${w * .12}v-18h${w * .12}v-18h${w * .28}v18h${w * .12}v18h${w * .12}v18h${w * .12}v18Z`;
    else if (gable === 1) roof = `M${x} ${top}C${x + w * .3} ${top - 6} ${x + w * .18} ${top - 70} ${m} ${top - 74}C${x + w * .82} ${top - 70} ${x + w * .7} ${top - 6} ${x + w} ${top}Z`;
    else roof = `M${x - 4} ${top}L${m} ${top - 66}L${x + w + 4} ${top}Z`;
    s += `<path d="${roof}" fill="${color}" stroke="#fff1f8" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<circle cx="${m}" cy="${top - 26}" r="9" fill="#faa5c8" stroke="#fff1f8" stroke-width="3"/>`;
    const cols = Math.max(2, Math.floor(w / 34)), cw = w / cols;
    for (let r = 0, y = top + 18; y < 800; r++, y += 46)
      for (let c = 0; c < cols; c++) {
        const lit = (r * 7 + c * 3 + seed) % 4 !== 0;
        s += `<rect x="${x + c * cw + cw / 2 - 9}" y="${y}" width="18" height="28" rx="2" fill="${lit ? "#fbaccd" : "#ab2061"}" stroke="#fff1f8" stroke-width="2.5"/><path d="M${x + c * cw + cw / 2} ${y}v28" stroke="#de4f92" stroke-width="1.5"/>`;
      }
    s += `<rect x="${m - 13}" y="818" width="26" height="42" rx="12" fill="#2c1723" stroke="#fff1f8" stroke-width="3"/>`;
    return s;
  }

  function scenery() {
    let aurora = "";
    for (let x = -400, i = 0; x < 2000; x += 26, i++) {
      const y = 150 + Math.sin(i * .37) * 55, h = 120 + Math.sin(i * 1.7) * 55;
      aurora += `<rect class="aur" style="animation-delay:-${(i % 13) * .5}s" x="${x}" y="${y}" width="${20 + (i % 3) * 9}" height="${h}" fill="url(#aur)"/>`;
    }
    let stars = "";
    for (let i = 0; i < 160; i++) stars += `<circle cx="${(i * 227) % 2400 - 400}" cy="${(i * 131) % 760 - 260}" r="${i % 7 ? 1 : 2}" fill="#ffffff" opacity="${.3 + (i % 5) / 8}"/>`;
    const deer = x => `<g transform="translate(${x} 0)"><ellipse rx="15" ry="7" fill="#9f1e5a"/><path d="M10-3l8-12 8 3-8 4-3 8M-10 5l-9 11M-5 6l-1 12M8 5l8 11M13 3l12 6M18-15l-4-10M21-15l5-9" stroke="#9f1e5a" stroke-width="3" fill="none"/><circle cx="26" cy="-12" r="2" fill="#f65497"/></g>`;
    return `
    <defs>
      <linearGradient id="sky" x1="0" y1="-600" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#050204"/><stop offset=".6" stop-color="#14070f"/><stop offset=".82" stop-color="#4a1331"/><stop offset="1" stop-color="#b4366f"/></linearGradient>
      <linearGradient id="aur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5458e" stop-opacity="0"/><stop offset=".72" stop-color="#dc458b" stop-opacity=".55"/><stop offset="1" stop-color="#fa9dc4" stop-opacity="0"/></linearGradient>
      <radialGradient id="puff" cx=".42" cy=".3" r=".72"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffe0ef"/><stop offset=".82" stop-color="#ffb3d6"/><stop offset="1" stop-color="#f77fb8" stop-opacity=".85"/></radialGradient>
      <radialGradient id="halo"><stop offset=".25" stop-color="#fddae9" stop-opacity=".9"/><stop offset="1" stop-color="#fddae9" stop-opacity="0"/></radialGradient>
      <radialGradient id="warm"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff1f8"/><stop offset="1" stop-color="#fccce0"/></radialGradient>
      <pattern id="brick" width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#c62670"/><path d="M0 .5h24M0 8.5h24M6 0v8M18 8v8" stroke="#a8205f" stroke-width="1"/></pattern>
    </defs>
    <rect x="-1500" y="-1500" width="4600" height="3600" fill="url(#sky)"/>
    ${stars}<g opacity=".35">${aurora}</g>
    <circle cx="735" cy="150" r="105" fill="url(#halo)"/><circle cx="735" cy="150" r="42" fill="#fff1f8"/><g fill="#fcc7dd"><circle cx="720" cy="138" r="8"/><circle cx="748" cy="162" r="11"/><circle cx="752" cy="132" r="5"/></g>
    ${cloud(380, 170, 1.15, 2)}${cloud(1100, 140, 1.25, 9)}${cloud(260, 360, 1.05, 5)}${cloud(1260, 310, .95, 13)}${cloud(40, 210, .9, 7)}${cloud(1520, 190, 1, 4)}
    ${cloud(540, 330, .8, 11, .9)}${cloud(1060, 420, .85, 3, .9)}${cloud(620, 70, .55, 8, .7)}${cloud(960, 40, .6, 14, .7)}${cloud(130, 470, 1.3, 6, .45)}${cloud(1450, 450, 1.4, 10, .45)}
    <g class="santa"><g transform="translate(0 120)">
      <path d="M-300 12Q-170 40-62 12" stroke="#ffffff" stroke-width="5" stroke-dasharray="2 12" fill="none" opacity=".7"/>
      <path d="M-62-12q2 30 24 30h40q14-4 14-24l-24 6h-30Z" fill="#b52267"/><path d="M-66 26h76q14 0 14-12" stroke="#f871a9" stroke-width="3" fill="none"/>
      <circle cx="-22" cy="-14" r="14" fill="#d62a7a"/><circle cx="-20" cy="-32" r="9" fill="#fcc7dd"/><path d="M-29-35q8-20 22-10l-3 7Z" fill="#d62a7a"/><path d="M-27-29q8 14 17 0Z" fill="#ffffff"/><circle cx="-48" cy="-14" r="13" fill="#361c2b"/>
      <path d="M0 0L140 0" stroke="#f871a9" stroke-width="1.5"/>${deer(60)}${deer(112)}${deer(164)}
    </g></g>
    ${neighbour(-420, 150, 210, "#9b1e58", 0, 1)}${neighbour(-262, 130, 290, "#a7205f", 2, 2)}${neighbour(-120, 150, 200, "#9f1e5a", 1, 0)}
    ${neighbour(40, 140, 230, "#981d56", 0, 1)}${neighbour(186, 118, 320, "#af2163", 2, 3)}${neighbour(310, 120, 255, "#a8205f", 0, 2)}${neighbour(436, 150, 215, "#a41f5d", 2, 0)}
    ${neighbour(1012, 118, 335, "#b12265", 2, 1)}${neighbour(1136, 126, 240, "#371c2c", 1, 2)}${neighbour(1268, 156, 305, "#a41f5d", 0, 3)}${neighbour(1430, 140, 220, "#a7205f", 2, 0)}
    ${neighbour(1576, 150, 290, "#9f1e5a", 0, 1)}${neighbour(1732, 130, 210, "#981d56", 1, 2)}${neighbour(1868, 160, 270, "#a8205f", 0, 0)}
    ${bank(850, 40, 62, 0, .55)}<rect x="-1500" y="880" width="4600" height="1300" fill="#f9a8cd"/>`;
  }

  function house() {
    let s = `
    <rect x="596" y="292" width="408" height="570" fill="url(#brick)"/>
    <g fill="#f54890">${Array.from({ length: 28 }, (_, i) => `<rect x="${i % 2 ? 596 : 599}" y="${296 + i * 20}" width="19" height="17" rx="2"/><rect x="${i % 2 ? 985 : 982}" y="${296 + i * 20}" width="19" height="17" rx="2"/>`).join("")}</g>
    <path d="M604 292C690 288 668 214 722 200C726 130 770 112 800 112S874 130 878 200C932 214 910 288 996 292Z" fill="#d72d7c" stroke="#fff1f8" stroke-width="9" stroke-linejoin="round"/>
    <circle cx="800" cy="196" r="33" fill="#281520" stroke="#fbbdd7" stroke-width="8"/><path d="M800 166v60M770 196h60" stroke="#fbbdd7" stroke-width="3"/>
    <circle cx="800" cy="196" r="33" fill="none" stroke="#321a28" stroke-width="3" stroke-dasharray="5 4"/>
    <g transform="translate(800 163) scale(1.1)">${icon.bow}</g>${puff(772, 120, 20)}${puff(828, 120, 20)}${puff(800, 108, 26)}<g transform="translate(800 110) scale(1.5)">${icon.bow}</g>
    <rect x="740" y="244" width="120" height="25" rx="12" fill="#fff1f8" stroke="#f882b3" stroke-width="2"/>
    <text x="800" y="261" text-anchor="middle" font-family="Caveat,cursive" font-size="17" font-weight="700" fill="#8b1a4f">${CONFIG.from}'s house</text>
    ${[[664,270,15],[684,250,12],[690,222,16],[716,200,14],[726,166,15],[744,138,13],[856,138,13],[874,166,15],[884,200,14],[910,222,16],[916,250,12],[936,270,15]].map(p => puff(...p)).join("")}
    <rect x="586" y="288" width="428" height="15" rx="4" fill="#fff1f8"/>
    <g fill="#fff1f8">${Array.from({ length: 26 }, (_, i) => `<path d="M${590 + i * 16} 301l5 ${7 + (i * 5) % 11} 5-${7 + (i * 5) % 11}Z"/>`).join("")}</g>`;
    for (let r = 0; r < 4; r++) s += garland(610, 990, rowY(r) + Hh * S + 1);
    // lit windows either side of Christmas Eve
    for (const x of [colX(0), colX(2)]) s += `<path d="M${x - 28} 384V338a28 28 0 0 1 56 0v46Z" fill="#fbaacc" stroke="#fff1f8" stroke-width="6"/><path d="M${x} 311v73M${x - 28} 346h56" stroke="#da3e87" stroke-width="3"/><g transform="translate(${x} 366)">${goodies[x < 800 ? 2 : 5]}</g>`;

    // sign band
    s += `<rect x="592" y="734" width="416" height="30" fill="#1b0e16" stroke="#f871a9" stroke-width="2"/>
    <text x="800" y="755" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="17" letter-spacing="1" fill="#f872aa">GIFTS · MERRY CHRISTMAS ${CONFIG.to.toUpperCase()}</text>
    <path d="M590 734q26 9 52 0t52 0M900 734q26 9 52 0t58 0" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    // ground floor
    s += `<rect x="610" y="786" width="132" height="72" fill="#fddbe9" stroke="#f98ab8" stroke-width="5"/>
    <path d="M654 786v72M698 786v72" stroke="#f98ab8" stroke-width="3"/>
    <path d="M604 770h144v20q-9 10-18 0q-9 10-18 0q-9 10-18 0q-9 10-18 0q-9 10-18 0q-9 10-18 0q-9 10-18 0q-9 10-18 0Z" fill="#ffffff"/>
    <path d="M604 770h18v24h-18ZM640 770h18v24h-18ZM676 770h18v24h-18ZM712 770h18v24h-18Z" fill="#d93682"/>
    <path d="M770 860v-62a30 30 0 0 1 60 0v62Z" fill="#2d1724" stroke="#fff1f8" stroke-width="6"/>
    <path d="M776 798a24 24 0 0 1 48 0M800 798v-24M800 798l-17-17M800 798l17-17" stroke="#faa5c8" stroke-width="3" fill="none"/>
    <circle cx="800" cy="825" r="12" fill="none" stroke="#321a28" stroke-width="7"/><circle cx="800" cy="825" r="12" fill="none" stroke="#fcc7dd" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>
    <circle cx="817" cy="842" r="2.5" fill="#f764a1"/>
    ${[750, 850].map(x => `<circle cx="${x}" cy="806" r="17" fill="#f990bc" opacity=".25"/><rect x="${x - 6}" y="796" width="12" height="19" rx="3" fill="#fbaacc" stroke="#2b1622" stroke-width="2.5"/>`).join("")}
    <rect x="862" y="786" width="128" height="72" fill="#871a4d" stroke="#f98ab8" stroke-width="5"/>
    <g transform="translate(895 842) scale(1.4)">${goodies[0]}</g><g transform="translate(955 838) scale(1.5)">${goodies[1]}</g>
    ${pine(752, 868, .7)}${pine(848, 868, .7)}${pine(584, 872, 1.15)}${pine(1018, 872, 1.15)}
    <path d="M590 862q40-12 90 0t110 2t120-3t100 3v8H590Z" fill="#fff1f8"/>`;
    return s;
  }

  function door(parent, n, r, c) {
    const skin = n === 24 ? "gold" : KEYS[(n * 5 + 1) % 6];
    const [col, dark, ic] = SKIN[skin];
    const x = colX(c) - W * S / 2, y = rowY(r), arch = r === 0;
    const shape = (i = 0) => arch
      ? `M${i} ${Hh - i}V${W / 2}a${W / 2 - i} ${W / 2 - i} 0 0 1 ${W - 2 * i} 0V${Hh - i}Z`
      : `M${i} ${i + 13}Q${i} ${i} ${i + 13} ${i}H${W - i - 13}Q${W - i} ${i} ${W - i} ${i + 13}V${Hh - i - 7}Q${W - i} ${Hh - i} ${W - i - 7} ${Hh - i}H${i + 7}Q${i} ${Hh - i} ${i} ${Hh - i - 7}Z`;
    const g = G(parent, `
      <path d="${shape(-5)}" fill="#fff1f8" stroke="#f990bc" stroke-width="1.5"/>
      <path d="${shape()}" fill="url(#warm)"/>
      <g class="goodie" transform="translate(${W / 2} ${Hh - 21})">${goodies[n % goodies.length]}</g>
      <rect x="5" y="${Hh - 4}" width="${W - 10}" height="3" fill="#f879ae"/>
      <g class="leaf">
        <path d="${shape()}" fill="${col}" stroke="${dark}" stroke-width="2"/>
        <path d="${shape(5)}" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="1.5"/>
        <rect x="11" y="11" width="34" height="27" rx="6" fill="#fff1f8" stroke="${dark}" stroke-width="2"/>
        <text x="28" y="28" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" fill="${dark}">${n}</text>
        <text x="28" y="35.5" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="6.5" letter-spacing="1.5" fill="${dark}">DEC</text>
        <g transform="translate(28 50) scale(.9)">${icon[ic]}</g>
        <circle cx="47" cy="40" r="2.6" fill="#f764a1"/>
      </g>
      <path d="M-8 ${Hh + 3}h${W + 16}v5h-${W + 16}Z" fill="#ffffff"/>
      <path d="M-8 ${Hh + 4}q8 7 16 1t16 1t18-1t22 1" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>
    `, { transform: `translate(${x} ${y}) scale(${S})`, class: "door", "data-n": n, tabindex: 0, role: "button", "aria-label": `${n} December` });
    doors[n] = { n, g, leaf: $(".leaf", g), color: col, x: x + W * S / 2, y: y + Hh * S / 2, open: false };
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onDoor(doors[n]); } });
  }

  // swing on the left hinge: narrow the leaf and tilt it
  const pose = (d, t) => {
    d.leaf.setAttribute("transform", `matrix(${1 - .78 * t} ${-.16 * t} 0 1 0 0)`);
    d.leaf.style.filter = t ? `brightness(${1 - .15 * t})` : "";
  };

  function swing(d, clock) {
    d.open = true;
    const fx = G(d.g, "", { class: "fx" });
    let s = `<g class="rays">`;
    for (let i = 0; i < 14; i++) s += `<path d="M0 0L-5 -95L5 -95Z" fill="#fddae9" opacity=".38" transform="rotate(${i * 360 / 14})"/>`;
    s += `</g>`;
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * 6.28, r = 35 + Math.random() * 50;
      s += `<path class="spark" style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;animation-delay:${Math.random() * .3}s" d="M0-5L1.4-1.4 5 0 1.4 1.4 0 5-1.4 1.4-5 0-1.4-1.4Z" fill="${["#ffffff", "#f990bc", "#fbb7d3"][i % 3]}"/>`;
    }
    fx.innerHTML = `<g transform="translate(${W / 2} ${Hh / 2})">${s}</g>`;
    d.g.parentNode.appendChild(d.g); // paint above neighbours
    Sound.chime();
    clock.tween(750, t => pose(d, ease(t)), () => clock.wait(900, () => fx.remove()));
  }

  // ---- camera ----
  function wholeView() {
    const a = innerWidth / innerHeight;
    // keep the whole house visible; show the street when there is room
    let h = a >= 1 ? 850 : 880, w = h * a;
    if (w < 460) { w = 460; h = w / a; }
    return { cx: 800, cy: a >= 1 ? 492 : 900 - h / 2 + Math.max(0, h - 880) * .35, w };
  }
  const zoomWidth = () => innerWidth >= innerHeight ? 430 : 340;
  function apply() {
    const h = cam.w * innerHeight / innerWidth;
    svg.setAttribute("viewBox", `${cam.cx - cam.w / 2} ${cam.cy - h / 2} ${cam.w} ${h}`);
  }
  function limit(v) {
    base = wholeView();
    v.w = clamp(v.w, 150, base.w);
    if (v.w > base.w * .97) return { ...base };
    v.cx = clamp(v.cx, 620, 980);
    v.cy = clamp(v.cy, 200, 820);
    return v;
  }
  const zoomed = () => cam.w < base.w * .9;
  function fly(to, ms = 900) {
    to = limit({ ...to });
    const from = { ...cam }, id = anim = Symbol();
    let t0;
    const step = now => {
      if (anim !== id) return;
      t0 ??= now;
      const t = ease(clamp((now - t0) / ms, 0, 1));
      cam = { cx: lerp(from.cx, to.cx, t), cy: lerp(from.cy, to.cy, t), w: from.w * Math.pow(to.w / from.w, t) };
      apply();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    onZoom(to.w < base.w * .9);
  }

  const toWorld = (x, y) => {
    const h = cam.w * innerHeight / innerWidth;
    return { x: cam.cx - cam.w / 2 + x / innerWidth * cam.w, y: cam.cy - h / 2 + y / innerHeight * h };
  };
  function zoomAt(factor, x, y) {
    anim = null;
    const p = toWorld(x, y);
    base = wholeView();
    const w = clamp(cam.w * factor, 150, base.w), k = w / cam.w;
    cam = limit({ w, cx: p.x + (cam.cx - p.x) * k, cy: p.y + (cam.cy - p.y) * k });
    apply();
    onZoom(zoomed());
  }

  function gestures() {
    const pts = new Map();
    let start, moved, pinch;
    svg.addEventListener("pointerdown", e => {
      svg.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, e);
      anim = null;
      if (pts.size === 1) { moved = false; start = { x: e.clientX, y: e.clientY, target: e.target }; }
      else moved = true;
      pinch = null;
    });
    svg.addEventListener("pointermove", e => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      pts.set(e.pointerId, e);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (pinch) zoomAt(pinch / d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
        pinch = d;
        return;
      }
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) moved = true;
      if (moved && zoomed()) {
        const k = cam.w / innerWidth;
        cam = limit({ w: cam.w, cx: cam.cx - (e.clientX - prev.clientX) * k, cy: cam.cy - (e.clientY - prev.clientY) * k });
        apply();
      }
    });
    const up = e => {
      if (!pts.delete(e.pointerId) || pts.size || moved || e.type !== "pointerup") return;
      const hit = start.target.closest(".door"), p = toWorld(e.clientX, e.clientY);
      if (!zoomed()) {
        // first tap looks closer, just like pinching
        fly({ cx: hit ? doors[hit.dataset.n].x : p.x, cy: hit ? doors[hit.dataset.n].y : p.y, w: zoomWidth() });
      } else if (hit) onDoor(doors[hit.dataset.n]);
    };
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    svg.addEventListener("wheel", e => { e.preventDefault(); zoomAt(Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY); }, { passive: false });
    addEventListener("resize", () => { cam = zoomed() ? limit(cam) : wholeView(); base = wholeView(); apply(); });
  }

  return {
    doors,
    init(el, handlers) {
      svg = el; onDoor = handlers.onDoor; onZoom = handlers.onZoom;
      const style = document.createElement("style");
      style.textContent = `
        .bulb{fill:#fbb4d2;animation:blink 2.4s infinite}.b1{fill:#faa3c7;animation-delay:-.8s}.b2{fill:#faa4c8;animation-delay:-1.6s}
        .aur{animation:aur 7s ease-in-out infinite}
        .cloud{animation:drift 16s ease-in-out infinite alternate}
        .santa{animation:santa 22s linear infinite;animation-delay:-8s}
        .door{outline:none}.door:focus-visible>path:first-child{stroke:#f990bc;stroke-width:5}
        .rays{animation:spin 2s linear, glow 1.7s forwards}
        .fx{pointer-events:none}
        .spark{animation:spark 1.1s ease-out both}
        @keyframes blink{50%{opacity:.3}}
        @keyframes aur{50%{opacity:.35;transform:translateY(14px)}}
        @keyframes drift{from{transform:translateX(-22px)}to{transform:translateX(22px)}}
        @keyframes santa{from{transform:translate(-120px,30px)}50%{transform:translate(800px,-20px)}to{transform:translate(1900px,40px)}}
        @keyframes spin{to{transform:rotate(60deg)}}
        @keyframes glow{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
        @keyframes spark{0%{transform:translate(0,0) scale(0)}50%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1.2);opacity:0}}`;
      document.head.appendChild(style);
      svg.innerHTML = scenery() + house();
      const layer = G(svg);
      GRID.forEach((row, r) => row.forEach((n, c) => n && door(layer, n, r, c)));
      G(svg, bank(906, 34, 58, 20) + bank(950, 46, 74, 0) + cloud(560, 872, .8, 1) + cloud(1040, 874, .85, 12) + bank(1030, 60, 96, 40) + bank(1130, 75, 120, 0), { "pointer-events": "none" });
      // falling snow
      let snow = "";
      for (let i = 0; i < 90; i++) snow += `<circle cx="${(i * 197) % 1700 - 50}" cy="-20" r="${1 + (i % 3) * .7}" fill="#ffffff" opacity=".75" style="animation:fall ${9 + i % 8}s linear -${(i * 1.3) % 17}s infinite"/>`;
      G(svg, snow, { "pointer-events": "none" });
      style.textContent += `@keyframes fall{to{transform:translate(40px,940px)}}`;
      base = wholeView(); cam = { ...base }; apply(); gestures();
    },
    openNow(n) { const d = doors[n]; if (d) { d.open = true; pose(d, 1); } },
    swing,
    focus(d) { if (!zoomed()) fly({ cx: d.x, cy: d.y, w: zoomWidth() }); },
    whole() { fly(wholeView()); }
  };
})();
