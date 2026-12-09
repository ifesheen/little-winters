(() => {
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
// keyframes: [[beat, value], ...] with eased segments
const kf = (p, k) => {
  if (p <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++)
    if (p <= k[i][0]) return mix(k[i - 1][1], k[i][1], ease((p - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};

const card = $('card'), spin = $('spin');
const leaves = [...spin.querySelectorAll('.leaf')];
const faces = leaves.flatMap(l => [...l.querySelectorAll('.face')]);   // in reading order
const N = leaves.length;
const READ = 8.4, STEP = .75;                       // in "beats": where reading starts, and one page turn
const GATE = 2.6;                                   // the cover is not turned: its door opens and the reader walks in
const beatOf = n => n < 1 ? READ + n * GATE : READ + GATE + (n - 1) * STEP;   // the beat where view n rests

/* ---------- views: what the reader looks at ----------
   t = leaves turned, f = +1 / -1 centres the left / right page (portrait screens read one page at a time,
   except a wide picture across two pages, which is shown whole and smaller) */
function makeViews(portrait) {
  const v = [{ t: 0, f: 0, pages: [0] }];
  for (let k = 1; k < N; k++) {
    if (portrait && faces[2 * k - 1].classList.contains('spread')) v.push({ t: k, f: 0, pages: [2 * k - 1, 2 * k], wide: true });
    else if (portrait) v.push({ t: k, f: 1, pages: [2 * k - 1] }, { t: k, f: -1, pages: [2 * k] });
    else v.push({ t: k, f: 0, pages: [2 * k - 1, 2 * k] });
  }
  v.push({ t: N, f: 0, pages: [2 * N - 1] });
  return v;
}

/* ---------- the moving pictures ---------- */
const COVER = $('c-cover').dataset.crop.split(' ').map(Number);
const pictures = [...spin.querySelectorAll('canvas')].map(canvas => {
  const crop = canvas.dataset.crop.split(' ').map(Number);
  const ratio = Number(canvas.dataset.ratio) || (canvas.closest('.oval') ? 4 / 3 : 1.38);
  const scene = canvas.dataset.scene === 'gate' ? Gate.scene : Cherry[canvas.dataset.scene] || Dream[canvas.dataset.scene];
  // the two halves of a spread must line up, so their camera stays still
  const drift = canvas.closest('.spread') ? 0 : Number(canvas.dataset.drift) || (canvas.closest('.plate') ? .045 : 0);
  return {
    canvas, ratio, scene, page: faces.indexOf(canvas.closest('.face')),
    draw: Paris.view(canvas, crop, { drift, scene }),
  };
});

/* ---------- canvases: sharp near the reader, released far away (there are many pages) ---------- */
let near = '';
function keepNear(first, last) {
  if (near === `${first} ${last}`) return;
  near = `${first} ${last}`;
  const dpr = Math.min(2, devicePixelRatio || 1);
  pictures.forEach(pic => {
    const close = pic.page >= first - 4 && pic.page <= last + 4;
    if (close) pic.scene.ready();                   // start loading before the page arrives
    let w = 0, h = 0;
    if (pic.page >= first - 3 && pic.page <= last + 3) {
      const box = pic.canvas.closest('.plate') ? pw : pic.canvas.clientWidth || pw * .6;
      w = Math.round(Math.min(900, Math.max(160, box * dpr)));
      h = Math.round(w * pic.ratio);
    }
    if (pic.canvas.width !== w || pic.canvas.height !== h) { pic.canvas.width = w; pic.canvas.height = h; pic.dirty = true; }
  });
}

/* ---------- the words under a wide picture, on upright screens ---------- */
let capOf = -1;
function caption(i0, i1, turn, sc) {
  const a = views[i0].wide ? 1 - turn : 0, b = views[i1].wide ? turn : 0;
  const el = $('cap'), view = a >= b ? views[i0] : views[i1];
  const show = p > READ - .3 ? clamp((i0 === i1 ? (views[i0].wide ? 1 : 0) : Math.max(a, b) * 2 - 1)) : 0;
  el.style.opacity = show;
  el.style.visibility = show > 0 ? 'visible' : 'hidden';
  if (!view.wide) return;
  if (capOf !== view.pages[0]) {
    capOf = view.pages[0];
    const h3 = faces[view.pages[0]].querySelector('h3');
    el.querySelector('.cap-kicker').textContent = h3.querySelector('small').textContent;
    el.querySelector('.cap-title').textContent = faces[view.pages[0]].dataset.name;
    el.querySelector('.cap-note').textContent = faces[view.pages[1]].querySelector('.note').textContent;
  }
  el.style.top = `${H / 2 + midY + pw * .69 * sc * wideZoom() + 26}px`;
}
const wideZoom = () => W * .98 / (2 * pw);

/* ---------- layout: works from a small phone to a wide screen ---------- */
let W, H, portrait, pw, midY, orbD, views, END, lastW = 0;
const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
const beatTop = b => b / END * maxScroll();
let target = 0, p = 0, cur = 0, shown = -1;
const read = () => target = clamp(scrollY / maxScroll()) * END;

function layout() {
  const oldViews = views, oldPage = oldViews ? oldViews[cur].pages[0] : 0, wasBeat = target, wasPortrait = portrait;
  W = $('stage').clientWidth; H = $('stage').clientHeight;
  portrait = W / H < .8;
  const head = document.querySelector('header').offsetHeight;
  const foot = H < 520 ? 48 : 70;
  const room = H - head - foot - 12;
  pw = Math.floor(Math.min(room / 1.38, portrait ? W * .93 : W * .47, 640));
  midY = head + 6 + room / 2 - H / 2;               // the magazine sits between header and pager
  orbD = portrait ? Math.min(W * .68, H * .36) : Math.min(H * .45, W * .34);
  card.style.setProperty('--w', pw + 'px');
  document.body.classList.toggle('upright', portrait);

  views = makeViews(portrait);
  END = beatOf(views.length - 1) + .35;
  $('track').style.height = `${Math.round(END * 100 + 100)}vh`;
  near = '';                                       // canvases are resized as their pages come close

  if (oldViews && (W !== lastW || portrait !== wasPortrait) && wasBeat >= READ - .3) {   // keep the reader's place
    cur = Math.max(0, views.findIndex(v => v.pages.includes(oldPage)));
    scrollTo({ top: beatTop(beatOf(cur)), behavior: 'instant' });
  }
  cur = Math.min(cur, views.length - 1);
  const dense = Math.min(1.5, devicePixelRatio || 1);
  $('world').width = Math.round(W * dense); $('world').height = Math.round(H * dense);
  shown = -1;
  lastW = W;
  read();
}

/* ---------- Advent doors ---------- */
const THINGS = ['Open a window and smell the cold.', 'Write one card by hand.', 'Make the first pot of cocoa.', 'Untangle the lights, patiently.',
  'Play both sides of a record.', 'Call someone older than you.', 'Hang one ornament very high.', 'Bake something with ginger.', 'Walk home the long way.',
  'Give away a good coat.', 'Read by candlelight for a while.', 'Cut paper snowflakes.', 'Wrap a present in newspaper.', 'Leave a note for a neighbour.',
  'Find the brightest star.', 'Stud an orange with cloves.', 'Watch an old film from the start.', 'Write down a good thing from this year.',
  'Sing badly, with the door shut.', 'Invite someone with nowhere to go.', 'Notice the longest night.', 'Forgive one small thing.',
  'Set the table the night before.', 'Turn off every lamp but the tree.'];
const now = new Date(), today = now.getFullYear() === 2026 && now.getMonth() === 11 ? now.getDate() : 0;
THINGS.forEach((thing, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = i + 1;
  b.setAttribute('aria-label', `December ${i + 1}`);
  b.setAttribute('aria-pressed', 'false');
  if (i + 1 === today) b.classList.add('today');
  b.addEventListener('click', () => {
    $('doors').querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true'); b.classList.add('seen');
    $('thing').textContent = thing;
  });
  $('doors').appendChild(b);
});

/* ---------- scroll and controls ---------- */
addEventListener('resize', layout);
addEventListener('scroll', read, { passive: true });
layout(); p = target;
if (document.fonts) document.fonts.ready.then(layout);
if (matchMedia('(pointer: coarse)').matches) $('hint').firstElementChild.textContent = 'Swipe up';

const reading = () => p > READ - .3;
// where a quick second press counts from, while the page before it is still turning
let aim = null, aimed = 0;
const at = () => aim !== null && (gliding || performance.now() - aimed < 900) ? aim : cur;
// buttons, taps and keys walk through the door slowly enough to be seen
let gliding = null;
function glide(top, ms) {
  const from = scrollY, start = performance.now(), run = gliding = {};
  requestAnimationFrame(function step(now) {
    if (gliding !== run) return;
    const k = clamp((now - start) / ms);
    scrollTo({ top: from + (top - from) * k, behavior: 'instant' });
    if (k < 1) requestAnimationFrame(step); else gliding = null;
  });
}
const go = n => {
  aim = clamp(n, 0, views.length - 1); aimed = performance.now();
  const through = aim <= 1 && p < READ + GATE + .1 && Math.abs(beatOf(aim) - p) > .2;
  gliding = null;
  if (through && !calm) glide(beatTop(beatOf(aim)), 4600 * Math.abs(beatOf(aim) - p) / GATE);
  else scrollTo({ top: beatTop(beatOf(aim)), behavior: calm ? 'instant' : 'smooth' });
};
for (const type of ['wheel', 'touchstart']) addEventListener(type, () => { aim = null; gliding = null; }, { passive: true });
document.querySelectorAll('[data-top]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); gliding = null; scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
}));
$('aboutBtn').addEventListener('click', e => {
  e.stopPropagation();
  const a = $('about'); a.hidden = !a.hidden; e.currentTarget.setAttribute('aria-expanded', !a.hidden);
});
addEventListener('click', e => { if (!$('about').contains(e.target)) { $('about').hidden = true; $('aboutBtn').setAttribute('aria-expanded', 'false'); } });
$('prev').addEventListener('click', () => go(at() - 1));
$('next').addEventListener('click', () => go(at() + 1));
addEventListener('keydown', e => {
  if (!reading()) return;
  if (e.key === 'ArrowRight') go(at() + 1);
  else if (e.key === 'ArrowLeft') go(at() - 1);
  else return;
  e.preventDefault();
});

// a sideways drag turns the page under the finger; the scroll position stays the one source of truth
let drag = null;
spin.addEventListener('pointerdown', e => {
  if (!reading() || e.button > 0 || e.target.closest('button')) return;
  drag = { x: e.clientX, y: e.clientY, from: cur, side: false, moved: 0 };
  spin.setPointerCapture(e.pointerId);
});
spin.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
  if (!drag.side && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) drag.side = true;
  if (drag.side) {
    const n = clamp(drag.from - clamp(dx / pw, -1, 1), 0, views.length - 1);
    scrollTo({ top: beatTop(beatOf(n)), behavior: 'instant' });
  }
});
spin.addEventListener('pointerup', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (drag.moved < 8) go(drag.from + (drag.from > 0 && (e.clientX < W / 2 || drag.from === views.length - 1) ? -1 : 1));
  else if (drag.side) go(drag.from + (Math.abs(dx) > 45 ? (dx < 0 ? 1 : -1) : 0));
  drag = null;
});
spin.addEventListener('pointercancel', () => drag = null);

