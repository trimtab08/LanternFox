// ---------- phase 3 art: Sanctuary keepsake pieces, rare friends and tending icons ----------
// pieces are drawn with their base at 0,0 and a little garden around them, so each reads as something made for home
function patch(c, rx, ry, col, n, fl, seed) {
  const g = c.createRadialGradient(0, -ry * 0.2, 2, 0, 0, rx);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(60,120,70,0)');
  c.fillStyle = g; ell(c, 0, -2, rx, ry); c.fill();
  const R = mkRng(seed || 7);
  for (let i = 0; i < (n || 0); i++) { const a = R() * TAU, d = 0.55 + R() * 0.4; flower(c, Math.cos(a) * rx * d, -2 + Math.sin(a) * ry * d, 1.6 + R(), fl[i % fl.length], '#fff3b0'); }
}
function grassTufts(c, n, rx, ry, col, seed) {
  const R = mkRng(seed);
  c.strokeStyle = col; c.lineWidth = 1.1; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = 0.5 + R() * 0.5, x = Math.cos(a) * rx * d, y = Math.sin(a) * ry * d; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x - 3, y - 5); c.moveTo(x, y); c.lineTo(x, y - 7); c.moveTo(x + 2, y); c.lineTo(x + 3.5, y - 5); c.stroke(); }
}
const PIECE_DRAW = {
  bower: [124, 124, (c) => {
    patch(c, 58, 18, 'rgba(120,190,110,.9)', 9, ['#ff9cc8', '#ffd0e6', '#fff'], 3);
    for (const s of [-1, 1]) { c.fillStyle = '#7a5434'; c.fillRect(s * 30 - 3, -78, 6, 78); c.fillStyle = '#5e3e24'; c.fillRect(s * 30 + (s > 0 ? 0 : -3), -78, 3, 78); }
    c.strokeStyle = '#6a4a2c'; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -76); c.quadraticCurveTo(0, -112, 30, -76); c.stroke();
    // climbing roses along the posts and over the arch
    const vine = (x, y) => { leafShape(c, x - 3, y, 4.2, 2.4, -0.6); leafShape(c, x + 3, y + 3, 4.2, 2.4, 0.7); };
    c.fillStyle = '#3d8a46';
    for (let i = 0; i < 7; i++) { vine(-30 + Math.sin(i) * 2, -10 - i * 10); vine(30 + Math.cos(i) * 2, -14 - i * 9.5); }
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = -30 + 60 * t, y = -76 - Math.sin(t * Math.PI) * 26; vine(x, y); }
    for (const [x, y, s] of [[-31, -24, 3.4], [-29, -50, 3], [31, -36, 3.4], [29, -62, 3], [-18, -94, 3.6], [6, -100, 3.8], [22, -88, 3.2], [-31, -72, 3]]) { flower(c, x, y, s, '#ff6fa8', '#ffe28a'); c.fillStyle = 'rgba(255,255,255,.45)'; circ(c, x - s * 0.4, y - s * 0.5, s * 0.35); c.fill(); }
    // a nesting box on top
    c.fillStyle = '#c98a4a'; c.fillRect(-9, -122, 18, 15); c.fillStyle = '#8a3a4a'; tri(c, -12, -121, 12, -121, 0, -131); c.fill();
    c.fillStyle = '#3a2416'; circ(c, 0, -114, 3.4); c.fill(); c.fillStyle = '#5a3a24'; c.fillRect(-1, -109, 2, 4);
    c.fillStyle = '#5aa9ff'; circ(c, 9, -124, 3); c.fill(); c.fillStyle = '#ffb04a'; tri(c, 11.5, -124.5, 14, -124, 11.5, -123); c.fill();
  }],
  lantern: [104, 92, (c) => {
    patch(c, 50, 15, 'rgba(90,150,140,.85)', 6, ['#7fe8ff', '#c8f7ff'], 5);
    c.fillStyle = '#6a4a34'; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-30, -30, -22, -58); c.lineTo(22, -60); c.quadraticCurveTo(30, -30, 26, 0); c.closePath(); c.fill();
    c.fillStyle = '#4e3424'; c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(14, -30, 12, -60); c.lineTo(22, -60); c.quadraticCurveTo(30, -30, 26, 0); c.closePath(); c.fill();
    roots(c, 0, 0, 34, '#5a3e2a');
    c.fillStyle = '#8a6448'; ell(c, 0, -59, 22, 6); c.fill(); c.fillStyle = '#c8a07a'; ell(c, 0, -59, 16, 4); c.fill();
    c.strokeStyle = '#a87e5c'; c.lineWidth = 0.8; ell(c, 0, -59, 10, 2.4); c.stroke();
    const g = c.createRadialGradient(0, -28, 2, 0, -28, 16); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#9ff4ff'); g.addColorStop(1, '#1a3a44');
    c.fillStyle = g; ell(c, 0, -27, 11, 15); c.fill();
    c.fillStyle = '#4f9a4a'; ell(c, -16, -50, 9, 4); c.fill(); ell(c, 18, -12, 7, 3.5); c.fill(); ell(c, -20, -6, 8, 3); c.fill();
    dots(c, 14, 0, -50, 44, 34, 1.4, '#e8ffb0', 17);
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(30, -2); c.quadraticCurveTo(38, -30, 34, -42); c.stroke();
    c.fillStyle = '#ffe28a'; ell(c, 34, -38, 3.5, 4.5); c.fill(); c.fillStyle = 'rgba(255,240,180,.5)'; circ(c, 34, -38, 7); c.fill();
  }],
  burrow: [112, 78, (c) => {
    patch(c, 54, 16, 'rgba(110,160,90,.85)', 5, ['#ff9a9a', '#fff'], 9);
    c.fillStyle = '#5a6a32'; c.beginPath(); c.moveTo(-48, 0); c.bezierCurveTo(-50, -62, 50, -62, 48, 0); c.closePath(); c.fill();
    c.fillStyle = '#6f8a3c'; c.beginPath(); c.moveTo(-40, -2); c.bezierCurveTo(-42, -52, 36, -56, 34, -6); c.closePath(); c.fill();
    c.strokeStyle = '#8a3a3a'; c.lineWidth = 1.6; c.lineCap = 'round';
    const R = mkRng(21);
    for (let i = 0; i < 16; i++) { const a = Math.PI + R() * Math.PI, rx = 40 * (0.6 + R() * 0.4), ry = 44 * (0.6 + R() * 0.4), x = Math.cos(a) * rx, y = Math.sin(a) * ry * 0.95 - 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y - 6, x + 12 * Math.cos(a + 1.3), y + 8 * Math.sin(a + 1.3)); c.stroke(); c.fillStyle = '#c4505a'; tri(c, x + 3, y - 3, x + 6, y - 1, x + 4, y - 6); c.fill(); }
    c.fillStyle = '#2a1810'; c.beginPath(); c.arc(0, -1, 15, Math.PI, 0); c.lineTo(15, 0); c.lineTo(-15, 0); c.fill();
    c.fillStyle = '#a0683c'; c.beginPath(); c.arc(0, -1, 12, Math.PI, 0); c.lineTo(12, 0); c.lineTo(-12, 0); c.fill();
    c.strokeStyle = '#7a4a26'; c.lineWidth = 1; for (const x of [-6, 0, 6]) { c.beginPath(); c.moveTo(x, -12); c.lineTo(x, 0); c.stroke(); }
    c.fillStyle = '#ffd66b'; circ(c, 6, -6, 1.5); c.fill();
    for (const [x, y] of [[-26, -30], [22, -36], [-8, -44], [30, -16], [-34, -12]]) { c.fillStyle = '#5a2a6a'; circ(c, x, y, 2.6); c.fill(); circ(c, x + 3, y + 1.5, 2.2); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; circ(c, x - 0.8, y - 0.8, 0.8); c.fill(); }
  }],
  ring: [132, 82, (c) => {
    patch(c, 62, 20, 'rgba(120,170,90,.85)', 0, [], 1);
    const g = c.createRadialGradient(0, -8, 2, 0, -8, 40); g.addColorStop(0, 'rgba(255,238,140,.55)'); g.addColorStop(1, 'rgba(255,238,140,0)');
    c.fillStyle = g; ell(c, 0, -8, 46, 16); c.fill();
    const caps = ['#e0484a', '#ffb02e', '#c86ad8', '#e0484a', '#ff7a3a', '#ffb02e', '#c86ad8', '#e0484a', '#ffb02e'];
    const pts = [];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; pts.push([Math.cos(a) * 44, -8 + Math.sin(a) * 15, i]); }
    pts.sort((p, q) => p[1] - q[1]);
    for (const [x, y, i] of pts) { const s = 0.75 + 0.35 * ((i * 7) % 5) / 4; mushroom(c, x, y, 10 * s, 13 * s, caps[i], '#fff6e0'); }
    mushroom(c, 0, -10, 20, 24, '#ffd84a', '#fff6e0');
    dots(c, 12, 0, -30, 42, 22, 1.2, '#fff4b0', 29);
  }],
  oak: [140, 172, (c) => {
    patch(c, 64, 20, 'rgba(110,180,90,.9)', 6, ['#fff', '#ffe28a', '#ff9cc8'], 11);
    roots(c, 0, 0, 52, '#5a3e28');
    trunk(c, 0, 0, 44, 98, '#7a5434', -2);
    canopy(c, -38, -112, 34, ['#1d5a2c', '#2f8a3e', '#62b85a']); canopy(c, 40, -116, 32, ['#1d5a2c', '#2f8a3e', '#62b85a']); canopy(c, 0, -142, 42, ['#1f602e', '#349444', '#6cc35e']);
    c.fillStyle = '#2a1810'; c.beginPath(); c.arc(0, -2, 13, Math.PI, 0); c.lineTo(13, 0); c.lineTo(-13, 0); c.fill();
    c.fillStyle = '#3f8a55'; c.beginPath(); c.arc(0, -2, 10.5, Math.PI, 0); c.lineTo(10.5, 0); c.lineTo(-10.5, 0); c.fill();
    c.fillStyle = '#ffd66b'; circ(c, 5, -6, 1.4); c.fill();
    c.fillStyle = '#ffe9a8'; circ(c, -6, -46, 5); c.fill(); c.strokeStyle = '#5a3a20'; c.lineWidth = 1.4; circ(c, -6, -46, 5); c.stroke(); c.beginPath(); c.moveTo(-11, -46); c.lineTo(-1, -46); c.moveTo(-6, -51); c.lineTo(-6, -41); c.stroke();
    c.fillStyle = '#8a6a44'; c.fillRect(8, -30, 12, 2); c.fillStyle = '#ff6f8a'; flower(c, 11, -32, 1.6, '#ff6f8a'); flower(c, 17, -32, 1.6, '#fff');
    dots(c, 10, 0, -126, 62, 30, 1.8, '#d8f7a0', 13);
  }],
  stagstone: [92, 118, (c) => {
    patch(c, 44, 14, 'rgba(110,170,100,.85)', 4, ['#fff', '#ffe28a'], 19);
    c.fillStyle = grad(c, -20, -100, 20, 0, ['#b4b2bc', '#7c7a86', '#5c5a66']);
    c.beginPath(); c.moveTo(-22, 0); c.lineTo(-18, -84); c.quadraticCurveTo(0, -104, 18, -86); c.lineTo(22, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(6, 0); c.lineTo(8, -92); c.quadraticCurveTo(14, -90, 18, -86); c.lineTo(22, 0); c.closePath(); c.fill();
    c.fillStyle = '#4f9a4a'; ell(c, -14, -6, 10, 5); c.fill(); ell(c, 12, -80, 8, 4); c.fill(); ell(c, -16, -50, 4, 7); c.fill();
    c.strokeStyle = '#ffe28a'; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -46); c.moveTo(0, -46); c.quadraticCurveTo(-10, -56, -8, -70); c.moveTo(-5, -58); c.lineTo(-13, -62); c.moveTo(0, -46); c.quadraticCurveTo(10, -56, 8, -70); c.moveTo(5, -58); c.lineTo(13, -62); c.stroke();
    c.fillStyle = 'rgba(255,226,138,.35)'; circ(c, 0, -48, 16); c.fill();
    c.strokeStyle = '#3d7f44'; c.lineWidth = 1.4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 30, 0); c.quadraticCurveTo(s * 34, -14, s * 28, -24); c.stroke(); for (let k = 0; k < 4; k++) leafShape(c, s * (31 - k * 0.6), -6 - k * 5, 3, 1.6, s * 0.8); }
  }],
  treehouse: [150, 196, (c) => {
    patch(c, 66, 20, 'rgba(110,180,90,.9)', 6, ['#ffd27a', '#ff9cc8', '#fff'], 23);
    roots(c, 0, 0, 46, '#5a3e28');
    trunk(c, 0, 0, 34, 150, '#7a5434', 2);
    canopy(c, -44, -150, 32, ['#1d5a2c', '#2f8a3e', '#62b85a']); canopy(c, 46, -156, 30, ['#1d5a2c', '#2f8a3e', '#62b85a']); canopy(c, 2, -178, 38, ['#1f602e', '#349444', '#6cc35e']);
    // the platform and house
    c.fillStyle = '#6a4a2c'; c.fillRect(-46, -86, 92, 6); c.fillStyle = '#4e3420'; c.fillRect(-46, -80, 92, 2);
    for (const x of [-40, 40]) { c.strokeStyle = '#5e4028'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, -80); c.lineTo(x * 0.3, -40); c.stroke(); }
    c.fillStyle = '#c99a62'; c.fillRect(-30, -122, 52, 36); c.fillStyle = '#a87a48'; for (let y = -118; y < -86; y += 6) c.fillRect(-30, y, 52, 1);
    c.fillStyle = '#4a7a3a'; c.beginPath(); c.moveTo(-36, -120); c.quadraticCurveTo(-4, -150, 28, -120); c.closePath(); c.fill();
    c.fillStyle = '#62a04a'; c.beginPath(); c.moveTo(-30, -122); c.quadraticCurveTo(-4, -144, 22, -122); c.closePath(); c.fill();
    c.fillStyle = '#3a2416'; c.beginPath(); c.arc(8, -86, 8, Math.PI, 0); c.lineTo(16, -86); c.fill(); c.fillStyle = '#8a5a34'; c.beginPath(); c.arc(8, -86, 6.5, Math.PI, 0); c.fill();
    c.fillStyle = '#ffe9a8'; circ(c, -16, -104, 6); c.fill(); c.strokeStyle = '#5a3a20'; c.lineWidth = 1.4; circ(c, -16, -104, 6); c.stroke(); c.beginPath(); c.moveTo(-22, -104); c.lineTo(-10, -104); c.moveTo(-16, -110); c.lineTo(-16, -98); c.stroke();
    // rope ladder
    c.strokeStyle = '#c8a878'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(30, -80); c.lineTo(30, -4); c.moveTo(40, -80); c.lineTo(40, -4); c.stroke();
    for (let y = -72; y < -4; y += 9) { c.beginPath(); c.moveTo(30, y); c.lineTo(40, y); c.stroke(); }
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-42, -86); c.lineTo(-42, -100); c.stroke(); c.fillStyle = '#ffd66b'; ell(c, -42, -96, 3.6, 4.6); c.fill();
    c.strokeStyle = '#ff9cc8'; c.lineWidth = 1; c.beginPath(); c.moveTo(-30, -124); c.quadraticCurveTo(-4, -114, 22, -124); c.stroke();
    for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; c.fillStyle = ['#ff9cc8', '#ffe28a', '#7fe8ff', '#a6e36b', '#ff9a52'][i]; tri(c, -30 + 52 * t - 2.5, -123 + Math.sin(t * Math.PI) * 6, -30 + 52 * t + 2.5, -123 + Math.sin(t * Math.PI) * 6, -30 + 52 * t, -118 + Math.sin(t * Math.PI) * 6); c.fill(); }
  }],
  oasis: [140, 140, (c) => {
    patch(c, 64, 20, 'rgba(120,180,100,.9)', 5, ['#ffe28a', '#ff9cc8'], 31);
    c.fillStyle = '#d8c08a'; ell(c, 0, -6, 46, 15); c.fill();
    const g = c.createLinearGradient(0, -18, 0, 4); g.addColorStop(0, '#9ff0f8'); g.addColorStop(1, '#2f8aa6');
    c.fillStyle = g; ell(c, 0, -6, 38, 11); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, -10, -9, 10, 2); c.fill(); ell(c, 12, -4, 6, 1.4); c.fill();
    c.fillStyle = '#3f8a55'; ell(c, 18, -6, 5, 2.4); c.fill(); c.fillStyle = '#ff9cc8'; flower(c, 18, -7, 1.4, '#ffd0e6');
    const palm = (x, h, lean) => {
      c.strokeStyle = '#9a7244'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x + lean * 0.4, -h * 0.5, x + lean, -h); c.stroke();
      c.strokeStyle = '#7a5434'; c.lineWidth = 1; for (let y = -16; y > -h; y -= 7) { const t = -y / h; c.beginPath(); c.moveTo(x + lean * t * t - 2.5, y); c.lineTo(x + lean * t * t + 2.5, y + 1); c.stroke(); }
      c.fillStyle = '#3d8a46';
      for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.55; leafShape(c, x + lean + Math.cos(a) * 14, -h + Math.sin(a) * 9 + 4, 15, 4, a); }
      c.fillStyle = '#7a5434'; circ(c, x + lean - 2, -h + 3, 2.4); c.fill(); circ(c, x + lean + 2.5, -h + 4, 2.4); c.fill();
    };
    palm(-34, 102, -8); palm(32, 82, 10);
    c.strokeStyle = '#4f9a4a'; c.lineWidth = 1.3; for (const x of [-42, -38, 40, 44]) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x + 1, -16); c.stroke(); }
  }],
  hearth: [104, 70, (c) => {
    patch(c, 48, 15, 'rgba(120,150,90,.85)', 4, ['#ffb02e', '#fff'], 37);
    const g = c.createRadialGradient(0, -10, 2, 0, -10, 34); g.addColorStop(0, 'rgba(255,170,80,.6)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = g; ell(c, 0, -10, 40, 18); c.fill();
    c.fillStyle = '#3a2a24'; ell(c, 0, -6, 26, 9); c.fill();
    c.strokeStyle = '#7a4a2a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -4); c.lineTo(12, -12); c.moveTo(-10, -12); c.lineTo(14, -3); c.stroke();
    c.fillStyle = '#ff9a3a'; flame(c, 0, -10, 11); c.fill(); c.fillStyle = '#ffe28a'; flame(c, 1, -9, 6); c.fill();
    const stones = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; stones.push([Math.cos(a) * 30, -6 + Math.sin(a) * 11]); }
    stones.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of stones) { c.fillStyle = '#8a7e78'; ell(c, x, y - 3, 7, 5); c.fill(); c.fillStyle = '#a89c96'; ell(c, x - 1.5, y - 5, 4, 2.4); c.fill(); c.fillStyle = 'rgba(255,140,60,.35)'; ell(c, x * 0.9, y - 2, 4, 1.5); c.fill(); }
    dots(c, 8, 0, -30, 18, 14, 1, '#ffcf7a', 41);
  }],
  pine: [108, 160, (c) => {
    patch(c, 50, 16, 'rgba(190,220,235,.9)', 0, [], 1);
    c.fillStyle = '#eef8ff'; ell(c, 0, -3, 42, 12); c.fill(); c.fillStyle = '#d4e8f6'; ell(c, 8, -1, 26, 6); c.fill();
    c.fillStyle = '#6a5040'; c.fillRect(-5, -26, 10, 26);
    const tiers = [[-26, 44, 40], [-56, 36, 34], [-84, 28, 28], [-108, 20, 24], [-128, 12, 20]];
    for (const [y, w, h] of tiers) {
      c.fillStyle = '#3e6a78'; tri(c, -w, y, w, y, 0, y - h); c.fill();
      c.fillStyle = '#5a8a98'; tri(c, -w * 0.7, y - 2, w * 0.2, y - 2, -w * 0.1, y - h * 0.9); c.fill();
      c.fillStyle = '#f4fbff'; c.beginPath(); c.moveTo(-w, y); for (let k = 0; k <= 6; k++) { const t = k / 6; c.lineTo(-w + 2 * w * t, y - (k % 2 ? 4 : 1)); } c.lineTo(w * 0.6, y - h * 0.3); c.lineTo(-w * 0.6, y - h * 0.3); c.closePath(); c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1;
    }
    c.fillStyle = '#fff6c0'; star(c, 0, -146, 6, 2.6, 5); c.fill();
    for (const [x, y] of [[-30, -28], [26, -54], [-20, -80], [16, -104], [34, -30]]) { c.strokeStyle = '#8ab4c8'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 5); c.stroke(); c.fillStyle = '#bfe4ff'; ell(c, x, y + 8, 3, 4); c.fill(); c.fillStyle = 'rgba(230,248,255,.6)'; circ(c, x, y + 8, 6); c.fill(); }
  }],
  tidepool: [128, 70, (c) => {
    patch(c, 60, 18, 'rgba(120,180,150,.85)', 0, [], 1);
    c.fillStyle = '#8a8088'; ell(c, 0, -8, 50, 17); c.fill();
    const g = c.createLinearGradient(0, -20, 0, 4); g.addColorStop(0, '#9ff4e4'); g.addColorStop(1, '#2a8a8a');
    c.fillStyle = g; ell(c, 0, -8, 40, 12); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, -12, -12, 10, 2); c.fill();
    for (const [x, y, r] of [[-46, -10, 9], [-38, -22, 7], [44, -12, 9], [34, -22, 6], [-10, 6, 6], [24, 4, 7]]) { c.fillStyle = '#9a909a'; ell(c, x, y, r, r * 0.65); c.fill(); c.fillStyle = '#b4acb4'; ell(c, x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.3); c.fill(); }
    c.fillStyle = '#ff8a6a'; star(c, 14, -8, 6, 2.4, 5); c.fill(); c.fillStyle = '#ffb08a'; circ(c, 14, -8, 1.4); c.fill();
    c.fillStyle = '#ffd0e6'; c.beginPath(); c.moveTo(-20, -4); c.quadraticCurveTo(-24, -12, -16, -12); c.quadraticCurveTo(-12, -8, -20, -4); c.fill();
    for (const [x, y, col] of [[2, -14, '#7fe8c8'], [-28, -6, '#8ac8ff'], [30, -4, '#c8a8ff']]) { c.fillStyle = col; c.globalAlpha = 0.85; tri(c, x - 2.5, y + 1.5, x + 2.5, y + 1, x, y - 2.5); c.fill(); c.globalAlpha = 1; }
    c.strokeStyle = '#3d8a6a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-4, -8); c.quadraticCurveTo(-8, -18, -2, -24); c.moveTo(0, -8); c.quadraticCurveTo(4, -16, 0, -22); c.stroke();
  }],
};
function buildHomeArt() {
  const res = 2;
  SPR.piece = {}; SPR.pieceUrl = {};
  for (const k of Object.keys(PIECE_DRAW)) {
    const [w, h, fn] = PIECE_DRAW[k];
    SPR.piece[k] = fitSprite('piece.' + k, w, h, 8, res, fn);
    const F = SPR.piece[k], ic = mkCanvas(96, 96), x = ic.getContext('2d'), sc = 84 / Math.max(F.w, F.h);
    x.translate(48, 48 + (F.h * sc) / 2 - 8 * sc); x.scale(sc, sc); fn(x);
    try { SPR.pieceUrl[k] = ic.toDataURL(); } catch (e) { SPR.pieceUrl[k] = ''; }
  }
  for (const id of FRIEND_KEYS) { const sp = SPR.wild['u_' + id]; if (!sp) SPR.wild['u_' + id] = SPR.wild[FRIENDS[id].sp]; }
}

