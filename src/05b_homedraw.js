// ---------- phase 3 drawing: the land's edge, Sanctuary pieces, friends, bubbles and tending fx ----------
// the night's gloom wall: everything past the ellipse is swallowed by dark, with rolling shapes along the edge
function drawAreaEdge() {
  const A = G.area, x0 = G.cam.x - G.vw / 2 - 30, y0 = G.cam.y - G.vh / 2 - 30, w = G.vw + 60, h = G.vh + 60;
  // skip when the whole view is well inside the land
  const cx = Math.abs(G.cam.x) + G.vw / 2, cy = Math.abs(G.cam.y) + G.vh / 2;
  if ((cx * cx) / ((A.rx - 90) * (A.rx - 90)) + (cy * cy) / ((A.ry - 90) * (A.ry - 90)) < 1) return;
  const ky = A.ry / A.rx;
  ctx.save();
  ctx.transform(1, 0, 0, ky, 0, 0);
  const gr = ctx.createRadialGradient(0, 0, A.rx - 80, 0, 0, A.rx + 150);
  gr.addColorStop(0, 'rgba(6,8,14,0)'); gr.addColorStop(0.38, 'rgba(10,8,20,0.55)'); gr.addColorStop(0.7, 'rgba(6,5,12,0.9)'); gr.addColorStop(1, 'rgba(3,3,8,0.98)');
  ctx.fillStyle = gr; ctx.fillRect(x0, y0 / ky, w, h / ky);
  ctx.restore();
  // billows along the edge, each with a violet rim on the side that faces the land: the same shapes drawn twice,
  // first in violet a few steps nearer the middle, then in dark over them
  const n = 140, LM = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash2(i, 3, 7) * 0.03, d = 1 + (40 + hash2(i, 5, 9) * 110) / A.rx;
    const x = Math.cos(a) * A.rx * d, y = Math.sin(a) * A.ry * d;
    if (!inView(x, y, 90)) continue;
    LM.push(x, y + Math.sin(G.t * 0.7 + i) * 4, 30 + hash2(i, 8, 2) * 34, Math.cos(a), Math.sin(a));
  }
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass ? 'rgba(5,4,12,0.95)' : 'rgba(132,92,200,0.5)';
    for (let i = 0; i < LM.length; i += 5) { const k = pass ? 0 : 3.2, x = LM[i] - LM[i + 3] * k, y = LM[i + 1] - LM[i + 4] * k, r = LM[i + 2]; circ(ctx, x, y - r * 0.6, r); ctx.fill(); circ(ctx, x - r * 0.6, y - r * 0.2, r * 0.7); ctx.fill(); circ(ctx, x + r * 0.6, y - r * 0.25, r * 0.7); ctx.fill(); }
  }
  // a faint violet rim where the wall begins
  ctx.save();
  ctx.transform(1, 0, 0, ky, 0, 0);
  ctx.strokeStyle = `rgba(170,120,230,${(0.14 + 0.06 * Math.sin(G.t * 1.3)).toFixed(3)})`; ctx.lineWidth = 6; ctx.setLineDash([18, 22]); ctx.lineDashOffset = -G.t * 12;
  circ(ctx, 0, 0, A.rx + 6); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
