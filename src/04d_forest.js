// ---------- the endless forest: forest levels, villages and elves; barren lands and their twists ----------

// ---- forest levels: they never stop; power tapers off while the village keeps growing ----
function stagePow(g) {
  if (g.stage < 3) return STAGE_POW[g.stage];
  return STAGE_POW[3] * (1 + 0.2 * Math.log(Math.max(1, (g.lv || 7) / 7)));
}
function levelCheck(g) {
  const lv = forestLv(g.life), was = g.lv || 1;
  if (lv <= was) return;
  g.lv = lv;
  if (G.run && G.state === 'play' && lv > (G.run.bestLv || 0)) G.run.bestLv = lv;
  if (G.state === 'play' && !G.testMode && g.stage >= 3 && lv % 5 === 0 && G.t - (g.lvTxtT || -9) > 1.4) { g.lvTxtT = G.t; addText(g.cx, g.cy - 26, 'Forest Lv ' + lv, '#d8ffb0', 13, false); }
  if (g.stage >= 4) { planVillage(g); syncElves(g); }
}
function groveLvMul(g) { return 1 + 0.02 * Math.max(0, (g.lv || 1) - 16); }

// ---- village buildings ----
const BLD_PLAN = [null, null, null, null, { lan: 2 }, { house: 2, lan: 3 }, { house: 4, cot: 3, lan: 6, ban: 1 }, { house: 6, cot: 5, lan: 9, ban: 2, hall: 1 }, { house: 8, cot: 6, lan: 12, ban: 3, hall: 1, world: 1 }];
function planVillage(g) {
  if (g.stage < 4 || !g.slots.length) return;
  const plan = BLD_PLAN[Math.min(8, g.stage)], extra = g.stage >= 8 ? Math.min(12, Math.floor(((g.lv || 34) - 34) / 3)) : 0;
  const want = { house: plan.house || 0, cot: (plan.cot || 0) + (extra >> 1), lantern: (plan.lan || 0) + extra, banner: plan.ban || 0, hall: plan.hall || 0 };
  if (!g.blds) g.blds = [];
  const R = mkRng(g.id * 977 + g.stage * 31 + g.blds.length * 7 + (g.lv || 0)), now = G.state === 'play' && !G.testMode ? G.t : -9;
  let n = 0;
  for (const s of g.slots) if (s.house) n++;
  if (plan.world && !g.slots.some((s) => s.world)) {
    let best = null, bd = Infinity;
    for (const s of g.slots) if (s.big) { const d = (s.x - g.cx) ** 2 + (s.y - g.cy) ** 2; if (d < bd) { bd = d; best = s; } }
    if (best) { best.world = true; if (best.house) { best.house = 0; n--; } best.born = now + 0.4; best.prev = best.tier; }
  }
  for (const s of g.slots) { if (n >= want.house) break; if (s.big && !s.house && !s.world) { s.house = now + 0.3 + R() * 0.7; n++; } }
  const count = (k) => g.blds.filter((b) => (k === 'cot' ? b.k.startsWith('cottage') : b.k === k)).length;
  const clear = (x, y, r) => {
    if (!inGrove(g, x, y)) return false;
    for (const b of g.blds) if ((b.x - x) ** 2 + (b.y - y) ** 2 < (r + b.r) ** 2) return false;
    for (const s of g.slots) if ((s.big || s.world) && (s.x - x) ** 2 + (s.y - y) ** 2 < (s.world ? 120 : 34) ** 2) return false;
    return true;
  };
  const place = (k, r, nearCentre) => {
    for (let t = 0; t < 60; t++) {
      const f = nearCentre ? 0.35 : 1, x = g.cx + (R() - 0.5) * 2 * f * (g.maxX - g.minX) / 2, y = g.cy + (R() - 0.5) * 2 * f * (g.maxY - g.minY) / 2;
      if (!clear(x, y, r)) continue;
      g.blds.push({ bl: 1, k, x, y, r, born: now + 0.2 + R() * 0.8, ph: R() * TAU, gid: g.id });
      return true;
    }
    return false;
  };
  if (want.hall && !count('hall')) place('hall', 70, true);
  for (let i = count('cot'); i < want.cot; i++) if (!place(R() < 0.5 ? 'cottage' : 'cottage2', 24)) break;
  for (let i = count('banner'); i < want.banner; i++) if (!place('banner', 12)) break;
  for (let i = count('lantern'); i < want.lantern; i++) if (!place('lantern', 10)) break;
}

