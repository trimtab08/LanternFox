// ---------- spell effects in the ink style, third set (Dec 11, 2026) ----------
// Ben: "Let's do the rest of the spell effects." This file redraws the six older weapons and their evolutions
// (Honeybee Hive, Tumbleweed, Moonbeam, Hedgehog Quills, Barn Owl, Sprout Sentry) and the four realm abilities, and
// holds the small shared effects that give the first seven weapons their punch (launch flash, heat ring, cut mark...).
// Same rules as 05f_inkfx.js: white core, one colour, dark ink; a dark frame, a fast white burst, a slow tail.
// Nothing here calls rnd(): effects must never change how a seeded night plays.
const FX2 = {};   // effect kinds drawn from this file, looked up by drawFx2
function fxAdd(o) { if (G.testMode || G.fx.length > 130) return; o.max = o.life; G.fx.push(o); }
function fxNote(x, y, s, col) {   // a music note with an ink edge
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + 2.6 * s, y); ctx.lineTo(x + 2.6 * s, y - 9 * s); ctx.lineTo(x + 6.5 * s, y - 6.5 * s);
  ctx.strokeStyle = FXI; ctx.lineWidth = 2.8 * s; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 1.2 * s; ctx.stroke();
  ell(ctx, x, y, 3.2 * s, 2.4 * s, -0.4); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.2 * s; ctx.stroke();
}
// ---- small shared effects
// a flash at the lantern when a shot leaves it
FX2.muzzle = (f, a) => {
  const k = 1 - a, r = f.r * (0.6 + 0.8 * eOut(k * 2));
  ctx.globalAlpha = Math.min(1, a * 2.2); ctx.lineJoin = 'round';
  for (let i = -1; i <= 1; i++) { fxWedge(f.x, f.y, f.ang + i * 0.6, r * 0.2, r * (i ? 1.0 : 1.55), r * 0.2 * a + 0.8); ctx.fillStyle = k < 0.3 ? '#ffffff' : f.col; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.5; ctx.stroke(); }
  circ(ctx, f.x, f.y, r * 0.32); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.globalAlpha = 1;
};
// a ring that runs out fast and thins, with a few ticks flying off it
FX2.ringout = (f, a) => {
  const k = 1 - a, r = f.r * (0.35 + 0.75 * eOut(k * 1.7)), lw = a * a * Math.min(7, f.r * 0.16) + 0.8, al = Math.min(1, a * 1.8);
  circ(ctx, f.x, f.y, r); ctx.strokeStyle = hexA(FXI, al * 0.8); ctx.lineWidth = lw + 2.6; ctx.stroke(); ctx.strokeStyle = hexA(k < 0.3 ? '#ffffff' : f.col, al); ctx.lineWidth = lw; ctx.stroke();
  if (k < 0.6) { const kk = k / 0.6; ctx.fillStyle = hexA(f.col, 1 - kk); for (let i = 0; i < 8; i++) { fxWedge(f.x, f.y, i * 0.785 + f.r, r * 1.08, r * 1.08 + f.r * 0.24 * (1 - kk), 1.5); ctx.fill(); } }
};
// Lantern Glow and Sunflare: each tick sends a ring of heat out to the rim; Sunflare throws rays past it
FX2.heat = (f, a) => {
  const k = 1 - a, r = f.r * (0.28 + 0.74 * eOut(k * 1.5)), lw = a * a * Math.min(9, f.r * 0.07) + 1, al = Math.min(1, a * 2) * 0.85, col = f.evo ? '#ffd66b' : '#ffb040';   // it ticks all night, so it stays slim
  circ(ctx, f.x, f.y, r); ctx.strokeStyle = hexA(FXI, 0.55 * al); ctx.lineWidth = lw + 3; ctx.stroke(); ctx.strokeStyle = hexA(col, al); ctx.lineWidth = lw; ctx.stroke(); ctx.strokeStyle = hexA('#fff6d6', al); ctx.lineWidth = lw * 0.4; ctx.stroke();
  if (f.evo && k < 0.75) { const kk = k / 0.75; for (let i = 0; i < 12; i++) { fxWedge(f.x, f.y, i * TAU / 12 + 0.26, f.r * 1.03, f.r * (1.1 + 0.32 * eOut(kk)), f.r * 0.05 * (1 - kk) + 0.6); ctx.fillStyle = hexA(i % 2 ? '#ffffff' : '#ffd66b', 1 - kk); ctx.fill(); } }
};
// Moon Claw: the cut it leaves on whatever it catches
FX2.slash = (f, a) => {
  const k = 1 - a, L = f.r * 1.5 * eOut(k * 4), hw = 3.6 * a + 0.4, c = Math.cos(f.ang), s = Math.sin(f.ang);
  ctx.beginPath(); ctx.moveTo(f.x - c * L, f.y - s * L); ctx.lineTo(f.x - s * hw, f.y + c * hw); ctx.lineTo(f.x + c * L, f.y + s * L); ctx.lineTo(f.x + s * hw, f.y - c * hw); ctx.closePath();
  ctx.fillStyle = k < 0.15 ? FXI : '#ffffff'; ctx.fill(); ctx.strokeStyle = hexA(FXI, Math.min(1, a * 2)); ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke();
};
// a kick of dust: outlined puffs that roll out, rise and shrink
FX2.dustpuff = (f, a) => {
  const k = 1 - a, r = f.r, sd = (f.x * 7 + f.y * 3) % 53, col = f.col || '#e8d2a8';
  for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? col : FXI; for (let i = 0; i < 5; i++) { const an = sd + i * 1.26, d = r * (0.3 + 0.9 * eOut(k * 1.4)) * (0.7 + 0.5 * fxH(i, sd)), pr = r * (0.42 + 0.14 * fxH(i + 3, sd)) * Math.pow(a, 0.7); if (pr < 1) continue; circ(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6 - k * r * 0.4, pr + (pass ? 0 : 1.6)); ctx.fill(); } }
};
// Hedgehog Quills: the fox bristles as the ring leaves
FX2.bristle = (f, a) => {
  const k = 1 - a, r = f.r * (0.5 + 0.9 * eOut(k * 2)), n = Math.min(24, f.n);
  ctx.globalAlpha = Math.min(1, a * 2);
  for (let i = 0; i < n; i++) { fxWedge(f.x, f.y, f.off + i * TAU / n, r * 0.5, r * 1.3, 2.8 * a + 0.6); ctx.fillStyle = k < 0.2 ? FXI : '#fff6e0'; ctx.fill(); }
  circ(ctx, f.x, f.y, r * 0.5); ctx.strokeStyle = FXI; ctx.lineWidth = 2.4 * a + 2; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4 * a; ctx.stroke();
  ctx.globalAlpha = 1;
};
// Barn Owl: feathers knocked loose where it strikes
FX2.feathers = (f, a) => {
  const k = 1 - a, sd = f.seed || 1;
  ctx.lineJoin = 'round';
  for (let i = 0; i < 5; i++) {
    const an = sd + i * 1.3, d = 28 * eOut(k * 2.4) * (0.6 + 0.7 * fxH(i, sd)), x = f.x + Math.cos(an) * d + Math.sin(k * 9 + i) * 6 * k, y = f.y + Math.sin(an) * d * 0.6 + k * k * 28;
    ctx.save(); ctx.translate(x, y); ctx.rotate(an + Math.sin(k * 8 + i) * 0.8); ctx.globalAlpha = Math.min(1, a * 2.5);
    ctx.beginPath(); ctx.moveTo(-5.5, 0); ctx.quadraticCurveTo(0, -3.4, 5.5, 0); ctx.quadraticCurveTo(0, 3.4, -5.5, 0); ctx.closePath(); ctx.fillStyle = i % 2 ? '#fff6ea' : '#d8b088'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ---- Honeybee Hive and Queen's Swarm: fat striped bees with buzzing wings, a stinger and a zigzag behind them
function fxBee(q) {
  const s = q.gold ? 1.35 : 1.1, fl = Math.sin(G.t * 70 + q.ph);
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.vy, q.vx)); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(42,22,48,.5)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8.5, fl * 1.4); ctx.lineTo(-11.5, -fl * 1.4); ctx.moveTo(-14, fl * 1.1); ctx.lineTo(-16.5, -fl * 1.1); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.strokeStyle = 'rgba(42,22,48,.6)'; ctx.lineWidth = 0.8;
  ell(ctx, -0.5, -4.2, 3.5, 1.7 + fl * 1.1, 0.4); ctx.fill(); ctx.stroke(); ell(ctx, -0.5, 4.2, 3.5, 1.7 - fl * 1.1, -0.4); ctx.fill(); ctx.stroke();
  tri(ctx, -4.4, -1.2, -7.8, 0, -4.4, 1.2); ctx.fillStyle = FXI; ctx.fill();
  ell(ctx, 0, 0, 4.8, 3.5); ctx.fillStyle = q.gold ? '#ffb82a' : '#ffd84a'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = FXI; ctx.fillRect(-2.5, -3, 1.5, 6); ctx.fillRect(0.2, -3.3, 1.5, 6.6); circ(ctx, 4.4, 0, 2.3); ctx.fill();
  ctx.fillStyle = '#ffffff'; circ(ctx, 5, -0.9, 0.8); ctx.fill();
  if (q.gold) { tri(ctx, 3, -2, 4.4, -5, 5.8, -2); ctx.fillStyle = '#fff6c0'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 0.8; ctx.stroke(); }
  ctx.restore();
}
// ---- Tumbleweed: a rolling, hopping ball of twigs that kicks up dust
function fxTumble(q) {
  const a = Math.min(1, q.life / 0.4), r = q.r, sp = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / sp, uy = q.vy / sp, hop = Math.abs(Math.sin(q.rot * 0.8)) * r * 0.3, cy = q.y - r * 0.55 - hop;
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(20,10,30,.22)'; ell(ctx, q.x, q.y + r * 0.35, r * (0.95 - hop / r * 0.6), r * 0.24); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const ph = (G.t * 2.4 + i * 0.25 + q.id * 0.37) % 1, d = r * (0.8 + ph * 1.9), pr = r * 0.32 * (1 - ph), sw = Math.sin(i * 2.1), x = q.x - ux * d - uy * sw * r * 0.35, y = q.y + r * 0.3 - uy * d + ux * sw * r * 0.2 - ph * r * 0.4;
    if (pr < 1) continue;
    circ(ctx, x, y, pr + 1.5); ctx.fillStyle = hexA(FXI, 0.7 * (1 - ph)); ctx.fill(); circ(ctx, x, y, pr); ctx.fillStyle = '#e8d2a8'; ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
  for (let sd = -1; sd <= 1; sd += 2) { const ox = -uy * r * 0.55 * sd, oy = ux * r * 0.55 * sd; ctx.moveTo(q.x + ox - ux * r * 1.15, cy + oy - uy * r * 1.15); ctx.lineTo(q.x + ox - ux * r * 2.1, cy + oy - uy * r * 2.1); }
  ctx.stroke();
  ctx.save(); ctx.translate(q.x, cy);
  circ(ctx, 0, 0, r); ctx.fillStyle = '#9a7040'; ctx.fill();
  ctx.rotate(q.rot);
  ctx.strokeStyle = FXI; ctx.lineWidth = 1.7; ctx.beginPath(); for (let i = 0; i < 7; i++) { const an = i * 0.9; ctx.moveTo(Math.cos(an) * r * 0.86, Math.sin(an) * r * 0.86); ctx.lineTo(Math.cos(an + 0.25) * r * 1.2, Math.sin(an + 0.25) * r * 1.2); } ctx.stroke();
  // a tangle: arcs on scattered centres and a few straight twigs across, each with ink under it
  for (let i = 0; i < 9; i++) { const ca = i * 2.4, cd = r * (0.12 + 0.24 * fxH(i, 7)), rr = r * (0.3 + 0.36 * fxH(i + 4, 7)); ctx.beginPath(); ctx.arc(Math.cos(ca) * cd, Math.sin(ca) * cd, rr, i * 1.7, i * 1.7 + 2 + 1.6 * fxH(i + 8, 7)); ctx.strokeStyle = FXI; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = i % 3 ? '#e6c088' : '#f2d8a4'; ctx.lineWidth = 1.2; ctx.stroke(); }
  for (let i = 0; i < 3; i++) { const an = i * 2.1 + 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.8, Math.sin(an) * r * 0.8); ctx.lineTo(Math.cos(an + 2.5) * r * 0.75, Math.sin(an + 2.5) * r * 0.75); ctx.strokeStyle = FXI; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = '#d2a468'; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.rotate(-q.rot);
  circ(ctx, 0, 0, r); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, -2.6, -1.7); ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;
}
// ---- Moonbeam and Starfall: the mark on the ground while the beam gathers...
function fxMoonTele(q) {
  if (q.t < 0) return;
  const f = clamp(q.t / q.T, 0, 1), r = q.rad, ry = r * 0.55, col = q.star ? '#ffe9a8' : '#cfe6ff';
  ctx.fillStyle = hexA(col, 0.07 + 0.13 * f); ell(ctx, q.x, q.y, r, ry); ctx.fill();
  ctx.setLineDash([6, 5]); ctx.lineDashOffset = -G.t * 26; ell(ctx, q.x, q.y, r, ry); ctx.strokeStyle = 'rgba(42,22,48,.55)'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.setLineDash([]);
  const rr = 1.7 - 0.7 * f; ell(ctx, q.x, q.y, r * rr, ry * rr); ctx.strokeStyle = hexA('#ffffff', 0.25 + 0.6 * f); ctx.lineWidth = 1 + 2 * f; ctx.stroke();
  ctx.fillStyle = hexA('#ffffff', 0.3 + 0.6 * f);
  for (let i = 0; i < 4; i++) { const ph = (G.t * 2.2 + i * 0.25) % 1, an = i * 1.57 + q.x, d0 = r * (1.5 - ph * 1.1), c = Math.cos(an), s = Math.sin(an) * 0.55; ctx.beginPath(); ctx.moveTo(q.x + c * d0 - s * 1.6, q.y + s * d0 + c * 1.6); ctx.lineTo(q.x + c * (d0 - 11), q.y + s * (d0 - 11)); ctx.lineTo(q.x + c * d0 + s * 1.6, q.y + s * d0 - c * 1.6); ctx.closePath(); ctx.fill(); }
  const m = 5 + 6 * eBack(f);
  if (q.star) { fxStar4(q.x, q.y, m + 2.2, G.t * 3); ctx.fillStyle = FXI; ctx.fill(); fxStar4(q.x, q.y, m, G.t * 3); ctx.fillStyle = '#fff6d0'; ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(q.x, q.y, m, -1.35, 1.35); ctx.arc(q.x - m * 0.5, q.y, m * 0.86, 1.15, -1.15, true); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// ...and the strike: a dark column, then white, slamming into the ground and narrowing; a burst, a ring, shards thrown up
function fxBeam(f, a) {
  const k = 1 - a, r = f.r, col = f.star ? '#ffd66b' : '#9cc6ff', pale = f.star ? '#fff3c4' : '#e6f2ff', H = 460, tx = f.star ? 130 : 0, sd = (f.x * 13 + f.y * 7) % 97;
  ctx.lineJoin = 'round';
  if (k < 0.55) {
    const w = r * (f.star ? 0.26 : 0.4) * (k < 0.12 ? 1 : 1 - eOut((k - 0.12) / 0.43)), wt = w * 0.5;   // a falling star's streak is thinner: Starfall drops many at once
    if (w > 0.6) {
      ctx.beginPath(); ctx.moveTo(f.x - w, f.y); ctx.lineTo(f.x + tx - wt, f.y - H); ctx.lineTo(f.x + tx + wt, f.y - H); ctx.lineTo(f.x + w, f.y); ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2.2; ctx.stroke();   // the dark frame is the burst on the ground only; a dark column read as a slab
      { ctx.beginPath(); ctx.moveTo(f.x - w * 0.55, f.y); ctx.lineTo(f.x + tx - wt * 0.55, f.y - H); ctx.lineTo(f.x + tx + wt * 0.55, f.y - H); ctx.lineTo(f.x + w * 0.55, f.y); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    }
  }
  if (k > 0.3) { ell(ctx, f.x, f.y, r * 0.9, r * 0.5); ctx.strokeStyle = hexA(col, (1 - k) * 0.7); ctx.lineWidth = 2; ctx.stroke(); }   // the ring it leaves on the ground for a moment
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.6);
  const rr = r * (0.3 + 1.15 * eOut(k * 2.2)), lw = a * a * r * 0.2 + 1, al = Math.min(1, a * 1.6);
  circ(ctx, 0, 0, rr); ctx.strokeStyle = hexA(FXI, al); ctx.lineWidth = lw + 3.2; ctx.stroke(); ctx.strokeStyle = hexA('#ffffff', al); ctx.lineWidth = lw; ctx.stroke();
  if (k < 0.34) { const kk = k / 0.34, R = r * (f.star ? 0.42 + 0.5 * eOut(kk * 1.6) : 0.5 + 0.7 * eOut(kk * 1.6)); fxSpike(0, 0, R, 9, sd, sd); ctx.fillStyle = k < 0.07 ? FXI : kk < 0.6 ? '#ffffff' : pale; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2.4; ctx.stroke(); }
  ctx.restore();
  ctx.globalAlpha = Math.min(1, a * 2.2);
  for (let i = 0; i < 6; i++) {
    const an = sd + i * 1.05, d = r * (0.4 + 0.95 * eOut(k * 1.4)) * (0.7 + 0.5 * fxH(i, sd)), z = Math.sin(Math.PI * Math.min(1, k * 1.3)) * r * 0.9 * (0.4 + 0.7 * fxH(i + 5, sd)), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6 - z;
    if (f.star) { fxStar4(x, y, 5.5, k * 9 + i); ctx.fillStyle = FXI; ctx.fill(); fxStar4(x, y, 3.6, k * 9 + i); ctx.fillStyle = i % 2 ? '#ffffff' : '#ffd66b'; ctx.fill(); }
    else { ctx.save(); ctx.translate(x, y); ctx.rotate(k * 10 + i); ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(2.4, 0); ctx.lineTo(0, 5); ctx.lineTo(-2.4, 0); ctx.closePath(); ctx.fillStyle = i % 2 ? '#ffffff' : '#bcd8ff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
}
// the pool an Eclipse beam leaves: still water with a moon in it
function fxMoonPool(z, a) {
  const r = z.r, ry = r * 0.55;
  ctx.globalAlpha = a * 0.85; ctx.fillStyle = 'rgba(150,200,255,.2)'; ell(ctx, z.x, z.y, r, ry); ctx.fill();
  ctx.setLineDash([7, 6]); ctx.lineDashOffset = G.t * 8; ell(ctx, z.x, z.y, r, ry); ctx.strokeStyle = 'rgba(42,22,48,.4)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  const rp = (G.t * 0.5 + z.max) % 1; ell(ctx, z.x, z.y, r * rp, ry * rp); ctx.strokeStyle = hexA('#e6f2ff', 0.6 * (1 - rp)); ctx.lineWidth = 1.4; ctx.stroke();
  ctx.globalAlpha = a * 0.6; ctx.beginPath(); ctx.arc(z.x, z.y, 7, -1.35, 1.35); ctx.arc(z.x - 3.5, z.y, 6, 1.15, -1.15, true); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.globalAlpha = 1;
}
// ---- Hedgehog Quills and Quill Storm: a banded quill with a dark tip and a streak behind it
PROJ_DRAW.quill = (q) => {
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-21, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -2.6); ctx.lineTo(-9, 0); ctx.lineTo(-7, 2.6); ctx.closePath(); ctx.fillStyle = '#f4e6c8'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke();
  tri(ctx, 11, 0, 4.6, -1, 4.6, 1); ctx.fillStyle = FXI; ctx.fill();
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-4.2, -1.9, 3, 3.8);
  if (q.burst) { circ(ctx, -8.5, 0, 2.2); ctx.fillStyle = '#ffb040'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
};
// ---- Barn Owl and Parliament of Owls
function drawOwls() {
  ctx.lineJoin = 'round';
  for (const o of G.owls) {
    if (!inView(o.x, o.y, 70)) continue;
    const dive = o.m === 'dive';
    ctx.fillStyle = 'rgba(20,10,30,.2)'; ell(ctx, o.x, o.y + 56, dive ? 12 : 9, 3.2); ctx.fill();
    if (dive) {   // the smear it leaves as it stoops
      const dx = o.x - o.sx, dy = o.y - o.sy, l = Math.hypot(dx, dy) || 1, L = Math.min(l, 80), nx = -dy / l * 8, ny = dx / l * 8;
      ctx.beginPath(); ctx.moveTo(o.x - dx / l * L, o.y - dy / l * L); ctx.lineTo(o.x + nx, o.y + ny); ctx.lineTo(o.x - nx, o.y - ny); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); ctx.strokeStyle = 'rgba(42,22,48,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    const flap = dive ? 0 : Math.sin(G.t * 14 + o.a) * 0.9;
    ctx.save(); ctx.translate(o.x, o.y);
    if (dive) { ctx.rotate(Math.atan2(o.ty - o.sy, o.tx - o.sx) + Math.PI / 2); ctx.scale(0.86, 1.25); } else ctx.translate(0, Math.sin(G.t * 5 + o.a) * 1.5);
    for (let sd = -1; sd <= 1; sd += 2) {
      ctx.save(); ctx.scale(sd, 1); ctx.rotate(dive ? 1.05 : -0.25 - flap * 0.5);
      ctx.beginPath(); ctx.moveTo(3, -3); ctx.quadraticCurveTo(14, -7, 22, -1); ctx.quadraticCurveTo(17, 1, 19, 4); ctx.quadraticCurveTo(13, 3, 12, 6); ctx.quadraticCurveTo(7, 4, 3, 5); ctx.closePath(); ctx.fillStyle = '#c89a68'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -2); ctx.quadraticCurveTo(14, -3.5, 19, -0.5); ctx.strokeStyle = 'rgba(255,246,234,.75)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }
    ell(ctx, 0, 2, 7.5, 9.5); ctx.fillStyle = '#d8b088'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(42,22,48,.5)'; circ(ctx, -2.5, 6, 0.8); ctx.fill(); circ(ctx, 2.5, 6.6, 0.8); ctx.fill(); circ(ctx, 0, 8.6, 0.8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -7.5); ctx.bezierCurveTo(-9, -10.5, -9, 3, 0, 4.5); ctx.bezierCurveTo(9, 3, 9, -10.5, 0, -7.5); ctx.closePath(); ctx.fillStyle = '#fff6ea'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = FXI; circ(ctx, -2.8, -2.4, 1.7); ctx.fill(); circ(ctx, 2.8, -2.4, 1.7); ctx.fill();
    ctx.fillStyle = '#ffffff'; circ(ctx, -3.2, -2.9, 0.6); ctx.fill(); circ(ctx, 2.4, -2.9, 0.6); ctx.fill();
    tri(ctx, -1.1, 0.2, 1.1, 0.2, 0, 2.6); ctx.fillStyle = '#e8a040'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
  }
}
// ---- Sprout Sentry and Elder Sentinel: a sapling that springs up, swells before each shot and kicks back as it fires
function drawSentries() {
  ctx.lineJoin = 'round';
  for (const q of G.sentries) {
    if (!inView(q.x, q.y, 50)) continue;
    const grow = eBack((G.t - q.born) / 0.45), fade = Math.min(1, q.life / 0.5), sh = G.t - (q.shot || -9), rc = sh < 0.2 ? 1 - sh / 0.2 : 0, s = grow * (q.elder ? 1.5 : 1.05), ch = q.fireT < 0.25 ? 1 - Math.max(0, q.fireT) / 0.25 : 0;
    if (s < 0.03) continue;
    ctx.globalAlpha = fade; ctx.save(); ctx.translate(q.x, q.y);
    ctx.fillStyle = 'rgba(20,10,30,.25)'; ell(ctx, 0, 1, 11 * s, 3.6 * s); ctx.fill();
    ctx.scale(s * (1 + 0.16 * rc), s * (1 - 0.2 * rc) * (0.6 + 0.4 * fade));
    ell(ctx, 0, 0, 8.5, 3.2); ctx.fillStyle = '#7a5638'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = '#a87a50'; circ(ctx, -5, 0.6, 1.3); ctx.fill(); circ(ctx, 4.6, 1, 1.1); ctx.fill();
    ctx.rotate(Math.sin(G.t * 2.4 + q.x) * 0.06 + (1 - fade) * 0.5);
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2.5, -8, 0, -16); ctx.strokeStyle = FXI; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = q.elder ? '#4a8a4a' : '#6fbf5a'; ctx.lineWidth = 2.6; ctx.stroke();
    for (let sd = -1; sd <= 1; sd += 2) {
      ctx.save(); ctx.translate(sd, sd > 0 ? -13 : -10.5); ctx.rotate(sd * (0.5 * rc - 0.25 - 0.3 * ch));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 5, -5.5, sd * 11.5, -1); ctx.quadraticCurveTo(sd * 5, 3.2, 0, 0); ctx.closePath(); ctx.fillStyle = q.elder ? '#3f8a55' : '#7fd46e'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sd * 1.5, -0.3); ctx.lineTo(sd * 8.5, -1); ctx.strokeStyle = 'rgba(42,22,48,.45)'; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.restore();
    }
    const pu = 1 + 0.1 * Math.sin(G.t * 6 + q.x) + 0.4 * ch - 0.3 * rc;
    if (q.elder) for (let sd = -1; sd <= 1; sd += 2) { circ(ctx, sd * 6.5, -18.5, 2.9 * pu); ctx.fillStyle = '#c8ff8c'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.2; ctx.stroke(); }
    circ(ctx, 0, -19.5, 4.2 * pu); ctx.fillStyle = '#c8ff8c'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; circ(ctx, -1, -20.5, 1.5 * pu); ctx.fill();
    if (rc > 0.35) { fxStar4(0, -19.5, 8 * rc + 1.6, 0.4); ctx.fillStyle = FXI; ctx.fill(); fxStar4(0, -19.5, 8 * rc, 0.4); ctx.fillStyle = '#ffffff'; ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
PROJ_DRAW.sapseed = (q) => {
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.vy, q.vx));
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-17, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6.5, 0); ctx.quadraticCurveTo(2, -4.4, -4, -2.6); ctx.lineTo(-7.5, 0); ctx.lineTo(-4, 2.6); ctx.quadraticCurveTo(2, 4.4, 6.5, 0); ctx.closePath(); ctx.fillStyle = '#a6e36b'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke();
  ell(ctx, 1.5, 0, 2.4, 1.4); ctx.fillStyle = '#f0ffd8'; ctx.fill();
  ctx.restore();
};

