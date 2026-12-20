// totems and pockets of light, deep gloom, withering groves, forest in square meters,
// plus the tidier Sanctuary screen, calmer numbers and callouts, and gloom you can see in a full forest
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const setup = `const L = __lf, G = L.G; L.sim(1, { seed: 5, endless: true }); G.bot = false; G.enemies.length = 0; G.groves.slice().forEach((g) => L.removeGrove ? L.removeGrove(g) : 0);
    const circle = (x, y, r) => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85 }); } return o; };`;

  // 1) a night starts in a small clearing, with one totem to place
  let r = await run(`(() => { ${setup}
    const P = L.pockets();
    return { n: P.length, start: P[0].start && P[0].r === L.START_R, held: G.totemsHeld, on: L.totemsOn(), inside: !!L.pocketAt(0, 0, 0), outside: !!L.pocketAt(L.START_R + 60, 0, 0), btn: !document.getElementById('totemBtn').hidden || true };
  })()`);
  ok(r.on && r.n === 1 && r.start && r.held === 1, `a night starts in a clearing of light (r ${r.start ? 'ok' : '?'}) with one totem in hand`);
  ok(r.inside && !r.outside, 'the clearing is light; past it lies deep gloom');

  // 2) groves only take root in the light
  r = await run(`(() => { ${setup}
    const g0 = G.groves.length;
    L.bloom(circle(L.START_R + 260, 0, 90), Math.PI * 90 * 90 * 0.85);
    const dark = G.groves.length - g0, darkN = G.run.darkLoops || 0;
    L.bloom(circle(60, 30, 90), Math.PI * 90 * 90 * 0.85);
    return { dark, darkN, lit: G.groves.length - g0 };
  })()`);
  ok(r.dark === 0 && r.darkN === 1, 'a loop in the deep gloom plants nothing (it still hits the gloom inside)');
  ok(r.lit === 1, 'a loop in the light plants a grove');

  // 3) placing a totem: its pocket opens and widens; not too close to another
  r = await run(`(() => { ${setup}
    G.player.x = L.START_R + 120; G.player.y = 0;
    const t = L.placeTotem(), held = G.totemsHeld, r0 = Math.round(t.r);
    G.totemsHeld = 1; G.player.x += 60; const again = L.placeTotem();
    G.player.x = L.START_R + 120; G.player.y = 0;
    L.sim(10, { start: false, endless: true }); const r10 = Math.round(t.r);
    L.sim(32, { start: false, endless: true }); const r42 = Math.round(t.r);
    const lit = !!L.pocketAt(t.x + 200, t.y, 0);
    return { ok: !!t, held, r0, again: !!again, r10, r42, full: L.TOTEM_R, lit };
  })()`);
  ok(r.ok && r.held === 0 && !r.again, 'press T to plant a totem where you stand; not right next to another one');
  ok(r.r0 <= 45 && r.r10 > r.r0 && r.r42 === r.full && r.lit, `its pocket of light widens over about 40 seconds (${r.r0} → ${r.r10} → ${r.r42} px)`);

  // 4) totems from growing groves: one at Wildwood, one more at each stage after, never twice
  r = await run(`(() => { ${setup}
    G.totemsHeld = 0;
    const g = L.plantLoop(circle(40, 20, 100), 30000, false, []);
    L.feed(g, 'root', L.STAGE_AT[3] - g.life + 1, g.cx, g.cy, 0, true); const at3 = G.totemsHeld;
    L.feed(g, 'root', L.STAGE_AT[4] - g.life + 1, g.cx, g.cy, 0, true); const at4 = G.totemsHeld;
    L.stageDown(g); L.stageDown(g); L.feed(g, 'root', L.STAGE_AT[4] - g.life + 1, g.cx, g.cy, 0, true); const regrown = G.totemsHeld;
    L.feed(g, 'root', L.STAGE_AT[6] - g.life + 1, g.cx, g.cy, 0, true); const jump = G.totemsHeld;
    return { at3, at4, regrown, jump };
  })()`);
  ok(r.at3 === 1 && r.at4 === 2, 'a grove earns a totem when it first becomes a Wildwood, and another at the next stage');
  ok(r.regrown === 2 && r.jump === 4, `regrowing after withering earns nothing twice; jumping two stages earns two (${r.regrown}, ${r.jump})`);

  // 5) the gloom gnaws at totems; a loop mends them; a fallen totem's light closes
  r = await run(`(() => { ${setup}
    G.player.x = -900; G.player.y = 0; G.player.hp = G.player.maxHp = 1e6;
    G.totemsHeld = 1; G.player.x = 0; G.player.y = -L.START_R - 140; const t = L.placeTotem(); t.born = G.t - 60; t.r = t.rMax; G.player.x = -700; G.player.y = 300;
    const max = t.max;
    for (let i = 0; i < 4; i++) { const e = L.spawnEnemy('blob', t.x + 8, t.y - 10, {}); e.spd = 0; e.hp = e.max = 1e5; e.dmg = 40; e.tg = t; e.raid = 1; }
    L.sim(3, { start: false, endless: true });
    const bitten = t.hp < max;
    const hp0 = t.hp; L.bloom(circle(t.x, t.y, 70), Math.PI * 70 * 70 * 0.85); const mended = t.hp > hp0;
    for (let i = 0; i < 4; i++) { const e = L.spawnEnemy('blob', t.x + 8, t.y - 10, {}); e.spd = 0; e.hp = e.max = 1e5; e.dmg = 2000; e.tg = t; e.raid = 1; }
    L.sim(1.5, { start: false, endless: true });
    const fell = t.dead, r1 = t.r;
    L.sim(20, { start: false, endless: true });
    return { bitten, mended, fell, r1: Math.round(r1), shrinking: r1 > 0 && r1 < L.TOTEM_R, gone: !G.totems.includes(t), lost: G.run.totemsLost, hp: Math.round(t.hp) };
  })()`);
  ok(r.bitten, 'gloom touching a totem wears it down');
  ok(r.mended, 'a loop around a totem mends it');
  ok(r.fell && r.shrinking && r.gone && r.lost === 1, `a totem that falls leaves; its light closes over the next seconds (${JSON.stringify(r)})`);

  // 6) gloom goes after totems you left behind, and raids come for them
  r = await run(`(() => { ${setup}
    G.totemsHeld = 1; G.player.x = L.START_R + 140; G.player.y = 0; const t = L.placeTotem();
    G.player.x = -600; G.player.y = 200;
    let chose = 0;
    for (let i = 0; i < 200; i++) { const e = L.spawnEnemy('blob', t.x + 150, t.y, {}); e.tgT = 0; if (L.totemTarget(e, 750) === t) chose++; e.dead = true; }
    G.player.x = t.x + 40; G.player.y = t.y;
    let near = 0;
    for (let i = 0; i < 200; i++) { const e = L.spawnEnemy('blob', t.x + 150, t.y, {}); e.tgT = 0; if (L.totemTarget(e, 750) === t) near++; e.dead = true; }
    G.enemies.length = 0; G.player.x = -600; G.player.y = 200;
    G.raidT = 0; L.sim(0.2, { start: false, endless: true });
    const raiders = G.enemies.filter((e) => e.raid && e.tg === t).length;
    return { chose, near, raiders };
  })()`);
  ok(r.chose > 20 && r.chose < 80, `some gloom near a totem you left goes for it (${r.chose} of 200)`);
  ok(r.near === 0, 'a totem you stand beside is guarded by you being there');
  ok(r.raiders >= 3, `raids come for totems you walked away from (${r.raiders})`);

  // 7) out of the light, groves wither a stage at a time, and a new totem saves them
  r = await run(`(() => { ${setup}
    const x = L.START_R + 300;
    G.totemsHeld = 1; G.player.x = x; G.player.y = 0; const t = L.placeTotem(); t.r = t.rMax; t.born = -999;
    const g = L.plantLoop(circle(x + 20, 0, 90), 25000, false, []); L.feed(g, 'root', L.STAGE_AT[4] - g.life + 5, g.cx, g.cy, 0, true);
    G.player.x = 0; G.player.y = 0;
    const s0 = g.stage;
    t.hp = 0; L.sim(0.1, { start: false, endless: true });
    L.sim(16 + L.WITHER_STAGE_T * 2 + 2, { start: false, endless: true });
    const s1 = g.stage, alive1 = G.groves.includes(g);
    G.totemsHeld = 1; G.player.x = x + 30; G.player.y = 40; L.placeTotem();
    L.sim(L.WITHER_STAGE_T * 2, { start: false, endless: true });
    const s2 = g.stage;
    return { s0, s1, alive1, s2 };
  })()`);
  ok(r.s0 === 4 && r.alive1 && r.s1 <= 2, `with its totem fallen, an Elderwood withers stage by stage (${r.s0} → ${r.s1})`);
  ok(r.s2 >= r.s1, `a new totem over it stops the withering (stays at stage ${r.s2})`);
  r = await run(`(() => { ${setup}
    const g = L.plantLoop(circle(L.START_R + 400, 0, 80), 20000, false, []); L.feed(g, 'bloom', L.STAGE_AT[1] + 1 - g.life, g.cx, g.cy, 0, true);
    L.sim(L.WITHER_STAGE_T * 2 + 1, { start: false, endless: true });
    return { gone: !G.groves.includes(g), withered: G.run.withered || 0 };
  })()`);
  ok(r.gone && r.withered === 1, 'left in the gloom long enough, a grove withers away');

  // 8) deep gloom: your trail fades fast and the gloom bites harder
  r = await run(`(() => { ${setup}
    G.player.x = 0; G.player.y = 0; L.sim(0.1, { start: false, endless: true }); const lit = L.trailLife(), deep0 = G.deep;
    G.player.hp = 1000; G.player.inv = 0; const h0 = G.player.hp; L.hurtPlayer(40); const hitLit = h0 - G.player.hp;
    G.player.x = L.START_R + 300; L.sim(0.1, { start: false, endless: true }); const dark = L.trailLife(), deep1 = G.deep;
    G.player.inv = 0; const h1 = G.player.hp; L.hurtPlayer(40); const hitDark = h1 - G.player.hp;
    return { ratio: Math.round(dark / lit * 100) / 100, deep0, deep1, hitLit, hitDark };
  })()`);
  ok(!r.deep0 && r.deep1 && r.ratio === 0.6, `in the deep gloom your trail lasts 60% as long (${r.ratio})`);
  ok(r.hitDark > r.hitLit, `and the gloom hits harder there (${r.hitLit} → ${r.hitDark})`);

  // 9) forest in square meters: only green ground in the light counts
  r = await run(`(() => { ${setup}
    const g = L.plantLoop(circle(30, 20, 110), 35000, false, []); L.feed(g, 'bloom', 5, g.cx, g.cy, 0, true);
    const lit = L.forestM2();
    const g2 = L.plantLoop(circle(L.START_R + 420, 0, 110), 35000, false, []); L.feed(g2, 'bloom', 5, g2.cx, g2.cy, 0, true);
    const both = L.forestM2();
    return { lit: Math.round(lit), both: Math.round(both), cell: L.M2_CELL, f1: L.fmtArea(4823), f2: L.fmtArea(23600), f0: L.fmtArea(312) };
  })()`);
  ok(r.lit > 250 && r.lit === r.both && r.cell === 5.76, `forest counts only green ground in the light (${r.lit} m², a 24 px cell is ${r.cell} m²)`);
  ok(r.f0 === '312 m²' && r.f1 === '4,820 m²' && r.f2 === '2.4 ha', `forest reads in m², then hectares (${r.f0}, ${r.f1}, ${r.f2})`);
  r = await run(`(() => { ${setup}
    const M = L.AREA_MARKS_M2, K = L.LAND_KS_M2;
    G.run.m2 = 0; G.run.marks = 0; G.areaT = 0;
    const g = L.plantLoop(circle(0, 0, 200), 120000, false, []); L.feed(g, 'bloom', 40, g.cx, g.cy, 0, true);
    L.sim(0.6, { start: false, endless: true });
    const m2 = Math.round(G.m2), marks = G.run.marks;
    return { m2, marks, want: M.filter((m) => m <= m2).length, tier: L.landTierM2(m2), tiers: [L.landTierM2(K[1] - 1), L.landTierM2(K[1]), L.landTierM2(K[5])].join(',') };
  })()`);
  ok(r.marks === r.want && r.marks >= 1, `forest milestones pay out by area (${r.m2} m²: ${r.marks} reached)`);
  ok(r.tiers === '0,1,5', `the land's keepsake comes home by forest area, ★1 to ★5 (${r.tiers})`);

  // 10) old saves: best percentages become square meters once; the summary shows forest and totems
  r = await run(`(() => {
    const L = __lf, d = L.Save.d; delete d.landM2; d.landBest = { desert: 20, salt: 10 };
    const de = L.landBestM2('desert'), sa = L.landBestM2('salt'), again = L.landBestM2('desert');
    L.sim(30, { seed: 6, endless: false }); const G = L.G; G.state = 'play'; G.testMode = false; G.player.hp = 0; G.state = 'dying'; G.dieT = 0.01; L.endRun(false); G.testMode = true;
    const sum = G.lastSummary;
    if (sum) L.UI.over(sum);
    return { de, sa, again, m2: sum && typeof sum.m2 === 'number', tot: sum && typeof sum.totems === 'number', html: (document.getElementById('overStats') || {}).innerHTML || '' };
  })()`);
  ok(r.de > 4000 && r.de < 6000 && r.sa > r.de * 0.4 && r.again === r.de, `an old best of 20% of the desert becomes about ${r.de} m²`);
  ok(r.m2 && r.tot && /Forest grown/.test(r.html) && /Totems/.test(r.html), 'the night summary lists forest grown and totems');

  // 11) the Sanctuary screen: one menu, a satchel and gifts tucked in the corners
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.stopTest();
    s.level = 4; s.seeds = [{ k: 'bower', t: 1 }, { k: 'oak', t: 2 }, { k: 'bower', t: 1 }, { k: 'oak', t: 1 }, { k: 'bower', t: 1 }];
    L.Save.write(); L.enterHub(); L.UI.hubShow();
    const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden && e.offsetParent !== null; };
    const out = { menu: vis('hMenu'), satBtn: vis('satBtn'), tray0: vis('satchel'), oldLv: !!document.querySelector('#hub .hlv:not([hidden])'), count: document.getElementById('satN').textContent };
    document.getElementById('satBtn').click(); out.tray1 = vis('satchel'); out.groups = document.querySelectorAll('#satchel .seed').length; out.x3 = /×3/.test(document.getElementById('satchel').textContent);
    document.querySelector('#satchel .seed').click(); out.held = G.hub.sel >= 0 && s.seeds[G.hub.sel].k === 'bower'; out.trayAfter = vis('satchel'); out.btnHold = document.getElementById('satBtn').classList.contains('holding');
    document.getElementById('satBtn').click(); out.putAway = G.hub.sel === -1;
    L.UI.pickGroup(1); out.key2 = G.hub.sel >= 0 && s.seeds[G.hub.sel].k === 'oak' && s.seeds[G.hub.sel].t === 2; G.hub.sel = -1;
    document.getElementById('tendBtn').click(); out.gifts = vis('tendBar') && document.querySelectorAll('#tendBar .tend').length === 3;
    L.UI.back(); out.escCloses = !vis('tendBar');
    document.getElementById('hMenu').click(); out.panel = L.UI.cur === 'hmenu'; out.tiles = document.querySelectorAll('#hmGrid .hmtile').length;
    document.querySelector('#hmGrid [data-act="quests"]').click(); out.quests = L.UI.cur === 'quests'; L.UI.back(); out.backHome = L.UI.cur === 'hub';
    document.getElementById('hMenu').click(); document.querySelector('#hmGrid [data-act="settings"]').click(); L.UI.back(); out.setBack = L.UI.cur === 'hub';
    document.getElementById('hMenu').click(); document.getElementById('hmTitle').click(); out.title = L.UI.cur === 'title';
    return out;
  });
  ok(r.menu && r.satBtn && !r.tray0 && !r.oldLv && r.count === '5', 'the Sanctuary shows one Menu button and a satchel button with a count; the old panels are gone');
  ok(r.tray1 && r.groups === 3 && r.x3, `the satchel opens a tray of keepsakes grouped by kind and stars (${r.groups} groups, ×3)`);
  ok(r.held && !r.trayAfter && r.btnHold && r.putAway && r.key2, 'picking one closes the tray and shows it held; the satchel button puts it away; keys pick groups');
  ok(r.gifts && r.escCloses, 'the Gifts button opens the three tending gifts; Esc closes the tray');
  ok(r.panel && r.tiles === 7 && r.quests && r.backHome && r.setBack && r.title, `the menu holds the Heart Tree, blessings, your Sanctuary, quests, guide, Den and settings (${r.tiles}), and leads back home`);

  // 12) calmer numbers and callouts
  r = await run(() => {
    const L = __lf; L.sim(1, { seed: 8, endless: true }); const G = L.G; L.stopTest(); G.testMode = false; G.state = 'play'; G.enemies.length = 0; G.texts.length = 0;
    const e = L.spawnEnemy('blob', G.player.x + 200, G.player.y, {}); e.hp = e.max = 1e6;
    L.Save.d.set.nums = 1; for (let i = 0; i < 6; i++) L.dealDamage(e, 10, 0, 0, 0); const calm = G.texts.filter((t) => t.dmg).length, sum = G.texts.find((t) => t.dmg);
    G.texts.length = 0; e.dmgT = null; L.Save.d.set.nums = 2; for (let i = 0; i < 6; i++) L.dealDamage(e, 10, 0, 0, 0); const all = G.texts.filter((t) => t.dmg).length;
    G.texts.length = 0; L.Save.d.set.nums = 0; L.dealDamage(e, 10, 0, 0, 0); const off = G.texts.length;
    L.Save.d.set.nums = 1; G.texts.length = 0; L.dealDamage(e, 10, 0, 0, 0, true); const raw = G.texts.length;
    G.msgs.length = 0; L.addMsg('One', 3); L.addMsg('Two', 3); L.addMsg('One', 3); const dedupe = G.msgs.length; L.addMsg('Three', 3); const hurried = G.msgs[0].life <= 0.3;
    L.UI.settings('title'); const lab = document.querySelector('[data-set="nums"] em').textContent;
    document.querySelector('[data-set="nums"]').click(); const lab2 = document.querySelector('[data-set="nums"] em').textContent;
    document.querySelector('[data-set="nums"]').click(); const lab3 = document.querySelector('[data-set="nums"] em').textContent;
    document.querySelector('[data-set="nums"]').click();
    L.addMsg('x', 1); const big = Math.max(...G.texts.map((t) => t.size), 0);
    const tx = G.texts.length; G.texts.length = 0; G.state = 'play';
    return { calm, merged: sum && +sum.s >= 50, all, off, raw, dedupe, hurried, lab, lab2, lab3, mode: L.numMode(), big };
  });
  ok(r.calm === 1 && r.merged && r.all === 6 && r.off === 0, `"Calm" numbers merge every hit on a gloom into one counting number (${r.calm} vs ${r.all} in "All")`);
  ok(r.raw === 0, 'calm numbers leave out the steady chip damage from groves, vines and thorns');
  ok(r.dedupe === 2 && r.hurried, 'announcements: the same words refresh instead of stacking, and a third hurries the oldest away');
  ok(r.lab === 'Calm' && r.lab2 === 'All' && r.lab3 === 'Off' && r.mode === 1, `the damage numbers setting cycles ${r.lab} → ${r.lab2} → ${r.lab3}`);

  // 13) gloom stays visible in a full forest
  r = await run(() => {
    const L = __lf; L.sim(1, { seed: 9, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0;
    const circle = (x, y, r) => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85 }); } return o; };
    const g = L.plantLoop(circle(0, 0, 200), 120000, false, []); L.feed(g, 'root', L.STAGE_AT[5], g.cx, g.cy, 0, true);
    const tall = g.slots.filter((s) => s.tier >= 2);
    const s = tall[0], sp = L.plantSpr(s.e, s.tier, s.fl);
    const e = L.spawnEnemy('blob', s.x, s.y - sp.h * 0.5, {}); L.sim(0.05, { start: false, endless: true });
    const hidden = L.canopyHides(s, sp);
    e.x = s.x + 500; L.sim(0.05, { start: false, endless: true });
    const clear = L.canopyHides(s, sp);
    return { hidden, clear, marked: e.covF !== undefined };
  });
  ok(r.hidden && !r.clear && r.marked, 'a tree with gloom behind its crown turns see-through, and the gloom it covers is outlined on top');

  // 14) the totem button and HUD in a real night
  r = await run(() => {
    const L = __lf; L.sim(1, { seed: 10, endless: true }); const G = L.G; L.stopTest(); G.testMode = false; G.state = 'play'; L.UI.hud();
    const b = document.getElementById('totemBtn'), shown = !b.hidden, n = document.getElementById('totemN').textContent;
    G.player.x = L.START_R + 100; b.click(); const placed = G.totems.length, n2 = document.getElementById('totemN').textContent;
    G.state = 'pause'; L.UI.show('pause'); const hid = b.hidden;
    G.state = 'play'; L.UI.hud();
    return { shown, n, placed, n2, hid };
  });
  ok(r.shown && r.n === '1' && r.placed === 1 && r.n2 === '0' && r.hid, 'the totem button shows in the night with your count, places one, and hides in menus');

  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)), fails ? fails + ' failed' : null);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
