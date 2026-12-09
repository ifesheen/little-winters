const NS = "http://www.w3.org/2000/svg";
const $ = (s, el = document) => el.querySelector(s);

// Append SVG markup into a parent and return the new <g>.
function G(parent, markup = "", attrs = {}) {
  const g = document.createElementNS(NS, "g");
  for (const k in attrs) g.setAttribute(k, attrs[k]);
  g.innerHTML = markup;
  parent.appendChild(g);
  return g;
}
function H(parent, tag, cls, html = "") {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.innerHTML = html;
  parent.appendChild(e);
  return e;
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Timers that all die together when a scene closes.
function Clock() {
  const ids = new Set(), rafs = new Set();
  let dead = false;
  const c = {
    wait(ms, fn) { const id = setTimeout(() => { ids.delete(id); if (!dead) fn(); }, ms); ids.add(id); },
    tween(ms, step, done) {
      let t0;
      const f = now => {
        if (dead) return;
        t0 ??= now;
        const t = clamp((now - t0) / ms, 0, 1);
        step(t);
        if (t < 1) rafs.add(requestAnimationFrame(f)); else done && done();
      };
      rafs.add(requestAnimationFrame(f));
    },
    loop(fn) {
      let last;
      const f = now => {
        if (dead) return;
        const dt = Math.min(.05, (now - (last ?? now)) / 1000); last = now;
        fn(dt, now / 1000);
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    },
    stop() { dead = true; ids.forEach(clearTimeout); rafs.forEach(cancelAnimationFrame); }
  };
  return c;
}

// All sound is synthesised here; off until the speaker button is pressed.
const Sound = (() => {
  let ac, on = false, timer, step = 0;
  // Jingle Bells (public domain), semitones from C5; null = rest
  const tune = [4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,4,2,2,4,2,null,7,null];
  function tone(freq, dur = .25, vol = .08, type = "sine", delay = 0) {
    if (!on) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ac.destination);
    o.start(t); o.stop(t + dur);
  }
  const note = n => 523.25 * Math.pow(2, n / 12);
  return {
    toggle() {
      on = !on;
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      clearInterval(timer);
      if (on) timer = setInterval(() => {
        const n = tune[step++ % tune.length];
        if (n !== null) { tone(note(n), .7, .035); tone(note(n) * 2, .4, .012); }
      }, 320);
      return on;
    },
    chime() { [0,4,7,12].forEach((n, i) => tone(note(n + 7), .5, .07, "triangle", i * .07)); },
    pop() { tone(500 + Math.random() * 500, .1, .1); },
    boom() { tone(70 + Math.random() * 40, .7, .18, "triangle"); for (let i = 0; i < 8; i++) tone(1200 + Math.random() * 2000, .08, .015, "square", .2 + Math.random() * .6); }
  };
})();
