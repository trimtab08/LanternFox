// ---------- the Spell Arena (Dec 10, 2026): a quiet field for trying every ability on practice gloom ----------
// It is a real night's setup (startRun) with its own lean update: no clock, no waves, no damage to you, nothing saved.
// The loadout is chosen from the sheet in 06_ui.js: which abilities are on, at what level or evolved, with which
// boosts and Wild Card powers, against how many practice gloom, at what speed.
const ARENA_BOOSTS = ['twin', 'wide', 'kindling', 'moon', 'paws'];
const ARENA_FOES = { none: 0, few: 8, crowd: 28 };
const ARENA_LANDS = ['desert', 'ash', 'frost', 'salt', 'hollow', 'fae', 'xeno', 'stone'];
function arenaList() { const base = [], realm = []; for (const k of Object.keys(WEAPONS)) { const d = WEAPONS[k]; if (!WFIRE[k] || d.evolved) continue; (d.realm ? realm : base).push(k); } return { base, realm }; }
function arenaShown(id) { const A = G.arena, d = WEAPONS[id]; return A && A.lv === 'evo' && d.evo && WEAPONS[d.evo] && WFIRE[d.evo] ? d.evo : id; }   // the ability a tile stands for right now
function startArena() {
  const land0 = Save.d.land, keep = JSON.stringify({ guide: Save.d.guide, tips: Save.d.tips });   // what the arena must not change: field guide finds and one-time tips
  startRun(Save.d.sel);
  Save.d.land = land0; Save.write();   // starting the arena must not move where your next night is
  G.enemies.length = 0; G.bosses.length = 0; G.events = []; G.evI = 0; G.elves.length = 0; G.msgs.length = 0; G.noTotems = true;
  const w0 = G.inv.w[0] ? G.inv.w[0].id : 'bolt';
  G.arena = { on: [WEAPONS[w0].from || w0], lv: 1, boosts: [], cards: false, foes: 'few', walk: false, tough: false, slow: 1, spT: 0, land: G.land, keep };
  arenaApply();
}
function arenaEnd() { const A = G.arena; if (!A) return; const k = JSON.parse(A.keep); for (const f in k) { if (k[f] === undefined) delete Save.d[f]; else Save.d[f] = k[f]; } G.arena = null; G.noTotems = false; Save.write(); }
function arenaApply() {
  const A = G.arena, inv = [];
  for (const id of A.on) {
    const d = WEAPONS[id], wid = arenaShown(id), lv = wid !== id ? 1 : Math.min(d.max, A.lv === 'evo' ? d.max : A.lv), old = G.inv.w.find((w) => w.id === wid);
    if (old) { old.lv = lv; inv.push(old); } else inv.push({ id: wid, lv, cd: 0.25 });
  }
  G.inv.w = inv; G.inv.p = A.boosts.map((id) => ({ id, lv: PASSIVES[id].max }));
  G.uniq = {};
  if (A.cards) for (const k of UNIQUE_KEYS) { const ln = UNIQUES[k].line; if (ln && inv.some((w) => ln.includes(w.id))) G.uniq[k] = true; }
  computeStats(); tidyPowers();
}
function arenaSweep() { G.enemies.length = 0; G.bosses.length = 0; G.projs.length = 0; G.eprojs.length = 0; G.zones.length = 0; G.fx.length = 0; G.gems.length = 0; G.picks.length = 0; while (G.groves.length) removeGrove(G.groves[0]); if (G.arena) G.arena.spT = 0; }
function arenaLand(k) { const A = G.arena; A.land = k; G.land = k; setArea(k); arenaSweep(); G.player.x = 0; G.player.y = 0; G.trail.length = 0; }
function arenaFoe() {
  const A = G.arena, p = G.player, a = rnd() * TAU, r = 150 + rnd() * 130;
  const e = spawnEnemy(pick(['blob', 'blob', 'moth', 'shroom', 'bramble']), p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.75, { demo: true });
  if (A.tough) { e.hp *= 14; e.max = e.hp; }
  if (!A.walk) e.spd = 0;
  clampArea(e, 60);
  return e;
}
function updateArena(dt) {
  const A = G.arena, p = G.player; dt *= A.slow;
  G.t += dt;
  updatePlayer(dt); updateTrail(dt);
  let alive = 0;
  for (const e of G.enemies) { if (e.dead) continue; if ((e.x - p.x) ** 2 + (e.y - p.y) ** 2 > 620 * 620) e.dead = true; else alive++; }   // practice gloom left far behind is quietly retired
  A.spT -= dt;
  const want = ARENA_FOES[A.foes];
  if (alive < want && A.spT <= 0) { arenaFoe(); A.spT = alive < want * 0.5 ? 0.06 : 0.45; }
  updateEnemies(dt); buildGrid();
  while (G.groves.length > 2) removeGrove(G.groves[0]);
  updateGroves(dt); updateWild(dt);
  updateGrav(dt); updateWebs(dt); updatePools(dt); updateBogs(dt); tidyPowers();
  if (G.state !== 'play') return;
  for (let i = 0; i < G.inv.w.length; i++) { const w = G.inv.w[i]; G.src = w.id; WFIRE[w.id](w, dt); }
  updateProjs(dt); updateEProjs(dt); updateZones(dt); updatePickups(dt); updateParts(dt);
  p.hp = G.stats.maxHp; G.pendingLv = 0; G.lvlDelay = 0;
}
