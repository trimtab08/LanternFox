// ---------- the wildwood: groves grown from loops, wildlife, and the hounds that hunt it ----------
const NCELL = 24, NMAP = new Map();
const nkey = (cx, cy) => (cx + 32768) * 65536 + (cy + 32768);
const GROVE_CAP = 40, WILD_CAP = 18, SLOT = 34, MAXP = 12;
const KILL_W = { blob: 1, moth: 1, bramble: 1, snip: 1, hound: 2, wisp: 2, shroom: 3, stump: 6 };
const SPECIES_OF = { bloom: 'bunny', glow: 'bird', thorn: 'mouse', spore: 'snail', root: 'fawn' };

// roots reach a little past a grove's edge: gloom that falls close by also feeds it, at a lower rate
const REACH = [55, 75, 95, 115];
function groveNear(x, y) {
  let best = null, bd = Infinity;
  for (const g of G.groves) {
    const d = Math.hypot(x - g.cx, y - g.cy) - g.R * 1.05;
    if (d < REACH[Math.min(3, g.stage)] && d < bd) { bd = d; best = g; }
  }
  return best;
}
function groveAt(x, y) {
  const id = NMAP.get(nkey(Math.floor(x / NCELL), Math.floor(y / NCELL)));
  return id ? G.groveById.get(id) || null : null;
}
function inGrove(g, x, y) {
  for (const p of g.polys) if (inPoly(x, y, p)) return true;
  return false;
}
function shares(g) {
  const s = g.sh;
  let tot = 0;
  for (const e of ESS) tot += g.ess[e];
  for (const e of ESS) s[e] = tot > 0 ? g.ess[e] / tot : e === 'bloom' ? 1 : 0;
  return s;
}
function groveKindOf(g) {
  const s = shares(g);
  let a = 'bloom', b = null;
  for (const e of ESS) if (s[e] > s[a]) a = e;
  for (const e of ESS) if (e !== a && (!b || s[e] > s[b])) b = e;
  if (s[a] >= 0.62 || !b || s[b] < 0.2) return a;
  return groveKey(a, b);
}
function groveName(g) { return (g.ancient ? 'Ancient ' : '') + GROVES[g.kind].name; }
function stageFor(life) { let s = 0; for (let i = 1; i < STAGE_AT.length; i++) if (life >= STAGE_AT[i]) s = i; return s; }

