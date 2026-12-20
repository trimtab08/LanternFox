// ---- realms with their own nature, locals and wildlife ----
// The first is the Glowcap Hollows: here your groves grow giant glowing mushrooms instead of trees,
// the Mushfolk come out to help instead of elves, and five creatures live here and nowhere else.
LANDS.hollow = {
  name: 'Glowcap Hollows', short: 'Hollows', req: null, hp: 1.1, dmg: 1.05, petals: 1.2,
  desc: 'A dim, damp hollow where every light went out. Heal it and it grows back as giant glowing mushrooms; the Mushfolk come out to help, and creatures live here that you will find nowhere else.',
  twist: 'Mycelium', twistDesc: 'Groves grow 20% faster', growK: 1.2,
  ground: { base: '#3b3344', blot: ['rgba(24,18,34,.42)', 'rgba(92,78,112,.26)'], speck: ['#5a4a66', '#262030', '#7a6a8c'], crack: 0.28 },
  decor: ['deadcap', 'sandrock', 'deadcap', 'deadbush', 'deadcap', 'sandrock'], weather: 'spore', ui: '#c8a8ff',
  flora: 'm_',
  fauna: { bloom: 'toadlet', glow: 'moth', thorn: 'hedgehog', spore: 'piglet', root: 'tortoise' },
  swap: { bunny: 'toadlet', bird: 'moth', mouse: 'hedgehog', snail: 'piglet', fawn: 'tortoise' },
  locals: { name: 'Mushfolk', one: 'Mushfolk', pre: 'm_', kinds: { bloom: 'Petalcap Mender', glow: 'Glowcap Archer', thorn: 'Spinecap Warden', spore: 'Puffball Druid', root: 'Stoutstalk Knight' } },
  // how the healed ground looks here: mossy violet instead of green grass
  green: { edge: [70, 150, 146], meadow: ['rgba(110,210,196,0.85)', 'rgba(70,156,152,0.7)'], c0: ['', '#3f827e', '#3a7b78', '#357572'], c1: ['', '#2c5c5e', '#2a585a', '#285456'], blob: 'rgba(170,255,236,.11)' },
};
LAND_KEYS.push('hollow');
Object.assign(WILDLIFE, {
  toadlet: { name: 'Puffcap Toadlet', ess: 'bloom', spd: 70, r: 7, gift: 'gem', realm: 'hollow', desc: 'A tiny toad that wears its own mushroom cap. Hops through Bloom groves in the Glowcap Hollows.' },
  moth: { name: 'Lantern Moth', ess: 'glow', spd: 80, r: 6, gift: 'coin', realm: 'hollow', desc: 'Its wings glow like paper lanterns. Drawn to Glow groves in the Glowcap Hollows.' },
  hedgehog: { name: 'Quillcap Hedgehog', ess: 'thorn', spd: 64, r: 7, gift: 'gem', realm: 'hollow', desc: 'Its quills are little toadstools. Curls up in Thorn groves in the Glowcap Hollows.' },
  piglet: { name: 'Truffle Piglet', ess: 'spore', spd: 72, r: 8, gift: 'berry', realm: 'hollow', desc: 'Snuffles up truffles in Spore groves in the Glowcap Hollows, and shares them.' },
  tortoise: { name: 'Moss Tortoise', ess: 'root', spd: 30, r: 10, gift: 'coin', realm: 'hollow', desc: 'A tiny garden grows on its shell. Slowly visits Root groves in the Glowcap Hollows.' },
});
for (const k of ['toadlet', 'moth', 'hedgehog', 'piglet', 'tortoise']) WILD_KEYS.push(k);
// the Hollows' own keepsake
KEEPSAKES.cottage = { name: 'Mushfolk Cottage', from: 'hollow', land: 'hollow', desc: 'A round little house in a giant toadstool, with a door that is always open.', homes: ['toadlet', 'moth', 'piglet', 'hedgehog', 'tortoise'], buff: ['grove', 0.025], col: '#c8a8ff', ess: { spore: 0.5, glow: 0.3, bloom: 0.2 } };
KS_OF_LAND.hollow = 'cottage';
KS_KEYS.push('cottage');
Object.assign(NAMES, {
  toadlet: ['Puddle', 'Morel', 'Button', 'Pip', 'Croaky', 'Chanterelle', 'Dewdrop', 'Truffle', 'Ribbit', 'Mossy', 'Boing', 'Lily'],
  moth: ['Lumen', 'Flicker', 'Ember', 'Wisp', 'Dusk', 'Luna', 'Glimmer', 'Paper', 'Velvet', 'Nox', 'Twinkle', 'Lantern'],
  hedgehog: ['Prickle', 'Bramble', 'Spud', 'Thimble', 'Quill', 'Conker', 'Nettle', 'Pinecone', 'Sprout', 'Bristle', 'Hazel', 'Toast'],
  piglet: ['Truffle', 'Snuffles', 'Porcini', 'Mud', 'Oink', 'Biscuit', 'Shiitake', 'Rosie', 'Pudding', 'Snout', 'Peanut', 'Maple'],
  tortoise: ['Moss', 'Pebble', 'Sage', 'Old Fern', 'Clover', 'Shelly', 'Grove', 'Lichen', 'Slowpoke', 'Thyme', 'Barnaby', 'Gus'],
});
Object.assign(SOUNDS, {
  toadlet: ['Ribbit!', '*squishy hop*', '*cap wobble*'], moth: ['*soft flutter*', '*wings glow*', '*dusty twirl*'],
  hedgehog: ['*snuffle snuffle*', '*curls up*', 'Hff!'], piglet: ['Oink!', '*happy snuffle*', '*truffle crunch*'], tortoise: ['...', '*slow nod*', '*the moss on its back sways*'],
});
Object.assign(TALK.sp, {
  toadlet: ['My cap is my umbrella. And my hat. And sometimes my bed.', 'Back in the Hollows it was so dark I forgot what colour I am. Apparently: green!', 'I hop when I am happy. I am hopping right now. You cannot see it, but I am.', 'The Mushfolk say a toad who sits in a fairy ring gets one wish. I wished for you to come back. It worked!'],
  moth: ['I used to fly toward any light. Now I fly toward yours.', 'My wings remember every lantern I have ever seen.', 'Shh. If you stay very still you can hear the mushrooms glowing.', 'In the Hollows the dark was so thick I could not find the moon. Here there are two: the moon and your lantern.'],
  hedgehog: ['These are not spikes. They are tiny mushrooms. Please pet carefully.', 'I found a beetle. I let it go. We are friends now.', 'When I curl up I am a perfect ball. It is my best trick.', 'The Hollows were scary when they were dark. I stayed curled up for a whole year.'],
  piglet: ['I can smell a truffle from across the whole Sanctuary. There is one under the Heart Tree. Probably.', 'Mud is just ground that is having fun.', 'Snuffle, snuffle, found it! Oh. It is a rock. A nice rock, though.', 'The Mushfolk taught me which mushrooms are tasty. All of them. The answer is all of them.'],
  tortoise: ['I have been walking toward the Heart Tree since last week. I am nearly there.', 'Something new grew on my shell this morning. I think it is a flower. I cannot see it.', 'In the Hollows I was the oldest. Here, the Heart Tree is older. That is a relief.', 'Slow is fine. Slow means you see everything.'],
});
Object.assign(TASTES, {
  toadlet: { love: 'jelly', like: ['candy', 'tart'] }, moth: { love: 'candy', like: ['jelly', 'soup'] },
  hedgehog: { love: 'crumble', like: ['bar', 'cookie'] }, piglet: { love: 'stew', like: ['soup', 'mix'] }, tortoise: { love: 'jam', like: ['crumble', 'stew'] },
});
const LOCALS_TALK = {
  hollow: ['We are the Mushfolk. We grow where the light comes back.', 'Your lantern woke the whole Hollows. We had been asleep under the moss for a hundred years.', 'A mushroom house is cosy, but mind your head on the gills.', 'Every glowcap in the Hollows is connected underground. When one is happy, they all are.', 'Bring us home with you? We will need a cottage. A round one. With a round door.'],
};

