// ---------- the home forest, redrawn: the 15 plants a grove grows (bloom, glow, thorn, spore, root × sprout, sapling,
// tree), code-drawn with more detail: twisting bark, roots, layered foliage with loose leaves round its edge, blossoms,
// berries, acorns, gilled mushrooms. Same boxes and feet as before (base at 0,0), so groves place them as they did.
function leafy2(c, cl, pals, R, n) {   // loose leaves round each clump, so a crown's outline reads as foliage
  for (const q of cl) for (let i = 0; i < n; i++) { const a = R() * TAU, d = q[2] * (0.9 + R() * 0.24), P = pals[q[3] || 0]; c.fillStyle = P[i % 2]; leafShape(c, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.84, q[2] * 0.2 + 1.6 + R() * 1.4, q[2] * 0.07 + 0.8, a + 0.4); }
}
function crown2(c, cl, pals, R, n) { leafy2(c, cl, pals, R, n == null ? 6 : n); cl.forEach((q) => clump2(c, q[0], q[1], q[2], pals[q[3] || 0], R)); }
function mush2(c, x, y, w, h, cap, spot, stem) {   // a mushroom with a shaded cap, gills under its rim, a ringed stem and spots
  const sw = w * 0.26, ch = h * 0.5, top = y - h;
  c.fillStyle = grad(c, x - sw, 0, x + sw, 0, [stem[1], stem[0], stem[1]]); c.beginPath(); c.moveTo(x - sw * 0.75, y); c.quadraticCurveTo(x - sw * 0.5, y - h * 0.4, x - sw * 0.42, top + ch * 0.8); c.lineTo(x + sw * 0.42, top + ch * 0.8); c.quadraticCurveTo(x + sw * 0.5, y - h * 0.4, x + sw * 0.75, y); c.closePath(); c.fill();
  c.fillStyle = stem[1]; ell(c, x, top + ch * 1.12, sw * 0.62, h * 0.045); c.fill();   // ring
  c.fillStyle = cap[0]; ell(c, x, top + ch * 0.86, w * 0.47, ch * 0.2); c.fill();   // gills, in shadow under the rim
  c.strokeStyle = 'rgba(255,240,214,.35)'; c.lineWidth = Math.max(0.5, w * 0.012); c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(x + i * w * 0.035, top + ch * 0.8); c.lineTo(x + i * w * 0.1, top + ch * 0.98); } c.stroke();
  c.fillStyle = grad(c, x - w * 0.3, top, x + w * 0.3, top + ch, [cap[2], cap[1], cap[0]]); c.beginPath(); c.moveTo(x - w * 0.5, top + ch * 0.86); c.bezierCurveTo(x - w * 0.52, top + ch * 0.1, x - w * 0.2, top - ch * 0.1, x, top); c.bezierCurveTo(x + w * 0.2, top - ch * 0.1, x + w * 0.52, top + ch * 0.1, x + w * 0.5, top + ch * 0.86); c.quadraticCurveTo(x, top + ch * 0.66, x - w * 0.5, top + ch * 0.86); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; ell(c, x - w * 0.16, top + ch * 0.26, w * 0.16, ch * 0.13, -0.5); c.fill();
  if (spot) { c.fillStyle = spot; for (const [dx, dy, r] of [[-0.24, 0.5, 0.07], [0.02, 0.3, 0.09], [0.26, 0.52, 0.06], [-0.06, 0.62, 0.05], [0.16, 0.16, 0.05], [-0.34, 0.7, 0.04]]) { ell(c, x + dx * w, top + dy * ch, r * w, r * w * 0.72); c.fill(); } }
}
function thorns2(c, pts, col) { c.fillStyle = col; for (const [x, y, a, s] of pts) { c.save(); c.translate(x, y); c.rotate(a); tri(c, -s * 0.35, 0, 0, -s * 1.5, s * 0.35, 0); c.fill(); c.restore(); } }
function berry2(c, x, y, r, col) { c.fillStyle = col; circ(c, x, y, r); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; circ(c, x - r * 0.3, y - r * 0.35, r * 0.3); c.fill(); }
function acorn2(c, x, y, s) { c.fillStyle = '#c99a58'; ell(c, x, y + s * 0.5, s * 0.7, s); c.fill(); c.fillStyle = '#6e4a2c'; ell(c, x, y - s * 0.25, s * 0.86, s * 0.5); c.fill(); }
function tuft2(c, x, y, s, col) { c.fillStyle = col; for (const d of [-1, 0, 1]) { tri(c, x + d * s * 0.5 - s * 0.25, y, x + d * s * 0.9, y - s * (1.5 - Math.abs(d) * 0.4), x + d * s * 0.5 + s * 0.25, y); c.fill(); } }
const FP = {   // palettes: [underside, body, lit, glint]
  pink: [['#7a2a55', '#c95c93', '#f08fbd', '#ffd3e6'], ['#8a3260', '#dd72a8', '#f9a6cc', '#ffe1ee']],
  green: [['#173f24', '#2a6c36', '#4f9e4e', '#a6dc84'], ['#1b4828', '#30803e', '#66bb5c', '#bfeaa0']],
  teal: [['#0f3a44', '#1f6470', '#3a94a0', '#9ae8f0'], ['#123f4a', '#267480', '#4aa8b2', '#b4f4fa']],
  red: [['#3a1418', '#8a2c2e', '#c8503c', '#f4a070'], ['#44181c', '#a3382e', '#e2704a', '#ffc08a']],
  dusk: [['#14241a', '#24402a', '#3a5f3a', '#7a9a68'], ['#182c20', '#2c4c32', '#487044', '#8cae78']],
  bark: ['#3f2618', '#7a4e33', '#b07a50'], greyBark: ['#27383d', '#4c666e', '#84a4aa'], darkBark: ['#24130f', '#4a2a24', '#7a4c40'],
};
const FOREST_DRAW = {
  // ---- bloom: blossom
  bloom1: (c) => {
    const R = mkRng(101); tuft2(c, -8, 1, 3, '#2f7a48'); tuft2(c, 8, 1, 3, '#2f7a48');
    crown2(c, [[-4, -8, 8, 0], [5, -9, 8, 1], [0, -13, 7, 1]], FP.green, R, 5);
    for (const [x, y, s] of [[-7, -13, 2.6], [3, -18, 2.8], [8, -10, 2.4], [-2, -7, 2.2], [-9, -6, 2]]) flower(c, x, y, s, '#ff8cc0', '#ffe9f3');
    c.fillStyle = '#f08fbd'; ell(c, 0, -21, 1.6, 2.4, 0.3); c.fill();
  },
  bloom2: (c) => {
    const R = mkRng(102), bk = FP.bark;
    roots2(c, 11, bk); bark2(c, [[0, -1, -2], [-2, -12, 3], [1, -24, -2], [0, -34]], 9, 5, bk);
    limb(c, 0, -28, -8, -34, -14, -42, 3.5, 1.6, bk[1]); limb(c, 0, -30, 9, -36, 15, -44, 3.5, 1.6, bk[0]);
    const cl = [[-14, -44, 11, 0], [15, -46, 11, 0], [0, -40, 12, 1], [-6, -54, 12, 1], [8, -55, 11, 1]];
    crown2(c, cl, FP.pink, R, 6);
    for (let i = 0; i < 12; i++) { const q = cl[i % cl.length], a = R() * TAU, d = Math.sqrt(R()) * q[2] * 0.8; flower(c, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.8, 1.8 + R() * 0.6, '#fff0f7', '#ffd76a'); }
    c.fillStyle = '#ffc4de'; for (let i = 0; i < 5; i++) { ell(c, (R() - 0.5) * 36, 2 - R() * 4, 1.6, 0.9, R() * 3); c.fill(); }
  },
  bloom3: (c) => PLANT_DRAW2.bloom3(c),
  // ---- glow: lantern plants
  glow1: (c) => {
    c.lineCap = 'round'; c.fillStyle = '#1f5a55'; ell(c, 0, -2, 9, 3); c.fill();
    for (const [x, h, k] of [[-8, 16, 0], [-3, 24, 1], [3, 20, 0], [8, 14, 1]]) {
      c.fillStyle = k ? '#2f8a80' : '#246c66'; c.beginPath(); c.moveTo(x * 0.3 - 1.4, 0); c.quadraticCurveTo(x * 0.5 - 2.6, -h * 0.5, x * 1.3, -h * 0.72); c.quadraticCurveTo(x * 0.6 + 1.6, -h * 0.4, x * 0.3 + 1.4, 0); c.fill();   // blade
      c.strokeStyle = '#2d6f6a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x * 0.4, 0); c.quadraticCurveTo(x * 0.5, -h * 0.6, x, -h); c.stroke();
      const g = c.createRadialGradient(x, -h - 2, 0, x, -h - 2, 6); g.addColorStop(0, 'rgba(127,232,255,.6)'); g.addColorStop(1, 'rgba(127,232,255,0)'); c.fillStyle = g; circ(c, x, -h - 2, 6); c.fill();
      c.fillStyle = '#8fefff'; ell(c, x, -h - 2, 2.2, 3); c.fill(); c.fillStyle = '#f0ffff'; ell(c, x - 0.5, -h - 2.8, 0.9, 1.4); c.fill();
    }
  },
  glow2: (c) => {
    const R = mkRng(112), bk = FP.greyBark;
    roots2(c, 11, bk); bark2(c, [[0, -1, 2], [2, -12, -3], [-1, -24, 2], [0, -36]], 8, 4.5, bk);
    limb(c, 0, -30, -9, -38, -16, -42, 3, 1.4, bk[1]); limb(c, 0, -32, 9, -40, 16, -44, 3, 1.4, bk[0]);
    crown2(c, [[-13, -46, 11, 0], [14, -47, 11, 0], [0, -52, 13, 1]], FP.teal, R, 5);
    for (let i = 0; i < 9; i++) {   // hanging strands with a light at the end of some
      const x0 = -20 + i * 5 + (R() - 0.5) * 2, y0 = -42 - Math.cos((x0 / 20) * 1.3) * 5, len = 14 + R() * 10, sw = (x0 / 20) * 3;
      c.strokeStyle = i % 2 ? '#3a94a0' : '#1f6470'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + sw * 0.4, y0 + len * 0.5, x0 + sw, y0 + len); c.stroke();
      for (let k = 1; k <= 3; k++) { const u = k / 3.6; c.fillStyle = i % 2 ? '#4aa8b2' : '#267480'; leafShape(c, x0 + sw * u * u + (k % 2 ? 2 : -2), y0 + len * u, 2.6, 1.2, k % 2 ? 1.1 : 2); }
      if (i % 2 === 0) { const x = x0 + sw, y = y0 + len + 2.4; const g = c.createRadialGradient(x, y, 0, x, y, 6.5); g.addColorStop(0, 'rgba(160,250,255,.6)'); g.addColorStop(1, 'rgba(160,250,255,0)'); c.fillStyle = g; circ(c, x, y, 6.5); c.fill(); c.fillStyle = '#7fe8ff'; ell(c, x, y, 1.9, 2.5); c.fill(); c.fillStyle = '#f0ffff'; ell(c, x - 0.4, y - 0.6, 0.8, 1.1); c.fill(); }
    }
  },
  glow3: (c) => PLANT_DRAW2.glow3(c),
  // ---- thorn: brambles
  thorn1: (c) => {
    const R = mkRng(121); c.lineCap = 'round';
    crown2(c, [[-5, -7, 8, 0], [5, -8, 8, 1]], FP.dusk, R, 5);
    for (const [x1, y1, cx, cy, x2, y2] of [[-3, -2, -12, -20, -15, -6], [2, -2, 12, -22, 15, -8], [0, -3, -2, -22, 6, -19]]) { c.strokeStyle = '#5c2a2a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); thorns2(c, [[(x1 + cx) / 2, (y1 + cy) / 2 + 2, -0.9, 2], [(cx + x2) / 2, (cy + y2) / 2 - 1, 0.8, 2]], '#7a3a34'); }
    for (const [x, y] of [[-8, -10], [6, -13], [1, -6], [-2, -15], [10, -6]]) berry2(c, x, y, 1.9, '#ff4f66');
  },
  thorn2: (c) => {
    const R = mkRng(122), bk = FP.darkBark;
    roots2(c, 10, bk); bark2(c, [[0, -1, -4], [-4, -12, 5], [3, -22, -3], [0, -32]], 8, 4.5, bk);
    limb(c, 1, -24, 12, -30, 17, -40, 3.5, 1.5, bk[0]); limb(c, -1, -22, -12, -28, -17, -38, 3.5, 1.5, bk[1]);
    thorns2(c, [[-5, -10, -1.2, 2.6], [5, -18, 1.2, 2.6], [-3, -26, -1.1, 2.4], [12, -31, 0.4, 2.2], [-12, -29, -0.4, 2.2]], bk[2]);
    const cl = [[-16, -40, 10, 0], [17, -42, 10, 0], [0, -42, 12, 1], [-6, -51, 10, 1], [8, -52, 10, 1]];
    crown2(c, cl, FP.red, R, 6);
    thorns2(c, [[-26, -40, -1.3, 2.4], [27, -42, 1.3, 2.4], [0, -63, 0, 2.4], [-16, -55, -0.6, 2.2], [18, -56, 0.6, 2.2]], '#2a1414');
    for (let i = 0; i < 8; i++) { const q = cl[i % cl.length], a = R() * TAU, d = Math.sqrt(R()) * q[2] * 0.8; berry2(c, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.8, 1.9, '#ff6a7a'); }
  },
  thorn3: (c) => {
    const R = mkRng(123), bk = FP.darkBark;
    roots2(c, 23, bk); bark2(c, [[0, -1, -7], [-7, -16, 9], [6, -32, -7], [-2, -46, 3], [0, -58]], 16, 9, bk);
    limb(c, 0, -46, 20, -52, 30, -68, 6, 2.4, bk[0]); limb(c, -2, -42, -24, -48, -32, -64, 6, 2.4, bk[1]); limb(c, 0, -54, 0, -66, 2, -80, 6, 2.4, bk[1]);
    thorns2(c, [[-9, -14, -1.2, 3.4], [9, -28, 1.2, 3.4], [-6, -40, -1.1, 3.2], [22, -55, 0.5, 3], [-24, -51, -0.5, 3], [7, -50, 1, 2.8]], bk[2]);
    for (const s of [-1, 1]) { c.strokeStyle = '#4a2a24'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 30, -66); c.quadraticCurveTo(s * 52, -72, s * 47, -44); c.stroke(); thorns2(c, [[s * 44, -68, s * 0.8, 2.6], [s * 50, -56, s * 1.5, 2.6], [s * 47, -46, s * 2.2, 2.4]], '#2a1414'); berry2(c, s * 47, -42, 2.4, '#ffd36b'); }   // arching canes
    const cl = [[-30, -66, 16, 0], [31, -68, 16, 0], [0, -98, 16, 0], [-16, -76, 18, 1], [18, -78, 18, 1], [0, -66, 17, 1], [0, -88, 18, 1]];
    crown2(c, cl, FP.red, R, 6);
    thorns2(c, [[-46, -66, -1.4, 3], [47, -68, 1.4, 3], [-34, -86, -0.8, 3], [36, -88, 0.8, 3], [0, -115, 0, 3], [-18, -104, -0.4, 2.8], [18, -105, 0.4, 2.8]], '#2a1414');
    for (let i = 0; i < 14; i++) { const q = cl[i % cl.length], a = R() * TAU, d = Math.sqrt(R()) * q[2] * 0.8; berry2(c, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.8, 2.1, '#ffd36b'); }
  },
  // ---- spore: mushrooms
  spore1: (c) => { const st = ['#fff3dc', '#e2d0ae']; tuft2(c, -10, 1, 2.6, '#3a7f44'); tuft2(c, 10, 1, 2.6, '#3a7f44'); mush2(c, -6, 0, 10, 10, ['#b8741e', '#f0b23a', '#ffd67a'], '#fff3d6', st); mush2(c, 5, 0, 13, 13, ['#c99a1e', '#ffd84a', '#ffec9a'], '#fff8e6', st); mush2(c, 0, 1, 6, 7, ['#a8601e', '#e89a3a', '#ffc070'], null, st); },
  spore2: (c) => { const st = ['#fff3dc', '#e2d0ae']; tuft2(c, -19, 1, 3.4, '#3a7f44'); tuft2(c, 20, 1, 3.4, '#3a7f44'); mush2(c, -10, 0, 26, 30, ['#8e2a22', '#d8483a', '#ff8a6a'], '#fff1e0', st); mush2(c, 9, 0, 34, 44, ['#b84a1e', '#ff7a3a', '#ffb07a'], '#fff6ea', st); mush2(c, -1, 2, 10, 11, ['#c99a1e', '#ffd84a', '#ffec9a'], null, st); },
  spore3: (c) => {
    const st = ['#fff4dc', '#dccbaa'], R = mkRng(133);
    for (let i = 0; i < 8; i++) tuft2(c, (R() - 0.5) * 80, 2 - R() * 3, 3.6, i % 2 ? '#3a7f44' : '#2a6c36');
    mush2(c, 0, 0, 78, 96, ['#a85a1a', '#e8892e', '#ffc070'], '#fff4dc', st);
    c.fillStyle = 'rgba(255,230,140,.4)'; ell(c, 0, -44, 30, 4); c.fill();   // light under the big cap
    mush2(c, -30, 1, 18, 20, ['#c99a1e', '#ffd84a', '#ffec9a'], '#fff8e6', st); mush2(c, 29, 1, 22, 24, ['#b8741e', '#f0b23a', '#ffd67a'], '#fff3d6', st); mush2(c, -16, 3, 9, 10, ['#b84a1e', '#ff7a3a', '#ffb07a'], null, st); mush2(c, 15, 3, 8, 9, ['#8e2a22', '#d8483a', '#ff8a6a'], null, st);
    for (let i = 0; i < 7; i++) { const x = (R() - 0.5) * 70, y = -20 - R() * 60; c.fillStyle = 'rgba(255,236,170,.3)'; circ(c, x, y, 2.6); c.fill(); c.fillStyle = '#fff6d0'; circ(c, x, y, 0.9); c.fill(); }   // drifting spores
  },
  // ---- root: oak
  root1: (c) => {
    const R = mkRng(141), bk = FP.bark;
    limb(c, 0, 0, -1, -9, 0, -18, 3.4, 2, bk[1]); limb(c, 0, -12, -5, -16, -7, -21, 1.6, 0.9, bk[1]); limb(c, 0, -14, 5, -18, 6, -24, 1.6, 0.9, bk[0]);
    crown2(c, [[-6, -22, 6, 0], [6, -24, 6, 0], [0, -27, 7, 1]], FP.green, R, 5); tuft2(c, -6, 1, 2.4, '#3a7f44'); tuft2(c, 6, 1, 2.4, '#3a7f44');
  },
  root2: (c) => {
    const R = mkRng(142), bk = FP.bark;
    roots2(c, 14, bk); bark2(c, [[0, -1, 2], [1, -12, -2], [-1, -24, 2], [0, -34]], 11, 6.5, bk);
    limb(c, 0, -28, -10, -34, -17, -42, 4, 1.8, bk[1]); limb(c, 0, -30, 10, -36, 17, -44, 4, 1.8, bk[0]);
    const cl = [[-17, -44, 12, 0], [18, -46, 12, 0], [0, -42, 13, 1], [-8, -56, 13, 1], [9, -57, 13, 1]];
    crown2(c, cl, FP.green, R, 7);
    for (const [x, y] of [[-14, -38, 1], [12, -40], [2, -50], [-4, -34]]) acorn2(c, x, y, 1.6);
  },
  root3: (c) => {
    const R = mkRng(143), bk = FP.bark;
    roots2(c, 30, bk); bark2(c, [[0, -1, -3], [-2, -16, 3], [2, -32, -2], [0, -46, 1], [0, -58]], 24, 14, bk);
    c.fillStyle = bk[0]; ell(c, 3, -30, 3.4, 5); c.fill(); c.fillStyle = 'rgba(88,176,85,.5)'; ell(c, -8, -12, 6, 3, 0.4); c.fill(); ell(c, 9, -44, 5, 2.4, -0.4); c.fill();   // knothole and moss
    limb(c, -2, -48, -22, -54, -36, -68, 8, 3, bk[1]); limb(c, 2, -50, 24, -56, 38, -70, 8, 3, bk[0]); limb(c, 0, -54, -2, -70, 0, -86, 9, 3.5, bk[1]);
    const cl = [[-38, -70, 18, 0], [39, -72, 18, 0], [0, -106, 18, 0], [-22, -62, 16, 1], [24, -64, 16, 1], [-20, -88, 20, 1], [22, -90, 20, 1], [0, -76, 20, 1], [0, -100, 17, 1]];
    crown2(c, cl, FP.green, R, 7);
    for (let i = 0; i < 9; i++) { const q = cl[3 + (i % 6)], a = R() * TAU, d = Math.sqrt(R()) * q[2] * 0.8; acorn2(c, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * 0.8, 1.9); }
  },
};
for (const k of Object.keys(FOREST_DRAW)) PLANT_DRAW[k][2] = FOREST_DRAW[k];
