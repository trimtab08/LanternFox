// ---------- procedural art ----------
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.abs(r), 0, TAU); }
function tri(c, a, b, d, e, f, g) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.closePath(); }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function eyeDot(c, x, y, r) {
  c.fillStyle = '#1b1020'; ell(c, x, y, r * 0.86, r); c.fill();
  c.fillStyle = '#fff'; circ(c, x + r * 0.32, y - r * 0.38, r * 0.4); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; circ(c, x - r * 0.3, y + r * 0.35, r * 0.18); c.fill();
}
function shade(c, x, y, rx, ry) { c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, x, y, rx, ry); c.fill(); }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }

// ---- critters (players). drawn facing right, ~52 units tall, feet at y=21 ----
const CRITTER_DRAW = {
  kit(c) { drawFoxRig(c, { still: true }); },   // the animated fox (03n_foxrig.js) in its standing pose
  bramble(c) {
    shade(c, 0, 22, 16, 4);
    c.fillStyle = '#4a3324';
    for (let i = 0; i <= 13; i++) {
      const a = Math.PI * 0.78 + (i / 13) * Math.PI * 1.1;
      const x0 = Math.cos(a - 0.17) * 12, y0 = 5 + Math.sin(a - 0.17) * 12, x1 = Math.cos(a + 0.17) * 12, y1 = 5 + Math.sin(a + 0.17) * 12;
      const xs = Math.cos(a) * 25, ys = 5 + Math.sin(a) * 23;
      tri(c, x0, y0, xs, ys, x1, y1); c.fill();
    }
    c.fillStyle = '#6b4a33';
    for (let i = 0; i <= 11; i++) {
      const a = Math.PI * 0.84 + (i / 11) * Math.PI * 1.0;
      tri(c, Math.cos(a - 0.2) * 11, 5 + Math.sin(a - 0.2) * 11, Math.cos(a) * 20, 5 + Math.sin(a) * 18, Math.cos(a + 0.2) * 11, 5 + Math.sin(a + 0.2) * 11); c.fill();
    }
    c.fillStyle = grad(c, 0, -8, 0, 20, ['#7a5640', '#5b3d2b']); ell(c, -1, 7, 15, 13); c.fill();
    c.fillStyle = '#f2d2b0'; ell(c, 8, 7, 10, 9); c.fill();
    c.fillStyle = '#e8bf98'; ell(c, 15, 8, 5, 3.6); c.fill();
    c.fillStyle = '#2a1812'; circ(c, 19.5, 7.4, 2); c.fill();
    eyeDot(c, 9, 2, 2.4); eyeDot(c, 15, 1.5, 2);
    c.fillStyle = '#e9b48d'; circ(c, 3, -4, 3); c.fill();
    c.fillStyle = 'rgba(255,110,120,.5)'; ell(c, 6, 9, 2.6, 1.5); c.fill();
    c.fillStyle = '#3a2418'; ell(c, -5, 20.5, 4.5, 2.4); c.fill(); ell(c, 7, 20.5, 4.5, 2.4); c.fill();
  },
  pip(c) {
    shade(c, 0, 22, 15, 4);
    c.fillStyle = grad(c, 0, -20, 0, 22, ['#93a8cc', '#62759c']);
    tri(c, -12, -11, -15, -25, -4, -15); c.fill(); tri(c, 10, -15, 15, -26, 15, -9); c.fill();
    ell(c, 0, 2, 15.5, 19); c.fill();
    c.fillStyle = '#4f6087'; ell(c, -12, 6, 5, 11, 0.2); c.fill();
    c.fillStyle = '#e9e0cc'; ell(c, 2, 8, 9, 10); c.fill();
    c.strokeStyle = '#b8ac93'; c.lineWidth = 1.2;
    for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 4 - 1.5, 4 + r * 5); c.lineTo(i * 4, 5.5 + r * 5); c.lineTo(i * 4 + 1.5, 4 + r * 5); c.stroke(); }
    c.fillStyle = '#c4d2ea'; ell(c, -3, -7, 7, 6.5); c.fill(); ell(c, 8, -7, 7, 6.5); c.fill();
    c.fillStyle = '#ffcb3a'; circ(c, -3, -7, 4.6); c.fill(); circ(c, 8, -7, 4.6); c.fill();
    c.fillStyle = '#1b1020'; circ(c, -2.3, -7, 2.6); c.fill(); circ(c, 8.7, -7, 2.6); c.fill();
    c.fillStyle = '#fff'; circ(c, -1.4, -8.2, 1.1); c.fill(); circ(c, 9.6, -8.2, 1.1); c.fill();
    c.fillStyle = '#f0993a'; tri(c, 1.8, -3, 5.2, -3, 3.4, 1.6); c.fill();
    c.fillStyle = '#e08a2e'; ell(c, -5, 20.5, 4, 2.2); c.fill(); ell(c, 6, 20.5, 4, 2.2); c.fill();
  },
  moss(c) {
    shade(c, 0, 22, 17, 4);
    c.fillStyle = grad(c, 0, -14, 0, 22, ['#7fd46e', '#4c9e4f']);
    ell(c, 0, 9, 18, 12.5); c.fill();
    circ(c, -6, -5, 7); c.fill(); circ(c, 9, -5, 7); c.fill();
    c.fillStyle = '#f1f0b8'; ell(c, 3, 13, 11, 7); c.fill();
    c.fillStyle = '#fff'; circ(c, -6, -6, 4.8); c.fill(); circ(c, 9, -6, 4.8); c.fill();
    c.fillStyle = '#1b1020'; circ(c, -5, -6, 2.9); c.fill(); circ(c, 10, -6, 2.9); c.fill();
    c.fillStyle = '#fff'; circ(c, -4.2, -7.2, 1); c.fill(); circ(c, 10.8, -7.2, 1); c.fill();
    c.strokeStyle = '#2b5e31'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3, 5); c.quadraticCurveTo(4, 10, 13, 4); c.stroke();
    c.fillStyle = 'rgba(255,120,130,.5)'; ell(c, -7, 5, 2.6, 1.5); c.fill(); ell(c, 14, 4, 2.4, 1.4); c.fill();
    c.strokeStyle = '#3e7a35'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(1, -9); c.quadraticCurveTo(0, -15, 2, -18); c.stroke();
    c.fillStyle = '#9be67a'; ell(c, 5.5, -18, 4.5, 2.4, -0.4); c.fill(); ell(c, -1.5, -16.5, 3.4, 1.8, 0.5); c.fill();
    c.fillStyle = '#3d8a40'; ell(c, -9, 20.5, 5, 2.4); c.fill(); ell(c, 9, 20.5, 5, 2.4); c.fill();
  },
  luna(c) {
    shade(c, 0, 22, 14, 4);
    c.fillStyle = grad(c, -26, -20, 0, 10, ['#e3d6ff', '#a88be8']);
    c.beginPath(); c.moveTo(-2, 0); c.bezierCurveTo(-22, -26, -34, -8, -22, 6); c.bezierCurveTo(-16, 10, -8, 6, -2, 3); c.fill();
    c.beginPath(); c.moveTo(2, 0); c.bezierCurveTo(14, -24, 30, -16, 22, 2); c.bezierCurveTo(16, 8, 8, 6, 2, 3); c.fill();
    c.fillStyle = '#8f73d4'; ell(c, -16, 13, 9, 6, 0.5); c.fill(); ell(c, 14, 13, 8, 5.5, -0.5); c.fill();
    c.fillStyle = '#fff4d6'; circ(c, -19, -6, 3.5); c.fill(); circ(c, 18, -7, 3); c.fill();
    c.fillStyle = '#7b5fc0'; circ(c, -19, -6, 1.6); c.fill(); circ(c, 18, -7, 1.4); c.fill();
    c.fillStyle = grad(c, 0, -4, 0, 22, ['#fbf3e4', '#e1d0b8']); ell(c, 0, 9, 8.5, 12); c.fill();
    c.strokeStyle = 'rgba(160,130,100,.5)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-6, 9 + i * 4); c.quadraticCurveTo(0, 11 + i * 4, 6, 9 + i * 4); c.stroke(); }
    c.fillStyle = '#fffaf0'; circ(c, 2, -6, 9); c.fill();
    for (let i = 0; i < 7; i++) { const a = Math.PI * 0.15 + i * 0.45; circ(c, 2 + Math.cos(a) * 8, 1 + Math.sin(a) * 2.5, 3); c.fill(); }
    c.strokeStyle = '#d9c68f'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-1, -13); c.quadraticCurveTo(-5, -22, -11, -26); c.stroke();
    c.beginPath(); c.moveTo(5, -13); c.quadraticCurveTo(9, -22, 14, -26); c.stroke();
    c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-3 - i * 2, -17 - i * 2.4); c.lineTo(-6 - i * 2, -15 - i * 2.4); c.stroke(); c.beginPath(); c.moveTo(7 + i * 1.8, -17 - i * 2.4); c.lineTo(10 + i * 1.8, -15.5 - i * 2.4); c.stroke(); }
    eyeDot(c, -1.5, -6, 2.8); eyeDot(c, 7, -6, 2.6);
    c.fillStyle = 'rgba(255,120,150,.5)'; ell(c, -4, -1.5, 2.2, 1.3); c.fill(); ell(c, 9.5, -1.5, 2.2, 1.3); c.fill();
  },
  ash(c) {
    shade(c, 0, 22, 15, 4);
    c.fillStyle = grad(c, -30, -26, -6, 16, ['#b99677', '#8a6a52']);
    c.beginPath(); c.moveTo(-6, 16); c.bezierCurveTo(-30, 18, -34, -18, -16, -26); c.bezierCurveTo(-4, -30, -2, -16, -10, -14); c.bezierCurveTo(-18, -12, -22, -2, -10, 6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,240,220,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 8); c.bezierCurveTo(-26, 4, -26, -16, -15, -21); c.stroke();
    c.fillStyle = grad(c, 0, -2, 0, 22, ['#a7866b', '#87674f']); ell(c, 1, 10, 11.5, 11); c.fill();
    c.fillStyle = '#f3e2c8'; ell(c, 4, 13, 6.5, 7); c.fill();
    c.fillStyle = '#a7866b'; circ(c, 4, -6, 11); c.fill();
    tri(c, -4, -13, -5, -22, 2, -16); c.fill(); tri(c, 8, -16, 12, -24, 14, -13); c.fill();
    c.fillStyle = '#6e5240'; tri(c, -3.5, -15, -4.4, -20, 0, -16.5); c.fill(); tri(c, 9, -16, 11.6, -21, 12.6, -14.5); c.fill();
    c.fillStyle = '#f3e2c8'; ell(c, 10, -2, 6.5, 5); c.fill();
    c.fillStyle = '#2a1812'; circ(c, 15.6, -4, 1.7); c.fill();
    eyeDot(c, 3, -8, 2.5); eyeDot(c, 11, -8.4, 2.2);
    c.fillStyle = 'rgba(255,110,120,.45)'; ell(c, 0, -2, 2.4, 1.4); c.fill();
    c.fillStyle = '#7cc26a'; ell(c, 15, 9, 5.5, 2.8, -0.7); c.fill();
    c.strokeStyle = '#4e8a3f'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(11, 12); c.lineTo(19, 6); c.stroke();
    c.fillStyle = '#5b4232'; ell(c, -5, 20.5, 4.2, 2.3); c.fill(); ell(c, 7, 20.5, 4.2, 2.3); c.fill();
  },
  sol(c) {
    shade(c, 0, 22, 17, 4);
    c.fillStyle = grad(c, 0, -4, 0, 22, ['#9aa0a8', '#6d737c']); ell(c, -1, 9, 16, 12.5); c.fill();
    c.fillStyle = '#2d3036'; ell(c, -12, 7, 5, 8); c.fill();
    c.fillStyle = '#8d939b'; circ(c, 4, -6, 12); c.fill();
    c.fillStyle = '#2d3036'; circ(c, -5, -15, 3.6); c.fill(); circ(c, 11, -16, 3.4); c.fill();
    c.fillStyle = '#f4f1ea';
    c.beginPath(); c.moveTo(-6, -14); c.quadraticCurveTo(4, -22, 16, -12); c.quadraticCurveTo(18, -4, 17, 0); c.quadraticCurveTo(8, 3, 2, -2); c.quadraticCurveTo(-4, -7, -6, -14); c.fill();
    c.fillStyle = '#2d3036';
    c.beginPath(); c.moveTo(-3, -12); c.quadraticCurveTo(3, -10, 6, -5); c.quadraticCurveTo(2, -3, -1, -5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(9, -14); c.quadraticCurveTo(14, -10, 15, -6); c.quadraticCurveTo(12, -5, 10, -8); c.closePath(); c.fill();
    c.fillStyle = '#fff'; circ(c, 3.4, -7.8, 1); c.fill(); circ(c, 13, -9, 0.9); c.fill();
    c.fillStyle = '#1a1416'; ell(c, 17.2, -1.8, 2.4, 1.9); c.fill();
    c.fillStyle = '#f4f1ea'; ell(c, 4, 13, 7, 6.5); c.fill();
    c.fillStyle = '#ffc94a'; circ(c, 6, 4, 3.4); c.fill();
    c.strokeStyle = '#ffc94a'; c.lineWidth = 1.2; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(6 + Math.cos(a) * 4.4, 4 + Math.sin(a) * 4.4); c.lineTo(6 + Math.cos(a) * 6.4, 4 + Math.sin(a) * 6.4); c.stroke(); }
    c.fillStyle = '#2d3036'; ell(c, -7, 20.5, 5, 2.5); c.fill(); ell(c, 7, 20.5, 5, 2.5); c.fill();
  },
};