// ---- three more realms: a fae wildwood, an alien reach, and a world where life is made of stone ----
LANDS.fae = {
  name: 'The Tangled Faewild', short: 'Faewild', req: null, hp: 1.2, dmg: 1.1, petals: 1.35,
  desc: 'A wild fae realm where nothing stays the right size and colours hum. The gloom smothered its revels; heal it and it bursts into candy-bright upside-down blooms, and the Pixie Court flies out to help.',
  twist: 'Fae Revels', twistDesc: 'Every 50 s the fae dance: for 10 s your groves grow three times as fast', revel: true,
  ground: { base: '#463e4e', blot: ['rgba(30,24,38,.4)', 'rgba(120,100,140,.24)'], speck: ['#6a5a78', '#2e2638', '#8a7a9a'], crack: 0.2 },
  decor: ['greybloom', 'sandrock', 'greybloom', 'deadbush', 'greybloom'], weather: 'glitter', ui: '#ffb0e0',
  flora: 'f_',
  fauna: { bloom: 'teacuphare', glow: 'pixiecat', thorn: 'thistlepup', spore: 'bubblenewt', root: 'ribbondeer' },
  swap: { bunny: 'teacuphare', bird: 'pixiecat', mouse: 'thistlepup', snail: 'bubblenewt', fawn: 'ribbondeer' },
  locals: { name: 'Pixie Court', one: 'pixie', pre: 'f_', kinds: { bloom: 'Petal Pixie', glow: 'Wisp Archer', thorn: 'Thistle Knight', spore: 'Dust Sprite', root: 'Acorn Guard' } },
  green: { edge: [170, 140, 200], meadow: ['rgba(240,180,230,0.85)', 'rgba(190,140,220,0.7)'], c0: ['', '#b07ab8', '#a874b2', '#a06eac'], c1: ['', '#7a5290', '#764e8c', '#724a88'], blob: 'rgba(255,230,250,.12)' },
};
LANDS.xeno = {
  name: 'The Prism Reach', short: 'Reach', req: null, hp: 1.3, dmg: 1.15, petals: 1.5,
  desc: 'A world under two moons where nothing is quite plant or animal. The gloom drained its colour; heal it and it grows spiral tendrils, floating jelly-bulbs and singing glass fronds, and the Glimmerlings drift out to help.',
  twist: 'Low Gravity', twistDesc: 'You move 15% faster', spdK: 1.15,
  ground: { base: '#2c3240', blot: ['rgba(14,18,30,.45)', 'rgba(70,90,120,.24)'], speck: ['#4a5a78', '#1c2230', '#6a7aa0'], crack: 0.12 },
  decor: ['deadcoil', 'sandrock', 'deadcoil', 'deadcoil', 'sandrock'], weather: 'motes', ui: '#7ff0ff',
  flora: 'x_',
  fauna: { bloom: 'orbjelly', glow: 'starskipper', thorn: 'spinecoil', spore: 'puffpod', root: 'trundler' },
  swap: { bunny: 'orbjelly', bird: 'starskipper', mouse: 'spinecoil', snail: 'puffpod', fawn: 'trundler' },
  locals: { name: 'Glimmerlings', one: 'Glimmerling', pre: 'x_', kinds: { bloom: 'Mending Glimmer', glow: 'Lumen Lancer', thorn: 'Shard Warden', spore: 'Cloud Weaver', root: 'Anchor Glimmer' } },
  green: { edge: [150, 70, 170], meadow: ['rgba(220,120,230,0.85)', 'rgba(150,70,190,0.7)'], c0: ['', '#7a3a92', '#74368c', '#6e3286'], c1: ['', '#4a2266', '#462062', '#421e5e'], blob: 'rgba(140,255,255,.12)' },
};
LANDS.stone = {
  name: 'The Stonesong Deeps', short: 'Deeps', req: null, hp: 1.4, dmg: 1.2, petals: 1.7,
  desc: 'A hot, heavy world where life is made of rock and speaks in music. The gloom silenced its songs; heal it and crystal spires and basalt bloom-stacks ring again, and the Stonesingers rumble out to help, humming in chords.',
  twist: 'Heavy World', twistDesc: 'The gloom moves 15% slower', eSpd: 0.85,
  ground: { base: '#2c2624', blot: ['rgba(14,10,10,.5)', 'rgba(120,60,30,.22)'], speck: ['#4a3a34', '#1a1414', '#8a4a2a'], crack: 0.45 },
  decor: ['deadspire', 'sandrock', 'deadspire', 'sandrock', 'deadspire'], weather: 'notes', ui: '#ffb070',
  flora: 's_',
  fauna: { bloom: 'pebblepup', glow: 'lampbeetle', thorn: 'shardback', spore: 'chimeling', root: 'cragram' },
  swap: { bunny: 'pebblepup', bird: 'lampbeetle', mouse: 'shardback', snail: 'chimeling', fawn: 'cragram' },
  locals: { name: 'Stonesingers', one: 'Stonesinger', pre: 's_', kinds: { bloom: 'Chord Mender', glow: 'Bright Chimer', thorn: 'Shard Spear', spore: 'Dust Drummer', root: 'Bedrock Guard' } },
  green: { edge: [190, 130, 60], meadow: ['rgba(240,190,110,0.85)', 'rgba(190,120,70,0.7)'], c0: ['', '#9a6a3a', '#946436', '#8e5e32'], c1: ['', '#6a4226', '#663e24', '#623a22'], blob: 'rgba(255,220,150,.12)' },
};
LAND_KEYS.push('fae', 'xeno', 'stone');
AREA.fae = [1120, 780]; AREA.xeno = [1160, 800]; AREA.stone = [1200, 830];
Object.assign(WILDLIFE, {
  teacuphare: { name: 'Teacup Hare', ess: 'bloom', spd: 74, r: 7, gift: 'gem', realm: 'fae', desc: 'A hare no bigger than a teacup, who lives in one. Hops through Bloom groves in the Faewild.' },
  pixiecat: { name: 'Pixie Cat', ess: 'glow', spd: 82, r: 7, gift: 'coin', realm: 'fae', desc: 'A kitten with dragonfly wings that glows when it purrs. Drawn to Glow groves in the Faewild.' },
  thistlepup: { name: 'Thistle Pup', ess: 'thorn', spd: 78, r: 8, gift: 'gem', realm: 'fae', desc: 'Its mane is a purple thistle, soft unless you are gloom. Guards Thorn groves in the Faewild.' },
  bubblenewt: { name: 'Bubble Newt', ess: 'spore', spd: 60, r: 7, gift: 'berry', realm: 'fae', desc: 'Blows rainbow bubbles that hum a little tune. Lives in Spore groves in the Faewild.' },
  ribbondeer: { name: 'Ribbon Deer', ess: 'root', spd: 64, r: 10, gift: 'coin', realm: 'fae', desc: 'Its antlers are tied with ribbons nobody remembers tying. Wanders Root groves in the Faewild.' },
  orbjelly: { name: 'Orbjelly', ess: 'bloom', spd: 46, r: 8, gift: 'gem', realm: 'xeno', desc: 'A floating jelly the size of a melon, trailing glowing tendrils. Drifts over Bloom groves in the Prism Reach.' },
  starskipper: { name: 'Starskipper', ess: 'glow', spd: 90, r: 6, gift: 'coin', realm: 'xeno', desc: 'Six quick legs and two lamps on stalks. Skitters through Glow groves in the Prism Reach.' },
  spinecoil: { name: 'Spinecoil', ess: 'thorn', spd: 52, r: 7, gift: 'gem', realm: 'xeno', desc: 'A coiled, crystal-spined slug that springs when startled. Coils up in Thorn groves in the Prism Reach.' },
  puffpod: { name: 'Puffpod', ess: 'spore', spd: 40, r: 9, gift: 'berry', realm: 'xeno', desc: 'A balloon of spores with three curious eyes. Bobs above Spore groves in the Prism Reach.' },
  trundler: { name: 'Trundler', ess: 'root', spd: 36, r: 11, gift: 'coin', realm: 'xeno', desc: 'A gentle six-legged grazer with three sleepy eyes. Trundles through Root groves in the Prism Reach.' },
  pebblepup: { name: 'Pebblepup', ess: 'bloom', spd: 66, r: 8, gift: 'gem', realm: 'stone', desc: 'A puppy made of warm river stones, with rose-quartz ears. Bounds through Bloom groves in the Stonesong Deeps.' },
  lampbeetle: { name: 'Lampstone Beetle', ess: 'glow', spd: 58, r: 7, gift: 'coin', realm: 'stone', desc: 'Its shell is a split geode that glows from inside. Trundles to Glow groves in the Stonesong Deeps.' },
  shardback: { name: 'Shardback', ess: 'thorn', spd: 54, r: 9, gift: 'gem', realm: 'stone', desc: 'An armoured roller with a ridge of ruby spikes. Rolls through Thorn groves in the Stonesong Deeps.' },
  chimeling: { name: 'Chimeling', ess: 'spore', spd: 48, r: 8, gift: 'berry', realm: 'stone', desc: 'Five legs, a carapace like a bell, and a voice made of chimes. Hums in Spore groves in the Stonesong Deeps.' },
  cragram: { name: 'Crag Ram', ess: 'root', spd: 50, r: 11, gift: 'coin', realm: 'stone', desc: 'A ram of layered basalt with curling amethyst horns. Climbs Root groves in the Stonesong Deeps.' },
});
for (const k of ['teacuphare', 'pixiecat', 'thistlepup', 'bubblenewt', 'ribbondeer', 'orbjelly', 'starskipper', 'spinecoil', 'puffpod', 'trundler', 'pebblepup', 'lampbeetle', 'shardback', 'chimeling', 'cragram']) WILD_KEYS.push(k);
Object.assign(KEEPSAKES, {
  teacup: { name: 'Pixie Teacup House', from: 'fae', land: 'fae', desc: 'An upturned teacup big enough to live in, with a door in the side and a swing on the handle.', homes: ['teacuphare', 'pixiecat', 'thistlepup', 'bubblenewt', 'ribbondeer'], buff: ['crit', 0.012], col: '#ffb0e0', ess: { bloom: 0.5, glow: 0.3, spore: 0.2 } },
  pod: { name: 'Tether Bulb', from: 'xeno', land: 'xeno', desc: 'A glowing jelly bulb that floats on a tether, with soft rooms inside.', homes: ['orbjelly', 'starskipper', 'spinecoil', 'puffpod', 'trundler'], buff: ['speed', 0.015], col: '#7ff0ff', ess: { glow: 0.5, spore: 0.3, bloom: 0.2 } },
  geode: { name: 'Singing Geode', from: 'stone', land: 'stone', desc: 'A split geode the size of a cottage. It hums all night, and everyone inside sleeps well.', homes: ['pebblepup', 'lampbeetle', 'shardback', 'chimeling', 'cragram'], buff: ['hp', 0.03], col: '#ffb070', ess: { root: 0.5, thorn: 0.3, glow: 0.2 } },
});
Object.assign(KS_OF_LAND, { fae: 'teacup', xeno: 'pod', stone: 'geode' });
KS_KEYS.push('teacup', 'pod', 'geode');
Object.assign(NAMES, {
  teacuphare: ['Earl Grey', 'Chamomile', 'Biscuit', 'Saucer', 'Pekoe', 'Crumpet', 'Darjeeling', 'Scone', 'Rosehip', 'Sugarlump', 'Oolong', 'Jam'],
  pixiecat: ['Twinkle', 'Mischief', 'Flit', 'Moth', 'Puck', 'Glimmer', 'Purrsy', 'Zephyr', 'Nimbus', 'Fizz', 'Whisk', 'Lark'],
  thistlepup: ['Prickles', 'Burr', 'Heather', 'Scruff', 'Thistle', 'Clover', 'Bracken', 'Rascal', 'Tuft', 'Fennel', 'Bramble', 'Woof'],
  bubblenewt: ['Bloop', 'Fizzy', 'Pip', 'Splash', 'Bubbles', 'Lily', 'Sudsy', 'Drip', 'Gurgle', 'Opal', 'Nim', 'Wobble'],
  ribbondeer: ['Ribbon', 'Bow', 'Satin', 'Garland', 'Maypole', 'Lace', 'Velvet', 'Twirl', 'Silk', 'Fable', 'Tassel', 'Wren'],
  orbjelly: ['Blorb', 'Lumi', 'Wibble', 'Glob', 'Nebby', 'Orbit', 'Drifty', 'Squish', 'Halo', 'Zib', 'Plop', 'Moonjelly'],
  starskipper: ['Zip', 'Skitter', 'Blink', 'Comet', 'Tik', 'Flare', 'Quark', 'Zoom', 'Pip-Pip', 'Nova', 'Ziggy', 'Spark'],
  spinecoil: ['Coil', 'Sprong', 'Prism', 'Spiral', 'Ziggurat', 'Kink', 'Boing', 'Shardy', 'Twist', 'Helix', 'Slinky', 'Quill'],
  puffpod: ['Puff', 'Hover', 'Blimp', 'Pod', 'Floaty', 'Peep', 'Bobble', 'Cumulus', 'Wisp', 'Gaze', 'Pom', 'Bloopy'],
  trundler: ['Trundle', 'Moo-oo-oo', 'Grazer', 'Plod', 'Lumpy', 'Clod', 'Mossback', 'Doze', 'Bumble', 'Hum', 'Stomp', 'Ponder'],
  pebblepup: ['Pebble', 'Cobble', 'Flint', 'Rocky', 'Gravel', 'Quartz', 'Rubble', 'Slate', 'Agate', 'Boulder', 'Chip', 'Mica'],
  lampbeetle: ['Lamp', 'Geo', 'Glow', 'Amber', 'Lumen', 'Druse', 'Gleam', 'Opal', 'Spark', 'Beryl', 'Halo', 'Topaz'],
  shardback: ['Shard', 'Ruby', 'Spike', 'Roll', 'Garnet', 'Crag', 'Ridge', 'Jasper', 'Bristle', 'Tumble', 'Rondo', 'Spinel'],
  chimeling: ['Chime', 'Ding', 'Tonal', 'Bell', 'Clink', 'Chord', 'Harmony', 'Tink', 'Resonance', 'Gong', 'Trill', 'Ring'],
  cragram: ['Crag', 'Basalt', 'Ram-a-lam', 'Summit', 'Ledge', 'Granite', 'Tor', 'Butte', 'Cairn', 'Bluff', 'Scree', 'Obsidian'],
});
Object.assign(SOUNDS, {
  teacuphare: ['*clink clink*', '*sips politely*', '*tiny hop*'], pixiecat: ['Mrrp!', '*glowing purr*', '*buzzy wings*'], thistlepup: ['Yip!', '*fluffs mane*', '*wag wag*'],
  bubblenewt: ['*bloop*', '*a bubble pops*', '*humming*'], ribbondeer: ['*ribbons rustle*', '*soft snort*', '*graceful twirl*'],
  orbjelly: ['*wobble*', '*glows pink*', '*soft hum*'], starskipper: ['*tik tik tik*', '*blink blink*', '*zips in a circle*'], spinecoil: ['*sproing*', '*coils up*', '*crystal tinkle*'],
  puffpod: ['*pff*', '*blinks three times*', '*drifts closer*'], trundler: ['Moooo-oo-oo.', '*chews thoughtfully*', '*three slow blinks*'],
  pebblepup: ['*clack clack*', '*happy rumble*', 'Rrrf!'], lampbeetle: ['*shell glows*', '*click*', '*warm hum*'], shardback: ['*rolls up*', '*crystal clink*', '*rumble*'],
  chimeling: ['♪ ♫ ♪', '*chimes a little chord*', '♫?'], cragram: ['*deep rumble*', '*horn clack*', '*stomps happily*'],
});
Object.assign(TALK.sp, {
  teacuphare: ['Would you like some tea? It is mostly dew, but I am very proud of it.', 'In the Faewild, it was always teatime. Then the gloom came and it was never teatime. Terrible.', 'I sleep in my cup and bathe in my saucer. Very efficient.', 'Mind the crumbs. They are for later.'],
  pixiecat: ['I can fly, but only when nobody is looking. Look away? ... Oh, you looked.', 'My purr makes light. The more you pet me, the brighter I get. Just saying.', 'The pixies say I am a cat. The cats say I am a pixie. I say I am hungry.', 'I chased a moonbeam once. I caught it. It was a bit spicy.'],
  thistlepup: ['My mane is prickly to the gloom and soft to friends. You are a friend. Pet carefully anyway.', 'I barked at the gloom until it went away. Well, you helped. A bit.', 'Thistles are flowers that know how to say no.', 'Fetch? I will fetch anything. Except the moon. I tried.'],
  bubblenewt: ['Every bubble I blow has a little song in it. Listen before it pops!', 'Bloop. That means hello. Bloop bloop means I like you.', 'In the Faewild the bubbles floated up and became stars. Probably.', 'I am made of about half water and half joy.'],
  ribbondeer: ['Somebody ties a new ribbon on my antlers every night. I have never seen who.', 'The Faewild is louder when it is happy. You made it very loud.', 'Do you like my bows? Be honest. Actually, be kind.', 'I dance when nobody is watching. And when they are. Mostly when they are.'],
  orbjelly: ['*glows in a pattern that feels like a smile*', 'We drift where the warm light is. You are warm light.', 'On my world the moons are cold. Here the sky is cozy.', 'Do you also have tendrils? No? I am sorry for your loss.'],
  starskipper: ['Fast fast fast! Hello! Fast!', 'My lamps blink when I am happy. They have not stopped since I got here.', 'I counted every star on the way here. There were eleven. I lost count at eleven.', 'Do you want to race? I win. But we can still race!'],
  spinecoil: ['I spring when I am startled. I am startled a lot. Sproing.', 'My spines sing in the wind. On the Reach the wind was gone. Now it is back.', 'Coiling up is how I hug. This is a hug. You are in it.', 'Be calm. Be very calm. Sproing! Sorry.'],
  puffpod: ['*looks at you with all three eyes at once*', 'I float because I am full of good thoughts. And spores.', 'Your world has so much down. Ours had mostly sideways.', 'If I pop, I will grow back. Please do not test this.'],
  trundler: ['Mooo-oo-oo. That is hello in Trundler. It takes a while.', 'I have six legs so I never fall over. I fall over sometimes anyway.', 'The grass here is purple-flavoured. My favourite flavour.', 'I am in no hurry. Hurry is for Starskippers.'],
  pebblepup: ['I am a good rock! Who is a good rock? I am!', 'When I wag, I clatter. That is how you know.', 'Back home, the rocks stopped singing. Then you came and we all hummed again.', 'Throw a stick? I will bring back a boulder. It is the same, really.'],
  lampbeetle: ['My shell is a geode. Inside is a little sunset. You can peek.', 'I glow brighter in the dark. Lately, there has not been much dark. That is nice.', 'Slow and shiny. That is the beetle way.', 'On the Deeps it was very hot. Here it is pleasantly warm. Like a sleepy rock.'],
  shardback: ['If I roll up, I am not scared. I am just round for a moment.', 'My spikes are rubies. Please do not tell the pixies, they will want them.', 'I rolled all the way to the Heart Tree once. Then I rolled back. Big day.', 'Gloom does not like my spikes. Good.'],
  chimeling: ['♪ ♫ ♪ (That is a happy chord. It means: friend.)', 'We speak in music. You speak in light. Same thing, a bit.', '♫ ♪ ♫ ♪ (A question: where do you keep your extra legs?)', 'When the gloom came our world went quiet. Now listen: we are humming again.'],
  cragram: ['I climb things. Mostly other rams. Sometimes mountains.', 'My horns are amethyst. I polish them with my own head. It works.', 'In the Deeps, the ground was hot enough to cook stone soup. I miss stone soup.', 'Headbutt? A friendly one? No? Fine.'],
});
Object.assign(TASTES, {
  teacuphare: { love: 'tart', like: ['cookie', 'jam'] }, pixiecat: { love: 'jelly', like: ['candy', 'tart'] }, thistlepup: { love: 'bar', like: ['cookie', 'crumble'] }, bubblenewt: { love: 'soup', like: ['jelly', 'candy'] }, ribbondeer: { love: 'crumble', like: ['jam', 'tart'] },
  orbjelly: { love: 'candy', like: ['jelly', 'soup'] }, starskipper: { love: 'cookie', like: ['bar', 'candy'] }, spinecoil: { love: 'jam', like: ['stew', 'bar'] }, puffpod: { love: 'stew', like: ['soup', 'mix'] }, trundler: { love: 'mix', like: ['crumble', 'stew'] },
  pebblepup: { love: 'cookie', like: ['bar', 'crumble'] }, lampbeetle: { love: 'jelly', like: ['candy', 'soup'] }, shardback: { love: 'jam', like: ['bar', 'tart'] }, chimeling: { love: 'candy', like: ['jelly', 'soup'] }, cragram: { love: 'stew', like: ['crumble', 'mix'] },
});
Object.assign(LOCALS_TALK, {
  fae: ['We are the Pixie Court! Bow if you like. Curtsy if you can. Somersault if you dare.', 'Time runs sideways in the Faewild. We will be back before we left.', 'Your lantern smells of honey and good intentions. We approve.', 'The gloom does not dance. That is the worst thing we know about it.', 'Leave a thimble of dew out at night and we will tidy your flowers. Mostly.'],
  xeno: ['*three eyes blink in sequence* We greet you, light-bringer.', 'On the Reach we drift between the moons. Here we drift between your trees. It is similar.', 'Your gravity is heavy, but your welcome is light. A good trade.', 'We do not have words for "tree". We have now borrowed yours.', 'We will guard your groves the way we guarded our tides: gently, and from above.'],
  stone: ['♪ ♫ ♪ (Greetings, soft-friend. You are very squishy. It is fine.)', 'We sing to the stone, and the stone grows. You loop, and the green grows. Same work.', '♫ ♫ (Your world is cold. We like it. Our songs echo further.)', 'A Stonesinger never forgets a song. We will sing yours forever.', 'Five legs are better than two. But two is fine. For you.'],
});

