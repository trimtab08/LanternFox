// ---------- the Sanctuary, made homier: campfire feasts, watered crops, the meadow and Tansy the Peddler ----------

// ---- the campfire and its stumps ----
function campStumps() {
  const A = AREAS.picnic, out = [];
  // a ring of seats with a gap at the front, where you walk up to the fire
  for (let i = 0; i < 7; i++) { const a = (130 + i * 280 / 6) * Math.PI / 180; out.push({ x: A.x + Math.cos(a) * 96, y: A.y + Math.sin(a) * 64 }); }
  return out;
}
function homeExtraProps() {
  const s = sanct(), out = [];
  for (const k of ['picnic', 'garden']) if (areaOpen(k)) out.push(...areaProps(k));
  for (const d of s.decor || []) out.push({ dc: d.k, x: d.x, y: d.y, ref: d });
  return out;
}
// props that come with an area: stumps round the campfire, a scarecrow and a water barrel by the farm
function areaProps(k, born) {
  const A = AREAS[k];
  if (k === 'picnic') return campStumps().map((q, i) => ({ hb: 'stump', x: q.x, y: q.y, seat: i, born }));
  if (k === 'garden') return [];   // the farm's things are ink props now (05e_inkareas.js)
  return [];
}
// a feast: animals walk to the fire, sit on the stumps and each eats one treat
function startFeast(want) {
  const s = sanct(), T = s.treats || {}, h = G.hub;
  if (!h || !areaOpen('picnic') || (h.feast && h.feast.until > G.t)) return 0;
  let have = RECIPE_KEYS.reduce((n, k) => n + (T[k] || 0), 0);
  const seats = campStumps(), n = Math.min(seats.length, have, want || seats.length);
  if (!n) return 0;
  const A = AREAS.picnic, pool = G.wild.filter((a) => a.res && a.state !== 'carried' && !a.arriving);
  // favourites first, then those already out and about, then whoever is closest to the fire
  const score = (a) => { const t = tasteOf(a); return (t.love && T[t.love] ? 3 : 0) + (a.hidden ? 0 : 2) - Math.hypot(a.x - A.x, a.y - A.y) / 1000; };
  const guests = pool.sort((a, b) => score(b) - score(a)).slice(0, n);
  const until = G.t + 16;
  h.feast = { t: G.t, until, n: guests.length };
  guests.forEach((a, i) => {
    const q = seats[i];
    a.feast = { seat: i, x: q.x, y: q.y, k: null, eatT: 0, done: false };
    a.gather = until; a.homing = 0; a.st = 'walk';
  });
  if (!G.testMode) { addMsg(`The smell of cooking drifts over the Sanctuary... ${guests.length} ${guests.length === 1 ? 'friend comes' : 'friends come'} to the fire!`, 3, true); Snd.play('song'); }
  return guests.length;
}
function updateFeast(dt) {
  const h = G.hub;
  if (!h || !h.feast) return;
  const A = AREAS.picnic, F = h.feast;
  let left = 0;
  for (const a of G.wild) {
    const f = a.feast;
    if (!f) continue;
    left++;
    const dx = f.x - a.x, dy = f.y - a.y, d = Math.hypot(dx, dy);
    a.tx = f.x; a.ty = f.y; a.t = 1;
    if (!f.at && d > 4) { const sp = Math.max(120, a.d.spd * 2.6) * dt; a.x += dx / d * Math.min(d, sp); a.y += dy / d * Math.min(d, sp); a.face = dx > 0 ? 1 : -1; a.moving = true; if (G.t - F.t > 7) { a.x = f.x; a.y = f.y; } continue; }
    if (!f.at) { f.at = G.t; a.x = f.x; a.y = f.y; }
    a.moving = false; a.face = A.x > a.x ? 1 : -1;
    // a moment to settle, then the treat, then a happy little while before wandering off
    if (!f.k && G.t - f.at > 0.8) {
      const k = bestTreatFor(a);
      if (k) { f.k = k; const r = feedAnimal(a, k); f.lvl = r ? r.lvl : 0; f.eatT = G.t; }
      else f.done = true;
    }
    if (f.k && G.t - f.eatT < 4.5 && !G.testMode && rnd() < dt * 5 && G.parts.length < 400) G.parts.push({ x: a.x + a.face * 8, y: a.y - 10, vx: rr(-20, 20), vy: rr(-40, -10), life: 0.5, max: 0.5, sz: 1.8, col: RECIPES[f.k].col || '#f4dca8', glow: false, drag: 2 });
    if ((f.k && G.t - f.eatT > 6) || f.done || G.t > F.until) { a.feast = null; a.gather = G.t; a.st = null; left--; }
  }
  if (!left || G.t > F.until + 3) { for (const a of G.wild) if (a.feast) { a.feast = null; a.gather = G.t; } h.feast = null; }
}
// the fire itself: flames drawn live over the campfire
function drawCampFlames(x, y) {
  const t = G.t;
  for (let i = 0; i < 3; i++) {
    const ph = t * (7 + i) + i * 2, h = 26 + Math.sin(ph) * 5 - i * 6, w = 11 - i * 2.5, ox = Math.sin(t * 3 + i * 1.7) * 2;
    ctx.fillStyle = ['rgba(255,120,40,.92)', 'rgba(255,190,70,.95)', 'rgba(255,245,190,.95)'][i];
    ctx.beginPath(); ctx.moveTo(x - w + ox * 0.3, y - 12); ctx.quadraticCurveTo(x - w * 0.6 + ox, y - 12 - h * 0.6, x + ox, y - 12 - h); ctx.quadraticCurveTo(x + w * 0.6 + ox, y - 12 - h * 0.6, x + w + ox * 0.3, y - 12); ctx.closePath(); ctx.fill();
  }
  if (!G.testMode && Math.random() < 0.3 && G.parts.length < 400) G.parts.push({ x: x + rr(-6, 6), y: y - 30, vx: rr(-10, 10), vy: rr(-60, -30), life: 0.9, max: 0.9, sz: 1.6, col: '#ffb070', glow: true, drag: 0.5 });
}
function drawFeastPlates() {
  for (const a of G.wild) {
    const f = a.feast;
    if (!f || !f.k || G.t - f.eatT > 4.5 || !inView(a.x, a.y, 30)) continue;
    const ic = SPR.icons['treat_' + f.k];
    if (ic) { const s = 15, b = Math.sin((G.t - f.eatT) * 9) * 1.2; ctx.drawImage(ic, a.x + a.face * 12 - s / 2, a.y - 14 - s / 2 + b, s, s); }
  }
}

