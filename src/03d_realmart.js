// ---- art for the Glowcap Hollows: giant mushrooms, the Mushfolk and the Hollows' own creatures ----
// mushroom "trees" in each essence's colours: a cluster at tier 1, a big cap at tier 2, a giant glowing one at tier 3
const SHROOM_PAL = {
  bloom: { cap: '#e86aa8', dark: '#a8407a', spot: '#ffe0f0', gill: '#ffd0e6' },
  glow: { cap: '#4fb8d8', dark: '#2a7a9a', spot: '#dffcff', gill: '#9ff0ff' },
  thorn: { cap: '#d8504a', dark: '#90302c', spot: '#fff0e0', gill: '#ffb0a0' },
  spore: { cap: '#e8b23a', dark: '#a8742a', spot: '#fff6d0', gill: '#ffe28a' },
  root: { cap: '#8a5ab8', dark: '#5a3a80', spot: '#efe0ff', gill: '#c8a8ff' },
};
function giantCap(c, x, y, h, w, P, glow) {
  // a curved stalk with a skirt, a wide domed cap, glowing gills underneath, spots on top
  c.fillStyle = '#efe2cf'; c.beginPath(); c.moveTo(x - w * 0.1, y); c.quadraticCurveTo(x - w * 0.16, y - h * 0.5, x - w * 0.07, y - h); c.lineTo(x + w * 0.07, y - h); c.quadraticCurveTo(x + w * 0.02, y - h * 0.5, x + w * 0.12, y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.moveTo(x + w * 0.02, y); c.quadraticCurveTo(x, y - h * 0.5, x + w * 0.05, y - h); c.lineTo(x + w * 0.07, y - h); c.quadraticCurveTo(x + w * 0.02, y - h * 0.5, x + w * 0.12, y); c.closePath(); c.fill();
  c.fillStyle = '#f7efe2'; ell(c, x - w * 0.01, y - h * 0.62, w * 0.13, w * 0.035); c.fill();
  c.fillStyle = glow ? P.gill : P.dark; ell(c, x, y - h + w * 0.02, w * 0.5, w * 0.1); c.fill();
  if (glow) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.8; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x, y - h + w * 0.03); c.lineTo(x + i * w * 0.11, y - h + w * 0.08); c.stroke(); } }
  c.fillStyle = P.cap; c.beginPath(); c.moveTo(x - w * 0.52, y - h + w * 0.02); c.bezierCurveTo(x - w * 0.55, y - h - w * 0.55, x + w * 0.55, y - h - w * 0.55, x + w * 0.52, y - h + w * 0.02); c.quadraticCurveTo(x, y - h + w * 0.12, x - w * 0.52, y - h + w * 0.02); c.fill();
  c.fillStyle = P.dark; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(x + w * 0.1, y - h - w * 0.38); c.bezierCurveTo(x + w * 0.45, y - h - w * 0.3, x + w * 0.52, y - h - w * 0.05, x + w * 0.52, y - h + w * 0.02); c.quadraticCurveTo(x + w * 0.3, y - h + w * 0.08, x + w * 0.1, y - h + w * 0.08); c.fill(); c.globalAlpha = 1;
  c.fillStyle = P.spot;
  for (const [sx, sy, r] of [[-0.24, -0.26, 0.08], [0.08, -0.36, 0.065], [0.3, -0.16, 0.07], [-0.4, -0.06, 0.05], [0.12, -0.12, 0.045], [-0.08, -0.12, 0.04]]) { circ(c, x + sx * w, y - h + sy * w, r * w); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.25)'; ell(c, x - w * 0.24, y - h - w * 0.3, w * 0.14, w * 0.05, -0.4); c.fill();
}
for (const e of ['bloom', 'glow', 'thorn', 'spore', 'root']) {
  const P = SHROOM_PAL[e];
  PLANT_DRAW['m_' + e + '1'] = [30, 28, (c) => {
    mushroom(c, -6, 0, 9, 10, P.cap, P.spot); mushroom(c, 5, 0, 13, 13, P.cap, P.spot); mushroom(c, 0, 2, 6, 8, P.dark, P.spot);
  }];
  PLANT_DRAW['m_' + e + '2'] = [60, 70, (c) => {
    mushroom(c, -18, 0, 12, 13, P.dark, P.spot); mushroom(c, 18, 2, 9, 11, P.cap, P.spot);
    giantCap(c, 0, 0, 38, 44, P, false);
    if (e === 'thorn') { c.strokeStyle = '#3a2a24'; c.lineWidth = 1.4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 6, -4); c.quadraticCurveTo(s * 12, -14, s * 8, -22); c.stroke(); } }
  }];
  PLANT_DRAW['m_' + e + '3'] = [104, 124, (c) => {
    mushroom(c, -36, 0, 16, 18, P.cap, P.spot); mushroom(c, 34, 2, 12, 15, P.dark, P.spot); mushroom(c, -24, 4, 8, 10, P.cap, P.spot);
    giantCap(c, 0, 0, 70, 84, P, true);
    // spores drifting down from the glowing gills
    c.fillStyle = P.gill; for (const [x, y] of [[-20, -44], [12, -38], [26, -50], [-8, -30], [32, -28]]) { circ(c, x, y, 1.5); c.fill(); }
    if (e === 'root') { c.strokeStyle = '#5a9a4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -20); c.bezierCurveTo(-16, -30, 4, -44, -4, -58); c.stroke(); }
    if (e === 'bloom') for (const [x, y] of [[-26, -84], [18, -92], [34, -76]]) flower(c, x, y, 3, '#fff0f8', '#ffe28a');
  }];
}