// ---- shape and membership ----
function simplifyPoly(poly, maxN) {
  const step = Math.max(1, Math.ceil(poly.length / maxN)), out = [];
  for (let i = 0; i < poly.length; i += step) out.push({ x: poly[i].x, y: poly[i].y });
  return out;
}
function polyCells(poly, minX, minY, maxX, maxY, fn) {
  for (let cx = Math.floor(minX / NCELL); cx <= Math.floor(maxX / NCELL); cx++) {
    for (let cy = Math.floor(minY / NCELL); cy <= Math.floor(maxY / NCELL); cy++) {
      if (inPoly((cx + 0.5) * NCELL, (cy + 0.5) * NCELL, poly)) fn(nkey(cx, cy));
    }
  }
}
function polyBox(p) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const q of p) { if (q.x < minX) minX = q.x; if (q.x > maxX) maxX = q.x; if (q.y < minY) minY = q.y; if (q.y > maxY) maxY = q.y; }
  return { minX, minY, maxX, maxY };
}
function unrasterize(g) {
  for (const k of g.cells) if (NMAP.get(k) === g.id) NMAP.delete(k);
  g.cells.length = 0;
}
// a grove keeps its whole footprint in g.cells; `steal` decides whether it takes cells another grove holds
function rasterize(g, steal) {
  // let go of the cells this grove held before (its shapes may have changed), so none are left pointing at it
  for (const k of g.cells) if (NMAP.get(k) === g.id) NMAP.delete(k);
  g.cells.length = 0;
  const seen = new Set();
  for (const p of g.polys) {
    const b = polyBox(p);
    polyCells(p, b.minX, b.minY, b.maxX, b.maxY, (k) => {
      if (seen.has(k)) return;
      seen.add(k); g.cells.push(k);
      if (steal !== false || !NMAP.has(k)) NMAP.set(k, g.id);
    });
  }
}
// when a grove has too many shapes, trace one outline around each connected piece of it
// (a fine raster of the shapes, its outer boundary, then smoothed), so no ground is ever dropped
function unionOutlines(polys) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const boxes = polys.map(polyBox);
  for (const b of boxes) { minX = Math.min(minX, b.minX); minY = Math.min(minY, b.minY); maxX = Math.max(maxX, b.maxX); maxY = Math.max(maxY, b.maxY); }
  const s = Math.max(6, Math.min(14, Math.max(maxX - minX, maxY - minY) / 110)), x0 = minX - s, y0 = minY - s;
  const W = Math.ceil((maxX - minX) / s) + 3, H = Math.ceil((maxY - minY) / s) + 3, on = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + 0.5) * s, y = y0 + (j + 0.5) * s;
    for (let k = 0; k < polys.length; k++) { const b = boxes[k]; if (x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY && inPoly(x, y, polys[k])) { on[j * W + i] = 1; break; } }
  }
  const at = (i, j) => (i >= 0 && j >= 0 && i < W && j < H ? on[j * W + i] : 0), comp = new Int32Array(W * H), out = [];
  let nc = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!on[j * W + i] || comp[j * W + i]) continue;
    // flood one connected piece
    const id = ++nc, st = [j * W + i];
    comp[j * W + i] = id;
    while (st.length) { const c = st.pop(), ci = c % W, cj = (c / W) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = ci + di, nj = cj + dj; if (at(ni, nj) && !comp[nj * W + ni]) { comp[nj * W + ni] = id; st.push(nj * W + ni); } } }
    // its boundary, as edges between cell corners going clockwise
    const next = new Map(), ck = (a, b) => a * 100003 + b;
    for (let jj = 0; jj < H; jj++) for (let ii = 0; ii < W; ii++) {
      if (comp[jj * W + ii] !== id) continue;
      const inC = (a, b) => a >= 0 && b >= 0 && a < W && b < H && comp[b * W + a] === id;
      const add = (ax, ay, bx, by) => { const k = ck(ax, ay); (next.get(k) || next.set(k, []).get(k)).push([bx, by]); };
      if (!inC(ii, jj - 1)) add(ii, jj, ii + 1, jj);
      if (!inC(ii + 1, jj)) add(ii + 1, jj, ii + 1, jj + 1);
      if (!inC(ii, jj + 1)) add(ii + 1, jj + 1, ii, jj + 1);
      if (!inC(ii - 1, jj)) add(ii, jj + 1, ii, jj);
    }
    let best = null, bestA = 0;
    for (const [k0, list0] of next) {
      while (list0.length) {
        let cx = Math.floor(k0 / 100003), cy = k0 % 100003;
        const loop = [];
        for (let guard = 0; guard < 200000; guard++) {
          const lst = next.get(ck(cx, cy));
          if (!lst || !lst.length) break;
          const [nx, ny] = lst.pop();
          loop.push({ x: x0 + cx * s, y: y0 + cy * s });
          cx = nx; cy = ny;
        }
        if (loop.length < 4) continue;
        const A = Math.abs(polyArea(loop));
        if (A > bestA) { bestA = A; best = loop; }
      }
    }
    if (!best) continue;
    // drop points along straight runs, round the stair-steps off, and keep the point count modest
    let pts = best.filter((q, n) => { const a = best[(n - 1 + best.length) % best.length], b = best[(n + 1) % best.length]; return (q.x - a.x) * (b.y - q.y) - (q.y - a.y) * (b.x - q.x) !== 0; });
    for (let it = 0; it < 2; it++) { const sm = []; for (let n = 0; n < pts.length; n++) { const a = pts[n], b = pts[(n + 1) % pts.length]; sm.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 }); } pts = sm; }
    out.push(simplifyPoly(pts, 72));
  }
  return out;
}
function compactPolys(g) {
  if (g.polys.length <= 1) return;
  const out = unionOutlines(g.polys);
  if (!out.length) return;
  g.polys = out.length <= MAXP ? out : out.sort((a, b) => Math.abs(polyArea(b)) - Math.abs(polyArea(a))).slice(0, MAXP);
}
// add shapes to a grove, folding its shapes together first when it would have too many
function addPolys(g, list) {
  if (!list.length) return;
  if (g.polys.length + list.length > MAXP) { g.polys = g.polys.concat(list); compactPolys(g); }
  else for (const p of list) g.polys.push(p);
}
function refreshGrove(g) {
  unrasterize(g);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, A = 0, cx = 0, cy = 0;
  for (const p of g.polys) {
    const b = polyBox(p), a = polyArea(p);
    minX = Math.min(minX, b.minX); minY = Math.min(minY, b.minY); maxX = Math.max(maxX, b.maxX); maxY = Math.max(maxY, b.maxY);
    let px = 0, py = 0;
    for (const q of p) { px += q.x; py += q.y; }
    cx += (px / p.length) * a; cy += (py / p.length) * a; A += a;
  }
  g.minX = minX; g.minY = minY; g.maxX = maxX; g.maxY = maxY;
  g.cx = cx / (A || 1); g.cy = cy / (A || 1); g.A = A; g.R = Math.sqrt(A / Math.PI);
  rasterize(g);
  g.area = g.cells.length;
  g.cv = null; g.mergeN = (g.mergeN || 0) + 1;
  springCheck(g);
}
function addSlots(g, poly) {
  const b = polyBox(poly);
  for (let gx = Math.floor(b.minX / SLOT); gx <= Math.floor(b.maxX / SLOT); gx++) {
    for (let gy = Math.floor(b.minY / SLOT); gy <= Math.floor(b.maxY / SLOT); gy++) {
      const k = nkey(gx, gy);
      if (g.slotKeys.has(k)) continue;
      const x = (gx + 0.2 + 0.6 * hash2(gx, gy, 51)) * SLOT, y = (gy + 0.2 + 0.6 * hash2(gx, gy, 52)) * SLOT;
      if (!inPoly(x, y, poly)) continue;
      g.slotKeys.add(k);
      g.slots.push({ pl: 1, x, y, e: null, tier: 0, prev: 0, born: 0, rank: hash2(gx + g.id * 13, gy, 53), big: false, ph: hash2(gx, gy, 54) * TAU, k: 0 });
    }
  }
}
function newGrove() {
  const g = {
    id: G.nextGrove++, polys: [], cells: [], slots: [], slotKeys: new Set(), ess: { bloom: 0, glow: 0, thorn: 0, spore: 0, root: 0 }, sh: {},
    life: 0, stage: 0, heart: 0, ancient: false, born: G.t, kind: 'bloom', cv: null, spread: 0, animals: 0, nextAnimalT: 0, perfect: false,
    zapT: 1, sporeT: 1.5, thornT: 0.5, acornT: 1, sigT: 12, slowMul: 0.85, shelter: 0, pow: 0, seen: false, gifts: 0,
    lv: 1, blds: [], bowT: 1, spring: false,
  };
  G.groves.push(g);
  G.groveById.set(g.id, g);
  if (G.run && G.state !== 'menu') G.run.groves++;
  return g;
}
function removeGrove(g) {
  unrasterize(g);
  const i = G.groves.indexOf(g);
  if (i >= 0) G.groves.splice(i, 1);
  G.groveById.delete(g.id);
  for (const o of G.groves) if (o.maxX > g.minX && o.minX < g.maxX && o.maxY > g.minY && o.minY < g.maxY) rasterize(o, false);
  for (const a of G.wild) if (a.home === g.id) a.home = 0;
}
function absorb(g, o) {
  addPolys(g, o.polys);
  for (const s of o.slots) { const k = nkey(Math.floor(s.x / SLOT), Math.floor(s.y / SLOT)); if (!g.slotKeys.has(k)) { g.slotKeys.add(k); g.slots.push(s); } }
  for (const e of ESS) g.ess[e] += o.ess[e];
  g.life += o.life; g.heart += o.heart; g.perfect = g.perfect || o.perfect;
  g.gifts += o.gifts;
  for (const a of G.wild) if (a.home === o.id) a.home = g.id;
  for (const e of G.elves) if (e.home === o.id) e.home = g.id;
  if (o.blds && o.blds.length) { g.blds = (g.blds || []).concat(o.blds); for (const b of o.blds) b.gid = g.id; }
  removeGrove(o);
}
// after a grove changes shape, any grove it now mostly covers becomes part of it
function settleOverlaps(g) {
  let n = 0;
  for (const o of G.groves.slice()) {
    if (o === g || !G.groveById.has(o.id) || !G.groveById.has(g.id)) continue;
    if (o.maxX < g.minX || o.minX > g.maxX || o.maxY < g.minY || o.minY > g.maxY) continue;
    let own = 0;
    for (const k of o.cells) if (NMAP.get(k) === o.id) own++;
    if (own === 0 || own < o.cells.length * 0.5) { absorb(g, o); n++; }
  }
  if (n) refreshGrove(g);
  return n;
}
// groves that overlap the given cells by a quarter or more
function overlapping(cells, exclude) {
  const hits = new Map();
  for (const k of cells) { const id = NMAP.get(k); if (id && id !== exclude) hits.set(id, (hits.get(id) || 0) + 1); }
  const out = [];
  for (const [id, n] of hits) { const o = G.groveById.get(id); if (o && n >= 0.25 * Math.min(cells.length, Math.max(1, o.area))) out.push(o); }
  return out;
}

