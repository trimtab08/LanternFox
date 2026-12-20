// screenshots of the phase 3 Sanctuary: every piece, residents, friends, elves, bubbles, tending, and the night's edge
const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { dpr: 1 });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const loopAt = (cx, cy, R) => run(({ cx, cy, R }) => {
    const L = __lf, G = L.G; G.player.x = cx + R; G.player.y = cy; G.trail.length = 0; let done = false;
    for (let i = 0; i < 700 && !done; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; const tl = G.trail.length; L.hsteps(1); if (i > 30 && G.trail.length <= 1 && tl > 10) done = true; }
    L.Input.pad.x = 0; L.Input.pad.y = 0; return done;
  }, { cx, cy, R });
  await run(() => { const L = __lf, s = L.sanct(); s.level = 6; s.cyc = 3; s.frSeen = 1; s.friends = ['clover', 'pinch', 'lumen', 'silverhorn']; s.frArr = s.friends.slice(); for (const k of Object.keys(L.KEEPSAKES)) s.seeds.push(L.keepsakeOf(k, k === 'treehouse' ? 3 : 2)); s.arrivals = ['bunny', 'bunny', 'bird', 'bird', 'mouse', 'mouse', 'snail', 'snail', 'fawn', 'fawn', 'bunny', 'bird', 'stag']; L.Save.write(); L.enterHub(); L.UI.hubShow(); L.G.testMode = true; });
  const spots = [[-300, -40], [300, -40], [-420, 180], [420, 180], [-200, 330], [200, 330], [-130, -330], [130, -330], [-420, -230], [420, -230], [0, 430]];
  for (const [x, y] of spots) { await run(() => { __lf.G.hub.sel = 0; }); await loopAt(x, y, 70); }
  await run(() => { __lf.hsteps(60 * 25); });
  const info = await run(() => { const L = __lf, G = L.G; return { pieces: G.groves.filter((g) => g.piece).map((g) => g.piece.k), res: L.residentCount(), homes: L.totalHomes(), wait: L.waitingCount(), elves: G.hub.elves.length, friends: G.wild.filter((a) => a.fr).length }; });
  console.log(JSON.stringify(info));
  await run(() => { const G = __lf.G; G.testMode = false; G.player.x = 0; G.player.y = 120; G.cam.x = 0; G.cam.y = 40; __lf.UI.hubShow(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/h_center.png' });
  for (const [i, [x, y]] of spots.entries()) {
    if (i > 10) break;
    await run(({ x, y }) => { const G = __lf.G; G.player.x = x; G.player.y = y + 60; G.cam.x = x; G.cam.y = y - 20; }, { x, y });
    await page.waitForTimeout(250);
    await page.screenshot({ path: `/tmp/h_p${i}.png`, clip: { x: 340, y: 100, width: 600, height: 480 } });
  }
  // pet an animal and talk to an elf, show bubbles
  await run(() => { const L = __lf, G = L.G; const a = G.wild.find((q) => q.res && !q.fr && q.home); G.player.x = a.x + 20; G.player.y = a.y + 6; G.cam.x = a.x; G.cam.y = a.y - 30; L.petAnimal(a); const f = G.wild.find((q) => q.fr === 'pinch'); if (f) { f.x = a.x - 70; f.y = a.y + 10; L.petAnimal(f); } const e = G.hub.elves[0]; if (e) { e.x = a.x + 80; e.y = a.y - 10; L.talkElf(e); } });
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/h_talk.png' });
  await run(() => { __lf.useTend('song'); });
  await page.waitForTimeout(1600);
  await page.screenshot({ path: '/tmp/h_song.png' });
  await run(() => { __lf.useTend('bloom'); __lf.useTend('firefly'); });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '/tmp/h_tend.png' });
  await run(() => { __lf.UI.friends(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/h_friends.png' });
  await run(() => { __lf.UI.back(); __lf.UI.bless(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/h_bless.png' });
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  await browser.close();
})();
