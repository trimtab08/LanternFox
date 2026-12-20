// ---------- pacing, forest strength and Awakenings (Dec 12, 2026) ----------
// Ben: "the difficulty especially on the first night ramps up really hard ... keep things chill for the first couple nights
// and get crazier the more you push further each night. I would also like to push our powers even further ... I'd like the
// forest growth to benefit our power and also provide some combat bonus while fighting in the groves."

// ---- how hard the gloom comes: gentler in the first round and on your first two nights, wilder with every size you grow ----
// rate: how fast gloom arrives; hp / dmg: its health and bite; ev: the size of tides, swarms and rings; boss: boss health
const EZ_NONE = { rate: 1, hp: 1, dmg: 1, ev: 1, boss: 1, first: 1 };
function easeFor(scale, nights) {
  const first = nights <= 0 ? 0.8 : nights === 1 ? 0.9 : 1;
  if (!(scale > 0)) return { rate: 0.82 * first, hp: 0.8 * first, dmg: 0.8 * first, ev: 0.7 * first, boss: 0.8 * first, first };
  const s = scale - 1;
  return { rate: Math.min(1.5, 1 + 0.1 * s) * first, hp: first, dmg: first, ev: Math.min(1.6, 1 + 0.15 * s) * first, boss: first, first };
}
const ez = () => G.ez || EZ_NONE;
function setEase() { G.ez = G.noEase ? null : easeFor(G.scale || 0, Save.d.stats.runs || 0); }
const evN = (n) => Math.max(6, Math.round(n * ez().ev));
// fewer gloom must not mean slower groves or slower levels: each one feeds and teaches a little more to make up for it
const ezGain = () => Math.max(1, 1 / ez().rate);

// ---- room for more powers: one more weapon and one more charm for each of the first two sizes you grow ----
const SLOTS_MAX = 7;
const wSlots = () => Math.min(SLOTS_MAX, WEAPON_SLOTS + (G.scale || 0));
const pSlots = () => Math.min(SLOTS_MAX, PASSIVE_SLOTS + (G.scale || 0));

// ---- the forest fights for you: its size strengthens every weapon, and any grove you stand in strengthens you more ----
const FOREST_POW_PER = 200, FOREST_POW_MAX = 0.3;   // +1% weapon damage for every 200 m² of this round's forest, up to +30%
const HOME_DMG = 0.10, HOME_DMG_MAX = 0.25, HOME_REGEN = 0.5;   // in a grove: +10% damage and +0.5 health a second, times the grove's power
function forestPow() { return 1 + Math.min(FOREST_POW_MAX, (G.m2 || 0) / FOREST_POW_PER * 0.01); }
function homeGround(g) { if (!g || g.wither) return null; const P = stagePow(g); return { dmg: Math.min(HOME_DMG_MAX, HOME_DMG * P), regen: HOME_REGEN * P * (G.land === 'desert' ? 1.25 : 1) }; }   // the desert's oasis bonus counts here too
function updatePace(dt) {
  const p = G.player, S = G.stats;
  G.forestPow = forestPow();
  const hg = G.arena ? null : homeGround(G.pg);
  G.homeDmg = hg ? 1 + hg.dmg : 1; G.homeRegen = hg ? hg.regen : 0;
  if (hg && G.state === 'play' && p.hp > 0 && p.hp < S.maxHp) p.hp = Math.min(S.maxHp, p.hp + hg.regen * (S.healMul || 1) * dt);
  awakenTick(dt);
}

