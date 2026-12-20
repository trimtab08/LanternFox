const { open } = require('./lib');
const save = { v: 1, petals: 900, totalPetals: 900, up: {}, chars: ['kit', 'bramble'], sel: 'kit', stats: { runs: 5, bestTime: 400, bestLevel: 20, kills: 4000, saved: 14, rescued: 3 }, quests: {}, set: { sfx: false, music: false, shake: true, nums: true }, guide: { g: { bloom: 3, spore: 1, 'bloom+root': 1, 'glow+spore': 2, thorn: 1 }, w: { bunny: 4, fawn: 2, snail: 1 } }, tips: { plant: 1, grow: 1 } };
(async () => {
  for (const [name, vp, o] of [['desk', { width: 1280, height: 720 }, {}], ['land', { width: 844, height: 390 }, { touch: true, mobile: true, dpr: 3 }], ['port', { width: 390, height: 844 }, { touch: true, mobile: true, dpr: 3 }]]) {
    const { browser, page, errors } = await open(vp, Object.assign({ save }, o));
    await page.waitForTimeout(9000);
    await page.screenshot({ path: `shots/ui_${name}_title.png` });
    await page.evaluate(() => document.querySelector('[data-act="guide"]').click());
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/ui_${name}_guide.png` });
    await page.evaluate(() => document.querySelector('#guide .tab[data-id="wild"]').click());
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/ui_${name}_guide_wild.png` });
    // a short run, then the summary with the forest map
    await page.evaluate(() => { const L = __lf; L.sim(260, { seed: 41, skill: 0.6 }); L.stopTest(); });
    await page.evaluate(() => { const G = __lf.G; G.state = 'play'; G.run.final = false; G.testMode = false; });
    await page.evaluate(() => { const G = __lf.G; G.player.hp = 0; G.state = 'dying'; G.dieT = 0.05; });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `shots/ui_${name}_over.png` });
    console.log(name, await page.evaluate(() => ({ cur: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, groves: __lf.G.groves.length, err: __lf.G.lastError })), errors.filter((e) => !e.includes('ERR_FAILED')));
    await browser.close();
  }
})();
