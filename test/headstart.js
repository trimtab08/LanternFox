// a head start in the next round from the forest you grew, and swapping one power for another on the level-up screen
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const run = (fn) => page.evaluate(fn);
  const circle = `const circle = (x, y, r) => { const o = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; o.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85 }); } return o; };`;
  const round = (rad, extra) => `(() => { ${circle} const L = __lf; L.sim(1, { seed: 6, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0; G.player.inv = 9999;
      G.totemsHeld = 9; if (${rad} > 250) { G.player.x = 200; L.placeTotem(); G.player.x = -200; L.placeTotem(); G.player.x = 0; G.player.y = 200; L.placeTotem(); G.player.y = -200; L.placeTotem(); G.player.y = 0; }
      const held0 = G.totemsHeld;
      const g = L.plantLoop(circle(0, 0, ${rad}), Math.PI * ${rad} * ${rad} * 0.85, false, []); L.feed(g, 'glow', 40, g.cx, g.cy, 0, true);
      G.areaT = 0; L.sim(0.6, { start: false, endless: true });
      const m2 = L.forestM2(); ${extra || ''}
      G.won = true; G.testMode = true; L.growBigger();
      const g0 = G.groves[0], inGrove = g0 ? Math.hypot(G.player.x - g0.cx, G.player.y - g0.cy) < g0.R : false, coins0 = G.run.coins, minE = Math.round(Math.min(...G.enemies.map((e) => Math.hypot(e.x, e.y))));
      G.areaT = 0; G.enemies.length = 0; L.sim(0.6, { start: false, endless: true });
      const g2 = G.groves[0], P = L.pockets()[0];
      return { m2: Math.round(m2), held0, paid: G.run.coins - coins0, marks: G.run.marks, best: Math.round(G.run.m2), groves: G.groves.length, startR: L.startR(), pocket: P.r, held: G.totemsHeld, head: G.run.head, now: Math.round(L.forestM2()),
        g2: g2 && { stage: g2.stage, R: Math.round(g2.R), cx: Math.round(g2.cx), cy: Math.round(g2.cy), slots: g2.slots.length, planted: g2.slots.filter((s) => s.e).length, glow: g2.slots.filter((s) => s.e === 'glow').length, kind: g2.kind, headFlag: !!g2.head },
        inGrove, minE, rx: G.area.rx, ry: G.area.ry, st: G.state };
    })()`;

  // 1) the head start scales with the forest you grew
  let small = await run(round(40)), mid = await run(round(160)), big = await run(round(260));
  ok(small.groves === 0 && small.head === null && small.startR === 280, `under 300 m² (${small.m2} m²) nothing comes with you: a plain start`);
  ok(mid.groves === 1 && mid.g2.headFlag && Math.abs(mid.now / mid.m2 - 0.4) < 0.06, `a ${mid.m2} m² forest starts the next round with ${mid.now} m² already green (${Math.round(mid.now / mid.m2 * 100)}%)`);
  ok(big.groves === 1 && Math.abs(big.now / big.m2 - 0.4) < 0.06 && big.now > mid.now * 1.8, `a bigger forest (${big.m2} m²) gives a bigger start (${big.now} m²)`);
  ok(mid.g2.stage === 1 && big.g2.stage === 1 && mid.g2.planted === mid.g2.slots && mid.g2.glow > mid.g2.slots * 0.6 && mid.g2.kind === 'glow', `it comes planted, as a thicket, in the kind that led your old forest (${mid.g2.glow}/${mid.g2.slots} glow)`);
  ok(mid.inGrove && big.inGrove && Math.abs(big.g2.cx) < 12 && Math.abs(big.g2.cy) < 12, 'the fox starts standing in it, at the heart of the land');
  ok(mid.held === 2 && big.held === 2 && big.held0 >= 4, `totems in hand do not carry over (held ${big.held0}, the next round starts with ${big.held})`);
  ok(small.paid === 0 && mid.paid === 0 && big.paid === 0 && mid.marks === 0 && big.marks === 1 && big.best >= 1500, `forest-size petals are for new growth: none are paid at the start of the round (the ${big.now} m² head start is already past the 600 m² mark)`);
  ok(mid.minE >= 300 && big.minE >= 300, 'the first gloom of the round starts outside the clearing');

  // 2) the size ladder, and the cap
  let r = await run(`(() => { const L = __lf, f = (m) => { const H = L.headStartFor(m); return H && { R: Math.round(H.R), light: H.light, stage: H.stage, m2: Math.round(H.m2) }; };
    return { a: f(299), b: f(300), c: f(700), d: f(2700), e: f(8000), f: f(30000), g: f(1e7) }; })()`);
  ok(r.a === null && r.b.stage === 0 && r.c.stage === 1 && r.d.stage === 2 && r.e.stage === 2, 'a meadow from 300 m², a thicket from 700 m², a grove from 2,700 m²');
  ok(r.g.stage === 2 && r.f.stage === 2, 'never a Wildwood: the totem for reaching one is still yours to earn');
  ok(r.f.R === r.g.R && r.g.R <= 420 && r.g.light <= 480 && r.e.light > 280, `it stops growing at ${r.g.R} px across the middle, with the clearing of light widened to hold it (${r.e.light} px at 8,000 m², ${r.g.light} px at most)`);

  // 3) the biggest one fits the land, lights up, and can be played on
  r = await run(`(() => { const L = __lf; L.sim(1, { seed: 6, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0; G.player.inv = 9999;
    G.won = true; G.testMode = true; G.noHead = true; L.growBigger(); G.noHead = false;
    const none = G.groves.length;
    const H = L.headStartFor(30000), g = L.plantHeadStart(H, 'root');
    G.areaT = 0; L.sim(2, { start: false, endless: true });
    let inside = true; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; if (L.areaK(Math.cos(a) * (H.R + 30), Math.sin(a) * (H.R + 30), 0) > 1) inside = false; }
    const lit = L.pocketAt(H.R, 0) && L.pocketAt(0, -H.R) && !L.pocketAt(H.light + 40, 0);
    const t0 = performance.now(); L.bench(3); const ms = (performance.now() - t0) / 3;
    return { none, inside, lit, m2: Math.round(L.forestM2()), want: Math.round(H.m2), stage: g.stage, slots: g.slots.length, startR: L.startR(), ms: Math.round(ms) };
  })()`);
  ok(r.none === 0, 'a round can be started without a head start (for tests)');
  ok(r.inside && r.lit && Math.abs(r.m2 / r.want - 1) < 0.08, `the largest head start (${r.m2} m², ${r.slots} plants) sits inside the land and inside its own light`);
  r = await run(`(() => { const L = __lf; L.sim(1, { seed: 3, endless: true }); return { startR: L.startR(), groves: L.G.groves.length }; })()`);
  ok(r.startR === 280, 'a brand new night goes back to the ordinary clearing');

  // 4) the dawn screen says what will come with you
  r = await run(`(() => { ${circle} const L = __lf; L.sim(1, { seed: 6, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0; G.player.inv = 9999;
    G.won = true; G.run.dawns = 1; G.state = 'victory'; G.testMode = false; L.UI.victory({ earned: 10 });
    const a = document.getElementById('vicGrow').textContent;
    const g = L.plantLoop(circle(0, 0, 160), 70000, false, []); L.feed(g, 'bloom', 40, 0, 0, 0, true);
    L.UI.victory({ earned: 10 }); const b = document.getElementById('vicGrow').textContent; G.testMode = true;
    return { a, b }; })()`);
  ok(/Grow 300 m² or more/.test(r.a) && /Head start: a thicket/.test(r.b), 'the dawn screen tells you about the head start, or how to earn one');

  // 5) swapping: what you can swap for, and the level it comes in at
  r = await run(`(() => { const L = __lf, W = L.WEAPONS; L.sim(1, { seed: 9, endless: true }); const G = L.G; G.bot = false; G.enemies.length = 0; G.player.inv = 9999;
    G.inv.w = [{ id: 'bolt', lv: 3, cd: 0 }, { id: 'claw', lv: W.claw.max + 2, cd: 0 }, { id: W.orbit.evo, lv: 1, cd: 0 }, { id: W.aura.evo, lv: 3, cd: 0 }];
    const pk = Object.keys(L.PASSIVES).filter((id) => !L.PASSIVES[id].elf);
    G.inv.p = [{ id: pk[0], lv: 2 }, { id: pk[1], lv: L.PASSIVES[pk[1]].max }];
    G.banished.add('bomb'); L.computeStats();
    const o = L.swapOptions('w', 0), own = new Set(['bolt', 'claw', 'orbit', 'aura', W.orbit.evo, W.aura.evo]);
    let clean = true; for (let i = 0; i < 40; i++) for (const q of L.swapOptions('w', i % 4)) if (own.has(q.id) || q.id === 'bomb' || W[q.id].evolved) clean = false;
    let pclean = true; const pown = new Set([pk[0], pk[1]]); for (let i = 0; i < 40; i++) for (const q of L.swapOptions('p', i % 2)) if (pown.has(q.id) || L.PASSIVES[q.id].elf) pclean = false;
    const lv = { low: L.swapLevel('w', G.inv.w[0], 'leaf'), over: L.swapLevel('w', G.inv.w[1], 'leaf') - W.leaf.max, evo: L.swapLevel('w', G.inv.w[2], 'leaf') - W.leaf.max, evoOver: L.swapLevel('w', G.inv.w[3], 'leaf') - W.leaf.max,
      p: L.swapLevel('p', G.inv.p[0], pk[2]), pmax: L.swapLevel('p', G.inv.p[1], pk[2]) - L.PASSIVES[pk[2]].max };
    const hp0 = G.stats.maxHp, n0 = G.inv.w.length;
    const did = L.swapPower('w', 1, 'leaf'), dup = L.swapPower('w', 0, 'leaf');
    return { n: o.length, clean, pclean, lv, did, dup, at: G.inv.w[1].id, atLv: G.inv.w[1].lv - W.leaf.max, n1: G.inv.w.length, n0, first: G.inv.w[0].id };
  })()`);
  ok(r.n === 3 && r.clean && r.pclean, 'three on offer, never one you hold, its evolved form, a banished one, or (with no elves) an elf charm');
  ok(r.lv.low === 3 && r.lv.over === 2 && r.lv.evo === 0 && r.lv.evoOver === 2 && r.lv.p === 2 && r.lv.pmax === 0, 'it comes in at the same level: level 3 stays 3, a maxed or evolved one comes in maxed, Overgrowth goes with it');
  ok(r.did && !r.dup && r.at === 'leaf' && r.atLv === 2 && r.n1 === r.n0 && r.first === 'bolt', 'the new power takes the old one\'s place; you cannot swap into one you already hold');

  // 6) the level-up screen: Swap a power, pick which goes, pick what comes, Back is not a reroll
  const P2 = await open({ width: 844, height: 390 }, { touch: true, mobile: true, dpr: 2, save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const pg = P2.page, ev = (fn) => pg.evaluate(fn);
  await ev(`(() => { const L = __lf, W = L.WEAPONS; L.sim(1, { seed: 9, endless: true }); const G = L.G; G.bot = false; G.testMode = false; G.enemies.length = 0; G.player.inv = 9999;
    G.inv.w = [{ id: 'bolt', lv: 3, cd: 0 }, { id: 'claw', lv: W.claw.max, cd: 0 }, { id: 'orbit', lv: 2, cd: 0 }];
    const pk = Object.keys(L.PASSIVES).filter((id) => !L.PASSIVES[id].elf); G.inv.p = [{ id: pk[0], lv: 2 }, { id: pk[1], lv: 1 }];
    L.computeStats(); G.pendingLv = 0; G.state = 'levelup'; L.UI.levelUp(L.rollChoices()); L.UI.cardLock = 0; })()`);
  await pg.waitForTimeout(200);
  let s = await ev(`(() => { const b = document.getElementById('swapBtn'), r = b.getBoundingClientRect(); return { vis: !b.hidden && r.width > 40 && r.height >= 36, text: b.textContent, cards: document.querySelectorAll('#cards .card').length }; })()`);
  ok(s.vis && /Swap a power/.test(s.text), 'the level-up screen has a Swap a power button, big enough for a thumb');
  await pg.screenshot({ path: '/tmp/ui/swap0.png' });
  await ev(`document.getElementById('swapBtn').click()`); await pg.waitForTimeout(350);
  s = await ev(`(() => { const cs = [...document.querySelectorAll('#cards .card.swt')], W = innerWidth, H = innerHeight;
    const fit = cs.every((c) => { const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= W + 1 && r.top >= 0 && r.bottom <= H + 1 && r.width >= 44 && r.height >= 44; });
    return { n: cs.length, fit, title: document.getElementById('lvTitle').textContent, back: document.getElementById('swapBtn').textContent, hid: ['rerollBtn', 'banishBtn', 'lvLater', 'skipBtn'].every((id) => document.getElementById(id).hidden),
      names: cs.map((c) => c.querySelector('.cname').textContent + ' ' + c.querySelector('.swlv').textContent) }; })()`);
  ok(s.n === 5 && s.fit && /which power goes/.test(s.title) && s.hid && /Back/.test(s.back), `it lists your powers with their levels, all on screen on a phone (${s.names.join(', ')})`);
  await pg.screenshot({ path: '/tmp/ui/swap1.png' });
  await ev(`document.querySelectorAll('#cards .card.swt')[1].click()`); await pg.waitForTimeout(350);
  s = await ev(`(() => { const cs = [...document.querySelectorAll('#cards .card')]; return { n: cs.length, names: cs.map((c) => c.querySelector('.cname').textContent), title: document.getElementById('lvTitle').textContent, note: cs[0] ? cs[0].querySelector('.evo').textContent : '',
    fit: cs.every((c) => { const r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }) }; })()`);
  ok(s.n === 3 && /Swap Moon Claw for/.test(s.title) && /Replaces Moon Claw · comes in at max level/.test(s.note) && s.fit, `then three to choose from, each saying what it replaces and its level (${s.names.join(', ')})`);
  await pg.screenshot({ path: '/tmp/ui/swap2.png' });
  const first = s.names.join();
  await ev(`document.getElementById('swapBtn').click()`); await pg.waitForTimeout(300);
  await ev(`document.querySelectorAll('#cards .card.swt')[1].click()`); await pg.waitForTimeout(350);
  s = await ev(`[...document.querySelectorAll('#cards .card')].map((c) => c.querySelector('.cname').textContent).join()`);
  ok(s === first, 'Back and in again shows the same three: it is not a free reroll');
  await ev(`document.getElementById('swapBtn').click()`); await pg.waitForTimeout(300);
  await ev(`document.getElementById('swapBtn').click()`); await pg.waitForTimeout(300);
  s = await ev(`(() => ({ n: document.querySelectorAll('#cards .card:not(.swt)').length, st: __lf.G.state, skip: !document.getElementById('skipBtn').hidden, title: document.getElementById('lvTitle').textContent, sw: document.getElementById('swapBtn').textContent }))()`);
  ok(s.n >= 3 && s.st === 'levelup' && s.skip && /Swap a power/.test(s.sw), 'Back again returns to the ordinary cards with nothing spent');
  await ev(`(() => { __lf.UI.cardLock = 0; document.getElementById('swapBtn').click(); })()`); await pg.waitForTimeout(300);
  await ev(`document.querySelectorAll('#cards .card.swt')[1].click()`); await pg.waitForTimeout(450);
  s = await ev(`(() => { const L = __lf, G = L.G, want = document.querySelectorAll('#cards .card')[0].querySelector('.cname').textContent; document.querySelectorAll('#cards .card')[0].click();
    return { want, st: G.state, w: G.inv.w.map((q) => L.WEAPONS[q.id].name + ' ' + q.lv), n: G.inv.w.length, swaps: G.run.swaps, max: G.inv.w[1].lv === L.WEAPONS[G.inv.w[1].id].max }; })()`);
  ok(s.st === 'play' && s.n === 3 && s.w[1].startsWith(s.want) && s.max && s.swaps === 1 && !s.w.some((x) => /Moon Claw/.test(x)), `choosing one makes the swap and uses the level-up (${s.w.join(', ')})`);
  // special picks (a chest's Unique, a forced-rarity card) do not offer it
  s = await ev(`(() => { const L = __lf, G = L.G; G.state = 'levelup'; L.UI.levelUp(L.rollChoices(), 'A gift'); const h = document.getElementById('swapBtn').hidden; L.UI.cardLock = 0; L.UI.swapOpen(); return { h, sw: !!L.UI.swap }; })()`);
  ok(s.h && !s.sw, 'special picks do not offer a swap');
  ok(P2.errors.filter((e) => !/Failed to load resource/.test(e)).length === 0 && errors.filter((e) => !/Failed to load resource/.test(e)).length === 0, 'no errors');
  await P2.browser.close(); await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
