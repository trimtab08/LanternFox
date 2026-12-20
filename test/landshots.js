// screenshots: each land with a grown forest, a village with elves, rarity cards, a unique, wild cards
const { open } = require('./lib');
const vp = process.argv[2] === 'land' ? { width: 844, height: 390 } : { width: 1280, height: 720 }, tag = process.argv[2] === 'land' ? 'land' : 'desk';
(async () => {
  const { browser, page, errors } = await open(vp, { dpr: tag === 'land' ? 3 : 1 });
  for (const land of ['desert', 'ash', 'frost', 'salt']) {
    const r = await page.evaluate((land) => {
      const L = __lf, G = L.G;
      L.sim(230, { seed: 77, skill: 1, land, cards: true });
      // grow the biggest grove into a village so it shows
      const g = G.groves.slice().sort((a, b) => b.life - a.life)[0];
      if (g) { const top = ['bloom', 'glow', 'thorn', 'spore', 'root'].reduce((a, e) => (g.ess[e] > g.ess[a] ? e : a), 'bloom'); L.feed(g, top, (land === 'salt' ? 2600 : land === 'frost' ? 900 : 520) - g.life, g.cx, g.cy, 0, true); G.player.x = g.cx + g.R * 0.6; G.player.y = g.cy + g.R * 0.2; G.cam.x = G.player.x; G.cam.y = G.player.y; }
      L.steps(90);
      L.stopTest(); G.state = 'play'; L.UI.hud();
      return { land: G.land, groves: G.groves.length, top: g && L.STAGES[g.stage] + ' Lv ' + g.lv, elves: G.elves.map((e) => e.k).join(','), blds: g && g.blds.length, err: G.lastError };
    }, land);
    await page.waitForTimeout(600);
    await page.evaluate(() => { __lf.G.state = 'pause'; });
    await page.screenshot({ path: `shots/land_${tag}_${land}.png` });
    console.log(JSON.stringify(r));
    await page.evaluate(() => { __lf.G.state = 'play'; });
  }
  // a rarity level-up and a unique card
  await page.evaluate(() => {
    const L = __lf, G = L.G;
    G.state = 'levelup';
    const cs = [{ k: 'w', id: 'beam', lv: 1 }, { k: 'p', id: 'lens', lv: 1 }, { k: 'w', id: 'whip', lv: 1 }];
    cs[0].r = 1; cs[0].lv = 2; cs[1].r = 2; cs[1].lv = 3; cs[2].r = 3; cs[2].lv = 5;
    cs.push({ k: 'u', id: 'u_heartbow' });
    L.UI.levelUp(cs);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `shots/land_${tag}_cards.png` });
  await page.evaluate(() => { const L = __lf, G = L.G; G.state = 'play'; L.UI.hud(); L.spawnStone(); const s = G.stones[G.stones.length - 1]; s.x = G.player.x + 90; s.y = G.player.y; L.activateStone(s); });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `shots/land_${tag}_wild.png` });
  await page.evaluate(() => { __lf.UI.pickWild(1); });
  await page.waitForTimeout(500);
  await page.evaluate(() => { const L = __lf, G = L.G; L.spawnStone(); const s = G.stones[G.stones.length - 1]; s.x = G.player.x - 120; s.y = G.player.y + 40; G.state = 'pause'; });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/land_${tag}_ribbon.png` });
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await page.evaluate(() => __lf.G.lastError || null));
  await browser.close();
})();
