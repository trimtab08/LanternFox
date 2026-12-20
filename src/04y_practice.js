// ---------- Kyu's practice night (Dec 14, 2026) ----------
// Ben: "We should have a separate tutorial game so that you can slowly walk through each item like laying totems in
// game, how spells can evolve when combined with others, how replacing spells work. When it's done then it can go back
// to the sanctuary."
// A night of its own, built like the Spell Arena (a lean loop, nothing kept): nothing can hurt you, nothing comes
// until Kyu calls it, and she walks beside you. Each thing is one step of the same lesson runner the Sanctuary uses
// (04x_tutor.js): she says a line or two, then sets one thing to do and waits. Experience, level-ups and chests are
// hers to hand out here, so every card screen shows exactly what she is talking about.
// Nothing from the practice counts: stats, quests, tasks, moonpetals and tips are put back when it ends.
const TG_FEED = 3;            // a meadow grows three times as fast here, so the lesson does not drag
const TG_KEEP = ['stats', 'quests', 'tasks', 'petals', 'guide', 'tips', 'land', 'loopMode'];
function startPractice() {
  const keep = {}; for (const k of TG_KEEP) keep[k] = Save.d[k] === undefined ? null : JSON.stringify(Save.d[k]);
  Snd.init(); Music.start();
  startRun('kit');
  G.enemies.length = 0; G.bosses.length = 0; G.events = []; G.evI = 0; G.elves.length = 0; G.msgs.length = 0; G.picks.length = 0;
  G.run.fr = null; G.run.hsPlan = null; G.run.totemTip = 1; G.run.deepTip = 1; G.run.upTip = 1;
  G.totemsHeld = 0; G.raidT = 1e9;
  const p = G.player;
  G.tg = { keep, batch: [], gems: 0, noFire: false, charge: false, hint: '', wantSwap: false, spT: 0, chestT: 0,
    kyu: { kyu: 1, x: p.x + 60, y: p.y + 20, face: -1, walk: 0, mv: 0, talk: 0, cheer: 0, look: 0, wx: p.x + 80, wy: p.y - 16, born: G.t } };
  TUT.les = TG_LESSON; TUT.i = 0; TUT.line = 0; TUT.ok = 0; TUT.entered = 0;
  UI.hud(); tutUiSync();
}
// done: she has taught everything (the lesson is kept, and you go home). Otherwise you left part way: nothing is kept.
function endPractice(done) {
  const T = G.tg; if (!T) return;
  for (const k of TG_KEEP) { if (T.keep[k] === null) delete Save.d[k]; else Save.d[k] = JSON.parse(T.keep[k]); }
  G.tg = null; TUT.les = null; TUT.wait = 0.9;
  if (done) tutFinish('practice'); else Save.write();
  enterHub(); UI.hubShow();
}
function tgAlive() { let n = 0; for (const e of G.tg.batch) if (!e.dead) n++; return n; }
// gloom on a ring round a point, kept inside the first clearing so it can be seen coming
function tgSpawn(n, cx, cy, rad, o) {
  o = o || {}; const out = [], a0 = rnd() * TAU;
  for (let i = 0; i < n; i++) {
    const a = a0 + i / n * TAU; let x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad * 0.8;
    const d = Math.hypot(x, y), lim = o.lim || 250; if (d > lim) { x *= lim / d; y *= lim / d; }
    const e = spawnEnemy('blob', x, y, { spdMul: o.slow || 1 });
    if (o.still) e.spd = 0;
    out.push(e);
  }
  if (!G.testMode) for (const e of out) burst(e.x, e.y, 6, '#8a5cff', 70, 0.4);
  G.tg.batch = G.tg.batch.filter((e) => !e.dead).concat(out);
  return out;
}
function tgClear() { for (const e of G.enemies) if (!e.dead) { e.dead = true; if (!G.testMode) burst(e.x, e.y, 5, '#8a5cff', 60, 0.35); } G.tg.batch = []; }
// a level-up that offers exactly these cards; hint is the line shown on the card screen
function tgLevel(choices, hint, swap, again) {
  const T = G.tg; T.hint = hint || ''; T.wantSwap = !!swap; T.lvChoices = choices;
  G.lvHeld = { choices, sig: invSig() }; G.pendingLv = 1; G.lvFx = 0; if (!again) G.player.level++;
}
// if the level was skipped, or spent on something else, she hands it out again
function tgRelevel() { const T = G.tg; if (G.state === 'play' && G.pendingLv <= 0 && !G.lvlDelay && T.lvChoices) tgLevel(T.wantSwap ? rollChoices() : T.lvChoices, T.hint, T.wantSwap, true); }
const tgSpot = (r) => ({ x: (G.player.x > 20 ? -1 : 1) * r * 0.9, y: 10 });   // a place in the clearing to one side of you (never up under the clock)
function tgLevelDone() { const T = G.tg; T.lvChoices = null; T.hint = ''; T.wantSwap = false; G.lvHeld = null; G.pendingLv = 0; G.lvFx = 0; }
const tgGrove = () => G.groves[0] || null;
const tgBolt = () => G.inv.w.find((w) => w.id === 'bolt' || WEAPONS[w.id].from === 'bolt');
const tgEvoName = () => WEAPONS[WEAPONS.bolt.evo].name;
// what to tap while a level is waiting: the gold button, then the card(s) (the arrow and the lock are in 05l_tutui.js)
const tgCards = () => (UI.cur === 'levelup' ? tqa('#cards .card') : G.pendingLv > 0 ? tq('#upBtn') : null);
const tgSwapPick = () => (UI.cur === 'levelup' ? (UI.swap ? tqa('#cards .card') : tq('#swapBtn')) : G.pendingLv > 0 ? tq('#upBtn') : null);

