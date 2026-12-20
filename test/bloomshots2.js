const { open } = require('./lib');
(async () => {
  const name = process.argv[2] || 'desktop';
  const vp = name === 'desktop' ? [{ width: 1280, height: 720 }, {}] : [{ width: 844, height: 390 }, { dpr: 2, touch: true, mobile: true }];
  const { browser, page, errors } = await open(vp[0], vp[1]);
  await page.click('[data-act="play"]'); await page.waitForTimeout(300); await page.click('#startBtn'); await page.waitForTimeout(400);
  await page.evaluate(() => {
    const L = __lf, G = L.G; L.sim(130, { start: false, seed: 12 }); L.stopTest();
    G.player.inv = 1e9; G.inv.w.length = 0; G.spawnAcc = -1e9; G.events.length = 0;
    const p = G.player, cx = p.x + 64, cy = p.y;
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = 10 + Math.random() * 45; const e = L.spawn(['blob', 'moth', 'bramble', 'blob'][i % 4], cx + Math.cos(a) * r, cy + Math.sin(a) * r); e.spd *= 0.4; }
    G.bot = true;
    G.forceMove = () => { const q = G.player, dx = q.x - cx, dy = q.y - cy, d = Math.hypot(dx, dy) || 1, rc = (64 - d) / 64; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); return { x: x / l, y: y / l }; };
  });
  const t0 = Date.now(); let shot = 0, b0 = await page.evaluate(() => __lf.G.run.blooms);
  while (Date.now() - t0 < 9000 && shot < 3) {
    const b = await page.evaluate(() => __lf.G.run.blooms);
    if (b > b0) { b0 = b; await page.waitForTimeout(60); await page.screenshot({ path: `shots/BB_${name}_${shot++}.png` }); }
    await page.waitForTimeout(30);
  }
  await page.evaluate(() => { __lf.G.forceMove = null; });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `shots/BB_${name}_garden.png` });
  console.log(name, 'shots', shot, await page.evaluate(() => ({ blooms: __lf.G.run.blooms, best: __lf.G.run.bestBloom, perfects: __lf.G.run.perfects })), 'errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  await browser.close();
})();
