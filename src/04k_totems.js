// ---------- totems: gloom-free pockets, deep gloom, withering groves, and forest measured in square meters ----------
// Every night starts in a small clearing around your lantern; the rest of the land lies under deep gloom. You can only
// plant groves in gloom-free pockets. Each totem you place opens a pocket that slowly widens. The gloom hunts totems,
// and if one falls its pocket closes, and the groves it sheltered wither stage by stage until another totem covers them.
// You start with one totem; each grove earns another when it first reaches Wildwood, and one more at every stage after.
const M_PER_PX = 0.1, M2_CELL = Math.round((NCELL * M_PER_PX) * (NCELL * M_PER_PX) * 100) / 100; // 5.76 m² a cell
const START_R = 280, TOTEM_R = 280, TOTEM_GROW = 40, TOTEM_MIN_D = 190, TOTEM_HELD_MAX = 6;
const WITHER_STAGE_T = 9, TOTEM_SHRINK_T = 16, TOTEM_PULSE = 2.2;
// milestones and the land's keepsake now go by forest area
const AREA_MARKS_M2 = [600, 1500, 3000, 5000, 8000];
const LAND_KS_M2 = [0, 500, 1400, 2600, 4200, 6500];
function fmtArea(m2) {
  m2 = Math.max(0, m2 || 0);
  if (m2 >= 1e12) return (m2 / 1e12).toFixed(m2 >= 1e13 ? 0 : 1) + ' million km²';
  if (m2 >= 1e6) { const k = m2 / 1e6; return (k >= 100 ? Math.round(k).toLocaleString('en-US') : k.toFixed(1)) + ' km²'; }
  if (m2 >= 10000) return (m2 / 10000).toFixed(m2 >= 100000 ? 0 : 1) + ' ha';
  return (m2 >= 1000 ? Math.round(m2 / 10) * 10 : Math.round(m2)).toLocaleString('en-US') + ' m²';
}
function totemsOn() { return !!G.run && !!G.area && !G.noTotems && (G.state === 'play' || G.state === 'pause' || G.state === 'levelup' || G.state === 'chest' || G.state === 'wild' || G.state === 'dying'); }
function startR() { return G.startR || START_R; }   // the starting clearing is wider when a head start came with you (04l_grow.js)
function resetTotems() { G.startR = 0; G.totems = []; G.totemsHeld = 1; G.totemId = 0; G.raidT = 34; G.deep = false; G.deepT = 0; G.pocketsC = null; }
// the pockets of light: the starting clearing, and one around every totem (a fallen totem's pocket shrinks away)
function pockets() {
  const out = [{ x: 0, y: 0, r: startR(), start: true }];
  for (const t of G.totems || []) if (t.r > 4) out.push(t);
  return out;
}
function pocketAt(x, y, m) {
  if (Math.hypot(x, y) <= startR() - (m || 0)) return true;
  for (const t of G.totems || []) if (t.r > 4 && Math.hypot(x - t.x, y - t.y) <= t.r - (m || 0)) return t;
  return null;
}
function inPocket(x, y, m) { return !totemsOn() || !!pocketAt(x, y, m); }

