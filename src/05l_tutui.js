// ---------- Kyu's box and her pointer (Dec 14, 2026) ----------
// The box sits at the bottom left, inside #app so it turns with the game on a phone held upright. When she is talking
// it has a Next button (a tap anywhere on it, Enter, Space or the action key goes on); when she has set something to
// do it shows that one thing, and ticks when it is done.
let TUT_UI_KEY = '';
function tutUiSync() {
  const box = document.getElementById('kyuBox'); if (!box) return;
  let text = '', mode = '', over = false, skip = false;
  if (kyuOn()) {
    const st = tutStep();
    over = !!(TUT.les && st && st.panel && UI.cur === st.panel && G.state === 'hub');   // she is talking you through a screen
    const on = TUT.les && ((G.state === 'hub' && UI.cur === 'hub' && G.hub && !G.hub.visit) || (G.state === 'play' && UI.cur === null && G.tg) || over);
    if (on && st) { const say = tutSay(st); if (say) { text = say[TUT.line] || ''; mode = 'say'; } else { text = st.goal(); mode = TUT.ok ? 'ok' : 'goal'; } }
    skip = !!text && G.state === 'hub' && !TUT.les.free && !G.tg;
  }
  const ask = skip && TUT.skipAsk && performance.now() - TUT.skipAsk < 3500;
  const key = mode + '|' + text + '|' + (over ? 1 : 0) + (skip ? 1 : 0) + (ask ? 1 : 0);
  if (key === TUT_UI_KEY) return;
  TUT_UI_KEY = key;
  const low = over && box.classList.contains('low');
  box.hidden = !text; box.className = 'kyubox ' + mode + (G.state === 'play' ? ' night' : '') + (over ? ' ui' : '') + (low ? ' low' : '');
  document.getElementById('kyuText').textContent = text;
  document.getElementById('kyuNext').hidden = mode !== 'say';
  const sk = document.getElementById('kyuSkip'); if (sk) { sk.hidden = !skip; sk.textContent = ask ? 'Tap again to skip' : 'Skip'; sk.classList.toggle('ask', !!ask); }
  const hub = document.getElementById('hub'); if (hub) hub.classList.toggle('tut', !!text && G.state === 'hub');
}