// ---- enemies. drawn at unit radius (r = 1), facing right ----
const ENEMY_DRAW = {
  blob(c) {
    shade(c, 0, 0.9, 0.85, 0.22);
    c.fillStyle = '#2f2148'; tri(c, -0.55, -0.6, -0.45, -1.15, -0.2, -0.72); c.fill(); tri(c, 0.55, -0.6, 0.45, -1.15, 0.2, -0.72); c.fill();
    c.fillStyle = grad(c, 0, -0.9, 0, 0.9, ['#6a5296', '#3a2858', '#241838']);
    c.beginPath(); c.moveTo(-1, 0.25); c.bezierCurveTo(-1.05, -1, 1.05, -1, 1, 0.25);
    c.quadraticCurveTo(0.98, 0.85, 0.6, 0.8); c.quadraticCurveTo(0.45, 1.02, 0.22, 0.82); c.quadraticCurveTo(0, 1, -0.22, 0.82); c.quadraticCurveTo(-0.45, 1.02, -0.6, 0.8); c.quadraticCurveTo(-0.98, 0.85, -1, 0.25); c.fill();
    c.fillStyle = 'rgba(255,255,255,.16)'; ell(c, -0.35, -0.5, 0.32, 0.18, -0.5); c.fill();
    c.fillStyle = '#140c22'; ell(c, -0.33, -0.1, 0.24, 0.27); c.fill(); ell(c, 0.33, -0.1, 0.24, 0.27); c.fill();
    c.strokeStyle = '#140c22'; c.lineWidth = 0.08; c.beginPath(); c.arc(0, 0.25, 0.22, 0.2, Math.PI - 0.2); c.stroke();
  },
  moth(c, f) {
    shade(c, 0, 1.1, 0.7, 0.18);
    const up = f === 0;
    c.fillStyle = grad(c, 0, -1.2, 0, 0.8, ['#4d6680', '#26364a']);
    if (up) { ell(c, -0.75, -0.6, 0.75, 0.5, 0.6); c.fill(); ell(c, 0.75, -0.6, 0.75, 0.5, -0.6); c.fill(); }
    else { ell(c, -0.85, 0.05, 0.8, 0.42, -0.25); c.fill(); ell(c, 0.85, 0.05, 0.8, 0.42, 0.25); c.fill(); }
    c.fillStyle = 'rgba(160,230,255,.35)';
    if (up) { circ(c, -0.85, -0.7, 0.16); c.fill(); circ(c, 0.85, -0.7, 0.16); c.fill(); } else { circ(c, -1.05, 0.05, 0.16); c.fill(); circ(c, 1.05, 0.05, 0.16); c.fill(); }
    c.fillStyle = '#1c2533'; ell(c, 0, 0.1, 0.42, 0.7); c.fill(); circ(c, 0, -0.15, 0.45); c.fill();
    c.strokeStyle = '#1c2533'; c.lineWidth = 0.08; c.beginPath(); c.moveTo(-0.15, -0.55); c.quadraticCurveTo(-0.3, -0.95, -0.55, -1.05); c.stroke(); c.beginPath(); c.moveTo(0.15, -0.55); c.quadraticCurveTo(0.3, -0.95, 0.55, -1.05); c.stroke();
  },
  bramble(c) {
    shade(c, 0, 0.95, 0.8, 0.2);
    c.fillStyle = '#1c2a1e';
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.2; tri(c, Math.cos(a - 0.3) * 0.75, Math.sin(a - 0.3) * 0.75, Math.cos(a) * 1.35, Math.sin(a) * 1.35, Math.cos(a + 0.3) * 0.75, Math.sin(a + 0.3) * 0.75); c.fill(); }
    c.fillStyle = grad(c, 0, -0.9, 0, 0.9, ['#3e5a3a', '#203222']); circ(c, 0, 0, 0.88); c.fill();
    c.fillStyle = '#0d150e'; ell(c, -0.3, -0.05, 0.27, 0.3); c.fill(); ell(c, 0.3, -0.05, 0.27, 0.3); c.fill();
  },
  shroom(c) {
    shade(c, 0, 0.95, 0.85, 0.2);
    c.fillStyle = grad(c, 0, -0.1, 0, 0.9, ['#9b8e7c', '#6c6155']); rrect(c, -0.55, -0.1, 1.1, 1.0, 0.35); c.fill();
    c.fillStyle = '#4e463d'; ell(c, -0.35, 0.92, 0.25, 0.12); c.fill(); ell(c, 0.35, 0.92, 0.25, 0.12); c.fill();
    c.fillStyle = '#1e1712'; ell(c, -0.27, 0.28, 0.17, 0.2); c.fill(); ell(c, 0.27, 0.28, 0.17, 0.2); c.fill();
    c.fillStyle = grad(c, 0, -1.1, 0, 0.1, ['#b84a52', '#7a2232']);
    c.beginPath(); c.moveTo(-1.1, 0.05); c.bezierCurveTo(-1.1, -1.25, 1.1, -1.25, 1.1, 0.05); c.quadraticCurveTo(0, 0.25, -1.1, 0.05); c.fill();
    c.fillStyle = '#f1dcc4'; circ(c, -0.5, -0.45, 0.16); c.fill(); circ(c, 0.25, -0.7, 0.13); c.fill(); circ(c, 0.62, -0.28, 0.11); c.fill(); circ(c, -0.1, -0.25, 0.09); c.fill();
  },
  wisp(c) {
    c.fillStyle = grad(c, 0, -1, 0, 1.2, ['rgba(150,170,255,.95)', 'rgba(110,110,220,.75)', 'rgba(90,70,190,0)']);
    c.beginPath(); c.moveTo(-0.85, 0); c.bezierCurveTo(-0.95, -1.15, 0.95, -1.15, 0.85, 0);
    c.quadraticCurveTo(0.8, 0.6, 0.4, 0.75); c.quadraticCurveTo(0.1, 1.2, -0.3, 1.25); c.quadraticCurveTo(-0.1, 0.9, -0.4, 0.75); c.quadraticCurveTo(-0.85, 0.55, -0.85, 0); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; ell(c, -0.3, -0.5, 0.28, 0.16, -0.4); c.fill();
    c.fillStyle = 'rgba(20,16,60,.8)'; ell(c, -0.3, -0.2, 0.22, 0.27); c.fill(); ell(c, 0.3, -0.2, 0.22, 0.27); c.fill();
    c.beginPath(); c.arc(0, 0.25, 0.14, 0, TAU); c.fill();
  },
  snip(c) {
    shade(c, 0, 0.95, 0.85, 0.2);
    c.strokeStyle = '#1a0a0e'; c.lineWidth = 0.1; c.lineCap = 'round';
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 0.32 - 0.1, 0.35); c.lineTo(i * 0.38 - 0.2, 0.85); c.stroke(); }
    c.fillStyle = '#d9d0c2';
    c.beginPath(); c.moveTo(0.62, -0.18); c.quadraticCurveTo(1.15, -0.62, 1.3, -0.12); c.quadraticCurveTo(1.05, -0.32, 0.72, -0.02); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0.62, 0.22); c.quadraticCurveTo(1.15, 0.62, 1.3, 0.12); c.quadraticCurveTo(1.05, 0.32, 0.72, 0.06); c.closePath(); c.fill();
    c.fillStyle = grad(c, 0, -0.7, 0, 0.6, ['#7a2a3a', '#4a1422', '#25080f']); ell(c, -0.18, 0.08, 0.78, 0.62); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.18, -0.52); c.lineTo(-0.18, 0.68); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; ell(c, -0.42, -0.25, 0.22, 0.12, -0.4); c.fill();
    c.fillStyle = '#1e0a10'; circ(c, 0.48, -0.02, 0.36); c.fill();
  },
  stump(c) {
    shade(c, 0, 0.92, 1.0, 0.22);
    c.fillStyle = '#3f2c1f';
    tri(c, -0.9, 0.6, -1.25, 0.95, -0.5, 0.85); c.fill(); tri(c, 0.9, 0.6, 1.3, 0.95, 0.5, 0.85); c.fill(); tri(c, -0.1, 0.8, 0.1, 1.05, 0.3, 0.8); c.fill();
    c.fillStyle = grad(c, -0.9, 0, 0.9, 0, ['#4f3726', '#6e4e36', '#4a3222']); rrect(c, -0.85, -0.6, 1.7, 1.5, 0.3); c.fill();
    c.strokeStyle = 'rgba(30,18,10,.6)'; c.lineWidth = 0.06;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.32, -0.45); c.quadraticCurveTo(i * 0.32 + 0.06, 0.2, i * 0.3, 0.85); c.stroke(); }
    c.fillStyle = '#c49a6c'; ell(c, 0, -0.6, 0.85, 0.32); c.fill();
    c.strokeStyle = '#94704c'; c.lineWidth = 0.05; ell(c, 0, -0.6, 0.55, 0.2); c.stroke(); ell(c, 0, -0.6, 0.28, 0.1); c.stroke();
    c.fillStyle = '#5b8f4a'; ell(c, -0.5, -0.72, 0.3, 0.12); c.fill();
    c.fillStyle = '#1a0f08'; ell(c, -0.27, -0.05, 0.2, 0.24); c.fill(); ell(c, 0.27, -0.05, 0.2, 0.24); c.fill(); ell(c, 0, 0.38, 0.22, 0.14); c.fill();
  },
  hollow(c) {
    shade(c, 0, 0.92, 1.1, 0.2);
    c.strokeStyle = '#4a3322'; c.lineCap = 'round'; c.lineWidth = 0.16;
    c.beginPath(); c.moveTo(-0.7, -0.1); c.quadraticCurveTo(-1.25, -0.3, -1.3, -0.85); c.stroke(); c.beginPath(); c.moveTo(-1.2, -0.55); c.lineTo(-1.45, -0.6); c.stroke();
    c.beginPath(); c.moveTo(0.7, -0.1); c.quadraticCurveTo(1.25, -0.25, 1.35, -0.8); c.stroke(); c.beginPath(); c.moveTo(1.27, -0.5); c.lineTo(1.5, -0.62); c.stroke();
    c.fillStyle = '#3a281b';
    tri(c, -0.8, 0.55, -1.25, 0.95, -0.45, 0.85); c.fill(); tri(c, 0.8, 0.55, 1.3, 0.97, 0.45, 0.85); c.fill(); tri(c, -0.2, 0.8, 0, 1.08, 0.2, 0.8); c.fill();
    c.fillStyle = grad(c, -0.8, 0, 0.8, 0, ['#4d3423', '#73523a', '#47301f']); rrect(c, -0.78, -0.75, 1.56, 1.65, 0.35); c.fill();
    c.strokeStyle = 'rgba(25,14,8,.55)'; c.lineWidth = 0.05; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.28, -0.6); c.quadraticCurveTo(i * 0.28 - 0.05, 0.15, i * 0.27, 0.85); c.stroke(); }
    c.fillStyle = '#c69d70'; ell(c, 0, -0.75, 0.78, 0.28); c.fill();
    c.strokeStyle = '#97724e'; ell(c, 0, -0.75, 0.5, 0.18); c.stroke(); ell(c, 0, -0.75, 0.24, 0.08); c.stroke();
    c.fillStyle = '#5f9a4c'; ell(c, -0.42, -0.86, 0.36, 0.14); c.fill(); ell(c, 0.35, -0.82, 0.25, 0.1); c.fill();
    c.fillStyle = '#7cbf60'; ell(c, 0.1, -1.05, 0.12, 0.05, -0.6); c.fill();
    c.fillStyle = '#140b06'; ell(c, -0.28, -0.1, 0.19, 0.22); c.fill(); ell(c, 0.28, -0.1, 0.19, 0.22); c.fill();
    c.beginPath(); c.moveTo(-0.32, 0.3); c.quadraticCurveTo(0, 0.15, 0.32, 0.3); c.quadraticCurveTo(0.2, 0.6, 0, 0.62); c.quadraticCurveTo(-0.2, 0.6, -0.32, 0.3); c.fill();
  },
  hound(c) {
    shade(c, 0, 0.92, 0.95, 0.2);
    c.strokeStyle = '#1a1028'; c.lineCap = 'round'; c.lineWidth = 0.2;
    for (const [x0, x1] of [[-0.6, -0.72], [-0.32, -0.26], [0.22, 0.3], [0.45, 0.56]]) { c.beginPath(); c.moveTo(x0, 0.3); c.lineTo(x1, 0.86); c.stroke(); }
    c.lineWidth = 0.22; c.beginPath(); c.moveTo(-0.85, -0.05); c.quadraticCurveTo(-1.35, -0.1, -1.38, -0.62); c.stroke();
    c.fillStyle = grad(c, 0, -0.7, 0, 0.6, ['#3c2a5c', '#22163a', '#120a20']);
    ell(c, -0.12, 0.05, 0.95, 0.5); c.fill();
    c.fillStyle = '#120a20';
    for (let i = 0; i < 6; i++) { const x = -0.7 + i * 0.24; tri(c, x - 0.12, -0.3, x - 0.02, -0.68 - (i % 2) * 0.1, x + 0.1, -0.3); c.fill(); }
    tri(c, 0.36, -0.5, 0.42, -1.02, 0.62, -0.58); c.fill(); tri(c, 0.62, -0.55, 0.78, -1.0, 0.86, -0.5); c.fill();
    c.fillStyle = grad(c, 0, -0.8, 0, 0.2, ['#4a3570', '#24183c']); circ(c, 0.6, -0.26, 0.42); c.fill();
    ell(c, 0.98, -0.12, 0.34, 0.2); c.fill();
    c.fillStyle = '#0a0612'; circ(c, 1.28, -0.16, 0.08); c.fill();
    c.fillStyle = '#0a0612'; ell(c, 0.42, -0.28, 0.15, 0.13); c.fill(); ell(c, 0.7, -0.26, 0.13, 0.11); c.fill();
    c.strokeStyle = '#f2e8ff'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.86, 0.02); c.lineTo(0.9, 0.12); c.moveTo(1.02, 0.02); c.lineTo(1.05, 0.11); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; ell(c, -0.3, -0.25, 0.4, 0.12, -0.2); c.fill();
  },
  mother(c) {
    c.fillStyle = 'rgba(20,8,30,.35)'; ell(c, 0, 0.95, 1.1, 0.2); c.fill();
    c.fillStyle = '#1b0f2b';
    for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3; tri(c, x - 0.12, -0.7, x + (i - 2) * 0.12, -1.25 - (i === 2 ? 0.2 : 0) + Math.abs(i - 2) * 0.1, x + 0.12, -0.7); c.fill(); }
    c.fillStyle = grad(c, 0, -1, 0, 1.1, ['#553a7d', '#2b1a45', '#120a1f']);
    c.beginPath(); c.moveTo(-1, 0.1); c.bezierCurveTo(-1.05, -1.15, 1.05, -1.15, 1, 0.1);
    for (let i = 0; i < 6; i++) { const x0 = 1 - i * (2 / 6), x1 = x0 - 1 / 6, x2 = x0 - 2 / 6; c.quadraticCurveTo(x0 - 0.02, 1.0 + (i % 2) * 0.12, x1, 0.82); c.quadraticCurveTo(x1, 0.95, x2, 0.8); }
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.1)'; ell(c, -0.4, -0.55, 0.35, 0.16, -0.5); c.fill();
    c.fillStyle = '#0b0512'; ell(c, -0.32, -0.08, 0.17, 0.2); c.fill(); ell(c, 0.32, -0.08, 0.17, 0.2); c.fill(); ell(c, 0, -0.34, 0.2, 0.22); c.fill();
    c.beginPath(); c.moveTo(-0.35, 0.3); c.quadraticCurveTo(0, 0.6, 0.35, 0.3); c.quadraticCurveTo(0, 0.42, -0.35, 0.3); c.fill();
  },
};

