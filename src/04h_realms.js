// ---- a rare Heartseed out in the night ----
// every night sends one Heartseed home; now and then a second one glows somewhere out there for a while
const RARE_SEED_P = 0.15;
// it rolls its own dice, so it never changes how a seeded night plays out
const rand = () => Math.random();
function planRareSeed() { if ((G.testMode || G.bot) && !G.testSeed) return null; return rand() < RARE_SEED_P ? { t: NT(75 + rand() * 405) } : null; }
function updateRareSeed(dt) {
  const R = G.run, P = R && R.hsPlan;
  if (!P || R.hsFound || P.gone) return;
  const p = G.player;
  if (!P.on) {
    if (G.t < P.t) return;
    let x = p.x, y = p.y;
    for (let i = 0; i < 16; i++) { const a = rand() * TAU, d = 300 + rand() * 160; x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; if (inArea(x, y, 70)) break; }
    const q = clampArea({ x, y }, 70);
    P.on = true; P.x = q.x; P.y = q.y; P.t0 = G.t;
    if (!G.testMode) { addMsg('A rare Heartseed is glowing somewhere out there! Follow the gold arrow', 3.6, true); Snd.play('friend'); }
    return;
  }
  if (G.t - P.t0 > 55) { P.gone = true; if (!G.testMode) addMsg('The rare Heartseed sank back into the ground', 2.6); return; }
  if (Math.hypot(p.x - P.x, p.y - (P.y - 8)) < 32) {
    R.hsFound = 1; P.gone = true;
    Save.d.stats.rareSeeds = (Save.d.stats.rareSeeds || 0) + 1;
    if (!G.testMode) { burst(P.x, P.y - 10, 34, '#ffe28a', 190, 1.1); addText(P.x, P.y - 34, 'A rare Heartseed! +1', '#ffe28a', 16, true); Snd.play('evolve'); shake(2); }
  }
}
function rareSeedLive() { const P = G.run && G.run.hsPlan; return P && P.on && !P.gone && !G.run.hsFound ? P : null; }
function drawRareSeed0() {
  const P = rareSeedLive();
  if (!P || !inView(P.x, P.y, 60)) return;
  const ic = SPR.icons.heartseed, b = Math.sin(G.t * 3) * 3, left = 55 - (G.t - P.t0), blink = left < 10 ? 0.55 + 0.45 * Math.sin(G.t * 12) : 1;
  ctx.globalAlpha = blink;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, P.x, P.y + 2, 12, 4); ctx.fill();
  if (ic) ctx.drawImage(ic, P.x - 17, P.y - 40 + b, 34, 34);
  ctx.globalAlpha = 1;
}
function drawRareSeedGlow() {
  const P = rareSeedLive();
  if (!P || !inView(P.x, P.y, 120)) return;
  glowAt('#ffe28a', P.x, P.y - 22, 70, 0.75 + 0.2 * Math.sin(G.t * 4));
  glowAt('#ffffff', P.x, P.y - 22, 22, 0.8);
}
function drawRareSeedArrow(W, H, hs) {
  const P = rareSeedLive();
  if (!P) return;
  const sx = (P.x - G.cam.x) * View.scale + W / 2, sy = (P.y - G.cam.y) * View.scale + H / 2;
  if (sx > 30 && sx < W - 30 && sy > 60 && sy < H - 40) return;
  const ang = Math.atan2(sy - H / 2, sx - W / 2), r = Math.min(W, H) / 2 - 46 * hs;
  const x = W / 2 + Math.cos(ang) * Math.min(r * 1.5, W / 2 - 40 * hs), y = H / 2 + Math.sin(ang) * r;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.globalAlpha = 0.8 + 0.2 * Math.sin(G.t * 7);
  ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.moveTo(16 * hs, 0); ctx.lineTo(-7 * hs, -10 * hs); ctx.lineTo(-2 * hs, 0); ctx.lineTo(-7 * hs, 10 * hs); ctx.closePath(); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
  hudText(`✦ Heartseed ${Math.max(0, Math.ceil(55 - (G.t - P.t0)))}s`, x - Math.cos(ang) * 34 * hs, y - Math.sin(ang) * 24 * hs, 11 * hs, '#ffe28a', 'center', 700);
}

