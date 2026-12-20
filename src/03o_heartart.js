// ---------- the Heart Tree: a great willow in a steady breeze, code-drawn, in three stages. Base at (0,0).
// The sprite holds what stands still (ground, roots, the twisting trunk with its glowing hollow, branches, the crown's dome,
// the fronds at the back, lanterns). drawHeartLive draws what moves, every frame: the front curtain of fronds swaying,
// light pulsing up the grooves of the bark, lantern flicker, and little lights rising from the ground round the roots.
// Stage 0 is young and thin but alive; stage 1 is full; stage 2 is grand, with pale blossom along its fronds.
const HEART_ART = [
  { tw: 46, th: 118, R: 54, rx: 78, ry: 46, fr: 26, drop: 84, bark: ['#33291f', '#5e4a3a', '#8a735c'], leaf: [['#1f3a2a', '#33583a', '#4f7a4a', '#8fb070'], ['#274632', '#3f6a44', '#5a8a54', '#9cbc7c']], frc: ['#3f6a44', '#3f6a44', '#4c7a4c', '#6a9860'], frb: ['#294a33', '#294a33', '#2e5136', '#33583a'], glow: '150,230,190', hy: -60, hs: 7, lan: [], fl: ['#e8f4d8', '#cfe6a8'], grass: ['#33583a', '#4f7a4a'], lights: 7 },
  { tw: 52, th: 128, R: 62, rx: 104, ry: 60, fr: 54, drop: 132, bark: ['#3f2a1c', '#74523a', '#aa8460'], leaf: [['#143d28', '#1f5a3a', '#2f8a4e', '#8fd07a'], ['#1a4a30', '#27703f', '#4fae62', '#a8e090']], frc: ['#2f8a4e', '#2f8a4e', '#3f9c58', '#5fb86e'], frb: ['#1a4a30', '#1a4a30', '#1d5235', '#1f5a3a'], glow: '255,214,130', hy: -62, hs: 8.5, lan: [[-44, -138], [48, -142]], fl: ['#fff0f7', '#ffe9a8', '#ffd3e6'], grass: ['#2f7a3e', '#58b055'], lights: 11 },
  { tw: 60, th: 134, R: 72, rx: 132, ry: 74, fr: 84, drop: 176, bark: ['#3f2a1c', '#74523a', '#aa8460'], leaf: [['#164632', '#236a4a', '#3a9a66', '#9fe0a8'], ['#1c523a', '#2c7f55', '#62c086', '#b6ecb0']], frc: ['#3a9a66', '#3a9a66', '#4cac74', '#72c890'], frb: ['#164632', '#164632', '#1c563c', '#236a4a'], glow: '255,224,150', hy: -64, hs: 10, lan: [[-58, -140], [62, -146], [-22, -154], [28, -158]], fl: ['#fff0f7', '#ffe9a8', '#ffd3e6', '#d9c6ff'], grass: ['#2f7a3e', '#58b055'], bloom: true, lights: 15 },
];
const HEART_FR = {}, HEART_BO = {};
const HEART_WIND = -1;   // the breeze blows toward the left
function heartBoughs(st) {   // arching boughs from the top of the trunk: more and longer ones downwind
  if (HEART_BO[st]) return HEART_BO[st];
  const A = HEART_ART[st], R = mkRng(60 + st), n = [5, 8, 11][st], top = -A.th, out = [];
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), xe = (-1.22 + f * 1.85 + (R() - 0.5) * 0.08) * A.rx, far = Math.min(1.2, Math.abs(xe) / A.rx), up = i % 2 ? 1 : 0.8;
    out.push({ sx: xe < 0 ? -3 : 3, sy: top + 6, cx: xe * 0.5 + HEART_WIND * A.rx * 0.08, cy: top - A.ry * (2.9 - 0.7 * far) * up, ex: xe, ey: top - A.ry * (1.35 - 1.05 * far) * up, w: (st ? 12 : 9) * (1 - 0.3 * far) });
  }
  return (HEART_BO[st] = out);
}
function boughAt(b, u) { const v = 1 - u; return [v * v * b.sx + 2 * u * v * b.cx + u * u * b.ex, v * v * b.sy + 2 * u * v * b.cy + u * u * b.ey]; }
function heartFronds(st, back) {   // where each frond hangs from, how long it is, and its place in the sway
  const key = st + (back ? 'b' : 'f'); if (HEART_FR[key]) return HEART_FR[key];
  const A = HEART_ART[st], R = mkRng(90 + st * 7 + (back ? 3 : 0)), B = heartBoughs(st), n = Math.round(A.fr * (back ? 0.75 : 1)), out = [];
  for (let i = 0; i < n; i++) {
    const b = B[i % B.length], u = 0.3 + 0.7 * Math.sqrt(R()), q = boughAt(b, u);
    let len = A.drop * (0.5 + 0.5 * u) * (0.75 + R() * 0.5);
    if (q[0] > -A.tw * 0.5 && q[0] < A.rx * 0.34) len *= 0.42;   // short over the trunk (and just upwind of it), so its light shows
    out.push([q[0], q[1] + 1, Math.max(10, Math.min(len, -10 - q[1])), R() * TAU]);
  }
  out.sort((a, b) => a[1] - b[1]);
  return (HEART_FR[key] = out);
}
function heartFrondsDraw(c, st, back, t) {
  const A = HEART_ART[st], F = heartFronds(st, back), P = back ? A.frb : A.frc, L = [[], [], []], B = [], tips = [];
  c.strokeStyle = P[0]; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < F.length; i++) {
    const x0 = F[i][0], y0 = F[i][1], len = F[i][2], ph = F[i][3], n = Math.max(3, Math.round(len / 9)), gust = 0.5 + 0.5 * Math.sin(t * 0.55 + x0 * 0.011) * (0.6 + 0.4 * Math.sin(t * 0.21 + 1.3)), lean = HEART_WIND * len * (0.2 + 0.18 * gust), amp = 1.5 + len * 0.025;   // every strand streams downwind; gusts roll across the tree
    c.moveTo(x0, y0); let x = x0, y = y0;
    for (let k = 1; k <= n; k++) { const u = k / n; const w = Math.pow(u, 1.6); x = x0 + lean * w + Math.sin(t * 2.1 + ph + u * 3.2) * amp * u; y = y0 + len * (u - 0.1 * w * (0.4 + gust)); c.lineTo(x, y); const s = k % 2 ? 1 : -1; L[(i + k) % 3].push(x, y, s); if (A.bloom && !back && (i * 7 + k) % 13 === 0) B.push(x + s * 2.4, y + 1.5); }
    if (A.bloom && !back && i % 5 === 2) tips.push(x, y + 2, ph);
  }
  c.strokeStyle = '#2a1630'; c.lineWidth = 4; c.stroke(); c.strokeStyle = P[0]; c.lineWidth = 1.8; c.stroke();   // ink first, then the strand
  for (let j = 0; j < 3; j++) { const q = L[j]; c.fillStyle = P[j + 1]; c.beginPath(); for (let m = 0; m < q.length; m += 3) { const x = q[m], y = q[m + 1], s = q[m + 2]; c.moveTo(x, y); c.lineTo(x + s * 2.6 - 1.2, y + 1.2); c.lineTo(x + s * 4.2 - 4.4, y + 8.4); c.lineTo(x + s * 1.2 - 1.6, y + 4.8); } c.fill(); }
  if (B.length) { c.fillStyle = '#ffdcea'; c.beginPath(); for (let m = 0; m < B.length; m += 2) { c.moveTo(B[m] + 2, B[m + 1]); c.arc(B[m], B[m + 1], 2, 0, TAU); } c.fill(); }
  for (let m = 0; m < tips.length; m += 3) { const a = 0.35 + 0.35 * Math.sin(t * 1.3 + tips[m + 2]); c.fillStyle = `rgba(255,236,170,${a * 0.35})`; circ(c, tips[m], tips[m + 1], 4.5); c.fill(); c.fillStyle = `rgba(255,248,214,${a})`; circ(c, tips[m], tips[m + 1], 1.5); c.fill(); }   // a few softly lit tips
}
function heartGrooves(c, A, i) { const y = -A.th * (0.05 + i * 0.14); c.beginPath(); c.moveTo(-A.tw * (0.36 - i * 0.02), y); c.quadraticCurveTo(-A.tw * 0.02, y - A.th * 0.04, A.tw * (0.27 - i * 0.02), y - A.th * 0.16); }
function heartTreeArt(c, st) {
  const A = HEART_ART[st], R = mkRng(40 + st), { tw, th, bark } = A, top = -th;
  c.lineCap = 'round'; c.lineJoin = 'round';
  // ---- ground: grass tufts and stones behind the roots
  const tuft = (x, y, s, col) => { c.fillStyle = col; for (const d of [-1, 0, 1]) tri(c, x + d * s * 0.5 - s * 0.25, y, x + d * s * 0.9, y - s * (1.5 - Math.abs(d) * 0.4), x + d * s * 0.5 + s * 0.25, y); c.fill(); };
  const stone = (x, y, r) => { c.fillStyle = '#5c5a6a'; ell(c, x, y, r, r * 0.62); c.fill(); c.fillStyle = '#8a8898'; ell(c, x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.3); c.fill(); c.fillStyle = 'rgba(88,176,85,.55)'; ell(c, x + r * 0.1, y - r * 0.46, r * 0.5, r * 0.16); c.fill(); };
  for (let i = 0; i < 16 + st * 6; i++) tuft((R() - 0.5) * A.R * 2.3, 3 - R() * 9, 4 + R() * 2.5, A.grass[i % 2]);
  stone(-A.R * 0.62, 1, 9); stone(A.R * 0.5, 2, 11); if (st === 2) stone(A.R * 0.9, -1, 7);
  // ---- roots and the twisting trunk
  for (const [dx, ey] of [[-1.12, -2], [-0.7, 6], [0.74, 6], [1.14, -1], [-0.3, 9], [0.34, 9]]) limb(c, dx * tw * 0.26, -th * 0.2, dx * A.R * 0.6, -16 + Math.abs(dx) * 4, dx * A.R, ey, tw * 0.42, 3.5, dx > 0.3 ? bark[0] : bark[1]);
  limb(c, tw * 0.22, 0, tw * 0.56, -th * 0.45, -tw * 0.02, -th, tw * 0.6, tw * 0.36, bark[0]);
  limb(c, -tw * 0.18, 0, -tw * 0.56, -th * 0.5, tw * 0.05, -th, tw * 0.62, tw * 0.38, bark[1]);
  c.fillStyle = bark[1]; ell(c, 0, -5, tw * 0.56, 9); c.fill();
  c.strokeStyle = bark[0]; c.lineWidth = 1.7; for (let i = 0; i < 7; i++) { heartGrooves(c, A, i); c.stroke(); }
  c.strokeStyle = bark[2]; c.lineWidth = 2.2; c.globalAlpha = 0.5;
  for (let i = 0; i < 5; i++) { const y = -th * (0.1 + i * 0.17); c.beginPath(); c.moveTo(-tw * 0.34, y); c.quadraticCurveTo(-tw * 0.36, y - th * 0.06, -tw * 0.2, y - th * 0.12); c.stroke(); }
  c.globalAlpha = 1;
  c.fillStyle = bark[0]; ell(c, tw * 0.2, -th * 0.78, 3, 4.4); c.fill(); ell(c, -tw * 0.22, -th * 0.2, 2.4, 3.4); c.fill();   // knots
  for (const [x, y, r] of [[-tw * 0.3, -th * 0.34, 5], [tw * 0.26, -th * 0.6, 4], [-tw * 0.14, -6, 6]]) { c.fillStyle = 'rgba(88,176,85,.5)'; ell(c, x, y, r, r * 0.5, 0.5); c.fill(); }   // moss
  // ---- the hollow: a natural gap between the two strands of the trunk, with a light deep inside it
  c.fillStyle = bark[0]; ell(c, 0, A.hy, A.hs * 0.95, A.hs * 1.7, 0.12); c.fill();
  const hg = c.createRadialGradient(0, A.hy + A.hs * 0.4, 0, 0, A.hy, A.hs * 1.5); hg.addColorStop(0, `rgba(${A.glow},.85)`); hg.addColorStop(1, `rgba(${A.glow},0)`); c.fillStyle = hg; ell(c, 0, A.hy, A.hs * 0.7, A.hs * 1.4, 0.12); c.fill();
  // ---- boughs arching out from the top of the trunk; the fronds hang from them
  const B = heartBoughs(st);
  B.forEach((b, i) => limb(c, b.sx, b.sy, b.cx, b.cy, b.ex, b.ey, b.w, 1.6, i % 2 ? bark[0] : bark[1]));
  limb(c, 0, top + 10, -2, top - 4, 0, top - 14, tw * 0.5, tw * 0.3, bark[1]);   // the fork
  heartFrondsDraw(c, st, true, 0);   // the far side of the curtain, darker and still
  // sprays of narrow leaves along each bough, swept downwind, so the top of the tree is leaf and not bare wood
  B.forEach((b, i) => { for (let k = 0; k < (st ? 15 : 9); k++) { const u = 0.16 + 0.84 * (k + R() * 0.8) / (st ? 15 : 9), q = boughAt(b, u), P = A.leaf[(i + k) % 2]; for (let m = 0; m < 3; m++) { c.fillStyle = P[1 + ((k + m) % 3)]; leafShape(c, q[0] + HEART_WIND * (3 + m * 2.5), q[1] - 2 - m * 1.6 + (m === 2 ? 4 : 0), 8 + R() * 3, 2.1, Math.PI + 0.25 + (m - 1) * 0.5 + (R() - 0.5) * 0.3); } if (A.bloom && k % 4 === 1) flower(c, q[0] + HEART_WIND * 4, q[1] - 3, 2 + R() * 0.8, '#fff0f7', '#ffe28a'); } });
  // hanging lanterns
  for (const [x, y] of A.lan) { c.strokeStyle = '#3a2a1a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x, y + 2); c.stroke(); c.save(); c.translate(x, y); c.scale(1.45, 1.45); foxLantern(c, 0, 0, 0, 1); c.restore(); }
  // ---- flowers and small plants at its foot, in front of the roots
  for (let i = 0; i < 7 + st * 5; i++) { const x = (R() - 0.5) * A.R * 2.6, y = 9 - R() * 16; if (Math.abs(x) < tw * 0.34 && y < 4) continue; tuft(x, y + 1, 3.5, A.grass[1]); flower(c, x, y - 4, 2.2 + R(), A.fl[i % A.fl.length], i % 3 ? '#ffd76a' : '#fff'); }
}
// what moves on the Heart Tree, drawn over the sprite each frame
function drawHeartLive(c, st, t) {
  const A = HEART_ART[st], pu = 0.5 + 0.5 * Math.sin(t * 1.6);
  // light pulsing up the grooves of the bark, like a slow heartbeat, and the hollow breathing with it
  c.lineCap = 'round'; c.lineWidth = 1.7;
  for (let i = 0; i < 7; i++) { const a = Math.max(0, Math.sin(t * 1.6 - i * 0.75)); if (a < 0.03) continue; c.strokeStyle = `rgba(${A.glow},${0.12 + 0.55 * a})`; heartGrooves(c, A, i); c.stroke(); }
  const g = c.createRadialGradient(0, A.hy, 0, 0, A.hy, A.hs * (3 + pu * 1.4)); g.addColorStop(0, `rgba(${A.glow},${0.2 + 0.25 * pu})`); g.addColorStop(1, `rgba(${A.glow},0)`); c.fillStyle = g; circ(c, 0, A.hy, A.hs * (3 + pu * 1.4)); c.fill();
  A.lan.forEach(([x, y], i) => { const f = 0.5 + 0.5 * Math.sin(t * 13 + i * 2.1) * Math.sin(t * 7.3 + i), r = 20 + f * 5, lg = c.createRadialGradient(x, y + 13, 0, x, y + 13, r); lg.addColorStop(0, `rgba(255,214,110,${0.2 + 0.16 * f})`); lg.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = lg; circ(c, x, y + 13, r); c.fill(); });
  heartFrondsDraw(c, st, false, t);   // the near side of the curtain, swaying
  // little lights that well up from the ground round the roots, drift up through the fronds and fade
  for (let i = 0; i < A.lights; i++) {
    const ph = (t * (0.07 + (i % 3) * 0.012) + i * 0.377) % 1, a = Math.sin(ph * Math.PI), side = Math.sin(i * 5.1), x = side * A.R * 1.15 + Math.sin(t * 0.8 + i * 2) * 9 * ph, y = 3 - ph * (70 + (i % 4) * 34), tw = 0.75 + 0.25 * Math.sin(t * 5 + i * 3);
    c.fillStyle = `rgba(232,255,154,${a * 0.22 * tw})`; circ(c, x, y, 3.6); c.fill(); c.fillStyle = `rgba(250,255,214,${a * 0.9 * tw})`; circ(c, x, y, 1.4); c.fill();
  }
}
