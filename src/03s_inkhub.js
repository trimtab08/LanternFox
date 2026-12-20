// ---------- the Heart Clearing in the ink style (Dec 9, 2026) ----------
// Landmarks redrawn by hand with the ink line and flat fills (Den, quest board, guide stone, gate to the night); the
// Heart Tree and Tansy keep their drawings and gain an ink outline (ikOutlined). Motifs are ours: moons, moths, lanterns.
function ikHatch(c, pts) { c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = 1; c.beginPath(); for (const [x1, y1, x2, y2] of pts) { c.moveTo(x1, y1); c.lineTo(x2, y2); } c.stroke(); }
function ikPost(c, t) {
  ikBlob(c, 0, 1, 12, 3.6); const f = 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 5.3);
  ikLimb(c, '#8a5a34', [[1, 0], [-2, -34], [1, -62], [-9, -78]], 6); ikLimb(c, '#8a5a34', [[1, -58], [17, -72]], 4.5);
  ikHatch(c, [[-1, -8, 0, -16], [0, -24, -2, -30], [-1, -42, 1, -50]]);
  for (const y of [-56, -61]) { c.beginPath(); c.moveTo(-4.5, y); c.lineTo(5.5, y + 1.5); c.strokeStyle = IK_INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#ead9b0'; c.lineWidth = 1.6; c.stroke(); }
  ikInk(c, '#58b05a', (c) => { c.moveTo(-9, -78); c.quadraticCurveTo(-17, -84, -14, -74); c.closePath(); }, 1.3);
  ikLantern(c, 17, -68, Math.sin(t * 1.7) * 0.12, f, 1.5);
}
function ikBench(c) {
  ikBlob(c, 0, 2, 30, 6);
  for (const x of [-22, 21]) ikInk(c, '#7a4c2c', (c) => { c.moveTo(x - 3, -12); c.lineTo(x + 3.5, -12); c.lineTo(x + 2.5, 1); c.lineTo(x - 2.5, 0); c.closePath(); });
  for (const x of [-24, 23]) ikInk(c, '#7a4c2c', (c) => { c.moveTo(x - 2.5, -34); c.lineTo(x + 2.5, -33); c.lineTo(x + 2, -12); c.lineTo(x - 2, -12); c.closePath(); });
  ikInk(c, '#a9713f', (c) => { c.moveTo(-29, -31); c.lineTo(29, -34); c.lineTo(30, -24); c.lineTo(-28, -22); c.closePath(); });
  ikInk(c, '#b9804a', (c) => { c.moveTo(-31, -17); c.lineTo(31, -19); c.lineTo(32, -9); c.lineTo(-30, -8); c.closePath(); });
  ikHatch(c, [[-20, -28, -8, -28.5], [6, -29.5, 20, -30], [-22, -13.5, -6, -14], [2, -14.5, 12, -14.8], [18, -13, 26, -13.4]]);
  ikInk(c, '#e8455a', (c) => { c.moveTo(4, -19); c.quadraticCurveTo(12, -27, 20, -19.5); c.closePath(); }, 1.3); ikFlat(c, '#ffd66e', (c) => c.arc(12, -21.5, 1.4, 0, TAU));
}
function ikFlower(c, x, y, r, col) { c.strokeStyle = '#3d8a52'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - r * 2.2); c.stroke(); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - 1.57; ikInk(c, col, (c) => c.ellipse(x + Math.cos(a) * r, y - r * 2.6 + Math.sin(a) * r, r * 0.85, r * 0.6, a, 0, TAU), 0.9); } ikFlat(c, '#ffe9a0', (c) => c.arc(x, y - r * 2.6, r * 0.5, 0, TAU)); }
function ikTuft(c, x, y, s) { c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); for (const d of [-1, 0, 1]) { c.moveTo(x + d * s * 0.5, y); c.lineTo(x + d * s * 0.9, y - s * (1.6 - Math.abs(d) * 0.5)); } c.stroke(); }
function ikMoon(c, x, y, r, col, lw) { ikInk(c, col, (c) => { c.arc(x, y, r, 0.75, 5.55); c.arc(x + r * 0.46, y - r * 0.08, r * 0.78, 5.25, 1.05, true); c.closePath(); }, lw || 1.2); }
function ikMoth(c, x, y, k, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(k, k); for (const s of [-1, 1]) { ikInk(c, '#efe4ff', (c) => { c.moveTo(0, 0); c.quadraticCurveTo(s * 6.5, -7, s * 8, -1); c.quadraticCurveTo(s * 5.6, 3.4, 0, 1.4); c.closePath(); }, 1); ikFlat(c, '#b99cff', (c) => c.arc(s * 4.8, -1.6, 1.2, 0, TAU)); } ikInk(c, '#fff1d6', (c) => c.ellipse(0, 0.4, 1.4, 3, 0, 0, TAU), 1); c.restore(); }
// warm light from (lx, ly), cool violet away from it, laid over whatever is already drawn on this sprite
function ikBake(c, lx, ly, r, w) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(64,34,128,.16)'; c.fillRect(-400, -400, 800, 800); const g = c.createRadialGradient(lx, ly, 2, lx, ly, r); g.addColorStop(0, `rgba(255,214,130,${w || 0.42})`); g.addColorStop(0.6, 'rgba(255,190,110,.12)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(-400, -400, 800, 800); c.restore(); }
// an ink outline round a drawing that has none: its solid shape, spread a little, in ink, behind it
function ikOutlined(fn, px) {
  return (c) => {
    const cv = c.canvas, m = c.getTransform(), tmp = mkCanvas(cv.width, cv.height), tc = tmp.getContext('2d'); tc.setTransform(m); fn(tc);
    const sil = mkCanvas(cv.width, cv.height), sc = sil.getContext('2d'); sc.drawImage(tmp, 0, 0);
    const d = sc.getImageData(0, 0, cv.width, cv.height), a = d.data; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] > 150) { a[i] = 42; a[i + 1] = 22; a[i + 2] = 48; a[i + 3] = 255; } else a[i + 3] = 0; } sc.putImageData(d, 0, 0);
    const r = px * Math.abs(m.a); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 16; i++) c.drawImage(sil, Math.cos(i * TAU / 16) * r, Math.sin(i * TAU / 16) * r); c.drawImage(tmp, 0, 0); c.restore();
  };
}
const INK_OUTLINE = { heart0: 1.5, heart1: 1.6, heart2: 1.7, trader: 1.4 };
HUB_DRAW.den = [116, 88, (c) => {
  ikBlob(c, 0, 2, 52, 9);
  ikInk(c, '#8a6a4a', (c) => { c.moveTo(-49, 0); c.bezierCurveTo(-52, -52, -19, -72, 4, -70); c.bezierCurveTo(31, -68, 52, -44, 49, 0); c.closePath(); }, 2);
  ikInk(c, '#4f9a62', (c) => { c.moveTo(-47, -21); c.bezierCurveTo(-43, -57, -17, -72, 4, -70); c.bezierCurveTo(29, -68, 45, -53, 47, -25); c.quadraticCurveTo(41, -34, 35, -26); c.quadraticCurveTo(28, -36, 21, -27); c.quadraticCurveTo(13, -38, 5, -28); c.quadraticCurveTo(-4, -38, -12, -28); c.quadraticCurveTo(-20, -37, -28, -26); c.quadraticCurveTo(-37, -34, -47, -21); }, 2);
  ikFlat(c, '#66b47a', (c) => c.ellipse(-12, -56, 19, 6.5, -0.22, 0, TAU));
  ikInk(c, '#a9713f', (c) => { c.moveTo(-15, 0); c.lineTo(-15.5, -22); c.quadraticCurveTo(-15, -39, 0, -39); c.quadraticCurveTo(15, -39, 15.5, -22); c.lineTo(15, 0); c.closePath(); }, 2);
  ikHatch(c, [[-7.5, -35, -7.5, -2], [0, -38, 0, -2], [7.5, -35, 7.5, -2]]);
  ikMoon(c, 0, -25, 5, '#ffe9a0'); ikInk(c, '#ffd66e', (c) => c.arc(9.5, -14, 1.8, 0, TAU), 1);
  ikGlow(c, 29, -22, 22, '255,206,110', 0.5); ikInk(c, '#ffd66e', (c) => c.arc(29, -22, 7.5, 0, TAU), 1.8); c.strokeStyle = IK_INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(29, -29.5); c.lineTo(29, -14.5); c.moveTo(21.5, -22); c.lineTo(36.5, -22); c.stroke();
  ikLimb(c, '#8a5a34', [[-41, -1], [-44, -40], [-33, -50]], 3.4); ikLantern(c, -33, -48, 0.06, 0.5, 1.25);
  ikFlower(c, 36, 4, 2.6, '#ffc4de'); ikFlower(c, 43, 1, 2.2, '#fff1d6'); ikFlower(c, -27, 5, 2.4, '#c9b4ff'); ikTuft(c, 22, 5, 4); ikTuft(c, -20, 4, 4);
  ikBake(c, -30, -36, 90);
}];
HUB_DRAW.board = [96, 96, (c) => {
  ikBlob(c, 0, 2, 36, 7);
  ikLimb(c, '#8a5a34', [[-28, 0], [-30, -64]], 5); ikLimb(c, '#8a5a34', [[28, 0], [30, -62]], 5);
  ikInk(c, '#b9804a', (c) => { c.moveTo(-37, -58); c.lineTo(37, -61); c.lineTo(38, -21); c.lineTo(-36, -19); c.closePath(); }, 2);
  ikHatch(c, [[-30, -46, -14, -46.5], [8, -34, 30, -34.8], [-28, -26, -8, -26.4], [14, -52, 30, -52.6]]);
  ikInk(c, '#6a4a8a', (c) => { c.moveTo(-44, -59); c.lineTo(0, -80); c.lineTo(45, -62); c.lineTo(42, -55.5); c.lineTo(0, -71); c.lineTo(-41, -52.5); c.closePath(); }, 2);
  for (const [x, y, rot, col, pin] of [[-21, -41, -0.08, '#fff1d6', '#e8455a'], [1, -39, 0.06, '#ffc4de', '#3fb8a8'], [22, -42, -0.04, '#bfe6d8', '#e8455a']]) { c.save(); c.translate(x, y); c.rotate(rot); ikInk(c, col, (c) => c.roundRect(-8, -11, 16, 21, 1.4), 1.5); c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 1; c.beginPath(); for (const yy of [-4, 0, 4]) { c.moveTo(-5, yy); c.lineTo(yy === 4 ? 2 : 5, yy); } c.stroke(); ikInk(c, pin, (c) => c.arc(0, -9, 1.8, 0, TAU), 1); c.restore(); }
  ikMoth(c, 34, -63, 0.95, 0.4); ikLantern(c, -37, -52, -0.05, 0.5, 1.15);
  ikFlower(c, -38, 4, 2.4, '#ffe28a'); ikTuft(c, 36, 4, 4);
  ikBake(c, -37, -40, 80);
}];
HUB_DRAW.stone = [96, 100, (c) => {
  ikBlob(c, 2, 2, 38, 8);
  ikInk(c, '#8d86a8', (c) => { c.moveTo(-8, 0); c.quadraticCurveTo(-14, -52, 0, -78); c.quadraticCurveTo(14, -90, 26, -74); c.quadraticCurveTo(36, -46, 32, 0); c.closePath(); }, 2);
  ikFlat(c, '#a8a1c0', (c) => { c.moveTo(-2, -24); c.quadraticCurveTo(-4, -60, 8, -78); c.quadraticCurveTo(4, -52, 6, -18); c.closePath(); });
  ikInk(c, '#58b05a', (c) => { c.moveTo(-5, -66); c.quadraticCurveTo(6, -94, 30, -66); c.quadraticCurveTo(24, -68, 21, -72); c.quadraticCurveTo(15, -67, 10, -73); c.quadraticCurveTo(3, -66, -5, -66); }, 1.6);
  ikHatch(c, [[22, -24, 27, -18], [24, -36, 29, -32], [-2, -8, 3, -4]]);
  ikGlow(c, 13, -44, 24, '255,214,130', 0.5); ikMoon(c, 12, -46, 8.5, '#ffe9a0', 1.4); for (const [x, y] of [[24, -54], [22, -34], [5, -30]]) ikFlat(c, '#ffe9a0', (c) => c.arc(x, y, 1.5, 0, TAU));
  ikInk(c, '#8a5a34', (c) => { c.moveTo(-36, 2); c.lineTo(-37, -17); c.quadraticCurveTo(-28, -21, -19, -17); c.lineTo(-20, 2); c.closePath(); }, 1.8); ikHatch(c, [[-31, -12, -31, -3], [-25, -13, -25, -2]]);
  ikInk(c, '#fff1d6', (c) => { c.moveTo(-28, -19); c.quadraticCurveTo(-36, -25, -43, -21); c.lineTo(-42, -30); c.quadraticCurveTo(-35, -33, -28, -27); c.quadraticCurveTo(-21, -33, -14, -30); c.lineTo(-13, -21); c.quadraticCurveTo(-20, -25, -28, -19); }, 1.6);
  c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = 0.9; c.beginPath(); for (const s of [-1, 1]) for (const d of [0, 1]) { c.moveTo(-28 + s * 3, -26 + d * 3); c.lineTo(-28 + s * 11, -27.6 + d * 3); } c.moveTo(-28, -27); c.lineTo(-28, -19); c.stroke();
  ikFlower(c, 38, 4, 2.4, '#c9b4ff'); ikTuft(c, -8, 5, 4);
  ikBake(c, 12, -46, 86, 0.36);
}];
HUB_DRAW.path = [160, 128, (c) => {
  for (const s of [-1, 1]) { ikBlob(c, s * 52, 2, 12, 4); ikLimb(c, '#8a5a34', [[s * 52, 0], [s * 54, -40], [s * 51, -78]], 7); ikHatch(c, [[s * 52, -10, s * 53, -20], [s * 53, -44, s * 52, -54]]); }
  ikLimb(c, '#8a5a34', [[-60, -74], [-32, -92], [0, -98], [32, -92], [60, -76]], 6.5);
  for (const s of [-1, 1]) for (const y of [-70, -75]) { c.beginPath(); c.moveTo(s * 47, y); c.lineTo(s * 57, y - 1.5); c.strokeStyle = IK_INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#ead9b0'; c.lineWidth = 1.6; c.stroke(); }
  c.beginPath(); c.moveTo(-50, -68); c.quadraticCurveTo(0, -50, 50, -70); c.strokeStyle = IK_INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#ead9b0'; c.lineWidth = 1.2; c.stroke();
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, x = -50 + u * 100, y = -68 + Math.sin(u * Math.PI) * 9.4 - (u - 0.5) * 2; ikInk(c, ['#ffc4de', '#ffe28a', '#bfe6d8', '#c9b4ff'][i % 4], (c) => { c.moveTo(x - 4.4, y); c.lineTo(x + 4.4, y); c.lineTo(x, y + 9); c.closePath(); }, 1.2); }
  ikGlow(c, 0, -108, 20, '255,214,130', 0.45); ikMoon(c, -1, -108, 9.5, '#ffe9a0', 1.6);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 33, -91); c.lineTo(s * 33, -84); c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.stroke(); ikLantern(c, s * 33, -84, s * 0.05, 0.5, 1.35); ikFlower(c, s * 64, 4, 2.6, s > 0 ? '#ffc4de' : '#fff1d6'); ikFlower(c, s * 42, 5, 2.2, '#c9b4ff'); ikTuft(c, s * 58, 6, 4); }
  ikBake(c, 0, -80, 110, 0.34);
}];
