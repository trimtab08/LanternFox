// ---------- art for the new gloom (unit coordinates: the body fits in a circle of radius 1, facing right) ----------
const GLOOM_BODY = ['#6a5296', '#3a2858', '#241838'];
function socket(c, x, y, rx, ry) { c.fillStyle = '#0b0512'; ell(c, x, y, rx, ry); c.fill(); }
Object.assign(ENEMY_DRAW, {
  puffbloat(c, f) {
    const s = f ? 1.05 : 1;
    shade(c, 0, 0.92, 0.9, 0.22);
    c.fillStyle = '#2f2148'; for (const x of [-0.5, -0.15, 0.2, 0.55]) { ell(c, x, 0.86, 0.13, 0.1); c.fill(); }
    c.fillStyle = grad(c, 0, -1, 0, 0.9, ['#7a5aa8', '#4a3270', '#2a1a40']); ell(c, 0, 0.02, 0.98 * s, 0.86 * s); c.fill();
    // glowing spore blisters that burst
    for (const [x, y, r] of [[-0.55, -0.35, 0.16], [0.6, -0.2, 0.13], [-0.1, -0.68, 0.14], [0.35, 0.42, 0.12], [-0.62, 0.3, 0.1]]) { c.fillStyle = '#c8d84a'; circ(c, x, y, r * s); c.fill(); c.fillStyle = '#fff6a0'; circ(c, x - r * 0.3, y - r * 0.3, r * 0.35 * s); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; ell(c, -0.38, -0.5, 0.3, 0.14, -0.5); c.fill();
    socket(c, -0.3, -0.05, 0.2, 0.22); socket(c, 0.3, -0.05, 0.2, 0.22);
    c.fillStyle = '#0b0512'; c.beginPath(); c.moveTo(-0.28, 0.3); c.quadraticCurveTo(0, 0.5, 0.28, 0.3); c.quadraticCurveTo(0, 0.38, -0.28, 0.3); c.fill();
  },
  boar(c) {
    shade(c, 0, 0.92, 0.95, 0.2);
    c.fillStyle = '#241838'; for (const x of [-0.6, -0.3, 0.25, 0.5]) c.fillRect(x - 0.08, 0.35, 0.16, 0.55);
    c.fillStyle = grad(c, 0, -0.8, 0, 0.6, GLOOM_BODY); ell(c, -0.12, 0.08, 0.82, 0.55); c.fill();
    // a ridge of thorns down its back
    c.fillStyle = '#ff6a5a'; for (let i = 0; i < 6; i++) { const x = -0.8 + i * 0.26, y = -0.4 - Math.sin(i / 5 * Math.PI) * 0.12; tri(c, x - 0.1, y + 0.08, x + 0.1, y + 0.08, x + 0.02, y - 0.32); c.fill(); }
    c.fillStyle = grad(c, 0.4, -0.5, 0.4, 0.5, GLOOM_BODY); ell(c, 0.6, 0.0, 0.42, 0.38); c.fill();
    c.fillStyle = '#4a3270'; ell(c, 0.95, 0.12, 0.16, 0.13); c.fill();
    c.fillStyle = '#f4ecd8'; c.beginPath(); c.moveTo(0.86, 0.22); c.quadraticCurveTo(1.05, 0.2, 1.08, -0.05); c.quadraticCurveTo(0.98, 0.14, 0.82, 0.28); c.fill();
    c.fillStyle = '#2f2148'; tri(c, 0.42, -0.25, 0.5, -0.62, 0.62, -0.3); c.fill();
    socket(c, 0.5, -0.25, 0.14, 0.13); socket(c, 0.78, -0.22, 0.12, 0.11);
  },
  weaver(c, f) {
    shade(c, 0, 0.9, 0.9, 0.2);
    c.strokeStyle = '#241838'; c.lineWidth = 0.12; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const a = -0.5 + i * 0.36 + (f && i % 2 ? 0.12 : 0), kx = s * Math.cos(a), ky = Math.sin(a);
      c.beginPath(); c.moveTo(s * 0.25, 0.1); c.quadraticCurveTo(s * 0.7 + kx * 0.2, -0.45 + ky * 0.3, s * (0.95 + i * 0.03), 0.75 + ky * 0.1); c.stroke();
    }
    c.fillStyle = grad(c, 0, -0.6, 0, 0.6, GLOOM_BODY); ell(c, 0, 0.25, 0.48, 0.42); c.fill();
    c.fillStyle = '#c8ff60'; c.globalAlpha = 0.5; tri(c, -0.12, 0.2, 0.12, 0.2, 0, 0.5); c.fill(); c.globalAlpha = 1;
    c.fillStyle = grad(c, 0, -0.7, 0, 0, ['#7a62a8', '#3a2858']); ell(c, 0, -0.32, 0.34, 0.28); c.fill();
    socket(c, -0.18, -0.25, 0.1, 0.1); socket(c, 0.18, -0.25, 0.1, 0.1); socket(c, -0.08, -0.45, 0.07, 0.07); socket(c, 0.08, -0.45, 0.07, 0.07);
    c.fillStyle = '#e8ffd0'; c.fillRect(-0.02, 0.62, 0.04, 0.35);
  },
  shade(c) {
    c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 0.92, 0.6, 0.14); c.fill();
    c.fillStyle = grad(c, 0, -1, 0, 0.9, ['rgba(120,130,220,.95)', 'rgba(60,60,140,.85)', 'rgba(30,24,70,0)']);
    c.beginPath(); c.moveTo(-0.7, -0.1); c.bezierCurveTo(-0.75, -1.05, 0.75, -1.05, 0.7, -0.1);
    c.quadraticCurveTo(0.7, 0.5, 0.45, 0.9); c.quadraticCurveTo(0.25, 0.55, 0.1, 0.95); c.quadraticCurveTo(-0.08, 0.55, -0.3, 0.9); c.quadraticCurveTo(-0.55, 0.5, -0.7, -0.1); c.fill();
    c.fillStyle = 'rgba(200,210,255,.22)'; ell(c, -0.3, -0.6, 0.25, 0.12, -0.5); c.fill();
    socket(c, -0.28, -0.2, 0.18, 0.2); socket(c, 0.28, -0.2, 0.18, 0.2);
  },
  mender(c) {
    c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 0.95, 0.55, 0.14); c.fill();
    // a hooded mender floating over the ground, with a green rune and a crooked staff
    c.strokeStyle = '#5a4a3a'; c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.7, 0.85); c.lineTo(0.62, -0.7); c.stroke();
    c.fillStyle = '#7dffb0'; circ(c, 0.62, -0.78, 0.13); c.fill(); c.fillStyle = '#e0fff0'; circ(c, 0.6, -0.8, 0.05); c.fill();
    c.fillStyle = grad(c, 0, -1, 0, 0.8, GLOOM_BODY);
    c.beginPath(); c.moveTo(0, -1); c.quadraticCurveTo(0.5, -0.85, 0.52, -0.2); c.lineTo(0.6, 0.65); c.quadraticCurveTo(0.3, 0.5, 0, 0.75); c.quadraticCurveTo(-0.3, 0.5, -0.6, 0.65); c.lineTo(-0.52, -0.2); c.quadraticCurveTo(-0.5, -0.85, 0, -1); c.fill();
    c.fillStyle = '#140c22'; ell(c, 0, -0.42, 0.34, 0.3); c.fill();
    c.strokeStyle = '#7dffb0'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.4); c.moveTo(-0.15, 0.2); c.lineTo(0.15, 0.2); c.stroke(); c.beginPath(); c.arc(0, 0.2, 0.2, 0, TAU); c.stroke();
    socket(c, -0.2, -0.42, 0.1, 0.1); socket(c, 0.2, -0.42, 0.1, 0.1);
  },
  rootworm(c) {
    shade(c, 0, 0.88, 0.8, 0.2);
    // the hole it burst from, and a segmented body rearing up with a toothy mouth
    c.fillStyle = '#3a2618'; ell(c, 0, 0.78, 0.72, 0.22); c.fill(); c.fillStyle = '#7a5434'; for (const [x, y] of [[-0.6, 0.74], [0.55, 0.7], [-0.3, 0.9], [0.3, 0.92]]) { circ(c, x, y, 0.1); c.fill(); }
    for (let i = 0; i < 4; i++) { const y = 0.6 - i * 0.32, w = 0.42 - i * 0.03; c.fillStyle = i % 2 ? '#4a3270' : '#5a4084'; ell(c, Math.sin(i * 0.8) * 0.08, y, w, 0.22); c.fill(); }
    c.fillStyle = grad(c, 0, -1, 0, -0.3, ['#7a62a8', '#4a3270']); ell(c, 0.05, -0.55, 0.4, 0.38); c.fill();
    c.fillStyle = '#140c22'; ell(c, 0.05, -0.78, 0.26, 0.16); c.fill();
    c.fillStyle = '#f4ecd8'; for (let i = 0; i < 5; i++) { const x = -0.15 + i * 0.08; tri(c, x - 0.035, -0.88, x + 0.035, -0.88, x, -0.76); c.fill(); }
    socket(c, -0.22, -0.55, 0.11, 0.11); socket(c, 0.22, -0.55, 0.11, 0.11);
  },
});
// icons for the "New gloom" introductions
for (const t of ['puffbloat', 'boar', 'weaver', 'shade', 'mender', 'rootworm']) ICON_DRAW['gl_' + t] = (c) => { c.save(); c.scale(17, 17); ENEMY_DRAW[t](c, 0); const d = ENEMIES[t]; for (const [x, y, s] of d.eyes) { c.fillStyle = d.eye; circ(c, x, y, s * 0.8); c.fill(); } c.restore(); };
// icons for the new powers
Object.assign(ICON_DRAW, {
  quills(c) { c.fillStyle = '#8a6a4a'; ell(c, 0, 4, 12, 9); c.fill(); c.fillStyle = '#e8dcc4'; for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; c.save(); c.translate(Math.cos(a) * 10, 4 + Math.sin(a) * 8); c.rotate(a); tri(c, 0, -1.6, 0, 1.6, 9, 0); c.fill(); c.restore(); } c.fillStyle = '#d8b088'; ell(c, 8, 8, 6, 5); c.fill(); c.fillStyle = '#1a1010'; circ(c, 10, 6, 1.4); c.fill(); circ(c, 14, 9, 1.2); c.fill(); },
  quillstorm(c) { for (const [r, o] of [[18, 0], [11, 0.2]]) for (let i = 0; i < 12; i++) { const a = o + i * TAU / 12; c.save(); c.rotate(a); c.translate(r, 0); c.fillStyle = r > 12 ? '#ffd36b' : '#e8dcc4'; tri(c, -4, -1.6, -4, 1.6, 5, 0); c.fill(); c.restore(); } c.fillStyle = '#8a6a4a'; circ(c, 0, 0, 6); c.fill(); },
  moss(c) { c.fillStyle = '#3f6a3a'; ell(c, 0, 6, 19, 10); c.fill(); c.fillStyle = '#7fc05a'; for (let i = 0; i < 9; i++) { const a = i * 2.4, d = (i % 3) * 5 + 3; ell(c, Math.cos(a) * d, 6 + Math.sin(a) * d * 0.55, 5, 3, a); c.fill(); } c.strokeStyle = '#c8f0a0'; c.lineWidth = 1; ell(c, 0, 6, 19, 10); c.stroke(); },
  bog(c) { ICON_DRAW.moss(c); for (const [x, y, col] of [[-9, 2, '#ff9cc8'], [6, 0, '#ffe28a'], [0, 10, '#ff9cc8'], [11, 8, '#fff']]) flower(c, x, y, 3, col, '#fff6d0'); c.strokeStyle = '#6a4a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -10); c.quadraticCurveTo(-8, -2, -12, 4); c.stroke(); },
  owl(c) { c.fillStyle = '#c89a68'; ell(c, -12, 2, 11, 5, -0.4); c.fill(); ell(c, 12, 2, 11, 5, 0.4); c.fill(); c.fillStyle = '#d8b088'; ell(c, 0, 4, 9, 12); c.fill(); c.fillStyle = '#fff6ea'; c.beginPath(); c.moveTo(0, -5); c.bezierCurveTo(-10, -9, -10, 6, 0, 7); c.bezierCurveTo(10, 6, 10, -9, 0, -5); c.fill(); c.fillStyle = '#1a1010'; circ(c, -3.4, -0.5, 1.8); c.fill(); circ(c, 3.4, -0.5, 1.8); c.fill(); c.fillStyle = '#e8a040'; tri(c, -1.3, 2, 1.3, 2, 0, 4.6); c.fill(); },
  parliament(c) { c.save(); c.translate(-10, 6); c.scale(0.6, 0.6); ICON_DRAW.owl(c); c.restore(); c.save(); c.translate(10, 6); c.scale(0.6, 0.6); ICON_DRAW.owl(c); c.restore(); c.save(); c.translate(0, -6); c.scale(0.75, 0.75); ICON_DRAW.owl(c); c.restore(); },
  sentry(c) { c.fillStyle = '#6a4a30'; ell(c, 0, 14, 10, 3.5); c.fill(); c.strokeStyle = '#7a5a34'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(-3, 2, 0, -8); c.stroke(); c.fillStyle = '#6fbf5a'; ell(c, -8, -2, 8, 4, -0.5); c.fill(); ell(c, 8, -5, 8, 4, 0.5); c.fill(); c.fillStyle = '#c8ff8c'; circ(c, 0, -11, 5); c.fill(); c.fillStyle = '#a6e36b'; for (const [x, y] of [[13, -14], [18, -18]]) { ell(c, x, y, 3, 2, -0.7); c.fill(); } },
  elder(c) { c.fillStyle = '#5a3e26'; c.beginPath(); c.moveTo(-6, 16); c.quadraticCurveTo(-4, 0, -3, -6); c.lineTo(3, -6); c.quadraticCurveTo(4, 0, 6, 16); c.closePath(); c.fill(); c.fillStyle = '#3f8a55'; circ(c, 0, -10, 12); c.fill(); c.fillStyle = '#5aa86a'; circ(c, -5, -13, 6); c.fill(); c.fillStyle = '#c8ff8c'; for (const [x, y] of [[-6, -8], [5, -12], [0, -16]]) { circ(c, x, y, 2.4); c.fill(); } },
  hide(c) { c.fillStyle = '#6a4a34'; c.beginPath(); c.moveTo(-16, 8); c.quadraticCurveTo(0, -20, 16, 8); c.closePath(); c.fill(); c.fillStyle = '#e8dcc4'; for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.9 + i * 0.3; c.save(); c.translate(Math.cos(a) * 11, 6 + Math.sin(a) * 13); c.rotate(a); tri(c, 0, -1.5, 0, 1.5, 7, 0); c.fill(); c.restore(); } },
  boots(c) { c.fillStyle = '#6a4a30'; c.beginPath(); c.moveTo(-8, -12); c.lineTo(3, -12); c.lineTo(3, 4); c.lineTo(14, 6); c.quadraticCurveTo(16, 14, 10, 14); c.lineTo(-8, 14); c.closePath(); c.fill(); c.fillStyle = '#7fc05a'; for (const [x, y] of [[-6, -12], [-1, -13], [2, -11], [-4, 12], [6, 12]]) { ell(c, x, y, 4, 2.4); c.fill(); } },
  feather(c) { c.save(); c.rotate(-0.6); c.fillStyle = '#d8b088'; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(9, -4, 0, 18); c.quadraticCurveTo(-9, -4, 0, -20); c.fill(); c.strokeStyle = '#8a6a48'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 20); c.stroke(); c.strokeStyle = '#fff6ea'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, -10 + i * 6); c.lineTo(5, -14 + i * 6); c.stroke(); } c.restore(); },
  sap(c) { c.fillStyle = '#ffb84a'; c.beginPath(); c.moveTo(0, -18); c.bezierCurveTo(12, -2, 12, 14, 0, 14); c.bezierCurveTo(-12, 14, -12, -2, 0, -18); c.fill(); c.fillStyle = '#fff2b0'; ell(c, -4, 2, 3, 5, -0.3); c.fill(); },
  glowmoss(c) { c.fillStyle = '#2f5a3a'; ell(c, 0, 8, 18, 9); c.fill(); c.fillStyle = '#6ff0b0'; for (let i = 0; i < 10; i++) { const a = i * 2.4, d = (i % 3) * 5 + 2; circ(c, Math.cos(a) * d, 6 + Math.sin(a) * d * 0.5, 2.6); c.fill(); } c.fillStyle = 'rgba(160,255,210,.35)'; circ(c, 0, 2, 16); c.fill(); },
  luckyacorn(c) { c.fillStyle = '#c8803a'; ell(c, 0, 4, 10, 12); c.fill(); c.fillStyle = '#6a4a2a'; c.beginPath(); c.moveTo(-12, -4); c.quadraticCurveTo(0, -16, 12, -4); c.quadraticCurveTo(0, -1, -12, -4); c.fill(); c.fillStyle = '#ffd36b'; star(c, 0, 5, 5, 2.2, 5); c.fill(); },
});
// Wild Card icons for the new cards
Object.assign(ICON_DRAW, {
  wc_nest(c) { cardSymbol(c, '#c8ff60'); c.strokeStyle = 'rgba(230,255,200,.8)'; c.lineWidth = 1; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); c.stroke(); } for (const r of [5, 9]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.fillStyle = '#3a2858'; circ(c, 0, 0, 3.4); c.fill(); },
  wc_burrow(c) { cardSymbol(c, '#c89060'); c.fillStyle = '#5a3a24'; ell(c, 0, 9, 11, 4); c.fill(); c.save(); c.translate(0, 2); c.scale(9, 9); ENEMY_DRAW.rootworm(c, 0); c.restore(); },
  wc_menders(c) { cardSymbol(c, '#7dffb0'); c.save(); c.scale(9, 9); ENEMY_DRAW.mender(c, 0); c.restore(); },
  wc_glass(c) { cardSymbol(c, '#bfe8ff'); c.strokeStyle = '#bfe8ff'; c.lineWidth = 2; rrect(c, -7, -10, 14, 18, 3); c.stroke(); c.fillStyle = 'rgba(191,232,255,.35)'; rrect(c, -7, -10, 14, 18, 3); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-4, -6); c.lineTo(1, 0); c.lineTo(-2, 4); c.stroke(); c.fillStyle = '#ffe28a'; circ(c, 0, -1, 2.6); c.fill(); },
  wc_festival(c) { cardSymbol(c, '#ffe28a'); for (const [x, y, col] of [[-6, -8, '#ffe28a'], [6, -4, '#7fe8ff'], [-2, 5, '#ff9cc8'], [7, 9, '#a6e36b']]) { c.fillStyle = col; circ(c, x, y, 2.6); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; circ(c, x, y, 5); c.fill(); } },
  wc_blazer(c) { cardSymbol(c, '#ffb070'); c.strokeStyle = '#ffb070'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 9, 0.4, TAU - 0.2); c.stroke(); c.fillStyle = '#ffe28a'; star(c, 9, -2, 4, 1.8, 4); c.fill(); },
  wc_perfect(c) { cardSymbol(c, '#fff2c0'); c.strokeStyle = '#fff2c0'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.stroke(); c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); c.fillStyle = '#ffd36b'; star(c, 0, 0, 3.6, 1.6, 5); c.fill(); },
  wc_seedstorm(c) { cardSymbol(c, '#a6e36b'); c.fillStyle = '#a6e36b'; for (const [x, y, a] of [[-6, -8, 0.5], [4, -6, -0.4], [-3, 2, 0.8], [7, 6, -0.2], [-7, 9, 0.3]]) { ell(c, x, y, 3.4, 2.2, a); c.fill(); } c.strokeStyle = '#3f8a55'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(-2, 6, 2, 0); c.stroke(); },
});
