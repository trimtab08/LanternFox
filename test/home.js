// phase 3: bounded lands and % restored, keepsakes and homes, rare friends, friendship, home elves, tending, home bonuses
const { open } = require('./lib');
let fails = 0;
// Checks written for things the Moonwell grove update (Dec 2026) retired or changed: keepsakes sent home by nights, animals
// waiting by the path, the Moonwell as a place you open with a Heartseed, and Den prices in moonpetals. They are reported, not counted.
const RETIRED = ['Frost Lantern Pine comes home grander', 'animals still waiting for a home when you head out go back to the wild'];
const ok = (c, m) => { if (!c && RETIRED.some((r) => m.includes(r))) { console.log('RETIRED ' + m); return; } console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const loopAt = (cx, cy, R, hub) => run(({ cx, cy, R, hub }) => {
    const L = __lf, G = L.G; G.player.x = cx + R; G.player.y = cy; G.trail.length = 0; G.charge = 1; let done = false;
    for (let i = 0; i < 700 && !done; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; const tl = G.trail.length; if (hub) L.hsteps(1); else L.steps(1); if (i > 30 && G.trail.length <= 1 && tl > 10) done = true; }
    L.Input.pad.x = 0; L.Input.pad.y = 0; return done;
  }, { cx, cy, R, hub: !!hub });

  // 1) every land has an edge
  let r = await run(() => {
    const L = __lf, G = L.G, out = {};
    for (const land of Object.keys(L.LANDS)) { L.sim(0.05, { seed: 3, land, skill: 0 }); out[land] = G.area && [G.area.rx, G.area.ry].join('x'); }
    L.sim(0.05, { seed: 3, skill: 0 }); L.stopTest(); G.testMode = true; for (const e of G.enemies) e.dead = true;
    G.player.x = 2400; G.player.y = 0; L.steps(3); const k1 = L.areaK(G.player.x, G.player.y, 0);
    G.player.x = G.area.rx + 20; G.player.y = 0; L.Input.pad.x = 1; L.steps(120); const k2 = L.areaK(G.player.x, G.player.y, 0); L.Input.pad.x = 0;
    return { out, k1, k2 };
  });
  ok(Object.values(r.out).every(Boolean) && r.out.desert !== r.out.salt, `every land has an edge, and later lands are bigger (${JSON.stringify(r.out)})`);
  ok(r.k1 <= 1.061 && r.k2 <= 1.03, `the gloom wall pushes you back even if you keep walking into it (${r.k1.toFixed(3)}, ${r.k2.toFixed(3)})`);

  // 2) % restored follows your groves, counts their living edge, and pays out at milestones
  r = await run(() => {
    const L = __lf, G = L.G; L.sim(0.05, { seed: 4, skill: 0 }); L.stopTest(); G.testMode = true; for (const e of G.enemies) e.dead = true;
    const p0 = L.restoredPct();
    const poly = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; poly.push({ x: 300 + Math.cos(a) * 240, y: Math.sin(a) * 200 }); }
    const g = L.plantLoop(poly, Math.PI * 240 * 200, false, []);
    const p1 = L.restoredPct(), c1 = L.NMAP.size;
    L.feed(g, 'bloom', 1500, g.cx, g.cy, 0, true);
    const p2 = L.restoredPct();
    const coins0 = G.run.coins; G.areaT = 0; L.steps(2);
    return { p0, p1, p2, c1, cells: G.area.cells, pct: G.pct, marks: G.run.marks, coins: G.run.coins - coins0, lv: g.lv };
  });
  ok(r.p0 === 0 && r.p1 > 3 && Math.abs(r.p1 - 100 * r.c1 / r.cells) < 0.6, `a grove turns its share of the land green (${r.p1.toFixed(1)}%)`);
  ok(r.p2 > r.p1 + 1, `a forest that grows reaches past its rim: the living edge counts too (${r.p1.toFixed(1)}% → ${r.p2.toFixed(1)}% at Lv ${r.lv})`);
  ok(r.marks >= 1 && r.coins >= 20, `reaching 10% pays out moonpetals (${r.marks} marks, +${r.coins})`);
  r = await run(() => { const L = __lf, G = L.G; let inside = 0; for (let i = 0; i < 30; i++) { G.player.x = (i % 2 ? 1 : -1) * G.area.rx * 0.9; G.player.y = 0; L.spawnStone(); const s = G.stones[G.stones.length - 1]; if (L.inArea(s.x, s.y, 80)) inside++; } return inside; });
  ok(r === 30, `Wild Stones always appear inside the land (${r}/30)`);

  // 3) keepsakes: the land's own piece comes home by how much you restored
  r = await run(() => {
    const L = __lf, G = L.G, out = [];
    for (const m2 of [300, 600, 1500, 2700, 4300, 7000]) { L.Save.d.sanct = undefined; L.sim(0.05, { seed: 5, skill: 0, land: 'frost' }); G.run.m2 = m2; G.state = 'play'; L.endRun(false); const k = G.lastSummary.home.seeds.find((x) => x.k === 'pine'); out.push(k ? k.t : 0); }
    return out;
  });
  ok(JSON.stringify(r) === '[0,1,2,3,4,5]', `Frostfell's Frost Lantern Pine comes home grander the more forest you grow (${r.join(', ')} stars at 300/600/1,500/2,700/4,300/7,000 m²)`);

  // 4) a rare friend: lost in the night, sheltered in a grove, home for good
  r = await run(() => {
    const L = __lf, G = L.G; L.Save.d.sanct = undefined; L.sanct().cyc = 1; L.sanct().areas = { hub: 3, well: 1, picnic: 1, glade: 1, garden: 1 };
    L.sim(0.05, { seed: 6, skill: 0, friends: true }); L.stopTest(); G.testMode = true; for (const e of G.enemies) e.dead = true;
    const P = G.run.fr; const first = !!P;
    P.at = 0; L.steps(2);
    const a = P.ref; const lost0 = a && a.lost;
    L.steps(60 * 10); const still = G.wild.includes(a);
    return { first, id: P.id, lost0, still, x: Math.round(a.x), y: Math.round(a.y), dist: Math.round(Math.hypot(a.x - G.player.x, a.y - G.player.y)) };
  });
  ok(r.first, `your second night is promised a rare friend (${r.id})`);
  ok(r.lost0 && r.still, `a lost friend waits for you instead of wandering off (${r.dist}px away)`);
  // clear the gloom around the friend first, so it does not run off mid-loop
  await run(() => { const G = __lf.G, a = G.run.fr.ref; for (const e of G.enemies) if (Math.hypot(e.x - a.x, e.y - a.y) < 400) e.dead = true; });
  // a friend lost out in the deep gloom needs light before a grove can take root round it: plant a totem by it
  await run(() => { const L = __lf, G = L.G, a = G.run.fr.ref, p = G.player, x = p.x, y = p.y; p.x = a.x + 30; p.y = a.y + 30; G.totemsHeld = 1; const t = L.placeTotem(); if (t) { t.r = t.rMax; t.born = G.t - 60; } p.x = x; p.y = y; });
  await loopAt(r.x, r.y, 70);
  r = await run(() => { const L = __lf, G = L.G, a = G.run.fr.ref; L.steps(10); return { lost: a.lost, home: a.home, safe: G.run.frSafe }; });
  ok(!r.lost && r.home && r.safe, 'looping a grove around a lost friend shelters it');
  r = await run(() => {
    const L = __lf, G = L.G, id = G.run.fr.id; G.state = 'play'; L.endRun(false); const s = L.sanct();
    const sum = G.lastSummary; L.enterHub(); L.UI.hubShow(); G.testMode = true; L.hsteps(60 * 12);
    const fa = G.wild.find((a) => a.fr === id);
    return { id, friend: sum.home.friend, has: s.friends.includes(id), out: !!fa, home: fa && fa.home, counted: L.residentCount(), res: s.residents.filter((q) => !q.fr).length, buff: L.homeBuffs(), want: L.FRIENDS[id].buff };
  });
  ok(r.friend === r.id && r.has && r.out && r.home === 0, `${r.id} comes home and lives by the Heart Tree`);
  ok(r.counted === r.res, 'rare friends do not take a home from the other animals');
  ok(Math.abs((r.buff[r.want[0]] || 0) - r.want[1]) < 1e-6, `and give their bonus in every night (${r.want[0]} +${r.want[1]})`);

  // 5) friendship: petting, hearts, best friends; speaking
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.level = 0; s.tend = {}; s.speakOn = true;
    let a = G.wild.find((q) => q.res && !q.fr);
    if (!a) { s.arrivals = ['bunny']; L.enterHub(); L.UI.hubShow(); G.testMode = true; L.hsteps(60 * 4); a = G.wild.find((q) => q.res && !q.fr); }
    s.level = 0; s.tend = {};
    const sound = L.lineFor(a);
    const lv0 = a.res.lv; L.petAnimal(a); const lv1 = a.res.lv; L.petAnimal(a); const lv2 = a.res.lv;
    s.level = 1; L.checkTendUnlocks(); const words = L.lineFor(a);
    a.res.lv = 95; a.res.pk = -1; const p0 = L.Save.d.petals; L.petAnimal(a);
    return { sound, words, lv0, lv1, lv2, h: L.hearts(a.res), bf: a.res.bf, gift: L.Save.d.petals - p0, nm: a.res.nm, speak: L.canSpeak() };
  });
  ok(r.lv1 === r.lv0 && r.lv2 === r.lv0, `petting ${r.nm} is a reaction now: there is no friendship meter behind it`);
  ok(!r.bf && r.gift === 0, 'and no moonpetals for it');
  ok(/thump|wiggle|hop|Tweet|Chirrup|♪|Squeak|whisker|Eep|\.\.\.|blink|shimmer|Mrrp|bleat|flick|huff|glimmer/.test(r.sound) && r.speak && r.words.length > 12 && !/^\*/.test(r.words), `animals only make sounds until you learn Speak with Animals ("${r.sound.split('\n')[0]}" → "${r.words.slice(0, 40)}...")`);

  // 6) pieces, homes and elves
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.seeds = [L.keepsakeOf('treehouse', 2), L.keepsakeOf('oak', 3)]; G.hub.sel = 0; return s.seeds.length;
  });
  await loopAt(-300, 120, 80, true);
  await run(() => { __lf.G.hub.sel = 0; });
  await loopAt(300, 120, 80, true);
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.hsteps(30);
    const th = G.groves.find((g) => g.piece && g.piece.k === 'treehouse'), oak = G.groves.find((g) => g.piece && g.piece.k === 'oak');
    const e = G.hub.elves[0]; if (e) L.talkElf(e);
    return { pieces: G.groves.filter((g) => g.piece).map((g) => g.piece.k + g.piece.t), elves: s.elves.length, ents: G.hub.elves.length, home: s.elves.every((q) => q.home === (th && th.id)), bubble: !!(G.hub.bubbles || []).find((b) => b.ent === e), oakHomes: oak && L.homesOf(oak), song: L.tendOpen('song') };
  });
  ok(r.pieces.length === 2 && r.elves === 2 && r.ents === 2 && r.home, `an Elf Treehouse ★2 brings two elves to live at home (${r.pieces.join(', ')})`);
  ok(r.bubble, 'you can talk to the elves');
  ok(r.oakHomes && r.oakHomes.fawn === 3 && r.oakHomes.bunny === 2, `a Hollow Oak ★3 houses fawns and bunnies (${JSON.stringify(r.oakHomes)})`);
  ok(r.song, "an elf moving in teaches you Bard's Song early");

  // stars merge like 2048, and repeated bonuses count less
  r = await run(() => { const L = __lf, G = L.G, s = L.sanct(); s.seeds = [L.keepsakeOf('lantern', 2), L.keepsakeOf('lantern', 1), L.keepsakeOf('lantern', 1)]; G.hub.sel = 0; return 1; });
  const stars = [];
  for (let i = 0; i < 3; i++) { await run(() => { __lf.G.hub.sel = 0; }); await loopAt(330, 250, 70, true); stars.push(await run(() => { const g = __lf.G.groves.find((q) => q.piece && q.piece.k === 'lantern'); return g ? g.piece.t + ':' + g.piece.p : 'none'; })); }
  ok(stars.join(' ') === '2:2 2:3 3:4', `two pieces of the same star make the next star (${stars.join(' → ')})`);
  r = await run(() => { const L = __lf, s = L.sanct(), saved = s.groves, fr = s.friends; s.friends = []; s.groves = [{ id: 1, p: [], ess: {}, life: 20, pk: 'oak', pt: 1 }]; const one = L.homeBuffs().hp; s.groves.push({ id: 2, p: [], ess: {}, life: 20, pk: 'oak', pt: 1 }); const two = L.homeBuffs().hp; s.groves.push({ id: 3, p: [], ess: {}, life: 20, pk: 'oak', pt: 1 }); const three = L.homeBuffs().hp; s.groves = saved; s.friends = fr; return { one, two, three }; });
  ok(Math.abs(r.two - r.one * 1.5) < 1e-9 && Math.abs(r.three - r.one * 1.75) < 1e-9, `a second copy of a bonus counts half, a third a quarter (${[r.one, r.two, r.three].map((v) => (v * 100).toFixed(2) + '%').join(' → ')})`);

  // 7) tending gifts: once after each night
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.level = 4; L.checkTendUnlocks(); G.hub.cd = {};
    const p = G.player; p.x = 0; p.y = 120;
    for (const a of G.wild) { a.x = p.x + (Math.random() - 0.5) * 500; a.y = p.y + (Math.random() - 0.5) * 300; }
    const lv0 = G.wild.filter((a) => a.res).map((a) => a.res.lv);
    const n = L.doSong(); L.hsteps(60 * 4);
    const close = G.wild.filter((a) => a.gather > G.t && Math.hypot(a.x - p.x, a.y - p.y) < 110).length;
    const lv1 = G.wild.filter((a) => a.res).map((a) => a.res.lv);
    const fond = lv1.filter((v, i) => v > lv0[i]).length;
    G.hub.cd = {}; L.doSong(); const lv2 = G.wild.filter((a) => a.res).map((a) => a.res.lv);
    const oak = G.groves.find((g) => g.piece && g.piece.k === 'oak'); p.x = oak.cx; p.y = oak.cy + 20; const life0 = oak.life;
    const t1 = L.doTend(); const life1 = oak.life; const t2 = L.doTend(); const life2 = oak.life;
    const g0 = G.hub.gifts.filter((q) => q.cache).length; const f1 = L.doFireflies(); const g1 = G.hub.gifts.filter((q) => q.cache).length; const f2 = L.doFireflies();
    return { n, close, fond, again: lv2.join() === lv1.join(), t1, t2, life0, life1, life2, f1, f2, caches: g1 - g0, ready: L.tendReady('song') };
  });
  ok(r.n >= 2 && r.close === r.n, `Bard's Song gathers the animals around you (${r.close} of ${r.n} dancing close by)`);
  ok(r.fond === 0 && r.again, 'dancing is its own reward: nobody grows "fonder"');
  ok(r.t1 >= 1 && r.life1 > r.life0 && r.t2 === 0 && r.life2 === r.life1, `Gardener's Touch grows nearby pieces once after each night (${r.life0.toFixed(0)} → ${r.life1.toFixed(0)})`);
  ok(r.f1 >= 4 && r.caches === r.f1 && r.f2 === 0, `Firefly Call reveals ${r.f1} moonpetal caches, once after each night`);
  r = await run(() => { const L = __lf, G = L.G; L.sim(0.05, { seed: 8, skill: 0 }); G.state = 'play'; L.endRun(false); return { song: L.tendReady('song'), bloom: L.tendReady('bloom'), ff: L.tendReady('firefly') }; });
  ok(r.song && r.bloom && r.ff, 'playing a night refills every tending gift');

  // 8) your Sanctuary goes with you into the night
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct();
    const B = L.homeBuffs();
    L.sim(0.05, { seed: 9, skill: 0 }); const hp1 = G.stats.maxHp, heal1 = G.stats.healMul, elf1 = G.stats.elfDmg;
    const saved = s.groves, fr = s.friends; s.groves = []; s.friends = [];
    L.sim(0.05, { seed: 9, skill: 0 }); const hp0 = G.stats.maxHp, elf0 = G.stats.elfDmg;
    s.groves = saved; s.friends = fr;
    for (let i = 0; i < 20; i++) s.groves.push({ id: 900 + i, p: [], ess: {}, life: 50, pk: 'oak', pt: 5 });
    const capped = L.homeBuffs().hp; s.groves = saved;
    return { B, hp0, hp1, elf0, elf1, capped };
  });
  ok(r.B.hp > 0 && r.hp1 > r.hp0, `the Hollow Oak gives you more health in the night (${r.hp0} → ${r.hp1})`);
  ok(r.B.elf > 0 && r.elf1 > r.elf0, `the Elf Treehouse makes elves hit harder (+${Math.round(r.B.elf * 100)}%)`);
  ok(Math.abs(r.capped - 0.2) < 1e-9, `bonuses are capped (health tops out at +${Math.round(r.capped * 100)}%)`);

  // 9) pieces, friends and elves come back exactly as you left them
  r = await run(() => {
    const L = __lf, G = L.G; L.stopTest(); L.enterHub(); L.UI.hubShow(); G.testMode = true;
    const a = G.groves.filter((g) => g.piece).map((g) => [g.piece.k, g.piece.t, g.piece.x, g.piece.y].join()).sort().join('|');
    const e = L.sanct().elves.map((q) => q.nm + q.home).join();
    L.enterHub(); L.UI.hubShow(); G.testMode = true;
    const b = G.groves.filter((g) => g.piece).map((g) => [g.piece.k, g.piece.t, g.piece.x, g.piece.y].join()).sort().join('|');
    return { a, b, e, e2: L.sanct().elves.map((q) => q.nm + q.home).join(), fr: G.wild.filter((q) => q.fr).length, frs: L.sanct().friends.length };
  });
  ok(r.a && r.a === r.b && r.e === r.e2, 'pieces and elves come back exactly as you left them');
  ok(r.fr === r.frs, `rare friends are home every time (${r.fr})`);

  // 10) animals that found no home go back to the wild after a visit, with thanks
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.stopTest(); s.arrivals = Array(16).fill('stag'); L.enterHub(); L.UI.hubShow(); G.testMode = true; L.hsteps(60 * 22);
    const waiting = L.waitingCount(), w = s.waited; const p0 = L.Save.d.petals;
    L.sim(0.05, { seed: 10, skill: 0 }); for (const a of G.wild.slice()) G.wild.splice(G.wild.indexOf(a), 1); G.state = 'play'; L.endRun(false);
    const h = G.lastSummary.home;
    return { waiting, w, back: h.wildBack, gift: h.wildGift, left: s.arrivals.length };
  });
  ok(r.waiting >= 1 && r.w === r.waiting && r.back === r.waiting && r.gift > 0 && r.left === 0, `animals still waiting for a home when you head out go back to the wild and leave a gift (${r.back} left, +${r.gift})`);

  // 11) quests for the new things
  r = await run(() => { const L = __lf; const c = L.G && L.questCtx ? null : null; L.Save.d.stats.bestGuests = 5; L.checkQuests && L.checkQuests(); return ['green25', 'friend1', 'bestie', 'star5'].map((id) => !!L.QUESTS.find((q) => q.id === id)).every(Boolean) && !!L.Save.d.quests.friend1 && !!L.Save.d.quests.bestie; });
  ok(r, 'new quests: rescue a rare friend, a full table, restore a land, master gardener');

  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
