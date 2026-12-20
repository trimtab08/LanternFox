// Snare loop mode: loops plant a grove and tangle the gloom inside; only deaths inside grow it
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const setup = `(() => { const L = __lf; L.sim(0.1, { seed: 5, char: 'kit', loop: 'snare' }); L.stopTest(); const G = L.G; G.testMode = true; G.noTotems = true; G.events.length = 0; G.enemies.length = 0; G.bosses.length = 0; G.player.x = 62; G.player.y = 0; G.trail.length = 0; G.charge = 1; G.spawnAcc = -1e9; G.inv.w.length = 0; G.houndT = 1e9; G.player.inv = 0; G.player.need = 1e12; G._b0 = 0; return G.loopMode; })()`;
  const circle = (R, cx, cy, n, dir) => `(() => { const L = __lf, G = L.G; G.player.x = ${cx} + ${R}; G.player.y = ${cy}; G.trail.length = 0; G.charge = 1; for (let i = 0; i < ${n}; i++) { const p = G.player, dx = p.x - ${cx}, dy = p.y - ${cy}, d = Math.hypot(dx, dy) || 1, rc = (${R} - d) / ${R}; let x = -dy / d * ${dir} + dx / d * rc * 2, y = dx / d * ${dir} + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; L.steps(1); if (G.run.blooms > (G._b0 || 0)) break; } G._b0 = G.run.blooms; L.Input.pad.x = 0; L.Input.pad.y = 0; return true; })()`;
  ok(await run(setup) === 'snare', 'a run started in Snare mode uses Snare loops');
  await run(() => { for (let i = 0; i < 8; i++) { const e = __lf.spawn('blob', Math.cos(i) * 25, Math.sin(i) * 25); e.spd = 30; e.hp = e.max = 1000; } });
  await run(circle(62, 0, 0, 400, 1));
  let r = await run(() => { const G = __lf.G, g = G.groves[0]; return { groves: G.groves.length, alive: G.enemies.filter((e) => !e.dead).length, rooted: G.enemies.filter((e) => e.rootT > G.t).length, life: g && g.life, stage: g && g.stage }; });
  ok(r.groves === 1, 'a snare loop still plants a grove');
  ok(r.alive === 8 && r.rooted === 8, `the loop tangles all 8 gloomlings instead of killing them (${r.rooted} rooted)`);
  ok(r.life < 4 && r.stage === 0, `trapping alone does not grow the grove (life ${r.life})`);
  r = await run(() => { const G = __lf.G, e = G.enemies[0], x = e.x, y = e.y; __lf.steps(30); return { moved: Math.hypot(e.x - x, e.y - y), hp: e.hp }; });
  ok(r.moved < 1, `snared gloom cannot move (${r.moved.toFixed(2)})`);
  ok(r.hp < 1000, `vines squeeze snared gloom (1000 → ${Math.round(r.hp)})`);
  r = await run(() => { const L = __lf, G = L.G, e = G.enemies.find((x) => !x.dead && x.rootT > G.t); G.stats.crit = 0; const h0 = e.hp; L.hit(e, 10); const d1 = h0 - e.hp; e.rootT = 0; const h1 = e.hp; L.hit(e, 10); const d2 = h1 - e.hp; return { d1, d2 }; });
  ok(r.d1 > r.d2 * 1.6, `snared gloom takes double damage (${r.d1.toFixed(1)} vs ${r.d2.toFixed(1)})`);
  r = await run(() => { const L = __lf, G = L.G, g = G.groves[0], l0 = g.life, s0 = g.surge || 0; for (const e of G.enemies) if (!e.dead) L.hit(e, 1e9); L.steps(1); return { l0, l1: g.life, stage: g.stage, surge: g.surge, s0 }; });
  ok(r.l1 > r.l0 + 6 && r.stage >= 1, `the snared gloom dying inside grows the grove (${r.l0.toFixed(1)} → ${r.l1.toFixed(1)}, stage ${r.stage})`);
  ok(r.surge > r.s0 + 0.2, `deaths inside surge the grove's power (${r.s0.toFixed(2)} → ${r.surge.toFixed(2)})`);
  r = await run(() => { const L = __lf, G = L.G, g = G.groves[0], l0 = g.life; const e = L.spawn('blob', g.cx + g.R + 40, g.cy); L.hit(e, 1e9); return { l0, l1: g.life }; });
  ok(r.l1 === r.l0, 'in Snare mode gloom that dies just outside does not feed the grove');
  r = await run(() => { const L = __lf, G = L.G; G.groves[0].surge = 1; L.steps(60 * 5); return G.groves[0].surge; });
  ok(r < 0.7, `a surge fades when nothing is dying inside (${r.toFixed(2)})`);
  // a snared Gloomhound drops its prey
  r = await run(() => { const L = __lf, G = L.G, g = G.groves[0]; L.feed(g, 'bloom', 20, g.cx, g.cy, 0, true); G.player.x = 300; L.steps(240); const a = G.wild[0]; if (!a) return { none: true }; const h = L.spawn('hound', a.x + 30, a.y); h.hp = h.max = 1e6; let t = 0; while (a.state !== 'carried' && t++ < 1500) L.steps(1); const c = a.state === 'carried'; h.spd = 0; G.trail.length = 0; G.charge = 1; G.player.x = h.x + 62; G.player.y = h.y; return { c, hx: h.x, hy: h.y }; });   // start the loop right beside the hound
  if (r.c) {
    await run(circle(62, Math.round(r.hx), Math.round(r.hy), 500, 1));
    const rr = await run(() => ({ rescued: __lf.G.run.rescued, carried: __lf.G.wild.filter((a) => a.state === 'carried').length }));
    ok(rr.rescued >= 1 && rr.carried === 0, `looping a Gloomhound in Snare mode frees the animal it carries (rescued ${rr.rescued})`);
  } else ok(false, 'hound grabbed an animal for the snare rescue test');
  // bloom mode is unchanged
  r = await run(() => { const L = __lf; L.sim(0.1, { seed: 6, loop: 'bloom' }); L.stopTest(); return L.G.loopMode; });
  ok(r === 'bloom', 'switching back to Bloom mode works');
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
})();