// ---- planting: a closed loop seeds a grove (or grows the one it covers) ----
function tip(k, text, life) {
  if (G.quiet || G.testMode || G.state !== 'play' || Save.d.tips[k] || G.tg) return;   // in the practice night Kyu says these things herself
  Save.d.tips[k] = 1;
  Save.write();
  addMsg(text, life || 3.6);
}
function plantLoop(poly, A, perfect, acc) {
  catchNightBugs(poly);
  let gp = simplifyPoly(poly, 40), b = polyBox(gp);
  const cells = [];
  polyCells(gp, b.minX, b.minY, b.maxX, b.maxY, (k) => cells.push(k));
  if (cells.length < 2) {
    // a loop too thin to cover any ground (squeezed along the gloom wall, say) plants a small round meadow at its middle
    let cx = 0, cy = 0;
    for (const q of gp) { cx += q.x; cy += q.y; }
    cx /= gp.length; cy /= gp.length;
    const r = clamp(Math.sqrt(A / Math.PI), 26, 60);
    gp = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; gp.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }); }
    b = polyBox(gp); cells.length = 0;
    polyCells(gp, b.minX, b.minY, b.maxX, b.maxY, (k) => cells.push(k));
  }
  const over = overlapping(cells, 0);
  let g, joined = 0;
  if (!over.length) { g = newGrove(); g.seedStorm = !!(G.wcMod && G.wcMod.seed && G.state === 'play'); }
  else {
    over.sort((p, q) => q.life - p.life);
    g = over[0];
    for (let i = 1; i < over.length; i++) { absorb(g, over[i]); joined++; }
  }
  let inside = 0;
  for (const k of cells) if (NMAP.get(k) === g.id) inside++;
  if (!g.polys.length || inside < cells.length * 0.9) { addPolys(g, [gp]); addSlots(g, gp); }
  refreshGrove(g);
  joined += settleOverlaps(g);
  g.perfect = g.perfect || perfect;
  const before = g.stage;
  const lw = G.state === 'menu' ? 6 : 2;
  for (const c of acc) feed(g, c.e, c.w * lw, c.x, c.y, c.heart, true);
  if (perfect) feed(g, null, 2, g.cx, g.cy, 0, true);
  if (g.seedStorm) { g.seedStorm = false; const nx = STAGE_AT[g.stage + 1]; if (nx) feed(g, pickTop(g), nx - g.life + 0.5, g.cx, g.cy, 0, true); }
  g.kind = groveKindOf(g);
  applyTiers(g, true);
  if (!G.testMode && G.state === 'play') {
    if (joined) { addText(g.cx, g.cy + 26, 'Groves joined!', '#b8f5a0', 16, true); G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: g.R * 1.6, life: 0.8, max: 0.8, col: '#b8f5a0' }); }
    else if (over.length && g.stage === before) addText(g.cx, g.cy + 26, 'Grove fed +' + Math.round(acc.reduce((a, c) => a + c.w * 2, 0)), '#b8f5a0', 13, false);
  }
  if (G.groves.length > GROVE_CAP && G.state === 'play') g = trimGroves(g);
  tip('plant', 'Your loop planted a meadow! Gloom that falls inside it makes it grow.', 4.2);
  return g;
}
// too many groves: fold the new one into a grove it nearly touches; failing that, retire the weakest
// grove that is off screen. A grove you can see is never removed.
function trimGroves(keep) {
  let near = null, nd = 140;
  for (const o of G.groves) { if (o === keep) continue; const d = Math.hypot(o.cx - keep.cx, o.cy - keep.cy) - o.R - keep.R; if (d < nd) { nd = d; near = o; } }
  if (near) {
    absorb(near, keep); refreshGrove(near); applyTiers(near, true);
    if (!G.testMode && G.state === 'play') addText(near.cx, near.cy + 26, 'Groves joined!', '#b8f5a0', 16, true);
    return near;
  }
  const p = G.player;
  let worst = null, ws = Infinity;
  for (const o of G.groves) {
    if (o === keep || groveOnScreen(o)) continue;
    const d = Math.hypot(o.cx - p.x, o.cy - p.y), sc = o.life - d * 0.05;
    if (sc < ws) { ws = sc; worst = o; }
  }
  if (worst) removeGrove(worst);
  return keep;
}
function groveOnScreen(o) { const c = G.cam, w = (G.vw || 900) / 2 + 60, h = (G.vh || 600) / 2 + 60; return !(o.maxX < c.x - w || o.minX > c.x + w || o.maxY < c.y - h || o.minY > c.y + h); }
function pickEss(g) {
  const s = shares(g);
  let u = rnd();
  for (const e of ESS) { u -= s[e]; if (u <= 0) return e; }
  return 'bloom';
}
// a fallen gloomling plants its kind of seed where it fell
function plantSlot(g, x, y, e) {
  let best = null, bd = 70 * 70;
  for (const s of g.slots) {
    if (s.ek) continue;
    const dx = s.x - x, dy = s.y - y, d2 = dx * dx + dy * dy;
    if (d2 < bd) { bd = d2; best = s; }
  }
  if (!best) return;
  best.ek = true;
  if (best.e !== e && best.tier > 0) { best.prev = 0; best.born = G.t; }
  best.e = e;
}
function growMul(g) { if (G.state === 'hub') return 1; return realmGrowK() * (G.stats ? G.stats.grow : 1) * (g.kind === 'spore+root' ? 1.5 : 1) * (G.loopMode === 'snare' ? 1.5 : 1) * (g.spring ? 1.3 : 1); }
function feed(g, e, w, x, y, heart, quiet) {
  if (!g) return;
  const amt = w * growMul(g);
  g.life += amt;
  if (!quiet || G.loopMode === 'snare') g.surge = Math.min(1, (g.surge || 0) + w * (G.loopMode === 'snare' ? 0.05 : 0.025));
  if (e) { g.ess[e] += amt; plantSlot(g, x, y, e); }
  if (heart) g.heart += heart;
  if (G.state === 'play' && !G.testMode && !quiet && G.parts.length < 560) {
    const col = e ? ESSENCE[e].col : '#ffe28a', dx = g.cx - x, dy = g.cy - y, l = Math.hypot(dx, dy) || 1;
    G.parts.push({ x, y, vx: dx / l * 60, vy: dy / l * 60 - 20, life: 0.6, max: 0.6, sz: 2.6, col, glow: true, drag: 1.5 });
  }
  const ns = stageFor(g.life);
  if (ns > g.stage) stageUp(g, ns);
  else if (g.stage >= 3) spreadCheck(g);
  levelCheck(g);
  if (heart && g.stage >= 3 && !g.ancient) makeAncient(g);
  if ((G.t * 4 | 0) !== (g.kindT | 0)) { g.kindT = G.t * 4 | 0; const k = groveKindOf(g); if (k !== g.kind) { g.kind = k; if (g.stage >= 2) discover(g); } }
}
function stageUp(g, ns) {
  g.stage = ns;
  g.kind = groveKindOf(g);
  g.cv = null;
  applyTiers(g, true);
  const r = G.run, menu = G.state === 'menu';
  if (r && !menu && ns > r.bestStage) { r.bestStage = ns; (r.stageT || (r.stageT = {}))[ns] = Math.round(G.t); }
  if (ns >= 3 && r && !menu) r.wildwoods++;
  // every grove earns a totem when it first becomes a Wildwood, and one more at each stage after
  if (ns >= 3 && !menu && totemsOn() && ns > (g.tStage || 2)) { const n = ns - Math.max(2, g.tStage || 2); g.tStage = ns; gainTotem(n, g); }
  if (g.heart && ns >= 3) makeAncient(g);
  if (ns >= 2) discover(g);
  if (ns >= 4) { spreadCheck(g); planVillage(g); syncElves(g); }
  if (ns >= 1) tip('grow', 'Each kind of gloom grows something different. Mix them to discover new groves!', 4);
  g.nextAnimalT = Math.min(g.nextAnimalT, G.t + 1.2);
  if (!G.testMode) {
    const col = ESSENCE[pickTop(g)].col;
    G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: g.R * 1.5 + 30, life: 0.9, max: 0.9, col });
    if (!menu) {
      addText(g.cx, g.cy - 14, STAGES[ns] + '!'.repeat(Math.min(3, ns)), ns >= 3 ? '#ffe28a' : '#b8f5a0', 15 + Math.min(4, ns) * 3, true);
      if (ns === 5) addMsg('Elves move into your forest!', 2.8, true);
      else if (ns === 8) addMsg('A World Tree rises!', 3, true);
      else if (ns >= 4) addMsg('Your forest becomes ' + (ns === 4 ? 'an ' : 'an ') + STAGES[ns] + '!', 2.4, true);
      for (let i = 0; i < 10 + ns * 6 && G.parts.length < 580; i++) {
        const s = g.slots[(i * 7) % Math.max(1, g.slots.length)] || g, a = rnd() * TAU, sp = 30 + rnd() * 60;
        G.parts.push({ x: s.x, y: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.8, max: 0.8, sz: 2.5, col: i % 2 ? '#b8f5a0' : col, glow: true, drag: 2 });
      }
      if (ns >= 3) shake(4);
    }
    Snd.play('grow', ns);
  }
}
function pickTop(g) { const s = shares(g); let a = 'bloom'; for (const e of ESS) if (s[e] > s[a]) a = e; return a; }
function makeAncient(g) {
  if (g.ancient) return;
  g.ancient = true;
  g.cv = null;
  g.nextAnimalT = Math.min(g.nextAnimalT, G.t + 1);
  if (G.state === 'play' && !G.testMode) { addMsg('An Ancient ' + GROVES[g.kind].name + ' awakens!', 2.6, true); G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: g.R * 2, life: 1.1, max: 1.1, col: '#ffffff' }); }
}
const spreadAt = (n) => (n <= 5 ? STAGE_AT[3] + 45 * n : STAGE_AT[Math.min(8, n - 1)]);
function spreadCheck(g) {
  if (g.spread >= 9 || g.R > 380 || g.life < spreadAt(g.spread + 1)) return;
  while (g.spread < 9 && g.R <= 380 && g.life >= spreadAt(g.spread + 1)) spreadOnce(g);
}
function spreadOnce(g) {
  g.spread++;
  for (const p of g.polys) for (const q of p) { q.x = g.cx + (q.x - g.cx) * 1.07; q.y = g.cy + (q.y - g.cy) * 1.07; }
  for (const p of g.polys) addSlots(g, p);
  refreshGrove(g);
  // a spreading wildwood swallows groves it now covers
  const over = { length: settleOverlaps(g) };
  applyTiers(g, true);
  if (G.state === 'play' && !G.testMode) { addText(g.cx, g.cy - 30, over.length ? 'The wildwood swallows a grove!' : 'The wildwood spreads', '#b8f5a0', 14, true); G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: g.R * 1.3, life: 0.9, max: 0.9, col: '#b8f5a0' }); }
}
function slotTier(g, s) {
  switch (g.stage) {
    case 0: return 0;
    case 1: return s.rank < 0.3 ? 1 : 0;
    case 2: return s.rank < 0.3 ? 2 : s.rank < 0.62 ? 1 : 0;
    default: return s.big ? 3 : s.rank < 0.52 ? 2 : s.rank < 0.8 ? 1 : 0;
  }
}
function applyTiers(g, wave) {
  if (g.stage >= 3) {
    const want = clamp(Math.round(g.A / Math.max(4200, 9000 - 1100 * (g.stage - 3))), 1, 14);
    let n = 0;
    for (const s of g.slots) if (s.big) n++;
    if (n < want) {
      const order = g.slots.filter((s) => !s.big).sort((a, b) => Math.hypot(a.x - g.cx, a.y - g.cy) - Math.hypot(b.x - g.cx, b.y - g.cy));
      for (const s of order) {
        if (n >= want) break;
        if (g.slots.some((o) => o.big && (o.x - s.x) ** 2 + (o.y - s.y) ** 2 < 70 * 70)) continue;
        s.big = true; n++;
      }
    }
  }
  const r = G.run, menu = G.state === 'menu';
  for (const s of g.slots) {
    const nt = slotTier(g, s);
    if (nt <= s.tier) continue;
    if (s.tier === 0) { if (!s.e) s.e = pickEss(g); if (r && !menu) r.trees++; }
    s.prev = s.tier;
    s.tier = nt;
    s.born = G.t + (wave ? Math.min(0.9, Math.hypot(s.x - g.cx, s.y - g.cy) / Math.max(40, g.R) * 0.6) : 0);
  }
}
function discover(g) {
  if (G.state === 'menu' || G.state === 'visit' || (!G.run && G.state !== 'hub')) return;
  const gd = Save.d.guide.g, k = g.kind;
  if (g.seenKind === k) return;
  g.seenKind = k;
  const first = !gd[k];
  gd[k] = (gd[k] || 0) + 1;
  if (first) {
    if (G.run && G.state === 'play') { G.run.coins += 25; G.run.found.push(k); } else Save.d.petals += 25;
    if (!G.testMode) UI.discoverToast(k);
    Save.write();
  }
}