// ---- rare friends (facing right, feet at 0,0) ----
function bunnyBody(c, fur, ear, cheek) {
  shade(c, 0, 0, 8, 2);
  c.fillStyle = fur; ell(c, -1.5, -5.5, 7, 5.2); c.fill(); circ(c, 4.6, -9.5, 4.4); c.fill();
  c.fillStyle = '#fff'; circ(c, -8, -6.5, 2.6); c.fill();
  c.fillStyle = fur; ell(c, 3, -17, 1.7, 5.4, -0.25); c.fill(); ell(c, 5.6, -16.5, 1.6, 5.2, 0.15); c.fill();
  c.fillStyle = ear; ell(c, 3.1, -16.5, 0.8, 3.8, -0.25); c.fill(); ell(c, 5.7, -16, 0.75, 3.6, 0.15); c.fill();
  c.fillStyle = '#2a1a1a'; circ(c, 6.4, -10.4, 1.05); c.fill(); c.fillStyle = cheek || '#ff8fab'; circ(c, 8.9, -8.8, 0.8); c.fill();
}
Object.assign(WILD_DRAW, {
  u_clover(c) {
    bunnyBody(c, '#e9f4cf', '#b6e08a');
    c.fillStyle = '#4fae3a'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; circ(c, 1 + Math.cos(a) * 1.9, -21.5 + Math.sin(a) * 1.9, 1.7); c.fill(); }
    c.strokeStyle = '#3d8a2e'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(1, -21.5); c.lineTo(2.5, -18); c.stroke();
    c.fillStyle = '#fff6a0'; star(c, -6, -13, 2, 0.8, 4); c.fill();
  },
  u_dune(c) {
    shade(c, 0, 0, 9, 2);
    c.fillStyle = '#e2b47a'; c.beginPath(); c.moveTo(-6, -5); c.quadraticCurveTo(-14, -6, -13, -12); c.quadraticCurveTo(-9, -9, -5, -8); c.fill();
    c.fillStyle = '#fff1dc'; circ(c, -13, -12, 1.6); c.fill();
    c.fillStyle = '#e8bc84'; ell(c, -1, -5.5, 7, 4.6); c.fill(); circ(c, 5, -9, 4.2); c.fill();
    c.strokeStyle = '#c9965a'; c.lineWidth = 1.3; for (const x of [-4, -1, 2, 4]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x, 0); c.stroke(); }
    c.fillStyle = '#e8bc84'; tri(c, 1.5, -11, 4.5, -11.5, 0, -22); c.fill(); tri(c, 5, -12, 8.5, -11, 8, -22.5); c.fill();
    c.fillStyle = '#ffc8b0'; tri(c, 2.2, -12, 4, -12.2, 1.2, -19.5); c.fill(); tri(c, 5.8, -12.5, 7.8, -11.8, 7.6, -20); c.fill();
    c.fillStyle = '#fff1dc'; ell(c, 7, -7.5, 3, 2); c.fill();
    c.fillStyle = '#2a1a1a'; circ(c, 6.6, -10, 0.95); c.fill(); circ(c, 9.6, -8, 0.7); c.fill();
  },
  u_cinder(c) {
    shade(c, 0, 0, 12, 1.8);
    c.strokeStyle = '#c84a2a'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(-12, -2, -14, -6); c.stroke();
    c.lineWidth = 1.4; for (const [x, s] of [[-4, -1], [3, 1]]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x + s * 2, 0); c.stroke(); }
    c.fillStyle = '#e8582e'; ell(c, -1, -4, 7, 3); c.fill(); ell(c, 7, -5, 3.6, 2.8); c.fill();
    c.fillStyle = '#ffd84a'; for (const [x, y] of [[-4, -5], [0, -5.8], [3, -4.6], [-7, -4], [6.4, -6.5]]) { circ(c, x, y, 0.9); c.fill(); }
    c.fillStyle = '#1a1214'; circ(c, 8.6, -6.2, 0.8); c.fill();
    c.fillStyle = '#ff9a52'; flame(c, -14, -7.5, 2.6); c.fill();
  },
  u_snowdrop(c) {
    bunnyBody(c, '#ffffff', '#cfe6ff', '#9ac8ff');
    c.fillStyle = '#5a8ad8'; ell(c, 3.6, -6.4, 4.4, 1.6, 0.2); c.fill(); c.fillRect(0.5, -6.4, 2, 5);
    c.fillStyle = '#8ab8ff'; c.fillRect(0.5, -3.5, 2, 1);
    c.fillStyle = '#dff2ff'; star(c, -6, -12, 2, 0.7, 6); c.fill();
  },
  u_pinch(c) {
    shade(c, 0, 0, 9, 2);
    c.strokeStyle = '#d8483a'; c.lineWidth = 1.2; c.lineCap = 'round'; for (const x of [2, 4.5, 7]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x + 1.5, 0); c.stroke(); }
    c.fillStyle = grad(c, -8, -16, 4, -2, ['#ffe0d0', '#ff9a8a', '#c86a6a']); circ(c, -2, -7.5, 7); c.fill();
    c.strokeStyle = 'rgba(255,240,230,.8)'; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * 0.45, r = 0.4 + i * 0.24; c.lineTo(-2 + Math.cos(a) * r, -7.5 + Math.sin(a) * r); } c.stroke();
    c.fillStyle = '#e8584a'; ell(c, 6, -4, 3.6, 2.6); c.fill(); circ(c, 10.5, -5.5, 2.4); c.fill(); c.fillStyle = '#f87a6a'; tri(c, 11, -7, 13.5, -6.4, 11.4, -5.4); c.fill();
    c.strokeStyle = '#e8584a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(6, -6); c.lineTo(5.5, -10); c.moveTo(8, -6); c.lineTo(9, -10); c.stroke();
    c.fillStyle = '#1a1214'; circ(c, 5.5, -10.4, 0.9); c.fill(); circ(c, 9, -10.4, 0.9); c.fill();
    c.fillStyle = '#2a2a3a'; c.beginPath(); c.moveTo(-8, -13); c.quadraticCurveTo(-2, -19, 4, -13); c.quadraticCurveTo(-2, -15, -8, -13); c.fill(); c.fillStyle = '#ffd66b'; circ(c, -2, -15.3, 0.8); c.fill();
  },
  u_lumen(c) {
    shade(c, 0, 0, 6, 1.5);
    const wing = (sx, sy, rx, ry, rot, col) => { c.fillStyle = col; ell(c, sx, sy, rx, ry, rot); c.fill(); };
    wing(-4, -11, 7, 4.6, -0.5, '#d8c8ff'); wing(-3, -6, 5, 3.4, 0.5, '#c4b0f0');
    c.fillStyle = '#9a7ae8'; circ(c, -6, -12, 1.6); c.fill(); circ(c, -4.5, -6, 1.2); c.fill();
    c.fillStyle = '#fff6e0'; ell(c, 1.5, -8, 2.4, 4.4, 0.3); c.fill(); circ(c, 3.4, -12, 2.2); c.fill();
    c.strokeStyle = '#c4b0f0'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, -13.5); c.quadraticCurveTo(6, -18, 8.5, -17.5); c.moveTo(3, -14); c.quadraticCurveTo(3.5, -18.5, 5.5, -19.5); c.stroke();
    c.fillStyle = '#1a1420'; circ(c, 4.4, -12.2, 0.75); c.fill();
    c.fillStyle = 'rgba(230,220,255,.5)'; circ(c, -3, -9, 9); c.fill();
  },
  u_pebble(c) {
    shade(c, 0, 0, 8, 1.8);
    c.fillStyle = '#cfe8f0'; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(0, -2.5, 6, -2); c.quadraticCurveTo(8.5, -3, 8.5, -6.5); c.quadraticCurveTo(10, -3, 9, 0); c.closePath(); c.fill();
    c.strokeStyle = '#b4d4e0'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(7.4, -6); c.lineTo(7, -9.5); c.moveTo(8.8, -6); c.lineTo(9.8, -9.2); c.stroke();
    c.fillStyle = '#1a1420'; circ(c, 7, -9.6, 0.65); c.fill(); circ(c, 9.8, -9.3, 0.65); c.fill();
    const g = c.createRadialGradient(-3, -9, 0.5, -1, -6.5, 6.4); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#f4ecff'); g.addColorStop(0.8, '#d8e8ff'); g.addColorStop(1, '#c8b8e8');
    c.fillStyle = g; circ(c, -1, -6.5, 6); c.fill();
    c.fillStyle = 'rgba(255,200,240,.35)'; ell(c, 1, -4.5, 3, 1.6, 0.4); c.fill();
    c.fillStyle = '#fff'; circ(c, -3.2, -9.4, 1.2); c.fill();
  },
  u_hazel(c) {
    shade(c, 0, 0, 8, 1.8);
    c.fillStyle = '#c99a5a'; c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-13, -4, -12, -10); c.quadraticCurveTo(-8, -8, -5, -7); c.fill();
    c.fillStyle = '#d8a868'; ell(c, -1, -4, 6.4, 4.2); c.fill(); circ(c, 4.4, -5.4, 3.6); c.fill();
    c.fillStyle = '#fff1dc'; ell(c, 1, -2.6, 4, 1.8); c.fill();
    c.fillStyle = '#e8c088'; circ(c, 2.6, -9, 2.4); c.fill(); c.fillStyle = '#ffc0b0'; circ(c, 2.6, -9, 1.3); c.fill();
    c.fillStyle = '#1a1214'; circ(c, 5.6, -6, 1.3); c.fill(); c.fillStyle = '#fff'; circ(c, 5.9, -6.4, 0.4); c.fill();
    c.fillStyle = '#ff8fab'; circ(c, 7.8, -4.8, 0.7); c.fill();
    c.fillStyle = '#7a5434'; ell(c, 3.6, -9.6, 3.6, 1.8); c.fill(); c.strokeStyle = '#5a3a20'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(3.6, -11.2); c.lineTo(4.2, -12.8); c.stroke();
  },
  u_silverhorn(c) {
    shade(c, 0, 0, 14, 3);
    c.strokeStyle = '#c4ccd8'; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const x of [-9, -5, 5, 9]) { c.beginPath(); c.moveTo(x, -14); c.lineTo(x + (x < 0 ? -0.6 : 0.6), 0); c.stroke(); }
    c.fillStyle = '#e4ecf6'; ell(c, 0, -17, 13, 7); c.fill();
    c.beginPath(); c.moveTo(6, -20); c.lineTo(12, -30); c.lineTo(16, -28); c.lineTo(12, -17); c.closePath(); c.fill(); circ(c, 14, -30, 4.6); c.fill(); ell(c, 17.6, -28.6, 3, 2.1); c.fill();
    c.fillStyle = '#c8d4e8'; ell(c, 2, -24, 8, 3); c.fill();
    c.strokeStyle = '#9fe4ff'; c.lineWidth = 1.6;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(13 + s * 1.5, -34); c.quadraticCurveTo(13 + s * 7, -42, 13 + s * 4, -52); c.moveTo(13 + s * 4.8, -41); c.lineTo(13 + s * 10, -45); c.moveTo(13 + s * 5, -47); c.lineTo(13 + s * 1, -53); c.moveTo(13 + s * 6, -44); c.lineTo(13 + s * 9, -50); c.stroke(); }
    c.fillStyle = '#e8f8ff'; star(c, 13, -36, 2.4, 1, 4); c.fill();
    c.fillStyle = '#1a1214'; circ(c, 15, -31, 0.95); c.fill(); circ(c, 19.8, -28.8, 0.8); c.fill();
    c.fillStyle = 'rgba(160,220,255,.3)'; circ(c, 13, -44, 12); c.fill();
  },
});
Object.assign(WILD_BOX, { u_clover: [22, 28], u_dune: [30, 28], u_cinder: [34, 14], u_snowdrop: [22, 26], u_pinch: [30, 24], u_lumen: [26, 24], u_pebble: [22, 18], u_hazel: [28, 16], u_silverhorn: [46, 58] });