// ---- visiting: walk up to someone and the world zooms in on the two of you ----
function startVisit(ent, kind) {
  const h = G.hub;
  if (!h || G.state !== 'hub') return;
  if (G.testMode && !G.testVisit) return;
  // whatever they just said moves into the card
  const b = (h.bubbles || []).find((q) => q.ent === ent && !q.think);
  h.visit = { ent, kind, t0: G.t, line: b ? b.text : '' };
  h.bubbles = (h.bubbles || []).filter((q) => q.ent !== ent);
  G.trail.length = 0;
  ent.moving = false;
  ent.face = G.player.x > ent.x ? 1 : -1;
  G.player.face = ent.x > G.player.x ? 1 : -1;
  UI.visit();
}
function endVisit() { if (G.hub) G.hub.visit = null; }
// how much of the screen sits above the visit card (0..1); she is tall, so the camera fits her into that space
function visitRoom() {
  const el = document.querySelector('#visit .vcard');
  if (!el || UI.cur !== 'visit') return 0.7;
  const r = el.getBoundingClientRect();
  // when the game is turned sideways on a portrait phone, the game's top is the screen's right edge (see appXY)
  const t = View.rot ? (window.innerWidth || 1) - r.right : r.top, H = View.rot ? window.innerWidth || 1 : window.innerHeight || 1;
  return t > 0 ? clamp(t / H, 0.3, 0.9) : 0.7;
}
function updateVisitCam(dt) {
  const h = G.hub, v0 = h && h.visit;
  if (v0 && v0.kind === 'kitsune' && (v0.room === undefined || G.t - (v0.roomT || 0) > 0.5)) { v0.room = visitRoom(); v0.roomT = G.t; }
  const kitZ = v0 && v0.kind === 'kitsune' ? clamp(v0.room * G.vh / 300, 0.6, 1.4) : 1;
  const v = v0, k = 1 - Math.exp(-6 * dt), to = v ? (v.kind === 'elf' ? 2.1 : v.kind === 'kitsune' ? kitZ : 2.4) : h && h.rit ? h.rit.zoom : 1;   // the ritual pulls the view back to hold the whole grove
  G.zoom = (G.zoom || 1) + (to - (G.zoom || 1)) * k;
  if (Math.abs(G.zoom - to) < 0.003) G.zoom = to;
  if (!v) return;
  if (UI.cur !== 'visit') { h.visit = null; return; }
  const e = v.ent, p = G.player;
  // the two of you sit in the upper part of the screen, above the card
  const kit = v.kind === 'kitsune', tx = (e.x + p.x) / 2, ty = kit ? e.y - 124 + (0.5 - v.room / 2) * G.vh / G.zoom : (e.y + p.y) / 2 - 14 + (G.vh * 0.17) / G.zoom;
  G.cam.x += (tx - G.cam.x) * k; G.cam.y += (ty - G.cam.y) * k;
  // the fox steps to one side so you can see who you are talking to
  const side = v.side || (v.side = p.x >= e.x ? 1 : -1), gx = e.x + side * (kit ? 70 : 30), gy = e.y + (kit ? 10 : 3);
  p.x += (gx - p.x) * k; p.y += (gy - p.y) * k; p.vx = p.vy = 0; p.face = -side; p.moving = false;
  e.face = side;
}
const visitAnimal = () => { const v = G.hub && G.hub.visit; return v && v.kind === 'pet' ? v.ent : null; };

// ---- realms: each one grows its own nature, has its own locals and its own wildlife ----
function realmOf(g) {
  if (G.state === 'hub') return g && g.wg ? (g.soil && LANDS[g.soil] && LANDS[g.soil].flora ? g.soil : null) : g && g.piece && g.piece.r && LANDS[g.piece.r] ? g.piece.r : null;
  return G.land && LANDS[G.land] && LANDS[G.land].flora ? G.land : null;
}
function floraPre(g) { const r = realmOf(g); return r ? LANDS[r].flora : ''; }
function plantSpr(e, tier, pre) { return (pre && SPR.plants[pre + e + tier]) || SPR.plants[e + tier]; }
function faunaFor(ess, realm) { const F = realm && LANDS[realm] && LANDS[realm].fauna; return (F && F[ess]) || SPECIES_OF[ess]; }
function realmOfSpecies(sp) { return (WILDLIFE[sp] && WILDLIFE[sp].realm) || null; }
// a keepsake from a realm houses that realm's animals
function swapHome(sp, realm) { const S = realm && LANDS[realm] && LANDS[realm].swap; return (S && S[sp]) || sp; }
function elfSprKey(k, realm) { const L = realm && LANDS[realm] && LANDS[realm].locals; return L ? L.pre + k : k; }
function elfSpr(e) { return SPR.elves[e.sk || e.k] || SPR.elves[e.k]; }
function localsName(realm) { const L = realm && LANDS[realm] && LANDS[realm].locals; return L ? L.name : 'elves'; }
function elfKindName(k, realm) { const L = realm && LANDS[realm] && LANDS[realm].locals; return (L && L.kinds[k]) || ELF_KINDS[k].name; }

