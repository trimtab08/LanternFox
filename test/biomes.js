// three new realms (the Faewild, the Prism Reach, the Stonesong Deeps), realm-only abilities,
// fireflies caught in the night and flown as a swarm, and a calmer home where only the unique animals wander
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  // these checks are about realm content, so they run without totems (test/totems.js covers those)
  await page.evaluate(() => { __lf.G.noTotems = true; });
  const NEW = { fae: ['f_', 'teacuphare,pixiecat,thistlepup,bubblenewt,ribbondeer', 'Pixie Court'], xeno: ['x_', 'orbjelly,starskipper,spinecoil,puffpod,trundler', 'Glimmerlings'], stone: ['s_', 'pebblepup,lampbeetle,shardback,chimeling,cragram', 'Stonesingers'] };

  // 1) three new realms, each with its own plants, creatures, locals, keepsake and art
  let r = await run((NEW) => {
    const L = __lf, out = {};
    for (const k of Object.keys(NEW)) {
      const D = L.LANDS[k], pre = D.flora, sp = Object.values(D.fauna);
      out[k] = { open: L.landUnlocked(k), flora: pre, fauna: sp.join(','), locals: D.locals.name, twist: D.twist,
        art: L.ESS.every((e) => [1, 2, 3].every((t) => L.SPR.plants[pre + e + t])) && sp.every((q) => L.SPR.wild[q]) && L.ESS.every((e) => L.SPR.elves[pre + e]) && !!L.SPR.iconUrl['land_' + k],
        ks: L.KS_OF_LAND[k], ksHomes: Object.keys(L.homesOfPiece(L.KS_OF_LAND[k], 3, k)).sort().join(',') };
    }
    return out;
  }, NEW);
  for (const k of Object.keys(NEW)) {
    const q = r[k];
    ok(q.open && q.flora === NEW[k][0] && q.fauna === NEW[k][1] && q.locals === NEW[k][2] && q.art, `${k}: open, with its own plants, creatures (${q.fauna}) and locals (${q.locals}), all drawn`);
    ok(q.ks && q.ksHomes === NEW[k][1].split(',').sort().join(','), `${k}: its keepsake (${q.ks}) houses every one of its creatures`);
  }

  // 2) a night in each: its plants and wildlife, and its twist
  for (const land of Object.keys(NEW)) {
    r = await run((land) => {
      const L = __lf, G = L.G; L.sim(240, { seed: 11, skill: 0.85, land, endless: true });
      const pre = L.LANDS[land].flora; let plants = 0, right = 0;
      for (const g of G.groves) for (const s of g.slots) if (s.tier) { plants++; if (L.plantSpr(s.e, s.tier, L.floraPre(g)) === L.SPR.plants[pre + s.e + s.tier]) right++; }
      const own = Object.values(L.LANDS[land].fauna).concat(['stag']);
      return { plants, right, wild: [...new Set(G.wild.map((a) => a.sp))].join(','), ownOnly: G.wild.every((a) => own.includes(a.sp) || a.fr), spd: L.landSpeed('player'), espd: G.mod.spd, t: G.t };
    }, land);
    ok(r.plants > 4 && r.right === r.plants, `${land}: groves grow the realm's own plants (${r.plants})`);
    ok(r.wild && r.ownOnly, `${land}: only its own creatures move in (${r.wild})`);
    if (land === 'xeno') ok(Math.abs(r.spd - 1.15) < 1e-9, `Low Gravity: you move 15% faster (×${r.spd})`);
    if (land === 'stone') { const d = await run(() => { const L = __lf; L.stopTest(); L.sim(1, { seed: 11, land: 'desert' }); return L.G.mod.spd; }); ok(Math.abs(r.espd / d - 0.85) < 1e-6, `Heavy World: the gloom moves 15% slower (×${(r.espd / d).toFixed(2)})`); }
    await run(() => __lf.stopTest());
  }
  r = await run(() => {
    const L = __lf, G = L.G; L.sim(1, { seed: 4, land: 'fae', endless: true });
    const k0 = L.realmGrowK(); L.sim(50, { start: false, endless: true }); const k1 = L.realmGrowK(), on = G.run.revelT > G.t; L.sim(11, { start: false, endless: true }); const k2 = L.realmGrowK();
    return { k0, k1, on, k2 };
  });
  ok(r.k0 === 1 && r.on && r.k1 === 3 && r.k2 === 1, `Fae Revels: every 50 s groves grow three times as fast for 10 s (×${r.k0} → ×${r.k1} → ×${r.k2})`);
  await run(() => __lf.stopTest());

  // 3) each realm has an ability that is only offered there, and always on your first level-up there
  r = await run(() => {
    const L = __lf, G = L.G, out = {};
    for (const land of ['hollow', 'fae', 'xeno', 'stone', 'desert', 'ash']) {
      L.sim(2, { seed: 3, land, endless: true }); G.run.raShown = 0;
      const first = L.rollChoices().map((c) => c.id); let own = 0, other = 0;
      for (let i = 0; i < 200; i++) { const c = L.rollChoices(); if (c.some((q) => q.id === L.REALM_ABIL[land])) own++; if (c.some((q) => Object.values(L.REALM_ABIL).includes(q.id) && q.id !== L.REALM_ABIL[land])) other++; }
      out[land] = { first: !L.REALM_ABIL[land] || first.includes(L.REALM_ABIL[land]), own, other };
      L.stopTest();
    }
    return out;
  });
  ok(['hollow', 'fae', 'xeno', 'stone'].every((k) => r[k].first), 'the first level-up in a realm always offers its ability');
  ok(['hollow', 'fae', 'xeno', 'stone'].every((k) => r[k].own > 20 && r[k].other === 0) && r.desert.other === 0 && r.ash.other === 0, `abilities are only offered in their own realm (${['hollow', 'fae', 'xeno', 'stone'].map((k) => k + ' ' + r[k].own).join(', ')} of 200; none elsewhere)`);
  for (const [land, id] of [['hollow', 'puffcap'], ['fae', 'fairyring'], ['xeno', 'gravbloom'], ['stone', 'chord']]) {
    r = await run(({ land, id }) => {
      const L = __lf, G = L.G; for (const seed of [5, 6, 7, 8, 9]) { L.sim(200, { seed, land, endless: true }); if (G.state !== 'over' && G.state !== 'dying') break; }   // the staged night needs a living fox: a change to the weapon table changes what the bot is offered, so try the next seed if it fell
      G.inv.w.push({ id, lv: 3, cd: 0.2 }); L.computeStats(); G.player.hp = G.stats.maxHp;
      let slowed = 0, pulled = 0;
      for (let i = 0; i < 400; i++) { L.sim(0.1, { start: false, endless: true }); slowed += G.enemies.filter((e) => e.slowT > G.t && e.slow >= 0.3).length / 10; }
      return { dmg: Math.round((G.run.dmgBy || {})[id] || 0), slowed, fx: G.fx.length, icon: !!L.SPR.iconUrl[id], st: G.state, en: G.enemies.length };
    }, { land, id });
    ok(r.dmg > 80 && r.icon, `${id} works in the ${land} (${r.dmg} damage in 40 s; ${r.st}, ${r.en} gloom about)`);
    if (id === 'chord') {
      const c = await run(() => { const L = __lf, G = L.G, p = G.player, w = G.inv.w.find((q) => q.id === 'chord'), e = G.enemies.find((q) => !q.boss && !q.dead); if (!e) return null; G.state = 'play'; G.pendingLv = 0; e.x = p.x + 70; e.y = p.y; e.hp = e.max = 1e6; e.inv = 0; const h0 = e.hp, d0 = Math.hypot(e.x - p.x, e.y - p.y); G.zones.length = 0; w.cd = 0; G.inv.w = [w]; const rr = L.sim(0.05, { start: false, endless: true }); return { hit: h0 - e.hp, pushed: Math.hypot(e.x - p.x, e.y - p.y) - d0, fx: G.fx.some((f) => f.k === 'chord'), st: G.state, wcd: w.cd, lv: w.lv, type: e.type, dead: e.dead, rr: JSON.stringify(rr).slice(0, 80) }; });
      ok(c && c.hit > 10 && c.fx, `a chord rings out around you, hurting the gloom nearby (${c && Math.round(c.hit)} damage)`); if (!(c && c.hit > 10)) console.log(JSON.stringify(c));
    }
    if (id === 'fairyring' || id === 'puffcap') {
      const sl = await run((id) => { const L = __lf, G = L.G, e = G.enemies.find((q) => !q.boss && !q.dead); if (!e) return null; G.state = 'play'; G.pendingLv = 0; e.hp = e.max = 1e9; e.slowT = 0; G.zones.length = 0; G.zones.push({ k: id === 'puffcap' ? 'puff' : 'fairy', src: id, x: e.x, y: e.y, r: 600, life: 2, max: 2, tick: 0, dmg: 1, slow: id === 'puffcap' ? 0.35 : 0.92 }); L.sim(0.2, { start: false, endless: true }); return { on: e.slowT > G.t, slow: e.slow }; }, id);
      ok(sl && sl.on && sl.slow >= 0.3, `${id} slows the gloom caught in it (×${sl && (1 - sl.slow).toFixed(2)} speed)`);
    }
    await run(() => __lf.stopTest());
  }
  // 4) fireflies gather around your groves in the night; touch or loop them to catch them; they come home with you
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.jar = {}; s.bugs = {}; s.swarm = [];
    L.sim(1, { seed: 21, land: 'stone', endless: true }); G.player.inv = 1e9; L.sim(149, { start: false, endless: true });
    const R = G.run, gs = G.groves.filter((g) => g.stage >= 1), nb = R.nb.length;
    const nearGrove = R.nb.every((b) => G.groves.some((g) => Math.hypot(b.ax - g.cx, b.ay - g.cy) < g.R + 80));
    // touch one
    const b = R.nb[0]; let touched = false;
    const st = G.state; if (b) { b.life = 999; G.player.x = b.x; G.player.y = b.y + 6; L.updateNightBugs(1 / 60); touched = !R.nb.includes(b); }
    // loop one
    R.nb.push({ k: 'cinderchime', x: 900, y: 900, ax: 900, ay: 900, ph: 0, born: G.t, life: 99, vx: 0, vy: 0 });
    const poly = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; poly.push({ x: 900 + Math.cos(a) * 50, y: 900 + Math.sin(a) * 50 }); }
    const looped = L.catchNightBugs(poly);
    // what kinds show up here
    const kinds = {}; const g0 = gs[0]; for (let i = 0; i < 2000; i++) { const k = L.nightBugKind(g0); kinds[k] = (kinds[k] || 0) + 1; }
    return { st, nb, nearGrove, touched, looped, run: JSON.stringify(R.bugs), cinder: kinds.cinderchime || 0, other: (kinds.sporelight || 0) + (kinds.pixiedust || 0) + (kinds.neonmite || 0), golden: kinds.golden || 0 };
  });
  ok(r.nb > 0 && r.nearGrove, `fireflies gather around your groves in the night (${r.nb} out now)`);
  ok(r.touched && r.looped === 1, `touch one or loop around it to catch it (${r.run}, ${r.st})`);
  ok(r.cinder > 200 && r.other === 0 && r.golden > 5 && r.golden < 80, `each realm has its own firefly (${r.cinder} Cinderchimes of 2000 in the Deeps, none from other realms; ${r.golden} golden)`);
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(), want = JSON.parse(JSON.stringify(G.run.bugs)); G.state = 'play'; L.endRun(true); const h = G.lastSummary.home;
    L.UI.over(G.lastSummary); const sum = /Fireflies caught/.test(document.querySelector('#overHome').textContent);
    return { want: JSON.stringify(want), got: JSON.stringify(h.bugs), jar: JSON.stringify(s.jar), seen: Object.keys(s.bugs).length, sum };
  });
  ok(r.got === r.want && r.jar === r.want && r.seen >= 2, `they come home with you to the Firefly Glade (${r.jar})`);
  ok(r.sum, 'the night summary lists the fireflies you caught');

  // 5) the Firefly Glade: choose a swarm, which flies with you into the night, lights your groves and gives its perks
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.stopTest(); s.areas.glade = 2; s.jar = { amber: 2, cinderchime: 1, mint: 1 }; s.bugs = { amber: 2, cinderchime: 1, mint: 1 }; s.swarm = [];
    L.Save.write(); L.enterHub(); L.UI.hubShow(); G.testMode = true;
    L.UI.glade(); const slots0 = document.querySelectorAll('#glade .glslot').length;
    document.querySelector('#glade [data-act="glAdd"][data-id="cinderchime"]').click();
    document.querySelector('#glade [data-act="glAdd"][data-id="amber"]').click();
    document.querySelector('#glade [data-act="glAdd"][data-id="amber"]').click();
    const full = document.querySelector('#glade [data-act="glAdd"][data-id="mint"]').disabled, cinderOut = document.querySelector('#glade [data-act="glAdd"][data-id="cinderchime"]').disabled;
    const txt = document.querySelector('#glBody').textContent; document.querySelector('#glade [data-act="back"]').click(); const closed = L.UI.cur === 'hub' && !document.querySelector('#glade').classList.contains('on');
    L.UI.glade(); document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true })); const esc = L.UI.cur === 'hub';
    return { closed, esc, slots0, swarm: s.swarm.join(','), full, cinderOut, perks: /\+4% damage/.test(txt) && /\+16% pickup range/.test(txt) };
  });
  ok(r.slots0 === 3 && r.swarm === 'cinderchime,amber,amber' && r.full && r.cinderOut, `the Glade holds a swarm of ${r.slots0} at level 2, from the fireflies you own (${r.swarm})`);
  ok(r.perks, 'it shows what the swarm gives you');
  ok(r.closed && r.esc, 'Done (and Esc) close the Glade and keep your swarm');
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct();
    L.sim(1, { seed: 3, land: 'desert', endless: true }); const might = G.stats.might, mag = G.stats.magnet, fx = G.swarmFx.length, kinds = G.swarmFx.map((f) => f.k).join(',');
    s.swarm = []; L.stopTest(); L.sim(1, { seed: 3, land: 'desert', endless: true }); const might0 = G.stats.might, mag0 = G.stats.magnet, fx0 = G.swarmFx.length;
    s.swarm = ['cinderchime', 'amber', 'amber']; L.sim(60, { seed: 3, land: 'desert', endless: true }); const gs = G.groves.filter((g) => g.stage >= 1);
    const atGrove = G.swarmFx.some((f) => gs.some((g) => Math.hypot(f.x - g.cx, f.y - g.cy) < g.R + 60)) || !gs.length;
    L.stopTest(); return { dm: Math.round((might - might0) * 1000) / 1000, dmag: Math.round((mag - mag0) * 1000) / 1000, fx, fx0, kinds, atGrove };
  });
  ok(r.fx === 3 && r.fx0 === 0 && r.kinds === 'cinderchime,amber,amber', `your swarm flies with you into the night (${r.kinds})`);
  ok(r.dm === 0.04 && r.dmag === 0.16, `and gives its perks (+${r.dm} might, +${r.dmag} pickup)`);
  ok(r.atGrove, 'the swarm drifts out to light up your groves');

  // 6) a calmer home: only the unique animals wander; common ones stay in their homes but still count and leave gifts
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.stopTest();
    const mk = (sp, nm) => ({ sp, nm, home: 0, gt: Date.now(), lv: 0 });
    s.residents = ['bunny', 'bunny', 'bird', 'mouse', 'snail', 'fawn', 'teacuphare', 'teacuphare', 'teacuphare', 'pebblepup', 'stag'].map((sp, i) => mk(sp, 'N' + i));
    s.areas.hub = 3; s.seeds = []; s.arrivals = []; s.frArr = []; L.Save.write(); L.enterHub(); L.UI.hubShow(); G.testMode = true; L.hsteps(60);
    const vis = G.wild.filter((a) => !a.hidden).map((a) => a.sp).sort().join(','), hid = G.wild.filter((a) => a.hidden).map((a) => a.sp).sort().join(',');
    const camping = G.wild.filter((a) => !a.home).map((a) => a.sp).join(',');
    return { vis, hid, n: G.wild.length, camping, res: s.residents.length };
  });
  ok(r.n === r.res, `every resident still has a place at home (${r.n} of ${r.res})`);
  ok(/stag/.test(r.vis) && (r.vis.match(/teacuphare/g) || []).length === 1 && /pebblepup/.test(r.vis), `the White Stag and realm creatures are out and about, one of each kind (${r.vis})`);
  ok(!/bunny|bird|mouse|snail|fawn/.test(r.vis), `common animals stay snug in their homes (${r.hid})`);
  r = await run(() => {
    const L = __lf, G = L.G, h = G.hub, p = G.player;
    const a = G.wild.find((q) => q.hidden && q.home); if (!a) return { skip: true };
    p.x = a.x + 6; p.y = a.y; L.hsteps(2); const t = h.near; const targetHidden = !!(t && t.ref === a);
    // gifts still come from them
    a.res.gt = 0; const g0 = h.gifts.length; L.hsteps(2); const gift = h.gifts.length > g0;
    return { targetHidden, gift };
  });
  ok(r.skip || (!r.targetHidden && r.gift), 'hidden animals can not be bumped into, but still leave gifts');
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(), vis = L.shownResidents();
    s.reqs = []; s.reqCyc = -1; const q = L.makeRequests();
    return { ok: q.every((x) => [...vis].some((r) => r.nm === x.nm)), n: q.length };
  });
  ok(r.ok && r.n > 0, `only animals that are out and about ask for things (${r.n} requests)`);
  r = await run(() => {
    const L = __lf, s = L.sanct(); s.residents = s.residents.filter((r) => ['bunny', 'bird', 'mouse', 'snail', 'fawn'].includes(r.sp)); L.Save.write(); L.enterHub(); L.UI.hubShow(); __lf.G.testMode = true; L.hsteps(20);
    return { vis: __lf.G.wild.filter((a) => !a.hidden).length };
  });
  ok(r.vis === 2, `a young Sanctuary still has a couple of faces about (${r.vis} out)`);

  // 7) the select screen tells you each realm's twist and ability
  r = await run(() => { const L = __lf; L.Save.d.land = 'stone'; L.UI.select(); const t = document.querySelector('#landRow').textContent; L.UI.back(); return { twist: /Heavy World/.test(t), ab: /Resonant Chord/.test(t) }; });
  ok(r.twist && r.ab, 'the realm picker names the Deeps\' twist and its ability');

  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)), fails ? fails + ' failed' : null);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
