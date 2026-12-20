// ---------- core simulation ----------
const G = {
  state: 'menu', t: 0, slowT: 0, dieT: 0, victoryT: 0,
  player: null, enemies: [], bosses: [], projs: [], eprojs: [], gems: [], picks: [], parts: [], texts: [], fx: [], zones: [],
  inv: { w: [], p: [] }, stats: null, run: null, mod: null,
  cam: { x: 0, y: 0, shake: 0, ox: 0, oy: 0 },
  vw: 800, vh: 600, nextId: 1, spawnAcc: 0, events: [], evI: 0,
  combo: 0, comboT: 0, gemStash: 0, gemStreak: 0, gemT: 0, pendingLv: 0, lvlDelay: 0,
  msgs: [], totems: [], totemsHeld: 0, endless: false, won: false, char: 'kit', bot: false, botSkill: 1, testMode: false,
  rerolls: 0, banishes: 0, banished: new Set(), menuT: 0, flash: 0, dawn: 0, perf: { upd: 0 },
  trail: [], charge: 1, groves: [], groveById: new Map(), nextGrove: 1, wild: [], kin: 1, pg: null, houndT: 25,
  elves: [], stones: [], embers: [], special: [], uniq: {}, wc: null, wcMod: null, wcHp: 1, wcDmg: 1, xpBonus: 1, land: 'desert', stoneI: 0,
};
const CHAR_BY = Object.fromEntries(CHARS.map((c) => [c.id, c]));

// ---- spatial grid ----
const CELL = 64, GRID = new Map();
let gridTick = 0;
const gkey = (cx, cy) => (cx + 32768) * 65536 + (cy + 32768);
function buildGrid() {
  if (++gridTick % 900 === 0) GRID.clear();
  else for (const a of GRID.values()) a.length = 0;
  const es = G.enemies;
  for (let i = 0; i < es.length; i++) {
    const e = es[i];
    if (e.dead || e.boss || e.under) continue;
    const k = gkey(Math.floor(e.x / CELL), Math.floor(e.y / CELL));
    let a = GRID.get(k);
    if (!a) { a = []; GRID.set(k, a); }
    a.push(e);
  }
}
// calls fn(e, dx, dy) for every live enemy whose circle touches the query circle; fn returning true stops
function eachNear(x, y, r, fn) {
  const m = r + 36;
  const x0 = Math.floor((x - m) / CELL), x1 = Math.floor((x + m) / CELL), y0 = Math.floor((y - m) / CELL), y1 = Math.floor((y + m) / CELL);
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
    const a = GRID.get(gkey(cx, cy));
    if (!a) continue;
    for (let i = 0; i < a.length; i++) {
      const e = a[i];
      if (e.dead) continue;
      const dx = e.x - x, dy = e.y - y, q = r + e.r;
      if (dx * dx + dy * dy <= q * q && fn(e, dx, dy) === true) return;
    }
  }
  for (let i = 0; i < G.bosses.length; i++) {
    const e = G.bosses[i];
    if (e.dead) continue;
    const dx = e.x - x, dy = e.y - y, q = r + e.r;
    if (dx * dx + dy * dy <= q * q && fn(e, dx, dy) === true) return;
  }
}
const _near = [];
function nearestEnemies(x, y, maxD, n) {
  _near.length = 0;
  const dists = [];
  const m2 = maxD * maxD;
  for (const e of G.enemies) {
    if (e.dead || e.under) continue;
    const dx = e.x - x, dy = e.y - y, d2 = dx * dx + dy * dy - e.r * e.r;
    if (d2 > m2) continue;
    if (_near.length < n) { _near.push(e); dists.push(d2); }
    else {
      let wi = 0;
      for (let k = 1; k < dists.length; k++) if (dists[k] > dists[wi]) wi = k;
      if (d2 < dists[wi]) { _near[wi] = e; dists[wi] = d2; }
    }
  }
  const idx = _near.map((e, i) => i).sort((a, b) => dists[a] - dists[b]);
  return idx.map((i) => _near[i]);
}
function inView(x, y, pad) {
  return Math.abs(x - G.cam.x) < G.vw / 2 + (pad || 0) && Math.abs(y - G.cam.y) < G.vh / 2 + (pad || 0);
}

// ---- difficulty ----
function gloomMods(g) {
  return { hp: 1 + 0.18 * g, spd: 1 + 0.04 * g, dmg: 1 + 0.1 * g, rate: 1 + 0.06 * g, petals: 1 + 0.3 * g };
}
const nightOver = (t) => (G.won && G.wonT ? Math.max(0, t - G.wonT) : Math.max(0, t - DAWN - 60) * 0.45);
function hpScale(t) {
  const m = nightMin(Math.min(t, DAWN));
  let s = (1 + 0.16 * m + 0.068 * m * m) * ez().hp;
  s *= Math.pow(1.28, nightOver(t) / 60);
  return s;
}
function dmgScale(t) {
  const m = nightMin(Math.min(t, DAWN));
  let s = (1 + 0.12 * m) * 1.15 * G.mod.dmg * ez().dmg;
  s *= Math.pow(1.12, nightOver(t) / 60);
  return s;
}
function rateAt(t) {
  if (t >= DAWN) return WAVES[10].rate * (1 + 0.25 * nightOver(t) / 60) * G.mod.rate * ez().rate;
  const m = nightMin(t), i = Math.min(Math.floor(m), 9), j = Math.min(i + 1, 9);
  return lerp(WAVES[i].rate, WAVES[j].rate, Math.min(1, m - i)) * G.mod.rate * SPAWN_MUL * ez().rate;
}
function waveWeights(t) {
  if (t >= DAWN) return WAVES[6 + Math.floor(rnd() * 5)].w;
  return WAVES[Math.min(Math.floor(nightMin(t)), 9)].w;
}
// levels cost 20% less than on the old 10-minute night, so you meet the dawn about as strong as before
const xpNeed = (lv) => Math.max(3, Math.round((3 + (lv - 1) * 4.5 + (lv - 1) * (lv - 1) * 0.38) * NIGHT_K));

// ---- stats ----
function computeStats() {
  const ch = CHAR_BY[G.char], EP = evoPerks(ch.id), m = famMods(), U = Save.d.up;   // innate abilities you picked (04q_familiars.js)
  const u = (k) => (U[k] || 0) * STAT_K;   // Den upgrades are bought with scarce stat points now, so each level counts double
  const S = {
    maxHp: 100 + (m.hp || 0), armor: (m.armor || 0) + u('armor'), regen: (m.regen || 0) + 0.25 * u('regen'),
    speed: 1 + (m.speed || 0) + 0.05 * u('speed'), might: 1 + (m.might || 0) + 0.06 * u('might'),
    cdMul: (1 - (m.cd || 0)) * (1 - 0.03 * u('cd')), area: 1 + (m.area || 0) + 0.05 * u('area'),
    dur: 1 + (m.dur || 0) + 0.1 * u('dur'), projSpd: 1, amount: 0, luck: (m.luck || 0) + 0.1 * u('luck'),
    magnet: 1 + (m.magnet || 0) + 0.2 * u('magnet'), growth: 1 + 0.04 * u('growth'), greed: 1 + 0.1 * u('greed'),
    trail: 1 + (m.trail || 0) + 0.1 * u('wick'), chargeT: 2.6, bloomBig: 1,
    grow: (1 + 0.1 * u('thumb')) * (hasBlessing('quickroots') ? 1.15 : 1), grovePow: (hasBlessing('wildpow') ? 1.12 : 1) * (1 + 0.02 * Math.min(10, Math.max(0, sanct().level - 8))), warden: 0,
    thorns: 0, healMul: 1, critAdd: 0, critMul: 0, elfDmg: 0, elfMore: hasUnique('u_elflord') ? 2 : 0,
  };
  for (const p of G.inv.p) { const d = PASSIVES[p.id]; d.ap(S, Math.min(p.lv, d.max)); }
  // Overgrowth: charms past max add their own small gains (see 02f_over.js)
  S.overArea = 1; S.overHp = 1;
  for (const p of G.inv.p) { const k = p.lv - PASSIVES[p.id].max; if (k > 0) overP(p.id)[1](S, k); }
  S.area *= Math.min(1.6, S.overArea);
  if (G.homeBuff) applyHomeBuff(S, G.homeBuff);
  if (G.swarmBuff) applyHomeBuff(S, G.swarmBuff);
  if (G.mealBuff) applyHomeBuff(S, G.mealBuff);   // tonight's meal (04w_loop.js)
  S.might += EP.might; S.armor += EP.armor;
  S.maxHp = Math.round(S.maxHp * (1 + 0.12 * u('hp')) * (G.wcHp || 1) * (1 + EP.hp) * Math.min(3, S.overHp));
  S.cdMul = Math.max(0.35, S.cdMul);
  S.crit = 0.05 + S.luck * 0.15 + S.critAdd;
  S.magnetR = 76 * S.magnet;
  const old = G.stats;
  G.stats = S;
  if (G.player && old && S.maxHp > old.maxHp) G.player.hp += S.maxHp - old.maxHp;
  if (G.player) G.player.hp = Math.min(G.player.hp, S.maxHp);
}
const hasPassive = (id) => G.inv.p.some((p) => p.id === id);
const ownsWeapon = (id) => G.inv.w.some((w) => w.id === id);

// ---- run lifecycle ----
function clearWorld() {
  G.hitStop = 0; G.lastStop = -9;
  if (G.arena) arenaEnd();   // leaving the Spell Arena puts back the little it could have touched
  G.tg = null;
  G.enemies.length = 0; G.bosses.length = 0; G.projs.length = 0; G.eprojs.length = 0; G.gems.length = 0;
  G.picks.length = 0; G.parts.length = 0; G.texts.length = 0; G.fx.length = 0; G.zones.length = 0; G.msgs.length = 0; G.webs.length = 0; G.owls.length = 0; G.sentries.length = 0; G.bpools.length = 0; G.eclipseT = 0;
  G.trail.length = 0; G.charge = 1;
  G.groves.length = 0; G.groveById.clear(); NMAP.clear(); G.wild.length = 0; G.pg = null; G.kin = 1; G.houndT = 25;
  G.essB = null; G.homeKin = 1; G.hush = false; G.hub = null; G.area = null; G.pct = 0; G.m2 = 0; G.homeBuff = null; G.mealBuff = null; resetTotems();
  G.elves.length = 0; G.stones.length = 0; G.embers.length = 0; G.special = []; G.wc = null; G.storm = 0; G.stormT = undefined; G.rainT = undefined; G.rainFx = 0;
  wcReset();
  GRID.clear();
}
function startRun(charId) {
  if (!CHAR_BY[charId] || !Save.d.chars.includes(charId)) charId = 'kit';
  clearWorld();
  G.char = charId;
  Save.d.sel = charId;
  G.loopMode = Save.d.loopMode === 'snare' ? 'snare' : 'bloom';
  const ch = CHAR_BY[charId];
  G.player = { x: 0, y: 0, vx: 0, vy: 0, r: 12, hp: 100, face: 1, dx: 1, dy: 0, hurt: 0, inv: 0, xp: 0, level: 1, need: xpNeed(1), revives: 0, moving: false, walk: 0 };
  G.inv = { w: [], p: [] };
  G.awk = null; G.awkQ = []; G.awkN = {}; G.forestPow = 1; G.homeDmg = 1; G.homeRegen = 0;
  G.stats = null;
  addWeapon(ch.weapon);
  // an evolved critter starts with its signature weapon a level up
  if (evoPerks(charId).lv2 && G.inv.w[0]) G.inv.w[0].lv = Math.min(WEAPONS[G.inv.w[0].id].max, 2);
  G.land = pickLand(); Save.d.land = G.land;
  setArea(G.land);
  G.homeBuff = homeBuffs(); G.mealBuff = mealBuff();
  const ld = LANDS[G.land];
  G.mod = gloomMods(Save.d.gloom);
  G.mod = Object.assign({}, G.mod, { hp: G.mod.hp * ld.hp, dmg: G.mod.dmg * ld.dmg, petals: G.mod.petals * ld.petals, spd: G.mod.spd * (ld.eSpd || 1) });
  G.uniq = {}; G.wcHp = 1; G.wcDmg = 1; G.swarmBuff = null; startSwarm(); G.xpBonus = 1 + (G.homeBuff.xp || 0) + ((G.swarmBuff && G.swarmBuff.xp) || 0) + ((G.mealBuff && G.mealBuff.xp) || 0) + evoPerks(charId).xp; G.stoneI = 0; G.pressure = 0;
  computeStats();
  G.player.hp = G.stats.maxHp;
  G.player.revives = (Save.d.up.revive || 0) + evoPerks(charId).revive;
  G.rerolls = Save.d.up.reroll || 0;
  G.banishes = Save.d.up.banish || 0;
  G.banished = new Set();
  G.run = { kills: 0, coins: 0, chests: 0, evolves: 0, maxed: 0, bestCombo: 0, hollow: 0, mother: 0, motherC: 0, dmgTaken: 0, quests: [], banked: 0, gloom: Save.d.gloom, final: false, petals: 0, blooms: 0, bestBloom: 0, perfects: 0, groves: 0, trees: 0, bestStage: 0, wildwoods: 0, rescued: 0, lost: 0, stags: 0, met: 0, found: [], houndTip: 0, bestLv: 1, elves: 0, elfKills: 0, cards: 0, cardsWon: 0, uniques: 0, land: G.land, pct: 0, marks: 0 };
  G.run.fr = planFriend();
  G.run.hsPlan = planRareSeed();
  G.t = 0; G.spawnAcc = 0; G.gemStash = 0; G.tides = 0; G.combo = 0; G.comboT = 0; G.gemStreak = 0; G.pendingLv = 0; G.lvlDelay = 0;
  G.endless = false; G.won = false; G.wonT = 0; G.slowT = 0; G.dawn = 0; G.flash = 0; G.victoryT = 0;
  // a new night starts at Glade size, on its own clock, with no old worlds inside it
  G.roundT0 = 0; G.scale = 0; setEase();   /* how hard this night comes (04u_pace.js) */ G.heart = null; G.growFx = null; G.lvFx = 0; G.lvHeld = null; G.grabFlash = 0; if (G.nzoom && G.nzoom !== 1) setNightZoom(1);
  G.events = buildEvents(0); G.evI = 0;
  G.cam.x = 0; G.cam.y = 0; G.cam.shake = 0;
  for (let i = 0; i < 6; i++) { const a = rnd() * TAU; spawnEnemy('blob', Math.cos(a) * 330, Math.sin(a) * 330); }
  G.state = 'play';
  G.quiet = true; applyHomeBlessings(); G.quiet = false;
  G.run.escorts = escortElves();
  G.run.elves = G.elves.length;
  Music.intensity = 0;
  Save.write();
}
function buildEvents(from) {
  const ev = [];
  if (from === 0) {
    // times are on the old 10-minute clock; NT() puts them on the 6-minute night
    for (let t = 50; t < 600; t += 60) ev.push({ t: NT(t), k: 'elite' });
    for (const t of [70, 125, 185, 245, 340, 400, 470, 530, 580]) ev.push({ t: NT(t), k: 'tide' });
    ev.push({ t: NT(150), k: 'swarm', type: 'bramble', n: 28 });
    ev.push({ t: NT(210), k: 'ring', type: 'blob', n: 26 });
    ev.push({ t: NT(390), k: 'swarm', type: 'moth', n: 40 });
    ev.push({ t: NT(450), k: 'ring', type: 'shroom', n: 22 });
    ev.push({ t: NT(510), k: 'swarm', type: 'bramble', n: 50 });
    ev.push({ t: NT(560), k: 'ring', type: 'stump', n: 14 });
    bossEvents(ev);   // two mini bosses and this round's dawn boss (04m_bosses.js)
  } else {
    // endless: a 5 minute cycle that repeats
    for (let t = from + 40; t < from + 300; t += 45) ev.push({ t, k: 'elite' }, { t: t + 2, k: 'elite' });
    ev.push({ t: from + 60, k: 'swarm', type: 'bramble', n: 60 });
    for (let t = from + 25; t < from + 300; t += 50) ev.push({ t, k: 'tide' });
    ev.push({ t: from + 120, k: 'ring', type: 'shroom', n: 28 });
    ev.push({ t: from + 180, k: 'swarm', type: 'moth', n: 60 });
    ev.push({ t: from + 240, k: 'ring', type: 'stump', n: 18 });
    bossEvents(ev, from);
    ev.push({ t: from + 301, k: 'cycle' });
  }
  return ev.sort((a, b) => a.t - b.t);
}
function runEvent(ev) {
  const p = G.player;
  switch (ev.k) {
    case 'elite': {
      const type = wpick(Object.entries(waveWeights(rt())));
      const pos = spawnPos();
      spawnEnemy(type, pos.x, pos.y, { elite: true });
      break;
    }
    case 'swarm': {
      const pos = spawnPos();
      for (let i = 0, n = evN(ev.n); i < n; i++) spawnEnemy(ev.type, pos.x + rr(-60, 60), pos.y + rr(-60, 60), { spdMul: 1.15 });
      addMsg('A swarm approaches!', 2.2);
      break;
    }
    case 'ring': {
      const R = Math.max(G.vw, G.vh) * 0.55 + 30;
      for (let i = 0, n = evN(ev.n); i < n; i++) { const a = (i / n) * TAU; spawnEnemy(ev.type, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, { spdMul: 0.85 }); }
      addMsg('Surrounded! Break through!', 2.4);
      break;
    }
    case 'tide': {
      const pos = spawnPos(), m = nightMin(Math.min(rt(), DAWN)), n = evN(Math.min(40, Math.round(14 + 2.2 * m + (G.endless ? 8 : 0))));
      const types = rt() < NT(150) ? ['blob'] : rt() < NT(300) ? ['blob', 'moth', 'bramble'] : ['blob', 'moth', 'bramble', 'blob'];
      for (let i = 0; i < n; i++) { const a = i * 2.4, r = 8 * Math.sqrt(i); spawnEnemy(types[i % types.length], pos.x + Math.cos(a) * r * 1.6, pos.y + Math.sin(a) * r * 1.6, { spdMul: 1.15 }); }
      G.tides = (G.tides || 0) + 1;
      addMsg(G.tides <= 2 && Save.d.stats.runs < 4 ? 'A gloom tide rushes in! Run a loop around it!' : 'A gloom tide rushes in!', 2.6, G.tides <= 2);
      break;
    }
    case 'warn': addMsg(ev.text, 3.6, true); Snd.play('warn'); break;
    case 'boss': {
      const pos = spawnPos();
      const d = ENEMIES[ev.type];
      const kth = d.dawn && G.endless ? G.run.mother : 0;
      if (ev.hpK > 1 && !(G.scale > 0) && !G.noEase) ev.hpK = 1 + (ev.hpK - 1) * 0.4;   // the first round's second mini boss is 120% of the first's health, not 150%
      const hp = d.hp * (ev.hpK || 1) * G.mod.hp * ez().boss * Math.pow(1.9, kth) * (rt() > DAWN + 10 ? hpScale(rt()) / hpScale(DAWN) : 1);
      const b = spawnEnemy(ev.type, pos.x, pos.y, { hp });
      b.dmg = d.dmg * G.mod.dmg * ez().dmg * Math.pow(1.25, kth) * (ev.hpK ? Math.min(1.15, 0.6 + 0.4 * ev.hpK) : 1);   // the 2:00 mini boss hits softer, the 4:00 one harder
      Music.intensity = 1;
      shake(8);
      addMsg(d.name + (kth ? ' returns' : ''), 2.6, true);
      if (!bossIntro(ev.type) && !kth && !G.run.bossTip) addMsg(BOSS_INFO[ev.type].tip, 4);
      G.run.bossTip = 1;
      break;
    }
    case 'cycle': G.events.push(...buildEvents(Math.floor(G.t))); G.events.sort((a, b) => a.t - b.t); break;
  }
}
const _sp = { x: 0, y: 0 };
function spawnPos() {
  const p = G.player, hw = G.vw / 2 + 50, hh = G.vh / 2 + 50;
  let best = null, bestScore = -9;
  for (let k = 0; k < 2; k++) {
    let u = rnd() * 2 * (hw + hh), x, y;
    if (u < 2 * hw) { x = -hw + u; y = rnd() < 0.5 ? -hh : hh; } else { u -= 2 * hw; y = -hh + u; x = rnd() < 0.5 ? -hw : hw; }
    const score = (x * p.vx + y * p.vy) / (Math.hypot(x, y) * (Math.hypot(p.vx, p.vy) + 1)) + rnd() * 0.6;
    if (score > bestScore) { bestScore = score; best = [x, y]; }
  }
  _sp.x = G.cam.x + best[0]; _sp.y = G.cam.y + best[1];
  return _sp;
}
function spawnEnemy(type, x, y, o) {
  o = o || {};
  const d = ENEMIES[type], elite = !!o.elite;
  const giant = !o.hp && !d.boss && G.wcMod && G.wcMod.giant;
  const hp = (o.hp || d.hp * hpScale(rt()) * G.mod.hp * (elite ? 12 : 1) * (d.boss ? 1 + (G.pressure || 0) * 0.5 : 1 + (G.pressure || 0))) * (giant ? 2 : 1);
  const e = {
    id: G.nextId++, type, d, x, y, r: d.r * (elite ? 1.6 : 1) * (giant ? 1.35 : 1), hp, max: hp,
    spd: d.spd * G.mod.spd * (elite ? 0.92 : rr(0.9, 1.1)) * (o.spdMul || 1) * (giant ? 0.85 : 1) * (G.wcMod ? G.wcMod.spd : 1), dmg: d.dmg * dmgScale(rt()) * (G.wcDmg || 1),
    xp: (elite ? d.xp * 14 + 10 : d.xp) * (giant ? 3 : 1) * (G.scale && d.xp ? Math.pow(SCALE_XP, G.scale) : 1) * ezGain(), giant, mass: d.mass * (elite ? 4 : 1), kbx: 0, kby: 0, flash: 0, hitT: 0,
    slowT: 0, slow: 0, cds: null, elite, boss: !!d.boss, ph: rnd() * TAU, shootT: rr(1.5, 3.5), dead: false,
    face: 1, ai: null, mx: 0, my: 0, demo: !!o.demo,
  };
  if (e.boss) { e.ai = { t: 2.5, mode: 'walk', n: 0, ax: 0, ay: 0 }; G.bosses.push(e); }
  G.enemies.push(e);
  return e;
}