// ================= the four realm abilities =================
// ---- Puffcap Burst: a puffball swells out of the ground in a blink, then bursts
FX2.puffpop = (f, a) => {
  const k = 1 - a, r = f.r, sd = (f.x * 13 + f.y * 7) % 97;
  ctx.lineJoin = 'round';
  if (k < 0.3) {
    const g = k / 0.3, br = r * 0.4 * eBack(g), wob = 1 + 0.09 * Math.sin(g * 30);
    if (br < 1) return;
    ctx.fillStyle = 'rgba(20,10,30,.25)'; ell(ctx, f.x, f.y + 3, br * 0.9, br * 0.3); ctx.fill();
    ctx.beginPath(); ctx.rect(f.x - br * 0.22, f.y - br * 0.5, br * 0.44, br * 0.56); ctx.fillStyle = '#e8f6ea'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.5; ctx.stroke();
    ell(ctx, f.x, f.y - br * 0.95, br * wob, br * 0.86 / wob); ctx.fillStyle = '#8ee8cc'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ell(ctx, f.x - br * 0.3, f.y - br * 1.25, br * 0.4, br * 0.22, -0.4); ctx.fill();
    ctx.fillStyle = '#d8fff0'; for (let i = 0; i < 3; i++) { circ(ctx, f.x + (i - 1) * br * 0.45, f.y - br * (0.75 + (i % 2) * 0.3), br * 0.13); ctx.fill(); }
    return;
  }
  const g = (k - 0.3) / 0.7, by = f.y - r * 0.3, rr = r * (0.3 + 0.95 * eOut(g * 2)), lw = (1 - g) * (1 - g) * r * 0.16 + 1, al = Math.min(1, (1 - g) * 1.8);
  ell(ctx, f.x, f.y, rr, rr * 0.65); ctx.strokeStyle = hexA(FXI, al); ctx.lineWidth = lw + 3; ctx.stroke(); ctx.strokeStyle = hexA(g < 0.3 ? '#ffffff' : '#8ee8cc', al); ctx.lineWidth = lw; ctx.stroke();
  for (let i = 0; i < 4 && g < 0.7; i++) { const an = sd + 0.6 + i * 1.57, d = r * (0.3 + 0.8 * eOut(g * 1.5)), x = f.x + Math.cos(an) * d, y = by + Math.sin(an) * d * 0.7 - Math.sin(Math.PI * Math.min(1, g * 1.4)) * r * 0.3; ctx.beginPath(); ctx.arc(x, y, 5.5, an + g * 6, an + g * 6 + 1.9); ctx.strokeStyle = FXI; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#8ee8cc'; ctx.lineWidth = 1.5; ctx.stroke(); }
  if (g < 0.4) { const kk = g / 0.4; fxSpike(f.x, by, r * (0.32 + 0.4 * eOut(kk * 1.5)), 9, sd, sd); ctx.fillStyle = g < 0.07 ? FXI : kk < 0.6 ? '#ffffff' : '#8ee8cc'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2.2; ctx.stroke(); }
  for (let i = 0; i < 9; i++) {
    const an = sd + i * 0.7, d = r * (0.3 + 0.85 * eOut(g * 1.6)) * (0.6 + 0.6 * fxH(i, sd)), z = Math.sin(Math.PI * Math.min(1, g * 1.2)) * r * 0.4 * fxH(i + 4, sd), pr = (3.6 - 2.6 * g) * (0.7 + 0.6 * fxH(i + 8, sd)), x = f.x + Math.cos(an) * d, y = by + Math.sin(an) * d * 0.7 - z;
    if (pr < 0.8) continue;
    circ(ctx, x, y, pr + 1.2); ctx.fillStyle = FXI; ctx.fill(); circ(ctx, x, y, pr); ctx.fillStyle = i % 2 ? '#d8fff0' : '#8ee8cc'; ctx.fill();
  }
};
// the cloud it leaves: a dashed edge and a thin ring of small puffs, so the middle stays clear
function fxPuffZone(z, a) {
  const r = z.r, ry = r * 0.6, tk = clamp(z.tick / 0.3, 0, 1);
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(140,240,210,.07)'; ell(ctx, z.x, z.y, r, ry); ctx.fill();
  ctx.setLineDash([5, 7]); ctx.lineDashOffset = G.t * 10; ell(ctx, z.x, z.y, r, ry); ctx.strokeStyle = 'rgba(42,22,48,.4)'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(142,232,204,.6)'; ctx.lineWidth = 1.1; ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 6; i++) { const an = i * 1.047 + z.max * 3 + G.t * 0.25; ctx.fillStyle = i % 2 ? 'rgba(140,240,210,.13)' : 'rgba(220,255,240,.1)'; circ(ctx, z.x + Math.cos(an) * r * 0.8, z.y + Math.sin(an) * ry * 0.8, r * 0.13 * (1 + 0.2 * Math.sin(G.t * 2 + i))); ctx.fill(); }
  if (tk > 0.05) { ell(ctx, z.x, z.y, r * (0.45 + 0.5 * tk), ry * (0.45 + 0.5 * tk)); ctx.strokeStyle = hexA('#d8fff0', tk * 0.8); ctx.lineWidth = 1 + 2 * tk; ctx.stroke(); }
  ctx.fillStyle = 'rgba(190,255,235,.9)';
  for (let i = 0; i < 8; i++) { const an = i * 2.1 + G.t * (0.4 + (i % 3) * 0.25), d = r * (0.2 + (i % 5) * 0.15); circ(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.6 - ((G.t * 14 + i * 9) % 20), 1.5); ctx.fill(); }
  ctx.globalAlpha = 1;
}
// ---- Fairy Ring: mushrooms pop up one after another and dance; glitter and notes inside
function fxFairy(z, a) {
  const r = z.r, ry = r * 0.6, age = z.max - z.life, out = Math.min(1, z.life / 0.35), n = Math.min(22, Math.max(8, Math.round(r / 9)));
  ctx.globalAlpha = a * 0.6; ctx.fillStyle = 'rgba(255,140,220,.13)'; ell(ctx, z.x, z.y, r, ry); ctx.fill();
  ctx.globalAlpha = a; ctx.lineJoin = 'round';
  ctx.setLineDash([4, 6]); ctx.lineDashOffset = -G.t * 20; ell(ctx, z.x, z.y, r * 0.9, ry * 0.9); ctx.strokeStyle = 'rgba(42,22,48,.35)'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,200,240,.7)'; ctx.lineWidth = 1.1; ctx.stroke(); ctx.setLineDash([]);
  if (age < 0.3) { const g = age / 0.3, q = 0.4 + 0.75 * eOut(g); ell(ctx, z.x, z.y, r * q, ry * q); ctx.strokeStyle = hexA('#ffffff', 1 - g); ctx.lineWidth = 5 * (1 - g) + 1; ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const an = i * 0.9 + G.t * 1.4, d = r * (0.25 + 0.45 * fxH(i, 3)), tw = 0.5 + 0.5 * Math.sin(G.t * 6 + i * 1.7); fxStar4(z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.6 - 8, 1.6 + 3.2 * tw, 0); ctx.fillStyle = i % 2 ? '#fff6c0' : '#ffd0f0'; ctx.fill(); }
  for (let i = 0; i < 3; i++) { const ph = (G.t * 0.7 + i / 3) % 1; ctx.globalAlpha = a * (1 - ph); fxNote(z.x + (i - 1) * r * 0.4 + Math.sin(G.t * 2 + i) * 5, z.y - 10 - ph * 30, 1, i % 2 ? '#ffd0f0' : '#fff6c0'); }
  ctx.globalAlpha = a;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const an = i * TAU / n + z.max, sy = Math.sin(an);
    if ((sy < 0) !== (pass === 0)) continue;
    const pop = eBack((age - i * 0.02) / 0.22) * out;
    if (pop <= 0.03) continue;
    const bt = G.t * 7 + i * 1.57, s = pop * (i % 3 === 0 ? 1.15 : 0.95);
    ctx.save(); ctx.translate(z.x + Math.cos(an) * r, z.y + sy * ry + 3 - Math.abs(Math.sin(bt)) * 4 * pop); ctx.rotate(Math.sin(bt) * 0.18); ctx.scale(s, s);
    ctx.beginPath(); ctx.rect(-1.8, -6, 3.6, 6.5); ctx.fillStyle = '#fff3e0'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6.5, -5); ctx.quadraticCurveTo(-6, -12.5, 0, -12.5); ctx.quadraticCurveTo(6, -12.5, 6.5, -5); ctx.closePath(); ctx.fillStyle = i % 2 ? '#ff8ac8' : '#c070ff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; circ(ctx, -2.4, -8.4, 1.2); ctx.fill(); circ(ctx, 2.6, -9.6, 1); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
