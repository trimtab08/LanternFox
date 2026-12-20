// ---------- Familiars ----------
// Kit is your first familiar. The other six critters are lost in the gloom: each hides as a dark shadow in one land,
// and shows itself once your forest there is big enough (after you have grown bigger at least once). Loop it, bring that
// round's dawn, and its shadow comes home to the Field of Familiars. There you clear its soul with a special food. Once
// it is itself again you can play as it, it wanders the Sanctuary, and trust built with it unlocks its three innate
// abilities. Before a night you pick up to three unlocked abilities, from any familiar, whoever you play as.
const FAMS = {
  bramble: { land: 'desert', need: 2e4, food: 'bar', n: 3 },
  ash: { land: 'hollow', need: 3e4, food: 'cookie', n: 3 },
  moss: { land: 'fae', need: 5e4, food: 'stew', n: 3 },
  pip: { land: 'frost', need: 1e6, food: 'candy', n: 3 },
  luna: { land: 'xeno', need: 2e6, food: 'jelly', n: 3 },
  sol: { land: 'stone', need: 2e8, food: 'soup', n: 3 },
};
const FAM_KEYS = Object.keys(FAMS);
const TRUST_AT = [20, 60, 100], TRUST_MAX = 100;
const FAM_ABIL = {
  kit: [['Keen Flame', '+10% damage', { might: 0.1 }], ['Bright Wick', '+15% light trail', { trail: 0.15 }], ['Lucky Spark', '+10% luck', { luck: 0.1 }]],
  bramble: [['Thick Hide', '+30 health', { hp: 30 }], ['Quill Coat', '+1 armor', { armor: 1 }], ['Stubborn', '+0.5 health a second', { regen: 0.5 }]],
  pip: [['Quick Wits', '-8% cooldowns', { cd: 0.08 }], ['Night Eyes', '+25% pickup range', { magnet: 0.25 }], ['Patient', '+10% duration', { dur: 0.1 }]],
  moss: [['Big Splash', '+15% area', { area: 0.15 }], ['Long Soak', '+15% duration', { dur: 0.15 }], ['Rubbery', '+15 health', { hp: 15 }]],
  luna: [['Moth Wings', '+12% move speed', { speed: 0.12 }], ['Moonsilk', '+35% light trail', { trail: 0.35 }], ['Lingering Light', '+25% duration', { dur: 0.25 }]],
  ash: [['Lucky Find', '+20% luck', { luck: 0.2 }], ['Scamper', '+6% move speed', { speed: 0.06 }], ['Hoarder', '+20% pickup range', { magnet: 0.2 }]],
  sol: [['Sun Heart', '+40 health', { hp: 40 }], ['Warmth', '+1.5 health a second', { regen: 1.5 }], ['Wide Glow', '+10% area', { area: 0.1 }]],
};
const famNeedText = (m) => (m >= 1e6 ? fmtNum(m / 1e6) + ' km²' : fmtNum(m / 1e4) + ' ha');
function famAll() { const s = sanct(); return s.fam || (s.fam = {}); }
// a familiar's record; critters you own that predate the system (or that a test adds by hand) count as fully trusted
function famRec(id) {
  const F = famAll();
  if (!F[id] && Save.d.chars.includes(id)) F[id] = { st: 'pure', fed: 0, trust: id === 'kit' ? TRUST_AT[0] : TRUST_MAX };
  return F[id] || null;
}
const famPure = (id) => { const r = famRec(id); return !!r && r.st === 'pure'; };
function famAbils() {   // every unlocked ability, the familiar you play as first
  const out = [], ids = CHARS.map((c) => c.id).sort((a, b) => (b === Save.d.sel) - (a === Save.d.sel));
  for (const id of ids) { if (!famPure(id)) continue; const r = famRec(id); FAM_ABIL[id].forEach((a, i) => { if (r.trust >= TRUST_AT[i]) out.push({ key: id + i, id, i, name: a[0], desc: a[1], mods: a[2] }); }); }
  return out;
}
function famSel() {   // the abilities going into the next night: your picks, or the first three you have
  const A = famAbils(), d = Save.d;
  if (d.famPick) { const keep = d.famPick.filter((k) => A.some((a) => a.key === k)).slice(0, 3); return A.filter((a) => keep.includes(a.key)); }
  return A.slice(0, 3);
}
function famToggle(key) {
  const d = Save.d, cur = famSel().map((a) => a.key), i = cur.indexOf(key);
  if (i >= 0) cur.splice(i, 1); else if (cur.length < 3 && famAbils().some((a) => a.key === key)) cur.push(key); else return false;
  d.famPick = cur; Save.write(); return true;
}
function famMods() {   // what the chosen abilities add up to; each grows with its own familiar's evolution
  const o = {};
  for (const a of famSel()) { const k = evoPerks(a.id).modK || 1; for (const m of Object.keys(a.mods)) o[m] = (o[m] || 0) + a.mods[m] * k; }
  return o;
}
function famTrustAdd(id, n) {
  const r = famRec(id); if (!r || r.st !== 'pure') return [];
  const was = r.trust; r.trust = Math.min(TRUST_MAX, r.trust + n);
  return FAM_ABIL[id].filter((a, i) => was < TRUST_AT[i] && r.trust >= TRUST_AT[i]).map((a) => a[0]);
}
// ---- in the night ----
function famWanted() { for (const id of FAM_KEYS) if (FAMS[id].land === G.land && !famRec(id)) return id; return null; }
function famUpdate(dt) {
  if (G.state !== 'play' || !G.run || G.noFam) return;
  const p = G.player, f = G.fam;
  if (!f) {
    if ((G.scale || 0) < 1 || G.run.famLost) return;
    G.famChk = (G.famChk || 0) - dt; if (G.famChk > 0) return; G.famChk = 2;
    const id = famWanted(); if (!id || totalM2() < FAMS[id].need) return;
    let x = p.x, y = p.y;
    for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, r = 300 + Math.random() * 110; x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r; if (!G.area || areaK(x, y, 0) < 0.85) break; }
    G.fam = { famN: 1, id, x, y, hx: x, hy: y, a: Math.random() * TAU, born: G.t, caught: false, face: 1, walk: 0 };
    if (!G.testMode) { addMsg(`A shadow stirs in the gloom… it is ${CHAR_BY[id].name}! Draw a loop around it`, 5, true); Snd.play('bell'); }
    return;
  }
  if (!f.caught) { f.a += dt * 0.7; const nx = f.hx + Math.cos(f.a) * 30, ny = f.hy + Math.sin(f.a * 1.3) * 20; f.face = nx > f.x ? 1 : -1; f.x = nx; f.y = ny; f.walk += dt * 6; }
  else { const tx = p.x - p.face * 34, ty = p.y + 4, dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy); if (d > 6) { const k = Math.min(1, dt * 4); f.x += dx * k; f.y += dy * k; f.walk += dt * 11; f.face = dx > 0 ? 1 : -1; } }
}
function famLoop(poly) {
  const f = G.fam;
  if (!f || f.caught || !inPoly(f.x, f.y, poly)) return false;
  f.caught = true; f.capDawns = G.run.dawns || 0;
  if (!G.testMode) { burst(f.x, f.y - 12, 30, '#c9a6ff', 200, 0.9); G.fx.push({ k: 'ring', x: f.x, y: f.y, r: 70, life: 0.8, max: 0.8, col: '#c9a6ff' }); Snd.play('bloom', 4); addMsg(`You caught ${CHAR_BY[f.id].name}'s shadow! Bring the dawn to carry it home`, 4.5, true); }
  return true;
}
// the round ended with its dawn brought (grow bigger, or heading home): a caught shadow goes home
function famBank() {
  const f = G.fam; if (!f || !f.caught) return;
  const s = sanct(); famAll()[f.id] = { st: 'dark', fed: 0, trust: 0 };
  s.areas = s.areas || {}; if (!s.areas.field) s.areas.field = 1;
  s.famNew = f.id; G.run.famHome = f.id; G.fam = null;
  if (!G.testMode) addMsg(`${CHAR_BY[f.id].name}'s shadow slips away toward your Sanctuary`, 3.5);
}
function famEnd(won) {   // the night is over
  const f = G.fam, r = G.run;
  if (f && f.caught && (won || (r.dawns || 0) > (f.capDawns || 0))) famBank();
  else if (f && f.caught) r.famLost = f.id;
  G.fam = null;
  const got = famTrustAdd(G.char, 12 + (won || r.dawns ? 8 : 0)); if (got.length) r.famAbil = got;
}
let FAM_DARK = {};
// ---- the shadow in the ink style (Dec 12, 2026): the critter's own shape in flat violet-black ink with a violet rim,
// two glowing eyes, ink that drips off it and pools on the ground. As it is purified the ink drains down off it, a third
// with each helping, and the critter shows from the head down.
const FAM_EYES = { bramble: [[9, 2], [15, 1.5]], pip: [[-3, -7], [8, -7]], moss: [[-6, -6], [9, -6]], luna: [[-3.5, -6], [5, -6]], ash: [[3, -8], [11, -8.4]], sol: [[4, -8], [12, -7.5]], kit: [[8, -9], [16, -9]] };
function famDarkCv(id) {
  const ps = SPR.players[id]; if (FAM_DARK[id] && FAM_DARK[id].src === ps.cv) return FAM_DARK[id].cv;
  const W = ps.cv.width, H = ps.cv.height, mk = (col) => { const v = document.createElement('canvas'); v.width = W; v.height = H; const q = v.getContext('2d'); q.drawImage(ps.cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, W, H); return v; };
  const cv = mk('#9a78ee'), dark = mk('#170b2a'), c = cv.getContext('2d'), d = W * 0.022;
  c.globalCompositeOperation = 'source-atop';
  for (const [ox, oy] of [[d, d], [-d, d], [d, -d], [-d, -d * 0.4]]) c.drawImage(dark, ox, oy);   // the dark fills all but a thin rim, widest along the top
  const g = c.createLinearGradient(0, H * 0.1, 0, H * 0.7); g.addColorStop(0, 'rgba(140,100,240,.26)'); g.addColorStop(1, 'rgba(140,100,240,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  FAM_DARK[id] = { src: ps.cv, cv }; return cv;
}
function drawFamShadow(id, x, y, face, k, t) {   // k: 1 = all shadow, 0 = itself again
  const ps = SPR.players[id], bob = Math.sin(t * 2.2 + x * 0.02) * 2, K = G.state === 'hub' ? HOME_BIG : 1;
  ctx.setTransform(RK * face * K, 0, 0, RK * K, ROX + x * RK, ROY + (y - bob + 14 * (K - 1)) * RK);
  if (k > 0) {
    const g = ctx.createRadialGradient(0, -6, 4, 0, -6, 44); g.addColorStop(0, `rgba(170,130,255,${0.42 * k})`); g.addColorStop(1, 'rgba(170,130,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -6, 44, 0, TAU); ctx.fill();   // a violet glow, so the shadow shows against the dark
    ctx.fillStyle = `rgba(23,11,42,${0.55 * k})`; ctx.beginPath(); ctx.ellipse(0, 12 + bob, 15 * (0.6 + 0.4 * k), 3.4, 0, 0, TAU); ctx.fill();   // the pool of ink under it
  }
  if (k < 1) ctx.drawImage(ps.cv, -25, -31, 50, 50);
  if (k > 0) {
    const yl = -34 + (1 - k) * 56;   // the ink has drained down to here
    ctx.save(); ctx.beginPath(); ctx.moveTo(-30, yl);
    for (let xx = -30; xx <= 30; xx += 5) ctx.lineTo(xx, yl + (k < 1 ? Math.sin(xx * 0.33 + t * 2.4) * 1.7 + Math.sin(xx * 0.7 - t * 1.7) * 0.9 : 0));
    ctx.lineTo(30, 24); ctx.lineTo(-30, 24); ctx.closePath(); ctx.clip();
    ctx.drawImage(famDarkCv(id), -25, -31, 50, 50); ctx.restore();
    // eyes that glow out of the ink, while it still covers them
    for (const [ex, ey] of FAM_EYES[id] || []) { const sx = ex * 0.78125, sy = -6 + ey * 0.78125; if (sy < yl + 3) continue;
      const pu = 0.75 + 0.25 * Math.sin(t * 3 + ex); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 6); g.addColorStop(0, `rgba(200,170,255,${0.7 * pu})`); g.addColorStop(1, 'rgba(200,170,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#f1e8ff'; ctx.beginPath(); ctx.ellipse(sx, sy, 1.7, 1.3, 0, 0, TAU); ctx.fill(); }
    // ink dripping off it
    for (let i = 0; i < 3; i++) { const ph = (t * 0.55 + i * 0.37 + x * 0.013) % 1, dx = [-9, 2, 11][i], dy = 7 + ph * ph * (5 + bob + 0.001) + ph * 4, r = 1.45 * (ph < 0.25 ? ph / 0.25 : 1) * (0.5 + 0.5 * k);
      ctx.globalAlpha = (ph > 0.85 ? (1 - ph) / 0.15 : 1) * Math.min(1, k * 2); ctx.fillStyle = '#170b2a'; ctx.strokeStyle = '#9a78ee'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(dx, dy - r * 2.4); ctx.quadraticCurveTo(dx + r * 1.3, dy, dx, dy + r); ctx.quadraticCurveTo(dx - r * 1.3, dy, dx, dy - r * 2.4); ctx.fill(); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i * 0.25) % 1; ctx.fillStyle = `rgba(160,120,255,${(1 - ph) * 0.5 * k})`; ctx.beginPath(); ctx.arc(Math.sin(i * 2.4 + t) * 12, 2 - ph * 34, 2.4 * (1 - ph) + 0.6, 0, TAU); ctx.fill(); }
  }
  ctx.setTransform(RK, 0, 0, RK, ROX, ROY);
}
function drawFamNight(f) { const k = clamp((G.t - f.born) / 0.6, 0, 1); ctx.globalAlpha = k; drawFamShadow(f.id, f.x, f.y, f.face, 1, G.t); ctx.globalAlpha = 1; }
// ---- at home ----
AREAS.field = { name: 'Field of Familiars', short: 'Field', col: '#c9a6ff', x: -620, y: 700, desc: 'Where the shadows of lost familiars wait. Bring each one its special food to clear its soul.', lv: ['', 'A quiet field for lost familiars', 'More room', 'More room', 'More room', 'The widest field'] };
if (!AREA_KEYS.includes('field')) { AREA_KEYS.push('field'); PATH_KEYS.push('field'); }
ICON_DRAW.area_field = (c) => { c.fillStyle = 'rgba(10,14,20,.9)'; circ(c, 0, 0, 21); c.fill(); const g = c.createRadialGradient(0, 2, 2, 0, 2, 19); g.addColorStop(0, '#c9a6ff'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.55; c.fillStyle = g; circ(c, 0, 2, 19); c.fill(); c.globalAlpha = 1; c.fillStyle = '#2a1a4a'; ell(c, 0, 4, 9, 8); c.fill(); circ(c, 0, -5, 6.5); c.fill(); tri(c, -6, -8, -5, -15, -1, -10); c.fill(); tri(c, 6, -8, 5, -15, 1, -10); c.fill(); c.fillStyle = '#e6d6ff'; circ(c, -2.4, -5, 1.2); c.fill(); circ(c, 2.4, -5, 1.2); c.fill(); };
function famRoam(id) { const q = fieldSeat(Math.max(0, FAM_KEYS.indexOf(id))); return { x: q.x + rr(-46, 46), y: q.y + rr(-8, 44) }; }   // Dec 14: familiars keep to their field, not the clearing
function famHomeBuild() {
  const h = G.hub, F = famAll(), out = []; let n = 0;
  for (const id of CHARS.map((c) => c.id)) {
    const r = famRec(id); if (!r) continue;
    if (r.st === 'dark') { const q = fieldSeat(Math.max(0, FAM_KEYS.indexOf(id))); out.push({ famH: 1, id, x: q.x, y: q.y - 6, face: 1, walk: 0, runK: 0, wait: 0, tx: 0, ty: 0 }); }
    else if (id !== Save.d.sel && id !== G.char) { const q = famRoam(id); out.push({ famH: 1, id, x: q.x, y: q.y, tx: q.x, ty: q.y, face: 1, walk: 0, runK: 0, wait: Math.random() * 3 }); }
  }
  h.fams = out; h.famSel = Save.d.sel + '|' + G.char;
}
function famHomeUpdate(dt) {
  const h = G.hub, p = G.player; if (!h.fams || h.famSel !== Save.d.sel + '|' + G.char) famHomeBuild();   // you changed shape: that familiar is you now
  for (const f of h.fams) {
    const r = famRec(f.id); if (!r) continue;
    const near = Math.hypot(p.x - f.x, p.y - f.y) < 58;
    if (r.st === 'dark') { f.face = p.x < f.x ? -1 : 1; continue; }
    let mv = false;
    f.jobT = (f.jobT === undefined ? 8 + Math.random() * 20 : f.jobT) - dt;
    if (f.jobT <= 0 && !f.path) { f.jobT = 25 + Math.random() * 30; const j = famFarmJob(); if (j) { const A = AREAS.garden, q = plotPos(j.i); f.job = j; f.path = [{ x: -230, y: 200 }, { x: -250, y: -60 }, { x: A.x * 0.5, y: A.y * 0.5 }, { x: A.x, y: A.y + 140 }, { x: q.x, y: q.y + 16 }]; f.back = [{ x: A.x, y: A.y + 140 }, { x: A.x * 0.5, y: A.y * 0.5 }, { x: -250, y: -60 }, { x: -230, y: 200 }]; } }   // round the west rim, not through the middle
    if (f.path) {
      const t = f.path[0], dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy);
      if (d < 8) { f.path.shift(); if (!f.path.length) { if (f.job) { famDoJob(f.job, f); f.job = null; f.path = f.back; f.back = null; f.wait = 0; } else { f.path = null; f.tx = f.x; f.ty = f.y; f.wait = 1; } } }
      else { const v = 70 * dt; f.x += dx / d * v; f.y += dy / d * v; f.vx = dx / d; f.vy = dy / d; f.face = dx > 0 ? 1 : -1; f.walk += dt * 13; mv = true; }
    }
    else if (near) f.face = p.x < f.x ? -1 : 1;
    else if (f.wait > 0) f.wait -= dt;
    else {
      const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
      if (d < 6) { const q = famRoam(f.id); f.tx = q.x; f.ty = q.y; f.wait = 2 + Math.random() * 4; }
      else { const v = 46 * dt; f.x += dx / d * v; f.y += dy / d * v; f.vx = dx / d; f.vy = dy / d; f.face = dx > 0 ? 1 : -1; f.walk += dt * 11; mv = true; }
    }
    f.moving = mv; f.runK += ((mv ? 1 : 0) - f.runK) * 0.2;
  }
}
function drawFamHome(f) {
  const r = famRec(f.id); if (!r) return;
  if (r.st === 'dark') { drawFamShadow(f.id, f.x, f.y, f.face, 1 - r.fed / FAMS[f.id].n, G.t); return; }
  const ax = Math.abs(f.vx || 0), ay = Math.abs(f.vy || 0); let look = f.look || 'side';
  if (f.moving) { if (ay > ax * 1.25) look = f.vy > 0 ? 'down' : 'up'; else if (ax > ay * 1.25) look = 'side'; } else if (look === 'up') look = 'down';
  f.look = look;
  const hop = f.moving ? Math.abs(Math.sin(f.walk)) * 3.5 : 0;
  ctx.setTransform(RK * f.face * HOME_BIG, 0, 0, RK * HOME_BIG, ROX + f.x * RK, ROY + (f.y - hop + 14 * (HOME_BIG - 1)) * RK);
  ctx.save(); ctx.translate(0, -6); ctx.scale(50 / 64, 50 / 64); CRIT_RIG[f.id](ctx, { t: FRAME / 60 + f.x * 0.01, walk: f.walk, run: f.runK }, look); ctx.restore();
  ctx.setTransform(RK, 0, 0, RK, ROX, ROY);
}
const famNight = () => Save.d.stats.runs;   // pets and treats count once after each night
function famFeed(id) {   // one helping of its special food clears a third of the shadow
  const r = famRec(id), F = FAMS[id], T = sanct().treats || {};
  if (!r || r.st !== 'dark' || !(T[F.food] > 0)) return false;
  T[F.food]--; r.fed++;
  const f = G.hub && (G.hub.fams || []).find((q) => q.id === id);
  if (f && !G.testMode) { burst(f.x, f.y - 14, 26, '#fff4c0', 180, 0.9); Snd.play('bloom', 3); }
  if (r.fed >= F.n) {
    r.st = 'pure'; r.trust = 10; if (!Save.d.chars.includes(id)) Save.d.chars.push(id);
    if (G.hub) G.hub.fams = null;
    if (!G.testMode) { if (f) G.fx.push({ k: 'ring', x: f.x, y: f.y, r: 120, life: 1.2, max: 1.2, col: '#fff4c0' }); addMsg(`${CHAR_BY[id].name} is free of the gloom! You can now play as ${CHAR_BY[id].name}`, 5, true); }
  }
  Save.write(); return true;
}
function famPet(id) { const r = famRec(id); if (!r || r.st !== 'pure' || r.petN === famNight()) return null; r.petN = famNight(); const got = famTrustAdd(id, 5); Save.write(); if (!G.testMode) Snd.play('pet', 0); return got; }
function famTreatPick(id) { const T = sanct().treats || {}, fav = FAMS[id] ? FAMS[id].food : 'tart'; if (T[fav] > 0) return fav; return RECIPE_KEYS.find((k) => T[k] > 0) || null; }
function famTreat(id) {
  const r = famRec(id), k = famTreatPick(id);
  if (!r || r.st !== 'pure' || !k || r.treatN === famNight()) return null;
  sanct().treats[k]--; r.treatN = famNight();
  const got = famTrustAdd(id, FAMS[id] && k === FAMS[id].food ? 20 : k === 'tart' && id === 'kit' ? 20 : 10); Save.write(); if (!G.testMode) Snd.play('pet', 1); return got;
}

// ---- familiars keep the farm going ----
// what a familiar would do at the farm right now: pick a ripe tile, or plant an empty one from a well-stocked pantry
function famPlantKey() { const pan = sanct().pantry || {}; let best = INGR_KEYS[0]; for (const k of INGR_KEYS) if ((pan[k] || 0) < (pan[best] || 0)) best = k; return best; }   // seeds are free: sow what the pantry has least of
function famFarmJob() {
  if (!areaOpen('garden')) return null;
  const P = ensurePlots(), n = plotCount(), busy = new Set((G.hub && G.hub.fams || []).filter((f) => f.job).map((f) => f.job.i));
  for (let i = 0; i < n; i++) if (!busy.has(i) && plotRipe(P[i])) return { i, k: 'pick' };
  if (famPlantKey()) for (let i = 0; i < n; i++) if (!busy.has(i) && !P[i].k) return { i, k: 'plant' };
  return null;
}
function famDoJob(j, f) {
  const P = ensurePlots()[j.i]; let did = false;
  if (j.k === 'pick' && plotRipe(P)) { const k = P.k; harvestPlot(j.i); plantPlot(j.i, k); did = true; }   // picks it and puts one back in the ground
  else if (j.k === 'plant' && P && !P.k) { const k = famPlantKey(); if (k) did = plantPlot(j.i, k); }
  if (did && f && !G.testMode) (G.hub.hearts || (G.hub.hearts = [])).push({ x: f.x, y: f.y - 30, t: G.t, n: 2 });
  return did;
}
// while you were out in the night, each freed familiar that stayed home picked up to 4 ripe tiles and replanted them
function famAwayWork() {
  const s = sanct(); if (s.famCyc === s.cyc) return null; const first = s.famCyc === undefined; s.famCyc = s.cyc;
  if (first || !areaOpen('garden')) return null;
  const who = CHARS.map((c) => c.id).filter((id) => id !== Save.d.sel && famPure(id)); if (!who.length) return null;
  let picked = 0, tiles = 0; const P = ensurePlots(), n = plotCount();
  farmBatch(() => { for (let i = 0; i < n && tiles < who.length * 4; i++) if (plotRipe(P[i])) { const k = P[i].k; picked += harvestPlot(i); plantPlot(i, k); tiles++; } });
  return tiles ? { who, picked, tiles } : null;
}
// ---- paid help: the small animals come and water every thirsty tile ----
const WATER_COST = 2;   // moonpetals a tile
function waterCallCost() { const P = ensurePlots(); let n = 0; for (let i = 0; i < plotCount(); i++) if (canWater(P[i])) n++; return { n, cost: n * WATER_COST }; }
function callWaterers() {
  const { n, cost } = waterCallCost(); if (!n || Save.d.petals < cost) return 0;
  Save.d.petals -= cost;
  const P = ensurePlots(), h = G.hub, kinds = ['bunny', 'mouse', 'bluebird', 'snail', 'fawn'].filter((k) => SPR.wild[k]), A = AREAS.garden; let j = 0;
  const show = h && !G.testMode && G.state === 'hub';
  farmBatch(() => { for (let i = 0; i < plotCount(); i++) if (canWater(P[i])) {
    // at most a dozen animals trot over, however big the field is; every crop is watered at once all the same
    if (show && j < 12) { const q = plotPos(i); (h.helpers || (h.helpers = [])).push({ hlp: 1, sp: kinds[j % kinds.length], x: A.x - 215 + (j % 3) * 14, y: A.y + 44 + (j % 2) * 10, tx: q.x - 14, ty: q.y + 10, i, t: -j * 0.25, st: 0 }); } j++;
    waterPlot(i);
  } });
  if (show) { addText(A.x, A.y - 70, `Watered ${n} crops. Ripe in a minute`, '#7fd8ff', 14, true); Snd.play('heal'); }
  Save.write(); return n;
}
function updateHelpers(dt) {
  const h = G.hub; if (!h.helpers || !h.helpers.length) return;
  for (const a of h.helpers) {
    a.t += dt; if (a.t < 0) continue;
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
    if (a.st === 0) { if (d < 6 + 120 * dt) { a.st = 1; a.t = 0; } else { const v = 120 * dt; a.x += dx / d * v; a.y += dy / d * v; a.face = dx > 0 ? 1 : -1; } }
    else if (a.st === 1 && a.t > 0.9) { a.st = 2; a.tx = AREAS.garden.x - 215; a.ty = AREAS.garden.y + 50; }
    else if (a.st === 2) { if (d < 8 + 120 * dt) a.done = true; else { const v = 120 * dt; a.x += dx / d * v; a.y += dy / d * v; a.face = dx > 0 ? 1 : -1; } }
  }
  h.helpers = h.helpers.filter((a) => !a.done);
}
function drawHelper(a) {
  const sp = SPR.wild[a.sp]; if (!sp || a.t < 0) return;
  const hop = a.st === 1 ? 0 : Math.abs(Math.sin(G.t * 14 + a.i)) * 3;
  ctx.setTransform(RK * (a.face || 1), 0, 0, RK, ROX + a.x * RK, ROY + (a.y - hop) * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  // a tiny watering can
  ctx.fillStyle = '#7fb8d8'; rrect(ctx, 6, -9, 7, 6, 1.5); ctx.fill(); ctx.strokeStyle = '#7fb8d8'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(13, -7); ctx.lineTo(17, -10); ctx.stroke();
  ctx.setTransform(RK, 0, 0, RK, ROX, ROY);
}
// ---- the Field of Familiars, dressed: a ring of standing stones round a moon pool, a seat for each shadow ----
function fieldSeat(i) { const A = AREAS.field, a = -Math.PI / 2 + (i - 2.5) * 0.62 + Math.PI; return { x: A.x + Math.cos(a) * 104, y: A.y + 6 + Math.sin(a) * 62 }; }
function drawFieldGround() {
  const A = AREAS.field; if (!areaOpen('field') || !inView(A.x, A.y, 240)) return;
  const t = G.t, pu = 0.5 + 0.5 * Math.sin(t * 1.3);
  // a soft violet wash, and worn paving round the pool
  let g = ctx.createRadialGradient(A.x, A.y, 20, A.x, A.y, 190); g.addColorStop(0, 'rgba(160,120,255,.2)'); g.addColorStop(1, 'rgba(160,120,255,0)'); ctx.fillStyle = g; ell(ctx, A.x, A.y, 190, 150); ctx.fill();
  ctx.fillStyle = 'rgba(214,206,232,.16)'; for (let i = 0; i < 26; i++) { const a = i * 0.83, d = 58 + (i % 4) * 13; ell(ctx, A.x + Math.cos(a) * d, A.y + 4 + Math.sin(a) * d * 0.62, 9 + (i % 3) * 2, 4.6, a); ctx.fill(); }
  // the moon pool
  ctx.fillStyle = '#6b6880'; ell(ctx, A.x, A.y + 4, 50, 27); ctx.fill(); ctx.fillStyle = '#8a879c'; ell(ctx, A.x, A.y + 2, 48, 25); ctx.fill();
  g = ctx.createRadialGradient(A.x - 8, A.y - 2, 2, A.x, A.y + 2, 42); g.addColorStop(0, '#cdbcff'); g.addColorStop(0.5, '#5a46a8'); g.addColorStop(1, '#241a4e'); ctx.fillStyle = g; ell(ctx, A.x, A.y + 2, 41, 20); ctx.fill();
  ctx.fillStyle = `rgba(255,250,224,${0.75 + 0.2 * pu})`; ctx.beginPath(); ctx.arc(A.x + 9, A.y, 8, 0.5, 5.3); ctx.arc(A.x + 12.5, A.y - 0.6, 6.4, 5.1, 0.7, true); ctx.fill();   // a crescent moon in the water
  ctx.strokeStyle = 'rgba(230,220,255,.4)'; ctx.lineWidth = 1; for (let i = 0; i < 2; i++) { const ph = (t * 0.25 + i * 0.5) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.ellipse(A.x - 12, A.y + 5, 5 + ph * 18, 2.4 + ph * 8, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
  // a seat for each familiar: a flat stone with a rune that glows for the one sitting there
  for (let i = 0; i < 6; i++) { const q = fieldSeat(i), id = FAM_KEYS[i], r = famAll()[id], lit = r && r.st === 'dark';
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, q.x, q.y + 5, 25, 9); ctx.fill(); ctx.fillStyle = '#5c5a70'; ell(ctx, q.x, q.y + 2, 23, 9); ctx.fill(); ctx.fillStyle = '#8886a0'; ell(ctx, q.x, q.y, 22, 8); ctx.fill();
    ctx.strokeStyle = lit ? `rgba(200,170,255,${0.5 + 0.4 * pu})` : 'rgba(60,56,84,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(q.x, q.y, 14, 5, 0, 0, TAU); ctx.moveTo(q.x - 8, q.y); ctx.lineTo(q.x + 8, q.y); ctx.moveTo(q.x, q.y - 3.4); ctx.lineTo(q.x, q.y + 3.4); ctx.stroke(); }
  // violet flowers and candles between the seats
  for (let i = 0; i < 14; i++) { const a = i * 2.39 + 0.4, d = 118 + (i % 5) * 9, x = A.x + Math.cos(a) * d, y = A.y + Math.sin(a) * d * 0.7; ctx.strokeStyle = '#3d7a46'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(t + i) * 0.8, y - 7); ctx.stroke(); ctx.fillStyle = i % 3 ? '#b99cff' : '#e6d6ff'; circ(ctx, x + Math.sin(t + i) * 0.8, y - 8, 2.4); ctx.fill(); }
}
function fieldProps() {   // the standing stones and lanterns are tall, so they are drawn in depth order with everything else
  const A = AREAS.field, out = [];
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.5; out.push({ fst: 1, x: A.x + Math.cos(a) * 150, y: A.y - 4 + Math.sin(a) * 92, v: i }); }
  out.push({ fst: 2, x: A.x - 132, y: A.y + 78 }, { fst: 2, x: A.x + 132, y: A.y + 78 });
  return out;
}
function drawFieldProp(q) {
  const t = G.t, pu = 0.5 + 0.5 * Math.sin(t * 1.3 + (q.v || 0));
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, q.x, q.y + 2, q.fst === 1 ? 15 : 8, q.fst === 1 ? 5 : 3); ctx.fill();
  if (q.fst === 1) {
    const h = 46 + (q.v % 3) * 9, w = 12 + (q.v % 2) * 3, lean = ((q.v % 3) - 1) * 0.06;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(lean);
    ctx.fillStyle = '#4a485c'; rrect(ctx, -w, -h, w * 2, h + 2, 7); ctx.fill(); ctx.fillStyle = '#74728a'; rrect(ctx, -w + 2, -h + 1, w * 2 - 7, h - 1, 6); ctx.fill(); ctx.fillStyle = '#9896ac'; rrect(ctx, -w + 3, -h + 3, 5, h - 12, 3); ctx.fill();
    ctx.fillStyle = 'rgba(88,176,85,.5)'; ell(ctx, -2, -h + 3, w * 0.7, 3); ctx.fill(); ell(ctx, w * 0.4, -4, w * 0.6, 3); ctx.fill();
    ctx.strokeStyle = `rgba(200,170,255,${0.35 + 0.55 * pu})`; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();   // a rune that breathes
    const ry = -h * 0.6; if (q.v % 3 === 0) { ctx.arc(1, ry, 5, 0, TAU); ctx.moveTo(1, ry - 9); ctx.lineTo(1, ry + 9); } else if (q.v % 3 === 1) { ctx.moveTo(-4, ry + 7); ctx.lineTo(1, ry - 8); ctx.lineTo(6, ry + 7); ctx.moveTo(-2, ry + 1); ctx.lineTo(4, ry + 1); } else { ctx.moveTo(-4, ry - 7); ctx.lineTo(5, ry); ctx.lineTo(-4, ry + 7); ctx.moveTo(5, ry - 7); ctx.lineTo(5, ry + 7); }
    ctx.stroke(); ctx.restore();
  } else {
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(q.x - 1.6, q.y - 40, 3.2, 40); ctx.fillStyle = '#4a485c'; rrect(ctx, q.x - 6, q.y - 52, 12, 14, 3); ctx.fill();
    const g = ctx.createRadialGradient(q.x, q.y - 45, 0, q.x, q.y - 45, 26); g.addColorStop(0, `rgba(190,150,255,${0.5 + 0.25 * pu})`); g.addColorStop(1, 'rgba(190,150,255,0)'); ctx.fillStyle = g; circ(ctx, q.x, q.y - 45, 26); ctx.fill();
    ctx.fillStyle = '#e6d6ff'; ell(ctx, q.x, q.y - 45, 2.6, 4 + pu); ctx.fill();
  }
}