// ---- tending icons ----
Object.assign(ICON_DRAW, {
  evolve(c) {
    c.fillStyle = 'rgba(255,226,138,.25)'; circ(c, 0, 0, 20); c.fill();
    c.strokeStyle = '#ffe28a'; c.lineWidth = 2.4; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); c.stroke(); }
    c.fillStyle = '#fff6c0'; star(c, 0, 0, 10, 4.4, 5); c.fill();
  },
  tend_speak(c) {
    c.fillStyle = '#fff6e8'; rrect(c, -18, -16, 36, 24, 9); c.fill(); tri(c, -8, 6, 0, 6, -12, 16); c.fill();
    c.fillStyle = '#ff9cc8'; circ(c, 0, -2, 4.4); c.fill(); for (const [x, y] of [[-6, -9], [-2, -11], [3, -11], [7, -8]]) { circ(c, x, y, 2); c.fill(); }
  },
  tend_song(c) {
    c.strokeStyle = '#ffd66b'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 14); c.quadraticCurveTo(-18, -4, -8, -16); c.moveTo(10, 14); c.quadraticCurveTo(18, -4, 8, -16); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); c.moveTo(-10, 14); c.lineTo(10, 14); c.moveTo(-9, -15); c.lineTo(9, -15); c.stroke();
    c.strokeStyle = '#fff6e0'; c.lineWidth = 1; for (const x of [-4, 0, 4]) { c.beginPath(); c.moveTo(x, -14); c.lineTo(x, 13); c.stroke(); }
    c.fillStyle = '#9ff0a8'; circ(c, 16, -14, 3); c.fill(); c.fillRect(18, -24, 1.6, 10);
  },
  tend_bloom(c) {
    c.fillStyle = '#7fc8ff'; rrect(c, -16, -4, 22, 18, 4); c.fill(); c.fillStyle = '#5aa0e0'; c.fillRect(-16, 4, 22, 3);
    c.strokeStyle = '#7fc8ff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, 2); c.lineTo(16, -8); c.moveTo(-14, -4); c.quadraticCurveTo(-6, -16, 2, -4); c.stroke();
    c.fillStyle = '#bfe8ff'; for (const [x, y] of [[18, -2], [20, 4], [15, 6]]) { ell(c, x, y, 1.2, 2); c.fill(); }
    flower(c, -8, -16, 4, '#ff9cc8', '#ffe28a');
  },
  tend_firefly(c) {
    c.fillStyle = 'rgba(200,255,200,.25)'; rrect(c, -12, -12, 24, 28, 6); c.fill();
    c.strokeStyle = '#d8f0e0'; c.lineWidth = 2; rrect(c, -12, -12, 24, 28, 6); c.stroke();
    c.fillStyle = '#8a6448'; c.fillRect(-10, -17, 20, 5);
    for (const [x, y] of [[-4, -2], [4, 4], [-2, 9], [5, -6]]) { c.fillStyle = 'rgba(230,255,140,.5)'; circ(c, x, y, 4.2); c.fill(); c.fillStyle = '#f4ffb0'; circ(c, x, y, 1.8); c.fill(); }
  },
  home(c) {
    c.fillStyle = '#c99a62'; c.fillRect(-13, -4, 26, 18); c.fillStyle = '#4a7a3a'; tri(c, -18, -2, 18, -2, 0, -18); c.fill();
    c.fillStyle = '#3a2416'; c.beginPath(); c.arc(0, 14, 5, Math.PI, 0); c.fill(); c.fillStyle = '#ffe9a8'; circ(c, -7, 3, 3); c.fill();
  },
  friend(c) {
    c.fillStyle = '#ffe28a'; star(c, 0, 0, 20, 9, 5); c.fill();
    c.fillStyle = '#c4507e'; circ(c, 0, 3, 4.2); c.fill(); for (const [x, y] of [[-5.5, -3], [-2, -6], [2, -6], [5.5, -3]]) { circ(c, x, y, 1.9); c.fill(); }
  },
  love(c) {
    c.fillStyle = '#ff7aa8'; c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-24, 0, -14, -20, 0, -8); c.bezierCurveTo(14, -20, 24, 0, 0, 16); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, -8, -6, 3.4, 2.2, -0.6); c.fill();
  },
  area(c) {
    c.fillStyle = '#2a3a30'; ell(c, 0, 0, 20, 14); c.fill();
    c.fillStyle = '#6cc35e'; c.beginPath(); c.moveTo(-14, 2); c.quadraticCurveTo(-10, -12, 2, -8); c.quadraticCurveTo(14, -10, 12, 2); c.quadraticCurveTo(4, 12, -14, 2); c.fill();
    c.fillStyle = '#9ff0a8'; circ(c, -4, -2, 3); c.fill(); circ(c, 5, -1, 2.4); c.fill();
    c.strokeStyle = '#ffe28a'; c.lineWidth = 1.6; ell(c, 0, 0, 20, 14); c.stroke();
  },
});

