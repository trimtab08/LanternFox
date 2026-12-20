// ---------- The Moonwell grove ----------
// The Moonwell is a portal to a grove of your own, far from the Sanctuary. It is dark except round the moon pool.
// You place totems there to open ground, loop that ground with the soil you choose, and spend moonpetals to grow each
// grove. Animals wait in the Moonwell and move in as homes appear. Totems are earned by the forest you grow in the
// night (all nights added up): one to start, then at 1 ha, 10 ha, 1 km², 10 km², 100 km² and every 100 km² after.
// Every totem you place gives a stat point for the Den. It is part of the Sanctuary's world (state 'hub'), a long
// way south, so groves, animals, the gloom veil and saving all work as they do at home.
const WG = { x: 0, y: 9000, r0: 175, tr: 250 };
const WG_MILES = [1e4, 1e5, 1e6, 1e7, 1e8];
const WG_COST = [120, 300, 700, 1600, 3600, 8000, 16000, 32000];
const WG_DIRT = { vale: '#5a4630', desert: '#b08a52', ash: '#4a4444', frost: '#a8c0d0', salt: '#c8c0b4', hollow: '#3a2a4a', fae: '#6a3a6a', xeno: '#2a3a5a', stone: '#4a4a52' };
const WG_PIECE = { bloom: 'bower', glow: 'lantern', thorn: 'burrow', spore: 'ring', root: 'oak' };
function wg() { const s = sanct(); return s.wg || (s.wg = { totems: [], soil: 'vale' }); }
const forestEver = () => Save.d.stats.forestAll || 0;
function totemsEarned() { const f = forestEver(); let n = 1 + (Save.d.stats.wgNights || 0) + (Save.d.stats.wgTask || 0);   // one to start, one for every night, those from the quest board, and more at forest milestones
  for (const m of WG_MILES) if (f >= m) n++; if (f >= 1e8) n += Math.floor((f - 1e8) / 1e8); return n; }
function totemsHeld() { return Math.max(0, totemsEarned() - wg().totems.length); }
function nextTotemAt() { const f = forestEver(); for (const m of WG_MILES) if (f < m) return m; return 1e8 * (Math.floor(f / 1e8) + 1); }
// how far the grove can reach: it grows with the biggest forest you have grown in one night
function wgBound() { if (Save.d.set.testWide) return 2800;   // testing switch in Settings: the widest grove whatever your forests
  let best = 0; const M = Save.d.landM2 || {}; for (const k of Object.keys(M)) best = Math.max(best, M[k] || 0); return clamp(560 + 330 * Math.log10(Math.max(1, best / 1000)), 560, 2800); }
const inWG = (x, y) => y > WG.y - 4500;
function wgSoils() { return ['vale'].concat(LAND_KEYS.filter((k) => (landUnlocked(k) || Save.d.set.testSoils) && WG_DIRT[k])); }   // testSoils: a testing switch in Settings
const soilName = (k) => (k === 'vale' ? 'Meadow' : LANDS[k].name.replace(/^The /, ''));
const wgTotemR = (t) => (t.born === undefined ? WG.tr : 40 + (WG.tr - 40) * easeOutQ(clamp((G.t - t.born) / (t.q || 9), 0, 1)));   // t.q: a totem planted by the ritual spreads its light faster
function wgPockets() { const out = [{ x: WG.x, y: WG.y, r: WG.r0, start: 1, id: 0 }]; wg().totems.forEach((t, i) => out.push({ x: t.x, y: t.y, r: wgTotemR(t), id: i + 1 })); return out; }
function wgShapes(out) { for (const q of wgPockets()) out.push({ c: 1, x: q.x, y: q.y, r: q.r, k: 'wg' }); }
// in the grove you walk wherever you like, through the gloom too, as far as the grove reaches
function wgClamp(p) { const dx = p.x - WG.x, dy = p.y - WG.y, d = Math.hypot(dx, dy), lim = wgBound() + 60; if (d > lim) { p.x = WG.x + dx / d * lim; p.y = WG.y + dy / d * lim; } }
function wgUpdate() {
  const h = G.hub; if (!h || !h.inWG) return;
  if (wg().totems.some((t) => t.born !== undefined && G.t - t.born < (t.q || 9) + 0.2)) buildShapes();
  const c = h.carveAt; if (c && G.t >= c.t) { h.carveAt = null; if (!G.testMode && UI.cur === 'hub' && wg().totems[c.i] && !wg().totems[c.i].b) UI.carve(c.i); }   // the new totem asks for its boon
}
function wgEnter() { for (const t of wg().totems) { delete t.born; delete t.q; }
  const p = G.player, h = G.hub; h.inWG = true; p.x = WG.x; p.y = WG.y + 78; p.vx = p.vy = 0; G.trail.length = 0; G.cam.x = p.x; G.cam.y = p.y - 20; G.flash = 0.5; h.near = null; if (!G.testMode) { Snd.play('bloom', 4); if (!wg().seen) { wg().seen = 1; addMsg('The Moonwell grove. Bring Kyu your Heartseeds and moonpetals, and she will plant them for you', 7, true); } } if (wg().pend) ritFlush(); wgHud(); }
