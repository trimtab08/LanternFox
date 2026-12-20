// screenshots: each new realm grown into a village, with its ability and a swarm; the Glade panel; a calmer home
const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { dpr: 1 });
  await page.evaluate(() => { const s = __lf.sanct(); s.areas.glade = 3; s.jar = { amber: 3, cinderchime: 2, pixiedust: 2, neonmite: 1, sporelight: 2, rose: 2, moon: 1 }; s.bugs = Object.assign({}, s.jar); s.swarm = ['pixiedust', 'neonmite', 'cinderchime', 'sporelight']; __lf.Save.write(); });
  for (const [land, id] of [['fae', 'fairyring'], ['xeno', 'gravbloom'], ['stone', 'chord'], ['hollow', 'puffcap']]) {
    const r = await page.evaluate(({ land, id }) => {
      const L = __lf, G = L.G;
      L.sim(230, { seed: 77, skill: 1, land, cards: true });
      const g = G.groves.slice().sort((a, b) => b.life - a.life)[0];
      if (g) { const top = ['bloom', 'glow', 'thorn', 'spore', 'root'].reduce((a, e) => (g.ess[e] > g.ess[a] ? e : a), 'bloom'); L.feed(g, top, 900 - g.life, g.cx, g.cy, 0, true); }
      if (!G.inv.w.some((w) => w.id === id)) { if (G.inv.w.length >= 6) G.inv.w.pop(); G.inv.w.push({ id, lv: 5, cd: 0.1 }); }
      L.steps(150);
      if (G.player && g) { G.player.x = g.cx + 40; G.player.y = g.cy + 60; G.cam.x = G.player.x; G.cam.y = G.player.y; }
      for (let i = 0; i < 6; i++) { const b = G.run.nb[0]; if (b) break; }
      L.steps(40);
      L.stopTest(); G.state = 'play'; L.UI.hud();
      return { land: G.land, groves: G.groves.length, top: g && L.STAGES[g.stage], elves: [...new Set(G.elves.map((e) => e.sk))].join(','), wild: [...new Set(G.wild.map((a) => a.sp))].join(','), nb: G.run.nb.length, sw: G.swarmFx.length, w: G.inv.w.map((w) => w.id).join(','), err: G.lastError };
    }, { land, id });
    await page.waitForTimeout(500);
    await page.evaluate(() => { __lf.G.state = 'pause'; });
    await page.screenshot({ path: `shots/biome_${land}.png` });
    console.log(JSON.stringify(r));
    await page.evaluate(() => { __lf.G.state = 'play'; });
  }
  // the realm ability on a level-up card
  await page.evaluate(() => { const L = __lf, G = L.G; G.state = 'levelup'; L.UI.levelUp([{ k: 'w', id: 'chord', lv: 1 }, { k: 'w', id: 'beam', lv: 1 }, { k: 'p', id: 'lens', lv: 1 }]); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'shots/biome_card.png' });
  // the Glade and its swarm, and the realm picker
  await page.evaluate(() => { const L = __lf; L.stopTest(); L.enterHub(); L.UI.hubShow(); L.UI.glade(); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'shots/biome_glade.png' });
  await page.evaluate(() => { const L = __lf; L.UI.back(); L.Save.d.land = 'fae'; L.UI.select(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'shots/biome_select.png' });
  // a calmer home: unique animals out and about, fireflies by the Heart Tree
  await page.evaluate(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.UI.back();
    const mk = (sp, nm) => ({ sp, nm, home: 0, gt: Date.now(), lv: 40 });
    s.residents = ['bunny', 'bunny', 'bird', 'mouse', 'snail', 'fawn', 'bunny', 'bird', 'teacuphare', 'teacuphare', 'pixiecat', 'pebblepup', 'orbjelly', 'chimeling', 'stag'].map((sp, i) => mk(sp, 'N' + i));
    s.arrivals = []; L.Save.write(); L.enterHub(); L.UI.hubShow(); G.testMode = true; L.hsteps(60 * 20); G.testMode = false; G.player.x = 0; G.player.y = 140; G.cam.x = 0; G.cam.y = 60;
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'shots/biome_home.png' });
  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)));
  await browser.close();
})();
