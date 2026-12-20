// The Moonwell ritual (Dec 17, 2026): Kyu's Plant panel, the planner and its Customize sliders, paying, the show,
// skipping, and that nothing bought is lost if the game closes part way through.
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 760 }, { fresh: true });
  await page.waitForTimeout(500);
  let r = await page.evaluate(() => { const L = __lf, G = L.G, d = L.Save.d; d.lands = Object.keys(L.LANDS); d.petals = 5000; const s = L.sanct(); s.hs = 3; L.enterHub(); L.UI.hubShow(); L.wgEnter();
    const q = L.wgRitSpot(); G.player.x = q.x - 20; G.player.y = q.y + 8; const t = L.hubTarget(), far = (G.player.x = L.WG.x + 262, G.player.y = L.WG.y + 30, L.hubTarget());
    return { id: t && t.id, act: t && t.act, far: far && far.id, bar: document.getElementById('wgBar').textContent, soils: L.wgSoils().length, max: L.ritMaxSeeds() }; });
  ok(r.id === 'wgrit' && /^Plant/.test(r.act) && !r.far, `the only planting prompt is beside the moon pool ("${r.act}"); out in the gloom nothing asks`);
  ok(/3 Heartseeds/.test(r.bar) && /5,?000 moonpetals/.test(r.bar) && /Plant with Kyu/.test(r.bar) && r.max === 3, `the bar shows what you hold and one button ("${r.bar.trim()}")`);
  // ---- the planner ----
  r = await page.evaluate(() => { const L = __lf, W = L.WG; const A = L.ritPlan(2, 2000, 42), B = L.ritPlan(2, 2000, 42), C = L.ritPlan(2, 2000, 43);
    const sig = (P) => JSON.stringify([P.seeds, P.patches.map((p) => [Math.round(p.cx), Math.round(p.cy), p.soil]), P.grows.length, P.spent]);
    const lit = (x, y) => Math.hypot(x - W.x, y - W.y) < W.r0 || A.seeds.some((t) => Math.hypot(t.x - x, t.y - y) < W.tr);
    return { same: sig(A) === sig(B), other: sig(A) !== sig(C), seeds: A.seeds.length, sd: A.seeds.map((t) => Math.round(Math.hypot(t.x - W.x, t.y - W.y))), apart: Math.round(Math.hypot(A.seeds[0].x - A.seeds[1].x, A.seeds[0].y - A.seeds[1].y)),
      patches: A.patches.length, allLit: A.patches.every((p) => p.poly.every((q) => lit(q.x, q.y))), offPool: A.patches.every((p) => Math.hypot(p.cx - W.x, p.cy - W.y) > 122), clear: A.patches.every((p, i) => A.patches.every((o, j) => i === j || Math.hypot(p.cx - o.cx, p.cy - o.cy) > (p.R + o.R) * 0.9)),
      grows: A.grows.length, spent: A.spent, sum: A.patches.reduce((a, p) => a + p.cost, 0) + A.grows.reduce((a, g) => a + g.cost, 0), zero: L.ritPlan(0, 0, 5).spent, tiny: L.ritPlan(0, 30, 5).spent, min: L.ritMinSpend(), one: L.ritPlan(1, 60, 5).patches.length, noRoom: L.ritPlan(0, 600, 5).patches.length }; });
  ok(r.same && r.other, 'the same seed number gives the same grove, another gives a different one');
  ok(r.seeds === 2 && r.sd.every((d) => d > 200 && d < 300) && r.apart >= 190, `totems land just past the edge of the light (${r.sd.join(', ')} px out), apart from each other (${r.apart} px)`);
  ok(r.patches >= 2 && r.allLit && r.offPool && r.clear, `${r.patches} patches of ground, all on lit earth, off the pool and clear of each other`);
  ok(r.grows >= 3 && r.spent === r.sum && r.spent <= 2000 && r.spent > 1500, `the rest buys growth (${r.grows} stages); what you pay is exactly what things cost (${r.spent} of 2,000)`);
  ok(r.zero === 0 && r.tiny === 0 && r.min === 50 && r.one === 1 && r.noRoom === 0, 'nothing spent buys nothing; 50 moonpetals is the least that lays a first patch; with no totem yet there is no lit ground to lay it on');
  // ---- the Customize sliders ----
  r = await page.evaluate(() => { const L = __lf, m = L.ritMix(), S = L.wgSoils();
    const many = (fn) => { const out = []; for (let s = 1; s <= 12; s++) out.push(fn(L.ritPlan(2, 3000, s * 31))); return out; }, avg = (a) => { a = a.filter((v) => v === v); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN; };
    const def = JSON.stringify([m.even, m.batch, m.round]);
    for (const k of S) m.soil[k] = 0; m.soil.frost = 100; const onlyFrost = many((P) => P.patches.every((p) => p.soil === 'frost')).every(Boolean), pctF = L.ritSoilPct(m).frost;
    m.soil.desert = 100; const mix2 = many((P) => P.patches.map((p) => p.soil)).flat(), two = new Set(mix2).size === 2, shareD = mix2.filter((k) => k === 'desert').length / mix2.length;
    for (const k of S) m.soil[k] = 0; const allZero = Object.values(L.ritSoilPct(m)).every((v) => Math.abs(v - 1 / S.length) < 1e-9); for (const k of S) m.soil[k] = 50;
    m.batch = 0; const small = avg(many((P) => avg(P.patches.map((p) => p.R)))), nSmall = avg(many((P) => P.patches.length)); m.batch = 1; const large = avg(many((P) => avg(P.patches.map((p) => p.R)))), nLarge = avg(many((P) => P.patches.length)); m.batch = 0.45;
    const wob = (P) => avg(P.patches.map((p) => { const d = p.poly.map((q) => Math.hypot(q.x - p.cx, q.y - p.cy)); return (Math.max(...d) - Math.min(...d)) / avg(d); }));
    m.round = 1; const circ = avg(many(wob)); m.round = 0; const irr = avg(many(wob)); m.round = 0.35;
    const spread = (P) => { const by = {}; for (const g of P.grows) { const k = g.id !== undefined ? 'g' + g.id : 'p' + g.pi; by[k] = (by[k] || 0) + 1; } const v = P.patches.map((_, i) => by['p' + i] || 0); return Math.max(...v) - Math.min(...v); };
    m.even = 0; const ev = avg(many(spread)); m.even = 1; const sp = avg(many(spread)); L.ritMixReset(); const back = JSON.stringify([L.ritMix().even, L.ritMix().batch, L.ritMix().round]);
    return { onlyFrost, pctF, two, shareD, allZero, small, large, nSmall, nLarge, circ, irr, ev, sp, def, back }; });
  ok(r.onlyFrost && r.pctF === 1, 'ground sliders: only Frostfell up means every patch is Frostfell');
  ok(r.two && r.shareD > 0.25 && r.shareD < 0.75 && r.allZero, `two grounds up share it between them (${Math.round(r.shareD * 100)}% desert over 12 plantings); all at zero means an even mix`);
  ok(r.small < 55 && r.large > 80 && r.nSmall > r.nLarge, `patch size: small averages ${r.small.toFixed(0)} px across ${r.nSmall.toFixed(1)} patches, large ${r.large.toFixed(0)} px across ${r.nLarge.toFixed(1)}`);
  ok(r.circ < 0.06 && r.irr > 0.25, `ground shape: perfect circles wobble ${(r.circ * 100).toFixed(1)}%, irregular ${(r.irr * 100).toFixed(0)}%`);
  ok(r.ev <= 1.01 && r.sp > r.ev + 0.5, `moonpetal spread: even leaves groves within ${r.ev.toFixed(1)} stages of each other, sporadic ${r.sp.toFixed(1)}`);
  ok(r.back === r.def, 'Back to Kyu\'s way puts the sliders back');
  // ---- the panel ----
  await page.evaluate(() => { const L = __lf, q = L.wgRitSpot(); L.G.player.x = q.x - 20; L.G.player.y = q.y + 8; }); await page.waitForTimeout(500);
  await page.click('#hubPrompt'); await page.waitForTimeout(400);
  r = await page.evaluate(() => { const L = __lf, R = L.UI.rit, $ = (s) => document.querySelector(s); const first = { cur: L.UI.cur, n: R.n, spend: R.spend, prev: $('#ritPrev').textContent };
    $('[data-act="ritSeed"][data-id="1"]').click(); $('[data-act="ritSeed"][data-id="1"]').click(); const n3 = L.UI.rit.n, plusOff = $('[data-act="ritSeed"][data-id="1"]').disabled, sels = document.querySelectorAll('#ritBody .ritpick').length, native = document.querySelectorAll('#ritBody select').length;
    $('.ritpick[data-id="1"]').click(); const chips = document.querySelectorAll('#ritBody .ritchip').length, openAt = L.UI.rit.pick; $('.ritchip[data-id="1:hp"]').click(); const boons = L.UI.rit.boons.join(), shut = document.querySelectorAll('#ritBody .ritchip').length, label = $('.ritpick[data-id="1"]').textContent;
    $('[data-act="ritQuick"][data-id="1"]').click(); const all = L.UI.rit.spend; $('[data-act="ritQuick"][data-id="0"]').click(); const none = L.UI.rit.spend, goNone = $('#ritGo').textContent;
    const sl = $('#ritBody input[data-rit="spend"]'); sl.value = 1500; sl.dispatchEvent(new Event('input', { bubbles: true })); const spend = L.UI.rit.spend, shown = $('#ritSpend').textContent;
    $('#ritCust').open = true; const fr = $('#ritCust input[data-id="frost"]'); for (const e of document.querySelectorAll('#ritCust input[data-rit="soil"]')) { e.value = e === fr ? 100 : 0; e.dispatchEvent(new Event('input', { bubbles: true })); }
    const pct = $('#ritCust [data-pct="frost"]').textContent, ev = $('#ritCust input[data-rit="even"]'); ev.value = 100; ev.dispatchEvent(new Event('input', { bubbles: true })); ev.dispatchEvent(new Event('change', { bubbles: true }));
    return { first, n3, plusOff, sels, native, chips, openAt, shut, label, boons, all, none, goNone, spend, shown, pct, even: L.ritMix().even, saved: (L.sanct().wg.mix || {}).even, shop: L.SHOP.map((s) => s.id).slice(0, 4).join() }; });
  ok(r.first.cur === 'ritual' && r.first.n === 1 && r.first.spend === 2500 && /1 new totem/.test(r.first.prev), `the panel opens on one Heartseed and half your moonpetals ("${r.first.prev}")`);
  ok(r.native === 0 && r.chips >= 6 && r.openAt === 1 && r.shut === 0 && /Vigor|health|HP/i.test(r.label), `a totem's boon is picked from the game's own list, not the phone's drop-down (${r.chips} choices; after picking: "${r.label.trim()}")`);
  ok(r.n3 === 3 && r.plusOff && r.sels === 3 && /hp/.test(r.boons), `up to every Heartseed in hand, and each new totem has its own boon to choose (${r.boons}; boons start ${r.shop})`);
  ok(r.all === 5000 && r.none === 0 && r.goNone === 'Plant' && r.spend === 1500 && /1,?500/.test(r.shown), 'None, All and the slider set the moonpetals; with none the button just says Plant');
  ok(r.pct === '100%' && r.even === 1 && r.saved === 1, 'the Customize sliders change the mix as you drag, and it is kept');
  // ---- planting: paid at once, played out, and safe ----
  await page.click('#ritGo'); await page.waitForTimeout(600);
  r = await page.evaluate(() => { const L = __lf, G = L.G, W = L.wg(); return { cur: L.UI.cur, rit: !!G.hub.rit, ops: W.pend ? W.pend.ops.length : -1, hs: L.sanct().hs, petals: L.Save.d.petals, totems: W.totems.length, zoomTo: G.hub.rit && G.hub.rit.zoom, motes: G.hub.rit ? G.hub.rit.motes.length : 0, saved: JSON.parse(localStorage.getItem('lanternfox.save') || '{}').petals, px: G.player.x }; });
  ok(r.cur === 'hub' && r.rit && r.ops > 3 && r.hs === 0 && r.petals < 5000 && r.petals >= 3500 && r.totems === 0, `Plant takes the Heartseeds and moonpetals at once (${5000 - r.petals} spent) and keeps a list of ${r.ops} things owed`);
  ok(r.zoomTo < 1 && r.motes >= 40, `the view pulls back (to ${r.zoomTo && r.zoomTo.toFixed(2)}) and ${r.motes} moonpetals are in the air`);
  await page.evaluate(() => { for (const k of ['KeyD']) __lf.Input.keys.add(k); }); await page.waitForTimeout(500);
  const moved = await page.evaluate((px) => { __lf.Input.keys.clear(); return Math.abs(__lf.G.player.x - px) > 2; }, r.px);
  ok(!moved, 'you stand and watch: walking waits until it is over');
  // the game closes in the middle: reload from what was saved
  const snap = await page.evaluate(() => { __lf.saveSanct(); __lf.Save.write(); const d = JSON.parse(JSON.stringify(__lf.Save.d)); return { d, owed: d.sanct.wg.pend ? d.sanct.wg.pend.ops.length : 0, spent: 5000 - d.petals }; });
  ok(snap.owed > 0, `part way through, ${snap.owed} things are still owed in the save`);
  // skip plays the rest at once
  await page.keyboard.press('e'); await page.waitForTimeout(400);
  r = await page.evaluate(() => { const L = __lf, G = L.G, W = L.wg(); return { pend: !!W.pend, totems: W.totems.map((t) => t.b).join(), groves: L.wgGroves().map((g) => g.soil), stages: L.wgGroves().reduce((a, g) => a + g.stage, 0), up: JSON.stringify(L.Save.d.up || {}), petals: L.Save.d.petals }; });
  ok(!r.pend && r.totems.split(',').length === 3 && r.groves.length >= 2 && r.groves.every((k) => k === 'frost') && r.stages >= 2, `Skip lays it all down at once: 3 totems (${r.totems}), ${r.groves.length} patches of Frostfell ground, ${r.stages} stages grown`);
  const afterSkip = await page.evaluate(() => __lf.Save.d.petals - (__lf.Save.d.totalPetals || 0));   // moonpetals with quest payouts taken out
  ok(/"might":2/.test(r.up) && /"hp":1/.test(r.up), `each totem's boon counts (${r.up})`);
  await page.waitForTimeout(4200);
  r = await page.evaluate(() => { const L = __lf, G = L.G; return { rit: !!G.hub.rit, zoom: G.zoom, vw: Math.round(G.vw), vw0: Math.round(L.G.vw), bar: document.getElementById('wgBar').textContent, hint: document.getElementById('hubHint').textContent }; });
  ok(!r.rit && Math.abs(r.zoom - 1) < 0.02 && /Plant with Kyu/.test(r.bar), 'then the view comes back and the bar offers Plant again');
  // ---- the saved copy from mid-show, loaded fresh: everything owed is laid down on coming home ----
  const b2 = await open({ width: 1280, height: 760 }, { save: snap.d });
  await b2.page.waitForTimeout(500);
  r = await b2.page.evaluate(() => { const L = __lf, G = L.G; const owed0 = L.Save.d.sanct.wg.pend ? L.Save.d.sanct.wg.pend.ops.length : 0; G.testMode = true; L.enterHub(); L.UI.hubShow(); const W = L.wg(); return { owed0, pend: !!W.pend, totems: W.totems.length, groves: L.wgGroves().length, stages: L.wgGroves().reduce((a, g) => a + g.stage, 0), petals: L.Save.d.petals - (L.Save.d.totalPetals || 0), hs: L.sanct().hs }; });
  ok(r.owed0 > 0 && !r.pend && r.totems === 3 && r.groves >= 2 && r.stages >= 2 && r.petals === afterSkip && r.hs === 0, `closed mid-show and opened again: the ${r.owed0} things owed are all there (${r.totems} totems, ${r.groves} patches, ${r.stages} stages), and nothing is charged twice (${r.petals} moonpetals before quest payouts, the same as playing it through: ${afterSkip})`);
  await b2.browser.close();
  // Not now and Escape close the panel, also when there is nothing left to plant with (Ben, Dec 17: "if I hit not now then it doesn't back out")
  r = await page.evaluate(() => { const L = __lf, d = L.Save.d, keep = d.petals; const $ = (s) => document.querySelector(s);
    L.UI.ritual(); const open1 = L.UI.cur; $('#ritual [data-act="back"]').click(); const shut1 = L.UI.cur;
    d.petals = 0; L.UI.ritual(); const open2 = L.UI.cur, prev = $('#ritPrev').textContent, goOff = $('#ritGo').disabled; $('#ritual [data-act="back"]').click(); const shut2 = L.UI.cur;
    L.UI.ritual(); L.UI.back(); const shut3 = L.UI.cur; d.petals = keep; return { open1, shut1, open2, shut2, shut3, prev, goOff, state: L.G.state, inWG: !!L.G.hub.inWG }; });
  ok(r.open1 === 'ritual' && r.shut1 === 'hub', 'Not now closes Kyu\'s panel');
  ok(r.open2 === 'ritual' && r.goOff && /nothing to plant with/.test(r.prev) && r.shut2 === 'hub' && r.shut3 === 'hub' && r.state === 'hub' && r.inWG, `with no Heartseeds and no moonpetals the panel says so ("${r.prev}"), and Not now and Escape still close it`);
  // the testing section in Settings (Ben, Dec 17: "give me a bunch of heart seeds and moonpetals I want to test this to the extreme")
  r = await page.evaluate(() => { const L = __lf, d = L.Save.d, $ = (s) => document.querySelector(s); const hs0 = L.sanct().hs, p0 = d.petals, got0 = d.stats.hsGot || 0, b0 = L.wgBound();
    L.UI.settings('hub'); $('#testGift').click(); const hs = L.sanct().hs - hs0, pet = d.petals - p0, got = (d.stats.hsGot || 0) - got0, txt = $('#testGift').textContent;
    $('[data-set="testWide"]').click(); const b1 = L.wgBound(); $('[data-set="testWide"]').click(); const b2 = L.wgBound(); L.UI.back(); const cur = L.UI.cur;
    L.UI.ritual(); for (let i = 0; i < 8; i++) $('[data-act="ritSeed"][data-id="1"]').click(); const n = L.UI.rit.n, folded = !!$('#ritBoons') && !$('#ritBoons').open, sels = document.querySelectorAll('#ritBoons .ritpick').length; L.UI.back();
    L.sanct().hs = hs0; d.petals = p0;
    return { hs, pet, got, txt, b0, b1, b2, cur, n, folded, sels, big: L.ritPlan(0, 200000, 3).patches.length, small: L.ritPlan(0, 5000, 3).patches.length }; });
  ok(r.hs === 25 && r.pet === 100000 && r.got === 0 && /Given/.test(r.txt), `Settings has a testing gift: 25 Heartseeds and 100,000 moonpetals a tap, counted by no quest ("${r.txt}")`);
  ok(r.b1 === 2800 && r.b2 === r.b0 && r.cur === 'hub', `and a switch for the widest grove (${r.b0} to ${r.b1} px and back)`);
  ok(r.n >= 8 && r.folded && r.sels === r.n, `with many Heartseeds (${r.n}) the boon lists fold away under one line, already filled in`);
  ok(r.small <= 6 && r.big <= 36, `an ordinary planting lays at most six patches (${r.small}); only a very large one may lay more (${r.big})`);
  // a second planting grows what is there and adds to it; nothing to plant with is refused
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.testMode = true; const g0 = L.wgGroves().length, s0 = L.wgGroves().reduce((a, g) => a + g.stage, 0), p0 = L.Save.d.petals; const P = L.ritStart([], 2000, 9); const g1 = L.wgGroves().length, s1 = L.wgGroves().reduce((a, g) => a + g.stage, 0);
    const none = L.ritStart(['might'], 0, 3), noSeeds = L.ritMaxSeeds(); L.Save.d.petals = 0; const broke = L.ritStart([], 500, 3); G.testMode = false; return { ok: !!P, g0, g1, s0, s1, paid: p0 - (P ? P.spent : 0), spent: P && P.spent, none: !!none, noSeeds, broke: !!broke }; });
  ok(r.ok && r.g1 >= r.g0 && r.s1 > r.s0 && r.spent > 1000, `planting again grows what is there (${r.s0} to ${r.s1} stages) for ${r.spent} moonpetals`);
  ok(!r.none && r.noSeeds === 0 && !r.broke, 'with no Heartseeds and no moonpetals there is nothing to plant');
  const bad = errors.filter((e) => !/Failed to load resource|willReadFrequently/.test(e));
  ok(bad.length === 0, 'no console errors' + (bad.length ? ': ' + bad[0] : ''));
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
