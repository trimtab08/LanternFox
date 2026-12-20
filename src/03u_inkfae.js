// ---------- the Tangled Faewild's forest in the ink style (Dec 10, 2026) ----------
// The second realm set. The Faewild is candy-bright, curly and a little upside down, so its five kinds are:
// Lollibloom (bloom): a spiral lollipop flower on a striped candy stalk; Chimebell (glow): a crook hung with glowing
// bells; Tanglebriar (thorn): a vine that ties itself in a loop, with thorns and roses; Cupcap (spore): teacups stacked
// askew, spilling glitter upward; Topsy Tree (root): a tree growing upside down, leaves on the ground, roots in the
// air holding fruit. Same boxes and feet as the old set.
function fkPts(x, y, h, curl, lean, n) { const P = []; n = n || 12; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; P.push([u * u * u * x + 3 * u * u * t * (x - curl) + 3 * u * t * t * (x + curl) + t * t * t * (x + lean), u * u * u * y + 3 * u * u * t * (y - h * 0.35) + 3 * u * t * t * (y - h * 0.65) + t * t * t * (y - h)]); } return P; }
function fkCane(c, pts, w, col, stripe, lw) {   // a stalk with candy stripes
  const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
  c.lineJoin = 'round'; c.lineCap = 'round'; path(); c.strokeStyle = IK_INK; c.lineWidth = w + lw * 2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  c.lineCap = 'butt'; c.setLineDash([w * 0.7, w * 1.1]); path(); c.strokeStyle = stripe; c.lineWidth = w * 0.92; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
}
function fkStar(c, x, y, r, col, rgb) { if (rgb) ikGlow(c, x, y, r * 3, rgb, 0.5); ikFlat(c, col, (c) => { for (let j = 0; j < 8; j++) { const a = j * TAU / 8 - 1.57, rr = j % 2 ? r * 0.38 : r; j ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }); }
function fkBow(c, x, y, r, col, lw) { for (const s of [-1, 1]) { ikInk(c, col, (c) => { c.moveTo(x, y); c.quadraticCurveTo(x + s * r * 1.5, y - r * 1.1, x + s * r * 1.6, y); c.quadraticCurveTo(x + s * r * 1.5, y + r * 0.9, x, y); }, lw); ikInk(c, col, (c) => { c.moveTo(x, y); c.lineTo(x + s * r * 0.9, y + r * 1.7); c.lineTo(x + s * r * 0.3, y + r * 1.3); c.closePath(); }, lw); } ikInk(c, col, (c) => c.arc(x, y, r * 0.36, 0, TAU), lw); }
// ---- Lollibloom
function fkLolli(c, x, y, h, w, P, lw, big) {
  const pts = fkPts(x, y, h, w * 0.2, w * 0.05), top = pts[pts.length - 1], r = w * (big ? 0.3 : 0.34);
  ikLeaf(c, pts[4][0], pts[4][1], -1.1, w * 0.22, P.s, lw * 0.7); ikLeaf(c, pts[7][0], pts[7][1], 1.0, w * 0.2, '#8ad88a', lw * 0.7);
  fkCane(c, pts, Math.max(1.6, w * 0.085), P.s, '#e6ffe0', lw);
  const cx = top[0], cy = top[1] - r * 0.6;
  if (h > 20) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2; ikInk(c, i % 2 ? P.c : P.b, (c) => c.arc(cx + Math.cos(a) * r * 1.02, cy + Math.sin(a) * r * 1.02, r * 0.3, 0, TAU), lw * 0.8); }
  ikInk(c, P.a, (c) => c.arc(cx, cy, r, 0, TAU), lw);
  c.strokeStyle = P.b; c.lineWidth = r * 0.2; c.lineCap = 'round'; c.beginPath(); for (let t = 0.6; t < 11.6; t += 0.25) { const rr = t * r / 13.4, px = cx + Math.cos(t) * rr, py = cy + Math.sin(t) * rr; t > 0.6 ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  ikFlat(c, 'rgba(255,255,255,.5)', (c) => c.ellipse(cx - r * 0.42, cy - r * 0.46, r * 0.24, r * 0.12, -0.7, 0, TAU));
  if (big) fkBow(c, pts[6][0], pts[6][1], w * 0.07, P.c, lw * 0.8);
}
// ---- Chimebell
function fkBell(c, x, y, r, P, lw) {   // hangs mouth down from (x, y)
  ikGlow(c, x, y + r * 2.1, r * 2.2, '200,244,255', 0.5);
  const bell = (c) => { c.moveTo(x, y); c.bezierCurveTo(x - r * 0.9, y + r * 0.1, x - r * 0.7, y + r * 1.3, x - r * 1.15, y + r * 1.9); c.quadraticCurveTo(x - r * 0.75, y + r * 1.62, x - r * 0.4, y + r * 1.95); c.quadraticCurveTo(x, y + r * 1.62, x + r * 0.4, y + r * 1.95); c.quadraticCurveTo(x + r * 0.75, y + r * 1.62, x + r * 1.15, y + r * 1.9); c.bezierCurveTo(x + r * 0.7, y + r * 1.3, x + r * 0.9, y + r * 0.1, x, y); };
  ikFlat(c, P.a, bell); ikFlat(c, P.c, (c) => { c.moveTo(x + r * 0.2, y + r * 0.1); c.bezierCurveTo(x + r * 0.9, y + r * 0.3, x + r * 0.7, y + r * 1.3, x + r * 1.15, y + r * 1.9); c.quadraticCurveTo(x + r * 0.75, y + r * 1.62, x + r * 0.46, y + r * 1.88); c.quadraticCurveTo(x + r * 0.6, y + r, x + r * 0.2, y + r * 0.1); });
  ikFlat(c, 'rgba(255,255,255,.55)', (c) => c.ellipse(x - r * 0.36, y + r * 0.8, r * 0.14, r * 0.42, 0.2, 0, TAU)); ikInk(c, null, bell, lw);
  ikInk(c, '#fffbe0', (c) => c.arc(x, y + r * 2.2, r * 0.3, 0, TAU), lw * 0.7);
}
function fkChime(c, x, y, h, w, P, lw, big) {
  const up = fkPts(x, y, h, w * 0.16, -w * 0.12, 10), top = up[up.length - 1], rk = w * (big ? 0.26 : 0.24), pts = up.slice();
  for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI * 1.1; pts.push([top[0] + rk - Math.cos(a) * rk, top[1] - Math.sin(a) * rk * 0.9]); }
  ikLeaf(c, up[4][0], up[4][1], 1.1, w * 0.2, P.s, lw * 0.7);
  fkCane(c, pts, Math.max(1.5, w * 0.075), P.s, '#e0fff4', lw);
  const end = pts[pts.length - 1], r = w * (big ? 0.11 : h > 20 ? 0.16 : 0.2), hang = (px, py, len, rr) => { c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + len); c.strokeStyle = IK_INK; c.lineWidth = lw * 0.6; c.stroke(); fkBell(c, px, py + len, rr, P, lw); };
  if (big) { hang(pts[13][0], pts[13][1], h * 0.05, r * 0.9); hang(pts[15][0], pts[15][1], h * 0.16, r * 1.15); hang(end[0], end[1], h * 0.04, r * 1.4); hang(pts[11][0] - w * 0.02, pts[11][1], h * 0.2, r * 0.8); }
  else hang(end[0], end[1], h * 0.03, r);
}
// ---- Tanglebriar
function fkRose(c, x, y, r, P, lw) { ikInk(c, P.a, (c) => c.arc(x, y, r, 0, TAU), lw); c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = lw * 0.6; c.beginPath(); for (let t = 0.5; t < 9; t += 0.3) { const rr = t * r / 10.5, px = x + Math.cos(t) * rr, py = y + Math.sin(t) * rr; t > 0.5 ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); ikFlat(c, P.b, (c) => c.arc(x - r * 0.36, y - r * 0.4, r * 0.2, 0, TAU)); }
function fkHeart(c, x, y, r, a, col, lw) { c.save(); c.translate(x, y); c.rotate(a); ikInk(c, col, (c) => { c.moveTo(0, 0); c.bezierCurveTo(-r * 1.2, -r * 0.6, -r * 0.7, -r * 1.7, 0, -r * 1.05); c.bezierCurveTo(r * 0.7, -r * 1.7, r * 1.2, -r * 0.6, 0, 0); }, lw); c.restore(); }
function fkBriar(c, x, y, h, w, P, lw, big) {
  const th = Math.max(1.6, w * 0.085), pts = [];
  if (h > 24) { const cx = x + w * 0.04, cy = y - h * 0.52, r = h * (big ? 0.2 : 0.19); for (let i = 0; i <= 4; i++) { const t = i / 4; pts.push([x + (cx - r * 0.2 - x) * t - Math.sin(t * Math.PI) * w * 0.16, y + (cy + r - y) * t]); }
    for (let i = 1; i <= 16; i++) { const a = Math.PI / 2 + 0.25 + i / 16 * (TAU - 0.1); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    const ex = x + w * 0.16, ey = y - h; for (let i = 1; i <= 5; i++) { const t = i / 5; pts.push([cx + r * 0.3 + (ex - cx - r * 0.3) * t + Math.sin(t * Math.PI) * w * 0.12, cy + r * 0.9 + (ey - cy - r * 0.9) * t]); }
  } else for (const p of fkPts(x, y, h, w * 0.3, w * 0.1, 10)) pts.push(p);
  const end = pts[pts.length - 1], n = pts.length;
  for (let i = 2; i < n - 2; i += h > 24 ? 3 : 4) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, s = (i % 2 ? 1 : -1), nx = -dy / d * s, ny = dx / d * s, tl = th * 1.5; ikInk(c, P.b, (c) => { c.moveTo(a[0] - dx / d * th * 0.6, a[1] - dy / d * th * 0.6); c.lineTo(a[0] + nx * tl + dx / d * th * 0.3, a[1] + ny * tl + dy / d * th * 0.3); c.lineTo(a[0] + dx / d * th * 0.6, a[1] + dy / d * th * 0.6); c.closePath(); }, lw * 0.7); }
  ikLimb(c, P.c, pts, th);
  c.strokeStyle = P.a; c.lineWidth = th * 0.3; c.beginPath(); c.moveTo(pts[1][0] - th * 0.16, pts[1][1]); for (let i = 2; i < n - 1; i++) c.lineTo(pts[i][0] - th * 0.16, pts[i][1] - th * 0.1); c.stroke();
  for (const [i, a] of h > 24 ? [[3, -1.2], [n - 4, 1.1], [10, 2.4]] : [[4, -1.1]]) fkHeart(c, pts[i][0], pts[i][1], w * 0.085, a, P.s, lw * 0.7);
  fkRose(c, end[0], end[1] - w * 0.04, w * (h > 24 ? 0.13 : 0.2), P, lw);
  if (big) { fkRose(c, pts[9][0] - w * 0.02, pts[9][1], w * 0.085, P, lw * 0.8); fkRose(c, pts[17][0] + w * 0.03, pts[17][1], w * 0.07, P, lw * 0.8); }
}
// ---- Cupcap
function fkCup(c, x, y, r, P, lw, tilt) {
  c.save(); c.translate(x, y); c.rotate(tilt || 0);
  ikInk(c, P.b, (c) => c.ellipse(0, 0, r * 1.3, r * 0.3, 0, 0, TAU), lw);
  c.beginPath(); c.arc(r * 0.98, -r * 0.72, r * 0.36, -1.3, 1.5); c.strokeStyle = IK_INK; c.lineWidth = r * 0.22 + lw * 1.6; c.stroke(); c.strokeStyle = P.a; c.lineWidth = r * 0.22; c.stroke();
  const cup = (c) => { c.moveTo(-r, -r * 1.26); c.bezierCurveTo(-r * 0.98, -r * 0.5, -r * 0.6, -r * 0.1, -r * 0.34, -r * 0.08); c.lineTo(r * 0.34, -r * 0.08); c.bezierCurveTo(r * 0.6, -r * 0.1, r * 0.98, -r * 0.5, r, -r * 1.26); c.closePath(); };
  ikFlat(c, P.a, cup); ikFlat(c, P.c, (c) => { c.moveTo(r * 0.5, -r * 1.26); c.lineTo(r, -r * 1.26); c.bezierCurveTo(r * 0.98, -r * 0.5, r * 0.6, -r * 0.1, r * 0.34, -r * 0.08); c.lineTo(r * 0.12, -r * 0.08); c.bezierCurveTo(r * 0.5, -r * 0.3, r * 0.62, -r * 0.8, r * 0.5, -r * 1.26); });
  ikFlat(c, P.b, (c) => { c.moveTo(-r * 0.97, -r * 0.92); c.quadraticCurveTo(0, -r * 0.7, r * 0.97, -r * 0.92); c.lineTo(r * 0.93, -r * 0.72); c.quadraticCurveTo(0, -r * 0.5, -r * 0.93, -r * 0.72); c.closePath(); });
  ikInk(c, null, cup, lw); for (const dx of [-0.5, 0, 0.5]) ikFlat(c, '#fffbe6', (c) => c.arc(dx * r, -r * 0.36 + Math.abs(dx) * r * 0.06, r * 0.085, 0, TAU));
  ikInk(c, '#fff8ee', (c) => c.ellipse(0, -r * 1.26, r, r * 0.27, 0, 0, TAU), lw); ikFlat(c, '#ffe9a0', (c) => c.ellipse(0, -r * 1.24, r * 0.78, r * 0.18, 0, 0, TAU));
  c.restore();
}
function fkCupcap(c, x, y, h, w, P, lw, big) {
  if (h < 20) { ikLimb(c, P.s, [[x, y], [x, y - h * 0.4]], Math.max(1.4, w * 0.1)); fkCup(c, x, y - h * 0.4, w * 0.36, P, lw, (x < 0 ? -1 : 1) * 0.12); fkStar(c, x + w * 0.1, y - h * 0.4 - w * 0.78, w * 0.11, '#fff6c8', '255,226,138'); return; }
  const pts = fkPts(x, y, h * 0.46, w * 0.12, 0, 8), top = pts[pts.length - 1], r = w * (big ? 0.27 : 0.3);
  ikLeaf(c, pts[3][0], pts[3][1], -1.1, w * 0.2, P.s, lw * 0.7); ikLeaf(c, pts[5][0], pts[5][1], 1.1, w * 0.18, '#a8d870', lw * 0.7);
  fkCane(c, pts, Math.max(2, w * 0.1), P.s, '#f2ffd8', lw);
  fkCup(c, top[0], top[1], r, P, lw, -0.06);
  if (big) { fkCup(c, top[0] + r * 0.16, top[1] - r * 1.34, r * 0.74, P, lw * 0.9, 0.24); fkCup(c, top[0] - r * 0.14, top[1] - r * 2.36, r * 0.5, P, lw * 0.8, -0.3); }
  const gy = top[1] - r * (big ? 3.2 : 1.6); for (const [dx, dy, k] of big ? [[-0.5, 0, 0.16], [0.3, -0.5, 0.2], [0.9, 0.3, 0.12], [-0.9, 0.9, 0.11], [0.1, -1.1, 0.1]] : [[-0.4, 0, 0.16], [0.4, -0.4, 0.12], [0, -0.8, 0.1]]) fkStar(c, top[0] + dx * r, gy + dy * r, r * k * 1.3, '#fff6c8', '255,226,138');
}
// ---- Topsy Tree
function fkTopsy(c, x, y, h, w, P, lw, big) {
  const W = '#9a7aa8', WD = '#7a5a8a', n = big ? 7 : 5;
  for (let i = 0; i < n; i++) { const a = -1.35 + i * 2.7 / (n - 1); ikLeaf(c, x, y, a, w * (0.34 + (i % 2) * 0.08), i % 2 ? P.s : '#8ad88a', lw * 0.7); }   // its crown is on the ground
  const th = h * (big ? 0.56 : 0.5), b0 = Math.max(1.2, w * 0.05), b1 = Math.max(2, w * 0.1), tx = x + w * 0.04, ty = y - th;
  const trunk = (c) => { c.moveTo(x - b0, y - 1); c.quadraticCurveTo(x - b0 - w * 0.06, y - th * 0.5, tx - b1, ty); c.lineTo(tx + b1, ty); c.quadraticCurveTo(x + b0 + w * 0.02, y - th * 0.5, x + b0, y - 1); c.closePath(); };
  const R = big ? [[-0.46, 0.94, 0.14], [-0.22, 1.0, 0.12], [0.06, 1.02, 0.13], [0.3, 0.98, 0.12], [0.5, 0.86, 0.14]] : h > 20 ? [[-0.34, 0.96, 0.17], [0.04, 1.02, 0.15], [0.36, 0.92, 0.17]] : [[-0.3, 1, 0.2], [0.3, 0.94, 0.2]];
  R.forEach(([dx, dy, fr], i) => { const ex = x + dx * w, ey = y - h * dy + fr * w, mx = tx + (ex - tx) * 0.35 + (i % 2 ? 1 : -1) * w * 0.03, my = ty - (ty - ey) * 0.65; ikLimb(c, W, [[tx + dx * b1 * 1.4, ty + 1], [mx, my], [ex, ey]], Math.max(1.3, b1 * 0.62));
    if (h > 20) { ikLimb(c, W, [[mx, my], [mx + (i % 2 ? 1 : -1) * w * 0.07, my - h * 0.06]], Math.max(1, b1 * 0.3)); c.strokeStyle = IK_INK; c.lineWidth = lw * 0.5; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(ex, ey); c.lineTo(ex + d * w * 0.035, ey - w * 0.05 - fr * w * 1.3); } c.stroke(); }   // rootlets
    if (big && i === 0) { const lx = (tx + mx) / 2 - w * 0.1, ly = (ty + my) / 2 + h * 0.02; c.beginPath(); c.moveTo(lx, ly - h * 0.05); c.lineTo(lx, ly + h * 0.07); c.strokeStyle = IK_INK; c.lineWidth = 1; c.stroke(); ikLantern(c, lx, ly + h * 0.07, -0.05, 0.5, 1.05); } });
  ikFlat(c, W, trunk); ikFlat(c, WD, (c) => { c.moveTo(x + b0, y - 1); c.quadraticCurveTo(x + b0 + w * 0.02, y - th * 0.5, tx + b1, ty); c.lineTo(tx + b1 * 0.2, ty); c.quadraticCurveTo(x + w * 0.01, y - th * 0.5, x + b0 * 0.2, y - 1); c.closePath(); }); ikInk(c, null, trunk, lw);
  c.strokeStyle = 'rgba(42,22,48,.32)'; c.lineWidth = lw * 0.5; c.beginPath(); for (const u of [0.3, 0.55, 0.8]) { c.moveTo(x - b0 * 0.6, y - th * u); c.lineTo(x + b0 * 0.2, y - th * u - th * 0.05); } c.stroke();
  R.forEach(([dx, dy, fr]) => { const ex = x + dx * w, ey = y - h * dy + fr * w, r = fr * w * 0.62; if (h > 20) ikGlow(c, ex, ey - r * 0.4, r * 2.4, '255,200,150', 0.4); ikInk(c, P.a, (c) => c.arc(ex, ey - r * 0.5, r, 0, TAU), lw * 0.9); ikFlat(c, P.b, (c) => c.arc(ex - r * 0.36, ey - r * 0.86, r * 0.3, 0, TAU)); ikLeaf(c, ex, ey - r * 1.4, 0.6, r * 0.9, P.s, lw * 0.6); });
  if (big) fkBow(c, x + w * 0.015, y - th * 0.45, w * 0.045, P.a, lw * 0.8);
  if (h > 20) for (const [dx, dy, r] of [[-0.2, 0.74, 0.028], [0.2, 0.8, 0.022], [0.42, 0.7, 0.02], [-0.4, 0.66, 0.018]]) ikInk(c, '#8a6a4a', (c) => c.ellipse(x + dx * w, y - h * dy, r * w, r * w * 0.8, 0.4, 0, TAU), lw * 0.6);   // crumbs of soil still falling upward
}
const FK_KIND = { bloom: fkLolli, glow: fkChime, thorn: fkBriar, spore: fkCupcap, root: fkTopsy };
for (const e of ['bloom', 'glow', 'thorn', 'spore', 'root']) {
  const P = FAE_PAL[e], one = FK_KIND[e];
  PLANT_DRAW['f_' + e + '1'][2] = (c) => { one(c, -7, 0, 10, 11, P, 1.1, false); one(c, 5, 0, 17, 14, P, 1.2, false); one(c, -0.5, 2.5, 7, 9, P, 1, false); ikTuft(c, 12, 1, 2.6); };
  PLANT_DRAW['f_' + e + '2'][2] = (c) => { one(c, -20, 0, 14, 15, P, 1.3, false); one(c, 21, 2, 11, 12, P, 1.2, false); one(c, 1, 0, 50, 46, P, 1.7, false); ikTuft(c, -9, 3, 3.4); ikTuft(c, 27, 4, 3); if (e !== 'glow') ikBake(c, -18, -56, 74, 0.22); };
  PLANT_DRAW['f_' + e + '3'][2] = (c) => { one(c, -40, 0, 18, 20, P, 1.4, false); one(c, 40, 2, 14, 16, P, 1.3, false); one(c, -26, 5, 9, 11, P, 1.2, false); one(c, 0, 0, 100, 88, P, 2, true);
    if (e === 'bloom') ikMoth(c, 22, -96, 0.9, 0.4); if (e === 'thorn') ikMoth(c, -22, -60, 0.8, -0.3);
    ikTuft(c, -14, 4, 4); ikTuft(c, 46, 5, 3.6); ikTuft(c, -48, 3, 3.4); if (e !== 'glow') ikBake(c, -30, -104, 134, 0.2); };
}