// ---------- The arrow on the button to tap, and nothing else answers (Dec 19, 2026) ----------
// Ben: "walk you through simply with arrows pointing and guiding your clicks so you don't click the wrong things at
// first. Make it idiot proof." While a lesson is running, a step can name the button(s) to tap (pick). A gold arrow
// bobs over the first, each gets a gold ring, and every other button is dimmed and does not answer. Parts she is only
// talking about (spot) get a pale ring. All of it lives inside #app, so it turns with the game on an upright phone.
const TUT_FREE = '#kyuBox, #pauseBtn, [data-act="ritSkip"]';   // these always answer
let TUT_PICKED = [], TUT_PT = 0, TUT_SHOWN = null, TUT_SPOT = null, TUT_NUDGE = 0, TUT_REV = null, TUT_REV_T = 0;
const tutArr = (r) => (!r ? [] : Array.isArray(r) ? r : [r]);
function tutVisible(el) { if (!el || !el.isConnected || el.hidden || el.disabled) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
// where an element is, in #app's own coordinates (the game is turned a quarter on an upright phone)
function appRect(el) {
  const app = document.getElementById('app'), r = el.getBoundingClientRect();
  if (app.classList.contains('rot')) return { x: r.top, y: app.offsetHeight - r.right, w: r.height, h: r.width };
  const a = app.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height };
}
// the buttons the current step wants tapped (visible ones only)
function tutPicks() {
  const st = tutStep(); if (!st || !TUT.les || st.say || TUT.ok) return [];
  let els = st.pick ? tutArr(st.pick()) : [];
  // a step that waits for the action button: the arrow goes to that button the moment it shows
  if (st.only && st.only.length && G.state === 'hub' && UI.cur === 'hub' && G.hub && G.hub.near && st.only.concat(st.swap ? [st.swap.id] : []).includes(G.hub.near.id)) els = els.concat([document.getElementById('hubPrompt')]);
  return els.filter(tutVisible);
}
function tutSpots() { const st = tutStep(); if (!st || !TUT.les || !st.spot || TUT.ok || (st.panel && UI.cur !== st.panel)) return []; return tutArr(st.spot()).filter(tutVisible); }
// null: taps go where they like. Otherwise: the only things that answer (possibly nothing but her box).
function tutLock() {
  if (!TUT.les || !kyuOn() || TUT.les.free || TUT.les.loose) return null;
  const st = tutStep(); if (!st) return null;
  const home = G.state === 'hub' && UI.cur === 'hub' && !!G.hub && !G.hub.visit, inPanel = !!st.panel && UI.cur === st.panel;
  if (st.say) return home || inPanel ? [] : null;
  if (TUT.ok) return home || tutOpens(st) ? [] : null;
  const p = tutPicks();
  if (p.length) { TUT.stuck = 0; return p; }
  if (inPanel) return TUT.stuck > 2.5 ? null : [];   // the button has not appeared yet: wait a moment, but never trap anyone
  return home ? [] : null;
}
function tutLocked() { return !!tutLock(); }
// may Esc / Back close what is open? Not while she is pointing at something else.
function tutBackBlocked() { const L = tutLock(); if (!L) return false; return !L.some((el) => el.matches && el.matches('[data-act="back"], #hubDone')); }
function tutNudge() { TUT_NUDGE = performance.now(); if (!G.testMode) Snd.play('tick', 2); }
// scroll a list so the thing to tap is in view: clear of the screen's own footer and of Kyu's box
function tutReveal(el) {
  let sc = el.parentElement;
  while (sc && sc.id !== 'app') { const cs = getComputedStyle(sc); if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && sc.scrollHeight > sc.clientHeight + 4) break; sc = sc.parentElement; }
  if (!sc || sc.id === 'app') return;
  const a = appRect(el), b = appRect(sc); let top = b.y, bot = b.y + b.h;
  for (const ft of sc.children) if (ft.tagName === 'FOOTER' && !ft.contains(el) && getComputedStyle(ft).position === 'sticky') bot = Math.min(bot, appRect(ft).y);
  const box = document.getElementById('kyuBox');
  if (box && !box.hidden && box.classList.contains('ui')) { const k = appRect(box); if (box.classList.contains('low')) bot = Math.min(bot, k.y); else top = Math.max(top, k.y + k.h); }
  if (a.h > bot - top - 16) { if (Math.abs(a.y - (top + 8)) > 6) sc.scrollTop += a.y - (top + 8); return; }   // too tall to fit: show its top
  if (a.y < top + 8 || a.y + a.h > bot - 8) sc.scrollTop += a.y + a.h / 2 - (top + bot) / 2;
}
function tutPtrFrame(ts) {
  requestAnimationFrame(tutPtrFrame);
  const app = document.getElementById('app'), ptr = document.getElementById('tutPtr'), rings = document.getElementById('tutRings'); if (!app || !ptr || !rings) return;
  const dt = Math.min(0.1, (ts - TUT_PT) / 1000 || 0); TUT_PT = ts;
  if (!TUT.les && !TUT_PICKED.length && ptr.hidden && !rings.childElementCount) { if (app.classList.contains('tutlock')) app.classList.remove('tutlock'); return; }
  const st = tutStep();
  if (st && st.panel && UI.cur === st.panel && !st.say && !TUT.ok && !tutPicks().length) TUT.stuck += dt;
  const L = tutLock(), picks = L || [], spots = tutSpots();
  app.classList.toggle('tutlock', !!L);
  for (const el of TUT_PICKED) if (!picks.includes(el)) el.classList.remove('tutpick');
  for (const el of picks) if (!el.classList.contains('tutpick')) el.classList.add('tutpick');
  TUT_PICKED = picks.slice();
  // rings: gold on what to tap, pale on what she is talking about
  const quiet = !!(st && st.quiet);   // the button answers, but she does not point at it (Skip, while you are meant to watch)
  const want = (quiet ? [] : picks.map((el) => [el, 0])).concat(spots.map((el) => [el, 1]));
  // her box sits over the screen's footer (those buttons are switched off anyway) unless the thing she means is down there
  const box = document.getElementById('kyuBox');
  if (box && !box.hidden && box.classList.contains('ui')) { const zone = app.offsetHeight - (box.offsetHeight + 30); box.classList.toggle('low', !want.some(([el]) => { const r = appRect(el); return r.y + r.h > zone && r.y < app.offsetHeight; })); }
  // bring the thing she means into view when it changes, and once more as the screen settles
  const rev = (!quiet && picks[0]) || spots[0] || null;
  if (rev !== TUT_REV) { TUT_REV = rev; TUT_REV_T = performance.now(); }
  if (rev && performance.now() - TUT_REV_T < 700) tutReveal(rev);
  while (rings.childElementCount < want.length) rings.appendChild(document.createElement('i'));
  while (rings.childElementCount > want.length) rings.lastChild.remove();
  const nud = performance.now() - TUT_NUDGE < 420;
  want.forEach(([el, spot], i) => { const r = appRect(el), d = rings.children[i], pad = spot ? 5 : 4; d.className = (spot ? 'spot' : '') + (nud && !spot ? ' nudge' : ''); d.style.cssText = `left:${r.x - pad}px;top:${r.y - pad}px;width:${r.w + pad * 2}px;height:${r.h + pad * 2}px`; });
  // the arrow: on the first thing to tap; or on her Next when she has been waiting a while
  let tgt = quiet ? null : picks[0] || null;
  const say = st && tutSay(st);
  if (!tgt && say && L && performance.now() - TUT.say0 > 4500) { const nx = document.getElementById('kyuNext'); if (tutVisible(nx)) tgt = nx; }
  if (tgt) {
    let r = appRect(tgt);
    if (picks.length > 1) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const el of picks) { const q = appRect(el); x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x + q.w); y1 = Math.max(y1, q.y + q.h); } r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }   // any of several will do: the arrow sits over the group
    const up = r.y < 74, x = clamp(r.x + r.w / 2, 26, app.offsetWidth - 26);
    ptr.hidden = false; ptr.className = (up ? 'up' : '') + (nud ? ' nudge' : '');
    ptr.style.left = x + 'px'; ptr.style.top = (up ? r.y + r.h + 4 : r.y - 4) + 'px';
  } else if (!ptr.hidden) ptr.hidden = true;
  TUT_SHOWN = tgt;
  if (TUT.skipAsk && performance.now() - TUT.skipAsk >= 3500) { TUT.skipAsk = 0; tutUiSync(); }
}
function tutPtrInit() {
  requestAnimationFrame(tutPtrFrame);
  // a tap on anything she is not pointing at does nothing (her box, Pause and the planting Skip always answer)
  document.addEventListener('click', (e) => {
    const L = tutLock(); if (!L) return;
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest(TUT_FREE) || L.some((el) => el === t || el.contains(t))) return;
    e.stopPropagation(); e.preventDefault();
    if (t.closest('button, [data-act], .panel, #upBtn, #totemBtn')) tutNudge();
  }, true);
}
function tutFaceDraw() {
  const box = document.getElementById('kyuBox'); if (!box || box.hidden) return;
  const cv = document.getElementById('kyuFace'), c = cv.getContext('2d'), t = performance.now() / 1000;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  c.save(); c.beginPath(); c.arc(60, 60, 58, 0, TAU); c.clip();
  c.fillStyle = '#3a2a66'; c.fillRect(0, 0, 120, 120);
  c.translate(60, 134); c.scale(2.35, 2.35);
  drawKyu(c, { t, mv: 0, talk: box.classList.contains('say') ? 1 : 0, happy: box.classList.contains('ok'), look: 0.4 });
  c.restore();
  c.strokeStyle = '#ffd76b'; c.lineWidth = 4; c.beginPath(); c.arc(60, 60, 57, 0, TAU); c.stroke();
}
// drawn over the world: a gold arrow over the thing she points at, the ring under the thing she points at, and an arrow at the screen's edge when that thing is out of sight
function drawTutOver() {
  tutFaceDraw();
  const k = tutKyu(); if (!k || !kyuOn() || !(G.state === 'hub' || (G.tg && G.state !== 'menu'))) return;
  const W = ctx.canvas.width, H = ctx.canvas.height, SX = (x) => ROX + x * RK, SY = (y) => ROY + y * RK;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const m = k.wm;
  if (m) {
    const mx = SX(m.x), my = SY(m.y), pu = 0.5 + 0.5 * Math.sin(G.t * 4);
    ctx.save(); ctx.translate(mx, my + 6 * RK); ctx.scale(1, 0.42);
    ctx.strokeStyle = IK_INK; ctx.lineWidth = 6 * RK; ctx.setLineDash([12 * RK, 9 * RK]); ctx.lineDashOffset = -G.t * 26 * RK; ctx.beginPath(); ctx.arc(0, 0, (34 + pu * 6) * RK, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ffd76b'; ctx.lineWidth = 3 * RK; ctx.beginPath(); ctx.arc(0, 0, (34 + pu * 6) * RK, 0, TAU); ctx.stroke(); ctx.restore();
    const pad = 46 * RK, off = mx < pad || mx > W - pad || my < pad + 40 * RK || my > H - pad;
    if (off) {
      const cx = W / 2, cy = H / 2, a = Math.atan2(my - cy, mx - cx), ex = clamp(mx, pad, W - pad), ey = clamp(my, pad + 40 * RK, H - pad), b = Math.sin(G.t * 6) * 5 * RK;
      ctx.save(); ctx.translate(ex + Math.cos(a) * b, ey + Math.sin(a) * b); ctx.rotate(a); ctx.scale(RK, RK);
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-8, -15); ctx.lineTo(-2, 0); ctx.lineTo(-8, 15); ctx.closePath();
      ctx.fillStyle = '#ffd76b'; ctx.fill(); ctx.strokeStyle = IK_INK; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    }
  }
  // a gold arrow bobs over the thing she is asking for (Ben, Dec 14: no blue flame beside Kyu)
  if (m) {
    ctx.save(); ctx.translate(SX(m.x), SY(m.y - 54 + Math.sin(G.t * 5) * 5)); ctx.scale(RK, RK);
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(-15, -4); ctx.lineTo(-6, -4); ctx.lineTo(-6, -18); ctx.lineTo(6, -18); ctx.lineTo(6, -4); ctx.lineTo(15, -4); ctx.closePath();
    ctx.fillStyle = '#ffd76b'; ctx.fill(); ctx.strokeStyle = IK_INK; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }
}