// ---- main update ----
function update(dt) {
  if (G.state === 'menu') { updateMenu(dt); return; }
  if (G.state === 'hub' || G.state === 'visit') { updateHub(dt); return; }
  if (G.state === 'spirit') { updateSpirit(dt); return; }
  if (G.state === 'dying') { updateParts(dt); return; }
  if (G.state === 'growing') { updateGrowing(dt); return; }
  if (G.state !== 'play') return;
  if (G.hitStop > 0) { G.hitStop -= dt; dt *= 0.06; }   // the held frame on a big impact
  if (G.arena) { updateArena(dt); return; }   // the Spell Arena has its own lean loop (04s_arena.js)
  if (G.tg) { updatePractice(dt); return; }   // so does Kyu's practice night (04y_practice.js)
  G.t += dt;
  if (G.victoryT > 0) {
    G.victoryT -= dt;
    if (G.victoryT <= 0) { showVictory(); return; }
  }
  updatePlayer(dt);
  updateArea(dt);
  updateTotems(dt);
  updateTrail(dt);
  if (!G.won || G.endless) director(dt);
  while (G.evI < G.events.length && G.events[G.evI].t <= G.t) runEvent(G.events[G.evI++]);
  updateEnemies(dt);
  buildGrid();
  updateGroves(dt);
  updateWild(dt);
  updateFriends(dt);
  updateRareSeed(dt);
  updateRealm(dt);
  updateGrav(dt);
  updateWebs(dt); updatePools(dt);
  updateGloomIntro();
  updateBogs(dt);
  tidyPowers();
  updateElves(dt);
  updateLand(dt);
  updateStones(dt);
  famUpdate(dt);
  updatePressure();
  updatePace(dt);
  if (G.state !== 'play') return;
  for (let i = 0; i < G.inv.w.length; i++) { const w = G.inv.w[i]; G.src = w.id; WFIRE[w.id](w, dt); }
  updateProjs(dt);
  updateEProjs(dt);
  updateZones(dt);
  updatePickups(dt);
  updateParts(dt);
  G.comboT -= dt;
  if (G.comboT <= 0) G.combo = 0;
  G.gemT -= dt;
  if (G.gemT <= 0) G.gemStreak = 0;
  if (G.state !== 'play') return;
  if (G.lvlDelay > 0) { G.lvlDelay -= dt; if (G.lvlDelay <= 0) openLevelUp(); }
  else if (!lvAuto()) {
    // upgrades wait for you: a level-up glows and chimes, and the upgrade button keeps count until you're ready
    if (G.pendingLv > (G.lvFx || 0)) {
      G.fx.push({ k: 'ring', x: G.player.x, y: G.player.y, r: 140, life: 0.5, max: 0.5, col: '#ffd66b' });
      burst(G.player.x, G.player.y, 18, '#ffd66b', 160, 0.6);
      Snd.play('levelup');
      if (!G.run.upTip && !G.testMode) { G.run.upTip = 1; addMsg(Input.touchUsed || coarsePointer() ? 'Level up! Tap the gold button when you want to choose your upgrades' : 'Level up! Press U (or the gold button) when you want to choose your upgrades', 3.4, true); }
    }
    G.lvFx = G.pendingLv;
  }
  else if (G.pendingLv > 0) {
    G.lvlDelay = G.bot ? 0.01 : 0.32;
    G.slowT = 0.32;
    G.fx.push({ k: 'ring', x: G.player.x, y: G.player.y, r: 140, life: 0.5, max: 0.5, col: '#ffd66b' });
    burst(G.player.x, G.player.y, 18, '#ffd66b', 160, 0.6);
    Snd.play('levelup');
  } else if (G.special && G.special.length && lvAuto()) openSpecial();
  if ((G.t * 2 | 0) !== ((G.t - dt) * 2 | 0)) checkQuests();
}
function director(dt) {
  G.spawnAcc += rateAt(rt()) * dt * (G.wcMod ? G.wcMod.spawn : 1);
  let guard = 0;
  while (G.spawnAcc >= 1 && guard++ < 20) {
    if (G.enemies.length >= ENEMY_CAP) { G.spawnAcc = 0; break; }
    const type = wpick(Object.entries(waveWeights(rt())));
    const heavy = ENEMIES[type].heavy, n = Math.min(Math.floor(G.spawnAcc), heavy ? ri(1, 3) : type === 'snip' || type === 'wisp' ? 1 : ri(3, 7));
    G.spawnAcc -= Math.max(1, n);
    const pos = spawnPos(), ang = rnd() * TAU;
    for (let k = 0; k < Math.max(1, n); k++) { const a = ang + k * 2.4, r = 9 * Math.sqrt(k); spawnEnemy(type, pos.x + Math.cos(a) * r * 2, pos.y + Math.sin(a) * r * 2, { pack: true }); }
  }
}
const MV = { x: 0, y: 0 };
function updatePlayer(dt) {
  const p = G.player, S = G.stats;
  const mv = G.bot ? botMove(dt) : Input.move();
  const sp = 135 * S.speed * (G.state === "hub" || G.state === "visit" || G.state === "spirit" ? 1.35 : 1) * landSpeed('player') * webSlow();
  const k = 1 - Math.exp(-16 * dt);
  p.vx += (mv.x * sp - p.vx) * k;
  p.vy += (mv.y * sp - p.vy) * k;
  p.x += p.vx * dt; p.y += p.vy * dt;
  const m2 = mv.x * mv.x + mv.y * mv.y;
  p.moving = m2 > 0.01;
  if (p.moving) {
    const l = Math.sqrt(m2);
    p.dx = mv.x / l; p.dy = mv.y / l;
    if (Math.abs(mv.x) > 0.12) p.face = mv.x > 0 ? 1 : -1;
    p.walk += dt * 13 * Math.min(1, l);
  }
  if (S.regen > 0 && p.hp < S.maxHp) p.hp = Math.min(S.maxHp, p.hp + S.regen * dt);
  if (p.hurt > 0) p.hurt -= dt;
  if (p.inv > 0) p.inv -= dt;
  const ck = 1 - Math.exp(-7 * dt);
  G.cam.x += (p.x + (G.arena ? G.arena.camX || 0 : 0) - G.cam.x) * ck; G.cam.y += (p.y + (G.arena ? G.arena.camY || 0 : 0) - G.cam.y) * ck;   // the arena's open sheet covers the bottom of the screen, so the view slides to keep you in sight
}
function updateEnemies(dt) {
  const p = G.player, despawn = Math.hypot(G.vw, G.vh) * 0.5 + 240;
  const es = G.enemies;
  for (let i = es.length - 1; i >= 0; i--) {
    const e = es[i];
    if (e.dead) {
      removeAt(es, i);
      if (e.boss) { const bi = G.bosses.indexOf(e); if (bi >= 0) G.bosses.splice(bi, 1); }
      continue;
    }
    let dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= d; dy /= d;
    const tg = G.totems.length ? totemTarget(e, d) : null;
    if (tg) { const tx = tg.x - e.x, ty = tg.y - 8 - e.y, tl = Math.hypot(tx, ty) || 1; if (tl > 22) { dx = tx / tl; dy = ty / tl; } else { dx = -ty / tl * 0.3; dy = tx / tl * 0.3; } }
    let sp = e.spd * (e.slowT > G.t ? 1 - e.slow : 1);
    if (!e.boss && G.groves.length) { const gv = groveAt(e.x, e.y); if (gv) sp *= e.d.hunter ? Math.min(1, gv.slowMul + 0.12) : gv.slowMul; }
    if (G.land === 'salt') { if ((e.id + gridTick) % 4 === 0) e.brine = !!poolAt(e.x, e.y); if (e.brine) sp *= 0.7; }
    if (e.rootT > G.t) {
      sp = 0; e.kbx *= 0.5; e.kby *= 0.5;
      if ((e.vineT || 0) <= G.t) { e.vineT = G.t + 0.5; G.src = 'vine'; dealDamage(e, e.max * (e.elite ? 0.012 : e.d.heavy ? 0.03 : 0.05), 0, 0, 0, true, true); if (e.dead) continue; }
    }
    let mx = dx * sp, my = dy * sp;
    if (e.d.hunter && !(e.rootT > G.t)) { const hm = hunterMove(e, dt, sp, despawn); if (e.dead) continue; if (hm) { mx = hm[0]; my = hm[1]; } }
    if (e.d.snip) {
      const tr = G.trail;
      if (tr.length > 8 && d > 50) {
        const tp = tr[Math.max(0, tr.length - 7 - (e.id % 9))];
        let ax = tp.x - e.x, ay = tp.y - e.y; const al = Math.hypot(ax, ay) || 1;
        mx = ax / al * sp; my = ay / al * sp;
      }
      for (let k = 0; k < tr.length - 3; k++) { const q = tr[k], cx2 = q.x - e.x, cy2 = q.y - e.y; if (cx2 * cx2 + cy2 * cy2 < 140) { cutTrail(k, e.x, e.y); e.dead = true; if (!G.testMode) puff(e); break; } }
    }
    if (e.boss) { bossAI(e, dt, dx, dy, d); mx = e.mx; my = e.my; }
    else if (e.d.ai) { const m = gloomAI(e, dt, dx, dy, d, sp); if (m) { mx = m[0]; my = m[1]; } }
    else if (e.d.wobble) { const w = Math.sin(G.t * 4 + e.ph) * 0.9; mx += -dy * sp * w; my += dx * sp * w; }
    else if (e.d.ranged) {
      if (d < 150) { mx = -dx * sp * 0.5 - dy * sp * 0.6; my = -dy * sp * 0.5 + dx * sp * 0.6; }
      else if (d < 230) { mx = -dy * sp * 0.75; my = dx * sp * 0.75; }
      e.shootT -= dt;
      if (e.shootT <= 0) {
        if (inView(e.x, e.y, -25)) { e.shootT = rr(3, 4.2); fireOrb(e.x, e.y, dx, dy, 105, e.dmg * 0.9); }
        else e.shootT = 0.7;
      }
    }
    if (e.gold) { const w = Math.sin(G.t * 3 + e.ph) * 0.6; mx = (-dx - dy * w) * e.spd; my = (-dy + dx * w) * e.spd; if (d > 330) { mx *= 0.35; my *= 0.35; } }
    if (e.charge) { mx = e.charge.vx; my = e.charge.vy; e.charge.t -= dt; if (e.charge.t <= 0) { e.dead = true; continue; } }
    e.x += (mx + e.kbx) * dt; e.y += (my + e.kby) * dt;
    const kd = Math.exp(-9 * dt);
    e.kbx *= kd; e.kby *= kd;
    if (Math.abs(mx) > 3) e.face = mx > 0 ? 1 : -1;
    if (e.flash > 0) e.flash -= dt;
    if (!e.boss && !e.under) {
      const cx = Math.floor(e.x / CELL), cy = Math.floor(e.y / CELL);
      for (let ax = cx - 1; ax <= cx + 1; ax++) for (let ay = cy - 1; ay <= cy + 1; ay++) {
        const a = GRID.get(gkey(ax, ay));
        if (!a) continue;
        for (let j = 0; j < a.length; j++) {
          const o = a[j];
          if (o === e || o.dead) continue;
          let ox = e.x - o.x, oy = e.y - o.y;
          const rs = (e.r + o.r) * 0.85, d2 = ox * ox + oy * oy;
          if (d2 >= rs * rs) continue;
          let dd = Math.sqrt(d2);
          if (dd < 0.01) { ox = rnd() - 0.5; oy = rnd() - 0.5; dd = Math.hypot(ox, oy); }
          const push = (rs - dd) * 0.5 * (o.mass / (e.mass + o.mass));
          e.x += (ox / dd) * push; e.y += (oy / dd) * push;
        }
      }
    }
    if (!e.under && d < (e.boss ? e.r * 0.8 : e.r) + p.r - 3 && e.hitT <= G.t) { e.hitT = G.t + 0.75; G.hsrc = e.boss ? e.type : e.elite ? 'elite' : e.type; hurtPlayer(e.dmg * (hasUnique('u_thorncrown') ? 0.8 : 1) * (e.d.touch || 1)); thornsBack(e); if (e.dead) continue; }
    if (!e.boss && !e.charge && d > despawn && !(e.d.hunter && (e.prey || e.carry) && d < despawn * 2.2) && !(e.tg && !e.tg.dead && Math.hypot(e.x - e.tg.x, e.y - e.tg.y) < 700)) { const pos = spawnPos(); e.x = pos.x; e.y = pos.y; e.kbx = 0; e.kby = 0; }
  }
}
function thornsBack(e) {
  const S = G.stats;
  let th = S.thorns * (0.6 + 0.4 * hpScale(rt()));
  if (hasUnique('u_thorncrown')) th += e.dmg * 4;
  if (th <= 0 || e.dead) return;
  G.src = 'thorns';
  dealDamage(e, th, e.x - G.player.x, e.y - G.player.y, 120, true);
}
function fireOrb(x, y, dx, dy, spd, dmg) {
  if (G.eprojs.length > 220) return;
  G.eprojs.push({ x, y, vx: dx * spd, vy: dy * spd, r: 6, dmg, life: 6 });
}
function bossAI(e, dt, dx, dy, d) {
  const A = e.ai, p = G.player;
  A.t -= dt;
  e.mx = 0; e.my = 0;
  if (BOSS_AI[e.type]) { BOSS_AI[e.type](e, A, dt, dx, dy, d); return; }
  if (e.type === 'hollow') {
    if (A.mode === 'rest') { if (A.t <= 0) { A.mode = 'walk'; A.t = 1.6; } }
    else if (A.mode === 'walk') {
      e.mx = dx * e.spd; e.my = dy * e.spd;
      if (A.t <= 0) {
        A.n++;
        if (A.n % 3 === 0) {
          A.mode = 'walk'; A.t = 3;
          for (let i = 0; i < 7; i++) { const a = i * TAU / 7; spawnEnemy('bramble', e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, { spdMul: 1.1 }); }
          addMsg('Saplings sprout!', 1.4);
        } else {
          A.mode = 'slam'; A.t = 1.0;
          G.fx.push({ k: 'tele', x: e.x, y: e.y, r: 125, life: 1.0, max: 1.0, follow: e });
        }
      }
    } else if (A.mode === 'slam' && A.t <= 0) {
      if (Math.hypot(p.x - e.x, p.y - e.y) < 125 + p.r * 0.5) { G.hsrc = 'slam'; hurtPlayer(e.dmg * 1.3); }
      G.fx.push({ k: 'boom', x: e.x, y: e.y, r: 125, life: 0.45, max: 0.45, col: '#c98a4a' });
      cutTrailNear(e.x, e.y, 125);
      burst(e.x, e.y, 30, '#a57a52', 260, 0.7);
      shake(10); Snd.play('boom');
      A.mode = 'rest'; A.t = 1.4;
    }
  } else {
    // the Gloom Mother
    if (A.mode === 'walk') {
      e.mx = dx * e.spd; e.my = dy * e.spd;
      if (A.t <= 0) {
        A.n++;
        const pat = A.n % 4;
        if (e.hp < e.max * 0.5 && !A.enraged) { A.enraged = true; e.spd *= 1.25; addMsg('The Gloom Mother is enraged!', 2, true); Snd.play('warn'); }
        if (pat === 1) { A.mode = 'ring'; A.t = 1.2; A.k = 0; }
        else if (pat === 2) { A.mode = 'dashWind'; A.t = 0.85; A.ax = dx; A.ay = dy; G.fx.push({ k: 'line', x: e.x, y: e.y, a: Math.atan2(dy, dx), len: 330, w: e.r * 1.3, life: 0.85, max: 0.85 }); }
        else if (pat === 3) { A.mode = 'walk'; A.t = 2.4; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; spawnEnemy(i % 3 ? 'blob' : 'snip', e.x + Math.cos(a) * 85, e.y + Math.sin(a) * 85); } addMsg('Her children answer the call!', 1.4); }
        else { A.mode = 'spiral'; A.t = 1.8; A.k = 0; A.sa = rnd() * TAU; }
      }
    } else if (A.mode === 'ring') {
      e.mx = dx * e.spd * 0.3; e.my = dy * e.spd * 0.3;
      const shots = [1.1, 0.6];
      if (A.k < shots.length && A.t <= shots[A.k]) {
        const n = e.hp < e.max * 0.5 ? 30 : 26, off = A.k * (Math.PI / n);
        for (let i = 0; i < n; i++) { const a = off + i * TAU / n; fireOrb(e.x, e.y, Math.cos(a), Math.sin(a), 112, e.dmg * 0.7); }
        A.k++; Snd.play('zap');
      }
      if (A.t <= 0) { A.mode = 'rest'; A.t = A.enraged ? 1.2 : 1.8; }
    } else if (A.mode === 'dashWind') {
      if (A.t <= 0) { A.mode = 'dash'; A.t = 0.6; shake(5); }
    } else if (A.mode === 'dash') {
      e.mx = A.ax * 520; e.my = A.ay * 520;
      cutTrailNear(e.x, e.y, e.r + 6);
      if (A.t <= 0) { A.mode = 'rest'; A.t = A.enraged ? 1.2 : 1.8; }
    } else if (A.mode === 'spiral') {
      e.mx = dx * e.spd * 0.25; e.my = dy * e.spd * 0.25;
      A.k += dt;
      while (A.k > 0.09) {
        A.k -= 0.09; A.sa += 0.42;
        for (let j = 0; j < 3; j++) { const a = A.sa + j * TAU / 3; fireOrb(e.x, e.y, Math.cos(a), Math.sin(a), 138, e.dmg * 0.6); }
      }
      if (A.t <= 0) { A.mode = 'rest'; A.t = A.enraged ? 1.2 : 1.8; }
    } else if (A.mode === 'rest') {
      if (A.t <= 0) { A.mode = 'walk'; A.t = 1.6; }
    }
  }
}

