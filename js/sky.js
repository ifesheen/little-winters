/* The cover's sky: a clean winter gradient, a small gold star for every winter woken, and snow over everything. */
window.Sky = (function () {
  const canvas = document.getElementById('sky');
  const x = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snow = Snow(document.getElementById('snowfall'));
  let W = 0, H = 0, total = 12, lit = 0, flash = 0, dusk = 0, duskGoal = 0;
  let star = null, night = 0, nightGoal = 0;
  const born = [];

  /* the little gold star hanging in the picture */
  Photo.ready.then(img => { if (img) star = Photo.lift(img, [760, 82, 134, 150]); });

  /* where the stars hang: beside the globe, clear of the masthead and the columns of text */
  const SPOTS = [[.29, .42], [.71, .38], [.25, .66], [.74, .58], [.10, .46], [.90, .44], [.32, .86], [.67, .88], [.21, .52], [.82, .34], [.30, .58], [.69, .70], [.15, .37], [.86, .56]];

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener('resize', resize);

  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

  let last = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const t = ms / 1000;
    if (t - last < 1 / 32) return;
    const dt = Math.min(.1, t - last); last = t;
    dusk += (duskGoal - dusk) * Math.min(1, dt);
    night += (nightGoal - night) * Math.min(1, dt * 2);
    flash *= Math.pow(.15, dt);
    const warm = total ? lit / total : 0;

    const g = x.createLinearGradient(0, 0, 0, H);
    const blend = (day, eve, dark, k) => mix(day.map((v, i) => v + (eve[i] - v) * k), dark, night);
    g.addColorStop(0, blend([127, 154, 168], [150, 112, 128], [22, 32, 54], dusk));
    g.addColorStop(.62, blend([169, 188, 194], [196, 152, 158], [49, 66, 96], dusk));
    g.addColorStop(1, blend([217, 213, 204], [234, 197, 178], [92, 98, 124], Math.max(dusk, warm * .5)));
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    if (star) {
      const base = Math.max(18, Math.min(W, H) * .034);
      for (let i = 0; i < Math.min(lit, SPOTS.length); i++) {
        if (born[i] === undefined) born[i] = t;
        const age = Math.min(1, (t - born[i]) / .9);
        const size = base * (i % 3 === 0 ? 1.25 : .85) * (age < 1 ? age * (2 - age) * 1.15 : 1);
        const [sx, sy] = SPOTS[i];
        x.globalAlpha = still ? 1 : .8 + .2 * Math.sin(t * 1.8 + i * 2.1);
        x.drawImage(star, sx * W - size / 2, sy * H - size * .56, size, size * 1.12);
      }
    }
    x.globalAlpha = 1;
    if (flash > .01 && !still) {
      const f = x.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .4, Math.max(W, H) * .65);
      f.addColorStop(0, `rgba(255,236,196,${flash * .75})`); f.addColorStop(1, 'rgba(255,236,196,0)');
      x.fillStyle = f; x.fillRect(0, 0, W, H);
    }
  }

  return {
    start(n) { total = n; resize(); requestAnimationFrame(frame); },
    set(found) { lit = found; born.length = Math.min(born.length, found); },
    gust(v) { snow.gust(v * .5); },
    flash() { flash = 1; },
    dusk(on) { duskGoal = on ? 1 : 0; },
    night(on) { nightGoal = on ? 1 : 0; }
  };
})();
