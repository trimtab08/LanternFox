// ---------- phase 3: bounded lands, keepsakes and homes, friendships, home elves, tending, rare friends ----------

// ---- the edge of the land ----
function setArea(land) { const a = AREA[land] || AREA.desert; G.area = { rx: a[0], ry: a[1], cells: (Math.PI * a[0] * a[1]) / (NCELL * NCELL) }; G.pct = 0; G.areaT = 0; }
function areaK(x, y, m) { const A = G.area, rx = A.rx - (m || 0), ry = A.ry - (m || 0); return Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry)); }
function inArea(x, y, m) { return !G.area || areaK(x, y, m) <= 1; }
function clampArea(o, m) { if (!G.area) return o; const k = areaK(o.x, o.y, m); if (k > 1) { o.x /= k; o.y /= k; } return o; }
// how much of the land is green: grove cells, plus the living edge each forest grows past its rim (its aura), inside the wall
const DISKS = {};
function diskOf(r) { if (DISKS[r]) return DISKS[r]; const o = []; for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (dx * dx + dy * dy <= r * r + r) o.push(dx * 65536 + dy); return (DISKS[r] = o); }
const GREEN = new Set();
let greenSig = '';
function greenCells() {
  let sig = '';
  for (const g of G.groves) sig += g.id + ':' + g.cells.length + ':' + (g.stage ? g.lv || 1 : 0) + ',';
  if (sig === greenSig) return GREEN;
  greenSig = sig; GREEN.clear();
  for (const k of NMAP.keys()) GREEN.add(k);
  for (const g of G.groves) {
    if (!g.stage) continue;
    const D = diskOf(Math.max(1, Math.round(auraW(g) / NCELL)));
    for (const k of g.cells) {
      if (NMAP.get(k) !== g.id) continue;
      // only the rim of a grove needs spreading outward
      if (NMAP.has(k + 65536) && NMAP.has(k - 65536) && NMAP.has(k + 1) && NMAP.has(k - 1)) continue;
      for (const o of D) GREEN.add(k + o);
    }
  }
  return GREEN;
}
function restoredPct() {
  if (!G.area) return 0;
  const A = G.area, irx = 1 / (A.rx * A.rx), iry = 1 / (A.ry * A.ry);
  let n = 0;
  for (const k of greenCells()) {
    const x = (Math.floor(k / 65536) - 32768 + 0.5) * NCELL, y = ((k % 65536) - 32768 + 0.5) * NCELL;
    if (x * x * irx + y * y * iry <= 1) n++;
  }
  return Math.min(100, (100 * n) / A.cells);
}
function areaEdge(dt) {
  const p = G.player;
  if (!G.area || !p) return;
  const k = areaK(p.x, p.y, 0);
  if (k <= 1) return;
  // past the edge the gloom is thick: you wade through it and it pushes you back
  const nx = p.x / (G.area.rx * G.area.rx), ny = p.y / (G.area.ry * G.area.ry), nl = Math.hypot(nx, ny) || 1;
  const push = Math.min(1, (k - 1) / 0.05) * 300;
  p.x -= (nx / nl) * push * dt; p.y -= (ny / nl) * push * dt;
  const k2 = areaK(p.x, p.y, 0);
  if (k2 > 1.06) { p.x *= 1.06 / k2; p.y *= 1.06 / k2; }
  if (G.run && !G.run.edgeTip && !G.testMode) { G.run.edgeTip = 1; addMsg('The gloom wall: the edge of this land. Turn it green from the inside!', 3); }
}
function updateArea(dt) {
  if (!G.area || !G.run) return;
  areaEdge(dt);
  G.areaT -= dt;
  if (G.areaT > 0) return;
  G.areaT = 0.5;
  G.pct = restoredPct();
  G.m2 = forestM2();
  const r = G.run;
  r.pct = Math.max(r.pct || 0, G.pct);
  r.m2 = Math.max(r.m2 || 0, G.m2);
  r.marks = r.marks || 0;
  // marks are earned by this round's own forest (they used to be paid again at the start of every later round, from the best round so far)
  while (r.marks < AREA_MARKS_M2.length && G.m2 >= AREA_MARKS_M2[r.marks]) {
    const v = AREA_MARK_PETALS[r.marks], m = AREA_MARKS_M2[r.marks] * Math.pow(100, G.scale || 0);
    r.marks++;
    r.coins += v;
    if (!G.testMode) { addMsg(`${fmtArea(m)} of forest! +${v} moonpetals`, 3.2, true); Snd.play('quest'); G.fx.push({ k: 'ring', x: G.player.x, y: G.player.y, r: 220, life: 0.9, max: 0.9, col: '#9ff0a8' }); }
  }
}
function landBest(land) { return (Save.d.landBest && Save.d.landBest[land]) || 0; }

// ---- keepsakes ----
// a night's grove sends home a keepsake by how tall it grew: Thicket ★1, Wildwood ★2, Elf Hamlet ★3, Elven Haven ★4
const ksTierOf = (stage) => (stage >= 7 ? 4 : stage >= 5 ? 3 : stage >= 3 ? 2 : 1);
const ksLife = (t) => SEED_LIFE[Math.min(3, t)] + Math.max(0, t - 3) * 30;
const starStr = (t) => '★'.repeat(Math.max(1, t || 1));
function keepsakeFromGrove(g, noStag) {
  const t = ksTierOf(g.stage), k = g.ancient && !noStag ? 'stagstone' : KS_OF_ESS[pickTop(g)], life = ksLife(t), sh = shares(g), ess = {};
  for (const e of ESS) ess[e] = Math.round(sh[e] * life * 10) / 10;
  const r = realmOf(g);
  return { k, t, ess, life, a: k === 'stagstone' ? 1 : 0, ...(r ? { r } : {}) };
}
function keepsakeOf(k, t) {
  const d = KEEPSAKES[k], life = ksLife(t), ess = {};
  for (const e of ESS) ess[e] = Math.round((d.ess[e] || 0) * life * 10) / 10;
  return { k, t, p: STAR_PTS[t], ess, life, a: k === 'stagstone' ? 1 : 0 };
}
// seeds saved before keepsakes existed become the keepsake their grove would send home now
function asKeepsake(sd) {
  if (sd && sd.k && KEEPSAKES[sd.k]) return sd;
  let top = 'bloom';
  for (const e of ESS) if (((sd && sd.ess && sd.ess[e]) || 0) > ((sd && sd.ess && sd.ess[top]) || 0)) top = e;
  return { k: sd && sd.a ? 'stagstone' : KS_OF_ESS[top], t: Math.max(1, Math.min(3, (sd && sd.stage) || 1)), ess: (sd && sd.ess) || { bloom: 20 }, life: (sd && sd.life) || 20, a: sd && sd.a ? 1 : 0 };
}
function landTier(p) { let t = 0; for (let i = 1; i < LAND_KS_AT.length; i++) if (p >= LAND_KS_AT[i]) t = i; return t; }
// a keepsake's homes: its tier gives 2 + tier rooms, in the piece's own order of animals
function homesOfPiece(k, t, r) {
  const d = KEEPSAKES[k], o = {};
  // a keepsake from a realm houses that realm's own animals
  for (let i = 0; i < 2 + t; i++) { const sp = swapHome(d.homes[i % d.homes.length], r); o[sp] = (o[sp] || 0) + 1; }
  return o;
}
function homesOf(g) { return g.piece ? homesOfPiece(g.piece.k, g.piece.t, g.piece.r) : null; }
function buffOfPiece(k, t) { const [b, v] = KEEPSAKES[k].buff; return [b, v * TIER_K[Math.min(5, t)]]; }
const PLURAL = { bunny: ['bunny', 'bunnies'], bird: ['bluebird', 'bluebirds'], mouse: ['mouse', 'mice'], snail: ['snail', 'snails'], fawn: ['fawn', 'fawns'], stag: ['stag', 'stags'], toadlet: ['toadlet', 'toadlets'], moth: ['lantern moth', 'lantern moths'], hedgehog: ['hedgehog', 'hedgehogs'], piglet: ['truffle piglet', 'truffle piglets'], tortoise: ['moss tortoise', 'moss tortoises'] };
// every creature without its own entry (the Faewild, Prism Reach and Stonesong creatures) gets one from its name
for (const sp of Object.keys(WILDLIFE)) if (!PLURAL[sp]) { const n = WILDLIFE[sp].name.toLowerCase(); PLURAL[sp] = [n, /(s|x|ch|sh)$/.test(n) ? n + 'es' : /[^aeiou]y$/.test(n) ? n.slice(0, -1) + 'ies' : n + 's']; }
function homesTxt(H) { return Object.keys(H).map((sp) => `${H[sp]} ${PLURAL[sp][H[sp] > 1 ? 1 : 0]}`).join(', '); }

