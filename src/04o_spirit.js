// ---------- the Spirit Realm: a calm island of light beyond the Heart Tree, where Hoshiko the kitsune lends you her power ----------
// Walk in through the Heart Tree's roots. Torii gates lead up a stone path, over a little bridge, to a round pond; Hoshiko floats
// on a dais in its middle. Spirits drift everywhere. Speak with her for the Den's gifts and for evolutions; the far gate leads home.
const SPIRIT = { R: 620, POND0: 112, POND1: 172, BRIDGE: 30, DAIS: 82, GATE_Y: 548, KIT_R: 42 };
// Hoshiko's art: the ChatGPT render (03i_kitimg.js), 250 world units tall from her feet to her highest tail.
// Points on her are given in the 1086 x 1448 source image's pixels and turned into world units by kitPt.
const KIT_IMG = { img: null, ok: false, H: 250, SRC_W: 1086, SRC_H: 1448, FOOT: 1431, CX: 543,
  FIRE: [320, 252], TIPS: [[40, 500], [104, 262], [318, 112], [530, 26], [748, 112], [962, 262], [1050, 492]] };
const kitPt = (p) => [(p[0] - KIT_IMG.CX) * KIT_IMG.H / KIT_IMG.SRC_H, (p[1] - KIT_IMG.FOOT) * KIT_IMG.H / KIT_IMG.SRC_H];
function kitImgReady() {
  if (KIT_IMG.ok) return true;
  if (!KIT_IMG.img && typeof Image !== 'undefined' && typeof KIT_IMG_SRC === 'string') {
    const im = new Image(); im.onload = () => { KIT_IMG.ok = true; KIT_PORT = null; }; im.src = KIT_IMG_SRC; KIT_IMG.img = im;
  }
  return false;
}
const SPIRIT_TREES = [[-360, -260, 1.2], [385, -235, 1.25], [-480, 110, 1.05], [478, 140, 1.1], [-232, -470, 1.0], [250, -462, 1.05], [10, -548, 1.15], [-330, 380, 0.95], [340, 400, 0.95]];
const SPIRIT_TORO = [30, 90, 150, 210, 270, 330].map((d) => [Math.cos(d * Math.PI / 180) * 238, Math.sin(d * Math.PI / 180) * 238]).filter(([x, y]) => !(y > 150 && Math.abs(x) < 60));
const SPIRIT_TORII = [[0, 304, 0.95], [0, 426, 1.05], [0, 548, 1.2]];   // the last one is the gate home
const KIT_ENT = { x: 0, y: 0, face: 1, kit: 1 };
const KIT_NAME = 'Hoshiko';

