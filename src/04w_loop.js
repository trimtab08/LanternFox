// ---------- One loop (Dec 14, 2026): Heartseeds, totem boons and tonight's meal ----------
// Ben, after the loop review: "Let's do 1-3 I like the direction."
// 1. The totem is the upgrade. A Heartseed planted in the Moonwell grove grows into a totem, and you carve the boon it
//    carries (the old Den's list) right there. Stat points are gone; the Den only shows what you carry.
// 2. The campfire has one job: tonight's meal. One dish, served before a night, gives a boon for that night, and every
//    friend at the table makes it stronger. Friendship hearts, treats handed out one by one, gift piles and the hidden
//    restoration number are retired; petting stays as a reaction.
// 3. One seed a night. The Heartseed and the nightly totem are one thing now: plant it at the Heart Tree to open or grow
//    a part of the Sanctuary, or in the Moonwell grove as a totem. The Heart Tree's level counts the seeds you planted.
// Functions here replace earlier ones of the same name (this file is read later).

// ---- Heartseeds: one kind of seed ----
function giveSeeds(n) { if (!(n > 0)) return 0; const s = sanct(); s.hs = (s.hs || 0) + n; Save.d.stats.hsGot = (Save.d.stats.hsGot || 0) + n; return n; }
function milesReached() { const f = forestEver(); let n = 0; for (const m of WG_MILES) if (f >= m) n++; if (f >= 1e8) n += Math.floor((f - 1e8) / 1e8); return n; }
function totemsHeld() { return Math.max(0, sanct().hs || 0); }   // every Heartseed in hand can become a totem
function totemsEarned() { return wg().totems.length + totemsHeld(); }
// forest marks (1 ha, 10 ha, 1 km²...) each send one more Heartseed, once
function seedMiles() { const s = sanct(), n = milesReached(), had = s.milePaid || 0; if (n <= had) return 0; s.milePaid = n; return giveSeeds(n - had); }
function seedsFromNight(won, pc, prev) {
  const s = sanct(), why = ['your night'];
  if (G.run && G.run.hsFound) why.push('the rare Heartseed you found');
  s.firstSeed = 1;
  let n = giveSeeds(why.length);
  const m = seedMiles(); if (m) { n += m; why.push('all the forest you have grown'); }
  return { n, why };
}
// the night used to send a totem as well as a Heartseed; now it is the one seed, and the meal is eaten
function nightTotem() { mealNightEnd(); tutNightEnd(); return false; }

// ---- old saves ----
const AREA_COST_OLD = (lv) => (lv <= 0 ? 1 : lv);
function loopMigrate(s) {
  if (s.loopV) return; s.loopV = 1;
  const d = Save.d, st = d.stats || {}, W = s.wg || (s.wg = { totems: [], soil: 'vale' }), note = { hs: 0, ks: 0, petals: 0, carved: 0 };
  const fresh = !(st.runs > 0) && !W.totems.length && !(s.visits > 0);
  // totems in hand become Heartseeds (a new game starts with the one the grove used to give)
  const f = st.forestAll || 0; let miles = 0; for (const m of WG_MILES) if (f >= m) miles++; if (f >= 1e8) miles += Math.floor((f - 1e8) / 1e8);
  s.milePaid = miles;
  const held = Math.max(0, 1 + (st.wgNights || 0) + (st.wgTask || 0) + miles - W.totems.length);
  s.hs = (s.hs || 0) + held; note.hs += held;
  // growing a part of the Sanctuary costs fewer seeds now: the difference comes back
  let back = 0;
  for (const k of AREA_KEYS) { const lv = (s.areas || {})[k] || 0; for (let i = (k === 'hub' ? 1 : 0); i < lv; i++) back += AREA_COST_OLD(i) - areaCost(i); }
  if (back > 0) { s.hs += back; note.hs += back; }
  // what you bought in the Den is carved into your totems; a stat point not yet spent is a blank totem, or a Heartseed
  d.up = d.up || {};
  const L = []; for (const it of SHOP) for (let i = 0; i < (d.up[it.id] || 0); i++) L.push(it.id);
  for (const t of W.totems) if (!t.b && L.length) { t.b = L.shift(); note.carved++; }
  const blank = W.totems.filter((t) => !t.b).length, sp = d.sp || 0;
  if (sp > blank) { s.hs += sp - blank; note.hs += sp - blank; }
  d.sp = 0;
  // keepsakes still in the satchel are sold: Tansy keeps the Seed Cart now
  if ((s.seeds || []).length) { for (const ks of s.seeds) { note.petals += SELL_PRICE[ks.t] || 15; note.ks++; } d.petals += note.petals; s.seeds = []; }
  if (!fresh) s.loopNote = note;
}
function loopHubNote() {
  const s = sanct(), n = s.loopNote, U = Save.d.up || (Save.d.up = {});
  for (const it of SHOP) { const c = wg().totems.filter((q) => q.b === it.id).length; if ((U[it.id] || 0) < c) U[it.id] = c; }   // a carved totem always counts
  if (!n) return; delete s.loopNote;
  if (G.testMode) return;
  addMsg('New: every seed is a Heartseed, and totems carry your boons', 7, true);
  if (n.ks) addMsg(`Tansy bought your last ${n.ks} keepsake${n.ks > 1 ? 's' : ''} for ${fmtNum(n.petals)} moonpetals`, 5);
}

