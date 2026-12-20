// ---------- game data ----------
const STEP = 1 / 60;
const WEAPON_SLOTS = 5, PASSIVE_SLOTS = 5;
const ENEMY_CAP = 320, GEM_CAP = 260;
const WEAPON_POWER = 0.9, SPAWN_MUL = 1.15;

const L = (lv, arr) => arr[Math.min(lv, arr.length) - 1];
const WEAPONS = {
  bolt: {
    name: 'Ember Bolt', pair: 'kindling', evo: 'phoenix', max: 5,
    desc: ['Fires embers at the nearest gloomlings.', '+1 ember', '+50% damage', '-20% cooldown', '+1 ember, pierces one more foe'],
    st: (lv) => ({ cd: L(lv, [0.9, 0.9, 0.9, 0.72, 0.72]), dmg: L(lv, [14, 14, 21, 21, 21]), n: L(lv, [1, 2, 2, 2, 3]), pierce: lv >= 5 ? 1 : 0, spd: 340 }),
  },
  phoenix: {
    name: 'Phoenix Volley', evolved: true, from: 'bolt', max: 1,
    desc: ['Blazing birds pierce everything and burst into flame.'],
    st: () => ({ cd: 0.68, dmg: 30, n: 3, pierce: 999, spd: 380, boom: 36 }),
  },
  orbit: {
    name: 'Firefly Ring', pair: 'moon', evo: 'galaxy', max: 5,
    desc: ['Fireflies circle you and scorch what they touch.', '+1 firefly', '+45% damage, wider ring', '+1 firefly', '+1 firefly, glows for longer'],
    st: (lv) => ({ n: L(lv, [3, 4, 4, 5, 6]), dmg: L(lv, [12, 12, 17, 17, 17]), rad: L(lv, [60, 60, 72, 72, 72]), dur: L(lv, [3.5, 3.5, 3.5, 3.5, 4.6]), cd: 2.1, spin: 3.4 }),
  },
  galaxy: {
    name: 'Firefly Galaxy', evolved: true, from: 'orbit', max: 1,
    desc: ['A never-ending double ring of blazing fireflies.'],
    st: () => ({ n: 10, dmg: 36, rad: 90, dur: Infinity, cd: 0, spin: 3.8 }),
  },
  aura: {
    name: 'Lantern Glow', pair: 'fur', evo: 'sunflare', max: 5,
    desc: ['A warm glow burns gloomlings that get close.', '+17% radius', '+50% damage', 'Burns more often', '+15% radius, +33% damage'],
    st: (lv) => ({ rad: L(lv, [58, 68, 68, 68, 78]), dmg: L(lv, [9, 9, 13, 13, 17]), tick: L(lv, [0.48, 0.48, 0.48, 0.36, 0.36]), kb: 30 }),
  },
  sunflare: {
    name: 'Sunflare', evolved: true, from: 'aura', max: 1,
    desc: ['A blazing halo that slows gloomlings and mends you as they fall.'],
    st: () => ({ rad: 118, dmg: 26, tick: 0.3, kb: 44, slow: 0.45, heal: true }),
  },
  claw: {
    name: 'Moon Claw', pair: 'fang', evo: 'reaper', max: 5,
    desc: ['Swipes at the closest gloomling in reach.', 'Also swipes behind you', '+40% damage', '+25% reach', 'Swipes faster, +25% damage'],
    st: (lv) => ({ cd: L(lv, [1.1, 1.1, 1.1, 1.1, 0.85]), dmg: L(lv, [25, 25, 35, 35, 44]), range: L(lv, [92, 92, 92, 115, 115]), arc: 2.2, both: lv >= 2 }),
  },
  reaper: {
    name: 'Crescent Reaper', evolved: true, from: 'claw', max: 1,
    desc: ['Hurls piercing crescent waves in every direction.'],
    st: () => ({ cd: 0.95, dmg: 44, n: 6, spd: 320, pierce: 999, life: 0.9 }),
  },
  bomb: {
    name: 'Seed Bomb', pair: 'wide', evo: 'bloom', max: 5,
    desc: ['Lobs a seed that bursts where it lands.', '+1 seed', '+20% blast, +40% damage', '+1 seed', 'Faster throws, +30% damage'],
    st: (lv) => ({ cd: L(lv, [2.2, 2.2, 2.2, 2.2, 1.65]), dmg: L(lv, [28, 28, 40, 40, 52]), n: L(lv, [1, 2, 2, 3, 3]), rad: L(lv, [50, 50, 60, 60, 60]) }),
  },
  bloom: {
    name: 'Bloom Barrage', evolved: true, from: 'bomb', max: 1,
    desc: ['A storm of seeds that leave burning flower patches.'],
    st: () => ({ cd: 1.5, dmg: 44, n: 6, rad: 66, patch: 2 }),
  },
  zap: {
    name: 'Storm Bell', pair: 'clover', evo: 'choir', max: 5,
    desc: ['Lightning strikes a gloomling and jumps to its neighbours.', '+1 strike', '+2 jumps', '+50% damage', '+1 strike, rings faster'],
    st: (lv) => ({ cd: L(lv, [1.8, 1.8, 1.8, 1.8, 1.5]), dmg: L(lv, [22, 22, 22, 33, 33]), n: L(lv, [1, 2, 2, 2, 3]), chain: L(lv, [2, 2, 4, 4, 4]), range: 110 }),
  },
  choir: {
    name: 'Storm Choir', evolved: true, from: 'zap', max: 1,
    desc: ['A thundering chorus of strikes with long chains.'],
    st: () => ({ cd: 1.05, dmg: 42, n: 5, chain: 6, range: 140 }),
  },
  leaf: {
    name: 'Gale Leaf', pair: 'paws', evo: 'cyclone', max: 5,
    desc: ['Throws a leaf that whirls out and back through foes.', '+1 leaf', '+50% damage', '+25% size and reach', '+1 leaf'],
    st: (lv) => ({ cd: 1.6, dmg: L(lv, [14, 14, 21, 21, 21]), n: L(lv, [1, 2, 2, 2, 3]), range: L(lv, [200, 200, 200, 250, 250]), size: L(lv, [1, 1, 1, 1.3, 1.3]) }),
  },
  cyclone: {
    name: 'Cyclone', evolved: true, from: 'leaf', max: 1,
    desc: ['Wandering whirlwinds that pull in and shred gloomlings.'],
    st: () => ({ cd: 1.9, dmg: 20, n: 3, dur: 3.2, rad: 44, spd: 80 }),
  },
};
const BASE_WEAPONS = ['bolt', 'orbit', 'aura', 'claw', 'bomb', 'zap', 'leaf'];

