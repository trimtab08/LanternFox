// ---------- bosses: a different gloom boss at each dawn, and mini bosses through the night ----------
// Dawn bosses end a round (beat one to bring the dawn); mini bosses come twice a round. Each round draws its own from a bag,
// so a run meets every boss before any comes back.
Object.assign(ENEMIES, {
  wyrm: { name: 'The Bramble Wyrm', hp: 24000, spd: 92, dmg: 30, r: 38, xp: 0, mass: 99, touch: 0.6, eye: '#c6ff4a', eyes: [[0.42, -0.34, 0.12], [0.7, -0.3, 0.1]], boss: true, dawn: true, segs: 15 },
  eye: { name: 'The Moonless Eye', hp: 18000, spd: 48, dmg: 32, r: 50, xp: 0, mass: 99, eye: '#a8dcff', eyes: [[0, -0.12, 0.3]], boss: true, dawn: true, frames: 2 },
  blight: { name: 'The Withering Queen', hp: 25000, spd: 64, dmg: 28, r: 50, xp: 0, mass: 99, eye: '#d6ff7a', eyes: [[0.34, -0.34, 0.11], [0.56, -0.3, 0.1]], boss: true, dawn: true, frames: 2 },
  toad: { name: 'The Mire Toad', hp: 4600, spd: 30, dmg: 19, r: 44, xp: 0, mass: 99, touch: 0.5, eye: '#ffd24a', eyes: [[0.12, -0.56, 0.13], [0.48, -0.5, 0.12]], boss: true, mini: true, frames: 2 },
  thief: { name: 'The Lantern Thief', hp: 3600, spd: 72, dmg: 15, r: 34, xp: 0, mass: 99, eye: '#9ffcff', eyes: [[0.18, -0.36, 0.13], [0.5, -0.32, 0.12]], boss: true, mini: true, frames: 2 },
  elder: { name: 'The Gloomcap Elder', hp: 5000, spd: 24, dmg: 20, r: 48, xp: 0, mass: 99, eye: '#c49aff', eyes: [[-0.24, 0.1, 0.12], [0.24, 0.1, 0.12]], boss: true, mini: true },
});
ENEMIES.mother.dawn = true; ENEMIES.hollow.mini = true;
Object.assign(ENEMY_ESS, { wyrm: 'thorn', eye: 'glow', blight: 'spore', toad: 'root', thief: 'glow', elder: 'spore' });
const BOSS_DAWN = ['mother', 'wyrm', 'eye', 'blight'];
const BOSS_MINI = ['hollow', 'toad', 'thief', 'elder'];
// mini bosses come at these moments of the old 10-minute night (2:00 and 4:00 of a 6-minute round); the later one is tougher
const MINI_AT = [[200, 0.7], [400, 1.5]];
const BOSS_INFO = {
  mother: { warn: 'The Gloom Mother rises. Defeat her to bring the dawn!', tip: 'Loop your light around a boss to break its gloom armor!' },
  wyrm: { warn: 'Thorns rattle in the dark… the Bramble Wyrm uncoils!', tip: 'It coils around you, then lunges. After a lunge it is dizzy: loop around its head!' },
  eye: { warn: 'The moon goes out. The Moonless Eye opens!', tip: 'Step out of its gaze. When it swallows the light, stay near your lantern.' },
  blight: { warn: 'Your groves shiver… the Withering Queen descends!', tip: 'She drains your groves. Hit her or loop her to drive her off!' },
  hollow: { warn: 'Something old stirs in the roots…', tip: 'Watch the red ring and step out before it slams!' },
  toad: { warn: 'A deep croak rolls through the mire…', tip: 'Out of the ring where it lands! Its tongue pulls you in.' },
  thief: { warn: 'Something is after your light…', tip: 'It swoops through your light trail. Loop it while it perches.' },
  elder: { warn: 'Spores drift on the wind… the Gloomcap Elder wakes.', tip: 'Spore clouds hurt. A loop clears them away.' },
};
// gloom pools on the ground: blight (hurts, slows), mud (slows), spores (hurts). A loop clears them.
const POOL = {
  blight: { col: '#b6e05a', rim: '#7da030', slow: 0.6, dmg: 0.22, name: 'blight' },
  mud: { col: '#7a5a34', rim: '#4e3820', slow: 0.68, dmg: 0, name: 'mud' },
  spore: { col: '#b48cff', rim: '#7d58c8', slow: 0.85, dmg: 0.3, name: 'spores' },
};