// ---- who lives where ----
const HEART_HOMES = 4;
// the Heart Tree shelters more animals as it grows: 4, and one more every second level (up to 10)
function heartHomes() { return HEART_HOMES + Math.min(6, Math.floor(sanct().level / 2)); }
function occupants(gid, sp) { let n = 0; for (const a of G.wild) if (!a.wait && !a.fr && a.home === gid && (!sp || a.sp === sp)) n++; return n; }
function roomIn(g, sp) { const H = homesOf(g); if (H) return (H[sp] || 0) - occupants(g.id, sp); return wantAnimals(g) - occupants(g.id); }
// the best home with a free room for this animal: a piece built for it, then any grove, then the Heart Tree (0); -1 if none
function findHome(sp, notHeart) {
  let best = null, bs = -1;
  for (const g of G.groves) {
    const r = roomIn(g, sp);
    if (r <= 0) continue;
    const sc = (g.piece ? 2 : 0) + r * 0.1;
    if (sc > bs) { bs = sc; best = g; }
  }
  if (best) return best;
  return !notHeart && occupants(0) < heartHomes() ? 0 : -1;
}
function totalHomes() { let c = heartHomes(); for (const g of G.groves) { const H = homesOf(g); if (H) for (const k in H) c += H[k]; else c += wantAnimals(g); } return c; }
// animals camping at the Heart Tree move into a piece made for them as soon as one has room
function rehome() {
  let n = 0;
  for (const a of G.wild) {
    if (a.wait || a.fr || a.home) continue;
    const g = findHome(a.sp, true);
    if (g === -1 || !g) continue;
    a.home = g.id; if (a.res) a.res.home = g.id;
    const at = g.slots.length ? g.slots[ri(0, g.slots.length - 1)] : g;
    a.tx = at.x; a.ty = at.y; a.t = 6; n++;
  }
  return n;
}
function campers() { return Math.max(0, occupants(0) - heartHomes()); }

// ---- pieces at home ----
function pieceClear(k, t) { const sp = SPR.piece && SPR.piece[k]; return (sp ? (sp.w0 || sp.w) * 0.4 : 44) * (1 + 0.06 * ((t || 1) - 1)); }
function clearAnchor(g) {
  const P = g.piece;
  if (!P) return;
  // keep the ground under the piece and in front of it clear, so tall trees never hide it; trees behind make a backdrop
  const r = pieceClear(P.k, P.t), rx = r * 1.25, before = g.slots.length;
  g.slots = g.slots.filter((s) => { const dx = s.x - P.x, dy = s.y - P.y; return Math.hypot(dx, dy * 1.5) > r && !(Math.abs(dx) < rx && dy > -r * 0.35 && dy < rx * 1.1); });
  if (g.slots.length !== before) { g.cv = null; g.base = null; }
}
function pieceNear(x, y, r) { for (const g of G.groves) if (g.piece && Math.hypot(g.piece.x - x, g.piece.y - y) < r) return g; return null; }
function pickUpPiece(g) {
  const s = sanct(), P = g.piece;
  if (!P || G.state !== 'hub') return false;
  const sd = { k: P.k, t: P.t, p: P.p || STAR_PTS[P.t], ess: {}, life: Math.round(g.life * 10) / 10, a: P.k === 'stagstone' ? 1 : 0, ...(P.r ? { r: P.r } : {}) };
  const sh = shares(g);
  for (const e of ESS) sd.ess[e] = Math.round(sh[e] * sd.life * 10) / 10;
  s.seeds.unshift(sd); G.hub.sel = 0;
  for (const a of G.wild) if (a.home === g.id) { a.home = 0; if (a.res) a.res.home = 0; { const q = poolSide(); a.tx = q.x; a.ty = q.y; } a.t = 4; }
  for (const e of s.elves) if (e.home === g.id) e.home = 0;
  burst(P.x, P.y - 20, 18, KEEPSAKES[P.k].col, 120, 0.7);
  if (!G.testMode) { addText(P.x, P.y - 40, `Picked up the ${KEEPSAKES[P.k].name}`, '#ffe9b8', 13, true); Snd.play('select'); }
  removeGrove(g);
  syncHomeElves(true);
  saveSanct(); checkTendUnlocks();
  if (UI.cur === 'hub') UI.hubHud();
  return true;
}
// place a keepsake with a loop: returns the grove, or null with a reason
function placeKeepsake(seed, p, A, cx, cy) {
  const gp = simplifyPoly(p, 40), b = polyBox(gp), cells = [];
  polyCells(gp, b.minX, b.minY, b.maxX, b.maxY, (k) => cells.push(k));
  const over = overlapping(cells, 0);
  for (const o of over) if (o.piece && o.piece.k !== seed.k) return { why: `Too close to the ${KEEPSAKES[o.piece.k].name}. Each piece needs its own space` };
  const near = G.groves.find((o) => o.piece && o.piece.k !== seed.k && Math.hypot(o.piece.x - cx, o.piece.y - cy) < pieceClear(o.piece.k) + pieceClear(seed.k) + 10);
  if (near) return { why: `Too close to the ${KEEPSAKES[near.piece.k].name}. Each piece needs its own space` };
  let keep = null, pts = 0;
  for (const o of over) if (o.piece) { pts += o.piece.p || STAR_PTS[o.piece.t]; if (!keep || o.piece.t > keep.t) keep = o.piece; }
  const g = plantLoop(p, A, false, []);
  let up = false;
  const add = seed.p || STAR_PTS[Math.max(1, Math.min(5, seed.t))];
  if (keep) { const p2 = Math.min(16, pts + add); g.piece = { k: keep.k, t: starOf(p2), p: p2, x: keep.x, y: keep.y, ...(keep.r ? { r: keep.r } : {}) }; up = g.piece.t > keep.t; g.piece.grew = add; }
  else g.piece = { k: seed.k, t: starOf(add), p: Math.min(16, add), x: Math.round(cx), y: Math.round(cy + 10), ...(seed.r ? { r: seed.r } : {}) };
  g.born = G.t;
  return { g, up, merged: !!keep };
}

