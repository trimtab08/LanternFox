// staged screenshots of the Sanctuary
const { open } = require('./lib');
(async () => {
  for (const [name, vp, o] of [['desk', { width: 1280, height: 720 }, {}], ['land', { width: 844, height: 390 }, { touch: true, mobile: true, dpr: 3 }]]) {
    const { browser, page, errors } = await open(vp, Object.assign({ save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } }, o));
    // a couple of nights to bring seeds and animals home
    const got = await page.evaluate(() => {
      const L = __lf, out = [];
      for (let k = 0; k < 2; k++) {
        L.sim(330, { seed: 400 + k * 11, skill: 0.6 });
        const G = L.G;
        G.state = 'play'; G.testMode = false;
        G.player.hp = 0; G.state = 'dying'; G.dieT = 0.01;
        L.endRun(false);
        out.push(G.lastSummary && G.lastSummary.home);
      }
      L.stopTest();
      return out;
    });
    console.log(name, 'home', JSON.stringify(got.map((h) => h && { seeds: h.seeds.map((s) => s.kind + ':' + s.stage), animals: h.animals })));
    await page.evaluate(() => document.querySelector('[data-act="home"]') && document.querySelector('[data-act="home"]').click());
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/hub_${name}_title.png` });
    await page.evaluate(() => document.querySelector('[data-act="sanct"]').click());
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `shots/hub_${name}_arrive.png` });
    // plant a seed by drawing a loop to the left of the Heart Tree
    await page.evaluate(() => {
      const L = __lf, G = L.G;
      const cx = -300, cy = -60, R = 80;
      G.player.x = cx + R; G.player.y = cy; G.trail.length = 0;
      for (let i = 0; i < 600; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; L.hsteps(1); if (L.Save.d.sanct.plants > 0) break; }
      L.Input.pad.x = 0; L.Input.pad.y = 0; G.testMode = false;
    });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `shots/hub_${name}_planted.png` });
    console.log(name, await page.evaluate(() => ({ plants: __lf.Save.d.sanct.plants, groves: __lf.G.groves.map((g) => g.kind + ':' + g.stage), wild: __lf.G.wild.map((a) => a.sp), level: __lf.Save.d.sanct.level, res: __lf.Save.d.sanct.residents.length, err: __lf.G.lastError })));
    await page.evaluate(() => { const G = __lf.G; G.player.x = 190; G.player.y = 90; });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/hub_${name}_well.png` });
    await page.evaluate(() => document.querySelector('#hubPrompt').click());
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/hub_${name}_nights.png` });
    await page.evaluate(() => document.querySelector('[data-act="visit"]').click());
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `shots/hub_${name}_visit.png` });
    await page.evaluate(() => document.querySelector('[data-act="hubLeave"]').click());
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('[data-act="hubBless"]').click());
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/hub_${name}_bless.png` });
    console.log(name, 'errors', errors.filter((e) => !e.includes('ERR_FAILED')), await page.evaluate(() => __lf.G.lastError || null));
    await browser.close();
  }
})();