// ---- lantern loop: the light trail, loops and blooms ----
const TRAIL_STEP = 11, MIN_LOOP_AREA = 5200;
const trailLife = () => (G.state === 'hub' || G.state === 'visit') ? 7 : 4.0 * (G.stats ? G.stats.trail : 1) * (G.wcMod ? G.wcMod.trail : 1) * (G.trailBonus || 1) * (G.deep ? 0.6 : 1);
function updateTrail(dt) {
  const p = G.player, tr = G.trail, life = trailLife();
  G.charge = Math.min(1, G.charge + dt / (G.stats ? G.stats.chargeT : 2.6));
  let k = 0;
  while (k < tr.length && G.t - tr[k].t > life) k++;
  if (k) tr.splice(0, k);
  const last = tr[tr.length - 1];
  if (!last) { tr.push({ x: p.x, y: p.y, t: G.t }); return; }
  const dx = p.x - last.x, dy = p.y - last.y;
  if (dx * dx + dy * dy < TRAIL_STEP * TRAIL_STEP) return;
  const np = { x: p.x, y: p.y, t: G.t };
  for (let i = 0; i < tr.length - 3; i++) {
    const X = segX(tr[i], tr[i + 1], last, np);
    if (!X) continue;
    const poly = [X];
    for (let j = i + 1; j < tr.length; j++) poly.push(tr[j]);
    const A = polyArea(poly);
    if (A >= MIN_LOOP_AREA) { bloom(poly, A); tr.length = 0; tr.push(np); return; }
  }
  // lenient close: the lantern comes back near an older part of the trail
  for (let i = 0; i < tr.length - 10; i++) {
    const q = tr[i], ex = q.x - np.x, ey = q.y - np.y;
    if (ex * ex + ey * ey > 15 * 15) continue;
    const poly = [];
    for (let j = i; j < tr.length; j++) poly.push(tr[j]);
    poly.push(np);
    const A = polyArea(poly);
    if (A >= MIN_LOOP_AREA && poly.length >= 18) { bloom(poly, A); tr.length = 0; tr.push(np); return; }
    break;
  }
  tr.push(np);
}
function segX(a, b, c, d) {
  const r1x = b.x - a.x, r1y = b.y - a.y, r2x = d.x - c.x, r2y = d.y - c.y;
  const den = r1x * r2y - r1y * r2x;
  if (Math.abs(den) < 1e-9) return null;
  const qx = c.x - a.x, qy = c.y - a.y;
  const t = (qx * r2y - qy * r2x) / den, u = (qx * r1y - qy * r1x) / den;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { x: a.x + r1x * t, y: a.y + r1y * t };
}
function polyArea(poly) {
  let a = 0;
  for (let i = 0, n = poly.length; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; a += p.x * q.y - q.x * p.y; }
  return Math.abs(a) / 2;
}
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}
function edgeDist(x, y, poly) {
  let best = Infinity;
  for (let i = 0, n = poly.length; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], vx = b.x - a.x, vy = b.y - a.y, l2 = vx * vx + vy * vy;
    const t = l2 ? clamp(((x - a.x) * vx + (y - a.y) * vy) / l2, 0, 1) : 0;
    const dx = a.x + vx * t - x, dy = a.y + vy * t - y, d2 = dx * dx + dy * dy;
    if (d2 < best) best = d2;
  }
  return Math.sqrt(best);
}
function cutTrail(k, x, y) {
  if (k < 0 || !G.trail.length) return;
  G.trail.splice(0, k + 1);
  if (!G.testMode) {
    for (let i = 0; i < 8 && G.parts.length < 600; i++) { const a = rnd() * TAU, s = 60 + rnd() * 80; G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.35, max: 0.35, sz: 2.5, col: '#ffd66b', glow: true, drag: 4 }); }
    if (G.state === 'play') addText(x, y - 10, 'snip!', '#ff8fa3', 11, false);
  }
  Snd.play('snip');
}
function cutTrailNear(x, y, r) {
  const tr = G.trail, r2 = r * r;
  for (let k = tr.length - 1; k >= 0; k--) { const dx = tr[k].x - x, dy = tr[k].y - y; if (dx * dx + dy * dy < r2) { cutTrail(k, tr[k].x, tr[k].y); return; } }
}
function bloom(poly, A) {
  if (G.state === 'hub' || G.state === 'visit') { hubLoop(poly, A); return; }
  const S = G.stats, power = 0.35 + 0.65 * G.charge, menu = G.state === 'menu';
  G.charge = 0;
  let per = 0, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, cx = 0, cy = 0;
  for (let i = 0, n = poly.length; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    per += Math.hypot(b.x - a.x, b.y - a.y);
    if (a.x < minX) minX = a.x; if (a.x > maxX) maxX = a.x; if (a.y < minY) minY = a.y; if (a.y > maxY) maxY = a.y;
    cx += a.x; cy += a.y;
  }
  cx /= poly.length; cy /= poly.length;
  const round = (4 * Math.PI * A) / (per * per);
  const perfect = round >= 0.8 && A > 5200;
  const mult = power * (perfect ? 1.5 : 1);
  let caught = 0;
  const loopR = Math.sqrt(A / Math.PI), acc = [], snare = G.loopMode === 'snare';
  const holdT = (1.4 + 2.2 * power) * (perfect ? 1.3 : 1);
  G.bloomAcc = snare ? null : acc;
  const EDGE = 20;
  for (const e of G.enemies) {
    if (e.dead || e.under || e.x < minX - e.r - EDGE || e.x > maxX + e.r + EDGE || e.y < minY - e.r - EDGE || e.y > maxY + e.r + EDGE) continue;
    if (!inPoly(e.x, e.y, poly)) {
      if (!e.boss) { if (edgeDist(e.x, e.y, poly) > EDGE + e.r) continue; }
      else {
      let hits = 0;
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; if (inPoly(e.x + Math.cos(a) * e.r * 0.75, e.y + Math.sin(a) * e.r * 0.75, poly)) hits++; }
      if (hits < 2) continue;
      }
    }
    caught++;
    const ess = ENEMY_ESS[e.type];
    if (snare) {
      e.flash = 0.12; e.flashCd = G.t + 0.2;
      if (e.boss) { e.exposedT = G.t + 7; if (!G.testMode) addMsg('Gloom armor shattered!', 1.6); continue; }
      e.rootT = G.t + holdT * (e.elite ? 0.55 : e.d.heavy ? 0.85 : 1); e.kbx = e.kby = 0;
      if (e.carry) rescueAnimal(e);
      continue;
    }
    let dmg;
    if (e.boss) { dmg = e.max * 0.045 * mult * S.bloomBig; e.exposedT = G.t + 7; if (!G.testMode) addMsg('Gloom armor shattered!', 1.6); }
    else if (e.elite) dmg = e.max * 0.24 * mult * S.bloomBig;
    else if (e.d.heavy) dmg = e.max * 0.55 * mult * Math.min(2, S.bloomBig) + 4;
    else dmg = e.max * 1.05 * mult + 4;
    e.flash = 0.12; e.flashCd = G.t + 0.2;
    e.hp -= dmg;
    if (e.hp <= 0) killEnemy(e, true);
    else { const w = e.boss ? 6 : (KILL_W[e.type] || 1) * (e.elite ? 2 : 1) * 0.5; acc.push({ e: ess, w, x: e.x, y: e.y, heart: 0 }); }
    if (e.hp > 0 && !e.boss) { const l = Math.hypot(e.x - cx, e.y - cy) || 1; e.kbx += (e.x - cx) / l * 120 / e.mass; e.kby += (e.y - cy) / l * 120 / e.mass; }
  }
  if (G.testMode && G.bloomLog) { let near = 0; for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - cx, e.y - cy) < loopR + 40) near++; G.bloomLog.push({ A: Math.round(A), R: Math.round(loopR), caught, near, pts: poly.length, pd: Math.round(Math.hypot(G.player.x - cx, G.player.y - cy)) }); }
  for (const g of G.gems) if (!g.mag && g.x > minX && g.x < maxX && g.y > minY && g.y < maxY && inPoly(g.x, g.y, poly)) { g.mag = true; g.sp = 200; }
  G.bloomAcc = null;
  const gp = simplifyPoly(poly, 40);
  const nG = G.nextGrove;
  const lit = !totemsOn() || !!pocketAt(cx, cy, 0);
  const grove = lit ? plantLoop(poly, A, perfect, acc) : null;
  if (!lit && !menu) { G.run.darkLoops = (G.run.darkLoops || 0) + 1; if (!G.testMode && G.t - (G.darkMsgT || -9) > 6) { G.darkMsgT = G.t; addMsg('Too deep in the gloom to plant. Place a totem here first', 2.4); } }
  if (!menu && totemsOn()) for (const t of G.totems) if (!t.dead && inPoly(t.x, t.y - 10, poly) && t.hp < t.max) { t.hp = Math.min(t.max, t.hp + t.max * 0.35); if (!G.testMode) { burst(t.x, t.y - 30, 20, '#9ff0a8', 120, 0.7); addText(t.x, t.y - 64, 'Totem mended', '#9ff0a8', 13, false); } }
  if (!menu && grove && grove.id >= nG && hasUnique('u_everbloom') && grove.stage < 3) feed(grove, pickTop(grove), STAGE_AT[grove.stage + 1] - grove.life + 0.5, grove.cx, grove.cy, 0, true);
  if (!menu && G.state === 'play' && G.webs.length) websInLoop(poly);
  if (!menu && G.state === 'play' && G.bpools.length) poolsInLoop(poly);
  if (!menu && G.state === 'play' && G.stones.length) stonesInLoop(poly);
  if (!menu && G.state === 'play') famLoop(poly);
  if (!menu && G.run) {
    const r = G.run;
    r.blooms++;
    if (caught > r.bestBloom) r.bestBloom = caught;
    if (perfect) r.perfects++;
    const coins = Math.floor(caught / 8) + (perfect && caught >= 3 ? 2 : 0);
    for (let i = 0; i < coins; i++) spawnPick('coin', cx + rr(-25, 25), cy + rr(-25, 25));
  }
  if (!G.testMode) {
    G.fx.push({ k: 'bloom', poly: gp, x: cx, y: cy, life: 0.7, max: 0.7, perfect });
    if (!menu && caught >= 2) addText(grove ? grove.cx : cx, grove ? grove.cy : cy, (perfect ? (snare ? 'Perfect snare ×' : 'Perfect bloom ×') : snare ? 'Snared ×' : 'Bloom ×') + caught, perfect ? '#ffe28a' : '#ffd0e6', caught >= 20 ? 22 : caught >= 8 ? 18 : 14, true);
    else if (!menu && perfect) addText(cx, cy, 'Perfect!', '#ffe28a', 15, true);
    if (caught >= 12) shake(Math.min(10, 3 + caught / 8));
  }
  Snd.play(perfect ? 'perfect' : 'bloom', Math.min(10, caught));
}

