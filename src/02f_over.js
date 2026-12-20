// ---- Overgrowth: maxed powers keep growing ----
// A weapon or charm at max level can still be upgraded. Its level simply goes on past max (Bolt lv 5 → 6 is Overgrowth 1),
// and each Overgrowth level compounds, so your powers can keep pace with a gloom that grows ×2.2 tougher at every size.
const OVER_STEP = [1, 2, 3, 5];                       // Overgrowth levels per card, by rarity (Common / Rare / Epic / Legendary)
const OVER_DMG = 1.08, OVER_CD = 0.98, OVER_CD_MIN = 0.5, OVER_SIZE = 0.03, OVER_SIZE_MAX = 1.4, OVER_N_EVERY = 5, OVER_MAX_EVERY = 6;
const OVER_DMG_KEYS = ['dmg', 'boom', 'burst'], OVER_CD_KEYS = ['cd', 'tick', 'fire'], OVER_SIZE_KEYS = ['rad', 'range', 'w', 'len', 'r', 'size'];
function overStats(s, k) {
  const dm = Math.pow(OVER_DMG, k), cm = Math.max(OVER_CD_MIN, Math.pow(OVER_CD, k)), sm = Math.min(OVER_SIZE_MAX, 1 + OVER_SIZE * k);
  for (const f of OVER_DMG_KEYS) if (typeof s[f] === 'number') s[f] *= dm;
  for (const f of OVER_CD_KEYS) if (typeof s[f] === 'number' && s[f] > 0) s[f] *= cm;
  for (const f of OVER_SIZE_KEYS) if (typeof s[f] === 'number') s[f] *= sm;
  if (typeof s.n === 'number') s.n += Math.floor(k / OVER_N_EVERY);
  if (typeof s.max === 'number') s.max += Math.floor(k / OVER_MAX_EVERY);
  return s;
}
// every weapon's stats read Overgrowth from its level, so nothing else in the game needs to know about it
for (const id of Object.keys(WEAPONS)) {
  const d = WEAPONS[id], st0 = d.st;
  d.st = (lv) => { const s = st0(Math.min(lv, d.max)); return lv > d.max ? overStats(s, lv - d.max) : s; };
}
const overOf = (it, d) => Math.max(0, (it ? it.lv : 0) - d.max);
// what one more Overgrowth level adds to a weapon (for its card)
function overWeaponText(id, k1) {
  const s = WEAPONS[id].st(WEAPONS[id].max), bits = [`+${Math.round((OVER_DMG - 1) * 100)}% damage`];
  if (OVER_CD_KEYS.some((f) => typeof s[f] === 'number' && s[f] > 0)) bits.push(`-${Math.round((1 - OVER_CD) * 100)}% cooldown`);
  if (OVER_SIZE_KEYS.some((f) => typeof s[f] === 'number') && OVER_SIZE * (k1 - 1) < OVER_SIZE_MAX - 1) bits.push('+3% size');
  return bits.join(', ') + ' each' + (typeof s.n === 'number' ? ` · +1 more every ${OVER_N_EVERY}` : typeof s.max === 'number' ? ` · +1 more every ${OVER_MAX_EVERY}` : '');
}
// charms: each has its own small Overgrowth gain, mostly multiplying so it never runs away (area and health are capped)
const opw = Math.pow;
const OVER_P = {
  fang: ['+4% damage', (s, k) => { s.might *= opw(1.04, k); }],
  kindling: ['-2% cooldown', (s, k) => { s.cdMul *= opw(0.98, k); }],
  wide: ['+3% area', (s, k) => { s.overArea *= opw(1.03, k); }],
  moon: ['+4% duration', (s, k) => { s.dur *= opw(1.04, k); }],
  paws: ['+2% move speed, +3% projectile speed', (s, k) => { s.speed += Math.min(0.2, 0.02 * k); s.projSpd *= Math.min(1.6, opw(1.03, k)); }],
  fur: ['+4% max health, +1 armor every 2 levels', (s, k) => { s.overHp *= opw(1.04, k); s.armor += Math.floor(k / 2); }],
  clover: ['+3% luck', (s, k) => { s.luck += 0.03 * k; }],
  magnet: ['+10% pickup range', (s, k) => { s.magnet += Math.min(1, 0.1 * k); }],
  jar: ['+4% experience', (s, k) => { s.growth *= opw(1.04, k); }],
  twin: ['+4% damage', (s, k) => { s.might *= opw(1.04, k); }],
  wick: ['+5% light trail', (s, k) => { s.trail += Math.min(0.6, 0.05 * k); }],
  bright: ['blooms recharge 3% faster and hit elites and bosses 10% harder', (s, k) => { s.chargeT *= Math.max(0.5, opw(0.97, k)); s.bloomBig += 0.1 * k; }],
  sprout: ['groves grow 6% faster and fight 5% harder', (s, k) => { s.grow *= opw(1.06, k); s.grovePow *= opw(1.05, k); }],
  warden: ['+4% damage, and hounds take 20% more', (s, k) => { s.might *= opw(1.04, k); s.warden += 0.33 * k; }],
  thornb: ['+12% thorn damage, +1 armor every 2 levels', (s, k) => { s.thorns *= opw(1.12, k); s.armor += Math.floor(k / 2); }],
  honey: ['+0.2 health per second, +5% healing', (s, k) => { s.regen += 0.2 * k; s.healMul += 0.05 * k; }],
  pollensac: ['+3% area and duration', (s, k) => { s.overArea *= opw(1.03, k); s.dur *= opw(1.03, k); }],
  lens: ['+1.5% critical chance, critical hits +8% damage', (s, k) => { s.critAdd += Math.min(0.3, 0.015 * k); s.critMul += 0.08 * k; }],
  elfsong: ['elves deal 10% more damage', (s, k) => { s.elfDmg += 0.1 * k; }],
  hide: ['+4% damage, +1 armor every 3 levels', (s, k) => { s.might *= opw(1.04, k); s.armor += Math.floor(k / 3); }],
  boots: ['+2% move speed, +3% duration', (s, k) => { s.speed += Math.min(0.2, 0.02 * k); s.dur *= opw(1.03, k); }],
  feather: ['+1.5% critical chance, -2% cooldown', (s, k) => { s.critAdd += Math.min(0.3, 0.015 * k); s.cdMul *= opw(0.98, k); }],
  sap: ['+4% max health, +0.15 health per second', (s, k) => { s.overHp *= opw(1.04, k); s.regen += 0.15 * k; }],
  glowmoss: ['groves grow 5% faster and fight 3% harder', (s, k) => { s.grow *= opw(1.05, k); s.grovePow *= opw(1.03, k); }],
  luckyacorn: ['+6% moonpetals, +2% luck', (s, k) => { s.greed += 0.06 * k; s.luck += 0.02 * k; }],
};
const OVER_P_DEFAULT = ['+4% damage', (s, k) => { s.might *= opw(1.04, k); }];
const overP = (id) => OVER_P[id] || OVER_P_DEFAULT;
