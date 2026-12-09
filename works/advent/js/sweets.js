// Pull the ribbon, lift the lid, tap the treats, read the letter.
function Sweets(el, clock, replay) {
  el.className = "checks-pink";
  const tall = innerWidth < innerHeight;
  el.innerHTML = `<svg viewBox="${tall ? "250 40 500 640" : "170 30 660 600"}" overflow="visible"></svg>`;
  const svg = el.firstChild;
  const tip = H(el, "div", "tip", "pull the ribbon");
  const to = CONFIG.to;

  const berry = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 12C-12 4-12-8-5-9Q0-9 0-6Q0-9 5-9C12-8 12 4 0 12Z" fill="#e8546c"/><path d="M-6-9L0-5 6-9 1-9 0-14-1-9Z" fill="#4e9a5a"/><path d="M-4-2h1M3-1h1M0 4h1" stroke="#ffe3a6" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const bowl = (x, y, color, dots) => {
    let s = `<g transform="translate(${x} ${y})"><circle r="58" fill="#fff" stroke="#e3b9c6" stroke-width="4"/><circle r="46" fill="#f7dbe2"/>`;
    for (let i = 0; i < 38; i++) { const a = i * 2.4, r = Math.sqrt(i) * 6.6; s += dots === "berry" ? (i < 15 ? berry(Math.cos(i * 2.4) * Math.sqrt(i) * 10, Math.sin(i * 2.4) * Math.sqrt(i) * 10, 1, i * 40) : "") : `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r}" r="8" fill="${color}" stroke="#0002"/><circle cx="${Math.cos(a) * r - 2}" cy="${Math.sin(a) * r - 3}" r="2" fill="#fff7"/>`; }
    return s + "</g>";
  };
  const bottle = (x, y, color, label) => `<g transform="translate(${x} ${y})"><rect x="-18" y="-112" width="36" height="24" rx="6" fill="#b8455a"/><path d="M-20-90h40l22 30v140q0 16-16 16h-52q-16 0-16-16V-60Z" fill="${color}" stroke="#0002" stroke-width="3"/><rect x="-32" y="-14" width="64" height="62" rx="10" fill="#fff6ee"/>${label}<path d="M-30-50v110" stroke="#fff6" stroke-width="7" stroke-linecap="round"/></g>`;

  G(svg, `
    ${bottle(40, 150, "#d94862", berry(0, 16, 1.7))}${bottle(135, 140, "#e8954a", `<path d="M0 17a8 8 0 1 1 8-8a15 15 0 1 1-17-14" stroke="#c9702a" stroke-width="5" fill="none"/>`)}
    ${bowl(45, 330, "#5a3328")}${bowl(155, 345, "#fdeef0")}${bowl(40, 465, "", "berry")}${bowl(150, 480, "#5b62b8")}
    <g transform="translate(895 190)"><path d="M-48-50h96l-18 120q-30 18-60 0Z" fill="#f8b4c6" stroke="#fff" stroke-width="6"/><path d="M0 78v50M-36 132q36-14 72 0" stroke="#d6c3cf" stroke-width="8" fill="none"/><path d="M-52-52q4-34 30-26q8-28 36-12q30-6 36 38Z" fill="#fff8f4"/><path d="M12-62L46-150" stroke="#fff" stroke-width="12"/><path d="M12-62L46-150" stroke="#e8546c" stroke-width="12" stroke-dasharray="9 9"/>${berry(-14, -86, 1.8)}</g>
    <g transform="translate(900 440)"><path d="M-40-30h80q16 10 16 40v35q0 20-20 20h-72q-20 0-20-20V10q0-30 16-40Z" fill="#f0a53a" stroke="#fff8" stroke-width="5"/><rect x="-46" y="-48" width="92" height="22" rx="6" fill="#c98a5a"/><rect x="-30" y="4" width="60" height="34" rx="8" fill="#fff3dc"/><text x="0" y="28" text-anchor="middle" font-size="22" fill="#9a5a14">honey</text></g>
  `);

  // box base with three treats
  const donut = `<ellipse cy="14" rx="52" ry="48" fill="#e5ab68"/><path d="M-50 6C-52-48 52-48 50 6q-8 18-18 6q-10 22-22 8q-12 20-24 4q-16 14-22-4q-12 6-14-14Z" fill="#f48fb1"/><ellipse cy="2" rx="15" ry="12" fill="#fbe7ee" stroke="#e5ab68" stroke-width="4"/><path d="M-38-6q12 14 24-6t26 4t24-8M-30 24q14 10 28 0t30 2" stroke="#5a3328" stroke-width="5" fill="none" stroke-linecap="round"/><g stroke-width="4" stroke-linecap="round"><path d="M-30-22l7 3M8-28l6-4M28-10l3 7" stroke="#fff"/><path d="M-12-26l3 7M32 8l-7 3M-36 12l6 4" stroke="#ffd45c"/></g>`;
  const crepe = `<path d="M-48-34Q0-70 48-34L8 66Q0 74-8 66Z" fill="#f2c27a" stroke="#c98b44" stroke-width="3"/><path d="M-48-34Q-4-26 22 34" stroke="#c98b44" stroke-width="3" fill="none"/><path d="M-34-34q10-30 32-12q22-22 38 10q-34 18-70 2Z" fill="#fff8ef"/>${berry(-14, -36, 2, -20)}${berry(18, -30, 1.8, 25)}<path d="M-36-22q16 26 30 6t30 10" stroke="#8a4a28" stroke-width="5" fill="none"/>`;
  const cone = `<path d="M-34-2L0 74 34-2Z" fill="#e0a45a"/><path d="M-27 12L12 48M-14-2L24 24M27 12L-12 48M14-2L-24 24" stroke="#b5762e" stroke-width="3"/><circle cy="-18" r="36" fill="#f7a8bd"/><path d="M-36-12q6 20 18 4q8 18 20 4q10 18 22 0q10 8 12-8" fill="#f7a8bd"/><path d="M-30-30q30-30 56 2q-16 4-16 22q-10-16-20 0q-6-18-20-24Z" fill="#fff6f0"/><path d="M-8-46q14 8 6 20t8 24" stroke="#c9304c" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="2" cy="-56" r="11" fill="#d3203f"/><path d="M2-66q4-14 16-16" stroke="#3f7a3a" stroke-width="3" fill="none"/>`;

  const base = G(svg, `<rect x="262" y="318" width="476" height="214" rx="16" fill="#f7b6c8" stroke="#e68aa6" stroke-width="5"/><rect x="278" y="334" width="444" height="182" rx="8" fill="#e99ab0"/>`);
  const treats = [donut, crepe, cone].map((art, i) => {
    const x = 352 + i * 148;
    const g = G(base, `<path d="M${x - 68} 342l20 8 26-10 24 12 28-10 24 8 14-6-6 166H${x - 62}Z" fill="#fff3f6"/><g transform="translate(${x} 422)"><g class="treat">${art}</g></g>`, { cursor: "pointer" });
    return { g, x, done: false };
  });

  // lid: sits on the box, then hinges back
  const dots = () => { let s = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) s += berry(300 + c * 66 + (r % 2) * 32, 350 + r * 48, .85, (c * 37 + r * 50) % 60 - 30); return s; };
  const label = `<circle cx="352" cy="468" r="50" fill="#fff9f7"/><g font-size="24" font-weight="700" fill="#7a2c45" text-anchor="middle"><text x="352" y="454">A sweet</text><text x="352" y="474">box for</text><text x="352" y="494">${to}</text></g>`;
  const lid = G(svg, `<rect x="262" y="318" width="476" height="214" rx="16" fill="#fbc5d4" stroke="#e68aa6" stroke-width="5"/>${dots()}${label}`, { cursor: "pointer" });

  const ribbon = G(svg, `
    <g fill="#fffaf2" stroke="#e6cdbd" stroke-width="2"><rect x="256" y="409" width="488" height="28"/><rect x="552" y="312" width="28" height="226"/>
    <path d="M566 422c-80-70-96 24 0 4c96 20 80-74 0-4Z"/><path d="M562 428l-48 82 18-4 8 16 36-90ZM572 428l54 76-18-1-5 18-42-88Z"/><circle cx="566" cy="424" r="13"/></g>`, { cursor: "grab" });

  let state = "ribbon", y0;
  function untie() {
    if (state !== "ribbon") return;
    state = "lid"; Sound.chime(); tip.textContent = "now lift the lid";
    clock.tween(800, t => { ribbon.setAttribute("transform", `translate(${ease(t) * 260} ${ease(t) * 120})`); ribbon.style.opacity = 1 - t; }, () => ribbon.remove());
  }
  function openLid() {
    if (state !== "lid") return;
    state = "treats"; Sound.chime(); tip.textContent = "tap the treats";
    clock.tween(900, t => {
      const k = ease(t), s = 1 - 2 * k; // flip around the top edge
      lid.innerHTML = "";
      if (s > 0) { G(lid, `<rect x="262" y="318" width="476" height="214" rx="16" fill="#fbc5d4" stroke="#e68aa6" stroke-width="5"/>${dots()}${label}`, { transform: `translate(0 ${318 * (1 - s)}) scale(1 ${Math.max(s, .01)})` }); }
      else {
        const h = Math.max(-s, .01) * 218;
        G(lid, `<path d="M262 322L284 ${322 - h}H716L738 322Z" fill="#fbc5d4" stroke="#e68aa6" stroke-width="5" stroke-linejoin="round"/>`);
        G(lid, dots(), { transform: `translate(40 ${322 - h}) scale(.92 ${h / 230}) translate(0 -320)` });
        if (k > .8) G(lid, label, { transform: "translate(-2 -300)", opacity: (k - .8) * 5 });
      }
      lid.style.pointerEvents = "none";
    });
  }
  ribbon.onclick = untie;
  ribbon.onpointerdown = e => { y0 = [e.clientX, e.clientY]; };
  el.onpointerup = e => { if (y0 && Math.hypot(e.clientX - y0[0], e.clientY - y0[1]) > 20) untie(); y0 = null; };
  lid.onclick = openLid;

  const spots = [[352, 556], [500, 590], [645, 556]];
  treats.forEach((t, i) => {
    t.g.onclick = () => {
      if (state !== "treats" || t.done) return;
      t.done = true; Sound.pop();
      const art = $(".treat", t.g);
      art.animate([{ transform: "scale(1)" }, { transform: "scale(1.18) rotate(-6deg)" }, { transform: "scale(1)" }], { duration: 500 });
      const text = CONFIG.sweetNotes[i], w = text.length * 8.6 + 26, [x, y] = spots[i];
      const note = G(svg, `<rect x="${x - w / 2}" y="${y - 20}" width="${w}" height="32" rx="5" fill="#fffdfb" stroke="#eab6c4"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="21" font-weight="700" fill="#7a2c45">${text}</text>`);
      note.animate([{ opacity: 0, transform: "translateY(-30px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" });
      if (treats.every(x => x.done)) { tip.remove(); clock.wait(1600, letter); }
    };
  });

  function letter() {
    if (!tall) svg.animate([{ transform: "none" }, { transform: "translateX(-18%)" }], { duration: 800, fill: "forwards", easing: "ease-in-out" });
    else svg.animate([{ transform: "none" }, { transform: "translateY(-17%)" }], { duration: 800, fill: "forwards", easing: "ease-in-out" });
    const card = H(el, "div", "letter", `<small>A sweet box for ${to}</small><h3>Dear ${to},</h3><p>${CONFIG.sweetLetter}</p><em>love, ${CONFIG.from}</em><button>Open it again</button>`);
    $("button", card).onclick = replay;
    Sound.chime();
  }
}
