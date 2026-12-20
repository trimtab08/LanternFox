// ---------- the six familiars in the ink style (Dec 12, 2026) ----------
// Bramble, Pip, Moss, Luna, Ash and Sol keep their rigs from 03q_critrigs.js (same designs, same three views, same motion:
// spines that bristle, wings that flap, a sprout that bobs). Each rig is drawn through an ink pen: every solid part gets
// the dark-plum line and a flat second tone on the side away from the light, gradients become flat colour, and inner
// patches (bellies, cheeks, inner ears) stay unlined. Then, like Kit, the whole figure is washed with lantern light.
// Reactions, as for Kit: a hit flattens the critter for a frame with a white flash, then a wobble with eyes shut; eyes
// close in a smile during a visit. No attack animations.
const INK_RIG0 = {};
// colours that are patches inside a bigger part: filled flat, no line of their own
const INK_FLAT = new Set(['#fbe6cc', '#e8bf98', '#c98a66', '#e8a020', '#c87420', '#fff', '#ffffff', '#fffaf0', '#fff0b0', '#f1f0b8', '#c8f5a0', '#e1d0b8', '#fff4d6', '#b8967a', '#f3e2c8']);   // the last two are Ash's brow and muzzle patches: lined, the brow read as a ring over the eye
let INK_PEN_ON = null;
function inkPen(g, opt) {
  opt = opt || {};
  const st = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, flat: null, tone: null };
  const box = (x, y) => { if (x < st.x0) st.x0 = x; if (x > st.x1) st.x1 = x; if (y < st.y0) st.y0 = y; if (y > st.y1) st.y1 = y; };
  const H = {
    beginPath() { st.x0 = st.y0 = 1e9; st.x1 = st.y1 = -1e9; g.beginPath(); },
    moveTo(x, y) { box(x, y); g.moveTo(x, y); }, lineTo(x, y) { box(x, y); g.lineTo(x, y); },
    quadraticCurveTo(a, b, x, y) { box(a, b); box(x, y); g.quadraticCurveTo(a, b, x, y); },
    bezierCurveTo(a, b, d, e, x, y) { box(a, b); box(d, e); box(x, y); g.bezierCurveTo(a, b, d, e, x, y); },
    ellipse(x, y, rx, ry, ...r) { const m = Math.max(rx, ry); box(x - (r[0] ? m : rx), y - (r[0] ? m : ry)); box(x + (r[0] ? m : rx), y + (r[0] ? m : ry)); g.ellipse(x, y, rx, ry, ...r); },
    arc(x, y, r, ...a) { box(x - r, y - r); box(x + r, y + r); g.arc(x, y, r, ...a); },
    rect(x, y, w, h) { box(x, y); box(x + w, y + h); g.rect(x, y, w, h); },
    roundRect(x, y, w, h, r) { box(x, y); box(x + w, y + h); g.roundRect(x, y, w, h, r); },
    createLinearGradient(x0, y0, x1, y1) { const cols = []; return { __ink: cols, addColorStop(i, col) { cols.push(col); } }; },
    fill(...a) {
      const fs = g.fillStyle;
      if (a.length || typeof fs !== 'string' || fs[0] !== '#' || st.x1 < st.x0) { g.fill(...a); return; }   // see-through fills (blush, shine, shadows) stay as they are
      g.fill();
      const w = st.x1 - st.x0, h = st.y1 - st.y0, big = Math.max(w, h);
      if (INK_FLAT.has(fs.toLowerCase()) || big < (opt.min || 3.4) || (opt.flat && opt.flat.has(fs.toLowerCase())) || (opt.leaves && LEAF_DEPTH > 0)) return;
      if (!opt.noTone && w > 8 && h > 8) {   // a flat second tone, low on the side away from the light
        const p = new Path2D(); p.rect(st.x0 - 2, st.y0 - 2, w + 4, h + 4); p.ellipse(st.x0 + w * 0.42, st.y0 + h * 0.36, w * 0.58, h * 0.6, 0, 0, TAU);
        g.save(); g.clip(); g.fillStyle = st.tone || 'rgba(42,22,48,.2)'; g.fill(p, 'evenodd'); g.restore(); g.fillStyle = fs;
      }
      const ls = g.strokeStyle, lw = g.lineWidth, lj = g.lineJoin;
      g.strokeStyle = IK_INK; g.lineWidth = (big > 14 ? 1.5 : big > 7 ? 1.25 : 1) * (opt.lw || 1); g.lineJoin = 'round'; g.stroke();
      g.strokeStyle = ls; g.lineWidth = lw; g.lineJoin = lj;
    },
  };
  return new Proxy(g, {
    get(t, k) { if (H[k]) return H[k]; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; },
    set(t, k, v) {
      if (k === 'fillStyle') {
        if (v && v.__ink) { st.tone = null; t.fillStyle = v.__ink[0] || '#888'; return true; }   // gradients become their top colour
        if (v === 'rgba(0,0,0,.28)') { t.fillStyle = 'rgba(40,16,60,.38)'; return true; }   // the ground shadow, in plum
      }
      t[k] = v; return true;
    },
  });
}
let INK_CCV = null, INK_CPEN = null;
function inkCrit(id, c, o, view) {
  o = o || { still: true }; view = view || 'side';
  const hT = o.hitT;
  let sx = 1, sy = 1, shut = !!o.happy;
  if (hT != null && hT >= 0 && hT < 0.4) { if (hT < 0.07) { sx = 1.3; sy = 0.72; } else { const u = (hT - 0.07) / 0.33; sx = 1 - 0.12 * Math.cos(u * 10) * (1 - u); sy = 1 + 0.14 * Math.cos(u * 10) * (1 - u); } if (hT < 0.3) shut = true; }
  const m = c.getTransform(), k = Math.min(6, Math.max(0.5, Math.hypot(m.a, m.b))), X0 = 46, Y0 = 50, WW = 92, HH = 80;
  if (!INK_CCV) { INK_CCV = document.createElement('canvas'); INK_CPEN = null; }
  const nw = Math.ceil(WW * k), nh = Math.ceil(HH * k); if (INK_CCV.width !== nw || INK_CCV.height !== nh) { INK_CCV.width = nw; INK_CCV.height = nh; }
  const g = INK_CCV.getContext('2d'); if (!INK_CPEN) INK_CPEN = inkPen(g);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, nw, nh); g.setTransform(k, 0, 0, k, X0 * k, Y0 * k);
  g.save(); g.translate(0, 21); g.scale(sx, sy); g.translate(0, -21);
  INK_RIG0[id](INK_CPEN, Object.assign({}, o, { shut }), view);
  g.restore();
  g.globalCompositeOperation = 'source-atop';
  if (hT != null && hT >= 0 && hT < 0.08) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-X0, -Y0, WW, HH); }
  else { g.fillStyle = 'rgba(64,34,128,.08)'; g.fillRect(-X0, -Y0, WW, HH);
    const lx = view === 'side' ? 16 : view === 'up' ? 12 : -12, ly = -14, w = g.createRadialGradient(lx, ly, 2, lx, ly, 56); w.addColorStop(0, 'rgba(255,214,130,.34)'); w.addColorStop(0.55, 'rgba(255,190,110,.12)'); w.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = w; g.fillRect(-X0, -Y0, WW, HH); }
  g.globalCompositeOperation = 'source-over';
  c.drawImage(INK_CCV, -X0, -Y0, WW, HH);
}
for (const id of ['bramble', 'pip', 'moss', 'luna', 'ash', 'sol']) {
  INK_RIG0[id] = CRIT_RIG[id];
  CRIT_RIG[id] = (c, o, v) => inkCrit(id, c, o, v);
  CRITTER_DRAW[id] = (c) => inkCrit(id, c, { still: true }, 'side');
}