const PASSIVES = {
  fang: { name: 'Sharp Fang', desc: '+10% damage', max: 5, ap: (s, l) => { s.might += 0.1 * l; } },
  kindling: { name: 'Kindling', desc: '-7% cooldown', max: 5, ap: (s, l) => { s.cdMul *= 1 - 0.07 * l; } },
  wide: { name: 'Wide Leaf', desc: '+10% area', max: 5, ap: (s, l) => { s.area += 0.1 * l; } },
  moon: { name: 'Moon Charm', desc: '+12% duration', max: 5, ap: (s, l) => { s.dur += 0.12 * l; } },
  paws: { name: 'Swift Paws', desc: '+8% move speed, +10% projectile speed', max: 5, ap: (s, l) => { s.speed += 0.08 * l; s.projSpd += 0.1 * l; } },
  fur: { name: 'Thick Fur', desc: '+20 max health, +1 armor', max: 5, ap: (s, l) => { s.maxHp += 20 * l; s.armor += l; } },
  clover: { name: 'Four-leaf Clover', desc: '+10% luck: crits, chests, extra choices', max: 5, ap: (s, l) => { s.luck += 0.1 * l; } },
  magnet: { name: 'Magnet Tail', desc: '+30% pickup range', max: 5, ap: (s, l) => { s.magnet += 0.3 * l; } },
  jar: { name: 'Firefly Jar', desc: '+8% experience', max: 5, ap: (s, l) => { s.growth += 0.08 * l; } },
  twin: { name: 'Twin Tails', desc: '+1 projectile for every weapon', max: 2, ap: (s, l) => { s.amount += l; } },
  wick: { name: 'Long Wick', desc: '+20% light trail length, so you can loop bigger', max: 5, loop: true, ap: (s, l) => { s.trail += 0.2 * l; } },
  bright: { name: 'Bright Bloom', desc: 'Blooms recharge 12% faster and hit elites and bosses 30% harder', max: 5, loop: true, ap: (s, l) => { s.chargeT *= 1 - 0.12 * l; s.bloomBig += 0.3 * l; } },
  sprout: { name: 'Wild Heart', desc: 'Groves grow 20% faster and their powers are 12% stronger', max: 5, wild: true, ap: (s, l) => { s.grow += 0.2 * l; s.grovePow += 0.12 * l; } },
  warden: { name: 'Warden Call', desc: 'Wildlife runs to you, and you hit Gloomhounds 60% harder', max: 3, wild: true, ap: (s, l) => { s.warden += l; } },
};

