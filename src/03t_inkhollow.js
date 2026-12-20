// ---------- the Glowcap Hollows' forest in the ink style (Dec 10, 2026) ----------
// The first realm set redrawn. The old set was one mushroom shape recoloured five times; here each essence is its own
// kind of mushroom, named after the Mushfolk who tend it: Petalcap (bloom), Glowcap (glow), Spinecap (thorn),
// Puffball (spore), Stoutstalk (root). Three sizes each, same boxes and feet as before, so groves place them the same.
const HK_STEM = '#f3e6d0', HK_STEM_D = '#d6c2a8';
function hkStalk(c, x, y, h, w, lean, lw) {   // a curved stalk, a little fat at the foot, shaded down one side
  const tx = x + lean, p = (c) => { c.moveTo(x - w * 0.62, y); c.quadraticCurveTo(x - w * 0.66 + lean * 0.3, y - h * 0.5, tx - w * 0.36, y - h); c.lineTo(tx + w * 0.36, y - h); c.quadraticCurveTo(x + w * 0.3 + lean * 0.5, y - h * 0.5, x + w * 0.7, y); c.quadraticCurveTo(x, y + w * 0.22, x - w * 0.62, y); };
  ikFlat(c, HK_STEM, p);
  ikFlat(c, HK_STEM_D, (c) => { c.moveTo(x + w * 0.7, y); c.quadraticCurveTo(x + w * 0.3 + lean * 0.5, y - h * 0.5, tx + w * 0.36, y - h); c.lineTo(tx + w * 0.08, y - h); c.quadraticCurveTo(x + w * 0.02 + lean * 0.5, y - h * 0.5, x + w * 0.3, y + w * 0.1); c.closePath(); });
  ikInk(c, null, p, lw);
  c.strokeStyle = 'rgba(42,22,48,.3)'; c.lineWidth = lw * 0.55; c.beginPath(); for (const u of [0.25, 0.5, 0.72]) { const sx = x + lean * u - w * 0.3; c.moveTo(sx, y - h * u); c.lineTo(sx + w * 0.22, y - h * u - h * 0.05); } c.stroke();
}
function hkGills(c, x, y, rx, ry, col, lw) { ikInk(c, col, (c) => c.ellipse(x, y, rx, ry, 0, 0, TAU), lw); c.strokeStyle = 'rgba(42,22,48,.32)'; c.lineWidth = lw * 0.5; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(x + i * rx * 0.05, y - ry * 0.3); c.lineTo(x + i * rx * 0.21, y + ry * 0.78); } c.stroke(); }
function hkSkirt(c, x, y, w, lw) { ikInk(c, '#fff6e6', (c) => { c.moveTo(x - w, y); c.quadraticCurveTo(x, y - w * 0.4, x + w, y); c.quadraticCurveTo(x + w * 0.5, y + w * 0.5, x, y + w * 0.3); c.quadraticCurveTo(x - w * 0.5, y + w * 0.5, x - w, y); }, lw * 0.8); }
// ---- Petalcap: a cap like a flower, with a scalloped petal edge
function hkPetal(c, x, y, h, w, P, lw, big) {
  hkStalk(c, x, y, h, w * 0.24, w * 0.05, lw); if (big) hkSkirt(c, x + w * 0.03, y - h * 0.62, w * 0.2, lw);
  const cx = x + w * 0.05, cy = y - h, rx = w * 0.5, n = big ? 7 : 5;
  hkGills(c, cx, cy + w * 0.03, rx * 0.86, w * 0.09, P.gill, lw);
  const cap = (c) => { c.moveTo(cx - rx, cy); c.bezierCurveTo(cx - rx * 1.04, cy - w * 0.5, cx + rx * 1.04, cy - w * 0.5, cx + rx, cy); for (let i = 0; i < n; i++) { const x1 = cx + rx - (i + 1) * (2 * rx / n), xm = cx + rx - (i + 0.5) * (2 * rx / n); c.quadraticCurveTo(xm, cy + w * 0.15, x1, cy + (i === n - 1 ? 0 : w * 0.02)); } };
  ikFlat(c, P.cap, cap);
  ikFlat(c, P.dark, (c) => { c.moveTo(cx + rx * 0.2, cy - w * 0.36); c.bezierCurveTo(cx + rx * 0.9, cy - w * 0.3, cx + rx, cy - w * 0.06, cx + rx, cy); c.quadraticCurveTo(cx + rx * 0.6, cy + w * 0.05, cx + rx * 0.3, cy + w * 0.04); c.quadraticCurveTo(cx + rx * 0.5, cy - w * 0.16, cx + rx * 0.2, cy - w * 0.36); });
  ikFlat(c, '#ff9ccb', (c) => c.ellipse(cx - rx * 0.42, cy - w * 0.25, rx * 0.3, w * 0.07, -0.5, 0, TAU));
  ikInk(c, null, cap, lw);
  c.strokeStyle = 'rgba(42,22,48,.35)'; c.lineWidth = lw * 0.55; c.beginPath(); for (let i = 1; i < n; i++) { const xi = cx + rx - i * (2 * rx / n); c.moveTo(xi, cy + w * 0.02); c.lineTo(cx + (xi - cx) * 0.72, cy - w * 0.14); } c.stroke();
  for (const [sx, sy, r] of [[-0.2, -0.2, 0.045], [0.1, -0.29, 0.04], [0.26, -0.13, 0.035], [-0.02, -0.1, 0.03]]) ikFlat(c, P.spot, (c) => c.arc(cx + sx * w, cy + sy * w, r * w, 0, TAU));
}
// ---- Glowcap: a tall bell that glows from inside
function hkBell(c, x, y, w, hh, P, lw, lit) {   // (x, y) is the middle of the bell's mouth
  if (lit) ikGlow(c, x, y + hh * 0.1, w * 0.9, '159,240,255', 0.36);   // gentle: a grove stacks many of these
  ikInk(c, lit ? '#eaffff' : P.gill, (c) => c.ellipse(x, y, w * 0.5, w * 0.14, 0, 0, TAU), lw);
  const bell = (c) => { c.moveTo(x - w * 0.56, y + w * 0.02); c.bezierCurveTo(x - w * 0.34, y - hh * 0.3, x - w * 0.36, y - hh * 0.95, x, y - hh); c.bezierCurveTo(x + w * 0.36, y - hh * 0.95, x + w * 0.34, y - hh * 0.3, x + w * 0.56, y + w * 0.02); c.quadraticCurveTo(x, y - w * 0.16, x - w * 0.56, y + w * 0.02); };
  ikFlat(c, P.cap, bell);
  ikFlat(c, P.dark, (c) => { c.moveTo(x + w * 0.1, y - hh * 0.92); c.bezierCurveTo(x + w * 0.36, y - hh * 0.8, x + w * 0.34, y - hh * 0.3, x + w * 0.56, y + w * 0.02); c.quadraticCurveTo(x + w * 0.36, y - w * 0.06, x + w * 0.22, y - w * 0.1); c.quadraticCurveTo(x + w * 0.26, y - hh * 0.5, x + w * 0.1, y - hh * 0.92); });
  ikFlat(c, '#8fe0f4', (c) => c.ellipse(x - w * 0.17, y - hh * 0.62, w * 0.07, hh * 0.2, 0.12, 0, TAU));
  ikInk(c, null, bell, lw);
  for (const [sx, sy] of [[-0.06, 0.34], [0.14, 0.56], [-0.2, 0.2], [0.04, 0.78]]) ikFlat(c, P.spot, (c) => c.arc(x + sx * w, y - hh * sy, w * 0.045, 0, TAU));
}
function hkGlowcap(c, x, y, h, w, P, lw, lit) { hkStalk(c, x, y, h, w * 0.2, w * 0.08, lw); hkBell(c, x + w * 0.08, y - h + w * 0.06, w, w * 0.92, P, lw, lit); }
// ---- Spinecap: a crooked pointed hat, all thorns
function hkSpine(c, x, y, h, w, P, lw, big) {
  hkStalk(c, x, y, h, w * 0.26, -w * 0.04, lw);
  c.fillStyle = '#5a2a2c'; for (const [u, s] of big ? [[0.3, -1], [0.55, 1], [0.76, -1]] : [[0.45, 1]]) { const px = x - w * 0.04 * u + s * w * 0.1, py = y - h * u; ikInk(c, '#8a3a38', (c) => { c.moveTo(px, py + w * 0.04); c.lineTo(px + s * w * 0.13, py - w * 0.03); c.lineTo(px, py - w * 0.05); c.closePath(); }, lw * 0.7); }
  const cx = x - w * 0.04, cy = y - h, rx = w * 0.5, hh = w * 0.95, tipx = cx + w * 0.2, tipy = cy - hh;
  hkGills(c, cx, cy + w * 0.03, rx * 0.84, w * 0.08, P.gill, lw);
  const L = (u) => [cx - rx + (tipx - cx + rx) * u - Math.sin(u * Math.PI) * w * 0.05, cy - hh * u * (0.7 + 0.3 * u)], R = (u) => [cx + rx + (tipx - cx - rx) * u + Math.sin(u * Math.PI) * w * 0.1, cy - hh * u * (0.55 + 0.45 * u)];
  for (const u of big ? [0.16, 0.36, 0.56, 0.76] : [0.25, 0.55]) for (const [pt, s] of [[L(u), -1], [R(u), 1]]) ikInk(c, P.spot, (c) => { c.moveTo(pt[0] - s * w * 0.02, pt[1] + w * 0.06); c.lineTo(pt[0] + s * w * 0.15, pt[1] - w * 0.05); c.lineTo(pt[0] - s * w * 0.02, pt[1] - w * 0.07); c.closePath(); }, lw * 0.75);
  const cap = (c) => { c.moveTo(cx - rx, cy); c.quadraticCurveTo(L(0.5)[0] - w * 0.02, L(0.5)[1], tipx, tipy); c.quadraticCurveTo(R(0.5)[0] + w * 0.02, R(0.5)[1], cx + rx, cy); c.quadraticCurveTo(cx, cy + w * 0.13, cx - rx, cy); };
  ikFlat(c, P.cap, cap);
  ikFlat(c, P.dark, (c) => { c.moveTo(tipx, tipy); c.quadraticCurveTo(R(0.5)[0] + w * 0.02, R(0.5)[1], cx + rx, cy); c.quadraticCurveTo(cx + rx * 0.6, cy + w * 0.07, cx + rx * 0.34, cy + w * 0.07); c.quadraticCurveTo(cx + rx * 0.5, cy - hh * 0.45, tipx, tipy); });
  ikFlat(c, '#f0786e', (c) => c.ellipse(cx - rx * 0.36, cy - hh * 0.24, rx * 0.14, hh * 0.16, 0.5, 0, TAU));
  ikInk(c, null, cap, lw);
  c.strokeStyle = 'rgba(42,22,48,.35)'; c.lineWidth = lw * 0.55; c.beginPath(); for (const u of [0.3, 0.52, 0.72]) { const a = L(u), b = R(u); c.moveTo(a[0] + w * 0.04, a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + w * 0.07, b[0] - w * 0.04, b[1]); } c.stroke();
}
// ---- Puffball: round, warty, puffing spores from a hole in the top
function hkPuff(c, x, y, r, P, lw, puff) {
  const cy = y - r * 0.86, body = (c) => { c.moveTo(x - r * 0.34, y); c.quadraticCurveTo(x - r * 0.3, y - r * 0.16, x - r * 0.82, y - r * 0.42); c.bezierCurveTo(x - r * 1.36, y - r * 1.2, x - r * 0.6, y - r * 1.92, x, y - r * 1.9); c.bezierCurveTo(x + r * 0.6, y - r * 1.92, x + r * 1.36, y - r * 1.2, x + r * 0.82, y - r * 0.42); c.quadraticCurveTo(x + r * 0.3, y - r * 0.16, x + r * 0.36, y); c.quadraticCurveTo(x, y + r * 0.12, x - r * 0.34, y); };
  ikFlat(c, P.cap, body);
  ikFlat(c, P.dark, (c) => { c.moveTo(x + r * 0.3, y - r * 1.84); c.bezierCurveTo(x + r * 0.86, y - r * 1.7, x + r * 1.34, y - r * 1.1, x + r * 0.82, y - r * 0.42); c.quadraticCurveTo(x + r * 0.36, y - r * 0.2, x + r * 0.36, y); c.lineTo(x + r * 0.08, y + r * 0.04); c.quadraticCurveTo(x + r * 0.9, y - r * 0.9, x + r * 0.3, y - r * 1.84); });
  ikFlat(c, '#ffe08a', (c) => c.ellipse(x - r * 0.46, cy - r * 0.36, r * 0.3, r * 0.17, -0.6, 0, TAU));
  ikInk(c, null, body, lw);
  for (const [sx, sy, k] of [[-0.5, -0.9, 0.1], [0.14, -1.3, 0.11], [0.56, -0.8, 0.09], [-0.1, -0.62, 0.08], [-0.66, -1.36, 0.07], [0.46, -1.5, 0.07]]) ikInk(c, P.spot, (c) => c.arc(x + sx * r, y + sy * r, k * r, 0, TAU), lw * 0.5);
  ikFlat(c, IK_INK, (c) => c.ellipse(x, y - r * 1.86, r * 0.2, r * 0.08, 0, 0, TAU));
  if (puff) for (const [sx, sy, k] of [[-0.1, -2.14, 0.1], [0.24, -2.4, 0.08], [-0.3, -2.58, 0.07], [0.1, -2.8, 0.055], [0.44, -2.1, 0.05]]) { ikGlow(c, x + sx * r, y + sy * r, k * r * 3, '255,226,138', 0.5); ikFlat(c, P.gill, (c) => c.arc(x + sx * r, y + sy * r, k * r, 0, TAU)); }
}
// ---- Stoutstalk: a fat trunk of a stalk with broad flat caps in shelves, mossy, rooted
function hkShelf(c, x, y, rx, P, lw, moss) {
  const th = rx * 0.3, top = (c) => c.ellipse(x, y - th, rx, rx * 0.24, 0, 0, TAU);
  ikInk(c, P.dark, (c) => { c.moveTo(x - rx, y - th); c.quadraticCurveTo(x - rx * 0.9, y + th * 0.1, x - rx * 0.3, y + th * 0.3); c.lineTo(x + rx * 0.3, y + th * 0.3); c.quadraticCurveTo(x + rx * 0.9, y + th * 0.1, x + rx, y - th); c.closePath(); }, lw);
  ikInk(c, P.cap, top, lw); ikFlat(c, '#a878d4', (c) => c.ellipse(x - rx * 0.3, y - th - rx * 0.05, rx * 0.42, rx * 0.09, -0.1, 0, TAU));
  c.strokeStyle = 'rgba(42,22,48,.32)'; c.lineWidth = lw * 0.5; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(x + i * rx * 0.26, y - th * 0.5 + Math.abs(i) * th * 0.06); c.lineTo(x + i * rx * 0.2, y + th * 0.16); } c.stroke();
  for (const [sx, sy, k] of [[0.3, -0.02, 0.07], [-0.1, 0.06, 0.05], [0.6, 0.02, 0.045]]) ikFlat(c, P.spot, (c) => c.ellipse(x + sx * rx, y - th + sy * rx, k * rx, k * rx * 0.5, 0, 0, TAU));
  if (moss) ikInk(c, '#58b05a', (c) => { c.moveTo(x - rx * 0.86, y - th - rx * 0.1); c.quadraticCurveTo(x - rx * 0.4, y - th - rx * 0.36, x + rx * 0.06, y - th - rx * 0.22); c.quadraticCurveTo(x - rx * 0.16, y - th - rx * 0.12, x - rx * 0.3, y - th - rx * 0.16); c.quadraticCurveTo(x - rx * 0.56, y - th - rx * 0.04, x - rx * 0.86, y - th - rx * 0.1); }, lw * 0.7);
}
function hkStout(c, x, y, h, w, P, lw, big) {
  for (const [s, l] of [[-1, 0.3], [1, 0.34], [-1, 0.16]]) ikLimb(c, HK_STEM_D, [[x + s * w * 0.1, y - w * 0.04], [x + s * w * (0.2 + l * 0.5), y + w * 0.01], [x + s * w * (0.26 + l), y + w * 0.03]], lw * 1.3);
  hkStalk(c, x, y, h, w * 0.4, w * 0.03, lw);
  if (big) { hkShelf(c, x - w * 0.27, y - h * 0.36, w * 0.24, P, lw * 0.85, false); hkShelf(c, x + w * 0.3, y - h * 0.58, w * 0.2, P, lw * 0.85, true); }
  hkShelf(c, x + w * 0.03, y - h + w * 0.06, w * 0.5, P, lw, true);
}
const HK_LEAD = { bloom: hkPetal, glow: hkGlowcap, thorn: hkSpine, root: hkStout };
for (const e of ['bloom', 'glow', 'thorn', 'spore', 'root']) {
  const P = SHROOM_PAL[e], lead = HK_LEAD[e];
  const one = (c, x, y, h, w, lw, big) => { if (e !== 'spore') lead(c, x, y, h, w, P, lw, big); else if (h < 20) hkPuff(c, x, y, w * 0.34, P, lw, big); else { hkStalk(c, x, y, h * 0.46, w * 0.3, 0, lw); hkPuff(c, x, y - h * 0.4, h * 0.5, P, lw, big); } };   // big puffballs stand on a short stalk
  PLANT_DRAW['m_' + e + '1'][2] = (c) => { one(c, -6.5, 0, 8, 11, 1.1, false); one(c, 5, 0, 13, 14, 1.2, false); one(c, -0.5, 2.5, 5, 8, 1, false); ikTuft(c, 11.5, 1, 2.6); };
  PLANT_DRAW['m_' + e + '2'][2] = (c) => { one(c, -19, 0, 11, 15, 1.3, false); one(c, 19, 2, 8, 12, 1.2, false); one(c, 0, 0, 38, 44, 1.7, false); ikTuft(c, -9, 3, 3.4); ikTuft(c, 26, 4, 3); if (e !== 'glow') ikBake(c, -18, -54, 70, 0.26); };
  PLANT_DRAW['m_' + e + '3'][2] = (c) => {
    one(c, -37, 0, 15, 20, 1.4, false); one(c, 35, 2, 11, 16, 1.3, false); one(c, -24, 5, 7, 11, 1.2, false);
    if (e === 'glow') { // a crook of a stalk with three lantern bells hanging from it, and one great bell on top
      hkStalk(c, 0, 0, 74, 15, 6, 2);
      for (const [bx, by, bw] of [[-40, -46, 16], [40, -40, 15]]) { ikLimb(c, HK_STEM_D, [[3, by - 26], [bx * 0.55, by - bw * 1.5], [bx, by - bw * 0.92]], 1.5); hkBell(c, bx, by, bw, bw * 0.95, P, 1.5, true); }
      hkBell(c, 7, -68, 66, 46, P, 2, true);
    } else one(c, 0, 0, 70, e === 'spore' ? 74 : 84, 2, true);
    if (e === 'bloom') { for (const [x, y] of [[-26, -92], [20, -100], [36, -84]]) ikFlower(c, x, y + 6, 2.6, '#fff0f8'); ikMoth(c, 12, -78, 0.9, 0.3); }
    if (e === 'thorn') { ikLimb(c, '#8a3a38', [[-9, -4], [-15, -20], [-3, -34], [-11, -50]], 1.7); for (const [x, y, s] of [[-15, -20, -1], [-3, -34, 1], [-11, -50, -1]]) ikInk(c, P.spot, (c) => { c.moveTo(x, y + 2); c.lineTo(x + s * 6, y - 1.6); c.lineTo(x, y - 2.4); c.closePath(); }, 1); }
    if (e === 'spore') { hkPuff(c, 27, -2, 11, P, 1.5, false); for (const [x, y] of [[-30, -52], [-22, -74], [30, -62], [34, -38], [-36, -30]]) { ikGlow(c, x, y, 6, '255,226,138', 0.45); ikFlat(c, P.gill, (c) => c.arc(x, y, 1.7, 0, TAU)); } }
    if (e === 'root') { ikLantern(c, -31, -48, 0.05, 0.5, 1.1); c.beginPath(); c.moveTo(-31, -55); c.lineTo(-31, -48); c.strokeStyle = IK_INK; c.lineWidth = 1; c.stroke(); ikLeaf(c, 4, -76, -0.5, 9, '#5cb478'); ikLeaf(c, 4, -76, 0.6, 8, '#4fa56c'); }
    ikTuft(c, -14, 4, 4); ikTuft(c, 44, 5, 3.6); ikTuft(c, -46, 3, 3.4);
    if (e !== 'glow') ikBake(c, -30, -100, 130, 0.24);   // the Glowcap lights itself
  };
}
