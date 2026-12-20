// ---------- Kit in the ink style (Dec 9, 2026) ----------
// The first character redrawn after the style study (docs/lanternfox-visual-study.md): one thick dark-plum line on every
// part, flat two-tone fills, and lantern-lit shading (warm on the side facing Kit's lantern, violet away from it). The
// design is the original fox: four legs with dark socks, cheek fluff, ear tufts, whiskers, a scarf, a full brush, a
// pointed muzzle with a dark nose. Ears twitch by themselves; foxfire drifts off the tail tip.
// No attack animations (spells fire by themselves). Reactions only: o.hitT (seconds since a hit: flatten, then wobble,
// eyes screwed shut, ears back), o.happy (eyes closed in a smile), o.perk (ears up, eyes wide).
// Drawn in its own units (feet at y = 0, about 62 tall) and fitted into the CRITTER_DRAW box by inkKit.
const IK_INK = '#2a1630';
function ikInk(c, fill, path, lw) { c.beginPath(); path(c); if (fill) { c.fillStyle = fill; c.fill(); } c.lineWidth = lw || 1.6; c.strokeStyle = IK_INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function ikFlat(c, fill, path) { c.beginPath(); path(c); c.fillStyle = fill; c.fill(); }
function ikLimb(c, col, pts, w) { for (const [colr, ww] of [[IK_INK, w + 3], [col, w]]) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = colr; c.lineWidth = ww; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); } }
function ikGlow(c, x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ikBlob(c, x, y, rx, ry) { c.fillStyle = 'rgba(40,16,60,.38)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function ikLantern(c, x, y, sw, f, big, noGlow) {
  const k = big || 1; c.save(); c.translate(x, y); c.rotate(sw); c.scale(k, k);
  if (!noGlow) ikGlow(c, 0, 8, 26, '255,206,110', 0.42 + 0.1 * f);
  c.beginPath(); c.moveTo(0, -3); c.lineTo(0, 1); c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.stroke();
  ikInk(c, '#3a2244', (c) => { c.moveTo(-5.5, 3); c.lineTo(0, -1.5); c.lineTo(5.5, 3); c.closePath(); });
  ikInk(c, '#ffd66e', (c) => c.roundRect(-4.6, 3, 9.2, 10.5, 2.5));
  ikFlat(c, '#ff9a3c', (c) => { c.moveTo(-2.6, 12); c.quadraticCurveTo(-3.4, 8, 0, 4.6 - f); c.quadraticCurveTo(3.4, 8, 2.6, 12); c.closePath(); });
  ikFlat(c, '#fff3c0', (c) => { c.moveTo(-1.4, 12); c.quadraticCurveTo(-1.8, 9.4, 0, 7.4 - f * 0.5); c.quadraticCurveTo(1.8, 9.4, 1.4, 12); c.closePath(); });
  ikInk(c, '#3a2244', (c) => c.roundRect(-5.2, 13, 10.4, 2.6, 1.2)); c.restore();
}
// ---------- Kit's forms (Dec 18, 2026) ----------
// Ben: "they should look different each time, it would make evolving more fun". A first pass kept this small body and
// changed its coat, tails, mane and lantern through the numbers below (five forms). Ben wanted the change to be more
// drastic, so the evolved forms are now new animals with their own rig (03r2_kitbeast.js), and only form 0, Kit
// itself, is drawn from here. The numbers and the helpers stay: the beasts use the tails, flames, stars and lanterns,
// and form 0 draws exactly as it did before any of this.
// tails: turn of each tail seen side on. tailsF / tailsB: seen from the front / from behind ([mirror, turn, size]).
const KIT_FORMS = [
  { OR: '#f28c3a', OD: '#cf6a26', CR: '#fff1d6', SOCK: '#4a2a34', TIP: '#4a2a34', EIN: '#ffb7a0', TE: '#3fb8a8', leg: 12, legW: 5.6, sock: 5.4, ear: 17, tipH: 7.4, bw: 15, bh: 9.6, ruffK: 1, scarf: 1,
    tail: 'brush', tailK: 1, tails: [0], tailsF: [[1, 0, 1]], tailsB: [[1, 0, 1]], tipC: '#fff1d6', fire: 'wisp', lan: 0, lanK: 1, mane: 0, mark: 0 },
];
function kfFlame(c, x, y, h, col, core, sw) {
  ikFlat(c, col, (c) => { c.moveTo(x - h * 0.4, y); c.quadraticCurveTo(x - h * 0.56, y - h * 0.5, x + sw, y - h); c.quadraticCurveTo(x + h * 0.56, y - h * 0.5, x + h * 0.4, y); c.quadraticCurveTo(x, y + h * 0.36, x - h * 0.4, y); c.closePath(); });
  ikFlat(c, core, (c) => { c.moveTo(x - h * 0.2, y); c.quadraticCurveTo(x - h * 0.28, y - h * 0.3, x + sw * 0.5, y - h * 0.56); c.quadraticCurveTo(x + h * 0.28, y - h * 0.3, x + h * 0.2, y); c.quadraticCurveTo(x, y + h * 0.2, x - h * 0.2, y); c.closePath(); });
}
function kfStar(c, x, y, r, col) { ikFlat(c, col, (c) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, rr = i % 2 ? r * 0.36 : r; if (i) c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }); }
// one tail in its own frame: root at 0,0, curling up and back. fb: the slightly smaller brush used front and back
const KF_TB = [[1, 1, -15, 6, -32, -6, -28, -27, -26, -38, -13, -41, -9, -34, -15, -27, -9, -14, 3, -9, -14, -31, -18, -27, -19, -21, -23, -26, -15, -44], [2, 2, -14, 8, -30, -4, -25, -26, -23, -36, -11, -39, -7, -32, -13, -25, -7, -13, 5, -8, -12, -29, -15, -25, -16, -20, -20, -25, -13, -42]];
function kfTail(c, F, o, t, i, fb) {
  const P = KF_TB[fb ? 1 : 0], still = o.still, tt = t + i * 1.9;
  if (F.tail === 'long') {
    ikInk(c, F.OR, (c) => { c.moveTo(1, 1); c.bezierCurveTo(-14, 6, -30, -8, -29, -30); c.bezierCurveTo(-29, -44, -20, -53, -10, -49); c.bezierCurveTo(-18, -41, -13, -18, 3, -9); c.closePath(); });
    ikInk(c, F.tipC, (c) => { c.moveTo(-29, -31); c.bezierCurveTo(-29, -44, -20, -53, -10, -49); c.bezierCurveTo(-14, -45, -16.6, -40, -17.6, -34); c.quadraticCurveTo(-23, -36, -29, -31); });
    if (F.tipIn) ikInk(c, F.tipIn, (c) => { c.moveTo(-26.6, -41); c.bezierCurveTo(-24, -49, -17, -52.6, -10, -49); c.bezierCurveTo(-13, -46.4, -15, -43.6, -16, -40.6); c.quadraticCurveTo(-21, -43, -26.6, -41); }, 1.3);
    const f = still ? 0.5 : 0.5 + 0.5 * Math.sin(tt * 9) * Math.sin(tt * 5.3), sw = still ? 0 : Math.sin(tt * 6) * 1.4, fx = -15, fy = -56 + (still ? 0 : Math.sin(tt * 2.3) * 1.2);
    if (F.fire === 'foxfire') { ikGlow(c, fx, fy - 4, 13, '150,225,255', 0.55 + 0.15 * f); kfFlame(c, fx, fy, 10 + f * 1.6, '#8fe0ff', '#f2fdff', sw); }
    else { ikGlow(c, fx, fy - 3, 11, '255,200,150', 0.5 + 0.15 * f); kfFlame(c, fx, fy, 7.6 + f * 1.2, '#ffd65a', '#fffbe0', sw); }
    return;
  }
  ikInk(c, F.OR, (c) => { c.moveTo(P[0], P[1]); c.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]); c.bezierCurveTo(P[8], P[9], P[10], P[11], P[12], P[13]); c.bezierCurveTo(P[14], P[15], P[16], P[17], P[18], P[19]); c.closePath(); });
  if (F.tail === 'brush') {
    ikInk(c, F.tipC, (c) => { c.moveTo(P[6], P[7]); c.bezierCurveTo(P[8], P[9], P[10], P[11], P[12], P[13]); c.bezierCurveTo(P[20], P[21], P[22], P[23], P[24], P[25]); c.quadraticCurveTo(P[26], P[27], P[6], P[7]); });
    if (!still) for (let i = 0; i < 2; i++) { const ph = (t * 0.45 + i * 0.5) % 1, x = P[28] + Math.sin(t * 2 + i * 3) * 4, y = P[29] - ph * 12; c.globalAlpha = 1 - ph; ikGlow(c, x, y, 9, '160,230,255', 0.6); ikFlat(c, '#e6fbff', (c) => { c.moveTo(x - 2, y + 2); c.quadraticCurveTo(x - 2.6, y - 1.5, x, y - 4.5); c.quadraticCurveTo(x + 2.6, y - 1.5, x + 2, y + 2); c.closePath(); }); c.globalAlpha = 1; }
    return;
  }
  // a flame or a fan of rays grows out of the top of the brush: points along its top edge, pushed outward
  const top = (u) => { const v = 1 - u, x = v * v * v * P[6] + 3 * v * v * u * P[8] + 3 * v * u * u * P[10] + u * u * u * P[12], y = v * v * v * P[7] + 3 * v * v * u * P[9] + 3 * v * u * u * P[11] + u * u * u * P[13];
    let dx = 3 * v * v * (P[8] - P[6]) + 6 * v * u * (P[10] - P[8]) + 3 * u * u * (P[12] - P[10]), dy = 3 * v * v * (P[9] - P[7]) + 6 * v * u * (P[11] - P[9]) + 3 * u * u * (P[13] - P[11]); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; return [x, y, dy, -dx, dx, dy]; };
  const ray = F.tail === 'ray', n = ray ? 5 : 3, fk = F.flameK || 1, len = ray ? [6.5, 8.5, 10, 8.5, 6.5] : [9 * fk, 16 * fk, 10 * fk], lean = ray ? 0 : 4.6;
  const shape = (k, wob) => (c) => { c.moveTo(P[6], P[7]);
    for (let j = 0; j < n; j++) { const u0 = j / n, u1 = (j + 0.5) / n, u2 = (j + 1) / n, a = top(u0 + 0.04), m = top(u1), b = top(u2 - 0.04), L = (len[j] + (wob && !still ? Math.sin(tt * 7 + j * 2.1) * 1.5 : 0)) * k, tx = m[0] + m[2] * L + m[4] * lean * k, ty = m[1] + m[3] * L + m[5] * lean * k;
      if (ray) { c.lineTo(a[0] + a[2] * 1.2, a[1] + a[3] * 1.2); c.lineTo(tx, ty); c.lineTo(b[0] + b[2] * 1.2, b[1] + b[3] * 1.2); }
      else { c.lineTo(a[0] + a[2] * 1.5, a[1] + a[3] * 1.5); c.quadraticCurveTo(m[0] + m[2] * L * 0.6 - m[4] * 4.4, m[1] + m[3] * L * 0.6 - m[5] * 4.4, tx, ty); c.quadraticCurveTo(m[0] + m[2] * L * 0.42 + m[4] * 2.2, m[1] + m[3] * L * 0.42 + m[5] * 2.2, b[0] + b[2] * 1.5, b[1] + b[3] * 1.5); } }
    c.lineTo(P[12], P[13]); c.bezierCurveTo(P[20], P[21], P[22], P[23], P[24], P[25]); c.quadraticCurveTo(P[26], P[27], P[6], P[7]); };
  const cx = (P[6] + P[12]) / 2 - 1, cy = (P[7] + P[13]) / 2 - 4;
  ikGlow(c, cx, cy - 4, ray ? 24 : 21, ray ? '255,226,120' : '255,170,80', 0.42);
  ikInk(c, F.tipC, shape(1, true));
  c.save(); c.translate(cx, cy); c.scale(0.56, 0.56); c.translate(-cx, -cy + 1); ikFlat(c, F.tipIn, shape(0.8, true)); c.restore();
  if (still) return;
  if (ray) for (let j = 0; j < 3; j++) { const ph = (tt * 0.5 + j / 3) % 1, a = tt * 0.9 + j * 2.1; c.globalAlpha = Math.sin(ph * Math.PI); kfStar(c, cx + Math.cos(a) * 17, cy - 5 + Math.sin(a) * 13, 2.6 + 1.6 * Math.sin(ph * Math.PI), '#fff6c4'); c.globalAlpha = 1; }
  else for (let j = 0; j < 3; j++) { const ph = (tt * 0.55 + j / 3) % 1, x = cx + Math.sin(tt * 2.4 + j * 2.6) * 6, y = cy - 14 - ph * 18; c.globalAlpha = 1 - ph; ikFlat(c, j % 2 ? '#ffe9a0' : '#ff9a3c', (c) => { c.moveTo(x, y - 2.2); c.lineTo(x + 1.6, y); c.lineTo(x, y + 2.2); c.lineTo(x - 1.6, y); c.closePath(); }); c.globalAlpha = 1; }
}
// a mane: pointed tufts fanned round a centre, from angle a0 to a1 (the head is drawn over its middle)
function kfMane(c, F, cx, cy, a0, a1, n, r0, r1, t, still) {
  const soft = F.mane === 2, da = (a1 - a0) / n, P = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  ikInk(c, F.maneC, (c) => { c.moveTo(...P(a0, r0));
    for (let j = 0; j < n; j++) { const ab = a0 + da * j, w = still ? 0 : Math.sin(t * 2.6 + j * 1.3) * (soft ? 0.07 : 0.035), R = r1 * (soft ? 1 + 0.1 * Math.sin(j * 2.3 + 1) : j % 2 ? 0.92 : 1);
      if (soft) { c.quadraticCurveTo(...P(ab + da * 0.22, R * 1.02), ...P(ab + da * 0.86 + w, R)); c.quadraticCurveTo(...P(ab + da * 0.84, (r0 + R) / 2), ...P(ab + da, r0)); }
      else { c.lineTo(...P(ab + da * 0.5 + w, R)); c.lineTo(...P(ab + da, r0)); } }
    c.lineTo(cx, cy); c.closePath(); });
}
// the mark on the brow
function kfMark(c, F, x, y) {
  if (F.mark === 1) ikFlat(c, '#e2452c', (c) => { c.moveTo(x - 1.9, y + 1.6); c.quadraticCurveTo(x - 2.8, y - 1.4, x + 0.4, y - 4.6); c.quadraticCurveTo(x + 2.8, y - 1.2, x + 1.9, y + 1.6); c.quadraticCurveTo(x, y + 3, x - 1.9, y + 1.6); c.closePath(); });
  else if (F.mark === 2) { kfStar(c, x, y - 0.6, 4.6, IK_INK); kfStar(c, x, y - 0.6, 3.4, '#fff6c4'); }
  else if (F.mark === 3) ikFlat(c, '#b5303c', (c) => { c.arc(x, y - 1.2, 3.3, Math.PI * 0.06, Math.PI * 0.94, false); c.arc(x, y - 2.9, 2.9, Math.PI * 0.86, Math.PI * 0.14, true); c.closePath(); });
  else if (F.mark === 4) { ikFlat(c, '#f0a52a', (c) => { c.arc(x, y + 0.6, 2.7, Math.PI, 0, false); c.closePath(); }); c.strokeStyle = '#f0a52a'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); for (const a of [-2.5, -Math.PI / 2, -0.64]) { c.moveTo(x + Math.cos(a) * 3.9, y + 0.6 + Math.sin(a) * 3.9); c.lineTo(x + Math.cos(a) * 5.7, y + 0.6 + Math.sin(a) * 5.7); } c.stroke(); }
}
// two short stripes on a cheek (d: which way they lean)
function kfCheek(c, col, x, y, d) { c.strokeStyle = col; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); for (const k of [0, 1]) { c.moveTo(x - d * 2.6, y - 1 + k * 2.4); c.lineTo(x + d * 1.4, y + 0.2 + k * 2.4); } c.stroke(); }
function kfLiner(c, col, ex, ey, r, d) { ikFlat(c, col, (c) => { c.moveTo(ex - d * r * 0.5, ey - r * 0.4); c.lineTo(ex - d * r * 2.2, ey - r * 1.5); c.lineTo(ex - d * r * 1.15, ey + r * 0.7); c.closePath(); }); }
// the lantern by form: 0 the brass one, 1 with a rayed cap, 2 a paper lantern with a tassel, 3 the dawn lantern (floats, no stick)
function kfLantern(c, x, y, sw, f, F) {
  if (!F.lan) return ikLantern(c, x, y, sw, f, F.lanK, F.noGlow);
  const k = F.lanK; c.save(); c.translate(x, y); c.rotate(sw); c.scale(k, k);
  if (!F.noGlow) ikGlow(c, 0, 8, F.lan === 3 ? 32 : 27, F.lan === 3 ? '255,214,150' : '255,206,110', 0.44 + 0.1 * f);
  if (F.lan === 1) {
    c.beginPath(); c.moveTo(0, -3); c.lineTo(0, 1); c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.stroke();
    ikInk(c, '#ffd248', (c) => { c.moveTo(-7.4, 3); c.lineTo(-4.4, 0.6); c.lineTo(-4.6, -3.6); c.lineTo(-1.7, -0.6); c.lineTo(0, -5.6); c.lineTo(1.7, -0.6); c.lineTo(4.6, -3.6); c.lineTo(4.4, 0.6); c.lineTo(7.4, 3); c.closePath(); }, 1.4);
    ikInk(c, '#ffe07a', (c) => c.roundRect(-4.8, 3, 9.6, 10.5, 2.5));
    ikFlat(c, '#ff9a3c', (c) => { c.moveTo(-2.8, 12); c.quadraticCurveTo(-3.6, 8, 0, 4.2 - f); c.quadraticCurveTo(3.6, 8, 2.8, 12); c.closePath(); });
    ikFlat(c, '#fff3c0', (c) => { c.moveTo(-1.5, 12); c.quadraticCurveTo(-1.9, 9.4, 0, 7 - f * 0.5); c.quadraticCurveTo(1.9, 9.4, 1.5, 12); c.closePath(); });
    ikInk(c, '#b0661e', (c) => c.roundRect(-5.4, 13, 10.8, 2.6, 1.2));
  } else if (F.lan === 2) {
    c.beginPath(); c.moveTo(0, -3); c.lineTo(0, 0.6); c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.stroke();
    ikInk(c, '#e8503c', (c) => c.ellipse(0, 8, 6.4, 7.2, 0, 0, TAU));
    ikFlat(c, '#ffb04a', (c) => c.ellipse(0, 8.6, 3.6, 4.6, 0, 0, TAU)); ikFlat(c, '#fff3c0', (c) => c.ellipse(0, 9.4 - f * 0.6, 1.8, 2.6, 0, 0, TAU));
    c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = 0.8; c.beginPath(); for (const yy of [4.4, 8, 11.6]) { const w = 6.4 * Math.sqrt(Math.max(0, 1 - ((yy - 8) / 7.2) ** 2)); c.moveTo(-w, yy); c.quadraticCurveTo(0, yy + 1.4, w, yy); } c.stroke();
    ikInk(c, '#3a2244', (c) => c.roundRect(-3.4, -0.4, 6.8, 2.4, 1)); ikInk(c, '#3a2244', (c) => c.roundRect(-3, 14, 6, 2.2, 1));
    ikLimb(c, '#ffd248', [[0, 16.6], [Math.sin(sw * 2) * 1.2, 21.4]], 1.4);
  } else {
    ikInk(c, (F.lanF || '#ffd65a'), (c) => { c.arc(0, -3.4, 4.2, Math.PI * 0.12, Math.PI * 0.88, false); c.arc(0, -5.4, 3.5, Math.PI * 0.82, Math.PI * 0.18, true); c.closePath(); }, 1.2);
    ikInk(c, (F.lanF || '#ffd65a'), (c) => { c.moveTo(-6.2, 3.4); c.quadraticCurveTo(0, -2.4, 6.2, 3.4); c.closePath(); }, 1.4);
    ikInk(c, '#fff0b8', (c) => c.roundRect(-4.8, 3.4, 9.6, 10.4, 3));
    ikFlat(c, '#ff9f5a', (c) => { c.moveTo(-2.8, 12.4); c.quadraticCurveTo(-3.6, 8.4, 0, 4.6 - f); c.quadraticCurveTo(3.6, 8.4, 2.8, 12.4); c.closePath(); });
    ikFlat(c, '#fffbe0', (c) => { c.moveTo(-1.5, 12.4); c.quadraticCurveTo(-1.9, 9.8, 0, 7.4 - f * 0.5); c.quadraticCurveTo(1.9, 9.8, 1.5, 12.4); c.closePath(); });
    ikInk(c, (F.lanF || '#ffd65a'), (c) => c.roundRect(-5.4, 13.4, 10.8, 2.6, 1.2), 1.4);
    for (const s of [-1, 1]) ikLimb(c, (F.lanR || '#ef6d8c'), [[s * 2.2, 16.2], [s * 3.4 + Math.sin(sw * 3 + s) * 1.6, 22.6]], 1.3);
  }
  c.restore();
}
function ikKitSide(c, t, o) {
  const F = KIT_FORMS[o.form || 0], L = F.leg, lw = F.legW;
  const run = o.run || 0, wp = o.ph || 0, b = Math.sin(t * 3.2) * (1 - run), tb = Math.sin(t * 2.1 - 1.2), sc = Math.sin(t * (3.2 + run * 9) - 1.7) * (1 + run * 1.3);
  const t1 = o.still ? 9 : t % 2.9, twL = t1 < 0.36 ? Math.sin(t1 / 0.36 * Math.PI * 3) * 0.34 * (1 - t1 / 0.36) : 0, t2 = o.still ? 9 : (t + 1.4) % 4.3, twR = t2 < 0.3 ? Math.sin(t2 / 0.3 * Math.PI * 2) * 0.3 * (1 - t2 / 0.3) : 0;
  const OR = F.OR, OD = F.OD, CR = F.CR, TE = F.TE, SOCK = F.SOCK, S = F.scarf;
  ikBlob(c, 2, 1, (23 + (L - 12) * 0.5) * o.sx, 5);
  c.save(); c.scale(o.sx, o.sy); c.rotate(0.07 * run); if (L !== 12) c.translate(0, 12 - L);
  // the tail(s): each sways a beat after the one before, and they close up and stream back in a run
  F.tails.forEach((ro, i) => { c.save(); c.translate(-12, -17);
    c.rotate((i ? Math.sin(t * 2.1 - 1.2 - i * 0.8) : tb) * 0.12 * (1 - run * 0.5) + o.cast * 0.35 - run * 0.55 + Math.sin(wp * 2 - 1 - i * 0.5) * 0.07 * run + ro * (1 - 0.45 * run));
    if (F.tailK !== 1) c.scale(F.tailK, F.tailK); kfTail(c, F, o, t, i, 0); c.restore(); });
  const leg = (x, col, k) => { const a = wp + k * Math.PI, sw = Math.sin(a) * 0.5 * run, lift = Math.max(0, Math.cos(a)) * 3.4 * run; c.save(); c.translate(x, -12); c.rotate(-sw); ikInk(c, col, (c) => c.roundRect(-lw / 2, 0, lw, L - lift, 2.4)); ikFlat(c, SOCK, (c) => c.roundRect(-lw / 2 + 0.7, L - 0.6 - F.sock - lift, lw - 1.4, F.sock, 1.8)); c.restore(); };
  leg(-5.5, OD, 1); leg(10, OD, 0);
  ikInk(c, OR, (c) => c.ellipse(-1, -17 + b * 0.4, F.bw, F.bh, -0.08, 0, TAU));
  ikFlat(c, CR, (c) => c.ellipse(0, -21.2 + F.bh + b * 0.4, 9, 3.6, 0, 0, TAU));
  leg(-10, OR, 0); leg(5, OR, 1);
  // chest ruff: joins head to body
  if (F.ruffK !== 1) { c.save(); c.translate(10, -22); c.scale(F.ruffK, F.ruffK); c.translate(-10, 22); }
  ikInk(c, CR, (c) => { c.moveTo(3, -26); c.quadraticCurveTo(17, -25, 18, -16); c.lineTo(14, -13.5); c.lineTo(13.4, -9.6); c.lineTo(9.6, -11.4); c.lineTo(7, -8); c.lineTo(4.6, -12); c.quadraticCurveTo(1, -18, 3, -26); });
  if (F.ruffK !== 1) c.restore();
  const hx = 13, hy = -38 + b * 0.5 + o.cast * 1.5;
  if (F.mane === 1) kfMane(c, F, hx - 1, hy + 1, Math.PI * 0.4, Math.PI * 1.4, 5, 17, 26, t, o.still);
  else if (F.mane === 2) kfMane(c, F, hx - 2, hy + 2, Math.PI * 0.4, Math.PI * 1.36, 4, 15.5, 27, t, o.still);
  for (let r = (F.ribbons || 1) - 1; r >= 0; r--) { const s2 = Math.sin(t * (3.2 + run * 9) - 1.7 - r * 0.9) * (1 + run * 1.3), q = r ? s2 : sc, yo = r * 3.4, SS = S * (r ? 0.82 : 1);
    ikInk(c, TE, (c) => { c.moveTo(3, -27 + yo * 0.4); c.quadraticCurveTo(3 - 11 * SS - q, -31 + q + yo, 3 - 17 * SS - q * 1.4, -25 + q * 1.6 + yo); c.quadraticCurveTo(3 - 9 * SS, -24.5 + yo * 0.6, 3, -22.5); c.closePath(); }); }
  ikInk(c, TE, (c) => c.ellipse(10.5, -25 + b * 0.3, 9.4, 3.5, -0.2, 0, TAU));
  const lsw = Math.sin(t * 3.2 - 2.2) * 0.2 * (1 - run) + Math.sin(wp * 2 - 1.2) * 0.3 * run + o.cast * 0.5;
  if (F.lan === 3) kfLantern(c, 41, -40 + Math.sin(t * 1.9) * (o.still ? 0 : 2), lsw * 0.5, o.f, F);
  else { ikLimb(c, F.lan === 1 ? '#b0661e' : '#8a5a34', [[16, -19], [26, -24 + b * 0.3]], 2); kfLantern(c, 26, -23 + b * 0.3, lsw, o.f, F); }
  // head: bobs with the body
  const E = F.ear, eq = (17 / E) * (F.tipH / 7.4);
  for (const s of [-1, 1]) { c.save(); c.translate(hx + s * 8.5, hy - 9); c.rotate(s * 0.14 + (s < 0 ? twL : twR) + s * 0.75 * (o.ouch || 0) - s * 0.12 * (o.perk || 0));
    ikInk(c, OR, (c) => { c.moveTo(-5.4, 1); c.lineTo(s * 2.2, -E); c.lineTo(5.8, 0); c.closePath(); });
    ikFlat(c, F.TIP, (c) => { c.moveTo(s * 2.2, -E); c.lineTo(s * 2.2 - 2.9 * eq, -E + F.tipH); c.lineTo(s * 2.2 + 3.1 * eq, -E + F.tipH - 0.2); c.closePath(); });
    ikFlat(c, F.EIN, (c) => { c.moveTo(-2.4, -1); c.lineTo(s * 1.7, -9.2 * E / 17); c.lineTo(3, -1.4); c.closePath(); });
    ikInk(c, CR, (c) => { c.moveTo(-3.4, 0.6); c.lineTo(-1.6, -3.4); c.lineTo(0, -0.6); c.lineTo(1.8, -3.2); c.lineTo(3.4, 0.4); c.closePath(); }, 1.1); c.restore(); }
  if (F.crest) ikInk(c, F.crest, (c) => { c.moveTo(hx - 5.4, hy - 10.6); c.lineTo(hx - 4, hy - 17.6); c.lineTo(hx - 1.4, hy - 14.4); c.lineTo(hx + 1.2, hy - 21); c.lineTo(hx + 3.4, hy - 14.6); c.lineTo(hx + 6.2, hy - 17.2); c.lineTo(hx + 6.6, hy - 10.4); c.closePath(); }, 1.4);
  const head = (c) => { c.moveTo(hx - 15.5, hy + 3); c.quadraticCurveTo(hx - 14.5, hy - 11, hx, hy - 13); c.quadraticCurveTo(hx + 14.5, hy - 11, hx + 16.5, hy + 2); c.lineTo(hx + 13.6, hy + 4.2); c.lineTo(hx + 15.4, hy + 7.4); c.lineTo(hx + 11, hy + 7.8); c.quadraticCurveTo(hx + 6.5, hy + 12.8, hx + 1, hy + 12.4); c.quadraticCurveTo(hx - 6, hy + 12.4, hx - 10, hy + 8.2); c.lineTo(hx - 14.8, hy + 8.8); c.lineTo(hx - 12.6, hy + 5.2); c.closePath(); };
  ikFlat(c, OR, head);
  ikFlat(c, CR, (c) => { c.moveTo(hx - 14.6, hy + 4); c.quadraticCurveTo(hx - 6, hy - 0.6, hx + 1, hy + 4.6); c.quadraticCurveTo(hx + 8, hy - 0.6, hx + 15.6, hy + 3); c.lineTo(hx + 13.6, hy + 4.2); c.lineTo(hx + 15.4, hy + 7.4); c.lineTo(hx + 11, hy + 7.8); c.quadraticCurveTo(hx + 6.5, hy + 12.8, hx + 1, hy + 12.4); c.quadraticCurveTo(hx - 6, hy + 12.4, hx - 10, hy + 8.2); c.lineTo(hx - 14.8, hy + 8.8); c.lineTo(hx - 12.6, hy + 5.2); c.closePath(); });
  ikInk(c, null, head, 1.7);
  if (F.mark) kfMark(c, F, hx + 1.4, hy - 7.6);
  const blink = !o.still && ((t % 3.7) < 0.12 || o.happy), ey = hy + 0.6;
  for (const [ex, r] of [[hx - 5.6, 2.9], [hx + 7.2, 3.2]]) {
    if (F.liner && !o.ouch) kfLiner(c, F.liner, ex, ey, r, ex < hx ? 1 : -1);
    if (o.ouch) { const d = ex < hx ? 1 : -1; c.beginPath(); c.moveTo(ex - d * r, ey - r); c.lineTo(ex + d * r * 0.7, ey); c.lineTo(ex - d * r, ey + r); c.strokeStyle = IK_INK; c.lineWidth = 1.6; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
    else if (o.cast > 0.5) { ikGlow(c, ex, ey, r * 3.2, '255,214,110', 0.75); ikInk(c, '#ffe9a0', (c) => c.ellipse(ex, ey, r * 1.15, r * 1.4, 0, 0, TAU), 1.3); ikFlat(c, '#fff', (c) => c.arc(ex - 0.8, ey - 1.4, r * 0.4, 0, TAU)); }
    else if (blink) { c.beginPath(); c.arc(ex, ey - 0.6, r * 0.9, 0.2, Math.PI - 0.2); c.strokeStyle = IK_INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.stroke(); }
    else { const k = o.wide ? 1.22 : 1; ikFlat(c, IK_INK, (c) => c.ellipse(ex, ey, r * k, r * 1.3 * k, 0, 0, TAU)); ikFlat(c, '#fff', (c) => c.arc(ex - r * 0.3, ey - r * 0.5, r * 0.38, 0, TAU)); ikFlat(c, 'rgba(255,255,255,.7)', (c) => c.arc(ex + r * 0.35, ey + r * 0.5, r * 0.18, 0, TAU)); }
    c.beginPath(); c.moveTo(ex - r, ey - r * 1.9 - (o.wide ? 1 : 0)); c.lineTo(ex + r * 0.8, ey - r * 2.1 - (o.wide ? 1 : 0)); c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.lineCap = 'round'; c.stroke();
  }
  if (F.liner) kfCheek(c, F.liner, hx - 10.2, hy + 5.2, 1); else ikFlat(c, 'rgba(255,130,120,.45)', (c) => c.ellipse(hx - 9.6, hy + 5.6, 2.4, 1.4, 0, 0, TAU));
  // the muzzle: a pointed fox snout with a dark nose at its tip
  const mz = (c) => { c.moveTo(hx + 2.6, hy + 3.6); c.quadraticCurveTo(hx + 10.5, hy + 2.4, hx + 17.4, hy + 6.4); c.quadraticCurveTo(hx + 18.6, hy + 9, hx + 15, hy + 10); c.quadraticCurveTo(hx + 8.5, hy + 13, hx + 3, hy + 11.2); };
  ikFlat(c, CR, (c) => { mz(c); c.closePath(); }); c.beginPath(); mz(c); c.strokeStyle = IK_INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  ikFlat(c, IK_INK, (c) => { c.moveTo(hx + 14.4, hy + 5.2); c.quadraticCurveTo(hx + 19.6, hy + 5.2, hx + 18.6, hy + 8); c.quadraticCurveTo(hx + 16.4, hy + 9.4, hx + 14.6, hy + 7.6); c.closePath(); });
  ikFlat(c, 'rgba(255,255,255,.75)', (c) => c.ellipse(hx + 16.4, hy + 6.2, 1, 0.6, 0.3, 0, TAU));
  c.strokeStyle = IK_INK; c.lineWidth = 1.15; c.beginPath();
  if (o.cast > 0.5) c.ellipse(hx + 11.5, hy + 10.4, 1.9, 1.5, 0.3, 0, TAU); else { c.moveTo(hx + 15.6, hy + 9.6); c.quadraticCurveTo(hx + 11.5, hy + 11.6, hx + 7.6, hy + 9.6); } c.stroke();
  c.lineWidth = 0.8; c.beginPath(); for (const d of [0, 1]) { c.moveTo(hx + 10.5, hy + 7 + d * 1.4); c.lineTo(hx + 20.5, hy + 9.6 + d * 3); c.moveTo(hx - 11.6, hy + 6.4 + d * 1.8); c.lineTo(hx - 18, hy + 5.4 + d * 3.4); } c.stroke();
  c.restore();
}
function ikEye(c, ex, ey, r, o, d) {
  if (o.ouch) { c.beginPath(); c.moveTo(ex - d * r, ey - r); c.lineTo(ex + d * r * 0.7, ey); c.lineTo(ex - d * r, ey + r); c.strokeStyle = IK_INK; c.lineWidth = 1.6; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  else if (o.blink) { c.beginPath(); c.arc(ex, ey - 0.6, r * 0.9, 0.2, Math.PI - 0.2); c.strokeStyle = IK_INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.stroke(); }
  else { const k = o.wide ? 1.2 : 1; ikFlat(c, IK_INK, (c) => c.ellipse(ex, ey, r * k, r * 1.3 * k, 0, 0, TAU)); ikFlat(c, '#fff', (c) => c.arc(ex - r * 0.3, ey - r * 0.5, r * 0.38, 0, TAU)); ikFlat(c, 'rgba(255,255,255,.7)', (c) => c.arc(ex + r * 0.35, ey + r * 0.5, r * 0.18, 0, TAU)); }
  c.beginPath(); c.moveTo(ex - d * r * 0.9, ey - r * 2 - (o.wide ? 1 : 0)); c.lineTo(ex + d * r * 0.9, ey - r * 2.15 - (o.wide ? 1 : 0)); c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.lineCap = 'round'; c.stroke();
}
// Kit from the front (heading down the screen) or from behind (heading up)
function ikKitFB(c, o, back) {
  const F = KIT_FORMS[o.form || 0], L = F.leg, lw = F.legW + 0.2;
  const t = o.t, run = o.run || 0, wp = o.ph || 0, b = Math.sin(t * 3.2) * (1 - run), tb = Math.sin(t * 2.1 - 1.2), sc = Math.sin(t * (3.2 + run * 9) - 1.7) * (1 + run * 1.3);
  const t1 = o.still ? 9 : t % 2.9, twL = t1 < 0.36 ? Math.sin(t1 / 0.36 * Math.PI * 3) * 0.34 * (1 - t1 / 0.36) : 0, t2 = o.still ? 9 : (t + 1.4) % 4.3, twR = t2 < 0.3 ? Math.sin(t2 / 0.3 * Math.PI * 2) * 0.3 * (1 - t2 / 0.3) : 0;
  const OR = F.OR, OD = F.OD, CR = F.CR, TE = F.TE, SOCK = F.SOCK, sg = back ? -1 : 1, S = F.scarf;
  ikBlob(c, 0, 1, (18 + (L - 12) * 0.4) * o.sx, 4.8);
  c.save(); c.scale(o.sx, o.sy); c.rotate(Math.sin(wp) * 0.06 * run); if (L !== 12) c.translate(0, 12 - L);
  const tail = () => (back ? F.tailsB : F.tailsF).forEach(([m, ro, k], i) => { c.save(); if (m < 0) c.scale(-1, 1); c.translate(back ? 1 : -8, back ? -9 : -13);
    c.rotate((i ? Math.sin(t * 2.1 - 1.2 - i * 0.8) : tb) * 0.14 * (1 - run * 0.5) * m + Math.sin(wp - i * 0.5) * 0.12 * run * m + (back ? 0.2 : 0) + ro); const kk = (back ? 1.12 : 1) * F.tailK * k; if (kk !== 1) c.scale(kk, kk);
    kfTail(c, F, o, t, i, 1); c.restore(); });
  if (!back) tail();
  const leg = (x, k, col, up) => { const lift = Math.max(0, Math.cos(wp + k * Math.PI)) * 3.6 * run; ikInk(c, col, (c) => c.roundRect(x - lw / 2, -12 - up - lift, lw, L, 2.4)); ikFlat(c, SOCK, (c) => c.roundRect(x - lw / 2 + 0.7, -12 + L - 0.6 - F.sock - up - lift, lw - 1.4, F.sock, 1.8)); };
  leg(-9.5, 1, OD, 1.4); leg(9.5, 0, OD, 1.4); leg(-4.6, 0, OR, 0); leg(4.6, 1, OR, 0);
  ikInk(c, OR, (c) => { c.moveTo(-12, -5.5); c.quadraticCurveTo(-14.5, -23, 0, -26.5 + b * 0.5); c.quadraticCurveTo(14.5, -23, 12, -5.5); c.quadraticCurveTo(0, -2.5, -12, -5.5); });
  if (!back) { if (F.ruffK !== 1) { c.save(); c.translate(0, -22); c.scale(F.ruffK, F.ruffK); c.translate(0, 22); }
    ikInk(c, CR, (c) => { c.moveTo(-7.4, -24); c.quadraticCurveTo(0, -27, 7.4, -24); c.lineTo(8.6, -15); c.lineTo(5.6, -13); c.lineTo(4, -9.2); c.lineTo(1.5, -11.6); c.lineTo(0, -7.8); c.lineTo(-1.5, -11.6); c.lineTo(-4, -9.2); c.lineTo(-5.6, -13); c.lineTo(-8.6, -15); c.closePath(); });
    if (F.ruffK !== 1) c.restore(); }
  else { c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); for (const [x, y] of [[-5, -14], [4, -17], [-1, -9.5]]) { c.moveTo(x - 1.6, y - 1.4); c.lineTo(x, y + 1); c.lineTo(x + 1.6, y - 1.4); } c.stroke(); }
  const hy = -39 + b * 0.5;
  if (F.mane === 1) kfMane(c, F, 0, hy + 1, -Math.PI * 0.14, Math.PI * 1.14, 9, 18, 27, t, o.still);
  else if (F.mane === 2) { kfMane(c, F, 0, hy + 2, Math.PI * 0.5, Math.PI * 1.08, 3, 16.5, 27, t, o.still); c.save(); c.scale(-1, 1); kfMane(c, F, 0, hy + 2, Math.PI * 0.5, Math.PI * 1.08, 3, 16.5, 27, t + 1.1, o.still); c.restore(); }
  for (let r = (F.ribbons || 1) - 1; r >= 0; r--) { const s2 = Math.sin(t * (3.2 + run * 9) - 1.7 - r * 0.9) * (1 + run * 1.3), q = r ? s2 : sc, SS = r ? S * 0.8 : S, yo = (SS - 1) * 9, xo = r * 3.2;
    if (back) ikInk(c, TE, (c) => { c.moveTo(-3.4 + xo, -24); c.quadraticCurveTo(-6 - q * 0.6 + xo, -18 + yo * 0.5, -5 - q + xo, -11 + q * 0.6 + yo); c.lineTo(-0.6 - q * 0.6 + xo, -12.5 + yo); c.quadraticCurveTo(0.6 + xo, -18 + yo * 0.5, 1.4 + xo, -24); c.closePath(); });
    else ikInk(c, TE, (c) => { c.moveTo(6, -25); c.quadraticCurveTo(13 + q * 0.6 + xo, -22 + yo * 0.4, 14.5 + q + xo, -14.5 + q * 0.8 + yo); c.lineTo(10 + q * 0.6 + xo, -15.5 + yo); c.quadraticCurveTo(8.6 + xo * 0.5, -19.5 + yo * 0.4, 5, -22); c.closePath(); }); }
  ikInk(c, TE, (c) => c.ellipse(0, -24.6 + b * 0.3, 10.8, 3.6, 0, 0, TAU));
  const lsw = Math.sin(t * 3.2 - 2.2) * 0.2 * (1 - run) + Math.sin(wp * 2 - 1.2) * 0.3 * run;
  if (F.lan === 3) kfLantern(c, -sg * 31, -36 + Math.sin(t * 1.9) * (o.still ? 0 : 2), lsw * 0.5, o.f, F);
  else { ikLimb(c, F.lan === 1 ? '#b0661e' : '#8a5a34', [[-sg * 10, -15], [-sg * 18.5, -22 + b * 0.3]], 2); kfLantern(c, -sg * 18.5, -21 + b * 0.3, lsw, o.f, F); }
  const E = F.ear + 0.5, eq = (17.5 / E) * (F.tipH / 7.4);
  for (const s of [-1, 1]) { c.save(); c.translate(s * 9.6, hy - 9); c.rotate(s * 0.2 + (s < 0 ? twL : twR) + s * 0.75 * (o.ouch || 0) - s * 0.12 * (o.perk || 0));
    ikInk(c, OR, (c) => { c.moveTo(-5.6, 1); c.lineTo(s * 2.6, -E); c.lineTo(5.6, 1); c.closePath(); });
    ikFlat(c, F.TIP, (c) => { c.moveTo(s * 2.6, -E); c.lineTo(s * 2.6 - 3.1 * eq, -E + F.tipH + 0.3); c.lineTo(s * 2.6 + 3.1 * eq, -E + F.tipH + 0.3); c.closePath(); });
    if (!back) { ikFlat(c, F.EIN, (c) => { c.moveTo(-2.6, -1); c.lineTo(s * 2, -9.4 * E / 17.5); c.lineTo(2.8, -1); c.closePath(); }); ikInk(c, CR, (c) => { c.moveTo(-3.4, 0.6); c.lineTo(-1.6, -3.4); c.lineTo(0, -0.6); c.lineTo(1.8, -3.2); c.lineTo(3.4, 0.4); c.closePath(); }, 1.1); }
    c.restore(); }
  if (F.crest && !back) ikInk(c, F.crest, (c) => { c.moveTo(-6, hy - 10.6); c.lineTo(-4.8, hy - 17.4); c.lineTo(-2.2, hy - 14.4); c.lineTo(0, hy - 21); c.lineTo(2.2, hy - 14.4); c.lineTo(4.8, hy - 17.4); c.lineTo(6, hy - 10.6); c.closePath(); }, 1.4);
  const lower = (c) => { c.lineTo(14.2, hy + 4.8); c.lineTo(16.4, hy + 8.2); c.lineTo(11.6, hy + 8.2); c.quadraticCurveTo(6, hy + 12.8, 0, hy + 12.8); c.quadraticCurveTo(-6, hy + 12.8, -11.6, hy + 8.2); c.lineTo(-16.4, hy + 8.2); c.lineTo(-14.2, hy + 4.8); };
  const head = (c) => { c.moveTo(-17, hy + 3); c.quadraticCurveTo(-16, hy - 11, 0, hy - 13); c.quadraticCurveTo(16, hy - 11, 17, hy + 3); lower(c); c.closePath(); };
  ikFlat(c, OR, head);
  if (!back) {
    ikFlat(c, CR, (c) => { c.moveTo(-16.4, hy + 4); c.quadraticCurveTo(-8, hy - 1, 0, hy + 3.6); c.quadraticCurveTo(8, hy - 1, 16.4, hy + 4); lower(c); c.closePath(); });
    ikInk(c, null, head, 1.7);
    if (F.mark) kfMark(c, F, 0, hy - 7.4);
    const eo = { ouch: o.ouch, blink: !o.still && ((t % 3.7) < 0.12 || o.happy), wide: o.wide };
    if (F.liner && !o.ouch) { kfLiner(c, F.liner, -6.8, hy + 0.4, 3.1, 1); kfLiner(c, F.liner, 6.8, hy + 0.4, 3.1, -1); }
    ikEye(c, -6.8, hy + 0.4, 3.1, eo, 1); ikEye(c, 6.8, hy + 0.4, 3.1, eo, -1);
    for (const s of [-1, 1]) { if (F.liner) kfCheek(c, F.liner, s * 11.6, hy + 5, s); else ikFlat(c, 'rgba(255,130,120,.45)', (c) => c.ellipse(s * 11.4, hy + 5.4, 2.4, 1.4, 0, 0, TAU)); }
    ikInk(c, CR, (c) => c.ellipse(0, hy + 8, 5.4, 3.9, 0, 0, TAU), 1.4);
    ikFlat(c, IK_INK, (c) => { c.moveTo(-2.6, hy + 5.6); c.quadraticCurveTo(0, hy + 4.6, 2.6, hy + 5.6); c.quadraticCurveTo(1.8, hy + 8, 0, hy + 8.5); c.quadraticCurveTo(-1.8, hy + 8, -2.6, hy + 5.6); });
    ikFlat(c, 'rgba(255,255,255,.75)', (c) => c.ellipse(-0.7, hy + 6, 0.9, 0.5, 0, 0, TAU));
    c.strokeStyle = IK_INK; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, hy + 8.5); c.lineTo(0, hy + 9.6); c.moveTo(-2.6, hy + 9.6); c.quadraticCurveTo(-1.3, hy + 11, 0, hy + 9.6); c.quadraticCurveTo(1.3, hy + 11, 2.6, hy + 9.6); c.stroke();
    c.lineWidth = 0.8; c.beginPath(); for (const s of [-1, 1]) for (const d of [0, 1]) { c.moveTo(s * 12.4, hy + 6.6 + d * 1.8); c.lineTo(s * 19.5, hy + 5.6 + d * 3.4); } c.stroke();
  } else {
    for (const s of [-1, 1]) ikFlat(c, CR, (c) => { c.moveTo(s * 14.2, hy + 4.8); c.lineTo(s * 16.4, hy + 8.2); c.lineTo(s * 11.6, hy + 8.2); c.closePath(); });
    ikInk(c, null, head, 1.7);
    c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); for (const [x, y] of [[-4, hy - 2], [5, hy + 1], [0, hy + 6]]) { c.moveTo(x - 1.6, y - 1.4); c.lineTo(x, y + 1); c.lineTo(x + 1.6, y - 1.4); } c.stroke();
    tail();
  }
  c.restore();
}
let IK_CV = null;
// which form to draw: the one Kit has reached, or the one being looked at from Settings (testing), or mid-ceremony
let KIT_FORM_LOOK = null;
const KIT_LAST = 3;   // the last form drawn so far
function kitFormNow() { if (KIT_FORM_LOOK != null) return KIT_FORM_LOOK; try { return Math.min(KIT_LAST, evoStage('kit')); } catch (e) { return 0; } }
function inkKit(c, o, view) {
  o = o || { still: true }; view = view || 'side';
  const still = !!o.still, t = still ? 0 : o.t || 0, hT = o.hitT;
  let sx = 1, sy = 1, ouch = 0;
  if (hT != null && hT >= 0 && hT < 0.4) { if (hT < 0.07) { sx = 1.32; sy = 0.7; } else { const u = (hT - 0.07) / 0.33; sx = 1 - 0.12 * Math.cos(u * 10) * (1 - u); sy = 1 + 0.14 * Math.cos(u * 10) * (1 - u); } ouch = hT < 0.3 ? 1 : 0; }
  const form = Math.max(0, Math.min(KIT_LAST, o.form != null ? o.form : kitFormNow())), BE = form ? KIT_BEAST[form] : null;
  const oo = { form, t, run: still ? 0 : o.run || 0, ph: o.walk || 0, sx, sy, cast: 0, f: still ? 0.5 : 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 5.3), still, ouch, happy: o.happy, wide: !!o.perk, perk: o.perk ? 1 : 0 };
  // draw off to one side, wash with the lantern's light, then lay it in place
  const m = c.getTransform(), k = Math.min(6, Math.max(0.5, Math.hypot(m.a, m.b))), X0 = BE ? BE.box[0] : 58, Y0 = BE ? BE.box[1] : 50, WW = X0 * 2, HH = Y0 + (BE ? BE.box[2] : 32);   // the evolved forms are far bigger animals
  if (!IK_CV) IK_CV = document.createElement('canvas');
  const nw = Math.ceil(WW * k), nh = Math.ceil(HH * k); if (IK_CV.width !== nw || IK_CV.height !== nh) { IK_CV.width = nw; IK_CV.height = nh; }
  const g = IK_CV.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, nw, nh); g.setTransform(k, 0, 0, k, X0 * k, Y0 * k);
  g.save(); g.translate(0, 21); g.scale(0.78, 0.78); if (BE) { if (view === 'side') ikBeastSide(g, oo.t, oo); else ikBeastFB(g, oo, view === 'up'); } else if (view === 'side') ikKitSide(g, oo.t, oo); else ikKitFB(g, oo, view === 'up'); g.restore();
  g.globalCompositeOperation = 'source-atop';
  if (hT != null && hT >= 0 && hT < 0.08) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-X0, -Y0, WW, HH); }
  else { g.fillStyle = BE && BE.wash ? 'rgba(64,60,150,.07)' : 'rgba(64,34,128,.17)'; g.fillRect(-X0, -Y0, WW, HH);   // a form of pale light keeps its white
    // the wash comes from the lantern: at Kit's side on its stick, or hanging from a beast's jaws
    const BL = BE ? ikBeastLight(BE, view) : null, lx = BL ? BL[0] : view === 'side' ? 21 : view === 'up' ? 14 : -14, ly = BL ? BL[1] : 6, wr = BE ? 62 + BE.L * 1.4 : 62, wa = BE ? (view === 'side' ? 1 : view === 'up' ? 0.3 : 0.55) : 1, w = g.createRadialGradient(lx, ly, 2, lx, ly, wr); const wc = BE && BE.wash; w.addColorStop(0, `rgba(${wc || '255,214,130'},${0.46 * wa})`); w.addColorStop(0.55, `rgba(${wc || '255,190,110'},${0.15 * wa})`); w.addColorStop(1, `rgba(${wc || '255,190,110'},0)`); g.fillStyle = w; g.fillRect(-X0, -Y0, WW, HH); }
  g.globalCompositeOperation = 'source-over';
  c.drawImage(IK_CV, -X0, -Y0, WW, HH);
}
CRIT_RIG.kit = (c, o, v) => inkKit(c, o, v);
// the space a form's standing picture takes, in inkKit's units (measured once): used to fit portraits
const KIT_BOX = {};
function kitBoxOf(form) { return form > 0 && KIT_BEAST[form] ? KIT_BEAST[form].box : [58, 50, 32]; }   // [half width, height above the feet line, depth below it] of a form's drawing box
function kitFormBox(form) {
  if (KIT_BOX[form]) return KIT_BOX[form];
  const [X0, Y0, Z0] = kitBoxOf(form); let box = [-40, -46, 36, 30];
  try { const K = 1.5, cv = document.createElement('canvas'); cv.width = Math.ceil(X0 * 2 * K); cv.height = Math.ceil((Y0 + Z0 + 4) * K); const c = cv.getContext('2d', { willReadFrequently: true }); c.setTransform(K, 0, 0, K, X0 * K, Y0 * K); inkKit(c, { still: true, form }, 'side');
    const d = c.getImageData(0, 0, cv.width, cv.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 90) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 > x0) box = [x0 / K - X0, y0 / K - Y0, x1 / K - X0, y1 / K - Y0]; } catch (e) { /* keep the default */ }
  return (KIT_BOX[form] = box);
}
CRITTER_DRAW.kit = (c) => inkKit(c, { still: true, form: 0 }, 'side');   // the sprite is always the first form; evolved forms are drawn live