const SPR = { enemies: {}, eyePair: {}, players: {}, glows: {}, eyes: {}, decor: [], icons: {}, iconUrl: {} };
let SPRITE_RES = 3;
function buildEnemySprite(type) {
  const d = ENEMIES[type], frames = d.frames || 1, out = [];
  const pad = d.boss ? 1.7 : 1.55;
  const size = Math.ceil(d.r * 2 * pad * SPRITE_RES);
  for (let f = 0; f < frames; f++) {
    const cv = mkCanvas(size, size), c = cv.getContext('2d');
    c.translate(size / 2, size / 2); c.scale(d.r * SPRITE_RES, d.r * SPRITE_RES);
    ENEMY_DRAW[type](c, f);
    const fv = mkCanvas(size, size), fc = fv.getContext('2d');
    fc.drawImage(cv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = '#fff'; fc.fillRect(0, 0, size, size);
    // a golden twin for Golden Gloom
    const gv = mkCanvas(size, size), gc = gv.getContext('2d');
    gc.drawImage(cv, 0, 0); gc.globalCompositeOperation = 'source-atop'; gc.fillStyle = 'rgba(255,196,60,0.72)'; gc.fillRect(0, 0, size, size);
    gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 0.5; gc.drawImage(cv, 0, 0);
    out.push({ cv, fv, gv, size });
  }
  SPR.enemies[type] = out;
  // eye pair, tight bounds, in units of r
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [ex, ey, es] of d.eyes) { const h = es * 1.7; x0 = Math.min(x0, ex - h); x1 = Math.max(x1, ex + h); y0 = Math.min(y0, ey - h); y1 = Math.max(y1, ey + h); }
  const ER = d.r * SPRITE_RES, ecv = mkCanvas((x1 - x0) * ER, (y1 - y0) * ER), ec = ecv.getContext('2d');
  const gl = glowSprite(d.eye, true);
  for (const [ex, ey, es] of d.eyes) { const s = es * 3.4 * ER; ec.drawImage(gl, (ex - x0) * ER - s / 2, (ey - y0) * ER - s / 2, s, s); }
  SPR.eyePair[type] = { cv: ecv, x0, y0, w: x1 - x0, h: y1 - y0 };
}
function setSpriteRes(res) {
  res = clamp(Math.ceil(res), 1, 3);
  if (SPR.plants) buildPlants(res);
  if (res === SPRITE_RES && SPR.enemies.blob) return;
  SPRITE_RES = res;
  for (const t of Object.keys(ENEMIES)) buildEnemySprite(t);
}
function gemSprite(col) {
  const k = 'gem' + col;
  if (SPR.glows[k]) return SPR.glows[k];
  const S = 64, cv = mkCanvas(S, S), c = cv.getContext('2d');
  c.drawImage(glowSprite(col), 0, 0, S, S);
  c.globalCompositeOperation = 'lighter';
  c.drawImage(glowSprite(col, true), S * 0.28, S * 0.28, S * 0.44, S * 0.44);
  SPR.glows[k] = cv;
  return cv;
}
function buildPlayerSprite(id) {
  const res = 3, S = 64 * res, cv = mkCanvas(S, S), c = cv.getContext('2d');
  c.translate(S / 2, S / 2); c.scale(res, res);
  CRITTER_DRAW[id](c);
  const fv = mkCanvas(S, S), fc = fv.getContext('2d');
  fc.drawImage(cv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = '#fff'; fc.fillRect(0, 0, S, S);
  SPR.players[id] = { cv, fv, S, res };
}
function glowSprite(color, hard) {
  const k = color + (hard ? 'h' : '');
  if (SPR.glows[k]) return SPR.glows[k];
  const S = 64, cv = mkCanvas(S, S), c = cv.getContext('2d');
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  if (hard) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, color); g.addColorStop(0.42, color + '66'); g.addColorStop(1, color + '00'); }
  else { g.addColorStop(0, color + 'cc'); g.addColorStop(0.35, color + '55'); g.addColorStop(1, color + '00'); }
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  SPR.glows[k] = cv;
  return cv;
}
function critterPortrait(id, px) {
  const cv = mkCanvas(px, px), c = cv.getContext('2d');
  c.translate(px / 2, px / 2 + px * 0.02); c.scale(px / 64, px / 64);
  CRITTER_DRAW[id](c);
  return cv;
}

// ---- ground ----
const TILE = 512;
function buildGround() {
  const R = mkRng(1337), res = 2, cv = mkCanvas(TILE * res, TILE * res), c = cv.getContext('2d');
  c.scale(res, res);
  c.fillStyle = '#16362f'; c.fillRect(0, 0, TILE, TILE);
  const wrap = (fn) => { for (const ox of [-TILE, 0, TILE]) for (const oy of [-TILE, 0, TILE]) { c.save(); c.translate(ox, oy); fn(); c.restore(); } };
  for (let i = 0; i < 26; i++) {
    const x = R() * TILE, y = R() * TILE, rx = 40 + R() * 90, ry = rx * (0.5 + R() * 0.4), col = R() < 0.5 ? 'rgba(10,30,26,.35)' : 'rgba(40,80,62,.22)';
    wrap(() => { c.fillStyle = col; ell(c, x, y, rx, ry, R() * 3); c.fill(); });
  }
  for (let i = 0; i < 18; i++) {
    const x = R() * TILE, y = R() * TILE, r = 10 + R() * 22;
    wrap(() => { c.fillStyle = 'rgba(66,52,40,.28)'; ell(c, x, y, r, r * 0.55); c.fill(); });
  }
  const tufts = ['#24503f', '#2c5e48', '#1f4637', '#336b50'];
  for (let i = 0; i < 520; i++) {
    const x = R() * TILE, y = R() * TILE, col = tufts[Math.floor(R() * tufts.length)], h = 4 + R() * 7, n = 2 + Math.floor(R() * 3);
    const leans = []; for (let k = 0; k < n; k++) leans.push((k - (n - 1) / 2) * 2.4 + (R() - 0.5) * 2);
    wrap(() => { c.strokeStyle = col; c.lineWidth = 1.3; c.lineCap = 'round'; for (const ln of leans) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + ln * 0.3, y - h * 0.6, x + ln, y - h); c.stroke(); } });
  }
  const fcols = ['#e9a4c3', '#c8b6ff', '#ffe08a', '#a6e3ff', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const x = R() * TILE, y = R() * TILE, col = fcols[Math.floor(R() * fcols.length)], s = 1.4 + R() * 1.4;
    if (i % 4 === 3) continue;
    wrap(() => {
      c.globalAlpha = 0.55; c.fillStyle = col;
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(c, x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.75); c.fill(); }
      c.fillStyle = '#ffd36b'; circ(c, x, y, s * 0.55); c.fill(); c.globalAlpha = 1;
    });
  }
  for (let i = 0; i < 40; i++) {
    const x = R() * TILE, y = R() * TILE, r = 1.5 + R() * 3;
    wrap(() => { c.fillStyle = 'rgba(150,160,150,.35)'; ell(c, x, y, r, r * 0.7); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; ell(c, x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.25); c.fill(); });
  }
  SPR.ground = cv; SPR.groundRes = res;
}
// bigger scattered decor, placed by world chunk
const DECOR_DRAW = {
  fern(c) {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 2, 22, 6); c.fill();
    const cols = ['#2f6a4a', '#3a7d55', '#286043'];
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42; c.save(); c.rotate(a + Math.PI / 2); c.fillStyle = cols[i % 3];
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -14, 0, -30); c.quadraticCurveTo(6, -14, 0, 0); c.fill(); c.restore();
    }
  },
  stone(c) {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 2, 6, 20, 6); c.fill();
    c.fillStyle = grad(c, 0, -14, 0, 6, ['#7c8a86', '#4f5b58']); c.beginPath(); c.moveTo(-18, 5); c.quadraticCurveTo(-20, -10, -6, -14); c.quadraticCurveTo(10, -16, 17, -4); c.quadraticCurveTo(20, 5, 10, 6); c.closePath(); c.fill();
    c.fillStyle = '#4f8a52'; ell(c, -6, -11, 9, 4, -0.2); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; ell(c, 2, -9, 6, 2.4); c.fill();
  },
  log(c) {
    c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, 7, 34, 6); c.fill();
    c.fillStyle = grad(c, 0, -8, 0, 8, ['#6e4b33', '#4a3222']); rrect(c, -30, -7, 58, 14, 7); c.fill();
    c.fillStyle = '#b48a5f'; ell(c, 28, 0, 5, 7); c.fill(); c.strokeStyle = '#8a6644'; c.lineWidth = 1; ell(c, 28, 0, 2.6, 3.8); c.stroke();
    c.fillStyle = '#4f8a52'; ell(c, -10, -6, 12, 3); c.fill();
    c.fillStyle = '#d9cfa8'; circ(c, 6, -8, 2.2); c.fill(); circ(c, 10, -7.5, 1.6); c.fill();
  },
  shrooms(c) {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 3, 16, 4); c.fill();
    const m = [[-7, 0, 6], [3, 1, 8], [10, 2, 5]];
    for (const [x, y, s] of m) {
      c.fillStyle = '#d9e8e0'; rrect(c, x - s * 0.22, y - s * 0.9, s * 0.44, s * 0.95, s * 0.15); c.fill();
      c.fillStyle = grad(c, 0, y - s * 1.4, 0, y - s * 0.7, ['#9ffff0', '#3fc4b4']); c.beginPath(); c.moveTo(x - s * 0.75, y - s * 0.8); c.quadraticCurveTo(x, y - s * 1.7, x + s * 0.75, y - s * 0.8); c.closePath(); c.fill();
    }
  },
  flowers(c) {
    const R = mkRng(7);
    for (let i = 0; i < 9; i++) {
      const x = (R() - 0.5) * 34, y = (R() - 0.5) * 16, h = 6 + R() * 8;
      c.strokeStyle = '#3b7a4c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 3, y - h); c.stroke();
      c.fillStyle = ['#f4a6c8', '#ffe08a', '#cdb8ff'][i % 3]; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(c, x + Math.cos(a) * 2.2, y - h + Math.sin(a) * 2.2, 1.7); c.fill(); }
      c.fillStyle = '#fff2b0'; circ(c, x, y - h, 1.2); c.fill();
    }
  },
  grass(c) {
    const R = mkRng(11);
    for (let i = 0; i < 22; i++) {
      const x = (R() - 0.5) * 30, h = 10 + R() * 16; c.strokeStyle = ['#2f6a4a', '#3d8058', '#25573e'][i % 3]; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x + (R() - 0.5) * 6, 4 - h * 0.5, x + (R() - 0.5) * 12, 4 - h); c.stroke();
    }
  },
};
function buildDecor() {
  const res = 2;
  for (const k of Object.keys(DECOR_DRAW)) {
    const S = 80, cv = mkCanvas(S * res, S * res), c = cv.getContext('2d');
    c.scale(res, res); c.translate(S / 2, S * 0.62);
    DECOR_DRAW[k](c);
    SPR.decor.push({ k, cv, S, glow: k === 'shrooms' });
  }
}

