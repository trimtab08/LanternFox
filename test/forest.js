// the endless forest: levels, villages, elves that fight with you, and home groves that keep growing
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const run = (fn, arg) => page.evaluate(fn, arg);
  // these checks are about grove, forest, land and night mechanics, so they run without totems (test/totems.js covers those)
  await page.evaluate(() => { __lf.G.noTotems = true; });

  // 1) levels never stop, power tapers
  let r = await run(() => { const L = __lf; return { a: L.forestLv(0), b: L.forestLv(8), c: L.forestLv(90), d: L.forestLv(2500), e: L.forestLv(100000), mono: [0, 5, 50, 500, 5000, 50000].map(L.forestLv).every((v, i, a) => !i || v >= a[i - 1]) }; });
  ok(r.a === 1 && r.b === 3 && r.c === 7 && r.d === 34 && r.e > 150 && r.mono, `forest levels climb forever (Lv ${r.a}, ${r.b}, ${r.c}, ${r.d} … ${r.e})`);
  r = await run(() => { const L = __lf; const p = (lv) => L.stagePow({ stage: 8, lv }); return { w: L.stagePow({ stage: 3, lv: 7 }), h: p(16), t: p(34), f: p(100), g: p(400) }; });
  ok(r.w < r.h && r.h < r.t && r.t < r.f && r.f < r.g && r.f < 2.4 && r.g / r.f < 1.25, `power grows but tapers (×${r.w.toFixed(2)} → ×${r.t.toFixed(2)} at Lv 34 → ×${r.g.toFixed(2)} at Lv 400)`);

  // 2) a grove grows into a village with elves
  r = await run(() => {
    const L = __lf, G = L.G;
    L.sim(30, { seed: 5, skill: 0 });
    G.player.x = 900; G.player.y = 900;
    const poly = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI * 2 / 24; poly.push({ x: Math.cos(a) * 120, y: Math.sin(a) * 100 }); }
    const g = L.plantLoop(poly, Math.PI * 120 * 100, false, []);
    const at = (life) => { L.feed(g, 'glow', life - g.life, 0, 0, 0, true); L.feed(g, 'bloom', 0.01, 0, 0, 0, true); return { st: L.STAGES[g.stage], lv: g.lv, elves: G.elves.filter((e) => e.home === g.id).length, cot: g.blds.filter((b) => b.k.startsWith('cottage')).length, lan: g.blds.filter((b) => b.k === 'lantern').length, hall: g.blds.some((b) => b.k === 'hall'), houses: g.slots.filter((s) => s.house).length, world: g.slots.some((s) => s.world), spread: g.spread, R: Math.round(g.R) }; };
    return { elder: at(260), hamlet: at(490), village: at(870), haven: at(1510), world: at(2510), deep: at(6000), kinds: [...new Set(G.elves.map((e) => e.k))] };
  });
  ok(r.elder.st === 'Elderwood' && r.elder.elves === 0, `Elderwood comes after Wildwood (${r.elder.st}, Lv ${r.elder.lv})`);
  ok(r.hamlet.st === 'Elf Hamlet' && r.hamlet.elves === 1 && r.hamlet.houses >= 1, `an Elf Hamlet brings treehouses and the first elf (${r.hamlet.houses} houses, ${r.hamlet.elves} elf)`);
  ok(r.village.st === 'Elf Village' && r.village.elves === 2 && r.village.cot >= 2 && r.village.lan >= 4, `an Elf Village adds cottages, lanterns and a second elf (${r.village.cot} cottages, ${r.village.lan} lanterns)`);
  ok(r.haven.st === 'Elven Haven' && r.haven.hall && r.haven.elves === 3, `an Elven Haven raises a hall and a third elf`);
  ok(r.world.st === 'World Tree' && r.world.world && r.world.elves === 4, `a World Tree grows at the heart of the forest (Lv ${r.world.lv})`);
  ok(r.deep.lv > 50 && r.deep.elves > r.world.elves && r.deep.lan > r.world.lan, `past the World Tree, levels keep adding elves and lanterns (Lv ${r.deep.lv}, ${r.deep.elves} elves, ${r.deep.lan} lanterns)`);
  ok(r.world.spread > 5 && r.deep.R <= 430, `the forest keeps spreading, within reason (${r.world.spread} spreads, radius ${r.deep.R})`);
  ok(r.kinds.length === 1 && r.kinds[0] === 'glow', `a pure Glow forest raises Glowbow Archers (${r.kinds})`);

  // 3) elves fight with you
  r = await run(() => {
    const L = __lf, G = L.G, g = G.groves.find((x) => x.stage >= 8);
    G.player.x = g.cx + 40; G.player.y = g.cy + 40; G.player.hp = G.stats.maxHp; G.player.inv = 99;
    for (const e of G.enemies) e.dead = true;
    G.inv.w.length = 0; L.steps(2);
    const k0 = G.run.elfKills;
    for (let i = 0; i < 24; i++) { const a = i * 0.26; L.spawn('blob', G.player.x + Math.cos(a) * 150, G.player.y + Math.sin(a) * 120); }
    L.steps(60 * 8);
    const near = G.elves.filter((e) => e.home === g.id && e.state !== 'down');
    const d = near.reduce((a, e) => a + Math.hypot(e.x - G.player.x, e.y - G.player.y), 0) / Math.max(1, near.length);
    return { kills: G.run.elfKills - k0, left: G.enemies.filter((e) => !e.dead).length, d: Math.round(d), dmg: Math.round((G.run.dmgBy || {}).elf || 0) };
  });
  ok(r.kills >= 8 && r.dmg > 0, `elves fight the gloom on their own (${r.kills} defeated by elves, ${r.dmg} damage)`);
  ok(r.d < 150, `elves rally around you when you are near their village (average ${r.d} px away)`);
  r = await run(() => {
    const L = __lf, G = L.G, e = G.elves[0];
    e.hp = 1; e.hitT = 0; e.tgt = null;
    const m = L.spawn('stump', e.x, e.y); m.spd = 0; m.hp = m.max = 1e6; L.steps(20);
    const down = e.state;
    m.dead = true; L.steps(60 * 10);
    return { down, back: e.state, hp: Math.round(e.hp), max: Math.round(e.max) };
  });
  ok(r.down === 'down' && r.back === 'idle' && r.hp === r.max, `a beaten elf falls back to rest and returns healed (${r.down} → ${r.back})`);
  r = await run(() => {
    const L = __lf, G = L.G;
    const poly = (cx) => { const p = []; for (let i = 0; i < 18; i++) { const a = i * Math.PI * 2 / 18; p.push({ x: cx + Math.cos(a) * 70, y: 1600 + Math.sin(a) * 60 }); } return p; };
    const a = L.plantLoop(poly(1500), 13000, false, []), b = L.plantLoop(poly(1650), 13000, false, []);
    L.feed(a, 'root', 500, 1500, 1600, 0, true);
    const ea = G.elves.filter((e) => e.home === a.id).length;
    const big = []; for (let i = 0; i < 24; i++) { const t = i * Math.PI * 2 / 24; big.push({ x: 1575 + Math.cos(t) * 190, y: 1600 + Math.sin(t) * 110 }); }
    const m = L.plantLoop(big, 60000, false, []);
    return { ea, joined: G.elves.filter((e) => e.home === m.id).length, orphans: G.elves.filter((e) => e.home && !G.groveById.get(e.home)).length, root: G.elves.some((e) => e.k === 'root' && e.home === m.id) };
  });
  ok(r.ea >= 1 && r.joined >= r.ea && r.orphans === 0 && r.root, `when groves join, their elves and buildings move with them (${r.joined} elves in the joined grove)`);

  // 4) the Sanctuary keeps growing, sends elves into the night
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct();
    s.groves = []; s.seeds = []; s.arrivals = []; s.residents = []; s.level = 0;
    s.groves.push({ id: 900, p: [[-300, -100, -200, -160, -100, -100, -150, 0, -260, 0]], ess: { bloom: 60, glow: 40, thorn: 0, spore: 0, root: 0 }, life: 100, heart: 0, a: 0, spread: 0, se: [] });
    const before = s.groves[0].life;
    G.state = 'play';
    const hx = L.heartwoodHome();
    return { before, after: s.groves[0].life, hx: Math.round(hx), total: Math.round(G.groves.reduce((a, g) => a + g.life, 0)) };
  });
  ok(r.hx > 0 && Math.abs(r.after - r.before - r.hx) < 1, `every night grows your Sanctuary groves a little (+${r.hx} from ${r.total} grown tonight)`);
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct();
    s.groves[0].life = 600; L.Save.write();
    L.stopTest(); L.enterHub(); L.UI.hubShow(); G.testMode = true; L.hsteps(60 * 4);
    const g = G.groves[0];
    const home = { stage: L.STAGES[g.stage], elves: G.elves.length, houses: g.slots.filter((x) => x.house).length, moved: G.elves.some((e) => Math.hypot(e.x - e.tx, e.y - e.ty) > 0) };
    L.sim(1, { seed: 9, skill: 0 });
    return { home, escorts: G.elves.filter((e) => e.escort).length, runEsc: G.run.escorts };
  });
  ok(r.home.stage === 'Elf Hamlet' && r.home.elves >= 1 && r.home.houses >= 1, `a home grove that reaches Elf Hamlet shows treehouses and elves in the Sanctuary (${r.home.elves} elves)`);
  ok(r.escorts === 1 && r.runEsc === 1, `each Sanctuary village sends an elf with you into the night (${r.escorts})`);
  r = await run(() => { const L = __lf; return { l8: L.levelFor(L.heartAt(8)), l10: L.levelFor(L.heartAt(10)), l9b: L.levelFor(L.heartAt(10) - 1), a12: L.heartAt(12), a8: L.heartAt(8) }; });
  ok(r.l8 === 8 && r.l10 === 10 && r.l9b === 9 && r.a12 > r.a8, `the Heart Tree keeps levelling past 8 (level 12 at ${r.a12} Heartseeds planted)`);
  r = await run(() => { const L = __lf, G = L.G, s = L.sanct(); s.level = 14; L.computeStats(); const a = G.stats.grovePow; s.level = 30; L.computeStats(); const b = G.stats.grovePow; s.level = 0; L.computeStats(); return { a, b, c: G.stats.grovePow }; });
  ok(r.a > r.c && Math.abs(r.b / 1.12 - 1.2) < 0.001, `Heartwood levels add grove power on top of Wild Power, capped at +20% (×${r.a.toFixed(2)}, max ×${r.b.toFixed(2)})`);

  // 5) speed: a screen of villages is still cheap to update
  r = await run(() => { const L = __lf, G = L.G; L.sim(5, { seed: 3, skill: 0 }); for (let k = 0; k < 4; k++) { const p = []; for (let i = 0; i < 20; i++) { const a = i * Math.PI * 2 / 20; p.push({ x: k * 260 - 390 + Math.cos(a) * 110, y: Math.sin(a) * 90 }); } const g = L.plantLoop(p, 31000, false, []); L.feed(g, ['bloom', 'glow', 'thorn', 'root'][k], 2600, g.cx, g.cy, 0, true); } G.player.x = 0; G.player.y = 0; G.cam.x = 0; G.cam.y = 0; L.steps(30); L.stopTest(); G.state = 'play'; const b = L.bench(30); return { render: b.render, update: b.update, elves: G.elves.length, groves: G.groves.length }; });
  ok(r.elves <= 19 && r.update < 6, `four World Trees with ${r.elves} elves: update ${r.update.toFixed(2)} ms, render ${r.render.toFixed(1)} ms (software)`);
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
})();
