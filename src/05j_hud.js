// ---------- HUD: a clearer health bar and a mini map (Dec 12, 2026) ----------
// Ben: "I would like a small mini map so you can see what areas of your forest have totems with low health, and an HP bar
// that is more visible."
// Health: a wide ink-framed bar beside the level at the top left, with the number on it, a pale ghost that trails the
// damage just taken, and a pulse when low. The small bar under the fox is bigger and framed too.
// Mini map: the whole land at the top right, under the counters: the gloom wall, every pocket of light, your groves,
// and each totem as a pin coloured by its health (gold, orange below 60%, red and ringing below 35% or while it is being
// bitten). Also on it: the fox, bosses, chests, Wild Stones, a lost friend, a shadow familiar and the rare Heartseed.
const MM = { cv: null, t: -9, k: 0, w: 0, h: 0, sig: '', ex: 0, ey: 0 };
function hpCol(f) { return f > 0.5 ? ['#5fd08a', '#b6f5c8'] : f > 0.25 ? ['#ffc94a', '#ffe9a8'] : ['#ff5f6d', '#ffc0c6']; }
function drawHpHud(x, y, hs) {
  const p = G.player, S = G.stats, f = clamp(p.hp / S.maxHp, 0, 1), w = Math.min(176 * hs, View.cssW * 0.24), h = 13 * hs;
  if (p.hpGhost == null || p.hpGhost < f) p.hpGhost = f; else p.hpGhost += (f - p.hpGhost) * 0.06;   // the ghost drains slowly after a hit
  const low = f < 0.3 && G.state === 'play', pu = low ? 0.5 + 0.5 * Math.sin(performance.now() / 130) : 0, [col, hi] = hpCol(f);
  if (low) { ctx.fillStyle = `rgba(255,70,90,${0.25 + 0.3 * pu})`; rrect(ctx, x - 5, y - 5, w + 10, h + 10, h * 0.5 + 5); ctx.fill(); }
  ikBar(x, y, w, h, p.hpGhost, '#fff3dc', '#ffffff', '#3a2244');
  const fw = w * f; if (fw > 1) { ctx.save(); rrect(ctx, x, y, w, h, h * 0.5); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, fw, h); ctx.fillStyle = hi; ctx.fillRect(x, y, fw, h * 0.34); ctx.fillStyle = 'rgba(42,22,48,.5)'; ctx.fillRect(x + fw - 1.2, y, 1.2, h); ctx.restore(); }
  if (p.hurt > 0) { ctx.globalAlpha = Math.min(1, p.hurt * 4) * 0.6; ctx.fillStyle = '#fff'; rrect(ctx, x, y, w, h, h * 0.5); ctx.fill(); ctx.globalAlpha = 1; }
  // a heart on its left end, and the number
  const hx = x - 2 * hs, hy = y + h / 2, r = 8.5 * hs * (1 + 0.12 * pu);
  ctx.beginPath(); ctx.moveTo(hx, hy + r * 0.86); ctx.bezierCurveTo(hx - r * 1.5, hy - r * 0.2, hx - r * 0.72, hy - r * 1.14, hx, hy - r * 0.42); ctx.bezierCurveTo(hx + r * 0.72, hy - r * 1.14, hx + r * 1.5, hy - r * 0.2, hx, hy + r * 0.86); ctx.closePath();
  ctx.fillStyle = low ? '#ff5f6d' : '#ff7f96'; ctx.fill(); ctx.strokeStyle = IK_INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(hx - r * 0.38, hy - r * 0.32, r * 0.2, r * 0.13, -0.6, 0, TAU); ctx.fill();
  hudText(Math.max(0, Math.ceil(p.hp)) + ' / ' + Math.round(S.maxHp), x + w / 2 + 3 * hs, y + h / 2 + 0.5, 10.5 * hs, '#fff8ea', 'center', 700);
  return w;
}
// the bar under the fox: a little bigger, in an ink frame
function drawHpUnder(p) {
  const f = clamp(p.hp / G.stats.maxHp, 0, 1), bw = 38, bx = p.x - bw / 2, by = p.y + 15, [col, hi] = hpCol(f);
  ctx.fillStyle = IK_INK; rrect(ctx, bx - 1.6, by - 1.6, bw + 3.2, 8.2, 4.1); ctx.fill();
  ctx.fillStyle = '#3a2244'; rrect(ctx, bx, by, bw, 5, 2.5); ctx.fill();
  if (f > 0) { ctx.fillStyle = col; rrect(ctx, bx, by, Math.max(2, bw * f), 5, 2.5); ctx.fill(); ctx.fillStyle = hi; rrect(ctx, bx + 1, by + 0.6, Math.max(1, bw * f - 2), 1.5, 0.75); ctx.fill(); }
}
function totemState(t) { const f = t.hp / t.max; return t.dead ? 'dead' : f < 0.35 ? 'low' : f < 0.6 || G.t - t.hurtT < 1.5 ? 'hurt' : 'ok'; }
function mmLayer(mw, mh, k, dpr) {   // the slow part, redrawn twice a second: wall, light, groves
  const cv = MM.cv || (MM.cv = document.createElement('canvas')), W = Math.ceil(mw * dpr), H = Math.ceil(mh * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'), A = G.area; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  c.setTransform(dpr * k, 0, 0, dpr * k, W / 2, H / 2);
  c.beginPath(); c.ellipse(0, 0, A.rx, A.ry, 0, 0, TAU); c.fillStyle = '#231638'; c.fill();   // the land, under gloom
  c.save(); c.clip();
  c.fillStyle = '#6a5a52'; for (const q of pockets()) { c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); }   // lit ground
  for (const g of G.groves) {   // groves, greener as they grow; a withering one is brown
    c.fillStyle = g.wither ? '#8a6a3c' : g.stage >= 3 ? '#4fc86a' : g.stage >= 1 ? '#69c070' : '#8fcf86';
    for (const poly of g.polys) { c.beginPath(); for (let i = 0; i < poly.length; i++) c[i ? 'lineTo' : 'moveTo'](poly[i].x, poly[i].y); c.closePath(); c.fill(); }
  }
  c.restore();
  c.beginPath(); c.ellipse(0, 0, A.rx, A.ry, 0, 0, TAU); c.strokeStyle = '#b79cff'; c.lineWidth = 1.4 / k; c.setLineDash([5 / k, 4 / k]); c.stroke(); c.setLineDash([]);
}
function drawMiniMap(W, H, hs, y) {
  if (!G.area || G.arena || Save.d.set.mapOff) return null;
  const A = G.area, mw = Math.round(Math.min(132 * hs, W * 0.22)), mh = Math.round(mw * 0.72), x = W - View.sar - 10 * hs - mw;
  y = Math.max(y, (View.pauseB || 0) + 8 * hs);   // under the pause button
  // the map shows the ground you have lit (never less than 560 px across the middle, never more than the land), so a young forest is not a speck
  let ex = 560, ey = 400; for (const q of pockets()) { ex = Math.max(ex, Math.abs(q.x) + q.r + 70); ey = Math.max(ey, Math.abs(q.y) + q.r + 70); }
  ex = Math.max(ex, Math.abs(G.player.x) + 90, ey / 0.72); ey = Math.max(ey, Math.abs(G.player.y) + 90, ex * 0.72); ex = Math.min(ex, A.rx + 30); ey = Math.min(ey, A.ry + 30);
  if (!(MM.ex > 0) || G.t < MM.t) { MM.ex = ex; MM.ey = ey; } else { MM.ex += (ex - MM.ex) * 0.06; MM.ey += (ey - MM.ey) * 0.06; }
  const k = Math.min((mw - 6) / (MM.ex * 2), (mh - 6) / (MM.ey * 2));
  const dpr = View.dpr || window.devicePixelRatio || 1, sig = mw + '|' + mh + '|' + k.toFixed(4);
  if (G.t - MM.t > 0.5 || G.t < MM.t || sig !== MM.sig) { MM.t = G.t; MM.sig = sig; mmLayer(mw, mh, k, Math.min(3, dpr)); }
  ctx.fillStyle = IK_INK; rrect(ctx, x - 2.5, y - 2.5, mw + 5, mh + 5, 9 * hs); ctx.fill();
  ctx.fillStyle = 'rgba(16,9,28,.82)'; rrect(ctx, x, y, mw, mh, 7 * hs); ctx.fill();
  ctx.save(); rrect(ctx, x, y, mw, mh, 7 * hs); ctx.clip();
  ctx.drawImage(MM.cv, x, y, mw, mh);
  const cx = x + mw / 2, cy = y + mh / 2, px = (wx) => cx + wx * k, py = (wy) => cy + wy * k, t = performance.now() / 1000;
  const dot = (wx, wy, r, col, ring) => { ctx.beginPath(); ctx.arc(px(wx), py(wy), r, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ring || IK_INK; ctx.lineWidth = 1; ctx.stroke(); };
  // what the screen shows now
  const vw = View.cssW * (View.dpr || 1) / (RK || 1), vh = View.cssH * (View.dpr || 1) / (RK || 1);
  ctx.strokeStyle = 'rgba(255,243,220,.4)'; ctx.lineWidth = 1; ctx.strokeRect(px(G.cam.x - vw / 2), py(G.cam.y - vh / 2), vw * k, vh * k);
  for (const st of G.stones) if (!st.used) dot(st.x, st.y, 2 * hs, '#ffe28a');
  for (const q of G.picks) if (q.k === 'chest') { ctx.fillStyle = '#ffd66b'; ctx.strokeStyle = IK_INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(px(q.x) - 2.2 * hs, py(q.y) - 1.8 * hs, 4.4 * hs, 3.6 * hs); ctx.fill(); ctx.stroke(); }
  const rs = typeof rareSeedLive === 'function' ? rareSeedLive() : null; if (rs) dot(rs.x, rs.y, 2.2 * hs, '#ff8fb8');
  if (G.fam && !G.fam.caught) dot(G.fam.x, G.fam.y, 2.4 * hs, '#b79cff');
  for (const a of G.wild) if (a.lost && a.state !== 'carried') dot(a.x, a.y, 2.4 * hs, '#ffb0d0');
  for (const b of G.bosses) if (!b.dead) { const r = (3 + 0.6 * Math.sin(t * 6)) * hs; dot(b.x, b.y, r, '#ff4fa0'); }
  // totems: a pin each, by health
  let low = 0, hurt = 0;
  for (const tm of G.totems) {
    const st = totemState(tm), X = px(tm.x), Y = py(tm.y);
    if (st === 'dead') { if (tm.r > 4) { ctx.strokeStyle = '#8f86a8'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X - 2.4 * hs, Y - 2.4 * hs); ctx.lineTo(X + 2.4 * hs, Y + 2.4 * hs); ctx.moveTo(X + 2.4 * hs, Y - 2.4 * hs); ctx.lineTo(X - 2.4 * hs, Y + 2.4 * hs); ctx.stroke(); } continue; }
    if (st === 'low') { low++; const ph = (t * 1.6 + tm.ph) % 1; ctx.strokeStyle = `rgba(255,95,109,${1 - ph})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X, Y, (3 + ph * 8) * hs, 0, TAU); ctx.stroke(); }
    else if (st === 'hurt') hurt++;
    const col = st === 'low' ? '#ff5f6d' : st === 'hurt' ? '#ff9a4a' : '#ffd66b', r = (st === 'low' ? 3.4 : 2.9) * hs;
    ctx.beginPath(); ctx.moveTo(X, Y - r * 1.5); ctx.lineTo(X + r, Y); ctx.lineTo(X, Y + r * 1.1); ctx.lineTo(X - r, Y); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = IK_INK; ctx.lineWidth = 1.1; ctx.stroke();
    // its health, as a tiny bar over the pin
    if (st !== 'ok') { const bw = 9 * hs; ctx.fillStyle = IK_INK; ctx.fillRect(X - bw / 2 - 1, Y - r * 1.5 - 5 * hs, bw + 2, 3.4 * hs); ctx.fillStyle = col; ctx.fillRect(X - bw / 2, Y - r * 1.5 - 5 * hs + 0.8, bw * clamp(tm.hp / tm.max, 0, 1), 3.4 * hs - 1.6); }
  }
  // the fox
  const p = G.player, PX = px(p.x), PY = py(p.y);
  ctx.beginPath(); ctx.arc(PX, PY, 3.1 * hs, 0, TAU); ctx.fillStyle = '#ff9a3c'; ctx.fill(); ctx.strokeStyle = '#fff8ea'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();
  if (low || hurt) hudText(low ? `${low} totem${low > 1 ? 's' : ''} in danger` : `${hurt} totem${hurt > 1 ? 's' : ''} hurt`, x + mw, y + mh + 10 * hs, 10.5 * hs, low ? '#ff9aa4' : '#ffc890', 'right', 600);
  MM.low = low; MM.hurt = hurt; MM.box = [x, y, mw, mh];
  return [x, y, mw, mh];
}
