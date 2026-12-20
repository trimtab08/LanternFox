// ---------- more art: barren lands, revived props, elves, village buildings, wild stones, new icons ----------

// ---- ground tiles for each barren land, built when first needed ----
function buildLandGround(key) {
  if (typeof inkLandGround === 'function') return inkLandGround(key);   // the ink-style ground (03x_inknight.js)
  SPR.grounds = SPR.grounds || {};
  if (SPR.grounds[key]) return SPR.grounds[key];
  const def = key === 'vale' ? VALE.ground : LANDS[key].ground;
  const R = mkRng(4242 + key.charCodeAt(0) * 31 + key.length), res = 2, cv = mkCanvas(TILE * res, TILE * res), c = cv.getContext('2d');
  c.scale(res, res);
  c.fillStyle = def.base; c.fillRect(0, 0, TILE, TILE);
  const wrap = (fn) => { for (const ox of [-TILE, 0, TILE]) for (const oy of [-TILE, 0, TILE]) { c.save(); c.translate(ox, oy); fn(); c.restore(); } };
  for (let i = 0; i < 30; i++) {
    const x = R() * TILE, y = R() * TILE, rx = 40 + R() * 100, ry = rx * (0.45 + R() * 0.4), col = def.blot[i % def.blot.length], rot = R() * 3;
    wrap(() => { c.fillStyle = col; ell(c, x, y, rx, ry, rot); c.fill(); });
  }
  if (def.hex) {
    // a cracked salt crust: plates with dark seams and bright rims
    const cols = 11, rows = 12, dx = TILE / cols, dy = TILE / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const cx = (i + (j % 2) * 0.5) * dx, cy = j * dy, rad = dx * 0.56, shadeV = R(), pts = [];
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3, rj = rad * (0.86 + R() * 0.1); pts.push([cx + Math.cos(a) * rj, cy + Math.sin(a) * rj * 0.92]); }
      wrap(() => {
        c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath();
        c.fillStyle = shadeV < 0.5 ? 'rgba(232,222,224,.16)' : 'rgba(150,136,144,.14)'; c.fill();
        c.strokeStyle = 'rgba(80,62,72,.32)'; c.lineWidth = 2.2; c.stroke();
        c.strokeStyle = 'rgba(255,248,250,.22)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(pts[3][0], pts[3][1]); c.lineTo(pts[4][0], pts[4][1]); c.lineTo(pts[5][0], pts[5][1]); c.stroke();
      });
    }
  }
  if (def.ripple) for (let i = 0; i < 46; i++) {
    const x = R() * TILE, y = R() * TILE, L = 50 + R() * 110, a = (R() - 0.5) * 0.4, amp = 3 + R() * 4;
    wrap(() => {
      c.strokeStyle = def.ripple; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath();
      for (let k = 0; k <= 12; k++) { const f = k / 12, px = x + Math.cos(a) * L * f, py = y + Math.sin(a) * L * f + Math.sin(f * 6) * amp; k ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke();
      c.strokeStyle = 'rgba(214,180,136,.16)'; c.lineWidth = 1; c.beginPath();
      for (let k = 0; k <= 12; k++) { const f = k / 12, px = x + Math.cos(a) * L * f, py = y - 2 + Math.sin(a) * L * f + Math.sin(f * 6) * amp; k ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke();
    });
  }
  if (def.ice) for (let i = 0; i < 16; i++) {
    const x = R() * TILE, y = R() * TILE, rx = 22 + R() * 48, ry = rx * (0.4 + R() * 0.3), rot = R() * 3;
    wrap(() => {
      c.fillStyle = 'rgba(176,206,232,.30)'; ell(c, x, y, rx, ry, rot); c.fill();
      c.strokeStyle = 'rgba(240,250,255,.32)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - rx * 0.5, y - ry * 0.2); c.lineTo(x + rx * 0.2, y - ry * 0.5); c.stroke();
    });
  }
  const crackN = Math.round(60 * (def.crack || 0));
  for (let i = 0; i < crackN; i++) {
    const pts = []; let x = R() * TILE, y = R() * TILE, a = R() * TAU;
    pts.push([x, y]);
    for (let k = 0; k < 4 + R() * 5; k++) { a += (R() - 0.5) * 1.3; const l = 6 + R() * 14; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); }
    const br = R() < 0.6 ? Math.floor(R() * (pts.length - 1)) : -1, bA = a + (R() < 0.5 ? 1 : -1) * (0.8 + R() * 0.6);
    wrap(() => {
      const line = (lw, col) => {
        c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
        c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke();
        if (br >= 0) { const q = pts[br]; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + Math.cos(bA) * 12, q[1] + Math.sin(bA) * 12); c.stroke(); }
      };
      if (def.ember) { line(3, 'rgba(255,110,40,.16)'); line(1.4, 'rgba(255,150,70,.45)'); line(0.6, 'rgba(255,220,150,.55)'); }
      else { line(1.6, 'rgba(30,20,14,.30)'); line(0.6, 'rgba(255,255,255,.08)'); }
    });
  }
  for (let i = 0; i < 700; i++) {
    const x = R() * TILE, y = R() * TILE, r = 0.5 + R() * 1.4, col = def.speck[i % def.speck.length];
    wrap(() => { c.fillStyle = col; c.globalAlpha = 0.5; ell(c, x, y, r, r * 0.7); c.fill(); c.globalAlpha = 1; });
  }
  for (let i = 0; i < 26; i++) {
    const x = R() * TILE, y = R() * TILE, r = 2 + R() * 4;
    wrap(() => { c.fillStyle = 'rgba(0,0,0,.18)'; ell(c, x + 1, y + 1.5, r, r * 0.6); c.fill(); c.fillStyle = def.speck[0]; ell(c, x, y, r, r * 0.65); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; ell(c, x - r * 0.3, y - r * 0.25, r * 0.4, r * 0.22); c.fill(); });
  }
  SPR.grounds[key] = { cv, res };
  return SPR.grounds[key];
}