// ---- the animals who live here ----
function ensureRes(r) {
  if (!r) return r;
  if (r.fr && FRIENDS[r.fr]) { r.nm = FRIENDS[r.fr].name; if (!r.ps) r.ps = 'cheery'; if (r.lv === undefined) r.lv = 20; }
  if (!r.nm) {
    const used = new Set(sanct().residents.map((q) => q.nm)), list = NAMES[r.sp] || ['Friend'], free = list.filter((n) => !used.has(n));
    r.nm = free.length ? pick(free) : `${pick(list)} ${pick(['the Second', 'Junior', 'the Brave', 'the Small'])}`;
  }
  if (!r.ps) r.ps = pick(PERSONAS);
  if (r.lv === undefined) r.lv = 0;
  return r;
}
const hearts = (r) => (r ? Math.min(5, Math.floor((r.lv || 0) / 20)) : 0);
const heartStr = (n) => '♥'.repeat(n) + '♡'.repeat(5 - n);
function canSpeak() { const s = sanct(); return tendOpen('speak') && s.speakOn !== false; }
function say(ent, text, think) {
  const h = G.hub;
  if (!h) return;
  // while you visit someone, what they say goes in the visit card
  if (h.visit && h.visit.ent === ent && !think) { h.visit.line = text; UI.visitLine(); return; }
  h.bubbles = (h.bubbles || []).filter((b) => b.ent !== ent);
  h.bubbles.push({ ent, text, think: !!think, t: G.t, life: think ? 3.4 : Math.min(7, 2.6 + text.length * 0.045) });
  if (h.bubbles.length > 4) h.bubbles.shift();
}
function pickFresh(ent, pool) {
  if (!pool.length) return '...';
  // never the same line two neighbours are already saying
  const live = new Set(((G.hub && G.hub.bubbles) || []).filter((b) => b.ent !== ent).map((b) => b.text)), fresh = pool.filter((t) => !live.has(t));
  if (fresh.length) pool = fresh;
  let i = ri(0, pool.length - 1);
  if (pool.length > 1 && ent.ll === pool[i]) i = (i + 1) % pool.length;
  ent.ll = pool[i];
  return pool[i];
}
function waitLine(sp) {
  const ks = KS_KEYS.filter((k) => KEEPSAKES[k].homes.slice(0, 2).includes(sp)).map((k) => KEEPSAKES[k].name);
  return `I am waiting for a home... ${ks.length ? 'a ' + ks.slice(0, 2).join(' or a ') : 'a cozy grove'} would be perfect for a ${WILDLIFE[sp].name.toLowerCase()} like me.`;
}
function ctxLines(r) {
  const s = sanct(), L = s.last, out = [];
  if (L && L.cyc === s.cyc) {
    if (L.won) out.push('You saw the dawn! I could feel it all the way from here.', 'Dawn! You did it! I knew you would. Mostly knew.');
    else out.push('Rough night? Sit with me a while. The gloom cannot reach us here.');
    if ((L.m2 || 0) >= 600) out.push(`${fmtArea(L.m2)} of the ${LANDS[L.land] ? LANDS[L.land].short.toLowerCase() : 'land'} is forest again! The wind smells different.`);
    if (L.trees >= 60) out.push(`You grew ${fmtNum(L.trees)} trees last night. I tried to count them all.`);
    if (L.friend && FRIENDS[L.friend] && r.fr !== L.friend) out.push(`Did you really rescue ${FRIENDS[L.friend].name}? Everyone is talking about it!`);
    if (L.saved >= 6) out.push(`${L.saved} of us came home safe last night. That is a lot of us!`);
  }
  const g = r.home ? G.groveById.get(r.home) : null;
  if (g && g.piece) out.push(`My ${KEEPSAKES[g.piece.k].name} is the coziest place in the whole world.`, `I love living in the ${KEEPSAKES[g.piece.k].name}. Thank you for making it.`);
  else if (!r.home && !r.fr) out.push('I like it here by the Heart Tree. It hums at night.');
  const others = s.residents.filter((q) => q !== r && q.nm);
  if (others.length) { const o = pick(others); out.push(`Have you met ${o.nm}? ${o.fr ? 'They are kind of famous around here.' : 'We are friends now!'}`); }
  return out;
}
function lineFor(a) {
  const r = a.res;
  if (!canSpeak()) { const h = G.hub; h.soundN = (h.soundN || 0) + 1; return pick(SOUNDS[a.sp] || ['...']) + (tendOpen('speak') ? '' : h.soundN <= 3 ? '\n' + PET_HINT : ''); }
  if (a.wait || !r) return waitLine(a.sp);
  ensureRes(r);
  const ctx = ctxLines(r);
  if (r.fr) return pickFresh(a, FRIENDS[r.fr].lines.concat(ctx));
  const pool = [].concat(TALK.sp[a.sp] || [], TALK.ps[r.ps] || [], ctx, ctx);
  for (let i = 1; i <= hearts(r); i++) pool.push(...TALK.love[i], ...TALK.love[i]);
  return pickFresh(a, pool);
}
function thoughtFor(a) {
  if (a.wait || !a.res) return waitLine(a.sp);
  const r = ensureRes(a.res);
  const pool = r.fr ? FRIENDS[r.fr].lines : [].concat(TALK.sp[a.sp] || [], TALK.ps[r.ps] || []);
  return pickFresh(a, pool.filter((t) => t.length < 90).length ? pool.filter((t) => t.length < 90) : pool);
}
function petAnimal(a) {
  const s = sanct(), h = G.hub, p = G.player;
  a.face = p.x < a.x ? -1 : 1; a.petT = G.t;
  (h.hearts || (h.hearts = [])).push({ x: a.x, y: a.y - 14, t: G.t, n: 3 + ri(0, 2) });
  Snd.play('pet', WILD_KEYS.indexOf(a.sp));
  const r = a.res;
  if (r) {
    ensureRes(r);
    const before = hearts(r);
    if (r.pk !== s.cyc) {
      r.pk = s.cyc; r.lv = Math.min(100, (r.lv || 0) + 10);
      if (r.bf) { Save.d.petals += 15; s.gifted += 15; if (!G.testMode) addText(a.x, a.y - 44, '+15 moonpetals', '#d8c8ff', 12, false); }
      if (!G.testMode) addText(a.x, a.y - 30, '♥ friendship', '#ff9cc8', 12, false);
    }
    const after = hearts(r);
    if (after > before) {
      if (!G.testMode) addText(a.x, a.y - 56, `${r.nm} ${heartStr(after)}`, '#ffb8d8', 13, true);
      if (after === 5 && !r.bf) { r.bf = 1; Save.d.petals += 40; s.gifted += 40; if (!G.testMode) { addMsg(`You and ${r.nm} are best friends! +40 moonpetals`, 3.5, true); Snd.play('quest'); } }
      checkHeart(); checkQuests();
    }
  }
  Save.d.stats.pets = (Save.d.stats.pets || 0) + 1;
  say(a, lineFor(a), false);
  saveSanct();
  if (UI.cur === 'hub') UI.hubHud();
}