// ---- damage ----
function canHit(e, key, cd) {
  if (!e.cds) e.cds = {};
  if ((e.cds[key] || 0) > G.t) return false;
  e.cds[key] = G.t + cd;
  return true;
}
function dealDamage(e, base, kx, ky, kb, raw, quiet) {
  if (e.dead || e.under) return false;
  const S = G.stats;
  let dmg = base * (raw ? 1 : S.might * WEAPON_POWER) * G.kin * (0.9 + rnd() * 0.2) * (G.wcMod ? G.wcMod.might : 1);
  if (e.d.hunter && S.warden) dmg *= 1 + 0.6 * S.warden;
  if (e.rootT > G.t) dmg *= 2;
  // your own weapons hit harder for the forest you have grown, and harder again while you stand in a grove; awakened weapons add their gift
  const aw = !raw && G.awk ? G.awk[G.src] : null;
  if (!raw) { dmg *= (G.forestPow || 1) * (G.homeDmg || 1); if (aw) { dmg = awakenHit(e, dmg, aw); if (aw === 'titan') kb *= 1.5; } }
  const armored = e.boss && !(e.exposedT > G.t);
  if (armored) dmg *= e.d.dawn ? 0.4 : 0.5;
  const crit = !raw && rnd() < S.crit;
  if (crit) dmg *= 2 + (S.critMul || 0);
  e.hp -= dmg;
  if (!(e.flashCd > G.t)) { e.flash = 0.08; e.flashCd = G.t + 0.16; }
  if (G.testMode) { const by = G.run.dmgBy || (G.run.dmgBy = {}); by[G.src] = (by[G.src] || 0) + dmg; }
  if (kb && !e.boss && (kx || ky)) {
    const l = Math.hypot(kx, ky) || 1, f = kb / Math.max(0.5, e.mass);
    e.kbx += (kx / l) * f; e.kby += (ky / l) * f;
  }
  if (!quiet && !G.testMode) dmgText(e, dmg, armored, crit, raw);
  Snd.play('hit');
  if (e.hp <= 0) { G.awkKill = aw; killEnemy(e); G.awkKill = null; if (aw) awakenKill(e, aw); return true; }
  return false;
}
function hurtPlayer(amount) {
  const p = G.player;
  if (G.arena || G.tg) return;   // nothing hurts you in the Spell Arena, or in Kyu's practice night
  if (G.state !== 'play' || p.inv > 0 || G.victoryT > 0) return;
  const sh = G.pg ? G.pg.shelter : 0;
  const d = Math.max(1, Math.round(amount * (1 - sh) * (G.wcMod ? G.wcMod.hurt : 1) * (G.deep ? 1.25 : 1) - G.stats.armor));
  p.hp -= d; p.hurt = 0.3; p.inv = 0.12;
  if (G.combo >= 25 && !G.testMode) addText(p.x, p.y - 40, 'Combo lost', '#ff9aa8', 12, false);
  G.combo = 0;
  G.run.dmgTaken += d;
  if (G.testMode) { const f = G.run.dmgFrom || (G.run.dmgFrom = {}); f[G.hsrc || '?'] = (f[G.hsrc || '?'] || 0) + d; G.hsrc = null; }
  shake(4);
  Snd.play('hurt');
  if (!G.testMode) addText(p.x, p.y - 22, '-' + d, '#ff5f6d', 13, false);
  if (p.hp <= 0) {
    if (p.revives > 0) {
      p.revives--; p.hp = G.stats.maxHp * 0.5; p.inv = 2.5;
      eachNear(p.x, p.y, 200, (e, dx, dy) => { dealDamage(e, 50, dx, dy, 420); });
      G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 220, life: 0.7, max: 0.7, col: '#fff3c0' });
      addMsg('Second Wind!', 2, true);
      Snd.play('evolve');
    } else {
      p.hp = 0;
      G.state = 'dying'; G.dieT = 1.5; G.slowT = 0;
      burst(p.x, p.y, 40, '#ffb84d', 200, 1);
      Snd.play('death');
      Music.intensity = 0;
      if (G.testMode) endRun(false);
    }
  }
}
function healPlayer(n, quiet) {
  const p = G.player;
  const before = p.hp;
  p.hp = Math.min(G.stats.maxHp, p.hp + n * (G.stats.healMul || 1));
  if (!quiet && !G.testMode) { addText(p.x, p.y - 24, '+' + Math.round(p.hp - before), '#7ee0a1', 13, false); Snd.play('heal'); }
}
function killEnemy(e, bloomed) {
  e.dead = true;
  if (e.burnT > G.t) awakenDeath(e);
  if (e.d.split) gloomOnDeath(e);
  const ess = ENEMY_ESS[e.type], kw = e.boss ? (e.d.dawn ? 100 : 60) : (KILL_W[e.type] || 1) * (e.elite ? 3 : 1) + (e.elite ? 6 : 0), heart = (e.boss ? 3 : e.elite ? 1 : 0) * (hasBlessing('stagcall') ? 2 : 1);
  if (G.bloomAcc) G.bloomAcc.push({ e: ess, w: kw, x: e.x, y: e.y, heart });
  else if (G.groves.length) {
    let g = groveAt(e.x, e.y), m = 1;
    if (!g && G.loopMode !== 'snare') { g = groveNear(e.x, e.y); m = 0.6; }
    if (!g && hasUnique('u_gloomeater')) { let bd = Infinity; for (const o of G.groves) { const d = (o.cx - e.x) ** 2 + (o.cy - e.y) ** 2; if (d < bd) { bd = d; g = o; } } m = 0.5; }
    if (g) feed(g, ess, (e.demo ? kw * 5 : kw) * m * (G.wcMod ? G.wcMod.feed : 1) * (e.giant ? 2 : 1) * (G.awkKill === 'bloom' ? 2 : 1) * ezGain() * (G.tg ? TG_FEED : 1), e.x, e.y, heart, false);
  }
  if (e.ancientFor && G.wc && G.wc.s.e === e) { const ag = groveAt(e.x, e.y); G.wc.s.inside = !!(ag && ag.id === e.ancientFor); }
  if (e.carry) rescueAnimal(e);
  if (e.demo) { if (bloomed && !G.testMode) petals(e.x, e.y, 6); else if (G.arena && !G.testMode) puff(e); return; }   // practice gloom in the Spell Arena dies the way real gloom does
  const r = G.run;
  r.kills++;
  if (G.src === 'elf') r.elfKills++;
  if (e.gold) { r.coins += 10; if (!G.testMode) { burst(e.x, e.y, 16, '#ffd84a', 160, 0.6); addText(e.x, e.y - 16, '+10', '#ffd84a', 14, true); } }
  if (G.wcMod && G.wcMod.petal && rnd() < G.wcMod.petal) spawnPick('coin', e.x, e.y);
  if (G.wcMod && G.wcMod.split && !e.boss && !e.elite && !e.twin && !e.gold && G.enemies.length < ENEMY_CAP - 2) for (let k = 0; k < 2; k++) { const t = spawnEnemy(e.type, e.x + rr(-10, 10), e.y + rr(-10, 10), { hp: e.max * 0.3 }); t.twin = true; t.r = e.r * 0.75; t.xp = Math.max(1, Math.round(e.xp * 0.4)); }
  G.combo++; G.comboT = 2.4;
  if (G.combo > r.bestCombo) r.bestCombo = G.combo;
  if (G.combo % 100 === 0) {
    const n = Math.min(12, 2 + G.combo / 100 * 2) | 0;
    for (let i = 0; i < n; i++) spawnPick('coin', G.player.x + rr(-40, 40), G.player.y + rr(-40, 40));
    addMsg(G.combo + ' combo!', 1.3);
    Snd.play('combo', G.combo / 100);
  }
  if (e.boss) { bossDefeated(e); return; }
  dropGem(e.x, e.y, bloomed ? Math.ceil(e.xp * 1.5) : e.xp);
  const L = G.stats.luck;
  if (e.elite) {
    spawnPick('chest', e.x, e.y, !!e.bigChest);
    for (let i = 0; i < 6; i++) spawnPick('coin', e.x + rr(-16, 16), e.y + rr(-16, 16));
    burst(e.x, e.y, 24, '#ffd66b', 220, 0.8);
  } else {
    const hpFrac = G.player.hp / G.stats.maxHp;
    const u = rnd(), c1 = 0.032 * (1 + L), c2 = c1 + 0.002 + 0.012 * (1 - hpFrac), c3 = c2 + 0.0009, c4 = c3 + 0.0005;
    if (u < c1) spawnPick('coin', e.x, e.y);
    else if (u < c2) spawnPick('berry', e.x, e.y);
    else if (u < c3) spawnPick('bell', e.x, e.y);
    else if (u < c4) spawnPick('lantern', e.x, e.y);
  }
  if (!G.testMode) { if (bloomed) petals(e.x, e.y, e.elite ? 14 : 5); else puff(e); }
  if (!bloomed) Snd.play('pop');
}
function bossDefeated(e) {
  const r = G.run;
  burst(e.x, e.y, 70, ENEMIES[e.type].eye, 320, 1.2);
  burst(e.x, e.y, 40, '#ffffff', 200, 0.9);
  G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 260, life: 0.8, max: 0.8, col: '#fff3c0' });
  shake(14);
  G.slowT = 0.8;
  Snd.play('evolve');
  spawnPick('chest', e.x, e.y, true);
  for (let i = 0; i < 18; i++) spawnPick('coin', e.x + rr(-50, 50), e.y + rr(-50, 50));
  if (G.bosses.filter((b) => !b.dead).length === 0) Music.intensity = 0;
  bossKilled(e.type);
  if (!e.d.dawn) { if (e.type === 'hollow') r.hollow++; r.minis = (r.minis || 0) + 1; if (!r.hollowT) r.hollowT = G.t; addMsg(e.d.name + ' falls!', 2.6, true); }
  else {
    r.mother++;
    if (!r.motherT) r.motherT = G.t;
    if (!G.won) {
      G.won = true;
      G.wonT = G.t;
      G.dawn = 0.001;
      for (const o of G.enemies) if (!o.dead && !o.boss) { dropGem(o.x, o.y, o.xp); o.dead = true; burst(o.x, o.y, 4, '#ffe9b0', 90, 0.5); }
      G.eprojs.length = 0;
      addMsg('Dawn breaks!', 3, true);
      G.victoryT = 2.6;
      Snd.play('victory');
    } else addMsg(e.d.name + ' is vanquished again!', 2.6, true);
  }
}

