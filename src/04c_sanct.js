// ---------- the Sanctuary: a forest you keep and add to between nights ----------
const HEART_AT = [0, 40, 110, 220, 380, 600, 880, 1250, 1700];
const SANCT_R = [430, 520, 620, 730, 850, 980, 1120, 1280, 1460];
const BLESSINGS = [
  null,
  { id: 'heartseed', name: 'Home Meadow', desc: 'Every night starts with a small meadow at your feet.' },
  { id: 'kinhome', name: 'Kin of the Heartwood', desc: "Friends at tonight's meal count for a quarter more." },
  { id: 'quickroots', name: 'Quick Roots', desc: 'Groves grow 15% faster in the night.' },
  { id: 'companion', name: 'Companion', desc: 'Your Home Meadow starts with an animal from home.' },
  { id: 'hush', name: 'Hush', desc: 'Gloomhounds run 20% slower.' },
  { id: 'oldroots', name: 'Old Roots', desc: 'Your Home Meadow starts as a Thicket.' },
  { id: 'wildpow', name: 'Wild Power', desc: 'Grove powers are 12% stronger in the night.' },
  { id: 'stagcall', name: 'Call of the Stag', desc: 'Elites and bosses that fall in a grove count twice toward Ancient.' },
];
const SEED_LIFE = [0, 20, 50, 110];
const SEED_MAXR = [0, 95, 125, 160];
const GIFT_MS = 8 * 60 * 1000, GIFT_CAP = 6;
const GIFT_V = { bunny: 2, mouse: 2, bird: 3, snail: 3, fawn: 4, stag: 10 };
// The Heart Tree always stands at the top edge of the clearing, its crown swaying out over the gloom. HEART_XY is the
// foot of its trunk, HEART_EDGE px inside the light; when the clearing grows, the tree moves up with the new edge.
// The quest board and guide stone stand in the middle, where the tree first stood (ground no keepsake could be placed on).
const HEART_EDGE = 62, HEART_XY = { x: 0, y: -268 };
function heartSync(R) {
  HEART_XY.y = -(R - HEART_EDGE); HEART_T.y = HEART_XY.y + 40;
  const q = G.hub && G.hub.props && G.hub.props.find((o) => o.hb === 'heart'); if (q) { q.x = HEART_XY.x; q.y = HEART_XY.y; }
}
const LANDMARKS = [
  { id: 'path', name: 'Path into the night', x: 0, y: 230, r: 62, act: 'Start a night', area: 'hub' },
  { id: 'den', name: 'The Den', x: -196, y: -64, r: 60, act: 'See what you carry into the night', area: 'hub' },
  { id: 'board', name: 'Quest board', x: -136, y: 56, r: 50, act: 'Read quests', area: 'hub' },
  { id: 'stone', name: 'Guide stone', x: 196, y: -70, r: 55, act: 'Open the Field Guide', area: 'hub' },
  // each lantern path leads to an area with its own landmark
  { id: 'well', name: 'Moonwell', x: AREAS.well.x, y: AREAS.well.y - 10, r: 70, act: 'Step into the Moonwell grove', area: 'well' },
  { id: 'wellmem', name: 'Memory stone', x: AREAS.well.x + 134, y: AREAS.well.y + 62, r: 34, act: 'Visit past nights', area: 'well' },   // across the court from the way in (Dec 19)
  { id: 'picnic', name: 'Campfire', x: AREAS.picnic.x, y: AREAS.picnic.y, r: 42, act: 'Cook at the campfire', area: 'picnic' },
  { id: 'seedcart', name: 'Seed Cart', x: AREAS.meadow.x - 60, y: AREAS.meadow.y - 70, r: 40, act: 'Plant something', area: 'meadow' },
  { id: 'trader', name: 'Tansy the Peddler', x: 150, y: 58, r: 52, act: "Buy seeds from Tansy's cart", area: 'hub' },
  { id: 'glowstump', name: 'Firefly Stump', x: AREAS.glade.x, y: AREAS.glade.y, r: 40, act: 'Choose your firefly swarm', area: 'glade' },
  { id: 'seedbox', name: 'Seed Box', x: AREAS.garden.x - 215, y: AREAS.garden.y - 70, r: 36, act: 'Tend the garden', area: 'garden' },
];
const ESS_I = (e) => ESS.indexOf(e);

function sanct() {
  const d = Save.d;
  if (!d.sanct) d.sanct = {};
  const s = d.sanct;
  for (const [k, v] of [['groves', []], ['seeds', []], ['arrivals', []], ['residents', []], ['nights', []], ['level', 0], ['nextId', 1], ['visits', 0], ['gifted', 0], ['plants', 0], ['friends', []], ['frArr', []], ['elves', []], ['cyc', 0], ['songC', -1], ['tendC', -1], ['ffC', -1], ['frSeen', 0]]) if (s[k] === undefined) s[k] = Array.isArray(v) ? [] : v;
  if (!s.tend) s.tend = {};
  if (!s.areas) s.areas = { hub: 1 };
  if (s.hs === undefined) s.hs = 0;
  if (!s.plots) s.plots = [];
  if (s.speakOn === undefined) s.speakOn = true;
  if (s.seeds.some((q) => !q.k)) s.seeds = s.seeds.map(asKeepsake);
  if (!s.loopV) loopMigrate(s);   // one loop (04w_loop.js)
  return s;
}
function groveValue(o) { if (o.pk) return 15 + 20 * (o.pt || 1) + Math.min(250, o.life || 0) * 0.1; const st = stageFor(o.life); return (st <= 3 ? [10, 25, 60, 120][st] : 120 + 12 * (forestLv(o.life) - 7)) * (o.a ? 1.5 : 1); }
function restoration() { const s = sanct(); let v = 0; for (const o of s.groves) v += groveValue(o); for (const r of s.residents) v += (r.fr ? 20 : 6) + 3 * hearts(r); return Math.round(v); }
// the Heart Tree never stops growing: after level 8 every 32% more restoration is another level
function heartAt(l) { return l < HEART_AT.length ? HEART_AT[l] : Math.round(HEART_AT[8] * Math.pow(1.32, l - 8)); }
function levelFor(v) { let l = 0; while (v >= heartAt(l + 1) && l < 200) l++; return l; }
function hasBlessing(id) { const s = sanct(); for (let i = 1; i <= s.level; i++) if (BLESSINGS[i] && BLESSINGS[i].id === id) return true; return false; }
// the clearing grows only with Heartseeds now; the Heart Tree's level gives blessings
function sanctR() { return hubR(); }
function capacity() { let c = heartHomes(); for (const o of sanct().groves) { if (o.pk && KEEPSAKES[o.pk]) { c += 2 + (o.pt || 1); continue; } const st = stageFor(o.life); c += [0, 1, 2, 3][Math.min(3, st)] + (st >= 5 ? 1 : 0) + (o.a ? 1 : 0); } return c; }
// how strongly each essence is rooted at home: +4% to that essence's grove powers per Sanctuary grove where it leads (up to +20%)
function essBlessings() {
  const out = { bloom: 1, glow: 1, thorn: 1, spore: 1, root: 1 };
  for (const o of sanct().groves) {
    if (stageFor(o.life) < 1) continue;
    let top = 'bloom';
    for (const e of ESS) if ((o.ess[e] || 0) > (o.ess[top] || 0)) top = e;
    out[top] = Math.min(1.2, out[top] + 0.04);
  }
  return out;
}

