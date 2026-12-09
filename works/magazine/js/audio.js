/* All music is synthesised live with WebAudio from public-domain melodies. */
window.H = window.H || {};
H.audio = (function () {
  let ctx, master, rev, enabled = false;
  const live = new Set(), amb = {};
  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.55;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    rev = ctx.createConvolver();
    const len = ctx.sampleRate * 2.2, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    rev.buffer = b; const rg = ctx.createGain(); rg.gain.value = 0.28; rev.connect(rg); rg.connect(master);
  }
  const muted = new URLSearchParams(location.search).has("mute");
  function setEnabled(v) {
    if (v && muted) return; /* ?mute keeps the page silent no matter what is clicked */
    enabled = v;
    if (v) { init(); ctx.resume(); } else { stopAll(); Object.keys(amb).forEach(stopAmbient); if (ctx) ctx.suspend(); }
    document.dispatchEvent(new CustomEvent("xmas:sound", { detail: v }));
  }
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(n) { const m = /^([A-G])(#|b|k)?(\d)$/.exec(n); if (!m) return 0; const midi = 12 * (+m[3] + 1) + N[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : m[2] === "k" ? -.5 : 0); return 440 * Math.pow(2, (midi - 69) / 12); }
  const INST = {
    musicbox: { p: [[1, "sine", 1], [3, "sine", .22], [6.1, "sine", .08]], a: .004, d: 1.5 },
    bell: { p: [[1, "sine", 1], [2.76, "sine", .45], [5.4, "sine", .2], [8.9, "sine", .08]], a: .003, d: 2.2 },
    celesta: { p: [[1, "sine", 1], [4, "sine", .18]], a: .006, d: 1.1 },
    harp: { p: [[1, "triangle", 1], [2, "sine", .3]], a: .008, d: .9 },
    flute: { p: [[1, "sine", 1], [2, "sine", .12]], a: .09, d: .2, s: 1, vib: 5.2 },
    choir: { p: [[1, "sawtooth", .35], [1.004, "sawtooth", .35], [.5, "triangle", .3]], a: .18, d: .5, s: 1, lp: 1300, vib: 4 },
    brass: { p: [[1, "sawtooth", .6], [1.006, "square", .18]], a: .04, d: .25, s: 1, lp: 1900 },
    organ: { p: [[1, "sine", .7], [2, "sine", .35], [3, "sine", .2], [.5, "sine", .3]], a: .03, d: .15, s: 1 },
    kalimba: { p: [[1, "sine", 1], [5.8, "sine", .25]], a: .002, d: .55 },
    chip: { p: [[1, "square", .35]], a: .005, d: .22 },
    piano: { p: [[1, "triangle", 1], [2, "sine", .35], [3, "sine", .12]], a: .005, d: 1.3 },
    santur: { p: [[1, "triangle", .8], [1.003, "triangle", .6], [2.001, "sine", .35], [3.01, "sine", .22], [4.2, "sine", .1]], a: .002, d: 1.25 },
    tar: { p: [[1, "sawtooth", .35], [2.002, "triangle", .3]], a: .003, d: .7, lp: 2600 },
    ney: { p: [[1, "sine", 1], [2, "sine", .18], [3, "sine", .07]], a: .14, d: .35, s: 1, vib: 5.6 },
    glass: { p: [[1, "sine", .8], [2.01, "sine", .4], [3.02, "sine", .22]], a: .05, d: 1.8 },
  };
  function note(f, at, dur, inst, vol, bag) {
    const I = INST[inst] || INST.musicbox;
    const g = ctx.createGain(); let out = g;
    const end = I.s ? at + dur + I.d : at + I.d;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + I.a);
    if (I.s) { g.gain.setValueAtTime(vol, at + Math.max(I.a, dur * .85)); g.gain.exponentialRampToValueAtTime(.0001, end); }
    else g.gain.exponentialRampToValueAtTime(.0001, end);
    if (I.lp) { const l = ctx.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = I.lp; g.connect(l); out = l; }
    out.connect(master); out.connect(rev);
    for (const [m, type, a] of I.p) {
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = f * m; og.gain.value = a;
      if (I.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = I.vib; lg.gain.value = f * m * .006; l.connect(lg); lg.connect(o.frequency); l.start(at); l.stop(end); bag.push(l); }
      o.connect(og); og.connect(g); o.start(at); o.stop(end); bag.push(o);
    }
  }
  function noiseBuf() { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  let nb;
  function hit(at, f, dur, vol, bag, type = "highpass") {
    nb = nb || noiseBuf(); const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = nb; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(at, Math.random()); s.stop(at + dur + .05); bag && bag.push(s);
  }
  const RHYTHM = {
    sleigh: (t, i, b) => { hit(t, 7000, .09, .09, b); hit(t + .05, 9000, .06, .05, b); },
    brush: (t, i, b) => i % 2 && hit(t, 3500, .18, .05, b, "bandpass"),
    heart: (t, i, b) => { if (i % 2 === 0) { note(55, t, .1, "kalimba", .5, b); note(52, t + .22, .1, "kalimba", .35, b); } },
    tick: (t, i, b) => hit(t, i % 2 ? 2500 : 4200, .025, .12, b, "bandpass"),
    clop: (t, i, b) => note(i % 2 ? 330 : 247, t, .05, "kalimba", .22, b),
    reng: (t, i, b) => { if (i % 3 === 0) { note(88, t, .1, "kalimba", .42, b); } else hit(t, 3200, .05, .07, b, "bandpass"); if (i % 3 === 2) hit(t + .09, 4200, .04, .05, b, "bandpass"); },
    daf: (t, i, b) => { if (i % 4 === 0) note(73, t, .2, "kalimba", .35, b); if (i % 4 === 2) hit(t, 2200, .12, .06, b, "bandpass"); },
    pad: () => {}, none: () => {},
  };
  /* play("E5 E5 E5:2 ...", {inst,bpm,rhythm,bass,loop,onNote,onEnd}) */
  function play(score, o = {}) {
    if (!enabled) return { stop() {} };
    init();
    const seq = score.trim().split(/\s+/).map((t) => { const [n, d] = t.split(":"); return { n, d: d ? +d : 1 }; });
    const beat = 60 / (o.bpm || 110), bag = []; let timer, stopped = false;
    const handle = { stop() { if (stopped) return; stopped = true; clearTimeout(timer); const t = ctx.currentTime; bag.forEach((s) => { try { s.stop(t + .03); } catch (e) {} }); live.delete(handle); o.onEnd && o.onEnd(); } };
    function run() {
      let t = ctx.currentTime + .08, acc = 0; const start = t;
      seq.forEach((s, idx) => {
        const f = freq(s.n), dur = s.d * beat;
        if (f) { note(f, t, dur, o.inst, o.vol || .2, bag); if (o.double) note(f * 2, t + .02, dur, o.double, .06, bag); if (o.bass && Math.floor(acc / 2) !== Math.floor((acc + s.d) / 2)) note(f / 4, t, dur, o.bass, .13, bag); if (o.onNote) setTimeout(() => !stopped && o.onNote(f, idx), (t - ctx.currentTime) * 1000); }
        t += dur; acc += s.d;
      });
      const R = RHYTHM[o.rhythm || "none"];
      for (let i = 0; i < acc; i++) R(start + i * beat, i, bag);
      timer = setTimeout(() => { if (o.loop && !stopped) { bag.length = 0; run(); } else handle.stop(); }, (t - ctx.currentTime + .6) * 1000);
    }
    live.add(handle); run(); return handle;
  }
  function stopAll() { [...live].forEach((h) => h.stop()); }
  /* setEnabled(false) silences everything */
  function sfx(kind) {
    if (!enabled) return; init(); const t = ctx.currentTime, b = [];
    if (kind === "page") { hit(t, 1800, .28, .12, b, "bandpass"); hit(t + .08, 3000, .2, .06, b, "bandpass"); }
    if (kind === "tap") note(880, t, .05, "kalimba", .18, b);
    if (kind === "good") ["C5", "E5", "G5", "C6"].forEach((n, i) => note(freq(n), t + i * .08, .2, "celesta", .18, b));
    if (kind === "bad") ["E4", "C4"].forEach((n, i) => note(freq(n), t + i * .12, .2, "harp", .2, b));
    if (kind === "door") { hit(t, 400, .4, .22, b, "lowpass"); ["G5", "B5", "D6", "G6"].forEach((n, i) => note(freq(n), t + .15 + i * .06, .2, "bell", .09, b)); }
    if (kind === "jingle") for (let i = 0; i < 8; i++) hit(t + i * .07, 7500, .08, .1, b);
  }
  function startAmbient(name, vol = .5) {
    if (!enabled) return false; init(); stopAmbient(name);
    const g = ctx.createGain(); g.gain.value = vol; g.connect(master); const nodes = []; let iv;
    nb = nb || noiseBuf();
    const loopNoise = (type, f, q, a) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), gg = ctx.createGain(); s.buffer = nb; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gg.gain.value = a; s.connect(fl); fl.connect(gg); gg.connect(g); s.start(); nodes.push(s); return fl; };
    if (name === "fire") {
      loopNoise("lowpass", 260, .5, .5);
      iv = setInterval(() => { for (let i = 0; i < 3; i++) if (Math.random() < .5) { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), gg = ctx.createGain(), t = ctx.currentTime + Math.random() * .18; s.buffer = nb; fl.type = "bandpass"; fl.frequency.value = 900 + Math.random() * 3500; gg.gain.setValueAtTime(.5 * Math.random(), t); gg.gain.exponentialRampToValueAtTime(.0001, t + .03); s.connect(fl); fl.connect(gg); gg.connect(g); s.start(t, Math.random()); s.stop(t + .05); } }, 180);
    }
    if (name === "wind") { const f = loopNoise("bandpass", 450, 1.4, .55), l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .11; lg.gain.value = 280; l.connect(lg); lg.connect(f.frequency); l.start(); nodes.push(l); }
    if (name === "sleigh") iv = setInterval(() => { const t = ctx.currentTime; for (let i = 0; i < 2; i++) { note(2600 + Math.random() * 400, t + i * .24, .05, "bell", .04 * vol, []); note(3400 + Math.random() * 300, t + i * .24 + .02, .05, "bell", .025 * vol, []); } }, 480);
    if (name === "city") { loopNoise("lowpass", 700, .3, .16); loopNoise("bandpass", 1200, 3, .04); iv = setInterval(() => { if (Math.random() < .25) note([1318, 1568, 1760, 2093][Math.random() * 4 | 0], ctx.currentTime, .2, "bell", .035 * vol, []); }, 700); }
    amb[name] = { g, nodes, iv }; return true;
  }
  function stopAmbient(name) { const a = amb[name]; if (!a) return; clearInterval(a.iv); a.nodes.forEach((n) => { try { n.stop(); } catch (e) {} }); a.g.disconnect(); delete amb[name]; }
  function ambientVol(name, v) { if (amb[name]) amb[name].g.gain.value = v; }
  /* Continuous background music: keeps playing across pages; doors and
     special pages can borrow the speaker with hold()/release(). */
  const music = (function () {
    let list = "xmas", idx = 0, handle = null, current = null, manual = false; const holds = new Set(), subs = new Set();
    /* assets/audio/theme.mp3, when present, is the site's default song */
    const THEME = "assets/audio/theme.mp3"; let hasTheme = false, tape = null;
    fetch(THEME, { method: "HEAD" }).then((r) => { if (!r.ok || +r.headers.get("content-length") < 1000) return; hasTheme = true; if (!manual && list === "xmas") { current = null; if (handle) start(); else emit(); } }).catch(() => {});
    const emit = () => subs.forEach((f) => f({ key: current, playing: !!handle }));
    function halt() { const h = handle; handle = null; if (h) h.stop(); }
    function start(key) {
      halt(); if (!enabled || holds.size || document.hidden) return emit();
      if (key === "theme" || (!key && !manual && hasTheme && list === "xmas")) {
        current = "theme"; tape = tape || Object.assign(new Audio(THEME), { loop: true, volume: .8 });
        const me = { stop() { tape.pause(); } }; handle = me; tape.play().catch(() => { if (handle === me) handle = null; emit(); }); return emit();
      }
      const L = H.playlists[list]; current = key || L[idx % L.length]; const t = H.tunes[current];
      let rounds = 0; const me = play(t.s + " R:2 " + t.s, { inst: t.inst, bpm: t.bpm, rhythm: t.rhythm, bass: t.bass, vol: .085, onEnd: () => { if (handle !== me) return; handle = null; idx++; start(); } });
      handle = me; emit();
    }
    return {
      get current() { return current; }, get playing() { return !!handle; }, get list() { return list; },
      on(f) { subs.add(f); },
      start() { if (!handle) start(current); },
      pick(key) { manual = true; if (key !== "theme") { list = H.tunes[key].yalda ? "yalda" : "xmas"; idx = H.playlists[list].indexOf(key); } current = key; start(key); },
      get hasTheme() { return hasTheme; },
      next(d = 1) { const L = H.playlists[list]; idx = (idx + d + L.length) % L.length; current = null; start(); },
      theme(name) { if (manual || hasTheme || name === list) return; list = name; idx = 0; current = null; start(); },
      stop() { halt(); emit(); },
      hold(k) { holds.add(k); halt(); emit(); },
      release(k) { if (holds.delete(k) && !holds.size) start(current); },
    };
  })();
  document.addEventListener("xmas:sound", (e) => { if (e.detail) music.start(); else music.stop(); });
  return { music, setEnabled, get enabled() { return enabled; }, play, stopAll, sfx, startAmbient, stopAmbient, ambientVol, get ctx() { return ctx; } };
})();
H.tunes = {
  jingle: { t: "Jingle Bells", fa: "جینگل بلز", s: "E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2", bpm: 180 },
  silent: { t: "Silent Night", fa: "شب آرام", s: "G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3", bpm: 96 },
  wish: { t: "We Wish You a Merry Christmas", fa: "کریسمس شاد", s: "G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2", bpm: 140 },
  deck: { t: "Deck the Halls", fa: "خونه رو تزیین کن", s: "G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2", bpm: 140 },
  tree: { t: "O Christmas Tree", fa: "ای درخت کریسمس", s: "G4 C5:.75 C5:.25 C5 D5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5 B4 D5 C5:2 G5:.5 G5:.5 E5 A5:1.5 G5:.5 G5:.5 F5:.5 F5:1.5 F5:.5 F5:.5 D5:.5 G5:1.5 F5:.5 F5:.5 E5:.5 E5:2", bpm: 100 },
  joy: { t: "Joy to the World", fa: "شادی برای دنیا", s: "C6:2 B5:1.5 A5:.5 G5:3 F5 E5:2 D5:2 C5:3 G5 A5:3 A5 B5:3 B5 C6:3 C6 C6 B5 A5 G5 G5:1.5 F5:.5 E5:2", bpm: 126 },
  bells: { t: "Carol of the Bells", fa: "سرود ناقوس‌ها", s: "A#4 A4:.5 A#4:.5 G4 A#4 A4:.5 A#4:.5 G4 A#4 A4:.5 A#4:.5 G4 A#4 A4:.5 A#4:.5 G4 D5 C5:.5 D5:.5 A#4 D5 C5:.5 D5:.5 A#4 G5 G5:.5 G5:.5 F5:.5 D#5:.5 D5 D5:.5 D5:.5 C5:.5 A#4:.5 C5 C5:.5 C5:.5 D5:.5 C5:.5 G4 G4:3", bpm: 150 },
  plum: { t: "Dance of the Sugar Plum Fairy", fa: "رقص پری قندی", s: "G5:.5 E5:.5 G5 F#5 D#5 E5 D5:.5 D5:.5 D5 C#5:.5 C#5:.5 C#5 C5:.5 C5:.5 C5 B4:.5 E5:.5 C5:.5 E5:.5 B4:2 R:1 G5:.5 E5:.5 G5 F#5 D#5 E5 D5:.5 D5:.5 D5 C#5:.5 C#5:.5 C#5 C5:.5 C5:.5 C5 B4:.5 E5:.5 C5:.5 E5:.5 B4:2", bpm: 104 },
  noel: { t: "The First Noel", fa: "نخستین نوئل", s: "E5:.5 D5:.5 C5:1.5 D5:.5 E5:.5 F5:.5 G5:2 A5:.5 B5:.5 C6 B5 A5 G5:2 A5:.5 B5:.5 C6 B5 A5 G5 A5 B5 C6 G5 F5 E5:2", bpm: 108 },
  auld: { t: "Auld Lang Syne", fa: "به یاد روزهای قدیم", s: "G4 C5:1.5 C5:.5 C5 E5 D5:1.5 C5:.5 D5 E5 C5:1.5 C5:.5 E5 G5 A5:3 A5 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 E5 C5:1.5 A4:.5 A4 G4 C5:3", bpm: 92 },
  angels: { t: "Angels We Have Heard on High", fa: "فرشته‌ها", s: "B4 B4 B4 D5 D5:1.5 C5:.5 B4:2 B4 A4 B4 D5 B4:1.5 A4:.5 G4:2 D5:1.5 E5:.25 D5:.25 C5:.25 B4:.25 C5:1.5 D5:.25 C5:.25 B4:.25 A4:.25 B4:1.5 C5:.25 B4:.25 A4:.25 G4:.25 A4 D4 G4 A4 B4 C5 B4:2 A4:2", bpm: 118 },
  rest: { t: "God Rest Ye Merry Gentlemen", fa: "خوش باشید", s: "E4 E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4:2 R E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4:2", bpm: 120 },
};
(function () {
  const X = { jingle: ["bell", "sleigh", "harp"], silent: ["choir", "pad"], wish: ["celesta", "sleigh", "harp"], deck: ["brass", "brush", "harp"], tree: ["musicbox", "pad"], joy: ["organ", "sleigh", "harp"], bells: ["bell", "tick"], plum: ["celesta", "none"], noel: ["harp", "pad"], auld: ["piano", "pad"], angels: ["choir", "sleigh"], rest: ["flute", "brush", "harp"] };
  Object.entries(X).forEach(([k, [inst, rhythm, bass]]) => Object.assign(H.tunes[k], { inst, rhythm, bass }));
  /* Original pieces written for this issue, in Persian modes (k = koron, quarter tone) */
  Object.assign(H.tunes, {
    chelleh: { yalda: 1, t: "شور · سنتور", fa: "شب چله", inst: "santur", rhythm: "daf", bpm: 150, s: "D5 Ek5 F5:2 Ek5 D5 C5 D5:3 F5 G5 A5:2 G5 F5 Ek5 F5:3 G5:.5 F5:.5 Ek5:.5 D5:.5 Ek5 F5 Ek5 D5:2 C5 D5 Ek5 C5 D5:4 A5:.5 A5:.5 A5 Bb5 A5 G5 F5:2 G5 A5 G5 F5 Ek5:2 F5 Ek5 D5 C5 D5:4" },
    anar: { yalda: 1, t: "ماهور · رِنگ", fa: "انار دونه‌دونه", inst: "santur", rhythm: "reng", bpm: 276, bass: "tar", s: "G4 C5 C5 C5:2 D5 E5 E5 E5:2 D5 E5 F5 E5 D5 C5:3 E5 G5 G5 G5:2 A5 G5 F5 E5:2 D5 C5 D5 E5 D5 B4 C5:3 A5:2 G5 F5:2 E5 D5 E5 F5 E5:3 G5 F5 E5 D5 E5 C5 D5 B4 G4 C5:3" },
    korsi: { yalda: 1, t: "دشتی · نی و تار", fa: "زیر کرسی", inst: "ney", rhythm: "pad", bpm: 88, s: "A4:2 Bk4 C5 D5:3 C5:.5 Bk4:.5 C5:2 Bk4 A4:3 R G4 A4:2 C5 D5 E5:2 D5:.5 C5:.5 Bk4:.5 C5:.5 D5:2 C5 Bk4 A4:4 R E5:2 F5 E5 D5:3 C5 D5:.5 C5:.5 Bk4 A4:2 G4 A4:4" },
    ghesseh: { yalda: 1, t: "اصفهان · سنتور", fa: "قصه‌ی مادربزرگ", inst: "santur", rhythm: "daf", bpm: 128, bass: "tar", s: "A4 D5 D5 E5 F5:2 E5 D5 C#5 D5 E5:3 A4 E5 E5 F5 G5:2 F5 E5 F5 E5 D5:3 R F5 G5 A5:2 G5 F5 E5 F5 G5 F5 E5 D5 C#5 D5 E5 C#5 D5:4" },
  });
  H.playlists = { xmas: ["silent", "tree", "noel", "wish", "jingle", "plum", "auld", "deck", "angels", "bells", "joy", "rest"], yalda: ["chelleh", "anar", "korsi", "ghesseh"] };
})();
