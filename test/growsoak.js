// growing-bigger soak: bots that grow at every dawn, drawn every 10 s, checked for bad numbers and runaway lists
const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const res = await page.evaluate(() => {
    const chars = ['kit', 'bramble', 'luna', 'sol'], out = [];
    __lf.Save.d.chars = ['kit', 'bramble', 'pip', 'moss', 'luna', 'ash', 'sol'];
    const lots = { might: 5, hp: 3, armor: 3, regen: 5, cd: 4, area: 3, speed: 3, dur: 2, magnet: 3, luck: 3, growth: 5, revive: 1, choice: 1 };
    let n = 0;
    for (const ch of chars) for (let k = 0; k < 2; k++) {
      __lf.Save.d.up = k ? lots : {};
      let r = __lf.sim(10, { seed: 1300 + n * 17, char: ch, skill: k ? 1 : 0.8, endless: 'grow' });
      const G = __lf.G;
      let frames = 0, bad = null, maxE = 0, maxParts = 0, rounds = [];
      while (G.state === 'play' && G.t < 2300) {
        const sc = G.scale;
        r = __lf.sim(10, { start: false, endless: 'grow' });
        if (G.scale !== sc) rounds.push(Math.round(G.t));
        if (r.error) { bad = r.error; break; }
        G.testMode = false; try { __lf.bench(1); frames++; } catch (e) { bad = String(e.stack || e); } G.testMode = true;
        if (bad) break;
        for (const e of G.enemies) if (!Number.isFinite(e.x) || !Number.isFinite(e.hp)) { bad = 'NaN enemy ' + e.type; break; }
        for (const t of G.totems || []) if (!Number.isFinite(t.hp) || !Number.isFinite(t.r)) { bad = 'NaN totem'; break; }
        if (!Number.isFinite(__lf.totalM2()) || !Number.isFinite(G.area.rx)) bad = 'NaN area';
        for (const id of __lf.NMAP.values()) if (!G.groveById.has(id)) { bad = 'stale nature map'; break; }
        if (G.groves.length > 40 || G.wild.length > 18) bad = 'caps exceeded';
        if (G.heart && (G.heart.cv.width > 1400 || G.heart.cv.height > 1400)) bad = 'heart patch too big';
        maxE = Math.max(maxE, G.enemies.length); maxParts = Math.max(maxParts, G.parts.length + G.fx.length);
        if (bad) break;
      }
      out.push({ ch, k, t: Math.round(G.t), scale: G.scale, rounds: rounds.join(','), m2: __lf.fmtArea(__lf.totalM2()), wallK: Math.round(G.area.k * 100) / 100, lv: G.player.level, maxE, maxParts,
        frames, bad, err: G.lastError || null, st: G.state });
      __lf.G.lastSummary = null; n++;
    }
    __lf.stopTest();
    return out;
  });
  for (const r of res) console.log(JSON.stringify(r));
  const bad = res.filter((r) => r.bad || r.err);
  const grew = res.filter((r) => r.scale >= 1).length, twice = res.filter((r) => r.scale >= 2).length;
  console.log('runs', res.length, 'grew once', grew, 'grew twice', twice, 'problems', bad.length, 'console errors', errors.filter((e) => !e.includes('ERR_FAILED')).length);
  await browser.close();
  process.exit(bad.length ? 1 : 0);
})();