// ---- each realm teaches one ability, offered only in its nights ----
Object.assign(WEAPONS, {
  puffcap: { name: 'Puffcap Burst', realm: 'hollow', max: 5, desc: ['Giant puffballs sprout among the gloom and burst into stinging, slowing spores.', '+1 puffball', '+40% damage', 'Bigger bursts, more often', '+1 puffball, the spores linger longer'],
    st: (lv) => ({ cd: L(lv, [3.2, 3.2, 3.2, 2.6, 2.6]), dmg: L(lv, [9, 9, 12.6, 12.6, 12.6]), n: L(lv, [1, 2, 2, 2, 3]), rad: L(lv, [62, 62, 62, 76, 76]), dur: L(lv, [2.6, 2.6, 2.6, 2.6, 3.6]), slow: 0.35 }) },
  fairyring: { name: 'Fairy Ring', realm: 'fae', max: 5, desc: ['A ring of fairy mushrooms springs up around the nearest gloom. Gloom caught inside dances helplessly and takes damage.', '+40% damage', 'A wider ring', 'Rings come more often and last longer', 'A second ring springs up on the nearest crowd'],
    st: (lv) => ({ cd: L(lv, [7, 7, 7, 5.5, 5.5]), dmg: L(lv, [7, 9.8, 9.8, 9.8, 9.8]), rad: L(lv, [92, 92, 116, 116, 116]), dur: L(lv, [3, 3, 3, 4, 4]), two: lv >= 5 }) },
  gravbloom: { name: 'Gravity Bloom', realm: 'xeno', max: 5, desc: ['A violet bloom plants itself in the gloom and drags everything nearby into its heart, then pops.', 'Pulls harder and wider', '+50% pop damage', '+1 bloom', 'Blooms come more often and pull for longer'],
    st: (lv) => ({ cd: L(lv, [5, 5, 5, 5, 4]), dmg: L(lv, [26, 26, 39, 39, 39]), n: L(lv, [1, 1, 1, 2, 2]), rad: L(lv, [110, 135, 135, 135, 135]), pull: L(lv, [70, 95, 95, 95, 95]), dur: L(lv, [2, 2, 2, 2, 2.8]) }) },
  chord: { name: 'Resonant Chord', realm: 'stone', max: 5, desc: ['You hum a chord the stone remembers: a ring of sound bursts out, hurting and pushing back the gloom.', '+40% damage', 'A wider ring', 'Chords come more often', 'Each chord rings twice'],
    st: (lv) => ({ cd: L(lv, [3, 3, 3, 2.4, 2.4]), dmg: L(lv, [20, 28, 28, 28, 28]), rad: L(lv, [120, 120, 150, 150, 150]), twice: lv >= 5 }) },
});
const REALM_ABIL = { hollow: 'puffcap', fae: 'fairyring', xeno: 'gravbloom', stone: 'chord' };

