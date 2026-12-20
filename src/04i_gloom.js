// ---------- the new gloom's behaviour ----------
Object.assign(KILL_W, { puffbloat: 2, boar: 3, weaver: 2, shade: 1, mender: 3, rootworm: 3 });
G.webs = [];

// per-enemy movement for the new kinds; returns [mx, my], or null to keep the usual chase
function gloomAI(e, dt, dx, dy, d, sp) {
  const S = e.st || (e.st = { m: 'walk', t: rr(1, 2.5) }), p = G.player;
  S.t -= dt;
  switch (e.d.ai) {
    case 'boar': {
      // walk, wind up (a warning line), charge in a straight line, catch its breath
      if (S.m === 'walk') { if (S.t <= 0 && d < 330 && inView(e.x, e.y, -20)) { S.m = 'wind'; S.t = 0.8; S.ax = dx; S.ay = dy; } return [dx * sp * 0.8, dy * sp * 0.8]; }
      if (S.m === 'wind') { if (S.t <= 0) { S.m = 'dash'; S.t = 0.62; if (!G.testMode) Snd.play('swipe'); } return [0, 0]; }
      if (S.m === 'dash') { if (S.t <= 0) { S.m = 'rest'; S.t = 0.8; } const v = sp > 0 ? e.spd * 7.4 : 0; return [S.ax * v, S.ay * v]; }
      if (S.t <= 0) { S.m = 'walk'; S.t = rr(1.8, 3.2); }
      return [0, 0];
    }
    case 'weaver': {
      // keep its distance, circle, and fling a web where you stand
      const want = 175, side = e.id % 2 ? 1 : -1;
      let mx = -dy * sp * 0.8 * side, my = dx * sp * 0.8 * side;
      if (d > want + 40) { mx += dx * sp; my += dy * sp; } else if (d < want - 40) { mx -= dx * sp; my -= dy * sp; }
      if (S.t <= 0) { S.t = rr(3.6, 5); if (d < 340 && inView(e.x, e.y, -10) && G.webs.length < 10) G.webs.push({ x: p.x + rr(-14, 14), y: p.y + rr(-10, 10), sx: e.x, sy: e.y - 8, r: 50, t: 0, land: 0.75, life: 6.5 }); }
      return [mx, my];
    }
    case 'shade': {
      // flickers out and back in a little closer; it can't be hit while faded
      if (S.m === 'walk') { if (S.t <= 0 && d > 90) { S.m = 'out'; S.t = 0.35; } const w = Math.sin(G.t * 3 + e.ph) * 0.5; return [(dx - dy * w) * sp, (dy + dx * w) * sp]; }
      if (S.m === 'out') {
        e.fade = Math.max(0, S.t / 0.35); e.under = e.fade < 0.5;
        if (S.t <= 0) { const a = Math.atan2(-dy, -dx) + rr(-0.7, 0.7), r = Math.max(70, d - rr(110, 160)); e.x = p.x + Math.cos(a) * r; e.y = p.y + Math.sin(a) * r * 0.85; S.m = 'in'; S.t = 0.35; }
        return [0, 0];
      }
      e.fade = 1 - Math.max(0, S.t / 0.35); e.under = e.fade < 0.5;
      if (S.t <= 0) { S.m = 'walk'; S.t = rr(2.6, 4); e.fade = 1; e.under = false; }
      return [0, 0];
    }
    case 'mender': {
      // hangs back behind the others and mends them
      let mx = dx * sp, my = dy * sp;
      if (d < 230) { mx = -dx * sp * 0.7 + -dy * sp * 0.4; my = -dy * sp * 0.7 + dx * sp * 0.4; }
      if (S.t <= 0) {
        S.t = 2.2; let n = 0;
        eachNear(e.x, e.y, 150, (o) => { if (o === e || o.boss || o.hp >= o.max) return; o.hp = Math.min(o.max, o.hp + o.max * 0.12); n++; if (!G.testMode && G.fx.length < 300) G.fx.push({ k: 'mend', x: e.x, y: e.y - 10, x2: o.x, y2: o.y - 4, life: 0.5, max: 0.5 }); });
        if (n && !G.testMode) G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 60, life: 0.5, max: 0.5, col: '#7dffb0' });
      }
      return [mx, my];
    }
    case 'worm': {
      // burrows towards you, rises with a warning, bursts up, then digs back in
      if (S.m === 'walk') { S.m = 'under'; S.t = rr(2, 3.5); }
      if (S.m === 'under') {
        e.under = true;
        if (S.t <= 0 || d < 26) { S.m = 'rise'; S.t = 0.7; }
        return [dx * sp * 1.35, dy * sp * 1.35];
      }
      if (S.m === 'rise') {
        if (S.t <= 0) {
          S.m = 'up'; S.t = 2.6; e.under = false;
          if (Math.hypot(p.x - e.x, p.y - e.y) < 50 + p.r) { G.hsrc = 'rootworm'; hurtPlayer(e.dmg * 1.3); }
          if (!G.testMode) { G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 56, life: 0.45, max: 0.45, col: '#c89060' }); burst(e.x, e.y, 10, '#8a6040', 120, 0.5); shake(3); }
        }
        return [0, 0];
      }
      if (S.t <= 0) { S.m = 'under'; S.t = rr(2.5, 4); }
      return [dx * sp * 0.5, dy * sp * 0.5];
    }
  }
  return null;
}
// a Puffbloat bursts into Gloomlings
function gloomOnDeath(e) {
  if (!e.d.split || e.demo || G.enemies.length > ENEMY_CAP - 4) return;
  for (let k = 0; k < e.d.split; k++) { const a = k * TAU / e.d.split + rnd(); const c = spawnEnemy('blob', e.x + Math.cos(a) * 14, e.y + Math.sin(a) * 12, { spdMul: 1.1 }); c.kbx = Math.cos(a) * 160; c.kby = Math.sin(a) * 160; }
  if (!G.testMode) burst(e.x, e.y, 14, '#ffd84a', 140, 0.5);
}
// webs: thrown, they land after a moment and slow you while you stand in them
function updateWebs(dt) {
  for (let i = G.webs.length - 1; i >= 0; i--) { const w = G.webs[i]; w.t += dt; if (w.t > w.land + w.life) removeAt(G.webs, i); }
}
function webSlow() {
  if (G.state !== 'play') return 1;
  const ps = G.bpools.length ? poolSlow() : 1;   // boss pools (mud, blight, spores) slow you too
  if (!G.webs.length) return ps;
  const p = G.player;
  for (const w of G.webs) if (w.t >= w.land && Math.hypot((p.x - w.x) / w.r, (p.y - w.y) / (w.r * 0.6)) < 1) return Math.min(0.55, ps);
  return ps;
}
function websInLoop(poly) {
  let n = 0;
  for (let i = G.webs.length - 1; i >= 0; i--) { const w = G.webs[i]; if (inPoly(w.x, w.y, poly)) { removeAt(G.webs, i); n++; if (!G.testMode) burst(w.x, w.y, 8, '#e8ffd0', 80, 0.4); } }
  return n;
}
// the first time you see each new kind, it is introduced
function updateGloomIntro() {
  if (G.testMode || G.state !== 'play' || ((G.t * 2) | 0) === G.introTick) return;
  G.introTick = (G.t * 2) | 0;
  const seen = Save.d.seenGloom || (Save.d.seenGloom = {});
  for (const e of G.enemies) {
    if (e.dead || !GLOOM_INTRO[e.type] || seen[e.type] || !inView(e.x, e.y, -30)) continue;
    seen[e.type] = 1; Save.write();
    toast(`${iconImg('gl_' + e.type, 'ico big')}<div><b>New gloom: ${esc(e.d.name)}</b><span>${esc(GLOOM_INTRO[e.type])}</span></div>`);
    break;
  }
}
// drawn on the ground: webs and the warnings for charges and risings
function drawGloomGround() {
  for (const w of G.webs) {
    if (!inView(w.x, w.y, w.r + 40)) continue;
    if (w.t < w.land) {
      // the glob arcs through the air towards where you stood; a ring shows where it lands
      const k = w.t / w.land, gx = w.sx + (w.x - w.sx) * k, gy = w.sy + (w.y - w.sy) * k - Math.sin(k * Math.PI) * 70;
      ctx.strokeStyle = `rgba(220,255,180,${(0.25 + 0.4 * k).toFixed(3)})`; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]); ell(ctx, w.x, w.y, w.r * (1.3 - 0.3 * k), w.r * 0.6 * (1.3 - 0.3 * k)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#e8ffd0'; circ(ctx, gx, gy, 4); ctx.fill();
      continue;
    }
    const a = Math.min(1, (w.land + w.life - w.t) / 0.6);
    ctx.globalAlpha = a * 0.85; ctx.strokeStyle = 'rgba(230,255,210,.7)'; ctx.lineWidth = 1.1;
    for (let k = 0; k < 8; k++) { const an = k * TAU / 8; ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + Math.cos(an) * w.r, w.y + Math.sin(an) * w.r * 0.6); ctx.stroke(); }
    for (let ring = 1; ring <= 3; ring++) { ctx.beginPath(); for (let k = 0; k <= 8; k++) { const an = k * TAU / 8, rr2 = w.r * ring / 3.2; const x = w.x + Math.cos(an) * rr2, y = w.y + Math.sin(an) * rr2 * 0.6; k ? ctx.quadraticCurveTo(w.x + Math.cos(an - TAU / 16) * rr2 * 0.8, w.y + Math.sin(an - TAU / 16) * rr2 * 0.48, x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  for (const e of G.enemies) {
    if (e.dead || !e.st || !inView(e.x, e.y, 260)) continue;
    if (e.d.ai === 'boar' && e.st.m === 'wind') {
      const L = e.spd * 7.4 * 0.62, k = 1 - e.st.t / 0.8;
      ctx.strokeStyle = `rgba(255,90,60,${(0.3 + 0.5 * k).toFixed(3)})`; ctx.lineWidth = 3 + 5 * k; ctx.lineCap = 'round'; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(e.x, e.y + e.r * 0.5); ctx.lineTo(e.x + e.st.ax * L, e.y + e.st.ay * L + e.r * 0.5); ctx.stroke(); ctx.setLineDash([]);
    }
    if (e.d.ai === 'worm' && (e.st.m === 'under' || e.st.m === 'rise')) {
      // a moving mound of earth, then a cracking ring before it bursts out
      const rise = e.st.m === 'rise', k = rise ? 1 - e.st.t / 0.7 : 0;
      ctx.fillStyle = 'rgba(70,46,30,.75)'; ell(ctx, e.x, e.y + 4, 15 + k * 8, 7 + k * 3); ctx.fill();
      ctx.fillStyle = 'rgba(140,100,64,.85)'; for (let i = 0; i < 5; i++) { const an = i * 1.3 + G.t * (rise ? 12 : 4) + e.id; circ(ctx, e.x + Math.cos(an) * (8 + k * 6), e.y + 2 + Math.sin(an) * 4, 2.2); ctx.fill(); }
      if (rise) { ctx.strokeStyle = `rgba(255,170,80,${(0.4 + 0.5 * k).toFixed(3)})`; ctx.lineWidth = 2; ell(ctx, e.x, e.y + 4, 50 * (1.2 - 0.2 * k), 22 * (1.2 - 0.2 * k)); ctx.stroke(); }
    }
  }
}

// ---------- the new powers ----------
G.owls = []; G.sentries = [];
const PROJ_UPD = {}, PROJ_DRAW = {};
function fireQuillRing(w, s, off) {
  const S = G.stats, p = G.player, n = s.n + S.amount * 2;
  for (let i = 0; i < n && G.projs.length < 700; i++) {
    const a = off + i * TAU / n, sp = s.spd * S.projSpd;
    G.projs.push({ k: 'quill', src: w.id, x: p.x, y: p.y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, ang: a, r: 7, dmg: s.dmg, pierce: s.pierce, life: 0.8 * S.dur ** 0.3, hit: new Set(), burst: s.burst || 0 });
  }
  fxAdd({ k: 'bristle', x: p.x, y: p.y - 6, follow: null, n, off, r: 30, life: 0.2 }); fxKick(0.6, 0);
  if (!G.testMode) Snd.play('swipe', 2);
}
function quillsFire(w, dt, id) {
  const s = WEAPONS[id].st(w.lv);
  if (w.pend > 0) { w.pend -= dt; if (w.pend <= 0) fireQuillRing(w, s, w.off + Math.PI / (s.n)); }
  w.cd -= dt;
  if (w.cd > 0 || !G.enemies.length) { if (w.cd <= 0) w.cd = 0.2; return; }
  w.cd = s.cd * G.stats.cdMul; w.off = rnd() * TAU;
  fireQuillRing(w, s, w.off);
  if (s.rings > 1) w.pend = 0.18;
}
PROJ_UPD.quill = (p, dt) => {
  G.src = p.src;
  p.x += p.vx * dt; p.y += p.vy * dt;
  eachNear(p.x, p.y, p.r, (e) => {
    if (p.hit.has(e.id)) return;
    p.hit.add(e.id);
    dealDamage(e, p.dmg, p.vx, p.vy, 60);
    if (!p.burst) fxAdd({ k: 'pop', x: e.x, y: e.y, r: 7, col: '#f4e6c8', life: 0.18 });
    if (p.burst) explode(e.x, e.y, p.burst * G.stats.area, p.dmg * 0.5, true);
    if (--p.pierce < 0) { p.life = 0; return true; }
  });
};
PROJ_DRAW.quill = (q) => {
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang);
  ctx.fillStyle = '#e8dcc4'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -1.6); ctx.lineTo(-5, 1.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6a4a34'; ctx.fillRect(-7, -1.2, 3, 2.4);
  ctx.restore();
};
function mossFire(w, dt, id) {
  const s = WEAPONS[id].st(w.lv), S = G.stats, p = G.player, k = id === 'bog' ? 'bog' : 'moss';
  w.cd -= dt;
  if (w.cd > 0) return;
  w.cd = s.cd * S.cdMul;
  const mine = G.zones.filter((z) => z.k === k);
  if (mine.length >= s.max + S.amount) { const old = mine[0]; if (old.life > 1) old.life = Math.min(old.life, 0.6); }
  // only lay a new patch away from your others, so they spread along your path
  if (mine.some((z) => Math.hypot(z.x - p.x, z.y - p.y) < z.r * 1.1)) { w.cd = 0.25; return; }
  G.zones.push({ k, src: id, x: p.x, y: p.y + 6, r: s.rad * S.area, life: s.dur * S.dur, max: s.dur * S.dur, tick: 0.35, dmg: s.dmg, slow: s.slow, root: s.root });
}
function updateBogs(dt) {
  const p = G.player;
  for (const z of G.zones) {
    if (z.k !== 'bog') continue;
    eachNear(z.x, z.y, z.r * 0.9, (e) => { if (!e.boss && !e.elite) e.rootT = Math.max(e.rootT || 0, G.t + 0.3); });
    if (Math.hypot(p.x - z.x, (p.y - z.y) / 0.6) < z.r) healPlayer(G.stats.maxHp * 0.012 * dt, true);
  }
}
// owls circle above you and swoop through the toughest gloom near you
function owlFire(w, dt, id) {
  const s = WEAPONS[id].st(w.lv), S = G.stats, p = G.player, n = s.n + Math.min(1, S.amount);
  while (G.owls.filter((o) => o.w === w).length < n) G.owls.push({ w, a: G.owls.length * 2.1, x: p.x, y: p.y - 60, m: 'circle', t: rr(0.2, 1), hit: new Set() });
  for (let i = G.owls.length - 1; i >= 0; i--) if (G.owls[i].w === w && G.owls.filter((o) => o.w === w).indexOf(G.owls[i]) >= n) G.owls.splice(i, 1);
  for (const o of G.owls) {
    if (o.w !== w) continue;
    o.t -= dt;
    if (o.m === 'circle') {
      o.a += dt * 2.2;
      const tx = p.x + Math.cos(o.a) * 44, ty = p.y - 56 + Math.sin(o.a) * 14, k = 1 - Math.exp(-6 * dt);
      o.x += (tx - o.x) * k; o.y += (ty - o.y) * k;
      if (o.t <= 0) {
        let best = null, bh = 0;
        for (const e of nearestEnemies(p.x, p.y, 380, 12)) if (e.hp > bh) { bh = e.hp; best = e; }
        if (best) { o.m = 'dive'; o.t = 0.32; o.sx = o.x; o.sy = o.y; o.tx = best.x + (best.x - o.x) * 0.25; o.ty = best.y + (best.y - o.y) * 0.25; o.hit.clear(); fxAdd({ k: 'ringout', x: o.x, y: o.y, r: 22, col: '#fff6ea', life: 0.2 }); if (!G.testMode) Snd.play('swipe', 1); }
        else o.t = 0.3;
      }
    } else if (o.m === 'dive') {
      const f = 1 - Math.max(0, o.t) / 0.32; o.x = lerp(o.sx, o.tx, f); o.y = lerp(o.sy, o.ty, f);
      G.src = id;
      eachNear(o.x, o.y, s.w * S.area, (e, dx, dy) => { if (o.hit.has(e.id)) return; o.hit.add(e.id); dealDamage(e, s.dmg, dx, dy, 120); fxAdd({ k: 'pop', x: e.x, y: e.y, r: 11, col: '#fff6ea', hot: true, life: 0.24 }); if (o.hit.size === 1) { fxAdd({ k: 'feathers', x: e.x, y: e.y - 6, seed: e.id, life: 0.8 }); fxKick(1.3, 0); } if (s.stun && !e.boss) e.rootT = Math.max(e.rootT || 0, G.t + s.stun); });
      if (o.t <= 0) { o.m = 'back'; o.t = 0.45; }
    } else {
      const k = 1 - Math.exp(-5 * dt); o.x += (p.x - o.x) * k; o.y += (p.y - 56 - o.y) * k;
      if (o.t <= 0) { o.m = 'circle'; o.t = s.cd * S.cdMul * rr(0.85, 1.15); }
    }
  }
}
function drawOwls0() {
  for (const o of G.owls) {
    if (!inView(o.x, o.y, 40)) continue;
    const dive = o.m === 'dive', flap = Math.sin(G.t * (dive ? 4 : 14) + o.a) * (dive ? 0.2 : 0.9), ang = dive ? Math.atan2(o.ty - o.sy, o.tx - o.sx) : 0;
    ctx.save(); ctx.translate(o.x, o.y);
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ell(ctx, 0, 56, 9, 3); ctx.fill();
    if (dive) ctx.rotate(ang * 0.35);
    ctx.fillStyle = '#c89a68';
    for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd, 1); ctx.rotate(-0.3 - flap * 0.5); ell(ctx, 10, 0, 11, 4.2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#d8b088'; ell(ctx, 0, 1, 7, 8.5); ctx.fill();
    ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.bezierCurveTo(-7, -8, -7, 3, 0, 4); ctx.bezierCurveTo(7, 3, 7, -8, 0, -6); ctx.fill();
    ctx.fillStyle = '#1a1010'; circ(ctx, -2.4, -2, 1.3); ctx.fill(); circ(ctx, 2.4, -2, 1.3); ctx.fill();
    ctx.fillStyle = '#e8a040'; tri(ctx, -0.9, 0.4, 0.9, 0.4, 0, 2.2); ctx.fill();
    ctx.restore();
  }
}
// saplings that shoot seeds at the gloom near them
function sentryFire(w, dt, id) {
  const s = WEAPONS[id].st(w.lv), S = G.stats, p = G.player;
  w.cd -= dt;
  if (w.cd <= 0) {
    w.cd = s.cd * S.cdMul;
    const mine = G.sentries.filter((q) => q.w === w);
    if (mine.length >= s.max + S.amount) mine[0].life = Math.min(mine[0].life, 0.5);
    const a = rnd() * TAU, d = rr(40, 80);
    G.sentries.push({ w, id, x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.7, life: s.dur * S.dur, born: G.t, fireT: 0.4, elder: id === 'elder' });
    fxAdd({ k: 'dustpuff', x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.7, r: 11, col: '#a87a50', life: 0.4 });
  }
  for (let i = G.sentries.length - 1; i >= 0; i--) {
    const q = G.sentries[i];
    if (q.w !== w) continue;
    q.life -= dt;
    if (q.life <= 0) { removeAt(G.sentries, i); continue; }
    q.fireT -= dt;
    if (q.fireT > 0) continue;
    const t = nearestEnemies(q.x, q.y, s.range, 1)[0];
    if (!t) { q.fireT = 0.25; continue; }
    q.fireT = s.fire * S.cdMul; q.shot = G.t;
    const base = Math.atan2(t.y - q.y, t.x - q.x), sp = 300 * S.projSpd;
    for (const off of s.three ? [-0.22, 0, 0.22] : [0]) if (G.projs.length < 700) G.projs.push({ k: 'sapseed', x: q.x, y: q.y - 16, vx: Math.cos(base + off) * sp, vy: Math.sin(base + off) * sp, r: 6, dmg: s.dmg, life: 1, hit: new Set(), src: id });
  }
}
PROJ_UPD.sapseed = (p, dt) => {
  G.src = p.src;
  p.x += p.vx * dt; p.y += p.vy * dt;
  eachNear(p.x, p.y, p.r, (e) => { dealDamage(e, p.dmg, p.vx, p.vy, 50); fxAdd({ k: 'pop', x: e.x, y: e.y, r: 7, col: '#a6e36b', hot: true, life: 0.2 }); p.life = 0; return true; });
};
PROJ_DRAW.sapseed = (q) => { ctx.fillStyle = '#a6e36b'; ell(ctx, q.x, q.y, 3.6, 2.6, Math.atan2(q.vy, q.vx)); ctx.fill(); ctx.fillStyle = '#e8ffd0'; circ(ctx, q.x + 0.8, q.y - 0.8, 1); ctx.fill(); };
function drawSentries0() {
  for (const q of G.sentries) {
    if (!inView(q.x, q.y, 40)) continue;
    const grow = Math.min(1, (G.t - q.born) / 0.4), fade = Math.min(1, q.life / 0.5), s = grow * (q.elder ? 1.5 : 1);
    ctx.globalAlpha = fade; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, 0, 1, 10, 3.5); ctx.fill();
    ctx.fillStyle = '#6a4a30'; ell(ctx, 0, 0, 7, 2.6); ctx.fill();
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2, -8, 0, -16); ctx.stroke();
    ctx.fillStyle = q.elder ? '#3f8a55' : '#6fbf5a'; ell(ctx, -6, -12, 6, 3, -0.5); ctx.fill(); ell(ctx, 6, -14, 6, 3, 0.5); ctx.fill();
    const pulse = 0.7 + 0.3 * Math.sin(G.t * 6 + q.x);
    ctx.fillStyle = `rgba(200,255,140,${pulse.toFixed(3)})`; circ(ctx, 0, -18, 3.6); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, -0.8, -19, 1.1); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
