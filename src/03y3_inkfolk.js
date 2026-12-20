// ---------- the animals and the locals in the ink style (Dec 11, 2026) ----------
// Ben: "Let's rework the locals and the animals." All 35 animals (6 common, 9 rare friends, 20 realm creatures) and all
// 25 locals (elves, Mushfolk, Pixie Court, Glimmerlings, Stonesingers x 5 kinds) redrawn with the dark-plum line and flat
// two-tone bodies. Same creatures, same colours, same boxes and feet (feet at 0,0, facing right), so homes, visits,
// portraits and the Field Guide pick them up unchanged. Creatures keep their eyes; nothing else gains one.
const WK = '#2a1630', WLW = 1.2;
function wkF(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = WK; c.lineWidth = lw || WLW; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }   // finish the current path: fill, then the ink line
function wkE(c, x, y, rx, ry, rot, fill, lw) { ell(c, x, y, rx, ry, rot || 0); wkF(c, fill, lw); }
function wkC(c, x, y, r, fill, lw) { circ(c, x, y, r); wkF(c, fill, lw); }
function wkT(c, a, b, d, e, f, g, fill, lw) { tri(c, a, b, d, e, f, g); wkF(c, fill, lw); }
function wkP(c, pts, fill, lw) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); wkF(c, fill, lw); }   // a closed shape from a flat list of points
function wkL(c, col, pts, w, lw) {   // a limb, stalk or tail: a coloured stroke with ink under it (three points make a curve)
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.strokeStyle = WK; c.lineWidth = w + (lw || WLW) * 1.7; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function wkS(c, col, w, lw) { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = WK; c.lineWidth = w + (lw || WLW) * 1.7; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }   // stroke the current path in a colour with ink under it
function wkTone(c, path, base, dark, lw, lx, ly, lrx, lry) {   // a two-tone shape: dark all over, the lighter tone as an ellipse up and to the left, then the line
  c.beginPath(); path(c); c.fillStyle = dark; c.fill();
  c.save(); c.beginPath(); path(c); c.clip(); c.fillStyle = base; c.beginPath(); c.ellipse(lx, ly, lrx, lry, 0, 0, TAU); c.fill(); c.restore();
  c.beginPath(); path(c); wkF(c, null, lw);
}
function wkB(c, x, y, rx, ry, base, dark, lw) { wkTone(c, (c) => c.ellipse(x, y, rx, ry, 0, 0, TAU), base, dark, lw, x - rx * 0.14, y - ry * 0.34, rx * 1.02, ry * 0.84); }   // a two-tone ellipse: most bodies and heads
function wkEye(c, x, y, r) { c.fillStyle = '#1a1020'; circ(c, x, y, r); c.fill(); c.fillStyle = '#ffffff'; circ(c, x + r * 0.3, y - r * 0.35, r * 0.4); c.fill(); }
function wkBlush(c, x, y, r, col) { c.fillStyle = col || 'rgba(255,120,150,.5)'; ell(c, x, y, r, r * 0.7); c.fill(); }
function wkShadow(c, rx, ry) { c.fillStyle = 'rgba(42,22,48,.26)'; ell(c, 0, 0.4, rx, ry || rx * 0.24); c.fill(); }
function wkLeaf(c, x, y, l, w, a, fill, lw) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w, l, 0); c.quadraticCurveTo(0, w, -l, 0); c.closePath(); wkF(c, fill, lw); c.restore(); }
function wkFlower(c, x, y, s, col, mid, lw) { for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 0.3; wkC(c, x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.72, col, lw || 0.8); } c.fillStyle = col; circ(c, x, y, s * 0.9); c.fill(); c.fillStyle = mid || '#ffe28a'; circ(c, x, y, s * 0.5); c.fill(); }
function wkShroom(c, x, y, w, h, cap, spot, lw) {   // a little mushroom standing on (x, y)
  c.beginPath(); c.rect(x - w * 0.16, y - h * 0.55, w * 0.32, h * 0.55); wkF(c, '#f4e8d4', lw || 0.8);
  c.beginPath(); c.moveTo(x - w / 2, y - h * 0.5); c.quadraticCurveTo(x - w * 0.5, y - h, x, y - h); c.quadraticCurveTo(x + w * 0.5, y - h, x + w / 2, y - h * 0.5); c.closePath(); wkF(c, cap, lw || 0.8);
  if (spot) { c.fillStyle = spot; circ(c, x - w * 0.16, y - h * 0.74, w * 0.09); c.fill(); circ(c, x + w * 0.18, y - h * 0.68, w * 0.07); c.fill(); }
}
function wkGem(c, x, y, h, w, P, tilt, lw) {   // a cut crystal standing on (x, y): light face, dark face, ink
  c.save(); c.translate(x, y); c.rotate(tilt || 0);
  c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.72); c.lineTo(0, -h); c.lineTo(w, -h * 0.72); c.lineTo(w, 0); c.closePath(); c.fillStyle = P.c; c.fill();
  c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.72); c.lineTo(0, -h); c.lineTo(0, 0); c.closePath(); c.fillStyle = P.a; c.fill();
  c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.72); c.lineTo(0, -h); c.lineTo(w, -h * 0.72); c.lineTo(w, 0); c.closePath(); wkF(c, null, lw || 0.9);
  c.restore();
}
function wkStar(c, x, y, r1, r2, n, fill, lw) { star(c, x, y, r1, r2, n); wkF(c, fill, lw || 0.7); }
function wkSpiral(c, x, y, n, k, col, lw) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < n; i++) { const a = i * 0.42, r = 0.4 + i * k; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); }
function wkNote(c, x, y, s, col) { c.beginPath(); c.moveTo(x + 1.5 * s, y); c.lineTo(x + 1.5 * s, y - 5.4 * s); c.lineTo(x + 3.8 * s, y - 4 * s); wkS(c, col, 0.8 * s, 0.7); wkE(c, x, y, 1.9 * s, 1.4 * s, -0.4, col, 0.8); }

