const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: 'shots/L_title.png' });
  await page.click('[data-act="play"]'); await page.waitForTimeout(300); await page.click('#startBtn'); await page.waitForTimeout(300);
  await page.evaluate(() => { __lf.sim(150, { start: false, seed: 9 }); __lf.stopTest(); const G = __lf.G; G.bot = true; G.botLoopRate = 1; G.botSkill = 1; });
  for (let i = 0; i < 10; i++) { await page.waitForTimeout(700); await page.screenshot({ path: `shots/L_play_${i}.png` }); }
  console.log(await page.evaluate(() => ({ t: __lf.G.t, blooms: __lf.G.run.blooms, best: __lf.G.run.bestBloom, perf: __lf.G.run.perfects, gardens: __lf.G.gardens.length, st: __lf.G.state })));
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await page.evaluate(() => __lf.G.lastError || null));
  await browser.close();
})();
