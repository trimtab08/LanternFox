// growing bigger: a gloom wall that gives way, rounds at ever bigger sizes (the forest shrinks to a patch and the
// units step up), upgrades that wait for you, and abductions you can see and have time to stop
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const circle = `const circle = (x, y, r) => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85 }); } return o; };`;

  // 1) the gloom wall falls back before your light
  let r = await run(`(() => { ${circle} const L = __lf; L.sim(1, { seed: 4, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0; G.player.inv = 9999;
    const A = G.area, rx0 = A.rx, ry0 = A.ry, cells0 = A.cells;
    L.sim(3, { start: false, endless: true }); const still = A.rx === rx0;
    G.totemsHeld = 1; G.player.x = rx0 - 120; G.player.y = 0; const t = L.placeTotem(); t.born = G.t - 60;
    G.player.x = 0; G.player.y = 0;
    L.sim(1, { start: false, endless: true }); const target = A.kT;
    L.sim(12, { start: false, endless: true });
    const far = Math.hypot(t.x, t.y) + t.r + L.WALL_GAP - 2;
    return { still, placed: !!t, target: Math.round(target * 100) / 100, rx: Math.round(A.rx), rx0, ry: Math.round(A.ry), ry0, cells: A.cells > cells0, inside: L.areaK(far, 0, 0) <= 1.001, wallK: G.run.wallK };
  })()`);
  ok(r.still && r.placed, 'the wall stays put until your light comes near it');
  ok(r.target > 1 && r.rx > r.rx0 && r.ry > r.ry0 && r.cells, `a totem near the wall pushes the whole land out (${r.rx0} → ${r.rx} px wide)`);
  ok(r.inside, 'the wall settles a stretch of open ground beyond the totem\'s light');

  // 2) dawn: grow bigger, and the old forest becomes a patch at the heart of a world ten times the size
  r = await run(`(() => { ${circle} const L = __lf; L.sim(1, { seed: 6, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0; G.player.inv = 9999;
    const s = L.sanct(); s.seeds = []; s.arrivals = [];
    const g = L.plantLoop(circle(40, 20, 160), 70000, false, []); L.feed(g, 'bloom', L.STAGE_AT[5] - g.life + 5, g.cx, g.cy, 0, true);
    const an = L.spawnAnimal(g, 'bunny');
    G.areaT = 0; L.sim(0.6, { start: false, endless: true });
    const m2 = G.m2, lv = G.player.level, w = G.inv.w.map((q) => q.id + q.lv).join(), hp0 = G.mod.hp, dmg0 = G.mod.dmg;
    G.won = true; G.run.dawns = 1; G.state = 'victory'; G.testMode = false; L.UI.victory({ earned: 10 });
    const vt = document.getElementById('vicGrow').textContent, btn = !!document.querySelector('#victory [data-act="grow"]');
    G.testMode = true; L.growBigger();
    return { m2: Math.round(m2), btn, vt, scale: G.scale, rounds: G.run.rounds, total: Math.round(L.totalM2()), carried: Math.round(G.run.carriedM2),
      headNow: G.m2, groves: G.groves.length, headOnly: G.groves.every((q) => q.head), nmap: L.NMAP ? L.NMAP.size : -1, nmapHead: G.groves.reduce((n, q) => n + q.cells.length, 0), wild: G.wild.length, heart: !!G.heart && G.heart.cv.width <= 1400 && G.heart.cv.width > 50,
      lvKept: G.player.level === lv, wKept: G.inv.w.map((q) => q.id + q.lv).join() === w, hpX: Math.round(G.mod.hp / hp0 * 100) / 100, dmgX: Math.round(G.mod.dmg / dmg0 * 100) / 100,
      rt: Math.round(L.rt()), won: G.won, mother: G.events.find((e) => e.k === 'boss' && L.ENEMIES[e.type].dawn).t - G.roundT0, held: G.totemsHeld, satchel: s.seeds.length, arrivals: s.arrivals.length, bankS: G.run.bank.seeds.length, bankA: G.run.bank.animals, st: G.state,
      area: L.fmtArea(L.totalM2()) };
  })()`);
  ok(r.btn && /Valley/.test(r.vt) && /hectares/.test(r.vt), 'at dawn you can head home or grow bigger: the next size (Valley, in hectares) is spelled out');
  ok(r.scale === 1 && r.rounds === 2 && r.carried === r.m2 && Math.abs(r.total - (r.m2 + r.headNow * 100)) < 2 && r.st === 'play', `growing bigger carries the forest into a new round at Valley size (${r.area})`);
  ok(r.groves <= 1 && r.headOnly && r.nmap === r.nmapHead && r.wild === 0 && r.heart, 'the old world is let go: no old groves, cells or creatures stay, just one small picture of it (and the head start it earned)');
  ok(r.lvKept && r.wKept, 'you keep your level and every power');
  ok(r.hpX === 2.8 && r.dmgX === 1.4, `the gloom grows with you (health ×${r.hpX}, damage ×${r.dmgX})`);
  ok(r.rt <= 1 && !r.won && r.mother === 363 && r.held === 2, 'a fresh round: its own clock, its own dawn boss at 6:00, and two totems to start');
  ok(r.bankS >= 1 && r.satchel === r.bankS && r.bankA >= 1 && r.arrivals === r.bankA, `the old round's keepsakes and animals go home right away (${r.bankS} keepsakes, ${r.bankA} animals)`);

  // 3) bigger units, and the next round's forest counts ten times wider
  r = await run(`(() => { ${circle} const L = __lf, G = L.G;
    const g = L.plantLoop(circle(300, 0, 120), 40000, false, []); L.feed(g, 'bloom', 10, g.cx, g.cy, 0, true);
    G.areaT = 0; L.sim(0.6, { start: false, endless: true });
    const hud = L.fmtArea(L.totalM2());
    return { m2: Math.round(G.m2), total: Math.round(L.totalM2()), carried: Math.round(G.run.carriedM2), hud, f: [L.fmtArea(8500), L.fmtArea(45000), L.fmtArea(3.2e6), L.fmtArea(4.5e8), L.fmtArea(2.6e12)].join(' | '), name: L.scaleName(), names: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => L.scaleName(i)).join(',') };
  })()`);
  ok(Math.abs(r.total - (r.carried + r.m2 * 100)) <= 100, `a square meter of new forest now counts as 100 (total ${r.hud})`);
  ok(r.f === '8,500 m² | 4.5 ha | 3.2 km² | 450 km² | 2.6 million km²', `units step up: ${r.f}`);
  ok(r.names === 'Glade,Valley,Province,Kingdom,Continent,World,Starlight,Starlight 2', `sizes: ${r.names}`);

  // 4) the next dawn: grow again; the old patch shrinks inside the new one
  r = await run(`(() => { const L = __lf, G = L.G; G.player.inv = 9999;
    const first = G.heart;
    G.won = true; G.run.dawns++; L.growBigger();
    return { scale: G.scale, rounds: G.run.rounds, nested: G.heart !== first && G.heart.scale === 1, hpX: Math.round(G.mod.hp * 100) / 100, name: L.scaleName(), unit: L.unitWord() };
  })()`);
  ok(r.scale === 2 && r.rounds === 3 && r.nested && r.name === 'Province' && r.unit === 'square kilometers', `round 3 at ${r.name} size, measured in ${r.unit}, with the earlier worlds nested inside its patch`);

  // 5) the night's end adds up every round, and remembers the biggest forest
  r = await run(`(() => { const L = __lf, G = L.G; const total = Math.round(L.totalM2()); G.state = 'play'; G.testMode = false; G.player.hp = 0; G.state = 'dying'; G.dieT = 0.01; const sum = L.endRun(false); G.testMode = true;
    L.UI.over(sum); const html = document.getElementById('overStats').innerHTML, sub = document.getElementById('overSub').textContent;
    return { total, m2: sum.m2, won: sum.won, scale: sum.scale, rounds: sum.rounds, seeds: sum.home.seeds.length, rec: L.Save.d.landM2[G.land], html: /Grew to/.test(html) && /Province/.test(html), sub, q: !!L.Save.d.quests.grow2, best: L.Save.d.stats.bestScale };
  })()`);
  ok(r.m2 === r.total && r.rec === r.total, `the summary and your record count every round (${r.m2.toLocaleString()} m²)`);
  ok(r.won && r.scale === 2 && r.rounds === 3 && r.html && /Province/.test(r.sub), 'falling after a dawn still counts as a dawn; the summary says how big you grew');
  ok(r.seeds >= 1 && r.q && r.best === 2, 'keepsakes from every round are listed; growing bigger completes "Bigger and bigger"');

  // 6) the shrink-down: the camera pulls back to a tenth, then the new world appears at the same size
  r = await run(`(() => { const L = __lf; L.sim(30, { seed: 8, endless: true }); const G = L.G; L.stopTest(); G.testMode = false; G.bot = false; G.won = true; G.state = 'victory';
    L.growBigger(); const st = G.state; for (let i = 0; i < 60; i++) L.ksteps(1); const mid = G.nzoom;
    for (let i = 0; i < 100; i++) L.ksteps(1);
    const out = { st, mid: Math.round(mid * 100) / 100, end: G.nzoom, after: G.state, scale: G.scale }; G.testMode = true; return out; })()`);
  ok(r.st === 'growing' && r.mid < 0.8 && r.mid > 0.1 && r.end === 1 && r.after === 'play' && r.scale === 1, `growing bigger zooms the old world out to a tenth, then carries on (zoom ${r.mid} midway)`);

  // 7) upgrades wait for you
  await run(() => {
    const L = __lf; L.sim(1, { seed: 9, endless: true }); const G = L.G; L.stopTest(); G.testMode = false; G.bot = false; G.state = 'play'; L.UI.hud(); L.Save.d.set.lvAuto = false;
    G.player.inv = 9999; G.enemies.length = 0; for (let k = 0; k < 3; k++) L.addXp(G.player.need + 1);
    L.ksteps(40);
  });
  await page.waitForTimeout(150);
  r = await run(() => { const L = __lf, G = L.G, btn = document.getElementById('upBtn'); return { waited: G.state === 'play' && G.pendingLv === 3, shown: !btn.hidden, label: document.getElementById('upN').textContent }; });
  ok(r.waited && r.shown && r.label === 'Level up ×3', `levels wait: no menu pops up, a gold button counts them (${r.label})`);
  r = await run(() => { document.getElementById('upBtn').click(); const G = __lf.G; return { opened: G.state === 'levelup', more: document.getElementById('lvTitle').textContent, later: !document.getElementById('lvLater').hidden }; });
  await page.waitForTimeout(450);
  r = Object.assign(r, await run(() => { document.querySelector('#cards .card').click(); const G = __lf.G; return { chained: G.state === 'levelup' && G.pendingLv === 1 }; }));
  ok(r.opened && /\+2 more/.test(r.more) && r.later && r.chained, 'the button opens them one card after another');
  await run(() => document.getElementById('lvLater').click());
  await page.waitForTimeout(150);
  r = await run(() => { const L = __lf, G = L.G; const back = G.state === 'play' && G.pendingLv === 2, still = !document.getElementById('upBtn').hidden && document.getElementById('upN').textContent === 'Level up ×2';
    const names = JSON.stringify(L.UI.choices); L.openUpgrades(); const same = JSON.stringify(L.UI.choices) === names; L.upgradesLater();
    return { back, still, same, n: G.pendingLv }; });
  ok(r.back && r.still && r.n === 2, 'Later goes back to the fight, and the level you were looking at stays on the button (×2)');
  ok(r.same, 'the cards you put off come back the same, so Later is not a free reroll');
  r = await run(() => {
    const L = __lf, G = L.G;
    L.openChest(false); const noChest = G.state === 'play' && L.UI.cur === null;
    L.Save.d.set.lvAuto = true; L.addXp(G.player.need + 1); L.ksteps(40); const auto = G.state === 'levelup';
    L.Save.d.set.lvAuto = false; G.state = 'play'; L.UI.hud(); G.testMode = true;
    return { noChest, auto };
  });
  ok(r.noChest, 'in waiting mode a chest gives its gifts without stopping the game');
  ok(r.auto, 'Settings can bring back the menu that opens right away');

  // 8) abductions you can see, and time to stop them
  r = await run(`(() => { ${circle} const L = __lf; L.sim(1, { seed: 10, endless: true }); const G = L.G; L.stopTest(); G.bot = false; G.enemies.length = 0; G.player.inv = 9999; G.testMode = false; G.state = 'play';
    const g = L.plantLoop(circle(60, 0, 120), 40000, false, []); L.feed(g, 'bloom', 40, g.cx, g.cy, 0, true);
    const a = L.spawnAnimal(g, 'bunny'); G.player.x = -500; G.player.y = 0;
    const h = L.spawnEnemy('hound', a.x + 3, a.y, {}); h.prey = a; G.msgs.length = 0;
    L.ksteps(2);
    const grabbed = !!h.carry, msg = G.msgs.some((m) => /grabbed your bunny/.test(m.text)), flash = G.grabFlash > 0;
    const x0 = h.x, y0 = h.y; for (let i = 0; i < 60; i++) L.ksteps(1); const sp1 = Math.hypot(h.x - x0, h.y - y0);
    // out of sight, the hound still has it until its time runs out (it used to drop out at 560 px off screen)
    h.x = G.player.x + 1300; h.y = G.player.y; h.gx = h.x - 700; h.gy = h.y;
    for (let i = 0; i < 60 * 11; i++) L.ksteps(1); const stillAt12 = !!h.carry && !h.dead && h.carryT > 11;
    for (let i = 0; i < 60 * 7; i++) L.ksteps(1); const lost = !h.carry && G.run.lost === 1;
    G.testMode = true;
    return { grabbed, msg, flash, sp1: Math.round(sp1), houndSpd: Math.round(h.spd), stillAt12, lost, carryT: L.CARRY_T };
  })()`);
  ok(r.grabbed && r.msg && r.flash, 'every grab says so, names the animal, and flashes the screen edge on the hound’s side');
  ok(r.sp1 < r.houndSpd * 0.75, `a hound carrying an animal is slow (${r.sp1} px in a second, at full speed ${r.houndSpd})`);
    ok(r.stillAt12 && r.lost && r.carryT === 18, 'it keeps the animal for 18 seconds even out of sight, then it is lost');
  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)), fails ? fails + ' failed' : null);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
