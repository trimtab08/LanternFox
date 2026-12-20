// ---------- bosses: who comes when, how each one fights, gloom pools, the eclipse, and their drawing ----------
// Each round draws a dawn boss and two mini bosses from bags, so a run meets them all before any comes back.
function bagPick(key, all) {
  const r = G.run;
  if (!r[key] || !r[key].length) r[key] = all.slice();
  const i = Math.floor(rnd() * r[key].length);
  return r[key].splice(i, 1)[0];
}
function pickDawnBoss() {
  // until you've brought the dawn once, the first dawn is the Gloom Mother
  if (!(Save.d.stats.motherKills > 0) && !G.run.mother && !G.run.dawnFirst) { G.run.dawnFirst = 1; if (!G.run.dawnBag) G.run.dawnBag = BOSS_DAWN.filter((b) => b !== 'mother'); return 'mother'; }
  return bagPick('dawnBag', BOSS_DAWN);
}
function pickMiniBoss() {
  // and the first mini boss you ever meet is the Old Hollow
  if (!(Save.d.stats.hollowKills > 0) && !G.run.hollow && !G.run.miniFirst) { G.run.miniFirst = 1; if (!G.run.miniBag) G.run.miniBag = BOSS_MINI.filter((b) => b !== 'hollow'); return 'hollow'; }
  return bagPick('miniBag', BOSS_MINI);
}
function bossEvents(ev, endlessFrom) {
  if (endlessFrom === undefined) {
    for (const [at, k] of MINI_AT) { const type = pickMiniBoss(); ev.push({ t: NT(at) - 7, k: 'warn', text: BOSS_INFO[type].warn }, { t: NT(at), k: 'boss', type, hpK: k }); }
    const dawn = G.dawnBoss = pickDawnBoss();
    ev.push({ t: DAWN - 10, k: 'warn', text: BOSS_INFO[dawn].warn }, { t: DAWN, k: 'boss', type: dawn });
  } else {
    const dawn = pickDawnBoss();
    ev.push({ t: endlessFrom + 290, k: 'warn', text: ENEMIES[dawn].name + ' comes, angrier than before…' }, { t: endlessFrom + 300, k: 'boss', type: dawn });
  }
}
// the first time you ever meet a boss, a card says what it does
function bossIntro(type) {
  const seen = Save.d.bossSeen || (Save.d.bossSeen = {});
  if (seen[type]) return false;
  seen[type] = 1;
  if (!G.testMode) toast(`${iconImg('gl_' + type, 'ico big')}<div><b>${ENEMIES[type].dawn ? 'Dawn boss' : 'Mini boss'}: ${esc(ENEMIES[type].name)}</b><span>${esc(BOSS_INFO[type].tip)}</span></div>`);
  return true;
}
function bossKilled(type) {
  const k = Save.d.bossKills || (Save.d.bossKills = {});
  k[type] = (k[type] || 0) + 1;
  G.run.bk = G.run.bk || {}; G.run.bk[type] = (G.run.bk[type] || 0) + 1;
}
const bossKinds = (list) => list.filter((t) => (Save.d.bossKills || {})[t] > 0).length;

// ---- helpers ----
function enrage(e, A, text) {
  if (A.enraged || e.hp >= e.max * 0.5) return;
  A.enraged = true; e.spd *= 1.25;
  if (!G.testMode) { addMsg(text, 2, true); Snd.play('warn'); }
}
function moveTo(e, tx, ty, v, dt) { const vx = tx - e.x, vy = ty - e.y, l = Math.hypot(vx, vy) || 1, s = Math.min(l / Math.max(dt, 1e-3), v); e.mx = vx / l * s; e.my = vy / l * s; return l; }
function fan(e, n, spread, spd, dmg) {
  const p = G.player, a0 = Math.atan2(p.y - e.y, p.x - e.x);
  for (let i = 0; i < n; i++) { const a = a0 + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0); fireOrb(e.x, e.y, Math.cos(a), Math.sin(a), spd, dmg); }
}
function ring(e, n, spd, dmg, off) { for (let i = 0; i < n; i++) { const a = (off || 0) + i * TAU / n; fireOrb(e.x, e.y, Math.cos(a), Math.sin(a), spd, dmg); } }
function hitsLine(x, y, a, len, w) { const p = G.player, dx = p.x - x, dy = p.y - y, t = dx * Math.cos(a) + dy * Math.sin(a), s = -dx * Math.sin(a) + dy * Math.cos(a); return t > -p.r && t < len && Math.abs(s) < w + p.r * 0.45; }
function spawnRing(type, cx, cy, n, r) { for (let i = 0; i < n; i++) { const a = i * TAU / n; if (G.enemies.length < ENEMY_CAP) spawnEnemy(type, cx + Math.cos(a) * r, cy + Math.sin(a) * r); } }