// ---- elves at home ----
function freshElfName() { const used = new Set(sanct().elves.map((e) => e.nm)), free = ELF_NAMES.filter((n) => !used.has(n)); return free.length ? pick(free) : pick(ELF_NAMES) + ' the Younger'; }
function syncHomeElves(quiet) {
  const s = sanct(), h = G.hub;
  if (!h || G.state !== 'hub') return;
  const want = new Map();
  for (const g of G.groves) if (g.piece && KEEPSAKES[g.piece.k].elves) want.set(g.id, Math.min(4, g.piece.t));
  for (const e of s.elves) if (e.home && !want.has(e.home)) e.home = 0;
  const count = (gid) => s.elves.filter((q) => q.home === gid).length;
  for (const e of s.elves) if (!e.home) for (const [gid, n] of want) if (count(gid) < n) { e.home = gid; break; }
  const fresh = [];
  for (const [gid, n] of want) {
    let c = count(gid);
    const hr = (G.groveById.get(gid) || {}).piece; 
    while (c < n && s.elves.length < 24) { const rec = { nm: freshElfName(), k: ELF_KEYS[s.elves.length % ELF_KEYS.length], home: gid, ...(hr && hr.r ? { r: hr.r } : {}) }; s.elves.push(rec); fresh.push(rec); c++; }
  }
  h.elves = h.elves || [];
  for (const rec of s.elves) {
    let e = h.elves.find((q) => q.ref === rec);
    if (!e) {
      const g = rec.home ? G.groveById.get(rec.home) : null, P = g && g.piece;
      if (!P && kyuOn()) continue;   // Dec 14: no treehouse, no elf loitering in the clearing
      const x = P ? P.x + rr(-20, 20) : rr(-80, 80), y = P ? P.y + rr(6, 26) : rr(40, 90);
      e = { el: 1, hel: 1, ref: rec, k: rec.k, sk: elfSprKey(rec.k, rec.r), x, y, tx: x, ty: y, t: rr(0.5, 2), face: 1, born: G.t, moving: false, walk: 0, atk: 0, hurt: 0, hp: 1, max: 1, act: null, actT: 0 };
      h.elves.push(e);
    }
  }
  if (fresh.length && !quiet && !G.testMode) {
    const r = fresh[0];
    addMsg(fresh.length === 1 ? `${r.nm} the ${ELF_KINDS[r.k].name} moved into your Elf Treehouse!` : `${fresh.length} elves moved into your Elf Treehouse!`, 3.5, true);
    Snd.play('elf');
  }
  if (fresh.length) checkTendUnlocks();
}
function anchorFor(rec) { const g = rec.home ? G.groveById.get(rec.home) : null; return g && g.piece ? { x: g.piece.x, y: g.piece.y + 26 } : { x: 0, y: 70 }; }
function updateHomeElves(dt) {
  const h = G.hub, p = G.player;
  if (!h || !h.elves) return;
  for (const e of h.elves) {
    const A = anchorFor(e.ref), pd = Math.hypot(p.x - e.x, p.y - e.y);
    // an elf you walk up to stops to look at you, and holds still while you visit
    if ((h.visit && h.visit.ent === e) || (pd < 54 && !e.act)) { e.moving = false; e.face = p.x > e.x ? 1 : -1; continue; }
    if (pd < 80 && !e.waved && G.state === 'hub') { e.waved = true; if (!G.testMode && rnd() < 0.6) say(e, pick(['Hello, forester!', `Welcome home, ${(CHAR_BY[G.char] || CHAR_BY.kit).name}!`, 'Oh! You are back!', 'Lovely night for it.', 'The roses missed you.']), false); }
    if (pd > 220) e.waved = false;
    if (e.act) {
      e.moving = false; e.actT -= dt;
      if (e.act === 'water' && rnd() < dt * 6 && !G.testMode && G.parts.length < 600) G.parts.push({ x: e.x + e.face * 12, y: e.y - 10, vx: e.face * rr(10, 30), vy: rr(10, 40), life: 0.6, max: 0.6, sz: 1.6, col: '#9fd8ff', glow: false, drag: 1 });
      if (e.act === 'flute' && rnd() < dt * 2.2) (h.notes || (h.notes = [])).push({ x: e.x + e.face * 8, y: e.y - 30, t: G.t, col: '#ffe28a' });
      if (e.actT <= 0) e.act = null;
      if (pd < 60) e.face = p.x > e.x ? 1 : -1;
      continue;
    }
    e.t -= dt;
    const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
    if (e.t <= 0 || d < 3) {
      if (d < 3 && rnd() < 0.45) { e.act = pick(['water', 'flute', 'rest']); e.actT = rr(2.5, 4.5); }
      e.t = rr(3, 6);
      const a = rnd() * TAU, r2 = rr(24, 90);
      e.tx = A.x + Math.cos(a) * r2; e.ty = A.y + Math.sin(a) * r2 * 0.6;
    }
    if (d > 3) { const sp = 44; e.x += (dx / d) * sp * dt; e.y += (dy / d) * sp * dt; if (Math.abs(dx) > 1) e.face = dx > 0 ? 1 : -1; e.moving = true; e.walk += dt * 9; }
    else e.moving = false;
    if (pd < 60) e.face = p.x > e.x ? 1 : -1;
  }
}
function talkElf(e) {
  const rec = e.ref, pool = rec.r && LOCALS_TALK[rec.r] ? LOCALS_TALK[rec.r].concat(LOCALS_TALK[rec.r], ELF_TALK.tip) : [].concat(ELF_TALK.tip, ELF_TALK.lore, ELF_TALK.kind[rec.k] || []);
  e.act = null; e.face = G.player.x > e.x ? 1 : -1;
  say(e, pickFresh(e, pool), false);
  Snd.play('talk');
}