// ---- the Heart Tree grows with the Heartseeds you have planted ----
const HEART_SEEDS = [0, 2, 4, 7, 10, 14, 18, 23, 28];
function seedsPlanted() { const s = sanct(); let n = wg().totems.length; for (const k of AREA_KEYS) { const lv = (s.areas || {})[k] || 0; for (let i = (k === 'hub' ? 1 : 0); i < lv; i++) n += areaCost(i); } return n; }
function heartAt(l) { return l < HEART_SEEDS.length ? HEART_SEEDS[l] : HEART_SEEDS[8] + 6 * (l - 8); }
function levelFor(v) { let l = 0; while (v >= heartAt(l + 1) && l < 200) l++; return l; }
function checkHeart() {
  const s = sanct(), lv = levelFor(seedsPlanted());
  if (lv <= s.level) return;
  while (s.level < lv) { s.level++; const b = BLESSINGS[s.level]; if (!G.testMode && b) UI.blessToast(b, s.level); }
  if (G.hub) { G.hub.Rto = sanctR(); G.hub.lvlT = 2.4; }
  if (!G.testMode && G.hub) { addMsg(`The Heart Tree grows! (level ${s.level})`, 3.4, true); Snd.play('levelup'); shake(3); if (!G.hub.inWG) G.fx.push({ k: 'ring', x: 0, y: -40, r: 260, life: 1.2, max: 1.2, col: '#ffe28a' }); }
  checkTendUnlocks();
  Save.write();
}

