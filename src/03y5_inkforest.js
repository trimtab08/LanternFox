// ---------- the home forest with the ink line (Dec 12, 2026) ----------
// Row J of the art rework list. The 15 plants a grove grows at home keep their Dec 6 drawings (03p_forestart.js) and
// their boxes and feet. Each is now drawn through the ink pen: trunks, limbs, mushrooms, flowers, berries, acorns and
// thorns get the dark-plum line and a flat second tone; the foliage stays a mass of unlined leaves and gets one ink
// outline round the whole crown (no ball shapes: the outline follows the loose leaves at its edge). Then the plant is
// washed with warm light from the upper left, like the realm forests.
const INK_FOLIAGE = new Set([].concat(...['pink', 'green', 'teal', 'red', 'dusk'].map((k) => [].concat(...FP[k]))).map((s) => s.toLowerCase()));
for (const k of Object.keys(FOREST_DRAW)) {
  const fn = FOREST_DRAW[k], [w, h] = PLANT_DRAW[k], tier = +k.slice(-1);
  PLANT_DRAW[k][2] = (c) => {
    ikOutlined((q) => fn(inkPen(q, { flat: INK_FOLIAGE, leaves: true, lw: tier === 3 ? 1.1 : tier === 2 ? 0.95 : 0.8, min: 2.6 })), tier === 3 ? 1.5 : tier === 2 ? 1.25 : 1)(c);
    ikBake(c, -w * 0.3, -h * 0.8, Math.max(w, h) * 1.1, 0.24);
  };
}

// ---------- village buildings with the ink line ----------
// Row Q: the elf treehouse, the two mushroom cottages, the lantern post, the banner, the Elven Hall and the World Tree are
// drawn through the same pen (their designs and boxes are unchanged); the Wild Stone was redrawn with the night scenery.
// The World Tree is redrawn: its crown was a pile of round balls (Ben: no ball shapes). Now a great twisting trunk with
// a lit hollow, spreading limbs and a crown built from leaf masses like the rest of the home forest, hung with lanterns.
BLD_DRAW.worldtree[2] = (c) => {
  const R = mkRng(977), bk = FP.bark;
  roots2(c, 92, bk);
  bark2(c, [[0, -2, -9], [-7, -50, 9], [7, -100, -7], [0, -150, 5], [0, -198]], 78, 46, bk);
  c.fillStyle = 'rgba(88,176,85,.5)'; ell(c, -24, -30, 14, 6, 0.4); c.fill(); ell(c, 22, -140, 11, 5, -0.4); c.fill(); ell(c, -16, -168, 9, 4, 0.2); c.fill();
  c.fillStyle = bk[0]; c.beginPath(); c.moveTo(-19, -66); c.quadraticCurveTo(-21, -124, 0, -128); c.quadraticCurveTo(21, -124, 19, -66); c.closePath(); c.fill();   // the hollow, and the light in it
  c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(-12, -68); c.quadraticCurveTo(-14, -116, 0, -119); c.quadraticCurveTo(14, -116, 12, -68); c.closePath(); c.fill();
  c.fillStyle = '#fff4c4'; ell(c, 0, -88, 5.5, 13); c.fill();
  limb(c, -8, -172, -74, -186, -120, -214, 27, 9, bk[1]); limb(c, 8, -176, 76, -190, 122, -220, 27, 9, bk[0]);
  limb(c, -5, -184, -40, -232, -66, -266, 19, 7, bk[1]); limb(c, 5, -186, 44, -236, 68, -272, 19, 7, bk[0]); limb(c, 0, -190, -7, -246, 0, -300, 29, 10, bk[1]);
  const cl = [];
  for (let i = -3; i <= 3; i++) cl.push([i * 42 + (R() - 0.5) * 8, -210 - (9 - i * i) * 5 + (R() - 0.5) * 8, 31 + R() * 5, 0]);
  for (let i = -2.5; i <= 2.5; i++) cl.push([i * 46 + (R() - 0.5) * 8, -262 - (6.25 - i * i) * 5 + (R() - 0.5) * 8, 33 + R() * 5, 1]);
  for (let i = -1.5; i <= 1.5; i++) cl.push([i * 48 + (R() - 0.5) * 8, -312 - (2.25 - i * i) * 6 + (R() - 0.5) * 6, 31 + R() * 4, 1]);
  cl.push([0, -344, 27, 1]);
  crown2(c, cl, FP.green, R, 8);
  for (let i = 0; i < 16; i++) { const q = cl[7 + (i % 11)], a = R() * TAU, d = Math.sqrt(R()) * q[2] * 0.8; flower(c, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.8, 3.2, '#fff1d6', '#ffe28a'); }
  for (const [x, y, l] of [[-112, -178, 20], [114, -184, 22], [-58, -186, 30], [60, -190, 26], [-22, -196, 18], [26, -200, 22], [-86, -196, 14], [88, -200, 16]]) {   // lanterns hung under the crown
    c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x, y + l); c.stroke();
    c.fillStyle = '#3a2244'; tri(c, x - 5.4, y + l + 3.4, x, y + l - 1.6, x + 5.4, y + l + 3.4); c.fill();
    c.fillStyle = '#ffd36b'; c.beginPath(); c.roundRect(x - 4.4, y + l + 3.4, 8.8, 10.4, 2.4); c.fill();
    c.fillStyle = '#fff3c0'; ell(c, x, y + l + 9.4, 1.7, 3.2); c.fill();
  }
};
for (const k of ['house', 'cottage', 'cottage2', 'lantern', 'banner', 'hall', 'worldtree']) {
  const fn = BLD_DRAW[k][2], [w, h] = BLD_DRAW[k], big = w > 200;
  BLD_DRAW[k][2] = (c) => {
    ikOutlined((q) => fn(inkPen(q, { flat: INK_FOLIAGE, leaves: true, lw: big ? 1.5 : w > 100 ? 1.2 : 0.9, min: big ? 5 : 2.6 })), big ? 2.2 : w > 100 ? 1.6 : 1.1)(c);
    ikBake(c, -w * 0.3, -h * 0.8, Math.max(w, h) * 1.1, 0.22);
  };
}

// ---------- icons with the ink line ----------
// Rows R and T (icons): fireflies, ingredients, treats and every other icon (weapons, charms, Wild Cards, lands, gifts)
// keep their drawings and are drawn through the pen, so solid shapes carry the dark-plum line.
const INK_ICON_SKIP = new Set([]);
for (const k of Object.keys(ICON_DRAW)) {
  if (INK_ICON_SKIP.has(k)) continue;
  const fn = ICON_DRAW[k];
  ICON_DRAW[k] = (c) => fn(inkPen(c, { lw: 1.25, min: 4, noTone: true }));
}
