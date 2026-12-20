// ---------- the Spirit Realm's art: Hoshiko the kitsune, her tails, little spirit foxes, torii, stone lanterns, spirit trees ----------
// Hoshiko faces you, hovering, the hem of her robe at (0,0); about 165 px tall in world units. A tall, slender goddess:
// a fitted white kimono cinched by a gold obi, a deep indigo star-embroidered robe draped low off her shoulders and trailing
// behind her, silver hair to her knees, a gold crescent crown. Her raised hand holds foxfire (drawn live, with her tails).
const KIT = { H: 165, HAND: [24.5, -126], FACE: -141, ROOT: [0, -84] };
const KIT_SKIN = ['#fff1ea', '#fbe3d8', '#efcdbf'];
function kitBody(c, t, blink) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  // ---- behind her: silver hair falling to her knees ----
  c.fillStyle = grad(c, 0, -160, 0, -38, ['#f6f2ff', '#ddd4f6', '#bfb2e8']);
  c.beginPath(); c.moveTo(-10, -154); c.bezierCurveTo(-12, -162, -6, -165.5, 0, -165.5); c.bezierCurveTo(6, -165.5, 12, -162, 10, -154); c.lineTo(-10, -154);
  c.moveTo(-10, -154);
  c.bezierCurveTo(-22, -146, -22, -124, -24, -104); c.bezierCurveTo(-26, -86, -30, -66, -27, -44);
  c.quadraticCurveTo(-24, -38, -20, -44); c.quadraticCurveTo(-17, -36, -12, -42); c.quadraticCurveTo(-6, -34, 0, -42); c.quadraticCurveTo(7, -35, 12, -43); c.quadraticCurveTo(18, -37, 22, -45); c.quadraticCurveTo(27, -40, 29, -48);
  c.bezierCurveTo(31, -70, 27, -88, 25, -104); c.bezierCurveTo(23, -124, 22, -146, 10, -154); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(160,140,210,.35)'; c.lineWidth = 0.7;
  for (const x of [-20, -13, -6, 6, 13, 21]) { c.beginPath(); c.moveTo(x * 0.55, -140); c.bezierCurveTo(x * 1.05, -110, x * 1.15, -80, x * 1.08, -48); c.stroke(); }
  // ---- the indigo outer robe: its back panel trails to the ground behind her ----
  const robe = (y0, y1) => grad(c, 0, y0, 0, y1, ['#4a3c9a', '#2f2873', '#231d58']);
  c.fillStyle = robe(-110, 0);
  c.beginPath(); c.moveTo(-20, -106); c.bezierCurveTo(-24, -70, -27, -36, -36, 2); c.quadraticCurveTo(-18, 6, 0, 4.5); c.quadraticCurveTo(20, 6, 38, 0);
  c.bezierCurveTo(29, -36, 26, -70, 22, -108); c.closePath(); c.fill();
  // its crimson lining shows at the trailing edge, with gold trim
  c.strokeStyle = '#c23552'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-36, 2); c.quadraticCurveTo(-18, 6, 0, 4.5); c.quadraticCurveTo(20, 6, 38, 0); c.stroke();
  c.strokeStyle = '#f2c45a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-35, -1); c.quadraticCurveTo(-18, 3, 0, 1.5); c.quadraticCurveTo(20, 3, 37, -3); c.stroke();
  kitStars(c, [[-27, -16], [-24, -34], [28, -12], [25, -30], [-31, -4], [33, -5]]);
  // ---- the fitted white kimono: a slender column, gently curving at the hip, flaring into a soft hem ----
  c.fillStyle = grad(c, 0, -100, 0, 0, ['#ffffff', '#f6f2fd', '#e4dcf3']);
  c.beginPath(); c.moveTo(-8, -98);
  c.bezierCurveTo(-11.5, -92, -14.2, -84, -13.8, -77); c.bezierCurveTo(-13.2, -64, -10.4, -48, -10.6, -32); c.bezierCurveTo(-11, -18, -16, -8, -22, 1);
  c.quadraticCurveTo(-10, 4, 0, 3); c.quadraticCurveTo(11, 4, 22, 0);
  c.bezierCurveTo(16, -8, 11.8, -18, 11.4, -32); c.bezierCurveTo(11, -48, 14.2, -64, 15, -77); c.bezierCurveTo(15.6, -84, 12.4, -92, 8.5, -98); c.closePath(); c.fill();
  // the front overlap of the kimono, folds, and a gold-trimmed hem
  c.strokeStyle = 'rgba(150,130,200,.45)'; c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(1, -92); c.bezierCurveTo(3, -60, 6, -30, 12, 1); c.stroke();
  c.strokeStyle = 'rgba(150,130,200,.22)'; c.lineWidth = 0.8;
  for (const [x0, x1] of [[-6, -13], [-2, -5], [8, 14]]) { c.beginPath(); c.moveTo(x0, -70); c.quadraticCurveTo((x0 + x1) / 2, -30, x1, 0); c.stroke(); }
  c.fillStyle = '#c23552'; c.beginPath(); c.moveTo(-22, 1); c.quadraticCurveTo(-10, 4, 0, 3); c.quadraticCurveTo(11, 4, 22, 0); c.lineTo(20.4, -4); c.quadraticCurveTo(10, 0, 0, -1); c.quadraticCurveTo(-10, 0, -20.4, -3); c.closePath(); c.fill();
  c.strokeStyle = '#f2c45a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-20.4, -3.4); c.quadraticCurveTo(-10, -0.4, 0, -1.4); c.quadraticCurveTo(10, -0.4, 20.4, -4.4); c.stroke();
  // a little embroidery of falling petals on the skirt
  c.fillStyle = 'rgba(232,140,170,.55)';
  for (const [x, y, a] of [[-8, -22, 0.4], [-4, -12, -0.3], [9, -18, 0.8], [-10, -40, 1.2], [6, -8, 0.2]]) { ell(c, x, y, 1.6, 0.9, a); c.fill(); }
  // ---- her bodice: the white kimono close at the waist, its collar crossed in crimson, worn low off the shoulders ----
  c.fillStyle = grad(c, 0, -120, 0, -96, ['#ffffff', '#f4effc']);
  c.beginPath(); c.moveTo(-8, -98); c.bezierCurveTo(-9.6, -102, -13.4, -106, -13, -111); c.quadraticCurveTo(-12.8, -114, -13.5, -116.5);
  c.quadraticCurveTo(-6, -114.5, 0, -109.5); c.quadraticCurveTo(6, -114.5, 13.5, -116.5); c.quadraticCurveTo(12.8, -114, 13, -111);
  c.bezierCurveTo(13.4, -106, 9.8, -102, 8.5, -98); c.closePath(); c.fill();
  c.fillStyle = 'rgba(170,150,215,.22)'; c.beginPath(); c.moveTo(-11.5, -106.6); c.quadraticCurveTo(-6, -103.6, -1, -106.4); c.quadraticCurveTo(-6, -105.2, -11.5, -106.6); c.fill();
  c.beginPath(); c.moveTo(11.5, -106.6); c.quadraticCurveTo(6, -103.6, 1, -106.4); c.quadraticCurveTo(6, -105.2, 11.5, -106.6); c.fill();
  // the crossed collar edged in crimson and gold
  c.strokeStyle = '#c23552'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-13.5, -116.3); c.quadraticCurveTo(-6, -114.2, 0.8, -108.6); c.moveTo(13.5, -116.3); c.quadraticCurveTo(6, -114.2, -0.8, -108.6); c.stroke();
  c.strokeStyle = '#f2c45a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-13.2, -115.2); c.quadraticCurveTo(-6, -113.1, 0.4, -107.6); c.stroke();
  // ---- the obi: wide gold silk cinching her waist, a crimson cord, a jewel and a tassel ----
  c.fillStyle = grad(c, 0, -104, 0, -91, ['#ffe9a8', '#f2c45a', '#d89a32']);
  c.beginPath(); c.moveTo(-9.5, -104); c.quadraticCurveTo(0, -102, 10, -104); c.lineTo(9.6, -91.5); c.quadraticCurveTo(0, -89.5, -9.2, -91.5); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(170,110,30,.5)'; c.lineWidth = 0.6; for (const y of [-101, -94.5]) { c.beginPath(); c.moveTo(-9.4, y); c.quadraticCurveTo(0, y + 1.8, 9.8, y); c.stroke(); }
  c.strokeStyle = '#c23552'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-9.4, -97.6); c.quadraticCurveTo(0, -95.6, 9.8, -97.6); c.stroke();
  c.fillStyle = '#7fd0ff'; circ(c, 0.6, -96.6, 1.6); c.fill(); c.fillStyle = '#ffffff'; circ(c, 0.2, -97.1, 0.5); c.fill();
  c.strokeStyle = '#c23552'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0.6, -95); c.quadraticCurveTo(1.5, -88, 0.4, -80); c.stroke();
  c.fillStyle = '#c23552'; c.beginPath(); c.moveTo(-0.8, -81); c.lineTo(1.6, -81); c.lineTo(2.2, -74); c.lineTo(-1.4, -74); c.closePath(); c.fill();
  // ---- shoulders, neck, collarbones and arms: bare where the robe has slipped low ----
  c.fillStyle = grad(c, 0, -132, 0, -110, KIT_SKIN);
  c.beginPath(); c.moveTo(-2.8, -131); c.lineTo(-3.2, -124.5); c.quadraticCurveTo(-10, -122.5, -15.5, -120); c.quadraticCurveTo(-18, -118.5, -17.8, -115.5);
  c.lineTo(-13.5, -116.5); c.quadraticCurveTo(-6, -114.5, 0, -109.5); c.quadraticCurveTo(6, -114.5, 13.5, -116.5); c.lineTo(18, -115.5);
  c.quadraticCurveTo(18.2, -118.5, 15.5, -120); c.quadraticCurveTo(10, -122.5, 3.2, -124.5); c.lineTo(2.8, -131); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(200,140,130,.45)'; c.lineWidth = 0.6;
  c.beginPath(); c.moveTo(-1.6, -119.4); c.quadraticCurveTo(-5.5, -120.6, -10, -119.8); c.moveTo(1.6, -119.4); c.quadraticCurveTo(5.5, -120.6, 10, -119.8); c.stroke();
  c.beginPath(); c.moveTo(-2.4, -127); c.quadraticCurveTo(0, -125.6, 2.4, -127); c.stroke();
  // arms: the one on your left lowered, its hand resting at the obi; the one on your right raised, palm up
  c.fillStyle = grad(c, 0, -122, 0, -94, KIT_SKIN);
  c.beginPath(); c.moveTo(-16.5, -119); c.quadraticCurveTo(-19.5, -110, -19, -102); c.quadraticCurveTo(-13, -97, -5.5, -96.5); c.quadraticCurveTo(-5, -99.2, -8, -99.8);
  c.quadraticCurveTo(-13, -101, -15.2, -104); c.quadraticCurveTo(-15, -111, -13.6, -116.4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(16.6, -119); c.quadraticCurveTo(20.5, -112, 21.5, -105); c.quadraticCurveTo(24.5, -114, 25.5, -122.5); c.quadraticCurveTo(23.4, -123.6, 22.2, -121.2);
  c.quadraticCurveTo(20.4, -113, 19.4, -110); c.quadraticCurveTo(17.4, -114, 13.6, -116.4); c.closePath(); c.fill();
  // hands: slender, the raised one cupped beneath the foxfire
  c.fillStyle = '#fbe6dc'; ell(c, -5.6, -97.6, 2.6, 1.7, 0.2); c.fill();
  c.beginPath(); c.moveTo(21.4, -122.4); c.quadraticCurveTo(24, -127.4, 28.6, -125.4); c.quadraticCurveTo(27.6, -122.8, 25.4, -122); c.closePath(); c.fill();
  // ---- the robe's great sleeves, hanging from her elbows, indigo with crimson lining and gold stars ----
  // left sleeve: from the lowered elbow down past her hip
  c.fillStyle = robe(-112, -40);
  c.beginPath(); c.moveTo(-14.5, -112); c.quadraticCurveTo(-21, -114, -23.5, -106); c.bezierCurveTo(-28, -90, -33, -66, -35, -46);
  c.quadraticCurveTo(-27, -40, -18, -45); c.bezierCurveTo(-17, -62, -15.5, -82, -14.8, -100); c.closePath(); c.fill();
  c.fillStyle = '#c23552'; c.beginPath(); c.moveTo(-35, -46); c.quadraticCurveTo(-27, -40, -18, -45); c.quadraticCurveTo(-26, -43.5, -33.4, -48.5); c.closePath(); c.fill();
  c.strokeStyle = '#f2c45a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-34.6, -47); c.quadraticCurveTo(-27, -41.6, -18.3, -46); c.moveTo(-23.5, -106); c.bezierCurveTo(-28, -90, -33, -66, -35, -46); c.stroke();
  // right sleeve: from the raised forearm, falling in a long curtain
  c.fillStyle = robe(-120, -48);
  c.beginPath(); c.moveTo(17, -114); c.quadraticCurveTo(22, -112, 23.6, -117.5); c.bezierCurveTo(30, -102, 36, -80, 38, -54);
  c.quadraticCurveTo(30, -47, 21, -52); c.bezierCurveTo(20, -70, 19, -90, 17.6, -104); c.closePath(); c.fill();
  c.fillStyle = '#c23552'; c.beginPath(); c.moveTo(38, -54); c.quadraticCurveTo(30, -47, 21, -52); c.quadraticCurveTo(29, -50.6, 36.4, -56.4); c.closePath(); c.fill();
  c.strokeStyle = '#f2c45a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(37.6, -55); c.quadraticCurveTo(30, -48.6, 21.3, -53); c.moveTo(23.6, -117.5); c.bezierCurveTo(30, -102, 36, -80, 38, -54); c.stroke();
  kitStars(c, [[-26, -78], [-30, -58], [-22, -94], [29, -86], [33, -66], [26, -100]]);
  // ---- her face: a fine oval, a pointed chin ----
  c.fillStyle = grad(c, 0, -153, 0, -130, ['#fff5ee', '#fbe6dc', '#f4d6ca']);
  c.beginPath(); c.moveTo(-8.2, -145); c.bezierCurveTo(-8.4, -138, -5.8, -133, 0, -130.4); c.bezierCurveTo(5.8, -133, 8.4, -138, 8.2, -145);
  c.quadraticCurveTo(8, -153, 0, -153.4); c.quadraticCurveTo(-8, -153, -8.2, -145); c.fill();
  // ears: tall white fox ears with gold tips and a blush of pink inside
  for (const sd of [-1, 1]) {
    c.fillStyle = grad(c, 0, -178, 0, -150, ['#ffd27a', '#fff6e2', '#ffffff']);
    c.beginPath(); c.moveTo(sd * 4.5, -158); c.quadraticCurveTo(sd * 8.5, -170, sd * 12.4, -176); c.quadraticCurveTo(sd * 15, -164, sd * 12.6, -153.5); c.closePath(); c.fill();
    c.fillStyle = '#ffc3d2'; c.beginPath(); c.moveTo(sd * 7, -158.5); c.quadraticCurveTo(sd * 10, -166.5, sd * 12, -170.5); c.quadraticCurveTo(sd * 13.2, -163, sd * 11.8, -156.5); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(160,140,210,.45)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(sd * 4.5, -158); c.quadraticCurveTo(sd * 8.5, -170, sd * 12.4, -176); c.quadraticCurveTo(sd * 15, -164, sd * 12.6, -153.5); c.stroke();
  }
  // ---- eyes: large almond eyes, half-lidded, amber-gold, with long lashes lifting at the outer corner and a crimson wing ----
  for (const sd of [-1, 1]) {
    const ex = sd * 4.1, ey = -142.5, x0 = sd * 1.2, x1 = sd * 7.4;
    c.fillStyle = 'rgba(214,74,110,.17)'; c.beginPath(); c.moveTo(sd * 2.4, -144.6); c.quadraticCurveTo(sd * 5.6, -146.8, sd * 9.2, -145.6); c.quadraticCurveTo(sd * 6.4, -144.4, sd * 2.4, -144.6); c.fill();
    if (blink) {
      c.strokeStyle = '#3a2238'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, -142.4); c.quadraticCurveTo(ex, -140.6, x1, -142.8); c.quadraticCurveTo(sd * 8.2, -143, sd * 8.8, -143.9); c.stroke();
      c.lineWidth = 0.5; for (const k of [0.5, 0.72, 0.9]) { const x = sd * (1.1 + 6.2 * k), y = -142.6 + Math.sin(k * Math.PI) * 1.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sd * 0.5, y + 1.4); c.stroke(); }
    } else {
      c.save(); c.beginPath(); c.moveTo(x0, -142.3); c.bezierCurveTo(sd * 2.6, -144.6, sd * 5.4, -145, x1, -143.6); c.bezierCurveTo(sd * 6.2, -140.8, sd * 2.8, -140.5, x0, -142.3); c.clip();
      c.fillStyle = '#fffaf2'; c.fillRect(ex - 5, ey - 4, 10, 8);
      const ig = c.createRadialGradient(ex, ey + 0.3, 0.2, ex, ey + 0.3, 2.3); ig.addColorStop(0, '#ffe8a8'); ig.addColorStop(0.5, '#eda640'); ig.addColorStop(1, '#9c561c');
      c.fillStyle = ig; circ(c, ex, ey + 0.3, 2.25); c.fill();
      c.fillStyle = '#3a1c18'; ell(c, ex, ey + 0.35, 0.8, 1.2); c.fill();
      c.fillStyle = '#ffffff'; circ(c, ex - sd * 0.7, ey - 0.55, 0.6); c.fill(); circ(c, ex + sd * 0.8, ey + 1.1, 0.28); c.fill();
      c.fillStyle = 'rgba(60,30,60,.26)'; c.fillRect(ex - 5, ey - 4, 10, 2.2);   // the soft shadow of a heavy upper lid
      c.restore();
      // the lash line: fine at the inner corner, fuller toward the lifted outer corner
      c.strokeStyle = '#2e1a2c'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x0, -142.3); c.bezierCurveTo(sd * 2.6, -144.6, sd * 5.4, -145, x1, -143.6); c.stroke();
      c.lineWidth = 1.05; c.beginPath(); c.moveTo(sd * 3, -144.4); c.quadraticCurveTo(sd * 5.6, -145.1, x1, -143.6); c.quadraticCurveTo(sd * 8.2, -143.4, sd * 8.9, -144.5); c.stroke();
      c.lineWidth = 0.45; c.beginPath(); for (const [a, b, l] of [[7.4, -143.9, 1.4], [6.5, -144.5, 1.2], [5.4, -144.8, 0.9]]) { c.moveTo(sd * a, b); c.lineTo(sd * (a + 0.7), b - l); } c.stroke();
      c.strokeStyle = 'rgba(120,70,90,.4)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(sd * 2.4, -141.2); c.quadraticCurveTo(ex, -140.3, sd * 6.6, -141.9); c.stroke();
    }
    c.strokeStyle = '#d23a58'; c.lineWidth = 0.55; c.beginPath(); c.moveTo(sd * 7.6, -143.2); c.quadraticCurveTo(sd * 8.8, -143.5, sd * 9.7, -144.8); c.stroke();
    c.strokeStyle = '#b4a2d2'; c.lineWidth = 0.55; c.beginPath(); c.moveTo(sd * 1.9, -147.4); c.quadraticCurveTo(sd * 4.6, -149.4, sd * 7.9, -148.4); c.stroke();
  }
  // a hint of a nose, red lips with a knowing little smile, soft blush
  c.strokeStyle = 'rgba(200,140,130,.6)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(0.4, -139.6); c.quadraticCurveTo(0.9, -137.8, 0.1, -137.2); c.stroke();
  c.fillStyle = '#d8485e'; c.beginPath(); c.moveTo(-2.2, -134.4); c.quadraticCurveTo(-0.9, -135.4, 0, -134.9); c.quadraticCurveTo(0.9, -135.4, 2.2, -134.4); c.quadraticCurveTo(0, -134, -2.2, -134.4); c.fill();
  c.fillStyle = '#e25a70'; c.beginPath(); c.moveTo(-2, -134.2); c.quadraticCurveTo(0, -134.6, 2, -134.2); c.quadraticCurveTo(0, -132.3, -2, -134.2); c.fill();
  c.strokeStyle = '#9e2440'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(-2.4, -134.3); c.quadraticCurveTo(0, -134, 2.4, -134.3); c.quadraticCurveTo(2.7, -134.5, 2.85, -134.8); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; ell(c, -0.6, -133.3, 0.8, 0.3); c.fill();
  c.fillStyle = 'rgba(255,140,165,.22)'; ell(c, -5.4, -137.6, 2.4, 1.1); c.fill(); ell(c, 5.4, -137.6, 2.4, 1.1); c.fill();
  // ---- hair in front: bangs parted to show a crimson mark, and long locks flowing over her shoulders ----
  c.fillStyle = grad(c, 0, -158, 0, -136, ['#ffffff', '#f1edfd']);
  c.beginPath(); c.moveTo(-9, -143); c.bezierCurveTo(-11.5, -154, -7, -160.5, 0, -160.5); c.bezierCurveTo(7, -160.5, 11.5, -154, 10, -144);
  c.quadraticCurveTo(7.6, -150, 3.2, -151.4); c.quadraticCurveTo(1.4, -149.6, 0.6, -150.8); c.quadraticCurveTo(-0.6, -149.6, -2.4, -151.2); c.quadraticCurveTo(-7, -150, -9, -143); c.closePath(); c.fill();
  c.fillStyle = '#d23a58'; c.beginPath(); c.moveTo(0, -150.4); c.quadraticCurveTo(1.1, -148.6, 0, -146.8); c.quadraticCurveTo(-1.1, -148.6, 0, -150.4); c.fill();
  c.fillStyle = grad(c, 0, -150, 0, -96, ['#ffffff', '#ebe5fb', '#d9d0f3']);
  // long locks on both sides, flowing over her shoulders and curling in toward her chest
  for (const sd of [-1, 1]) {
    c.fillStyle = grad(c, 0, -150, 0, -104, ['#ffffff', '#ece6fb', '#d6ccf2']);
    c.beginPath(); c.moveTo(sd * 7, -150); c.bezierCurveTo(sd * 12.8, -146, sd * 13.6, -134, sd * 15, -125); c.bezierCurveTo(sd * 16.4, -117, sd * 15.6, -110, sd * 12.4, -104.5);
    c.quadraticCurveTo(sd * 10.6, -102.6, sd * 9.4, -103.4); c.quadraticCurveTo(sd * 11.6, -106, sd * 12, -110); c.bezierCurveTo(sd * 12.4, -116, sd * 10.6, -122, sd * 9.8, -128); c.bezierCurveTo(sd * 9, -135, sd * 8, -140, sd * 7.4, -145); c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(160,140,210,.45)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-10, -140); c.bezierCurveTo(-12.4, -130, -14.4, -118, -12.4, -107); c.moveTo(10, -140); c.bezierCurveTo(12.4, -130, 14.4, -118, 12.4, -107); c.moveTo(-4, -158); c.quadraticCurveTo(-7.4, -153, -8.4, -146); c.moveTo(4, -158.5); c.quadraticCurveTo(7.8, -153, 8.8, -146); c.stroke();
  // ---- ornaments: a gold crescent crown, a crimson camellia, gold pins with chains that sway ----
  c.fillStyle = '#f2c45a'; c.beginPath(); c.arc(0, -161.5, 4.6, Math.PI * 0.9, Math.PI * 2.1); c.arc(0, -162.9, 3.5, Math.PI * 2.05, Math.PI * 0.95, true); c.closePath(); c.fill();
  c.fillStyle = '#fff3c4'; circ(c, 0, -166.6, 1.1); c.fill();
  c.fillStyle = '#c23552'; for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 0.3; ell(c, -9.6 + Math.cos(a) * 1.8, -155.2 + Math.sin(a) * 1.8, 1.7, 1.2, a); c.fill(); }
  c.fillStyle = '#ffd36b'; circ(c, -9.6, -155.2, 0.9); c.fill();
  c.strokeStyle = '#f2c45a'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(7.6, -155.6); c.lineTo(13.6, -159.4); c.moveTo(8, -153.6); c.lineTo(14.4, -156); c.stroke();
  c.lineWidth = 0.4; for (const [x, l] of [[10.2, 7], [11.6, 9.5], [13, 6]]) { c.beginPath(); c.moveTo(x, -156.8); c.lineTo(x + 0.6, -156.8 + l); c.stroke(); c.fillStyle = '#e24a64'; circ(c, x + 0.6, -156.2 + l, 0.6); c.fill(); }
}
// little gold stars scattered over the indigo robe
function kitStars(c, pts) {
  c.fillStyle = 'rgba(255,214,120,.85)';
  for (const [x, y] of pts) star(c, x, y, 1.7, 0.6, 4), c.fill();
  c.fillStyle = 'rgba(255,240,200,.6)'; for (const [x, y] of pts) { circ(c, x + 3, y + 4, 0.45); c.fill(); }
}
// her nine tails: long plumes fanned out behind her like a crown of light, white with gold tips that glow; they sway
const KIT_TAILS = [-172, -152, -132, -112, -90, -68, -48, -28, -8].map((deg, i) => ({ a: deg * Math.PI / 180, len: 140 - Math.abs(i - 4) * 5 + ((i * 5) % 3) * 6, w: 18.5 - Math.abs(i - 4) * 0.5, ph: i * 1.7, back: i % 2 === 0 }));
const KIT_TIPS = [];   // where each tail's tip is this frame, for the glow pass
function bezPt(p0, p1, p2, p3, u) { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }
function drawKitTails(c, t, k) {
  k = k || 1;
  const N = 30, dir = (q, r) => [Math.cos(q) * r, Math.sin(q) * r];
  KIT_TIPS.length = 0;
  for (const layer of [true, false]) for (let i = 0; i < KIT_TAILS.length; i++) {
    const T = KIT_TAILS[i]; if (T.back !== layer) continue;   // alternate tails sit in front, so they overlap like real fur
    const sw = Math.sin(t * 0.7 + T.ph), a = T.a + sw * 0.05, L = T.len * k * (layer ? 1 : 0.92);
    const side = Math.cos(a) >= 0.02 ? 1 : -1, hook = a - side * (0.95 + 0.12 * Math.sin(t * 0.55 + T.ph));
    const p0 = [KIT.ROOT[0] * k, KIT.ROOT[1] * k], d1 = dir(a + side * 0.42, L * 0.5), d3 = dir(a, L * 0.8), dh = dir(hook, L * 0.24);
    const p1 = [p0[0] + d1[0], p0[1] + d1[1]], p3 = [p0[0] + d3[0] + dh[0], p0[1] + d3[1] + dh[1]];
    const back = dir(hook, L * 0.4), p2 = [p3[0] - back[0], p3[1] - back[1]];
    const P = [], Nn = [];
    for (let q = 0; q <= N; q++) {
      const u = q / N, b = bezPt(p0, p1, p2, p3, u), b2 = bezPt(p0, p1, p2, p3, Math.min(1, u + 0.01)), b1 = bezPt(p0, p1, p2, p3, Math.max(0, u - 0.01));
      const dx = b2[0] - b1[0], dy = b2[1] - b1[1], dl = Math.hypot(dx, dy) || 1;
      // slim at the root, full and plush through the brush, then a soft flame-like point
      const w = T.w * k * (0.26 + 0.74 * Math.min(1, u / 0.45)) * Math.pow(Math.max(0, 1 - Math.pow(u, 2.2)), 0.5);
      // tufts of fur along each edge, so it reads as a plush tail rather than a petal
      const fl = Math.min(1, u * 3) * (1 - u * 0.4), wl = w * (1 + 0.09 * fl * Math.sin(u * 26 + T.ph)), wr = w * (1 + 0.09 * fl * Math.sin(u * 26 + T.ph + 2.1));
      P.push(b); Nn.push([-dy / dl, dx / dl, wl, wr]);
    }
    const g = c.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
    g.addColorStop(0, layer ? '#cfc4ef' : '#ddd4f6'); g.addColorStop(0.3, layer ? '#efe9fd' : '#f6f3ff'); g.addColorStop(0.72, '#ffffff'); g.addColorStop(0.86, '#fff0d2'); g.addColorStop(1, '#ffb45e');
    c.fillStyle = g; c.beginPath();
    P.forEach((q, n) => c.lineTo(q[0] + Nn[n][0] * Nn[n][2], q[1] + Nn[n][1] * Nn[n][2]));
    for (let n = P.length - 1; n >= 0; n--) c.lineTo(P[n][0] - Nn[n][0] * Nn[n][3], P[n][1] - Nn[n][1] * Nn[n][3]);
    c.closePath(); c.fill();
    c.strokeStyle = layer ? 'rgba(120,100,190,.36)' : 'rgba(136,116,200,.3)'; c.lineWidth = 0.9 * k; c.stroke();
    // soft fur lines down the plume show which way it curls
    c.strokeStyle = 'rgba(160,140,214,.2)'; c.lineWidth = 0.7 * k;
    for (const f of [-0.45, 0.05, 0.5]) { c.beginPath(); for (let n = 5; n < N - 4; n++) { const ww = f < 0 ? Nn[n][3] : Nn[n][2]; c.lineTo(P[n][0] + Nn[n][0] * f * ww, P[n][1] + Nn[n][1] * f * ww); } c.stroke(); }
    KIT_TIPS.push(P[N - 2]);
  }
}
// the hagoromo: a sheer celestial ribbon floating in a high arch above her shoulders, its ends drifting down past her sleeves
function ribbon(c, p0, p1, p2, p3, w0, w1) {
  const N = 22, L = [], R = [];
  for (let q = 0; q <= N; q++) {
    const u = q / N, b = bezPt(p0, p1, p2, p3, u), b2 = bezPt(p0, p1, p2, p3, Math.min(1, u + 0.01)), b1 = bezPt(p0, p1, p2, p3, Math.max(0, u - 0.01));
    const dx = b2[0] - b1[0], dy = b2[1] - b1[1], dl = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * u;
    L.push([b[0] - dy / dl * w, b[1] + dx / dl * w]); R.push([b[0] + dy / dl * w, b[1] - dx / dl * w]);
  }
  c.beginPath(); L.forEach((q) => c.lineTo(q[0], q[1])); for (let n = R.length - 1; n >= 0; n--) c.lineTo(R[n][0], R[n][1]); c.closePath();
}
function drawKitSash(c, t) {
  const w = Math.sin(t * 1.0) * 5, w2 = Math.sin(t * 1.0 + 1.4) * 5;
  c.fillStyle = 'rgba(214,200,255,.34)';
  ribbon(c, [-22, -108], [-44, -168], [44, -168], [22, -108], 3, 3); c.fill();
  for (const sd of [-1, 1]) {
    const ww = sd < 0 ? w : w2;
    ribbon(c, [sd * 22, -108], [sd * 48, -92], [sd * 40, -58 + ww], [sd * 58, -30 + ww * 1.6], 3, 0.6); c.fill();
  }
  c.fillStyle = 'rgba(255,248,236,.32)';
  ribbon(c, [-22, -109], [-44, -169], [44, -169], [22, -109], 0.9, 0.9); c.fill();
}
// her foxfire: a cool blue-white flame floating above her raised palm
function drawFoxfire(c, x, y, t, s) {
  s = s || 1;
  const f = Math.sin(t * 9) * 0.6 * s, h = 10 * s + Math.sin(t * 6.3) * 0.9 * s;
  const g = c.createRadialGradient(x, y, 0.5, x, y - 2 * s, h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#a8e6ff'); g.addColorStop(0.75, 'rgba(80,170,255,.75)'); g.addColorStop(1, 'rgba(60,140,255,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(x + f, y - h - 2); c.bezierCurveTo(x + 4.6 * s, y - h * 0.4, x + 4 * s, y + 3 * s, x, y + 3.2 * s); c.bezierCurveTo(x - 4 * s, y + 3 * s, x - 4.6 * s, y - h * 0.4, x + f, y - h - 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; ell(c, x, y, 1.6 * s, 2.2 * s); c.fill();
}
// a little spirit fox, translucent white, for the realm
function buildSpiritFox() {
  const R = 3, cv = mkCanvas(40 * R, 30 * R), c = cv.getContext('2d');
  c.scale(R, R); c.translate(20, 22);
  c.fillStyle = 'rgba(255,255,255,.9)';
  c.beginPath(); c.moveTo(-6, -2); c.quadraticCurveTo(-16, -6, -18, -14); c.quadraticCurveTo(-11, -10, -5, -6); c.closePath(); c.fill();
  ell(c, 0, -2, 8, 4.5); c.fill();
  c.beginPath(); c.moveTo(5, -4); c.quadraticCurveTo(8, -9, 10, -9); c.lineTo(13, -6); c.quadraticCurveTo(10, -2, 6, -1); c.closePath(); c.fill();
  tri(c, 7, -8, 8, -13, 10, -8.5); c.fill(); tri(c, 9.5, -8.5, 11.5, -12.5, 11.5, -7.5); c.fill();
  c.fillRect(-5, 1, 1.6, 4); c.fillRect(-2, 1, 1.6, 4.5); c.fillRect(2.5, 1, 1.6, 4.5); c.fillRect(5, 1, 1.6, 4);
  c.fillStyle = 'rgba(255,214,150,.9)'; circ(c, -17.5, -14, 2.2); c.fill();
  c.fillStyle = '#6aa8ff'; circ(c, 9.6, -6.4, 0.8); c.fill();
  return { cv, w: 40, h: 30, R };
}
// a torii gate of vermilion with a soft glow on its beams
function drawTorii(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.12)'; ell(c, -30, 2, 7, 2.5); c.fill(); ell(c, 30, 2, 7, 2.5); c.fill();
  c.fillStyle = grad(c, 0, -90, 0, 0, ['#ff7a5c', '#e2483a', '#b8302e']);
  c.fillRect(-33, -78, 6, 79); c.fillRect(27, -78, 6, 79);
  c.fillStyle = '#2a1a1e'; c.fillRect(-34, -4, 8, 5); c.fillRect(26, -4, 8, 5);
  c.fillStyle = '#e2483a'; c.fillRect(-40, -66, 80, 5);
  c.fillStyle = '#c03a32'; c.fillRect(-4, -78, 8, 13);
  c.fillStyle = '#2a1a1e'; c.beginPath(); c.moveTo(-52, -84); c.quadraticCurveTo(0, -78, 52, -84); c.lineTo(50, -90); c.quadraticCurveTo(0, -84, -50, -90); c.closePath(); c.fill();
  c.fillStyle = '#e2483a'; c.beginPath(); c.moveTo(-50, -78); c.quadraticCurveTo(0, -72, 50, -78); c.lineTo(50, -84); c.quadraticCurveTo(0, -78, -50, -84); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,236,200,.35)'; c.fillRect(-33, -78, 2, 79); c.fillRect(27, -78, 2, 79);
  c.restore();
}
// a stone lantern (toro)
function drawToro(c, x, y) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.14)'; ell(c, 0, 1, 12, 4); c.fill();
  c.fillStyle = '#b9b4c8'; c.fillRect(-9, -4, 18, 5); c.fillRect(-3.5, -24, 7, 21); c.fillRect(-8, -27, 16, 4);
  c.fillStyle = '#cfcadb'; c.fillRect(-7, -39, 14, 12);
  c.fillStyle = '#fff1c0'; c.fillRect(-4, -37, 8, 8);
  c.fillStyle = '#a7a2b8'; c.beginPath(); c.moveTo(-13, -38); c.lineTo(0, -48); c.lineTo(13, -38); c.closePath(); c.fill();
  c.fillStyle = '#cfcadb'; circ(c, 0, -49, 2.4); c.fill();
  c.restore();
}
// a spirit tree: a pale trunk with clouds of luminous blossom
function drawSpiritTree(c, x, y, s, R) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(40,20,60,.14)'; ell(c, 0, 2, 34, 9); c.fill();
  c.strokeStyle = '#d8cfe6'; c.lineCap = 'round';
  c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3, -24, 2, -46); c.stroke();
  c.lineWidth = 3.5; for (const [ax, ay] of [[-24, -62], [22, -66], [2, -78]]) { c.beginPath(); c.moveTo(1, -40); c.quadraticCurveTo(ax * 0.4, -54, ax, ay); c.stroke(); }
  const cols = ['#ffe6f2', '#ffd0e6', '#fff6fb', '#f0e4ff'];
  for (let i = 0; i < 26; i++) { const a = R() * TAU, r = 8 + R() * 30; c.fillStyle = cols[i % 4]; circ(c, Math.cos(a) * r * 1.15, -64 + Math.sin(a) * r * 0.62, 8 + R() * 8); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 14; i++) { const a = R() * TAU, r = R() * 30; circ(c, Math.cos(a) * r, -70 + Math.sin(a) * r * 0.5, 2 + R() * 2); c.fill(); }
  c.restore();
}
