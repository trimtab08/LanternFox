// ---------- the Prism Reach's forest in the ink style (Dec 10, 2026) ----------
// The third realm set. Nothing on the Reach is quite plant or animal and gravity is light, so things float:
// Driftbell (bloom): a jelly dome hovering over its stalk, trailing threads; Ringpod (glow): a little glowing world
// with a ring round it, cradled on a stalk; Spinecoil (thorn): a stalk wound like a spring, set with glass spines;
// Puffpod (spore): balloon pods tugging upward on strings; Stiltroot (root): a pod that stands on tall arched roots
// with glass fronds on its head. Same boxes and feet as the old set. Nothing here has an eye.
function pkRgb(hex) { const n = parseInt(hex.slice(1), 16); return (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }
function pkThread(c, pts, col, w, lw) { c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = IK_INK; c.lineWidth = w + lw * 1.5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
function pkWave(x, y, len, amp, ph) { const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([x + Math.sin(u * 5 + ph) * amp * u, y + len * u]); } return P; }
function pkStem(c, pts, w, col, lw) {   // a jointed stalk: thin pale bands across it
  const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
  c.lineJoin = 'round'; c.lineCap = 'round'; path(); c.strokeStyle = IK_INK; c.lineWidth = w + lw * 2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  c.lineCap = 'butt'; c.setLineDash([Math.max(0.8, w * 0.3), w * 1.7]); path(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = w * 0.9; c.stroke(); c.setLineDash([]); c.lineCap = 'round';
}
function pkCurl(x, y, h, lean, r, dir) { const P = fkPts(x, y, h, -dir * r * 0.8, lean, 8), t = P[P.length - 1]; for (let i = 1; i <= 10; i++) { const a = i / 10 * 4.6, rr = r * (1 - i / 15); P.push([t[0] + dir * r - dir * Math.cos(a) * rr, t[1] - Math.sin(a) * rr]); } return P; }   // a sprout that ends in a spiral
function pkShade(c, path, fn) { c.save(); c.beginPath(); path(c); c.clip(); fn(c); c.restore(); }
function pkShard(c, x, y, s, P, lw, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); const d = (c) => { c.moveTo(0, -s * 1.7); c.lineTo(s * 0.62, -s * 0.6); c.lineTo(0, 0); c.lineTo(-s * 0.62, -s * 0.6); c.closePath(); }; ikFlat(c, P.a, d); ikFlat(c, 'rgba(42,22,48,.22)', (c) => { c.moveTo(0, -s * 1.7); c.lineTo(s * 0.62, -s * 0.6); c.lineTo(0, 0); c.closePath(); }); ikFlat(c, P.b, (c) => { c.moveTo(-s * 0.1, -s * 1.3); c.lineTo(-s * 0.4, -s * 0.62); c.lineTo(-s * 0.1, -s * 0.3); c.closePath(); }); ikInk(c, null, d, lw); c.restore(); }
// ---- Driftbell
function pkJelly(c, x, y, r, P, lw, n) {   // (x, y) is the middle of the dome's rim
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - 0.5 : 0; pkThread(c, pkWave(x + u * r * 1.5, y + r * 0.08, r * (1.35 - Math.abs(u) * 1.1), r * 0.24, i * 1.7), i % 2 ? P.b : P.a, Math.max(0.8, r * 0.085), lw * 0.55); }
  const dome = (c) => { c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.06, y - r * 1.4, x + r * 1.06, y - r * 1.4, x + r, y); for (let i = 0; i < 4; i++) c.quadraticCurveTo(x + r - (i + 0.5) * r / 2, y + r * 0.3, x + r - (i + 1) * r / 2, y); c.closePath(); };
  ikFlat(c, P.a, dome);
  pkShade(c, dome, (c) => { c.fillStyle = 'rgba(42,22,80,.2)'; c.beginPath(); c.ellipse(x + r * 0.62, y - r * 0.2, r * 0.6, r * 1.1, 0.2, 0, TAU); c.fill();
    c.globalAlpha = 0.6; c.fillStyle = P.b; c.beginPath(); c.ellipse(x - r * 0.06, y - r * 0.16, r * 0.56, r * 0.5, 0, Math.PI, TAU); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = Math.max(0.7, r * 0.05); c.beginPath(); for (const d of [-0.5, 0, 0.5]) { c.moveTo(x + d * r, y + r * 0.1); c.quadraticCurveTo(x + d * r * 1.1, y - r * 0.6, x + d * r * 0.3, y - r * 1.02); } c.stroke(); });
  ikFlat(c, 'rgba(255,255,255,.7)', (c) => c.ellipse(x - r * 0.46, y - r * 0.68, r * 0.22, r * 0.11, -0.7, 0, TAU)); ikInk(c, null, dome, lw);
}
function pkDrift(c, x, y, h, w, P, lw, big) {
  const small = h < 20, r = w * (big ? 0.35 : small ? 0.4 : 0.38), sh = h * (small ? 0.44 : 0.3), pts = fkPts(x, y, sh, w * 0.14, w * 0.03, 8), top = pts[pts.length - 1], cx = top[0] + w * 0.01, cy = y - h + r;
  if (!small) { pkThread(c, pkCurl(x - w * 0.04, y, sh * 0.7, -w * 0.2, w * 0.06, -1), P.s, Math.max(1.2, w * 0.04), lw * 0.8); pkThread(c, pkCurl(x + w * 0.04, y, sh * 0.48, w * 0.17, w * 0.05, 1), P.s, Math.max(1.1, w * 0.035), lw * 0.8); }
  pkStem(c, pts, Math.max(1.5, w * 0.07), P.s, lw);
  if (!small) { ikInk(c, P.s, (c) => { c.moveTo(top[0] - w * 0.1, top[1] - w * 0.05); c.quadraticCurveTo(top[0], top[1] + w * 0.12, top[0] + w * 0.1, top[1] - w * 0.05); c.quadraticCurveTo(top[0], top[1] + w * 0.01, top[0] - w * 0.1, top[1] - w * 0.05); }, lw * 0.8);
    ikGlow(c, cx, cy - r * 0.3, r * 2.2, pkRgb(P.a), 0.3); }
  pkJelly(c, cx, cy, r, P, lw, small ? 3 : big ? 7 : 5);
  if (big) { pkJelly(c, x - w * 0.44, y - h * 0.44, r * 0.3, P, lw * 0.75, 3); pkJelly(c, x + w * 0.45, y - h * 0.6, r * 0.24, P, lw * 0.7, 3); }
}
// ---- Ringpod
function pkRing(c, x, y, h, w, P, lw, big) {
  const small = h < 20, r = w * (big ? 0.2 : small ? 0.25 : 0.23), sh = h - r * (small ? 1.9 : 2.5), pts = fkPts(x, y, sh, w * 0.2, w * 0.02, 10), top = pts[pts.length - 1];
  if (!small) { ikLeaf(c, pts[3][0], pts[3][1], -1.15, w * 0.24, P.b, lw * 0.7); ikLeaf(c, pts[6][0], pts[6][1], 1.1, w * 0.2, P.a, lw * 0.7); }
  pkStem(c, pts, Math.max(1.5, w * 0.07), P.s, lw);
  if (!small) for (const s of [-1, 1]) pkThread(c, [[top[0], top[1] + 1], [top[0] + s * r * 0.62, top[1] - r * 0.06], [top[0] + s * r * 1.02, top[1] - r * 0.56], [top[0] + s * r * 0.92, top[1] - r * 1.04]], P.s, Math.max(1.2, w * 0.045), lw * 0.9);
  const cx = top[0], cy = top[1] - r * (small ? 0.9 : 1.5), tilt = -0.32, rw = Math.max(1, r * 0.16), ball = (c) => c.arc(cx, cy, r, 0, TAU);
  const half = (a0, a1) => { c.beginPath(); c.ellipse(cx, cy, r * 1.75, r * 0.5, tilt, a0, a1); c.lineCap = 'round'; c.strokeStyle = IK_INK; c.lineWidth = rw + lw * 1.5; c.stroke(); c.strokeStyle = P.b; c.lineWidth = rw; c.stroke(); };
  ikGlow(c, cx, cy, r * 2.2, pkRgb(P.a), 0.36); half(Math.PI, TAU);
  ikFlat(c, P.a, ball); pkShade(c, ball, (c) => { c.fillStyle = 'rgba(60,40,150,.26)'; c.beginPath(); c.arc(cx + r * 0.5, cy + r * 0.5, r, 0, TAU); c.fill(); c.strokeStyle = P.b; c.globalAlpha = 0.7; c.lineWidth = r * 0.16; c.beginPath(); c.ellipse(cx, cy - r * 1.0, r * 1.5, r * 0.62, tilt, 0.2, Math.PI - 0.2); c.stroke(); c.beginPath(); c.ellipse(cx, cy - r * 0.1, r * 1.5, r * 0.62, tilt, 0.2, Math.PI - 0.2); c.stroke(); c.globalAlpha = 1; });
  ikFlat(c, 'rgba(255,255,255,.8)', (c) => c.ellipse(cx - r * 0.42, cy - r * 0.48, r * 0.22, r * 0.12, -0.7, 0, TAU)); ikInk(c, null, ball, lw); half(0, Math.PI);
  if (big) { ikMoon(c, cx - r * 2.2, cy - r * 0.86, r * 0.34, '#fff6d8', lw * 0.7); ikInk(c, P.b, (c) => c.arc(cx + r * 2.25, cy + r * 0.5, r * 0.17, 0, TAU), lw * 0.7); }
}
// ---- Spinecoil
function pkCoil(c, x, y, h, w, P, lw, big) {
  const small = h < 20, th = Math.max(1.6, w * 0.085), spine = (px, py, s, len) => { ikInk(c, P.a, (c) => { c.moveTo(px, py + th * 0.5); c.lineTo(px + s * len, py - len * 0.42); c.lineTo(px, py - th * 0.5); c.closePath(); }, lw * 0.75); ikFlat(c, P.b, (c) => { c.moveTo(px + s * len * 0.1, py - th * 0.2); c.lineTo(px + s * len * 0.72, py - len * 0.34); c.lineTo(px + s * len * 0.1, py - th * 0.42); c.closePath(); }); };
  if (small) { const pts = fkPts(x, y, h * 0.72, w * 0.34, w * 0.04, 8), e = pts[pts.length - 1]; spine(pts[4][0], pts[4][1], -1, w * 0.26); ikLimb(c, P.s, pts, th); pkShard(c, e[0], e[1] + h * 0.04, h * 0.19, P, lw * 0.8, 0.15); return; }
  const turns = big ? 3.5 : 2.5, N = Math.round(turns * 16), pts = [], zs = [], hh = h * 0.82;
  for (let i = 0; i <= N; i++) { const u = i / N, R = w * (0.3 - 0.18 * u), a = u * turns * TAU; pts.push([x + Math.sin(a) * R, y - hh * u + (Math.cos(a) - 1) * R * 0.2]); zs.push(Math.cos(a)); }
  const runs = (front) => { let run = []; for (let i = 0; i <= N; i++) { if ((zs[i] >= 0) === front) run.push(pts[i]); else if (run.length) { run.push(pts[i]); if (run.length > 1) ikLimb(c, front ? P.s : '#5a2a9a', run, th * (front ? 1 : 0.86)); run = []; } } if (run.length > 1) ikLimb(c, front ? P.s : '#5a2a9a', run, th * (front ? 1 : 0.86)); };
  runs(false);
  for (let k = 0; k < turns * 2; k++) { const u = (0.25 + k * 0.5) / turns; if (u > 0.94) break; const i = Math.round(u * N), s = Math.sin(u * turns * TAU) > 0 ? 1 : -1; spine(pts[i][0] + s * th * 0.3, pts[i][1], s, w * (0.2 - 0.09 * u)); }
  runs(true);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = th * 0.24; c.beginPath(); for (let i = 0; i <= N; i++) if (zs[i] > 0.35) { c.moveTo(pts[i][0] - th * 0.1, pts[i][1] - th * 0.24); c.lineTo(pts[Math.min(N, i + 1)][0] - th * 0.1, pts[Math.min(N, i + 1)][1] - th * 0.24); } c.stroke();
  const e = pts[N]; ikGlow(c, e[0], e[1] - h * 0.08, h * 0.16, pkRgb(P.a), 0.45); pkShard(c, e[0], e[1] + h * 0.02, h * (big ? 0.1 : 0.115), P, lw, 0.1);
  if (big) { pkShard(c, x - w * 0.42, y - h * 0.7, h * 0.04, P, lw * 0.7, -0.4); pkShard(c, x + w * 0.4, y - h * 0.84, h * 0.034, P, lw * 0.7, 0.5); }
}
// ---- Puffpod
function pkBalloon(c, x, y, r, P, lw) {   // (x, y) is the knot at the bottom
  const body = (c) => { c.moveTo(x, y - r * 0.05); c.bezierCurveTo(x - r * 1.3, y - r * 0.75, x - r * 1.08, y - r * 2.35, x, y - r * 2.35); c.bezierCurveTo(x + r * 1.08, y - r * 2.35, x + r * 1.3, y - r * 0.75, x, y - r * 0.05); };
  ikFlat(c, P.a, body);
  pkShade(c, body, (c) => { c.fillStyle = 'rgba(42,60,20,.2)'; c.beginPath(); c.ellipse(x + r * 0.75, y - r * 1.1, r * 0.6, r * 1.3, 0, 0, TAU); c.fill(); c.strokeStyle = P.b; c.globalAlpha = 0.75; c.lineWidth = Math.max(0.8, r * 0.13); c.beginPath(); for (const d of [-1, 1]) { c.moveTo(x, y - r * 2.35); c.bezierCurveTo(x + d * r * 0.62, y - r * 2.0, x + d * r * 0.56, y - r * 0.8, x, y - r * 0.05); } c.stroke(); c.globalAlpha = 1; });
  ikFlat(c, 'rgba(255,255,255,.75)', (c) => c.ellipse(x - r * 0.5, y - r * 1.72, r * 0.2, r * 0.12, -0.8, 0, TAU)); ikInk(c, null, body, lw);
  ikInk(c, P.s, (c) => { c.moveTo(x, y - r * 0.1); c.lineTo(x + r * 0.24, y + r * 0.22); c.lineTo(x - r * 0.24, y + r * 0.22); c.closePath(); }, lw * 0.7);
}
function pkPod(c, x, y, h, w, P, lw, big) {
  const small = h < 20, B = big ? [[-0.15, 0.44, 0.1], [0.4, 0.42, 0.09], [-0.36, 0.66, 0.15], [0.33, 0.74, 0.14], [0, 1, 0.2]] : small ? [[0, 1, 0.3]] : [[-0.27, 0.64, 0.17], [0.28, 0.55, 0.14], [0.02, 1, 0.22]], ay = y - h * (small ? 0.06 : 0.1);
  if (!small) { for (const [dx, hh, s] of [[-0.05, 0.17, -1], [0.05, 0.13, 1]]) pkThread(c, pkCurl(x + dx * w, y, h * hh, s * w * 0.15, w * 0.05, s), P.s, Math.max(1.3, w * 0.045), lw * 0.9); ikInk(c, P.s, (c) => c.ellipse(x, ay + h * 0.02, w * 0.06, h * 0.035, 0, 0, TAU), lw * 0.7); }
  else ikInk(c, P.s, (c) => c.ellipse(x, y - h * 0.03, w * 0.14, h * 0.06, 0, 0, TAU), lw * 0.7);
  const K = B.map(([dx, tf, rf]) => { const r = w * rf; return [x + dx * w, y - h * tf + r * 2.35, r]; });
  for (const [kx, ky] of K) { c.beginPath(); c.moveTo(x, ay); c.quadraticCurveTo(x + (kx - x) * 0.2, (ay + ky) / 2, kx, ky); c.strokeStyle = IK_INK; c.lineWidth = Math.max(0.8, lw * 0.6); c.stroke(); }
  for (const [kx, ky, r] of K) pkBalloon(c, kx, ky, r, P, lw * (r < w * 0.12 ? 0.8 : 1));
  if (!small) for (const [dx, dy, k] of big ? [[-0.5, 0.86, 1], [0.46, 0.96, 0.8], [-0.24, 0.98, 0.7], [0.5, 0.6, 0.7]] : [[-0.4, 0.9, 1], [0.4, 0.8, 0.8]]) ikInk(c, P.b, (c) => c.arc(x + dx * w, y - h * dy, Math.max(0.9, w * 0.022 * k), 0, TAU), lw * 0.55);
}
// ---- Stiltroot
function pkStilt(c, x, y, h, w, P, lw, big) {
  const small = h < 20, bw = w * (small ? 0.28 : big ? 0.21 : 0.23), bh = bw * 1.22, by = y - h * (small ? 0.52 : 0.55), th = Math.max(1.4, w * 0.055);
  const L = big ? [[-0.46, 1], [-0.17, 0.8], [0.2, 0.8], [0.45, 1]] : small ? [[-0.36, 1], [0.36, 1]] : [[-0.42, 1], [0.03, 0.8], [0.42, 1]];
  if (!small) ikGlow(c, x, by + bh * 1.2, bw * 2, pkRgb(P.b), 0.34);
  for (const [dx, k] of L) { const sx = x + dx * bw * 1.5, sy = by + bh * 0.5, fx = x + dx * w, kx = x + dx * w * 1.22, ky = by + bh * (0.9 - 0.5 * k), pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t; pts.push([u * u * sx + 2 * u * t * kx + t * t * fx, u * u * sy + 2 * u * t * ky + t * t * y]); } ikLimb(c, k < 1 ? '#2aa878' : P.s, pts, th * (k < 1 ? 0.86 : 1)); ikInk(c, P.s, (c) => c.ellipse(fx, y - th * 0.2, th * 1.1, th * 0.55, 0, 0, TAU), lw * 0.7); }
  const fn = big ? 5 : 3, fl = (y - h) - (by - bh), ft = by - bh * 0.82; c.globalAlpha = 0.9; for (let i = 0; i < fn; i++) { const a = -0.9 + i * 1.8 / (fn - 1); ikLeaf(c, x + a * bw * 0.3, ft, a, -fl * (1.12 - Math.abs(a) * 0.3), i % 2 ? P.s : P.b, lw * 0.75); } c.globalAlpha = 1;
  const body = (c) => c.ellipse(x, by, bw, bh, 0, 0, TAU); ikFlat(c, P.a, body);
  pkShade(c, body, (c) => { c.fillStyle = 'rgba(42,22,80,.24)'; c.beginPath(); c.ellipse(x + bw * 0.62, by + bh * 0.2, bw * 0.7, bh * 1.1, 0, 0, TAU); c.fill(); c.strokeStyle = P.b; c.globalAlpha = 0.7; c.lineWidth = Math.max(0.8, bh * 0.12); for (const d of [-0.36, 0.08, 0.5]) { c.beginPath(); c.ellipse(x, by + d * bh - bh * 0.5, bw * 1.3, bh * 0.6, 0, 0.3, Math.PI - 0.3); c.stroke(); } c.globalAlpha = 1; });
  ikFlat(c, 'rgba(255,255,255,.7)', (c) => c.ellipse(x - bw * 0.42, by - bh * 0.5, bw * 0.2, bh * 0.1, -0.7, 0, TAU)); ikInk(c, null, body, lw);
  if (!small) { const dy = by + bh, dr = bw * (big ? 0.26 : 0.3); c.beginPath(); c.moveTo(x, dy); c.lineTo(x, dy + dr * 1.3); c.strokeStyle = IK_INK; c.lineWidth = Math.max(0.8, lw * 0.6); c.stroke(); ikGlow(c, x, dy + dr * 2, dr * 3, '255,240,200', 0.5); ikInk(c, '#fff6d0', (c) => { c.moveTo(x, dy + dr * 1.1); c.bezierCurveTo(x + dr * 1.3, dy + dr * 2.2, x + dr * 0.7, dy + dr * 3.1, x, dy + dr * 3.1); c.bezierCurveTo(x - dr * 0.7, dy + dr * 3.1, x - dr * 1.3, dy + dr * 2.2, x, dy + dr * 1.1); }, lw * 0.75); }
}
const PK_KIND = { bloom: pkDrift, glow: pkRing, thorn: pkCoil, spore: pkPod, root: pkStilt };
for (const e of ['bloom', 'glow', 'thorn', 'spore', 'root']) {
  const P = XENO_PAL[e], one = PK_KIND[e];
  PLANT_DRAW['x_' + e + '1'][2] = (c) => { one(c, -7, 0, 10, 11, P, 1.1, false); one(c, 5, 0, 17, 14, P, 1.2, false); one(c, -0.5, 2.5, 7, 9, P, 1, false); ikTuft(c, 12, 1, 2.6); };
  PLANT_DRAW['x_' + e + '2'][2] = (c) => { one(c, -20, 0, 14, 15, P, 1.3, false); one(c, 21, 2, 11, 12, P, 1.2, false); one(c, 1, 0, 54, 44, P, 1.7, false); ikTuft(c, -9, 3, 3.4); ikTuft(c, 27, 4, 3); if (e !== 'glow') ikBake(c, -18, -60, 78, 0.2); };
  PLANT_DRAW['x_' + e + '3'][2] = (c) => { one(c, -42, 0, 18, 20, P, 1.4, false); one(c, 42, 2, 14, 16, P, 1.3, false); one(c, -28, 5, 9, 11, P, 1.2, false); one(c, 0, 0, 104, 86, P, 2, true);
    if (e === 'root') ikMoth(c, 30, -84, 0.9, 0.4);
    ikTuft(c, -14, 4, 4); ikTuft(c, 48, 5, 3.6); ikTuft(c, -50, 3, 3.4); if (e !== 'glow') ikBake(c, -30, -108, 138, 0.18); };
}
