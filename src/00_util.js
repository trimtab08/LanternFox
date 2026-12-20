'use strict';
// ---------- math + rng ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
let _seed = (Date.now() ^ 0x9e3779b9) >>> 0;
function rnd() {
  _seed = (_seed + 0x6D2B79F5) >>> 0;
  let t = _seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function setSeed(s) { _seed = s >>> 0; }
function mkRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rr = (a, b) => a + (b - a) * rnd();
const ri = (a, b) => Math.floor(a + (b - a + 1) * rnd());
const pick = (a) => a[Math.floor(rnd() * a.length)];
function wpick(entries) {
  let tot = 0;
  for (const e of entries) tot += e[1];
  let u = rnd() * tot;
  for (const e of entries) { u -= e[1]; if (u <= 0) return e[0]; }
  return entries[entries.length - 1][0];
}
function hash2(x, y, s) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 1, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function fmtTime(s) {
  s = Math.max(0, Math.floor(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function fmtNum(n) {
  n = Math.floor(n);
  if (n >= 100000) return Math.round(n / 1000) + 'k';
  if (n >= 10000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}
// swap-remove; safe when iterating an array backwards
function removeAt(arr, i) {
  const last = arr.pop();
  if (i < arr.length) arr[i] = last;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- save ----------
// v2: the Sanctuary starts small with Heartseeds, so everyone begins fresh
const SAVE_KEY = 'lanternfox.save.v2';
function defaultSave() {
  return {
    v: 1, petals: 0, totalPetals: 0,
    up: {}, chars: ['kit'], sel: 'kit',
    stats: {
      kills: 0, runs: 0, bestTime: 0, bestLevel: 0, chests: 0, evolutions: 0, wins: 0,
      winChars: {}, hollowKills: 0, motherKills: 0, bestCombo: 0, bestKillsRun: 0, bought: 0, blooms: 0, bestBloom: 0, perfects: 0,
      trees: 0, saved: 0, rescued: 0, stags: 0, bestStage: 0, groves: 0, bestLv: 0, elves: 0, cards: 0,
    },
    guide: { g: {}, w: {} },
    tips: {},
    loopMode: 'bloom',
    land: 'desert', lands: [], landWins: {},
    quests: {},
    set: { sfx: true, music: true, shake: true, nums: 1 },
    gloom: 0, gloomMax: 0, seenTut: false, evo: {},
  };
}
function mergeSave(def, o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return def;
  for (const k in def) {
    if (!(k in o)) continue;
    const dv = def[k], ov = o[k];
    if (dv && typeof dv === 'object' && !Array.isArray(dv)) def[k] = mergeSave(dv, ov);
    else if (Array.isArray(dv)) { if (Array.isArray(ov)) def[k] = ov.filter((x) => typeof x === 'string'); }
    else if (typeof ov === typeof dv && (typeof ov !== 'number' || Number.isFinite(ov))) def[k] = ov;
  }
  for (const k in o) if (!(k in def)) {
    const ov = o[k];
    if (typeof ov === 'number' && !Number.isFinite(ov)) continue;
    def[k] = ov;
  }
  return def;
}
const Save = {
  d: defaultSave(),
  ok: true,
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) { const old = JSON.parse(raw); this.d = mergeSave(defaultSave(), old); if (!old.famV) { this.d.chars = ['kit']; this.d.sel = 'kit'; } }
      this.d.famV = 1;
      if (raw && !JSON.parse(raw).wgV) {   // Dec 2026: the Moonwell grove. Den upgrades and moonpetals start over, keepsakes are retired
        const d = this.d, s = d.sanct; d.up = {}; d.petals = 0; d.sp = 0;
        let all = 0; for (const k of Object.keys(d.landM2 || {})) all += d.landM2[k] || 0; d.stats.forestAll = Math.max(d.stats.forestAll || 0, Math.round(all));
        if (s) { s.groves = (s.groves || []).filter((o) => !o.pk); s.seeds = []; const stay = [], wait = (s.arrivals || []).slice(); for (const r of s.residents || []) { if (r.fr || r.sp === 'stag') stay.push(r); else wait.push(r.sp); } s.residents = stay; s.arrivals = wait.slice(0, 120); s.areas = s.areas || {}; if (!s.areas.well) s.areas.well = 1; }
      }
      this.d.wgV = 1;   // Dec 2026: every critter but Kit is found again as a familiar
      // Dec 14, 2026: the tutorial. Ben asked for his save to be wiped so he can start over with Kyu. A save from before
      // the tutorial is set aside under lanternfox.save.before-tutorial (nothing is thrown away) and a new game begins;
      // sound and display settings are kept. Tests switch this off with window.__LF_NOTUT.
      if (raw && !JSON.parse(raw).tutV && !(typeof window !== 'undefined' && window.__LF_NOTUT)) {
        try { localStorage.setItem(SAVE_KEY.replace(/\.v\d+$/, '') + '.before-tutorial', raw); } catch (e2) { /* no room for the copy: the reset still goes ahead, as asked */ }
        const keep = this.d.set; this.d = defaultSave(); if (keep) this.d.set = Object.assign(this.d.set || {}, keep, { tutOff: false }); this.d.famV = 1; this.d.wgV = 1; this.fresh = true;
      }
      this.d.tutV = 1;
    } catch (e) { this.ok = false; this.d = defaultSave(); }
    if (!this.d.chars.includes('kit')) this.d.chars.unshift('kit');
    if (!this.d.chars.includes(this.d.sel)) this.d.sel = 'kit';
    this.d.gloom = clamp(Math.floor(this.d.gloom) || 0, 0, this.d.gloomMax || 0);
  },
  write() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.d)); } catch (e) { this.ok = false; }
  },
  reset() {
    const set = this.d.set;
    this.d = defaultSave();
    this.d.set = set;
    this.write();
  },
};
