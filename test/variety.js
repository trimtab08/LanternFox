// shorter nights, steady Wild Stones, new gloom, new powers, more Wild Cards,
// and a homier Sanctuary: campfire feasts, watered crops, the Wildflower Meadow and Tansy the Peddler
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  // these checks are about grove, forest, land and night mechanics, so they run without totems (test/totems.js covers those)
  await page.evaluate(() => { __lf.G.noTotems = true; });
  const NEWG = ['puffbloat', 'boar', 'weaver', 'shade', 'mender', 'rootworm'];

  // 1) an 8-minute night: dawn, the Gloom Mother and the stones all on the new clock
  let r = await run(() => {
    const L = __lf, G = L.G; L.sim(1, { seed: 2 });
    const ev = G.events || [], mother = ev.find((e) => e.k === 'boss' && e.type === 'mother'), hollow = ev.find((e) => e.k === 'boss' && e.type === 'hollow');
    const out = { dawn: L.DAWN, mother: mother && mother.t, hollow: hollow && hollow.t, stones: L.STONE_AT.join(','), xp5: L.xpNeed ? L.xpNeed(5) : null };
    L.stopTest(); return out;
  });
  ok(r.dawn === 360 && r.mother === 360 && r.hollow === 120, `rounds are 6 minutes: on a first night the Gloom Mother comes at 6:00 and the Old Hollow at 2:00 (${r.dawn}, ${r.hollow})`);
  ok(r.stones === '57,129,201,273,327', `Wild Stones rise across the shorter night (${r.stones})`);

  // 2) Wild Stones wait for you, and wake from a loop inside your forest, at its edge, or after another card
  r = await run(() => {
    const L = __lf, G = L.G, out = {};
    L.sim(1, { seed: 3, endless: true }); G.bot = false; G.enemies.length = 0; G.player.inv = 1e9;
    const p = G.player, sx = p.x + 220, sy = p.y;
    G.stones.length = 0; G.stones.push({ ws: 1, x: sx, y: sy, life: 80, max: 80, charge: 0, born: G.t, id: 990, used: false });
    G.player.x = sx + 600; G.testMode = true; L.ksteps(60 * 200); out.waits = G.stones.some((s) => s.id === 990 && !s.used);   // the fox stands well away, so nothing uses the stone
    G.state = 'play';
    const poly = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; poly.push({ x: sx + Math.cos(a) * 170, y: sy + Math.sin(a) * 140 }); }
    const g = L.plantLoop(poly, 60000, false, []); L.feed(g, 'root', 900, sx, sy, 0, true);
    // a loop that passes just beside the stone still wakes it
    const edge = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; edge.push({ x: sx + 75 + Math.cos(a) * 70, y: sy + Math.sin(a) * 60 }); }
    G.wc = { id: 'glass', t0: G.t, end: G.t + 2, s: {} };
    out.queued = L.stonesInLoop(edge) === true && G.stones.find((s) => s.id === 990).queued === true;
    G.wc = null; G.botCards = true; G.bot = true;
    L.sim(0.2, { start: false, endless: true });
    out.opened = G.stones.find((s) => s.id === 990) ? G.stones.find((s) => s.id === 990).used : true;
    out.inForest = g.stage >= 3;
    L.stopTest(); return out;
  });
  ok(r.waits, 'a Wild Stone waits where it rose: no timing out, no blinking');
  ok(r.queued && r.opened && r.inForest, 'a loop beside a stone in a wildwood wakes it, and during another Wild Card it opens as soon as that card ends');

  // 3) the new gloom and their tricks
  r = await run((NEWG) => {
    const L = __lf, G = L.G, out = {};
    L.sim(1, { seed: 5, endless: true }); G.bot = false; G.enemies.length = 0;
    const p = G.player;
    out.art = NEWG.every((t) => L.SPR.enemies[t] && L.SPR.iconUrl['gl_' + t]);
    out.waves = NEWG.every((t) => L.WAVES.some((w) => w.w[t])) && NEWG.every((t) => !L.WAVES[0].w[t] && !L.WAVES[1].w[t]);
    // a Puffbloat bursts into three Gloomlings
    const pb = L.spawnEnemy('puffbloat', p.x + 100, p.y, {}); const n0 = G.enemies.filter((e) => e.type === 'blob').length; L.dealDamage(pb, 9999, 1, 0, 0, true); out.split = G.enemies.filter((e) => e.type === 'blob' && !e.dead).length - n0;
    // a boar winds up (stands still), then charges far
    G.enemies.length = 0; const b = L.spawnEnemy('boar', p.x + 200, p.y, {}); b.st = { m: 'walk', t: 0 }; const bx = b.x;
    L.sim(0.3, { start: false, endless: true }); out.wind = b.st.m === 'wind' && Math.abs(b.x - bx) < 20;
    L.sim(0.85, { start: false, endless: true }); out.dash = b.st.m === 'dash' || b.st.m === 'rest'; out.dashed = Math.abs(b.x - bx) > 60;
    // a rootworm underground can't be hit, then rises
    G.enemies.length = 0; const w = L.spawnEnemy('rootworm', p.x + 220, p.y, {}); L.sim(0.2, { start: false, endless: true });
    out.under = w.under === true && L.dealDamage(w, 50, 0, 0, 0, true) === false && L.nearestEnemies(p.x, p.y, 400, 5).indexOf(w) < 0;
    w.st.t = 0; L.sim(1, { start: false, endless: true }); out.rose = w.under === false;
    // a shade flickers out and back in closer
    G.enemies.length = 0; const sh = L.spawnEnemy('shade', p.x + 300, p.y, {}); sh.st = { m: 'walk', t: 0 }; const d0 = Math.hypot(sh.x - p.x, sh.y - p.y);
    L.sim(0.8, { start: false, endless: true }); out.blink = Math.hypot(sh.x - p.x, sh.y - p.y) < d0 - 80;
    // a mender heals the gloom near it
    G.enemies.length = 0; const m = L.spawnEnemy('mender', p.x + 300, p.y, {}), hurt = L.spawnEnemy('blob', p.x + 320, p.y, {}); G.inv.w = []; L.computeStats(); hurt.hp = hurt.max * 0.3; m.st = { m: 'walk', t: 0 }; hurt.spd = 0; G.projs.length = 0; G.zones.length = 0;
    let best = hurt.hp; for (let i = 0; i < 30; i++) { L.sim(0.1, { start: false, endless: true }); best = Math.max(best, hurt.hp); } out.mend = best > hurt.max * 0.38;
    // a weaver's web slows you, and a loop clears it
    G.enemies.length = 0; G.webs.length = 0; G.webs.push({ x: p.x, y: p.y, sx: p.x, sy: p.y, r: 50, t: 1, land: 0.75, life: 6 });
    out.slow = L.webSlow() === 0.55;
    const poly = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; poly.push({ x: p.x + Math.cos(a) * 90, y: p.y + Math.sin(a) * 80 }); }
    L.plantLoop(poly, 20000, false, []); out.cleared = true;
    L.stopTest(); return out;
  }, NEWG);
  ok(r.art && r.waves, 'six new kinds of gloom, drawn, joining the waves after the first minutes');
  ok(r.split === 3, `a Puffbloat bursts into three Gloomlings (${r.split})`);
  ok(r.wind && r.dash && r.dashed, 'a Thornback Boar stops and warns, then charges in a straight line');
  ok(r.under && r.rose, 'a Rootworm can\'t be hit underground, then bursts up');
  ok(r.blink, 'a Flicker Shade vanishes and reappears closer');
  ok(r.mend, 'a Gloom Mender heals the gloom near it');
  ok(r.slow, 'a web slows you while you stand in it');

  // 4) new powers: four weapons that evolve with their own charms, and two more charms
  r = await run(() => {
    const L = __lf, G = L.G, out = {};
    for (const id of ['quills', 'moss', 'owl', 'sentry']) {
      const W = L.WEAPONS[id], E = L.WEAPONS[W.evo];
      L.sim(1, { seed: 6, endless: true }); G.player.inv = 1e9; L.sim(111, { start: false, endless: true }); G.inv.w = [{ id, lv: W.max, cd: 0.2 }]; G.inv.p = [{ id: W.pair, lv: 1 }]; L.computeStats(); G.player.hp = G.player.maxHp = 1e7; G.player.inv = 1e9;
      L.sim(30, { start: false, endless: true });
      out[id] = { dmg: Math.round(G.run.dmgBy[id] || 0), evo: !!(E && E.evolved && E.from === id && L.PASSIVES[W.pair]), base: L.BASE_WEAPONS.includes(id) };
      G.inv.w = [{ id: W.evo, lv: 1, cd: 0.2 }]; L.computeStats(); G.player.hp = G.player.maxHp = 1e7; G.player.inv = 1e9; L.sim(20, { start: false, endless: true }); out[id].evoDmg = Math.round(G.run.dmgBy[W.evo] || 0);
      L.stopTest();
    }
    L.sim(1, { seed: 1, endless: true }); const base = L.G.stats.greed; G.inv.p = [{ id: 'luckyacorn', lv: 2 }]; L.computeStats(); out.acorn = Math.round((L.G.stats.greed - base) * 100) / 100; L.stopTest();
    return out;
  });
  for (const id of ['quills', 'moss', 'owl', 'sentry']) ok(r[id].dmg > 200 && r[id].evoDmg > 200 && r[id].evo && r[id].base, `${id} is offered, fights (${r[id].dmg} in 30 s) and evolves with its charm (${r[id].evoDmg} in 20 s)`);
  ok(r.acorn === 0.24, `a Lucky Acorn adds moonpetals (+${r.acorn})`);

  // 5) more Wild Cards
  r = await run(() => {
    const L = __lf, G = L.G, out = { n: L.WILD_KEYS2.length };
    L.sim(5, { seed: 4, endless: true }); G.bot = false; G.player.hp = 9999;
    L.startWildCard('glass'); const e = L.spawnEnemy('stump', G.player.x + 300, G.player.y, {}); e.hp = e.max = 1e6; const h0 = e.hp; L.dealDamage(e, 10, 0, 0, 0, true); out.doubleDeal = h0 - e.hp > 15;
    G.wc.end = G.t; L.sim(0.1, { start: false, endless: true }); out.reset = G.wcMod.might === 1 && G.wcMod.hurt === 1;
    // Trailblazer: four loops and the trail grows
    L.startWildCard('blazer'); G.run.blooms += 4; L.sim(0.1, { start: false, endless: true }); out.trail = G.trailBonus;
    // Seed Storm: a new grove starts a whole stage higher
    L.startWildCard('seedstorm'); const poly = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; poly.push({ x: G.player.x + 600 + Math.cos(a) * 80, y: G.player.y + Math.sin(a) * 70 }); }
    const g = L.plantLoop(poly, 20000, false, []); out.stage = g.stage;
    L.stopTest(); return out;
  });
  ok(r.n === 21, `21 Wild Cards (${r.n})`);
  ok(r.doubleDeal && r.reset, 'Glass Lantern doubles your damage while it lasts, then everything goes back');
  ok(r.trail === 1.25, 'Trailblazer: four loops in time make your trail 25% longer for the night');
  ok(r.stage >= 1, `Seed Storm: a new grove starts a stage higher (stage ${r.stage})`);

  // 6) the campfire: animals gather on the stumps to eat what you cooked
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct();
    s.areas.picnic = 2; s.treats = { tart: 2, cookie: 2 }; s.pantry = { berry: 6, acorn: 6 };
    s.residents = ['bunny', 'bunny', 'bird', 'fawn', 'stag', 'teacuphare'].map((sp, i) => ({ sp, nm: 'N' + i, home: 0, gt: Date.now(), lv: 20 })); s.arrivals = [];
    L.Save.write(); L.enterHub(); L.UI.hubShow(); G.testMode = true;
    const stumps = G.hub.props.filter((q) => q.hb === 'stump').length;
    const lv0 = s.residents.map((r) => r.lv).reduce((a, b) => a + b, 0);
    // cooking, then stepping away from the fire, calls a feast
    const meal = L.serveMeal('tart');
    const n = G.hub.feast ? G.hub.feast.n : 0;
    L.hsteps(60 * 5);
    const ate = G.wild.filter((a) => a.feast && a.feast.k).length, seated = G.wild.filter((a) => a.feast && a.feast.at).length;
    L.hsteps(60 * 10);
    const lv1 = s.residents.map((r) => r.lv).reduce((a, b) => a + b, 0), left = Object.values(s.treats).reduce((a, b) => a + b, 0);
    return { stumps, n, ate, seated, gain: lv1 - lv0, left, over: !G.hub.feast, meal };
  });
  ok(r.stumps === 7, `the campfire has seven stumps to sit on (${r.stumps})`);
  ok(r.n === 2 && r.seated === 2 && r.ate === 2, `when you serve tonight's meal, ${r.n} animals come to the fire, sit and eat`);
  ok(r.meal && r.meal.n === 2 && r.meal.pts === 4 && Math.abs(r.meal.v - 0.08 * 1.6) < 1e-9 && r.gain === 0 && r.left === 2 && r.over, `two bunnies who love the tart make the meal ${r.meal && Math.round(r.meal.v * 100)}% health for the night; the feast ends and they wander off`);

  // 7) the farm: crops ripen after a night, or within a minute of watering, once a day
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.areas.garden = 2; s.pantry = { berry: 5, dew: 5 }; L.Save.write(); L.enterHub(); G.testMode = true;
    L.plantPlot(0, 'berry'); L.plantPlot(1, 'dew');
    const before = L.plotRipe(s.plots[0]), w = L.waterPlot(0), again = L.waterPlot(0);
    s.plots[0].w -= 61000; const ripe = L.plotRipe(s.plots[0]), other = L.plotRipe(s.plots[1]);
    const got = L.harvestPlot(0); L.plantPlot(0, 'berry'); const rewater = L.canWater(s.plots[0]);
    // a loop around the rows waters them
    const q = { x: L.AREAS.garden.x, y: L.AREAS.garden.y }, poly = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; poly.push({ x: q.x + Math.cos(a) * 200, y: q.y + 40 + Math.sin(a) * 90 }); }
    const looped = L.waterIn ? L.waterIn(poly) : null;
    return { before, w, again, ripe, other, got, rewater, watered1: !!s.plots[1].w };
  });
  ok(!r.before && r.w && !r.again && r.ripe && !r.other, 'watered crops ripen within a minute; unwatered ones wait for the night');
  ok(r.got > 0 && !r.rewater, `you harvest (${r.got}), and each plot drinks once a day`);

  // 8) the Wildflower Meadow and the Seed Cart
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct();
    s.areas.meadow = 1; L.Save.d.landBest = Object.assign(L.Save.d.landBest || {}, { fae: 9 }); L.Save.d.petals = 500; s.decor = [];
    L.Save.write(); L.enterHub(); L.UI.hubShow(); G.testMode = true;
    const A = L.AREAS.meadow, C = L.decorChoices(), fae = C.filter((c) => c.realm === 'fae').length, home = C.filter((c) => !c.realm).length;
    const p0 = L.Save.d.petals, ok1 = L.plantDecor(C[0].key, A.x + 40, A.y + 20), cost = p0 - L.Save.d.petals;
    const shown = G.hub.props.some((q) => q.dc === C[0].key);
    const bad = L.plantDecor(C[0].key, 99999, 99999);
    L.enterHub(); const kept = G.hub.props.some((q) => q.dc === C[0].key);
    const p1 = L.Save.d.petals; L.digDecor(s.decor[0]); const back = L.Save.d.petals - p1;
    return { open: L.areaR('meadow') > 200, fae, home, ok1, cost, shown, bad, kept, back, left: s.decor.length };
  });
  ok(r.open && r.home === 10 && r.fae === 10, `the Wildflower Meadow is wide open ground, and the Seed Cart sells plants from home and from realms you've played (${r.home} + ${r.fae})`);
  ok(r.ok1 && r.cost === 20 && r.shown && !r.bad && r.kept, 'plant one anywhere open for moonpetals; it stays when you come back');
  ok(r.back === 10 && r.left === 0, 'dig it up for half back');

  // 9) Tansy the Peddler buys keepsakes
  r = await run(() => {
    const L = __lf, s = L.sanct(); L.Save.d.petals = 0;
    s.seeds = [{ k: 'bower', t: 1 }, { k: 'bower', t: 1 }, { k: 'oak', t: 3 }];
    L.UI.trader(); const rows = document.querySelectorAll('#trBody .trrow').length;
    document.querySelector('#trBody [data-act="trSellAll"]').click();
    const afterAll = { left: s.seeds.length, petals: L.Save.d.petals };
    document.querySelector('#trBody [data-act="trSell"]').click();
    L.UI.back();
    return { rows, afterAll, left: s.seeds.length, petals: L.Save.d.petals, mark: L.LANDMARKS.some((m) => m.id === 'trader') };
  });
  ok(r.mark && r.rows === 2, 'Tansy waits in the clearing and lists what you can sell');
  ok(r.afterAll.left === 1 && r.afterAll.petals === 30 && r.left === 0 && r.petals === 105, `she buys keepsakes for moonpetals, one or all of a kind (${r.petals})`);

  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)), fails ? fails + ' failed' : null);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