// ---- the wildwood: plants (base at 0,0, growing upward) ----
const LOBES = [[0, 0.05, 0.6], [-0.52, 0.18, 0.48], [0.52, 0.18, 0.48], [-0.32, -0.38, 0.48], [0.34, -0.36, 0.46], [0, -0.6, 0.44]];
function canopy(c, x, y, r, cols, lobes) {
  const L = lobes || LOBES;
  c.fillStyle = cols[0]; for (const [ox, oy, rr] of L) { circ(c, x + ox * r, y + oy * r + r * 0.12, rr * r); c.fill(); }
  c.fillStyle = cols[1]; for (const [ox, oy, rr] of L) { circ(c, x + ox * r - r * 0.04, y + oy * r - r * 0.02, rr * r * 0.86); c.fill(); }
  c.fillStyle = cols[2]; for (const [ox, oy, rr] of L) if (oy < 0.1) { circ(c, x + ox * r - rr * r * 0.3, y + oy * r - rr * r * 0.35, rr * r * 0.36); c.fill(); }
}
function trunk(c, x, y, w, h, col, lean) {
  const l = lean || 0;
  c.fillStyle = col;
  c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.3 + l * 0.4, y - h * 0.5, x - w * 0.22 + l, y - h); c.lineTo(x + w * 0.22 + l, y - h); c.quadraticCurveTo(x + w * 0.3 + l * 0.4, y - h * 0.5, x + w / 2, y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.moveTo(x + w * 0.1, y); c.quadraticCurveTo(x + w * 0.12 + l * 0.4, y - h * 0.5, x + w * 0.1 + l, y - h); c.lineTo(x + w * 0.22 + l, y - h); c.quadraticCurveTo(x + w * 0.3 + l * 0.4, y - h * 0.5, x + w / 2, y); c.closePath(); c.fill();
}
// Builds a sprite whose base sits at (w/2, h-b) in a w x h box, but grows the box wherever the art spills past it (evenly at
// the sides, upward at the top) so nothing is ever cut off flat. w0/h0 keep the box as designed, for spacing rules.
// The art is drawn once on a roomy canvas, measured in the margins around the box, then cropped to fit.
// FIT_PAD (03z_fitpad.js, generated by test/fitpad.js) already holds how far each known sprite spills over, so normally the
// sprite is drawn straight into a canvas of the right size; only a sprite missing from it (new art) is measured here.
function fitSprite(key, w, h, b, res, draw) {
  const known = typeof FIT_PAD !== 'undefined' && !(typeof window !== 'undefined' && window.__FIT_MEASURE) && FIT_PAD[key];
  if (known) {
    const [ex, et] = known, fw = w + ex * 2, fh = h + et, cv = mkCanvas(Math.ceil(fw * res), Math.ceil(fh * res)), c = cv.getContext('2d');
    c.scale(res, res); c.translate(fw / 2, fh - b); draw(c);
    return { cv, w: fw, h: fh, ax: fw / 2, ay: fh - b, w0: w, h0: h };
  }
  const PX = Math.ceil(w * 0.5), PT = Math.ceil(h * 0.6), W = w + PX * 2, H = h + PT;
  const big = mkCanvas(Math.ceil(W * res), Math.ceil(H * res)), c = big.getContext('2d', { willReadFrequently: true });
  c.scale(res, res); c.translate(PX + w / 2, PT + h - b); draw(c);
  // measure exactly, but only in the margins outside the designed box: the band above it and the strips beside it
  let ex = 0, et = 0;
  try {
    const bc = c, BW = big.width, BH = big.height, E = 2;   // E: also look 2 px inside the box, so art that just touches its edge gets a little room
    const pt = Math.floor(PT * res) + E, pl = Math.floor(PX * res) + E, pr = Math.ceil((PX + w) * res) - E;
    const scan = (x, y, sw, sh, fn) => { if (sw <= 0 || sh <= 0) return; const d = bc.getImageData(x, y, sw, sh).data; for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) if (d[(j * sw + i) * 4 + 3] > 4) fn(x + i, y + j); };
    let top = pt, left = pl, right = pr;
    scan(0, 0, BW, pt, (x, y) => { if (y < top) top = y; if (x < left) left = x; if (x + 1 > right) right = x + 1; });
    scan(0, pt, pl, BH - pt, (x) => { if (x < left) left = x; });
    scan(pr, pt, BW - pr, BH - pt, (x) => { if (x + 1 > right) right = x + 1; });
    et = (pt - top) / res; ex = Math.max(pl - left, right - pr) / res;   // in world units, counting the 2 px inside the box
    if (ex > 0) ex = Math.min(PX, Math.ceil(ex) + 2); if (et > 0) et = Math.min(PT, Math.ceil(et) + 2);
  } catch (e) { ex = 0; et = 0; }
  const fw = w + ex * 2, fh = h + et, cv = mkCanvas(Math.ceil(fw * res), Math.ceil(fh * res));
  cv.getContext('2d').drawImage(big, (PX - ex) * res, (PT - et) * res, fw * res, fh * res, 0, 0, fw * res, fh * res);
  return { cv, w: fw, h: fh, ax: fw / 2, ay: fh - b, w0: w, h0: h, pad: [ex, et] };
}
// a branch: a tapering limb along a gentle curve, from (x0,y0) through control (cx,cy) to (x1,y1)
function limb(c, x0, y0, cx, cy, x1, y1, w0, w1, col) {
  const N = 14, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, y = v * v * y0 + 2 * v * u * cy + u * u * y1;
    const dx = 2 * v * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * v * (cy - y0) + 2 * u * (y1 - cy), d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * u) / 2;
    L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]);
  }
  c.fillStyle = col; c.beginPath(); L.forEach((q) => c.lineTo(q[0], q[1])); for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fill();
  c.beginPath(); circ(c, x1, y1, w1 / 2); c.fill();
}
function roots(c, x, y, w, col) {
  c.fillStyle = col;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * w * 0.3, y - w * 0.4); c.quadraticCurveTo(x + s * w * 0.55, y - w * 0.05, x + s * w * 0.95, y + 1); c.lineTo(x + s * w * 0.4, y + 1); c.closePath(); c.fill(); }
}
function dots(c, n, x, y, rx, ry, r, col, seed) {
  const R = mkRng(seed);
  c.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()); circ(c, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, r * (0.7 + R() * 0.6)); c.fill(); }
}
function flower(c, x, y, s, col, mid) { c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(c, x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.72); c.fill(); } c.fillStyle = mid || '#ffe28a'; circ(c, x, y, s * 0.5); c.fill(); }
function mushroom(c, x, y, h, w, cap, spot, stem) {
  c.fillStyle = stem || '#f1e2c4'; rrect(c, x - w * 0.16, y - h, w * 0.32, h, w * 0.1); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + w * 0.02, y - h, w * 0.14, h);
  c.fillStyle = cap; c.beginPath(); c.moveTo(x - w / 2, y - h + w * 0.08); c.bezierCurveTo(x - w / 2, y - h - w * 0.62, x + w / 2, y - h - w * 0.62, x + w / 2, y - h + w * 0.08); c.quadraticCurveTo(x, y - h + w * 0.22, x - w / 2, y - h + w * 0.08); c.fill();
  if (spot) { c.fillStyle = spot; circ(c, x - w * 0.2, y - h - w * 0.2, w * 0.09); c.fill(); circ(c, x + w * 0.14, y - h - w * 0.3, w * 0.07); c.fill(); circ(c, x + w * 0.3, y - h - w * 0.08, w * 0.06); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, x - w * 0.22, y - h - w * 0.28, w * 0.14, w * 0.06, -0.5); c.fill();
}
const PLANT_DRAW = {
  bloom1: [28, 26, (c) => {
    canopy(c, 0, -10, 10, ['#1f5536', '#2f7a48', '#4fa461']);
    for (const [x, y] of [[-6, -12], [4, -16], [7, -8], [-2, -6], [-8, -5]]) flower(c, x, y, 2.4, '#ff8cc0', '#ffe9f3');
  }],
  bloom2: [56, 66, (c) => {
    trunk(c, 0, 0, 9, 30, '#6a4630', 2);
    canopy(c, 2, -40, 21, ['#9c3f6e', '#e47aae', '#ffc4de']);
    dots(c, 14, 2, -42, 19, 15, 1.6, '#fff0f6', 11);
  }],
  bloom3: [100, 116, (c) => {
    roots(c, 0, 0, 20, '#5a3a26');
    trunk(c, 0, 0, 18, 56, '#6a4630', -3);
    canopy(c, -18, -62, 22, ['#8e3664', '#d86aa2', '#ffbcd8']);
    canopy(c, 20, -60, 21, ['#8e3664', '#d86aa2', '#ffbcd8']);
    canopy(c, 0, -80, 28, ['#9c3f6e', '#ee86b8', '#ffd0e6']);
    dots(c, 30, 0, -72, 40, 26, 1.8, '#fff3f8', 13);
  }],
  glow1: [24, 30, (c) => {
    c.strokeStyle = '#2d6f6a'; c.lineWidth = 1.4; c.lineCap = 'round';
    for (const [x, h] of [[-7, 18], [-2, 25], [3, 21], [8, 15]]) { c.beginPath(); c.moveTo(x * 0.4, 0); c.quadraticCurveTo(x * 0.6, -h * 0.5, x, -h); c.stroke(); c.fillStyle = 'rgba(127,232,255,.45)'; circ(c, x, -h - 2, 4); c.fill(); c.fillStyle = '#e4fdff'; ell(c, x, -h - 2, 1.8, 2.6); c.fill(); }
    c.fillStyle = '#245c55'; ell(c, 0, -2, 9, 3); c.fill();
  }],
  glow2: [58, 70, (c) => {
    trunk(c, 0, 0, 8, 34, '#4c5f66', 0);
    canopy(c, 0, -42, 21, ['#173f4a', '#24636e', '#3f8f99'], [[0, 0, 0.7], [-0.5, 0.1, 0.5], [0.5, 0.1, 0.5], [0, -0.4, 0.55]]);
    c.strokeStyle = 'rgba(140,240,255,.55)'; c.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { const x = -18 + i * 4.5, y0 = -40 + Math.abs(i - 4) * 2; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + 2, y0 + 12, x - 1, y0 + 22 - Math.abs(i - 4)); c.stroke(); }
    dots(c, 10, 0, -40, 18, 14, 1.4, '#c8faff', 21);
  }],
  glow3: [104, 120, (c) => {
    roots(c, 0, 0, 18, '#3c4c52');
    trunk(c, 0, 0, 16, 60, '#5b7079', 2);
    canopy(c, 0, -76, 38, ['#123744', '#1f5966', '#3a8794'], [[0, 0, 0.72], [-0.55, 0.12, 0.52], [0.55, 0.12, 0.52], [-0.25, -0.42, 0.52], [0.28, -0.4, 0.5]]);
    c.strokeStyle = 'rgba(150,245,255,.5)'; c.lineWidth = 1.5;
    for (let i = 0; i < 16; i++) { const x = -38 + i * 5, y0 = -70 + Math.abs(i - 7.5) * 2.4; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + 3, y0 + 18, x - 2, y0 + 40 - Math.abs(i - 7.5) * 2); c.stroke(); }
    dots(c, 26, 0, -74, 34, 24, 1.6, '#d8fcff', 23);
  }],
  thorn1: [30, 24, (c) => {
    canopy(c, 0, -9, 10, ['#16291d', '#24402a', '#3a5f3a']);
    c.strokeStyle = '#5c2a2a'; c.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) { const a = -Math.PI + i * 0.5; c.beginPath(); c.moveTo(Math.cos(a) * 5, -9 + Math.sin(a) * 5); c.lineTo(Math.cos(a) * 14, -9 + Math.sin(a) * 11); c.stroke(); }
    dots(c, 7, 0, -10, 9, 7, 1.7, '#ff4f66', 31);
  }],
  thorn2: [56, 64, (c) => {
    c.strokeStyle = '#3e2622'; c.lineCap = 'round';
    c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -16, 2, -30); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(1, -24); c.quadraticCurveTo(12, -30, 16, -40); c.stroke(); c.beginPath(); c.moveTo(-1, -20); c.quadraticCurveTo(-12, -26, -16, -36); c.stroke();
    canopy(c, 0, -42, 18, ['#3a1820', '#7a2a36', '#b8434e']);
    c.strokeStyle = '#2a1414'; c.lineWidth = 1.1;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.moveTo(Math.cos(a) * 14, -42 + Math.sin(a) * 12); c.lineTo(Math.cos(a) * 22, -42 + Math.sin(a) * 18); c.stroke(); }
    dots(c, 9, 0, -42, 14, 11, 1.8, '#ff6a7a', 33);
  }],
  thorn3: [100, 112, (c) => {
    roots(c, 0, 0, 20, '#3a221e');
    c.strokeStyle = '#3e2622'; c.lineCap = 'round';
    c.lineWidth = 13; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-14, -20, 10, -38, -2, -58); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.moveTo(-2, -44); c.quadraticCurveTo(22, -50, 30, -70); c.stroke(); c.beginPath(); c.moveTo(-4, -40); c.quadraticCurveTo(-26, -46, -32, -64); c.stroke();
    canopy(c, -24, -70, 18, ['#4a1a1c', '#a3382e', '#e2704a']);
    canopy(c, 26, -72, 18, ['#4a1a1c', '#a3382e', '#e2704a']);
    canopy(c, 0, -84, 24, ['#521c22', '#b8443a', '#f08a56']);
    c.strokeStyle = '#2a1414'; c.lineWidth = 1.3;
    for (let i = 0; i < 18; i++) { const a = i * TAU / 18; c.beginPath(); c.moveTo(Math.cos(a) * 30, -76 + Math.sin(a) * 20); c.lineTo(Math.cos(a) * 42, -76 + Math.sin(a) * 30); c.stroke(); }
    dots(c, 16, 0, -78, 34, 22, 2, '#ffd36b', 35);
  }],
  spore1: [26, 20, (c) => {
    c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 0, 11, 3); c.fill();
    mushroom(c, -6, 0, 8, 9, '#f0b23a', '#fff3d6'); mushroom(c, 5, 0, 11, 11, '#ffd84a', '#fff8e6'); mushroom(c, 0, 1, 5, 7, '#e89a3a', null);
  }],
  spore2: [48, 54, (c) => {
    c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 0, 20, 5); c.fill();
    mushroom(c, -9, 0, 26, 22, '#d8483a', '#fff1e0'); mushroom(c, 10, 0, 34, 26, '#ff7a3a', '#fff6ea'); mushroom(c, 0, 2, 9, 10, '#ffd84a', null);
  }],
  spore3: [96, 104, (c) => {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, 38, 8); c.fill();
    mushroom(c, 0, 0, 62, 80, '#e8892e', '#fff4dc', '#efe2c8');
    c.fillStyle = 'rgba(255,230,140,.55)'; c.beginPath(); c.moveTo(-38, -56); c.quadraticCurveTo(0, -46, 38, -56); c.quadraticCurveTo(0, -60, -38, -56); c.fill();
    mushroom(c, -26, 1, 14, 15, '#ffd84a', '#fff8e6'); mushroom(c, 24, 1, 18, 17, '#f0b23a', '#fff3d6'); mushroom(c, -14, 3, 8, 9, '#ff7a3a', null);
  }],
  root1: [24, 32, (c) => {
    trunk(c, 0, 0, 4, 16, '#6e4a30', 0);
    canopy(c, 0, -20, 9, ['#22512e', '#3a7f44', '#62b05e']);
  }],
  root2: [60, 72, (c) => {
    roots(c, 0, 0, 12, '#5a3a24');
    trunk(c, 0, 0, 11, 32, '#6e4a30', 0);
    canopy(c, 0, -46, 24, ['#1d4a2a', '#2f7a3e', '#5aae55']);
    dots(c, 4, 0, -38, 16, 10, 1.6, '#c49a5a', 41);
  }],
  root3: [108, 124, (c) => {
    roots(c, 0, 0, 26, '#4e3220');
    trunk(c, 0, 0, 24, 58, '#6a4630', 0);
    c.strokeStyle = 'rgba(30,18,10,.45)'; c.lineWidth = 1.2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 4, -4); c.quadraticCurveTo(i * 4 + 1, -28, i * 3, -54); c.stroke(); }
    canopy(c, -26, -66, 24, ['#173f24', '#2a6c36', '#4f9e4e']);
    canopy(c, 26, -66, 24, ['#173f24', '#2a6c36', '#4f9e4e']);
    canopy(c, 0, -88, 32, ['#1b4828', '#30803e', '#66bb5c']);
    dots(c, 8, 0, -76, 36, 22, 1.9, '#d4a860', 43);
  }],
};
// wildlife (facing right, feet at 0,0)
const WILD_DRAW = {
  bunny(c) {
    shade(c, 0, 0, 8, 2);
    c.fillStyle = '#f3ebe0'; ell(c, -1.5, -5.5, 7, 5.2); c.fill(); circ(c, 4.6, -9.5, 4.4); c.fill();
    c.fillStyle = '#fff'; circ(c, -8, -6.5, 2.6); c.fill();
    c.fillStyle = '#f3ebe0'; ell(c, 3, -17, 1.7, 5.4, -0.25); c.fill(); ell(c, 5.6, -16.5, 1.6, 5.2, 0.15); c.fill();
    c.fillStyle = '#ffb3c8'; ell(c, 3.1, -16.5, 0.8, 3.8, -0.25); c.fill(); ell(c, 5.7, -16, 0.75, 3.6, 0.15); c.fill();
    c.fillStyle = '#2a1a1a'; circ(c, 6.4, -10.4, 1.05); c.fill(); c.fillStyle = '#ff8fab'; circ(c, 8.9, -8.8, 0.8); c.fill();
    c.fillStyle = 'rgba(0,0,0,.08)'; ell(c, -1, -2.6, 6, 2.2); c.fill();
  },
  bird(c) {
    shade(c, 0, 0, 6, 1.6);
    c.strokeStyle = '#e08a3a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-1, -1); c.lineTo(-1.5, 0); c.moveTo(1.5, -1); c.lineTo(1.2, 0); c.stroke();
    c.fillStyle = '#3b7fd8'; tri(c, -5, -6, -10.5, -9, -9.5, -4.5); c.fill();
    c.fillStyle = '#5aa9ff'; circ(c, 0, -6, 5.4); c.fill(); circ(c, 3, -9.5, 3.6); c.fill();
    c.fillStyle = '#ffe9c8'; ell(c, 1.4, -4.6, 3.2, 2.6); c.fill();
    c.fillStyle = '#2f6ac0'; ell(c, -1.6, -6.4, 3.6, 2.2, 0.3); c.fill();
    c.fillStyle = '#ffb04a'; tri(c, 6, -10.2, 8.8, -9.4, 6, -8.4); c.fill();
    c.fillStyle = '#1a1420'; circ(c, 4.3, -10.4, 0.85); c.fill();
  },
  mouse(c) {
    shade(c, 0, 0, 7, 1.8);
    c.strokeStyle = '#e8a6b0'; c.lineWidth = 0.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(-11, -2, -12, -7); c.stroke();
    c.fillStyle = '#b9a596'; ell(c, -1, -3.8, 6, 4); c.fill(); circ(c, 4.2, -5, 3.3); c.fill();
    c.fillStyle = '#d9c0b5'; circ(c, 2.6, -8.6, 2.5); c.fill(); c.fillStyle = '#ffb3c0'; circ(c, 2.6, -8.6, 1.4); c.fill();
    c.fillStyle = '#1a1214'; circ(c, 5.2, -5.6, 0.85); c.fill(); c.fillStyle = '#ff8fab'; circ(c, 7.4, -4.6, 0.7); c.fill();
  },
  snail(c) {
    shade(c, 0, 0, 8, 1.8);
    c.fillStyle = '#bdf5c8'; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(0, -2.5, 6, -2); c.quadraticCurveTo(8.5, -3, 8.5, -6.5); c.quadraticCurveTo(10, -3, 9, 0); c.closePath(); c.fill();
    c.strokeStyle = '#9ee0ae'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(7.4, -6); c.lineTo(7, -9.5); c.moveTo(8.8, -6); c.lineTo(9.8, -9.2); c.stroke();
    c.fillStyle = '#1a1420'; circ(c, 7, -9.6, 0.65); c.fill(); circ(c, 9.8, -9.3, 0.65); c.fill();
    c.fillStyle = grad(c, 0, -13, 0, -1, ['#f1c8ff', '#b27ae8', '#7a48c0']); circ(c, -1, -6.5, 5.8); c.fill();
    c.strokeStyle = 'rgba(255,240,255,.75)'; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.42, r = 0.4 + i * 0.19; c.lineTo(-1 + Math.cos(a) * r, -6.5 + Math.sin(a) * r); } c.stroke();
  },
  fawn(c) {
    shade(c, 0, 0, 10, 2.2);
    c.strokeStyle = '#8a5530'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (const x of [-6, -3.5, 3.5, 6]) { c.beginPath(); c.moveTo(x, -9); c.lineTo(x + (x < 0 ? -0.5 : 0.5), 0); c.stroke(); }
    c.fillStyle = '#c98a4a'; ell(c, 0, -11.5, 9, 5); c.fill();
    c.fillStyle = '#fff3e0'; circ(c, -8.6, -12.5, 1.6); c.fill();
    c.fillStyle = '#c98a4a'; c.beginPath(); c.moveTo(4, -14); c.lineTo(8, -21); c.lineTo(11, -19); c.lineTo(8, -12); c.closePath(); c.fill(); circ(c, 9.6, -20.5, 3.6); c.fill(); ell(c, 12.4, -19.4, 2.4, 1.7); c.fill();
    c.fillStyle = '#b07a40'; ell(c, 7.4, -24, 1.4, 2.8, -0.6); c.fill(); ell(c, 10.4, -24.4, 1.4, 2.8, 0.4); c.fill();
    c.fillStyle = '#1a1214'; circ(c, 10.4, -21.3, 0.85); c.fill(); circ(c, 14.4, -19.6, 0.7); c.fill();
    dots(c, 6, 0, -12.5, 6.5, 2.6, 0.9, '#fff3e0', 61);
  },
  stag(c) {
    shade(c, 0, 0, 14, 3);
    c.strokeStyle = '#d8d2c4'; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const x of [-9, -5, 5, 9]) { c.beginPath(); c.moveTo(x, -14); c.lineTo(x + (x < 0 ? -0.6 : 0.6), 0); c.stroke(); }
    c.fillStyle = '#f6f4ee'; ell(c, 0, -17, 13, 7); c.fill();
    c.beginPath(); c.moveTo(6, -20); c.lineTo(12, -30); c.lineTo(16, -28); c.lineTo(12, -17); c.closePath(); c.fill(); circ(c, 14, -30, 4.6); c.fill(); ell(c, 17.6, -28.6, 3, 2.1); c.fill();
    c.strokeStyle = '#ffd66b'; c.lineWidth = 1.4;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(13 + s * 1.5, -34); c.quadraticCurveTo(13 + s * 6, -40, 13 + s * 4, -48); c.moveTo(13 + s * 4.5, -40); c.lineTo(13 + s * 9, -43); c.moveTo(13 + s * 4.6, -45); c.lineTo(13 + s * 1.5, -49); c.stroke(); }
    c.fillStyle = '#1a1214'; circ(c, 15, -31, 0.95); c.fill(); circ(c, 19.8, -28.8, 0.8); c.fill();
    c.fillStyle = 'rgba(255,230,160,.35)'; ell(c, -2, -20, 8, 2.6); c.fill();
  },
};
const WILD_BOX = { bunny: [22, 26], bird: [22, 18], mouse: [26, 14], snail: [22, 18], fawn: [30, 30], stag: [44, 54] };
let PLANT_RES = 0;
function buildPlants(res) {
  if (res === PLANT_RES && SPR.plants) return;
  PLANT_RES = res;
  SPR.plants = {};
  for (const k of Object.keys(PLANT_DRAW)) {
    const [w, h, fn] = PLANT_DRAW[k];
    const f2 = art2On() && typeof PLANT_DRAW2 !== 'undefined' && PLANT_DRAW2[k];
    SPR.plants[k] = fitSprite((f2 ? 'plants2.' : 'plants.') + k, w, h, 4, res, (c) => { c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, 0, w * 0.32, w * 0.09); c.fill(); (f2 || fn)(c); });
  }
}
function buildWildArt() {
  const res = 3;
  SPR.wild = {}; SPR.wildUrl = {};
  buildPlants(3);
  for (const k of Object.keys(WILD_DRAW)) {
    const [w, h] = WILD_BOX[k];
    SPR.wild[k] = fitSprite('wild.' + k, w, h, 3, res, WILD_DRAW[k]);
    const F = SPR.wild[k], ic = mkCanvas(96, 96), x = ic.getContext('2d'), sc = 80 / Math.max(F.w, F.h);
    x.translate(48, 48 + F.h * sc / 2 - 3 * sc); x.scale(sc, sc); WILD_DRAW[k](x);
    try { SPR.wildUrl[k] = ic.toDataURL(); } catch (e) { SPR.wildUrl[k] = ''; }
  }
}
// ---- the Sanctuary: the Heart Tree and landmarks (base at 0,0) ----
const HUB_DRAW = {
  heart0: [240, 270, (c) => heartTreeArt(c, 0)],   // 03o_heartart.js
  heart1: [260, 290, (c) => heartTreeArt(c, 1)],
  heart2: [290, 310, (c) => heartTreeArt(c, 2)],
  den: [96, 74, (c) => {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, 44, 9); c.fill();
    c.fillStyle = grad(c, 0, -60, 0, 0, ['#7a5a3c', '#5a3e28']); c.beginPath(); c.moveTo(-44, 0); c.bezierCurveTo(-44, -62, 44, -62, 44, 0); c.closePath(); c.fill();
    canopy(c, 0, -46, 20, ['#2a5a32', '#3d7f44', '#5fa856'], [[0, 0, 0.9], [-0.9, 0.3, 0.6], [0.9, 0.3, 0.6]]);
    c.fillStyle = '#3a2416'; c.beginPath(); c.arc(0, -2, 17, Math.PI, 0); c.lineTo(17, 0); c.lineTo(-17, 0); c.fill();
    c.fillStyle = '#8a5a34'; c.beginPath(); c.arc(0, -2, 14, Math.PI, 0); c.lineTo(14, 0); c.lineTo(-14, 0); c.fill();
    c.strokeStyle = '#6a4226'; c.lineWidth = 1.2; for (const x of [-7, 0, 7]) { c.beginPath(); c.moveTo(x, -14); c.lineTo(x, 0); c.stroke(); }
    c.fillStyle = '#ffd66b'; circ(c, 8, -7, 1.8); c.fill();
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(28, -2); c.lineTo(28, -26); c.lineTo(34, -26); c.stroke(); c.fillStyle = '#ffd66b'; ell(c, 34, -20, 4, 5); c.fill();
  }],
  well: [104, 66, (c) => {
    c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, -6, 50, 14); c.fill();
    c.fillStyle = '#8d8a94'; ell(c, 0, -14, 48, 20); c.fill();
    c.fillStyle = grad(c, 0, -30, 0, 0, ['#173a5c', '#0c2238']); ell(c, 0, -15, 40, 15); c.fill();
    c.fillStyle = 'rgba(230,240,255,.85)'; ell(c, 8, -18, 8, 5); c.fill(); c.fillStyle = '#0c2238'; ell(c, 11, -19, 6, 4); c.fill();
    c.fillStyle = '#3f8a55'; for (const [x, y] of [[-20, -12], [-10, -20], [22, -10]]) { ell(c, x, y, 5, 2.6); c.fill(); }
    c.fillStyle = '#ffd0e6'; circ(c, -10, -21, 1.8); c.fill();
    c.fillStyle = '#a7a3ad'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ell(c, Math.cos(a) * 45, -14 + Math.sin(a) * 18, 6, 4, a); c.fill(); }
  }],
  path: [110, 112, (c) => {
    c.fillStyle = '#5a4a3a'; for (let i = 0; i < 5; i++) { ell(c, rr(-6, 6), -i * 9 + 6, 10 - i, 4 - i * 0.4); c.fill(); }
    for (const sx of [-1, 1]) {
      c.fillStyle = '#5a3a24'; c.fillRect(sx * 34 - 3, -84, 6, 84);
      c.strokeStyle = '#3a2a1a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(sx * 34, -84); c.lineTo(sx * 34 + sx * 10, -84); c.lineTo(sx * 34 + sx * 10, -76); c.stroke();
      c.fillStyle = '#ffd66b'; ell(c, sx * 34 + sx * 10, -70, 5, 6.5); c.fill();
    }
    c.strokeStyle = '#3d7f44'; c.lineWidth = 4; c.beginPath(); c.moveTo(-34, -80); c.quadraticCurveTo(0, -116, 34, -80); c.stroke();
    c.fillStyle = '#5fa856'; for (let i = 0; i < 9; i++) { const t = i / 8, x = -34 + 68 * t, y = -80 - Math.sin(t * Math.PI) * 26; leafShape(c, x, y, 5, 3, t * 3); }
    c.fillStyle = '#ff9cc8'; for (const t of [0.2, 0.5, 0.8]) { const x = -34 + 68 * t, y = -80 - Math.sin(t * Math.PI) * 26; flower(c, x, y + 2, 2.4, '#ff9cc8', '#ffe28a'); }
  }],
  board: [70, 80, (c) => {
    c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, 0, 28, 6); c.fill();
    c.fillStyle = '#5a3a24'; c.fillRect(-24, -64, 5, 64); c.fillRect(19, -64, 5, 64);
    c.fillStyle = '#8a5a34'; rrect(c, -28, -70, 56, 40, 4); c.fill();
    c.fillStyle = '#6a4226'; c.fillRect(-28, -54, 56, 2);
    c.fillStyle = '#f4ead8'; c.save(); c.translate(-12, -54); c.rotate(-0.1); c.fillRect(-9, -11, 18, 22); c.restore(); c.save(); c.translate(11, -52); c.rotate(0.08); c.fillRect(-8, -10, 16, 19); c.restore();
    c.fillStyle = '#ff6f8a'; circ(c, -12, -64, 2); c.fill(); circ(c, 11, -61, 2); c.fill();
  }],
  stone: [60, 84, (c) => {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, 24, 6); c.fill();
    c.fillStyle = grad(c, -20, -70, 20, 0, ['#9a9aa6', '#6c6c78', '#55555f']); c.beginPath(); c.moveTo(-20, 0); c.lineTo(-16, -62); c.quadraticCurveTo(0, -78, 16, -62); c.lineTo(20, 0); c.closePath(); c.fill();
    c.fillStyle = '#4f9a4a'; ell(c, -12, -6, 9, 5); c.fill(); ell(c, 10, -56, 8, 4); c.fill();
    c.strokeStyle = '#9ff4d0'; c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -50); c.moveTo(0, -30); c.lineTo(-9, -40); c.moveTo(0, -38); c.lineTo(9, -47); c.stroke();
  }],
};
function buildHubArt() {
  const res = 2;
  SPR.hub = {};
  for (const k of Object.keys(HUB_DRAW)) {
    const [w, h, fn] = HUB_DRAW[k];
    SPR.hub[k] = fitSprite('hub.' + k, w, h, 6, res, (c) => { if (k.startsWith('heart')) { c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, w * 0.34, w * 0.08); c.fill(); } (typeof INK_OUTLINE !== 'undefined' && INK_OUTLINE[k] ? ikOutlined(fn, INK_OUTLINE[k]) : fn)(c); });
  }
}
// a little picture of a grove type for the Field Guide
function groveArt(key, px) {
  const cv = mkCanvas(px, px), c = cv.getContext('2d'), es = key.split('+');
  c.scale(px / 96, px / 96);
  const g = c.createRadialGradient(48, 70, 4, 48, 70, 46); g.addColorStop(0, '#3f8a55'); g.addColorStop(1, 'rgba(47,107,70,0)');
  c.fillStyle = g; ell(c, 48, 72, 44, 18); c.fill();
  const draw = (k, x, y, s) => { const p = SPR.plants[k]; c.drawImage(p.cv, x - p.ax * s, y - p.ay * s, p.w * s, p.h * s); };
  if (es.length === 1) { draw(es[0] + '2', 48, 82, 1.05); draw(es[0] + '1', 22, 86, 1); draw(es[0] + '1', 76, 88, 0.9); }
  else { draw(es[0] + '2', 32, 84, 0.95); draw(es[1] + '2', 66, 86, 0.95); draw(es[0] + '1', 50, 92, 0.85); }
  return cv;
}