// ---- Gravity Bloom: arms that wind faster and faster, streaks falling in, and a flower at its heart that swells until it pops
function fxGrav(z, a) {
  const k = 1 - z.life / z.max, r = z.r, ry = r * 0.6, sp = G.t * (3 + 5 * k);
  ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#3a1a70'; ell(ctx, z.x, z.y, r * 0.55, ry * 0.55); ctx.fill();
  ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.setLineDash([4, 7]); ctx.lineDashOffset = G.t * 30; ell(ctx, z.x, z.y, r, ry); ctx.strokeStyle = 'rgba(42,22,48,.45)'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(196,138,255,.65)'; ctx.lineWidth = 1.1; ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    for (let j = 0; j <= 18; j++) { const t = j / 18, an = i * TAU / 4 - sp + t * 3.2, rr = r * (1 - t) * 0.78, x = z.x + Math.cos(an) * rr, y = z.y + Math.sin(an) * rr * 0.6; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = 'rgba(42,22,48,.5)'; ctx.lineWidth = 4.6; ctx.stroke(); ctx.strokeStyle = i % 2 ? '#ff8ae6' : '#b070ff'; ctx.lineWidth = 2.2; ctx.stroke();
  }
  for (let i = 0; i < 8; i++) { const ph = (G.t * (1.4 + k) + i * 0.125 + fxH(i, 5)) % 1, an = i * 0.785 + z.max * 5, d0 = r * (1.05 - ph * 0.85), d1 = d0 - r * 0.2, c = Math.cos(an), s = Math.sin(an) * 0.6; ctx.beginPath(); ctx.moveTo(z.x + c * d0, z.y + s * d0); ctx.lineTo(z.x + c * d1, z.y + s * d1); ctx.strokeStyle = hexA('#ffffff', 0.25 + 0.6 * ph); ctx.lineWidth = 1 + 1.6 * ph; ctx.stroke(); }
  const rp = 1 - (G.t * 1.3) % 1; ell(ctx, z.x, z.y, r * rp, ry * rp); ctx.strokeStyle = hexA('#ff8ae6', 0.5 * (1 - rp) + 0.1); ctx.lineWidth = 1.6; ctx.stroke();
  const R = (6 + 7 * k) * (1 + 0.08 * Math.sin(G.t * 12)), cx = z.x + (k > 0.72 ? Math.sin(G.t * 70) * 1.6 : 0), cy = z.y - 6, hot = k > 0.85 && Math.sin(G.t * 40) > 0;
  for (let sd = -1; sd <= 1; sd += 2) { ell(ctx, cx + sd * (R + 3), cy + 5, 6.5, 2.6, sd * 0.5); ctx.fillStyle = '#40d090'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.2; ctx.stroke(); }
  for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + sp * 0.3; ell(ctx, cx + Math.cos(an) * R * 0.75, cy + Math.sin(an) * R * 0.75, R * 0.62, R * 0.4, an); ctx.fillStyle = hot ? '#ffffff' : '#ff5ad8'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.stroke(); }
  circ(ctx, cx, cy, R * 0.5); ctx.fillStyle = '#ffe6fa'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.globalAlpha = 1;
}
// ---- Resonant Chord: a flash at the fox, three rings out fast, a rippling ring of sound and notes flung with it
FX2.chord = (f, a) => {
  const k = 1 - a, R = f.r, y0 = f.y + 8, al = Math.min(1, a * 1.8);
  ctx.lineJoin = 'round';
  for (let i = 2; i >= 0; i--) { const t = eOut(k * 1.8 - i * 0.16); if (t <= 0) continue; const rr = R * t, lw = (1 - k) * (11 - i * 3) + 1; ell(ctx, f.x, y0, rr, rr * 0.8); ctx.strokeStyle = hexA(FXI, al * 0.8); ctx.lineWidth = lw + 3; ctx.stroke(); ctx.strokeStyle = hexA(i ? '#ffb070' : k < 0.3 ? '#ffffff' : '#ffd04a', al); ctx.lineWidth = lw; ctx.stroke(); }
  if (k < 0.8) { const rr = R * eOut(k * 1.8) * 0.86, amp = 5 * (1 - k); ctx.beginPath(); for (let j = 0; j <= 48; j++) { const an = j * TAU / 48, q = rr + Math.sin(an * 12 + G.t * 30) * amp, x = f.x + Math.cos(an) * q, y = y0 + Math.sin(an) * q * 0.8; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = hexA('#fff4c0', a); ctx.lineWidth = 1.6; ctx.stroke(); }
  if (k < 0.6) { const kk = k / 0.6, rr = R * eOut(k * 1.8); ctx.save(); ctx.translate(f.x, y0); ctx.scale(1, 0.8); for (let i = 0; i < 14; i++) { fxWedge(0, 0, i * TAU / 14 + 0.1, rr * 1.03, rr * 1.03 + R * 0.16 * (1 - kk), 3.4 * (1 - kk) + 0.5); ctx.fillStyle = i % 2 ? '#ffffff' : '#ffd04a'; ctx.fill(); ctx.strokeStyle = hexA(FXI, 1 - kk); ctx.lineWidth = 1.3; ctx.stroke(); } ctx.restore(); }
  if (k < 0.2) { const g = k / 0.2; fxSpike(f.x, f.y, 22 * (0.7 + 0.9 * eOut(g)), 9, 2, 0.3); ctx.fillStyle = k < 0.05 ? FXI : '#ffffff'; ctx.fill(); ctx.strokeStyle = FXI; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.globalAlpha = Math.min(1, a * 2.2);
  const up = Math.sin(Math.PI * Math.min(1, k * 1.4)) * 14, d = R * (0.2 + 0.7 * eOut(k * 1.6)), ns = 1.25 * eBack(k * 4);
  for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3; fxNote(f.x + Math.cos(an) * d, y0 + Math.sin(an) * d * 0.8 - up, ns, i % 2 ? '#ffd04a' : '#fff4c0'); }
  ctx.globalAlpha = 1;
};
// light for the effects in this file (called from drawGlows)
function fxGlows2() {
  for (const f of G.fx) {
    const a = f.life / f.max;
    if (f.k === 'beam') { if (a > 0.55) glowAt(f.star ? '#ffe28a' : '#bfe0ff', f.x, f.y, f.r * 3.4, (a - 0.55) * 2.2); }
    else if (f.k === 'chord') { if (a > 0.7) glowAt('#ffe28a', f.x, f.y, 130, (a - 0.7) * 3); }
    else if (f.k === 'heat') { if (a > 0.5) glowAt('#ffc24a', f.x, f.y, f.r * 1.3, (a - 0.5) * 0.7); }
    else if (f.k === 'puffpop') { if (a < 0.7 && a > 0.5) glowAt('#8ee8cc', f.x, f.y, f.r * 2, (a - 0.5) * 4); }
    else if (f.k === 'muzzle') glowAt(f.col, f.x, f.y, f.r * 3, a * 0.7);
  }
  for (const q of G.sentries) if (inView(q.x, q.y, 30)) glowAt('#c8ff8c', q.x, q.y - 19 * (q.elder ? 1.5 : 1), 24, 0.45);
  for (const z of G.zones) if (z.k === 'grav') glowAt('#d08aff', z.x, z.y - 6, 40 + 40 * (1 - z.life / z.max), 0.5);
}