// ---- weapons ----
function addWeapon(id) { G.inv.w.push({ id, lv: 1, cd: 0.25 }); }
function shootBolts(w, dt, evo) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player, n = s.n + S.amount;
  const ts = withBoss(nearestEnemies(p.x, p.y, 460, n), p, 460, n);
  if (!ts.length) { w.cd = 0.15; return; }
  w.cd = s.cd * S.cdMul;
  const spd = s.spd * S.projSpd;
  for (let i = 0; i < n; i++) {
    const t = ts[i % ts.length];
    let a = Math.atan2(t.y - p.y, t.x - p.x);
    if (i >= ts.length) a += (Math.floor((i - ts.length) / 2) + 1) * 0.2 * (i % 2 ? 1 : -1);
    const seek = hasUnique('u_sunseeker');
    G.projs.push({ k: evo ? 'phoenix' : 'bolt', x: p.x + Math.cos(a) * 8, y: p.y - 6 + Math.sin(a) * 8, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: (evo ? 11 : 6) * Math.sqrt(S.area), dmg: s.dmg, pierce: s.pierce, life: 1.5, hit: new Set(), boom: evo ? s.boom * S.area : 0, ang: a, seek: seek ? t : null, split: seek });
    if (i < 3) fxAdd({ k: 'muzzle', x: p.x + Math.cos(a) * 13, y: p.y - 6 + Math.sin(a) * 13, ang: a, r: evo ? 21 : 14, col: evo ? '#ffc24a' : '#ff8a2a', life: 0.13 });
  }
  Snd.play('shoot');
}
function withBoss(ts, p, range, n) {
  const b = G.bosses.find((x) => !x.dead && Math.hypot(x.x - p.x, x.y - p.y) - x.r < range);
  if (!b) return ts;
  const i = ts.indexOf(b);
  if (i >= 0) ts.splice(i, 1);
  ts.unshift(b);
  if (ts.length > n) ts.length = n;
  return ts;
}
function fireflies(w, dt, evo) {
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player, crown = hasUnique('u_wispcrown');
  if (w.on === undefined) { w.on = true; w.t = 0; w.ang = 0; w.vis = 0; w.pts = []; }
  w.t += dt;
  if (crown) { w.on = true; w.t = 0; }
  if (w.on && w.t >= s.dur * S.dur) { w.on = false; w.t = 0; }
  else if (!w.on && w.t >= s.cd * S.cdMul) { w.on = true; w.t = 0; fxAdd({ k: 'ringout', x: p.x, y: p.y, follow: p, r: s.rad * S.area, col: evo ? '#9ffff0' : '#d9ff6b', life: 0.3 }); }
  w.vis = clamp(w.vis + (w.on ? dt : -dt) * 5, 0, 1);
  w.ang += s.spin * S.projSpd * dt;
  const n = s.n + S.amount, rad = s.rad * S.area * (crown ? 1.3 : 1), hr = 11 * Math.sqrt(S.area), grow = 0.35 + 0.65 * w.vis;
  w.pts.length = 0;
  for (let i = 0; i < n; i++) {
    const inner = evo && i % 2 === 1;
    const a = (inner ? -w.ang * 1.3 : w.ang) + i * TAU / n, R = (inner ? rad * 0.58 : rad) * grow;
    const x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R;
    w.pts.push(x, y);
    if (w.vis < 0.6) continue;
    eachNear(x, y, hr, (e) => { if (canHit(e, w.id, 0.42)) { dealDamage(e, s.dmg, e.x - p.x, e.y - p.y, 70); fxAdd({ k: 'pop', x: e.x, y: e.y, r: 6.5, col: evo ? '#9ffff0' : '#e4ff7a', hot: true, life: 0.18 }); } });
  }
}
function glowAura(w, dt, evo) {
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  const hg = hasUnique('u_heartglow');
  w.rad = s.rad * S.area * (hg ? 1.25 : 1);
  w.pulse = Math.max(0, (w.pulse || 0) - dt * 3);
  w.cd = (w.cd || 0) - dt;
  if (w.cd > 0) return;
  w.cd = s.tick * (0.5 + 0.5 * S.cdMul);
  w.pulse = 1;
  let burnt = 0;
  fxAdd({ k: 'heat', x: p.x, y: p.y, follow: p, r: w.rad, evo, life: evo ? 0.42 : 0.36 });
  eachNear(p.x, p.y, w.rad, (e, dx, dy) => {
    if (burnt++ < 5) fxAdd({ k: 'pop', x: e.x, y: e.y, r: 6, col: evo ? '#ffd66b' : '#ffb040', hot: true, life: 0.18 });
    if (evo) { e.slowT = G.t + 0.5; e.slow = s.slow; }
    const killed = dealDamage(e, s.dmg, dx, dy, s.kb);
    if (killed && s.heal && rnd() < 0.12) healPlayer(1, true);
    if (killed && hg && (w.hk = (w.hk || 0) + 1) % 8 === 0) healPlayer(1, true);
  });
}
function clawSwipe(w, dt) {
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  if (w.q && w.q.length) for (let i = w.q.length - 1; i >= 0; i--) if (w.q[i].t <= G.t) { doSwipe(s, S, w.q[i].a); w.q.splice(i, 1); }
  w.cd -= dt;
  if (w.cd > 0) return;
  const range = s.range * S.area;
  const t = nearestEnemies(p.x, p.y, range + 30, 1)[0];
  if (!t) { w.cd = 0.12; return; }
  w.cd = s.cd * S.cdMul;
  const a = Math.atan2(t.y - p.y, t.x - p.x);
  doSwipe(s, S, a);
  if (s.both) doSwipe(s, S, a + Math.PI);
  if (!w.q) w.q = [];
  for (let k = 1; k <= S.amount; k++) {
    const off = k % 2 ? 0.45 : -0.45;
    w.q.push({ t: G.t + 0.13 * k, a: a + off });
    if (s.both) w.q.push({ t: G.t + 0.13 * k, a: a + Math.PI + off });
  }
  Snd.play('swipe');
}
function doSwipe(s, S, a) {
  const p = G.player, range = s.range * S.area, half = s.arc / 2;
  G.fx.push({ k: 'claw', x: p.x, y: p.y - 4, a, range, arc: s.arc, life: 0.3, max: 0.3 });
  let cut = 0;
  if (hasUnique('u_moonfang')) { const sp = 320 * S.projSpd; G.projs.push({ k: 'crescent', x: p.x, y: p.y - 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 15 * Math.sqrt(S.area), dmg: s.dmg * 0.7, pierce: 999, life: 0.7 * S.dur, hit: new Set(), boom: 0, ang: a }); }
  eachNear(p.x, p.y, range, (e, dx, dy) => {
    let da = Math.atan2(dy, dx) - a;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) <= half + 0.25) { dealDamage(e, s.dmg, dx, dy, 150); if (cut++ < 8) fxAdd({ k: 'slash', x: e.x, y: e.y, ang: a + 1.15, r: e.r + 9, life: 0.24 }); }
  });
  if (cut) fxKick(1.1, 0);
}
function crescents(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  w.cd = s.cd * S.cdMul;
  w.off = (w.off || 0) + 0.37;
  const n = s.n + S.amount, spd = s.spd * S.projSpd;
  for (let i = 0; i < n; i++) {
    const a = w.off + i * TAU / n;
    G.projs.push({ k: 'crescent', x: p.x, y: p.y - 4, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 17 * Math.sqrt(S.area), dmg: s.dmg, pierce: s.pierce, life: s.life * S.dur, hit: new Set(), boom: 0, ang: a });
  }
  Snd.play('swipe');
}
function seeds(w, dt, evo) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  const cands = [];
  for (const e of G.enemies) {
    if (e.dead) continue;
    const dx = e.x - p.x, dy = e.y - p.y;
    if (dx * dx + dy * dy < 330 * 330) { cands.push(e); if (cands.length >= 50) break; }
  }
  if (!cands.length) { w.cd = 0.2; return; }
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount;
  const sb = G.bosses.find((b) => !b.dead && Math.hypot(b.x - p.x, b.y - p.y) < 330);
  for (let i = 0; i < n; i++) {
    const t = i === 0 && sb ? sb : cands[Math.floor(rnd() * cands.length)];
    G.projs.push({ k: 'seed', x: p.x, y: p.y - 8, sx: p.x, sy: p.y - 8, tx: t.x + rr(-12, 12), ty: t.y + rr(-12, 12), t: 0, T: 0.55 + i * 0.07, z: 0, rad: s.rad * S.area, dmg: s.dmg, patch: evo ? s.patch * S.dur : 0, life: 9 });
  }
}
function bells(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS[w.id].st(w.lv), S = G.stats;
  const vis = [];
  for (const e of G.enemies) if (!e.dead && inView(e.x, e.y, -10)) vis.push(e);
  if (!vis.length) { w.cd = 0.15; return; }
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount, range = s.range * Math.sqrt(S.area), hit = new Set(), thr = hasUnique('u_thunder'), chains = s.chain + (thr ? 3 : 0);
  const vb = G.bosses.find((b) => !b.dead && inView(b.x, b.y, -10));
  for (let k = 0; k < n; k++) {
    let t = k === 0 && vb ? vb : null;
    for (let tries = 0; tries < 8 && !t; tries++) { const c = vis[Math.floor(rnd() * vis.length)]; if (!hit.has(c.id)) { t = c; break; } }
    if (!t) break;
    hit.add(t.id);
    G.fx.push({ k: 'strike', x: t.x, y: t.y, life: 0.24, max: 0.24, seed: rnd() * 999 });
    dealDamage(t, s.dmg, 0, 0, 0);
    if (thr && !t.dead && groveAt(t.x, t.y)) dealDamage(t, s.dmg, 0, 0, 0);
    let cur = t, dmg = s.dmg;
    for (let c = 0; c < chains; c++) {
      let best = null, bd = Infinity;
      const cx = cur.x, cy = cur.y;
      eachNear(cx, cy, range, (e, dx, dy) => { if (hit.has(e.id)) return; const d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = e; } });
      if (!best) break;
      G.fx.push({ k: 'arc', x: cx, y: cy, x2: best.x, y2: best.y, life: 0.2, max: 0.2, seed: rnd() * 999 });
      dmg *= 0.88;
      hit.add(best.id);
      dealDamage(best, dmg, best.x - cx, best.y - cy, 40);
      cur = best;
    }
  }
  Snd.play('zap');
}
function leaves(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  const t = withBoss(nearestEnemies(p.x, p.y, 420, 1), p, 380, 1)[0];
  if (!t) { w.cd = 0.15; return; }
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount, base = Math.atan2(t.y - p.y, t.x - p.x);
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * 0.55;
    G.projs.push({ k: 'leaf', x: p.x, y: p.y - 4, ang: a, d: 0, back: false, range: s.range * (0.5 + 0.5 * S.area), spd: 330 * S.projSpd, r: 11 * s.size * Math.sqrt(S.area) * (hasUnique('u_galecrown') ? 1.4 : 1), dmg: s.dmg, life: 5, rot: rnd() * TAU });
  }
  Snd.play('swipe');
}
function cyclones(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount;
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, sp = s.spd * S.projSpd;
    G.projs.push({ k: 'cyc', x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: s.rad * S.area * (hasUnique('u_galecrown') ? 1.4 : 1), dmg: s.dmg, life: s.dur * S.dur, max: s.dur * S.dur, rot: 0, tick: 0, id: G.nextId++ });
  }
}
const WFIRE = {
  bolt: (w, dt) => shootBolts(w, dt, false), phoenix: (w, dt) => shootBolts(w, dt, true),
  orbit: (w, dt) => fireflies(w, dt, false), galaxy: (w, dt) => fireflies(w, dt, true),
  aura: (w, dt) => glowAura(w, dt, false), sunflare: (w, dt) => glowAura(w, dt, true),
  claw: clawSwipe, reaper: crescents,
  bomb: (w, dt) => seeds(w, dt, false), bloom: (w, dt) => seeds(w, dt, true),
  zap: bells, choir: bells,
  leaf: leaves, cyclone: cyclones,
};
function explode(x, y, rad, dmg, small) {
  eachNear(x, y, rad, (e, dx, dy) => { dealDamage(e, dmg, dx, dy, small ? 60 : 160); });
  if (G.fx.length < 140) G.fx.push({ k: 'boom', x, y, r: rad, life: small ? 0.36 : 0.62, max: small ? 0.36 : 0.62, col: small ? '#ffb84d' : '#ffd36b' });
  if (!small && !G.testMode && G.fx.length < 150) G.fx.push({ k: 'mark', x, y, r: rad * 0.7, seed: x * 0.37 + y, life: 2.6, max: 2.6 });
  if (!small) { burst(x, y, 10, '#c9a36b', 160, 0.5); fxKick(Math.min(6, 2.2 + rad / 45), rad >= 85 ? 0.05 : 0); } else fxKick(0.9, 0);   // a shake for every blast, and a held frame for the big ones (05f_inkfx.js)
  Snd.play('boom');
}
function updateProjs(dt) {
  const ps = G.projs, pl = G.player;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i];
    p.life -= dt;
    G.src = p.k;
    switch (p.k) {
      case 'bolt': case 'phoenix': case 'crescent': {
        if (p.seek && !p.seek.dead) { const dx = p.seek.x - p.x, dy = p.seek.y - p.y, l = Math.hypot(dx, dy) || 1, sp = Math.hypot(p.vx, p.vy); p.vx += (dx / l * sp - p.vx) * Math.min(1, dt * 8); p.vy += (dy / l * sp - p.vy) * Math.min(1, dt * 8); p.ang = Math.atan2(p.vy, p.vx); }
        p.x += p.vx * dt; p.y += p.vy * dt;
        eachNear(p.x, p.y, p.r, (e) => {
          if (p.hit.has(e.id)) return;
          p.hit.add(e.id);
          const killed = dealDamage(e, p.dmg, p.vx, p.vy, p.k === 'bolt' ? 70 : 100);
          if (!G.testMode && G.fx.length < 120) G.fx.push({ k: 'pop', x: e.x, y: e.y, r: p.k === 'bolt' ? 9 : 11, col: p.k === 'crescent' ? '#b4d0ff' : '#ffb040', hot: p.k !== 'crescent', life: 0.22, max: 0.22 });   // the star where a shot lands (05f_inkfx.js)
          if (killed && p.split && ps.length < 700) for (const off of [-0.6, 0.6]) { const a = p.ang + off, sp = Math.hypot(p.vx, p.vy); ps.push({ k: p.k, x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: p.r * 0.8, dmg: p.dmg * 0.6, pierce: 0, life: 0.6, hit: new Set([e.id]), boom: 0, ang: a, seek: null, split: false }); }
          if (p.boom) explode(e.x, e.y, p.boom, p.dmg * 0.3, true);
          if (--p.pierce < 0) { p.life = 0; return true; }
        });
        if (p.k !== 'crescent' && rnd() < 0.5 && !G.testMode) spark(p.x, p.y, p.k === 'bolt' ? '#ff9a3d' : '#ffd36b');
        break;
      }
      case 'acorn': {
        if (p.home && !p.home.dead) { const dx = p.home.x - p.x, dy = p.home.y - p.y, l = Math.hypot(dx, dy) || 1, sp = Math.hypot(p.vx, p.vy); p.vx += (dx / l * sp - p.vx) * Math.min(1, dt * 6); p.vy += (dy / l * sp - p.vy) * Math.min(1, dt * 6); }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 14;
        G.src = 'grove';
        eachNear(p.x, p.y, p.r, (e) => {
          if (p.hit.has(e.id)) return;
          p.hit.add(e.id);
          dealDamage(e, p.dmg, p.vx, p.vy, 80, true);
          if (--p.pierce < 0) { p.life = 0; return true; }
        });
        break;
      }
      case 'leaf': {
        p.rot += dt * 16;
        if (!p.back) {
          p.x += Math.cos(p.ang) * p.spd * dt; p.y += Math.sin(p.ang) * p.spd * dt; p.d += p.spd * dt;
          if (p.d >= p.range) { p.back = true; fxAdd({ k: 'ringout', x: p.x, y: p.y, r: p.r * 2.6, col: '#c8ffd8', life: 0.26 }); }
        } else {
          const dx = pl.x - p.x, dy = pl.y - p.y, d = Math.hypot(dx, dy) || 1;
          const sp = p.spd * 1.2;
          p.x += (dx / d) * sp * dt; p.y += (dy / d) * sp * dt;
          if (d < 16) p.life = 0;
        }
        eachNear(p.x, p.y, p.r, (e, dx, dy) => { if (canHit(e, 'leaf', 0.3)) { dealDamage(e, p.dmg, dx, dy, 90); fxAdd({ k: 'pop', x: e.x, y: e.y, r: 7.5, col: '#86dc74', hot: true, life: 0.2 }); } });
        if (hasUnique('u_galecrown')) sweepGems(p.x, p.y, p.r + 40);
        break;
      }
      case 'cyc': {
        const a = Math.atan2(p.vy, p.vx) + (rnd() - 0.5) * 3 * dt, sp = Math.hypot(p.vx, p.vy);
        p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 10;
        p.tick -= dt;
        if (p.tick <= 0) { p.tick = 0.25; let n = 0; eachNear(p.x, p.y, p.r, (e, dx, dy) => { dealDamage(e, p.dmg, -dx, -dy, 70); if (n++ < 3) fxAdd({ k: 'pop', x: e.x, y: e.y, r: 6.5, col: '#c8ffe0', life: 0.18 }); }); if (hasUnique('u_galecrown')) sweepGems(p.x, p.y, p.r + 40); }
        break;
      }
      case 'seed': {
        p.t += dt;
        const f = Math.min(1, p.t / p.T);
        p.x = lerp(p.sx, p.tx, f); p.y = lerp(p.sy, p.ty, f); p.z = Math.sin(f * Math.PI) * 70;
        if (f >= 1) {
          explode(p.tx, p.ty, p.rad, p.dmg, false);
          if (p.patch && G.zones.length < 40) G.zones.push({ k: 'flower', x: p.tx, y: p.ty, r: p.rad * 0.85, life: p.patch, max: p.patch, tick: 0, dmg: p.dmg * 0.18 });
          gardenerSeed(p.tx, p.ty);
          p.life = 0;
        }
        break;
      }
      default: updateProj2(p, dt);
    }
    if (p.life <= 0) removeAt(ps, i);
  }
}
function sweepGems(x, y, r) { for (let i = 0; i < G.gems.length; i += 2) { const g = G.gems[i]; if (!g.mag && (g.x - x) ** 2 + (g.y - y) ** 2 < r * r) { g.mag = true; g.sp = 0; } } }
function updateEProjs(dt) {
  const ps = G.eprojs, pl = G.player;
  for (let i = ps.length - 1; i >= 0; i--) {
    const b = ps[i];
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    const dx = b.x - pl.x, dy = b.y - pl.y, q = b.r + pl.r - 3;
    if (dx * dx + dy * dy < q * q) { G.hsrc = 'orb'; hurtPlayer(b.dmg); b.life = 0; }
    if (b.life <= 0) removeAt(ps, i);
  }
}
function updateZones(dt) {
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i];
    z.life -= dt; z.tick -= dt;
    G.src = z.src || (z.k === 'flower' ? 'patch' : z.k);
    if (z.tick <= 0) { z.tick = 0.3; zoneTick(z); }
    if (z.life <= 0) { zoneEnd(z); removeAt(G.zones, i); }
  }
  for (let i = G.fx.length - 1; i >= 0; i--) {
    const f = G.fx[i];
    f.life -= dt;
    if (f.follow && !f.follow.dead) { f.x = f.follow.x; f.y = f.follow.y; }
    if (f.life <= 0) removeAt(G.fx, i);
  }
  for (let i = G.msgs.length - 1; i >= 0; i--) { G.msgs[i].life -= dt; if (G.msgs[i].life <= 0) G.msgs.splice(i, 1); }
}