// ---- tending gifts ----
function tendOpen(id) { const s = sanct(), T = TENDING[id]; return !!T && (s.level >= T.lv || (T.elf && s.elves.length > 0)); }
function tendReady(id) { const s = sanct(); return id === 'song' ? s.songC !== s.cyc : id === 'bloom' ? s.tendC !== s.cyc : id === 'firefly' ? s.ffC !== s.cyc : false; }
function checkTendUnlocks() {
  const s = sanct();
  for (const id of TEND_KEYS) if (tendOpen(id) && !s.tend[id]) { s.tend[id] = 1; if (id === 'speak') s.speakOn = true; if (!G.testMode && G.state === 'hub') UI.tendToast(id); }
}
function useTend(id) {
  const h = G.hub, s = sanct();
  if (G.state !== 'hub' || !h || !TENDING[id]) return false;
  if (!tendOpen(id)) { Snd.play('deny'); if (!G.testMode) addMsg(`${TENDING[id].name} opens at Heart Tree level ${TENDING[id].lv}${TENDING[id].elf ? ', or when an elf moves in' : ''}`, 2.6); return false; }
  h.cd = h.cd || {};
  if ((h.cd[id] || 0) > G.t) return false;
  if (TENDING[id].cd) h.cd[id] = G.t + TENDING[id].cd;
  if (id === 'speak') { s.speakOn = !canSpeak(); if (!G.testMode) { addMsg(s.speakOn ? 'You understand the animals now. Walk close to hear them think' : 'Speak with Animals is resting', 2.4); Snd.play('speak'); } }
  else if (id === 'song') doSong();
  else if (id === 'bloom') doTend();
  else if (id === 'firefly') doFireflies();
  saveSanct();
  if (UI.cur === 'hub') UI.hubHud();
  return true;
}
function doSong() {
  const p = G.player, s = sanct(), h = G.hub, reward = false;   // dancing is its own reward now (Dec 14)
  h.song = { t: G.t, until: G.t + 7 };
  if (!G.testMode) Snd.play('song');
  const near = G.wild.filter((a) => a.state !== 'carried' && Math.hypot(a.x - p.x, a.y - p.y) < 460);
  near.forEach((a, i) => { a.gather = G.t + 7; a.gi = i; a.gn = near.length; });
  for (const e of h.elves || []) if (Math.hypot(e.x - p.x, e.y - p.y) < 320) { e.act = 'flute'; e.actT = 6.5; }
  let fond = 0;
  if (reward && near.some((a) => a.res)) {
    s.songC = s.cyc;
    for (const a of near) if (a.res) { ensureRes(a.res); const b = hearts(a.res); a.res.lv = Math.min(100, a.res.lv + 6); fond++; if (hearts(a.res) > b && !G.testMode) addText(a.x, a.y - 40, `${a.res.nm} ${heartStr(hearts(a.res))}`, '#ffb8d8', 12, true); }
    checkHeart();
  }
  for (const a of near) { const q = reqFor(a); if (q && q.type === 'song') finishRequest(q, a); }
  h.songFond = fond;
  if (!G.testMode) addMsg(near.length ? (fond ? `${fond} animal${fond > 1 ? 's' : ''} danced with you and grew fonder of you!` : 'The animals dance along!') : 'Your song drifts over the Sanctuary. Play it near the animals!', 3);
  return near.length;
}
function updateGather(dt) {
  const p = G.player;
  for (const a of G.wild) {
    if (!(a.gather > G.t) || a.feast) continue;
    const ang = (a.gi / Math.max(1, a.gn)) * TAU + G.t * 0.5, R = 44 + Math.min(40, a.gn * 3);
    const tx = p.x + Math.cos(ang) * R, ty = p.y + Math.sin(ang) * R * 0.7, dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    a.tx = tx; a.ty = ty; a.t = 1;
    if (d > 4) { const sp = Math.max(70, a.d.spd * 1.4) * dt; a.x += (dx / d) * Math.min(d, sp); a.y += (dy / d) * Math.min(d, sp); a.face = dx > 0 ? 1 : -1; }
    else if (Math.floor(G.t * 2.5 + a.gi) % 2) a.face = -a.face;
    a.moving = true;
    if (rnd() < dt * 0.9) (G.hub.notes || (G.hub.notes = [])).push({ x: a.x, y: a.y - 22, t: G.t, col: pick(['#ffe28a', '#ff9cc8', '#9ff0a8', '#7fe8ff']) });
  }
}
function doTend() {
  const p = G.player, s = sanct(), h = G.hub, reward = s.tendC !== s.cyc;
  h.flowers = h.flowers || [];
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 150; const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * 0.7; if (homeD(x, y) < -30) h.flowers.push({ x, y, col: pick(['#ff9cc8', '#ffe28a', '#fff', '#c8a8ff', '#9ff0a8']), born: G.t + i * 0.03, s: rr(1.6, 2.8) }); }
  if (h.flowers.length > 160) h.flowers.splice(0, h.flowers.length - 160);
  if (!G.testMode) Snd.play('tend');
  let n = 0;
  if (reward) {
    for (const g of G.groves) {
      if (Math.hypot(g.cx - p.x, g.cy - p.y) > 280 + g.R) continue;
      const t = g.piece ? g.piece.t : 1, w = Math.min(8 + 5 * t, Math.max(0, 249 - g.life));
      if (w > 0) feed(g, pickTop(g), w, g.cx, g.cy, 0, true);
      clearAnchor(g);
      for (const a of G.wild) if (a.home === g.id && a.res) { ensureRes(a.res); a.res.lv = Math.min(100, a.res.lv + 4); }
      burst(g.cx, g.cy, 14, '#b8f5a0', 90, 0.7);
      n++;
    }
    if (n) { s.tendC = s.cyc; checkHeart(); }
  }
  if (!G.testMode) addMsg(n ? `You tended ${n} piece${n > 1 ? 's' : ''}: they grew, and their animals cheered!` : reward ? 'Nothing to tend here. Try it right next to your pieces!' : 'Flowers bloom wherever you step', 2.8);
  return n;
}
function doFireflies() {
  const s = sanct(), h = G.hub, p = G.player, reward = s.ffC !== s.cyc;
  h.flies = h.flies || [];
  for (let i = 0; i < 46; i++) { const a = rnd() * TAU; h.flies.push({ x: p.x, y: p.y - 10, vx: Math.cos(a) * rr(40, 160), vy: Math.sin(a) * rr(30, 110), ph: rnd() * TAU, t: G.t, life: rr(6, 10) }); }
  if (!G.testMode) Snd.play('firefly');
  let n = 0;
  if (reward) {
    s.ffC = s.cyc;
    n = 4 + Math.min(4, Math.floor(s.level / 3));
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0;
      for (let k = 0; k < 20; k++) { const q = homeSpot(60); x = q.x; y = q.y; if (Math.hypot(x - p.x, y - p.y) > 90) break; }
      h.gifts.push({ x, y, v: ri(8, 14) + s.level, ph: rnd() * TAU, born: G.t, cache: 1 });
    }
  }
  if (!G.testMode) addMsg(n ? `The fireflies found ${n} hidden moonpetal caches! Follow their light` : 'The fireflies dance around you', 3);
  return n;
}
function updateHomeFx(dt) {
  const h = G.hub;
  if (!h) return;
  if (h.flies) for (let i = h.flies.length - 1; i >= 0; i--) {
    const f = h.flies[i];
    if (G.t - f.t > f.life) { removeAt(h.flies, i); continue; }
    // fireflies drift toward the nearest cache once they are out
    let tx = null, td = 1e9;
    for (const q of h.gifts) if (q.cache) { const d = Math.hypot(q.x - f.x, q.y - f.y); if (d < td) { td = d; tx = q; } }
    if (tx && G.t - f.t > 0.6) { f.vx += ((tx.x - f.x) / (td || 1)) * 120 * dt; f.vy += ((tx.y - 20 - f.y) / (td || 1)) * 120 * dt; }
    f.vx *= 1 - 1.2 * dt; f.vy *= 1 - 1.2 * dt;
    f.x += f.vx * dt + Math.cos(G.t * 3 + f.ph) * 12 * dt; f.y += f.vy * dt + Math.sin(G.t * 2.4 + f.ph) * 10 * dt;
  }
  if (h.cd) for (const k in h.cd) if (h.cd[k] && h.cd[k] <= G.t) { h.cd[k] = 0; if (UI.cur === 'hub') UI.hubHud(); }
  if (h.notes) for (let i = h.notes.length - 1; i >= 0; i--) if (G.t - h.notes[i].t > 1.6) removeAt(h.notes, i);
  if (h.hearts) for (let i = h.hearts.length - 1; i >= 0; i--) if (G.t - h.hearts[i].t > 1.2) removeAt(h.hearts, i);
  if (h.flowers) for (let i = h.flowers.length - 1; i >= 0; i--) if (G.t - h.flowers[i].born > 40) removeAt(h.flowers, i);
  if (h.song && G.t < h.song.until && rnd() < dt * 4) (h.notes || (h.notes = [])).push({ x: G.player.x + rr(-10, 10), y: G.player.y - 34, t: G.t, col: pick(['#ffe28a', '#ff9cc8', '#9ff0a8']) });
  if (h.bubbles) for (let i = h.bubbles.length - 1; i >= 0; i--) { const b = h.bubbles[i]; if (G.t - b.t > b.life || (b.ent.an && !G.wild.includes(b.ent))) removeAt(h.bubbles, i); }
  // with Speak with Animals you hear what the animals near you are thinking
  if (G.state === 'hub' && canSpeak() && (!UI.cur || UI.cur === 'hub')) {
    h.thinkT = (h.thinkT === undefined ? 1.5 : h.thinkT) - dt;
    if (h.thinkT <= 0) {
      h.thinkT = rr(3, 5.5);
      const p = G.player, busy = new Set((h.bubbles || []).map((b) => b.ent));
      const L = G.wild.filter((a) => a.state !== 'carried' && shown(a) && !busy.has(a) && Math.hypot(a.x - p.x, a.y - p.y) < 330);
      if (L.length) { const a = pick(L); say(a, thoughtFor(a), true); }
    }
  }
}

