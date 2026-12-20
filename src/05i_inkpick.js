// ---------- pickups and markers in the ink style (Dec 12, 2026) ----------
// Row M of the art rework list: experience gems, moonpetals, berries, chests, bells, lanterns and the rare Heartseed are
// drawn as small ink objects (one dark-plum line, flat two-tone, a glint) over a soft light, where they used to be bare
// glows or interface icons. The boss ring, the elite ring, the boss's health bar and the arrows at the screen's edge get
// the same line. The lantern's trail stays pure light: it is light.
const IKP = {};
function ikPick(key, S, fn) { let s = IKP[key]; if (!s) { const cv = mkCanvas(S * 3, S * 3), c = cv.getContext('2d'); c.scale(3, 3); c.translate(S / 2, S / 2); c.lineCap = 'round'; c.lineJoin = 'round'; fn(c); s = IKP[key] = { cv, S }; } return s; }
function ikPickDraw(s, x, y, k) { const S = s.S * (k || 1); ctx.drawImage(s.cv, x - S / 2, y - S / 2, S, S); }
// a cut gem: tier 0 a small leaf-green drop, 1 a blue crystal, 2 a pink star-cut stone
function ikGemSpr(tier) {
  return ikPick('gem' + tier, 26, (c) => {
    const [a, b, hi] = [['#bfe85a', '#8fc23c', '#f1ffc0'], ['#6fdcff', '#3fa6da', '#e2f9ff'], ['#ff9ff0', '#d868c8', '#ffe6fb']][tier];
    if (tier === 0) { ikInk(c, a, (c) => { c.moveTo(0, -6); c.quadraticCurveTo(5.4, -0.5, 0, 6); c.quadraticCurveTo(-5.4, -0.5, 0, -6); }, 1.3); ikFlat(c, b, (c) => { c.moveTo(0, 6); c.quadraticCurveTo(5.4, -0.5, 0, -6); c.quadraticCurveTo(2.4, 0, 0, 6); }); ikFlat(c, hi, (c) => c.ellipse(-1.4, -1.8, 0.9, 1.7, 0.3, 0, TAU)); ikInk(c, null, (c) => { c.moveTo(0, -6); c.quadraticCurveTo(5.4, -0.5, 0, 6); c.quadraticCurveTo(-5.4, -0.5, 0, -6); }, 1.3); }
    else if (tier === 1) { const P = (c) => { c.moveTo(0, -8); c.lineTo(6, -2.4); c.lineTo(3.4, 7.4); c.lineTo(-3.4, 7.4); c.lineTo(-6, -2.4); c.closePath(); }; ikFlat(c, a, P); ikFlat(c, b, (c) => { c.moveTo(0, -8); c.lineTo(6, -2.4); c.lineTo(3.4, 7.4); c.lineTo(0, 7.4); c.lineTo(1.6, -2.4); c.closePath(); }); ikFlat(c, hi, (c) => { c.moveTo(0, -8); c.lineTo(-6, -2.4); c.lineTo(1.6, -2.4); c.closePath(); }); c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-6, -2.4); c.lineTo(6, -2.4); c.stroke(); ikInk(c, null, P, 1.4); }
    else { const P = (c) => { for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? 5.6 : 10; c[i ? 'lineTo' : 'moveTo'](Math.cos(an) * r, Math.sin(an) * r); } c.closePath(); }; ikFlat(c, a, P); ikFlat(c, b, (c) => { c.moveTo(0, 10); c.lineTo(4, 4); c.lineTo(10, 0); c.lineTo(4, -4); c.lineTo(0, 0); c.closePath(); }); ikFlat(c, hi, (c) => { c.moveTo(0, -10); c.lineTo(-4, -4); c.lineTo(0, 0); c.lineTo(1.4, -4.6); c.closePath(); }); ikInk(c, null, P, 1.5); ikFlat(c, '#fff', (c) => c.arc(-2.4, -2.6, 1.1, 0, TAU)); }
  });
}
const IK_PICK = {
  coin: () => ikPick('coin', 22, (c) => {   // a moonpetal: a pale petal with a crescent on it
    ikInk(c, '#efe6ff', (c) => { c.moveTo(0, -7.6); c.bezierCurveTo(7.4, -4, 6.4, 5, 0, 7.6); c.bezierCurveTo(-6.4, 5, -7.4, -4, 0, -7.6); }, 1.3);
    ikFlat(c, '#c9b4ff', (c) => { c.moveTo(0, 7.6); c.bezierCurveTo(6.4, 5, 7.4, -4, 0, -7.6); c.bezierCurveTo(3.4, -2, 3, 4, 0, 7.6); });
    ikFlat(c, '#fffdf4', (c) => { c.arc(-1.2, -0.4, 2.6, 0.6, TAU - 0.9); c.arc(-0.1, -0.9, 2, TAU - 1.1, 0.8, true); });
    ikInk(c, null, (c) => { c.moveTo(0, -7.6); c.bezierCurveTo(7.4, -4, 6.4, 5, 0, 7.6); c.bezierCurveTo(-6.4, 5, -7.4, -4, 0, -7.6); }, 1.3);
  }),
  berry: () => ikPick('berry', 26, (c) => {
    ikLimb(c, '#4c8a4a', [[-3, -2], [0, -7], [4, -3]], 1.1);
    ikInk(c, '#58b055', (c) => { c.moveTo(0, -7); c.quadraticCurveTo(6, -11, 8.4, -6.4); c.quadraticCurveTo(4, -4.6, 0, -7); }, 1.1);
    for (const [x, y, r] of [[-3.6, 1.6, 5], [4, 2.6, 4.4]]) { ikInk(c, '#e8485a', (c) => c.arc(x, y, r, 0, TAU), 1.3); ikFlat(c, '#b82f46', (c) => { c.arc(x, y, r - 0.6, 0.2, 2.2); c.arc(x - 1.2, y - 1.6, r - 0.4, 2.0, 0.5, true); }); ikFlat(c, '#ffd6dc', (c) => c.ellipse(x - r * 0.36, y - r * 0.4, r * 0.24, r * 0.16, -0.6, 0, TAU)); }
  }),
  chest: (big) => ikPick('chest' + (big ? 1 : 0), 44, (c) => {
    const W = big ? '#a8743c' : '#8f6236', WD = big ? '#7c5228' : '#6c4826', B = big ? '#ffd66b' : '#c9a25a', BD = big ? '#d89c2c' : '#9c7a3c';
    ikBlob(c, 0, 13, 16, 3.4);
    ikInk(c, W, (c) => c.roundRect(-14, -1, 28, 14, 2.4), 1.6); ikFlat(c, WD, (c) => c.roundRect(-13.2, 6, 26.4, 6.4, 2));
    ikInk(c, W, (c) => { c.moveTo(-15, 0); c.quadraticCurveTo(-15, -13, 0, -13); c.quadraticCurveTo(15, -13, 15, 0); c.closePath(); }, 1.6);
    ikFlat(c, '#b98950', (c) => { c.moveTo(-12.6, -2); c.quadraticCurveTo(-12, -10.6, -2, -11.4); c.quadraticCurveTo(-8.4, -8, -9, -2); c.closePath(); });
    for (const x of [-9.4, 9.4]) { ikInk(c, B, (c) => c.rect(x - 1.7, -12.2 + Math.abs(x) * 0.1, 3.4, 25), 1.1); ikFlat(c, BD, (c) => c.rect(x + 0.2, -11.4, 1.3, 23.6)); }
    ikInk(c, B, (c) => c.rect(-15, -1.4, 30, 3), 1.1);
    ikInk(c, B, (c) => c.roundRect(-3.6, -3.4, 7.2, 8, 1.6), 1.2); ikFlat(c, IK_INK, (c) => { c.arc(0.4, 0.2, 2.1, 0.5, TAU - 0.9); c.arc(1.3, -0.3, 1.6, TAU - 1.1, 0.8, true); });
    if (big) { ikInk(c, '#fff4c2', (c) => { for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? 1.5 : 4.2; c[i ? 'lineTo' : 'moveTo'](10 + Math.cos(an) * r, -15 + Math.sin(an) * r); } c.closePath(); }, 0.9); }
  }),
  bell: () => ikPick('bell', 28, (c) => {
    ikInk(c, '#e8485a', (c) => { c.moveTo(-1, -9); c.quadraticCurveTo(-7, -13, -6, -7.6); c.quadraticCurveTo(-3, -7, -1, -9); c.moveTo(1, -9); c.quadraticCurveTo(7, -13, 6, -7.6); c.quadraticCurveTo(3, -7, 1, -9); }, 1.1);
    ikInk(c, '#ffd66b', (c) => { c.moveTo(-8.4, 6); c.quadraticCurveTo(-6.4, 3, -6, -2); c.quadraticCurveTo(-5.6, -9, 0, -9); c.quadraticCurveTo(5.6, -9, 6, -2); c.quadraticCurveTo(6.4, 3, 8.4, 6); c.closePath(); }, 1.5);
    ikFlat(c, '#d89c2c', (c) => { c.moveTo(8.4, 6); c.quadraticCurveTo(6.4, 3, 6, -2); c.quadraticCurveTo(5.6, -8, 1.4, -8.8); c.quadraticCurveTo(3.4, -2, 3, 6); c.closePath(); });
    ikFlat(c, '#fff4c2', (c) => c.ellipse(-3, -3.4, 1.1, 2.6, 0.2, 0, TAU));
    ikInk(c, null, (c) => { c.moveTo(-8.4, 6); c.quadraticCurveTo(-6.4, 3, -6, -2); c.quadraticCurveTo(-5.6, -9, 0, -9); c.quadraticCurveTo(5.6, -9, 6, -2); c.quadraticCurveTo(6.4, 3, 8.4, 6); c.closePath(); }, 1.5);
    ikInk(c, '#c98a2a', (c) => c.arc(0, 8, 2.2, 0, TAU), 1.1);
  }),
  lantern: () => ikPick('lantern', 76, (c) => { c.translate(0, -8); ikLantern(c, 0, 0, 0, 0.5, 1.25); }),
  heartseed: () => ikPick('heartseed', 34, (c) => {
    ikLimb(c, '#4c8a4a', [[0, -2], [0.6, -9]], 1.4);
    for (const s of [-1, 1]) ikInk(c, '#7cc96a', (c) => { c.moveTo(0.6, -9); c.quadraticCurveTo(s * 7, -15, s * 8.6, -8.4); c.quadraticCurveTo(s * 4, -7, 0.6, -9); }, 1.1);
    ikInk(c, '#ff8fb8', (c) => { c.moveTo(0, -3); c.bezierCurveTo(9.4, -3, 9.4, 9, 0, 12); c.bezierCurveTo(-9.4, 9, -9.4, -3, 0, -3); }, 1.6);
    ikFlat(c, '#e0608e', (c) => { c.moveTo(0, 12); c.bezierCurveTo(9.4, 9, 9.4, -3, 0, -3); c.bezierCurveTo(4.6, 1, 4, 8, 0, 12); });
    ikFlat(c, '#ffe0ec', (c) => c.ellipse(-3, 2, 1.2, 2.6, 0.3, 0, TAU));
    ikInk(c, null, (c) => { c.moveTo(0, -3); c.bezierCurveTo(9.4, -3, 9.4, 9, 0, 12); c.bezierCurveTo(-9.4, 9, -9.4, -3, 0, -3); }, 1.6);
  }),
};
function drawPicks() {
  // experience gems: a cut stone each (their light is drawn in the glow pass)
  for (const g of G.gems) {
    if (!inView(g.x, g.y, 20)) continue;
    const tier = g.v >= 25 ? 2 : g.v >= 5 ? 1 : 0, y = g.y + (g.drift ? 0 : Math.sin(G.t * 3 + g.ph) * 1.5);
    ikPickDraw(ikGemSpr(tier), g.x, y, tier === 2 ? 1 : tier ? 0.88 : 0.86);
  }
  for (const k of G.picks) {
    if (!inView(k.x, k.y, 40)) continue;
    const bob = Math.sin(G.t * 4 + k.ph) * 2;
    if (k.k === 'chest') {
      const wob = Math.sin(G.t * 9 + k.ph) * 0.06, s = k.big ? 1.02 : 0.8, hop = Math.max(0, Math.sin(G.t * 3 + k.ph)) * 2.4;
      ctx.save(); ctx.translate(k.x, k.y - hop); ctx.rotate(wob); ikPickDraw(IK_PICK.chest(k.big), 0, 0, s); ctx.restore();
      continue;
    }
    const mk = IK_PICK[k.k];
    if (!mk) { const id = k.k === 'coin' ? 'petal' : k.k === 'berry' ? 'heal' : k.k; if (SPR.icons[id]) ctx.drawImage(SPR.icons[id], k.x - 8.5, k.y - 8.5 + bob, 17, 17); continue; }
    if (k.k !== 'coin') { ctx.fillStyle = 'rgba(40,16,60,.3)'; ell(ctx, k.x, k.y + 9, 6, 2); ctx.fill(); }
    if (k.k === 'coin') { ctx.save(); ctx.translate(k.x, k.y + bob); ctx.rotate(Math.sin(G.t * 2.4 + k.ph) * 0.35); ikPickDraw(mk(), 0, 0, 0.8); ctx.restore(); }
    else ikPickDraw(mk(), k.x, k.y + bob, k.k === 'lantern' ? 0.9 : 0.85);
  }
}
function drawRareSeed() {
  const P = rareSeedLive();
  if (!P || !inView(P.x, P.y, 60)) return;
  const b = Math.sin(G.t * 3) * 3, left = 55 - (G.t - P.t0), blink = left < 10 ? 0.55 + 0.45 * Math.sin(G.t * 12) : 1;
  ctx.globalAlpha = blink;
  ctx.fillStyle = 'rgba(40,16,60,.3)'; ell(ctx, P.x, P.y + 2, 12, 4); ctx.fill();
  ikPickDraw(IK_PICK.heartseed(), P.x, P.y - 20 + b, 1.05);
  ctx.globalAlpha = 1;
}
// the ring a boss or an elite stands in: an ink line under the colour
function ikRing(rx, ry, col, lw, dash, rot) {
  ctx.save(); if (rot) ctx.rotate(rot);
  if (dash) ctx.setLineDash(dash);
  ctx.strokeStyle = 'rgba(42,22,48,.85)'; ctx.lineWidth = lw + 2.6; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
}
// a bar in an ink frame: dark plum line, parchment-dark trough, a flat fill with a lighter strip along its top
function ikBar(x, y, w, h, f, col, hi, back) {
  ctx.fillStyle = IK_INK; rrect(ctx, x - 2.5, y - 2.5, w + 5, h + 5, h * 0.5 + 2.5); ctx.fill();
  ctx.fillStyle = back || '#3a2244'; rrect(ctx, x, y, w, h, h * 0.5); ctx.fill();
  const fw = Math.max(0, w * clamp(f, 0, 1));
  if (fw > 1) { ctx.save(); rrect(ctx, x, y, w, h, h * 0.5); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, fw, h); ctx.fillStyle = hi; ctx.fillRect(x, y, fw, h * 0.34); ctx.fillStyle = 'rgba(42,22,48,.5)'; ctx.fillRect(x + fw - 1.2, y, 1.2, h); ctx.restore(); }
}
