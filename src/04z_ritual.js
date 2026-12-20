// ---------- The Moonwell ritual (Dec 17, 2026) ----------
// Ben: "What if we simplified it to one click. What if you entered the pool, met with Kyu and choose plant. Then you
// would get a selection of how many seeds you want to plant and how many moonpetals to spend. It would then randomly
// place seeds and ground from various biomes and you would see an animation where you expell a bunch of moonpetals
// and they build up your forest and creatures start coming out of the well and running in."
// And a Customize section: a slider for each ground type (its share of what gets laid), one from even to sporadic
// (how the moonpetals are shared out), one from small to large patches, one from irregular ground to perfect circles.
//
// ritPlan() decides everything from one seed number; ritStart() pays for it, keeps the list of what was bought in the
// save (so nothing is lost if the game closes during the show) and plays it out; ritUpdate() and drawRitual() are the show.
const RIT_DEF = { even: 0.3, batch: 0.45, round: 0.35 };   // 0 to 1: even to sporadic; small to large; irregular to circles
const RIT_LAY = (R) => Math.round((30 + R * R * 0.012) / 5) * 5;   // moonpetals to lay a patch of ground of radius R
const ritMaxLay = (budget) => clamp(6 + Math.floor((budget - 6000) / 2500), 6, 36);   // patches of ground one planting may lay: six, more only for very large spends
function ritMix() {
  const W = wg(), m = W.mix || (W.mix = {});
  for (const k in RIT_DEF) if (typeof m[k] !== 'number') m[k] = RIT_DEF[k];
  m.soil = m.soil || {}; for (const k of wgSoils()) if (typeof m.soil[k] !== 'number') m.soil[k] = 50;
  return m;
}
function ritMixReset() { delete wg().mix; return ritMix(); }
// each ground type's share of what gets laid, out of 1
function ritSoilPct(m) {
  const S = wgSoils(), out = {}; let tot = 0;
  for (const k of S) tot += Math.max(0, m.soil[k] || 0);
  for (const k of S) out[k] = tot > 0 ? Math.max(0, m.soil[k] || 0) / tot : 1 / S.length;
  return out;
}
// Heartseeds you may plant here: all of them, but one is kept back until Kyu has shown you the Heart Tree
function ritMaxSeeds() { return Math.max(0, totemsHeld() - (tutOn() && !tutDone('tree') ? 1 : 0)); }
const ritGrowCost = (st) => (st >= STAGE_AT.length - 1 ? 0 : st < WG_COST.length ? WG_COST[st] : Math.round(WG_COST[WG_COST.length - 1] * Math.pow(1.6, st - WG_COST.length + 1)));