// ---- barren props, and what they become when your forest reaches them ----
function twig(c, x, y, a, l, w, col, depth, R) {
  const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
  if (depth > 0) { twig(c, x2, y2, a - 0.45 - R() * 0.3, l * 0.68, w * 0.7, col, depth - 1, R); twig(c, x2, y2, a + 0.4 + R() * 0.3, l * 0.64, w * 0.7, col, depth - 1, R); }
}
const LDECOR_DRAW = {
  deadbush(c) { const R = mkRng(3); c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 3, 18, 5); c.fill(); for (let i = 0; i < 5; i++) twig(c, (i - 2) * 2, 2, -Math.PI / 2 + (i - 2) * 0.42, 9 + R() * 5, 2.2, i % 2 ? '#7a5a3c' : '#5e4430', 2, R); },
  cactus(c) {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 3, 14, 4); c.fill();
    const body = '#76704a', dark = '#5a5434';
    c.fillStyle = body; rrect(c, -5, -34, 10, 37, 5); c.fill(); rrect(c, -15, -20, 6, 14, 3); c.fill(); rrect(c, 9, -26, 6, 12, 3); c.fill();
    c.fillRect(-11, -10, 7, 5); c.fillRect(4, -16, 7, 5);
    c.strokeStyle = dark; c.lineWidth = 1; for (const x of [-2, 2]) { c.beginPath(); c.moveTo(x, -31); c.lineTo(x, 1); c.stroke(); }
    c.fillStyle = 'rgba(255,240,200,.16)'; rrect(c, -4, -33, 3, 30, 2); c.fill();
  },
  bones(c) {
    c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 3, 20, 5); c.fill();
    c.fillStyle = '#e4d8bf'; ell(c, -6, -5, 8, 6.5); c.fill(); rrect(c, -10, -1, 8, 4, 2); c.fill();
    c.fillStyle = '#3a2e24'; circ(c, -9, -6, 1.7); c.fill(); circ(c, -4, -6, 1.7); c.fill();
    c.strokeStyle = '#d8ccb2'; c.lineWidth = 2.4; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(9, 2, 6 + i * 2.2, Math.PI * 1.05, Math.PI * 1.7); c.stroke(); }
    c.beginPath(); c.moveTo(2, 4); c.lineTo(18, 3); c.stroke();
  },
  sandrock(c) {
    c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 2, 5, 20, 6); c.fill();
    c.fillStyle = grad(c, 0, -16, 0, 6, ['#b88a5c', '#7a5634']); c.beginPath(); c.moveTo(-18, 5); c.quadraticCurveTo(-20, -9, -8, -15); c.quadraticCurveTo(8, -18, 17, -6); c.quadraticCurveTo(20, 5, 9, 6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(70,46,26,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-16, -3); c.quadraticCurveTo(0, -7, 17, -2); c.stroke(); c.beginPath(); c.moveTo(-13, -9); c.quadraticCurveTo(0, -12, 13, -9); c.stroke();
    c.fillStyle = 'rgba(255,230,190,.16)'; ell(c, -2, -12, 8, 2.6); c.fill();
  },
  charstump(c) {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 3, 16, 5); c.fill();
    c.fillStyle = grad(c, 0, -20, 0, 3, ['#3a302c', '#1c1614']); c.beginPath(); c.moveTo(-10, 3); c.lineTo(-8, -14); c.lineTo(-4, -20); c.lineTo(0, -15); c.lineTo(4, -22); c.lineTo(9, -13); c.lineTo(11, 3); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,120,50,.5)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-3, -12); c.lineTo(-1, -5); c.lineTo(-4, 1); c.stroke(); c.beginPath(); c.moveTo(5, -10); c.lineTo(3, -3); c.stroke();
    twig(c, -7, -10, -2.4, 9, 1.8, '#2a2220', 1, mkRng(5));
  },
  emberrock(c) {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 2, 5, 18, 5); c.fill();
    c.fillStyle = grad(c, 0, -14, 0, 6, ['#4a4240', '#262020']); c.beginPath(); c.moveTo(-16, 5); c.quadraticCurveTo(-18, -8, -6, -13); c.quadraticCurveTo(9, -16, 15, -4); c.quadraticCurveTo(17, 5, 8, 6); c.closePath(); c.fill();
    c.strokeStyle = '#ff7a2a'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -2); c.lineTo(-3, -8); c.lineTo(3, -4); c.lineTo(10, -9); c.stroke();
    c.strokeStyle = '#ffd08a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-10, -2); c.lineTo(-3, -8); c.lineTo(3, -4); c.lineTo(10, -9); c.stroke();
  },
  ashpile(c) {
    c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 3, 22, 5); c.fill();
    c.fillStyle = grad(c, 0, -10, 0, 4, ['#7a706c', '#4a4442']); c.beginPath(); c.moveTo(-22, 4); c.quadraticCurveTo(-10, -12, 2, -10); c.quadraticCurveTo(14, -9, 22, 4); c.closePath(); c.fill();
    twig(c, -4, -6, -1.9, 10, 1.6, '#262020', 1, mkRng(9)); twig(c, 8, -4, -1.2, 8, 1.4, '#262020', 0, mkRng(2));
  },
  frozentree(c) {
    const R = mkRng(17); c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 3, 16, 4); c.fill();
    twig(c, 0, 3, -Math.PI / 2, 16, 4, '#4e5c6c', 3, R);
    c.fillStyle = '#eef6ff'; for (const [x, y, r] of [[-7, -22, 4], [6, -26, 4.5], [0, -32, 3.5], [-12, -14, 3], [11, -16, 3]]) { ell(c, x, y, r, r * 0.45); c.fill(); }
    c.fillStyle = 'rgba(170,210,240,.5)'; ell(c, 0, 2, 9, 2.5); c.fill();
  },
  icerock(c) {
    c.fillStyle = 'rgba(0,0,0,.24)'; ell(c, 2, 5, 18, 5); c.fill();
    c.fillStyle = grad(c, 0, -18, 0, 6, ['#d4e8f8', '#7e9ab8']); c.beginPath(); c.moveTo(-15, 5); c.lineTo(-12, -9); c.lineTo(-3, -18); c.lineTo(6, -13); c.lineTo(14, -16); c.lineTo(16, 5); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -17); c.lineTo(-5, 3); c.moveTo(6, -12); c.lineTo(8, 3); c.stroke();
  },
  snowdrift(c) {
    c.fillStyle = 'rgba(60,80,110,.25)'; ell(c, 2, 3, 24, 6); c.fill();
    c.fillStyle = grad(c, 0, -10, 0, 4, ['#f4f8ff', '#b6c8dc']); c.beginPath(); c.moveTo(-24, 4); c.quadraticCurveTo(-16, -9, -4, -7); c.quadraticCurveTo(6, -14, 14, -6); c.quadraticCurveTo(22, -3, 24, 4); c.closePath(); c.fill();
  },
  crystal(c) {
    c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 3, 16, 4); c.fill();
    for (const [x, h, w, a] of [[-6, 20, 5, -0.3], [2, 28, 6, 0.05], [9, 16, 4.5, 0.35], [-11, 12, 4, -0.6]]) {
      c.save(); c.translate(x, 2); c.rotate(a);
      c.fillStyle = grad(c, 0, -h, 0, 0, ['#ffffff', '#e6c8d6']); c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.75); c.lineTo(0, -h); c.lineTo(w, -h * 0.75); c.lineTo(w, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(200,150,180,.35)'; c.beginPath(); c.moveTo(0, -h); c.lineTo(w, -h * 0.75); c.lineTo(w, 0); c.lineTo(0, 0); c.closePath(); c.fill();
      c.restore();
    }
  },
  saltrock(c) {
    c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 2, 5, 18, 5); c.fill();
    c.fillStyle = grad(c, 0, -14, 0, 6, ['#8a7e84', '#5c5258']); c.beginPath(); c.moveTo(-16, 5); c.quadraticCurveTo(-18, -8, -6, -13); c.quadraticCurveTo(9, -16, 15, -4); c.quadraticCurveTo(17, 5, 8, 6); c.closePath(); c.fill();
    c.fillStyle = '#efe6ea'; ell(c, -3, -11, 10, 3.4, -0.1); c.fill(); ell(c, 9, -6, 4, 1.8, 0.4); c.fill();
  },
  // revived versions
  bloombush(c) {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 3, 18, 5); c.fill();
    canopy(c, 0, -10, 12, ['#245c38', '#3a8a4e', '#5aae5e']);
    for (const [x, y, col] of [[-8, -12, '#ffb0d0'], [5, -18, '#ffffff'], [9, -8, '#ffb0d0'], [-2, -6, '#ffe28a'], [-10, -4, '#ffffff']]) flower(c, x, y, 2.3, col, '#ffd36b');
  },
  bloomcactus(c) {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 3, 14, 4); c.fill();
    c.fillStyle = '#4f9a4a'; rrect(c, -5, -34, 10, 37, 5); c.fill(); rrect(c, -15, -20, 6, 14, 3); c.fill(); rrect(c, 9, -26, 6, 12, 3); c.fill(); c.fillRect(-11, -10, 7, 5); c.fillRect(4, -16, 7, 5);
    c.strokeStyle = '#2f6a3a'; c.lineWidth = 1; for (const x of [-2, 2]) { c.beginPath(); c.moveTo(x, -31); c.lineTo(x, 1); c.stroke(); }
    flower(c, 0, -35, 3.2, '#ff7ab0', '#ffe28a'); flower(c, -12, -21, 2.4, '#ffd36b', '#fff'); flower(c, 12, -27, 2.4, '#ff7ab0', '#ffe28a');
  },
  flowerpatch(c) {
    const R = mkRng(21); c.fillStyle = 'rgba(40,90,50,.35)'; ell(c, 0, 1, 20, 6); c.fill();
    for (let i = 0; i < 16; i++) { const x = (R() - 0.5) * 32, h = 5 + R() * 10; c.strokeStyle = ['#2f6a4a', '#3d8058'][i % 2]; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 3); c.quadraticCurveTo(x + (R() - 0.5) * 4, 3 - h * 0.5, x + (R() - 0.5) * 8, 3 - h); c.stroke(); }
    for (let i = 0; i < 7; i++) { const x = (R() - 0.5) * 30, y = -4 - R() * 9; flower(c, x, y, 2, ['#f4a6c8', '#ffe08a', '#cdb8ff', '#ffffff'][i % 4], '#fff2b0'); }
  },
  mossrock(c) {
    c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 2, 5, 20, 6); c.fill();
    c.fillStyle = grad(c, 0, -16, 0, 6, ['#7c8a86', '#4f5b58']); c.beginPath(); c.moveTo(-18, 5); c.quadraticCurveTo(-20, -9, -8, -15); c.quadraticCurveTo(8, -18, 17, -6); c.quadraticCurveTo(20, 5, 9, 6); c.closePath(); c.fill();
    c.fillStyle = '#4f9a4a'; ell(c, -4, -12, 12, 5, -0.15); c.fill(); c.fillStyle = '#6fb85a'; ell(c, -6, -14, 6, 2.4); c.fill();
    flower(c, 8, -10, 1.8, '#ffffff', '#ffd36b');
  },
  sproutstump(c) {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 3, 16, 5); c.fill();
    c.fillStyle = grad(c, 0, -16, 0, 3, ['#7a5434', '#4a3222']); rrect(c, -10, -14, 20, 17, 4); c.fill();
    c.fillStyle = '#b48a5f'; ell(c, 0, -14, 10, 3.5); c.fill();
    c.strokeStyle = '#3f8a55'; c.lineWidth = 1.6; c.lineCap = 'round'; for (const [x, a] of [[-4, -1.9], [2, -1.4], [6, -1.1]]) { c.beginPath(); c.moveTo(x, -15); c.lineTo(x + Math.cos(a) * 9, -15 + Math.sin(a) * 9); c.stroke(); c.fillStyle = '#6fb85a'; ell(c, x + Math.cos(a) * 9, -15 + Math.sin(a) * 9, 3, 1.8, a); c.fill(); }
    mushroom(c, 11, 3, 8, 5, '#e8714c', '#fff', '#efe2c8');
  },
  thawtree(c) {
    c.fillStyle = 'rgba(0,0,0,.24)'; ell(c, 0, 3, 16, 4); c.fill();
    trunk(c, 0, 3, 5, 18, '#6a4630', 1);
    canopy(c, 0, -24, 12, ['#2a6a44', '#3f9258', '#7ec97a']);
    dots(c, 8, 0, -26, 10, 8, 1.4, '#ffe6f2', 5);
  },
  vinecrystal(c) {
    LDECOR_DRAW.crystal(c);
    c.strokeStyle = '#3f8a55'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-14, 2); c.bezierCurveTo(-6, -10, 6, 0, 10, -14); c.stroke();
    for (const [x, y] of [[-9, -5], [0, -5], [8, -10]]) { c.fillStyle = '#6fb85a'; ell(c, x, y, 2.8, 1.6, 0.6); c.fill(); }
    flower(c, 10, -15, 2, '#ffb0d0', '#ffe28a');
  },
};
const REVIVE = { deadbush: 'bloombush', cactus: 'bloomcactus', bones: 'flowerpatch', sandrock: 'mossrock', charstump: 'sproutstump', emberrock: 'mossrock', ashpile: 'flowerpatch', frozentree: 'thawtree', icerock: 'mossrock', snowdrift: 'flowerpatch', crystal: 'vinecrystal', saltrock: 'mossrock' };
function buildLandDecor() {
  const res = 2;
  SPR.ldecor = {};
  for (const k of Object.keys(LDECOR_DRAW)) {
    const S = 80, cv = mkCanvas(S * res, S * res), c = cv.getContext('2d');
    c.scale(res, res); c.translate(S / 2, S * 0.62);
    LDECOR_DRAW[k](c);
    SPR.ldecor[k] = { k, cv, S, glow: k === 'emberrock' || k === 'crystal' || k === 'vinecrystal' };
  }
}

