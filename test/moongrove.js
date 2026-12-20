// the Moonwell grove: the portal, the starting light, totems from forest milestones, stat points and the Den, soils and
// loops, growing groves with moonpetals, animals moving in from the Moonwell, saving, and the save wipe
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const ring = (x, y, r) => `(() => { const p = []; for (let i = 0; i < 14; i++) p.push({ x: ${x} + Math.cos(i / 14 * 6.283) * ${r}, y: ${y} + Math.sin(i / 14 * 6.283) * ${r} }); return p; })()`;
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 760 }, { fresh: true });
  let r = await page.evaluate(() => { const L = __lf, G = L.G; G.testMode = true; L.enterHub(); L.UI.hubShow(); L.ksteps(3); const s = L.sanct();
    const A = L.AREAS.well; G.player.x = A.x; G.player.y = A.y + 30; G.player.vx = G.player.vy = 0; L.ksteps(3); const act = G.hub.near && G.hub.near.act; L.hubInteract(); L.ksteps(2);
    return { well: s.areas.well, act, inWG: G.hub.inWG, d: Math.hypot(G.player.x - L.WG.x, G.player.y - L.WG.y), held: L.totemsHeld(), earned: L.totemsEarned(), bound: Math.round(L.wgBound()), sp: L.Save.d.sp || 0, bar: !document.getElementById('wgBar').hidden }; });
  ok(r.well === 1 && /Moonwell grove/.test(r.act) && r.inWG && r.d < 120, `the Moonwell is open from the start and takes you into the grove (${r.act})`);
  ok(r.held === 1 && r.earned === 1 && r.sp === 0 && r.bar && r.bound === 560, `you arrive with one totem, no stat points, and a grove ${r.bound} px across to begin with`);
  r = await page.evaluate(() => { const L = __lf, G = L.G, W = L.WG; const far = L.homeD(W.x + 400, W.y) > 0, near = L.homeD(W.x + 100, W.y) < 0;
    G.player.x = W.x; G.player.y = W.y + 30; L.ksteps(2); const t0 = G.hub.near && G.hub.near.id;
    G.player.x = W.x + 300; G.player.y = W.y; L.ksteps(2); const walked = Math.abs(G.player.x - W.x - 300) < 30, t1 = G.hub.near && G.hub.near.id, act = G.hub.near && G.hub.near.act; const done = L.wgPlaceTotem(); L.ksteps(2); const T = L.wg().totems[0], small = L.homeD(T.x + 150, T.y) > 0; L.ksteps(600);
    return { far, near, walked, small, t0, t1, act, done, n: L.wg().totems.length, held: L.totemsHeld(), sp: L.Save.d.sp, lit: L.homeD(T.x + 150, T.y) < 0, tx: T.x - W.x }; });
  ok(r.far && r.near && r.walked, 'the grove is dark except for a little light round the moon pool, and you can walk out into the gloom');
  ok(r.t0 === 'wgpool' && !r.t1, 'by the pool the prompt takes you home; out in the gloom nothing asks (planting is Kyu\'s work now: test/ritual.js)');
  ok(r.done && r.n === 1 && r.held === 0 && !r.sp && r.small && r.lit && r.tx > 250, 'a planted Heartseed grows a totem (no stat point), and its light widens over a few seconds');
  r = await page.evaluate(`(() => { const L = __lf, G = L.G, T = L.wg().totems[0]; const soils = L.wgSoils(); L.wg().soil = 'desert';
    const dark = L.wgLoop(${ring('T.x + 600', 'T.y', 80)}, 20000, T.x + 600, T.y); const g = L.wgLoop(${ring('T.x + 100', 'T.y', 80)}, 20106, T.x + 100, T.y);
    const more = L.wgLoop(${ring('T.x + 130', 'T.y + 20', 70)}, 15393, T.x + 130, T.y + 20);
    return { soils, dark: !!dark, wg: g && g.wg, soil: g && g.soil, stage: g && g.stage, slots: g && g.slots.length, same: more === g, n: L.wgGroves().length, homes: L.wantAnimals(g), cost: L.wgGrowCost(g) }; })()`);
  ok(r.soils[0] === 'vale' && r.soils.includes('desert') && !r.soils.includes('frost'), `soils are the lands you have unlocked (${r.soils.join(', ')})`);
  ok(!r.dark && r.wg === 1 && r.soil === 'desert' && r.stage === 0 && r.slots > 3 && r.same && r.n === 1, 'a loop in the dark plants nothing; a loop on open ground makes a grove of the chosen soil, and a loop inside it widens it');
  r = await page.evaluate(() => { const L = __lf, G = L.G, g = L.wgGroves()[0], s = L.sanct(); L.Save.d.petals = 100; const poor = L.wgGrow(g); L.Save.d.petals = 500; s.arrivals = ['bunny', 'bunny', 'mouse', 'bird', 'snail', 'fawn', 'bunny', 'mouse', 'bird', 'snail', 'fawn', 'bunny'];
    G.player.x = g.cx; G.player.y = g.cy; L.ksteps(2); const act = G.hub.near && G.hub.near.act; L.wgGrow(g); const st1 = g.stage, pet1 = L.Save.d.petals, homes1 = L.wantAnimals(g);
    L.ksteps(1500); const res = s.residents.filter((q) => q.home === g.id).length, left = s.arrivals.length, out = G.wild.filter((a) => a.home === g.id && !a.wait).length;
    const B = L.homeBuffs(); return { poor, act, st1, pet1, homes1, res, left, out, buffs: Object.keys(B) }; });
  ok(!r.poor && !r.act && r.st1 === 1 && r.pet1 === 380, 'moonpetals grow a grove a stage at a time (120 for the first), and standing in a grove asks nothing');
  ok(r.homes1 === 4 && r.res === 4 && r.left === 4 && r.out === 4, `a thicket has ${r.homes1} homes: ${r.res} animals step out of the Moonwell into it, 4 shelter at the Heart Tree, and ${r.left} wait inside`);
  ok(r.buffs.length >= 1, `a grown grove adds a bonus to every night (${r.buffs.join()})`);
  // totems from forest milestones
  r = await page.evaluate(() => { const L = __lf, st = L.Save.d.stats; const a = []; for (const f of [9999, 1e4, 1e5, 5e6, 1e8, 2.5e8]) { st.forestAll = f; L.seedMiles(); a.push(L.totemsEarned()); } st.forestAll = 1e4; L.Save.d.landM2 = { desert: 1e6 }; return { a, held: L.totemsHeld(), bound: Math.round(L.wgBound()) }; });
  ok(r.a.join() === '1,2,3,4,6,7' && r.held === 6, `a Heartseed comes at 1 ha, 10 ha, 1 km², 10 km², 100 km², then every 100 km² of forest in all (${r.a.join()})`);
  ok(r.bound === 1550, `the grove reaches further as your best forest grows (${r.bound} px at 1 km²)`);
  // the Den: stat points, twice as strong
  r = await page.evaluate(() => { const L = __lf, d = L.Save.d; d.petals = 99999; const c = L.boonCarve(0, 'might'), up1 = d.up.might; L.UI.carve(0); const txt = document.querySelector('#shop [data-id="might"]').textContent; L.UI.back();
    L.sim(1, { seed: 3, land: 'desert' }); L.stopTest(); const might = L.G.stats.might; return { c, txt, up1, sp: d.sp || 0, petals: d.petals, might }; });
  ok(r.c && /On this totem/.test(r.txt) && /12% damage/.test(r.txt) && r.up1 === 1 && r.sp === 0 && r.petals === 99999, 'the totem carries a boon you carve into it: no stat points, no moonpetals');
  ok(Math.abs(r.might - (1 + 0.1 + 0.12)) < 0.011, `each level counts double: Might level 1 gives +12% damage (${r.might.toFixed(2)} with Kit's Keen Flame)`);
  // saving
  r = await page.evaluate(() => { const L = __lf; L.enterHub(); L.Save.write(); const d = JSON.parse(localStorage.getItem('lanternfox.save.v2')); const o = d.sanct.groves.find((q) => q.wg); return { wg: o && o.wg, soil: o && o.soil, tot: d.sanct.wg.totems.length, sp: d.sp, v: d.wgV }; });
  ok(r.wg === 1 && r.soil === 'desert' && r.tot === 1 && r.v === 1, 'the grove, its soil and its totems are saved');
  await page.reload(); await page.waitForFunction(() => window.__lf && __lf.SPR && __lf.SPR.players);
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.testMode = true; L.enterHub(); L.ksteps(5); const g = L.wgGroves()[0]; return { n: L.wgGroves().length, stage: g && g.stage, soil: g && g.soil, lit: L.homeD(L.wg().totems[0].x, L.wg().totems[0].y) < 0, living: G.wild.filter((a) => g && a.home === g.id).length }; });
  ok(r.n === 1 && r.stage === 1 && r.soil === 'desert' && r.lit && r.living === 4, 'after reloading, the grove is as you left it, with its animals at home');
  // a save from before: stats and moonpetals wiped, keepsakes retired, animals into the Moonwell
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('lanternfox.save.v2')); delete d.wgV; delete d.sanct.loopV; delete d.sanct.milePaid; d.sanct.hs = 0; d.stats.wgNights = 0; d.stats.wgTask = 0; d.sanct.wg.totems.forEach((t) => delete t.b); d.up = { might: 3, hp: 2 }; d.petals = 5000; d.sp = 0; d.landM2 = { desert: 30000, ash: 5000 }; d.stats.forestAll = 0;
    d.sanct.groves.push({ id: 99, p: [[0, 300, 60, 300, 30, 350]], ess: { bloom: 3 }, life: 20, pk: 'bower', pt: 2 }); d.sanct.seeds = [{ k: 'oak', t: 1 }]; d.sanct.residents.push({ sp: 'bunny', home: 99 }); localStorage.setItem('lanternfox.save.v2', JSON.stringify(d)); });
  await page.reload(); await page.waitForFunction(() => window.__lf && __lf.SPR && __lf.SPR.players);
  r = await page.evaluate(() => { const d = __lf.Save.d, s = d.sanct; return { up: Object.keys(d.up).length, petals: d.petals, sp: d.sp, pk: s.groves.some((o) => o.pk), wgKept: s.groves.some((o) => o.wg), seeds: s.seeds.length, arr: s.arrivals.length, all: d.stats.forestAll, earned: __lf.totemsEarned() }; });
  ok(r.up === 0 && r.petals === 0 && r.sp === 0, 'an older save loses its Den upgrades and its moonpetals');
  ok(!r.pk && r.wgKept && r.seeds === 0 && r.arr >= 5, `keepsakes are gone and their animals wait in the Moonwell (${r.arr} waiting)`);
  ok(r.all === 35000 && r.earned === 2, `forest already grown counts toward Heartseeds (${r.all} m²: ${r.earned} with the totem already standing)`);
  ok(errors.filter((e) => !e.includes('ERR_FAILED')).length === 0, 'no errors ' + errors.filter((e) => !e.includes('ERR_FAILED')).slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? `\n${fails} FAILURES` : '\nall Moonwell grove checks passed');
  process.exit(fails ? 1 : 0);
})();