// r = radius in world units. eyes: [x, y, size] in units of r
const ENEMIES = {
  blob: { name: 'Gloomling', hp: 10, spd: 46, dmg: 7, r: 11, xp: 1, mass: 1, eye: '#ff6fb0', eyes: [[-0.33, -0.1, 0.2], [0.33, -0.1, 0.2]] },
  moth: { name: 'Duskmoth', hp: 6, spd: 80, dmg: 5, r: 9, xp: 1, mass: 0.6, eye: '#6ff0ff', eyes: [[-0.25, -0.15, 0.2], [0.25, -0.15, 0.2]], wobble: true, frames: 2 },
  bramble: { name: 'Bramblet', hp: 4, spd: 94, dmg: 4, r: 7, xp: 1, mass: 0.5, eye: '#ff5a4a', eyes: [[-0.3, -0.05, 0.24], [0.3, -0.05, 0.24]] },
  shroom: { name: 'Toadstool', hp: 42, spd: 33, dmg: 13, r: 16, xp: 3, mass: 2.6, heavy: true, eye: '#ffd84a', eyes: [[-0.27, 0.28, 0.15], [0.27, 0.28, 0.15]] },
  wisp: { name: 'Hollow Wisp', hp: 16, spd: 44, dmg: 6, r: 11, xp: 2, mass: 0.8, eye: '#d8f6ff', eyes: [[-0.3, -0.2, 0.2], [0.3, -0.2, 0.2]], ranged: true },
  snip: { name: 'Snipper', hp: 6, spd: 82, dmg: 4, r: 8, xp: 1, mass: 0.5, eye: '#ff3b5c', eyes: [[0.36, -0.12, 0.16], [0.6, -0.12, 0.16]], snip: true },
  hound: { name: 'Gloomhound', hp: 30, spd: 104, dmg: 8, r: 11, xp: 2, mass: 1.2, eye: '#ff3355', eyes: [[0.42, -0.28, 0.17], [0.7, -0.26, 0.15]], hunter: true },
  stump: { name: 'Old Stump', hp: 120, spd: 30, dmg: 15, r: 21, xp: 6, mass: 5, heavy: true, eye: '#ffa040', eyes: [[-0.27, -0.05, 0.15], [0.27, -0.05, 0.15]] },
  hollow: { name: 'The Old Hollow', hp: 4200, spd: 34, dmg: 22, r: 46, xp: 0, mass: 99, eye: '#ffa040', eyes: [[-0.28, -0.1, 0.13], [0.28, -0.1, 0.13]], boss: true },
  mother: { name: 'The Gloom Mother', hp: 23000, spd: 40, dmg: 34, r: 56, xp: 0, mass: 99, eye: '#ff4fa0', eyes: [[-0.32, -0.08, 0.12], [0.32, -0.08, 0.12], [0, -0.34, 0.15]], boss: true },
};

