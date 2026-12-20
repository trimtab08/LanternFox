// ---------- the other six critters, drawn live in parts like Kit (03n_foxrig.js): more detail, three views (side on,
// from the front heading down the screen, from behind heading up), blinking, breathing, trotting feet and each one's own
// motion: Bramble's spines bristle, Pip's wings flap, Moss's sprout bounces, Luna's wings flutter, Ash's tail bobs,
// Sol's sun glows. Same space as CRITTER_DRAW (side view faces right, feet at y = 21).
// CRIT_RIG[id](c, o, view): o = { t, walk, run, still }, view = 'side' | 'down' | 'up'.
function rigK(o) { const still = !!o.still, t = still ? 0 : o.t || 0, run = still ? 0 : o.run || 0, w = o.walk || 0, sw = Math.sin(w); return { still, t, run, w, idle: 1 - run, sw, bob: run * Math.abs(sw) * 1.1, br: still ? 0 : Math.sin(t * 2.4) * 0.5 * (1 - run), blink: !still && ((t % 3.7) < 0.13 || !!o.shut), rock: sw * 0.07 * run }; }
function rigPaw(c, K, x, ph, col, r, side) {   // a foot: swings fore and aft seen side on, lifts in turn seen from the front or back
  const s = Math.sin(K.w + ph) * K.run, lift = Math.max(0, side ? Math.cos(K.w + ph) : Math.sin(K.w + ph)) * 2.8 * K.run;
  c.fillStyle = col; ell(c, x + (side ? s * 5 : 0), 20.6 - lift, r, 2.5, side ? -s * 0.25 : 0); c.fill();
}
function rigEyes(c, K, pts) { if (K.blink) { c.strokeStyle = '#231210'; c.lineWidth = 1.3; c.lineCap = 'round'; for (const [x, y, r] of pts) { c.beginPath(); c.arc(x, y - 0.5, r * 0.9, 0.25, Math.PI - 0.25); c.stroke(); } } else for (const [x, y, r] of pts) eyeDot(c, x, y, r); }
function rigBlush(c, pts) { c.fillStyle = 'rgba(255,110,120,.5)'; for (const [x, y] of pts) { ell(c, x, y, 2.6, 1.5); c.fill(); } }
const CRIT_RIG = {
  kit: (c, o, v) => (v === 'side' ? drawFoxRig(c, o) : drawFoxFB(c, { t: o.t, walk: o.walk, run: o.run, back: v === 'up' })),
  // ---- Bramble the hedgehog
  bramble(c, o, v) {
    const K = rigK(o), side = v === 'side', cy = 5;
    const spines = (n, a0, a1, r0, r1, col, ph) => { c.fillStyle = col; for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (a1 - a0), q = K.still ? 0 : Math.sin(K.t * 3 + i * 0.9 + ph) * 0.7 * K.idle + Math.sin(K.w * 2 + i * 1.3) * 1.4 * K.run, R1 = r1 + q; tri(c, Math.cos(a - 0.17) * r0, cy + Math.sin(a - 0.17) * r0, Math.cos(a) * R1, cy + Math.sin(a) * (R1 - 2), Math.cos(a + 0.17) * r0, cy + Math.sin(a + 0.17) * r0); c.fill(); } };
    shade(c, 0, 22, 16 - K.bob, 4);
    c.save(); c.translate(0, -K.bob * 0.4 - K.br * 0.4);
    if (side) {
      c.fillStyle = '#5b3d2b'; ell(c, -15, 15, 3, 2, 0.4); c.fill();   // stub of a tail
      spines(13, Math.PI * 0.78, Math.PI * 1.88, 12, 25, '#4a3324', 0); spines(11, Math.PI * 0.84, Math.PI * 1.84, 11, 20.5, '#6b4a33', 1); spines(9, Math.PI * 0.92, Math.PI * 1.74, 9, 15.5, '#8d6a4c', 2);
      c.restore(); rigPaw(c, K, -3, Math.PI, '#2c1a10', 4, true); rigPaw(c, K, 9, 0, '#2c1a10', 4, true); c.save(); c.translate(0, -K.bob * 0.4 - K.br * 0.4);
      c.fillStyle = grad(c, 0, -8, 0, 20, ['#7a5640', '#5b3d2b']); ell(c, -1, 7, 15, 13); c.fill();
      c.fillStyle = '#f2d2b0'; ell(c, 8, 7, 10, 9); c.fill(); c.fillStyle = '#fbe6cc'; ell(c, 6, 12, 6.5, 4); c.fill();
      c.fillStyle = '#e8bf98'; ell(c, 15, 8, 5, 3.6); c.fill();
      c.fillStyle = '#2a1812'; circ(c, 19.5, 7.4, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, 19, 6.8, 0.6); c.fill();
      c.strokeStyle = '#8a5a3c'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(18.6, 9.4); c.quadraticCurveTo(16.5, 11.4, 13.6, 10.4); c.stroke();
      rigEyes(c, K, [[9, 2, 2.4], [15, 1.5, 2]]);
      c.fillStyle = '#e9b48d'; circ(c, 3, -4, 3.2); c.fill(); c.fillStyle = '#c98a66'; circ(c, 3.3, -3.8, 1.7); c.fill();
      rigBlush(c, [[6, 9]]);
      c.fillStyle = '#d8483a'; circ(c, -9, -9, 2.4); c.fill(); c.fillStyle = '#58b055'; leafShape(c, -6.4, -11, 2.6, 1.2, -0.6);   // a berry caught on its spines
    } else if (v === 'down') {
      spines(24, 0, TAU, 12, 24.5, '#4a3324', 0); spines(20, 0.15, TAU + 0.15, 11, 20, '#6b4a33', 1);
      c.fillStyle = grad(c, 0, -8, 0, 20, ['#7a5640', '#5b3d2b']); ell(c, 0, 7, 14.5, 13); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = '#e9b48d'; circ(c, s * 9.5, -3, 3.2); c.fill(); c.fillStyle = '#c98a66'; circ(c, s * 9.5, -2.8, 1.7); c.fill(); }
      c.fillStyle = '#f2d2b0'; ell(c, 0, 8.5, 10.5, 10); c.fill(); c.fillStyle = '#fbe6cc'; ell(c, 0, 14, 7, 4.6); c.fill();
      c.fillStyle = '#e8bf98'; ell(c, 0, 8, 4.6, 3.4); c.fill(); c.fillStyle = '#2a1812'; ell(c, 0, 6.8, 2.2, 1.8); c.fill();
      c.strokeStyle = '#8a5a3c'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2.6, 9.8); c.quadraticCurveTo(-1.2, 11.2, 0, 9.4); c.quadraticCurveTo(1.2, 11.2, 2.6, 9.8); c.stroke();
      rigEyes(c, K, [[-5.4, 3, 2.4], [5.4, 3, 2.4]]); rigBlush(c, [[-8, 8], [8, 8]]);
      c.fillStyle = '#5b3d2b'; ell(c, -10.5, 13, 2.8, 3.6, 0.3); c.fill(); ell(c, 10.5, 13, 2.8, 3.6, -0.3); c.fill();
    } else {
      spines(24, 0, TAU, 12, 24.5, '#4a3324', 0); spines(20, 0.15, TAU + 0.15, 11, 20, '#6b4a33', 1);
      for (const s of [-1, 1]) { c.fillStyle = '#e9b48d'; circ(c, s * 8.5, -6, 2.8); c.fill(); }
      c.fillStyle = '#5b3d2b'; ell(c, 0, 7, 14.5, 13); c.fill();
      for (let r = 0; r < 4; r++) { c.fillStyle = r % 2 ? '#8d6a4c' : '#6b4a33'; for (let i = -3 + (r % 2 ? 0.5 : 0); i <= 3; i++) { const x = i * 4, y = 16 - r * 6 - Math.abs(i) * 0.8, q = K.still ? 0 : Math.sin(K.t * 3 + i + r) * 0.5; tri(c, x - 2.6, y, x, y - 8 - q, x + 2.6, y); c.fill(); } }
      c.fillStyle = '#5b3d2b'; ell(c, 0, 19, 2.4, 1.8); c.fill();
    }
    c.restore();
    if (side) { rigPaw(c, K, -6, 0, '#3a2418', 4.5, true); rigPaw(c, K, 6, Math.PI, '#3a2418', 4.5, true); } else { rigPaw(c, K, -5.5, 0, '#3a2418', 4.5); rigPaw(c, K, 5.5, Math.PI, '#3a2418', 4.5); }
  },
  // ---- Pip the owl
  pip(c, o, v) {
    const K = rigK(o), side = v === 'side', flap = K.still ? 0 : Math.abs(Math.sin(K.w)) * 0.7 * K.run + Math.max(0, Math.sin(K.t * 0.9)) * 0.05, G1 = ['#93a8cc', '#62759c'];
    const wing = (x, y, s, a, col) => { c.save(); c.translate(x, y - 6); c.rotate(a); c.fillStyle = col; ell(c, 0, 8, 5.4, 11.5); c.fill(); c.strokeStyle = 'rgba(30,40,70,.35)'; c.lineWidth = 0.9; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(s * 1.5, 4 + i * 4.5, 3.4, 0.4, Math.PI - 0.4); c.stroke(); } c.restore(); };
    const chest = (x) => { c.fillStyle = '#e9e0cc'; ell(c, x, 8, 9, 10); c.fill(); c.strokeStyle = '#b8ac93'; c.lineWidth = 1.2; for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x - 2 + i * 4 - 1.5, 4 + r * 5); c.lineTo(x - 2 + i * 4, 5.5 + r * 5); c.lineTo(x - 2 + i * 4 + 1.5, 4 + r * 5); c.stroke(); } };
    const eye = (x, y, px) => { c.fillStyle = '#c4d2ea'; ell(c, x, y, 7, 6.5); c.fill(); if (K.blink) { c.fillStyle = '#93a8cc'; circ(c, x, y, 4.6); c.fill(); c.strokeStyle = '#3a4868'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y - 0.6, 3.6, 0.2, Math.PI - 0.2); c.stroke(); return; } c.fillStyle = '#ffcb3a'; circ(c, x, y, 4.6); c.fill(); c.fillStyle = '#e8a020'; c.beginPath(); c.arc(x, y, 4.6, 0.3, Math.PI - 0.3); c.fill(); c.fillStyle = '#1b1020'; circ(c, x + px, y, 2.7); c.fill(); c.fillStyle = '#fff'; circ(c, x + px + 0.9, y - 1.2, 1.1); c.fill(); };
    const tuft = (x, s) => { c.fillStyle = grad(c, 0, -26, 0, -8, G1); tri(c, x - s * 4, -12, x + s * 1, -26 - K.br, x + s * 7, -14); c.fill(); c.fillStyle = '#4f6087'; tri(c, x - s * 1.5, -14, x + s * 1.2, -22, x + s * 4, -15); c.fill(); };
    shade(c, 0, 22, 15 - K.bob, 4);
    rigPaw(c, K, -5, 0, '#e08a2e', 4, side); rigPaw(c, K, 6, Math.PI, '#e08a2e', 4, side);
    c.save(); c.translate(0, -K.bob * 0.5 - K.br * 0.5);
    if (side) {
      c.fillStyle = '#4f6087'; tri(c, -11, 12, -20, 19, -8, 19); c.fill(); tri(c, -9, 14, -15, 21, -5, 20); c.fill();   // tail feathers
      tuft(-9, -1); tuft(10, 1);
      c.fillStyle = grad(c, 0, -20, 0, 22, G1); ell(c, 0, 2, 15.5, 19); c.fill();
      chest(2); wing(-12, 6, -1, 0.2 + flap, '#4f6087');
      eye(-3, -7, 0.7); eye(8, -7, 0.7);
      c.fillStyle = '#f0993a'; tri(c, 1.8, -3, 5.2, -3, 3.4, 1.6); c.fill(); c.fillStyle = '#c87420'; tri(c, 2.6, -1.2, 4.4, -1.2, 3.4, 1.6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.14)'; ell(c, -4, -15, 6, 2.6, -0.2); c.fill();
    } else if (v === 'down') {
      tuft(-9, -1); tuft(9, 1);
      wing(-14, 6, -1, 0.22 + flap, '#4f6087'); wing(14, 6, 1, -0.22 - flap, '#4f6087');
      c.fillStyle = grad(c, 0, -20, 0, 22, G1); ell(c, 0, 2, 15.5, 19); c.fill();
      chest(2); eye(-5.6, -7, 0); eye(5.6, -7, 0);
      c.fillStyle = '#f0993a'; tri(c, -1.8, -3.4, 1.8, -3.4, 0, 1.4); c.fill(); c.fillStyle = '#c87420'; tri(c, -0.9, -1.4, 0.9, -1.4, 0, 1.4); c.fill();
    } else {
      tuft(-9, -1); tuft(9, 1);
      c.fillStyle = '#4f6087'; for (const x of [-4, 0, 4]) { tri(c, x - 3.4, 14, x, 23, x + 3.4, 14); c.fill(); }
      c.fillStyle = grad(c, 0, -20, 0, 22, G1); ell(c, 0, 2, 15.5, 19); c.fill();
      c.fillStyle = 'rgba(30,40,70,.28)'; for (const [x, y] of [[-5, -12], [3, -14], [7, -9], [-1, -8], [-8, -6]]) { ell(c, x, y, 1.6, 1); c.fill(); }   // speckled crown
      c.save(); c.translate(-7, 0); c.rotate(-0.1 + flap * 0.8); c.fillStyle = '#56688f'; ell(c, 0, 8, 8, 13); c.fill(); c.restore(); c.save(); c.translate(7, 0); c.rotate(0.1 - flap * 0.8); c.fillStyle = '#4f6087'; ell(c, 0, 8, 8, 13); c.fill(); c.restore();
      c.strokeStyle = 'rgba(30,40,70,.4)'; c.lineWidth = 0.9; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(s * 7, 1 + i * 4.6, 4.6, 0.5, Math.PI - 0.5); c.stroke(); }
    }
    c.restore();
  },
  // ---- Moss the frog
  moss(c, o, v) {
    const K = rigK(o), side = v === 'side', G1 = ['#7fd46e', '#4c9e4f'], sq = K.still ? 0 : Math.sin(K.w * 2) * 0.06 * K.run, th = K.still ? 0 : Math.max(0, Math.sin(K.t * 2.4)) * 0.8 * K.idle;
    const sprout = (x) => { c.save(); c.translate(x, -9); c.rotate(K.still ? 0 : Math.sin(K.t * 2) * 0.12 * K.idle + Math.sin(K.w * 2 + 1) * 0.3 * K.run); c.strokeStyle = '#3e7a35'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-1, -6, 1, -9); c.stroke(); c.fillStyle = '#9be67a'; ell(c, 4.5, -9, 4.5, 2.4, -0.4); c.fill(); ell(c, -2.5, -7.5, 3.4, 1.8, 0.5); c.fill(); c.fillStyle = '#c8f5a0'; ell(c, 4, -9.6, 2.4, 0.9, -0.4); c.fill(); c.restore(); };
    const eyeB = (x, px, lid) => { c.fillStyle = grad(c, 0, -14, 0, 4, G1); circ(c, x, -5, 7); c.fill(); if (lid) return; if (K.blink) { c.strokeStyle = '#2b5e31'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, -6.4, 3.6, 0.2, Math.PI - 0.2); c.stroke(); return; } c.fillStyle = '#fff'; circ(c, x, -6, 4.8); c.fill(); c.fillStyle = '#1b1020'; circ(c, x + px, -6, 2.9); c.fill(); c.fillStyle = '#fff'; circ(c, x + px + 0.8, -7.2, 1); c.fill(); };
    const foot = (x, ph, col) => { const lift = Math.max(0, Math.sin(K.w + ph)) * 3 * K.run; c.fillStyle = col; ell(c, x, 20.5 - lift, 5.4, 2.4); c.fill(); for (const d of [-3.6, 0, 3.6]) { circ(c, x + d, 21.6 - lift, 1.5); c.fill(); } };
    shade(c, 0, 22, 17 - K.bob, 4);
    c.save(); c.translate(0, 21); c.scale(1 + sq, 1 - sq); c.translate(0, -21 - K.bob * 0.6);
    if (side) {
      c.fillStyle = '#3d8a40'; ell(c, -12, 14, 8, 5.4, 0.3); c.fill();   // folded back leg
      c.fillStyle = grad(c, 0, -14, 0, 22, G1); ell(c, 0, 9, 18, 12.5); c.fill();
      c.fillStyle = '#3d8a40'; for (const [x, y, r] of [[-9, 2, 2.2], [-13, 8, 1.6], [-4, 0, 1.4]]) { circ(c, x, y, r); c.fill(); }
      eyeB(-6, 1); eyeB(9, 1);
      c.fillStyle = '#f1f0b8'; ell(c, 3, 13 + th * 0.4, 11, 7 + th); c.fill();
      c.strokeStyle = '#2b5e31'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, 5); c.quadraticCurveTo(4, 10, 13, 4); c.stroke();
      c.fillStyle = '#2b5e31'; circ(c, 15.5, 0.5, 0.7); c.fill(); circ(c, 12.5, 0.2, 0.7); c.fill();
      rigBlush(c, [[-7, 5], [14, 4.5]]); sprout(1);
    } else if (v === 'down') {
      c.fillStyle = grad(c, 0, -14, 0, 22, G1); ell(c, 0, 9, 18, 12.5); c.fill();
      eyeB(-8, 0); eyeB(8, 0);
      c.fillStyle = '#f1f0b8'; ell(c, 0, 13.5 + th * 0.4, 11.5, 7 + th); c.fill();
      c.strokeStyle = '#2b5e31'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9, 4.5); c.quadraticCurveTo(0, 10, 9, 4.5); c.stroke();
      c.fillStyle = '#2b5e31'; circ(c, -1.6, 1.4, 0.7); c.fill(); circ(c, 1.6, 1.4, 0.7); c.fill();
      rigBlush(c, [[-12.5, 5.5], [12.5, 5.5]]); sprout(0);
    } else {
      c.fillStyle = grad(c, 0, -14, 0, 22, G1); ell(c, 0, 9, 18, 12.5); c.fill();
      eyeB(-8, 0, true); eyeB(8, 0, true);
      c.fillStyle = 'rgba(200,245,160,.35)'; ell(c, 0, 7, 3, 10); c.fill();   // pale stripe down the back
      c.fillStyle = '#3d8a40'; for (const [x, y, r] of [[-9, 6, 2.6], [8, 4, 2.2], [-5, 13, 1.8], [10, 12, 2], [-13, 11, 1.4], [4, 16, 1.4]]) { circ(c, x, y, r); c.fill(); }
      sprout(0);
    }
    c.restore();
    foot(side ? -9 : -10, 0, '#3d8a40'); foot(side ? 9 : 10, Math.PI, '#3d8a40');
  },
  // ---- Luna the moth
  luna(c, o, v) {
    const K = rigK(o), side = v === 'side', fl = K.still ? 1 : 0.8 + 0.2 * Math.cos(K.t * (9 + K.run * 7)), fy = K.still ? 0 : Math.sin(K.t * 2.2) * 1.4, back = v === 'up';
    const wings = (m) => {
      for (const s of m) {
        c.save(); c.scale(s * fl, 1);
        c.fillStyle = grad(c, 26, -20, 0, 10, ['#e3d6ff', '#a88be8']); c.beginPath(); c.moveTo(2, 0); c.bezierCurveTo(22, -26, 34, -8, 22, 6); c.bezierCurveTo(16, 10, 8, 6, 2, 3); c.fill();
        c.fillStyle = '#8f73d4'; ell(c, 15, 13, 9, 6, -0.5); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 0.8; for (const [x, y] of [[26, -10], [24, 0], [18, -17]]) { c.beginPath(); c.moveTo(3, 1); c.quadraticCurveTo(x * 0.6, y * 0.5 - 2, x, y); c.stroke(); }
        c.fillStyle = '#fff4d6'; circ(c, 19, -6, back ? 4.6 : 3.5); c.fill(); c.fillStyle = '#7b5fc0'; circ(c, 19, -6, back ? 2.6 : 1.6); c.fill(); if (back) { c.fillStyle = '#2a1a4a'; circ(c, 19, -6, 1.1); c.fill(); }
        c.fillStyle = 'rgba(255,244,214,.8)'; circ(c, 15, 13, 1.8); c.fill();
        c.fillStyle = '#c9b6f4'; for (let i = 0; i < 4; i++) { circ(c, 23.5 - i * 3.6, 6.6 + i * 0.9, 1.3); c.fill(); }   // scalloped edge
        c.restore();
      }
    };
    const ant = (s) => { c.save(); c.translate(s * 3, -13); c.rotate(s * (K.still ? 0 : Math.sin(K.t * 2.6 + s) * 0.1 + K.run * 0.2)); c.strokeStyle = '#d9c68f'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 4, -9, s * 10, -13); c.stroke(); c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(s * (2 + i * 2), -4 - i * 2.4); c.lineTo(s * (5 + i * 2), -2 - i * 2.4); c.stroke(); } c.restore(); };
    shade(c, 0, 22, 11 + fy, 3.2);
    c.save(); c.translate(side ? 2 : 0, fy - K.bob * 0.4);
    if (!back) wings(side ? [-1.12, 0.94] : [-1, 1]);
    c.fillStyle = grad(c, 0, -4, 0, 22, ['#fbf3e4', '#e1d0b8']); ell(c, 0, 9, 8.5, 12); c.fill();
    c.strokeStyle = 'rgba(160,130,100,.5)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-6, 9 + i * 4); c.quadraticCurveTo(0, 11 + i * 4, 6, 9 + i * 4); c.stroke(); }
    if (!back) { c.fillStyle = '#e1d0b8'; ell(c, -4, 12, 1.6, 3, 0.3); c.fill(); ell(c, 4, 12, 1.6, 3, -0.3); c.fill(); }   // little hands
    ant(-1); ant(1);
    c.fillStyle = '#fffaf0'; circ(c, side ? 0 : 0, -6, 9); c.fill();
    for (let i = 0; i < 9; i++) { const a = Math.PI * 0.05 + i * 0.36; circ(c, Math.cos(a) * 8.6, 1 + Math.sin(a) * 2.6, 3); c.fill(); }   // ruff
    if (back) { c.fillStyle = 'rgba(200,180,150,.35)'; for (const [x, y] of [[-3, -8], [3, -9], [0, -4]]) { ell(c, x, y, 2, 1.2); c.fill(); } wings([-1, 1]); }
    else if (side) { rigEyes(c, K, [[-3.5, -6, 2.8], [5, -6, 2.6]]); rigBlush(c, [[-6, -1.5], [7.5, -1.5]]); c.strokeStyle = '#b89a78'; c.lineWidth = 0.8; c.beginPath(); c.arc(1, -2.6, 1.6, 0.3, Math.PI - 0.3); c.stroke(); }
    else { rigEyes(c, K, [[-4.2, -6, 2.8], [4.2, -6, 2.8]]); rigBlush(c, [[-6.8, -1.5], [6.8, -1.5]]); c.strokeStyle = '#b89a78'; c.lineWidth = 0.8; c.beginPath(); c.arc(0, -2.6, 1.6, 0.3, Math.PI - 0.3); c.stroke(); }
    c.restore();
  },
  // ---- Ash the squirrel
  ash(c, o, v) {
    const K = rigK(o), side = v === 'side', G1 = ['#a7866b', '#87674f'], tw = K.still ? 0 : Math.sin(K.t * 1.8) * 0.05 * K.idle + Math.sin(K.w) * 0.09 * K.run;
    const tail = (dx, dy) => {
      c.save(); c.translate(-6 + dx, 16 + dy); c.rotate(tw); c.translate(6, -16);
      c.fillStyle = grad(c, -30, -26, -6, 16, ['#c9a684', '#8a6a52']); c.beginPath(); c.moveTo(-6, 16); c.bezierCurveTo(-30, 18, -34, -18, -16, -26); c.bezierCurveTo(-4, -30, -2, -16, -10, -14); c.bezierCurveTo(-18, -12, -22, -2, -10, 6); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,240,220,.4)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 8); c.bezierCurveTo(-26, 4, -26, -16, -15, -21); c.stroke();
      c.strokeStyle = 'rgba(90,60,40,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, 10); c.bezierCurveTo(-20, 6, -21, -10, -13, -17); c.stroke();
      c.restore();
    };
    const earT = (x, s) => { c.fillStyle = '#a7866b'; tri(c, x - s * 4, -13, x - s * 1, -23, x + s * 4, -15); c.fill(); c.fillStyle = '#6e5240'; tri(c, x - s * 2.4, -14.5, x - s * 0.8, -20, x + s * 2, -15.5); c.fill(); c.strokeStyle = '#c9a684'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - s * 1, -23); c.lineTo(x - s * 1.6, -26.5); c.moveTo(x - s * 1, -23); c.lineTo(x + s * 0.4, -26); c.stroke(); };
    shade(c, 0, 22, 15 - K.bob, 4);
    if (v !== 'up') tail(side ? 0 : 1, 0);
    if (side) { rigPaw(c, K, -2, Math.PI, '#3e2c20', 3.8, true); rigPaw(c, K, 9, 0, '#3e2c20', 3.8, true); }
    c.save(); c.translate(0, -K.bob * 0.5 - K.br * 0.5);
    c.fillStyle = grad(c, 0, -2, 0, 22, G1); ell(c, side ? 1 : 0, 10, 11.5, 11); c.fill();
    if (v !== 'up') { c.fillStyle = '#f3e2c8'; ell(c, side ? 4 : 0, 13, 6.5, 7); c.fill(); }
    else { c.fillStyle = 'rgba(90,60,40,.3)'; ell(c, 0, 8, 3, 8); c.fill(); }
    c.save(); c.translate(side ? K.run : 0, -K.bob * 0.3);
    if (side) {
      earT(-1, 1); earT(11, -1);
      c.fillStyle = '#a7866b'; circ(c, 4, -6, 11); c.fill(); c.fillStyle = '#b8967a'; ell(c, 2, -11, 6, 3); c.fill();
      c.fillStyle = '#f3e2c8'; ell(c, 10, -2, 6.5, 5); c.fill(); ell(c, 4, 1, 4.5, 3.4); c.fill();
      c.fillStyle = '#2a1812'; circ(c, 15.6, -4, 1.7); c.fill();
      c.strokeStyle = '#7a5a44'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(15, -2); c.quadraticCurveTo(13.4, 0.4, 10.6, -0.4); c.stroke();
      rigEyes(c, K, [[3, -8, 2.5], [11, -8.4, 2.2]]); rigBlush(c, [[0, -2]]);
    } else if (v === 'down') {
      earT(-7, 1); earT(7, -1);
      c.fillStyle = '#a7866b'; ell(c, 0, -6, 11.6, 11); c.fill(); c.fillStyle = '#b8967a'; ell(c, 0, -12, 6, 3); c.fill();
      c.fillStyle = '#f3e2c8'; ell(c, 0, -1.8, 6.6, 4.8); c.fill(); ell(c, -7, 0, 4, 3.2); c.fill(); ell(c, 7, 0, 4, 3.2); c.fill();
      c.fillStyle = '#2a1812'; ell(c, 0, -3.8, 1.9, 1.5); c.fill();
      c.strokeStyle = '#7a5a44'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2.4, -1); c.quadraticCurveTo(-1.2, 0.4, 0, -1.6); c.quadraticCurveTo(1.2, 0.4, 2.4, -1); c.stroke();
      rigEyes(c, K, [[-5, -8, 2.5], [5, -8, 2.5]]); rigBlush(c, [[-8, -2.6], [8, -2.6]]);
    } else {
      earT(-7, 1); earT(7, -1);
      c.fillStyle = '#a7866b'; ell(c, 0, -6, 11.6, 11); c.fill(); c.fillStyle = 'rgba(90,60,40,.28)'; ell(c, 0, -8, 3, 7); c.fill();
    }
    c.restore();
    if (v === 'side') { c.fillStyle = '#7cc26a'; c.save(); c.translate(11, 12); c.rotate(-0.7 + (K.still ? 0 : Math.sin(K.t * 3) * 0.12)); ell(c, 4, 0, 5.5, 2.8); c.fill(); c.strokeStyle = '#4e8a3f'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-1, 0); c.lineTo(9, 0); c.stroke(); c.restore(); c.fillStyle = '#87674f'; ell(c, 10.5, 11.5, 2.4, 2); c.fill(); }
    else if (v === 'down') { acorn2(c, 0, 8.6, 2.6); c.fillStyle = '#87674f'; ell(c, -3.4, 10, 2.2, 1.9); c.fill(); ell(c, 3.4, 10, 2.2, 1.9); c.fill(); }   // an acorn held in both paws
    c.restore();
    if (side) { rigPaw(c, K, -5, 0, '#5b4232', 4.2, true); rigPaw(c, K, 7, Math.PI, '#5b4232', 4.2, true); } else { rigPaw(c, K, -5, 0, '#5b4232', 4.2); rigPaw(c, K, 5, Math.PI, '#5b4232', 4.2); }
    if (v === 'up') {   // from behind, the tail is an upright plume nearest to you
      c.save(); c.translate(0, 18); c.rotate(tw * 1.4); c.scale(0.86, 0.7); c.translate(0, -18);
      c.fillStyle = grad(c, -10, -24, 8, 18, ['#c9a684', '#8a6a52']); c.beginPath(); c.moveTo(-5, 18); c.bezierCurveTo(-14, 8, -13, -18, -3, -25); c.bezierCurveTo(6, -30, 13, -21, 8, -14); c.bezierCurveTo(13, -4, 11, 10, 5, 18); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,240,220,.4)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, 12); c.bezierCurveTo(-8, 2, -7, -14, 0, -20); c.stroke();
      c.strokeStyle = 'rgba(90,60,40,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(3, 13); c.bezierCurveTo(6, 2, 6, -10, 3, -16); c.stroke();
      c.restore();
    }
  },
  // ---- Sol the badger
  sol(c, o, v) {
    const K = rigK(o), side = v === 'side', GB = ['#9aa0a8', '#6d737c'], DK = '#2d3036', WH = '#f4f1ea', pu = K.still ? 0.5 : 0.5 + 0.5 * Math.sin(K.t * 2.2);
    const sun = (x, y) => { const g = c.createRadialGradient(x, y, 0, x, y, 9 + pu * 3); g.addColorStop(0, `rgba(255,210,90,${0.35 + 0.3 * pu})`); g.addColorStop(1, 'rgba(255,210,90,0)'); c.fillStyle = g; circ(c, x, y, 9 + pu * 3); c.fill(); c.fillStyle = '#ffc94a'; circ(c, x, y, 3.4); c.fill(); c.fillStyle = '#fff0b0'; circ(c, x - 0.8, y - 0.9, 1.4); c.fill(); c.strokeStyle = '#ffc94a'; c.lineWidth = 1.2; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + (K.still ? 0 : K.t * 0.5); c.beginPath(); c.moveTo(x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4); c.lineTo(x + Math.cos(a) * (6.2 + pu * 0.8), y + Math.sin(a) * (6.2 + pu * 0.8)); c.stroke(); } };
    shade(c, 0, 22, 17 - K.bob, 4);
    if (side) { rigPaw(c, K, -4, Math.PI, '#1c1e22', 4.6, true); rigPaw(c, K, 10, 0, '#1c1e22', 4.6, true); }
    c.save(); c.translate(0, -K.bob * 0.4 - K.br * 0.4);
    if (side) {
      c.save(); c.translate(-15, 9); c.rotate(K.still ? 0 : Math.sin(K.t * 3 + K.w) * 0.25); c.fillStyle = '#8d939b'; ell(c, -3, 0, 5, 3); c.fill(); c.fillStyle = WH; ell(c, -6, 0, 2.2, 1.8); c.fill(); c.restore();
      c.fillStyle = grad(c, 0, -4, 0, 22, GB); ell(c, -1, 9, 16, 12.5); c.fill();
      c.fillStyle = 'rgba(244,241,234,.5)'; ell(c, -4, -1.5, 9, 2.4, -0.1); c.fill();   // pale stripe along the back
      c.fillStyle = DK; ell(c, -12, 9, 5, 8); c.fill(); ell(c, 9, 12, 4, 6.5); c.fill();
      c.fillStyle = WH; ell(c, 3, 14, 6.5, 6); c.fill();
      c.translate(K.run, -K.bob * 0.3);
      c.fillStyle = DK; circ(c, -5, -15, 3.6); c.fill(); circ(c, 11, -16, 3.4); c.fill(); c.fillStyle = WH; circ(c, -5, -15.6, 1.4); c.fill(); circ(c, 11, -16.6, 1.3); c.fill();
      c.fillStyle = '#8d939b'; circ(c, 4, -6, 12); c.fill();
      c.fillStyle = WH; c.beginPath(); c.moveTo(-6, -14); c.quadraticCurveTo(4, -22, 16, -12); c.quadraticCurveTo(18, -4, 17, 0); c.quadraticCurveTo(8, 3, 2, -2); c.quadraticCurveTo(-4, -7, -6, -14); c.fill();
      c.fillStyle = DK; c.beginPath(); c.moveTo(-3, -12); c.quadraticCurveTo(3, -10, 6, -5); c.quadraticCurveTo(2, -3, -1, -5); c.closePath(); c.fill(); c.beginPath(); c.moveTo(9, -14); c.quadraticCurveTo(14, -10, 15, -6); c.quadraticCurveTo(12, -5, 10, -8); c.closePath(); c.fill();
      if (K.blink) { c.strokeStyle = WH; c.lineWidth = 0.9; c.beginPath(); c.moveTo(2, -7.6); c.lineTo(4.6, -7.2); c.moveTo(12, -9); c.lineTo(14, -8.4); c.stroke(); } else { c.fillStyle = '#fff'; circ(c, 3.4, -7.8, 1); c.fill(); circ(c, 13, -9, 0.9); c.fill(); }
      c.fillStyle = '#1a1416'; ell(c, 17.2, -1.8, 2.4, 1.9); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; circ(c, 16.6, -2.5, 0.6); c.fill();
      c.strokeStyle = '#9a9488'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(16.4, 0.2); c.quadraticCurveTo(14, 2.4, 10.6, 1.2); c.stroke();
      c.translate(-K.run, K.bob * 0.3); sun(6, 5);
    } else if (v === 'down') {
      c.fillStyle = DK; ell(c, -13.5, 10, 4.2, 7.4, 0.15); c.fill(); ell(c, 13.5, 10, 4.2, 7.4, -0.15); c.fill();
      c.fillStyle = grad(c, 0, -4, 0, 22, GB); ell(c, 0, 9, 15.5, 12.5); c.fill();
      c.fillStyle = WH; ell(c, 0, 14, 7.5, 6.4); c.fill();
      c.translate(0, -K.bob * 0.3);
      c.fillStyle = DK; circ(c, -9.5, -15, 3.6); c.fill(); circ(c, 9.5, -15, 3.6); c.fill(); c.fillStyle = WH; circ(c, -9.5, -15.6, 1.4); c.fill(); circ(c, 9.5, -15.6, 1.4); c.fill();
      c.fillStyle = WH; ell(c, 0, -6, 12.6, 12); c.fill(); c.fillStyle = '#c9ccd2'; ell(c, -10.6, -3, 2.6, 5.4, 0.2); c.fill(); ell(c, 10.6, -3, 2.6, 5.4, -0.2); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = DK; c.beginPath(); c.moveTo(s * 2.2, -1.2); c.quadraticCurveTo(s * 2.6, -9, s * 5.4, -17.2); c.lineTo(s * 10.4, -14.6); c.quadraticCurveTo(s * 9.6, -8, s * 6.6, -3.4); c.quadraticCurveTo(s * 4.6, -0.6, s * 2.2, -1.2); c.fill(); if (K.blink) { c.strokeStyle = WH; c.lineWidth = 0.9; c.beginPath(); c.moveTo(s * 4.8, -8.4); c.lineTo(s * 7.6, -8.4); c.stroke(); } else { c.fillStyle = '#fff'; circ(c, s * 6.2, -8.6, 1.1); c.fill(); } }
      c.fillStyle = '#1a1416'; ell(c, 0, -1.6, 2.6, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; circ(c, -0.7, -2.3, 0.6); c.fill();
      c.strokeStyle = '#9a9488'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2.6, 1.4); c.quadraticCurveTo(-1.2, 2.8, 0, 0.6); c.quadraticCurveTo(1.2, 2.8, 2.6, 1.4); c.stroke();
      c.translate(0, K.bob * 0.3); sun(0, 7.5);
    } else {
      c.fillStyle = DK; ell(c, -13.5, 10, 4.2, 7.4, 0.15); c.fill(); ell(c, 13.5, 10, 4.2, 7.4, -0.15); c.fill();
      c.fillStyle = grad(c, 0, -4, 0, 22, GB); ell(c, 0, 9, 15.5, 12.5); c.fill();
      c.fillStyle = DK; circ(c, -9.5, -15, 3.6); c.fill(); circ(c, 9.5, -15, 3.6); c.fill();
      c.fillStyle = '#8d939b'; ell(c, 0, -6, 12.6, 12); c.fill();
      c.fillStyle = WH; ell(c, 0, -8, 2.6, 9.6); c.fill(); c.fillStyle = 'rgba(244,241,234,.6)'; ell(c, 0, 8, 2.8, 10); c.fill();
      c.save(); c.translate(0, 18); c.rotate(K.still ? 0 : Math.sin(K.t * 3 + K.w) * 0.2); c.fillStyle = '#8d939b'; ell(c, 0, 2, 3.4, 4); c.fill(); c.fillStyle = WH; ell(c, 0, 4.6, 1.8, 1.6); c.fill(); c.restore();
    }
    c.restore();
    if (side) { rigPaw(c, K, -7, 0, DK, 5, true); rigPaw(c, K, 7, Math.PI, DK, 5, true); } else { rigPaw(c, K, -7, 0, DK, 5); rigPaw(c, K, 7, Math.PI, DK, 5); }
  },
};
for (const id of ['bramble', 'pip', 'moss', 'luna', 'ash', 'sol']) CRITTER_DRAW[id] = (c) => CRIT_RIG[id](c, { still: true }, 'side');