// the Hollows' own creatures (they face right, base at 0,0)
Object.assign(WILD_BOX, { toadlet: [24, 24], moth: [26, 22], hedgehog: [26, 18], piglet: [26, 20], tortoise: [30, 22] });
Object.assign(WILD_DRAW, {
  toadlet(c) {
    shade(c, 0, 0, 8, 2);
    c.fillStyle = '#6aa84a'; ell(c, -1, -4.5, 7.5, 4.6); c.fill();
    c.fillStyle = '#5a9a3e'; ell(c, -6.5, -2, 3, 2); c.fill(); ell(c, 4.6, -1.6, 2.6, 1.8); c.fill();
    c.fillStyle = '#d8f0b8'; ell(c, 1, -3, 5, 2.4); c.fill();
    c.fillStyle = '#7ab85a'; circ(c, 4.4, -7.6, 3.2); c.fill(); circ(c, 1, -8, 2.2); c.fill();
    c.fillStyle = '#fff'; circ(c, 5, -9.2, 1.7); c.fill(); circ(c, 1.6, -9.6, 1.5); c.fill();
    c.fillStyle = '#1a1a1a'; circ(c, 5.5, -9.2, 0.9); c.fill(); circ(c, 2.1, -9.6, 0.8); c.fill();
    mushroom(c, -1, -9.5, 2.2, 11, '#e8504a', '#fff');
  },
  moth(c) {
    shade(c, 0, 0, 6, 1.6);
    const wing = (s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(-11 * s, -19, -13 * s, -8, -9 * s, -4); c.quadraticCurveTo(-5 * s, -5, 0, -8); c.fill(); };
    wing(1, '#ffe8a8'); wing(-1, '#ffe8a8');
    c.fillStyle = '#ffd36b'; circ(c, -7, -11, 2.2); c.fill(); circ(c, 7, -11, 2.2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; circ(c, -7.4, -11.5, 0.9); c.fill(); circ(c, 6.6, -11.5, 0.9); c.fill();
    c.fillStyle = '#c8a070'; ell(c, 0, -7, 2, 5); c.fill();
    c.fillStyle = '#f4ead8'; circ(c, 0, -12.5, 2.2); c.fill();
    c.strokeStyle = '#8a6a40'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-0.6, -14); c.quadraticCurveTo(-3, -18, -4.5, -17.5); c.moveTo(0.6, -14); c.quadraticCurveTo(3, -18, 4.5, -17.5); c.stroke();
    c.fillStyle = '#2a1a1a'; circ(c, -0.8, -12.8, 0.55); c.fill(); circ(c, 0.8, -12.8, 0.55); c.fill();
  },
  hedgehog(c) {
    shade(c, 0, 0, 9, 2);
    c.fillStyle = '#7a5a40'; ell(c, -1.5, -5, 9, 5); c.fill();
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.13), x = -1.5 + Math.cos(a) * 8, y = -5 + Math.sin(a) * 5; mushroom(c, x, y + 1, 3, 3.6, i % 2 ? '#e8504a' : '#d8a040', '#fff'); }
    c.fillStyle = '#e8d0b0'; ell(c, 6, -3.6, 4, 3); c.fill();
    c.fillStyle = '#2a1a1a'; circ(c, 9.6, -3.8, 1); c.fill(); circ(c, 6.6, -4.8, 0.8); c.fill();
    c.fillStyle = '#ff9cb0'; circ(c, 4.6, -2.8, 0.8); c.fill();
  },
  piglet(c) {
    shade(c, 0, 0, 9, 2);
    c.fillStyle = '#e89aa8'; for (const x of [-5, -1, 3.5, 6.5]) c.fillRect(x, -3, 1.8, 3);
    c.fillStyle = '#ffb8c4'; ell(c, -0.5, -7, 8.5, 5.6); c.fill();
    c.fillStyle = '#ffc8d0'; circ(c, 6, -8.4, 4.4); c.fill();
    c.fillStyle = '#f08898'; ell(c, 9.6, -7.6, 2.2, 1.8); c.fill(); c.fillStyle = '#a04858'; circ(c, 9.2, -7.8, 0.5); c.fill(); circ(c, 10.2, -7.4, 0.5); c.fill();
    c.fillStyle = '#e89aa8'; tri(c, 3.6, -12, 5.6, -11.4, 3.4, -15); c.fill(); tri(c, 7, -12.4, 8.8, -11.2, 8.6, -14.6); c.fill();
    c.fillStyle = '#2a1a1a'; circ(c, 7.4, -9.6, 0.9); c.fill();
    c.strokeStyle = '#e89aa8'; c.lineWidth = 1.2; c.beginPath(); c.arc(-9.6, -8, 1.8, 0, Math.PI * 1.6); c.stroke();
    c.fillStyle = '#6a4a3a'; ell(c, -2, -1.4, 6, 1.2); c.fill();
  },
  tortoise(c) {
    shade(c, 0, 0, 11, 2.4);
    c.fillStyle = '#8aa060'; for (const x of [-8, -3, 4, 8]) { ell(c, x, -1.6, 2.2, 1.8); c.fill(); }
    c.fillStyle = '#9ab070'; circ(c, 11, -5, 3.2); c.fill(); c.fillStyle = '#1a1a1a'; circ(c, 12.2, -5.8, 0.75); c.fill();
    c.fillStyle = '#6a5038'; c.beginPath(); c.moveTo(-11, -3); c.bezierCurveTo(-10, -15, 9, -15, 10, -3); c.closePath(); c.fill();
    c.fillStyle = '#5a8a44'; c.beginPath(); c.moveTo(-10, -6); c.bezierCurveTo(-9, -15, 8, -15, 9, -6); c.quadraticCurveTo(0, -9, -10, -6); c.fill();
    c.fillStyle = '#7ab85a'; for (const [x, y] of [[-5, -12], [1, -13.5], [5, -11], [-1, -10]]) { circ(c, x, y, 2); c.fill(); }
    flower(c, -2, -14.5, 1.8, '#ff9cc8', '#ffe28a'); mushroom(c, 5, -11.5, 2.6, 4, '#c8a8ff', '#fff');
  },
});

// the Mushfolk: little mushroom people who come out to help in the Hollows (instead of elves)
function drawMushfolk(c, k) {
  const K = ELF_KINDS[k], P = SHROOM_PAL[k];
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, 7, 2); c.fill();
  // stalk body and little feet
  c.fillStyle = '#d8c8b0'; ell(c, -2.6, -1, 2.4, 1.4); c.fill(); ell(c, 2.6, -1, 2.4, 1.4); c.fill();
  c.fillStyle = '#f1e6d4'; rrect(c, -5, -15, 10, 14, 4); c.fill();
  c.fillStyle = K.hood; rrect(c, -5, -9, 10, 4, 1.5); c.fill();
  // face
  c.fillStyle = '#2a1a1a'; circ(c, -1.8, -12.2, 0.9); c.fill(); circ(c, 2, -12.2, 0.9); c.fill();
  c.fillStyle = '#ff9cb0'; circ(c, -3.2, -11, 0.9); c.fill(); circ(c, 3.4, -11, 0.9); c.fill();
  // arms and a tool of their kind
  c.strokeStyle = '#e8d8c0'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-5, -10); c.lineTo(-8, -6); c.moveTo(5, -10); c.lineTo(8, -7); c.stroke();
  if (k === 'glow') { c.strokeStyle = '#8a6a40'; c.lineWidth = 1.2; c.beginPath(); c.arc(9, -8, 5, -1.2, 1.2); c.stroke(); c.strokeStyle = '#dffcff'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(10.8, -12.6); c.lineTo(10.8, -3.4); c.stroke(); }
  else if (k === 'thorn') { c.strokeStyle = '#6a4a30'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(8, -2); c.lineTo(10, -20); c.stroke(); c.fillStyle = K.col; tri(c, 8.6, -20, 11.6, -20, 10.4, -25); c.fill(); }
  else if (k === 'spore') { c.fillStyle = '#ffe9a8'; circ(c, 9.4, -6.4, 3); c.fill(); c.fillStyle = 'rgba(168,116,42,.5)'; circ(c, 8.6, -7.2, 1); c.fill(); }
  else if (k === 'root') { c.fillStyle = '#8a5a34'; ell(c, 9, -8, 3.4, 5); c.fill(); c.fillStyle = '#a6e36b'; circ(c, 9, -8, 1.6); c.fill(); }
  else { c.strokeStyle = '#5a9a4a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(9, -3); c.lineTo(9, -18); c.stroke(); flower(c, 9, -19, 2.6, '#ffd0e6', '#ffe28a'); }
  // the cap: their hat, and their pride
  c.fillStyle = P.dark; ell(c, 0, -15.5, 10.5, 2.2); c.fill();
  c.fillStyle = P.cap; c.beginPath(); c.moveTo(-11, -15.5); c.bezierCurveTo(-11, -29, 11, -29, 11, -15.5); c.quadraticCurveTo(0, -13.4, -11, -15.5); c.fill();
  c.fillStyle = P.spot; circ(c, -4.4, -22, 1.8); c.fill(); circ(c, 3.6, -24, 1.4); c.fill(); circ(c, 6.6, -19.4, 1.5); c.fill(); circ(c, -7.6, -18, 1.1); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; ell(c, -4, -24.6, 3.4, 1.2, -0.4); c.fill();
}

// withered mushrooms that come back to life as you heal the Hollows
Object.assign(LDECOR_DRAW, {
  deadcap(c) {
    c.fillStyle = 'rgba(0,0,0,.24)'; ell(c, 0, 3, 14, 3.4); c.fill();
    mushroom(c, -6, 3, 9, 10, '#6a6070', '#857a8c', '#8a8090'); mushroom(c, 6, 3, 15, 14, '#5a5262', '#7a7084', '#8a8090');
    c.strokeStyle = '#4a4252'; c.lineWidth = 1; c.beginPath(); c.moveTo(2, -12); c.lineTo(5, -9); c.moveTo(9, -13); c.lineTo(8, -9); c.stroke();
  },
  livecap(c) {
    c.fillStyle = 'rgba(0,0,0,.24)'; ell(c, 0, 3, 14, 3.4); c.fill();
    mushroom(c, -6, 3, 10, 11, '#4fb8d8', '#dffcff'); mushroom(c, 6, 3, 17, 15, '#e86aa8', '#ffe0f0'); mushroom(c, 0, 4, 6, 7, '#e8b23a', '#fff6d0');
  },
});
REVIVE.deadcap = 'livecap';