// ---- crops: ripe after a night, or within a minute of watering (each plot drinks once a day) ----
const WATER_MS = 60000;
function plotGrowth(P) {
  if (!P || !P.k) return 0;
  if (sanct().cyc > P.c) return 1;
  return P.w ? Math.min(1, (Date.now() - P.w) / WATER_MS) : 0.15;
}
function canWater(P) { return !!(P && P.k && plotGrowth(P) < 1 && !P.w && P.wc !== sanct().cyc); }
function waterPlot(i) {
  const s = sanct(), P = ensurePlots()[i];
  if (!canWater(P)) return false;
  P.w = Date.now(); P.wc = s.cyc;
  Save.d.stats.watered = (Save.d.stats.watered || 0) + 1;
  if (G.state === 'hub' && !G.testMode) { const q = plotPos(i); for (let k = 0; k < (G.quiet ? 4 : 14); k++) G.parts.push({ x: q.x + rr(-18, 18), y: q.y - 34 - rr(0, 10), vx: rr(-6, 6), vy: rr(60, 110), life: 0.45, max: 0.45, sz: 2, col: '#7fd8ff', glow: false, drag: 0 }); if (!G.quiet) { addText(q.x, q.y - 36, 'Watered! Ripe in a minute', '#7fd8ff', 12, false); Snd.play('heal'); } }
  saveSanct();
  return true;
}
function waterIn(poly) { let n = 0; ensurePlots().forEach((P, i) => { const q = plotPos(i); if (canWater(P) && inPoly(q.x, q.y, poly) && waterPlot(i)) n++; }); return n; }