function ritPlan(nSeeds, budget, seed) {
  const R = mkRng(seed || 1), m = ritMix(), W = wg(), bound = wgBound();
  const P = wgPockets().map((q) => ({ x: q.x, y: q.y, r: q.start ? q.r : WG.tr }));
  const litD = (x, y) => { let d = 1e9; for (const q of P) d = Math.min(d, Math.hypot(x - q.x, y - q.y) - q.r); return d; };
  const plan = { seeds: [], patches: [], grows: [], spent: 0, budget };
  // totems: out in the gloom, just past the edge of the light, spread round the grove
  const tots = W.totems.map((t) => ({ x: t.x, y: t.y }));
  for (let s = 0; s < nSeeds; s++) {
    let best = null, bs = -1e9;
    for (let k = 0; k < 28; k++) {
      const a = R() * 6.2832; let hit = null;
      for (let d = 200; d <= bound; d += 18) {
        const x = WG.x + Math.cos(a) * d, y = WG.y + Math.sin(a) * d * 0.92, e = litD(x, y);
        if (e >= 50 && !tots.some((t) => Math.hypot(t.x - x, t.y - y) < 190)) { hit = { x: Math.round(x), y: Math.round(y) }; break; }
      }
      if (!hit) continue;
      const sc = tots.length ? Math.min(...tots.map((t) => Math.hypot(t.x - hit.x, t.y - hit.y))) - Math.hypot(hit.x - WG.x, hit.y - WG.y) * 0.45 : 1000 - Math.abs(Math.sin(a)) * 300;
      if (sc > bs) { bs = sc; best = hit; }
    }
    if (!best) break;
    plan.seeds.push(best); tots.push(best); P.push({ x: best.x, y: best.y, r: WG.tr });
  }
  // ground: patches on lit earth, clear of the pool, the totems and each other
  const old = wgGroves().map((g) => ({ g, x: g.cx, y: g.cy, R: Math.sqrt(g.area / Math.PI), stage: g.stage }));
  const occ = old.map((o) => ({ x: o.x, y: o.y, R: o.R }));
  const pct = ritSoilPct(m), soils = Object.keys(pct), ir = 1 - m.round;
  const pickSoil = () => { let u = R(); for (const k of soils) { u -= pct[k]; if (u <= 0) return k; } return soils[soils.length - 1]; };
  let left = Math.max(0, Math.floor(budget)), lay = left * (old.length ? 0.22 : 0.35), miss = 0;   // most of the moonpetals go to growth: that is the part worth watching
  const maxLay = ritMaxLay(left);
  while (plan.patches.length < maxLay && miss < 4) {
    let Rr = Math.max(40, lerp(40, 104, m.batch) * (0.82 + 0.36 * R()) * Math.pow(0.8, miss)), cost = RIT_LAY(Rr);   // no room for one this big: try a smaller one
    if (!old.length && !plan.patches.length) {   // an empty grove always gets its first patch if you can pay for the smallest one
      if (cost > left * 0.45) { Rr = clamp(Math.sqrt(Math.max(0, left * 0.45 - 30) / 0.012), 40, Rr); cost = RIT_LAY(Rr); }
      lay = Math.max(lay, cost);
    }
    if (cost > lay || cost > left) break;
    // its outline first (around 0,0), so the whole shape can be checked against the light, not just its middle
    const ph = [R() * 6.28, R() * 6.28, R() * 6.28], st = 1 + ir * 0.3 * (R() * 2 - 1), rot = R() * 3.1416, cr = Math.cos(rot), sr = Math.sin(rot), N = 22, off = []; let Re = 0;
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.2832, w = 1 + ir * 0.28 * (Math.sin(a * 2 + ph[0]) * 0.55 + Math.sin(a * 3 + ph[1]) * 0.4 + Math.sin(a * 5 + ph[2]) * 0.22);
      const x = Math.cos(a) * Rr * w * st, y = Math.sin(a) * Rr * w / st; off.push({ x: x * cr - y * sr, y: x * sr + y * cr }); Re = Math.max(Re, Math.hypot(x, y));
    }
    let spot = null;
    for (let k = 0; k < 90 && !spot; k++) {
      const q = P[Math.floor(R() * P.length)], a = R() * 6.2832, d = Math.sqrt(R()) * Math.max(10, q.r - Rr * 0.5), x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d;
      if (litD(x, y) + Rr * 0.8 > -8) continue;
      if (Math.hypot(x - WG.x, y - WG.y) < 122 + Re * 0.75) continue;
      if (Math.hypot(x - WG.x, y - WG.y) > bound - Rr * 0.5) continue;
      if (tots.some((t) => Math.hypot(t.x - x, t.y - y) < 52 + Rr * 0.5)) continue;
      if (occ.some((o) => Math.hypot(o.x - x, o.y - y) < (o.R + Re) * 0.98)) continue;
      if (off.some((o) => litD(x + o.x, y + o.y) > -6)) continue;
      spot = { x, y };
    }
    if (!spot) { miss++; continue; }
    const poly = off.map((o) => ({ x: Math.round(spot.x + o.x), y: Math.round(spot.y + o.y) }));
    plan.patches.push({ poly, cx: spot.x, cy: spot.y, R: Rr, soil: pickSoil(), cost });
    occ.push({ x: spot.x, y: spot.y, R: Re }); lay -= cost; left -= cost;
  }
  // growth: what is left is shared between every grove, evenly or in lucky bursts
  const T = old.map((o) => ({ id: o.g.id, stage: o.stage, x: o.x, y: o.y, R: o.R })).concat(plan.patches.map((p, i) => ({ pi: i, stage: 0, x: p.cx, y: p.cy, R: p.R })));
  if (T.length) {
    const e = m.even, w = T.map(() => (1 - e) + e * Math.pow(R(), 2.6) * 3), ws = w.reduce((a, b) => a + b, 0) || 1, share = left;
    const order = T.map((_, i) => i).sort((a, b) => w[b] - w[a]);
    const buy = (t) => { const c = ritGrowCost(t.stage); t.stage++; left -= c; plan.grows.push({ id: t.id, pi: t.pi, cost: c, to: t.stage, x: t.x, y: t.y, R: t.R }); };
    let pool = 0;
    for (const i of order) { pool += share * w[i] / ws; const t = T[i]; for (;;) { const c = ritGrowCost(t.stage); if (!c || c > pool || c > left) break; pool -= c; buy(t); } }
    for (;;) { let bt = null, bc = 1e18; for (const t of T) { const c = ritGrowCost(t.stage); if (c && c < bc) { bc = c; bt = t; } } if (!bt || bc > left) break; buy(bt); }   // the change goes to whatever is cheapest
    plan.grows.sort((a, b) => a.to - b.to);   // the whole forest rises a tier at a time
  }
  plan.spent = Math.max(0, Math.floor(budget)) - left;
  return plan;
}
// the least that does anything: one small patch of ground
function ritMinSpend() { return wgGroves().length ? Math.min(...wgGroves().map((g) => ritGrowCost(g.stage) || 1e18)) : RIT_LAY(40); }