// ---- elves ----
function elfKindFor(g, i) {
  const s = shares(g), order = ESS.slice().sort((a, b) => s[b] - s[a]);
  return s[order[1]] > 0.26 && i % 2 ? order[1] : order[0];
}
function spawnElf(k, g, x, y, escort) {
  if (G.elves.length >= ELF_CAP + 3) return null;
  const d = ELF_KINDS[k], lvMul = g ? 1 + 0.025 * Math.max(0, (g.lv || 16) - 16) : 1 + 0.1 * (escort || 0);
  const e = { el: 1, id: G.nextId++, k, d, home: g ? g.id : 0, escort: !!escort, x, y, tx: x, ty: y, hp: d.hp * lvMul, max: d.hp * lvMul, cd: rr(0.2, 1), face: 1, ph: rnd() * TAU, state: 'idle', downT: 0, hitT: 0, atk: 0, born: G.t, moving: false, walk: 0, tgt: null, tT: 0, hurt: 0, kills: 0 };
  e.sk = elfSprKey(k, g ? realmOf(g) : (G.land && LANDS[G.land] && LANDS[G.land].locals ? G.land : null));
  G.elves.push(e);
  return e;
}
function syncElves(g) {
  if (G.state === 'visit' || G.state === 'menu') return;
  const want = elvesFor(g), have = G.elves.filter((e) => e.home === g.id).length;
  for (let i = have; i < want; i++) {
    const s = g.slots.length ? g.slots[(i * 7 + g.id) % g.slots.length] : g;
    const e = spawnElf(elfKindFor(g, i), g, s.x, s.y, false);
    if (!e) break;
    if (G.state === 'play' && !G.testMode) {
      addText(e.x, e.y - 34, ELF_KINDS[e.k].name + ' joins you!', '#d8ffb0', 13, true);
      G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 60, life: 0.6, max: 0.6, col: ELF_KINDS[e.k].col });
      Snd.play('elf');
    }
    if (G.run && G.state === 'play') G.run.elves = Math.max(G.run.elves || 0, G.elves.length);
  }
}
function elfTarget(e, anchor) {
  // prefer gloom close to the anchor (you, or the elf's grove); never chase far from it
  let best = null, bd = Infinity;
  const ax = anchor.x !== undefined ? anchor.x : anchor.cx, ay = anchor.y !== undefined ? anchor.y : anchor.cy;
  eachNear(e.x, e.y, 280, (o, dx, dy) => {
    if (o.demo) return;
    const d = dx * dx + dy * dy + ((o.x - ax) ** 2 + (o.y - ay) ** 2) * 0.35;
    if (d < bd) { bd = d; best = o; }
  });
  return best;
}
function elfAttack(e, t, mul) {
  const d = e.d, dmg = d.dmg * mul;
  e.atk = 1;
  G.src = 'elf';
  if (d.melee) {
    eachNear(e.x + (t.x - e.x) * 0.5, e.y + (t.y - e.y) * 0.5, d.range * 0.6 + 6, (o, dx, dy) => {
      const k = dealDamage(o, dmg, o.x - e.x, o.y - e.y, d.kb || 60, true);
      if (d.slow && !o.dead) { o.slowT = G.t + 1; o.slow = Math.max(o.slow || 0, d.slow); }
      if (k) e.kills++;
    });
    if (!G.testMode && G.fx.length < 150) G.fx.push({ k: 'claw', x: e.x, y: e.y - 8, a: Math.atan2(t.y - e.y, t.x - e.x), range: d.range + 8, arc: 1.4, life: 0.16, max: 0.16, col: d.col });
    return;
  }
  const sx = e.x, sy = e.y - 16, dx = t.x - sx, dy = t.y - sy, l = Math.hypot(dx, dy) || 1;
  if (d.shot === 'espore') G.projs.push({ k: 'espore', x: sx, y: sy, sx, sy, tx: t.x, ty: t.y, t: 0, T: 0.6, z: 0, rad: d.aoe, dmg, life: 3, col: d.col });
  else G.projs.push({ k: d.shot, x: sx, y: sy, vx: dx / l * (d.shot === 'earrow' ? 520 : 330), vy: dy / l * (d.shot === 'earrow' ? 520 : 330), r: d.shot === 'earrow' ? 6 : 5, dmg, pierce: d.shot === 'earrow' ? 1 : 0, life: 1.1, hit: new Set(), home: d.shot === 'epetal' ? t : null, ang: Math.atan2(dy, dx), col: d.col });
  if (d.heal && Math.hypot(G.player.x - e.x, G.player.y - e.y) < 170 && G.player.hp < G.stats.maxHp) { e.healT = (e.healT || 0) + 1; if (e.healT % 2 === 0) healPlayer(3, true); }
}
function elfDown(e) {
  e.state = 'down'; e.downT = 9; e.tgt = null;
  if (!G.testMode) { burst(e.x, e.y - 10, 12, e.d.col, 120, 0.6); addText(e.x, e.y - 30, e.d.name + ' falls back to rest', '#ffd0d8', 11, false); }
}
function updateElves(dt) {
  if (!G.elves.length) return;
  const p = G.player, S = G.stats, home = G.state === 'hub' || G.state === 'visit';
  const mul = home ? 0 : groveDS() * (S ? S.might : 1) * (1 + (S ? S.elfDmg || 0 : 0)) * (hasUnique('u_elflord') ? 1.5 : 1);
  for (let i = G.elves.length - 1; i >= 0; i--) {
    const e = G.elves[i];
    let g = e.home ? G.groveById.get(e.home) : null;
    if (e.home && !g) { g = groveAt(e.x, e.y) || groveNear(e.x, e.y); if (g) e.home = g.id; else { removeAt(G.elves, i); continue; } }
    if (e.state === 'down') {
      e.downT -= dt;
      if (e.downT <= 0) { const at = g || p; e.x = (at.cx !== undefined ? at.cx : at.x) + rr(-20, 20); e.y = (at.cy !== undefined ? at.cy : at.y) + rr(-20, 20); e.hp = e.max; e.state = 'idle'; e.born = G.t; }
      continue;
    }
    e.atk = Math.max(0, e.atk - dt * 4);
    if (e.hurt > 0) e.hurt -= dt;
    if (g && groveAt(e.x, e.y) === g) e.hp = Math.min(e.max, e.hp + 7 * dt);
    else if (e.escort) e.hp = Math.min(e.max, e.hp + 2.5 * dt);
    let tx = e.tx, ty = e.ty, spd = e.d.spd, t = null;
    if (home) {
      spd *= 0.45;
      if (Math.hypot(tx - e.x, ty - e.y) < 4 || (e.wT = (e.wT || 0) - dt) <= 0) {
        e.wT = rr(2, 5);
        const s = g && g.slots.length ? g.slots[ri(0, g.slots.length - 1)] : { x: rr(-120, 120), y: rr(-40, 120) };
        tx = e.tx = s.x + rr(-14, 14); ty = e.ty = s.y + rr(-10, 10);
      }
    } else {
      const rally = e.escort || (g && Math.hypot(p.x - g.cx, p.y - g.cy) < g.R + 640);
      const far = g && Math.hypot(e.x - g.cx, e.y - g.cy) > g.R + 600;
      e.tT -= dt;
      if (e.tT <= 0) { e.tT = 0.25 + rnd() * 0.1; e.tgt = far ? null : elfTarget(e, rally ? p : g); }
      t = e.tgt && !e.tgt.dead ? e.tgt : null;
      if (t) {
        const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, reach = e.d.melee ? t.r + e.d.range : e.d.range;
        const want = e.d.melee ? t.r + 8 : e.d.range * 0.7;
        if (d > want) { tx = t.x - dx / d * want * 0.9; ty = t.y - dy / d * want * 0.9; } else { tx = e.x; ty = e.y; }
        e.cd -= dt;
        if (e.cd <= 0 && d <= reach) { elfAttack(e, t, mul * (g ? groveLvMul(g) : 1)); e.cd = e.d.cd * rr(0.9, 1.1); }
        e.face = dx > 0 ? 1 : -1;
      } else {
        e.cd = Math.max(0, e.cd - dt);
        if (rally) {
          const a = (e.id * 2.39996) % TAU + G.t * 0.12, r = 44 + (e.id % 3) * 15;
          tx = p.x + Math.cos(a) * r; ty = p.y + Math.sin(a) * r * 0.8;
        } else if (Math.hypot(tx - e.x, ty - e.y) < 4 || (e.wT = (e.wT || 0) - dt) <= 0 || !inGrove(g, tx, ty)) {
          e.wT = rr(2, 4);
          const s = g.slots.length ? g.slots[ri(0, g.slots.length - 1)] : g;
          tx = s.x + rr(-12, 12); ty = s.y + rr(-10, 10);
        }
      }
      e.tx = tx; e.ty = ty;
    }
    const mx = tx - e.x, my = ty - e.y, md = Math.hypot(mx, my);
    e.moving = md > 3;
    if (md > 1.5) {
      const sp = Math.min(md / dt, spd * (md > 220 ? 1.7 : 1));
      e.x += mx / md * sp * dt; e.y += my / md * sp * dt;
      if (!t && Math.abs(mx) > 2) e.face = mx > 0 ? 1 : -1;
      e.walk += dt * 11;
    }
    if (!home && e.hitT <= G.t) {
      let hit = null;
      eachNear(e.x, e.y, 9, (o) => { if (!o.demo) { hit = o; return true; } });
      if (hit) { e.hitT = G.t + 0.5; e.hp -= hit.dmg * (hit.boss ? 0.8 : 0.55); e.hurt = 0.2; if (e.hp <= 0) elfDown(e); }
    }
  }
}
function escortElves() {
  // villages in your Sanctuary send an elf each into the night (up to 3)
  const s = sanct();
  const homes = s.groves.filter((o) => stageFor(o.life) >= 5).sort((a, b) => b.life - a.life).slice(0, 3);
  let i = 0;
  for (const o of homes) {
    const top = ESS.reduce((a, e) => ((o.ess[e] || 0) > (o.ess[a] || 0) ? e : a), 'bloom');
    const a = i * 2.1 + 0.6, e = spawnElf(top, null, G.player.x + Math.cos(a) * 40, G.player.y + Math.sin(a) * 30, 1 + Math.floor(forestLv(o.life) / 20));
    if (e) { e.escort = true; i++; }
  }
  return i;
}

