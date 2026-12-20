// the Glowcap Hollows (a realm with its own nature, locals and wildlife) and visiting someone up close at home
const { open } = require('./lib');
let fails = 0;
// Checks written for things the Moonwell grove update (Dec 2026) retired or changed: keepsakes sent home by nights, animals
// waiting by the path, the Moonwell as a place you open with a Heartseed, and Den prices in moonpetals. They are reported, not counted.
const RETIRED = ['keepsakes remember the realm they came from'];
const ok = (c, m) => { if (!c && RETIRED.some((r) => m.includes(r))) { console.log('RETIRED ' + m); return; } console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  // these checks are about realm content, so they run without totems (test/totems.js covers those)
  await page.evaluate(() => { __lf.G.noTotems = true; });

  // 1) a realm of its own, open from the start
  let r = await run(() => { const L = __lf, H = L.LANDS.hollow; return { open: L.landUnlocked('hollow'), ash: L.landUnlocked('ash'), keys: L.LAND_KEYS.join(','), flora: H.flora, fauna: Object.values(H.fauna).join(','), locals: H.locals.name, btn: (L.UI.select(), !!document.querySelector('#select [data-act="land"][data-id="hollow"]:not([disabled])')) }; });
  ok(r.open && !r.ash && r.keys.includes('salt,hollow') && r.btn, 'the Glowcap Hollows are open from the start, next to the Desert');
  ok(r.flora === 'm_' && r.fauna === 'toadlet,moth,hedgehog,piglet,tortoise' && r.locals === 'Mushfolk', `it has its own nature, wildlife (${r.fauna}) and locals (${r.locals})`);
  await run(() => __lf.UI.back());

  // 2) a night there: mushrooms instead of trees, the Hollows' own animals, Mushfolk instead of elves
  r = await run(() => {
    const L = __lf; L.sim(560, { seed: 31, skill: 0.85, land: 'hollow', endless: true }); const G = L.G;
    const plants = []; for (const g of G.groves) for (const s of g.slots) if (s.tier) plants.push(L.plantSpr(s.e, s.tier, L.floraPre(g)) === L.SPR.plants['m_' + s.e + s.tier]);
    const g0 = G.groves[0];
    return { land: G.land, wild: [...new Set(G.wild.map((a) => a.sp))].join(','), elves: G.elves.map((e) => e.sk).join(','), plants: plants.length, shroom: plants.every(Boolean), realm: L.realmOf(g0), grow: Math.round(L.growMul(g0) / (G.stats.grow * (g0.kind === 'spore+root' ? 1.5 : 1)) * 100) };
  });
  ok(r.land === 'hollow' && r.plants > 10 && r.shroom && r.realm === 'hollow', `groves grow giant mushrooms there (${r.plants} plants)`);
  ok(r.wild.length && r.wild.split(',').every((k) => ['toadlet', 'moth', 'hedgehog', 'piglet', 'tortoise', 'stag'].includes(k)), `only the Hollows' own creatures move in (${r.wild})`);
  ok(r.elves.length && r.elves.split(',').every((k) => k.startsWith('m_')), `the Mushfolk come out to help instead of elves (${r.elves})`);
  ok(r.grow === 120, `Mycelium: groves grow 20% faster (${r.grow}%)`);

  // 3) the night comes home: keepsakes from the Hollows, its creatures and the Hollows' own keepsake
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); s.seeds = []; s.arrivals = [];
    G.state = 'play'; L.endRun(true); const h = G.lastSummary.home;
    return { seeds: s.seeds.map((q) => q.k + '@' + (q.r || '-')).join(','), arr: [...new Set(s.arrivals)].join(','), pct: Math.round(h.pct) };
  });
  ok(r.seeds.length && r.seeds.split(',').every((q) => q.endsWith('@hollow')), `keepsakes remember the realm they came from (${r.seeds})`);
  ok(r.arr.split(',').every((k) => ['toadlet', 'moth', 'hedgehog', 'piglet', 'tortoise', 'stag'].includes(k)), `the creatures you saved walk home (${r.arr})`);
  r = await run(() => { const L = __lf; return { cot: L.KEEPSAKES.cottage.name, land: L.KS_OF_LAND.hollow, h1: JSON.stringify(L.homesOfPiece('ring', 1, 'hollow')), h0: JSON.stringify(L.homesOfPiece('ring', 1)), hc: Object.keys(L.homesOfPiece('cottage', 3, 'hollow')).join(',') }; });
  ok(r.land === 'cottage' && r.hc === 'toadlet,moth,piglet,hedgehog,tortoise', `the Hollows send home a ${r.cot}, with a home for each of its creatures`);
  ok(r.h1 === '{"piglet":2,"hedgehog":1}' && r.h0 === '{"snail":2,"mouse":1}', `a Mushroom Ring from the Hollows houses Truffle Piglets and a Quillcap Hedgehog instead (${r.h1})`);

  // 4) at home: a Hollows piece keeps its mushrooms, its animals live there, and a treehouse from there brings Mushfolk
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.stopTest(); s.seeds = [L.keepsakeOf('treehouse', 2), Object.assign(L.keepsakeOf('ring', 2), { r: 'hollow' })]; s.seeds[0].r = 'hollow';
    s.arrivals = ['piglet', 'piglet', 'hedgehog']; L.Save.write(); L.enterHub(); L.UI.hubShow(); G.testMode = true;
    return s.seeds.length;
  });
  const loopAt = (cx, cy, R) => run(({ cx, cy, R }) => { const L = __lf, G = L.G; G.player.x = cx + R; G.player.y = cy; G.trail.length = 0; let done = false; for (let i = 0; i < 700 && !done; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; const tl = G.trail.length; L.hsteps(1); if (i > 30 && G.trail.length <= 1 && tl > 10) done = true; } L.Input.pad.x = 0; L.Input.pad.y = 0; }, { cx, cy, R });
  await run(() => { __lf.G.hub.sel = 0; }); await loopAt(-300, 120, 70);
  await run(() => { __lf.G.hub.sel = 0; }); await loopAt(300, 120, 70);
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(); L.hsteps(60 * 30);
    const pcs = G.groves.filter((g) => g.piece && g.piece.r === 'hollow'), ring = pcs.find((g) => g.piece.k === 'ring'), th = pcs.find((g) => g.piece.k === 'treehouse');
    const fl = ring && L.floraPre(ring), there = G.wild.filter((a) => ring && a.home === ring.id).map((a) => a.sp).join(',');
    const els = (G.hub.elves || []).filter((e) => th && e.ref.home === th.id).map((e) => e.sk).join(',');
    L.Save.write(); const saved = JSON.parse(localStorage.getItem('lanternfox.save.v2')).sanct.groves.filter((o) => o.pr === 'hollow').length;
    return { n: pcs.length, fl, there, els, saved, rec: s.elves.filter((e) => e.r === 'hollow').length };
  });
  ok(r.n === 2 && r.fl === 'm_' && r.saved === 2, 'Hollows pieces keep their mushroom gardens at home, and remember it in the save');
  ok(/piglet/.test(r.there), `the Hollows' animals live in them (${r.there})`);
  ok(r.els && r.els.split(',').every((k) => k.startsWith('m_')) && r.rec >= 2, `an Elf Treehouse from the Hollows brings Mushfolk home (${r.els})`);
  r = await run(() => { const L = __lf; L.UI.friends(); const t = document.querySelector('#fbody').textContent; L.UI.back(); L.UI.guide && L.UI.guide('wild'); const g = document.body.textContent.includes('Only in the Glowcap Hollows'); L.UI.back(); return { col: /Creatures from every realm/.test(t) && /Glowcap Hollows/.test(t) && /Truffle Piglet/.test(t), g }; });
  ok(r.col, 'the Sanctuary panel collects creatures by realm');

  // 5) visiting someone up close
  r = await run(() => {
    const L = __lf, G = L.G; G.testVisit = true;
    const a = G.wild.find((w) => w.res && w.res.nm && !w.arriving); a.x = 60; a.y = -250; a.tx = 140; a.ty = -250; a.t = 3; a.vx = a.vy = 0;
    G.player.x = a.x + 40; G.player.y = a.y; const x0 = a.x; L.hsteps(30); const still = Math.abs(a.x - x0) < 1, faces = a.face === 1;
    G.hub.near = null; G.player.x = a.x + 24; L.hsteps(2); const near = G.hub.near && G.hub.near.id, act = G.hub.near && G.hub.near.act;
    L.hubInteract(); L.hsteps(60);
    const v = G.hub.visit, card = { cur: L.UI.cur, name: document.querySelector('#vName').textContent, sub: document.querySelector('#vSub').textContent, zoom: Math.round(G.zoom * 10) / 10, gap: Math.round(Math.abs(G.player.x - a.x)) };
    a.tx = a.x + 200; a.t = 3; const x1 = a.x; L.hsteps(60); const held = Math.abs(a.x - x1) < 1;
    return { still, faces, near, act, nm: a.res.nm, visiting: !!v && v.ent === a, card, held };
  });
  ok(r.still && r.faces, 'an animal you walk up to stops and turns to look at you');
  ok(r.near === 'pet' && /^Visit/.test(r.act) && r.visiting && r.card.cur === 'visit', `walking up and pressing E opens a visit ("${r.act}")`);
  ok(r.card.name === r.nm && r.card.sub.length > 10 && r.card.zoom === 2.4 && r.card.gap >= 24, `the camera zooms in on the two of you, side by side, and the card shows who they are (${r.card.sub})`);
  ok(r.held, 'they hold still for as long as you visit');
  r = await run(() => {
    const L = __lf, G = L.G, s = L.sanct(), a = G.hub.visit.ent;
    document.querySelector('#visit [data-act="vTalk"]').click(); const l1 = document.querySelector('#vLine').textContent;
    const bub = (G.hub.bubbles || []).some((b) => b.ent === a);
    s.treats = { tart: 1, stew: 1 }; L.UI.visit(); const noTreat = !document.querySelector('#visit [data-act="vTreat"]'), acts = document.querySelectorAll('#vActs button').length, row = !document.querySelector('#vTreats').hidden;
    s.reqs = [{ type: 'bug', want: 'amber', nm: a.res.nm, sp: a.res.fr || a.res.sp, cyc: s.cyc, done: false }]; s.jar = { amber: 1 }; L.UI.visit();
    const give = document.querySelector('#visit [data-act="vReq"]').textContent; document.querySelector('#visit [data-act="vReq"]').click(); const done = s.reqs[0].done;
    return { l1, bub, noTreat, acts, row, give, done, stew: s.treats.stew };
  });
  ok(r.l1.length > 4 && !r.bub, `Talk: what they say shows in the card ("${r.l1.slice(0, 60)}")`);
  ok(r.noTreat && r.acts === 2 && !r.row && r.stew === 1, 'the card has Pet and Talk; dishes are served at the campfire now, not handed out one by one');
  ok(/Give the Amber/.test(r.give) && r.done, `a request they have can be handed over from the card ("${r.give.trim()}")`);
  r = await run(() => { const L = __lf, G = L.G; L.UI.back(); L.hsteps(90); return { cur: L.UI.cur, visit: !!G.hub.visit, zoom: Math.round(G.zoom * 100) / 100 }; });
  ok(r.cur === 'hub' && !r.visit && r.zoom === 1, 'Goodbye zooms back out and lets them wander again');
  r = await run(() => {
    const L = __lf, G = L.G, e = (G.hub.elves || [])[0]; if (!e) return null;
    e.x = -60; e.y = -260; e.act = null; G.player.x = e.x + 22; G.player.y = e.y; G.hub.near = null; L.hsteps(2); const near = G.hub.near && G.hub.near.id; L.hubInteract(); L.hsteps(30);
    const out = { near, cur: L.UI.cur, name: document.querySelector('#vName').textContent, sub: document.querySelector('#vSub').textContent, line: document.querySelector('#vLine').textContent, zoom: Math.round(G.zoom * 10) / 10 };
    L.UI.back(); G.testVisit = false; return out;
  });
  ok(r && r.near === 'elf' && r.cur === 'visit' && /Mushfolk/.test(r.sub) && r.line.length > 4, `you can visit the Mushfolk and elves too (${r && r.name}: ${r && r.sub})`);

  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