// ---- pickups ----
function dropGem(x, y, v) {
  if (G.gemStash > 0) { const extra = Math.min(G.gemStash, Math.ceil(1 + v * 2 + G.gemStash * 0.02)); G.gemStash -= extra; v += extra; }
  if (G.gems.length >= GEM_CAP) {
    let best = null, bd = Infinity;
    for (let i = 0; i < G.gems.length; i += 2) { const g = G.gems[i], d = (g.x - x) ** 2 + (g.y - y) ** 2; if (d < bd) { bd = d; best = g; } }
    if (best) { best.v += v; return; }
  }
  G.gems.push({ x: x + rr(-3, 3), y: y + rr(-3, 3), v, mag: false, sp: 0, ph: rnd() * TAU });
}
function spawnPick(k, x, y, big) {
  if (G.picks.length > 160 && k === 'coin') { G.run.coins++; return; }
  G.picks.push({ k, x, y, mag: false, sp: 0, ph: rnd() * TAU, big: !!big, born: G.t });
}
function updatePickups(dt) {
  const p = G.player, mr = G.stats.magnetR, mr2 = mr * mr;
  const gs = G.gems, driftR2 = (mr * 3.4) ** 2, farR = Math.hypot(G.vw, G.vh) * 0.75 + 150, farR2 = farR * farR;
  for (let i = gs.length - 1; i >= 0; i--) {
    const g = gs[i];
    const dx = p.x - g.x, dy = p.y - g.y, d2 = dx * dx + dy * dy;
    if (!g.mag) {
      if (d2 < mr2) { g.mag = true; g.sp = -70; }
      else {
        if (d2 > farR2) { G.gemStash += g.v; removeAt(gs, i); continue; }
        if (d2 < driftR2) { const d = Math.sqrt(d2); g.x += (dx / d) * 34 * dt; g.y += (dy / d) * 34 * dt; }
        continue;
      }
    }
    const d = Math.sqrt(d2) || 1;
    g.sp = Math.min(g.sp + 1300 * dt, 1100);
    const step = g.sp * dt;
    if (d < p.r + 6 || (step > 0 && step >= d)) { collectGem(g); removeAt(gs, i); continue; }
    g.x += (dx / d) * step; g.y += (dy / d) * step;
  }
  const ps = G.picks;
  for (let i = ps.length - 1; i >= 0; i--) {
    const k = ps[i];
    const dx = p.x - k.x, dy = p.y - k.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1;
    if (k.k === 'chest') {
      if (d < p.r + 18 && G.t - k.born > 0.4) { removeAt(ps, i); openChest(k.big); return; }
      continue;
    }
    if (!k.mag && d2 < mr2 && G.t - k.born > 0.25) { k.mag = true; k.sp = -60; }
    if (!k.mag) continue;
    k.sp = Math.min(k.sp + 1200 * dt, 1000);
    const step = k.sp * dt;
    if (d < p.r + 6 || (step > 0 && step >= d)) { removeAt(ps, i); collectPick(k); continue; }
    k.x += (dx / d) * step; k.y += (dy / d) * step;
  }
}
function collectGem(g) {
  addXp(g.v);
  G.gemT = 0.45;
  Snd.play('gem', G.gemStreak);
  if (G.gemStreak < PENTA.length - 1) G.gemStreak++;
}
function addXp(v) {
  const p = G.player;
  if (G.arena) return;
  if (G.tg) { G.tg.gems++; return; }   // in the practice night Kyu hands out the levels herself
  p.xp += v * G.stats.growth * G.kin * (G.wcMod ? G.wcMod.xp : 1) * (G.xpBonus || 1);
  let guard = 0;
  while (p.xp >= p.need && guard++ < 50) { p.xp -= p.need; p.level++; p.need = xpNeed(p.level); G.pendingLv++; }
}
function collectPick(k) {
  const p = G.player;
  switch (k.k) {
    case 'coin': G.run.coins++; Snd.play('coin'); break;
    case 'berry': healPlayer(30); break;
    case 'bell':
      for (const g of G.gems) { g.mag = true; g.sp = 0; }
      G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 400, life: 0.7, max: 0.7, col: '#9fd8ff' });
      addMsg('Moon bell! Embers come to you', 1.6);
      Snd.play('bell');
      break;
    case 'lantern':
      G.flash = 1;
      for (const e of G.enemies) {
        if (e.dead || !inView(e.x, e.y, 30)) continue;
        if (e.boss) dealDamage(e, e.max * 0.05 / G.stats.might / WEAPON_POWER, 0, 0, 0);
        else killEnemy(e);
      }
      shake(10);
      addMsg('Lantern flare!', 1.4);
      Snd.play('boom'); Snd.play('bell');
      break;
  }
}

// ---- effects helpers ----
function shake(n) { if (Save.d.set.shake) G.cam.shake = Math.min(18, Math.max(G.cam.shake, n)); }
// floating words in the world: kept small, with only a gentle pop
function addText(x, y, s, col, size, crit) {
  G.texts.push({ x, y, s, col, size: Math.min(size, 16), crit, life: crit ? 1.1 : 0.8, max: crit ? 1.1 : 0.8, vy: -30 });
}
// damage numbers. "Calm" (the default) merges every hit on one gloom into one small number that
// counts up, and leaves out the steady chip damage from groves, vines and thorns. "All" is the old style.
function numMode() { const v = Save.d.set.nums; return v === 2 ? 2 : v ? 1 : 0; }
function dmgText(e, dmg, armored, crit, raw) {
  const mode = numMode();
  if (!mode) return;
  const col = armored ? '#9a8fb0' : crit ? '#ffd84a' : raw ? '#c8f7a8' : '#ffffff';
  if (mode === 2) { if (G.texts.length < 70) G.texts.push({ x: e.x + rr(-6, 6), y: e.y - e.r, s: String(Math.max(1, Math.round(dmg))), col, size: crit ? 15 : 11, crit, life: crit ? 0.85 : 0.65, max: crit ? 0.85 : 0.65, vy: -38, dmg: 1 }); return; }
  if (raw && !e.boss) return;
  const t = e.dmgT;
  if (t && t.life > 0 && t.max - t.life < 0.4 && G.texts.includes(t)) {
    t.v += dmg; t.s = String(Math.max(1, Math.round(t.v)));
    if (crit) { t.col = col; t.crit = true; t.size = 12.5; }
    t.life = Math.max(t.life, t.max - 0.15);
    return;
  }
  if (G.texts.length >= 40) return;
  e.dmgT = { x: e.x, y: e.y - e.r - 4, s: String(Math.max(1, Math.round(dmg))), v: dmg, col, size: crit ? 12.5 : 10, crit, life: 0.7, max: 0.7, vy: -26, dmg: 1, calm: 1 };
  G.texts.push(e.dmgT);
}
// announcements: small pills under the timer. Two at most; a newer one hurries the oldest along,
// and the same words again just refresh the pill instead of stacking
function addMsg(text, life, big) {
  if (G.testMode) return;
  const same = G.msgs.find((m) => m.text === text);
  if (same) { same.life = Math.max(same.life, Math.min(same.max, 1.2)); return; }
  G.msgs.push({ text, life, max: life, big: !!big });
  if (G.msgs.length > 2) { const o = G.msgs[0]; o.life = Math.min(o.life, 0.3); }
  if (G.msgs.length > 3) G.msgs.shift();
}
function burst(x, y, n, col, spd, life) {
  if (G.testMode) return;
  for (let i = 0; i < n && G.parts.length < 600; i++) {
    const a = rnd() * TAU, s = spd * (0.3 + rnd() * 0.7);
    G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * (0.5 + rnd() * 0.5), max: life, sz: 1.5 + rnd() * 2.5, col, glow: true, drag: 3 });
  }
}
function puff(e) {
  if (G.fx.length < 120 && inView(e.x, e.y, 30)) G.fx.push({ k: 'inkdie', x: e.x, y: e.y, r: Math.min(26, e.r), seed: e.ph || 0, col: ['#ffd0e6', '#ffe28a', '#ffffff', '#c9b6ff'][e.id % 4], life: e.elite ? 0.8 : 0.6, max: e.elite ? 0.8 : 0.6 });   // the ink splat (05f_inkfx.js)
  const n = e.elite ? 14 : 5;
  for (let i = 0; i < n && G.parts.length < 600; i++) {
    const a = rnd() * TAU, s = 30 + rnd() * 60;
    G.parts.push({ x: e.x + rr(-e.r, e.r) * 0.5, y: e.y + rr(-e.r, e.r) * 0.5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: 0.45 + rnd() * 0.3, max: 0.7, sz: e.r * (0.35 + rnd() * 0.3), col: '#2a1d40', glow: false, drag: 4 });
  }
  if (G.parts.length < 600) G.parts.push({ x: e.x, y: e.y, vx: 0, vy: -30, life: 0.4, max: 0.4, sz: 3, col: e.d.eye, glow: true, drag: 1 });
}
function petals(x, y, n) {
  const cols = ['#ffd0e6', '#ffe28a', '#ffffff', '#c9b6ff'];
  for (let i = 0; i < n && G.parts.length < 600; i++) {
    const a = rnd() * TAU, sp = 40 + rnd() * 90;
    G.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.6 + rnd() * 0.4, max: 1, sz: 2 + rnd() * 2.5, col: cols[i % 4], glow: true, drag: 3 });
  }
}
function spark(x, y, col) {
  if (G.parts.length >= 600) return;
  G.parts.push({ x: x + rr(-2, 2), y: y + rr(-2, 2), vx: rr(-20, 20), vy: rr(-20, 20), life: 0.25, max: 0.25, sz: 2 + rnd() * 1.5, col, glow: true, drag: 2 });
}
function updateParts(dt) {
  const ps = G.parts;
  for (let i = ps.length - 1; i >= 0; i--) {
    const q = ps[i];
    q.life -= dt;
    if (q.life <= 0) { removeAt(ps, i); continue; }
    const dr = Math.exp(-q.drag * dt);
    q.vx *= dr; q.vy *= dr;
    q.x += q.vx * dt; q.y += q.vy * dt;
  }
  const ts = G.texts;
  for (let i = ts.length - 1; i >= 0; i--) {
    const t = ts[i];
    t.life -= dt; t.y += t.vy * dt; t.vy *= Math.exp(-3 * dt);
    if (t.life <= 0) removeAt(ts, i);
  }
  G.cam.shake = Math.max(0, G.cam.shake - dt * 30);
  if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 2.5);
  if (G.dawn > 0 && G.dawn < 1) G.dawn = Math.min(1, G.dawn + dt * 0.5);
}