// ---- rare friends in the night ----
function planFriend() {
  if (G.testMode && !G.testFriends) return null;
  const s = sanct();
  const pool = FRIEND_KEYS.filter((id) => !s.friends.includes(id) && (!FRIENDS[id].land || FRIENDS[id].land === G.land));
  if (!pool.length) return null;
  const first = !s.frSeen && s.cyc >= 1;
  if (!first && rnd() > 0.4) return null;
  const own = pool.filter((id) => FRIENDS[id].land === G.land), id = own.length && rnd() < 0.6 ? pick(own) : pick(first ? pool.filter((q) => !FRIENDS[q].needStage && FRIENDS[q].minT < 200) : pool) || pick(pool);
  const F = FRIENDS[id];
  return { id, at: NT(Math.max(F.minT, rr(70, 220))), spawned: false, done: false, ref: null };
}
function spawnFriend(P) {
  const F = FRIENDS[P.id], p = G.player;
  let x = p.x, y = p.y;
  for (let k = 0; k < 12; k++) { const a = rnd() * TAU, d = rr(330, 430); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; if (inArea(x, y, 120)) break; }
  const o = clampArea({ x, y }, 120);
  const a = { an: 1, id: G.nextId++, sp: F.sp, d: WILDLIFE[F.sp], x: o.x, y: o.y, home: 0, tx: o.x, ty: o.y, t: rr(0, 3), state: 'wander', carrier: null, face: 1, ph: rnd() * TAU, hop: 0, born: G.t, giftT: 1e9, fear: 0, gone: 0, fr: P.id, lost: true };
  G.wild.push(a);
  P.spawned = true; P.ref = a;
  sanct().frSeen = 1;
  if (!G.testMode) { addMsg(`A rare friend is lost nearby: ${F.name} ${F.title}! Loop a grove around them to keep them safe`, 4.5, true); Snd.play('friend'); }
  return a;
}
function updateFriends(dt) {
  const P = G.run && G.run.fr;
  if (!P || P.done) return;
  if (!P.spawned) {
    if (G.t < P.at) return;
    const F = FRIENDS[P.id];
    if (F.needStage && !G.groves.some((g) => g.stage >= F.needStage)) { P.at = G.t + 20; return; }
    spawnFriend(P);
    return;
  }
  const a = P.ref, F = FRIENDS[P.id];
  if (!G.wild.includes(a)) { P.done = true; if (!G.testMode) addMsg(`${F.name} was carried into the gloom... you might find them again another night`, 3.5); return; }
  if (a.lost && a.home && a.state !== 'carried') { a.lost = false; G.run.frSafe = 1; if (!G.testMode) { addMsg(`${F.name} is safe in your grove! Keep them safe until the night ends`, 3.5, true); Snd.play('rescue'); burst(a.x, a.y - 8, 16, F.col, 90, 0.8); } }
  if (a.lost && a.state !== 'carried' && !(a.fear > 0)) {
    a.ft = (a.ft || 0) - dt;
    if (a.ft <= 0) { a.ft = rr(1.5, 3.5); const o = clampArea({ x: a.x + rr(-36, 36), y: a.y + rr(-30, 30) }, 100); a.wx = o.x; a.wy = o.y; }
    const dx = a.wx - a.x, dy = a.wy - a.y, d = Math.hypot(dx, dy);
    if (d > 2) { const s = Math.min(d, 26 * dt); a.x += (dx / d) * s; a.y += (dy / d) * s; a.face = dx > 0 ? 1 : -1; a.moving = true; }
  }
}
function friendHome(id) {
  const s = sanct();
  if (!FRIENDS[id] || s.residents.some((r) => r.fr === id)) return null;
  const r = ensureRes({ sp: FRIENDS[id].sp, fr: id, home: 0, gt: Date.now(), lv: 20, ps: 'cheery' });
  s.residents.push(r);
  return r;
}

// ---- what the Sanctuary gives you in the night ----
function homeBuffs() {
  const s = sanct(), B = {};
  const add = (k, v) => { B[k] = (B[k] || 0) + v; };
  // each piece counts in full once; more of the same bonus count half as much each time, so variety pays
  const per = {};
  for (const o of s.groves) if (o.pk && KEEPSAKES[o.pk]) { const [k, v] = buffOfPiece(o.pk, o.pt || 1); (per[k] || (per[k] = [])).push(v); }
  wgBuffs(per);
  for (const k of Object.keys(per)) per[k].sort((a, b) => b - a).forEach((v, i) => add(k, v * Math.pow(0.5, i)));
  for (const id of s.friends) if (FRIENDS[id]) add(FRIENDS[id].buff[0], FRIENDS[id].buff[1]);
  for (const k of Object.keys(B)) B[k] = Math.min(BUFF_CAP[k] || 0.1, B[k]);
  return B;
}
function applyHomeBuff(S, B) {
  if (B.hp) S.maxHp *= 1 + B.hp;
  if (B.dmg) S.might += B.dmg;
  if (B.heal) S.healMul *= 1 + B.heal;
  if (B.magnet) S.magnet += B.magnet;
  if (B.cd) S.cdMul *= 1 - B.cd;
  if (B.speed) S.speed += B.speed;
  if (B.petals) S.greed += B.petals;
  if (B.grove) S.grovePow *= 1 + B.grove;
  if (B.elf) S.elfDmg += B.elf;
  if (B.crit) S.critAdd += B.crit;
}
function buffLines(B) { const order = ['hp', 'dmg', 'heal', 'xp', 'crit', 'speed', 'cd', 'magnet', 'grove', 'elf', 'petals']; return order.filter((k) => B[k] > 0).map((k) => BUFF_TXT[k](B[k]) + (B[k] >= BUFF_CAP[k] - 1e-6 ? ' (max)' : '')); }

// ---- spirit evolutions ----
function evoStage(id) { return Math.max(0, Math.min(evoCap(id), (Save.d.evo && Save.d.evo[id]) || 0)); }   // a save from before a line was shortened keeps its number; it is only read as far as the line goes
function evoName(id) { const s = evoStage(id); return s && EVOS[id] ? EVOS[id].forms[s - 1] : CHAR_BY[id].species; }
function evoPerks(id) {
  const s = evoStage(id), o = { might: 0, hp: 0, armor: 0, xp: 0, modK: 1, revive: 0, lv2: false };
  for (let i = 0; i < s; i++) { const P = EVO_PERKS[i]; o.might += P.might || 0; o.hp += P.hp || 0; o.armor += P.armor || 0; o.xp += P.xp || 0; if (P.modK) o.modK = P.modK; o.revive += P.revive || 0; if (P.lv2) o.lv2 = true; }
  return o;
}
function evoMods(ch) { const k = evoPerks(ch.id).modK; if (k === 1) return ch.mods; const o = {}; for (const key of Object.keys(ch.mods)) o[key] = ch.mods[key] * k; return o; }
// the light pillar, rings and burst round the critter you now are. hold: the change is being shown full screen first
// (05n_evoshow.js), and this plays when you come back from it
function evoReveal(f) {
  f.done = true; f.t = G.t;
  if (G.testMode) return;
  const p = G.player, id = f.id, s = f.from;
  G.fx.push({ k: 'ring', x: p.x, y: p.y - 10, r: 200, life: 1.2, max: 1.2, col: EVOS[id].col });
  G.fx.push({ k: 'ring', x: p.x, y: p.y - 10, r: 120, life: 0.8, max: 0.8, col: '#fffbe8' });
  burst(p.x, p.y - 14, 40, EVOS[id].col, 220, 1.1); burst(p.x, p.y - 14, 20, '#fffbe8', 140, 0.8);
  G.flash = 0.7; shake(7); if (!f.shown) Snd.play('evolve');
  if (G.state === 'hub') addMsg(`${CHAR_BY[id].name} evolved into the ${EVOS[id].forms[s]}!`, 4, true);
  else addText(p.x, p.y - 46, `${EVOS[id].forms[s]}!`, '#fff3d8', 18, false);
}
function evolveCritter(id, hold) {
  const s = evoStage(id);
  if (!CHAR_BY[id] || !EVOS[id] || !Save.d.chars.includes(id) || s >= evoCap(id)) return false;
  const cost = EVO_COST[s];
  if (Save.d.petals < cost) return false;
  Save.d.petals -= cost;
  (Save.d.evo || (Save.d.evo = {}))[id] = s + 1;
  Save.d.stats.evoSpent = (Save.d.stats.evoSpent || 0) + cost;
  // you see the result: the evolved critter becomes the one you are walking around as
  G.char = id; Save.d.sel = id;
  if ((G.state === 'hub' || G.state === 'spirit') && G.hub) {
    const f = G.hub.evoFx = { t: G.t, id, stage: s + 1, from: s, done: false, shown: !!hold };
    computeStats();
    if (!hold) evoReveal(f);
  }
  Save.write();
  checkQuests();
  return true;
}

