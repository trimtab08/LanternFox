// ---------- input ----------
const Input = {
  keys: new Set(), joy: { on: false, id: null, ox: 0, oy: 0, x: 0, y: 0 }, joyR: 56, pad: { x: 0, y: 0 }, touchUsed: false,
  move() {
    let x = 0, y = 0;
    const K = this.keys;
    if (K.has('KeyA') || K.has('ArrowLeft')) x -= 1;
    if (K.has('KeyD') || K.has('ArrowRight')) x += 1;
    if (K.has('KeyW') || K.has('ArrowUp')) y -= 1;
    if (K.has('KeyS') || K.has('ArrowDown')) y += 1;
    if (x || y) { const l = Math.hypot(x, y); MV.x = x / l; MV.y = y / l; return MV; }
    if (this.joy.on) {
      const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy, l = Math.hypot(dx, dy), R = this.joyR;
      if (l < R * 0.12) { MV.x = 0; MV.y = 0; return MV; }
      const m = Math.min(1, l / (R * 0.75));
      MV.x = dx / l * m; MV.y = dy / l * m;
      return MV;
    }
    MV.x = this.pad.x; MV.y = this.pad.y;
    return MV;
  },
};
const $ = (s) => document.querySelector(s);
function appXY(e) { return View.rot ? { x: e.clientY, y: window.innerWidth - e.clientX } : { x: e.clientX, y: e.clientY }; }
function setupInput() {
  window.addEventListener('keydown', (e) => {
    Snd.init();
    const atHome = UI.cur === 'hub';
    if ((atHome || (G.tg && UI.cur === null) || (tutStep() && tutStep().panel && tutStep().panel === UI.cur)) && (e.code === 'Enter' || e.code === 'Space') && tutStep() && tutStep().say) { e.preventDefault(); tutNext(); return; }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && (UI.cur === null || atHome)) e.preventDefault();
    Input.keys.add(e.code);
    if (e.repeat) return;
    if (UI.cur === 'visit') {
      const m = { Digit1: ['vPet', 'kitPower'], Digit2: ['vTalk'], Digit3: ['vTreat', 'kitEvolve'], Digit4: ['vReq'], KeyE: ['vTalk'] }[e.code];
      if (m) { const b = document.querySelector(m.map((a) => `#visit [data-act="${a}"]:not([disabled])`).join(',')); if (b) { b.click(); e.preventDefault(); } return; }
    }
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (G.state === 'play') { pauseGame(); e.preventDefault(); return; }
      if (G.state === 'pause' && UI.cur === 'pause') { resumeGame(); e.preventDefault(); return; }
      if (G.state === 'wild' && UI.cur === 'wild') { UI.leaveWild(); e.preventDefault(); return; }
      if (e.code === 'Escape') UI.back();
      return;
    }
    if (e.code === 'KeyT' && G.state === 'play' && !UI.cur) { placeTotem(); syncTotemBtn(true); return; }
    if (e.code === 'KeyU' && G.state === 'play' && !UI.cur) { openUpgrades(); return; }
    if (e.code === 'KeyU' && G.state === 'levelup' && !lvAuto()) { upgradesLater(); return; }
    if (atHome) {
      if (['KeyE', 'Enter', 'Space'].includes(e.code)) { const el = document.activeElement; if (e.code === 'Enter' && el && el.tagName === 'BUTTON') return; if (hubInteract()) e.preventDefault(); }
      if (e.code === 'KeyF') { UI.hubFeed(); return; }
      const tk = { KeyZ: 'speak', KeyX: 'song', KeyV: 'firefly' }[e.code];
      if (tk) { useTend(tk); return; }
      const n = parseInt(e.key, 10); if (n >= 1 && n <= 9) UI.pickGroup(n - 1);
      return;
    }
    if (UI.cur) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { e.preventDefault(); moveFocus(e.code.replace('Arrow', '').toLowerCase()); return; }
      if (UI.cur === 'wild') {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 3) { UI.pickWild(n - 1); return; }
      }
      if (UI.cur === 'levelup') {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 4) { UI.pickCard(n - 1); return; }
        if (e.code === 'KeyR') { UI.reroll(); return; }
        if (e.code === 'KeyB') { UI.toggleBanish(); return; }
      }
      if (UI.cur === 'chest' && (e.code === 'Space' || e.code === 'Enter')) {
        if (!UI.chestDone) { e.preventDefault(); UI.chestSkip(); }
        else if (!document.activeElement || document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); closeChest(); }
      }
    }
  });
  window.addEventListener('keyup', (e) => Input.keys.delete(e.code));
  window.addEventListener('blur', () => { Input.keys.clear(); Input.joy.on = false; if (G.state === 'play') pauseGame(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Input.keys.clear(); Input.joy.on = false; if (G.state === 'play') pauseGame(); Snd.suspend(); }
    else Snd.resume();
  });
  cv.addEventListener('pointerdown', (e) => {
    Snd.init();
    if (e.pointerType === 'touch') Input.touchUsed = true;
    const home = (G.state === 'hub' || G.state === 'visit' || G.state === 'spirit') && UI.cur === 'hub';
    if ((G.state !== 'play' && !home) || Input.joy.on) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    Input.joy.on = true; Input.joy.id = e.pointerId;
    const q = appXY(e);
    Input.joy.ox = Input.joy.x = q.x; Input.joy.oy = Input.joy.y = q.y;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  cv.addEventListener('pointermove', (e) => {
    const j = Input.joy;
    if (!j.on || e.pointerId !== j.id) return;
    const q = appXY(e);
    j.x = q.x; j.y = q.y;
    const dx = j.x - j.ox, dy = j.y - j.oy, l = Math.hypot(dx, dy), R = Input.joyR;
    if (l > R) { j.ox += dx / l * (l - R); j.oy += dy / l * (l - R); }
  });
  const end = (e) => { if (e.pointerId === Input.joy.id) { Input.joy.on = false; Input.joy.id = null; } };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('lostpointercapture', end);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('pointerdown', () => Snd.init(), { passive: true });
  // when the game is shown rotated (a portrait browser showing the landscape game), the browser reads swipes along the
  // wrong axis and menus can't scroll. So in that mode we scroll menus ourselves, in the game's own orientation.
  const RS = { el: null, id: 0, x: 0, y: 0, st: 0, sl: 0, moved: false, vx: 0, vy: 0, t: 0, lx: 0, ly: 0, block: 0 };
  const scroller = (t) => {
    for (let e = t; e && e !== appEl; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if ((/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1) || (/(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1)) return e;
    }
    return null;
  };
  document.addEventListener('pointerdown', (e) => {
    if (!View.rot || e.pointerType !== 'touch' || e.target === cv) return;
    const el = scroller(e.target);
    if (!el) return;
    RS.el = el; RS.id = e.pointerId; RS.x = RS.lx = e.clientX; RS.y = RS.ly = e.clientY; RS.st = el.scrollTop; RS.sl = el.scrollLeft; RS.moved = false; RS.vx = RS.vy = 0; RS.t = performance.now();
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (!RS.el || e.pointerId !== RS.id) return;
    // the app is turned 90°: moving a finger along the screen's x moves it along the game's y
    const ldx = e.clientY - RS.y, ldy = -(e.clientX - RS.x);
    if (!RS.moved && Math.hypot(ldx, ldy) > 8) RS.moved = true;
    if (!RS.moved) return;
    RS.el.scrollTop = RS.st - ldy; RS.el.scrollLeft = RS.sl - ldx;
    const now = performance.now(), dt = Math.max(1, now - RS.t);
    RS.vy = 0.8 * RS.vy + 0.2 * (-(-(e.clientX - RS.lx)) / dt); RS.vx = 0.8 * RS.vx + 0.2 * ((e.clientY - RS.ly) / dt);
    RS.lx = e.clientX; RS.ly = e.clientY; RS.t = now;
    e.preventDefault();
  }, { capture: true, passive: false });
  const endRS = (e) => {
    if (!RS.el || e.pointerId !== RS.id) return;
    const el = RS.el;
    if (RS.moved) {
      RS.block = performance.now() + 80;
      let vy = RS.vy, vx = RS.vx, last = performance.now();
      const glide = (now) => { const dt = now - last; last = now; el.scrollTop += vy * dt; el.scrollLeft -= vx * dt; vy *= Math.pow(0.994, dt); vx *= Math.pow(0.994, dt); if (Math.abs(vy) + Math.abs(vx) > 0.02) requestAnimationFrame(glide); };
      requestAnimationFrame(glide);
    }
    RS.el = null;
  };
  document.addEventListener('pointerup', endRS, true);
  document.addEventListener('pointercancel', endRS, true);
  // a drag that scrolled a menu is not a tap on whatever button it started on
  document.addEventListener('click', (e) => { if (performance.now() < RS.block) { e.stopPropagation(); e.preventDefault(); } }, true);
}
const padState = { prev: [], navT: 0, axDir: '' };
function pollPad(dt) {
  let pads = [];
  try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { pads = []; }
  let gp = null;
  for (const p of pads || []) if (p && p.connected) { gp = p; break; }
  if (!gp) { Input.pad.x = 0; Input.pad.y = 0; return; }
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, l = Math.hypot(ax, ay);
  if (l > 0.2) { const m = Math.min(1, (l - 0.2) / 0.7); Input.pad.x = ax / l * m; Input.pad.y = ay / l * m; } else { Input.pad.x = 0; Input.pad.y = 0; }
  const b = gp.buttons.map((x) => x && x.pressed);
  const pressed = (i) => b[i] && !padState.prev[i];
  if (b.some(Boolean)) Snd.init();
  if (UI.cur === 'hub') { if (pressed(0)) hubInteract(); if (pressed(9)) UI.back(); padState.prev = b; return; }
  if (pressed(9)) { if (G.state === 'play') pauseGame(); else if (G.state === 'pause') resumeGame(); }
  if (pressed(3) && G.state === 'play' && !UI.cur) { placeTotem(); syncTotemBtn(true); }
  if (pressed(2) && G.state === 'play' && !UI.cur) openUpgrades();
  if (UI.cur) {
    let dir = '';
    if (b[12] || ay < -0.6) dir = 'up'; else if (b[13] || ay > 0.6) dir = 'down'; else if (b[14] || ax < -0.6) dir = 'left'; else if (b[15] || ax > 0.6) dir = 'right';
    padState.navT -= dt;
    if (dir && (dir !== padState.axDir || padState.navT <= 0)) { moveFocus(dir); padState.navT = dir !== padState.axDir ? 0.35 : 0.16; }
    padState.axDir = dir;
    if (pressed(0)) { const el = document.activeElement; if (el && el.tagName === 'BUTTON' && UI.screenEl().contains(el)) el.click(); else focusFirst(UI.cur); }
    if (pressed(1)) { if (G.state === 'pause') resumeGame(); else UI.back(); }
  }
  padState.prev = b;
}
function focusables() {
  const s = UI.screenEl();
  if (!s) return [];
  return [...s.querySelectorAll('button:not([disabled])')].filter((b) => b.offsetParent !== null);
}
function focusFirst(id) {
  const s = document.getElementById(id);
  if (!s) return;
  const el = s.querySelector('[data-focus]:not([disabled])') || s.querySelector('button:not([disabled])');
  if (el) try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
}
function moveFocus(dir) {
  const els = focusables();
  if (!els.length) return;
  const cur = document.activeElement;
  if (!els.includes(cur)) { els[0].focus(); return; }
  const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let best = null, bs = Infinity;
  for (const el of els) {
    if (el === cur) continue;
    const q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, dx = x - cx, dy = y - cy;
    let main, side;
    if (dir === 'up') { main = -dy; side = Math.abs(dx); } else if (dir === 'down') { main = dy; side = Math.abs(dx); }
    else if (dir === 'left') { main = -dx; side = Math.abs(dy); } else { main = dx; side = Math.abs(dy); }
    if (main <= 4) continue;
    const s = main + side * 2.2;
    if (s < bs) { bs = s; best = el; }
  }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); Snd.play('tick', 2); }
}

