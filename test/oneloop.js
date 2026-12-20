// one loop (Dec 14): Heartseeds are the only seed, totems carry their boons, the campfire serves tonight's meal
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const BASE = { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } };
(async () => {
  // ---- a new game
  let { browser, page, errors } = await open({ width: 1280, height: 720 }, { fresh: true, save: BASE });
  let r = await page.evaluate(() => { const L = __lf, G = L.G, s = L.sanct();
    const cost = [0, 1, 2, 3, 4].map((lv) => L.areaCost(lv)), hs0 = s.hs, held0 = L.totemsHeld();
    L.sim(20, { seed: 4, endless: false }); L.endRun(false); const hs1 = L.sanct().hs, sum = L.G.lastSummary || {};
    return { cost, hs0, held0, hs1, nt: !!sum.nightTotem, hsN: sum.home && sum.home.hs && sum.home.hs.n, sp: L.Save.d.sp || 0, loopV: s.loopV, note: !!s.loopNote, lvAt: [1, 2, 3, 8, 9, 10].map((l) => L.heartAt(l)) }; });
  ok(r.hs0 === 1 && r.held0 === 1 && r.loopV === 1 && !r.note, 'a new game starts with one Heartseed (the totem the grove used to give) and no notice');
  ok(r.cost.join() === '1,1,1,2,2', `a place costs 1 Heartseed to open, then 1, 1, 2, 2 to grow (${r.cost.join(', ')})`);
  ok(r.hs1 === 2 && r.hsN === 1 && !r.nt && r.sp === 0, 'a night sends home one Heartseed, and no separate totem or stat point');
  ok(r.lvAt.join() === '2,4,7,28,34,40', `the Heart Tree grows with Heartseeds planted (levels at ${r.lvAt.join(', ')})`);

  // planting: at the Heart Tree, and in the grove as a totem that carries a boon
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.testMode = true; L.enterHub(); L.UI.hubShow(); L.ksteps(3); const s = L.sanct(), d = L.Save.d;
    const lv0 = s.level, p0 = L.seedsPlanted();
    const openWell = L.plantHeartseed('glade'); /* any place but the Moonwell Glade, which the Heart Tree no longer grows */ L.ksteps(200); const hsA = s.hs, pA = L.seedsPlanted();
    L.G.hub.near = { id: 'well' }; L.wg(); G.hub.inWG = false;
    // step into the grove and plant the other seed
    const lm = { id: 'well' }; G.hub.near = lm; L.hubInteract(); L.ksteps(3); const inWG = !!G.hub.inWG;
    G.player.x = L.WG.x + 300; G.player.y = L.WG.y; const t0 = L.hubTarget(), act0 = t0 && t0.act;
    const placed = L.wgPlaceTotem(), hsB = s.hs, n = L.wg().totems.length, blank = L.blankTotems();
    const t1 = L.hubTarget(), t1id = t1 && t1.id, t1act = t1 && t1.act, bought0 = d.stats.bought || 0;
    const c1 = L.boonCarve(0, 'might'), up1 = Object.assign({}, d.up), b1 = L.wg().totems[0].b, bought1 = d.stats.bought || 0;
    const t2 = L.hubTarget();
    const c2 = L.boonCarve(0, 'hp'), up2 = Object.assign({}, d.up), bought2 = d.stats.bought || 0;
    d.up.armor = 3; const c3 = L.boonCarve(0, 'armor'), b3 = L.wg().totems[0].b; d.up.armor = 0;
    const again = L.wgPlaceTotem();
    return { lv0, p0, openWell, hsA, pA, inWG, act0, placed, hsB, n, blank, t1: t1id, t1act, c1, up1, b1, t2act: t2 && t2.act, c2, up2, c3, b3, again, lv: s.level, planted: L.seedsPlanted(), bought: [bought0, bought1, bought2], sp: d.sp || 0, carveAt: !!G.hub.carveAt }; });
  ok(r.openWell && r.hsA === 1 && r.pA === r.p0 + 1, 'a Heartseed planted at the Heart Tree opens or grows a place');
  ok(r.inWG && !r.act0 && r.placed && r.hsB === 0 && r.n === 1 && r.blank === 1 && !r.again, 'in the grove the same seed is planted as a totem (by Kyu now: test/ritual.js)');
  ok(r.t1 === 'wgcarve' && /Carve a boon/.test(r.t1act) && r.carveAt, 'the new totem asks for its boon ');
  ok(r.c1 && r.up1.might === 1 && r.b1 === 'might' && r.bought[1] === r.bought[0] + 1 && /Totem of Might/.test(r.t2act) && r.sp === 0, `carving puts the boon on the totem ("${r.t2act}")`);
  ok(r.c2 && !r.up2.might && r.up2.hp === 1 && r.bought[2] === r.bought[1], 'carving it again moves the boon: nothing is lost, nothing is gained');
  ok(!r.c3 && r.b3 === 'hp', 'a boon that is already full cannot be carved');
  ok(r.planted === r.p0 + 2 && r.lv === 1 && r.lv0 === 0, `both count as planted (${r.planted}): the Heart Tree is level ${r.lv}`);

  // the carve screen and the list of what you carry
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.testMode = false; L.UI.carve(0); const title = document.getElementById('denTitle').textContent, n = document.querySelectorAll('#shop .shopi').length, cur = document.querySelector('#shop .shopi.cur .sn');
    document.querySelector('#shop .shopi[data-id="cd"]').click(); const b = L.wg().totems[0].b, scr = L.UI.cur;
    L.UI.den(); const heads = [...document.querySelectorAll('#shop .csec h3')].map((h) => h.textContent.trim()), boon = document.querySelector('#shop .csec li b'), wallet = document.getElementById('denWallet').hidden;
    const titleBtn = !!document.querySelector('#title [data-act="den"]'); L.UI.back(); G.testMode = true;
    return { title, n, cur: cur && cur.textContent, b, scr, heads, boon: boon && boon.textContent, wallet, titleBtn, back: L.UI.cur }; });
  ok(/Carve this totem/.test(r.title) && r.n === 18 && r.cur === 'Max Health', `the carve screen lists the ${r.n} boons and marks the one on this totem`);
  ok(r.b === 'cd' && r.scr === 'hub', 'picking a boon carves it and goes straight back to the grove');
  ok(r.heads.length === 5 && /Totem boons/.test(r.heads[0]) && /meal/.test(r.heads[1]) && /Cooldown 1\/4/.test(r.boon) && r.wallet && !r.titleBtn && r.back === 'hub', `the Den lists what you carry (${r.heads.length} parts), with nothing to buy`);

  // tonight's meal
  r = await page.evaluate(() => { const L = __lf, G = L.G, s = L.sanct(), d = L.Save.d; G.testMode = true;
    s.areas.picnic = 1; s.pantry = { hip: 9, berry: 9, acorn: 2 }; s.treats = {};
    const seats = L.mealSeats();
    const pot = L.cookPot('hip', 'berry', false), afterPot = Object.assign({}, s.pantry), jam = s.treats.jam;
    const pot2 = L.cookPot('acorn', 'acorn', true), cookie = s.treats.cookie;
    // five friends at home: two bunnies (like jam), a cinder (likes jam), a bird and a snail
    s.residents.length = 0; for (const [sp, fr] of [['bunny'], ['bunny'], ['mouse', 'cinder'], ['bird'], ['snail']]) s.residents.push({ sp, fr, nm: 'T' + s.residents.length, lv: 0 });
    const plan = L.mealPlan('jam');
    const m = L.serveMeal('jam'), left = s.treats.jam, buff = L.mealBuff(), txt = L.mealText(m), best = d.stats.bestGuests;
    const none = L.serveMeal('soup');
    return { seats, pot, afterPot, jam, pot2, cookie, plan: { n: plan.n, pts: plan.pts, use: plan.use }, m, left, buff, txt, best, none }; });
  ok(r.seats === 3 && r.pot.n === 3 && r.pot.used === 3 && r.afterPot.hip === 6 && r.afterPot.berry === 6 && r.jam === 3, 'one stir cooks a pot: a helping for each of the 3 seats');
  ok(r.pot2.n === 2 && r.pot2.used === 1 && r.cookie === 2, 'a perfect stir makes two helpings from each pair');
  ok(r.plan.n === 3 && r.plan.pts === 4.5 && r.m && r.m.k === 'jam' && r.m.n === 3 && r.left === 0, `three friends sit down, the ones who like the dish first (${r.plan.pts} points)`);
  ok(Math.abs(r.buff.dmg - 0.06 * (1 + 0.15 * 4.5)) < 1e-9 && /damage/.test(r.txt) && r.best === 3 && r.none === null, `the meal is a boon for the night: ${r.txt}`);
  r = await page.evaluate(() => { const L = __lf, G = L.G; const base = (() => { const m = L.sanct().meal; delete L.sanct().meal; L.sim(1, { seed: 3, endless: false }); const v = G.stats.might; L.endRun(false); L.sanct().meal = m; return v; })();
    L.sim(1, { seed: 3, endless: false }); const withMeal = G.stats.might, carried = !!G.mealBuff, still = !!L.mealNow(); L.endRun(false); const after = !!L.mealNow();
    L.sim(1, { seed: 3, endless: false }); const next = G.stats.might; L.endRun(false);
    return { base, withMeal, carried, still, after, next }; });
  ok(r.carried && Math.abs(r.withMeal - r.base - 0.06 * (1 + 0.15 * 4.5)) < 1e-6, `it goes with you into the night (might ${r.base.toFixed(3)} to ${r.withMeal.toFixed(3)})`);
  ok(r.still && !r.after && Math.abs(r.next - r.base) < 1e-9, 'and is gone when that night ends');

  // the feast you can see, and the campfire screen
  r = await page.evaluate(() => { const L = __lf, G = L.G, s = L.sanct(); G.testMode = true; s.treats = { jam: 4 }; s.residents.length = 0; L.enterHub(); L.UI.hubShow(); L.ksteps(3);
    for (let i = 0; i < 4; i++) { const a = L.spawnHomeAnimal ? null : null; }
    L.UI.kitchen(); const meal0 = document.querySelector('#kMeal .kmeal').textContent, btn = document.querySelector('#kMeal [data-act="kServe"]'), feastBtn = !!document.getElementById('kFeast');
    const label = btn && btn.textContent; if (btn) btn.click(); const m = L.mealNow(), scr = L.UI.cur;
    L.UI.kitchen(); const meal1 = document.querySelector('#kMeal .kmeal').textContent; L.UI.back();
    return { meal0, label, m, scr, meal1, feastBtn, left: s.treats.jam }; });
  ok(/Nothing served yet/.test(r.meal0) && /Serve tonight/.test(r.label || '') && !r.feastBtn, 'the campfire lists your dishes with what each would give tonight');
  ok(r.m && r.m.k === 'jam' && r.m.n === 0 && r.left === 3 && r.scr === 'hub' && /Rosehip Jam/.test(r.meal1) && /eaten alone/.test(r.meal1), 'serving with nobody at home still gives the dish its plain boon, for one helping');

  // animals: reactions, no meter, no gift piles
  r = await page.evaluate(() => { const L = __lf, G = L.G, s = L.sanct(), d = L.Save.d; G.testMode = true;
    const a = G.wild.find((q) => q.res); if (!a) return { skip: true };
    const lv0 = a.res.lv || 0, p0 = d.petals, g0 = G.hub.gifts.length; L.petAnimal(a); L.petAnimal(a); a.res.gt = 1; L.ksteps(30);
    return { lv: (a.res.lv || 0) - lv0, petals: d.petals - p0, gifts: G.hub.gifts.length - g0, pets: d.stats.pets }; });
  if (!r.skip) ok(r.lv === 0 && r.petals === 0 && r.gifts === 0 && r.pets >= 2, 'petting is a reaction: no friendship meter, no moonpetals, no gift piles');
  r = await page.evaluate(() => { const L = __lf; return { tend: L.TEND_KEYS.join(), kin: L.G.homeKin }; });
  ok(r.tend === 'speak,song,firefly', "Gardener's Touch is gone from the tending gifts");
  { const errs = errors.filter((e) => !/Failed to load resource|willReadFrequently/.test(e)); ok(errs.length === 0, 'no errors: ' + errs.slice(0, 3).join(' | ')); }
  await browser.close();

  // ---- an old save
  const old = Object.assign({}, BASE, { wgV: 1, famV: 1, petals: 500, sp: 2, up: { might: 2, hp: 1, cd: 1 }, stats: { runs: 9, wgNights: 6, wgTask: 1, forestAll: 20000, bought: 4 },
    sanct: { hs: 2, level: 3, visits: 5, areas: { hub: 3, well: 2, picnic: 1 }, wg: { totems: [{ x: 300, y: 9000 }, { x: -300, y: 9000 }, { x: 0, y: 9320 }], soil: 'vale' }, seeds: [{ k: 'bower', t: 1 }, { k: 'oak', t: 2 }] } });
  ({ browser, page, errors } = await open({ width: 1280, height: 720 }, { fresh: true, save: old }));
  r = await page.evaluate(() => { const L = __lf, d = L.Save.d, s = L.sanct(); const first = { hs: s.hs, sp: d.sp, up: Object.assign({}, d.up), b: L.wg().totems.map((t) => t.b || ''), seeds: s.seeds.length, petals: d.petals, lv: s.level, note: s.loopNote && s.loopNote.hs, blank: L.blankTotems(), miles: s.milePaid };
    const again = L.sanct().hs; L.Save.write(); const saved = JSON.parse(localStorage.getItem('lanternfox.save.v2'));
    d.stats.forestAll = 150000; const m = L.seedMiles(), m2 = L.seedMiles();
    return { first, again, savedV: saved.sanct.loopV, savedHs: saved.sanct.hs, m, m2, hs: s.hs }; });
  ok(r.first.hs === 11, `an old save: totems in hand (6), the cheaper clearing (1) and unspent stat points (2) all become Heartseeds: 2 to ${r.first.hs}`);
  ok(r.first.sp === 0 && r.first.b.join() === 'might,might,hp' && r.first.up.might === 2 && r.first.up.hp === 1 && r.first.up.cd === 1 && r.first.blank === 0, `what was bought in the Den is carved into the totems (${r.first.b.join(', ')}), and nothing bought is lost`);
  ok(r.first.seeds === 0 && r.first.petals === 550 && r.first.lv === 3 && r.first.note === 9, 'keepsakes left in the satchel are sold (15 + 35 moonpetals); the Heart Tree keeps its level');
  ok(r.again === 11 && r.savedV === 1 && r.savedHs === 11 && r.first.miles === 1, 'it happens once');
  ok(r.m === 1 && r.m2 === 0 && r.hs === 12, 'the next forest mark (10 ha) sends one Heartseed, once');
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.testMode = false; L.enterHub(); L.UI.hubShow(); L.ksteps(5); const msg = (G.msgs || []).map((m) => m.text || m.t || '').join(' | '), tr = L.hubTarget; G.testMode = true;
    G.player.x = 150; G.player.y = 58 + 40; const t = L.hubTarget(); return { msg, t: t && t.id, act: t && t.act, hint: document.getElementById('hubHint').textContent }; });
  ok(r.t === 'trader' && /seeds/i.test(r.act), `Tansy keeps the Seed Cart now ("${r.act}")`);
  ok(/Heartseed/.test(r.hint), `the hint at home: "${r.hint.slice(0, 90)}..."`);
  { const errs = errors.filter((e) => !/Failed to load resource|willReadFrequently/.test(e)); ok(errs.length === 0, 'no errors: ' + errs.slice(0, 3).join(' | ')); }
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