// ---- shared bodies
function wkBunny(c, fur, dark, ear, cheek) {
  wkShadow(c, 8);
  wkC(c, -8, -6.5, 2.6, '#ffffff', 1.1);
  wkB(c, -1.5, -5.5, 7, 5.2, fur, dark);
  wkE(c, -3.6, -1.3, 3.4, 1.5, 0, fur, 1.1); wkE(c, 3, -1.2, 2.2, 1.3, 0, fur, 1.1);
  wkE(c, 2.8, -17, 1.8, 5.4, -0.25, fur); c.fillStyle = ear; ell(c, 2.9, -16.5, 0.8, 3.7, -0.25); c.fill();
  wkE(c, 5.8, -16.5, 1.7, 5.2, 0.15, fur); c.fillStyle = ear; ell(c, 5.9, -16, 0.75, 3.5, 0.15); c.fill();
  wkB(c, 4.6, -9.5, 4.4, 4.4, fur, dark);
  wkEye(c, 6.4, -10.3, 1.1); c.fillStyle = cheek || '#ff8fab'; circ(c, 8.9, -8.7, 0.8); c.fill(); wkBlush(c, 4.4, -7.9, 1.2);
}
function wkSnail(c, foot, stalk, base, dark, coil) {
  wkShadow(c, 8.5);
  c.beginPath(); c.moveTo(7.4, -6); c.lineTo(7, -9.5); c.moveTo(8.8, -6); c.lineTo(9.8, -9.2); wkS(c, stalk, 0.8, 0.9);
  c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(0, -2.5, 6, -2); c.quadraticCurveTo(8.5, -3, 8.5, -6.5); c.quadraticCurveTo(10, -3, 9, 0); c.closePath(); wkF(c, foot);
  wkC(c, 7, -9.7, 0.9, '#1a1020', 0.5); wkC(c, 9.8, -9.4, 0.9, '#1a1020', 0.5);
  wkTone(c, (c) => c.arc(-1, -6.5, 5.9, 0, TAU), base, dark, WLW, -2.2, -8.2, 5.2, 4.6);
  wkSpiral(c, -1, -6.5, 26, 0.19, coil, 0.9);
}
function wkDeer(c, fur, dark, leg, legFar, big) {   // fawn (small) and the stags (big) share a build
  const k = big ? 1 : 0, by = big ? -17 : -11.5, brx = big ? 13 : 9, bry = big ? 7 : 5, lw = big ? 1.4 : WLW, lgw = big ? 2.2 : 1.6;
  wkShadow(c, big ? 14 : 10);
  for (const x of big ? [-5, 9] : [-3.5, 6]) wkL(c, legFar, [[x, by + 3], [x + (x < 0 ? -0.5 : 0.5), -lgw / 2]], lgw, lw);
  wkB(c, 0, by, brx, bry, fur, dark, lw);
  for (const x of big ? [-9, 5] : [-6, 3.5]) wkL(c, leg, [[x, by + 3], [x + (x < 0 ? -0.5 : 0.5), -lgw / 2]], lgw, lw);
  wkC(c, -brx + 0.4, by - 1, big ? 2.2 : 1.7, '#fff3e0', lw * 0.9);
  if (big) { wkP(c, [6, -20, 12, -30, 16, -28, 12, -17], fur, lw); wkE(c, 17.6, -28.6, 3, 2.1, 0, fur, lw); wkC(c, 14, -30, 4.6, fur, lw); }
  else { wkP(c, [4, -14, 8, -21, 11, -19, 8, -12], fur, lw); wkE(c, 12.4, -19.4, 2.4, 1.7, 0, fur, lw); wkC(c, 9.6, -20.5, 3.6, fur, lw); }
  return k;
}
function wkAntler(c, col, s, tall, w) {   // one antler of a stag, on the left (s = -1) or right of its crown
  c.beginPath(); c.moveTo(13 + s * 1.5, -34); c.quadraticCurveTo(13 + s * 6.5, -40 - tall * 0.2, 13 + s * 4, -48 - tall); c.moveTo(13 + s * 4.6, -40.5); c.lineTo(13 + s * 9.5, -43.5 - tall * 0.3); c.moveTo(13 + s * 4.8, -45 - tall * 0.5); c.lineTo(13 + s * 1.3, -49.5 - tall);
  if (tall) { c.moveTo(13 + s * 6, -44); c.lineTo(13 + s * 9, -50); }
  wkS(c, col, w, 1.1);
}