// ---- placing ----
function totemSpotOk(x, y) {
  if (!inArea(x, y, 40)) return 'Too close to the gloom wall';
  if (Math.hypot(x, y) < TOTEM_MIN_D * 0.8) return 'Too close to your starting clearing';
  for (const t of G.totems) if (!t.dead && Math.hypot(x - t.x, y - t.y) < TOTEM_MIN_D) return 'Too close to another totem';
  return null;
}
function placeTotem() {
  if (!totemsOn() || G.state !== 'play') return false;
  const p = G.player;
  if (!(G.totemsHeld > 0)) { if (!G.testMode) { addMsg('No totems left. Grow a grove into a Wildwood to earn another', 2.4); Snd.play('deny'); } return false; }
  const why = totemSpotOk(p.x, p.y);
  if (why) { if (!G.testMode) { addText(p.x, p.y - 40, why, '#ffb0a0', 13, false); Snd.play('deny'); } return false; }
  G.totemsHeld--;
  const max = totemMax();
  const t = { tm: 1, id: ++G.totemId, x: p.x, y: p.y + 2, hp: max, max, r: 40, rMax: TOTEM_R, born: G.t, dead: false, pulseT: 1.2, hurtT: -9, warnT: -99, ph: rnd() * TAU };
  G.totems.push(t);
  Save.d.stats.totemsAll = (Save.d.stats.totemsAll || 0) + 1;   // counted for the quest board
  G.run.totems = (G.run.totems || 0) + 1;
  if (!G.testMode) {
    burst(t.x, t.y - 30, 30, '#ffe7a8', 160, 0.9); G.fx.push({ k: 'ring', x: t.x, y: t.y, r: 140, life: 0.8, max: 0.8, col: '#ffe28a' });
    Snd.play('evolve'); shake(2);
    if (!(Save.d.tips || {}).totem) { tip('totem', 'Your totem pushes the gloom back. Plant groves in its light, and keep the gloom off it!', 5); }
  }
  return t;
}
// totems grow sturdier at every size, to match the gloom
function totemMax() { return Math.round((700 + 110 * nightMin(rt())) * Math.pow(SCALE_DMG, G.scale || 0)); }
function gainTotem(n, g) {
  const before = G.totemsHeld;
  G.totemsHeld = Math.min(TOTEM_HELD_MAX, G.totemsHeld + n);
  const got = G.totemsHeld - before;
  if (got > 0 && !G.testMode && G.state === 'play') {
    addMsg(got > 1 ? `Your forest grows: +${got} totems! Place one to push the gloom back` : 'Your forest grows: +1 totem! Place it to push the gloom back', 2.8, true);
    if (g) G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: g.R + 60, life: 0.9, max: 0.9, col: '#ffe28a' });
  }
}