// ---- the lands ----
function landKey() { return G.state === 'hub' || G.state === 'visit' ? 'vale' : (G.land || 'desert'); }
function landUnlocked(k) { return k === 'desert' || (LANDS[k] && !LANDS[k].req) || (Save.d.lands || []).includes(k); }
function pickLand() { const k = Save.d.land; return LANDS[k] && landUnlocked(k) ? k : 'desert'; }
// brine pools on the salt flats, fixed per world chunk
const POOLS = new Map();
function poolIn(cx, cy) {
  const key = gkey(cx, cy);
  let p = POOLS.get(key);
  if (p !== undefined) return p;
  p = null;
  if (hash2(cx, cy, 77) < 0.24) p = { x: (cx + 0.2 + hash2(cx, cy, 78) * 0.6) * DCH, y: (cy + 0.2 + hash2(cx, cy, 79) * 0.6) * DCH, r: 46 + hash2(cx, cy, 80) * 46 };
  POOLS.set(key, p);
  return p;
}
function poolAt(x, y) {
  if (G.land !== 'salt' || G.state === 'hub' || G.state === 'visit') return null;
  const cx = Math.floor(x / DCH), cy = Math.floor(y / DCH);
  for (let ax = cx - 1; ax <= cx + 1; ax++) for (let ay = cy - 1; ay <= cy + 1; ay++) {
    const p = poolIn(ax, ay);
    if (p && ((x - p.x) / p.r) ** 2 + ((y - p.y) / (p.r * 0.62)) ** 2 < 1) return p;
  }
  return null;
}
function springCheck(g) {
  // a grove planted over a brine pool turns it into a fresh spring and grows faster
  if (G.land !== 'salt') { g.spring = false; return; }
  g.spring = false;
  const x0 = Math.floor(g.minX / DCH) - 1, x1 = Math.floor(g.maxX / DCH) + 1, y0 = Math.floor(g.minY / DCH) - 1, y1 = Math.floor(g.maxY / DCH) + 1;
  for (let cx = x0; cx <= x1 && !g.spring; cx++) for (let cy = y0; cy <= y1; cy++) { const p = poolIn(cx, cy); if (p && groveAt(p.x, p.y) === g) { g.spring = true; break; } }
}
function landSpeed(who) {
  if (G.state !== 'play') return 1;
  if (who === 'player' && LANDS[G.land] && LANDS[G.land].spdK) return LANDS[G.land].spdK;
  if (G.land === 'frost' && who === 'player') return G.pg ? 1.1 : 0.9;
  if (G.land === 'salt') {
    const pool = poolAt(who === 'player' ? G.player.x : who.x, who === 'player' ? G.player.y : who.y);
    if (pool) { if (who === 'player') return groveAt(pool.x, pool.y) ? 1 : 0.75; return 0.7; }
  }
  return 1;
}
function updateLand(dt) {
  if (G.land !== 'ash' || G.state !== 'play') return;
  if (G.stormT === undefined) G.stormT = 70;
  G.stormT -= dt;
  if (G.stormT <= 0 && !G.storm) { G.storm = 9; addMsg('An ember storm! Shelter in a grove!', 2.4, true); Snd.play('warn'); }
  if (G.storm) {
    G.storm -= dt;
    G.emberAcc = (G.emberAcc || 0) + dt;
    while (G.emberAcc > 0.085) {
      G.emberAcc -= 0.085;
      const p = G.player, near = rnd() < 0.35, x = near ? p.x + rr(-90, 90) : G.cam.x + rr(-G.vw / 2, G.vw / 2), y = near ? p.y + rr(-70, 70) : G.cam.y + rr(-G.vh / 2, G.vh / 2);
      G.embers.push({ x, y, t: 0, T: 0.85 });
    }
    if (G.storm <= 0) { G.storm = 0; G.stormT = 62; }
  }
  for (let i = G.embers.length - 1; i >= 0; i--) {
    const m = G.embers[i];
    m.t += dt;
    if (m.t < m.T) continue;
    G.src = 'ember';
    eachNear(m.x, m.y, 34, (e) => { dealDamage(e, 24 * groveDS(), 0, 0, 0, true, true); });
    const p = G.player;
    if (Math.hypot(p.x - m.x, p.y - m.y) < 30 && !groveAt(p.x, p.y)) { G.hsrc = 'ember'; hurtPlayer(7 * dmgScale(G.t) * G.mod.dmg); }
    if (!G.testMode && G.fx.length < 160) G.fx.push({ k: 'boom', x: m.x, y: m.y, r: 30, life: 0.25, max: 0.25, col: '#ff8a3a' });
    removeAt(G.embers, i);
  }
}