// the Hollows' keepsake: a cottage in a giant toadstool
PIECE_DRAW.cottage = [140, 140, (c) => {
  c.fillStyle = 'rgba(0,0,0,.26)'; ell(c, 0, 0, 46, 10); c.fill();
  c.fillStyle = '#efe2cf'; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(-34, -30, -24, -58); c.lineTo(24, -58); c.quadraticCurveTo(34, -30, 28, 0); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(20, -30, 14, -58); c.lineTo(24, -58); c.quadraticCurveTo(34, -30, 28, 0); c.closePath(); c.fill();
  // round door, round window, warm light
  c.fillStyle = '#7a5434'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-9, -16); c.arc(0, -16, 9, Math.PI, 0); c.lineTo(9, 0); c.closePath(); c.fill();
  c.strokeStyle = '#5a3a20'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -25); c.lineTo(0, 0); c.stroke();
  c.fillStyle = '#ffd36b'; circ(c, 4, -12, 1.4); c.fill();
  c.fillStyle = '#ffe9a8'; circ(c, 16, -38, 6); c.fill(); c.strokeStyle = '#8a6a40'; c.lineWidth = 1.5; circ(c, 16, -38, 6); c.stroke(); c.beginPath(); c.moveTo(10, -38); c.lineTo(22, -38); c.moveTo(16, -44); c.lineTo(16, -32); c.stroke();
  // the cap roof
  c.fillStyle = '#6a3a8a'; ell(c, 0, -58, 56, 9); c.fill();
  c.fillStyle = '#9a5ac8'; c.beginPath(); c.moveTo(-60, -58); c.bezierCurveTo(-62, -122, 62, -122, 60, -58); c.quadraticCurveTo(0, -48, -60, -58); c.fill();
  c.fillStyle = '#efe0ff'; for (const [x, y, r] of [[-30, -84, 8], [4, -102, 7], [30, -80, 8], [-48, -66, 5], [14, -74, 5], [-12, -72, 4]]) { circ(c, x, y, r); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, -26, -100, 16, 5, -0.4); c.fill();
  // a little chimney with a curl of smoke, and glowcaps at the door
  c.fillStyle = '#8a7a6a'; c.fillRect(30, -112, 8, 16);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(34, -114); c.bezierCurveTo(28, -122, 42, -126, 36, -134); c.stroke();
  mushroom(c, -22, 2, 8, 9, '#4fb8d8', '#dffcff'); mushroom(c, 24, 2, 6, 7, '#e8b23a', '#fff6d0');
}];
ICON_DRAW.land_hollow = (c) => {
  c.fillStyle = '#1c1628'; c.fillRect(-20, -20, 40, 40);
  c.fillStyle = '#3b3344'; c.beginPath(); c.moveTo(-20, 20); c.lineTo(-20, 8); c.quadraticCurveTo(0, 2, 20, 8); c.lineTo(20, 20); c.closePath(); c.fill();
  mushroom(c, -8, 12, 14, 16, '#e86aa8', '#ffe0f0'); mushroom(c, 9, 13, 20, 20, '#4fb8d8', '#dffcff'); mushroom(c, 1, 15, 7, 8, '#e8b23a', '#fff6d0');
  c.fillStyle = '#fff6c0'; for (const [x, y] of [[-14, -14], [12, -16], [0, -10]]) { circ(c, x, y, 1.2); c.fill(); }
};

// ---- the Tangled Faewild: candy-bright, curly, a little upside down ----
const FAE_PAL = {
  bloom: { a: '#ff8ac8', b: '#ffd0ec', c: '#c050a0', s: '#7ac860' }, glow: { a: '#8ad8ff', b: '#e0f8ff', c: '#4a90d0', s: '#6ac0a0' },
  thorn: { a: '#c070ff', b: '#f0d8ff', c: '#7a3ab8', s: '#5aa070' }, spore: { a: '#ffd860', b: '#fff6c8', c: '#d09a30', s: '#8ac050' }, root: { a: '#ff9a70', b: '#ffe0d0', c: '#c05a3a', s: '#6ab060' },
};
function curlStem(c, x, y, h, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - h * 0.3, y - h * 0.35, x + h * 0.3, y - h * 0.6, x, y - h); c.stroke(); }
function bellFlower(c, x, y, r, P) {
  // an upside-down bell bloom with a glowing clapper
  c.fillStyle = P.c; c.beginPath(); c.moveTo(x - r, y + r * 0.9); c.quadraticCurveTo(x - r * 1.05, y - r * 0.7, x, y - r); c.quadraticCurveTo(x + r * 1.05, y - r * 0.7, x + r, y + r * 0.9); c.quadraticCurveTo(x + r * 0.5, y + r * 0.6, x, y + r); c.quadraticCurveTo(x - r * 0.5, y + r * 0.6, x - r, y + r * 0.9); c.fill();
  c.fillStyle = P.a; c.beginPath(); c.moveTo(x - r * 0.8, y + r * 0.7); c.quadraticCurveTo(x - r * 0.8, y - r * 0.6, x, y - r * 0.85); c.quadraticCurveTo(x + r * 0.2, y, x, y + r * 0.8); c.fill();
  c.fillStyle = P.b; circ(c, x, y + r * 1.15, r * 0.22); c.fill();
}
for (const e of Object.keys(FAE_PAL)) {
  const P = FAE_PAL[e];
  PLANT_DRAW['f_' + e + '1'] = [30, 30, (c) => {
    for (const [x, h, r] of [[-7, 14, 4], [5, 20, 5], [0, 9, 3]]) { curlStem(c, x, 0, h, P.s, 1.6); bellFlower(c, x, -h, r, P); }
  }];
  PLANT_DRAW['f_' + e + '2'] = [62, 74, (c) => {
    curlStem(c, -14, 0, 26, P.s, 2); bellFlower(c, -14, -26, 6, P);
    // a curling candy stalk with a big spiral bloom
    curlStem(c, 2, 0, 46, P.s, 4);
    c.fillStyle = P.a; circ(c, 2, -50, 15); c.fill();
    c.strokeStyle = P.b; c.lineWidth = 3; c.beginPath(); for (let t = 0; t < 12; t += 0.25) { const r = t * 1.15, x = 2 + Math.cos(t) * r, y = -50 + Math.sin(t) * r; t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = P.s; leafShape(c, -6, -20, 8, 3, -0.6); leafShape(c, 10, -30, 8, 3, 0.6);
    bellFlower(c, 18, -24, 5, P);
  }];
  PLANT_DRAW['f_' + e + '3'] = [110, 128, (c) => {
    // an upside-down tree: roots in the air holding glowing fruit, a chandelier of blooms hanging below
    c.fillStyle = '#8a6a9a'; c.beginPath(); c.moveTo(-10, 0); c.bezierCurveTo(-24, -30, 18, -50, 2, -80); c.lineTo(14, -80); c.bezierCurveTo(30, -50, -6, -30, 10, 0); c.closePath(); c.fill();
    c.strokeStyle = '#8a6a9a'; c.lineWidth = 4; c.lineCap = 'round';
    for (const [dx, dy] of [[-40, -112], [-18, -122], [16, -122], [42, -108]]) { c.beginPath(); c.moveTo(8, -80); c.quadraticCurveTo(8 + dx * 0.3, -96, 8 + dx, dy); c.stroke(); }
    c.fillStyle = P.b; for (const [x, y] of [[-32, -114], [-10, -124], [24, -124], [50, -110]]) { circ(c, x, y, 5); c.fill(); }
    // the canopy hangs down like a chandelier
    c.fillStyle = P.c; ell(c, 8, -78, 44, 14); c.fill();
    c.fillStyle = P.a; ell(c, 8, -82, 40, 11); c.fill();
    for (const x of [-28, -12, 4, 20, 36]) { c.strokeStyle = P.s; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 8, -72); c.lineTo(x + 8, -56 - Math.abs(x) * 0.2); c.stroke(); bellFlower(c, x + 8, -52 - Math.abs(x) * 0.2, 5, P); }
    c.fillStyle = 'rgba(255,255,255,.3)'; ell(c, -10, -86, 14, 4); c.fill();
    curlStem(c, -34, 0, 22, P.s, 2); bellFlower(c, -34, -22, 5, P); curlStem(c, 40, 2, 18, P.s, 2); bellFlower(c, 40, -16, 4, P);
  }];
}

