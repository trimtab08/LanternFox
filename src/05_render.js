// ---------- rendering ----------
const cv = document.getElementById('c');
const ctx = cv.getContext('2d', { alpha: false });
const View = { dpr: 1, cssW: 800, cssH: 600, scale: 1, hs: 1, dprCap: 2, sat: 0, sar: 0, sab: 0, sal: 0, vign: null, red: null, pat: null };
const FONT = 'Fredoka, ui-rounded, "Segoe UI", system-ui, sans-serif';
const appEl = document.getElementById('app');
function resize() {
  const sw = Math.max(1, window.innerWidth), sh = Math.max(1, window.innerHeight);
  let coarse = false;
  try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) { coarse = false; }
  View.rot = coarse && sh > sw * 1.05;
  const w = View.rot ? sh : sw, h = View.rot ? sw : sh;
  appEl.classList.toggle('rot', View.rot);
  appEl.style.width = w + 'px'; appEl.style.height = h + 'px';
  View.dpr = Math.min(window.devicePixelRatio || 1, View.dprCap);
  cv.width = Math.round(w * View.dpr); cv.height = Math.round(h * View.dpr);
  View.cssW = w; View.cssH = h;
  View.scale = clamp(Math.hypot(w, h) / 1100, 0.72, 2.2);
  View.hs = clamp(Math.min(w, h) / 430, 0.82, 1.3);
  G.vw = w / View.scale; G.vh = h / View.scale; View.vw0 = G.vw; View.vh0 = G.vh;
  if (G.nzoom && G.nzoom !== 1) { G.vw /= G.nzoom; G.vh /= G.nzoom; }
  const sa = document.getElementById('sa');
  if (sa) {
    const cs = getComputedStyle(sa);
    const pt = parseFloat(cs.paddingTop) || 0, pr = parseFloat(cs.paddingRight) || 0, pb = parseFloat(cs.paddingBottom) || 0, pl = parseFloat(cs.paddingLeft) || 0;
    if (View.rot) { View.sat = pr; View.sar = pb; View.sab = pl; View.sal = pt; } else { View.sat = pt; View.sar = pr; View.sab = pb; View.sal = pl; }
    appEl.style.setProperty('--sat', View.sat + 'px'); appEl.style.setProperty('--sar', View.sar + 'px');
    appEl.style.setProperty('--sab', View.sab + 'px'); appEl.style.setProperty('--sal', View.sal + 'px');
  }
  View.vign = vignette('rgba(3,10,12,0)', 'rgba(3,10,12,0.5)', 'rgba(2,6,8,0.94)', 0.2);
  View.red = vignette('rgba(160,0,20,0)', 'rgba(160,0,20,0.1)', 'rgba(170,10,30,0.7)', 0.32);
  View.pat = null;
  if (typeof setSpriteRes === 'function' && SPR.enemies.blob) setSpriteRes(View.dpr * View.scale);
}
function vignette(c0, c1, c2, inner) {
  const w = Math.max(8, Math.ceil(View.cssW / 4)), h = Math.max(8, Math.ceil(View.cssH / 4));
  const c = mkCanvas(w, h), x = c.getContext('2d');
  const g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner, w / 2, h / 2, Math.hypot(w, h) / 2);
  g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  return c;
}
const DRAWLIST = [];
const GLOWDECOR = [];
let RK = 1, ROX = 0, ROY = 0;
function wt() { ctx.setTransform(RK, 0, 0, RK, ROX, ROY); }
function render() {
  const W = cv.width, H = cv.height, dpr = View.dpr, k = dpr * View.scale * (G.state === 'hub' || G.state === 'spirit' ? G.zoom || 1 : G.nzoom || 1), cam = G.cam;
  let sx = cam.x, sy = cam.y;
  if (cam.shake > 0.2) { sx += (Math.random() - 0.5) * cam.shake; sy += (Math.random() - 0.5) * cam.shake; }
  RK = k; ROX = W / 2 - sx * k; ROY = H / 2 - sy * k;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (G.state === 'spirit') { renderSpirit(W, H, dpr); return; }
  wt();
  const PF = G.profOn ? (G.prof || (G.prof = {})) : null;
  let pt = PF ? performance.now() : 0;
  const mark = PF ? (k) => { const n = performance.now(); PF[k] = (PF[k] || 0) + n - pt; pt = n; } : () => {};
  const DB = G.dbg || {};
  if (!DB.ground) drawGround(sx, sy); mark('ground');
  GLOWDECOR.length = 0;
  if (!DB.decor && !(G.nzoom < 0.4)) drawLandDecor(sx, sy); mark('decor');
  if (G.heart) drawHeartPatch();
  if (!DB.groves) drawGroves(); mark('groves');
  if (G.state === 'hub') drawHomeGround();
  drawZones();
  if (G.embers.length) drawEmbers();
  drawAuras();
  drawTele();
  drawPicks();
  if (G.hub && G.hub.gifts) drawHubGifts();
  FRAME++;
  if (!DB.bodies) drawBodies(); mark('bodies');
  if ((G.state === 'play' || G.state === 'pause') && !DB.haze) drawGloomHaze(); mark('haze');
  if ((G.state === 'play' || G.state === 'pause') && !(G.dbg && G.dbg.cover)) drawCoveredGloom();
  if (G.state === 'play' || G.state === 'pause') { drawRareSeed(); drawNightBugs(); drawStoneBeacons(); drawOwls(); }
  if (G.state === 'hub' && G.hub) { drawBugs(); drawFeastPlates(); }
  wt();
  drawProjs();
  drawFx();
  if (G.bosses.length) drawBossTells();
  drawParts(false);
  if (G.state === 'hub' && !(G.hub && G.hub.veilF === FRAME)) drawGloomMask();   // normally drawn by drawBodies, under the things standing in the light
  else if (G.area) { drawDeepGloom(); drawAreaEdge(); }
  if (G.eclipseT > G.t && G.state !== 'hub') drawEclipse();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const night = G.state === 'menu' ? 0.9 : G.state === 'hub' ? 0.55 : G.state === 'visit' ? 0.62 : 0.8 + 0.14 * clamp(G.t / DAWN, 0, 1);
  ctx.globalAlpha = night * (1 - 0.72 * G.dawn);
  ctx.drawImage(View.vign, 0, 0, W, H);
  ctx.globalAlpha = 1;
  mark('fx');
  drawFog();
  if (!DB.weather) drawWeather(); mark('weather');
  if (G.dawn > 0) { ctx.fillStyle = `rgba(255,186,120,${(0.1 * G.dawn).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  wt();
  ctx.globalCompositeOperation = 'lighter';
  if (!DB.glows) drawGlows(); mark('glows');
  if ((G.state === 'play' || G.state === 'pause') && !DB.beacons) drawBeacons();
  drawTrail();
  drawParts(true);
  ctx.globalCompositeOperation = 'source-over';
  drawTexts();
  drawHomeOver(); drawRitual(); drawTutOver();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,244,214,${(G.flash * 0.6).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  if (G.state !== 'menu' && G.state !== 'hub' && G.state !== 'visit' && G.player) {
    const hpf = G.player.hp / G.stats.maxHp;
    if (hpf < 0.35 && G.state === 'play') { ctx.globalAlpha = (0.35 - hpf) / 0.35 * (0.6 + 0.4 * Math.sin(performance.now() / 160)); ctx.drawImage(View.red, 0, 0, W, H); ctx.globalAlpha = 1; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawHUD();
  }
}
function drawGround(sx, sy) {
  const x0 = sx - G.vw / 2 - 2, y0 = sy - G.vh / 2 - 2, w = G.vw + 4, h = G.vh + 4, key = landKey(), gr = buildLandGround(key);
  if (View.patKey !== key) { View.pat = null; View.patKey = key; }
  if (!View.pat && typeof DOMMatrix !== 'undefined') {
    try {
      const p = ctx.createPattern(gr.cv, 'repeat');
      if (p && p.setTransform) { p.setTransform(new DOMMatrix([1 / gr.res, 0, 0, 1 / gr.res, 0, 0])); View.pat = p; } else View.pat = 'tiles';
    } catch (e) { View.pat = 'tiles'; }
  }
  if (View.pat && View.pat !== 'tiles') { ctx.fillStyle = View.pat; ctx.fillRect(x0, y0, w, h); return; }
  const tx0 = Math.floor(x0 / TILE), ty0 = Math.floor(y0 / TILE), tx1 = Math.floor((x0 + w) / TILE), ty1 = Math.floor((y0 + h) / TILE);
  for (let tx = tx0; tx <= tx1; tx++) for (let ty = ty0; ty <= ty1; ty++) ctx.drawImage(gr.cv, tx * TILE, ty * TILE, TILE + 1, TILE + 1);
}
const DCH = 260;
function drawDecor(sx, sy) {
  GLOWDECOR.length = 0;
  const x0 = Math.floor((sx - G.vw / 2 - 60) / DCH), x1 = Math.floor((sx + G.vw / 2 + 60) / DCH);
  const y0 = Math.floor((sy - G.vh / 2 - 60) / DCH), y1 = Math.floor((sy + G.vh / 2 + 80) / DCH);
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
    const h = hash2(cx, cy, 3), n = h < 0.4 ? 0 : h < 0.85 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const px = (cx + hash2(cx, cy, 10 + i)) * DCH, py = (cy + hash2(cx, cy, 20 + i)) * DCH;
      const d = SPR.decor[Math.floor(hash2(cx, cy, 30 + i) * SPR.decor.length)];
      const s = d.S * (0.8 + hash2(cx, cy, 40 + i) * 0.5);
      ctx.drawImage(d.cv, px - s / 2, py - s * 0.62, s, s);
      if (d.glow) GLOWDECOR.push(px, py - s * 0.12, s);
    }
  }
}
const FLORA = {
  bloom: (c, x, y, R) => { const cols = ['#ffd0e6', '#ff9cc8', '#ffffff', '#ffe28a']; const sz = 1.6 + R() * 1.4; c.strokeStyle = '#2f7a48'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + sz * 2.2); c.lineTo(x, y); c.stroke(); c.fillStyle = 'rgba(42,22,48,.62)'; circ(c, x, y, sz * 1.72); c.fill(); flower(c, x, y, sz, cols[Math.floor(R() * 4)], '#ffcf5a'); },   // a dark disc behind gives each bloom an ink edge
  glow: (c, x, y, R) => { c.fillStyle = '#2d6f6a'; ell(c, x, y + 1, 3.2, 1.4, R()); c.fill(); c.fillStyle = 'rgba(127,232,255,.5)'; circ(c, x, y - 2, 2.6); c.fill(); c.fillStyle = '#dffcff'; circ(c, x, y - 2, 1.2); c.fill(); },
  thorn: (c, x, y, R) => { c.strokeStyle = '#3a2a24'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 4, y + 2); c.quadraticCurveTo(x, y - 4, x + 4, y + 1); c.stroke(); c.fillStyle = '#ff5a6a'; circ(c, x + R() * 3 - 1, y - 1, 1.3); c.fill(); },
  spore: (c, x, y, R) => { c.fillStyle = '#efe2c8'; c.fillRect(x - 0.6, y - 2.5, 1.2, 3); c.fillStyle = R() < 0.5 ? '#ffd84a' : '#f0a63a'; c.beginPath(); c.moveTo(x - 2.6, y - 2); c.quadraticCurveTo(x, y - 5.5, x + 2.6, y - 2); c.closePath(); c.fill(); },
  root: (c, x, y, R) => { c.fillStyle = R() < 0.5 ? '#4f9a4a' : '#6fb85a'; for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + R(); ell(c, x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 1.8, 1.2, a); c.fill(); } },
  grass: (c, x, y, R) => { const col = R() < 0.5 ? '#4a9a60' : '#62b472', hs = [R() * 2, R() * 2, R() * 2]; c.lineCap = 'round'; for (const [w, cl] of [[2.3, 'rgba(42,22,48,.4)'], [1.1, col]]) { c.strokeStyle = cl; c.lineWidth = w; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k, y); c.quadraticCurveTo(x + k * 1.6, y - 3, x + k * 2.6, y - 5 - hs[k + 1]); c.stroke(); } } },
};
function renderGrove(g) {
  if (!g.base || g.baseKey !== g.stage + ':' + g.polys.length + ':' + g.spread + ':' + (g.ancient ? 1 : 0) + ':' + g.mergeN + ':' + Math.floor((g.lv || 1) / 4)) renderGroveBase(g);
  const b = g.base, cv = mkCanvas(b.width, b.height), c = cv.getContext('2d');
  c.drawImage(b, 0, 0);
  c.setTransform(g.res, 0, 0, g.res, -g.ox * g.res, -g.oy * g.res);
  g.bakeN = (g.bakeN || 0) + 1; g.lastBake = G.t; g.wantBake = false;
  for (const sl of g.slots) {
    if (sl.tier !== 1 || G.t - sl.born < 0.55) continue;
    const sp = plantSpr(sl.e, 1, floraPre(g));
    c.drawImage(sp.cv, sl.x - sp.ax, sl.y - sp.ay, sp.w, sp.h);
    sl.bk = g.bakeN;
  }
  g.cv = cv;
}
function renderGroveBase(g) {
  const aw = auraW(g), pad = 14 + aw, w = g.maxX - g.minX + pad * 2, h = g.maxY - g.minY + pad * 2;
  const res = Math.min(1.2, 1000 / Math.max(w, h));
  const cv = mkCanvas(w * res, h * res), c = cv.getContext('2d');
  const tf = (x) => { x.setTransform(res, 0, 0, res, (-g.minX + pad) * res, (-g.minY + pad) * res); };
  tf(c);
  const st = g.stage, s = shares(g), path = (x, p) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y))); x.closePath(); };
  c.lineJoin = 'round';
  // the living edge: green creeping out over the barren ground, fading softly with no drawn border
  const scaled = (x, p, f) => { x.beginPath(); p.forEach((q, i) => { const px = g.cx + (q.x - g.cx) * f, py = g.cy + (q.y - g.cy) * f; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); };
  const EB = 7, GR = realmOf(g), GP = GR && LANDS[GR].green;
  for (let k = EB; k >= 1; k--) {
    const f = 1 + (aw * k / EB) / Math.max(30, g.R);
    c.fillStyle = g.ancient && k <= 2 ? `rgba(120,128,66,${(0.07 * (st ? 1 : 0.6)).toFixed(3)})` : `rgba(${GP ? GP.edge.join(',') : '52,116,70'},${(0.075 * (st ? 1 : 0.6)).toFixed(3)})`;
    for (const p of g.polys) { scaled(c, p, f); c.fill(); }
  }
  {
    const RA = mkRng(g.id * 131 + (g.lv || 1));
    for (let i = 0; i < 20 + aw * 1.2; i++) {
      const a = RA() * TAU, r = g.R * (0.9 + RA() * 0.25) + RA() * aw * 0.9, x = g.cx + Math.cos(a) * r, y = g.cy + Math.sin(a) * r;
      if (inGrove(g, x, y)) continue;
      FLORA[GP ? (RA() < 0.55 ? 'spore' : 'glow') : RA() < 0.7 ? 'grass' : 'bloom'](c, x, y, RA);
    }
  }
  const m = mkCanvas(cv.width, cv.height), mc = m.getContext('2d');
  tf(mc);
  // a feathered mask, so the meadow's own edge melts into its living edge
  const FB = 5, fw = Math.min(12, g.R * 0.2);
  for (let k = 0; k < FB; k++) { const f = 1 - (k * fw / FB) / Math.max(30, g.R); mc.fillStyle = k === FB - 1 ? '#fff' : 'rgba(255,255,255,.26)'; for (const p of g.polys) { scaled(mc, p, f); mc.fill(); } }
  mc.globalCompositeOperation = 'source-in';
  const gr = mc.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, g.R * 1.35 + 20);
  if (!st) { gr.addColorStop(0, GP ? GP.meadow[0] : g.perfect ? 'rgba(150,220,120,0.85)' : 'rgba(96,180,110,0.8)'); gr.addColorStop(1, GP ? GP.meadow[1] : 'rgba(60,140,84,0.7)'); }
  else { const s3 = Math.min(3, st), c0 = (GP ? GP.c0 : ['', '#3c8655', '#36804f', '#317a49'])[s3], c1 = (GP ? GP.c1 : ['', '#2c6644', '#2a6343', '#285f40'])[s3]; gr.addColorStop(0, c0); gr.addColorStop(1, c1); }
  mc.fillStyle = gr; mc.fillRect(g.minX - pad, g.minY - pad, w, h);
  // painted grass over the healed ground (home and the four barren lands; realm groves keep their own glowing moss)
  const PG = !GP && SPR.grounds && SPR.grounds.grass;
  if (PG) {
    if (!PG.pat) { PG.pat = mc.createPattern(PG.cv, 'repeat'); if (PG.pat && PG.pat.setTransform && typeof DOMMatrix !== 'undefined') PG.pat.setTransform(new DOMMatrix([1 / PG.res, 0, 0, 1 / PG.res, 0, 0])); }
    const op = mc.globalCompositeOperation;
    mc.globalCompositeOperation = 'source-atop'; mc.globalAlpha = st ? 0.62 : 0.5; mc.fillStyle = PG.pat; mc.fillRect(g.minX - pad, g.minY - pad, w, h);
    mc.globalAlpha = 1; mc.globalCompositeOperation = op;
  }
  if (st) {
    const top = pickTop(g), tg = mc.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, g.R * 1.2 + 10);
    tg.addColorStop(0, hexA(ESSENCE[top].col, 0.16)); tg.addColorStop(1, hexA(ESSENCE[top].col, 0.04));
    mc.fillStyle = tg; mc.fillRect(g.minX - pad, g.minY - pad, w, h);
    const R0 = mkRng(g.id * 31 + st);
    mc.fillStyle = GP ? GP.blob : st >= 3 ? 'rgba(170,240,160,.10)' : 'rgba(150,220,150,.07)';
    for (let i = 0; i < 6 + st * 4; i++) { const x = g.minX + R0() * (g.maxX - g.minX), y = g.minY + R0() * (g.maxY - g.minY); ell(mc, x, y, 10 + R0() * 26, 6 + R0() * 14, R0() * 3); mc.fill(); }
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(m, 0, 0);
  tf(c);
  const R = mkRng(g.id * 7919 + st * 13), n = clamp(Math.round(g.A / [330, 200, 150, 120][Math.min(3, st)]), 6, 420);
  const pickF = () => { if (st && R() < 0.35) return 'grass'; let u = R(); for (const e of ESS) { u -= s[e]; if (u <= 0) return e; } return 'bloom'; };
  for (let i = 0; i < n * 2; i++) {
    const x = g.minX + R() * (g.maxX - g.minX), y = g.minY + R() * (g.maxY - g.minY);
    if (!inGrove(g, x, y)) continue;
    FLORA[st ? pickF() : 'bloom'](c, x, y, R);
  }
  g.base = cv; g.baseKey = g.stage + ':' + g.polys.length + ':' + g.spread + ':' + (g.ancient ? 1 : 0) + ':' + g.mergeN + ':' + Math.floor((g.lv || 1) / 4);
  g.res = res; g.ox = g.minX - pad; g.oy = g.minY - pad; g.w = w; g.h = h;
}
function groveVisible(g, pad) { pad += auraW(g); return !(g.maxX < G.cam.x - G.vw / 2 - pad || g.minX > G.cam.x + G.vw / 2 + pad || g.maxY < G.cam.y - G.vh / 2 - pad || g.minY > G.cam.y + G.vh / 2 + pad); }
function drawGroves() {
  const L = G.groves;
  let baked = 0;
  for (let i = 0; i < L.length; i++) {
    const g = L[i];
    if (!groveVisible(g, 20)) continue;
    if (g.wantBake && G.t - (g.lastBake || 0) > 1.2 && baked < 2) g.cv = null;
    if (!g.cv) { if (baked++ > 1 && g.ox !== undefined) continue; renderGrove(g); }
    const age = G.t - g.born;
    ctx.globalAlpha = clamp(age / 0.4, 0, 1);
    ctx.drawImage(g.cv, g.ox, g.oy, g.w, g.h);
    if (g.surge > 0.04) {
      // a surging grove glows from within instead of drawing a border
      ctx.globalAlpha = Math.min(0.85, g.surge) * (0.65 + 0.35 * Math.sin(G.t * 7 + g.id)) * 0.22;
      ctx.fillStyle = '#d8ffb0';
      for (const p of g.polys) { ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.fill(); }
    }
  }
  ctx.globalAlpha = 1;
}
function heartKey() { const l = sanct().level; return l >= 5 ? 'heart2' : l >= 2 ? 'heart1' : 'heart0'; }
function drawProp(q) {
  const p = G.player, sp = SPR.hub[q.hb === 'heart' ? heartKey() : q.hb];
  if (!sp) return;
  const sc = q.hb === 'heart' ? 0.85 + 0.035 * sanct().level + (G.hub.lvlT > 0 ? Math.sin(G.hub.lvlT * 9) * 0.02 * G.hub.lvlT : 0) : 1;
  let a = 1;
  if (q.hb === 'heart') { const hid = p.y < q.y - 4 && p.y > q.y - sp.h * sc * 0.55 && Math.abs(p.x - q.x) < sp.w * sc * 0.36; q.fadeK = (q.fadeK || 0) + ((hid ? 1 : 0) - (q.fadeK || 0)) * 0.12; a = 1 - 0.4 * q.fadeK; }   // thins gently, and only while the fox is right behind it
  else if (p.y < q.y - 4 && p.y > q.y - sp.h * sc * 0.9 && Math.abs(p.x - q.x) < sp.w * sc * 0.4) a = 0.45;
  ctx.globalAlpha = a;
  ctx.setTransform(RK * sc, 0, 0, RK * sc, ROX + q.x * RK, ROY + q.y * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  if (q.hb === 'heart') drawHeartLive(ctx, +heartKey().slice(5), G.dbg && G.dbg.still ? 0 : FRAME / 60);
  if (q.hb === 'well') drawWellFx(ctx, G.dbg && G.dbg.still ? 0 : FRAME / 60, a);
  ctx.globalAlpha = 1;
  if (q.hb === 'picnic') { wt(); drawCampFlames(q.x, q.y + 2); }
  if (q.lm && G.hub.near === q.lm) { wt(); ctx.font = `600 12px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(q.lm.name, q.x + 1, q.y - sp.h + 7); ctx.fillStyle = '#ffe9b8'; ctx.fillText(q.lm.name, q.x, q.y - sp.h + 6); }
}
function drawHubGifts() {
  const pi = SPR.icons.petal;
  for (const q of G.hub.gifts) {
    if (!inView(q.x, q.y, 20)) continue;
    const b = Math.sin(G.t * 3 + q.ph) * 3, s = q.cache ? 24 : 16;
    ctx.drawImage(pi, q.x - s / 2, q.y - s / 2 - 6 + b, s, s);
  }
}
function drawGloomEdge() {
  const R = G.hub.R, x0 = G.cam.x - G.vw / 2 - 20, y0 = G.cam.y - G.vh / 2 - 20, w = G.vw + 40, h = G.vh + 40;
  if (Math.hypot(Math.abs(G.cam.x) + G.vw / 2, Math.abs(G.cam.y) + G.vh / 2) < R - 60) return;
  const gr = ctx.createRadialGradient(0, 0, R - 70, 0, 0, R + 140);
  gr.addColorStop(0, 'rgba(6,10,14,0)'); gr.addColorStop(0.45, 'rgba(8,10,18,0.7)'); gr.addColorStop(1, 'rgba(4,5,10,0.97)');
  ctx.fillStyle = gr; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = 'rgba(3,4,8,0.9)';
  const n = 64;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash2(i, 3, 7) * 0.08, d = R + 30 + hash2(i, 5, 9) * 90, x = Math.cos(a) * d, y = Math.sin(a) * d;
    if (!inView(x, y, 80)) continue;
    const r = 26 + hash2(i, 8, 2) * 30;
    circ(ctx, x, y - r * 0.6, r); ctx.fill(); circ(ctx, x - r * 0.6, y - r * 0.2, r * 0.7); ctx.fill(); circ(ctx, x + r * 0.6, y - r * 0.25, r * 0.7); ctx.fill();
  }
}
const easeBack = (k) => { const c1 = 1.9; return 1 + (c1 + 1) * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function drawPlant(s) {
  const p = G.player;
  if (s.world) {
    const wsp = SPR.bld.worldtree, k = clamp((G.t - s.born) / 0.9, 0, 1);
    let a = 1;
    if (p && p.y < s.y - 10 && p.y > s.y - wsp.h * 0.92 && Math.abs(p.x - s.x) < wsp.w * 0.42) a = 0.45;
    drawPlantSprite(wsp, { x: s.x, y: s.y, ph: s.ph, tier: 1 }, Math.max(0.01, easeBack(k)), a);
    return;
  }
  const sp = plantSpr(s.e, s.tier, s.fl);
  if (!sp) return;
  const k = (G.t - s.born) / 0.5;
  if (k < 0) { if (s.prev) drawPlantSprite(plantSpr(s.e, s.prev, s.fl), s, 1, 1); return; }
  if (k < 1 && s.prev) drawPlantSprite(plantSpr(s.e, s.prev, s.fl), s, 1 - k * 0.5, 1 - k);
  let a = 1;
  if (p && p.y < s.y - 4 && p.y > s.y - sp.h * 0.92 && Math.abs(p.x - s.x) < sp.w * 0.42) a = s.tier >= 2 ? 0.42 : 0.7;
  // in the night, a tall plant with gloom behind its canopy turns see-through, easing in and out
  if (s.tier >= 2 && G.state !== 'hub' && G.state !== 'visit' && G.state !== 'menu') {
    if (canopyHides(s, sp)) a = Math.min(a, 0.34);
    // a soft clearing around the fox: tall plants close by thin out, so the fight around you stays readable
    if (p) { const d = Math.hypot(s.x - p.x, s.y - sp.h * 0.45 - p.y); if (d < 250) a = Math.min(a, 0.5 + 0.5 * clamp((d - 110) / 140, 0, 1)); }
  }
  s.fa = s.fa === undefined ? a : s.fa + (a - s.fa) * 0.22;
  a = s.fa;
  drawPlantSprite(sp, s, k >= 1 ? 1 : Math.max(0.01, easeBack(k)), a);
  if (s.house && G.t > s.house && s.tier >= 3) {
    const hk = clamp((G.t - s.house) / 0.5, 0, 1), hs = SPR.bld.house;
    ctx.globalAlpha = a;
    ctx.setTransform(RK * easeBack(hk), 0, 0, RK * easeBack(hk), ROX + (s.x + 4) * RK, ROY + (s.y - 50) * RK);
    ctx.drawImage(hs.cv, -hs.ax, -hs.ay, hs.w, hs.h);
    ctx.globalAlpha = 1; wt();
  }
}
// is any gloom standing behind this plant's canopy? (above its base, within its crown)
function canopyHides(s, sp) {
  const top = s.y - sp.h * 0.9, hw = sp.w * 0.42, cy = (s.y - 6 + top) / 2, ry = (s.y - 6 - top) / 2;
  let hit = false;
  eachNear(s.x, cy, Math.max(hw, ry), (e) => {
    if (e.y < s.y - 4 && e.y + e.r * 0.5 > top && Math.abs(e.x - s.x) < hw + e.r * 0.6) { hit = true; e.covF = FRAME; return true; }
  });
  return hit;
}
function drawPlantSprite(sp, s, sc, a) {
  if (!sp) return;
  const sway = (Math.sin(G.t * 1.2 + s.ph) * 0.016 - (0.5 + 0.5 * Math.sin(G.t * 0.55 + s.x * 0.011)) * 0.014) * s.tier;   // each plant rocks, and slow gusts lean the whole forest the way the Heart Tree blows
  ctx.globalAlpha = a;
  ctx.setTransform(RK * sc, 0, RK * sway * sc, RK * sc, ROX + s.x * RK, ROY + s.y * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  ctx.globalAlpha = 1;
}
function drawAnimal(a) {
  const sp = (a.fr && SPR.wild['u_' + a.fr]) || SPR.wild[a.sp];
  if (!sp) return;
  const k = clamp((G.t - a.born) / 0.4, 0, 1), sc = (k >= 1 ? 1 : Math.max(0.01, easeBack(k))) * (a.fr ? 1.3 : 1);
  const pet = a.petT && G.t - a.petT < 0.45 ? Math.sin(((G.t - a.petT) / 0.45) * Math.PI) * 6 : 0;
  const hop = (a.moving && a.sp !== 'snail' ? Math.abs(Math.sin(a.hop * (a.sp === 'fawn' || a.sp === 'stag' ? 9 : 13))) * (a.fear > 0 ? 4 : a.gather > G.t ? 5 : 2.5) : 0) + pet;
  const fade = a.gone > 0 ? clamp(1 - a.gone / 4, 0, 1) : 1;
  ctx.globalAlpha = fade;
  ctx.setTransform(RK * a.face * sc, 0, 0, RK * sc, ROX + a.x * RK, ROY + (a.y - hop) * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  ctx.globalAlpha = 1;
  const think = a.wait ? clamp(Math.sin(G.t * 0.9 + a.ph * 3) * 2.2 - 0.6, 0, 1) : 0;
  if (think > 0) {
    // a little thought bubble with a sprout, in turn: this one is waiting for a home
    wt();
    const bx = a.x, by = a.y - sp.h * 0.72 - 9 - hop + Math.sin(G.t * 2.4 + a.ph) * 1.5;
    ctx.globalAlpha = 0.9 * think; ctx.fillStyle = '#fff6e8';
    ctx.beginPath(); ctx.arc(bx, by, 7.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(bx - 4, by + 9, 1.8, 0, TAU); ctx.fill();
    ctx.globalAlpha = think; ctx.strokeStyle = '#4f9a4a'; ctx.fillStyle = '#6cc35e'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by + 4); ctx.lineTo(bx, by - 1.5); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(bx - 2.6, by - 2.2, 2.7, 1.5, -0.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 2.6, by - 3, 2.7, 1.5, 0.5, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (a.fear > 0 && G.state === 'play') { wt(); ctx.fillStyle = '#ff6f8a'; ctx.font = `700 11px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('!', a.x, a.y - sp.h + 2 - hop); }
}
function drawTrail() {
  const tr = G.trail, p = G.player;
  if (!p || tr.length < 1 || G.state === 'dying' || G.state === 'over') return;
  const life = trailLife(), ch = G.charge, full = ch >= 1;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const col = full ? '#ffe9a0' : '#ffb84d', boost = 0.55 + 0.45 * ch;
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = pass ? 1.7 : 6.5;
    ctx.strokeStyle = pass ? '#fffaf0' : col;
    for (let i = 1; i <= tr.length; i++) {
      const a = tr[i - 1], b = i < tr.length ? tr[i] : p;
      const age = clamp(1 - (G.t - a.t) / life, 0, 1);
      ctx.globalAlpha = age * (pass ? 0.95 : 0.42) * boost;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (let i = 0; i < tr.length; i += 3) {
    const q = tr[i], age = clamp(1 - (G.t - q.t) / life, 0, 1);
    if (age <= 0.05) continue;
    const tw = 0.5 + 0.5 * Math.sin(G.t * 9 + i * 1.7);
    glowAt('#d9ff6b', q.x + Math.sin(G.t * 3 + i) * 3, q.y + Math.cos(G.t * 2.4 + i) * 3, 12, age * tw * 0.8);
  }
  if (G.state === 'play' || G.state === 'menu') {
    let best = null, bd = 34 * 34;
    for (let i = 0; i < tr.length - 8; i++) { const q = tr[i], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = q; } }
    if (best) { const pu = 0.6 + 0.4 * Math.sin(G.t * 16); ctx.globalAlpha = pu; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; circ(ctx, best.x, best.y, 9 + 3 * pu); ctx.stroke(); glowAt('#ffe28a', best.x, best.y, 40, pu); }
  }
  ctx.globalAlpha = 1;
  if (G.state !== 'menu') {
    ctx.strokeStyle = full ? `rgba(255,233,160,${(0.65 + 0.3 * Math.sin(G.t * 6)).toFixed(3)})` : 'rgba(255,184,77,0.6)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 11, 17, 6, 0, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.02, ch)); ctx.stroke();
  }
}
function drawZones() {
  if (G.state !== 'hub' && G.state !== 'visit') { drawGloomGround(); drawPools(); drawSentries(); }
  FX_BUDGET = 24;
  for (const f of G.fx) if (f.k === 'mark') fxMark(f);   // what explosions leave on the ground
  for (const z of G.zones) {
    const a = Math.min(1, z.life / 0.4) * 0.85;
    if (z.k !== 'flower') { drawZone2(z, a); continue; }
    fxFlowerZone(z, a);
  }
}
function drawAuras() {
  const p = G.player;
  if (!p) return;
  for (const w of G.inv.w) {
    if ((w.id !== 'aura' && w.id !== 'sunflare') || !w.rad) continue;
    fxAura(p, w);
  }
}
function drawTele() {
  for (const f of G.fx) {
    if (f.k === 'tele') {
      const prog = 1 - f.life / f.max;
      ctx.fillStyle = `rgba(255,70,70,${(0.1 + prog * 0.15).toFixed(3)})`; circ(ctx, f.x, f.y, f.r); ctx.fill();
      ctx.fillStyle = 'rgba(255,90,80,0.22)'; circ(ctx, f.x, f.y, f.r * prog); ctx.fill();
      ctx.strokeStyle = `rgba(255,120,110,${(0.5 + 0.5 * Math.sin(G.t * 20)).toFixed(3)})`; ctx.lineWidth = 2.5; circ(ctx, f.x, f.y, f.r); ctx.stroke();
    } else if (f.k === 'line' && f.beam) drawBeam(f);
    else if (f.k === 'tongue') drawTongue(f);
    else if (f.k === 'line') {
      const prog = 1 - f.life / f.max;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a);
      ctx.fillStyle = `rgba(255,60,120,${(0.12 + prog * 0.2).toFixed(3)})`; ctx.fillRect(0, -f.w, f.len, f.w * 2);
      ctx.fillStyle = 'rgba(255,80,140,0.25)'; ctx.fillRect(0, -f.w, f.len * prog, f.w * 2);
      ctx.restore();
    }
  }
}
function drawPicks0() {
  for (const k of G.picks) {
    if (!inView(k.x, k.y, 40)) continue;
    const bob = Math.sin(G.t * 4 + k.ph) * 2;
    let id = k.k === 'coin' ? 'petal' : k.k === 'berry' ? 'heal' : k.k, s = k.k === 'coin' ? 13 : k.k === 'chest' ? (k.big ? 40 : 30) : 17;
    if (k.k === 'chest') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ell(ctx, k.x, k.y + s * 0.45, s * 0.45, s * 0.14); ctx.fill();
      const wob = Math.sin(G.t * 9 + k.ph) * 0.06;
      ctx.save(); ctx.translate(k.x, k.y + bob * 0.5); ctx.rotate(wob); ctx.drawImage(SPR.icons.chest, -s / 2, -s / 2, s, s); ctx.restore();
      continue;
    }
    ctx.drawImage(SPR.icons[id], k.x - s / 2, k.y - s / 2 + bob, s, s);
  }
}
let FRAME = 0;
// gloom a tree was drawn over this frame gets a faint copy on top, so it never vanishes in the forest
function drawCoveredGloom() {
  for (const e of G.enemies) {
    if (e.dead || e.covF !== FRAME || e.under || !inView(e.x, e.y, e.r * 2)) continue;
    const frames = SPR.enemies[e.type], fr = frames[0], sz = fr.size * (e.r / e.d.r) / SPRITE_RES;
    ctx.setTransform(RK * e.face, 0, 0, RK, ROX + e.x * RK, ROY + e.y * RK);
    ctx.globalAlpha = 0.55 * (e.fade !== undefined ? 0.12 + 0.88 * e.fade : 1);
    ctx.drawImage(fr.cv, -sz / 2, -sz / 2, sz, sz);
    ctx.globalAlpha = 1;
  }
  wt();
}
function drawBodies() {
  const L = DRAWLIST;
  L.length = 0;
  for (const e of G.enemies) if (!e.dead && inView(e.x, e.y, e.r * 2 + 20)) L.push(e);
  for (const a of G.wild) if (a.state !== 'carried' && shown(a) && inView(a.x, a.y, 30)) L.push(a);
  if (G.tg && G.tg.kyu && inView(G.tg.kyu.x, G.tg.kyu.y, 80)) L.push(G.tg.kyu);   // Kyu walks the practice night with you
  if (G.state === 'hub' && G.hub) {
    for (const q of G.hub.props) if (inView(q.x, q.y, 200)) L.push(q);
    for (const g of G.groves) if (g.piece && inView(g.piece.x, g.piece.y - 60, 170)) L.push(g.pq && g.pq.g === g ? g.pq : (g.pq = { pc: 1, g, x: g.piece.x, y: g.piece.y }));
    for (const e of G.hub.elves || []) if (inView(e.x, e.y, 30)) L.push(e);
    for (const f of G.hub.fams || []) if (inView(f.x, f.y, 40)) L.push(f);
    if (G.hub.kyu && G.state === 'hub' && inView(G.hub.kyu.x, G.hub.kyu.y, 80)) L.push(G.hub.kyu);
    for (const a of G.hub.helpers || []) if (inView(a.x, a.y, 30)) L.push(a);
    if (!G.hub.inWG) { const key = JSON.stringify(sanct().areas || {}) + plotCount() + '|' + (G.hub.Rto || G.hub.R); if (G.hub.scKey !== key) { G.hub.scKey = key; G.hub.scene = sceneProps(); } for (const q of G.hub.scene) if (inView(q.x, q.y, 110)) L.push(q); }
    for (const q of G.hub.wgProps || (G.hub.wgProps = wgProps())) if (inView(q.x, q.y, 80)) L.push(q);
    if (areaOpen('field')) for (const q of G.hub.fprops || (G.hub.fprops = fieldProps())) if (inView(q.x, q.y, 80)) L.push(q);
  }
  if (G.fam && G.state !== 'hub' && inView(G.fam.x, G.fam.y, 40)) L.push(G.fam);
  const home = G.state === 'hub';
  for (const g of G.groves) {
    if (!g.stage || !groveVisible(g, 130)) continue;
    const keep = home ? homeTrees(g) : null, fl = floraPre(g);
    for (const s of g.slots) {
      if (!s.tier) continue;
      s.fl = fl;
      if (keep && s.tier >= 2 && !keep.has(s)) continue;
      if (s.tier === 1) { if (s.bk === g.bakeN && g.cv) continue; if (G.t - s.born > 0.6) g.wantBake = true; }
      if (inView(s.x, s.y, s.world ? 380 : 120)) L.push(s);
    }
    if (g.blds) for (const b of g.blds) if (G.t >= b.born && inView(b.x, b.y, b.k === 'hall' ? 160 : 70)) L.push(b);
  }
  for (const e of G.elves) if (e.state !== 'down' && inView(e.x, e.y, 30)) L.push(e);
  for (const s of G.stones) if (inView(s.x, s.y, 70)) L.push(s);
  for (const t of G.totems) if (inView(t.x, t.y - 60, 90)) L.push(t);
  for (const b of G.bosses) if (!b.dead && b.ai && b.ai.segs) for (const sg of b.ai.segs) if (inView(sg.x, sg.y, 40)) L.push(sg);   // the Bramble Wyrm's body
  if (G.player && G.state !== 'menu-hidden') L.push(G.player);
  L.sort((a, b) => a.y - b.y);
  const p = G.player;
  if (G.state === 'hub' && G.hub && G.hub.shapes && !(G.dbg && G.dbg.veil)) {
    // In the Sanctuary, whatever stands out in the gloom is drawn first and the gloom veil goes over it. Everything standing in
    // the light (or right at its edge) is drawn after the veil, so tall things like the Heart Tree's crown or a piece beside a
    // path are never cut off where they reach up past the edge of the light.
    const dark = BODY_DARK, lit = BODY_LIT; dark.length = 0; lit.length = 0;
    for (const e of L) (e !== p && homeD(e.x, e.y) > 30 ? dark : lit).push(e);
    drawBodyList(dark); wt();
    drawGloomMask(); G.hub.veilF = FRAME;
    drawBodyList(lit);
  } else drawBodyList(L);
  wt();
}
const BODY_DARK = [], BODY_LIT = [];
function drawBodyList(L) {
  const p = G.player;
  for (const e of L) {
    if (e === p) { drawPlayer(); continue; }
    if (e.tm) { drawTotem(e); continue; }
    if (e.famN) { drawFamNight(e); continue; }
    if (e.famH) { drawFamHome(e); continue; }
    if (e.kyu) { drawKyuEnt(e); wt(); continue; }
    if (e.scn) { wt(); ctx.globalAlpha = 1; drawSceneProp(e); ctx.lineCap = 'butt'; continue; }
    if (e.fst) { wt(); drawFieldProp(e); continue; }
    if (e.wgt) { wt(); drawWGTotem(e); continue; }
    if (e.hlp) { drawHelper(e); continue; }
    if (e.sg) { drawWyrmSeg(e); continue; }
    if (e.pc) { drawPiece(e); continue; }
    if (e.pl) { drawPlant(e); continue; }
    if (e.dc) { drawDecorPlant(e); continue; }
    if (e.hb) { drawProp(e); continue; }
    if (e.el) { drawElfBody(e); continue; }
    if (e.bl) { drawBld(e); continue; }
    if (e.ws) { drawStone(e); continue; }
    if (e.an) { drawAnimal(e); continue; }
    if (e.under && e.d.ai === 'worm') continue;
    const frames = SPR.enemies[e.type];
    const fr = e.fr !== undefined ? frames[Math.min(e.fr, frames.length - 1)] : frames.length > 1 ? frames[Math.floor(G.t * (e.boss ? 5 : 9) + e.ph) % frames.length] : frames[0];
    const sc = (e.r / e.d.r) / SPRITE_RES, sz = fr.size * sc;
    const sq = Math.sin(G.t * (e.boss ? 3 : 7) + e.ph) * (e.boss ? 0.03 : 0.07);
    let jx = 0;
    if (e.boss && e.ai && (e.ai.mode === 'slam' || e.ai.mode === 'dashWind')) jx = (Math.random() - 0.5) * 4;
    const resting = e.boss && e.ai && e.ai.mode === 'rest';
    if (resting) ctx.globalAlpha = 0.85;
    if (e.fade !== undefined && e.fade < 1) ctx.globalAlpha = 0.12 + 0.88 * e.fade;
    if (e.st && e.st.m === 'wind') jx = (Math.random() - 0.5) * 3;
    ctx.setTransform(RK * e.face * (1 + sq), 0, 0, RK * (1 - sq), ROX + (e.x + jx) * RK, ROY + e.y * RK);
    if (e.boss) {
      const ex = e.exposedT > G.t;
      ikRing(e.r * 1.12, e.r * 1.12, ex ? '#ffd66b' : '#a07ad8', ex ? 2.6 : 3.2, ex ? [6, 10] : [14, 8], G.t * (ex ? 2 : -0.8));
    }
    if (e.elite) {
      ctx.save(); ctx.translate(0, e.r * 0.82); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(G.t * 6 + e.ph); ikRing(e.r * 1.05, e.r * 0.32, '#ffd66b', 1.8); ctx.restore(); ctx.globalAlpha = 1;
    }
    if (e.gold) { ctx.strokeStyle = `rgba(255,216,74,${(0.6 + 0.4 * Math.sin(G.t * 8 + e.ph)).toFixed(3)})`; ctx.lineWidth = 2; ell(ctx, 0, e.r * 0.82, e.r * 1.1, e.r * 0.34); ctx.stroke(); }
    ctx.drawImage(e.gold && fr.gv ? fr.gv : fr.cv, -sz / 2, -sz / 2 + (resting ? sz * 0.04 : 0), sz, sz * (resting ? 0.94 : 1));
    ctx.globalAlpha = 1;
    if (e.flash > 0) { ctx.globalAlpha = Math.min(1, e.flash / 0.08) * 0.75; ctx.drawImage(fr.fv, -sz / 2, -sz / 2, sz, sz); ctx.globalAlpha = 1; }
    if (e.rootT > G.t) {
      wt();
      const left = e.rootT - G.t, al = Math.min(1, left / 0.4), r = e.r * 1.05;
      ctx.strokeStyle = `rgba(110,200,110,${(0.85 * al).toFixed(3)})`; ctx.lineWidth = 2.2;
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.35 - k * e.r * 0.32, r * (1 - k * 0.12), r * 0.42, 0, k * 1.3, k * 1.3 + TAU * 0.8); ctx.stroke(); }
      ctx.fillStyle = `rgba(150,230,140,${al.toFixed(3)})`;
      for (let k = 0; k < 5; k++) { const a = k * 1.26 + e.id; ell(ctx, e.x + Math.cos(a) * r, e.y + e.r * 0.3 + Math.sin(a) * r * 0.42, 3, 1.8, a); ctx.fill(); }
    }
    if (e.carry) {
      const a = e.carry, ws = SPR.wild[a.sp], wig = Math.sin(G.t * 18) * 0.15;
      ctx.setTransform(RK * e.face * 0.85, 0, 0, RK * 0.85, ROX + (e.x + e.face * e.r * 0.95) * RK, ROY + (e.y + 6) * RK);
      ctx.rotate(0.5 + wig);
      ctx.drawImage(ws.cv, -ws.ax, -ws.ay, ws.w, ws.h);
      wt();
      ctx.strokeStyle = `rgba(255,90,130,${(0.55 + 0.45 * Math.sin(G.t * 10)).toFixed(3)})`; ctx.lineWidth = 2.5;
      ell(ctx, e.x, e.y + e.r * 0.8, e.r * 1.6, e.r * 0.55); ctx.stroke();
    }
  }
  wt();
}
const HOME_BIG = 1.35;   // at home the critters you play and your familiars are drawn bigger than the small animals
function drawPlayer() {
  const p = G.player, ps = SPR.players[G.char];
  if (!ps || G.state === 'dying' || G.state === 'over') return;
  const bouncy = CRIT_RIG[G.char] ? (G.char === 'moss' ? 2 : G.char === 'luna' ? 0.6 : 1.5) : 1;   // the rigged fox steps with more squash and stretch
  const hop = p.moving ? Math.abs(Math.sin(p.walk)) * 3.5 * (bouncy > 1 ? 1.25 : 1) : 0;
  const sq = p.moving ? Math.sin(p.walk * 2) * 0.05 * bouncy : Math.sin(G.t * 3) * 0.025;
  if (p.inv > 0.3 && Math.floor(p.inv * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.setTransform(RK * p.face * (1 + sq), 0, 0, RK * (1 - sq), ROX + p.x * RK, ROY + (p.y - hop) * RK);
  const own = !!EVO_OWN[G.char];   // its forms are different drawings: no crown, aura or ghost tails over it
  const ev = own ? kitFormNow() : evoStage(G.char), es = (1 + (own ? 0 : 0.035) * ev) * (G.state === 'hub' ? HOME_BIG : 1);   // a critter with its own drawings grows in the drawing
  if (es !== 1) ctx.setTransform(RK * p.face * (1 + sq) * es, 0, 0, RK * (1 - sq) * es, ROX + p.x * RK, ROY + (p.y - hop + 14 * (es - 1)) * RK);
  if (ev >= 3 && !own) { ctx.save(); ctx.translate(0, -6); ctx.scale(50 / 64, 50 / 64); drawEvoBack(ctx, G.char, ev, G.t); ctx.restore(); }
  const flash = p.hurt > 0 && Math.floor(p.hurt * 24) % 2 === 0;
  p.runK = (p.runK || 0) + ((p.moving ? 1 : 0) - (p.runK || 0)) * 0.22;   // eases between standing and running
  if (CRIT_RIG[G.char]) {   // every critter reacts to a hit in its own rig (flatten, flash, wobble, eyes shut)
    // which way the fox is seen: side on, from the front (heading down the screen) or from behind (heading up)
    const ax = Math.abs(p.vx || 0), ay = Math.abs(p.vy || 0);
    let look = p.look || 'side';
    if (G.visit || G.state === 'menu') look = 'side';
    else if (p.moving) { if (ay > ax * 1.25) look = p.vy > 0 ? 'down' : 'up'; else if (ax > ay * 1.25) look = 'side'; }
    if (look !== p.look || p.face !== p.faceWas) p.turnK = 1;   // a quick paper-flip squash whenever it turns
    p.look = look; p.faceWas = p.face; p.turnK = (p.turnK || 0) * 0.72;
    const o = { t: FRAME / 60, walk: p.walk, run: p.runK, hitT: p.hurt > 0 ? 0.3 - p.hurt : null, happy: !!G.visit, perk: G.state === 'hub' && !G.visit && !!(G.hub && G.hub.near) };
    if (own) o.form = ev;
    ctx.save(); ctx.translate(0, -6); ctx.scale(50 / 64 * (1 - 0.55 * p.turnK), 50 / 64 * (1 + 0.08 * p.turnK)); CRIT_RIG[G.char](ctx, o, look); ctx.restore();
  }
  else ctx.drawImage(flash ? ps.fv : ps.cv, -25, -31, 50, 50);
  if (ev && !own) { ctx.save(); ctx.translate(0, -6); ctx.scale(50 / 64, 50 / 64); drawEvoFront(ctx, G.char, ev, G.t); ctx.restore(); }
  ctx.globalAlpha = 1;
  if (G.state !== 'menu' && G.state !== 'spirit') {
    wt();
    drawHpUnder(p);   // 05j_hud.js
  }
}
function drawProjs() {
  FX_BUDGET = 30;   // trails for the first shots drawn; see 05f_inkfx.js
  drawOrbits();
  for (const q of G.projs) {
    switch (q.k) {
      case 'pspore': fxSpore(q); break;
      case 'bolt': fxBolt(q); break;        // ink-style effects live in 05f_inkfx.js
      case 'phoenix': fxPhoenix(q); break;
      case 'crescent': fxCrescent(q); break;
      case 'leaf': fxLeaf(q); break;
      case 'cyc': fxCyc(q); break;
      case 'acorn':
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
        if (q.spirit) { ctx.fillStyle = '#c8faff'; circ(ctx, 0, 0, 3.6); ctx.fill(); }
        else { ctx.fillStyle = '#9a6a3a'; ell(ctx, 0, 1, 3.6, 4.4); ctx.fill(); ctx.fillStyle = '#5a3a24'; ell(ctx, 0, -2.4, 4.2, 2.2); ctx.fill(); }
        ctx.restore(); break;
      case 'seed': fxSeed(q); break;
      default: drawProjs2(q);
    }
  }
  ctx.fillStyle = '#f6e6ff';
  for (const b of G.eprojs) { circ(ctx, b.x, b.y, 3.6); ctx.fill(); }
}
function drawFx() {
  FX_BUDGET = 24;
  drawSweeps();
  for (const f of G.fx) {
    const a = f.life / f.max;
    if (f.k === 'claw') fxClaw(f, a);
    else if (f.k === 'mark') continue;   // ground marks are drawn under everything, in drawZones
    else if (f.k === 'boom') fxBoom(f, a);
    else if (f.k === 'pop') fxPop(f, a);
    else if (f.k === 'sporepop') fxSporePop(f, a);
    else if (f.k === 'inkdie') fxInkDie(f, a);
    else if (f.k === 'strike' || f.k === 'arc') fxStrike(f, a);
    else if (f.k === 'bloom') {
      ctx.beginPath(); f.poly.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath();
      ctx.fillStyle = f.perfect ? `rgba(255,226,140,${(a * 0.5).toFixed(3)})` : `rgba(255,214,234,${(a * 0.42).toFixed(3)})`; ctx.fill();
      ctx.setLineDash([10, 7]); ctx.lineDashOffset = -(1 - a) * 60; ctx.strokeStyle = `rgba(42,22,48,${(a * 0.6).toFixed(3)})`; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = f.perfect ? hexA('#fff1c0', a) : hexA('#ffe6f2', a); ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      if (f.perfect) { ctx.strokeStyle = hexA('#ffe28a', a); ctx.lineWidth = 3; circ(ctx, f.x, f.y, 30 + (1 - a) * 140); ctx.stroke(); }
    } else if (f.k === 'spore') { f.col = '#d8f08a'; ctx.globalAlpha = 0.6; const r0 = f.r; f.r = r0 * 0.7; fxBoom(f, a); f.r = r0; ctx.globalAlpha = 1;   // a Sporestorm cloud bursting: smaller and fainter than a real blast
    } else if (f.k === 'spore0') {
      const r = f.r * (0.5 + 0.5 * (1 - a));
      for (let i = 0; i < 6; i++) { const an = i * 1.05 + f.x, d = r * 0.45; ctx.fillStyle = hexA(i % 2 ? '#ffe27a' : '#c8e86a', a * 0.28); circ(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.8, r * 0.55); ctx.fill(); }
    } else if (f.k === 'ring') {
      ctx.strokeStyle = hexA(f.col, a * 0.9); ctx.lineWidth = 4 * a + 1; circ(ctx, f.x, f.y, f.r * (1 - a) + 8); ctx.stroke();
    } else drawFx2(f, a);
  }
}
const _hexc = {};
function hexA(hex, a) {
  let c = _hexc[hex];
  if (!c) { const n = parseInt(hex.slice(1), 16); c = _hexc[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  return `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(3)})`;
}
const t0 = () => G.t;
function glowAt(col, x, y, s, a) {
  if (G.state === 'hub' && G.hub && G.hub.shapes) { const d = homeD(x, y); if (d > 30) { if (d > 150) return; a = (a === undefined ? 1 : a) * (1 - (d - 30) / 120); } }
  if (G.profOn) { const P = G.prof; P.gn = (P.gn || 0) + 1; P.ga = (P.ga || 0) + s * s / 1e4; const c = P.gc || (P.gc = {}); c[col] = (c[col] || 0) + s * s / 1e4; }
  const g = glowSprite(col);
  if (a !== undefined) ctx.globalAlpha = a;
  ctx.drawImage(g, x - s / 2, y - s / 2, s, s);
  if (a !== undefined) ctx.globalAlpha = 1;
}
function drawGlows() {
  const p = G.player;
  if (p && G.state !== 'dying' && G.state !== 'over') {
    const fl = 0.5 + Math.sin(G.t * 9) * 0.03 + Math.sin(G.t * 23) * 0.02;
    glowAt('#ffb84d', p.x + p.face * 6, p.y - 2, 230, fl * (1 - 0.5 * G.dawn));
    if (G.char === 'kit') { const lk = p.look || 'side', lx = (lk === 'down' ? -14 : lk === 'up' ? 14 : 19) * p.face * (G.state === 'hub' ? HOME_BIG : 1); glowAt('#ffe6a8', p.x + lx, p.y + 1, 24, 0.5); }   // the bright core sits on the lantern, not on the fox
    else glowAt('#ffe6a8', p.x + p.face * 10, p.y + 2, 34, 0.8);
  }
  for (let i = 0; i < GLOWDECOR.length; i += 3) glowAt('#5fffe0', GLOWDECOR[i], GLOWDECOR[i + 1], GLOWDECOR[i + 2] * 1.1, 0.33 + 0.08 * Math.sin(G.t * 2 + i));
  for (let i = 0; i < GLOW2.length; i += 4) glowAt(GLOW2[i + 3] === 1 ? '#ff7a2a' : '#ffc8e0', GLOW2[i], GLOW2[i + 1], GLOW2[i + 2] * 0.9, 0.3 + 0.08 * Math.sin(G.t * 2 + i));
  for (const m of G.embers) glowAt('#ff8a3a', m.x + (1 - m.t / m.T) * 40, m.y - (1 - m.t / m.T) * 170, 26, 0.7);
  for (const s of G.stones) if (!s.used && inView(s.x, s.y, 60)) glowAt('#ffe28a', s.x, s.y - 34, 70, 0.5 + 0.2 * Math.sin(G.t * 3));
  for (const e of G.elves) if (e.state !== 'down' && inView(e.x, e.y, 30)) glowAt(e.d.col, e.x, e.y - 20, 32, 0.38);
  for (const e of G.enemies) if (e.gold && !e.dead && inView(e.x, e.y, 30)) glowAt('#ffd84a', e.x, e.y, 46, 0.6);
  drawTotemGlows();
  // a faint violet halo behind every gloom, so it reads against leaves and blossoms
  // (only where they are hard to see: among the trees, or out in the deep gloom)
  if ((G.state === 'play' || G.state === 'pause') && !(G.dbg && G.dbg.halo)) {
    const tot = totemsOn();
    for (const e of G.enemies) if (!e.dead && !e.under && !e.gold && inView(e.x, e.y, 30) && (e.boss || e.covF === FRAME || groveAt(e.x, e.y) || (tot && !pocketAt(e.x, e.y, 0)))) glowAt(e.boss ? '#c070ff' : '#8a5cff', e.x, e.y, e.r * (e.boss ? 3 : 2.3), 0.15 * (e.fade !== undefined ? e.fade : 1));
  }
  for (const g of G.groves) {
    if (!g.blds || !g.blds.length || !groveVisible(g, 40)) continue;
    for (const b of g.blds) if ((b.k === 'lantern' || b.k.startsWith('cottage') || b.k === 'hall') && G.t >= b.born && inView(b.x, b.y, 30)) glowAt('#ffd27a', b.x + (b.k === 'lantern' ? 7 : 0), b.y - (b.k === 'lantern' ? 30 : b.k === 'hall' ? 36 : 18), b.k === 'hall' ? 90 : 34, 0.55 + 0.08 * Math.sin(G.t * 3 + b.ph));
    for (const s of g.slots) if ((s.house && G.t > s.house && s.tier >= 3) || s.world) { if (inView(s.x, s.y, 60)) glowAt('#ffd27a', s.x, s.y - (s.world ? 96 : 64), s.world ? 120 : 30, s.world ? 0.5 : 0.5); }
  }
  if (G.state === 'hub' && G.hub) {
    const lv = sanct().level, pulse = 0.75 + 0.25 * Math.sin(G.t * 2);
    glowAt(lv >= 2 ? '#ffd27a' : '#c8a8ff', 0, -10 - 66 * (0.85 + 0.035 * lv), 90 + lv * 12, 0.55 * pulse);
    glowAt('#ffd27a', 0, -120, 260 + lv * 30, 0.12 + 0.02 * lv);
    glowAt('#bfe6ff', 205 + 8, 70 - 18, 70, 0.45);
    glowAt('#ffd66b', -205 + 34, 70 - 20, 40, 0.7);
    for (const sx of [-1, 1]) glowAt('#ffd66b', sx * 44, 230 - 70, 46, 0.75);
    glowAt('#9ff4d0', 150, -150 - 34, 44, 0.45 + 0.2 * Math.sin(G.t * 1.7));
    for (const q of G.hub.gifts) if (inView(q.x, q.y, 20)) glowAt('#c9b6ff', q.x, q.y - 6 + Math.sin(G.t * 3 + q.ph) * 3, 30, 0.6);
  }
  let gl = 0, vis = 0;
  for (const g of G.groves) if (g.stage && groveVisible(g, 60)) vis++;
  const per = vis ? Math.max(2, Math.floor(36 / vis)) : 0;
  for (const g of G.groves) {
    if (!g.stage || !groveVisible(g, 60) || gl > 90) continue;
    const n = Math.min(g.slots.length, 2 + g.stage * 3, per), sh = g.sh;
    for (let i = 0; i < n; i++) {
      const s = g.slots[(i * 37 + g.id) % g.slots.length], ph = i * 1.7 + g.id;
      const x = s.x + Math.sin(t0() * 0.6 + ph) * 14, y = s.y - 12 + Math.cos(t0() * 0.8 + ph * 1.3) * 10, tw = 0.5 + 0.5 * Math.sin(t0() * 5 + ph * 3);
      glowAt(g.ancient && i % 3 === 0 ? '#ffffff' : sh.glow > 0.3 && i % 2 ? '#7fe8ff' : '#d9ff6b', x, y, 9 + g.stage * 1.5, 0.3 + 0.5 * tw);
      gl++;
    }
    for (const s of g.slots) {
      if (s.tier < 2 || (s.e !== 'glow' && !(s.e === 'spore' && s.tier === 3)) || gl > 40) continue;
      if (!inView(s.x, s.y, 60)) continue;
      const h = SPR.plants[s.e + s.tier].h;
      glowAt(s.e === 'glow' ? '#7fe8ff' : '#ffd27a', s.x, s.y - h * (s.e === 'glow' ? 0.55 : 0.5), [0, 20, 38, 64][s.tier], 0.3 + 0.08 * Math.sin(t0() * 2 + s.ph));
      gl++;
    }
  }
  for (const g of G.gems) {
    if (!inView(g.x, g.y, 20)) continue;
    const col = g.v >= 25 ? '#ff9ff0' : g.v >= 5 ? '#6fe3ff' : '#d9ff6b';
    const s = g.v >= 25 ? 30 : g.v >= 5 ? 22 : 16;
    ctx.globalAlpha = 0.42 + 0.14 * Math.sin(G.t * 5 + g.ph);
    const y = g.y + (g.drift ? 0 : Math.sin(G.t * 3 + g.ph) * 1.5);
    ctx.drawImage(gemSprite(col), g.x - s / 2, y - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
  for (const k of G.picks) {
    if (!inView(k.x, k.y, 40)) continue;
    if (k.k === 'chest') glowAt('#ffd66b', k.x, k.y, k.big ? 140 : 100, 0.5 + 0.2 * Math.sin(G.t * 5));
    else if (k.k === 'coin') glowAt('#c9b6ff', k.x, k.y, 22, 0.5);
    else glowAt(k.k === 'berry' ? '#ff6f8a' : '#9fd8ff', k.x, k.y, 40, 0.6);
  }
  for (const w of G.inv.w) {
    if (!w.pts || !w.pts.length) continue;
    const a = w.vis;
    if (a <= 0.02) continue;
    const big = w.id === 'galaxy';
    for (let i = 0; i < w.pts.length; i += 2) {
      glowAt(big ? '#9ffff0' : '#d9ff6b', w.pts[i], w.pts[i + 1], big ? 40 : 32, a);
      glowAt('#f4ffd0', w.pts[i], w.pts[i + 1], 11, a);
    }
  }
  for (const q of G.projs) {
    if (q.k === 'pspore') glowAt(q.evo ? '#b8f08a' : '#ffe98a', q.x, q.y, 20, 0.3);
    else if (q.k === 'bolt') glowAt('#ff9a3d', q.x, q.y, 34, 0.55);   // softer than before, so the ink edge of the new shapes shows through
    else if (q.k === 'phoenix') glowAt('#ffb84d', q.x, q.y, 60, 0.45);
    else if (q.k === 'crescent') glowAt('#9cc6ff', q.x, q.y, 46, 0.4);
    else if (q.k === 'cyc') glowAt('#a8ffd0', q.x, q.y, q.r * 2.4, 0.22);
    else if (q.k === 'acorn' && q.spirit) glowAt('#7fe8ff', q.x, q.y, 34, 0.9);
  }
  for (const b of G.eprojs) glowAt('#b06bff', b.x, b.y, 26);
  const t = G.t;
  for (const e of G.enemies) {
    if (e.dead || (e.under && e.d.ai === 'worm') || !inView(e.x, e.y, 30)) continue;
    if (e.fade !== undefined && e.fade < 0.6) continue;
    const blink = ((t * 0.37 + e.ph) % 4) < 0.08;
    if (blink && !e.boss) continue;
    const ep = SPR.eyePair[e.type], sq = Math.sin(t * (e.boss ? 3 : 7) + e.ph) * (e.boss ? 0.03 : 0.07), R = e.r;
    const ex0 = e.face > 0 ? ep.x0 : -(ep.x0 + ep.w);
    ctx.drawImage(ep.cv, e.x + ex0 * R * (1 + sq), e.y + ep.y0 * R * (1 - sq), ep.w * R * (1 + sq), ep.h * R * (1 - sq));
    if (e.boss && e.exposedT > G.t) glowAt('#ffd66b', e.x, e.y, e.r * 4, 0.35 + 0.15 * Math.sin(t * 10));
    if (e.elite) glowAt('#ffd66b', e.x, e.y + e.r * 0.8, e.r * 3, 0.25);
    if (e.d.ranged && e.shootT < 0.55 && G.state === 'play') { const c = 1 - e.shootT / 0.55; glowAt('#c38bff', e.x, e.y, e.r * (2 + 3 * c), 0.35 + 0.5 * c); }
  }
  for (const w of G.inv.w) { const b = w.sw; if (!b || b.t < b.charge) continue; for (let i = 0; i < b.n; i++) for (let j = 1; j <= 4; j++) glowAt('#ffd36b', G.player.x + Math.cos(b.angs[i]) * b.len * j / 4, G.player.y - 8 + Math.sin(b.angs[i]) * b.len * j / 4, b.wid * 2.4, 0.5); }   // Sunsweep's light
  for (const f of G.fx) {
    if (f.k === 'boom' && f.life / f.max > 0.72) { glowAt('#fff3c4', f.x, f.y, f.r * 1.7, (f.life / f.max - 0.72) * 3.2); continue; }   // the flash of a blast
    if (f.k === 'strike' || f.k === 'arc') {
      const a = f.life / f.max, R = mkRng(f.seed | 0);
      const x0 = f.k === 'strike' ? f.x + (R() - 0.5) * 30 : f.x, y0 = f.k === 'strike' ? f.y - 230 : f.y, x1 = f.k === 'strike' ? f.x : f.x2, y1 = f.k === 'strike' ? f.y : f.y2;
      const n = f.k === 'strike' ? 7 : 5;
      ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let i = 1; i < n; i++) { const u = i / n; ctx.lineTo(lerp(x0, x1, u) + (R() - 0.5) * 22, lerp(y0, y1, u) + (R() - 0.5) * 14); }
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = hexA('#7fe8ff', a); ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = hexA('#ffffff', a); ctx.lineWidth = 1.8; ctx.stroke();
      glowAt('#9ff4ff', x1, y1, 50, a);
    }
  }
  fxGlows2();
  drawHomeGlows();
}
function drawParts(glow) {
  for (const q of G.parts) {
    if (q.glow !== glow) continue;
    const a = clamp(q.life / q.max, 0, 1);
    if (glow) { ctx.globalAlpha = a; ctx.fillStyle = q.col; ctx.fillRect(q.x - q.sz / 2, q.y - q.sz / 2, q.sz, q.sz); }
    else { ctx.globalAlpha = a * 0.8; ctx.fillStyle = q.col; circ(ctx, q.x, q.y, q.sz * (0.6 + 0.4 * a)); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
function drawTexts() {
  if (!G.texts.length) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const hs = View.hs * View.dpr;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  let lastSize = -1;
  for (const t of G.texts) {
    const a = clamp(t.life / t.max * 1.6, 0, 1) * (t.calm ? 0.85 : 1);
    const pop = t.crit ? 1 + Math.max(0, (t.life / t.max - 0.8)) * (t.dmg && !t.calm ? 3 : 1) : 1;
    const size = Math.round(t.size * hs * pop);
    if (size !== lastSize) { ctx.font = `700 ${size}px ${FONT}`; lastSize = size; }
    const x = ROX + t.x * RK, y = ROY + t.y * RK;
    ctx.globalAlpha = a;
    ctx.lineWidth = Math.max(2, size * 0.22); ctx.strokeStyle = 'rgba(8,10,20,0.85)'; ctx.strokeText(t.s, x, y);
    ctx.fillStyle = t.col; ctx.fillText(t.s, x, y);
  }
  ctx.globalAlpha = 1;
}
// announcements as small pills, stacked down from y; long ones wrap onto a second line
function drawMsgs(W, y, hs, left) {
  const maxW = left !== undefined ? W * 0.44 : W * 0.62;
  for (const m of G.msgs) {
    const a = clamp(Math.min(m.life / 0.35, (m.max - m.life) / 0.2), 0, 1);
    if (a <= 0) continue;
    const sz = (m.big ? 14.5 : 13) * hs;
    ctx.font = `${m.big ? 700 : 600} ${sz}px ${FONT}`;
    let lines = [m.text];
    if (ctx.measureText(m.text).width > maxW) {
      const words = m.text.split(' '); let cut = Math.ceil(words.length / 2);
      lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
    }
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 22 * hs, h = lines.length * sz * 1.3 + 9 * hs;
    const x0 = left !== undefined ? left : W / 2 - w / 2;
    ctx.globalAlpha = a * 0.78; ctx.fillStyle = 'rgba(8,22,19,1)'; rrect(ctx, x0, y, w, h, h / 2 > 18 * hs ? 12 * hs : h / 2); ctx.fill();
    if (m.big) { ctx.globalAlpha = a * 0.55; ctx.strokeStyle = '#ffd66b'; ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = m.big ? '#ffe28a' : '#fff3dc';
    lines.forEach((l, i) => ctx.fillText(l, x0 + w / 2, y + 4.5 * hs + sz * 0.65 + i * sz * 1.3));
    ctx.globalAlpha = 1;
    y += h + 5 * hs;
  }
}
function hudText(s, x, y, size, col, align, weight) {
  ctx.font = `${weight || 700} ${size}px ${FONT}`;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size * 0.24); ctx.strokeStyle = 'rgba(5,14,13,0.88)';
  ctx.strokeText(s, x, y); ctx.fillStyle = col || '#fff3dc'; ctx.fillText(s, x, y);
}
function drawHUD() {
  if (G.arena) return;   // the Spell Arena has its own controls (06_ui.js)
  const W = View.cssW, H = View.cssH, hs = View.hs, p = G.player, S = G.stats;
  const top = View.sat, left = View.sal + 10 * hs, right = W - View.sar - 10 * hs;
  const bh = 8 * hs;
  ctx.fillStyle = 'rgba(5,16,14,0.8)'; ctx.fillRect(0, 0, W, top + bh + 2);
  const f = clamp(p.xp / p.need, 0, 1);
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#9fe05a'); g.addColorStop(1, '#ffe07a');
  ctx.fillStyle = g; ctx.fillRect(0, top + 1, W * f, bh);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, top + 1, W * f, bh * 0.35);
  const y1 = top + bh + 18 * hs;
  hudText('Lv ' + p.level, left, y1, 17 * hs, '#ffe07a', 'left');
  ctx.font = `700 ${17 * hs}px ${FONT}`; drawHpHud(left + ctx.measureText('Lv ' + p.level).width + 20 * hs, y1 - 7 * hs, hs);   // the health bar, beside the level (05j_hud.js)
  hudText(fmtTime(rt()), W / 2, y1 + 4 * hs, 26 * hs, rt() >= DAWN ? '#ffd36b' : '#fff3dc', 'center');
  const pr = W - View.sar - 8 - (View.pauseW || 44) - 12;
  ctx.font = `700 ${16 * hs}px ${FONT}`;
  const pt = fmtNum(G.run.coins), kt = fmtNum(G.run.kills);
  hudText(pt, pr, y1, 16 * hs, '#e3d6ff', 'right');
  const pw = ctx.measureText(pt).width;
  ctx.drawImage(SPR.icons.petal, pr - pw - 22 * hs, y1 - 9 * hs, 18 * hs, 18 * hs);
  const kx = pr - pw - 34 * hs;
  hudText(kt, kx, y1, 16 * hs, '#fff3dc', 'right');
  const kw = ctx.measureText(kt).width;
  ctx.drawImage(SPR.icons.gloom, kx - kw - 23 * hs, y1 - 10 * hs, 20 * hs, 20 * hs);
  const wildN = G.wild.filter((a) => a.state !== 'carried' && !a.lost).length;
  if (wildN || G.run.met) {
    const wx = kx - kw - 36 * hs, wtx = String(wildN);
    hudText(wtx, wx, y1, 16 * hs, '#ffd0e6', 'right');
    ctx.font = `700 ${16 * hs}px ${FONT}`;
    ctx.drawImage(SPR.icons.paw, wx - ctx.measureText(wtx).width - 21 * hs, y1 - 9 * hs, 18 * hs, 18 * hs);
  }
  drawMiniMap(W, H, hs, y1 + 16 * hs);   // 05j_hud.js
  drawWildHud(W, H, hs, y1 + 54 * hs);
  drawAreaHud(W, H, hs, y1 + 25 * hs);
  drawFriendArrow(W, H, hs);
  drawRareSeedArrow(W, H, hs);
  if (G.combo >= 10) {
    ctx.font = `700 ${26 * hs}px ${FONT}`;
    const tw = ctx.measureText(fmtTime(rt())).width;
    ctx.globalAlpha = 0.85;
    hudText('×' + G.combo, W / 2 + tw / 2 + 8 * hs, y1 + 6 * hs, 13 * hs, G.combo >= 100 ? '#ff9ff0' : '#ffd66b', 'left', 600);
    ctx.globalAlpha = 1;
  }
  const is = 26 * hs, gap = 4 * hs;
  let y = y1 + 18 * hs;
  const ev = evolvable();
  for (let row = 0; row < 2; row++) {
    const list = row === 0 ? G.inv.w : G.inv.p;
    for (let i = 0; i < list.length; i++) {
      const it = list[i], x = left + i * (is + gap);
      const evo = row === 0 && WEAPONS[it.id].evolved;
      ctx.fillStyle = evo ? 'rgba(90,60,10,0.85)' : 'rgba(6,20,18,0.78)'; rrect(ctx, x, y, is, is, 6 * hs); ctx.fill();
      if (ev === it || evo) { ctx.strokeStyle = evo ? '#ffd66b' : `rgba(255,214,107,${(0.5 + 0.5 * Math.sin(G.t * 6)).toFixed(3)})`; ctx.lineWidth = 2; rrect(ctx, x, y, is, is, 6 * hs); ctx.stroke(); }
      ctx.drawImage(SPR.icons[it.id], x + 2 * hs, y + 2 * hs, is - 4 * hs, is - 4 * hs);
      const max = row === 0 ? WEAPONS[it.id].max : PASSIVES[it.id].max;
      if (it.awk) { const ac = AWAKEN[it.awk].col; ctx.strokeStyle = ac; ctx.lineWidth = 2; rrect(ctx, x, y, is, is, 6 * hs); ctx.stroke(); ctx.fillStyle = ac; fxStar4(x + 5 * hs, y + 5 * hs, 5.5 * hs, 0); ctx.fill(); ctx.strokeStyle = '#2a1630'; ctx.lineWidth = 1; ctx.stroke(); }   // awakened
      if (it.lv > max) hudText('+' + (it.lv - max), x + is - 2 * hs, y + is - 3 * hs, 10 * hs, '#a6ffbe', 'right');   // Overgrowth
      else if (max > 1) {
        const lvl = it.lv >= max ? 'max' : String(it.lv);
        hudText(lvl, x + is - 2 * hs, y + is - 3 * hs, 10 * hs, it.lv >= max ? '#ffd66b' : '#fff3dc', 'right');
      }
    }
    if (list.length) y += is + gap;
  }
  if (Math.abs((View.invB || 0) - y) > 1) { View.invB = y; const tb = document.getElementById('toasts'); if (tb) tb.style.setProperty('--invb', Math.round(y + 6) + 'px'); }
  const boss = G.bosses.find((b) => !b.dead);
  const pg = G.pg;
  if (pg && G.state === 'play') {
    const st = pg.stage, nxt = STAGE_AT[st + 1], lv = pg.lv || 1, f = nxt ? clamp((pg.life - STAGE_AT[st]) / (nxt - STAGE_AT[st]), 0, 1) : clamp((pg.life - lifeForLv(lv)) / (lifeForLv(lv + 1) - lifeForLv(lv)), 0, 1);
    const gy = H - View.sab - (boss ? 74 : 26) * hs, gw = Math.min(W * 0.42, 220 * hs), col = st ? ESSENCE[pickTop(pg)].col : '#ffd0e6';
    hudText((st ? groveName(pg) + ' · ' : '') + STAGES[st] + (st >= 3 ? ' · Lv ' + lv : '') + (pg.surge > 0.25 ? ' · surging' : pg.spring ? ' · spring' : ''), W / 2, gy - 12 * hs, 13 * hs, pg.ancient ? '#ffe28a' : col, 'center', 600);
    ctx.fillStyle = 'rgba(5,14,13,0.8)'; rrect(ctx, W / 2 - gw / 2 - 2, gy - 2, gw + 4, 7 * hs + 4, 4 * hs); ctx.fill();
    ctx.fillStyle = col; rrect(ctx, W / 2 - gw / 2, gy, Math.max(2, gw * f), 7 * hs, 3 * hs); ctx.fill();
    if (pg.shelter > 0.05 || (pg.sh.bloom > 0.05 && G.player.hp < G.stats.maxHp)) {
      let ix = W / 2 + gw / 2 + 8 * hs;
      if (pg.sh.bloom > 0.05 && G.player.hp < G.stats.maxHp) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(G.t * 6); ctx.drawImage(SPR.icons.hp, ix, gy - 6 * hs, 16 * hs, 16 * hs); ctx.globalAlpha = 1; ix += 18 * hs; }
      if (pg.shelter > 0.05) ctx.drawImage(SPR.icons.armor, ix, gy - 6 * hs, 16 * hs, 16 * hs);
    }
  }
  if (boss) {
    const bw = Math.min(W * 0.62, 440), bx = W / 2 - bw / 2, by = H - View.sab - 30 * hs;
    const exposed = boss.exposedT > G.t;
    hudText(boss.d.name + (exposed ? ' · exposed!' : ' · gloom armor'), W / 2, by - 12 * hs, 14 * hs, exposed ? '#ffe28a' : '#c9b6ff', 'center');
    ikBar(bx, by, bw, 12 * hs, boss.hp / boss.max, exposed ? '#ff5f9a' : '#8f6ac8', exposed ? '#ffd0e0' : '#b79cff');
    for (const q of [0.25, 0.5, 0.75]) { ctx.fillStyle = 'rgba(42,22,48,.55)'; ctx.fillRect(bx + bw * q - 0.75, by, 1.5, 12 * hs); }
  }
  drawMsgs(W, y1 + 48 * hs, hs);
  syncTotemBtn(false); syncUpBtn(false);
  const marks = [];
  for (const k of G.picks) if (k.k === 'chest') marks.push([k.x, k.y, 'chest']);
  for (const t of G.totems) if (!t.dead && G.t - t.hurtT < 1.5) marks.push([t.x, t.y - 40, 'totem']);
  for (const b of G.bosses) if (!b.dead) marks.push([b.x, b.y, 'boss']);
  for (const e of G.enemies) if (e.carry && !e.dead) marks.push([e.x, e.y, 'prey', e]);
  // a grab flashes the screen's edge pink on the hound's side
  if (G.grabFlash > 0) {
    const h = G.enemies.find((e) => e.carry && !e.dead);
    if (h) { const a = Math.atan2(h.y - G.cam.y, h.x - G.cam.x), ex = W / 2 + Math.cos(a) * W * 0.5, ey = H / 2 + Math.sin(a) * H * 0.5, gr = ctx.createRadialGradient(ex, ey, 0, ex, ey, Math.max(W, H) * 0.45); gr.addColorStop(0, `rgba(255,60,120,${(0.32 * G.grabFlash).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,60,120,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
    G.grabFlash = Math.max(0, G.grabFlash - 1 / 60);
  }
  for (const mk of marks) {
    const [mx, myy, kind] = mk;
    if (inView(mx, myy, -20)) continue;
    const dx = mx - G.cam.x, dy = myy - G.cam.y, a = Math.atan2(dy, dx);
    const hw = W / 2 - 34 * hs, hh = H / 2 - 40 * hs;
    const t = Math.min(hw / Math.max(0.001, Math.abs(Math.cos(a))), hh / Math.max(0.001, Math.abs(Math.sin(a))));
    const sx = W / 2 + Math.cos(a) * t, sy = H / 2 + Math.sin(a) * t;
    ctx.save(); ctx.translate(sx, sy);
    if (kind === 'prey') { const k = 1.45 + 0.15 * Math.sin(G.t * 10); ctx.scale(k, k); }
    if (kind === 'totem') ctx.scale(1 + 0.12 * Math.sin(G.t * 9), 1 + 0.12 * Math.sin(G.t * 9));
    ctx.fillStyle = kind === 'chest' ? 'rgba(255,214,107,0.9)' : kind === 'prey' ? 'rgba(255,90,130,0.95)' : kind === 'totem' ? 'rgba(255,150,100,0.95)' : 'rgba(255,79,160,0.9)';
    ctx.save(); ctx.rotate(a); tri(ctx, 19 * hs, 0, 8 * hs, -7.5 * hs, 8 * hs, 7.5 * hs); ctx.fill(); ctx.strokeStyle = IK_INK; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    if (kind === 'chest') ikPickDraw(IK_PICK.chest(false), 0, 0, 0.56 * hs);
    else if (kind === 'prey') {
      // how long you have left, as a ring around the paw
      const e = mk[3], left = clamp(1 - (e.carryT || 0) / CARRY_T, 0, 1);
      ctx.fillStyle = 'rgba(40,6,20,0.85)'; circ(ctx, 0, 0, 13 * hs); ctx.fill();
      ctx.strokeStyle = left < 0.3 ? '#ff4a6a' : '#ffd0e0'; ctx.lineWidth = 2.6 * hs; ctx.beginPath(); ctx.arc(0, 0, 13 * hs, -Math.PI / 2, -Math.PI / 2 + TAU * left); ctx.stroke();
      ctx.drawImage(SPR.icons.paw, -9 * hs, -9 * hs, 18 * hs, 18 * hs);
    }
    else if (kind === 'totem') ctx.drawImage(SPR.icons.totem, -12 * hs, -12 * hs, 24 * hs, 24 * hs);
    else { ctx.fillStyle = '#ff4fa0'; circ(ctx, 0, 0, 7 * hs); ctx.fill(); ctx.strokeStyle = IK_INK; ctx.lineWidth = 1.8; ctx.stroke(); }
    ctx.restore();
  }
  if (G.state === 'play' && !G.tg && Save.d.stats.runs < 3 && (G.t < 9 || (G.t < 40 && G.run.blooms === 0 && Save.d.stats.blooms === 0))) {
    const early = G.t < 9, a = clamp(early ? Math.min(G.t / 0.5, (9 - G.t) / 1) : Math.min((G.t - 9) / 0.5, (40 - G.t) / 1), 0, 1);
    ctx.globalAlpha = a;
    if (early) {
      hudText(Input.touchUsed ? 'Drag anywhere to move. Weapons fire on their own.' : 'Move with WASD, arrows or a gamepad. Weapons fire on their own.', W / 2, H - View.sab - 70 * hs, 16 * hs, '#fff3dc', 'center', 600);
      hudText('Your lantern leaves a trail of light. Run in a circle to close a loop!', W / 2, H - View.sab - 44 * hs, 14 * hs, '#ffe28a', 'center', 600);
    } else {
      hudText('Circle around a group of gloomlings and cross your own light trail', W / 2, H - View.sab - 70 * hs, 16 * hs, '#ffe28a', 'center', 600);
      hudText('Everything inside the loop blooms. Rounder loops make a Perfect Bloom!', W / 2, H - View.sab - 44 * hs, 14 * hs, '#ffd0e6', 'center', 500);
    }
    ctx.globalAlpha = 1;
  }
  const j = Input.joy;
  if (j.on && G.state === 'play') {
    const R = Input.joyR;
    ctx.fillStyle = 'rgba(255,243,220,0.08)'; circ(ctx, j.ox, j.oy, R); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,220,0.25)'; ctx.lineWidth = 2; circ(ctx, j.ox, j.oy, R); ctx.stroke();
    let dx = j.x - j.ox, dy = j.y - j.oy;
    const l = Math.hypot(dx, dy);
    if (l > R) { dx = dx / l * R; dy = dy / l * R; }
    ctx.fillStyle = 'rgba(255,214,140,0.55)'; circ(ctx, j.ox + dx, j.oy + dy, R * 0.42); ctx.fill();
  }
}

// ---------- lands, forest auras, villages, elves, wild stones and the new effects ----------
const GLOW2 = [];
function auraW(g) { return g.stage ? clamp(12 + (g.lv || 1) * 3, 16, 110) : 6; }
// 2 = inside a grove, 1 = within a forest's reach (barren things come back to life), 0 = still barren
function reviveAt(x, y) {
  for (const g of G.groves) {
    if (x < g.minX - 120 || x > g.maxX + 120 || y < g.minY - 120 || y > g.maxY + 120) continue;
    const d = Math.hypot(x - g.cx, y - g.cy) - g.R * 1.05;
    if (d < 0 && groveAt(x, y) === g) return 2;
    if (d < auraW(g)) return 1;
  }
  if (G.state === 'hub' && Math.hypot(x, y) < heartGreen()) return 1;
  return 0;
}
function heartGreen() { return 90 + 55 * sanct().level; }
function drawLandDecor(sx, sy) {
  GLOW2.length = 0;
  const key = landKey(), set = key === 'vale' ? VALE.decor : LANDS[key].decor;
  const x0 = Math.floor((sx - G.vw / 2 - 80) / DCH), x1 = Math.floor((sx + G.vw / 2 + 80) / DCH);
  const y0 = Math.floor((sy - G.vh / 2 - 80) / DCH), y1 = Math.floor((sy + G.vh / 2 + 100) / DCH);
  if (G.state === 'hub' && G.hub) {
    // the Heart Tree greens the vale around it
    const R = heartGreen(), gr = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
    gr.addColorStop(0, 'rgba(52,118,72,.78)'); gr.addColorStop(0.75, 'rgba(46,106,66,.5)'); gr.addColorStop(1, 'rgba(46,106,66,0)');
    ctx.fillStyle = gr; circ(ctx, 0, 0, R); ctx.fill();
  }
  if (key === 'salt') for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
    const p = poolIn(cx, cy);
    if (!p) continue;
    const spring = !!groveAt(p.x, p.y);
    ctx.fillStyle = spring ? 'rgba(120,210,220,.55)' : 'rgba(232,150,182,.55)'; ell(ctx, p.x, p.y, p.r, p.r * 0.62); ctx.fill();
    ctx.strokeStyle = spring ? 'rgba(200,255,250,.6)' : 'rgba(255,240,244,.7)'; ctx.lineWidth = 3; ell(ctx, p.x, p.y, p.r, p.r * 0.62); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ell(ctx, p.x - p.r * 0.3, p.y - p.r * 0.2, p.r * 0.32, p.r * 0.1, -0.2); ctx.fill();
  }
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
    const h = hash2(cx, cy, 3), n = h < 0.28 ? 0 : h < 0.7 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const px = (cx + hash2(cx, cy, 10 + i)) * DCH, py = (cy + hash2(cx, cy, 20 + i)) * DCH;
      if (key === 'salt') { const pool = poolAt(px, py); if (pool) continue; }
      const rv = reviveAt(px, py);
      if (rv === 2) continue;
      const k = set[Math.floor(hash2(cx, cy, 30 + i) * set.length)], d = SPR.ldecor[rv ? REVIVE[k] || k : k];
      if (!d) continue;
      const s = d.S * (0.8 + hash2(cx, cy, 40 + i) * 0.5);
      ctx.drawImage(d.cv, px - s / 2, py - s * 0.62, s, s);
      if (d.glow) GLOW2.push(px, py - s * 0.18, s, d.k === 'emberrock' ? 1 : 2);
    }
  }
}
function drawEmbers() {
  for (const m of G.embers) {
    const f = m.t / m.T;
    ctx.strokeStyle = `rgba(255,120,50,${(0.25 + 0.5 * f).toFixed(3)})`; ctx.lineWidth = 2; circ(ctx, m.x, m.y, 30 * (0.4 + 0.6 * f)); ctx.stroke();
    const y = m.y - (1 - f) * 170;
    ctx.fillStyle = '#ffd08a'; circ(ctx, m.x + (1 - f) * 40, y, 3.2); ctx.fill();
  }
}
function drawElfBody(e) {
  const sp = elfSpr(e);
  if (!sp) return;
  const k = clamp((G.t - e.born) / 0.4, 0, 1), hop = e.moving ? Math.abs(Math.sin(e.walk)) * 2.2 : 0;
  const lean = e.atk * 0.25 * e.face, sc = (0.6 + 0.4 * easeBack(k)) * (1 + e.atk * 0.06) * 1.3;
  if (e.escort) { ctx.strokeStyle = 'rgba(255,226,140,.55)'; ctx.lineWidth = 1.5; ell(ctx, e.x, e.y, 10, 3.5); ctx.stroke(); }
  ctx.globalAlpha = e.hurt > 0 ? 0.55 + 0.45 * Math.sin(G.t * 40) : 1;
  ctx.setTransform(RK * e.face * sc, 0, RK * lean, RK * sc, ROX + e.x * RK, ROY + (e.y - hop) * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  ctx.globalAlpha = 1;
  wt();
  if (e.hp < e.max && G.state === 'play') {
    const w = 18, f = clamp(e.hp / e.max, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(e.x - w / 2 - 1, e.y - 51, w + 2, 4);
    ctx.fillStyle = f > 0.5 ? '#9fe05a' : f > 0.25 ? '#ffd36b' : '#ff6f8a'; ctx.fillRect(e.x - w / 2, e.y - 50, w * f, 2);
  }
}
function drawBld(b) {
  const sp = SPR.bld[b.k];
  if (!sp) return;
  const k = clamp((G.t - b.born) / 0.5, 0, 1);
  if (k <= 0) return;
  const p = G.player;
  let a = 1;
  if (p && p.y < b.y - 4 && p.y > b.y - sp.h * 0.9 && Math.abs(p.x - b.x) < sp.w * 0.42) a = 0.5;
  ctx.globalAlpha = a;
  const sc = Math.max(0.01, easeBack(k)), sway = b.k === 'banner' ? Math.sin(G.t * 2 + b.ph) * 0.04 : 0;
  ctx.setTransform(RK * sc, 0, RK * sway, RK * sc, ROX + b.x * RK, ROY + b.y * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  ctx.globalAlpha = 1;
  wt();
}
function drawStone(s) {
  const sp = SPR.bld.stone, fade = s.used ? 1 - (s.fade || 0) / 0.8 : Math.min(1, (G.t - s.born) / 0.6);
  ctx.globalAlpha = Math.max(0, fade);
  if (s.charge > 0) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(s.x, s.y, 40, 16, 0, -Math.PI / 2, -Math.PI / 2 + TAU * s.charge); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,226,140,.35)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ell(ctx, s.x, s.y, 40, 16); ctx.stroke(); ctx.setLineDash([]);
  ctx.drawImage(sp.cv, s.x - sp.ax, s.y - sp.ay, sp.w, sp.h);
  ctx.globalAlpha = 1;
}
// drawn above the trees, so a stone in the middle of your forest is never hidden
function drawStoneBeacons() {
  for (const s of G.stones) {
    if (s.used || !inView(s.x, s.y - 60, 120)) continue;
    const a = Math.min(1, (G.t - s.born) / 0.6), py = s.y - 46 + Math.sin(G.t * 2.2) * 3;
    ctx.globalAlpha = a * 0.55; ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -G.t * 12; ell(ctx, s.x, s.y, 40, 16); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = a;
    ctx.fillStyle = s.queued ? '#fff2c0' : '#ffe28a'; rrect(ctx, s.x - 7, py - 10, 14, 19, 2.8); ctx.fill();
    ctx.fillStyle = '#fff6d0'; star(ctx, s.x, py - 0.5, 4.8, 2, 4); ctx.fill();
    ctx.globalAlpha = 1;
  }
}
function drawProjs2(q) {
  switch (q.k) {
    case 'bee': fxBee(q); break;       // these three live in 05g_inkfx2.js now
    case 'tumble': fxTumble(q); break;
    case 'moonb': fxMoonTele(q); break;
    case 'bee0': {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.vy, q.vx));
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ell(ctx, -1, -3.5, 3, 2 + Math.sin(G.t * 60 + q.ph) * 1, 0.3); ctx.fill();
      ctx.fillStyle = q.gold ? '#ffcf5a' : '#ffd84a'; ell(ctx, 0, 0, 4.2, 3); ctx.fill();
      ctx.fillStyle = '#2a1a1a'; ctx.fillRect(-1.6, -3, 1.4, 6); ctx.fillRect(1.2, -2.6, 1.2, 5.2);
      ctx.restore(); break;
    }
    case 'tumble0': {
      const a = Math.min(1, q.life / 0.4);
      ctx.globalAlpha = a; ctx.save(); ctx.translate(q.x, q.y - q.r * 0.6); ctx.rotate(q.rot);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ell(ctx, 0, q.r * 0.9, q.r, q.r * 0.25); ctx.fill();
      ctx.strokeStyle = q.evo ? '#d6b488' : '#b08458'; ctx.lineWidth = q.evo ? 2.2 : 1.6;
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(0, 0, q.r * (1 - (i % 3) * 0.2), i * 0.8, i * 0.8 + 2.3); ctx.stroke(); }
      ctx.strokeStyle = '#7a5634'; ctx.lineWidth = 1; circ(ctx, 0, 0, q.r); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1; break;
    }
    case 'moonb0': {
      if (q.t < 0) break;
      const f = clamp(q.t / q.T, 0, 1);
      ctx.fillStyle = q.star ? `rgba(255,236,170,${(0.12 + 0.2 * f).toFixed(3)})` : `rgba(190,226,255,${(0.12 + 0.2 * f).toFixed(3)})`; ell(ctx, q.x, q.y, q.rad * (0.4 + 0.6 * f), q.rad * (0.4 + 0.6 * f) * 0.55); ctx.fill();
      ctx.strokeStyle = q.star ? 'rgba(255,240,190,.8)' : 'rgba(220,240,255,.8)'; ctx.lineWidth = 1.6; ell(ctx, q.x, q.y, q.rad, q.rad * 0.55); ctx.stroke();
      break;
    }
    case 'earrow': {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang);
      ctx.strokeStyle = hexA(q.col || '#7fe8ff', 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(4, 0); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(6, 0); ctx.stroke();
      ctx.fillStyle = q.col || '#7fe8ff'; tri(ctx, 9, 0, 3, -3, 3, 3); ctx.fill();
      ctx.restore(); break;
    }
    case 'epetal': {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(G.t * 12 + q.x);
      ctx.fillStyle = '#ffb0d0'; ell(ctx, 0, 0, 4.5, 2.4); ctx.fill(); ctx.fillStyle = '#fff'; ell(ctx, 1, 0, 1.6, 0.9); ctx.fill();
      ctx.restore(); break;
    }
    case 'espore': {
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(ctx, q.x, q.y, 4, 1.6); ctx.fill();
      ctx.fillStyle = '#ffd84a'; circ(ctx, q.x, q.y - q.z, 4); ctx.fill(); ctx.fillStyle = '#fff7d0'; circ(ctx, q.x - 1, q.y - q.z - 1.4, 1.4); ctx.fill();
      break;
    }
    default: if (PROJ_DRAW[q.k]) PROJ_DRAW[q.k](q);
  }
}
function drawFx2(f, a) {
  if (f.k === 'whip') { fxWhip(f, a); return; }
  const h2 = FX2[f.k]; if (h2) { h2(f, a); return; }   // effect kinds drawn in 05g_inkfx2.js
  if (f.k === 'beam') { fxBeam(f, a); return; }
  if (f.k === 'whip0') {
    const pts = f.pts;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [lw, col] of [[f.evo ? 8 : 6, `rgba(60,110,50,${(a * 0.9).toFixed(3)})`], [f.evo ? 3.4 : 2.6, `rgba(150,220,120,${a.toFixed(3)})`]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(f.x, f.y);
      for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,120,140,${a.toFixed(3)})`;
    for (let i = 2; i < pts.length; i += 4) { tri(ctx, pts[i] - 2, pts[i + 1], pts[i], pts[i + 1] - 6, pts[i] + 2, pts[i + 1]); ctx.fill(); }
  } else if (f.k === 'beam') {
    const w = f.r * 0.5 * a, col = f.star ? '255,236,170' : '200,232,255';
    const gr = ctx.createLinearGradient(0, f.y - 420, 0, f.y);
    gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${(0.75 * a).toFixed(3)})`);
    ctx.fillStyle = gr; ctx.fillRect(f.x - w, f.y - 420, w * 2, 420);
    ctx.fillStyle = `rgba(255,255,255,${(0.9 * a).toFixed(3)})`; ctx.fillRect(f.x - w * 0.25, f.y - 420, w * 0.5, 420);
    ctx.strokeStyle = `rgba(${col},${a.toFixed(3)})`; ctx.lineWidth = 3; ell(ctx, f.x, f.y, f.r * (1.2 - 0.4 * a), f.r * (1.2 - 0.4 * a) * 0.55); ctx.stroke();
  } else if (f.k === 'chord') {
    // rings of sound with little notes riding them
    for (let i = 0; i < 3; i++) { const t = Math.min(1, (1 - a) * 1.4 - i * 0.14); if (t <= 0) continue; const r = f.r * t; ctx.strokeStyle = hexA(i ? '#ffd04a' : '#ffb070', a * (1 - t * 0.5)); ctx.lineWidth = 4 - i; ell(ctx, f.x, f.y + 8, r, r * 0.6); ctx.stroke(); }
    ctx.fillStyle = hexA('#fff4c0', a); ctx.font = '700 13px sans-serif'; ctx.textAlign = 'center';
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, r = f.r * Math.min(1, (1 - a) * 1.4) * 0.85; ctx.fillText(i % 2 ? '\u266A' : '\u266B', f.x + Math.cos(an) * r, f.y + 8 + Math.sin(an) * r * 0.6); }
  } else if (f.k === 'puffpop') {
    const r = f.r * (0.4 + 0.8 * (1 - a));
    ctx.fillStyle = hexA('#d8fff0', a * 0.5); circ(ctx, f.x, f.y, r * 0.7); ctx.fill();
    ctx.strokeStyle = hexA('#6ff0d0', a); ctx.lineWidth = 2.4; ell(ctx, f.x, f.y, r, r * 0.65); ctx.stroke();
  } else if (f.k === 'gravpop') {
    const r = f.r * (0.3 + 1.1 * (1 - a));
    ctx.fillStyle = hexA('#ff9cf0', a * 0.45); circ(ctx, f.x, f.y, r * 0.6); ctx.fill();
    ctx.strokeStyle = hexA('#b070ff', a); ctx.lineWidth = 3; ell(ctx, f.x, f.y, r, r * 0.6); ctx.stroke();
  } else if (f.k === 'mend') {
    ctx.strokeStyle = hexA('#7dffb0', a * 0.8); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.quadraticCurveTo((f.x + f.x2) / 2, Math.min(f.y, f.y2) - 30, f.x2, f.y2); ctx.stroke();
    ctx.fillStyle = hexA('#d8ffe8', a); circ(ctx, f.x2, f.y2 - 6 - (1 - a) * 12, 2.6); ctx.fill();
  } else if (f.k === 'revel') {
    ctx.strokeStyle = hexA('#ff9cf0', a * 0.8); ctx.lineWidth = 3; ell(ctx, f.x, f.y, f.r * (1.2 - a), f.r * (1.2 - a) * 0.6); ctx.stroke();
  }
}
function drawZone2(z, a) {
  if (z.k === 'tangle') { fxTangle(z, a); return; }
  if (z.k === 'moss' || z.k === 'bog') { fxMoss(z, a); return; }
  if (z.k === 'puff') { fxPuffZone(z, a); return; }   // the realm abilities and the moon pool: 05g_inkfx2.js
  if (z.k === 'fairy') { fxFairy(z, a); return; }
  if (z.k === 'grav') { fxGrav(z, a); return; }
  if (z.k === 'moonpool') { fxMoonPool(z, a); return; }
  if (z.k === 'pollen0') {
    ctx.globalAlpha = a;
    for (let i = 0; i < 6; i++) { const an = i * 1.05 + z.max + G.t * 0.4, d = z.r * 0.42; ctx.fillStyle = i % 2 ? 'rgba(255,226,110,.22)' : 'rgba(240,240,140,.18)'; circ(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.7, z.r * 0.62); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,250,200,.85)';
    for (let i = 0; i < 10; i++) { const an = i * 2.4 + G.t * (0.6 + (i % 3) * 0.3), d = z.r * (0.2 + (i % 4) * 0.2); circ(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.7 - 4, 1.5); ctx.fill(); }
    if (z.evo) { ctx.fillStyle = '#ff9cc8'; for (let i = 0; i < 4; i++) { const an = i * 1.6 + G.t; flower(ctx, z.x + Math.cos(an) * z.r * 0.5, z.y + Math.sin(an) * z.r * 0.35, 2.2, '#ff9cc8', '#fff'); } }
  } else if (z.k === 'tangle') {
    ctx.globalAlpha = a; ctx.strokeStyle = '#4a7a3a'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r * (1 - i * 0.18), z.r * 0.45 * (1 - i * 0.18), i * 0.6, 0, TAU * 0.85); ctx.stroke(); }
    ctx.fillStyle = '#ff7a8a'; for (let i = 0; i < 6; i++) { const an = i * 1.05; tri(ctx, z.x + Math.cos(an) * z.r - 2, z.y + Math.sin(an) * z.r * 0.45, z.x + Math.cos(an) * z.r, z.y + Math.sin(an) * z.r * 0.45 - 6, z.x + Math.cos(an) * z.r + 2, z.y + Math.sin(an) * z.r * 0.45); ctx.fill(); }
  } else if (z.k === 'moonpool') {
    ctx.globalAlpha = a * 0.8; ctx.fillStyle = 'rgba(150,200,255,.28)'; ell(ctx, z.x, z.y, z.r, z.r * 0.55); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,255,.5)'; ctx.lineWidth = 1.4; ell(ctx, z.x, z.y, z.r * 0.8, z.r * 0.44); ctx.stroke();
  } else if (z.k === 'puff') {
    // a lingering cloud of glowing spores
    ctx.globalAlpha = a * 0.9;
    for (let i = 0; i < 7; i++) { const an = i * 0.9 + z.max * 3 + G.t * 0.3, d = z.r * (0.25 + (i % 3) * 0.18); ctx.fillStyle = i % 2 ? 'rgba(140,240,210,.16)' : 'rgba(220,255,240,.13)'; circ(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.6, z.r * 0.42); ctx.fill(); }
    ctx.fillStyle = 'rgba(160,255,225,.85)';
    for (let i = 0; i < 12; i++) { const an = i * 2.1 + G.t * (0.4 + (i % 3) * 0.25), d = z.r * (0.15 + (i % 5) * 0.17); circ(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.6 - ((G.t * 14 + i * 9) % 20), 1.4); ctx.fill(); }
  } else if (z.k === 'fairy') {
    // a ring of little mushrooms, with glitter dancing inside
    ctx.globalAlpha = a * 0.5; ctx.fillStyle = 'rgba(255,140,220,.18)'; ell(ctx, z.x, z.y, z.r, z.r * 0.6); ctx.fill();
    ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,200,240,.55)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -G.t * 20; ell(ctx, z.x, z.y, z.r * 0.9, z.r * 0.54); ctx.stroke(); ctx.setLineDash([]);
    const n = Math.round(z.r / 9);
    for (let i = 0; i < n; i++) { const an = i * TAU / n, x = z.x + Math.cos(an) * z.r, y = z.y + Math.sin(an) * z.r * 0.6; mushroom(ctx, x, y + 3, 7, 8, i % 2 ? '#ff8ac8' : '#c070ff', '#fff'); }
    ctx.fillStyle = '#fff6c0';
    for (let i = 0; i < 10; i++) { const an = i * 0.63 + G.t * 1.6, d = z.r * (0.3 + 0.4 * ((i * 37) % 10) / 10); const tw = 0.5 + 0.5 * Math.sin(G.t * 6 + i); ctx.globalAlpha = a * tw; circ(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.6 - 8, 1.5); ctx.fill(); }
  } else if (z.k === 'moss' || z.k === 'bog') {
    // a soft patch of moss (a bog garden has flowers and roots)
    const bog = z.k === 'bog';
    ctx.globalAlpha = a * 0.85; ctx.fillStyle = bog ? 'rgba(60,110,70,.42)' : 'rgba(90,150,70,.36)'; ell(ctx, z.x, z.y, z.r, z.r * 0.6); ctx.fill();
    ctx.fillStyle = bog ? 'rgba(120,200,120,.35)' : 'rgba(160,220,110,.3)';
    for (let i = 0; i < 9; i++) { const an = i * 2.4 + z.max, d = z.r * (0.2 + (i % 4) * 0.2); ell(ctx, z.x + Math.cos(an) * d, z.y + Math.sin(an) * d * 0.6, z.r * 0.18, z.r * 0.1, an); ctx.fill(); }
    if (bog) { for (let i = 0; i < 5; i++) { const an = i * 1.26 + z.max; flower(ctx, z.x + Math.cos(an) * z.r * 0.55, z.y + Math.sin(an) * z.r * 0.33, 2.6, i % 2 ? '#ff9cc8' : '#ffe28a', '#fff6d0'); } }
    ctx.strokeStyle = bog ? 'rgba(170,240,160,.45)' : 'rgba(200,240,150,.35)'; ctx.lineWidth = 1.2; ell(ctx, z.x, z.y, z.r, z.r * 0.6); ctx.stroke();
  } else if (z.k === 'grav') {
    // a violet bloom with swirling arms pulling everything in
    const k = 1 - z.life / z.max;
    ctx.globalAlpha = a * 0.7; ctx.strokeStyle = '#b070ff'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let t = 0; t <= 1; t += 0.08) { const an = i * TAU / 4 - G.t * 3 + t * 3.2, r = z.r * (1 - t); const x = z.x + Math.cos(an) * r, y = z.y + Math.sin(an) * r * 0.6; t ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#6a2ac0'; ell(ctx, z.x, z.y, z.r * 0.5, z.r * 0.3); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = '#ff5ad8'; circ(ctx, z.x, z.y - 6, 6 + k * 5); ctx.fill(); ctx.fillStyle = '#ffd8f4'; circ(ctx, z.x - 2, z.y - 8, 2 + k * 2); ctx.fill();
    ctx.fillStyle = '#40d090'; for (const s of [-1, 1]) { ctx.save(); ctx.translate(z.x + s * 5, z.y - 2); ctx.rotate(s * 0.8); ell(ctx, 0, 0, 6, 2.4); ctx.fill(); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
}
// weather: screen-space particles for each land
const WX = { list: [], key: '', last: 0 };
function drawWeather() {
  const key = landKey(), kind = key === 'vale' ? 'dust' : LANDS[key].weather, W = View.cssW, H = View.cssH, now = performance.now() / 1000;
  const dt = Math.min(0.05, now - (WX.last || now)); WX.last = now;
  if (WX.key !== kind) { WX.key = kind; WX.list.length = 0; for (let i = 0; i < 48; i++) WX.list.push({ x: Math.random() * W, y: Math.random() * H, s: 0.5 + Math.random(), ph: Math.random() * TAU }); }
  const rain = G.rainFx > 0;
  ctx.setTransform(View.dpr, 0, 0, View.dpr, 0, 0);
  for (const q of WX.list) {
    if (kind === 'sand') { q.x += (140 + 160 * q.s) * dt; q.y += Math.sin(now * 2 + q.ph) * 12 * dt; ctx.strokeStyle = `rgba(230,196,140,${(0.18 * q.s).toFixed(3)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - 14 * q.s, q.y); ctx.stroke(); }
    else if (kind === 'ash') { q.y += (14 + 18 * q.s) * dt; q.x += Math.sin(now + q.ph) * 16 * dt; ctx.fillStyle = `rgba(190,180,176,${(0.32 * q.s).toFixed(3)})`; ctx.fillRect(q.x, q.y, 2.2 * q.s, 2.2 * q.s); if (G.storm) { ctx.fillStyle = 'rgba(255,140,60,.5)'; ctx.fillRect(q.x + 30, q.y + 20, 1.6, 1.6); } }
    else if (kind === 'snow') { q.y += (26 + 30 * q.s) * dt; q.x += Math.sin(now * 0.8 + q.ph) * 22 * dt; ctx.fillStyle = `rgba(245,250,255,${(0.55 * q.s).toFixed(3)})`; circ(ctx, q.x, q.y, 1.3 * q.s + 0.4); ctx.fill(); }
    else if (kind === 'glint') { const tw = Math.max(0, Math.sin(now * 2.5 + q.ph * 7)); if (tw > 0.85) { ctx.fillStyle = `rgba(255,255,255,${((tw - 0.85) * 5).toFixed(3)})`; star(ctx, q.x, q.y, 3 * q.s, 0.8, 4); ctx.fill(); } }
    else if (kind === 'spore') { q.y -= (8 + 10 * q.s) * dt; q.x += Math.sin(now * 0.7 + q.ph) * 10 * dt; const tw = 0.5 + 0.5 * Math.sin(now * 1.6 + q.ph * 5); ctx.fillStyle = q.ph < 2 ? `rgba(160,240,255,${(0.35 * q.s * tw).toFixed(3)})` : q.ph < 4 ? `rgba(255,220,140,${(0.32 * q.s * tw).toFixed(3)})` : `rgba(210,180,255,${(0.35 * q.s * tw).toFixed(3)})`; circ(ctx, q.x, q.y, 1.5 * q.s); ctx.fill(); }
    else if (kind === 'glitter') { q.y += (10 + 8 * q.s) * dt; q.x += Math.sin(now * 1.3 + q.ph) * 18 * dt; const tw = 0.4 + 0.6 * Math.abs(Math.sin(now * 3 + q.ph * 5)); ctx.fillStyle = q.ph < 2 ? `rgba(255,170,230,${(0.6 * q.s * tw).toFixed(3)})` : q.ph < 4 ? `rgba(200,170,255,${(0.55 * q.s * tw).toFixed(3)})` : `rgba(255,240,180,${(0.6 * q.s * tw).toFixed(3)})`; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(now + q.ph); ctx.fillRect(-1.6 * q.s, -0.5, 3.2 * q.s, 1); ctx.fillRect(-0.5, -1.6 * q.s, 1, 3.2 * q.s); ctx.restore(); }
    else if (kind === 'motes') { q.y -= (5 + 6 * q.s) * dt; q.x += Math.cos(now * 0.5 + q.ph) * 8 * dt; const tw = 0.5 + 0.5 * Math.sin(now * 1.2 + q.ph * 4), r = 2 + 2.6 * q.s; ctx.strokeStyle = q.ph < 3 ? `rgba(120,240,255,${(0.35 * tw).toFixed(3)})` : `rgba(255,110,220,${(0.32 * tw).toFixed(3)})`; ctx.lineWidth = 0.9; circ(ctx, q.x, q.y, r); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${(0.25 * tw).toFixed(3)})`; circ(ctx, q.x - r * 0.35, q.y - r * 0.35, r * 0.25); ctx.fill(); }
    else if (kind === 'notes') { q.y -= (9 + 7 * q.s) * dt; q.x += Math.sin(now * 0.9 + q.ph) * 6 * dt; const tw = Math.max(0, Math.sin(now * 0.8 + q.ph * 3)); if (q.ph < 2.6) { ctx.fillStyle = `rgba(255,210,120,${(0.4 * tw * q.s).toFixed(3)})`; ctx.font = `700 ${Math.round(8 + 5 * q.s)}px sans-serif`; ctx.fillText(q.ph < 1.3 ? '\u266A' : '\u266B', q.x, q.y); } else { ctx.fillStyle = `rgba(240,200,160,${(0.22 * q.s).toFixed(3)})`; ctx.fillRect(q.x, q.y, 1.4 * q.s, 1.4 * q.s); } }
    else if (kind === 'dust') { q.x += 12 * q.s * dt; q.y -= 5 * dt; ctx.fillStyle = `rgba(220,210,170,${(0.12 * q.s).toFixed(3)})`; circ(ctx, q.x, q.y, 1.2 * q.s); ctx.fill(); }
    if (q.x > W + 20) q.x = -20; if (q.x < -20) q.x = W + 20; if (q.y > H + 20) q.y = -20; if (q.y < -20) q.y = H + 20;
  }
  if (rain) {
    ctx.strokeStyle = 'rgba(170,210,255,.35)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 60; i++) { const x = (i * 97.3 + now * 60) % W, y = (i * 53.1 + now * 520) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); ctx.stroke(); }
  }
}
function drawFog() {
  if (!G.wcMod || !G.wcMod.fog || G.state !== 'play') return;
  const W = cv.width, H = cv.height, px = (G.player.x - G.cam.x) * RK + W / 2, py = (G.player.y - G.cam.y) * RK + H / 2, k = RK;
  const gr = ctx.createRadialGradient(px, py, 110 * k, px, py, 330 * k);
  gr.addColorStop(0, 'rgba(14,10,24,0)'); gr.addColorStop(1, 'rgba(14,10,24,.9)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
}
function drawWildHud(W, H, hs, y) {
  const w = G.wc;
  if (w) {
    const c = WILDCARDS[w.id], left = c.dur ? Math.max(0, w.end - G.t) : 0, bw = Math.min(W * 0.5, 240 * hs);
    let label = c.name;
    if (w.id === 'goldgloom') label += ' · ' + G.enemies.filter((e) => e.gold && !e.dead).length + ' left';
    if (w.id === 'ancient') label += ' · slay it in the grove';
    if (w.id === 'hunt') label += ' · keep your animals safe';
    if ((w.id === 'nest' || w.id === 'menders') && w.s.ids) label += ' · ' + G.enemies.filter((e) => !e.dead && w.s.ids.includes(e.id)).length + ' left';
    if (w.id === 'festival') label += ' · ' + (w.s.n || 0) + '/6 caught';
    if (w.id === 'blazer') label += ' · ' + (w.s.n || 0) + '/4 loops';
    if (w.id === 'perfect') label += ' · ' + (w.s.n || 0) + '/2 perfect';
    ctx.fillStyle = 'rgba(8,10,22,.78)'; rrect(ctx, W / 2 - bw / 2 - 8 * hs, y - 14 * hs, bw + 16 * hs, 30 * hs, 8 * hs); ctx.fill();
    ctx.strokeStyle = hexA(c.col, 0.8); ctx.lineWidth = 1.5; rrect(ctx, W / 2 - bw / 2 - 8 * hs, y - 14 * hs, bw + 16 * hs, 30 * hs, 8 * hs); ctx.stroke();
    ctx.drawImage(SPR.icons['wc_' + w.id], W / 2 - bw / 2 - 4 * hs, y - 12 * hs, 22 * hs, 22 * hs);
    hudText(label, W / 2 + 10 * hs, y - 1 * hs, 12 * hs, c.col, 'center', 700);
    if (c.dur) { ctx.fillStyle = hexA(c.col, 0.85); rrect(ctx, W / 2 - bw / 2 + 22 * hs, y + 8 * hs, Math.max(2, (bw - 26 * hs) * left / c.dur), 4 * hs, 2 * hs); ctx.fill(); }
  }
  // point to a wild stone that is off screen
  const p = G.player;
  for (const s of G.stones) {
    if (s.used || inView(s.x, s.y, -30)) continue;
    const a = Math.atan2(s.y - p.y, s.x - p.x), rx = W / 2 - 34 * hs, ry = H / 2 - 44 * hs;
    const t = Math.min(rx / Math.abs(Math.cos(a) || 1e-6), ry / Math.abs(Math.sin(a) || 1e-6)), x = W / 2 + Math.cos(a) * t, yy = H / 2 + Math.sin(a) * t;
    ctx.save(); ctx.translate(x, yy);
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(G.t * 5);
    ctx.drawImage(SPR.icons.stoneico, -14 * hs, -14 * hs, 28 * hs, 28 * hs);
    ctx.rotate(a); ctx.fillStyle = '#ffe28a'; tri(ctx, 22 * hs, 0, 14 * hs, -6 * hs, 14 * hs, 6 * hs); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
    break;
  }
}
