// ---------- The Moonwell glade, redone (Dec 19, 2026) ----------
// Ben: "Can we redo the area you enter the moonwell? I feel like the pond almost looks like the moonwell and it confuses
// me every time I go to the moonwell. I think it should be the most standout feature in that area and have clear pathing
// to it." Before: the Moonwell was a small dark ring of stones (104 x 66) beside a bright blue lily pond twice its size,
// and the flagstones stopped between the two.
// Now: the pond and its dock are gone. The Moonwell is the water: a wide pool of glowing violet-blue inside a rim of
// fitted stone, with a crescent moon gate standing behind it (two lanterns hang from its horns), a standing stone either
// side, steps down at the front, and light that moves (ripples, a moonbeam, motes rising). A wide flagstone way runs
// straight in from the lantern path between pairs of stone lanterns to a round paved court at the foot of the steps.
// The memory stone (it had no drawing at all: only its name showed) is a carved stone on the far side of the court,
// on a short path of its own. Nothing else in the glade is blue or moon-shaped: the moon dial is gone from here.
const MW_POOL = { cy: -41, rx: 68, ry: 28 };   // the water, in the landmark's own units (0,0 is the front of the rim at its base)
HUB_DRAW.well = [236, 176, (c) => {
  const ST = '#aaa4c6', STD = '#8c85aa', STL = '#c7c1e0';
  ikBlob(c, 0, 3, 98, 13);
  // behind the pool: the moon gate, a crescent of pale stone with its horns up
  const gate = (c) => { c.arc(0, -124, 60, -0.42, Math.PI + 0.42, false); c.arc(0, -141, 52, Math.PI + 0.12, -0.12, true); c.closePath(); };
  ikInk(c, ST, gate, 2.2);
  ikFlat(c, STD, (c) => { c.arc(0, -124, 59, 0.32, Math.PI - 0.32, false); c.arc(0, -129, 56, Math.PI - 0.36, 0.36, true); c.closePath(); });
  ikFlat(c, STL, (c) => { c.arc(0, -141, 53.4, 0.5, Math.PI - 0.5, false); c.arc(0, -139, 53, Math.PI - 0.52, 0.52, true); c.closePath(); });
  ikHatch(c, [[-46, -104, -41, -98], [-38, -92, -32, -88], [40, -100, 46, -106], [30, -88, 35, -93], [-8, -72, -2, -70], [10, -71, 16, -73]]);
  // the phases of the moon, cut into the gate and filled with pale gold
  for (const [deg, ph] of [[90, 2], [58, 1], [122, -1], [30, 0], [150, 0]]) { const a = deg * Math.PI / 180, x = Math.cos(a) * 56, y = -132 + Math.sin(a) * 56;
    if (ph === 2) { ikGlow(c, x, y, 13, '255,236,170', 0.5); ikInk(c, '#ffe9a0', (c) => c.arc(x, y, 4.6, 0, TAU), 1.2); }
    else if (ph) { c.save(); c.translate(x, y); c.scale(ph, 1); ikMoon(c, 0, 0, 4.2, '#ffe9a0', 1.1); c.restore(); }
    else ikFlat(c, '#ffe9a0', (c) => c.arc(x, y, 1.6, 0, TAU)); }
  ikInk(c, '#58b05a', (c) => { c.moveTo(-57, -132); c.quadraticCurveTo(-62, -146, -53, -149); c.quadraticCurveTo(-50, -144, -52, -140); c.quadraticCurveTo(-49, -136, -52, -130); c.closePath(); }, 1.3);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 53, -147); c.lineTo(s * 53, -138); c.strokeStyle = IK_INK; c.lineWidth = 1.2; c.stroke(); ikLantern(c, s * 53, -138, s * 0.05, 0.5, 1.05); }
  // a standing stone either side, each with a small moon
  for (const s of [-1, 1]) { const x = s * 104;
    ikBlob(c, x, 0, 13, 4);
    ikInk(c, ST, (c) => { c.moveTo(x - 10, -2); c.quadraticCurveTo(x - 13, -36, x - 3, -52); c.quadraticCurveTo(x + 7, -56, x + 11, -36); c.lineTo(x + 10, -2); c.closePath(); }, 2);
    ikFlat(c, STL, (c) => { c.moveTo(x - 6, -10); c.quadraticCurveTo(x - 8, -36, x - 1, -50); c.quadraticCurveTo(x - 3, -32, x - 2, -8); c.closePath(); });
    c.save(); c.translate(x + 2, -30); c.scale(s, 1); ikMoon(c, 0, 0, 4.4, '#ffe9a0', 1.1); c.restore();
    ikHatch(c, [[x + 4, -14, x + 7, -10], [x + 5, -44, x + 8, -40]]); ikTuft(c, x - s * 12, 2, 4); }
  // the pool: a low wall of fitted stone, a flat rim, the water
  ikInk(c, STD, (c) => c.ellipse(0, -33, 82, 37, 0, 0, TAU), 2.2);
  ikInk(c, ST, (c) => c.ellipse(0, -40, 82, 37, 0, 0, TAU), 2);
  c.strokeStyle = 'rgba(42,22,48,.5)'; c.lineWidth = 1.1; c.beginPath();
  for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU; c.moveTo(Math.cos(a) * 69.5, -41 + Math.sin(a) * 29.5); c.lineTo(Math.cos(a) * 81, -40 + Math.sin(a) * 36); }
  for (const x of [-66, -44, -22, 0, 22, 44, 66]) { const yy = 37 * Math.sqrt(1 - (x / 82) * (x / 82)); c.moveTo(x, -40 + yy + 1.6); c.lineTo(x, -33 + yy - 1.4); }
  c.stroke();
  ikFlat(c, 'rgba(255,255,255,.2)', (c) => { c.ellipse(0, -40, 79, 34.6, 0, Math.PI * 1.08, Math.PI * 1.92); c.ellipse(0, -39, 74, 31, 0, Math.PI * 1.92, Math.PI * 1.08, true); c.closePath(); });
  ikInk(c, '#27337f', (c) => c.ellipse(0, MW_POOL.cy, MW_POOL.rx, MW_POOL.ry, 0, 0, TAU), 1.9);
  ikFlat(c, '#3d4fc0', (c) => c.ellipse(0, -39.5, 57, 22, 0, 0, TAU));
  ikFlat(c, '#6f86ee', (c) => c.ellipse(0, -38.6, 42, 15.4, 0, 0, TAU));
  ikFlat(c, '#aabaff', (c) => c.ellipse(0, -38, 26, 9, 0, 0, TAU));
  ikGlow(c, 0, -40, 36, '255,246,214', 0.6); ikMoon(c, -1.5, -40, 12.5, '#fff6d0', 1.5);
  for (const [x, y, r] of [[-42, -45, 1.4], [38, -49, 1.2], [30, -29, 1.5], [-30, -28, 1.2], [50, -38, 1.1], [-52, -36, 1]]) ikFlat(c, '#eef2ff', (c) => c.arc(x, y, r, 0, TAU));
  // two steps down at the front, where the path arrives
  ikInk(c, STL, (c) => c.roundRect(-25, -3, 50, 7, 2.5), 1.8); ikInk(c, ST, (c) => c.roundRect(-19, 3.5, 38, 6.5, 2.5), 1.8);
  for (const s of [-1, 1]) { c.save(); c.translate(s * 50, -12 + 20); c.scale(s, 1); ikMoon(c, 0, -22, 3.6, '#ffe9a0', 1); c.restore(); }
  ikFlower(c, -78, 4, 2.4, '#c9b4ff'); ikFlower(c, 84, 5, 2.2, '#fff1d6'); ikFlower(c, 74, 2, 2.4, '#c9b4ff'); ikTuft(c, -64, 5, 4); ikTuft(c, 60, 6, 4);
  ikMoth(c, -74, -96, 1, -0.3); ikMoth(c, 80, -78, 0.9, 0.4);
  // moonlight from the water over everything; cool violet away from it
  c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(64,34,128,.13)'; c.fillRect(-400, -400, 800, 800);
  const g = c.createRadialGradient(0, -44, 6, 0, -44, 150); g.addColorStop(0, 'rgba(206,216,255,.4)'); g.addColorStop(0.55, 'rgba(190,180,255,.12)'); g.addColorStop(1, 'rgba(190,180,255,0)'); c.fillStyle = g; c.fillRect(-400, -400, 800, 800); c.restore();
}];
// the memory stone: a carved slab with the moon's phases down its face
HUB_DRAW.wellmem = [66, 84, (c) => {
  ikBlob(c, 0, 2, 24, 6);
  ikInk(c, '#aaa4c6', (c) => { c.moveTo(-17, 0); c.lineTo(-19, -46); c.quadraticCurveTo(-18, -68, 0, -70); c.quadraticCurveTo(18, -68, 19, -46); c.lineTo(17, 0); c.closePath(); }, 2);
  ikFlat(c, '#c7c1e0', (c) => { c.moveTo(-13, -6); c.lineTo(-15, -46); c.quadraticCurveTo(-14, -62, -4, -66); c.quadraticCurveTo(-10, -56, -10, -44); c.lineTo(-9, -6); c.closePath(); });
  ikGlow(c, 1, -38, 30, '255,232,160', 0.42);
  [[-58, 0], [-47, 1], [-36, 2], [-25, 3], [-14, 4]].forEach(([y, ph]) => { const x = 2;
    if (ph === 2) ikInk(c, '#ffe9a0', (c) => c.arc(x, y, 3.8, 0, TAU), 1.1);
    else if (ph === 0 || ph === 4) { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.strokeStyle = '#ffe9a0'; c.lineWidth = 1.3; c.stroke(); }
    else { c.save(); c.translate(x, y); c.scale(ph === 1 ? 1 : -1, 1); ikMoon(c, 0, 0, 3.8, '#ffe9a0', 1); c.restore(); } });
  ikInk(c, '#58b05a', (c) => { c.moveTo(-18, -58); c.quadraticCurveTo(-8, -78, 14, -66); c.quadraticCurveTo(9, -66, 6, -69); c.quadraticCurveTo(1, -64, -4, -68); c.quadraticCurveTo(-10, -62, -18, -58); }, 1.5);
  ikHatch(c, [[10, -20, 14, -15], [11, -40, 15, -36], [-4, -6, 0, -3]]);
  ikInk(c, '#8d86a8', (c) => c.roundRect(-30, -6, 11, 7, 2), 1.4); ikLantern(c, -24.5, -22, 0.04, 0.5, 0.95);
  ikFlower(c, 24, 4, 2.4, '#c9b4ff'); ikFlower(c, 30, 2, 2, '#fff1d6'); ikTuft(c, -12, 5, 3.6);
  ikBake(c, 1, -38, 70, 0.3);
}];
delete INK_OUTLINE.well; delete INK_OUTLINE.wellmem;   // drawn by hand with their own line
// the glade's ground and dressing
IK_AREA_CFG.well = function (A, R, T) {
  const a = Math.atan2(-A.y, -A.x), court = [A.x, A.y + 30], to = [A.x - 74, A.y + 40], way = ikWayIn(A, R, to, 6), M = [A.x + 134, A.y + 62];
  way.bare = 1;   // Ben, Dec 19: no paving past the lanterns; the lantern pairs and the court mark the way
  return { seed: 410, wash: '74,122,126', mix: 'water', skip: [a], nC: [0, 5, 9, 13],
    feats: T === 1 ? ['boulder'] : T === 2 ? ['boulder', 'logseat', 'pampas'] : ['boulder', 'logseat', 'pampas', 'teatable', 'shroomring'],
    tracks: [way, { w: 1, pts: [[A.x + 66, A.y + 44], [A.x + 96, A.y + 70], [M[0] + 2, M[1] + 22]] }],
    fixed: [[A.x, A.y - 56, 114], [court[0], court[1], 86], [M[0], M[1], 36]],
    place({ put, claim }) {
      // pairs of stone lanterns down the way in: the line of lights is what you follow (no bench or pot here: Ben, Dec 19)
      const e = way.pts[0], dx = to[0] - e[0], dy = to[1] - e[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      for (let d = 84; d < len - 16; d += 56) for (const s of [-1, 1]) { const x = to[0] - ux * d - uy * s * 31, y = to[1] - uy * d + ux * s * 31; put('slantern', x, y, { k: 0.92 }); claim(x, y, 14); }
      // reeds and pampas behind the water, nothing in front of it
      put('pampas', A.x - 132, A.y - 92); put('pampas', A.x + 134, A.y - 88, { f: -1, k: 0.9 }); put('reeds', A.x - 150, A.y - 44); put('reeds', A.x + 152, A.y - 36, { k: 0.9 }); put('fern', A.x - 122, A.y - 60); put('fern', A.x + 124, A.y - 58, { f: -1 });
      for (const [x, y] of [[-132, -92], [134, -88], [-150, -44], [152, -36]]) claim(A.x + x, A.y + y, 16);
      if (T >= 2) { put('jarpost', A.x - 160, A.y + 104, { v: 1 }); claim(A.x - 160, A.y + 104, 10); put('jarpost', A.x + 168, A.y + 96, { f: -1 }); claim(A.x + 168, A.y + 96, 10); }
      if (T >= 3) { put('banner', A.x - 92, A.y + 66, { v: 0, k: 0.85 }); put('banner', A.x + 92, A.y + 70, { v: 1, k: 0.85 }); claim(A.x - 92, A.y + 66, 10); claim(A.x + 92, A.y + 70, 10); put('slantern', M[0] + 40, M[1] + 8, { k: 0.85 }); claim(M[0] + 40, M[1] + 8, 12); }
    },
    paint(c) {
      // moonlight lying on the grass round the well
      ikFlat(c, 'rgba(196,186,255,.10)', (c) => c.ellipse(A.x, A.y - 26, 176, 104, 0, 0, TAU)); ikFlat(c, 'rgba(206,214,255,.10)', (c) => c.ellipse(A.x, A.y - 20, 128, 72, 0, 0, TAU));
      // the court at the foot of the steps: a round of paving with a crescent set into it
      const cx = court[0], cy = court[1];
      ikInk(c, '#8d88a6', (c) => c.ellipse(cx, cy, 80, 31, 0, 0, TAU), 2);
      ikFlat(c, '#a39ebc', (c) => c.ellipse(cx, cy - 1, 76, 28.6, 0, 0, TAU));
      ikFlat(c, '#b4afca', (c) => c.ellipse(cx, cy - 1, 46, 17, 0, 0, TAU));
      c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(cx, cy - 1, 46, 17, 0, 0, TAU);
      for (let i = 0; i < 14; i++) { const b = (i + 0.5) / 14 * TAU; c.moveTo(cx + Math.cos(b) * 47, cy - 1 + Math.sin(b) * 17.4); c.lineTo(cx + Math.cos(b) * 75, cy - 1 + Math.sin(b) * 28); }
      for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + 0.3; c.moveTo(cx + Math.cos(b) * 20, cy - 1 + Math.sin(b) * 7.4); c.lineTo(cx + Math.cos(b) * 45, cy - 1 + Math.sin(b) * 16.6); }
      c.stroke();
      c.save(); c.translate(cx, cy - 1); c.scale(1, 0.42); ikMoon(c, -1, 0, 13, '#e2dcf6', 1.2); c.restore();
      ikFlat(c, 'rgba(255,255,255,.14)', (c) => c.ellipse(cx - 30, cy - 12, 24, 5, -0.1, 0, TAU));
    } };
};
// you walk round the water, not through it
function wellBlock(o) {
  const W = LANDMARKS[MW_IX], dx = o.x - W.x, dy = o.y - (W.y + MW_POOL.cy + 4), rx = MW_POOL.rx + 12, ry = MW_POOL.ry + 9, d = Math.hypot(dx / rx, dy / ry);
  if (d >= 1 || !areaOpen('well')) return false;
  if (d < 0.01) { o.y = W.y + MW_POOL.cy + 4 + ry; return true; }
  o.x = W.x + dx / d; o.y = W.y + MW_POOL.cy + 4 + dy / d; return true;
}
const MW_IX = LANDMARKS.findIndex((m) => m.id === 'well');
// the water is alive: slow ripples, a soft beam of moonlight between the gate's horns, motes rising out of it.
// Drawn in the landmark's own frame, right after its sprite. Every mote is placed from its number (no rnd()).
function drawWellFx(c, t, a) {
  const P = MW_POOL;
  c.globalAlpha = a * (0.16 + 0.07 * Math.sin(t * 1.3));
  const g = c.createRadialGradient(0, P.cy, 2, 0, P.cy, P.rx); g.addColorStop(0, 'rgba(240,244,255,1)'); g.addColorStop(1, 'rgba(160,170,255,0)');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, P.cy, P.rx - 3, P.ry - 2, 0, 0, TAU); c.fill();
  c.lineWidth = 1.2; c.strokeStyle = '#eef0ff';
  for (let i = 0; i < 2; i++) { const ph = (t * 0.16 + i * 0.5) % 1, r = 9 + ph * 50; c.globalAlpha = a * (1 - ph) * 0.5; c.beginPath(); c.ellipse(0, P.cy, r, r * 0.41, 0, 0, TAU); c.stroke(); }
  // the beam: widest at the water, gone by the top of the gate
  const b = c.createLinearGradient(0, P.cy, 0, P.cy - 128); b.addColorStop(0, 'rgba(214,220,255,.30)'); b.addColorStop(0.6, 'rgba(200,190,255,.10)'); b.addColorStop(1, 'rgba(200,190,255,0)');
  c.globalAlpha = a * (0.8 + 0.2 * Math.sin(t * 0.9)); c.fillStyle = b; c.beginPath(); c.moveTo(-40, P.cy); c.lineTo(-26, P.cy - 128); c.lineTo(26, P.cy - 128); c.lineTo(40, P.cy); c.closePath(); c.fill();
  for (let i = 0; i < 10; i++) { const ph = (t * 0.11 + i * 0.137) % 1, x = Math.sin(i * 2.4) * 44 * (1 - ph * 0.45) + Math.sin(t * 0.8 + i) * 4, y = P.cy - 4 - ph * 116, r = 1.1 + (i % 3) * 0.55;
    c.globalAlpha = a * Math.sin(ph * Math.PI) * 0.9; c.fillStyle = i % 3 ? '#f1ecff' : '#ffe9a0'; c.beginPath(); c.moveTo(x, y - r * 2); c.lineTo(x + r * 0.6, y - r * 0.6); c.lineTo(x + r * 2, y); c.lineTo(x + r * 0.6, y + r * 0.6); c.lineTo(x, y + r * 2); c.lineTo(x - r * 0.6, y + r * 0.6); c.lineTo(x - r * 2, y); c.lineTo(x - r * 0.6, y - r * 0.6); c.closePath(); c.fill(); }
  c.globalAlpha = 1;
}
