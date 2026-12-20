// screenshots of the Sanctuary activities: tidy pieces, glowbugs, the picnic table, requests, the kitchen and the Glowbook
const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { dpr: 1 });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const loopAt = (cx, cy, R) => run(({ cx, cy, R }) => {
    const L = __lf, G = L.G; G.player.x = cx + R; G.player.y = cy; G.trail.length = 0; let done = false;
    for (let i = 0; i < 700 && !done; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; const tl = G.trail.length; L.hsteps(1); if (i > 30 && G.trail.length <= 1 && tl > 10) done = true; }
    L.Input.pad.x = 0; L.Input.pad.y = 0; return done;
  }, { cx, cy, R });
  await run(() => { const L = __lf, s = L.sanct(); s.level = 6; s.cyc = 3; s.frSeen = 1; s.friends = ['clover', 'pinch']; s.frArr = s.friends.slice(); for (const k of ['bower', 'lantern', 'oak', 'ring', 'burrow', 'treehouse']) s.seeds.push(L.keepsakeOf(k, k === 'treehouse' ? 3 : 2)); s.arrivals = ['bunny', 'bunny', 'bird', 'bird', 'mouse', 'mouse', 'snail', 'fawn', 'fawn', 'stag']; s.pantry = { berry: 6, dew: 4, hip: 3, cap: 5, acorn: 2 }; s.treats = { tart: 2, cookie: 1, soup: 1 }; s.recipes = { tart: 1, cookie: 1, soup: 1 }; s.bugs = { amber: 3, mint: 1, petal: 1 }; s.tasteSeen = { 'bunny:tart': 2 }; L.Save.write(); L.enterHub(); L.UI.hubShow(); L.G.testMode = true; });
  const spots = [[-300, -40], [300, -40], [-200, 330], [200, 330], [-130, -330], [130, -330]];
  for (const [x, y] of spots) { await run(() => { __lf.G.hub.sel = 0; }); await loopAt(x, y, 70); }
  await run(() => { const L = __lf, s = L.sanct(); s.reqs = []; s.reqCyc = -1; L.makeRequests(); const G = L.G; G.hub.bugs = []; for (let i = 0; i < 7; i++) L.spawnBug(); L.hsteps(60 * 20); for (let i = 0; i < 6; i++) L.spawnBug(); });
  await run(() => { const G = __lf.G; G.testMode = false; G.player.x = -40; G.player.y = 140; G.cam.x = -40; G.cam.y = 60; __lf.UI.hubShow(); });
  await run(() => { const t = document.querySelector('#toasts'); if (t) t.innerHTML = ''; });
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/a_center.png' });
  await run(() => { const G = __lf.G; G.player.x = 0; G.player.y = 0; G.cam.x = 0; G.cam.y = 60; __lf.UI.hubShow(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/a_wide.png' });
  await run(() => { const G = __lf.G; G.player.x = -300; G.player.y = 20; G.cam.x = -300; G.cam.y = -40; });
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/a_piece.png', clip: { x: 340, y: 100, width: 600, height: 480 } });
  // next to an animal with a treat
  await run(() => { const L = __lf, G = L.G; const a = G.wild.find((q) => q.res && !q.fr && q.res.nm); a.x = 60; a.y = -250; a.tx = a.x; a.ty = a.y; G.player.x = a.x + 22; G.player.y = a.y + 4; G.cam.x = a.x; G.cam.y = a.y - 30; });
  await run(() => { const t = document.querySelector('#toasts'); if (t) t.innerHTML = ''; });
  await page.waitForTimeout(400);
  await run(() => { const L = __lf, G = L.G; G.trail.length = 0; const a = G.wild.find((q) => q.res && !q.fr && q.res.nm); a.x = 60; a.y = -250; a.tx = a.x; a.ty = a.y; a.vx = a.vy = 0; for (const e of G.hub.elves) { e.x = -380; e.y = 120; e.tx = e.x; e.ty = e.y; } a.x = 380; a.y = 60; a.tx = a.x; a.ty = a.y; G.player.x = a.x + 22; G.player.y = a.y + 4; G.cam.x = a.x - 120; G.cam.y = a.y - 30; G.hub.near = null; });
  await page.waitForTimeout(120);
  await page.screenshot({ path: '/tmp/a_feed.png' });
  await run(() => { __lf.UI.kitchen(); document.querySelector('#kPantry [data-id="berry"]').click(); document.querySelector('#kPantry [data-id="hip"]').click(); document.querySelector('#kCook [data-act="kCook"]').click(); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/a_kitchen.png' });
  await run(() => { __lf.UI.kGame = null; __lf.UI.back(); __lf.UI.friends(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/a_friends.png' });
  await run(() => { document.querySelector('#friends .panel').scrollTop = 0; });
  // phone landscape
  await page.setViewportSize({ width: 844, height: 390 });
  await run(() => { __lf.UI.back(); const G = __lf.G; G.player.x = -60; G.player.y = 140; G.cam.x = -60; G.cam.y = 80; __lf.UI.hubShow(); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/a_phone.png' });
  await run(() => { __lf.UI.kitchen(); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/a_phone_kitchen.png' });
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  await browser.close();
})();
