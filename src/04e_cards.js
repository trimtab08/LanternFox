// ---------- new weapons, rarities, uniques, wild stones and wild cards ----------
const hasUnique = (id) => !!(G.uniq && G.uniq[id]);

// ---- new weapons ----
function lashes(w, dt) {
  const evo = w.id === 'thornlash', s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  if (w.q && w.q.length) for (let i = w.q.length - 1; i >= 0; i--) if (w.q[i].t <= G.t) { doLash(s, S, w.q[i].a, evo); w.q.splice(i, 1); }
  w.cd -= dt;
  if (w.cd > 0) return;
  const len = s.len * S.area, t = withBoss(nearestEnemies(p.x, p.y, len + 20, 1), p, len, 1)[0];
  if (!t) { w.cd = 0.15; return; }
  w.cd = s.cd * S.cdMul;
  const a = Math.atan2(t.y - p.y, t.x - p.x), n = s.n + S.amount, twice = hasUnique('u_briarqueen');
  if (!w.q) w.q = [];
  for (let i = 0; i < n; i++) {
    const off = evo ? i * TAU / n : i === 1 ? Math.PI : (i >> 1) * 0.55 * (i % 2 ? -1 : 1);
    if (i < 2 || evo) doLash(s, S, a + off, evo); else w.q.push({ t: G.t + 0.12 * (i - 1), a: a + off });
    if (twice) w.q.push({ t: G.t + 0.22, a: a + off + 0.14 });
  }
  Snd.play('swipe');
}
function doLash(s, S, a, evo) {
  const p = G.player, len = s.len * S.area, half = s.w * Math.sqrt(S.area) / 2, hit = new Set(), curl = evo ? 0.5 : 0.22, pts = [];
  for (let k = 1; k <= 10; k++) { const f = k / 10, aa = a + Math.sin(f * Math.PI) * curl, r = len * f; pts.push(p.x + Math.cos(aa) * r, p.y - 4 + Math.sin(aa) * r); }
  if (G.fx.length < 150) G.fx.push({ k: 'whip', x: p.x, y: p.y - 4, pts, life: 0.42, max: 0.42, evo });   // longer on screen than the hit itself: shoot out, crack, shudder, thin away
  fxKick(evo ? 1.4 : 1, 0);
  const root = hasUnique('u_briarqueen');
  for (let k = 0; k < pts.length; k += 2) eachNear(pts[k], pts[k + 1], half, (e) => {
    if (hit.has(e.id)) return;
    hit.add(e.id);
    dealDamage(e, s.dmg, Math.cos(a), Math.sin(a), 90);
    if (e.dead) return;
    if (s.slow) { e.slowT = G.t + 1.2; e.slow = Math.max(e.slow || 0, s.slow); }
    if (root && !e.boss) e.rootT = Math.max(e.rootT || 0, G.t + 0.7);
  });
  if (s.tangle && G.zones.length < 44) G.zones.push({ k: 'tangle', x: pts[18], y: pts[19], r: 34 * S.area, life: s.tangle * S.dur, max: s.tangle * S.dur, tick: 0, dmg: s.dmg * 0.15, slow: 0.6 });
}
function bees(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const evo = w.id === 'queen', s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player, ts = nearestEnemies(p.x, p.y, 380, 6);
  if (!ts.length) { w.cd = 0.2; return; }
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount;
  for (let i = 0; i < n; i++) {
    if (G.projs.length > 600) break;
    const a = rnd() * TAU;
    G.projs.push({ k: 'bee', x: p.x, y: p.y - 10, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, r: 6, dmg: s.dmg, stings: s.stings, life: s.life * S.dur, tgt: ts[i % ts.length], spd: s.spd * S.projSpd, honey: s.honey || 0, ph: rnd() * TAU, gold: evo, hitT: 0 });
  }
  fxAdd({ k: 'ringout', x: p.x, y: p.y - 10, follow: null, r: evo ? 34 : 26, col: '#ffd84a', life: 0.24 });
}
function tumbles(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const evo = false, s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  if (!G.enemies.length) { w.cd = 0.3; return; }
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount, t = nearestEnemies(p.x, p.y, 400, 1)[0];
  const base = t ? Math.atan2(t.y - p.y, t.x - p.x) : rnd() * TAU;
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * 0.7, sp = s.spd * S.projSpd;
    G.projs.push({ k: 'tumble', x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: s.r * Math.sqrt(S.area) * (hasUnique('u_sandking') ? 1.3 : 1), dmg: s.dmg, life: s.life * S.dur, max: s.life * S.dur, rot: 0, sweep: !!s.sweep, sand: hasUnique('u_sandking'), trailT: 0, id: G.nextId++, evo });
  }
  fxAdd({ k: 'dustpuff', x: p.x + Math.cos(base) * 12, y: p.y + 6 + Math.sin(base) * 12, r: 16, life: 0.4 });
  Snd.play('swipe');
}
// Sunsweep: the beam lives on the weapon (w.sw) so it follows the fox. It gathers for a moment, sweeps across its arc
// and back, and hurts each gloom it crosses once per pass. Extra projectiles add beams spaced evenly round the fox.
function sunsweeps(w, dt) {
  const s = WEAPONS.sunsweep.st(), S = G.stats, p = G.player, b = w.sw;
  if (b) {
    b.t += dt;
    if (b.t < b.charge) return;
    const u = (b.t - b.charge) / b.T;
    if (u >= 1) { w.sw = null; if (!G.testMode && G.fx.length < 150) for (let i = 0; i < b.n; i++) G.fx.push({ k: 'boom', x: p.x + Math.cos(b.angs[i] || 0) * b.len, y: p.y - 8 + Math.sin(b.angs[i] || 0) * b.len, r: 30, col: '#ffb040', life: 0.34, max: 0.34 }); return; }
    if (!b.lit) { b.lit = true; Snd.play('swipe'); fxKick(1.6, 0); }
    const tri = u < 0.5 ? u * 2 : 2 - u * 2, e = tri * tri * (3 - 2 * tri), back = u >= 0.5, key = back ? 'sunsweepB' : 'sunsweepA';
    b.dir = (back ? -1 : 1) * b.flip;
    for (let i = 0; i < b.n; i++) {
      const an = b.c + i * TAU / b.n + (e - 0.5) * b.arc * b.flip, cx = Math.cos(an), sy = Math.sin(an), ox = p.x, oy = p.y - 8;
      b.angs[i] = an;
      eachNear(ox + cx * b.len / 2, oy + sy * b.len / 2, b.len / 2 + 30, (en) => {
        const rx = en.x - ox, ry = en.y - oy, along = rx * cx + ry * sy; if (along < -en.r || along > b.len + en.r) return;
        if (Math.abs(rx * -sy + ry * cx) > b.wid / 2 + en.r) return;
        if (!canHit(en, key, b.T)) return;   // once on the way out, once on the way back
        dealDamage(en, b.dmg, -sy * b.dir, cx * b.dir, 60);
        if (!G.testMode && G.fx.length < 130) G.fx.push({ k: 'pop', x: en.x, y: en.y, r: 9, col: '#ffb040', life: 0.2, max: 0.2 });
      });
      for (let g = 0; g < G.gems.length; g += 2) { const gm = G.gems[g]; if (gm.mag) continue; const rx = gm.x - ox, ry = gm.y - oy, along = rx * cx + ry * sy; if (along > 0 && along < b.len && Math.abs(rx * -sy + ry * cx) < b.wid + 30) { gm.mag = true; gm.sp = 0; } }   // it sweeps embers to you, as the tumbleweeds did
      b.markT -= dt;
      if (b.markT <= 0) { b.markT = 0.07; const d = b.len * (0.55 + rnd() * 0.45), mx = ox + cx * d, my = oy + sy * d;
        if (b.sand && G.zones.length < 44) G.zones.push({ k: 'flower', x: mx, y: my, r: 26, life: 2.6, max: 2.6, tick: 0, dmg: b.dmg * 0.2 });
        else if (!G.testMode && G.fx.length < 140) G.fx.push({ k: 'mark', x: ox + cx * b.len * 0.97, y: oy + sy * b.len * 0.97, r: 15, seed: an * 9, life: 1.6, max: 1.6 }); }
    }
    return;
  }
  w.cd -= dt;
  if (w.cd > 0) return;
  const t = G.enemies.length ? nearestEnemies(p.x, p.y, 420, 1)[0] : null;
  if (!t) { w.cd = 0.3; return; }
  w.cd = s.cd * S.cdMul;
  const n = Math.min(4, s.n + S.amount), k = Math.sqrt(S.area);
  w.sw = { t: 0, charge: s.charge, T: s.T, c: Math.atan2(t.y - (p.y - 8), t.x - p.x), arc: Math.min(TAU / n * 0.95, s.arc * S.dur), len: s.len * k, wid: s.wid * k, n, dmg: s.dmg, angs: [], flip: rnd() < 0.5 ? -1 : 1, dir: 1, markT: 0, sand: hasUnique('u_sandking'), lit: false };
  for (let i = 0; i < n; i++) w.sw.angs[i] = w.sw.c + i * TAU / n - 0.5 * w.sw.arc * w.sw.flip;
}
function beams(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const evo = w.id === 'starfall', s = WEAPONS[w.id].st(w.lv), S = G.stats, vis = [];
  for (const e of G.enemies) if (!e.dead && inView(e.x, e.y, -10)) { vis.push(e); if (vis.length > 80) break; }
  if (!vis.length) { w.cd = 0.2; return; }
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount, vb = G.bosses.find((b) => !b.dead && inView(b.x, b.y, -10)), ecl = hasUnique('u_eclipse');
  for (let i = 0; i < n; i++) {
    const t = i === 0 && vb ? vb : vis[Math.floor(rnd() * vis.length)], x = t.x + rr(-6, 6), y = t.y + rr(-6, 6), rad = s.rad * Math.sqrt(S.area);
    G.projs.push({ k: 'moonb', x, y, t: -i * (evo ? 0.07 : 0.12), T: s.delay, rad, dmg: s.dmg, life: 3, star: evo });
    if (ecl) G.projs.push({ k: 'moonb', x: x + rr(-26, 26), y: y + rr(-26, 26), t: -0.24 - i * 0.1, T: s.delay, rad, dmg: s.dmg, life: 3, star: evo, pool: true });
  }
}
function pollens(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const evo = w.id === 'sporestorm', s = WEAPONS[w.id].st(w.lv), S = G.stats, p = G.player;
  if (!G.enemies.length) { w.cd = 0.3; return; }
  w.cd = s.cd * S.cdMul;
  const n = s.n + S.amount, life = (s.dur + 1.5) * S.dur, rad = s.rad * 0.6 * S.area, a0 = rnd() * TAU;
  for (let i = 0; i < n; i++) {   // puffed out from the fox in a ring; the push dies away and they are left to float
    if (G.projs.length >= 680) break;
    const a = a0 + i * TAU / n + rr(-0.3, 0.3), sp = rr(110, 170);
    G.projs.push({ k: 'pspore', x: p.x, y: p.y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: evo ? 9 : 7, life, max: life, dmg: s.dmg * 5, rad, slow: s.slow, home: evo, split: evo, heal: s.heal || 0, evo, ph: rnd() * TAU, wa: a, seekT: 0.3 });
  }
  Snd.play('spore');
}
// a spore goes off: everything close is stung and slowed. A Sporestorm spore also mends you if you are near and
// splits into two smaller ones that hunt as well but do not split again.
function sporeBurst(p) {
  eachNear(p.x, p.y, p.rad, (e, dx, dy) => { dealDamage(e, p.dmg, dx, dy, 30); if (!e.dead && p.slow) { e.slowT = G.t + 1.6; e.slow = Math.max(e.slow || 0, p.slow); } });
  if (!G.testMode && G.fx.length < 150) G.fx.push({ k: 'sporepop', x: p.x, y: p.y, r: p.rad, evo: p.evo, life: 0.4, max: 0.4 });
  const pl = G.player;
  if (p.heal && Math.hypot(pl.x - p.x, pl.y - p.y) < 130) healPlayer(p.heal, true);
  if (p.split && G.projs.length < 690) { const b = Math.atan2(p.vy, p.vx) + Math.PI / 2; for (const sg of [-1, 1]) G.projs.push({ k: 'pspore', x: p.x, y: p.y, vx: Math.cos(b) * 150 * sg, vy: Math.sin(b) * 150 * sg, r: 6.5, life: 3.5, max: 3.5, dmg: p.dmg * 0.7, rad: p.rad * 0.85, slow: p.slow, home: true, split: false, heal: 0, evo: true, child: true, ph: rnd() * TAU, wa: b, seekT: 0.3 }); }
  sporeMeadow(p);
}
function sporeMeadow(p) { if (hasUnique('u_meadowmaker') && !groveAt(p.x, p.y) && G.t - (G.meadowT || -9) > 5) { G.meadowT = G.t; plantMeadow(p.x, p.y, Math.max(40, p.rad * 1.33)); } }
Object.assign(WFIRE, { whip: lashes, thornlash: lashes, hive: bees, queen: bees, tumble: tumbles, sunsweep: sunsweeps, beam: beams, starfall: beams, pollen: pollens, sporestorm: pollens });

