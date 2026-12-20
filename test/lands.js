// barren lands: each plays, unlocks in order, and has its own twist
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const run = (fn, arg) => page.evaluate(fn, arg);
  // these checks are about grove, forest, land and night mechanics, so they run without totems (test/totems.js covers those)
  await page.evaluate(() => { __lf.G.noTotems = true; });
  // 1) every land plays through a stretch of the night, scaled to its difficulty
  for (const land of ['desert', 'ash', 'frost', 'salt']) {
    const r = await run((land) => { const L = __lf, G = L.G; const s = L.sim(150, { seed: 40, skill: 0.8, land }); const g = L.buildLandGround(land); L.stopTest(); G.state = 'play'; const b = L.bench(10); return { land: G.land, hp: G.mod.hp, pet: G.mod.petals, err: s.error || G.lastError || null, t: Math.round(G.t), tile: g.cv.width, art: !!g.art, render: b.render }; }, land);
    const L0 = { desert: [1, 1], ash: [1.2, 1.3], frost: [1.4, 1.6], salt: [1.5, 2] }[land];
    ok(r.land === land && !r.err && Math.abs(r.hp - L0[0]) < 0.01 && Math.abs(r.pet - L0[1]) < 0.01 && (r.tile === 1024 || (r.art && r.tile >= 512)), `${land}: plays clean, gloom health ×${r.hp}, moonpetals ×${r.pet} (render ${r.render.toFixed(1)} ms)`);
  }
  // 2) unlocking: win in a land to open the next
  let r = await run(() => {
    const L = __lf, G = L.G, S = L.Save.d;
    S.lands = []; S.land = 'ash';
    const before = ['desert', 'ash', 'frost', 'salt'].map(L.landUnlocked);
    L.sim(1, { seed: 3, skill: 0 }); const startLand = G.land;
    S.land = 'desert'; L.sim(1, { seed: 3, skill: 0 }); G.won = true; const sum = L.endRun(true);
    return { before, startLand, newLand: sum.newLand, after: ['desert', 'ash', 'frost', 'salt'].map(L.landUnlocked) };
  });
  ok(r.before.join() === 'true,false,false,false' && r.startLand === 'desert', 'only the desert is open at first, and a locked land falls back to the desert');
  ok(r.newLand === 'ash' && r.after.join() === 'true,true,false,false', 'bringing the dawn in the desert unlocks the Ashen Barrens');
  r = await run(() => { const L = __lf; L.stopTest(); L.UI.title(); L.UI.select(); const b = [...document.querySelectorAll('[data-act="land"]')]; return { n: b.length, locked: b.filter((x) => x.disabled).length, label: document.querySelector('#landRow .gl b').textContent }; });
  ok(r.n === 8 && r.locked === 2, `the land picker shows all eight realms (the four new realms open from the start), two still locked (${r.label})`);
  await page.click('[data-act="land"][data-id="ash"]');
  r = await run(() => ({ land: __lf.Save.d.land, label: document.querySelector('#landRow .gl b').textContent }));
  ok(r.land === 'ash' && /Ashen/.test(r.label), 'choosing the Ashen Barrens sticks');
  await run(() => { __lf.Save.d.land = 'desert'; __lf.UI.title(); });
  // 3) the desert: groves are oases
  r = await run(() => {
    const L = __lf, G = L.G, heal = (land) => { L.sim(0.1, { seed: 8, skill: 0, land }); for (const e of G.enemies) e.dead = true; G.inv.w.length = 0; const p = []; for (let i = 0; i < 20; i++) { const a = i * Math.PI * 2 / 20; p.push({ x: Math.cos(a) * 90, y: Math.sin(a) * 80 }); } const g = L.plantLoop(p, 22000, false, []); L.feed(g, 'bloom', 40, 0, 0, 0, true); G.player.x = 0; G.player.y = 0; G.player.hp = 20; G.stats.regen = 0; L.steps(120); return G.player.hp - 20; };
    return { desert: heal('desert'), ash: heal('ash') };
  });
  ok(r.desert > r.ash * 1.2, `in the desert, groves heal 25% more (+${r.desert.toFixed(1)} vs +${r.ash.toFixed(1)})`);
  // 4) ash: ember storms; groves shelter you
  r = await run(() => {
    const L = __lf, G = L.G; L.sim(0.1, { seed: 9, skill: 0, land: 'ash' }); G.inv.w.length = 0; for (const e of G.enemies) e.dead = true;
    G.player.inv = 0; G.stats.regen = 0; G.stats.armor = 0; G.player.hp = G.stats.maxHp = 1e5;
    G.bot = false; G.stormT = 0.1; L.steps(30); const storm = G.storm > 0;
    const hit = () => { G.run.dmgFrom = {}; for (let k = 0; k < 6; k++) { G.player.inv = 0; G.embers.push({ x: G.player.x, y: G.player.y, t: 0, T: 0.05 }); L.steps(8); } return (G.run.dmgFrom.ember || 0); };
    const outside = hit();
    const p = []; for (let i = 0; i < 20; i++) { const a = i * Math.PI * 2 / 20; p.push({ x: G.player.x + Math.cos(a) * 110, y: G.player.y + Math.sin(a) * 100 }); }
    L.plantLoop(p, 34000, false, []);
    const inside = hit();
    const e = L.spawn('stump', G.player.x + 300, G.player.y); e.spd = 0; e.hp = e.max = 1e6; G.embers.push({ x: e.x, y: e.y, t: 0, T: 0.05 }); L.steps(6);
    return { storm, outside, inside, ember: Math.round(e.max - e.hp) };
  });
  ok(r.storm && r.outside > 0 && r.inside === 0, `Ashen Barrens: ember storms hurt you in the open (${Math.round(r.outside)}) but not under a grove (${r.inside})`);
  ok(r.ember > 0, `embers hurt the gloom too (${r.ember} damage to a stump)`);
  // 5) frost: cold outside groves, warm inside
  r = await run(() => {
    const L = __lf, G = L.G; L.sim(0.1, { seed: 10, skill: 0, land: 'frost' }); for (const e of G.enemies) e.dead = true; G.inv.w.length = 0; G.stopBot = true; L.stopTest(); G.testMode = true;
    const speed = () => { const x0 = G.player.x; L.Input.pad.x = 1; L.Input.pad.y = 0; L.steps(30); const x1 = G.player.x; L.steps(60); const v = (G.player.x - x1) / 1; L.Input.pad.x = 0; return v; };
    G.player.x = 0; G.player.y = 0; const cold = speed();
    const p = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI * 2 / 24; p.push({ x: 1200 + Math.cos(a) * 400, y: Math.sin(a) * 120 }); }
    L.plantLoop(p, Math.PI * 400 * 120, false, []);
    G.player.x = 900; G.player.y = 0; const warm = speed();
    return { cold, warm };
  });
  ok(r.warm > r.cold * 1.15, `Frostfell: you move faster inside groves than out in the cold (${Math.round(r.warm)} vs ${Math.round(r.cold)} px/s)`);
  // 6) salt: brine pools slow; a grove turns a pool into a spring that grows faster
  r = await run(() => {
    const L = __lf, G = L.G; L.sim(0.1, { seed: 12, skill: 0, land: 'salt', area: false }); for (const e of G.enemies) e.dead = true; G.inv.w.length = 0; L.stopTest(); G.testMode = true;
    let pool = null; for (let cx = -6; cx <= 6 && !pool; cx++) for (let cy = -6; cy <= 6 && !pool; cy++) pool = L.poolIn(cx, cy);
    const speedAt = (x, y) => { G.player.x = x; G.player.y = y; G.player.vx = 0; L.Input.pad.x = 1; L.steps(20); const x1 = G.player.x; L.steps(12); const v = (G.player.x - x1) * 5; L.Input.pad.x = 0; return v; };
    const inPool = speedAt(pool.x - pool.r * 0.6, pool.y);
    let dx = 0; for (let k = 1; k < 40; k++) { const x = pool.x + k * 97, y = pool.y + k * 53; let wet = false; for (let j = 0; j < 80; j += 8) if (L.poolAt(x + j, y)) wet = true; if (!wet) { dx = k; break; } }
    const dry = speedAt(pool.x + dx * 97, pool.y + dx * 53);
    const e = L.spawn('blob', pool.x, pool.y); L.steps(8); const brine = e.brine;
    const p = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI * 2 / 24; p.push({ x: pool.x + Math.cos(a) * (pool.r + 50), y: pool.y + Math.sin(a) * (pool.r * 0.62 + 40) }); }
    const g = L.plantLoop(p, Math.PI * (pool.r + 50) * (pool.r * 0.62 + 40), false, []);
    const l0 = g.life; L.feed(g, 'bloom', 10, g.cx, g.cy, 0, false); const grew = g.life - l0;
    const springSpeed = speedAt(pool.x - pool.r * 0.5, pool.y);
    return { inPool, dry, brine, spring: g.spring, grew, springSpeed };
  });
  ok(r.inPool < r.dry * 0.85 && r.brine, `Saltglass Flats: brine pools slow you (${Math.round(r.inPool)} vs ${Math.round(r.dry)} px/s) and the gloom`);
  ok(r.spring && r.grew > 12 && r.springSpeed > r.inPool * 1.1, `a grove over a pool makes a fresh spring: it grows 30% faster (+${r.grew.toFixed(1)} from 10) and no longer slows you`);
  // 7) the Sanctuary vale greens around the Heart Tree
  r = await run(() => { const L = __lf, G = L.G; L.stopTest(); L.enterHub(); L.UI.hubShow(); G.testMode = true; L.hsteps(30); L.render(); return { land: G.land, key: G.state }; });
  ok(r.key === 'hub', 'the Sanctuary renders in its withered vale');
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
})();