// ---- saving and restoring groves ----
function groveToSave(g) {
  const se = [];
  const big = [];
  for (const s of g.slots) { if (s.e) se.push(Math.floor(s.x / SLOT), Math.floor(s.y / SLOT), ESS_I(s.e)); if (s.big) big.push(Math.floor(s.x / SLOT), Math.floor(s.y / SLOT)); }
  return { id: g.id, p: g.polys.map((p) => simplifyPoly(p, 32).flatMap((q) => [Math.round(q.x), Math.round(q.y)])), ess: Object.fromEntries(ESS.map((e) => [e, Math.round(g.ess[e] * 10) / 10])), life: Math.round(g.life * 10) / 10, heart: g.heart, a: g.ancient ? 1 : 0, spread: g.spread, se, big, ...(g.piece ? { pk: g.piece.k, pt: g.piece.t, pp: g.piece.p || STAR_PTS[g.piece.t], px: g.piece.x, py: g.piece.y, ...(g.piece.r ? { pr: g.piece.r } : {}) } : {}), ...(g.tc !== undefined ? { tc: g.tc } : {}) , ...(g.wg ? { wg: 1, soil: g.soil } : {}) };
}
function groveFromSave(o) {
  const g = newGroveWithId(o.id);
  for (const f of o.p) { const p = []; for (let i = 0; i < f.length; i += 2) p.push({ x: f[i], y: f[i + 1] }); if (p.length >= 3) g.polys.push(p); }
  if (!g.polys.length) { removeGrove(g); return null; }
  for (const p of g.polys) addSlots(g, p);
  refreshGrove(g);
  for (const e of ESS) g.ess[e] = (o.ess && o.ess[e]) || 0;
  g.life = o.life || 0; g.heart = o.heart || 0; g.ancient = !!o.a; g.spread = o.spread || 0;
  const se = new Map();
  if (o.se) for (let i = 0; i + 2 < o.se.length; i += 3) se.set(nkey(o.se[i], o.se[i + 1]), ESS[o.se[i + 2]]);
  // planted spots right at the edge can fall outside the simplified outline: put them back exactly
  if (o.se) for (let i = 0; i + 2 < o.se.length; i += 3) {
    const gx = o.se[i], gy = o.se[i + 1], k = nkey(gx, gy);
    if (g.slotKeys.has(k)) continue;
    g.slotKeys.add(k);
    g.slots.push({ pl: 1, x: (gx + 0.2 + 0.6 * hash2(gx, gy, 51)) * SLOT, y: (gy + 0.2 + 0.6 * hash2(gx, gy, 52)) * SLOT, e: null, tier: 0, prev: 0, born: 0, rank: hash2(gx + g.id * 13, gy, 53), big: false, ph: hash2(gx, gy, 54) * TAU, k: 0 });
  }
  const R = mkRng(o.id * 7 + 3), sh = shares(g);
  for (const s of g.slots) {
    s.e = se.get(nkey(Math.floor(s.x / SLOT), Math.floor(s.y / SLOT))) || null;
    if (!s.e) { let u = R(); for (const e of ESS) { u -= sh[e]; if (u <= 0) { s.e = e; break; } } if (!s.e) s.e = 'bloom'; }
  }
  if (o.big) { const bk = new Set(); for (let i = 0; i + 1 < o.big.length; i += 2) bk.add(nkey(o.big[i], o.big[i + 1])); for (const s of g.slots) if (bk.has(nkey(Math.floor(s.x / SLOT), Math.floor(s.y / SLOT)))) s.big = true; }
  g.stage = stageFor(g.life); g.lv = forestLv(g.life);
  g.kind = groveKindOf(g); g.seenKind = g.kind;
  applyTiers(g, false);
  planVillage(g);
  for (const s of g.slots) { s.born = G.t - 2; if (s.house) s.house = -9; }
  for (const b of g.blds || []) b.born = -9;
  g.born = G.t - 2;
  if (o.pk && KEEPSAKES[o.pk]) { g.piece = { k: o.pk, t: Math.max(1, Math.min(5, o.pt || 1)), p: o.pp || STAR_PTS[Math.max(1, Math.min(5, o.pt || 1))], x: o.px !== undefined ? o.px : Math.round(g.cx), y: o.py !== undefined ? o.py : Math.round(g.cy), ...(o.pr && LANDS[o.pr] ? { r: o.pr } : {}) }; clearAnchor(g); }
  if (o.tc !== undefined) g.tc = o.tc;
  if (o.wg) { g.wg = 1; g.soil = o.soil || 'vale'; g.hk = null; }
  return g;
}
function newGroveWithId(id) {
  const g = newGrove();
  G.groveById.delete(g.id);
  g.id = id;
  G.groveById.set(id, g);
  G.nextGrove = Math.max(G.nextGrove, id + 1);
  return g;
}
// Doing something to every crop at once (watering, sowing or picking a field of 30) used to save the whole game, play
// a sound and pop a label once per crop: 31 saves and 30 sounds from one button. On a phone that can lock the game up
// (Ben, Dec 10: "froze after I had the animals come water the crops"). farmBatch holds the saving and the noise
// until the whole job is done.
let SAVE_HOLD = 0, SAVE_DUE = false;
function farmBatch(fn) { SAVE_HOLD++; G.quiet = true; try { return fn(); } finally { SAVE_HOLD--; if (!SAVE_HOLD) { G.quiet = false; if (SAVE_DUE) { SAVE_DUE = false; saveSanct(); } } } }
function saveSanct() {
  if (SAVE_HOLD) { SAVE_DUE = true; return; }
  const s = sanct();
  s.groves = G.groves.map(groveToSave);
  s.nextId = Math.max(s.nextId, G.nextGrove);
  const res = [];
  for (const a of G.wild) if (a.res) { a.res.home = a.home; res.push(a.res); }
  s.residents = res;
  if (G.state === 'hub') s.waited = waitingCount();
  Save.write();
}