// ---- the Prism Reach: spiral tendrils, floating jelly bulbs, glassy fronds ----
const XENO_PAL = {
  bloom: { a: '#ff5ad8', b: '#ffc8f4', s: '#4ae0c0' }, glow: { a: '#40f0ff', b: '#d8ffff', s: '#7a7aff' }, thorn: { a: '#ff7a3a', b: '#ffd8b8', s: '#a040ff' },
  spore: { a: '#c8ff40', b: '#f4ffd0', s: '#ff40a0' }, root: { a: '#9a6aff', b: '#e4d8ff', s: '#40d090' },
};
function tendril(c, x, y, h, col, w, curl) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + curl, y - h * 0.4, x - curl, y - h * 0.7, x, y - h); c.stroke(); c.lineWidth = w * 0.7; c.beginPath(); c.arc(x + w * 1.4, y - h, w * 1.4, Math.PI, Math.PI * 2.6); c.stroke(); }
function jellyBulb(c, x, y, r, P) {
  c.globalAlpha = 0.85; c.fillStyle = P.a; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.quadraticCurveTo(x + r, y + r * 0.35, x, y + r * 0.3); c.quadraticCurveTo(x - r, y + r * 0.35, x - r, y); c.fill();
  c.globalAlpha = 1; c.fillStyle = P.b; ell(c, x - r * 0.35, y - r * 0.45, r * 0.3, r * 0.18, -0.5); c.fill();
  c.strokeStyle = P.a; c.lineWidth = 1; for (const o of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x + o * r, y + r * 0.3); c.quadraticCurveTo(x + o * r + 3, y + r * 0.9, x + o * r - 1, y + r * 1.4); c.stroke(); }
}
for (const e of Object.keys(XENO_PAL)) {
  const P = XENO_PAL[e];
  PLANT_DRAW['x_' + e + '1'] = [30, 30, (c) => {
    tendril(c, -7, 0, 14, P.s, 1.6, 5); tendril(c, 6, 0, 18, P.s, 1.8, -6);
    c.fillStyle = P.a; for (const [x, y] of [[-1, -8], [9, -4], [-9, -3]]) { circ(c, x, y, 2.4); c.fill(); } c.fillStyle = P.b; circ(c, -1, -8.6, 0.9); c.fill();
  }];
  PLANT_DRAW['x_' + e + '2'] = [60, 80, (c) => {
    tendril(c, -14, 0, 30, P.s, 2.4, 9); tendril(c, 14, 0, 24, P.s, 2, -8);
    c.strokeStyle = P.s; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-8, -20, 8, -38, 0, -50); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, -58); c.stroke();
    jellyBulb(c, 0, -64, 14, P);
  }];
  PLANT_DRAW['x_' + e + '3'] = [112, 132, (c) => {
    // a jelly-tree: a glassy dome on a twisted stalk, trailing glowing threads, with bulbs floating above
    c.fillStyle = '#3a4a6a'; c.beginPath(); c.moveTo(-9, 0); c.bezierCurveTo(-20, -30, 12, -50, -4, -76); c.lineTo(8, -76); c.bezierCurveTo(26, -50, -4, -30, 9, 0); c.closePath(); c.fill();
    c.strokeStyle = P.s; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, -4); c.bezierCurveTo(-12, -30, 14, -48, 0, -74); c.stroke();
    c.globalAlpha = 0.8; c.fillStyle = P.a; c.beginPath(); c.arc(2, -78, 44, Math.PI, 0); c.quadraticCurveTo(46, -64, 2, -66); c.quadraticCurveTo(-42, -64, -42, -78); c.fill(); c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.28)'; ell(c, -16, -102, 16, 6, -0.4); c.fill();
    c.strokeStyle = P.b; c.lineWidth = 1.2; for (let i = -4; i <= 4; i++) { const x = 2 + i * 9; c.beginPath(); c.moveTo(x, -67); c.quadraticCurveTo(x + 5, -50, x - 2, -34 - Math.abs(i) * 3); c.stroke(); c.fillStyle = P.b; circ(c, x - 2, -34 - Math.abs(i) * 3, 1.6); c.fill(); }
    jellyBulb(c, -30, -122, 7, P); jellyBulb(c, 34, -116, 6, P); jellyBulb(c, 4, -128, 5, P);
    tendril(c, -40, 2, 22, P.s, 2, 6); tendril(c, 42, 2, 18, P.s, 2, -6);
  }];
}

// ---- the Stonesong Deeps: crystal clusters, geode stacks and singing spires ----
const STONE_PAL = {
  bloom: { a: '#ff9ab8', b: '#ffe0ea', c: '#c86080' }, glow: { a: '#7ae0f0', b: '#e0fcff', c: '#3a98b0' }, thorn: { a: '#ff5a5a', b: '#ffd0d0', c: '#b02a3a' },
  spore: { a: '#ffd04a', b: '#fff4c0', c: '#c8901a' }, root: { a: '#b07aff', b: '#ecdcff', c: '#7040c0' },
};
function crystal(c, x, y, h, w, P, tilt) {
  c.save(); c.translate(x, y); c.rotate(tilt || 0);
  c.fillStyle = P.c; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.75); c.lineTo(0, -h); c.lineTo(w, -h * 0.75); c.lineTo(w, 0); c.closePath(); c.fill();
  c.fillStyle = P.a; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.75); c.lineTo(0, -h); c.lineTo(0, 0); c.closePath(); c.fill();
  c.fillStyle = P.b; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(-w * 0.6, -h * 0.2); c.lineTo(-w * 0.6, -h * 0.7); c.lineTo(-w * 0.2, -h * 0.82); c.lineTo(-w * 0.2, -h * 0.3); c.closePath(); c.fill(); c.globalAlpha = 1;
  c.restore();
}
function basalt(c, x, y, w, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h); c.lineTo(x - w * 0.4, y - h - w * 0.4); c.lineTo(x + w * 0.4, y - h - w * 0.4); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + w * 0.2, y - h, w * 0.8, h); }
for (const e of Object.keys(STONE_PAL)) {
  const P = STONE_PAL[e];
  PLANT_DRAW['s_' + e + '1'] = [30, 28, (c) => {
    c.fillStyle = '#4a4040'; ell(c, 0, 0, 12, 4); c.fill();
    crystal(c, -5, 1, 13, 3, P, -0.3); crystal(c, 4, 1, 18, 3.6, P, 0.2); crystal(c, 0, 2, 9, 2.6, P, 0);
  }];
  PLANT_DRAW['s_' + e + '2'] = [62, 76, (c) => {
    basalt(c, -10, 0, 8, 26, '#4a3e3a'); basalt(c, 8, 0, 10, 40, '#56484a');
    crystal(c, 8, -44, 20, 5, P, 0.1); crystal(c, -10, -30, 14, 4, P, -0.3); crystal(c, 20, -38, 11, 3, P, 0.5);
    c.fillStyle = P.a; c.globalAlpha = 0.7; c.fillRect(6, -36, 2, 30); c.globalAlpha = 1;
  }];
  PLANT_DRAW['s_' + e + '3'] = [112, 134, (c) => {
    // a singing spire: stacked basalt, a crown of crystal, rings of stone that hang in the air
    basalt(c, -26, 0, 10, 30, '#4a3e3a'); basalt(c, 26, 0, 9, 24, '#4a3e3a');
    basalt(c, 0, 0, 16, 70, '#5a4a4a');
    c.fillStyle = P.a; c.globalAlpha = 0.8; for (const [x, y, h] of [[-6, -8, 54], [4, -14, 46]]) c.fillRect(x, y - h, 2, h); c.globalAlpha = 1;
    crystal(c, 0, -76, 46, 9, P, 0); crystal(c, -16, -72, 30, 6, P, -0.4); crystal(c, 16, -72, 28, 6, P, 0.45); crystal(c, -28, -30, 18, 4, P, -0.6); crystal(c, 30, -24, 16, 4, P, 0.6);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; ell(c, 0, -100, 34, 9); c.stroke();
    c.strokeStyle = P.b; c.lineWidth = 1.2; ell(c, 0, -110, 24, 6); c.stroke();
  }];
}

