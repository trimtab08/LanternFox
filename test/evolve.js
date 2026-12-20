// spirit evolutions at the Heart Tree: price, perks, persistence, the prompt and the look
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);

  // 1) it is expensive: well over six typical nights of moonpetals for the first form
  let r = await run(() => { const L = __lf, out = []; for (let i = 0; i < 6; i++) { L.Save.d.petals = 0; L.Save.d.up = {}; L.sim(60, { seed: 7100 + i * 13, skill: 0.6, endless: false }); while (L.G.state === 'play' && L.G.t < 900) L.sim(60, { start: false, skill: 0.6, endless: false }); if (L.G.state === 'play') L.endRun(L.G.won); out.push(L.Save.d.petals); } L.stopTest(); return { six: out.reduce((a, b) => a + b, 0), costs: L.EVO_COST }; });
  ok(r.six * 1.3 < r.costs[0], `six nights earn ${r.six} moonpetals; the first evolution costs ${r.costs[0]}`);
  ok(r.costs.every((c, i) => i === 0 || c > r.costs[i - 1] * 2), `each form costs more than twice the last (${r.costs.join(' → ')})`);

  // 2) not enough moonpetals, no evolution; with enough, the price is paid
  r = await run(() => { const L = __lf, c = L.EVO_COST[0]; L.Save.d.chars = ['kit']; L.Save.d.sel = 'kit'; L.Save.d.evo = {}; L.Save.d.quests.spirit1 = 1; L.Save.d.petals = c - 1; const a = L.evolveCritter('kit'); const sa = L.evoStage('kit'); L.Save.d.petals = c + 500; const b = L.evolveCritter('kit'); return { a, sa, b, s: L.evoStage('kit'), left: L.Save.d.petals, name: L.evoName('kit'), c }; });
  ok(!r.a && r.sa === 0, 'you cannot evolve without the moonpetals');
  ok(r.b && r.s === 1 && r.left === 500 && r.name === 'Ember Fox', `paying ${r.c} evolves Kit into the ${r.name}`);
  r = await run(() => { const L = __lf; L.Save.d.petals = 1e7; const a = L.evolveCritter('pip'); return { a, pip: L.evoStage('pip') }; });
  ok(!r.a && r.pip === 0, 'a critter you have not unlocked cannot be evolved');

  // 3) perks go into the night
  const stats = (st) => run((st) => { const L = __lf; L.Save.d.evo = { kit: st }; L.Save.d.up = {}; L.Save.d.sanct = undefined; L.sim(0.05, { seed: 3, skill: 0 }); const G = L.G; L.stopTest(); return { might: G.stats.might, hp: G.stats.maxHp, armor: G.stats.armor, lv: G.inv.w[0].lv, rev: G.player.revives, xp: G.xpBonus }; }, st);
  const s0 = await stats(0), s1 = await stats(1), s2 = await stats(2), s3 = await stats(3), s4 = await stats(4);
  ok(s1.might > s0.might + 0.07 && s1.hp > s0.hp, `form 1: more damage and health (×${s0.might.toFixed(2)} → ×${s1.might.toFixed(2)}, ${s0.hp} → ${s1.hp} hp)`);
  ok(s2.lv === 2 && s1.lv === 1 && s2.armor === s1.armor + 1 && s2.xp > s1.xp, 'form 2: signature weapon starts at level 2, +1 armor, more experience');
  // Kit's line is three evolutions (Dec 19): a save at "form 4" reads as form 3. Form 4 still exists for the others
  ok(s3.might > s2.might + 0.12 && s4.might === s3.might && s4.rev === s3.rev && s4.hp === s3.hp, `Kit's third form: its own +10% damage grows by half (×${s2.might.toFixed(2)} → ×${s3.might.toFixed(2)}); "form 4" in an older save plays as form 3`);
  r = await run(() => { const L = __lf; L.Save.d.evo = { pip: 2 }; const p2 = L.evoPerks('pip'); L.Save.d.evo = { pip: 3 }; const p3 = L.evoPerks('pip'); L.Save.d.evo = { pip: 4 }; const p4 = L.evoPerks('pip'); L.Save.d.evo = {}; return { p2, p3, p4 }; });
  ok(r.p3.modK === 1.5 && r.p3.might > r.p2.might + 0.07 && r.p4.modK === 2 && r.p4.revive === 1 && r.p4.hp > r.p3.hp, `forms 3 and 4 (the other critters): own bonus ×${r.p3.modK} then ×${r.p4.modK}, +8% damage, a revive every night, more health`);

  // 4) the Heart Tree's roots open the evolution panel; evolving needs a second tap; it lasts
  r = await run(() => {
    const L = __lf, G = L.G; L.Save.d.evo = {}; L.Save.d.petals = L.EVO_COST[0] + 1000; L.Save.write(); L.enterHub(); L.UI.hubShow(); G.testMode = true;
    G.player.x = __lf.HEART_T.x; G.player.y = __lf.HEART_T.y + 10; L.hsteps(2); const near = G.hub.near && G.hub.near.id; L.hubInteract(); const tree = G.state;
    G.player.x = 0; G.player.y = 70; L.ksteps(3); L.hubInteract(); document.querySelector('#visit [data-act="kitEvolve"]').click(); const cur = L.UI.cur;
    const btn = () => document.querySelector('#eBody .estep.next .btn');
    btn().click(); const after1 = L.evoStage('kit'), label = btn().textContent; btn().click();
    const after2 = L.evoStage('kit'), back = L.UI.cur;
    L.Save.load && L.Save.load(); return { near, tree, cur, after1, label, after2, back, saved: JSON.parse(localStorage.getItem('lanternfox.save.v2')).evo.kit, petals: L.Save.d.petals };
  });
  ok(r.near === 'heart' && r.tree === 'spirit' && r.cur === 'evolve', 'the Heart Tree leads to the Spirit Realm, and Hoshiko opens the evolutions');
  ok(r.after1 === 0 && /again/i.test(r.label) && r.after2 === 1 && r.back === 'visit', 'the first tap asks you to confirm; the second evolves and returns to Hoshiko');
  ok(r.saved === 1 && r.petals === 1000, 'the evolution is saved and the moonpetals are spent');

  // 5) it shows: the select screen and the critter's look
  r = await run(() => { const L = __lf; L.UI.select(); const t = document.querySelector('#critters .crit[data-id="kit"] .cs').textContent; L.UI.back(); return t; });
  ok(/Ember Fox/.test(r), `critter select shows the new form (${r.trim()})`);
  await run(() => { const L = __lf, G = L.G; L.Save.d.evo = { kit: 4 }; G.testMode = false; G.player.x = 0; G.player.y = 160; G.cam.x = 0; G.cam.y = 120; L.UI.hubShow(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/evo_hub.png', clip: { x: 520, y: 220, width: 240, height: 200 } });
  await run(() => { __lf.UI.evolve('kit'); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/evo_panel.png' });

  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
