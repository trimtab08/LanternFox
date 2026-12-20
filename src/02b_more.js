// ---------- more data: barren lands, the endless forest, elves, new abilities, rarities, uniques, wild cards ----------

// ---- barren lands you bring back to life ----
// ground: base colour, big soft blotches, fine specks, and features drawn into the repeating tile
const LANDS = {
  desert: {
    name: 'Sunscar Desert', short: 'Desert', req: null, hp: 1, dmg: 1, petals: 1,
    desc: 'Moonlit dunes, bleached bones and dead brush. Your groves are oases here: they heal 25% more.',
    twist: 'Oasis', twistDesc: 'Grove healing +25%',
    ground: { base: '#8f6d4c', blot: ['rgba(120,86,56,.42)', 'rgba(176,138,98,.30)'], speck: ['#b8946a', '#77583c', '#c9a77c'], ripple: 'rgba(70,48,30,.34)', crack: 0.2 },
    decor: ['deadbush', 'cactus', 'bones', 'sandrock', 'deadbush', 'cactus'], weather: 'sand', ui: '#e7b877',
  },
  ash: {
    name: 'Ashen Barrens', short: 'Ash', req: 'desert', hp: 1.2, dmg: 1.1, petals: 1.3,
    desc: 'A burnt waste of ash and charred stumps, still smouldering. Ember storms sweep through, but grove canopies shelter you.',
    twist: 'Ember storms', twistDesc: 'Falling embers hurt you outside groves, and hurt the gloom everywhere',
    ground: { base: '#3d3836', blot: ['rgba(24,20,20,.42)', 'rgba(92,84,80,.26)'], speck: ['#5c5450', '#272221', '#6e625c'], ember: true, crack: 0.5 },
    decor: ['charstump', 'emberrock', 'charstump', 'ashpile', 'emberrock'], weather: 'ash', ui: '#ff9a5a',
  },
  frost: {
    name: 'Frostfell', short: 'Frost', req: 'ash', hp: 1.4, dmg: 1.2, petals: 1.6,
    desc: 'A frozen waste under a cold moon. Out in the snow you are slowed by the cold; inside a grove you are warm and quick.',
    twist: 'Bitter cold', twistDesc: '10% slower outside groves, 10% faster inside them',
    ground: { base: '#a9bccf', blot: ['rgba(232,242,252,.42)', 'rgba(96,118,150,.26)'], speck: ['#eef4fb', '#7e90a8', '#ffffff'], ice: true, crack: 0.12 },
    decor: ['frozentree', 'icerock', 'snowdrift', 'frozentree', 'icerock'], weather: 'snow', ui: '#a8d8ff',
  },
  salt: {
    name: 'Saltglass Flats', short: 'Salt', req: 'frost', hp: 1.5, dmg: 1.25, petals: 2,
    desc: 'A cracked salt crust with pink brine pools. Brine slows everyone, but a grove planted over a pool turns it into a fresh spring that grows 30% faster.',
    twist: 'Brine pools', twistDesc: 'Pools slow you and the gloom; groves turn them into springs',
    ground: { base: '#b09ea6', blot: ['rgba(128,104,118,.30)', 'rgba(226,210,216,.30)'], speck: ['#e2d2d6', '#8a7680', '#f6ecee'], hex: true, crack: 0 },
    decor: ['crystal', 'saltrock', 'crystal', 'saltrock', 'crystal'], weather: 'glint', ui: '#ffc2d6',
  },
};
const LAND_KEYS = Object.keys(LANDS);
// the Sanctuary sits in a withered vale that turns green as you plant it
const VALE = { name: 'Withered Vale', ground: { base: '#5a5240', blot: ['rgba(40,34,24,.40)', 'rgba(118,108,80,.26)'], speck: ['#7a7056', '#3e3828', '#8c8466'], crack: 0.45 }, decor: ['deadbush', 'sandrock', 'deadbush', 'charstump'] };