// ---- gloom pools: blight, mud and spores on the ground ----
G.bpools = [];
function addPool(kind, x, y, r, life, dmg, land) { if (G.bpools.length < 30) G.bpools.push({ kind, x, y, r, t: 0, land: land || 0.35, life, dmg: dmg || 0 }); }
function updatePools(dt) {
  if (!G.bpools.length) return;
  const p = G.player;
  for (let i = G.bpools.length - 1; i >= 0; i--) {
    const b = G.bpools[i]; b.t += dt;
    if (b.t > b.land + b.life) { removeAt(G.bpools, i); continue; }
    if (b.dmg && b.t >= b.land && G.t >= (G.poolHitT || 0) && Math.hypot((p.x - b.x) / b.r, (p.y - b.y) / (b.r * 0.62)) < 1) { G.poolHitT = G.t + 0.5; G.hsrc = 'pool'; hurtPlayer(b.dmg); }
  }
}
function poolSlow() {
  const p = G.player; let s = 1;
  for (const b of G.bpools) if (b.t >= b.land && Math.hypot((p.x - b.x) / b.r, (p.y - b.y) / (b.r * 0.62)) < 1) s = Math.min(s, POOL[b.kind].slow);
  return s;
}
function poolsInLoop(poly) {
  let n = 0;
  for (let i = G.bpools.length - 1; i >= 0; i--) { const b = G.bpools[i]; if (inPoly(b.x, b.y, poly)) { removeAt(G.bpools, i); n++; if (!G.testMode) burst(b.x, b.y, 10, POOL[b.kind].col, 90, 0.5); } }
  return n;
}
function drawPools() {
  for (const b of G.bpools) {
    if (!inView(b.x, b.y, b.r + 20)) continue;
    const P = POOL[b.kind], land = Math.min(1, b.t / b.land), fade = Math.min(1, (b.land + b.life - b.t) / 0.8), a = land * fade;
    ctx.globalAlpha = 0.5 * a; ctx.fillStyle = P.col; ell(ctx, b.x, b.y, b.r * (0.6 + 0.4 * land), b.r * 0.62 * (0.6 + 0.4 * land)); ctx.fill();
    ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = P.rim; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ell(ctx, b.x, b.y, b.r, b.r * 0.62); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 0.55 * a; ctx.fillStyle = P.rim;
    for (let k = 0; k < 5; k++) { const q = k * 1.7 + b.x * 0.01, rr0 = b.r * (0.25 + 0.5 * ((k * 0.37) % 1)); circ(ctx, b.x + Math.cos(q + G.t * 0.6) * rr0, b.y + Math.sin(q + G.t * 0.6) * rr0 * 0.62 - ((G.t * 18 + k * 9) % 14), 2.5); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}

// ---- the eclipse: everything but the light around you goes dark ----
function drawEclipse() {
  const left = G.eclipseT - G.t; if (!(left > 0)) return;
  const k = Math.min(1, left / 0.8, (9 - left) / 0.8), p = G.player, W = cv.width, H = cv.height;
  const sx = ROX + p.x * RK, sy = ROY + p.y * RK, r0 = 110 * RK, r1 = 250 * RK;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(sx, sy, r0, sx, sy, r1);
  g.addColorStop(0, 'rgba(4,2,12,0)'); g.addColorStop(1, `rgba(4,2,12,${(0.86 * k).toFixed(3)})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---- how each boss fights ----
const WYRM_GAP = 0.95;
const BOSS_AI = {
  // the Bramble Wyrm: weaves toward you, coils around you and squeezes thorns inward, lunges, then reels dizzy
  wyrm(e, A, dt, dx, dy, d) {
    const p = G.player, sp = e.spd;
    if (!A.segs) { A.segs = []; const N = e.d.segs; for (let i = 0; i < N; i++) A.segs.push({ sg: 1, e, x: e.x - (i + 1) * 26, y: e.y, r: e.r * (0.82 - 0.42 * i / N), a: 0 }); }
    enrage(e, A, 'The Bramble Wyrm thrashes in fury!');
    if (A.mode === 'walk') {
      A.w = (A.w || 0) + dt * 3.2; const wob = Math.sin(A.w) * 0.6;
      e.mx = (dx - dy * wob) * sp; e.my = (dy + dx * wob) * sp;
      if (A.t <= 0) {
        A.n++; const pat = A.n % 4;
        if (pat === 1) { A.mode = 'coil'; A.t = 3.4; A.ang = Math.atan2(e.y - p.y, e.x - p.x); A.dir = rnd() < 0.5 ? 1 : -1; if (!G.testMode) addMsg('The Wyrm coils around you!', 1.6); }
        else if (pat === 3) { A.mode = 'spit'; A.t = 1.4; A.k = 0; A.f = 0; }
        else { A.mode = 'lungeWind'; A.t = 0.8; A.ax = dx; A.ay = dy; G.fx.push({ k: 'line', x: e.x, y: e.y, a: Math.atan2(dy, dx), len: 470, w: e.r * 1.05, life: 0.8, max: 0.8 }); }
      }
    } else if (A.mode === 'coil') {
      const R = 150 + 95 * Math.max(0, A.t / 3.4);
      A.ang += A.dir * dt * Math.min(A.enraged ? 2.5 : 2.1, sp * 3.3 * 0.8 / R);   // never faster than the head can follow, so it circles, not cuts in
      moveTo(e, p.x + Math.cos(A.ang) * R, p.y + Math.sin(A.ang) * R, sp * 3.3, dt);
      if (A.t <= 0) {
        for (let i = 0; i < A.segs.length; i += 2) { const s = A.segs[i], ux = p.x - s.x, uy = p.y - s.y, ul = Math.hypot(ux, uy) || 1; fireOrb(s.x, s.y, ux / ul, uy / ul, 105, e.dmg * 0.42); }
        if (!G.testMode) Snd.play('zap');
        A.mode = 'rest'; A.t = 1.1;
      }
    } else if (A.mode === 'lungeWind') {
      e.mx = dx * sp * 0.1; e.my = dy * sp * 0.1;
      if (A.t <= 0) { A.mode = 'lunge'; A.t = 0.75; shake(5); }
    } else if (A.mode === 'lunge') {
      e.mx = A.ax * 640; e.my = A.ay * 640;
      cutTrailNear(e.x, e.y, e.r + 8);
      if (A.t <= 0) {
        A.mode = 'rest'; A.t = A.enraged ? 1.6 : 2.1; A.dizzy = 1;   // dizzy after a lunge: the moment to loop it
        if (A.enraged) { const s = A.segs[A.segs.length - 1]; for (let i = 0; i < 3; i++) if (G.enemies.length < ENEMY_CAP) spawnEnemy('bramble', s.x + rr(-20, 20), s.y + rr(-20, 20)); }
      }
    } else if (A.mode === 'spit') {
      e.mx = dx * sp * 0.2; e.my = dy * sp * 0.2; A.k += dt;
      while (A.k > 0.38 && A.f < 3) { A.k -= 0.38; A.f++; fan(e, 5, 0.9, 150, e.dmg * 0.45); if (!G.testMode) Snd.play('zap'); }
      if (A.t <= 0) { A.mode = 'rest'; A.t = 1.0; }
    } else if (A.mode === 'rest') { if (A.t <= 0) { A.mode = 'walk'; A.t = 1.8; A.dizzy = 0; } }
    // the body follows the head, link by link
    let px = e.x, py = e.y, pr = e.r * 0.75;
    for (const s of A.segs) {
      const vx = s.x - px, vy = s.y - py, l = Math.hypot(vx, vy) || 1, gap = (s.r + pr) * WYRM_GAP * 0.62;
      if (l > gap) { s.x = px + vx / l * gap; s.y = py + vy / l * gap; }
      s.a = Math.atan2(py - s.y, px - s.x); px = s.x; py = s.y; pr = s.r;
    }
    if (G.t >= (A.bodyHitT || 0)) for (const s of A.segs) if (Math.hypot(p.x - s.x, p.y - s.y) < s.r + p.r * 0.5) { G.hsrc = 'wyrm'; hurtPlayer(e.dmg * 0.4); A.bodyHitT = G.t + 0.9; break; }
  },
  // the Moonless Eye: keeps its distance, sweeps a burning gaze, weeps tears of gloom, blinks away, and swallows the light
  eye(e, A, dt, dx, dy, d) {
    const p = G.player, sp = e.spd;
    if (!A.orb) A.orb = rnd() < 0.5 ? 1 : -1;
    enrage(e, A, 'The Moonless Eye burns brighter!');
    for (const [k, f] of [['ec1', 0.7], ['ec2', 0.35]]) if (!A[k] && e.hp < e.max * f) { A[k] = 1; G.eclipseT = G.t + 9; spawnRing('shade', p.x, p.y, 6, 270); if (!G.testMode) { addMsg('The Moonless Eye swallows the light!', 2.6, true); Snd.play('warn'); } }
    const hover = () => { const kk = clamp((d - 225) / 80, -1, 1); e.mx = (dx * kk - dy * 0.4 * A.orb) * sp; e.my = (dy * kk + dx * 0.4 * A.orb) * sp; };
    if (A.mode === 'walk') {
      hover();
      if (A.t <= 0) {
        A.n++; const pat = A.n % 3;
        if (pat === 1 || (pat === 0 && A.enraged)) { A.mode = 'gazeWind'; A.t = 1.0; A.a0 = Math.atan2(dy, dx); A.sd = rnd() < 0.5 ? 1 : -1; A.tel = { k: 'line', x: e.x, y: e.y, a: A.a0 - A.sd * 0.45, len: 900, w: 10, life: 1.0, max: 1.0 }; G.fx.push(A.tel); }
        else if (pat === 2) { A.mode = 'tears'; A.t = 1.5; A.k = 0; A.f = 0; }
        else { A.mode = 'blinkOut'; A.t = 0.45; }
      }
    } else if (A.mode === 'gazeWind') {
      e.mx = 0; e.my = 0; A.tel.x = e.x; A.tel.y = e.y;
      if (A.t <= 0) {
        A.mode = 'gaze'; A.t = 1.8; A.ba = A.a0 - A.sd * 0.45;
        A.beams = [{ k: 'line', beam: 1, x: e.x, y: e.y, a: A.ba, len: 900, w: 24, life: 1.8, max: 1.8 }];
        if (A.enraged) A.beams.push({ k: 'line', beam: 1, x: e.x, y: e.y, a: A.ba + Math.PI, len: 900, w: 24, life: 1.8, max: 1.8 });
        G.fx.push(...A.beams); if (!G.testMode) Snd.play('zap');
      }
    } else if (A.mode === 'gaze') {
      e.mx = 0; e.my = 0; A.ba += A.sd * dt * (A.enraged ? 0.75 : 0.55);
      A.k = (A.k || 0) + dt;
      A.beams.forEach((b, i) => { b.x = e.x; b.y = e.y; b.a = A.ba + i * Math.PI; });
      for (const b of A.beams) if (G.t >= (A.beamHitT || 0) && hitsLine(b.x, b.y, b.a, b.len, b.w)) { A.beamHitT = G.t + 0.45; G.hsrc = 'eye'; hurtPlayer(e.dmg * 0.55); }
      // its gaze burns away your light trail
      if (A.k > 0.12) { A.k = 0; for (const b of A.beams) for (let s = 60; s < b.len; s += 48) cutTrailNear(b.x + Math.cos(b.a) * s, b.y + Math.sin(b.a) * s, 22); }
      if (A.t <= 0) { A.mode = 'rest'; A.t = A.enraged ? 1.0 : 1.4; }
    } else if (A.mode === 'tears') {
      hover(); e.mx *= 0.4; e.my *= 0.4; A.k += dt;
      while (A.k > 0.42 && A.f < 3) { A.k -= 0.42; A.f++; fan(e, 7, 1.2, 125, e.dmg * 0.55); if (!G.testMode) Snd.play('zap'); }
      if (A.t <= 0) { A.mode = 'rest'; A.t = 1.0; }
    } else if (A.mode === 'blinkOut') {
      e.fade = Math.max(0, A.t / 0.45);
      if (A.t <= 0) {
        const a = Math.atan2(e.y - p.y, e.x - p.x) + Math.PI + rr(-0.6, 0.6);
        e.x = p.x + Math.cos(a) * 270; e.y = p.y + Math.sin(a) * 270;
        if (G.area) { const k = areaK(e.x, e.y, 0); if (k > 0.95) { e.x = p.x - (e.x - p.x) * 0.6; e.y = p.y - (e.y - p.y) * 0.6; } }
        A.mode = 'blinkIn'; A.t = 0.45; if (!G.testMode) burst(e.x, e.y, 20, '#a8dcff', 160, 0.6);
      }
    } else if (A.mode === 'blinkIn') {
      e.fade = 1 - Math.max(0, A.t / 0.45);
      if (A.t <= 0) { e.fade = undefined; A.mode = 'tears'; A.t = 1.5; A.k = 0; A.f = 0; }
    } else if (A.mode === 'rest') { hover(); e.mx *= 0.3; e.my *= 0.3; if (A.t <= 0) { A.mode = 'walk'; A.t = 1.6; } }
  },
  // the Withering Queen: drains your best grove, drops blight pools, calls moth swarms
  blight(e, A, dt, dx, dy, d) {
    const p = G.player, sp = e.spd;
    enrage(e, A, 'The Withering Queen shrieks!');
    if (A.mode === 'walk') {
      e.mx = dx * sp; e.my = dy * sp;
      if (A.t <= 0) {
        A.n++; const pat = A.n % 3;
        const g = pat === 1 ? bestGroveNear(p.x, p.y, 1100) : null;
        if (g) { A.mode = 'seek'; A.t = 5; A.g = g; }
        else if (pat === 2 || pat === 1) { A.mode = 'dust'; A.t = 1.8; A.k = 0; const l = Math.hypot(p.x - e.x, p.y - e.y) || 1; A.tx = p.x + (p.x - e.x) / l * 220; A.ty = p.y + (p.y - e.y) / l * 220; }
        else { A.mode = 'swarm'; A.t = 1.2; spawnRing('moth', e.x, e.y, A.enraged ? 14 : 10, 120); ring(e, 18, 120, e.dmg * 0.5); if (!G.testMode) addMsg('Moths pour from her wings!', 1.4); }
      }
    } else if (A.mode === 'seek') {
      const g = A.g;
      if (!g || !G.groves.includes(g) || g.stage < 2) { A.mode = 'rest'; A.t = 0.8; return; }
      if (moveTo(e, g.cx, g.cy - 10, sp * 1.7, dt) < 26 || A.t <= 0) {
        A.mode = 'drain'; A.t = A.enraged ? 7 : 6; A.dk = 0; A.hp0 = e.hp;
        if (!G.testMode) addMsg(G.run.drainTip ? 'The Queen drains a grove!' : 'The Withering Queen drains your grove! Hit her or loop her to drive her off!', 3, true); G.run.drainTip = 1;
      }
    } else if (A.mode === 'drain') {
      const g = A.g; e.mx = 0; e.my = 0; A.dk += dt;
      if (!G.testMode && G.parts.length < 520 && rnd() < dt * 14 && g.slots.length) { const s = g.slots[Math.floor(rnd() * g.slots.length)]; G.parts.push({ x: s.x, y: s.y - 10, vx: (e.x - s.x) * 1.2, vy: (e.y - s.y) * 1.2, life: 0.8, max: 0.8, sz: 2.6, col: '#d6ff7a', glow: true, drag: 0 }); }
      if (A.dk >= (A.enraged ? 1.6 : 2.4)) {
        A.dk = 0;
        if (G.groves.includes(g) && g.stage >= 2) { stageDown(g); e.hp = Math.min(e.max, e.hp + e.max * 0.02); G.run.drained = (G.run.drained || 0) + 1; } else A.t = 0;
      }
      const driven = e.exposedT > G.t || A.hp0 - e.hp > e.max * 0.05;
      if (driven || A.t <= 0 || !G.groves.includes(g)) { if (driven && !G.testMode) addMsg('You drove the Queen off your grove!', 1.8, true); A.mode = 'rest'; A.t = 1.4; }
    } else if (A.mode === 'dust') {
      moveTo(e, A.tx, A.ty, sp * 1.9, dt); A.k += dt;
      while (A.k > 0.36) { A.k -= 0.36; addPool('blight', e.x + rr(-12, 12), e.y + rr(-8, 8), A.enraged ? 70 : 60, 7, e.dmg * POOL.blight.dmg); }
      if (A.t <= 0) { A.mode = 'rest'; A.t = 1.0; }
    } else if (A.mode === 'swarm') { e.mx = dx * sp * 0.3; e.my = dy * sp * 0.3; if (A.t <= 0) { A.mode = 'rest'; A.t = 0.8; } }
    else if (A.mode === 'rest') { e.mx = dx * sp * 0.3; e.my = dy * sp * 0.3; if (A.t <= 0) { A.mode = 'walk'; A.t = 1.6; } }
  },
  // the Mire Toad: two big hops (out of the ring!), a tongue that pulls you in, and a croak of gloomlings
  toad(e, A, dt, dx, dy, d) {
    const p = G.player, sp = e.spd;
    e.fr = A.mode === 'air' ? 1 : 0;
    if (A.mode === 'walk') {
      e.mx = dx * sp; e.my = dy * sp;
      if (A.t <= 0) {
        A.n++; const pat = A.n % 4;
        if (pat === 1 || pat === 2) {
          const l = Math.min(d, 300); A.sx = e.x; A.sy = e.y; A.tx = e.x + dx * l; A.ty = e.y + dy * l;
          A.mode = 'crouch'; A.t = 0.6; G.fx.push({ k: 'tele', x: A.tx, y: A.ty, r: 82, life: 1.1, max: 1.1 });
        } else if (pat === 3) { A.mode = 'tongueWind'; A.t = 0.7; A.a = Math.atan2(dy, dx); G.fx.push({ k: 'line', x: e.x, y: e.y, a: A.a, len: 340, w: 20, life: 0.7, max: 0.7 }); }
        else { A.mode = 'rest'; A.t = 1.2; spawnRing('blob', e.x, e.y, 8, 70); if (!G.testMode) addMsg('Gloom tadpoles!', 1.4); }
      }
    } else if (A.mode === 'crouch') { if (A.t <= 0) { A.mode = 'air'; A.t = 0.5; } }
    else if (A.mode === 'air') {
      const k = 1 - Math.max(0, A.t) / 0.5; e.x = A.sx + (A.tx - A.sx) * k; e.y = A.sy + (A.ty - A.sy) * k; e.mx = 0; e.my = 0;
      if (A.t <= 0) {
        if (Math.hypot(p.x - e.x, p.y - e.y) < 82 + p.r * 0.5) { G.hsrc = 'toad'; hurtPlayer(e.dmg * 0.9); }
        G.fx.push({ k: 'boom', x: e.x, y: e.y, r: 82, life: 0.45, max: 0.45, col: '#8a9a50' });
        cutTrailNear(e.x, e.y, 82); { const a = rnd() * TAU; addPool('mud', e.x + Math.cos(a) * 95, e.y + Math.sin(a) * 60, 50, 5, 0, 0.1); }   // mud splashes beside it, not under you
        if (!G.testMode) { burst(e.x, e.y, 22, '#6a7a40', 220, 0.6); shake(8); Snd.play('boom'); }
        A.hops = (A.hops || 0) + 1;
        A.mode = A.n % 4 === 2 ? 'rest' : 'walk'; A.t = A.n % 4 === 2 ? 1.6 : 0.35;
      }
    } else if (A.mode === 'tongueWind') { if (A.t <= 0) { A.mode = 'tongue'; A.t = 0.3; G.fx.push({ k: 'tongue', x: e.x, y: e.y, a: A.a, len: 340, life: 0.3, max: 0.3 }); if (hitsLine(e.x, e.y, A.a, 340, 20)) { G.hsrc = 'toad'; hurtPlayer(e.dmg * 0.8); const l = Math.hypot(e.x - p.x, e.y - p.y) || 1, pull = Math.min(120, l - e.r - p.r); p.x += (e.x - p.x) / l * pull; p.y += (e.y - p.y) / l * pull; if (!G.testMode) addMsg('Its tongue pulls you in!', 1.2); } } }
    else if (A.mode === 'tongue') { if (A.t <= 0) { A.mode = 'rest'; A.t = 1.2; } }
    else if (A.mode === 'rest') { if (A.t <= 0) { A.mode = 'walk'; A.t = 1.2; } }
  },
  // the Lantern Thief: circles you, swoops through your light trail twice, then perches to catch its breath
  thief(e, A, dt, dx, dy, d) {
    const p = G.player, sp = e.spd;
    if (!A.orb) A.orb = rnd() < 0.5 ? 1 : -1;
    if (A.mode === 'walk') {
      const kk = clamp((d - 200) / 80, -1, 1); e.mx = (dx * kk - dy * 0.8 * A.orb) * sp; e.my = (dy * kk + dx * 0.8 * A.orb) * sp;
      if (A.t <= 0) {
        A.n++;
        if (A.n % 3) { A.sw = 0; startSwoop(e, A, dx, dy, d); }
        else { A.mode = 'rest'; A.t = 1.0; spawnRing('wisp', e.x, e.y, 6, 50); ring(e, 12, 110, e.dmg * 0.6, rnd()); if (!G.testMode) addMsg('Stolen wisps flee its sack!', 1.4); }
      }
    } else if (A.mode === 'swoopWind') { e.mx = 0; e.my = 0; if (A.t <= 0) { A.mode = 'swoop'; A.t = A.len / 780; } }
    else if (A.mode === 'swoop') {
      e.mx = A.ax * 780; e.my = A.ay * 780;
      const n = G.trail.length; cutTrailNear(e.x, e.y, 34);
      if (G.trail.length < n && !G.run.thiefTip) { G.run.thiefTip = 1; if (!G.testMode) addMsg('It stole your light!', 1.6, true); }
      if (A.t <= 0) { A.sw++; if (A.sw < 2) startSwoop(e, A, (p.x - e.x) / (Math.hypot(p.x - e.x, p.y - e.y) || 1), (p.y - e.y) / (Math.hypot(p.x - e.x, p.y - e.y) || 1), Math.hypot(p.x - e.x, p.y - e.y)); else { A.mode = 'rest'; A.t = 2.2; A.perch = 1; } }
    } else if (A.mode === 'rest') { e.mx = 0; e.my = 0; if (A.t <= 0) { A.mode = 'walk'; A.t = 1.4; A.perch = 0; } }
  },
  // the Gloomcap Elder: spore clouds where you stand, a closing fairy ring of shrooms, and bursts of spores
  elder(e, A, dt, dx, dy, d) {
    const p = G.player, sp = e.spd;
    if (A.mode === 'walk') {
      e.mx = dx * sp; e.my = dy * sp;
      if (A.t <= 0) {
        A.n++; const pat = A.n % 3;
        if (pat === 1) { A.mode = 'sporeWind'; A.t = 0.9; A.spots = [[p.x, p.y]]; for (let i = 0; i < 2; i++) { const a = rnd() * TAU; A.spots.push([p.x + Math.cos(a) * rr(90, 150), p.y + Math.sin(a) * rr(60, 110)]); } for (const [x, y] of A.spots) G.fx.push({ k: 'tele', x, y, r: 70, life: 0.9, max: 0.9 }); }
        else if (pat === 2) { A.mode = 'rest'; A.t = 1.4; spawnRing('shroom', p.x, p.y, 10, 230); if (!G.testMode) addMsg('A ring of shrooms closes in!', 1.4); }
        else { A.mode = 'puff'; A.t = 1.3; A.k = 0; A.f = 0; }
      }
    } else if (A.mode === 'sporeWind') { e.mx = 0; e.my = 0; if (A.t <= 0) { for (const [x, y] of A.spots) addPool('spore', x, y, 70, 6, e.dmg * POOL.spore.dmg, 0.05); A.mode = 'rest'; A.t = 1.2; if (!G.testMode) Snd.play('boom'); } }
    else if (A.mode === 'puff') {
      e.mx = 0; e.my = 0; A.k += dt;
      while (A.k > 0.4 && A.f < 3) { A.k -= 0.4; A.f++; ring(e, 14, 115, e.dmg * 0.6, A.f * 0.22); if (!G.testMode) Snd.play('zap'); }
      if (A.t <= 0) { A.mode = 'rest'; A.t = 1.2; }
    } else if (A.mode === 'rest') { e.mx = dx * sp * 0.4; e.my = dy * sp * 0.4; if (A.t <= 0) { A.mode = 'walk'; A.t = 1.8; } }
  },
};
function startSwoop(e, A, dx, dy, d) {
  A.mode = 'swoopWind'; A.t = 0.6; A.ax = dx; A.ay = dy; A.len = d + 260;
  G.fx.push({ k: 'line', x: e.x, y: e.y, a: Math.atan2(dy, dx), len: A.len, w: e.r * 0.9, life: 0.6, max: 0.6 });
}
function bestGroveNear(x, y, R) {
  let best = null, bs = -1;
  for (const g of G.groves) { if (g.stage < 2) continue; const dd = Math.hypot(g.cx - x, g.cy - y); if (dd > R) continue; const s = g.stage * 1000 + (g.life || 0) - dd; if (s > bs) { bs = s; best = g; } }
  return best;
}

// ---- drawing: the Wyrm's body, beams and tongues ----
let WYRM_SEG = null;
function drawWyrmSeg(s) {
  if (!WYRM_SEG) WYRM_SEG = buildWyrmSeg();
  const S = WYRM_SEG, sz = S.S * (s.r / S.R), e = s.e;
  ctx.setTransform(RK, 0, 0, RK, ROX + s.x * RK, ROY + s.y * RK); ctx.rotate(s.a);
  if (e.ai && e.ai.mode === 'rest' && e.ai.dizzy) ctx.globalAlpha = 0.88;
  ctx.drawImage(S.cv, -sz / 2, -sz / 2, sz, sz);
  if (e.flash > 0) { ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.6; ctx.drawImage(S.fv, -sz / 2, -sz / 2, sz, sz); }
  ctx.globalAlpha = 1;
}
function drawBeam(f) {
  const t = 1 - f.life / f.max, a = Math.min(1, f.life / 0.2, (f.max - f.life) / 0.12 + 0.3);
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a);
  ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#7ab8ff'; ctx.fillRect(0, -f.w * 1.6, f.len, f.w * 3.2);
  ctx.globalAlpha = 0.75 * a; ctx.fillStyle = '#cfeaff'; ctx.fillRect(0, -f.w * 0.75, f.len, f.w * 1.5);
  ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, -f.w * 0.25 - Math.sin(t * 40) * 1.5, f.len, f.w * 0.5);
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawTongue(f) {
  const k = Math.sin(Math.min(1, 1 - f.life / f.max) * Math.PI), len = f.len * k;
  ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a);
  ctx.strokeStyle = '#d0607a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(len, 0); ctx.stroke();
  ctx.fillStyle = '#e07890'; circ(ctx, len, 0, 10); ctx.fill();
  ctx.restore();
}
// the dizzy Wyrm and the perched Thief show little stars: the moment to loop them
function drawBossTells() {
  for (const e of G.bosses) {
    if (e.dead || !e.ai || !(e.ai.mode === 'rest' && (e.ai.dizzy || e.ai.perch))) continue;
    for (let k = 0; k < 3; k++) { const a = G.t * 4 + k * TAU / 3; ctx.fillStyle = '#ffe58a'; star(ctx, e.x + Math.cos(a) * e.r * 0.7, e.y - e.r * 1.05 + Math.sin(a) * e.r * 0.18, 6, 2.6, 5); ctx.fill(); }
  }
}

// ---- the Field Guide's list of bosses ----
function bossGuideHTML() {
  const k = Save.d.bossKills || {}, seen = Save.d.bossSeen || {};
  const card = (t) => { const met = seen[t] || k[t]; return `<div class="gcard${met ? '' : ' unk'}">${met ? iconImg('gl_' + t, 'gart') : '<span class="gart gq">?</span>'}<b>${met ? esc(ENEMIES[t].name) : '???'}</b><span class="gsig">${met ? esc(BOSS_INFO[t].tip) : 'Not met yet'}</span><span class="gn">${k[t] ? 'Defeated ×' + k[t] : met ? 'Not yet defeated' : ''}</span></div>`; };
  return `<p class="hint small gnote">Dawn bosses (${bossKinds(BOSS_DAWN)}/${BOSS_DAWN.length} defeated): a different one waits at the end of every round. Beat it to bring the dawn.</p><div class="ggrid wild">${BOSS_DAWN.map(card).join('')}</div>`
    + `<p class="hint small gnote">Mini bosses (${bossKinds(BOSS_MINI)}/${BOSS_MINI.length} defeated): two come in every round, at ${fmtTime(NT(MINI_AT[0][0]))} and ${fmtTime(NT(MINI_AT[1][0]))}.</p><div class="ggrid wild">${BOSS_MINI.map(card).join('')}</div>`;
}
