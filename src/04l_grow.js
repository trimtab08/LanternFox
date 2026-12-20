// ---------- growing bigger: a gloom wall that gives way, and rounds at ever bigger scales ----------
// The wall falls back whenever a pocket of light comes near it, so within a night you can push the land out as far as you
// dare. At dawn you can head home, or grow bigger: your whole forest shrinks to a tenth, a little patch at the heart of a
// fresh land one size up. Everything is now measured ten times larger (m², then hectares, then km² and on), you keep your
// level and powers, and the gloom comes back tougher. Like a katamari: start small, get bigger every time.
// Shrinking the old world into one picture is also what keeps a long run light: none of its groves, cells or creatures stay.
const WALL_GAP = 230, WALL_SPEED = 70, WALL_MAX = 6;
const SCALE_NAMES = ['Glade', 'Valley', 'Province', 'Kingdom', 'Continent', 'World', 'Starlight'];
const SCALE_HP = 2.8, SCALE_DMG = 1.4, GROW_ZOOM_T = 2.0;
const SCALE_XP = 1.2;   // gloom drops more experience at each size, so levels (and Overgrowth) keep coming
function scaleName(s) { s = s === undefined ? G.scale || 0 : s; return s < SCALE_NAMES.length ? SCALE_NAMES[s] : 'Starlight ' + (s - SCALE_NAMES.length + 2); }
// time into the current round: each round is a fresh night with its own dawn
function rt() { return G.t - (G.roundT0 || 0); }
// the forest across every round, in real square meters (each size up is 10× wider, 100× the area)
function totalM2() { return (G.run ? G.run.carriedM2 || 0 : 0) + (G.m2 || 0) * Math.pow(100, G.scale || 0); }
function unitWord(s) { const m = 3000 * Math.pow(100, s === undefined ? G.scale || 0 : s); return m < 10000 ? 'square meters' : m < 1e6 ? 'hectares' : 'square kilometers'; }

// ---- the wall gives way ----
function updateWall(dt) {
  const A = G.area;
  if (!A || !totemsOn() || G.noWall) return;
  if (!A.base) { A.base = [A.rx, A.ry]; A.k = 1; A.kT = 1; }
  G.wallT = (G.wallT || 0) - dt;
  if (G.wallT <= 0) {
    G.wallT = 0.5;
    let need = A.kT;
    for (const q of pockets()) {
      if (q.dead || q.r < 30) continue;
      const d = Math.hypot(q.x, q.y), ux = d > 1 ? q.x / d : 0, uy = d > 1 ? q.y / d : 1;
      // the far side of this pocket, plus some open ground beyond it
      const fx = q.x + ux * (q.r + WALL_GAP), fy = q.y + uy * (q.r + WALL_GAP);
      need = Math.max(need, Math.sqrt((fx * fx) / (A.base[0] * A.base[0]) + (fy * fy) / (A.base[1] * A.base[1])));
    }
    need = Math.min(WALL_MAX, need);
    if (need > A.kT + 0.01) {
      A.kT = need;
      if (G.run) G.run.wallK = Math.max(G.run.wallK || 1, need);
      if (!G.testMode && G.t - (G.wallMsgT || -99) > 10) { G.wallMsgT = G.t; addMsg('The gloom wall falls back before your light!', 2.4, true); }
    }
  }
  if (A.k < A.kT) {
    A.k = Math.min(A.kT, A.k + (WALL_SPEED / A.base[0]) * dt);
    A.rx = A.base[0] * A.k; A.ry = A.base[1] * A.k; A.cells = (Math.PI * A.rx * A.ry) / (NCELL * NCELL);
  }
}

