// ---------- The change, front and centre (Dec 18, 2026) ----------
// Ben: "they should look different each time, it would make evolving more fun". On a phone the critter stood hidden
// behind Hoshiko's card while it evolved, so the change now has the whole screen: the old form stands in the light,
// turns into a shape of light that flickers between the two forms faster and faster while motes are drawn in, and the
// new form steps out of a flash with its name. A tap (or Esc) skips to the new form; Continue goes back to where you
// were, where the pillar of light plays round the critter you now are.
// Nothing here calls rnd(): every mote and sparkle is placed from its number, so the scene is the same each time and
// any moment of it can be drawn (evsDraw(seconds)).
const EVS = { on: false, id: 'kit', from: 0, to: 1, t0: 0, skip: 0, said: 0, btn: false, off: null, cv: null, raf: 0 };
const EVS_STIR = 1.0, EVS_GLOW = 2.6, EVS_AT = EVS_STIR + EVS_GLOW;   // seconds: standing; changing; then the new form
function evsHash(i, k) { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
// one critter in one form: Kit's forms are their own drawings, the others still wear their crown, aura and tails
function evsDrawForm(c, id, stage, o) {
  if (EVO_OWN[id]) { inkKit(c, Object.assign({ form: stage }, o), 'side'); return; }
  drawEvoBack(c, id, stage, o.t); if (CRIT_RIG[id]) CRIT_RIG[id](c, o, 'side'); else CRITTER_DRAW[id](c); drawEvoFront(c, id, stage, o.t);
}
// drawn off to one side first so the whole of it can be washed to light, then laid down with its feet at x, y
function evsBox(id, stage) { return EVO_OWN[id] ? kitBoxOf(stage) : [70, 70, 40]; }   // [half width, height above the feet line, depth below it]
function evsCrit(c, id, stage, o, glow, S, x, y) {
  const d = c.getTransform().a, [X0, Y0, Z0] = evsBox(id, stage), W = Math.ceil((X0 + 4) * 2 * S * d), H = Math.ceil((Y0 + Z0 + 8) * S * d), oy = (Y0 + 4) * S * d;
  if (!EVS.off) EVS.off = document.createElement('canvas');
  const off = EVS.off; if (off.width !== W || off.height !== H) { off.width = W; off.height = H; }
  const g = off.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(S * d, 0, 0, S * d, W / 2, oy);
  evsDrawForm(g, id, stage, o);
  if (glow > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(255,251,232,${Math.min(1, glow).toFixed(3)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  c.drawImage(off, x - W / 2 / d, y - oy / d - 21 * S, W / d, H / d);
}
// how large to draw: the bigger of the two forms fills the middle of the screen, and both are drawn at that one scale
function evsScale(W, H) {
  const E = EVS; if (!EVO_OWN[E.id]) return Math.min(H / 138, W / 240);
  let bw = 0, bh = 0; for (const f of [E.from, E.to]) { const B = kitFormBox(f); bw = Math.max(bw, B[2] - B[0]); bh = Math.max(bh, 21 - B[1]); }
  return Math.min(H * 0.56 / bh, W * 0.5 / bw);
}
function evsDraw(tt) {
  const E = EVS, cv = E.cv; if (!cv) return;
  const el = cv.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1), W = el.clientWidth || 640, H = el.clientHeight || 360;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cool = EVO_OWN[E.id] && tt >= EVS_AT && KIT_BEAST[E.to] && KIT_BEAST[E.to].wash, col = cool ? '#8fc4ff' : EVOS[E.id].col, g = Math.max(0, Math.min(1, (tt - EVS_STIR) / EVS_GLOW)), u = tt - EVS_AT, done = u >= 0;
  const cx = W / 2, fy = H * 0.72, S = evsScale(W, H), hy = fy - (EVO_OWN[E.id] ? (21 - kitFormBox(done ? E.to : E.from)[1]) * 0.5 : 30) * S, M = Math.min(W, H), R = Math.hypot(W, H) * 0.62;
  // the dark, the light behind, and its turning rays
  c.fillStyle = '#0c1322'; c.fillRect(0, 0, W, H);
  const lit = done ? 0.34 + 0.2 * Math.exp(-u * 1.5) : 0.14 + 0.36 * g * g, bg = c.createRadialGradient(cx, hy, 0, cx, hy, R);
  bg.addColorStop(0, hexA(done ? col : '#fff3d0', lit)); bg.addColorStop(0.42, hexA(done ? col : '#8fb8d8', lit * 0.32)); bg.addColorStop(1, 'rgba(12,19,34,0)');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.save(); c.translate(cx, hy); c.rotate(done ? 0.6 + tt * 0.1 : tt * 0.1 + g * g * 1.9); c.fillStyle = hexA(done ? col : '#fff6dc', done ? 0.1 + 0.12 * Math.exp(-u * 2) : 0.025 + 0.15 * g);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, w = i % 2 ? 0.06 : 0.1; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); c.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); c.closePath(); c.fill(); }
  c.restore();
  c.fillStyle = hexA('#fff3d0', 0.1 + 0.14 * g); c.beginPath(); c.ellipse(cx, fy + 2 * S, 48 * S, 9 * S, 0, 0, TAU); c.fill();
  // motes drawn in toward it while it changes
  if (!done && g > 0) for (let i = 0; i < 40; i++) { const ph = (g * 3.4 + evsHash(i, 1)) % 1, a = evsHash(i, 2) * TAU + ph * 2.4, r = (0.25 + 0.75 * evsHash(i, 3)) * M * 0.66 * Math.pow(1 - ph, 1.4) + 10 * S; c.globalAlpha = Math.sin(ph * Math.PI) * Math.min(1, g * 6); kfStar(c, cx + Math.cos(a) * r * 1.25, hy + Math.sin(a) * r * 0.8, (1.2 + 1.8 * evsHash(i, 4)) * S, i % 3 ? '#fff6dc' : col); }
  c.globalAlpha = 1;
  // the critter: itself, then a shape of light flickering between what it was and what it will be, then the new form
  let stage = E.from, glow = 0, k = 1, lift = 0;
  if (done) { stage = E.to; k = 1 + 0.26 * Math.exp(-u * 5) * Math.cos(u * 13); glow = Math.max(0, 1 - u / 0.4); }
  else if (g > 0) { glow = Math.min(1, g / 0.16); stage = g > 0.16 && Math.floor(g * g * 15) % 2 ? E.to : E.from; k = 1 + 0.05 * Math.sin(g * g * 46); lift = 6 * S * g; }
  if (glow > 0) { const hg = c.createRadialGradient(cx, hy - lift, 0, cx, hy - lift, 70 * S); hg.addColorStop(0, `rgba(255,251,232,${(0.5 * glow).toFixed(3)})`); hg.addColorStop(1, 'rgba(255,251,232,0)'); c.fillStyle = hg; c.fillRect(cx - 70 * S, hy - lift - 70 * S, 140 * S, 140 * S); }
  evsCrit(c, E.id, stage, { t: tt + 2, run: 0, walk: 0, perk: !done || u < 2.4, happy: done && u > 0.3 && u < 2.1 }, glow, S * k, cx, fy - lift);
  if (!done) return;
  // it steps out: rings, sparkles rising round it, and the flash it came out of
  for (let r = 0; r < 2; r++) { const q = (u - r * 0.18) / 0.9; if (q > 0 && q < 1) { c.strokeStyle = hexA(r ? '#fffbe8' : col, (1 - q) * 0.9); c.lineWidth = (1 - q) * 4 * S + 1; c.beginPath(); c.arc(cx, hy, q * M * 0.85, 0, TAU); c.stroke(); } }
  for (let i = 0; i < 30; i++) { const ph = (u * 0.42 + evsHash(i, 5)) % 1, a = evsHash(i, 6) * TAU, r = (0.3 + 0.7 * evsHash(i, 7)) * M * 0.62 * (0.45 + 0.55 * Math.min(1, u * 1.6)); c.globalAlpha = Math.sin(ph * Math.PI) * 0.9; kfStar(c, cx + Math.cos(a) * r * 1.35, hy + Math.sin(a) * r * 0.72 - ph * 12 * S, (1.2 + 2.2 * evsHash(i, 8)) * S, i % 2 ? '#fffbe8' : col); }
  c.globalAlpha = 1;
  if (u < 0.5) { c.fillStyle = `rgba(255,252,240,${(1 - u / 0.5).toFixed(3)})`; c.fillRect(0, 0, W, H); }
}
function evsNow() { return (performance.now() - EVS.t0) / 1000 + EVS.skip; }
function evsText(done) {
  const E = EVS, ch = CHAR_BY[E.id];
  $('#evoT1').textContent = done ? `${ch.name} became the ${EVOS[E.id].forms[E.to - 1]}!` : `${ch.name} is changing…`;
  $('#evoT2').textContent = done ? EVO_PERKS[E.to - 1].txt : '';
}
function evsLoop() {
  const E = EVS; if (!E.on) return;
  const tt = evsNow();
  if (E.said < 1 && tt >= EVS_STIR) { E.said = 1; if (tt < EVS_AT) Snd.play('morph'); }
  if (E.said < 2 && tt >= EVS_AT) { E.said = 2; Snd.play('evolve'); evsText(true); }
  if (E.said === 2 && !E.btn && tt >= EVS_AT + 0.9) { E.btn = true; const b = $('#evoDone'); b.hidden = false; try { b.focus({ preventScroll: true }); } catch (e) { /* no focus is fine */ } }
  evsDraw(tt);
  E.raf = requestAnimationFrame(evsLoop);
}
// a tap or Esc before the new form shows skips to it. Returns whether it did anything
function evsTap() { const E = EVS; if (!E.on) return false; const tt = evsNow(); if (tt < 0.35 || tt >= EVS_AT) return tt < 0.35; E.skip += EVS_AT - tt + 0.01; return true; }
function evoShowInit() {
  EVS.cv = $('#evoCv');
  $('#evoshow').addEventListener('pointerdown', () => { evsTap(); });
  UI.evoShow = function (id, from, to) {
    const E = EVS; E.id = id; E.from = from; E.to = to; E.skip = 0; E.said = 0; E.btn = false;
    $('#evoDone').hidden = true; evsText(false);
    this.show('evoshow');
    E.on = true; E.t0 = performance.now(); cancelAnimationFrame(E.raf); evsLoop();
  };
  UI.evoShowDone = function () {
    const E = EVS; E.on = false; cancelAnimationFrame(E.raf);
    const f = G.hub && G.hub.evoFx;
    this.cur = 'evolve';   // go back the way the panel would have
    if (G.state === 'spirit' && this.fromKit) this.back(); else this.hubShow();
    if (f && !f.done) evoReveal(f);
  };
}