// the creatures of the three realms (facing right, base at 0,0)
Object.assign(WILD_BOX, { teacuphare: [30, 26], pixiecat: [30, 24], thistlepup: [28, 22], bubblenewt: [40, 24], ribbondeer: [32, 38], orbjelly: [26, 30], starskipper: [24, 18], spinecoil: [24, 20], puffpod: [26, 30], trundler: [32, 24], pebblepup: [26, 22], lampbeetle: [24, 18], shardback: [28, 20], chimeling: [26, 22], cragram: [32, 30] });
Object.assign(WILD_DRAW, {
  teacuphare(c) {
    shade(c, 0, 0, 9, 2);
    c.fillStyle = '#f4f0ff'; c.beginPath(); c.moveTo(-9, -8); c.lineTo(9, -8); c.quadraticCurveTo(8, 0, 0, 0); c.quadraticCurveTo(-8, 0, -9, -8); c.fill();
    c.strokeStyle = '#f4f0ff'; c.lineWidth = 1.6; c.beginPath(); c.arc(10, -5, 2.6, -1.6, 1.6); c.stroke();
    c.fillStyle = '#ff9cc8'; for (const x of [-5, 0, 5]) { circ(c, x, -4, 1); c.fill(); }
    c.fillStyle = '#e8d8c0'; circ(c, 0, -11, 5); c.fill(); circ(c, 3, -15, 3.6); c.fill();
    c.fillStyle = '#e8d8c0'; ell(c, 1, -21, 1.6, 4.6, -0.2); c.fill(); ell(c, 5, -20.4, 1.6, 4.4, 0.3); c.fill();
    c.fillStyle = '#ffb8c8'; ell(c, 1, -21, 0.7, 3.2, -0.2); c.fill(); ell(c, 5, -20.4, 0.7, 3, 0.3); c.fill();
    c.fillStyle = '#2a1a1a'; circ(c, 5, -15.6, 0.9); c.fill(); c.fillStyle = '#ff8ab0'; circ(c, 6.6, -14, 0.7); c.fill();
  },
  pixiecat(c) {
    shade(c, 0, 0, 8, 2);
    c.globalAlpha = 0.6; c.fillStyle = '#c8f0ff'; ell(c, -4, -15, 7, 3, -0.5); c.fill(); ell(c, -2, -12, 6, 2.4, 0.2); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#b8a0e8'; ell(c, -1, -6, 7, 4.4); c.fill();
    c.fillStyle = '#c8b0f4'; circ(c, 5, -10, 4.6); c.fill();
    c.fillStyle = '#b8a0e8'; tri(c, 2, -13, 4, -13.6, 2.4, -17.6); c.fill(); tri(c, 6, -14, 8.4, -13, 8, -17.4); c.fill();
    c.strokeStyle = '#b8a0e8'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-7, -7); c.quadraticCurveTo(-13, -10, -11, -16); c.stroke();
    c.fillStyle = '#7fe8ff'; circ(c, 4, -10.6, 1.1); c.fill(); circ(c, 7.4, -10.6, 1.1); c.fill();
    c.fillStyle = '#ff9cc8'; circ(c, 6, -8.6, 0.6); c.fill();
  },
  thistlepup(c) {
    shade(c, 0, 0, 9, 2);
    c.fillStyle = '#e8c89a'; for (const x of [-5, -1, 4, 7]) c.fillRect(x, -4, 2, 4);
    c.fillStyle = '#f0d4a8'; ell(c, -1, -7, 8, 4.6); c.fill();
    c.fillStyle = '#b070e0'; for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.9 + i * 0.34; tri(c, 5 + Math.cos(a) * 4, -11 + Math.sin(a) * 4, 5 + Math.cos(a + 0.2) * 4, -11 + Math.sin(a + 0.2) * 4, 5 + Math.cos(a + 0.1) * 9, -11 + Math.sin(a + 0.1) * 9); c.fill(); }
    c.fillStyle = '#f0d4a8'; circ(c, 6, -10, 4.2); c.fill(); ell(c, 9.6, -9, 2.4, 1.8); c.fill();
    c.fillStyle = '#2a1a1a'; circ(c, 7, -11, 0.9); c.fill(); circ(c, 11.2, -9.2, 0.8); c.fill();
    c.strokeStyle = '#f0d4a8'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -8); c.lineTo(-11, -13); c.stroke();
  },
  bubblenewt(c) {
    shade(c, 0, 0, 10, 1.8);
    c.fillStyle = '#5ad0c0'; ell(c, -1, -3.6, 9, 3); c.fill(); c.beginPath(); c.moveTo(-9, -3.4); c.quadraticCurveTo(-15, -5, -16, -1); c.quadraticCurveTo(-12, -2, -9, -2); c.fill();
    c.fillStyle = '#ffb060'; for (const x of [-5, -1, 3]) { circ(c, x, -5.6, 1.1); c.fill(); }
    c.fillStyle = '#6ae0d0'; ell(c, 8, -4.6, 4, 3); c.fill();
    c.fillStyle = '#fff'; circ(c, 9, -6.6, 1.4); c.fill(); c.fillStyle = '#1a1a1a'; circ(c, 9.4, -6.6, 0.7); c.fill();
    c.strokeStyle = 'rgba(200,240,255,.9)'; c.lineWidth = 0.8; circ(c, 15, -10, 2.6); c.stroke(); circ(c, 18, -15, 1.6); c.stroke();
    c.fillStyle = 'rgba(255,180,240,.35)'; circ(c, 15, -10, 2.6); c.fill();
  },
  ribbondeer(c) {
    shade(c, 0, 0, 10, 2.4);
    c.fillStyle = '#d8b088'; for (const x of [-7, -3, 4, 7]) c.fillRect(x, -9, 1.8, 9);
    c.fillStyle = '#e8c49a'; ell(c, -1, -12, 9, 5); c.fill();
    c.fillStyle = '#fff6e0'; for (const [x, y] of [[-4, -13], [0, -14], [-6, -11]]) { circ(c, x, y, 0.9); c.fill(); }
    c.fillStyle = '#e8c49a'; c.save(); c.translate(7, -18); c.rotate(-0.3); ell(c, 0, 0, 3.6, 5); c.fill(); c.restore(); ell(c, 10, -21, 3.4, 2.6); c.fill();
    c.strokeStyle = '#8a6040'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(6, -23); c.lineTo(4, -29); c.lineTo(1, -31); c.moveTo(4, -29); c.lineTo(6, -32); c.moveTo(9, -23); c.lineTo(11, -30); c.lineTo(14, -31); c.stroke();
    c.fillStyle = '#ff6aa8'; tri(c, 3, -30, 0, -33, 0, -28); c.fill(); tri(c, 3, -30, 6, -33, 6, -28); c.fill();
    c.fillStyle = '#7ad0ff'; tri(c, 12, -30, 9, -33, 9, -28); c.fill(); tri(c, 12, -30, 15, -33, 15, -28); c.fill();
    c.fillStyle = '#2a1a1a'; circ(c, 9.4, -21.6, 0.8); c.fill();
  },
  orbjelly(c) {
    shade(c, 0, 0, 7, 1.6);
    const y = -16;
    c.strokeStyle = 'rgba(255,150,230,.8)'; c.lineWidth = 1; for (const o of [-5, -2, 1, 4]) { c.beginPath(); c.moveTo(o, y + 3); c.quadraticCurveTo(o + 3, y + 9, o - 1, y + 14); c.stroke(); }
    c.globalAlpha = 0.85; c.fillStyle = '#ff7ae0'; c.beginPath(); c.arc(0, y, 8.6, Math.PI, 0); c.quadraticCurveTo(8.6, y + 4, 0, y + 3); c.quadraticCurveTo(-8.6, y + 4, -8.6, y); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#ffe0f8'; ell(c, -3, y - 4, 3, 1.6, -0.4); c.fill();
    c.fillStyle = '#2a1030'; circ(c, 2, y - 1, 0.9); c.fill(); circ(c, 5, y - 1, 0.9); c.fill();
  },
  starskipper(c) {
    shade(c, 0, 0, 8, 1.6);
    c.strokeStyle = '#3a4a8a'; c.lineWidth = 1.2; for (const x of [-6, -2, 2]) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x - 2, 0); c.moveTo(x + 1, -4); c.lineTo(x + 3, 0); c.stroke(); }
    c.fillStyle = '#5a6ad8'; ell(c, -1, -5.6, 8, 3.2); c.fill();
    c.fillStyle = '#7a8af0'; ell(c, 6, -6.6, 3.6, 3); c.fill();
    c.strokeStyle = '#5a6ad8'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(6, -9); c.lineTo(5, -14); c.moveTo(8, -9); c.lineTo(10, -14); c.stroke();
    c.fillStyle = '#c8ff60'; circ(c, 5, -14.6, 1.6); c.fill(); circ(c, 10, -14.6, 1.6); c.fill();
    c.fillStyle = '#fff'; circ(c, 8, -7, 0.8); c.fill();
  },
  spinecoil(c) {
    shade(c, 0, 0, 9, 1.8);
    c.fillStyle = '#4ad0a0'; ell(c, 0, -5, 9, 5); c.fill();
    c.strokeStyle = '#2a9a78'; c.lineWidth = 1.4; c.beginPath(); for (let t = 0; t < 9; t += 0.3) { const r = 1 + t * 0.55, x = -1 + Math.cos(t) * r, y = -5 + Math.sin(t) * r * 0.6; t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = '#c8a0ff'; for (const [x, y, a] of [[-6, -9, -0.6], [-2, -10.6, -0.2], [2, -10.6, 0.2], [6, -9, 0.6]]) { c.save(); c.translate(x, y); c.rotate(a); tri(c, -1.6, 0, 1.6, 0, 0, -5); c.fill(); c.restore(); }
    c.fillStyle = '#5ae0b0'; circ(c, 9, -4, 3); c.fill(); c.fillStyle = '#1a1a1a'; circ(c, 10, -4.6, 0.8); c.fill();
  },
  puffpod(c) {
    shade(c, 0, 0, 7, 1.6);
    const y = -17;
    c.strokeStyle = 'rgba(200,255,120,.7)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, y + 9); c.quadraticCurveTo(3, y + 14, 0, y + 17); c.stroke();
    c.fillStyle = '#b8f060'; circ(c, 0, y, 9.4); c.fill();
    c.fillStyle = '#d8ff90'; for (const [x, yy] of [[-5, -5], [4, -6], [-2, 4], [6, 3]]) { circ(c, x, y + yy, 1.4); c.fill(); }
    c.fillStyle = '#fff'; for (const x of [-3.6, 0, 3.6]) { circ(c, x, y - 1, 1.8); c.fill(); }
    c.fillStyle = '#2a1030'; for (const x of [-3.2, 0.4, 4]) { circ(c, x, y - 1, 0.9); c.fill(); }
  },
  trundler(c) {
    shade(c, 0, 0, 12, 2.4);
    c.fillStyle = '#6a5a9a'; for (const x of [-9, -5, -1, 3, 7, 10]) c.fillRect(x, -5, 2, 5);
    c.fillStyle = '#8a7ac8'; ell(c, -1, -9, 11, 6); c.fill();
    c.fillStyle = '#a89ae0'; for (const [x, y] of [[-6, -13], [-1, -14], [4, -12]]) { circ(c, x, y, 2); c.fill(); }
    c.fillStyle = '#9a8ad8'; ell(c, 11, -9, 4.6, 4); c.fill();
    c.fillStyle = '#fff6c0'; for (const [x, y] of [[11, -11.6], [13.6, -10], [11, -8]]) { circ(c, x, y, 1.2); c.fill(); }
    c.fillStyle = '#1a1030'; for (const [x, y] of [[11.3, -11.6], [13.9, -10], [11.3, -8]]) { circ(c, x, y, 0.55); c.fill(); }
  },
  pebblepup(c) {
    shade(c, 0, 0, 9, 2);
    c.fillStyle = '#7a7070'; for (const x of [-6, -2, 3, 6]) { ell(c, x, -2, 1.8, 2.4); c.fill(); }
    c.fillStyle = '#8a8484'; ell(c, -1, -7, 8, 5); c.fill();
    c.fillStyle = '#9a9494'; for (const [x, y, r] of [[-5, -9, 2.4], [0, -10, 2], [3, -6, 1.8]]) { circ(c, x, y, r); c.fill(); }
    c.fillStyle = '#9a9494'; circ(c, 6, -11, 4.4); c.fill();
    c.fillStyle = '#ff9ab8'; tri(c, 3, -14, 5.6, -14, 3.6, -19); c.fill(); tri(c, 7, -14.6, 9.4, -13, 9.4, -18); c.fill();
    c.fillStyle = '#ffe0ea'; tri(c, 3.8, -14.4, 5, -14.4, 4, -17.4); c.fill();
    c.fillStyle = '#1a1a1a'; circ(c, 7.4, -11.6, 0.9); c.fill(); ell(c, 10, -10, 1.3, 1); c.fill();
    c.strokeStyle = '#8a8484'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -8); c.lineTo(-11, -12); c.stroke();
  },
  lampbeetle(c) {
    shade(c, 0, 0, 9, 1.8);
    c.strokeStyle = '#3a2a2a'; c.lineWidth = 1.1; for (const x of [-4, 0, 4]) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x - 2.4, 0); c.moveTo(x, -4); c.lineTo(x + 2.4, 0); c.stroke(); }
    c.fillStyle = '#5a4a4a'; c.beginPath(); c.arc(-1, -4, 8, Math.PI, 0); c.closePath(); c.fill();
    c.fillStyle = '#7ae0f0'; c.beginPath(); c.arc(-1, -4, 5.6, Math.PI, 0); c.closePath(); c.fill();
    c.fillStyle = '#e0fcff'; for (const [x, y] of [[-4, -6], [0, -8], [2, -5]]) { tri(c, x - 1, y + 1.4, x + 1, y + 1.4, x, y - 1.4); c.fill(); }
    c.fillStyle = '#4a3a3a'; circ(c, 8, -3.6, 2.6); c.fill(); c.fillStyle = '#ffd36b'; circ(c, 9, -4.2, 0.7); c.fill();
  },
  shardback(c) {
    shade(c, 0, 0, 11, 2);
    c.fillStyle = '#6a5a50'; for (const x of [-6, -1, 4]) { ell(c, x, -1.6, 2, 1.8); c.fill(); }
    c.fillStyle = '#7a6a60'; c.beginPath(); c.arc(-1, -3, 10, Math.PI, 0); c.closePath(); c.fill();
    c.strokeStyle = '#5a4a40'; c.lineWidth = 1; for (const a of [-2.6, -2, -1.4, -0.8]) { c.beginPath(); c.moveTo(-1, -3); c.lineTo(-1 + Math.cos(a) * 10, -3 + Math.sin(a) * 10); c.stroke(); }
    for (const [x, y, a] of [[-8, -9, -0.7], [-4, -12, -0.3], [1, -13, 0], [6, -11, 0.4]]) crystal(c, x, y, 7, 1.6, STONE_PAL.thorn, a);
    c.fillStyle = '#8a7a70'; ell(c, 10, -4, 3.6, 2.8); c.fill(); c.fillStyle = '#1a1a1a'; circ(c, 11.4, -5, 0.8); c.fill();
  },
  chimeling(c) {
    shade(c, 0, 0, 10, 2);
    // five little legs, and a bell-like shell that hums
    c.strokeStyle = '#5a4a44'; c.lineWidth = 1.6; for (const [x, dx] of [[-6, -3], [-3, -1], [0, 0], [3, 1], [6, 3]]) { c.beginPath(); c.moveTo(x, -6); c.lineTo(x + dx, 0); c.stroke(); }
    c.fillStyle = '#8a6a5a'; c.beginPath(); c.moveTo(-9, -6); c.quadraticCurveTo(-8, -18, 0, -19); c.quadraticCurveTo(8, -18, 9, -6); c.closePath(); c.fill();
    c.fillStyle = '#a8826a'; ell(c, 0, -6, 9, 2.2); c.fill();
    c.strokeStyle = '#ffd04a'; c.lineWidth = 0.9; for (const y of [-10, -14]) { c.beginPath(); c.moveTo(-7 + (y + 14) * 0.3, y); c.lineTo(7 - (y + 14) * 0.3, y); c.stroke(); }
    c.fillStyle = '#fff4c0'; circ(c, 0, -21, 1.4); c.fill();
  },
  cragram(c) {
    shade(c, 0, 0, 12, 2.4);
    c.fillStyle = '#4a4246'; for (const x of [-8, -4, 4, 8]) c.fillRect(x, -8, 2.4, 8);
    c.fillStyle = '#5a5258'; c.beginPath(); c.moveTo(-12, -9); c.lineTo(-10, -18); c.lineTo(6, -19); c.lineTo(9, -9); c.closePath(); c.fill();
    c.fillStyle = '#6a6268'; c.fillRect(-10, -15, 16, 2); c.fillRect(-11, -11, 18, 1.6);
    c.fillStyle = '#6a6268'; c.beginPath(); c.moveTo(7, -15); c.lineTo(13, -16); c.lineTo(15, -10); c.lineTo(8, -9); c.closePath(); c.fill();
    c.strokeStyle = '#b07aff'; c.lineWidth = 2.4; c.beginPath(); c.arc(9, -18, 4, Math.PI * 0.9, Math.PI * 2.4); c.stroke();
    c.fillStyle = '#ffb070'; circ(c, 12, -13.6, 0.9); c.fill();
  },
});