// ---- the endless forest ----
// stages after Wildwood, then forest levels that never stop (power tapers, the village keeps growing)
const forestLv = (life) => 1 + Math.floor(Math.pow(Math.max(0, life) / 1.6, 1 / 2.1));
const lifeForLv = (lv) => 1.6 * Math.pow(Math.max(0, lv - 1), 2.1);
const STAGE_DESC = [
  'A fresh patch of grass and flowers.', 'Young trees and bushes.', 'A proper grove: trees, wildlife and powers.', 'A great wildwood that spreads and swallows smaller groves.',
  'Huge old trees glowing with moss. Powers keep getting stronger.', 'The first elves move in and build treehouses. An elf fights beside you.',
  'Lantern-lit cottages and more elves.', 'A haven with an elven hall and a small elf warband.', 'A towering World Tree. Its forest keeps levelling up forever.',
];
const ELVES_AT = [0, 0, 0, 0, 0, 1, 2, 3, 4];
function elvesFor(g) {
  let n = ELVES_AT[Math.min(8, g.stage)] || 0;
  if (g.stage >= 8) n += Math.floor(Math.max(0, (g.lv || 34) - 34) / 8);
  if (n && G.stats) n += (G.stats.elfMore || 0);
  return Math.min(8, n);
}
const ELF_KINDS = {
  bloom: { name: 'Bloomtender', role: 'Throws petal darts and mends you when you are close.', col: '#ff9cc8', hood: '#c4507e', range: 210, dmg: 9, cd: 0.9, hp: 70, spd: 118, shot: 'epetal', heal: true },
  glow: { name: 'Glowbow Archer', role: 'Shoots piercing light arrows from far away.', col: '#7fe8ff', hood: '#2f8aa6', range: 320, dmg: 15, cd: 1.0, hp: 60, spd: 122, shot: 'earrow' },
  thorn: { name: 'Thorn Warden', role: 'Lunges with a bramble spear that slows the gloom.', col: '#ff7a8a', hood: '#7a2a3a', range: 44, dmg: 24, cd: 0.75, hp: 95, spd: 140, melee: true, slow: 0.4 },
  spore: { name: 'Spore Druid', role: 'Lobs spore bombs that burst on groups of gloom.', col: '#ffd84a', hood: '#a8742a', range: 240, dmg: 19, cd: 1.7, hp: 65, spd: 112, shot: 'espore', aoe: 48 },
  root: { name: 'Oak Knight', role: 'A sturdy knight who bashes gloom away with an oak shield.', col: '#a6e36b', hood: '#4a6a2a', range: 40, dmg: 28, cd: 1.05, hp: 170, spd: 102, melee: true, kb: 240 },
};
const ELF_KEYS = Object.keys(ELF_KINDS);
const ELF_CAP = 16;