// ---- a head start: the forest you grew seeds the next round (Ben, Dec 12, 2026) ----
// "The second round should take into account your forest size from the previous round by automatically laying out grove
// ground ... This way you are rewarded when you expand your first round's land instead of hoarding totems."
// The next round opens with one grove already growing round you, covering HEAD_SHARE of the ground your forest covered
// in the round you just finished, inside a clearing of light wide enough to hold it. The more you grew, the further along
// it starts (meadow, thicket or grove; never a Wildwood, so the totem for reaching one is still yours to earn).
// Totems in hand do not come with you: every round starts with two.
const HEAD_SHARE = 0.4, HEAD_MIN_M2 = 300, HEAD_R_MAX = 420, HEAD_LIFE_MAX = 80;
function headStartFor(m2) {
  if (!(m2 >= HEAD_MIN_M2)) return null;
  const life = Math.min(HEAD_LIFE_MAX, m2 * 0.012), stage = stageFor(life);
  // Re is how far its green reaches; a growing grove greens about 30 px past its own edge, so the ground laid is that much smaller
  const Re = Math.min(HEAD_R_MAX, Math.sqrt(HEAD_SHARE * m2 / (Math.PI * 0.01))), R = Math.max(50, Re - (stage ? 30 : 0));
  return { R, light: Math.max(START_R, Math.round(Re + 50)), life, stage, m2: Math.PI * Re * Re * 0.01, share: Math.PI * Re * Re * 0.01 / m2 };
}
function plantHeadStart(H, ess) {
  G.startR = H.light; G.pocketsC = null;
  const poly = [], n = 28;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, r = H.R * (1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 9)); poly.push({ x: Math.cos(a) * r, y: Math.sin(a) * r }); }
  const g = plantLoop(poly, Math.PI * H.R * H.R, false, []);
  if (!g) return null;
  // plants of the old forest's leading kind all through it, then as much growth as the old forest earned
  const R2 = mkRng(g.id * 7 + 3 + (G.scale || 0));
  for (const sl of g.slots) if (!sl.e) sl.e = R2() < 0.78 ? ess : ESS[Math.floor(R2() * ESS.length)];
  g.ess[ess] += 3;
  const mul = growMul(g) || 1;
  if (H.life > g.life) feed(g, ess, (H.life - g.life) / mul, 0, 0, 0, true);
  g.kind = groveKindOf(g); g.head = true;
  refreshGrove(g); applyTiers(g, true);
  if (G.run) G.run.heads = (G.run.heads || 0) + 1;
  return g;
}

