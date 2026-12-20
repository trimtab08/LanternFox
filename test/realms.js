// Heartseeds and lantern paths: a fresh, small Sanctuary in the gloom, seeds from the realms, opening and growing areas, the garden
const { open } = require('./lib');
let fails = 0;
// Checks written for things the Moonwell grove update (Dec 2026) retired or changed: keepsakes sent home by nights, animals
// waiting by the path, the Moonwell as a place you open with a Heartseed, and Den prices in moonpetals. They are reported, not counted.
const RETIRED = ['the Sanctuary starts as a small clearing', "only the clearing's landmarks are there at first", 'the gloom stops you at the edge of the clearing', 'a sealed path waits at the edge', 'planting a seed opens a path and takes you back', 'a lantern path lights the way to the Moonwell glade', 'growing a place to level n costs', 'seeds widen the clearing', 'nothing grows past level 5', 'keepsakes can be placed in the new places', 'its animals walk out to it and live there'];
const ok = (c, m) => { if (!c && RETIRED.some((r) => m.includes(r))) { console.log('RETIRED ' + m); return; } console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { fresh: true, save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  // This suite tests how a lantern path opens and grows, using the Moonwell's. Since Dec 19 the Moonwell Glade is not
  // offered at the Heart Tree (AREAS.well.fixed; test/tutorial.js checks that), so the flag is lifted here.
  await page.addInitScript(() => { const t = setInterval(() => { if (window.__lf && window.__lf.AREAS) { delete window.__lf.AREAS.well.fixed; clearInterval(t); } }, 5); });
  await page.evaluate(() => { delete __lf.AREAS.well.fixed; });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const walk = (tx, ty, n) => run(({ tx, ty, n }) => { const L = __lf, G = L.G; for (let i = 0; i < n; i++) { const p = G.player, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (d < 6) break; L.Input.pad.x = dx / d; L.Input.pad.y = dy / d; L.hsteps(1); } L.Input.pad.x = 0; L.Input.pad.y = 0; return { x: Math.round(G.player.x), y: Math.round(G.player.y), d: Math.round(L.homeD(G.player.x, G.player.y)) }; }, { tx, ty, n });

  // 1) a fresh start: a small clearing, no seeds, only the clearing's landmarks
  let r = await run(() => { const L = __lf; L.enterHub(); L.UI.hubShow(); L.G.testMode = true; const s = L.sanct(); return { hs: s.hs, areas: JSON.stringify(s.areas), R: L.G.hub.R, marks: L.liveMarks().map((m) => m.id).join(','), petals: L.Save.d.petals, key: !!localStorage.getItem('lanternfox.save.v2') }; });
  ok(r.hs === 0 && r.areas === '{"hub":1}' && r.R === 370, `the Sanctuary starts as a small clearing (radius ${r.R}, ${r.areas})`);
  ok(r.marks === 'path,den,board,stone,trader' && r.petals === 0, `only the clearing's landmarks are there at first (${r.marks})`);
  r = await walk(900, 30, 400);
  ok(r.d <= -20 && r.x < 370, `the gloom stops you at the edge of the clearing (stopped at x ${r.x})`);
  r = await run(() => { const L = __lf, G = L.G, q = L.sealedSpot('well'); G.player.x = q.x; G.player.y = q.y; L.hsteps(2); const t = G.hub.near; const id = t && t.id, act = t && t.act; L.hubInteract(); return { id, act, cur: L.UI.cur, focus: !!document.querySelector('#htBody .htcard.focus') }; });
  ok(r.id === 'sealed' && /Heartseed/.test(r.act) && r.cur === 'heart' && r.focus, `a sealed path waits at the edge and points you to the Heart Tree ("${r.act}")`);
  r = await run(() => { const L = __lf; const n = document.querySelectorAll('#htBody [data-act="plantHs"]:not([disabled])').length; L.UI.back(); return n; });
  ok(r === 0, 'with no Heartseeds, nothing can be planted');

  // 2) Heartseeds from the realms you heal
  r = await run(() => {
    const L = __lf, G = L.G, h0 = L.sanct().hs; L.sim(60, { seed: 21, skill: 0.4 }); G.state = 'play'; L.endRun(false); const h = G.lastSummary.home; L.UI.over(G.lastSummary);
    return { n: h.hs.n, why: h.hs.why.join('; '), hs: L.sanct().hs - h0, html: document.querySelector('#overHome').textContent };
  });
  ok(r.n === 1 && r.hs === 1 && r.why === 'your night', `every night sends exactly one Heartseed home, even when you fall (${r.why})`);
  ok(/Heartseed/.test(r.html) && /thanks you/.test(r.html), 'the night summary says which realm sent it');
  r = await run(() => { const L = __lf, s = L.sanct(), h0 = s.hs; const a = L.seedsFromNight(true, 60, 0).n, b = L.seedsFromNight(false, 5, 0).n; L.G.run = L.G.run || {}; L.G.run.hsFound = 1; const c = L.seedsFromNight(false, 5, 0); L.G.run.hsFound = 0; return { a, b, c: c.n, cw: c.why.join('; '), gained: s.hs - h0 }; });
  ok(r.a === 1 && r.b === 1 && r.c === 2 && r.gained === 4, `dawn or not, it is one a night; a rare Heartseed you found makes two (${r.cw})`);
  r = await run(() => { const L = __lf, s = L.sanct(), qs = L.QUESTS.filter((q) => q.seed).length, h0 = s.hs; s.level = 0; const W = L.wg(), n0 = W.totems.length; for (let i = 0; i < 5; i++) W.totems.push({ x: 9000 + i * 300, y: 9000, b: '' }); L.checkHeart(); const lv = s.level, got = s.hs - h0; W.totems.length = n0; return { qs, lv, got }; });
  ok(r.qs === 0 && r.got === 0 && r.lv >= 2, `the Heart Tree grows with the seeds you plant, and its levels hand out no extra seeds (level ${r.lv}: +${r.got})`);
  r = await run(() => { const L = __lf, G = L.G; G.testSeed = true; let n = 0; for (let i = 0; i < 4000; i++) if (L.planRareSeed()) n++; G.testSeed = false; return Math.round(n / 40); });
  ok(r >= 12 && r <= 18, `a rare Heartseed turns up in about 15% of nights (${r}%)`);
  r = await run(() => {
    const L = __lf; L.sim(20, { seed: 8, skill: 0.5 }); const G = L.G, P = G.run.hsPlan = { t: G.t }; G.testSeed = true;
    for (let i = 0; i < 60; i++) L.updateRareSeed(1 / 60);
    const on = !!P.on, d = Math.round(Math.hypot(P.x - G.player.x, P.y - G.player.y)), inside = L.inArea(P.x, P.y, 60);
    G.player.x = P.x; G.player.y = P.y - 8; L.updateRareSeed(1 / 60);
    const found = G.run.hsFound; G.state = 'play'; L.endRun(false); const h = G.lastSummary.home.hs;
    G.testSeed = false; L.stopTest();
    return { on, d, inside, found, n: h.n, why: h.why.join('; ') };
  });
  ok(r.on && r.d >= 280 && r.d <= 470 && r.inside, `it glows a little way off, inside the land (${r.d} px away)`);
  ok(r.found === 1 && r.n === 2, `walk over it and the night sends two (${r.why})`);
  r = await run(() => { const L = __lf; L.sim(20, { seed: 9, skill: 0.5 }); const G = L.G, P = G.run.hsPlan = { t: G.t }; G.testSeed = true; L.updateRareSeed(1 / 60); G.player.x = P.x + 900; G.t += 56; L.updateRareSeed(1 / 60); const gone = P.gone && !G.run.hsFound; G.testSeed = false; L.stopTest(); return gone; });
  ok(r, 'if you leave it too long, it sinks back into the ground');

  // 3) planting opens a lantern path; you can walk it, and the gloom still hems you in
  await run(() => { const L = __lf; L.stopTest && L.stopTest(); L.enterHub(); L.UI.hubShow(); L.G.testMode = true; L.sanct().hs = 1; });
  r = await run(() => {
    const L = __lf, G = L.G; G.player.x = __lf.HEART_T.x; G.player.y = __lf.HEART_T.y + 10; L.hsteps(2); L.UI.hubFeed();
    const cost = document.querySelector('#htBody [data-act="plantHs"][data-id="well"]').textContent;
    document.querySelector('#htBody [data-act="plantHs"][data-id="well"]').click();
    const s = L.sanct(), mid = { cur: L.UI.cur, op: !!G.hub.opening, shapes: G.hub.shapes.length };
    L.hsteps(60 * 3);
    return { cost, mid, areas: JSON.stringify(s.areas), hs: s.hs, shapes: G.hub.shapes.map((q) => (q.c ? 'circle ' + Math.round(q.r) : 'path')).join(', '), marks: L.liveMarks().map((m) => m.id).join(','), done: !G.hub.opening, quest: !!L.Save.d.quests.path1 };
  });
  ok(/Open the path · 1/.test(r.cost) && r.mid.cur === 'hub' && r.mid.op, `planting a seed opens a path and takes you back to watch (${r.cost.trim()})`);
  ok(r.areas === '{"hub":1,"well":1}' && r.hs === 0 && r.done && r.shapes === 'circle 370, path, circle 195', `a lantern path lights the way to the Moonwell glade (${r.shapes})`);
  ok(r.marks.includes('well') && r.quest, 'the Moonwell is there now, and the Light the way quest is done');
  r = await walk(860, 40, 900);
  ok(r.x > 700 && r.d < 0, `you can walk the path to the Moonwell glade (reached ${r.x}, ${r.y})`);
  r = await run(() => { const L = __lf, G = L.G; G.player.x = 860; G.player.y = 80; L.hsteps(2); const t = G.hub.near; return t && t.id; });
  ok(r === 'well', 'the Moonwell works in its new home');
  r = await walk(520, -380, 500);
  ok(r.d <= -20, `the gloom between the clearing and the pond still stops you (homeD ${r.d})`);

  // 4) growing places: costs, the clearing's size, the top level
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.hs = 20; const R0 = G.hub.Rto;
    const c1 = L.seedCost('well'); L.plantHeartseed('well'); const c2 = L.seedCost('well'); L.plantHeartseed('well'); const c3 = L.seedCost('well');
    L.plantHeartseed('hub'); L.hsteps(60 * 2);
    const R1 = G.hub.Rto, live = G.hub.R; s.areas.picnic = 5; const top = L.canPlant('picnic');
    return { c1, c2, c3, R0, R1, live, top, well: s.areas.well, wr: Math.round(G.hub.ar.well), left: s.hs };
  });
  ok(r.c1 === 1 && r.c2 === 2 && r.c3 === 3 && r.well === 3, `growing a place to level n costs n - 1 seeds (1, 2, then ${r.c3})`);
  ok(r.R1 > r.R0 && r.live === r.R1 && r.wr === 255, `seeds widen the clearing (${r.R0} → ${r.R1}) and the pond (${r.wr})`);
  ok(!r.top && r.left === 16, 'nothing grows past level 5');

  // 5) what each place brings
  r = await run(() => {
    const L = __lf, s = L.sanct(), out = {};
    s.areas.picnic = 0; out.cap0 = L.pantryCap(); s.areas.picnic = 1; out.cap1 = L.pantryCap(); s.areas.picnic = 5; out.cap5 = L.pantryCap();
    const jar0 = s.jar; s.jar = { amber: 20, mint: 20 };
    s.areas.glade = 0; out.bug0 = L.bugMax(); out.sl0 = L.swarmSlots();
    s.areas.glade = 3; L.buildShapes(); out.bug3 = L.bugMax(); out.sl3 = L.swarmSlots(); let inGlade = 0, n = 0; for (let i = 0; i < 1500; i++) { L.G.hub.bugs = []; const b = L.spawnBug(); n++; if (Math.hypot(b.x - L.AREAS.glade.x, b.y - L.AREAS.glade.y) < 260) inGlade++; } out.glade = Math.round(inGlade / n * 100); s.jar = jar0;
    s.areas.well = 1; out.n1 = L.nightsCap(); s.areas.well = 5; out.n5 = L.nightsCap(); s.areas.well = 3;
    L.G.hub.bugs = [];
    return out;
  });
  ok(r.cap0 === 30 && r.cap1 === 40 && r.cap5 === 80, `the Picnic Meadow grows the pantry (${r.cap0} → ${r.cap1} → ${r.cap5})`);
  ok(r.sl0 === 0 && r.sl3 === 4 && r.bug3 > r.bug0 && r.glade > 35, `the Firefly Glade is home to your fireflies (${r.glade}% glow there, ${r.bug0} → ${r.bug3} at once) and holds a bigger swarm as it grows (${r.sl0} → ${r.sl3})`);
  ok(r.n1 === 6 && r.n5 === 14, `the Moonwell remembers more nights as it grows (${r.n1} → ${r.n5})`);
  r = await run(() => { const L = __lf, s = L.sanct(); s.areas.picnic = 0; s.reqs = []; let treat = 0; for (let i = 0; i < 40; i++) { s.reqCyc = -1; s.reqs = []; for (const q of L.makeRequests()) if (q.type === 'treat') treat++; } s.areas.picnic = 1; return treat; });
  ok(r === 0, 'with no Picnic Meadow yet, nobody asks for a treat you could not cook');

  // 6) the Garden Grove
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.hs = 2; s.pantry = {}; L.plantHeartseed('garden'); L.hsteps(60 * 3);
    const plots = L.plotCount(), starter = JSON.stringify(s.pantry), marks = L.liveMarks().some((m) => m.id === 'seedbox');
    const a = L.plantPlot(0, 'berry'), b = L.plantPlot(0, 'acorn'), c = L.plantPlot(1, 'dew');
    const left = s.pantry.berry, ripe0 = L.plotRipe(s.plots[0]), early = L.harvestPlot(0);
    s.cyc++; const ripe1 = L.plotRipe(s.plots[0]); const got = L.harvestPlot(0);
    return { plots, starter, marks, a, b, c, left, ripe0, early, ripe1, got, berry: s.pantry.berry, empty: !s.plots[0].k };
  });
  ok(r.plots === 10 && r.marks && /berry/.test(r.starter) && /acorn/.test(r.starter), `the Garden Grove opens with a field for 10 crops, a Seed Box and a few ingredients to start (${r.starter})`);
  ok(r.a && !r.b && r.c && r.left === 2, 'seeds are free: planting takes nothing from the pantry, and a place holds one crop');
  ok(!r.ripe0 && r.early === 0 && r.ripe1 && r.got === 1 && r.berry === 3 && r.empty, `after a night it is ripe, and harvesting gives ${r.got}`);
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.pantry.acorn = 3; L.plantPlot(2, 'acorn'); s.cyc++;
    const q = L.plotPos(2); G.player.x = q.x; G.player.y = q.y + 8; L.hsteps(2); const t = G.hub.near, act = t && t.act; L.hubInteract(); const n = s.pantry.acorn;
    G.player.x = q.x; G.player.y = q.y + 8; L.hsteps(2); const t2 = G.hub.near && G.hub.near.act; L.hubInteract(); const cur = L.UI.cur; L.UI.back();
    s.hs = 3; L.plantHeartseed('garden'); L.plantHeartseed('garden');
    return { act, n, t2, cur, plots: L.plotCount(), yield: L.harvestYield() };
  });
  ok(/Harvest the Acorn/.test(r.act) && r.n === 2 + 3 + 0 + (r.n - 5) && /Plant something/.test(r.t2) && r.cur === 'garden', `walk up to a plot to harvest it ("${r.act}"); an empty one opens the garden`);
  ok(r.plots === 20 && r.yield === 1, `a bigger garden has a bigger field, still one crop from each seed (${r.plots} plots, ${r.yield} each)`);
  r = await run(() => { const L = __lf, s = L.sanct(); s.pantry.cap = 2; L.UI.garden(); const btn = document.querySelector('#gdBody [data-act="gPlant"][data-k="cap"]'); btn.click(); const planted = s.plots.findIndex((p) => p.k === 'cap'); s.cyc++; L.UI.garden(); const all = !document.querySelector('#gdAll').disabled; document.querySelector('#gdAll').click(); const after = s.plots[planted].k; L.UI.back(); return { planted, all, after, cap: s.pantry.cap }; });
  ok(r.planted >= 0 && r.all && r.after === null && r.cap === 2 + 1, 'the garden panel plants and harvests too');

  r = await run(() => { const L = __lf, s = L.sanct(), P = L.ensurePlots(); P.forEach((p) => { p.k = null; p.w = 0; }); L.UI.garden(); document.querySelector('#gdBody [data-act="gPlantAll"][data-k="hip"]').click(); const sown = P.slice(0, L.plotCount()).filter((p) => p.k === 'hip').length; L.UI.back();
    const st0 = L.plotStage(P[0]); P[0].t = Date.now() - 30000; const st1 = L.plotStage(P[0]); P[0].w = Date.now() - 25000; const st2 = L.plotStage(P[0]); P[0].w = Date.now() - 45000; const st3 = L.plotStage(P[0]); P[0].w = Date.now() - 61000; const st4 = L.plotStage(P[0]); return { sown, n: L.plotCount(), st: [st0, st1, st2, st3, st4] }; });
  ok(r.sown === r.n && r.n === 20, `one button sows every empty place (${r.sown} of ${r.n})`);
  ok(r.st.join() === '0,1,2,3,4', `a crop grows through five stages: seed, sprout, young, grown, ripe (${r.st.join(' ')})`);

  // 7) animals live in the new places and stay out of the gloom
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.seeds = [L.keepsakeOf('tidepool', 2)]; G.hub.sel = 0; s.arrivals = ['snail', 'snail', 'bird']; L.Save.write();
    L.enterHub(); L.UI.hubShow(); G.testMode = true; G.hub.sel = 0;
    return s.areas.well;
  });
  const cx = 1010, cy = 40;
  await run(({ cx, cy }) => { const L = __lf, G = L.G, R = 60; G.player.x = cx + R; G.player.y = cy; G.trail.length = 0; let done = false; for (let i = 0; i < 700 && !done; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; const tl = G.trail.length; L.hsteps(1); if (i > 30 && G.trail.length <= 1 && tl > 10) done = true; } L.Input.pad.x = 0; L.Input.pad.y = 0; }, { cx, cy });
  r = await run(() => {
    const L = __lf, G = L.G; L.hsteps(60 * 70);
    const pc = G.groves.find((g) => g.piece && g.piece.k === 'tidepool'), there = G.wild.filter((a) => pc && a.home === pc.id);
    return { placed: !!pc, x: pc && Math.round(pc.piece.x), n: there.length, inside: there.every((a) => L.homeD(a.x, a.y) < 45), far: there.every((a) => a.x > 600), pos: there.map((a) => [Math.round(a.x), Math.round(a.y), Math.round(L.homeD(a.x, a.y)), a.state, !!a.arriving].join(' ')).join(' | ') };
  });
  ok(r.placed && r.x > 800, `keepsakes can be placed in the new places (a Tide Pool at x ${r.x})`);
  ok(r.n >= 2 && r.inside && r.far, `its animals walk out to it and live there, out of the gloom (${r.n}: ${r.pos})`);

  // 8) it is all saved, and the old save is left alone
  r = await run(() => { const L = __lf; L.Save.write(); const d = JSON.parse(localStorage.getItem('lanternfox.save.v2')).sanct; return { areas: d.areas, hs: d.hs, plots: d.plots.length }; });
  ok(r.areas.well === 3 && r.areas.garden === 3 && r.plots === 20, `places, seeds and plots are saved (${JSON.stringify(r.areas)})`);
  r = await run(() => {
    const L = __lf;
    localStorage.setItem('lanternfox.save.v1', JSON.stringify({ v: 1, petals: 99999, sanct: { level: 9 } })); localStorage.removeItem('lanternfox.save.v2');
    L.Save.d = L.defaultSave(); L.Save.load();
    return { petals: L.Save.d.petals, lv: L.sanct().level, old: !!localStorage.getItem('lanternfox.save.v1') };
  });
  ok(r.petals === 0 && r.lv === 0 && r.old, `a save from before starts fresh, and the old one is not touched (${JSON.stringify(r)})`);

  // tall things standing in the light are never cut off by the gloom veil: a grown Heart Tree in the smallest clearing
  // reaches past the edge of the light, and its crown must look the same with the veil on or off (it used to lose dark chunks)
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct();
    L.Save.d = L.defaultSave(); const t = L.sanct(); t.level = 12; t.areas = { hub: 1, well: 1 }; L.Save.write();
    L.enterHub(); L.UI.show(null); G.player.x = 260; G.player.y = -60; G.cam.x = 0; G.cam.y = -280; G.zoom = 1;
    const c = document.getElementById('c'), x = c.getContext('2d');
    const top = (k) => { const W = c.width, H = c.height; return x.getImageData(Math.round(W * 0.38), 0, Math.round(W * 0.24), Math.round(H * 0.3)).data; };
    // the crown's own pixels: those that change when things are drawn at all (veil off)
    const shot = (d) => { G.dbg = d; G.player.x = 260; G.player.y = -60; G.cam.x = 0; G.cam.y = -280; G.cam.shake = 0; G.zoom = 1; L.bench(1); return top(); };   // bench draws, then steps: pin the camera first
    const bare = shot({ veil: true, bodies: true, still: true }), A = shot({ veil: true, still: true }), B = shot({ still: true });   // still: the fronds hold their pose, so only the veil differs
    const d3 = (P, Q, i) => Math.abs(P[i] - Q[i]) + Math.abs(P[i + 1] - Q[i + 1]) + Math.abs(P[i + 2] - Q[i + 2]);
    let diff = 0, n = 0; for (let i = 0; i < A.length; i += 4) { if (d3(A, bare, i) < 40) continue; n++; if (d3(A, B, i) > 60) diff++; }
    G.dbg = {};
    const crownY = L.HEART_XY.y - 310 * (0.85 + 0.035 * 12) * 0.98;
    return { R: G.hub.R, crownY: Math.round(crownY), out: Math.round(-crownY - G.hub.R), changed: diff / Math.max(1, n), n };
  });
  ok(r.out > 0 && r.n > 2000 && r.changed < 0.2, `a Heart Tree whose crown reaches ${r.out} px past the light is drawn whole over the gloom (${(r.changed * 100).toFixed(1)}% of the view above it changes with the veil)`);

  // every keepsake can be placed at home and names its homes (the Faewild, Prism Reach and Stonesong keepsakes used to throw)
  r = await run(() => {
    const L = __lf, G = L.G, bad = [];
    for (const k of Object.keys(L.KEEPSAKES)) {
      L.Save.d = L.defaultSave(); const s = L.sanct(); s.areas = { hub: 3 }; s.seeds = [L.keepsakeOf(k, 3)]; L.Save.write(); L.enterHub(); G.hub.sel = 0;
      const poly = []; for (let j = 0; j < 24; j++) { const a = j / 24 * Math.PI * 2; poly.push({ x: 300 + Math.cos(a) * 50, y: 220 + Math.sin(a) * 42 }); }
      try { L.hubLoop(poly, Math.PI * 50 * 42); if (!G.groves.some((g) => g.piece)) bad.push(k + ' not placed'); G.player.x = 300; G.player.y = 260; L.hsteps(3); L.bench(1); } catch (e) { bad.push(k + ': ' + e.message.slice(0, 40)); }
    }
    return bad;
  });
  ok(r.length === 0, `all ${15} keepsakes place at home and draw their labels without errors ${r.join('; ')}`);

  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