// ---- each frame ----
function updateTotems(dt) {
  if (!totemsOn()) { G.deep = false; return; }
  const p = G.player;
  for (let i = G.totems.length - 1; i >= 0; i--) {
    const t = G.totems[i];
    if (t.dead) {
      // a fallen totem's light closes, and then it is gone
      t.r = Math.max(0, t.r - (t.rMax / TOTEM_SHRINK_T) * dt);
      if (t.r <= 0) G.totems.splice(i, 1);
      continue;
    }
    // the pocket opens quickly at first, then slowly to its full size
    const k = clamp((G.t - t.born) / TOTEM_GROW, 0, 1);
    t.r = 40 + (t.rMax - 40) * (1 - Math.pow(1 - k, 2.2));
    // the gloom gnaws at a totem it touches; the totem pulses back
    let biting = 0;
    eachNear(t.x, t.y - 10, 26, (e) => {
      if (e.boss) return;
      biting++;
      if ((e.biteT || 0) <= G.t) { e.biteT = G.t + 1; t.hp -= e.dmg * 0.55; t.hurtT = G.t; }
    });
    t.pulseT -= dt;
    if (t.pulseT <= 0) {
      t.pulseT = TOTEM_PULSE;
      let n = 0;
      G.src = 'totem';
      eachNear(t.x, t.y - 10, 95, (e) => { if (e.boss) return; n++; dealDamage(e, (10 + 5 * nightMin(rt())) * Math.pow(SCALE_HP, G.scale || 0), e.x - t.x, e.y - t.y, 160, true, true); });
      if (n && !G.testMode) G.fx.push({ k: 'ring', x: t.x, y: t.y - 10, r: 95, life: 0.5, max: 0.5, col: '#ffe7a8' });
    }
    if (biting && G.t - t.warnT > 12 && Math.hypot(p.x - t.x, p.y - t.y) > 320) {
      t.warnT = G.t;
      if (!G.testMode) { addMsg('The gloom is gnawing at a totem! Follow the arrow to defend it', 2.6, true); Snd.play('bell', 1); }
    }
    if (t.hp <= 0) {
      t.dead = true; t.hp = 0; G.run.totemsLost = (G.run.totemsLost || 0) + 1;
      if (!G.testMode) {
        burst(t.x, t.y - 30, 40, '#6a4a9a', 180, 1); G.fx.push({ k: 'ring', x: t.x, y: t.y, r: t.rMax, life: 1.2, max: 1.2, col: '#8a5cff' });
        addMsg('A totem fell! The gloom creeps back, and the groves it sheltered will wither', 3.4, true); Snd.play('hurt'); shake(5);
      }
    }
  }
  // early nights: a nudge to use the totem you hold
  if (rt() > 22 && G.totemsHeld > 0 && !G.run.totems && !G.run.totemTip && Save.d.stats.runs < 5 && !G.testMode) { G.run.totemTip = 1; addMsg(Input.touchUsed ? 'You hold a totem! Tap the totem button to push the gloom back where you stand' : 'You hold a totem! Press T to push the gloom back where you stand', 4, true); }
  totemRaids(dt);
  updateWither(dt);
  updateWall(dt);
  // deep gloom: out of every pocket your trail fades fast and the gloom hits harder
  const was = G.deep;
  G.deep = !pocketAt(p.x, p.y, -8);
  G.deepT = G.deep ? G.deepT + dt : 0;
  if (G.deep && !was && !G.run.deepTip && !G.testMode) { G.run.deepTip = 1; addMsg('Deep gloom: your trail fades fast here and the gloom bites harder. Place a totem to claim it', 3.6); }
}
// totems you walked away from don't sit quiet: small raids come for them
function totemRaids(dt) {
  G.raidT -= dt;
  if (G.raidT > 0) return;
  G.raidT = rr(24, 34) * (G.t < 120 ? 1.3 : 1);
  const p = G.player, lone = G.totems.filter((t) => !t.dead && Math.hypot(t.x - p.x, t.y - p.y) > 520);
  if (!lone.length || G.state !== 'play') return;
  const t = lone[Math.floor(rnd() * lone.length)], n = 3 + Math.min(5, Math.floor(nightMin(rt()) * 0.6)), w = WAVES[Math.min(WAVES.length - 1, Math.floor(nightMin(rt())))];
  const kinds = Object.keys(w.w).filter((k) => ENEMIES[k] && !ENEMIES[k].boss && !ENEMIES[k].hunter && !ENEMIES[k].ai && !ENEMIES[k].ranged && !ENEMIES[k].snip);
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, r = 240 + rnd() * 60, x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r * 0.8;
    if (!inArea(x, y, 0)) continue;
    const e = spawnEnemy(kinds.length ? pick(kinds) : 'blob', x, y, {});
    if (e) { e.tg = t; e.raid = 1; }
  }
}
// which way an enemy walks: most chase you, some go for a totem near them
function totemTarget(e, d) {
  if (e.boss || e.d.hunter || e.d.ai || e.d.ranged || e.d.snip || e.gold || e.charge) return null;
  if (e.tg) {
    if (e.tg.dead) { e.tg = null; return null; }
    // a raider close to you may turn on you instead
    if (!e.raid && d < 90) { e.tg = null; return null; }
    return e.tg;
  }
  if ((e.tgT || 0) > G.t || !G.totems.length) return null;
  e.tgT = G.t + 2 + rnd() * 1.5;
  // a totem you stand beside is guarded by you being there; the gloom goes for the ones you've left
  const p = G.player;
  let best = null, bd = 380;
  for (const t of G.totems) { if (t.dead || Math.hypot(t.x - p.x, t.y - p.y) < 200) continue; const td = Math.hypot(t.x - e.x, t.y - e.y); if (td < bd && td < d) { bd = td; best = t; } }
  if (best && rnd() < 0.22) { e.tg = best; return best; }
  return null;
}

