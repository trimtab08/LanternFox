const { open } = require('./lib');
(async () => {
  for (const [name, vp, o] of [['desktop', { width: 1280, height: 720 }, {}], ['phone', { width: 390, height: 844 }, { dpr: 3, touch: true, mobile: true }], ['big', { width: 1920, height: 1080 }, {}]]) {
    const { browser, page, errors } = await open(vp, o);
    const r = await page.evaluate(() => {
      __lf.sim(400, { seed: 5, char: 'kit', skill: 1 });
      __lf.stopTest();
      __lf.stress();
      for (let i = 0; i < 30; i++) __lf.bench(1);
      return { bench: __lf.bench(60) };
    });
    console.log(name, JSON.stringify(r));
    console.log(' errors', errors.filter((e) => !e.includes('ERR_FAILED')));
    await browser.close();
  }
})();
