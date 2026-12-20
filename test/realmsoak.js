// long nights in every realm, with a swarm and the realm abilities in play: no NaNs, no crashes, render holds up
const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const res = await page.evaluate(() => {
    const L = __lf, out = [], s = L.sanct(); let n = 0;
    s.areas.glade = 5; s.jar = { amber: 3, cinderchime: 2, pixiedust: 2, neonmite: 1, sporelight: 1, golden: 1 }; s.bugs = Object.assign({}, s.jar);
    for (const land of L.LAND_KEYS) for (let k = 0; k < 2; k++) {
      s.swarm = k ? ['cinderchime', 'pixiedust', 'neonmite', 'sporelight', 'golden', 'amber'] : [];
      L.Save.d.up = k ? { might: 5, hp: 3, armor: 3, regen: 5, cd: 4, area: 3, speed: 3, dur: 2, magnet: 3, luck: 3, growth: 5, revive: 1, choice: 1 } : {};
      if (!L.landUnlocked(land)) (L.Save.d.lands || (L.Save.d.lands = [])).push(land);
      let r = L.sim(10, { seed: 300 + n * 17, land, skill: k ? 1 : 0.6 }), frames = 0, bad = null;
      while (L.G.state === 'play' && L.G.t < 900) {
        r = L.sim(10, { start: false });
        if (r.error) { bad = r.error; break; }
        L.G.testMode = false; try { L.bench(1); frames++; } catch (e) { bad = String(e.stack || e); } L.G.testMode = true;
        if (bad) break;
        const G = L.G;
        if (!Number.isFinite(G.run.coins)) bad = 'NaN coins';
        for (const e of G.enemies) if (!Number.isFinite(e.x) || !Number.isFinite(e.hp)) { bad = 'NaN enemy ' + e.type; break; }
        for (const f of G.swarmFx || []) if (!Number.isFinite(f.x) || !Number.isFinite(f.y)) { bad = 'NaN swarm'; break; }
        for (const b of G.run.nb || []) if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) { bad = 'NaN firefly'; break; }
        for (const z of G.zones) if (!Number.isFinite(z.x) || !Number.isFinite(z.r)) { bad = 'NaN zone ' + z.k; break; }
        if (bad) break;
      }
      const G = L.G;
      out.push({ land, k, t: Math.round(G.t), won: G.won, w: G.inv.w.map((w) => w.id).join(','), bugs: Object.values(G.run.bugs || {}).reduce((a, b) => a + b, 0), frames, bad, err: G.lastError || null });
      L.stopTest(); n++;
    }
    return out;
  });
  const bad = res.filter((r) => r.bad || r.err);
  for (const r of res) console.log(JSON.stringify(r));
  console.log('runs', res.length, 'problems', bad.length, 'console errors', errors.filter((e) => !e.includes('ERR_FAILED')).length);
  await browser.close();
})();