// ---- forage: what your groves let you gather in the night ----
function forageFromNight() {
  const s = sanct(), out = {};
  for (const g of G.groves) { if (g.stage < 1) continue; const k = INGR_OF_ESS[pickTop(g)]; out[k] = (out[k] || 0) + (g.stage >= 5 ? 3 : g.stage >= 3 ? 2 : 1); }
  const extra = Math.min(4, Math.floor((G.run ? G.run.kills : 0) / 600));
  for (let i = 0; i < extra; i++) { const k = pick(INGR_KEYS); out[k] = (out[k] || 0) + 1; }
  s.pantry = s.pantry || {};
  for (const k of Object.keys(out)) s.pantry[k] = Math.min(pantryCap(), (s.pantry[k] || 0) + out[k]);
  return out;
}
function countTxt(o, names) { return Object.keys(o).filter((k) => o[k] > 0).map((k) => `${o[k]} ${names[k].name}`).join(', '); }

// ---- treats ----
const capWord = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const kindPlural = (w) => FRIENDS[w] ? FRIENDS[w].name : PLURAL[w] ? capWord(PLURAL[w][1]) : w;
function recipeFor(a, b) { for (const k of RECIPE_KEYS) { const R = RECIPES[k]; if (R.a && ((R.a === a && R.b === b) || (R.a === b && R.b === a))) return k; } return 'mix'; }
function canCook(a, b) { const P = sanct().pantry || {}; return !!(INGR[a] && INGR[b]) && (a === b ? (P[a] || 0) >= 2 : (P[a] || 0) >= 1 && (P[b] || 0) >= 1); }
// perfect timing makes two treats instead of one
function cookTreat(a, b, perfect) {
  if (!canCook(a, b)) return null;
  const s = sanct(), P = s.pantry;
  P[a]--; P[b]--;
  const k = recipeFor(a, b), n = perfect ? 2 : 1;
  s.treats = s.treats || {}; s.treats[k] = (s.treats[k] || 0) + n;
  s.recipes = s.recipes || {};
  const fresh = !s.recipes[k];
  s.recipes[k] = 1;
  Save.d.stats.cooked = (Save.d.stats.cooked || 0) + n;
  Save.write();
  return { k, n, fresh };
}
function treatCount() { const T = sanct().treats || {}; let n = 0; for (const k in T) n += T[k]; return n; }
const tasteOf = (a) => TASTES[a.fr || a.sp] || { love: null, like: [] };
function bestTreatFor(a) {
  const T = sanct().treats || {}, t = tasteOf(a), want = reqFor(a);
  if (want && want.type === 'treat' && T[want.want]) return want.want;
  if (t.love && T[t.love]) return t.love;
  for (const k of t.like) if (T[k]) return k;
  let best = null, bn = 0;
  for (const k of RECIPE_KEYS) if ((T[k] || 0) > bn) { bn = T[k]; best = k; }
  return best;
}
function feedAnimal(a, k) {
  const s = sanct(), T = s.treats || {};
  k = k || bestTreatFor(a);
  if (!k || !T[k]) return null;
  const req = reqFor(a);
  if (req && req.type === 'treat' && req.want === k) { T[k]--; finishRequest(req, a); saveSanct(); return { lvl: 2, req: true }; }
  T[k]--;
  const t = tasteOf(a), lvl = t.love === k ? 2 : t.like.includes(k) ? 1 : 0;
  s.tasteSeen = s.tasteSeen || {};
  const tk = (a.fr || a.sp) + ':' + k, fresh = s.tasteSeen[tk] === undefined;
  s.tasteSeen[tk] = lvl;
  const r = a.res;
  let gain = 0;
  if (r) {
    ensureRes(r);
    if (r.fk !== s.cyc) {
      r.fk = s.cyc; gain = [5, 10, 20][lvl];
      const b = hearts(r); r.lv = Math.min(100, r.lv + gain);
      if (hearts(r) > b) { if (!G.testMode) addText(a.x, a.y - 56, `${r.nm} ${heartStr(hearts(r))}`, '#ffb8d8', 13, true); if (hearts(r) === 5 && !r.bf) { r.bf = 1; Save.d.petals += 40; s.gifted += 40; } checkHeart(); checkQuests(); }
    }
  }
  if (G.state === 'hub') { dropGift(a); if (lvl === 2) dropGift(a); }
  a.face = G.player.x < a.x ? -1 : 1; a.petT = G.t;
  (G.hub.hearts || (G.hub.hearts = [])).push({ x: a.x, y: a.y - 14, t: G.t, n: [1, 3, 6][lvl] });
  const nm = RECIPES[k].name;
  const words = [[`${nm}? Oh. Um. Thank you.`, 'It is... food! Thank you.'], ['Mmm, that is tasty!', `I like ${nm}!`], ['It is my favourite!!', `${nm}! How did you know?`, 'Best. Treat. Ever.']][lvl];
  say(a, canSpeak() ? pick(words) : ['*sniff sniff*', '*happy munching*', '*the happiest munching*'][lvl], false);
  if (!G.testMode) { Snd.play(lvl === 2 ? 'friend' : 'pet', WILD_KEYS.indexOf(a.sp)); if (fresh && lvl === 2) addMsg(`You found a favourite: ${a.fr ? FRIENDS[a.fr].name + ' loves' : kindPlural(a.sp) + ' love'} ${nm}!`, 3.2); }
  Save.d.stats.fed = (Save.d.stats.fed || 0) + 1;
  saveSanct();
  if (UI.cur === 'hub') UI.hubHud();
  return { lvl, gain, fresh, k };
}

