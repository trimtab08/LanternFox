// ---------- Kit the fox, drawn live in parts so it can animate: tail sway, running legs, blinking, ear flicks, a fluttering
// scarf and a swinging, flickering lantern. Same space as CRITTER_DRAW (facing right, feet at y = 21).
// o: { t: seconds, walk: step phase, run: 0 (standing) to 1 (running), still: true for the static sprite }
function drawFoxRig(c, o) {
  const still = !!o.still, t = still ? 0 : o.t || 0, run = still ? 0 : o.run || 0, w = o.walk || 0, idle = 1 - run;
  const sw = Math.sin(w), bob = run * Math.abs(sw) * 1.1, breathe = still ? 0 : Math.sin(t * 2.4) * 0.5 * idle;
  const O = '#ee8436', OD = '#c9601f', OL = '#fbb05a', CR = '#fff1df', DK = '#3d1e12', DK2 = '#2b140b', SC = '#2fa79a', SCD = '#1d7a72';
  c.lineCap = 'round'; c.lineJoin = 'round';
  shade(c, 0, 22, 15 - bob, 4);
  // ---- tail: sways when standing, streams back and wags when running
  const sway = still ? 0 : Math.sin(t * 1.9) * 0.9 * idle + Math.sin(w) * 0.8 * run, tx = sway * 4 - run * 5, ty = sway * 1.5 + run * 10;
  const tail = () => { c.beginPath(); c.moveTo(-5, 14); c.bezierCurveTo(-30 + tx * 0.4, 19 + ty * 0.2, -37 + tx * 0.8, -6 + ty * 0.7, -23 + tx, -20 + ty); c.bezierCurveTo(-21 + tx * 0.8, -8 + ty * 0.6, -14, 0, -2, 2); c.closePath(); };
  c.fillStyle = grad(c, -30, -18, -6, 14, [OL, O, OD]); tail(); c.fill();
  c.save(); tail(); c.clip();
  c.fillStyle = OD; c.globalAlpha = 0.5; ell(c, -24 + tx * 0.5, 14 + ty * 0.3, 16, 7, 0.5); c.fill(); c.globalAlpha = 1;   // shaded underside
  const px = -24 + tx, py = -17 + ty;
  c.fillStyle = CR; circ(c, px, py, 11.5); c.fill();
  c.fillStyle = O; for (const [ax, ay] of [[-9, 9.5], [-3, 11], [3.5, 9.5], [8.5, 6]]) { tri(c, px + ax - 2.6, py + ay + 3, px + ax, py + ay - 4.5, px + ax + 2.6, py + ay + 3); c.fill(); }   // fur edge of the white tip
  c.restore();
  c.strokeStyle = OD; c.lineWidth = 0.9; c.globalAlpha = 0.55;
  for (const [x, y, dx, dy] of [[-27, 6, -3.5, -2.5], [-29, -1, -3.5, -1.5], [-21, 10, -3, 2]]) { c.beginPath(); c.moveTo(x + tx * 0.5, y + ty * 0.4); c.lineTo(x + dx + tx * 0.5, y + dy + ty * 0.4); c.stroke(); }
  c.globalAlpha = 1;
  // ---- legs: four of them, trotting in diagonal pairs
  const leg = (hx, ph, col, far) => {
    const s = Math.sin(w + ph) * run, lift = Math.max(0, Math.cos(w + ph)) * 2.6 * run, fx = hx + s * 5.5, fy = 20.5 - lift;
    c.strokeStyle = far ? OD : O; c.lineWidth = far ? 5 : 4.4; c.beginPath(); c.moveTo(hx + (far ? 0 : s * 2), far ? 14 : 17.5); c.lineTo(fx - 0.6, fy - 1.6); c.stroke();   // near legs start low so they don't streak across the belly
    c.fillStyle = col; ell(c, fx + 0.8, fy, 4.4, 2.6, -s * 0.25); c.fill();
  };
  leg(-4, Math.PI, DK2, true); leg(8, 0, DK2, true);
  // ---- body
  c.save(); c.translate(0, -bob * 0.4 - breathe * 0.4);
  c.fillStyle = grad(c, 0, -2, 0, 22, ['#f7a24e', '#e57a30']); ell(c, 0, 10, 13, 11 + breathe * 0.3); c.fill();
  c.fillStyle = OD; c.globalAlpha = 0.28; ell(c, -4, 3.5, 8, 3.4, -0.2); c.fill(); c.globalAlpha = 1;   // darker saddle along the back
  c.fillStyle = CR; ell(c, 4, 13, 7.5, 7); c.fill();
  for (const [x, y] of [[8.5, 5.5], [10.5, 8.5], [11, 12]]) { tri(c, x - 2.5, y - 1.5, x + 2.6, y + 0.6, x - 2, y + 2.6); c.fill(); }   // chest ruff
  c.restore();
  leg(-7, 0, DK, false); leg(5, Math.PI, DK, false);
  // ---- scarf tails, fluttering behind the neck
  const flut = (y0, len, ph, col, lw) => {
    c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-6, y0 - bob * 0.5);
    for (let i = 1; i <= 5; i++) { const u = i / 5; c.lineTo(-6 - u * len * (0.55 + 0.45 * run), y0 - bob * 0.5 + u * 7 * idle - u * 2 * run + (still ? 0 : Math.sin(t * (5 + run * 6) - i * 0.9 + ph) * (0.5 + 1.7 * run) * u)); }
    c.stroke();
  };
  flut(1.5, 13, 1.3, SCD, 2.6); flut(0.5, 16, 0, SC, 3);
  // ---- head (leans into a run, nods with each breath)
  c.save(); c.translate(run * 1.3, -bob * 0.7 - breathe * 0.7); c.rotate(run * 0.05 + (still ? 0 : Math.sin(t * 1.1) * 0.025 * idle));
  const tw = still ? 0 : ((t + 1.7) % 4.3 < 0.26 ? Math.sin(((t + 1.7) % 4.3) / 0.26 * Math.PI) : 0);   // an ear flick now and then
  const ear = (ax, ay, pts, inn, rot) => { c.save(); c.translate(ax, ay); c.rotate(rot); c.fillStyle = grad(c, 0, -14, 0, 4, [OL, O]); tri(c, ...pts); c.fill(); c.fillStyle = '#4b2416'; tri(c, ...inn); c.fill(); c.fillStyle = CR; tri(c, inn[0] + 0.6, inn[1] - 0.4, (inn[0] + inn[2]) / 2 + 0.3, (inn[1] + inn[3]) / 2 + 1.5, inn[4] - 0.8, inn[5] - 0.2); c.fill(); c.restore(); };
  ear(-3, -15, [-5, 4, -6, -13, 5, -2], [-3.5, 1, -4.4, -9, 2, -2.5], -run * 0.12);
  ear(11, -15, [-5, -3, 4, -13, 4, 3], [-3, -3, 2.5, -10, 2.5, 0], -tw * 0.28 - run * 0.14);
  c.fillStyle = O; tri(c, -8, -5, -14.5, -2.5, -8, 1.5); c.fill(); tri(c, -6.5, 0, -11.5, 4.5, -3, 4.5); c.fill();   // cheek fluff
  c.fillStyle = grad(c, 0, -20, 0, 6, [OL, O]); circ(c, 3, -7, 12.5); c.fill();
  c.fillStyle = '#ffc98a'; c.globalAlpha = 0.6; ell(c, 5, -15.5, 4.6, 2.2, 0.15); c.fill(); c.globalAlpha = 1;   // pale brow patch
  c.fillStyle = CR; ell(c, 9.5, -2.5, 7.5, 5.2); c.fill(); tri(c, 0.5, 0.5, -3.5, 5.5, 6, 3.5); c.fill(); tri(c, 4, 2, 2.5, 7, 9, 3); c.fill();   // muzzle and cheek tufts
  c.fillStyle = '#231210'; ell(c, 16.4, -4.6, 2.1, 1.8); c.fill();
  c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, 16, -5.2, 0.55); c.fill();
  c.strokeStyle = '#5a2c1a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(16.2, -2.8); c.quadraticCurveTo(14.8, -0.2, 11.6, -0.9); c.stroke();   // smile
  const blink = !still && (t % 3.7) < 0.13;
  if (blink) { c.strokeStyle = '#231210'; c.lineWidth = 1.3; for (const [x, y, r] of [[2, -9, 2.4], [10.4, -9.6, 2.1]]) { c.beginPath(); c.arc(x, y - 0.6, r, 0.25, Math.PI - 0.25); c.stroke(); } }
  else { eyeDot(c, 2, -9, 2.6); eyeDot(c, 10.4, -9.6, 2.3); }
  c.strokeStyle = '#4b2416'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-0.6, -12.6); c.lineTo(3.6, -12.9); c.moveTo(9, -13); c.lineTo(12.4, -12.4); c.stroke();   // brows
  c.fillStyle = 'rgba(255,110,120,.5)'; ell(c, -1.5, -3, 2.8, 1.6); c.fill();
  c.strokeStyle = 'rgba(255,241,223,.7)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(13, -1.2); c.lineTo(20.5, -1.8); c.moveTo(13, -0.2); c.lineTo(20, 1.4); c.stroke();   // whiskers
  c.restore();
  // ---- scarf band over the neck, knot behind
  c.strokeStyle = SC; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-6.5, 0.5 - bob * 0.5); c.quadraticCurveTo(2, 6.5 - bob * 0.5, 11, 3.6 - bob * 0.5); c.stroke();
  c.strokeStyle = SCD; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, 3 - bob * 0.5); c.quadraticCurveTo(3, 7.4 - bob * 0.5, 10, 5 - bob * 0.5); c.stroke();
  c.fillStyle = SCD; circ(c, -6.5, 1 - bob * 0.5, 2.2); c.fill();
  // ---- lantern on its stick: swings with each step, flame flickers
  c.strokeStyle = '#3b2415'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(9.5, 6.5 - bob * 0.4); c.lineTo(19, 5 - bob * 0.4); c.stroke();
  c.fillStyle = DK; ell(c, 10.5, 6.6 - bob * 0.4, 2.6, 2); c.fill();   // paw on the stick
  const la = still ? 0 : Math.sin(w - 0.7) * 0.42 * run + Math.sin(t * 2.1) * 0.07, fl = still ? 1 : 1 + Math.sin(t * 17) * 0.1 + Math.sin(t * 29) * 0.06;
  c.save(); c.translate(19, 5 - bob * 0.4); c.rotate(la);
  c.strokeStyle = '#3b2415'; c.lineWidth = 0.9; c.beginPath(); c.arc(0, 2, 1.6, Math.PI, 0); c.stroke();
  const g = c.createRadialGradient(0, 9, 0, 0, 9, 15); g.addColorStop(0, `rgba(255,214,110,${0.42 * fl})`); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; circ(c, 0, 9, 15); c.fill();
  c.fillStyle = '#3b2415'; rrect(c, -4.2, 2.6, 8.4, 2.4, 1); c.fill(); tri(c, -2.6, 2.8, 0, 0.4, 2.6, 2.8); c.fill();
  c.fillStyle = grad(c, 0, 4.8, 0, 13.4, ['#ffe08a', '#ffc24e']); rrect(c, -3.5, 4.8, 7, 8.6, 2); c.fill();
  c.fillStyle = '#fff6c7'; ell(c, 0, 9.6 - (fl - 1) * 4, 1.7 * fl, 2.9 * fl); c.fill(); c.fillStyle = '#fffdf0'; ell(c, 0, 10.2, 0.9, 1.5); c.fill();
  c.strokeStyle = 'rgba(59,36,21,.55)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-3.5, 9); c.lineTo(3.5, 9); c.stroke();
  c.fillStyle = '#3b2415'; rrect(c, -4.2, 12.8, 8.4, 2, 1); c.fill();
  c.restore();
}
// the lantern by itself, hanging from (x, y) at angle la; fl is the flame's flicker (1 = steady)
function foxLantern(c, x, y, la, fl) {
  c.save(); c.translate(x, y); c.rotate(la);
  c.strokeStyle = '#3b2415'; c.lineWidth = 0.9; c.beginPath(); c.arc(0, 2, 1.6, Math.PI, 0); c.stroke();
  const g = c.createRadialGradient(0, 9, 0, 0, 9, 15); g.addColorStop(0, `rgba(255,214,110,${0.42 * fl})`); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; circ(c, 0, 9, 15); c.fill();
  c.fillStyle = '#3b2415'; rrect(c, -4.2, 2.6, 8.4, 2.4, 1); c.fill(); tri(c, -2.6, 2.8, 0, 0.4, 2.6, 2.8); c.fill();
  c.fillStyle = grad(c, 0, 4.8, 0, 13.4, ['#ffe08a', '#ffc24e']); rrect(c, -3.5, 4.8, 7, 8.6, 2); c.fill();
  c.fillStyle = '#fff6c7'; ell(c, 0, 9.6 - (fl - 1) * 4, 1.7 * fl, 2.9 * fl); c.fill(); c.fillStyle = '#fffdf0'; ell(c, 0, 10.2, 0.9, 1.5); c.fill();
  c.strokeStyle = 'rgba(59,36,21,.55)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-3.5, 9); c.lineTo(3.5, 9); c.stroke();
  c.fillStyle = '#3b2415'; rrect(c, -4.2, 12.8, 8.4, 2, 1); c.fill();
  c.restore();
}
// Kit seen from the front (walking down the screen, toward you) or from behind (walking up, away from you).
// Same options as drawFoxRig, plus o.back. The tail and lantern sit to one side, so mirroring it flips them.
function drawFoxFB(c, o) {
  const back = !!o.back, t = o.t || 0, run = o.run || 0, w = o.walk || 0, idle = 1 - run;
  const sw = Math.sin(w), bob = run * Math.abs(sw) * 1.3, breathe = Math.sin(t * 2.4) * 0.5 * idle, rock = sw * 0.07 * run;   // the body rocks side to side with each step
  const O = '#ee8436', OD = '#c9601f', OL = '#fbb05a', CR = '#fff1df', DK = '#3d1e12', DK2 = '#2b140b', SC = '#2fa79a', SCD = '#1d7a72';
  const la = Math.sin(w - 0.7) * 0.34 * run + Math.sin(t * 2.1) * 0.07, fl = 1 + Math.sin(t * 17) * 0.1 + Math.sin(t * 29) * 0.06;
  c.lineCap = 'round'; c.lineJoin = 'round';
  shade(c, 0, 22, 14 - bob, 4);
  const sway = Math.sin(t * 1.9) * 0.9 * idle + Math.sin(w) * 0.9 * run;
  const tail = (big) => {   // from behind the tail is the nearest thing to you, so it is drawn bigger and last
    const k = 1, bx = big ? -1 : -5, tx = sway * 3.5, tipx = (big ? -17 : -21) + tx, tipy = (big ? -3 : -11) + run * 3;
    const path = () => { c.beginPath(); c.moveTo(bx + 3, 15); c.bezierCurveTo(bx - 14 * k, 21, tipx - 11 * k, 6, tipx, tipy); c.bezierCurveTo(tipx + 7 * k, tipy + 9, bx + 2, 4, bx + 6, 6); c.closePath(); };
    c.fillStyle = grad(c, tipx, tipy, bx, 16, [OL, O, OD]); path(); c.fill();
    c.save(); path(); c.clip(); c.fillStyle = CR; circ(c, tipx - 1, tipy + 1, 9.5 * k); c.fill();
    c.fillStyle = O; for (const [ax, ay] of [[-6, 9], [0, 10.5], [6, 9.5]]) { tri(c, tipx + ax - 2.4, tipy + ay + 3, tipx + ax + 0.8, tipy + ay - 4, tipx + ax + 2.8, tipy + ay + 3); c.fill(); }
    c.restore();
  };
  const paw = (x, ph, col, r) => { const lift = Math.max(0, Math.sin(w + ph)) * 3.2 * run; c.fillStyle = col; ell(c, x, 20.6 - lift, r, 2.7); c.fill(); };
  if (!back) tail(false);
  if (back) { c.strokeStyle = '#3b2415'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(8, 6 - bob * 0.4); c.lineTo(15.5, 4.5 - bob * 0.4); c.stroke(); foxLantern(c, 15.5, 4.5 - bob * 0.4, la, fl); }
  c.save(); c.rotate(rock);
  paw(-9, Math.PI, DK2, 3.6); paw(9, 0, DK2, 3.6);
  // body
  c.save(); c.translate(0, -bob * 0.4 - breathe * 0.4);
  c.fillStyle = grad(c, 0, -2, 0, 22, ['#f7a24e', '#e57a30']); ell(c, 0, 10, 12, 11 + breathe * 0.3); c.fill();
  if (back) { c.fillStyle = OD; c.globalAlpha = 0.28; ell(c, 0, 6, 7.5, 6); c.fill(); c.globalAlpha = 1; }
  else { c.fillStyle = CR; ell(c, 0, 13.5, 7.2, 7.4); c.fill(); for (const [x, y] of [[-4.5, 5.5], [0, 4.6], [4.5, 5.5]]) { tri(c, x - 2.6, y + 2, x, y - 2.6, x + 2.6, y + 2); c.fill(); } }
  c.restore();
  paw(-4.6, 0, DK, 4.2); paw(4.6, Math.PI, DK, 4.2);
  // scarf: tails flutter down one side at the front, from the knot at the back
  const flut = (x0, y0, len, ph, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0 - bob * 0.5); for (let i = 1; i <= 5; i++) { const u = i / 5; c.lineTo(x0 - u * 3 - u * 5 * run + Math.sin(t * (5 + run * 6) - i * 0.9 + ph) * (0.5 + 1.5 * run) * u, y0 - bob * 0.5 + u * len * (1 - 0.35 * run)); } c.stroke(); };
  const sx = back ? 0 : -7;
  flut(sx, 2.5, 10, 1.3, SCD, 2.6); flut(sx - 1, 2, 12.5, 0, SC, 3);
  // head
  c.save(); c.translate(0, -bob * 0.7 - breathe * 0.7 + run * (back ? -0.6 : 0.8)); c.rotate(Math.sin(t * 1.1) * 0.025 * idle - rock * 0.6);
  const tw = (t + 1.7) % 4.3 < 0.26 ? Math.sin(((t + 1.7) % 4.3) / 0.26 * Math.PI) : 0;
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 7.5, -16); c.rotate(s * (0.02 + run * 0.1) - (s > 0 ? tw * 0.25 : 0)); c.scale(s, 1);
    c.fillStyle = grad(c, 0, -13, 0, 4, [OL, O]); tri(c, -5.5, 4, 3.5, -13, 6.5, 2); c.fill();
    if (back) { c.fillStyle = '#4b2416'; tri(c, 0.2, -7, 3.5, -13, 4.9, -5.8); c.fill(); }   // dark tips on the backs of the ears
    else { c.fillStyle = '#4b2416'; tri(c, -2.8, 2, 3.2, -9.5, 4.8, 1); c.fill(); c.fillStyle = CR; tri(c, -1.2, 2, 1.6, -3.5, 3.4, 1.6); c.fill(); }
    c.restore();
    c.fillStyle = O; tri(c, s * 10.5, -6, s * 17.5, -3, s * 10.5, 0.5); c.fill(); tri(c, s * 9, -1, s * 14.5, 3.5, s * 6, 3.5); c.fill();   // cheek fluff
  }
  c.fillStyle = grad(c, 0, -20, 0, 6, [OL, O]); ell(c, 0, -7, 13.2, 12.5); c.fill();
  if (back) { c.fillStyle = OD; c.globalAlpha = 0.22; ell(c, 0, -3, 8, 6); c.fill(); c.globalAlpha = 1; }
  else {
    c.fillStyle = '#ffc98a'; c.globalAlpha = 0.6; ell(c, 0, -16, 5, 2.2); c.fill(); c.globalAlpha = 1;
    c.fillStyle = CR; ell(c, 0, -1.6, 7.6, 5.4); c.fill();
    for (const s of [-1, 1]) { tri(c, s * 5, -0.5, s * 10.5, 2.4, s * 4, 4); c.fill(); }
    c.fillStyle = '#231210'; ell(c, 0, -3.6, 2.3, 1.8); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, -0.5, -4.2, 0.55); c.fill();
    c.strokeStyle = '#5a2c1a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-3, -0.9); c.quadraticCurveTo(-1.5, 0.6, 0, -1.6); c.quadraticCurveTo(1.5, 0.6, 3, -0.9); c.stroke();
    if ((t % 3.7) < 0.13) { c.strokeStyle = '#231210'; c.lineWidth = 1.3; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 5.6, -9.6, 2.4, 0.25, Math.PI - 0.25); c.stroke(); } }
    else { eyeDot(c, -5.6, -9, 2.7); eyeDot(c, 5.6, -9, 2.7); }
    c.strokeStyle = '#4b2416'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-8, -12.4); c.lineTo(-4, -13); c.moveTo(4, -13); c.lineTo(8, -12.4); c.stroke();
    c.fillStyle = 'rgba(255,110,120,.5)'; for (const s of [-1, 1]) { ell(c, s * 8.6, -4.4, 2.6, 1.5); c.fill(); }
    c.strokeStyle = 'rgba(255,241,223,.7)'; c.lineWidth = 0.6; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 6.5, -1.4); c.lineTo(s * 14, -2.4); c.moveTo(s * 6.5, -0.4); c.lineTo(s * 13.5, 1); } c.stroke();
  }
  c.restore();
  // scarf band
  c.strokeStyle = SC; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-8.5, 2 - bob * 0.5); c.quadraticCurveTo(0, 7 - bob * 0.5, 8.5, 2 - bob * 0.5); c.stroke();
  c.fillStyle = SCD; circ(c, sx, 3.2 - bob * 0.5 + (back ? 1.6 : 0), 2.3); c.fill();
  c.restore();
  if (back) tail(true);
  else { c.strokeStyle = '#3b2415'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(7, 8 - bob * 0.4); c.lineTo(15, 5.5 - bob * 0.4); c.stroke(); c.fillStyle = DK; ell(c, 7.5, 8 - bob * 0.4, 2.6, 2.1); c.fill(); foxLantern(c, 15, 5.5 - bob * 0.4, la, fl); }
}
