// Overgrowth: maxed weapons and charms keep growing
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: 1 }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const r2 = (x) => Math.round(x * 100) / 100;

  // 1) a weapon's stats past max
  let r = await run(() => {
    const W = __lf.WEAPONS, b = (lv) => W.bolt.st(lv), a = (lv) => W.aura.st(lv), p = (lv) => W.parliament.st(lv);
    return { D: __lf.OVER_DMG, C: __lf.OVER_CD, d5: b(5).dmg, d6: b(6).dmg, d15: b(15).dmg, cd5: b(5).cd, cd6: b(6).cd, cd60: b(60).cd, n5: b(5).n, n9: b(9).n, n10: b(10).n,
      r5: a(5).rad, r6: a(6).rad, r40: a(40).rad, pd1: p(1).dmg, pd4: p(4).dmg, pn6: p(6).n, low: JSON.stringify(b(3)) === JSON.stringify(W.bolt.st(3)) };
  });
  ok(Math.abs(r.d6 / r.d5 - r.D) < 1e-9 && Math.abs(r.d15 / r.d5 - Math.pow(r.D, 10)) < 1e-6, `each Overgrowth level multiplies damage by ${r.D} (Ember Bolt ${r.d5} → ${r2(r.d6)} → ${r2(r.d15)} at +10)`);
  ok(Math.abs(r.cd6 / r.cd5 - r.C) < 1e-9 && Math.abs(r.cd60 / r.cd5 - 0.5) < 1e-9, `cooldowns shrink ${Math.round((1 - r.C) * 100)}% a level, never below half (${r.cd5} → ${r2(r.cd6)}; floor ${r2(r.cd60)})`);
  ok(r.n9 === r.n5 && r.n10 === r.n5 + 1, `+1 projectile every 5 levels (${r.n5} → ${r.n10} at +5)`);
  ok(Math.abs(r.r6 / r.r5 - 1.03) < 1e-9 && Math.abs(r.r40 / r.r5 - 1.4) < 1e-9, `size grows 3% a level, capped at +40% (Glow ${r.r5} → ${r2(r.r40)})`);
  ok(Math.abs(r.pd4 / r.pd1 - Math.pow(r.D, 3)) < 1e-9 && r.pn6 === 4, `evolved weapons grow too (Parliament +3: damage ×${r2(Math.pow(r.D, 3))}; +5: a fourth owl)`);
  ok(r.low, 'levels up to max are unchanged');

  // 2) everything at max: Overgrowth cards, plus a berry feast or a pouch
  r = await run(() => {
    const L = __lf; L.sim(1, { seed: 5, endless: true }); const G = L.G; G.noTotems = true; L.stopTest(); G.testMode = true;
    G.inv.w = ['bolt', 'orbit', 'aura', 'zap', 'leaf'].map((id) => ({ id, lv: 5, cd: 0.2 }));
    G.inv.p = ['fang', 'kindling', 'wide', 'fur', 'clover'].map((id) => ({ id, lv: L.PASSIVES[id].max }));
    L.computeStats(); G.player.hp = G.stats.maxHp;
    let n = 0, over = 0, coins = 0, heal = 0, bad = 0;
    for (let i = 0; i < 200; i++) { const cs = L.rollChoices(); n += cs.length; for (const c of cs) { if (c.over) over++; else if (c.k === 'coins') coins++; else if (c.k === 'heal') heal++; else if (c.k !== 'u') bad++; } }
    G.player.hp = G.stats.maxHp * 0.5; let heal2 = 0; for (let i = 0; i < 50; i++) if (L.rollChoices().some((c) => c.k === 'heal')) heal2++;
    return { n, over, coins, heal, bad, heal2 };
  });
  ok(r.bad === 0 && r.over >= 200 * 3 - 10, `with everything at max, every level-up offers Overgrowth cards (${r.over} over 200 level-ups)`);
  ok(r.coins >= 195 && r.heal === 0 && r.heal2 >= 48, 'a moonpetal pouch stays on offer as an extra choice, or a berry feast when you are hurt');

  // 3) a partly maxed build: Overgrowth shows up beside normal upgrades, less often
  r = await run(() => {
    const L = __lf, G = L.G;
    G.inv.w = [{ id: 'bolt', lv: 5, cd: 0.2 }, { id: 'orbit', lv: 2, cd: 0.2 }]; G.inv.p = [{ id: 'fang', lv: 2 }]; L.computeStats();
    let over = 0, cards = 0; for (let i = 0; i < 300; i++) for (const c of L.rollChoices()) { cards++; if (c.over) over++; }
    return { over, cards };
  });
  ok(r.over >= 2 && r.over < r.cards * 0.05, `with a maxed Ember Bolt and room to grow, Overgrowth is one choice among many (${r.over} of ${r.cards} cards)`);

  // 4) picking them: rarity steps past max
  r = await run(() => {
    const L = __lf, G = L.G;
    G.inv.w = [{ id: 'bolt', lv: 5, cd: 0.2 }]; G.inv.p = [{ id: 'fang', lv: 5 }]; L.computeStats(); G.run.over = 0;
    const mk = (k, id, r) => { const it = (k === 'w' ? G.inv.w : G.inv.p).find((x) => x.id === id); const c = { k, id, lv: it.lv + 1, over: true }; L.applyRarity([c], r); return c; };
    // a card's rarity can roll higher than asked (luck), so each card is checked against the rarity it got
    let good = 0, rs = new Set();
    for (let i = 0; i < 40; i++) { const c = mk('w', 'bolt', i % 4); const lv0 = G.inv.w[0].lv; L.applyChoice(c); if (G.inv.w[0].lv - lv0 === L.OVER_STEP[c.r]) good++; rs.add(c.r); }
    const leg = mk('w', 'bolt', 3), lv1 = G.inv.w[0].lv; L.applyChoice(leg);
    const might0 = G.stats.might; L.applyChoice(mk('p', 'fang', 0)); L.applyChoice(mk('p', 'fang', 0));
    return { good, rs: rs.size, leg: G.inv.w[0].lv - lv1, fang: G.inv.p[0].lv, mr: G.stats.might / might0, over: G.run.over };
  });
  ok(r.good === 40 && r.rs === 4 && r.leg === 5, 'Common / Rare / Epic / Legendary cards give +1 / +2 / +3 / +5 Overgrowth');
  ok(r.fang >= 7 && Math.abs(r.mr - Math.pow(1.04, r.fang - 5)) < 1e-6, `charms grow their own way: Sharp Fang +4% damage a level (×${r2(r.mr)} at Overgrowth ${r.fang - 5})`);

  // 5) charm Overgrowth stats, with caps
  r = await run(() => {
    const L = __lf, G = L.G, st = (p) => { G.inv.p = p; L.computeStats(); return { ...G.stats }; };
    const base = st([{ id: 'kindling', lv: 5 }, { id: 'wide', lv: 5 }, { id: 'fur', lv: 5 }]);
    const o4 = st([{ id: 'kindling', lv: 9 }, { id: 'wide', lv: 9 }, { id: 'fur', lv: 9 }]);
    const o40 = st([{ id: 'kindling', lv: 45 }, { id: 'wide', lv: 45 }, { id: 'fur', lv: 45 }]);
    const sane = Object.keys(L.OVER_P).every((id) => { const d = L.PASSIVES[id]; const s = st([{ id, lv: d.max + 30 }]); return Object.values(s).every((v) => typeof v !== 'number' || Number.isFinite(v)) && s.cdMul > 0 && s.maxHp > 0; });
    G.inv.p = []; L.computeStats();
    return { cd: o4.cdMul / base.cdMul, area: o4.area / base.area, hp: o4.maxHp / base.maxHp, armor: o4.armor - base.armor, cdFloor: o40.cdMul, areaCap: o40.area / base.area, hpCap: o40.maxHp, sane, n: Object.keys(L.OVER_P).length, np: Object.keys(L.PASSIVES).length };
  });
  ok(Math.abs(r.cd - Math.pow(0.98, 4)) < 1e-9 && Math.abs(r.area - Math.pow(1.03, 4)) < 1e-6 && Math.abs(r.hp - Math.pow(1.04, 4)) < 0.01 && r.armor === 2, 'Kindling −2% cooldown, Wide Leaf +3% area, Thick Fur +4% health (+1 armor every 2) per level');
  ok(r.cdFloor === 0.35 && Math.abs(r.areaCap - 1.6) < 1e-6 && r.hpCap < 2000, `caps hold at +40: cooldown ×${r.cdFloor} at least, area +60% at most, health ×3 at most (${r.hpCap})`);
  ok(r.sane && r.n === r.np, `every charm (${r.n}) has its own Overgrowth, and none breaks at +30`);

  // 6) Overgrowth is real damage in a fight
  r = await run(() => {
    const L = __lf, out = [];
    for (const lv of [5, 15]) {
      L.sim(120, { seed: 8, endless: true }); const G = L.G; G.inv.w = [{ id: 'bolt', lv, cd: 0.2 }]; G.inv.p = []; L.computeStats(); G.player.inv = 1e9; G.run.dmgBy = {};
      L.sim(20, { start: false, endless: true }); out.push(Math.round(G.run.dmgBy.bolt || 0)); L.stopTest();
    }
    return out;
  });
  ok(r[1] > r[0] * 2, `Ember Bolt at Overgrowth 10 deals ${r[1].toLocaleString()} in 20 s, against ${r[0].toLocaleString()} at max`);

  // 7) evolution keeps it; chests grow things once everything is maxed; the bot takes it
  r = await run(() => {
    const L = __lf; L.sim(1, { seed: 9, endless: true }); const G = L.G; L.stopTest(); G.testMode = true; G.noTotems = true;
    G.inv.w = [{ id: 'bolt', lv: 8, cd: 0.2 }]; G.inv.p = [{ id: 'hide', lv: 5 }]; L.computeStats();
    const pair = L.WEAPONS.bolt.pair; G.inv.p.push({ id: pair, lv: 1 }); L.evolveWeapon(G.inv.w[0]); const evo = G.inv.w[0].id + ':' + G.inv.w[0].lv;
    G.inv.p = G.inv.p.map((p) => ({ id: p.id, lv: L.PASSIVES[p.id].max })); L.computeStats();
    const before = G.inv.w.concat(G.inv.p).reduce((s, q) => s + q.lv, 0); let overItems = 0, petals = 0;
    for (let i = 0; i < 20; i++) { const c = L.rollChest(false); for (const it of c.items) { if (it.over) overItems++; if (it.k === 'petals') petals++; } }
    const after = G.inv.w.concat(G.inv.p).reduce((s, q) => s + q.lv, 0);
    const pick = L.botChoose([{ k: 'coins' }, { k: 'w', id: G.inv.w[0].id, lv: G.inv.w[0].lv + 1, over: true, r: 0 }]);
    return { evo, overItems, petals, grew: after - before, botOver: !!pick.over };
  });
  ok(r.evo === 'phoenix:4', `Overgrowth carries into the evolved form (Ember Bolt +3 → ${r.evo.replace(':', ' lv ')})`);
  ok(r.overItems >= 20 && r.grew === r.overItems, `with everything maxed, chests grow your powers (${r.overItems} Overgrowth levels from 20 chests, ${r.petals} pouches)`);
  ok(r.botOver, 'the bot picks Overgrowth over moonpetals');

  // 8) XP grows with size, so levels keep coming
  r = await run(() => {
    const L = __lf, G = L.G; const xs = [];
    for (const sc of [0, 1, 2]) { G.scale = sc; const e = L.spawn('blob', 3000, 3000); xs.push(e.xp); e.dead = true; }
    G.scale = 2; const m = L.spawn('mother', 3000, 3000); const mxp = m.xp; m.dead = true; G.scale = 0;
    return { xs, mxp, k: L.SCALE_XP };
  });
  ok(Math.abs(r.xs[1] / r.xs[0] - r.k) < 1e-9 && Math.abs(r.xs[2] / r.xs[0] - r.k * r.k) < 1e-9 && r.mxp === 0, `gloom drops ×${r.k} experience at each size (${r.xs.map(r2).join(' → ')})`);

  // 9) how it looks: cards, the pause list, a chest pop-up
  r = await run(() => {
    const L = __lf; L.sim(1, { seed: 12, endless: true }); const G = L.G; L.stopTest(); G.noTotems = true;
    G.inv.w = [{ id: 'bolt', lv: 8, cd: 0.2 }, { id: 'parliament', lv: 1, cd: 0.2 }]; G.inv.p = [{ id: 'fang', lv: 5 }]; L.computeStats();
    const cs = [{ k: 'w', id: 'bolt', lv: 9, over: true }, { k: 'w', id: 'parliament', lv: 2, over: true }, { k: 'p', id: 'fang', lv: 6, over: true }, { k: 'coins' }];
    L.applyRarity(cs.slice(0, 1), 1); L.applyRarity(cs.slice(1, 3), 0);
    G.state = 'levelup'; L.UI.levelUp(cs);
    const cards = [...document.querySelectorAll('#cards .card')].map((c) => c.textContent.replace(/\s+/g, ' ').trim());
    return { cards, over: document.querySelectorAll('#cards .card.overc').length };
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'shots/over_cards.png' });
  ok(r.over === 3 && /Overgrowth 3 → 5/.test(r.cards[0]) && /Rare · \+2/.test(r.cards[0]) && /8% damage/.test(r.cards[0]), `an Overgrowth card says where it goes and what it adds ("${r.cards[0].slice(0, 90)}…")`);
  ok(/Overgrowth 0 → \d/.test(r.cards[1]) && /Overgrowth 0 → \d/.test(r.cards[2]) && /4% damage each/.test(r.cards[2]) && /moonpetal/i.test(r.cards[3]), 'evolved weapons and charms get them too, beside the pouch');
  r = await run(() => {
    const L = __lf, G = L.G; L.UI.pickCard(0);
    G.state = 'pause'; L.UI.pause();
    const pinv = document.getElementById('pauseInv') ? document.getElementById('pauseInv').textContent : '';
    G.state = 'play'; L.UI.hud();
    return { pinv, lv: G.inv.w[0].lv };
  });
  ok(r.lv === 10, 'picking the Rare card takes Ember Bolt to Overgrowth 5');
  ok(/Max \+5/.test(r.pinv) && /Evolved/.test(r.pinv), 'the pause list shows Overgrowth beside Max');

  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)), fails ? fails + ' failed' : null);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
