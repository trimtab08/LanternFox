// ---------- gloom haze: every gloomling carries a little cloud of the gloom with it ----------
// In your forests the bright canopy can hide them, so each one wears a smudge of dark violet smoke that sits over the trees,
// and leaves puffs of it behind as it moves. Out in the open gloom it's already dark, so nothing extra is drawn there.
const HAZE = { MAXP: 110, LIFE: 1.5, STEP: 1.1, CELL: 40 };
const HAZE_CELLS = new Map();
const HAZE_P = [];
let HAZE_SPR = null, HAZE_LAST = 0;
function hazeSprite() {
  if (HAZE_SPR) return HAZE_SPR;
  const S = 96, cv = mkCanvas(S, S), c = cv.getContext('2d'), rng = mkRng(77);
  c.translate(S / 2, S / 2);
  // lumpy smoke: soft lobes around a ring
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + rng() * 0.4, r = S * (0.16 + rng() * 0.08), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.85, br = S * (0.17 + rng() * 0.08);
    const g = c.createRadialGradient(x, y, 0, x, y, br);
    g.addColorStop(0, 'rgba(36,14,62,.55)'); g.addColorStop(0.6, 'rgba(46,20,78,.32)'); g.addColorStop(1, 'rgba(56,26,92,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, br, 0, TAU); c.fill();
  }
  // clear the middle, so the gloomling itself still shows through its own cloud
  c.globalCompositeOperation = 'destination-out';
  const hole = c.createRadialGradient(0, 0, 0, 0, 0, S * 0.27); hole.addColorStop(0, 'rgba(0,0,0,.9)'); hole.addColorStop(0.62, 'rgba(0,0,0,.75)'); hole.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = hole; c.beginPath(); c.arc(0, 0, S * 0.27, 0, TAU); c.fill();
  // a faint violet rim so it reads as gloom, not a shadow
  c.globalCompositeOperation = 'source-atop';
  const rim = c.createRadialGradient(0, 0, S * 0.24, 0, 0, S * 0.46); rim.addColorStop(0, 'rgba(120,70,200,0)'); rim.addColorStop(1, 'rgba(140,90,230,.5)');
  c.fillStyle = rim; c.fillRect(-S / 2, -S / 2, S, S);
  HAZE_SPR = { cv, S };
  return HAZE_SPR;
}
// a gloomling is hazy when it is among your trees: under a canopy this frame, or standing inside a grove
const hazy = (e) => !e.dead && !e.under && !e.boss && !e.gold && (e.covF === FRAME || groveAt(e.x, e.y));
// smoke is soft, so it's drawn into a small buffer and laid over the scene once, scaled up: far cheaper on phones
let HAZE_BUF = null;
function drawGloomHaze() {
  if (G.t < HAZE_LAST - 0.5) HAZE_P.length = 0;   // a new night
  const H = hazeSprite(), spr = H.cv, born = G.t > HAZE_LAST, W = cv.width, Hh = cv.height;
  HAZE_LAST = G.t;
  let k = 0;
  while (k < HAZE_P.length && G.t - HAZE_P[k].t0 > HAZE.LIFE) k++;
  if (k) HAZE_P.splice(0, k);
  const q = Math.min(0.5, 560 / Math.max(W, Hh)), bw = Math.ceil(W * q), bh = Math.ceil(Hh * q);
  if (!HAZE_BUF || HAZE_BUF.width !== bw || HAZE_BUF.height !== bh) { HAZE_BUF = mkCanvas(bw, bh); HAZE_BUF.c = HAZE_BUF.getContext('2d'); }
  const b = HAZE_BUF.c, K = RK * q;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false;
  const put = (x, y, rad, rot, a) => {
    const sx = (ROX + x * RK) * q, sy = (ROY + y * RK) * q, s = rad * 2 / H.S, c = Math.cos(rot), n = Math.sin(rot), ext = rad * K * 1.42;
    if (!any) { b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, bw, bh); any = true; }
    b.setTransform(K * c * s, K * n * s, -K * n * s, K * c * s, sx, sy); b.globalAlpha = a;
    b.drawImage(spr, -H.S / 2, -H.S / 2);
    if (sx - ext < x0) x0 = sx - ext; if (sy - ext < y0) y0 = sy - ext; if (sx + ext > x1) x1 = sx + ext; if (sy + ext > y1) y1 = sy + ext;
  };
  // trailing puffs, oldest first
  for (const p of HAZE_P) {
    if (!inView(p.x, p.y, p.r * 4)) continue;
    const u = (G.t - p.t0) / HAZE.LIFE;
    put(p.x, p.y - u * 10, p.r * (2.2 + 1.6 * u), p.a + u * 0.6, 0.42 * Math.pow(1 - u, 1.6));
  }
  // the cloud each gloomling carries; gloomlings bunched together share one bigger, darker cloud (far fewer draws in a swarm)
  const cells = HAZE_CELLS; cells.clear();
  for (const e of G.enemies) {
    if (!inView(e.x, e.y, e.r * 3) || !hazy(e)) continue;
    const key = Math.floor(e.x / HAZE.CELL) * 4096 + Math.floor(e.y / HAZE.CELL), fade = e.fade !== undefined ? e.fade : 1;
    const C = cells.get(key);
    if (C) { C.x += e.x; C.y += e.y; C.n++; C.f += fade; if (e.r > C.r) C.r = e.r; } else cells.set(key, { x: e.x, y: e.y, n: 1, f: fade, r: e.r, id: e.id });
    // leave a puff behind every few steps
    if (born && HAZE_P.length < HAZE.MAXP) {
      if (e.hzX === undefined) { e.hzX = e.x; e.hzY = e.y; }
      else if (Math.hypot(e.x - e.hzX, e.y - e.hzY) > e.r * HAZE.STEP + 6) { HAZE_P.push({ x: e.hzX, y: e.hzY, r: e.r, t0: G.t, a: Math.random() * TAU }); e.hzX = e.x; e.hzY = e.y; }
    }
  }
  for (const C of cells.values()) {
    const n = C.n, br = 1 + 0.06 * Math.sin(G.t * 2.2 + C.id);
    put(C.x / n, C.y / n, C.r * 2.6 * br * (1 + 0.32 * Math.min(3, n - 1)), C.id * 1.37 + G.t * 0.35, Math.min(1, 0.85 * (C.f / n) * (1 + 0.15 * (n - 1))));
  }
  if (!any) return;
  b.globalAlpha = 1;
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(bw, Math.ceil(x1)); y1 = Math.min(bh, Math.ceil(y1));
  if (x1 <= x0 || y1 <= y0) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(HAZE_BUF, x0, y0, x1 - x0, y1 - y0, x0 / q, y0 / q, (x1 - x0) / q, (y1 - y0) / q);
  wt();
}
