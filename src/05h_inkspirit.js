// ---------- the Spirit Realm in the ink style (Dec 12, 2026) ----------
// Ben: "Let's do an update to the spirit realm similar to how we did the sanctuary, make it look really nice."
// The realm keeps its plan and its walls (04o_spirit.js: the island's edge, the ring pond, the bridge, the dais, the
// torii path, Hoshiko at the heart). What changes is everything you see: a floating island with a cliff under it and
// cloud round it, flat moonlit ground with flagstone ways, a shrine garden laid out in the sectors between them, and
// every prop redrawn with the dark-plum line. Hoshiko's painted render is unchanged.
const SPK = { bg: null, sky: null, lay: null, fox: null };
const SP_STREAM = [1.08, Math.PI - 1.08];   // the two streams that run from the pond to the island's edge (angles)
const SP_LILY = { x: -174, y: 327, rx: 54, ry: 36 };   // the west stream widens into a lily pond
const SP_ZEN = { x: 226, y: -322, rx: 92, ry: 56 };
function spRim(a) { return 606 + 8 * Math.sin(5 * a + 0.7) + 5 * Math.sin(11 * a + 2); }   // the island's edge (the wall is a plain circle at 590)
function spSmooth(c, pts) { const n = pts.length; c.beginPath(); c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); }
function spBlobPts(x, y, rx, ry, rng, n) { const pts = []; n = n || 12; for (let i = 0; i < n; i++) { const a = i * TAU / n, k = 0.82 + rng() * 0.34; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return pts; }
function spRing(f, n) { const pts = []; for (let i = 0; i < n; i++) { const a = i * TAU / n; pts.push([Math.cos(a) * f(a), Math.sin(a) * f(a)]); } return pts; }
function spMass(c, blobs, fill, lw) {   // several ellipses as one shape with one outline: ink round all of them first, then the fills
  c.strokeStyle = IK_INK; c.lineWidth = lw * 2; for (const b of blobs) { c.beginPath(); c.ellipse(b[0], b[1], b[2], b[3], 0, 0, TAU); c.stroke(); }
  c.fillStyle = fill; for (const b of blobs) { c.beginPath(); c.ellipse(b[0], b[1], b[2], b[3], 0, 0, TAU); c.fill(); }
}
function spStreamPts(a0) { const pts = []; for (let r = SPIRIT.POND1 - 2; r < 640; r += 26) { const a = a0 + 0.05 * Math.sin(r * 0.021) * (a0 > 1.6 ? -1 : 1); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return pts; }
function spDistSeg(x, y, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); }
function spDistLine(x, y, pts) { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, spDistSeg(x, y, pts[i], pts[i + 1])); return d; }
// the flagstone ways
function spTracks() {
  const ring = []; for (let i = 0; i <= 44; i++) { const a = Math.PI / 2 + 0.16 + i * (TAU - 0.32) / 44; ring.push([Math.cos(a) * 206, Math.sin(a) * 206]); }
  return [
    { pts: [[0, 598], [0, 548], [0, 426], [0, 304], [0, 184]], w: 2 },
    { pts: ring, w: 1 },
    { pts: [[0, -208], [0, -262], [0, -324]], w: 2 },
    { pts: [[-208, 0], [-262, -10], [-306, -26]], w: 1 },
    { pts: [[208, 0], [268, -6], [330, -10], [388, -10]], w: 1 },
    { pts: [[148, 146], [214, 190], [270, 222]], w: 1 },
    { pts: [[-148, 146], [-170, 214], [-176, 276]], w: 1 },
    { pts: [[-148, -146], [-176, -236], [-196, -292]], w: 1 },
    { pts: [[148, -146], [174, -212], [190, -254]], w: 1 },
  ];
}

