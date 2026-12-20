// ---------- more gloom: six new kinds with their own tricks ----------
Object.assign(ENEMIES, {
  puffbloat: { name: 'Puffbloat', hp: 26, spd: 36, dmg: 8, r: 15, xp: 3, mass: 2, eye: '#ffd84a', eyes: [[-0.3, -0.05, 0.16], [0.3, -0.05, 0.16]], split: 3, frames: 2 },
  boar: { name: 'Thornback Boar', hp: 40, spd: 48, dmg: 14, r: 15, xp: 3, mass: 2.4, eye: '#ff5a3a', eyes: [[0.5, -0.25, 0.14], [0.78, -0.22, 0.12]], ai: 'boar' },
  weaver: { name: 'Gloom Weaver', hp: 20, spd: 58, dmg: 6, r: 12, xp: 2, mass: 0.9, eye: '#c8ff60', eyes: [[-0.18, -0.25, 0.12], [0.18, -0.25, 0.12], [-0.08, -0.45, 0.09], [0.08, -0.45, 0.09]], ai: 'weaver', frames: 2 },
  shade: { name: 'Flicker Shade', hp: 13, spd: 56, dmg: 7, r: 11, xp: 2, mass: 0.7, eye: '#a8b8ff', eyes: [[-0.28, -0.2, 0.17], [0.28, -0.2, 0.17]], ai: 'shade' },
  mender: { name: 'Gloom Mender', hp: 30, spd: 40, dmg: 5, r: 13, xp: 4, mass: 1.2, eye: '#7dffb0', eyes: [[-0.2, -0.42, 0.13], [0.2, -0.42, 0.13]], ai: 'mender' },
  rootworm: { name: 'Rootworm', hp: 34, spd: 62, dmg: 15, r: 13, xp: 3, mass: 1.6, eye: '#ffb04a', eyes: [[-0.22, -0.55, 0.13], [0.22, -0.55, 0.13]], ai: 'worm', heavy: true },
});
Object.assign(ENEMY_ESS, { puffbloat: 'spore', boar: 'thorn', weaver: 'root', shade: 'glow', mender: 'bloom', rootworm: 'root' });
// they join the night a little at a time (minutes on the 10-minute scale, see NIGHT_K)
for (const [m, w] of [[2, { puffbloat: 0.06 }], [3, { puffbloat: 0.07, shade: 0.06 }], [4, { puffbloat: 0.06, shade: 0.07, boar: 0.05 }], [5, { shade: 0.07, boar: 0.06, weaver: 0.05, rootworm: 0.03 }],
  [6, { puffbloat: 0.06, boar: 0.06, weaver: 0.05, rootworm: 0.04, mender: 0.025 }], [7, { shade: 0.08, boar: 0.07, weaver: 0.06, rootworm: 0.05, mender: 0.03 }],
  [8, { puffbloat: 0.07, boar: 0.07, weaver: 0.06, rootworm: 0.05, mender: 0.035 }], [9, { shade: 0.09, boar: 0.08, weaver: 0.06, rootworm: 0.06, mender: 0.035 }], [10, { puffbloat: 0.06, boar: 0.07, weaver: 0.05, rootworm: 0.05, mender: 0.03, shade: 0.06 }]]) Object.assign(WAVES[m].w, w);
// how each one is introduced the first time you meet it
const GLOOM_INTRO = {
  puffbloat: 'It bursts into three Gloomlings when it pops. Pop it inside a grove!',
  boar: 'It stops and flashes before it charges in a straight line. Step aside!',
  weaver: 'It flings sticky webs that slow you. A loop around a web clears it.',
  shade: 'It vanishes and reappears closer to you. It can\'t be hit while faded.',
  mender: 'It heals the gloom around it. Take it down first!',
  rootworm: 'It burrows where nothing can hit it, then bursts up under you. Keep moving!',
};