// ---- after a night: keepsakes, animals and a memory of the forest ----
function bringHome(won) {
  const s = sanct(), out = { seeds: [], animals: 0, composted: 0, friend: null, left: 0 };
  const prevBest = G.land ? landBest(G.land) : 0;
  // everything a realm sends home remembers where it came from
  const add = (ks) => {}; const addOld = (ks) => { if (!ks.r && G.land && LANDS[G.land] && LANDS[G.land].flora) ks.r = G.land; out.seeds.push(ks); if (s.seeds.length < 16) s.seeds.push(ks); else { out.composted++; Save.d.petals += 10 * ks.t; } };
  // your three best groves each send home a keepsake of their kind and a village sends a treehouse (see homeFromWorld); the land sends its own piece
  const pc = G.run ? G.run.pct || 0 : 0, m2 = G.run ? Math.round(G.run.m2 || 0) : 0, lt = landTierM2(m2);
  // animals that waited by the path through a whole visit with no home go back to the wild, and leave a thank-you gift
  const back = 0;   // animals without a home now wait in the Moonwell for as long as it takes
  if (back) { const gone = s.arrivals.splice(0, back); out.wildBack = back; out.wildGift = gone.reduce((v, sp) => v + 3 * (GIFT_V[sp] || 2), 0); Save.d.petals += out.wildGift; }
  s.waited = 0;
  // every animal still safe when the night ends walks home with you
  homeFromWorld(s, out, add);
  if (lt && KS_OF_LAND[G.land]) { const ks = keepsakeOf(KS_OF_LAND[G.land], lt); if (LANDS[G.land].flora) ks.r = G.land; add(ks); }
  out.heartwood = heartwoodHome();
  out.forage = forageFromNight();
  // earlier rounds, when you grew bigger, already sent theirs home: add them in
  const b = G.run && G.run.bank;
  if (b) {
    out.seeds = b.seeds.concat(out.seeds); out.animals += b.animals; out.composted += b.composted; out.left += b.left; out.friend = out.friend || b.friend;
    out.heartwood += b.heartwood; out.wildGift = (out.wildGift || 0) + (b.wildGift || 0);
    for (const k of Object.keys(b.forage)) out.forage[k] = (out.forage[k] || 0) + b.forage[k];
  }
  out.bugs = bugsHome();
  s.cyc++;
  s.last = { cyc: s.cyc, land: G.land, pct: Math.round(pc * 10) / 10, m2, trees: G.run ? G.run.trees : 0, won: !!G.won, saved: out.animals, friend: out.friend };
  if (G.land && LANDS[G.land]) { Save.d.landBest = Save.d.landBest || {}; Save.d.landBest[G.land] = Math.max(Save.d.landBest[G.land] || 0, Math.round(pc * 10) / 10); landBestM2(G.land); Save.d.landM2[G.land] = Math.max(Save.d.landM2[G.land] || 0, Math.round(totalM2())); Save.d.landRound = Save.d.landRound || {}; Save.d.landRound[G.land] = Math.max(Save.d.landRound[G.land] || 0, m2); }
  out.pct = pc; out.m2 = m2;
  out.hs = seedsFromNight(!!(won || G.won), pc, prevBest);
  landRequestsMet();
  snapshotNight();
  Save.write();
  return out;
}
function snapshotNight() {
  if (!G.groves.length) return;
  const s = sanct(), gs = [];
  for (const g of G.groves) {
    const sl = [];
    for (const q of g.slots) if (q.tier && sl.length < 480) sl.push(Math.round(q.x), Math.round(q.y), ESS_I(q.e), q.tier);
    gs.push({ p: g.polys.map((p) => simplifyPoly(p, 24).flatMap((q) => [Math.round(q.x), Math.round(q.y)])), k: g.kind, st: g.stage, lf: Math.round(g.life), a: g.ancient ? 1 : 0, sh: ESS.map((e) => Math.round(shares(g)[e] * 100)), s: sl });
  }
  const w = [];
  for (const a of G.wild) if (a.state !== 'carried') w.push(a.sp, Math.round(a.x), Math.round(a.y));
  s.nights.unshift({ id: Date.now(), t: Math.round(G.t), won: !!G.won, char: G.char, loop: G.loopMode, trees: G.run ? G.run.trees : 0, groves: gs, w, land: G.land, pct: G.run ? Math.round((G.run.pct || 0) * 10) / 10 : 0, m2: G.run ? Math.round(G.run.m2 || 0) : 0 });
  if (s.nights.length > nightsCap()) s.nights.length = nightsCap();
}

