/* The twelve winters. To add a new work without touching code, drop it into new-works/. */
(function () {
  const art = (id, caps) => caps.map((cap, i) => ({ type: 'img', src: `art/${id}/${i + 1}.jpg`, thumb: `art/${id}/${i + 1}-s.jpg`, cap }));
  const film = (id, n, cap) => ({ type: 'film', src: `films/${id}-${n}.mp4`, thumb: `films/${id}-${n}.jpg`, cap });

  const WORLDS = [
    {
      id: 'door', title: 'The door in the snow', ritual: 'shake',
      riddle: 'Shake the globe. Something is waiting under the snow.',
      line: 'A red door stands alone in the dunes, with a whole night behind it.',
      media: art('door', ['The door', 'A village cradled by the moon', 'Moonlit village'])
    },
    {
      id: 'clouds', title: 'Cloud country', ritual: 'warm',
      riddle: 'It is freezing up there. Lend it your hand, and don’t let go.',
      line: 'Gifts, candles and whole forests, all tied to clouds with velvet ribbon.',
      media: art('clouds', ['The gift cloud', 'Cloud chandelier', 'A ladder to the forest', 'Snow globe on a cloud', 'The tree on the moon', 'A bauble with its own rings', 'Ornament planet', 'The candle that grows a tree'])
    },
    {
      id: 'moon', title: 'The sleeping moon', ritual: 'hush',
      riddle: 'Shh. Someone is asleep in there. Don’t touch a thing.',
      line: 'The moon put on a Santa hat and dozed off before midnight.',
      media: [film('moon', 1, 'The sleepy moon, a short loop'), ...art('moon', ['Fast asleep', 'Lullaby cloud', 'A village in the crescent', 'Wrapped for the holiday', 'Strung with little bells'])]
    },
    {
      id: 'ribbon', title: 'The red ribbon', ritual: 'wind',
      riddle: 'A music box only sings once it is wound. Round and round.',
      line: 'One gold star pulls a velvet ribbon from world to world.',
      media: [film('ribbon', 1, 'The ribbon through the clouds'), film('ribbon', 2, 'The longer journey'), ...art('ribbon', ['The ribbon road', 'Across the snowfield', 'Between the little trees'])]
    },
    {
      id: 'upside', title: 'The upside-down winter', ritual: 'flip',
      riddle: 'In this winter the trees grow out of the sky.',
      line: 'Trees that hang, melt and drip. December, as a dream remembers it.',
      media: art('upside', ['Hanging forest', 'The tree from above', 'Melting in the pink desert', 'Christmas runs late'])
    },
    {
      id: 'reindeer', title: 'The tired reindeer', ritual: 'knock',
      riddle: 'He has been working all night. Knock politely: three times.',
      line: 'Antlers full of ornaments and absolutely no energy left.',
      media: art('reindeer', ['“Are we done yet?”', 'Carrying every bauble', 'A well-earned nap'])
    },
    {
      id: 'paris', title: 'A window in Paris', ritual: 'wipe',
      riddle: 'The window has fogged over. You know what to do.',
      line: 'Cocoa, a gramophone and snow falling on the other side of the glass.',
      media: art('paris', ['Paris, pixel by pixel', 'The café table', 'The box with winter inside'])
    },
    {
      id: 'noel', title: 'NOËL, the magazine', ritual: 'wipe',
      riddle: 'A magazine lies under the frost. Rub until you can read it.',
      line: 'A December journal you turn page by page, behind a door that opens as you scroll.',
      media: [film('noel', 1, 'Inside NOËL'), ...art('noel', ['Moon globe', 'The cover window'])],
      apps: [{ title: 'Read NOËL', href: 'works/noel/index.html' }]
    },
    {
      id: 'tree', title: 'My little tree', ritual: 'shake',
      riddle: 'Every ornament has sunk to the bottom. Wake them up.',
      line: 'Decorate your own tree, answer one question a day and hang your wishes on it.',
      media: [film('tree', 1, 'My little tree, in motion'), ...art('tree', ['Decorate, wish, wander', 'Your tree', 'Baubles', 'The painted bauble'])],
      apps: [{ title: 'Open the tree app', href: 'works/tree/index.html' }],
      face: 'art/tree/3'   // the baubles read better in the globe than an app screen
    },
    {
      id: 'advent', title: 'Behind the doors', ritual: 'knock',
      riddle: 'Doors open for people who knock.',
      line: 'An advent house with a surprise behind every door, and a frozen Christmas to rescue.',
      media: art('advent', ['Advent Street', 'The advent tree']),
      apps: [{ title: 'Walk down Advent Street', href: 'works/street/index.html' }, { title: 'Open the advent house', href: 'works/advent/index.html' }, { title: 'Save a frozen Christmas', href: 'works/frozen/index.html' }]
    },
    {
      id: 'keys', title: 'The magical keyboard', ritual: 'flip',
      riddle: 'All the keys have fallen to the ceiling. Turn the world over.',
      line: 'A tiny world under your fingertips. Every press plays, and winter answers.',
      media: [film('keys', 1, 'Tap, listen, play'), ...art('keys', ['The winter keyboard', 'Magical Keyboard', 'On your phone'])],
      apps: [{ title: 'Play the keyboard', href: 'works/keyboard/index.html' }]
    },
    {
      id: 'pages', title: 'Winter pages', ritual: 'warm',
      riddle: 'These pages are stiff with cold. Hold them until they soften.',
      line: 'A Persian winter magazine: games, recipes, Yalda night and Christmas, side by side.',
      media: art('pages', ['Star rain', 'Bells', 'Ringed ornament']),
      apps: [{ title: 'Leaf through it (in Persian)', href: 'works/magazine/index.html' }]
    }
  ];

  /* Anything found in new-works/ becomes one more globe. */
  const spare = ['shake', 'warm', 'wind', 'knock', 'wipe', 'flip', 'hush'];
  const riddles = {
    shake: 'A new winter has arrived. Shake it awake.',
    warm: 'A new winter has arrived, still frozen. Warm it with your hand.',
    wind: 'A new winter has arrived. Wind it up, round and round.',
    knock: 'A new winter has arrived. Knock three times.',
    wipe: 'A new winter has arrived under the frost. Wipe it clear.',
    flip: 'A new winter has arrived. Turn it upside down.',
    hush: 'A new winter has arrived, fast asleep. Stay very still.'
  };
  (window.NEW_WORKS || []).forEach((w, i) => {
    const ritual = riddles[w.ritual] ? w.ritual : spare[i % spare.length];
    WORLDS.push({
      id: 'new-' + w.id, title: w.title, ritual, fresh: true,
      riddle: w.riddle || riddles[ritual],
      line: w.line || 'Fresh from the studio.',
      media: w.media.map(m => ({ type: m.type, src: m.src, thumb: m.type === 'img' ? m.src : '', cap: m.cap })),
      apps: w.link ? [{ title: w.linkTitle || 'Open it', href: w.link }] : []
    });
  });

  WORLDS.forEach(w => {
    const first = w.face ? { type: 'img', src: `${w.face}.jpg`, thumb: `${w.face}-s.jpg` } : w.media.find(m => m.type === 'img') || w.media[0];
    w.cover = first ? (first.type === 'img' ? first.src : first.thumb) : '';
    w.thumb = first ? first.thumb || first.src : '';
  });

  /* every winter hides a game, and hands you an ornament for your tree */
  const PLAY = {
    door: ['rings', 'gold'], clouds: ['catch', 'globe'], moon: ['lullaby', 'star'], ribbon: ['lullaby', 'heart'],
    upside: ['rings', 'flake'], reindeer: ['catch', 'bell'], paris: ['rings', 'letter'], noel: ['rings', 'house'],
    tree: ['tree', 'tree'], advent: ['catch', 'mitten'], keys: ['lullaby', 'candy'], pages: ['rings', 'dove']
  };
  const extra = ['ginger', 'horse', 'dog', 'blue', 'green'];
  let n = 0;
  WORLDS.forEach(w => {
    [w.game, w.prize] = PLAY[w.id] || ['rings', extra[n++ % extra.length]];
  });

  window.WORLDS = WORLDS;
  window.RITUALS = {
    shake: { name: 'Shake', how: 'Drag the globe quickly from side to side. On a phone you can also shake the phone.' },
    warm: { name: 'Warm', how: 'Press on the glass and keep holding.' },
    hush: { name: 'Hush', how: 'Let go and do nothing at all for a few seconds.' },
    wind: { name: 'Wind', how: 'Press and draw big circles around the globe, three times.' },
    flip: { name: 'Flip', how: 'Drag down (or up) on the globe until it is upside down.' },
    knock: { name: 'Knock', how: 'Tap the glass three times.' },
    wipe: { name: 'Wipe', how: 'Rub over the glass until the frost is gone.' }
  };
})();