// ---- the Wildflower Meadow: plant whatever you like ----
// plants you can buy at the Seed Cart: flowers and trees from home, and the strange plants of each realm you've played
function decorChoices() {
  const out = [];
  const lands = LAND_KEYS.filter((k) => LANDS[k].flora && (landBest(k) > 0 || landBestM2(k) > 0 || (Save.d.landWins || {})[k]));
  for (const pre of [''].concat(lands.map((k) => LANDS[k].flora))) for (const e of ESS) for (const t of [2, 3]) {
    const key = pre + e + t;
    if (SPR.plants[key]) out.push({ key, cost: t === 3 ? 60 : 20, realm: pre ? lands.find((k) => LANDS[k].flora === pre) : null });
  }
  return out;
}
function plantDecor(key, x, y) {
  const s = sanct(), c = decorChoices().find((q) => q.key === key);
  if (!c || Save.d.petals < c.cost) return false;
  if (homeD(x, y) > -14) return false;
  s.decor = s.decor || [];
  if (s.decor.length >= 160) return false;
  Save.d.petals -= c.cost;
  const d = { k: key, x: Math.round(x), y: Math.round(y) };
  s.decor.push(d);
  if (G.hub) G.hub.props.push({ dc: key, x: d.x, y: d.y, ref: d, born: G.t });
  if (G.state === 'hub' && !G.testMode) { burst(x, y - 10, 14, '#9fe05a', 90, 0.6); Snd.play('grow', 2); }
  saveSanct();
  return true;
}
function digDecor(d) {
  const s = sanct(), i = (s.decor || []).indexOf(d);
  if (i < 0) return false;
  s.decor.splice(i, 1);
  const c = decorChoices().find((q) => q.key === d.k);
  Save.d.petals += Math.round((c ? c.cost : 20) / 2);
  if (G.hub) G.hub.props = G.hub.props.filter((q) => q.ref !== d);
  saveSanct();
  return true;
}
function decorNear(x, y) { let best = null, bd = 34; for (const d of sanct().decor || []) { const dd = Math.hypot(d.x - x, d.y - y); if (dd < bd) { bd = dd; best = d; } } return best; }
function drawDecorPlant(q) {
  const sp = SPR.plants[q.dc];
  if (!sp) return;
  const grow = q.born ? Math.min(1, (G.t - q.born) / 0.5) : 1, sw = Math.sin(G.t * 1.4 + q.x * 0.05) * 0.03;
  ctx.setTransform(RK * grow, RK * sw, 0, RK * grow, ROX + q.x * RK, ROY + q.y * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  wt();
}

// ---- Tansy the Peddler buys the keepsakes you don't need ----
const SELL_PRICE = [0, 15, 35, 75, 160, 320];
function sellKeepsake(i) {
  const s = sanct(), ks = s.seeds[i];
  if (!ks) return 0;
  const v = SELL_PRICE[ks.t] || 15;
  s.seeds.splice(i, 1);
  if (G.hub && G.hub.sel >= s.seeds.length) G.hub.sel = -1;
  if (G.hub && G.hub.sel === i) G.hub.sel = -1; else if (G.hub && G.hub.sel > i) G.hub.sel--;
  Save.d.petals += v;
  Save.d.stats.sold = (Save.d.stats.sold || 0) + 1;
  if (!G.testMode) Snd.play('coin');
  saveSanct();
  return v;
}
// sell every keepsake of one kind and star at once, keeping the first if asked
function sellAllLike(k, t, keep) {
  const s = sanct(); let v = 0, kept = 0;
  for (let i = s.seeds.length - 1; i >= 0; i--) { const q = s.seeds[i]; if (q.k !== k || q.t !== t) continue; v += sellKeepsake(i); }
  return v;
}
function updateHome2(dt) { updateFeast(dt); }
// a picture of a plant, for the Seed Cart
const PLANT_URL = {};
function plantUrl(k) { if (PLANT_URL[k] === undefined) { const sp = SPR.plants[k]; try { PLANT_URL[k] = sp ? sp.cv.toDataURL() : ''; } catch (e) { PLANT_URL[k] = ''; } } return PLANT_URL[k]; }

// the satchel tray groups keepsakes by kind and stars; i is the first one of each group
function satGroups() {
  const out = [], at = {};
  (sanct().seeds || []).forEach((sd, i) => { const k = sd.k + ':' + sd.t; if (at[k] === undefined) { at[k] = out.length; out.push({ k: sd.k, t: sd.t, n: 0, i }); } out[at[k]].n++; });
  return out;
}
