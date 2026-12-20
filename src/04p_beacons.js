// ---------- beacons: a soft pillar of light over the things worth running to ----------
// Chests, bells, lanterns, the rare Heartseed, wild stones and a lost rare friend each get a column of light that rises
// above the trees, a pulsing ring at its foot and a few sparks drifting up it, so you can spot them across a busy forest.
const BEAM_SPR = {};
function beamSprite(col) {
  if (BEAM_SPR[col]) return BEAM_SPR[col];
  const w = 32, h = 256, cv = mkCanvas(w, h), c = cv.getContext('2d');
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
  for (let y = 0; y < h; y++) {
    const v = y / h, a = Math.pow(v, 1.6) * (0.25 + 0.75 * Math.min(1, (1 - v) * 14 + 0.25));   // fades out toward the top
    const lg = c.createLinearGradient(0, 0, w, 0);
    lg.addColorStop(0, `rgba(${r},${g},${b},0)`); lg.addColorStop(0.3, `rgba(${r},${g},${b},${(a * 0.45).toFixed(3)})`);
    lg.addColorStop(0.5, `rgba(255,255,255,${(a * 0.7).toFixed(3)})`);
    lg.addColorStop(0.7, `rgba(${r},${g},${b},${(a * 0.45).toFixed(3)})`); lg.addColorStop(1, `rgba(${r},${g},${b},0)`);
    c.fillStyle = lg; c.fillRect(0, y, w, 1);
  }
  BEAM_SPR[col] = cv;
  return cv;
}
// one beacon; a fades it in and out, s scales its height and width
function beacon(x, y, col, s, a, ph) {
  if (a <= 0.01 || !inView(x, y - 120 * s, 150 * s)) return;
  const p = G.player, near = Math.hypot(p.x - x, p.y - y), k = a * (0.45 + 0.55 * Math.min(1, near / 160)) * (0.86 + 0.14 * Math.sin(G.t * 2.4 + ph));
  const h = 240 * s, w = 26 * s;
  ctx.globalAlpha = k; ctx.drawImage(beamSprite(col), x - w / 2, y - h, w, h);
  // a ring at its foot, swelling outward
  const u = (G.t * 0.7 + ph) % 1;
  ctx.globalAlpha = k * (1 - u) * 0.8; ctx.strokeStyle = col; ctx.lineWidth = 2; ell(ctx, x, y, 12 + u * 26 * s, (12 + u * 26 * s) * 0.38); ctx.stroke();
  ctx.globalAlpha = 1;
  // sparks drifting up the beam
  for (let i = 0; i < 3; i++) {
    const v = (G.t * 0.32 + i / 3 + ph * 0.1) % 1, sx = x + Math.sin(G.t * 2 + i * 2.1 + ph) * w * 0.18;
    glowAt(col, sx, y - 8 - v * h * 0.8, 7 * s, k * Math.sin(Math.PI * v) * 0.9);
  }
}
const BEACON_COL = { chest: '#ffd36a', bell: '#9fd4ff', lantern: '#9fd4ff', seed: '#ff9ad6', stone: '#ffe28a', friend: '#ff9ad6' };
function drawBeacons() {
  for (const k of G.picks) {
    if (k.k !== 'chest' && k.k !== 'bell' && k.k !== 'lantern') continue;
    const a = Math.min(1, (G.t - (k.born || 0)) / 0.5) * (k.mag ? 0.35 : 1);
    beacon(k.x, k.y + 6, BEACON_COL[k.k], k.k === 'chest' ? (k.big ? 1.25 : 1.05) : 0.8, a, k.ph || 0);
  }
  const P = rareSeedLive();
  if (P) { const left = 55 - (G.t - P.t0); beacon(P.x, P.y, BEACON_COL.seed, 1.15, left < 10 ? 0.55 + 0.45 * Math.sin(G.t * 12) : 1, 1.3); }
  for (const s of G.stones) if (!s.used) beacon(s.x, s.y, BEACON_COL.stone, 1, Math.min(1, (G.t - s.born) / 0.6) * (s.queued ? 1.2 : 1), s.x * 0.01);
  if (G.fam && !G.fam.caught) beacon(G.fam.x, G.fam.y, '#b98cff', 1.2, Math.min(1, (G.t - G.fam.born) / 0.6), 0.7);
  const fr = G.run && G.run.fr && G.run.fr.ref;
  if (fr && fr.lost && fr.state !== 'carried' && G.wild.includes(fr)) beacon(fr.x, fr.y, BEACON_COL.friend, 1.1, 1, 2.2);
}