// projectiles the base game doesn't know about
function updateProj2(p, dt) {
  const pl = G.player;
  switch (p.k) {
    case 'pspore': {   // a floating spore: Pollen Puff's wander, Sporestorm's drift gently after the nearest gloom
      G.src = 'pollen';
      const drag = Math.exp(-dt * 3.2), top = p.home ? 78 : 40;
      let ax = 0, ay = 0;
      if (p.home) {
        p.seekT -= dt;
        if (p.seekT <= 0 || (p.t && p.t.dead)) { p.seekT = 0.35; p.t = nearestEnemies(p.x, p.y, 340, 1)[0] || null; }
        if (p.t) { const dx = p.t.x - p.x, dy = p.t.y - p.y, l = Math.hypot(dx, dy) || 1; ax = dx / l; ay = dy / l; }
      }
      if (!ax && !ay) { p.wa += (Math.sin(G.t * 1.3 + p.ph * 3) + Math.sin(G.t * 2.1 + p.ph)) * 1.2 * dt; ax = Math.cos(p.wa); ay = Math.sin(p.wa); }
      p.vx = p.vx * drag + ax * top * (1 - drag); p.vy = p.vy * drag + ay * top * (1 - drag);
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.max - p.life > 0.25) { let hit = false; eachNear(p.x, p.y, p.r + 3, (e) => { if (!e.dead) { hit = true; return true; } }); if (hit) { sporeBurst(p); p.life = 0; break; } }
      if (p.life <= 0) sporeMeadow(p);   // it faded without touching anything
      break;
    }
    case 'bee': {
      G.src = p.gold ? 'queen' : 'hive';
      if (!p.tgt || p.tgt.dead) { p.tgt = nearestEnemies(p.x, p.y, 220, 1)[0] || null; if (!p.tgt) { p.vx += (pl.x - p.x) * dt * 2; p.vy += (pl.y - p.y) * dt * 2; } }
      if (p.tgt) {
        const dx = p.tgt.x - p.x, dy = p.tgt.y - p.y, l = Math.hypot(dx, dy) || 1;
        p.vx += (dx / l * p.spd - p.vx) * Math.min(1, dt * 5); p.vy += (dy / l * p.spd - p.vy) * Math.min(1, dt * 5);
        if (l < p.r + p.tgt.r && p.hitT <= G.t) {
          const e = p.tgt;
          p.hitT = G.t + 0.28; p.stings--;
          dealDamage(e, p.dmg, p.vx, p.vy, 25);
          fxAdd({ k: 'pop', x: e.x, y: e.y, r: p.gold ? 8 : 6.5, col: '#ffd84a', hot: true, life: 0.2 });
          if (p.honey && rnd() < p.honey) healPlayer(2, true);
          if (hasUnique('u_hivemind')) { const g = groveAt(e.x, e.y); if (g) feed(g, ENEMY_ESS[e.type] || 'bloom', 0.35, e.x, e.y, 0, true); }
          p.vx = -p.vx * 0.6 + rr(-60, 60); p.vy = -p.vy * 0.6 + rr(-60, 60);
          if (p.stings <= 0) p.life = 0;
          p.tgt = null;
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(G.t * 20 + p.ph) * 0.6;
      break;
    }
    case 'tumble': {
      G.src = 'tumble';
      const hw = G.vw / 2 - p.r, hh = G.vh / 2 - p.r;
      // tumbleweeds drift toward the thickest gloom nearby
      p.steer = (p.steer || 0) - dt;
      if (p.steer <= 0) { p.steer = 0.4; p.tgt = nearestEnemies(p.x, p.y, 240, 1)[0] || null; }
      if (p.tgt && !p.tgt.dead) { const sp = Math.hypot(p.vx, p.vy), dx = p.tgt.x - p.x, dy = p.tgt.y - p.y, l = Math.hypot(dx, dy) || 1; p.vx += (dx / l * sp - p.vx) * Math.min(1, dt * 1.6); p.vy += (dy / l * sp - p.vy) * Math.min(1, dt * 1.6); }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += Math.hypot(p.vx, p.vy) / Math.max(6, p.r) * dt * (p.vx >= 0 ? 1 : -1);
      const bvx = p.vx, bvy = p.vy;
      if (p.x < G.cam.x - hw) p.vx = Math.abs(p.vx); else if (p.x > G.cam.x + hw) p.vx = -Math.abs(p.vx);
      if (p.y < G.cam.y - hh) p.vy = Math.abs(p.vy); else if (p.y > G.cam.y + hh) p.vy = -Math.abs(p.vy);
      if (bvx !== p.vx || bvy !== p.vy) fxAdd({ k: 'dustpuff', x: p.x, y: p.y, r: p.r, life: 0.4 });   // a puff where it bounces off the edge of the view
      eachNear(p.x, p.y, p.r, (e, dx, dy) => { if (canHit(e, 'tumble', 0.26)) { dealDamage(e, p.dmg, dx, dy, 90); fxAdd({ k: 'pop', x: e.x, y: e.y, r: 8, col: '#e6c088', hot: true, life: 0.2 }); } });
      if (p.sweep || hasUnique('u_galecrown')) for (let i = 0; i < G.gems.length; i += 3) { const g = G.gems[i]; if (!g.mag && (g.x - p.x) ** 2 + (g.y - p.y) ** 2 < (p.r + 50) ** 2) { g.mag = true; g.sp = 0; } }
      if (p.sand) { p.trailT -= dt; if (p.trailT <= 0 && G.zones.length < 44) { p.trailT = 0.2; G.zones.push({ k: 'flower', x: p.x, y: p.y, r: 26, life: 2.6, max: 2.6, tick: 0, dmg: p.dmg * 0.35 }); } }
      break;
    }
    case 'moonb': {
      p.t += dt;
      if (p.t >= p.T) {
        G.src = p.star ? 'starfall' : 'beam';
        eachNear(p.x, p.y, p.rad, (e) => { dealDamage(e, p.dmg, 0, 0, 0); });
        if (G.fx.length < 160) G.fx.push({ k: 'beam', x: p.x, y: p.y, r: p.rad, life: 0.55, max: 0.55, star: p.star }); fxKick(1.3, 0);
        if (p.pool && G.zones.length < 44) G.zones.push({ k: 'moonpool', x: p.x, y: p.y, r: p.rad, life: 3, max: 3, tick: 0, dmg: 0, slow: 0.45 });
        p.life = 0;
        Snd.play('zap');
      }
      break;
    }
    case 'earrow': case 'epetal': {
      if (p.home && !p.home.dead) { const dx = p.home.x - p.x, dy = p.home.y - p.y, l = Math.hypot(dx, dy) || 1, sp = Math.hypot(p.vx, p.vy); p.vx += (dx / l * sp - p.vx) * Math.min(1, dt * 7); p.vy += (dy / l * sp - p.vy) * Math.min(1, dt * 7); }
      p.x += p.vx * dt; p.y += p.vy * dt; p.ang = Math.atan2(p.vy, p.vx);
      G.src = p.src || 'elf';
      eachNear(p.x, p.y, p.r, (e) => {
        if (p.hit.has(e.id)) return;
        p.hit.add(e.id);
        dealDamage(e, p.dmg, p.vx, p.vy, 50, true);
        if (--p.pierce < 0) { p.life = 0; return true; }
      });
      break;
    }
    case 'espore': {
      p.t += dt;
      const f = Math.min(1, p.t / p.T);
      p.x = lerp(p.sx, p.tx, f); p.y = lerp(p.sy, p.ty, f); p.z = Math.sin(f * Math.PI) * 50;
      if (f >= 1) {
        G.src = 'elf';
        eachNear(p.tx, p.ty, p.rad, (e) => { dealDamage(e, p.dmg, 0, 0, 0, true); });
        if (G.fx.length < 150) G.fx.push({ k: 'spore', x: p.tx, y: p.ty, r: p.rad, life: 0.6, max: 0.6 });
        p.life = 0;
      }
      break;
    }
    default: if (PROJ_UPD[p.k]) PROJ_UPD[p.k](p, dt);
  }
}
// zones: slows, drift, and what pollen does when it fades
function zoneTick(z) {
  eachNear(z.x, z.y, z.r, (e) => {
    if (z.dmg) dealDamage(e, z.dmg, 0, 0, 0);
    if (z.slow && !e.dead) { e.slowT = G.t + 0.45; e.slow = Math.max(e.slow || 0, z.k === 'fairy' && (e.boss || e.elite) ? Math.min(z.slow, 0.55) : z.slow); }
  });
  if (z.drift) { const t = nearestEnemies(z.x, z.y, 240, 1)[0]; if (t) { const dx = t.x - z.x, dy = t.y - z.y, l = Math.hypot(dx, dy) || 1; z.x += dx / l * z.drift * 0.3; z.y += dy / l * z.drift * 0.3; } }
}
function zoneEnd(z) {
  if (z.k === 'grav') { G.src = 'gravbloom'; eachNear(z.x, z.y, z.r * 0.55, (e) => dealDamage(e, z.pop, e.x - z.x, e.y - z.y, 120)); G.fx.push({ k: 'boom', x: z.x, y: z.y, r: z.r * 0.4, life: 0.6, max: 0.6, col: '#d08aff' }); fxKick(2.2, 0); return; }
  if (z.k !== 'pollen') return;
  const p = G.player;
  if (z.heal && Math.hypot(p.x - z.x, p.y - z.y) < z.r + 30) healPlayer(z.heal, true);
  if (hasUnique('u_meadowmaker') && !groveAt(z.x, z.y) && G.t - (G.meadowT || -9) > 5) { G.meadowT = G.t; plantMeadow(z.x, z.y, z.r * 0.8); }
}
function plantMeadow(x, y, r) {
  const poly = [];
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14, rj = r * (0.88 + rnd() * 0.2); poly.push({ x: x + Math.cos(a) * rj, y: y + Math.sin(a) * rj }); }
  const g = plantLoop(poly, polyArea(poly), false, []);
  if (g && !G.testMode) G.fx.push({ k: 'ring', x, y, r: r * 1.4, life: 0.6, max: 0.6, col: '#b8f5a0' });
  return g;
}
function gardenerSeed(x, y) {
  if (!hasUnique('u_gardener')) return;
  const g = groveAt(x, y);
  if (g) feed(g, pickTop(g), 1.2, x, y, 0, true);
  else if (G.t - (G.gardenT || -9) > 4) { G.gardenT = G.t; plantMeadow(x, y, 46); }
}

