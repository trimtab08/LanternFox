const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const res = await page.evaluate(() => {
    const chars = ['kit', 'bramble', 'pip', 'moss', 'luna', 'ash', 'sol'], out = [];
    __lf.Save.d.chars = chars.slice();
    let n = 0;
    for (const ch of chars) for (let k = 0; k < 4; k++) {
      __lf.Save.d.up = k % 2 ? { might: 5, hp: 3, armor: 3, regen: 5, cd: 4, area: 3, speed: 3, dur: 2, magnet: 3, luck: 3, growth: 5, revive: 1, choice: 1 } : {};
      __lf.Save.d.gloom = k === 3 ? 3 : 0; __lf.Save.d.gloomMax = 3;
      let r = __lf.sim(10, { seed: 900 + n * 13, char: ch, skill: k % 2 ? 1 : 0.5 });
      let frames = 0, bad = null;
      while (__lf.G.state === 'play' && __lf.G.t < 1500) {
        r = __lf.sim(10, { start: false });
        if (r.error) { bad = r.error; break; }
        __lf.G.testMode = false; try { __lf.bench(1); frames++; } catch (e) { bad = String(e.stack || e); } __lf.G.testMode = true;
        if (bad) break;
        const G = __lf.G;
        for (const e of G.enemies) if (!Number.isFinite(e.x) || !Number.isFinite(e.hp)) { bad = 'NaN enemy ' + e.type; break; }
        for (const g of G.gems) if (!Number.isFinite(g.x) || !Number.isFinite(g.v)) { bad = 'NaN gem'; break; }
        if (!Number.isFinite(G.run.coins)) bad = 'NaN coins';
        for (const a of G.wild) if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) { bad = 'NaN animal ' + a.sp; break; }
        for (const g of G.groves) if (!Number.isFinite(g.life) || !Number.isFinite(g.cx) || !g.cells.length) { bad = 'bad grove ' + g.id; break; }
        for (const id of __lf.NMAP.values()) if (!G.groveById.has(id)) { bad = 'stale nature map'; break; }
        if (G.groves.length > 40 || G.wild.length > 18) bad = 'caps exceeded';
        if (bad) break;
      }
      out.push({ ch, k, t: Math.round(__lf.G.t), won: __lf.G.won, groves: __lf.G.groves.length, wild: __lf.G.wild.length, stage: __lf.G.run.bestStage, evo: __lf.G.run.evolves, frames, bad, err: __lf.G.lastError || null, petals: __lf.Save.d.petals });
      n++;
    }
    __lf.stopTest();
    return out;
  });
  const bad = res.filter((r) => r.bad || r.err);
  for (const r of res) console.log(JSON.stringify(r));
  console.log('runs', res.length, 'problems', bad.length, 'console errors', errors.filter((e) => !e.includes('ERR_FAILED')).length);
  await browser.close();
})();