// ---- entering the Sanctuary ----
// the light trail at home can be switched off from the top bar; you still get one while holding a keepsake to place
const homeTrailOn = () => !(Save.d.set && Save.d.set.homeTrail === false);
function enterHub() {
  G.msgs.length = 0;
  clearWorld();
  const s = sanct();
  G.state = 'hub';
  G.run = null;
  G.loopMode = 'bloom';
  G.player = { x: 0, y: 150, vx: 0, vy: 0, r: 12, hp: 100, face: 1, dx: 1, dy: 0, hurt: 0, inv: 0, xp: 0, level: 1, need: 1, revives: 0, moving: false, walk: 0 };
  G.inv = { w: [], p: [] };
  G.mod = gloomMods(0);
  G.stats = null; computeStats();
  G.t = 0; G.cam.x = 0; G.cam.y = 100; G.cam.shake = 0; G.dawn = 0; G.flash = 0; G.charge = 1;
  heartSync(sanctR());
  G.hub = { sel: -1, bugs: [], R: sanctR(), Rto: sanctR(), gifts: [], near: null, arrT: 0, msgT: 0, lvlT: 0, elves: [], bubbles: [], notes: [], hearts: [], flowers: [], flies: [], cd: {}, props: [{ hb: 'heart', x: HEART_XY.x, y: HEART_XY.y }].concat(liveMarks().map((L) => ({ hb: L.id, x: L.x, y: L.y, lm: L }))), ar: {}, decor: [] };
  G.hub.props.push(...homeExtraProps());
  buildShapes();
  for (const k of PATH_KEYS) if (areaOpen(k)) addAreaDecor(k);
  ensurePlots();
  G.nextGrove = Math.max(G.nextGrove, s.nextId);
  for (const o of s.groves) groveFromSave(o);
  for (const g of G.groves) syncElves(g);
  // residents come back to their homes
  for (const r of s.residents) { ensureRes(r); placeResident(r, false); }
  rehome();
  refreshHidden(true);
  syncHomeElves(true);
  checkTendUnlocks();
  makeRequests();
  // gifts that piled up while you were away
  const now = Date.now();
  let piled = 0;
  for (const a of G.wild) {
    const r = a.res;
    if (!r.gt) r.gt = now;
    const n = Math.min(GIFT_CAP, Math.floor((now - r.gt) / GIFT_MS));
    if (n > 0) { r.gt += n * GIFT_MS; for (let i = 0; i < n; i++) dropGift(a); piled += n; }
  }
  G.hub.intro = s.visits++ === 0;
  if (G.hub.intro && !G.testMode && !tutOn()) { addMsg('The Heart Tree is a doorway to dying realms. Heal them with your lantern, and they send Heartseeds back to grow your Sanctuary.', 6.5, true); }
  loopHubNote();
  tutHubEnter();
  // animals not yet living here (s.arrivals) walk in one by one; any that find no room wait by the path
  G.hub.arrivals = s.arrivals.slice();
  G.hub.frArr = s.frArr.slice();
  G.hub.arrT = 0.8;
  saveSanct();
  if (piled) addMsg(piled === 1 ? 'Your wildlife left you a gift!' : `Your wildlife left you ${piled} gifts!`, 3);
  Music.intensity = 0;
  { const s2 = sanct(); if (s2.famNew && CHAR_BY[s2.famNew]) { if (!G.testMode) addMsg(`${CHAR_BY[s2.famNew].name}'s shadow waits in the Field of Familiars, down the south-west path. Bring it ${RECIPES[FAMS[s2.famNew].food].name} to clear its soul`, 7, true); s2.famNew = null; } }
  { const s3 = sanct(); s3.areas = s3.areas || {}; if (!s3.areas.well) s3.areas.well = 1; G.hub.inWG = false; wgHud(); }
  { const w = famAwayWork(); if (w && !G.testMode) addMsg(`While you were away, ${w.who.map((id) => CHAR_BY[id].name).join(' and ')} picked ${w.picked} ingredients and replanted ${w.tiles} tile${w.tiles > 1 ? 's' : ''}`, 6, true); }
  // the Heart Tree moved to the top edge of the clearing (Dec 2026): a keepsake standing where it now grows goes back to the satchel
  const inWay = G.groves.filter((g) => g.piece && Math.hypot(g.piece.x - HEART_XY.x, g.piece.y - HEART_XY.y - 10) < 100);
  for (const g of inWay) pickUpPiece(g);
  if (inWay.length) { G.hub.sel = -1; if (!G.testMode) addMsg(`The Heart Tree has moved to the top edge of the clearing. ${inWay.length > 1 ? inWay.length + ' keepsakes that stood there are' : 'A keepsake that stood there is'} back in your satchel`, 6, true); }
}
function placeResident(r, arriving) {
  const sp = r.sp, d = WILDLIFE[sp];
  if (!d) return null;
  let g = r.home ? G.groveById.get(r.home) || null : null;
  // its old home is gone: it finds a new one, or camps by the Heart Tree until you build one
  if (!g && r.home && !r.fr) { const hm = findHome(sp); g = hm && hm !== -1 ? hm : null; }
  const at = g && g.slots.length ? g.slots[(r.k = (r.k || 0) + 7) % g.slots.length] : poolSide();
  const a = { an: 1, id: G.nextId++, sp, d, x: at.x, y: at.y, home: g ? g.id : 0, tx: at.x, ty: at.y, t: rr(0, 3), state: 'wander', carrier: null, face: 1, ph: rnd() * TAU, hop: 0, born: G.t, giftT: 1e9, fear: 0, gone: 0, res: r };
  if (r.fr) a.fr = r.fr;
  if (arriving) {
    // a home in the Moonwell grove: it walks in from the gloom just beyond, not all the way from the clearing
    const wd = Math.hypot(at.x - WG.x, at.y - WG.y), e = wd < 3000 ? { x: WG.x + (at.x - WG.x) / (wd || 1) * 40, y: WG.y + (at.y - WG.y) / (wd || 1) * 24 } : edgeSpotFor(at.x, at.y);   // Dec 17: into a Moonwell home they climb out of the moon pool and run in
    if (wd < 3000 && !G.testMode) { G.fx.push({ k: 'ring', x: WG.x, y: WG.y, r: 70, life: 0.5, max: 0.5, col: '#bfe9ff' }); burst(e.x, e.y - 6, 6, '#bfe9ff', 110, 0.5); }
    a.x = e.x; a.y = e.y; a.t = 6; a.arriving = true;
  }
  r.home = a.home;
  G.wild.push(a);
  return a;
}
function homeFor(sp) { const h = findHome(sp, true); return h && h !== -1 ? h : null; }
function dropGift(a) {
  const ang = rnd() * TAU, d = rr(8, 26);
  G.hub.gifts.push({ x: a.x + Math.cos(ang) * d, y: a.y + Math.sin(ang) * d, v: Math.round((GIFT_V[a.sp] || 2) * (1 + 0.2 * hearts(a.res)) * (a.fr ? 2 : 1)), ph: rnd() * TAU, born: G.t });
}
function nextArrival() {
  const h = G.hub, s = sanct();
  // a rare friend you rescued walks in first, with some ceremony
  if (h.frArr && h.frArr.length) {
    const id = h.frArr.shift(), i = s.frArr.indexOf(id);
    if (i >= 0) s.frArr.splice(i, 1);
    const r = friendHome(id) || s.residents.find((q) => q.fr === id);
    if (r && !G.wild.some((a) => a.res === r)) { const a = placeResident(r, true); if (a && !G.testMode) { addMsg(`${FRIENDS[id].name} ${FRIENDS[id].title} has come to live in your Sanctuary!`, 4, true); Snd.play('friend'); } }
    saveSanct(); checkHeart(); checkQuests();
    return;
  }
  if (!h.arrivals.length) return;
  const sp = h.arrivals.shift();
  if (!WILDLIFE[sp]) { dropArrival(sp); return; }
  const hm = findHome(sp);
  if (hm !== -1) {
    dropArrival(sp);
    moveIn(placeResident(ensureRes({ sp, home: hm ? hm.id : 0, gt: Date.now() }), true));
  } else {
    // no room yet: it stays in the Moonwell until a grove has a home for it
    h.arrivals.length = 0;
  }
  saveSanct();
  checkHeart();
}
function residentCount() { let n = 0; for (const a of G.wild) if (!a.wait && !a.fr) n++; return n; }
function waitingCount() { let n = 0; for (const a of G.wild) if (a.wait) n++; return n; }
// waiting animals gather on either side of the path arch, where you will see them on your way out
function poolSide() { const a = rr(0.15, Math.PI - 0.15), r = rr(112, 158); return { x: WG.x + Math.cos(a) * r * 1.05, y: WG.y + 26 + Math.sin(a) * r * 0.62 }; }   // Dec 14: nobody wanders the clearing any more
function gateSpot() { const q = poolSide(); return { tx: q.x, ty: q.y }; }
function dropArrival(sp) { const s = sanct(), i = s.arrivals.indexOf(sp); if (i >= 0) s.arrivals.splice(i, 1); }
function moveIn(a) {
  if (!a) return;
  // stagger the notes so animals moving in together don't print on top of each other
  const h = G.hub, k = h.noteT > G.t ? (h.noteK = (h.noteK + 1) % 4) : (h.noteK = 0);
  h.noteT = G.t + 1.2;
  if (!G.testMode) { addText(a.tx, a.ty - 26 - k * 17, `A ${WILDLIFE[a.sp].name.toLowerCase()} moved in!`, '#ffd0e6', 13, true); Snd.play('chirp'); }
}
// a new grove makes room: animals waiting by the path move in, first come first served
function admitWaiting() {
  let n = 0;
  for (const a of G.wild) {
    if (!a.wait) continue;
    const hm = findHome(a.sp);
    if (hm === -1) continue;
    const r = ensureRes({ sp: a.sp, home: hm ? hm.id : 0, gt: Date.now() });
    a.wait = false; a.res = r; a.home = r.home;
    const at = hm && hm.slots.length ? hm.slots[ri(0, hm.slots.length - 1)] : { x: rr(-90, 90), y: rr(-40, 60) };
    a.tx = at.x; a.ty = at.y; a.t = 6; a.arriving = true;
    sanct().residents.push(r); dropArrival(a.sp); moveIn(a); n++;
  }
  if (n) { saveSanct(); checkHeart(); if (UI.cur === 'hub') UI.hubHud(); }
  return n;
}