const TG_LESSON = { id: 'practice', onEnd: () => endPractice(true), steps: [
  { say: ['This is a practice night. Nothing here can hurt you, and nothing comes until I call it.', 'Your spell is Ember Bolt. It fires on its own, at whatever gloom is nearest. Watch.'] },
  { goal: () => `Let Ember Bolt deal with the gloom (${4 - tgAlive()} of 4)`, only: [], enter: () => { tgSpawn(4, G.player.x, G.player.y, 230, { slow: 0.55 }); }, done: () => tgAlive() === 0 },
  { say: ['Now the loop. Your lantern leaves a trail of light behind you.', 'Close a ring with it, and everything inside burns.'] },
  { goal: () => 'Run a ring round the gloom and close the loop', only: [], mark: () => G.tg.spot,
    enter: () => { const T = G.tg; T.noFire = true; T.charge = true; T.spot = tgSpot(170); tgSpawn(5, T.spot.x, T.spot.y, 34, { still: true }); },
    tick: () => { const T = G.tg; if (tgAlive() === 0 && !G.run.groves) { T.spot = tgSpot(170); tgSpawn(5, T.spot.x, T.spot.y, 34, { still: true }); } },   // burned with no meadow planted: here are some more
    done: () => G.run.groves > 0, exit: () => { G.tg.noFire = false; G.tg.charge = false; tgClear(); } },
  { say: ['That loop planted a meadow! Gloom that falls inside a meadow feeds it, and it grows.', 'Stand in your meadow and let them come to you.'] },
  { goal: () => { const g = tgGrove(); return g ? `Fight inside your meadow until it grows into a ${STAGES[1]}` : 'Run a loop to plant a meadow'; }, only: [], mark: () => { const g = tgGrove(); return g ? { x: g.cx, y: g.cy } : null; },
    tick: (dt) => { const T = G.tg, g = tgGrove(); T.spT -= dt; if (g && T.spT <= 0 && tgAlive() < 5) { T.spT = 0.9; tgSpawn(1, g.cx, g.cy, g.R + 130, { slow: 0.9, lim: 9999 }); } },
    done: () => G.groves.some((g) => g.stage >= 1), exit: () => tgClear() },
  { say: ['See the gems they left? Gems fill your level, and each level lets you choose a new power.'] },
  { goal: () => `Gather the gems (${Math.min(4, G.tg.gems)} of 4)`, only: [], enter: () => { const T = G.tg, p = G.player; T.gems = 0; if (G.gems.length < 6) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; dropGem(p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 56, 1); } },
    tick: () => { if (G.gems.length === 0 && G.tg.gems < 4) { const p = G.player; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; dropGem(p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 56, 1); } } },
    done: () => G.tg.gems >= 4 },
  { goal: () => (tutTouch() ? 'You levelled up! Tap the gold button and choose a second spell' : 'You levelled up! Press U and choose a second spell'), only: [],
    enter: () => tgLevel(['orbit', 'aura', 'claw'].map((id) => ({ k: 'w', id, lv: 1 })), 'Kyu: choose whichever you like. You can carry five spells.'), tick: tgRelevel, pick: tgCards, done: () => G.inv.w.length >= 2, exit: tgLevelDone },
  { say: ['Two spells! You can carry five, and five charms as well. Charms are quiet helpers: faster casting, more reach, and so on.', 'Now, totems. A loop only plants where your light reaches. To claim more ground, you lay a totem.'] },
  { goal: () => (tutTouch() ? 'Walk to the edge of the light and tap the Totem button' : 'Walk to the edge of the light and press T'), only: [], mark: () => G.tg.spot, pick: () => (G.tg.spot && tutNear(G.tg.spot.x, G.tg.spot.y, 70) ? tq('#totemBtn') : null),
    enter: () => { const T = G.tg, p = G.player, d = Math.hypot(p.x, p.y); T.spot = d > 40 ? { x: p.x / d * 236, y: p.y / d * 236 } : { x: 236, y: 0 }; G.totemsHeld = 1; }, tick: () => { if (G.totemsHeld < 1 && !G.run.totems) G.totemsHeld = 1; }, done: () => (G.run.totems || 0) > 0 },
  { say: ['There. Its light spreads out, and all of that ground is yours to plant.', 'Gloom will try to gnaw a totem down, and a fallen totem takes its light with it. Keep them standing.', 'Big groves pay you back: each one that grows into a Wildwood earns you another totem.'] },
  { say: ['Now my favourite part. Choosing a spell again makes it stronger, up to its highest level.'] },
  { goal: () => (tutTouch() ? 'Tap the gold button and take Ember Bolt to its highest level' : 'Press U and take Ember Bolt to its highest level'), only: [],
    enter: () => tgLevel([{ k: 'w', id: 'bolt', lv: WEAPONS.bolt.max }], 'Kyu: this takes Ember Bolt to its highest level.'), tick: tgRelevel, pick: tgCards, done: () => { const w = tgBolt(); return !!w && (w.id !== 'bolt' || w.lv >= WEAPONS.bolt.max); }, exit: tgLevelDone },
  { say: [`Every spell also has one charm that pairs with it. For Ember Bolt, that charm is ${PASSIVES[WEAPONS.bolt.pair].name}.`, 'The bottom of each spell card shows its pair.'] },
  { goal: () => (tutTouch() ? `Tap the gold button and take ${PASSIVES[WEAPONS.bolt.pair].name}` : `Press U and take ${PASSIVES[WEAPONS.bolt.pair].name}`), only: [],
    enter: () => tgLevel([{ k: 'p', id: WEAPONS.bolt.pair, lv: 1 }], `Kyu: ${PASSIVES[WEAPONS.bolt.pair].name} is the charm that pairs with Ember Bolt.`), tick: tgRelevel, pick: tgCards, done: () => hasPassive(WEAPONS.bolt.pair), exit: tgLevelDone },
  { say: ['A spell at its highest level, and the charm that pairs with it. That is what a moon chest is waiting for.', 'Open this one.'] },
  { goal: () => 'Walk into the moon chest', only: [], mark: () => G.tg.chest,
    enter: () => { const T = G.tg, p = G.player; T.chest = { x: p.x + (p.x > 0 ? -110 : 110), y: p.y }; spawnPick('chest', T.chest.x, T.chest.y, true); },
    tick: () => { const T = G.tg; if (!G.run.evolves && !G.picks.some((k) => k.k === 'chest')) spawnPick('chest', T.chest.x, T.chest.y, true); }, done: () => G.run.evolves > 0 },
  { say: [`Ember Bolt became ${tgEvoName()}! Every spell has an evolved form like that.`, 'On a real night, chests fall from the big gloom. Go on, try it.'] },
  { goal: () => `Try ${tgEvoName()} on the gloom (${8 - tgAlive()} of 8)`, only: [], enter: () => { tgSpawn(8, G.player.x, G.player.y, 240, { slow: 0.7, lim: 9999 }); }, done: () => tgAlive() === 0 },
  { say: ['One last thing. If a spell is not working for you, you can trade it for a new one.', 'The new spell comes in at the old one\'s level, so nothing is wasted.'] },
  { goal: () => (tutTouch() ? 'Tap the gold button, then Swap a power, and trade one spell for another' : 'Press U, then Swap a power, and trade one spell for another'), only: [],
    enter: () => tgLevel(rollChoices(), 'Kyu: tap Swap a power, at the bottom.', true), tick: tgRelevel, pick: tgSwapPick, done: () => (G.run.swaps || 0) > 0, exit: tgLevelDone },
  { say: ['That is everything I can teach out here.', 'On a real night, animals shelter in your groves. Keep the gloom off them and they come home with you.', 'And when dawn comes, the land sends a Heartseed home. Come, I will show you what those are for.'] },
] };

