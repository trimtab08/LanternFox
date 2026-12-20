// the quest board's daily and weekly tasks and their Moonwell totems; the mini map and the health bar on the HUD
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const run = (fn) => page.evaluate(fn);
  const T0 = new Date(2026, 11, 9, 10, 0, 0).getTime();   // Wednesday Dec 9, 2026, 10:00 local

  // 1) what is posted, and when it changes
  let r = await run(`(() => { const L = __lf, G = L.G; G.taskNow = ${T0}; L.Save.d.tasks = null; const K = L.taskKeys(G.taskNow);
    const a = L.tasks(), d1 = a.d.map((t) => t.id), w1 = a.w.map((t) => t.id); const again = L.tasks().d.map((t) => t.id).join();
    G.taskNow = ${T0} + 5 * 3600000; const same = L.tasks().d.map((t) => t.id).join();
    G.taskNow = ${T0} + 24 * 3600000; const b = L.tasks(), d2 = b.d.map((t) => t.id), w2 = b.w.map((t) => t.id), k2 = L.taskKeys(G.taskNow);
    G.taskNow = ${T0} + 5 * 24 * 3600000; const c = L.tasks(), w3 = c.w.map((t) => t.id), k3 = L.taskKeys(G.taskNow);
    const kinds = (ids) => ids.every((id) => L.TASKS[id]); const homeN = (ids) => ids.filter((id) => L.TASKS[id].home).length;
    let okPool = true, distinct = new Set(); for (let i = 0; i < 40; i++) { const ids = L.taskRoll('d', 'day' + i).map((t) => t.id); ids.forEach((x) => distinct.add(x)); if (new Set(ids).size !== 3 || homeN(ids) > 1 || L.TASKS[ids[0]].home || ids.some((id) => L.TASKS[id].p !== 'd' || (L.TASKS[id].ok && !L.TASKS[id].ok()))) okPool = false; }
    return { K, d1, w1, again, same, d2, w2, k2, w3, k3, kinds: kinds(d1) && kinds(w1), okPool, distinct: distinct.size, nd: Object.values(L.TASKS).filter((t) => t.p === 'd').length, nw: Object.values(L.TASKS).filter((t) => t.p === 'w').length }; })()`);
  ok(r.d1.length === 3 && r.w1.length === 3 && r.kinds && r.K.day === '2026-12-09' && r.K.week === '2026-12-07', `three daily and three weekly tasks are posted (${r.d1.join(', ')}; ${r.w1.join(', ')})`);
  ok(r.again === r.d1.join() && r.same === r.d1.join(), 'they stay the same all day');
  ok(r.k2.day === '2026-12-10' && r.d2.join() !== r.d1.join() && r.w2.join() === r.w1.join(), 'the next day brings three new daily tasks; the weekly ones stay');
  ok(r.k3.week === '2026-12-14' && r.w3.join() !== r.w1.join(), 'Monday brings three new weekly tasks');
  ok(r.okPool && r.distinct >= 12 && r.nd >= 15 && r.nw >= 8, `the pool: ${r.nd} daily and ${r.nw} weekly; never a repeat in one day, at most one at-home task, none that needs a place you have not opened`);

  // 2) progress, claiming, and what it pays
  r = await run(`(() => { const L = __lf, G = L.G, d = L.Save.d, s = d.stats; G.taskNow = ${T0}; d.tasks = null; s.wgTask = 0; s.dailyDone = 0;
    const T = L.tasks(); T.d = [{ id: 'd_kills', b: s.kills || 0, m: 0, c: 0 }, { id: 'd_level', b: 0, m: 0, c: 0 }, { id: 'd_pet', b: s.pets || 0, m: 0, c: 0 }]; T.w = [{ id: 'w_nights', b: s.runs || 0, m: 0, c: 0 }, { id: 'w_size', b: 0, m: 0, c: 0 }, { id: 'w_daily', b: 0, m: 0, c: 0 }]; T.bonus = 0;
    const p0 = d.petals, e0 = L.totemsEarned(), early = L.taskClaim('d', 0);
    s.kills = (s.kills || 0) + 260; const half = L.taskProg(T.d[0]); s.kills += 400; const full = L.taskProg(T.d[0]), ready1 = L.tasksReady();
    L.tasksNight({ level: 22, m2: 100, scale: 0 }); const lv22 = L.taskProg(T.d[1]); L.tasksNight({ level: 34, m2: 100, scale: 2 }); L.tasksNight({ level: 12, m2: 100, scale: 0 }); const lv34 = L.taskProg(T.d[1]), size = L.taskProg(T.w[1]);
    s.pets = (s.pets || 0) + 3;
    const c1 = L.taskClaim('d', 0), twice = L.taskClaim('d', 0), c2 = L.taskClaim('d', 1), e1 = L.totemsEarned(), c3 = L.taskClaim('d', 2), e2 = L.totemsEarned();
    const cw = L.taskClaim('w', 1), e3 = L.totemsEarned(), notYet = L.taskClaim('w', 0);
    return { early, half, full, ready1, lv22, lv34, size, c1, twice, c2, c3, cw, notYet, paid: d.petals - p0, e: [e0, e1, e2, e3], bonus: T.bonus, daily: s.dailyDone, regular: L.taskProg(T.w[2]) }; })()`);
  ok(r.early === null && r.half === 260 && r.full === 500 && r.ready1 === 1, 'a task counts what you do after it is posted (260 of 500 gloom, then done), and cannot be claimed early');
  ok(r.lv22 === 22 && r.lv34 === 30 && r.size === 2, '"in one night" tasks keep the best night since they were posted');
  ok(r.c1 && r.c1.petals === 80 && r.c1.totems === 0 && r.twice === null && r.c2.totems === 0 && r.e[1] === r.e[0], 'claiming a daily task pays its moonpetals, once');
  ok(r.c3.totems === 1 && r.c3.bonus && r.e[2] === r.e[0] + 1 && r.bonus === 1 && r.daily === 3 && r.regular === 3, 'claiming all three of the day pays one Moonwell totem');
  ok(r.cw.totems === 1 && r.cw.petals === 500 && r.e[3] === r.e[0] + 2 && r.notYet === null && r.paid === 80 + 90 + 50 + 500, `every weekly task pays a Moonwell totem too (${r.e[0]} to ${r.e[3]} totems earned, ${r.paid} moonpetals)`);

  // 3) a real night moves the tasks, and the new counters count
  r = await run(`(() => { const L = __lf, G = L.G, d = L.Save.d, s = d.stats; G.taskNow = ${T0} + 2 * 24 * 3600000; d.tasks = null;
    const T = L.tasks(); T.d = [{ id: 'd_night', b: s.runs || 0, m: 0, c: 0 }, { id: 'd_totem', b: s.totemsAll || 0, m: 0, c: 0 }, { id: 'd_level', b: 0, m: 0, c: 0 }]; T.w = [{ id: 'w_grows', b: s.grows || 0, m: 0, c: 0 }];
    L.sim(1, { seed: 6, endless: true }); G.bot = false; G.enemies.length = 0; G.player.inv = 9999; G.totemsHeld = 3; G.player.x = 320; L.placeTotem(); G.player.x = -320; L.placeTotem();
    const tot = L.taskProg(T.d[1]); G.player.level = 17; G.won = true; G.testMode = true; L.growBigger(); const grows = L.taskProg(T.w[0]);
    G.t = 90; L.endRun(false);
    return { tot, grows, night: L.taskProg(T.d[0]), lv: L.taskProg(T.d[2]), ready: L.tasksReady() }; })()`);
  ok(r.tot === 2 && r.grows === 1 && r.night === 1 && r.lv === 17 && r.ready === 1, 'a night counts: totems placed, growing bigger, the night itself and the level reached');

  // 4) the quest board screen
  await run(`(() => { const L = __lf, G = L.G, d = L.Save.d, s = d.stats; G.taskNow = ${T0}; d.tasks = null; s.wgTask = 0; L.stopTest(); G.testMode = false;
    const T = L.tasks(); T.d = [{ id: 'd_kills', b: (s.kills || 0) - 500, m: 0, c: 0 }, { id: 'd_loops', b: (s.blooms || 0) - 8, m: 0, c: 0 }, { id: 'd_pet', b: s.pets || 0, m: 0, c: 0 }]; T.w = [{ id: 'w_nights', b: (s.runs || 0) - 7, m: 0, c: 0 }, { id: 'w_dawns', b: s.wins || 0, m: 0, c: 0 }, { id: 'w_kills', b: s.kills || 0, m: 0, c: 0 }]; T.bonus = 0;
    L.UI.quests(); })()`);
  await page.waitForTimeout(250);
  r = await run(`(() => { const q = (s) => [...document.querySelectorAll(s)]; return { heads: q('#qTasks .qhead').map((e) => e.textContent), rows: q('#qTasks li').length, claim: q('#qTasks [data-act=taskClaim]').map((b) => b.textContent.trim()), ready: q('#qTasks li.ready').length, bonus: (document.querySelector('#qTasks .qbonus') || {}).textContent || '', old: q('#qlist li').length, sub: document.getElementById('qSub').textContent }; })()`);
  ok(r.heads.length === 2 && /Today/.test(r.heads[0]) && /new tasks in 14 h/.test(r.heads[0]) && /This week/.test(r.heads[1]) && /5 days/.test(r.heads[1]) && r.rows === 7 && r.old > 50, `the board shows Today (${r.heads[0].replace('Today ', '')}), This week (${r.heads[1].replace('This week ', '')}) and the old quests under them`);
  ok(r.claim.length === 2 && r.ready === 2 && /80/.test(r.claim[0]) && /350/.test(r.claim[1]) && /All three today/.test(r.bonus) && /Heartseed/.test(r.bonus), 'finished tasks have a Claim button; the day\'s bonus row names the Heartseed');
  await page.screenshot({ path: '/tmp/ui/board1.png' });
  await page.click('#qTasks [data-act=taskClaim]'); await page.waitForTimeout(200);
  r = await run(`(() => ({ claim: document.querySelectorAll('#qTasks [data-act=taskClaim]').length, done: document.querySelectorAll('#qTasks li.done').length, t: __lf.Save.d.tasks.d[0].c, n: __lf.tasksReady() }))()`);
  ok(r.claim === 1 && r.done === 1 && r.t === 1 && r.n === 1, 'tapping Claim pays the task and marks it claimed');
  r = await run(`(() => { const L = __lf; L.UI.hubMenu && 0; document.querySelector('[data-act=taskClaim]').click(); const sub = document.getElementById('qSub').textContent; return { sub, held: L.totemsHeld(), wg: L.Save.d.stats.wgTask }; })()`);
  ok(r.wg === 1 && r.held >= 1 && /Heartseeds? to plant/.test(r.sub), `a weekly claim puts a Heartseed in hand ("${r.sub.split('. ').pop()}")`);

  // 5) the HUD: health bar and mini map
  r = await run(`(() => { const L = __lf, G = L.G; L.Save.d.stats.runs = 6; L.sim(1, { seed: 6, endless: true }); G.bot = false; G.enemies.length = 0; G.player.inv = 9999; G.events.length = 0;
    G.totemsHeld = 5; for (const [x, y] of [[330, 40], [-320, -60], [40, 300]]) { G.player.x = x; G.player.y = y; L.placeTotem(); } G.player.x = 0; G.player.y = 0;
    G.totems[0].hp = G.totems[0].max * 0.2; G.totems[1].hp = G.totems[1].max * 0.5; G.totems[1].pulseT = 99; G.totems[0].pulseT = 99;
    const st = G.totems.map((t) => L.totemState(t)); L.stopTest(); G.testMode = false; G.bot = false; L.UI.show(null); L.UI.hud();
    G.player.hp = G.stats.maxHp * 0.4; L.bench(1);
    const cv = document.querySelector('canvas'), c = cv.getContext('2d'), k = cv.width / innerWidth, B = L.MM.box;
    const px = (x, y) => [...c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data];
    const res = { st, box: B, low: L.MM.low, hurt: L.MM.hurt, inside: B && B[0] > innerWidth * 0.6 && B[1] > 20 && B[0] + B[2] <= innerWidth && B[1] + B[3] < innerHeight * 0.6 };
    // any gold or red totem pin colour inside the map box
    let gold = 0, redp = 0, green = 0; const im = c.getImageData(Math.round(B[0] * k), Math.round(B[1] * k), Math.round(B[2] * k), Math.round(B[3] * k)).data;
    for (let i = 0; i < im.length; i += 4) { const R = im[i], Gc = im[i + 1], Bc = im[i + 2]; if (R > 240 && Gc > 190 && Gc < 230 && Bc > 80 && Bc < 130) gold++; if (R > 240 && Gc > 80 && Gc < 115 && Bc > 90 && Bc < 125) redp++; }
    L.Save.d.set.mapOff = true; const off = L.drawMiniMap(innerWidth, innerHeight, 1, 60); L.Save.d.set.mapOff = false;
    return Object.assign(res, { gold, redp, off, ghost: G.player.hpGhost }); })()`);
  ok(r.st.join() === 'low,hurt,ok', 'a totem is in danger below 35% health, hurt below 60%, fine otherwise');
  ok(r.inside && r.low === 1 && r.hurt === 1, `the mini map sits at the top right, clear of the pause button, and counts 1 totem in danger and 1 hurt (${r.box.map(Math.round).join(', ')})`);
  ok(r.gold > 3 && r.redp > 3, 'healthy totems are gold pins on it and the one in danger is red');
  ok(r.off === null, 'Settings can hide the mini map');
  ok(r.ghost != null, 'the health bar is drawn on the HUD');
  const errs = errors.filter((e) => !/Failed to load resource|willReadFrequently/.test(e)); if (errs.length) console.log(errs.slice(0, 4));
  ok(errs.length === 0, 'no errors');
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