// ---- icons (48-unit box, centered) ----
function star(c, x, y, r1, r2, n) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / n; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
function flame(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 0.9, y + s * 0.9, x - s * 0.8, y - s * 0.2, x - s * 0.1, y - s); c.bezierCurveTo(x, y - s * 0.4, x + s * 0.4, y - s * 0.5, x + s * 0.35, y - s * 0.9); c.bezierCurveTo(x + s, y - s * 0.1, x + s * 0.8, y + s * 0.9, x, y + s); c.fill();
}
let LEAF_DEPTH = 0;   // > 0 while a leaf is being filled: the ink pen (03y4_inkcrit.js) leaves leaves unlined
function leafShape(c, x, y, l, w, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w, l, 0); c.quadraticCurveTo(0, w, -l, 0); LEAF_DEPTH++; c.fill(); LEAF_DEPTH--; c.restore(); }
function bellShape(c, x, y, s) {
  c.beginPath(); c.moveTo(x - s, y + s * 0.7); c.quadraticCurveTo(x - s * 0.8, y + s * 0.3, x - s * 0.75, y - s * 0.2); c.quadraticCurveTo(x - s * 0.7, y - s, x, y - s); c.quadraticCurveTo(x + s * 0.7, y - s, x + s * 0.75, y - s * 0.2); c.quadraticCurveTo(x + s * 0.8, y + s * 0.3, x + s, y + s * 0.7); c.closePath(); c.fill();
}
function boltShape(c, x, y, s) { c.beginPath(); c.moveTo(x + s * 0.2, y - s); c.lineTo(x - s * 0.5, y + s * 0.1); c.lineTo(x, y + s * 0.1); c.lineTo(x - s * 0.2, y + s); c.lineTo(x + s * 0.5, y - s * 0.15); c.lineTo(x, y - s * 0.15); c.closePath(); c.fill(); }
const ICON_DRAW = {
  bolt(c) { c.fillStyle = '#ff7a3d'; flame(c, -2, -3, 15); c.fillStyle = '#ffc04d'; flame(c, -1, 0, 10); c.fillStyle = '#fff3c0'; circ(c, 0, 5, 5); c.fill(); },
  phoenix(c) { c.fillStyle = '#ff7a3d'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-10, -4, -18, -6, -22, -14); c.bezierCurveTo(-12, -12, -6, -8, 0, -2); c.bezierCurveTo(6, -8, 12, -12, 22, -14); c.bezierCurveTo(18, -6, 10, -4, 0, 6); c.fill(); c.fillStyle = '#ffd36b'; c.beginPath(); c.moveTo(0, 20); c.lineTo(-6, 6); c.lineTo(0, -6); c.lineTo(6, 6); c.closePath(); c.fill(); c.fillStyle = '#fff3c0'; circ(c, 0, -4, 3.5); c.fill(); },
  orbit(c) { c.strokeStyle = 'rgba(217,255,107,.45)'; c.lineWidth = 2; circ(c, 0, 0, 15); c.stroke(); c.fillStyle = '#7a5a3a'; circ(c, 0, 0, 5); c.fill(); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - 0.5; c.fillStyle = 'rgba(217,255,107,.4)'; circ(c, Math.cos(a) * 15, Math.sin(a) * 15, 6.5); c.fill(); c.fillStyle = '#efffb0'; circ(c, Math.cos(a) * 15, Math.sin(a) * 15, 3.4); c.fill(); } },
  galaxy(c) { for (let i = 0; i < 14; i++) { const a = i * 0.7, r = 3 + i * 1.3; c.fillStyle = i % 2 ? '#efffb0' : '#9ffff0'; circ(c, Math.cos(a) * r, Math.sin(a) * r, 1.6 + i * 0.12); c.fill(); } c.fillStyle = '#fff'; circ(c, 0, 0, 3); c.fill(); },
  aura(c) { for (let i = 3; i >= 1; i--) { c.fillStyle = `rgba(255,184,77,${0.12 * i})`; circ(c, 0, 0, 6 + i * 6); c.fill(); } c.fillStyle = '#3b2415'; rrect(c, -5, -11, 10, 3, 1); c.fill(); c.fillStyle = '#ffd56e'; rrect(c, -4.5, -8, 9, 14, 3); c.fill(); c.fillStyle = '#fff6c7'; ell(c, 0, -1, 2.4, 4); c.fill(); c.fillStyle = '#3b2415'; rrect(c, -5, 6, 10, 3, 1); c.fill(); },
  sunflare(c) { c.fillStyle = '#ffb84d'; star(c, 0, 0, 21, 11, 12); c.fill(); c.fillStyle = '#ffe28a'; circ(c, 0, 0, 10); c.fill(); c.fillStyle = '#fff6d0'; circ(c, -2, -2, 5); c.fill(); },
  claw(c) { c.strokeStyle = '#e8f1ff'; c.lineCap = 'round'; c.lineWidth = 4; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-12 + i * 7, -16); c.quadraticCurveTo(4 + i * 7, -4, -4 + i * 7, 17); c.stroke(); } c.strokeStyle = 'rgba(150,200,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, -12); c.quadraticCurveTo(-3, -2, -11, 15); c.stroke(); },
  reaper(c) { c.fillStyle = '#dfe9ff'; c.beginPath(); c.arc(0, 0, 18, -Math.PI * 0.8, Math.PI * 0.8); c.arc(-6, 0, 14, Math.PI * 0.72, -Math.PI * 0.72, true); c.closePath(); c.fill(); c.fillStyle = '#9cc6ff'; star(c, 12, -12, 5, 2, 4); c.fill(); },
  bomb(c) { c.fillStyle = '#8a5a34'; ell(c, 0, 4, 11, 13); c.fill(); c.fillStyle = '#b07a48'; ell(c, -3, 0, 4, 6); c.fill(); c.strokeStyle = '#5fbf5a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(1, -14, 4, -17); c.stroke(); c.fillStyle = '#7fd46e'; leafShape(c, 8, -16, 6, 3.5, -0.5); leafShape(c, -3, -15, 5, 3, 0.6); },
  bloom(c) { c.fillStyle = '#f4a6c8'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ell(c, Math.cos(a) * 10, Math.sin(a) * 10, 8, 5, a); c.fill(); } c.fillStyle = '#ffd36b'; circ(c, 0, 0, 7); c.fill(); c.fillStyle = '#ff8a3d'; circ(c, 0, 0, 3); c.fill(); },
  zap(c) { c.fillStyle = '#e8b84a'; bellShape(c, -2, 2, 14); c.fillStyle = '#b58a2e'; circ(c, -2, 18, 3.4); c.fill(); c.fillStyle = '#fff3a0'; ell(c, -7, -2, 3, 6, 0.2); c.fill(); c.fillStyle = '#9ff4ff'; boltShape(c, 13, -6, 12); },
  choir(c) { c.fillStyle = '#e8b84a'; bellShape(c, -9, 4, 10); bellShape(c, 9, 4, 10); c.fillStyle = '#9ff4ff'; boltShape(c, 0, -10, 11); },
  leaf(c) { c.fillStyle = '#6fc95e'; leafShape(c, 2, 0, 18, 11, -0.6); c.strokeStyle = '#3d8a40'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, 10); c.lineTo(14, -10); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 21, 0.4, 1.5); c.stroke(); },
  cyclone(c) { c.strokeStyle = '#bff3d6'; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.lineWidth = 3.4 - i * 0.4; c.beginPath(); c.ellipse(i * 1.2 - 2, -14 + i * 7, 17 - i * 3, 4, 0, 0, Math.PI * 1.7); c.stroke(); } c.fillStyle = '#6fc95e'; leafShape(c, 12, -2, 5, 3, 0.8); },
  fang(c) { c.fillStyle = '#fff6e6'; c.beginPath(); c.moveTo(-10, -14); c.quadraticCurveTo(0, -18, 10, -14); c.quadraticCurveTo(8, 0, 1, 18); c.quadraticCurveTo(-7, 0, -10, -14); c.fill(); c.fillStyle = '#d9c9b0'; c.beginPath(); c.moveTo(3, -12); c.quadraticCurveTo(6, 0, 1, 14); c.quadraticCurveTo(5, 0, 6, -13); c.fill(); },
  kindling(c) { c.fillStyle = '#7a4f30'; rrect(c, -16, 8, 32, 6, 3); c.fill(); c.save(); c.rotate(-0.35); rrect(c, -16, 6, 30, 6, 3); c.fill(); c.restore(); c.fillStyle = '#ff7a3d'; flame(c, 0, -4, 12); c.fillStyle = '#ffd36b'; flame(c, 0, 0, 7); },
  wide(c) { c.fillStyle = '#8fdc6a'; leafShape(c, 0, 0, 20, 16, -0.4); c.strokeStyle = '#4c9e4f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-17, 7); c.lineTo(17, -7); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 6, -i * 2.4); c.lineTo(i * 6 - 3, -i * 2.4 - 7); c.stroke(); c.beginPath(); c.moveTo(i * 6, -i * 2.4); c.lineTo(i * 6 + 3, -i * 2.4 + 7); c.stroke(); } },
  moon(c) { c.strokeStyle = '#c9b6ff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -14); c.stroke(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(0, 2, 15, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-out'; circ(c, 7, -3, 13); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; star(c, 8, 8, 4, 1.6, 4); c.fill(); },
  paws(c) { c.fillStyle = '#ffd0a8'; ell(c, 2, 6, 9, 8); c.fill(); for (let i = 0; i < 4; i++) { const a = -Math.PI * 0.85 + i * 0.55; ell(c, 2 + Math.cos(a) * 13, 4 + Math.sin(a) * 13, 3.6, 4.4, a + Math.PI / 2); c.fill(); } c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-22, -4 + i * 7); c.lineTo(-13, -4 + i * 7); c.stroke(); } },
  fur(c) { c.fillStyle = '#b07a48'; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(12, -14, 16, -12); c.quadraticCurveTo(16, 8, 0, 19); c.quadraticCurveTo(-16, 8, -16, -12); c.quadraticCurveTo(-12, -14, 0, -18); c.fill(); c.fillStyle = '#e8c39a'; c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(8, -9, 10, -8); c.quadraticCurveTo(10, 5, 0, 12); c.quadraticCurveTo(-10, 5, -10, -8); c.quadraticCurveTo(-8, -9, 0, -12); c.fill(); c.fillStyle = '#ff6f8a'; c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-9, 0, -5, -8, 0, -3); c.bezierCurveTo(5, -8, 9, 0, 0, 7); c.fill(); },
  clover(c) { c.fillStyle = '#5fbf5a'; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-11, -6, -8, -17, 0, -10); c.bezierCurveTo(8, -17, 11, -6, 0, 0); c.fill(); c.restore(); } c.strokeStyle = '#3d8a40'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, 10, 10, 19); c.stroke(); },
  magnet(c) { c.strokeStyle = '#e8545a'; c.lineWidth = 9; c.beginPath(); c.arc(0, -2, 11, Math.PI, 0); c.lineTo(11, 12); c.moveTo(-11, -2); c.lineTo(-11, 12); c.stroke(); c.fillStyle = '#e8eef2'; c.fillRect(-15.5, 9, 9, 7); c.fillRect(6.5, 9, 9, 7); },
  jar(c) { c.fillStyle = 'rgba(190,230,255,.35)'; rrect(c, -12, -10, 24, 28, 7); c.fill(); c.strokeStyle = 'rgba(220,245,255,.8)'; c.lineWidth = 1.6; rrect(c, -12, -10, 24, 28, 7); c.stroke(); c.fillStyle = '#8a6644'; rrect(c, -9, -16, 18, 6, 2); c.fill(); c.fillStyle = 'rgba(217,255,107,.45)'; circ(c, 0, 5, 9); c.fill(); c.fillStyle = '#f2ffc0'; circ(c, 0, 5, 4); c.fill(); c.fillStyle = 'rgba(217,255,107,.8)'; circ(c, -5, -1, 1.6); c.fill(); circ(c, 6, 11, 1.4); c.fill(); },
  twin(c) { c.fillStyle = '#e9772e'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(s * 4, 4, s * 20, 2, s * 16, -16); c.bezierCurveTo(s * 12, -6, s * 6, -2, 0, 10); c.fill(); c.fillStyle = '#fff1df'; c.beginPath(); c.moveTo(s * 16, -16); c.bezierCurveTo(s * 19, -10, s * 19, -6, s * 18, -4); c.bezierCurveTo(s * 15, -7, s * 14, -11, s * 16, -16); c.fill(); c.fillStyle = '#e9772e'; } },
  petal(c) { c.fillStyle = grad(c, 0, -18, 0, 18, ['#f3ecff', '#b9a2f5']); c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-18, 6, -12, -14, 0, -18); c.bezierCurveTo(12, -14, 18, 6, 0, 18); c.fill(); c.strokeStyle = 'rgba(120,90,200,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -12); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; ell(c, -5, -6, 2.6, 5, 0.3); c.fill(); },
  hp(c) { c.fillStyle = '#ff5f7a'; c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-24, 2, -12, -20, 0, -7); c.bezierCurveTo(12, -20, 24, 2, 0, 17); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -8, -6, 3, 4.6, 0.6); c.fill(); },
  regen(c) { c.fillStyle = '#7ee0a1'; rrect(c, -5, -16, 10, 32, 3); c.fill(); rrect(c, -16, -5, 32, 10, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; rrect(c, -3, -14, 3, 12, 1.5); c.fill(); },
  armor(c) { c.fillStyle = '#9fb3c8'; c.beginPath(); c.moveTo(0, -18); c.lineTo(16, -11); c.quadraticCurveTo(16, 9, 0, 19); c.quadraticCurveTo(-16, 9, -16, -11); c.closePath(); c.fill(); c.fillStyle = '#6f86a0'; c.beginPath(); c.moveTo(0, -18); c.lineTo(16, -11); c.quadraticCurveTo(16, 9, 0, 19); c.closePath(); c.fill(); c.fillStyle = '#ffd36b'; star(c, 0, 0, 6, 2.6, 5); c.fill(); },
  cd(c) { c.fillStyle = '#c9a36b'; c.fillRect(-12, -18, 24, 4); c.fillRect(-12, 14, 24, 4); c.fillStyle = 'rgba(200,235,255,.5)'; c.beginPath(); c.moveTo(-9, -14); c.lineTo(9, -14); c.lineTo(1.5, 0); c.lineTo(9, 14); c.lineTo(-9, 14); c.lineTo(-1.5, 0); c.closePath(); c.fill(); c.fillStyle = '#ffd36b'; tri(c, -5, -10, 5, -10, 0, -2); c.fill(); tri(c, -7, 13, 7, 13, 0, 6); c.fill(); },
  area(c) { c.strokeStyle = '#ffb84d'; c.lineWidth = 2.5; circ(c, 0, 0, 8); c.stroke(); c.fillStyle = '#ffb84d'; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); tri(c, 0, -20, -6, -13, 6, -13); c.fill(); c.restore(); } },
  speed(c) { c.fillStyle = '#9ff4ff'; c.beginPath(); c.moveTo(-14, 10); c.quadraticCurveTo(-4, -18, 18, -16); c.quadraticCurveTo(4, -10, 2, 2); c.quadraticCurveTo(10, -4, 16, -4); c.quadraticCurveTo(4, 12, -14, 10); c.fill(); },
  dur(c) { c.strokeStyle = '#e8f1ff'; c.lineWidth = 2.6; circ(c, 0, 2, 15); c.stroke(); c.fillStyle = '#e8f1ff'; c.fillRect(-3, -19, 6, 5); c.strokeStyle = '#ffb84d'; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -8); c.moveTo(0, 2); c.lineTo(7, 6); c.stroke(); },
  luck(c) { ICON_DRAW.clover(c); },
  wick(c) { c.fillStyle = '#f4ead8'; rrect(c, -6, -4, 12, 22, 3); c.fill(); c.fillStyle = '#d9c9b0'; rrect(c, 1, -4, 5, 22, 2); c.fill(); c.strokeStyle = '#3b2415'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -9); c.stroke(); c.fillStyle = '#ff9a3d'; flame(c, 0, -15, 7); c.fillStyle = '#fff3c0'; flame(c, 0, -13, 3.5); c.strokeStyle = 'rgba(255,214,107,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 2, 20, -2.6, -0.5); c.stroke(); },
  bright(c) { c.fillStyle = '#ffd0e6'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ell(c, Math.cos(a) * 11, Math.sin(a) * 11, 7, 4, a); c.fill(); } c.fillStyle = '#ffe28a'; circ(c, 0, 0, 8); c.fill(); c.strokeStyle = '#fff6d0'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4; c.beginPath(); c.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); c.lineTo(Math.cos(a) * 22, Math.sin(a) * 22); c.stroke(); } },
  loop(c) { c.strokeStyle = '#ffd66b'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 14, 0.3, TAU - 0.2); c.stroke(); c.fillStyle = '#ffd0e6'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(c, Math.cos(a) * 4, Math.sin(a) * 4, 3); c.fill(); } c.fillStyle = '#ffe28a'; circ(c, 0, 0, 2.6); c.fill(); },
  growth(c) { ICON_DRAW.jar(c); },
  greed(c) { c.fillStyle = '#7a5236'; c.beginPath(); c.moveTo(-14, 18); c.quadraticCurveTo(-20, -2, -6, -8); c.lineTo(6, -8); c.quadraticCurveTo(20, -2, 14, 18); c.closePath(); c.fill(); c.fillStyle = '#5a3a24'; rrect(c, -8, -13, 16, 6, 2); c.fill(); c.save(); c.translate(0, 5); c.scale(0.45, 0.45); ICON_DRAW.petal(c); c.restore(); },
  reroll(c) { c.fillStyle = '#f4efe6'; rrect(c, -15, -15, 30, 30, 7); c.fill(); c.fillStyle = '#3a2a4a'; for (const [x, y] of [[-7, -7], [7, 7], [0, 0], [7, -7], [-7, 7]]) { circ(c, x, y, 3); c.fill(); } },
  banish(c) { c.strokeStyle = '#ff6f8a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13, -13); c.lineTo(13, 13); c.moveTo(13, -13); c.lineTo(-13, 13); c.stroke(); },
  revive(c) { c.fillStyle = '#fff6e6'; c.beginPath(); c.moveTo(12, -18); c.quadraticCurveTo(-14, -10, -12, 16); c.quadraticCurveTo(4, 4, 12, -18); c.fill(); c.strokeStyle = '#c9a36b'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-14, 19); c.quadraticCurveTo(0, 0, 11, -16); c.stroke(); },
  choice(c) { for (let i = 0; i < 4; i++) { c.save(); c.rotate((i - 1.5) * 0.28); c.fillStyle = i === 3 ? '#ffb84d' : '#e8f1ff'; rrect(c, -7, -20, 14, 22, 3); c.fill(); c.restore(); } },
  gloom(c) { c.save(); c.scale(16, 16); ENEMY_DRAW.blob(c); c.restore(); c.fillStyle = '#ff6fb0'; circ(c, -5, -1.6, 2.6); c.fill(); circ(c, 5, -1.6, 2.6); c.fill(); },
  chest(c) { c.fillStyle = '#7a4a2a'; rrect(c, -17, -6, 34, 22, 3); c.fill(); c.fillStyle = '#9a5f35'; c.beginPath(); c.moveTo(-17, -4); c.quadraticCurveTo(-17, -18, 0, -18); c.quadraticCurveTo(17, -18, 17, -4); c.closePath(); c.fill(); c.fillStyle = '#ffd36b'; c.fillRect(-17, -6, 34, 4); c.fillRect(-3, -18, 6, 34); c.fillStyle = '#fff3b0'; rrect(c, -4, -4, 8, 8, 2); c.fill(); },
  heal(c) { c.fillStyle = '#d6304a'; circ(c, -6, 4, 9); c.fill(); circ(c, 7, 6, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; circ(c, -9, 1, 2.4); c.fill(); circ(c, 4, 3, 2); c.fill(); c.fillStyle = '#5fbf5a'; leafShape(c, 2, -10, 7, 3.6, -0.4); },
  pouch(c) { ICON_DRAW.greed(c); },
  bell(c) { c.fillStyle = '#9fd8ff'; bellShape(c, 0, 0, 15); c.fillStyle = '#6fa8d8'; circ(c, 0, 16, 3.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, -6, -4, 3, 6, 0.2); c.fill(); },
  lantern(c) { ICON_DRAW.aura(c); },
  paw(c) { c.fillStyle = '#ffd0e6'; ell(c, 0, 7, 10, 8.5); c.fill(); for (let i = 0; i < 4; i++) { const a = -Math.PI * 0.86 + i * 0.57; ell(c, Math.cos(a) * 14, 4 + Math.sin(a) * 14, 4, 5, a + Math.PI / 2); c.fill(); } c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -3, 4, 3, 2, -0.4); c.fill(); },
  guide(c) { c.fillStyle = '#5a3a24'; rrect(c, -16, -18, 32, 36, 4); c.fill(); c.fillStyle = '#7a5236'; rrect(c, -13, -18, 29, 34, 3); c.fill(); c.fillStyle = '#f4ead8'; c.fillRect(-11, -15, 24, 28); c.fillStyle = '#5fbf5a'; leafShape(c, 1, -1, 9, 5, -0.7); c.strokeStyle = '#3d8a40'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 7); c.lineTo(8, -8); c.stroke(); c.fillStyle = '#ff9cc8'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(c, 6 + Math.cos(a) * 2.4, 8 + Math.sin(a) * 2.4, 1.8); c.fill(); } },
  sprout(c) { c.fillStyle = '#ff6f8a'; c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-22, 4, -12, -16, 0, -5); c.bezierCurveTo(12, -16, 22, 4, 0, 18); c.fill(); c.strokeStyle = '#3d8a40'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(1, -12, 4, -18); c.stroke(); c.fillStyle = '#7fd46e'; leafShape(c, 9, -16, 7, 4, -0.5); leafShape(c, -4, -14, 6, 3.4, 0.7); },
  warden(c) { c.fillStyle = '#e8d3a8'; c.beginPath(); c.moveTo(-17, 8); c.quadraticCurveTo(-4, -2, 12, -16); c.lineTo(18, -10); c.quadraticCurveTo(2, 6, -10, 16); c.closePath(); c.fill(); c.fillStyle = '#b08a5a'; ell(c, 15, -13, 4, 6, 0.8); c.fill(); c.strokeStyle = '#ffe28a'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-14, 12, 8 + i * 6, -1.9, -0.9); c.stroke(); } },
  thumb(c) { c.fillStyle = '#b5653a'; c.beginPath(); c.moveTo(-12, 2); c.lineTo(12, 2); c.lineTo(9, 18); c.lineTo(-9, 18); c.closePath(); c.fill(); c.fillStyle = '#8a4a2a'; c.fillRect(-13, 0, 26, 5); c.strokeStyle = '#3d8a40'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-1, -9, 2, -16); c.stroke(); c.fillStyle = '#7fd46e'; leafShape(c, 8, -12, 8, 4.5, -0.5); leafShape(c, -7, -9, 7, 4, 0.6); },
  grove(c) { c.fillStyle = '#5a3a24'; c.fillRect(-3, 4, 6, 14); c.fillStyle = '#2f6b3a'; circ(c, -8, -2, 10); c.fill(); circ(c, 8, -2, 10); c.fill(); circ(c, 0, -10, 11); c.fill(); c.fillStyle = '#5fb06a'; circ(c, -4, -12, 6); c.fill(); circ(c, 7, -6, 5); c.fill(); },
  e_bloom(c) { c.fillStyle = '#ff9cc8'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; ell(c, Math.cos(a) * 9, Math.sin(a) * 9, 8, 6, a); c.fill(); } c.fillStyle = '#ffe28a'; circ(c, 0, 0, 6); c.fill(); },
  e_glow(c) { c.fillStyle = 'rgba(127,232,255,.3)'; circ(c, 0, 0, 18); c.fill(); c.fillStyle = 'rgba(127,232,255,.55)'; circ(c, 0, 0, 11); c.fill(); c.fillStyle = '#e9fdff'; circ(c, 0, 0, 6); c.fill(); c.fillStyle = 'rgba(200,240,255,.7)'; ell(c, -7, -8, 6, 3.5, 0.5); c.fill(); ell(c, 7, -8, 6, 3.5, -0.5); c.fill(); },
  e_thorn(c) { c.strokeStyle = '#6b3b2a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, 14); c.quadraticCurveTo(0, 2, 15, -15); c.stroke(); c.fillStyle = '#6b3b2a'; for (const [x, y, a] of [[-8, 8, -1.2], [0, 1, 1.8], [7, -6, -1.1], [-2, 5, 2]]) { c.save(); c.translate(x, y); c.rotate(a); tri(c, -2.5, 0, 2.5, 0, 0, -8); c.fill(); c.restore(); } c.fillStyle = '#ff5a6a'; circ(c, 10, 2, 4); c.fill(); circ(c, 4, 8, 3.4); c.fill(); },
  e_spore(c) { c.fillStyle = '#f1e2c4'; rrect(c, -4, -2, 8, 18, 3); c.fill(); c.fillStyle = '#ffb84a'; c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-17, -20, 17, -20, 17, 0); c.quadraticCurveTo(0, 4, -17, 0); c.fill(); c.fillStyle = '#fff3d6'; circ(c, -7, -7, 3); c.fill(); circ(c, 5, -10, 2.4); c.fill(); circ(c, 9, -3, 2); c.fill(); },
  e_root(c) { c.fillStyle = '#8a5a34'; ell(c, 0, 5, 11, 13); c.fill(); c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(-13, -3); c.quadraticCurveTo(0, -16, 13, -3); c.quadraticCurveTo(0, 0, -13, -3); c.fill(); c.strokeStyle = '#5a3a24'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -10); c.lineTo(2, -17); c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; ell(c, -4, 4, 3, 6, 0.3); c.fill(); },
};
const ICON_SIZE = 96;
function buildIcons() {
  for (const k of Object.keys(ICON_DRAW)) {
    const cv = mkCanvas(ICON_SIZE, ICON_SIZE), c = cv.getContext('2d');
    c.scale(ICON_SIZE / 48, ICON_SIZE / 48); c.translate(24, 24);
    try { ICON_DRAW[k](c); } catch (e) { /* keep blank */ }
    SPR.icons[k] = cv;
    try { SPR.iconUrl[k] = cv.toDataURL(); } catch (e) { SPR.iconUrl[k] = ''; }
  }
}
function iconImg(id, cls) { return `<img class="${cls || 'ico'}" alt="" src="${SPR.iconUrl[id] || ''}">`; }
// Swaps in painted sprites (NEW_ART, 03j_newart.js) for drawn ones as their images decode. The drawn sprite's designed box
// (w0/h0) is kept so spacing rules don't change; a piece's satchel icon is redrawn from the painting too.
function applyNewArt() {
  if (typeof Image === 'undefined') return;
  if (art2On()) return;   // sample mode: everything code-drawn
  // painted ground tiles take the place of a land's drawn ground once decoded
  if (typeof NEW_GROUND !== 'undefined') for (const key of Object.keys(NEW_GROUND)) {
    const im = new Image();
    im.onload = () => { const cv = mkCanvas(im.width, im.height); cv.getContext('2d').drawImage(im, 0, 0); SPR.grounds = SPR.grounds || {}; SPR.grounds[key] = { cv, res: im.width / TILE, art: true }; if (typeof View !== 'undefined') View.pat = null; };
    im.src = NEW_GROUND[key];
  }
  // painted scenery props replace the drawn ones in place (same box, same anchor)
  if (typeof NEW_DECOR !== 'undefined') for (const key of Object.keys(NEW_DECOR)) {
    const im = new Image();
    im.onload = () => { const d = SPR.ldecor && SPR.ldecor[key]; if (!d) return; const cv = mkCanvas(im.width, im.height); cv.getContext('2d').drawImage(im, 0, 0); d.cv = cv; d.art = true; };
    im.src = NEW_DECOR[key];
  }
  if (typeof NEW_ART === 'undefined') return;
  for (const key of Object.keys(NEW_ART)) {
    const A = NEW_ART[key], [g, k] = key.split('.'), old = SPR[g] && SPR[g][k], im = new Image();
    im.onload = () => {
      const cv = mkCanvas(im.width, im.height); cv.getContext('2d').drawImage(im, 0, 0);
      SPR[g][k] = { cv, w: A.w, h: A.h, ax: A.w / 2, ay: A.h - A.b, w0: old ? old.w0 || old.w : A.w, h0: old ? old.h0 || old.h : A.h, art: true };
      if (g === 'piece' && SPR.pieceUrl) {
        const ic = mkCanvas(96, 96), x = ic.getContext('2d'), sc = 88 / Math.max(A.w, A.h);
        x.drawImage(cv, 48 - A.w * sc / 2, 48 - A.h * sc / 2, A.w * sc, A.h * sc);
        try { SPR.pieceUrl[k] = ic.toDataURL(); } catch (e) { /* keep the drawn icon */ }
      }
    };
    im.src = A.src;
  }
}
function buildArt() {
  setSpriteRes(2);
  for (const ch of CHARS) buildPlayerSprite(ch.id);
  buildGround();
  buildDecor();
  buildIcons();
  buildWildArt();
  buildHubArt();
  buildVillageArt();
  buildHomeArt();
  applyNewArt();
  const eyeCols = new Set(Object.values(ENEMIES).map((e) => e.eye));
  for (const col of eyeCols) SPR.eyes[col] = glowSprite(col, true);
}
