// The Moonwell glade, redone (Dec 19, 2026): the Moonwell is the standout thing there, with a clear way to it
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const save = { v: 1, wgV: 1, famV: 1, tutV: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 }, petals: 5000, chars: ['kit'], sel: 'kit' };
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save });
  const run = (fn, arg) => page.evaluate(fn, arg);

  // 1) the landmark: far bigger than it was, bigger than anything else in the glade, and the memory stone can be seen
  let r = await run(() => { const L = __lf; L.enterHub(); L.UI.hubShow(); const S = L.SPR.hub; return { well: [S.well.w, S.well.h], mem: S.wellmem ? [S.wellmem.w, S.wellmem.h] : null, others: ['den', 'board', 'stone', 'picnic', 'glowstump', 'seedcart'].map((k) => S[k].w * S[k].h), name: L.AREAS.well.name }; });
  ok(r.well[0] >= 220 && r.well[1] >= 160, `the Moonwell is ${Math.round(r.well[0])} by ${Math.round(r.well[1])} (it was 112 by 66)`);
  ok(r.others.every((a) => a < r.well[0] * r.well[1]), 'it is the largest landmark in the Sanctuary after the Heart Tree');
  ok(r.mem && r.mem[0] > 40 && r.mem[1] > 60, `the memory stone has a drawing of its own (${r.mem && r.mem.map(Math.round).join(' by ')})`);
  ok(!/Pond/.test(r.name), `the place is no longer called a pond ("${r.name}")`);

  // 2) at every size: no pond, a wide way from the edge to the court, lanterns in pairs along it, nothing standing on it
  r = await run(() => { const L = __lf, out = [], A = L.AREAS.well, W = L.LANDMARKS.find((m) => m.id === 'well'), M = L.LANDMARKS.find((m) => m.id === 'wellmem');
    for (const lv of [1, 2, 3, 4, 5]) { L.Save.d.sanct.areas.well = lv; L.enterHub(); const D = L.ikArea('well'), way = D.tracks[0], e = way.pts[0], t = way.pts[way.pts.length - 1];
      const segD = (x, y, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - a[0] - vx * u, y - a[1] - vy * u); };
      const dWay = (x, y) => { let m = 1e9; for (let i = 0; i < way.pts.length - 1; i++) m = Math.min(m, segD(x, y, way.pts[i], way.pts[i + 1])); return m; };
      const lan = D.props.filter((q) => q.ik === 'slantern' && dWay(q.x, q.y) < 40), onWay = D.props.filter((q) => q.ik !== 'string' && q.ik !== 'slantern' && dWay(q.x, q.y) < 13).map((q) => q.ik);
      const onCourt = D.props.filter((q) => Math.hypot((q.x - A.x) / 74, (q.y - (A.y + 30)) / 27) < 1).map((q) => q.ik);
      const blue = D.props.filter((q) => q.ik === 'moondial').length, tea = D.props.filter((q) => q.ik === 'teatable'), seats = D.props.filter((q) => q.scn === 'bench' || q.ik === 'bench' || (q.ik === 'pot' && !tea.some((t) => Math.hypot(t.x - q.x, t.y - q.y) < 70))).length;
      out.push({ lv, ponds: D.ponds.length, wide: way.w, edge: Math.round(Math.hypot(e[0] - A.x, e[1] - A.y) - D.R), end: Math.round(Math.hypot(t[0] - W.x, t[1] - W.y)), reach: W.r + 26, lan: lan.length, left: lan.filter((q) => (q.y - t[1]) < 0).length, onWay, onCourt, blue, seats, bare: !!way.bare, paved: D.tracks.filter((t) => !t.bare).length, mem: Math.round(Math.hypot(M.x - A.x, M.y - A.y)), R: D.R }); }
    L.Save.d.sanct.areas.well = 1; L.enterHub(); return out; });
  ok(r.every((x) => x.ponds === 0 && x.blue === 0), 'no pond and no moon dial in the glade at any size: the Moonwell is the only water and the only moon');
  ok(r.every((x) => x.wide === 2 && x.edge >= 0 && x.edge <= 16), `a wide way is kept clear from the glade's edge where the lantern path arrives (${r.map((x) => x.edge).join(', ')} px past it)`);
  ok(r.every((x) => x.bare && x.paved === 1), 'the way in past the lanterns is grass, not paving (Ben, Dec 19); only the short path to the memory stone is paved');
  ok(r.every((x) => x.seats === 0), 'no bench in the glade at any size, and no flower pot except the one on the far tea table (Ben, Dec 19)');
  ok(r.every((x) => x.end < x.reach), `the way ends inside the Moonwell's reach, so the prompt shows as you arrive (${r[0].end} px from it, reach ${r[0].reach})`);
  ok(r.every((x) => x.lan >= 2 && x.lan % 2 === 0) && r[4].lan > r[0].lan, `stone lanterns line the way in pairs, more as the glade grows (${r.map((x) => x.lan).join(', ')})`);
  ok(r.every((x) => x.onWay.length === 0 && x.onCourt.length === 0), `nothing stands on the way or on the court (${JSON.stringify(r.map((x) => x.onWay.concat(x.onCourt)))})`);
  ok(r.every((x) => x.mem < x.R - 20), 'the memory stone is inside the glade even at its smallest');

  // 3) walking: you go round the water, the prompt shows on the court, and stepping in still takes you to the grove
  r = await run(() => { const L = __lf, G = L.G, A = L.AREAS.well, W = L.LANDMARKS.find((m) => m.id === 'well'), M = L.LANDMARKS.find((m) => m.id === 'wellmem'), p = G.player, P = L.MW_POOL, out = {};
    G.testMode = true; p.x = A.x; p.y = A.y + 30; L.hsteps(3); out.court = G.hub.near && G.hub.near.id;
    // walk north from the court, straight at the water
    for (let i = 0; i < 90; i++) { L.Input.pad.x = 0; L.Input.pad.y = -1; L.hsteps(1); } L.Input.pad.y = 0;
    out.stop = Math.round(p.y - (W.y + P.cy)); out.inWater = Math.hypot((p.x - W.x) / P.rx, (p.y - (W.y + P.cy)) / P.ry) < 1; out.atRim = G.hub.near && G.hub.near.id;
    let wet = 0; for (let a = 0; a < 24; a++) { p.x = W.x + Math.cos(a / 24 * 6.283) * P.rx * 0.6; p.y = W.y + P.cy + Math.sin(a / 24 * 6.283) * P.ry * 0.6; L.hsteps(1); if (Math.hypot((p.x - W.x) / P.rx, (p.y - (W.y + P.cy)) / P.ry) < 1) wet++; } out.wet = wet;
    p.x = M.x - 6; p.y = M.y + 26; L.hsteps(3); out.mem = G.hub.near && G.hub.near.id;
    p.x = A.x; p.y = A.y + 30; L.hsteps(3); L.hubInteract(); L.ksteps(3); out.inWG = !!G.hub.inWG; return out; });
  ok(r.court === 'well', 'standing on the court, the Moonwell is what the prompt offers');
  ok(!r.inWater && r.stop > 20 && r.atRim === 'well' && r.wet === 0, `walking straight at it you stop at the rim, ${r.stop} px short of the middle; nowhere can you stand in the water`);
  ok(r.mem === 'wellmem', 'the memory stone answers from the end of its own path');
  ok(r.inWG, 'stepping in from the court takes you to the Moonwell grove');

  // 4) it draws, with its moving light, with no errors
  r = await run(() => { const L = __lf, G = L.G; L.enterHub(); L.UI.hubShow(); G.testMode = false; const A = L.AREAS.well; G.player.x = A.x - 40; G.player.y = A.y + 60; let err = null; try { for (let i = 0; i < 20; i++) { L.ksteps(3); L.render(); } } catch (e) { err = e.message; } return { err }; });
  ok(!r.err, 'twenty frames of the glade draw' + (r.err ? ': ' + r.err : ''));
  console.log('errors', errors.filter((e) => !/ERR_FAILED|willReadFrequently|Failed to load/.test(e)), await run(() => __lf.G.lastError || null));
  ok(errors.filter((e) => /pageerror/.test(e)).length === 0, 'no page errors');
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