// ---- withering ----
// a grove out of every pocket loses a stage every few seconds, down to nothing; light again stops it
function updateWither(dt) {
  G.witherN = 0;
  for (const g of G.groves.slice()) {
    if (pocketAt(g.cx, g.cy, 0)) { if (g.wither) g.wither = Math.max(0, g.wither - dt * 2); continue; }
    G.witherN++;
    g.wither = (g.wither || 0) + dt;
    if (!G.testMode && G.parts.length < 520 && rnd() < dt * 6) {
      const s = g.slots[Math.floor(rnd() * g.slots.length)] || g;
      G.parts.push({ x: s.x + rr(-8, 8), y: s.y - rr(10, 40), vx: rr(-14, 14), vy: rr(18, 34), life: 1.2, max: 1.2, sz: 2.2, col: '#8a7a5a', glow: false, drag: 0.6 });
    }
    if (g.wither >= WITHER_STAGE_T) { g.wither = 0; stageDown(g); }
  }
  if (G.witherN && !G.run.witherTip && !G.testMode) { G.run.witherTip = 1; addMsg('A grove is withering in the gloom! Place a totem near it to save it', 3.4, true); }
}
function stageDown(g) {
  if (g.stage <= 0) {
    if (!G.testMode) { burst(g.cx, g.cy, 24, '#8a7a5a', 120, 0.9); addText(g.cx, g.cy - 20, 'The grove withered away', '#c8b8a0', 13, false); }
    for (const e of G.elves.slice()) if (e.home === g.id) G.elves.splice(G.elves.indexOf(e), 1);
    G.run.withered = (G.run.withered || 0) + 1;
    removeGrove(g);
    return;
  }
  const ns = g.stage - 1, lo = STAGE_AT[ns], hi = STAGE_AT[ns + 1];
  g.life = Math.min(g.life, lo + (hi - lo) * 0.4);
  g.stage = ns;
  for (const e of ESS) g.ess[e] = Math.min(g.ess[e], g.life);
  g.lv = Math.max(1, Math.min(g.lv || 1, forestLv(g.life)));
  g.cv = null; g.surge = 0;
  for (const s of g.slots) { const nt = slotTier(g, s); if (s.tier > nt) { s.prev = s.tier; s.tier = nt; s.born = G.t; } }
  if (ns < 4) g.blds = [];
  const want = ns >= 4 ? elvesFor(g) : 0;
  let have = G.elves.filter((e) => e.home === g.id);
  while (have.length > want) { const e = have.pop(); G.elves.splice(G.elves.indexOf(e), 1); if (!G.testMode) burst(e.x, e.y - 10, 10, '#c8b8a0', 80, 0.5); }
  if (!G.testMode) { addText(g.cx, g.cy - 20, 'Withering: ' + STAGES[ns], '#c8b8a0', 13, false); G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: g.R + 30, life: 0.7, max: 0.7, col: '#8a7a5a' }); }
}

// ---- forest area ----
// green cells inside the land that are also in a pocket of light, in square meters
function forestM2() {
  if (!G.area) return 0;
  const A = G.area, irx = 1 / (A.rx * A.rx), iry = 1 / (A.ry * A.ry), on = totemsOn(), P = on ? pockets() : null;
  let n = 0;
  for (const k of greenCells()) {
    const x = (Math.floor(k / 65536) - 32768 + 0.5) * NCELL, y = ((k % 65536) - 32768 + 0.5) * NCELL;
    if (x * x * irx + y * y * iry > 1) continue;
    if (on) { let ok = false; for (const q of P) { const dx = x - q.x, dy = y - q.y; if (dx * dx + dy * dy <= q.r * q.r) { ok = true; break; } } if (!ok) continue; }
    n++;
  }
  return n * M2_CELL;
}
function landAreaM2() { return G.area ? G.area.cells * M2_CELL : 0; }
function landTierM2(m2) { let t = 0; for (let i = 1; i < LAND_KS_M2.length; i++) if (m2 >= LAND_KS_M2[i]) t = i; return t; }
// best forest grown in each land, in m². Old saves kept a percentage: those become m² of the same land once
function landBestM2(land) {
  const d = Save.d;
  if (!d.landM2) {
    d.landM2 = {};
    for (const k of Object.keys(d.landBest || {})) { const a = AREA[k] || AREA.desert; d.landM2[k] = Math.round((d.landBest[k] / 100) * Math.PI * a[0] * a[1] / (NCELL * NCELL) * M2_CELL); }
  }
  return d.landM2[land] || 0;
}