// ---- rarity ----
function rarityFor(c, minR) {
  const d = c.k === 'w' ? WEAPONS[c.id] : PASSIVES[c.id], cur = c.lv - 1, room = d.max - cur;
  if (d.max <= 1 || room < 2) return 0;
  const L = G.stats.luck, tf = Math.min(1, G.t / 600), u = rnd();
  const pl = 0.006 + L * 0.012 + tf * 0.006, pe = 0.035 + L * 0.05 + tf * 0.02, pr = 0.13 + L * 0.18 + tf * 0.06;
  let r = u < pl ? 3 : u < pl + pe ? 2 : u < pl + pe + pr ? 1 : 0;
  r = Math.max(r, minR || 0);
  if (r >= 2 && room < 3) r = 1;
  return r;
}
// Overgrowth cards roll rarity like any other, but have no ceiling: Common +1, Rare +2, Epic +3, Legendary +5
function overRarity(minR) {
  const L = G.stats.luck, tf = Math.min(1, G.t / 600), u = rnd();
  const pl = 0.006 + L * 0.012 + tf * 0.006, pe = 0.035 + L * 0.05 + tf * 0.02, pr = 0.13 + L * 0.18 + tf * 0.06;
  return Math.max(u < pl ? 3 : u < pl + pe ? 2 : u < pl + pe + pr ? 1 : 0, minR || 0);
}
function applyRarity(cs, minR) {
  for (const c of cs) {
    if (c.k !== 'w' && c.k !== 'p') continue;
    if (c.over) { c.r = overRarity(minR); c.lv = c.lv - 1 + OVER_STEP[c.r]; continue; }
    const d = c.k === 'w' ? WEAPONS[c.id] : PASSIVES[c.id], cur = c.lv - 1;
    c.r = rarityFor(c, minR);
    c.lv = Math.min(d.max, cur + RARITY[c.r].step);
  }
  return cs;
}
function uniquePool() {
  const owned = new Set(G.inv.w.map((w) => w.id));
  return UNIQUE_KEYS.filter((id) => !hasUnique(id) && (!UNIQUES[id].line || UNIQUES[id].line.some((l) => owned.has(l))) && (id !== 'u_elflord' || G.groves.some((g) => g.stage >= 3)));
}
function uniqueCards(n) {
  const pool = uniquePool(), out = [];
  while (out.length < n && pool.length) { const i = Math.floor(rnd() * pool.length); out.push({ k: 'u', id: pool[i] }); pool.splice(i, 1); }
  return out;
}
function takeUnique(id) {
  G.uniq[id] = true;
  G.run.uniques = (G.run.uniques || 0) + 1;
  computeStats();
  if (id === 'u_elflord') for (const g of G.groves) if (g.stage >= 5) syncElves(g);
  if (!G.testMode) { addMsg(UNIQUES[id].name + '!', 2.4, true); G.fx.push({ k: 'ring', x: G.player.x, y: G.player.y, r: 180, life: 0.7, max: 0.7, col: '#ffe28a' }); }
  Snd.play('evolve');
}
// special picks queued by wild cards: { minR } for a forced-rarity upgrade, { unique: true } for a unique
function queueSpecial(o) { (G.special || (G.special = [])).push(o); }
function specialChoices(o) {
  if (o.unique) { const u = uniqueCards(3); return u.length ? u : applyRarity(rollChoices(true), 1); }
  const cs = rollChoices(true, o.minR);
  return applyRarity(cs, o.minR);
}
function openSpecial() {
  const o = G.special.shift();
  const cs = specialChoices(o);
  if (G.bot) { applyChoice(botChoose(cs)); return; }
  G.state = 'levelup';
  UI.levelUp(cs, o.unique ? 'Choose a Unique' : RARITY[o.minR].name + ' reward');
}