// ================= the ground: painted once =================
function spGround() {
  if (SPK.bg) return SPK.bg;
  const R = SPIRIT.R, res = 0.85, M = 30, MB = 150, W = (R + M) * 2, H = R * 2 + M + MB, cv = mkCanvas(W * res, H * res), c = cv.getContext('2d'), rng = mkRng(9090), rr2 = (a, b) => a + rng() * (b - a);
  c.scale(res, res); c.translate(R + M, R + M); c.lineJoin = 'round'; c.lineCap = 'round';
  const P0 = SPIRIT.POND0, P1 = SPIRIT.POND1, D = SPIRIT.DAIS, tracks = spTracks(), streams = SP_STREAM.map(spStreamPts);
  const rimPath = (dy) => { c.beginPath(); for (let i = 0; i <= 160; i++) { const a = i * TAU / 160, r = spRim(a); i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r + dy) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r + dy); } c.closePath(); };
  // ---- the cliff under the island: only its near face shows
  const cliff = () => { c.beginPath(); const n = 96; for (let i = 0; i <= n; i++) { const a = -0.14 + i * (Math.PI + 0.28) / n, r = spRim(a); i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = n; i >= 0; i--) { const a = -0.14 + i * (Math.PI + 0.28) / n, r = spRim(a), dep = (58 + 20 * Math.sin(9 * a + 1) + (i % 3 === 0 ? 22 : 0) + (i % 7 === 0 ? 16 : 0)) * Math.pow(Math.max(0, Math.sin(a)), 0.55); c.lineTo(Math.cos(a) * (r - dep * 0.1), Math.sin(a) * r + dep); } c.closePath(); };
  cliff(); c.fillStyle = '#43366f'; c.fill();
  c.save(); cliff(); c.clip(); rimPath(30); c.fillStyle = '#6858a2'; c.fill(); rimPath(12); c.fillStyle = '#8676bc'; c.fill();
  c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 1.4; for (let i = 0; i < 70; i++) { const a = 0.05 + i * (Math.PI - 0.1) / 70 + rr2(-0.01, 0.01), r = spRim(a), x = Math.cos(a) * r * 0.99, y = Math.sin(a) * r + rr2(8, 30); c.beginPath(); c.moveTo(x, y); c.lineTo(x + rr2(-3, 3), y + rr2(10, 30)); c.stroke(); }
  c.restore();
  cliff(); c.strokeStyle = IK_INK; c.lineWidth = 2.6; c.stroke();
  for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.3 + rr2(-0.06, 0.06), r = spRim(a), x = Math.cos(a) * r * 0.98, y = Math.sin(a) * r + rr2(16, 36); if (i % 3 === 1) { ikGlow(c, x, y - 8, 26, '160,230,255', 0.5); wkGem(c, x, y, 16, 3.6, { a: '#bff2ff', c: '#6ac4ee' }, rr2(2.6, 3.6), 1.2); wkGem(c, x + 7, y - 2, 10, 2.6, { a: '#e8d6ff', c: '#a888ee' }, rr2(2.4, 3.2), 1.1); } else ikLimb(c, '#5aa888', [[x, y - 14], [x + rr2(-5, 5), y + rr2(14, 30)], [x + rr2(-8, 8), y + rr2(34, 56)]], 2); }
  // ---- the island: three flat grounds, each inside the last
  rimPath(0); c.fillStyle = '#a7b2e6'; c.fill();
  c.save(); rimPath(0); c.clip();
  for (let i = 0; i < 16; i++) { const a = rng() * TAU, r = rr2(548, 600); spSmooth(c, spBlobPts(Math.cos(a) * r, Math.sin(a) * r, rr2(30, 60), rr2(18, 32), rng)); c.fillStyle = i % 2 ? '#bcc2f0' : '#98a2dc'; c.fill(); }
  spSmooth(c, spRing((a) => 544 + 16 * Math.sin(6 * a) + 10 * Math.sin(13 * a + 1), 48)); c.fillStyle = '#9ed6c4'; c.fill();
  for (let i = 0; i < 34; i++) { const a = rng() * TAU, r = rr2(250, 505); spSmooth(c, spBlobPts(Math.cos(a) * r, Math.sin(a) * r, rr2(28, 70), rr2(16, 38), rng)); c.fillStyle = ['#b4e6d2', '#8ecbc6', '#aadfcc'][i % 3]; c.fill(); }
  spSmooth(c, spRing((a) => 300 + 14 * Math.sin(5 * a + 2) + 8 * Math.sin(9 * a), 40)); c.fillStyle = '#c8eed6'; c.fill();
  for (let i = 0; i < 8; i++) { const a = rng() * TAU, r = rr2(190, 270); spSmooth(c, spBlobPts(Math.cos(a) * r, Math.sin(a) * r, rr2(22, 44), rr2(12, 24), rng)); c.fillStyle = '#dcf6e2'; c.fill(); }
  c.restore();
  // ---- the streams and the lily pond
  const L = SP_LILY, lily = spBlobPts(L.x, L.y, L.rx, L.ry, mkRng(5), 12);
  for (const [w, col] of [[20, IK_INK], [15.5, '#6cc4e8']]) { c.strokeStyle = col; c.lineWidth = w; for (const s of streams) { c.beginPath(); s.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } if (w === 20) { spSmooth(c, lily); c.strokeStyle = IK_INK; c.lineWidth = 5; c.stroke(); } }
  spSmooth(c, lily); c.fillStyle = '#6cc4e8'; c.fill();
  c.strokeStyle = 'rgba(210,244,255,.8)'; c.lineWidth = 2.2; c.setLineDash([10, 16]); for (const s of streams) { c.beginPath(); s.forEach((p, i) => i ? c.lineTo(p[0] + 2, p[1] - 2) : c.moveTo(p[0] + 2, p[1] - 2)); c.stroke(); } c.setLineDash([]);
  c.save(); spSmooth(c, lily); c.clip(); c.fillStyle = '#4fa4d8'; c.beginPath(); c.ellipse(L.x + 8, L.y + 12, L.rx, L.ry * 0.8, 0, 0, TAU); c.fill(); c.fillStyle = '#6cc4e8'; c.beginPath(); c.ellipse(L.x - 4, L.y - 4, L.rx * 0.9, L.ry * 0.74, 0, 0, TAU); c.fill(); c.restore();
  const pad = (x, y, a, fl) => { ikInk(c, '#5fae8a', (c) => { c.moveTo(x, y); c.arc(x, y, 7.4, a + 0.35, a + TAU - 0.35); c.closePath(); }, 1.3); ikFlat(c, '#84cfa6', (c) => c.ellipse(x - 1.4, y - 1.4, 4.2, 3, 0, 0, TAU)); if (fl) { for (let k = 0; k < 6; k++) { const q = k * TAU / 6; ikInk(c, k % 2 ? '#ffd0e6' : '#ffb0d4', (c) => c.ellipse(x + Math.cos(q) * 3, y - 1.5 + Math.sin(q) * 2.2, 3, 1.8, q, 0, TAU), 0.9); } ikFlat(c, '#ffe9a8', (c) => c.arc(x, y - 1.5, 1.7, 0, TAU)); } };
  for (const [dx, dy, fl] of [[-22, -8, 1], [10, 6, 0], [26, -10, 1], [-6, 14, 0], [-34, 10, 0]]) pad(L.x + dx, L.y + dy, rng() * TAU, fl);
  // ---- worn ground under the ways, then the stones
  c.strokeStyle = 'rgba(232,222,200,.6)'; for (const tr of tracks) { c.lineWidth = tr.w > 1 ? 44 : 26; c.beginPath(); tr.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  // a stone slab where the ring way crosses each stream
  for (const a of SP_STREAM) { c.save(); c.translate(Math.cos(a) * 206, Math.sin(a) * 206); c.rotate(a); ikInk(c, '#d8d3ea', (c) => c.roundRect(-13, -19, 26, 38, 5), 1.8); ikHatch(c, [[-9, -7, 9, -7], [-9, 6, 9, 6]]); c.restore(); }
  // the paved court before the shrine, the tea mat, the moon deck, the raked garden
  ikInk(c, '#d4cee6', (c) => c.roundRect(-52, -374, 104, 46, 8), 1.8); c.strokeStyle = 'rgba(42,22,48,.28)'; c.lineWidth = 1; c.beginPath(); for (let x = -26; x <= 26; x += 26) { c.moveTo(x, -372); c.lineTo(x, -330); } c.moveTo(-50, -351); c.lineTo(50, -351); c.stroke();
  ikInk(c, '#e9d2b8', (c) => c.roundRect(262, 214, 84, 50, 6), 1.8); c.strokeStyle = '#d0584a'; c.lineWidth = 3; c.strokeRect(268, 220, 72, 38); c.strokeStyle = 'rgba(42,22,48,.2)'; c.lineWidth = 1; c.beginPath(); for (let x = 276; x < 340; x += 8) { c.moveTo(x, 222); c.lineTo(x, 256); } c.stroke();
  ikBlob(c, 432, -4, 52, 44); ikInk(c, '#cfc8e4', (c) => c.ellipse(432, -10, 50, 43, 0, 0, TAU), 2); ikInk(c, '#f1edf9', (c) => c.ellipse(432, -12, 42, 36, 0, 0, TAU), 1.5); c.strokeStyle = '#e0b860'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(432, -12, 33, 28, 0, 0, TAU); c.stroke();
  const Z = SP_ZEN, zen = spBlobPts(Z.x, Z.y, Z.rx, Z.ry, mkRng(12), 14);
  spSmooth(c, zen); c.fillStyle = '#efe8d8'; c.fill(); c.strokeStyle = IK_INK; c.lineWidth = 2; c.stroke();
  c.save(); spSmooth(c, zen); c.clip(); c.strokeStyle = 'rgba(42,22,48,.22)'; c.lineWidth = 1.1;
  for (let y = Z.y - Z.ry; y < Z.y + Z.ry; y += 6) { c.beginPath(); for (let x = Z.x - Z.rx - 4; x <= Z.x + Z.rx + 4; x += 8) { const yy = y + Math.sin(x * 0.07) * 2.4; x === Z.x - Z.rx - 4 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  for (const [x, y] of [[Z.x - 38, Z.y + 6], [Z.x + 30, Z.y - 14], [Z.x + 8, Z.y + 24]]) { c.fillStyle = '#efe8d8'; c.beginPath(); c.ellipse(x, y, 25, 15, 0, 0, TAU); c.fill(); for (const k of [1, 0.72, 0.46]) { c.beginPath(); c.ellipse(x, y, 25 * k, 15 * k, 0, 0, TAU); c.stroke(); } }
  c.restore();
  for (const tr of tracks) ikFlagstones(c, tr, rng);
  // ---- grass ticks and tiny flowers, kept off the water, the stone and the ways
  const open = (x, y, pad) => { const r = Math.hypot(x, y); if (r > 566 || (r > P0 - 8 && r < P1 + 16) || r < D + 8) return false; if (Math.hypot((x - Z.x) / (Z.rx + 8), (y - Z.y) / (Z.ry + 8)) < 1 || Math.hypot((x - L.x) / (L.rx + 8), (y - L.y) / (L.ry + 8)) < 1 || Math.hypot(x - 432, y + 10) < 56) return false; if (x > 256 && x < 352 && y > 208 && y < 270) return false; if (Math.abs(x) < 58 && y > -380 && y < -322) return false; for (const tr of tracks) if (spDistLine(x, y, tr.pts) < (tr.w > 1 ? 26 : 16) + pad) return false; for (const s of streams) if (spDistLine(x, y, s) < 14 + pad) return false; return true; };
  for (let i = 0; i < 1500; i++) { const a = rng() * TAU, r = Math.sqrt(rng()) * 566, x = Math.cos(a) * r, y = Math.sin(a) * r; if (!open(x, y, 0)) continue; if (rng() < 0.74) ikTuft(c, x, y, 3 + rng() * 3); else ikInk(c, ['#ffffff', '#ffe9a8', '#ffd0e6', '#d8ccff'][i % 4], (c) => c.arc(x, y, 1.5 + rng() * 1.2, 0, TAU), 0.9); }
  // ---- the ring pond: still water inside a rim of set stones, lotus on it
  c.beginPath(); c.arc(0, 0, P1, 0, TAU); c.arc(0, 0, P0, 0, TAU, true); c.fillStyle = '#6cc4e8'; c.fill('evenodd');
  c.strokeStyle = '#4fa4d8'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, P1 - 10, 0, TAU); c.stroke();
  c.strokeStyle = '#a4e2f4'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, P0 + 9, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4; for (let i = 0; i < 20; i++) { const a = rng() * TAU, r = P0 + 16 + rng() * 30; c.beginPath(); c.arc(0, 0, r, a, a + 0.1 + rng() * 0.14); c.stroke(); }
  c.strokeStyle = IK_INK; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, P1, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, P0, 0, TAU); c.stroke();
  for (let i = 0; i < 16; i++) { const a = rng() * TAU, r = P0 + 15 + rng() * 32, x = Math.cos(a) * r, y = Math.sin(a) * r; if (y > 0 && Math.abs(x) < SPIRIT.BRIDGE + 14) continue; pad(x, y, a, i % 2 === 0); }
  for (let i = 0; i < 58; i++) { const a = i * TAU / 58 + 0.03, x = Math.cos(a) * (P1 + 5), y = Math.sin(a) * (P1 + 5); if (y > 0 && Math.abs(x) < SPIRIT.BRIDGE + 8) continue; if (SP_STREAM.some((s) => Math.abs(((a - s + Math.PI * 3) % TAU) - Math.PI) < 0.07)) continue; ikInk(c, ['#c9c4dc', '#d8d3ea', '#b8b2d0'][i % 3], (c) => c.ellipse(x, y, 7, 4.8, a + Math.PI / 2, 0, TAU), 1.4); }
  // ---- the bridge: pale planks between vermilion rails
  const B = SPIRIT.BRIDGE - 4, by0 = P0 - 12, by1 = P1 + 12;
  ikBlob(c, 3, (by0 + by1) / 2 + 4, B + 6, (by1 - by0) / 2);
  ikInk(c, '#f0e2cc', (c) => c.rect(-B, by0, B * 2, by1 - by0), 2); ikFlat(c, 'rgba(255,255,255,.4)', (c) => c.rect(-B + 2, (by0 + by1) / 2 - 14, B * 2 - 4, 28));
  c.strokeStyle = 'rgba(42,22,48,.35)'; c.lineWidth = 1; c.beginPath(); for (let y = by0 + 7; y < by1; y += 7) { c.moveTo(-B + 1, y); c.lineTo(B - 1, y); } c.stroke();
  for (const s of [-1, 1]) { ikInk(c, '#e2483a', (c) => c.roundRect(s * B - 3.5, by0 - 3, 7, by1 - by0 + 6, 3), 1.8); ikFlat(c, 'rgba(255,220,190,.5)', (c) => c.rect(s * B - 2.4, by0, 1.6, by1 - by0)); for (const y of [by0 - 2, (by0 + by1) / 2, by1 + 2]) ikInk(c, '#ffd66b', (c) => c.arc(s * B, y, 4.2, 0, TAU), 1.5); }
  // ---- the dais: two steps of pale stone, a nine-pointed star and the phases of the moon set in gold
  ikBlob(c, 0, 7, D + 5, D * 0.94);
  ikInk(c, '#cfc8e4', (c) => c.arc(0, 0, D, 0, TAU), 2.2); ikInk(c, '#f3effb', (c) => c.arc(0, -2, D - 10, 0, TAU), 1.8);
  ikFlat(c, 'rgba(255,255,255,.55)', (c) => { c.arc(0, -2, D - 12, Math.PI * 1.05, Math.PI * 1.7); c.arc(0, 4, D - 12, Math.PI * 1.7, Math.PI * 1.05, true); });
  c.strokeStyle = '#e0b860'; c.lineWidth = 2; c.beginPath(); c.arc(0, -2, D - 18, 0, TAU); c.stroke(); c.lineWidth = 1.3; c.beginPath(); c.arc(0, -2, D - 40, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(224,184,96,.75)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 9; i++) { const a = -Math.PI / 2 + i * TAU * 4 / 9; c.lineTo(Math.cos(a) * (D - 20), -2 + Math.sin(a) * (D - 20)); } c.stroke();
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * TAU / 8, x = Math.cos(a) * (D - 29), y = -2 + Math.sin(a) * (D - 29), lit = 0.5 * (1 + Math.cos(i * TAU / 8)), sd = i < 4 ? -1 : 1;
    ikInk(c, '#fff6e0', (c) => c.arc(x, y, 4.8, 0, TAU), 1); if (lit < 0.99) { c.save(); c.beginPath(); c.arc(x, y, 4.3, 0, TAU); c.clip(); c.fillStyle = '#9a8ac4'; c.beginPath(); c.arc(x + sd * lit * 8.6, y, 4.6, 0, TAU); c.fill(); c.restore(); } }
  // the island's edge, last, so its line sits over everything that runs off it
  rimPath(0); c.strokeStyle = IK_INK; c.lineWidth = 2.6; c.stroke();
  SPK.bg = { cv, ox: R + M, oy: R + M, w: W, h: H };
  return SPK.bg;
}