// ---- Awakenings: a third form for a weapon. An evolved weapon that has grown past max can awaken once ----
const AWAKEN = {
  ember: { name: 'Wildfire', col: '#ff8a3c', desc: 'Its hits set the gloom alight for 60% more damage over 3 seconds. Gloom that dies burning bursts into flame.' },
  storm: { name: 'Stormcall', col: '#9fd8ff', desc: 'Every 5th hit calls down lightning that leaps to 3 more gloom.' },
  frost: { name: 'Frostbite', col: '#bfe9ff', desc: 'Its hits chill the gloom, slowing it by 30%. Chilled gloom takes 25% more from it.' },
  echo: { name: 'Moon Echo', col: '#d9c8ff', desc: 'Every 3rd hit strikes again a moment later, just as hard.' },
  bloom: { name: 'Lifebloom', col: '#ff9cc8', desc: 'Its kills feed your groves twice over and mend you a little. +15% damage.' },
  titan: { name: 'Titan', col: '#ffd66b', desc: '+30% damage and half again the knockback. Elites and bosses take 25% more on top.' },
};
const AWAKEN_KEYS = Object.keys(AWAKEN), AWAKEN_OVER = 2;
// which damage sources belong to which weapon (most weapons deal damage under their own name)
const AWK_SRC = { reaper: ['crescent'], bomb: ['seed'], bloom: ['seed', 'patch'], cyclone: ['cyc'], thornlash: ['thornlash', 'tangle'], sporestorm: ['pollen'], bog: ['bog', 'vine'] };
const awkSrcs = (id) => AWK_SRC[id] || [id];
function awakenable(w) { const d = WEAPONS[w.id]; return !w.awk && (d.evolved || !d.evo) && w.lv >= d.max + AWAKEN_OVER; }
function awkSync() { const m = {}; let any = false; for (const w of G.inv.w) if (w.awk) for (const s of awkSrcs(w.id)) { m[s] = w.awk; any = true; } G.awk = any ? m : null; }
function awakenWeapon(id, tr) {
  const w = G.inv.w.find((x) => x.id === id);
  if (!w || !AWAKEN[tr]) return false;
  w.awk = tr; awkSync();
  if (G.run) G.run.awakened = (G.run.awakened || 0) + 1;
  if (!G.testMode) { const p = G.player; G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 150, life: 0.7, max: 0.7, col: AWAKEN[tr].col }); burst(p.x, p.y, 26, AWAKEN[tr].col, 220, 0.9); Snd.play('evolve'); addMsg(`${WEAPONS[id].name} awakens: ${AWAKEN[tr].name}!`, 3.2, true); }
  return true;
}
// cards: each weapon ready to awaken is offered one Awakening, drawn fresh every roll
function awakenCards() {
  const out = [];
  for (const w of G.inv.w) if (awakenable(w)) out.push({ k: 'a', id: w.id, tr: AWAKEN_KEYS[Math.floor(rnd() * AWAKEN_KEYS.length)], wt: 5 });
  return out;
}
// called from dealDamage for a weapon hit: returns the damage to deal, and remembers what follows the hit
function awakenHit(e, dmg, tr) {
  if (tr === 'frost') { if (e.chillT > G.t) dmg *= 1.25; e.chillT = G.t + 2.5; if (!e.boss) { e.slow = Math.max(e.slowT > G.t ? e.slow : 0, 0.3); e.slowT = Math.max(e.slowT || 0, G.t + 2.5); } }
  else if (tr === 'titan') { dmg *= e.elite || e.boss ? 1.625 : 1.3; }
  else if (tr === 'bloom') dmg *= 1.15;
  else if (tr === 'ember') { e.burnD = Math.max(e.burnT > G.t ? e.burnD : 0, dmg * 0.2); e.burnT = G.t + 3.05; if (!(e.burnN > G.t)) e.burnN = G.t + 0.5; }
  else if (tr === 'storm') { const n = G.awkN.storm = (G.awkN.storm || 0) + 1; if (n % 5 === 0 && G.awkQ.length < 40) G.awkQ.push({ k: 'storm', e, x: e.x, y: e.y, dmg: dmg * 0.8, t: G.t + 0.05 }); }
  else if (tr === 'echo') { const n = G.awkN.echo = (G.awkN.echo || 0) + 1; if (n % 3 === 0 && G.awkQ.length < 40) G.awkQ.push({ k: 'echo', e, x: e.x, y: e.y, dmg, t: G.t + 0.3 }); }
  return dmg;
}
function awakenKill(e, tr) {
  if (tr === 'bloom') { const p = G.player; if (p.hp < G.stats.maxHp) p.hp = Math.min(G.stats.maxHp, p.hp + (e.boss ? 12 : e.elite ? 4 : 0.5)); }
}
function awakenDeath(e) {   // from killEnemy: burning gloom bursts
  if (e.burnT > G.t && G.awkQ && G.awkQ.length < 40) G.awkQ.push({ k: 'burst', x: e.x, y: e.y, dmg: e.burnD * 4, r: 62, t: G.t + 0.08 });
}
function awakenTick(dt) {
  if (!G.awkQ) { G.awkQ = []; G.awkN = {}; }
  if (G.state !== 'play') return;
  const src0 = G.src;
  // burning gloom
  if (G.awk) for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i];
    if (e.dead || !(e.burnT > G.t) || e.burnN > G.t) continue;
    e.burnN += 0.5; G.src = 'wildfire'; dealDamage(e, e.burnD * 0.5, 0, 0, 0, true, true);
    if (!e.dead && !G.testMode && inView(e.x, e.y, 20) && G.parts.length < 380) burst(e.x, e.y - e.r * 0.4, 2, '#ff9a4a', 60, 0.4);
  }
  const Q = G.awkQ;
  for (let i = Q.length - 1; i >= 0; i--) {
    const q = Q[i];
    if (q.t > G.t) continue;
    Q.splice(i, 1);
    if (q.k === 'echo') {
      G.src = 'echo';
      if (q.e && !q.e.dead) { dealDamage(q.e, q.dmg, 0, 0, 0, true); fxAdd({ k: 'pop', x: q.e.x, y: q.e.y - q.e.r * 0.3, r: 15, life: 0.24, max: 0.24, col: AWAKEN.echo.col }); }
    } else if (q.k === 'burst') {
      G.src = 'wildfire';
      eachNear(q.x, q.y, q.r, (o) => { dealDamage(o, q.dmg, 0, 0, 0, true, true); if (!o.dead) { o.burnD = Math.max(o.burnT > G.t ? o.burnD : 0, q.dmg * 0.1); o.burnT = G.t + 2; if (!(o.burnN > G.t)) o.burnN = G.t + 0.5; } });
      fxAdd({ k: 'boom', x: q.x, y: q.y, r: q.r, life: 0.42, max: 0.42, col: AWAKEN.ember.col, small: true });
    } else if (q.k === 'storm') {
      G.src = 'stormcall';
      const hit = [];
      let cur = q.e && !q.e.dead ? q.e : null, fx = q.x, fy = q.y - 260;
      if (!cur) eachNear(q.x, q.y, 90, (o) => { if (!cur && !o.dead) cur = o; });
      for (let n = 0; n < 4 && cur; n++) {
        hit.push(cur);
        fxAdd({ k: 'arc', x: fx, y: fy, x2: cur.x, y2: cur.y, life: 0.24, max: 0.24, seed: (cur.id * 7919 + n) | 0 });
        fx = cur.x; fy = cur.y;
        dealDamage(cur, q.dmg * (n ? 0.7 : 1), 0, 0, 0, true);
        let nx = null, bd = 150 * 150;
        eachNear(fx, fy, 150, (o) => { if (o.dead || hit.includes(o)) return; const d = (o.x - fx) ** 2 + (o.y - fy) ** 2; if (d < bd) { bd = d; nx = o; } });
        cur = nx;
      }
      if (hit.length && !G.testMode) Snd.play('zap');
    }
  }
  G.src = src0;
}

// ---- the Moonwell grove: every night sends one totem home, so there is always something to do there ----
const WG_NIGHT_MIN = 60;   // a night counts once it has lasted a minute
function nightTotem() {
  if (!(G.t >= WG_NIGHT_MIN)) return false;
  const s = Save.d.stats; s.wgNights = (s.wgNights || 0) + 1;
  return true;
}
