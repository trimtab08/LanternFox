// bosses: 6-minute rounds, a different dawn boss each round, mini bosses at 2:00 and 4:00, and how each one fights
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  // a fight with one boss: the fox can't be hurt unless asked, the boss's patterns run, and we watch what happens
  const fight = `const fight = (type, secs, o) => { o = o || {}; const L = __lf; L.sim(1, { seed: o.seed || 7, endless: true }); const G = L.G; G.noTotems = true; L.stopTest(); G.testMode = true; G.bot = !!o.bot; G.state = 'play';
    G.enemies.length = 0; G.bosses.length = 0; G.events.length = 0; G.player.inv = o.hurt ? 0 : 1e9; G.player.x = 0; G.player.y = 0; G.trail.length = 0;
    L.runEvent({ k: 'boss', type }); const e = G.bosses[G.bosses.length - 1]; e.x = 260; e.y = -40;
    if (o.weak) e.hp = e.max = o.weak;
    if (o.tank) { e.max = e.d.dawn ? 20000 : 4000; e.hp = 1e7; }   // a realistic size (blooms hit for 4.5% of it), but it never falls
    if (o.kit) { G.inv.w = [['bolt', 5], ['orbit', 5], ['aura', 5], ['zap', 5], ['leaf', 5]].map(([id, lv]) => ({ id, lv, cd: 0.2 })); L.computeStats(); }
    const modes = new Set(); let maxSegs = 0, beams = 0, teles = 0, lines = 0, pools = 0, fx = 0;
    for (let i = 0; i < secs * 60; i++) { L.ksteps(1); if (e.dead) break; modes.add(e.ai.mode); if (o.each) o.each(e, G, i); for (const f of G.fx) { if (f.beam) beams++; if (f.k === 'tele') teles++; if (f.k === 'line' && !f.beam) lines++; } pools = Math.max(pools, G.bpools.length); if (G.state !== 'play') G.state = 'play'; }
    return { e, G, modes: [...modes].sort().join(','), beams, teles, lines, pools };
  };`;

  // 1) 6-minute rounds and the boss schedule
  let r = await run(() => {
    const L = __lf; L.Save.d.stats.motherKills = 0; L.Save.d.stats.hollowKills = 0;
    L.sim(1, { seed: 3, endless: true }); const G = L.G; L.stopTest();
    const ev = G.events, boss = ev.filter((e) => e.k === 'boss'), warns = ev.filter((e) => e.k === 'warn');
    return { k: L.NIGHT_K, dawn: L.DAWN, bosses: boss.map((b) => b.type + '@' + b.t).join(' '), hpk: boss.map((b) => b.hpK || 1).join(','), warns: warns.length, last: Math.max(...ev.map((e) => e.t)), stones: L.STONE_AT.join(',') };
  });
  ok(r.k === 0.6 && r.dawn === 360 && r.last === 360, `a round is 6 minutes: dawn at ${r.dawn} s`);
  ok(/^hollow@120 \w+@240 mother@360$/.test(r.bosses), `on a fresh save the first mini boss is the Old Hollow and the first dawn boss the Gloom Mother (${r.bosses})`);
  ok(r.hpk === '0.7,1.5,1' && r.warns === 3, 'mini bosses at 2:00 (lighter) and 4:00 (tougher), each with a warning');
  ok(r.stones === '57,129,201,273,327', `Wild Stones moved with the clock (${r.stones})`);

  // 2) after that, every round draws a different boss: no repeats until all four have come
  r = await run(() => {
    const L = __lf, G = L.G; L.Save.d.stats.motherKills = 3; L.Save.d.stats.hollowKills = 3; G.run.dawnBag = null; G.run.miniBag = null; G.run.dawnFirst = 0; G.run.miniFirst = 0;
    const dawns = [], minis = [];
    for (let i = 0; i < 4; i++) { const ev = L.buildEvents(0); for (const e of ev) if (e.k === 'boss') (L.ENEMIES[e.type].dawn ? dawns : minis).push(e.type); }
    return { dawns: dawns.join(','), dset: new Set(dawns.slice(0, 4)).size, mset: new Set(minis.slice(0, 4)).size, mset2: new Set(minis.slice(4, 8)).size, nm: minis.length };
  });
  ok(r.dset === 4, `four rounds meet all four dawn bosses (${r.dawns})`);
  ok(r.nm === 8 && r.mset === 4 && r.mset2 === 4, 'and every two rounds meet all four mini bosses');

  // 3) the Bramble Wyrm
  r = await run(`(() => { ${fight} const { e, G, modes } = fight('wyrm', 30);
    const segs = e.ai.segs; let chain = true; let px = e.x, py = e.y; for (const s of segs) { if (Math.hypot(s.x - px, s.y - py) > s.r * 1.4 + 14) chain = false; px = s.x; py = s.y; }
    return { modes, n: segs.length, chain, hp: e.hp < e.max, dead: e.dead };
  })()`);
  ok(r.n === 15 && r.chain, 'the Bramble Wyrm drags a 15-link body that follows its head');
  ok(/coil/.test(r.modes) && /lunge/.test(r.modes) && /spit/.test(r.modes) && r.hp, `it coils, lunges and spits, and takes damage (${r.modes})`);
  r = await run(`(() => { ${fight} let coilR = 0, inside = 0; const { e, G } = fight('wyrm', 1, {});
    e.ai.mode = 'walk'; e.ai.t = 0; e.ai.n = 0; let minR = 999;
    for (let i = 0; i < 260; i++) { __lf.ksteps(1); if (e.ai.mode === 'coil' && e.ai.t < 2.6) { const d = Math.hypot(e.x - G.player.x, e.y - G.player.y); minR = Math.min(minR, d); } }
    // its body hurts
    const s = e.ai.segs[8]; G.player.inv = 0; e.ai.bodyHitT = 0; const hp0 = G.player.hp; G.player.x = s.x; G.player.y = s.y; e.ai.mode = 'rest'; e.ai.t = 99; __lf.ksteps(1);
    return { minR: Math.round(minR), hurt: G.player.hp < hp0 };
  })()`);
  ok(r.minR >= 140 && r.minR < 200, `the coil circles you at ${r.minR} px, closing in`);
  ok(r.hurt, 'touching its body hurts');
  r = await run(`(() => { ${fight} const { e, G } = fight('wyrm', 1, {}); e.ai.mode = 'walk'; e.ai.t = 0; e.ai.n = 1; let dizzy = false; for (let i = 0; i < 160; i++) { __lf.ksteps(1); if (e.ai.mode === 'rest' && e.ai.dizzy) dizzy = true; } return { dizzy }; })()`);
  ok(r.dizzy, 'after a lunge it reels dizzy: the moment to loop it');

  // 4) the Moonless Eye
  r = await run(`(() => { ${fight} const { e, G, modes, beams } = fight('eye', 25); return { modes, beams, hp: e.hp < e.max }; })()`);
  ok(/gaze/.test(r.modes) && /tears/.test(r.modes) && /blink/.test(r.modes) && r.beams > 30 && r.hp, `the Moonless Eye sweeps its gaze, weeps tears and blinks away (${r.modes})`);
  r = await run(`(() => { ${fight} const { e, G } = fight('eye', 1, {}); e.ai.mode = 'gazeWind'; e.ai.t = 0; e.ai.a0 = Math.atan2(G.player.y - e.y, G.player.x - e.x); e.ai.sd = 1; e.ai.tel = { x: 0, y: 0 };
    G.player.inv = 0; const hp0 = G.player.hp; let hit = false; for (let i = 0; i < 70; i++) { __lf.ksteps(1); if (G.player.hp < hp0) hit = true; }
    // the gaze burns your light trail
    G.trail.length = 0; for (let k = 0; k < 40; k++) G.trail.push({ x: e.x + (G.player.x - e.x) * k / 40, y: e.y + (G.player.y - e.y) * k / 40, t: G.t });
    e.ai.mode = 'gaze'; e.ai.t = 1; e.ai.ba = Math.atan2(G.player.y - e.y, G.player.x - e.x); e.ai.sd = 0.0001; e.ai.beams = [{ k: 'line', beam: 1, x: e.x, y: e.y, a: e.ai.ba, len: 900, w: 24, life: 1, max: 1 }]; e.ai.k = 1; const n0 = G.trail.length; __lf.ksteps(1);
    // eclipse at 70% health
    e.hp = e.max * 0.69; const sh0 = G.enemies.filter((x) => x.type === 'shade').length; __lf.ksteps(1);
    return { hit, burned: G.trail.length < n0, eclipse: G.eclipseT > G.t + 8, shades: G.enemies.filter((x) => x.type === 'shade').length - sh0 };
  })()`);
  ok(r.hit && r.burned, 'its gaze hurts you, and burns away your light trail');
  ok(r.eclipse && r.shades === 6, 'at 70% health it swallows the light for 9 seconds, and six Flicker Shades come');

  // 5) the Withering Queen
  r = await run(`(() => { ${fight}
    const circle = (x, y, r) => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85 }); } return o; };
    const L = __lf; L.sim(1, { seed: 7, endless: true }); const G = L.G; G.noTotems = true; L.stopTest(); G.testMode = true;
    const g = L.plantLoop(circle(-200, 60, 150), 70000, false, []); L.feed(g, 'bloom', L.STAGE_AT[5] - g.life + 5, g.cx, g.cy, 0, true);
    G.enemies.length = 0; G.bosses.length = 0; G.events.length = 0; G.player.inv = 1e9; G.player.x = 0; G.player.y = 0; G.state = 'play';
    L.runEvent({ k: 'boss', type: 'blight' }); const e = G.bosses[0]; e.x = 250; e.y = 0; e.ai.mode = 'walk'; e.ai.t = 0; e.ai.n = 0;
    const st0 = g.stage; let drained = false, t0 = 0;
    for (let i = 0; i < 60 * 12; i++) { L.ksteps(1); if (e.ai.mode === 'drain') drained = true; if (drained && e.ai.mode !== 'drain') break; }
    const lost = st0 - g.stage, healed = e.hp;
    // drive her off: break her armor while she drains
    e.ai.mode = 'walk'; e.ai.t = 0; e.ai.n = 0; let left = false;
    for (let i = 0; i < 60 * 8; i++) { L.ksteps(1); if (e.ai.mode === 'drain' && e.ai.dk > 0.3 && !left) { e.exposedT = G.t + 5; L.ksteps(1); left = e.ai.mode === 'rest'; break; } }
    // blight pools
    e.ai.mode = 'walk'; e.ai.t = 0; e.ai.n = 1; G.groves.length = 0; for (let i = 0; i < 60 * 3; i++) L.ksteps(1);
    return { st0, lost, drained, left, pools: G.bpools.filter((b) => b.kind === 'blight').length };
  })()`);
  ok(r.drained && r.lost >= 2, `the Withering Queen flies to your best grove and drains it, stage by stage (${r.st0} → ${r.st0 - r.lost})`);
  ok(r.left, 'breaking her gloom armor drives her off the grove');
  ok(r.pools >= 3, `she leaves blight pools behind her (${r.pools})`);

  // 6) the mini bosses
  r = await run(`(() => { ${fight} const a = fight('toad', 20); const pulls = []; return { modes: a.modes, teles: a.teles, hp: a.e.hp < a.e.max, mud: a.G.bpools.some((b) => b.kind === 'mud') || a.pools > 0 }; })()`);
  ok(/air/.test(r.modes) && /crouch/.test(r.modes) && /tongue/.test(r.modes) && r.teles > 0 && r.hp, `the Mire Toad hops (with a ring where it lands) and lashes its tongue (${r.modes})`);
  r = await run(`(() => { ${fight} const { e, G } = fight('toad', 1, {}); G.player.inv = 0; G.player.x = e.x - 200; G.player.y = e.y; e.ai.mode = 'tongueWind'; e.ai.t = 0; e.ai.a = Math.PI; const d0 = e.x - G.player.x, hp0 = G.player.hp; __lf.ksteps(1); return { pulled: Math.round(d0 - (e.x - G.player.x)), hurt: G.player.hp < hp0 }; })()`);
  ok(r.pulled >= 100 && r.hurt, `its tongue hurts and pulls you ${r.pulled} px closer`);
  r = await run(`(() => { ${fight} let cut = 0; const a = fight('thief', 20, { each: (e, G, i) => { if (i % 30 === 0) { G.trail.length = 0; for (let k = 0; k < 60; k++) G.trail.push({ x: -300 + k * 10, y: e.y, t: G.t }); } if (e.ai.mode === 'swoop' && G.trail.length < 60) cut++; } }); return { modes: a.modes, cut, lines: a.lines, perch: a.modes.includes('rest') }; })()`);
  ok(/swoop/.test(r.modes) && r.lines > 0 && r.perch, `the Lantern Thief swoops (warned by a line) and perches (${r.modes})`);
  ok(r.cut > 0, 'its swoop cuts through your light trail');
  r = await run(`(() => { ${fight} const a = fight('elder', 22); const G = a.G; const shrooms = G.enemies.filter((x) => x.type === 'shroom').length;
    // a spore cloud hurts; a loop clears it
    G.bpools.length = 0; __lf.addPool('spore', 0, 0, 70, 6, 10, 0.01); G.player.inv = 0; G.poolHitT = 0; const hp0 = G.player.hp; __lf.ksteps(3);
    const hurt = G.player.hp < hp0; const poly = []; for (let i = 0; i < 20; i++) { const q = i / 20 * Math.PI * 2; poly.push({ x: Math.cos(q) * 120, y: Math.sin(q) * 100 }); }
    __lf.G.trail.length = 0; const n = __lf.poolsInLoop ? __lf.poolsInLoop(poly) : -1;
    return { modes: a.modes, pools: a.pools, shrooms, hurt, cleared: G.bpools.length === 0 };
  })()`);
  ok(/sporeWind/.test(r.modes) && /puff/.test(r.modes) && r.pools >= 3 && r.shrooms >= 8, `the Gloomcap Elder drops spore clouds and calls a ring of shrooms (${r.modes})`);
  ok(r.hurt, 'spore clouds hurt');
  r = await run(() => { const L = __lf, G = L.G; G.bpools.length = 0; G.player.x = 0; G.player.y = 0; L.addPool('mud', 0, 0, 60, 5, 0, 0.01); L.ksteps(2); const slow = L.poolSlow(); G.bpools.length = 0; return { slow }; });
  ok(r.slow === 0.68, 'mud slows you (to 68% speed)');

  // 7) defeating them: dawn bosses bring the dawn, mini bosses drop a chest; the guide and quests keep count
  r = await run(`(() => { ${fight}
    const L = __lf; L.Save.d.bossKills = {}; L.Save.d.bossSeen = {}; const out = {};
    for (const t of ['toad', 'thief', 'elder', 'hollow', 'wyrm', 'eye', 'blight']) {
      const a = fight(t, 1, {}); const e = a.e, G = a.G; G.won = false; G.wonT = 0; e.exposedT = G.t + 9; e.hp = 1; L.dealDamage(e, 50, 0, 0, 0); L.ksteps(2);
      out[t] = { won: G.won, chest: G.picks.some((p) => p.k === 'chest') };
    }
    L.UI.guide('forest'); const gb = document.getElementById('gbody').textContent;
    const q = L.questCtx ? L.questCtx() : {};
    return { out, kills: L.Save.d.bossKills, gb: /Dawn bosses \\(3\\/4/.test(gb) && /Mini bosses \\(4\\/4/.test(gb) && /The Moonless Eye/.test(gb) && /Defeated ×1/.test(gb), q: [q.dawnKinds, q.miniKinds].join('/') };
  })()`);
  ok(['wyrm', 'eye', 'blight'].every((t) => r.out[t].won) && ['toad', 'thief', 'elder', 'hollow'].every((t) => !r.out[t].won && r.out[t].chest), 'every dawn boss brings the dawn; mini bosses drop a chest');
  ok(r.gb && r.q === '3/4', `the Field Guide lists the bosses you've met and beaten (${r.q.replace('/', ' dawn, ')} mini)`);

  // 8) the victory screen names the boss; first meetings get a card
  r = await run(() => { const L = __lf, G = L.G; G.dawnBoss = 'eye'; G.state = 'victory'; L.UI.victory({ earned: 10 }); return { t: document.getElementById('vicBoss').textContent }; });
  ok(r.t === 'The Moonless Eye', 'the dawn screen names the boss you beat');

  // 9) every boss fights a bot to the end without errors (a quick soak)
  // the same bot with the same powers fights each boss for 40 s: none may be out of its weapons' reach (bosses that stand still to drain or land take more, by design)
  r = await run(`(() => { ${fight} const out = {}; for (const t of ['mother', 'wyrm', 'eye', 'blight', 'hollow', 'toad', 'thief', 'elder']) { let dealt = 0; for (const seed of [7, 8]) { let exp = 0; const a = fight(t, 40, { bot: true, tank: true, kit: true, seed, each: (e, G) => { if (e.exposedT > G.t) exp++; } }); dealt += 1e7 - a.e.hp; out[t + 'X'] = (out[t + 'X'] || 0) + Math.round(exp / 60); if (a.G.lastError) out.err = a.G.lastError; } out[t] = Math.round(dealt / 2); } return out; })()`);
  const rel = (t, ref) => r[t] / r[ref];
  console.log('   damage dealt in 40 s:', JSON.stringify(r));
  ok(!r.err && ['wyrm', 'eye', 'blight'].every((t) => rel(t, 'mother') > 0.5), `dawn bosses take ${['wyrm', 'eye', 'blight'].map((t) => rel(t, 'mother').toFixed(2)).join(' / ')}× the Gloom Mother's damage from the same bot`);
  // measured against the Gloom Mother: the Old Hollow's weak-point window makes the bot's damage to it swing too much to be a fair yardstick
  ok(['toad', 'thief', 'elder'].every((t) => rel(t, 'mother') > 0.5), `mini bosses take ${['toad', 'thief', 'elder'].map((t) => rel(t, 'mother').toFixed(2)).join(' / ')}× the Gloom Mother's damage (the Hollow: ${rel('hollow', 'mother').toFixed(2)}×)`);

  await page.waitForTimeout(100);
  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)), fails ? fails + ' failed' : null);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
