// ---------- the eight bosses in the ink style (Dec 11, 2026) ----------
// Same sizes, frames and eye positions as before (see 03y_inkgloom.js for the helpers and the rules).
Object.assign(ENEMY_DRAW, {
  // The Old Hollow: a great stump with branch arms, heavy brows and wooden teeth
  hollow(c) {
    const lw = gkLw('hollow'); shade(c, 0, 0.92, 1.1, 0.2);
    for (const s of [-1, 1]) { gkLimb(c, '#6a4a30', [[s * 0.7, -0.1], [s * 1.25, -0.28], [s * 1.32, -0.86]], 0.17, lw); gkLimb(c, '#6a4a30', [[s * 1.24, -0.52], [s * 1.5, -0.62]], 0.09, lw); gkLimb(c, '#6a4a30', [[s * 1.3, -0.8], [s * 1.12, -1.02]], 0.08, lw); }
    c.beginPath(); c.moveTo(1.32, -0.86); c.quadraticCurveTo(1.62, -1.12, 1.6, -0.8); c.quadraticCurveTo(1.46, -0.78, 1.32, -0.86); gkInk(c, '#8ad86a', lw * 0.8);
    gkTri(c, -0.8, 0.52, -1.3, 0.98, -0.44, 0.88, '#4f3726', lw); gkTri(c, 0.8, 0.52, 1.34, 0.99, 0.44, 0.88, '#3e2a1c', lw); gkTri(c, -0.22, 0.8, 0, 1.1, 0.22, 0.8, '#4f3726', lw);
    gkTone(c, (c) => { c.moveTo(-0.43, -0.75); c.arcTo(0.78, -0.75, 0.78, 0.9, 0.35); c.arcTo(0.78, 0.9, -0.78, 0.9, 0.35); c.arcTo(-0.78, 0.9, -0.78, -0.75, 0.35); c.arcTo(-0.78, -0.75, 0.78, -0.75, 0.35); c.closePath(); }, '#84603e', '#4f3726', lw, { x: -0.28, y: 0.1, rx: 0.7, ry: 1.3, hi: 0, inner: (c) => { c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = lw * 0.6; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.28, -0.44); c.quadraticCurveTo(i * 0.28 - 0.05, 0.2, i * 0.27, 0.9); c.stroke(); } } });
    gkEll(c, 0, -0.75, 0.78, 0.28, 0, '#d4aa78', lw); c.strokeStyle = 'rgba(42,22,48,.45)'; c.lineWidth = lw * 0.6; ell(c, 0, -0.75, 0.5, 0.18); c.stroke(); ell(c, 0, -0.75, 0.24, 0.08); c.stroke();
    gkEll(c, -0.42, -0.86, 0.36, 0.14, -0.08, '#6aa858', lw * 0.8); gkEll(c, 0.36, -0.82, 0.25, 0.1, 0.1, '#6aa858', lw * 0.8);
    gkLine(c, [[0.08, -0.8], [0.1, -1.12]], lw); c.beginPath(); c.moveTo(0.1, -1.12); c.quadraticCurveTo(0.4, -1.42, 0.5, -1.1); c.quadraticCurveTo(0.28, -1.04, 0.1, -1.12); gkInk(c, '#8ad86a', lw * 0.8); c.beginPath(); c.moveTo(0.1, -1.04); c.quadraticCurveTo(-0.14, -1.3, -0.24, -1.06); c.quadraticCurveTo(-0.06, -1.0, 0.1, -1.04); gkInk(c, '#6aa858', lw * 0.8);
    gkEyes(c, 'hollow', 1.45);
    c.beginPath(); c.moveTo(-0.58, -0.42); c.lineTo(-0.1, -0.3); c.lineTo(-0.14, -0.2); c.lineTo(-0.6, -0.28); c.closePath(); gkInk(c, '#523826', lw * 0.8); c.beginPath(); c.moveTo(0.58, -0.42); c.lineTo(0.1, -0.3); c.lineTo(0.14, -0.2); c.lineTo(0.6, -0.28); c.closePath(); gkInk(c, '#523826', lw * 0.8);
    c.beginPath(); c.moveTo(-0.36, 0.28); c.quadraticCurveTo(0, 0.14, 0.36, 0.28); c.quadraticCurveTo(0.22, 0.64, 0, 0.66); c.quadraticCurveTo(-0.22, 0.64, -0.36, 0.28); gkInk(c, '#1a0f08', lw);
    gkTri(c, -0.2, 0.25, -0.12, 0.42, -0.04, 0.22, '#e6d0a8', lw * 0.6); gkTri(c, 0.06, 0.22, 0.14, 0.42, 0.22, 0.25, '#e6d0a8', lw * 0.6);
    gkLine(c, [[-0.92, 0.36], [-0.92, 0.2]], lw * 1.6, '#efe2cc'); c.beginPath(); c.moveTo(-1.08, 0.22); c.quadraticCurveTo(-0.92, 0.0, -0.76, 0.22); c.closePath(); gkInk(c, '#cf5660', lw * 0.8);
  },
  // The Mire Toad: warty, mossy, pale-bellied; its second frame is the leap
  toad(c, f) {
    const lw = gkLw('toad'), leap = f === 1;
    shade(c, 0, 0.95, leap ? 0.8 : 1.15, 0.2);
    c.save();
    if (leap) { gkLimb(c, '#56682e', [[-0.6, 0.5], [-1.04, 0.62], [-1.3, 1.0]], 0.24, lw); gkEll(c, -1.36, 1.06, 0.22, 0.1, 0.5, '#56682e', lw); gkLimb(c, '#56682e', [[0.5, 0.6], [0.86, 0.98], [1.16, 0.8]], 0.16, lw); gkEll(c, 1.2, 0.78, 0.16, 0.08, -0.4, '#56682e', lw); }
    else { gkTone(c, (c) => c.ellipse(-0.62, 0.62, 0.52, 0.32, -0.2, 0, TAU), '#6f8240', '#44542a', lw, { x: -0.7, y: 0.5, rx: 0.5, ry: 0.26, hi: 0 }); gkEll(c, -0.42, 0.9, 0.36, 0.1, 0, '#56682e', lw); }
    gkCirc(c, 0.12, -0.56, 0.22, '#6f8240', lw); gkCirc(c, 0.48, -0.5, 0.21, '#6f8240', lw);
    gkTone(c, (c) => { c.moveTo(-0.98, 0.72); c.bezierCurveTo(-1.18, -0.1, -0.62, -0.74, 0.1, -0.7); c.bezierCurveTo(0.72, -0.68, 1.12, -0.3, 1.06, 0.16); c.quadraticCurveTo(1.02, 0.62, 0.5, 0.8); c.quadraticCurveTo(-0.3, 0.9, -0.98, 0.72); c.closePath(); }, '#7a8e44', '#4a5a2c', lw, { x: -0.1, y: -0.32, rx: 1.2, ry: 0.72, hx: -0.4, hy: -0.44, inner: (c) => { c.fillStyle = '#ded6a2'; c.beginPath(); c.ellipse(0.4, 0.6, 0.6, 0.34, -0.1, 0, TAU); c.fill(); } });
    for (const [x, y, r] of [[-0.6, -0.2, 0.1], [-0.3, -0.42, 0.08], [-0.76, 0.2, 0.08], [-0.2, -0.08, 0.07], [0.1, -0.24, 0.06]]) gkCirc(c, x, y, r, '#a4b860', lw * 0.6);
    gkEll(c, -0.42, -0.6, 0.26, 0.1, -0.4, '#6aa858', lw * 0.8);
    gkEyes(c, 'toad', 1.3);
    c.strokeStyle = GK; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.16, 0.04); c.quadraticCurveTo(0.7, 0.26, 1.06, 0.02); c.stroke(); gkLine(c, [[0.16, 0.04], [0.1, -0.04]], lw);
    c.fillStyle = GK; circ(c, 0.86, -0.22, 0.03); c.fill(); circ(c, 0.96, -0.2, 0.03); c.fill();
    if (!leap) { gkLimb(c, '#56682e', [[0.5, 0.56], [0.62, 0.86]], 0.16, lw); gkEll(c, 0.7, 0.9, 0.26, 0.09, 0, '#56682e', lw); }
    c.restore();
  },
  // The Lantern Thief: a ragged blue cloak, a sack of what it took, and a stolen lantern swinging from its hand
  thief(c, f) {
    const lw = gkLw('thief'), o = f ? 0.07 : -0.07; shade(c, 0, 1.0, 0.7, 0.16);
    gkTone(c, (c) => c.arc(-0.72, -0.08, 0.36, 0, TAU), '#9a7850', '#6a4c30', lw, { x: -0.8, y: -0.18, rx: 0.32, ry: 0.28, hi: 0 }); gkLine(c, [[-0.5, -0.36], [-0.36, -0.5]], lw * 1.4); gkTri(c, -0.92, -0.02, -0.72, 0.06, -0.86, 0.2, '#c8a878', lw * 0.6);
    gkTone(c, (c) => { c.moveTo(-0.62, 0.84 + o); c.quadraticCurveTo(-0.88, 0, -0.5, -0.7); c.quadraticCurveTo(-0.1, -1.16, 0.5, -0.86); c.quadraticCurveTo(0.86, -0.6, 0.8, -0.1); c.quadraticCurveTo(0.76, 0.5, 0.52, 0.9 - o); c.lineTo(0.3, 0.62); c.lineTo(0.1, 0.96 + o); c.lineTo(-0.14, 0.64); c.lineTo(-0.36, 0.98 - o); c.closePath(); }, '#3c5490', '#1e2a52', lw, { x: -0.1, y: -0.3, rx: 0.9, ry: 0.9, hx: -0.2, hy: -0.76, hw: 0.26, hh: 0.12 });
    gkEll(c, 0.34, -0.36, 0.37, 0.31, 0.1, '#0c1024', lw * 0.8);
    gkEyes(c, 'thief', 1.15);
    gkLimb(c, '#3c5490', [[0.46, 0.12], [0.8, 0.14], [1.0, 0.3 + o]], 0.13, lw);
    gkLine(c, [[1.0, 0.34 + o], [1.0, 0.5 + o]], lw * 0.8);
    c.fillStyle = 'rgba(255,226,138,.3)'; circ(c, 1.0, 0.66 + o, 0.34); c.fill();
    c.beginPath(); c.rect(0.9, 0.54 + o, 0.2, 0.26); gkInk(c, '#ffe28a', lw * 0.8); gkTri(c, 0.86, 0.54 + o, 1.0, 0.44 + o, 1.14, 0.54 + o, '#6a4c30', lw * 0.7); c.fillStyle = '#ffffff'; circ(c, 1.0, 0.68 + o, 0.05); c.fill();
  },
  // The Gloomcap Elder: a huge spotted purple cap, a pale stalk bearded with gills, small mushrooms growing on its head
  elder(c) {
    const lw = gkLw('elder'); shade(c, 0, 0.98, 0.95, 0.2);
    gkEll(c, -0.3, 0.94, 0.26, 0.1, 0, '#a49a8a', lw); gkEll(c, 0.3, 0.94, 0.26, 0.1, 0, '#a49a8a', lw);
    gkTone(c, (c) => { c.moveTo(-0.12, -0.05); c.arcTo(0.44, -0.05, 0.44, 0.94, 0.3); c.arcTo(0.44, 0.94, -0.44, 0.94, 0.3); c.arcTo(-0.44, 0.94, -0.44, -0.05, 0.3); c.arcTo(-0.44, -0.05, 0.44, -0.05, 0.3); c.closePath(); }, '#e0d8c8', '#a49a8a', lw, { x: -0.14, y: 0.4, rx: 0.46, ry: 0.8, hi: 0 });
    c.strokeStyle = '#8aa070'; c.lineWidth = lw * 0.9; c.lineCap = 'round'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.15, 0.5); c.quadraticCurveTo(i * 0.15 + 0.05, 0.56, i * 0.16 - 0.02, 0.82 - Math.abs(i) * 0.06); c.stroke(); }
    gkEyes(c, 'elder', 1.4);
    c.strokeStyle = GK; c.lineWidth = lw * 0.9; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0.42, 0.12, Math.PI + 0.4, TAU - 0.4); c.stroke();
    c.save(); c.translate(0, -0.2);
    c.fillStyle = '#efe2cc'; c.beginPath(); c.moveTo(-1.02, -0.04); for (let i = 0; i < 8; i++) c.quadraticCurveTo(-1.02 + (i + 0.5) * 0.255, 0.3, -1.02 + (i + 1) * 0.255, 0.04); c.closePath(); c.fill(); c.strokeStyle = GK; c.lineWidth = lw * 0.7; c.stroke();
    gkTone(c, (c) => { c.moveTo(-1.16, -0.02); c.bezierCurveTo(-1.16, -1.32, 1.16, -1.32, 1.16, -0.02); c.quadraticCurveTo(0, 0.2, -1.16, -0.02); c.closePath(); }, '#8656c8', '#4a2a86', lw, { y: -0.86, rx: 1.26, ry: 0.74, hx: -0.5, hy: -0.9, hw: 0.34, hh: 0.14 });
    for (const [x, y, r] of [[-0.6, -0.5, 0.16], [0.1, -0.78, 0.14], [0.66, -0.4, 0.15], [-0.14, -0.3, 0.1], [0.36, -0.14, 0.09], [-0.9, -0.14, 0.09]]) gkCirc(c, x, y, r, '#efe4ff', lw * 0.6);
    gkEll(c, -0.82, -0.56, 0.2, 0.08, -0.6, '#6aa858', lw * 0.7); gkEll(c, 0.92, -0.2, 0.16, 0.07, 0.5, '#6aa858', lw * 0.7);
    for (const [x, y, k] of [[0.42, -0.98, 1], [0.2, -1.04, 0.7]]) { gkLine(c, [[x, y + 0.02], [x, y - 0.16 * k]], lw * 1.5, '#efe2cc'); c.beginPath(); c.moveTo(x - 0.14 * k, y - 0.14 * k); c.quadraticCurveTo(x, y - 0.4 * k, x + 0.14 * k, y - 0.14 * k); c.closePath(); gkInk(c, '#c49aff', lw * 0.7); }
    c.restore();
  },
  // The Gloom Mother: the Gloomling grown vast, crowned with spikes, three eyes and a wide fanged smile
  mother(c) {
    const lw = gkLw('mother'); c.fillStyle = 'rgba(20,8,30,.35)'; ell(c, 0, 0.95, 1.1, 0.2); c.fill();
    for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3; gkTri(c, x - 0.14, -0.66, x + (i - 2) * 0.12, -1.28 - (i === 2 ? 0.22 : 0) + Math.abs(i - 2) * 0.1, x + 0.14, -0.66, i % 2 ? '#3e2866' : '#2e1c50', lw); }
    gkTone(c, (c) => { c.moveTo(-1, 0.1); c.bezierCurveTo(-1.05, -1.15, 1.05, -1.15, 1, 0.1); for (let i = 0; i < 6; i++) { const x0 = 1 - i * (2 / 6), x1 = x0 - 1 / 6, x2 = x0 - 2 / 6; c.quadraticCurveTo(x0 - 0.02, 1.0 + (i % 2) * 0.14, x1, 0.82); c.quadraticCurveTo(x1, 0.95, x2, 0.8); } c.closePath(); }, '#6a48a0', '#30204e', lw, { y: -0.4, rx: 1.2, ry: 1.0, hx: -0.42, hy: -0.6, hw: 0.36, hh: 0.16 });
    c.fillStyle = 'rgba(255,79,160,.3)'; ell(c, -0.7, 0.22, 0.16, 0.08); c.fill(); ell(c, 0.7, 0.22, 0.16, 0.08); c.fill();
    gkEyes(c, 'mother', 1.4);
    c.beginPath(); c.moveTo(-0.4, 0.3); c.quadraticCurveTo(0, 0.66, 0.4, 0.3); c.quadraticCurveTo(0, 0.44, -0.4, 0.3); gkInk(c, '#140a1e', lw);
    gkTri(c, -0.22, 0.38, -0.15, 0.54, -0.08, 0.4, '#ffffff', lw * 0.5); gkTri(c, 0.08, 0.4, 0.15, 0.54, 0.22, 0.38, '#ffffff', lw * 0.5);
    for (const [x, y] of [[0.74, 0.96], [-0.5, 1.0]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 0.07, y + 0.2, x, y + 0.28); c.quadraticCurveTo(x - 0.07, y + 0.2, x, y); c.fillStyle = '#30204e'; c.fill(); }
  },
  // The Bramble Wyrm: a thorn-backed green maw on stubby legs
  wyrm(c) {
    const lw = gkLw('wyrm'); shade(c, 0, 0.92, 1.1, 0.2);
    for (const x of [-0.6, -0.1, 0.4]) gkLimb(c, '#2e5028', [[x, 0.5], [x + 0.06, 0.86]], 0.17, lw);
    gkTri(c, -1.0, 0.0, -1.5, 0.24, -1.0, 0.36, '#2e5028', lw);
    gkTone(c, (c) => c.ellipse(-0.2, 0.12, 0.98, 0.58, 0, 0, TAU), '#58904a', '#2e5028', lw, { x: -0.3, y: -0.16, rx: 1.0, ry: 0.5, hx: -0.5, hy: -0.16, hw: 0.34, hh: 0.1, inner: (c) => { c.strokeStyle = 'rgba(42,22,48,.4)'; c.lineWidth = lw * 0.7; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-0.9 + i * 0.26, 0.9, 0.9, -1.9, -1.25); c.stroke(); } } });
    for (let i = 0; i < 7; i++) { const x = -0.98 + i * 0.22, top = -0.34 + Math.abs(i - 3) * 0.05; gkTri(c, x - 0.1, top + 0.1, x - 0.04, top - 0.42 - (i % 2) * 0.1, x + 0.12, top + 0.1, i % 2 ? '#2e5028' : '#3e6a34', lw); }
    gkTone(c, (c) => { c.moveTo(0.16, -0.32); c.quadraticCurveTo(0.5, -0.68, 0.98, -0.4); c.quadraticCurveTo(1.3, -0.3, 1.34, -0.08); c.lineTo(0.5, 0.06); c.quadraticCurveTo(0.2, 0.04, 0.16, -0.32); c.closePath(); }, '#6aa858', '#3e6a34', lw, { x: 0.6, y: -0.44, rx: 0.7, ry: 0.3, hi: 0 });
    c.beginPath(); c.moveTo(0.44, 0.06); c.lineTo(1.3, -0.04); c.lineTo(1.2, 0.4); c.quadraticCurveTo(0.8, 0.56, 0.42, 0.44); c.closePath(); gkInk(c, '#1a0c16', lw);
    c.beginPath(); c.moveTo(0.42, 0.44); c.quadraticCurveTo(0.8, 0.56, 1.2, 0.4); c.quadraticCurveTo(0.84, 0.74, 0.36, 0.56); c.closePath(); gkInk(c, '#4a7a3e', lw);
    for (let i = 0; i < 5; i++) { const x = 0.54 + i * 0.16; gkTri(c, x - 0.06, 0.05 - i * 0.02, x, 0.22 - i * 0.02, x + 0.06, 0.04 - i * 0.02, '#ffffff', lw * 0.45); if (i < 4) gkTri(c, x + 0.02, 0.46 - i * 0.012, x + 0.08, 0.3, x + 0.14, 0.45 - i * 0.012, '#ffffff', lw * 0.45); }
    gkEyes(c, 'wyrm', 1.3); gkLine(c, [[0.26, -0.52], [0.84, -0.42]], lw * 1.5);
    c.fillStyle = GK; circ(c, 1.2, -0.2, 0.035); c.fill();
  },
  // The Moonless Eye: a dark orb that is almost all eye, lashed with spikes, trailing tentacles that sway
  eye(c, f) {
    const lw = gkLw('eye'), sg = f ? 1 : -1;
    for (let i = 0; i < 5; i++) { const x = -0.56 + i * 0.28, sw = sg * (i % 2 ? 0.16 : -0.12); gkLimb(c, i % 2 ? '#30204e' : '#3e2866', [[x, 0.7], [x + sw, 1.1], [x - sw * 0.6, 1.46]], 0.13, lw); }
    for (let i = 0; i < 9; i++) { const a = -2.75 + i * 0.3, r0 = 0.9, r1 = 1.2 + (i % 2) * 0.12, sw = sg * 0.03; gkTri(c, Math.cos(a - 0.11) * r0, Math.sin(a - 0.11) * r0, Math.cos(a + sw) * r1, Math.sin(a + sw) * r1, Math.cos(a + 0.11) * r0, Math.sin(a + 0.11) * r0, '#30204e', lw); }
    gkTone(c, (c) => c.arc(0, 0, 0.95, 0, TAU), '#4a2f80', '#221440', lw, { y: -0.36, rx: 1.1, ry: 0.86, hx: -0.5, hy: -0.64 });
    gkTone(c, (c) => c.ellipse(0, -0.12, 0.62, 0.43, 0, 0, TAU), '#f6f2ff', '#d0c4ee', lw * 1.2, { x: -0.06, y: -0.18, rx: 0.6, ry: 0.36, hi: 0, inner: (c) => { c.strokeStyle = 'rgba(255,120,170,.6)'; c.lineWidth = lw * 0.5; c.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[-0.6, -0.1, -0.4, -0.16], [-0.56, 0.02, -0.38, -0.04], [0.6, -0.14, 0.42, -0.18], [0.56, 0.0, 0.4, -0.06]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } } });
    gkCirc(c, 0, -0.12, 0.3, '#8cc8f0', lw * 0.9); gkEll(c, 0, -0.12, 0.075, 0.25, 0, '#140a1e', lw * 0.4);
    c.fillStyle = '#ffffff'; circ(c, -0.12, -0.24, 0.07); c.fill();
    c.strokeStyle = '#30204e'; c.lineWidth = lw * 1.6; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, -0.12, 0.66, 0.47, 0, Math.PI + 0.25, TAU - 0.25); c.stroke();
  },
  // The Withering Queen: a great pale moth, wings ragged at the edges and marked with a false eye each
  blight(c, f) {
    const lw = gkLw('blight'), up = f === 0;
    c.fillStyle = 'rgba(20,8,30,.3)'; ell(c, 0, 1.25, 0.8, 0.16); c.fill();
    const wing = (x, y, rx, ry, rot, sx, sy) => { gkTone(c, (c) => c.ellipse(x, y, rx, ry, rot, 0, TAU), '#bcd09c', '#7f9668', lw, { x: x - rx * 0.1, y: y - ry * 0.2, rx: rx * 0.95, ry: ry * 0.8, rot, hi: 0, inner: (c) => { c.strokeStyle = 'rgba(42,22,48,.3)'; c.lineWidth = lw * 0.6; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(0.3, -0.1); c.lineTo(x + Math.cos(rot + i * 0.5) * rx * (x < 0.3 ? -1 : 1), y + Math.sin(rot + i * 0.5) * ry * (x < 0.3 ? -1 : 1) + i * ry * 0.3); c.stroke(); } } });
      const m = Math.min(rx, ry); gkCirc(c, sx, sy, m * 0.3, '#f0f6d8', lw * 0.7); c.fillStyle = '#7f9668'; circ(c, sx + m * 0.1, sy - m * 0.06, m * 0.22); c.fill(); };
    if (up) { wing(-0.42, -0.74, 0.4, 0.82, -0.3, -0.5, -1.0); wing(0.36, -0.8, 0.38, 0.8, 0.32, 0.5, -1.06); gkEll(c, 0.02, 0.36, 0.3, 0.44, 0.2, '#93a878', lw); }
    else { gkEll(c, -0.5, 0.36, 0.46, 0.3, 0.5, '#93a878', lw); gkEll(c, 0.92, 0.3, 0.36, 0.26, -0.5, '#93a878', lw); wing(-0.78, -0.2, 0.8, 0.44, 0.14, -1.06, -0.26); wing(1.0, -0.26, 0.62, 0.38, -0.22, 1.2, -0.34); }
    c.save(); c.translate(-0.2, 0.42); c.rotate(0.5); gkTone(c, (c) => c.ellipse(0, 0, 0.26, 0.46, 0, 0, TAU), '#5a4478', '#34264e', lw, { x: -0.06, y: -0.1, rx: 0.24, ry: 0.4, hi: 0 }); for (let i = -1; i <= 2; i++) gkLine(c, [[-0.22, i * 0.17], [0.22, i * 0.17]], lw * 0.6); c.restore();
    gkTone(c, (c) => c.arc(0.3, -0.1, 0.32, 0, TAU), '#6a528c', '#3e2c5c', lw, { x: 0.24, y: -0.2, rx: 0.3, ry: 0.26, hi: 0 });
    for (let i = -2; i <= 2; i++) gkCirc(c, 0.28 + i * 0.13, 0.16 - Math.abs(i) * 0.04, 0.09, '#e0e8c8', lw * 0.5);
    for (const [bx, tx, ty] of [[0.36, 0.06, -1.0], [0.52, 0.5, -0.98]]) { gkLine(c, [[bx, -0.52], [(bx + tx) / 2 + 0.1, -0.84], [tx, ty]], lw * 0.8); for (let i = 1; i <= 3; i++) { const u = i / 4, px = bx + (tx - bx) * u + 0.06, py = -0.52 + (ty + 0.52) * u; gkLine(c, [[px, py], [px - 0.1, py - 0.03]], lw * 0.5); gkLine(c, [[px, py], [px + 0.09, py - 0.06]], lw * 0.5); } }
    gkCirc(c, 0.45, -0.32, 0.25, '#4a3868', lw);
    gkEyes(c, 'blight', 1.3);
  },
});
