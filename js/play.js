/* The games that happen in and around the globe: turn the rings, sing the lullaby back,
   catch ornaments in the cloud, and decorate your own tree inside the glass. */
window.Play = (function () {
  const $ = id => document.getElementById(id);
  const body = document.body;
  const hit = $('hit'), sphere = $('sphere'), lens = $('lens'), ringsC = $('ringsCanvas'), treeIn = $('treeIn'), field = $('field');
  const rx = ringsC.getContext('2d'), fx = field.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let now = null;          // the running game
  let timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const portrait = () => innerWidth <= innerHeight;

  const GAMES = {
    rings: { button: 'Play: turn the rings', title: 'Turn the rings', how: 'The picture has slipped. Drag each ring round until it fits. A tap nudges it one step.' },
    lullaby: { button: 'Play the lullaby', title: 'The lullaby', how: 'Watch the charms sing, then touch them in the same order.' },
    catch: { button: 'Play: catch', title: 'Catch the ornaments', how: 'Slide the cloud under what falls. Gold stars count triple. Dodge the coal.' },
    tree: { button: 'Decorate my tree', title: 'Your tree', how: 'Tap an ornament to hang it, or drag it where you like. Tap one on the tree to take it down.' }
  };

  function start(kind, world) {
    if (now) end();
    now = { kind, world };
    body.classList.add('playing', `play-${kind}`);
    $('gameTitle').textContent = GAMES[kind].title;
    $('gameHow').textContent = GAMES[kind].how;
    $('gameScore').textContent = '';
    $('result').hidden = true;
    $('toast').classList.remove('show');
    RUN[kind]();
    $('gameExit').focus({ preventScroll: true });
  }

  function clear() {
    timers.forEach(clearTimeout); timers = [];
    document.querySelectorAll('.ghost').forEach(g => g.remove());
    field.hidden = true;
  }
  function end() {
    if (!now) return;
    clear();
    body.classList.remove('playing', `play-${now.kind}`);
    now = null;
    $('result').hidden = true;
    lens.hidden = true; ringsC.hidden = true; treeIn.hidden = true;
  }
  function exit() {
    end();
    Game.refresh();
  }
  $('gameExit').onclick = exit;
  $('resultDone').onclick = exit;
  $('resultAgain').onclick = () => { const { kind, world } = now; start(kind, world); };

  function finish(bells, line) {
    const earned = Rewards.ring(now.world.id, bells);
    clear();
    now.over = true;
    $('resultBells').innerHTML = [1, 2, 3].map(i => `<span class="${i <= bells ? 'on' : ''}">✦</span>`).join('');
    $('resultBells').setAttribute('aria-label', `${bells} of 3 bells`);
    $('resultTitle').textContent = bells === 3 ? 'Perfect' : bells ? 'Beautifully done' : 'Not this time';
    $('resultLine').textContent = line + (earned ? ` ${earned} snowflakes for your tree.` : '');
    $('result').hidden = false;
    if (bells) { Sound.reveal(); Globe.burst(); Sky.flash(); }
    if (earned) Rewards.add(earned, $('result').getBoundingClientRect());
    Rewards.check();
    $(bells ? 'resultDone' : 'resultAgain').focus({ preventScroll: true });
  }

  const local = e => {
    const r = sphere.getBoundingClientRect(), half = sphere.offsetWidth / 2;
    return { x: (e.clientX - r.left - r.width / 2) / half, y: (e.clientY - r.top - r.height / 2) / half };
  };

  /* ================= turn the rings ================= */
  const STEP = Math.PI / 6, EDGES = [0, 86, 168, 262];
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  function drawRings() {
    const g = now;
    rx.clearRect(0, 0, 518, 518);
    for (let i = 0; i < 3; i++) {
      rx.save();
      rx.beginPath(); rx.arc(259, 259, EDGES[i + 1], 0, 6.3); if (i) rx.arc(259, 259, EDGES[i], 0, 6.3, true); rx.clip('evenodd');
      rx.translate(259, 259); rx.rotate(g.turn[i]);
      rx.drawImage(g.picture, -259, -259);
      rx.restore();
    }
    for (let i = 1; i < 3; i++) {
      rx.beginPath(); rx.arc(259, 259, EDGES[i], 0, 6.3);
      const loose = Math.abs(g.turn[i]) > .01 || Math.abs(g.turn[i - 1]) > .01;
      rx.strokeStyle = loose ? 'rgba(255,236,190,.95)' : 'rgba(255,236,190,0)'; rx.lineWidth = 3; rx.stroke();
    }
    if (g.held !== null) {
      rx.beginPath(); rx.arc(259, 259, (EDGES[g.held] + EDGES[g.held + 1]) / 2, 0, 6.3);
      rx.strokeStyle = 'rgba(255,250,235,.22)'; rx.lineWidth = EDGES[g.held + 1] - EDGES[g.held]; rx.stroke();
    }
    const placed = g.turn.filter(a => Math.abs(a) < .01).length;
    $('gameScore').textContent = `${placed} of 3 rings set, ${g.moves} turns`;
  }

  function settle(i, moved) {
    if (moved) now.moves++;
    if (Math.abs(wrap(now.turn[i])) < .17) {
      now.turn[i] = 0; Sound.chime(i); Globe.jolt(.2, .3);
    }
    drawRings();
    if (now.turn.every(a => a === 0)) {
      const m = now.moves;
      now.over = true;
      later(() => finish(m <= 4 ? 3 : m <= 8 ? 2 : 1, `You set the glass in ${m} turns.`), 650);
    }
  }

  function runRings() {
    const g = now;
    g.turn = [0, 1, 2].map(() => wrap((2 + Math.floor(Math.random() * 9)) * STEP));
    g.moves = 0; g.held = null; g.pick = 0;
    g.picture = Photo.make(518, 518);
    const img = new Image();
    img.onload = () => {
      if (now !== g) return;
      const s = Math.max(518 / img.width, 518 / img.height);
      g.picture.getContext('2d').drawImage(img, (518 - img.width * s) / 2, (518 - img.height * s) / 2, img.width * s, img.height * s);
      drawRings();
    };
    img.src = g.world.cover;
    lens.hidden = false; ringsC.hidden = false;
  }

  hit.addEventListener('pointerdown', e => {
    if (!now || now.kind !== 'rings' || now.over) return;
    const p = local(e), r = Math.hypot(p.x, p.y) * 259;
    if (r > 285) return;
    try { hit.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ }
    now.held = r < EDGES[1] ? 0 : r < EDGES[2] ? 1 : 2;
    now.grab = Math.atan2(p.y, p.x); now.travel = 0; now.tick = 0;
    drawRings();
  });
  hit.addEventListener('pointermove', e => {
    if (!now || now.kind !== 'rings' || now.held === null) return;
    const p = local(e), a = Math.atan2(p.y, p.x), da = wrap(a - now.grab);
    now.grab = a; now.travel += Math.abs(da);
    now.turn[now.held] = wrap(now.turn[now.held] + da);
    const tick = Math.floor(now.travel / .26);
    if (tick > now.tick) { now.tick = tick; Sound.tick(1 - Math.abs(now.turn[now.held]) / Math.PI); }
    drawRings();
  });
  function letGo(e) {
    if (!now || now.kind !== 'rings' || now.held === null) return;
    const i = now.held;
    now.held = null;
    if (now.travel < .06 && e.type === 'pointerup') now.turn[i] = wrap(now.turn[i] + STEP);
    settle(i, true);
  }
  hit.addEventListener('pointerup', letGo);
  hit.addEventListener('pointercancel', letGo);
  hit.addEventListener('keydown', e => {
    if (!now || now.kind !== 'rings' || now.over || !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      now.pick = (now.pick + (e.key === 'ArrowUp' ? 1 : 2)) % 3;
      now.held = now.pick; drawRings();
    } else {
      now.turn[now.pick] = wrap(now.turn[now.pick] + (e.key === 'ArrowRight' ? STEP : -STEP));
      now.held = null; settle(now.pick, true);
    }
  });

  /* ================= the lullaby ================= */
  function sing() {
    const g = now;
    g.listening = false; g.at = 0;
    $('gameScore').textContent = `Verse ${g.round} of 3. Listen.`;
    g.song.forEach((id, i) => later(() => Charms.ring(id), 700 + i * 620));
    later(() => { g.listening = true; $('gameScore').textContent = `Verse ${g.round} of 3. Your turn: ${g.song.length} charms.`; }, 700 + g.song.length * 620);
  }
  function verse() {
    const ids = Charms.ids;
    now.song = Array.from({ length: now.round + 2 }, () => ids[Math.floor(Math.random() * 4)]);
    sing();
  }
  function runLullaby() { now.round = 1; now.wrong = 0; verse(); }
  Charms.on(id => {
    if (!now || now.kind !== 'lullaby' || !now.listening) return;
    if (id !== now.song[now.at]) {
      now.wrong++; now.listening = false;
      Charms.push(2.5); Sound.knock(0);
      $('gameScore').textContent = 'Not quite. Listen once more.';
      later(sing, 900);
      return;
    }
    now.at++;
    $('gameScore').textContent = `Verse ${now.round} of 3. ${now.at} of ${now.song.length}`;
    if (now.at < now.song.length) return;
    now.listening = false;
    Globe.burst();
    if (now.round === 3) {
      const w = now.wrong;
      later(() => finish(w === 0 ? 3 : w <= 2 ? 2 : 1, w ? 'The charms forgive a wrong note or two.' : 'Every note, first time.'), 700);
    } else { now.round++; later(verse, 900); }
  });

  /* ================= catch the ornaments ================= */
  const icon = (svgInner, box) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="96" height="112">${svgInner}</svg>`);
    return img;
  };
  let sprites = null;
  function makeSprites() {
    if (sprites) return sprites;
    const good = ['red', 'blue', 'green', 'heart', 'bell', 'candy', 'ginger', 'mitten'].map(k => icon(ornamentArt(k, 'evergreen'), '0 0 48 56'));
    const gold = icon(ornamentArt('gold', 'evergreen'), '0 0 48 56');
    const coal = icon('<path d="M10 34l6-14 13-4 10 9 2 15-9 10-15 1z" fill="#2c2a2e" stroke="#111" stroke-width="2"/><path d="M18 24l9-3 5 6M15 39l11 2" stroke="#6d6a72" stroke-width="2" fill="none"/>', '0 0 48 56');
    return (sprites = { good, gold, coal });
  }

  function runCatch() {
    const g = now;
    makeSprites();
    Object.assign(g, { score: 0, left: 25, items: [], x: 0, goal: 0, next: .3, spare: 0 });
    field.hidden = false;
    field.width = innerWidth; field.height = innerHeight;
  }
  function stepCatch(dt) {
    const g = now;
    g.left -= dt; g.next -= dt;
    g.x += (g.goal - g.x) * Math.min(1, dt * 14);
    if (g.next <= 0) {
      g.next = .42 + Math.random() * .34;
      const roll = Math.random();
      const kind = roll < .18 ? 'coal' : roll < .3 ? 'gold' : 'good';
      const half = Math.min(innerWidth * .46, 520);
      g.items.push({ kind, img: kind === 'good' ? sprites.good[Math.random() * sprites.good.length | 0] : sprites[kind], x: innerWidth / 2 + (Math.random() - .5) * half * 2, y: portrait() ? 110 : 90, v: innerHeight * (.3 + Math.random() * .16), a: Math.random() * 6 });
    }
    const orb = $('orb').getBoundingClientRect();
    const mouth = orb.top + orb.height * .47, reach = orb.width * .38, mid = orb.left + orb.width / 2;
    fx.clearRect(0, 0, field.width, field.height);
    const size = Math.max(36, Math.min(innerWidth, innerHeight) * .075);
    g.items = g.items.filter(it => {
      const before = it.y;
      it.y += it.v * dt; it.a += dt * 2;
      if (before < mouth && it.y >= mouth && Math.abs(it.x - mid) < reach) {
        if (it.kind === 'coal') { g.score = Math.max(0, g.score - 3); Sound.knock(0); Charms.push(3); }
        else { g.score += it.kind === 'gold' ? 3 : 1; Sound.tick(Math.min(1, g.score / 24)); Globe.jolt(0, .25); Charms.push((it.x - mid) / reach); }
        pop(it, mouth);
        return false;
      }
      fx.save(); fx.translate(it.x, it.y); fx.rotate(Math.sin(it.a) * .3);
      fx.drawImage(it.img, -size / 2, -size * .58, size, size * 1.17);
      fx.restore();
      return it.y < innerHeight + size;
    });
    $('gameScore').textContent = `${g.score} caught, ${Math.max(0, Math.ceil(g.left))}s`;
    if (g.left <= 0) {
      const n = g.score;
      finish(n >= 22 ? 3 : n >= 13 ? 2 : n >= 6 ? 1 : 0, `${n} points in the cloud.`);
    }
  }
  function pop(it, y) {
    const t = document.createElement('b');
    t.className = 'pop' + (it.kind === 'coal' ? ' bad' : '');
    t.textContent = it.kind === 'coal' ? '−3' : it.kind === 'gold' ? '+3' : '+1';
    t.style.left = it.x + 'px'; t.style.top = y + 'px';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 700);
  }
  addEventListener('pointermove', e => {
    if (!now || now.kind !== 'catch' || now.over) return;
    now.goal = Math.max(-innerWidth * .42, Math.min(innerWidth * .42, e.clientX - innerWidth / 2));
  });
  addEventListener('pointerdown', e => {
    if (now && now.kind === 'catch' && !now.over && !e.target.closest('button')) now.goal = e.clientX - innerWidth / 2;
  });
  addEventListener('keydown', e => {
    if (!now || now.kind !== 'catch' || now.over) return;
    if (e.key === 'ArrowLeft') now.goal = Math.max(-innerWidth * .42, now.goal - innerWidth * .09);
    if (e.key === 'ArrowRight') now.goal = Math.min(innerWidth * .42, now.goal + innerWidth * .09);
  });

  /* ================= your tree, inside the globe ================= */
  const SHOP = {
    ornaments: { name: 'Ornaments' },
    tree: { name: 'Style', price: 50, free: ['evergreen'], list: () => Object.keys(TREES), label: k => TREES[k].name },
    color: { name: 'Colour', price: 0, free: [], list: () => ['green', 'deep', 'frost', 'berry', 'white', 'gold', 'pink', 'lilac'], label: k => COLORS[k].name },
    topper: { name: 'Topper', price: 40, free: ['gold', 'bow', 'none'], list: () => ['gold', 'bow', 'moon', 'angel', 'crown', 'santa', 'flake', 'heart', 'none'], label: k => TOPPERS[k].name },
    lights: { name: 'Lights', price: 30, free: ['warm', 'off'], list: () => ['warm', 'classic', 'rainbow', 'candy', 'stars', 'candles', 'big', 'off'], label: k => LIGHTS[k].name },
    garland: { name: 'Garland', price: 30, free: ['none', 'gold'], list: () => ['none', 'gold', 'ribbon', 'popcorn', 'bells', 'pearls', 'cranberry', 'bows'], label: k => GARLANDS[k] }
  };
  let tab = 'ornaments';
  const look = () => Rewards.data.tree;

  /* ornaments you may hang: a red one to begin, then one for every winter you wake */
  function unlocked() {
    return ['red', ...WORLDS.filter(w => Game.isAwake(w.id)).map(w => w.prize)];
  }

  function paintTree(target, fresh) {
    target.innerHTML = treeSVG(look());
    if (fresh !== undefined) {
      const g = target.querySelector(`[data-free="${fresh}"] .swing`);
      if (g) g.classList.add('just');
    }
  }

  function drawTray() {
    $('treeTabs').innerHTML = Object.entries(SHOP).map(([k, v]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${v.name}</button>`).join('');
    const box = $('treeItems');
    if (tab === 'ornaments') {
      const mine = new Set(unlocked());
      const all = ['red', ...WORLDS.map(w => w.prize)];
      box.innerHTML = [...new Set(all)].map(k => mine.has(k)
        ? `<button type="button" class="item orn" data-orn="${k}" aria-label="Hang the ${k} ornament">${ornamentSVG(k, look().tree)}</button>`
        : `<button type="button" class="item orn locked" data-locked="1" aria-label="Locked ornament: wake more winters">${ornamentSVG(k, 'evergreen')}</button>`).join('');
    } else {
      const shop = SHOP[tab];
      box.innerHTML = shop.list().map(k => {
        const have = !shop.price || shop.free.includes(k) || Rewards.owns(`${tab}:${k}`);
        let pic = '';
        if (tab === 'tree') pic = treeSVG({ ...look(), tree: k, extras: [], lights: 'off', garland: 'none' });
        if (tab === 'color') pic = `<i style="background:${COLORS[k].fill[0]}"></i>`;
        if (tab === 'topper') pic = `<svg viewBox="-36 -36 72 72">${TOPPERS[k].art}</svg>`;
        if (tab === 'lights') pic = `<span class="dots">${(LIGHTS[k].colors.length ? LIGHTS[k].colors : ['#bbb']).slice(0, 4).map(c => `<i style="background:${c}"></i>`).join('')}</span>`;
        return `<button type="button" class="item${have ? '' : ' locked'}" data-key="${k}" aria-pressed="${look()[tab] === k}">${pic}<span>${shop.label(k)}</span>${have ? '' : `<em>❄ ${shop.price}</em>`}</button>`;
      }).join('');
    }
    $('gameScore').textContent = `${look().extras.length} on the tree`;
  }

  /* a good empty place for the next ornament */
  function spot() {
    const t = look();
    for (let i = t.extras.length; i < t.extras.length + 40; i++) {
      /* two uneven steps scatter ornaments evenly, never in a line */
      const y = 135 + ((i * .7549 + .35) % 1) * 245;
      const x = 180 + (((i * .5698 + .2) % 1) - .5) * 1.55 * halfAt(t.tree, y);
      if (!t.extras.some(o => Math.hypot(o.x - x, o.y - y) < 34)) return { x, y };
    }
    return { x: 180 + (Math.random() - .5) * 120, y: 160 + Math.random() * 210 };
  }
  const keepOn = (x, y) => {
    const cy = Math.max(92, Math.min(400, y)), h = halfAt(look().tree, cy) * .92;
    return { x: Math.max(180 - h, Math.min(180 + h, x)), y: cy };
  };
  function toTree(e) {
    const svg = treeIn.querySelector('svg'), p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  function changed(fresh) {
    paintTree(treeIn, fresh);
    Rewards.save(); Rewards.check();
    $('gameScore').textContent = `${look().extras.length} on the tree`;
  }
  function hang(orn, where) {
    const t = look();
    if (t.extras.length >= 40) { Game.cheer('The tree is full. Take one down first.'); return; }
    const p = where ? keepOn(where.x, where.y) : spot();
    t.extras.push({ orn, x: Math.round(p.x), y: Math.round(p.y) });
    Sound.chime(t.extras.length % 4);
    changed(t.extras.length - 1);
  }

  function runTree() {
    tab = 'ornaments';
    lens.hidden = false; treeIn.hidden = false;
    paintTree(treeIn);
    drawTray();
  }

  $('treeTabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; drawTray(); } };

  /* drag from the tray, or just tap */
  let drag = null;
  $('treeItems').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-orn]');
    if (b) drag = { orn: b.dataset.orn, x: e.clientX, y: e.clientY, ghost: null };
  });
  addEventListener('pointermove', e => {
    if (!drag || !now || now.kind !== 'tree') return;
    if (!drag.ghost) {
      /* a pull toward the tree lifts an ornament; the other way still scrolls the tray */
      const side = matchMedia('(min-aspect-ratio: 1/1) and (max-height: 560px)').matches;
      if (!((side ? drag.x - e.clientX : drag.y - e.clientY) > 12 || drag.move !== undefined)) return;
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'ghost';
      drag.ghost.innerHTML = ornamentSVG(drag.orn, look().tree);
      document.body.appendChild(drag.ghost);
    }
    drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  addEventListener('pointerup', e => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.ghost) return;
    d.ghost.remove();
    d.used = true;
    const r = lens.getBoundingClientRect();
    if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2) {
      if (d.move !== undefined) {
        const p = toTree(e), o = look().extras[d.move], q = keepOn(p.x, p.y);
        o.x = Math.round(q.x); o.y = Math.round(q.y);
        Sound.chime(1); changed(d.move);
      } else hang(d.orn, toTree(e));
    } else if (d.move !== undefined) { look().extras.splice(d.move, 1); Sound.knock(0); changed(); }
    justDragged = Date.now();
  });
  addEventListener('pointercancel', () => { if (drag && drag.ghost) drag.ghost.remove(); drag = null; });
  let justDragged = 0;

  /* ornaments already on the tree: pull to move, tap to take down */
  treeIn.addEventListener('pointerdown', e => {
    if (!now || now.kind !== 'tree') return;
    const g = e.target.closest('[data-free]');
    if (!g) return;
    e.preventDefault();
    const i = +g.dataset.free;
    const sx = e.clientX, sy = e.clientY;
    const moving = ev => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 10 || (drag && drag.ghost)) return;
      drag = { orn: look().extras[i].orn, move: i, ghost: null, x: sx, y: sy };
    };
    const done = ev => {
      removeEventListener('pointermove', moving); removeEventListener('pointerup', done);
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 10 && look().extras[i]) { look().extras.splice(i, 1); Sound.knock(1); changed(); }
    };
    addEventListener('pointermove', moving);
    addEventListener('pointerup', done);
  });

  $('treeItems').addEventListener('click', e => {
    const b = e.target.closest('.item');
    if (!b || Date.now() - justDragged < 300) return;
    if (b.dataset.locked) { Game.cheer('Wake more winters to unlock this ornament.'); return; }
    if (b.dataset.orn) { hang(b.dataset.orn); return; }
    const key = b.dataset.key, shop = SHOP[tab], id = `${tab}:${key}`;
    if (b.classList.contains('locked')) {
      if (!Rewards.spend(shop.price)) { Game.cheer(`You need ${shop.price - Rewards.flakes} more snowflakes. Play a game or catch the golden ones.`); return; }
      Rewards.own(id); Sound.star(); Globe.burst();
    }
    look()[tab] = key;
    Sound.tick(.8); changed();
    const scroll = $('treeItems').scrollLeft;
    drawTray();
    $('treeItems').scrollLeft = scroll;
  });

  const RUN = { rings: runRings, lullaby: runLullaby, catch: runCatch, tree: runTree };

  return {
    GAMES, start, exit, end, paintTree,
    get active() { return !!now; },
    /* where the globe should be this frame */
    frame(dt) {
      if (now && now.kind === 'catch' && !now.over) { stepCatch(dt); return now ? now.x || 0 : 0; }
      return now && now.kind === 'catch' ? now.x : 0;
    }
  };
})();