Object.assign(WFIRE, {
  quills: (w, dt) => quillsFire(w, dt, 'quills'), quillstorm: (w, dt) => quillsFire(w, dt, 'quillstorm'),
  moss: (w, dt) => mossFire(w, dt, 'moss'), bog: (w, dt) => mossFire(w, dt, 'bog'),
  owl: (w, dt) => owlFire(w, dt, 'owl'), parliament: (w, dt) => owlFire(w, dt, 'parliament'),
  sentry: (w, dt) => sentryFire(w, dt, 'sentry'), elder: (w, dt) => sentryFire(w, dt, 'elder'),
});
// owls and saplings belong to a weapon: when it evolves or is gone, they go too
function tidyPowers() {
  const ws = new Set(G.inv.w);
  if (G.owls.length) G.owls = G.owls.filter((o) => ws.has(o.w));
  if (G.sentries.length) G.sentries = G.sentries.filter((q) => ws.has(q.w));
}

// ---------- the new Wild Cards ----------
function gloomTough(list, k) { for (const e of list) { e.hp = e.max = e.max * k; } return list; }
const alive = (ids) => G.enemies.filter((e) => !e.dead && ids.includes(e.id)).length;
const runBugs = () => Object.values((G.run && G.run.bugs) || {}).reduce((a, b) => a + b, 0);
Object.assign(WC_FX, {
  nest: {
    start(w) { const es = gloomTough(spawnAround('weaver', 4, 250, {}), 3); w.s.ids = es.map((e) => e.id); },
    update(w) { if (!alive(w.s.ids)) return 'win'; },
    timeout() { return false; },
    reward() { queueSpecial({ minR: 2 }); },
  },
  burrow: {
    start(w) { G.wcMod.worms = true; w.s.t = 0; },
    update(w, dt) { w.s.t -= dt; if (w.s.t <= 0 && G.enemies.length < ENEMY_CAP - 2) { w.s.t = 1.8; const a = rnd() * TAU, r = rr(160, 260), e = spawnEnemy('rootworm', G.player.x + Math.cos(a) * r, G.player.y + Math.sin(a) * r * 0.8, {}); e.st = { m: 'under', t: rr(1, 2) }; e.under = true; } },
    end() { G.wcMod.worms = false; },
    reward() { spawnPick('chest', G.player.x, G.player.y - 40); },
  },
  menders: {
    start(w) {
      w.s.ids = [];
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3 + rnd(), x = G.player.x + Math.cos(a) * 280, y = G.player.y + Math.sin(a) * 220;
        const m = spawnEnemy('mender', x, y, {}); m.hp = m.max = m.max * 2.5; w.s.ids.push(m.id);
        for (let k = 0; k < 4; k++) spawnEnemy('shade', x + rr(-50, 50), y + rr(-40, 40), {});
      }
    },
    update(w) { if (!alive(w.s.ids)) return 'win'; },
    timeout() { return false; },
    reward() { queueSpecial({ minR: 3 }); },
  },
  glass: { start() { G.wcMod.might = 2; G.wcMod.hurt = 2; }, end() { G.wcMod.might = 1; G.wcMod.hurt = 1; }, reward() { queueSpecial({ minR: 2 }); } },
  festival: {
    start(w) {
      w.s.n0 = runBugs(); G.wcMod.spawn = 1.3;
      const R = G.run, gs = G.groves.filter((g) => g.stage >= 0);
      R.nb = R.nb || [];
      for (let i = 0; i < 12; i++) { const g = gs[i % gs.length], a = rand() * TAU, d = rand() * Math.max(30, g.R * 0.7), x = g.cx + Math.cos(a) * d, y = g.cy + Math.sin(a) * d; R.nb.push({ k: nightBugKind(g), x, y, ax: x, ay: y, ph: rand() * TAU, born: G.t, life: 32, vx: 0, vy: 0 }); }
    },
    update(w) { w.s.n = runBugs() - w.s.n0; if (w.s.n >= 6) return 'win'; },
    timeout() { return false; },
    end() { G.wcMod.spawn = 1; },
    reward() { queueSpecial({ minR: 1 }); G.run.coins += 30; },
  },
  blazer: { start(w) { w.s.b0 = G.run.blooms; }, update(w) { w.s.n = G.run.blooms - w.s.b0; if (w.s.n >= 4) return 'win'; }, timeout() { return false; }, reward() { G.trailBonus = (G.trailBonus || 1) * 1.25; } },
  perfect: { start(w) { w.s.p0 = G.run.perfects; }, update(w) { w.s.n = G.run.perfects - w.s.p0; if (w.s.n >= 2) return 'win'; }, timeout() { return false; }, reward() { queueSpecial({ minR: 3 }); } },
  seedstorm: { start() { G.wcMod.spawn = 1.4; G.wcMod.seed = true; }, end() { G.wcMod.spawn = 1; G.wcMod.seed = false; } },
});
