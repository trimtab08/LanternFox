// ---------- drawn art, second pass: code-drawn sprites that borrow shapes and palettes from the painted reference sheets
// (ref/sanctuary/*_src.png) but keep the game's own flat-shaded look, so they sit in the scene with everything else.
// Switched on with window.__LF_ART = 'drawn2' (sample only for now).
function art2On() { return typeof window !== 'undefined' && window.__LF_ART === 'drawn2'; }
// a mass of foliage built from overlapping leaves, not a ball: a dark base, then leaves laid from the shaded underside
// up to the lit top-left, each pointing outward and a little down
function clump2(c, x, y, r, pal, R) {
  c.fillStyle = pal[0]; ell(c, x + r * 0.04, y + r * 0.12, r * 0.96, r * 0.8); c.fill();
  const n = Math.round(12 + r * 3.2), L = [];
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 1.02, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * 0.82; L.push([lx, ly, Math.atan2(Math.sin(a) * 0.82 + 0.55, Math.cos(a)), 0.5 - (ly - y) / (r * 1.64) + (x - lx) / r * 0.22 + (R() - 0.5) * 0.16]); }
  L.sort((p, q) => p[3] - q[3]);
  const l = r * 0.17 + 1.4;
  for (const q of L) { c.fillStyle = q[3] > 0.86 ? pal[3] : q[3] > 0.56 ? pal[2] : q[3] > 0.26 ? pal[1] : pal[0]; leafShape(c, q[0], q[1], l, l * 0.5, q[2]); }
}
function bark2(c, pts, w0, w1, pal) {   // a twisting trunk: limb segments with a lit left edge and dark grooves
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], u = i / (pts.length - 1), v = (i + 1) / (pts.length - 1); limb(c, a[0], a[1], (a[0] + b[0]) / 2 + (a[2] || 0), (a[1] + b[1]) / 2, b[0], b[1], w0 + (w1 - w0) * u, w0 + (w1 - w0) * v, pal[1]); }
  c.lineCap = 'round';
  for (const [off, col, lw] of [[0.3, pal[0], 2.2], [-0.3, pal[2], 1.6], [0.02, pal[0], 1]]) {
    c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
    pts.forEach((p, i) => { const w = w0 + (w1 - w0) * i / (pts.length - 1), x = p[0] + off * w, y = p[1]; i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.stroke();
  }
}
function roots2(c, w, pal) {
  for (const [dx, cy, w0] of [[-1, -3, 7], [-0.55, -6, 6], [0.5, -6, 6], [1, -3, 7], [0.1, -2, 5]]) limb(c, dx * w * 0.25, -8, dx * w * 0.6, cy, dx * w, 0.5, w0, 1.6, dx > 0.2 ? pal[0] : pal[1]);
}
const PLANT_DRAW2 = {
  bloom3: (c) => {
    const R = mkRng(71), bk = ['#3f2618', '#7a4e33', '#b07a50'];
    const P = [['#7a2a55', '#c95c93', '#f08fbd', '#ffd3e6'], ['#8a3260', '#dd72a8', '#f9a6cc', '#ffe1ee']];
    roots2(c, 24, bk);
    // back branches and back clumps first
    limb(c, -3, -44, -22, -52, -34, -66, 6, 2.5, bk[0]); limb(c, 3, -46, 22, -52, 35, -64, 6, 2.5, bk[0]);
    clump2(c, -36, -70, 15, P[0], R); clump2(c, 37, -68, 15, P[0], R); clump2(c, 0, -98, 17, P[0], R);
    bark2(c, [[0, -1, -3], [-3, -16, 4], [2, -30, -3], [-1, -46, 2], [1, -58]], 17, 9, bk);
    limb(c, 0, -50, -10, -62, -17, -76, 6, 2.5, bk[1]); limb(c, 1, -52, 11, -62, 17, -78, 6, 2.5, bk[0]);
    c.fillStyle = bk[0]; ell(c, 1, -30, 2.4, 3.6); c.fill();   // knot
    const cl = [[-22, -62, 17], [23, -60, 17], [-16, -84, 18], [17, -86, 18], [0, -70, 20], [-34, -52, 11], [35, -50, 11]];
    cl.sort((a, b) => a[1] - b[1]).forEach((q, i) => clump2(c, q[0], q[1], q[2], P[1 - (i < 3 ? 1 : 0)], R));
    // blossoms: five-petal flowers on the lit side, buds below
    for (let i = 0; i < 26; i++) { const q = cl[i % cl.length], a = R() * TAU, d = Math.sqrt(R()) * q[2] * 0.8, x = q[0] + Math.cos(a) * d, y = q[1] + Math.sin(a) * d * 0.8, up = y < q[1]; flower(c, x, y, up ? 2.5 : 1.9, up ? '#fff0f7' : '#ffc4de', '#ffd76a'); }
    c.fillStyle = '#ffc4de'; for (let i = 0; i < 9; i++) { ell(c, (R() - 0.5) * 70, 2 - R() * 5, 1.9, 1, R() * 3); c.fill(); }   // fallen petals
  },
  glow3: (c) => {
    const R = mkRng(19), bk = ['#1e3a3a', '#3f6f66', '#79b3a2'], P = ['#0f4a4c', '#1f7f78', '#3fb8a6', '#9af0dc'];
    roots2(c, 24, bk);
    limb(c, -2, -46, -22, -60, -34, -72, 6, 2.5, bk[0]); limb(c, 3, -48, 22, -62, 34, -72, 6, 2.5, bk[0]);
    clump2(c, -30, -82, 17, P, R); clump2(c, 30, -82, 17, P, R); clump2(c, 0, -104, 18, P, R);
    bark2(c, [[0, -1, 4], [3, -18, -4], [-2, -34, 3], [1, -50, -2], [0, -64]], 16, 8, bk);
    const cl = [[-18, -84, 18], [19, -84, 18], [0, -92, 20], [-38, -70, 12], [38, -70, 12]];
    cl.forEach((q) => clump2(c, q[0], q[1], q[2], P, R));
    // weeping fronds: strands of leaves hanging from the crown, lit ones in front
    const orbs = [];
    for (let i = 0; i < 17; i++) {
      const x0 = -46 + i * 5.75 + (R() - 0.5) * 3, y0 = -74 - Math.cos((x0 / 46) * 1.4) * 14, len = 30 + R() * 22 - Math.abs(x0) * 0.25, sway = (x0 / 46) * 7 + (R() - 0.5) * 4, front = i % 2;
      c.strokeStyle = front ? P[1] : P[0]; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + sway * 0.4, y0 + len * 0.5, x0 + sway, y0 + len); c.stroke();
      for (let k = 1; k <= 6; k++) { const u = k / 6.5, x = x0 + sway * u * u, y = y0 + len * u; c.fillStyle = front ? (k % 2 ? P[2] : P[1]) : P[0]; leafShape(c, x - 2.2, y, 3.4, 1.5, 1.1); leafShape(c, x + 2.2, y, 3.4, 1.5, 2.0); }
      if (i % 3 === 1 || i === 8) orbs.push([x0 + sway, y0 + len + 3, 2.6 + R() * 1.2]);
    }
    orbs.push([-10, -70, 3], [11, -66, 3]);
    for (const [x, y, r] of orbs) {
      c.strokeStyle = P[1]; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, y - r - 3); c.lineTo(x, y - r); c.stroke();
      const g = c.createRadialGradient(x, y, 0, x, y, r * 3.4); g.addColorStop(0, 'rgba(160,250,255,.6)'); g.addColorStop(1, 'rgba(160,250,255,0)'); c.fillStyle = g; circ(c, x, y, r * 3.4); c.fill();
      c.fillStyle = '#7fe8ff'; ell(c, x, y, r * 0.85, r * 1.15); c.fill(); c.fillStyle = '#f0ffff'; ell(c, x - r * 0.2, y - r * 0.3, r * 0.4, r * 0.55); c.fill();
    }
  },
};
