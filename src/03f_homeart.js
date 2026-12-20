// ---------- Sanctuary art: the campfire and its stumps, the farm, the Seed Cart and Tansy the Peddler ----------
// the campfire (its flames are drawn live), with a pot hanging over it
HUB_DRAW.picnic = [100, 86, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, 34, 10); c.fill();
  c.fillStyle = '#3a2a22'; ell(c, 0, -2, 26, 8); c.fill();
  // a ring of stones
  for (let i = 0; i < 11; i++) { const a = i * TAU / 11, x = Math.cos(a) * 25, y = -2 + Math.sin(a) * 8; c.fillStyle = i % 2 ? '#8a8480' : '#a09a94'; ell(c, x, y, 6.5, 4.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; ell(c, x - 1.5, y - 1.5, 3, 1.6); c.fill(); }
  // crossed logs, glowing at the ends
  for (const [a, col] of [[0.35, '#6a4428'], [-0.35, '#7a5030'], [Math.PI / 2 + 0.1, '#5a3a22']]) { c.save(); c.translate(0, -6); c.rotate(a); c.fillStyle = col; rrect(c, -16, -3.5, 32, 7, 3.5); c.fill(); c.fillStyle = '#ff8a3a'; ell(c, 0, 0, 5, 3); c.fill(); c.restore(); }
  c.fillStyle = '#ffb060'; ell(c, 0, -6, 10, 4); c.fill();
  // a tripod and a pot
  c.strokeStyle = '#4a3424'; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-26, 0); c.lineTo(0, -62); c.lineTo(26, 0); c.moveTo(0, -62); c.lineTo(4, -2); c.stroke();
  c.strokeStyle = '#6a6460'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -62); c.lineTo(0, -46); c.stroke();
  c.fillStyle = '#3a3638'; c.beginPath(); c.moveTo(-13, -46); c.quadraticCurveTo(-14, -30, 0, -29); c.quadraticCurveTo(14, -30, 13, -46); c.closePath(); c.fill();
  c.fillStyle = '#4a4648'; ell(c, 0, -46, 13, 3.5); c.fill(); c.fillStyle = '#ffd08a'; ell(c, 0, -46.5, 10, 2.4); c.fill();
}];
HUB_DRAW.stump = [36, 32, (c) => {
  c.fillStyle = 'rgba(0,0,0,.26)'; ell(c, 0, 0, 14, 4.5); c.fill();
  c.fillStyle = '#6a4428'; c.beginPath(); c.moveTo(-12, -1); c.lineTo(-11, -13); c.lineTo(11, -13); c.lineTo(12, -1); c.quadraticCurveTo(0, 3, -12, -1); c.fill();
  c.fillStyle = '#5a3820'; for (const x of [-7, 0, 6]) c.fillRect(x, -12, 1.4, 11);
  c.fillStyle = '#c8986a'; ell(c, 0, -13, 11, 4); c.fill();
  c.strokeStyle = '#a07448'; c.lineWidth = 0.8; for (const r of [7, 4.5, 2]) { ell(c, 0, -13, r, r * 0.36); c.stroke(); }
  c.fillStyle = '#5a9a4a'; ell(c, -10, -2, 4, 2); c.fill();
}];
// Tansy the Peddler: a raccoon with a cart full of trinkets
HUB_DRAW.trader = [120, 110, (c) => {
  c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 4, 0, 50, 10); c.fill();
  // the cart
  c.fillStyle = '#7a5030'; rrect(c, -10, -46, 64, 30, 4); c.fill(); c.fillStyle = '#8a6040'; rrect(c, -10, -46, 64, 6, 3); c.fill();
  c.fillStyle = '#5a3a22'; for (const x of [4, 22, 40]) c.fillRect(x, -40, 2, 24);
  c.fillStyle = '#c84a5a'; c.beginPath(); c.moveTo(-14, -66); c.lineTo(58, -66); c.lineTo(50, -50); c.lineTo(-6, -50); c.closePath(); c.fill();
  c.fillStyle = '#f4e8d8'; for (let i = 0; i < 6; i++) if (i % 2 === 0) { c.beginPath(); c.moveTo(-14 + i * 12, -66); c.lineTo(-2 + i * 12, -66); c.lineTo(i * 12 - 6 + 6, -50); c.lineTo(i * 12 - 6 - 6 + 6, -50); c.closePath(); c.fill(); }
  c.strokeStyle = '#5a3a22'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -50); c.lineTo(-10, -66); c.moveTo(54, -50); c.lineTo(54, -66); c.stroke();
  // trinkets on the cart: a jar, a lantern, a little piece, ribbons
  c.fillStyle = 'rgba(180,220,255,.7)'; rrect(c, -4, -60, 9, 12, 2); c.fill(); c.fillStyle = '#ffe28a'; circ(c, 0.5, -54, 2); c.fill();
  c.fillStyle = '#e8b04a'; rrect(c, 12, -62, 10, 14, 2); c.fill(); c.fillStyle = '#fff2c0'; rrect(c, 14, -59, 6, 7, 1); c.fill();
  c.fillStyle = '#9fe05a'; tri(c, 28, -48, 40, -48, 34, -62); c.fill(); c.fillStyle = '#ff9cc8'; circ(c, 46, -54, 5); c.fill();
  // wheels
  for (const x of [0, 44]) { c.fillStyle = '#4a3020'; circ(c, x, -12, 11); c.fill(); c.fillStyle = '#8a6040'; circ(c, x, -12, 8); c.fill(); c.strokeStyle = '#4a3020'; c.lineWidth = 1.4; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * 8, -12 + Math.sin(a) * 8); c.lineTo(x - Math.cos(a) * 8, -12 - Math.sin(a) * 8); c.stroke(); } }
  // Tansy
  c.fillStyle = '#7a7480'; ell(c, -30, -16, 13, 15); c.fill();
  c.fillStyle = '#5a5460'; for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#3a3440' : '#9a94a0'; ell(c, -46 - i * 3, -10 - i * 4, 5, 4, -0.6); c.fill(); }
  c.fillStyle = '#c84a5a'; c.beginPath(); c.moveTo(-41, -22); c.quadraticCurveTo(-30, -14, -19, -22); c.lineTo(-21, -8); c.quadraticCurveTo(-30, -4, -39, -8); c.closePath(); c.fill();
  c.fillStyle = '#8a8490'; circ(c, -30, -36, 12); c.fill();
  c.fillStyle = '#8a8490'; tri(c, -40, -42, -36, -52, -32, -43); c.fill(); tri(c, -28, -43, -24, -52, -20, -42); c.fill();
  c.fillStyle = '#2a2430'; c.beginPath(); c.moveTo(-41, -37); c.quadraticCurveTo(-30, -43, -19, -37); c.quadraticCurveTo(-30, -31, -41, -37); c.fill();
  c.fillStyle = '#fff'; circ(c, -34, -37, 2); c.fill(); circ(c, -26, -37, 2); c.fill(); c.fillStyle = '#1a1018'; circ(c, -34, -37, 1.1); c.fill(); circ(c, -26, -37, 1.1); c.fill();
  c.fillStyle = '#e8e4ec'; ell(c, -30, -29, 5, 3.5); c.fill(); c.fillStyle = '#1a1018'; circ(c, -30, -31, 1.4); c.fill();
  c.fillStyle = '#e8b04a'; c.beginPath(); c.moveTo(-42, -45); c.lineTo(-18, -45); c.lineTo(-22, -50); c.lineTo(-38, -50); c.closePath(); c.fill(); c.fillStyle = '#c88a2a'; ell(c, -30, -45, 14, 2.4); c.fill();
}];
// the Seed Cart in the meadow, full of pots and saplings
HUB_DRAW.seedcart = [90, 84, (c) => {
  c.fillStyle = 'rgba(0,0,0,.26)'; ell(c, 0, 0, 38, 8); c.fill();
  c.fillStyle = '#8a6040'; rrect(c, -32, -38, 64, 24, 3); c.fill(); c.fillStyle = '#7a5030'; c.fillRect(-32, -18, 64, 4);
  for (const x of [-20, 20]) { c.fillStyle = '#4a3020'; circ(c, x, -10, 9); c.fill(); c.fillStyle = '#8a6040'; circ(c, x, -10, 6); c.fill(); }
  const pots = [[-22, '#ff9cc8'], [-8, '#ffe28a'], [6, '#7fe8ff'], [20, '#c8a8ff']];
  for (const [x, col] of pots) { c.fillStyle = '#c86a4a'; c.beginPath(); c.moveTo(x - 5, -38); c.lineTo(x + 5, -38); c.lineTo(x + 4, -30); c.lineTo(x - 4, -30); c.closePath(); c.fill(); c.strokeStyle = '#3d8a46'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, -38); c.lineTo(x, -48); c.stroke(); flower(c, x, -50, 3, col, '#fff6d0'); }
  c.fillStyle = '#5aa04a'; for (const [x, y] of [[-30, -44], [30, -46]]) { c.beginPath(); c.moveTo(x, y + 6); c.quadraticCurveTo(x - 6, y - 8, x, y - 14); c.quadraticCurveTo(x + 6, y - 8, x, y + 6); c.fill(); }
  c.strokeStyle = '#6a4a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(32, -26); c.lineTo(44, -34); c.stroke();
  c.fillStyle = '#f4e8d8'; rrect(c, -14, -66, 28, 12, 2); c.fill(); c.fillStyle = '#3d8a46'; c.font = '700 8px sans-serif'; c.textAlign = 'center'; c.fillText('SEEDS', 0, -57.5);
  c.strokeStyle = '#6a4a30'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10, -54); c.lineTo(-10, -38); c.moveTo(10, -54); c.lineTo(10, -38); c.stroke();
}];
// the farm: a scarecrow and a water barrel
HUB_DRAW.scarecrow = [50, 86, (c) => {
  c.fillStyle = 'rgba(0,0,0,.24)'; ell(c, 0, 0, 12, 4); c.fill();
  c.fillStyle = '#6a4a30'; c.fillRect(-2, -64, 4, 64); c.fillRect(-20, -48, 40, 4);
  c.fillStyle = '#c88a4a'; c.beginPath(); c.moveTo(-12, -50); c.lineTo(12, -50); c.lineTo(10, -26); c.lineTo(-10, -26); c.closePath(); c.fill();
  c.fillStyle = '#5a8ac8'; c.fillRect(-12, -50, 24, 7); c.fillStyle = '#e8c870'; for (const x of [-20, 20]) { tri(c, x, -48, x + (x > 0 ? 6 : -6), -44, x, -42); c.fill(); }
  c.fillStyle = '#f4dca8'; circ(c, 0, -60, 9); c.fill(); c.fillStyle = '#3a2a1a'; circ(c, -3, -61, 1.4); c.fill(); circ(c, 3, -61, 1.4); c.fill(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 1; c.beginPath(); c.arc(0, -58, 3, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = '#c86a3a'; c.beginPath(); c.moveTo(-14, -66); c.lineTo(14, -66); c.lineTo(6, -72); c.lineTo(-6, -72); c.closePath(); c.fill(); c.fillRect(-8, -78, 16, 7);
  c.fillStyle = '#2a2018'; ell(c, 14, -68, 4, 2.6); c.fill();
}];
HUB_DRAW.barrel = [40, 46, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, 14, 4.5); c.fill();
  c.fillStyle = '#7a5030'; c.beginPath(); c.moveTo(-12, -2); c.quadraticCurveTo(-15, -15, -12, -28); c.lineTo(12, -28); c.quadraticCurveTo(15, -15, 12, -2); c.closePath(); c.fill();
  c.strokeStyle = '#4a4040'; c.lineWidth = 2; for (const y of [-6, -24]) { c.beginPath(); c.moveTo(-13, y); c.lineTo(13, y); c.stroke(); }
  c.fillStyle = '#5ab0e8'; ell(c, 0, -28, 12, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -3, -29, 4, 1.4); c.fill();
  // a little watering can leaning on it
  c.fillStyle = '#6aa0b8'; c.beginPath(); c.moveTo(9, -2); c.lineTo(10, -12); c.lineTo(20, -12); c.lineTo(21, -2); c.closePath(); c.fill();
  c.strokeStyle = '#6aa0b8'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, -5); c.lineTo(29, -14); c.stroke(); c.fillStyle = '#8ac0d8'; ell(c, 30, -15, 3, 1.6, -0.8); c.fill();
  c.lineWidth = 1.8; c.beginPath(); c.moveTo(10, -12); c.quadraticCurveTo(8, -20, 15, -19); c.stroke();
}];
// area icons: a campfire for the Campfire Meadow, wildflowers for the meadow
ICON_DRAW.area_picnic = (c) => { c.fillStyle = 'rgba(10,14,20,.9)'; circ(c, 0, 0, 21); c.fill(); const g = c.createRadialGradient(0, 4, 2, 0, 4, 19); g.addColorStop(0, '#ff9a40'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; circ(c, 0, 4, 19); c.fill(); c.fillStyle = '#6a4428'; c.save(); c.translate(0, 10); c.rotate(0.3); c.fillRect(-11, -2.5, 22, 5); c.rotate(-0.6); c.fillRect(-11, -2.5, 22, 5); c.restore(); c.fillStyle = '#ff7a2a'; c.beginPath(); c.moveTo(-7, 8); c.quadraticCurveTo(-6, -4, 0, -12); c.quadraticCurveTo(6, -4, 7, 8); c.closePath(); c.fill(); c.fillStyle = '#ffe28a'; c.beginPath(); c.moveTo(-3, 8); c.quadraticCurveTo(-3, 0, 0, -4); c.quadraticCurveTo(3, 0, 3, 8); c.closePath(); c.fill(); };
ICON_DRAW.area_meadow = (c) => { c.fillStyle = 'rgba(10,14,20,.9)'; circ(c, 0, 0, 21); c.fill(); const g = c.createRadialGradient(0, 2, 2, 0, 2, 19); g.addColorStop(0, '#ffb0e0'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.55; c.fillStyle = g; circ(c, 0, 2, 19); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#3d8a46'; c.lineWidth = 1.4; for (const [x, h] of [[-9, 12], [-2, 16], [6, 13], [11, 9]]) { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 12 - h); c.stroke(); } for (const [x, y, col] of [[-9, 0, '#ff9cc8'], [-2, -4, '#ffe28a'], [6, -1, '#c8a8ff'], [11, 3, '#7fe8ff']]) flower(c, x, y, 3, col, '#fff6d0'); };
ICON_DRAW.trader = (c) => { c.save(); c.translate(14, 20); c.scale(0.5, 0.5); HUB_DRAW.trader[2](c); c.restore(); };
// a leather satchel with a flap and a little leaf clasp
// the Sanctuary's light-trail switch: a ribbon of lantern light with the lantern at its head
ICON_DRAW.trail = (c) => {
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,226,138,.35)'; c.lineWidth = 9; c.beginPath(); c.moveTo(-17, 12); c.bezierCurveTo(-8, -14, 4, 18, 11, -6); c.stroke();
  c.strokeStyle = '#ffe28a'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-17, 12); c.bezierCurveTo(-8, -14, 4, 18, 11, -6); c.stroke();
  c.fillStyle = '#fff6d6'; circ(c, 12, -9, 6); c.fill(); c.fillStyle = '#ffb84a'; circ(c, 12, -9, 3.2); c.fill();
};
ICON_DRAW.satchel = (c) => {
  c.strokeStyle = '#5a3a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(-13, -4); c.quadraticCurveTo(0, -26, 13, -4); c.stroke();
  c.fillStyle = '#9a6234'; c.beginPath(); c.moveTo(-17, -4); c.lineTo(17, -4); c.quadraticCurveTo(19, 18, 12, 19); c.lineTo(-12, 19); c.quadraticCurveTo(-19, 18, -17, -4); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-15, 12, 30, 5);
  c.fillStyle = '#b8783e'; c.beginPath(); c.moveTo(-18, -6); c.lineTo(18, -6); c.lineTo(15, 7); c.quadraticCurveTo(0, 12, -15, 7); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,230,190,.45)'; c.lineWidth = 1; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(-15, -3); c.lineTo(15, -3); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#7fd88a'; c.beginPath(); c.ellipse(0, 7, 4.5, 3, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#3d8a46'; c.fillRect(-0.6, 4.5, 1.2, 5);
};
// a totem: a carved post with two stacked owl faces, little wings, and a lantern bowl on top (its flame glows live)
HUB_DRAW.totem = [64, 124, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, 24, 7); c.fill();
  // stones round the foot
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.05 + i * 0.15), x = Math.cos(a) * 19, y = -1 + Math.sin(a) * 4; c.fillStyle = i % 2 ? '#8a8480' : '#a09a94'; ell(c, x, y, 5.5, 3.6); c.fill(); }
  // the post
  const g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#5a3a24'); g.addColorStop(0.5, '#8a5a34'); g.addColorStop(1, '#4a2e1c');
  c.fillStyle = g; c.beginPath(); c.moveTo(-11, -2); c.lineTo(-10, -86); c.quadraticCurveTo(0, -92, 10, -86); c.lineTo(11, -2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,16,8,.45)'; c.lineWidth = 1; for (const y of [-30, -58, -84]) { c.beginPath(); c.moveTo(-10.5, y); c.lineTo(10.5, y); c.stroke(); }
  // two carved faces
  for (const [y, col] of [[-16, '#ffd98a'], [-44, '#9ff0d8']]) {
    c.fillStyle = 'rgba(30,16,8,.55)'; ell(c, -4.5, y - 4, 4, 4); c.fill(); ell(c, 4.5, y - 4, 4, 4); c.fill();
    c.fillStyle = col; ell(c, -4.5, y - 4, 2, 2); c.fill(); ell(c, 4.5, y - 4, 2, 2); c.fill();
    c.fillStyle = '#c88a3a'; c.beginPath(); c.moveTo(-2, y + 1); c.lineTo(2, y + 1); c.lineTo(0, y + 5); c.closePath(); c.fill();
  }
  // wings at the top
  for (const s of [-1, 1]) { c.fillStyle = '#7a4e2e'; c.beginPath(); c.moveTo(s * 9, -78); c.quadraticCurveTo(s * 26, -84, s * 28, -66); c.quadraticCurveTo(s * 18, -70, s * 9, -66); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,220,160,.25)'; c.beginPath(); c.moveTo(s * 12, -74); c.lineTo(s * 24, -72); c.stroke(); }
  // the lantern bowl
  c.fillStyle = '#3a2a22'; ell(c, 0, -90, 13, 4.5); c.fill();
  c.fillStyle = '#6a4a30'; c.beginPath(); c.moveTo(-12, -92); c.quadraticCurveTo(0, -80, 12, -92); c.closePath(); c.fill();
  c.fillStyle = '#ffb860'; ell(c, 0, -93, 9, 3); c.fill();
  // moss and a leaf
  c.fillStyle = '#5fae5a'; ell(c, -8, -4, 7, 3.5); c.fill(); ell(c, 7, -88, 5, 2.4); c.fill();
  c.fillStyle = '#7fd88a'; c.beginPath(); c.ellipse(12, -10, 6, 2.6, -0.7, 0, Math.PI * 2); c.fill();
}];
ICON_DRAW.totem = (c) => { c.save(); c.translate(0, 18); c.scale(0.36, 0.36); HUB_DRAW.totem[2](c); c.restore(); c.fillStyle = 'rgba(255,200,110,.9)'; ell(c, 0, -15.5, 3.4, 2.4); c.fill(); };
