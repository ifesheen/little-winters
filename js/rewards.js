/* What playing earns you: snowflakes to spend on your tree, bells for each game, stamps in the album
   and golden flakes that drift past while you play. */
window.Rewards = (function () {
  const $ = id => document.getElementById(id);
  const KEY = 'little-winters-play';
  const params = new URLSearchParams(location.search);
  const preview = params.has('all');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (params.has('reset')) localStorage.removeItem(KEY);

  const blank = () => ({
    flakes: 0, bells: {}, badges: [], owned: [], pure: 0, golden: 0, snow: 0,
    tree: { tree: 'evergreen', color: 'green', topper: 'gold', lights: 'warm', glow: 'twinkle', garland: 'none', base: 'trunk', extras: [] }
  });
  let s = blank();
  try { s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* a fresh start */ }
  if (preview) s.flakes = Math.max(s.flakes, 500);
  const save = () => { if (!preview) localStorage.setItem(KEY, JSON.stringify(s)); };

  const bellsOf = kind => Object.entries(s.bells).filter(([id]) => (WORLDS.find(w => w.id === id) || {}).game === kind).map(([, n]) => n);
  const BADGES = [
    { id: 'first', name: 'First light', how: 'Wake your first winter', done: g => g.found >= 1 },
    { id: 'half', name: 'Halfway to Christmas', how: 'Wake six winters', done: g => g.found >= 6 },
    { id: 'all', name: 'Midnight', how: 'Wake every winter', done: g => g.found >= g.total },
    { id: 'pure', name: 'No peeking', how: 'Wake four winters without a clue', done: () => s.pure >= 4 },
    { id: 'eye', name: 'Sharp eye', how: 'Find four hidden stars', done: g => g.stars >= 4 },
    { id: 'turner', name: 'Glass turner', how: 'Three bells on a ring puzzle', done: () => bellsOf('rings').includes(3) },
    { id: 'maestro', name: 'Maestro', how: 'Three bells on a lullaby', done: () => bellsOf('lullaby').includes(3) },
    { id: 'catcher', name: 'Soft hands', how: 'Three bells catching ornaments', done: () => bellsOf('catch').includes(3) },
    { id: 'decorator', name: 'Decorator', how: 'Hang eight ornaments on your tree', done: () => s.tree.extras.length >= 8 },
    { id: 'gold', name: 'Gold finger', how: 'Catch ten golden flakes', done: () => s.golden >= 10 }
  ];
  const RANKS = [[0, 'Visitor'], [2, 'Snow collector'], [4, 'Globe keeper'], [7, 'Winter editor'], [10, 'Keeper of Christmas']];

  function show(bump) {
    $('flakeCount').textContent = s.flakes;
    if (bump && !calm) $('flakeCount').parentNode.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.4)' });
  }

  /* little flakes fly from where you earned them to the counter */
  function fly(from, n) {
    const host = document.querySelector('dialog[open]') || document.body;
    const a = from || { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const b = $('flakeCount').getBoundingClientRect();
    for (let i = 0; i < Math.min(14, n); i++) {
      const f = document.createElement('span');
      f.className = 'flyer'; f.textContent = '❄';
      host.appendChild(f);
      const x = a.left + a.width / 2 + (Math.random() - .5) * 90, y = a.top + a.height / 2 + (Math.random() - .5) * 90;
      f.animate([
        { transform: `translate(${x}px, ${y}px) scale(.4)`, opacity: 0 },
        { transform: `translate(${x}px, ${y - 30}px) scale(1.3)`, opacity: 1, offset: .25 },
        { transform: `translate(${b.left}px, ${b.top}px) scale(.6)`, opacity: .6 }
      ], { duration: calm ? 1 : 700 + i * 45, easing: 'cubic-bezier(.5,0,.4,1)' }).onfinish = () => f.remove();
    }
  }

  function add(n, from) {
    s.flakes += n; save();
    fly(from, Math.ceil(n / 4));
    setTimeout(() => show(true), calm ? 0 : 650);
  }
  function spend(n) {
    if (s.flakes < n) return false;
    s.flakes -= n; save(); show(true);
    return true;
  }

  function check() {
    if (preview || !window.Game) return;
    const g = Game.stats();
    for (const badge of BADGES) {
      if (s.badges.includes(badge.id) || !badge.done(g)) continue;
      s.badges.push(badge.id);
      add(20);
      setTimeout(() => Game.cheer(`New stamp: ${badge.name}. 20 snowflakes for you.`), 1700);
    }
    save();
  }

  function album() {
    const g = Game.stats();
    const rank = [...RANKS].reverse().find(r => s.badges.length >= r[0])[1];
    const nextRank = RANKS.find(r => r[0] > s.badges.length);
    $('rank').textContent = rank;
    $('rankNext').textContent = nextRank ? `${nextRank[0] - s.badges.length} more stamps to become ${nextRank[1]}` : 'There is nothing higher than this';
    $('tally').innerHTML = [[`${g.found}/${g.total}`, 'winters awake'], [Object.values(s.bells).reduce((a, b) => a + b, 0), 'bells won'], [g.stars, 'hidden stars'], [s.flakes, 'snowflakes']]
      .map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('');
    $('stamps').innerHTML = BADGES.map(b => {
      const got = s.badges.includes(b.id);
      return `<li class="${got ? 'got' : ''}"><i aria-hidden="true">${got ? '✦' : ''}</i><b>${b.name}</b><span>${b.how}${got ? '. Done.' : ''}</span></li>`;
    }).join('');
    $('album').showModal();
  }

  /* a golden flake drifts by every so often; touch it before it is gone */
  function golden() {
    const wait = 9000 + Math.random() * 9000;
    setTimeout(() => {
      golden();
      if (document.hidden || document.querySelector('dialog[open], .golden') || (window.Play && Play.active)) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'golden'; b.setAttribute('aria-label', 'Golden snowflake, catch it');
      b.innerHTML = '<span>❄</span>';
      document.body.appendChild(b);
      const x = innerWidth * (.1 + Math.random() * .8), drift = (Math.random() - .5) * 240;
      const flight = b.animate([
        { transform: `translate(${x}px, -60px) rotate(0)` },
        { transform: `translate(${x + drift}px, ${innerHeight * .5}px) rotate(200deg)` },
        { transform: `translate(${x - drift * .3}px, ${innerHeight + 60}px) rotate(420deg)` }
      ], { duration: 8500, easing: 'linear' });
      flight.onfinish = () => b.remove();
      b.onpointerdown = b.onclick = () => {
        if (b.dataset.got) return;
        b.dataset.got = 1;
        const r = b.getBoundingClientRect();
        flight.cancel(); b.remove();
        s.golden++; add(8, r); Sound.star(); check();
      };
    }, wait);
  }

  show();
  golden();

  return {
    get data() { return s; },
    get flakes() { return s.flakes; },
    add, spend, check, album, save,
    bells: id => s.bells[id] || 0,
    /* returns how many new flakes this result is worth: only improvements pay */
    ring(id, bells) {
      const before = s.bells[id] || 0;
      s.bells[id] = Math.max(before, bells);
      save();
      return bells ? 5 + Math.max(0, bells - before) * 15 : 0;
    },
    owns: key => s.owned.includes(key),
    own(key) { s.owned.push(key); save(); },
    reset() { s = blank(); save(); show(); }
  };
})();