// ---- level ups ----
function rollChoices(special, minR) {
  const inv = G.inv, pool = [];
  const elfy = G.elves.length > 0 || G.groves.some((g) => g.stage >= 4);
  const ownedW = new Set(inv.w.map((w) => w.id)), ownedP = new Set(inv.p.map((p) => p.id));
  for (const w of inv.w) { const d = WEAPONS[w.id]; if (w.lv < d.max) pool.push({ k: 'w', id: w.id, lv: w.lv + 1, wt: 1.25 }); }
  for (const p of inv.p) { const d = PASSIVES[p.id]; if (p.lv < d.max) pool.push({ k: 'p', id: p.id, lv: p.lv + 1, wt: 1 }); }
  // Overgrowth: anything at max can keep growing (offered a little less while there are still normal upgrades)
  const over = [];
  for (const w of inv.w) { const d = WEAPONS[w.id]; if (w.lv >= d.max) over.push({ k: 'w', id: w.id, lv: w.lv + 1, over: true, wt: 0.35 }); }
  for (const p of inv.p) { const d = PASSIVES[p.id]; if (p.lv >= d.max) over.push({ k: 'p', id: p.id, lv: p.lv + 1, over: true, wt: 0.2 }); }
  if (inv.w.length < wSlots()) {
    for (const id of BASE_WEAPONS) {
      if (ownedW.has(id) || ownedW.has(WEAPONS[id].evo) || G.banished.has(id)) continue;
      pool.push({ k: 'w', id, lv: 1, wt: inv.w.length < 3 ? 1.3 : 0.85 });
    }
    const ra = REALM_ABIL[G.land];
    if (ra && !ownedW.has(ra) && !G.banished.has(ra)) pool.push({ k: 'w', id: ra, lv: 1, wt: 2.2 });
  }
  if (inv.p.length < pSlots()) {
    for (const id of Object.keys(PASSIVES)) {
      if (ownedP.has(id) || G.banished.has(id) || (PASSIVES[id].elf && !elfy)) continue;
      const pairs = inv.w.some((w) => WEAPONS[w.id].pair === id);
      pool.push({ k: 'p', id, lv: 1, wt: id === 'twin' ? 0.45 : pairs ? 1.35 : 0.7 });
    }
  }
  const allMax = !pool.length;
  pool.push(...over);
  if (!(minR >= 2)) pool.push(...awakenCards());   // a weapon ready for its third form
  if (minR >= 2) { const big = pool.filter((c) => { const d = c.k === 'w' ? WEAPONS[c.id] : PASSIVES[c.id]; return c.over || d.max - (c.lv - 1) >= 3; }); if (big.length >= 2) { pool.length = 0; pool.push(...big); } }
  let count = 3 + (Save.d.up.choice ? 1 : 0);
  if (count === 3 && rnd() < G.stats.luck * 0.3) count = 4;
  const out = [];
  while (out.length < count && pool.length) {
    let tot = 0;
    for (const c of pool) tot += c.wt;
    let u = rnd() * tot, idx = 0;
    for (; idx < pool.length - 1; idx++) { u -= pool[idx].wt; if (u <= 0) break; }
    out.push(pool[idx]);
    pool.splice(idx, 1);
  }
  // the first time you level up in a realm, its own ability is always one of the choices
  const ra = REALM_ABIL[G.land];
  if (ra && G.run && !G.run.raShown && out.length && !special && inv.w.length < wSlots() && !ownedW.has(ra) && !G.banished.has(ra)) { G.run.raShown = 1; if (!out.some((c) => c.id === ra)) out[out.length - 1] = { k: 'w', id: ra, lv: 1, wt: 1 }; }
  if (!out.length) out.push({ k: 'heal' }, { k: 'coins' });
  applyRarity(out, minR || 0);
  // with everything at max, a berry feast or a moonpetal pouch stays on offer beside the Overgrowth cards
  if (allMax && !special && out.some((c) => c.over)) { const extra = G.player.hp < G.stats.maxHp * 0.7 ? { k: 'heal' } : { k: 'coins' }; if (out.length >= 4) out[3] = extra; else out.push(extra); }
  if (!special && G.player.level >= 6 && out.length >= 3 && rnd() < 0.018 + G.stats.luck * 0.02) { const u = uniqueCards(1)[0]; if (u) out[out.length - 1] = u; }
  return out;
}
function applyUpgrade(k, id) {
  if (k === 'w') {
    const w = G.inv.w.find((x) => x.id === id);
    if (w) { const mx = WEAPONS[id].max; w.lv = w.lv >= mx ? w.lv + 1 : Math.min(w.lv + 1, mx); if (w.lv === mx) G.run.maxed++; if (w.lv > mx) G.run.over = (G.run.over || 0) + 1; return w.lv; }
    addWeapon(id);
    return 1;
  }
  const p = G.inv.p.find((x) => x.id === id);
  let lv = 1;
  if (p) { const mx = PASSIVES[id].max; p.lv = p.lv >= mx ? p.lv + 1 : Math.min(p.lv + 1, mx); lv = p.lv; if (p.lv > mx) G.run.over = (G.run.over || 0) + 1; } else G.inv.p.push({ id, lv: 1 });
  computeStats();
  return lv;
}
function applyChoice(c) {
  if (c.k === 'w' || c.k === 'p') {
    const cur = c.k === 'w' ? (G.inv.w.find((x) => x.id === c.id) || { lv: 0 }).lv : (G.inv.p.find((x) => x.id === c.id) || { lv: 0 }).lv;
    const n = Math.max(1, c.lv - cur);
    for (let i = 0; i < n; i++) applyUpgrade(c.k, c.id);
  } else if (c.k === 'u') takeUnique(c.id);
  else if (c.k === 'a') awakenWeapon(c.id, c.tr);
  else if (c.k === 'heal') healPlayer(40);
  else if (c.k === 'coins') G.run.coins += 20;
}
function openLevelUp() {
  if (G.pendingLv <= 0) return;
  G.pendingLv--;
  // cards put off with Later come back the same (no free rerolls), unless your powers changed since
  const held = G.lvHeld && G.lvHeld.sig === invSig() ? G.lvHeld.choices : null;
  G.lvHeld = null;
  const choices = held || rollChoices();
  if (G.bot) { applyChoice(botChoose(choices)); return; }
  G.state = 'levelup';
  UI.levelUp(choices);
}
// upgrades open on their own only for the bot, or if you turn that on in Settings
function coarsePointer() { try { return window.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } }
function lvAuto() { return G.bot || !!Save.d.set.lvAuto; }
// the upgrade button: choose every level you've saved up, one card at a time (Later keeps the rest)
function openUpgrades() {
  if (G.state !== 'play') return false;
  if (G.pendingLv > 0) { G.lvFx = Math.max(0, G.pendingLv - 1); openLevelUp(); return true; }
  if (G.special && G.special.length) { openSpecial(); return true; }
  return false;
}
function invSig() { return G.inv.w.concat(G.inv.p).map((q) => q.id + q.lv + (q.awk || '')).join(); }
function upgradesLater() {
  if (G.state !== 'levelup' || lvAuto() || UI.lvTitle) return;
  // the level on screen goes back on the button, cards and all
  G.pendingLv++;
  G.lvHeld = { choices: UI.choices, sig: invSig() };
  G.lvFx = G.pendingLv;
  G.state = 'play';
  UI.hud();
}
function finishLevelUp() {
  if (G.state !== 'levelup') return;
  if (G.pendingLv > 0) { G.pendingLv--; G.lvFx = G.pendingLv; UI.levelUp(rollChoices()); return; }
  if (G.special && G.special.length) { openSpecial(); return; }
  G.lvFx = 0;
  G.state = 'play';
  UI.hud();
}
function evolveWeapon(w) {
  const to = WEAPONS[w.id].evo;
  const idx = G.inv.w.indexOf(w);
  G.inv.w[idx] = { id: to, lv: 1 + overOf(w, WEAPONS[w.id]), cd: 0.2 };   // Overgrowth carries into the evolved form
  if (w.awk) { G.inv.w[idx].awk = w.awk; awkSync(); }
  G.run.evolves++;
  return to;
}
function evolvable() {
  return G.inv.w.find((w) => { const d = WEAPONS[w.id]; return d.evo && w.lv >= d.max && hasPassive(d.pair); });
}
function rollChest(big) {
  const L = G.stats.luck, u = rnd();
  let n = 1;
  if (big) n = u < 0.25 + L * 0.2 ? 5 : 3;
  else if (u < 0.03 + L * 0.06) n = 5;
  else if (u < 0.13 + L * 0.15) n = 3;
  const res = [];
  for (let i = 0; i < n; i++) {
    const ev = evolvable();
    if (ev) { const from = ev.id, to = evolveWeapon(ev); res.push({ k: 'evo', id: to, from }); continue; }
    const ups = [];
    for (const w of G.inv.w) if (w.lv < WEAPONS[w.id].max) ups.push(['w', w.id]);
    for (const p of G.inv.p) if (p.lv < PASSIVES[p.id].max) ups.push(['p', p.id]);
    if (ups.length) { const [k, id] = pick(ups); const lv = applyUpgrade(k, id); res.push({ k: 'up', kind: k, id, lv }); }
    else if (G.inv.w.length && (i === 0 || rnd() < 0.6)) {
      // everything is at max: the chest grows one of your powers further (weapons twice as often as charms)
      const all = G.inv.w.map((w) => ['w', w.id]).concat(G.inv.w.map((w) => ['w', w.id]), G.inv.p.map((p) => ['p', p.id]));
      const [k, id] = pick(all); const lv = applyUpgrade(k, id); res.push({ k: 'up', kind: k, id, lv, over: true });
    } else { const c = 12 + ri(0, 10); G.run.coins += c; res.push({ k: 'petals', n: c }); }
  }
  const coins = ri(4, 9) * (big ? 3 : 1);
  G.run.coins += coins;
  G.run.chests++;
  return { items: res, coins };
}
function openChest(big) {
  const r = rollChest(big);
  Snd.play('chest');
  if (G.bot) return;
  // waiting mode: the chest's gifts are already yours, so just say what they were and keep playing
  if (!lvAuto()) { UI.chestToast(r); return; }
  G.state = 'chest';
  UI.chest(r);
}
function closeChest() {
  if (G.state !== 'chest') return;
  G.state = 'play';
  UI.hud();
}

// ---- end of run ----
function runPetals() {
  const r = G.run, t = G.t;
  const surv = Math.floor(nightMin(Math.min(t, DAWN)) * 10 + (Math.max(0, t - DAWN) / 60) * 25);
  const boss = r.hollow * 60 + r.mother * 200;
  const mult = G.stats.greed * G.mod.petals;
  const total = Math.max(0, Math.round((r.coins + surv + boss) * mult));
  return { coins: r.coins, surv, boss, greed: G.stats.greed, gloom: G.mod.petals, total, earned: Math.max(0, total - r.banked) };
}
function commitWin() {
  const s = Save.d.stats, r = G.run;
  s.wins++; r.dawns = (r.dawns || 0) + 1;
  s.winChars[G.char] = 1;
  s.motherKills += r.mother - r.motherC; r.motherC = r.mother;
  if (Save.d.gloomMax < r.gloom + 1) Save.d.gloomMax = Math.min(10, r.gloom + 1);
  const pr = runPetals();
  Save.d.petals += pr.earned; Save.d.totalPetals += pr.earned; r.banked += pr.earned;
  Save.write();
  checkQuests();
  return pr;
}
function showVictory() {
  const pr = commitWin();
  if (G.bot) { if (G.botEndless === 'stay') { G.endless = true; G.events.push(...buildEvents(Math.floor(G.t) + 1)); G.events.sort((a, b) => a.t - b.t); } else if (G.botEndless === 'grow') growBigger(); else endRun(true); return; }
  G.state = 'victory';
  UI.victory(pr);
}
function stayTheNight() {
  if (G.state !== 'victory') return;
  G.endless = true;
  G.events.push(...buildEvents(Math.floor(G.t) + 1));
  G.events.sort((a, b) => a.t - b.t);
  G.state = 'play';
  addMsg('The night grows darker…', 2.4, true);
  UI.hud();
}
function endRun(won) {
  if (!G.run || G.run.final || G.arena) return;
  if (G.tg) { endPractice(false); return; }   // leaving Kyu's practice night part way: nothing is kept
  const s = Save.d.stats, r = G.run, p = G.player;
  famEnd(won);
  s.forestAll = (s.forestAll || 0) + Math.round(totalM2());   // every night's forest adds toward Moonwell totems
  r.nightTotem = nightTotem();   // and every night sends one totem home (04u_pace.js)
  checkQuests();
  const pr = runPetals();
  const prevBest = s.bestTime;
  s.kills += r.kills; s.runs++;
  s.bestTime = Math.max(s.bestTime, G.t); s.bestLevel = Math.max(s.bestLevel, p.level);
  s.chests += r.chests; s.evolutions += r.evolves; s.bestCombo = Math.max(s.bestCombo, r.bestCombo);
  s.bestKillsRun = Math.max(s.bestKillsRun, r.kills); s.hollowKills += r.hollow;
  s.motherKills += r.mother - r.motherC; r.motherC = r.mother;
  s.blooms += r.blooms; s.bestBloom = Math.max(s.bestBloom, r.bestBloom); s.perfects += r.perfects;
  const saved = G.wild.filter((a) => a.state !== 'carried' && !a.lost).length;
  r.saved = saved;
  const frLost = r.fr && r.fr.spawned && G.wild.includes(r.fr.ref) && r.fr.ref.lost ? r.fr.id : null;
  const prevPct = landBest(G.land), prevM2 = landBestM2(G.land), total = Math.round(totalM2());
  const home = bringHome(won);
  s.trees += r.trees; s.saved += saved; s.rescued += r.rescued; s.stags += r.stags; s.bestStage = Math.max(s.bestStage, r.bestStage); s.groves += r.groves;
  s.bestLv = Math.max(s.bestLv || 0, r.bestLv || 0); s.elves = Math.max(s.elves || 0, r.elves || 0); s.cards = (s.cards || 0) + (r.cards || 0); s.cardsWon = (s.cardsWon || 0) + (r.cardsWon || 0); s.uniques = (s.uniques || 0) + (r.uniques || 0);
  s.bestPct = Math.max(s.bestPct || 0, r.pct || 0); s.bestM2 = Math.max(s.bestM2 || 0, Math.round(r.m2 || 0)); s.bestScale = Math.max(s.bestScale || 0, G.scale || 0); s.bestTotal = Math.max(s.bestTotal || 0, total);
  tasksNight({ level: p.level, m2: Math.max(Math.round(G.m2 || 0), ...(r.roundM2 || [0])), scale: G.scale || 0 });   // the quest board's "in one night" tasks (04v_tasks.js)
  let newLand = null;
  if (won || G.won || r.dawns) { const lw = Save.d.landWins || (Save.d.landWins = {}); lw[G.land] = (lw[G.land] || 0) + 1; for (const k of LAND_KEYS) if (LANDS[k].req === G.land && !landUnlocked(k)) { (Save.d.lands || (Save.d.lands = [])).push(k); newLand = k; } }
  Save.d.petals += pr.earned; Save.d.totalPetals += pr.earned;
  r.final = true;
  r.petals = pr.earned;
  checkQuests();
  Save.write();
  G.state = 'over';
  Music.intensity = 0;
  const summary = { nightTotem: !!r.nightTotem, awakened: r.awakened || 0, frLost, pct: r.pct || 0, m2: total, scale: G.scale || 0, rounds: r.rounds || 1, wallK: r.wallK || 1, bestM2: prevM2, m2Best: total >= 100 && total > prevM2 + 5, totems: r.totems || 0, totemsLost: r.totemsLost || 0, withered: r.withered || 0, best: landBest(G.land), pctBest: (r.pct || 0) >= 1 && (r.pct || 0) > prevPct + 0.05, friend: home.friend, won: won || G.won || !!r.dawns, t: G.t, level: p.level, kills: r.kills, combo: r.bestCombo, bloom: r.bestBloom, perfects: r.perfects, chests: r.chests, evolves: r.evolves, home, trees: r.trees, groves: G.groves.length, wildwoods: r.wildwoods, saved, rescued: r.rescued, lost: r.lost, found: r.found.slice(), bestStage: r.bestStage, pr, newBest: G.t > prevBest + 0.5 && prevBest > 0, quests: r.quests.slice(), land: G.land, newLand, bestLv: r.bestLv || 1, elves: r.elves || 0, elfKills: r.elfKills || 0, cards: r.cards || 0, cardsWon: r.cardsWon || 0, uniques: Object.keys(G.uniq || {}) };
  G.lastSummary = summary;
  if (!G.testMode) UI.over(summary);
  return summary;
}

// ---- quests ----
function questCtx() {
  const s = Save.d.stats, r = G.run, live = !!(r && !r.final && G.player && G.state !== 'menu');
  return {
    bestTime: Math.max(s.bestTime, live ? G.t : 0), bestLevel: Math.max(s.bestLevel, live ? G.player.level : 0),
    kills: s.kills + (live ? r.kills : 0), chests: s.chests + (live ? r.chests : 0),
    bestCombo: Math.max(s.bestCombo, live ? r.bestCombo : 0), evolutions: s.evolutions + (live ? r.evolves : 0),
    hollowKills: s.hollowKills + (live ? r.hollow : 0), bestKillsRun: Math.max(s.bestKillsRun, live ? r.kills : 0),
    bought: s.bought, bestGuests: s.bestGuests || 0, motherKills: s.motherKills + (live ? r.mother - r.motherC : 0), dawnKinds: bossKinds(BOSS_DAWN), miniKinds: bossKinds(BOSS_MINI),
    winChars: Object.keys(s.winChars).length, gloomMax: Save.d.gloomMax,
    blooms: s.blooms + (live ? r.blooms : 0), bestBloom: Math.max(s.bestBloom, live ? r.bestBloom : 0), perfects: s.perfects + (live ? r.perfects : 0),
    bestStage: Math.max(s.bestStage, live ? r.bestStage : 0), rescued: s.rescued + (live ? r.rescued : 0), trees: s.trees + (live ? r.trees : 0),
    stags: s.stags + (live ? r.stags : 0), saved: s.saved, groveKinds: Object.keys(Save.d.guide.g).filter((k) => GROVES[k]).length,
    bestLv: Math.max(s.bestLv || 0, live ? r.bestLv || 0 : 0), elves: Math.max(s.elves || 0, live ? r.elves || 0 : 0), cardsWon: (s.cardsWon || 0) + (live ? r.cardsWon || 0 : 0), uniques: (s.uniques || 0) + (live ? r.uniques || 0 : 0), landWins: Save.d.landWins || {}, bestPct: Math.max(s.bestPct || 0, live ? r.pct || 0 : 0), bestM2: Math.max(s.bestM2 || 0, live ? Math.round(r.m2 || 0) : 0), bestScale: Math.max(s.bestScale || 0, live ? G.scale || 0 : 0), friends: sanct().friends.length, evoMax: Math.max(0, ...CHARS.map((c) => { const st = evoStage(c.id); return st >= evoCap(c.id) ? 4 : st; })) /* a critter at the end of a shorter line counts as fully evolved */, bestHearts: sanct().residents.reduce((m, q) => Math.max(m, hearts(q)), 0), bestStar: sanct().groves.reduce((m, o) => Math.max(m, o.pk ? o.pt || 1 : 0), 0), pets: s.pets || 0, paths: PATH_KEYS.filter((k) => areaOpen(k)).length, harvested: s.harvested || 0, bugs: s.bugs || 0, bugKinds: Object.keys(sanct().bugs || {}).length, cooked: s.cooked || 0, recipes: Object.keys(sanct().recipes || {}).length, reqs: s.reqs || 0, faves: Object.values(sanct().tasteSeen || {}).filter((v) => v === 2).length,
  };
}
function checkQuests() {
  const c = questCtx();
  let any = false;
  for (const q of QUESTS) {
    if (Save.d.quests[q.id]) continue;
    if (q.val(c) >= q.goal) {
      Save.d.quests[q.id] = 1;
      Save.d.petals += q.reward; Save.d.totalPetals += q.reward;
      if (q.reward >= 1000) giveSeeds(1);   // the big quests also give a Heartseed
      if (q.seed) sanct().hs += q.seed;
      let unlocked = null;
      /* critters are no longer unlocked by quests: they are found as familiars */
      if (G.run && !G.run.final) G.run.quests.push(q.id);
      any = true;
      if (!G.testMode) UI.questToast(q, unlocked);
    }
  }
  if (any) Save.write();
}

