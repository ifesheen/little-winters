/* All sound is made here, and nothing plays until the visitor turns it on. */
window.Sound = (function () {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, out = null, on = false, loop = null, windGain = null;

  function boot() {
    if (ctx || !AC) return;
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = .55; out.connect(ctx.destination);
    /* a quiet winter wind underneath everything */
    const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = last * .98 + (Math.random() * 2 - 1) * .02; d[i] = last * 3; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    windGain = ctx.createGain(); windGain.gain.value = .07;
    src.connect(f).connect(windGain).connect(out); src.start();
  }

  function tone(freq, when, dur, vol, type) {
    if (!on || !ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05);
  }
  /* a music-box note: fundamental plus a bright partial */
  const bell = (f, when, vol) => { tone(f, when, 1.5, vol); tone(f * 3.01, when, .5, vol * .22); tone(f * 2, when, .8, vol * .12); };
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);

  /* traditional, public-domain carols */
  const SONGS = [
    [[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4]],
    [[79, 1.5], [81, .5], [79, 1], [76, 3], [79, 1.5], [81, .5], [79, 1], [76, 3], [86, 2], [86, 1], [83, 3]],
    [[67, 1], [72, 1], [72, .5], [74, .5], [72, .5], [71, .5], [69, 1], [69, 1], [69, 1], [74, 1], [74, .5], [76, .5], [74, .5], [72, .5], [71, 2]]
  ];

  return {
    get on() { return on; },
    toggle() {
      on = !on;
      if (on) { boot(); ctx && ctx.resume(); bell(midi(84), .02, .16); }
      else if (ctx) { clearTimeout(loop); ctx.suspend(); }
      return on;
    },
    hush(v) { if (windGain) windGain.gain.setTargetAtTime(v ? 0 : .07, ctx.currentTime, .4); },
    tick(k) { tone(midi(72 + Math.round(k * 16)), 0, .12, .09, 'triangle'); },
    knock(i) { tone(170 - i * 8, 0, .16, .5, 'triangle'); tone(midi(79 + i * 4), .03, .6, .08); },
    shake() { for (let i = 0; i < 4; i++) tone(2400 + Math.random() * 2600, i * .035, .18, .022); },
    squeak() { tone(900 + Math.random() * 700, 0, .09, .03, 'triangle'); },
    reveal() { [72, 76, 79, 84, 88, 91].forEach((n, i) => bell(midi(n), i * .09, .15)); },
    chime(i) { bell(midi([76, 79, 84, 88][i % 4]), 0, .2); },
    star() { [91, 96, 100].forEach((n, i) => bell(midi(n), i * .07, .13)); },
    carol(i) {
      clearTimeout(loop);
      if (!on) return;
      let at = .9;
      for (const [n, d] of SONGS[i % SONGS.length]) { bell(midi(n), at, .085); at += d * .34; }
    },
    stop() { clearTimeout(loop); }
  };
})();
