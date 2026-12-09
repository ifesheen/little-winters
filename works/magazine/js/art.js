/* Original gouache-storybook art for the December issue: night, crimson houses,
   snow roofs, frosted branches and holly. Everything is generated SVG. */
window.H = window.H || {};
H.art = (function () {
  const C = { night: "#10161c", deep: "#0a0f14", red: "#b3151f", wine: "#7c0f19", holly: "#d62c36", snow: "#eef1ee", frost: "#c6ced0", pine: "#1f3a33", leaf: "#2f5244", sage: "#8ea49d", glow: "#f3d489", slate: "#1c2b34", gold: "#e0b75c", ink: "#14100f" };
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const f = (n) => +n.toFixed(1);
  /* keep SVG strings valid XML (needed to draw them on a canvas): last attribute wins */
  const xml = (svg) => svg.replace(/<[a-zA-Z][^<>]*>/g, (tag) => { const at = tag.match(/\s[\w:-]+="[^"]*"/g); if (!at) return tag; const seen = new Map(); at.forEach((a) => seen.set(a.slice(1, a.indexOf("=")), a)); if (seen.size === at.length) return tag; const name = tag.match(/^<[\w:-]+/)[0]; return name + [...seen.values()].join("") + (tag.endsWith("/>") ? "/>" : ">"); });

  function snowDots(n, w, h, seed, max = 2.6) {
    const r = rnd(seed); let s = "";
    for (let i = 0; i < n; i++) s += `<circle class="star" style="--d:${f(r() * 4)}s" cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(.8 + r() * r() * max)}" fill="${C.snow}" opacity="${f(.35 + r() * .65)}"/>`;
    return s;
  }
  function hollyLeaf(x, y, a, s, fill = C.leaf) {
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C10-6 12-22 22-18 24-30 38-24 42-34 50-24 62-28 66-18 76-18 82-10 96 0 82 10 76 18 66 18 62 28 50 24 42 34 38 24 24 30 22 18 12 22 10 6 0 0Z" fill="${fill}"/><path d="M4 0Q48-4 90 0M30-2l14-16M48-1l16 14M60-2l14-12M26-1l12 14" stroke="${C.sage}" stroke-width="2" fill="none" opacity=".65"/></g>`;
  }
  function berries(x, y, s = 1, seed = 3) {
    const r = rnd(seed); let g = "";
    [[0, 0], [15, 5], [5, 16], [-12, 10], [18, -10]].forEach(([dx, dy]) => { const rr = (7.5 + r() * 2.5) * s; g += `<circle cx="${f(x + dx * s)}" cy="${f(y + dy * s)}" r="${f(rr)}" fill="${C.holly}"/><circle cx="${f(x + dx * s - rr * .3)}" cy="${f(y + dy * s - rr * .35)}" r="${f(rr * .22)}" fill="#ff9a8f"/>`; });
    return g;
  }
  function holly(x, y, a = 0, s = 1, seed = 5) {
    return `<g class="sprig" style="transform-origin:${x}px ${y}px;--d:${seed % 5}s">${hollyLeaf(x, y, a - 140, s)}${hollyLeaf(x, y, a - 40, s * 1.1, C.pine)}${hollyLeaf(x, y, a + 70, s * .85)}${berries(x, y, s, seed)}</g>`;
  }
  function branch(x, y, len, a, color = C.sage, seed = 9) {
    const r = rnd(seed); let s = `<path d="M0 0Q${f(len * .12)} ${f(-len * .5)} 0 ${-len}" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    for (let i = 1; i < 9; i++) {
      const yy = -len * i / 9.4, side = i % 2 ? 1 : -1, l = len * .26 * (1 - i / 14), xx = len * .06 * Math.sin(Math.PI * i / 9);
      s += `<path d="M${f(xx)} ${f(yy)}q${f(side * l * .5)} ${f(-l * .15)} ${f(side * l * .85)} ${f(-l * .75)}" stroke="${color}" stroke-width="3" fill="none"/>`;
      for (let k = 1; k <= 3; k++) { const t = k / 3; const px = xx + side * l * .85 * t, py = yy - l * .75 * t * t; s += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(l * .24)}" ry="${f(l * .09)}" transform="rotate(${f(side * (-20 - r() * 45))} ${f(px)} ${f(py)})" fill="${r() > .3 ? color : C.frost}"/>`; }
    }
    s += `<ellipse cx="0" cy="${-len - 8}" rx="5" ry="14" fill="${C.frost}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${a})"><g class="sway-b" style="--d:${seed % 6}s">${s}</g></g>`;
  }
  function pine(cx, base, h, opt = {}) {
    const r = rnd(Math.round(cx + h)); let s = `<rect x="${f(cx - h * .025)}" y="${f(base - h * .1)}" width="${f(h * .05)}" height="${f(h * .1)}" fill="#3d271d"/>`;
    for (let i = 0; i < 7; i++) {
      const top = base - h + i * h * .115, wd = h * (.09 + i * .035), bot = top + h * .24; let d = `M${cx} ${f(top)}L${f(cx + wd)} ${f(bot)}`;
      for (let k = 5; k >= -5; k--) d += `L${f(cx + wd * k / 5.4)} ${f(bot - (k % 2 ? h * .035 : -h * .004))}`;
      s += `<path d="${d}L${f(cx - wd)} ${f(bot)}Z" fill="${i % 2 ? C.pine : "#274a40"}"/>`;
      for (let k = 0; k < 4; k++) s += `<ellipse cx="${f(cx + (r() * 2 - 1) * wd * .75)}" cy="${f(bot - h * .03 - r() * h * .05)}" rx="${f(h * .022 + r() * h * .012)}" ry="${f(h * .008)}" fill="${C.snow}" opacity=".88"/>`;
    }
    if (opt.lights) for (let k = 0; k < 34; k++) { const t = Math.sqrt(r()); s += `<circle class="bulb" style="--d:${f(r() * 3)}s" cx="${f(cx + (r() * 2 - 1) * h * .28 * t)}" cy="${f(base - h * .9 + t * h * .74)}" r="${f(h * .012)}" fill="${[C.glow, C.holly, "#fff4cf", "#ff8a7a"][k % 4]}"/>`; }
    if (opt.star) s += star(cx, base - h, h * .05, C.glow);
    return s;
  }
  const starPath = (cx, cy, R, r = R * .45, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return `${i ? "L" : "M"}${f(cx + Math.cos(a) * q)} ${f(cy + Math.sin(a) * q)}`; }).join("") + "Z";
  const star = (x, y, R, c) => `<path class="bulb" d="${starPath(x, y, R)}" fill="${c}" stroke="#fff3c4" stroke-width="${f(R * .1)}" stroke-linejoin="round"/>`;

  function windowAt(x, y, w, h, lit, r, arch) {
    const fill = lit ? ["#f6d98f", "#f2c978", "#fbe6ac"][r() * 3 | 0] : "#222f3c";
    const shape = arch ? `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`;
    return `<g class="win${lit ? " lit" : ""}" style="--d:${f(r() * 6)}s"><path d="${shape}" fill="${fill}" stroke="${C.snow}" stroke-width="2.6"/><path d="M${x + w / 2} ${y + 2}V${y + h}M${x} ${f(y + h * .36)}h${w}M${x} ${f(y + h * .68)}h${w}" stroke="${lit ? "#7b3a22" : C.frost}" stroke-width="1.3" fill="none"/><path d="M${x - 3} ${y + h + 2}q${w / 2 + 3} -5 ${w + 6} 0v3h${-w - 6}Z" fill="${C.snow}"/></g>`;
  }
  /* o: x,y(base),w,h,color,roof: gable|flat|spire, door, seed */
  function house(o) {
    const { x, y, w, h, c = C.red, roof = "gable", seed = 11 } = o; const r = rnd(seed); const top = y - h; let s = "";
    const rh = roof === "spire" ? w * 1.5 : w * .52;
    if (o.chimney !== undefined && o.chimney) s += `<rect x="${x + w * .74}" y="${f(top - rh * .62)}" width="${f(w * .12)}" height="${f(rh * .62)}" fill="${C.wine}"/><path d="M${x + w * .72} ${f(top - rh * .62)}q${w * .08} -10 ${w * .16} 0v7h${-w * .16}Z" fill="${C.snow}"/><g class="smoke"><circle cx="${x + w * .8}" cy="${f(top - rh * .62 - 18)}" r="7" fill="${C.frost}" opacity=".35"/><circle cx="${x + w * .86}" cy="${f(top - rh * .62 - 36)}" r="10" fill="${C.frost}" opacity=".22"/></g>`;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${c}"/>`;
    for (let i = 0; i < 16; i++) s += `<path d="M${f(x + r() * w)} ${f(top + r() * h)}v${f(12 + r() * 40)}" stroke="${r() > .5 ? "#fff" : "#000"}" stroke-width="${f(2 + r() * 5)}" opacity=".07" stroke-linecap="round"/>`;
    if (roof === "flat") {
      s += `<path d="M${x - 8} ${top + 4}q0-26 ${w * .3}-26q${w * .25}-14 ${w * .5}-2q${w * .28}-2 ${w * .2 + 16} 28Z" fill="${C.snow}"/>`;
      for (let i = 0; i < w / 14; i++) s += `<circle cx="${x + i * 14 + 4}" cy="${top + 5}" r="6.5" fill="${C.snow}"/>`;
    } else {
      const ax = x + w / 2, ay = top - rh;
      s += `<path d="M${x} ${top + 2}L${ax} ${f(ay)}L${x + w} ${top + 2}Z" fill="${c}"/><path d="M${x - 11} ${top + 7}L${ax} ${f(ay - 5)}L${x + w + 11} ${top + 7}" fill="none" stroke="${C.snow}" stroke-width="${roof === "spire" ? 11 : 14}" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (roof === "spire") s += `<path d="M${x + 4} ${top}L${ax} ${f(ay + 4)}L${x + w - 4} ${top}Z" fill="${C.snow}"/><path d="M${ax} ${f(ay + 4)}L${x + w - 4} ${top}H${ax}Z" fill="${C.frost}"/>`;
      else { for (let i = 1; i < 11; i++) { const t = i / 11; const px = t < .5 ? x + w * t : x + w * t, py = top + 12 - (1 - Math.abs(t - .5) * 2) * rh; s += `<circle cx="${f(px)}" cy="${f(py + 5)}" r="2.6" fill="${C.gold}"/>`; } s += windowAt(f(ax - w * .08), f(top - rh * .52), f(w * .16), f(rh * .34), r() > .3, r, true); }
    }
    const cols = o.cols || Math.max(2, Math.round(w / 52)), rows = Math.max(1, Math.floor((h - 70) / 54)), gx = w / cols, ww = Math.min(30, gx * .56);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const v = r() > .2, key = `${i},${j}`; s += windowAt(f(x + gx * i + (gx - ww) / 2), top + 18 + j * 54, f(ww), 36, key === o.dark ? false : key === o.lit ? true : v, rnd(seed * 31 + i * 7 + j * 3 + 1), false); }
    if (o.door !== false) { const dx = x + w / 2 - 17, dc = o.door || C.slate; s += `<path d="M${dx} ${y}v-40q17-17 34 0v40Z" fill="${dc}" stroke="${C.snow}" stroke-width="3"/><path d="M${dx + 17} ${y - 46}v46" stroke="#0006" stroke-width="2"/><circle cx="${dx + 25}" cy="${y - 18}" r="2.4" fill="${C.gold}"/>`; if (o.wreath !== false) s += `<circle cx="${dx + 17}" cy="${y - 32}" r="8" fill="none" stroke="#4a7a52" stroke-width="5"/><circle cx="${dx + 17}" cy="${y - 24}" r="3.4" fill="${C.holly}"/>`; s += `<path d="M${dx - 8} ${y}h50v5h-50Z" fill="${C.frost}"/>`; }
    return `<g>${s}</g>`;
  }
  function person(x, y, coat, s = 1, hat = C.holly, wave) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="walker"><path d="M-5-2l-4 16M5-2l5 16" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/><path d="M-11 2Q-10-30 0-31Q10-30 12 2Z" fill="${coat}"/><path d="M-8-22l-11 12M8-22l${wave ? "13-14" : "11 12"}" stroke="${coat}" stroke-width="5" stroke-linecap="round"/><circle cy="-39" r="7.5" fill="#e8b996"/><path d="M-9-42q9-13 18 0q-9-3-18 0Z" fill="${hat}"/><circle cy="-50" r="3.4" fill="${C.snow}"/><path d="M-6-31q6 5 12 0l2 9" stroke="${C.snow}" stroke-width="3" fill="none"/></g></g>`;
  }
  const snowman = (x, y) => `<g transform="translate(${x} ${y})"><circle cy="-16" r="19" fill="${C.snow}"/><circle cy="-44" r="13" fill="${C.snow}"/><path d="M-14-54h28l-5-3v-14h-18v14Z" fill="${C.ink}"/><path d="M0-43l16 3-16 3Z" fill="#e8822f"/><circle cx="-5" cy="-48" r="2" fill="${C.ink}"/><circle cx="5" cy="-48" r="2" fill="${C.ink}"/><path d="M-12-34q12 8 24 0l5 14" stroke="${C.holly}" stroke-width="5" fill="none"/></g>`;
  const lamp = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0v-78" stroke="${C.ink}" stroke-width="5"/><circle cy="-90" r="34" fill="${C.glow}" opacity=".16"/><path d="M-11-78h22l-4-22h-14Z" fill="${C.glow}" stroke="${C.ink}" stroke-width="3"/><path d="M-12-101q12-11 24 0Z" fill="${C.snow}"/></g>`;
  const gift = (x, y, s, c, ribbon) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-34" width="44" height="34" rx="3" fill="${c}"/><path d="M0-34v34M-22-20h44" stroke="${ribbon}" stroke-width="6"/><path d="M0-34q-20-22-5-18t5 18q15-22 20-12t-20 12" fill="${ribbon}"/></g>`;

  const DIFF = { moon: [150, 92, 52], spire: [716, 62, 44], chimney: [420, 335, 48], tree: [500, 480, 62], house: [146, 410, 75], person: [775, 730, 50], gift: [880, 748, 40], snowman: [345, 725, 52], lamp: [1085, 690, 60], berry: [1145, 388, 48], wreath: [610, 724, 28], window: [1005, 551, 30], hat: [690, 705, 34] };
  function village(d = {}, opt = {}) {
    const W = 1200, Hh = 800;
    let s = `<rect width="${W}" height="${Hh}" fill="${C.night}"/>${snowDots(230, W, 520, 7)}`;
    if (!d.moon) s += `<circle cx="150" cy="92" r="34" fill="#f6e8c0"/><circle cx="168" cy="80" r="30" fill="${C.night}"/>`;
    // back foliage
    [[60, 400, 270, -14, C.sage, 3], [250, 330, 230, 10, C.leaf, 4], [435, 330, 210, -8, C.sage, 5], [560, 340, 170, 18, C.leaf, 6], [860, 350, 280, -10, C.sage, 7], [985, 330, 250, 14, C.frost, 8], [1165, 420, 290, 8, C.sage, 12], [330, 420, 200, -30, C.pine, 13]].forEach((b) => (s += branch(...b)));
    s += holly(120, 190, 10, 1.25, 5) + holly(335, 258, -40, 1, 8) + holly(870, 270, 30, 1.1, 11);
    if (!d.berry) s += holly(1138, 385, -10, 1.15, 14); else s += hollyLeaf(1138, 385, -150, 1.1);
    s += pine(455, 480, 250, { lights: 1 }) + pine(800, 500, 300) + pine(250, 470, 190);
    // back row
    s += house({ x: -30, y: 470, w: 110, h: 170, c: C.slate, seed: 4 });
    s += house({ x: 90, y: 500, w: 112, h: 220, c: d.house ? C.slate : C.red, seed: 5, chimney: 1 });
    s += house({ x: 680, y: 400, w: 72, h: 200, c: C.wine, roof: "spire", seed: 6, door: false, cols: 1 });
    if (!d.spire) s += star(716, 60, 17, C.glow);
    s += house({ x: 975, y: 485, w: 175, h: 205, c: C.wine, seed: 7, roof: "flat" });
    s += `<path d="M-20 500Q150 450 330 505T700 470T1220 480V560H-20Z" fill="${C.frost}"/>`;
    // middle row
    s += house({ x: 300, y: 560, w: 150, h: 190, c: C.red, seed: 8, chimney: !d.chimney });
    s += house({ x: 450, y: 570, w: 105, h: 100, c: C.wine, seed: 9, roof: "flat", door: false });
    s += pine(500, 600, d.tree ? 105 : 170, { lights: 1 });
    s += house({ x: 578, y: 575, w: 168, h: 245, c: C.red, seed: 10 });
    s += pine(805, 590, 260, { lights: 1, star: 1 }) + pine(885, 590, 130);
    s += holly(255, 560, 20, .9, 19) + holly(930, 575, -30, .95, 22);
    s += `<path d="M-20 585Q220 540 460 595T900 575T1220 590V700H-20Z" fill="#dde3e3"/>`;
    // front row
    s += house({ x: 20, y: 720, w: 145, h: 120, c: C.red, seed: 12 });
    s += house({ x: 200, y: 705, w: 110, h: 205, c: C.slate, seed: 13, chimney: 1 });
    s += house({ x: 376, y: 705, w: 150, h: 120, c: C.slate, seed: 14, roof: "flat", door: C.red });
    s += house({ x: 535, y: 755, w: 150, h: 250, c: C.red, seed: 15, wreath: !d.wreath, door: C.slate });
    s += house({ x: 940, y: 715, w: 130, h: 200, c: C.red, seed: 16, dark: d.window ? "1,0" : "", lit: "1,0" });
    s += house({ x: 1085, y: 730, w: 140, h: 235, c: C.slate, seed: 17 });
    s += `<path d="M-20 735Q260 700 520 752T1000 724T1220 735V820H-20Z" fill="${C.snow}"/>`;
    const r = rnd(33); for (let i = 0; i < 90; i++) s += `<ellipse cx="${f(r() * W)}" cy="${f(745 + r() * 55)}" rx="${f(4 + r() * 16)}" ry="1.6" fill="${C.frost}"/>`;
    s += holly(12, 705, 40, 1, 25) + holly(1180, 640, -60, 1.1, 28);
    s += pine(165, 770, 105);
    if (!d.snowman) s += snowman(345, 760);
    if (!d.lamp) s += lamp(1085, 765);
    s += person(465, 762, C.holly, 1.35, C.wine, 1) + person(502, 768, C.slate, .95, C.gold);
    s += person(690, 752, "#5b6b4f", 1.2, d.hat ? C.holly : C.gold) + (d.person ? "" : person(775, 770, C.slate, 1.35, C.ink)) + person(822, 765, C.red, 1.4, C.snow, 1);
    if (!d.gift) s += gift(880, 770, 1, C.holly, C.glow);
    s += snowDots(110, W, Hh, 91, 3.4);
    return xml(`<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="${opt.fit || "xMidYMax slice"}" xmlns="http://www.w3.org/2000/svg" class="village-svg" role="img" aria-label="دهکده‌ی برفی با خونه‌های قرمز">${s}</svg>`);
  }

  /* ---------- flat hand-drawn icons (100×100) ---------- */
  const K = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  const I = {
    star: `<path d="${starPath(50, 52, 44, 20)}" fill="${C.glow}" ${K}/>`,
    snowflake: `<g stroke="${C.snow}" stroke-width="6" stroke-linecap="round" fill="none">${[0, 60, 120].map((a) => `<path transform="rotate(${a} 50 50)" d="M50 8v84M50 24l-12-10M50 24l12-10M50 76l-12 10M50 76l12 10"/>`).join("")}</g>`,
    tree: `<path d="M50 6 72 36H62l18 24H68l20 24H12l20-24H20l18-24H28Z" fill="#2f6b4c" ${K}/><path d="M43 84h14v12H43Z" fill="#7a4a2c" ${K}/><circle cx="44" cy="42" r="5" fill="${C.holly}"/><circle cx="60" cy="62" r="5" fill="${C.glow}"/><circle cx="36" cy="70" r="5" fill="${C.snow}"/><path d="${starPath(50, 11, 10)}" fill="${C.glow}" ${K}/>`,
    bell: `<path d="M50 14c-22 0-24 20-25 38-1 12-8 18-12 24h74c-4-6-11-12-12-24-1-18-3-38-25-38Z" fill="${C.gold}" ${K}/><circle cx="50" cy="86" r="8" fill="${C.glow}" ${K}/><path d="M50 16 28 6v18ZM50 16 72 6v18Z" fill="${C.holly}" ${K}/><circle cx="50" cy="16" r="6" fill="${C.holly}" ${K}/>`,
    gift: `<path d="M14 42h72v50H14Z" fill="${C.holly}" ${K}/><path d="M8 28h84v16H8Z" fill="${C.red}" ${K}/><path d="M43 28h14v64H43Z" fill="${C.glow}" ${K}/><path d="M50 28C30 28 22 6 36 8s14 20 14 20 0-18 14-20 6 20-14 20Z" fill="${C.glow}" ${K}/>`,
    candy: `<path d="M36 92V34c0-34 46-34 42 0" fill="none" stroke="${C.ink}" stroke-width="19" stroke-linecap="round"/><path d="M36 92V34c0-34 46-34 42 0" fill="none" stroke="${C.snow}" stroke-width="12" stroke-linecap="round"/><path d="M36 92V34c0-34 46-34 42 0" fill="none" stroke="${C.holly}" stroke-width="12" stroke-dasharray="9 11"/>`,
    candle: `<path class="flame" d="M50 6c12 14 12 28 0 30-12-2-12-16 0-30Z" fill="#ffb13d" ${K}/><path d="M38 38h24v46H38Z" fill="${C.snow}" ${K}/><path d="M38 38q6 16 10 2" fill="${C.frost}"/><path d="M20 84h60q-4 12-30 12t-30-12Z" fill="${C.gold}" ${K}/>`,
    pomegranate: `<path d="M50 24c26 0 38 18 38 36 0 22-17 34-38 34S12 82 12 60c0-18 12-36 38-36Z" fill="${C.red}" ${K}/><path d="M36 28 34 8l9 9 7-12 7 12 9-9-2 20Z" fill="${C.wine}" ${K}/><path d="M26 56q4-18 20-22" stroke="#ff8f86" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    watermelon: `<path d="M6 34h88C92 68 74 90 50 90S8 68 6 34Z" fill="#2f7a46" ${K}/><path d="M13 34h74c-3 28-19 46-37 46S16 62 13 34Z" fill="${C.snow}"/><path d="M19 34h62c-3 22-16 39-31 39S22 56 19 34Z" fill="${C.holly}"/>${[[33, 45], [50, 42], [67, 46], [42, 58], [59, 59], [50, 67]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4" fill="${C.ink}"/>`).join("")}`,
    house: `<path d="M20 44h60v48H20Z" fill="${C.red}" ${K}/><path d="M10 48 50 12l40 36" fill="none" stroke="${C.ink}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 48 50 12l40 36" fill="none" stroke="${C.snow}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 92V68q8-9 16 0v24Z" fill="${C.slate}" ${K}/><path d="M27 54h12v14H27ZM61 54h12v14H61Z" fill="${C.glow}" ${K}/>`,
    book: `<path d="M12 18q22-8 38 6 16-14 38-6v66q-22-8-38 6-16-14-38-6Z" fill="${C.snow}" ${K}/><path d="M50 24v66" ${K}/><path d="M20 34q12-3 22 3M20 48q12-3 22 3M20 62q12-3 22 3M58 37q10-6 22-3M58 51q10-6 22-3" stroke="${C.sage}" stroke-width="3" fill="none"/><path d="M66 20v28l7-7 7 7V18" fill="${C.holly}"/>`,
    mail: `<path d="M8 24h84v56H8Z" fill="${C.snow}" ${K}/><path d="M8 26 50 58 92 26" fill="none" ${K}/><path d="M50 72c-16-9-14-24-4-22 3 1 4 4 4 4s1-3 4-4c10-2 12 13-4 22Z" fill="${C.holly}"/>`,
    cookie: `<path d="M50 6c14 0 20 10 20 18 0 5-2 9-4 11l22 3c11 2 10 17-1 17l-19 2 12 25c4 11-11 18-17 9L50 72 37 91c-6 9-21 2-17-9l12-25-19-2c-11 0-12-15-1-17l22-3c-2-2-4-6-4-11 0-8 6-18 20-18Z" fill="#b4692f" ${K}/><circle cx="43" cy="21" r="3" fill="${C.snow}"/><circle cx="57" cy="21" r="3" fill="${C.snow}"/><path d="M42 29q8 7 16 0" stroke="${C.snow}" stroke-width="3" fill="none"/><circle cx="50" cy="48" r="4" fill="${C.holly}"/><circle cx="50" cy="61" r="4" fill="${C.glow}"/>`,
    film: `<path d="M12 36h76v52H12Z" fill="${C.slate}" ${K}/><path d="M12 36 82 14l6 18-70 22Z" fill="${C.snow}" ${K}/><path d="m26 32 14 14M45 26l14 14M63 20l14 14" stroke="${C.ink}" stroke-width="7"/><path d="m42 52 22 12-22 12Z" fill="${C.glow}"/>`,
    music: `<path d="M38 74V20l46-10v54" fill="none" ${K}/><path d="M38 32l46-10" ${K}/><ellipse cx="26" cy="76" rx="15" ry="12" fill="${C.holly}" ${K}/><ellipse cx="72" cy="66" rx="15" ry="12" fill="${C.holly}" ${K}/>`,
    mug: `<path d="M72 44h8c16 0 14 28-6 28h-4" fill="none" ${K}/><path d="M16 36h58v40q0 16-18 16H34q-18 0-18-16Z" fill="${C.holly}" ${K}/><path d="M16 36q29 12 58 0" fill="#6b3a24" ${K}/><g class="steam" stroke="${C.frost}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M32 26q-8-9 0-18"/><path d="M48 26q-8-9 0-18"/><path d="M63 26q-8-9 0-18"/></g><path d="${starPath(45, 64, 12)}" fill="${C.snow}"/>`,
    suitcase: `<path d="M36 28V16h28v12" fill="none" ${K}/><rect x="10" y="28" width="80" height="62" rx="9" fill="#a8622f" ${K}/><path d="M28 28v62M72 28v62" stroke="#6d3b1b" stroke-width="7"/><circle cx="50" cy="52" r="11" fill="${C.snow}" ${K}/><path d="M40 70l22 4-4 12-20-5Z" fill="${C.holly}" ${K}/><path d="${starPath(50, 52, 7)}" fill="${C.holly}"/>`,
    firework: `${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 50 50)" d="M50 32V8" stroke="${[C.glow, C.holly, C.snow][i % 3]}" stroke-width="6" stroke-linecap="round"/>`).join("")}<path d="${starPath(50, 50, 14)}" fill="${C.glow}" ${K}/>`,
    holly: `<g transform="translate(50 50) scale(.5) translate(-50 -50)">${holly(50, 50, 0, 1.5, 4)}</g>`,
    mitten: `<path d="M34 70V34c0-30 40-30 40 0v36ZM34 48c-4-14-24-8-18 8l18 18" fill="${C.holly}" ${K}/><path d="M30 70h48v22H30Z" fill="${C.snow}" ${K}/><path d="${starPath(54, 44, 13)}" fill="${C.snow}"/>`,
    moon: `<path d="M64 8C20 12 10 66 48 88c18 10 34 4 42-6-48 6-66-42-26-74Z" fill="#f6e3a8" ${K}/><circle cx="38" cy="50" r="3" fill="${C.ink}"/><circle cx="34" cy="62" r="5" fill="#f08f7e"/>`,
    teapot: `<path d="M26 44c-12-4-12-18-22-20 2 16 6 38 24 42Z" fill="${C.gold}" ${K}/><path d="M74 42c26-8 26 28-2 28" fill="none" ${K}/><path d="M24 50q4-18 28-18t28 18q6 38-28 38T24 50Z" fill="${C.gold}" ${K}/><path d="M36 32q16-12 32 0Z" fill="${C.glow}" ${K}/><circle cx="52" cy="20" r="6" fill="${C.glow}" ${K}/>`,
    heart: `<path d="M50 90C0 60 6 20 28 16c14-2 20 8 22 14 2-6 8-16 22-14 22 4 28 44-22 74Z" fill="${C.holly}" ${K}/><path d="M22 38q2-12 14-13" stroke="#ff9a8f" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    search: `<circle cx="42" cy="42" r="28" fill="#cfe8f2" ${K}/><path d="m63 63 28 28" stroke="${C.ink}" stroke-width="14" stroke-linecap="round"/><path d="M26 40q3-14 16-15" stroke="${C.snow}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    trophy: `<path d="M28 20H10c0 24 10 30 24 30M72 20h18c0 24-10 30-24 30" fill="none" ${K}/><path d="M28 10h44v28c0 36-44 36-44 0Z" fill="${C.glow}" ${K}/><path d="M43 62h14v16H43ZM30 78h40v14H30Z" fill="${C.gold}" ${K}/><path d="${starPath(50, 34, 13)}" fill="${C.holly}"/>`,
    fire: `<path d="M52 6c4 22 32 28 28 56-2 18-14 30-30 30S20 80 20 62c0-14 8-20 12-30 2 10 8 12 8 12C38 28 46 18 52 6Z" fill="#e8662c" ${K}/><path d="M50 50c14 14 18 20 14 30-3 7-8 10-14 10s-14-4-14-14c0-10 12-12 14-26Z" fill="${C.glow}"/>`,
    wind: `<g stroke="${C.snow}" stroke-width="7" fill="none" stroke-linecap="round"><path d="M10 36h46c18 0 18-24 2-22"/><path d="M10 54h66c20 0 20 28 0 26"/><path d="M10 72h30"/></g><circle cx="78" cy="30" r="5" fill="${C.snow}"/><circle cx="26" cy="20" r="4" fill="${C.snow}"/>`,
    sled: `<path d="M10 44h56q18 0 20-22 8 4 8 14-2 28-28 32H20Z" fill="${C.holly}" ${K}/><path d="M8 82h66q16 0 18-14M28 68l-4 14M60 68l4 14" fill="none" ${K}/><path d="M22 54h40" stroke="${C.glow}" stroke-width="5"/>`,
    city: `<path d="M8 92V40h26v52M34 92V18h30v74M64 92V50h28v42" fill="${C.slate}" ${K}/>${[[16, 50], [16, 66], [42, 30], [52, 30], [42, 48], [52, 66], [72, 60], [80, 74]].map(([x, y]) => `<rect class="bulb" x="${x}" y="${y}" width="6" height="9" fill="${C.glow}"/>`).join("")}`,
    radio: `<path d="M28 30 70 6" ${K}/><rect x="8" y="30" width="84" height="60" rx="12" fill="${C.red}" ${K}/><circle cx="34" cy="60" r="18" fill="${C.snow}" ${K}/><path d="M62 46h20M62 58h20" stroke="${C.snow}" stroke-width="5"/><circle cx="72" cy="75" r="7" fill="${C.glow}" ${K}/>`,
    nuts: `<path d="M10 56h80q-4 36-40 36T10 56Z" fill="${C.gold}" ${K}/><ellipse cx="30" cy="46" rx="14" ry="11" fill="#a9703f" ${K}/><ellipse cx="68" cy="45" rx="15" ry="12" fill="#d9ad72" ${K}/><ellipse cx="49" cy="36" rx="12" ry="15" fill="#8d5a33" ${K}/><path d="M49 24v24M58 45q10-6 20 0" stroke="#5d3a20" stroke-width="3" fill="none"/>`,
    compass: `<circle cx="50" cy="50" r="40" fill="${C.snow}" ${K}/><path d="m50 18 11 32H39Z" fill="${C.holly}"/><path d="m50 82-11-32h22Z" fill="${C.slate}"/><circle cx="50" cy="50" r="5" fill="${C.glow}" ${K}/>`,
    pencil: `<path d="m16 70 50-54 18 18-52 52-24 8Z" fill="${C.glow}" ${K}/><path d="m58 24 18 18" ${K}/><path d="m16 70 18 16-26 8Z" fill="#e8c39a" ${K}/>`,
    flag: `<path d="M22 94V8" ${K}/><path d="M24 12q18-10 34 0t30 0v40q-14 10-30 0t-34 0Z" fill="${C.holly}" ${K}/><path d="${starPath(52, 31, 11)}" fill="${C.snow}"/>`,
  };
  const icon = (n, cls = "") => xml(`<svg class="ic ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${I[n] || I.star}</svg>`);
  const sprig = (cls = "", seed = 3) => `<svg class="deco-sprig ${cls}" viewBox="0 0 260 260" aria-hidden="true">${branch(120, 230, 190, -38, C.sage, seed)}${branch(150, 235, 170, 28, C.leaf, seed + 2)}${holly(128, 190, seed * 17, 1.15, seed)}</svg>`;
  return { C, xml, village, pine, holly, branch, star, starPath, icon, sprig, house, person, gift, DIFF, snowDots };
})();