// ---- the Heart Tree ----
function checkHeart() {
  const s = sanct(), lv = levelFor(restoration());
  if (lv <= s.level) return;
  let grown = 0;
  while (s.level < lv) {
    s.level++;
    const b = BLESSINGS[s.level];
    if (!G.testMode && b) UI.blessToast(b, s.level);
  }
  if (G.hub) { G.hub.Rto = sanctR(); G.hub.lvlT = 2.4; }
  if (!G.testMode && G.hub) { addMsg(`The Heart Tree grows! (level ${s.level})${grown ? ` It grew ${grown > 1 ? grown + ' Heartseeds' : 'a Heartseed'}!` : ''}`, 3.4, true); Snd.play('levelup'); shake(3); G.fx.push({ k: 'ring', x: 0, y: -40, r: 260, life: 1.2, max: 1.2, col: '#ffe28a' }); }
  Save.write();
}

// ---- loops at home plant your seeds ----
function hubLoop(poly, A) {
  const h = G.hub, s = sanct();
  tutHubLoop(poly);
  let cx = 0, cy = 0;
  for (const q of poly) { cx += q.x; cy += q.y; }
  cx /= poly.length; cy /= poly.length;
  if (G.state === 'visit') { burst(cx, cy, 18, '#ffd0e6', 110, 0.8); petals(cx, cy, 10); Snd.play('bloom', 4); return; }
  // gifts inside the loop are gathered with a little bonus
  let got = 0;
  for (let i = h.gifts.length - 1; i >= 0; i--) { const q = h.gifts[i]; if (inPoly(q.x, q.y, poly)) { got += q.v; h.gifts.splice(i, 1); } }
  if (got) { const v = Math.ceil(got * 1.2); Save.d.petals += v; s.gifted += v; addText(cx, cy - 10, `+${v} moonpetals`, '#d8c8ff', 16, true); Snd.play('coin'); Save.write(); }
  if (h.inWG) return;   // groves in the Moonwell are laid by the ritual now, not by loops
  const caught = [], crops = harvestIn(poly), watered = waterIn(poly);
  // keepsakes are only placed while you hold one; otherwise a loop gathers gifts and crops
  const seed = h.sel >= 0 ? s.seeds[h.sel] : null;
  if (!seed) { if (watered && !G.testMode) addText(cx, cy - 18, `Watered ${watered} crop${watered > 1 ? 's' : ''}!`, '#7fd8ff', 13, true); if (!got && !caught.length && !crops && !watered) addText(cx, cy, s.seeds.length ? 'Tap a keepsake below to hold it, then loop to place it' : 'Loop around gifts to gather them', '#ffd0e6', 12, false); return; }
  if (Math.hypot(cx - HEART_XY.x, cy - HEART_XY.y - 20) < 120) { addText(cx, cy, 'Too close to the Heart Tree', '#ffb0a0', 13, false); Snd.play('deny'); return; }
  let R = Math.sqrt(A / Math.PI), maxR = (SEED_MAXR[Math.min(3, seed.t)] || 95) + Math.max(0, seed.t - 3) * 18;
  if (homeD(cx, cy) + Math.min(R, maxR) * 0.6 > -10) { addText(cx, cy, 'The gloom is too close here. Plant a Heartseed to push it back', '#ffb0a0', 13, false); Snd.play('deny'); return; }
  let p = poly;
  if (R > maxR) { const k = maxR / R; p = poly.map((q) => ({ x: cx + (q.x - cx) * k, y: cy + (q.y - cy) * k })); A *= k * k; }
  if (ensurePlots().some((P, i) => { const q = plotPos(i); return inPoly(q.x, q.y, p) || edgeDist(q.x, q.y, p) < 40; })) { addText(cx, cy, 'Too close to the garden plots', '#ffb0a0', 13, false); Snd.play('deny'); return; }
  for (const L of liveMarks()) if (inPoly(L.x, L.y, p) || edgeDist(L.x, L.y, p) < L.r * 0.7) { addText(cx, cy, `Too close to the ${L.name.replace(/^The /, '')}`, '#ffb0a0', 13, false); Snd.play('deny'); return; }
  const res = placeKeepsake(seed, p, A, cx, cy);
  if (res.why) { addText(cx, cy, res.why, '#ffb0a0', 13, false); Snd.play('deny'); return; }
  const g = res.g;
  const pts = g.slots.length ? g.slots : [{ x: cx, y: cy }];
  // feed the keepsake's essences in turn so its grove comes up mixed, then settle its kind once
  const left = {}; let k = 0, more = true;
  for (const e of ESS) left[e] = seed.ess[e] || 0;
  while (more) {
    more = false;
    for (const e of ESS) if (left[e] > 0.01) { const w = Math.min(left[e], 2), at = pts[(k++ * 7) % pts.length]; feed(g, e, w, at.x, at.y, 0, true); left[e] -= w; more = true; }
  }
  const kind = groveKindOf(g);
  if (kind !== g.kind) { g.kind = kind; g.cv = null; }
  if (g.stage >= 2) discover(g);
  if (seed.a) { g.heart = Math.max(g.heart, 1); if (g.stage >= 3) makeAncient(g); }
  clearAnchor(g); g.cv = null; g.base = null;
  G.hub.admitT = 0.9;
  s.seeds.splice(h.sel, 1);
  h.sel = -1;
  s.plants++;
  const P = g.piece, d = KEEPSAKES[P.k], [bk, bv] = buffOfPiece(P.k, P.t);
  addText(P.x, P.y - 70, res.up ? `${d.name} grew to ${starStr(P.t)}!` : res.merged ? `${d.name} ${starStr(P.t)} · ${P.p}/${STAR_PTS[Math.min(5, P.t + 1)]} to the next star` : `${d.name} placed!`, '#b8f5a0', 15, true);
  addMsg(`${d.name} ${starStr(P.t)}: homes for ${homesTxt(homesOf(g))}${d.elves ? ` and ${Math.min(4, P.t)} elf${P.t > 1 ? 'ves' : ''}` : ''} · ${BUFF_TXT[bk](bv)} in the night`, 4);
  Snd.play(res.up ? 'levelup' : 'grow', g.stage);
  burst(P.x, P.y - 20, 22, d.col, 140, 0.9);
  rehome();
  syncHomeElves(false);
  saveSanct();
  checkHeart();
  checkTendUnlocks();
  checkQuests();
  UI.hubHud();
}

