const { open } = require('./lib');
(async () => {
  const { browser, page } = await open({ width: 1280, height: 720 });
  const out = await page.evaluate(() => {
    const G = __lf.G, rows = [];
    let r = __lf.sim(30, { seed: 1000 + 4 * 77, char: 'kit', skill: 1 });
    for (let k = 0; k < 14 && r.state === 'play'; k++) {
      r = __lf.sim(20, { start: false });
      const p = G.player; let tot = 0, near = 0, far = 0, md = 0;
      for (const g of G.gems) { const d = Math.hypot(g.x - p.x, g.y - p.y); tot += g.v; md += d; if (d < 300) near += g.v; if (d > 800) far += g.v; }
      let crowd = 0; for (const e of G.enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < 150) crowd++;
      rows.push({ t: Math.round(G.t), lv: p.level, xp: Math.round(p.xp) + '/' + p.need, kills: G.run.kills, gems: G.gems.length, gemVal: tot, near, far, meanD: Math.round(md / Math.max(1, G.gems.length)), crowd, enemies: G.enemies.length, hp: Math.round(p.hp), pos: Math.round(p.x) + ',' + Math.round(p.y) });
    }
    __lf.stopTest();
    return rows;
  });
  for (const r of out) console.log(JSON.stringify(r));
  await browser.close();
})();