// the locals of each realm
const LOCAL_DRAW = { m_: drawMushfolk };
LOCAL_DRAW.f_ = (c, k) => {
  // a tiny pixie with glowing wings, in her kind's colour
  const K = ELF_KINDS[k], P = FAE_PAL[k];
  c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, 0, 5, 1.6); c.fill();
  const fl = 0.5;
  c.globalAlpha = 0.6; c.fillStyle = P.b; ell(c, -6, -20, 6, 3.4, -0.6 - fl * 0.2); c.fill(); ell(c, 6, -20, 6, 3.4, 0.6 + fl * 0.2); c.fill(); ell(c, -5, -15, 4, 2.2, 0.4); c.fill(); ell(c, 5, -15, 4, 2.2, -0.4); c.fill(); c.globalAlpha = 1;
  c.fillStyle = P.a; c.beginPath(); c.moveTo(-4, -6); c.lineTo(4, -6); c.lineTo(2, -16); c.lineTo(-2, -16); c.closePath(); c.fill();
  c.strokeStyle = '#f4e0d0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-1.6, -6); c.lineTo(-2, -1); c.moveTo(1.6, -6); c.lineTo(2, -1); c.stroke();
  c.fillStyle = '#f8e4d4'; circ(c, 0, -20, 3.6); c.fill();
  c.fillStyle = P.c; c.beginPath(); c.arc(0, -21, 3.8, Math.PI * 1.05, Math.PI * 1.95); c.fill(); c.strokeStyle = P.c; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, -24); c.quadraticCurveTo(-4, -28, -1, -29); c.stroke();
  c.fillStyle = '#2a1a1a'; circ(c, -1.2, -20, 0.6); c.fill(); circ(c, 1.4, -20, 0.6); c.fill();
  c.fillStyle = K.col; circ(c, 5, -11, 1.8); c.fill(); c.strokeStyle = '#d8c8a0'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(4, -6); c.lineTo(5, -11); c.stroke();
};
LOCAL_DRAW.x_ = (c, k) => {
  // a floating Glimmerling: a translucent hood around a glowing core, three eyes, trailing threads
  const P = XENO_PAL[k];
  c.fillStyle = 'rgba(0,0,0,.18)'; ell(c, 0, 0, 5, 1.4); c.fill();
  c.strokeStyle = P.s; c.lineWidth = 1; for (const o of [-3, 0, 3]) { c.beginPath(); c.moveTo(o, -10); c.quadraticCurveTo(o + 2, -6, o - 1, -2); c.stroke(); }
  c.globalAlpha = 0.75; c.fillStyle = P.a; c.beginPath(); c.arc(0, -18, 8, Math.PI, 0); c.quadraticCurveTo(8, -10, 0, -10); c.quadraticCurveTo(-8, -10, -8, -18); c.fill(); c.globalAlpha = 1;
  c.fillStyle = P.b; circ(c, 0, -15, 3); c.fill();
  c.fillStyle = '#1a1030'; for (const [x, y] of [[-3.4, -20], [0, -22], [3.4, -20]]) { circ(c, x, y, 1); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -3, -23, 2.4, 1, -0.4); c.fill();
};
LOCAL_DRAW.s_ = (c, k) => {
  // a Stonesinger: a squat carapace on five legs, glowing seams, humming a chord
  const P = STONE_PAL[k];
  c.fillStyle = 'rgba(0,0,0,.26)'; ell(c, 0, 0, 9, 2); c.fill();
  c.strokeStyle = '#4a3e3a'; c.lineWidth = 2; for (const [x, dx] of [[-6, -3], [-3, -2], [0, 0], [3, 2], [6, 3]]) { c.beginPath(); c.moveTo(x, -6); c.lineTo(x + dx, 0); c.stroke(); }
  c.fillStyle = '#6a5a54'; c.beginPath(); c.moveTo(-9, -6); c.lineTo(-7, -17); c.lineTo(0, -21); c.lineTo(7, -17); c.lineTo(9, -6); c.closePath(); c.fill();
  c.fillStyle = '#7a6a64'; c.beginPath(); c.moveTo(-7, -17); c.lineTo(0, -21); c.lineTo(0, -6); c.lineTo(-9, -6); c.closePath(); c.fill();
  c.strokeStyle = P.a; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, -10); c.lineTo(0, -14); c.lineTo(6, -10); c.moveTo(0, -14); c.lineTo(0, -19); c.stroke();
  crystal(c, 0, -20, 6, 1.6, P, 0);
  c.fillStyle = P.b; c.font = '700 6px sans-serif'; c.fillText('♪', 8, -20);
};

