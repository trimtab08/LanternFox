// deterministic checks of the wildwood: groves, growth, kinds, powers, wildlife and hounds
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const run = (fn, arg) => page.evaluate(fn, arg);
  // these checks are about grove, forest, land and night mechanics, so they run without totems (test/totems.js covers those)
  await page.evaluate(() => { __lf.G.noTotems = true; });
  const setup = `(() => { const L = __lf; L.sim(0.1, { seed: 5, char: 'kit' }); L.stopTest(); const G = L.G; G.testMode = true; G.events.length = 0; G.enemies.length = 0; G.bosses.length = 0; G.player.x = 62; G.player.y = 0; G.trail.length = 0; G.charge = 1; G.spawnAcc = -1e9; G.inv.w.length = 0; G.houndT = 1e9; G.player.inv = 0; G.player.need = 1e12; return true; })()`;
  const circle = (R, cx, cy, n, dir) => `(() => { const L = __lf, G = L.G; G.player.x = ${cx} + ${R}; G.player.y = ${cy}; G.trail.length = 0; G.charge = 1; for (let i = 0; i < ${n}; i++) { const p = G.player, dx = p.x - ${cx}, dy = p.y - ${cy}, d = Math.hypot(dx, dy) || 1, rc = (${R} - d) / ${R}; let x = -dy / d * ${dir} + dx / d * rc * 2, y = dx / d * ${dir} + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; L.steps(1); if (G.run.blooms > (G._b0 || 0)) break; } G._b0 = G.run.blooms; L.Input.pad.x = 0; L.Input.pad.y = 0; return true; })()`;
  const steps = (n) => run((k) => __lf.steps(k), n);

  // 1) a loop plants a grove, sized by what it trapped
  await run(setup);
  await run(() => { __lf.G._b0 = 0; for (let i = 0; i < 8; i++) { const e = __lf.spawn('blob', Math.cos(i) * 25, Math.sin(i) * 25); e.spd = 0; } });
  await run(circle(62, 0, 0, 400, 1));
  let r = await run(() => { const G = __lf.G, g = G.groves[0]; return { n: G.groves.length, life: g && g.life, stage: g && g.stage, bloom: g && g.ess.bloom, at: !!__lf.groveAt(0, 0) && __lf.groveAt(0, 0) === g, out: __lf.groveAt(600, 600), trees: g ? g.slots.filter((s) => s.tier > 0).length : 0, kind: g && g.kind }; });
  ok(r.n === 1, `one closed loop plants one grove (${r.n})`);
  ok(r.life >= 16 && r.stage === 1, `trapping 8 gloomlings starts it as a Thicket (life ${r.life && r.life.toFixed(1)}, stage ${r.stage})`);
  ok(r.kind === 'bloom' && r.bloom > 0, `gloomlings grow a Bloom grove (${r.kind})`);
  ok(r.at && r.out === null, 'the nature map knows what is inside and outside the grove');
  ok(r.trees > 0, `the Thicket has plants (${r.trees})`);
  // 1b) an empty loop only plants a meadow
  await run(setup);
  await run(circle(62, 300, 0, 400, 1));
  r = await run(() => { const g = __lf.G.groves[0]; return { stage: g.stage, life: g.life }; });
  ok(r.stage === 0, `an empty loop plants a small Meadow (stage ${r.stage}, life ${r.life})`);

  // 2) gloom that falls inside feeds the grove and plants its own kind of seed
  await run(setup);
  await run(() => { for (let i = 0; i < 8; i++) { const e = __lf.spawn('blob', Math.cos(i) * 25, Math.sin(i) * 25); e.spd = 0; } });
  await run(circle(62, 0, 0, 400, 1));
  const life0 = await run(() => __lf.G.groves[0].life);
  await run(() => { const L = __lf; for (let i = 0; i < 10; i++) { const e = L.spawn('shroom', -30 + (i % 5) * 15, -15 + Math.floor(i / 5) * 30); e.spd = 0; L.hit(e, 1e7); } L.steps(1); });
  r = await run(() => { const g = __lf.G.groves[0]; return { life: g.life, spore: g.ess.spore, stage: g.stage, kind: g.kind, sporeSlots: g.slots.filter((s) => s.e === 'spore').length, guide: Object.keys(__lf.Save.d.guide.g) }; });
  ok(r.life > life0 + 25 && r.spore > 0, `killing 10 Toadstools inside feeds it (${life0.toFixed(1)} → ${r.life.toFixed(1)})`);
  ok(r.stage === 2, `it grows into a Grove (stage ${r.stage})`);
  ok(r.kind === 'spore' || r.kind === 'bloom+spore', `Toadstools turn it toward a Spore grove (${r.kind})`);
  ok(r.sporeSlots >= 4, `mushroom seeds are planted where the Toadstools fell (${r.sporeSlots})`);
  ok(r.guide.includes(r.kind), `reaching the Grove stage discovers it in the Field Guide (${r.guide.join(',')})`);
  // kills outside do nothing
  const lifeIn = r.life;
  await run(() => { const e = __lf.spawn('shroom', 500, 0); __lf.hit(e, 1e7); });
  ok(await run(() => __lf.G.groves[0].life) === lifeIn, 'gloom that falls outside a grove does not feed it');

  // 3) grove powers
  // spores hurt gloom inside, flowers heal the fox
  r = await run(() => { const L = __lf, G = L.G; const e = L.spawn('stump', -22, 18, { hp: 5000 }); e.spd = 0; e.dmg = 0; G.player.x = 24; G.player.y = -22; G.player.hp = 40; L.steps(60 * 6); return { hp: e.hp, php: G.player.hp, puffs: 1 }; });
  ok(r.hp < 5000, `spore puffs hurt gloom inside a Spore grove (5000 → ${Math.round(r.hp)})`);
  ok(r.php > 40, `standing in a grove with flowers heals the fox (40 → ${r.php.toFixed(1)})`);
  // gloom is slowed inside
  r = await run(() => { const L = __lf, G = L.G; G.enemies.length = 0; G.player.x = 400; G.player.y = 0; const a = L.spawn('blob', 0, 0), b = L.spawn('blob', 0, 300); a.spd = b.spd = 40; a.hp = b.hp = 1e9; a.max = b.max = 1e9; const ax = a.x, by = b.y; const bx = b.x; L.steps(20); return { ina: Math.hypot(a.x - ax, a.y), outb: Math.hypot(b.x - bx, b.y - by), mul: G.groves[0].slowMul }; });
  ok(r.ina < r.outb * 0.95, `gloom moves slower inside a grove (${r.ina.toFixed(1)} vs ${r.outb.toFixed(1)}, ×${r.mul.toFixed(2)})`);
  // glow groves zap
  await run(setup);
  await run(() => { for (let i = 0; i < 8; i++) { const e = __lf.spawn('moth', Math.cos(i) * 25, Math.sin(i) * 25); e.spd = 0; e.d = Object.assign({}, e.d, { wobble: false }); } });
  await run(circle(62, 0, 0, 400, 1));
  r = await run(() => { const L = __lf, G = L.G, g = G.groves[0]; L.feed(g, 'glow', 20, 0, 0, 0, true); const e = L.spawn('stump', 0, 0, { hp: 5000 }); e.spd = 0; G.player.x = 300; L.steps(60 * 5); return { kind: g.kind, hp: e.hp, arcs: G.fx.length }; });
  ok(r.kind === 'glow' && r.hp < 5000, `fireflies in a Glow grove zap gloom (${r.kind}: 5000 → ${Math.round(r.hp)})`);
  // root groves shelter and throw acorns
  await run(setup);
  await run(() => { for (let i = 0; i < 3; i++) { const e = __lf.spawn('stump', Math.cos(i * 2) * 22, Math.sin(i * 2) * 22); e.spd = 0; e.hp = 1; } });
  await run(circle(62, 0, 0, 400, 1));
  r = await run(() => {
    const L = __lf, G = L.G, g = G.groves[0];
    L.feed(g, 'root', 40, 0, 0, 0, true); L.steps(1);
    const e = L.spawn('stump', 160, 0, { hp: 5000 }); e.spd = 0; G.player.x = 0; G.player.y = 0;
    L.steps(60 * 4);
    const inside = (() => { G.player.x = 0; G.player.y = 0; L.steps(1); G.player.inv = 0; const h = G.player.hp = 100; G.state = 'play'; G.player.inv = 0; G.hsrc = 't'; G.player.hp = 100; const f = G.pg; const before = G.player.hp; G.player.inv = 0; L.G.player.inv = 0; return f; })();
    return { kind: g.kind, stage: g.stage, hp: e.hp, shelter: g.shelter, inGrove: !!inside };
  });
  ok(r.kind === 'root' && r.stage >= 1, `Old Stumps grow a Root grove (${r.kind}, stage ${r.stage})`);
  ok(r.hp < 5000, `oaks throw acorns at gloom near the grove (5000 → ${Math.round(r.hp)})`);
  ok(r.shelter > 0.05 && r.inGrove, `a Root grove shelters the fox (${Math.round(r.shelter * 100)}% less damage)`);

  // 4) merging: overlapping loops grow one grove, a loop across two groves joins them
  await run(setup);
  await run(circle(62, 0, 0, 400, 1));
  await run(circle(62, 70, 0, 400, 1));
  r = await run(() => ({ n: __lf.G.groves.length, polys: __lf.G.groves[0].polys.length }));
  ok(r.n === 1 && r.polys === 2, `an overlapping loop grows the same grove (${r.n} grove, ${r.polys} shapes)`);
  await run(setup);
  await run(circle(55, 0, 0, 400, 1));
  await run(circle(55, 150, 0, 400, 1));
  const two = await run(() => __lf.G.groves.length);
  await run(circle(60, 75, 0, 400, 1));
  r = await run(() => ({ n: __lf.G.groves.length, polys: __lf.G.groves[0].polys.length, stale: [...__lf.NMAP.values()].filter((id) => !__lf.G.groveById.has(id)).length }));
  ok(two === 2 && r.n === 1 && r.polys >= 3, `a loop across two groves joins them into one (${two} → ${r.n}, ${r.polys} shapes)`);
  ok(r.stale === 0, 'the nature map has no cells left over from merged groves');

  // 5) wildlife moves in, gives kinship, hounds abduct and you can rescue
  await run(setup);
  await run(() => { for (let i = 0; i < 8; i++) { const e = __lf.spawn('blob', Math.cos(i) * 25, Math.sin(i) * 25); e.spd = 0; } });
  await run(circle(62, 0, 0, 400, 1));
  await run(() => { __lf.G.player.x = 300; __lf.G.player.y = 0; });
  await steps(60 * 3);
  r = await run(() => { const G = __lf.G; return { n: G.wild.length, sp: G.wild.map((a) => a.sp), kin: G.kin, met: __lf.Save.d.guide.w }; });
  ok(r.n === 1 && r.sp[0] === 'bunny', `a bunny moves into the Bloom Thicket (${r.sp.join(',')})`);
  ok(Math.abs(r.kin - 1.02) < 1e-9, `each animal gives kinship (+${Math.round((r.kin - 1) * 100)}%)`);
  ok(r.met.bunny >= 1, 'the bunny is recorded in the Field Guide');
  r = await run(() => { const L = __lf, G = L.G, a = G.wild[0]; const h = L.spawn('hound', a.x + 90, a.y); h.hp = h.max = 1e6; let t = 0; while (a.state !== 'carried' && t++ < 1200) L.steps(1); return { carried: a.state === 'carried', t, hx: h.x }; });
  ok(r.carried, `a Gloomhound hunts down and grabs the bunny (${r.t} steps)`);
  r = await run(() => { const L = __lf, G = L.G, a = G.wild[0], h = G.enemies.find((e) => e.carry); L.steps(30); const away = Math.hypot(h.x - G.player.x, h.y - G.player.y); L.hit(h, 1e9); L.steps(1); return { state: a.state, rescued: G.run.rescued, n: G.wild.length, away }; });
  ok(r.state !== 'carried' && r.rescued === 1 && r.n === 1, `catching the hound rescues the bunny (rescued ${r.rescued})`);
  r = await run(() => { const L = __lf, G = L.G, a = G.wild[0]; a.fear = 0; const h = L.spawn('hound', a.x + 40, a.y); h.hp = h.max = 1e6; let t = 0; while (a.state !== 'carried' && t++ < 1200) L.steps(1); h.x += 8000; L.steps(2); return { n: G.wild.length, lost: G.run.lost, hdead: h.dead }; });
  ok(r.n === 0 && r.lost === 1 && r.hdead, `if the hound escapes into the dark the animal is lost (lost ${r.lost})`);

  // 6) ancient wildwood, the White Stag, and spreading
  r = await run(() => {
    const L = __lf, G = L.G, g = G.groves[0];
    G.player.x = 400; G.player.y = 0;
    L.feed(g, 'root', 120, 0, 0, 1, true);
    for (let i = 0; i < 60 * 12; i++) L.steps(1);
    return { stage: g.stage, ancient: g.ancient, stag: G.wild.some((a) => a.sp === 'stag'), stags: G.run.stags, chest: G.picks.some((k) => k.k === 'chest'), animals: G.wild.length, trees: g.slots.filter((s) => s.tier === 3).length };
  });
  ok(r.stage === 3 && r.ancient, `an elite falling in a Wildwood makes it Ancient (stage ${r.stage})`);
  ok(r.stag && r.stags === 1 && r.chest, 'a White Stag arrives at the Ancient Wildwood and brings a chest');
  ok(r.trees >= 1, `a Wildwood grows great trees (${r.trees})`);
  r = await run(() => { const L = __lf, g = L.G.groves[0], R0 = g.R; L.feed(g, 'root', 200, 0, 0, 0, true); return { spread: g.spread, R0, R1: g.R }; });
  ok(r.spread >= 3 && r.R1 > r.R0 * 1.15, `a growing Wildwood spreads outward (spread ${r.spread}, radius ${Math.round(r.R0)} → ${Math.round(r.R1)})`);

  // 7) the grove cap keeps the world bounded
  r = await run(() => {
    const L = __lf, G = L.G;
    for (let k = 0; k < 50; k++) { const cx = 800 + (k % 8) * 260, cy = 600 + Math.floor(k / 8) * 260, poly = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; poly.push({ x: cx + Math.cos(a) * 70, y: cy + Math.sin(a) * 70 }); } L.plantLoop(poly, Math.PI * 70 * 70, false, []); }
    return { n: G.groves.length, stale: [...L.NMAP.values()].filter((id) => !G.groveById.has(id)).length, homeless: G.wild.filter((a) => a.home && !G.groveById.has(a.home)).length };
  });
  ok(r.n <= 40 && r.stale === 0 && r.homeless === 0, `grove count is capped at 40 and the map stays consistent (${r.n} groves after 50 loops)`);

  // 8) end of run records the forest
  r = await run(() => { const G = __lf.G; G.state = 'play'; G.run.final = false; const t0 = __lf.Save.d.stats.trees; const s = (function () { return window.__lf.G; })(); G.player.hp = -1; return t0; });
  const sum = await run(() => { const G = __lf.G; G.state = 'play'; G.player.hp = 1; G.player.inv = 0; G.player.revives = 0; G.testMode = true; const e = __lf.spawn('stump', G.player.x, G.player.y); e.dmg = 9999; for (let i = 0; i < 60 && G.state === 'play'; i++) __lf.steps(1); return G.lastSummary && { trees: G.lastSummary.trees, saved: G.lastSummary.saved, stage: G.lastSummary.bestStage, statsTrees: __lf.Save.d.stats.trees }; });
  ok(sum && sum.trees > 0 && sum.stage >= 3 && sum.statsTrees >= sum.trees, `the run summary counts trees grown and the tallest grove (${sum && sum.trees} trees)`);

  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
})();