function updatePractice(dt) {
  const T = G.tg, p = G.player;
  G.t += dt;
  G.raidT = 1e9; if (T.charge) G.charge = 1;
  updatePlayer(dt); updateArea(dt); updateTotems(dt); updateTrail(dt);
  updateEnemies(dt); buildGrid(); updateGroves(dt); updateWild(dt);
  updateGrav(dt); updateWebs(dt); updatePools(dt); updateBogs(dt); tidyPowers();
  tutRun(dt);
  if (!G.tg) return;   // the lesson just ended and took us home
  kyuMove(T.kyu, dt, tutStep(), null);
  tutUiSync();
  if (G.state !== 'play') return;
  if (!T.noFire) for (let i = 0; i < G.inv.w.length; i++) { const w = G.inv.w[i]; G.src = w.id; WFIRE[w.id](w, dt); }
  updateProjs(dt); updateEProjs(dt); updateZones(dt); updatePickups(dt); updateParts(dt);
  G.comboT -= dt; if (G.comboT <= 0) G.combo = 0;
  G.gemT -= dt; if (G.gemT <= 0) G.gemStreak = 0;
  if (G.state !== 'play') return;
  if (G.lvlDelay > 0) { G.lvlDelay -= dt; if (G.lvlDelay <= 0) openLevelUp(); }
  else if (!lvAuto()) {
    if (G.pendingLv > (G.lvFx || 0) && !G.testMode) { G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 140, life: 0.5, max: 0.5, col: '#ffd66b' }); burst(p.x, p.y, 18, '#ffd66b', 160, 0.6); Snd.play('levelup'); }
    G.lvFx = G.pendingLv;
  } else if (G.pendingLv > 0) G.lvlDelay = 0.3;
  p.hp = G.stats.maxHp;
}