Object.assign(WILD_DRAW, {
  // ===== the six common animals =====
  bunny(c) { wkBunny(c, '#f3ebe0', '#d2c4b2', '#ffb3c8'); },
  bird(c) {
    wkShadow(c, 6);
    wkL(c, '#e08a3a', [[-1, -1.4], [-1.5, -0.4]], 0.9, 0.8); wkL(c, '#e08a3a', [[1.5, -1.4], [1.2, -0.4]], 0.9, 0.8);
    wkT(c, -4.4, -6.4, -10.5, -9.2, -9.5, -4.4, '#3b7fd8');
    wkB(c, 0, -6, 5.4, 5.4, '#5aa9ff', '#3b7fd8');
    c.fillStyle = '#ffe9c8'; ell(c, 1.5, -4.3, 3, 2.3); c.fill();
    wkB(c, 3, -9.5, 3.6, 3.6, '#6ab4ff', '#4a90e6');
    wkE(c, -1.6, -6.2, 3.6, 2.2, 0.3, '#2f6ac0', 1);
    wkT(c, 6, -10.3, 9, -9.4, 6, -8.4, '#ffb04a', 0.9);
    wkEye(c, 4.4, -10.3, 0.95);
  },
  mouse(c) {
    wkShadow(c, 7);
    wkL(c, '#e8a6b0', [[-6, -3], [-11, -2], [-12, -7]], 0.9, 0.9);
    wkB(c, -1, -3.8, 6, 4, '#b9a596', '#958273');
    wkB(c, 4.2, -5, 3.3, 3.3, '#c4b0a2', '#a08c7e');
    wkC(c, 2.6, -8.6, 2.5, '#d9c0b5', 1); c.fillStyle = '#ffb3c0'; circ(c, 2.6, -8.6, 1.3); c.fill();
    wkEye(c, 5.2, -5.6, 0.9); c.fillStyle = '#ff8fab'; circ(c, 7.4, -4.6, 0.75); c.fill();
    c.strokeStyle = 'rgba(42,22,48,.55)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(7, -4); c.lineTo(9.6, -3.2); c.moveTo(7, -4.4); c.lineTo(9.8, -5.2); c.stroke();
  },
  snail(c) { wkSnail(c, '#bdf5c8', '#9ee0ae', '#c890f0', '#8a56c8', 'rgba(255,240,255,.8)'); c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, -3.4, -9.6, 1.8, 0.9, -0.5); c.fill(); },
  fawn(c) {
    wkDeer(c, '#c98a4a', '#a56c34', '#b87a3e', '#8a5530', false);
    wkE(c, 7.4, -24, 1.4, 2.8, -0.6, '#b07a40', 1); wkE(c, 10.4, -24.4, 1.4, 2.8, 0.4, '#b07a40', 1);
    wkEye(c, 10.4, -21.3, 0.95); c.fillStyle = '#1a1020'; circ(c, 14.4, -19.6, 0.75); c.fill();
    dots(c, 6, 0, -12.5, 6.5, 2.6, 0.9, '#fff3e0', 61);
  },
  stag(c) {
    wkDeer(c, '#f6f4ee', '#d2ccbe', '#e6e0d2', '#c8c2b4', true);
    wkAntler(c, '#ffd66b', -1, 0, 1.4); wkAntler(c, '#ffd66b', 1, 0, 1.4);
    wkEye(c, 15, -31, 1.05); c.fillStyle = '#1a1020'; circ(c, 19.8, -28.8, 0.85); c.fill();
    c.fillStyle = 'rgba(255,224,140,.4)'; ell(c, -2, -20.5, 8, 2.4); c.fill();
  },
  // ===== the nine rare friends =====
  u_clover(c) {
    wkBunny(c, '#e9f4cf', '#c4d8a2', '#b6e08a');
    c.beginPath(); c.moveTo(1, -21.5); c.lineTo(2.5, -18); wkS(c, '#3d8a2e', 0.6, 0.6);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; wkC(c, 1 + Math.cos(a) * 1.9, -21.5 + Math.sin(a) * 1.9, 1.7, '#4fae3a', 0.8); }
    c.fillStyle = '#4fae3a'; circ(c, 1, -21.5, 1.6); c.fill();
    wkStar(c, -6, -13, 2.2, 0.9, 4, '#fff6a0');
  },
  u_dune(c) {
    wkShadow(c, 9);
    c.beginPath(); c.moveTo(-6, -5); c.quadraticCurveTo(-14, -6, -13, -12); c.quadraticCurveTo(-9, -9, -5, -8); c.closePath(); wkF(c, '#e2b47a');
    wkC(c, -13, -11.8, 1.6, '#fff1dc', 0.8);
    for (const x of [-4, 2]) wkL(c, '#c9965a', [[x, -3], [x, -0.6]], 1.3, 0.9);
    wkB(c, -1, -5.5, 7, 4.6, '#e8bc84', '#c9965a');
    for (const x of [-1, 4]) wkL(c, '#e0b078', [[x, -3], [x, -0.6]], 1.3, 0.9);
    wkT(c, 1.5, -11, 4.5, -11.5, 0, -22, '#e8bc84'); c.fillStyle = '#ffc8b0'; tri(c, 2.2, -12, 4, -12.2, 1.2, -19.5); c.fill();
    wkT(c, 5, -12, 8.5, -11, 8, -22.5, '#e8bc84'); c.fillStyle = '#ffc8b0'; tri(c, 5.8, -12.5, 7.8, -11.8, 7.6, -20); c.fill();
    wkB(c, 5, -9, 4.2, 4.2, '#e8bc84', '#cfa068');
    c.fillStyle = '#fff1dc'; ell(c, 7.2, -7.4, 2.7, 1.8); c.fill();
    wkEye(c, 6.6, -10, 1); c.fillStyle = '#1a1020'; circ(c, 9.6, -8, 0.75); c.fill();
  },
  u_cinder(c) {
    wkShadow(c, 12, 2);
    wkL(c, '#c84a2a', [[-6, -3], [-12, -2], [-14, -6]], 2.2, 1);
    for (const [x, s] of [[-4, -1], [3, 1]]) wkL(c, '#c84a2a', [[x, -3], [x + s * 2, -0.6]], 1.3, 0.9);
    wkB(c, -1, -4, 7, 3, '#e8582e', '#b83a1e');
    wkB(c, 7, -5, 3.6, 2.8, '#f06a3a', '#c8442a');
    c.fillStyle = '#ffd84a'; for (const [x, y] of [[-4, -5], [0, -5.8], [3, -4.6], [-7, -4], [6.4, -6.5]]) { circ(c, x, y, 0.9); c.fill(); }
    wkEye(c, 8.6, -6.1, 0.85);
    c.beginPath(); c.moveTo(-14, -5); c.quadraticCurveTo(-17.4, -7.6, -14.6, -12); c.quadraticCurveTo(-14.2, -9.6, -12.6, -10.4); c.quadraticCurveTo(-10.8, -7, -14, -5); c.closePath(); wkF(c, '#ff9a52', 0.9);
    c.fillStyle = '#ffe28a'; ell(c, -14, -7.6, 1, 1.6); c.fill();
  },
  u_snowdrop(c) {
    wkBunny(c, '#ffffff', '#d6e2f2', '#cfe6ff', '#9ac8ff');
    c.beginPath(); c.rect(0.5, -6.4, 2, 5); wkF(c, '#5a8ad8', 0.8); c.fillStyle = '#8ab8ff'; c.fillRect(0.5, -3.5, 2, 1);
    wkE(c, 3.6, -6.4, 4.4, 1.6, 0.2, '#5a8ad8', 0.9);
    wkStar(c, -6, -12.5, 2.2, 0.8, 6, '#dff2ff');
  },
  u_pinch(c) {
    wkShadow(c, 9.5);
    for (const x of [2, 4.5, 7]) wkL(c, '#d8483a', [[x, -3], [x + 1.5, -0.5]], 1.1, 0.8);
    wkTone(c, (c) => c.arc(-2, -7.5, 7, 0, TAU), '#ffb0a0', '#c86a6a', WLW, -3.6, -9.6, 6.2, 5.4);
    wkSpiral(c, -2, -7.5, 24, 0.24, 'rgba(255,240,230,.85)', 0.9);
    c.beginPath(); c.moveTo(6, -6); c.lineTo(5.5, -10); c.moveTo(8, -6); c.lineTo(9, -10); wkS(c, '#e8584a', 0.8, 0.8);
    wkE(c, 6, -4, 3.6, 2.6, 0, '#e8584a');
    wkC(c, 10.5, -5.5, 2.4, '#e8584a'); wkT(c, 11, -7.2, 13.8, -6.4, 11.4, -5.2, '#f87a6a', 0.8);
    wkC(c, 5.5, -10.5, 1, '#1a1020', 0.5); wkC(c, 9, -10.5, 1, '#1a1020', 0.5); c.fillStyle = '#ffffff'; circ(c, 5.8, -10.8, 0.35); c.fill(); circ(c, 9.3, -10.8, 0.35); c.fill();
    c.beginPath(); c.moveTo(-8, -13); c.quadraticCurveTo(-2, -19.4, 4, -13); c.quadraticCurveTo(-2, -15, -8, -13); c.closePath(); wkF(c, '#2a2a4a', 0.9); c.fillStyle = '#ffd66b'; circ(c, -2, -15.5, 0.9); c.fill();
  },
  u_lumen(c) {
    wkShadow(c, 6);
    c.fillStyle = 'rgba(230,220,255,.3)'; circ(c, -3, -9, 9.5); c.fill();
    wkE(c, -3, -6, 5, 3.4, 0.5, '#c4b0f0', 1); wkE(c, -4, -11, 7, 4.6, -0.5, '#d8c8ff', 1);
    wkC(c, -6, -12, 1.6, '#9a7ae8', 0.7); wkC(c, -4.5, -6, 1.2, '#9a7ae8', 0.7);
    c.beginPath(); c.moveTo(4, -13.5); c.quadraticCurveTo(6, -18, 8.5, -17.5); c.moveTo(3, -14); c.quadraticCurveTo(3.5, -18.5, 5.5, -19.5); wkS(c, '#c4b0f0', 0.7, 0.7);
    wkE(c, 1.5, -8, 2.4, 4.4, 0.3, '#fff6e0', 1); wkC(c, 3.4, -12, 2.3, '#fff6e0', 1);
    wkEye(c, 4.4, -12.2, 0.8);
  },
  u_pebble(c) {
    wkSnail(c, '#cfe8f0', '#b4d4e0', '#f8f2ff', '#c8b8e8', 'rgba(200,184,232,.55)');
    c.fillStyle = 'rgba(255,190,235,.4)'; ell(c, 1, -4.6, 3, 1.5, 0.4); c.fill(); c.fillStyle = '#ffffff'; circ(c, -3.2, -9.4, 1.3); c.fill();
  },
  u_hazel(c) {
    wkShadow(c, 8);
    c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-13, -4, -12, -10); c.quadraticCurveTo(-8, -8, -5, -7); c.closePath(); wkF(c, '#c99a5a');
    wkB(c, -1, -4, 6.4, 4.2, '#d8a868', '#b6884c');
    c.fillStyle = '#fff1dc'; ell(c, 1, -2.4, 3.8, 1.5); c.fill();
    wkB(c, 4.4, -5.4, 3.6, 3.6, '#dcae70', '#bc8e54');
    wkC(c, 2.6, -9, 2.4, '#e8c088', 1); c.fillStyle = '#ffc0b0'; circ(c, 2.6, -9, 1.3); c.fill();
    wkEye(c, 5.6, -6, 1.35); c.fillStyle = '#ff8fab'; circ(c, 7.8, -4.8, 0.7); c.fill();
    c.beginPath(); c.moveTo(3.6, -11.2); c.lineTo(4.2, -12.9); wkS(c, '#5a3a20', 0.6, 0.6);
    wkE(c, 3.6, -9.8, 3.6, 1.8, 0, '#7a5434', 0.9);
  },
  u_silverhorn(c) {
    c.fillStyle = 'rgba(160,220,255,.22)'; circ(c, 13, -44, 12.5); c.fill();
    wkDeer(c, '#e4ecf6', '#bac6da', '#d2dae6', '#aeb8c8', true);
    c.fillStyle = '#c8d4e8'; ell(c, 2, -23.4, 7.4, 2.4); c.fill();
    wkAntler(c, '#9fe4ff', -1, 4, 1.6); wkAntler(c, '#9fe4ff', 1, 4, 1.6);
    wkStar(c, 13, -36.5, 2.6, 1, 4, '#e8f8ff');
    wkEye(c, 15, -31, 1.05); c.fillStyle = '#1a1020'; circ(c, 19.8, -28.8, 0.85); c.fill();
  },
  // ===== the Glowcap Hollows =====
  toadlet(c) {
    wkShadow(c, 8.5);
    wkE(c, -6.5, -2, 3, 2, 0, '#5a9a3e', 1);
    wkB(c, -1, -4.5, 7.5, 4.6, '#6aa84a', '#4a8834');
    c.fillStyle = '#d8f0b8'; ell(c, 1.2, -2.8, 4.6, 2); c.fill();
    wkE(c, 4.6, -1.6, 2.6, 1.6, 0, '#5a9a3e', 1);
    wkShroom(c, -2.4, -8, 6.5, 6.5, '#e8504a', '#ffffff', 0.9);
    wkC(c, 1, -8, 2.3, '#7ab85a', 1); wkC(c, 4.4, -7.6, 3.2, '#7ab85a', 1);
    wkC(c, 1.6, -9.6, 1.5, '#ffffff', 0.6); wkC(c, 5, -9.2, 1.7, '#ffffff', 0.6);
    c.fillStyle = '#1a1020'; circ(c, 2.1, -9.6, 0.8); c.fill(); circ(c, 5.5, -9.2, 0.9); c.fill();
    c.strokeStyle = WK; c.lineWidth = 0.6; c.beginPath(); c.arc(5, -6.4, 1.6, 0.3, 1.9); c.stroke();
  },
  moth(c) {
    wkShadow(c, 6);
    for (const s of [1, -1]) { c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(-11 * s, -19, -13 * s, -8, -9 * s, -4); c.quadraticCurveTo(-5 * s, -5, 0, -8); c.closePath(); wkF(c, '#ffe8a8'); wkC(c, -7 * s, -11, 2.2, '#ffd36b', 0.8); c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, -7 * s - 0.4, -11.5, 0.9); c.fill(); }
    c.beginPath(); c.moveTo(-0.6, -14); c.quadraticCurveTo(-3, -18, -4.5, -17.5); c.moveTo(0.6, -14); c.quadraticCurveTo(3, -18, 4.5, -17.5); wkS(c, '#8a6a40', 0.6, 0.6);
    wkE(c, 0, -7, 2, 5, 0, '#c8a070', 1); wkC(c, 0, -12.5, 2.3, '#f4ead8', 1);
    c.fillStyle = '#1a1020'; circ(c, -0.8, -12.8, 0.6); c.fill(); circ(c, 0.8, -12.8, 0.6); c.fill();
  },
  hedgehog(c) {
    wkShadow(c, 9.5);
    wkB(c, -1.5, -5, 9, 5, '#7a5a40', '#56402c');
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.13); wkShroom(c, -1.5 + Math.cos(a) * 8, -4.4 + Math.sin(a) * 5, 3.8, 3.8, i % 2 ? '#e8504a' : '#d8a040', '#ffffff', 0.7); }
    wkE(c, 6, -3.6, 4, 3, 0, '#e8d0b0', 1.1);
    wkC(c, 9.7, -3.8, 1, '#1a1020', 0.4); wkEye(c, 6.6, -4.8, 0.85); wkBlush(c, 4.8, -2.8, 0.9);
    wkE(c, -4, -0.9, 1.8, 1, 0, '#e8d0b0', 0.8); wkE(c, 3, -0.9, 1.8, 1, 0, '#e8d0b0', 0.8);
  },
  piglet(c) {
    wkShadow(c, 9.5);
    wkE(c, -2, -1.2, 6, 1.2, 0, '#6a4a3a', 0.8);
    for (const x of [-4, 4.4]) wkL(c, '#e89aa8', [[x, -3.4], [x, -0.8]], 1.7, 0.9);
    c.beginPath(); c.arc(-9.6, -8, 1.8, 0, Math.PI * 1.6); wkS(c, '#e89aa8', 1, 0.8);
    wkB(c, -0.5, -7, 8.5, 5.6, '#ffb8c4', '#e894a4');
    for (const x of [-0.2, 7.4]) wkL(c, '#f4a8b6', [[x, -3.4], [x, -0.8]], 1.7, 0.9);
    wkT(c, 3.6, -12, 5.6, -11.4, 3.4, -15, '#e89aa8', 0.9); wkT(c, 7, -12.4, 8.8, -11.2, 8.6, -14.6, '#e89aa8', 0.9);
    wkB(c, 6, -8.4, 4.4, 4.4, '#ffc8d0', '#f0a4b2');
    wkE(c, 9.7, -7.6, 2.2, 1.8, 0, '#f08898', 0.9); c.fillStyle = '#a04858'; circ(c, 9.2, -7.8, 0.5); c.fill(); circ(c, 10.3, -7.4, 0.5); c.fill();
    wkEye(c, 7.3, -9.7, 0.9);
  },
  tortoise(c) {
    wkShadow(c, 11.5);
    for (const x of [-8, -3, 4, 8]) wkE(c, x, -1.6, 2.2, 1.7, 0, '#8aa060', 0.9);
    wkC(c, 11, -5, 3.2, '#9ab070'); wkEye(c, 12.2, -5.8, 0.8);
    c.beginPath(); c.moveTo(-11, -3); c.bezierCurveTo(-10, -15, 9, -15, 10, -3); c.closePath(); wkF(c, '#6a5038');
    c.beginPath(); c.moveTo(-10, -6); c.bezierCurveTo(-9, -15, 8, -15, 9, -6); c.quadraticCurveTo(0, -9, -10, -6); c.closePath(); wkF(c, '#5a8a44', 0.9);
    c.fillStyle = '#7ab85a'; for (const [x, y] of [[-5, -11.4], [1, -12.6], [5, -10.6], [-1, -9.6]]) { circ(c, x, y, 1.8); c.fill(); }
    wkFlower(c, -3, -14.6, 1.7, '#ff9cc8', '#ffe28a', 0.7); wkShroom(c, 4.6, -11.6, 4.4, 4.6, '#c8a8ff', '#ffffff', 0.8);
  },
  // ===== the Tangled Faewild =====
  teacuphare(c) {
    wkShadow(c, 9.5);
    wkE(c, 1, -21, 1.7, 4.6, -0.2, '#e8d8c0'); c.fillStyle = '#ffb8c8'; ell(c, 1, -20.8, 0.7, 3.1, -0.2); c.fill();
    wkE(c, 5, -20.4, 1.7, 4.4, 0.3, '#e8d8c0'); c.fillStyle = '#ffb8c8'; ell(c, 5, -20.2, 0.7, 2.9, 0.3); c.fill();
    wkB(c, 0, -11, 5, 5, '#e8d8c0', '#cab89c'); wkB(c, 3, -15, 3.6, 3.6, '#eedfc8', '#d0bea4');
    wkEye(c, 5, -15.6, 0.95); c.fillStyle = '#ff8ab0'; circ(c, 6.6, -14, 0.7); c.fill();
    c.beginPath(); c.arc(10, -5, 2.6, -1.6, 1.6); wkS(c, '#f4f0ff', 1.4, 0.9);
    wkTone(c, (c) => { c.moveTo(-9, -8); c.lineTo(9, -8); c.quadraticCurveTo(8, 0, 0, 0); c.quadraticCurveTo(-8, 0, -9, -8); c.closePath(); }, '#f8f4ff', '#d2cae8', WLW, -2, -6, 8, 4.6);
    c.fillStyle = '#ff9cc8'; for (const x of [-5, 0, 5]) { circ(c, x, -4.2, 1); c.fill(); }
    c.strokeStyle = '#c8a0e0'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-8.2, -6.6); c.lineTo(8.2, -6.6); c.stroke();
  },
  pixiecat(c) {
    wkShadow(c, 8.5);
    c.globalAlpha = 0.7; wkE(c, -4, -15, 7, 3, -0.5, '#c8f0ff', 0.8); wkE(c, -2, -12, 6, 2.4, 0.2, '#c8f0ff', 0.8); c.globalAlpha = 1;
    wkL(c, '#b8a0e8', [[-7, -7], [-13, -10], [-11, -16]], 1.7, 1);
    wkB(c, -1, -6, 7, 4.4, '#b8a0e8', '#9078c8');
    wkE(c, -4, -1.1, 2, 1.1, 0, '#b8a0e8', 0.8); wkE(c, 3, -1.1, 2, 1.1, 0, '#b8a0e8', 0.8);
    wkT(c, 2, -13, 4.2, -13.6, 2.4, -17.8, '#b8a0e8', 1); wkT(c, 6, -14, 8.6, -13, 8, -17.6, '#b8a0e8', 1);
    wkB(c, 5, -10, 4.6, 4.6, '#c8b0f4', '#a48cdc');
    wkC(c, 4, -10.6, 1.2, '#7fe8ff', 0.7); wkC(c, 7.4, -10.6, 1.2, '#7fe8ff', 0.7); c.fillStyle = '#ffffff'; circ(c, 4.3, -10.9, 0.4); c.fill(); circ(c, 7.7, -10.9, 0.4); c.fill();
    c.fillStyle = '#ff9cc8'; circ(c, 6, -8.6, 0.6); c.fill();
  },
  thistlepup(c) {
    wkShadow(c, 9.5);
    for (const x of [-4, 5]) wkL(c, '#d8b888', [[x, -4], [x, -0.9]], 1.8, 0.9);
    wkL(c, '#f0d4a8', [[-8, -8], [-11, -13]], 1.8, 1);
    wkB(c, -1, -7, 8, 4.6, '#f0d4a8', '#d2b282');
    for (const x of [0, 8]) wkL(c, '#f0d4a8', [[x, -4], [x, -0.9]], 1.8, 0.9);
    for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.9 + i * 0.34; wkT(c, 5 + Math.cos(a) * 4, -11 + Math.sin(a) * 4, 5 + Math.cos(a + 0.24) * 4, -11 + Math.sin(a + 0.24) * 4, 5 + Math.cos(a + 0.12) * 9, -11 + Math.sin(a + 0.12) * 9, i % 2 ? '#c890f0' : '#b070e0', 0.5); }
    wkB(c, 6, -10, 4.2, 4.2, '#f4dab0', '#d8ba8a'); wkE(c, 9.6, -9, 2.4, 1.8, 0, '#f4dab0', 1);
    wkEye(c, 7, -11, 0.95); c.fillStyle = '#1a1020'; circ(c, 11.3, -9.2, 0.8); c.fill();
  },
  bubblenewt(c) {
    wkShadow(c, 10.5, 2);
    c.beginPath(); c.moveTo(-9, -4.4); c.quadraticCurveTo(-15, -5.4, -16, -1); c.quadraticCurveTo(-12, -2, -9, -1.8); c.closePath(); wkF(c, '#5ad0c0', 1);
    for (const x of [-5, 4]) wkL(c, '#3aa898', [[x, -2.4], [x + 1.4, -0.5]], 1.2, 0.8);
    wkB(c, -1, -3.6, 9, 3, '#5ad0c0', '#3aa898');
    c.fillStyle = '#ffb060'; for (const x of [-5, -1, 3]) { circ(c, x, -5.4, 1.1); c.fill(); }
    wkB(c, 8, -4.6, 4, 3, '#6ae0d0', '#48b8aa');
    wkC(c, 9, -6.6, 1.5, '#ffffff', 0.6); c.fillStyle = '#1a1020'; circ(c, 9.4, -6.6, 0.75); c.fill();
    c.fillStyle = 'rgba(255,180,240,.35)'; circ(c, 15, -10, 2.6); c.fill(); c.strokeStyle = 'rgba(42,22,48,.6)'; c.lineWidth = 0.7; circ(c, 15, -10, 2.6); c.stroke(); circ(c, 18, -15, 1.6); c.stroke();
    c.fillStyle = '#ffffff'; circ(c, 14.2, -10.9, 0.6); c.fill(); circ(c, 17.5, -15.5, 0.4); c.fill();
  },
  ribbondeer(c) {
    wkShadow(c, 10.5);
    for (const x of [-3, 7.6]) wkL(c, '#c8a076', [[x, -9], [x, -0.9]], 1.7, 1);
    wkB(c, -1, -12, 9, 5, '#e8c49a', '#c8a076');
    for (const x of [-6.4, 4.6]) wkL(c, '#dcb88c', [[x, -9], [x, -0.9]], 1.7, 1);
    c.fillStyle = '#fff6e0'; for (const [x, y] of [[-4, -13], [0, -14], [-6, -11]]) { circ(c, x, y, 0.9); c.fill(); }
    wkC(c, -9.6, -13, 1.5, '#fff6e0', 0.8);
    c.beginPath(); c.moveTo(6, -23); c.lineTo(4, -29); c.lineTo(1, -31); c.moveTo(4, -29); c.lineTo(6, -32); c.moveTo(9, -23); c.lineTo(11, -30); c.lineTo(14, -31); wkS(c, '#8a6040', 1, 0.9);
    wkE(c, 7, -18, 3.6, 5, -0.3, '#e8c49a'); wkE(c, 10, -21, 3.4, 2.6, 0, '#eccaa2');
    wkT(c, 3, -30, 0, -33, 0, -28, '#ff6aa8', 0.8); wkT(c, 3, -30, 6, -33, 6, -28, '#ff6aa8', 0.8); wkC(c, 3, -30.3, 0.9, '#ffb0d0', 0.6);
    wkT(c, 12, -30, 9, -33, 9, -28, '#7ad0ff', 0.8); wkT(c, 12, -30, 15, -33, 15, -28, '#7ad0ff', 0.8); wkC(c, 12, -30.3, 0.9, '#c8ecff', 0.6);
    wkEye(c, 9.4, -21.6, 0.9); c.fillStyle = '#1a1020'; circ(c, 13, -20.6, 0.6); c.fill();
  },
  // ===== the Prism Reach =====
  orbjelly(c) {
    wkShadow(c, 7);
    const y = -16;
    for (const o of [-5, -2, 1, 4]) { c.beginPath(); c.moveTo(o, y + 3); c.quadraticCurveTo(o + 3, y + 9, o - 1, y + 14); wkS(c, '#ff96e6', 0.9, 0.7); }
    wkTone(c, (c) => { c.arc(0, y, 8.6, Math.PI, 0); c.quadraticCurveTo(8.6, y + 4, 0, y + 3); c.quadraticCurveTo(-8.6, y + 4, -8.6, y); c.closePath(); }, '#ff8ae6', '#d858bc', WLW, -1.6, y - 3.4, 8, 5);
    c.fillStyle = '#ffe0f8'; ell(c, -3.4, y - 4.6, 2.8, 1.4, -0.4); c.fill();
    wkEye(c, 2, y - 1, 0.95); wkEye(c, 5, y - 1, 0.95);
  },
  starskipper(c) {
    wkShadow(c, 8.5, 1.8);
    c.beginPath(); for (const x of [-6, -2, 2]) { c.moveTo(x, -4); c.lineTo(x - 2, -0.5); c.moveTo(x + 1, -4); c.lineTo(x + 3, -0.5); } wkS(c, '#3a4a8a', 0.9, 0.7);
    c.beginPath(); c.moveTo(6, -9); c.lineTo(5, -14); c.moveTo(8, -9); c.lineTo(10, -14); wkS(c, '#5a6ad8', 0.8, 0.7);
    wkB(c, -1, -5.6, 8, 3.2, '#5a6ad8', '#3e4cb0');
    wkB(c, 6, -6.6, 3.6, 3, '#7a8af0', '#5a6ad0');
    wkC(c, 5, -14.6, 1.6, '#c8ff60', 0.8); wkC(c, 10, -14.6, 1.6, '#c8ff60', 0.8);
    wkC(c, 7.9, -7, 1, '#ffffff', 0.6);
    c.fillStyle = '#c8ff60'; for (const x of [-5, -1.5, 2]) { circ(c, x, -6.4, 0.6); c.fill(); }
  },
  spinecoil(c) {
    wkShadow(c, 9.5, 2);
    for (const [x, y, a] of [[-6, -8.6, -0.6], [-2, -10.2, -0.2], [2, -10.2, 0.2], [6, -8.6, 0.6]]) { c.save(); c.translate(x, y); c.rotate(a); wkT(c, -1.6, 0.6, 1.6, 0.6, 0, -5, '#c8a0ff', 0.8); c.restore(); }
    wkB(c, 0, -5, 9, 5, '#4ad0a0', '#2a9a78');
    c.strokeStyle = 'rgba(26,90,70,.75)'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); for (let t = 0; t < 9; t += 0.3) { const r = 1 + t * 0.55, x = -1 + Math.cos(t) * r, y = -5 + Math.sin(t) * r * 0.6; t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    wkB(c, 9, -4, 3, 3, '#5ae0b0', '#38b088'); wkEye(c, 10, -4.6, 0.85);
  },
  puffpod(c) {
    wkShadow(c, 7);
    const y = -17;
    c.beginPath(); c.moveTo(0, y + 9); c.quadraticCurveTo(3, y + 14, 0, y + 17); wkS(c, '#c8ff78', 0.7, 0.7);
    wkTone(c, (c) => c.arc(0, y, 9.4, 0, TAU), '#b8f060', '#88c838', WLW, -1.6, y - 2.4, 8.6, 7.6);
    c.fillStyle = '#dcff98'; for (const [x, yy] of [[-5, -5], [4, -6], [-2, 4.6], [6, 3]]) { circ(c, x, y + yy, 1.4); c.fill(); }
    for (const x of [-3.6, 0, 3.6]) wkC(c, x, y - 1, 1.8, '#ffffff', 0.6);
    c.fillStyle = '#1a1020'; for (const x of [-3.2, 0.4, 4]) { circ(c, x, y - 1, 0.9); c.fill(); }
  },
  trundler(c) {
    wkShadow(c, 12.5);
    for (const x of [-8, -4, 0, 4, 8, 11]) wkL(c, '#6a5a9a', [[x, -5], [x, -0.9]], 1.7, 0.9);
    for (const [x, y] of [[-6, -13.4], [-1, -14.6], [4, -12.6]]) wkC(c, x, y, 2.1, '#a89ae0', 0.9);
    wkB(c, -1, -9, 11, 6, '#8a7ac8', '#6858a4');
    wkB(c, 11, -9, 4.6, 4, '#9a8ad8', '#7868b8');
    for (const [x, y] of [[11, -11.6], [13.6, -10], [11, -8]]) { wkC(c, x, y, 1.25, '#fff6c0', 0.6); c.fillStyle = '#1a1030'; circ(c, x + 0.3, y, 0.55); c.fill(); }
  },
  // ===== the Stonesong Deeps =====
  pebblepup(c) {
    wkShadow(c, 9.5);
    for (const x of [-6, 3]) wkE(c, x, -2, 1.8, 2.3, 0, '#6a6262', 0.9);
    wkL(c, '#8a8484', [[-8, -8], [-11, -12]], 1.8, 1);
    wkB(c, -1, -7, 8, 5, '#8a8484', '#686262');
    for (const x of [-2, 6]) wkE(c, x, -2, 1.8, 2.3, 0, '#7a7474', 0.9);
    for (const [x, y, r] of [[-5, -9, 2.2], [0, -10, 1.8], [3, -6, 1.6]]) { c.fillStyle = '#9c9696'; circ(c, x, y, r); c.fill(); }
    wkT(c, 3, -14, 5.6, -14, 3.6, -19, '#ff9ab8', 0.9); c.fillStyle = '#ffe0ea'; tri(c, 3.8, -14.4, 5, -14.4, 4, -17.4); c.fill(); wkT(c, 7, -14.6, 9.4, -13, 9.4, -18, '#ff9ab8', 0.9);
    wkB(c, 6, -11, 4.4, 4.4, '#9a9494', '#787272');
    wkEye(c, 7.4, -11.6, 0.95); wkE(c, 10, -10, 1.3, 1, 0, '#1a1020', 0.4);
  },
  lampbeetle(c) {
    wkShadow(c, 9.5, 2);
    c.beginPath(); for (const x of [-4, 0, 4]) { c.moveTo(x, -4); c.lineTo(x - 2.4, -0.5); c.moveTo(x, -4); c.lineTo(x + 2.4, -0.5); } wkS(c, '#3a2a2a', 0.8, 0.7);
    wkC(c, 8, -3.6, 2.6, '#4a3a3a'); c.fillStyle = '#ffd36b'; circ(c, 9, -4.2, 0.75); c.fill();
    c.beginPath(); c.arc(-1, -4, 8, Math.PI, 0); c.closePath(); wkF(c, '#5a4a4a');
    c.beginPath(); c.arc(-1, -4, 5.6, Math.PI, 0); c.closePath(); wkF(c, '#7ae0f0', 0.9);
    c.fillStyle = '#e0fcff'; for (const [x, y] of [[-4, -6], [0, -8], [2, -5.4]]) { tri(c, x - 1, y + 1.4, x + 1, y + 1.4, x, y - 1.4); c.fill(); }
  },
  shardback(c) {
    wkShadow(c, 11.5, 2.2);
    for (const x of [-6, -1, 4]) wkE(c, x, -1.6, 2, 1.7, 0, '#6a5a50', 0.9);
    wkE(c, 10, -4, 3.6, 2.8, 0, '#8a7a70'); wkEye(c, 11.4, -5, 0.85);
    for (const [x, y, a] of [[-8, -8.4, -0.7], [-4, -11.4, -0.3], [1, -12.4, 0], [6, -10.4, 0.4]]) wkGem(c, x, y, 7.4, 1.7, STONE_PAL.thorn, a, 0.9);
    c.beginPath(); c.arc(-1, -3, 10, Math.PI, 0); c.closePath(); wkF(c, '#7a6a60');
    c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 0.8; for (const a of [-2.6, -2, -1.4, -0.8]) { c.beginPath(); c.moveTo(-1, -3); c.lineTo(-1 + Math.cos(a) * 9.4, -3 + Math.sin(a) * 9.4); c.stroke(); }
  },
  chimeling(c) {
    wkShadow(c, 10.5);
    for (const [x, dx] of [[-6, -3], [-3, -1], [0, 0], [3, 1], [6, 3]]) wkL(c, '#5a4a44', [[x, -6], [x + dx, -0.8]], 1.4, 0.9);
    wkC(c, 0, -20.6, 1.5, '#fff4c0', 0.9);
    wkTone(c, (c) => { c.moveTo(-9, -6); c.quadraticCurveTo(-8, -18, 0, -19); c.quadraticCurveTo(8, -18, 9, -6); c.closePath(); }, '#9a786a', '#70544a', WLW, -2.4, -13, 7, 7);
    c.strokeStyle = '#ffd04a'; c.lineWidth = 0.9; for (const y of [-10, -14]) { c.beginPath(); c.moveTo(-7 + (y + 14) * 0.3, y); c.lineTo(7 - (y + 14) * 0.3, y); c.stroke(); }
    wkE(c, 0, -6, 9, 2.2, 0, '#a8826a', 1);
  },
  cragram(c) {
    wkShadow(c, 12.5);
    for (const x of [-4, 8]) wkL(c, '#3e363a', [[x + 1.2, -8], [x + 1.2, -1.1]], 2.2, 1);
    wkP(c, [-12, -9, -10, -18, 6, -19, 9, -9], '#5a5258');
    c.fillStyle = '#6e666c'; c.fillRect(-10, -15, 16, 1.8); c.fillRect(-11, -11.4, 18, 1.5);
    for (const x of [-8, 4]) wkL(c, '#4a4246', [[x + 1.2, -8], [x + 1.2, -1.1]], 2.2, 1);
    wkP(c, [7, -15, 13, -16, 15, -10, 8, -9], '#6a6268');
    c.beginPath(); c.arc(9, -18, 4, Math.PI * 0.9, Math.PI * 2.4); wkS(c, '#b07aff', 2.2, 1);
    wkC(c, 12, -13.6, 1, '#ffb070', 0.6);
  },
});

