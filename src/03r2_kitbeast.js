// ---------- Kit's evolutions as new animals (Dec 18, 2026, second pass) ----------
// Ben, on the first pass (the same small body with new tails, colours and marks): "I was thinking maybe more drastic
// form changes. Why don't we start with two evolutions first and go from there." He picked "grows into a beast":
// it stays on four legs but gets a new body each time.
//   1 Ember Fox         a lean, long-legged young fox, about 1.4x Kit's height: a real fox's head with a long muzzle,
//                       a tucked waist, stockings, a great brush that ends in a tall flame. It carries the lantern in its jaws.
//   2 Sunflare Kitsune  a big golden kitsune, well over twice Kit's height: deep chest, three long tails with gold tips
//                       and flames, vermilion face and body marks.
// Third pass, the same day. Ben: "It's ok to make the form very different. I mean look how different Charizard is from
// Charmander. I like the direction of the new forms but I think we can push it further." So each form now gains body
// parts the one before does not have (our own, from the game's lantern, moth, moon and flame motifs; nothing copied):
//   1 Ember Fox         + a ridge of flame from the crown of the head down the neck and back, flame wing-buds on the
//                       shoulders, a pair of swept-back horns.
//   2 Sunflare Kitsune  + great moth wings (cream and gold, a vermilion band and a crescent moon on each; no eye spots),
//                       two tall crescent horns, and the lantern no longer carried: it floats between the horns.
// One rig (ikBeastSide, ikBeastFB) drawn from the numbers below, so the two differ in build, not only in size.
// L leg length, lw leg width, bl half body length, bd chest depth, tuck how far the belly rises, nl/nw neck length and
// width, r skull radius, ml muzzle length, E ear height, bw half width seen from the front, ink line width.
// box: [half width, height above the feet line, depth below it] of the drawing box in inkKit's units (wing tips and
// streaming tails dip below the feet in a trot).
const KIT_BEAST = {
  1: { OR: '#ee7430', OD: '#c2501e', CR: '#fff0d2', SOCK: '#7c2c20', TIP: '#5a2026', EIN: '#ffb090', TE: '#3fb8a8', ink: 1.9,
    L: 22, lw: 5.2, bl: 23, bd: 18, tuck: 0.3, nl: 14, nw: 13, r: 12, ml: 12, E: 23, bw: 12,
    tail: 'flame', tipC: '#ffc53a', tipIn: '#fff3b4', fire: 'ember', tailK: 1.42, tails: [-0.42], tailsF: [[1, 0.1, 1.3]], tailsB: [[1, 0.1, 1.35]],
    blaze: '#ffa52e', horn: 1, hornC: '#ffe2a0', flameK: 1.5, bud: 1,
    lan: 0, lanK: 1.12, noGlow: 1, mane: 0, mark: 1, scarf: 1, sockU: 0.02, box: [124, 106, 40] },
  2: { OR: '#f5a030', OD: '#d47c1c', CR: '#fff4d2', SOCK: '#6a2e1a', TIP: '#6a2e1a', EIN: '#ffc79a', TE: '#3fb8a8', ink: 2.3, liner: '#d8402a',
    L: 29, lw: 7, bl: 31, bd: 27, tuck: 0.22, nl: 20, nw: 20, r: 15.5, ml: 16.5, E: 25, bw: 17.5,
    tail: 'long', tipC: '#ffd248', tipIn: '#fff6c4', fire: 'dawn', tailK: 1.4, tails: [-1.08, -0.4, -0.74], tailsF: [[1, -0.95, 1.2], [-1, -0.95, 1.2], [1, -0.5, 1.05]], tailsB: [[1, -0.85, 1.2], [-1, -0.85, 1.2], [1, 0.3, 1.05]],
    horn: 2, hornC: '#ffd248', wing: 1, wingK: 0.98, crown: 1,
    lan: 1, lanK: 1.2, noGlow: 1, mane: 1, mark: 2, scarf: 1, sockU: 0.2, box: [160, 150, 60] },
};
// 3 Moonmoth Kitsune (Dec 19). Ben: "change his color to like a white and blue with like glowing blue flame tails and moth
// wings still but maybe more of a grand ... moth wing pattern and try making them look ethereal and slightly transparent.
// If it looks really cluttered dial it back and simplify it." The Sunflare Kitsune's body in white and blue; its tails are
// see-through blue flame; grander wings (scalloped edge, a long curling streamer, bands, a crescent moon and a star each)
// drawn see-through with a soft blue line. Kept simple on purpose: no mane from the side, no ribbons, three tails.
KIT_BEAST[3] = Object.assign({}, KIT_BEAST[2], { OR: '#eef4fd', OD: '#c3d3ee', CR: '#ffffff', SOCK: '#5b8fe6', TIP: '#5b8fe6', EIN: '#bcd6ff', liner: '#3f7fe0',
  tail: 'spirit', flameA: '#6db6ff', flameB: '#eef8ff', flameLn: '#3f5fc0', tails: [-1.02, -0.36, -0.7], tailK: 1.36,
  horn: 2, hornC: '#e6efff', hornD: '#b9c9ea', wing: 2, wingK: 1.16, wingB: '90,150,255', wingLn: '#e2f1ff',
  lan: 3, lanF: '#e6efff', lanR: '#6db6ff', lanK: 1.2, mark: 3, wash: '205,228,255', box: [190, 172, 66] });