// ---------- screens ----------
const UI = {
  cur: 'title', from: null, chestDone: true, cardLock: 0, banishMode: false, choices: [],
  screenEl() { return this.cur ? document.getElementById(this.cur) : null; },
  show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
    this.cur = id;
    syncTotemBtn(true, id); syncUpBtn(true, id); tutUiSync();
    const pb = $('#pauseBtn'), pon = id === null && G.state === 'play' && !G.arena;
    $('#arena').hidden = !(G.arena && id === null);
    pb.classList.toggle('on', pon);
    if (pon) { pb.querySelector('kbd').hidden = Input.touchUsed; View.pauseW = pb.offsetWidth || 44; View.pauseB = pb.offsetTop + pb.offsetHeight; }
    $('#toasts').classList.toggle('low', id !== null && id !== 'hub');
    $('#toasts').classList.toggle('night', id === null);
    $('#hub').hidden = id !== 'hub';
    if (id && id !== 'hub') requestAnimationFrame(() => focusFirst(id));
  },
  hud() { const a = document.activeElement; if (a && a.blur && a !== document.body) a.blur(); this.show(null); },
  back() {
    if (tutBackBlocked()) { tutNudge(); return; }   // Kyu is pointing at something else: Back and Esc wait
    if (this.cur === 'evoshow') { if (!evsTap()) this.evoShowDone(); return; }   // Esc: skip to the new form, then leave
    if (this.cur === 'wild') { this.leaveWild(); return; }
    if (this.cur === 'hub' && (this.satOpen || this.tendOpen)) { this.satOpen = false; this.tendOpen = false; this.hubHud(); return; }
    if (this.cur === 'hub' && G.state === 'hub' && G.hub && (G.hub.holdDecor || G.hub.sel >= 0)) { this.hubDone(); return; }
    if (this.cur === 'kitchen' && G.state === 'hub' && this.kCooked) { const n = this.kCooked; this.kCooked = 0; this.hubShow(); startFeast(n); return; }
    if (this.cur === 'settings' && this.from === 'pause') { this.pause(); return; }
    if (this.cur === 'settings' && this.from === 'hub' && G.state === 'hub') { this.hubShow(); return; }
    if (G.state === 'spirit' && ['den', 'evolve', 'settings', 'guide'].includes(this.cur) && this.fromKit && G.hub) { this.fromKit = false; G.hub.visit = { ent: KIT_ENT, kind: 'kitsune', t0: G.t, line: kitThanks(this.cur) }; this.visit(); return; }
    if (G.state === 'spirit' && this.cur !== 'hub') { this.fromKit = false; if (G.hub) G.hub.visit = null; this.hubShow(); return; }
    if (this.cur === 'hub' && G.state === 'spirit') { Snd.play('click'); leaveSpirit(); this.hubShow(); return; }
    if ((G.state === 'hub' || G.state === 'visit') && ['select', 'den', 'quests', 'guide', 'nights', 'bless', 'friends', 'evolve', 'kitchen', 'heart', 'garden', 'glade', 'trader', 'fam', 'seedcart', 'decor', 'visit', 'hmenu', 'ritual'].includes(this.cur)) { this.hubShow(); return; }   // 'ritual': Kyu's Plant panel (Dec 17: Not now did nothing)
    if (this.cur === 'hub') { if (G.state === 'visit') { Snd.play('click'); enterHub(); this.hubShow(); } else this.title(); return; }
    if (['select', 'den', 'quests', 'settings', 'guide', 'nights', 'bless'].includes(this.cur)) this.title();
  },
  // the Spell Arena's sheet: every ability as a tile, then level, boosts and practice gloom
  arena() {
    const A = G.arena; if (!A) return;
    const L = arenaList(), tile = (id) => { const sid = arenaShown(id), on = A.on.includes(id); return `<button class="atile${on ? ' on' : ''}" data-act="aW" data-id="${id}" aria-pressed="${on}"><img alt="" src="${SPR.iconUrl[sid] || SPR.iconUrl[id] || ''}"><span>${WEAPONS[sid].name}</span></button>`; };
    const seg = (act, cur, opts) => `<div class="aseg">${opts.map(([v, t]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-act="${act}" data-id="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div>`;
    const chip = (act, id, on, t) => `<button class="achip${on ? ' on' : ''}" data-act="${act}" data-id="${id}" aria-pressed="${on}">${t}</button>`;
    $('#aSheet').innerHTML = `
      <div class="arow"><h3>Level</h3>${seg('aLv', A.lv, [[1, '1'], [3, '3'], [5, 'Max'], ['evo', 'Evolved']])}<span class="agap"></span><button class="btn sm" data-act="aAll">All on</button><button class="btn sm" data-act="aNone">All off</button></div>
      <div class="agrid">${L.base.map(tile).join('')}</div>
      <h3>Realm abilities</h3><div class="agrid">${L.realm.map(tile).join('')}</div>
      <div class="arow"><h3>Boosts</h3>${ARENA_BOOSTS.map((b) => chip('aBoost', b, A.boosts.includes(b), PASSIVES[b].name)).join('')}${chip('aCards', 'x', A.cards, 'Wild Card powers')}</div>
      <div class="arow"><h3>Practice gloom</h3>${seg('aFoes', A.foes, [['none', 'None'], ['few', 'Few'], ['crowd', 'Crowd']])}${chip('aWalk', 'x', A.walk, 'They come at you')}${chip('aTough', 'x', A.tough, 'Tough')}</div>
      <div class="arow"><h3>Ground</h3>${seg('aLand', A.land, ARENA_LANDS.map((k) => [k, LANDS[k].short || LANDS[k].name]))}</div>`;
    $('#aSlowBtn').textContent = 'Speed ' + (A.slow === 1 ? '1x' : A.slow === 0.5 ? '1/2' : '1/4');
    $('#aOpenBtn').textContent = $('#aSheet').hidden ? 'Spells' : 'Hide';
    const open = !$('#aSheet').hidden, wide = View.cssW >= View.cssH * 1.25;   // the view slides so the open sheet never hides you: left on a wide screen, up on a tall one
    A.camX = open && wide ? (G.vw || 800) * Math.min(0.23, 180 / View.cssW) : 0; A.camY = open && !wide ? (G.vh || 600) * 0.25 : 0;
  },
  title() {
    if (G.state !== 'menu') enterMenu();
    const d = Save.d;
    $('#tPetals').textContent = fmtNum(d.petals);
    const s = d.stats;
    $('#tMeta').textContent = s.runs ? `Best night ${fmtTime(s.bestTime)} · Level ${s.bestLevel} · ${fmtNum(s.kills)} gloomlings defeated${s.wins ? ' · Dawns ' + s.wins : ''}` : 'Survive six minutes, then beat the dawn boss.';
    const done = QUESTS.filter((q) => d.quests[q.id]).length;
    $('#qBadge').textContent = (() => { const n = tasksReady(); return n ? n + ' to claim' : done + '/' + QUESTS.length; })();
    $('#gBadge').textContent = guideCount() + '/' + (GROVE_KEYS.length + WILD_KEYS.length);
    const sc = sanct(), news = sc.seeds.length + sc.arrivals.length;
    $('#sBadge').textContent = news ? String(news) : '';
    $('#sBadge').classList.toggle('new', news > 0);
    this.from = 'title';
    this.show('title');
  },
  select() {
    const d = Save.d, c = questCtx();
    $('#critters').innerHTML = CHARS.map((ch) => {
      const un = d.chars.includes(ch.id), sel = d.sel === ch.id, q = QUESTS.find((x) => x.id === ch.req);
      const w = WEAPONS[ch.weapon];
      const FM = FAMS[ch.id], fr = famRec(ch.id);
      const prog = un ? '' : fr && fr.st === 'dark' ? `<span class="req">Its shadow waits in the Field of Familiars. Bring it ${esc(RECIPES[FM.food].name)} (${fr.fed}/${FM.n})</span>` : FM ? `<span class="req">Lost in ${esc(LANDS[FM.land].name)}. Grow bigger, then reach ${famNeedText(FM.need)} of forest there and loop its shadow</span>` : '';
      const nab = un && fr ? FAM_ABIL[ch.id].filter((a, i) => fr.trust >= TRUST_AT[i]).length : 0;
      return `<button class="crit${sel ? ' sel' : ''}${un ? '' : ' locked'}" data-act="sel" data-id="${ch.id}" aria-pressed="${sel}">
        <img class="por" alt="" src="${un && evoStage(ch.id) ? evoUrl(ch.id, evoStage(ch.id)) : SPR.portrait[ch.id]}">
        <span class="cn">${esc(ch.name)}${d.stats.winChars[ch.id] ? '<i class="sun" title="Brought the dawn"></i>' : ''}</span>
        <span class="cs">${esc(un ? evoName(ch.id) : ch.species)}${un && evoStage(ch.id) ? ` <i class="evst">${'✦'.repeat(evoStage(ch.id))}</i>` : ''}</span>
        ${un ? `<span class="cw">${iconImg(ch.weapon, 'ico sm')}${esc(w.name)}</span><span class="cb">${nab}/3 abilities unlocked</span>` : prog}
      </button>`;
    }).join('');
    const AB = famAbils(), on = famSel().map((a) => a.key);
    $('#abilRow').innerHTML = `<div class="gl"><b>Innate abilities: ${on.length}/3 chosen</b><span>${AB.length > 3 ? 'Pick up to three, from any familiar. ' : ''}Build trust with your familiars in the Sanctuary to unlock more.</span></div><div class="gb seg lands abrow">${AB.map((a) => `<button class="btn sq${on.includes(a.key) ? ' on' : ''}" data-act="abTog" data-id="${a.key}" aria-pressed="${on.includes(a.key)}"><b>${esc(a.name)}</b><small>${esc(CHAR_BY[a.id].name)} · ${esc(a.desc)}</small></button>`).join('')}</div>`;
    const land = pickLand();
    $('#landRow').innerHTML = `<div class="gl"><b>Land: ${esc(LANDS[land].name)}</b><span>${esc(LANDS[land].desc)}${LANDS[land].twistDesc ? ` <b class="twist">${esc(LANDS[land].twist)}:</b> ${esc(LANDS[land].twistDesc)}.` : ''}${REALM_ABIL[land] ? ` <b class="rab">${iconImg(REALM_ABIL[land], 'ico xs')}${esc(WEAPONS[REALM_ABIL[land]].name)}</b> can only be learned here.` : ''}${LANDS[land].hp > 1 ? ` Gloom +${Math.round((LANDS[land].hp - 1) * 100)}% health, moonpetals ×${LANDS[land].petals}.` : ''}</span></div>
      <div class="gb seg lands">${LAND_KEYS.map((k) => { const un = landUnlocked(k), L = LANDS[k]; return `<button class="btn sq land${k === land ? ' on' : ''}${un ? '' : ' locked'}" data-act="land" data-id="${k}" aria-pressed="${k === land}" ${un ? '' : 'disabled'} title="${un ? esc(L.name) : 'Bring the dawn in ' + esc(LANDS[L.req].name) + ' to unlock'}">${iconImg('land_' + k, 'ico sm')}<span>${un ? esc(L.short) : 'Locked'}</span></button>`; }).join('')}</div>`;
    const HB = buffLines(homeBuffs()), lb = landBestM2(land);
    const SW = swarmOf(), SB = buffLines(swarmBuff(SW));
    $('#homeBuffs').textContent = (lb ? `Best here: ${fmtArea(lb)} of forest. ` : 'Grow as much forest as you can. ') + (HB.length ? 'From your Sanctuary: ' + HB.join(' · ') : '') + (SW.length ? ` · Your swarm of ${SW.length}: ` + SB.join(' · ') : '') + (() => { const m = mealNow(); return m ? ` · Tonight's meal, ${RECIPES[m.k].name}: ${mealText(m)}` : areaOpen('picnic') ? ' · No meal served tonight: the campfire can give you a boon' : ''; })();
    const lm = d.loopMode === 'snare' ? 'snare' : 'bloom';
    $('#loopRow').innerHTML = `<div class="gl"><b>Loop: ${lm === 'snare' ? 'Snare' : 'Bloom'}</b><span>${lm === 'snare' ? 'Loops plant a grove and tangle the gloom inside in vines. Only gloom that dies inside a grove makes it grow.' : 'Loops purify the gloom they trap and plant a grove. What falls inside or near a grove makes it grow.'}</span></div>
      <div class="gb seg"><button class="btn sq wide${lm === 'bloom' ? ' on' : ''}" data-act="loopmode" data-id="bloom" aria-pressed="${lm === 'bloom'}">Bloom</button><button class="btn sq wide${lm === 'snare' ? ' on' : ''}" data-act="loopmode" data-id="snare" aria-pressed="${lm === 'snare'}">Snare</button></div>`;
    const g = $('#gloomRow');
    if (d.gloomMax > 0) {
      const m = gloomMods(d.gloom);
      g.innerHTML = `<div class="gl"><b>Gloom ${d.gloom}</b><span>${d.gloom ? `Foes +${Math.round((m.hp - 1) * 100)}% health, +${Math.round((m.dmg - 1) * 100)}% damage · moonpetals ×${m.petals.toFixed(1)}` : 'The usual night. Win to unlock deeper gloom.'}</span></div>
        <div class="gb"><button class="btn sq" data-act="gloom-" aria-label="Less gloom" ${d.gloom <= 0 ? 'disabled' : ''}>−</button><button class="btn sq" data-act="gloom+" aria-label="More gloom" ${d.gloom >= d.gloomMax ? 'disabled' : ''}>+</button></div>`;
      g.hidden = false;
    } else g.hidden = true;
    $('#sPetals').textContent = fmtNum(d.petals);
    this.show('select');
  },
  den() {
    const d = Save.d;
    $('#dPetals').textContent = `${d.sp || 0} stat point${(d.sp || 0) === 1 ? '' : 's'}`;
    $('#shop').innerHTML = SHOP.map((it) => {
      const r = d.up[it.id] || 0, max = r >= it.max, cost = max ? 0 : 1, can = !max && (d.sp || 0) >= 1;
      const pips = Array.from({ length: it.max }, (_, i) => `<i class="${i < r ? 'f' : ''}"></i>`).join('');
      return `<button class="shopi${can ? ' can' : ''}${max ? ' max' : ''}" data-act="buy" data-id="${it.id}" ${max ? 'aria-disabled="true"' : ''}>
        ${iconImg(it.id === 'luck' ? 'clover' : it.id === 'growth' ? 'jar' : it.id === 'might' ? 'fang' : it.id, 'ico')}
        <span class="sn">${esc(it.name)}</span><span class="pips">${pips}</span><span class="sd">${esc(it.desc)}</span>
        <span class="cost">${max ? 'Maxed' : '1 stat point'}</span></button>`;
    }).join('');
    const spent = SHOP.reduce((a, it) => a + (d.up[it.id] || 0), 0);
    $('#refundBtn').disabled = spent <= 0;
    this.show('den');
  },
  guide(tab) {
    this.gtab = tab || this.gtab || 'groves';
    const gd = Save.d.guide;
    for (const b of document.querySelectorAll('#guide .tab')) { const on = b.dataset.id === this.gtab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }
    $('#gCount').textContent = `${guideCount()} / ${GROVE_KEYS.length + WILD_KEYS.length} found`;
    let html = '';
    if (this.gtab === 'groves') {
      html += `<div class="ess">${ESS.map((e) => `<div class="echip" style="--c:${ESSENCE[e].col}">${iconImg('e_' + e, 'ico')}<div><b>${esc(ESSENCE[e].name)}</b><span>from ${esc(ESSENCE[e].from)}</span><em>${esc(ESSENCE[e].does)}</em></div></div>`).join('')}</div>`;
      html += `<p class="hint small gnote">Fill a grove mostly with one kind of gloom for a pure grove, or mix two kinds to grow a hybrid. A kind is discovered when its grove reaches the Grove stage.</p>`;
      html += '<div class="ggrid">' + GROVE_KEYS.map((k) => {
        const n = gd.g[k] || 0, es = k.split('+');
        const recipe = es.map((e) => `<span class="rc" style="--c:${ESSENCE[e].col}">${iconImg('e_' + e, 'ico xs')}${esc(ESSENCE[e].from)}</span>`).join('<i>+</i>');
        return `<div class="gcard${n ? '' : ' unk'}"><img class="gart" alt="" src="${groveUrl(k, !n)}"><b>${n ? esc(GROVES[k].name) : '???'}</b><span class="recipe">${recipe}</span><span class="gsig">${n ? esc(GROVES[k].sig) : 'Grow it to the Grove stage to discover it.'}</span>${n ? `<span class="gn">Grown ${n}×</span>` : ''}</div>`;
      }).join('') + '</div>';
    } else if (this.gtab === 'home') {
      const S = sanct();
      html = `<div class="gsec"><h3>Lands have edges</h3><p class="hint small">Every night is fought on a land with a gloom wall around it, and it starts in a small clearing of light: the rest lies under deep gloom. Groves only take root in the light. Press the totem button (T) to plant a totem where you stand: it pushes the gloom back in a widening circle. You start each night with one, and every grove earns another when it first becomes a Wildwood, and at each stage after. The gloom gnaws at totems, so guard them; a loop around a totem mends it. If a totem falls, its light closes and the groves it sheltered wither, a stage at a time, until another totem covers them. In the deep gloom your trail fades fast and the gloom bites harder.</p><p class="hint small">The forest at the top of the screen is how much of the land your groves have turned green in the light, in square meters. Each land's own keepsake comes home when you grow at least ${fmtArea(LAND_KS_M2[1])} of forest, and grander the more you grow (★2 at ${fmtArea(LAND_KS_M2[2])}, ★3 at ${fmtArea(LAND_KS_M2[3])}, ★4 at ${fmtArea(LAND_KS_M2[4])}, ★5 at ${fmtArea(LAND_KS_M2[5])}).</p></div>`;
      html += `<div class="gsec"><h3>Heartseeds</h3><p class="hint small">Each night your lantern carries the Heart Tree's life into a dying realm, and the realm sends one Heartseed back, however the night went. The quest board pays more, a rare one sometimes glows out in the night (follow the gold arrow), and big marks of forest grown send one each. A Heartseed can go two ways. Planted at the Heart Tree it lights a lantern path to a new place (the Moonwell Pond, the Campfire Meadow, the Firefly Glade, the Garden Grove or the Wildflower Meadow), or grows a place you have: 1 seed to open, then 1, 1, 2 and 2 to grow. Planted in the Moonwell grove it grows into a totem. Every seed you plant, either way, grows the Heart Tree, and each level of the tree is a blessing.</p></div>`;
      html += `<div class="gsec"><h3>Who comes home</h3><p class="hint small">Every animal still safe when the night ends (at dawn, or when you fall) walks home with you. Animals carried off by gloomhounds do not, unless you catch the hound. At home each animal needs a home: the Heart Tree shelters ${heartHomes()} of any kind (more as it grows), and every grove you grow in the Moonwell grove houses more. Animals with no home yet wait in the Moonwell.</p></div>`;
      html += `<div class="gsec"><h3>The Moonwell grove</h3><p class="hint small">Step into the Moonwell and talk to Kyu by the moon pool. Choose how many Heartseeds to plant and how many moonpetals to spend, then watch. Each Heartseed flies out into the gloom and grows into a totem: the gloom falls back, and the totem carries the boon you chose for it into every night (more damage, more health, a wider light and so on). Walk up to a totem to carve a different boon whenever you like; nothing is lost. The moonpetals lay patches of ground on the lit earth and grow them, stage by stage. Where everything lands is up to chance. Under Customize you can tilt that chance: how much of each kind of ground, whether the moonpetals are shared evenly or in lucky bursts, small or large patches, and irregular ground or perfect circles. Groves give homes to the animals you bring back, and a small bonus of their own from Thicket up. The Den in the clearing lists everything you carry into the night.</p></div>`;
      html += `<div class="gsec"><h3>Animals at home and tending</h3><p class="hint small">Animals you keep safe in the night come home and move into your Moonwell groves. Walk up to one to pet it or talk. Their job is the feast: each friend at the table makes tonight's meal stronger. The Heart Tree also teaches tending gifts: ${TEND_KEYS.map((id) => `<b>${esc(TENDING[id].name)}</b> (level ${TENDING[id].lv})`).join(', ')}.</p></div>`;
      html += `<div class="gsec"><h3>The campfire and tonight's meal</h3><p class="hint small">Every grove you grow in the night lets you forage an ingredient of its kind: Moonberries from blossom, Starlight Dew from glow, Rosehips from thorn, Glowcaps from spore and Acorns from root. The Garden Grove grows more. Pick two at the campfire and stir: one stir cooks a pot, a helping for every seat at the table if the pantry holds enough, and a stir in the green makes two helpings from each pair. Then serve one dish as tonight's meal. Each dish gives a different boon for your next night (damage, health, speed, experience and so on), and every friend who sits down adds 15% to it; a friend who likes the dish counts as one and a half, and one who loves it as two. The table has 3 seats, and one more each time the Campfire Meadow grows. The meal lasts one night.</p></div>`;
      html += `<div class="gsec"><h3>The farm, the meadow and Tansy</h3><p class="hint small">Plant an ingredient in a crop row at the Garden Grove. It ripens after your next night, or within a minute if you water it (walk up to it, or draw a loop around the rows). Each crop drinks once a day. Tansy the Peddler, in the clearing, sells plants from home and from every realm you have played, and so does the Seed Cart in the Wildflower Meadow and the Plant button in the Moonwell grove. Plant them anywhere you like, and dig them up for half back.</p></div>`;
      html += `<div class="gsec"><h3>Fireflies</h3><p class="hint small">Fireflies gather around your groves in the night, and each realm has its own kind. Touch one or draw a loop around it to catch it. The first of each kind pays triple. They come home with you and glow around the Sanctuary. Once the Firefly Glade is open, choose a swarm there: they fly with you into every night, lighting up your groves, and each kind gives a small bonus.</p></div>`;
      html += `<div class="gsec"><h3>Requests</h3><p class="hint small">After every night up to three of the animals out and about ask you for something: a firefly from your glade, a dish, your song, or to restore more of a land. Look for the ! over their heads. A green heart means you have it: walk up to them to hand it over for moonpetals and ingredients. Anyone who asked for the dish you serve sits down first.</p></div>`;
    } else if (this.gtab === 'forest') {
      const best = Save.d.stats.bestStage || 0, bl = Save.d.stats.bestLv || 0;
      html += `<p class="hint small gnote">Forests never stop growing. Every gloom that falls inside feeds them. After Wildwood they keep levelling up forever: elves move in, villages rise, and the forest keeps getting stronger. Your best forest: <b>${esc(STAGES[best] || 'Meadow')}${bl ? ' · Lv ' + bl : ''}</b>.</p>`;
      html += '<div class="ggrid stages">' + STAGES.map((st, i) => `<div class="gcard${i <= best ? '' : ' unk'}"><b>${i + 1}. ${i <= best + 1 ? esc(st) : '???'}</b><span class="gsig">${i <= best + 1 ? esc(STAGE_DESC[i]) : 'Grow a bigger forest to find out.'}</span><span class="gn">${i <= 3 ? 'Growth ' + STAGE_AT[i] : 'Forest Lv ' + forestLv(STAGE_AT[i])}</span></div>`).join('') + '</div>';
      html += `<p class="hint small gnote">Elves come from your forest's strongest essence:</p><div class="ggrid wild">` + ELF_KEYS.map((k) => { const d = ELF_KINDS[k]; return `<div class="gcard${best >= 5 ? '' : ' unk'}"><img class="gart" alt="" src="${SPR.elfUrl[k]}"><b>${best >= 5 ? esc(d.name) : '???'}</b><span class="gsig">${esc(d.role)}</span><span class="gn" style="color:${ESSENCE[k].col}">${esc(ESSENCE[k].name)} villages</span></div>`; }).join('') + '</div>';
      html += bossGuideHTML();
      html += `<p class="hint small gnote">Lands to restore. Bring the dawn in one to open the next:</p><div class="ggrid wild">` + LAND_KEYS.map((k) => { const L = LANDS[k], un = landUnlocked(k); return `<div class="gcard${un ? '' : ' unk'}">${iconImg('land_' + k, 'gart')}<b>${esc(L.name)}</b><span class="gsig">${esc(L.twist)}: ${esc(L.twistDesc)}.</span><span class="gn">${un ? 'Dawns: ' + ((Save.d.landWins || {})[k] || 0) : 'Locked'}</span></div>`; }).join('') + '</div>';
    } else {
      html += '<div class="ggrid wild">' + WILD_KEYS.map((k) => {
        const n = gd.w[k] || 0, d = WILDLIFE[k];
        return `<div class="gcard${n ? '' : ' unk'}"><img class="gart" alt="" src="${wildUrl(k, !n)}"><b>${n ? esc(d.name) : '???'}</b><span class="gsig">${esc(d.desc)}</span>${d.realm ? `<span class="gn realm">Only in the ${esc(LANDS[d.realm].name.replace(/^The /, ''))}</span>` : ''}${n ? `<span class="gn">Met ${n}×</span>` : ''}</div>`;
      }).join('') + '</div>';
      const s = Save.d.stats;
      html += `<p class="hint small gnote">Wildlife makes you stronger: every animal in your groves gives +2% damage and experience. Gloomhounds will try to carry them off. Catch a hound to rescue its prey. Animals safe at the end of a run: <b>${fmtNum(s.saved)}</b> · rescued: <b>${fmtNum(s.rescued)}</b></p>`;
    }
    $('#gbody').innerHTML = html;
    this.show('guide');
  },
  hubShow() {
    this.show('hub');
    // the world has the focus here, so Enter and Space talk to landmarks instead of a leftover button
    const el = document.activeElement; if (el && el !== document.body && el.blur) el.blur();
    this.hubHud();
    this.hubPrompt(G.hub && G.hub.near);
  },
  hubHud() {
    wgHud();
    if (!G.hub) return;
    const s = sanct(), visit = G.state === 'visit', h = G.hub;
    $('#hPetals').textContent = fmtNum(Save.d.petals);
    $('#hSeedsN').textContent = String(s.hs);
    $('#hSeeds').hidden = visit || !(s.hs > 0);
    $('#hSeeds').classList.toggle('glow', s.hs > 0);
    const tOn = homeTrailOn(), tb = $('#hTrail'); tb.hidden = visit; tb.classList.toggle('off', !tOn); tb.setAttribute('aria-pressed', String(tOn)); tb.setAttribute('aria-label', `Light trail: ${tOn ? 'on' : 'off'}`);
    $('#hLeave').hidden = !visit; $('#hMenu').hidden = visit; $('#hVisit').hidden = !visit;
    $('#satBtn').hidden = visit; $('#tendBtn').hidden = visit;
    if (G.state === 'spirit') {
      for (const id of ['#hSeeds', '#hMenu', '#satBtn', '#tendBtn', '#hubDone', '#satchel', '#tendBar', '#hTrail']) { const el = $(id); if (el) el.hidden = true; }
      $('#hLeave').hidden = false; $('#hVisit').hidden = false;
      $('#hLeave').textContent = 'Back to the Sanctuary';
      $('#hLevel').textContent = 'The Spirit Realm';
      $('#hNext').textContent = Save.d.kitMet ? `${KIT_NAME} waits at the heart of the pond` : 'Someone is waiting at the heart of the pond';
      const tch = Input.touchUsed || coarsePointer();
      $('#hubHint').innerHTML = tch ? 'Walk to the kitsune to speak with her. The far gate leads home.' : 'Walk to the kitsune and press <kbd>E</kbd> to speak. The far gate (or <kbd>Esc</kbd>) leads home.';
      return;
    }
    if (visit) {
      const n = G.hub.night, ch = CHAR_BY[n.char];
      $('#hLevel').textContent = `A night with ${ch ? ch.name : 'Kit'} · ${fmtTime(n.t)}${n.won ? ' · dawn' : ''}`;
      $('#hNext').textContent = `${fmtNum(n.trees || 0)} trees grown · ${new Date(n.id).toLocaleDateString()}`;
      $('#satchel').hidden = true; $('#tendBar').hidden = true; $('#hubHint').textContent = 'A memory of a past night. Nothing here can change.';
      return;
    }
    if (h.sel >= s.seeds.length) h.sel = -1;
    // the satchel: one button, and a tray of keepsakes grouped by kind and stars
    const groups = satGroups(), held = h.sel >= 0 ? s.seeds[h.sel] : null;
    $('#satN').textContent = s.seeds.length ? String(s.seeds.length) : '';
    $('#satBtn').classList.toggle('holding', !!held);
    $('#satBtn').classList.toggle('empty', !s.seeds.length); if (!s.seeds.length && !h.holdDecor) $('#satBtn').hidden = true;   // nothing to carry now that keepsakes are gone
    $('#satImg').src = held ? SPR.pieceUrl[held.k] : SPR.iconUrl.satchel;
    $('#satLab').textContent = held ? 'Put away' : 'Satchel';
    $('#satchel').hidden = !this.satOpen || !s.seeds.length;
    $('#satchel').innerHTML = groups.map((g, gi) => { const d = KEEPSAKES[g.k], on = held && held.k === g.k && held.t === g.t; return `<button class="seed${on ? ' on' : ''}" data-act="seed" data-id="${g.i}" aria-pressed="${!!on}" title="${esc(d.name)}: ${esc(d.desc)}">${!Input.touchUsed && gi < 9 ? `<kbd>${gi + 1}</kbd>` : ''}<img alt="" src="${SPR.pieceUrl[g.k]}"><span class="st">${starStr(g.t)}</span><span class="sk">${esc(d.name)}</span>${g.n > 1 ? `<b class="cnt">×${g.n}</b>` : ''}</button>`; }).join('');
    // tending gifts: one button that opens the four
    const wn = (sanct().arrivals || []).length, cp = campers();
    const anyReady = TEND_KEYS.some((id) => tendOpen(id) && tendReady(id));
    $('#tendDot').hidden = !anyReady; $('#tendBtn').classList.toggle('ready', anyReady);
    $('#tendBtn').hidden = !TEND_KEYS.some((id) => tendOpen(id));
    $('#tendBar').hidden = !this.tendOpen || $('#tendBtn').hidden;
    $('#tendBar').innerHTML = TEND_KEYS.map((id) => { const T = TENDING[id], open = tendOpen(id), on = id === 'speak' && canSpeak(), ready = open && tendReady(id), cd = ((h.cd && h.cd[id]) || 0) > G.t; return `<button class="tend${open ? '' : ' locked'}${on ? ' on' : ''}${ready ? ' ready' : ''}${cd ? ' cd' : ''}" data-act="tend" data-id="${id}" title="${esc(T.name)}: ${esc(T.desc)}" aria-label="${esc(T.name)}">${Input.touchUsed || coarsePointer() ? '' : `<kbd>${T.key}</kbd>`}${iconImg('tend_' + id)}<span>${open ? esc(T.short) : 'Heart Lv ' + T.lv}</span></button>`; }).join('');
    // the menu gets a dot when something there wants you
    $('#hMenuDot').hidden = !wn && !tasksReady();   // animals waiting for a home, or a task to claim at the quest board
    const sel = h.sel >= 0 ? s.seeds[h.sel] : null;
    const touch = Input.touchUsed || coarsePointer();
    const done = $('#hubDone'); done.hidden = !(h.holdDecor || sel);
    if (!done.hidden) done.innerHTML = (h.holdDecor ? 'Done planting' : 'Put it away') + (touch ? '' : ' <kbd>Esc</kbd>');
    $('#hPrompts').classList.toggle('under', !!(this.satOpen || this.tendOpen));
    $('#satBtn').parentNode.classList.toggle('solo', $('#tendBtn').hidden);   // no gifts yet: the satchel takes the corner
    $('#hubHint').textContent = h.inWG && h.holdDecor ? `Planting: walk where you want it and ${touch ? 'tap Plant here' : 'press E'}. ${touch ? 'Tap Done' : 'Esc'} when you're finished`
      : h.inWG ? (blankTotems() ? 'A totem is waiting for its boon: walk up to it and carve one' : h.rit ? 'Kyu is planting your grove' : `${kyuOn() ? 'Talk to Kyu by the moon pool' : 'Stand by the moon pool'} to plant Heartseeds and spend moonpetals on your grove`)
      : h.holdDecor ? `Planting: walk where you want it and ${touch ? 'tap Plant here' : 'press E'}. ${touch ? 'Tap Done' : 'Esc'} when you're finished`
      : sel ? `Holding the ${KEEPSAKES[sel.k].name}: draw a loop on open ground to place it, or onto a matching piece to merge. ${touch ? 'Tap Put it away' : 'Esc'} to stop`
      : s.hs > 0 ? `You have ${s.hs === 1 ? 'a Heartseed' : s.hs + ' Heartseeds'}! Plant ${s.hs === 1 ? 'it' : 'them'} at the Heart Tree to open or grow a place${areaOpen('well') ? ', or in the Moonwell grove as a totem that carries a boon' : ''}`
      : areaOpen('well') && blankTotems() ? 'A totem in your Moonwell grove is waiting for its boon'
      : wn && s.seeds.length ? `${wn === 1 ? 'An animal is' : wn + ' animals are'} waiting by the path. Open your satchel, pick a keepsake that houses ${wn === 1 ? 'it' : 'them'}, then draw a loop to place it`
      : areaOpen('glade') && Object.keys(s.jar || {}).length && !(s.swarm || []).length ? 'Visit the Firefly Glade and choose a swarm to bring into the night'
      : (s.reqs || []).some((q) => !q.done && reqReady(q)) ? 'You have what someone asked for. Walk up to the animal with a green heart over its head'
      : areaOpen('picnic') && !mealNow() && (treatCount() || INGR_KEYS.some((k) => (s.pantry || {})[k] > 0)) ? "Nothing cooked for tonight yet. Serve a meal at the campfire: it gives you a boon for your next night, stronger for every friend at the table"
      : (s.reqs || []).some((q) => !q.done) && !(Save.d.stats.reqs > 0) ? 'An animal has a request. Walk up to anyone with a ! over their head'
      : wn ? `${wn === 1 ? 'An animal is' : wn + ' animals are'} waiting in the Moonwell for a home. Grow a grove for them in the Moonwell grove`
      : cp ? `${cp === 1 ? 'An animal is' : cp + ' animals are'} sheltering at the Heart Tree until a Moonwell grove has room`
      : h.gifts.length ? 'Walk over gifts, or loop around them, to collect moonpetals'
      : areaOpen('well') ? 'Every night sends a Heartseed home. Plant it at the Heart Tree, or in the Moonwell grove as a totem'
      : 'Every night sends a Heartseed home. Plant it at the Heart Tree to light a path through the gloom';
  },
  hubMenu() {
    const s = sanct(), d = Save.d, lv = s.level, v = seedsPlanted(), a = heartAt(lv), b = heartAt(lv + 1), nb = BLESSINGS[lv + 1];
    const wn = waitingCount(), done = QUESTS.filter((q) => d.quests[q.id]).length;
    this.satOpen = false; this.tendOpen = false;
    $('#hmPetals').textContent = fmtNum(d.petals);
    $('#hmSub').textContent = `${residentCount()} animals at home${s.hs > 0 ? ` · ${s.hs} Heartseed${s.hs > 1 ? 's' : ''} to plant` : ''}`;
    const tile = (act, icon, name, sub, extra) => `<button class="hmtile" data-act="${act}">${icon}<span><b>${esc(name)}</b><em>${sub}</em>${extra || ''}</span></button>`;
    $('#hmGrid').innerHTML = [
      tile('heartOpen', iconImg('heartseed'), `Heart Tree · level ${lv}`, `${fmtNum(v)} / ${fmtNum(b)} Heartseeds planted${nb ? ' · next: ' + esc(nb.name) : ''}`, `<i class="hmbar"><i style="width:${(clamp((v - a) / (b - a), 0, 1) * 100).toFixed(1)}%"></i></i>`),
      tile('hubBless', iconImg('sprout'), 'Blessings', 'What the Heart Tree has given you'),
      tile('friends', iconImg('home'), 'Your Sanctuary', `${residentCount()}/${totalHomes()} homes${wn ? ` · <b class="warn">${wn} waiting</b>` : ''}`),
      tile('quests', iconImg('chest'), 'Quest board', (() => { const n = tasksReady(); return n ? `<b class="warn">${n} task${n > 1 ? 's' : ''} to claim</b>` : `Daily and weekly tasks · ${done} of ${QUESTS.length} quests`; })()),
      tile('guide', iconImg('guide'), 'Field Guide', 'Groves, wildlife, lands and home'),
      tile('den', iconImg('greed'), 'What you carry tonight', 'Totem boons, meal, swarm and blessings'),
      tile('settings', iconImg('moon'), 'Settings', 'Sound, shake and numbers'),
    ].join('');
    this.show('hmenu');
  },
  // stop planting: put away the Seed Cart plant or the keepsake you're holding (Esc, or the Done button on a phone)
  hubDone() {
    const h = G.hub; if (!h || G.state !== 'hub') return;
    if (h.holdDecor) { h.holdDecor = null; h.near = null; }
    else if (h.sel >= 0) { h.sel = -1; this.satOpen = false; }
    else return;
    Snd.play('tick', 3); this.hubHud(); this.hubPrompt(h.near);
  },
  satToggle() {
    if (!G.hub || G.state !== 'hub') return;
    const s = sanct();
    if (G.hub.sel >= 0) { G.hub.sel = -1; this.satOpen = false; Snd.play('tick', 3); this.hubHud(); return; }
    if (!s.seeds.length) { Snd.play('deny'); return; }
    this.satOpen = !this.satOpen; this.tendOpen = false; Snd.play('tick', 2); this.hubHud();
  },
  tendToggle() {
    if (!G.hub || G.state !== 'hub') return;
    this.tendOpen = !this.tendOpen; this.satOpen = false; Snd.play('tick', 2); this.hubHud();
  },
  hubPrompt(L) {
    const b = $('#hubPrompt'), f = $('#hubFeed');
    const live = L && this.cur === 'hub' && G.state === 'hub', q = live && L.id === 'pet' ? reqFor(L.ref) : null;
    const tk = live && L.id === 'pet' && !(q && reqReady(q)) ? bestTreatFor(L.ref) : null;
    const seedHere = live && L.id === 'heart' && sanct().hs > 0;
    f.hidden = !tk && !seedHere;
    const tch = Input.touchUsed || coarsePointer(); if (tk && f.dataset.k !== tk + tch) { f.dataset.k = tk + tch; f.innerHTML = `${iconImg('treat_' + tk)}Give ${esc(RECIPES[tk].name)}${tch ? '' : ' <kbd>F</kbd>'}`; }
    if (seedHere && f.dataset.k !== 'hs' + tch) { f.dataset.k = 'hs' + tch; f.innerHTML = `${iconImg('heartseed')}Plant a Heartseed${tch ? '' : ' <kbd>F</kbd>'}`; }
    if (!L || this.cur !== 'hub' || (G.state !== 'hub' && G.state !== 'spirit')) { b.hidden = true; return; }
    b.hidden = false;
    b.innerHTML = `${esc(L.act)}${Input.touchUsed || coarsePointer() ? '' : ' <kbd>E</kbd>'}`;
  },
  visit() {
    const v = G.hub && G.hub.visit;
    if (!v) return;
    const e = v.ent, kb = (n) => (Input.touchUsed || coarsePointer() ? '' : ` <kbd>${n}</kbd>`);
    if (v.kind === 'kitsune') {
      const d = Save.d, st = evoStage(G.char), ch = CHAR_BY[G.char], evoCan = st < evoCap(G.char) && d.petals >= EVO_COST[st];
      $('#vPic').src = kitPortrait();
      $('#vName').textContent = KIT_NAME;
      $('#vSub').textContent = 'Kitsune of the Heart Tree · she lends you her light';
      $('#vHearts').innerHTML = `${iconImg('petal', 'ico xs')} ${fmtNum(d.petals)} moonpetals`;
      $('#vActs').innerHTML = `<button class="btn" data-act="vTalk" data-focus>Talk${kb(2)}</button>`
        + `<button class="btn${evoCan ? ' primary' : ''}" data-act="kitEvolve">${st >= evoCap(G.char) ? 'Evolutions' : 'Evolve ' + esc(ch ? ch.name : 'your spirit')}${kb(3)}</button>`;
      $('#vTreats').hidden = true;
      $('#visit').classList.add('kit');
    } else if (v.kind === 'elf') {
      const rec = e.ref, realm = rec.r || null;
      $('#vPic').src = SPR.elfUrl[elfSprKey(rec.k, realm)] || SPR.elfUrl[rec.k] || '';
      $('#vName').textContent = rec.nm;
      $('#vSub').textContent = `${elfKindName(rec.k, realm)} · ${realm ? LANDS[realm].locals.name + ' from the ' + LANDS[realm].name.replace(/^The /, '') : 'lives in the Elf Treehouse'}`;
      $('#vHearts').textContent = '';
      $('#vActs').innerHTML = `<button class="btn primary" data-act="vTalk" data-focus>Talk${kb(2)}</button>`;
      $('#vTreats').hidden = true;
    } else {
      const r = e.res; if (r) ensureRes(r);
      const sp = e.fr ? 'u_' + e.fr : e.sp, W = WILDLIFE[e.sp], q = reqFor(e), T = sanct().treats || {}, have = RECIPE_KEYS.filter((k) => T[k] > 0);
      const home = r && r.home ? G.groveById.get(r.home) : null, where = home && home.piece ? 'lives at the ' + KEEPSAKES[home.piece.k].name : 'lives by the Heart Tree';
      const realm = realmOfSpecies(e.sp);
      $('#vPic').src = SPR.wildUrl[sp] || SPR.wildUrl[e.sp] || '';
      $('#vName').textContent = r && r.nm ? r.nm : e.fr ? FRIENDS[e.fr].name : W.name;
      $('#vSub').textContent = e.fr ? `${FRIENDS[e.fr].name.split(' the ')[1] || W.name} · a rare friend` : `${r && r.ps ? PERSONA_NAME[r.ps] + ' ' : ''}${W.name}${realm ? ' from the ' + LANDS[realm].name.replace(/^The /, '') : ''} · ${where}`;
      { const fav = (TASTES[e.fr || e.sp] || {}).love, kn = fav && (sanct().tasteSeen || {})[(e.fr || e.sp) + ':' + fav] === 2; $('#vHearts').textContent = kn ? 'Loves ' + RECIPES[fav].name : ''; }
      const ready = q && reqReady(q), reqBtn = !q ? '' : ready ? `<button class="btn primary" data-act="vReq">${q.type === 'bug' ? 'Give the ' + esc(GLOWBUGS[q.want].name) : q.type === 'treat' ? 'Give ' + esc(RECIPES[q.want].name) : 'Tell the good news'}${kb(4)}</button>` : `<button class="btn" data-act="vReq">What do you need?${kb(4)}</button>`;
      $('#vActs').innerHTML = `<button class="btn" data-act="vPet">Pet${kb(1)}</button><button class="btn" data-act="vTalk" data-focus>Talk${kb(2)}</button>${reqBtn}`;
      const seen = sanct().tasteSeen || {}, key = (k) => (e.fr || e.sp) + ':' + k;
      $('#vTreats').hidden = true;
    }
    if (v.kind !== 'kitsune') $('#visit').classList.remove('kit');
    this.visitLine();
    if (this.cur !== 'visit') this.show('visit');
  },
  visitLine() {
    const v = G.hub && G.hub.visit;
    if (!v) return;
    const el = $('#vLine');
    el.textContent = v.line ? `“${v.line}”` : '';
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  },
  heart(focus) {
    const s = sanct();
    $('#htSeeds').textContent = String(s.hs);
    $('#htHint').textContent = s.hs ? `You have ${s.hs} Heartseed${s.hs > 1 ? 's' : ''} to plant.` : 'No Heartseeds right now. Every night sends one home, and now and then a rare one glows somewhere out in the night.';
    const card = (k) => {
      const A = AREAS[k], lv = areaLv(k), open = lv > 0, max = lv >= AREA_MAX, cost = seedCost(k), can = canPlant(k);
      const next = max ? 'Fully grown' : (open ? `Level ${lv + 1}: ` : 'Opens with: ') + A.lv[lv + 1];
      const btn = max ? '<button class="btn" disabled>Fully grown</button>' : `<button class="btn${can ? ' primary' : ''}" data-act="plantHs" data-id="${k}" ${can ? '' : 'disabled'}>${open ? 'Grow' : 'Open the path'} · ${cost} ${iconImg('heartseed', 'ico sm')}</button>`;
      return `<div class="htcard${open ? '' : ' sealed'}${focus === k ? ' focus' : ''}">${iconImg('area_' + k)}<div><b>${esc(A.name)}</b><i>${open ? `Level ${lv}${k === 'hub' ? '' : ''}` : 'Sealed in the gloom'}</i><span>${esc(A.desc)}</span><em>${esc(next)}</em></div>${btn}</div>`;
    };
    $('#htBody').innerHTML = `<p class="htlore">The Heart Tree is a doorway to other realms. Each night your lantern carries its life into a dying realm, and the realms you heal send Heartseeds back in thanks. Plant one here to light a lantern path through the gloom, or to grow a place you have.</p><div class="htgrid">${AREA_KEYS.filter((k) => !AREAS[k].fixed).map(card).join('')}</div>`;
    this.show('heart');
    if (focus) { const el = document.querySelector('#htBody .htcard.focus'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
  },
  garden(sel) {
    const s = sanct(), P = ensurePlots(), pan = s.pantry || {}, have = INGR_KEYS, n = harvestYield(), empty = P.slice(0, plotCount()).filter((p) => !p.k).length;
    $('#gdHint').textContent = `Seeds are free. Each one grows into one of its crop: ripe after your next night, or within a minute if it is watered. ${plotCount()} places in the field${empty ? `, ${empty} empty` : ''}.`;
    $('#gdBody').innerHTML = `<div class="kpantry gpantry">${INGR_KEYS.map((k) => `<span class="gp">${iconImg('ing_' + k)}<b>${pan[k] || 0}</b></span>`).join('')}</div>` + (empty ? `<div class="gdsow"><b>Sow every empty place with</b><div class="gplant">${INGR_KEYS.map((k) => `<button class="king" data-act="gPlantAll" data-k="${k}" title="${esc(INGR[k].name)}">${iconImg('ing_' + k)}<span>${esc(INGR[k].name)}</span></button>`).join('')}</div></div>` : '') + `<div class="gdgrid">` + P.slice(0, plotCount()).map((p, i) => {
      const ripe = plotRipe(p), st = !p.k ? 'Empty' : ripe ? `${INGR[p.k].name} is ready!` : `${INGR[p.k].name} growing: ready after your next night`;
      const act = ripe ? `<button class="btn primary" data-act="gHarvest" data-id="${i}">Harvest</button>` : !p.k ? (have.length ? `<div class="gplant">${have.map((k) => `<button class="king" data-act="gPlant" data-id="${i}" data-k="${k}" title="Plant ${esc(INGR[k].name)}">${iconImg('ing_' + k)}<span>Plant</span></button>`).join('')}</div>` : '<span class="hint small">Forage ingredients in the night to plant them</span>') : '';
      return `<div class="gdplot${sel === i ? ' focus' : ''}${ripe ? ' ripe' : ''}"><div class="gdhead">${p.k ? iconImg('ing_' + p.k) : iconImg('area_garden')}<b>Plot ${i + 1}</b><span>${esc(st)}</span></div>${act}</div>`;
    }).join('') + '</div>';
    $('#gdAll').disabled = !P.some(plotRipe);
    { const w = waterCallCost(), b = $('#gdWater'); b.disabled = !w.n || Save.d.petals < w.cost; b.textContent = w.n ? `Call the animals to water ${w.n} crop${w.n > 1 ? 's' : ''} · ${w.cost} moonpetals` : 'Nothing needs watering'; }
    this.show('garden');
  },
  fam(id, note) {
    const ch = CHAR_BY[id], r = famRec(id), FM = FAMS[id], T = sanct().treats || {};
    if (!r) return;
    $('#famTitle').textContent = r.st === 'dark' ? `${ch.name}'s shadow` : `${ch.name} the ${ch.species}`;
    if (r.st === 'dark') {
      const have = T[FM.food] || 0, R = RECIPES[FM.food];
      $('#famHint').textContent = `The gloom still clouds ${ch.name}'s soul. ${R.name} will clear it, ${FM.n} helpings in all.`;
      $('#famBody').innerHTML = `<div class="famtop"><img class="dark" alt="" src="${SPR.portrait[id]}"><div><b>${r.fed} of ${FM.n} helpings given</b><p>Cook ${esc(R.name)} at the campfire${R.a ? ` (${esc(INGR[R.a].name)} + ${esc(INGR[R.b].name)})` : ''}. You have ${have}.</p></div></div>`
        + `<div class="fambar"><i style="width:${Math.round(r.fed / FM.n * 100)}%"></i></div><div class="famact"><button class="btn primary" data-act="famFeed" data-id="${id}" ${have ? '' : 'disabled'}>Give ${esc(R.name)}</button></div>`;
    } else {
      const N = famNight(), pick = famTreatPick(id), fav = FM ? RECIPES[FM.food].name : RECIPES.tart.name;
      $('#famHint').textContent = note || `Trust ${r.trust} of ${TRUST_MAX}. Trust unlocks ${ch.name}'s innate abilities, which any critter can carry into the night.`;
      $('#famBody').innerHTML = `<div class="famtop"><img alt="" src="${SPR.portrait[id]}"><div><b>Trust ${r.trust} / ${TRUST_MAX}</b><p>Favourite treat: ${esc(fav)}. Nights together: +12, and +8 more for bringing the dawn.</p></div></div>`
        + `<div class="fambar"><i style="width:${r.trust}%"></i>${TRUST_AT.slice(0, 2).map((t) => `<u style="left:${t}%"></u>`).join('')}</div>`
        + '<div class="trgrid">' + FAM_ABIL[id].map((a, i) => `<div class="trrow${r.trust >= TRUST_AT[i] ? '' : ' lock'}"><div><b>${esc(a[0])}</b><span>${esc(a[1])}</span></div><span>${r.trust >= TRUST_AT[i] ? 'Unlocked' : 'At ' + TRUST_AT[i] + ' trust'}</span></div>`).join('') + '</div>'
        + `<div class="famact"><button class="btn" data-act="famPet" data-id="${id}" ${r.petN === N ? 'disabled' : ''}>${r.petN === N ? 'Petted tonight' : 'Pet · +5 trust'}</button>`
        + `<button class="btn" data-act="famTreat" data-id="${id}" ${r.treatN === N || !pick ? 'disabled' : ''}>${r.treatN === N ? 'Had a treat tonight' : pick ? `Give ${esc(RECIPES[pick].name)} · +${FM && pick === FM.food || (!FM && pick === 'tart') ? 20 : 10} trust` : 'No treats to give'}</button></div>`;
    }
    this.show('fam');
  },
  trader() {
    const s = sanct(), groups = new Map();
    s.seeds.forEach((q, i) => { const key = q.k + ':' + q.t + ':' + (q.r || ''); const g = groups.get(key) || { q, idx: [] }; g.idx.push(i); groups.set(key, g); });
    $('#trHint').textContent = s.seeds.length ? `"Keepsakes you won't place? I'll take them off your paws, and pay in moonpetals!" You have ${fmtNum(Save.d.petals)} moonpetals.` : '"Nothing to trade today? Come back after a night, dear!"';
    $('#trBody').innerHTML = s.seeds.length ? '<div class="trgrid">' + [...groups.values()].map((g) => {
      const K = KEEPSAKES[g.q.k], v = SELL_PRICE[g.q.t] || 15, realm = g.q.r && LANDS[g.q.r] && LANDS[g.q.r].flora ? ' · ' + LANDS[g.q.r].short : '';
      return `<div class="trrow"><img alt="" src="${SPR.pieceUrl[g.q.k]}"><div><b>${esc(K.name)} ${'★'.repeat(g.q.t)}</b><span>${g.idx.length > 1 ? '× ' + g.idx.length + ' · ' : ''}${v} moonpetals each${esc(realm)}</span></div>`
        + `<button class="btn" data-act="trSell" data-id="${g.idx[0]}">Sell 1 · +${v}</button>${g.idx.length > 1 ? `<button class="btn" data-act="trSellAll" data-id="${g.q.k}:${g.q.t}">Sell all · +${v * g.idx.length}</button>` : ''}</div>`;
    }).join('') + '</div>' : '';
    this.show('trader');
  },
  seedcart() {
    const C = decorChoices(), have = (sanct().decor || []).length;
    $('#scHint').textContent = `Pick a plant, then walk where you want it and press E (or tap Plant here). Plant as many as you like, then press Esc or Done planting. You have ${fmtNum(Save.d.petals)} moonpetals. Heal more realms to grow their plants here.`;
    const byRealm = {};
    for (const c of C) (byRealm[c.realm || 'home'] = byRealm[c.realm || 'home'] || []).push(c);
    $('#scBody').innerHTML = Object.keys(byRealm).map((r) => `<h3 class="ksub">${r === 'home' ? 'From home' : esc(LANDS[r].name)}</h3><div class="scgrid">${byRealm[r].map((c) => `<button class="scitem" data-act="scPick" data-id="${c.key}" ${Save.d.petals < c.cost ? 'disabled' : ''}><img alt="" src="${plantUrl(c.key)}"><span>${c.cost} moonpetals</span></button>`).join('')}</div>`).join('') + `<p class="hint small">${have} planted. Dig a plant up any time to get half back.</p>`;
    this.show('seedcart');
  },
  decorAt(d) {
    this.dcRef = d;
    const c = decorChoices().find((q) => q.key === d.k);
    $('#dcName').textContent = 'A plant you grew';
    $('#dcHint').textContent = `Dig it up to plant somewhere else? You get ${Math.round((c ? c.cost : 20) / 2)} moonpetals back.`;
    this.show('decor');
  },
  glade() {
    const s = sanct(), jar = s.jar || {}, slots = swarmSlots(), sw = (s.swarm = (s.swarm || []).filter((k) => GLOWBUGS[k])).slice(0, slots), use = {};
    for (const k of sw) use[k] = (use[k] || 0) + 1;
    const B = swarmBuff(sw), lines = buffLines(B);
    $('#glHint').textContent = `Fireflies you catch in the night come to live here. Choose up to ${slots} to fly with you into each night: they light up your groves as they flit around, and each kind gives its own gift. Catch them by touching them or by drawing a loop around them.`;
    let html = `<div class="glswarm">${Array.from({ length: slots }, (_, i) => { const k = sw[i]; return k ? `<button class="glslot on" data-act="glDrop" data-id="${i}" title="Send it back to the glade">${iconImg('bug_' + k)}<b>${esc(GLOWBUGS[k].name)}</b><span>${esc(perkTxt(k))}</span></button>` : '<div class="glslot"><span>Empty</span></div>'; }).join('')}</div>`;
    html += `<p class="hint small gnote">${lines.length ? 'Your swarm gives: <b>' + lines.map(esc).join(' · ') + '</b>' : 'Tap a firefly below to add it to your swarm.'}${areaLv('glade') < 5 ? ' Grow the glade with Heartseeds for a bigger swarm.' : ''}</p>`;
    html += '<div class="fbugs glbugs">' + BUG_KEYS.map((k) => {
      const D = GLOWBUGS[k], n = jar[k] || 0, seen = (s.bugs || {})[k], free = n - (use[k] || 0);
      if (!seen) return `<div class="fbug lost">${iconImg('bug_' + k)}<b>???</b><span>${esc(bugWhere(k))}</span></div>`;
      return `<button class="fbug glb${free > 0 && sw.length < slots ? '' : ' full'}" data-act="glAdd" data-id="${k}" ${free > 0 && sw.length < slots ? '' : 'disabled'}>${iconImg('bug_' + k)}<b>${esc(D.name)}</b><span>${esc(perkTxt(k))}</span><em>${n} in the glade${use[k] ? ` · ${use[k]} in swarm` : ''}</em></button>`;
    }).join('') + '</div>';
    $('#glBody').innerHTML = html;
    $('#glClear').disabled = !sw.length;
    this.show('glade');
  },
  friends(focus) {
    const s = sanct(), res = s.residents.filter((r) => !r.fr), fr = s.friends;
    $('#fCount').textContent = String(res.length + fr.length);
    $('#fHint').textContent = `Every animal still safe when a night ends walks home with you, and needs a home here. Your Sanctuary has ${capacity()} homes: the Heart Tree shelters ${heartHomes()}, your pieces the rest. Animals still waiting for a home when you head out go back to the wild with a thank-you gift.`;
    let html = '';
    const RQ = (s.reqs || []).filter((q) => !q.done);
    if (RQ.length) html += `<section class="fsec"><h3>Requests · ${RQ.length}</h3><div class="freqs">` + RQ.map((q) => {
      const ready = reqReady(q), ic = q.type === 'bug' ? iconImg('bug_' + q.want) : q.type === 'treat' ? iconImg('treat_' + q.want) : q.type === 'land' ? iconImg('land_' + q.land) : iconImg('tend_song');
      const st = ready ? (q.type === 'land' ? 'Done! Go tell them' : 'Ready: walk over and give it') : q.type === 'bug' ? 'Catch one in the night: ' + bugWhere(q.want) : q.type === 'treat' ? 'Cook it at the campfire' : q.type === 'song' ? 'Play your song (X) near them' : `Best so far: ${landBest(q.land)}%`;
      return `<div class="freq${ready ? ' ready' : ''}">${ic}<div><b>${esc(q.nm)} asks</b><span>${esc(reqText(q))}</span><em>${esc(st)}</em></div></div>`;
    }).join('') + '</div></section>';
    const BG = s.bugs || {}, nb = BUG_KEYS.filter((k) => BG[k]).length;
    {
      const have = new Set(s.residents.map((r) => r.sp)), realms = [null].concat(LAND_KEYS.filter((k) => LANDS[k].fauna)), all = WILD_KEYS.filter((k) => k !== 'stag'), got = all.filter((k) => have.has(k)).length;
      html += `<section class="fsec"><h3>Creatures from every realm · ${got} of ${all.length}</h3><p class="hint small">Each realm has its own wildlife. Rescue them in the night and they come home to live here.</p>` + realms.map((r) => {
        const list = all.filter((k) => (WILDLIFE[k].realm || null) === r);
        return `<div class="frealm"><b>${r ? esc(LANDS[r].name) : 'The four barren lands'}</b><div class="fbugs">${list.map((k) => { const n = s.residents.filter((q) => q.sp === k).length; return `<div class="fbug${n ? '' : ' lost'}"><img src="${wildUrl(k, !n)}" alt=""><b>${n ? esc(WILDLIFE[k].name) : '???'}</b><span>${n ? n + ' at home' : r ? 'Rescue one in the ' + esc(LANDS[r].short) : 'Rescue one in a night'}</span></div>`; }).join('')}</div></div>`;
      }).join('') + '</section>';
    }
    html += `<section class="fsec" id="fGlow"><h3>Glowbook · ${nb} of ${BUG_KEYS.length}</h3><p class="hint small">Fireflies gather around your groves in the night. Touch one or loop around it to catch it. They live in the Firefly Glade, where you can choose a swarm to bring along.</p><div class="fbugs">` + BUG_KEYS.map((k) => {
      const B = GLOWBUGS[k], n = BG[k] || 0;
      return `<div class="fbug${n ? '' : ' lost'}">${iconImg('bug_' + k)}<b>${n ? esc(B.name) : '???'}</b><span>${n ? `caught ${n} · ${esc(perkTxt(k))}` : esc(bugWhere(k))}</span></div>`;
    }).join('') + '</div></section>';
    html += `<section class="fsec"><h3>Rare friends · ${fr.length} of ${FRIEND_KEYS.length}</h3><div class="fgrid">` + FRIEND_KEYS.map((id) => {
      const F = FRIENDS[id], r = s.residents.find((q) => q.fr === id), bt = BUFF_TXT[F.buff[0]](F.buff[1]);
      return fr.includes(id) ? `<div class="fcard gold"><img alt="" src="${wildUrl('u_' + id)}"><b>${esc(F.name)} ${esc(F.title)}</b><span>${esc(bt)} in the night</span><em>${r ? heartStr(hearts(r)) : 'on the way home'}</em></div>`
        : `<div class="fcard lost"><img alt="" src="${friendSil(id)}"><b>Not found yet</b><span>${F.land ? 'Lost somewhere in the ' + esc(LANDS[F.land].name) : F.minT > 200 ? 'Only seen late in the night' : 'Lost in any land'}</span><em>${esc(bt)}</em></div>`;
    }).join('') + '</div></section>';
    html += `<section class="fsec"><h3>Residents · ${res.length}</h3>` + (res.length ? '<div class="fgrid">' + res.map((r) => {
      ensureRes(r);
      const g = r.home ? s.groves.find((o) => o.id === r.home) : null, home = g && g.pk ? KEEPSAKES[g.pk].name : g ? 'a grove' : 'the Heart Tree';
      return `<div class="fcard${r.bf ? ' gold' : ''}"><img alt="" src="${wildUrl(r.sp)}"><b>${esc(r.nm)}</b><span>${esc(PERSONA_NAME[r.ps] || '')} ${esc(WILDLIFE[r.sp].name.toLowerCase())} · lives in the ${esc(home.replace(/^the /, ''))}</span><em>${heartStr(hearts(r))}${r.bf ? ' <i class="bf">best friends</i>' : ''}</em></div>`;
    }).join('') + '</div>' : '<p class="hint small">No one lives here yet. Keep animals safe in the night and they will walk home with you.</p>');
    if (s.arrivals.length) { const c = {}; for (const sp of s.arrivals) c[sp] = (c[sp] || 0) + 1; html += `<p class="hint small">Waiting by the path for a home: ${esc(homesTxt(c))}. ${esc(waitLine(s.arrivals[0]).replace(/^I am waiting for a home\.\.\. /, '').replace(/ would be perfect for a .*$/, ''))} would house the first.</p>`; }
    html += '</section>';
    if (s.elves.length) html += `<section class="fsec"><h3>Elves · ${s.elves.length}</h3><div class="fgrid">` + s.elves.map((e) => `<div class="fcard"><img alt="" src="${SPR.elfUrl[e.k] || ''}"><b>${esc(e.nm)}</b><span>${esc(ELF_KINDS[e.k].name)}</span><em>${e.home ? 'lives in the Elf Treehouse' : 'camping by the Heart Tree'}</em></div>`).join('') + '</div></section>';
    const pcs = s.groves.filter((o) => o.pk && KEEPSAKES[o.pk]);
    html += `<section class="fsec"><h3>Pieces · ${pcs.length}</h3>` + (pcs.length ? '<div class="fgrid">' + pcs.map((o) => {
      const d = KEEPSAKES[o.pk], [bk, bv] = buffOfPiece(o.pk, o.pt || 1), H = homesOfPiece(o.pk, o.pt || 1), used = s.residents.filter((r) => r.home === o.id && !r.fr).length, tot = Object.values(H).reduce((x, y) => x + y, 0);
      return `<div class="fcard"><img alt="" src="${SPR.pieceUrl[o.pk]}"><b>${esc(d.name)} <i class="st">${starStr(o.pt)}</i>${(o.pt || 1) < 5 ? ` <i class="st dim">${o.pp || STAR_PTS[o.pt || 1]}/${STAR_PTS[(o.pt || 1) + 1]}</i>` : ''}</b><span>${used}/${tot} homes: ${esc(homesTxt(H))}${d.elves ? ` · ${Math.min(4, o.pt || 1)} elves` : ''}</span><em>${esc(BUFF_TXT[bk](bv))}</em></div>`;
    }).join('') + '</div>' : '<p class="hint small">The keepsakes you bring home from the night become pieces here.</p>') + '</section>';
    const B = buffLines(homeBuffs());
    html += `<section class="fsec"><h3>You carry into every night</h3><p class="hint small">${B.length ? B.map(esc).join(' · ') : 'Place keepsakes and rescue rare friends to carry bonuses into the night.'}</p></section>`;
    $('#fbody').innerHTML = html;
    this.show('friends');
    if (focus === 'glow') { const el = $('#fGlow'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' }); }
  },
  evolve(sel) {
    const d = Save.d, owned = CHARS.filter((c) => d.chars.includes(c.id));
    const id = (this.evoSel = sel && d.chars.includes(sel) ? sel : this.evoSel && d.chars.includes(this.evoSel) ? this.evoSel : d.sel || 'kit');
    if (this.evoArm && this.evoArm !== id + evoStage(id)) this.evoArm = null;
    $('#ePetals').textContent = fmtNum(d.petals);
    $('#eCrits').innerHTML = owned.map((c) => { const s = evoStage(c.id); return `<button class="ecrit${c.id === id ? ' on' : ''}" data-act="evoSel" data-id="${c.id}" aria-pressed="${c.id === id}"><img alt="" src="${evoUrl(c.id, s)}"><b>${esc(c.name)}</b><span>${s ? esc(EVOS[c.id].forms[s - 1]) : esc(c.species)}</span><i>${'✦'.repeat(s)}${'·'.repeat(evoCap(c.id) - s)}</i></button>`; }).join('');
    const ch = CHAR_BY[id], s = evoStage(id), E = EVOS[id];
    const cap = evoCap(id);
    const rows = EVO_PERKS.slice(0, cap).map((P, i) => {
      const done = i < s, next = i === s, cost = EVO_COST[i], can = next && d.petals >= cost;
      const hid = EVO_OWN[id] && !done;   // not reached yet: you see its shape, not its look (and past the next one, not its name)
      return `<div class="estep${done ? ' done' : next ? ' next' : ''}${hid ? ' hid' : ''}"><img alt="" src="${hid ? evoHidUrl(id, i + 1) : evoUrl(id, i + 1)}"><div><b>${i + 1}. ${hid && !next ? '???' : esc(E.forms[i])}</b><span>${esc(P.txt)}</span>${next ? bar(Math.min(d.petals, cost), cost, (v) => fmtNum(Math.floor(v))) : ''}</div><em>${done ? 'Awakened' : `${iconImg('petal', 'ico xs')}${fmtNum(cost)}`}</em>${next ? `<button class="btn ${can ? 'primary' : ''}" data-act="evoGo" data-id="${id}" ${can ? '' : 'disabled'}>${this.evoArm === id + s ? 'Tap again to evolve' : can ? 'Evolve' : 'Not enough moonpetals'}</button>` : ''}</div>`;
    }).join('');
    $('#eBody').innerHTML = `<div class="ehead"><img alt="" src="${evoUrl(id, s)}"><div><b>${esc(ch.name)} · ${esc(evoName(id))}</b><span>${s >= cap ? 'Fully awakened. Its spirit burns as bright as the dawn.' : `Its own bonus: ${esc(ch.bonus)}${s >= 3 ? ` (×${evoPerks(id).modK})` : ''}`}</span></div></div>${rows}`;
    this.show('evolve');
  },
  evoGo(id) {
    const s = evoStage(id);
    if (this.evoArm !== id + s) { this.evoArm = id + s; Snd.play('tick', 4); this.evolve(id); return; }
    this.evoArm = null;
    const show = !G.testMode && (G.state === 'hub' || G.state === 'spirit') && !!G.hub;   // the change is shown full screen (05n_evoshow.js); tests and bots skip it
    if (evolveCritter(id, show)) { if (show) this.evoShow(id, s, s + 1); else if (G.state === 'spirit' && this.fromKit) this.back(); else this.hubShow(); } else { Snd.play('deny'); this.evolve(id); }
  },
  tendToast(id) {
    const T = TENDING[id];
    Snd.play('quest');
    toast(`${iconImg('tend_' + id, 'ico big')}<div><b>New tending gift: ${esc(T.name)}</b><span>${esc(T.desc)}${Input.touchUsed || coarsePointer() ? ' · in the Gifts button' : ` · key ${T.key}`}</span></div>`);
  },
  hubFeed() {
    const h = G.hub;
    if (h && G.state === 'hub' && h.near && h.near.id === 'heart' && this.cur === 'hub') { Snd.play('click'); this.heart(); return; }
    if (!h || G.state !== 'hub' || !h.near || h.near.id !== 'pet') return;
    if (feedAnimal(h.near.ref)) this.hubPrompt(h.near); else Snd.play('deny');
  },
  bugToast(k) {
    const B = GLOWBUGS[k], n = new Set(Object.keys(sanct().bugs || {}).concat(Object.keys((G.run && G.state !== 'hub' && G.run.bugs) || {}))).size;
    toast(`${iconImg('bug_' + k, 'ico big')}<div><b>New firefly: ${esc(B.name)}</b><span>${esc(perkTxt(k))} in a swarm · ${n} of ${BUG_KEYS.length} found</span></div>`);
  },
  kitchen() {
    const s = sanct(), P = s.pantry || {};
    if (this.kA && !(P[this.kA] > 0)) this.kA = null;
    if (this.kB && !(P[this.kB] > (this.kA === this.kB ? 1 : 0))) this.kB = null;
    $('#kPantry').innerHTML = INGR_KEYS.map((k) => `<button class="king${this.kA === k || this.kB === k ? ' on' : ''}" data-act="kIng" data-id="${k}" ${P[k] ? '' : 'disabled'}>${iconImg('ing_' + k)}<b>${esc(INGR[k].name)}</b><span>× ${P[k] || 0}</span></button>`).join('');
    const a = this.kA, b = this.kB, rk = a && b ? recipeFor(a, b) : null, known = rk && (s.recipes || {})[rk];
    const stir = this.kGame ? `<div class="kbar"><div class="kzone" id="kZone"></div><div class="kmark" id="kMark"></div></div><button class="btn primary" data-act="kStir" data-focus>Stir now!</button>`
      : `<button class="btn primary" data-act="kCook" ${rk && canCook(a, b) ? '' : 'disabled'}>Cook</button>`;
    $('#kCook').innerHTML = `<div class="kslots"><div class="kslot">${a ? iconImg('ing_' + a) : ''}</div>+<div class="kslot">${b ? iconImg('ing_' + b) : ''}</div>=<div class="kslot">${rk ? iconImg(known ? 'treat_' + rk : 'request') : ''}</div></div><div class="kname">${rk ? (known ? esc(RECIPES[rk].name) : 'A new recipe?') : 'Pick two ingredients'}</div>${stir}<p class="hint small" id="kMsg">${esc(this.kMsg || `One stir cooks a pot: up to ${mealSeats()} helpings, one for each seat. Stir in the green and every pair makes two.`)}</p>`;
    $('#kMeal').innerHTML = kitchenMealHTML(); $('#kTreats').innerHTML = kitchenBookHTML();
    this.show('kitchen');
    if (this.kGame) this.kRun();
  },
  kRun() {
    const g = this.kGame, z = $('#kZone');
    if (!g || !z) return;
    z.style.left = g.z0 * 100 + '%'; z.style.width = (g.z1 - g.z0) * 100 + '%';
    const tick = () => {
      if (this.kGame !== g || this.cur !== 'kitchen') return;
      const m = $('#kMark'); if (!m) return;
      const t = (performance.now() - g.t0) / 1000;
      g.pos = 0.5 - 0.5 * Math.cos(t * Math.PI / g.per);
      m.style.left = g.pos * 100 + '%';
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  kStart() {
    if (!this.kA || !this.kB || !canCook(this.kA, this.kB)) { Snd.play('deny'); return; }
    const w = stirW(), z0 = rr(0.12, 0.88 - w);
    this.kGame = { t0: performance.now(), z0, z1: z0 + w, pos: 0, per: 0.8 };
    this.kMsg = 'Stir while the spoon is in the green!';
    Snd.play('click'); this.kitchen();
  },
  kStir() {
    const g = this.kGame;
    if (!g) return;
    const perfect = g.pos >= g.z0 && g.pos <= g.z1, r = cookPot(this.kA, this.kB, perfect);
    this.kGame = null;
    if (r) {
      const nm = RECIPES[r.k].name;
      this.kMsg = `${perfect ? 'Perfect stir! ' : 'A little lumpy. '}You made ${r.n === 1 ? 'one helping' : r.n + ' helpings'} of ${nm}.${r.fresh ? ' New recipe!' : ''} Serve it below.`;
      Snd.play(perfect ? 'quest' : 'buy');
      if (r.fresh) toast(`${iconImg('treat_' + r.k, 'ico big')}<div><b>New recipe: ${esc(nm)}</b><span>${RECIPES[r.k].a ? esc(INGR[RECIPES[r.k].a].name + ' + ' + INGR[RECIPES[r.k].b].name) : 'Any pair works'}</span></div>`);
    }
    this.kitchen();
  },
  pickSeed(i) {
    const s = sanct();
    if (!G.hub || i < 0 || i >= s.seeds.length) return;
    const held = G.hub.sel >= 0 ? s.seeds[G.hub.sel] : null, sd = s.seeds[i];
    G.hub.sel = held && held.k === sd.k && held.t === sd.t ? -1 : i;
    this.satOpen = false; Snd.play('tick', 3); this.hubHud();
  },
  // keys 1-9 pick a group in the satchel, in the order the tray shows them
  pickGroup(n) { const g = satGroups()[n]; if (g) this.pickSeed(g.i); },
  nights() {
    const s = sanct();
    $('#nlist').innerHTML = s.nights.length ? s.nights.map((n, i) => {
      const ch = CHAR_BY[n.char];
      return `<div class="ncard"><canvas class="nthumb" width="300" height="150" data-n="${i}"></canvas><div class="ninfo"><b>${esc(ch ? ch.name : 'Kit')} · ${fmtTime(n.t)}${n.won ? ' · <em>dawn</em>' : ''}</b><span>${fmtNum(n.trees || 0)} trees · ${n.groves.length} groves · ${n.w.length / 3 | 0} animals</span><span class="nd">${new Date(n.id).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}${n.loop === 'snare' ? ' · Snare' : ''}</span></div><button class="btn primary" data-act="visit" data-id="${i}">Visit</button></div>`;
    }).join('') : '<p class="hint">No memories yet. The forests you grow at night will appear here.</p>';
    this.show('nights');
    requestAnimationFrame(() => { for (const c of document.querySelectorAll('.nthumb')) drawNightThumb(c, s.nights[+c.dataset.n]); });
  },
  bless() {
    const s = sanct(), eb = essBlessings();
    $('#bHint').textContent = `${seedsPlanted()} Heartseeds planted. Every Heartseed you plant, at the Heart Tree or as a totem in the Moonwell grove, grows the Heart Tree. Each level grants a blessing for your nights.`;
    let html = BLESSINGS.slice(1).map((b, i) => `<div class="bcard${i + 1 <= s.level ? ' on' : ''}"><b>${i + 1}. ${esc(b.name)}</b><span>${esc(b.desc)}</span><em>${i + 1 <= s.level ? 'Active' : `At ${heartAt(i + 1)} Heartseeds planted`}</em></div>`).join('');
    html += `<div class="bcard ess"><b>Rooted at home</b><span>Each Sanctuary grove (Thicket or bigger) makes its leading essence 4% stronger in the night, up to 20%.</span><em>${ESS.map((e) => `<i style="color:${ESSENCE[e].col}">${esc(ESSENCE[e].name)} +${Math.round((eb[e] - 1) * 100)}%</i>`).join(' · ')}</em></div>`;
    html += `<div class="bcard ess"><b>Residents</b><span>${s.residents.filter((r) => !r.fr).length} of ${capacity()} homes filled. Friends come to the campfire when you serve tonight's meal, and each one at the table makes its boon stronger.</span><em>Best table so far: ${Save.d.stats.bestGuests || 0}</em></div>`;
    html += TEND_KEYS.map((id) => { const T = TENDING[id], open = tendOpen(id); return `<div class="bcard ess${open ? ' on' : ''}"><b>${esc(T.name)}</b><span>${esc(T.desc)}</span><em>${open ? 'Ready to use at home' + (T.key ? ` · key ${T.key}` : '') : `Opens at Heart Tree level ${T.lv}${T.elf ? ', or when an elf moves in' : ''}`}</em></div>`; }).join('');
    html += `<div class="bcard ess on"><b>Spirit evolutions</b><span>Stand at the Heart Tree's roots to evolve a critter. Four forms each, paid in moonpetals, and every one is permanent.</span><em>${CHARS.filter((c) => evoStage(c.id)).map((c) => esc(c.name) + ' ' + '✦'.repeat(evoStage(c.id))).join(' · ') || 'No critter evolved yet'}</em></div>`;
    const HB = buffLines(homeBuffs());
    html += `<div class="bcard ess${HB.length ? ' on' : ''}"><b>Sanctuary bonuses</b><span>Every piece and rare friend at home gives you something in the night.</span><em>${HB.length ? HB.map(esc).join(' · ') : 'None yet'}</em></div>`;
    if (s.level >= 8) html += `<div class="bcard on ess"><b>Heartwood ★${Math.max(0, s.level - 8)}</b><span>Past level 8 the Heart Tree keeps growing. Each level adds 2% grove power in the night (up to +20%) and pushes the gloom further back.</span><em>Next level at ${fmtNum(heartAt(s.level + 1))} restoration</em></div>`;
    html += `<div class="bcard ess"><b>Elf escorts</b><span>Every Sanctuary grove that grows into an Elf Hamlet or bigger sends one of its elves with you into the night (up to 3). Your home groves grow a little from every night you play.</span><em>${G.groves.filter((g) => g.stage >= 5).length} villages at home</em></div>`;
    $('#blist').innerHTML = html;
    this.show('bless');
  },
  blessToast(b, lvl) {
    Snd.play('quest');
    toast(`<img class="ico big" alt="" src="${groveUrl('bloom+glow', false)}"><div><b>Heart Tree level ${lvl}: ${esc(b.name)}</b><span>${esc(b.desc)}</span></div>`);
  },
  discoverToast(k) {
    Snd.play('quest');
    toast(`<img class="ico big" alt="" src="${groveUrl(k, false)}"><div><b>New grove: ${esc(GROVES[k].name)}</b><span>${esc(GROVES[k].sig)} · +25 moonpetals</span></div>`);
  },
  wildToast(sp) {
    toast(`<img class="ico big" alt="" src="${wildUrl(sp, false)}"><div><b>New wildlife: ${esc(WILDLIFE[sp].name)}</b><span>${esc(WILDLIFE[sp].desc)}</span></div>`);
  },
  // daily and weekly tasks at the top of the quest board (04v_tasks.js)
  taskRows() {
    const L = taskList(), row = (t, per, i) => { const def = TASKS[t.id]; if (!def) return ''; const v = taskProg(t), done = v >= def.goal;
      return `<li class="${t.c ? 'done' : done ? 'ready' : ''}"><div class="qt"><b>${esc(def.name)}</b><span>${esc(def.desc(def.goal))}</span>${t.c ? '' : bar(v, def.goal)}</div>
      <div class="qr">${t.c ? '<span class="chk">Claimed</span>' : done ? `<button class="btn sm primary" data-act="taskClaim" data-p="${per}" data-i="${i}">Claim ${iconImg('petal', 'ico xs')}${def.pay}${per === 'w' ? ' + ' + iconImg('heartseed', 'ico xs') : ''}</button>` : `${iconImg('petal', 'ico xs')}${def.pay}${per === 'w' ? ' + ' + iconImg('heartseed', 'ico xs') + '1' : ''}`}</div></li>`; };
    const dn = L.day.filter((t) => t.c).length;
    $('#qTasks').innerHTML = `<h3 class="qhead">Today <em>new tasks in ${taskLeft(L.keys.dayLeft)}</em></h3><ul class="qlist">${L.day.map((t, i) => row(t, 'd', i)).join('')}
      <li class="qbonus ${L.T.bonus ? 'done' : ''}"><div class="qt"><b>All three today</b><span>Claim every task of the day</span>${L.T.bonus ? '' : bar(dn, TASK_N)}</div><div class="qr">${L.T.bonus ? '<span class="chk">Claimed</span>' : iconImg('heartseed', 'ico xs') + '1 Heartseed'}</div></li></ul>
      <h3 class="qhead">This week <em>new tasks in ${taskLeft(L.keys.weekLeft)}</em></h3><ul class="qlist">${L.week.map((t, i) => row(t, 'w', i)).join('')}</ul>`;
    const left = totemsHeld();
    $('#qSub').textContent = `Daily and weekly tasks pay moonpetals and Heartseeds.${left > 0 ? ` You have ${left} Heartseed${left > 1 ? 's' : ''} to plant.` : ''}`;
  },
  taskClaim(per, i) {
    const r = taskClaim(per, i); if (!r) return;
    Snd.play(r.totems ? 'chest' : 'select');
    toast(`${iconImg(r.totems ? 'heartseed' : 'petal', 'ico big')}<div><b>${r.bonus ? 'All three today!' : 'Task claimed'}</b><span>+${r.petals} moonpetals${r.totems ? ' and a Heartseed' : ''}</span></div>`);
    this.taskRows();
  },
  quests() {
    const c = questCtx(), d = Save.d;
    this.taskRows();
    const rows = QUESTS.map((q) => ({ q, done: !!d.quests[q.id], v: Math.max(0, q.val(c)) }));
    rows.sort((a, b) => (a.done - b.done) || (b.v / b.q.goal - a.v / a.q.goal));
    $('#qlist').innerHTML = rows.map(({ q, done, v }) => `<li class="${done ? 'done' : ''}">
      <div class="qt"><b>${esc(q.name)}</b><span>${esc(q.desc)}</span>${done ? '' : bar(v, q.goal, q.fmt)}</div>
      <div class="qr">${done ? '<span class="chk">Done</span>' : `${iconImg('petal', 'ico xs')}${q.reward}${q.reward >= 1000 ? ' + 1 Heartseed' : ''}`}</div></li>`).join('');
    this.show('quests');
  },
  settings(from) {
    this.from = from || 'title';
    const s = Save.d.set;
    for (const b of document.querySelectorAll('#settings [data-set]')) { const on = !!s[b.dataset.set]; b.setAttribute('aria-pressed', on); b.querySelector('em').textContent = b.dataset.set === 'nums' ? ['Off', 'Calm', 'All'][numMode()] : on ? 'On' : 'Off'; }
    $('#resetBtn').hidden = this.from === 'pause';
    this.show('settings');
  },
  levelUp(choices, title) {
    this.choices = choices; this.banishMode = false; this.lvTitle = title || null; this.swap = null;
    this.cardLock = performance.now() + 380;
    const W = $('#cards');
    W.innerHTML = choices.map((c, i) => cardHTML(c, i)).join('');
    W.classList.remove('banish', 'swapgrid');
    const rb = $('#rerollBtn'), bb = $('#banishBtn'), sb = $('#swapBtn');
    sb.hidden = !!this.lvTitle || !(G.inv.w.length + G.inv.p.length); sb.textContent = 'Swap a power'; $('#skipBtn').hidden = false;
    rb.hidden = !Save.d.up.reroll; bb.hidden = !Save.d.up.banish;
    rb.querySelector('b').textContent = G.rerolls; bb.querySelector('b').textContent = G.banishes;
    rb.disabled = G.rerolls <= 0; bb.disabled = G.banishes <= 0 || !choices.some((c) => c.k === 'w' || c.k === 'p');
    $('#lvHint').textContent = G.tg ? G.tg.hint : Save.d.up.reroll || Save.d.up.banish ? '' : 'Rerolls and banishes are boons you can carve into a totem.';
    sb.classList.toggle('glow', !!(G.tg && G.tg.wantSwap)); $('#lvHint').classList.toggle('kyuhint', !!G.tg); if (G.tg) { $('#skipBtn').hidden = true; if (!G.tg.wantSwap) sb.hidden = true; }
    $('#lvTitle').textContent = this.lvTitle || (G.pendingLv > 0 ? `Level up! (+${G.pendingLv} more)` : 'Level up!');
    $('#lvLater').hidden = lvAuto() || !!this.lvTitle;
    rb.hidden = rb.hidden || !!this.lvTitle; bb.hidden = bb.hidden || !!this.lvTitle;
    this.show('levelup');
  },
  // ---- Swap a power: pick one of yours, then pick what takes its place (04t_swap.js)
  swapOpen() {
    if (G.state !== 'levelup' || this.lvTitle || performance.now() < this.cardLock) return;
    if (this.swap) { Snd.play('click'); if (this.swap.step === 2) this.swapList(); else this.levelUp(this.choices); return; }   // the same button goes back
    Snd.play('click'); this.swapList();
  },
  swapBar(back) {
    for (const id of ['#rerollBtn', '#banishBtn', '#lvLater', '#skipBtn']) $(id).hidden = true;
    const sb = $('#swapBtn'); sb.hidden = false; sb.textContent = back;
  },
  swapList() {
    this.swap = { step: 1, items: G.inv.w.map((w, i) => ['w', i]).concat(G.inv.p.map((p, i) => ['p', i])) };
    this.banishMode = false;
    const W = $('#cards'); W.classList.remove('banish'); W.classList.add('swapgrid');
    W.innerHTML = this.swap.items.map(([k, i], n) => { const it = swapItem(k, i), d = k === 'w' ? WEAPONS[it.id] : PASSIVES[it.id], ov = d.evolved ? it.lv - 1 : overOf(it, d), lv = d.evolved ? 'Evolved' : it.lv >= d.max ? 'Max' : 'Lv ' + it.lv;
      return `<button class="card swt ${k === 'w' ? 'wpn' : 'pas'}" data-act="swapFrom" data-i="${n}" style="--i:${n}">${iconImg(it.id, 'ico')}<span class="cname">${esc(d.name)}</span><span class="swlv">${lv}${ov > 0 ? ' +' + ov : ''}${it.awk ? ' ✦' : ''}</span></button>`; }).join('');
    $('#lvTitle').textContent = 'Swap: which power goes?';
    $('#lvHint').textContent = 'Something new takes its place at the same level. This uses your level-up.';
    this.swapBar('Back to the cards');
  },
  swapFrom(n) {
    if (!this.swap || this.swap.step !== 1) return;
    const pick = this.swap.items[n]; if (!pick) return;
    const [k, idx] = pick, it = swapItem(k, idx), sig = invSig() + '|' + G.player.level;
    // the three on offer stay the same until you level up or your powers change, so Back is not a free reroll
    if (!G.swapHeld || G.swapHeld.sig !== sig) G.swapHeld = { sig, map: {} };
    const opts = G.swapHeld.map[k + idx] || (G.swapHeld.map[k + idx] = swapOptions(k, idx)), D = k === 'w' ? WEAPONS : PASSIVES, od = D[it.id];
    Snd.play('click');
    this.swap = { step: 2, k, idx, opts };
    this.cardLock = performance.now() + 250;
    const W = $('#cards'); W.classList.remove('swapgrid');
    W.innerHTML = opts.length ? opts.map((o, i) => { const d = D[o.id], ov = Math.max(0, o.lv - d.max), desc = k === 'w' ? d.desc[0] : d.desc;
      return `<button class="card ${k === 'w' ? 'wpn' : 'pas'}" data-act="swapTo" data-i="${i}" style="--i:${i}"><span class="ctop">${iconImg(o.id, 'ico big')}<span class="tag">${k === 'w' ? (d.realm || REALM_ABIL[G.land] === o.id ? 'Realm ability' : 'Weapon') : 'Charm'}</span></span>
      <span class="cname">${esc(d.name)}</span><span class="cdesc">${esc(desc)}</span><span class="evo ready"><em>Replaces ${esc(od.name)} · comes in at ${o.lv >= d.max ? 'max level' : 'level ' + o.lv}${ov ? ' +' + ov + ' Overgrowth' : ''}</em></span><span class="key">${i + 1}</span></button>`; }).join('')
      : '<p class="hint">You already have everything this could be swapped for.</p>';
    $('#lvTitle').textContent = `Swap ${od.name} for…`;
    const un = swapUnique(k, it);
    $('#lvHint').textContent = un && opts.length ? `${un} belongs to ${od.name}: it will sleep until you hold that weapon again.` : '';
    this.swapBar('Back');
  },
  swapTo(i) {
    if (!this.swap || this.swap.step !== 2 || performance.now() < this.cardLock) return;
    const s = this.swap, o = s.opts[i]; if (!o) return;
    const D = s.k === 'w' ? WEAPONS : PASSIVES, was = D[swapItem(s.k, s.idx).id].name;
    if (!swapPower(s.k, s.idx, o.id)) return;
    G.swapHeld = null; this.swap = null;
    Snd.play('evolve');
    addMsg(`${was} made way for ${D[o.id].name}`, 3);
    finishLevelUp();
  },
  pickCard(i) {
    if (G.state !== 'levelup' || performance.now() < this.cardLock) return;
    if (this.swap) { if (this.swap.step === 1) this.swapFrom(i); else this.swapTo(i); return; }
    const c = this.choices[i];
    if (!c) return;
    if (this.banishMode) {
      if (c.k !== 'w' && c.k !== 'p') return;
      G.banished.add(c.id); G.banishes--;
      Snd.play('deny');
      this.levelUp(rollChoices());
      return;
    }
    applyChoice(c);
    Snd.play(c.k === 'u' || c.k === 'a' ? 'evolve' : c.r >= 2 ? 'chest' : 'select');
    finishLevelUp();
  },
  wild(hand) {
    this.hand = hand;
    this.cardLock = performance.now() + 450;
    $('#wcards').innerHTML = hand.map((id, i) => { const c = WILDCARDS[id]; return `<button class="wcard" data-act="wpick" data-i="${i}" style="--i:${i};--c:${c.col}">
      <span class="wtop">${iconImg('wc_' + id, 'ico big')}</span><span class="cname">${esc(c.name)}</span>
      <span class="wch"><b>Challenge</b>${esc(c.ch)}</span><span class="wrw"><b>Reward</b>${esc(c.rw)}</span><span class="key">${i + 1}</span></button>`; }).join('');
    this.show('wild');
  },
  pickWild(i) {
    if (G.state !== 'wild' || performance.now() < this.cardLock) return;
    const id = this.hand[i];
    if (!id) return;
    Snd.play('card');
    pickWildCard(id);
  },
  leaveWild() { if (G.state !== 'wild') return; Snd.play('click'); pickWildCard(null); },
  reroll() {
    if (G.state !== 'levelup' || G.rerolls <= 0) return;
    G.rerolls--;
    Snd.play('tick', 4);
    this.levelUp(rollChoices());
  },
  toggleBanish() {
    if (G.state !== 'levelup' || G.banishes <= 0) return;
    this.banishMode = !this.banishMode;
    $('#cards').classList.toggle('banish', this.banishMode);
    $('#lvHint').textContent = this.banishMode ? 'Pick a card to banish it for the rest of this run.' : '';
  },
  chest(r) {
    this.show('chest');
    const box = $('#chestRes'), ok = $('#chestOk');
    box.innerHTML = '';
    ok.hidden = true;
    this.chestDone = false;
    this.chestR = r;
    this.chestT0 = performance.now();
    this.chestShown = 0;
    $('#chestTitle').textContent = r.items.length >= 5 ? 'Legendary chest!' : r.items.length >= 3 ? 'Lucky chest!' : 'Treasure!';
    const anim = () => {
      if (this.cur !== 'chest') return;
      const t = (performance.now() - this.chestT0) / 1000;
      drawChestAnim(t, r);
      const revealAt = (i) => 0.9 + i * 0.55;
      while (this.chestShown < r.items.length && t >= revealAt(this.chestShown)) { addChestRow(r.items[this.chestShown]); this.chestShown++; }
      if (!this.chestDone && this.chestShown >= r.items.length && t >= revealAt(r.items.length - 1) + 0.25) this.chestFinish();
      requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
  },
  chestToast(r) {
    const nm = (it) => it.k === 'evo' ? `${(WEAPONS[it.from] || {}).name} became ${(WEAPONS[it.id] || {}).name}!` : it.k === 'up' ? (() => { const d = (it.kind === 'w' ? WEAPONS : PASSIVES)[it.id] || {}; return `${d.name} ${it.lv > d.max ? 'Overgrowth ' + (it.lv - d.max) : 'Lv ' + it.lv}`; })() : `+${it.n} moonpetals`;
    toast(`${iconImg('chest', 'ico big')}<div><b>${r.items.length >= 5 ? 'Legendary chest!' : r.items.length >= 3 ? 'Lucky chest!' : 'Treasure!'}</b><span>${r.items.map((it) => esc(nm(it))).join(' · ')}</span></div>`);
    for (const it of r.items) if (it.k === 'evo') addMsg(`${(WEAPONS[it.from] || {}).name} evolved into ${(WEAPONS[it.id] || {}).name}!`, 3, true);
  },
  chestSkip() {
    if (this.chestDone) return;
    while (this.chestShown < this.chestR.items.length) addChestRow(this.chestR.items[this.chestShown++]);
    this.chestT0 = performance.now() - 5000;
    this.chestFinish();
  },
  chestFinish() {
    if (this.chestDone) return;
    this.chestDone = true;
    const row = document.createElement('div');
    row.className = 'crow coins';
    row.innerHTML = `${iconImg('petal', 'ico')}<span>+${this.chestR.coins} moonpetals</span>`;
    $('#chestRes').appendChild(row);
    const ok = $('#chestOk');
    ok.hidden = false;
    try { ok.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  },
  pause() {
    const inv = [...G.inv.w.map((w) => [w.id, WEAPONS[w.id].name + (w.awk ? ' · ' + AWAKEN[w.awk].name : ''), w.lv, WEAPONS[w.id].max]), ...G.inv.p.map((p) => [p.id, PASSIVES[p.id].name, p.lv, PASSIVES[p.id].max])];
    $('#pauseInv').innerHTML = inv.map(([id, n, lv, max]) => `<li>${iconImg(id, 'ico')}<span>${esc(n)}</span><b>${(max === 1 ? 'Evolved' : lv >= max ? 'Max' : 'Lv ' + lv) + (lv > max ? ' +' + (lv - max) : '')}</b></li>`).join('');
    const S = G.stats;
    $('#pauseStats').innerHTML = [['Time', fmtTime(G.t)], ['Level', G.player.level], ['Defeated', fmtNum(G.run.kills)], ['Health', `${Math.ceil(G.player.hp)}/${S.maxHp}`], ['Damage', `+${Math.round((S.might - 1) * 100)}%`], ['Cooldown', S.cdMul < 0.995 ? `-${Math.round((1 - S.cdMul) * 100)}%` : '0%'], ['Groves', G.groves.length], ['Forest power', `+${Math.round((forestPow() - 1) * 100)}%`], ['In a grove', (() => { const h = homeGround(G.pg); return h ? `+${Math.round(h.dmg * 100)}% · +${h.regen.toFixed(1)} hp/s` : '—'; })()], ['Wildlife', `${G.wild.filter((a) => a.state !== 'carried').length} · kinship +${Math.round((G.kin - 1) * 100)}%`]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
    const gb = $('#giveUpBtn'); gb.textContent = G.tg ? 'Leave the lesson' : 'Give up'; delete gb.dataset.armed;
    this.from = 'pause';
    this.show('pause');
  },
  over(s) {
    $('#overTitle').textContent = s.won ? 'You brought the dawn!' : 'The gloom took you';
    $('#overSub').textContent = s.scale ? `You grew to ${scaleName(s.scale)} size: ${fmtArea(s.m2)} of forest.` : s.won ? (G.endless ? `You stayed the night until ${fmtTime(s.t)}.` : 'The grove is safe… for one more night.') : nearMiss(s);
    $('#overStats').innerHTML = [
      ['Survived', fmtTime(s.t) + (s.newBest ? ' <em>New best!</em>' : '')], ['Level', s.level], ['Defeated', fmtNum(s.kills)], ['Biggest bloom', s.bloom ? '×' + s.bloom : '—'], ['Best combo', s.combo],
      ...(s.scale ? [['Grew to', `${scaleName(s.scale)} size <em>${s.rounds} rounds</em>`]] : []), ['Forest grown', `${fmtArea(s.m2)}${s.m2Best ? ' <em>New best!</em>' : s.bestM2 ? ` <em>best ${fmtArea(s.bestM2)}</em>` : ''}`], ['Totems', `${s.totems}${s.totemsLost ? ` <em>${s.totemsLost} fell</em>` : ''}${s.withered ? ` <em>${s.withered} withered</em>` : ''}`], ['Trees', `${fmtNum(s.trees)}`], ['Groves', s.groves], ...(s.nightTotem ? [['Moonwell grove', '+1 totem <em>one every night</em>']] : []), ['Tallest grove', (STAGES[s.bestStage] || '—') + (s.bestLv >= 7 ? ` <em>Lv ${s.bestLv}</em>` : '')], ['Wildlife safe', s.saved + (s.rescued ? ` <em>${s.rescued} rescued</em>` : '')],
      ...(s.elves ? [['Elves fought with you', s.elves + (s.elfKills ? ` <em>${fmtNum(s.elfKills)} defeated</em>` : '')]] : []), ...(s.cards ? [['Wild Cards', `${s.cardsWon} of ${s.cards} won`]] : []), ...(s.uniques && s.uniques.length ? [['Uniques', s.uniques.map((u) => esc(UNIQUES[u].name)).join(', ')]] : []),
    ].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
    const pr = s.pr;
    $('#overPetals').innerHTML = `<div class="pl"><span>Collected</span><b>${pr.coins}</b></div><div class="pl"><span>Survival</span><b>${pr.surv}</b></div>${pr.boss ? `<div class="pl"><span>Bosses</span><b>${pr.boss}</b></div>` : ''}${pr.greed > 1 ? `<div class="pl"><span>Greed</span><b>×${pr.greed.toFixed(1)}</b></div>` : ''}${pr.gloom > 1 ? `<div class="pl"><span>Gloom</span><b>×${pr.gloom.toFixed(1)}</b></div>` : ''}
      <div class="ptot">${iconImg('petal', 'ico')}<b>+${fmtNum(G.run.banked > 0 ? pr.total : pr.earned)}</b><span>moonpetals · ${fmtNum(Save.d.petals)} total</span></div>`;
    drawForestMap($('#overMap'));
    drawLandMap($('#overLand'), s);
    const hm = s.home;
    let oh = '';
    if (hm) {
      if (hm.seeds.length) oh += `<p class="qdone">Keepsakes coming home: ${hm.seeds.map((sd) => `<span class="ks"><img alt="" src="${SPR.pieceUrl[sd.k]}"><b>${esc(KEEPSAKES[sd.k].name)}</b><i>${starStr(sd.t)}</i></span>`).join('')}${hm.composted ? ` Your satchel was full, so ${hm.composted} turned into moonpetals.` : ''}</p>`;
      if (hm.friend) oh += `<p class="qdone"><img class="ico sm" alt="" src="${wildUrl('u_' + hm.friend)}"> You rescued <b>${esc(FRIENDS[hm.friend].name)} ${esc(FRIENDS[hm.friend].title)}</b>! They are coming to live in your Sanctuary.</p>`;
      if (hm.wildBack || hm.left) oh += `<p class="qdone">${(hm.wildBack || 0) + (hm.left || 0)} animal${(hm.wildBack || 0) + (hm.left || 0) > 1 ? 's' : ''} with no home went back to the wild and left you <b>${hm.wildGift}</b> moonpetals as thanks.</p>`;
      if (s.frLost && FRIENDS[s.frLost]) oh += `<p class="qdone"><img class="ico sm" alt="" src="${friendSil(s.frLost)}"> A rare friend was still lost out there when the night ended. Loop a grove around them next time and they will come home with you.</p>`;
      const ss = sanct(), free = capacity() - ss.residents.filter((r) => !r.fr).length, q = ss.arrivals.length;
      oh += `<p class="qdone">${hm.animals ? `<b>${hm.animals}</b> animal${hm.animals > 1 ? 's walk' : ' walks'} home with you. Every animal still safe when the night ends comes home.` : 'No animals were safe when the night ended. Keep them safe in your groves and they will follow you home.'}${q ? (free >= q ? ` Your Sanctuary has room for ${free}.` : free > 0 ? ` There is room for ${free}; the rest will wait by the path for you to place keepsakes that house them.` : ' Your Sanctuary is full: they will wait by the path for you to place keepsakes that house them.') : ''}</p>`;
    }
    if (hm && hm.hs && hm.hs.n) oh = `<p class="qdone hsline">${iconImg('heartseed', 'ico sm')} ${G.land && LANDS[G.land] ? 'The ' + esc(LANDS[G.land].name.replace(/^The /, '')) + ' thanks you' : 'The realm thanks you'} with <b>${hm.hs.n} Heartseed${hm.hs.n > 1 ? 's' : ''}</b> for ${esc(hm.hs.why.join(', '))}. Plant ${hm.hs.n > 1 ? 'them' : 'it'} at the Heart Tree to open or grow a place, or in the Moonwell grove as a totem.</p>` + oh;
    if (hm && hm.bugs && Object.keys(hm.bugs).length) oh += `<p class="qdone">Fireflies caught: ${Object.keys(hm.bugs).map((k) => `<span class="ks">${iconImg('bug_' + k)}<b>${hm.bugs[k]} ${esc(GLOWBUGS[k].name)}</b></span>`).join(' ')}</p>`;
    if (hm && hm.forage && Object.keys(hm.forage).length) oh += `<p class="qdone">Foraged: ${Object.keys(hm.forage).map((k) => `<span class="ks">${iconImg('ing_' + k)}<b>${hm.forage[k]} ${esc(INGR[k].name)}</b></span>`).join('')}${areaOpen('picnic') ? " Cook them at the campfire for tonight's meal." : " Open the Campfire Meadow with a Heartseed to cook them into tonight's meal."}</p>`;
    $('#overHome').innerHTML = oh;
    if (hm && hm.heartwood >= 1) $('#overHome').innerHTML += `<p class="qdone">Your Sanctuary groves grew by <b>${fmtNum(Math.round(hm.heartwood))}</b> from tonight's forest.</p>`;
    if (s.newLand) $('#overHome').innerHTML += `<p class="qdone">${iconImg('land_' + s.newLand, 'ico sm')} New land unlocked: <b>${esc(LANDS[s.newLand].name)}</b>! ${esc(LANDS[s.newLand].twistDesc)}.</p>`;
    const qs = s.quests.map((id) => QUESTS.find((q) => q.id === id)).filter(Boolean);
    const next = nextGoal();
    $('#overQuests').innerHTML = (s.found && s.found.length ? `<p class="qdone">New in your Field Guide: ${s.found.map((k) => `<b>${esc(GROVES[k].name)}</b>`).join(', ')}</p>` : '') + (qs.length ? `<p class="qdone">Quests completed: ${qs.map((q) => `<b>${esc(q.name)}</b>`).join(', ')}</p>` : '') +
      (next ? `<div class="next"><span>Next goal: <b>${esc(next.q.name)}</b> · ${esc(next.q.desc)}</span>${bar(next.v, next.q.goal, next.q.fmt)}</div>` : '');
    { const db = $('#overDen'), hs = sanct().hs || 0, lead = tutOn() && !tutDone('seed'), ag = document.querySelector('#over [data-act="again"]');   // home is where the night's Heartseed goes
      db.textContent = hs ? `Sanctuary (${hs} Heartseed${hs > 1 ? 's' : ''})` : 'Sanctuary'; db.classList.toggle('glow', hs > 0 && !lead); db.classList.toggle('primary', lead);
      if (ag) { ag.hidden = lead; ag.classList.toggle('primary', !lead); } }
    this.show('over');
  },
  victory(pr) {
    $('#vicPetals').textContent = '+' + fmtNum(pr.earned);
    $('#vicBoss').textContent = (ENEMIES[G.dawnBoss] || ENEMIES.mother).name;
    const nx = (G.scale || 0) + 1;
    const hs = headStartFor(forestM2());
    $('#vicGrow').innerHTML = `So far: <b class="gold">${fmtArea(totalM2())}</b> of forest at ${scaleName()} size. Grow bigger and it shrinks to a little patch at the heart of a world ten times the size (<b>${scaleName(nx)}</b>, measured in ${unitWord(nx)}). You keep your level and powers; the gloom grows with you.`
      + (hs ? `<span class="headnote"><b>Head start:</b> a ${STAGES[hs.stage].toLowerCase()} will already be growing round you, sized from this round's forest.</span>` : `<span class="headnote">Grow ${HEAD_MIN_M2} m² or more in a round and the next one starts with a grove already growing.</span>`);
    this.show('victory');
  },
  questToast(q, unlocked) {
    Snd.play('quest');
    toast(`${iconImg(q.seed ? 'heartseed' : 'petal', 'ico')}<div><b>Quest complete: ${esc(q.name)}</b><span>+${q.reward} moonpetals${q.seed ? ` · +${q.seed} Heartseed` : ''}${unlocked ? ` · <em>New critter: ${esc(unlocked.name)} the ${esc(unlocked.species)}!</em>` : ''}</span></div>`);
  },
};
function guideCount() { const gd = Save.d.guide; return GROVE_KEYS.filter((k) => gd.g[k]).length + WILD_KEYS.filter((k) => gd.w[k]).length; }
function silhouette(cv) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(52,86,78,0.94)'; c.fillRect(0, 0, cv.width, cv.height); return cv; }
const _gurl = {};
function groveUrl(k, sil) { const key = k + (sil ? '#' : ''); if (!_gurl[key]) { const cv = groveArt(k, 96); _gurl[key] = (sil ? silhouette(cv) : cv).toDataURL(); } return _gurl[key]; }
// a rare friend you have not found yet shows only as a shadow
function friendSil(id) {
  const key = 'fs' + id;
  if (_gurl[key]) return _gurl[key];
  const sp = SPR.wild['u_' + id], cv = mkCanvas(96, 96), c = cv.getContext('2d');
  if (sp) { const sc = 80 / Math.max(sp.w, sp.h); c.drawImage(sp.cv, 48 - (sp.w * sc) / 2, 48 - (sp.h * sc) / 2, sp.w * sc, sp.h * sc); }
  return (_gurl[key] = silhouette(cv).toDataURL());
}
function evoUrl(id, s) { const key = 'ev' + id + s; return _gurl[key] || (_gurl[key] = evoPortrait(id, s, 128).toDataURL()); }
function evoHidUrl(id, s) { const key = 'eh' + id + s; return _gurl[key] || (_gurl[key] = (() => { const cv = evoPortrait(id, s, 128), c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#b9a6e8'; c.fillRect(0, 0, 128, 128); return cv; })().toDataURL()); }   // a shape of pale light: what it will be is a surprise
function wildUrl(k, sil) {
  if (!sil) return SPR.wildUrl[k];
  const key = 'w' + k;
  if (!_gurl[key]) { const im = new Image(), cv = mkCanvas(96, 96); _gurl[key] = SPR.wildUrl[k]; im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0); _gurl[key] = silhouette(cv).toDataURL(); }; im.src = SPR.wildUrl[k]; }
  return _gurl[key];
}
// a little diorama of every grove grown this run, laid out where they grew
// the whole land from above: the gloom wall, every green cell you made, and how much of it you restored
function drawLandMap(cv, sum) {
  if (!cv) return;
  const A = G.area;
  cv.hidden = !A;
  if (!A) return;
  const W = cv.width, H = cv.height, x = cv.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#10231f'); bg.addColorStop(1, '#0a1916');
  x.fillStyle = bg; rrect(x, 0, 0, W, H, 14); x.fill();
  const k = Math.min((W - 24) / (A.rx * 2), (H - 44) / (A.ry * 2)), cx = W / 2, cy = H / 2 + 12;
  const L = LANDS[G.land] || LANDS.desert;
  x.fillStyle = L.ground.base; x.globalAlpha = 0.55; ell(x, cx, cy, A.rx * k, A.ry * k); x.fill(); x.globalAlpha = 1;
  x.strokeStyle = 'rgba(170,120,230,.6)'; x.lineWidth = 2; ell(x, cx, cy, A.rx * k, A.ry * k); x.stroke();
  x.save(); ell(x, cx, cy, A.rx * k, A.ry * k); x.clip();
  for (const q of pockets()) { if (q.r < 4) continue; x.fillStyle = q.dead ? 'rgba(140,100,200,.12)' : 'rgba(255,226,150,.12)'; circ(x, cx + q.x * k, cy + q.y * k, q.r * k); x.fill(); }
  for (const t of G.totems) { x.fillStyle = t.dead ? '#8a5cff' : '#ffd66b'; circ(x, cx + t.x * k, cy + t.y * k, 2.6); x.fill(); }
  const cs = Math.max(1, NCELL * k + 0.5);
  x.fillStyle = 'rgba(108,195,94,.5)';
  for (const key of greenCells()) if (!NMAP.has(key)) x.fillRect(cx + (Math.floor(key / 65536) - 32768) * NCELL * k, cy + ((key % 65536) - 32768) * NCELL * k, cs, cs);
  for (const [key, id] of NMAP) {
    const g = G.groveById.get(id), gx = (Math.floor(key / 65536) - 32768) * NCELL, gy = ((key % 65536) - 32768) * NCELL;
    x.fillStyle = g && g.stage ? ESSENCE[pickTop(g)].col : '#6cc35e';
    x.globalAlpha = g && g.stage >= 3 ? 1 : 0.8;
    x.fillRect(cx + gx * k, cy + gy * k, cs, cs);
  }
  x.globalAlpha = 1; x.restore();
  if (G.player) { x.fillStyle = '#ffd66b'; circ(x, cx + G.player.x * k, cy + G.player.y * k, 3.2); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 1; x.stroke(); }
  x.font = `700 15px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillStyle = '#b8f5a0';
  x.fillText(`${fmtArea(sum ? sum.m2 : G.m2)} of forest`, 12, 9);
  x.font = `600 11px ${FONT}`; x.fillStyle = 'rgba(255,243,220,.7)'; x.textAlign = 'right';
  x.fillText(L.name, W - 12, 11);
}
function drawForestMap(cv) {
  const L = G.groves.filter((g) => g.polys.length);
  cv.hidden = !L.length;
  if (!L.length) return;
  const W = cv.width, H = cv.height, x = cv.getContext('2d');
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, bigR = 0;
  for (const g of L) { minX = Math.min(minX, g.cx); minY = Math.min(minY, g.cy); maxX = Math.max(maxX, g.cx); maxY = Math.max(maxY, g.cy); bigR = Math.max(bigR, g.R); }
  const kp = Math.min((W - 120) / Math.max(1, maxX - minX), (H - 70) / Math.max(1, maxY - minY), 1);
  const ks = clamp(Math.min(H * 0.42 / Math.max(40, bigR), kp * 3), Math.min(kp, 0.45), 0.75);
  const mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#10231f'); bg.addColorStop(1, '#0a1916');
  x.fillStyle = bg; rrect(x, 0, 0, W, H, 14); x.fill();
  const order = L.slice().sort((a, b) => a.cy - b.cy);
  for (const g of order) {
    if (!g.cv) renderGrove(g);
    const px = W / 2 + (g.cx - mx) * kp, py = H / 2 + 8 + (g.cy - my) * kp;
    x.setTransform(ks, 0, 0, ks, px - g.cx * ks, py - g.cy * ks);
    x.drawImage(g.base || g.cv, g.ox, g.oy, g.w, g.h);
    const items = [];
    for (const s of g.slots) if (s.tier) items.push(s);
    for (const a of G.wild) if (a.home === g.id && a.state !== 'carried') items.push(a);
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      if (it.an) { const w = SPR.wild[it.sp]; x.drawImage(w.cv, it.x - w.ax, it.y - w.ay, w.w, w.h); continue; }
      const sp = SPR.plants[it.e + it.tier];
      if (sp) x.drawImage(sp.cv, it.x - sp.ax, it.y - sp.ay, sp.w, sp.h);
    }
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.font = `600 13px ${FONT}`; x.fillStyle = 'rgba(255,243,220,.8)'; x.textAlign = 'left'; x.textBaseline = 'top';
  x.fillText('Your wildwood', 12, 10);
}
function drawNightThumb(cv, n) {
  if (!n || !cv) return;
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const o of n.groves) for (const f of o.p) for (let i = 0; i < f.length; i += 2) { minX = Math.min(minX, f[i]); maxX = Math.max(maxX, f[i]); minY = Math.min(minY, f[i + 1]); maxY = Math.max(maxY, f[i + 1]); }
  x.fillStyle = '#0c1d1a'; x.fillRect(0, 0, W, H);
  if (!isFinite(minX)) return;
  const sc = Math.min((W - 16) / (maxX - minX + 1), (H - 16) / (maxY - minY + 1), 0.6);
  x.setTransform(sc, 0, 0, sc, W / 2 - (minX + maxX) / 2 * sc, H / 2 - (minY + maxY) / 2 * sc);
  for (const o of n.groves) {
    x.fillStyle = ['rgba(255,208,230,.4)', '#2f6b45', '#2f7a4c', '#348a52'][o.st] || '#2f6b45';
    for (const f of o.p) { x.beginPath(); for (let i = 0; i < f.length; i += 2) (i ? x.lineTo(f[i], f[i + 1]) : x.moveTo(f[i], f[i + 1])); x.closePath(); x.fill(); }
    for (let i = 0; i + 3 < o.s.length; i += 4) { const e = ESS[o.s[i + 2]] || 'bloom'; x.fillStyle = o.s[i + 3] >= 3 ? '#e9ffd6' : ESSENCE[e].col; circ(x, o.s[i], o.s[i + 1] - 3, 2 + o.s[i + 3] * 2.4); x.fill(); }
  }
  for (let i = 0; i + 2 < n.w.length; i += 3) { x.fillStyle = '#ffd0e6'; circ(x, n.w[i + 1], n.w[i + 2], 4 / sc); x.fill(); }
  x.setTransform(1, 0, 0, 1, 0, 0);
}
function bar(v, goal, fmt) {
  const f = clamp(v / goal, 0, 1), F = fmt || fmtNum;
  return `<span class="bar"><i style="width:${(f * 100).toFixed(1)}%"></i></span><span class="bv">${F(Math.min(v, goal))} / ${F(goal)}</span>`;
}
function nextGoal() {
  const c = questCtx();
  let best = null;
  for (const q of QUESTS) {
    if (Save.d.quests[q.id]) continue;
    const v = Math.max(0, q.val(c)), f = v / q.goal;
    if (!best || f > best.f) best = { q, v, f };
  }
  return best;
}
function nearMiss(s) {
  const best = Save.d.stats.bestTime;
  if (s.newBest) return 'A new personal best. The dawn is getting closer.';
  if (s.t < DAWN && s.t > DAWN - 45) return `So close! The dawn boss comes at ${fmtTime(DAWN)}.`;
  if (best - s.t < 30 && best > s.t) return `Just ${Math.ceil(best - s.t)} seconds short of your best.`;
  return `Dawn comes at ${fmtTime(DAWN)}. Spend moonpetals in the Den to grow stronger.`;
}
function cardHTML(c, i) {
  if (c.k === 'u') {
    const u = UNIQUES[c.id];
    return `<button class="card uniq" data-act="card" data-i="${i}" style="--i:${i}">
    <span class="ctop">${iconImg(c.id, 'ico big')}<span class="tag rar">Unique</span></span>
    <span class="cname">${esc(u.name)}</span><span class="cdesc">${esc(u.desc)}</span><span class="evo ready"><em>One of a kind · ${u.line ? 'a unique version of your ' + esc(WEAPONS[u.line[0]].name) : 'bends the rules'}</em></span><span class="key">${i + 1}</span></button>`;
  }
  if (c.k === 'a') {
    const a = AWAKEN[c.tr], d = WEAPONS[c.id];
    return `<button class="card uniq awk" data-act="card" data-i="${i}" style="--i:${i};--awk:${a.col}">
    <span class="ctop">${iconImg(c.id, 'ico big')}<span class="tag rar">Awakening</span></span>
    <span class="cname">${esc(d.name)}: <i class="awkn">${esc(a.name)}</i></span><span class="cdesc">${esc(a.desc)}</span><span class="evo ready"><em>A third form · one for each weapon</em></span><span class="key">${i + 1}</span></button>`;
  }
  if (c.k === 'heal') return `<button class="card" data-act="card" data-i="${i}" style="--i:${i}">${iconImg('heal', 'ico big')}<span class="cname">Berry feast</span><span class="cdesc">Restore 40 health.</span></button>`;
  if (c.k === 'coins') return `<button class="card" data-act="card" data-i="${i}" style="--i:${i}">${iconImg('pouch', 'ico big')}<span class="cname">Moonpetal pouch</span><span class="cdesc">+20 moonpetals.</span></button>`;
  if (c.over) {
    // Overgrowth: a maxed power growing further
    const ow = c.k === 'w', od = ow ? WEAPONS[c.id] : PASSIVES[c.id], it = ow ? G.inv.w.find((x) => x.id === c.id) : G.inv.p.find((x) => x.id === c.id);
    const now = overOf(it, od), to = c.lv - od.max, rr0 = c.r || 0;
    const tag = `<span class="tag rar r${rr0} over">${rr0 ? RARITY[rr0].name + ' · ' : ''}+${to - now}</span>`;
    const what = ow ? overWeaponText(c.id, to) : `${overP(c.id)[0]} each`;
    return `<button class="card ${ow ? 'wpn' : 'pas'} overc${rr0 ? ' r' + rr0 : ''}" data-act="card" data-i="${i}" style="--i:${i}">
    <span class="ctop">${iconImg(c.id, 'ico big')}${tag}</span>
    <span class="cname">${esc(od.name)}</span><span class="ovl">Overgrowth ${now} → ${to}</span><span class="cdesc">${esc(what)}</span><span class="evo ready"><em>Past max: it keeps growing</em></span><span class="key">${i + 1}</span></button>`;
  }
  const isW = c.k === 'w', d = isW ? WEAPONS[c.id] : PASSIVES[c.id];
  const desc = isW ? d.desc[c.lv - 1] : d.desc;
  const cur0 = isW ? (G.inv.w.find((x) => x.id === c.id) || { lv: 0 }).lv : (G.inv.p.find((x) => x.id === c.id) || { lv: 0 }).lv;
  const pips = d.max > 1 ? `<span class="pips">${Array.from({ length: d.max }, (_, k) => `<i class="${k < c.lv ? 'f' : ''}${k >= cur0 && k < c.lv ? ' n' : ''}"></i>`).join('')}</span>` : '';
  let evo = '';
  if (isW && d.evo) {
    const has = hasPassive(d.pair);
    evo = `<span class="evo${has ? ' ready' : ''}">${iconImg(c.id, 'ico xs')}<em>max</em>+${iconImg(d.pair, 'ico xs')}<em>${esc(PASSIVES[d.pair].name)}</em>→${iconImg(d.evo, 'ico xs')}</span>`;
  } else if (!isW) {
    const wid = Object.keys(WEAPONS).find((k) => WEAPONS[k].pair === c.id);
    if (wid) { const own = ownsWeapon(wid); evo = `<span class="evo${own ? ' ready' : ''}">Evolves ${iconImg(wid, 'ico xs')}<em>${esc(WEAPONS[wid].name)}</em>→${iconImg(WEAPONS[wid].evo, 'ico xs')}</span>`; }
    else if (d.loop) evo = `<span class="evo ready">${iconImg('loop', 'ico xs')}<em>Lantern loop charm</em></span>`;
    else if (d.wild) evo = `<span class="evo ready">${iconImg('grove', 'ico xs')}<em>Wildwood charm</em></span>`;
  }
  if (isW && d.realm) evo = `<span class="evo realm">${iconImg('land_' + d.realm, 'ico xs')}<em>Realm ability: only in the ${esc(LANDS[d.realm].short)}</em></span>`;
  const rar = c.r ? RARITY[c.r] : null, cur = isW ? (G.inv.w.find((x) => x.id === c.id) || { lv: 0 }).lv : (G.inv.p.find((x) => x.id === c.id) || { lv: 0 }).lv;
  const tag = rar ? `<span class="tag rar r${c.r}">${rar.name}${c.lv >= d.max && d.max > 1 ? ' · Max' : ' · +' + (c.lv - cur)}</span>` : c.lv === 1 ? '<span class="tag new">New</span>' : `<span class="tag">Lv ${c.lv}</span>`;
  const descs = (isW && rar ? d.desc.slice(cur, c.lv).join(' · ') : desc) || (isW ? d.desc[0] : desc);
  return `<button class="card ${isW ? 'wpn' : 'pas'}${rar ? ' r' + c.r : ''}" data-act="card" data-i="${i}" style="--i:${i}">
    <span class="ctop">${iconImg(c.id, 'ico big')}${tag}</span>
    <span class="cname">${esc(d.name)}</span>${pips}<span class="cdesc">${esc(descs)}</span>${evo}<span class="key">${i + 1}</span></button>`;
}
function addChestRow(it) {
  const row = document.createElement('div');
  if (it.k === 'evo') { row.className = 'crow evo'; row.innerHTML = `${iconImg(it.id, 'ico')}<span><b>Evolved!</b> ${esc(WEAPONS[it.from].name)} became <b>${esc(WEAPONS[it.id].name)}</b></span>`; Snd.play('evolve'); }
  else if (it.k === 'up') { const d = it.kind === 'w' ? WEAPONS[it.id] : PASSIVES[it.id]; row.className = 'crow'; row.innerHTML = `${iconImg(it.id, 'ico')}<span>${esc(d.name)} <b>${it.lv > d.max ? 'Overgrowth ' + (it.lv - d.max) : it.lv >= d.max ? 'Max' : 'Lv ' + it.lv}</b></span>`; Snd.play('select'); }
  else { row.className = 'crow'; row.innerHTML = `${iconImg('petal', 'ico')}<span>+${it.n} moonpetals</span>`; Snd.play('coin'); }
  $('#chestRes').appendChild(row);
}
function drawChestAnim(t, r) {
  const c = $('#chestCv'), x = c.getContext('2d'), W = c.width, H = c.height;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, W, H);
  const open = clamp((t - 0.55) / 0.3, 0, 1), shakeA = t < 0.55 ? Math.sin(t * 60) * (t / 0.55) * 0.08 : 0;
  const legendary = r.items.some((i) => i.k === 'evo') || r.items.length >= 5;
  x.translate(W / 2, H * 0.66);
  if (open > 0) {
    x.save(); x.globalCompositeOperation = 'lighter';
    const rays = 12;
    for (let i = 0; i < rays; i++) {
      const a = -Math.PI / 2 + (i - rays / 2) * 0.17 + Math.sin(t * 1.5 + i) * 0.03, L = (90 + (i % 3) * 22) * open;
      x.fillStyle = legendary ? 'rgba(255,160,220,0.16)' : 'rgba(255,214,107,0.16)';
      x.beginPath(); x.moveTo(0, -10); x.lineTo(Math.cos(a - 0.05) * L, -10 + Math.sin(a - 0.05) * L); x.lineTo(Math.cos(a + 0.05) * L, -10 + Math.sin(a + 0.05) * L); x.fill();
    }
    const g = glowSprite(legendary ? '#ff9ff0' : '#ffd66b');
    x.drawImage(g, -90 * open, -100 * open - 10, 180 * open, 180 * open);
    x.restore();
  }
  x.rotate(shakeA);
  x.fillStyle = 'rgba(0,0,0,.3)'; ell(x, 0, 40, 60, 10); x.fill();
  x.fillStyle = '#6b3f22'; rrect(x, -56, -12, 112, 52, 8); x.fill();
  x.fillStyle = '#8a5530'; rrect(x, -52, -8, 104, 44, 6); x.fill();
  x.fillStyle = '#ffd36b'; x.fillRect(-56, -12, 112, 8); x.fillRect(-8, -12, 16, 52);
  x.fillStyle = '#fff3b0'; rrect(x, -9, 2, 18, 16, 3); x.fill();
  if (open > 0) {
    x.fillStyle = '#2a160b'; ell(x, 0, -12, 54, 9 * open); x.fill();
    x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = open;
    const g2 = glowSprite(legendary ? '#ff9ff0' : '#ffd66b'); x.drawImage(g2, -60, -40, 120, 56);
    x.restore();
  }
  x.save(); x.translate(0, -12 - 34 * open); x.rotate(-0.2 * open); x.scale(1, 1 - 0.4 * open);
  x.fillStyle = '#9a5f35'; x.beginPath(); x.moveTo(-56, 0); x.quadraticCurveTo(-56, -38, 0, -38); x.quadraticCurveTo(56, -38, 56, 0); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(-46, -6); x.quadraticCurveTo(-44, -30, 0, -32); x.quadraticCurveTo(-30, -26, -36, -6); x.closePath(); x.fill();
  x.fillStyle = '#ffd36b'; x.fillRect(-8, -38, 16, 38); x.fillRect(-56, -6, 112, 6);
  x.restore();
  if (open >= 1 && UI.chestShown < r.items.length) {
    const ids = Object.keys(SPR.icons).filter((k) => WEAPONS[k] || PASSIVES[k]);
    const id = ids[Math.floor(t * 18) % ids.length];
    x.drawImage(SPR.icons[id], -26, -110, 52, 52);
  }
}
const toastQ = [];
let toastNext = 0;
function toast(html) { toastQ.push(html); }
function flushToasts() {
  if (!toastQ.length || UI.cur === 'levelup' || UI.cur === 'chest' || performance.now() < toastNext) return;
  toastNext = performance.now() + 650;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = toastQ.shift();
  const box = $('#toasts');
  const night = UI.cur === null;
  box.classList.toggle('low', UI.cur !== null && UI.cur !== 'hub');
  box.classList.toggle('night', night);
  box.appendChild(el);
  while (box.children.length > (night ? 2 : 3)) box.removeChild(box.firstChild);
  setTimeout(() => el.classList.add('out'), 3400);
  setTimeout(() => el.remove(), 3900);
}
// the totem button shows while you play a night: how many you hold, and a pulse when one is ready to place
let totemSig = '';
function syncTotemBtn(force, cur) {
  const b = document.getElementById('totemBtn');
  if (!b) return;
  const on = (cur === undefined ? UI.cur : cur) === null && G.state === 'play' && totemsOn();
  const n = G.totemsHeld || 0, sig = on + ':' + n + ':' + Input.touchUsed;
  if (!force && sig === totemSig) return;
  totemSig = sig;
  b.hidden = !on;
  if (!on) return;
  $('#totemN').textContent = String(n);
  b.classList.toggle('none', !n); b.classList.toggle('go', n > 0);
  b.querySelector('kbd').hidden = Input.touchUsed;
}
// the upgrade button: gold, with how many levels are waiting
let upSig = '';
function syncUpBtn(force, cur) {
  const b = document.getElementById('upBtn');
  if (!b) return;
  const n = (G.pendingLv || 0), sp = (G.special && G.special.length) || 0;
  const on = (cur === undefined ? UI.cur : cur) === null && G.state === 'play' && !lvAuto() && (n + sp) > 0;
  const sig = on + ':' + n + ':' + sp + ':' + Input.touchUsed;
  if (!force && sig === upSig) return;
  upSig = sig;
  b.hidden = !on;
  if (!on) return;
  $('#upN').textContent = n > 1 ? `Level up ×${n}` : n ? 'Level up' : 'Special card';
  $('#upSub').textContent = n + sp > 1 ? 'Choose upgrades' : 'Choose an upgrade';
  b.classList.toggle('lots', n >= 4);
  b.querySelector('kbd').hidden = Input.touchUsed;
}
function pauseGame() {
  if (G.state !== 'play' || G.arena) return;
  G.state = 'pause';
  Input.joy.on = false;
  UI.pause();
}
function resumeGame() {
  if (G.state !== 'pause') return;
  G.state = 'play';
  Input.keys.clear();
  UI.hud();
}
function beginRun(id) {
  Snd.init();
  Music.start();
  startRun(id);
  tutRunStart();
  UI.hud();
}

// ---------- actions ----------
function act(a, el) {
  const id = el.dataset.id;
  switch (a) {
    case 'play': Snd.play('click'); if (tutWantsHome()) { enterHub(); UI.hubShow(); } else UI.select(); break;
    case 'kyuNext': tutNext(); break;
    case 'kyuSkip': tutSkip(); break;
    case 'testTut': {   // testing: Kyu's home lessons from the Heart Tree onward play again (the practice night and the Moonwell lesson do not)
      const T = tut(); for (const k of ['tree', 'glade2', 'picnic2', 'garden2', 'meadow2', 'field2', 'board2', 'go', 'spirit']) delete T.done[k];
      if (Save.d.set) Save.d.set.tutOff = false; Save.write(); Snd.play('select'); el.textContent = 'Done: go to the Sanctuary and Kyu starts again'; break; }
    case 'arena': Snd.init(); Music.start(); Snd.play('click'); startArena(); UI.hud(); $('#aSheet').hidden = false; UI.arena(); break;
    case 'aOpen': Snd.play('click'); $('#aSheet').hidden = !$('#aSheet').hidden; UI.arena(); break;
    case 'aExit': Snd.play('click'); $('#arena').hidden = true; enterMenu(); UI.title(); UI.show('title'); break;
    case 'aSlow': { const A = G.arena; A.slow = A.slow === 1 ? 0.5 : A.slow === 0.5 ? 0.25 : 1; Snd.play('click'); UI.arena(); break; }
    case 'aSweep': Snd.play('click'); arenaSweep(); break;
    case 'aW': { const A = G.arena, i = A.on.indexOf(id); if (i >= 0) A.on.splice(i, 1); else A.on.push(id); Snd.play('click'); arenaApply(); UI.arena(); break; }
    case 'aLv': G.arena.lv = id === 'evo' ? 'evo' : +id; Snd.play('click'); arenaApply(); UI.arena(); break;
    case 'aAll': { const L = arenaList(); G.arena.on = L.base.concat(L.realm); Snd.play('click'); arenaApply(); UI.arena(); break; }
    case 'aNone': G.arena.on = []; Snd.play('click'); arenaApply(); arenaSweep(); UI.arena(); break;
    case 'aBoost': { const B = G.arena.boosts, i = B.indexOf(id); if (i >= 0) B.splice(i, 1); else B.push(id); Snd.play('click'); arenaApply(); UI.arena(); break; }
    case 'aCards': G.arena.cards = !G.arena.cards; Snd.play('click'); arenaApply(); UI.arena(); break;
    case 'aFoes': G.arena.foes = id; G.enemies.length = 0; G.bosses.length = 0; G.arena.spT = 0; Snd.play('click'); UI.arena(); break;
    case 'aWalk': G.arena.walk = !G.arena.walk; G.enemies.length = 0; G.arena.spT = 0; Snd.play('click'); UI.arena(); break;
    case 'aTough': G.arena.tough = !G.arena.tough; G.enemies.length = 0; G.arena.spT = 0; Snd.play('click'); UI.arena(); break;
    case 'aLand': Snd.play('click'); arenaLand(id); UI.arena(); break;
    case 'den': Snd.play('click'); UI.den(); break;
    case 'quests': Snd.play('click'); UI.quests(); break;
    case 'taskClaim': UI.taskClaim(el.dataset.p, parseInt(el.dataset.i, 10)); break;
    case 'sanct': Snd.play('click'); enterHub(); UI.hubShow(); break;
    case 'hubLeave': Snd.play('click'); UI.back(); break;
    case 'homeTrail': { Save.d.set.homeTrail = !homeTrailOn(); Save.write(); Snd.play('click'); if (!homeTrailOn() && G.hub && !(G.hub.sel >= 0)) G.trail.length = 0; UI.hubHud(); if (!G.testMode) toast(`${iconImg('trail', 'ico big')}<div><b>Light trail ${homeTrailOn() ? 'on' : 'off'}</b><span>${homeTrailOn() ? 'Your lantern leaves its light behind you again.' : 'Only in the Sanctuary. It comes back while you hold a keepsake to place.'}</span></div>`); break; }
    case 'hubMenu': Snd.play('click'); UI.hubMenu(); break;
    case 'totem': if (G.state === 'play') { placeTotem(); syncTotemBtn(true); } break;
    case 'upgrades': openUpgrades(); break;
    case 'lvLater': upgradesLater(); break;
    case 'swap': UI.swapOpen(); break;
    case 'swapFrom': UI.swapFrom(parseInt(el.dataset.i, 10)); break;
    case 'swapTo': UI.swapTo(parseInt(el.dataset.i, 10)); break;
    case 'toTitle': Snd.play('click'); UI.title(); break;
    case 'satTray': UI.satToggle(); break;
    case 'tendTray': UI.tendToggle(); break;
    case 'hubUse': hubInteract(); break;
    case 'hubDone': UI.hubDone(); break;
    case 'hubBless': Snd.play('click'); if (G.state === 'hub') UI.bless(); break;
    case 'seed': UI.pickSeed(+id); break;
    case 'tend': useTend(id); if (id !== 'speak') { UI.tendOpen = false; } UI.hubHud(); break;
    case 'hubFeed': UI.hubFeed(); break;
    case 'kIng': { Snd.play('tick', 2); const P = sanct().pantry || {}; if (UI.kA === id && !UI.kB && (P[id] || 0) >= 2) UI.kB = id; else if (UI.kA === id) { UI.kA = UI.kB; UI.kB = null; } else if (UI.kB === id) UI.kB = null; else if (!UI.kA) UI.kA = id; else UI.kB = id; UI.kGame = null; UI.kitchen(); break; }
    case 'kCook': UI.kStart(); break;
    case 'kStir': UI.kStir(); break;
    case 'heartOpen': Snd.play('click'); UI.heart(); break;
    case 'vPet': { const a = visitAnimal(); if (a) { petAnimal(a); UI.visit(); } break; }
    case 'kitPower': Snd.play('click'); UI.fromKit = true; UI.den(); break;
    case 'kitEvolve': Snd.play('click'); UI.fromKit = true; UI.evolve(); break;
    case 'spiritGo': if (G.state === 'hub') { Snd.play('click'); enterSpirit(); UI.hubShow(); } break;
    case 'vTalk': { const v = G.hub && G.hub.visit; if (!v) break; if (v.kind === 'kitsune') { v.line = kitLine(false); Snd.play('talk', 3); UI.visitLine(); break; } if (v.kind === 'elf') talkElf(v.ent); else { const a = v.ent; say(a, a.fr ? pick(FRIENDS[a.fr].lines) : canSpeak() ? lineFor(a) : pick(SOUNDS[a.sp] || ['...'])); Snd.play('talk', WILD_KEYS.indexOf(a.sp)); } UI.visit(); break; }
    case 'vTreat': { const t = $('#vTreats'); t.hidden = !t.hidden; Snd.play('click'); break; }
    case 'vFeed': { const a = visitAnimal(); if (a && feedAnimal(a, el.dataset.k)) { $('#vTreats').hidden = true; UI.visit(); } else Snd.play('deny'); break; }
    case 'vReq': { const a = visitAnimal(), q = a && reqFor(a); if (!q) break; if (reqReady(q)) { if (q.type === 'treat') feedAnimal(a, q.want); else finishRequest(q, a); } else say(a, canSpeak() ? reqText(q) : '*looks at you hopefully*'); UI.visit(); break; }
    case 'plantHs': if (plantHeartseed(id)) UI.hubShow(); else Snd.play('deny'); break;
    case 'evoOpen': Snd.play('click'); UI.evolve(); break;
    case 'wgPlant': Snd.play('click'); UI.seedcart(); break;
    case 'carve': if (boonCarve(UI.carveI, id)) UI.back(); else { Snd.play('deny'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } break;
    case 'kServe': if (G.state === 'hub' && mealPlan(id)) { UI.hubShow(); if (!serveMeal(id)) Snd.play('deny'); } break;
    case 'ritOpen': case 'ritSeed': case 'ritPick': case 'ritBoon': case 'ritQuick': case 'ritReset': case 'ritGo': ritUiAct(a, id); break;
    case 'ritSkip': ritSkip(); break;
    case 'wgSoilOpen': WG_PICK = !WG_PICK; Snd.play('click'); wgHud(); break;
    case 'wgSoil': wg().soil = id; WG_PICK = false; saveSanct(); Snd.play('click'); wgHud(); break;
    case 'gWaterAll': if (callWaterers()) { Snd.play('coin'); UI.hubShow(); } else Snd.play('deny'); break;
    case 'gPlant': if (plantPlot(+id, el.dataset.k)) UI.garden(+id); else Snd.play('deny'); break;
    case 'gHarvest': harvestPlot(+id); UI.garden(+id); break;
    case 'gPlantAll': { let n = 0; farmBatch(() => ensurePlots().forEach((P, i) => { if (i < plotCount() && plantPlot(i, el.dataset.k)) n++; })); Snd.play(n ? 'grow' : 'deny'); UI.garden(); break; }
    case 'trSell': sellKeepsake(+id); UI.hubHud(); UI.trader(); break;
    case 'trSellAll': { const [k, t] = id.split(':'); sellAllLike(k, +t); UI.hubHud(); UI.trader(); break; }
    case 'scPick': if (G.hub) { G.hub.holdDecor = id; Snd.play('click'); UI.hubShow(); UI.hubHud(); } break;
    case 'dcDig': if (UI.dcRef && digDecor(UI.dcRef)) { Snd.play('coin'); } UI.dcRef = null; UI.hubShow(); UI.hubHud(); break;
    case 'glAdd': { const s = sanct(); s.swarm = s.swarm || []; if (s.swarm.length < swarmSlots()) { s.swarm.push(id); Snd.play('catch', 1); saveSanct(); } UI.glade(); break; }
    case 'glDrop': { const s = sanct(); (s.swarm || []).splice(+id, 1); Snd.play('click'); saveSanct(); UI.glade(); break; }
    case 'glClear': sanct().swarm = []; saveSanct(); UI.glade(); break;
    case 'gHarvestAll': { let n = 0; farmBatch(() => ensurePlots().forEach((P, i) => { n += harvestPlot(i); })); if (n) { Snd.play('coin'); checkQuests(); } else Snd.play('deny'); UI.garden(); break; }
    case 'evoSel': Snd.play('click'); UI.evolve(id); break;
    case 'evoGo': UI.evoGo(id); break;
    case 'evoDone': UI.evoShowDone(); break;
    case 'friends': Snd.play('click'); UI.friends(); break;
    case 'visit': Snd.play('click'); enterVisit(+id); UI.hubShow(); break;
    case 'guide': Snd.play('click'); UI.guide(); break;
    case 'gtab': Snd.play('click'); UI.guide(id); requestAnimationFrame(() => { const b = document.querySelector(`#guide .tab[data-id="${id}"]`); if (b) b.focus({ preventScroll: true }); }); break;
    case 'settings': Snd.play('click'); UI.settings(G.state === 'pause' ? 'pause' : G.state === 'hub' ? 'hub' : 'title'); break;
    case 'back': Snd.play('click'); UI.back(); break;
    case 'start': beginRun(Save.d.sel); break;
    case 'again': beginRun(G.char); break;
    case 'home': Snd.play('click'); UI.title(); break;
    case 'toDen': Snd.play('click'); UI.title(); UI.den(); break;
    case 'toSelect': Snd.play('click'); UI.title(); UI.select(); break;
    case 'resume': resumeGame(); break;
    case 'giveup':
      if (el.dataset.armed) { G.state = 'play'; endRun(false); }
      else { el.dataset.armed = '1'; el.textContent = G.tg ? 'Tap again to leave' : 'Tap again to give up'; setTimeout(() => { if (el.dataset.armed) { delete el.dataset.armed; el.textContent = G.tg ? 'Leave the lesson' : 'Give up'; } }, 2600); }
      break;
    case 'stay': Snd.play('click'); stayTheNight(); break;
    case 'grow': Snd.play('click'); growBigger(); break;
    case 'headhome': endRun(true); break;
    case 'abTog': if (famToggle(id)) Snd.play('click'); else Snd.play('deny'); UI.select(); break;
    case 'famFeed': if (famFeed(id)) UI.hubHud(); UI.fam(id); break;
    case 'famPet': { const g = famPet(id); UI.fam(id, g && g.length ? 'New ability: ' + g.join(', ') + '!' : ''); break; }
    case 'famTreat': { const g = famTreat(id); UI.hubHud(); UI.fam(id, g && g.length ? 'New ability: ' + g.join(', ') + '!' : ''); break; }
    case 'sel': {
      if (!Save.d.chars.includes(id)) { Snd.play('deny'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return; }
      Save.d.sel = id; G.char = id; Save.write(); Snd.play('click');
      UI.select();
      requestAnimationFrame(() => { const b = document.querySelector(`#critters [data-id="${id}"]`); if (b) b.focus({ preventScroll: true }); });
      break;
    }
    case 'loopmode': {
      Save.d.loopMode = id === 'snare' ? 'snare' : 'bloom'; G.loopMode = Save.d.loopMode;
      Save.write(); Snd.play('click'); UI.select();
      requestAnimationFrame(() => { const b = document.querySelector(`[data-act="loopmode"][data-id="${id}"]`); if (b) b.focus({ preventScroll: true }); });
      break;
    }
    case 'gloom-': case 'gloom+': {
      const d = Save.d;
      d.gloom = clamp(d.gloom + (a === 'gloom+' ? 1 : -1), 0, d.gloomMax);
      Save.write(); Snd.play('click'); UI.select();
      requestAnimationFrame(() => { const b = document.querySelector(`[data-act="${a}"]:not([disabled])`) || $('#startBtn'); b.focus({ preventScroll: true }); });
      break;
    }
    case 'buy': {
      const it = SHOP.find((s) => s.id === id), d = Save.d, r = d.up[id] || 0;
      if (!it || r >= it.max) return;
      const cost = 1;
      if ((d.sp || 0) < cost) { Snd.play('deny'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return; }
      d.sp -= cost; d.up[id] = r + 1; d.stats.bought++;
      Save.write(); Snd.play('buy');
      checkQuests();
      UI.den();
      requestAnimationFrame(() => { const b = document.querySelector(`#shop [data-id="${id}"]`); if (b) { b.focus({ preventScroll: true }); b.classList.add('bought'); } });
      break;
    }
    case 'refund': {
      if (!el.dataset.armed) { el.dataset.armed = '1'; el.textContent = 'Tap again to refund all'; setTimeout(() => { delete el.dataset.armed; el.textContent = 'Refund all'; }, 2600); return; }
      delete el.dataset.armed; el.textContent = 'Refund all';
      const d = Save.d;
      let back = 0;
      for (const it of SHOP) back += d.up[it.id] || 0;
      d.sp = (d.sp || 0) + back; d.up = {};   // take every stat point back
      Save.write(); Snd.play('coin'); UI.den();
      break;
    }
    case 'testForm': {   // look at each of Kit's forms without paying for them (looks only: nothing is saved, no perks)
      KIT_FORM_LOOK = KIT_FORM_LOOK == null ? 0 : KIT_FORM_LOOK >= KIT_LAST ? null : KIT_FORM_LOOK + 1; Snd.play('select');
      el.textContent = KIT_FORM_LOOK == null ? "Look at Kit's forms: off (showing the real one). Tap to step through" : `Showing Kit as: ${KIT_FORM_LOOK ? EVOS.kit.forms[KIT_FORM_LOOK - 1] : 'Kit'} (${KIT_FORM_LOOK + 1} of ${KIT_LAST + 1}). Tap for the next`;
      break;
    }
    case 'testGift': {   // Ben, Dec 17: "give me a bunch of heart seeds and moonpetals I want to test this to the extreme"
      sanct().hs = (sanct().hs || 0) + 25; Save.d.petals += 100000; Save.write(); Snd.play('levelup');   // straight into your hands: no quest or record counts it
      el.textContent = `Given: you now hold ${fmtNum(totemsHeld())} Heartseeds and ${fmtNum(Save.d.petals)} moonpetals. Tap for more`;
      if (G.state === 'hub' && G.hub) { wgHud(); }
      break;
    }
    case 'set': {
      const k = el.dataset.set;
      if (k === 'nums') Save.d.set.nums = [1, 2, 0][numMode()];
      else Save.d.set[k] = !Save.d.set[k];
      Save.write(); Snd.apply(); Snd.play('click');
      if ((k === 'testWide' || k === 'testSoils') && G.hub) { G.hub.wgProps = null; if (G.hub.inWG) buildShapes(); }   // the grove's edge and its grounds follow the testing switches
      UI.settings(UI.from);
      requestAnimationFrame(() => { const b = document.querySelector(`[data-set="${k}"]`); if (b) b.focus({ preventScroll: true }); });
      break;
    }
    case 'reset': {
      if (!el.dataset.armed) { el.dataset.armed = '1'; el.textContent = 'Tap again to erase everything'; setTimeout(() => { delete el.dataset.armed; el.textContent = 'Reset all progress'; }, 2600); return; }
      Save.reset(); Snd.play('deny'); enterMenu(); UI.title();
      break;
    }
    case 'card': UI.pickCard(parseInt(el.dataset.i, 10)); break;
    case 'reroll': UI.reroll(); break;
    case 'banish': UI.toggleBanish(); break;
    case 'skip': if (G.state === 'levelup' && !UI.swap && performance.now() >= UI.cardLock) { Snd.play('click'); finishLevelUp(); } break;
    case 'wpick': UI.pickWild(+el.dataset.i); break;
    case 'wleave': UI.leaveWild(); break;
    case 'land': if (landUnlocked(el.dataset.id)) { Save.d.land = el.dataset.id; Save.write(); Snd.play('click'); G.land = el.dataset.id; UI.select(); } break;
    case 'chestOk': if (UI.chestDone) { Snd.play('click'); closeChest(); } else UI.chestSkip(); break;
    case 'chestSkip': UI.chestSkip(); break;
    case 'pause': pauseGame(); break;
  }
}

// ---------- main loop ----------
let lastT = performance.now(), acc = 0, fpsAcc = 0, fpsN = 0, slowFrames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let rdt = (now - lastT) / 1000;
  lastT = now;
  if (!(rdt > 0)) rdt = 0;
  if (rdt > 0.1) rdt = 0.1;
  try {
    pollPad(rdt);
    flushToasts();
    if (!G.testMode) {
      let scale = 1;
      if (G.slowT > 0) { G.slowT -= rdt; scale = 0.3; }
      acc += rdt * scale;
      let steps = 0;
      const t0 = performance.now();
      while (acc >= STEP && steps < 5) { update(STEP); acc -= STEP; steps++; }
      if (steps >= 5) acc = 0;
      G.perf.upd = performance.now() - t0;
      if (G.state === 'dying') { G.dieT -= rdt; if (G.dieT <= 0) endRun(false); }
    }
    render();
    fpsAcc += rdt; fpsN++;
    if (fpsAcc >= 2) {
      const fps = fpsN / fpsAcc;
      G.perf.fps = fps;
      if (fps < 40 && G.state === 'play') slowFrames++; else slowFrames = 0;
      if (slowFrames >= 2 && View.dprCap > 1) { View.dprCap = Math.max(1, View.dprCap - 0.5); resize(); slowFrames = 0; }
      fpsAcc = 0; fpsN = 0;
    }
  } catch (err) {
    console.error(err);
    G.lastError = String(err && err.stack || err);
  }
}

// ---------- boot ----------
function boot() {
  Save.load();
  buildArt();
  SPR.portrait = {};
  for (const ch of CHARS) SPR.portrait[ch.id] = critterPortrait(ch.id, 128).toDataURL();
  for (const el of document.querySelectorAll('[data-icon]')) el.src = SPR.iconUrl[el.dataset.icon] || '';
  setupInput();
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 120));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && !b.disabled) act(b.dataset.act, b);
  });
  $('#chest').addEventListener('pointerdown', (e) => { if (!UI.chestDone && !e.target.closest('button')) UI.chestSkip(); });
  enterMenu();
  UI.title();
  if (document.fonts && document.fonts.load) document.fonts.load('700 20px Fredoka').catch(() => {});
  requestAnimationFrame(frame);
}

// ---------- test hooks (used by the automated playtests) ----------
window.__lf = {
  UI, capacity, G, Save, QUESTS, SHOP, WEAPONS, PASSIVES, endRun, enterHub, enterVisit, hubInteract, bringHome, restoration, sanct, groveAt, feed, plantLoop, NMAP, spawnAnimal, STAGE_AT,
  REALM_ABIL, ESS, openChest, addXp, inView, CARRY_T, lvAuto, openUpgrades, evolveWeapon, rollChest, botChoose, poolsInLoop, kitBody, drawKitTails, drawKitSash, drawFoxfire, homeTrailOn, hubLoop, homeD, HAZE_P, drawGloomHaze, enterSpirit, leaveSpirit, startKitsune, kitLine, spiritTarget, SPIRIT, KIT_NAME, drawKitSash, buildSpiritFox, drawTorii, drawToro, drawSpiritTree, grad, mkRng, ENEMIES, BOSS_DAWN, BOSS_MINI, BOSS_AI, BOSS_INFO, MINI_AT, NIGHT_K, pickDawnBoss, pickMiniBoss, bossKinds, addPool, poolSlow, buildEvents, runEvent, bossGuideHTML, bestGroveNear, applyRarity, overStats, overP, overOf, OVER_STEP, OVER_P, OVER_DMG, OVER_CD, SCALE_XP, SCALE_DMG, upgradesLater, rt, totalM2, growBigger, scaleName, compressRound, makeHeartPatch, updateWall, bankRound, unitWord, SCALE_NAMES, SCALE_HP, WALL_GAP, setNightZoom, trailLife, hurtPlayer, bloom, addMsg, dmgText, canopyHides, stageFor, placeTotem, pockets, pocketAt, totemsOn, forestM2, fmtArea, stageDown, totemTarget, landBestM2, landTierM2, AREA_MARKS_M2, LAND_KS_M2, M2_CELL, TOTEM_R, START_R, WITHER_STAGE_T, gainTotem, satGroups, numMode, DAWN, STONE_AT, xpNeed, WAVES, dealDamage, nearestEnemies, BASE_WEAPONS, WILD_KEYS2, waterIn, spawnEnemy, startWildCard, startFeast, updateFeast, campStumps, waterPlot, canWater, plotGrowth, plotRipe, harvestPlot, plantPlot, decorChoices, plantDecor, digDecor, sellKeepsake, sellAllLike, SELL_PRICE, webSlow, gloomAI, stonesInLoop, activateStone, areaR, unionOutlines, compactPolys, removeGrove, shownResidents, refreshHidden, GLOWBUGS, BUG_KEYS, BUG_PERK, swarmSlots, swarmOf, swarmBuff, startSwarm, takeNightBug, catchNightBugs, updateNightBugs, bugsHome, nightBugKind, homeVisibleKind, markHidden, rollChoices, realmGrowK, landSpeed, computeStats, spawnBug, bugMax, bugWhere, perkTxt, LOCAL_DRAW,
  wellBlock, MW_POOL, evoCap, evoPortraitUrl: (id, s) => evoPortrait(id, s, 160).toDataURL(), evoPortrait, evoStage, evoPerks, evolveCritter, evoName, EVO_COST, EVOS, CHAR_BY, WILDLIFE, landUnlocked, LANDS, LAND_KEYS, KEEPSAKES, KS_OF_LAND, homesOfPiece, drawFoxRig, inkKit, KIT_FORMS, KIT_LAST, KIT_BEAST, kitBoxOf, kitFormNow, kitFormBox, EVO_OWN, evoHidUrl, EVS, evsTap, evsDraw, setKitLook: (f) => { KIT_FORM_LOOK = f; }, plotStage, startArena, arenaApply, arenaList, arenaSweep, arenaLand, spLayout, spSolids, headStartFor, plantHeadStart, startR, drawFamShadow, TASKS, tasks, taskList, taskProg, taskClaim, tasksReady, tasksNight, taskKeys, taskRoll, totemsHeld, drawMiniMap, MM, totemState, evolvable, easeFor, setEase, forestPow, homeGround, AWAKEN, awakenable, awakenWeapon, awakenCards, awkSync, wSlots, pSlots, totemsEarned, hpScale, dmgScale, rateAt, swapOptions, swapPower, swapLevel, forestM2, pockets, farmBatch, ikArea, ikDress, ikTrackGap, IK_AREA_CFG, wantAnimals, homeBuffs, homeD, hubInteract, WG, wg, wgEnter, wgLeave, wgPlaceTotem, wgTotemSpot, wgLoop, wgGrow, wgGrowCost, wgGroves, wgBound, totemsEarned, totemsHeld, wgTarget, wgSoils, forestEver, wgBuffs, STAT_K, SHOP, famFarmJob, famDoJob, famAwayWork, callWaterers, waterCallCost, fieldSeat, HUB_R, AREA_R, FAMS, FAM_ABIL, TRUST_AT, famRec, famAll, famAbils, famSel, famToggle, famMods, famFeed, famPet, famTreat, famLoop, famBank, famUpdate, famEnd, famTrustAdd, totalM2, CHARS, CRIT_RIG, HEART_XY, HEART_T, heartTreeArt, drawHeartLive, drawFoxFB, keepsakeOf, plantSpr, floraPre, growMul, SPR, planRareSeed, updateRareSeed, inArea, startVisit, endVisit, realmOf, faunaFor, homesOf, defaultSave, drawGloomMask, drawPathsAndAreas, checkHeart, areaLv, areaOpen, plantHeartseed, canPlant, seedCost, homeD, homeClamp, buildShapes, homeSpot, plotPos, plantPlot, harvestPlot, plotRipe, ensurePlots, plotCount, harvestYield, pantryCap, bugMax, nightsCap, seedsFromNight, liveMarks, sealedSpot, AREAS, PATH_KEYS, AREA_KEYS, HUB_R, AREA_R, LANDMARKS, cookTreat, canCook, recipeFor, feedAnimal, bestTreatFor, treatCount, spawnBug, updateBugs, catchBugs, makeRequests, reqFor, reqReady, finishRequest, reqText, forageFromNight, homeTrees, GLOWBUGS, BUG_KEYS, RECIPES, INGR, INGR_KEYS, TASTES, heartHomes, checkQuests, questCtx, setArea, restoredPct, areaK, inArea, clampArea, keepsakeOf, keepsakeFromGrove, asKeepsake, placeKeepsake, pickUpPiece, homesOf, homesOfPiece, findHome, totalHomes, rehome, occupants, petAnimal, lineFor, thoughtFor, hearts, useTend, tendOpen, tendReady, doSong, doTend, doFireflies, syncHomeElves, talkElf, planFriend, spawnFriend, updateFriends, friendHome, homeBuffs, applyHomeBuff, buffLines, buffOfPiece, KEEPSAKES, FRIENDS, TENDING, AREA, LAND_KS_AT, landTier, landBest, hubTarget, ensureRes, residentCount, waitingCount, campers, nextArrival, admitWaiting, checkTendUnlocks, canSpeak, HEART_HOMES,
  LANDS, UNIQUES, WILDCARDS, RARITY, ELF_KINDS, STAGES, forestLv, lifeForLv, stagePow, elvesFor, syncElves, spawnElf, planVillage, startWildCard, finishWildCard, activateStone, spawnStone, pickWildCard, takeUnique, rollChoices, applyChoice, queueSpecial, poolAt, poolIn, landUnlocked, plantMeadow, heartwoodHome, levelFor, heartAt, escortElves, computeStats, render, update, startRun, buildLandGround,
  sim(seconds, o) {
    o = o || {};
    if (o.seed !== undefined) setSeed(o.seed);
    G.testMode = true; G.bot = true; G.botSkill = o.skill === undefined ? 1 : o.skill; G.botEndless = o.endless === 'grow' ? 'grow' : o.endless !== false ? 'stay' : false;
    if (o.loop) Save.d.loopMode = o.loop;
    if (o.land) { Save.d.land = o.land; if (o.land !== 'desert' && !(Save.d.lands || []).includes(o.land)) (Save.d.lands || (Save.d.lands = [])).push(o.land); }
    G.botCards = !!o.cards;
    G.testFriends = !!o.friends;
    // the bot's own steering memory starts fresh, so a seeded run plays the same whatever ran before it
    G.botT = G.botLoopT = G.botGather = G.botDir = 0; G.botLooping = false; G.botC = G.botTot = G.botV = null; G.botBlooms = undefined;
    if (o.start !== false) startRun(o.char || 'kit');
    if (o.area === false) G.area = null;
    const steps = Math.round(seconds / STEP), t0 = performance.now();
    let maxEnemies = 0, maxProjs = 0, maxGems = 0;
    for (let i = 0; i < steps; i++) {
      if (G.state === 'over') break;
      if (G.state !== 'play') break;
      update(STEP);
      if (G.enemies.length > maxEnemies) maxEnemies = G.enemies.length;
      if (G.projs.length > maxProjs) maxProjs = G.projs.length;
      if (G.gems.length > maxGems) maxGems = G.gems.length;
      if (!Number.isFinite(G.player.x) || !Number.isFinite(G.player.hp)) return { error: 'non-finite player', t: G.t };
    }
    const ms = performance.now() - t0;
    const out = { state: G.state, t: G.t, level: G.player.level, kills: G.run.kills, hp: G.player.hp, maxHp: G.stats.maxHp, won: G.won, motherT: G.run.motherT ? Math.round(G.run.motherT) : 0, hollowT: G.run.hollowT ? Math.round(G.run.hollowT) : 0, hollow: G.run.hollow, mother: G.run.mother, chests: G.run.chests, evolves: G.run.evolves, coins: G.run.coins, inv: G.inv.w.map((w) => w.id + ':' + w.lv).concat(G.inv.p.map((p) => p.id + ':' + p.lv)), maxEnemies, maxProjs, maxGems, msPerSec: ms / Math.max(1, G.t), groves: G.groves.length, stageT: G.run.stageT || {}, stage: G.run.bestStage, trees: G.run.trees, wild: G.wild.length, rescued: G.run.rescued, lost: G.run.lost, kinds: [...new Set(G.groves.filter((g) => g.stage >= 2).map((g) => g.kind))].length, blooms: G.run.blooms, bestBloom: G.run.bestBloom, summary: G.lastSummary || null, bossHp: G.bosses.map((b) => Math.round(b.hp) + '/' + Math.round(b.max)) };
    return out;
  },
  stopTest() { G.testMode = false; G.bot = false; },
  Input, spawn: (t, x, y, o) => spawnEnemy(t, x, y, o), steps(n) { G.testMode = true; for (let i = 0; i < n && G.state === 'play'; i++) update(STEP); },
  // advance the game n fixed steps exactly as it is (testMode and state untouched), for tests that watch the real UI
  ksteps(n) { for (let i = 0; i < n; i++) update(STEP); },
  hsteps(n) { G.testMode = true; for (let i = 0; i < n && (G.state === 'hub' || G.state === 'visit'); i++) update(STEP); },
  stress() { const G = this.G, p = G.player; for (let i = 0; i < 300; i++) { const a = rnd() * TAU, r = 80 + rnd() * 380; spawnEnemy(pick(['blob', 'moth', 'shroom', 'wisp', 'bramble', 'stump']), p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7); } for (let i = 0; i < 250; i++) dropGem(p.x + rr(-400, 400), p.y + rr(-300, 300), ri(1, 30)); for (let i = 0; i < 60; i++) burst(p.x + rr(-200, 200), p.y + rr(-200, 200), 10, '#ffd66b', 100, 2); },
  bench(n) { const t0 = performance.now(); for (let i = 0; i < n; i++) render(); const r = (performance.now() - t0) / n; const t1 = performance.now(); for (let i = 0; i < n; i++) update(STEP); return { render: r, update: (performance.now() - t1) / n, enemies: G.enemies.length, parts: G.parts.length, projs: G.projs.length, gems: G.gems.length }; },
  drawKyu, kyuFire, KYU, TUT, TUT_LESSONS, tutLock, tutPicks, tutSpots, tutSkip, tutSeenSync, tutTreeTarget, tutBackBlocked, appRect, tutRun, tutStep, tutSay, tutNext, tut, tutDone, tutFinish, tutBegin, saveSanct, ritPlan, ritStart, ritSkip, ritFlush, ritMix, ritMixReset, ritSoilPct, ritMaxSeeds, ritMinSpend, ritUpdate, wgNewGrove, wgGrowFree, wgRitSpot, RIT_LAY, TG_LESSON, startPractice, endPractice, updatePractice, tgLevel, tutSeedKept, tutKyu, tut, tutOn, tutDone, tutFinish, tutStep, tutNext, tutTalk, tutAdvice, tutRunStart, tutHubUpdate, tutUiSync, kyuEnsure, hubInteract, LANDMARKS, HEART_T,
  giveSeeds, seedMiles, seedsPlanted, heartAt, levelFor, checkHeart, loopMigrate, boonCarve, boonLv, blankTotems, boonsFull, totemNear, MEALS, mealSeats, mealPlan, mealGuests, mealNow, mealBuff, mealText, serveMeal, cookPot, carryList, areaCost, wgPlaceTotem, wgTarget, wgInteract, plantHeartseed, feedAnimal, petAnimal, SHOP, TEND_KEYS, hubTarget,
  hit(e, n) { return dealDamage(e, n / G.stats.might / WEAPON_POWER / 2.2, 0, 0, 0); },
  dealRaw(e, n) { const h = e.hp; dealDamage(e, n, 0, 0, 0, true, true); return h - e.hp; },
};

loopUiInit(); ritUiInit(); evoShowInit(); tutPtrInit();
boot();