// ================= props =================
const SP_BLOSSOM = [['#ffd0e6', '#ff9ec8', '#d8689e', '#fff0f8'], ['#e6d6ff', '#c0a0f0', '#8e6cd0', '#f6eeff'], ['#fff6e0', '#ffdc9c', '#e0a850', '#ffffff']];
function spTreeArt(c, v) {   // a spirit tree: a pale twisting trunk, blossom in three tones built as one mass, wishes tied to it
  const P = SP_BLOSSOM[v % 3], R = mkRng(40 + v * 13);
  ikBlob(c, 0, 2, 36, 7);
  ikInk(c, '#d8cfe6', (c) => { c.moveTo(-9, 0); c.quadraticCurveTo(-5, -20, -7, -40); c.quadraticCurveTo(-18, -52, -27, -60); c.lineTo(-22, -64); c.quadraticCurveTo(-10, -56, -2, -50); c.quadraticCurveTo(0, -64, 2, -76); c.lineTo(8, -76); c.quadraticCurveTo(7, -60, 6, -50); c.quadraticCurveTo(16, -58, 24, -66); c.lineTo(28, -61); c.quadraticCurveTo(18, -50, 8, -40); c.quadraticCurveTo(6, -18, 11, 0); c.closePath(); }, 2);
  ikFlat(c, '#b4a8cc', (c) => { c.moveTo(3, 0); c.quadraticCurveTo(1, -20, 3, -42); c.lineTo(8, -40); c.quadraticCurveTo(6, -18, 11, 0); c.closePath(); });
  ikHatch(c, [[-3, -8, -2, -20], [1, -24, 0, -36], [-5, -30, -4, -38]]);
  c.strokeStyle = IK_INK; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-8.4, -27); c.quadraticCurveTo(0, -23, 9, -27); c.stroke(); c.strokeStyle = '#f4e8c8'; c.lineWidth = 2.2; c.stroke();   // a rope round the trunk
  for (const x of [-4, 1.5, 6]) ikInk(c, '#ffffff', (c) => { c.moveTo(x, -25); c.lineTo(x + 2, -21); c.lineTo(x - 1, -19); c.lineTo(x + 1.6, -15); c.lineTo(x - 2, -19); c.lineTo(x + 0.4, -21); c.closePath(); }, 0.9);
  const blobs = []; for (let i = 0; i < 13; i++) { const a = i * 0.483 * TAU + R() * 0.4, r = i < 4 ? 10 + R() * 8 : 26 + R() * 20; blobs.push([Math.cos(a) * r * 1.18, -82 + Math.sin(a) * r * 0.62, 15 + R() * 8, 11 + R() * 6]); }
  spMass(c, blobs, P[2], 2);
  c.fillStyle = P[1]; for (const b of blobs) { c.beginPath(); c.ellipse(b[0] - 2.4, b[1] - 3.4, b[2] * 0.86, b[3] * 0.8, 0, 0, TAU); c.fill(); }
  c.fillStyle = P[0]; for (const b of blobs) { c.beginPath(); c.ellipse(b[0] - 5, b[1] - 6, b[2] * 0.56, b[3] * 0.5, 0, 0, TAU); c.fill(); }
  for (let i = 0; i < 16; i++) { const b = blobs[i % blobs.length], x = b[0] + (R() - 0.5) * b[2] * 1.5, y = b[1] + (R() - 0.5) * b[3] * 1.4; if (i % 3 === 0) wkFlower(c, x, y, 2.3, P[3], '#ffe28a', 0.8); else { c.fillStyle = P[3]; c.beginPath(); c.arc(x, y, 1.3 + R(), 0, TAU); c.fill(); } }
  for (const [x, y, col] of [[-30, -70, '#ffe28a'], [22, -62, '#ffb0c8'], [-12, -58, '#bfe6ff']]) { c.strokeStyle = IK_INK; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 9); c.stroke(); ikInk(c, col, (c) => c.roundRect(x - 2.6, y + 9, 5.2, 8, 1), 1); }
}
function spToriiArt(c, home) {   // a vermilion gate with a rope of paper tags; the one that leads home carries a lantern
  for (const s of [-1, 1]) { ikBlob(c, s * 30, 2, 9, 3); ikInk(c, '#e2483a', (c) => { c.moveTo(s * 30 - 4.4, 0); c.lineTo(s * 30 - 3.2, -80); c.lineTo(s * 30 + 3.2, -80); c.lineTo(s * 30 + 4.4, 0); c.closePath(); }, 2); ikFlat(c, '#b8302e', (c) => c.rect(s * 30 + 0.6, -79, 2.8, 78)); ikFlat(c, 'rgba(255,226,196,.5)', (c) => c.rect(s * 30 - 3, -79, 1.5, 78)); ikInk(c, '#2a1a2e', (c) => c.roundRect(s * 30 - 5.6, -6, 11.2, 6.6, 1.6), 1.6); }
  ikInk(c, '#e2483a', (c) => c.rect(-41, -67, 82, 6), 1.8); ikInk(c, '#c8382e', (c) => c.rect(-4.5, -80, 9, 14), 1.6); ikFlat(c, '#ffd66b', (c) => c.rect(-2.4, -77.5, 4.8, 9));
  ikInk(c, '#e2483a', (c) => { c.moveTo(-50, -80); c.quadraticCurveTo(0, -74, 50, -80); c.lineTo(50, -85.5); c.quadraticCurveTo(0, -79.5, -50, -85.5); c.closePath(); }, 1.8);
  ikInk(c, '#2a1a2e', (c) => { c.moveTo(-55, -87); c.quadraticCurveTo(0, -80, 55, -87); c.lineTo(57, -94); c.quadraticCurveTo(0, -86, -57, -94); c.closePath(); }, 1.8);
  c.strokeStyle = IK_INK; c.lineWidth = 4.2; c.beginPath(); c.moveTo(-27, -57); c.quadraticCurveTo(0, -49, 27, -57); c.stroke(); c.strokeStyle = '#f4e8c8'; c.lineWidth = 2.2; c.stroke();
  for (const x of [-14, 0, 14]) { const y = -53 + Math.abs(x) * -0.13; ikInk(c, '#ffffff', (c) => { c.moveTo(x - 1.6, y); c.lineTo(x + 2.4, y + 4.6); c.lineTo(x - 0.8, y + 6.4); c.lineTo(x + 2.6, y + 11.4); c.lineTo(x - 2.6, y + 6.8); c.lineTo(x + 0.4, y + 5); c.closePath(); }, 0.9); }
  if (home) { c.strokeStyle = IK_INK; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -61); c.lineTo(0, -44); c.stroke(); ikGlow(c, 0, -36, 22, '255,200,140', 0.55); ikInk(c, '#ffe6b0', (c) => c.ellipse(0, -36, 6.4, 8, 0, 0, TAU), 1.5); ikInk(c, '#2a1a2e', (c) => c.rect(-3.4, -45, 6.8, 2.4), 1); ikInk(c, '#2a1a2e', (c) => c.rect(-3.4, -29.4, 6.8, 2.4), 1); c.strokeStyle = 'rgba(226,72,58,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5.6, -38); c.lineTo(5.6, -38); c.moveTo(-5.6, -34); c.lineTo(5.6, -34); c.stroke(); }
}
Object.assign(IK_PROP, {
  sgrass: [44, 44, 1, (c, v) => { const n = 5 + (v % 3); for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; ikLeaf(c, o * 3.2, 0, o * 0.22 + (hash2(i, v, 9) - 0.5) * 0.3, 11 + hash2(i, v, 4) * 11, ['#58b89a', '#74d0b2', '#4aa890'][(i + v) % 3], 1.2); } }],
  sflowers: [40, 40, 1, (c, v) => { const col = [['#ffffff', '#ffe28a'], ['#ffd0e6', '#fff1d6'], ['#d8ccff', '#ffe28a'], ['#bfe6ff', '#ffffff']][v % 4]; for (const [x, hh, s] of [[-7, 10, 2.2], [1, 16, 2.6], [8, 8, 2]]) { c.strokeStyle = IK_INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 0.6, -hh); c.stroke(); c.strokeStyle = '#58b89a'; c.lineWidth = 1.1; c.stroke(); wkFlower(c, x + 0.6, -hh - s * 0.6, s, col[0], col[1], 0.9); } }],
  storo: [48, 84, 0, (c) => { ikBlob(c, 0, 2, 15, 4.4); ikGlow(c, 0, -42, 34, '255,214,130', 0.5);
    ikInk(c, '#b9b4d0', (c) => c.roundRect(-12, -6, 24, 7, 2), 1.7); ikInk(c, '#cfcae0', (c) => { c.moveTo(-4.6, -6); c.lineTo(-3.4, -30); c.lineTo(3.4, -30); c.lineTo(4.6, -6); c.closePath(); }, 1.7); ikFlat(c, '#a8a2c2', (c) => c.rect(1, -29, 2.6, 23));
    ikInk(c, '#b9b4d0', (c) => c.roundRect(-10.5, -34, 21, 5, 1.6), 1.6); ikInk(c, '#dcd7ea', (c) => c.rect(-8, -50, 16, 16), 1.7); ikInk(c, '#fff1c0', (c) => c.roundRect(-4.6, -47.4, 9.2, 10.6, 2), 1.2); ikFlat(c, '#ffd88a', (c) => c.ellipse(0, -41, 2.2, 3.4, 0, 0, TAU));
    ikInk(c, '#a39cc0', (c) => { c.moveTo(-17, -49); c.quadraticCurveTo(-9, -52, 0, -63); c.quadraticCurveTo(9, -52, 17, -49); c.quadraticCurveTo(0, -46, -17, -49); c.closePath(); }, 1.7); ikInk(c, '#cfcae0', (c) => c.arc(0, -65, 2.8, 0, TAU), 1.4);
    ikFlat(c, '#6fbf8e', (c) => c.ellipse(-8, -6.4, 5, 2, 0, 0, TAU)); ikFlat(c, '#6fbf8e', (c) => c.ellipse(-9, -52, 4.6, 1.7, -0.3, 0, TAU)); }],
  slamp: [34, 80, 0, (c, v) => { ikBlob(c, 0, 2, 8, 2.8); ikLimb(c, '#7a5a48', [[0, 0], [0, -58], [9, -62]], 3); ikGlow(c, 10, -46, 24, v ? '255,236,190' : '255,170,140', 0.5); c.strokeStyle = IK_INK; c.lineWidth = 1; c.beginPath(); c.moveTo(10, -61); c.lineTo(10, -55); c.stroke();
    ikInk(c, v ? '#fff1d0' : '#f0705a', (c) => c.ellipse(10, -46, 6.6, 8.6, 0, 0, TAU), 1.5); ikFlat(c, 'rgba(255,255,255,.4)', (c) => c.ellipse(7.6, -48.6, 2, 4.6, 0.2, 0, TAU)); for (const y of [-55.6, -38.4]) ikInk(c, '#2a1a2e', (c) => c.rect(6.6, y, 6.8, 2.2), 1); c.strokeStyle = 'rgba(42,22,48,.3)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(3.6, -48.4); c.lineTo(16.4, -48.4); c.moveTo(3.6, -43.6); c.lineTo(16.4, -43.6); c.stroke(); }],
  sshrine: [108, 118, 0, (c) => { ikBlob(c, 0, 3, 44, 8); ikGlow(c, 0, -40, 44, '255,224,160', 0.4);
    ikInk(c, '#b9b4d0', (c) => c.roundRect(-40, -10, 80, 11, 3), 1.9); ikInk(c, '#d4cfe6', (c) => c.roundRect(-33, -19, 66, 10, 2), 1.8); ikFlat(c, '#6fbf8e', (c) => c.ellipse(-28, -10.6, 8, 2.2, 0, 0, TAU));
    ikInk(c, '#f0e2cc', (c) => c.rect(-22, -58, 44, 39), 1.9); ikFlat(c, '#d8c6ac', (c) => c.rect(12, -57, 9, 37));
    ikInk(c, '#ffe6a8', (c) => c.rect(-9, -50, 18, 31), 1.5); c.strokeStyle = IK_INK; c.lineWidth = 1.1; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, -19); c.moveTo(-9, -35); c.lineTo(9, -35); c.stroke();
    for (const s of [-1, 1]) ikInk(c, '#e2483a', (c) => c.rect(s * 22 - 2.6, -60, 5.2, 41), 1.6);
    ikInk(c, '#3a4a78', (c) => { c.moveTo(-40, -56); c.quadraticCurveTo(-22, -64, 0, -88); c.quadraticCurveTo(22, -64, 40, -56); c.quadraticCurveTo(44, -53, 41, -51); c.quadraticCurveTo(0, -60, -41, -51); c.quadraticCurveTo(-44, -53, -40, -56); c.closePath(); }, 2); ikFlat(c, '#566aa0', (c) => { c.moveTo(-30, -59); c.quadraticCurveTo(-16, -66, -2, -83); c.quadraticCurveTo(-6, -68, -12, -58); c.closePath(); });
    ikInk(c, '#ffd66b', (c) => c.arc(0, -90, 3.2, 0, TAU), 1.4); ikMoon(c, 0, -67.6, 4.4, '#fff6d6', 1.1);
    c.strokeStyle = IK_INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, -52); c.quadraticCurveTo(0, -45, 20, -52); c.stroke(); c.strokeStyle = '#f4e8c8'; c.lineWidth = 2; c.stroke();
    for (const x of [-10, 0, 10]) ikInk(c, '#ffffff', (c) => { c.moveTo(x - 1.4, -48.4); c.lineTo(x + 2, -44.4); c.lineTo(x - 0.8, -43); c.lineTo(x + 2.2, -38.6); c.lineTo(x - 2.4, -42.6); c.lineTo(x + 0.2, -44.2); c.closePath(); }, 0.8); }],
  soffer: [60, 44, 0, (c) => { ikBlob(c, 0, 2, 22, 4.6); for (const x of [-16, 16]) ikInk(c, '#8a5a48', (c) => c.rect(x - 2, -11, 4, 11), 1.5); ikInk(c, '#b0764e', (c) => c.roundRect(-22, -15, 44, 5.4, 1.6), 1.7); ikInk(c, '#d0584a', (c) => { c.moveTo(-9, -15); c.lineTo(9, -15); c.lineTo(7, -8); c.lineTo(-7, -8); c.closePath(); }, 1.2);
    for (const [x, r] of [[0, 5.4], [0, 4.2], [0, 3]]) void r; ikInk(c, '#ffffff', (c) => c.ellipse(0, -18, 6, 3, 0, 0, TAU), 1.3); ikInk(c, '#ffffff', (c) => c.ellipse(0, -21.6, 4.4, 2.6, 0, 0, TAU), 1.3); ikInk(c, '#ffb04a', (c) => c.arc(0, -25.4, 2.4, 0, TAU), 1.2);
    for (const s of [-1, 1]) { ikInk(c, '#fff6e0', (c) => c.rect(s * 14 - 1.4, -23, 2.8, 8), 1.1); ikGlow(c, s * 14, -26, 9, '255,214,130', 0.6); ikInk(c, '#ffd66b', (c) => { c.moveTo(s * 14, -30); c.quadraticCurveTo(s * 14 + 2.4, -26, s * 14, -23.4); c.quadraticCurveTo(s * 14 - 2.4, -26, s * 14, -30); c.closePath(); }, 1); } }],
  sbell: [64, 96, 0, (c) => { ikBlob(c, 0, 2, 22, 4.6); for (const s of [-1, 1]) ikLimb(c, '#8a5a48', [[s * 19, 0], [s * 17, -68]], 3.6); ikInk(c, '#3a4a78', (c) => { c.moveTo(-28, -66); c.quadraticCurveTo(0, -84, 28, -66); c.lineTo(26, -61); c.quadraticCurveTo(0, -74, -26, -61); c.closePath(); }, 1.9); ikLimb(c, '#8a5a48', [[-17, -58], [17, -58]], 2.6);
    c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -57); c.lineTo(0, -50); c.stroke(); ikInk(c, '#e8c060', (c) => { c.moveTo(-9, -32); c.quadraticCurveTo(-9, -49, 0, -50); c.quadraticCurveTo(9, -49, 9, -32); c.quadraticCurveTo(0, -28, -9, -32); c.closePath(); }, 1.7); ikFlat(c, '#fff0b0', (c) => c.ellipse(-3.4, -42, 2, 5, 0.2, 0, TAU)); ikInk(c, '#b08a3a', (c) => c.arc(0, -30, 2.2, 0, TAU), 1.1);
    c.strokeStyle = IK_INK; c.lineWidth = 3.6; c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(3, -16, -1, -6); c.stroke(); c.strokeStyle = '#e2483a'; c.lineWidth = 1.7; c.stroke(); }],
  sfoxstat: [44, 74, 0, (c) => { ikBlob(c, 0, 2, 15, 4.2); ikInk(c, '#b9b4d0', (c) => c.roundRect(-13, -14, 26, 15, 2), 1.8); ikFlat(c, '#a39cc0', (c) => c.rect(5, -13, 7, 13)); ikFlat(c, '#6fbf8e', (c) => c.ellipse(-7, -14, 6, 2, 0, 0, TAU));
    ikInk(c, '#e4e0f0', (c) => { c.moveTo(-9, -14); c.quadraticCurveTo(-16, -22, -12, -34); c.quadraticCurveTo(-8, -26, -5, -20); c.closePath(); }, 1.6);   // the tail curled up behind
    ikInk(c, '#eeeaf6', (c) => { c.moveTo(-6, -14); c.quadraticCurveTo(-8, -30, -1, -40); c.lineTo(5, -40); c.quadraticCurveTo(9, -28, 8, -14); c.closePath(); }, 1.8); ikFlat(c, '#cfc8e0', (c) => { c.moveTo(3, -14); c.quadraticCurveTo(5, -28, 3, -38); c.lineTo(5.4, -39); c.quadraticCurveTo(8.4, -28, 7.4, -14); c.closePath(); });
    ikInk(c, '#eeeaf6', (c) => { c.moveTo(-4, -40); c.lineTo(-4.6, -51); c.lineTo(0, -46); c.lineTo(4.6, -52); c.lineTo(6, -44); c.quadraticCurveTo(13, -41, 14, -37.4); c.quadraticCurveTo(8, -35, 2, -36); c.quadraticCurveTo(-4, -36, -4, -40); c.closePath(); }, 1.7);
    ikInk(c, '#e2483a', (c) => { c.moveTo(-5.6, -36.4); c.quadraticCurveTo(1, -32, 7.6, -36.4); c.lineTo(5, -26); c.quadraticCurveTo(1, -23.6, -3, -26); c.closePath(); }, 1.4); ikInk(c, '#ffd66b', (c) => c.arc(1, -27.4, 1.8, 0, TAU), 1); }],
  sema: [92, 82, 0, (c) => { ikBlob(c, 0, 2, 36, 5.4); for (const s of [-1, 1]) ikLimb(c, '#8a5a48', [[s * 30, 0], [s * 30, -54]], 3.6); ikInk(c, '#3a4a78', (c) => { c.moveTo(-42, -52); c.quadraticCurveTo(0, -70, 42, -52); c.lineTo(40, -46.6); c.quadraticCurveTo(0, -60, -40, -46.6); c.closePath(); }, 1.9);
    for (const y of [-40, -22]) { ikLimb(c, '#8a5a48', [[-30, y], [30, y]], 2.2); for (let i = 0; i < 6; i++) { const x = -24 + i * 9.6, col = ['#f4e2c0', '#ffe6d0', '#f0d8b0'][(i + (y < -30 ? 1 : 0)) % 3]; c.strokeStyle = '#e2483a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 3.4); c.stroke(); ikInk(c, col, (c) => { c.moveTo(x - 3.6, y + 5.4); c.lineTo(x, y + 3); c.lineTo(x + 3.6, y + 5.4); c.lineTo(x + 3.6, y + 12.6); c.lineTo(x - 3.6, y + 12.6); c.closePath(); }, 1); if (i % 2) ikFlat(c, 'rgba(42,22,48,.4)', (c) => c.rect(x - 1.8, y + 7.6, 3.6, 0.9)); else wkStar(c, x, y + 9, 1.9, 0.8, 4, '#ffd66b', 0.5); } } }],
  smoongate: [124, 124, 0, (c) => { ikBlob(c, 0, 3, 50, 8);
    ikInk(c, '#cfcae0', (c) => { c.arc(0, -46, 48, 0, TAU); c.moveTo(34, -46); c.arc(0, -46, 34, 0, TAU, true); }, 2.2); c.save(); c.beginPath(); c.arc(0, -46, 48, 0, TAU); c.arc(0, -46, 34, 0, TAU, true); c.clip('evenodd'); c.fillStyle = '#a8a2c4'; c.beginPath(); c.arc(7, -40, 48, 0, TAU); c.arc(0, -46, 44, 0, TAU, true); c.fill('evenodd'); c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 1.1; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + 0.2; c.beginPath(); c.moveTo(Math.cos(a) * 34, -46 + Math.sin(a) * 34); c.lineTo(Math.cos(a) * 48, -46 + Math.sin(a) * 48); c.stroke(); } c.restore();
    c.strokeStyle = IK_INK; c.lineWidth = 2.2; c.beginPath(); c.arc(0, -46, 34, 0, TAU); c.stroke();
    for (const s of [-1, 1]) { ikInk(c, '#b9b4d0', (c) => c.roundRect(s * 42 - 10, -12, 20, 13, 3), 1.9); ikFlat(c, '#6fbf8e', (c) => c.ellipse(s * 42 - 3, -12, 7, 2.2, 0, 0, TAU)); }
    ikMoon(c, 0, -97.6, 6, '#ffd66b', 1.3); for (const [x, y] of [[-30, -84], [30, -84]]) wkStar(c, x, y, 3.4, 1.3, 4, '#fff6d6', 0.8); }],
  scrystal: [56, 62, 0, (c, v) => { const P = [{ a: '#bff2ff', c: '#6ac4ee' }, { a: '#ffd8f0', c: '#f08ac8' }, { a: '#e8d6ff', c: '#a888ee' }][v % 3], rgb = ['160,230,255', '255,170,220', '200,170,255'][v % 3]; ikBlob(c, 0, 2, 18, 4.4); ikGlow(c, 0, -16, 30, rgb, 0.5);
    wkGem(c, -9, 0, 18, 4, P, -0.36, 1.5); wkGem(c, 9, 0, 15, 3.6, P, 0.4, 1.5); wkGem(c, 0, 0, 29, 5.6, P, 0.04, 1.7); wkGem(c, -3, 1, 9, 3, P, -0.9, 1.2); ikFlat(c, 'rgba(255,255,255,.7)', (c) => { c.moveTo(-2.4, -22); c.lineTo(-1, -24.4); c.lineTo(-1.4, -10); c.closePath(); }); ikInk(c, '#b9b4d0', (c) => c.ellipse(11, -1, 6, 3.4, 0, 0, TAU), 1.3); }],
  scairn: [38, 54, 0, (c, v) => { ikBlob(c, 0, 2, 13, 3.6); let y = 0; for (const [w, h, col] of [[12.5, 5.4, '#b9b4d0'], [9.6, 4.6, '#d4cfe6'], [7, 4, '#c4bed8'], [4.6, 3.4, '#dcd7ea']].slice(0, 3 + (v % 2))) { y -= h; ikInk(c, col, (c) => c.ellipse((y % 3) * 0.6, y, w, h, 0, 0, TAU), 1.5); y -= h * 0.72; } ikLeaf(c, 0.6, y + 1.4, 0.3, 7, '#74d0b2', 1.1); }],
  sstone: [48, 82, 0, (c, v) => { ikBlob(c, 0, 2, 15, 4.4); ikInk(c, '#b9b4d0', (c) => { c.moveTo(-12, 0); c.quadraticCurveTo(-14, -34, -8, -58); c.quadraticCurveTo(0, -66, 8, -58); c.quadraticCurveTo(14, -32, 12, 0); c.closePath(); }, 1.9); ikFlat(c, '#a39cc0', (c) => { c.moveTo(4, 0); c.quadraticCurveTo(6, -32, 3, -60); c.quadraticCurveTo(8, -60, 8, -58); c.quadraticCurveTo(14, -32, 12, 0); c.closePath(); });
    c.strokeStyle = IK_INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-12.6, -24); c.quadraticCurveTo(0, -19, 12.6, -24); c.stroke(); c.strokeStyle = '#f4e8c8'; c.lineWidth = 2; c.stroke(); ikInk(c, '#ffffff', (c) => { c.moveTo(-1.4, -21); c.lineTo(2, -17); c.lineTo(-0.8, -15.6); c.lineTo(2.2, -11); c.lineTo(-2.4, -15.2); c.lineTo(0.2, -16.8); c.closePath(); }, 0.8);
    if (v % 2) ikMoon(c, -1, -42, 5.4, '#ffd66b', 1.2); else wkStar(c, -1, -42, 6, 2.4, 4, '#ffd66b', 1); ikFlat(c, '#6fbf8e', (c) => c.ellipse(-7, -2, 6, 2.2, 0, 0, TAU)); }],
  sbench: [64, 38, 0, (c) => { ikBlob(c, 0, 2, 26, 4.6); for (const x of [-18, 18]) ikInk(c, '#b9b4d0', (c) => c.roundRect(x - 5, -11, 10, 12, 2), 1.6); ikInk(c, '#dcd7ea', (c) => c.roundRect(-27, -17, 54, 7.4, 2.4), 1.8); ikFlat(c, 'rgba(255,255,255,.5)', (c) => c.rect(-23, -15.6, 30, 1.6)); }],
  sbamboo: [70, 150, 0, (c, v) => { ikBlob(c, 0, 2, 20, 4.4); const R = mkRng(70 + v * 9); for (let i = 0; i < 5; i++) { const x = (i - 2) * 7 + (R() - 0.5) * 4, hh = 84 + R() * 46, lean = (i - 2) * 2.4 + (R() - 0.5) * 6, col = i % 2 ? '#6fbf8e' : '#58a87c';
      ikLimb(c, col, [[x, 0], [x + lean * 0.5, -hh * 0.5], [x + lean, -hh]], 3.4); c.strokeStyle = 'rgba(42,22,48,.6)'; c.lineWidth = 1; for (let k = 1; k < 6; k++) { const u = k / 6, px = x + lean * u, py = -hh * u; c.beginPath(); c.moveTo(px - 2.4, py); c.lineTo(px + 2.4, py); c.stroke(); }
      for (let k = 0; k < 4; k++) { const u = 0.5 + k * 0.15, px = x + lean * u, py = -hh * u, s = (k + i) % 2 ? 1 : -1; ikLeaf(c, px, py, s * (1.0 + R() * 0.5), 12 + R() * 6, i % 2 ? '#8ad8a8' : '#74c896', 1.1); } } }],
});
const SP_CLOUD = [[[-22, 2, 16, 9], [-4, -4, 18, 12], [16, 1, 17, 10], [0, 6, 26, 7]], [[-14, 0, 14, 9], [6, -3, 16, 11], [-2, 6, 22, 6]], [[-28, 3, 15, 8], [-10, -5, 17, 12], [10, -6, 18, 13], [28, 2, 15, 9], [0, 7, 34, 7]]];
function spCloudSpr(v) { return ikSpr('spcloud' + v, 96, 54, (c) => { c.translate(0, -18); const B = SP_CLOUD[v]; c.strokeStyle = 'rgba(42,22,48,.6)'; c.lineWidth = 3.6; for (const b of B) { c.beginPath(); c.ellipse(b[0], b[1], b[2], b[3], 0, 0, TAU); c.stroke(); } c.fillStyle = '#cfc8ee'; for (const b of B) { c.beginPath(); c.ellipse(b[0], b[1], b[2], b[3], 0, 0, TAU); c.fill(); } c.fillStyle = '#f6f2ff'; for (const b of B) { c.beginPath(); c.ellipse(b[0] - 1.4, b[1] - 2.6, b[2] * 0.9, b[3] * 0.74, 0, 0, TAU); c.fill(); } }); }
function spFoxSpr() {   // a little spirit fox: white, half there, with foxfire at the tip of its tail
  return ikSpr('spfox', 48, 40, (c) => { c.translate(0, -3);
    ikInk(c, '#f6f4ff', (c) => { c.moveTo(-6, -3); c.quadraticCurveTo(-17, -6, -18, -17); c.quadraticCurveTo(-10, -12, -4, -8); c.closePath(); }, 1.4);
    for (const x of [-5, 4.4]) ikInk(c, '#dcd8f0', (c) => c.rect(x, -1, 2, 5), 1.1);
    ikInk(c, '#f6f4ff', (c) => c.ellipse(0, -3, 8, 4.6, 0, 0, TAU), 1.4);
    for (const x of [-2.4, 2]) ikInk(c, '#f6f4ff', (c) => c.rect(x, -0.6, 2, 5), 1.1);
    ikInk(c, '#f6f4ff', (c) => { c.moveTo(6.6, -9); c.lineTo(7.4, -14.6); c.lineTo(10, -10.4); c.lineTo(12.4, -14); c.lineTo(12.4, -8.6); c.lineTo(15.6, -6); c.quadraticCurveTo(11, -1.6, 6, -2); c.quadraticCurveTo(4.4, -6, 6.6, -9); c.closePath(); }, 1.4);
    ikFlat(c, '#6aa8ff', (c) => c.arc(10.4, -6.6, 0.9, 0, TAU)); ikFlat(c, '#2a1630', (c) => c.arc(15, -5.8, 0.6, 0, TAU));
    ikGlow(c, -18, -19, 8, '150,210,255', 0.7); ikInk(c, '#bfe6ff', (c) => { c.moveTo(-18, -24.6); c.quadraticCurveTo(-14.6, -19, -18, -15.6); c.quadraticCurveTo(-21.4, -19, -18, -24.6); c.closePath(); }, 1); });
}

