// ---------- Kyu, the little nine-tails (Dec 14, 2026) ----------
// Ben: "Let's bring a new npc into the sanctuary to help us walk thru it. It will be a familiar version of the goddess.
// Maybe like a nine tails? Something super cute and well animated."
// Kyu is Hoshiko in a small form: white fur, nine tails tipped with gold, the red flower by her ear, the gold ring behind
// her head, a purple collar with a bell. (Her blue foxfire is no longer drawn: Ben, Dec 14.) She is drawn fresh every
// frame (no sprite), in the ink style: one thick plum line, flat fills with a second tone.
// drawKyu(c, o) draws her standing on (0, 0), facing right. o: t (seconds), walk (hop phase), mv 0..1 (moving),
// talk 0..1 (mouth), cheer 0..1 (a jump for joy, 0 = none), happy (eyes shut in a smile), look -1..1, sit 0..1, fire (draw the foxfire).
const KYU = { fur: '#fff7ea', fur2: '#f0dcc6', tip: '#ffcf5a', tip2: '#f4a83c', ear: '#f7b6c4', eye: '#3a1c34', iris: '#f2a336', robe: '#5a3aa6', robe2: '#3f2680', red: '#e0364f', red2: '#b4233c', gold: '#ffd76b', gold2: '#e8a93a', fire: '#bfe9ff', blush: 'rgba(255,128,150,.5)' };
const KYU_LW = 2.5;
function kyuInk(c, fill, lw) { c.fillStyle = fill; c.fill(); c.strokeStyle = IK_INK; c.lineWidth = lw || KYU_LW; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
// one tail, pointing along +x from (0, 0): a fluffy leaf with a gold tip
function kyuTailPath(c, L, w, cy) {
  c.beginPath(); c.moveTo(0, -3);
  c.bezierCurveTo(L * 0.12, -w * 1.5 + cy * 0.1, L * 0.78, -w * 1.5 + cy * 0.75, L, cy);
  c.bezierCurveTo(L * 0.86, w * 1.25 + cy * 0.9, L * 0.2, w * 1.4 + cy * 0.25, 0, 3);
  c.closePath();
}
function kyuTail(c, L, w, cy) {
  kyuTailPath(c, L, w, cy); c.fillStyle = KYU.fur; c.fill();
  c.save(); c.clip();
  c.fillStyle = KYU.fur2; c.beginPath(); c.moveTo(0, 2.2); c.quadraticCurveTo(L * 0.5, w * 0.75 + cy * 0.5, L, cy + 2); c.lineTo(L, w * 2.4 + cy); c.lineTo(0, w * 2.4); c.closePath(); c.fill();
  const g = L * 0.72;
  c.fillStyle = KYU.tip; c.beginPath(); c.moveTo(g + 2, -w * 2); c.lineTo(g + 4.5, -w * 0.62 + cy * 0.6); c.lineTo(g, -w * 0.2 + cy * 0.6); c.lineTo(g + 4.5, w * 0.24 + cy * 0.6); c.lineTo(g, w * 0.7 + cy * 0.6); c.lineTo(g + 3, w * 2.2); c.lineTo(L * 1.4, w * 2.2); c.lineTo(L * 1.4, -w * 2); c.closePath(); c.fill();
  c.fillStyle = KYU.tip2; c.beginPath(); c.moveTo(g, w * 0.55 + cy * 0.7); c.quadraticCurveTo(L * 0.9, w * 0.5 + cy * 0.95, L * 1.02, cy + 1.4); c.lineTo(L * 1.1, w * 2.4); c.lineTo(g, w * 2.4); c.closePath(); c.fill();
  c.restore();
  kyuTailPath(c, L, w, cy); c.strokeStyle = IK_INK; c.lineWidth = 2.3; c.lineJoin = 'round'; c.stroke();
}
function kyuFire(c, x, y, t, k) {   // the foxfire: a small blue flame with a white heart
  const s = (k || 1) * (1 + 0.08 * Math.sin(t * 9)), w = Math.sin(t * 6) * 1.2;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.globalAlpha = 0.28; c.fillStyle = KYU.fire; c.beginPath(); c.arc(0, -1, 9.5, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-5, 6, -8, 1, -6, -3); c.quadraticCurveTo(-5.5, -6, -4.2 + w * 0.4, -8.6); c.quadraticCurveTo(-3.6, -5.6, -1.6, -4.6); c.bezierCurveTo(-1, -8, 0.5 + w * 0.6, -11, 3 + w * 1.3, -14.6); c.bezierCurveTo(2.4 + w * 0.5, -10, 4.4, -7, 6, -4); c.bezierCurveTo(8.2, 0, 6, 6, 0, 6); c.closePath();
  kyuInk(c, '#8fd4ff', 2);
  c.fillStyle = '#f4fbff'; c.beginPath(); c.moveTo(0.2, 4.4); c.bezierCurveTo(-3.8, 4, -3.8, -0.4, -1 + w * 0.2, -3.4); c.bezierCurveTo(0.6, -1.2, 3.8, 0.6, 3, 2.8); c.quadraticCurveTo(2, 4.4, 0.2, 4.4); c.fill();
  c.fillStyle = '#d8f2ff'; c.beginPath(); c.arc(-5.2 - w, -11 - ((t * 9) % 6), 1.1, 0, TAU); c.fill();
  c.restore();
}
function drawKyu(c, o) {
  const t = o.t || 0, mv = o.mv || 0, talk = o.talk || 0, sit = o.sit === undefined ? 1 - mv : o.sit;
  const ch = o.cheer || 0, jump = ch > 0 ? Math.sin(Math.min(1, ch) * Math.PI) : 0;
  const hop = mv * Math.abs(Math.sin(o.walk || 0)) * 6.5 + jump * 20;
  const sq = 1 + mv * 0.09 * Math.cos((o.walk || 0) * 2) + jump * 0.08, br = Math.sin(t * 2.3) * 0.028 * (1 - mv);
  const happy = o.happy || jump > 0.05, blink = !happy && ((t + 0.4) % 3.3) < 0.13;
  c.save();
  // shadow
  c.fillStyle = 'rgba(30,14,44,.28)'; c.beginPath(); c.ellipse(0, 1.5, 15 - hop * 0.25, 4.6 - hop * 0.08, 0, 0, TAU); c.fill();
  c.translate(0, -hop);
  if (ch > 0 && ch < 1) c.rotate(Math.sin(ch * TAU) * 0.16);
  c.rotate(mv * 0.1);
  // --- nine tails: a fan behind her; they sway one after another, stream back when she runs and flare when she cheers
  // two rows: five long tails behind, four shorter ones between them
  const spread = (56 + jump * 22 + talk * 4 - mv * 22) * Math.PI / 180, lean = -mv * 50 * Math.PI / 180;
  const rows = [[-1, 0], [1, 0], [-0.5, 0], [0.5, 0], [0, 0], [-0.76, 1], [0.76, 1], [-0.26, 1], [0.26, 1]];
  rows.forEach(([u, front], n) => {
    const i = (u + 1) * 4, sway = Math.sin(t * (2 + mv * 5) - i * 0.62) * (0.075 + mv * 0.07) + Math.sin(t * 0.9 + i) * 0.03;
    const a = -Math.PI / 2 + u * spread + lean + sway, L = ((front ? 43 : 54) - Math.abs(u) * 7) * (1 + jump * 0.1), w = (front ? 7.4 : 8.6) - Math.abs(u) * 0.8;
    c.save(); c.translate(-1 - mv * 3 + u * 3, -12); c.rotate(a);
    kyuTail(c, L, w, Math.sin(t * 2 - i * 0.62 + 1) * 2.6 - u * 7 * (1 - mv));
    c.restore();
  });
  // --- the gold ring behind her head
  c.globalAlpha = 0.9; c.strokeStyle = KYU.gold; c.lineWidth = 1.9; c.beginPath(); c.arc(0.5, -31.5 + br * -20, 20.5, 0, TAU); c.stroke(); c.globalAlpha = 1;
  // --- body
  c.save(); c.translate(0, -1); c.scale(1 / Math.sqrt(sq), sq * (1 + br));
  // hind feet
  c.beginPath(); c.ellipse(-7.5, -1.2, 4.4, 3, -0.2, 0, TAU); kyuInk(c, KYU.fur2);
  c.beginPath(); c.ellipse(7.5, -1.2, 4.4, 3, 0.2, 0, TAU); kyuInk(c, KYU.fur2);
  c.beginPath(); c.moveTo(-9.5, -4); c.bezierCurveTo(-11.5, -14, -7, -21, 0, -21); c.bezierCurveTo(7, -21, 11.5, -14, 9.5, -4); c.quadraticCurveTo(0, 1.5, -9.5, -4); c.closePath(); kyuInk(c, KYU.fur);
  c.save(); c.clip(); c.fillStyle = KYU.fur2; c.beginPath(); c.ellipse(7, -6, 7, 10, 0.3, 0, TAU); c.fill(); c.restore();
  // chest fluff
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-5.5, -15); c.quadraticCurveTo(-3, -9, -4.2, -6.5); c.lineTo(-1.6, -8); c.lineTo(0, -4.6); c.lineTo(1.6, -8); c.lineTo(4.2, -6.5); c.quadraticCurveTo(3, -9, 5.5, -15); c.closePath(); c.fill();
  // front paws: they paddle when she runs, and one lifts when she talks
  const pw = mv * Math.sin(o.walk || 0) * 2.4, lift = talk > 0 ? 1.5 + Math.sin(t * 7) * 1.2 : 0;
  c.beginPath(); c.ellipse(-4.2, -1.6 - Math.max(0, pw), 3.3, 2.7, 0, 0, TAU); kyuInk(c, KYU.fur, 2.2);
  c.beginPath(); c.ellipse(4.2, -1.6 - Math.max(0, -pw) - lift, 3.3, 2.7, 0, 0, TAU); kyuInk(c, KYU.fur, 2.2);
  c.restore();
  // --- collar, bell and tassel
  const hb = Math.sin(t * 2.3 + 0.6) * 0.7 * (1 - mv) - (mv ? Math.abs(Math.sin((o.walk || 0) + 0.5)) * 1.2 : 0);
  c.beginPath(); c.moveTo(-9.6, -19.6); c.quadraticCurveTo(0, -14.2, 9.6, -19.6); c.quadraticCurveTo(9.2, -15.6, 6.2, -14.4); c.quadraticCurveTo(0, -11.2, -6.2, -14.4); c.quadraticCurveTo(-9.2, -15.6, -9.6, -19.6); c.closePath(); kyuInk(c, KYU.robe, 2.2);
  c.strokeStyle = KYU.red2; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, -11.5); c.lineTo(Math.sin(t * 3) * 0.8 * (1 + mv * 2), -6.6); c.stroke();
  c.strokeStyle = KYU.red; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -11.5); c.lineTo(Math.sin(t * 3) * 0.8 * (1 + mv * 2), -6.8); c.stroke();
  c.beginPath(); c.arc(0, -12.6, 2.7, 0, TAU); kyuInk(c, KYU.gold, 1.8);
  c.fillStyle = IK_INK; c.fillRect(-1.5, -12.3, 3, 0.9);
  // --- head (it bobs a little later than the body, tilts when she talks)
  c.save(); c.translate(0, hb - 30.5); c.rotate(Math.sin(t * 1.1) * 0.035 + talk * Math.sin(t * 3.2) * 0.07 + (o.look || 0) * 0.05); c.translate(0, 30.5);
  // ears: one twitches now and then
  const tw = ((t + 1.7) % 4.1) < 0.28 ? Math.sin(((t + 1.7) % 4.1) / 0.28 * Math.PI) * 0.32 : 0, perk = jump * 0.12 - mv * 0.1;
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 8.8, -40.2); c.rotate(s * (0.2 - perk) + (s < 0 ? -tw : 0));
    c.beginPath(); c.moveTo(-6 * s, 2); c.quadraticCurveTo(-5.4 * s, -10, 3.4 * s, -19.5); c.quadraticCurveTo(7.4 * s, -8, 6.4 * s, 3); c.closePath(); kyuInk(c, KYU.fur);
    c.beginPath(); c.moveTo(-2.6 * s, 1.2); c.quadraticCurveTo(-2.2 * s, -7, 2.8 * s, -13.6); c.quadraticCurveTo(4.6 * s, -6, 3.8 * s, 1.6); c.closePath(); c.fillStyle = KYU.ear; c.fill();
    c.restore();
  }
  // head shape, with a fluffy cheek on each side
  c.beginPath(); c.moveTo(-14.2, -34.5); c.quadraticCurveTo(-13.6, -45.6, 0, -45.6); c.quadraticCurveTo(13.6, -45.6, 14.2, -34.5);
  c.quadraticCurveTo(17.6, -30, 16.6, -26.6); c.lineTo(20.2, -24.2); c.lineTo(15.6, -22.4); c.lineTo(17, -19.4); c.lineTo(12, -19.6);
  c.quadraticCurveTo(6, -16.4, 0, -16.6); c.quadraticCurveTo(-6, -16.4, -12, -19.6);
  c.lineTo(-17, -19.4); c.lineTo(-15.6, -22.4); c.lineTo(-20.2, -24.2); c.lineTo(-16.6, -26.6); c.quadraticCurveTo(-17.6, -30, -14.2, -34.5); c.closePath();
  kyuInk(c, KYU.fur);
  c.save(); c.clip(); c.fillStyle = KYU.fur2; c.beginPath(); c.moveTo(-22, -22.5); c.quadraticCurveTo(0, -12.5, 22, -22.5); c.lineTo(22, -10); c.lineTo(-22, -10); c.closePath(); c.fill(); c.restore();
  // face
  const lx = (o.look || 0) * 1.3;
  c.fillStyle = KYU.blush; c.beginPath(); c.ellipse(-10.8, -25.4, 3.1, 1.9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(10.8, -25.4, 3.1, 1.9, 0, 0, TAU); c.fill();
  for (const s of [-1, 1]) {
    const ex = s * 6.4 + lx, ey = -30.2;
    if (happy) { c.strokeStyle = KYU.eye; c.lineWidth = 2.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 3.1, ey + 1); c.quadraticCurveTo(ex, ey - 3.4, ex + 3.1, ey + 1); c.stroke(); }
    else if (blink) { c.strokeStyle = KYU.eye; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 3, ey + 0.4); c.quadraticCurveTo(ex, ey + 2, ex + 3, ey + 0.4); c.stroke(); }
    else {
      c.fillStyle = KYU.eye; c.beginPath(); c.ellipse(ex, ey, 3.1, 4.1, 0, 0, TAU); c.fill();
      c.fillStyle = KYU.iris; c.beginPath(); c.ellipse(ex, ey + 1.5, 2.1, 2.1, 0, 0, Math.PI); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - 1 + lx * 0.3, ey - 1.6, 1.35, 0, TAU); c.fill(); c.beginPath(); c.arc(ex + 1.1, ey + 1.4, 0.6, 0, TAU); c.fill();
    }
  }
  c.fillStyle = KYU.eye; c.beginPath(); c.moveTo(-1.5 + lx, -25.4); c.lineTo(1.5 + lx, -25.4); c.lineTo(lx, -23.9); c.closePath(); c.fill();
  if (talk > 0.02 || jump > 0.05) {
    const op = Math.max(jump, talk * (0.45 + 0.55 * Math.abs(Math.sin(t * 11))));
    c.beginPath(); c.ellipse(lx, -21.6, 2.2, 0.7 + op * 1.9, 0, 0, TAU); c.fillStyle = KYU.red2; c.fill(); c.strokeStyle = KYU.eye; c.lineWidth = 1.3; c.stroke();
  } else {
    c.strokeStyle = KYU.eye; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3 + lx, -22.6); c.quadraticCurveTo(-1.5 + lx, -20.9, lx, -22.5); c.quadraticCurveTo(1.5 + lx, -20.9, 3 + lx, -22.6); c.stroke();
  }
  // the red flower by her ear
  c.save(); c.translate(-11.6, -41.2); c.rotate(Math.sin(t * 1.3) * 0.12);
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2; c.beginPath(); c.arc(Math.cos(a) * 2.9, Math.sin(a) * 2.9, 2.5, 0, TAU); kyuInk(c, KYU.red, 1.5); }
  c.fillStyle = KYU.red; c.beginPath(); c.arc(0, 0, 2.9, 0, TAU); c.fill();
  c.fillStyle = KYU.gold; c.beginPath(); c.arc(0, 0, 1.6, 0, TAU); c.fill();
  c.restore();
  c.restore();
  if (o.fire) kyuFire(c, 21 + Math.sin(t * 1.7) * 2, -33 + Math.sin(t * 2.6) * 2.4, t, 1);
  c.restore();
}