// ---- growing bigger at dawn ----
function growBigger() {
  if (!G.run || !G.won) return false;
  if (G.bot || G.testMode) { compressRound(); G.state = 'play'; return true; }
  G.state = 'growing';
  G.growFx = { t: 0, cx: G.cam.x, cy: G.cam.y };
  UI.hud();
  Snd.play('evolve');
  return true;
}
// the camera pulls back until the whole land is a tenth of its size, then the new world takes its place
function updateGrowing(dt) {
  const f = G.growFx;
  if (!f) { G.state = 'play'; return; }
  f.t += dt;
  const k = clamp(f.t / GROW_ZOOM_T, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  setNightZoom(lerp(1, 0.1, e));
  G.cam.x = lerp(f.cx, 0, e); G.cam.y = lerp(f.cy, 0, e);
  updateParts(dt);
  if (k >= 1) {
    compressRound();
    setNightZoom(1);
    G.growFx = null; G.state = 'play'; G.flash = 0.5;
    UI.hud();
  }
}
function setNightZoom(z) { G.nzoom = z; G.vw = View.vw0 / z; G.vh = View.vh0 / z; }

function compressRound() {
  const r = G.run, p = G.player;
  if (G.wc) { G.wc = null; wcReset(); }
  // what the next round's head start is made from: this round's forest, and the kind that led its best grove
  const headM2 = forestM2(), headEss = G.groves.length ? pickTop(G.groves.reduce((a, b) => (b.life > a.life ? b : a))) : 'bloom';
  bankRound();
  r.carriedM2 = (r.carriedM2 || 0) + (G.m2 || 0) * Math.pow(100, G.scale || 0);
  r.roundM2 = (r.roundM2 || []).concat([Math.round(G.m2 || 0)]);
  // the old world becomes one small picture at the heart of the new one
  G.heart = makeHeartPatch();
  // whatever XP was lying about is yours
  for (const g of G.gems) addXp(g.v);
  // let go of everything the old world held
  G.enemies.length = 0; G.bosses.length = 0; G.projs.length = 0; G.eprojs.length = 0; G.gems.length = 0;
  G.picks.length = 0; G.parts.length = 0; G.texts.length = 0; G.fx.length = 0; G.zones.length = 0; G.msgs.length = 0; G.webs.length = 0; G.owls.length = 0; G.sentries.length = 0;
  G.trail.length = 0; G.groves.length = 0; G.groveById.clear(); NMAP.clear(); G.wild.length = 0; G.pg = null;
  G.elves.length = 0; G.stones.length = 0; G.embers.length = 0; if (G.bugs) G.bugs.length = 0;
  GRID.clear();
  // one size up
  G.scale = (G.scale || 0) + 1;
  r.scale = Math.max(r.scale || 0, G.scale);
  G.mod = Object.assign({}, G.mod, { hp: G.mod.hp * SCALE_HP, dmg: G.mod.dmg * SCALE_DMG });
  setEase();
  Save.d.stats.grows = (Save.d.stats.grows || 0) + 1;   // counted for the quest board
  setArea(G.land); resetTotems(); G.totemsHeld = 2;
  // a fresh night: its own waves, Old Hollow, Wild Stones, and a Gloom Mother at its dawn
  G.roundT0 = G.t;
  G.events = buildEvents(0).map((ev) => Object.assign({}, ev, { t: ev.t + G.t + 3 }));
  G.evI = 0; G.won = false; G.wonT = 0; G.dawn = 0; G.victoryT = 0; G.stoneI = 0; G.spawnAcc = 0; G.houndT = 25;
  r.marks = 0; G.m2 = 0; G.areaT = 0; G.wallT = 0;
  p.x = 0; p.y = 70; p.hp = G.stats.maxHp; p.inv = Math.max(p.inv || 0, 2);
  G.cam.x = p.x; G.cam.y = p.y;
  r.rounds = (r.rounds || 1) + 1;
  const H = G.noHead ? null : headStartFor(headM2), hg = H ? plantHeadStart(H, headEss) : null;
  r.head = hg ? { m2: Math.round(forestM2()), from: Math.round(headM2), stage: hg.stage, R: Math.round(H.R) } : null;
  // the forest-size marks the head start already covers are passed without paying out: petals are for what you grow from here
  if (hg) { G.m2 = forestM2(); while (r.marks < AREA_MARKS_M2.length && G.m2 >= AREA_MARKS_M2[r.marks]) r.marks++; r.headMarks = r.marks; }
  for (let i = 0; i < 6; i++) { const a = rnd() * TAU, d = Math.max(360, startR() + 60); spawnEnemy('blob', Math.cos(a) * d, Math.sin(a) * d); }
  if (!G.testMode) {
    if (hg) addMsg(`Head start: your forest took root as a ${STAGES[hg.stage].toLowerCase()} round you`, 4.5);
    addMsg(`${scaleName()} size! Your whole forest is now a little patch at the heart of a bigger world`, 4, true);
    addMsg(`Everything is measured ten times larger now: ${fmtArea(totalM2())} so far. Keep growing!`, 4);
    burst(0, 0, 60, '#ffe7a8', 260, 1.2); G.fx.push({ k: 'ring', x: 0, y: 0, r: 260, life: 1.2, max: 1.2, col: '#ffe28a' });
  }
  checkQuests();
}

// a round's keepsakes, animals, forage and heartwood go home now; the summary at the end adds them all up
function bankRound() {
  famBank();
  const s = sanct(), r = G.run, b = r.bank || (r.bank = { seeds: [], animals: 0, composted: 0, left: 0, friend: null, forage: {}, heartwood: 0, wildGift: 0 });
  const add = (ks) => { if (!ks.r && G.land && LANDS[G.land] && LANDS[G.land].flora) ks.r = G.land; b.seeds.push(ks); if (s.seeds.length < 16) s.seeds.push(ks); else { b.composted++; Save.d.petals += 10 * ks.t; } };
  homeFromWorld(s, b, add);
  b.heartwood += heartwoodHome();
  const f = forageFromNight();
  for (const k of Object.keys(f)) b.forage[k] = (b.forage[k] || 0) + f[k];
  Save.write();
}
// what a world sends home: the three best groves' keepsakes, a treehouse from a village, and every animal still safe
function homeFromWorld(s, out, add) {
  const best = G.groves.filter((g) => g.stage >= 1).sort((a, b) => b.life - a.life).slice(0, 3);
  let stag = false;
  for (const g of best) { const ks = keepsakeFromGrove(g, stag); if (ks.k === 'stagstone') stag = true; add(ks); }
  const vs = G.groves.reduce((m, g) => Math.max(m, g.stage), 0);
  if (vs >= 5) add(keepsakeOf('treehouse', Math.min(4, vs - 4)));
  for (const a of G.wild) {
    if (a.state === 'carried') continue;
    if (a.fr) { if (!a.lost && !s.friends.includes(a.fr)) { s.friends.push(a.fr); s.frArr.push(a.fr); out.friend = a.fr; } continue; }
    if (a.d.ess === 'heart' && s.arrivals.includes('stag')) continue;
    if (s.arrivals.length < 120) { s.arrivals.push(a.sp); out.animals++; } else { out.left++; out.wildGift = (out.wildGift || 0) + 3 * (GIFT_V[a.sp] || 2); Save.d.petals += 3 * (GIFT_V[a.sp] || 2); }
  }
}

// ---- the old world in miniature ----
function makeHeartPatch() {
  const A = G.area, S = 0.1, prev = G.heart;
  const ww = A.rx * 2 + 80, hh = A.ry * 2 + 80;             // old-world units, with a margin for tall trees
  const res = Math.min(3, 1400 / (ww * S));                  // canvas pixels per new-world unit
  const W = Math.ceil(ww * S * res), H = Math.ceil(hh * S * res);
  const c = mkCanvas(W, H), x = c.getContext('2d');
  x.translate(W / 2, H / 2 + 20 * S * res); x.scale(S * res, S * res);
  // the land's ground, fading at its edge
  const def = (LANDS[G.land] && LANDS[G.land].ground) || LANDS.desert.ground;
  x.save(); x.scale(1, A.ry / A.rx);
  const gr = x.createRadialGradient(0, 0, A.rx * 0.6, 0, 0, A.rx * 1.02);
  gr.addColorStop(0, def.base); gr.addColorStop(0.85, def.base); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.beginPath(); x.arc(0, 0, A.rx * 1.02, 0, TAU); x.fill();
  x.restore();
  // the world before this one, a tenth again
  if (prev) x.drawImage(prev.cv, -prev.w / 2, -prev.h / 2 - 2, prev.w, prev.h);
  // green ground
  x.fillStyle = '#4f9a52';
  for (const k of greenCells()) {
    const cx = (Math.floor(k / 65536) - 32768) * NCELL, cy = ((k % 65536) - 32768) * NCELL;
    if (!inArea(cx, cy, 0)) continue;
    x.fillRect(cx, cy, NCELL + 0.5, NCELL + 0.5);
  }
  // the trees, back to front
  const sl = [];
  for (const g of G.groves) for (const s of g.slots) if (s.tier >= 1) sl.push(s);
  sl.sort((a, b) => a.y - b.y);
  for (const s of sl) { const sp = plantSpr(s.e, s.tier, s.fl); if (sp) x.drawImage(sp.cv, s.x - sp.ax, s.y - sp.ay, sp.w, sp.h); }
  // totems still standing, as golden specks
  for (const t of G.totems) if (!t.dead) { x.fillStyle = '#ffd66b'; x.beginPath(); x.arc(t.x, t.y - 30, 26, 0, TAU); x.fill(); }
  return { cv: c, w: ww * S, h: hh * S, scale: (G.scale || 0), name: scaleName() };
}
function drawHeartPatch() {
  const h = G.heart;
  if (!h || G.state === 'hub' || G.state === 'visit' || G.state === 'menu' || !inView(0, 0, Math.max(h.w, h.h))) return;
  ctx.globalAlpha = 0.96;
  ctx.drawImage(h.cv, -h.w / 2, -h.h / 2 - 2, h.w, h.h);
  ctx.globalAlpha = 1;
}
