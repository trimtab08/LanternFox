const { open } = require('./lib');
(async () => {
  const name = process.argv[2] || 'desktop';
  const vp = name === 'desktop' ? [{ width: 1280, height: 720 }, {}] : [{ width: 390, height: 844 }, { dpr: 2, touch: true, mobile: true }];
  const { browser, page, errors } = await open(vp[0], vp[1]);
  await page.click('[data-act="play"]'); await page.waitForTimeout(300); await page.click('#startBtn'); await page.waitForTimeout(500);
  await page.evaluate(() => { const L = __lf, G = L.G; L.sim(200, { start: false, seed: 12 }); L.stopTest(); G.player.hp = G.stats.maxHp; G.player.inv = 1e9; G.inv.w.length = 0; const p = G.player; for (let i = 0; i < 34; i++) { const a = Math.random() * 6.28, r = 40 + Math.random() * 120; L.spawn(['blob', 'moth', 'bramble', 'shroom', 'snip'][i % 5], p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } G.bot = true; G.botLoopRate = 1; G.botSkill = 1; G.botLoopT = 0; });
  let shots = 0;
  for (let i = 0; i < 40 && shots < 6; i++) {
    await page.waitForTimeout(120);
    const fx = await page.evaluate(() => __lf.G.fx.some((f) => f.k === 'bloom' && f.life > 0.2));
    if (fx) { await page.screenshot({ path: `shots/B_${name}_${shots++}.png` }); await page.waitForTimeout(500); }
  }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `shots/B_${name}_after.png` });
  console.log(name, 'captured', shots, await page.evaluate(() => ({ blooms: __lf.G.run.blooms, best: __lf.G.run.bestBloom, perfects: __lf.G.run.perfects, gardens: __lf.G.gardens.length })));
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await page.evaluate(() => __lf.G.lastError || null));
  await browser.close();
})();
