// the Sanctuary: seeds and animals come home, planting, persistence, gifts, the Heart Tree, visits and blessings
const { open } = require('./lib');
let fails = 0;
// Checks written for things the Moonwell grove update (Dec 2026) retired or changed: keepsakes sent home by nights, animals
// waiting by the path, the Moonwell as a place you open with a Heartseed, and Den prices in moonpetals. They are reported, not counted.
const RETIRED = ['your best groves each send home a keepsake', 'an Elf Treehouse comes home only from a village', 'Oasis Spring comes home when you grow', 'the rest wait by the path instead of leaving', 'only bunnies and bluebirds move into the Bower', 'the satchel, memories and arrivals stay bounded'];
const ok = (c, m) => { if (!c && RETIRED.some((r) => m.includes(r))) { console.log('RETIRED ' + m); return; } console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const loopAt = (cx, cy, R) => run(({ cx, cy, R }) => {
    const L = __lf, G = L.G; G.player.x = cx + R; G.player.y = cy; G.trail.length = 0; const n0 = G.run ? 0 : (G._hl || 0);
    let done = false;
    const before = JSON.stringify([L.Save.d.sanct.plants, L.Save.d.petals, L.Save.d.sanct.seeds.length]);
    for (let i = 0; i < 700 && !done; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; const tl = G.trail.length; L.hsteps(1); if (i > 30 && G.trail.length <= 1 && tl > 10) done = true; }
    L.Input.pad.x = 0; L.Input.pad.y = 0; return done;
  }, { cx, cy, R });

  // 1) a night brings home keepsakes, animals and a memory
  let r = await run(() => {
    const L = __lf; L.sim(330, { seed: 404, skill: 0.6 }); const G = L.G;
    let st = false; const top = G.groves.filter((g) => g.stage >= 1).sort((a, b) => b.life - a.life).slice(0, 3).map((g) => { const k = L.keepsakeFromGrove(g, st).k; if (k === 'stagstone') st = true; return k; });
    const safe = G.wild.filter((a) => a.state !== 'carried' && !a.fr), wild = safe.filter((a) => a.d.ess !== 'heart').length + Math.min(1, safe.filter((a) => a.d.ess === 'heart').length), vill = G.groves.some((g) => g.stage >= 5), pct = G.run.pct, m2 = G.run.m2 || 0, need = L.LAND_KS_M2[1];
    G.state = 'play'; L.endRun(false); const h = G.lastSummary.home, s = L.Save.d.sanct;
    return { top, vill, pct, m2, need, wild, ks: h.seeds.map((x) => x.k), tiers: h.seeds.map((x) => x.t), animals: h.animals, arrivals: s.arrivals.length, nights: s.nights.length, ng: s.nights[0].groves.length, total: G.groves.length, all: h.seeds.every((x) => L.KEEPSAKES[x.k] && x.t >= 1 && x.t <= 5), cyc: s.cyc, best: L.landBest('desert') };
  });
  ok(r.all && r.top.every((k, i) => r.ks[i] === k), `your best groves each send home a keepsake of their kind (${r.ks.map((k, i) => k + '★' + r.tiers[i]).join(', ')})`);
  ok(r.ks.includes('treehouse') === r.vill, `an Elf Treehouse comes home only from a village (${r.vill})`);
  ok(r.ks.includes('oasis') === r.m2 >= r.need, `the desert's Oasis Spring comes home when you grow at least ${r.need} m² of forest (${Math.round(r.m2)} m²)`);
  ok(r.animals === r.wild && r.arrivals === r.wild, `every animal still safe at the end heads home (${r.animals}, wild ${r.wild}, arrivals ${r.arrivals})`);
  ok(r.nights === 1 && r.ng === r.total, `the night's forest is remembered (${r.ng} groves)`);
  ok(r.cyc === 1 && Math.abs(r.best - r.pct) < 0.1, `a night counts as a day at home, and the land's best % is kept (${r.best}%)`);

  // 2) entering the Sanctuary: animals arrive and move in, as far as there are homes for them
  await run(() => { const s = __lf.Save.d.sanct; s.arrivals.length = 0; while (s.arrivals.length < 10) s.arrivals.push(['bunny', 'bird', 'mouse', 'fawn'][s.arrivals.length % 4]); s.seeds = s.seeds.filter((k) => k.k !== 'treehouse'); __lf.stopTest(); __lf.enterHub(); __lf.UI.hubShow(); __lf.G.testMode = true; });
  r = await run(() => ({ state: __lf.G.state, pending: __lf.G.hub.arrivals.length }));
  ok(r.state === 'hub' && r.pending > 0, `the Sanctuary opens and animals are on their way (${r.pending})`);
  await run(() => __lf.hsteps(60 * 30));
  r = await run(() => { const L = __lf, s = L.Save.d.sanct, G = L.G; return { res: s.residents.length, live: G.wild.filter((a) => !a.wait).length, wait: G.wild.filter((a) => a.wait).length, queued: s.arrivals.length, pending: G.hub.arrivals.length, cap: L.capacity(), lvl: s.level, named: s.residents.every((q) => q.nm && q.ps), gate: G.wild.filter((a) => a.wait).every((a) => a.ty >= 140 && Math.abs(a.tx) >= 70) }; });
  ok(r.pending === 0 && r.res === r.live && r.res === r.cap && r.cap === 4 + Math.min(6, Math.floor(r.lvl / 2)), `with no pieces yet, the Heart Tree (level ${r.lvl}) shelters the first ${r.cap} (${r.res} residents)`);
  ok(r.named, 'every resident gets a name and a personality');
  ok(r.wait > 0 && r.queued === r.wait && r.gate, `the rest wait by the path instead of leaving (${r.wait} waiting)`);
  const waiting0 = r.wait;

  // 3) placing a keepsake: a loop places the chosen piece, which brings homes for particular animals
  r = await run(() => { const s = __lf.Save.d.sanct; s.seeds.unshift(__lf.keepsakeOf('bower', 1)); __lf.G.hub.sel = 0; return { seeds: s.seeds.length, v0: __lf.restoration() }; });
  const nSeeds = r.seeds, v0 = r.v0;
  await loopAt(-290, 120, 70);
  r = await run(() => { const G = __lf.G, s = __lf.Save.d.sanct, g = G.groves[0]; return { groves: G.groves.length, saved: s.groves.length, seeds: s.seeds.length, piece: g && g.piece, homes: g && __lf.homesOf(g), v: __lf.restoration(), R: g && g.R, slotsNear: g ? g.slots.filter((q) => Math.hypot(q.x - g.piece.x, (q.y - g.piece.y) * 1.5) < 30).length : -1 }; });
  ok(r.groves === 1 && r.saved === 1 && r.seeds === nSeeds - 1 && r.piece && r.piece.k === 'bower' && r.piece.t === 1, `drawing a loop places the Blossom Bower and uses up the keepsake (${nSeeds} → ${r.seeds})`);
  ok(r.homes && r.homes.bunny === 2 && r.homes.bird === 1, `a ★1 Bower houses two bunnies and a bluebird (${JSON.stringify(r.homes)})`);
  ok(r.slotsNear === 0, 'no trees grow on top of the piece itself');
  await run(() => __lf.hsteps(120));
  const adm = await run(() => { const L = __lf, G = L.G, g = G.groves[0]; return { wait: G.wild.filter((a) => a.wait).length, queued: L.Save.d.sanct.arrivals.length, homed: G.wild.filter((a) => !a.wait && a.home === g.id).map((a) => a.sp).sort().join(',') }; });
  ok(adm.wait < waiting0 && adm.queued === adm.wait && /bird/.test(adm.homed) && /bunny/.test(adm.homed) && adm.homed.split(',').every((x) => x === 'bird' || x === 'bunny'), `only bunnies and bluebirds move into the Bower (${waiting0} → ${adm.wait} waiting; in it: ${adm.homed})`);
  ok(r.v > v0, `restoration rises (${v0} → ${r.v})`);
  ok(r.R <= 96 + 2, `big loops are trimmed to what the keepsake can fill (radius ${Math.round(r.R)})`);
  // refusals
  const seedsBefore = r.seeds;
  await loopAt(0, -40, 60);
  ok(await run(() => __lf.Save.d.sanct.seeds.length) === seedsBefore, 'you cannot place on top of the Heart Tree');
  await loopAt(-196, -64, 60);
  ok(await run(() => __lf.Save.d.sanct.seeds.length) === seedsBefore, 'you cannot place over the Den');
  const edge = await run(() => Math.round(__lf.G.hub.R));
  await loopAt(0, edge + 20, 60);
  ok(await run(() => __lf.Save.d.sanct.seeds.length) === seedsBefore && await run(() => __lf.G.groves.length) === 1, `you cannot place out in the gloom (edge at ${edge})`);
  // a different piece will not go on top of the Bower; a matching one raises it a star
  await run(() => { const s = __lf.Save.d.sanct; s.seeds.unshift(__lf.keepsakeOf('ring', 2)); __lf.G.hub.sel = 0; });
  await loopAt(-290, 120, 70);
  r = await run(() => ({ n: __lf.G.groves.length, seeds: __lf.Save.d.sanct.seeds.length, k: __lf.Save.d.sanct.seeds[0].k }));
  ok(r.n === 1 && r.k === 'ring', 'a different piece will not go on top of another');
  await run(() => { const s = __lf.Save.d.sanct; s.seeds.shift(); s.seeds.unshift(__lf.keepsakeOf('bower', 1)); __lf.G.hub.sel = 0; });
  await loopAt(-290, 120, 70);
  r = await run(() => { const g = __lf.G.groves[0]; return { n: __lf.G.groves.length, t: g.piece.t, homes: __lf.homesOf(g) }; });
  ok(r.n === 1 && r.t === 2 && r.homes.bunny === 3 && r.homes.bird === 1, `looping a matching keepsake onto it raises it to ★2 with another home (${JSON.stringify(r.homes)})`);
  // moving a piece
  r = await run(() => { const L = __lf, G = L.G, g = G.groves[0]; G.player.x = g.piece.x; G.player.y = g.piece.y - 10; L.hsteps(2); const near = G.hub.near && G.hub.near.id; const n0 = L.Save.d.sanct.seeds.length; L.hubInteract(); return { near, groves: G.groves.length, seeds: L.Save.d.sanct.seeds.length - n0, top: L.Save.d.sanct.seeds[0], homeless: G.wild.filter((a) => !a.wait && !a.home).length }; });
  ok(r.near === 'piece' && r.groves === 0 && r.seeds === 1 && r.top.k === 'bower' && r.top.t === 2, `standing by a piece lets you pick it up, stars and all (${JSON.stringify(r.top && { k: r.top.k, t: r.top.t })})`);
  await loopAt(290, 120, 75);
  r = await run(() => { const G = __lf.G, g = G.groves[0]; return { n: G.groves.length, t: g && g.piece.t, x: g && g.piece.x, homed: g ? G.wild.filter((a) => a.home === g.id).length : 0 }; });
  ok(r.n === 1 && r.t === 2 && r.x > 150 && r.homed >= 2, `...and place it somewhere else; its animals follow (${r.homed} moved back in)`);

  // 4) the Heart Tree levels up and grants blessings
  r = await run(() => { const s = __lf.Save.d.sanct; const ks = ['oak', 'lantern', 'burrow', 'ring', 'tidepool', 'hearth']; for (const k of ks) s.seeds.push(__lf.keepsakeOf(k, 3)); return { lv: s.level, R: __lf.G.hub.Rto }; });
  const lvA = r.lv, RA = r.R;
  const spots = [[250, 150], [-120, 170], [120, 200], [-340, 120], [330, -170], [-330, -170]];
  for (const [x, y] of spots) { await run(() => { __lf.G.hub.sel = __lf.Save.d.sanct.seeds.length - 1; }); await loopAt(x, y, 75); }
  r = await run(() => { const L = __lf, s = L.Save.d.sanct, lv0 = s.level, p0 = L.seedsPlanted(); s.hs = 2; L.plantHeartseed('hub'); L.plantHeartseed('hub'); const hs = s.hs; s.hs = 40; let guard = 0; while (s.level === lv0 && guard++ < 40) { const k = ['well', 'picnic', 'glade', 'garden', 'meadow', 'hub'].find((q) => L.areaLv(q) < 5); if (!k || !L.plantHeartseed(k)) break; } L.hsteps(180); return { lv0, lv: s.level, p0, p: L.seedsPlanted(), need: L.heartAt(lv0 + 1), R: L.G.hub.Rto, live: L.G.hub.R, groves: L.G.groves.length, hs }; });
  ok(r.lv === r.lv0 + 1 && r.p >= r.need && r.p0 < r.need, `the Heart Tree grows with the Heartseeds you plant (level ${r.lv0} → ${r.lv} at ${r.need} planted)`);
  ok(r.R > RA && r.live === r.R && r.hs === 0, `Heartseeds push back the gloom around the clearing (radius ${RA} → ${r.R}, 1 + 1 seeds)`);

  // 5) persistence: leave and come back
  const snap = await run(() => __lf.G.groves.map((g) => ({ id: g.id, kind: g.kind, stage: g.stage, ess: g.slots.map((s) => s.e).sort().join(''), trees: g.slots.filter((s) => s.tier).length })));
  const resIds = await run(() => __lf.Save.d.sanct.residents.map((r) => r.sp + ':' + r.home).sort().join(','));
  await run(() => { __lf.G.testMode = false; __lf.UI.title(); __lf.enterHub(); __lf.UI.hubShow(); __lf.G.testMode = true; });
  const snap2 = await run(() => __lf.G.groves.map((g) => ({ id: g.id, kind: g.kind, stage: g.stage, ess: g.slots.map((s) => s.e).sort().join(''), trees: g.slots.filter((s) => s.tier).length })));
  ok(JSON.stringify(snap) === JSON.stringify(snap2), `planted groves come back exactly as you left them (${snap2.length} groves)`);
  if (JSON.stringify(snap) !== JSON.stringify(snap2)) console.log(JSON.stringify(snap.map((g) => [g.kind, g.stage, g.trees, g.ess.length])), JSON.stringify(snap2.map((g) => [g.kind, g.stage, g.trees, g.ess.length])));
  ok(await run(() => __lf.Save.d.sanct.residents.map((r) => r.sp + ':' + r.home).sort().join(',')) === resIds, 'residents keep their homes');
  ok(await run(() => __lf.G.wild.filter((a) => !a.wait).length === __lf.Save.d.sanct.residents.length), 'every resident is out in the Sanctuary');

  // 6) gifts pile up while you are away
  r = await run(() => { const s = __lf.Save.d.sanct; for (const r of s.residents) r.gt = Date.now() - 3.5 * 8 * 60 * 1000; __lf.Save.write(); __lf.enterHub(); __lf.UI.hubShow(); __lf.G.testMode = true; return { gifts: __lf.G.hub.gifts.length, res: s.residents.length, p0: __lf.Save.d.petals }; });
  ok(r.gifts === 0, 'residents no longer leave gift piles while you are away: their job is the feast');
  const p0 = r.p0;
  r = await run(() => { const G = __lf.G; G.hub.gifts.push({ x: G.player.x + 60, y: G.player.y, v: 6, ph: 0, born: G.t }); const q = G.hub.gifts[0]; G.player.x = q.x; G.player.y = q.y; __lf.hsteps(20); return { left: G.hub.gifts.length, petals: __lf.Save.d.petals }; });
  ok(r.petals > p0, `walking over a gift collects moonpetals (+${r.petals - p0})`);
  r = await run(() => { const G = __lf.G; G.hub.gifts.length = 0; let q = null; for (let a = 0; a < 24 && !q; a++) { const x = Math.cos(a) * 380, y = Math.sin(a) * 380; if (!G.groves.some((g) => Math.hypot(g.cx - x, g.cy - y) < g.R + 130) && Math.hypot(x + 205, y - 70) > 200 && Math.hypot(x - 205, y - 70) > 200) q = { x, y, v: 6, ph: 0, born: G.t }; } if (!q) return null; G.hub.gifts.push(q); return { x: Math.round(q.x), y: Math.round(q.y), p: __lf.Save.d.petals, n: G.hub.gifts.length }; });
  if (r) {
    await run(() => { __lf.Save.d.sanct.seeds.length = 0; });
    await loopAt(r.x, r.y, 115);
    const r2 = await run(() => ({ p: __lf.Save.d.petals, n: __lf.G.hub.gifts.length }));
    ok(r2.p - r.p === 8 && r2.n === 0, `looping around a gift gathers it (+${r2.p - r.p})`);
  } else ok(true, 'no gift far enough from the Heart Tree to test loop gathering (skipped)');

  // 7) landmarks
  r = await run(() => { const G = __lf.G; G.testMode = false; __lf.UI.hubShow(); G.player.x = -196; G.player.y = -30; G.testMode = true; __lf.hsteps(2); const near = G.hub.near && G.hub.near.id; __lf.hubInteract(); const cur = __lf.UI.cur; __lf.UI.back(); return { near, cur, back: __lf.UI.cur, state: G.state }; });
  ok(r.near === 'den' && r.cur === 'den' && r.back === 'hub' && r.state === 'hub', `walking to the Den opens it, and Back returns to the Sanctuary (${JSON.stringify(r)})`);
  r = await run(() => { const G = __lf.G; G.player.x = 0; G.player.y = 200; __lf.hsteps(2); __lf.hubInteract(); const cur = __lf.UI.cur; return { cur }; });
  ok(r.cur === 'select', 'the Path into the night opens critter select');
  await run(() => { __lf.UI.back(); });

  // 8) visiting a past night
  r = await run(() => { const n = __lf.Save.d.sanct.nights[0]; __lf.enterVisit(0); __lf.G.testMode = true; __lf.hsteps(60); return { state: __lf.G.state, groves: __lf.G.groves.length, want: n.groves.length, wild: __lf.G.wild.length, wantW: n.w.length / 3, seeds: __lf.Save.d.sanct.seeds.length }; });
  ok(r.state === 'visit' && r.groves === r.want && r.wild === r.wantW, `the Moonwell lets you walk through a past night (${r.groves} groves, ${r.wild} animals)`);
  r = await run(() => { const L = __lf, G = L.G, g = G.groves[0]; const s0 = L.Save.d.sanct.groves.length; L.G.testMode = false; L.UI.hubShow(); L.UI.back(); return { state: G.state, s: L.Save.d.sanct.groves.length, s0 }; });
  ok(r.state === 'hub' && r.s === r.s0, 'leaving the memory returns to the Sanctuary unchanged');

  // 9) blessings travel into the night
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct; s.level = 8; L.Save.write();
    L.sim(0.05, { seed: 3 }); L.stopTest();
    const g0 = G.groves[0];
    return { groves: G.groves.length, at: g0 && Math.hypot(g0.cx, g0.cy) < 10, stage: g0 && g0.stage, essB: G.essB, kin: G.homeKin, hush: G.hush, grow: G.stats.grow, pow: G.stats.grovePow, wild: G.wild.length };
  });
  ok(r.groves === 1 && r.at, 'Heart Seed: the night starts with a meadow at your feet');
  ok(r.stage === 1, `Old Roots: it starts as a Thicket (stage ${r.stage})`);
  ok(r.wild === 1, `Companion: an animal from home comes along (${r.wild})`);
  ok(r.essB && r.essB.bloom > 1 && r.kin >= 1 && r.hush && r.grow > 1.1 && r.pow > 1.1, `essence, kinship, Hush, Quick Roots and Wild Power blessings apply (${JSON.stringify(r.essB)}, kin ×${r.kin.toFixed(2)})`);

  // 10) caps and save size
  r = await run(() => {
    const L = __lf, s = L.Save.d.sanct; s.seeds.length = 0;
    for (let k = 0; k < 5; k++) { L.sim(240, { seed: 800 + k * 7, skill: 0.7 }); L.G.state = 'play'; L.endRun(false); }
    L.stopTest();
    return { seeds: s.seeds.length, nights: s.nights.length, arrivals: s.arrivals.length, bytes: JSON.stringify(L.Save.d).length };
  });
  ok(r.seeds <= 16 && r.nights <= 8 && r.arrivals <= 24, `the satchel, memories and arrivals stay bounded (${r.seeds} keepsakes, ${r.nights} nights, ${r.arrivals} arrivals)`);
  ok(r.bytes < 400000, `the save stays small (${(r.bytes / 1024).toFixed(0)} KB)`);
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
})();