// ---------- new powers: four weapon lines (each evolves with its own charm) and two more charms ----------
Object.assign(WEAPONS, {
  quills: {
    name: 'Hedgehog Quills', pair: 'hide', evo: 'quillstorm', max: 5,
    desc: ['Bristles and fires a ring of quills in every direction.', '+3 quills', '+35% damage', 'Quills pierce one more gloom', '-20% cooldown, +3 quills'],
    st: (lv) => ({ cd: L(lv, [2.2, 2.2, 2.2, 2.2, 1.76]), dmg: L(lv, [11, 11, 14.9, 14.9, 14.9]), n: L(lv, [8, 11, 11, 11, 14]), pierce: lv >= 4 ? 2 : 1, spd: 330 }),
  },
  quillstorm: {
    name: 'Quill Storm', evolved: true, from: 'quills', max: 1,
    desc: ['Two spinning rings of quills, and each quill bursts when it strikes.'],
    st: () => ({ cd: 1.5, dmg: 18, n: 16, pierce: 3, spd: 360, rings: 2, burst: 26 }),
  },
  moss: {
    name: 'Moss Traps', pair: 'boots', evo: 'bog', max: 5,
    desc: ['Leaves a patch of sticky moss where you walk. Gloom caught in it is slowed and stung.', '+1 trap at a time', '+40% damage', '+30% size', 'Traps last 50% longer'],
    st: (lv) => ({ cd: L(lv, [1.6, 1.6, 1.6, 1.6, 1.6]), dmg: L(lv, [7, 7, 9.8, 9.8, 9.8]), max: L(lv, [3, 4, 4, 4, 4]), rad: L(lv, [46, 46, 46, 60, 60]), dur: L(lv, [6, 6, 6, 6, 9]), slow: 0.6 }),
  },
  bog: {
    name: 'Bog Garden', evolved: true, from: 'moss', max: 1,
    desc: ['Your moss blooms into a bog garden: gloom is held fast by roots, and you heal while you stand in it.'],
    st: () => ({ cd: 1.3, dmg: 13, max: 6, rad: 72, dur: 10, slow: 0.75, root: true }),
  },
  owl: {
    name: 'Barn Owl', pair: 'feather', evo: 'parliament', max: 5,
    desc: ['An owl circles above you and swoops through the toughest gloom nearby.', '+35% damage', '-20% cooldown', 'Swoops are 30% wider', '+1 owl'],
    st: (lv) => ({ cd: L(lv, [2.4, 2.4, 1.92, 1.92, 1.92]), dmg: L(lv, [30, 40.5, 40.5, 40.5, 40.5]), w: L(lv, [26, 26, 26, 34, 34]), n: L(lv, [1, 1, 1, 1, 2]) }),
  },
  parliament: {
    name: 'Parliament of Owls', evolved: true, from: 'owl', max: 1,
    desc: ['Three owls hunt for you, and each swoop leaves the gloom stunned.'],
    st: () => ({ cd: 1.6, dmg: 48, w: 40, n: 3, stun: 0.7 }),
  },
  sentry: {
    name: 'Sprout Sentry', pair: 'sap', evo: 'elder', max: 5,
    desc: ['Plants a little sapling that shoots seeds at the gloom near it.', '+1 sapling at a time', '+40% damage', 'Saplings shoot faster', 'Saplings last 50% longer'],
    st: (lv) => ({ cd: L(lv, [3.4, 3.4, 3.4, 3.4, 3.4]), dmg: L(lv, [12, 12, 16.8, 16.8, 16.8]), max: L(lv, [2, 3, 3, 3, 3]), fire: L(lv, [0.65, 0.65, 0.65, 0.45, 0.45]), dur: L(lv, [12, 12, 12, 12, 18]), range: 250 }),
  },
  elder: {
    name: 'Elder Sentinel', evolved: true, from: 'sentry', max: 1,
    desc: ['Your saplings grow into old sentinels that fire three seeds at once and never wither.'],
    st: () => ({ cd: 2.6, dmg: 13, max: 4, fire: 0.5, dur: 9999, range: 280, three: true }),
  },
});
BASE_WEAPONS.push('quills', 'moss', 'owl', 'sentry');
Object.assign(PASSIVES, {
  hide: { name: 'Hedgehog Hide', desc: '+1 armor and +6% damage', max: 5, ap: (s, l) => { s.armor += l; s.might += 0.06 * l; } },
  boots: { name: 'Mossy Boots', desc: '+6% move speed and +10% duration', max: 5, ap: (s, l) => { s.speed += 0.06 * l; s.dur += 0.1 * l; } },
  feather: { name: 'Owl Feather', desc: '+4% critical chance and -5% cooldown', max: 5, ap: (s, l) => { s.critAdd += 0.04 * l; s.cdMul *= 1 - 0.05 * l; } },
  sap: { name: 'Golden Sap', desc: '+25 max health and +0.2 health per second', max: 5, ap: (s, l) => { s.maxHp += 25 * l; s.regen += 0.2 * l; } },
  glowmoss: { name: 'Glow Moss', desc: 'Groves grow 10% faster and fight 5% harder', max: 5, loop: true, ap: (s, l) => { s.grow *= 1 + 0.1 * l; s.grovePow *= 1 + 0.05 * l; } },
  luckyacorn: { name: 'Lucky Acorn', desc: '+12% moonpetals and +5% luck', max: 5, ap: (s, l) => { s.greed += 0.12 * l; s.luck += 0.05 * l; } },
});

// ---------- more Wild Cards ----------
Object.assign(WILDCARDS, {
  nest: { name: "Weaver's Nest", col: '#c8ff60', dur: 35, ch: 'Four tough Gloom Weavers surround you, flinging webs.', rw: 'Slay all four within 35 seconds for an Epic or better upgrade.' },
  burrow: { name: 'Burrowing Night', col: '#c89060', dur: 30, ch: 'For 30 seconds Rootworms tunnel up all around you.', rw: 'Last it out for a chest.' },
  menders: { name: "Mender's Circle", col: '#7dffb0', dur: 40, ch: 'Three Gloom Menders rise, each guarded by Flicker Shades.', rw: 'Slay all three menders within 40 seconds for a Legendary upgrade.' },
  glass: { name: 'Glass Lantern', col: '#bfe8ff', dur: 25, ch: 'For 25 seconds you deal double damage, and take double damage too.', rw: 'Survive it for an Epic or better upgrade.' },
  festival: { name: 'Firefly Festival', col: '#ffe28a', dur: 30, ch: 'Fireflies flood your groves, and the gloom comes 30% thicker.', rw: 'Catch 6 fireflies within 30 seconds for a Rare upgrade and 30 moonpetals.', need: () => G.groves.length >= 1 },
  blazer: { name: 'Trailblazer', col: '#ffb070', dur: 30, ch: 'Close 4 loops within 30 seconds.', rw: 'Your light trail is 25% longer for the rest of the night.' },
  perfect: { name: 'Perfect Circle', col: '#fff2c0', dur: 45, ch: 'Draw 2 perfect loops (big and round) within 45 seconds.', rw: 'A Legendary upgrade.' },
  seedstorm: { name: 'Seed Storm', col: '#a6e36b', dur: 30, ch: 'For 30 seconds the gloom comes 40% thicker...', rw: '...but every grove you plant meanwhile starts a whole stage higher.' },
});
WILD_KEYS2.push('nest', 'burrow', 'menders', 'glass', 'festival', 'blazer', 'perfect', 'seedstorm');