// spawn rate (per second) at the start of each minute; weights by type
const WAVES = [
  { rate: 1.5, w: { blob: 1 } },
  { rate: 2.3, w: { blob: 0.7, moth: 0.3 } },
  { rate: 3.0, w: { blob: 0.5, moth: 0.3, bramble: 0.2, snip: 0.025 } },
  { rate: 3.6, w: { blob: 0.4, moth: 0.25, bramble: 0.23, wisp: 0.12, snip: 0.035 } },
  { rate: 4.2, w: { blob: 0.32, moth: 0.2, shroom: 0.2, wisp: 0.12, bramble: 0.16, snip: 0.04 } },
  { rate: 4.6, w: { blob: 0.3, shroom: 0.25, wisp: 0.12, moth: 0.17, bramble: 0.16, snip: 0.04 } },
  { rate: 5.4, w: { shroom: 0.3, moth: 0.22, wisp: 0.13, bramble: 0.25, stump: 0.1, snip: 0.045 } },
  { rate: 6.2, w: { blob: 0.28, shroom: 0.25, wisp: 0.13, moth: 0.19, stump: 0.15, snip: 0.05 } },
  { rate: 7.0, w: { blob: 0.26, shroom: 0.2, wisp: 0.14, bramble: 0.26, stump: 0.14, snip: 0.05 } },
  { rate: 7.8, w: { blob: 0.12, shroom: 0.26, wisp: 0.15, moth: 0.3, stump: 0.18, snip: 0.055 } },
  { rate: 6.0, w: { blob: 0.32, moth: 0.33, wisp: 0.13, stump: 0.22, snip: 0.05 } },
];
// a round is 6 minutes: the whole night (waves, events, bosses) runs on a clock scaled from the old 10-minute night
const NIGHT_K = 0.6, DAWN = 600 * NIGHT_K; // seconds until the dawn boss arrives (a 6-minute round)
const NT = (t) => Math.round(t * NIGHT_K); // a moment of the old 10-minute night, on the new clock
const nightMin = (t) => t / (60 * NIGHT_K); // 'night minutes': 0 at dusk, 10 at dawn

const CHARS = [
  { id: 'kit', name: 'Kit', species: 'Lantern Fox', weapon: 'bolt', bonus: '+10% damage', mods: { might: 0.1 }, req: null },
  { id: 'bramble', name: 'Bramble', species: 'Hedgehog', weapon: 'claw', bonus: '+30 health, +1 armor', mods: { hp: 30, armor: 1 }, req: 'survive5' },
  { id: 'pip', name: 'Pip', species: 'Owl', weapon: 'zap', bonus: '-8% cooldown', mods: { cd: 0.08 }, req: 'level20' },
  { id: 'moss', name: 'Moss', species: 'Frog', weapon: 'bomb', bonus: '+15% area', mods: { area: 0.15 }, req: 'kills3k' },
  { id: 'luna', name: 'Luna', species: 'Moth', weapon: 'orbit', bonus: '+12% speed, +35% light trail, +25% duration', mods: { speed: 0.12, trail: 0.35, dur: 0.25 }, req: 'evolve1' },
  { id: 'ash', name: 'Ash', species: 'Squirrel', weapon: 'leaf', bonus: '+20% luck', mods: { luck: 0.2 }, req: 'hollow' },
  { id: 'sol', name: 'Sol', species: 'Badger', weapon: 'aura', bonus: '+40 health, +1.5 health/sec, +10% area', mods: { hp: 40, regen: 1.5, area: 0.1 }, req: 'dawn' },
];

const STAT_K = 2;
const SHOP = [
  { id: 'might', name: 'Might', desc: '+12% damage', max: 5, base: 100 },
  { id: 'hp', name: 'Max Health', desc: '+24% max health', max: 3, base: 110 },
  { id: 'armor', name: 'Armor', desc: '+2 armor', max: 3, base: 150 },
  { id: 'regen', name: 'Recovery', desc: '+0.5 health per second', max: 5, base: 110 },
  { id: 'cd', name: 'Cooldown', desc: '-6% weapon cooldown', max: 4, base: 240 },
  { id: 'area', name: 'Area', desc: '+10% area', max: 3, base: 180 },
  { id: 'speed', name: 'Speed', desc: '+10% move speed', max: 3, base: 140 },
  { id: 'dur', name: 'Duration', desc: '+20% duration', max: 2, base: 150 },
  { id: 'thumb', name: 'Green Thumb', desc: '+20% grove growth', max: 3, base: 150 },
  { id: 'wick', name: 'Wick', desc: '+20% light trail length', max: 3, base: 160 },
  { id: 'magnet', name: 'Magnet', desc: '+40% pickup range', max: 3, base: 90 },
  { id: 'luck', name: 'Luck', desc: '+20% luck', max: 3, base: 200 },
  { id: 'growth', name: 'Growth', desc: '+8% experience', max: 5, base: 170 },
  { id: 'greed', name: 'Greed', desc: '+20% moonpetals', max: 5, base: 90 },
  { id: 'reroll', name: 'Reroll', desc: '+1 reroll each run', max: 5, base: 140 },
  { id: 'banish', name: 'Banish', desc: '+1 banish each run', max: 3, base: 240 },
  { id: 'revive', name: 'Second Wind', desc: 'Revive once each run at half health', max: 1, base: 1400 },
  { id: 'choice', name: 'Wider Path', desc: 'See 4 choices on every level up', max: 1, base: 1500 },
];
const shopCost = (it, rank) => Math.round((it.base * Math.pow(rank + 1, 1.6)) / 5) * 5;