// ================= the layout: where everything stands (built once) =================
function spLayout() {
  if (SPK.lay) return SPK.lay;
  const rng = mkRng(777), rr2 = (a, b) => a + rng() * (b - a), props = [], solids = [], glows = [], tracks = spTracks(), streams = SP_STREAM.map(spStreamPts), L = SP_LILY, Z = SP_ZEN;
  const put = (ik, x, y, o) => { const q = Object.assign({ ik, x, y }, o || {}); props.push(q); return q; };
  const feats = [];   // circles the scatter keeps out of
  const feat = (x, y, r) => feats.push([x, y, r]);
  // the nine spirit trees, the stone lanterns round the pond, the three gates
  SPIRIT_TREES.forEach((T, i) => { put('tree', T[0], T[1], { v: i % 3, k: T[2] * 1.12 }); feat(T[0], T[1], 34); glows.push([T[0], T[1] - 84 * T[2], 96 * T[2], ['#ffd0ea', '#e0d0ff', '#ffe8c0'][i % 3], 0.26]); });
  for (const [x, y] of SPIRIT_TORO) { if (Math.abs(x) < 30 && y < 0) continue;   // the north one would stand in the moon gate's doorway
    put('storo', x, y); feat(x, y, 20); glows.push([x, y - 42, 62, '#ffd88a', 0.7]); }
  SPIRIT_TORII.forEach((T, i) => put('torii', T[0], T[1], { k: T[2], home: i === 2 }));
  // along the way from the gate: paper lanterns in pairs, and two stone foxes before the bridge
  for (const y of [245, 365, 487]) for (const s of [-1, 1]) { put('slamp', s * 74, y, { f: -s, v: y === 365 ? 1 : 0 }); glows.push([s * 64, y - 46, 40, y === 365 ? '#ffe8c0' : '#ffb08a', 0.55]); feat(s * 74, y, 12); }
  for (const s of [-1, 1]) { put('sfoxstat', s * 50, 204, { f: -s }); solids.push([s * 50, 200, 12]); feat(s * 50, 204, 16); }
  // north: through the moon gate to the shrine, its offering table, its bell and two lanterns
  put('smoongate', 0, -236); solids.push([-42, -240, 12], [42, -240, 12]); feat(0, -236, 56);
  put('sshrine', 0, -392); solids.push([0, -398, 34]); feat(0, -392, 62); glows.push([0, -436, 74, '#ffe0a0', 0.5]);
  put('soffer', 0, -340); solids.push([0, -344, 16]);
  put('sbell', 84, -366); solids.push([84, -368, 16]); feat(84, -366, 26);
  for (const s of [-1, 1]) { put('storo', s * 74, -322 - (s > 0 ? -18 : 0)); glows.push([s * 74, -364 - (s > 0 ? -18 : 0), 56, '#ffd88a', 0.6]); feat(s * 74, -322, 18); }
  put('sstone', -86, -384, { v: 1 }); solids.push([-86, -386, 11]);
  // west: the wishing rack under a string of lights, with benches
  put('sema', -340, -40); solids.push([-340, -44, 30]); feat(-340, -40, 52);
  put('pole', -412, -78); put('pole', -268, -86); put('string', -412, -78, { x2: -268, y2: -86, sag: 20, n: 9 });
  put('sbench', -300, 14); put('sbench', -384, 8, { f: -1 }); feat(-340, 12, 60); put('slamp', -288, -66, { v: 1 }); glows.push([-278, -112, 40, '#ffe8c0', 0.5]);
  // east: the moon deck, with a dial, benches and standing stones
  put('moondial', 432, -8); solids.push([432, -12, 20]); feat(432, -10, 66);
  put('sbench', 372, 30, { f: 1 }); put('sstone', 392, -62, { v: 0 }); put('sstone', 480, -50, { v: 1 }); solids.push([392, -64, 11], [480, -52, 11]);
  put('pole', 380, 44); put('pole', 492, 30); put('string', 380, 44, { x2: 492, y2: 30, sag: 18, n: 8 });
  // north-east: the raked garden, with three rocks in it and a lantern beside it
  for (const [dx, dy, ik, v] of [[-38, 14, 'boulder', 0], [30, -8, 'rock', 1], [8, 28, 'rock', 0]]) put(ik, Z.x + dx, Z.y + dy, { v, k: ik === 'boulder' ? 0.62 : 0.9 });
  put('storo', Z.x - 110, Z.y + 30); glows.push([Z.x - 110, Z.y - 12, 56, '#ffd88a', 0.6]); put('sbamboo', Z.x + 96, Z.y - 44, { v: 1 }); put('sbamboo', Z.x + 60, Z.y - 70, { v: 2, k: 0.86 }); feat(Z.x, Z.y, 112);
  // north-west: a hollow of spirit crystal and glowing mushrooms
  const cx = -206, cy = -330;
  for (const [dx, dy, v, k] of [[0, 0, 0, 1.25], [-38, 16, 2, 0.9], [34, 20, 1, 0.95], [-14, 40, 1, 0.7], [22, -26, 2, 0.8], [-44, -18, 0, 0.75]]) { put('scrystal', cx + dx, cy + dy, { v, k }); glows.push([cx + dx, cy + dy - 18 * k, 46 * k, ['#a0e6ff', '#ffaadc', '#c8aaff'][v], 0.5]); }
  for (const [dx, dy, v] of [[52, -8, 1], [-60, 34, 1], [10, 58, 1], [-22, -40, 1]]) put('shroom', cx + dx, cy + dy, { v });
  put('scairn', cx + 66, cy + 44, { v: 1 }); feat(cx, cy, 82); solids.push([cx, cy - 4, 14]);
  // south-east: tea on a mat by the stream
  put('teatable', 304, 240, { k: 0.8 }); solids.push([304, 236, 22]); put('slamp', 356, 216, { f: -1, v: 0 }); glows.push([346, 170, 40, '#ffb08a', 0.55]); put('scairn', 250, 272, { v: 0 }); feat(304, 240, 66);
  // south-west: bamboo, reeds and stones round the lily pond
  for (const [dx, dy, v, k] of [[-64, -22, 0, 1], [-40, -46, 1, 0.9], [62, -30, 2, 0.85]]) put('sbamboo', L.x + dx, L.y + dy, { v, k });
  for (const [dx, dy] of [[-48, 22], [40, 30], [-10, -38], [56, 4]]) put('reeds', L.x + dx, L.y + dy);
  put('boulder', L.x - 70, L.y + 26, { k: 0.6 }); put('rock', L.x + 30, L.y + 44, { v: 2 }); put('storo', L.x + 74, L.y - 52); glows.push([L.x + 74, L.y - 94, 56, '#ffd88a', 0.6]); feat(L.x, L.y, 92);
  // bamboo, cairns and standing stones spaced round the island's edge
  for (let i = 0; i < 22; i++) { const a = i * TAU / 22 + rr2(-0.08, 0.08), r = rr2(520, 556), x = Math.cos(a) * r, y = Math.sin(a) * r; if (Math.abs(x) < 80 && y > 0) continue; if (feats.some((f) => Math.hypot(x - f[0], y - f[1]) < f[2] + 26)) continue; const ik = ['sbamboo', 'scairn', 'sbamboo', 'sstone', 'boulder'][i % 5]; put(ik, x, y, { v: i % 3, k: ik === 'boulder' ? 0.56 : ik === 'sbamboo' ? rr2(0.8, 1.05) : 1, f: rng() < 0.5 ? -1 : 1 }); feat(x, y, 22); }
  // ---- the scatter: clusters of grass, flowers, ferns, stones, mushrooms and small crystal, off the ways and the water
  const open = (x, y, pad) => { const r = Math.hypot(x, y); if (r > 560 || (r > SPIRIT.POND0 - 12 && r < SPIRIT.POND1 + 20) || r < SPIRIT.DAIS + 10) return false; for (const f of feats) if (Math.hypot(x - f[0], y - f[1]) < f[2] + pad) return false; for (const tr of tracks) if (spDistLine(x, y, tr.pts) < (tr.w > 1 ? 30 : 19) + pad) return false; for (const s of streams) if (spDistLine(x, y, s) < 17 + pad) return false; return true; };
  let made = 0;
  for (let t = 0; t < 900 && made < 96; t++) {
    const a = rng() * TAU, r = 190 + Math.sqrt(rng()) * 370, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (!open(x, y, 12)) continue;
    made++; feat(x, y, 16);
    const kind = rng(), n = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) { const px = x + rr2(-17, 17), py = y + rr2(-11, 11); if (open(px, py, 0) || i === 0) put(rng() < 0.62 ? 'sgrass' : 'sflowers', px, py, { v: Math.floor(rng() * 4), k: rr2(0.85, 1.2), f: rng() < 0.5 ? -1 : 1 }); }
    if (kind < 0.16) put('rock', x + rr2(-8, 8), y + 3, { v: Math.floor(rng() * 3), k: rr2(0.6, 0.9) });
    else if (kind < 0.28) put('fern', x + rr2(-8, 8), y + 2, { k: rr2(0.8, 1) });
    else if (kind < 0.4) put('shroom', x + rr2(-8, 8), y + 3, { v: 1, k: rr2(0.8, 1) });
    else if (kind < 0.47) { const v = Math.floor(rng() * 3), k = rr2(0.5, 0.7); put('scrystal', x, y + 3, { v, k }); glows.push([x, y - 14 * k, 34 * k, ['#a0e6ff', '#ffaadc', '#c8aaff'][v], 0.42]); }
  }
  props.sort((p, q) => (p.y2 !== undefined ? Math.max(p.y, p.y2) : p.y) - (q.y2 !== undefined ? Math.max(q.y, q.y2) : q.y));
  // cloud round the island: far ones behind it, near ones drifting across the foot of the cliff
  const clouds = []; for (let i = 0; i < 46; i++) { const a = i * TAU / 46 + rr2(-0.05, 0.05), front = Math.sin(a) > 0.12, r = spRim(a) + (front ? rr2(-6, 26) : rr2(4, 34)); clouds.push({ x: Math.cos(a) * r, y: Math.sin(a) * r + (front ? rr2(58, 96) * Math.pow(Math.sin(a), 0.6) : rr2(-10, 6)), v: i % 3, k: rr2(0.9, 1.6), ph: rng() * TAU, front }); }
  const koi = []; for (let i = 0; i < 6; i++) koi.push({ u: rng(), r: SPIRIT.POND0 + 16 + (i % 3) * 13, dir: i % 2 ? 1 : -1, sp: rr2(0.018, 0.03), col: i % 3, ph: rng() * TAU });
  SPK.lay = { props, solids, glows, clouds, koi, streams };
  return SPK.lay;
}
// the big things in the garden are solid: you walk round the shrine, not through it
function spSolids(p) { for (const s of spLayout().solids) { const dx = p.x - s[0], dy = p.y - s[1], d = Math.hypot(dx, dy), m = s[2] + 8; if (d < m) { const k = m / (d || 1); p.x = s[0] + dx * k; p.y = s[1] + dy * k; } } }

