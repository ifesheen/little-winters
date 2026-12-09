// Pipe a heart → pour the batter → pop bubbles → swipe to flip → plate → syrup.
function Pancake(el, clock, replay) {
  el.className = "gingham";
  const tall = innerWidth < innerHeight;
  el.innerHTML = `<svg viewBox="${tall ? "250 0 500 700" : "180 0 640 680"}" overflow="visible"></svg>`;
  const svg = el.firstChild, to = CONFIG.to;
  const tip = H(el, "div", "tip");
  const say = t => { tip.textContent = t; };

  const daisy = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${Array.from({ length: 11 }, (_, i) => `<ellipse cy="-22" rx="8" ry="19" fill="#fffdf6" stroke="#e8d9c0" transform="rotate(${i * 33})"/>`).join("")}<circle r="12" fill="#f4b63c"/></g>`;
  const egg = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="32" ry="42" transform="rotate(${r} ${x} ${y})" fill="#e8a979" stroke="#c9845a" stroke-width="3"/><ellipse cx="${x - 10}" cy="${y - 16}" rx="8" ry="13" fill="#fff5"/>`;
  const blue = (x, y, r = 16) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4c569c"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 3.5}" fill="#9aa6e0"/><path d="M${x - 3} ${y - 3}l3 3 3-3" stroke="#2c3266" stroke-width="2" fill="none"/>`;
  const straw = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 22C-22 8-22-14-9-16Q0-16 0-11Q0-16 9-16C22-14 22 8 0 22Z" fill="#de4254"/><path d="M-11-16L0-9 11-16 2-16 0-25-2-16Z" fill="#4e9a5a"/><path d="M-9-3h1M7-2h1M0 6h1M-4 12h1M6 9h1" stroke="#ffdca0" stroke-width="2.4" stroke-linecap="round"/></g>`;

  G(svg, `
    <path d="M885 220q-60 40-48 150q55 32 110 0q14-110-48-150Z" fill="#e9dbe0" stroke="#c9aeb8" stroke-width="4"/><path d="M840 340q50 28 104 0v32q-52 32-104 0Z" fill="#c98f7c"/>
    <path d="M890 225q-10-80-40-150M890 225q10-90 55-140M890 225q-30-50-80-70M885 225q-5-60 8-110" stroke="#5f8a52" stroke-width="5" fill="none"/>
    ${daisy(848, 72, 1.1)}${daisy(948, 82, 1)}${daisy(808, 152, .8)}${daisy(896, 112, .75)}
    ${egg(860, 560, -25)}${egg(925, 515, 18)}${blue(120, 330)}${blue(150, 352)}${blue(118, 366, 13)}${straw(150, 590, 2, -20)}${straw(90, 520, 1.4, 30)}
    <path d="M830 450q18-30 46-22q-10 30-46 22ZM830 450q-32-8-30-32q28-2 30 32Z" fill="#6f9e62"/>
  `);

  const title = G(svg, `<rect x="345" y="22" width="310" height="40" rx="6" fill="#fffdf8"/><text x="500" y="50" text-anchor="middle" font-size="27" font-weight="700" fill="#5b3140">${CONFIG.from} made you a pancake, ${to}</text>`);
  const stepsG = G(svg);
  function stepper(i) {
    stepsG.innerHTML = `<rect x="380" y="72" width="240" height="28" rx="14" fill="#fffdf8"/>` +
      ["PIPE", "POUR", "FLIP", "PLATE"].map((s, k) => `${k === i ? `<rect x="${384 + k * 58.5}" y="76" width="54" height="20" rx="10" fill="#e8457f"/>` : ""}<text x="${411 + k * 58.5}" y="90" text-anchor="middle" style="font-family:Nunito,sans-serif" font-size="11" font-weight="800" fill="${k === i ? "#fff" : "#b99"}">${s}</text>`).join("");
  }

  const stove = G(svg, `
    <rect x="285" y="115" width="430" height="455" rx="34" fill="#fbf6f1" stroke="#e5d6ca" stroke-width="5"/>
    <g stroke="#4a4146" stroke-width="16" fill="none" stroke-linecap="round"><rect x="325" y="160" width="350" height="360" rx="44"/><path d="M325 340h50M625 340h50M500 160v45M500 475v45"/></g>
    <g class="pan"><path d="M590 430L720 590" stroke="#2f292c" stroke-width="30" stroke-linecap="round"/><path d="M635 486L722 592" stroke="#a8663c" stroke-width="40" stroke-linecap="round"/><path d="M645 492L715 578" stroke="#c98a58" stroke-width="10" stroke-linecap="round"/>
    <circle cx="500" cy="340" r="165" fill="#2f2b2f"/><circle cx="500" cy="340" r="146" fill="#47424a"/><circle cx="500" cy="340" r="134" fill="#3a363d"/><path d="M395 290a115 115 0 0 1 70-60" stroke="#fff3" stroke-width="12" fill="none" stroke-linecap="round"/></g>`);
  const food = G(svg);
  const HEART = "M500 410C380 335 410 245 462 262Q490 272 500 296Q510 272 538 262C590 245 620 335 500 410Z";
  const CX = 500, CY = 340;

  // 1. pipe
  let state = "pipe";
  stepper(0); say("♨ Tap the pan to pipe it");
  const guide = G(food, `<path d="${HEART}" fill="none" stroke="#fff6" stroke-width="3" stroke-dasharray="6 9"/>`);
  let heart, bottle, batter, cooked, bubbles = [], pouring = false, amount = 0;

  function pipe() {
    state = "busy"; say("drawing a heart for you…");
    guide.remove();
    heart = G(food, `<path d="${HEART}" fill="none" stroke="#d9884a" stroke-width="13" stroke-linecap="round"/>`);
    const path = heart.firstChild, len = path.getTotalLength();
    bottle = G(food, `<path d="M0 0L-7-18H7Z" fill="#d9884a"/><rect x="-17" y="-92" width="34" height="76" rx="12" fill="#f6efe8" stroke="#cfc0b4" stroke-width="3"/><rect x="-17" y="-60" width="34" height="22" fill="#eeb06f"/>`);
    path.style.strokeDasharray = len;
    clock.tween(2200, t => {
      path.style.strokeDashoffset = len * (1 - t);
      const p = path.getPointAtLength(len * t);
      bottle.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(18)`);
      if (Math.random() < .08) Sound.pop();
    }, () => { bottle.remove(); state = "pour"; stepper(1); say("♥ Press and hold to pour the batter"); });
  }

  // 2. pour
  function startPour() {
    pouring = true;
    batter ??= G(food, `<line x1="${CX}" y1="105" x2="${CX}" y2="${CY}" stroke="#fff1d6" stroke-width="15" stroke-linecap="round"/><circle cx="${CX}" cy="${CY}" r="0" fill="#fbe9c4" stroke="#f1d9a8" stroke-width="3"/>`);
    batter.firstChild.style.display = "";
  }
  function stopPour() { pouring = false; if (batter) batter.firstChild.style.display = "none"; }
  clock.loop(dt => {
    if (!pouring || state !== "pour") return;
    amount = Math.min(1, amount + dt * .5);
    batter.lastChild.setAttribute("r", 18 + amount * 100);
    if (amount >= 1) { stopPour(); makeBubbles(); }
  });
  function makeBubbles() {
    state = "bubbles"; say("♨ Pop the bubbles!");
    [[-45, -30], [40, -50], [8, 12], [-58, 38], [55, 35], [0, -68]].forEach(([dx, dy], i) => clock.wait(i * 300, () => {
      const b = G(food, `<circle cx="${CX + dx}" cy="${CY + dy}" r="24" fill="transparent"/><circle cx="${CX + dx}" cy="${CY + dy}" r="${9 + i % 3 * 2}" fill="#fff6de" stroke="#d7b273" stroke-width="2.5"/><circle cx="${CX + dx - 3}" cy="${CY + dy - 3}" r="3" fill="#fff"/>`, { cursor: "pointer" });
      bubbles.push(b);
      b.onpointerdown = e => {
        e.stopPropagation(); if (!b.isConnected) return;
        b.innerHTML = `<circle cx="${CX + dx}" cy="${CY + dy}" r="5" fill="#d6a55c"/>`; b.onpointerdown = null; b.dataset.p = 1; Sound.pop();
        if (bubbles.length === 6 && bubbles.every(x => x.dataset.p)) { state = "flip"; stepper(2); say("♨ ↑ Swipe up to flip"); spatula(); }
      };
    }));
  }
  let spat;
  function spatula() {
    spat = G(food, `<path d="M590 440L690 560" stroke="#a8663c" stroke-width="18" stroke-linecap="round"/><path d="M548 372l58 52-24 28-56-52q6-30 22-28Z" fill="#d39a5e" stroke="#9a6436" stroke-width="3"/>`);
  }

  // golden pancake with its heart
  const golden = () => `<circle r="120" fill="#e8a24e" stroke="#c57b2c" stroke-width="5"/><circle r="104" fill="#f2b862"/><g fill="#d98f3a" opacity=".5">${Array.from({ length: 24 }, (_, i) => `<circle cx="${Math.cos(i * 2.4) * Math.sqrt(i) * 19}" cy="${Math.sin(i * 2.4) * Math.sqrt(i) * 19}" r="${3 + i % 4}"/>`).join("")}</g><path d="${HEART}" transform="translate(${-CX} ${-CY})" fill="#d98638" fill-opacity=".35" stroke="#a8581f" stroke-width="12"/>`;

  // 3. flip
  function flip() {
    state = "busy"; say(""); tip.hidden = true;
    spat.remove(); food.innerHTML = "";
    cooked = G(food, "");
    Sound.chime();
    const pale = `<circle r="118" fill="#fbe9c4" stroke="#e6c387" stroke-width="5"/>`;
    clock.tween(1100, t => {
      const s = Math.cos(t * Math.PI * 3);
      const lift = Math.sin(t * Math.PI);
      cooked.innerHTML = t < .5 ? pale : golden();
      cooked.setAttribute("transform", `translate(${CX} ${CY - lift * 190}) scale(${1 + lift * .1} ${Math.max(.07, Math.abs(s))})`);
    }, () => {
      cooked.setAttribute("transform", `translate(${CX} ${CY})`);
      G(food, `<text x="500" y="215" text-anchor="middle" font-size="44" font-weight="700" fill="#fff">ta-da!</text>`);
      state = "plate"; tip.hidden = false; say("♨ Tap to plate it");
    });
  }

  // 4. plate
  let stack, syrupG, drips, jug, syrup = 0;
  function plate() {
    state = "busy"; stepper(3); tip.hidden = true;
    title.remove();
    clock.tween(800, t => {
      for (const g of [stove, food]) { g.setAttribute("transform", `translate(0 ${-ease(t) * 700})`); }
    }, () => { stove.remove(); food.remove(); });
    stack = G(svg, `<ellipse cx="500" cy="525" rx="200" ry="62" fill="#fdfaf7" stroke="#ddcfc8" stroke-width="5"/><ellipse cx="500" cy="516" rx="160" ry="44" fill="#f3ebe6"/>`);
    let layers = "";
    for (let i = 0; i < 6; i++) {
      const y = 495 - i * 34, o = (i % 2) * 8 - 4;
      layers += `<g transform="translate(${o} 0)"><path d="M378 ${y - 26}v24c0 22 54 38 122 38s122-16 122-38v-24Z" fill="#e9a655" stroke="#b9742c" stroke-width="3"/><path d="M382 ${y - 8}q118 42 236 0" stroke="#f8d596" stroke-width="9" fill="none"/><ellipse cx="500" cy="${y - 28}" rx="122" ry="36" fill="#dd9443" stroke="#b9742c" stroke-width="3"/></g>`;
    }
    G(stack, layers);
    G(stack, `<path d="M500 322C440 305 452 276 480 283Q495 286 500 297Q505 286 520 283C548 276 560 305 500 322Z" fill="#c9771f" stroke="#a55a14" stroke-width="3"/>`, { transform: "translate(-4 2)" });
    syrupG = G(stack);
    G(stack, `${straw(360, 520, 1.9, -35)}${straw(395, 543, 1.5, 20)}${straw(625, 528, 1.8, 40)}${blue(432, 552, 14)}${blue(576, 548, 14)}${blue(600, 557, 11)}<rect x="450" y="590" width="100" height="32" rx="4" fill="#fffdf8"/><text x="500" y="613" text-anchor="middle" font-size="24" font-weight="700" fill="#7a2c45">for ${to}</text>`);
    stack.animate([{ transform: "translateY(500px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 900, delay: 300, fill: "backwards", easing: "cubic-bezier(.2,1.2,.4,1)" });
    clock.wait(1300, () => {
      state = "syrup"; tip.hidden = false; say("♨ Drag over the pancake to pour syrup");
      drips = G(svg);
      jug = G(svg, `<line x1="0" y1="26" x2="0" y2="150" stroke="#c2610f" stroke-width="8" stroke-linecap="round" opacity="0"/><circle r="38" fill="#e8dcd6" stroke="#bba9a2" stroke-width="4"/><circle r="29" fill="#b4500f"/><path d="M36-6q34 0 22 30" stroke="#bba9a2" stroke-width="9" fill="none"/>`, { transform: "translate(660 300)" });
    });
  }

  const point = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return p; };
  function pourSyrup(p) {
    const over = p.x > 380 && p.x < 620;
    const y = Math.min(p.y, 230);
    jug.setAttribute("transform", `translate(${p.x} ${y})`);
    jug.firstChild.setAttribute("opacity", over ? 1 : 0);
    jug.firstChild.setAttribute("y2", Math.max(30, 302 - y));
    if (!over) return;
    syrup++;
    if (syrup % 3 === 0 && syrup < 150) {
      const x = clamp(p.x + (Math.random() - .5) * 40, 390, 610);
      const edge = 290 + 34 * Math.sqrt(Math.max(0, 1 - ((x - 500) / 122) ** 2));
      G(drips, "");
      G(syrupG, `<ellipse cx="${x}" cy="${296 + Math.random() * 22}" rx="${14 + Math.random() * 20}" ry="${7 + Math.random() * 6}" fill="#c2610f" opacity=".55"/>`);
      if (syrup % 9 === 0) {
        const drip = G(syrupG, `<path d="M${x} ${edge}v${24 + Math.random() * 100}" stroke="#c2610f" stroke-width="${7 + Math.random() * 6}" stroke-linecap="round" opacity=".85"/>`);
        drip.firstChild.animate([{ strokeDasharray: "0 200" }, { strokeDasharray: "200 200" }], { duration: 1200 });
      }
    }
    if (syrup === 110) toppings();
  }
  function toppings() {
    state = "done"; jug.remove(); tip.hidden = true;
    const flag = (x, y, text, art) => { const w = text.length * 8 + 22; return `<path d="M${x} 305V${y}" stroke="#c9a57a" stroke-width="3"/><rect x="${x - w / 2}" y="${y - 28}" width="${w}" height="30" rx="4" fill="#fffdf8" stroke="#e5d6ca"/><text x="${x}" y="${y - 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#5b3140">${text}</text>${art}`; };
    [flag(412, 220, "made with love", straw(430, 288, 1.8, -25)), flag(502, 175, "extra syrup for you", blue(480, 296, 13) + blue(515, 288, 14)), flag(594, 232, "eat it while it is warm", straw(574, 292, 1.5, 30) + blue(545, 308, 11))].forEach((s, i) => clock.wait(300 + i * 500, () => {
      Sound.pop();
      G(svg, s).animate([{ transform: "translateY(-120px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 600, easing: "cubic-bezier(.3,1.4,.5,1)" });
    }));
    clock.wait(3000, () => {
      svg.animate([{ transform: "none" }, { transform: tall ? "translateY(-16%)" : "translateX(-19%)" }], { duration: 800, fill: "forwards", easing: "ease-in-out" });
      const card = H(el, "div", "letter", `<small>A pancake for ${to}</small><h3>Dear ${to},</h3><p>${CONFIG.pancakeLetter}</p><em>love, ${CONFIG.from}</em><button>Play again</button>`);
      $("button", card).onclick = replay;
      Sound.chime();
    });
  }

  let down = null;
  el.onpointerdown = e => {
    if (e.target.closest("button")) return;
    down = { x: e.clientX, y: e.clientY };
    if (state === "pipe") pipe();
    else if (state === "pour") startPour();
    else if (state === "plate") plate();
    else if (state === "syrup") pourSyrup(point(e));
  };
  el.onpointermove = e => {
    if (state === "syrup" && (down || e.pointerType === "mouse")) pourSyrup(point(e));
    if (state === "flip" && down && down.y - e.clientY > 45) { down = null; flip(); }
  };
  el.onpointerup = el.onpointercancel = () => { down = null; stopPour(); };
}