// ---- totem boons ----
const BOON_ICON = { luck: 'clover', growth: 'jar', might: 'fang' };
const boonIcon = (id) => BOON_ICON[id] || id;
const boonOf = (id) => SHOP.find((it) => it.id === id) || null;
const boonLv = (id) => (Save.d.up && Save.d.up[id]) || 0;
function blankTotems() { return wg().totems.filter((t) => !t.b).length; }
function boonsFull() { return SHOP.every((it) => boonLv(it.id) >= it.max); }
// carve boon `id` into totem i. Carving again moves the level; nothing is lost.
function boonCarve(i, id) {
  const t = wg().totems[i], it = boonOf(id), U = Save.d.up || (Save.d.up = {});
  if (!t || !it) return false;
  if (t.b === id) return true;
  if ((U[id] || 0) >= it.max) return false;
  if (t.b) U[t.b] = Math.max(0, (U[t.b] || 0) - 1); else Save.d.stats.bought = (Save.d.stats.bought || 0) + 1;
  U[id] = (U[id] || 0) + 1; t.b = id;
  if (!G.testMode && G.hub) { G.fx.push({ k: 'ring', x: t.x, y: t.y - 40, r: 70, life: 0.9, max: 0.9, col: '#ffe9a8' }); burst(t.x, t.y - 50, 22, '#ffe9a8', 160, 0.9); Snd.play('buy'); addText(t.x, t.y - 120, `${it.name}: ${it.desc}`, '#ffe9a8', 14, true); }
  saveSanct(); Save.write(); checkQuests(); wgHud();
  return true;
}
function totemNear(x, y, r) { const T = wg().totems; let best = -1, bd = r; for (let i = 0; i < T.length; i++) { const d = Math.hypot(T[i].x - x, T[i].y - 12 - y); if (d < bd) { bd = d; best = i; } } return best; }
// a hanging plaque on each totem shows the boon it carries; a blank one waits with a slow gold pulse
function drawBoonPlaque(q) {
  const t = wg().totems[q.v]; if (!t) return;
  const age = t.born === undefined ? 9 : G.t - t.born; if (age < 0.7) return;
  const k = Math.min(1, (age - 0.7) / 0.4), x = q.x, y = q.y - 44 + Math.sin(G.t * 1.6 + q.ph) * 1.2, r = 14 * k;
  ctx.save();
  ctx.strokeStyle = IK_INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y - r - 9); ctx.lineTo(x - 3, y - r + 1); ctx.moveTo(x + 7, y - r - 9); ctx.lineTo(x + 3, y - r + 1); ctx.stroke();
  if (t.b) {
    ctx.fillStyle = '#f3e2c8'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e1c9a0'; ctx.beginPath(); ctx.arc(x, y, r, 0.35, Math.PI - 0.35); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = IK_INK; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    const ic = SPR.icons[boonIcon(t.b)]; if (ic) ctx.drawImage(ic, x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44);
  } else {
    const pu = 0.5 + 0.5 * Math.sin(G.t * 3 + q.ph);
    ctx.fillStyle = 'rgba(42,22,48,.55)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,226,138,${(0.55 + 0.45 * pu).toFixed(3)})`; ctx.lineWidth = 2.6; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -G.t * 6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = `rgba(255,226,138,${(0.6 + 0.4 * pu).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// ---- tonight's meal ----
// each dish gives one boon for one night; [what, how much with nobody at the table]
const MEALS = { tart: ['hp', 0.08], jelly: ['xp', 0.06], candy: ['speed', 0.04], jam: ['dmg', 0.06], bar: ['crit', 0.03], stew: ['heal', 0.12], soup: ['cd', 0.035], cookie: ['grove', 0.08], crumble: ['magnet', 0.2], mix: ['petals', 0.1] };
const MEAL_STEP = 0.15, MEAL_PTS = 10;   // every friend at the table adds 15% of the dish's boon, up to +150%
function mealSeats() { return Math.min(7, 2 + Math.max(1, areaLv('picnic'))); }
const mealMul = (pts) => 1 + MEAL_STEP * Math.min(MEAL_PTS, Math.max(0, pts));
const tasteLvl = (who, k) => { const t = TASTES[who] || {}; return t.love === k ? 2 : (t.like || []).includes(k) ? 1 : 0; };
const mealKin = () => (hasBlessing('kinhome') ? 1.25 : 1);
// who would sit down to this dish: anyone who asked for it first, then those who love it, then those who like it
function mealGuests(k, n) {
  const s = sanct(), R = s.reqs || [];
  const score = (r) => (R.some((q) => !q.done && q.type === 'treat' && q.want === k && q.nm === r.nm && q.sp === (r.fr || r.sp)) ? 4 : 0) + tasteLvl(r.fr || r.sp, k);
  return s.residents.map((r, i) => ({ r, sc: score(r) - i * 1e-4 })).sort((a, b) => b.sc - a.sc).slice(0, Math.max(0, n)).map((o) => o.r);
}
function mealPlan(k) {
  const s = sanct(), have = (s.treats || {})[k] || 0, guests = mealGuests(k, Math.min(mealSeats(), have));
  let pts = 0; for (const r of guests) pts += [1, 1.5, 2][tasteLvl(r.fr || r.sp, k)];
  pts *= mealKin();
  const M = MEALS[k]; return { k, guests, n: guests.length, pts: Math.round(pts * 100) / 100, key: M[0], v: M[1] * mealMul(pts), use: Math.max(1, guests.length) };
}
const mealText = (m) => (m && BUFF_TXT[m.key] ? BUFF_TXT[m.key](m.v) : '');
function mealNow() { const m = sanct().meal; return m && MEALS[m.k] ? m : null; }
function mealBuff() { const m = mealNow(); return m ? { [m.key]: m.v } : null; }
function serveMeal(k) {
  const s = sanct(), T = s.treats || {}, st = Save.d.stats;
  if (!MEALS[k] || !(T[k] > 0) || !areaOpen('picnic')) return null;
  const P = mealPlan(k), seen = s.tasteSeen || (s.tasteSeen = {});
  let favs = 0;
  for (const r of P.guests) { const who = r.fr || r.sp, lvl = tasteLvl(who, k), tk = who + ':' + k; if (seen[tk] === undefined && lvl === 2) favs++; seen[tk] = lvl; }
  T[k] -= P.use;
  s.meal = { k, n: P.n, pts: P.pts, key: P.key, v: P.v };
  st.meals = (st.meals || 0) + 1; st.fed = (st.fed || 0) + P.n; st.bestGuests = Math.max(st.bestGuests || 0, P.n);
  if (G.hub && G.state === 'hub') startMealFeast(k, P.guests);
  if (!G.testMode) { addMsg(`Tonight's meal: ${RECIPES[k].name}. ${P.n ? `${P.n} at the table` : 'You eat alone'}: ${mealText(s.meal)} for your next night${favs ? '. You found a favourite!' : ''}`, 5, true); Snd.play('song'); }
  saveSanct(); checkQuests();
  if (UI.cur === 'hub') UI.hubHud();
  return s.meal;
}
// the meal goes with you into one night and is gone when that night ends
function mealNightEnd() { if (G.mealBuff && !G.arena) { delete sanct().meal; G.mealBuff = null; } }
// cook a pot: as many helpings as the table has seats, if the pantry holds enough (a perfect stir makes two from each pair)
function cookPot(a, b, perfect) {
  if (!canCook(a, b)) return null;
  const s = sanct(), P = s.pantry, seats = mealSeats(), pairs = a === b ? Math.floor((P[a] || 0) / 2) : Math.min(P[a] || 0, P[b] || 0);
  const c = Math.max(1, Math.min(pairs, perfect ? Math.ceil(seats / 2) : seats)), n = c * (perfect ? 2 : 1), k = recipeFor(a, b);
  P[a] -= c; P[b] -= c;
  s.treats = s.treats || {}; s.treats[k] = (s.treats[k] || 0) + n;
  s.recipes = s.recipes || {}; const fresh = !s.recipes[k]; s.recipes[k] = 1;
  Save.d.stats.cooked = (Save.d.stats.cooked || 0) + n;
  Save.write();
  return { k, n, fresh, used: c };
}
// the feast you can see: the guests who are out and about walk to the fire, sit on the stumps and eat
function startFeast(want) { return 0; }
function startMealFeast(k, recs) {
  const h = G.hub; if (!h || !areaOpen('picnic')) return 0;
  for (const a of G.wild) if (a.feast) feastLeave(a);
  const seats = campStumps(), guests = G.wild.filter((a) => a.res && recs.includes(a.res) && a.state !== 'carried' && !a.arriving && !a.wait).slice(0, seats.length), until = G.t + 16;
  h.feast = { t: G.t, until, n: guests.length, dish: k };
  const A = AREAS.picnic, ad = Math.hypot(A.x, A.y) || 1;
  guests.forEach((a, i) => {
    const q = seats[i]; a.feast = { seat: i, x: q.x, y: q.y, k: null, eatT: 0, done: false }; a.gather = until; a.homing = 0; a.st = 'walk';
    // friends live out in the Moonwell grove now: they come up the path from the clearing
    if (Math.hypot(a.x - q.x, a.y - q.y) > 700) { a.feast.far = { x: a.x, y: a.y }; a.x = A.x - A.x / ad * (250 + i * 22) + rr(-30, 30); a.y = A.y - A.y / ad * (250 + i * 22) + rr(-30, 30); }
  });
  return guests.length;
}
function feastBite(a, k) {
  const lvl = tasteLvl(a.fr || a.sp, k), req = reqFor(a);
  if (req && req.type === 'treat' && req.want === k) { finishRequest(req, a); return 2; }
  a.petT = G.t;
  (G.hub.hearts || (G.hub.hearts = [])).push({ x: a.x, y: a.y - 14, t: G.t, n: [1, 3, 6][lvl] });
  const nm = RECIPES[k].name, words = [[`${nm}? Oh. Um. Thank you.`, 'It is... food! Thank you.'], ['Mmm, that is tasty!', `I like ${nm}!`], ['It is my favourite!!', `${nm}! How did you know?`, 'Best. Meal. Ever.']][lvl];
  say(a, canSpeak() ? pick(words) : ['*sniff sniff*', '*happy munching*', '*the happiest munching*'][lvl], false);
  if (!G.testMode) Snd.play(lvl === 2 ? 'friend' : 'pet', WILD_KEYS.indexOf(a.sp));
  return lvl;
}
function feastLeave(a) {
  const f = a.feast; a.feast = null; a.gather = G.t; a.st = null;
  if (f && f.far && G.hub) { const A = AREAS.picnic, ad = Math.hypot(A.x, A.y) || 1; a.tx = A.x - A.x / ad * 300; a.ty = A.y - A.y / ad * 300; a.t = 6; (G.hub.feastBack || (G.hub.feastBack = [])).push({ a, t: G.t + 3.4, x: f.far.x, y: f.far.y }); }
}
function updateFeast(dt) {
  const h = G.hub;
  if (h && h.feastBack && h.feastBack.length) for (let i = h.feastBack.length - 1; i >= 0; i--) { const b = h.feastBack[i]; if (G.t < b.t) continue; if (!b.a.feast) { if (!G.testMode && inView(b.a.x, b.a.y, 30)) burst(b.a.x, b.a.y - 8, 8, '#ffe9a8', 70, 0.5); b.a.x = b.x; b.a.y = b.y; b.a.tx = b.x; b.a.ty = b.y; b.a.t = 0; } h.feastBack.splice(i, 1); }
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
    if (!f.k && G.t - f.at > 0.8) { f.k = F.dish; f.lvl = feastBite(a, F.dish); f.eatT = G.t; }
    if (f.k && G.t - f.eatT < 4.5 && !G.testMode && rnd() < dt * 5 && G.parts.length < 400) G.parts.push({ x: a.x + a.face * 8, y: a.y - 10, vx: rr(-20, 20), vy: rr(-40, -10), life: 0.5, max: 0.5, sz: 1.8, col: RECIPES[f.k].col || '#f4dca8', glow: false, drag: 2 });
    if ((f.k && G.t - f.eatT > 6) || f.done || G.t > F.until) { feastLeave(a); left--; }
  }
  if (!left || G.t > F.until + 3) { for (const a of G.wild) if (a.feast) feastLeave(a); h.feast = null; }
}