let mx = 0, my = 0;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1;
  $('cursor').style.cssText = `opacity:1;transform:translate(${e.clientX}px,${e.clientY}px)`;
});

/* ---------- flurry on the bauble ---------- */
const bflakes = Array.from({ length: 380 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random(), s: .4 + Math.random() }));
const snow = $('snow').getContext('2d');
function drawSnow(t, frost) {
  snow.clearRect(0, 0, 540, 630);
  if (frost > .01) {
    const g = snow.createRadialGradient(270, 370, 30, 270, 360, 280);
    g.addColorStop(0, `rgba(244,245,247,${.66 * frost})`); g.addColorStop(1, `rgba(190,193,201,${.45 * frost})`);
    snow.fillStyle = g; snow.fillRect(0, 0, 540, 630);
  }
  const n = Math.round(40 + 340 * frost);
  snow.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const f = bflakes[i];
    const y = (f.y + t * .00003 * f.s * (1 + frost * 5)) % 1, x = f.x + Math.sin(t * .001 * f.s + i) * .02;
    snow.globalAlpha = .35 + .6 * f.r * (.4 + frost * .6);
    snow.beginPath(); snow.arc(x * 540, 100 + y * 520, 1 + f.r * (1.6 + frost * 3), 0, 7); snow.fill();
  }
  snow.globalAlpha = 1;
}

