// The Spell Arena: opens from the title, every ability can be switched on at every level and evolved,
// practice gloom appears and takes hits, nothing hurts you, nothing is saved, and Leave returns to the title.
const { open } = require('./lib');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 780, height: 390 }, { fresh: true, touch: true, mobile: true });   // a phone on its side, which is how the game is played
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => JSON.stringify(__lf.Save.d));
  await page.click('[data-act="arena"]'); await page.waitForTimeout(500);
  let s = await page.evaluate(() => { const L = __lf, G = L.G; return { arena: !!G.arena, st: G.state, bar: !document.getElementById('arena').hidden, sheet: !document.getElementById('aSheet').hidden, tiles: document.querySelectorAll('.atile').length, on: document.querySelectorAll('.atile.on').length, w: G.inv.w.map((w) => w.id), pause: document.getElementById('pauseBtn').classList.contains('on') }; });
  ok(s.arena && s.st === 'play' && s.bar && s.sheet, 'the arena opens with its bar and sheet');
  await page.waitForTimeout(900);
  { const v = await page.evaluate(() => { const L = __lf, G = L.G, c = document.getElementById('c').getBoundingClientRect(), sh = document.getElementById('aSheet').getBoundingClientRect(), bar = document.querySelector('.abar').getBoundingClientRect(); return { foxX: c.left + c.width * (0.5 + (G.player.x - G.cam.x) / G.vw), sheetLeft: sh.left, sheetBottom: sh.bottom, h: innerHeight, barRight: bar.right }; }); ok(v.foxX < v.sheetLeft - 30, `with the sheet open the fox is still in view (fox at ${Math.round(v.foxX)}, sheet from ${Math.round(v.sheetLeft)})`); ok(v.barRight <= v.sheetLeft + 1 && v.sheetBottom <= v.h, `the bar and the sheet do not overlap (bar ends ${Math.round(v.barRight)}, sheet starts ${Math.round(v.sheetLeft)})`); }
  ok(s.tiles === 20, `20 ability tiles: 16 weapons and 4 realm abilities (${s.tiles})`);
  ok(s.on === 1 && s.w.length === 1, `it starts with one ability on (${s.w})`);
  ok(!s.pause, 'the night pause button is hidden');
  const fit = await page.evaluate(() => { const r = document.getElementById('arena').getBoundingClientRect(), b = [...document.querySelectorAll('#arena button')].map((e) => e.getBoundingClientRect()); return { w: innerWidth, h: innerHeight, right: Math.max(...b.map((q) => q.right)), small: b.filter((q) => q.height < 43.5).length, top: r.top }; });
  ok(fit.right <= fit.w + 0.5, `nothing runs off the side of a phone (${Math.round(fit.right)} of ${fit.w})`);
  ok(fit.small === 0, `every control is at least 44 tall (${fit.small} smaller)`);
  await page.waitForTimeout(2500);
  s = await page.evaluate(() => { const G = __lf.G; return { foes: G.enemies.filter((e) => !e.dead).length, demo: G.enemies.every((e) => e.demo), hp: G.player.hp, max: G.stats.maxHp, lvl: G.player.level }; });
  ok(s.foes >= 4 && s.demo, `practice gloom appears (${s.foes})`);
  // every ability, at each level setting, runs without an error and draws
  await page.click('[data-act="aAll"]');
  for (const lv of ['1', '3', '5', 'evo']) {
    await page.click(`[data-act="aLv"][data-id="${lv}"]`); await page.waitForTimeout(lv === 'evo' ? 5000 : 2500);
    s = await page.evaluate(() => { const G = __lf.G; return { n: G.inv.w.length, ids: G.inv.w.map((w) => w.id + w.lv).join(' '), evolved: G.inv.w.filter((w) => __lf.WEAPONS[w.id].evolved).length, err: G.lastError || null, projs: G.projs.length, fx: G.fx.length, zones: G.zones.length, hp: G.player.hp, max: G.stats.maxHp }; });
    ok(s.n === 20 && !s.err, `level ${lv}: all 20 run (${s.projs} projectiles, ${s.fx} effects, ${s.zones} zones)${s.err ? ' ERROR ' + s.err : ''}`);
    if (lv === 'evo') ok(s.evolved === 16, `Evolved swaps in all 16 evolutions (${s.evolved})`);
    ok(s.hp === s.max, `level ${lv}: you take no damage`);
  }
  await page.click('[data-act="aBoost"][data-id="twin"]'); await page.click('[data-act="aCards"]');
  s = await page.evaluate(() => { const G = __lf.G; return { amount: G.stats.amount, uniq: Object.keys(G.uniq).length }; });
  ok(s.amount >= 2, `Twin Tails adds projectiles (${s.amount})`); ok(s.uniq === 12, `Wild Card powers switch on for every ability line (${s.uniq})`);
  await page.click('[data-act="aNone"]'); await page.click('[data-act="aLv"][data-id="1"]'); await page.click('[data-act="aW"][data-id="bolt"]'); await page.click('[data-act="aTough"]');
  await page.click('[data-act="aFoes"][data-id="crowd"]'); await page.click('[data-act="aWalk"]'); await page.waitForTimeout(3500);
  s = await page.evaluate(() => { const G = __lf.G; return { foes: G.enemies.filter((e) => !e.dead).length, moving: G.enemies.filter((e) => e.spd > 0).length, lvl: G.player.level, pend: G.pendingLv }; });
  ok(s.foes >= 10 && s.moving > 0, `Crowd and "come at you" work (${s.foes} gloom, ${s.moving} moving)`);
  ok(s.lvl === 1 && !s.pend, 'no level-ups in the arena');
  await page.click('[data-act="aSlow"]'); const t0 = await page.evaluate(() => __lf.G.t); await page.waitForTimeout(1000); const t1 = await page.evaluate(() => __lf.G.t);
  ok(t1 - t0 > 0.3 && t1 - t0 < 0.7, `half speed runs the clock at half (${(t1 - t0).toFixed(2)} s in 1 s)`);
  for (const k of ['frost', 'stone']) { await page.click(`[data-act="aLand"][data-id="${k}"]`); await page.waitForTimeout(700); }
  s = await page.evaluate(() => ({ land: __lf.G.land, err: __lf.G.lastError || null })); ok(s.land === 'stone' && !s.err, 'the ground can be changed');
  await page.screenshot({ path: '/tmp/ui/arena_phone.jpg', type: 'jpeg', quality: 82 });
  await page.click('[data-act="aOpen"]'); await page.waitForTimeout(1200);
  ok(await page.evaluate(() => document.getElementById('aSheet').hidden), 'the sheet hides');
  await page.screenshot({ path: '/tmp/ui/arena_phone2.jpg', type: 'jpeg', quality: 82 });
  await page.click('[data-act="aExit"]'); await page.waitForTimeout(500);
  s = await page.evaluate(() => { const L = __lf, G = L.G; return { arena: !!G.arena, st: G.state, cur: L.UI.cur, bar: document.getElementById('arena').hidden, noTot: !!G.noTotems }; });
  ok(!s.arena && s.st === 'menu' && s.cur === 'title' && s.bar && !s.noTot, 'Leave returns to the title and tidies up');
  const after = await page.evaluate(() => JSON.stringify(__lf.Save.d));
  ok(before === after, 'the save is untouched' + (before === after ? '' : ' (changed)'));
  if (before !== after) { const a = JSON.parse(before), b = JSON.parse(after); console.log('   changed keys:', Object.keys(b).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).join(', ')); }
  const errs = errors.filter((e) => !/ERR_FAILED/.test(e)); ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); await browser.close(); process.exit(fails ? 1 : 0);
})();