// ---- realm twists ----
function realmGrowK() {
  const L = G.land && LANDS[G.land];
  if (!L || G.state === 'hub') return 1;
  let k = L.growK || 1;
  if (L.revel && G.run && G.run.revelT > G.t) k *= 3;
  return k;
}
function updateRealm(dt) {
  const L = G.land && LANDS[G.land], R = G.run;
  if (!L || !R) return;
  // the Faewild's revels: every 50 s the fae dance and your groves grow three times as fast
  if (L.revel) {
    if (R.revelNext === undefined) R.revelNext = 50;
    if (G.t >= R.revelNext) { R.revelNext = G.t + 50; R.revelT = G.t + 10; if (!G.testMode) { addMsg('The fae are dancing! Your groves grow three times as fast', 3, true); Snd.play('bloom', 4); } }
  }
  updateNightBugs(dt);
  updateSwarm(dt);
}

// ---- the realm abilities ----
function puffcaps(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS.puffcap.st(w.lv), S = G.stats, p = G.player;
  if (!G.enemies.length) { w.cd = 0.3; return; }
  w.cd = s.cd * S.cdMul;
  const near = nearestEnemies(p.x, p.y, 300, s.n + S.amount);
  for (let i = 0; i < s.n + S.amount; i++) {
    const t = near[i] || near[0]; if (!t || G.zones.length >= 46) break;
    G.zones.push({ k: 'puff', src: 'puffcap', x: t.x, y: t.y, r: s.rad * S.area, life: s.dur * S.dur, max: s.dur * S.dur, tick: 0.25, dmg: s.dmg, slow: s.slow });
    G.fx.push({ k: 'puffpop', x: t.x, y: t.y, r: s.rad * S.area, life: 0.6, max: 0.6 }); if (i === 0) fxKick(1.1, 0);
    eachNear(t.x, t.y, s.rad * S.area * 0.7, (e) => dealDamage(e, s.dmg * 1.5, e.x - t.x, e.y - t.y, 90));
  }
  Snd.play('spore');
}
function fairyrings(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS.fairyring.st(w.lv), S = G.stats, p = G.player;
  w.cd = s.cd * S.cdMul;
  // the ring springs up around the nearest crowd of gloom (or around you when none is close); at level 5 a second one around you too
  const t = nearestEnemies(p.x, p.y, 320, 6), at = [];
  if (t.length) { let x = 0, y = 0; for (const e of t) { x += e.x; y += e.y; } at.push({ x: x / t.length, y: y / t.length }); } else at.push(p);
  if (s.two && at[0] !== p) at.push(p);
  for (const q of at) if (G.zones.length < 46) G.zones.push({ k: 'fairy', src: 'fairyring', x: q.x, y: q.y, r: s.rad * S.area, life: s.dur * S.dur, max: s.dur * S.dur, tick: 0, dmg: s.dmg, slow: 0.92 });
  Snd.play('bell', 3);
}
function gravblooms(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) return;
  const s = WEAPONS.gravbloom.st(w.lv), S = G.stats, p = G.player;
  if (!G.enemies.length) { w.cd = 0.3; return; }
  w.cd = s.cd * S.cdMul;
  const near = nearestEnemies(p.x, p.y, 340, 8);
  for (let i = 0; i < s.n + S.amount; i++) {
    const t = near[i * 3] || near[0]; if (!t || G.zones.length >= 46) break;
    G.zones.push({ k: 'grav', src: 'gravbloom', x: t.x, y: t.y, r: s.rad * S.area, life: s.dur * S.dur, max: s.dur * S.dur, tick: 0.3, dmg: s.dmg * 0.1, pull: s.pull, pop: s.dmg });
  }
  Snd.play('zap', 2);
}
function chords(w, dt) {
  w.cd -= dt;
  if (w.cd > 0) { if (w.echo && G.t >= w.echo) { w.echo = 0; chordBurst(w); } return; }
  const s = WEAPONS.chord.st(w.lv);
  w.cd = s.cd * G.stats.cdMul;
  chordBurst(w);
  if (s.twice) w.echo = G.t + 0.45;
}
function chordBurst(w) {
  const s = WEAPONS.chord.st(w.lv), S = G.stats, p = G.player, R = s.rad * S.area;
  eachNear(p.x, p.y, R, (e) => dealDamage(e, s.dmg, e.x - p.x, e.y - p.y, 160));
  G.fx.push({ k: 'chord', x: p.x, y: p.y - 8, r: R, life: 0.7, max: 0.7 }); fxKick(2, 0);
  Snd.play('bell', 1);
}
Object.assign(WFIRE, { puffcap: puffcaps, fairyring: fairyrings, gravbloom: gravblooms, chord: chords });
// gravity blooms drag the gloom in every frame, then pop
function updateGrav(dt) {
  for (const z of G.zones) {
    if (z.k !== 'grav') continue;
    eachNear(z.x, z.y, z.r, (e) => { if (e.boss) return; const dx = z.x - e.x, dy = z.y - e.y, d = Math.hypot(dx, dy) || 1; if (d > 8) { const m = Math.min(d - 6, z.pull * dt * (e.elite ? 0.4 : 1)); e.x += dx / d * m; e.y += dy / d * m; } });
  }
}