// ---- new weapons (base + evolution) and charms ----
Object.assign(WEAPONS, {
  whip: {
    name: 'Bramble Whip', pair: 'thornb', evo: 'thornlash', max: 5,
    desc: ['Lashes a thorny vine through the gloom ahead.', '+1 lash behind you', '+40% damage', '+25% length', 'Lashes slow the gloom'],
    st: (lv) => ({ cd: L(lv, [1.35, 1.35, 1.35, 1.35, 1.15]), dmg: L(lv, [22, 22, 31, 31, 34]), n: L(lv, [1, 2, 2, 2, 2]), len: L(lv, [150, 150, 150, 190, 190]), w: 24, slow: lv >= 5 ? 0.4 : 0 }),
  },
  thornlash: {
    name: 'Thornlash', evolved: true, from: 'whip', max: 1,
    desc: ['Vines lash all around you and leave thorny tangles that hold the gloom.'],
    st: () => ({ cd: 1.05, dmg: 40, n: 3, len: 215, w: 30, slow: 0.5, tangle: 2.2 }),
  },
  hive: {
    name: 'Honeybee Hive', pair: 'honey', evo: 'queen', max: 5,
    desc: ['Bees buzz out, chase the gloom and sting it.', '+1 bee', '+45% sting damage', '+1 bee, faster hive', '+2 bees'],
    st: (lv) => ({ cd: L(lv, [2.4, 2.4, 2.4, 2, 2]), dmg: L(lv, [9, 9, 13, 13, 13]), n: L(lv, [2, 3, 3, 4, 6]), stings: 3, life: 4.5, spd: 230 }),
  },
  queen: {
    name: "Queen's Swarm", evolved: true, from: 'hive', max: 1,
    desc: ['A golden swarm. Every sting has a chance to drop honey that heals you.'],
    st: () => ({ cd: 1.7, dmg: 17, n: 9, stings: 4, life: 5, spd: 270, honey: 0.03 }),
  },
  tumble: {
    name: 'Tumbleweed', pair: 'magnet', evo: 'sunsweep', max: 5,
    desc: ['Rolls a bouncing tumbleweed across the field.', '+35% damage', '+1 tumbleweed', 'Rolls longer, faster throws', '+1 tumbleweed'],
    st: (lv) => ({ cd: L(lv, [2.8, 2.8, 2.8, 2.4, 2.4]), dmg: L(lv, [17, 23, 23, 23, 27]), n: L(lv, [1, 1, 2, 2, 3]), life: L(lv, [3.8, 3.8, 3.8, 5, 5]), r: 18, spd: 200 }),
  },
  // Dec 11 (Ben): Dust Devil was "way too similar" to Cyclone, so the Tumbleweed line now ends in a sweeping beam.
  // A ray of desert sun gathers at the lantern, then sweeps across an arc and back, scorching what it crosses.
  sunsweep: {
    name: 'Sunsweep', evolved: true, from: 'tumble', max: 1,
    desc: ['A ray of desert sun sweeps out from your lantern and back, scorching every gloom it crosses and sweeping embers to you.'],
    st: () => ({ cd: 3, dmg: 62, n: 1, len: 300, wid: 24, arc: 2.3, T: 1.25, charge: 0.3 }),
  },
  beam: {
    name: 'Moonbeam', pair: 'lens', evo: 'starfall', max: 5,
    desc: ['A beam of moonlight strikes a gloomling after a moment.', '+1 beam', 'Strikes more often', '+35% damage', '+1 beam, wider'],
    st: (lv) => ({ cd: L(lv, [2.2, 2.2, 1.85, 1.85, 1.85]), dmg: L(lv, [34, 34, 34, 46, 46]), n: L(lv, [1, 2, 2, 2, 3]), rad: L(lv, [40, 40, 40, 40, 52]), delay: 0.5 }),
  },
  starfall: {
    name: 'Starfall', evolved: true, from: 'beam', max: 1,
    desc: ['Stars rain down across the whole screen in waves.'],
    st: () => ({ cd: 1.6, dmg: 58, n: 7, rad: 56, delay: 0.45 }),
  },
  pollen: {
    name: 'Pollen Puff', pair: 'pollensac', evo: 'sporestorm', max: 5,
    // Dec 11 (Ben): no more lingering clouds. A puff lets go a few spores that float about at random; each bursts on the
    // first gloom it touches. dmg is per sting as before; a burst does five stings' worth within 0.6 of rad.
    desc: ['Puffs out spores that float about and burst on the gloom, stinging and slowing it.', '+40% damage', '+2 spores', 'Bigger bursts, more often', 'Spores last longer, +20% damage'],
    st: (lv) => ({ cd: L(lv, [3, 3, 3, 2.5, 2.5]), dmg: L(lv, [6, 8.5, 8.5, 8.5, 10]), n: L(lv, [3, 3, 5, 5, 5]), rad: L(lv, [55, 55, 55, 68, 68]), dur: L(lv, [3, 3, 3, 3, 4.5]), slow: 0.3 }),
  },
  sporestorm: {
    name: 'Sporestorm', evolved: true, from: 'pollen', max: 1,
    desc: ['Spores drift after the gloom. Each bursts on the first gloom it touches and splits into two more that hunt too. Bursts near you mend you.'],
    st: () => ({ cd: 2.1, dmg: 13, n: 3, rad: 82, dur: 5, slow: 0.4, home: 1, heal: 3 }),
  },
});
BASE_WEAPONS.push('whip', 'hive', 'tumble', 'beam', 'pollen');
Object.assign(PASSIVES, {
  thornb: { name: 'Thorn Bracer', desc: '+1 armor, and gloom that touches you takes 22 thorn damage', max: 5, ap: (s, l) => { s.armor += l; s.thorns += 22 * l; } },
  honey: { name: 'Honey Pot', desc: '+0.3 health per second, healing +15%', max: 5, ap: (s, l) => { s.regen += 0.3 * l; s.healMul += 0.15 * l; } },
  pollensac: { name: 'Pollen Sac', desc: '+8% area and +8% duration', max: 5, ap: (s, l) => { s.area += 0.08 * l; s.dur += 0.08 * l; } },
  lens: { name: 'Dew Lens', desc: '+5% critical chance, critical hits +20% damage', max: 5, ap: (s, l) => { s.critAdd += 0.05 * l; s.critMul += 0.2 * l; } },
  elfsong: { name: 'Elf Song', desc: 'Elves deal 30% more damage, and every village raises one more elf', max: 3, wild: true, elf: true, ap: (s, l) => { s.elfDmg += 0.3 * l; s.elfMore += l; } },
});

