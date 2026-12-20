// Draws the app icons from the game's own fox into src/pwa/icons. Run after build.py: node test/pwa_icons.js
const { open } = require('./lib');
const fs = require('fs'), path = require('path');
(async () => {
  const save = { v: 1, wgV: 1, famV: 1, tutV: 1, set: { sfx: false, music: false }, chars: ['kit'], sel: 'kit' };
  const { browser, page } = await open({ width: 800, height: 600 }, { save });
  const out = await page.evaluate(() => {
    const L = __lf, TAU = Math.PI * 2;
    const draw = (px, fit) => {   // fit: how much of the square the fox may fill (smaller for the maskable icon's safe zone)
      const cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d'), S = px / 512;
      c.scale(S, S);
      const bg = c.createRadialGradient(256, 300, 20, 256, 300, 420); bg.addColorStop(0, '#1f5a50'); bg.addColorStop(0.55, '#123a35'); bg.addColorStop(1, '#081b19'); c.fillStyle = bg; c.fillRect(0, 0, 512, 512);
      // stars, placed by number
      for (let i = 0; i < 26; i++) { const x = (i * 197 + 61) % 512, y = (i * 113 + 37) % 300, r = 1.2 + (i % 3) * 0.7; c.fillStyle = `rgba(255,244,214,${0.35 + (i % 4) * 0.13})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      // crescent moon behind the fox
      const mx = 256 + 118 * fit, my = 256 - 128 * fit, mr = 84 * fit;
      const mg = c.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 2.2); mg.addColorStop(0, 'rgba(210,222,255,.30)'); mg.addColorStop(1, 'rgba(210,222,255,0)'); c.fillStyle = mg; c.beginPath(); c.arc(mx, my, mr * 2.2, 0, TAU); c.fill();
      c.save(); c.translate(mx, my); c.rotate(-0.5); c.beginPath(); c.arc(0, 0, mr, 0.75, 5.55); c.arc(mr * 0.46, -mr * 0.08, mr * 0.78, 5.25, 1.02, true); c.closePath(); c.fillStyle = '#f3ecd2'; c.fill(); c.lineWidth = 6 * fit; c.strokeStyle = '#2a1630'; c.lineJoin = 'round'; c.stroke(); c.restore();
      // a grass mound to stand on
      const gy = 256 + 128 * fit;
      c.fillStyle = '#2a1630'; c.beginPath(); c.ellipse(256, gy + 20 * fit, 206 * fit, 60 * fit, 0, 0, TAU); c.fill();
      c.fillStyle = '#3f8f63'; c.beginPath(); c.ellipse(256, gy + 22 * fit, 200 * fit, 55 * fit, 0, 0, TAU); c.fill();
      c.fillStyle = '#56ab74'; c.beginPath(); c.ellipse(240, gy + 12 * fit, 150 * fit, 34 * fit, 0, 0, TAU); c.fill();
      c.fillStyle = bg; c.fillRect(0, 512 - 2, 512, 2);
      // warm lantern light, then Kit
      const B = L.kitFormBox(0), w = B[2] - B[0], h = B[3] - B[1], k = 330 * fit / Math.max(w, h), ox = 256 - (B[0] + w / 2) * k, oy = gy + 6 * fit - B[3] * k;
      const lg = c.createRadialGradient(ox + 21 * k, oy + 6 * k, 4, ox + 21 * k, oy + 6 * k, 190 * fit); lg.addColorStop(0, 'rgba(255,214,120,.55)'); lg.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = lg; c.beginPath(); c.arc(ox + 21 * k, oy + 6 * k, 190 * fit, 0, TAU); c.fill();
      c.save(); c.translate(ox, oy); c.scale(k, k); L.inkKit(c, { still: true, form: 0 }, 'side'); c.restore();
      return cv.toDataURL('image/png');
    };
    return { 'icon-512.png': draw(512, 1), 'icon-192.png': draw(192, 1), 'apple-touch-icon.png': draw(180, 0.94), 'icon-maskable-512.png': draw(512, 0.7) };
  });
  const dir = path.join(__dirname, '..', 'src', 'pwa', 'icons'); fs.mkdirSync(dir, { recursive: true });
  for (const k in out) fs.writeFileSync(path.join(dir, k), Buffer.from(out[k].split(',')[1], 'base64'));
  console.log('icons', Object.keys(out).join(' '));
  await browser.close();
})();