// ---- fireflies in the night ----
// they gather around your groves: each kind likes a kind of grove, a realm or the late night
const KIND_OF_ESS = Object.fromEntries(Object.entries(BUG_ESS).map(([k, e]) => [e, k]));
const KIND_OF_LAND = Object.fromEntries(Object.entries(BUG_LAND).map(([k, l]) => [l, k]));
function nightBugKind(g) {
  const u = rand();
  if (u < 0.015) return 'golden';
  if (u < 0.2 && KIND_OF_LAND[G.land]) return KIND_OF_LAND[G.land];
  if (u < 0.27 && rt() >= NT(420)) return 'moon';
  if (u < 0.6) { if (g.ancient) return 'star'; if (g.stage >= 5 && rand() < 0.4) return 'elfly'; const sh = shares(g); let v = rand(), e = 'bloom'; for (const q of ESS) { v -= sh[q]; if (v <= 0) { e = q; break; } } if (KIND_OF_ESS[e]) return KIND_OF_ESS[e]; }
  return ['amber', 'mint', 'rose'][Math.floor(rand() * 3)];
}
function updateNightBugs(dt) {
  if (G.state !== 'play') return;
  const R = G.run, p = G.player;
  R.nb = R.nb || []; R.bugs = R.bugs || {};
  R.nbT = (R.nbT === undefined ? 12 : R.nbT) - dt;
  const gs = G.groves.filter((g) => g.stage >= 1), max = Math.min(8, 2 + Math.floor(gs.length / 2));
  if (R.nbT <= 0) {
    R.nbT = 4 + rand() * 4;
    if (gs.length && R.nb.length < max) {
      const g = gs[Math.floor(rand() * gs.length)], a = rand() * TAU, d = rand() * Math.max(20, g.R * 0.6);
      R.nb.push({ k: nightBugKind(g), x: g.cx + Math.cos(a) * d, y: g.cy + Math.sin(a) * d, ax: g.cx + Math.cos(a) * d, ay: g.cy + Math.sin(a) * d, ph: rand() * TAU, born: G.t, life: 25 + rand() * 15, vx: 0, vy: 0 });
    }
  }
  for (let i = R.nb.length - 1; i >= 0; i--) {
    const b = R.nb[i];
    if (G.t - b.born > b.life) { removeAt(R.nb, i); continue; }
    const tx = b.ax + Math.cos(G.t * 0.7 + b.ph) * 30, ty = b.ay + Math.sin(G.t * 0.9 + b.ph) * 20;
    b.vx += (tx - b.x) * 2 * dt; b.vy += (ty - b.y) * 2 * dt; b.vx *= 1 - 2.2 * dt; b.vy *= 1 - 2.2 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (Math.hypot(p.x - b.x, p.y - (b.y + 6)) < 24) { removeAt(R.nb, i); takeNightBug(b); }
  }
}
function catchNightBugs(poly) {
  const R = G.run;
  if (G.state !== 'play' || !R || !R.nb) return 0;
  let n = 0;
  for (let i = R.nb.length - 1; i >= 0; i--) { const b = R.nb[i]; if (inPoly(b.x, b.y, poly)) { removeAt(R.nb, i); takeNightBug(b); n++; } }
  return n;
}
// fireflies are mostly for your swarm: a new kind pays well, the rest a little
const NIGHT_BUG_P = [0, 1, 2, 5, 25];
function takeNightBug(b) {
  const R = G.run, s = sanct(), D = GLOWBUGS[b.k], first = !(s.bugs || {})[b.k] && !R.bugs[b.k], v = first ? BUG_PETALS[D.rare] * 3 : NIGHT_BUG_P[D.rare];
  R.bugs[b.k] = (R.bugs[b.k] || 0) + 1;
  R.coins += v;
  Save.d.stats.bugs = (Save.d.stats.bugs || 0) + 1;
  if (!G.testMode) { burst(b.x, b.y, 12, D.col, 90, 0.6); addText(b.x, b.y - 16, `${D.name}${first ? ' (new!)' : ''} +${v}`, D.col, 12, first); Snd.play('catch', D.rare); if (first) UI.bugToast(b.k); }
}
// a night's fireflies come home to the Firefly Glade
function bugsHome() {
  const s = sanct(), got = (G.run && G.run.bugs) || {};
  s.jar = s.jar || {}; s.bugs = s.bugs || {};
  for (const k of Object.keys(got)) { s.jar[k] = (s.jar[k] || 0) + got[k]; s.bugs[k] = (s.bugs[k] || 0) + got[k]; }
  return Object.assign({}, got);
}