// ---- walking around at home ----
function updateHub(dt) {
  const h = G.hub;
  G.t += dt;
  for (let i = G.msgs.length - 1; i >= 0; i--) { G.msgs[i].life -= dt; if (G.msgs[i].life <= 0) G.msgs.splice(i, 1); }
  const panel = UI.cur && UI.cur !== 'hub';
  if (!panel) { updatePlayer(dt); G.charge = 1; if (G.state !== 'hub' || homeTrailOn() || h.sel >= 0 || (TUT.les && !TUT.les.free && !h.inWG)) updateTrail(dt); else if (G.trail.length) G.trail.length = 0; }
  const p = G.player;
  famHomeUpdate(dt); updateHelpers(dt); tutHubUpdate(dt);
  if (h.R < h.Rto) h.R = Math.min(h.Rto, h.R + dt * 120);
  if (HEART_XY.y !== -(h.R - HEART_EDGE)) heartSync(h.R);   // the tree glides up as the clearing widens
  if (G.state === 'hub') { updatePaths(dt); if (h.inWG) wgClamp(p); else { homeClamp(p, 24); wellBlock(p); } wgUpdate(); ritUpdate(dt); updateVisitCam(dt); }
  else { const d = Math.hypot(p.x, p.y), lim = h.R - 24; if (d > lim) { p.x *= lim / d; p.y *= lim / d; } }
  buildGrid();
  updateGroves(dt);
  updateWild(dt);
  updateElves(dt);
  if (G.state === 'hub') { updateHomeElves(dt); updateGather(dt); updateBugs(dt); refreshHidden(); updateHome2(dt); }
  updateHomeFx(dt);
  for (const a of G.wild) { if (a.arriving && Math.hypot(a.x - a.tx, a.y - a.ty) < 10) a.arriving = false; if (G.state === 'hub') homeClamp(a, a.arriving ? -80 : -40); else { const ad = Math.hypot(a.x, a.y); if (ad > h.R + 60) { a.x *= (h.R + 60) / ad; a.y *= (h.R + 60) / ad; } } }
  updateParts(dt);
  // arrivals walk in from the dark one by one
  if (G.state === 'hub' && h.arrivals && (h.arrivals.length || (h.frArr && h.frArr.length))) { h.arrT -= dt; if (h.arrT <= 0) { h.arrT = h.rush > G.t ? 0.32 : 1.1; nextArrival(); } }   // after a ritual they pour out one after another
  if (G.state === 'hub' && h.admitT > 0) { h.admitT -= dt; if (h.admitT <= 0) { admitWaiting(); h.arrivals = sanct().arrivals.slice(); h.arrT = 0.3; } }   // homes appeared: the Moonwell lets out whoever now has one
  // gifts appear while you are here too
  if (G.state === 'hub') {
    const now = Date.now();
    for (const a of G.wild) { const r = a.res; if (r && now - r.gt >= GIFT_MS) { r.gt = now; dropGift(a); } }
    for (let i = h.gifts.length - 1; i >= 0; i--) {
      const q = h.gifts[i], dx = p.x - q.x, dy = p.y - q.y, dd = Math.hypot(dx, dy);
      if (dd < 70) { q.x += dx / dd * dt * 240; q.y += dy / dd * dt * 240; }
      if (dd < 16) { Save.d.petals += q.v; sanct().gifted += q.v; addText(q.x, q.y - 12, '+' + q.v, '#d8c8ff', 13, false); Snd.play('coin'); h.gifts.splice(i, 1); h.dirty = true; }
    }
    if (h.dirty && G.t - (h.savedT || 0) > 2) { h.dirty = false; h.savedT = G.t; Save.write(); }
  }
  // nearby landmark
  const near = G.state === 'hub' && !panel ? hubTarget() : null;
  if (near !== h.near) { h.near = near; UI.hubPrompt(near); }
  if (h.lvlT > 0) h.lvlT -= dt;
}
// what you would talk to, pet or pick up if you pressed the button now
const HEART_T = { id: 'heart', name: 'Heart Tree', act: 'Enter the Spirit Realm', x: HEART_XY.x, y: HEART_XY.y + 40 };
const PLANT_T = { id: 'plantdecor' }, DECOR_T = { id: 'decor' };
function hubTarget0() {
  if (G.hub && G.hub.inWG) {   // in the Moonwell grove: plant from Tansy's cart, the grove's own things, or dig a plant up
    const hw = G.hub; if (hw.holdDecor) { const c = decorChoices().find((q) => q.key === hw.holdDecor); PLANT_T.act = `Plant here (${c ? c.cost : 0} moonpetals)`; return PLANT_T; }
    const w = wgTarget(); if (w) return w;
    const dd = decorNear(G.player.x, G.player.y); if (dd) { DECOR_T.ref = dd; DECOR_T.act = 'Dig up this plant'; return DECOR_T; }
    return null;
  }
  const p = G.player, h = G.hub;
  // holding a plant from the Seed Cart: wherever you stand, you can plant it
  if (h.holdDecor) { const c = decorChoices().find((q) => q.key === h.holdDecor); PLANT_T.act = `Plant here (${c ? c.cost : 0} moonpetals)`; return PLANT_T; }
  // stand at the Heart Tree's roots to evolve your critter
  if (Math.hypot(p.x - HEART_T.x, p.y - HEART_T.y) < 56) return HEART_T;
  // sealed paths wait at the edge of the clearing
  for (const k of PATH_KEYS) { if (areaOpen(k)) continue; const q = sealedSpot(k); if (Math.hypot(p.x - q.x, p.y - q.y) < 70) return q; }
  for (let i = 0; i < plotCount(); i++) { const q = plotPos(i); if (Math.hypot(p.x - q.x, p.y - q.y) < 32) return plotTarget(i); }
  // the picnic table sits where animals like to gather, so an animal right next to you wins over it
  let pic = null;
  for (const L of promptMarks()) if (Math.hypot(p.x - L.x, p.y - L.y) < L.r + 26) { if (L.id !== 'picnic') return L; pic = L; }
  // the closest thing you can pet, talk to or pick up
  let best = null, bd = 1e9;
  for (const a of G.wild) {
    if (a.state === 'carried' || a.arriving || !shown(a)) continue;
    const d = Math.hypot(a.x - p.x, a.y - p.y);
    if (d < 38 && d < bd) { bd = d; best = a.tg || (a.tg = { id: 'pet', ref: a }); }
  }
  for (const e of h.elves || []) { const d = Math.hypot(e.x - p.x, e.y - p.y) - 4; if (d < 36 && d < bd) { bd = d; best = e.tg || (e.tg = { id: 'elf', ref: e }); } }
  for (const f of h.fams || []) { const d = Math.hypot(f.x - p.x, f.y - p.y) - 6; if (d < 40 && d < bd) { bd = d; best = f.tg || (f.tg = { id: 'fam', ref: f }); } }
  for (const g of G.groves) { if (!g.piece) continue; const d = Math.hypot(g.piece.x - p.x, g.piece.y - 10 - p.y) - 8; if (d < 24 && d < bd) { bd = d; best = g.tg || (g.tg = { id: 'piece', ref: g }); } }
  if (pic && (!best || bd > 22)) return pic;
  if (!best) { const d = decorNear(p.x, p.y); if (d) { DECOR_T.ref = d; DECOR_T.act = 'Dig up this plant'; return DECOR_T; } return null; }
  if (best.id === 'fam') { const fr = famRec(best.ref.id); best.act = (fr && fr.st === 'dark' ? 'Help ' : 'Visit ') + CHAR_BY[best.ref.id].name; return best; }
  const r = best.ref;
  const pet = best.id === 'pet', q = pet ? reqFor(r) : null, nm = !pet ? '' : r.res && r.res.nm ? r.res.nm : 'the ' + WILDLIFE[r.sp].name.toLowerCase();
  best.act = best.id === 'elf' ? `Talk to ${r.ref.nm}` : best.id === 'piece' ? `Move the ${KEEPSAKES[r.piece.k].name}` : q && reqReady(q) ? (q.type === 'bug' ? `Give the ${GLOWBUGS[q.want].name} to ${nm}` : q.type === 'treat' ? `Give ${RECIPES[q.want].name} to ${nm}` : `Tell ${nm} the good news`) : `Visit ${nm}`;
  return best;
}
function hubInteract0() {
  if (G.hub && G.hub.inWG) { const t = G.hub.near; if (t && wgInteract(t)) { G.hub.near = hubTarget(); UI.hubPrompt(G.hub.near); return true; } return false; }
  const h = G.hub;
  if (!h || !h.near || (UI.cur && UI.cur !== 'hub')) return false;
  switch (h.near.id) {
    case 'pet': {
      const a = h.near.ref, q = reqFor(a);
      if (q && reqReady(q)) { if (q.type === 'treat') feedAnimal(a, q.want); else finishRequest(q, a); }
      else { petAnimal(a); if (q) say(a, canSpeak() ? reqText(q) : '*looks at you hopefully*', false); }
      startVisit(a, 'pet');
      return true;
    }
    case 'fam': Snd.play('click'); UI.fam(h.near.ref.id); return true;
    case 'picnic': Snd.play('click'); UI.kitchen(); return true;
    case 'trader': Snd.play('click'); UI.seedcart(); return true;
    case 'seedcart': Snd.play('click'); UI.seedcart(); return true;
    case 'decor': Snd.play('click'); UI.decorAt(h.near.ref); return true;
    case 'glowstump': Snd.play('click'); UI.glade(); return true;
    case 'seedbox': Snd.play('click'); UI.garden(); return true;
    case 'plot': { const P = sanct().plots[h.near.i]; if (plotRipe(P)) { harvestPlot(h.near.i); UI.hubPrompt(h.near); } else if (canWater(P)) { waterPlot(h.near.i); UI.hubPrompt(h.near); } else { Snd.play('click'); UI.garden(h.near.i); } return true; }
    case 'plantdecor': { const p = G.player; if (!plantDecor(h.holdDecor, p.x + p.face * 26, p.y + 4)) { Snd.play('deny'); if (!G.testMode) addText(p.x, p.y - 50, Save.d.petals < ((decorChoices().find((q) => q.key === h.holdDecor) || {}).cost || 0) ? 'Not enough moonpetals' : 'Not here: find open ground', '#ffd0d8', 12, false); } UI.hubHud(); return true; }
    case 'sealed': Snd.play('click'); UI.heart(h.near.k); return true;
    case 'elf': { const e = h.near.ref; talkElf(e); startVisit(e, 'elf'); return true; }
    case 'piece': { const g = h.near.ref; h.near = null; UI.hubPrompt(null); pickUpPiece(g); return true; }
    case 'heart': h.near = null; UI.hubPrompt(null); enterSpirit(); UI.hubShow(); return true;
    case 'kitsune': startKitsune(); return true;
    case 'spiritgate': h.near = null; leaveSpirit(); UI.hubShow(); return true;
  }
  Snd.play('click');
  switch (h.near.id) {
    case 'path': UI.select(); break;
    case 'den': UI.den(); break;
    case 'well': wgEnter(); break;
    case 'wellmem': UI.nights(); break;
    case 'board': UI.quests(); break;
    case 'stone': UI.guide(); break;
  }
  return true;
}

