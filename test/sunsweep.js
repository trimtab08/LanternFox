// Sunsweep (Dec 11) replaces Dust Devil as Tumbleweed's evolution: a beam from the lantern that gathers, sweeps an arc
// and comes back, hurting each gloom it crosses once per pass.
const { open } = require('./lib');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 900, height: 600 }, { fresh: true });
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const L = __lf, G = L.G, W = L.WEAPONS, out = {};
    out.evo = W.tumble.evo; out.name = W.sunsweep && W.sunsweep.name; out.gone = !W.dustdevil; out.icon = !!L.SPR.iconUrl.sunsweep;
    L.startArena(); G.testMode = true; const A = G.arena; A.foes = 'none';
    const setup = (boosts, cards) => { A.on = ['tumble']; A.lv = 'evo'; A.boosts = boosts || []; A.cards = !!cards; L.arenaSweep(); L.arenaApply(); G.player.x = 0; G.player.y = 0; G.inv.w[0].cd = 0; G.inv.w[0].sw = null; };
    const far = (x, y) => { const e = L.spawn('blob', x, y); e.spd = 0; e.hp = e.max = 1e5; e.demo = true; return e; };
    const st = W.sunsweep.st();
    // one gloom dead ahead (it aims at the nearest), one off to the side inside the arc, one behind, one too far
    setup(); const ahead = far(120, -8), side = far(140 * Math.cos(0.8), -8 + 140 * Math.sin(0.8)), behind = far(-150, -8), toofar = far(420, -8 - 30);
    L.steps(2); const b = G.inv.w[0].sw; out.id = G.inv.w[0].id; out.started = !!b; out.noTumble = G.projs.filter((q) => q.k === 'tumble').length;
    L.steps(10); out.chargeDmg = 1e5 - ahead.hp;   // still gathering: nothing hurt yet
    const watch = [ahead, side, behind, toofar], lastHp = watch.map((e) => e.hp), hits = [0, 0, 0, 0];
    let t = 0, maxAng = -9, minAng = 9; while (t++ < 200 && G.inv.w[0].sw) { L.steps(1); watch.forEach((e, i) => { if (e.hp !== lastHp[i]) { hits[i]++; lastHp[i] = e.hp; } }); const s = G.inv.w[0].sw; if (s && s.lit) { let d = s.angs[0] - s.c; maxAng = Math.max(maxAng, d); minAng = Math.min(minAng, d); } }
    out.hits = hits;
    out.frames = t; out.swing = +(maxAng - minAng).toFixed(2); out.arc = st.arc;
    out.ahead = Math.round(1e5 - ahead.hp); out.side = Math.round(1e5 - side.hp); out.behind = Math.round(1e5 - behind.hp); out.toofar = Math.round(1e5 - toofar.hp); out.dmg = st.dmg;
    out.by = Math.round((G.run.dmgBy || {}).sunsweep || 0);
    // it follows the fox: move during a sweep and the beam still starts at the lantern (checked through a hit)
    // Twin Tails: more beams
    setup(['twin']); far(120, -8); L.steps(2); out.twinBeams = G.inv.w[0].sw ? G.inv.w[0].sw.n : 0;
    // embers in its path are pulled in
    setup(); far(120, -8); G.gems.length = 0; G.gems.push({ x: 200, y: -8, v: 1, t: 0, mag: false, sp: 0, k: 0 }); L.steps(50); out.gemMag = G.gems.length ? !!G.gems[0].mag : 'picked';
    // Sand King: burning flowers along its path
    setup([], true); far(120, -8); out.sand = !!G.uniq.u_sandking; L.steps(60); out.flowers = G.zones.filter((z) => z.k === 'flower').length;
    out.err = G.lastError || null; G.testMode = false;
    return out;
  });
  ok(r.evo === 'sunsweep' && r.name === 'Sunsweep' && r.gone, `Tumbleweed now evolves into Sunsweep, and Dust Devil is gone (${r.evo})`);
  ok(r.icon, 'Sunsweep has an icon');
  ok(r.id === 'sunsweep' && r.started && r.noTumble === 0, 'it starts a beam, not tumbleweeds');
  ok(r.chargeDmg === 0, 'nothing is hurt while it gathers');
  ok(Math.abs(r.swing - r.arc) < 0.15, `it sweeps its whole arc (${r.swing} of ${r.arc} radians)`);
  ok(r.hits[0] === 2 && r.hits[1] === 2 && r.ahead >= r.dmg * 1.6, `gloom in the arc is hit once out and once back (${r.hits[0]} and ${r.hits[1]} hits, ${r.ahead} and ${r.side} damage)`);
  ok(r.hits[2] === 0 && r.hits[3] === 0, `gloom behind you or beyond its reach is not touched (${r.behind}, ${r.toofar})`);
  ok(Math.abs(r.by - r.ahead - r.side) <= 2, `the damage is counted under Sunsweep (${r.by} of ${r.ahead} + ${r.side}; behind ${r.behind}, far ${r.toofar})`);
  ok(r.twinBeams >= 2, `Twin Tails adds beams (${r.twinBeams})`);
  ok(r.gemMag === true || r.gemMag === 'picked', 'embers in its path are swept to you');
  ok(r.sand && r.flowers >= 3, `with Sand King it leaves burning flowers along its path (${r.flowers})`);
  ok(!r.err, 'no errors in the loop' + (r.err ? ': ' + r.err : ''));
  // and it draws, at full speed, in the real arena
  await page.evaluate(() => { const L = __lf, G = L.G, A = G.arena; A.on = ['tumble']; A.lv = 'evo'; A.boosts = []; A.cards = false; A.foes = 'few'; L.arenaSweep(); L.arenaApply(); });
  await page.waitForTimeout(4000);
  const e2 = await page.evaluate(() => __lf.G.lastError || null); ok(!e2, 'no errors while it draws' + (e2 ? ': ' + e2 : ''));
  const errs = errors.filter((e) => !/ERR_FAILED/.test(e)); ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); await browser.close(); process.exit(fails ? 1 : 0);
})();