// ---- your swarm: fireflies from the Glade that fly with you into the night ----
function swarmSlots() { return areaOpen('glade') ? 1 + areaLv('glade') : 0; }
function swarmOf() {
  const s = sanct(), jar = s.jar || {}, used = {}, out = [];
  for (const k of (s.swarm || []).slice(0, swarmSlots())) { if ((used[k] || 0) < (jar[k] || 0) && GLOWBUGS[k]) { used[k] = (used[k] || 0) + 1; out.push(k); } }
  return out;
}
function swarmBuff(list) {
  const B = {};
  for (const k of list || swarmOf()) { const P = BUG_PERK[k]; if (P) B[P[0]] = (B[P[0]] || 0) + P[1]; }
  return B;
}
function startSwarm() {
  const p = G.player, list = swarmOf();
  G.swarmBuff = list.length ? swarmBuff(list) : null;
  G.swarmFx = list.map((k, i) => ({ k, x: p.x + Math.cos(i) * 30, y: p.y + Math.sin(i) * 20, tx: p.x, ty: p.y, t: 0, ph: i * 1.7 }));
}
function updateSwarm(dt) {
  const F = G.swarmFx;
  if (!F || !F.length) return;
  const p = G.player, gs = G.groves.filter((g) => g.stage >= 1);
  for (const f of F) {
    f.t -= dt;
    // they drift between your groves and you, lighting them up
    if (f.t <= 0) { f.t = 2.5 + rand() * 3; if (gs.length && rand() < 0.6) { const g = gs[Math.floor(rand() * gs.length)], a = rand() * TAU, d = rand() * g.R * 0.6; f.tx = g.cx + Math.cos(a) * d; f.ty = g.cy + Math.sin(a) * d - 14; f.home = 0; } else f.home = 1; }
    const tx = f.home ? p.x + Math.cos(G.t * 1.3 + f.ph) * 34 : f.tx + Math.cos(G.t * 0.9 + f.ph) * 22, ty = f.home ? p.y - 18 + Math.sin(G.t * 1.6 + f.ph) * 16 : f.ty + Math.sin(G.t * 1.1 + f.ph) * 14;
    const k = 1 - Math.exp(-(f.home ? 3.4 : 1.4) * dt);
    f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
  }
}
function drawNightBugs() {
  const R = G.run;
  if (R && R.nb) for (const b of R.nb) { if (!inView(b.x, b.y, 20)) continue; const age = G.t - b.born, a = clamp(Math.min(age / 0.6, (b.life - age) / 1.5), 0, 1); ctx.globalAlpha = a; ctx.save(); ctx.translate(b.x, b.y); drawBug(ctx, GLOWBUGS[b.k].col, G.t, b.ph, GLOWBUGS[b.k].rare >= 3 ? 2 : 1.6); ctx.restore(); }
  if (G.swarmFx) for (const f of G.swarmFx) { if (!inView(f.x, f.y, 20)) continue; ctx.globalAlpha = 0.95; ctx.save(); ctx.translate(f.x, f.y); drawBug(ctx, GLOWBUGS[f.k].col, G.t, f.ph, 1.3); ctx.restore(); }
  ctx.globalAlpha = 1;
}
function drawNightBugGlows() {
  const R = G.run;
  if (R && R.nb) for (const b of R.nb) { if (!inView(b.x, b.y, 40)) continue; const age = G.t - b.born, a = clamp(Math.min(age / 0.6, (b.life - age) / 1.5), 0, 1) * (0.65 + 0.35 * Math.sin(G.t * 5 + b.ph)); glowAt(GLOWBUGS[b.k].col, b.x, b.y + 3, 34, a); glowAt('#ffffff', b.x, b.y + 3, 10, a * 0.7); }
  if (G.swarmFx) for (const f of G.swarmFx) if (inView(f.x, f.y, 50)) glowAt(GLOWBUGS[f.k].col, f.x, f.y + 2, 46, 0.55 + 0.25 * Math.sin(G.t * 4 + f.ph));
}
// where to look for a kind of firefly
function bugWhere(k) {
  const B = GLOWBUGS[k];
  if (k === 'golden') return 'Very rare, in any night';
  if (k === 'moon') return 'Late in the night (after 5:36)';
  if (BUG_LAND[k]) return 'In the ' + LANDS[BUG_LAND[k]].name.replace(/^The /, '');
  if (BUG_ESS[k]) return `Around ${capWord(BUG_ESS[k])} groves`;
  if (k === 'star') return 'Around Ancient groves';
  if (k === 'elfly') return 'Around elf villages';
  return B.rare <= 1 ? 'Around any grove' : 'Somewhere in the night';
}
function perkTxt(k) { const P = BUG_PERK[k]; return P && BUFF_TXT[P[0]] ? BUFF_TXT[P[0]](P[1]) : ''; }

