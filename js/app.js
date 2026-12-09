/* The game: pick up a globe, work out its ritual, wake the winter inside. */
(function () {
  const $ = id => document.getElementById(id);
  const WORLDS = window.WORLDS, RITUALS = window.RITUALS;
  const KEY = 'little-winters';
  const params = new URLSearchParams(location.search);
  if (params.has('reset')) localStorage.removeItem(KEY);

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
  const ids = new Set(WORLDS.map(w => w.id));
  const found = new Set((saved.found || []).filter(id => ids.has(id)));
  const stars = new Set((saved.stars || []).filter(id => ids.has(id)));
  let finaleSeen = !!saved.finale;
  if (params.has('all')) WORLDS.forEach(w => found.add(w.id));
  const save = () => { if (!params.has('all')) localStorage.setItem(KEY, JSON.stringify({ found: [...found], stars: [...stars], finale: finaleSeen })); };

  const orb = $('orb'), hit = $('hit'), sphere = $('sphere'), ring = $('ringFill'), key = $('windKey');

  let cur = 0, world = WORLDS[0], open = false;
  let progress = 0, lastTick = 0, hinted = 0, lastNudge = 0, lastInput = performance.now();
  let down = null, pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
  let rot = 0, rotGoal = 0, windSum = 0, shakeNoise = 0, taps = 0, tapAt = 0, spaceHeld = false;

  /* ---------- the picture of your progress: the numbered contents (the sky adds the stars) ---------- */
  function drawCounts() {
    $('count').textContent = `${found.size} of ${WORLDS.length} winters awake`;
    $('starCount').textContent = `${stars.size}/${WORLDS.length}`;
    $('midnight').hidden = found.size < WORLDS.length;
  }

  function drawShelf() {
    const list = $('shelf');
    list.innerHTML = WORLDS.map((w, i) => {
      const o = found.has(w.id);
      const name = o ? w.title : w.fresh ? 'New, still asleep' : 'Still asleep';
      const got = stars.has(w.id), bells = Rewards.bells(w.id);
      return `<li><button type="button" class="tile${o ? ' awake' : ''}${i === cur ? ' here' : ''}" data-i="${i}" title="${name}" aria-label="${i + 1}. ${name}${bells ? `, ${bells} of 3 bells` : ''}${got ? ', star found' : ''}"${i === cur ? ' aria-current="true"' : ''}${o ? ` style="background-image:url('${w.thumb}')"` : ''}>
        <span class="no">${i + 1}</span>${got ? '<span class="got" aria-hidden="true">★</span>' : ''}${o ? `<span class="pips" aria-hidden="true">${[1, 2, 3].map(k => `<i class="${k <= bells ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button></li>`;
    }).join('');
    const here = list.querySelector('.here');
    if (here) list.scrollTo({ left: here.parentNode.offsetLeft - list.clientWidth / 2, top: here.parentNode.offsetTop - list.clientHeight / 2, behavior: 'smooth' });
  }

  function rewards() {
    document.body.classList.toggle('gold-halo', stars.size >= WORLDS.length);
  }

  /* your own tree stands inside the tree winter */
  function coverTree() {
    if (Play.active) return;
    const mine = open && world.id === 'tree';
    $('lens').hidden = !mine; $('treeIn').hidden = !mine; $('ringsCanvas').hidden = true;
    if (mine) Play.paintTree($('treeIn'));
  }

  /* ---------- text ---------- */
  function say(text) {
    const el = $('riddle');
    el.textContent = text;
    el.classList.remove('fresh-line'); void el.offsetWidth; el.classList.add('fresh-line');
  }

  function words() {
    $('title').textContent = open ? world.title : 'A sleeping winter';
    say(open ? world.line : world.riddle);
    $('hint').hidden = open;
    $('hint').textContent = 'Show me how';
    $('enter').hidden = !open;
    $('play').hidden = !open;
    $('play').textContent = Play.GAMES[world.game].button;
    $('dive').hidden = !open || !world.apps || !world.apps.length;
    if (world.apps && world.apps.length) $('dive').textContent = world.apps[0].title;
    $('midnight').hidden = found.size < WORLDS.length;
    $('next').hidden = !open || found.size >= WORLDS.length;
    $('motion').hidden = !(canMotion && !motionOn && !open && world.ritual === 'shake');
    hit.setAttribute('aria-label', open ? `${world.title}. Press Enter to step inside.` : `Sleeping snow globe. ${world.riddle}`);
    document.body.dataset.ritual = open ? 'open' : world.ritual;
    coverTree();
  }

  /* ---------- choosing a globe ---------- */
  function select(i, quiet) {
    Play.end();
    cur = (i + WORLDS.length) % WORLDS.length;
    world = WORLDS[cur];
    open = found.has(world.id);
    progress = 0; lastTick = 0; hinted = 0; windSum = 0; taps = 0; shakeNoise = 0;
    rot = rotGoal = 0; lastInput = performance.now(); down = null;
    Globe.setArt(world.cover);
    const iced = !open && (world.ritual === 'wipe' || world.ritual === 'warm');
    /* under frost the picture is already there, so every melted patch shows a piece of it */
    Globe.state.reveal = iced ? 1 : 0;
    Globe.state.target = open || iced ? 1 : 0;
    Globe.frostFill();
    Globe.state.frost = iced ? 1 : 0;
    Sound.stop();
    words(); drawShelf();
    if (!quiet) {
      orb.animate([{ transform: 'translateY(-26px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1.15)' });
      Globe.jolt(.5, .7);
    }
  }

  function nextSleeping() {
    for (let k = 1; k <= WORLDS.length; k++) {
      const i = (cur + k) % WORLDS.length;
      if (!found.has(WORLDS[i].id)) return i;
    }
    return (cur + 1) % WORLDS.length;
  }

  /* ---------- waking a winter ---------- */
  function reveal() {
    if (open) return;
    open = true; progress = 1; down = null; goal = { x: 0, y: 0 }; rotGoal = 0;
    found.add(world.id); save();
    const unaided = !hinted;
    if (unaided) Rewards.data.pure++;
    Globe.state.target = 1;
    Globe.burst();
    Sky.flash(); Sky.set(found.size); Sky.gust(260);
    Sound.reveal(); Sound.carol(cur);
    sparks();
    words(); drawCounts(); drawShelf();
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([20, 40, 60]);
    const prize = unaided ? 40 : 30;
    Rewards.add(prize, sphere.getBoundingClientRect());
    toast(found.size >= WORLDS.length ? 'Every winter is awake. It’s almost midnight.' : `You woke ${world.title.replace(/^(The|A) /, m => m.toLowerCase())}: ${prize} snowflakes and a ${world.prize} ornament for your tree.`);
    Rewards.check();
  }

  function sparks() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = sphere.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 46; i++) {
      const s = document.createElement('b');
      s.className = 'spark';
      const a = Math.random() * 6.283, d = r.width * (.55 + Math.random() * .6);
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      document.body.appendChild(s);
      s.animate([
        { transform: `translate(${Math.cos(a) * r.width * .42}px,${Math.sin(a) * r.width * .42}px) scale(1.4)`, opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 50}px) scale(0)`, opacity: 0 }
      ], { duration: 900 + Math.random() * 800, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }

  let toastTimer = 0;
  function toast(text) {
    const t = $('toast');
    t.textContent = text; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
  }

  function nudge() {
    const now = performance.now();
    if (open || hinted || now - lastNudge < 7000) return;
    lastNudge = now;
    say('The snow stirs, but that isn’t what it wants. ' + world.riddle);
  }

  /* ---------- hands on the glass ---------- */
  function local(e) {
    const r = sphere.getBoundingClientRect(), half = sphere.offsetWidth / 2;   // steady even while the globe is turned
    return { x: (e.clientX - r.left - r.width / 2) / half, y: (e.clientY - r.top - r.height / 2) / half, r: half };
  }

  hit.addEventListener('pointerdown', e => {
    if (e.button > 0 || Play.active) return;
    const l = local(e);
    try { hit.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    down = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: performance.now(), travel: 0, l, a: Math.atan2(l.y, l.x), on: Math.hypot(l.x, l.y) <= 1.08 };
    lastInput = performance.now();
    document.body.classList.add('holding');
  });

  hit.addEventListener('pointermove', e => {
    const l = local(e);
    Globe.state.tiltX = Math.max(-1, Math.min(1, l.x));
    Globe.state.tiltY = Math.max(-1, Math.min(1, -l.y));
    if (!down || Play.active) return;
    const step = Math.hypot(e.clientX - down.px, e.clientY - down.py);
    down.travel += step;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    const ritual = open ? 'shake' : world.ritual;
    const R = l.r;

    if (ritual === 'flip') {
      rotGoal = Math.max(-Math.PI, Math.min(Math.PI, dy / (R * 1.7) * Math.PI));
      goal = { x: dx * .08, y: 0 };
    } else if (ritual === 'wipe') {
      goal = { x: dx * .03, y: dy * .03 };
      const prev = down.l, n = Math.max(1, Math.ceil(Math.hypot(l.x - prev.x, l.y - prev.y) / .08));
      for (let i = 1; i <= n; i++) Globe.melt(prev.x + (l.x - prev.x) * i / n, prev.y + (l.y - prev.y) * i / n, .24, .6);
      if (step > 3 && Math.random() < .12) Sound.squeak();
    } else if (ritual === 'wind') {
      const a = Math.atan2(l.y, l.x);
      let da = a - down.a;
      if (da > Math.PI) da -= 6.283; else if (da < -Math.PI) da += 6.283;
      down.a = a;
      if (Math.hypot(l.x, l.y) > .25) windSum += da;
      goal = { x: Math.cos(a) * 6, y: Math.sin(a) * 6 };
      key.style.transform = `rotate(${windSum}rad)`;
    } else {
      /* free to throw around */
      const lim = R * .62;
      goal = { x: Math.max(-lim, Math.min(lim, dx * .6)), y: Math.max(-lim * .6, Math.min(lim * .6, dy * .45)) };
    }
    down.l = l; down.px = e.clientX; down.py = e.clientY;
  });

  function release(e) {
    if (!down) return;
    const quick = down.travel < 12 && performance.now() - down.t < 400 && down.on && e.type === 'pointerup';
    down = null; goal = { x: 0, y: 0 }; rotGoal = 0;
    lastInput = performance.now();
    document.body.classList.remove('holding');
    if (quick) tap();
  }
  hit.addEventListener('pointerup', release);
  hit.addEventListener('pointercancel', release);

  function tap() {
    if (open) { enter(); return; }
    const now = performance.now();
    if (now - tapAt > 2200) taps = 0;
    tapAt = now; taps++;
    Sound.knock(Math.min(taps, 3) - 1);
    ripple();
    Globe.jolt(0, .22);
    if (world.ritual === 'knock') {
      progress = Math.min(1, taps / 3);
      if (taps >= 3) reveal();
    } else if (taps >= 3) nudge();
  }

  function ripple() {
    const r = document.createElement('i');
    r.className = 'ripple';
    sphere.appendChild(r);
    setTimeout(() => r.remove(), 800);
  }

  hit.addEventListener('keydown', e => {
    lastInput = performance.now();
    if (Play.active) return;
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) tap(); }
    else if (e.key === ' ') { e.preventDefault(); spaceHeld = true; }
    else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      const x = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      const y = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
      if (!open && world.ritual === 'flip' && y) rotGoal = Math.max(-Math.PI, Math.min(Math.PI, rotGoal + y * .8));
      else { pos.x += x * 30; pos.y += y * 22; Globe.jolt(x * .6, y * .6); }
      if (!open && world.ritual === 'shake') progress = Math.min(1, progress + .12);
    }
  });
  hit.addEventListener('keyup', e => { if (e.key === ' ') spaceHeld = false; });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (Math.abs(e.movementX) + Math.abs(e.movementY)) > 1) lastInput = performance.now(); });
  addEventListener('keydown', () => { lastInput = performance.now(); });
  addEventListener('wheel', () => { lastInput = performance.now(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { lastInput = performance.now(); });

  /* ---------- shaking the phone itself ---------- */
  const canMotion = 'DeviceMotionEvent' in window && matchMedia('(pointer: coarse)').matches;
  let motionOn = false;
  function listenMotion() {
    motionOn = true;
    addEventListener('devicemotion', e => {
      const a = e.acceleration;
      if (!a || a.x === null) return;
      const f = Math.hypot(a.x, a.y);
      if (f < 4) return;
      lastInput = performance.now();
      Globe.jolt(a.x * .03, -a.y * .03);
      pos.x += a.x * 1.4;
      if (!open && world.ritual === 'shake') progress = Math.min(1, progress + f * .004);
    });
  }
  $('motion').onclick = () => {
    const ask = DeviceMotionEvent.requestPermission;
    (ask ? ask() : Promise.resolve('granted')).then(r => {
      if (r === 'granted') { listenMotion(); toast('Now give your phone a shake.'); }
      $('motion').hidden = true;
    }).catch(() => { $('motion').hidden = true; });
  };

  /* ---------- the heartbeat ---------- */
  let last = performance.now(), checkAt = 0;
  function frame(now) {
    /* physics takes small steps; the hold timer follows the real clock, even on slow phones */
    const real = Math.min(.2, (now - last) / 1000) || .016, dt = Math.min(.034, real); last = now;
    const busy = document.querySelector('dialog[open]');
    if (busy) { lastInput = now; requestAnimationFrame(frame); return; }
    if (Play.active) {
      const x = Play.frame(real), moved = x - pos.x;
      pos.x = x; pos.y = 0; vel.x = vel.y = 0; goal = { x: 0, y: 0 }; rot = rotGoal = 0;
      if (Math.abs(moved) > .5) { Charms.push(moved * -.012); Globe.jolt(moved * .002, 0); }
      orb.style.setProperty('--x', x.toFixed(1) + 'px');
      orb.style.setProperty('--y', '0px');
      orb.style.setProperty('--lean', Math.max(-7, Math.min(7, moved * .25)).toFixed(2) + 'deg');
      orb.style.setProperty('--turn', '0rad');
      Globe.state.rot = 0;
      Globe.render(now / 1000, dt);
      requestAnimationFrame(frame);
      return;
    }

    /* spring the globe toward the hand */
    const ox = vel.x, oy = vel.y;
    vel.x = (vel.x + (goal.x - pos.x) * 190 * dt) * Math.pow(.0006, dt);
    vel.y = (vel.y + (goal.y - pos.y) * 190 * dt) * Math.pow(.0006, dt);
    pos.x += vel.x * dt; pos.y += vel.y * dt;
    const R = sphere.clientWidth / 2 || 200;
    const ax = (vel.x - ox) / R * .22, ay = (vel.y - oy) / R * .22;
    const force = Math.hypot(ax, ay);
    if (force > .02) {
      Charms.push(-ax * 4);
      if (force > .16) wobble();
      Globe.jolt(ax, ay);
      Sky.gust(vel.x * .03);
      if (force > .12 && Math.random() < .25) Sound.shake();
      if (down) {
        if (!open && world.ritual === 'shake') progress = Math.min(1, progress + Math.min(force, .7) * .07);
        else if (!open && world.ritual !== 'wipe' && world.ritual !== 'flip') { shakeNoise += force; if (shakeNoise > 9) { shakeNoise = 0; nudge(); } }
      }
    }

    rot += (rotGoal - rot) * Math.min(1, dt * (down ? 14 : 4.5));
    if (Math.abs(rot) < .002 && !rotGoal) rot = 0;
    Globe.state.rot = rot;
    const lean = pos.x / R * 5;
    orb.style.setProperty('--x', pos.x.toFixed(1) + 'px');
    orb.style.setProperty('--y', pos.y.toFixed(1) + 'px');
    orb.style.setProperty('--lean', lean.toFixed(2) + 'deg');
    orb.style.setProperty('--turn', rot.toFixed(3) + 'rad');

    if (!open) {
      const idle = (now - lastInput) / 1000;
      switch (world.ritual) {
        case 'shake': if (!down) progress = Math.max(0, progress - dt * .06); break;
        case 'warm': {
          const holding = spaceHeld || (down && down.on && down.travel < R * .5);
          if (holding) {
            progress = Math.min(1, progress + real / 2.6);
            const at = down ? down.l : { x: 0, y: 0 };
            Globe.melt(at.x, at.y, .22 + progress * 1.7, dt * 2.2);
            lastInput = now;
          } else progress = Math.max(0, progress - dt * .12);
          break;
        }
        case 'hush': progress = down ? 0 : Math.max(0, Math.min(1, (idle - 1.2) / 5)); break;
        case 'wind': progress = Math.min(1, Math.abs(windSum) / (Math.PI * 6)); break;
        case 'flip': progress = Math.max(down ? progress : progress - dt * .5, Math.min(1, Math.abs(rot) / 2.7), 0); break;
        case 'knock': if (taps && now - tapAt > 2200) { taps = 0; progress = 0; } break;
        case 'wipe':
          if (now - checkAt > 160) { checkAt = now; progress = Math.min(1, Globe.clearedShare() / .62); }
          break;
      }
      if (Math.floor(progress * 8) > lastTick && world.ritual !== 'knock') Sound.tick(progress);
      lastTick = Math.floor(progress * 8);
      if (progress >= 1) reveal();
    } else {
      Globe.state.frost = Math.max(0, Globe.state.frost - dt * 1.4);
    }
    Globe.state.glow += ((open ? 0 : progress) - Globe.state.glow) * Math.min(1, dt * 6);
    ring.style.strokeDashoffset = String(100 - (open ? 0 : progress) * 100);
    ring.parentNode.classList.toggle('show', !open && progress > .02);

    Globe.render(now / 1000, dt);
    requestAnimationFrame(frame);
  }

  /* ---------- buttons ---------- */
  function enter() {
    if (!open) return;
    Sound.stop();
    Inside.open(world, sphere.getBoundingClientRect());
  }
  $('enter').onclick = enter;
  $('play').onclick = () => { Sound.stop(); Play.start(world.game, world); };
  $('dive').onclick = () => { Sound.stop(); Inside.openApp(world, 0, sphere.getBoundingClientRect()); };
  $('treeButton').onclick = () => {
    const i = WORLDS.findIndex(w => w.game === 'tree');
    if (i !== cur) select(i, true);
    Play.start('tree', WORLDS[i]);
  };
  $('albumButton').onclick = () => Rewards.album();

  /* every charm under the cloud does something */
  const SNOWS = [['#fffaf2', 'White snow.'], ['#ffd57e', 'Golden snow.'], ['#ffc2d1', 'Rose snow.'], ['#bfe6ff', 'Ice-blue snow.']];
  let snowAt = 0;
  Charms.on(id => {
    lastInput = performance.now();
    if (Play.active) return;
    Globe.jolt(0, .35);
    if (id === 'moon') {
      const dark = document.body.classList.toggle('night');
      Sky.night(dark);
      toast(dark ? 'The moon pulls the night over.' : 'Morning.');
    } else if (id === 'bell') {
      Globe.burst(); Sky.gust(300); wobble();
    } else if (id === 'star') {
      if (!open) { hinted = 1; say(`${RITUALS[world.ritual].name}: ${RITUALS[world.ritual].how}`); $('hint').textContent = 'Open it for me'; }
      else { sparks(); toast(stars.has(world.id) ? 'You already found the star in this winter.' : 'A star is hiding in one of its pictures. Look inside.'); }
    } else {
      snowAt = (snowAt + 1) % SNOWS.length;
      Globe.state.snow = SNOWS[snowAt][0];
      Globe.burst(); toast(SNOWS[snowAt][1]);
    }
  });

  /* the masthead is made of loose letters */
  const mast = document.querySelector('header > .mast');
  mast.setAttribute('aria-label', mast.textContent);
  mast.innerHTML = mast.textContent.split(' ').map(word => `<span class="word" aria-hidden="true">${[...word].map(c => `<span class="letter">${c}</span>`).join('')}</span>`).join(' ');
  const letters = [...mast.querySelectorAll('.letter')];
  const hop = (el, delay) => el.animate([{ transform: 'none' }, { transform: `translateY(-.12em) rotate(${(Math.random() - .5) * 12}deg)` }, { transform: 'translateY(.015em)' }, { transform: 'none' }], { duration: 620, delay: delay || 0, easing: 'ease-out' });
  let wobbledAt = 0;
  function wobble() {
    if (performance.now() - wobbledAt < 900 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    wobbledAt = performance.now();
    letters.forEach((el, i) => hop(el, i * 32));
  }
  letters.forEach(el => {
    el.addEventListener('pointerenter', () => { if (!el.getAnimations().length) { hop(el); Sound.tick(Math.random()); Sky.gust((Math.random() - .5) * 120); } });
    el.addEventListener('pointerdown', () => { hop(el); Sound.tick(Math.random()); });
  });
  $('next').onclick = () => select(nextSleeping());
  $('hint').onclick = () => {
    if (!hinted) {
      hinted = 1; lastInput = performance.now();
      say(`${RITUALS[world.ritual].name}: ${RITUALS[world.ritual].how}`);
      $('hint').textContent = 'Open it for me';
    } else reveal();
  };
  $('shelf').addEventListener('click', e => {
    const b = e.target.closest('.tile');
    if (b) select(+b.dataset.i);
  });
  $('sound').onclick = () => {
    const on = Sound.toggle();
    $('sound').setAttribute('aria-pressed', on);
    $('sound').textContent = on ? 'Sound on' : 'Sound off';
    if (on && open) Sound.carol(cur);
  };
  $('how').onclick = () => $('help').showModal();
  $('restart').onclick = () => {
    found.clear(); stars.clear(); finaleSeen = false; save(); rewards(); Rewards.reset();
    Sky.set(0); drawCounts(); select(0); $('help').close();
    toast('Every winter is asleep again.');
  };
  $('midnight').onclick = () => { finaleSeen = true; save(); Inside.finale(); };

  window.Game = {
    hasStar: id => stars.has(id),
    isAwake: id => found.has(id),
    stats: () => ({ found: found.size, stars: stars.size, total: WORLDS.length }),
    refresh() { open = found.has(world.id); words(); drawCounts(); drawShelf(); },
    takeStar(id) {
      if (stars.has(id)) return;
      stars.add(id); save(); rewards(); drawCounts(); drawShelf(); Sound.star();
      Rewards.add(20); Rewards.check();
      const n = stars.size;
      return n === WORLDS.length ? 'Every star found. Your globe now wears a golden halo.' : `Hidden star found: 20 snowflakes. ${n} of ${WORLDS.length}.`;
    },
    cheer: toast
  };

  /* ---------- begin ---------- */
  Sky.start(WORLDS.length);
  Sky.set(found.size);
  rewards(); drawCounts();
  const wanted = WORLDS.findIndex(w => w.id === params.get('globe'));
  const first = WORLDS.findIndex(w => !found.has(w.id));
  select(wanted >= 0 ? wanted : first >= 0 ? first : 0, true);
  Globe.resize();
  setTimeout(() => Globe.burst(), 250);
  requestAnimationFrame(frame);
})();
