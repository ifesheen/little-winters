/* The four charms hanging under the cloud: cut from the picture so they can swing, light up and ring. */
window.Charms = (function () {
  const CROP = [70, 140, 980, 1100];
  const LIST = [
    /* each begins just below the cloud, so no cloud travels with the swing */
    { id: 'moon', label: 'Moon charm: day or night', pivot: [378, 933], rects: [[368, 933, 20, 57], [332, 988, 101, 146]] },
    { id: 'bell', label: 'Bell charm: ring it', pivot: [489, 942], rects: [[479, 942, 20, 176], [446, 1116, 88, 112]] },
    { id: 'star', label: 'Star charm: a clue', pivot: [563, 936], rects: [[554, 936, 18, 24], [504, 958, 120, 108]],
      shape: [[554, 936], [572, 936], [579, 958], [602, 959], [604, 984], [624, 988], [624, 1066], [504, 1066], [504, 988], [524, 984], [526, 959], [548, 958]] },
    { id: 'bauble', label: 'Glass charm: change the snow', pivot: [749, 936], rects: [[739, 936, 20, 68], [699, 1002, 104, 148]] }
  ];
  const inside = (r, px, py) => px >= r[0] && px < r[0] + r[2] && py >= r[1] && py < r[1] + r[3];
  function inShape(points, px, py) {
    let hit = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[i], [bx, by] = points[j];
      if ((ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax) hit = !hit;
    }
    return hit;
  }
  const mine = (c, px, py) => c.shape ? inShape(c.shape, px, py) : c.rects.some(r => inside(r, px, py));
  const covers = (px, py) => LIST.some(c => mine(c, px, py));
  const swing = LIST.map(() => ({ a: 0, w: 0, glow: 0 }));
  const listeners = [];

  Photo.ready.then(img => {
    if (!img) return;
    LIST.forEach(c => {
      const x0 = Math.min(...c.rects.map(r => r[0])), y0 = Math.min(...c.rects.map(r => r[1]));
      const x1 = Math.max(...c.rects.map(r => r[0] + r[2])), y1 = Math.max(...c.rects.map(r => r[1] + r[3]));
      c.at = [x0, y0];
      c.sprite = Photo.lift(img, [x0, y0, x1 - x0, y1 - y0], (px, py) => mine(c, px, py) ? 1 : 0);
    });
  });

  function draw(x, t, dt) {
    LIST.forEach((c, i) => {
      if (!c.sprite) return;
      const s = swing[i], body = c.rects[1];
      const length = body[1] + body[3] / 2 - c.pivot[1];
      s.w += (-2300 / length * Math.sin(s.a) + Math.sin(t * .9 + i * 2) * .12) * dt;
      s.w *= Math.pow(.45, dt);
      s.a = Math.max(-.7, Math.min(.7, s.a + s.w * dt));
      s.glow *= Math.pow(.08, dt);
      x.save();
      x.translate(c.pivot[0], c.pivot[1]);
      x.rotate(s.a);
      if (s.glow > .02) {
        const g = x.createRadialGradient(0, length, 0, 0, length, 130);
        g.addColorStop(0, `rgba(255,232,170,${s.glow})`); g.addColorStop(1, 'rgba(255,232,170,0)');
        x.fillStyle = g; x.beginPath(); x.arc(0, length, 130, 0, 6.3); x.fill();
      }
      x.drawImage(c.sprite, c.at[0] - c.pivot[0], c.at[1] - c.pivot[1]);
      x.restore();
    });
  }
  /* for postcards: the charms hanging still, in the globe's own coordinates */
  function still(g) {
    LIST.forEach(c => { if (c.sprite) g.drawImage(c.sprite, c.at[0] - CROP[0], c.at[1] - CROP[1]); });
  }

  const index = id => LIST.findIndex(c => c.id === id);
  function push(v) { swing.forEach((s, i) => { s.w = Math.max(-5, Math.min(5, s.w + v * (.8 + i * .15))); }); }
  function ring(id, quiet) {
    const i = index(id);
    swing[i].w += (Math.random() < .5 ? -1 : 1) * 2.6;
    swing[i].glow = 1;
    if (!quiet) Sound.chime(i);
  }

  /* real buttons over the charms, so they work by touch and keyboard */
  const orb = document.getElementById('orb');
  LIST.forEach(c => {
    const b = document.createElement('button'), r = c.rects[1];
    b.type = 'button'; b.className = 'charm'; b.dataset.charm = c.id;
    b.setAttribute('aria-label', c.label); b.title = c.label;
    b.style.left = ((r[0] + r[2] / 2 - CROP[0]) / CROP[2] * 100) + '%';
    b.style.top = ((r[1] + r[3] / 2 - CROP[1]) / CROP[3] * 100) + '%';
    b.style.width = (r[2] / CROP[2] * 100) + '%';
    b.style.height = (r[3] / CROP[3] * 100) + '%';
    b.onclick = () => { ring(c.id); listeners.forEach(f => f(c.id)); };
    orb.appendChild(b);
  });

  return { draw, still, covers, push, ring, on: f => listeners.push(f), ids: LIST.map(c => c.id) };
})();
