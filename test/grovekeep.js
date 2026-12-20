// planting near an old grove must never make it vanish:
// groves with many shapes fold them into outlines instead of dropping them, and the grove limit never removes a grove you can see
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save: { v: 1, set: { sfx: false, music: false }, tips: { plant: 1, grow: 1 } } });
  const run = (fn, arg) => page.evaluate(fn, arg);
  await run(() => {
    window.T = {
      circ: (x, y, r, n = 24) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.8 }); } return p; },
      area: (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], w = p[(i + 1) % p.length]; a += q.x * w.y - w.x * q.y; } return Math.abs(a / 2); },
      inPoly: (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; },
      // % of a shape's ground that some grove still covers
      cover(p) { const G = __lf.G; let n = 0, c = 0; const xs = p.map((q) => q.x), ys = p.map((q) => q.y); for (let x = Math.min(...xs); x < Math.max(...xs); x += 6) for (let y = Math.min(...ys); y < Math.max(...ys); y += 6) if (T.inPoly(x, y, p)) { n++; if (G.groves.some((g) => g.polys.some((q) => T.inPoly(x, y, q)))) c++; } return Math.round(c / n * 100); },
      fresh(seed) { const L = __lf, G = L.G; L.sim(1, { seed, endless: true }); G.bot = false; G.enemies.length = 0; G.groves.length = 0; G.groveById.clear(); L.NMAP.clear(); },
      plant(p) { return __lf.plantLoop(p, T.area(p), false, []); },
      // every cell in the nature map belongs to a living grove that lists it
      tidy() { const L = __lf, G = L.G; let stale = 0, orphan = 0; const own = new Map(); for (const g of G.groves) for (const k of g.cells) own.set(k + ':' + g.id, 1); for (const [k, id] of L.NMAP) { if (!G.groveById.has(id)) stale++; else if (!own.has(k + ':' + id)) orphan++; } return stale + orphan; },
    };
  });

  // 1) a grove fed by many loops that poke out of it, then a loop that joins it to a neighbour
  let r = await run(() => {
    const L = __lf, G = L.G; T.fresh(3);
    const pa = T.circ(0, 0, 110), A = T.plant(pa); L.feed(A, 'bloom', 300, 0, 0, 0, true);
    const feeds = [];
    for (let i = 0; i < 16; i++) { const an = i * 0.45, pf = T.circ(Math.cos(an) * 120, Math.sin(an) * 100, 60); feeds.push(pf); T.plant(pf); }
    const shapes = A.polys.length, fedCover = Math.min(...feeds.map(T.cover));
    const pc = T.circ(260, 0, 60), C = T.plant(pc); L.feed(C, 'glow', 20, 260, 0, 0, true);
    const pb = T.circ(170, 0, 75); T.plant(pb);
    const out = { tidy: T.tidy(), shapes, fedCover, after: A.polys.length, n: G.groves.length, coverA: T.cover(pa), coverC: T.cover(pc), coverB: T.cover(pb) };
    L.stopTest(); return out;
  });
  ok(r.shapes <= 12 && r.fedCover >= 97, `loops that poke out of a grove all keep their ground (${r.fedCover}% at worst), folded into ${r.shapes} shapes`);
  ok(r.coverA >= 99 && r.coverB >= 97 && r.coverC >= 97 && r.after <= 12 && r.tidy === 0, `joining a much-fed grove to a neighbour keeps every patch (old grove ${r.coverA}%, neighbour ${r.coverC}%, new loop ${r.coverB}%)`);

  // 2) a much-fed wildwood that spreads over a neighbour swallows it without losing its ground
  r = await run(() => {
    const L = __lf, G = L.G; T.fresh(4);
    const pa = T.circ(0, 0, 100), A = T.plant(pa);
    for (let i = 0; i < 16; i++) { const an = i * 0.45, pf = T.circ(Math.cos(an) * 110, Math.sin(an) * 90, 55); T.plant(pf); }
    const pc = T.circ(250, 0, 50), C = T.plant(pc);
    L.feed(A, 'root', 2400, 0, 0, 0, true);
    const out = { tidy: T.tidy(), spread: A.spread, n: G.groves.length, coverC: T.cover(pc), coverA: T.cover(pa), shapes: A.polys.length };
    L.stopTest(); return out;
  });
  ok(r.coverA >= 99 && r.coverC >= 97 && r.shapes <= 12 && r.tidy === 0, `a spreading wildwood keeps the ground of what it swallows (${r.coverC}%, spread ${r.spread} times)`);

  // 3) the outline of merged shapes matches their real area
  r = await run(() => {
    const L = __lf, ps = [T.circ(0, 0, 100), T.circ(120, 40, 80), T.circ(-60, 110, 70), T.circ(300, 0, 50)];
    const out = L.unionOutlines(ps);
    let n = 0, both = 0, onlyU = 0;
    for (let x = -250; x < 420; x += 5) for (let y = -150; y < 250; y += 5) { const a = ps.some((p) => T.inPoly(x, y, p)), b = out.some((p) => T.inPoly(x, y, p)); if (a) n++; if (a && b) both++; if (b && !a) onlyU++; }
    return { pieces: out.length, kept: Math.round(both / n * 100), extra: Math.round(onlyU / n * 100), pts: Math.max(...out.map((p) => p.length)) };
  });
  ok(r.pieces === 2 && r.kept >= 97 && r.extra <= 4 && r.pts <= 80, `merged outlines follow the real shapes (${r.pieces} pieces, ${r.kept}% kept, ${r.extra}% extra, at most ${r.pts} points)`);

  // 4) at the grove limit: a loop beside a small grove joins it; a loop far from everything retires a grove off screen
  r = await run(() => {
    const L = __lf, G = L.G; T.fresh(5);
    const made = [];
    for (let i = 0; i < 40; i++) { const x = (i % 8) * 260 - 900, y = Math.floor(i / 8) * 220 - 500, g = T.plant(T.circ(x, y, 70)); L.feed(g, 'bloom', i === 7 ? 3 : 60, x, y, 0, true); made.push(g); }
    const small = made[7];
    G.player.x = small.cx + 150; G.player.y = small.cy; G.cam.x = G.player.x; G.cam.y = G.player.y;
    const pn = T.circ(small.cx + 160, small.cy, 60), j = T.plant(pn);
    const joined = { n: G.groves.length, small: G.groves.includes(small), into: j === small, cover: T.cover(pn) };
    const far = made[39], px = far.cx + 2600; G.player.x = px; G.player.y = far.cy; G.cam.x = px; G.cam.y = far.cy;
    const onScreen = () => G.groves.filter((g) => !(g.maxX < G.cam.x - 700 || g.minX > G.cam.x + 700 || g.maxY < G.cam.y - 420 || g.minY > G.cam.y + 420));
    const seen = onScreen();
    const pf = T.circ(px, far.cy, 60), nf = T.plant(pf);
    const out = { tidy: T.tidy(), joined, n: G.groves.length, newAlive: G.groves.includes(nf), seenKept: seen.every((g) => G.groves.includes(g)), smallStill: G.groves.includes(small) };
    L.stopTest(); return out;
  });
  ok(r.joined.small && r.joined.into && r.joined.n === 40 && r.joined.cover >= 97, 'at the grove limit, a loop next to a small grove joins it instead of deleting it');
  ok(r.n === 40 && r.newAlive && r.seenKept && r.smallStill && r.tidy === 0, 'a loop far from everything retires one grove off screen; nothing you can see disappears');

  // 4b) a long churn of loops that feed, join, merge and get absorbed keeps the nature map exact
  r = await run(() => {
    const L = __lf, G = L.G; T.fresh(8); let worst = 0, seed = 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 400; i++) { const x = (rnd() - 0.5) * 1400, y = (rnd() - 0.5) * 1000, p = T.circ(x, y, 40 + rnd() * 90); const g = T.plant(p); if (rnd() < 0.3) L.feed(g, 'root', rnd() * 900, x, y, 0, true); if (i % 20 === 0) worst = Math.max(worst, T.tidy()); }
    worst = Math.max(worst, T.tidy());
    for (const g of G.groves.slice()) L.removeGrove(g);
    const left = L.NMAP.size; L.stopTest(); return { worst, left };
  });
  ok(r.worst === 0 && r.left === 0, `400 loops that feed, join, merge and absorb keep the nature map exact (${r.worst} stray cells; ${r.left} left once all groves are gone)`);

  // 5) at home the grove limit never applies: placing a piece never removes another
  r = await run(() => {
    const L = __lf, G = L.G; L.stopTest(); L.enterHub(); G.testMode = true;
    const before = G.groves.slice();
    for (let i = 0; i < 44; i++) G.groves.push({ id: 90000 + i, polys: [T.circ(5000 + i * 300, 5000, 40)], cells: [], slots: [], slotKeys: new Set(), ess: { bloom: 1, glow: 0, thorn: 0, spore: 0, root: 0 }, sh: {}, life: 5, stage: 0, cx: 5000 + i * 300, cy: 5000, R: 40, minX: 4960 + i * 300, maxX: 5040 + i * 300, minY: 4968, maxY: 5032, blds: [] });
    for (const g of G.groves) if (g.id >= 90000) G.groveById.set(g.id, g);
    const n0 = G.groves.length, g = L.plantLoop(T.circ(9000, 9000, 60), T.area(T.circ(9000, 9000, 60)), false, []);
    const out = { kept: G.groves.length === n0 + 1, before: before.every((q) => G.groves.includes(q)) };
    for (const q of G.groves.slice()) if (q.id >= 90000 || q === g) L.removeGrove(q);
    return out;
  });
  ok(r.kept && r.before, 'at home, placing a piece never removes another, however many there are');

  console.log('errors', errors.filter((e) => !/ERR_FAILED/.test(e)), fails ? fails + ' failed' : null);
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