// ---- spirit evolutions: crowns, motes, spirit tails and halos, drawn in a critter's own 64-unit sprite space ----
const EVO_TOP = {};
// where the top of a critter's head (or ears) is, found from its sprite
function evoTop(id) {
  if (EVO_TOP[id]) return EVO_TOP[id];
  const ps = SPR.players[id];
  let top = { x: 2, y: -24 };
  if (ps) {
    try {
      const c = ps.cv.getContext('2d'), d = c.getImageData(0, 0, ps.S, ps.S).data;
      let y0 = -1;
      for (let y = 0; y < ps.S && y0 < 0; y++) for (let x = 0; x < ps.S; x++) if (d[(y * ps.S + x) * 4 + 3] > 140) { y0 = y; break; }
      if (y0 >= 0) {
        let sx = 0, n = 0;
        for (let y = y0; y < Math.min(ps.S, y0 + 8 * ps.res); y++) for (let x = 0; x < ps.S; x++) if (d[(y * ps.S + x) * 4 + 3] > 140) { sx += x; n++; }
        top = { x: n ? sx / n / ps.res - 32 : 0, y: y0 / ps.res - 32 };
      }
    } catch (e) { /* keep the default */ }
  }
  return (EVO_TOP[id] = top);
}
// a soft glow in the critter's own shape, in its evolution colour
const EVO_GLOW = {};
function evoGlow(id, col) {
  const key = id + col;
  if (EVO_GLOW[key]) return EVO_GLOW[key];
  const ps = SPR.players[id];
  if (!ps) return null;
  const cv = mkCanvas(ps.S, ps.S), c = cv.getContext('2d');
  c.filter = `blur(${ps.res * 1.6}px)`;
  c.drawImage(ps.fv, 0, 0);
  c.filter = 'none';
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, ps.S, ps.S);
  return (EVO_GLOW[key] = cv);
}
function drawEvoBack(c, id, stage, t) {
  if (stage < 2) return;
  const col = EVOS[id].col;
  const aura = (cl, sc, a) => { const g = evoGlow(id, cl); if (!g) return; c.globalAlpha = a; c.drawImage(g, -32 * sc, 4 - 36 * sc, 64 * sc, 64 * sc); c.globalAlpha = 1; };
  aura(col, 1.14, 0.42 + 0.1 * Math.sin(t * 2.6));
  if (stage >= 4) aura('#fff6c8', 1.24, 0.22 + 0.08 * Math.sin(t * 1.7));
  if (stage < 3) return;
  // spirit tails stream behind (critters face right in their sprite space)
  c.save(); c.lineCap = 'round';
  const n = stage >= 4 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const w = Math.sin(t * 2.4 + i * 1.7) * 5, sp = (i - (n - 1) / 2) * 7;
    c.globalAlpha = 0.5 - i * 0.08;
    c.strokeStyle = col; c.lineWidth = 6 - i;
    c.beginPath(); c.moveTo(-8, 8); c.bezierCurveTo(-18, 4 + sp, -26, -4 + sp + w, -33, -12 + sp + w * 1.3); c.stroke();
    c.globalAlpha = 0.75; c.strokeStyle = '#fffbe8'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-10, 7); c.bezierCurveTo(-19, 3 + sp, -26, -4 + sp + w, -32, -12 + sp + w * 1.3); c.stroke();
  }
  c.restore();
}
function drawEvoFront(c, id, stage, t) {
  if (stage < 1) return;
  const col = EVOS[id].col, top = evoTop(id), hx = top.x + 1, hy = top.y - 4 + Math.sin(t * 2) * 0.8;
  // a floating crown of flowers, golden leaves at the last stage
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI, x = hx + Math.cos(a) * 8, y = hy + Math.sin(a) * 3.2;
    if (stage >= 4) { c.fillStyle = i % 2 ? '#ffe28a' : '#ffd04a'; leafShape(c, x, y - 1, 3.4, 1.8, a + Math.PI / 2); }
    else flower(c, x, y, 1.9, col, '#fffbe0');
  }
  if (stage >= 4) { c.fillStyle = '#fff6c0'; star(c, hx, hy - 5, 3.2, 1.3, 5); c.fill(); }
  // motes of light circling the critter
  if (stage >= 2) {
    const m = stage >= 4 ? 5 : 3;
    for (let i = 0; i < m; i++) {
      const a = t * 1.8 + (i / m) * TAU, x = Math.cos(a) * 24, y = 4 + Math.sin(a) * 9;
      c.globalAlpha = 0.35; c.fillStyle = col; circ(c, x, y, 3.2); c.fill();
      c.globalAlpha = 1; c.fillStyle = '#fffbe8'; circ(c, x, y, 1.4); c.fill();
    }
  }
  // a halo
  if (stage >= 4) {
    c.globalAlpha = 0.85 + 0.15 * Math.sin(t * 3);
    c.strokeStyle = '#ffe28a'; c.lineWidth = 2; ell(c, hx, hy - 10, 10, 3.2); c.stroke();
    c.globalAlpha = 1;
  }
}
// critters whose forms are their own drawings (not the crown, aura and tails laid over the first one). Kit first (Dec 18)
// The number is how many evolved forms are drawn so far: that critter's line stops there until more are added (evoCap).
const EVO_OWN = { kit: 3 };   // Kit: three evolutions, four forms in all (Ben, Dec 19: "4 should be good enough")
function evoCap(id) { return EVO_OWN[id] || 4; }
function evoPortrait(id, stage, px) {
  const cv = mkCanvas(px, px), c = cv.getContext('2d');
  if (EVO_OWN[id]) { const B = kitFormBox(stage), w = B[2] - B[0], h = B[3] - B[1], k = px * 0.9 / Math.max(w, h); c.translate(px / 2 - (B[0] + w / 2) * k, px / 2 - (B[1] + h / 2) * k); c.scale(k, k); inkKit(c, { still: true, form: stage }, 'side'); return cv; }
  c.translate(px / 2 + px * 0.04, px / 2 + px * 0.07); c.scale(px / 84, px / 84);
  drawEvoBack(c, id, stage, 0.6);
  CRITTER_DRAW[id](c);
  drawEvoFront(c, id, stage, 0.6);
  return cv;
}

