/* Feshi's cloud-globe picture, lifted off its sky so each part can move on its own. */
window.Photo = (function () {
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const ready = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'scene/cloud.webp'; });
  const SKY = [134, 164, 172];

  /* cut a rectangle out of the picture; everything cool-blue becomes transparent */
  function lift(img, box, keep) {
    const [x0, y0, w, h] = box;
    const c = make(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, x0, y0, w, h, 0, 0, w, h);
    const data = g.getImageData(0, 0, w, h), d = data.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4;
      const rule = keep ? keep(x + x0, y + y0) : 1;
      if (rule === 2) continue;                 // always solid (the glass)
      let a = rule ? Math.max(0, Math.min(1, (d[k] - d[k + 2] + 10) / 34)) : 0;
      if (a > 0 && a < 1) for (let i = 0; i < 3; i++) d[k + i] = (d[k + i] - (1 - a) * SKY[i]) / a;
      d[k + 3] = a * 255;
    }
    g.putImageData(data, 0, 0);
    return c;
  }

  return { ready, lift, make };
})();
