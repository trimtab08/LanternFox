const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const setup = `(() => { const L = __lf; L.sim(0.1, { seed: 3, char: 'kit' }); L.stopTest(); const G = L.G; G.testMode = true; G.events.length = 0; G.enemies.length = 0; G.bosses.length = 0; G.player.x = 62; G.player.y = 0; G.trail.length = 0; G.charge = 1; G.spawnAcc = -1e9; G.inv.w.length = 0; return true; })()`;
  const circle = (R, cx, cy, n, dir) => `(() => { const L = __lf, G = L.G; for (let i = 0; i < ${n}; i++) { const p = G.player, dx = p.x - ${cx}, dy = p.y - ${cy}, d = Math.hypot(dx, dy) || 1, rc = (${R} - d) / ${R}; let x = -dy / d * ${dir} + dx / d * rc * 2, y = dx / d * ${dir} + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; L.steps(1); } L.Input.pad.x = 0; L.Input.pad.y = 0; return true; })()`;
  // 1) circle around a group
  await run(setup);
  await run(() => { for (let i = 0; i < 8; i++) { const e = __lf.spawn('blob', Math.cos(i) * 25, Math.sin(i) * 25); e.spd = 0; } });
  await run(circle(62, 0, 0, 330, 1));
  let r = await run(() => ({ blooms: __lf.G.run.blooms, perfects: __lf.G.run.perfects, best: __lf.G.run.bestBloom, alive: __lf.G.enemies.filter((e) => !e.dead).length, gardens: __lf.G.groves.length }));
  ok(r.blooms >= 1, `running a circle closes a loop and blooms (${r.blooms})`);
  ok(r.best >= 8 && r.alive === 0, `all 8 gloomlings inside are purified (best ${r.best}, alive ${r.alive})`);
  ok(r.perfects >= 1, 'a round loop counts as a Perfect Bloom');
  ok(r.gardens >= 1, 'blooming plants a grove');
  // 2) enemies outside the loop survive
  await run(setup);
  await run(() => { for (let i = 0; i < 4; i++) { const e = __lf.spawn('blob', 400 + i * 30, 0); e.spd = 0; } });
  await run(circle(62, 0, 0, 330, -1));
  r = await run(() => ({ blooms: __lf.G.run.blooms, alive: __lf.G.enemies.filter((e) => !e.dead).length }));
  ok(r.blooms >= 1 && r.alive === 4, `enemies outside the loop are untouched (alive ${r.alive})`);
  // 3) tiny wiggles do not bloom
  await run(setup);
  await run(() => { const L = __lf; for (let i = 0; i < 240; i++) { L.Input.pad.x = Math.sin(i * 0.35); L.Input.pad.y = Math.cos(i * 0.9) * 0.4; L.steps(1); } L.Input.pad.x = 0; L.Input.pad.y = 0; });
  r = await run(() => __lf.G.run.blooms);
  ok(r === 0, `small zig-zags never trigger a bloom (${r})`);
  // 4) charge: a second quick loop is weaker
  await run(setup);
  await run(circle(60, 0, 0, 220, 1));
  r = await run(() => ({ blooms: __lf.G.run.blooms, charge: __lf.G.charge }));
  ok(r.blooms >= 1 && r.charge < 1, `blooming spends the lantern charge (charge ${r.charge.toFixed(2)})`);
  // 5) snippers cut the trail
  await run(setup);
  await run(circle(62, 0, 0, 90, 1));
  const before = await run(() => __lf.G.trail.length);
  await run(() => { const G = __lf.G; const q = G.trail[3]; const e = __lf.spawn('snip', q.x + 2, q.y + 2); e.spd = 0; __lf.steps(2); });
  const after = await run(() => __lf.G.trail.length);
  ok(after <= before - 3, `a Snipper touching the trail cuts it (${before} → ${after})`);
  // 6) boss armor breaks when looped
  await run(setup);
  await run(() => { const b = __lf.spawn('hollow', 0, 0, { hp: 99999 }); b.spd = 0; b.ai.t = 999; __lf.G.player.x = 68; __lf.G.player.y = 0; });
  const armored = await run(() => !(__lf.G.bosses[0].exposedT > __lf.G.t));
  await run(circle(68, 0, 0, 420, 1));
  r = await run(() => ({ exposed: __lf.G.bosses[0].exposedT > __lf.G.t, hp: __lf.G.bosses[0].hp, blooms: __lf.G.run.blooms }));
  ok(armored && r.exposed && r.hp < 99999, `looping the Old Hollow breaks its gloom armor (blooms ${r.blooms}, hp ${Math.round(r.hp)})`);
  // 6b) a loop that only covers part of a boss's body still counts
  await run(setup);
  await run(() => { const b = __lf.spawn('mother', 0, 0, { hp: 99999 }); b.spd = 0; b.ai.t = 999; __lf.G.player.x = 20; __lf.G.player.y = 0; });
  await run(circle(55, 75, 0, 300, 1));
  r = await run(() => ({ exposed: __lf.G.bosses[0].exposedT > __lf.G.t, blooms: __lf.G.run.blooms }));
  ok(r.blooms >= 1 && r.exposed, `a loop overlapping the Gloom Mother's side breaks her armor (blooms ${r.blooms})`);
  // 6c) a loop next to a boss that does not touch it does not count
  await run(setup);
  await run(() => { const b = __lf.spawn('mother', 0, 0, { hp: 99999 }); b.spd = 0; b.ai.t = 999; __lf.G.player.x = 130; __lf.G.player.y = 0; });
  await run(circle(50, 190, 0, 300, 1));
  r = await run(() => ({ exposed: __lf.G.bosses[0].exposedT > __lf.G.t, blooms: __lf.G.run.blooms }));
  ok(r.blooms >= 1 && !r.exposed, `a loop that misses the boss leaves its armor intact (blooms ${r.blooms})`);
  // 7) armor reduces weapon damage, exposure removes the reduction
  const dm = await run(() => { const G = __lf.G, b = G.bosses[0]; b.exposedT = 0; let h = b.hp; __lf.hit(b, 1000); const armoredDmg = h - b.hp; b.exposedT = G.t + 10; h = b.hp; __lf.hit(b, 1000); return [armoredDmg, h - b.hp]; });
  ok(dm[0] < dm[1] * 0.75, `gloom armor cuts weapon damage (${Math.round(dm[0])} vs ${Math.round(dm[1])})`);
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
})();
