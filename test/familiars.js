// familiars: only Kit to start, shadows in the night, looping one, bringing it home, the Field of Familiars, clearing
// its soul with food, trust and innate abilities, the ability picker, and old saves starting over
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 760 }, { fresh: true });
  // 1) a fresh start
  let r = await page.evaluate(() => { const L = __lf; return { chars: L.Save.d.chars.slice(), kit: L.famRec('kit'), bram: L.famRec('bramble'), ab: L.famAbils().map((a) => a.name), sel: L.famSel().map((a) => a.key), mods: L.famMods() }; });
  ok(r.chars.join() === 'kit' && r.kit.st === 'pure' && !r.bram, 'a new game has only Kit; the other six are still lost');
  ok(r.ab.join() === 'Keen Flame' && r.sel.join() === 'kit0' && Math.abs(r.mods.might - 0.1) < 1e-9, `Kit starts with one innate ability (${r.ab.join()}), chosen by default: +10% damage`);
  // 2) a shadow in the night
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.Save.d.sel = 'kit'; L.sim(2, { seed: 5, land: 'desert' }); L.stopTest(); G.testMode = true; G.noTotems = true;
    const p = G.player; p.invuln = 1e9; L.ksteps(120); const early = !!G.fam;
    G.scale = 1; G.run.carriedM2 = 1e4; L.ksteps(200); const small = !!G.fam;   // 1 ha: not enough
    G.run.carriedM2 = 3e4; L.ksteps(200); const f = G.fam;
    return { early, small, got: !!f, id: f && f.id, d: f && Math.hypot(f.x - p.x, f.y - p.y), caught: f && f.caught }; });
  ok(!r.early && !r.small && r.got && r.id === 'bramble', `no shadow before you grow bigger or below 2 ha; at 3 ha in the desert, Bramble's shadow appears (${r.id})`);
  ok(r.d > 250 && r.d < 460 && !r.caught, `it waits ${Math.round(r.d)} px away, not yet caught`);
  r = await page.evaluate(() => { const L = __lf, G = L.G, f = G.fam; const miss = L.famLoop([{ x: f.x + 300, y: f.y }, { x: f.x + 400, y: f.y }, { x: f.x + 350, y: f.y + 80 }]);
    const hit = L.famLoop([{ x: f.x - 80, y: f.y - 80 }, { x: f.x + 80, y: f.y - 80 }, { x: f.x + 80, y: f.y + 80 }, { x: f.x - 80, y: f.y + 80 }]);
    G.player.x += 400; L.ksteps(120); return { miss, hit, caught: f.caught, d: Math.hypot(f.x - G.player.x, f.y - G.player.y) }; });
  ok(!r.miss && r.hit && r.caught && r.d < 80, `a loop elsewhere does nothing; a loop around it catches it, and it follows you (${Math.round(r.d)} px)`);
  // 3) losing it: falling before the dawn
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.run.dawns = 0; G.fam.capDawns = 0; L.famEnd(false); return { rec: L.famRec('bramble'), lost: G.run.famLost, fam: G.fam }; });
  ok(!r.rec && r.lost === 'bramble' && !r.fam, 'falling before the dawn loses the shadow');
  // 4) bringing it home
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.run.famLost = null; G.famChk = 0; L.ksteps(200); const f = G.fam; L.famLoop([{ x: f.x - 80, y: f.y - 80 }, { x: f.x + 80, y: f.y - 80 }, { x: f.x + 80, y: f.y + 80 }, { x: f.x - 80, y: f.y + 80 }]);
    L.famBank(); const s = L.sanct(); G.famChk = 0; L.ksteps(200);
    return { rec: L.famRec('bramble'), field: s.areas && s.areas.field, again: !!G.fam, chars: L.Save.d.chars.slice(), home: G.run.famHome }; });
  ok(r.rec && r.rec.st === 'dark' && r.field === 1 && r.home === 'bramble', 'bringing the dawn sends the shadow home, and the Field of Familiars opens');
  ok(!r.again && r.chars.join() === 'kit', 'it does not appear again, and you cannot play as it yet');
  // 5) the Field of Familiars
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.stopTest(); L.enterHub(); L.UI.hubShow(); G.testMode = true; L.ksteps(3);
    const f = G.hub.fams.find((q) => q.id === 'bramble'), A = L.AREAS.field; G.player.x = f.x + 10; G.player.y = f.y + 14; G.player.vx = G.player.vy = 0; L.ksteps(3);
    const near = G.hub.near; return { n: G.hub.fams.length, dA: Math.hypot(f.x - A.x, f.y - A.y), near: near && near.id, act: near && near.act }; });
  ok(r.n === 1 && r.dA < 130 && r.near === 'fam' && r.act === 'Help Bramble', `its shadow stands in the field, and walking up offers "${r.act}"`);
  r = await page.evaluate(() => { const L = __lf; L.hubInteract(); const body = document.getElementById('famBody'); const btn = body.querySelector('[data-act="famFeed"]');
    return { cur: L.UI.cur, title: document.getElementById('famTitle').textContent, off: btn && btn.disabled, txt: body.textContent }; });
  ok(r.cur === 'fam' && /shadow/.test(r.title) && r.off && /Bramble Bar/.test(r.txt) && /0 of 3/.test(r.txt), 'its panel asks for Bramble Bars (0 of 3), and the button is off with none in the pantry');
  r = await page.evaluate(() => { const L = __lf, s = L.sanct(); s.treats = { bar: 2, tart: 1 }; L.UI.fam('bramble'); const click = () => document.querySelector('#famBody [data-act="famFeed"]').click();
    click(); const a = L.famRec('bramble').fed; click(); const b = L.famRec('bramble'); const st2 = b.st, off = document.querySelector('#famBody [data-act="famFeed"]').disabled;
    s.treats.bar = 1; L.UI.fam('bramble'); click(); const c = L.famRec('bramble');
    return { a, fed2: 2, st2, off, st: c.st, trust: c.trust, chars: L.Save.d.chars.slice(), bars: s.treats.bar, title: document.getElementById('famTitle').textContent }; });
  ok(r.a === 1 && r.st2 === 'dark' && r.off, 'each Bramble Bar clears a third; with none left the button switches off');
  ok(r.st === 'pure' && r.chars.includes('bramble') && r.bars === 0 && r.trust === 10 && /Hedgehog/.test(r.title), `the third helping frees it: you can play as Bramble, trust ${r.trust}`);
  // 6) trust and abilities
  r = await page.evaluate(() => { const L = __lf, s = L.sanct(); const ab0 = L.famAbils().map((a) => a.key);
    s.treats = { tart: 3, bar: 1 }; const p1 = L.famPet('bramble'), p2 = L.famPet('bramble'); const t1 = L.famTreat('bramble'), t2 = L.famTreat('bramble'); const rec = L.famRec('bramble');
    return { ab0, p1, p2, t1, t2, trust: rec.trust, bar: s.treats.bar, ab: L.famAbils().map((a) => a.key) }; });
  ok(r.ab0.join() === 'kit0' && r.p2 === null && r.t2 === null, 'no abilities at 10 trust; a pet and a treat each count once after a night');
  ok(r.trust === 35 && r.bar === 0 && r.t1.join() === 'Thick Hide' && r.ab.includes('bramble0'), `a pet (+5) and its favourite treat (+20) bring trust to ${r.trust} and unlock ${r.t1.join()}`);
  r = await page.evaluate(() => { const L = __lf; const got = L.famTrustAdd('bramble', 30), got2 = L.famTrustAdd('bramble', 60); L.Save.d.sel = 'bramble';
    return { got, got2, trust: L.famRec('bramble').trust, ab: L.famAbils().map((a) => a.key), sel: L.famSel().map((a) => a.key) }; });
  ok(r.got.join() === 'Quill Coat' && r.got2.join() === 'Stubborn' && r.trust === 100, 'more trust unlocks the second and third abilities, up to 100');
  ok(r.sel.join() === 'bramble0,bramble1,bramble2', `by default you carry the first three abilities of the critter you play (${r.sel.join()})`);
  // 7) choosing abilities, and what they do in a night
  r = await page.evaluate(() => { const L = __lf, G = L.G; const off = L.famToggle('bramble2'), on = L.famToggle('kit0'), full = L.famToggle('bramble2'); const sel = L.famSel().map((a) => a.key), m = L.famMods();
    L.Save.d.sel = 'kit'; L.sim(1, { seed: 3, land: 'desert' }); L.stopTest(); const hp = (G.stats || {}).maxHp;
    return { off, on, full, sel, m, hp, char: G.char }; });
  ok(r.off && r.on && !r.full && r.sel.sort().join() === 'bramble0,bramble1,kit0', 'you can swap abilities, three at most, from any familiar');
  ok(r.char === 'kit' && r.hp === 130 && r.m.armor === 1 && Math.abs(r.m.might - 0.1) < 1e-9, `playing Kit with Bramble's Thick Hide: ${r.hp} health`);
  r = await page.evaluate(() => { const L = __lf; L.stopTest(); L.UI.select(); const row = document.getElementById('abilRow'); const btns = [...row.querySelectorAll('[data-act="abTog"]')];
    const cards = [...document.querySelectorAll('#critters .crit')].map((b) => ({ id: b.dataset.id, locked: b.classList.contains('locked'), t: b.textContent }));
    const head0 = row.textContent; btns.find((b) => b.dataset.id === 'kit0').click(); const sel = L.famSel().map((a) => a.key);
    return { n: btns.length, on: btns.filter((b) => b.classList.contains('on')).length, head: head0, pip: cards.find((q) => q.id === 'pip'), bram: cards.find((q) => q.id === 'bramble'), sel }; });
  ok(r.n === 4 && r.on === 3 && /3\/3 chosen/.test(r.head), `the run screen lists ${r.n} unlocked abilities with ${r.on} chosen (${r.head.slice(0, 40)})`);
  ok(r.pip.locked && /Frostfell/.test(r.pip.t) && /1 km²/.test(r.pip.t) && !r.bram.locked && /3\/3 abilities/.test(r.bram.t), 'locked critters say where their shadow hides and how big a forest it needs; Bramble shows 3/3 abilities');
  ok(r.sel.length === 2 && !r.sel.includes('kit0'), 'tapping a chosen ability drops it');
  // 8) a night together builds trust
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.famAll().kit.trust = 20; L.Save.d.sel = 'kit'; L.sim(1, { seed: 3, land: 'desert' }); L.stopTest(); L.famEnd(false); const a = L.famRec('kit').trust; G.run.dawns = 1; L.famEnd(true); return { a, b: L.famRec('kit').trust }; });
  ok(r.a === 32 && r.b === 52, `a night with Kit adds 12 trust, and 20 when you bring the dawn (${r.a}, ${r.b})`);
  // 9) familiars wander at home, except the one you play
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.Save.d.sel = 'kit'; L.enterHub(); L.UI.hubShow(); G.testMode = true; L.ksteps(600); const ids = G.hub.fams.map((f) => f.id), b = G.hub.fams[0]; b.x = -120; b.y = 190; b.tx = b.x; b.ty = b.y; b.wait = 99; b.path = null; b.jobT = 99;
    G.player.x = b.x + 12; G.player.y = b.y + 10; G.player.vx = G.player.vy = 0; L.ksteps(3); return { ids, act: G.hub.near && G.hub.near.act, moved: Math.hypot(b.x - b.tx, b.y - b.ty) >= 0 }; });
  ok(r.ids.join() === 'bramble' && r.act === 'Visit Bramble', `freed familiars wander the Sanctuary (${r.ids.join()}), and you can visit them`);
  // 9b) the farm: tiles, familiars that pick and plant, and paid watering by the small animals
  r = await page.evaluate(() => { const L = __lf, G = L.G, s = L.sanct(); s.areas.garden = 1; s.pantry = { berry: 6, acorn: 1 }; L.Save.d.petals = 100; const P = L.ensurePlots(); const n = L.plotCount();
    L.plantPlot(0, 'berry'); L.plantPlot(1, 'berry'); const j0 = L.famFarmJob(); s.cyc++; const j1 = L.famFarmJob(); const did = L.famDoJob(j1, null);
    const after = { k: P[0].k, ripe: L.plotRipe(P[0]), berry: s.pantry.berry }; const w0 = L.waterCallCost(), pet0 = L.Save.d.petals; const called = L.callWaterers(); const w1 = L.waterCallCost(), spent = pet0 - L.Save.d.petals;
    s.famCyc = s.cyc - 1; L.plantPlot(2, 'berry'); s.cyc++; s.famCyc = s.cyc - 1; const away = L.famAwayWork(), again = L.famAwayWork();
    return { n, j0, j1, did, after, w0, called, w1, spent, away, again }; });
  ok(r.n === 10 && r.j0 && r.j0.k === 'plant' && r.j1.k === 'pick' && r.did, `the farm has ${r.n} tiles; a familiar plants an empty tile when the pantry is full enough, and picks a ripe one first`);
  ok(r.after.k === 'berry' && !r.after.ripe && r.after.berry === 6 + 1, `picking a tile brings in the harvest and replants it (${r.after.berry} moonberries)`);
  ok(r.w0.n >= 1 && r.w0.cost === r.w0.n * 2 && r.called === r.w0.n && r.w1.n === 0 && r.spent === r.w0.cost, `the small animals water ${r.w0.n} tile(s) for ${r.w0.cost} moonpetals`);
  ok(r.away && r.away.tiles >= 1 && r.away.who.join() === 'bramble' && r.again === null, `while you are away, familiars at home pick and replant (${r.away && r.away.tiles} tiles, ${r.away && r.away.picked} picked), once a night`);
  // 10) an old save starts over with Kit
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('lanternfox.save.v2')); delete d.famV; d.chars = ['kit', 'pip', 'sol']; d.sel = 'sol'; localStorage.setItem('lanternfox.save.v2', JSON.stringify(d)); });
  await page.reload(); await page.waitForFunction(() => window.__lf && __lf.SPR && __lf.SPR.players);
  r = await page.evaluate(() => ({ chars: __lf.Save.d.chars.slice(), sel: __lf.Save.d.sel, v: __lf.Save.d.famV }));
  ok(r.chars.join() === 'kit' && r.sel === 'kit' && r.v === 1, 'a save from before familiars keeps only Kit');
  ok(errors.filter((e) => !e.includes('ERR_FAILED')).length === 0, 'no errors ' + errors.filter((e) => !e.includes('ERR_FAILED')).slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? `\n${fails} FAILURES` : '\nall familiar checks passed');
  process.exit(fails ? 1 : 0);
})();