// ---- rarity: rarer cards jump more levels at once ----
const RARITY = [
  { id: 'common', name: 'Common', col: '#dfe8e2', step: 1 },
  { id: 'rare', name: 'Rare', col: '#7fc8ff', step: 2 },
  { id: 'epic', name: 'Epic', col: '#c99bff', step: 3 },
  { id: 'legendary', name: 'Legendary', col: '#ffcf5a', step: 99 },
];

// ---- uniques: one of a kind, rule-bending, at most one of each per night ----
// line: only offered when you own a weapon from that line (these are unique versions of it)
const UNIQUES = {
  u_sunseeker: { name: 'Sunseeker Embers', line: ['bolt', 'phoenix'], desc: 'Your embers hunt their targets and split in two when they kill.' },
  u_wispcrown: { name: 'Wisp Crown', line: ['orbit', 'galaxy'], desc: 'Your fireflies never rest, and their ring is 30% wider.' },
  u_heartglow: { name: 'Heartglow', line: ['aura', 'sunflare'], desc: 'Your glow is 25% wider and mends 1 health for every 8 gloom it burns away.' },
  u_moonfang: { name: 'Moonfang', line: ['claw', 'reaper'], desc: 'Every swipe also sends a crescent wave flying.' },
  u_gardener: { name: 'Wild Gardener', line: ['bomb', 'bloom'], desc: 'Seed bombs feed the grove they land in, and now and then plant a meadow on bare ground.' },
  u_thunder: { name: 'Thunderroot', line: ['zap', 'choir'], desc: 'Lightning chains 3 more times, and strikes twice inside your groves.' },
  u_galecrown: { name: 'Gale Crown', line: ['leaf', 'cyclone'], desc: 'Leaves and whirlwinds are 40% bigger and sweep embers to you.' },
  u_briarqueen: { name: 'Briar Queen', line: ['whip', 'thornlash'], desc: 'Your vines lash twice and root what they hit for a moment.' },
  u_hivemind: { name: 'Hive Mind', line: ['hive', 'queen'], desc: 'Bees that sting gloom inside a grove make that grove grow.' },
  u_sandking: { name: 'Sand King', line: ['tumble', 'sunsweep'], desc: 'Tumbleweeds grow 30% bigger and leave a trail of burning flowers. Sunsweep leaves them along its path.' },
  u_eclipse: { name: 'Eclipse', line: ['beam', 'starfall'], desc: 'Moonbeams strike twice and leave moonlit pools that slow the gloom.' },
  u_meadowmaker: { name: 'Meadowmaker', line: ['pollen', 'sporestorm'], desc: 'Spores that burst or fade on bare ground turn it into new meadows.' },
  u_everbloom: { name: 'Everbloom Lantern', desc: 'Every new grove you plant starts one stage bigger.' },
  u_heartbow: { name: 'Heartwood Bow', desc: 'Every grove from Thicket up shoots arrows at nearby gloom. Bigger forests shoot more.' },
  u_thorncrown: { name: 'Crown of Thorns', desc: 'You take 20% less damage from touches, and gloom that touches you takes four times that back.' },
  u_rain: { name: 'Rain Caller', desc: 'Every 25 seconds a gentle rain grows every grove and mends you.' },
  u_gloomeater: { name: 'Gloom Eater', desc: 'Gloom slain anywhere feeds your nearest grove.' },
  u_elflord: { name: "Elf Lord's Horn", desc: 'Every village raises 2 more elves, and elves deal 50% more damage.' },
};
const UNIQUE_KEYS = Object.keys(UNIQUES);

