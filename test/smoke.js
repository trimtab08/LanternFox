const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  await page.screenshot({ path: 'shots/title_desktop.png' });
  const r = await page.evaluate(() => { const o = __lf.sim(90, { seed: 7 }); __lf.stopTest(); return o; });
  console.log(JSON.stringify(r));
  console.log('lastError', await page.evaluate(() => __lf.G.lastError || null));
  console.log('ERRORS', errors);
  await browser.close();
})();
