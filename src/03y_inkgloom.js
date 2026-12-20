// ---------- the gloom in the ink style (Dec 11, 2026): the 8 common and the 6 newer ----------
// Same creatures, same sizes, same glowing eyes in the same places (the game lays the eye glow over the sprite from
// ENEMIES[type].eyes), redrawn with one dark line, flat two-tone bodies and a little more face.
// Drawn at unit radius facing right, as before. The line is a fixed thickness on screen whatever the creature's size.
const GK = '#2a1630';
function gkLw(t) { const d = ENEMIES[t]; return (d.boss ? 2.6 : 1.7) / d.r; }
function gkInk(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = GK; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }   // finish the current path
// a two-tone body: dark all over, the lighter tone as a big ellipse up and to the left, a highlight, then the ink line
function gkTone(c, path, base, dark, lw, o) {
  o = o || {};
  c.beginPath(); path(c); c.fillStyle = dark; c.fill();
  c.save(); c.beginPath(); path(c); c.clip();
  c.fillStyle = base; c.beginPath(); c.ellipse(o.x ?? -0.12, o.y ?? -0.3, o.rx ?? 1.15, o.ry ?? 0.95, o.rot || 0, 0, TAU); c.fill();
  if (o.hi !== 0) { c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(o.hx ?? -0.36, o.hy ?? -0.52, o.hw ?? 0.3, o.hh ?? 0.15, -0.5, 0, TAU); c.fill(); }
  if (o.inner) o.inner(c);
  c.restore();
  c.beginPath(); path(c); c.strokeStyle = GK; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
}
function gkLimb(c, col, pts, w, lw) { c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = GK; c.lineWidth = w + lw * 2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }   // three points make a curve
function gkEyes(c, t, k) { for (const [x, y, s] of ENEMIES[t].eyes) { c.fillStyle = '#140a1e'; c.beginPath(); c.ellipse(x, y, s * (k || 1.25), s * (k || 1.25) * 1.12, 0, 0, TAU); c.fill(); } }   // dark sockets under the glowing eyes
function gkTri(c, a, b, d, e, f, g, fill, lw) { tri(c, a, b, d, e, f, g); gkInk(c, fill, lw); }
function gkCirc(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); gkInk(c, fill, lw); }
function gkEll(c, x, y, rx, ry, rot, fill, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); gkInk(c, fill, lw); }
function gkLine(c, pts, lw, col) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = col || GK; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
Object.assign(ENEMY_DRAW, {
  // Gloomling: a horned blob with a drippy hem, a blush and one fang
  blob(c) {
    const lw = gkLw('blob'); shade(c, 0, 0.9, 0.85, 0.22);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.64, -0.5); c.quadraticCurveTo(s * 0.74, -1.0, s * 0.36, -1.24); c.quadraticCurveTo(s * 0.42, -0.86, s * 0.2, -0.74); c.closePath(); gkInk(c, '#3e2a66', lw); }
    gkTone(c, (c) => { c.moveTo(-1, 0.25); c.bezierCurveTo(-1.05, -1, 1.05, -1, 1, 0.25); c.quadraticCurveTo(0.98, 0.85, 0.6, 0.8); c.quadraticCurveTo(0.45, 1.02, 0.22, 0.82); c.quadraticCurveTo(0, 1, -0.22, 0.82); c.quadraticCurveTo(-0.45, 1.02, -0.6, 0.8); c.quadraticCurveTo(-0.98, 0.85, -1, 0.25); c.closePath(); }, '#6e52a6', '#3e2a66', lw);
    c.fillStyle = 'rgba(255,111,176,.4)'; ell(c, -0.64, 0.2, 0.16, 0.09); c.fill(); ell(c, 0.64, 0.2, 0.16, 0.09); c.fill();
    gkEyes(c, 'blob', 1.3);
    c.strokeStyle = GK; c.lineWidth = lw * 0.9; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0.2, 0.24, 0.15, Math.PI - 0.15); c.stroke();
    gkTri(c, 0.04, 0.42, 0.13, 0.6, 0.2, 0.38, '#ffffff', lw * 0.5);
    c.beginPath(); c.moveTo(0.52, 0.88); c.quadraticCurveTo(0.62, 1.14, 0.52, 1.22); c.quadraticCurveTo(0.42, 1.14, 0.52, 0.88); c.fillStyle = '#3e2a66'; c.fill();
  },
  // Duskmoth: scalloped two-tone wings with a pale spot, a fluffy collar, feathered feelers
  moth(c, f) {
    const lw = gkLw('moth'), up = f === 0; shade(c, 0, 1.1, 0.7, 0.18);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s * 0.86, 0.92);
      if (up) { gkEll(c, 0.56, 0.22, 0.42, 0.3, 0.5, '#4a6480', lw); gkEll(c, 0.8, -0.62, 0.78, 0.5, -0.6, '#5b7896', lw); c.fillStyle = '#86a8c4'; ell(c, 0.74, -0.6, 0.5, 0.28, -0.6); c.fill(); gkCirc(c, 1.02, -0.86, 0.17, '#cdf2ff', lw * 0.7); }
      else { gkEll(c, 0.6, 0.42, 0.42, 0.26, 0.7, '#4a6480', lw); gkEll(c, 0.84, 0.02, 0.76, 0.42, 0.22, '#5b7896', lw); c.fillStyle = '#86a8c4'; ell(c, 0.78, 0, 0.5, 0.22, 0.22); c.fill(); gkCirc(c, 1.12, 0.08, 0.17, '#cdf2ff', lw * 0.7); }
      gkLine(c, [[0.2, -0.56], [0.3, -0.9], [0.56, -1.08]], lw * 0.8); gkLine(c, [[0.34, -0.94], [0.2, -1.02]], lw * 0.6); gkLine(c, [[0.46, -1.03], [0.36, -1.14]], lw * 0.6);
      c.restore();
    }
    gkEll(c, 0, 0.3, 0.33, 0.6, 0, '#2a3648', lw); gkLine(c, [[-0.26, 0.42], [0.26, 0.42]], lw * 0.6); gkLine(c, [[-0.2, 0.64], [0.2, 0.64]], lw * 0.6);
    gkCirc(c, 0, -0.15, 0.46, '#34445a', lw);
    for (let i = -2; i <= 2; i++) gkCirc(c, i * 0.17, 0.2 - Math.abs(i) * 0.05, 0.13, '#a9bccd', lw * 0.6);
    gkEyes(c, 'moth', 1.2);
  },
  // Bramblet: a ball of thorns with a scowl and one hopeful leaf
  bramble(c) {
    const lw = gkLw('bramble'); shade(c, 0, 0.95, 0.8, 0.2);
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.2; gkTri(c, Math.cos(a - 0.32) * 0.74, Math.sin(a - 0.32) * 0.74, Math.cos(a) * 1.28, Math.sin(a) * 1.28, Math.cos(a + 0.32) * 0.74, Math.sin(a + 0.32) * 0.74, i % 2 ? '#2c4430' : '#3a5a3c', lw); }
    gkTone(c, (c) => c.arc(0, 0, 0.88, 0, TAU), '#5a8250', '#2e4a32', lw);
    c.beginPath(); c.moveTo(0.02, -0.86); c.quadraticCurveTo(0.34, -1.4, 0.5, -1.02); c.quadraticCurveTo(0.26, -0.98, 0.02, -0.86); gkInk(c, '#8ad86a', lw * 0.8);
    gkEyes(c, 'bramble', 1.2);
    gkLine(c, [[-0.6, -0.5], [-0.12, -0.3]], lw * 1.3); gkLine(c, [[0.6, -0.5], [0.12, -0.3]], lw * 1.3);
    gkLine(c, [[-0.22, 0.42], [-0.08, 0.34], [0.06, 0.44], [0.22, 0.34]], lw * 0.9);
  },
  // Toadstool: red cap, cream spots, a glum face on the stalk
  shroom(c) {
    const lw = gkLw('shroom'); shade(c, 0, 0.95, 0.85, 0.2);
    gkEll(c, -0.35, 0.94, 0.26, 0.12, 0, '#6c6155', lw); gkEll(c, 0.35, 0.94, 0.26, 0.12, 0, '#6c6155', lw);
    gkTone(c, (c) => { c.moveTo(-0.2, -0.1); c.arcTo(0.55, -0.1, 0.55, 0.9, 0.3); c.arcTo(0.55, 0.9, -0.55, 0.9, 0.35); c.arcTo(-0.55, 0.9, -0.55, -0.1, 0.35); c.arcTo(-0.55, -0.1, 0.55, -0.1, 0.3); c.closePath(); }, '#c4b8a4', '#8a7e6e', lw, { x: -0.2, y: 0.3, rx: 0.6, ry: 0.8, hi: 0 });
    gkEyes(c, 'shroom', 1.3);
    c.strokeStyle = GK; c.lineWidth = lw * 0.9; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0.74, 0.16, Math.PI + 0.3, TAU - 0.3); c.stroke();
    c.fillStyle = '#efe2cc'; c.beginPath(); c.moveTo(-0.98, 0.04); c.quadraticCurveTo(0, 0.36, 0.98, 0.04); c.quadraticCurveTo(0, 0.14, -0.98, 0.04); c.fill();
    gkTone(c, (c) => { c.moveTo(-1.1, 0.05); c.bezierCurveTo(-1.1, -1.25, 1.1, -1.25, 1.1, 0.05); c.quadraticCurveTo(0, 0.25, -1.1, 0.05); c.closePath(); }, '#cf5660', '#8a2a3c', lw, { y: -0.78, rx: 1.2, ry: 0.72, hx: -0.5, hy: -0.86 });
    for (const [x, y, r] of [[-0.5, -0.45, 0.17], [0.25, -0.72, 0.14], [0.64, -0.3, 0.12], [-0.08, -0.22, 0.1]]) gkCirc(c, x, y, r, '#f6e6cc', lw * 0.6);
  },
  // Hollow Wisp: a flat flame with a lick on top, round eyes and a surprised mouth
  wisp(c) {
    const lw = gkLw('wisp');
    c.beginPath(); c.moveTo(0.05, -0.9); c.quadraticCurveTo(0.4, -1.3, 0.16, -1.4); c.quadraticCurveTo(0.2, -1.14, -0.16, -0.92); c.closePath(); gkInk(c, '#c4ccff', lw);
    gkTone(c, (c) => { c.moveTo(-0.85, 0); c.bezierCurveTo(-0.95, -1.15, 0.95, -1.15, 0.85, 0); c.quadraticCurveTo(0.8, 0.6, 0.4, 0.75); c.quadraticCurveTo(0.1, 1.2, -0.3, 1.25); c.quadraticCurveTo(-0.1, 0.9, -0.4, 0.75); c.quadraticCurveTo(-0.85, 0.55, -0.85, 0); c.closePath(); }, '#a2aef8', '#6a6ed2', lw, { inner: (c) => { c.fillStyle = '#d4daff'; c.beginPath(); c.ellipse(-0.12, -0.36, 0.5, 0.36, -0.3, 0, TAU); c.fill(); }, hi: 0 });
    gkEyes(c, 'wisp', 1.3); gkCirc(c, 0, 0.26, 0.13, '#140a1e', lw * 0.5);
  },
  // Snipper: a crimson beetle with cream pincers
  snip(c) {
    const lw = gkLw('snip'); shade(c, 0, 0.95, 0.85, 0.2);
    for (let i = -1; i <= 1; i++) gkLine(c, [[i * 0.32 - 0.1, 0.35], [i * 0.4 - 0.22, 0.9]], lw * 1.4);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0.62, s * 0.2); c.quadraticCurveTo(1.18, s * 0.68, 1.36, s * 0.12); c.quadraticCurveTo(1.06, s * 0.36, 0.72, s * 0.04); c.closePath(); gkInk(c, '#ece2cc', lw); }
    gkTone(c, (c) => c.ellipse(-0.18, 0.08, 0.78, 0.62, 0, 0, TAU), '#9a3648', '#52182a', lw, { x: -0.3, y: -0.2, rx: 0.8, ry: 0.56, hx: -0.44, hy: -0.26, hw: 0.22, hh: 0.11 });
    gkLine(c, [[-0.18, -0.54], [-0.18, 0.7]], lw * 0.7); gkCirc(c, -0.5, 0.2, 0.08, '#52182a', lw * 0.4); gkCirc(c, 0.1, 0.3, 0.07, '#52182a', lw * 0.4);
    gkCirc(c, 0.48, -0.02, 0.36, '#2a0e16', lw);
  },
  // Gloomhound: a low wolf of shadow, hackles up, fangs showing
  hound(c) {
    const lw = gkLw('hound'); shade(c, 0, 0.92, 0.95, 0.2);
    for (const [x0, x1] of [[-0.6, -0.72], [-0.32, -0.26], [0.22, 0.3], [0.45, 0.56]]) gkLimb(c, '#2c1e4c', [[x0, 0.3], [x1, 0.86]], 0.15, lw);
    gkLimb(c, '#3e2c66', [[-0.85, -0.05], [-1.26, -0.1], [-1.24, -0.62]], 0.15, lw);
    for (let i = 0; i < 6; i++) { const x = -0.7 + i * 0.24; gkTri(c, x - 0.13, -0.26, x - 0.03, -0.72 - (i % 2) * 0.1, x + 0.11, -0.26, '#2c1e4c', lw); }
    gkTone(c, (c) => c.ellipse(-0.12, 0.05, 0.95, 0.5, 0, 0, TAU), '#5a4488', '#2c1e4c', lw, { x: -0.2, y: -0.2, rx: 1, ry: 0.42, hx: -0.4, hy: -0.2, hw: 0.36, hh: 0.1 });
    gkTri(c, 0.34, -0.5, 0.42, -1.06, 0.62, -0.58, '#2c1e4c', lw); gkTri(c, 0.62, -0.55, 0.8, -1.04, 0.88, -0.5, '#3e2c66', lw);
    gkEll(c, 1.0, -0.1, 0.36, 0.21, 0.05, '#5a4488', lw);
    gkTone(c, (c) => c.arc(0.6, -0.26, 0.43, 0, TAU), '#5a4488', '#3a2a62', lw, { x: 0.5, y: -0.4, rx: 0.4, ry: 0.34, hi: 0 });
    gkCirc(c, 1.31, -0.15, 0.08, GK, lw * 0.3); gkEyes(c, 'hound', 1.15);
    gkLine(c, [[0.3, -0.5], [0.56, -0.42]], lw * 1.2); gkLine(c, [[0.78, 0.02], [1.24, 0.0]], lw * 0.8);
    gkTri(c, 0.84, 0.02, 0.89, 0.16, 0.94, 0.02, '#ffffff', lw * 0.4); gkTri(c, 1.02, 0.02, 1.06, 0.14, 1.1, 0.02, '#ffffff', lw * 0.4);
  },
  // Old Stump: bark, rings, moss, a hollow mouth and a small mushroom lodger
  stump(c) {
    const lw = gkLw('stump'); shade(c, 0, 0.92, 1.0, 0.22);
    gkTri(c, -0.9, 0.56, -1.3, 0.96, -0.5, 0.88, '#4f3726', lw); gkTri(c, 0.9, 0.56, 1.34, 0.96, 0.5, 0.88, '#3e2a1c', lw); gkTri(c, -0.12, 0.8, 0.1, 1.08, 0.32, 0.8, '#4f3726', lw);
    gkTone(c, (c) => { c.moveTo(-0.55, -0.6); c.arcTo(0.85, -0.6, 0.85, 0.9, 0.3); c.arcTo(0.85, 0.9, -0.85, 0.9, 0.3); c.arcTo(-0.85, 0.9, -0.85, -0.6, 0.3); c.arcTo(-0.85, -0.6, 0.85, -0.6, 0.3); c.closePath(); }, '#84603e', '#523826', lw, { x: -0.3, y: 0.1, rx: 0.75, ry: 1.2, hi: 0, inner: (c) => { c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = lw * 0.6; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.32, -0.3); c.quadraticCurveTo(i * 0.32 + 0.06, 0.3, i * 0.3, 0.9); c.stroke(); } } });
    gkEll(c, 0, -0.6, 0.85, 0.32, 0, '#d4aa78', lw); c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = lw * 0.6; ell(c, 0, -0.6, 0.55, 0.2); c.stroke(); ell(c, 0, -0.6, 0.26, 0.09); c.stroke();
    gkEll(c, -0.5, -0.72, 0.32, 0.13, -0.1, '#6aa858', lw * 0.8);
    gkLine(c, [[0.42, -0.72], [0.46, -1.0]], lw); c.beginPath(); c.moveTo(0.46, -1.0); c.quadraticCurveTo(0.78, -1.26, 0.86, -0.96); c.quadraticCurveTo(0.64, -0.92, 0.46, -1.0); gkInk(c, '#8ad86a', lw * 0.8);
    gkEyes(c, 'stump', 1.35); gkEll(c, 0, 0.4, 0.23, 0.15, 0, '#1a0f08', lw * 0.8);
    gkLine(c, [[-0.5, -0.34], [-0.1, -0.26]], lw * 1.2); gkLine(c, [[0.5, -0.34], [0.1, -0.26]], lw * 1.2);
    gkLine(c, [[0.94, 0.42], [0.94, 0.26]], lw * 1.6, '#efe2cc'); c.beginPath(); c.moveTo(0.76, 0.28); c.quadraticCurveTo(0.94, 0.02, 1.12, 0.28); c.closePath(); gkInk(c, '#cf5660', lw * 0.8);
  },
  // Puffbloat: a swollen ball of spore sacs with a smug mouth; it puffs up on its second frame
  puffbloat(c, f) {
    const lw = gkLw('puffbloat'), s = f ? 1.06 : 1; shade(c, 0, 0.98, 0.9, 0.2);
    for (const x of [-0.5, 0, 0.5]) gkEll(c, x, 0.9, 0.2, 0.1, 0, '#3a2466', lw);
    c.save(); c.scale(s, s);
    gkTone(c, (c) => c.arc(0, -0.04, 0.94, 0, TAU), '#6a48a6', '#3a2466', lw);
    for (const [x, y, r] of [[-0.62, -0.5, 0.17], [0.1, -0.76, 0.14], [0.66, -0.3, 0.16], [-0.72, 0.3, 0.13], [0.5, 0.5, 0.14], [-0.2, 0.62, 0.11], [0.3, -0.42, 0.09]]) { gkCirc(c, x, y, r, '#c8e84a', lw * 0.7); c.fillStyle = '#f4ffc0'; circ(c, x - r * 0.3, y - r * 0.3, r * 0.36); c.fill(); }
    c.restore();
    gkEyes(c, 'puffbloat', 1.3);
    c.strokeStyle = GK; c.lineWidth = lw * 0.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.24, 0.3); c.quadraticCurveTo(0.04, 0.46, 0.3, 0.24); c.stroke();
    if (f) { gkLine(c, [[-1.12, -0.5], [-1.3, -0.62]], lw * 0.8); gkLine(c, [[1.12, -0.5], [1.3, -0.62]], lw * 0.8); gkLine(c, [[-1.18, 0.1], [-1.38, 0.1]], lw * 0.8); gkLine(c, [[1.18, 0.1], [1.38, 0.1]], lw * 0.8); }
  },
  // Thornback Boar: head down, red thorns along its back, one white tusk
  boar(c) {
    const lw = gkLw('boar'); shade(c, 0, 0.95, 1.0, 0.2);
    for (const [x0, x1] of [[-0.66, -0.7], [-0.34, -0.3], [0.18, 0.22], [0.46, 0.52]]) gkLimb(c, '#2c1a50', [[x0, 0.4], [x1, 0.88]], 0.17, lw);
    gkLimb(c, '#3e2a6c', [[-1.0, 0.0], [-1.3, -0.1], [-1.22, -0.36]], 0.08, lw);
    gkTone(c, (c) => c.ellipse(-0.12, 0.1, 0.96, 0.6, 0, 0, TAU), '#5a3c92', '#2c1a50', lw, { x: -0.2, y: -0.2, rx: 1, ry: 0.5, hx: -0.4, hy: -0.18, hw: 0.34, hh: 0.1 });
    for (let i = 0; i < 6; i++) { const x = -0.82 + i * 0.24, top = -0.44 + Math.abs(i - 2.5) * 0.06; gkTri(c, x - 0.12, top + 0.14, x + 0.02, top - 0.56, x + 0.14, top + 0.14, i % 2 ? '#ff5a4a' : '#ff8a5a', lw); }
    gkTri(c, 0.36, -0.46, 0.34, -0.86, 0.6, -0.6, '#3e2a6c', lw);
    gkTone(c, (c) => c.arc(0.62, -0.08, 0.48, 0, TAU), '#5a3c92', '#3e2a6c', lw, { x: 0.52, y: -0.24, rx: 0.44, ry: 0.38, hi: 0 });
    gkEll(c, 1.06, 0.06, 0.25, 0.2, 0, '#8a6ab8', lw); c.fillStyle = GK; circ(c, 1.12, 0.02, 0.04); c.fill(); circ(c, 1.2, 0.08, 0.04); c.fill();
    c.beginPath(); c.moveTo(0.8, 0.22); c.quadraticCurveTo(1.02, 0.28, 1.06, -0.12); c.quadraticCurveTo(0.9, 0.06, 0.78, 0.08); c.closePath(); gkInk(c, '#ffffff', lw * 0.8);
    gkEyes(c, 'boar', 1.2); gkLine(c, [[0.34, -0.44], [0.64, -0.34]], lw * 1.3);
  },
  // Gloom Weaver: four eyes, eight long legs that step in turn, a pale mark and a hanging thread
  weaver(c, f) {
    const lw = gkLw('weaver'); shade(c, 0, 1.0, 0.9, 0.16);
    gkLine(c, [[0, 0.6], [0, 1.22]], lw * 0.7, '#e8f6c8'); gkCirc(c, 0, 1.28, 0.07, '#c8ff60', lw * 0.5);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const st = f && (i + (s > 0 ? 1 : 0)) % 2 ? -0.1 : 0; gkLine(c, [[s * 0.3, -0.08 + i * 0.1], [s * (0.74 + i * 0.12), -0.82 + i * 0.3 + st], [s * (1.0 + i * 0.1), 0.16 + i * 0.26 + st]], lw * 2.6); gkLine(c, [[s * 0.3, -0.08 + i * 0.1], [s * (0.74 + i * 0.12), -0.82 + i * 0.3 + st], [s * (1.0 + i * 0.1), 0.16 + i * 0.26 + st]], lw * 1, '#4a3570'); }
    gkTone(c, (c) => c.arc(0, 0.16, 0.6, 0, TAU), '#5a4488', '#2c1e4c', lw, { x: -0.1, y: 0, rx: 0.56, ry: 0.5, hx: -0.24, hy: -0.1, hw: 0.2, hh: 0.1 });
    gkTri(c, -0.14, 0.2, 0.14, 0.2, 0, 0.52, '#c8ff60', lw * 0.7);
    gkTone(c, (c) => c.arc(0, -0.32, 0.37, 0, TAU), '#5a4488', '#3a2a62', lw, { x: -0.06, y: -0.42, rx: 0.34, ry: 0.28, hi: 0 });
    gkEyes(c, 'weaver', 1.15);
    gkTri(c, -0.12, -0.06, -0.06, 0.1, 0, -0.06, '#ffffff', lw * 0.4); gkTri(c, 0, -0.06, 0.06, 0.1, 0.12, -0.06, '#ffffff', lw * 0.4);
  },
  // Flicker Shade: a small hooded ghost with a torn hem and nothing where its face should be but eyes
  shade(c) {
    const lw = gkLw('shade');
    gkTone(c, (c) => { c.moveTo(-0.8, 0.1); c.bezierCurveTo(-0.86, -1.08, 0.86, -1.08, 0.8, 0.1); c.lineTo(0.82, 0.78); c.lineTo(0.56, 0.52); c.lineTo(0.32, 0.9); c.lineTo(0.06, 0.56); c.lineTo(-0.2, 0.94); c.lineTo(-0.46, 0.56); c.lineTo(-0.82, 0.84); c.closePath(); }, '#6470c8', '#363e8a', lw, { hx: -0.4, hy: -0.7 });
    c.fillStyle = '#1a1a44'; ell(c, 0, -0.18, 0.58, 0.42); c.fill();
    gkEyes(c, 'shade', 1.2);
    c.strokeStyle = 'rgba(42,22,48,.7)'; c.lineWidth = lw * 0.8; c.lineCap = 'round'; c.beginPath(); c.arc(-1.06, 0.5, 0.12, 0.4, 4.6); c.stroke(); c.beginPath(); c.arc(1.08, 0.3, 0.1, 2.4, 6.8); c.stroke();
  },
  // Gloom Mender: a hooded healer with a mending sign on its robe and a green light on its staff
  mender(c) {
    const lw = gkLw('mender'); shade(c, 0, 0.98, 0.7, 0.16);
    gkLimb(c, '#8a6a4a', [[0.84, 0.98], [0.8, -0.72]], 0.09, lw); c.fillStyle = 'rgba(125,255,176,.3)'; circ(c, 0.8, -0.9, 0.3); c.fill(); gkCirc(c, 0.8, -0.9, 0.17, '#7dffb0', lw * 0.8); c.fillStyle = '#ffffff'; circ(c, 0.75, -0.95, 0.06); c.fill();
    gkTone(c, (c) => { c.moveTo(-0.6, 0.92); c.lineTo(-0.62, 0); c.quadraticCurveTo(-0.62, -1.02, 0, -1.08); c.quadraticCurveTo(0.62, -1.02, 0.62, 0); c.lineTo(0.6, 0.92); c.quadraticCurveTo(0.42, 0.8, 0.3, 0.94); c.quadraticCurveTo(0.14, 0.8, 0, 0.94); c.quadraticCurveTo(-0.14, 0.8, -0.3, 0.94); c.quadraticCurveTo(-0.42, 0.8, -0.6, 0.92); c.closePath(); }, '#4a3488', '#281a50', lw, { x: -0.2, y: -0.1, rx: 0.6, ry: 1.2, hx: -0.3, hy: -0.84, hw: 0.2, hh: 0.1 });
    gkEll(c, 0, -0.42, 0.41, 0.33, 0, '#120a22', lw * 0.8);
    gkEyes(c, 'mender', 1.1);
    c.strokeStyle = '#7dffb0'; c.lineWidth = lw * 0.7; c.lineCap = 'round'; circ(c, 0, 0.36, 0.25); c.stroke(); c.beginPath(); c.moveTo(-0.25, 0.36); c.lineTo(0.25, 0.36); c.moveTo(0, 0.11); c.lineTo(0, 0.61); c.stroke();
    gkLimb(c, '#4a3488', [[0.44, 0.0], [0.7, 0.14], [0.8, 0.02]], 0.12, lw);
  },
  // Rootworm: four fat rings out of a mound of earth, with a round toothy mouth on top
  rootworm(c) {
    const lw = gkLw('rootworm'); shade(c, 0, 0.98, 0.95, 0.18);
    for (const [x, y, r, col] of [[0, 0.52, 0.54, '#6a48a6'], [0.05, 0.1, 0.5, '#7a56b8'], [-0.03, -0.3, 0.46, '#6a48a6']]) { gkTone(c, (c) => c.arc(x, y, r, 0, TAU), col, '#42287a', lw, { x: x - 0.1, y: y - 0.14, rx: r * 0.95, ry: r * 0.8, hi: 0 }); }
    gkEll(c, 0, 0.88, 0.92, 0.24, 0, '#7a5638', lw); for (const [x, y, r] of [[-0.7, 0.8, 0.12], [0.62, 0.78, 0.1], [0.2, 0.96, 0.09], [-0.3, 0.98, 0.08]]) gkCirc(c, x, y, r, '#a87a50', lw * 0.6);
    gkTone(c, (c) => c.arc(0, -0.62, 0.47, 0, TAU), '#8a66c8', '#4a2f86', lw, { x: -0.08, y: -0.74, rx: 0.44, ry: 0.36, hx: -0.2, hy: -0.84, hw: 0.16, hh: 0.08 });
    gkEll(c, 0, -1.02, 0.3, 0.13, 0, '#1a0c22', lw * 0.8); for (let i = -2; i <= 2; i++) gkTri(c, i * 0.11 - 0.05, -1.1, i * 0.11, -0.96, i * 0.11 + 0.05, -1.1, '#ffffff', lw * 0.35);
    gkEyes(c, 'rootworm', 1.2);
  },
});