/* ---------- the story ---------- */
// bauble swaps happen at the peak of each flurry
const SWAPS = [1.55, 3.05, 4.6];
const glasses = ['g-lullaby', 'g-sleeper', 'g-candle', 'g-village'];
const canvasOf = id => $(id).firstElementChild;
const baubles = {
  'g-lullaby': Paris.bauble(canvasOf('g-lullaby'), [95, 30, 930, 930], Cherry.lullaby),
  'g-sleeper': Paris.bauble(canvasOf('g-sleeper'), [105, 40, 890, 890], Cherry.sleeper),
  'g-candle': Paris.bauble(canvasOf('g-candle'), [206, 70, 700, 700], Cherry.candle),
  'g-village': Paris.bauble(canvasOf('g-village'), [60, 190, 960, 960], Cherry.village),
};

/* ---------- the door ---------- */
const world = $('world'), wg = world.getContext('2d');
const coverWords = [...faces[0].querySelectorAll('.title, .band, .meta')];
function door(t, g) {
  Gate.scene.open = kf(g, [[0, 0], [.07, .05], [.13, .06], [.4, 1]]);      // a crack first, then it swings
  const words = 1 - clamp((g - .14) / .2);
  coverWords.forEach(el => el.style.opacity = words);

  const through = ease(clamp((g - .38) / .36));     // from the page into the night
  const here = g > .38 && g < 1 ? 1 - ease(clamp((g - .84) / .16)) : 0;
  $('cardWrap').style.opacity = g > .38 && g < .78 ? 1 - clamp((g - .38) * 12) : 1;
  world.style.visibility = here > 0 ? 'visible' : 'hidden';
  world.style.opacity = here;
  const hello = kf(g, [[.66, 0], [.74, 1], [.86, 1], [.93, 0]]);
  $('inside').style.opacity = hello;
  $('inside').style.visibility = hello > 0 ? 'visible' : 'hidden';
  $('inside').style.translate = `0 ${kf(g, [[.66, 24], [.78, 0]])}px`;
  if (here <= 0 || !Gate.scene.ready()) return;
  // where the cover sits (the magazine is flat and still while the door moves)
  const sc = 1, w = pw, h = pw * 1.38;
  const rect = { left: W / 2 - w / 2 * sc, top: H / 2 + midY - h / 2 * sc, width: w * sc, height: h * sc };
  wg.setTransform(world.width / W, 0, 0, world.height / H, 0, 0);
  Gate.walk(wg, W, H, calm ? 0 : t / 1000, rect, COVER, through, clamp((g - .55) / .45));
}

