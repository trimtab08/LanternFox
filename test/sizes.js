const { open } = require('./lib');
const sizes = [['se', { width: 375, height: 667 }, { dpr: 2, touch: true, mobile: true }], ['seland', { width: 667, height: 375 }, { dpr: 2, touch: true, mobile: true }], ['tablet', { width: 820, height: 1180 }, { dpr: 2, touch: true, mobile: true }]];
(async () => {
  for (const [n, vp, o] of sizes) {
    const save = { v: 1, petals: 3000, up: { choice: 1, reroll: 2, banish: 1 }, chars: ['kit', 'bramble', 'pip'], sel: 'kit', gloom: 0, gloomMax: 2 };
    const { browser, page, errors } = await open(vp, Object.assign({ save }, o));
    await page.screenshot({ path: `shots/${n}_a_title.png` });
    await page.tap('[data-act="play"]'); await page.waitForTimeout(300);
    await page.screenshot({ path: `shots/${n}_b_select.png` });
    await page.tap('#startBtn'); await page.waitForTimeout(300);
    await page.evaluate(() => { __lf.sim(100, { start: false, seed: 4 }); __lf.stopTest(); __lf.G.pendingLv = 2; });
    await page.waitForTimeout(600);
    const up = await page.evaluate(() => { const b = document.getElementById('upBtn'), r = b.getBoundingClientRect(); return !b.hidden && r.width > 30 && r.bottom <= innerHeight + 1 && r.top >= 0 && r.right <= innerWidth + 1; });
    await page.screenshot({ path: `shots/${n}_c0_upbtn.png` });
    console.log(n, 'upgrade button on screen', up);
    await page.tap('#upBtn');
    await page.waitForTimeout(700);
    const n4 = await page.evaluate(() => document.querySelectorAll('#cards .card').length);
    await page.screenshot({ path: `shots/${n}_c_levelup4.png` });
    const fits = await page.evaluate(() => { const r = document.querySelector('.lvbar').getBoundingClientRect(); return r.bottom <= innerHeight + 1; });
    console.log(n, 'cards', n4, 'bottom bar visible', fits);
    await page.evaluate(() => document.querySelector('#cards .card').click());
    await page.waitForTimeout(300);
    await page.evaluate(() => { document.getElementById('pauseBtn').click(); });
    await page.waitForTimeout(300);
    await page.evaluate(() => { const b = document.getElementById('giveUpBtn'); b.click(); b.click(); });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/${n}_d_over.png` });
    const againVisible = await page.evaluate(() => { const r = document.querySelector('[data-act="again"]').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; });
    console.log(n, 'play again visible without scrolling', againVisible, 'errors', errors.filter((e) => !e.includes('ERR_FAILED')));
    await browser.close();
  }
})();
