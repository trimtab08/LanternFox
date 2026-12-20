// usage: node test/balance.js <runs> <char> <skill> <metaPreset> [maxSeconds]
const { open } = require('./lib');
const runs = +process.argv[2] || 6, ch = process.argv[3] || 'kit', skill = +(process.argv[4] ?? 1), preset = process.argv[5] || 'none', maxS = +process.argv[6] || 900, seedBase = +process.argv[7] || 1000, loop = process.argv[8] || 'bloom', home = +(process.argv[9] || 0), land = process.argv[10] || 'desert', cards = process.argv[11] === 'cards';
const PRESETS = {
  none: {},
  some: { might: 2, hp: 1, armor: 1, regen: 2, magnet: 1, greed: 2, speed: 1 },
  lots: { might: 4, hp: 3, armor: 2, regen: 4, cd: 2, area: 2, speed: 2, dur: 1, magnet: 2, luck: 2, growth: 3, greed: 3, reroll: 2, revive: 1 },
};
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const res = await page.evaluate(({ runs, ch, skill, up, maxS, seedBase, loop, home, land, cards }) => {
    const out = [];
    __lf.Save.d.up = up; __lf.Save.d.chars = ['kit','bramble','pip','moss','luna','ash','sol'];
    const sc = __lf.sanct();
    const setHome = () => { sc.level = home; sc.seeds.length = 0; sc.arrivals.length = 0; sc.residents = home ? Array.from({ length: 12 }, (_, i) => ({ sp: ['bunny', 'bird', 'mouse', 'fawn'][i % 4], home: 0, gt: Date.now() })) : []; sc.groves = home ? Array.from({ length: 5 }, (_, i) => ({ id: 900 + i, p: [], ess: { bloom: 60, glow: 30, thorn: 0, spore: 0, root: 0 }, life: 110, heart: 0, a: 0, spread: 0, se: [] })) : []; };
    for (let i = 0; i < runs; i++) {
      const cp = [];
      setHome();
      let r = __lf.sim(60, { seed: seedBase + i * 77, char: ch, skill, loop, land, cards });
      cp.push(r.level);
      while (r.state === 'play' && r.t < maxS - 1) { r = __lf.sim(60, { start: false, skill, cards }); cp.push(r.level + (r.state !== 'play' ? '†' : '')); }
      const s = __lf.G.lastSummary;
      out.push({ t: Math.round(r.t), lv: r.level, kills: r.kills, won: r.won, momT: r.motherT, holT: r.hollowT, hol: r.hollow, mom: r.mother, ch: r.chests, evo: r.evolves, petals: s ? s.pr.earned + __lf.G.run.banked : null, maxE: r.maxEnemies, ms: r.msPerSec.toFixed(1), stT: r.stageT, wood: `g${r.groves} st${r.stage} tr${r.trees} w${r.wild} res${r.rescued} lost${r.lost} k${r.kinds} bl${r.blooms}/${r.bestBloom}`, cp: cp.join(' '), inv: r.inv.join(','), boss: r.bossHp.join(' '), lv2: __lf.G.run.bestLv, elves: __lf.G.run.elves });
      __lf.G.lastSummary = null;
    }
    __lf.stopTest();
    return out;
  }, { runs, ch, skill, up: PRESETS[preset], maxS, seedBase, loop, home, land, cards });
  if (runs <= 12) for (const r of res) console.log(JSON.stringify(r));
  const pct = (a, q) => a[Math.min(a.length - 1, Math.floor(a.length * q))];
  const pets = res.map((r) => r.petals || 0).sort((a, b) => a - b);
  const ts = res.map((r) => r.t).sort((a, b) => a - b);
  console.log(`${ch} skill=${skill} meta=${preset} loop=${loop} home=${home} land=${land} cards=${cards} lv=${(() => { const v = res.map((x) => x.lv2 || 0).sort((a, b) => a - b); return v[v.length >> 1]; })()} elves=${(() => { const v = res.map((x) => x.elves || 0).sort((a, b) => a - b); return v[v.length >> 1]; })()} | t p25=${pct(ts,.25)} med=${pct(ts,.5)} p75=${pct(ts,.75)} | petals med=${pct(pets,.5)} | hollowT med=${pct(res.map(r=>r.holT||9999).sort((a,b)=>a-b),.5)}  wins=${res.filter((r) => r.won).length}/${res.length} stuck=${res.filter((r) => !r.won && r.t >= maxS - 2).length} momFight=${(() => { const w = res.filter((r) => r.momT).map((r) => r.momT - 480).sort((a, b) => a - b); return w.length ? w[Math.floor(w.length / 2)] + 's' : '-'; })()}  hollow=${res.filter((r) => r.hol).length}  errors=${errors.filter(e=>!e.includes('ERR_FAILED')).length}`);
  const avg = (k) => (res.reduce((a, r) => a + (+r.wood.match(new RegExp(k + '(\\d+)'))[1]), 0) / res.length).toFixed(1);
  console.log(`wildwood avg: groves ${avg('g')} stage ${avg('st')} trees ${avg('tr')} wild ${avg('w')} rescued ${avg('res')} lost ${avg('lost')} kinds ${avg('k')} blooms ${avg('bl')}`);
  const med = (k) => { const a = res.map((r) => (r.stT || {})[k]).filter((v) => v).sort((a, b) => a - b); return a.length ? a[Math.floor(a.length / 2)] + 's (' + a.length + '/' + res.length + ')' : '-'; };
  console.log(`first Thicket ${med(1)}  first Grove ${med(2)}  first Wildwood ${med(3)}`);
  console.log('lastError', await page.evaluate(() => __lf.G.lastError || null));
  await browser.close();
})();