// ---- menu ambience ----
function enterMenu() {
  clearWorld();
  G.state = 'menu';
  G.char = Save.d.sel;
  G.mod = gloomMods(0);
  G.run = null;
  G.loopMode = Save.d.loopMode === 'snare' ? 'snare' : 'bloom';
  G.land = pickLand();
  G.player = { x: 0, y: 0, vx: 0, vy: 0, r: 12, hp: 1, face: 1, dx: 1, dy: 0, hurt: 0, inv: 0, xp: 0, level: 1, need: 1, revives: 0, moving: false, walk: 0 };
  G.t = 0; G.cam.x = 0; G.cam.y = 0; G.dawn = 0; G.won = false; G.menuT = 0;
  G.stats = null; G.inv = { w: [], p: [] }; computeStats();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + rnd() * 0.3, R = 300 + rnd() * 160;
    const e = spawnEnemy(pick(['blob', 'blob', 'moth', 'shroom', 'wisp', 'bramble']), Math.cos(a) * R, Math.sin(a) * R * 0.8, { demo: true });
    e.home = a; e.R = R;
  }
  for (let i = 0; i < 26; i++) G.gems.push({ x: rr(-420, 420), y: rr(-300, 300), v: 1, mag: true, sp: 0, ph: rnd() * TAU, drift: true });
  G.player.ang = 0; G.player.x = 92; G.player.y = 0;
  Music.intensity = 0;
}
function updateMenu(dt) {
  G.t += dt; G.menuT += dt;
  const side = typeof View !== 'undefined' && View.cssH < 520 && View.cssW > View.cssH * 1.3;
  G.cam.x += ((side ? -G.vw * 0.24 : 0) - G.cam.x) * Math.min(1, dt * 4);
  const p = G.player;
  p.ang = (p.ang || 0) + dt * 1.9;
  const R = 84 + Math.sin(G.menuT * 0.37) * 10;
  const nx = Math.cos(p.ang) * R, ny = Math.sin(p.ang) * R * 0.85;
  p.vx = (nx - p.x) / Math.max(dt, 1e-4); p.vy = (ny - p.y) / Math.max(dt, 1e-4);
  p.face = p.vx > 0 ? 1 : -1; p.moving = true; p.walk += dt * 13;
  p.x = nx; p.y = ny;
  updateTrail(dt);
  let alive = 0;
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i];
    if (e.dead) { removeAt(G.enemies, i); continue; }
    alive++;
    const dx = -e.x, dy = -e.y, d = Math.hypot(dx, dy) || 1;
    e.face = dx > 0 ? 1 : -1;
    const sp = d > 40 ? 26 : 0;
    e.x += dx / d * sp * dt + Math.sin(G.t + e.ph) * 6 * dt; e.y += dy / d * sp * dt;
    if (e.flash > 0) e.flash -= dt;
  }
  if (alive < 9 && rnd() < dt * 1.2) {
    const a = rnd() * TAU, r = 330 + rnd() * 120;
    spawnEnemy(pick(['blob', 'blob', 'moth', 'shroom', 'wisp', 'bramble']), Math.cos(a) * r, Math.sin(a) * r * 0.75, { demo: true });
  }
  while (G.groves.length > 3) removeGrove(G.groves[0]);
  updateGroves(dt);
  updateWild(dt);
  for (const g of G.gems) { g.x += Math.sin(G.t * 0.5 + g.ph) * 8 * dt; g.y += Math.cos(G.t * 0.4 + g.ph * 1.3) * 6 * dt - 2 * dt; if (g.y < -320) g.y = 320; }
  updateZones(dt);
  updateParts(dt);
}

// ---- autopilot (used by automated tests) ----
function botMove(dt) {
  if (G.forceMove) return G.forceMove(dt);
  const p = G.player, sk = G.botSkill;
  G.botT = (G.botT || 0) - dt;
  if (G.botT > 0 && G.botV) return G.botV;
  G.botT = sk >= 1 ? 0 : 0.15;
  let fx = 0, fy = 0, dfx = 0, dfy = 0, bdx = 0, bdy = 0;
  const near = 26 + 40 * sk;
  for (const e of G.enemies) {
    if (e.dead) continue;
    const big = e.boss || e.elite || e.d.heavy;
    const dx = p.x - e.x, dy = p.y - e.y, R = e.boss ? e.r + 46 : near + e.r + (big ? 14 : 0), d2 = dx * dx + dy * dy;
    if (d2 > R * R) continue;
    const d = Math.sqrt(d2) || 1, w = ((R - d) / R) * (e.boss ? 3 : 1.2) / d;
    fx += dx * w; fy += dy * w;
    if (big && !e.boss) { dfx += dx * w; dfy += dy * w; }
    if (e.boss) { const q = e.r + p.r + 6; if (d < q) { bdx += dx / d * (q - d) / q * 3; bdy += dy / d * (q - d) / q * 3; } }
  }
  for (const b of G.eprojs) {
    const dx = p.x - b.x, dy = p.y - b.y, d2 = dx * dx + dy * dy, R = 30 + 50 * sk;
    if (d2 > R * R || b.vx * dx + b.vy * dy < 0) continue;
    const d = Math.sqrt(d2) || 1, w = 2.5 * sk * ((R - d) / R) / d;
    fx += dx * w; fy += dy * w; dfx += dx * w; dfy += dy * w;
  }
  for (const b of G.bpools) {
    if (!b.dmg && POOL[b.kind].slow > 0.6) continue;
    const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
    if (d < b.r + 26) { const ax = (dx / d) * 3 * (0.4 + 0.6 * sk), ay = (dy / d) * 3 * (0.4 + 0.6 * sk); fx += ax; fy += ay; dfx += ax / 8; dfy += ay / 8; }
  }
  for (const f of G.fx) {
    if (f.k !== 'tele' && f.k !== 'line') continue;
    const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1;
    let ax = 0, ay = 0;
    if (f.k === 'tele' && d < f.r + 30) { ax = (dx / d) * 4 * (0.4 + 0.6 * sk); ay = (dy / d) * 4 * (0.4 + 0.6 * sk); }
    if (f.k === 'line' && d < f.len) { const nx = -Math.sin(f.a), ny = Math.cos(f.a), side = dx * nx + dy * ny; if (Math.abs(side) < f.w + 30) { ax = nx * Math.sign(side || 1) * 4 * sk; ay = ny * Math.sign(side || 1) * 4 * sk; } }
    fx += ax; fy += ay; dfx += ax / 8; dfy += ay / 8;
  }
  // decide whether to loop this stretch (casual players loop less consistently)
  G.botLoopT = (G.botLoopT || 0) - dt;
  if (G.botLoopT <= 0) { G.botLoopT = 3 + rnd() * 3; G.botLooping = rnd() < (G.botLoopRate !== undefined ? G.botLoopRate : 0.35 + 0.6 * sk); }
  const maxR = (trailLife() * 135 * G.stats.speed) / TAU * 0.78;
  let C = null, R = 0;
  const boss = G.bosses.find((b) => !b.dead && Math.hypot(b.x - p.x, b.y - p.y) < 420);
  if (G.run && G.botBlooms !== G.run.blooms) { G.botBlooms = G.run.blooms; G.botC = null; }
  if (G.botLooping) {
    const busy = boss && boss.ai && (boss.ai.mode === 'slam' || boss.ai.mode === 'dashWind' || boss.ai.mode === 'dash');
    if (boss && !busy) {
      if (!G.botC || !G.botC.boss || G.t - G.botC.t > 4) { const ux = boss.x - p.x, uy = boss.y - p.y, ul = Math.hypot(ux, uy) || 1, rr2 = clamp(maxR, 40, 130), sd = G.botDir || 1; G.botC = { x: p.x - uy / ul * rr2 * sd, y: p.y + ux / ul * rr2 * sd, R: rr2, t: G.t, boss: true }; }
      C = G.botC; R = G.botC.R;
      if (boss.ai && boss.ai.mode === 'rest') { dfx *= 0.25; dfy *= 0.25; }
    } else if (boss) { C = null; G.botC = null; }
    else {
      // kite and wrap: run an arc so the horde bunches up, then circle the clump
      if (G.botC && G.t - G.botC.t > 4.5) G.botC = null;
      if (!G.botC) {
        G.botGather = (G.botGather || 0) + dt;
        let sx = 0, sy = 0, n = 0, far = 0;
        for (const e of G.enemies) { if (e.dead || e.boss) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < 170) { sx += e.x; sy += e.y; n++; if (d > far) far = d; } }
        let lc = n >= 5 && G.botGather > 1.5 ? botLitCenter(sx / n, sy / n) : null;
        // nothing to circle for a while: loop open ground in the light anyway, so something grows there
        if (!lc && G.botGather > 12 && totemsOn() && pocketAt(p.x, p.y, 90)) lc = botLitCenter(p.x + (n ? (sx / n - p.x) * 0.5 : 0), p.y + (n ? (sy / n - p.y) * 0.5 : 0));
        if (lc) {
          const cx = lc.x, cy = lc.y, d = Math.hypot(cx - p.x, cy - p.y), rr2 = clamp(Math.max(d, 45), 45, maxR);
          G.botC = { x: p.x + (cx - p.x) / (d || 1) * rr2, y: p.y + (cy - p.y) / (d || 1) * rr2, R: rr2, t: G.t };
          G.botGather = 0;
        }
      }
      if (G.botC) {
        C = G.botC; R = G.botC.R;
      }
    }
  } else G.botC = null;
  let mx, my;
  if (C) {
    const dx = p.x - C.x, dy = p.y - C.y, d = Math.hypot(dx, dy) || 1;
    const dir = G.botDir || (G.botDir = rnd() < 0.5 ? 1 : -1);
    const rc = clamp((R - d) / R, -1, 1);
    let cfx = 0, cfy = 0;
    for (const e of G.enemies) {
      if (e.dead || e.boss) continue;
      const ex = p.x - e.x, ey = p.y - e.y, q = e.r + p.r + 8, e2 = ex * ex + ey * ey;
      if (e2 < q * q) { const el = Math.sqrt(e2) || 1; cfx += ex / el * (q - el) / q; cfy += ey / el * (q - el) / q; }
    }
    const bfx = dfx * 30 * sk + bdx, bfy = dfy * 30 * sk + bdy;
    mx = (-dy / d) * dir + (dx / d) * rc * 1.6 + cfx * 1.2 * sk + bfx;
    my = (dx / d) * dir + (dy / d) * rc * 1.6 + cfy * 1.2 * sk + bfy;
  } else {
    let tx = 0, ty = 0, best = -1;
    for (const k of G.picks) { const d = Math.hypot(k.x - p.x, k.y - p.y); const sc = (k.k === 'chest' ? 40 : 3) / (d + 40); if (d < 600 && sc > best) { best = sc; tx = k.x - p.x; ty = k.y - p.y; } }
    for (let i = 0; i < G.gems.length; i++) { const g = G.gems[i]; const d = Math.hypot(g.x - p.x, g.y - p.y); const sc = (1 + Math.log(g.v)) / (d + 40); if (d < 700 && sc > best) { best = sc; tx = g.x - p.x; ty = g.y - p.y; } }
    const tl = Math.hypot(tx, ty) || 1, danger = Math.hypot(fx, fy);
    const pull = best > 0 ? (danger > 0.03 ? 0.45 : 1) * (0.5 + 0.5 * sk) : 0;
    mx = fx * 50 + (tx / tl) * pull - fy * 25 * sk; my = fy * 50 + (ty / tl) * pull + fx * 25 * sk;
    // players who know the wildwood fight inside their groves
    if (G.botGrove !== false) {
      let gb = null, gd = 520;
      for (const g of G.groves) { const d = Math.hypot(g.cx - p.x, g.cy - p.y) - g.R * 0.5; if (d < gd) { gd = d; gb = g; } }
      if (gb && G.pg !== gb) { const dx = gb.cx - p.x, dy = gb.cy - p.y, dl = Math.hypot(dx, dy) || 1; mx += dx / dl * 0.55 * sk; my += dy / dl * 0.55 * sk; }
    }
    // bots carry totems to the edge of their light, fight inside pockets, and defend a totem under attack
    const bt = botTotems(p, sk); if (bt) { mx += bt.x; my += bt.y; }
    // bots that play wild cards walk over to a wild stone when it is calm enough
    if (G.botCards && !G.wc && !boss) { const st = G.stones.find((q) => !q.used && Math.hypot(q.x - p.x, q.y - p.y) < 800); if (st) { const dx = st.x - p.x, dy = st.y - p.y, dl = Math.hypot(dx, dy) || 1; mx += dx / dl * 0.9; my += dy / dl * 0.9; } }
    if (Math.hypot(mx, my) < 0.15) { const a = G.t * 0.35; mx = Math.cos(a); my = Math.sin(a); }
    // a lost rare friend: walk over and loop a grove around it
    const fr = G.run && G.run.fr && G.run.fr.ref;
    if (fr && fr.lost && fr.state !== 'carried' && G.botFriends !== false) { const dx = fr.x - p.x, dy = fr.y - p.y, dl = Math.hypot(dx, dy) || 1; if (dl < 70 && !G.botC) { G.botC = { x: fr.x, y: fr.y, R: 70, t: G.t }; G.botLooping = true; } else { mx += dx / dl * 1.1; my += dy / dl * 1.1; } }
  }
  if (G.area) { const k = areaK(p.x, p.y, 0); if (k > 0.8) { const w = (k - 0.8) * 9; mx -= (p.x / G.area.rx) * w; my -= (p.y / G.area.ry) * w; } }
  if (sk < 1) { mx += (rnd() - 0.5) * 0.5; my += (rnd() - 0.5) * 0.5; }
  const l = Math.hypot(mx, my) || 1;
  G.botV = { x: mx / l, y: my / l };
  return G.botV;
}
function botChoose(cs) {
  const ownedW = new Set(G.inv.w.map((w) => w.id));
  let best = cs[0], bs = -1e9;
  for (const c of cs) {
    let s = rnd() * 2;
    if (c.k === 'w') { s += c.lv === 1 ? (G.inv.w.length < 4 ? 6 : 1) : 4 + c.lv; }
    if (c.k === 'p') { const pairs = G.inv.w.some((w) => WEAPONS[w.id].pair === c.id); s += pairs ? 5 : 2; if (c.id === 'twin') s += 4; if (c.id === 'fur' || c.id === 'fang') s += 1; if (c.id === 'wick') s += 3; if (c.id === 'bright') s += 2; }
    if (c.over) s = rnd() * 2 + (c.k === 'w' ? 5 : 3.5);
    if (c.k === 'heal') s = G.player.hp < G.stats.maxHp * 0.6 ? 10 : 0;
    if (c.k === 'u') s = 12;
    if (c.k === 'a') s = 11;
    if (c.r) s += c.r * 2;
    if (ownedW.size === 0) s += 0;
    if (s > bs) { bs = s; best = c; }
  }
  return best;
}
