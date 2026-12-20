// gentler first rounds and first nights, the forest strengthening your weapons, Awakenings, extra slots, and a Moonwell totem every night
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const run = (fn) => page.evaluate(fn);
  const circle = `const circle = (x, y, r) => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85 }); } return o; };`;
  const setup = `const L = __lf; L.sim(1, { seed: 6, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0; G.player.inv = 9999; G.events.length = 0; G.evI = 0;
    const quiet = () => { for (const w of G.inv.w) w.cd = 1e9; };
    const dummy = (x, y, o) => L.spawn('stump', x, y, Object.assign({ hp: 1e7 }, o || {}));
    const hits = (e, n, src) => { const h0 = e.hp; for (let i = 0; i < n; i++) { G.src = src; L.hit(e, 100); } return h0 - e.hp; };`;

  // 1) how hard the gloom comes
  let r = await run(`(() => { const L = __lf, f = L.easeFor; return { n0: f(0, 0), n1: f(0, 1), n2: f(0, 2), r2: f(1, 5), r3: f(2, 5), r9: f(9, 5), r2n0: f(1, 0) }; })()`);
  ok(r.n2.rate === 0.82 && r.n2.hp === 0.8 && r.n2.dmg === 0.8 && r.n2.ev === 0.7 && r.n2.boss === 0.8, 'the first round of any night is gentler: 82% as much gloom, 80% health and bite, tides and swarms 70% the size, bosses 80% health');
  ok(Math.abs(r.n0.hp - 0.64) < 1e-9 && Math.abs(r.n1.hp - 0.72) < 1e-9 && Math.abs(r.n0.rate - 0.656) < 1e-9, 'your first night is gentler again (x0.8) and your second a little (x0.9)');
  ok(r.r2.rate === 1 && r.r2.hp === 1 && r.r2.ev === 1 && r.r3.rate === 1.1 && r.r3.ev === 1.15 && r.r9.rate === 1.5 && r.r9.ev === 1.6, 'from the second round the gloom is at full strength, then comes 10% thicker and its tides 15% bigger each round (up to +50% and +60%)');
  ok(r.r2n0.rate === 0.8 && r.r2n0.first === 0.8, 'the first-night ease carries into later rounds of that night');
  r = await run(`(() => { const L = __lf; L.Save.d.stats.runs = 0; L.sim(1, { seed: 6, endless: true }); const G = L.G, a = Object.assign({}, G.ez), h0 = L.hpScale(180), d0 = L.dmgScale(180), ra0 = L.rateAt(180);
    L.Save.d.stats.runs = 7; L.sim(1, { seed: 6, endless: true }); const b = Object.assign({}, L.G.ez), h1 = L.hpScale(180), d1 = L.dmgScale(180), ra1 = L.rateAt(180);
    L.G.noEase = true; L.setEase(); const h2 = L.hpScale(180), ra2 = L.rateAt(180); L.G.noEase = false; L.setEase();
    return { a, b, hr: h0 / h1, dr: d0 / d1, rr: ra0 / ra1, full: h1 / h2, rfull: ra1 / ra2 }; })()`);
  ok(Math.abs(r.a.first - 0.8) < 1e-9 && r.b.first === 1 && Math.abs(r.hr - 0.8) < 1e-6 && Math.abs(r.dr - 0.8) < 1e-6 && Math.abs(r.rr - 0.8) < 1e-6, 'a night reads how many nights you have played, and the gloom\'s health, bite and numbers follow');
  ok(Math.abs(r.full - 0.8) < 1e-6 && Math.abs(r.rfull - 0.82) < 1e-6, 'G.noEase switches it off (for tests)');
  r = await run(`(() => { ${circle} ${setup} L.Save.d.stats.runs = 7;
    const g = L.plantLoop(circle(0, 0, 150), 60000, false, []); L.feed(g, 'bloom', 2600, 0, 0, 0, true);
    L.sim(1.2, { start: false, endless: true }); const p1 = G.pressure, lv = g.lv;
    G.won = true; G.testMode = true; L.growBigger(); const ez2 = Object.assign({}, G.ez);
    const g2 = G.groves[0]; if (g2) L.feed(g2, 'bloom', 2600, 0, 0, 0, true); L.sim(1.2, { start: false, endless: true });
    return { p1, lv, p2: G.pressure, ez2 }; })()`);
  ok(r.p1 === 0 && r.lv > 20 && r.p2 > 0, `in the first round the gloom does not toughen as your forest grows (forest level ${r.lv}); from the second it does`);
  ok(r.ez2.rate === 1 && r.ez2.hp === 1, 'growing bigger moves the gloom to full strength');

  // 2) the forest strengthens your weapons, and a grove strengthens you while you stand in it
  r = await run(`(() => { const L = __lf, G = L.G; const f = (m) => { G.m2 = m; return L.forestPow(); }; const o = { a: f(0), b: f(1000), c: f(4000), d: f(6000), e: f(50000) }; G.m2 = 0;
    const h = (st, lv) => L.homeGround({ stage: st, lv }); return Object.assign(o, { none: L.homeGround(null), wither: L.homeGround({ stage: 3, lv: 7, wither: 1 }), m: h(0), t: h(1), g: h(2), w: h(3, 7), big: h(8, 200) }); })()`);
  ok(r.a === 1 && Math.abs(r.b - 1.05) < 1e-9 && Math.abs(r.c - 1.2) < 1e-9 && Math.abs(r.d - 1.3) < 1e-9 && r.e === 1.3, 'forest strength: +1% weapon damage for every 200 m² of this round\'s forest, up to +30%');
  ok(r.none === null && r.wither === null && Math.abs(r.m.dmg - 0.035) < 1e-9 && Math.abs(r.t.dmg - 0.065) < 1e-9 && Math.abs(r.g.dmg - 0.1) < 1e-9 && Math.abs(r.w.dmg - 0.145) < 1e-9 && r.big.dmg <= 0.25 && r.big.dmg > 0.19,
    `home ground: +3.5% damage in a meadow, +6.5% thicket, +10% grove, +14.5% wildwood (never more than +25%), and health back (${r.m.regen.toFixed(2)} to ${r.w.regen.toFixed(2)} a second)`);
  r = await run(`(() => { ${circle} ${setup} quiet();
    const e = dummy(600, 0); G.player.x = 300; G.player.y = 300; L.steps(2);
    const base = hits(e, 400, 'bolt');
    const g = L.plantLoop(circle(0, 0, 150), 60000, false, []); L.feed(g, 'root', 40, 0, 0, 0, true); G.areaT = 0;
    G.player.x = 300; G.player.y = 300; L.steps(40); const fp = G.forestPow, m2 = Math.round(G.m2), inG0 = !!G.pg;
    const away = hits(e, 400, 'bolt');
    G.player.x = 0; G.player.y = 0; G.player.hp = 40; L.steps(2); const inG = G.pg === g, hd = G.homeDmg, hr = G.homeRegen;
    const inside = hits(e, 400, 'bolt');
    G.src = 'grove'; const h0 = e.hp; for (let i = 0; i < 200; i++) L.dealRaw(e, 50); const raw = h0 - e.hp;
    const hp0 = G.player.hp; L.steps(120); const healed = G.player.hp - hp0;
    return { base, away, inside, fp, m2, inG0, inG, hd, hr, raw, healed, stage: g.stage, maxHp: G.stats.maxHp }; })()`);
  ok(!r.inG0 && r.fp > 1.02 && Math.abs(r.away / r.base - r.fp) < 0.03, `with ${r.m2} m² of forest, weapons hit ${Math.round((r.fp - 1) * 100)}% harder anywhere (measured ${(r.away / r.base).toFixed(3)})`);
  ok(r.inG && r.hd > 1.05 && Math.abs(r.inside / r.away - r.hd) < 0.03, `standing in the grove they hit ${Math.round((r.hd - 1) * 100)}% harder again (measured ${(r.inside / r.away).toFixed(3)})`);
  ok(Math.abs(r.raw / (200 * 50) - 1) < 0.03, 'what the grove itself deals (zaps, thorns, acorns) is unchanged');
  ok(r.healed > r.hr * 2 * 0.9 && r.healed < r.hr * 2 * 1.2 + 0.5, `a grove with no flowers still mends you while you stand in it (${r.healed.toFixed(2)} health in 2 s)`);

  // 3) Awakenings
  r = await run(`(() => { ${setup} const W = L.WEAPONS, e = (id, lv, awk) => L.awakenable({ id, lv, awk });
    return { evo2: e('phoenix', 2), evo3: e('phoenix', 3), base: e('bolt', W.bolt.max + 4), realm: e('chord', W.chord.max + 2), realm1: e('chord', W.chord.max + 1), done: e('phoenix', 5, 'ember'), n: Object.keys(L.AWAKEN).length }; })()`);
  ok(r.n === 6 && !r.evo2 && r.evo3 && !r.base && r.realm && !r.realm1 && !r.done, 'an evolved weapon can awaken at Overgrowth 2 (a realm ability at max +2); a base weapon cannot, and each awakens once');
  r = await run(`(() => { ${setup}
    G.inv.w = [{ id: 'phoenix', lv: 3, cd: 1e9 }, { id: 'galaxy', lv: 1, cd: 1e9 }, { id: 'claw', lv: 2, cd: 1e9 }]; G.inv.p = []; L.computeStats();
    let seen = 0, kinds = new Set(), wrong = 0;
    for (let i = 0; i < 60; i++) { const cs = L.rollChoices(); for (const c of cs) if (c.k === 'a') { seen++; kinds.add(c.tr); if (c.id !== 'phoenix') wrong++; } }
    const cs = L.rollChoices(); let card = cs.find((c) => c.k === 'a'); for (let i = 0; i < 40 && !card; i++) card = L.rollChoices().find((c) => c.k === 'a');
    const bot = L.botChoose([{ k: 'w', id: 'claw', lv: 3, r: 0 }, card, { k: 'coins' }]) === card;
    L.applyChoice(card);
    let again = 0; for (let i = 0; i < 40; i++) for (const c of L.rollChoices()) if (c.k === 'a') again++;
    const sp = L.rollChoices(true, 2).some((c) => c.k === 'a');
    return { seen, kinds: kinds.size, wrong, awk: G.inv.w[0].awk, tr: card.tr, map: G.awk, again, n: G.run.awakened, bot, sp }; })()`);
  ok(r.seen >= 30 && r.kinds >= 5 && r.wrong === 0, `a weapon that is ready is offered an Awakening on most level-ups (${r.seen} of 60), a different gift each time`);
  ok(r.awk === r.tr && r.map && r.map.phoenix === r.tr && r.again === 0 && r.n === 1 && r.bot, 'taking the card awakens that weapon, once; the bot takes it');
  r = await run(`(() => { ${setup}
    const mk = (tr) => { G.enemies.length = 0; G.awkQ.length = 0; G.awkN = {}; G.inv.w = [{ id: 'phoenix', lv: 3, cd: 1e9, awk: tr }]; G.inv.p = []; L.computeStats(); L.awkSync(); G.player.x = 0; G.player.y = 0; G.forestPow = 1; G.homeDmg = 1; };
    const out = {};
    mk(null); let e = dummy(500, 0); out.plain = hits(e, 300, 'phoenix') / 300;
    mk('titan'); e = dummy(500, 0); out.titan = hits(e, 300, 'phoenix') / 300; e = dummy(520, 0, { elite: true, hp: 1e7 }); out.titanE = hits(e, 300, 'phoenix') / 300;
    mk('bloom'); e = dummy(500, 0); out.bloom = hits(e, 300, 'phoenix') / 300;
    mk('frost'); e = dummy(500, 0); const f1 = hits(e, 1, 'phoenix'); out.slow = e.slow; out.slowed = e.slowT > G.t; out.frost = hits(e, 300, 'phoenix') / 300;
    mk('ember'); e = dummy(500, 0); const hit1 = hits(e, 1, 'phoenix'); const hpA = e.hp; L.steps(200); out.burn = (hpA - e.hp) / hit1; out.burnOver = !(e.burnT > G.t);
    mk('ember'); e = L.spawn('stump', 500, 0, { hp: 40 }); const nb = dummy(530, 0); const nb0 = nb.hp; hits(e, 1, 'phoenix'); out.dead = e.dead; L.steps(20); out.burst = nb0 - nb.hp; out.spread = nb.burnT > 0;
    mk('echo'); e = dummy(500, 0); const three = hits(e, 3, 'phoenix'); const hpB = e.hp; L.steps(30); out.echo = (hpB - e.hp) / (three / 3);
    mk('storm'); e = dummy(500, 0); const n2 = dummy(560, 20), n3 = dummy(600, -30), far = dummy(900, 300); const a0 = [n2.hp, n3.hp, far.hp]; const five = hits(e, 5, 'phoenix'); const hpC = e.hp; L.steps(12);
    out.stormSelf = (hpC - e.hp) / (five / 5); out.storm2 = (a0[0] - n2.hp) / (five / 5); out.storm3 = (a0[1] - n3.hp) / (five / 5); out.stormFar = a0[2] - far.hp;
    return out; })()`);
  const near = (a, b, t) => Math.abs(a / b - 1) < (t || 0.06);
  ok(near(r.titan / r.plain, 1.3) && near(r.titanE / r.plain, 1.625), `Titan: +30% damage, +62% to elites and bosses (measured x${(r.titan / r.plain).toFixed(2)} and x${(r.titanE / r.plain).toFixed(2)})`);
  ok(r.slowed && r.slow === 0.3 && near(r.frost / r.plain, 1.25), `Frostbite: a hit slows by 30%, and chilled gloom takes 25% more (x${(r.frost / r.plain).toFixed(2)})`);
  ok(near(r.burn, 0.6, 0.12) && r.burnOver, `Wildfire: a hit burns for 60% more over 3 seconds (measured ${Math.round(r.burn * 100)}%)`);
  ok(r.dead && r.burst > 0 && r.spread, 'Wildfire: gloom that dies burning bursts, hurting and lighting its neighbour');
  ok(near(r.echo, 1, 0.12), `Moon Echo: the third hit strikes again (an extra ${r.echo.toFixed(2)} hits' worth)`);
  ok(near(r.stormSelf, 0.8, 0.12) && near(r.storm2, 0.56, 0.12) && near(r.storm3, 0.56, 0.12) && r.stormFar === 0, `Stormcall: the fifth hit calls lightning (${r.stormSelf.toFixed(2)} of a hit) that leaps to the gloom nearby (${r.storm2.toFixed(2)} each) and not to one far away`);
  ok(near(r.bloom / r.plain, 1.15), 'Lifebloom: +15% damage');
  r = await run(`(() => { ${circle} ${setup}
    const g = L.plantLoop(circle(0, 0, 150), 60000, false, []); G.areaT = 0; L.steps(2);
    const kill = (tr) => { G.inv.w = [{ id: 'phoenix', lv: 3, cd: 1e9, awk: tr }]; L.awkSync(); G.player.hp = 50; const l0 = g.life; const e = L.spawn('blob', 20, 0, { hp: 1 }); G.src = 'phoenix'; L.hit(e, 100); return { fed: g.life - l0, healed: G.player.hp - 50, dead: e.dead }; };
    const a = kill(null), b = kill('bloom');
    // evolving and swapping keep it
    G.inv.w = [{ id: 'bolt', lv: L.WEAPONS.bolt.max + 2, cd: 1e9, awk: 'storm' }]; G.inv.p = [{ id: L.WEAPONS.bolt.pair, lv: 1 }]; L.computeStats(); L.awkSync();
    const ev = L.evolvable(); const to = ev ? L.evolveWeapon(ev) : null; const afterEvo = G.inv.w[0].awk, map1 = G.awk && G.awk[to];
    L.swapPower('w', 0, 'leaf'); const afterSwap = G.inv.w[0].awk, map2 = G.awk && G.awk.leaf, gone = G.awk && G.awk[to];
    return { a, b, to, afterEvo, map1, afterSwap, map2, gone }; })()`);
  ok(r.a.dead && r.b.dead && r.b.fed > r.a.fed * 1.8 && r.b.healed > 0 && r.a.healed === 0, `Lifebloom: its kills feed the grove twice over (${r.b.fed.toFixed(1)} against ${r.a.fed.toFixed(1)}) and mend you`);
  ok(r.to && r.afterEvo === 'storm' && r.map1 === 'storm' && r.afterSwap === 'storm' && r.map2 === 'storm' && !r.gone, 'an Awakening stays through evolving and through a swap');

  // 4) the card, the HUD mark, the pause list
  r = await run(`(() => { ${setup} G.testMode = false;
    G.inv.w = [{ id: 'phoenix', lv: 3, cd: 1e9 }]; G.inv.p = []; L.computeStats(); L.awkSync();
    G.pendingLv = 0; G.state = 'levelup'; L.UI.levelUp([{ k: 'a', id: 'phoenix', tr: 'ember' }, { k: 'coins' }]); L.UI.cardLock = 0;
    const c = document.querySelector('#cards .card.awk'); const txt = c ? c.textContent : ''; c && c.click();
    const st = G.state, awk = G.inv.w[0].awk; L.bench(1);
    L.UI.pause(); const pl = document.getElementById('pauseInv').textContent, ps = document.getElementById('pauseStats').textContent; G.state = 'play'; G.testMode = true;
    return { txt, st, awk, pl, ps }; })()`);
  ok(/Awakening/.test(r.txt) && /Wildfire/.test(r.txt) && /third form/.test(r.txt) && r.st === 'play' && r.awk === 'ember', 'the Awakening card names the weapon and the gift, and tapping it takes it');
  ok(/Wildfire/.test(r.pl) && /Forest power/.test(r.ps) && /In a grove/.test(r.ps), 'the pause screen names the Awakening and shows what the forest gives you');

  // 5) room for more powers as you grow
  r = await run(`(() => { ${setup} const W = L.WEAPONS, five = ['bolt', 'orbit', 'aura', 'claw', 'leaf'];
    const offered = () => { let n = 0; for (let i = 0; i < 30; i++) for (const c of L.rollChoices()) if (c.k === 'w' && c.lv === 1 && !five.includes(c.id)) n++; return n; };
    G.inv.w = five.map((id) => ({ id, lv: 2, cd: 1e9 })); G.inv.p = []; L.computeStats();
    const s0 = [L.wSlots(), L.pSlots()], o0 = offered();
    G.scale = 1; const s1 = [L.wSlots(), L.pSlots()], o1 = offered();
    G.scale = 2; const s2 = L.wSlots(); G.scale = 6; const s6 = L.wSlots(); G.scale = 0;
    return { s0, o0, s1, o1, s2, s6 }; })()`);
  ok(r.s0.join() === '5,5' && r.o0 === 0 && r.s1.join() === '6,6' && r.o1 > 0 && r.s2 === 7 && r.s6 === 7, 'five weapons and five charms in the first round, six in the second, seven from the third');

  // 6) a Moonwell totem every night
  r = await run(`(() => { const L = __lf; const t0 = L.totemsEarned(), n0 = L.Save.d.stats.wgNights || 0;
    L.sim(20, { seed: 4, endless: false }); L.endRun(false); const t1 = L.totemsEarned(), s1 = L.G.lastSummary && L.G.lastSummary.nightTotem;
    L.sim(70, { seed: 4, endless: false }); L.G.player.inv = 0; if (L.G.state === 'play') L.endRun(false); const t2 = L.totemsEarned(), s2 = L.G.lastSummary && L.G.lastSummary.nightTotem, t = L.G.t;
    return { t0, t1, t2, s1, s2, t, n: (L.Save.d.stats.wgNights || 0) - n0 }; })()`);
  ok(r.t1 === r.t0 + 1 && !r.s1 && r.t2 === r.t0 + 2 && !r.s2 && r.n === 0, `every night sends one Heartseed home, and it can be planted in the Moonwell grove as a totem (${r.t0} to ${r.t2} over two nights); there is no second token`);
  ok(errors.filter((e) => !/Failed to load resource/.test(e)).length === 0, 'no errors');
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