let last = 0;
function frame(t) {
  const dt = Math.min(600, t - last || 16); last = t;
  p = calm ? target : mix(p, target, 1 - Math.pow(drag ? .00001 : .0025, dt / 1000));
  if (Math.abs(target - p) < .0005) p = target;

  /* title */
  const hs = portrait ? kf(p, [[0, 1], [1.2, .92]]) : kf(p, [[0, 1.1], [.9, .94], [1.5, .86]]);
  $('hero').style.transform = `scale(${hs})`;
  $('hero').style.opacity = kf(p, [[.85, 1], [1.4, 0]]);
  $('hint').style.opacity = kf(p, [[0, 1], [.4, 0]]);

  /* captions */
  [['l1', 1.7, 2.75], ['l2', 3.25, 4.3], ['l3', 4.8, 5.85]].forEach(([id, a, b]) => {
    const el = $(id);
    el.style.opacity = kf(p, [[a, 0], [a + .35, 1], [b, 1], [b + .25, 0]]);
    el.style.translate = `0 ${kf(p, [[a, 22], [a + .45, 0]])}px`;
  });

  /* bauble */
  let idx = 0; SWAPS.forEach(s => { if (p > s) idx++; });
  glasses.forEach(id => $(id).style.opacity = 0);
  $(glasses[idx]).style.opacity = 1;
  const frost = Math.max(...SWAPS.map(s => clamp(1.25 - Math.abs(p - s) / .36)));
  glasses.forEach(id => canvasOf(id).style.filter = frost > .02 ? `blur(${frost * orbD / 42}px)` : '');
  const side = portrait ? .06 : .24;
  let ox = kf(p, [[1.1, 0], [2, side], [2.75, side - .02], [3.5, -side - .02], [4.2, -side], [5, side + .02], [5.9, side - .01], [6.6, 0]]) * W;
  let oy = portrait
    ? kf(p, [[0, .49], [1.1, .49], [2, .58], [2.8, .58], [3.5, .43], [4.3, .43], [5, .59], [5.9, .59], [6.6, .22]]) * H
    : kf(p, [[0, .57], [1.2, .55], [2, .63], [2.8, .63], [3.5, .48], [4.3, .48], [5, .62], [5.9, .6], [6.6, .27]]) * H;
  let d = orbD * kf(p, [[0, portrait ? 1.04 : .93], [.9, portrait ? 1 : .82], [2, 1], [5.9, 1], [6.8, .5]]);

  /* the magazine: where the reader is */
  const end = views.length - 1;
  const g = clamp((p - READ) / GATE);               // 0 shut door, .4 open, .72 through it, 1 first pages
  const r = clamp(p < READ + GATE ? (g < .78 ? 0 : 1) : 1 + (p - READ - GATE) / STEP, 0, end);
  const i0 = Math.floor(r), i1 = Math.min(end, i0 + 1);
  const turn = ease(clamp((r - i0 - .2) / .6));     // rest on each page, turn in between
  const T = mix(views[i0].t, views[i1].t, turn), F = mix(views[i0].f, views[i1].f, turn);
  cur = Math.round(r);

  const sc = kf(p, [[6, 1.5], [6.8, 1.42], [7.7, 1]]) * (g >= .78 ? mix(.86, 1, ease(clamp((g - .84) / .16))) : 1);
  const cy = kf(p, [[5.9, H * .5 + pw * 2], [6.7, pw * .69 * 1.42 - H * .22], [7.7, midY]]);
  const zoom = mix(views[i0].wide ? wideZoom() : 1, views[i1].wide ? wideZoom() : 1, turn);
  const x = (clamp(T) + clamp(T - (N - 1)) + F) * (pw / 2) * sc * zoom;
  card.style.transform = `translate3d(${x}px,${cy}px,0) scale(${sc * zoom})`;
  caption(i0, i1, turn, sc);
  const closed = (1 - clamp(Math.min(T, N - T))) * (1 - clamp(g * 8));   // only the closed magazine sways
  spin.style.transformOrigin = `${(1 - clamp(T)) * 50 - clamp(T - (N - 1)) * 50}% 50%`;
  spin.style.transform = calm ? 'none' : `rotateX(${-my * 2.5 * closed}deg) rotateY(${(Math.sin(t * .0007) * 5 + mx * 4) * closed}deg)`;
  leaves.forEach((leaf, i) => {
    const a = clamp(T - i);
    const near = i >= Math.floor(T) - 1 && i <= Math.floor(T) + 1;
    leaf.style.visibility = near ? 'visible' : 'hidden';
    if (!near) return;
    leaf.style.transform = `translateZ(${mix(N - i, i + 1, a) * .7}px) rotateY(${-180 * a}deg)`;
    leaf.style.setProperty('--shade', (Math.sin(a * Math.PI) * .32).toFixed(3));
  });
  $('cardWrap').style.visibility = p > 5.85 ? 'visible' : 'hidden';
  spin.tabIndex = reading() ? 0 : -1;
  spin.style.cursor = reading() ? 'grab' : '';

  door(t, g);

  if (cur !== shown) {
    shown = cur;
    const open = views[cur].pages;
    faces.forEach((f, n) => { const on = open.includes(n); f.classList.toggle('live', on); f.inert = !on; });
    $('whereName').textContent = cur ? [...new Set(open.map(n => faces[n].dataset.name))].join(' · ') : 'Scroll to open';
    $('whereNum').textContent = `${open.map(n => n + 1).join('–')} / ${faces.length}`;
    $('prev').disabled = cur === 0;
    $('next').disabled = cur === end;
  }

  /* bauble flies onto the tree */
  const fly = ease(clamp((p - 7.05) / .75));
  if (fly > 0) {
    // the wreath on the cover's door, relative to the magazine centre
    const k = pw / COVER[2];
    const tx = (-pw / 2 + (Gate.hook[0] - COVER[0]) * k) * sc, ty = cy + (-pw * .69 + (Gate.hook[1] - COVER[1]) * k) * sc;
    ox += (tx - ox) * fly;
    oy += (H / 2 + ty - oy) * fly;
    d += (pw * .115 * sc - d) * fly;
  }
  const unit = d / 524, ow = 540 * unit;
  const ax = W / 2 + ox, hang = oy - 360 * unit;
  const sway = calm ? 0 : Math.sin(t * .0011) * 2.2 * (1 - fly) + clamp((target - p) * 3, -5, 5) * (1 - fly);
  const pend = $('pend');
  const here = 1 - ease(clamp((p - 7.7) / .25));
  pend.style.transform = `translate(${ax}px,0) rotate(${sway}deg)`;
  pend.style.opacity = here;
  pend.style.visibility = here > 0 ? 'visible' : 'hidden';
  const orn = $('orn');
  orn.style.width = ow + 'px';
  orn.style.left = -ow / 2 + 'px';
  orn.style.top = hang + 'px';
  $('string').style.height = Math.max(0, hang + 62) + 'px';
  $('string').style.opacity = 1 - fly;
  $('bow').style.opacity = 1 - fly;

  /* only what can be seen is drawn */
  const sec = calm ? 0 : t / 1000;
  if (here > 0) { baubles[glasses[idx]](sec); drawSnow(calm ? 0 : t, frost); }
  if (p > 5.85) {
    const wanted = new Set([...views[i0].pages, ...views[i1].pages]);
    keepNear(Math.min(...wanted), Math.max(...wanted));
    pictures.forEach(pic => {
      if (!pic.canvas.width || !(wanted.has(pic.page) || pic.dirty)) return;
      pic.draw(sec);
      if (pic.scene.ready()) pic.dirty = false;
    });
  }

  $('pager').classList.toggle('on', reading() && !(g > .24 && g < .9));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
