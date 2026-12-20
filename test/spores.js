// Pollen Puff and Sporestorm as floating spores (Dec 11): the Puff's wander, the Storm's home slowly, burst once,
// and split once into two that home but never split again. No lingering clouds.
const { open } = require('./lib');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 900, height: 600 }, { fresh: true });
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const L = __lf, G = L.G, out = {};
    L.startArena(); G.testMode = true; const A = G.arena; A.foes = 'none';
    const setup = (id, lv) => { A.on = [id]; A.lv = lv; L.arenaSweep(); L.arenaApply(); G.player.x = 0; G.player.y = 0; G.inv.w[0].cd = 0; G.run.dmgBy = {}; };
    const far = (x, y) => { const e = L.spawn('blob', x, y); e.spd = 0; e.hp = e.max = 1e5; e.demo = true; return e; };
    const sp = () => G.projs.filter((q) => q.k === 'pspore');
    // --- Pollen Puff, level 1: three spores, wandering, with one gloom far away
    setup('pollen', 1); far(400, 0); L.steps(2);
    out.puffN = sp().length; out.puffHome = sp().filter((q) => q.home).length; out.puffSplit = sp().filter((q) => q.split).length;
    const p0 = sp().map((q) => [q.x, q.y]); L.steps(90); const p1 = sp().map((q) => [q.x, q.y]);
    out.puffMoved = p1.length ? Math.min(...p1.map((q, i) => Math.hypot(q[0] - p0[i][0], q[1] - p0[i][1]))) : -1;
    out.puffSpeed = Math.max(...sp().map((q) => Math.hypot(q.vx, q.vy)));
    out.puffZones = G.zones.filter((z) => z.k === 'pollen').length;
    L.steps(60 * 5); out.puffGone = sp().filter((q) => q.life > 0 && q.max - q.life > 4.6).length;   // level 1 spores live 4.5 s
    // --- a spore that touches gloom bursts once and hurts it
    setup('pollen', 5); const near = far(46, 0); const h0 = near.hp; L.steps(60 * 3); out.puffDmg = Math.round(h0 - near.hp); out.puffSlow = near.slowT > 0;
    // --- Sporestorm: three spores, homing on a gloom 220 away
    setup('pollen', 'evo'); const tgt = far(220, 0); L.steps(2);
    out.stormId = G.inv.w[0].id; out.stormN = sp().length; out.stormHome = sp().every((q) => q.home && q.split);
    L.steps(40); const d0 = sp().map((q) => Math.hypot(q.x - tgt.x, q.y - tgt.y)); L.steps(60); const d1 = sp().filter((q) => !q.child).map((q) => Math.hypot(q.x - tgt.x, q.y - tgt.y));
    out.stormCloser = d1.length && d1.every((d, i) => d < d0[i] - 20); out.stormSpeed = Math.max(...sp().map((q) => Math.hypot(q.vx, q.vy)));
    // run until the first parent bursts: two children, which hunt but cannot split
    G.inv.w[0].cd = 99; let kids = 0, parents = sp().length, t = 0; while (t++ < 600 && !sp().some((q) => q.child)) L.steps(1);
    kids = sp().filter((q) => q.child).length; out.kids = kids; out.kidsOk = sp().filter((q) => q.child).every((q) => q.home && !q.split); out.parentsLeft = sp().filter((q) => !q.child).length; out.parents = parents;
    let total = sp().length, maxSeen = total; t = 0; while (t++ < 900 && sp().length) { L.steps(1); maxSeen = Math.max(maxSeen, sp().length); }
    out.maxSeen = maxSeen; out.left = sp().length; out.stormDmg = Math.round(1e5 - tgt.hp); out.by = Object.keys(G.run.dmgBy || {}).join();
    out.err = G.lastError || null; G.testMode = false;
    return out;
  });
  ok(r.puffN === 3 && r.puffHome === 0 && r.puffSplit === 0, `Pollen Puff lets go three spores that neither hunt nor split (${r.puffN}, ${r.puffHome} hunting, ${r.puffSplit} splitting)`);
  ok(r.puffMoved > 15 && r.puffSpeed < 60, `they float about gently (each moved at least ${Math.round(r.puffMoved)}, top speed ${Math.round(r.puffSpeed)})`);
  ok(r.puffZones === 0, 'no pollen cloud is left on the ground');
  ok(r.puffGone === 0, 'a spore that touches nothing fades when its time is up');
  ok(r.puffDmg > 40 && r.puffSlow, `a spore that touches gloom bursts, stings and slows it (${r.puffDmg} damage)`);
  ok(r.stormId === 'sporestorm' && r.stormN === 3 && r.stormHome, `Sporestorm lets go three spores that hunt and can split (${r.stormN})`);
  ok(r.stormCloser && r.stormSpeed < 100, `they close on the gloom slowly (top speed ${Math.round(r.stormSpeed)})`);
  ok(r.kids === 2 && r.kidsOk, `the first hit splits a spore into two that hunt but cannot split (${r.kids})`);
  ok(r.maxSeen <= 3 + 6 && r.left === 0, `three spores never become more than nine, and all are spent (most at once ${r.maxSeen})`);
  ok(r.stormDmg > 300, `the spores and their offspring all sting (${r.stormDmg} damage)`);
  ok(!r.err, 'no errors in the loop' + (r.err ? ': ' + r.err : ''));
  const errs = errors.filter((e) => !/ERR_FAILED/.test(e)); ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); await browser.close(); process.exit(fails ? 1 : 0);
})();
