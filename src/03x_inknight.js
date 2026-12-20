// ---------- night scenery in the ink style (Dec 10, 2026) ----------
// The 16 barren props and the 11 they turn into when your forest reaches them, the night totem, the Wild Stone and
// each land's ground. Same boxes as before (a prop is drawn in the 80 x 80 scenery box, feet near y = 3).
// Nothing here has an eye: the bones are ribs and a horn, and the totem is carved with a moon, a moth and a star.
function nkRock(c, x, y, rx, ry, C, lw) {   // C = [mid, dark, light]
  const b = (c) => { c.moveTo(x - rx, y); c.quadraticCurveTo(x - rx * 1.04, y - ry * 0.62, x - rx * 0.62, y - ry * 0.9); c.quadraticCurveTo(x - rx * 0.1, y - ry * 1.12, x + rx * 0.42, y - ry * 0.86); c.quadraticCurveTo(x + rx * 0.98, y - ry * 0.6, x + rx, y); c.closePath(); };
  ikFlat(c, C[0], b); pkShade(c, b, (c) => { c.fillStyle = C[1]; c.beginPath(); c.ellipse(x + rx * 0.72, y - ry * 0.1, rx * 0.72, ry * 0.9, 0.3, 0, TAU); c.fill(); c.fillStyle = C[2]; c.beginPath(); c.ellipse(x - rx * 0.36, y - ry * 0.88, rx * 0.5, ry * 0.24, -0.25, 0, TAU); c.fill(); });
  ikInk(c, null, b, lw || 1.6);
}
function nkBranch(S, x, y, a, l, w, depth, R) { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; S.push([x, y, x2, y2, w]); if (depth > 0) { nkBranch(S, x2, y2, a - 0.4 - R() * 0.35, l * 0.66, Math.max(0.9, w * 0.66), depth - 1, R); nkBranch(S, x2, y2, a + 0.38 + R() * 0.35, l * 0.62, Math.max(0.9, w * 0.66), depth - 1, R); } return S; }
function nkTwigs(c, S, col) { c.lineCap = 'round'; for (const pass of [0, 1]) for (const [x1, y1, x2, y2, w] of S) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = pass ? col : IK_INK; c.lineWidth = pass ? w : w + 2.4; c.stroke(); } }
function nkBloom(c, x, y, r, col, mid) { for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; ikInk(c, col, (c) => c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.74, 0, TAU), 0.8); } ikInk(c, mid || '#ffe08a', (c) => c.arc(x, y, r * 0.56, 0, TAU), 0.7); }
function nkLobes(c, L, dark, mid, light) { for (const [x, y, r] of L) ikFlat(c, IK_INK, (c) => c.arc(x, y, r + 1.7, 0, TAU)); for (const [x, y, r] of L) ikFlat(c, dark, (c) => c.arc(x, y, r, 0, TAU)); for (const [x, y, r] of L) ikFlat(c, mid, (c) => c.arc(x - r * 0.2, y - r * 0.24, r * 0.72, 0, TAU)); for (const [x, y, r] of L) ikFlat(c, light, (c) => c.ellipse(x - r * 0.36, y - r * 0.5, r * 0.3, r * 0.16, -0.5, 0, TAU)); }
function nkGrass(c, x, y, s, col) { for (const d of [-1, 0, 1]) ikLeaf(c, x + d * s * 0.3, y, d * 0.5, s * (1.5 - Math.abs(d) * 0.4), d ? col : '#6cc070', 0.8); }
function nkCactus(c, body, dark, up) {
  ikBlob(c, 0, 3, 14, 4);
  ikLimb(c, body, [[-4, -14], [-12, -15], [-13.5, up ? -24 : -7]], 5); ikLimb(c, body, [[4, -20], [12, -21], [13.5, -30]], 5);
  const b = (c) => { c.moveTo(-5.5, 2); c.lineTo(-5, -28); c.quadraticCurveTo(-4, -35, 1, -35); c.quadraticCurveTo(6, -34, 6, -27); c.lineTo(5.5, 2); c.closePath(); };
  ikFlat(c, body, b); pkShade(c, b, (c) => { c.fillStyle = dark; c.fillRect(1.8, -40, 8, 44); }); ikInk(c, null, b, 1.6);
  c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 0.9; c.beginPath(); for (const x of [-2.2, 1.6]) { c.moveTo(x, -30); c.lineTo(x, 0); } c.stroke();
  c.strokeStyle = IK_INK; c.lineWidth = 0.8; c.beginPath(); for (const [x, y, s] of [[-5.5, -22, -1], [-5.5, -9, -1], [6, -14, 1], [6, -4, 1]]) { c.moveTo(x, y); c.lineTo(x + s * 3, y - 1.5); } c.stroke();
}
const NK_SALT = { a: '#ffeef4', b: '#ffffff', c: '#e2b8cc' }, NK_ICE = { a: '#cfe6f8', b: '#ffffff', c: '#8eaed0' }, NK_DULL = { a: '#8a8490', b: '#b0aab4', c: '#5e5866' };
Object.assign(LDECOR_DRAW, {
  // ---- barren
  deadbush(c) { const R = mkRng(3), S = []; ikBlob(c, 0, 3, 17, 4.5); for (let i = 0; i < 5; i++) nkBranch(S, (i - 2) * 2.2, 3, -Math.PI / 2 + (i - 2) * 0.4, 10 + R() * 5, 2.4, 2, R); nkTwigs(c, S, '#8a6a4c'); ikLeaf(c, -10, -15, -0.8, 5, '#b08a52', 0.9); ikLeaf(c, 9, -18, 2.4, 4.5, '#9a7a48', 0.9); ikTuft(c, -14, 4, 3); ikTuft(c, 13, 4, 2.6); },
  cactus(c) { nkCactus(c, '#8a8560', '#676244', false); ikInk(c, '#a8845a', (c) => { c.moveTo(0, -35); c.quadraticCurveTo(-6, -41, -7, -34); c.quadraticCurveTo(-3, -36, 0, -35); }, 0.9); },
  bones(c) {
    ikBlob(c, 0, 3, 20, 4.5); ikLimb(c, '#e9dfc8', [[-16, 2], [15, 1]], 2.6); for (const [x, y] of [[-17, 2], [16, 1]]) ikInk(c, '#e9dfc8', (c) => c.arc(x, y, 2.3, 0, TAU), 1.1);
    for (let i = 0; i < 4; i++) { const x = -9 + i * 6, h = 16 - Math.abs(i - 1.5) * 3, pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; pts.push([u * u * x + 2 * u * t * (x - 6) + t * t * (x + 4), u * u * 1 + 2 * u * t * (-h * 1.15) + t * t * (-h)]); } ikLimb(c, i % 2 ? '#d9cfb6' : '#efe6d2', pts, 2.1); }
    ikInk(c, '#cfc3a6', (c) => { c.moveTo(17, 4); c.quadraticCurveTo(28, 0, 25, -11); c.quadraticCurveTo(22, -3, 14, 2); c.closePath(); }, 1.2); ikTuft(c, -21, 4, 2.6);
  },
  sandrock(c) { ikBlob(c, 2, 5, 20, 5.5); nkRock(c, 0, 5, 18, 20, ['#b98c60', '#8a6240', '#d8b080']); c.strokeStyle = 'rgba(42,22,48,.34)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-17, -2); c.quadraticCurveTo(0, -6, 17, -1); c.moveTo(-13, -8); c.quadraticCurveTo(0, -11, 13, -8); c.stroke(); nkRock(c, 17, 6, 6, 6, ['#a87c54', '#7c5838', '#c8a070'], 1.2); },
  charstump(c) {
    ikBlob(c, 0, 3, 16, 4.5); ikLimb(c, '#3c3230', [[-9, 2], [-16, 4]], 2.4); ikLimb(c, '#2c2424', [[10, 2], [16, 4]], 2.2);
    const b = (c) => { c.moveTo(-11, 3); c.lineTo(-9, -12); c.lineTo(-6, -19); c.lineTo(-2, -13); c.lineTo(2, -22); c.lineTo(5, -15); c.lineTo(9, -18); c.lineTo(10, -6); c.lineTo(12, 3); c.closePath(); };
    ikFlat(c, '#3c3230', b); pkShade(c, b, (c) => { c.fillStyle = '#241c1c'; c.fillRect(3, -30, 12, 36); c.fillStyle = '#5a4a44'; c.fillRect(-12, -30, 4.5, 36); }); ikInk(c, null, b, 1.6);
    for (const [w, col] of [[2.4, 'rgba(255,120,50,.5)'], [0.9, '#ffd08a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-4, -11); c.lineTo(-2, -5); c.lineTo(-5, 0); c.moveTo(5, -10); c.lineTo(3.5, -3); c.stroke(); }
    c.strokeStyle = 'rgba(210,200,210,.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(1, -24); c.bezierCurveTo(-4, -29, 5, -32, 0, -38); c.stroke();
  },
  emberrock(c) { ikBlob(c, 2, 5, 18, 5); nkRock(c, 0, 5, 17, 19, ['#4c4442', '#2c2626', '#6a5e5a']); for (const [w, col] of [[3.4, 'rgba(255,110,40,.4)'], [1.7, '#ff7a2a'], [0.7, '#ffe0a0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-11, -1); c.lineTo(-4, -8); c.lineTo(2, -4); c.lineTo(9, -9); c.moveTo(-4, -8); c.lineTo(-6, -13); c.stroke(); } },
  ashpile(c) {
    ikBlob(c, 0, 4, 23, 4.5); const S = nkBranch([], -5, -5, -1.9, 9, 1.8, 1, mkRng(9)); nkBranch(S, 8, -4, -1.1, 8, 1.6, 0, mkRng(2)); nkTwigs(c, S, '#2e2626');
    const b = (c) => { c.moveTo(-22, 4); c.quadraticCurveTo(-11, -11, 1, -9); c.quadraticCurveTo(13, -8, 22, 4); c.closePath(); }; ikFlat(c, '#8a8286', b); pkShade(c, b, (c) => { c.fillStyle = '#5e585e'; c.beginPath(); c.ellipse(12, 2, 14, 8, 0.2, 0, TAU); c.fill(); c.fillStyle = '#a8a0a4'; c.beginPath(); c.ellipse(-6, -7, 8, 2.4, -0.2, 0, TAU); c.fill(); }); ikInk(c, null, b, 1.5);
    for (const [x, y] of [[-12, -1], [4, -4], [13, 0]]) ikFlat(c, '#ff9a4a', (c) => c.arc(x, y, 1.1, 0, TAU));
  },
  frozentree(c) {
    const S = nkBranch([], 0, 3, -Math.PI / 2, 15, 4, 3, mkRng(17)); ikFlat(c, 'rgba(190,220,245,.6)', (c) => c.ellipse(0, 3, 13, 3.2, 0, 0, TAU)); nkTwigs(c, S, '#6a7a92');
    for (const [, , x, y, w] of S) if (w < 1.9) { ikInk(c, '#f4f8ff', (c) => c.ellipse(x, y - 1, 3.6, 2, 0, 0, TAU), 0.9); if ((x * 7 | 0) % 2) ikInk(c, '#cfe6f8', (c) => { c.moveTo(x - 1, y); c.lineTo(x, y + 4.5); c.lineTo(x + 1, y); c.closePath(); }, 0.7); }
  },
  icerock(c) { ikBlob(c, 2, 5, 18, 4.5); skGem(c, -7, 5, 17, 5, NK_ICE, -0.28, 1.4); skGem(c, 11, 5, 14, 4.6, NK_ICE, 0.42, 1.4); skGem(c, 2, 5, 25, 6.4, NK_ICE, 0.06, 1.6); ikInk(c, '#f4f8ff', (c) => { c.moveTo(-16, 6); c.quadraticCurveTo(-8, 0, 0, 3); c.quadraticCurveTo(9, 0, 17, 6); c.closePath(); }, 1.2); },
  snowdrift(c) {
    ikFlat(c, 'rgba(70,90,130,.28)', (c) => c.ellipse(2, 4, 25, 5, 0, 0, TAU)); const S = nkBranch([], 13, -3, -1.2, 8, 1.6, 1, mkRng(4)); nkTwigs(c, S, '#6a5a50');
    const b = (c) => { c.moveTo(-24, 4); c.quadraticCurveTo(-17, -9, -4, -7); c.quadraticCurveTo(6, -14, 14, -6); c.quadraticCurveTo(22, -3, 24, 4); c.closePath(); }; ikFlat(c, '#f4f8ff', b); pkShade(c, b, (c) => { c.fillStyle = '#c2d2e8'; c.beginPath(); c.ellipse(10, 4, 18, 6, 0, 0, TAU); c.fill(); }); ikInk(c, null, b, 1.5); fkStar(c, -8, -2, 1.8, '#ffffff');
  },
  crystal(c) { ikBlob(c, 0, 3, 16, 4); ikInk(c, '#f2e6ea', (c) => c.ellipse(0, 3, 15, 3.4, 0, 0, TAU), 1.1); skGem(c, 2, 2, 28, 6, NK_SALT, 0.05, 1.6); skGem(c, -6, 2, 20, 5, NK_SALT, -0.3, 1.4); skGem(c, 9, 2, 16, 4.5, NK_SALT, 0.35, 1.3); skGem(c, -11, 2, 12, 4, NK_SALT, -0.6, 1.2); },
  saltrock(c) { ikBlob(c, 2, 5, 18, 5); nkRock(c, 0, 5, 17, 19, ['#8a7e86', '#5e545c', '#a89aa2']); ikInk(c, '#f6eef1', (c) => { c.moveTo(-15.5, -6); c.quadraticCurveTo(-12, -16, -3, -18); c.quadraticCurveTo(8, -19, 14.5, -8); c.quadraticCurveTo(11, -5, 8, -8); c.quadraticCurveTo(5, -3, 1, -8); c.quadraticCurveTo(-3, -4, -7, -9); c.quadraticCurveTo(-11, -3, -15.5, -6); }, 1.3); },
  deadcap(c) {
    ikBlob(c, 0, 3, 15, 4); ikLimb(c, '#b0a6b2', [[-2, 3], [-3, -8], [1, -17], [8, -19]], 3.2);
    c.save(); c.translate(9, -19); c.rotate(0.9); const cap = (c) => { c.moveTo(-10, 0); c.quadraticCurveTo(-9, -11, 0, -11.5); c.quadraticCurveTo(9, -11, 10, 0); c.lineTo(6, -2); c.lineTo(3, 1.5); c.lineTo(0, -1.5); c.lineTo(-4, 1); c.lineTo(-7, -1.5); c.closePath(); };
    ikFlat(c, '#74697e', cap); pkShade(c, cap, (c) => { c.fillStyle = '#544a60'; c.fillRect(2, -14, 10, 18); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-4, -7, 3, 1.6, -0.5, 0, TAU); c.fill(); }); ikInk(c, null, cap, 1.5); c.restore();
    ikLimb(c, '#b0a6b2', [[-10, 3], [-12, -3]], 2); ikInk(c, '#74697e', (c) => { c.moveTo(-17.5, -3); c.quadraticCurveTo(-12, -10, -6.5, -3); c.closePath(); }, 1.2);
  },
  greybloom(c) {
    ikBlob(c, 0, 3, 14, 4); ikLeaf(c, -2, -8, -1.5, 7, '#7a8478', 0.9); ikLimb(c, '#7a8478', [[0, 3], [-2, -10], [2, -20], [9, -23], [13, -19]], 2.4);
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.4; ikInk(c, k % 2 ? '#8a8094' : '#a49aae', (c) => c.arc(13 + Math.cos(a) * 6.4, -15 + Math.sin(a) * 6.4, 2.4, 0, TAU), 0.9); }
    ikInk(c, '#9a90a4', (c) => c.arc(13, -15, 6, 0, TAU), 1.4); c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = 0.9; c.beginPath(); for (let t = 0.5; t < 9; t += 0.3) { const rr = t * 6 / 10.5, px = 13 + Math.cos(t) * rr, py = -15 + Math.sin(t) * rr; t > 0.5 ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    ikInk(c, '#a49aae', (c) => c.ellipse(-9, 3, 2.6, 1.5, 0.4, 0, TAU), 0.8);
  },
  deadcoil(c) {
    ikBlob(c, 0, 3, 19, 4.5); const pts = []; for (let i = 0; i <= 44; i++) { const u = i / 44, a = u * 3 * TAU; pts.push([-15 + 29 * u + Math.sin(a) * 2.4, -4.5 - Math.cos(a) * 6 * (1 - u * 0.35) + u * 2]); }
    ikLimb(c, '#6e6680', pts, 2.6); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 0.8; c.beginPath(); for (let i = 0; i < 44; i++) if (Math.cos(i / 44 * 3 * TAU) > 0.5) { c.moveTo(pts[i][0], pts[i][1] - 0.8); c.lineTo(pts[i + 1][0], pts[i + 1][1] - 0.8); } c.stroke();
    for (const [x, y, a] of [[-9, -12, -0.5], [1, -11, 0.3]]) ikInk(c, '#9a8e98', (c) => { c.moveTo(x - 1.4, y); c.lineTo(x + Math.sin(a) * 5, y - 5); c.lineTo(x + 1.4, y); c.closePath(); }, 0.9);
    pkShard(c, 16, 4, 3, { a: '#8a8094', b: '#b4aabc' }, 1, 1.2);
  },
  deadspire(c) {
    ikBlob(c, 0, 3, 16, 4.5); skCol(c, 7, 3, 4.6, 12, 1.3); skGem(c, -4, -20, 11, 3.2, NK_DULL, 0.5, 1.2); skCol(c, -4, 3, 6, 24, 1.5);
    c.strokeStyle = IK_INK; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, -19); c.lineTo(-3.5, -13); c.lineTo(-6, -8); c.lineTo(-4, -2); c.stroke(); skGem(c, 14, 4, 6, 2, NK_DULL, 1.3, 1);
  },
  // the realms' own rock, in their dusk colours (they used the desert's sandstone before)
  duskrock(c) { ikBlob(c, 2, 5, 20, 5.5); nkRock(c, 0, 5, 18, 19, ['#75698c', '#4c4264', '#9a8eb0']); c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, -12); c.lineTo(-6, -6); c.lineTo(-9, -1); c.moveTo(8, -9); c.lineTo(10, -3); c.stroke(); nkRock(c, 17, 6, 6, 6, ['#685c80', '#443a5a', '#8a7ea2'], 1.2); },
  // ---- revived
  bloombush(c) { ikBlob(c, 0, 3, 18, 5); nkLobes(c, [[-9, -6, 8], [8, -7, 8.5], [0, -13, 9.5], [-3, -3, 8], [6, -1, 7]], '#2f7a48', '#48a05c', '#84cc7c'); for (const [x, y, col] of [[-9, -11, '#ffb0d0'], [5, -18, '#ffffff'], [10, -7, '#ffb0d0'], [-1, -5, '#ffe28a'], [-12, -2, '#ffffff']]) nkBloom(c, x, y, 2.1, col, col === '#ffe28a' ? '#ff9a5a' : '#ffd36b'); },
  bloomcactus(c) { nkCactus(c, '#58a850', '#3c8040', true); nkBloom(c, 0.5, -36, 3, '#ff7ab0', '#ffe28a'); nkBloom(c, -13.5, -26, 2.2, '#ffd36b', '#fff6d0'); nkBloom(c, 13.5, -32, 2.2, '#ff7ab0', '#ffe28a'); },
  flowerpatch(c) {
    ikFlat(c, 'rgba(46,110,66,.4)', (c) => c.ellipse(0, 2, 21, 6, 0, 0, TAU)); for (const [x, y, s] of [[-15, 3, 5], [-5, 4, 6], [6, 3, 5.4], [15, 4, 4.6], [0, 1, 4.4]]) nkGrass(c, x, y, s, '#3f9458');
    for (const [x, h, col] of [[-12, 9, '#f4a6c8'], [-4, 14, '#ffe08a'], [3, 8, '#cdb8ff'], [10, 12, '#ffffff'], [16, 7, '#f4a6c8']]) { c.strokeStyle = '#2f7a48'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, 3); c.lineTo(x + 0.6, 3 - h); c.stroke(); nkBloom(c, x + 0.6, 3 - h, 2.2, col, col === '#ffe08a' ? '#ff9a5a' : '#fff2b0'); }
  },
  mossrock(c) { ikBlob(c, 2, 5, 20, 5.5); nkRock(c, 0, 5, 18, 20, ['#8a94a0', '#5c6472', '#aab4be']); ikInk(c, '#58a850', (c) => { c.moveTo(-16, -5); c.quadraticCurveTo(-13, -15, -4, -17.5); c.quadraticCurveTo(6, -18.5, 12, -11); c.quadraticCurveTo(8, -8, 5, -11); c.quadraticCurveTo(1, -5, -4, -10); c.quadraticCurveTo(-9, -4, -16, -5); }, 1.3); ikFlat(c, '#84cc7c', (c) => c.ellipse(-5, -14, 5.5, 1.8, -0.15, 0, TAU)); nkBloom(c, 9, -13, 1.9, '#ffffff', '#ffd36b'); nkGrass(c, -18, 5, 4, '#3f9458'); },
  sproutstump(c) {
    ikBlob(c, 0, 3, 17, 5); ikLimb(c, '#7a5434', [[-9, 2], [-15, 4]], 2.6); ikLimb(c, '#5e3e28', [[9, 2], [15, 4]], 2.4);
    const b = (c) => { c.moveTo(-10.5, 3); c.lineTo(-9.5, -14); c.lineTo(9.5, -14); c.lineTo(10.5, 3); c.closePath(); }; ikFlat(c, '#8a5e3c', b); pkShade(c, b, (c) => { c.fillStyle = '#5e3e28'; c.fillRect(3, -16, 9, 20); c.fillStyle = '#a87a50'; c.fillRect(-11, -16, 3.6, 20); }); ikInk(c, null, b, 1.6);
    ikInk(c, '#d8b080', (c) => c.ellipse(0, -14, 9.8, 3.4, 0, 0, TAU), 1.4); c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, -14, 5.6, 1.8, 0, 0, TAU); c.stroke();
    for (const [x, a, l] of [[-4, -0.5, 9], [1, 0.1, 11], [5, 0.6, 8]]) ikLeaf(c, x, -15, a, l, x === 1 ? '#6cc070' : '#48a05c', 1);
    ikLimb(c, '#f4ead4', [[14, 4], [14, 0]], 2); ikInk(c, '#e8714c', (c) => { c.moveTo(9.5, 0); c.quadraticCurveTo(14, -7.5, 18.5, 0); c.closePath(); }, 1.2); ikFlat(c, '#ffffff', (c) => c.arc(13, -2.6, 0.9, 0, TAU)); ikFlat(c, '#ffffff', (c) => c.arc(15.8, -1.6, 0.7, 0, TAU));
  },
  thawtree(c) {
    ikBlob(c, 0, 3, 16, 4.5); ikLimb(c, '#7a5434', [[0, 3], [-0.5, -8], [0, -16]], 4.4); ikLimb(c, '#7a5434', [[0, -10], [7, -17]], 2.2);
    nkLobes(c, [[-8, -22, 8], [8, -23, 8.5], [0, -30, 9.5], [0, -20, 8]], '#2f7a48', '#48a05c', '#84cc7c'); for (const [x, y] of [[-9, -25], [4, -33], [10, -21], [-2, -19], [-5, -31]]) nkBloom(c, x, y, 1.6, '#ffe6f2', '#ff9ac0');
  },
  vinecrystal(c) { LDECOR_DRAW.crystal(c); pkThread(c, [[-14, 2], [-9, -5], [-2, -4], [4, -1], [8, -8], [10, -15]], '#3f9458', 1.6, 1); for (const [x, y, a] of [[-9, -5, -0.9], [0, -4, 0.7], [8, -9, -0.8]]) ikLeaf(c, x, y, a, 5, '#6cc070', 0.9); nkBloom(c, 10.5, -17, 2.2, '#ffb0d0', '#ffe28a'); },
  livecap(c) { ikBlob(c, 0, 3, 15, 4); hkGlowcap(c, -7, 3, 11, 11, SHROOM_PAL.glow, 1.1, true); hkGlowcap(c, 5, 3, 21, 16, SHROOM_PAL.glow, 1.3, true); ikTuft(c, 14, 4, 2.6); },
  candybloom(c) { ikBlob(c, 0, 3, 14, 4); fkLolli(c, -8, 3, 12, 12, FAE_PAL.bloom, 1.1, false); fkLolli(c, 4, 3, 28, 22, FAE_PAL.bloom, 1.4, false); ikTuft(c, 13, 4, 2.6); },
  livecoil(c) { ikBlob(c, 0, 3, 15, 4); pkCoil(c, 3, 3, 32, 26, XENO_PAL.glow, 1.3, false); pkJelly(c, -13, -12, 4.6, XENO_PAL.bloom, 0.9, 3); ikTuft(c, 14, 4, 2.4); },
  livespire(c) { ikBlob(c, 0, 3, 17, 4.5); skOrgan(c, 0, 3, 36, 32, STONE_PAL.spore, 1.3, false); skGem(c, -14, 4, 9, 2.6, STONE_PAL.bloom, -0.4, 1); },
});
// ---- the night totem: a carved post with a fire bowl. The flame itself is drawn live by drawTotem, so a fallen totem has none.
function nkFlame(c, x, y, k, lw) { ikInk(c, '#ffb040', (c) => { c.moveTo(x - 5.5 * k, y); c.bezierCurveTo(x - 8 * k, y - 8 * k, x - k, y - 10 * k, x - 0.5 * k, y - 18 * k); c.bezierCurveTo(x + 5 * k, y - 12 * k, x + 7.5 * k, y - 6 * k, x + 5.5 * k, y); c.quadraticCurveTo(x, y + 2.5 * k, x - 5.5 * k, y); }, lw); ikFlat(c, '#fff1c0', (c) => { c.moveTo(x - 2.4 * k, y - 0.5 * k); c.quadraticCurveTo(x - 3 * k, y - 5 * k, x + 0.4 * k, y - 9 * k); c.quadraticCurveTo(x + 3.4 * k, y - 5 * k, x + 2.6 * k, y - 0.5 * k); c.closePath(); }); }
HUB_DRAW.totem[2] = (c) => {
  ikBlob(c, 0, 0, 24, 6.5);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.06 + i * 0.147), x = Math.cos(a) * 19, y = -0.5 + Math.sin(a) * 4.2; ikInk(c, i % 2 ? '#8d88a6' : '#a6a0b8', (c) => c.ellipse(x, y, 5.6, 3.7, 0, 0, TAU), 1.3); ikFlat(c, 'rgba(255,255,255,.28)', (c) => c.ellipse(x - 1.4, y - 1.2, 2, 0.9, -0.3, 0, TAU)); }
  for (const s of [-1, 1]) { ikInk(c, s < 0 ? '#a8744a' : '#8a5a3a', (c) => { c.moveTo(s * 8, -80); c.quadraticCurveTo(s * 27, -91, s * 30, -68); c.quadraticCurveTo(s * 23, -71, s * 20, -64); c.quadraticCurveTo(s * 14, -69, s * 8, -63); c.closePath(); }, 1.6); c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(s * 11, -76); c.lineTo(s * 25, -77); c.moveTo(s * 11, -70.5); c.lineTo(s * 20, -70); c.stroke(); }
  const post = (c) => { c.moveTo(-11, -1); c.lineTo(-9.5, -84); c.quadraticCurveTo(0, -89, 9.5, -84); c.lineTo(11, -1); c.quadraticCurveTo(0, 2, -11, -1); };
  ikFlat(c, '#8a5a3a', post); pkShade(c, post, (c) => { c.fillStyle = '#5e3a26'; c.fillRect(3.6, -90, 9, 94); c.fillStyle = '#a8744a'; c.fillRect(-12, -90, 4.6, 94); c.strokeStyle = 'rgba(42,22,48,.28)'; c.lineWidth = 0.8; c.beginPath(); for (const [x, y, l] of [[-5, -8, 6], [6, -22, 7], [-6, -36, 5], [5, -50, 6], [-4, -64, 6], [6, -78, 4]]) { c.moveTo(x, y); c.lineTo(x, y - l); } c.stroke(); });
  ikInk(c, null, post, 1.8);
  for (const y of [-29, -58]) { ikInk(c, '#d9b97a', (c) => { c.moveTo(-10.9, y - 2); c.quadraticCurveTo(0, y + 0.8, 10.9, y - 2); c.lineTo(10.9, y + 2); c.quadraticCurveTo(0, y + 4.8, -10.9, y + 2); c.closePath(); }, 1.1); c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 0.7; c.beginPath(); for (let x = -8; x <= 8; x += 3.2) { c.moveTo(x - 0.8, y + 3.2 - Math.abs(x) * 0.08); c.lineTo(x + 0.8, y - 0.6 - Math.abs(x) * 0.08); } c.stroke(); }
  fkStar(c, 0, -14, 6.2, IK_INK); fkStar(c, 0, -14, 4.6, '#9ff0d8'); ikMoon(c, -0.5, -43, 5.4, '#ffd98a', 1.1); ikMoth(c, 0, -72, 0.82, 0);
  ikInk(c, '#4a3438', (c) => { c.moveTo(-13, -90); c.quadraticCurveTo(0, -77, 13, -90); c.closePath(); }, 1.6); ikInk(c, '#6a4a44', (c) => c.ellipse(0, -90, 13, 4.2, 0, 0, TAU), 1.4); ikFlat(c, '#ffb860', (c) => c.ellipse(0, -90.4, 9.6, 2.7, 0, 0, TAU));
  c.strokeStyle = IK_INK; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-25, -70); c.lineTo(-25, -63); c.stroke(); ikInk(c, '#fff1d6', (c) => { c.moveTo(-27.4, -63); c.lineTo(-22.6, -63); c.lineTo(-22.6, -55); c.lineTo(-25, -57); c.lineTo(-27.4, -55); c.closePath(); }, 1);
  ikInk(c, '#58a850', (c) => c.ellipse(-8, -3, 7, 3.2, 0, 0, TAU), 1.2); ikFlat(c, '#84cc7c', (c) => c.ellipse(-9.5, -4, 3.4, 1.2, 0, 0, TAU)); ikLeaf(c, 9, -3, 1.15, 9, '#6cc070', 1);
};
// ---- the Wild Stone: a standing stone with a rope round it and a star cut into its face
BLD_DRAW.stone[2] = (c) => {
  ikBlob(c, 0, 0, 20, 5.5);
  const b = (c) => { c.moveTo(-14, 0); c.lineTo(-15.5, -38); c.quadraticCurveTo(-13, -58, -1, -61); c.quadraticCurveTo(12.5, -59, 15, -42); c.lineTo(14, 0); c.quadraticCurveTo(0, 3, -14, 0); };
  ikFlat(c, '#8d88a6', b); pkShade(c, b, (c) => { c.fillStyle = '#5c5878'; c.fillRect(5.5, -64, 12, 68); c.fillStyle = '#aaa4c0'; c.beginPath(); c.moveTo(-16, 2); c.lineTo(-16, -40); c.quadraticCurveTo(-12, -57, -3, -60); c.lineTo(-9, 2); c.closePath(); c.fill(); });
  ikInk(c, null, b, 1.8); c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(9, -52); c.lineTo(6.5, -46); c.lineTo(9.5, -42); c.moveTo(-11, -9); c.lineTo(-8, -6); c.stroke();
  fkStar(c, 0, -39, 9, IK_INK); fkStar(c, 0, -39, 7, '#ffe28a'); ikFlat(c, '#fff8dc', (c) => c.arc(0, -39, 1.8, 0, TAU));
  ikInk(c, '#d9b97a', (c) => { c.moveTo(-15.2, -22); c.quadraticCurveTo(0, -17.6, 14.8, -22); c.lineTo(14.6, -17.6); c.quadraticCurveTo(0, -13.2, -15, -17.6); c.closePath(); }, 1.2); c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 0.7; c.beginPath(); for (let x = -12; x <= 12; x += 3.4) { c.moveTo(x - 0.9, -15.4 - Math.abs(x) * 0.12); c.lineTo(x + 0.9, -19.4 - Math.abs(x) * 0.12); } c.stroke();
  for (const x of [-7, 5]) ikInk(c, '#fff1d6', (c) => { c.moveTo(x - 2, -15.6); c.lineTo(x + 2, -15.4); c.lineTo(x + 2.6, -11.6); c.lineTo(x - 1, -11.8); c.lineTo(x + 2, -7.2); c.lineTo(x - 2.4, -8); c.lineTo(x - 2.8, -11.8); c.closePath(); }, 0.9);
  ikInk(c, '#58a850', (c) => c.ellipse(-8, -2, 9, 3, 0, 0, TAU), 1.2); ikFlat(c, '#84cc7c', (c) => c.ellipse(-10, -3, 4, 1.1, 0, 0, TAU)); ikTuft(c, 14, 1, 3);
};
// ---- each land's ground, as a seamless tile: flat washes with hard edges, ink cracks and hatch ticks, outlined pebbles,
// and the land's own marks (dune lines, ember seams, ice sheets, salt plates, fallen stars, basalt plates)
function nkBlobPts(x, y, rx, ry, rot, R, n) { const P = []; n = n || 9; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 0.72 + R() * 0.5, px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k; P.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]); } return P; }
function nkBlobPath(c, P) { const n = P.length; c.beginPath(); c.moveTo((P[0][0] + P[n - 1][0]) / 2, (P[0][1] + P[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const q = P[i], r = P[(i + 1) % n]; c.quadraticCurveTo(q[0], q[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); } c.closePath(); }
function inkLandGround(key) {
  SPR.grounds = SPR.grounds || {};
  if (SPR.grounds[key]) return SPR.grounds[key];
  const def = key === 'vale' ? VALE.ground : LANDS[key].ground, R = mkRng(977 + key.charCodeAt(0) * 31 + key.length * 7), res = 2, cv = mkCanvas(TILE * res, TILE * res), c = cv.getContext('2d'), INK = '42,22,48';
  c.scale(res, res); c.fillStyle = def.base; c.fillRect(0, 0, TILE, TILE); c.lineCap = 'round'; c.lineJoin = 'round';
  // draws fn at every copy of the tile that a thing of radius r at (x, y) can reach, so the tile repeats without a seam
  const wrap = (x, y, r, fn) => { for (const ox of [-TILE, 0, TILE]) { if (x + ox + r < 0 || x + ox - r > TILE) continue; for (const oy of [-TILE, 0, TILE]) { if (y + oy + r < 0 || y + oy - r > TILE) continue; c.save(); c.translate(ox, oy); fn(); c.restore(); } } };
  for (let i = 0; i < 16; i++) { const x = R() * TILE, y = R() * TILE, rx = 46 + R() * 86, P = nkBlobPts(x, y, rx, rx * (0.42 + R() * 0.36), R() * 3, R), col = def.blot[i % def.blot.length]; wrap(x, y, rx * 1.3, () => { c.globalAlpha = 0.5; c.fillStyle = col; nkBlobPath(c, P); c.fill(); c.globalAlpha = 1; }); }
  for (let i = 0; i < 12; i++) { const x = R() * TILE, y = R() * TILE, rx = 14 + R() * 26, P = nkBlobPts(x, y, rx, rx * (0.4 + R() * 0.3), R() * 3, R, 7), col = def.blot[(i + 1) % def.blot.length]; wrap(x, y, rx * 1.3, () => { c.globalAlpha = 0.7; c.fillStyle = col; nkBlobPath(c, P); c.fill(); c.globalAlpha = 1; }); }
  if (def.hex) {   // salt plates with ink seams
    const cols = 11, rows = 12, dx = TILE / cols, dy = TILE / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const cx = (i + (j % 2) * 0.5) * dx, cy = j * dy, rad = dx * 0.56, sh = R(), pts = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3, rj = rad * (0.84 + R() * 0.12); pts.push([cx + Math.cos(a) * rj, cy + Math.sin(a) * rj * 0.92]); }
      wrap(cx, cy, rad * 1.2, () => { c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fillStyle = sh < 0.5 ? 'rgba(240,230,234,.2)' : 'rgba(150,132,144,.16)'; c.fill(); c.strokeStyle = `rgba(${INK},.3)`; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = 'rgba(255,250,252,.3)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(pts[3][0] + 1, pts[3][1] + 1.4); c.lineTo(pts[4][0], pts[4][1] + 1.6); c.lineTo(pts[5][0] - 1, pts[5][1] + 1.4); c.stroke(); }); }
  }
  if (def.ripple) for (let i = 0; i < 40; i++) {   // dune lines
    const x = R() * TILE, y = R() * TILE, L = 50 + R() * 100, a = (R() - 0.5) * 0.4, amp = 3 + R() * 4, line = (dy) => { c.beginPath(); for (let k = 0; k <= 12; k++) { const f = k / 12, px = x + Math.cos(a) * L * f, py = y + dy + Math.sin(a) * L * f + Math.sin(f * 6) * amp; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); };
    wrap(x + L / 2, y, L, () => { c.strokeStyle = `rgba(${INK},.26)`; c.lineWidth = 1.5; line(0); c.strokeStyle = 'rgba(232,200,150,.22)'; c.lineWidth = 1.2; line(2.2); });
  }
  if (def.ice) for (let i = 0; i < 14; i++) {   // sheets of ice
    const x = R() * TILE, y = R() * TILE, rx = 22 + R() * 44, ry = rx * (0.4 + R() * 0.3), rot = R() * 3, P = nkBlobPts(x, y, rx, ry, rot, R, 8);
    wrap(x, y, rx * 1.3, () => { c.fillStyle = 'rgba(190,218,242,.5)'; nkBlobPath(c, P); c.fill(); c.strokeStyle = `rgba(${INK},.2)`; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - rx * 0.4, y - ry * 0.1); c.lineTo(x + rx * 0.1, y - ry * 0.4); c.moveTo(x - rx * 0.1, y + ry * 0.2); c.lineTo(x + rx * 0.25, y); c.stroke(); });
  }
  if (key === 'stone') for (let i = 0; i < 26; i++) {   // basalt plates showing through
    const x = R() * TILE, y = R() * TILE, r = 9 + R() * 10, a0 = R(), dk = R() < 0.5;
    wrap(x, y, r * 1.2, () => { c.beginPath(); for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.7; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fillStyle = dk ? 'rgba(20,14,16,.26)' : 'rgba(120,96,90,.2)'; c.fill(); c.strokeStyle = `rgba(${INK},.34)`; c.lineWidth = 1.2; c.stroke(); });
  }
  const crackN = Math.round(42 * (def.crack || 0));
  for (let i = 0; i < crackN; i++) {
    const pts = []; let x = R() * TILE, y = R() * TILE, a = R() * TAU; const x0 = x, y0 = y; pts.push([x, y]);
    for (let k = 0; k < 4 + R() * 5; k++) { a += (R() - 0.5) * 1.3; const l = 6 + R() * 14; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); }
    const br = R() < 0.6 ? Math.floor(R() * (pts.length - 1)) : -1, bA = a + (R() < 0.5 ? 1 : -1) * (0.8 + R() * 0.6);
    const line = (lw, col, o) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0] + o, q[1] + o) : c.moveTo(q[0] + o, q[1] + o))); c.stroke(); if (br >= 0) { const q = pts[br]; c.beginPath(); c.moveTo(q[0] + o, q[1] + o); c.lineTo(q[0] + o + Math.cos(bA) * 12, q[1] + o + Math.sin(bA) * 12); c.stroke(); } };
    wrap(x0, y0, 130, () => { if (def.ember) { line(4.4, 'rgba(255,110,40,.16)', 0); line(2.6, `rgba(${INK},.6)`, 0); line(1.3, 'rgba(255,140,60,.8)', 0); line(0.5, 'rgba(255,226,160,.8)', 0); } else { line(1.7, `rgba(${INK},.4)`, 0); line(0.7, 'rgba(255,255,255,.1)', 1); } });
  }
  for (let i = 0; i < 110; i++) {   // hatch: two or three short ink ticks together
    const x = R() * TILE, y = R() * TILE, a = -0.6 + (R() - 0.5) * 0.5, n = 2 + (R() < 0.4 ? 1 : 0), l = 3.5 + R() * 4;
    wrap(x, y, 14, () => { c.strokeStyle = `rgba(${INK},.2)`; c.lineWidth = 1.1; c.beginPath(); for (let k = 0; k < n; k++) { const ox = k * 3.2, oy = k * 1.1; c.moveTo(x + ox, y + oy); c.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); } c.stroke(); });
  }
  for (let i = 0; i < 320; i++) { const x = R() * TILE, y = R() * TILE, r = 0.6 + R() * 1.2, col = def.speck[i % def.speck.length]; wrap(x, y, 3, () => { c.fillStyle = col; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }); }
  const tufts = { vale: 34, desert: 26, hollow: 18, fae: 18, xeno: 8, stone: 4, ash: 6, frost: 6, salt: 0 }[key] || 0;
  for (let i = 0; i < tufts; i++) { const x = R() * TILE, y = R() * TILE, s = 3 + R() * 3, lean = (R() - 0.5) * 2; wrap(x, y, 10, () => { c.strokeStyle = def.speck[1]; c.globalAlpha = 0.9; c.lineWidth = 1.3; c.beginPath(); for (const d of [-1, 0, 1]) { c.moveTo(x + d * s * 0.4, y); c.quadraticCurveTo(x + d * s * 0.7, y - s * 0.7, x + d * s + lean, y - s * (1.5 - Math.abs(d) * 0.4)); } c.stroke(); c.globalAlpha = 1; }); }
  if (key === 'xeno') for (let i = 0; i < 30; i++) { const x = R() * TILE, y = R() * TILE, r = 1.6 + R() * 2; wrap(x, y, 5, () => { c.globalAlpha = 0.55; fkStar(c, x, y, r, def.speck[2]); c.globalAlpha = 1; }); }
  if (key === 'fae') for (let i = 0; i < 22; i++) { const x = R() * TILE, y = R() * TILE, r = 3 + R() * 3, d = R() < 0.5 ? 1 : -1; wrap(x, y, 8, () => { c.strokeStyle = `rgba(${INK},.22)`; c.lineWidth = 1.1; c.beginPath(); for (let t = 0; t < 7; t += 0.35) { const rr = r * (1 - t / 9), px = x + Math.cos(t * d) * rr, py = y + Math.sin(t * d) * rr * 0.7; t ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }); }
  if (key === 'hollow') for (let i = 0; i < 20; i++) { const x = R() * TILE, y = R() * TILE, r = 1.8 + R() * 1.6; wrap(x, y, 6, () => { c.fillStyle = 'rgba(176,166,178,.5)'; c.fillRect(x - 0.6, y - r, 1.2, r); c.fillStyle = def.speck[2]; c.beginPath(); c.moveTo(x - r, y - r); c.quadraticCurveTo(x, y - r * 2.1, x + r, y - r); c.closePath(); c.fill(); c.strokeStyle = `rgba(${INK},.4)`; c.lineWidth = 0.8; c.stroke(); }); }
  for (let i = 0; i < 30; i++) {   // pebbles
    const x = R() * TILE, y = R() * TILE, r = 2.2 + R() * 3.6, rot = (R() - 0.5) * 0.8, col = def.speck[i % 2 ? 0 : 2];
    wrap(x, y, 9, () => { c.fillStyle = 'rgba(20,10,30,.22)'; c.beginPath(); c.ellipse(x + 1, y + r * 0.5, r * 1.05, r * 0.4, 0, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * 0.66, rot, 0, TAU); c.fill(); c.strokeStyle = `rgba(${INK},.62)`; c.lineWidth = 1.1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.24, r * 0.36, r * 0.16, rot, 0, TAU); c.fill(); });
  }
  SPR.grounds[key] = { cv, res };
  return SPR.grounds[key];
}
REVIVE.duskrock = 'mossrock';
for (const k of ['hollow', 'fae', 'xeno', 'stone']) LANDS[k].decor = LANDS[k].decor.map((d) => (d === 'sandrock' ? 'duskrock' : d));