// a see-through shape with a soft coloured line (for wings and flame that are more light than body)
function ikSoft(c, fill, path, W, ln, al) { c.beginPath(); path(c); c.globalAlpha = al; c.fillStyle = fill; c.fill(); c.globalAlpha = Math.min(1, al + 0.3); c.lineWidth = W; c.strokeStyle = ln; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); c.globalAlpha = 1; }
// a tail of see-through flame, in the same frame as kfTail: root at 0,0, curling up and back to a point
function ikSpiritTail(c, B, o, t, i) {
  const tt = t + i * 1.9, w = o.still ? 0 : Math.sin(tt * 5.2) * 1.6, w2 = o.still ? 0 : Math.sin(tt * 7.1 + 1) * 1.8;
  ikGlow(c, -18, -30, 34, '110,180,255', 0.34);
  ikSoft(c, B.flameA, (c) => { c.moveTo(2, 2); c.bezierCurveTo(-14, 7, -32, -8, -30 + w, -30); c.bezierCurveTo(-30 + w, -46, -24, -58, -8 + w2, -66); c.bezierCurveTo(-16, -50, -11, -20, 4, -8); c.closePath(); }, 1.4, B.flameLn, 0.62);
  c.globalAlpha = 0.8; ikFlat(c, B.flameB, (c) => { c.moveTo(-1, -1); c.bezierCurveTo(-12, 2, -24, -8, -23 + w * 0.7, -28); c.bezierCurveTo(-23, -40, -19, -48, -12 + w2 * 0.6, -54); c.bezierCurveTo(-16, -42, -11, -18, 1, -8); c.closePath(); }); c.globalAlpha = 1;
  if (!o.still) for (let j = 0; j < 2; j++) { const ph = (tt * 0.5 + j * 0.5) % 1, x = -9 + Math.sin(tt * 2 + j * 3) * 4, y = -68 - ph * 14; c.globalAlpha = (1 - ph) * 0.8; kfFlame(c, x, y, 6 - ph * 2, B.flameA, B.flameB, w * 0.4); c.globalAlpha = 1; }
}
// the grander wing, seen from the side (root at 0,0): a scalloped edge, a long streamer that curls at its end
function ikWingSideG(c, B, dim, W) {
  const al = dim ? 0.42 : 0.66, ln = B.wingLn, lw = W * 0.75, k = dim ? 0.6 : 1, gr = c.createRadialGradient(0, 0, 4, -20, -44, 86); gr.addColorStop(0, `rgba(255,255,255,${0.86 * k})`); gr.addColorStop(0.5, `rgba(170,212,255,${0.46 * k})`); gr.addColorStop(1, `rgba(120,176,255,${0.5 * k})`);
  if (!dim) ikGlow(c, -26, -44, 78, '120,180,255', 0.26);
  ikSoft(c, `rgba(150,198,255,${0.7 * k})`, (c) => { c.moveTo(-2, -2); c.bezierCurveTo(-22, -22, -46, -28, -60, -20); c.bezierCurveTo(-68, -12, -68, -2, -64, 4); c.bezierCurveTo(-70, 14, -80, 22, -94, 24); c.bezierCurveTo(-101, 25, -103, 32, -98, 36); c.bezierCurveTo(-88, 34, -74, 28, -62, 16); c.bezierCurveTo(-52, 8, -30, 4, -2, -2); c.closePath(); }, lw, ln, al);
  const fore = (c) => { c.moveTo(0, 0); c.bezierCurveTo(10, -30, 8, -66, -8, -92); c.bezierCurveTo(-20, -94, -34, -86, -42, -74); c.quadraticCurveTo(-43, -66, -50, -62); c.quadraticCurveTo(-48, -53, -54, -46); c.quadraticCurveTo(-50, -38, -52, -30); c.bezierCurveTo(-40, -22, -18, -8, 0, 0); c.closePath(); };
  c.beginPath(); fore(c); c.fillStyle = gr; c.fill();
  ikFlat(c, `rgba(${B.wingB},${0.55 * k})`, (c) => { c.moveTo(-8, -92); c.bezierCurveTo(-20, -94, -34, -86, -42, -74); c.quadraticCurveTo(-43, -66, -50, -62); c.quadraticCurveTo(-48, -53, -54, -46); c.quadraticCurveTo(-50, -38, -52, -30); c.lineTo(-45, -33); c.quadraticCurveTo(-43, -40, -46, -47); c.quadraticCurveTo(-40, -54, -42, -62); c.quadraticCurveTo(-36, -68, -35, -75); c.bezierCurveTo(-28, -82, -18, -86, -9, -84); c.closePath(); });
  if (!dim) { c.strokeStyle = B.liner; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -74); c.quadraticCurveTo(-27, -58, -30, -32); c.stroke();
    ikFlat(c, B.liner, (c) => { c.arc(-9, -42, 6, Math.PI * 0.5, Math.PI * 1.5, false); c.arc(-6.2, -42, 4.9, Math.PI * 1.5, Math.PI * 0.5, true); c.closePath(); });   // a crescent moon
    kfStar(c, -17, -62, 3.2, B.liner);
    c.globalAlpha = 0.8; c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-11, -80); c.bezierCurveTo(-20, -80, -29, -75, -33, -68); c.quadraticCurveTo(-35, -62, -39, -59); c.quadraticCurveTo(-38, -52, -42, -47); c.quadraticCurveTo(-40, -41, -41, -36); c.stroke(); }   // a pale scalloped line inside the band
  c.globalAlpha = 0.3; c.strokeStyle = ln; c.lineWidth = 1; c.beginPath(); for (const [x, y] of [[-6, -66], [-24, -52], [-32, -32]]) { c.moveTo(-1, -3); c.quadraticCurveTo(x * 0.4, y * 0.6, x, y); } c.stroke();
  c.globalAlpha = dim ? 0.55 : 0.95; c.beginPath(); fore(c); c.strokeStyle = ln; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1;
}
// the grander wing from the front or behind, spread to the right (mirror it for the left)
function ikWingFrontG(c, B, W) {
  const al = 0.66, ln = B.wingLn, lw = W * 0.75, gr = c.createRadialGradient(0, 0, 4, 34, -34, 84); gr.addColorStop(0, 'rgba(255,255,255,.86)'); gr.addColorStop(0.5, 'rgba(170,212,255,.46)'); gr.addColorStop(1, 'rgba(120,176,255,.5)');
  ikGlow(c, 40, -34, 76, '120,180,255', 0.24);
  ikSoft(c, 'rgba(150,198,255,.7)', (c) => { c.moveTo(0, 2); c.bezierCurveTo(18, 4, 42, 8, 56, 16); c.bezierCurveTo(66, 22, 72, 30, 74, 38); c.bezierCurveTo(75, 45, 68, 47, 62, 42); c.bezierCurveTo(50, 32, 28, 18, 0, 2); c.closePath(); }, lw, ln, al);
  const fore = (c) => { c.moveTo(0, 0); c.bezierCurveTo(8, -34, 40, -70, 74, -78); c.bezierCurveTo(84, -72, 88, -58, 84, -46); c.quadraticCurveTo(77, -42, 79, -34); c.quadraticCurveTo(71, -30, 71, -22); c.quadraticCurveTo(63, -18, 60, -10); c.bezierCurveTo(40, -2, 16, 2, 0, 0); c.closePath(); };
  c.beginPath(); fore(c); c.fillStyle = gr; c.fill();
  ikFlat(c, `rgba(${B.wingB},.55)`, (c) => { c.moveTo(74, -78); c.bezierCurveTo(84, -72, 88, -58, 84, -46); c.quadraticCurveTo(77, -42, 79, -34); c.quadraticCurveTo(71, -30, 71, -22); c.quadraticCurveTo(63, -18, 60, -10); c.lineTo(55, -16); c.quadraticCurveTo(62, -22, 63, -29); c.quadraticCurveTo(70, -34, 70, -42); c.quadraticCurveTo(77, -48, 76, -56); c.bezierCurveTo(76, -64, 72, -68, 66, -70); c.closePath(); });
  c.strokeStyle = B.liner; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(56, -64); c.quadraticCurveTo(60, -40, 44, -16); c.stroke();
  ikFlat(c, B.liner, (c) => { c.arc(30, -30, 6, Math.PI * 0.5, Math.PI * 1.5, false); c.arc(32.8, -30, 4.9, Math.PI * 1.5, Math.PI * 0.5, true); c.closePath(); });
  kfStar(c, 44, -46, 3.2, B.liner);
  c.globalAlpha = 0.8; c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(64, -66); c.bezierCurveTo(70, -64, 72, -58, 71, -52); c.quadraticCurveTo(71, -46, 66, -43); c.quadraticCurveTo(66, -36, 60, -32); c.quadraticCurveTo(59, -26, 53, -22); c.stroke();
  c.globalAlpha = 0.3; c.strokeStyle = ln; c.lineWidth = 1; c.beginPath(); for (const [x, y] of [[50, -60], [62, -36], [48, -12]]) { c.moveTo(2, -1); c.quadraticCurveTo(x * 0.5, y * 0.5, x, y); } c.stroke();
  c.globalAlpha = 0.95; c.beginPath(); fore(c); c.strokeStyle = ln; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1;
}
// a limb that tapers: three points (hip, knee, paw) with a width at each. Open at the top so it joins the body without a line
function ikTaper(c, col, P, ws, W) {
  const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const Lp = P.map((p, i) => [p[0] + N[i][0] * ws[i] / 2, p[1] + N[i][1] * ws[i] / 2]), Rp = P.map((p, i) => [p[0] - N[i][0] * ws[i] / 2, p[1] - N[i][1] * ws[i] / 2]), e = P.length - 1;
  const path = (c) => { c.moveTo(Rp[0][0], Rp[0][1]); c.quadraticCurveTo(Rp[1][0], Rp[1][1], (Rp[1][0] + Rp[e][0]) / 2, (Rp[1][1] + Rp[e][1]) / 2); c.lineTo(Rp[e][0], Rp[e][1]);
    c.quadraticCurveTo(P[e][0] + (P[e][0] - P[1][0]) * 0.12, P[e][1] + ws[e] * 0.55, Lp[e][0], Lp[e][1]); c.lineTo((Lp[1][0] + Lp[e][0]) / 2, (Lp[1][1] + Lp[e][1]) / 2); c.quadraticCurveTo(Lp[1][0], Lp[1][1], Lp[0][0], Lp[0][1]); };
  if (col) ikFlat(c, col, path);
  return path;
}
// one lick of flame: rooted at x, y, pointing along angle a. Ink line, and a paler heart
function ikLick(c, col, x, y, a, len, w, W) {
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, sh = (k) => (c) => { const l = len * k, ww = w * (k < 1 ? k * 0.9 : 1), tx = x + dx * l + nx * l * 0.18, ty = y + dy * l + ny * l * 0.18;
    c.moveTo(x - nx * ww, y - ny * ww); c.quadraticCurveTo(x - nx * ww * 1.25 + dx * l * 0.55, y - ny * ww * 1.25 + dy * l * 0.55, tx, ty); c.quadraticCurveTo(x + nx * ww * 0.4 + dx * l * 0.42, y + ny * ww * 0.4 + dy * l * 0.42, x + nx * ww, y + ny * ww); c.closePath(); };
  ikInk(c, col, sh(1), W); ikFlat(c, '#fff3b4', sh(0.52));
}
// a wing seen from the side, raised over the back: root at 0,0, sweeping up and back. dim: the far wing
function ikWingSide(c, B, dim, W) {
  const A = dim ? '#f0d49a' : '#fff3cf', Bn = dim ? '#e0a436' : '#ffc53a', H = dim ? '#e8c684' : '#ffe6a8';
  ikInk(c, H, (c) => { c.moveTo(-2, -2); c.bezierCurveTo(-20, -24, -42, -30, -56, -22); c.bezierCurveTo(-64, -14, -64, -6, -62, 0); c.bezierCurveTo(-66, 6, -72, 10, -80, 12); c.bezierCurveTo(-66, 14, -54, 10, -46, 2); c.bezierCurveTo(-32, 4, -14, 3, -2, -2); c.closePath(); }, W);
  ikFlat(c, Bn, (c) => { c.moveTo(-62, 0); c.bezierCurveTo(-66, 6, -72, 10, -80, 12); c.bezierCurveTo(-68, 13, -58, 10, -52, 5); c.closePath(); });
  const fore = (c) => { c.moveTo(0, 0); c.bezierCurveTo(8, -26, 6, -58, -10, -80); c.bezierCurveTo(-26, -78, -42, -62, -46, -44); c.bezierCurveTo(-38, -40, -34, -34, -34, -26); c.bezierCurveTo(-26, -18, -12, -6, 0, 0); c.closePath(); };
  ikFlat(c, A, fore);
  ikFlat(c, Bn, (c) => { c.moveTo(-10, -80); c.bezierCurveTo(-26, -78, -42, -62, -46, -44); c.bezierCurveTo(-38, -40, -34, -34, -34, -26); c.lineTo(-27, -31); c.bezierCurveTo(-30, -45, -24, -62, -11, -71); c.closePath(); });
  c.strokeStyle = B.liner; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -64); c.quadraticCurveTo(-21, -50, -21, -30); c.stroke();
  ikFlat(c, B.liner, (c) => { c.arc(-8, -34, 5.2, Math.PI * 0.5, Math.PI * 1.5, false); c.arc(-5.6, -34, 4.2, Math.PI * 1.5, Math.PI * 0.5, true); c.closePath(); });   // a crescent moon
  c.strokeStyle = 'rgba(42,22,48,.3)'; c.lineWidth = 1; c.beginPath(); for (const [x, y] of [[-6, -58], [-20, -44], [-24, -26]]) { c.moveTo(-1, -3); c.quadraticCurveTo(x * 0.4, y * 0.6, x, y); } c.stroke();
  ikInk(c, null, fore, W);
}
// a wing seen from the front or behind, spread to the right: root at 0,0 (mirror it for the left)
function ikWingFront(c, B, W) {
  ikInk(c, '#ffe6a8', (c) => { c.moveTo(0, 2); c.bezierCurveTo(20, 2, 44, 2, 56, 12); c.bezierCurveTo(62, 24, 56, 36, 52, 46); c.bezierCurveTo(54, 56, 58, 62, 63, 69); c.bezierCurveTo(48, 60, 42, 46, 40, 36); c.bezierCurveTo(30, 24, 14, 12, 0, 2); c.closePath(); }, W);
  ikFlat(c, '#ffc53a', (c) => { c.moveTo(52, 46); c.bezierCurveTo(54, 56, 58, 62, 63, 69); c.bezierCurveTo(52, 62, 46, 52, 44, 44); c.closePath(); });
  const fore = (c) => { c.moveTo(0, 0); c.bezierCurveTo(8, -30, 36, -60, 64, -66); c.bezierCurveTo(74, -58, 74, -40, 66, -26); c.bezierCurveTo(58, -22, 52, -14, 50, -8); c.bezierCurveTo(34, -2, 14, 2, 0, 0); c.closePath(); };
  ikFlat(c, '#fff3cf', fore);
  ikFlat(c, '#ffc53a', (c) => { c.moveTo(64, -66); c.bezierCurveTo(74, -58, 74, -40, 66, -26); c.bezierCurveTo(58, -22, 52, -14, 50, -8); c.lineTo(45, -14); c.bezierCurveTo(56, -28, 62, -44, 56, -58); c.closePath(); });
  c.strokeStyle = B.liner; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(48, -54); c.quadraticCurveTo(52, -34, 38, -14); c.stroke();
  ikFlat(c, B.liner, (c) => { c.arc(26, -26, 5.2, Math.PI * 0.5, Math.PI * 1.5, false); c.arc(28.4, -26, 4.2, Math.PI * 1.5, Math.PI * 0.5, true); c.closePath(); });
  c.strokeStyle = 'rgba(42,22,48,.3)'; c.lineWidth = 1; c.beginPath(); for (const [x, y] of [[44, -52], [54, -30], [42, -10]]) { c.moveTo(2, -1); c.quadraticCurveTo(x * 0.5, y * 0.5, x, y); } c.stroke();
  ikInk(c, null, fore, W);
}
// where the lantern's light sits, in inkKit's units (for the wash): in the jaws, or floating over the head between the horns
function ikBeastLight(B, view) {
  const hy = -(B.L + B.bd) - B.nl * 0.74;
  if (B.crown) return view === 'side' ? [(B.bl - 7 + B.nl * 0.68 + B.r * 0.35) * 0.78, 21 + (hy - B.r * 2.9) * 0.78] : [0, 21 + (-(B.L + B.bd * 1.06) - B.r * 3.4) * 0.78];
  return view === 'side' ? [(B.bl - 7 + B.nl * 0.68 + B.r * 0.9 + B.ml * 0.7) * 0.78, 21 + (hy + B.r * 0.7 + 12 * B.lanK) * 0.78] : [0, 21 + (-(B.L + B.bd * 1.06) + B.r * 1.1 + 12 * B.lanK) * 0.78];
}
// horns, drawn in the head's frame before the ears: 1 short buds, 2 a pair of tall crescents that cradle the lantern
function ikHornSide(c, B, r, far, W) {
  const col = far ? (B.hornD || (B.horn === 2 ? '#dfa93a' : '#e6c282')) : B.hornC, ox = far ? r * 0.5 : 0;
  const P = B.horn === 2 ? [[-r * 0.1 + ox, -r * 0.82], [-r * 1.2 + ox, -r * 1.9], [-r * 0.42 + ox, -r * 3.3]] : [[-r * 0.2 + ox, -r * 0.86], [-r * 1.0 + ox, -r * 1.5], [-r * 1.5 + ox, -r * 2.3]];
  const ws = B.horn === 2 ? [r * 0.52, r * 0.4, 1] : [r * 0.34, r * 0.26, 0.9], path = ikTaper(c, col, P, ws, W);
  c.beginPath(); path(c); c.strokeStyle = IK_INK; c.lineWidth = W; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
function ikHornFront(c, B, r, hy, s, W) {
  const P = B.horn === 2 ? [[s * r * 0.42, hy - r * 0.84], [s * r * 1.62, hy - r * 1.9], [s * r * 0.86, hy - r * 3.4]] : [[s * r * 0.4, hy - r * 0.86], [s * r * 1.0, hy - r * 1.5], [s * r * 0.86, hy - r * 2.4]];
  const ws = B.horn === 2 ? [r * 0.52, r * 0.4, 1] : [r * 0.34, r * 0.26, 0.9], path = ikTaper(c, B.hornC, P, ws, W);
  c.beginPath(); path(c); c.strokeStyle = IK_INK; c.lineWidth = W; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
function ikBeastEye(c, B, ex, ey, er, o, d, blink) {
  if (B.liner && !o.ouch) ikFlat(c, B.liner, (c) => { c.moveTo(ex - d * er * 0.7, ey - er * 0.3); c.lineTo(ex - d * er * 2.5, ey - er * 1.3); c.lineTo(ex - d * er * 1.1, ey + er * 1.1); c.closePath(); });
  if (o.ouch) { c.beginPath(); c.moveTo(ex - d * er, ey - er); c.lineTo(ex + d * er * 0.7, ey); c.lineTo(ex - d * er, ey + er); c.strokeStyle = IK_INK; c.lineWidth = B.ink * 0.9; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  else if (blink) { c.beginPath(); c.arc(ex, ey - er * 0.2, er * 0.9, 0.2, Math.PI - 0.2); c.strokeStyle = IK_INK; c.lineWidth = B.ink * 0.85; c.lineCap = 'round'; c.stroke(); }
  else { const k = o.wide ? 1.2 : 1; ikFlat(c, IK_INK, (c) => c.ellipse(ex, ey, er * k, er * 1.32 * k, d * 0.16, 0, TAU)); ikFlat(c, '#fff', (c) => c.arc(ex - er * 0.3, ey - er * 0.5, er * 0.4, 0, TAU)); ikFlat(c, 'rgba(255,255,255,.7)', (c) => c.arc(ex + er * 0.35, ey + er * 0.55, er * 0.18, 0, TAU)); }
}
// the lantern, hanging from the jaws by its ring
function ikBeastLantern(c, B, x, y, sw, f) {
  c.beginPath(); c.arc(x, y + 1.2 * B.lanK, 2.2 * B.lanK, 0, TAU); c.strokeStyle = IK_INK; c.lineWidth = B.ink * 0.75; c.stroke();
  ikGlow(c, x, y + 13 * B.lanK, 13 * B.lanK, '255,214,130', 0.3 + 0.08 * f);
  kfLantern(c, x, y + 5 * B.lanK, sw, f, B);
}
function ikBeastSide(c, t, o) {
  const B = KIT_BEAST[o.form], L = B.L, lw = B.lw, bl = B.bl, bd = B.bd, r = B.r, ml = B.ml, W = B.ink, OR = B.OR, OD = B.OD, CR = B.CR;
  const run = o.run || 0, wp = o.ph || 0, b = Math.sin(t * 2.6) * (1 - run) * (bd / 16), tb = Math.sin(t * 1.9 - 1.2), sc = Math.sin(t * (3 + run * 8) - 1.7) * (1 + run * 1.3), rb = Math.abs(Math.sin(wp)) * run * L * 0.06;
  const t1 = o.still ? 9 : t % 2.9, twL = t1 < 0.36 ? Math.sin(t1 / 0.36 * Math.PI * 3) * 0.3 * (1 - t1 / 0.36) : 0, t2 = o.still ? 9 : (t + 1.4) % 4.3, twR = t2 < 0.3 ? Math.sin(t2 / 0.3 * Math.PI * 2) * 0.26 * (1 - t2 / 0.3) : 0;
  const top = -(L + bd) + b * 0.5 - rb, hipX = -bl + 6, shX = bl - 7, belly = -L - rb;
  const ink = (fill, path, w) => ikInk(c, fill, path, w || W);
  ikBlob(c, 3, 1, (bl + 13) * o.sx, 4 + bd * 0.1);
  c.save(); c.scale(o.sx, o.sy); c.rotate(0.03 * run);
  { const [gx, gy] = ikBeastLight(B, 'side'); ikGlow(c, gx / 0.78, (gy - 21) / 0.78 + (B.crown ? 8 : 2), (B.crown ? 34 : 30) * B.lanK, '255,206,110', 0.4 + 0.1 * o.f); }   // the lantern's light, behind the animal
  const flap = o.still ? 0 : Math.sin(t * 1.7) * 0.07 * (1 - run) + Math.sin(wp * 2) * 0.2 * run;
  if (B.wing) { c.save(); c.translate(bl - 7 - 16, top + 3); c.rotate(0.16 + flap * 0.8); c.scale(B.wingK * 0.92, B.wingK * 0.92); (B.wing === 2 ? ikWingSideG : ikWingSide)(c, B, true, W); c.restore(); }   // the far wing
  // the tail(s), rooted on the rump: each sways a beat after the one before; they stream back in a run
  B.tails.forEach((ro, i) => { c.save(); c.translate(-bl + 3, top + bd * 0.36);
    c.rotate((i ? Math.sin(t * 1.9 - 1.2 - i * 0.8) : tb) * 0.09 * (1 - run * 0.5) - run * 0.3 * (1 + ro) + Math.sin(wp * 2 - 1 - i * 0.5) * 0.06 * run + ro);
    c.scale(B.tailK, B.tailK);
    if (B.blaze) for (const [x, y, a, l] of [[-27, -8, -2.75, 11], [-29.5, -18, -2.5, 13]]) ikLick(c, B.blaze, x, y, a + (o.still ? 0 : Math.sin(t * 7 + x) * 0.12), l * (o.still ? 1 : 1 + 0.14 * Math.sin(t * 8.3 + x * 2)), 3.4, W / B.tailK);
    if (B.tail === 'spirit') ikSpiritTail(c, B, o, t, i); else kfTail(c, B, o, t, i, 0); c.restore(); });
  // a leg: a wide thigh or shoulder tapering to the paw; the hock bends back on a hind leg; a dark stocking below the knee
  const leg = (x0, col, k, hind) => { const a = wp + k * Math.PI, sw = Math.sin(a) * 0.5 * run * L, lift = Math.max(0, Math.cos(a)) * L * 0.24 * run, fy = -lw * 0.45 - lift;
    const P = hind ? [[x0 + L * 0.14, belly - bd * 0.5], [x0 - L * 0.2 + sw * 0.45, -L * 0.42 - lift * 0.6], [x0 + sw, fy]] : [[x0, belly - bd * 0.42], [x0 + L * 0.03 + sw * 0.5, -L * 0.46 - lift * 0.7], [x0 + sw, fy]];
    const ws = hind ? [bd * 0.66, lw * 1.2, lw] : [lw * 2.1, lw * 1.15, lw], path = ikTaper(c, col, P, ws, W), u = B.sockU;
    const S = [[P[1][0] + (P[2][0] - P[1][0]) * u, P[1][1] + (P[2][1] - P[1][1]) * u], [P[1][0] + (P[2][0] - P[1][0]) * 0.6, P[1][1] + (P[2][1] - P[1][1]) * 0.6], P[2]];
    ikTaper(c, B.SOCK, S, [ws[1] * 0.98, lw * 1.04, lw], W);
    c.beginPath(); path(c); c.strokeStyle = IK_INK; c.lineWidth = W; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
    ink(B.SOCK, (c) => c.ellipse(P[2][0] + lw * 0.42, fy - lw * 0.05, lw * 0.78, lw * 0.5, 0, 0, TAU), W * 0.85); };
  leg(hipX + lw * 1.1, OD, 1, true); leg(shX + lw * 0.5, OD, 0, false);
  const hx = shX + B.nl * 0.68, hy = top - B.nl * 0.74 + b * 0.3 + run * 2;
  // a ridge of flame from the crown of the head down the neck and along the back, tallest at the withers
  if (B.blaze) { const S = (u) => { if (u < 0.5) { const q = u * 2, v = 1 - q, ax = hx - r * 0.8, ay = hy - r * 0.55, mx = shX - B.nw * 0.1, my = hy + r * 1.05, ex = shX - B.nw * 0.55, ey = top - 1; return [v * v * ax + 2 * v * q * mx + q * q * ex, v * v * ay + 2 * v * q * my + q * q * ey]; } const q = (u - 0.5) * 2; return [shX - B.nw * 0.55 + (-bl * 0.45 - (shX - B.nw * 0.55)) * q, top - 1 + 2.5 * q]; };
    [[0.08, 1.2], [0.22, 1.15], [0.36, 1.25], [0.5, 1.7], [0.63, 1.3], [0.77, 1], [0.92, 0.7]].forEach(([u, k], j) => { const p = S(u), e = S(u + 0.02), tx = e[0] - p[0], ty = e[1] - p[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
      ikLick(c, B.blaze, p[0] - nx * 2, p[1] - ny * 2, Math.atan2(ny - 0.2, nx - 0.45 - run * 0.7) + (o.still ? 0 : Math.sin(t * 6.4 + j * 1.9) * 0.1), r * k * (o.still ? 1 : 1 + 0.14 * Math.sin(t * 8.1 + j * 2.3)), r * 0.4, W); }); }
  // body and neck in one line: rump, back, up the neck, down the throat, chest, the tucked belly, the haunch
  const body = (c) => { c.moveTo(-bl - 1, top + bd * 0.45);
    c.bezierCurveTo(-bl - 1, top + 1, -bl + 6, top, -bl * 0.3, top + 1.5);
    c.bezierCurveTo(bl * 0.15, top + 2.5, shX - B.nw * 0.95, top + 1.2, shX - B.nw * 0.55, top - 1);
    c.quadraticCurveTo(shX - B.nw * 0.1, hy + r * 1.05, hx - r * 0.8, hy + r * 0.25);
    c.lineTo(hx + r * 0.4, hy + r * 0.8);
    c.quadraticCurveTo(bl + 4.5, top + bd * 0.02, bl + 4, top + bd * 0.5);
    c.bezierCurveTo(bl + 4, top + bd * 0.86, shX + 4, belly + 2, shX - 2, belly + 2);
    c.bezierCurveTo(shX - 12, belly + 2.5, 2, belly - bd * B.tuck, hipX + 9, belly - bd * B.tuck);
    c.bezierCurveTo(hipX + 2, belly - bd * B.tuck + 3, -bl - 1, belly - 1, -bl - 1, top + bd * 0.45); c.closePath(); };
  ikFlat(c, OR, body);
  // cream: the bib down the throat and chest, and a strip of belly
  ikFlat(c, CR, (c) => { c.moveTo(hx + r * 0.4, hy + r * 0.8); c.quadraticCurveTo(bl + 4.5, top + bd * 0.02, bl + 4, top + bd * 0.5); c.bezierCurveTo(bl + 4, top + bd * 0.86, shX + 4, belly + 2, shX - 2, belly + 2);
    c.lineTo(shX + 1, belly - bd * 0.12); c.lineTo(shX + 4.5, belly - bd * 0.2); c.lineTo(shX + 1.5, belly - bd * 0.4); c.lineTo(shX + 5.5, top + bd * 0.5); c.lineTo(shX + 2.5, top + bd * 0.32); c.lineTo(shX + 6, top + bd * 0.2); c.quadraticCurveTo(shX + B.nw * 0.42, hy + r * 1.5, hx - r * 0.2, hy + r * 0.9); c.closePath(); });
  ikFlat(c, CR, (c) => { c.moveTo(shX - 2, belly + 2); c.bezierCurveTo(shX - 12, belly + 2.5, 2, belly - bd * B.tuck, hipX + 9, belly - bd * B.tuck); c.lineTo(hipX + 12, belly - bd * B.tuck - 2.6); c.bezierCurveTo(2, belly - bd * B.tuck - 3.4, shX - 12, belly - 1.6, shX + 1, belly - bd * 0.12); c.closePath(); });
  ink(null, body);
  // the mane: locks down the back of the neck
  if (B.mane && !B.wing) ink(CR, (c) => { const P = (u) => { const v = 1 - u, ax = hx - r * 0.75, ay = hy - r * 0.35, bx = shX - B.nw * 0.05, by = hy + r * 1.2, ex = shX - B.nw * 0.75, ey = top + 1; return [v * v * ax + 2 * v * u * bx + u * u * ex, v * v * ay + 2 * v * u * by + u * u * ey]; };
    c.moveTo(...P(0)); for (let j = 0; j < 5; j++) { const a = P((j + 0.8) / 5), e = P((j + 1) / 5), w = o.still ? 0 : Math.sin(t * 2.4 + j * 1.2) * 1.2 * (1 + run), len = (13 + (j % 2) * 4 + (j === 4 ? 3 : 0)) * (r / 14.5); c.quadraticCurveTo(a[0] - len * 0.3, a[1] - len * 0.5, a[0] - len - w - run * 4, a[1] + len * 0.42 + w * 0.5); c.quadraticCurveTo(a[0] - len * 0.3, a[1] + len * 0.5, e[0], e[1]); }
    c.lineTo(shX + B.nw * 0.05, top + bd * 0.12); c.quadraticCurveTo(shX + B.nw * 0.3, hy + r * 1.3, hx - r * 0.1, hy + r * 0.7); c.closePath(); });
  leg(hipX, OR, 0, true); leg(shX - lw * 0.9, OR, 1, false);
  if (B.mark >= 2) for (const [mx, my, k] of [[hipX + L * 0.1, belly - bd * 0.5, 1], [shX - lw * 0.9, belly - bd * 0.5, 0.8]]) ikFlat(c, B.liner, (c) => { c.moveTo(mx - 4 * k, my + 5 * k); c.quadraticCurveTo(mx - 7 * k, my - 3 * k, mx + 1 * k, my - 7 * k); c.quadraticCurveTo(mx - 2 * k, my - 2 * k, mx + 3 * k, my); c.quadraticCurveTo(mx + 6 * k, my + 2.5 * k, mx + 3.5 * k, my + 6 * k); c.quadraticCurveTo(mx + 3.5 * k, my + 2.5 * k, mx, my + 2.5 * k); c.quadraticCurveTo(mx - 2.5 * k, my + 2.5 * k, mx - 4 * k, my + 5 * k); c.closePath(); });
  if (B.wing) { c.save(); c.translate(shX - 22, top + 4); c.rotate(-0.2 + flap); c.scale(B.wingK, B.wingK); (B.wing === 2 ? ikWingSideG : ikWingSide)(c, B, false, W); c.restore(); }   // the near wing, rooted behind the shoulder
  if (B.bud) for (const [a, k, dx] of [[-2.0, 1.9, -3], [-2.3, 1.5, -1], [-2.62, 1.1, 1]]) ikLick(c, B.blaze, shX - 9 + dx, top + bd * 0.3 - dx, a - run * 0.35 + flap * 1.6 + (o.still ? 0 : Math.sin(t * 6.4 + a * 3) * 0.08), r * k * (o.still ? 1 : 1 + 0.12 * Math.sin(t * 8.1 + k * 4)), r * 0.42, W);   // wing-buds of flame on the shoulder
  // the scarf: a band round the base of the neck, its ends streaming back
  { const ax = shX - B.nw * 0.62, ay = top - 2.5, bx = bl + 3.4, by = top + bd * 0.24, sw2 = B.scarf === 2 ? 6.4 : 4.4, n = B.scarf === 2 ? 2 : 1, len = B.scarf === 2 ? 30 : 13;
    for (let i = n - 1; i >= 0; i--) { const q = Math.sin(t * (3 + run * 8) - 1.7 - i * 0.9) * (1 + run * 1.3) * (len / 13), yo = i * 5; ink(B.TE, (c) => { c.moveTo(ax + 1, ay - 1 + yo * 0.3); c.quadraticCurveTo(ax - len * 0.6 - q * 0.5, ay - 3 + q * 0.6 + yo, ax - len - q, ay + 3 + q + yo + run * 3); c.quadraticCurveTo(ax - len * 0.5, ay + 5 + yo, ax + 2, ay + sw2 * 0.8); c.closePath(); }); }
    ikLimb(c, B.TE, [[ax, ay], [(ax + bx) / 2 + 1, (ay + by) / 2 + B.nw * 0.2], [bx, by]], sw2); }
  // the head: a fox's head in profile, long in the muzzle
  c.save(); c.translate(hx, hy); c.rotate(0.07 * run + Math.sin(t * 1.3) * 0.02 * (1 - run));
  const ear = (bx, by, col, tw, k, far) => { c.save(); c.translate(bx, by); c.rotate(-0.16 + tw - 0.8 * (o.ouch || 0) + 0.1 * (o.perk || 0)); const E = B.E * k, hw = r * 0.47 * k;
    ink(col, (c) => { c.moveTo(-hw, 1); c.quadraticCurveTo(-hw * 0.95, -E * 0.6, -hw * 0.1, -E); c.quadraticCurveTo(hw * 0.9, -E * 0.45, hw, 1); c.closePath(); });
    ikFlat(c, B.TIP, (c) => { c.moveTo(-hw * 0.1, -E); c.quadraticCurveTo(-hw * 0.62, -E * 0.8, -hw * 0.72, -E * 0.62); c.lineTo(hw * 0.62, -E * 0.6); c.quadraticCurveTo(hw * 0.4, -E * 0.82, -hw * 0.1, -E); c.closePath(); });
    if (!far) ikFlat(c, B.EIN, (c) => { c.moveTo(-hw * 0.4, -0.5); c.quadraticCurveTo(-hw * 0.4, -E * 0.42, hw * 0.05, -E * 0.56); c.quadraticCurveTo(hw * 0.52, -E * 0.3, hw * 0.5, -0.5); c.closePath(); });
    c.restore(); };
  if (B.horn) ikHornSide(c, B, r, true, W);
  if (B.blaze) for (const [x, y, a, k] of [[-r * 0.62, -r * 0.7, -2.2, 0.8], [-r * 0.22, -r * 0.92, -1.95, 1.15], [r * 0.18, -r * 0.92, -1.75, 0.7]]) ikLick(c, B.blaze, x, y, a - run * 0.5 + (o.still ? 0 : Math.sin(t * 6.4 + x) * 0.1), r * k * (o.still ? 1 : 1 + 0.14 * Math.sin(t * 8.1 + x * 3)), r * 0.3, W);
  ear(r * 0.2, -r * 0.86, OD, twR, 0.94, true);
  if (B.horn) ikHornSide(c, B, r, false, W);
  const X = r * 0.9 + ml;   // the nose
  const jaw = (c) => { c.quadraticCurveTo(X + 1.4, r * 0.5, X - 1.6, r * 0.6); c.quadraticCurveTo(r * 0.9 + ml * 0.4, r * 0.8, r * 0.45, r * 0.82); c.lineTo(r * 0.02, r * 1.3); c.lineTo(-r * 0.22, r * 0.84); c.lineTo(-r * 0.8, r * 1.2); c.lineTo(-r * 0.74, r * 0.7); c.lineTo(-r * 1.32, r * 0.8); };
  const head = (c) => { c.moveTo(-r * 0.95, r * 0.5); c.quadraticCurveTo(-r * 1.1, -r * 0.8, -r * 0.1, -r * 1.02); c.quadraticCurveTo(r * 0.58, -r * 1.02, r * 0.92, -r * 0.34); c.quadraticCurveTo(r * 0.9 + ml * 0.5, -r * 0.2, X, r * 0.1); jaw(c); c.closePath(); };
  ikFlat(c, OR, head);
  ikFlat(c, CR, (c) => { c.moveTo(-r * 0.98, r * 0.42); c.quadraticCurveTo(-r * 0.3, r * 0.02, r * 0.2, r * 0.32); c.quadraticCurveTo(r * 0.55, r * 0.5, r * 0.95, r * 0.22); c.quadraticCurveTo(r * 0.9 + ml * 0.5, r * 0.12, X, r * 0.1); jaw(c); c.closePath(); });
  ink(null, head);
  ear(-r * 0.5, -r * 0.76, OR, twL, 1, false);
  if (B.mark === 1) ikFlat(c, '#e2452c', (c) => { const x = r * 0.3, y = -r * 0.62; c.moveTo(x - 1.6, y + 1.4); c.quadraticCurveTo(x - 2.4, y - 1.2, x + 0.4, y - 4); c.quadraticCurveTo(x + 2.4, y - 1, x + 1.6, y + 1.4); c.closePath(); });
  else if (B.mark >= 2) { if (B.mark === 3) ikFlat(c, B.liner, (c) => { c.arc(r * 0.3, -r * 0.56, 4.4, Math.PI * 0.08, Math.PI * 0.92, false); c.arc(r * 0.3, -r * 0.56 - 2.2, 3.9, Math.PI * 0.84, Math.PI * 0.16, true); c.closePath(); }); else kfStar(c, r * 0.3, -r * 0.6, 4.6, B.liner); c.strokeStyle = B.liner; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); for (const k of [0, 1]) { c.moveTo(-r * 0.42, r * 0.36 + k * 3.2); c.lineTo(-r * 0.02, r * 0.5 + k * 3.2); } c.stroke(); }
  const blink = !o.still && ((t % 3.7) < 0.12 || o.happy), er = r * 0.235;
  ikBeastEye(c, B, r * 0.38, -r * 0.12, er, o, 1, blink);
  c.beginPath(); c.moveTo(r * 0.08, -r * 0.62 - (o.wide ? 1 : 0)); c.lineTo(r * 0.66, -r * 0.58 - (o.wide ? 1 : 0)); c.strokeStyle = IK_INK; c.lineWidth = W * 0.7; c.lineCap = 'round'; c.stroke();
  ikFlat(c, IK_INK, (c) => c.ellipse(X - 0.6, r * 0.22, r * 0.2, r * 0.17, 0, 0, TAU));
  c.beginPath(); c.moveTo(X - 2.4, r * 0.6); c.quadraticCurveTo(r * 0.9 + ml * 0.55, r * 0.66, r * 0.9 + ml * 0.2, r * 0.52); c.strokeStyle = IK_INK; c.lineWidth = W * 0.65; c.stroke();
  const lsw = Math.sin(t * 3 - 2.2) * 0.16 * (1 - run) + Math.sin(wp * 2 - 1.2) * 0.3 * run;
  if (B.crown) { const ly = -r * 3.72 + (o.still ? 0 : Math.sin(t * 1.9) * 1.6); ikGlow(c, r * 0.3, ly + 10 * B.lanK, 14 * B.lanK, '255,214,130', 0.34 + 0.08 * o.f); kfLantern(c, r * 0.3, ly, lsw * 0.4, o.f, B); }   // it floats between the horns
  else ikBeastLantern(c, B, X - ml * 0.3, r * 0.7, lsw, o.f);
  c.restore();
  c.restore();
}
function ikBeastFB(c, o, back) {
  const B = KIT_BEAST[o.form], L = B.L, lw = B.lw, bd = B.bd, r = B.r, W = B.ink, OR = B.OR, OD = B.OD, CR = B.CR, bw = B.bw, t = o.t;
  const run = o.run || 0, wp = o.ph || 0, b = Math.sin(t * 2.6) * (1 - run) * (bd / 16), tb = Math.sin(t * 1.9 - 1.2), rb = Math.abs(Math.sin(wp)) * run * L * 0.05;
  const t1 = o.still ? 9 : t % 2.9, twL = t1 < 0.36 ? Math.sin(t1 / 0.36 * Math.PI * 3) * 0.3 * (1 - t1 / 0.36) : 0, t2 = o.still ? 9 : (t + 1.4) % 4.3, twR = t2 < 0.3 ? Math.sin(t2 / 0.3 * Math.PI * 2) * 0.26 * (1 - t2 / 0.3) : 0;
  const ink = (fill, path, w) => ikInk(c, fill, path, w || W), belly = -L - rb, top = belly - bd * 1.06 + b * 0.5, hy = top - r * 0.5 + b * 0.3;
  ikBlob(c, 0, 1, (bw + 9) * o.sx, 4 + bd * 0.1);
  c.save(); c.scale(o.sx, o.sy); c.rotate(Math.sin(wp) * 0.04 * run);
  ikGlow(c, 0, B.crown ? hy - r * 2.9 : hy + r * 1.56 + 14 * B.lanK, 34 * B.lanK, '255,206,110', 0.36 + 0.1 * o.f);   // the lantern's light, behind the animal
  const flap = o.still ? 0 : Math.sin(t * 1.7) * 0.07 * (1 - run) + Math.sin(wp * 2) * 0.2 * run;
  const wings = () => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.translate(bw * 0.5, top + bd * 0.24); c.rotate(-flap * 1.2); c.scale(B.wingK * (0.94 - Math.abs(flap) * 0.5), B.wingK); (B.wing === 2 ? ikWingFrontG : ikWingFront)(c, B, W); c.restore(); } };
  const tails = () => (back ? B.tailsB : B.tailsF).forEach(([m, ro, k], i) => { c.save(); if (m < 0) c.scale(-1, 1); c.translate(back ? 1 : -bw * 0.5, belly - bd * (back ? 0.42 : 0.55));
    c.rotate((i ? Math.sin(t * 1.9 - 1.2 - i * 0.8) : tb) * 0.1 * (1 - run * 0.5) * m + Math.sin(wp - i * 0.5) * 0.1 * run * m + ro); c.scale(k, k); if (B.tail === 'spirit') ikSpiritTail(c, B, o, t, i); else kfTail(c, B, o, t, i, 1); c.restore(); });
  if (!back) { tails(); if (B.wing) wings(); }
  const buds = () => { for (const sgn of [-1, 1]) for (const [a, k] of [[0.5, 1.7], [0.82, 1.3], [1.12, 0.95]]) ikLick(c, B.blaze, sgn * bw * 0.7, top + bd * 0.34, -Math.PI / 2 + sgn * a + sgn * flap * 1.4, r * k * (o.still ? 1 : 1 + 0.12 * Math.sin(t * 8.1 + k * 4)), r * 0.4, W); };
  if (B.bud && !back) buds();
  // the far pair of legs (the hind legs when it comes toward you) stand a little wide and high
  const leg = (x, k, col, up, wide) => { const lift = Math.max(0, Math.cos(wp + k * Math.PI)) * L * 0.22 * run, fy = -lw * 0.45 - up - lift, fx = x * (wide ? 1.08 : 1), P = [[x * 0.9, belly - bd * 0.45], [x, (belly + fy) / 2 - L * 0.1], [fx, fy]], ws = [wide ? bd * 0.5 : lw * 2, lw * 1.15, lw];
    const path = ikTaper(c, col, P, ws, W), S = [[P[1][0] + (fx - P[1][0]) * B.sockU, P[1][1] + (fy - P[1][1]) * B.sockU], [P[1][0] + (fx - P[1][0]) * 0.6, P[1][1] + (fy - P[1][1]) * 0.6], P[2]];
    ikTaper(c, B.SOCK, S, [ws[1], lw * 1.04, lw], W);
    c.beginPath(); path(c); c.strokeStyle = IK_INK; c.lineWidth = W; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
    ink(B.SOCK, (c) => c.ellipse(fx, fy + lw * 0.2, lw * 0.66, lw * 0.5, 0, 0, TAU), W * 0.85); };
  leg(-bw * 1.02, 1, OD, L * 0.07, true); leg(bw * 1.02, 0, OD, L * 0.07, true);
  leg(-bw * 0.46, 0, OR, 0); leg(bw * 0.46, 1, OR, 0);
  // the body, seen end on: deep in the chest, narrow at the belly
  ink(OR, (c) => { c.moveTo(-bw, belly - bd * 0.5); c.quadraticCurveTo(-bw * 1.06, top, 0, top - 1); c.quadraticCurveTo(bw * 1.06, top, bw, belly - bd * 0.5); c.quadraticCurveTo(bw * 0.86, belly + 1.5, 0, belly + 2.5); c.quadraticCurveTo(-bw * 0.86, belly + 1.5, -bw, belly - bd * 0.5); });
  if (!back) ikFlat(c, CR, (c) => { const y0 = hy + r * 1.1, y1 = belly - bd * 0.1; c.moveTo(-bw * 0.62, y0); c.quadraticCurveTo(0, y0 - 3, bw * 0.62, y0); c.lineTo(bw * 0.78, y0 + (y1 - y0) * 0.55); c.lineTo(bw * 0.5, y0 + (y1 - y0) * 0.66); c.lineTo(bw * 0.4, y1 - 1); c.lineTo(bw * 0.16, y0 + (y1 - y0) * 0.82); c.lineTo(0, y1 + 2.5); c.lineTo(-bw * 0.16, y0 + (y1 - y0) * 0.82); c.lineTo(-bw * 0.4, y1 - 1); c.lineTo(-bw * 0.5, y0 + (y1 - y0) * 0.66); c.lineTo(-bw * 0.78, y0 + (y1 - y0) * 0.55); c.closePath(); });
  else { c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = W * 0.6; c.lineCap = 'round'; c.beginPath(); for (const [x, y] of [[-bw * 0.4, 0.4], [bw * 0.34, 0.55], [-bw * 0.06, 0.24]]) { const yy = belly - bd * y; c.moveTo(x - 1.8, yy - 1.5); c.lineTo(x, yy + 1.1); c.lineTo(x + 1.8, yy - 1.5); } c.stroke(); }
  if (B.blaze && !back) for (let j = 0; j < 7; j++) { const a = -Math.PI * 0.5 + (j - 3) * 0.44, cx = Math.cos(a) * r * 0.86, cy = hy + r * 0.25 + Math.sin(a) * r * 0.86; ikLick(c, B.blaze, cx, cy, a + (o.still ? 0 : Math.sin(t * 6.4 + j * 1.9) * 0.1), r * (j === 3 ? 1.5 : j % 2 ? 0.95 : 1.2) * (o.still ? 1 : 1 + 0.14 * Math.sin(t * 8.1 + j * 2.3)), r * 0.32, W); }
  if (B.blaze && back) for (const [y, k] of [[0.95, 0.9], [0.6, 1.15], [0.25, 0.8]]) ikLick(c, B.blaze, 0, belly - bd * y, -Math.PI / 2 + (o.still ? 0 : Math.sin(t * 6.4 + y * 5) * 0.12), r * k, r * 0.32, W);
  // the mane, round the neck
  if (B.mane) ink(CR, (c) => { const cy = hy + r * 0.5, n = 9, a0 = -0.25, a1 = Math.PI + 0.25; c.moveTo(Math.cos(a0) * r * 1.1, cy + Math.sin(a0) * r * 1.1);
    for (let j = 0; j < n; j++) { const am = a0 + (a1 - a0) * (j + 0.5) / n, ae = a0 + (a1 - a0) * (j + 1) / n, w = o.still ? 0 : Math.sin(t * 2.4 + j * 1.2) * 0.04, R = r * (1.75 + (j % 2) * 0.2); c.quadraticCurveTo(Math.cos(am - 0.16) * R * 0.9, cy + Math.sin(am - 0.16) * R * 0.9, Math.cos(am + w) * R, cy + Math.sin(am + w) * R + 2); c.lineTo(Math.cos(ae) * r * 1.1, cy + Math.sin(ae) * r * 1.1); }
    c.closePath(); });
  // the scarf
  { const sy = hy + r * (B.mane ? 1.34 : 1.18), sw2 = B.scarf === 2 ? 5.2 : 4, sg = back ? -1 : 1, sc = Math.sin(t * (3 + run * 8) - 1.7) * (1 + run * 1.3), len = B.scarf === 2 ? 22 : 11;
    for (let i = (B.scarf === 2 ? 2 : 1) - 1; i >= 0; i--) { const q = Math.sin(t * (3 + run * 8) - 1.7 - i * 0.9) * (1 + run * 1.3), x0 = sg * bw * 0.5 + i * 3 * sg; ink(B.TE, (c) => { c.moveTo(x0 - 2.4, sy); c.quadraticCurveTo(x0 + sg * 3 + q * 0.6, sy + len * 0.5, x0 + sg * 4 + q, sy + len + q * 0.6); c.lineTo(x0 + sg * 0.5 + q * 0.6 + 4, sy + len - 1.5); c.quadraticCurveTo(x0 + 3.4, sy + len * 0.5, x0 + 2.6, sy); c.closePath(); }); }
    ink(B.TE, (c) => c.ellipse(0, sy, bw * 0.8, sw2 * 0.8, 0, 0, TAU)); void sc; }
  // head on: wide cheeks, a long pointed muzzle
  const E = B.E;
  if (B.horn) for (const s of [-1, 1]) ikHornFront(c, B, r, hy, s, W);
  for (const s of [-1, 1]) { c.save(); c.translate(s * r * 0.74, hy - r * 0.62); c.rotate(s * 0.2 + (s < 0 ? twL : twR) + s * 0.75 * (o.ouch || 0) - s * 0.1 * (o.perk || 0)); const hw = r * 0.5;
    ink(OR, (c) => { c.moveTo(-hw, 1); c.quadraticCurveTo(-hw * 0.7 + s * hw * 0.3, -E * 0.6, s * hw * 0.3, -E); c.quadraticCurveTo(hw * 0.7 + s * hw * 0.3, -E * 0.6, hw, 1); c.closePath(); });
    ikFlat(c, B.TIP, (c) => { c.moveTo(s * hw * 0.3, -E); c.quadraticCurveTo(s * hw * 0.3 - hw * 0.55, -E * 0.8, s * hw * 0.3 - hw * 0.62, -E * 0.62); c.lineTo(s * hw * 0.3 + hw * 0.62, -E * 0.62); c.quadraticCurveTo(s * hw * 0.3 + hw * 0.55, -E * 0.8, s * hw * 0.3, -E); c.closePath(); });
    if (!back) ikFlat(c, B.EIN, (c) => { c.moveTo(-hw * 0.5, -0.5); c.quadraticCurveTo(-hw * 0.3 + s * hw * 0.2, -E * 0.4, s * hw * 0.22, -E * 0.56); c.quadraticCurveTo(hw * 0.3 + s * hw * 0.2, -E * 0.4, hw * 0.5, -0.5); c.closePath(); });
    c.restore(); }
  const lower = (c) => { c.lineTo(r * 1.5, hy + r * 0.52); c.lineTo(r * 0.96, hy + r * 0.62); c.lineTo(r * 1.06, hy + r * 1.02); c.lineTo(r * 0.6, hy + r * 0.94); c.quadraticCurveTo(r * 0.42, hy + r * 1.56, 0, hy + r * 1.62); c.quadraticCurveTo(-r * 0.42, hy + r * 1.56, -r * 0.6, hy + r * 0.94); c.lineTo(-r * 1.06, hy + r * 1.02); c.lineTo(-r * 0.96, hy + r * 0.62); c.lineTo(-r * 1.5, hy + r * 0.52); };
  const head = (c) => { c.moveTo(-r * 1.06, hy + r * 0.14); c.quadraticCurveTo(-r * 1.14, hy - r * 0.96, 0, hy - r * 1.02); c.quadraticCurveTo(r * 1.14, hy - r * 0.96, r * 1.06, hy + r * 0.14); lower(c); c.closePath(); };
  if (back) { ink(OR, head); c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = W * 0.6; c.lineCap = 'round'; c.beginPath(); for (const [x, y] of [[-r * 0.3, 0.1], [r * 0.34, 0.3], [0, -0.3]]) { c.moveTo(x - 1.8, hy + r * y - 1.5); c.lineTo(x, hy + r * y + 1.1); c.lineTo(x + 1.8, hy + r * y - 1.5); } c.stroke();
 }
  else {
    ikFlat(c, OR, head);
    ikFlat(c, CR, (c) => { c.moveTo(-r * 1.06, hy + r * 0.16); c.quadraticCurveTo(-r * 0.6, hy + r * 0.0, -r * 0.24, hy + r * 0.5); c.quadraticCurveTo(-r * 0.2, hy + r * 0.1, 0, hy - r * 0.34); c.quadraticCurveTo(r * 0.2, hy + r * 0.1, r * 0.24, hy + r * 0.5); c.quadraticCurveTo(r * 0.6, hy + r * 0.0, r * 1.06, hy + r * 0.16); lower(c); c.closePath(); });
    ink(null, head);
    if (B.mark === 1) ikFlat(c, '#e2452c', (c) => { const x = 0, y = hy - r * 0.6; c.moveTo(x - 1.7, y + 1.5); c.quadraticCurveTo(x - 2.5, y - 1.2, x, y - 4.2); c.quadraticCurveTo(x + 2.5, y - 1.2, x + 1.7, y + 1.5); c.closePath(); });
    else if (B.mark >= 2) { if (B.mark === 3) ikFlat(c, B.liner, (c) => { c.arc(0, hy - r * 0.56, 4.6, Math.PI * 0.08, Math.PI * 0.92, false); c.arc(0, hy - r * 0.56 - 2.3, 4.1, Math.PI * 0.84, Math.PI * 0.16, true); c.closePath(); }); else kfStar(c, 0, hy - r * 0.62, 4.8, B.liner); c.strokeStyle = B.liner; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); for (const s of [-1, 1]) for (const k of [0, 1]) { c.moveTo(s * r * 1.02, hy + r * 0.34 + k * 3.2); c.lineTo(s * r * 0.7, hy + r * 0.46 + k * 3.2); } c.stroke(); }
    const blink = !o.still && ((t % 3.7) < 0.12 || o.happy), er = r * 0.2, ey = hy + r * 0.06;
    ikBeastEye(c, B, -r * 0.5, ey, er, o, 1, blink); ikBeastEye(c, B, r * 0.5, ey, er, o, -1, blink);
    c.strokeStyle = IK_INK; c.lineWidth = W * 0.7; c.lineCap = 'round'; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * r * 0.74, ey - er * 2.1 - (o.wide ? 1 : 0)); c.lineTo(s * r * 0.3, ey - er * 1.8 - (o.wide ? 1 : 0)); } c.stroke();
    ikFlat(c, IK_INK, (c) => { c.moveTo(-r * 0.2, hy + r * 1.06); c.quadraticCurveTo(0, hy + r * 0.96, r * 0.2, hy + r * 1.06); c.quadraticCurveTo(r * 0.1, hy + r * 1.3, 0, hy + r * 1.32); c.quadraticCurveTo(-r * 0.1, hy + r * 1.3, -r * 0.2, hy + r * 1.06); c.closePath(); });
    c.beginPath(); c.moveTo(-r * 0.2, hy + r * 1.5); c.quadraticCurveTo(0, hy + r * 1.42, r * 0.2, hy + r * 1.5); c.strokeStyle = IK_INK; c.lineWidth = W * 0.65; c.stroke();
    if (!B.crown) ikBeastLantern(c, B, 0, hy + r * 1.56, Math.sin(t * 3 - 2.2) * 0.14 * (1 - run) + Math.sin(wp * 2 - 1.2) * 0.26 * run, o.f);
  }
  if (B.blaze && back) for (const [x, k] of [[-r * 0.3, 0.8], [0, 1.2], [r * 0.3, 0.8]]) ikLick(c, B.blaze, x, hy - r * 0.7, -Math.PI / 2 + x * 0.03, r * k, r * 0.3, W);
  if (B.crown) { const ly = hy - r * 3.75 + (o.still ? 0 : Math.sin(t * 1.9) * 1.6); ikGlow(c, 0, ly + 10 * B.lanK, 14 * B.lanK, '255,214,130', 0.34 + 0.08 * o.f); kfLantern(c, 0, ly, (Math.sin(t * 3 - 2.2) * 0.14 * (1 - run) + Math.sin(wp * 2 - 1.2) * 0.26 * run) * 0.4, o.f, B); }
  if (back) { if (B.wing) wings(); if (B.bud) buds(); tails(); }
  c.restore();
}
