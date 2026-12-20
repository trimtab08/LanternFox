// ---------- spell effects in the ink style, first set (Dec 10, 2026) ----------
// The kit from the visual study: a solid white core, one colour, and dark ink; shapes hard-edged; fast in, slow out;
// and our own twist, ink that turns to flowers. This file redraws the seven first weapons, their seven evolutions,
// and the three effects everything shares: the hit pop, the explosion, and gloom dying.
// Drawn straight onto the world canvas each frame, so the hot ones avoid closures.
const FXI = '#2a1630';
function fxStar4(x, y, r, rot) { ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = rot + j * TAU / 8, rr = j % 2 ? r * 0.36 : r; j ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
// ---- Ember Bolt: a teardrop ember with a white-hot core and a flickering tail
function fxBolt(q) {   // (Dec 11, third set) bigger, with a tail of shrinking embers and speed lines
  const r = Math.max(7, q.r * 1.3), tl = r * (2.1 + 0.5 * Math.sin(G.t * 40 + q.x * 0.3));
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.vy, q.vx));
  if (FX_BUDGET-- > 0) for (let i = 2; i >= 1; i--) { const d = r * (1.7 + i * 1.3), wob = Math.sin(G.t * 34 + i * 2.2 + q.x * 0.2) * r * 0.32, pr = r * (0.6 - i * 0.13); circ(ctx, -d, wob, pr + 1.3); ctx.fillStyle = FXI; ctx.fill(); circ(ctx, -d, wob, pr); ctx.fillStyle = i === 1 ? '#ffb040' : '#ff7a2a'; ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 1.05); ctx.lineTo(-r * 3.2, -r * 1.05); ctx.moveTo(-r * 1.2, r * 1.05); ctx.lineTo(-r * 4, r * 1.05); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 1.1, 0); ctx.quadraticCurveTo(r * 0.5, -r * 0.95, -r * 0.5, -r * 0.52); ctx.lineTo(-tl, 0); ctx.lineTo(-r * 0.5, r * 0.52); ctx.quadraticCurveTo(r * 0.5, r * 0.95, r * 1.1, 0); ctx.closePath();
  ctx.fillStyle = '#ff8a2a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(r * 0.2, 0, r * 0.62, r * 0.4, 0, 0, TAU); ctx.fillStyle = '#fff3c4'; ctx.fill();
  ctx.restore();
}
// ---- Phoenix Volley: a bird of flame, wings beating
function fxPhxPath(r, wy, fy) { ctx.beginPath(); ctx.moveTo(r * 1.3, 0); ctx.quadraticCurveTo(r * 0.5, -r * 0.5, r * 0.1, -wy); ctx.quadraticCurveTo(-r * 0.2, -r * 0.6, -r * 0.95, -fy); ctx.lineTo(-r * 0.5, -r * 0.26); ctx.lineTo(-r * 2, -r * 0.34); ctx.lineTo(-r * 1.15, 0); ctx.lineTo(-r * 2, r * 0.34); ctx.lineTo(-r * 0.5, r * 0.26); ctx.lineTo(-r * 0.95, fy); ctx.quadraticCurveTo(-r * 0.2, r * 0.6, r * 0.1, wy); ctx.quadraticCurveTo(r * 0.5, r * 0.5, r * 1.3, 0); ctx.closePath(); }
function fxPhoenix(q) {   // (Dec 11, third set) two fading copies behind it and embers shed from the wingtips
  const r = q.r * 1.12, fl = Math.sin(G.t * 26 + q.x * 0.1), wy = r * (1.3 + fl * 0.28), fy = r * (0.78 + fl * 0.16);
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang !== undefined ? q.ang : Math.atan2(q.vy, q.vx));
  const rich = (FX_BUDGET -= 2) > 0;
  if (rich) { ctx.globalAlpha = 0.26; ctx.translate(-r * 2.6, 0); fxPhxPath(r * 0.8, wy * 0.74, fy * 0.8); ctx.fillStyle = '#ff5a1a'; ctx.fill();
  ctx.globalAlpha = 0.5; ctx.translate(r * 1.3, 0); fxPhxPath(r * 0.9, wy * 0.88, fy * 0.9); ctx.fillStyle = '#ff8a2a'; ctx.fill();
  ctx.globalAlpha = 1; ctx.translate(r * 1.3, 0); }
  for (let i = 0; rich && i < 4; i++) { const ph = (G.t * 3 + i * 0.25 + q.x * 0.013) % 1, pr = r * 0.2 * (1 - ph), x = -r * (0.6 + ph * 3.2), y = (i % 2 ? 1 : -1) * r * (1.15 - ph * 0.4) + Math.sin(G.t * 20 + i) * 2; if (pr < 0.8) continue; circ(ctx, x, y, pr + 1.2); ctx.fillStyle = FXI; ctx.fill(); circ(ctx, x, y, pr); ctx.fillStyle = i % 2 ? '#ffc24a' : '#ff7426'; ctx.fill(); }
  fxPhxPath(r, wy, fy);
  ctx.fillStyle = '#ff7426'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.9; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r, 0); ctx.quadraticCurveTo(r * 0.3, -r * 0.46, -r * 0.8, 0); ctx.quadraticCurveTo(r * 0.3, r * 0.46, r, 0); ctx.fillStyle = '#ffc24a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(r * 0.3, 0, r * 0.36, r * 0.22, 0, 0, TAU); ctx.fillStyle = '#fff6d6'; ctx.fill();
  ctx.restore();
}
// ---- Firefly Ring and Firefly Galaxy: little lit bodies with a streak behind, instead of bare glows
function drawOrbits() {
  const p = G.player; if (!p) return;
  for (const w of G.inv.w) {
    if (!w.pts || !w.pts.length || !(w.vis > 0.02)) continue;
    const gal = w.id === 'galaxy', v = w.vis, om = (0.35 + 0.65 * eBack(v)) / (0.35 + 0.65 * v);   // drawn a little past their real ring as they appear, then settling (the hits are unchanged)
    ctx.lineCap = 'round';
    for (let i = 0; i < w.pts.length; i += 2) {
      const x = p.x + (w.pts[i] - p.x) * om, y = p.y + (w.pts[i + 1] - p.y) * om, inner = gal && (i / 2) % 2 === 1, a = Math.atan2(y - p.y, x - p.x), R = Math.hypot(x - p.x, y - p.y), dir = inner ? -1 : 1, s = (inner ? 0.8 : 1) * (0.5 + 0.5 * v);
      ctx.strokeStyle = gal ? `rgba(159,255,240,${(0.3 * v).toFixed(3)})` : `rgba(217,255,107,${(0.3 * v).toFixed(3)})`; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); if (dir > 0) ctx.arc(p.x, p.y, R, a - 1.05, a - 0.08); else ctx.arc(p.x, p.y, R, a + 0.08, a + 1.05); ctx.stroke();
      ctx.beginPath(); if (dir > 0) ctx.arc(p.x, p.y, R, a - 0.42, a - 0.1); else ctx.arc(p.x, p.y, R, a + 0.1, a + 0.42);
      ctx.strokeStyle = gal ? `rgba(159,255,240,${(0.8 * v).toFixed(3)})` : `rgba(230,255,130,${(0.8 * v).toFixed(3)})`; ctx.lineWidth = 3.6 * s; ctx.stroke();
      if (gal) { fxStar4(x, y, 7.4 * s, G.t * 3 + i); ctx.fillStyle = '#9ffff0'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = '#ffffff'; circ(ctx, x, y, 2 * s); ctx.fill(); continue; }
      const tx = -Math.sin(a) * dir, ty = Math.cos(a) * dir, fl = Math.sin(G.t * 50 + i) * 0.5;   // tx, ty: the way it is flying
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ell(ctx, x - tx * 1.5 + ty * 3.4, y - ty * 1.5 - tx * 3.4, 3 * s, (1.4 + fl) * s, a); ctx.fill(); ell(ctx, x - tx * 1.5 - ty * 3.4, y - ty * 1.5 + tx * 3.4, 3 * s, (1.4 - fl) * s, a); ctx.fill();
      ctx.fillStyle = FXI; circ(ctx, x + tx * 3.6 * s, y + ty * 3.6 * s, 2.5 * s); ctx.fill();
      circ(ctx, x - tx * 0.6, y - ty * 0.6, 4.3 * s); ctx.fillStyle = '#f2ff9a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; circ(ctx, x - tx * 1.4, y - ty * 1.4, 1.8 * s); ctx.fill();
    }
  }
}
// ---- Lantern Glow and Sunflare: a flat warm wash, a stitched rim that turns, and a ring that runs out on each tick
function fxAura(p, w) {
  const evo = w.id === 'sunflare', r = w.rad, pu = w.pulse || 0;
  ctx.fillStyle = evo ? 'rgba(255,206,96,.13)' : 'rgba(255,184,90,.09)'; circ(ctx, p.x, p.y, r); ctx.fill();
  ctx.setLineDash([10, 7]); ctx.lineDashOffset = -G.t * 14; ctx.lineCap = 'butt';
  circ(ctx, p.x, p.y, r); ctx.strokeStyle = 'rgba(42,22,48,.34)'; ctx.lineWidth = 3.6; ctx.stroke(); ctx.strokeStyle = `rgba(255,226,150,${(0.5 + pu * 0.4).toFixed(3)})`; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.setLineDash([]);
  const n = evo ? 12 : 8, sp = G.t * (evo ? 0.6 : 0.3);
  if (evo) {   // sun rays: flat wedges round the rim
    for (let i = 0; i < n; i++) { const a = sp + i * TAU / n, r0 = r * 1.0, r1 = r * (1.13 + pu * 0.14), hw = 0.075; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a - hw) * r0, p.y + Math.sin(a - hw) * r0); ctx.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); ctx.lineTo(p.x + Math.cos(a + hw) * r0, p.y + Math.sin(a + hw) * r0); ctx.closePath(); ctx.fillStyle = 'rgba(255,214,107,.6)'; ctx.fill(); ctx.strokeStyle = 'rgba(42,22,48,.4)'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke(); }
  } else {     // lantern light: short ticks just outside the rim
    ctx.strokeStyle = 'rgba(255,220,150,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = sp + i * TAU / n; ctx.moveTo(p.x + Math.cos(a) * r * 1.035, p.y + Math.sin(a) * r * 1.035); ctx.lineTo(p.x + Math.cos(a) * r * 1.085, p.y + Math.sin(a) * r * 1.085); }
    ctx.stroke();
  }
}
// ---- Moon Claw: a thick white crescent, there at full size at once, that thins from the tail
function fxClaw(f, a) {   // (Dec 11, third set) one dark frame, then three white claws that thin from the tail, with sparks off the leading tip
  const R = f.range, h = f.arc / 2, k = 1 - a, a0 = -h + Math.pow(k, 1.7) * f.arc * 0.86, a1 = h + k * 0.3, n = 12, th = Math.pow((a1 - a0) / (f.arc + 0.3), 1.3);   // th: the claws thin as the arc shortens, so they stay crescents to the end
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.globalAlpha = Math.min(1, a * 2.6); ctx.lineJoin = 'round';
  const band = (R, t1, b0, b1) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const an = b0 + (b1 - b0) * i / n; i ? ctx.lineTo(Math.cos(an) * R, Math.sin(an) * R) : ctx.moveTo(Math.cos(an) * R, Math.sin(an) * R); } for (let i = n; i >= 0; i--) { const t = i / n, an = b0 + (b1 - b0) * t, rr = R * (1 - t1 * Math.pow(Math.sin(Math.PI * t), 0.8)); ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); };
  if (k < 0.12) { band(R * 1.05, 0.42, -h - 0.05, h + 0.1); ctx.fillStyle = FXI; ctx.fill(); }
  else {
    band(R, 0.36 * th, a0, a1); ctx.fillStyle = '#a9c8ff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2.2; ctx.stroke();
    band(R, 0.2 * th, a0, a1); ctx.fillStyle = '#ffffff'; ctx.fill();
    if (a1 - 0.2 > a0 + 0.12) { band(R * 0.72, 0.17 * th, a0 + 0.12, a1 - 0.2); ctx.fillStyle = '#eef4ff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.6; ctx.stroke(); }
    if (a1 - 0.36 > a0 + 0.22) { band(R * 0.5, 0.16 * th, a0 + 0.22, a1 - 0.36); ctx.fillStyle = '#eef4ff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.5; ctx.stroke(); }
    for (let i = 0; i < 3; i++) { fxWedge(0, 0, a1 + 0.05 + i * 0.1, R * (0.94 + k * 0.3 - i * 0.1), R * (1.08 + k * 0.42 - i * 0.1), 2.2 * a + 0.4); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.2; ctx.stroke(); }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
// ---- Crescent Reaper (and the Moonfang wave): a crescent moon with a pale ghost behind it
function fxCrescent(q) {   // (Dec 11, third set) two ghosts behind it and stars shed in its wake
  const r = q.r, moon = (dx) => { ctx.beginPath(); ctx.arc(dx, 0, r, -1.35, 1.35); ctx.arc(dx - r * 0.5, 0, r * 0.86, 1.15, -1.15, true); ctx.closePath(); };
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang !== undefined ? q.ang : Math.atan2(q.vy, q.vx));
  moon(-r * 0.7); ctx.fillStyle = 'rgba(156,198,255,.3)'; ctx.fill();
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 2; i++) { const tw = 0.5 + 0.5 * Math.sin(G.t * 16 + i * 3 + q.x * 0.05); fxStar4(-r * (1.5 + i * 0.7), (i ? 1 : -1) * r * 0.55, 2 + 3 * tw, 0.3); ctx.fill(); }
  moon(0); ctx.fillStyle = '#f4f8ff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.9; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.84, -1.1, 1.1); ctx.arc(-r * 0.38, 0, r * 0.8, 0.98, -0.98, true); ctx.closePath(); ctx.fillStyle = '#b4d0ff'; ctx.fill();
  ctx.restore();
}
// ---- Seed Bomb and Bloom Barrage: the seed, and a dashed ring where it will land
function fxSeed(q) {
  const f = Math.min(1, q.t / q.T);
  ctx.fillStyle = `rgba(255,150,90,${(0.06 + 0.1 * f).toFixed(3)})`; circ(ctx, q.tx, q.ty, q.rad); ctx.fill();
  ctx.setLineDash([7, 6]); ctx.lineDashOffset = G.t * 20; ctx.strokeStyle = 'rgba(42,22,48,.5)'; ctx.lineWidth = 2.2; ctx.lineCap = 'butt'; circ(ctx, q.tx, q.ty, q.rad); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(255,222,140,${(0.4 + 0.5 * f).toFixed(3)})`; ctx.lineWidth = 1.6; circ(ctx, q.tx, q.ty, q.rad * f); ctx.stroke();
  ctx.fillStyle = 'rgba(20,10,30,.28)'; ell(ctx, q.x, q.y, 5.5, 2.2); ctx.fill();
  ctx.save(); ctx.translate(q.x, q.y - q.z); ctx.rotate(q.t * 8);
  ctx.beginPath(); ctx.moveTo(1.6, -4.6); ctx.quadraticCurveTo(7, -9, 8.6, -4); ctx.quadraticCurveTo(5, -2.6, 1.6, -4.6); ctx.fillStyle = '#7fd46e'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
  ell(ctx, 0, 0, 4.6, 5.8); ctx.fillStyle = '#9a6a3a'; ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); ell(ctx, -1.4, -1.4, 1.5, 2.6, 0.3); ctx.fillStyle = '#c89a62'; ctx.fill();
  ctx.restore();
}
// ---- Storm Bell and Storm Choir: the same bolt the glow layer draws, with ink under it, a bell at the top and a star where it lands
function fxBoltPath(f) {
  const R = mkRng(f.seed | 0), st = f.k === 'strike', x0 = st ? f.x + (R() - 0.5) * 30 : f.x, y0 = st ? f.y - 230 : f.y, x1 = st ? f.x : f.x2, y1 = st ? f.y : f.y2, n = st ? 7 : 5;
  ctx.beginPath(); ctx.moveTo(x0, y0); for (let i = 1; i < n; i++) { const u = i / n; ctx.lineTo(lerp(x0, x1, u) + (R() - 0.5) * 22, lerp(y0, y1, u) + (R() - 0.5) * 14); } ctx.lineTo(x1, y1);
  return [x0, y0, x1, y1];
}
function fxStrike(f, a) {
  const [x0, y0, x1, y1] = fxBoltPath(f);
  ctx.strokeStyle = hexA(FXI, Math.min(1, a * 1.6)); ctx.lineWidth = 9.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = hexA('#7fe8ff', a); ctx.lineWidth = 5; ctx.stroke();
  const r = 13 * (0.7 + 0.5 * (1 - a)); ctx.globalAlpha = Math.min(1, a * 2); fxStar4(x1, y1, r + 2.4, 0.2); ctx.fillStyle = FXI; ctx.fill(); fxStar4(x1, y1, r, 0.2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1;
  if (f.k !== 'strike') return;
  ctx.save(); ctx.translate(x0, y0 - 6); ctx.rotate(Math.sin(G.t * 40 + f.seed) * 0.4 * a); ctx.globalAlpha = Math.min(1, a * 3);
  ctx.beginPath(); ctx.moveTo(-7, 6); ctx.quadraticCurveTo(-7, -7, 0, -8); ctx.quadraticCurveTo(7, -7, 7, 6); ctx.lineTo(9.5, 8.5); ctx.lineTo(-9.5, 8.5); ctx.closePath(); ctx.fillStyle = '#ffd66b'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();
  circ(ctx, 0, 10.5, 2.3); ctx.fillStyle = '#fff3c4'; ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ell(ctx, -3, -2, 1.5, 3.4, 0.2); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
}
// ---- Gale Leaf: a two-tone leaf with an ink edge and a curl of wind round it
function fxLeafPath(r) { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * 0.1, -r * 0.74, r, 0); ctx.quadraticCurveTo(-r * 0.1, r * 0.74, -r, 0); ctx.closePath(); }
function fxLeaf(q) {   // (Dec 11, third set) fading copies and wind lines behind it, so you can read which way it is cutting
  const r = q.r, pl = G.player, dir = q.back ? Math.atan2(pl.y - q.y, pl.x - q.x) : q.ang, ux = Math.cos(dir), uy = Math.sin(dir);
  if (FX_BUDGET-- > 0) for (let g = 2; g >= 1; g--) { ctx.save(); ctx.globalAlpha = 0.17 * (3 - g); ctx.translate(q.x - ux * r * 1.25 * g, q.y - uy * r * 1.25 * g); ctx.rotate(q.rot - g * 0.9); fxLeafPath(r * (1 - g * 0.1)); ctx.fillStyle = '#86dc74'; ctx.fill(); ctx.restore(); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath();
  for (let sd = -1; sd <= 1; sd += 2) { const ox = -uy * r * 0.85 * sd, oy = ux * r * 0.85 * sd; ctx.moveTo(q.x + ox - ux * r * 1.1, q.y + oy - uy * r * 1.1); ctx.lineTo(q.x + ox - ux * r * (2.6 + sd * 0.5), q.y + oy - uy * r * (2.6 + sd * 0.5)); }
  ctx.stroke();
  ctx.beginPath(); ctx.arc(q.x, q.y, r * 1.3, q.rot, q.rot + 1.7); ctx.stroke(); ctx.beginPath(); ctx.arc(q.x, q.y, r * 1.05, q.rot + 3.3, q.rot + 4.4); ctx.stroke();
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
  fxLeafPath(r); ctx.fillStyle = '#86dc74'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * 0.1, r * 0.74, r, 0); ctx.closePath(); ctx.fillStyle = '#4fa858'; ctx.fill();
  fxLeafPath(r); ctx.strokeStyle = FXI; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(42,22,48,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 1.25, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke();
  ctx.restore();
}
// ---- Cyclone: a funnel of ink-edged ribbons, narrow at the foot, with leaves riding it
function fxCyc(q) {   // (Dec 11, third set) it leans the way it travels, drags a skirt of dust and throws gusts off its sides
  const a = Math.min(1, q.life / 0.4, (q.max - q.life) / 0.2), r = q.r, sp = Math.hypot(q.vx, q.vy) || 1, lx = q.vx / sp * r * 0.34;
  ctx.globalAlpha = a; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(20,10,30,.2)'; ell(ctx, q.x, q.y + r * 0.5, r * 0.62, r * 0.18); ctx.fill();
  for (let i = 0; i < 5; i++) { const an = q.rot * 1.2 + i * 1.26, x = q.x + Math.cos(an) * r * 0.56, y = q.y + r * 0.5 + Math.sin(an) * r * 0.15, pr = r * 0.13 * (1 + 0.3 * Math.sin(an * 2)); circ(ctx, x, y, pr + 1.4); ctx.fillStyle = 'rgba(42,22,48,.55)'; ctx.fill(); circ(ctx, x, y, pr); ctx.fillStyle = '#ece6d4'; ctx.fill(); }
  for (let i = 0; i < 5; i++) {
    const y = q.y + r * 0.45 - i * r * 0.3, rx = r * (0.34 + i * 0.17), st = q.rot * (1 + i * 0.15) + i * 1.3;
    ctx.beginPath(); ctx.ellipse(q.x + lx * i / 4 + Math.sin(G.t * 5 + i) * r * 0.05, y, rx, rx * 0.32, 0, st, st + 4.4);
    ctx.strokeStyle = 'rgba(42,22,48,.6)'; ctx.lineWidth = 5.4 - i * 0.3; ctx.stroke(); ctx.strokeStyle = i % 2 ? '#eafff2' : '#a8f0c8'; ctx.lineWidth = 3 - i * 0.2; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.6;
  for (let j = 0; j < 2; j++) { const st = q.rot * 1.6 + j * 3.1; ctx.beginPath(); ctx.ellipse(q.x + lx * 0.5, q.y - r * (0.1 + j * 0.45), r * (0.95 + j * 0.2), r * 0.34, 0, st, st + 1.0); ctx.stroke(); }
  for (let j = 0; j < 4; j++) { const an = q.rot * 1.4 + j * 1.6, lxx = q.x + lx * j / 4 + Math.cos(an) * r * (0.5 + j * 0.14), ly = q.y + r * 0.2 - j * r * 0.3 + Math.sin(an) * r * 0.16; ell(ctx, lxx, ly, 4.6, 2.3, an); ctx.fillStyle = '#86dc74'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.globalAlpha = 1;
}
// ================= second pass (Dec 11): impact =================
// Ben: "they haven't changed much... more flair, more umph... a little more chaos and strength in animation."
// What gives an effect weight (from write-ups on stylised game effects; I could not watch footage): it is all in the
// timing. A dark frame, then a white burst that reaches full size in two or three frames, then slow smoke and debris;
// stretched streaks to show speed; things that overshoot and settle; a shake, and for the big ones a held frame.
function fxH(i, s) { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
function eOut(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - (1 - t) * (1 - t) * (1 - t); }
function eBack(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; const u = t - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }   // overshoots, then settles
let FX_BUDGET = 0;   // how much heavy drawing is left this frame; when it runs out, effects draw their plain form
function fxKick(sh, stop) { if (G.testMode) return; shake(sh); if (stop && Save.d.set.shake && G.t - (G.lastStop || -9) > 0.35) { G.hitStop = stop; G.lastStop = G.t; } }
function fxSpike(x, y, r, n, sd, rot) { ctx.beginPath(); for (let j = 0; j < n * 2; j++) { const a = rot + j * Math.PI / n, rr = j % 2 ? r * 0.4 : r * (0.62 + 0.6 * fxH(j, sd)); j ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
function fxWedge(x, y, an, r0, r1, hw) { const c = Math.cos(an), s = Math.sin(an); ctx.beginPath(); ctx.moveTo(x + c * r0 - s * hw, y + s * r0 + c * hw); ctx.lineTo(x + c * r1, y + s * r1); ctx.lineTo(x + c * r0 + s * hw, y + s * r0 - c * hw); ctx.closePath(); }
// ---- the explosion everything shares
function fxBoom(f, a) {
  const k = 1 - a, r = f.r, sd = (f.x * 13 + f.y * 7) % 97, big = r >= 40 && FX_BUDGET > 0, col = f.col || '#ffd36b';
  FX_BUDGET -= big ? 3 : 1;
  // the shock ring: out fast, thinning
  const rr = r * (0.2 + 1.3 * eOut(k * 2.4)), lw = (1 - k) * (1 - k) * r * 0.2 + 1;
  circ(ctx, f.x, f.y, rr); ctx.strokeStyle = hexA(FXI, Math.min(1, a * 1.5)); ctx.lineWidth = lw + 3.4; ctx.stroke(); ctx.strokeStyle = hexA('#ffffff', Math.min(1, a * 1.5)); ctx.lineWidth = lw; ctx.stroke();
  // speed streaks
  if (k < 0.55) { const n = big ? 10 : 6, kk = k / 0.55; for (let i = 0; i < n; i++) { const an = sd + i * TAU / n + fxH(i, sd) * 0.5, r0 = r * (0.55 + 1.0 * eOut(kk)) * (0.8 + 0.4 * fxH(i + 9, sd)); fxWedge(f.x, f.y, an, r0, r0 + r * 0.55 * (1 - kk), r * 0.05 * (1 - kk) + 0.8); ctx.fillStyle = i % 2 ? FXI : '#ffffff'; ctx.fill(); } }
  // smoke: puffs that roll outward, rise and shrink, slow to leave
  if (k > 0.04) {
    const n = big ? 8 : 5, P = [];
    for (let i = 0; i < n; i++) { const an = sd + i * TAU / n + 0.3 * fxH(i + 3, sd), d = r * (0.2 + 0.62 * eOut(k * 1.5)) * (0.75 + 0.5 * fxH(i, sd)), pr = r * (0.36 + 0.12 * fxH(i + 5, sd)) * Math.pow(1 - k, 0.8); if (pr > 1.2) P.push(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.8 - k * r * 0.22, pr); }
    ctx.fillStyle = FXI; for (let i = 0; i < P.length; i += 3) { circ(ctx, P[i], P[i + 1], P[i + 2] + 2.2); ctx.fill(); }
    ctx.fillStyle = col; for (let i = 0; i < P.length; i += 3) { circ(ctx, P[i], P[i + 1], P[i + 2]); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < P.length; i += 3) { circ(ctx, P[i] - P[i + 2] * 0.22, P[i + 1] - P[i + 2] * 0.26, P[i + 2] * 0.66); ctx.fill(); }
  }
  // the burst itself: one dark frame, then white, then the spell's colour, gone by a third of the way
  if (k < 0.34) { const kk = k / 0.34, R = r * (0.5 + 0.7 * eOut(kk * 1.6)); fxSpike(f.x, f.y, R, big ? 11 : 8, sd, sd); ctx.fillStyle = k < 0.07 ? FXI : kk < 0.6 ? '#ffffff' : col; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke(); if (kk > 0.25 && kk < 0.8) { fxSpike(f.x, f.y, R * 0.55, big ? 11 : 8, sd + 3, sd + 0.3); ctx.fillStyle = '#ffffff'; ctx.fill(); } }
  if (!big) return;
  // debris thrown up in arcs, that lands as flowers
  for (let i = 0; i < 6; i++) {
    const an = sd + 1 + i * TAU / 6 + fxH(i + 20, sd), d = r * (0.7 + 0.8 * fxH(i + 30, sd)) * eOut(k * 1.2), z = Math.sin(Math.PI * Math.min(1, k * 1.25)) * r * 0.6 * (0.5 + fxH(i + 40, sd)), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.7 - z;
    if (k < 0.78) { ctx.save(); ctx.translate(x, y); ctx.rotate(k * 14 + i); ctx.fillStyle = i % 2 ? col : '#ffffff'; ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.rect(-3.2, -2.4, 6.4, 4.8); ctx.fill(); ctx.stroke(); ctx.restore(); }
    else { const g = (k - 0.78) / 0.22; ctx.globalAlpha = 1 - g * g; ctx.fillStyle = FXI; circ(ctx, x, y, 5 * eBack(g * 2)); ctx.fill(); flower(ctx, x, y, 2.8 * eBack(g * 2), i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffb0d0' : '#ffe28a', '#ffcf5a'); ctx.globalAlpha = 1; }
  }
}
// ---- what an explosion leaves on the ground for a couple of seconds: an ink blot and a few petals
function fxMark(f) {
  const a = Math.min(1, f.life / 0.8), sd = f.seed;
  ctx.fillStyle = hexA(FXI, 0.26 * a);
  for (let i = 0; i < 6; i++) { const an = sd + i * 1.05, d = f.r * 0.34 * fxH(i, sd); ell(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, f.r * (0.3 + 0.24 * fxH(i + 4, sd)), f.r * (0.17 + 0.1 * fxH(i + 8, sd)), an); ctx.fill(); }
  for (let i = 0; i < 5; i++) { const an = sd + i * 1.3, d = f.r * (0.7 + 0.5 * fxH(i + 2, sd)); ell(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, 5, 2.2, an); ctx.fill(); }
}
// ---- where a shot lands: a star that snaps out, with ink sparks
function fxPop(f, a) {
  const k = 1 - a, r = (f.r || 9) * 1.5 * eBack(k * 2.2);
  ctx.globalAlpha = Math.min(1, a * 2.5);
  if (--FX_BUDGET < 0) { fxStar4(f.x, f.y, r + 2.4, 0.4); ctx.fillStyle = FXI; ctx.fill(); fxStar4(f.x, f.y, r, 0.4); ctx.fillStyle = f.col || '#ffffff'; ctx.fill(); ctx.globalAlpha = 1; return; }   // a crowded frame: the plain star
  for (let i = 0; i < 4; i++) { const an = 0.4 + i * 1.57 + 0.78, r0 = r * (0.9 + 1.4 * k); fxWedge(f.x, f.y, an, r0, r0 + r * 0.9 * a, 1.6); ctx.fillStyle = FXI; ctx.fill(); }
  fxStar4(f.x, f.y, r + 2.4, 0.4); ctx.fillStyle = FXI; ctx.fill(); fxStar4(f.x, f.y, r, 0.4); ctx.fillStyle = f.col || '#ffffff'; ctx.fill(); fxStar4(f.x, f.y, r * 0.55, 0.4); ctx.fillStyle = '#ffffff'; ctx.fill();
  if (f.hot) { const sd = (f.x * 13 + f.y * 7) % 97; ctx.fillStyle = f.col || '#ffffff'; for (let i = 0; i < 5; i++) { const r0 = r * (1.1 + 2.2 * k); fxWedge(f.x, f.y, sd + i * 1.26, r0, r0 + r * 0.9 * a, 1.8 * a + 0.4); ctx.fill(); } }
  ctx.globalAlpha = 1;
}
// ---- gloom dying: a white flash, ink thrown out in streaks and drops, curling strokes, and one small flower left behind
function fxInkDie(f, a) {
  const k = 1 - a, r = f.r * 1.25, sd = f.seed;
  if (k < 0.5) {
    const g = k / 0.5;
    ctx.fillStyle = FXI;
    for (let i = 0; i < 8; i++) { const an = sd + i * 0.785 + 0.4 * fxH(i, sd), r0 = r * (0.5 + 1.7 * eOut(g)) * (0.7 + 0.5 * fxH(i + 7, sd)); fxWedge(f.x, f.y, an, r0, r0 + r * 0.9 * (1 - g), r * 0.14 * (1 - g) + 0.6); ctx.fill(); }
    circ(ctx, f.x, f.y, r * 0.7 * (1.15 - g * 0.7)); ctx.fill();
    for (let i = 0; i < 6; i++) { const an = sd + i * 1.05 + (i % 2) * 0.35, d = r * (0.5 + 1.2 * eOut(g)) * (0.7 + 0.5 * fxH(i + 2, sd)), z = Math.sin(Math.PI * g) * r * 0.5; ell(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.85 - z, r * (0.34 - g * 0.16) * (1 + (i % 2) * 0.3), r * (0.24 - g * 0.12), an); ctx.fill(); }
    if (k < 0.14) { fxSpike(f.x, f.y, r * (1 + k * 5), 7, sd, sd); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(); }
  } else {
    const g = (k - 0.5) / 0.5;
    ctx.strokeStyle = hexA(FXI, 0.9 * (1 - g)); ctx.lineWidth = Math.max(0.8, 2.6 * (1 - g)); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const an = sd + i * 1.05 + (i % 2) * 0.35, d = r * (1.5 + (i % 3) * 0.22 + g * 0.3), cx = f.x + Math.cos(an) * d, cy = f.y + Math.sin(an) * d * 0.85 - g * 6; ctx.beginPath(); ctx.arc(cx, cy, r * 0.3 * (1 - g * 0.5), an + g * 3, an + g * 3 + 3.4 * (1 - g * 0.6)); ctx.stroke(); }
    const fs = eBack(g * 2.5) * Math.max(2.4, Math.min(4, r * 0.2));
    ctx.globalAlpha = Math.min(1, (1 - g) * 2.4); ctx.fillStyle = FXI; circ(ctx, f.x, f.y, fs * 1.75); ctx.fill(); flower(ctx, f.x, f.y, fs, f.col || '#ffd0e6', '#ffcf5a'); ctx.globalAlpha = 1;
  }
}
// ---- Bramble Whip and Thornlash: the vine shoots out tip first, cracks at full reach, shudders, and thins away
function fxWhip(f, a) {
  const k = 1 - a, P = f.pts, n = P.length / 2, reach = eOut(k / 0.26), thin = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, w0 = (f.evo ? 15 : 12) * thin, X = [f.x], Y = [f.y];
  for (let i = 0; i < n; i++) { const fr = (i + 1) / n; if (fr > reach + 0.001) break; X.push(P[i * 2]); Y.push(P[i * 2 + 1]); }
  const m = X.length; if (m < 2) return;
  // the shudder: a wave that runs down the vine and dies
  const dx0 = P[n * 2 - 2] - f.x, dy0 = P[n * 2 - 1] - f.y, L = Math.hypot(dx0, dy0) || 1, nx = -dy0 / L, ny = dx0 / L, amp = (f.evo ? 14 : 11) * (1 - k) * (k > 0.2 ? 1 : k / 0.2);
  for (let i = 1; i < m; i++) { const fr = i / n, wv = Math.sin(fr * 8 - k * 30) * amp * fr; X[i] += nx * wv; Y[i] += ny * wv; }
  // the smear: a pale sweep behind the vine while it is still moving
  if (k < 0.42) { ctx.strokeStyle = `rgba(230,255,220,${(0.5 * (1 - k / 0.42)).toFixed(3)})`; ctx.lineWidth = w0 * 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(X[0], Y[0]); for (let i = 1; i < m; i++) { const lag = 14 * (i / n) * (1 - k / 0.42); ctx.lineTo(X[i] - nx * lag, Y[i] - ny * lag); } ctx.stroke(); }
  // the vine as a ribbon, thick at the hand and thin at the tip
  const side = (sg) => { for (let i = sg > 0 ? 0 : m - 1; sg > 0 ? i < m : i >= 0; i += sg) { const j0 = Math.max(0, i - 1), j1 = Math.min(m - 1, i + 1), tx = X[j1] - X[j0], ty = Y[j1] - Y[j0], tl = Math.hypot(tx, ty) || 1, hw = (w0 * (1 - 0.82 * i / n) + 1) / 2 * sg; const px = X[i] - ty / tl * hw, py = Y[i] + tx / tl * hw; (sg > 0 && i === 0) ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } };
  ctx.beginPath(); side(1); side(-1); ctx.closePath(); ctx.fillStyle = '#3f8a4a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = '#a8e88a'; ctx.lineWidth = Math.max(1, w0 * 0.26); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X[0], Y[0]); for (let i = 1; i < m - 1; i++) ctx.lineTo(X[i], Y[i]); ctx.stroke();
  // thorns
  for (let i = 1; i < m - 1; i++) { const sg = i % 2 ? 1 : -1, tx = X[i + 1] - X[i - 1], ty = Y[i + 1] - Y[i - 1], tl = Math.hypot(tx, ty) || 1, ux = tx / tl, uy = ty / tl, hw = (w0 * (1 - 0.82 * i / n) + 1) / 2, bx = X[i] - uy * hw * sg, by = Y[i] + ux * hw * sg, tlen = 9 * thin; ctx.beginPath(); ctx.moveTo(bx - ux * 3, by - uy * 3); ctx.lineTo(bx - uy * tlen * sg + ux * 2, by + ux * tlen * sg + uy * 2); ctx.lineTo(bx + ux * 3, by + uy * 3); ctx.closePath(); ctx.fillStyle = '#ff6f8a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.2; ctx.stroke(); }
  // the crack at the tip
  const tx = X[m - 1], ty = Y[m - 1];
  if (k > 0.2 && k < 0.62) { const g = (k - 0.2) / 0.42, R = (f.evo ? 26 : 21) * eBack(g * 1.8); circ(ctx, tx, ty, R * 1.5 * eOut(g)); ctx.strokeStyle = hexA(FXI, 1 - g); ctx.lineWidth = 3.2 * (1 - g) + 1; ctx.stroke(); ctx.globalAlpha = Math.min(1, (1 - g) * 2); fxSpike(tx, ty, R, 6, tx, g); ctx.fillStyle = g < 0.12 ? FXI : '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const an = i * 1.26 + tx, d = 12 + 34 * eOut(g) * (0.6 + 0.6 * fxH(i, tx)); ell(ctx, tx + Math.cos(an) * d, ty + Math.sin(an) * d - Math.sin(g * Math.PI) * 10, 4.2 * (1 - g * 0.5), 2 * (1 - g * 0.5), an + g * 9); ctx.fillStyle = i % 2 ? '#86dc74' : '#ff9cb0'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1; ctx.stroke(); } }
}
// ---- Thornlash's tangle: loops of thorny vine that tighten
function fxTangle(z, a) {
  const age = z.max - z.life, s = eBack(age / 0.25), pu = Math.max(0, z.tick / 0.3);
  ctx.globalAlpha = Math.min(1, a * 1.4); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const rx = z.r * s * (1 - i * 0.2) * (1 - pu * 0.06), st = i * 1.7 + G.t * (i % 2 ? 1.3 : -1.1); ctx.beginPath(); ctx.ellipse(z.x, z.y, rx, rx * 0.5, i * 0.5, st, st + 5.2); ctx.strokeStyle = FXI; ctx.lineWidth = 5.4; ctx.stroke(); ctx.strokeStyle = i % 2 ? '#3f8a4a' : '#5aa860'; ctx.lineWidth = 3; ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const an = i * 0.9 + G.t * 0.5, x = z.x + Math.cos(an) * z.r * s, y = z.y + Math.sin(an) * z.r * s * 0.5; fxWedge(x, y, an, 0, 9 + pu * 3, 2.6); ctx.fillStyle = '#ff6f8a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.1; ctx.stroke(); }
  ctx.globalAlpha = 1;
}
// ---- Pollen Puff and Sporestorm (third form, Dec 11): no clouds. A few small spores float; each bursts once.
// Ben: "what if it had spores that spawned and then gently floated towards the nearest enemy. Pollen Puff would be
// similar but the spores just float around randomly. Sporestorm homes in slowly, splits on its first hit into two more;
// those home as well but do not split."
function fxSpore(q) {
  const age = q.max - q.life, s = eBack(age / 0.22) * Math.min(1, q.life / 0.35), r = q.r * s; if (r < 0.6) return;
  const bob = Math.sin(G.t * 3 + q.ph) * 2.2, x = q.x, y = q.y + bob, dark = q.evo ? '#6fbf62' : '#e9bd3a', lite = q.evo ? '#c8f29a' : '#fff0a0', sp = Math.hypot(q.vx, q.vy) || 1;
  ctx.fillStyle = 'rgba(20,10,30,.16)'; ell(ctx, q.x, q.y + q.r + 5, r * 0.8, r * 0.3); ctx.fill();
  ctx.fillStyle = hexA(lite, 0.5); for (let i = 1; i <= 2; i++) { circ(ctx, x - q.vx / sp * r * 1.3 * i, y - q.vy / sp * r * 1.3 * i, r * (0.34 - i * 0.09)); ctx.fill(); }   // two motes trailing behind
  ctx.fillStyle = FXI; for (let i = 0; i < 6; i++) { const an = i * 1.047 + G.t * 1.2 + q.ph; circ(ctx, x + Math.cos(an) * r * 0.86, y + Math.sin(an) * r * 0.86, r * 0.36 + 1.3); ctx.fill(); }
  circ(ctx, x, y, r + 1.5); ctx.fill();
  ctx.fillStyle = dark; for (let i = 0; i < 6; i++) { const an = i * 1.047 + G.t * 1.2 + q.ph; circ(ctx, x + Math.cos(an) * r * 0.86, y + Math.sin(an) * r * 0.86, r * 0.36); ctx.fill(); }
  circ(ctx, x, y, r); ctx.fill();
  ctx.fillStyle = lite; circ(ctx, x - r * 0.2, y - r * 0.24, r * 0.66); ctx.fill();
  ctx.fillStyle = '#ffffff'; ell(ctx, x - r * 0.36, y - r * 0.44, r * 0.24, r * 0.14, -0.6); ctx.fill();
  if (q.split) { ctx.fillStyle = FXI; circ(ctx, x + r * 0.3, y + r * 0.25, 2.6); ctx.fill(); flower(ctx, x + r * 0.3, y + r * 0.25, 1.5, '#ff9cc8', '#ffffff'); }   // the one that will split wears a flower
}
// a spore going off: small and quick, a ring and a scatter of motes, nothing that lingers
function fxSporePop(f, a) {
  const k = 1 - a, r = f.r, dark = f.evo ? '#6fbf62' : '#e9bd3a', lite = f.evo ? '#c8f29a' : '#fff0a0', sd = f.x * 0.7 + f.y;
  circ(ctx, f.x, f.y, r * (0.3 + 0.7 * eOut(k * 1.8))); ctx.strokeStyle = hexA(FXI, a * 0.7); ctx.lineWidth = 3.4 * a + 1.6; ctx.stroke(); ctx.strokeStyle = hexA(lite, Math.min(1, a * 1.6)); ctx.lineWidth = 3.4 * a + 0.4; ctx.stroke();
  for (let i = 0; i < 7; i++) { const an = sd + i * 0.9, d = r * (0.25 + 0.8 * eOut(k)) * (0.7 + 0.5 * fxH(i, sd)), pr = (4.4 - i % 3) * a; if (pr < 0.5) continue; circ(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.85 - k * 6, pr + 1.2); ctx.fillStyle = hexA(FXI, a); ctx.fill(); circ(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.85 - k * 6, pr); ctx.fillStyle = i % 2 ? dark : lite; ctx.fill(); }
  if (k < 0.4) { const sr = 9 * eBack(k * 4); fxStar4(f.x, f.y, sr + 2, 0.4); ctx.fillStyle = FXI; ctx.fill(); fxStar4(f.x, f.y, sr, 0.4); ctx.fillStyle = '#ffffff'; ctx.fill(); }
}
// ---- Moss Traps and Bog Garden: moss that slaps down with a splash, bubbles, and strings up whatever walks into it
function fxMoss(z, a) {
  const bog = z.k === 'bog', age = z.max - z.life, pu = Math.max(0, z.tick / 0.3), s = eBack(age / 0.22), rx = z.r * s, ry = rx * 0.6, sd = z.max * 9 + z.x;
  const blob = (k, oy) => { ctx.beginPath(); const n = 11; let px0 = 0, py0 = 0; for (let i = 0; i <= n; i++) { const an = i / n * TAU, w = k * (0.86 + 0.2 * fxH(i % n, sd) + 0.04 * Math.sin(G.t * 3 + i * 1.3) + pu * 0.03), x = z.x + Math.cos(an) * rx * w, y = z.y + oy + Math.sin(an) * ry * w; if (!i) { px0 = x; py0 = y; ctx.moveTo(x, y); } else { const am = (i - 0.5) / n * TAU, wm = k * (1.02 + 0.2 * fxH((i * 7) % 13, sd)); ctx.quadraticCurveTo(z.x + Math.cos(am) * rx * wm, z.y + oy + Math.sin(am) * ry * wm, x, y); } } ctx.closePath(); };
  ctx.globalAlpha = Math.min(1, a * 1.6);
  blob(1, 0); ctx.fillStyle = bog ? '#2f6e4a' : '#3f8a4a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
  blob(0.74, -ry * 0.1); ctx.fillStyle = bog ? '#58a868' : '#7fd46e'; ctx.fill();
  // the splash as it lands
  if (age < 0.4) { const g = age / 0.4; for (let i = 0; i < 8; i++) { const an = sd + i * 0.785, d = z.r * (0.8 + 0.7 * eOut(g)), zz = Math.sin(Math.PI * g) * 20 * (0.6 + fxH(i, sd)); ell(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.6 - zz, 5 * (1 - g * 0.6), 3.4 * (1 - g * 0.6), an); ctx.fillStyle = i % 2 ? '#7fd46e' : '#3f8a4a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.3; ctx.stroke(); } circ(ctx, z.x, z.y, 1); ell(ctx, z.x, z.y, z.r * (0.6 + 0.9 * eOut(g)), z.r * 0.6 * (0.6 + 0.9 * eOut(g))); ctx.strokeStyle = hexA('#ffffff', 1 - g); ctx.lineWidth = 3 * (1 - g) + 0.6; ctx.stroke(); }
  // bubbles that swell and pop
  for (let i = 0; i < (bog ? 6 : 4); i++) { const ph = (G.t * (0.8 + i * 0.13) + fxH(i, sd)) % 1, cyc = Math.floor(G.t * (0.8 + i * 0.13) + fxH(i, sd)), x = z.x + (fxH(cyc, i + sd) - 0.5) * rx * 1.2, y = z.y + (fxH(cyc + 3, i + sd) - 0.5) * ry * 1.1;
    if (ph < 0.8) { const br = (2 + 5.5 * ph / 0.8) * (bog ? 1.2 : 1); circ(ctx, x, y - br * 0.6, br); ctx.fillStyle = 'rgba(200,255,170,.55)'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.3; ctx.stroke(); ctx.fillStyle = '#ffffff'; circ(ctx, x - br * 0.34, y - br * 0.94, br * 0.24); ctx.fill(); }
    else { const g = (ph - 0.8) / 0.2; for (let j = 0; j < 5; j++) { fxWedge(x, y - 5, j * 1.26, 5 + 9 * g, 9 + 13 * g, 1.3); ctx.fillStyle = j % 2 ? FXI : '#eaffd0'; ctx.fill(); } } }
  // strings of goo up to anything standing in it
  let cnt = 0; eachNear(z.x, z.y, z.r * 0.95, (e) => { if (cnt++ > 4 || e.dead) return; const fy = e.y + e.r * 0.5, w = Math.sin(G.t * 9 + e.id) * 2.4; for (const d of [-1, 1]) { const bx = e.x + d * (e.r * 0.9 + 5), by = fy + 5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(e.x + d * e.r * 0.5 + w, fy - e.r * 0.3, e.x + d * e.r * 0.2, e.y - e.r * 0.2); ctx.strokeStyle = FXI; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#8fe07a'; ctx.lineWidth = 2; ctx.stroke(); } });
  if (bog) {   // roots that lash about round the rim, and flowers
    for (let i = 0; i < 6; i++) { const an = i * 1.05 + sd, bx = z.x + Math.cos(an) * rx * 0.86, by = z.y + Math.sin(an) * ry * 0.86, sw = Math.sin(G.t * 3.4 + i * 1.9) * 0.7, h = 20 + 7 * Math.sin(G.t * 2.2 + i) + pu * 5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + sw * 9, by - h * 0.6, bx + Math.sin(sw * 2) * 12, by - h); ctx.quadraticCurveTo(bx + Math.sin(sw * 2) * 12 + sw * 9, by - h - 6, bx + Math.sin(sw * 2) * 12 + sw * 12, by - h + 3); ctx.strokeStyle = FXI; ctx.lineWidth = 5.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = i % 2 ? '#8a5e3c' : '#a87a50'; ctx.lineWidth = 3; ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const an = i * 1.26 + sd, fs = 3.4 * eBack((age - 0.15 - i * 0.07) / 0.25) * (1 + pu * 0.3), x = z.x + Math.cos(an) * rx * 0.5, y = z.y + Math.sin(an) * ry * 0.5 - 4; if (fs <= 0.2) continue; ctx.fillStyle = FXI; circ(ctx, x, y, fs * 1.75); ctx.fill(); flower(ctx, x, y, fs, i % 2 ? '#ff9cc8' : '#ffe28a', '#fff6d0'); }
  }
  ctx.globalAlpha = 1;
}
// ---- Bloom Barrage's flower patch: every flower springs up with a bounce, a big bloom turns in the middle,
// and on every tick the whole patch kicks and throws a ring of petals
function fxFlowerZone(z, a) {
  const age = z.max - z.life, pu = Math.max(0, z.tick / 0.3), wilt = Math.min(1, z.life / 0.3);
  ctx.globalAlpha = Math.min(1, a * 1.5);
  ctx.fillStyle = 'rgba(255,120,170,.16)'; circ(ctx, z.x, z.y, z.r * eBack(age / 0.2)); ctx.fill();
  ctx.setLineDash([9, 6]); ctx.lineDashOffset = -G.t * 16; circ(ctx, z.x, z.y, z.r * 0.97 * eBack(age / 0.2)); ctx.strokeStyle = 'rgba(42,22,48,.4)'; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = '#ff9cc8'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.setLineDash([]);
  // the ring of petals thrown out on each tick
  if (pu > 0.04) for (let i = 0; i < 10; i++) { const an = i * 0.628 + z.max, d = z.r * (0.3 + 0.75 * (1 - pu)); ell(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d, 5 * pu + 1.5, 2.4 * pu + 0.8, an + pu * 4); ctx.fillStyle = i % 2 ? '#ffd0e6' : '#ffffff'; ctx.fill(); ctx.strokeStyle = hexA(FXI, pu); ctx.lineWidth = 1; ctx.stroke(); }
  const bloom = (x, y, r, col, mid, rot, np) => { ctx.strokeStyle = FXI; ctx.lineWidth = 1.5; for (let j = 0; j < np; j++) { const an = rot + j * TAU / np; ell(ctx, x + Math.cos(an) * r * 0.62, y + Math.sin(an) * r * 0.62, r * 0.52, r * 0.32, an); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); } circ(ctx, x, y, r * 0.34); ctx.fillStyle = mid; ctx.fill(); ctx.stroke(); };
  for (let i = 0; i < 7; i++) {
    const ang = i * 2.4 + z.max, d = z.r * (0.42 + (i % 3) * 0.2), s = eBack((age - 0.06 - i * 0.05) / 0.22) * wilt * (1 + pu * 0.3); if (s <= 0.05) continue;
    const fx = z.x + Math.cos(ang) * d + Math.sin(G.t * 3 + i) * 2, fy = z.y + Math.sin(ang) * d * 0.8;
    ctx.strokeStyle = FXI; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx - Math.sin(G.t * 3 + i) * 2, fy + 10 * s); ctx.lineTo(fx, fy); ctx.stroke(); ctx.strokeStyle = '#3f8a4a'; ctx.lineWidth = 1.7; ctx.stroke();
    bloom(fx, fy, 7.5 * s, i % 2 ? '#f48ab8' : '#ffd0e6', '#ffd36b', G.t * (i % 2 ? 1.2 : -1) + i, 5);
  }
  const cs = eBack((age - 0.02) / 0.3) * wilt * (1 + pu * 0.22);
  if (cs > 0.05) { bloom(z.x, z.y, z.r * 0.36 * cs, '#ff7ab0', '#ffe28a', G.t * 0.9, 8); bloom(z.x, z.y, z.r * 0.2 * cs, '#ffd0e6', '#ffb040', -G.t * 1.4, 6); }
  ctx.globalAlpha = 1;
}
// ---- Sunsweep (Dec 11): a ray of desert sun from the lantern. It gathers (motes run in, a thin line shows where it
// will start), then a fat white-hot beam with an ink edge sweeps the arc and back, dragging a pale fan behind it,
// with a spiked flare at the lantern and at the tip.
function drawSweeps() {
  const p = G.player; if (!p) return;
  for (const w of G.inv.w) {
    const b = w.sw; if (!b) continue;
    const ox = p.x, oy = p.y - 8;
    if (b.t < b.charge) {
      const g = b.t / b.charge;
      for (let i = 0; i < b.n; i++) { const an = b.angs[i]; ctx.setLineDash([8, 7]); ctx.lineDashOffset = -G.t * 60; ctx.strokeStyle = `rgba(255,226,150,${(0.25 + 0.5 * g).toFixed(3)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(an) * b.len * g, oy + Math.sin(an) * b.len * g); ctx.stroke(); ctx.setLineDash([]); }
      circ(ctx, ox, oy, 46 * (1 - g) + 7); ctx.strokeStyle = hexA(FXI, 0.5 * g); ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = hexA('#ffe28a', g); ctx.lineWidth = 1.8; ctx.stroke();
      for (let i = 0; i < 7; i++) { const an = i * 0.9 + G.t * 3, d = 52 * (1 - g) + 6; fxStar4(ox + Math.cos(an) * d, oy + Math.sin(an) * d, 4.6 * g + 1, an); ctx.fillStyle = '#fff6d6'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1; ctx.stroke(); }
      fxSpike(ox, oy, 6 + 12 * g, 7, 3, G.t * 6); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
      continue;
    }
    const u = (b.t - b.charge) / b.T, fade = u > 0.9 ? (1 - u) / 0.1 : 1, open = Math.min(1, u / 0.06), fl = 1 + 0.1 * Math.sin(G.t * 70), wd = b.wid * fade * open * fl;
    for (let i = 0; i < b.n; i++) {
      const an = b.angs[i], c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c, ex = ox + c * b.len, ey = oy + s * b.len;
      // the pale fan it drags behind it
      const lag = -0.26 * b.dir * Math.sin(Math.PI * Math.min(1, (u < 0.5 ? u : u - 0.5) * 2));
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, b.len, an, an + lag, lag < 0); ctx.closePath(); ctx.fillStyle = `rgba(255,214,107,${(0.22 * fade).toFixed(3)})`; ctx.fill();
      // the beam: narrower at the lantern, wider at the far end
      const body = (k) => { const w0 = wd * 0.34 * k, w1 = wd * 0.62 * k; ctx.beginPath(); ctx.moveTo(ox + nx * w0, oy + ny * w0); ctx.lineTo(ex + nx * w1, ey + ny * w1); ctx.arc(ex, ey, w1, an + Math.PI / 2, an - Math.PI / 2, true); ctx.lineTo(ox - nx * w0, oy - ny * w0); ctx.closePath(); };
      body(1); ctx.fillStyle = '#ff8a2a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
      body(0.72); ctx.fillStyle = '#ffd36b'; ctx.fill(); body(0.4); ctx.fillStyle = '#ffffff'; ctx.fill();
      // rings that run down the beam
      ctx.strokeStyle = 'rgba(42,22,48,.4)'; ctx.lineWidth = 1.4; for (let j = 0; j < 4; j++) { const f = ((G.t * 2.4 + j * 0.25) % 1), d = b.len * f, hw = wd * (0.34 + 0.28 * f) * 0.9; ctx.beginPath(); ctx.moveTo(ox + c * d + nx * hw, oy + s * d + ny * hw); ctx.quadraticCurveTo(ox + c * (d + 9), oy + s * (d + 9), ox + c * d - nx * hw, oy + s * d - ny * hw); ctx.stroke(); }
      // the flare at the tip, and sparks thrown off it
      fxSpike(ex, ey, wd * 1.25, 8, i + 2, G.t * 9); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.stroke();
      for (let j = 0; j < 4; j++) { const ph = (G.t * 5 + j * 0.25) % 1, sa = an + (fxH(j, Math.floor(G.t * 5 + j * 0.25)) - 0.5) * 2.4; fxWedge(ex, ey, sa, wd * (0.9 + ph * 1.6), wd * (1.5 + ph * 2.2), 1.8 * (1 - ph) + 0.5); ctx.fillStyle = j % 2 ? FXI : '#fff6d6'; ctx.fill(); }
    }
    fxSpike(ox, oy, (15 + 4 * Math.sin(G.t * 40)) * fade * open, 9, 5, -G.t * 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  }
}
