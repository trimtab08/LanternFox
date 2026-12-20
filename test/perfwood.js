// render + update cost with a dense wildwood on screen, desktop and phone-sized
const { open } = require('./lib');
(async () => {
  for (const vp of [{ width: 1280, height: 720 }, { width: 844, height: 390, dpr: 3 }]) {
    const { browser, page, errors } = await open({ width: vp.width, height: vp.height }, { dpr: vp.dpr || 1 });
    const r = await page.evaluate(() => {
      const L = __lf, G = L.G; L.sim(0.1, { seed: 2 }); L.stopTest(); G.testMode = true; G.player.need = 1e12; G.houndT = 1e9;
      const ess = ['bloom', 'glow', 'thorn', 'spore', 'root', 'bloom+root', 'glow+spore', 'thorn+root'];
      for (let k = 0; k < 20; k++) {
        const cx = (k % 5 - 2) * 240, cy = (Math.floor(k / 5) - 1.5) * 220, poly = [];
        for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; poly.push({ x: cx + Math.cos(a) * 105, y: cy + Math.sin(a) * 95 }); }
        const g = L.plantLoop(poly, Math.PI * 100 * 100, false, []);
        const es = ess[k % ess.length].split('+');
        for (let j = 0; j < 30; j++) L.feed(g, es[j % es.length], 5, cx + (j % 6 - 3) * 25, cy + (Math.floor(j / 6) - 2.5) * 25, 0, true);
      }
      L.stress();
      for (let i = 0; i < 120; i++) { G.player.hp = G.stats.maxHp; L.steps(1); }
      G.testMode = false;
      const b = L.bench(60);
      let plants = 0; for (const g of G.groves) for (const s of g.slots) if (s.tier) plants++;
      return { ...b, groves: G.groves.length, plants, wild: G.wild.length, vw: Math.round(G.vw), vh: Math.round(G.vh) };
    });
    console.log(vp.width + 'x' + vp.height, JSON.stringify(r), errors.filter((e) => !e.includes('ERR_FAILED')));
    await page.screenshot({ path: `shots/perf_${vp.width}.png` });
    await browser.close();
  }
})();