// ---- elves ----
const ELF_ITEM = {
  bloom(c) { c.strokeStyle = '#8a6a48'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(6, -6); c.lineTo(9, -18); c.stroke(); flower(c, 9, -19, 2.6, '#ff9cc8', '#fff2b0'); },
  glow(c) { c.strokeStyle = '#a8f2ff'; c.lineWidth = 1.6; c.beginPath(); c.arc(4, -12, 9, -1.2, 1.2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(4 + Math.cos(-1.2) * 9, -12 + Math.sin(-1.2) * 9); c.lineTo(4 + Math.cos(1.2) * 9, -12 + Math.sin(1.2) * 9); c.stroke(); },
  thorn(c) { c.strokeStyle = '#6a4a30'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(5, 0); c.lineTo(10, -26); c.stroke(); c.fillStyle = '#7ad06a'; leafShape(c, 10.5, -28, 4, 2, -1.38); c.fill(); c.strokeStyle = '#ff7a8a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(7, -10); c.lineTo(9.5, -11); c.moveTo(8, -16); c.lineTo(10.5, -17); c.stroke(); },
  spore(c) { c.strokeStyle = '#7a5a3a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, 0); c.lineTo(8, -22); c.stroke(); mushroom(c, 8, -20, 6, 5, '#ffd84a', '#fff7d0', '#efe2c8'); },
  root(c) { c.fillStyle = '#7a5434'; ell(c, 7, -10, 6, 8); c.fill(); c.strokeStyle = '#4a3222'; c.lineWidth = 1.2; ell(c, 7, -10, 6, 8); c.stroke(); c.fillStyle = '#7ad06a'; leafShape(c, 7, -10, 4, 2.2, -1.2); c.fill(); },
};
function drawElf(c, k) {
  const d = ELF_KINDS[k];
  shade(c, 0, 0, 7, 2);
  c.fillStyle = '#3a2a22'; rrect(c, -4.5, -6, 3.4, 6, 1.4); c.fill(); rrect(c, 1, -6, 3.4, 6, 1.4); c.fill();
  c.fillStyle = d.hood; c.beginPath(); c.moveTo(-7, -5); c.quadraticCurveTo(-8, -16, 0, -18); c.quadraticCurveTo(8, -16, 7, -5); c.closePath(); c.fill();
  c.fillStyle = d.col; rrect(c, -5, -15, 10, 10, 3.5); c.fill();
  c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-5, -9, 10, 1.6);
  c.fillStyle = '#ffe2c8'; tri(c, -6, -22, -12, -25, -6.5, -19); c.fill(); tri(c, 6, -22, 12, -25, 6.5, -19); c.fill();
  c.fillStyle = '#ffe2c8'; circ(c, 0, -21, 6); c.fill();
  c.fillStyle = d.hood; c.beginPath(); c.moveTo(-6.8, -21); c.quadraticCurveTo(-6, -29, 0, -30); c.quadraticCurveTo(5, -31, 8, -34); c.quadraticCurveTo(7, -28, 6.8, -21); c.quadraticCurveTo(0, -25, -6.8, -21); c.fill();
  c.fillStyle = '#2a1a1a'; circ(c, -2.2, -20.5, 0.95); c.fill(); circ(c, 2.4, -20.5, 0.95); c.fill();
  c.fillStyle = 'rgba(255,140,150,.5)'; circ(c, -3.6, -18.6, 1.1); c.fill(); circ(c, 3.8, -18.6, 1.1); c.fill();
  ELF_ITEM[k](c);
}

// ---- village buildings (base at 0,0) ----
const BLD_DRAW = {
  house: [44, 40, (c) => {
    c.fillStyle = '#6a4630'; c.fillRect(-16, -6, 32, 4);
    c.strokeStyle = '#c9a36b'; c.lineWidth = 1; for (const x of [-10, -6]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x, 6); c.stroke(); }
    for (let y = -1; y < 6; y += 2.4) { c.beginPath(); c.moveTo(-10, y); c.lineTo(-6, y); c.stroke(); }
    c.fillStyle = grad(c, 0, -24, 0, -6, ['#a87a4e', '#7a5434']); rrect(c, -11, -22, 22, 17, 2); c.fill();
    c.fillStyle = '#3f8a55'; c.beginPath(); c.moveTo(-15, -20); c.quadraticCurveTo(0, -38, 15, -20); c.closePath(); c.fill();
    c.fillStyle = '#5aae5e'; c.beginPath(); c.moveTo(-11, -22); c.quadraticCurveTo(0, -34, 11, -22); c.quadraticCurveTo(0, -27, -11, -22); c.fill();
    c.fillStyle = '#ffd36b'; circ(c, -4, -14, 3); c.fill(); c.fillStyle = '#fff2b0'; circ(c, -4, -14, 1.5); c.fill();
    c.fillStyle = '#4a3222'; rrect(c, 3, -15, 5, 9, 2.4); c.fill();
  }],
  cottage: [56, 56, (c) => {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, 20, 5); c.fill();
    c.fillStyle = grad(c, 0, -26, 0, 0, ['#fff4dc', '#e2d0aa']); rrect(c, -13, -26, 26, 27, 5); c.fill();
    c.fillStyle = '#6a4630'; rrect(c, -4, -14, 8, 15, 4); c.fill(); c.fillStyle = '#ffd36b'; circ(c, 2, -6, 0.9); c.fill();
    c.fillStyle = '#ffd36b'; circ(c, 8, -18, 2.6); c.fill(); circ(c, -8, -18, 2.6); c.fill();
    c.fillStyle = grad(c, 0, -50, 0, -24, ['#ff7a5a', '#c43a2a']); c.beginPath(); c.moveTo(-24, -23); c.quadraticCurveTo(-22, -50, 0, -50); c.quadraticCurveTo(22, -50, 24, -23); c.quadraticCurveTo(0, -18, -24, -23); c.fill();
    c.fillStyle = '#fff4e0'; for (const [x, y, r] of [[-12, -34, 3.5], [3, -42, 3], [14, -31, 2.6], [-2, -30, 2.2]]) { circ(c, x, y, r); c.fill(); }
  }],
  cottage2: [56, 56, (c) => {
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, 20, 5); c.fill();
    c.fillStyle = grad(c, 0, -26, 0, 0, ['#fff4dc', '#e2d0aa']); rrect(c, -13, -26, 26, 27, 5); c.fill();
    c.fillStyle = '#6a4630'; rrect(c, -4, -14, 8, 15, 4); c.fill();
    c.fillStyle = '#bfffff'; circ(c, 8, -18, 2.6); c.fill();
    c.fillStyle = grad(c, 0, -50, 0, -24, ['#7ff0e0', '#2f9a94']); c.beginPath(); c.moveTo(-24, -23); c.quadraticCurveTo(-22, -50, 0, -50); c.quadraticCurveTo(22, -50, 24, -23); c.quadraticCurveTo(0, -18, -24, -23); c.fill();
    c.fillStyle = '#e8fffb'; for (const [x, y, r] of [[-11, -35, 3], [4, -43, 3.4], [13, -32, 2.4]]) { circ(c, x, y, r); c.fill(); }
  }],
  lantern: [18, 46, (c) => {
    c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 0, 5, 2); c.fill();
    c.strokeStyle = '#5a3e2a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -38); c.quadraticCurveTo(4, -41, 7, -38); c.stroke();
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(7, -38); c.lineTo(7, -34); c.stroke();
    c.fillStyle = '#ffd36b'; rrect(c, 4, -34, 6, 8, 2); c.fill(); c.fillStyle = '#fff2b0'; rrect(c, 5.5, -32.5, 3, 5, 1.4); c.fill();
  }],
  banner: [22, 52, (c) => {
    c.strokeStyle = '#5a3e2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); c.stroke();
    c.fillStyle = '#3f8a55'; c.beginPath(); c.moveTo(1, -44); c.lineTo(14, -42); c.lineTo(11, -34); c.lineTo(14, -26); c.lineTo(1, -28); c.closePath(); c.fill();
    c.fillStyle = '#ffd36b'; leafShape(c, 7, -35, 3.4, 1.8, 0.3); c.fill();
  }],
  hall: [150, 124, (c) => {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, 62, 10); c.fill();
    c.fillStyle = '#6a4630'; c.fillRect(-56, -6, 112, 6);
    for (const x of [-48, -24, 24, 48]) { trunk(c, x, -4, 7, 46, '#6a4630', 0); }
    c.fillStyle = grad(c, 0, -60, 0, -6, ['#c49a6a', '#8a6440']); rrect(c, -44, -52, 88, 46, 4); c.fill();
    c.fillStyle = '#4a3222'; c.beginPath(); c.moveTo(-10, -6); c.lineTo(-10, -30); c.quadraticCurveTo(0, -40, 10, -30); c.lineTo(10, -6); c.closePath(); c.fill();
    c.fillStyle = '#ffd36b'; for (const x of [-30, 30]) { c.beginPath(); c.moveTo(x - 6, -22); c.lineTo(x - 6, -36); c.quadraticCurveTo(x, -42, x + 6, -36); c.lineTo(x + 6, -22); c.closePath(); c.fill(); }
    c.fillStyle = '#2f7a48'; c.beginPath(); c.moveTo(-70, -48); c.quadraticCurveTo(-40, -106, 0, -110); c.quadraticCurveTo(40, -106, 70, -48); c.quadraticCurveTo(0, -60, -70, -48); c.fill();
    c.fillStyle = '#4fa461'; c.beginPath(); c.moveTo(-58, -54); c.quadraticCurveTo(-30, -98, 0, -100); c.quadraticCurveTo(30, -98, 58, -54); c.quadraticCurveTo(0, -66, -58, -54); c.fill();
    dots(c, 20, 0, -80, 50, 18, 1.8, '#c8f7a0', 33);
    c.fillStyle = '#ffd36b'; star(c, 0, -76, 7, 3, 5); c.fill();
  }],
  worldtree: [320, 380, (c) => {
    roots(c, 0, 0, 86, '#4e3424');
    trunk(c, 0, 0, 74, 190, '#6a4630', -2);
    c.strokeStyle = 'rgba(40,24,14,.4)'; c.lineWidth = 2; for (const x of [-18, 6, 22]) { c.beginPath(); c.moveTo(x, -10); c.bezierCurveTo(x + 6, -60, x - 6, -110, x + 4, -170); c.stroke(); }
    canopy(c, -110, -214, 52, ['#1c4a2a', '#2f7a3e', '#5aae55']); canopy(c, 112, -220, 52, ['#1c4a2a', '#2f7a3e', '#5aae55']);
    canopy(c, -60, -292, 60, ['#1d4e2c', '#328642', '#66bb5c']); canopy(c, 64, -296, 58, ['#1d4e2c', '#328642', '#66bb5c']); canopy(c, 0, -330, 56, ['#20562f', '#3a9a4c', '#7ccf6c']);
    dots(c, 70, 0, -280, 150, 80, 2.6, '#e8ffd0', 91);
    for (const [x, y] of [[-96, -170], [100, -176], [-30, -200], [44, -238], [-74, -250], [80, -268], [0, -270]]) { c.strokeStyle = '#3a2a1a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y - 4); c.stroke(); c.fillStyle = '#ffd36b'; rrect(c, x - 4, y - 5, 8, 10, 2.5); c.fill(); }
    c.fillStyle = 'rgba(255,220,130,.55)'; ell(c, 0, -96, 16, 22); c.fill(); c.fillStyle = '#fff4c4'; ell(c, 0, -96, 7, 11); c.fill();
  }],
  stone: [48, 66, (c) => {
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, 20, 6); c.fill();
    c.fillStyle = grad(c, 0, -60, 0, 0, ['#8a90a0', '#4a4e5c']); c.beginPath(); c.moveTo(-14, 0); c.lineTo(-16, -40); c.quadraticCurveTo(-12, -60, 0, -62); c.quadraticCurveTo(13, -60, 15, -42); c.lineTo(14, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(-12, -4); c.lineTo(-14, -40); c.quadraticCurveTo(-10, -56, -2, -58); c.lineTo(-6, -4); c.closePath(); c.fill();
    c.fillStyle = '#4f8a52'; ell(c, -8, -2, 9, 3); c.fill();
  }],
};
function buildVillageArt() {
  const res = 3;
  SPR.elves = {}; SPR.elfUrl = {}; SPR.bld = {};
  for (const k of ELF_KEYS) {
    const w = 28, h = 38, cv = mkCanvas(w * res, h * res), c = cv.getContext('2d');
    c.scale(res, res); c.translate(w / 2, h - 3);
    inkElf(c, k);   // the ink-style elf lives in 03y3_inkfolk.js
    SPR.elves[k] = { cv, w, h, ax: w / 2, ay: h - 3 };
    const ic = mkCanvas(96, 96), x = ic.getContext('2d');
    x.translate(48, 84); x.scale(2.2, 2.2); inkElf(x, k);
    try { SPR.elfUrl[k] = ic.toDataURL(); } catch (e) { SPR.elfUrl[k] = ''; }
  }
  // each realm's own locals (the Mushfolk, the Pixie Court, the Glimmerlings, the Stonesingers), one for each kind of elf
  for (const pre of Object.keys(LOCAL_DRAW)) for (const k of ELF_KEYS) {
    const w = 28, h = 38, key = pre + k, cv = mkCanvas(w * res, h * res), c = cv.getContext('2d');
    c.scale(res, res); c.translate(w / 2, h - 3);
    LOCAL_DRAW[pre](c, k);
    SPR.elves[key] = { cv, w, h, ax: w / 2, ay: h - 3 };
    const ic = mkCanvas(96, 96), x = ic.getContext('2d');
    x.translate(48, 84); x.scale(2.2, 2.2); LOCAL_DRAW[pre](x, k);
    try { SPR.elfUrl[key] = ic.toDataURL(); } catch (e) { SPR.elfUrl[key] = ''; }
  }
  for (const k of Object.keys(BLD_DRAW)) {
    const [w, h, fn] = BLD_DRAW[k], r = w > 200 ? 1.6 : 2.4;
    SPR.bld[k] = fitSprite('bld.' + k, w, h, 4, r, fn);
  }
  buildLandDecor();
}