// c = progress context built by questCtx()
const QUESTS = [
  { id: 'survive2', name: 'First night', desc: 'Survive 2:00 in one run', goal: 120, val: (c) => c.bestTime, fmt: fmtTime, reward: 40 },
  { id: 'bloom1', name: 'Light the night', desc: 'Close a loop of light around a gloomling', goal: 1, val: (c) => c.blooms, reward: 30 },
  { id: 'thicket1', name: 'Green shoots', desc: 'Grow a meadow into a Thicket', goal: 1, val: (c) => c.bestStage, reward: 40 },
  { id: 'level10', name: 'Growing light', desc: 'Reach level 10', goal: 10, val: (c) => c.bestLevel, reward: 40 },
  { id: 'kills1k', name: 'Gloom sweeper', desc: 'Defeat 1,000 gloomlings in total', goal: 1000, val: (c) => c.kills, reward: 80 },
  { id: 'survive5', name: 'Halfway to dawn', desc: 'Survive 3:00 in one run', goal: 180, val: (c) => c.bestTime, fmt: fmtTime, reward: 80, unlock: 'bramble' },
  { id: 'chest3', name: 'Treasure nose', desc: 'Open 3 chests', goal: 3, val: (c) => c.chests, reward: 60 },
  { id: 'level20', name: 'Bright as a bonfire', desc: 'Reach level 20', goal: 20, val: (c) => c.bestLevel, reward: 100, unlock: 'pip' },
  { id: 'combo150', name: 'Frenzy', desc: 'Reach a 150 kill combo', goal: 150, val: (c) => c.bestCombo, reward: 100 },
  { id: 'evolve1', name: 'Metamorphosis', desc: 'Evolve a weapon (max level + its paired charm, then open a chest)', goal: 1, val: (c) => c.evolutions, reward: 150, unlock: 'luna' },
  { id: 'kills3k', name: 'Thinning the dark', desc: 'Defeat 3,000 gloomlings in total', goal: 3000, val: (c) => c.kills, reward: 120, unlock: 'moss' },
  { id: 'hollow', name: 'Root and branch', desc: 'Defeat the Old Hollow', goal: 1, val: (c) => c.hollowKills, reward: 200, unlock: 'ash' },
  { id: 'wild1', name: 'Into the wildwood', desc: 'Grow a grove all the way into a Wildwood', goal: 3, val: (c) => c.bestStage, reward: 150, fmt: (v) => ['Meadow', 'Thicket', 'Grove', 'Wildwood'][Math.round(v)] || String(v) },
  { id: 'rescue3', name: 'Good shepherd', desc: 'Rescue 3 animals from Gloomhounds', goal: 3, val: (c) => c.rescued, reward: 150 },
  { id: 'guide5', name: 'Naturalist', desc: 'Discover 5 kinds of grove in the Field Guide', goal: 5, val: (c) => c.groveKinds, reward: 200 },
  { id: 'bloom25', name: 'Big catch', desc: 'Catch 25 gloomlings in one bloom', goal: 25, val: (c) => c.bestBloom, reward: 120 },
  { id: 'perfect10', name: 'Perfect circles', desc: 'Make 10 Perfect Blooms (nice round loops)', goal: 10, val: (c) => c.perfects, reward: 200 },
  { id: 'run1k', name: 'One-fox army', desc: 'Defeat 1,000 gloomlings in one run', goal: 1000, val: (c) => c.bestKillsRun, reward: 120 },
  { id: 'buy10', name: 'Homebody', desc: 'Carve boons into 10 totems in the Moonwell grove', goal: 10, val: (c) => c.bought, reward: 150 },
  { id: 'dawn', name: 'Dawn breaks', desc: 'Defeat a dawn boss', goal: 1, val: (c) => c.motherKills, reward: 500, unlock: 'sol' },
  { id: 'saved20', name: 'Sanctuary', desc: 'End runs with 20 animals safe in your groves (in total)', goal: 20, val: (c) => c.saved, reward: 300 },
  { id: 'trees1k', name: 'Planting season', desc: 'Grow 1,000 trees and bushes', goal: 1000, val: (c) => c.trees, reward: 300 },
  { id: 'stag', name: 'The White Stag', desc: 'Grow an Ancient Wildwood where a White Stag will live', goal: 1, val: (c) => c.stags, reward: 400 },
  { id: 'chest25', name: 'Hoarder', desc: 'Open 25 chests', goal: 25, val: (c) => c.chests, reward: 250 },
  { id: 'kills25k', name: 'Lantern legend', desc: 'Defeat 25,000 gloomlings in total', goal: 25000, val: (c) => c.kills, reward: 600 },
  { id: 'combo500', name: 'Unstoppable', desc: 'Reach a 500 kill combo', goal: 500, val: (c) => c.bestCombo, reward: 300 },
  { id: 'bloom60', name: 'Grand bloom', desc: 'Catch 60 gloomlings in one bloom', goal: 60, val: (c) => c.bestBloom, reward: 500 },
  { id: 'evolve10', name: 'Alchemist', desc: 'Evolve 10 weapons', goal: 10, val: (c) => c.evolutions, reward: 400 },
  { id: 'wins3', name: 'Friends of the grove', desc: 'Bring the dawn with 3 different critters', goal: 3, val: (c) => c.winChars, reward: 800 },
  { id: 'grow2', name: 'Bigger and bigger', desc: 'Grow bigger at dawn: reach Valley size', goal: 1, val: (c) => c.bestScale || 0, reward: 400, fmt: (v) => v ? 'Valley' : 'Glade' },
  { id: 'grow4', name: 'A kingdom of green', desc: 'Reach Kingdom size in one run', goal: 3, val: (c) => c.bestScale || 0, reward: 2500, fmt: (v) => ['Glade', 'Valley', 'Province', 'Kingdom'][Math.min(v, 3)] },
  { id: 'minis4', name: 'Big game', desc: 'Defeat all 4 mini bosses', goal: 4, val: (c) => c.miniKinds || 0, reward: 600 },
  { id: 'dawns4', name: 'Every dawn', desc: 'Defeat all 4 dawn bosses', goal: 4, val: (c) => c.dawnKinds || 0, reward: 1500 },
  { id: 'survive15', name: 'Night owl', desc: 'Survive 10:00 in one run (grow bigger at dawn)', goal: 600, val: (c) => c.bestTime, fmt: fmtTime, reward: 600 },
  { id: 'gloom5', name: 'Into the deep gloom', desc: 'Win on Gloom 5', goal: 5, val: (c) => c.gloomMax - 1, reward: 1000 },
  { id: 'guide15', name: 'Keeper of the wildwood', desc: 'Discover all 15 kinds of grove', goal: 15, val: (c) => c.groveKinds, reward: 1000 },
  { id: 'hamlet', name: 'Elves move in', desc: 'Grow a forest into an Elf Hamlet', goal: 5, val: (c) => c.bestStage, reward: 250, fmt: (v) => STAGES[Math.round(v)] || String(v) },
  { id: 'world', name: 'The World Tree', desc: 'Grow a forest all the way to a World Tree', goal: 8, val: (c) => c.bestStage, reward: 800, fmt: (v) => STAGES[Math.round(v)] || String(v) },
  { id: 'lv50', name: 'Evergrowing', desc: 'Raise one forest to Forest Lv 50', goal: 50, val: (c) => c.bestLv, reward: 1200 },
  { id: 'elves6', name: 'Elf warband', desc: 'Have 6 elves fighting with you in one night', goal: 6, val: (c) => c.elves, reward: 400 },
  { id: 'cards5', name: 'Wild at heart', desc: 'Win 5 Wild Card challenges', goal: 5, val: (c) => c.cardsWon, reward: 300 },
  { id: 'unique1', name: 'One of a kind', desc: 'Take a Unique ability', goal: 1, val: (c) => c.uniques, reward: 150 },
  { id: 'ash', name: 'Ember and ash', desc: 'Bring the dawn in the Ashen Barrens', goal: 1, val: (c) => c.landWins.ash || 0, reward: 400 },
  { id: 'frost', name: 'Thaw', desc: 'Bring the dawn in Frostfell', goal: 1, val: (c) => c.landWins.frost || 0, reward: 600 },
  { id: 'salt', name: 'Fresh springs', desc: 'Bring the dawn on the Saltglass Flats', goal: 1, val: (c) => c.landWins.salt || 0, reward: 1000 },
  { id: 'green25', name: 'Green again', desc: 'Grow 2,500 m² of forest in one night', goal: 2500, val: (c) => c.bestM2 || 0, reward: 200, fmt: (v) => fmtNum(Math.floor(v)) + ' m²' },
  { id: 'green50', name: 'The land remembers', desc: 'Grow 6,000 m² of forest in one night', goal: 6000, val: (c) => c.bestM2 || 0, reward: 700, fmt: (v) => fmtNum(Math.floor(v)) + ' m²' },
  { id: 'friend1', name: 'A rare friend', desc: 'Rescue a rare friend and bring them home', goal: 1, val: (c) => c.friends, reward: 150 },
  { id: 'friends5', name: 'Friends from every land', desc: 'Bring home 5 rare friends', goal: 5, val: (c) => c.friends, reward: 600 },
  { id: 'bestie', name: 'A full table', desc: "Seat 5 friends at tonight's meal", goal: 5, val: (c) => c.bestGuests || 0, reward: 300 },
  { id: 'star5', name: 'Master gardener', desc: 'Raise a Sanctuary piece to ★5', goal: 5, val: (c) => c.bestStar, reward: 500 },
  { id: 'path1', name: 'Light the way', desc: 'Open a lantern path with a Heartseed', goal: 1, val: (c) => c.paths, reward: 150 },
  { id: 'paths4', name: 'Every path', desc: 'Open all four lantern paths', goal: 4, val: (c) => c.paths, reward: 800 },
  { id: 'garden10', name: 'Green fingers', desc: 'Harvest 10 ingredients in the Garden Grove', goal: 10, val: (c) => c.harvested, reward: 250 },
  { id: 'bugs10', name: 'Firefly catcher', desc: 'Catch 20 fireflies in the night', goal: 20, val: (c) => c.bugs, reward: 150 },
  { id: 'glowbook', name: 'The full Glowbook', desc: 'Catch every kind of firefly, in every land and realm', goal: 20, val: (c) => c.bugKinds, reward: 2500 },
  { id: 'cook10', name: 'Picnic chef', desc: 'Cook 10 helpings at the campfire', goal: 10, val: (c) => c.cooked, reward: 200 },
  { id: 'recipes', name: 'Every recipe', desc: 'Discover all 10 recipes', goal: 10, val: (c) => c.recipes, reward: 1200 },
  { id: 'reqs5', name: 'Good neighbour', desc: 'Help 5 animals with their requests', goal: 5, val: (c) => c.reqs, reward: 400 },
  { id: 'faves5', name: 'Favourite things', desc: 'Find 5 animals\' favourite dishes at the feast', goal: 5, val: (c) => c.faves, reward: 500 },
  { id: 'spirit1', name: 'Awakened', desc: 'Evolve a critter at the Heart Tree', goal: 1, val: (c) => c.evoMax, reward: 1000 },
  { id: 'spirit4', name: 'Spirit of the dawn', desc: 'Evolve a critter all the way to its last form', goal: 4, val: (c) => c.evoMax, reward: 10000 },
  { id: 'wins7', name: 'The whole grove', desc: 'Bring the dawn with all 7 critters', goal: 7, val: (c) => c.winChars, reward: 2000 },
];