function enterSpirit() {
  G.msgs.length = 0;
  clearWorld();
  G.state = 'spirit';
  G.run = null; G.loopMode = 'bloom';
  G.player = { x: 0, y: SPIRIT.GATE_Y - 70, vx: 0, vy: 0, r: 12, hp: 100, face: 1, dx: 0, dy: -1, hurt: 0, inv: 0, xp: 0, level: 1, need: 1, revives: 0, moving: false, walk: 0 };
  G.inv = { w: [], p: [] }; G.mod = gloomMods(0); G.stats = null; computeStats();
  G.t = 0; G.cam.x = 0; G.cam.y = SPIRIT.GATE_Y - 160; G.cam.shake = 0; G.zoom = 1; G.dawn = 0; G.flash = 0.7; G.charge = 1;
  G.hub = { spirit: true, sel: -1, R: SPIRIT.R, Rto: SPIRIT.R, gifts: [], near: null, bubbles: [], arrivals: [], elves: [] };
  G.spirit = spiritWorld();
  kitImgReady();
  Music.intensity = 0;
  if (!G.testMode) Snd.play('evolve');
}
function leaveSpirit() {
  enterHub();
  G.player.x = HEART_T.x; G.player.y = HEART_T.y + 46; G.cam.x = HEART_T.x; G.cam.y = HEART_T.y + 10; G.flash = 0.6;
  if (!G.testMode) Snd.play('bloom', 3);
}
function spiritWorld() {
  const R = mkRng(4242), S = { wisps: [], foxes: [], flies: [], petals: [], seen: G.t, attend: 0, said: {} };
  for (let i = 0; i < 38; i++) { const a = R() * TAU, r = Math.sqrt(R()) * (SPIRIT.R - 60); S.wisps.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, ph: R() * TAU, sp: 6 + R() * 10, col: ['#cfe8ff', '#ffffff', '#ffe6b0', '#e6d6ff'][i % 4], s: 0.7 + R() * 0.7, h: 18 + R() * 40 }); }
  for (let i = 0; i < 6; i++) { const a = R() * TAU, r = 260 + R() * 260; S.foxes.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, tx: 0, ty: 0, t: R() * 3, face: 1, sit: 0, walk: 0 }); }
  for (let i = 0; i < 12; i++) { const a = R() * TAU, r = 200 + R() * 360; S.flies.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, ph: R() * TAU, hx: Math.cos(a) * r, hy: Math.sin(a) * r }); }
  return S;
}
// where you can't walk: past the island's edge, into the pond (except over the bridge), or into Hoshiko
function spiritCollide(p) {
  const d = Math.hypot(p.x, p.y), lim = SPIRIT.R - 30;
  if (d > lim) { p.x *= lim / d; p.y *= lim / d; }
  const r = Math.hypot(p.x, p.y);
  const onBridge = p.y > 0 && Math.abs(p.x) < SPIRIT.BRIDGE - 8;
  if (!onBridge && r > SPIRIT.POND0 - 6 && r < SPIRIT.POND1 + 6) {
    const to = r < (SPIRIT.POND0 + SPIRIT.POND1) / 2 ? SPIRIT.POND0 - 6 : SPIRIT.POND1 + 6, k = to / (r || 1);
    // over the bridge's ends, slide sideways onto it instead of bouncing off
    p.x *= k; p.y *= k;
  }
  spSolids(p);
  const kd = Math.hypot(p.x, p.y + 4);
  if (kd < SPIRIT.KIT_R) { const k = SPIRIT.KIT_R / (kd || 1); p.x *= k; p.y = (p.y + 4) * k - 4; }
}
const KIT_T = { id: 'kitsune', act: `Speak with ${KIT_NAME}`, x: 0, y: 0 }, GATE_T = { id: 'spiritgate', act: 'Return to the Sanctuary', x: 0, y: SPIRIT.GATE_Y };
function spiritTarget() {
  const p = G.player;
  if (Math.hypot(p.x, p.y) < SPIRIT.DAIS + 22) return KIT_T;
  if (p.y > SPIRIT.GATE_Y - 46 && Math.abs(p.x) < 60) return GATE_T;
  return null;
}
function updateSpirit(dt) {
  const h = G.hub, S = G.spirit, p = G.player;
  G.t += dt;
  if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 1.1);
  for (let i = G.msgs.length - 1; i >= 0; i--) { G.msgs[i].life -= dt; if (G.msgs[i].life <= 0) G.msgs.splice(i, 1); }
  const panel = UI.cur && UI.cur !== 'hub';
  if (!panel) updatePlayer(dt);
  G.trail.length = 0;   // no light trail here: nothing to loop
  spiritCollide(p);
  updateVisitCam(dt);
  // spirits drift
  for (const w of S.wisps) {
    w.ph += dt * 0.6;
    w.x += Math.cos(w.ph * 0.7) * w.sp * dt; w.y += Math.sin(w.ph) * w.sp * 0.6 * dt - 3 * dt;
    if (Math.hypot(w.x, w.y) > SPIRIT.R - 40) { const a = Math.atan2(w.y, w.x) + Math.PI; w.x = Math.cos(a) * (SPIRIT.R - 60); w.y = Math.sin(a) * (SPIRIT.R - 60); }
  }
  // little spirit foxes wander, sit a while, and skip away if you come too close
  for (const f of S.foxes) {
    f.t -= dt;
    const pd = Math.hypot(f.x - p.x, f.y - p.y);
    if (pd < 70 && !f.flee) { f.flee = 1; const a = Math.atan2(f.y - p.y, f.x - p.x); f.tx = f.x + Math.cos(a) * 160; f.ty = f.y + Math.sin(a) * 160; f.sit = 0; f.t = 2; }
    if (f.t <= 0) { f.flee = 0; if (f.sit || rnd() < 0.4) { const a = rnd() * TAU, r = 230 + rnd() * 300; f.tx = Math.cos(a) * r; f.ty = Math.sin(a) * r; f.sit = 0; f.t = 4 + rnd() * 4; } else { f.sit = 1; f.t = 3 + rnd() * 4; } }
    if (!f.sit) {
      const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
      if (d > 4) { const v = (f.flee ? 120 : 42) * dt; f.x += dx / d * Math.min(v, d); f.y += dy / d * Math.min(v, d); f.face = dx > 0 ? 1 : -1; f.walk += dt * 10; } else f.sit = 1;
      const r = Math.hypot(f.x, f.y); if (r > SPIRIT.POND0 - 10 && r < SPIRIT.POND1 + 10) { const k = (SPIRIT.POND1 + 12) / (r || 1); f.x *= k; f.y *= k; }
      if (r > SPIRIT.R - 50) { f.x *= (SPIRIT.R - 50) / r; f.y *= (SPIRIT.R - 50) / r; }
    }
  }
  for (const q of spLayout().koi) { q.u += q.dir * q.sp * dt; if (q.u > 1) { q.u = 1; q.dir = -1; } else if (q.u < 0) { q.u = 0; q.dir = 1; } }
  for (const b of S.flies) { b.ph += dt * 3; b.x = b.hx + Math.sin(b.ph * 0.31) * 40; b.y = b.hy + Math.cos(b.ph * 0.23) * 26 - Math.abs(Math.sin(b.ph)) * 6; }
  // blossom petals drift down from the spirit trees
  if (S.petals.length < 70 && rnd() < dt * 14) { const T = SPIRIT_TREES[Math.floor(rnd() * SPIRIT_TREES.length)]; S.petals.push({ x: T[0] + rr(-40, 40) * T[2], y: T[1] - rr(50, 100) * T[2], vx: rr(4, 14), vy: rr(10, 20), a: rnd() * TAU, life: 6 }); }
  for (let i = S.petals.length - 1; i >= 0; i--) { const q = S.petals[i]; q.life -= dt; q.x += (q.vx + Math.sin(G.t * 1.5 + i) * 8) * dt; q.y += q.vy * dt; q.a += dt * 2; if (q.life <= 0) removeAt(S.petals, i); }
  updateParts(dt);
  // Hoshiko opens her eyes as you come near, and greets you once a visit
  const kd = Math.hypot(p.x, p.y);
  S.attend += ((kd < 190 ? 1 : 0) - S.attend) * Math.min(1, dt * 3);
  if (kd < 210 && !S.greet && !G.testMode) { S.greet = 1; addText(0, -268, Save.d.kitMet ? 'Welcome back, little light.' : 'Come closer, little light.', '#fff3d8', 15, false); }
  const near = G.state === 'spirit' && !panel ? spiritTarget() : null;
  if (near !== h.near) { h.near = near; UI.hubPrompt(near); }
}
// talking with her: the card shows her portrait and what she says, with her gifts as buttons
function startKitsune() {
  const h = G.hub;
  if (!h || G.state !== 'spirit') return;
  h.visit = { ent: KIT_ENT, kind: 'kitsune', t0: G.t, line: kitLine(!Save.d.kitMet) };
  G.spirit.tally = kitTally();
  Save.d.kitMet = 1;
  G.player.face = -1;
  UI.visit();
  if (!G.testMode) Snd.play('levelup', 2);
}
const KIT_LINES = [
  'Every grove you plant is a song the gloom has forgotten how to sing.',
  'Rest here a while. Nothing hungry can follow you into the light.',
  'Every totem you raise in the Moonwell grove sends me a spark. Bring it, and I will weave it into strength.',
  'When your spirit is ready, I can help it change its shape. Every fox has more than one.',
  'The Heart Tree remembers every realm you have healed. So do I.',
  'Nine tails, nine long lifetimes of watching. You are the first to carry my light this far.',
  'The gloom is not cruel, little one. It is lonely, and it has forgotten what it was.',
  'Listen. The spirits are humming. They hum whenever a forest wakes.',
  'Be gentle with yourself in the dark. Even a small light is still a light.',
];
// how many gifts and evolutions you have had: she notices when it goes up
const kitTally = () => (Save.d.stats.bought || 0) + Object.values(Save.d.evo || {}).reduce((a, b) => a + b, 0);
// what she says when you come back to her from the Den or the evolutions
function kitThanks(from) {
  const S = G.spirit, now = kitTally(), spent = S && S.tally !== undefined && now > S.tally;
  if (S) S.tally = now;
  if (!spent) return pick(['Whenever you are ready. My light is patient.', 'Take your time, little one.', 'There is no hurry here.']);
  return from === 'evolve' ? pick(['There. Do you feel it? That shape was always yours.', 'Look at you. The realms will know you by your light.'])
    : pick(['May it serve you well in the dark.', 'A little more of my light, woven into yours.', 'Carry it gently. It is stronger than it looks.']);
}
function kitLine(first) {
  if (first) return `I am ${KIT_NAME}. The light in your lantern is a spark of mine, lent to you so the dying realms can bloom again. Ask, and I will help you grow.`;
  const d = Save.d, opts = KIT_LINES.slice();
  if ((d.sp || 0) > 0 && SHOP.some((it) => (d.up[it.id] || 0) < it.max)) opts.push('You carry a spark of the grove. Ask, and I will turn it into strength.', 'A totem stands where the gloom was. Its gift is yours to spend: ask.');
  const st = evoStage(G.char);
  if (st < evoCap(G.char) && d.petals >= EVO_COST[st]) opts.push('Your spirit is ready to change. Shall we?');
  if (d.stats.wins > 0) opts.push('You brought the dawn. I felt it from here, like warm water.');
  if (d.bossKills && d.bossKills.blight) opts.push('You drove the Withering Queen from your groves. She will remember that.');
  if (d.bossKills && d.bossKills.eye) opts.push('Even the Moonless Eye could not put out your lantern.');
  if ((d.stats.bestScale || 0) >= 2) opts.push('Your forest has grown past counting in meters. How wonderful.');
  const S = G.spirit; let l;
  for (let k = 0; k < 6; k++) { l = pick(opts); if (!S || l !== S.last) break; }
  if (S) S.last = l;
  return l;
}
// a portrait for the card: her face and shoulders, with a couple of tails behind
let KIT_PORT = null;
function kitPortrait() {
  if (KIT_PORT) return KIT_PORT;
  const sz = 160, cv = mkCanvas(sz, sz), c = cv.getContext('2d');
  if (kitImgReady()) {
    const g = c.createRadialGradient(sz / 2, sz * 0.42, 4, sz / 2, sz * 0.42, sz * 0.75); g.addColorStop(0, '#fff4e2'); g.addColorStop(0.6, '#d9cdf3'); g.addColorStop(1, '#8a7ac8');
    c.fillStyle = g; c.fillRect(0, 0, sz, sz);
    const k = KIT_IMG.img.width / KIT_IMG.SRC_W;
    c.drawImage(KIT_IMG.img, 340 * k, 90 * k, 420 * k, 420 * k, 0, 0, sz, sz);
    KIT_PORT = cv.toDataURL();
    return KIT_PORT;
  }
  const g = c.createRadialGradient(sz / 2, sz * 0.42, 4, sz / 2, sz * 0.42, sz * 0.75); g.addColorStop(0, '#fff4e2'); g.addColorStop(0.55, '#d9cdf3'); g.addColorStop(1, '#5a4a9a');
  c.fillStyle = g; c.fillRect(0, 0, sz, sz);
  c.translate(sz / 2, 66 + 1.95 * 141); c.scale(1.95, 1.95);
  kitHalo(c, 0, 1); drawKitTails(c, 1.2, 1); kitBody(c, 0, false);
  KIT_PORT = cv.toDataURL();
  return KIT_PORT;
}