// ================= the locals: 28 x 38 boxes, feet at (0, 0), nothing past x = +-13.5 or above y = -34.5 =================
const INK_ELF_ITEM = {
  bloom(c) { wkL(c, '#8a6a48', [[6, -6], [9, -17]], 1.2, 0.9); wkFlower(c, 9, -19.4, 2.3, '#ff9cc8', '#fff2b0', 0.7); },
  glow(c) { c.beginPath(); c.arc(3.6, -12, 8.2, -1.2, 1.2); wkS(c, '#a8f2ff', 1.4, 0.9); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(3.6 + Math.cos(-1.2) * 8.2, -12 + Math.sin(-1.2) * 8.2); c.lineTo(3.6 + Math.cos(1.2) * 8.2, -12 + Math.sin(1.2) * 8.2); c.stroke(); },
  thorn(c) { wkL(c, '#6a4a30', [[5, -0.6], [9.6, -26]], 1.3, 0.9); wkLeaf(c, 10.2, -29, 3.8, 1.9, -1.38, '#7ad06a', 0.8); c.strokeStyle = '#ff7a8a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(7, -10); c.lineTo(9.5, -11); c.moveTo(8, -16); c.lineTo(10.5, -17); c.stroke(); },
  spore(c) { wkL(c, '#7a5a3a', [[6, -0.6], [8, -19]], 1.4, 0.9); wkShroom(c, 8, -18.5, 7.6, 6.4, '#ffd84a', '#fff7d0', 0.8); },
  root(c) { wkE(c, 6.8, -10, 5.6, 7.8, 0, '#7a5434', 1.1); c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 0.6; ell(c, 6.8, -10, 4, 6.2); c.stroke(); wkLeaf(c, 6.8, -10, 3.6, 2, -1.2, '#7ad06a', 0.7); },
};
function inkElf(c, k) {
  const d = ELF_KINDS[k], lw = 1.1;
  wkShadow(c, 7.5);
  rrect(c, -4.6, -6, 3.5, 5.6, 1.4); wkF(c, '#3a2a22', lw); rrect(c, 1.1, -6, 3.5, 5.6, 1.4); wkF(c, '#3a2a22', lw);
  c.beginPath(); c.moveTo(-7, -5); c.quadraticCurveTo(-8, -16, 0, -18); c.quadraticCurveTo(8, -16, 7, -5); c.closePath(); wkF(c, d.hood, lw);   // the cloak
  wkTone(c, (c) => { c.moveTo(-1.5, -15); c.arcTo(5, -15, 5, -5, 3.5); c.arcTo(5, -5, -5, -5, 3.5); c.arcTo(-5, -5, -5, -15, 3.5); c.arcTo(-5, -15, 5, -15, 3.5); c.closePath(); }, d.col, d.hood, lw, -1.4, -11.6, 4.6, 5);
  c.strokeStyle = 'rgba(42,22,48,.55)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-4.6, -8.4); c.lineTo(4.6, -8.4); c.stroke(); c.fillStyle = '#ffe28a'; c.fillRect(-0.9, -9.2, 1.8, 1.6);
  wkT(c, -5.6, -22.4, -12, -25, -6.2, -19, '#ffe2c8', lw * 0.9); wkT(c, 5.6, -22.4, 12, -25, 6.2, -19, '#ffe2c8', lw * 0.9);
  wkB(c, 0, -21, 6, 6, '#ffe2c8', '#f0c4a6', lw);
  c.beginPath(); c.moveTo(-6.8, -21); c.quadraticCurveTo(-6, -29, 0, -30); c.quadraticCurveTo(5, -31, 8, -34); c.quadraticCurveTo(7, -28, 6.8, -21); c.quadraticCurveTo(0, -25, -6.8, -21); c.closePath(); wkF(c, d.hood, lw);
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-4.4, -25.4); c.quadraticCurveTo(-2, -28.4, 1.4, -28.8); c.stroke();
  wkEye(c, -2.2, -20.4, 1.05); wkEye(c, 2.4, -20.4, 1.05);
  wkBlush(c, -3.8, -18.5, 1.2); wkBlush(c, 4, -18.5, 1.2);
  c.strokeStyle = WK; c.lineWidth = 0.6; c.beginPath(); c.arc(0.1, -18.6, 1.1, 0.5, 2.6); c.stroke();
  INK_ELF_ITEM[k](c);
}
// the Mushfolk: stalk people whose cap is their hat and their pride
LOCAL_DRAW.m_ = (c, k) => {
  const K = ELF_KINDS[k], P = SHROOM_PAL[k], lw = 1.1;
  wkShadow(c, 7.5);
  wkE(c, -2.6, -1, 2.4, 1.3, 0, '#d8c8b0', 0.9); wkE(c, 2.6, -1, 2.4, 1.3, 0, '#d8c8b0', 0.9);
  wkL(c, '#e8d8c0', [[-5, -10], [-8, -6]], 1.6, 0.9); wkL(c, '#e8d8c0', [[5, -10], [8, -7]], 1.6, 0.9);
  wkTone(c, (c) => { c.moveTo(-1, -15); c.arcTo(5, -15, 5, -1, 4); c.arcTo(5, -1, -5, -1, 4); c.arcTo(-5, -1, -5, -15, 4); c.arcTo(-5, -15, 5, -15, 4); c.closePath(); }, '#f4eada', '#d2c2aa', lw, -1.4, -9, 4.4, 8);
  c.fillStyle = K.hood; c.fillRect(-4.5, -8.6, 9, 3.2); c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 0.6; c.strokeRect(-4.5, -8.6, 9, 3.2);
  wkEye(c, -1.8, -12, 0.95); wkEye(c, 2, -12, 0.95); wkBlush(c, -3.3, -10.6, 0.9, '#ff9cb0'); wkBlush(c, 3.5, -10.6, 0.9, '#ff9cb0');
  if (k === 'glow') { c.beginPath(); c.arc(7.4, -8, 4.6, -1.2, 1.2); wkS(c, '#8a6a40', 1.1, 0.8); c.strokeStyle = '#dffcff'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(7.4 + Math.cos(1.2) * 4.6, -8 - Math.sin(1.2) * 4.6); c.lineTo(7.4 + Math.cos(1.2) * 4.6, -8 + Math.sin(1.2) * 4.6); c.stroke(); }
  else if (k === 'thorn') { wkL(c, '#6a4a30', [[8, -2], [10, -19]], 1.1, 0.8); wkT(c, 8.6, -19.6, 11.6, -19.6, 10.4, -25, K.col, 0.8); }
  else if (k === 'spore') { wkC(c, 9.4, -6.4, 3, '#ffe9a8', 0.9); c.fillStyle = 'rgba(168,116,42,.5)'; circ(c, 8.6, -7.2, 1); c.fill(); }
  else if (k === 'root') { wkE(c, 9, -8, 3.4, 5, 0, '#8a5a34', 0.9); c.fillStyle = '#a6e36b'; circ(c, 9, -8, 1.6); c.fill(); }
  else { wkL(c, '#5a9a4a', [[9, -3], [9, -17]], 1, 0.8); wkFlower(c, 9, -19, 2.2, '#ffd0e6', '#ffe28a', 0.7); }
  wkE(c, 0, -15.5, 10.5, 2.2, 0, P.gill || P.dark, 0.9);
  wkTone(c, (c) => { c.moveTo(-11, -15.5); c.bezierCurveTo(-11, -29, 11, -29, 11, -15.5); c.quadraticCurveTo(0, -13.4, -11, -15.5); c.closePath(); }, P.cap, P.dark, lw, -2, -23.6, 10.4, 6.4);
  c.fillStyle = P.spot; circ(c, -4.4, -22, 1.8); c.fill(); circ(c, 3.6, -24, 1.4); c.fill(); circ(c, 6.6, -19.4, 1.5); c.fill(); circ(c, -7.6, -18, 1.1); c.fill();
};
// the Pixie Court: tiny winged pixies with a wand
LOCAL_DRAW.f_ = (c, k) => {
  const K = ELF_KINDS[k], P = FAE_PAL[k], lw = 1;
  wkShadow(c, 5, 1.5);
  c.globalAlpha = 0.88; wkE(c, -6, -20, 6, 3.4, -0.7, P.b, 0.8); wkE(c, 6, -20, 6, 3.4, 0.7, P.b, 0.8); wkE(c, -5, -15, 4, 2.2, 0.4, P.b, 0.8); wkE(c, 5, -15, 4, 2.2, -0.4, P.b, 0.8); c.globalAlpha = 1;
  wkL(c, '#f4e0d0', [[-1.6, -6], [-2, -1]], 1.2, 0.8); wkL(c, '#f4e0d0', [[1.6, -6], [2, -1]], 1.2, 0.8);
  wkL(c, '#d8c8a0', [[4, -7], [5, -11]], 0.8, 0.7);
  wkTone(c, (c) => { c.moveTo(-4.4, -6); c.quadraticCurveTo(0, -4.6, 4.4, -6); c.lineTo(2, -16); c.lineTo(-2, -16); c.closePath(); }, P.a, P.c, lw, -1.2, -11, 3.2, 6);
  wkL(c, '#f8e4d4', [[2, -14], [4.4, -9]], 1, 0.7);
  wkC(c, 5, -11.6, 1.9, K.col, 0.8); c.fillStyle = '#ffffff'; circ(c, 4.5, -12.1, 0.6); c.fill();
  wkB(c, 0, -20, 3.7, 3.7, '#f8e4d4', '#e8c8b4', lw);
  c.beginPath(); c.moveTo(-2, -24); c.quadraticCurveTo(-4, -28, -1, -29); wkS(c, P.c, 0.9, 0.7);
  c.beginPath(); c.arc(0, -21, 3.9, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); wkF(c, P.c, 0.9);
  wkEye(c, -1.3, -19.9, 0.7); wkEye(c, 1.5, -19.9, 0.7);
};
// the Glimmerlings: a floating hood around a glowing core, three eyes, trailing threads
LOCAL_DRAW.x_ = (c, k) => {
  const P = XENO_PAL[k];
  wkShadow(c, 5, 1.4);
  for (const o of [-3, 0, 3]) { c.beginPath(); c.moveTo(o, -10); c.quadraticCurveTo(o + 2, -6, o - 1, -2); wkS(c, P.s, 0.9, 0.7); }
  c.globalAlpha = 0.9; wkTone(c, (c) => { c.arc(0, -18, 8, Math.PI, 0); c.quadraticCurveTo(8, -10, 0, -10); c.quadraticCurveTo(-8, -10, -8, -18); c.closePath(); }, P.a, pkMix(P.a), 1.1, -1.6, -20.6, 7.4, 5.4); c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,255,255,.3)'; circ(c, 0, -14.6, 4.4); c.fill(); c.fillStyle = P.b; circ(c, 0, -14.6, 2.9); c.fill(); c.fillStyle = '#ffffff'; circ(c, -0.6, -15.2, 1.3); c.fill();   // the core is a light, not a mouth: no ring round it
  for (const [x, y] of [[-3.4, -20], [0, -22], [3.4, -20]]) wkEye(c, x, y, 1.05);
  c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -3.4, -23.4, 2.2, 0.9, -0.4); c.fill();
};
function pkMix(hex) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r * 0.72 + 12) + ',' + Math.round(g * 0.68 + 8) + ',' + Math.round(b * 0.78 + 22) + ')'; }   // the shaded tone of a bright colour
// the Stonesingers: a squat carapace on five legs, glowing seams, humming a chord
LOCAL_DRAW.s_ = (c, k) => {
  const P = STONE_PAL[k];
  wkShadow(c, 9.5);
  for (const [x, dx] of [[-6, -3], [-3, -2], [0, 0], [3, 2], [6, 3]]) wkL(c, '#4a3e3a', [[x, -6], [x + dx, -0.9]], 1.8, 0.9);
  wkGem(c, 0, -19.4, 6.4, 1.7, P, 0, 0.9);
  wkP(c, [-9, -6, -7, -17, 0, -21, 7, -17, 9, -6], '#6a5a54', 1.1);
  c.fillStyle = '#7e6e68'; c.beginPath(); c.moveTo(-6.6, -16.6); c.lineTo(0, -20.2); c.lineTo(0, -6.6); c.lineTo(-8.4, -6.6); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(42,22,48,.6)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-6, -10); c.lineTo(0, -14); c.lineTo(6, -10); c.moveTo(0, -14); c.lineTo(0, -19); c.stroke();
  c.strokeStyle = P.a; c.lineWidth = 1.1; c.stroke();
  wkNote(c, 9, -22.6, 0.9, P.b);
};