// ---- animals at home: reactions, with no meter behind them ----
// a dish is only handed over one to one when somebody asked for it
function bestTreatFor(a) { const T = sanct().treats || {}, want = reqFor(a); return want && want.type === 'treat' && T[want.want] ? want.want : null; }
function feedAnimal(a, k) {
  const s = sanct(), T = s.treats || {};
  k = k || bestTreatFor(a);
  if (!k || !T[k]) return null;
  const req = reqFor(a);
  T[k]--;
  if (req && req.type === 'treat' && req.want === k) { finishRequest(req, a); saveSanct(); return { lvl: 2, req: true }; }
  const who = a.fr || a.sp, lvl = tasteLvl(who, k), seen = s.tasteSeen || (s.tasteSeen = {}), fresh = seen[who + ':' + k] === undefined;
  seen[who + ':' + k] = lvl;
  a.face = G.player.x < a.x ? -1 : 1;
  if (G.hub) feastBite(a, k);
  Save.d.stats.fed = (Save.d.stats.fed || 0) + 1;
  saveSanct();
  if (UI.cur === 'hub') UI.hubHud();
  return { lvl, gain: 0, fresh, k };
}
function petAnimal(a) {
  const h = G.hub, p = G.player;
  a.face = p.x < a.x ? -1 : 1; a.petT = G.t;
  (h.hearts || (h.hearts = [])).push({ x: a.x, y: a.y - 14, t: G.t, n: 3 + ri(0, 2) });
  Snd.play('pet', WILD_KEYS.indexOf(a.sp));
  if (a.res) ensureRes(a.res);
  Save.d.stats.pets = (Save.d.stats.pets || 0) + 1;
  say(a, lineFor(a), false);
  saveSanct();
  if (UI.cur === 'hub') UI.hubHud();
}
function dropGift(a) {}   // residents no longer leave petal piles: their job is the feast