function wgLeave() { const p = G.player, h = G.hub, A = AREAS.well; if (h.rit) ritSkip(); if (wg().pend) ritFlush(); h.rit = null; G.vw = View.vw0; G.vh = View.vh0; h.inWG = false; p.x = A.x; p.y = A.y + 70; p.vx = p.vy = 0; G.trail.length = 0; G.cam.x = p.x; G.cam.y = p.y; G.flash = 0.5; h.near = null; if (!G.testMode) Snd.play('bloom', 3); wgHud(); }
// a totem goes where you stand, as in the night: not on top of the pool or another totem, and inside the grove's reach
function wgTotemSpot() {
  const p = G.player, x = p.x, y = p.y, d = Math.hypot(x - WG.x, y - WG.y);
  if (d > wgBound() || d < 200) return null;
  if (wg().totems.some((t) => Math.hypot(t.x - x, t.y - y) < 190)) return null;
  return { x, y };
}
function wgPlaceTotem() {
  const q = wgTotemSpot(); if (!q || totemsHeld() < 1) return false;
  if (tutSeedKept()) { if (!G.testMode) { Snd.play('deny'); addText(G.player.x, G.player.y - 50, 'Kyu: keep that one for the Heart Tree', '#ffe9a8', 13, true); } return false; }
  sanct().hs--; wg().totems.push({ x: Math.round(q.x), y: Math.round(q.y), born: G.t });   // the Heartseed grows into a totem (04w_loop.js)
  G.hub.carveAt = { i: wg().totems.length - 1, t: G.t + 1.3 };
  buildShapes(); G.hub.wgProps = null;
  if (!G.testMode) { G.fx.push({ k: 'ring', x: q.x, y: q.y, r: 120, life: 1.3, max: 1.3, col: '#ffe9a8' }); burst(q.x, q.y - 20, 34, '#ffe9a8', 220, 1.1); Snd.play('levelup'); addMsg('Your Heartseed grows into a totem, and the gloom falls back. Choose the boon it carries', 5, true); }
  checkHeart(); saveSanct(); checkQuests(); wgHud(); if (UI.cur === 'hub') UI.hubHud(); return true;
}
const wgGroves = () => G.groves.filter((g) => g.wg);
function wgLoop(poly, A, cx, cy) {
  const s = wg();
  if (Math.hypot(cx - WG.x, cy - WG.y) < 110) { addText(cx, cy, 'Too close to the moon pool', '#ffb0a0', 13, false); Snd.play('deny'); return null; }
  if (wg().totems.some((t) => Math.hypot(t.x - cx, t.y - cy) < 46)) { addText(cx, cy, 'Too close to the totem', '#ffb0a0', 13, false); Snd.play('deny'); return null; }
  let R = Math.sqrt(A / Math.PI), p = poly; const maxR = 175;
  if (R < 34) { addText(cx, cy, 'Draw a bigger loop', '#ffb0a0', 13, false); return null; }
  if (R > maxR) { const k = maxR / R; p = poly.map((q) => ({ x: cx + (q.x - cx) * k, y: cy + (q.y - cy) * k })); R = maxR; }
  if (homeD(cx, cy) + R * 0.6 > -6) { addText(cx, cy, 'The gloom is too close here. Place a totem to push it back', '#ffb0a0', 13, false); Snd.play('deny'); return null; }
  let g = wgGroves().find((o) => o.polys.some((q) => inPoly(cx, cy, q)));
  if (g) { g.polys.push(p); addSlots(g, p); refreshGrove(g); }   // a loop inside a grove widens it
  else {
    g = newGrove(); g.polys.push(p); addSlots(g, p); refreshGrove(g);
    g.wg = 1; g.soil = s.soil; const e = ESS[wgGroves().length % ESS.length]; g.ess[e] = 3; g.life = 1;
  }
  const R2 = mkRng(g.id * 7 + 3), lead = ESS.reduce((a, b) => (g.ess[b] > g.ess[a] ? b : a), ESS[0]);
  for (const sl of g.slots) if (!sl.e) sl.e = R2() < 0.78 ? lead : ESS[Math.floor(R2() * ESS.length)];
  wgSettle(g, true);
  if (!G.testMode) { burst(cx, cy, 26, WG_DIRT[g.soil] || '#9be67a', 150, 0.9); Snd.play('grow', 1); addText(cx, cy - 20, 'Fresh ground! Spend moonpetals here to grow it', '#b8f5a0', 13, true); }
  G.hub.admitT = 0.6; saveSanct(); checkQuests(); return g;
}
function wgSettle(g, fresh) {
  g.stage = stageFor(g.life); g.lv = forestLv(g.life); g.kind = groveKindOf(g); g.seenKind = g.kind;
  applyTiers(g, !fresh); planVillage(g); g.cv = null; g.base = null; g.hk = null;
}
function wgGrowCost(g) { const st = g.stage; return st >= STAGE_AT.length - 1 ? 0 : st < WG_COST.length ? WG_COST[st] : Math.round(WG_COST[WG_COST.length - 1] * Math.pow(1.6, st - WG_COST.length + 1)); }
function wgGrow(g) {
  const cost = wgGrowCost(g); if (!g || !g.wg || !cost || Save.d.petals < cost) return false;
  Save.d.petals -= cost; g.life = STAGE_AT[g.stage + 1]; wgSettle(g, false);
  if (g.stage >= 2) discover(g);
  if (!G.testMode) { G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: 150, life: 1, max: 1, col: '#b8f5a0' }); burst(g.cx, g.cy - 10, 30, '#b8f5a0', 200, 1); Snd.play('levelup'); addText(g.cx, g.cy - 40, `${STAGES[g.stage]}! Homes for ${wantAnimals(g)}`, '#b8f5a0', 15, true); }
  syncHomeElves(false); G.hub.admitT = 0.6; saveSanct(); checkQuests(); UI.hubHud(); return true;
}
// what your groves add to every night: each counts like the keepsake of its leading essence, stronger as it grows
function wgBuffs(per) {
  for (const o of sanct().groves) { if (!o.wg) continue; const st = stageFor(o.life || 0); if (st < 1) continue; const e = ESS.reduce((a, b) => (((o.ess || {})[b] || 0) > ((o.ess || {})[a] || 0) ? b : a), ESS[0]); const [k, v] = buffOfPiece(WG_PIECE[e], Math.min(5, 1 + Math.floor(st / 2))); (per[k] || (per[k] = [])).push(v); }
}
// ---- prompts ----
const WG_POOL_T = { id: 'wgpool', name: 'Moon pool', act: 'Back to the Sanctuary', x: WG.x, y: WG.y }, WG_TOTEM_T = { id: 'wgtotem' }, WG_GROW_T = { id: 'wggrow' }, WG_CARVE_T = { id: 'wgcarve' }, WG_RIT_T = { id: 'wgrit', name: 'Kyu', act: 'Plant with Kyu' }, WG_SKIP_T = { id: 'wgskip', name: '', act: 'Skip' };
const wgRitSpot = () => ({ x: WG.x + 98, y: WG.y + 88 });   // where Kyu sits by the moon pool (kyuSeat)
function wgTarget() {
  const p = G.player;
  if (G.hub.rit) { if (G.hub.rit.wrapped) return null; WG_SKIP_T.x = p.x; WG_SKIP_T.y = p.y; return WG_SKIP_T; }   // the show is on: the only thing to do is skip it
  { const q = wgRitSpot(); if (Math.hypot(p.x - q.x, p.y - q.y + 6) < 52) { WG_RIT_T.x = q.x; WG_RIT_T.y = q.y; WG_RIT_T.name = kyuOn() ? 'Kyu' : 'Moon pool'; WG_RIT_T.act = kyuOn() ? 'Plant with Kyu' : 'Plant'; return WG_RIT_T; } }
  if (Math.hypot(p.x - WG.x, p.y - WG.y - 30) < 62) return WG_POOL_T;
  const ti = totemNear(p.x, p.y, 58);
  if (ti >= 0) { const t = wg().totems[ti], it = t.b && boonOf(t.b); WG_CARVE_T.i = ti; WG_CARVE_T.x = t.x; WG_CARVE_T.y = t.y; WG_CARVE_T.act = it ? `Totem of ${it.name} · carve it again` : 'Carve a boon into this totem'; return WG_CARVE_T; }
  // planting and growing are Kyu's work now (04z_ritual.js): no prompts out in the grove for them
  return null;
}
function wgInteract(t) {
  if (t.id === 'wgskip') { ritSkip(); return true; }
  if (t.id === 'wgrit') { Snd.play('click'); UI.ritual(); return true; }
  if (t.id === 'wgpool') { wgLeave(); return true; }
  if (t.id === 'wgtotem') return wgPlaceTotem();
  if (t.id === 'wgcarve') { UI.carve(t.i); return true; }
  if (t.id === 'plantdecor') { const p = G.player; if (!plantDecor(G.hub.holdDecor, p.x + p.face * 26, p.y + 4)) { Snd.play('deny'); if (!G.testMode) addText(p.x, p.y - 50, 'Not here, or not enough moonpetals', '#ffd0d8', 12, false); } return true; }
  if (t.id === 'decor') { Snd.play('click'); UI.decorAt(t.ref); return true; }
  if (t.id === 'wggrow') { if (!wgGrow(t.g)) { Snd.play('deny'); if (wgGrowCost(t.g) && !G.testMode) addText(t.g.cx, t.g.cy - 30, 'Not enough moonpetals', '#ffb0a0', 13, false); } return true; }
  return false;
}
// ---- the little bar at the bottom: totems in hand, and which soil your next loop lays ----
let WG_PICK = false;   // is the soil list open
function wgHud() {
  if (typeof document === 'undefined') return;
  const host = document.getElementById('hub'); if (!host) return;   // inside the Sanctuary's HUD, so it turns with the screen on a portrait phone
  let el = document.getElementById('wgBar');
  if (!el) { el = document.createElement('div'); el.id = 'wgBar'; host.appendChild(el); }
  const on = G.state === 'hub' && G.hub && G.hub.inWG && UI.cur === 'hub';
  el.hidden = !on; if (!on) { WG_PICK = false; return; }
  const held = totemsHeld(), nx = nextTotemAt(), bl = blankTotems(), busy = !!(G.hub.rit);
  el.innerHTML = `<div class="wgrow"><span class="wgi" title="One more Heartseed at ${fmtArea(nx)} of forest in all (${fmtArea(forestEver())} so far)"><b>${held}</b> Heartseed${held === 1 ? '' : 's'} · <b>${fmtNum(Save.d.petals)}</b> moonpetals${bl ? ` · <b>${bl}</b> blank totem${bl === 1 ? '' : 's'}` : ''}</span>`
    + (busy ? `<button class="wgb" data-act="ritSkip">Skip</button>` : `<button class="wgb" data-act="ritOpen"><i style="background:#9fe05a"></i>Plant with Kyu</button>`) + `</div>`;
}
// ---- drawing ----
function smoothPath(c, p) { const n = p.length, m = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2]; let q = m(p[n - 1], p[0]); c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 0; i < n; i++) { q = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i].x, p[i].y, q[0], q[1]); } c.closePath(); }
function drawWGGround() {
  if (!G.hub || !inView(WG.x, WG.y, 3400)) return;
  const t = G.t, pu = 0.5 + 0.5 * Math.sin(t * 1.3);
  // each grove's soil: a soft-edged bed of earth under and round it, with furrows and pebbles
  for (const g of wgGroves()) {
    if (!groveVisible(g, 60)) continue;
    const col = WG_DIRT[g.soil] || WG_DIRT.vale;
    for (const p of g.polys) {
      ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.fillStyle = col;
      smoothPath(ctx, p); ctx.globalAlpha = 0.35; ctx.lineWidth = 44; ctx.stroke(); ctx.globalAlpha = 0.65; ctx.lineWidth = 26; ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 10; ctx.stroke(); ctx.fill();
      if (g.stage < 1) {   // bare ground waiting to be grown
        ctx.save(); smoothPath(ctx, p); ctx.clip();
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
        ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 3; for (let y = y0 + 8; y < y1; y += 15) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.bezierCurveTo(x0 + (x1 - x0) * 0.33, y - 5, x0 + (x1 - x0) * 0.66, y + 5, x1, y); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1.5; for (let y = y0 + 3; y < y1; y += 15) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.bezierCurveTo(x0 + (x1 - x0) * 0.33, y - 5, x0 + (x1 - x0) * 0.66, y + 5, x1, y); ctx.stroke(); }
        for (let i = 0; i < 22; i++) { const x = x0 + hash2(i, 5, g.id) * (x1 - x0), y = y0 + hash2(i, 9, g.id) * (y1 - y0); if (i % 3) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, x, y, 3, 1.8); ctx.fill(); } else { ctx.strokeStyle = '#7cc26a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y - 6); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 5); ctx.stroke(); } }
        ctx.restore();
      }
    }
  }
  // the moon pool
  if (inView(WG.x, WG.y, 160)) {
    let g = ctx.createRadialGradient(WG.x, WG.y, 20, WG.x, WG.y, 170); g.addColorStop(0, 'rgba(190,170,255,.28)'); g.addColorStop(1, 'rgba(190,170,255,0)'); ctx.fillStyle = g; ell(ctx, WG.x, WG.y, 170, 130); ctx.fill();
    ctx.fillStyle = '#6b6880'; ell(ctx, WG.x, WG.y + 4, 74, 40); ctx.fill(); ctx.fillStyle = '#9a98ae'; ell(ctx, WG.x, WG.y + 1, 71, 37); ctx.fill();
    g = ctx.createRadialGradient(WG.x - 12, WG.y - 6, 2, WG.x, WG.y, 62); g.addColorStop(0, '#e6dcff'); g.addColorStop(0.45, '#6a56c0'); g.addColorStop(1, '#241a4e'); ctx.fillStyle = g; ell(ctx, WG.x, WG.y + 1, 62, 30); ctx.fill();
    ctx.fillStyle = `rgba(255,250,224,${0.75 + 0.2 * pu})`; ctx.beginPath(); ctx.arc(WG.x + 12, WG.y - 2, 12, 0.5, 5.3); ctx.arc(WG.x + 17, WG.y - 3, 9.6, 5.1, 0.7, true); ctx.fill();
    ctx.strokeStyle = 'rgba(230,220,255,.45)'; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const ph = (t * 0.22 + i / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.ellipse(WG.x - 14, WG.y + 6, 8 + ph * 34, 3.6 + ph * 14, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
    for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.2, x = WG.x + Math.cos(a) * 88, y = WG.y + 3 + Math.sin(a) * 50; ctx.fillStyle = i % 2 ? '#8886a0' : '#74728a'; ell(ctx, x, y, 9, 5, a); ctx.fill(); }
  }
  // a soft gold line where each pocket of light ends, as in the night
  ctx.lineWidth = 2; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -t * 8;
  for (const q of wgPockets()) { if (q.r < 30 || !inView(q.x, q.y, q.r + 10)) continue; ctx.strokeStyle = `rgba(255,222,150,${(0.2 + 0.06 * Math.sin(t * 2 + q.id)).toFixed(3)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.stroke(); }
  ctx.setLineDash([]);
}
// the grove's gloom is the night's: a violet veil outside the pockets, soft at the edges, with your lantern's light round you
function drawWGVeil() {
  const W = cv.width, H = cv.height, S = 6, mw = Math.ceil(W / S), mh = Math.ceil(H / S);
  let m = G.hub.wgVeil; if (!m || m.width !== mw || m.height !== mh) m = G.hub.wgVeil = mkCanvas(mw, mh);
  const c = m.getContext('2d'), P = wgPockets(), p = G.player, lit = (x, y, mg) => P.some((q) => Math.hypot(x - q.x, y - q.y) <= q.r - mg);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, mw, mh);
  c.fillStyle = 'rgba(20,6,40,0.8)'; c.fillRect(0, 0, mw, mh);
  c.globalCompositeOperation = 'destination-out'; c.setTransform(RK / S, 0, 0, RK / S, ROX / S, ROY / S);
  for (const q of P) { if (q.r < 4 || !inView(q.x, q.y, q.r + 60)) continue; const g = c.createRadialGradient(q.x, q.y, Math.max(0, q.r - 34), q.x, q.y, q.r + 16); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, q.r + 16, 0, TAU); c.fill(); }
  if (p) { const lg = c.createRadialGradient(p.x, p.y, 16, p.x, p.y, 150); lg.addColorStop(0, 'rgba(0,0,0,0.85)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = lg; c.beginPath(); c.arc(p.x, p.y, 150, 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(20,6,40,0.5)';
  for (const q of P) { if (q.r < 30) continue; const n = Math.max(12, Math.round(q.r * TAU / 52)), sd = q.id + 1;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Math.sin(G.t * 0.15 + i) * 0.04 + sd, r0 = 20 + hash2(i, 3, sd) * 18, d = q.r + r0 + 10 + Math.sin(G.t * 0.6 + i * 1.7) * 5, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d; if (!inView(x, y, 60) || lit(x, y, -r0 + 4)) continue; circ(c, x, y, r0); c.fill(); } }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(m, 0, 0, mw * S, mh * S); wt();
}
function wgProps() { return wg().totems.map((t, i) => ({ wgt: 1, x: t.x, y: t.y, v: i, born: t.born === undefined ? -9 : t.born, hurtT: -9, ph: i * 1.7 })); }
function drawWGTotem(q) {   // the same totem as in the night, with its flame's glow
  drawTotem(q); drawBoonPlaque(q);
  const f = 0.75 + 0.25 * Math.sin(G.t * 5 + q.ph), g = ctx.createRadialGradient(q.x, q.y - 98, 0, q.x, q.y - 98, 46 * f); g.addColorStop(0, 'rgba(255,207,122,.55)'); g.addColorStop(1, 'rgba(255,207,122,0)'); ctx.fillStyle = g; circ(ctx, q.x, q.y - 98, 46 * f); ctx.fill();
}
