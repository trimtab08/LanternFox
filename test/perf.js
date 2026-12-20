const { open } = require('./lib');
(async () => {
  for (const [name, vp, o] of [['desktop', { width: 1280, height: 720 }, {}], ['phone', { width: 390, height: 844 }, { dpr: 3, touch: true, mobile: true }]]) {
    const { browser, page, errors } = await open(vp, o);
    const r = await page.evaluate(() => {
      const out = [];
      __lf.Save.d.up = { might: 3, hp: 2, armor: 2, regen: 3, cd: 2, area: 2 };
      __lf.sim(200, { seed: 21, char: 'kit', skill: 1 });
      for (const t of [200, 420, 560]) {
        if (__lf.G.state !== 'play') break;
        if (__lf.G.t < t) __lf.sim(t - __lf.G.t, { start: false });
        __lf.stopTest(); __lf.G.bot = true;
        for (let i = 0; i < 90; i++) __lf.bench(1);
        const b = __lf.bench(120);
        b.t = Math.round(__lf.G.t);
        out.push(b);
        __lf.G.testMode = true;
      }
      __lf.stopTest();
      return out;
    });
    console.log(name, JSON.stringify(r.map((b) => ({ t: b.t, renderMs: b.render.toFixed(2), updateMs: b.update.toFixed(3), enemies: b.enemies, parts: b.parts, projs: b.projs, gems: b.gems }))));
    console.log(' errors', errors.filter((e) => !e.includes('ERR_FAILED')));
    await browser.close();
  }
})();