// ---- only the unique ones wander at home; the common animals stay snug in their homes ----
// rare friends, the White Stag, and one of each realm creature are out and about (Dec 2026: fewer, so familiars stand out).
// a young Sanctuary still has a couple of faces around: one of each common kind until there are two.
function homeVisibleKind(a) { return !!(a.fr || a.sp === 'stag' || (WILDLIFE[a.sp] && WILDLIFE[a.sp].realm)); }
function shownResidents() {
  const s = sanct(), out = new Set(), per = {};
  for (const r of s.residents) {
    if (r.fr || r.sp === 'stag') { out.add(r); continue; }
    { const hg = r.home && G.groveById ? G.groveById.get(r.home) : null; if (hg && hg.wg) { out.add(r); continue; } }
    const W = WILDLIFE[r.sp];
    if (W && W.realm && (per[r.sp] = (per[r.sp] || 0) + 1) <= 1) out.add(r);
  }
  if (out.size < 2) { const seen = new Set(); for (const r of s.residents) { if (out.size >= 2) break; if (out.has(r) || seen.has(r.sp)) continue; seen.add(r.sp); out.add(r); } }
  return out;
}
const shown = (a) => !a.hidden || !!a.homing || a.gather > G.t;
function refreshHidden(force) {
  const h = G.hub;
  if (G.state !== 'hub' || !h) return;
  if (force || !h.shownT || G.t >= h.shownT) { h.shownT = G.t + 0.5; h.shownSet = shownResidents(); }
  const S = h.shownSet;
  for (const a of G.wild) {
    const was = a.hidden;
    a.hidden = !!(a.res && !a.arriving && !S.has(a.res));
    if (!a.hidden) { a.homing = 0; continue; }
    // Bard's Song calls everyone out to dance; afterwards they wander back home
    if (a.gather && a.gather <= G.t && !a.homing) { a.gather = 0; a.homing = G.t + 5; const g = G.groveById.get(a.home), q = g && g.piece ? g.piece : g ? { x: g.cx, y: g.cy } : poolSide(); a.tx = q.x + rr(-14, 14); a.ty = q.y + rr(-6, 10); a.t = 8; }
    if (a.homing && (G.t >= a.homing || Math.hypot(a.tx - a.x, a.ty - a.y) < 14)) { a.homing = 0; if (!G.testMode && inView(a.x, a.y, 20)) burst(a.x, a.y - 6, 8, '#ffd0e6', 50, 0.45); }
    else if (!was && !force && !a.homing && !G.testMode && inView(a.x, a.y, 20)) burst(a.x, a.y - 6, 8, '#ffd0e6', 50, 0.45);
  }
}
function markHidden(a) { refreshHidden(true); return a; }