// ---- fireflies: caught in the night, kept in the Firefly Glade, and some come with you ----
Object.assign(GLOWBUGS, {
  sporelight: { name: 'Sporelight', col: '#6ff0d0', rare: 2, where: null, realm: 'hollow' },
  pixiedust: { name: 'Pixie Dustwing', col: '#ff9cf0', rare: 2, where: null, realm: 'fae' },
  neonmite: { name: 'Neon Mite', col: '#b070ff', rare: 2, where: null, realm: 'xeno' },
  cinderchime: { name: 'Cinder Chime', col: '#ffa050', rare: 2, where: null, realm: 'stone' },
});
BUG_KEYS.push('sporelight', 'pixiedust', 'neonmite', 'cinderchime');
// what each kind gives when it flies with you (it is not used up)
const BUG_PERK = {
  amber: ['magnet', 0.08], mint: ['heal', 0.08], rose: ['crit', 0.02], petal: ['heal', 0.1], lantern: ['xp', 0.05], glimmer: ['crit', 0.03], wisp: ['magnet', 0.12], acorn: ['hp', 0.05],
  dragon: ['petals', 0.08], ember: ['dmg', 0.03], frost: ['cd', 0.02], tide: ['speed', 0.03], star: ['grove', 0.04], elfly: ['elf', 0.08], moon: ['xp', 0.08], golden: ['petals', 0.15],
  sporelight: ['grove', 0.05], pixiedust: ['crit', 0.04], neonmite: ['speed', 0.04], cinderchime: ['dmg', 0.04],
};
// which grove a kind gathers around in the night
const BUG_ESS = { petal: 'bloom', lantern: 'glow', glimmer: 'thorn', wisp: 'spore', acorn: 'root' };
const BUG_LAND = { dragon: 'desert', ember: 'ash', frost: 'frost', tide: 'salt', sporelight: 'hollow', pixiedust: 'fae', neonmite: 'xeno', cinderchime: 'stone' };