// ---- grove powers ----
const NO_EB = { bloom: 1, glow: 1, thorn: 1, spore: 1, root: 1 };
function groveDS() { return 0.6 + 0.4 * hpScale(rt()); }
function updateGroves(dt) {
  const p = G.player, S = G.stats;
  G.pg = groveAt(p.x, p.y);
  if (!G.groves.length) return;
  const far = Math.hypot(G.vw, G.vh) * 0.5 + 260, DS = groveDS();
  G.src = 'grove';
  for (let gi = G.groves.length - 1; gi >= 0; gi--) {
    const g = G.groves[gi];
    if (!g) continue;
    const s = shares(g), k = g.kind;
    if (g.surge > 0) g.surge = Math.max(0, g.surge - dt * 0.07);
    const P = stagePow(g) * (g.ancient ? 1.25 : 1) * (S ? S.grovePow : 1) * (1 + 0.08 * Math.min(4, g.animals)) * (1 + 0.8 * (g.surge || 0)) * (G.loopMode === 'snare' ? 1.15 : 1);
    g.pow = P;
    g.slowMul = 1 - Math.min(0.62, 0.12 + 0.36 * s.thorn * P * (k === 'thorn' ? 1.2 : k === 'bloom+thorn' ? 1.3 : 1));
    g.shelter = Math.min(0.5, 0.3 * s.root * Math.min(1.3, P) * (k === 'thorn+root' ? 2 : 1));
    if (Math.hypot(g.cx - p.x, g.cy - p.y) - g.R > far) continue;
    if (G.state !== 'play') continue;
    const EB = G.essB || NO_EB;
    if (G.pg === g && s.bloom > 0.02 && p.hp < S.maxHp) p.hp = Math.min(S.maxHp, p.hp + 0.95 * EB.bloom * s.bloom * P * (k === 'bloom' ? 1.3 : k === 'bloom+thorn' ? 1.5 : 1) * (G.land === 'desert' ? 1.25 : 1) * (S.healMul || 1) * dt);
    if (g.stage >= 1 && hasUnique('u_heartbow')) {
      g.bowT -= dt;
      if (g.bowT <= 0) {
        g.bowT = 1.5 / (0.5 + 0.22 * Math.min(8, g.stage));
        const t = groveTarget(g, 160);
        if (t) { const src = g.slots.length ? g.slots[ri(0, g.slots.length - 1)] : g, sx = src.x, sy = src.y - 24, dx = t.x - sx, dy = t.y - sy, l = Math.hypot(dx, dy) || 1; G.projs.push({ k: 'earrow', x: sx, y: sy, vx: dx / l * 500, vy: dy / l * 500, r: 6, dmg: 13 * DS * P, pierce: 1, life: 1, hit: new Set(), home: null, ang: Math.atan2(dy, dx), col: '#ffe28a', src: 'heartbow' }); }
        else g.bowT = 0.4;
      }
    }
    if (s.glow > 0.05) {
      g.zapT -= dt;
      if (g.zapT <= 0) {
        g.zapT = 1.5 / (0.3 + s.glow * P);
        const t = groveTarget(g, 70);
        if (t) {
          const src = slotOf(g, 'glow') || g;
          zapFrom(src.x, src.y - 18, t, 15 * EB.glow * DS * (0.4 + s.glow) * P, k === 'glow+thorn');
          if (k === 'glow' && !t.dead) { const t2 = groveTarget(g, 90, t); if (t2) zapFrom(t.x, t.y, t2, 15 * DS * (0.4 + s.glow) * P * 0.7, false); }
        } else g.zapT = 0.3;
      }
    }
    if (s.spore > 0.05) {
      g.sporeT -= dt;
      if (g.sporeT <= 0) {
        g.sporeT = 2.2 / (0.3 + s.spore * P);
        const t = groveTarget(g, 0);
        if (t) {
          const rad = 44 * (k === 'spore' ? 1.3 : 1) * (0.8 + 0.2 * P), dmg = 20 * EB.spore * DS * (0.4 + s.spore) * P;
          eachNear(t.x, t.y, rad, (e) => { dealDamage(e, dmg, 0, 0, 0, true); });
          if (G.fx.length < 150) G.fx.push({ k: 'spore', x: t.x, y: t.y, r: rad, life: 0.6, max: 0.6 });
          if (k === 'bloom+spore' && G.pg === g) p.hp = Math.min(S.maxHp, p.hp + 2.5 * P);
          if (k === 'glow+spore') for (let i = 0; i < 2; i++) { const t2 = groveTarget(g, 80, t); if (t2) zapFrom(t.x, t.y, t2, dmg * 0.5, false); }
          Snd.play('spore');
        } else g.sporeT = 0.4;
      }
    }
    if (s.thorn > 0.05) {
      g.thornT -= dt;
      if (g.thornT <= 0) {
        g.thornT = 0.7;
        const dmg = 5 * EB.thorn * DS * (0.4 + s.thorn) * P * (k === 'thorn+spore' ? 2 : 1);
        eachNear(g.cx, g.cy, g.R * 1.35 + 20, (e) => { if (!e.boss && groveAt(e.x, e.y) === g) dealDamage(e, dmg, 0, 0, 0, true, true); });
      }
    }
    if (s.root > 0.05 && g.stage >= 1) {
      g.acornT -= dt;
      if (g.acornT <= 0) {
        g.acornT = 1.7 / (0.3 + s.root * P);
        const t = groveTarget(g, 170);
        if (t) {
          const src = slotOf(g, 'root') || g, sx = src.x, sy = src.y - 26, dx = t.x - sx, dy = t.y - sy, l = Math.hypot(dx, dy) || 1, spirit = k === 'glow+root';
          G.projs.push({ k: 'acorn', x: sx, y: sy, vx: dx / l * 260, vy: dy / l * 260, r: spirit ? 8 : 6, dmg: 18 * EB.root * DS * (0.4 + s.root) * P * (k === 'root' ? 1.3 : 1), life: 1.4, hit: new Set(), pierce: spirit ? 2 : 0, home: spirit ? t : null, rot: 0, spirit });
        } else g.acornT = 0.4;
      }
    }
    if (k === 'bloom+glow' || k === 'bloom+root') {
      g.sigT -= dt;
      if (g.sigT <= 0) {
        g.sigT = k === 'bloom+glow' ? 14 : 16;
        const sl = g.slots.length ? g.slots[ri(0, g.slots.length - 1)] : g;
        if (k === 'bloom+glow') spawnPick('coin', sl.x, sl.y);
        else if (p.hp < S.maxHp * 0.9) spawnPick('berry', sl.x, sl.y);
        else dropGem(sl.x, sl.y, 4 + g.stage * 2);
      }
    }
  }
}
function slotOf(g, e) {
  const n = g.slots.length;
  if (!n) return null;
  const o = ri(0, n - 1);
  for (let i = 0; i < n; i++) { const s = g.slots[(o + i) % n]; if (s.e === e && s.tier > 0) return s; }
  return null;
}
// a random gloomling inside the grove (or within `reach` of its edge)
const _gt = [];
function groveTarget(g, reach, not) {
  _gt.length = 0;
  eachNear(g.cx, g.cy, g.R * 1.3 + reach, (e) => {
    if (e === not || e.demo) return;
    if (reach <= 0 && groveAt(e.x, e.y) !== g) return;
    _gt.push(e);
    if (_gt.length >= 12) return true;
  });
  return _gt.length ? _gt[ri(0, _gt.length - 1)] : null;
}
function zapFrom(x, y, e, dmg, slow) {
  if (G.fx.length < 150) G.fx.push({ k: 'arc', x, y, x2: e.x, y2: e.y, life: 0.22, max: 0.22, seed: rnd() * 1e6 | 0 });
  if (slow && !e.boss) { e.slowT = G.t + 1.5; e.slow = 0.5; }
  dealDamage(e, dmg, 0, 0, 0, true);
  Snd.play('zap');
}