// ---- icons for the new abilities, uniques, wild cards and lands ----
function cardSymbol(c, col) { c.fillStyle = 'rgba(0,0,0,.25)'; rrect(c, -15, -19, 30, 38, 5); c.fill(); c.strokeStyle = col; c.lineWidth = 2; rrect(c, -15, -20, 30, 38, 5); c.stroke(); }
function blobShape(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x - r, y + r * 0.6); c.quadraticCurveTo(x - r * 1.1, y - r, x, y - r); c.quadraticCurveTo(x + r * 1.1, y - r, x + r, y + r * 0.6); c.closePath(); c.fill(); c.fillStyle = '#fff'; circ(c, x - r * 0.35, y - r * 0.2, r * 0.18); c.fill(); circ(c, x + r * 0.35, y - r * 0.2, r * 0.18); c.fill(); }
Object.assign(ICON_DRAW, {
  whip(c) { c.strokeStyle = '#5a8a3a'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, 14); c.bezierCurveTo(-6, -4, 6, 10, 16, -14); c.stroke(); c.strokeStyle = '#ff7a8a'; c.lineWidth = 1.4; for (const [x, y] of [[-10, 6], [-2, 3], [6, 2], [12, -7]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 4); c.stroke(); } },
  thornlash(c) { c.strokeStyle = '#5a8a3a'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(6, -6, 12, -2, 18, -12); c.stroke(); c.restore(); } c.fillStyle = '#ff5a6a'; circ(c, 0, 0, 4); c.fill(); },
  hive(c) { c.fillStyle = '#d89a2a'; for (let i = 0; i < 4; i++) { ell(c, 0, 10 - i * 6.5, 13 - i * 2.2, 4.2); c.fill(); } c.fillStyle = '#4a3222'; ell(c, 0, 8, 3, 3.4); c.fill(); c.fillStyle = '#ffd84a'; circ(c, 14, -10, 3); c.fill(); c.fillStyle = '#2a1a1a'; c.fillRect(13, -12, 1.2, 4); c.fillStyle = 'rgba(255,255,255,.7)'; ell(c, 13, -14, 2.4, 1.4); c.fill(); },
  queen(c) { for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 6 + i * 2; c.fillStyle = '#ffd84a'; circ(c, Math.cos(a) * r, Math.sin(a) * r, 3); c.fill(); c.fillStyle = '#2a1a1a'; c.fillRect(Math.cos(a) * r - 0.6, Math.sin(a) * r - 2, 1.2, 4); } c.fillStyle = '#ffcf5a'; star(c, 0, -2, 7, 3, 5); c.fill(); },
  tumble(c) { c.strokeStyle = '#b08458'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(0, 0, 14 - (i % 3) * 3, i * 0.7, i * 0.7 + 2.4); c.stroke(); } c.strokeStyle = '#7a5634'; c.lineWidth = 1.2; circ(c, 0, 0, 15); c.stroke(); },
  sunsweep(c) {   // a small sun throwing one fat ray, with the arc it sweeps
    c.strokeStyle = 'rgba(255,214,107,.6)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(-9, 9, 24, -1.35, -0.2); c.stroke();
    c.beginPath(); c.moveTo(-7, 4); c.lineTo(16, -17); c.lineTo(19, -10); c.lineTo(-3, 9); c.closePath(); c.fillStyle = '#ff9a3d'; c.fill(); c.strokeStyle = '#2a1630'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(-5, 6); c.lineTo(17, -14.5); c.lineTo(18, -12); c.lineTo(-4, 8); c.closePath(); c.fillStyle = '#fff6d6'; c.fill();
    c.fillStyle = '#ffd36b'; circ(c, -9, 9, 7.5); c.fill(); c.stroke(); c.fillStyle = '#fff6d6'; circ(c, -10.5, 7.5, 3); c.fill();
  },
  beam(c) { c.fillStyle = 'rgba(200,230,255,.35)'; c.fillRect(-6, -22, 12, 34); c.fillStyle = '#e8f6ff'; c.fillRect(-2.5, -22, 5, 34); c.strokeStyle = '#bfe6ff'; c.lineWidth = 2; ell(c, 0, 14, 14, 5); c.stroke(); c.fillStyle = '#fff8d0'; c.beginPath(); c.arc(10, -14, 6, 0.6, TAU - 0.6); c.fill(); },
  starfall(c) { for (const [x, y, s] of [[-10, -8, 6], [8, -14, 5], [2, 4, 7], [-6, 12, 4], [13, 8, 4]]) { c.strokeStyle = 'rgba(255,240,190,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 7, y - 7); c.lineTo(x, y); c.stroke(); c.fillStyle = '#fff4c0'; star(c, x, y, s, s * 0.45, 5); c.fill(); } },
  pollen(c) { for (const [x, y, r] of [[-6, 2, 10], [6, -2, 11], [0, 8, 9], [10, 8, 7]]) { c.fillStyle = 'rgba(255,230,120,.55)'; circ(c, x, y, r); c.fill(); } c.fillStyle = '#fff2a0'; for (const [x, y] of [[-8, 0], [4, -4], [8, 8], [-2, 9]]) { circ(c, x, y, 1.8); c.fill(); } },
  sporestorm(c) { for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(255,216,74,${0.3 + i * 0.15})`; circ(c, -10 + i * 10, (i % 2) * 6 - 3, 11 - i * 1.5); c.fill(); } c.fillStyle = '#ff9cc8'; for (const [x, y] of [[-12, -2], [2, -6], [11, 4]]) { flower(c, x, y, 2, '#ff9cc8', '#fff'); } },
  thornb(c) { c.fillStyle = '#6a4630'; rrect(c, -12, -9, 24, 18, 6); c.fill(); c.fillStyle = '#4f9a4a'; rrect(c, -12, -4, 24, 8, 4); c.fill(); c.fillStyle = '#ff7a8a'; for (const x of [-10, -3, 4, 11]) { tri(c, x - 2, -9, x, -17, x + 2, -9); c.fill(); tri(c, x - 2, 9, x, 17, x + 2, 9); c.fill(); } },
  honey(c) { c.fillStyle = '#c98a2a'; rrect(c, -12, -6, 24, 22, 7); c.fill(); c.fillStyle = '#ffcf5a'; rrect(c, -12, -6, 24, 9, 4); c.fill(); c.fillStyle = '#ffcf5a'; ell(c, -6, 6, 3, 6); c.fill(); c.fillStyle = '#8a5a2a'; rrect(c, -9, -12, 18, 6, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, 6, 2, 2.4, 5); c.fill(); },
  pollensac(c) { c.fillStyle = '#e8c86a'; c.beginPath(); c.moveTo(-10, -6); c.quadraticCurveTo(-14, 16, 0, 16); c.quadraticCurveTo(14, 16, 10, -6); c.closePath(); c.fill(); c.strokeStyle = '#7a5634'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -6); c.lineTo(8, -6); c.stroke(); for (const [x, y] of [[-4, -14], [4, -16], [0, -20]]) { c.fillStyle = 'rgba(255,240,150,.8)'; circ(c, x, y, 2.6); c.fill(); } },
  lens(c) { c.fillStyle = 'rgba(160,220,255,.5)'; c.beginPath(); c.moveTo(0, -16); c.bezierCurveTo(12, -2, 12, 14, 0, 14); c.bezierCurveTo(-12, 14, -12, -2, 0, -16); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; ell(c, -4, 2, 3, 5, 0.3); c.fill(); c.fillStyle = '#ffd84a'; star(c, 10, -12, 5, 2, 4); c.fill(); },
  elfsong(c) { c.save(); c.translate(-4, 16); c.scale(1.2, 1.2); inkElf(c, 'glow'); c.restore(); c.fillStyle = '#ffd36b'; for (const [x, y] of [[12, -14], [16, -6]]) { circ(c, x, y, 2.4); c.fill(); c.fillRect(x + 1.6, y - 8, 1.2, 8); } },
  elf(c) { c.save(); c.translate(0, 18); c.scale(1.25, 1.25); inkElf(c, 'glow'); c.restore(); },
  stoneico(c) { c.save(); c.translate(0, 24); c.scale(0.62, 0.62); BLD_DRAW.stone[2](c); c.restore(); c.fillStyle = '#ffd36b'; rrect(c, -5, -18, 10, 14, 2); c.fill(); c.fillStyle = '#fff2b0'; star(c, 0, -11, 3.6, 1.6, 4); c.fill(); },
  // generic uniques
  u_everbloom(c) { ICON_DRAW.aura(c); flower(c, 0, -14, 4, '#ff9cc8', '#fff2b0'); },
  u_heartbow(c) { c.strokeStyle = '#7a5634'; c.lineWidth = 3; c.beginPath(); c.arc(-2, 0, 16, -1.2, 1.2); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2 + Math.cos(-1.2) * 16, Math.sin(-1.2) * 16); c.lineTo(-2 + Math.cos(1.2) * 16, Math.sin(1.2) * 16); c.stroke(); c.strokeStyle = '#ffd36b'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 0); c.lineTo(16, 0); c.stroke(); c.fillStyle = '#4f9a4a'; leafShape(c, 16, 0, 5, 2.6, 0); c.fill(); },
  u_thorncrown(c) { c.strokeStyle = '#4a6a2a'; c.lineWidth = 3; ell(c, 0, 4, 15, 6); c.stroke(); c.fillStyle = '#7a3a2a'; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6, x = Math.cos(a) * 15, y = 4 + Math.sin(a) * 6; tri(c, x - 2, y, x, y - 9, x + 2, y); c.fill(); } c.fillStyle = '#ff5a6a'; circ(c, 0, -2, 3); c.fill(); },
  u_rain(c) { c.fillStyle = '#c8dcef'; circ(c, -7, -6, 8); c.fill(); circ(c, 4, -9, 9); c.fill(); circ(c, 11, -4, 6); c.fill(); c.fillRect(-12, -6, 26, 6); c.strokeStyle = '#7fc8ff'; c.lineWidth = 2; c.lineCap = 'round'; for (const x of [-9, -2, 5, 12]) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x - 2, 11); c.stroke(); } c.fillStyle = '#5aae5e'; ell(c, 0, 17, 14, 3); c.fill(); },
  u_gloomeater(c) { c.fillStyle = '#3a2e4a'; circ(c, 0, 2, 13); c.fill(); c.fillStyle = '#7a5aa8'; circ(c, -3, -1, 6); c.fill(); c.fillStyle = '#5aae5e'; leafShape(c, 6, -14, 7, 3.4, -0.6); c.fill(); c.strokeStyle = '#3f8a55'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(1, -10); c.lineTo(4, -12); c.stroke(); },
  u_elflord(c) { c.fillStyle = '#c9a36b'; c.beginPath(); c.moveTo(-16, -8); c.quadraticCurveTo(0, -2, 14, -16); c.lineTo(17, -10); c.quadraticCurveTo(2, 8, -14, 4); c.closePath(); c.fill(); c.strokeStyle = '#7a5634'; c.lineWidth = 1.4; for (const x of [-8, 0, 8]) { c.beginPath(); c.moveTo(x, -6 + x * 0.2); c.lineTo(x + 2, 2 + x * 0.1); c.stroke(); } c.fillStyle = '#ffd36b'; star(c, -6, 12, 5, 2, 5); c.fill(); },
  // wild cards
  wc_bloodmoon(c) { cardSymbol(c, '#ff6a6a'); c.fillStyle = '#ff6a6a'; circ(c, 0, -2, 10); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; circ(c, 4, -5, 9); c.fill(); },
  wc_goldgloom(c) { cardSymbol(c, '#ffd84a'); blobShape(c, 0, 0, 10, '#ffd84a'); c.fillStyle = '#fff2b0'; star(c, 9, -11, 4, 1.6, 4); c.fill(); },
  wc_elitehunt(c) { cardSymbol(c, '#ffb84d'); c.fillStyle = '#ffb84d'; c.beginPath(); c.moveTo(-10, 6); c.lineTo(-12, -8); c.lineTo(-5, -2); c.lineTo(0, -12); c.lineTo(5, -2); c.lineTo(12, -8); c.lineTo(10, 6); c.closePath(); c.fill(); },
  wc_giants(c) { cardSymbol(c, '#b98cff'); blobShape(c, 0, 4, 13, '#8a5ac8'); },
  wc_tide(c) { cardSymbol(c, '#7fc8ff'); c.strokeStyle = '#7fc8ff'; c.lineWidth = 2.6; for (const y of [-6, 2, 10]) { c.beginPath(); for (let k = 0; k <= 10; k++) { const x = -11 + k * 2.2; c.lineTo(x, y + Math.sin(k * 1.1) * 2.4); } c.stroke(); } },
  wc_wager(c) { cardSymbol(c, '#ff7a8a'); c.fillStyle = '#ff7a8a'; c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-14, 0, -8, -12, 0, -5); c.bezierCurveTo(8, -12, 14, 0, 0, 10); c.fill(); c.strokeStyle = '#4a6a2a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, 8); c.lineTo(12, -10); c.stroke(); },
  wc_hunt(c) { cardSymbol(c, '#ff9aa8'); c.fillStyle = '#ff9aa8'; ell(c, 0, 4, 6, 5); c.fill(); for (const [x, y] of [[-7, -4], [-2.5, -8], [2.5, -8], [7, -4]]) { ell(c, x, y, 2.4, 3); c.fill(); } },
  wc_bloomrain(c) { cardSymbol(c, '#9ff0a8'); c.fillStyle = '#c8dcef'; circ(c, -4, -8, 5); c.fill(); circ(c, 3, -9, 6); c.fill(); flower(c, -5, 6, 2.6, '#ff9cc8', '#fff'); flower(c, 5, 8, 2.6, '#ffe28a', '#fff'); },
  wc_dim(c) { cardSymbol(c, '#c8c0a8'); c.fillStyle = '#5a4a30'; rrect(c, -5, -11, 10, 3, 1); c.fill(); c.fillStyle = 'rgba(255,214,110,.35)'; rrect(c, -4.5, -8, 9, 14, 3); c.fill(); },
  wc_ancient(c) { cardSymbol(c, '#ffffff'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, 8); c.lineTo(s * 5, -6); c.lineTo(s * 10, -12); c.moveTo(s * 5, -6); c.lineTo(s * 2, -13); c.moveTo(s * 7, -9); c.lineTo(s * 11, -5); c.stroke(); } },
  wc_twins(c) { cardSymbol(c, '#c99bff'); blobShape(c, -5, 2, 7, '#9a6ad8'); blobShape(c, 6, 4, 6, '#b98cff'); },
  wc_fog(c) { cardSymbol(c, '#8a9aac'); c.strokeStyle = '#a8b8c8'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const [y, w] of [[-7, 9], [0, 11], [7, 8]]) { c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y - 4, w, y); c.stroke(); } },
  wc_stampede(c) { cardSymbol(c, '#e7b877'); c.fillStyle = '#e7b877'; for (const [x, y] of [[-6, -8], [5, -2], [-5, 6], [6, 12]]) { ell(c, x - 2, y, 2, 3); c.fill(); ell(c, x + 2, y, 2, 3); c.fill(); } },
  // lands
  land_desert(c) { c.fillStyle = '#2a2040'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#fff4c4'; circ(c, 10, -10, 5); c.fill(); c.fillStyle = '#8f6d4c'; c.beginPath(); c.moveTo(-20, 20); c.quadraticCurveTo(-8, -2, 4, 8); c.quadraticCurveTo(12, 0, 20, 6); c.lineTo(20, 20); c.closePath(); c.fill(); c.fillStyle = '#76704a'; c.fillRect(-12, 0, 3, 12); c.fillRect(-15, 4, 3, 2); },
  land_ash(c) { c.fillStyle = '#231c1c'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#3d3836'; c.beginPath(); c.moveTo(-20, 20); c.lineTo(-20, 4); c.quadraticCurveTo(0, -6, 20, 6); c.lineTo(20, 20); c.closePath(); c.fill(); c.strokeStyle = '#ff7a2a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-12, 12); c.lineTo(-4, 8); c.lineTo(4, 14); c.lineTo(12, 9); c.stroke(); c.fillStyle = '#ff9a5a'; for (const [x, y] of [[-8, -12], [4, -6], [12, -14]]) { circ(c, x, y, 1.3); c.fill(); } },
  land_frost(c) { c.fillStyle = '#1e2638'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#d8e6f4'; c.beginPath(); c.moveTo(-20, 20); c.lineTo(-20, 6); c.lineTo(-8, -6); c.lineTo(2, 4); c.lineTo(10, -4); c.lineTo(20, 6); c.lineTo(20, 20); c.closePath(); c.fill(); c.fillStyle = '#fff'; for (const [x, y] of [[-12, -14], [0, -10], [12, -16], [6, -2]]) { circ(c, x, y, 1.2); c.fill(); } },
  land_salt(c) { c.fillStyle = '#2a2230'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#c8bcc0'; c.fillRect(-20, 2, 40, 18); c.fillStyle = '#ff9ec0'; ell(c, 4, 10, 10, 3.4); c.fill(); c.fillStyle = '#fff'; tri(c, -12, 4, -9, -8, -6, 4); c.fill(); tri(c, -7, 4, -4, -3, -1, 4); c.fill(); },
});
function lineIcon(id) {
  // unique versions of a weapon line: its evolved icon wrapped in a prismatic ring
  const u = UNIQUES[id];
  return (c) => {
    const g = c.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, '#ff9cc8'); g.addColorStop(0.35, '#ffe28a'); g.addColorStop(0.7, '#9ff0a8'); g.addColorStop(1, '#7fc8ff');
    c.strokeStyle = g; c.lineWidth = 3; circ(c, 0, 0, 21); c.stroke();
    c.save(); c.scale(0.78, 0.78); (ICON_DRAW[u.line[1]] || ICON_DRAW[u.line[0]])(c); c.restore();
    c.fillStyle = '#fff6c0'; star(c, 15, -15, 5, 2, 4); c.fill();
  };
}
for (const id of UNIQUE_KEYS) if (UNIQUES[id].line) ICON_DRAW[id] = lineIcon(id);