// ---- Sanctuary activities: the picnic table, ingredients, treats and glowbugs ----
HUB_DRAW.picnic = [96, 74, (c) => {
  c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, 0, 40, 8); c.fill();
  c.fillStyle = '#6a4a2c'; for (const x of [-30, 26]) c.fillRect(x, -22, 5, 22);
  c.fillStyle = '#8a6040'; c.fillRect(-40, -8, 80, 4); c.fillRect(-40, -38, 80, 4);
  c.fillStyle = '#f4ead8'; rrect(c, -36, -32, 72, 14, 3); c.fill();
  c.fillStyle = '#e8627a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) c.fillRect(-36 + i * 12, -32 + j * 7, 12, 7);
  c.fillStyle = '#d8b878'; ell(c, -14, -34, 10, 4); c.fill(); c.fillStyle = '#ff6fa8'; ell(c, -14, -36, 8, 3); c.fill();
  c.fillStyle = '#fff'; for (const x of [-18, -12, -8]) { circ(c, x, -37, 1); c.fill(); }
  c.fillStyle = '#b07a40'; c.beginPath(); c.moveTo(6, -32); c.lineTo(24, -32); c.lineTo(22, -44); c.lineTo(8, -44); c.closePath(); c.fill();
  c.strokeStyle = '#8a5a30'; c.lineWidth = 1.6; c.beginPath(); c.arc(15, -44, 7, Math.PI, 0); c.stroke();
  c.fillStyle = '#ffd84a'; circ(c, 11, -46, 2.4); c.fill(); c.fillStyle = '#9fe05a'; circ(c, 16, -47, 2.2); c.fill(); c.fillStyle = '#ff7a5a'; circ(c, 20, -45, 2.2); c.fill();
  c.fillStyle = '#7fe8ff'; c.globalAlpha = 0.85; rrect(c, 28, -42, 6, 9, 2); c.fill(); c.globalAlpha = 1;
}];
const INGR_DRAW = {
  berry: (c) => { c.fillStyle = '#c4507e'; circ(c, -5, 3, 8); c.fill(); circ(c, 6, 5, 7); c.fill(); c.fillStyle = '#ff6fa8'; circ(c, -6, 1, 6); c.fill(); circ(c, 5, 3, 5); c.fill(); c.fillStyle = '#fff'; circ(c, -8, -1, 1.6); c.fill(); c.fillStyle = '#3d8a46'; leafShape(c, 0, -9, 7, 3, -0.4); },
  dew: (c) => { c.fillStyle = '#5ac8ff'; c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(13, 2, 0, 13); c.quadraticCurveTo(-13, 2, 0, -16); c.fill(); c.fillStyle = '#d8f8ff'; ell(c, -4, 0, 3, 5, -0.3); c.fill(); c.fillStyle = '#fff6c0'; star(c, 8, -10, 4, 1.6, 4); c.fill(); },
  hip: (c) => { c.fillStyle = '#d84a3a'; ell(c, 0, 3, 9, 11); c.fill(); c.fillStyle = '#ff7a5a'; ell(c, -2, 1, 6, 8); c.fill(); c.fillStyle = '#3d6a2a'; tri(c, -6, -8, 6, -8, 0, -14); c.fill(); c.fillStyle = '#fff'; circ(c, -4, -2, 1.4); c.fill(); },
  cap: (c) => { mushroom(c, 0, 14, 12, 26, '#ffc84a', '#fff6e0'); },
  acorn: (c) => { c.fillStyle = '#c98a4a'; ell(c, 0, 4, 9, 11); c.fill(); c.fillStyle = '#7a5434'; ell(c, 0, -6, 11, 6); c.fill(); c.strokeStyle = '#5a3a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -11); c.lineTo(2, -16); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, -4, 4, 2.4, 5); c.fill(); },
};
for (const k of Object.keys(INGR_DRAW)) ICON_DRAW['ing_' + k] = INGR_DRAW[k];
for (const k of Object.keys(RECIPES)) {
  const R = RECIPES[k];
  ICON_DRAW['treat_' + k] = (c) => {
    c.fillStyle = '#f4ead8'; ell(c, 0, 10, 19, 6); c.fill(); c.fillStyle = '#d8ccb8'; ell(c, 0, 10, 15, 4); c.fill();
    if (k === 'soup' || k === 'stew') { c.fillStyle = '#c4a47a'; c.beginPath(); c.arc(0, 2, 13, 0, Math.PI); c.fill(); c.fillStyle = R.col; ell(c, 0, 2, 13, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [-5, 3]) { ell(c, x, -6, 1.6, 4); c.fill(); } }
    else if (k === 'candy') { for (const [x, y] of [[-7, 4], [6, 5], [0, -2]]) { c.fillStyle = R.col; circ(c, x, y, 5); c.fill(); c.fillStyle = '#fff'; circ(c, x - 1.6, y - 1.6, 1.4); c.fill(); } }
    else if (k === 'cookie' || k === 'bar') { c.fillStyle = R.col; rrect(c, -12, -4, 24, 12, k === 'bar' ? 2 : 6); c.fill(); c.fillStyle = 'rgba(80,40,20,.5)'; for (const [x, y] of [[-6, 0], [2, 3], [7, -1]]) { circ(c, x, y, 1.6); c.fill(); } }
    else { c.fillStyle = '#e8c890'; c.beginPath(); c.moveTo(-14, 8); c.lineTo(14, 8); c.lineTo(10, -4); c.lineTo(-10, -4); c.closePath(); c.fill(); c.fillStyle = R.col; ell(c, 0, -4, 11, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; circ(c, -4, -6, 1.8); c.fill(); circ(c, 4, -5, 1.4); c.fill(); }
  };
}
function drawBug(c, col, t, ph, sc) {
  const flap = Math.sin(t * 22 + ph) * 0.6;
  c.save(); c.scale(sc, sc);
  c.globalAlpha = 0.55; c.fillStyle = '#ffffff';
  ell(c, -3, -2, 3.4, 1.8 + flap, -0.6); c.fill(); ell(c, 3, -2, 3.4, 1.8 + flap, 0.6); c.fill();
  c.globalAlpha = 1; c.fillStyle = '#3a3040'; ell(c, 0, 0, 1.8, 2.6); c.fill();
  c.fillStyle = col; circ(c, 0, 2.2, 2.4); c.fill();
  c.restore();
}
for (const k of Object.keys(GLOWBUGS)) {
  const col = GLOWBUGS[k].col;
  ICON_DRAW['bug_' + k] = (c) => { const g = c.createRadialGradient(0, 4, 1, 0, 4, 22); g.addColorStop(0, col); g.addColorStop(0.45, col + '66'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; circ(c, 0, 4, 22); c.fill(); drawBug(c, col, 0.3, 0, 3.6); };
}
ICON_DRAW.request = (c) => { c.fillStyle = '#ffe28a'; circ(c, 0, 0, 17); c.fill(); c.fillStyle = '#5a3a20'; c.font = '700 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, 1); };

// ---- landmarks of the new areas ----
HUB_DRAW.glowstump = [84, 76, (c) => {
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 0, 0, 34, 8); c.fill();
  c.fillStyle = '#6a4a2c'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-22, -30); c.lineTo(22, -30); c.lineTo(26, 0); c.closePath(); c.fill();
  c.fillStyle = '#5a3c22'; for (const x of [-30, 24]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 4, -8, x + 8, -6); c.lineTo(x + 6, 0); c.fill(); }
  c.fillStyle = '#c8a070'; ell(c, 0, -30, 22, 7); c.fill(); c.strokeStyle = '#a07a4a'; c.lineWidth = 1; for (const r of [6, 12, 17]) { c.beginPath(); c.ellipse(0, -30, r, r * 0.3, 0, 0, TAU); c.stroke(); }
  // the open Glowbook
  c.fillStyle = '#3a5a8a'; c.beginPath(); c.moveTo(-16, -34); c.lineTo(0, -31); c.lineTo(16, -34); c.lineTo(16, -40); c.lineTo(0, -37); c.lineTo(-16, -40); c.closePath(); c.fill();
  c.fillStyle = '#fff6e0'; c.beginPath(); c.moveTo(-14, -36); c.lineTo(0, -33.5); c.lineTo(0, -46); c.lineTo(-14, -48); c.closePath(); c.fill(); c.beginPath(); c.moveTo(14, -36); c.lineTo(0, -33.5); c.lineTo(0, -46); c.lineTo(14, -48); c.closePath(); c.fill();
  c.fillStyle = '#ffd66b'; for (const [x, y] of [[-8, -42], [7, -43], [-4, -39]]) { circ(c, x, y, 1.6); c.fill(); }
  c.fillStyle = '#5ab04a'; leafShape(c, -24, -18, 7, 3, -0.8); leafShape(c, 22, -12, 6, 3, 0.7);
  mushroom(c, -30, 0, 14, 12, '#7fe8ff', 'rgba(255,255,255,.7)'); mushroom(c, 32, 0, 10, 9, '#ffd66b', 'rgba(255,255,255,.7)');
}];
HUB_DRAW.seedbox = [80, 70, (c) => {
  c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, 0, 32, 7); c.fill();
  c.fillStyle = '#8a6040'; rrect(c, -26, -26, 52, 26, 3); c.fill();
  c.fillStyle = '#a87a50'; for (const y of [-24, -15, -6]) { c.fillRect(-25, y, 50, 6); }
  c.strokeStyle = '#6a4428'; c.lineWidth = 1; for (const y of [-18, -9]) { c.beginPath(); c.moveTo(-25, y); c.lineTo(25, y); c.stroke(); }
  // little seed packets poking out
  for (const [x, col, a] of [[-14, '#ff6fa8', -0.15], [-2, '#ffd84a', 0.05], [10, '#7fe8ff', 0.18]]) { c.save(); c.translate(x, -26); c.rotate(a); c.fillStyle = '#f4ead8'; c.fillRect(-5, -14, 10, 14); c.fillStyle = col; circ(c, 0, -8, 3); c.fill(); c.restore(); }
  c.strokeStyle = '#7a5a3a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(24, -2); c.lineTo(36, -40); c.stroke();
  c.fillStyle = '#9aa0a8'; c.beginPath(); c.moveTo(33, -40); c.lineTo(41, -38); c.lineTo(42, -50); c.lineTo(34, -52); c.closePath(); c.fill();
  c.fillStyle = '#5ab04a'; leafShape(c, -30, -4, 7, 3, -0.6); leafShape(c, -22, -2, 6, 3, 0.4);
}];
ICON_DRAW.heartseed = (c) => {
  const g = c.createRadialGradient(0, 2, 2, 0, 2, 20); g.addColorStop(0, 'rgba(255,226,138,.85)'); g.addColorStop(1, 'rgba(255,226,138,0)'); c.fillStyle = g; circ(c, 0, 2, 20); c.fill();
  c.fillStyle = '#c86a3a'; c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(12, -6, 12, 12, 0, 14); c.bezierCurveTo(-12, 12, -12, -6, 0, -12); c.fill();
  c.fillStyle = '#ff9a6a'; c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(8, -4, 8, 9, 0, 11); c.bezierCurveTo(-3, 6, -3, -4, 0, -9); c.fill();
  c.fillStyle = '#ffe28a'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-4, 2, -5, -2, -2, -3); c.bezierCurveTo(-1, -3, 0, -2, 0, -1); c.bezierCurveTo(0, -2, 1, -3, 2, -3); c.bezierCurveTo(5, -2, 4, 2, 0, 6); c.fill();
  c.fillStyle = '#5ab04a'; leafShape(c, 3, -14, 6, 2.6, 0.5);
};
for (const k of ['hub', 'well', 'picnic', 'glade', 'garden']) {
  ICON_DRAW['area_' + k] = (c) => {
    const col = AREAS[k].col;
    c.fillStyle = 'rgba(10,14,20,.9)'; circ(c, 0, 0, 21); c.fill();
    const g = c.createRadialGradient(0, 2, 2, 0, 2, 19); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.55; c.fillStyle = g; circ(c, 0, 2, 19); c.fill(); c.globalAlpha = 1;
    if (k === 'hub') { c.fillStyle = '#7a5434'; c.fillRect(-3, -2, 6, 14); c.fillStyle = '#5ab04a'; circ(c, 0, -6, 10); c.fill(); circ(c, -7, -1, 6); c.fill(); circ(c, 7, -1, 6); c.fill(); c.fillStyle = '#ffe28a'; circ(c, 0, 4, 2.4); c.fill(); }
    else if (k === 'well') { c.fillStyle = '#9aa0a8'; ell(c, 0, 4, 14, 7); c.fill(); c.fillStyle = '#1a2a4a'; ell(c, 0, 3, 10, 4.5); c.fill(); c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(-1, 2.5, 3, 0.6, 5.6); c.fill(); }
    else if (k === 'picnic') { c.fillStyle = '#f4ead8'; c.fillRect(-12, -2, 24, 8); c.fillStyle = '#e8627a'; for (let i = 0; i < 4; i++) if (i % 2 === 0) c.fillRect(-12 + i * 6, -2, 6, 4); c.fillStyle = '#ff6fa8'; ell(c, -3, -4, 5, 2.4); c.fill(); c.fillStyle = '#6a4a2c'; c.fillRect(-10, 6, 2, 6); c.fillRect(8, 6, 2, 6); }
    else if (k === 'glade') { drawBug(c, '#ffd66b', 0.3, 0, 2.6); c.fillStyle = '#fff6c0'; for (const [x, y] of [[-9, -6], [9, -8], [6, 8]]) { circ(c, x, y, 1.4); c.fill(); } }
    else { c.fillStyle = '#6a4a30'; ell(c, 0, 7, 13, 5); c.fill(); c.strokeStyle = '#3d8a46'; c.lineWidth = 2; for (const o of [-5, 5]) { c.beginPath(); c.moveTo(o, 6); c.lineTo(o, -4); c.stroke(); } c.fillStyle = '#5ab04a'; leafShape(c, -8, -5, 5, 2.4, -0.6); leafShape(c, 8, -5, 5, 2.4, 0.6); c.fillStyle = '#ff6fa8'; circ(c, -5, -6, 2.4); c.fill(); c.fillStyle = '#ffd84a'; circ(c, 5, -6, 2.4); c.fill(); }
  };
}