// ---- wild stones ----
function spawnStone() {
  const p = G.player;
  let x = p.x, y = p.y;
  for (let t = 0; t < 12; t++) {
    const a = rnd() * TAU, r = rr(360, 500);
    x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r * 0.8;
    if (!G.groves.some((g) => Math.hypot(g.cx - x, g.cy - y) < g.R + 40) && inArea(x, y, 90)) break;
  }
  ({ x, y } = clampArea({ x, y }, 90));
  G.stones.push({ ws: 1, x, y, life: 80, max: 80, charge: 0, born: G.t, id: G.nextId++, used: false });
  if (!G.testMode) { addMsg('A Wild Stone rises! Circle it or stand on it to draw a Wild Card. It waits for you.', 3.4); Snd.play('bell'); }
}
function updateStones(dt) {
  if (G.state !== 'play') return;
  if (!G.won) while (G.stoneI < STONE_AT.length && rt() >= STONE_AT[G.stoneI]) { G.stoneI++; spawnStone(); }
  const p = G.player;
  for (let i = G.stones.length - 1; i >= 0; i--) {
    const s = G.stones[i];
    // a stone waits where it rose until you use it: it never wanders off or fades away
    if (s.used) { s.fade = (s.fade || 0) + dt; if (s.fade > 0.8) removeAt(G.stones, i); continue; }
    if (s.queued && !G.wc) { s.queued = false; activateStone(s); if (G.state !== 'play') return; continue; }
    if (Math.hypot(p.x - s.x, p.y - s.y) < 38 && !G.wc && !s.queued) { s.charge += dt / 1.3; if (s.charge >= 1) { activateStone(s); if (G.state !== 'play') return; } }
    else s.charge = Math.max(0, s.charge - dt * 0.8);
  }
  if (G.wc) updateWildCard(dt);
  if (hasUnique('u_rain')) {
    G.rainT = (G.rainT === undefined ? 25 : G.rainT) - dt;
    if (G.rainT <= 0) {
      G.rainT = 25; G.rainFx = 2.5;
      for (const g of G.groves) feed(g, pickTop(g), 2 + g.life * 0.04, g.cx, g.cy, 0, true);
      healPlayer(G.stats.maxHp * 0.1);
      if (!G.testMode) addMsg('Rain falls on your forest', 1.6);
    }
  }
  if (G.rainFx > 0) G.rainFx -= dt;
}
// a loop wakes a stone that is inside it or right at its edge, wherever it stands (in your forest too)
function stonesInLoop(poly) {
  for (const s of G.stones) if (!s.used && !s.queued && (inPoly(s.x, s.y, poly) || edgeDist(s.x, s.y, poly) < 34)) { activateStone(s); return true; }
  return false;
}
function activateStone(s) {
  if (G.wc) {
    // one Wild Card at a time: this stone opens as soon as the current one ends
    s.queued = true;
    if (!G.testMode) { addText(s.x, s.y - 64, 'Ready! It opens when your Wild Card ends', '#ffe28a', 13, true); Snd.play('bell', 2); }
    return;
  }
  s.used = true;
  const hand = drawHand(3);
  Snd.play('card');
  if (!G.testMode) G.fx.push({ k: 'ring', x: s.x, y: s.y, r: 90, life: 0.6, max: 0.6, col: '#ffe28a' });
  if (G.bot) { if (G.botCards && hand.length) startWildCard(hand[Math.floor(rnd() * hand.length)]); return; }
  G.state = 'wild';
  UI.wild(hand);
}
function drawHand(n) {
  const pool = WILD_KEYS2.filter((k) => !WILDCARDS[k].need || WILDCARDS[k].need()), out = [];
  while (out.length < n && pool.length) { const i = Math.floor(rnd() * pool.length); out.push(pool[i]); pool.splice(i, 1); }
  return out;
}
function pickWildCard(id) {
  if (G.state !== 'wild') return;
  G.state = 'play';
  if (id) startWildCard(id); else if (!G.testMode) addMsg('You leave the stone be', 1.4);
  UI.hud();
}

