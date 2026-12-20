// ---- Heartseeds and lantern paths: the Sanctuary starts as a small clearing in the gloom ----
// The Heart Tree is a doorway to other realms. Each night your lantern carries its life into a dying realm,
// and the realms you heal send Heartseeds back. A seed planted in the Heart Tree lights a lantern path
// through the gloom to a new part of the Sanctuary, or grows a part you already have.
function areaLv(k) { const a = sanct().areas; return (a && a[k]) || 0; }
function areaOpen(k) { return areaLv(k) > 0; }
function hubR() { return HUB_R[clamp(areaLv('hub') || 1, 1, AREA_MAX)]; }
function areaR(k) { return k === 'hub' ? hubR() : (AREA_R[Math.min(AREA_MAX, areaLv(k))] || 0) * (AREAS[k].big || 1); }
function liveMarks() { return LANDMARKS.filter((L) => !L.area || L.area === 'hub' || areaOpen(L.area)); }
// Tansy keeps the Seed Cart now (Dec 14): her cart in the clearing sells the same plants as the one in the meadow
function promptMarks() { return liveMarks(); }
const easeOutQ = (k) => 1 - (1 - k) * (1 - k);

// the walkable Sanctuary is the clearing, every open area and the lantern paths between them
function buildShapes() {
  const h = G.hub, out = [{ c: 1, x: 0, y: 0, r: h.R, k: 'hub' }];
  h.ar = h.ar || {};
  for (const k of PATH_KEYS) {
    if (!areaOpen(k)) continue;
    const A = AREAS[k], op = h.opening && h.opening.k === k ? h.opening : null;
    const kp = op ? clamp((G.t - op.t0) / 1.6, 0, 1) : 1, ka = op ? clamp((G.t - op.t0 - 1.2) / 1.0, 0, 1) : 1;
    const d = Math.hypot(A.x, A.y), ux = A.x / d, uy = A.y / d, s0 = h.R * 0.6, e = s0 + (d - s0) * easeOutQ(kp);
    out.push({ c: 0, ax: ux * s0, ay: uy * s0, bx: ux * e, by: uy * e, r: PATH_W / 2, k, kp });
    const rTo = areaR(k);
    if (h.ar[k] === undefined) h.ar[k] = rTo;
    if (ka > 0) out.push({ c: 1, x: A.x, y: A.y, r: h.ar[k] * (op ? easeOutQ(ka) : 1), k });
  }
  wgShapes(out);
  h.shapes = out;
  return out;
}
function shapeNear(s, x, y) {
  if (s.c) return [s.x, s.y];
  const dx = s.bx - s.ax, dy = s.by - s.ay, t = clamp(((x - s.ax) * dx + (y - s.ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return [s.ax + dx * t, s.ay + dy * t];
}
function shapeD(s, x, y) { const [cx, cy] = shapeNear(s, x, y); return Math.hypot(x - cx, y - cy) - s.r; }
// negative inside the Sanctuary, positive out in the gloom
function homeD(x, y) {
  const S = G.hub && G.hub.shapes;
  if (!S) return -1e9;
  let m = 1e9;
  for (const s of S) { const d = shapeD(s, x, y); if (d < m) m = d; }
  return m;
}
function shapeAt(x, y) { let best = null, bd = 1e9; for (const s of G.hub.shapes || []) { const d = shapeD(s, x, y); if (d < bd) { bd = d; best = s; } } return best; }
// keep something at least `margin` inside (a negative margin lets it stray that far into the gloom)
function homeClamp(o, margin) {
  const s = shapeAt(o.x, o.y);
  if (!s || shapeD(s, o.x, o.y) <= -margin) return false;
  const [cx, cy] = shapeNear(s, o.x, o.y), dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy) || 1, lim = Math.max(0, s.r - margin);
  o.x = cx + (dx / d) * lim; o.y = cy + (dy / d) * lim;
  return true;
}
// a random open spot: in the clearing or an open area, clear of landmarks
function homeSpot(margin, only) {
  const C = (G.hub.shapes || []).filter((s) => s.c && (!only || s.k === only));
  if (!C.length) return { x: 0, y: 120 };
  let tot = 0;
  for (const s of C) tot += s.r * s.r;
  for (let n = 0; n < 24; n++) {
    let u = rnd() * tot, s = C[0];
    for (const q of C) { u -= q.r * q.r; if (u <= 0) { s = q; break; } }
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * Math.max(10, s.r - margin), x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d;
    if (s.k === 'hub' && Math.hypot(x, y + 10) < 120) continue;
    if (homeD(x, y) > -margin) continue;
    if (liveMarks().some((L) => Math.hypot(L.x - x, L.y - y) < L.r + 20)) continue;
    return { x, y };
  }
  return { x: C[0].x + rr(-60, 60), y: C[0].y + 140 };
}
// where an animal steps out of the gloom on its way to (x, y)
function edgeSpotFor(x, y) {
  const s = (G.hub.shapes || []).filter((q) => q.c).sort((a, b) => shapeD(a, x, y) - shapeD(b, x, y))[0];
  if (!s || s.k === 'hub') { const ang = Math.atan2(y, x) + rr(-0.3, 0.3), R = G.hub.R + 40; return { x: Math.cos(ang) * R, y: Math.sin(ang) * R }; }
  const d = Math.hypot(s.x, s.y) || 1, ang = Math.atan2(s.y / d, s.x / d) + rr(-0.6, 0.6);
  return { x: s.x + Math.cos(ang) * (s.r + 40), y: s.y + Math.sin(ang) * (s.r + 40) };
}

// ---- planting a Heartseed ----
function seedCost(k) { return areaCost(areaLv(k)); }
function canPlant(k) { return !!AREAS[k] && !AREAS[k].fixed && areaLv(k) < AREA_MAX && sanct().hs >= seedCost(k); }
function plantHeartseed(k) {
  const s = sanct(), lv = areaLv(k), cost = seedCost(k);
  if (!canPlant(k)) return false;
  s.hs -= cost; s.areas[k] = lv + 1;
  Save.d.stats.hsUsed = (Save.d.stats.hsUsed || 0) + cost;
  const A = AREAS[k], h = G.hub, live = h && G.state === 'hub';
  if (k === 'garden') { ensurePlots(); if (!lv) { s.pantry = s.pantry || {}; s.pantry.berry = Math.min(pantryCap(), (s.pantry.berry || 0) + 2); s.pantry.acorn = Math.min(pantryCap(), (s.pantry.acorn || 0) + 2); } }
  if (live) {
    if (k === 'hub') { h.Rto = hubR(); G.fx.push({ k: 'ring', x: 0, y: -40, r: h.Rto, life: 1.4, max: 1.4, col: A.col }); }
    else if (!lv) {
      h.opening = { k, t0: G.t };
      h.pan = { x: A.x * 0.82, y: A.y * 0.82 - 20, t0: G.t + 0.3, t1: G.t + 4.2 };
      for (const L of LANDMARKS) if (L.area === k) h.props.push({ hb: L.id, x: L.x, y: L.y, lm: L, born: G.t + 2 });
      h.props.push(...areaProps(k, G.t + 2));
      addAreaDecor(k);
    } else { h.arTo = h.arTo || {}; G.fx.push({ k: 'ring', x: A.x, y: A.y, r: areaR(k), life: 1.4, max: 1.4, col: A.col }); }
    if (!G.testMode) {
      addMsg(k === 'hub' ? `The Heart Clearing grows! (level ${lv + 1})` : !lv ? `A lantern path opens through the gloom to the ${A.name}!` : `The ${A.name} grows! (level ${lv + 1})`, 3.6, true);
      Snd.play(!lv && k !== 'hub' ? 'evolve' : 'levelup'); shake(2);
    }
    buildShapes();
  }
  checkHeart();
  saveSanct();
  checkQuests();
  if (UI.cur === 'hub') UI.hubHud();
  return true;
}
function updatePaths(dt) {
  const h = G.hub;
  // effects age at home too (rings and flashes would otherwise hang in the air)
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.life -= dt; if (f.life <= 0) removeAt(G.fx, i); }
  // areas you grow push the gloom back smoothly
  for (const k of PATH_KEYS) { if (!areaOpen(k)) continue; const to = areaR(k); if (h.ar[k] === undefined) h.ar[k] = to; if (h.ar[k] < to) h.ar[k] = Math.min(to, h.ar[k] + dt * 90); }
  const op = h.opening;
  if (op) {
    const t = G.t - op.t0;
    if (!op.lit && t > 1.2) { op.lit = 1; const A = AREAS[op.k]; if (!G.testMode) { burst(A.x, A.y - 20, 40, A.col, 220, 1.2); G.fx.push({ k: 'ring', x: A.x, y: A.y, r: areaR(op.k), life: 1.3, max: 1.3, col: A.col }); Snd.play('bloom', 6); } }
    if (t > 2.4) h.opening = null;
  }
  buildShapes();
  // the camera follows the new path out and comes back
  const pan = h.pan;
  if (pan) {
    if (G.t > pan.t1 || UI.cur !== 'hub') h.pan = null;
    else if (G.t > pan.t0) {
      // its own smoothed camera, out to the new area and back to you at the end
      if (pan.cx === undefined) { pan.cx = G.cam.x; pan.cy = G.cam.y; }
      const back = G.t > pan.t1 - 1.0, tx = back ? G.player.x : pan.x, ty = back ? G.player.y : pan.y, k = 1 - Math.exp(-(back ? 5 : 2.6) * dt);
      pan.cx += (tx - pan.cx) * k; pan.cy += (ty - pan.cy) * k;
      G.cam.x = pan.cx; G.cam.y = pan.cy;
    }
  }
}

// ---- Heartseeds from the realms you heal ----
// one Heartseed for every night, however it went, plus a rare one if you found it out there
function seedsFromNight(won, pc, prev) {
  const s = sanct(), why = ['your night'];
  if (G.run && G.run.hsFound) why.push('the rare Heartseed you found');
  s.firstSeed = 1;
  s.hs += why.length;
  Save.d.stats.hsGot = (Save.d.stats.hsGot || 0) + why.length;
  return { n: why.length, why };
}
const pantryCap = () => 30 + 10 * areaLv('picnic');
const stirW = () => 0.2 + 0.02 * Math.max(0, areaLv('picnic') - 1);
const bugMax = () => Math.min(Object.values(sanct().jar || {}).reduce((a, b) => a + Math.max(0, b), 0), 3 + (areaOpen('glade') ? 3 + 2 * areaLv('glade') : 0));
const nightsCap = () => 4 + 2 * Math.max(1, areaLv('well'));

// ---- the Garden Grove: plant an ingredient, and after a night it grows into more ----
// a field of single planter tiles, six to a row: 8 tiles at first, 4 more each time the garden grows (24 at most)
const PLOT_COLS = 5, PLOT_DX = 46, PLOT_DY = 38;   // a field of rows (Dec 9): 10 places at first, 30 at full size
function plotCount() { return areaOpen('garden') ? 5 + 5 * areaLv('garden') : 0; }
function plotPos(i) { const A = AREAS.garden, row = Math.floor(i / PLOT_COLS), col = i % PLOT_COLS; return { x: A.x + (col - (PLOT_COLS - 1) / 2) * PLOT_DX, y: A.y - 34 + row * PLOT_DY }; }
function plotRows() { return Math.ceil(plotCount() / PLOT_COLS); }
function ensurePlots() { const s = sanct(); s.plots = s.plots || []; while (s.plots.length < plotCount()) s.plots.push({ k: null, c: 0 }); return s.plots; }
function plotRipe(P) { return !!(P && P.k && (sanct().cyc > P.c || (P.w && Date.now() - P.w >= WATER_MS))); }
function harvestYield() { return 1; }   // one seed, one crop; the field grows instead
function plantPlot(i, k) {
  const s = sanct(), P = ensurePlots()[i];
  if (!P || P.k || !INGR[k]) return false;   // seeds come free from the Seed Box
  P.k = k; P.c = s.cyc; P.t = Date.now(); P.w = 0;
  Save.d.stats.planted = (Save.d.stats.planted || 0) + 1;
  if (G.state === 'hub' && !G.testMode) { const q = plotPos(i); burst(q.x, q.y, G.quiet ? 3 : 10, '#9fe05a', 70, 0.5); if (!G.quiet) Snd.play('grow', 1); }
  saveSanct();
  return true;
}
function harvestPlot(i) {
  const s = sanct(), P = ensurePlots()[i];
  if (!plotRipe(P)) return 0;
  const k = P.k, n = harvestYield();
  s.pantry = s.pantry || {};
  s.pantry[k] = Math.min(pantryCap(), (s.pantry[k] || 0) + n);
  P.k = null; P.w = 0;
  Save.d.stats.harvested = (Save.d.stats.harvested || 0) + n;
  if (G.state === 'hub' && !G.testMode) { const q = plotPos(i); if (!G.quiet) addText(q.x, q.y - 30, `+${n} ${INGR[k].name}`, INGR[k].col, 13, true); burst(q.x, q.y - 10, G.quiet ? 4 : 14, INGR[k].col, 100, 0.6); if (!G.quiet) Snd.play('coin'); }
  saveSanct(); if (!G.quiet) checkQuests();
  return n;
}
// what you can do at a plot changes as it grows, so the prompt is rebuilt each time you walk up
const PLOT_T = [];
function plotTarget(i) {
  const P = sanct().plots[i], key = (P && P.k) + ':' + plotRipe(P) + ':' + canWater(P) + ':' + !!(P && P.w);
  let t = PLOT_T[i];
  if (!t || t.key !== key) t = PLOT_T[i] = { id: 'plot', i, key, act: plotRipe(P) ? `Harvest the ${INGR[P.k].name}` : canWater(P) ? `Water the ${INGR[P.k].name} (ripe in a minute)` : P && P.k ? (P.w ? `${INGR[P.k].name} growing: ripe very soon` : `${INGR[P.k].name} growing: ripe after a night`) : 'Plant something' };
  return t;
}
// sealed paths: a dark gap at the edge of the clearing, pointing at what lies beyond
const SEALED = {};
function sealedSpot(k) {
  const A = AREAS[k], d = Math.hypot(A.x, A.y), R = (G.hub ? G.hub.R : hubR()) - 34;
  const q = SEALED[k] || (SEALED[k] = { id: 'sealed', k, act: `A path into the gloom: plant a Heartseed to open the ${A.name}` });
  q.x = (A.x / d) * R; q.y = (A.y / d) * R;
  return q;
}
function harvestIn(poly) { let n = 0; ensurePlots().forEach((P, i) => { const q = plotPos(i); if (plotRipe(P) && inPoly(q.x, q.y, poly)) n += harvestPlot(i); }); return n; }

// a few things that make each area feel like a place
function addAreaDecor(k) {
  const h = G.hub, A = AREAS[k], R = AREA_R[AREA_MAX] - 20;
  h.decor = (h.decor || []).filter((d) => d.k !== k);
  const n = { well: 26, picnic: 34, glade: 30, garden: 18, meadow: 46, field: 22 }[k] || 0;
  for (let i = 0; i < n; i++) {
    const a = hash2(i, 11, k.length) * TAU, d = 50 + Math.sqrt(hash2(i, 7, k.length * 3)) * R, x = A.x + Math.cos(a) * d, y = A.y + Math.sin(a) * d * 0.8;
    if (liveMarks().some((L) => L.area === k && Math.hypot(L.x - x, L.y - y) < L.r + 16)) continue;
    if (k === 'garden' && Math.abs(x - A.x) < 200 && y > A.y - 90 && y < A.y + 180) continue;
    if (k === 'picnic' && Math.hypot(x - A.x, (y - A.y) / 0.7) < 130) continue;
    if (k === 'field' && Math.hypot(x - A.x, (y - A.y) / 0.8) < 150) continue;
    h.decor.push({ k, x, y, v: hash2(i, 3, 5), d });
  }
}
