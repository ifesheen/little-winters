/* Stepping through the glass: the work itself, the hidden star, live apps, postcards and midnight. */
window.Inside = (function () {
  const $ = id => document.getElementById(id);
  const dlg = $('inside'), frame = $('frame'), strip = $('strip'), player = $('player');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let world = null, at = 0, from = null, closing = false;

  const inSnow = Snow($('inSnow'), { tint: '128,158,176' }), finSnow = Snow($('finSnow'));

  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

  /* where this winter keeps its star: one picture, one fixed spot */
  function starSpot(w) {
    const imgs = w.media.map((m, i) => m.type === 'img' ? i : -1).filter(i => i >= 0);
    if (!imgs.length) return null;
    const h = hash(w.id);
    return { i: imgs[h % imgs.length], x: 14 + (h >>> 3) % 72, y: 12 + (h >>> 11) % 66 };
  }

  function show(i, dir) {
    at = (i + world.media.length) % world.media.length;
    const m = world.media[at];
    frame.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'piece';
    if (m.type === 'film') {
      const v = document.createElement('video');
      Object.assign(v, { src: m.src, controls: true, loop: true, playsInline: true, muted: !Sound.on, autoplay: !calm });
      if (m.thumb) v.poster = m.thumb;
      v.setAttribute('playsinline', '');
      box.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = m.src; img.alt = m.cap; img.draggable = false;
      box.appendChild(img);
      const spot = starSpot(world);
      if (spot && spot.i === at && !Game.hasStar(world.id)) {
        const s = document.createElement('button');
        s.type = 'button'; s.className = 'hidden-star'; s.setAttribute('aria-label', 'Hidden star');
        s.style.left = spot.x + '%'; s.style.top = spot.y + '%';
        s.textContent = '✦';
        s.onclick = () => {
          const r = s.getBoundingClientRect(), to = $('inStars').getBoundingClientRect();
          s.disabled = true;
          s.animate([{ transform: 'translate(-50%,-50%) scale(2.6)', opacity: 1 }, { transform: `translate(calc(-50% + ${to.left - r.left}px), calc(-50% + ${to.top - r.top}px)) scale(.8)`, opacity: .2 }],
            { duration: calm ? 1 : 900, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => {
              s.remove();
              const msg = Game.takeStar(world.id);
              note(msg); starLine();
            };
        };
        box.appendChild(s);
      }
    }
    frame.appendChild(box);
    if (dir && !calm) box.animate([{ opacity: 0, transform: `translateX(${dir * 40}px) scale(.97)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    $('cap').textContent = m.cap;
    strip.querySelectorAll('button').forEach((b, k) => b.classList.toggle('here', k === at));
    const here = strip.children[at];
    if (here) strip.scrollTo({ left: here.offsetLeft - strip.clientWidth / 2 + here.offsetWidth / 2, behavior: 'smooth' });
  }

  function note(text) {
    const n = $('inNote');
    n.textContent = text; n.classList.add('show');
    clearTimeout(note.t);
    note.t = setTimeout(() => n.classList.remove('show'), 3600);
  }

  function starLine() {
    $('inStars').textContent = Game.hasStar(world.id) ? '★ Star found' : starSpot(world) ? '☆ A star hides in one picture' : '';
  }

  function open(w, rect) {
    world = w; from = rect; closing = false;
    $('inTitle').textContent = w.title;
    $('inNo').textContent = `Winter ${WORLDS.indexOf(w) + 1} of ${WORLDS.length}`;
    $('inLine').textContent = w.line;
    strip.innerHTML = w.media.length > 1 ? w.media.map((m, i) =>
      `<button type="button" aria-label="${m.cap}" data-i="${i}" class="${m.type}" style="background-image:url('${m.thumb || m.src}')"></button>`).join('') : '';
    $('apps').innerHTML = (w.apps || []).map((a, i) => `<button type="button" class="btn solid" data-app="${i}">${a.title}</button>`).join('');
    starLine();
    dlg.showModal();
    inSnow.resize();
    dlg.scrollTop = 0;
    show(0);
    $('inBack').focus({ preventScroll: true });
    if (!calm) {
      const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
      dlg.animate([{ clipPath: `circle(${rect.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(160vmax at ${x}px ${y}px)` }],
        { duration: 850, easing: 'cubic-bezier(.65,0,.25,1)' });
    }
  }

  function done() {
    frame.innerHTML = '';
    dlg.close();
    closing = false;
  }
  function close() {
    if (closing) return;
    closing = true;
    if (calm || !from) return done();
    const x = from.left + from.width / 2, y = from.top + from.height / 2;
    dlg.animate([{ clipPath: `circle(160vmax at ${x}px ${y}px)` }, { clipPath: `circle(${from.width / 2}px at ${x}px ${y}px)` }],
      { duration: 600, easing: 'cubic-bezier(.65,0,.25,1)' }).onfinish = done;
  }

  $('inBack').onclick = close;
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  strip.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) show(+b.dataset.i, +b.dataset.i > at ? 1 : -1);
  });
  dlg.addEventListener('keydown', e => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowRight') show(at + 1, 1);
    if (e.key === 'ArrowLeft') show(at - 1, -1);
  });

  /* tilt the picture under the pointer, swipe to turn */
  let swipe = null;
  frame.addEventListener('pointerdown', e => { swipe = { x: e.clientX, y: e.clientY }; });
  frame.addEventListener('pointerup', e => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4 && world.media.length > 1) show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  frame.addEventListener('pointermove', e => {
    const box = frame.firstElementChild;
    if (!box || calm || e.pointerType !== 'mouse' || world.media[at].type !== 'img') return;
    const r = frame.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    box.style.transform = `perspective(1100px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  });
  frame.addEventListener('pointerleave', () => { const b = frame.firstElementChild; if (b) b.style.transform = ''; });

  /* ---------- live apps ---------- */
  function run(app) {
    frame.querySelectorAll('video').forEach(v => v.pause());
    $('playerTitle').textContent = app.title;
    $('playerOut').href = app.href;
    $('playerFrame').src = app.href;
    $('playerFrame').title = app.title;
    player.showModal();
  }
  $('apps').addEventListener('click', e => {
    const b = e.target.closest('[data-app]');
    if (b) run(world.apps[+b.dataset.app]);
  });
  /* dive through the glass, straight into the live thing */
  function openApp(w, i, rect) {
    world = w;
    run(w.apps[i]);
    if (!calm) {
      const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
      player.animate([{ clipPath: `circle(${rect.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(160vmax at ${x}px ${y}px)` }],
        { duration: 800, easing: 'cubic-bezier(.65,0,.25,1)' });
    }
  }
  const leave = () => { $('playerFrame').src = 'about:blank'; player.close(); };
  $('playerBack').onclick = leave;
  player.addEventListener('cancel', e => { e.preventDefault(); leave(); });

  /* ---------- postcards ---------- */
  const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const DISPLAY = '"Bodoni Moda", "Bodoni 72", Didot, serif', TEXT = '"Jost", Futura, sans-serif';

  /* a postcard is your own cover of the magazine */
  function cover(x, W, H) {
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#7f9aa8'); g.addColorStop(.62, '#a9bcc2'); g.addColorStop(1, '#d9d5cc');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function snowOver(x, W, H) {
    for (let i = 0; i < 240; i++) {
      x.fillStyle = `rgba(255,253,248,${.25 + Math.random() * .7})`;
      x.beginPath(); x.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * Math.random() * 6, 0, 6.3); x.fill();
    }
  }
  /* write a centred line, as large as asked but never wider than allowed */
  function fit(x, text, y, size, style, family, width) {
    x.font = `${style} ${size}px ${family}`;
    const w = x.measureText(text).width;
    if (w > width) x.font = `${style} ${Math.floor(size * width / w)}px ${family}`;
    x.fillText(text, x.canvas.width / 2, y);
  }

  function bauble(x, img, cx, cy, r) {
    x.save();
    x.shadowColor = 'rgba(30,54,64,.4)'; x.shadowBlur = r * .3; x.shadowOffsetY = r * .14;
    x.fillStyle = '#fdf6ea'; x.beginPath(); x.arc(cx, cy, r + 3, 0, 6.3); x.fill();
    x.restore();
    x.save();
    x.beginPath(); x.arc(cx, cy, r, 0, 6.3); x.clip();
    if (img) { const s = Math.max(r * 2 / img.width, r * 2 / img.height); x.drawImage(img, cx - img.width * s / 2, cy - img.height * s / 2, img.width * s, img.height * s); }
    x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = r * .08; x.lineCap = 'round';
    x.beginPath(); x.arc(cx, cy, r * .8, Math.PI * 1.1, Math.PI * 1.4); x.stroke();
    x.restore();
  }

  /* your decorated tree, as a picture that can sit in the glass */
  async function treePicture() {
    const svg = treeSVG(Rewards.data.tree).replace('class="tree"', 'width="360" height="490"');
    const img = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    const c = Photo.make(518, 518), g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 518);
    sky.addColorStop(0, '#263a55'); sky.addColorStop(1, '#8ea9bb');
    g.fillStyle = sky; g.fillRect(0, 0, 518, 518);
    if (img) g.drawImage(img, 259 - 140, 58, 280, 381);
    return c;
  }

  async function postcard(kind, name) {
    await Promise.all(['800 100px "Bodoni Moda"', 'italic 500 60px "Bodoni Moda"', '400 30px "Jost"'].map(f => document.fonts.load(f).catch(() => 0)));
    const W = 1080, H = 1350, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    cover(x, W, H);
    x.textAlign = 'center';
    const who = (name || '').trim().slice(0, 26);
    x.fillStyle = '#fdf6ea';
    fit(x, kind === 'all' ? 'Merry Christmas' : 'Little Winters', 200, 200, '800', DISPLAY, 1010);
    let title, line;
    if (kind === 'all') {
      const imgs = await Promise.all(WORLDS.map(w => load(w.thumb)));
      treeSpots(WORLDS.length, W / 2, 340, 160, 142).forEach((p, i) => bauble(x, imgs[i], p.x, p.y, 64));
      x.fillStyle = '#ffd98f'; x.font = `500 76px ${DISPLAY}`; x.fillText('✦', W / 2, 272);
      title = 'Little Winters';
      line = who ? `${who} woke every one of them` : 'Every one of them, awake';
    } else {
      const globe = await Globe.portrait(kind.game === 'tree' ? await treePicture() : kind.cover);
      const h = 950, w = h * globe.width / globe.height;
      x.drawImage(globe, (W - w) / 2, 170, w, h);
      title = kind.title;
      line = who ? `A little winter kept by ${who}` : 'A little winter, kept for you';
    }
    x.fillStyle = '#5c0713'; fit(x, title, 1190, 76, 'italic 500', DISPLAY, 980);
    x.fillStyle = '#2b2024'; fit(x, line, 1252, 34, '400', TEXT, 960);
    fit(x, 'by Feshi', 1308, 26, '400', TEXT, 400);
    snowOver(x, W, H);
    const a = document.createElement('a');
    a.download = `little-winter-${kind === 'all' ? 'midnight' : kind.id}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  }

  $('keep').onclick = () => postcard(world, $('keepName').value);

  /* ---------- midnight ---------- */
  function treeSpots(n, cx, top, dx, dy) {
    const rows = [];
    let left = n, size = 1;
    while (left > 0) { const k = Math.min(size, left); rows.push(k); left -= k; size++; }
    const out = [];
    rows.forEach((k, r) => { for (let i = 0; i < k; i++) out.push({ x: cx + (i - (k - 1) / 2) * dx, y: top + r * dy }); });
    return out;
  }

  const fin = $('finale'), fc = $('fireworks');
  let anim = 0;

  function finale() {
    const tree = $('bigTree');
    fin.showModal();
    finSnow.resize();
    const n = WORLDS.length;
    const rows = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2);
    const cell = Math.min(tree.clientWidth / (rows + .3), tree.clientHeight / (rows * .9 + 1), 104);
    const spots = treeSpots(n, tree.clientWidth / 2, cell, cell * 1.08, cell * .9);
    tree.innerHTML = `<b class="crown" style="left:${tree.clientWidth / 2}px;top:${cell * .15}px">✦</b>` + WORLDS.map((w, i) =>
      `<span style="left:${spots[i].x}px;top:${spots[i].y}px;width:${cell * .86}px;height:${cell * .86}px;background-image:url('${w.thumb}')"></span>`).join('');
    if (!calm) tree.querySelectorAll('span').forEach((s, i) => s.animate(
      [{ transform: `translate(-50%,-50%) translate(${(Math.random() - .5) * 500}px, ${innerHeight * .8}px) scale(.2)`, opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }],
      { duration: 1300, delay: i * 140, easing: 'cubic-bezier(.2,.85,.25,1.1)', fill: 'backwards' }));
    Sound.reveal(); Sound.carol(1);
    if (!calm) fireworks();
  }

  function fireworks() {
    const x = fc.getContext('2d');
    fc.width = innerWidth; fc.height = innerHeight;
    let bits = [], next = 0, last = 0;
    const hues = ['255,217,143', '158,22,39', '255,250,241', '255,190,170'];
    cancelAnimationFrame(anim);
    (function step(ms) {
      if (!fin.open) return;
      const dt = Math.min(.04, (ms - last) / 1000) || .016; last = ms;
      if (ms > next) {
        next = ms + 500 + Math.random() * 700;
        const cx = Math.random() * fc.width, cy = Math.random() * fc.height * .55, col = hues[Math.random() * 4 | 0];
        for (let i = 0; i < 70; i++) {
          const a = Math.random() * 6.283, s = 40 + Math.random() * 190;
          bits.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col });
        }
      }
      x.clearRect(0, 0, fc.width, fc.height);
      bits = bits.filter(b => b.life > 0);
      for (const b of bits) {
        b.vx *= .975; b.vy = b.vy * .975 + 60 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * .62;
        x.fillStyle = `rgba(${b.col},${Math.max(0, b.life)})`;
        x.beginPath(); x.arc(b.x, b.y, 2.2, 0, 6.3); x.fill();
      }
      anim = requestAnimationFrame(step);
    })(performance.now());
  }

  $('finBack').onclick = () => fin.close();
  $('finKeep').onclick = () => postcard('all', $('finName').value);

  return { open, openApp, finale };
})();