// withered things that come back to life as you heal each realm
Object.assign(LDECOR_DRAW, {
  greybloom(c) { c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 3, 12, 3); c.fill(); c.strokeStyle = '#6a6070'; c.lineWidth = 1.6; for (const [x, h] of [[-5, 12], [3, 16], [7, 9]]) { c.beginPath(); c.moveTo(x, 3); c.quadraticCurveTo(x + 4, 3 - h, x + 6, 3 - h * 0.6); c.stroke(); c.fillStyle = '#7a7080'; circ(c, x + 6, 4 - h * 0.6, 2.4); c.fill(); } },
  candybloom(c) { c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 3, 12, 3); c.fill(); for (const [x, h, e] of [[-6, 12, 'bloom'], [3, 18, 'glow'], [8, 10, 'spore']]) { curlStem(c, x, 3, h, '#6ac0a0', 1.4); bellFlower(c, x, 3 - h, 3.6, FAE_PAL[e]); } },
  deadcoil(c) { c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 3, 12, 3); c.fill(); tendril(c, -4, 3, 14, '#6a6a78', 1.8, 5); tendril(c, 5, 3, 10, '#5a5a68', 1.6, -4); },
  livecoil(c) { c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 3, 12, 3); c.fill(); tendril(c, -4, 3, 16, '#40f0ff', 1.8, 5); tendril(c, 5, 3, 12, '#ff5ad8', 1.6, -4); jellyBulb(c, 0, -16, 4, XENO_PAL.spore); },
  deadspire(c) { c.fillStyle = 'rgba(0,0,0,.24)'; ell(c, 0, 3, 12, 3); c.fill(); basalt(c, -4, 3, 4, 12, '#4a4444'); basalt(c, 5, 3, 3, 8, '#3e3a3a'); crystal(c, -4, -11, 8, 2, { a: '#7a7474', b: '#9a9494', c: '#5a5454' }, 0); },
  livespire(c) { c.fillStyle = 'rgba(0,0,0,.24)'; ell(c, 0, 3, 12, 3); c.fill(); basalt(c, -4, 3, 4, 12, '#4a3e3a'); basalt(c, 5, 3, 3, 8, '#3e3434'); crystal(c, -4, -11, 12, 2.6, STONE_PAL.spore, 0); crystal(c, 5, -6, 8, 2, STONE_PAL.bloom, 0.3); },
});
Object.assign(REVIVE, { greybloom: 'candybloom', deadcoil: 'livecoil', deadspire: 'livespire' });