// ================= the sky: painted once, with cloud banks and far islands that drift =================
function spSky(W, H) {
  if (SPK.sky && SPK.sky.w === W && SPK.sky.h === H) return SPK.sky.cv;
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), rng = mkRng(31), u = Math.max(W, H);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#15123a'); g.addColorStop(0.5, '#2a2260'); g.addColorStop(1, '#4a3a86'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const [x, y, r, col] of [[0.18, 0.2, 0.42, 'rgba(255,150,210,.12)'], [0.84, 0.3, 0.46, 'rgba(120,190,255,.12)'], [0.5, 0.95, 0.6, 'rgba(255,214,160,.1)']]) { const n = c.createRadialGradient(x * W, y * H, 0, x * W, y * H, r * u); n.addColorStop(0, col); n.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = n; c.fillRect(0, 0, W, H); }
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,255,255,${(0.2 + rng() * 0.6).toFixed(2)})`; const s = rng() < 0.9 ? 1 : 2; c.fillRect(rng() * W, rng() * H, s, s); }
  for (let i = 0; i < 26; i++) { const x = rng() * W, y = rng() * H, r = 3 + rng() * 5; c.fillStyle = ['#ffffff', '#ffe9a8', '#cfe6ff', '#ffd0e6'][i % 4]; c.globalAlpha = 0.5 + rng() * 0.5; star(c, x, y, r, r * 0.3, 4); c.fill(); } c.globalAlpha = 1;
  SPK.sky = { cv, w: W, h: H };
  return cv;
}
function spSkyLive(W, H) {   // slow layers behind the island: banks of cloud and two far islands, shifting a little as you walk
  const t = G.t, px = -G.cam.x * RK, py = -G.cam.y * RK, u = Math.min(W, H) / 560;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 7; i++) { const k = 0.06 + (i % 3) * 0.035, w = (220 + (i % 4) * 90) * u, x = ((i * 0.171 + t * 0.0016 * (1 + i % 3)) % 1.3 - 0.15) * W + px * k, y = H * (0.12 + ((i * 0.37) % 0.8)) + py * k; ctx.fillStyle = i % 2 ? 'rgba(150,130,220,.16)' : 'rgba(190,170,240,.12)'; for (const [dx, dy, rw, rh] of [[0, 0, 1, 0.16], [-0.3, 0.04, 0.6, 0.11], [0.34, 0.05, 0.56, 0.1], [0.06, -0.07, 0.5, 0.11]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * w, rw * w * 0.5, rh * w * 0.5, 0, 0, TAU); ctx.fill(); } }
  for (const [fx, fy, s, k] of [[0.14, 0.3, 0.9, 0.1], [0.88, 0.62, 0.7, 0.14]]) { const x = fx * W + px * k, y = fy * H + py * k + Math.sin(t * 0.4 + fx * 9) * 4, w = 70 * s * u;
    ctx.fillStyle = 'rgba(58,46,110,.9)'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.5, y + w * 0.9, x + w * 0.1, y + w * 1.1); ctx.quadraticCurveTo(x + w * 0.7, y + w * 0.6, x + w, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,150,200,.9)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(226,110,100,.9)'; ctx.fillRect(x - w * 0.22, y - w * 0.42, w * 0.06, w * 0.42); ctx.fillRect(x + w * 0.16, y - w * 0.42, w * 0.06, w * 0.42); ctx.fillRect(x - w * 0.3, y - w * 0.46, w * 0.6, w * 0.07);
    ctx.fillStyle = 'rgba(255,190,220,.85)'; ctx.beginPath(); ctx.ellipse(x - w * 0.55, y - w * 0.34, w * 0.22, w * 0.18, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(210,200,235,.9)'; ctx.fillRect(x - w * 0.57, y - w * 0.2, w * 0.04, w * 0.22); }
}

// ================= drawing a frame =================
function spDrawProp(q) {
  if (q.ik === 'tree') { const s = ikSpr('sptree' + q.v, 150, 150, (c) => spTreeArt(c, q.v)), k = q.k; ctx.save(); ctx.translate(q.x, q.y); ctx.transform(1, 0, -(Math.sin(G.t * 0.9 + q.x * 0.01) * 0.035 + Math.sin(G.t * 0.37 + q.y * 0.02) * 0.02), 1, 0, 0); ctx.scale(k, k); ctx.drawImage(s.cv, -s.w / 2, -(s.h - 8), s.w, s.h); ctx.restore(); return; }
  if (q.ik === 'torii') { const s = ikSpr('sptorii' + (q.home ? 1 : 0), 130, 112, (c) => spToriiArt(c, q.home)), k = q.k; ctx.drawImage(s.cv, q.x - s.w / 2 * k, q.y - (s.h - 8) * k, s.w * k, s.h * k); return; }
  if (q.ik === 'sbamboo') { const P = IK_PROP.sbamboo, s = ikSpr('sbamboo' + (q.v || 0), P[0], P[1], (c) => P[3](c, q.v || 0)), k = q.k || 1; ctx.save(); ctx.translate(q.x, q.y); ctx.transform(1, 0, -(Math.sin(G.t * 1.1 + q.x * 0.02) * 0.05 + Math.sin(G.t * 0.5 + q.y * 0.01) * 0.03), 1, 0, 0); ctx.scale(k * (q.f || 1), k); ctx.drawImage(s.cv, -s.w / 2, -(s.h - 8), s.w, s.h); ctx.restore(); return; }
  drawIkProp(q);
}
function spDrawFox(f) { const s = spFoxSpr(), hop = f.sit ? 0 : Math.abs(Math.sin(f.walk)) * 2.5; ctx.save(); ctx.translate(f.x, f.y - hop); ctx.scale(f.face, 1); ctx.globalAlpha = 0.86; ctx.drawImage(s.cv, -s.w / 2, -(s.h - 8), s.w, s.h); ctx.restore(); ctx.globalAlpha = 1; }
function spDrawCloud(q) { const s = spCloudSpr(q.v), k = q.k, x = q.x + Math.sin(G.t * 0.22 + q.ph) * 9, y = q.y + Math.sin(G.t * 0.5 + q.ph * 2) * 2.4; if (!inView(x, y, 90 * k)) return; ctx.drawImage(s.cv, x - s.w / 2 * k, y - (s.h - 8) * k, s.w * k, s.h * k); }
function spDrawKoi(q) {
  const a = Math.PI / 2 + 0.42 + q.u * (TAU - 0.84), x = Math.cos(a) * q.r, y = Math.sin(a) * q.r, wag = Math.sin(G.t * 6 + q.ph) * 0.5;
  if (!inView(x, y, 20)) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + (q.dir > 0 ? Math.PI / 2 : -Math.PI / 2));
  ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-13, -3.6 + wag * 3); ctx.lineTo(-12, 3.6 + wag * 3); ctx.closePath(); ctx.fillStyle = q.col === 1 ? '#ffb070' : '#ffffff'; ctx.fill(); ctx.strokeStyle = 'rgba(42,22,48,.7)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.4, wag * 0.12, 0, TAU); ctx.fillStyle = q.col === 2 ? '#ffd66b' : '#ffffff'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = q.col === 2 ? '#ffffff' : '#ff8a4a'; ctx.beginPath(); ctx.ellipse(2.4, -0.4, 2.6, 2, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-3.4, 0.6, 1.8, 1.4, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function spWaterfall(a0) {   // where a stream leaves the island: white water falling into the cloud
  const r = spRim(a0), x = Math.cos(a0) * r, y = Math.sin(a0) * r, h = 118, t = G.t;
  if (!inView(x, y + 60, 90)) return;
  ctx.beginPath(); ctx.moveTo(x - 9, y - 2); ctx.lineTo(x + 9, y - 2); ctx.lineTo(x + 13, y + h); ctx.lineTo(x - 13, y + h); ctx.closePath(); ctx.fillStyle = 'rgba(150,214,244,.85)'; ctx.fill(); ctx.strokeStyle = 'rgba(42,22,48,.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const ph = (t * (0.7 + (i % 3) * 0.16) + i * 0.17) % 1, xx = x - 7 + (i * 2.9) % 14; ctx.beginPath(); ctx.moveTo(xx, y + ph * h * 0.8); ctx.lineTo(xx + (xx - x) * 0.12, y + ph * h * 0.8 + 16); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i * 0.25) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + (i - 1.5) * 9, y + h - 4 - ph * 10, 7 + ph * 9, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
}
function renderSpirit(W, H, dpr) {
  const S = G.spirit; if (!S) return;
  const Lz = spLayout(), B = spGround(), t = G.t;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(spSky(W, H), 0, 0); spSkyLive(W, H);
  wt();
  for (const q of Lz.clouds) if (!q.front) spDrawCloud(q);
  ctx.drawImage(B.cv, -B.ox, -B.oy, B.w, B.h);
  // the water moves: glints on the pond, koi in it, the falls at the island's edge
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + t * 0.05, r = SPIRIT.POND0 + 12 + ((i * 17) % 40); ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i); ctx.fillStyle = '#ffffff'; ell(ctx, Math.cos(a) * r, Math.sin(a) * r, 6, 1.2, a + Math.PI / 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const q of Lz.koi) spDrawKoi(q);
  for (const a of SP_STREAM) spWaterfall(a);
  // everything that stands, back to front: the garden (sorted once) with the few things that move slotted in
  const dyn = [];
  for (const f of S.foxes) if (inView(f.x, f.y, 40)) dyn.push({ y: f.y, f });
  dyn.push({ y: 0, kit: 1 }); dyn.push({ y: G.player.y, me: 1 });
  dyn.sort((a, b) => a.y - b.y);
  let di = 0;
  const flush = (y) => { while (di < dyn.length && dyn[di].y <= y) { const o = dyn[di++]; if (o.f) spDrawFox(o.f); else if (o.kit) { wt(); drawKitsune(t); for (const f of kitWisps(t)) if (f.z >= 0) drawFoxfire(ctx, f.x, f.y, t + f.ph, 0.55); } else { drawPlayer(); wt(); } } };
  for (const q of Lz.props) { const y = q.y2 !== undefined ? Math.max(q.y, q.y2) : q.y; flush(y); if (inView(q.x2 !== undefined ? (q.x + q.x2) / 2 : q.x, q.y - 40, q.ik === 'tree' ? 130 : 110)) spDrawProp(q); }
  flush(1e9);
  wt();
  for (const q of Lz.clouds) if (q.front) spDrawCloud(q);
  // petals and butterflies
  for (const q of S.petals) { if (!inView(q.x, q.y, 10)) continue; ctx.globalAlpha = Math.min(1, q.life); ctx.fillStyle = '#ffd6ea'; ell(ctx, q.x, q.y, 3, 1.6 * Math.abs(Math.cos(q.a)) + 0.4, q.a); ctx.fill(); ctx.strokeStyle = 'rgba(42,22,48,.45)'; ctx.lineWidth = 0.7; ctx.stroke(); }
  ctx.globalAlpha = 1;
  drawParts(false);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.24; ctx.drawImage(View.vign, 0, 0, W, H); ctx.globalAlpha = 1; wt();
  // light: lanterns, crystal, blossom, her aura and foxfire, the gate home, the wisps
  ctx.globalCompositeOperation = 'lighter';
  for (const g of Lz.glows) if (inView(g[0], g[1], g[2])) glowAt(g[3], g[0], g[1], g[2], g[4] * (0.9 + 0.1 * Math.sin(t * 3 + g[0])));
  const kb = -6 + Math.sin(t * 1.2) * 2.5;
  glowAt('#ffe9c4', 0, -100, 300, 0.09 + 0.03 * Math.sin(t));
  if (KIT_IMG.ok) { const fp = kitPt(KIT_IMG.FIRE); glowAt('#9fd8ff', fp[0], fp[1] + kb, 26, 0.55 + 0.12 * Math.sin(t * 5)); for (const q of KIT_IMG.TIPS) { const p = kitPt(q); glowAt('#ffcf80', p[0], p[1] + kb, 24, 0.35 + 0.15 * Math.sin(t * 2 + q[0])); } }
  else { glowAt('#bfe8ff', KIT.HAND[0] + 4, KIT.HAND[1] - 8 + kb, 20, 0.55); glowAt('#ffffff', KIT.HAND[0] + 2, KIT.HAND[1] - 7 + kb, 7, 0.7); for (const q of KIT_TIPS) glowAt('#ffc277', q[0], q[1] + kb, 20, 0.45 + 0.15 * Math.sin(t * 2 + q[0])); }
  for (const f of kitWisps(t)) glowAt('#9fdcff', f.x, f.y - 2, 26, 0.6);
  const gt = SPIRIT_TORII[2]; glowAt('#ffb08a', gt[0], gt[1] - 60, 120, 0.3 + 0.1 * Math.sin(t * 2));
  for (const a of SP_STREAM) { const r = spRim(a); glowAt('#bfe8ff', Math.cos(a) * r, Math.sin(a) * r + 110, 60, 0.3); }
  for (const w of S.wisps) { if (!inView(w.x, w.y - w.h, 30)) continue; glowAt(w.col, w.x, w.y - w.h, 24 * w.s, 0.5 + 0.25 * Math.sin(w.ph * 2)); }
  for (const b of S.flies) { if (!inView(b.x, b.y, 20)) continue; glowAt('#ffe9a8', b.x, b.y - 20, 16, 0.6); }
  drawParts(true);
  ctx.globalCompositeOperation = 'source-over';
  // the wisps themselves: small flames with a line round them, drawn over their own light
  for (const w of S.wisps) { const x = w.x, y = w.y - w.h, s = w.s * 4.4, fl = Math.sin(w.ph * 5) * 0.8; if (!inView(x, y, 20)) continue; ctx.beginPath(); ctx.moveTo(x + fl, y - s * 1.9); ctx.quadraticCurveTo(x + s * 1.15, y - s * 0.2, x, y + s); ctx.quadraticCurveTo(x - s * 1.15, y - s * 0.2, x + fl, y - s * 1.9); ctx.closePath(); ctx.fillStyle = w.col; ctx.fill(); ctx.strokeStyle = 'rgba(42,22,48,.55)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y + s * 0.15, s * 0.4, 0, TAU); ctx.fill(); }
  for (const b of S.flies) { if (!inView(b.x, b.y, 20)) continue; const fl = Math.abs(Math.sin(b.ph * 4)); ctx.strokeStyle = 'rgba(42,22,48,.6)'; ctx.lineWidth = 0.8; for (const sd of [-1, 1]) { ctx.fillStyle = sd < 0 ? '#ffe9a8' : '#fff3c8'; ell(ctx, b.x + sd * 2.2, b.y - 20, 2.8, 1.2 + fl * 1.8, sd * 0.6); ctx.fill(); ctx.stroke(); } }
  // soft beams of light falling across the realm
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const x = W * (0.15 + i * 0.24) + Math.sin(t * 0.15 + i) * W * 0.03, bw = W * (0.07 + 0.03 * (i % 2)), lg = ctx.createLinearGradient(x - bw, 0, x + bw, 0); lg.addColorStop(0, 'rgba(255,240,210,0)'); lg.addColorStop(0.5, `rgba(255,240,210,${(0.045 + 0.02 * Math.sin(t * 0.4 + i)).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,240,210,0)'); ctx.save(); ctx.translate(x, 0); ctx.transform(1, 0, -0.35, 1, 0, 0); ctx.fillStyle = lg; ctx.fillRect(-bw - x, 0, bw * 2, H); ctx.restore(); }
  ctx.globalCompositeOperation = 'source-over';
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,248,232,${(G.flash * 0.8).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  wt();
  drawTexts();
}
