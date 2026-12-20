// ---------- boss art: three dawn bosses and three mini bosses (unit radius, facing right) ----------
function rgrad(c, x, y, r, stops) { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
Object.assign(ENEMY_DRAW, {
  // the Bramble Wyrm's head: a thorny serpent skull with a lime glare (its body is drawn segment by segment)
  wyrm(c) {
    shade(c, -0.1, 0.78, 1.0, 0.2);
    c.fillStyle = '#18240f';
    for (let i = 0; i < 6; i++) { const x = -0.78 + i * 0.27; tri(c, x - 0.13, -0.46, x - 0.04 - i * 0.03, -1.05 + Math.abs(i - 2) * 0.09, x + 0.12, -0.5); c.fill(); }
    c.fillStyle = grad(c, 0, -0.8, 0, 0.6, ['#55783e', '#2e4424', '#151f0f']);
    c.beginPath(); c.moveTo(-0.98, 0.1); c.bezierCurveTo(-0.95, -0.72, 0.35, -0.82, 0.95, -0.36); c.quadraticCurveTo(1.32, -0.18, 1.3, 0.02);
    c.lineTo(0.95, 0.12); c.quadraticCurveTo(0.6, 0.62, -0.2, 0.62); c.quadraticCurveTo(-0.85, 0.58, -0.98, 0.1); c.fill();
    // open jaw
    c.fillStyle = '#20090f'; c.beginPath(); c.moveTo(0.3, 0.12); c.lineTo(1.2, 0.05); c.quadraticCurveTo(0.95, 0.42, 0.35, 0.32); c.closePath(); c.fill();
    c.fillStyle = '#efe6c8';
    for (let i = 0; i < 4; i++) { const x = 0.48 + i * 0.18; tri(c, x, 0.09, x + 0.06, 0.24, x + 0.11, 0.08); c.fill(); tri(c, x + 0.04, 0.33 - i * 0.03, x + 0.09, 0.2, x + 0.14, 0.31 - i * 0.03); c.fill(); }
    c.fillStyle = grad(c, 0, 0.2, 0, 0.6, ['#3c5530', '#1a2612']); c.beginPath(); c.moveTo(0.35, 0.32); c.quadraticCurveTo(0.95, 0.42, 1.12, 0.12); c.quadraticCurveTo(0.9, 0.66, 0.1, 0.6); c.closePath(); c.fill();
    // bark grooves and cheek thorns
    c.strokeStyle = 'rgba(10,16,6,.6)'; c.lineWidth = 0.05;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-0.85 + i * 0.3, -0.35 + i * 0.04); c.quadraticCurveTo(-0.6 + i * 0.3, 0.05, -0.75 + i * 0.32, 0.45); c.stroke(); }
    c.fillStyle = '#18240f'; tri(c, -0.2, 0.42, -0.42, 0.85, -0.02, 0.5); c.fill(); tri(c, 0.15, 0.5, 0.05, 0.9, 0.32, 0.52); c.fill();
    c.fillStyle = 'rgba(200,255,140,.14)'; ell(c, -0.2, -0.45, 0.45, 0.13, -0.15); c.fill();
    c.fillStyle = '#0c1206'; ell(c, 0.42, -0.34, 0.15, 0.11, -0.2); c.fill(); ell(c, 0.7, -0.3, 0.13, 0.09, -0.2); c.fill(); circ(c, 1.18, -0.08, 0.04); c.fill();
  },
  // the Moonless Eye: a floating knot of gloom around one great eye, its tendrils trailing
  eye(c, f) {
    c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 1.25, 0.7, 0.14); c.fill();
    c.strokeStyle = '#1d1232'; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = -0.62 + i * 0.21, sw = (f ? 1 : -1) * (i % 2 ? 0.16 : -0.12);
      c.lineWidth = 0.13 - Math.abs(i - 3) * 0.012; c.beginPath(); c.moveTo(x, 0.55); c.quadraticCurveTo(x + sw, 0.95, x - sw * 0.6, 1.32 - Math.abs(i - 3) * 0.06); c.stroke();
    }
    c.fillStyle = '#140c24';
    for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.95 + i * 0.24; tri(c, Math.cos(a - 0.1) * 0.85, Math.sin(a - 0.1) * 0.85, Math.cos(a) * 1.18, Math.sin(a) * 1.18, Math.cos(a + 0.1) * 0.85, Math.sin(a + 0.1) * 0.85); c.fill(); }
    c.fillStyle = rgrad(c, -0.2, -0.3, 1.1, ['#5a4690', '#2a1d4a', '#0e0a1c']); circ(c, 0, 0, 0.95); c.fill();
    // the eye
    c.fillStyle = '#07040f'; ell(c, 0, -0.12, 0.7, 0.5); c.fill();
    c.fillStyle = grad(c, 0, -0.55, 0, 0.3, ['#fbf6ff', '#d6c8f4', '#9e8cc8']); ell(c, 0, -0.12, 0.62, 0.42); c.fill();
    c.strokeStyle = 'rgba(190,60,120,.5)'; c.lineWidth = 0.025;
    for (const [x0, y0, x1, y1] of [[-0.58, -0.1, -0.32, -0.05], [-0.5, -0.32, -0.3, -0.2], [0.58, -0.08, 0.33, -0.02], [0.5, 0.05, 0.3, -0.04], [-0.4, 0.12, -0.28, 0.02]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 0.05, x1, y1); c.stroke(); }
    c.fillStyle = rgrad(c, 0, -0.12, 0.32, ['#e6f6ff', '#82bcff', '#2a4c9e']); circ(c, 0, -0.12, 0.3); c.fill();
    c.fillStyle = '#04030a'; ell(c, 0, -0.12, 0.07, 0.25); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; circ(c, -0.1, -0.24, 0.06); c.fill();
    c.fillStyle = 'rgba(20,12,40,.55)'; c.beginPath(); c.ellipse(0, -0.12, 0.62, 0.42, 0, Math.PI, TAU); c.ellipse(0, -0.3, 0.66, 0.28, 0, TAU, Math.PI, true); c.fill();
  },
  // the Withering Queen: a vast pale moth with blighted, tattered wings and a crown of feathery horns
  blight(c, f) {
    shade(c, 0, 1.0, 0.9, 0.18);
    const up = f === 0;
    // broad, scalloped wings (fore and hind) with blighted eye-spots
    const wing = (tipX, tipY, back) => {
      const bx = 0.05, by = -0.12, sx = Math.sign(tipX);
      c.fillStyle = grad(c, 0, tipY - 0.2, 0, 0.4, back ? ['#b4c494', '#6e7e54', '#323c26'] : ['#eef5d2', '#a8bc82', '#4c5c3c']);
      c.beginPath(); c.moveTo(bx, by);
      c.bezierCurveTo(bx + tipX * 0.25, by + tipY * 0.95, tipX * 0.75, tipY * 1.12, tipX, tipY);
      c.bezierCurveTo(tipX * 1.12, tipY * 0.55, tipX * 0.95, tipY * 0.12 + 0.12, tipX * 0.55, 0.22);
      c.quadraticCurveTo(tipX * 0.62, 0.62, tipX * 0.28, 0.58); c.quadraticCurveTo(bx + 0.02 * sx, 0.42, bx, by); c.fill();
      c.fillStyle = back ? '#2c3420' : '#3a4630';
      for (let k = 0; k < 4; k++) { const t = 0.3 + k * 0.17, x = tipX * (1.05 - t * 0.55), y = tipY * (0.55 - t * 0.55) + 0.2 * t; tri(c, x, y, x - sx * 0.12, y + 0.06, x - sx * 0.02, y + 0.16); c.fill(); }
      c.strokeStyle = 'rgba(40,50,30,.4)'; c.lineWidth = 0.03;
      for (const f of [0.55, 0.8, 1.0]) { c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(tipX * 0.4 * f, tipY * 0.8 * f, tipX * 0.95 * f, tipY * (0.95 - 0.35 * (1 - f))); c.stroke(); }
      const ex = tipX * 0.58, ey = tipY * 0.6;
      c.fillStyle = '#2a1f38'; ell(c, ex, ey, 0.2, 0.16); c.fill(); c.fillStyle = '#d6ff7a'; ell(c, ex, ey, 0.1, 0.08); c.fill(); c.fillStyle = '#1a1424'; circ(c, ex, ey, 0.04); c.fill();
    };
    if (up) { wing(-0.85, -1.5, true); wing(1.0, -1.42, false); }
    else { wing(-1.55, -0.62, true); wing(1.45, -0.7, false); }
    // furry body: abdomen, thorax and head
    c.fillStyle = grad(c, 0, -0.4, 0, 0.6, ['#4a3a5a', '#2a2036', '#140e1c']);
    ell(c, -0.42, 0.22, 0.55, 0.3, 0.25); c.fill();
    c.strokeStyle = 'rgba(214,255,122,.35)'; c.lineWidth = 0.035; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-0.42 - 0.25 + i * 0.15, 0.22 + (i - 1.5) * 0.04, 0.05, 0.25, 0.25, 0, TAU); c.stroke(); }
    c.fillStyle = grad(c, 0, -0.5, 0, 0.3, ['#5c4a6c', '#2c2238']); circ(c, 0.12, -0.02, 0.36); c.fill();
    c.fillStyle = '#1e1628'; circ(c, 0.45, -0.28, 0.27); c.fill();
    c.strokeStyle = '#e8f0c0'; c.lineWidth = 0.035; c.lineCap = 'round';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0.42, -0.48); c.quadraticCurveTo(0.42 + s * 0.2, -0.95, 0.35 + s * 0.45, -1.05); c.stroke(); for (let k = 1; k < 5; k++) { const t = k / 5, x = 0.42 + s * 0.2 * t * 2 * (1 - t) + (0.35 + s * 0.45 - 0.42) * t * t, y = -0.48 + (-0.95 + 0.48) * 2 * t * (1 - t) + (-1.05 + 0.48) * t * t; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 0.1, y - 0.06); c.stroke(); } }
    c.fillStyle = '#0a0710'; ell(c, 0.34, -0.34, 0.1, 0.08); c.fill(); ell(c, 0.56, -0.3, 0.09, 0.07); c.fill();
    c.fillStyle = 'rgba(230,240,200,.5)'; for (let i = 0; i < 5; i++) { circ(c, -0.1 + i * 0.1, 0.12 + (i % 2) * 0.06, 0.03); c.fill(); }
  },
  // the Mire Toad: a warty, mossy giant; frame 1 is mid-leap
  toad(c, f) {
    const leap = f === 1;
    shade(c, 0, 0.92, 1.05, 0.2);
    c.save(); if (leap) { c.translate(0, -0.12); c.rotate(-0.12); }
    c.fillStyle = '#26301a';
    if (leap) { ell(c, -1.05, 0.55, 0.55, 0.16, 0.25); c.fill(); ell(c, -1.45, 0.72, 0.28, 0.1, 0.1); c.fill(); }
    else { ell(c, -0.62, 0.62, 0.42, 0.3, -0.3); c.fill(); ell(c, -0.5, 0.86, 0.36, 0.1); c.fill(); }
    c.fillStyle = grad(c, 0, -0.75, 0, 0.8, ['#6a7a40', '#3d4a26', '#1f2713']);
    c.beginPath(); c.moveTo(-0.95, 0.35); c.bezierCurveTo(-1.05, -0.55, -0.2, -0.82, 0.3, -0.62); c.bezierCurveTo(0.95, -0.45, 1.15, 0.0, 1.0, 0.3); c.quadraticCurveTo(0.7, 0.78, 0.0, 0.76); c.quadraticCurveTo(-0.75, 0.74, -0.95, 0.35); c.fill();
    c.fillStyle = grad(c, 0, 0.1, 0, 0.75, ['#b4a874', '#857a4c']); ell(c, 0.32, 0.45, 0.58, 0.28, -0.05); c.fill();
    // eye bumps and the wide mouth
    c.fillStyle = '#4a5a2c'; circ(c, 0.12, -0.56, 0.2); c.fill(); circ(c, 0.48, -0.5, 0.18); c.fill();
    c.fillStyle = '#121608'; circ(c, 0.12, -0.56, 0.13); c.fill(); circ(c, 0.48, -0.5, 0.12); c.fill();
    c.strokeStyle = '#141a0a'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0.05, 0.08); c.quadraticCurveTo(0.6, 0.3, 1.05, 0.06); c.stroke();
    c.fillStyle = 'rgba(160,190,90,.55)'; for (const [x, y, r] of [[-0.55, -0.2, 0.07], [-0.3, -0.45, 0.06], [-0.72, 0.08, 0.06], [0.75, -0.2, 0.05], [-0.15, -0.15, 0.05], [-0.45, 0.25, 0.05]]) { circ(c, x, y, r); c.fill(); }
    c.fillStyle = '#7ab05a'; ell(c, -0.35, -0.62, 0.22, 0.08, -0.3); c.fill(); ell(c, -0.12, -0.7, 0.12, 0.05, 0.2); c.fill();
    c.fillStyle = '#26301a'; if (leap) { ell(c, 0.75, 0.62, 0.3, 0.1, 0.5); c.fill(); } else { ell(c, 0.62, 0.78, 0.3, 0.12); c.fill(); }
    c.restore();
  },
  // the Lantern Thief: a ragged, floating hood that hoards stolen lights
  thief(c, f) {
    c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 1.15, 0.6, 0.12); c.fill();
    c.fillStyle = '#3a2c22'; circ(c, -0.58, -0.1, 0.4); c.fill();
    c.fillStyle = 'rgba(255,238,160,.9)'; for (const [x, y] of [[-0.7, -0.22], [-0.48, -0.02], [-0.66, 0.08], [-0.45, -0.3]]) { circ(c, x, y, 0.06); c.fill(); }
    c.strokeStyle = '#2a201a'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.6, -0.48); c.quadraticCurveTo(-0.4, -0.6, -0.25, -0.5); c.stroke();
    c.fillStyle = grad(c, 0, -1.05, 0, 1.0, ['#4a5a82', '#252f50', '#0e1124']);
    c.beginPath(); c.moveTo(0.3, -1.05); c.bezierCurveTo(0.95, -0.95, 0.85, -0.1, 0.72, 0.3);
    const o = f ? 0.07 : -0.07;
    for (let k = 0; k < 6; k++) { const x = 0.72 - (k + 1) * 0.25; c.lineTo(x + 0.12, 0.62 + (k % 2 ? 0.32 + o : 0.05 - o)); c.lineTo(x, 0.55 + (k % 2 ? 0 : 0.28 + o)); }
    c.bezierCurveTo(-0.9, -0.3, -0.3, -1.0, 0.3, -1.05); c.fill();
    c.fillStyle = '#04050c'; ell(c, 0.34, -0.36, 0.36, 0.3, -0.15); c.fill();
    c.fillStyle = 'rgba(255,255,255,.08)'; ell(c, 0.05, -0.75, 0.3, 0.12, -0.4); c.fill();
    // a long arm holding one stolen lantern
    c.strokeStyle = '#1a2038'; c.lineWidth = 0.12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.55, 0.05); c.quadraticCurveTo(0.95, 0.0, 1.08, 0.22); c.stroke();
    c.strokeStyle = '#8a7a5a'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(1.08, 0.22); c.lineTo(1.08, 0.32); c.stroke();
    c.fillStyle = rgrad(c, 1.08, 0.48, 0.22, ['#ffffff', '#ffe58a', 'rgba(255,200,80,.0)']); circ(c, 1.08, 0.48, 0.26); c.fill();
    c.fillStyle = '#5a4a32'; rrect(c, 0.98, 0.32, 0.2, 0.3, 0.05); c.fill(); c.fillStyle = '#fff0a8'; rrect(c, 1.01, 0.36, 0.14, 0.22, 0.04); c.fill();
  },
  // the Gloomcap Elder: an ancient mushroom with a drooping beard and glowing spots
  elder(c) {
    shade(c, 0, 0.95, 1.1, 0.2);
    c.fillStyle = grad(c, -0.5, 0, 0.5, 0, ['#8a7e6e', '#c4b8a4', '#7e7262']); rrect(c, -0.5, -0.32, 1.0, 1.24, 0.3); c.fill();
    c.fillStyle = '#5c5246'; ell(c, -0.4, 0.92, 0.3, 0.1); c.fill(); ell(c, 0.4, 0.92, 0.3, 0.1); c.fill();
    c.fillStyle = '#16100c'; ell(c, -0.24, 0.1, 0.13, 0.11); c.fill(); ell(c, 0.24, 0.1, 0.13, 0.11); c.fill();
    c.strokeStyle = '#4a4036'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(-0.4, -0.05); c.lineTo(-0.1, 0.0); c.moveTo(0.4, -0.05); c.lineTo(0.1, 0.0); c.stroke();
    c.strokeStyle = '#9aa088'; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const x = -0.34 + i * 0.085; c.lineWidth = 0.06; c.beginPath(); c.moveTo(x, 0.26); c.quadraticCurveTo(x + (i % 2 ? 0.05 : -0.05), 0.6, x * 0.7, 0.78 + (i % 3) * 0.06); c.stroke(); }
    c.fillStyle = '#3a2c4a'; c.beginPath(); c.moveTo(-1.15, -0.22); c.quadraticCurveTo(0, 0.02, 1.15, -0.22); c.quadraticCurveTo(0, -0.12, -1.15, -0.22); c.fill();
    c.strokeStyle = 'rgba(60,40,80,.8)'; c.lineWidth = 0.025; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 0.15, -0.16); c.lineTo(i * 0.17, -0.06 + Math.abs(i) * -0.012); c.stroke(); }
    c.fillStyle = grad(c, 0, -1.25, 0, -0.15, ['#8a5ac8', '#5a3290', '#2e1a4e']);
    c.beginPath(); c.moveTo(-1.2, -0.2); c.bezierCurveTo(-1.25, -1.35, 1.25, -1.35, 1.2, -0.2); c.quadraticCurveTo(0, -0.08, -1.2, -0.2); c.fill();
    c.fillStyle = '#e8d6ff'; for (const [x, y, r] of [[-0.6, -0.65, 0.14], [-0.15, -0.95, 0.12], [0.35, -0.75, 0.15], [0.8, -0.45, 0.1], [-0.92, -0.35, 0.08], [0.1, -0.5, 0.08]]) { circ(c, x, y, r); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.14)'; ell(c, -0.45, -0.95, 0.4, 0.14, -0.3); c.fill();
    c.fillStyle = '#5f8a4c'; ell(c, -0.85, -0.3, 0.22, 0.07, 0.2); c.fill(); ell(c, 0.65, -0.24, 0.16, 0.06, -0.2); c.fill();
  },
});
// a segment of the Wyrm's body (radius 1), drawn rotated along the body
function buildWyrmSeg() {
  const R = 32 * 3, S = Math.ceil(R * 2 * 1.5), cv = mkCanvas(S, S), c = cv.getContext('2d');
  c.translate(S / 2, S / 2); c.scale(R, R);
  c.fillStyle = '#152010';
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.42; tri(c, Math.cos(a - 0.16) * 0.8, Math.sin(a - 0.16) * 0.8, Math.cos(a) * 1.38, Math.sin(a) * 1.38, Math.cos(a + 0.16) * 0.8, Math.sin(a + 0.16) * 0.8); c.fill(); }
  tri(c, -0.5, 0.6, -0.65, 1.05, -0.2, 0.75); c.fill(); tri(c, 0.4, 0.62, 0.55, 1.05, 0.15, 0.78); c.fill();
  c.fillStyle = grad(c, 0, -0.9, 0, 0.9, ['#4c6c38', '#2a3e20', '#121b0c']); circ(c, 0, 0, 0.88); c.fill();
  c.strokeStyle = 'rgba(8,14,4,.55)'; c.lineWidth = 0.07;
  for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 0.35 - 0.1, -0.75); c.quadraticCurveTo(i * 0.4 + 0.05, 0, i * 0.35 - 0.05, 0.78); c.stroke(); }
  c.fillStyle = 'rgba(200,255,140,.12)'; ell(c, -0.2, -0.45, 0.4, 0.14, -0.2); c.fill();
  const fv = mkCanvas(S, S), fc = fv.getContext('2d'); fc.drawImage(cv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = '#fff'; fc.fillRect(0, 0, S, S);
  return { cv, fv, S, R };
}
for (const t of ['wyrm', 'eye', 'blight', 'toad', 'thief', 'elder', 'mother', 'hollow']) ICON_DRAW['gl_' + t] = (c) => { c.save(); c.scale(13, 13); ENEMY_DRAW[t](c, 0); const d = ENEMIES[t]; for (const [x, y, s] of d.eyes) { c.fillStyle = d.eye; circ(c, x, y, s * 0.8); c.fill(); } c.restore(); };