// ---- glowbugs: catch them with a loop ----
function bugPool(near) {
  const pieces = new Set(G.groves.filter((g) => g.piece).map((g) => g.piece.k));
  return BUG_KEYS.filter((k) => { const w = GLOWBUGS[k].where; return near ? w === near : !w; });
}
// the fireflies you caught in the night live here: they glow in the Firefly Glade, around the Heart Tree, and by the pieces they love
function spawnBug() {
  const h = G.hub, p = G.player, s = sanct(), jar = s.jar || {}, out = {};
  for (const q of h.bugs) out[q.k] = (out[q.k] || 0) + 1;
  const own = Object.keys(jar).filter((k) => GLOWBUGS[k] && jar[k] > (out[k] || 0));
  if (!own.length) return null;
  const sw = new Set(s.swarm || []), k = rnd() < 0.4 && own.some((q) => sw.has(q)) ? pick(own.filter((q) => sw.has(q))) : pick(own);
  const pcs = G.groves.filter((g) => g.piece), likes = pcs.filter((g) => GLOWBUGS[k].where === g.piece.k), u = rnd();
  let ax, ay;
  if (likes.length && u < 0.7) { const g = pick(likes); ax = g.piece.x + rr(-60, 60); ay = g.piece.y - 24 + rr(-40, 30); }
  else if (k === 'moon' && areaOpen('well') && u < 0.8) { const W = LANDMARKS.find((L) => L.id === 'well'); ax = W.x + rr(-70, 70); ay = W.y + rr(-55, 35); }
  else if (areaOpen('glade') && u < 0.75) { const q = homeSpot(50, 'glade'); ax = q.x; ay = q.y; }
  else if (pcs.length && u < 0.88) { const g = pick(pcs); ax = g.piece.x + rr(-70, 70); ay = g.piece.y - 20 + rr(-50, 40); }
  else { const a = rnd() * TAU; ax = Math.cos(a) * rr(50, 120); ay = 10 + Math.sin(a) * rr(30, 70); }
  { const q = { x: ax, y: ay }; homeClamp(q, 40); ax = q.x; ay = q.y; }
  const b = { k, x: ax, y: ay, ax, ay, ph: rnd() * TAU, born: G.t, life: rr(40, 70), vx: 0, vy: 0 };
  h.bugs.push(b);
  return b;
}
function updateBugs(dt) {
  const h = G.hub, p = G.player;
  h.bugs = h.bugs || [];
  h.bugT = (h.bugT === undefined ? 1 : h.bugT) - dt;
  if (h.bugT <= 0) { h.bugT = rr(2.2, 4.5); if (h.bugs.length < bugMax()) spawnBug(); }
  for (let i = h.bugs.length - 1; i >= 0; i--) {
    const b = h.bugs[i], age = G.t - b.born;
    if (age > b.life) { removeAt(h.bugs, i); continue; }
    // lazy loops around their spot, and a little dart away when you get close
    const tx = b.ax + Math.cos(G.t * 0.7 + b.ph) * 34 + Math.sin(G.t * 1.9 + b.ph * 2) * 10, ty = b.ay + Math.sin(G.t * 0.9 + b.ph) * 22;
    b.vx += (tx - b.x) * 2.2 * dt; b.vy += (ty - b.y) * 2.2 * dt;
    // they're yours: when you stand close they come and circle you for a moment
    const dx = p.x - b.x, dy = p.y - 16 - b.y, d = Math.hypot(dx, dy);
    if (d < 70 && d > 18) { b.vx += (dx / d) * 40 * dt; b.vy += (dy / d) * 40 * dt; }
    b.vx *= 1 - 2.4 * dt; b.vy *= 1 - 2.4 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
  }
}
function catchBugs(poly) {
  const h = G.hub, s = sanct(), got = [];
  if (!h.bugs) return got;
  for (let i = h.bugs.length - 1; i >= 0; i--) {
    const b = h.bugs[i];
    if (!inPoly(b.x, b.y, poly)) continue;
    removeAt(h.bugs, i);
    s.bugs = s.bugs || {}; s.jar = s.jar || {};
    const first = !s.bugs[b.k], D = GLOWBUGS[b.k], v = BUG_PETALS[D.rare] * (first ? 3 : 1);
    s.bugs[b.k] = (s.bugs[b.k] || 0) + 1; s.jar[b.k] = (s.jar[b.k] || 0) + 1;
    Save.d.petals += v; s.gifted += v;
    got.push({ k: b.k, first, v });
    if (!G.testMode) { burst(b.x, b.y, 12, D.col, 90, 0.6); addText(b.x, b.y - 16, `${D.name} +${v}`, D.col, 12, first); }
  }
  if (got.length) {
    Save.d.stats.bugs = (Save.d.stats.bugs || 0) + got.length;
    if (!G.testMode) { Snd.play('catch', GLOWBUGS[got[0].k].rare); for (const q of got) if (q.first) UI.bugToast(q.k); }
    checkQuests();
    saveSanct();
  }
  return got;
}

// ---- requests: animals ask you for things ----
function resIndex(r) { return sanct().residents.indexOf(r); }
function reqFor(a) { const r = a.res; if (!r) return null; return (sanct().reqs || []).find((q) => !q.done && q.nm === r.nm && q.sp === (r.fr || r.sp)) || null; }
function reqText(q) {
  if (q.type === 'bug') return `Could you catch me ${/^[AEIOU]/.test(GLOWBUGS[q.want].name) ? 'an' : 'a'} ${GLOWBUGS[q.want].name}? ${GLOWBUGS[q.want].where ? `They hang around ${q.want === 'moon' ? 'the Moonwell' : 'the ' + KEEPSAKES[GLOWBUGS[q.want].where].name}.` : 'They float all over the Sanctuary.'}`;
  if (q.type === 'treat') return `I am craving ${RECIPES[q.want].name}... ${RECIPES[q.want].a ? `It is made from ${INGR[RECIPES[q.want].a].name} and ${INGR[RECIPES[q.want].b].name}.` : ''}`;
  if (q.type === 'song') return 'Would you play your song for me? I love to dance!';
  if (q.type === 'land') return q.m2 ? `I dream of the ${LANDS[q.land].name} turning green. Could you grow ${fmtArea(q.want)} of forest there in one night?` : `I dream of the ${LANDS[q.land].name} turning green. Could you restore ${q.want}% of it in one night?`;
  return '';
}
function reqReady(q) {
  const s = sanct();
  if (q.type === 'bug') return ((s.jar || {})[q.want] || 0) > 0;
  if (q.type === 'treat') return ((s.treats || {})[q.want] || 0) > 0;
  if (q.type === 'land') return !!q.met;
  return false;
}
function makeRequests() {
  const s = sanct();
  s.reqs = (s.reqs || []).filter((q) => !q.done);
  if (s.reqCyc === s.cyc) return s.reqs;
  s.reqCyc = s.cyc;
  const busy = new Set(s.reqs.map((q) => q.nm + q.sp));
  const vis = shownResidents(), free = s.residents.filter((r) => r.nm && vis.has(r) && !busy.has(r.nm + (r.fr || r.sp)));
  const lands = LAND_KEYS.filter((k) => landUnlocked(k));
  while (s.reqs.length < 3 && free.length) {
    const r = free.splice(ri(0, free.length - 1), 1)[0], sp = r.fr || r.sp, u = rnd();
    let q;
    if (u < 0.45) { const near = G.groves.filter((g) => g.piece).map((g) => bugPool(g.piece.k)).flat(); const want = near.length && rnd() < 0.6 ? pick(near) : pick(areaOpen('well') ? ['amber', 'mint', 'rose', 'moon'] : ['amber', 'mint', 'rose']); q = { type: 'bug', want }; }
    else if (u < 0.8 && areaOpen('picnic')) { const t = TASTES[sp] || TASTES.bunny; q = { type: 'treat', want: rnd() < 0.6 ? t.love : pick(t.like) }; }
    else if (u < 0.9 && tendOpen('song')) q = { type: 'song' };
    else { const land = pick(lands), best = Math.min(7000, (Save.d.landRound || {})[land] || landBestM2(land)); q = { type: 'land', land, m2: 1, want: Math.max(800, Math.min(7000, Math.round((best + 500) / 250) * 250)) }; }
    q.nm = r.nm; q.sp = sp; q.cyc = s.cyc; q.done = false;
    s.reqs.push(q);
  }
  return s.reqs;
}
function finishRequest(q, a) {
  const s = sanct();
  if (q.type === 'bug') s.jar[q.want]--;
  q.done = true;
  const r = a && a.res, v = 40 + (q.type === 'land' ? 60 : q.type === 'bug' ? 20 * GLOWBUGS[q.want].rare : 20);
  Save.d.petals += v; s.gifted += v;
  if (r) { ensureRes(r); const b = hearts(r); r.lv = Math.min(100, r.lv + 15); if (hearts(r) > b && hearts(r) === 5 && !r.bf) r.bf = 1; }
  // a thank-you: a few ingredients to cook with
  const k = pick(INGR_KEYS); s.pantry = s.pantry || {}; s.pantry[k] = Math.min(pantryCap(), (s.pantry[k] || 0) + 2);
  Save.d.stats.reqs = (Save.d.stats.reqs || 0) + 1;
  if (a) { say(a, canSpeak() ? pick(['You did it! Thank you so much!', 'This means the world to me!', 'You are the best. The absolute best.']) : '*overjoyed hopping*', false); (G.hub.hearts || (G.hub.hearts = [])).push({ x: a.x, y: a.y - 14, t: G.t, n: 7 }); }
  if (!G.testMode) { addMsg(`Request done for ${q.nm}! +${v} moonpetals, +2 ${INGR[k].name}`, 3.2, true); Snd.play('quest'); }
  checkHeart(); checkQuests(); saveSanct();
  if (UI.cur === 'hub') UI.hubHud();
}
// after a night: land requests that the night met
function landRequestsMet() { const s = sanct(), L = s.last; if (!L) return; for (const q of s.reqs || []) if (!q.done && q.type === 'land' && q.land === L.land && (q.m2 ? (L.m2 || 0) >= q.want : L.pct >= q.want)) q.met = true; }