// ---- doing one thing that was bought ----
function wgNewGrove(poly, soil) {
  const g = newGrove(); g.polys.push(poly); addSlots(g, poly); refreshGrove(g);
  g.wg = 1; g.soil = soil; const e = ESS[wgGroves().length % ESS.length]; g.ess[e] = 3; g.life = 1;
  const R2 = mkRng(g.id * 7 + 3), lead = ESS.reduce((a, b) => (g.ess[b] > g.ess[a] ? b : a), ESS[0]);
  for (const sl of g.slots) if (!sl.e) sl.e = R2() < 0.78 ? lead : ESS[Math.floor(R2() * ESS.length)];
  wgSettle(g, true); return g;
}
function wgGrowFree(g) { if (!g || !g.wg || g.stage >= STAGE_AT.length - 1) return false; g.life = STAGE_AT[g.stage + 1]; wgSettle(g, false); if (g.stage >= 2) discover(g); return true; }
function ritDo(op, quiet) {
  const W = wg(), pd = W.pend, show = !quiet && !G.testMode;
  if (op.k === 't') {
    W.totems.push({ x: op.x, y: op.y, born: G.t, q: quiet ? 0.01 : 2.6 }); if (op.b) boonCarve(W.totems.length - 1, op.b);
    buildShapes(); G.hub.wgProps = null;
    if (show) { G.fx.push({ k: 'ring', x: op.x, y: op.y, r: 150, life: 1.3, max: 1.3, col: '#ffe9a8' }); burst(op.x, op.y - 20, 34, '#ffe9a8', 220, 1.1); shake(3); Snd.play('levelup'); }
  } else if (op.k === 'l') {
    const poly = []; for (let i = 0; i < op.p.length; i += 2) poly.push({ x: op.p[i], y: op.p[i + 1] });
    const g = wgNewGrove(poly, op.soil); if (pd) pd.ids[op.pi] = g.id;
    if (show) { burst(g.cx, g.cy, 22, WG_DIRT[g.soil] || '#9be67a', 150, 0.9); Snd.play('grow', 1); }
  } else {
    const g = G.groveById.get(op.id !== undefined && op.id !== null ? op.id : pd ? pd.ids[op.pi] : -1);
    if (g && wgGrowFree(g) && show) { G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: 60 + Math.sqrt(g.area / Math.PI), life: 0.8, max: 0.8, col: '#b8f5a0' }); burst(g.cx, g.cy - 10, 16, '#b8f5a0', 170, 0.8); addText(g.cx, g.cy - 34, STAGES[g.stage] + '!', '#b8f5a0', 13, true); Snd.play('bloom', 1 + g.stage); }
  }
  if (pd) { const i = pd.ops.indexOf(op); if (i >= 0) pd.ops.splice(i, 1); }
}
// everything still owed, at once: the show was skipped, or the game closed part way through it
function ritFlush() {
  const W = wg(), pd = W.pend, h = G.hub; if (!pd) { if (h) h.rit = null; return; }
  SAVE_HOLD++; try { while (pd.ops.length) ritDo(pd.ops[0], true); } finally { SAVE_HOLD--; }
  delete W.pend; ritWrap();
}
function ritWrap() {
  const h = G.hub; delete wg().pend; if (h && !h.rit) { G.vw = View.vw0; G.vh = View.vh0; }
  syncHomeElves(false); checkHeart(); if (h) { h.admitT = 0.25; h.rush = G.t + 14; h.wgProps = null; }
  saveSanct(); Save.write(); checkQuests(); wgHud(); if (UI.cur === 'hub') UI.hubHud();
}
// ---- the show ----
function ritStart(boons, budget, seed) {
  const h = G.hub, W = wg(); if (!h || !h.inWG || h.rit || W.pend) return null;
  boons = (boons || []).slice(0, ritMaxSeeds());
  const plan = ritPlan(boons.length, clamp(Math.floor(budget || 0), 0, Save.d.petals), seed || ((Date.now() % 2147483000) | 0) + 1);
  if (!plan.seeds.length && !plan.spent) return null;
  sanct().hs -= plan.seeds.length; Save.d.petals -= plan.spent;
  const st = Save.d.stats; st.ritN = (st.ritN || 0) + 1; st.ritSpent = (st.ritSpent || 0) + plan.spent;
  const ops = [];
  plan.seeds.forEach((q, i) => ops.push({ k: 't', x: q.x, y: q.y, b: boons[i] || '' }));
  plan.patches.forEach((p, i) => ops.push({ k: 'l', pi: i, p: p.poly.flatMap((q) => [q.x, q.y]), soil: p.soil, c: p.cost }));
  plan.grows.forEach((g) => ops.push({ k: 'g', id: g.id, pi: g.pi, c: g.cost }));
  W.pend = { ops, ids: {} };
  saveSanct(); Save.write(); wgHud(); if (UI.cur === 'hub') UI.hubHud();
  if (G.testMode) { ritFlush(); return plan; }
  // what the camera must hold: the pool, every totem and every patch
  let x0 = WG.x - WG.r0, x1 = WG.x + WG.r0, y0 = WG.y - WG.r0, y1 = WG.y + WG.r0;
  const grow = (x, y, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  W.totems.forEach((t) => grow(t.x, t.y, WG.tr * 0.85)); plan.seeds.forEach((t) => grow(t.x, t.y, WG.tr * 0.85)); plan.patches.forEach((p) => grow(p.cx, p.cy, p.R));
  const p = G.player, R2 = mkRng(plan.spent + 17 * ops.length + 5);
  const rit = h.rit = { t: 0, ev: [], motes: [], seeds: [], px: p.x, py: p.y, cx: G.cam.x, cy: G.cam.y, tx: (x0 + x1) / 2, ty: (y0 + y1) / 2, zoom: clamp(Math.min(G.vw / (x1 - x0), G.vh / (y1 - y0)) * 0.9, 0.26, 1), end: 0, pour0: 0, pour1: 0, wrapped: false, fxT: 0,
    sum: { seeds: plan.seeds.length, patches: plan.patches.length, stages: plan.grows.length, spent: plan.spent } };
  let t = 0.8;
  const gap = Math.min(0.5, 5 / Math.max(1, plan.seeds.length));   // many Heartseeds go out in a quick volley, not one by one for half a minute
  for (const op of ops) if (op.k === 't') { rit.seeds.push({ t0: t, t1: t + 0.95, x: op.x, y: op.y }); rit.ev.push({ at: t + 0.95, op }); t += gap; }
  if (plan.seeds.length) t += 0.95 + 1.5;
  const paid = ops.filter((o) => o.k !== 't'), spent = Math.max(1, plan.spent);
  if (paid.length) {
    const D = clamp(1.4 + plan.spent / 1100, 2, 5.5), N = clamp(Math.round(plan.spent / 6), paid.length * 4, 360), slot = D / paid.length;
    rit.pour0 = t - 0.2; rit.pour1 = t + D - 0.6;
    paid.forEach((op, j) => {
      const tau = t + slot * (j + 1) + 0.5, pt = op.k === 'l' ? plan.patches[op.pi] : null, g = op.k === 'g' ? (op.id !== undefined ? G.groveById.get(op.id) : null) : null, gp = op.k === 'g' && op.id === undefined ? plan.patches[op.pi] : null;
      const tx = pt ? pt.cx : g ? g.cx : gp ? gp.cx : WG.x, ty = pt ? pt.cy : g ? g.cy : gp ? gp.cy : WG.y, tr = pt ? pt.R : g ? Math.sqrt(g.area / Math.PI) : gp ? gp.R : 40;
      const n = Math.max(paid.length > 90 ? 1 : 3, Math.min(60, Math.round(N * op.c / spent)));   // a very large planting keeps the air busy without flooding it
      for (let k = 0; k < n; k++) { const fl = 0.8 + 0.55 * R2(), land = tau - R2() * Math.min(1.3, slot * 2.4 + 0.3), a = R2() * 6.2832, d = Math.sqrt(R2()) * tr * 0.6; rit.motes.push({ t0: land - fl, t1: land, x: tx + Math.cos(a) * d, y: ty + Math.sin(a) * d * 0.8, h: 70 + 130 * R2(), c: (R2() * 3) | 0, s: R2() * 6.28, hit: false }); }
      rit.ev.push({ at: tau, op });
    });
    t += D + 0.5;
  }
  rit.ev.sort((a, b) => a.at - b.at); rit.opsEnd = t; rit.end = t + 2.6;
  if (kyuOn()) kyuCheer();
  Snd.play('bloom', 3); wgHud(); if (UI.cur === 'hub') UI.hubHud();
  return plan;
}
function ritSkip() { const h = G.hub, r = h && h.rit; if (!r || r.wrapped) return false; r.ev.length = 0; r.motes.length = 0; r.seeds.length = 0; SAVE_HOLD++; try { const pd = wg().pend; while (pd && pd.ops.length) ritDo(pd.ops[0], true); } finally { SAVE_HOLD--; } r.t = Math.max(r.t, r.opsEnd); return true; }
function ritUpdate(dt) {
  const h = G.hub, r = h && h.rit; if (!r) return;
  r.t += dt;
  const p = G.player; p.x = r.px; p.y = r.py; p.vx = p.vy = 0; p.moving = false; G.trail.length = 0;
  while (r.ev.length && r.ev[0].at <= r.t) ritDo(r.ev.shift().op, false);
  for (const m of r.motes) if (!m.hit && r.t >= m.t1) { m.hit = true; burst(m.x, m.y, 2, ['#ffd6f0', '#e8c8ff', '#fff1c8'][m.c], 70, 0.5); }
  if (r.t > r.pour0 && r.t < r.pour1) { r.fxT -= dt; burst(WG.x, WG.y - 10, 1, ['#ffd6f0', '#e8c8ff', '#fff1c8'][(r.t * 30 | 0) % 3], 190, 0.7); if (r.fxT <= 0) { r.fxT = 0.32; G.fx.push({ k: 'ring', x: WG.x, y: WG.y, r: 90, life: 0.6, max: 0.6, col: '#e8c8ff' }); if (!G.testMode) Snd.play('gem', 2); } }
  if (!r.wrapped && r.t >= r.opsEnd) {
    r.wrapped = true; r.motes.length = 0; ritWrap(); if (kyuOn()) kyuCheer();
    r.end += Math.min(8, (sanct().arrivals || []).length) * 0.34;   // stay pulled back while the animals run in
    const s = r.sum, bits = []; if (s.seeds) bits.push(`${s.seeds} totem${s.seeds === 1 ? '' : 's'} planted`); if (s.patches) bits.push(`${s.patches} patch${s.patches === 1 ? '' : 'es'} of ground laid`); if (s.stages) bits.push(`${s.stages} stage${s.stages === 1 ? '' : 's'} grown`);
    addMsg(bits.join(' · ') + (s.spent ? ` for ${fmtNum(s.spent)} moonpetals` : ''), 5, true);
    G.fx.push({ k: 'ring', x: WG.x, y: WG.y, r: 170, life: 1.1, max: 1.1, col: '#bfe9ff' }); Snd.play('levelup');
  }
  // the camera drifts out to hold the whole grove, and home again at the end
  const back = r.t > r.end - 1.1, k = 1 - Math.exp(-(back ? 5 : 3.2) * dt);
  r.cx += ((back ? p.x : r.tx) - r.cx) * k; r.cy += ((back ? p.y : r.ty) - r.cy) * k; G.cam.x = r.cx; G.cam.y = r.cy;
  if (back) r.zoom = 1;
  G.vw = View.vw0 / (G.zoom || 1); G.vh = View.vh0 / (G.zoom || 1);   // pulled back, more of the world is on screen: draw all of it
  if (r.t >= r.end) { h.rit = null; G.vw = View.vw0; G.vh = View.vh0; wgHud(); if (UI.cur === 'hub') UI.hubHud(); }
}
// seeds and moonpetals in the air (drawn over everything, the gloom too)
function drawRitual() {
  const h = G.hub, r = h && h.rit; if (!r || G.state !== 'hub') return;
  const t = r.t, ox = WG.x, oy = WG.y - 8, SX = (x) => ROX + x * RK, SY = (y) => ROY + y * RK;
  for (const s of r.seeds) {
    if (t < s.t0 || t > s.t1) continue;
    const u = (t - s.t0) / (s.t1 - s.t0), x = lerp(ox, s.x, u), y = lerp(oy, s.y, u) - Math.sin(u * Math.PI) * 170;
    ctx.save(); ctx.translate(SX(x), SY(y)); ctx.scale(RK, RK);
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.rotate(u * 9); ctx.fillStyle = '#ffd76b'; ctx.strokeStyle = IK_INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, 0, 6, 8.5, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  const COL = ['#ffd6f0', '#e8c8ff', '#fff1c8'];
  for (const m of r.motes) {
    if (t < m.t0 || t > m.t1) continue;
    const u = (t - m.t0) / (m.t1 - m.t0), e = u * u * (3 - 2 * u), x = lerp(ox, m.x, e), y = lerp(oy, m.y, e) - Math.sin(u * Math.PI) * m.h, sx = SX(x), sy = SY(y);
    const k = Math.max(RK, 1.1 * View.dpr);   // petals keep their size on screen when the view pulls back
    ctx.globalAlpha = 0.24; ctx.fillStyle = COL[m.c]; ctx.beginPath(); ctx.arc(sx, sy, 8 * k, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.96; ctx.save(); ctx.translate(sx, sy); ctx.rotate(m.s + u * 7); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 2.7, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
