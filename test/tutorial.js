// Kyu and the tutorial (Dec 14): the fresh start, the first lesson at home, the first night's pointers, the Heartseed
// lessons, talking to Kyu, a quiet clearing, and the familiar you play not also walking about
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const clean = (errors) => errors.filter((e) => !/Failed to load resource|willReadFrequently/.test(e));
const SET = { sfx: false, music: false, shake: true, nums: 1 };
(async () => {
  // ---- the one-time fresh start: an old save is set aside and a new game begins
  const old = { v: 1, famV: 1, wgV: 1, petals: 4321, up: { might: 3 }, chars: ['kit', 'pip'], sel: 'pip', set: Object.assign({ mapOff: true }, SET), stats: { runs: 40 }, sanct: { hs: 5, level: 6, visits: 30, areas: { hub: 4, well: 2, picnic: 2 }, residents: [{ sp: 'bunny', nm: 'Clover', home: 0 }] } };
  let { browser, page, errors } = await open({ width: 1280, height: 720 }, { fresh: true, tutorial: true, save: old });
  let r = await page.evaluate(() => { const L = __lf, d = L.Save.d, s = L.sanct(); L.Save.write(); const b = localStorage.getItem('lanternfox.save.before-tutorial'), now = JSON.parse(localStorage.getItem('lanternfox.save.v2'));
    return { petals: d.petals, runs: d.stats.runs, up: Object.keys(d.up).length, sel: d.sel, chars: d.chars.join(), hs: s.hs, lv: s.level, res: s.residents.length, tutV: d.tutV, set: d.set, backup: b ? JSON.parse(b) : null, savedV: now.tutV, on: L.tutOn() }; });
  ok(r.petals === 0 && r.runs === 0 && r.up === 0 && r.sel === 'kit' && r.chars === 'kit' && r.lv === 0 && r.res === 0 && r.hs === 1, 'a save from before the tutorial starts over: a new game, with its one Heartseed');
  ok(r.backup && r.backup.petals === 4321 && r.backup.stats.runs === 40 && r.backup.sanct.level === 6, 'the old save is set aside whole, under lanternfox.save.before-tutorial');
  ok(r.set.mapOff === true && r.set.sfx === false && r.tutV === 1 && r.savedV === 1 && r.on, 'settings are kept, and it happens once');
  r = await page.evaluate(() => { const L = __lf; L.Save.d.petals = 77; L.Save.write(); L.Save.load(); return { petals: L.Save.d.petals, b: JSON.parse(localStorage.getItem('lanternfox.save.before-tutorial')).petals }; });
  ok(r.petals === 77 && r.b === 4321, 'loading again does not reset again, and the copy is not overwritten');

  // ---- the first lesson: Play goes home, where Kyu is waiting
  const st = () => page.evaluate(() => { const L = __lf, G = L.G, k = L.tutKyu(); return { state: G.state, cur: L.UI.cur, tg: !!G.tg, les: L.TUT.les && L.TUT.les.id, i: L.TUT.i, text: document.getElementById('kyuBox').hidden ? '' : document.getElementById('kyuText').textContent, box: !document.getElementById('kyuBox').hidden, next: !document.getElementById('kyuNext').hidden, prompt: document.getElementById('hubPrompt').hidden ? '' : document.getElementById('hubPrompt').textContent, kyu: k ? { x: k.x, y: k.y } : null, hint: G.hub ? getComputedStyle(document.getElementById('hubHint')).visibility : '' }; });
  // tap her box until she stops talking
  const say = async () => { for (let n = 0; n < 8; n++) { const more = await page.evaluate(() => { const b = document.getElementById('kyuBox'); if (!b.hidden && b.classList.contains('say')) { b.click(); return true; } return false; }); if (!more) break; await page.waitForTimeout(250); } await page.waitForTimeout(450); };
  const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn)) return true; await page.waitForTimeout(150); } return false; };
  const circle = async (cx, cy, rad) => { for (let i = 0; i <= 30; i++) { await page.evaluate(([i, cx, cy, rad]) => { const G = __lf.G, a = i / 26 * Math.PI * 2; G.player.x = cx + Math.cos(a) * rad; G.player.y = cy + Math.sin(a) * rad; G.player.moving = true; }, [i, cx, cy, rad]); await page.waitForTimeout(55); } await page.waitForTimeout(1300); };
  const cards = () => page.evaluate(() => ({ cur: __lf.UI.cur, names: [...document.querySelectorAll('#cards .card .cname')].map((e) => e.textContent), hint: document.getElementById('lvHint').textContent, swap: !document.getElementById('swapBtn').hidden, skip: !document.getElementById('skipBtn').hidden, glow: document.getElementById('swapBtn').classList.contains('glow') }));
  // the arrow and rings: what is ringed, and where the arrow's tip is against the first ringed thing
  const ptr = () => page.evaluate(() => { const L = __lf, p = document.getElementById('tutPtr'), pk = [...document.querySelectorAll('.tutpick')]; const out = { picks: pk.map((e) => (e.id ? '#' + e.id : e.dataset.act + (e.dataset.id ? ':' + e.dataset.id : ''))), ptr: !p.hidden, rings: document.querySelectorAll('#tutRings i:not(.spot)').length, spots: document.querySelectorAll('#tutRings i.spot').length, lock: !!L.tutLock() };
    if (pk[0] && !p.hidden) { const a = L.appRect(pk[0]); out.dx = Math.round(parseFloat(p.style.left) - (a.x + a.w / 2)); out.dy = Math.round(a.y - parseFloat(p.style.top) + 52); } return out; });
  await page.click('[data-act="play"]'); await page.waitForTimeout(1700);
  r = await st();
  ok(r.state === 'hub' && r.cur === 'hub' && r.les === 'wake' && r.box && r.next && /lantern-bearer/.test(r.text) && r.kyu && r.hint === 'hidden', `a new game goes home first, and Kyu speaks ("${r.text}")`);
  ok(r.prompt === '', 'nothing else answers while she is talking');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300); await page.keyboard.press('e'); await page.waitForTimeout(1500);
  r = await st();
  ok(r.i === 1 && /Come over to Kyu/.test(r.text) && !r.next, `Enter and the action key go on; then one thing to do ("${r.text}")`);
  await page.evaluate(() => { const G = __lf.G; G.player.x = -150; G.player.y = -40; }); await page.waitForTimeout(700);
  ok((await st()).prompt === '', 'the Den next door does not answer during a lesson');
  await page.evaluate(() => { const G = __lf.G, k = G.hub.kyu; G.player.x = k.x + 40; G.player.y = k.y + 8; }); await page.waitForTimeout(1700);
  r = await st();
  ok(r.i === 2 && r.next && /Well done/.test(r.text), 'walking up to her finishes the step, and she goes on');
  await say(); await page.waitForTimeout(1500);
  r = await st();
  ok(r.les === 'practice' && /practice night/.test(r.text), `then she offers the practice night ("${r.text}")`);
  await say(); await page.waitForTimeout(1200);
  r = await st();
  ok(r.i === 1 && Math.hypot(r.kyu.x - 52, r.kyu.y - 206) < 14, 'and runs ahead to the path');
  await page.evaluate(() => { const G = __lf.G; G.player.x = 150; G.player.y = 70; }); await page.waitForTimeout(600);
  const tansy = (await st()).prompt;
  await page.evaluate(() => { const G = __lf.G; G.player.x = 0; G.player.y = 204; }); await page.waitForTimeout(700);
  r = await st();
  ok(tansy === '' && /^Step into the practice night/.test(r.prompt), `only the path answers now ("${r.prompt}")`);

  // ---- the practice night: a game of its own
  const petals0 = await page.evaluate(() => __lf.Save.d.petals);
  await page.click('#hubPrompt'); await page.waitForTimeout(1500);
  r = await page.evaluate(() => { const L = __lf, G = L.G, k = G.tg && G.tg.kyu; return { state: G.state, tg: !!G.tg, ch: G.char, done: Object.keys(L.Save.d.tut.done).join(), foes: G.enemies.filter((e) => !e.dead).length, held: G.totemsHeld, near: k ? Math.hypot(k.x - G.player.x, k.y - G.player.y) : 999, text: document.getElementById('kyuText').textContent, next: !document.getElementById('kyuNext').hidden, timer: L.UI.cur }; });
  ok(r.state === 'play' && r.tg && r.ch === 'kit' && r.done === 'wake' && r.foes === 0 && r.held === 0 && r.near < 140 && r.next && /practice night/.test(r.text), `the path opens the practice night: Kit, no gloom, no totem yet, and Kyu beside you ("${r.text}")`);
  // leaving part way keeps nothing and she offers it again
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.Save.d.stats.kills = 0; G.run.kills = 5; document.getElementById('pauseBtn').click(); const b = document.getElementById('giveUpBtn'), label = b.textContent; b.click(); const armed = b.textContent; b.click(); return { label, armed, state: G.state, tg: !!G.tg, cur: L.UI.cur, done: Object.keys(L.Save.d.tut.done).join(), runs: L.Save.d.stats.runs }; });
  ok(r.label === 'Leave the lesson' && /leave/.test(r.armed) && r.state === 'hub' && !r.tg && r.done === 'wake' && r.runs === 0, 'Pause has "Leave the lesson": it goes home and counts for nothing');
  await page.waitForTimeout(1500);
  r = await st();
  ok(r.les === 'practice', 'at home she offers the practice night again');
  await say(); await page.evaluate(() => { const G = __lf.G; G.player.x = 0; G.player.y = 204; }); await page.waitForTimeout(800);
  await page.click('#hubPrompt'); await page.waitForTimeout(1400);
  await say();
  r = await st();
  ok(/Let Ember Bolt deal with the gloom \(\d of 4\)/.test(r.text) && !r.next, `1. Ember Bolt: she calls four gloom and counts them down ("${r.text}")`);
  ok(await until(() => __lf.TUT.i >= 2, 30000), 'the bolt deals with them on its own');
  r = await page.evaluate(() => ({ hp: __lf.G.player.hp, max: __lf.G.stats.maxHp }));
  ok(r.hp === r.max, 'nothing hurts you here');
  await say();
  r = await page.evaluate(() => { const L = __lf, G = L.G, T = G.tg; return { text: document.getElementById('kyuText').textContent, noFire: T.noFire, foes: G.enemies.filter((e) => !e.dead).length, still: G.enemies.every((e) => e.dead || e.spd === 0), spot: T.spot }; });
  ok(/Run a ring round the gloom/.test(r.text) && r.noFire && r.foes === 5 && r.still && Math.abs(r.spot.y) < 40, '2. the loop: five gloom stand still to one side, and your spells hold their fire');
  await circle(r.spot.x, r.spot.y, 84);
  r = await page.evaluate(() => ({ groves: __lf.G.run.groves, foes: __lf.G.enemies.filter((e) => !e.dead).length, text: document.getElementById('kyuText').textContent, noFire: __lf.G.tg.noFire }));
  ok(r.groves === 1 && r.foes === 0 && /planted a meadow/.test(r.text) && !r.noFire, 'closing a ring burns them and plants a meadow');
  await say();
  await page.evaluate(() => { const G = __lf.G, g = G.groves[0]; G.player.x = g.cx; G.player.y = g.cy; });
  r = await st();
  ok(/until it grows into a Thicket/.test(r.text), `3. the meadow: "${r.text}"`);
  ok(await until(() => __lf.G.groves.some((g) => g.stage >= 1), 45000), 'gloom falling inside it grows it into a Thicket');
  await page.waitForTimeout(1300); await say();
  r = await st();
  ok(/Gather the gems \(\d of 4\)/.test(r.text), `4. gems: "${r.text}"`);
  for (let n = 0; n < 14; n++) { const done = await page.evaluate(() => { const G = __lf.G; if (G.tg.gems >= 4) return true; const g = G.gems[0]; if (g) { G.player.x = g.x; G.player.y = g.y; } return false; }); if (done) break; await page.waitForTimeout(220); }
  await page.waitForTimeout(1400);
  r = await page.evaluate(() => ({ text: document.getElementById('kyuText').textContent, pend: __lf.G.pendingLv, xp: __lf.G.player.xp, up: !document.getElementById('upBtn').hidden }));
  ok(/choose a second spell/.test(r.text) && r.pend === 1 && r.xp === 0 && r.up, 'she hands out the level herself, and the gold button lights');
  r = await ptr();
  ok(r.picks.join() === '#upBtn' && r.ptr && Math.abs(r.dx) < 30 && r.dy > 0 && r.dy < 90, `a gold arrow bobs over the gold button (${JSON.stringify(r)})`);
  await page.click('#upBtn'); await page.waitForTimeout(700);
  r = await ptr();
  ok(r.picks.length === 3 && r.ptr && r.rings === 3, 'on the card screen all three cards are ringed, with the arrow over them');
  r = await cards();
  ok(r.cur === 'levelup' && r.names.join() === 'Firefly Ring,Lantern Glow,Moon Claw' && /^Kyu: choose whichever/.test(r.hint) && !r.swap && !r.skip, `5. a second spell: three to choose from, with her word on the screen ("${r.hint}")`);
  await page.click('#cards .card'); await page.waitForTimeout(1600); await say();
  r = await page.evaluate(() => ({ text: document.getElementById('kyuText').textContent, held: __lf.G.totemsHeld, pend: __lf.G.pendingLv, w: __lf.G.inv.w.length, spot: __lf.G.tg.spot }));
  ok(/edge of the light/.test(r.text) && r.held === 1 && r.pend === 0 && r.w === 2 && Math.abs(Math.hypot(r.spot.x, r.spot.y) - 236) < 2, '6. totems: now you hold one, and the arrow marks the edge of the light');
  await page.evaluate(() => { const G = __lf.G, s = G.tg.spot; G.player.x = s.x; G.player.y = s.y; }); await page.waitForTimeout(600);
  await page.click('#totemBtn'); await page.waitForTimeout(1700);
  r = await page.evaluate(() => ({ n: __lf.G.totems.length, text: document.getElementById('kyuText').textContent }));
  ok(r.n === 1 && /light spreads out/.test(r.text), 'laying it finishes the step, and she says what totems are for');
  await say(); await page.waitForTimeout(300); await say();
  r = await st();
  ok(/Ember Bolt to its highest level/.test(r.text), `7. evolving, one card at a time: "${r.text}"`);
  await page.click('#upBtn'); await page.waitForTimeout(700);
  r = await cards();
  const one = r.names.join() === 'Ember Bolt' && /highest level/.test(r.hint);
  r = await page.evaluate(() => { for (const id of ['skipBtn', 'lvLater', 'rerollBtn', 'swapBtn']) { const b = document.getElementById(id); if (b) b.click(); } return { cur: __lf.UI.cur, pend: __lf.G.pendingLv, picks: document.querySelectorAll('.tutpick').length, ptr: !document.getElementById('tutPtr').hidden }; });
  ok(one && r.cur === 'levelup' && r.picks === 1 && r.ptr, 'the card screen offers just Ember Bolt with the arrow on it; Skip, Later and Swap do not answer');
  await page.click('#cards .card'); await page.waitForTimeout(1600);
  r = await page.evaluate(() => __lf.G.inv.w.find((w) => w.id === 'bolt').lv);
  ok(r === 5, 'one pick takes it to its highest level');
  await say();
  await page.click('#upBtn'); await page.waitForTimeout(700);
  r = await cards();
  ok(r.names.join() === 'Kindling' && /pairs with Ember Bolt/.test(r.hint), 'then just Kindling, the charm that pairs with it');
  await page.click('#cards .card'); await page.waitForTimeout(1600); await say();
  r = await page.evaluate(() => ({ text: document.getElementById('kyuText').textContent, chest: __lf.G.picks.filter((k) => k.k === 'chest').length, c: __lf.G.tg.chest }));
  ok(/moon chest/.test(r.text) && r.chest === 1, 'then a moon chest appears');
  await page.evaluate(() => { const G = __lf.G, c = G.tg.chest; G.player.x = c.x; G.player.y = c.y; }); await page.waitForTimeout(1900);
  r = await page.evaluate(() => ({ w: __lf.G.inv.w.map((w) => w.id).join(), text: document.getElementById('kyuText').textContent, ev: __lf.G.run.evolves }));
  ok(/phoenix/.test(r.w) && !/bolt/.test(r.w) && r.ev === 1 && /became Phoenix Volley/.test(r.text), 'the chest evolves Ember Bolt into Phoenix Volley');
  await say();
  ok(/Try Phoenix Volley/.test((await st()).text) && await until(() => /One last thing/.test(document.getElementById('kyuText').textContent), 40000), 'and there is gloom to try it on');
  await say();
  r = await st();
  ok(/Swap a power/.test(r.text), `8. swapping: "${r.text}"`);
  await page.click('#upBtn'); await page.waitForTimeout(700);
  r = await cards();
  ok(r.swap && r.glow && /Swap a power/.test(r.hint) && r.names.length >= 2, 'the card screen has Swap a power lit, with her word');
  r = await page.evaluate(() => { document.querySelector('#cards .card').click(); document.getElementById('skipBtn').click(); const pk = [...document.querySelectorAll('.tutpick')].map((e) => e.id).join(); return { cur: __lf.UI.cur, swaps: __lf.G.run.swaps || 0, pk, n: __lf.G.inv.w.length + __lf.G.inv.p.length }; });
  ok(r.cur === 'levelup' && r.swaps === 0 && r.pk === 'swapBtn', 'the arrow is on Swap a power, and a tap on a card or Skip does nothing');
  const before = await page.evaluate(() => __lf.G.inv.w.map((w) => w.id + w.lv).join());
  await page.click('#swapBtn'); await page.waitForTimeout(500); await page.click('#cards .card'); await page.waitForTimeout(500); await page.click('#cards .card'); await page.waitForTimeout(1700);
  r = await page.evaluate(() => ({ swaps: __lf.G.run.swaps, w: __lf.G.inv.w.map((w) => w.id + w.lv).join(), text: document.getElementById('kyuText').textContent }));
  ok(r.swaps === 1 && r.w !== before && /everything I can teach/.test(r.text), `a swap finishes it (${before} to ${r.w})`);
  await say(); await page.waitForTimeout(1600);
  r = await page.evaluate(() => { const L = __lf, d = L.Save.d; return { state: L.G.state, tg: !!L.G.tg, done: Object.keys(d.tut.done).join(), runs: d.stats.runs, kills: d.stats.kills || 0, totemsAll: d.stats.totemsAll || 0, petals: d.petals, tips: Object.keys(d.tips || {}).length, les: L.TUT.les && L.TUT.les.id, hs: L.sanct().hs, text: document.getElementById('kyuText').textContent }; });
  ok(r.state === 'hub' && !r.tg && r.done === 'wake,practice', 'when it is done you are home, and the practice night is kept as done');
  ok(r.runs === 0 && r.kills === 0 && r.totemsAll === 0 && r.petals === Math.max(petals0, 300) && r.tips === 0, 'nothing from the practice counts: no night, kills, totems, moonpetals or tips (the next lesson tops moonpetals up to 300)');

  // ---- the two ways to plant a Heartseed, with one kept back for the tree
  ok(r.les === 'seed' && r.hs === 2 && /two Heartseeds/.test(r.text), `the next lesson starts with two Heartseeds in hand ("${r.text}")`);
  r = await page.evaluate(() => { const L = __lf; document.getElementById('hMenu').click(); return { cur: L.UI.cur, lock: !!L.tutLock(), dim: getComputedStyle(document.getElementById('hMenu')).pointerEvents }; });
  ok(r.cur === 'hub' && r.lock && r.dim === 'none', 'while she is teaching, the Menu button does not answer');
  await say();
  const well = await page.evaluate(() => { const w = __lf.LANDMARKS.find((q) => q.id === 'well'); return { x: w.x, y: w.y }; });
  ok(/Moonwell/.test((await st()).text), 'she leads to the Moonwell');
  await page.waitForTimeout(3800);
  r = await st();
  ok(Math.hypot(r.kyu.x - well.x - 64, r.kyu.y - well.y - 56) < 14, 'and waits beside it');
  await page.evaluate((w) => { const G = __lf.G; G.player.x = w.x; G.player.y = w.y + 30; }, well); await page.waitForTimeout(800);
  r = await ptr();
  ok(r.picks.join() === '#hubPrompt' && r.ptr && r.rings === 1, 'beside the Moonwell the arrow moves to the button to tap');
  await page.click('#hubPrompt'); await page.waitForTimeout(1700);
  r = await page.evaluate(() => { const L = __lf, k = L.G.hub.kyu; return { inWG: !!L.G.hub.inWG, d: Math.hypot(k.x - L.WG.x, k.y - L.WG.y), text: document.getElementById('kyuText').textContent }; });
  ok(r.inWG && r.d < 160 && /Moonwell grove/.test(r.text), 'she comes into the grove with you');
  await say();
  // Kyu plants for you: one panel, then the moonpetals fly
  r = await st();
  ok(/Walk up to Kyu and tap Plant with Kyu/.test(r.text) && !/Sanctuary|carve/i.test(r.prompt), `she asks you over ("${r.text}"); the pool does not answer ("${r.prompt}")`);
  r = await ptr();
  ok(r.picks.includes('ritOpen') && r.ptr, 'the arrow is on Plant with Kyu, on the bar');
  await page.evaluate(() => { const L = __lf, q = L.wgRitSpot(); L.G.player.x = q.x - 30; L.G.player.y = q.y + 8; }); await page.waitForTimeout(800);
  r = await st();
  ok(/^Plant with Kyu/.test(r.prompt), `beside her the prompt is "${r.prompt}"`);
  await page.click('#hubPrompt'); await page.waitForTimeout(900);
  r = await page.evaluate(() => { const L = __lf, R = L.UI.rit; return { cur: L.UI.cur, n: R.n, max: L.ritMaxSeeds(), spend: R.spend, petals: L.Save.d.petals, boon: R.boons[0], kept: /kept for the Heart Tree/.test(document.getElementById('ritBody').textContent), plus: document.querySelector('[data-act="ritSeed"][data-id="1"]').disabled, prev: document.getElementById('ritPrev').textContent, go: document.getElementById('ritGo').textContent, sliders: document.querySelectorAll('#ritCust input[type=range]').length, soils: L.wgSoils().length }; });
  ok(r.cur === 'ritual' && r.n === 1 && r.max === 1 && r.plus && r.kept, 'her panel offers one Heartseed, and says the other is kept for the Heart Tree');
  ok(r.petals >= 300 && r.spend === r.petals && r.boon === 'might' && /1 new totem/.test(r.prev) && /patch/.test(r.prev) && r.go === 'Plant and grow', `moonpetals are set out for you and she says what you will get ("${r.prev}")`);
  ok(r.sliders === r.soils + 3, `Customize has a slider for each ground (${r.soils}) and three for spread, size and shape`);
  // she talks you through the panel: nothing on it answers until she points at Plant
  r = await page.evaluate(() => { const L = __lf, b = document.getElementById('kyuBox'); for (const el of document.querySelectorAll('#ritual button')) el.click(); L.UI.back(); return { cur: L.UI.cur, rit: !!L.G.hub.rit, n: L.UI.rit.n, box: !b.hidden && b.classList.contains('ui') && b.classList.contains('say'), text: document.getElementById('kyuText').textContent }; });
  ok(r.cur === 'ritual' && !r.rit && r.n === 1 && r.box && /One Heartseed becomes a totem/.test(r.text), 'over the panel she explains it first; Plant, Not now, the seed buttons and Esc do nothing yet');
  await say(); await page.waitForTimeout(500);
  r = await ptr(); const t0 = await st();
  ok(r.picks.join() === '#ritGo' && r.ptr && /Tap Plant and grow/.test(t0.text), `then the arrow is on the one button to tap ("${t0.text}")`);
  await page.click('#ritGo'); await page.waitForTimeout(1900);
  r = await page.evaluate(() => { const L = __lf, G = L.G; return { cur: L.UI.cur, rit: !!G.hub.rit, pend: !!L.wg().pend, hs: L.sanct().hs, petals: L.Save.d.petals, text: document.getElementById('kyuText').textContent, prompt: document.getElementById('hubPrompt').hidden ? '' : document.getElementById('hubPrompt').textContent, ptr: !document.getElementById('tutPtr').hidden }; });
  ok(r.cur === 'hub' && r.rit && r.pend && r.hs === 1 && /Watch your grove grow/.test(r.text) && /^Skip/.test(r.prompt) && !r.ptr, `Plant pays at once, the show starts, and Skip is there but she does not point at it (${JSON.stringify(r)})`);
  ok(await until(() => __lf.wg().totems.length === 1 && __lf.wgGroves().length > 0, 12000), 'the Heartseed flies out and becomes a totem, and the moonpetals lay ground');
  ok(await until(() => !__lf.G.hub.rit && /A totem!/.test(document.getElementById('kyuText').textContent), 16000), 'when it is over she goes on');
  r = await page.evaluate(() => { const L = __lf, G = L.G; return { pend: !!L.wg().pend, b: L.wg().totems[0].b, groves: L.wgGroves().length, grown: L.wgGroves().filter((g) => g.stage > 0).length, up: (L.Save.d.up || {}).might || 0 }; });
  ok(!r.pend && r.b === 'might' && r.up === 1 && r.groves >= 1 && r.grown >= 1, `nothing is left owing: the totem carries Might, ${r.groves} patches of ground, ${r.grown} grown`);
  await say();
  r = await page.evaluate(() => { const L = __lf, G = L.G; const kept = L.tutSeedKept(), max = L.ritMaxSeeds(), planted = L.wgPlaceTotem(), none = L.ritStart(['might'], 0); return { les: L.TUT.les && L.TUT.les.id, text: document.getElementById('kyuText').textContent, hs: L.sanct().hs, kept, max, planted, none: !!none, n: L.wg().totems.length }; });
  ok(r.les === 'seed' && /moon pool/.test(r.text) && r.hs === 1, `then she walks you out again ("${r.text}")`);
  ok(r.kept && r.max === 0 && !r.planted && !r.none && r.n === 1 && r.hs === 1, 'the Moonwell will not take the last Heartseed while the Heart Tree lesson is still ahead');
  await page.evaluate(() => { const L = __lf; L.G.player.x = L.WG.x; L.G.player.y = L.WG.y + 40; }); await page.waitForTimeout(700);
  await page.click('#hubPrompt'); await page.waitForTimeout(3900);
  r = await st();
  ok(r.les === 'tree' && /Heart Tree/.test(r.text) && /seed/.test(await page.evaluate(() => Object.keys(__lf.Save.d.tut.done).join())), 'back in the Sanctuary the Moonwell lesson is done, and the Heart Tree lesson starts');

  // ---- the Heart Tree: no Moonwell on its list, and in the lesson only the Firefly Glade can be opened
  await say();
  await page.evaluate(() => { const L = __lf; L.G.player.x = L.HEART_T.x; L.G.player.y = L.HEART_T.y + 12; }); await page.waitForTimeout(900);
  r = await st();
  ok(/^Plant your Heartseed/.test(r.prompt), 'at the tree the prompt is planting, not the Spirit Realm');
  await page.click('#hubPrompt'); await page.waitForTimeout(900);
  r = await page.evaluate(() => { const L = __lf; const names = [...document.querySelectorAll('#htBody .htcard b')].map((b) => b.textContent); for (const el of document.querySelectorAll('#heart button')) el.click(); L.UI.back();
    return { cur: L.UI.cur, names, hs: L.sanct().hs, open: ['picnic', 'glade', 'garden', 'meadow'].filter((k) => L.areaOpen(k)).join(), can: L.canPlant('well'), text: document.getElementById('kyuText').textContent, spot: document.querySelectorAll('#tutRings i.spot').length }; });
  ok(r.cur === 'heart' && !r.names.some((n) => /Moonwell/.test(n)) && r.names.includes('Firefly Glade') && !r.can, `the Heart Tree's list has no Moonwell (${r.names.join(', ')}), and a Heartseed cannot grow it`);
  ok(r.hs === 1 && r.open === '' && /Each card is a place/.test(r.text) && r.spot === 1, 'she explains the cards first, with the Firefly Glade ringed; no button answers yet, nor Esc');
  await say(); await page.waitForTimeout(500);
  r = await ptr(); const t1 = await st();
  ok(r.picks.join() === 'plantHs:glade' && r.ptr && /Tap Open the path on the Firefly Glade/.test(t1.text), `then the arrow is on the Firefly Glade's button ("${t1.text}")`);
  r = await page.evaluate(() => { const L = __lf; for (const el of document.querySelectorAll('#heart button:not(.tutpick)')) el.click(); return { hs: L.sanct().hs, open: ['picnic', 'glade', 'garden', 'meadow'].filter((k) => L.areaOpen(k)).join(), cur: L.UI.cur, dim: getComputedStyle(document.querySelector('#htBody [data-act="plantHs"][data-id="picnic"]')).pointerEvents }; });
  ok(r.hs === 1 && r.open === '' && r.cur === 'heart' && r.dim === 'none', 'every other place, and Done, are switched off: the Heartseed cannot go to the wrong place');
  await page.click('#htBody [data-act="plantHs"][data-id="glade"]'); await page.waitForTimeout(1200);
  r = await page.evaluate(() => { const L = __lf; return { hs: L.sanct().hs, glade: L.areaOpen('glade'), cur: L.UI.cur, text: document.getElementById('kyuText').textContent }; });
  ok(r.hs === 0 && r.glade && r.cur === 'hub' && /Watch the lantern path light up/.test(r.text), 'the Firefly Glade opens first, and you watch its path light up');
  ok(await until(() => /A new path/.test(document.getElementById('kyuText').textContent), 9000), 'then she says what the two ways are for');
  await say(); await page.waitForTimeout(2600);
  r = await page.evaluate(() => { const L = __lf, s = L.sanct(); s.hs = 1; const kept = L.tutSeedKept(); s.hs = 0; return { done: Object.keys(L.Save.d.tut.done).join(), kept }; });
  ok(r.done === 'wake,practice,seed,tree' && !r.kept, 'both ways are taught; from here every Heartseed is yours to plant where you like');
  // a player who somehow reaches the Heart Tree lesson empty-handed is given the seed it needs
  r = await page.evaluate(() => { const L = __lf, s = L.sanct(), hs0 = s.hs; const T = L.TUT_LESSONS.find((q) => q.id === 'tree'); s.hs = 0; T.begin(); const hs = s.hs; T.begin(); const again = s.hs; s.hs = 0; const S = L.TUT_LESSONS.find((q) => q.id === 'seed'); S.begin(); const seed = s.hs; s.hs = hs0; return { hs, again, seed }; });
  ok(r.hs === 1 && r.again === 1 && r.seed === 0, 'the Heart Tree lesson always has its seed; the Moonwell lesson tops up only before the first totem');

  // ---- a new place: Kyu comes to you and walks you through it. The follower does only what the arrows say, and at
  // every step first taps every other button it can find and presses Esc: none of that may change anything.
  const snap = () => page.evaluate(() => { const L = __lf, G = L.G, T = L.TUT, st = L.tutStep(), box = document.getElementById('kyuBox'), p = document.getElementById('tutPtr'), m = st && st.mark ? st.mark() : null;
    return { les: T.les && T.les.id, i: T.i, ok: !!T.ok, mode: box.hidden ? '' : box.className.replace('kyubox ', ''), text: box.hidden ? '' : document.getElementById('kyuText').textContent, picks: document.querySelectorAll('.tutpick').length, quiet: !!(st && st.quiet), ptr: !p.hidden, cur: L.UI.cur, lock: !!L.tutLock(), mark: m ? [m.x, m.y] : null, back: [...document.querySelectorAll('.tutpick')].some((e) => e.matches('[data-act="back"], #hubDone')), pan: !!(G.hub && G.hub.pan && G.t < G.hub.pan.t1), err: G.lastError || null, sig: [T.i, L.UI.cur, L.sanct().hs, L.Save.d.petals, (L.sanct().swarm || []).length, L.treatCount(), !!L.mealNow(), (L.sanct().decor || []).length, !!(G.hub && G.hub.holdDecor), !!L.UI.kGame, L.UI.kA || '', L.UI.kB || ''].join('|') }; });
  const wrong = (noEsc) => page.evaluate((noEsc) => { const L = __lf; let n = 0; for (const el of document.querySelectorAll('.screen.on button:not(.tutpick), #hub button:not(.tutpick), #upBtn, #totemBtn')) { if (el.closest('#kyuBox') || el.disabled || el.hidden) continue; el.click(); n++; } if (!noEsc) { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Escape', key: 'Escape' })); } return n; }, noEsc);
  const follow = async (ms) => {
    const out = { steps: [], bad: [], noPtr: [], taps: 0, wrongs: 0, stuck: null, les: null }; let last = '', same = 0; const t0 = Date.now();   // follows one lesson: waits for it to start, stops when it is over
    while (Date.now() - t0 < ms) {
      let s = await snap(); const key = `${s.les}|${s.i}|${s.mode}|${s.text}|${s.cur}|${s.picks}`;
      if (key !== last) { last = key; same = 0; if (s.les) out.steps.push(`${s.les}#${s.i} ${s.text}`); } else same++;
      if (s.err) { out.bad.push('error: ' + s.err); break; }
      if (!out.les && s.les) out.les = s.les;
      if (out.les && s.les !== out.les) break;
      if (!out.les) { if (Date.now() - t0 > 14000) break; await page.waitForTimeout(250); continue; }
      if (same > 110) { out.stuck = key; break; }
      if (s.les && s.lock && !s.ok && (s.picks || /say/.test(s.mode))) {   // try the wrong things first
        const n = await wrong(s.back); out.wrongs += n; const a = await snap();
        if (a.sig !== s.sig || a.les !== s.les) out.bad.push(`a wrong tap changed something at ${s.les}#${s.i} "${s.text}": ${s.sig} -> ${a.sig}`);
        s = a;
      }
      if (/say/.test(s.mode)) { await page.evaluate(() => document.getElementById('kyuBox').click()); await page.waitForTimeout(240); continue; }
      if (s.picks && !s.quiet) { if (!s.ptr) { await page.waitForTimeout(200); if (!(await snap()).ptr) out.noPtr.push(`${s.les}#${s.i}`); } const el = await page.$('.tutpick'); if (el) { try { await el.click({ timeout: 1500 }); out.taps++; } catch (e) { /* it moved: try again */ } } await page.waitForTimeout(400); continue; }
      if (s.mark && !s.ok && s.cur === 'hub') { await page.evaluate(([x, y]) => { const G = __lf.G; if (Math.hypot(G.player.x - x, G.player.y - y) > 30) { G.player.x = x + 6; G.player.y = y + 22; } }, s.mark); await page.waitForTimeout(450); continue; }
      await page.waitForTimeout(280);
    }
    return out;
  };
  const clean1 = (f, what) => ok(!f.stuck && f.bad.length === 0 && f.noPtr.length === 0 && f.taps > 0, `${what}: ${f.taps} taps on arrows, ${f.wrongs} wrong taps and Esc presses that changed nothing${f.stuck ? ' STUCK at ' + f.stuck : ''}${f.bad.length ? ' ' + f.bad.slice(0, 2).join(' ; ') : ''}${f.noPtr.length ? ' no arrow at ' + f.noPtr.join() : ''}`);
  r = await st();
  const kd = await page.evaluate(() => { const G = __lf.G, k = G.hub.kyu; return Math.hypot(k.x - G.player.x, k.y - G.player.y); });
  ok(r.les === 'glade2' && /Firefly Glade is open/.test(r.text), `the moment the path is lit, the glade's own lesson starts where you stand ("${r.text}")`);
  let f = await follow(60000);
  r = await page.evaluate(() => { const L = __lf, s = L.sanct(), G = L.G, k = G.hub.kyu; return { done: !!L.Save.d.tut.done.glade2, swarm: (s.swarm || []).join(), jar: s.jar.amber, fresh: Object.keys(L.Save.d.tut.fresh || {}).join() }; });
  clean1(f, 'the Firefly Glade, start to finish');
  ok(f.steps.some((t) => /Follow Kyu to the Firefly Stump/.test(t)) && f.steps.some((t) => /I caught an Amber Firefly for you/.test(t)) && f.steps.some((t) => /Tap a firefly/.test(t)) && f.steps.some((t) => /Tap Done/.test(t)), 'she leads you to the stump, gives you a first firefly, has you put it in your swarm, then Done');
  ok(r.done && r.swarm === 'amber' && r.jar === 1 && r.fresh === '', 'afterwards the Amber Firefly is in your swarm, and the lesson is kept as done');
  ok(kd < 900, 'Kyu came to you for it');

  // ---- the quest board, as the guide; then off to the first real night
  await page.waitForTimeout(1800);
  r = await st();
  ok(r.les === 'board2' && /quest board/.test(r.text), `next she shows the quest board ("${r.text}")`);
  // give the board a finished task, so the Claim step is there to be walked through
  await page.evaluate(() => { const L = __lf, T = L.taskList(); const t = T.day[0]; t.b = -1e9; t.m = 1e9; });
  f = await follow(60000);
  clean1(f, 'the quest board, start to finish');
  r = await page.evaluate(() => { const L = __lf, T = L.taskList(); return { done: !!L.Save.d.tut.done.board2, claimed: T.day.filter((t) => t.c).length, cur: L.UI.cur }; });
  ok(f.steps.some((t) => /Today has three small tasks/.test(t)) && f.steps.some((t) => /This week has three bigger ones/.test(t)) && f.steps.some((t) => /Below those are the quests/.test(t)) && f.steps.some((t) => /Tap Done/.test(t)), 'she reads the board with you: today, this week, the quests, then Done');
  ok(r.done && r.cur === 'hub' && (r.claimed === 1) === f.steps.some((t) => /Tap Claim/.test(t)), `a finished task gets a "Tap Claim" step of its own (${r.claimed} claimed)`);
  await page.waitForTimeout(1900);
  r = await st();
  ok(r.les === 'go' && /real night is waiting/.test(r.text), `then she sends you off ("${r.text}")`);
  await say(); await page.waitForTimeout(400);
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.player.x = 0; G.player.y = 204; return { lock: !!L.tutLock(), text: document.getElementById('kyuText').textContent, done: !!L.Save.d.tut.done.go }; });
  await page.waitForTimeout(700);
  const t2 = await st();
  ok(!r.lock && r.done && /Step onto the path/.test(r.text) && /^Start a night/.test(t2.prompt), 'an arrow marks the path, nothing is locked now, and the path answers');
  await page.evaluate(() => { __lf.TUT.goT = 99; }); await page.waitForTimeout(2600);

  // ---- every other place, each the moment it opens
  for (const [k, id, lead, checks] of [
    ['picnic', 'picnic2', /Follow Kyu to the campfire/, [/I brought you two Moonberries/, /Tap Moonberry$/, /Tap Moonberry again/, /Tap Cook/, /Tap Stir now/, /Tap your dish to serve it tonight/]],
    ['garden', 'garden2', /Follow Kyu to the Seed Box/, [/Tap a crop to sow every empty place/, /Tap Done/, /Walk up to a crop/]],
    ['meadow', 'meadow2', /Follow Kyu to the Seed Cart/, [/Tap a plant to buy it/, /tap Plant here/, /Tap Done planting/]]]) {
    await page.evaluate((k) => { const L = __lf; L.sanct().hs = 1; L.G.player.x = 40; L.G.player.y = 120; L.plantHeartseed(k); }, k);
    f = await follow(80000);
    clean1(f, `${k}: opened, and walked through`);
    r = await page.evaluate((id) => { const L = __lf, s = L.sanct(); return { done: !!L.Save.d.tut.done[id], meal: !!L.mealNow(), plots: L.sanct().plots ? L.sanct().plots.filter((p) => p.k).length : 0, wet: L.sanct().plots ? L.sanct().plots.filter((p) => p.w || p.wc === s.cyc).length : 0, decor: (s.decor || []).length, hold: !!L.G.hub.holdDecor, petals: L.Save.d.petals }; }, id);
    const miss = [lead].concat(checks).filter((re) => !f.steps.some((t) => re.test(t))).map(String);
    ok(r.done && miss.length === 0, `${k}: Kyu comes over, leads you there and has you do each thing once${miss.length ? ' (missing ' + miss.join(' ') + ')' : ''}`);
    if (k === 'picnic') ok(r.meal, 'the campfire lesson ends with a meal served for tonight');
    if (k === 'garden') ok(r.plots === 10 && r.wet >= 1, `the garden lesson ends with the field sown (${r.plots}) and a crop watered`);
    if (k === 'meadow') ok(r.decor === 1 && !r.hold, 'the meadow lesson ends with one plant in the ground and your hands empty');
  }
  // a shadow familiar came home: the Field of Familiars opened on the way back
  await page.evaluate(() => { const L = __lf, s = L.sanct(); L.famAll().bramble = { st: 'dark', fed: 0, trust: 0 }; s.areas.field = 1; L.Save.write(); L.enterHub(); L.UI.hubShow(); });
  f = await follow(60000);
  clean1(f, 'the Field of Familiars, the night a shadow comes home');
  ok(f.steps.some((t) => /A lost familiar came home with you/.test(t)) && f.steps.some((t) => /Follow Kyu to the shadow/.test(t)) && f.steps.some((t) => /favourite dish, three helpings/.test(t)) && await page.evaluate(() => !!__lf.Save.d.tut.done.field2), 'she takes you to the shadow and says what it needs');

  // ---- Kyu sits by the tree and can be asked
  await page.evaluate(() => { const G = __lf.G; G.player.x = 0; G.player.y = 120; }); await page.waitForTimeout(4600);
  r = await page.evaluate(() => { const L = __lf, G = L.G, k = G.hub.kyu; G.player.x = k.x - 30; G.player.y = k.y + 8; return { seat: Math.hypot(k.x - (L.HEART_T.x + 82), k.y - (L.HEART_T.y + 56)) }; });
  await page.waitForTimeout(600);
  const t3 = await st();
  ok(r.seat < 30 && /^Talk to Kyu/.test(t3.prompt) && !t3.les, 'with nothing to teach she sits by the Heart Tree, and you can talk to her');
  await page.click('#hubPrompt'); await page.waitForTimeout(500);
  r = await st();
  const free = await page.evaluate(() => ({ lock: !!__lf.tutLock(), skip: document.getElementById('kyuSkip').hidden }));
  ok(r.les === '_talk' && r.box && r.text.length > 10 && !free.lock && free.skip, `she tells you what to do next ("${r.text}"); a chat locks nothing`);
  await say(); await page.waitForTimeout(300);
  const nDone = await page.evaluate(() => Object.keys(__lf.Save.d.tut.done).length);
  r = await page.evaluate(() => ({ les: __lf.TUT.les, done: Object.keys(__lf.Save.d.tut.done).length }));
  ok(!r.les && r.done === nDone, 'a chat is not a lesson');

  // ---- Skip on her box: two taps, and the lesson is over for good
  await page.evaluate(() => { const L = __lf; delete L.Save.d.tut.done.board2; L.TUT.wait = 0; L.G.player.x = 0; L.G.player.y = 120; });
  ok(await until(() => __lf.TUT.les && __lf.TUT.les.id === 'board2', 5000), 'a lesson is running again');
  r = await page.evaluate(() => { const b = document.getElementById('kyuSkip'); const shown = !b.hidden; b.click(); return { shown, les: __lf.TUT.les && __lf.TUT.les.id, label: b.textContent }; });
  ok(r.shown && r.les === 'board2' && /Tap again to skip/.test(r.label), 'her box has a small Skip; one tap only asks "Tap again to skip"');
  r = await page.evaluate(() => { document.getElementById('kyuSkip').click(); const L = __lf; return { les: L.TUT.les, done: !!L.Save.d.tut.done.board2, lock: !!L.tutLock() }; });
  await page.waitForTimeout(600);
  ok(!r.les && r.done && !r.lock && await page.evaluate(() => document.getElementById('kyuBox').hidden && !document.getElementById('app').classList.contains('tutlock')), 'a second tap ends the lesson, keeps it as done, and everything answers again');

  // ---- switching lessons off in Settings
  r = await page.evaluate(() => { const L = __lf; L.Save.d.set.tutOff = true; delete L.Save.d.tut.done.picnic2; L.TUT.wait = 0; const A = L.AREAS.picnic; L.G.player.x = A.x - 40; L.G.player.y = A.y + 70; return 1; });
  await page.waitForTimeout(1500);
  r = await st();
  ok(!r.les && r.kyu, '"Skip Kyu\'s lessons" stops the lessons; Kyu stays');
  // ---- an older save: places already open get their walkthrough the next time you walk into them, not all at once
  r = await page.evaluate(() => { const L = __lf, T = L.Save.d.tut; L.Save.d.set.tutOff = false; for (const k of ['picnic2', 'garden2', 'meadow2']) delete T.done[k]; T.fresh = {}; L.TUT.wait = 0; L.G.player.x = 0; L.G.player.y = 120; return 1; });
  await page.waitForTimeout(1800);
  const far = await st();
  await page.evaluate(() => { const L = __lf, A = L.AREAS.garden; L.G.player.x = A.x + 20; L.G.player.y = A.y + 150; }); await page.waitForTimeout(1800);
  r = await st();
  ok(!far.les && r.les === 'garden2', 'a place that was already open waits until you walk into it');
  await page.evaluate(() => { const b = document.getElementById('kyuSkip'); b.click(); b.click(); }); await page.waitForTimeout(400);
  // ---- the testing button plays the home lessons again
  r = await page.evaluate(() => { const L = __lf; L.UI.settings('hub'); document.getElementById('testTut').click(); const d = L.Save.d.tut.done; return { tree: !!d.tree, board: !!d.board2, glade: !!d.glade2, seed: !!d.seed, practice: !!d.practice, label: document.getElementById('testTut').textContent }; });
  ok(!r.tree && !r.board && !r.glade && r.seed && r.practice && /Kyu starts again/.test(r.label), 'Settings, For testing: "Play Kyu\'s home lessons again" clears them from the Heart Tree lesson onward');
  { const errs = clean(errors); ok(errs.length === 0, 'no errors: ' + errs.slice(0, 3).join(' | ')); }
  await browser.close();

  // ---- a quiet clearing, and the familiar you play is not also walking about
  ({ browser, page, errors } = await open({ width: 1280, height: 720 }, { fresh: true, tutorial: true, save: { v: 1, tutV: 1, famV: 1, wgV: 1, set: Object.assign({ tutOff: true }, SET), chars: ['kit', 'pip', 'moss'], sel: 'kit', stats: { runs: 9 }, tut: { done: {} },
    sanct: { hs: 0, visits: 9, loopV: 1, level: 3, areas: { hub: 3, well: 1, picnic: 1, field: 1 }, fam: { pip: { st: 'pure', trust: 30 }, moss: { st: 'pure', trust: 30 } }, elves: [{ nm: 'Fen', k: 'archer', home: 0 }],
      residents: [{ sp: 'bunny', nm: 'Clover', home: 0 }, { sp: 'bird', nm: 'Wren', home: 0 }, { sp: 'mouse', fr: 'cinder', nm: 'Cinder', home: 0 }], treats: { tart: 3 } } } }));
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.enterHub(); L.UI.hubShow(); G.testMode = true; L.ksteps(60 * 20); const h = G.hub, R = h.R, F = L.AREAS.field;
    const mid = (e) => Math.hypot(e.x, e.y) < R + 40;
    const out = { wild: G.wild.length, wildMid: G.wild.filter(mid).length, pool: G.wild.filter((a) => Math.hypot(a.x - L.WG.x, a.y - L.WG.y) < 230).length, elves: (h.elves || []).length, fams: h.fams.map((f) => f.id).join(), famMid: h.fams.filter(mid).length, famField: h.fams.filter((f) => Math.hypot(f.x - F.x, f.y - F.y) < 200).length, kyu: !!h.kyu };
    // become Pip: Pip is no longer walking about, and Kit is not a familiar that walks
    L.Save.d.sel = 'pip'; G.char = 'pip'; L.ksteps(5); out.fams2 = h.fams.map((f) => f.id).join();
    L.Save.d.sel = 'kit'; G.char = 'kit'; L.ksteps(5); out.fams3 = h.fams.map((f) => f.id).join();
    return out; });
  ok(r.wild === 3 && r.wildMid === 0 && r.pool === 3, `no animals wander the clearing: the ${r.wild} with no grove yet keep to the moon pool in the Moonwell grove`);
  ok(r.elves === 0, 'an elf with no treehouse does not stand about in the clearing');
  ok(r.fams === 'pip,moss' && r.famMid === 0 && r.famField === 2, 'familiars keep to the Field of Familiars');
  ok(r.fams2 === 'kit,moss' && r.fams3 === 'pip,moss', 'change shape at home and the familiar you now play stops walking about (Kit takes its place); change back and it returns');
  r = await page.evaluate(() => { const L = __lf, G = L.G; const m = L.serveMeal('tart'); const g = G.wild.filter((a) => a.feast), A = L.AREAS.picnic; const near = g.filter((a) => Math.hypot(a.x - A.x, a.y - A.y) < 420).length; L.ksteps(60 * 4); const sat = G.wild.filter((a) => a.feast && a.feast.at).length; L.ksteps(60 * 16); const back = G.wild.filter((a) => Math.hypot(a.x - L.WG.x, a.y - L.WG.y) < 260).length;
    return { n: m && m.n, guests: g.length, near, sat, back, over: !G.hub.feast }; });
  ok(r.n === 3 && r.guests === 3 && r.near === 3 && r.sat === 3, 'for a feast the friends come up the path to the campfire and sit');
  ok(r.over && r.back === 3, 'and afterwards they are back at the moon pool');
  { const errs = clean(errors); ok(errs.length === 0, 'no errors: ' + errs.slice(0, 3).join(' | ')); }
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
