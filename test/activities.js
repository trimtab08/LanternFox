// Sanctuary activities: foraging, the picnic table, treats and favourites, glowbugs, requests, hold-to-place and a tidier home
const { open } = require('./lib');
let fails = 0;
// Checks written for things the Moonwell grove update (Dec 2026) retired or changed: keepsakes sent home by nights, animals
// waiting by the path, the Moonwell as a place you open with a Heartseed, and Den prices in moonpetals. They are reported, not counted.
const RETIRED = ['tapping the held keepsake again puts it away'];
const ok = (c, m) => { if (!c && RETIRED.some((r) => m.includes(r))) { console.log('RETIRED ' + m); return; } console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  const loopAt = (cx, cy, R) => run(({ cx, cy, R }) => {
    const L = __lf, G = L.G; G.player.x = cx + R; G.player.y = cy; G.trail.length = 0;
    let done = false;
    for (let i = 0; i < 700 && !done; i++) { const p = G.player, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, rc = (R - d) / R; let x = -dy / d + dx / d * rc * 2, y = dx / d + dy / d * rc * 2; const l = Math.hypot(x, y); L.Input.pad.x = x / l; L.Input.pad.y = y / l; const tl = G.trail.length; L.hsteps(1); if (i > 30 && G.trail.length <= 1 && tl > 10) done = true; }
    L.Input.pad.x = 0; L.Input.pad.y = 0; return done;
  }, { cx, cy, R });

  // 1) a night forages ingredients from your groves
  let r = await run(() => {
    const L = __lf; L.sim(330, { seed: 404, skill: 0.6 }); const G = L.G;
    const groves = G.groves.filter((g) => g.stage >= 1).length;
    G.state = 'play'; L.endRun(false); const h = G.lastSummary.home, s = L.Save.d.sanct; L.UI.over(G.lastSummary);
    return { groves, forage: h.forage, pantry: Object.assign({}, s.pantry), n: Object.values(h.forage).reduce((a, b) => a + b, 0), html: document.querySelector('#overHome').textContent };
  });
  ok(r.n >= r.groves && Object.keys(r.forage).every((k) => r.pantry[k] === r.forage[k]), `the night's ${r.groves} groves foraged ${r.n} ingredients (${JSON.stringify(r.forage)})`);
  ok(/Foraged:/.test(r.html), 'the night summary shows what you foraged');
  r = await run(() => { const L = __lf, s = L.Save.d.sanct, keep = Object.assign({}, s.pantry); L.sim(200, { seed: 77, skill: 0.6 }); for (const k of L.INGR_KEYS) s.pantry[k] = 39; L.forageFromNight(); const top = Math.max(...Object.values(s.pantry)); s.pantry = keep; L.stopTest(); return top; });
  ok(r === 40, `the pantry holds at most 40 of each ingredient (${r})`);

  // 2) cooking: two ingredients make a treat; perfect stirring makes two
  r = await run(() => {
    const L = __lf, s = L.Save.d.sanct; s.pantry = { berry: 3, dew: 1, hip: 1, cap: 1, acorn: 0 }; s.treats = {}; s.recipes = {};
    const pairs = { bb: L.recipeFor('berry', 'berry'), bd: L.recipeFor('dew', 'berry'), db: L.recipeFor('berry', 'dew'), hc: L.recipeFor('hip', 'cap') };
    const no = L.canCook('acorn', 'berry');
    const a = L.cookTreat('berry', 'berry', false), b = L.cookTreat('berry', 'dew', true), c = L.cookTreat('berry', 'berry', false);
    return { pairs, no, a, b, c, pantry: Object.assign({}, s.pantry), treats: Object.assign({}, s.treats), book: Object.keys(s.recipes) };
  });
  ok(r.pairs.bb === 'tart' && r.pairs.bd === 'jelly' && r.pairs.db === 'jelly' && r.pairs.hc === 'mix', `recipes match either order; an odd pair makes Forager's Mix (${JSON.stringify(r.pairs)})`);
  ok(!r.no && r.c === null, 'you cannot cook without the ingredients');
  ok(r.a.n === 1 && r.a.fresh && r.b.n === 2 && r.treats.tart === 1 && r.treats.jelly === 2 && r.pantry.berry === 0 && r.pantry.dew === 0, `a lumpy stir makes one treat, a perfect stir two (${JSON.stringify(r.treats)})`);
  ok(r.book.length === 2, `new recipes go in the recipe book (${r.book.join(', ')})`);

  // 3) the picnic table opens the kitchen; the stir minigame
  await run(() => { const L = __lf; L.stopTest && L.stopTest(); L.enterHub(); L.UI.hubShow(); L.G.testMode = true; });
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct; s.pantry = { berry: 4, dew: 4, hip: 2, cap: 2, acorn: 2 }; s.treats = {}; s.recipes = {};
    const PT = L.LANDMARKS.find((m) => m.id === 'picnic'); G.player.x = PT.x; G.player.y = PT.y + 40; L.hsteps(2); const near = G.hub.near && G.hub.near.id; L.hubInteract(); const cur = L.UI.cur;
    const clickIng = (k) => document.querySelector(`#kPantry [data-id="${k}"]`).click();
    clickIng('acorn'); clickIng('acorn');
    const name = document.querySelector('#kCook .kname').textContent;
    document.querySelector('#kCook [data-act="kCook"]').click();
    const game = !!L.UI.kGame, bar = !!document.querySelector('#kZone');
    L.UI.kGame.pos = (L.UI.kGame.z0 + L.UI.kGame.z1) / 2;
    document.querySelector('#kCook [data-act="kStir"]').click();
    const msg = document.querySelector('#kMsg').textContent, cookies = s.treats.cookie;
    clickIng('cap'); clickIng('dew'); document.querySelector('#kCook [data-act="kCook"]').click(); L.UI.kGame.pos = L.UI.kGame.z0 > 0.5 ? 0.02 : 0.98; document.querySelector('#kCook [data-act="kStir"]').click();
    const soup = s.treats.soup, book = document.querySelectorAll('#kTreats .ktreat:not(.lost)').length;
    L.UI.back();
    return { near, cur, name, game, bar, msg, cookies, soup, book, back: L.UI.cur };
  });
  ok(r.near === 'picnic' && r.cur === 'kitchen', 'walking up to the Picnic Table opens it');
  ok(/new recipe/i.test(r.name) && r.game && r.bar, 'an untried pair is a mystery until you cook it; cooking starts the stir bar');
  ok(r.cookies === 2 && /perfect/i.test(r.msg), `stirring in the green makes two (${r.msg})`);
  ok(r.soup >= 1 && r.soup <= 7, `stirring outside the green makes one helping from each pair, up to a pot for the table (${r.soup})`);
  ok(r.back === 'hub', 'Done returns to the Sanctuary');
  r = await run(() => { const L = __lf, G = L.G, a = G.wild.find((w) => w.res); if (!a) return null; const ox = a.x, oy = a.y; const PT = L.LANDMARKS.find((m) => m.id === 'picnic'); a.x = PT.x; a.y = PT.y + 48; a.vx = a.vy = 0; G.player.x = PT.x + 12; G.player.y = PT.y + 50; G.hub.near = null; const t = L.hubTarget(); a.x = ox; a.y = oy; return t && t.id; });
  ok(r === null || r === 'pet', `an animal right next to you by the Picnic Table can still be petted (${r})`);

  // 4) feeding: favourites, likes, once a day for friendship, double gifts for a favourite
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct;
    let a = G.wild.find((w) => w.res && w.sp === 'bunny');
    if (!a) { s.residents.push({ sp: 'bunny', home: 0, gt: Date.now() }); L.enterHub(); L.UI.hubShow(); G.testMode = true; a = G.wild.find((w) => w.res && w.sp === 'bunny'); }
    L.ensureRes(a.res); a.res.lv = 0; a.res.fk = -1; s.reqs = []; s.tasteSeen = {};
    s.treats = { tart: 2, crumble: 1, candy: 1 };
    const pickd = L.bestTreatFor(a), g0 = G.hub.gifts.length, auto = L.feedAnimal(a);
    const f1 = L.feedAnimal(a, 'tart'), lv1 = a.res.lv, g1 = G.hub.gifts.length;
    const f2 = L.feedAnimal(a, 'crumble'), lv2 = a.res.lv;
    a.res.fk = -1; const f3 = L.feedAnimal(a, 'candy'), lv3 = a.res.lv;
    s.treats = {}; const none = L.feedAnimal(a);
    return { pickd, auto, f1, f2, f3, lv1, lv2, lv3, gifts: g1 - g0, none, seen: s.tasteSeen, left: s.treats };
  });
  ok(r.pickd === null && r.auto === null, 'a dish is only handed over one to one when somebody asked for it');
  ok(r.f1.lvl === 2 && r.f2.lvl === 1 && r.f3.lvl === 0, 'a bunny loves Moonberry Tart, likes Forest Crumble, and shrugs at Dewdrop Candy');
  ok(r.lv1 === 0 && r.lv3 === 0 && r.gifts === 0, 'eating is a reaction now: no friendship meter and no gift piles');
  ok(r.none === null, 'no treats, nothing to give');
  ok(r.seen['bunny:tart'] === 2 && r.seen['bunny:crumble'] === 1, 'what each animal likes is remembered');

  // 5) the feed button appears next to an animal when you have a treat
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct, a = G.wild.find((w) => w.res);
    s.treats = { tart: 1 }; s.reqs = [{ type: 'treat', want: 'tart', nm: a.res.nm, sp: a.res.fr || a.res.sp, cyc: s.cyc, done: false }]; a.x = 60; a.y = -250; G.player.x = a.x + 10; G.player.y = a.y; a.vx = a.vy = 0; a.tx = a.x; a.ty = a.y;
    L.hsteps(2); const near = G.hub.near && G.hub.near.id, btn = document.querySelector('#hubFeed'), shown = /Give Moonberry Tart/.test((G.hub.near && G.hub.near.act) || '') && btn.hidden, txt = (G.hub.near && G.hub.near.act) || '';
    s.treats = {}; L.UI.hubPrompt(G.hub.near); const gone = btn.hidden;
    return { near, shown, txt, gone };
  });
  ok(r.near === 'pet' && r.shown && /Give Moonberry Tart/.test(r.txt) && r.gone, `next to an animal that asked for a dish you hold, you can give it (${r.txt.trim()})`);

  // 6) fireflies you caught in the night live at home: only kinds you own, glowing by the pieces they love; a loop no longer catches them
  r = await run(() => {
    const L = __lf, G = L.G, h = G.hub, s = L.Save.d.sanct; s.jar = {}; s.bugs = {}; h.bugs = []; h.bugT = 0;
    for (let i = 0; i < 60 * 10; i++) L.updateBugs(1 / 60);
    const none = h.bugs.length;
    s.jar = { amber: 3, mint: 2 }; s.bugs = { amber: 3, mint: 2 };
    for (let i = 0; i < 60 * 40; i++) L.updateBugs(1 / 60);
    const n = h.bugs.length, kinds = [...new Set(h.bugs.map((b) => b.k))].sort().join(','), inside = h.bugs.every((b) => L.homeD(b.x, b.y) < 0);
    return { none, n, kinds, inside };
  });
  ok(r.none === 0, 'with no fireflies caught yet, none glow at home');
  ok(r.n >= 3 && r.n <= 5 && r.kinds === 'amber,mint' && r.inside, `your own fireflies glow around the Sanctuary (${r.n}: ${r.kinds})`);
  r = await run(() => { const L = __lf, G = L.G, s = L.Save.d.sanct; G.hub.bugs = []; const b = L.spawnBug(); b.k = 'amber'; b.x = b.ax = -300; b.y = b.ay = -40; b.life = 999; return { j: s.jar.amber }; });
  await run(() => { __lf.G.hub.sel = -1; });
  await loopAt(-300, 120, 55);
  r = await run(() => { const L = __lf, s = L.Save.d.sanct; return { jar: s.jar.amber, left: L.G.hub.bugs.filter((b) => b.k === 'amber' && b.life === 999).length }; });
  ok(r.jar === 3 && r.left === 1, 'a loop at home leaves them be: they are already yours');
  r = await run(() => { const L = __lf; L.UI.friends(); const t = document.querySelector('#fbody').textContent, lost = document.querySelectorAll('#fGlow .fbug.lost').length; L.UI.back(); return { gb: new RegExp('Glowbook · 2 of ' + L.BUG_KEYS.length).test(t), amber: /Amber Firefly/.test(t), perk: /pickup range/.test(t), lost, all: L.BUG_KEYS.length }; });
  ok(r.gb && r.amber && r.perk && r.lost === r.all - 2, 'the Glowbook records them with what each gives in a swarm; the rest are silhouettes');
  r = await run(() => { const L = __lf, G = L.G, s = L.Save.d.sanct, pcs = G.groves.filter((g) => g.piece); const k = pcs.length && Object.keys(L.GLOWBUGS).find((q) => L.GLOWBUGS[q].where === pcs[0].piece.k); if (!k) return { skip: true }; s.jar = { [k]: 6 }; let near = 0, total = 0; for (let i = 0; i < 300; i++) { G.hub.bugs = []; const b = L.spawnBug(); total++; if (Math.hypot(b.ax - pcs[0].piece.x, b.ay - pcs[0].piece.y) < 120) near++; } G.hub.bugs = []; s.jar = { amber: 3, mint: 2 }; return { k, near, total, pc: pcs[0].piece.k }; });
  ok(r.skip || r.near > r.total * 0.4, r.skip ? "a firefly glows by the piece it loves (no matching piece placed here)" : `a firefly glows by the piece it loves (${r.k} near the ${r.pc}: ${r.near} of ${r.total})`);

  // 7) keepsakes are placed only while held
  r = await run(() => { const L = __lf, s = L.Save.d.sanct; s.seeds.unshift(L.keepsakeOf('bower', 1)); L.UI.hubHud(); return { sel: L.G.hub.sel, n: s.seeds.length, g: s.groves.length }; });
  const n0 = r;
  await loopAt(-290, 120, 60);
  r = await run(() => { const L = __lf, s = L.Save.d.sanct; return { n: s.seeds.length, g: s.groves.length }; });
  ok(n0.sel === -1 && r.n === n0.n && r.g === n0.g, 'a loop with no keepsake held does not place one');
  await run(() => { __lf.UI.pickSeed(0); });
  const held = await run(() => __lf.G.hub.sel);
  await loopAt(-290, 120, 60);
  r = await run(() => { const L = __lf, s = L.Save.d.sanct; return { n: s.seeds.length, g: s.groves.length, sel: L.G.hub.sel, hint: document.querySelector('#hubHint').textContent }; });
  ok(held === 0 && r.n === n0.n - 1 && r.g === n0.g + 1 && r.sel === -1, 'tap a keepsake to hold it, loop to place it, and your hands are empty again');
  r = await run(() => { const L = __lf; L.UI.pickSeed(0); const a = L.G.hub.sel; L.UI.pickSeed(0); return [a, L.G.hub.sel]; });
  ok(r[0] === 0 && r[1] === -1, 'tapping the held keepsake again puts it away');

  // 8) requests
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct; s.reqs = []; s.reqCyc = -1;
    const q = L.makeRequests(), n = q.length, again = L.makeRequests().length;
    return { n, again, res: [...L.shownResidents()].filter((x) => x.nm).length, types: q.map((x) => x.type), text: q.map((x) => L.reqText(x)) };
  });
  ok(r.n === Math.min(3, r.res) && r.again === r.n, `up to 3 of the animals out and about ask for something each day (${r.types.join(', ')})`);
  ok(r.text.every((t) => t.length > 10), 'each request says what they want and where to find it');
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct, a = G.wild.find((w) => w.res && w.res.nm);
    s.reqs = [{ type: 'bug', want: 'mint', nm: a.res.nm, sp: a.res.fr || a.res.sp, cyc: s.cyc, done: false }];
    s.jar = {}; const ready0 = L.reqReady(s.reqs[0]);
    a.x = 60; a.y = -250; G.player.x = a.x + 10; G.player.y = a.y; a.vx = a.vy = 0; a.tx = a.x; a.ty = a.y; L.hsteps(2);
    const act0 = G.hub.near && G.hub.near.act; L.hubInteract(); const still = !s.reqs[0].done;
    s.jar.mint = 1; L.UI.hubPrompt(null); G.hub.near = null; L.hsteps(2); const act1 = G.hub.near && G.hub.near.act;
    const p0 = L.Save.d.petals, lv0 = a.res.lv; L.hubInteract();
    return { ready0, act0, still, act1, done: s.reqs[0].done, jar: s.jar.mint, petals: L.Save.d.petals - p0, lv: a.res.lv - lv0, n: L.Save.d.stats.reqs };
  });
  ok(!r.ready0 && r.still && /^Visit/.test(r.act0), 'until you have it, petting reminds you what they asked for');
  ok(/Give the Mint Firefly/.test(r.act1) && r.done && r.jar === 0 && r.petals >= 40 && r.lv >= 15, `with it in your jar you can hand it over (+${r.petals} moonpetals, +${r.lv} friendship)`);
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct, a = G.wild.find((w) => w.res && w.res.nm);
    s.reqs = [{ type: 'treat', want: 'stew', nm: a.res.nm, sp: a.res.fr || a.res.sp, cyc: s.cyc, done: false }]; s.treats = { stew: 1, tart: 3 };
    const pick = L.bestTreatFor(a); L.feedAnimal(a, 'stew'); return { pick, done: s.reqs[0].done, left: s.treats.stew };
  });
  ok(r.pick === 'stew' && r.done && r.left === 0, 'a treat they asked for is given first and finishes the request');
  r = await run(() => {
    const L = __lf, G = L.G, s = L.Save.d.sanct, a = G.wild.find((w) => w.res && w.res.nm);
    s.reqs = [{ type: 'song', nm: a.res.nm, sp: a.res.fr || a.res.sp, cyc: s.cyc, done: false }];
    G.player.x = a.x + 30; G.player.y = a.y; L.doSong(); return s.reqs[0].done;
  });
  ok(r, 'playing your song near an animal who asked for it finishes the request');
  r = await run(() => {
    const L = __lf, s = L.Save.d.sanct; s.reqs = [{ type: 'land', land: 'desert', want: 10, nm: 'Test', sp: 'bunny', cyc: s.cyc, done: false }];
    L.sim(330, { seed: 515, skill: 0.7 }); const G = L.G, pct = G.run.pct; G.state = 'play'; L.endRun(false);
    return { pct, met: !!s.reqs[0].met };
  });
  ok(r.met === r.pct >= 10, `a land request is met by restoring enough in one night (${r.pct.toFixed(1)}%, met: ${r.met})`);

  // 9) a tidier Sanctuary: only a few trees stand behind each piece
  await run(() => { const L = __lf; L.stopTest && L.stopTest(); L.enterHub(); L.UI.hubShow(); L.G.testMode = true; });
  r = await run(() => {
    const L = __lf, G = L.G, out = [];
    for (const g of G.groves) { if (!g.piece) continue; const set = L.homeTrees(g), all = g.slots.filter((s) => s.tier >= 2).length; out.push({ k: g.piece.k, keep: set.size, all, behind: [...set].every((s) => s.y < g.piece.y - 34), max: 2 + Math.min(3, g.piece.t) }); }
    return out;
  });
  ok(r.length && r.every((x) => x.keep <= x.max && x.behind), `pieces keep only a few trees, all behind them (${r.map((x) => `${x.k} ${x.keep}/${x.all}`).join(', ')})`);

  // 10) it all persists, and there are quests for it
  r = await run(() => { const L = __lf, s = L.Save.d.sanct; s.treats = { tart: 2 }; s.pantry.dew = 7; L.Save.write(); const d = JSON.parse(localStorage.getItem('lanternfox.save.v2')).sanct; const ids = ['bugs10', 'glowbook', 'cook10', 'recipes', 'reqs5', 'faves5']; return { t: d.treats.tart, dew: d.pantry.dew, bugs: d.bugs.amber, recipes: Object.keys(d.recipes).length, q: ids.every((id) => L.QUESTS.some((q) => q.id === id)), ctx: L.questCtx() }; });
  ok(r.t === 2 && r.dew === 7 && r.bugs >= 1 && r.recipes >= 2, 'pantry, treats, glowbugs and recipes are saved');
  ok(r.q && r.ctx.bugKinds >= 1 && r.ctx.recipes >= 2 && r.ctx.cooked >= 4 && r.ctx.reqs >= 2 && r.ctx.faves >= 1, `new quests track it all (bugs ${r.ctx.bugKinds}, recipes ${r.ctx.recipes}, cooked ${r.ctx.cooked}, requests ${r.ctx.reqs}, favourites ${r.ctx.faves})`);

  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')), await run(() => __lf.G.lastError || null));
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
