/* Original flat characters in the "navy outline" storybook style */
window.H = window.H || {};
H.chars = (function () {
  const L = "#1c2147", K = `stroke="${L}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, k = `stroke="${L}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  const wrap = (cls, vb, body, label) => H.art.xml(`<svg class="chr chr-${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${body}</svg>`);
  const circ = (list, fill) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${K}/>`).join("") + list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 2.5}" fill="${fill}"/>`).join("");
  const curl = (x, y, r, d = 1) => `<path d="M${x - r * .5 * d} ${y + r * .1}q${r * .1 * d} ${-r * .62} ${r * .62 * d} ${-r * .42}q${r * .42 * d} ${r * .22} ${r * .1 * d} ${r * .55}q${-r * .3 * d} ${r * .22} ${-r * .42 * d} ${-r * .08}" fill="none" stroke="#8a5a44" stroke-width="4" stroke-linecap="round"/>`;
  const pom = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-34C34-34 46-10 46 10C46 36 25 50 0 50S-46 36-46 10C-46-10-34-34 0-34Z" fill="#d62839" ${K}/><path d="M-17-31-21-54-8-43 0-58 8-43 21-54 17-31Z" fill="#9c1428" ${K}/><path d="M-30 4q2-22 18-28" stroke="#ff8b8f" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
  const holly = (x, y, s, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C-14-6-20-22-38-16-34-30-48-38-56-30-62-12-40 8 0 0ZM0 0C14-6 20-22 38-16 34-30 48-38 56-30 62-12 40 8 0 0Z" fill="#2f8f5b" ${k}/><circle cx="-7" cy="2" r="9" fill="#e5383b" ${k}/><circle cx="9" cy="3" r="9" fill="#e5383b" ${k}/><circle cx="1" cy="-9" r="9" fill="#e5383b" ${k}/></g>`;
  const star4 = (x, y, r, c) => `<path d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${c}" ${k}/>`;

  function santa() {
    return wrap("santa", "0 0 400 460", `
      <g class="c-sack"><path d="M300 190c52 20 80 90 66 150-10 40-60 56-104 36-28-30-30-110 10-160l4-26Z" fill="#b8793f" ${K}/><path d="M268 188q18 14 44 0" stroke="#ffc53d" stroke-width="10" fill="none"/><rect x="286" y="150" width="42" height="40" rx="6" fill="#2f55c4" ${K} transform="rotate(14 307 170)"/><path d="M262 168l-6-34q24-10 28 8" fill="#17855c" ${K}/></g>
      <path d="M132 372h50l-4 52h-66q-4-30 20-52ZM218 372h50q24 22 20 52h-66Z" fill="#23204a" ${K}/>
      <path d="M200 190c-80 0-104 88-108 196q108 32 216 0c-4-108-28-196-108-196Z" fill="#e5383b" ${K}/>
      <path d="M186 232v152h28V232" fill="#fff" ${k}/><path d="M94 376q106 34 212 0l2 24q-108 34-216 0Z" fill="#fff" ${K}/>
      <path d="M102 318q98 24 196 0l3 30q-101 26-202 0Z" fill="#23204a" ${K}/><rect x="176" y="320" width="48" height="38" rx="6" fill="#ffc53d" ${K}/><rect x="189" y="331" width="22" height="17" rx="3" fill="#23204a"/>
      <g class="c-wave"><path d="M118 232c-34-6-66-28-76-66l34-18c14 26 34 40 62 46Z" fill="#e5383b" ${K}/><path d="M34 168l40-24 12 18-38 24Z" fill="#fff" ${K}/><path d="M44 152c-26-6-30-42-8-48 2-14 18-14 22-2 18 4 20 36 4 46Z" fill="#17855c" ${K}/></g>
      <path d="M282 232c30 8 40 40 28 66l-34-6c8-16 0-30-14-38Z" fill="#e5383b" ${K}/><circle cx="292" cy="300" r="22" fill="#17855c" ${K}/>
      <circle cx="200" cy="146" r="66" fill="#f5c7a4" ${K}/>
      ${circ([[134, 182, 24], [150, 218, 28], [182, 244, 32], [220, 244, 32], [250, 218, 28], [266, 182, 24], [200, 224, 40]], "#fff")}
      <path d="M152 186q24-22 48-2 24-20 48 2-14 22-36 14-8-6-12-6t-12 6q-22 8-36-14Z" fill="#fff" ${K}/>
      <circle cx="200" cy="172" r="16" fill="#ee8f7d" ${k}/><ellipse cx="156" cy="160" rx="14" ry="9" fill="#ff8f8f" opacity=".7"/><ellipse cx="244" cy="160" rx="14" ry="9" fill="#ff8f8f" opacity=".7"/>
      <g class="c-eyes"><path d="M158 140q12-16 26 0M216 140q12-16 26 0" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/></g><path d="M150 122q18-14 38-4M212 118q20-10 38 4" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M196 188q4 12 16 4" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>
      <g class="c-hat" transform="translate(0 -20)"><path d="M134 102C146 38 206 6 262 34c34 18 52 50 58 88-24-22-42-30-52-24 2 4 4 8 4 12Z" fill="#e5383b" ${K}/><path d="M122 108q16-16 32-6q18-18 38-6q20-16 40-2q22-8 32 8q18 8 8 28q-16 14-34 4q-20 14-40 2q-20 14-40 0q-22 10-34-6q-12-12-2-22Z" fill="#fff" ${K}/><circle class="c-pom" cx="322" cy="134" r="24" fill="#fff" ${K}/></g>
      ${holly(240, 96, .5, 12)}`, "بابانوئل با کیسه‌ی کادو");
  }
  function naneh() {
    const flakes = [[40, 300, 12], [70, 380, 8], [352, 250, 10], [366, 360, 13], [34, 200, 7], [340, 150, 8]];
    return wrap("naneh", "0 0 400 460", `
      <path d="M146 418h44v26h-58q-2-18 14-26ZM210 418h44q16 8 14 26h-58Z" fill="#8f1226" ${K}/>
      <path d="M200 206c-66 0-96 78-122 218q122 40 244 0c-26-140-56-218-122-218Z" fill="#2f55c4" ${K}/>
      <path d="M94 372q106 34 212 0M106 332q94 26 188 0" stroke="#fff3dc" stroke-width="6" fill="none" stroke-dasharray="3 16" stroke-linecap="round"/><path d="M84 400q116 38 232 0" stroke="#ffc53d" stroke-width="14" fill="none"/>
      ${[[130, 300], [262, 290], [160, 356], [246, 356], [200, 322]].map(([x, y]) => star4(x, y, 11, "#fff3dc")).join("")}
      <path d="M200 208c-56 0-94 34-104 96 34 20 72 6 104-30 32 36 70 50 104 30-10-62-48-96-104-96Z" fill="#b3203a" ${K}/><path d="M116 296q30 8 56-24M284 296q-30 8-56-24" stroke="#ffc53d" stroke-width="8" fill="none" stroke-dasharray="2 14" stroke-linecap="round"/>
      <path d="M112 168c-2-84 36-124 88-124s90 40 88 124c0 40 18 62 34 74-40 18-82-2-94-24h-56c-12 22-54 42-94 24 16-12 34-34 34-74Z" fill="#17855c" ${K}/>
      ${[[140, 86], [200, 62], [260, 86], [128, 146], [272, 146], [140, 214], [262, 214]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff3dc"/>`).join("")}
      <circle cx="200" cy="152" r="60" fill="#f1c19c" ${K}/>
      <path d="M142 140c2-40 26-60 58-60s56 20 58 60c-26-2-46-14-58-34-12 20-32 32-58 34Z" fill="#eef1f8" ${K}/>
      <g class="c-eyes" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"><path d="M164 156q10-12 22 0M214 156q10-12 22 0"/></g>
      <g fill="none" ${k}><circle cx="175" cy="156" r="20"/><circle cx="225" cy="156" r="20"/><path d="M195 154q5-6 10 0"/></g>
      <ellipse cx="158" cy="180" rx="13" ry="8" fill="#ff8f8f" opacity=".75"/><ellipse cx="242" cy="180" rx="13" ry="8" fill="#ff8f8f" opacity=".75"/><path d="M180 188q20 18 40 0" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M196 172q4 6 9 0" stroke="${L}" stroke-width="3" fill="none"/>
      <g class="c-bowl"><path d="M148 296h104q-8 46-52 46t-52-46Z" fill="#4fc3d9" ${K}/><path d="M158 314q42 14 84 0" stroke="#fff3dc" stroke-width="5" fill="none" stroke-dasharray="2 10" stroke-linecap="round"/>${pom(176, 282, .52)}${pom(226, 284, .48)}</g>
      <circle cx="146" cy="302" r="18" fill="#f1c19c" ${K}/><circle cx="254" cy="302" r="18" fill="#f1c19c" ${K}/>
      <g class="c-sparks">${flakes.map(([x, y, r]) => star4(x, y, r, "#eef6ff")).join("")}</g>`, "ننه سرما با کاسه‌ی انار");
  }
  return { santa, naneh };
})();