// ---- what you carry into the night, in one list (the Den shows it) ----
function carryList() {
  const s = sanct(), out = [];
  const boons = SHOP.filter((it) => boonLv(it.id) > 0).map((it) => ({ icon: boonIcon(it.id), name: `${it.name} ${boonLv(it.id)}/${it.max}`, text: it.desc + (boonLv(it.id) > 1 ? ' each' : '') }));
  out.push({ head: 'Totem boons', note: `${wg().totems.length} totem${wg().totems.length === 1 ? '' : 's'} in your Moonwell grove${blankTotems() ? ` · ${blankTotems()} still blank` : ''}`, rows: boons, none: 'Plant a Heartseed in the Moonwell grove and carve a boon into the totem it grows.' });
  const m = mealNow();
  out.push({ head: "Tonight's meal", note: m ? `${m.n ? m.n + ' at the table' : 'Eaten alone'}` : '', rows: m ? [{ icon: 'treat_' + m.k, name: RECIPES[m.k].name, text: mealText(m) + ' for the next night' }] : [], none: areaOpen('picnic') ? 'Nothing cooked yet. Serve a dish at the campfire before you go.' : 'Open the Campfire Meadow with a Heartseed to cook a meal before each night.' });
  const HB = buffLines(homeBuffs());
  out.push({ head: 'Moonwell groves and rare friends', note: '', rows: HB.map((t) => ({ icon: 'grove', name: t, text: '' })), none: 'Grow a grove in the Moonwell grove to a Thicket or more.' });
  const SW = swarmOf(), SB = SW.length ? buffLines(swarmBuff(SW)) : [];
  out.push({ head: 'Firefly swarm', note: SW.length ? `${SW.length} fireflies` : '', rows: SB.map((t) => ({ icon: 'bug_' + SW[0], name: t, text: '' })), none: areaOpen('glade') ? 'Choose a swarm at the Firefly Glade.' : 'Open the Firefly Glade with a Heartseed.' });
  const bl = []; for (let i = 1; i <= s.level; i++) if (BLESSINGS[i]) bl.push({ icon: 'sprout', name: BLESSINGS[i].name, text: BLESSINGS[i].desc });
  out.push({ head: `Heart Tree · level ${s.level}`, note: `${seedsPlanted()} Heartseeds planted · next level at ${heartAt(s.level + 1)}`, rows: bl, none: 'Plant Heartseeds to grow the Heart Tree. Each level is a blessing.' });
  return out;
}