// ---- your Sanctuary groves keep growing from every night (heartwood) ----
function heartwoodHome() {
  const s = sanct();
  if (!s.groves.length || !G.groves.length) return 0;
  let total = 0;
  const night = { bloom: 0, glow: 0, thorn: 0, spore: 0, root: 0 };
  for (const g of G.groves) { total += g.life; for (const e of ESS) night[e] += g.ess[e]; }
  const hx = Math.round(Math.min(600, total * 0.05) * 10) / 10;
  if (hx < 1) return 0;
  const nt = ESS.reduce((a, e) => a + night[e], 0) || 1, ws = [];
  for (const o of s.groves) {
    const ot = ESS.reduce((a, e) => a + (o.ess[e] || 0), 0) || 1;
    let w = 0.35;
    for (const e of ESS) w += ((o.ess[e] || 0) / ot) * (night[e] / nt);
    ws.push(w);
  }
  const wt = ws.reduce((a, b) => a + b, 0);
  s.groves.forEach((o, i) => {
    const add = hx * ws[i] / wt, ot = ESS.reduce((a, e) => a + (o.ess[e] || 0), 0) || 1;
    o.life = Math.round((o.life + add) * 10) / 10;
    for (const e of ESS) o.ess[e] = Math.round(((o.ess[e] || 0) + add * (o.ess[e] || 0) / ot) * 10) / 10;
  });
  return hx;
}

// the gloom pushes back as your forest spreads: the gloom gets tougher with your total forest level (up to +35% health)
function updatePressure() {
  if ((G.t * 2 | 0) === ((G.t - STEP) * 2 | 0)) return;
  let lv = 0;
  for (const g of G.groves) if (g.stage >= 3) lv += Math.max(0, (g.lv || 7) - 7);
  const p = G.scale > 0 ? Math.min(0.35, lv / 220) : 0;   // not in the first round: the first size stays gentle
  if (p >= 0.1 && (G.pressure || 0) < 0.1 && G.run && !G.run.pressTip) { G.run.pressTip = true; addMsg('The gloom grows restless as your forest spreads…', 3); }
  G.pressure = p;
}