// ---- wild cards: drawn at Wild Stones. Each shakes up the night with a challenge and a reward ----
// dur: seconds the challenge lasts (0 = instant). need(): only offered when it makes sense
const WILDCARDS = {
  bloodmoon: { name: 'Blood Moon', col: '#ff6a6a', dur: 40, ch: 'For 40 seconds the gloom moves faster and comes 60% thicker.', rw: 'Double embers while it lasts, then a Rare or better upgrade.' },
  goldgloom: { name: 'Golden Gloom', col: '#ffd84a', dur: 30, ch: '12 golden gloomlings scatter and run from you. You have 30 seconds.', rw: '10 moonpetals each. Catch them all for a Legendary upgrade.' },
  elitehunt: { name: 'Elite Hunt', col: '#ffb84d', dur: 0, ch: 'Three elites charge in at once.', rw: 'Each one drops a big chest.' },
  giants: { name: 'Night of Giants', col: '#b98cff', dur: 45, ch: 'For 45 seconds new gloom grows huge, with twice the health.', rw: 'Giants drop triple embers and grow your groves twice as much.' },
  tide: { name: 'The Great Tide', col: '#7fc8ff', dur: 30, ch: 'A huge tide of gloom floods in from every side.', rw: 'For 30 seconds, gloom that falls in your groves feeds them three times over.' },
  wager: { name: 'Thorny Wager', col: '#ff7a8a', dur: 0, ch: 'Lose 20% of your max health for the rest of the night.', rw: 'Choose a Unique ability now.' },
  hunt: { name: 'The Hunt', col: '#ff9aa8', dur: 40, ch: 'Four Gloomhounds come for your wildlife.', rw: 'Lose no animal for 40 seconds and get two chests.', need: () => G.wild.filter((a) => a.state !== 'carried').length >= 2 },
  bloomrain: { name: 'Bloom Rain', col: '#9ff0a8', dur: 0, ch: 'The gloom hits 20% harder for the rest of the night...', rw: '...but every grove grows by a whole stage right now.', need: () => G.groves.length >= 1 },
  dim: { name: 'Lantern Dim', col: '#c8c0a8', dur: 30, ch: 'For 30 seconds your light trail is half as long.', rw: 'A Legendary upgrade.' },
  ancient: { name: 'Ancient Call', col: '#ffffff', dur: 60, ch: 'A mighty elite rises in your biggest grove.', rw: 'Slay it inside the grove within 60 seconds and the grove turns Ancient, with a White Stag.', need: () => G.groves.some((g) => g.stage >= 2 && !g.ancient) },
  twins: { name: 'Gloom Twins', col: '#c99bff', dur: 35, ch: 'For 35 seconds, gloom splits in two when it falls.', rw: '+40% embers for the rest of the night.' },
  fog: { name: 'Gloomfog', col: '#8a9aac', dur: 35, ch: 'For 35 seconds the night closes in around you.', rw: 'Every gloom slain may drop a moonpetal while the fog lasts.' },
  stampede: { name: 'Stampede', col: '#e7b877', dur: 25, ch: 'Herds of gloom stampede across the field for 25 seconds.', rw: 'An Epic or better upgrade.' },
};
const WILD_KEYS2 = Object.keys(WILDCARDS);
const STONE_AT = [95, 215, 335, 455, 545].map(NT);
