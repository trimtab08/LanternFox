// ---------- the Stonesong Deeps' forest in the ink style (Dec 10, 2026) ----------
// The fourth realm set. Life in the Deeps is rock that grows when it is sung to:
// Crystal Rose (bloom): a flower of cut gems on a basalt stalk; Songspire (glow): one tall crystal with rings of sound
// hanging round it; Shardburst (thorn): a spray of sharp shards out of a rock; Glittergeode (spore): a stone egg
// cracked open on a glowing hollow lined with crystals; Basalt Organ (root): stepped stone pipes with crystal caps.
// Same boxes and feet as the old set.
const SK_ROCK = '#62525a', SK_ROCKD = '#473a44', SK_ROCKL = '#7e6c70';
function skGem(c, x, y, h, w, P, tilt, lw) {   // a cut crystal standing on (x, y), pointing up before the tilt
  c.save(); c.translate(x, y); c.rotate(tilt || 0); const sh = h * 0.74, body = (c) => { c.moveTo(-w, 0); c.lineTo(-w, -sh); c.lineTo(0, -h); c.lineTo(w, -sh); c.lineTo(w, 0); c.closePath(); };
  ikFlat(c, P.a, body); ikFlat(c, P.c, (c) => { c.moveTo(w * 0.2, 0); c.lineTo(w * 0.2, -sh); c.lineTo(0, -h); c.lineTo(w, -sh); c.lineTo(w, 0); c.closePath(); });
  c.globalAlpha = 0.75; ikFlat(c, P.b, (c) => { c.moveTo(-w * 0.66, -sh * 0.16); c.lineTo(-w * 0.66, -sh * 0.9); c.lineTo(-w * 0.3, -sh * 1.02); c.lineTo(-w * 0.3, -sh * 0.28); c.closePath(); }); c.globalAlpha = 1;
  ikInk(c, null, body, lw); c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = lw * 0.55; c.beginPath(); c.moveTo(w * 0.2, 0); c.lineTo(w * 0.2, -sh); c.lineTo(0, -h); c.moveTo(w * 0.2, -sh); c.lineTo(w, -sh); c.stroke(); c.restore();
}
function skRock(c, x, y, rx, ry, lw) { const b = (c) => { c.moveTo(x - rx, y); c.lineTo(x - rx * 0.82, y - ry * 0.68); c.lineTo(x - rx * 0.3, y - ry); c.lineTo(x + rx * 0.36, y - ry * 0.86); c.lineTo(x + rx * 0.86, y - ry * 0.5); c.lineTo(x + rx, y); c.closePath(); }; ikFlat(c, SK_ROCK, b); ikFlat(c, SK_ROCKD, (c) => { c.moveTo(x + rx * 0.36, y - ry * 0.86); c.lineTo(x + rx * 0.86, y - ry * 0.5); c.lineTo(x + rx, y); c.lineTo(x + rx * 0.16, y); c.closePath(); }); ikFlat(c, SK_ROCKL, (c) => { c.moveTo(x - rx * 0.82, y - ry * 0.68); c.lineTo(x - rx * 0.3, y - ry); c.lineTo(x - rx * 0.1, y - ry * 0.7); c.lineTo(x - rx * 0.6, y - ry * 0.44); c.closePath(); }); ikInk(c, null, b, lw); }
function skCol(c, x, y, w, h, lw) {   // a six-sided basalt column
  const k = w * 0.36, body = (c) => { c.moveTo(x - w, y); c.lineTo(x - w, y - h); c.lineTo(x - w * 0.45, y - h - k); c.lineTo(x + w * 0.45, y - h - k); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.closePath(); };
  ikFlat(c, SK_ROCK, body); ikFlat(c, SK_ROCKL, (c) => { c.moveTo(x - w, y); c.lineTo(x - w, y - h); c.lineTo(x - w * 0.45, y - h + k); c.lineTo(x - w * 0.45, y); c.closePath(); }); ikFlat(c, SK_ROCKD, (c) => { c.moveTo(x + w * 0.45, y); c.lineTo(x + w * 0.45, y - h + k); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.closePath(); });
  ikFlat(c, '#8c7a7c', (c) => { c.moveTo(x - w, y - h); c.lineTo(x - w * 0.45, y - h - k); c.lineTo(x + w * 0.45, y - h - k); c.lineTo(x + w, y - h); c.lineTo(x + w * 0.45, y - h + k); c.lineTo(x - w * 0.45, y - h + k); c.closePath(); });
  ikInk(c, null, body, lw); c.strokeStyle = 'rgba(42,22,48,.55)'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(x - w, y - h); c.lineTo(x - w * 0.45, y - h + k); c.lineTo(x + w * 0.45, y - h + k); c.lineTo(x + w, y - h); c.moveTo(x - w * 0.45, y - h + k); c.lineTo(x - w * 0.45, y); c.moveTo(x + w * 0.45, y - h + k); c.lineTo(x + w * 0.45, y); c.stroke();
}
function skNote(c, x, y, s, col, lw) { c.strokeStyle = IK_INK; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + s * 0.8, y); c.lineTo(x + s * 0.8, y - s * 3); c.quadraticCurveTo(x + s * 2.3, y - s * 2.5, x + s * 2, y - s * 1.3); c.stroke(); ikInk(c, col, (c) => c.ellipse(x, y, s, s * 0.74, -0.4, 0, TAU), lw); }
// ---- Crystal Rose
function skRose(c, x, y, h, w, P, lw, big) {
  const small = h < 20, r = w * (big ? 0.31 : small ? 0.42 : 0.36), cx = x + w * 0.03, cy = y - h + r, sl = h - r;
  if (!small) skRock(c, x, y, w * 0.17, w * 0.1, lw * 0.8);
  ikLimb(c, SK_ROCK, [[x, y - 1], [x - w * 0.06, y - sl * 0.5], [cx, cy]], Math.max(1.6, w * 0.07));
  if (!small) { skGem(c, x - w * 0.05, y - sl * 0.4, w * 0.22, w * 0.05, P, -1.15, lw * 0.7); skGem(c, x - w * 0.02, y - sl * 0.62, w * 0.18, w * 0.045, P, 1.05, lw * 0.7); }
  ikGlow(c, cx, cy, r * 1.9, pkRgb(P.a), 0.3);
  const n = big ? 9 : small ? 5 : 7, A = []; for (let i = 0; i < n; i++) A.push((i + 0.5) / n * TAU); A.sort((p, q) => Math.cos(p) - Math.cos(q));
  for (const a of A) skGem(c, cx + Math.sin(a) * r * 0.14, cy - Math.cos(a) * r * 0.14, r * (0.84 + 0.1 * Math.cos(a)), r * (big ? 0.2 : 0.24), P, a, lw * (small ? 0.8 : 1));
  if (big) { const Q = { a: P.b, b: '#ffffff', c: P.a }; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.2; skGem(c, cx + Math.sin(a) * r * 0.1, cy - Math.cos(a) * r * 0.1, r * 0.5, r * 0.15, Q, a, lw * 0.8); } }
  ikInk(c, P.b, (c) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, px = cx + Math.cos(a) * r * 0.2, py = cy + Math.sin(a) * r * 0.2; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }, lw * 0.8); ikFlat(c, '#ffffff', (c) => c.arc(cx - r * 0.06, cy - r * 0.07, r * 0.06, 0, TAU));
}
// ---- Songspire
function skSpire(c, x, y, h, w, P, lw, big) {
  const small = h < 20, gw = w * (small ? 0.2 : big ? 0.12 : 0.14), rw = Math.max(1, w * 0.03);
  const R = small ? [[0.52, 0.42]] : big ? [[0.3, 0.46], [0.52, 0.36], [0.72, 0.26]] : [[0.36, 0.44], [0.62, 0.32]];
  const half = (a0, a1) => { for (const [hf, rf] of R) { c.beginPath(); c.ellipse(x, y - h * hf, w * rf, w * rf * 0.3, -0.12, a0, a1); c.lineCap = 'round'; c.strokeStyle = IK_INK; c.lineWidth = rw + lw * 1.5; c.stroke(); c.strokeStyle = P.b; c.lineWidth = rw; c.stroke(); } };
  ikGlow(c, x, y - h * 0.55, w * 0.62, pkRgb(P.a), 0.3);
  if (!small) { skRock(c, x, y, w * 0.3, w * 0.12, lw * 0.8); skGem(c, x - w * 0.19, y - w * 0.04, h * 0.3, gw * 0.62, P, -0.36, lw * 0.8); skGem(c, x + w * 0.2, y - w * 0.03, h * 0.23, gw * 0.56, P, 0.42, lw * 0.8); }
  half(Math.PI, TAU); skGem(c, x, y - (small ? 0 : w * 0.05), h * (small ? 1 : 0.95), gw, P, 0, lw); half(0, Math.PI);
  if (big) { skNote(c, x - w * 0.42, y - h * 0.84, w * 0.03, P.b, lw * 0.6); skNote(c, x + w * 0.3, y - h * 0.9, w * 0.024, P.b, lw * 0.55); skNote(c, x + w * 0.42, y - h * 0.16, w * 0.022, P.b, lw * 0.5); }
}
// ---- Shardburst
function skBurst(c, x, y, h, w, P, lw, big) {
  const small = h < 20, cy = y - h * (small ? 0.12 : 0.16), n = big ? 11 : small ? 3 : 7, sp = small ? 0.62 : 1.32, L = h - (y - cy), S = [];
  for (let i = 0; i < n; i++) { const a = -sp + i * 2 * sp / (n - 1), u = Math.abs(a) / sp; S.push([a, L * (i % 2 ? 0.7 : 1) * (1 - 0.3 * u)]); } S.sort((p, q) => Math.abs(q[0]) - Math.abs(p[0]));
  if (!small) ikGlow(c, x, cy - L * 0.4, L * 0.7, pkRgb(P.a), 0.26);
  for (const [a, len] of S) skGem(c, x + Math.sin(a) * w * 0.05, cy - Math.cos(a) * w * 0.02, len, w * (big ? 0.048 : small ? 0.1 : 0.062) * (0.75 + 0.25 * len / L), P, a, lw * (small ? 0.8 : 1));
  skRock(c, x, y, w * (small ? 0.3 : 0.3), h * (small ? 0.24 : 0.2), lw * (small ? 0.8 : 1));
  if (!small) { skGem(c, x - w * 0.26, y, h * 0.13, w * 0.035, P, -0.5, lw * 0.7); skGem(c, x + w * 0.27, y, h * 0.1, w * 0.03, P, 0.55, lw * 0.7); }
  if (big) for (const [dx, dy, r] of [[-0.44, 0.74, -0.6], [0.45, 0.66, 0.7], [-0.26, 0.98, -0.2], [0.3, 0.94, 0.3]]) pkShard(c, x + dx * w, y - h * dy, h * 0.03, P, lw * 0.6, r);
}
// ---- Glittergeode
function skGeode(c, x, y, h, w, P, lw, big) {
  const small = h < 20, rx = w * (big ? 0.37 : small ? 0.42 : 0.4), ry = h * 0.38, cy = y - ry * 0.96, ox = x - rx * 0.1, oy = cy - ry * 0.04;
  const egg = (c) => { c.moveTo(x - rx, cy + ry * 0.3); c.bezierCurveTo(x - rx * 1.02, cy - ry * 0.7, x - rx * 0.5, cy - ry * 1.04, x, cy - ry * 1.04); c.bezierCurveTo(x + rx * 0.5, cy - ry * 1.04, x + rx * 1.02, cy - ry * 0.7, x + rx, cy + ry * 0.3); c.bezierCurveTo(x + rx * 0.98, cy + ry * 0.86, x + rx * 0.5, cy + ry * 0.98, x, cy + ry * 0.98); c.bezierCurveTo(x - rx * 0.5, cy + ry * 0.98, x - rx * 0.98, cy + ry * 0.86, x - rx, cy + ry * 0.3); };
  const zig = (k, m) => (c) => { for (let i = 0; i < m; i++) { const a = i / m * TAU + 0.3, f = k * (i % 2 ? 0.8 : 1), px = ox + Math.cos(a) * rx * 0.64 * f, py = oy + Math.sin(a) * ry * 0.68 * f; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
  if (!small) ikGlow(c, ox, oy, rx * 1.9, pkRgb(P.a), 0.3);
  ikFlat(c, SK_ROCK, egg); pkShade(c, egg, (c) => { c.fillStyle = SK_ROCKD; c.beginPath(); c.ellipse(x + rx * 0.7, cy + ry * 0.3, rx * 0.7, ry * 1.2, 0.2, 0, TAU); c.fill(); c.fillStyle = SK_ROCKL; for (const [dx, dy, r] of [[-0.74, -0.3, 0.08], [-0.5, 0.74, 0.06], [0.2, -0.88, 0.07], [0.72, 0.5, 0.05]]) { c.beginPath(); c.arc(x + dx * rx, cy + dy * ry, r * rx, 0, TAU); c.fill(); } });
  ikInk(c, null, egg, lw);
  const m = small ? 8 : 12; ikInk(c, P.c, zig(1, m), lw * 0.9); ikFlat(c, P.a, zig(0.76, m)); ikFlat(c, P.b, zig(0.44, m)); ikGlow(c, ox, oy, rx * 0.6, '255,255,236', 0.7);
  if (!small) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.5; skGem(c, ox + Math.cos(a) * rx * 0.5, oy + Math.sin(a) * ry * 0.54, rx * (0.2 + (i % 2) * 0.07), rx * 0.06, { a: P.b, b: '#ffffff', c: P.a }, a - Math.PI / 2, lw * 0.6); }
  const gy = y - ry * 2.05; for (const [dx, dy, k] of big ? [[-0.5, 0.1, 0.17], [0.3, -0.28, 0.22], [0.9, 0.3, 0.13], [-0.94, 0.62, 0.12], [-0.1, -0.56, 0.12]] : small ? [[0.1, 0, 0.28]] : [[-0.42, 0.05, 0.2], [0.44, -0.2, 0.16], [0, -0.5, 0.13]]) fkStar(c, x + dx * rx, gy + dy * rx * 0.6 - rx * 0.24, rx * k, '#fff6c8', '255,226,138');
  if (big) { c.strokeStyle = 'rgba(42,22,48,.6)'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(x + rx * 0.5, cy - ry * 0.52); c.lineTo(x + rx * 0.66, cy - ry * 0.7); c.lineTo(x + rx * 0.62, cy - ry * 0.86); c.moveTo(x + rx * 0.46, cy + ry * 0.5); c.lineTo(x + rx * 0.66, cy + ry * 0.62); c.stroke();
    const sx = x + rx * 1.16, shard = (c) => { c.moveTo(sx - rx * 0.24, y); c.lineTo(sx - rx * 0.16, y - ry * 0.26); c.lineTo(sx + rx * 0.08, y - ry * 0.34); c.lineTo(sx + rx * 0.24, y - ry * 0.1); c.lineTo(sx + rx * 0.2, y); c.closePath(); }; ikFlat(c, SK_ROCK, shard); ikFlat(c, P.a, (c) => { c.moveTo(sx - rx * 0.16, y - ry * 0.26); c.lineTo(sx + rx * 0.08, y - ry * 0.34); c.lineTo(sx + rx * 0.02, y - ry * 0.12); c.lineTo(sx - rx * 0.12, y - ry * 0.1); c.closePath(); }); ikInk(c, null, shard, lw * 0.8); }
}
// ---- Basalt Organ
function skOrgan(c, x, y, h, w, P, lw, big) {
  const small = h < 20, C = big ? [[-0.4, 0.36, 0.085], [-0.22, 0.62, 0.1], [-0.02, 0.86, 0.11], [0.19, 0.7, 0.1], [0.36, 0.46, 0.085], [0.48, 0.24, 0.065]] : small ? [[-0.2, 0.5, 0.2], [0.2, 0.8, 0.2]] : [[-0.3, 0.46, 0.12], [-0.05, 0.82, 0.14], [0.2, 0.6, 0.12], [0.38, 0.3, 0.09]];
  if (!small) ikGlow(c, x, y - h * 0.5, w * 0.6, pkRgb(P.a), 0.2);
  for (const [dx, hf, wf] of C.slice().sort((p, q) => q[1] - p[1])) { const cx = x + dx * w, cw = w * wf, ch = h * hf - cw * 0.3;
    skGem(c, cx, y - ch + cw * 0.2, cw * 1.9, cw * 0.56, P, dx * 0.3, lw * (small ? 0.75 : 0.9)); skCol(c, cx, y, cw, ch, lw);
    if (!small) { const my = y - ch * 0.72; ikGlow(c, cx - cw * 0.1, my, cw * 1.5, pkRgb(P.a), 0.5); ikInk(c, P.a, (c) => { c.moveTo(cx - cw * 0.34, my - cw * 0.26); c.lineTo(cx + cw * 0.3, my - cw * 0.26); c.lineTo(cx + cw * 0.2, my + cw * 0.3); c.lineTo(cx - cw * 0.26, my + cw * 0.3); c.closePath(); }, lw * 0.7);   // the pipe's mouth
      c.strokeStyle = P.a; c.globalAlpha = 0.85; c.lineWidth = Math.max(0.9, cw * 0.13); c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - cw * 0.04, my + cw * 0.7); c.lineTo(cx - cw * 0.04, y - ch * 0.12); c.stroke(); c.globalAlpha = 1; } }
  if (big) { skNote(c, x - w * 0.36, y - h * 0.8, w * 0.03, P.b, lw * 0.6); skNote(c, x + w * 0.34, y - h * 0.9, w * 0.026, P.b, lw * 0.55); skNote(c, x + w * 0.5, y - h * 0.56, w * 0.02, P.b, lw * 0.5); ikTuft(c, x - w * 0.5, y, 3); }
}
const SK_KIND = { bloom: skRose, glow: skSpire, thorn: skBurst, spore: skGeode, root: skOrgan };
for (const e of ['bloom', 'glow', 'thorn', 'spore', 'root']) {
  const P = STONE_PAL[e], one = SK_KIND[e], peb = (c, x, y, r) => ikInk(c, SK_ROCK, (c) => c.ellipse(x, y, r, r * 0.6, 0, 0, TAU), 1);
  PLANT_DRAW['s_' + e + '1'][2] = (c) => { one(c, -7, 0, 10, 11, P, 1.1, false); one(c, 5, 0, 16, 14, P, 1.2, false); one(c, -0.5, 2.5, 7, 9, P, 1, false); peb(c, 12, 1, 1.8); };
  PLANT_DRAW['s_' + e + '2'][2] = (c) => { one(c, -21, 0, 14, 15, P, 1.3, false); one(c, 22, 2, 11, 12, P, 1.2, false); one(c, 1, 0, 52, 46, P, 1.7, false); peb(c, -10, 3, 2.4); peb(c, 28, 4, 2); if (e !== 'glow') ikBake(c, -18, -58, 76, 0.2); };
  PLANT_DRAW['s_' + e + '3'][2] = (c) => { one(c, -43, 0, 18, 20, P, 1.4, false); one(c, 44, 2, 14, 16, P, 1.3, false); one(c, -29, 5, 9, 11, P, 1.2, false); one(c, 0, 0, 104, 90, P, 2, true);
    peb(c, -15, 4, 3); peb(c, 50, 5, 2.6); peb(c, -52, 3, 2.4); if (e !== 'glow') ikBake(c, -30, -108, 140, 0.18); };
}