// ---- wildlife ----
function spawnAnimal(g, sp) {
  const s = g.slots.length ? g.slots[ri(0, g.slots.length - 1)] : g, d = WILDLIFE[sp];
  const a = { an: 1, id: G.nextId++, sp, d, x: s.x, y: s.y, home: g.id, tx: s.x, ty: s.y, t: 0, state: 'wander', carrier: null, face: 1, ph: rnd() * TAU, hop: 0, born: G.t, giftT: rr(14, 22), fear: 0, gone: 0 };
  G.wild.push(a);
  g.animals++;
  const menu = G.state === 'menu';
  if (!menu && G.run) {
    const gw = Save.d.guide.w, first = !gw[sp];
    gw[sp] = (gw[sp] || 0) + 1;
    if (sp === 'stag') { G.run.stags++; spawnPick('chest', a.x, a.y); }
    if (!G.testMode) {
      if (first) { UI.wildToast(sp); Save.write(); }
      if (G.run.met++ === 0 && Save.d.stats.runs < 6) addMsg('A ' + d.name.toLowerCase() + ' moved into your grove! Keep Gloomhounds away from it.', 3.4);
      else addText(a.x, a.y - 18, d.name + ' moved in!', '#ffd0e6', 12, false);
      for (let i = 0; i < 6 && G.parts.length < 580; i++) G.parts.push({ x: a.x, y: a.y - 6, vx: rr(-30, 30), vy: rr(-60, -20), life: 0.7, max: 0.7, sz: 2.4, col: '#ff9cc8', glow: true, drag: 2 });
      Snd.play('chirp');
    }
  }
  return a;
}
function wantAnimals(g) { if (g.wg) return Math.min(16, 2 + 2 * g.stage);   // Moonwell groves hold far more
  return [0, 1, 2, 3][Math.min(3, g.stage)] + (g.stage >= 5 ? 1 : 0) + (g.ancient ? 1 : 0); }