// ---------- drawing ----------
let SPIRIT_BG = null, SPIRIT_SKY = null, KIT_BODY = {};
function spiritGround() {
  if (SPIRIT_BG) return SPIRIT_BG;
  const R = SPIRIT.R, res = 0.85, S = Math.ceil(R * 2 * res), cv = mkCanvas(S, S), c = cv.getContext('2d'), rng = mkRng(9090);
  c.scale(res, res); c.translate(R, R);
  // the island of light: warm at the heart, mint, then periwinkle, melting into the void at its edge
  const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, '#fff7e4'); g.addColorStop(0.32, '#e4f6e8'); g.addColorStop(0.62, '#cde7ef'); g.addColorStop(0.86, '#b7bfee'); g.addColorStop(0.95, 'rgba(150,140,220,.6)'); g.addColorStop(1, 'rgba(120,110,200,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  // grass and flowers
  for (let i = 0; i < 2600; i++) {
    const a = rng() * TAU, r = Math.sqrt(rng()) * (R - 40), x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (r > SPIRIT.POND0 - 4 && r < SPIRIT.POND1 + 4) continue;
    if (r < SPIRIT.DAIS + 4) continue;
    if (Math.abs(x) < 34 && y > SPIRIT.POND1) continue;
    const k = rng();
    if (k < 0.78) { c.strokeStyle = ['rgba(120,190,150,.55)', 'rgba(140,210,190,.5)', 'rgba(160,190,230,.45)'][i % 3]; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rr(-2, 2), y - 4, x + rr(-3, 3), y - 6 - rng() * 4); c.stroke(); }
    else { c.fillStyle = ['#ffffff', '#ffe9a8', '#cfe6ff', '#ffd6ea'][i % 4]; circ(c, x, y, 1.2 + rng() * 1.6); c.fill(); }
  }
  // the stone path to the gate home
  for (let y = SPIRIT.POND1 + 14; y < R - 30; y += 22) { const w = 22 + rng() * 6; c.fillStyle = 'rgba(232,226,240,.95)'; rrect(c, -w / 2 + rr(-3, 3), y, w, 15, 6); c.fill(); c.fillStyle = 'rgba(190,180,215,.5)'; rrect(c, -w / 2 + 3, y + 10, w - 6, 3, 2); c.fill(); }
  // the pond: a ring of still, glowing water with lotus lights
  const pg = c.createRadialGradient(0, 0, SPIRIT.POND0, 0, 0, SPIRIT.POND1);
  pg.addColorStop(0, '#8fd2f2'); pg.addColorStop(0.5, '#7cb8ea'); pg.addColorStop(1, '#9cc8f2');
  c.fillStyle = pg; c.beginPath(); c.arc(0, 0, SPIRIT.POND1, 0, TAU); c.arc(0, 0, SPIRIT.POND0, 0, TAU, true); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, SPIRIT.POND1, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, SPIRIT.POND0, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2;
  for (let i = 0; i < 18; i++) { const a = rng() * TAU, r = SPIRIT.POND0 + 10 + rng() * 40; c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 8 + rng() * 8, 2, a + Math.PI / 2, 0, TAU); c.stroke(); }
  for (let i = 0; i < 14; i++) {
    const a = rng() * TAU, r = SPIRIT.POND0 + 14 + rng() * 34, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (y > 0 && Math.abs(x) < SPIRIT.BRIDGE + 6) continue;
    c.fillStyle = '#5fae8a'; ell(c, x, y, 8, 5, a); c.fill(); c.fillStyle = '#7cc8a0'; ell(c, x - 1, y - 1, 6, 3.5, a); c.fill();
    if (i % 2 === 0) { c.fillStyle = '#ffd6ea'; for (let k = 0; k < 5; k++) { const q = k * TAU / 5; ell(c, x + Math.cos(q) * 2.4, y - 2 + Math.sin(q) * 1.4, 2.4, 1.4, q); c.fill(); } c.fillStyle = '#ffe9a8'; circ(c, x, y - 2, 1.4); c.fill(); }
  }
  // the bridge: pale planks with vermilion rails
  c.fillStyle = '#efe3d4'; c.fillRect(-SPIRIT.BRIDGE + 4, SPIRIT.POND0 - 8, SPIRIT.BRIDGE * 2 - 8, SPIRIT.POND1 - SPIRIT.POND0 + 16);
  c.strokeStyle = 'rgba(170,140,120,.5)'; c.lineWidth = 1; for (let y = SPIRIT.POND0 - 6; y < SPIRIT.POND1 + 8; y += 7) { c.beginPath(); c.moveTo(-SPIRIT.BRIDGE + 5, y); c.lineTo(SPIRIT.BRIDGE - 5, y); c.stroke(); }
  c.fillStyle = '#e2483a'; c.fillRect(-SPIRIT.BRIDGE + 1, SPIRIT.POND0 - 10, 4, SPIRIT.POND1 - SPIRIT.POND0 + 20); c.fillRect(SPIRIT.BRIDGE - 5, SPIRIT.POND0 - 10, 4, SPIRIT.POND1 - SPIRIT.POND0 + 20);
  // the dais: pale stone, carved with rings and a nine-pointed star
  c.fillStyle = 'rgba(0,0,0,.08)'; ell(c, 0, 6, SPIRIT.DAIS + 4, (SPIRIT.DAIS + 4) * 0.9); c.fill();
  c.fillStyle = grad(c, 0, -SPIRIT.DAIS, 0, SPIRIT.DAIS, ['#fbf8ff', '#e6e0f2']); c.beginPath(); c.arc(0, 0, SPIRIT.DAIS, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(200,170,110,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, SPIRIT.DAIS - 8, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, SPIRIT.DAIS - 30, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(200,170,110,.45)'; c.lineWidth = 1.4; c.beginPath();
  for (let i = 0; i <= 9; i++) { const a = -Math.PI / 2 + i * TAU * 4 / 9; c.lineTo(Math.cos(a) * (SPIRIT.DAIS - 12), Math.sin(a) * (SPIRIT.DAIS - 12)); } c.stroke();
  SPIRIT_BG = { cv, R, res };
  return SPIRIT_BG;
}
function spiritSky(W, H) {
  if (SPIRIT_SKY && SPIRIT_SKY.w === W && SPIRIT_SKY.h === H) return SPIRIT_SKY.cv;
  const cv = mkCanvas(W, H), c = cv.getContext('2d'), rng = mkRng(31);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#191636'); g.addColorStop(0.55, '#2b2458'); g.addColorStop(1, '#433470');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const [x, y, r, col] of [[0.2, 0.25, 0.45, 'rgba(255,170,220,.10)'], [0.8, 0.35, 0.5, 'rgba(150,190,255,.10)'], [0.5, 0.85, 0.6, 'rgba(255,220,170,.08)']]) {
    const n = c.createRadialGradient(x * W, y * H, 0, x * W, y * H, r * Math.max(W, H)); n.addColorStop(0, col); n.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = n; c.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(255,255,255,${(0.25 + rng() * 0.6).toFixed(2)})`; c.fillRect(rng() * W, rng() * H, rng() < 0.9 ? 1 : 2, rng() < 0.9 ? 1 : 2); }
  SPIRIT_SKY = { cv, w: W, h: H };
  return cv;
}
// her body, cached with eyes closed and open
function kitBodyCanvas(open) {
  const key = open ? 'o' : 'c';
  if (KIT_BODY[key]) return KIT_BODY[key];
  const R = 3, w = 104, h = 194, cv = mkCanvas(w * R, h * R), c = cv.getContext('2d');
  c.scale(R, R); c.translate(w / 2, h - 9);
  kitBody(c, 0, !open);
  KIT_BODY[key] = { cv, w, h, oy: h - 9 };
  return KIT_BODY[key];
}
let SPIRIT_FOX = null;
function drawKitsune(t) {
  const S = G.spirit, bob = Math.sin(t * 1.2) * 2.5, y = -6 + bob;
  ctx.fillStyle = 'rgba(80,60,140,.18)'; ell(ctx, 0, 2, 26 - bob, 7); ctx.fill();
  // her light sits behind her, so it frames her instead of washing her out
  const ag = ctx.createRadialGradient(0, y - 125, 10, 0, y - 125, 210); ag.addColorStop(0, 'rgba(255,244,222,.85)'); ag.addColorStop(0.5, 'rgba(255,230,200,.35)'); ag.addColorStop(1, 'rgba(255,230,200,0)');
  ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, y - 125, 210, 0, TAU); ctx.fill();
  if (kitImgReady()) {
    // the render, breathing very slightly as she floats
    const I = KIT_IMG, h = I.H * (1 + 0.004 * Math.sin(t * 1.6)), w = h * I.img.width / I.img.height, top = (0 - I.FOOT) * h / I.SRC_H;
    ctx.drawImage(I.img, -w / 2, y + top, w, h);
    for (const f of kitWisps(t)) if (f.z < 0) drawFoxfire(ctx, f.x, f.y, t + f.ph, 0.55);
    return;
  }
  ctx.save(); ctx.translate(0, y);
  kitHalo(ctx, t, 1);
  drawKitTails(ctx, t, 1);
  drawKitSash(ctx, t);
  const blink = S.attend < 0.5 || (Math.sin(t * 0.9) > 0.985);
  const B = kitBodyCanvas(!blink);
  ctx.drawImage(B.cv, -B.w / 2, -B.oy, B.w, B.h);
  // the foxfire in her raised hand: the light she lends you
  drawFoxfire(ctx, KIT.HAND[0] + 2.5, KIT.HAND[1] - 6, t, 1.25);
  ctx.restore();
  // little flames of foxfire drift around her
  for (const f of kitWisps(t)) if (f.z < 0) drawFoxfire(ctx, f.x, f.y, t + f.ph, 0.55);
}
// the gold halo behind her head: a ring and a crescent moon
function kitHalo(c, t, a) {
  c.globalAlpha = a * (0.75 + 0.1 * Math.sin(t * 1.3));
  c.strokeStyle = '#f2c45a'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -146, 28, 0, TAU); c.stroke();
  c.lineWidth = 0.7; c.globalAlpha *= 0.6; c.beginPath(); c.arc(0, -146, 32.5, 0, TAU); c.stroke();
  for (let k = 0; k < 12; k++) { const q = k * TAU / 12 + t * 0.05; c.fillStyle = '#ffe6a0'; circ(c, Math.cos(q) * 30.2, -146 + Math.sin(q) * 30.2, k % 3 ? 0.7 : 1.3); c.fill(); }
  c.globalAlpha = 1;
}
// three flames of foxfire circling her slowly, passing in front and behind
function kitWisps(t) {
  const out = [], bob = Math.sin(t * 1.2) * 2.5;
  for (let k = 0; k < 3; k++) { const q = t * 0.45 + k * TAU / 3; out.push({ x: Math.cos(q) * (KIT_IMG.ok ? 104 : 62), y: (KIT_IMG.ok ? -118 : -96) + Math.sin(q) * 16 + Math.sin(t * 1.7 + k) * 8 - 6 + bob, z: Math.sin(q), ph: k * 2.1 }); }
  return out;
}
function drawSpiritFox(f) {
  if (!SPIRIT_FOX) SPIRIT_FOX = buildSpiritFox();
  const F = SPIRIT_FOX, hop = f.sit ? 0 : Math.abs(Math.sin(f.walk)) * 2.5;
  ctx.save(); ctx.translate(f.x, f.y - hop); ctx.scale(f.face, 1); ctx.globalAlpha = 0.78;
  ctx.drawImage(F.cv, -F.w / 2, -F.h + 8, F.w, F.h);
  ctx.restore(); ctx.globalAlpha = 1;
}
function renderSpirit0(W, H, dpr) {   // the first Spirit Realm; the ink-style one is renderSpirit in 05h_inkspirit.js
  const S = G.spirit; if (!S) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(spiritSky(W, H), 0, 0);
  wt();
  const B = spiritGround(); ctx.drawImage(B.cv, -B.R, -B.R, B.R * 2, B.R * 2);
  // water glints
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + G.t * 0.05, r = SPIRIT.POND0 + 12 + ((i * 17) % 40); ctx.globalAlpha = 0.35 + 0.35 * Math.sin(G.t * 2 + i); ctx.fillStyle = '#ffffff'; ell(ctx, Math.cos(a) * r, Math.sin(a) * r, 6, 1.2, a + Math.PI / 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // the bodies of the world, back to front
  const L = [];
  for (const T of SPIRIT_TREES) L.push({ y: T[1], f: () => drawSpiritTree(ctx, T[0], T[1], T[2], mkRng(Math.round(T[0] * 7 + T[1]))) });
  for (const [x, y] of SPIRIT_TORO) L.push({ y, f: () => drawToro(ctx, x, y) });
  for (const [x, y, s] of SPIRIT_TORII) L.push({ y, f: () => drawTorii(ctx, x, y, s) });
  for (const f of S.foxes) if (inView(f.x, f.y, 40)) L.push({ y: f.y, f: () => drawSpiritFox(f) });
  L.push({ y: 0, f: () => { drawKitsune(G.t); for (const f of kitWisps(G.t)) if (f.z >= 0) drawFoxfire(ctx, f.x, f.y, G.t + f.ph, 0.55); } });
  L.push({ y: G.player.y, f: () => { drawPlayer(); wt(); } });
  L.sort((a, b) => a.y - b.y);
  for (const o of L) o.f();
  wt();
  // petals and butterflies
  for (const q of S.petals) { if (!inView(q.x, q.y, 10)) continue; ctx.globalAlpha = Math.min(1, q.life); ctx.fillStyle = '#ffd6ea'; ell(ctx, q.x, q.y, 3, 1.6 * Math.abs(Math.cos(q.a)) + 0.4, q.a); ctx.fill(); }
  ctx.globalAlpha = 1;
  drawParts(false);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.28; ctx.drawImage(View.vign, 0, 0, W, H); ctx.globalAlpha = 1; wt();
  // light: lanterns, wisps, her aura and her star pearl, the gate home, butterflies
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y] of SPIRIT_TORO) glowAt('#ffd88a', x, y - 33, 60, 0.75 + 0.1 * Math.sin(G.t * 3 + x));
  for (const T of SPIRIT_TREES) glowAt('#ffd0ea', T[0], T[1] - 64 * T[2], 90 * T[2], 0.28);
  const kb = -6 + Math.sin(G.t * 1.2) * 2.5;
  glowAt('#ffe9c4', 0, -100, 300, 0.09 + 0.03 * Math.sin(G.t));
  if (KIT_IMG.ok) {
    const fp = kitPt(KIT_IMG.FIRE);
    glowAt('#9fd8ff', fp[0], fp[1] + kb, 26, 0.55 + 0.12 * Math.sin(G.t * 5));
    for (const q of KIT_IMG.TIPS) { const p = kitPt(q); glowAt('#ffcf80', p[0], p[1] + kb, 24, 0.35 + 0.15 * Math.sin(G.t * 2 + q[0])); }
  } else {
    glowAt('#bfe8ff', KIT.HAND[0] + 4, KIT.HAND[1] - 8 + kb, 20, 0.55);
    glowAt('#ffffff', KIT.HAND[0] + 2, KIT.HAND[1] - 7 + kb, 7, 0.7);
    for (const q of KIT_TIPS) glowAt('#ffc277', q[0], q[1] + kb, 20, 0.45 + 0.15 * Math.sin(G.t * 2 + q[0]));
  }
  for (const f of kitWisps(G.t)) glowAt('#9fdcff', f.x, f.y - 2, 26, 0.6);
  const gt = SPIRIT_TORII[2]; glowAt('#ffb08a', gt[0], gt[1] - 60, 120, 0.3 + 0.1 * Math.sin(G.t * 2));
  for (const w of S.wisps) { if (!inView(w.x, w.y - w.h, 30)) continue; const yy = w.y - w.h; glowAt(w.col, w.x, yy, 26 * w.s, 0.55 + 0.25 * Math.sin(w.ph * 2)); glowAt('#ffffff', w.x, yy, 8 * w.s, 0.8); }
  for (const b of S.flies) { if (!inView(b.x, b.y, 20)) continue; glowAt('#ffe9a8', b.x, b.y - 20, 16, 0.6); }
  drawParts(true);
  ctx.globalCompositeOperation = 'source-over';
  for (const b of S.flies) { if (!inView(b.x, b.y, 20)) continue; const fl = Math.abs(Math.sin(b.ph * 4)); ctx.fillStyle = 'rgba(255,240,190,.95)'; ell(ctx, b.x - 2, b.y - 20, 2.6, 1.2 + fl * 1.6, -0.6); ctx.fill(); ell(ctx, b.x + 2, b.y - 20, 2.6, 1.2 + fl * 1.6, 0.6); ctx.fill(); }
  // soft beams of light falling across the realm
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const x = W * (0.15 + i * 0.24) + Math.sin(G.t * 0.15 + i) * W * 0.03, bw = W * (0.07 + 0.03 * (i % 2));
    const lg = ctx.createLinearGradient(x - bw, 0, x + bw, 0); lg.addColorStop(0, 'rgba(255,240,210,0)'); lg.addColorStop(0.5, `rgba(255,240,210,${(0.05 + 0.02 * Math.sin(G.t * 0.4 + i)).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.save(); ctx.translate(x, 0); ctx.transform(1, 0, -0.35, 1, 0, 0); ctx.fillStyle = lg; ctx.fillRect(-bw - x, 0, bw * 2 + x * 0 + bw * 0, H); ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over';
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,248,232,${(G.flash * 0.8).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  wt();
  drawTexts();
}