// ---- wild card effects ----
function wcReset() { G.wcMod = { spawn: 1, spd: 1, xp: 1, feed: 1, giant: false, split: false, fog: 0, trail: 1, petal: 0, hurt: 1, might: 1, seed: false, worms: false }; G.trailBonus = 1; }
function spawnAround(type, n, R, o) {
  const p = G.player, out = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + rnd() * 0.2; out.push(spawnEnemy(type, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R * 0.8, o)); }
  return out;
}
const WC_FX = {
  bloodmoon: { start() { G.wcMod.spawn = 1.6; G.wcMod.spd = 1.3; G.wcMod.xp = 2; }, end() { G.wcMod.spawn = 1; G.wcMod.spd = 1; G.wcMod.xp = 1; }, reward() { queueSpecial({ minR: 1 }); } },
  goldgloom: {
    start(w) { const gs = spawnAround('blob', 12, 240, { spdMul: 1 }); for (const e of gs) { e.gold = true; e.hp = e.max = e.max * 3; e.spd = 118; e.xp = 4; } w.s.ids = gs.map((e) => e.id); },
    update(w) { if (!G.enemies.some((e) => e.gold && !e.dead)) return 'win'; },
    timeout() { for (const e of G.enemies) if (e.gold) { e.dead = true; if (!G.testMode) burst(e.x, e.y, 6, '#ffd84a', 90, 0.4); } return false; },
    reward() { queueSpecial({ minR: 3 }); },
  },
  elitehunt: { start() { for (let i = 0; i < 3; i++) { const type = wpick(Object.entries(waveWeights(rt()))), pos = spawnPos(); const e = spawnEnemy(type, pos.x + i * 30, pos.y, { elite: true }); e.bigChest = true; } } },
  giants: { start() { G.wcMod.giant = true; }, end() { G.wcMod.giant = false; } },
  tide: {
    start() { G.wcMod.feed = 3; spawnAround('blob', 60, Math.max(G.vw, G.vh) * 0.58, { spdMul: 0.9 }); for (let k = 0; k < 2; k++) { const pos = spawnPos(); for (let i = 0; i < 24; i++) spawnEnemy(i % 2 ? 'moth' : 'blob', pos.x + rr(-50, 50), pos.y + rr(-50, 50), { spdMul: 1.1 }); } },
    end() { G.wcMod.feed = 1; },
  },
  wager: { start() { G.wcHp *= 0.8; computeStats(); }, reward() { queueSpecial({ unique: true }); } },
  hunt: {
    start(w) { w.s.lost = G.run.lost; for (let i = 0; i < 4; i++) { const pos = spawnPos(); spawnEnemy('hound', pos.x, pos.y); } if (!G.testMode) Snd.play('howl'); },
    update(w) { if (G.run.lost > w.s.lost) return 'fail'; },
    reward() { for (let i = 0; i < 2; i++) spawnPick('chest', G.player.x + (i ? 40 : -40), G.player.y - 30); },
  },
  bloomrain: {
    start() {
      G.wcDmg *= 1.2;
      for (const e of G.enemies) e.dmg *= 1.2;
      for (const g of G.groves.slice()) { const nxt = STAGE_AT[g.stage + 1], amt = nxt ? nxt - g.life + 0.5 : g.life * 0.15; if (amt > 0) feed(g, pickTop(g), amt, g.cx, g.cy, 0, true); }
      if (!G.testMode) G.rainFx = 2.5;
    },
  },
  dim: { start() { G.wcMod.trail = 0.5; }, end() { G.wcMod.trail = 1; }, reward() { queueSpecial({ minR: 3 }); } },
  ancient: {
    start(w) {
      const g = G.groves.filter((x) => x.stage >= 2 && !x.ancient).sort((a, b) => b.life - a.life)[0];
      if (!g) return;
      const type = wpick(Object.entries(waveWeights(rt()))), e = spawnEnemy(type, g.cx, g.cy, { elite: true });
      e.hp = e.max = e.max * 1.4; e.ancientFor = g.id; w.s.g = g.id; w.s.e = e;
      if (!G.testMode) G.fx.push({ k: 'ring', x: g.cx, y: g.cy, r: g.R * 1.4, life: 1, max: 1, col: '#ffffff' });
    },
    update(w) { const e = w.s.e; if (!e) return 'fail'; if (e.dead) return w.s.inside ? 'win' : 'fail'; },
    timeout() { return false; },
    reward(w) {
      const g = G.groveById.get(w.s.g);
      if (!g) return;
      if (g.stage < 3) feed(g, pickTop(g), STAGE_AT[3] - g.life + 1, g.cx, g.cy, 0, true);
      g.heart = Math.max(1, g.heart); makeAncient(g);
    },
  },
  twins: { start() { G.wcMod.split = true; }, end() { G.wcMod.split = false; }, reward() { G.xpBonus *= 1.4; } },
  fog: { start() { G.wcMod.fog = 1; G.wcMod.petal = 0.35; }, end() { G.wcMod.fog = 0; G.wcMod.petal = 0; } },
  stampede: {
    update(w, dt) {
      w.s.t = (w.s.t || 0) - dt;
      if (w.s.t > 0) return;
      w.s.t = 2.2;
      const p = G.player, side = rnd() < 0.5 ? -1 : 1, horiz = rnd() < 0.6, sp = 250;
      for (let i = 0; i < 7; i++) {
        const off = (i - 3) * 26 + rr(-30, 30);
        const x = horiz ? p.x - side * (G.vw / 2 + 60) : p.x + off, y = horiz ? p.y + off : p.y - side * (G.vh / 2 + 60);
        const e = spawnEnemy('bramble', x + rr(-10, 10), y + rr(-10, 10), { spdMul: 1 });
        e.charge = { vx: horiz ? side * sp : 0, vy: horiz ? 0 : side * sp, t: 7 };
      }
    },
    reward() { queueSpecial({ minR: 2 }); },
  },
};
function startWildCard(id) {
  const c = WILDCARDS[id], f = WC_FX[id];
  G.wc = { id, t0: G.t, end: G.t + c.dur, s: {} };
  G.run.cards = (G.run.cards || 0) + 1;
  if (f.start) f.start(G.wc);
  if (!G.testMode) { addMsg(c.name + '!', 2.4, true); shake(4); }
  if (!c.dur) finishWildCard(true);
}
function updateWildCard(dt) {
  const w = G.wc, f = WC_FX[w.id], c = WILDCARDS[w.id];
  const r = f.update ? f.update(w, dt) : null;
  if (!G.wc) return;
  if (r === 'win' || r === 'fail') finishWildCard(r === 'win');
  else if (c.dur && G.t >= w.end) finishWildCard(f.timeout ? f.timeout(w) : true);
}
function finishWildCard(ok) {
  const w = G.wc, f = WC_FX[w.id], c = WILDCARDS[w.id];
  G.wc = null;
  if (f.end) f.end(w);
  if (ok) {
    if (f.reward) f.reward(w);
    G.run.cardsWon = (G.run.cardsWon || 0) + 1;
    if (!G.testMode && c.dur) { addMsg(c.name + ': challenge complete!', 2.4, true); Snd.play('quest'); }
  } else if (!G.testMode) addMsg(c.name + ': the chance slipped away', 2.2);
}