// ---- Sanctuary pieces ----
function pieceSprite(P) { return SPR.piece && SPR.piece[P.k]; }
function pieceScale(P) { return 1 + 0.06 * (P.t - 1); }
function drawPiece(q) {
  const P = q.g.piece, sp = pieceSprite(P);
  if (!sp) return;
  const p = G.player, k = clamp((G.t - (q.g.born || 0)) / 0.6, 0, 1), sc = pieceScale(P) * (k >= 1 ? 1 : Math.max(0.01, easeBack(k)));
  let a = 1;
  if (p && p.y < P.y - 6 && p.y > P.y - sp.h * sc * 0.85 && Math.abs(p.x - P.x) < sp.w * sc * 0.38) a = 0.5;
  const sway = Math.sin(G.t * 0.9 + P.x * 0.01) * 0.008;
  ctx.globalAlpha = a;
  ctx.setTransform(RK * sc, 0, RK * sway * sc, RK * sc, ROX + P.x * RK, ROY + P.y * RK);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  ctx.globalAlpha = 1;
  wt();
}
// flowers from Gardener's Touch, drawn on the ground
function drawHomeGround() {
  const h = G.hub;
  if (!h) return;
  if (h.shapes) drawPathsAndAreas();
  if (!h.flowers || !h.flowers.length) return;
  for (const f of h.flowers) {
    const age = G.t - f.born;
    if (age < 0 || !inView(f.x, f.y, 10)) continue;
    const k = Math.min(1, age / 0.35) * (age > 36 ? Math.max(0, 1 - (age - 36) / 4) : 1);
    ctx.globalAlpha = k;
    ctx.strokeStyle = '#3d8a46'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x, f.y - 4 * k); ctx.stroke();
    flower(ctx, f.x, f.y - 5 * k, f.s * k, f.col, '#ffe28a');
  }
  ctx.globalAlpha = 1;
}
// ---- labels, speech, hearts and notes (drawn on top, crisp in screen space) ----
function bubbleLayout(text, think, hs) {
  const size = Math.round(11.5 * hs), maxW = 190 * hs, lh = size * 1.25;
  ctx.font = `${think ? 'italic 600' : '600'} ${size}px ${FONT}`;
  const lines = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(' ');
    let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
  }
  let bw = 0;
  for (const l of lines) bw = Math.max(bw, ctx.measureText(l).width);
  return { lines, size, lh, pw: bw + 16 * hs, ph: lines.length * lh + 10 * hs };
}
function bubbleBox(x, y, L, think, a, hs, lift) {
  const { lines, size, lh, pw, ph } = L, bx = x - pw / 2, by = y - ph - 10 * hs - (lift || 0);
  ctx.font = `${think ? 'italic 600' : '600'} ${size}px ${FONT}`;
  ctx.globalAlpha = a;
  ctx.fillStyle = think ? 'rgba(236,232,255,0.92)' : 'rgba(255,248,236,0.96)';
  rrect(ctx, bx, by, pw, ph, 9 * hs); ctx.fill();
  if (think) { circ(ctx, x - 4 * hs, by + ph + 4 * hs, 3.4 * hs); ctx.fill(); circ(ctx, x - 8 * hs, by + ph + 10 * hs, 2 * hs); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(x - 6 * hs, by + ph - 1); ctx.lineTo(x + 2 * hs, by + ph - 1); ctx.lineTo(x - 3 * hs, by + ph + 8 * hs + (lift || 0)); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = think ? '#4a4070' : '#3a2a20';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => { const dim = l.startsWith('('); if (dim) ctx.globalAlpha = a * 0.6; ctx.fillText(l, x, by + 5 * hs + lh * (i + 0.5)); ctx.globalAlpha = a; });
  ctx.globalAlpha = 1;
  return { x: bx, y: by, w: pw, h: ph };
}
function tagText(s, x, y, size, col) {
  ctx.font = `700 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, size * 0.24); ctx.strokeStyle = 'rgba(8,10,20,0.85)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function drawHomeOver() {
  const h = G.hub, hs = View.hs * View.dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const SX = (x) => ROX + x * RK, SY = (y) => ROY + y * RK;
  if (G.state === 'play' || G.state === 'pause') {
    if (G.totems.length) drawTotemBars();
    drawHuntMarks(hs);
    // a lost rare friend wears its name, so you can find it in the crowd
    for (const a of G.wild) if (a.fr && a.state !== 'carried' && inView(a.x, a.y, 40)) {
      const F = FRIENDS[a.fr], sp = SPR.wild['u_' + a.fr] || SPR.wild[a.sp];
      tagText(`✦ ${F.name}`, SX(a.x), SY(a.y - sp.h - 8), Math.round(12 * hs), a.lost ? '#ffe28a' : '#b8f5a0');
      if (a.lost) tagText(a.fear > 0 ? 'help!' : 'lost', SX(a.x), SY(a.y - sp.h - 20), Math.round(10 * hs), '#ffd0e6');
    }
    return;
  }
  if (!h) return;
  if (G.msgs.length) drawMsgs(cv.width, (View.sat + 12) * View.dpr, hs, (View.sal + 12) * View.dpr);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const p = G.player;
  // piece names and homes when you are close
  for (const g of h.visit ? [] : G.groves) {
    const P = g.piece;
    if (!P || !inView(P.x, P.y, 120)) continue;
    const d = Math.hypot(p.x - P.x, p.y - P.y);
    if (d > 150) continue;
    const sp = pieceSprite(P), top = P.y - (sp ? sp.h * pieceScale(P) * 0.92 : 80), al = clamp((150 - d) / 40, 0, 1);
    ctx.globalAlpha = al;
    tagText(`${KEEPSAKES[P.k].name} ${starStr(P.t)}${P.t < 5 ? `  ${P.p || STAR_PTS[P.t]}/${STAR_PTS[P.t + 1]}` : ''}`, SX(P.x), SY(top) - 14 * hs, Math.round(12.5 * hs), '#ffe9b8');
    const H = homesOf(g), parts = [];
    for (const s of Object.keys(H)) parts.push(`${occupants(g.id, s)}/${H[s]} ${PLURAL[s][1]}`);
    tagText(parts.join(' · '), SX(P.x), SY(top) + 1 * hs, Math.round(10.5 * hs), '#ffd0e6');
    ctx.globalAlpha = 1;
  }
  // a "!" over animals who want something; a heart when you have it for them
  for (const a of G.wild) {
    if (!a.res || a.state === 'carried' || !shown(a) || !inView(a.x, a.y, 40)) continue;
    const q = reqFor(a);
    if (!q || (h.bubbles || []).some((b) => b.ent === a)) continue;
    const sp = SPR.wild[a.fr ? 'u_' + a.fr : a.sp] || SPR.wild[a.sp], ready = reqReady(q), y = SY(a.y - (sp ? sp.h : 20) - 14 + Math.sin(G.t * 3 + a.ph) * 2), x = SX(a.x), r = 8 * hs;
    ctx.fillStyle = ready ? '#9ff0a8' : '#ffe28a'; circ(ctx, x, y, r); ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,20,.6)'; ctx.lineWidth = 1.2 * hs; circ(ctx, x, y, r); ctx.stroke();
    tagText(ready ? '♥' : '!', x, y + 0.5 * hs, Math.round(11 * hs), '#5a3a20');
  }
  // names and hearts over the animal or elf you are next to
  const n = h.near;
  if (n && (n.id === 'pet' || n.id === 'elf')) {
    const e = n.ref, sp = n.id === 'pet' ? SPR.wild[e.fr ? 'u_' + e.fr : e.sp] || SPR.wild[e.sp] : elfSpr(e), hgt = sp ? sp.h * (n.id === 'elf' ? 1.3 : 1) : 20;
    if (!(h.bubbles || []).some((b) => b.ent === e)) {
      if (n.id === 'pet' && e.res) { tagText(`${e.res.nm}${e.fr ? ' ✦' : ''}`, SX(e.x), SY(e.y - hgt - 10), Math.round(12 * hs), e.fr ? '#ffe28a' : '#fff3dc'); }
      else if (n.id === 'elf') tagText(`${e.ref.nm} · ${ELF_KINDS[e.k].name}`, SX(e.x), SY(e.y - hgt - 6), Math.round(11.5 * hs), '#ffe9b8');
    }
  }
  // hearts from petting
  if (h.hearts) for (const q of h.hearts) {
    const age = G.t - q.t;
    for (let i = 0; i < q.n; i++) {
      const k = age - i * 0.09;
      if (k < 0) continue;
      const x = q.x + Math.sin(i * 2.1 + k * 4) * 9 + (i - q.n / 2) * 4, y = q.y - k * 46;
      ctx.globalAlpha = clamp(1 - k / 1, 0, 1);
      const s = (11 + i * 1.5) * hs;
      ctx.drawImage(SPR.icons.love, SX(x) - s / 2, SY(y) - s / 2, s, s);
    }
  }
  ctx.globalAlpha = 1;
  // music notes
  if (h.notes) for (const q of h.notes) {
    const age = G.t - q.t;
    ctx.globalAlpha = clamp(1 - age / 1.6, 0, 1);
    tagText(Math.floor(q.x + q.y) % 2 ? '♪' : '♫', SX(q.x + Math.sin(age * 5 + q.x) * 6), SY(q.y - age * 28), Math.round(14 * hs), q.col);
  }
  ctx.globalAlpha = 1;
  // speech and thought bubbles: newer ones stack above older ones instead of covering them
  if (h.bubbles) {
    const placed = [];
    for (const b of h.visit ? [] : h.bubbles) {
      const e = b.ent, age = G.t - b.t, a = clamp(Math.min(age / 0.15, (b.life - age) / 0.4), 0, 1);
      const sp = e.el ? elfSpr(e) : SPR.wild[e.fr ? 'u_' + e.fr : e.sp] || SPR.wild[e.sp], hgt = sp ? sp.h * (e.el ? 1.3 : 1) : 20;
      const x = SX(e.x), y = SY(e.y - hgt - 4), L = bubbleLayout(b.text, b.think, hs);
      let lift = 0;
      for (let k = 0; k < 4; k++) {
        const by = y - L.ph - 10 * hs - lift, bx = x - L.pw / 2;
        const hit = placed.find((q) => bx < q.x + q.w + 4 && bx + L.pw + 4 > q.x && by < q.y + q.h + 4 && by + L.ph + 4 > q.y);
        if (!hit) break;
        lift += by + L.ph + 6 * hs - hit.y;
      }
      placed.push(bubbleBox(x, y, L, b.think, a, hs, lift));
    }
  }
}
// at home a piece is the star: only a few trees stand behind it, so the Sanctuary stays tidy
function homeTrees(g) {
  if (g.wg) return null;   // Moonwell groves keep every tree
  const key = g.slots.length + ':' + g.stage + ':' + (g.piece ? g.piece.t : 0);
  if (g.hk && g.hk.key === key) return g.hk.set;
  const P = g.piece, L = g.slots.filter((s) => s.tier >= 2 && (!P || s.y < P.y - 34)).sort((a, b) => a.rank - b.rank);
  const set = new Set(L.slice(0, P ? 2 + Math.min(3, P.t) : 3));
  g.hk = { key, set };
  return set;
}
function drawBugs() {
  const h = G.hub;
  if (!h.bugs) return;
  for (const b of h.bugs) {
    if (!inView(b.x, b.y, 20)) continue;
    const age = G.t - b.born, a = clamp(Math.min(age / 0.6, (b.life - age) / 1.5), 0, 1);
    ctx.globalAlpha = a;
    ctx.save(); ctx.translate(b.x, b.y); drawBug(ctx, GLOWBUGS[b.k].col, G.t, b.ph, GLOWBUGS[b.k].rare >= 3 ? 2.1 : 1.7); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
// ---- lantern paths, areas and the garden ----
// posts along each open path, alternating sides; while a path is opening they pop up behind its light
function pathPosts(s) {
  const h = G.hub, A = AREAS[s.k], d = Math.hypot(A.x, A.y), ux = A.x / d, uy = A.y / d, out = [];
  const t0 = h.R - 6, t1 = d - (h.ar[s.k] || AREA_R[1]) + 10, e = Math.hypot(s.bx, s.by);
  for (let t = t0 + 40, i = 0; t < t1; t += 112, i++) {
    if (t > e - 8) break;
    const side = i % 2 ? 1 : -1, o = PATH_W / 2 + 2;
    out.push({ x: ux * t - uy * o * side, y: uy * t + ux * o * side, k: clamp((e - t) / 50, 0, 1) });
  }
  return out;
}
function drawPathsAndAreas() {
  const h = G.hub;
  // stepping stones down the middle of each path
  for (const s of h.shapes) {
    if (s.c) continue;
    const L0 = Math.hypot(s.bx - s.ax, s.by - s.ay), ux = (s.bx - s.ax) / (L0 || 1), uy = (s.by - s.ay) / (L0 || 1), A = AREAS[s.k], L = Math.min(L0, Math.hypot(A.x, A.y) - Math.hypot(s.ax, s.ay) - (h.ar[s.k] || AREA_R[1]) * 0.5);
    for (let t = h.R - s.r * 0.2 - Math.hypot(s.ax, s.ay); t < L; t += 34) {
      if (t < 0) continue;
      const j = Math.floor(t / 34), x = s.ax + ux * t + (hash2(j, 2, 3) - 0.5) * 14, y = s.ay + uy * t + (hash2(j, 5, 1) - 0.5) * 10;
      if (!inView(x, y, 20)) continue;
      ctx.fillStyle = 'rgba(40,34,28,.35)'; ell(ctx, x + 1, y + 2, 11, 5); ctx.fill();
      ctx.fillStyle = '#8a8a7a'; ell(ctx, x, y, 10, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ell(ctx, x - 2, y - 1.5, 5, 2); ctx.fill();
    }
  }
  const lp = SPR.bld && SPR.bld.lantern;
  if (lp) for (const s of h.shapes) {
    if (s.c) continue;
    for (const q of pathPosts(s)) { if (q.k <= 0 || !inView(q.x, q.y, 50)) continue; ctx.setTransform(RK * q.k, 0, 0, RK * q.k, ROX + q.x * RK, ROY + q.y * RK); ctx.drawImage(lp.cv, -lp.ax, -lp.ay, lp.w, lp.h); }
    wt();
  }
  // a sealed path: two dark lanterns at the edge, waiting for a Heartseed
  for (const k of PATH_KEYS) {
    if (areaOpen(k) || !lp) continue;
    const q = sealedSpot(k), A = AREAS[k], d = Math.hypot(A.x, A.y), ux = A.x / d, uy = A.y / d;
    if (!inView(q.x, q.y, 80)) continue;
    ctx.globalAlpha = 0.75;
    for (const sd of [-1, 1]) { const x = q.x + ux * 14 - uy * 38 * sd, y = q.y + uy * 14 + ux * 38 * sd; ctx.drawImage(lp.cv, x - lp.ax, y - lp.ay, lp.w, lp.h); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const t = 30 + i * 26, x = q.x + ux * t, y = q.y + uy * t; ctx.fillStyle = `rgba(120,120,110,${0.32 - i * 0.07})`; ell(ctx, x, y, 9, 4.5); ctx.fill(); }
  }
  // each area's own flowers, reeds and mushrooms
  for (const D of h.decor || []) {
    if (!inView(D.x, D.y, 20)) continue;
    if (D.k === 'well') { if (D.v < 0.6) { ctx.strokeStyle = '#4a8a4a'; ctx.lineWidth = 1.6; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(D.x + i * 3, D.y); ctx.quadraticCurveTo(D.x + i * 5, D.y - 9, D.x + i * 4 + 2, D.y - 16 - D.v * 6); ctx.stroke(); } ctx.fillStyle = '#7a5a3a'; ell(ctx, D.x + 3, D.y - 15, 1.6, 3.6); ctx.fill(); } else { ctx.fillStyle = '#7f8a8c'; ell(ctx, D.x, D.y, 6, 3.5); ctx.fill(); ctx.fillStyle = '#a4b0b0'; ell(ctx, D.x - 1, D.y - 1, 3, 1.6); ctx.fill(); } }
    else if (D.k === 'picnic') { const cols = ['#ff9cc8', '#fff', '#ffe28a', '#c8a8ff']; ctx.strokeStyle = '#3d8a46'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { const x = D.x + (i - 1) * 6, y = D.y + (i % 2) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 5); ctx.stroke(); flower(ctx, x, y - 6, 2.6, cols[(Math.floor(D.v * 8) + i) % 4], '#ffe28a'); } }
    else if (D.k === 'glade') { if (D.v < 0.55) mushroom(ctx, D.x, D.y, 10 + D.v * 10, 9 + D.v * 6, D.v < 0.25 ? '#7fe8ff' : '#ffd66b', 'rgba(255,255,255,.7)'); else { ctx.strokeStyle = '#3d8a46'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(D.x, D.y); ctx.lineTo(D.x, D.y - 7); ctx.stroke(); flower(ctx, D.x, D.y - 8, 2.8, '#fff6c0', '#ffd66b'); } }
    else if (D.k === 'garden') { if (D.v < 0.5) { ctx.strokeStyle = '#5a9a3a'; ctx.lineWidth = 1.4; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(D.x + i * 2, D.y); ctx.lineTo(D.x + i * 3.4, D.y - 7 - Math.abs(i)); ctx.stroke(); } } else { ctx.strokeStyle = '#3d7a36'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(D.x, D.y); ctx.lineTo(D.x, D.y - 16); ctx.stroke(); flower(ctx, D.x, D.y - 17, 4, '#ffd84a', '#8a5a2a'); } }
  }
  // the farm: a low fence, long tilled rows, and crops that grow in stages
  // the farm is painted with its area now (05e_inkareas.js)
  drawSceneGround();
  drawFieldGround();
  drawWGGround();
}
function drawFarm() {
  const A = AREAS.garden, P = sanct().plots || [], n = plotCount(), rows = plotRows();
  if (!inView(A.x, A.y + 40, 320)) return;
  // a rustic fence round the field, with a gate at the front
  const fx0 = A.x - 178, fx1 = A.x + 178, fy0 = A.y - 70, fy1 = A.y - 36 + (rows - 1) * PLOT_DY + 40;
  ctx.fillStyle = 'rgba(70,50,30,.16)'; rrect(ctx, fx0 + 4, fy0 + 2, fx1 - fx0 - 8, fy1 - fy0 - 4, 14); ctx.fill();   // trodden earth between the tiles
  ctx.strokeStyle = '#7a5434'; ctx.lineWidth = 2.4;
  for (const off of [-9, -3]) { ctx.beginPath(); ctx.moveTo(fx0, fy0 + off); ctx.lineTo(fx1, fy0 + off); ctx.moveTo(fx0, fy1 + off); ctx.lineTo(A.x - 30, fy1 + off); ctx.moveTo(A.x + 30, fy1 + off); ctx.lineTo(fx1, fy1 + off); ctx.stroke(); }
  for (const x of [fx0, fx1]) for (const off of [-9, -3]) { ctx.beginPath(); ctx.moveTo(x, fy0 + off); ctx.lineTo(x, fy1 + off); ctx.stroke(); }
  ctx.fillStyle = '#5a3a22';
  for (let x = fx0; x <= fx1 + 1; x += 44.5) { ctx.fillRect(x - 2, fy0 - 14, 4, 15); if (Math.abs(x - A.x) >= 30) ctx.fillRect(x - 2, fy1 - 14, 4, 15); }
  for (let y = fy0; y <= fy1 + 1; y += (fy1 - fy0) / Math.max(2, Math.round((fy1 - fy0) / 46))) for (const x of [fx0, fx1]) ctx.fillRect(x - 2, y - 14, 4, 15);
  // the tiles: a wooden planter box each, with tilled soil
  for (let i = 0; i < n; i++) {
    const q = plotPos(i), p = P[i], wet = p && p.w && !plotRipe(p);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; rrect(ctx, q.x - 23, q.y - 13, 46, 30, 6); ctx.fill();
    ctx.fillStyle = '#6e4a2c'; rrect(ctx, q.x - 23, q.y - 16, 46, 30, 6); ctx.fill();
    ctx.fillStyle = '#8a623c'; rrect(ctx, q.x - 23, q.y - 16, 46, 6, 4); ctx.fill();
    ctx.fillStyle = wet ? '#33241a' : '#4a3020'; rrect(ctx, q.x - 19, q.y - 12, 38, 21, 4); ctx.fill();
    ctx.strokeStyle = wet ? 'rgba(120,170,220,.3)' : 'rgba(30,18,10,.5)'; ctx.lineWidth = 1.3;
    for (const o of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(q.x - 15, q.y + o - 2); ctx.lineTo(q.x + 15, q.y + o - 2); ctx.stroke(); }
    ctx.fillStyle = '#5a3a22'; for (const dx of [-21, 19]) ctx.fillRect(q.x + dx, q.y - 16, 2, 30);
  }
  for (let i = 0; i < n; i++) {
    const q = plotPos(i), p = P[i];
    if (!p || !p.k) continue;
    const g = plotGrowth(p), ripe = plotRipe(p), col = INGR[p.k].col, sw = Math.sin(G.t * 2 + i) * 1.2;
    if (p.w && !ripe) { ctx.fillStyle = 'rgba(30,50,80,.38)'; ell(ctx, q.x, q.y - 2, 17, 7); ctx.fill(); if (Math.random() < 0.05 && !G.testMode && G.parts.length < 400) G.parts.push({ x: q.x + rr(-16, 16), y: q.y - 4, vx: 0, vy: -12, life: 0.6, max: 0.6, sz: 1.5, col: '#9fe0ff', glow: true, drag: 0 }); }
    // stems and leaves grow with the crop
    const stems = ripe ? [-10, 0, 10] : g > 0.5 ? [-7, 0, 7] : [-4, 4], hgt = 4 + g * 16;
    ctx.strokeStyle = '#3d8a46'; ctx.lineWidth = 2;
    for (const o of stems) {
      ctx.beginPath(); ctx.moveTo(q.x + o, q.y - 2); ctx.quadraticCurveTo(q.x + o + sw, q.y - 2 - hgt * 0.6, q.x + o + sw * 1.5, q.y - 2 - hgt); ctx.stroke();
      ctx.fillStyle = '#5aae4a'; ell(ctx, q.x + o + sw * 1.5 - 3, q.y - 2 - hgt * 0.7, 3.4, 1.6, -0.6); ctx.fill(); ell(ctx, q.x + o + sw * 1.5 + 3, q.y - 2 - hgt * 0.85, 3.4, 1.6, 0.6); ctx.fill();
    }
    if (ripe) { for (const o of stems) { ctx.fillStyle = col; circ(ctx, q.x + o + sw * 1.5, q.y - 2 - hgt, 3.2); ctx.fill(); } const ic = SPR.icons['ing_' + p.k]; if (ic) { const b = Math.sin(G.t * 3 + i) * 2; ctx.drawImage(ic, q.x - 11, q.y - 50 + b, 22, 22); } }
    else if (g > 0.5) { ctx.fillStyle = col; circ(ctx, q.x, q.y - 2 - hgt, 2.2); ctx.fill(); }
    if (p.w && !ripe) { ctx.strokeStyle = 'rgba(160,220,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y - 34, 6, -Math.PI / 2, -Math.PI / 2 + TAU * g); ctx.stroke(); }
  }
}
// the gloom: a dark veil over everything, with the clearing, open areas and lantern paths cut out of it
function drawGloomMask() {
  const h = G.hub;
  if (!h || !h.shapes || (G.dbg && G.dbg.veil)) return;
  if (h.inWG) { drawWGVeil(); return; }   // the Moonwell grove wears the night's violet gloom
  const W = cv.width, H = cv.height, S = 6, mw = Math.ceil(W / S), mh = Math.ceil(H / S);
  let m = h.mask;
  if (!m || m.width !== mw || m.height !== mh) m = h.mask = mkCanvas(mw, mh);
  const c = m.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.clearRect(0, 0, mw, mh);
  c.fillStyle = 'rgba(4,5,10,0.97)'; c.fillRect(0, 0, mw, mh);
  c.globalCompositeOperation = 'destination-out';
  c.setTransform(RK / S, 0, 0, RK / S, ROX / S, ROY / S);
  c.strokeStyle = '#000'; c.lineCap = 'round';
  for (const s of h.shapes) {
    if (s.c) {
      if (s.r <= 1) continue;
      const g = c.createRadialGradient(s.x, s.y, Math.max(0, s.r - 80), s.x, s.y, s.r + 150);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.36, 'rgba(0,0,0,0.78)'); g.addColorStop(0.7, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r + 150, 0, TAU); c.fill();
    } else {
      for (const [w, a] of [[s.r * 2 + 200, 0.16], [s.r * 2 + 120, 0.26], [s.r * 2 + 50, 0.42], [s.r * 2 - 10, 1]]) { c.globalAlpha = a; c.lineWidth = w; c.beginPath(); c.moveTo(s.ax, s.ay); c.lineTo(s.bx, s.by); c.stroke(); }
      c.globalAlpha = 1;
    }
  }
  c.globalCompositeOperation = 'source-over';
  // dark puffs where the gloom meets the light, drawn into the low-resolution veil so they come out soft
  c.fillStyle = 'rgba(4,5,10,0.8)';
  for (const s of h.shapes) {
    if (s.c) {
      const n = Math.max(16, Math.round(s.r * TAU / 42)), sd = s.k === 'hub' ? 3 : s.k.length * 7;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + hash2(i, sd, 7) * 0.08, d = s.r + 34 + hash2(i, 5, sd) * 90, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d;
        if (!inView(x, y, 80) || homeD(x, y) < 26) continue;
        const r = 26 + hash2(i, 8, sd) * 30;
        circ(c, x, y - r * 0.6, r); c.fill(); circ(c, x - r * 0.6, y - r * 0.2, r * 0.7); c.fill(); circ(c, x + r * 0.6, y - r * 0.25, r * 0.7); c.fill();
      }
    } else {
      const L = Math.hypot(s.bx - s.ax, s.by - s.ay), ux = (s.bx - s.ax) / (L || 1), uy = (s.by - s.ay) / (L || 1);
      for (let t = 0, i = 0; t < L; t += 44, i++) for (const sd of [-1, 1]) {
        const o = s.r + 34 + hash2(i, sd + 4, 3) * 60, x = s.ax + ux * t - uy * o * sd, y = s.ay + uy * t + ux * o * sd;
        if (!inView(x, y, 80) || homeD(x, y) < 26) continue;
        const r = 22 + hash2(i, sd + 9, 5) * 24;
        circ(c, x, y - r * 0.5, r); c.fill(); circ(c, x - r * 0.6, y - r * 0.15, r * 0.7); c.fill();
      }
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(m, 0, 0, W, H);
  wt();
}
// ---- glows for the new things ----
const PIECE_GLOW = { lantern: [['#9ff4ff', 0, -30, 50, 0.55], ['#ffe28a', 34, -40, 26, 0.6]], ring: [['#ffe28a', 0, -16, 70, 0.4]], hearth: [['#ff9a3a', 0, -14, 70, 0.6]], pine: [['#bfe4ff', 0, -70, 60, 0.35], ['#fff6c0', 0, -146, 30, 0.6]], treehouse: [['#ffd27a', -16, -104, 30, 0.6], ['#ffd66b', -42, -96, 26, 0.65]], stagstone: [['#ffe28a', 0, -48, 46, 0.45]], oasis: [['#9ff0f8', 0, -8, 50, 0.3]], tidepool: [['#9ff4e4', 0, -10, 46, 0.3]], bower: [['#ffb8d8', 0, -80, 50, 0.25]], oak: [['#ffe9a8', -6, -46, 26, 0.55]], burrow: [['#ffd66b', 6, -6, 18, 0.5]] };
function drawHomeGlows() {
  const h = G.hub;
  drawRareSeedGlow();
  if (G.state === 'play' || G.state === 'pause') drawNightBugGlows();
  if (h && h.visit) { const e = h.visit.ent; glowAt('#ffe9b8', e.x, e.y - 6, 34, 0.45); }
  if (h && areaOpen('picnic')) { const A = AREAS.picnic; if (inView(A.x, A.y, 200)) { const fl = 0.7 + 0.12 * Math.sin(G.t * 9) + 0.08 * Math.sin(G.t * 23); glowAt('#ff9a40', A.x, A.y - 20, 190, 0.55 * fl); glowAt('#ffe0a0', A.x, A.y - 18, 60, 0.7 * fl); } }
  for (const g of G.groves) {
    const P = g.piece;
    if (!P || !inView(P.x, P.y, 150)) continue;
    const sc = pieceScale(P), L = PIECE_GLOW[P.k] || [];
    for (const [col, x, y, r, a] of L) glowAt(col, P.x + x * sc, P.y + y * sc, r * sc, a * (0.85 + 0.15 * Math.sin(G.t * 2 + P.x)));
    if (P.t >= 4) glowAt('#fff6c0', P.x, P.y - 40, 90 + 20 * (P.t - 4), 0.22 + 0.06 * Math.sin(G.t * 1.6));
  }
  for (const a of G.wild) if (a.fr && a.state !== 'carried' && inView(a.x, a.y, 30)) glowAt(FRIENDS[a.fr].col, a.x, a.y - 8, a.lost ? 60 : 40, a.lost ? 0.55 + 0.25 * Math.sin(G.t * 5) : 0.4);
  const P = G.player, ev = P && EVOS[G.char] ? evoStage(G.char) : 0;
  if (ev && G.state !== 'over' && G.state !== 'dying') glowAt(EVOS[G.char].col, P.x, P.y - 12, 26 + ev * 7, 0.06 + ev * 0.025 + 0.02 * Math.sin(G.t * 2.4));
  if (h && h.evoFx && h.evoFx.done && G.t - h.evoFx.t < 2.6) { const k = G.t - h.evoFx.t, a = Math.min(1, k / 0.2) * Math.max(0, 1 - k / 2.6); for (let i = 0; i < 7; i++) glowAt(i % 2 ? '#fffbe8' : EVOS[h.evoFx.id].col, P.x, P.y - 10 - i * 46, 90 - i * 6, a * 0.8); }
  if (!h) return;
  if (h.shapes) for (const s of h.shapes) {
    if (s.c) continue;
    for (const q of pathPosts(s)) if (q.k > 0 && inView(q.x, q.y, 60)) glowAt('#ffd36b', q.x + 7 * q.k, q.y - 30 * q.k, 30 * q.k, 0.75 + 0.1 * Math.sin(G.t * 3 + q.x));
    if (s.kp !== undefined && s.kp < 1) { glowAt(AREAS[s.k].col, s.bx, s.by, 90, 0.9); glowAt('#ffffff', s.bx, s.by, 30, 0.9); }
  }
  for (const k of PATH_KEYS) { if (areaOpen(k)) continue; const q = sealedSpot(k), A = AREAS[k], d = Math.hypot(A.x, A.y); if (inView(q.x, q.y, 120)) glowAt(A.col, q.x + (A.x / d) * 60, q.y + (A.y / d) * 60, 60, 0.12 + 0.06 * Math.sin(G.t * 1.6 + d)); }
  for (const D of h.decor || []) if (D.k === 'glade' && D.v < 0.55 && inView(D.x, D.y, 30)) glowAt(D.v < 0.25 ? '#7fe8ff' : '#ffd66b', D.x, D.y - 10, 22, 0.5 + 0.2 * Math.sin(G.t * 2 + D.x));
  if (areaOpen('garden')) { const P = sanct().plots || []; for (let i = 0; i < plotCount(); i++) if (plotRipe(P[i])) { const q = plotPos(i); if (inView(q.x, q.y, 40)) glowAt(INGR[P[i].k].col, q.x, q.y - 34, 26, 0.5 + 0.2 * Math.sin(G.t * 3 + i)); } }
  if (h.bugs) for (const b of h.bugs) { if (!inView(b.x, b.y, 30)) continue; const age = G.t - b.born, a = clamp(Math.min(age / 0.6, (b.life - age) / 1.5), 0, 1) * (0.6 + 0.4 * Math.sin(G.t * 5 + b.ph)); const R = GLOWBUGS[b.k].rare; glowAt(GLOWBUGS[b.k].col, b.x, b.y + 3, R >= 3 ? 46 : 34, a * 0.9); glowAt('#ffffff', b.x, b.y + 3, R >= 3 ? 14 : 10, a * 0.7); }
  if (h.flies) for (const f of h.flies) { const age = G.t - f.t, a = clamp(Math.min(age / 0.3, (f.life - age) / 1.2), 0, 1) * (0.55 + 0.45 * Math.sin(G.t * 7 + f.ph)); glowAt('#e8ffa0', f.x, f.y, 14, a); }
  for (const q of h.gifts) if (q.cache && inView(q.x, q.y, 30)) { glowAt('#e8ffa0', q.x, q.y - 10, 60, 0.45 + 0.2 * Math.sin(G.t * 3 + q.ph)); for (let i = 0; i < 3; i++) { const a = G.t * 1.8 + i * 2.1 + q.ph; glowAt('#f4ffb0', q.x + Math.cos(a) * 16, q.y - 14 + Math.sin(a * 1.3) * 8, 10, 0.8); } }
}
// ---- night HUD: how much is green, and where a lost friend is ----
function drawAreaHud(W, H, hs, y) {
  if (!G.area) return;
  const m2 = G.m2 || 0, txt = `${G.scale ? scaleName() + ' · ' : ''}${fmtArea(totalM2())} forest`;
  const w = 78 * hs, x = W / 2 - w / 2, bh = 5 * hs;
  ctx.font = `600 ${12.5 * hs}px ${FONT}`;
  const tw = ctx.measureText(txt).width;
  ctx.drawImage(SPR.icons.area, W / 2 - tw / 2 - 20 * hs, y - 8 * hs, 16 * hs, 16 * hs);
  hudText(txt, W / 2, y - 1 * hs, 12.5 * hs, '#b8f5a0', 'center', 600);
  if (G.deep && totemsOn()) hudText('deep gloom', W / 2 + tw / 2 + 8 * hs, y - 1 * hs, 11 * hs, '#c9a8ff', 'left', 600);
  // what the forest gives your weapons, brighter while you stand in a grove
  const pw = Math.round(((G.forestPow || 1) * (G.homeDmg || 1) - 1) * 100);
  if (pw > 0 && !(G.deep && totemsOn())) hudText(`power +${pw}%${G.homeDmg > 1 ? ' in grove' : ''}`, W / 2 + tw / 2 + 8 * hs, y - 1 * hs, 11 * hs, G.homeDmg > 1 ? '#ffe9a0' : '#9fd6a0', 'left', 600);
  ctx.fillStyle = 'rgba(5,14,13,0.8)'; rrect(ctx, x, y + 8 * hs, w, bh, 2 * hs); ctx.fill();
  const next = AREA_MARKS_M2.find((m) => m > m2) || AREA_MARKS_M2[AREA_MARKS_M2.length - 1] * 1.5, prev = [0, ...AREA_MARKS_M2].filter((m) => m <= m2).pop() || 0;
  ctx.fillStyle = '#6cc35e'; rrect(ctx, x, y + 8 * hs, Math.max(2, w * clamp((m2 - prev) / (next - prev), 0, 1)), bh, 2 * hs); ctx.fill();
}
function drawFriendArrow(W, H, hs) {
  const P = G.run && G.run.fr, a = P && P.ref;
  if (!a || !a.lost || a.state === 'carried' || !G.wild.includes(a)) return;
  const sx = (a.x - G.cam.x) * View.scale + W / 2, sy = (a.y - G.cam.y) * View.scale + H / 2;
  if (sx > 30 && sx < W - 30 && sy > 60 && sy < H - 40) return;
  const ang = Math.atan2(sy - H / 2, sx - W / 2), r = Math.min(W, H) / 2 - 46 * hs;
  const x = W / 2 + Math.cos(ang) * Math.min(r * 1.5, W / 2 - 40 * hs), y = H / 2 + Math.sin(ang) * r;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.globalAlpha = 0.75 + 0.25 * Math.sin(G.t * 6);
  ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.moveTo(14 * hs, 0); ctx.lineTo(-6 * hs, -9 * hs); ctx.lineTo(-2 * hs, 0); ctx.lineTo(-6 * hs, 9 * hs); ctx.closePath(); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
  hudText('✦ ' + FRIENDS[a.fr].name, x - Math.cos(ang) * 30 * hs, y - Math.sin(ang) * 22 * hs, 11 * hs, '#ffe28a', 'center', 600);
}

// ---------- the night's pockets of light, the deep gloom around them, and totems ----------
function drawTotem(t) {
  const sp = SPR.hub.totem;
  if (!sp) return;
  const k = clamp((G.t - t.born) / 0.5, 0, 1), sc = t.dead ? 1 : Math.max(0.01, easeBack(k));
  const jig = G.t - t.hurtT < 0.2 && !t.dead ? (Math.random() - 0.5) * 2.4 : 0;
  ctx.globalAlpha = t.dead ? clamp(t.r / t.rMax, 0.2, 0.7) : 1;
  ctx.setTransform(RK * sc, 0, 0, RK * sc, ROX + (t.x + jig) * RK, ROY + t.y * RK);
  if (t.dead) ctx.rotate(0.5);
  ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
  if (!t.dead && typeof nkFlame === 'function') { const fl = Math.sin(G.t * 9 + t.ph); nkFlame(ctx, fl * 0.7, -91, 1 + 0.1 * Math.sin(G.t * 13 + t.ph * 2), 1.3); }   // a live flame in the bowl
  ctx.globalAlpha = 1;
  wt();
}
// the deep gloom: a violet veil over everything outside the pockets, soft at the edges, with a little
// lantern light around you. It is drawn at low resolution so it comes out soft and costs little.
function drawDeepGloom() {
  if (!totemsOn() || (G.dbg && G.dbg.veil)) return;
  const W = cv.width, H = cv.height, S = 6, mw = Math.ceil(W / S), mh = Math.ceil(H / S);
  let m = G.veilCv;
  if (!m || m.width !== mw || m.height !== mh) m = G.veilCv = mkCanvas(mw, mh);
  const c = m.getContext('2d'), P = pockets(), p = G.player;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.clearRect(0, 0, mw, mh);
  c.fillStyle = 'rgba(20,6,40,0.76)'; c.fillRect(0, 0, mw, mh);
  c.globalCompositeOperation = 'destination-out';
  c.setTransform(RK / S, 0, 0, RK / S, ROX / S, ROY / S);
  for (const q of P) {
    if (q.r < 4 || !inView(q.x, q.y, q.r + 60)) continue;
    const g = c.createRadialGradient(q.x, q.y, Math.max(0, q.r - 34), q.x, q.y, q.r + 16);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, q.r + 16, 0, TAU); c.fill();
  }
  if (p) { const lg = c.createRadialGradient(p.x, p.y, 16, p.x, p.y, 150); lg.addColorStop(0, 'rgba(0,0,0,0.85)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = lg; c.beginPath(); c.arc(p.x, p.y, 150, 0, TAU); c.fill(); }
  // billows of gloom crowd the edge of the light, just outside it
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(20,6,40,0.5)';
  for (const q of P) {
    if (q.r < 30) continue;
    const n = Math.max(12, Math.round(q.r * TAU / 52)), sd = q.start ? 1 : q.id + 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.sin(G.t * 0.15 + i) * 0.04 + sd, rr0 = 20 + hash2(i, 3, sd) * 18, d = q.r + rr0 + 10 + Math.sin(G.t * 0.6 + i * 1.7) * 5, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d;
      if (!inView(x, y, 60) || pocketAt(x, y, -rr0 + 4)) continue;
      circ(c, x, y, rr0); c.fill();
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(m, 0, 0, mw * S, mh * S);
  wt();
}
// added light: totem flames, and a faint gold line where each pocket ends
function drawTotemGlows() {
  if (!totemsOn()) return;
  for (const t of G.totems) {
    if (t.dead || !inView(t.x, t.y, 160)) continue;
    const f = 0.75 + 0.25 * Math.sin(G.t * 5 + t.ph), hurt = G.t - t.hurtT < 0.6;
    glowAt(hurt ? '#ff8a6a' : '#ffcf7a', t.x, t.y - 98, 46 * f, 0.85);
    glowAt('#ffe7a8', t.x, t.y - 40, 90, 0.16);
  }
  ctx.lineWidth = 2;
  for (const q of pockets()) {
    if (q.r < 30 || !inView(q.x, q.y, q.r + 10)) continue;
    // a soft gold line where the light ends
    ctx.strokeStyle = q.dead ? 'rgba(160,110,220,0.22)' : `rgba(255,222,150,${(0.2 + 0.06 * Math.sin(G.t * 2 + (q.id || 0))).toFixed(3)})`;
    ctx.setLineDash([10, 14]); ctx.lineDashOffset = -G.t * 8;
    ctx.beginPath(); ctx.arc(q.x, q.y, q.r - 4, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
  }
}
// on top of everything: health bars over hurt totems
function drawTotemBars() {
  const hs = View.hs * View.dpr;
  for (const t of G.totems) {
    if (t.dead || t.hp >= t.max || !inView(t.x, t.y, 120)) continue;
    const x = ROX + t.x * RK, y = ROY + (t.y - 128) * RK, w = 46 * hs, h = 5 * hs, f = clamp(t.hp / t.max, 0, 1);
    ctx.fillStyle = 'rgba(5,14,13,0.8)'; rrect(ctx, x - w / 2 - 2, y - 2, w + 4, h + 4, 3 * hs); ctx.fill();
    ctx.fillStyle = f > 0.5 ? '#9ff0a8' : f > 0.25 ? '#ffd66b' : '#ff7a6a'; rrect(ctx, x - w / 2, y, Math.max(2, w * f), h, 2 * hs); ctx.fill();
  }
}

// hounds and their prey, in screen space on top of everything: a countdown ring on a hound carrying an animal,
// a dashed line from you to it, and a "!" over an animal a hound is closing in on
function drawHuntMarks(hs) {
  const p = G.player;
  for (const e of G.enemies) {
    if (e.dead || !e.d.hunter) continue;
    if (e.carry) {
      const x = ROX + e.x * RK, y = ROY + (e.y - 6) * RK, left = clamp(1 - (e.carryT || 0) / CARRY_T, 0, 1), pul = 1 + 0.12 * Math.sin(G.t * 10);
      // a dashed line from the fox toward the hound
      const px = ROX + p.x * RK, py = ROY + p.y * RK;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,120,170,0.55)'; ctx.lineWidth = 2.5 * hs; ctx.setLineDash([9 * hs, 9 * hs]); ctx.lineDashOffset = -G.t * 40;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
      if (inView(e.x, e.y, 30)) {
        ctx.strokeStyle = 'rgba(255,90,150,0.9)'; ctx.lineWidth = 3 * hs;
        ctx.beginPath(); ctx.arc(x, y, 30 * hs * pul, 0, TAU); ctx.stroke();
        ctx.strokeStyle = left < 0.3 ? '#ff4a6a' : '#ffe0ec'; ctx.lineWidth = 4 * hs;
        ctx.beginPath(); ctx.arc(x, y, 36 * hs, -Math.PI / 2, -Math.PI / 2 + TAU * left); ctx.stroke();
        ctx.font = `700 ${12 * hs}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 3 * hs; ctx.strokeStyle = 'rgba(30,4,14,0.9)'; ctx.strokeText('Catch it!', x, y - 48 * hs); ctx.fillStyle = '#ffd0e0'; ctx.fillText('Catch it!', x, y - 48 * hs);
      }
      ctx.restore();
    } else if (e.prey && !e.prey.dead && G.wild.includes(e.prey)) {
      const a = e.prey, d = Math.hypot(a.x - e.x, a.y - e.y);
      if (d > 320 || !inView(a.x, a.y, 20)) continue;
      const x = ROX + a.x * RK, y = ROY + (a.y - 30) * RK, b = 0.6 + 0.4 * Math.sin(G.t * 12);
      ctx.fillStyle = `rgba(255,80,130,${(0.85 * b + 0.15).toFixed(3)})`; circ(ctx, x, y, 9 * hs); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `800 ${12 * hs}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', x, y + 0.5 * hs);
    }
  }
}