// each realm's own keepsake
PIECE_DRAW.teacup = [140, 140, (c) => {
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 0, 52, 11); c.fill();
  c.fillStyle = '#f4e8ff'; ell(c, 0, -4, 58, 12); c.fill(); c.fillStyle = '#d8c8f0'; ell(c, 0, -6, 46, 8); c.fill();
  // the cup, upside down: the rim on the ground, the base for a roof
  c.fillStyle = '#fff4fb'; c.beginPath(); c.moveTo(-44, -6); c.quadraticCurveTo(-46, -66, -24, -82); c.lineTo(24, -82); c.quadraticCurveTo(46, -66, 44, -6); c.closePath(); c.fill();
  c.fillStyle = 'rgba(180,140,200,.25)'; c.beginPath(); c.moveTo(14, -6); c.quadraticCurveTo(26, -50, 20, -82); c.lineTo(24, -82); c.quadraticCurveTo(46, -66, 44, -6); c.closePath(); c.fill();
  c.fillStyle = '#ff9cc8'; for (const [x, y] of [[-28, -40], [0, -54], [28, -40], [-14, -22], [16, -24]]) { flower(c, x, y, 4, '#ff9cc8', '#ffe28a'); }
  c.fillStyle = '#c8a8f0'; ell(c, 0, -82, 25, 5); c.fill();
  c.strokeStyle = '#fff4fb'; c.lineWidth = 7; c.beginPath(); c.arc(50, -44, 16, -1.3, 1.3); c.stroke();
  c.strokeStyle = '#a07ac0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(56, -38); c.lineTo(56, -14); c.moveTo(64, -38); c.lineTo(64, -14); c.stroke(); c.fillStyle = '#8a6040'; c.fillRect(54, -15, 12, 3);
  c.fillStyle = '#8a6040'; c.beginPath(); c.moveTo(-10, -6); c.lineTo(-10, -24); c.arc(0, -24, 10, Math.PI, 0); c.lineTo(10, -6); c.closePath(); c.fill(); c.fillStyle = '#ffd36b'; circ(c, 6, -15, 1.4); c.fill();
}];
PIECE_DRAW.pod = [140, 150, (c) => {
  c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, 0, 0, 32, 8); c.fill();
  c.fillStyle = '#3a4a6a'; ell(c, 0, -3, 18, 6); c.fill();
  c.strokeStyle = '#7a7aff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -4); c.bezierCurveTo(-12, -30, 12, -50, 0, -64); c.stroke();
  c.globalAlpha = 0.82; c.fillStyle = '#40f0ff'; c.beginPath(); c.arc(0, -96, 40, Math.PI, 0); c.quadraticCurveTo(42, -64, 0, -62); c.quadraticCurveTo(-42, -64, -40, -96); c.fill(); c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, -14, -118, 14, 6, -0.4); c.fill();
  c.fillStyle = '#ffe9a8'; for (const [x, y] of [[-16, -92], [14, -96], [0, -80]]) { circ(c, x, y, 5); c.fill(); c.strokeStyle = '#3a8aa8'; c.lineWidth = 1; circ(c, x, y, 5); c.stroke(); }
  c.strokeStyle = 'rgba(200,255,255,.8)'; c.lineWidth = 1.2; for (const x of [-28, -14, 14, 28]) { c.beginPath(); c.moveTo(x, -66); c.quadraticCurveTo(x + 6, -50, x - 2, -36); c.stroke(); }
  tendril(c, -26, 0, 20, '#40d090', 2, 6); tendril(c, 26, 0, 16, '#ff5ad8', 2, -6);
}];
PIECE_DRAW.geode = [140, 130, (c) => {
  c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, 0, 54, 11); c.fill();
  c.fillStyle = '#4a4040'; c.beginPath(); c.moveTo(-52, -4); c.quadraticCurveTo(-56, -70, 0, -86); c.quadraticCurveTo(56, -70, 52, -4); c.closePath(); c.fill();
  c.fillStyle = '#5a5050'; c.beginPath(); c.moveTo(-52, -4); c.quadraticCurveTo(-56, -70, 0, -86); c.lineTo(0, -4); c.closePath(); c.fill();
  // split open: a cave of crystals
  c.fillStyle = '#2a1a2a'; c.beginPath(); c.moveTo(-30, -4); c.quadraticCurveTo(-32, -52, 0, -60); c.quadraticCurveTo(32, -52, 30, -4); c.closePath(); c.fill();
  for (const [x, y, h, a, e] of [[-22, -6, 26, 0.3, 'root'], [-10, -6, 36, 0.1, 'glow'], [4, -6, 40, -0.1, 'root'], [16, -6, 30, -0.3, 'bloom'], [-18, -40, 16, 2.6, 'glow'], [14, -42, 14, 3.6, 'root']]) crystal(c, x, y, h, 5, STONE_PAL[e], a);
  c.fillStyle = '#ffd04a'; c.globalAlpha = 0.5; ell(c, 0, -10, 22, 5); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#ffe9a8'; c.font = '700 14px sans-serif'; c.fillText('♪', 30, -70); c.fillText('♫', -42, -62);
}];

// icons: the new realms on the picker, and their abilities
ICON_DRAW.land_fae = (c) => { c.fillStyle = '#2a2034'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#463e4e'; c.beginPath(); c.moveTo(-20, 20); c.lineTo(-20, 10); c.quadraticCurveTo(0, 4, 20, 10); c.lineTo(20, 20); c.closePath(); c.fill(); curlStem(c, -8, 14, 18, '#7ac860', 1.6); bellFlower(c, -8, -4, 5, FAE_PAL.bloom); curlStem(c, 8, 14, 24, '#6ac0a0', 1.6); bellFlower(c, 8, -10, 6, FAE_PAL.thorn); c.fillStyle = '#fff'; for (const [x, y] of [[-14, -14], [14, -16], [0, -16]]) { circ(c, x, y, 1); c.fill(); } };
ICON_DRAW.land_xeno = (c) => { c.fillStyle = '#141a2a'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#f4f0d0'; circ(c, -10, -12, 4); c.fill(); c.fillStyle = '#c8b0ff'; circ(c, 12, -14, 2.6); c.fill(); c.fillStyle = '#2c3240'; c.beginPath(); c.moveTo(-20, 20); c.lineTo(-20, 10); c.quadraticCurveTo(0, 4, 20, 10); c.lineTo(20, 20); c.closePath(); c.fill(); tendril(c, -8, 14, 16, '#40f0ff', 1.6, 4); jellyBulb(c, 6, -2, 7, XENO_PAL.bloom); };
ICON_DRAW.land_stone = (c) => { c.fillStyle = '#1a1414'; c.fillRect(-20, -20, 40, 40); c.fillStyle = '#2c2624'; c.beginPath(); c.moveTo(-20, 20); c.lineTo(-20, 10); c.quadraticCurveTo(0, 4, 20, 10); c.lineTo(20, 20); c.closePath(); c.fill(); basalt(c, -6, 14, 5, 16, '#4a3e3a'); crystal(c, -6, -2, 14, 3.4, STONE_PAL.spore, 0); crystal(c, 8, 14, 22, 4, STONE_PAL.root, 0.1); c.fillStyle = '#ffd04a'; c.font = '700 10px sans-serif'; c.fillText('♪', 10, -10); };
Object.assign(ICON_DRAW, {
  puffcap(c) { c.fillStyle = 'rgba(200,255,230,.35)'; for (const [x, y, r] of [[-8, 4, 8], [8, 2, 9], [0, -8, 8]]) { circ(c, x, y, r); c.fill(); } mushroom(c, 0, 14, 18, 22, '#e8e0c8', '#c8b898'); c.fillStyle = '#6ff0d0'; for (const [x, y] of [[-12, -10], [12, -12], [0, -16]]) { circ(c, x, y, 1.8); c.fill(); } },
  fairyring(c) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; mushroom(c, Math.cos(a) * 13, Math.sin(a) * 10 + 4, 6, 7, i % 2 ? '#ff8ac8' : '#c070ff', '#fff'); } c.fillStyle = '#ffe28a'; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.fillText('♪', 0, 6); },
  gravbloom(c) { c.strokeStyle = '#b070ff'; c.lineWidth = 2; for (let r = 6; r <= 18; r += 6) { c.globalAlpha = 1 - r / 24; c.beginPath(); c.arc(0, 0, r, 0.3, TAU - 0.3); c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#ff5ad8'; circ(c, 0, 0, 5); c.fill(); c.fillStyle = '#fff'; circ(c, -1.4, -1.4, 1.6); c.fill(); },
  chord(c) { c.strokeStyle = '#ffb070'; c.lineWidth = 2.4; for (const r of [8, 13, 18]) { c.globalAlpha = 1 - r / 26; circ(c, 0, 0, r); c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#ffd04a'; c.font = '700 14px sans-serif'; c.textAlign = 'center'; c.fillText('♫', 0, 5); },
});