function speciesFor(g) {
  if (g.ancient && !G.wild.some((a) => a.sp === 'stag' && a.home === g.id)) return 'stag';
  return faunaFor(pickEss(g), realmOf(g));
}
function updateWild(dt) {
  const p = G.player, menu = G.state === 'menu';
  for (const g of G.groves) g.animals = 0;
  for (const a of G.wild) { const g = a.home && G.groveById.get(a.home); if (g) g.animals++; }
  const home = G.state === 'hub' || G.state === 'visit';
  if (!home && G.wild.length < (menu ? 4 : WILD_CAP)) {
    for (const g of G.groves) {
      if (g.animals >= wantAnimals(g) || G.t < g.nextAnimalT) continue;
      g.nextAnimalT = G.t + rr(3, 5);
      spawnAnimal(g, speciesFor(g));
      break;
    }
  }
  let free = 0;
  for (let i = G.wild.length - 1; i >= 0; i--) {
    const a = G.wild[i];
    if (home && !shown(a)) continue;
    a.hop += dt;
    if (a.state === 'carried') {
      const h = a.carrier;
      if (!h || h.dead) { a.state = 'wander'; a.carrier = null; a.fear = 2; continue; }
      a.x = h.x + h.face * h.r * 0.9; a.y = h.y + 2; a.face = -h.face;
      continue;
    }
    free++;
    let g = a.home ? G.groveById.get(a.home) : null;
    // in the night an animal adopts whatever grove it wanders into; at home everyone keeps the home they were given
    if (!g && !a.wait && !home) { g = groveAt(a.x, a.y); if (g) a.home = g.id; }
    if (!g && home) { a.gone = 0; if (!a.arriving && (a.t <= 0 || Math.hypot(a.tx - a.x, a.ty - a.y) < 4)) { a.t = rr(3, 6); const q = gateSpot(); a.tx = q.tx; a.ty = q.ty; } }
    else if (!g && a.fr) a.gone = 0;
    else if (!g) {
      a.gone += dt;
      if (a.gone > 4) { removeAt(G.wild, i); if (!G.testMode) burst(a.x, a.y, 6, '#ffd0e6', 60, 0.5); continue; }
    } else a.gone = 0;
    // flee from nearby gloom, toward the fox if it is close or the warden calls
    let fx = 0, fy = 0, threat = 0;
    eachNear(a.x, a.y, 74, (e, dx, dy) => {
      if (e.demo) return;
      const d = Math.hypot(dx, dy) || 1, w = (e.d.hunter ? 2.5 : 1) / d;
      fx -= dx * w; fy -= dy * w; threat++;
    });
    let sp = a.d.spd, mx = 0, my = 0;
    if (threat || a.fear > 0) {
      if (threat) a.fear = 1.2; else a.fear -= dt;
      const pd = Math.hypot(p.x - a.x, p.y - a.y) || 1, toward = !menu && (pd < 280 || (G.stats && G.stats.warden > 0)) ? 1.6 : 0;
      mx = fx * 40 + (p.x - a.x) / pd * toward; my = fy * 40 + (p.y - a.y) / pd * toward;
      if (!toward && g) { const gd = Math.hypot(g.cx - a.x, g.cy - a.y) || 1; mx += (g.cx - a.x) / gd * 0.6; my += (g.cy - a.y) / gd * 0.6; }
      sp *= 1.25;
    } else if (g || home) {
      a.t -= dt;
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if ((a.t <= 0 && !a.arriving) || d < 4) {   // an animal on its way in keeps to where it is going
        a.t = rr(2.5, 5.5);
        const s = g ? (g.slots.length ? g.slots[ri(0, g.slots.length - 1)] : g) : poolSide();
        a.tx = s.x + rr(-8, 8); a.ty = s.y + rr(-8, 8);
        if (rnd() < 0.35) a.t += 1.5;
      }
      if (d > 4 && (a.t < 4.6 || a.homing || a.arriving)) { mx = dx / d; my = dy / d; sp *= (a.sp === 'snail' ? 0.7 : 0.45) * (a.homing || a.arriving ? 2.6 : 1); }   // arriving: it runs in
    }
    // at home, an animal you walk up to stops to look at you, and holds still while you visit
    if (home && !a.arriving && !a.homing && !threat && !(a.gather > G.t)) { const pd = Math.hypot(p.x - a.x, p.y - a.y), v = G.hub && G.hub.visit; if ((v && v.ent === a) || pd < 58) { mx = 0; my = 0; a.face = p.x > a.x ? 1 : -1; if (a.t < 1) a.t = 1; } }
    const ml = Math.hypot(mx, my);
    if (ml > 0.01) { a.x += mx / ml * sp * dt; a.y += my / ml * sp * dt; if (Math.abs(mx) > 0.05) a.face = mx > 0 ? 1 : -1; a.moving = true; } else a.moving = false;
    // gifts
    if (!menu && !home && g) {
      a.giftT -= dt;
      if (a.giftT <= 0) {
        a.giftT = rr(18, 28);
        const k = a.d.gift;
        if (k === 'gem') dropGem(a.x, a.y, 3 + g.stage * 2);
        else if (k === 'coin') spawnPick('coin', a.x, a.y);
        else if (k === 'berry') { if (p.hp < G.stats.maxHp * 0.85) spawnPick('berry', a.x, a.y); else dropGem(a.x, a.y, 6); }
        else { spawnPick('coin', a.x, a.y); spawnPick('coin', a.x + 6, a.y); dropGem(a.x, a.y, 12); }
        g.gifts++;
        if (!G.testMode && inView(a.x, a.y, 0)) { addText(a.x, a.y - 16, 'gift!', '#ffd0e6', 11, false); }
      }
    }
  }
  G.kin = (1 + 0.02 * Math.min(15, free)) * (G.homeKin || 1);
  if (!menu && !home) houndDirector(dt);
}
function houndDirector(dt) {
  if (!G.wild.length || rt() < NT(75) || (G.won && !G.endless)) return;
  G.houndT -= dt;
  if (G.houndT > 0) return;
  const free = G.wild.filter((a) => a.state !== 'carried').length;
  G.houndT = Math.max(9, 30 - 1.6 * free) * rr(0.8, 1.2);
  if (!free) return;
  const n = 1 + (rt() > NT(330) ? 1 : 0) + (rt() > DAWN ? 1 : 0);
  for (let i = 0; i < n; i++) {
    if (G.enemies.length >= ENEMY_CAP) break;
    const pos = spawnPos();
    spawnEnemy('hound', pos.x + rr(-20, 20), pos.y + rr(-20, 20));
  }
  if (!G.testMode && !G.run.houndTip) { G.run.houndTip = 1; addMsg('Gloomhounds are hunting your wildlife!', 2.6); Snd.play('howl'); }
}
// hunter AI: chase the nearest animal, grab it, and run off into the dark.
// A hound with an animal tires as it runs, and gives up only after CARRY_T seconds (or if you are very far away),
// so you have time to see where it went and catch it.
const CARRY_T = 18;
function hunterMove(e, dt, sp, despawn) {
  const p = G.player;
  if (G.hush) sp *= 0.8;
  if (e.carry) {
    let dx = e.x - p.x, dy = e.y - p.y;
    let d = Math.hypot(dx, dy) || 1;
    e.carryT += dt;
    const run = Math.hypot(e.x - e.gx, e.y - e.gy);
    if (e.carryT > CARRY_T || d > despawn * 2.4) { loseAnimal(e); return null; }
    if (d > 520) { dx = e.x - e.gx; dy = e.y - e.gy; d = Math.hypot(dx, dy) || 1; }
    dx /= d; dy /= d;
    // near the gloom wall it runs along it, never out past it where you can't follow
    if (G.area) {
      const k = areaK(e.x, e.y, 0);
      if (k > 0.82) {
        let ox = e.x / (G.area.rx * G.area.rx), oy = e.y / (G.area.ry * G.area.ry); const ol = Math.hypot(ox, oy) || 1; ox /= ol; oy /= ol;
        const out = dx * ox + dy * oy; if (out > 0) { dx -= ox * out; dy -= oy * out; }
        const pull = Math.min(1, (k - 0.82) * 6); dx -= ox * pull; dy -= oy * pull;
        const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      }
    }
    const w = Math.sin(G.t * 3 + e.ph) * 0.35, tire = 0.62 - 0.2 * Math.min(1, e.carryT / CARRY_T);
    return [(dx - dy * w) * sp * tire, (dy + dx * w) * sp * tire];
  }
  let a = e.prey;
  if (!a || a.state === 'carried' || !G.wild.includes(a)) {
    a = null; let bd = 1500 * 1500;
    for (const o of G.wild) { if (o.state === 'carried') continue; const d2 = (o.x - e.x) ** 2 + (o.y - e.y) ** 2; if (d2 < bd) { bd = d2; a = o; } }
    e.prey = a;
  }
  if (!a) return null;
  const dx = a.x - e.x, dy = a.y - e.y, d = Math.hypot(dx, dy) || 1;
  if (d < e.r + a.d.r + 3) {
    a.state = 'carried'; a.carrier = e; e.carry = a; e.carryT = 0; e.prey = null; e.gx = a.x - dx / d * 20; e.gy = a.y - dy / d * 20;
    if (G.state === 'play' && !G.testMode) {
      G.run.grabs = (G.run.grabs || 0) + 1;
      addMsg('A Gloomhound grabbed your ' + a.d.name.toLowerCase() + '! Follow the pink arrow and catch it', 3, true);
      addText(e.x, e.y - 24, 'Help!', '#ff8fab', 15, true);
      G.grabFlash = 1;
      Snd.play('howl');
    }
    return [0, 0];
  }
  return [dx / d * sp, dy / d * sp];
}
function loseAnimal(e) {
  const a = e.carry;
  e.carry = null; e.dead = true;
  const i = G.wild.indexOf(a);
  if (i >= 0) removeAt(G.wild, i);
  if (G.run) G.run.lost++;
  const g = a && G.groveById.get(a.home);
  if (g) g.nextAnimalT = G.t + 25;
  if (!G.testMode && a && G.run && G.run.lost <= 2) addMsg('The ' + a.d.name.toLowerCase() + ' was carried into the dark…', 2.4);
}
function rescueAnimal(e) {
  const a = e.carry;
  e.carry = null;
  if (!a) return;
  a.state = 'wander'; a.carrier = null; a.fear = 1.5;
  if (G.run) G.run.rescued++;
  dropGem(a.x, a.y, 6);
  spawnPick('coin', a.x, a.y);
  if (!G.testMode) {
    addText(a.x, a.y - 22, 'Rescued!', '#ffe28a', 17, true);
    for (let i = 0; i < 10 && G.parts.length < 580; i++) G.parts.push({ x: a.x, y: a.y - 6, vx: rr(-50, 50), vy: rr(-80, -20), life: 0.8, max: 0.8, sz: 2.6, col: '#ff9cc8', glow: true, drag: 2 });
    Snd.play('rescue');
  }
}