// ---- the bot: carries totems to the edge of its light, fights inside pockets, defends a totem under attack ----
function botTotems(p, sk) {
  if (!totemsOn() || G.botTotems === false) return null;
  const out = { x: 0, y: 0 };
  // a totem under attack nearby: go and help
  const hurt = G.totems.find((t) => !t.dead && G.t - t.hurtT < 2 && t.hp < t.max * 0.85 && Math.hypot(t.x - p.x, t.y - p.y) < 750);
  if (hurt) { const dx = hurt.x - p.x, dy = hurt.y - p.y, dl = Math.hypot(dx, dy) || 1; if (dl > 70) { out.x += dx / dl * 0.9; out.y += dy / dl * 0.9; } }
  else if (G.totemsHeld > 0) {
    // walk to a fresh spot just past the edge of the light, and plant the totem there
    if (!G.botTot || totemSpotOk(G.botTot.x, G.botTot.y) || G.t - G.botTot.t > 25) {
      const P = pockets();
      let best = null;
      for (let k = 0; k < 14; k++) {
        const q = P[Math.floor(rnd() * P.length)], a = rnd() * TAU, d = q.r + 40 + rnd() * 60, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d;
        if (totemSpotOk(x, y) || areaK(x, y, 0) > 0.82) continue;
        const sc = -Math.hypot(x - p.x, y - p.y) - (pocketAt(x, y, 0) ? 120 : 0);
        if (!best || sc > best.sc) best = { x, y, sc, t: G.t };
      }
      G.botTot = best;
    }
    const T = G.botTot;
    if (T) {
      const dx = T.x - p.x, dy = T.y - p.y, dl = Math.hypot(dx, dy) || 1;
      if (dl < 90 && !totemSpotOk(p.x, p.y) && !pocketAt(p.x, p.y, 60)) { placeTotem(); G.botTot = null; }
      else { out.x += dx / dl * 1.5 * (0.5 + 0.5 * sk); out.y += dy / dl * 1.5 * (0.5 + 0.5 * sk); }
    }
  }
  // fight where groves can grow: step back into the light, and stay off its very edge
  let edge = null;
  if (!G.deep && !G.botTot) { const q = pocketAt(p.x, p.y, 0); if (q) { const qx = q === true ? 0 : q.x, qy = q === true ? 0 : q.y, qr = q === true ? startR() : q.r, d = Math.hypot(p.x - qx, p.y - qy); if (d > qr - 70) edge = { x: qx, y: qy }; } }
  if (edge) { const dx = edge.x - p.x, dy = edge.y - p.y, dl = Math.hypot(dx, dy) || 1; out.x += dx / dl * 0.35 * sk; out.y += dy / dl * 0.35 * sk; }
  if (G.deep) {
    let bq = null, bd = 1e9;
    for (const q of pockets()) { const d = Math.hypot(q.x - p.x, q.y - p.y) - q.r; if (d < bd) { bd = d; bq = q; } }
    if (bq && !G.botTot) { const dx = bq.x - p.x, dy = bq.y - p.y, dl = Math.hypot(dx, dy) || 1; out.x += dx / dl * 0.6 * sk; out.y += dy / dl * 0.6 * sk; }
  }
  return out;
}

// where the bot should centre a loop around a clump of gloom: in the light, so the loop plants a grove.
// A clump just past the edge of a pocket gets a loop nudged back inside it.
function botLitCenter(x, y) {
  if (!totemsOn() || pocketAt(x, y, 20)) return { x, y };
  let best = null, bd = 140;
  for (const q of pockets()) { const d = Math.hypot(x - q.x, y - q.y) - q.r; if (d < bd && q.r > 60) { bd = d; best = q; } }
  if (!best) return null;
  const dx = x - best.x, dy = y - best.y, dl = Math.hypot(dx, dy) || 1, r = Math.max(10, best.r - 40);
  return { x: best.x + dx / dl * r, y: best.y + dy / dl * r };
}