// ---------- the wildwood: what each kind of gloom grows into ----------
const ESS = ['bloom', 'glow', 'thorn', 'spore', 'root'];
const ESSENCE = {
  bloom: { name: 'Bloom', col: '#ff9cc8', from: 'Gloomlings', does: 'Flowers heal you while you stand inside.' },
  glow: { name: 'Glow', col: '#7fe8ff', from: 'Duskmoths and Hollow Wisps', does: 'Fireflies zap gloom that comes near.' },
  thorn: { name: 'Thorn', col: '#ff8a5c', from: 'Bramblets, Snippers and Gloomhounds', does: 'Brambles slow and prick gloom inside.' },
  spore: { name: 'Spore', col: '#ffd84a', from: 'Toadstools', does: 'Mushrooms puff stinging spores at gloom.' },
  root: { name: 'Root', col: '#a6e36b', from: 'Old Stumps', does: 'Oaks shelter you and throw acorns.' },
};
const ENEMY_ESS = { blob: 'bloom', moth: 'glow', wisp: 'glow', bramble: 'thorn', snip: 'thorn', hound: 'thorn', shroom: 'spore', stump: 'root', hollow: 'root', mother: 'bloom' };
// growth needed for each stage. After Wildwood the forest keeps going: elves move in, then forest levels never stop
const STAGES = ['Meadow', 'Thicket', 'Grove', 'Wildwood', 'Elderwood', 'Elf Hamlet', 'Elf Village', 'Elven Haven', 'World Tree'];
const STAGE_AT = [0, 8, 32, 90, 250, 480, 860, 1500, 2500];
const STAGE_POW = [0.35, 0.65, 1, 1.45];
const groveKey = (a, b) => (!b || a === b ? a : ESS.indexOf(a) < ESS.indexOf(b) ? a + '+' + b : b + '+' + a);
const GROVES = {
  bloom: { name: 'Flower Meadow', sig: 'Heals 30% more.' },
  glow: { name: 'Moonlit Glade', sig: 'Firefly zaps leap to a second foe.' },
  thorn: { name: 'Briar Thicket', sig: 'Brambles hold gloom 20% tighter.' },
  spore: { name: 'Fairy Ring', sig: 'Spore puffs are 30% wider.' },
  root: { name: 'Old Oakwood', sig: 'Acorns hit 30% harder.' },
  'bloom+glow': { name: 'Starpetal Garden', sig: 'Grows moonpetals now and then.' },
  'bloom+thorn': { name: 'Rose Bramble', sig: 'Roses heal more and their thorns hold tighter.' },
  'bloom+spore': { name: 'Honeycap Hollow', sig: 'Spore puffs also heal you.' },
  'bloom+root': { name: 'Orchard', sig: 'Fruit trees drop berries and sweet embers.' },
  'glow+thorn': { name: 'Starthorn', sig: 'Zapped gloom is slowed.' },
  'glow+spore': { name: 'Glowcap Grotto', sig: 'Spore puffs throw sparks at nearby gloom.' },
  'glow+root': { name: 'Spirit Grove', sig: 'Acorns turn into homing wisps.' },
  'thorn+spore': { name: 'Witchwood', sig: 'Thorns are poisoned: double thorn damage.' },
  'thorn+root': { name: 'Ironwood', sig: 'Shelters you twice as well.' },
  'spore+root': { name: 'Deepwood', sig: 'Grows 50% faster.' },
};
const GROVE_KEYS = Object.keys(GROVES);
const WILDLIFE = {
  bunny: { name: 'Bunny', ess: 'bloom', spd: 74, r: 7, gift: 'gem', desc: 'Hops around Bloom groves and digs up embers.' },
  bird: { name: 'Bluebird', ess: 'glow', spd: 82, r: 6, gift: 'coin', desc: 'Sings in Glow groves and finds moonpetals.' },
  mouse: { name: 'Field Mouse', ess: 'thorn', spd: 78, r: 5, gift: 'gem', desc: 'Hides in Thorn groves and gathers embers.' },
  snail: { name: 'Glow Snail', ess: 'spore', spd: 34, r: 6, gift: 'coin', desc: 'Slow and shiny. Loves Spore groves.' },
  fawn: { name: 'Fawn', ess: 'root', spd: 88, r: 9, gift: 'berry', desc: 'Grazes in Root groves and brings you berries.' },
  stag: { name: 'White Stag', ess: 'heart', spd: 96, r: 13, gift: 'chest', desc: 'Only lives in an Ancient Wildwood, grown where an elite or boss fell.' },
};
const WILD_KEYS = Object.keys(WILDLIFE);