// ---- visiting a past night ----
function enterVisit(i) {
  const n = sanct().nights[i];
  if (!n) return;
  clearWorld();
  G.state = 'visit';
  G.run = null;
  G.player = { x: 0, y: 0, vx: 0, vy: 0, r: 12, hp: 100, face: 1, dx: 1, dy: 0, hurt: 0, inv: 0, xp: 0, level: 1, need: 1, revives: 0, moving: false, walk: 0 };
  G.inv = { w: [], p: [] };
  G.char = CHAR_BY[n.char] ? n.char : G.char;
  G.mod = gloomMods(0); G.stats = null; computeStats();
  G.t = 0; G.charge = 1; G.dawn = 0;
  G.hub = { sel: 0, R: 1e6, Rto: 1e6, gifts: [], near: null, night: n, arrivals: [] };
  let sx = 0, sy = 0, sn = 0;
  for (const o of n.groves) {
    const g = newGrove();
    for (const f of o.p) { const p = []; for (let j = 0; j < f.length; j += 2) p.push({ x: f[j], y: f[j + 1] }); if (p.length >= 3) g.polys.push(p); }
    if (!g.polys.length) { removeGrove(g); continue; }
    refreshGrove(g);
    ESS.forEach((e, j) => { g.ess[e] = (o.sh && o.sh[j]) || 0; });
    g.stage = o.st; g.kind = o.k; g.ancient = !!o.a; g.life = o.lf || STAGE_AT[o.st] + 1; g.lv = forestLv(g.life); g.born = -2;
    for (let j = 0; j + 3 < o.s.length; j += 4) g.slots.push({ pl: 1, x: o.s[j], y: o.s[j + 1], e: ESS[o.s[j + 2]] || 'bloom', tier: o.s[j + 3], prev: 0, born: -2, rank: 0, big: o.s[j + 3] === 3, ph: (j * 0.37) % TAU, k: 0 });
    planVillage(g);
    for (const q of g.slots) if (q.house) q.house = -9;
    for (const b of g.blds || []) b.born = -9;
    sx += g.cx * g.A; sy += g.cy * g.A; sn += g.A;
  }
  if (sn) { G.player.x = sx / sn; G.player.y = sy / sn + 30; }
  G.cam.x = G.player.x; G.cam.y = G.player.y;
  for (let j = 0; j + 2 < n.w.length; j += 3) {
    const sp = n.w[j];
    if (!WILDLIFE[sp]) continue;
    const g = groveAt(n.w[j + 1], n.w[j + 2]) || G.groves[0];
    G.wild.push({ an: 1, id: G.nextId++, sp, d: WILDLIFE[sp], x: n.w[j + 1], y: n.w[j + 2], home: g ? g.id : 0, tx: n.w[j + 1], ty: n.w[j + 2], t: rr(0, 3), state: 'wander', carrier: null, face: 1, ph: rnd() * TAU, hop: 0, born: -2, giftT: 1e9, fear: 0, gone: 0 });
  }
  Music.intensity = 0;
}

// ---- blessings carried into the night ----
function applyHomeBlessings() {
  const s = sanct();
  G.essB = essBlessings();
  G.hush = hasBlessing('hush');
  G.homeKin = 1;   // Kin of the Heartwood strengthens the feast now (04w_loop.js)
  if (!hasBlessing('heartseed')) return;
  const eb = G.essB;
  let top = 'bloom';
  for (const e of ESS) if (eb[e] > eb[top]) top = e;
  const poly = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; poly.push({ x: Math.cos(a) * 78, y: Math.sin(a) * 70 }); }
  const g = plantLoop(poly, Math.PI * 78 * 70, false, []);
  if (hasBlessing('oldroots')) feed(g, top, STAGE_AT[1] + 1, 0, 0, 0, true);
  g.born = G.t - 1;
  if (hasBlessing('companion') && s.residents.length) {
    const sp = SPECIES_OF[top] && s.residents.some((r) => r.sp === SPECIES_OF[top]) ? SPECIES_OF[top] : s.residents[0].sp;
    if (sp !== 'stag') { const a = spawnAnimal(g, sp); a.x = rr(-30, 30); a.y = rr(-20, 30); }
  }
}
