const { open } = require('./lib');
const n = +process.argv[2] || 30, skill = +(process.argv[3] ?? 0.5);
(async () => {
  const { browser, page } = await open({ width: 1280, height: 720 });
  const res = await page.evaluate(({ n, skill }) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      let r = __lf.sim(900, { seed: 5000 + i * 31, char: 'kit', skill });
      const R = __lf.G.run;
      out.push({ won: r.won, t: Math.round(r.t), from: R.dmgFrom || {}, by: R.dmgBy || {}, evo: r.evolves, hol: r.hollow, ch: r.chests, lv: r.level, inv: r.inv.join(' ') });
    }
    __lf.stopTest();
    return out;
  }, { n, skill });
  const agg = (rows, key) => { const a = {}; for (const r of rows) { const tot = Object.values(r[key]).reduce((x, y) => x + y, 0) || 1; for (const k in r[key]) a[k] = (a[k] || 0) + r[key][k] / tot / rows.length; } return Object.entries(a).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + ':' + (v * 100).toFixed(0) + '%').join(' '); };
  const W = res.filter((r) => r.won), Lo = res.filter((r) => !r.won);
  console.log('wins', W.length, 'losses', Lo.length);
  console.log('LOSS dmg taken from:', agg(Lo, 'from'));
  console.log('LOSS dmg dealt by:  ', agg(Lo, 'by'));
  console.log('WIN  dmg dealt by:  ', agg(W, 'by'));
  console.log('loss times:', Lo.map((r) => r.t).sort((a, b) => a - b).join(' '));
  console.log('loss evo/hollow/chests/lv:', Lo.map((r) => `${r.evo}/${r.hol}/${r.ch}/${r.lv}`).join(' '));
  console.log('win  evo/hollow/chests/lv:', W.map((r) => `${r.evo}/${r.hol}/${r.ch}/${r.lv}`).join(' '));
  for (const r of Lo.slice(0, 6)) console.log('L', r.t, r.inv);
  await browser.close();
})();
