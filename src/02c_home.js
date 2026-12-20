// ---------- phase 3 data: bounded lands, Sanctuary keepsakes, rare friends, animal talk, home elves, tending ----------

// every night is fought on a bounded land: an ellipse with the gloom wall beyond it. How much of it you turn green is your score.
const AREA = { desert: [1050, 740], ash: [1120, 780], frost: [1180, 820], salt: [1250, 860], hollow: [1100, 770] };
const AREA_MARKS = [10, 25, 40, 60, 80];
const AREA_MARK_PETALS = [20, 50, 100, 180, 300];

// keepsakes: what each night sends home. They are not the groves you drew: each is a hand-made Sanctuary piece with its
// own look, homes for particular animals, and a small bonus you carry into every night.
const BUFF_TXT = {
  hp: (v) => `+${pct(v)}% max health`, dmg: (v) => `+${pct(v)}% damage`, xp: (v) => `+${pct(v)}% experience`,
  heal: (v) => `+${pct(v)}% healing`, magnet: (v) => `+${pct(v)}% pickup range`, cd: (v) => `-${pct(v)}% cooldowns`,
  speed: (v) => `+${pct(v)}% move speed`, petals: (v) => `+${pct(v)}% moonpetals`, grove: (v) => `+${pct(v)}% grove power`,
  elf: (v) => `+${pct(v)}% elf damage`, crit: (v) => `+${pct(v)}% critical chance`,
};
function pct(v) { const p = v * 100; return p >= 10 || Math.abs(p - Math.round(p)) < 0.05 ? String(Math.round(p)) : p.toFixed(1); }
// the most each bonus can add up to across the whole Sanctuary
const BUFF_CAP = { hp: 0.2, dmg: 0.12, xp: 0.15, heal: 0.25, magnet: 0.3, cd: 0.08, speed: 0.08, petals: 0.3, grove: 0.15, elf: 0.3, crit: 0.06 };
const TIER_K = [0, 1, 1.6, 2.2, 2.8, 3.5];
// stars merge like 2048: two pieces of the same star make the next star
const STAR_PTS = [0, 1, 2, 4, 8, 16];
const starOf = (pts) => (pts >= 16 ? 5 : pts >= 8 ? 4 : pts >= 4 ? 3 : pts >= 2 ? 2 : 1);
const KEEPSAKES = {
  bower: { name: 'Blossom Bower', from: 'bloom', desc: 'An arch of climbing roses with a nesting box on top.', homes: ['bunny', 'bird', 'bunny'], buff: ['heal', 0.04], col: '#ff9cc8', ess: { bloom: 0.75, root: 0.15, glow: 0.1 } },
  lantern: { name: 'Firefly Lantern', from: 'glow', desc: 'A hollow stump where the fireflies sleep by day.', homes: ['bird', 'snail', 'bird'], buff: ['xp', 0.025], col: '#7fe8ff', ess: { glow: 0.75, spore: 0.15, bloom: 0.1 } },
  burrow: { name: 'Bramble Burrow', from: 'thorn', desc: 'A snug den under a dome of friendly brambles.', homes: ['mouse', 'bunny', 'mouse'], buff: ['crit', 0.01], col: '#ff7a8a', ess: { thorn: 0.75, root: 0.15, bloom: 0.1 } },
  ring: { name: 'Mushroom Ring', from: 'spore', desc: 'Glowing toadstools in a circle. The snails say it hums.', homes: ['snail', 'mouse', 'snail'], buff: ['magnet', 0.05], col: '#ffd84a', ess: { spore: 0.75, glow: 0.15, thorn: 0.1 } },
  oak: { name: 'Hollow Oak', from: 'root', desc: 'A great old oak with a round door between its roots.', homes: ['fawn', 'bunny', 'fawn'], buff: ['hp', 0.03], col: '#a6e36b', ess: { root: 0.75, bloom: 0.15, spore: 0.1 } },
  stagstone: { name: 'Stag Stone', from: 'ancient', desc: 'A mossy standing stone where the White Stag rests.', homes: ['stag', 'fawn', 'fawn'], buff: ['grove', 0.025], col: '#ffe28a', ess: { root: 0.6, glow: 0.25, bloom: 0.15 } },
  treehouse: { name: 'Elf Treehouse', from: 'village', desc: 'Rope bridges, round windows and a lantern porch. Elves move in!', homes: ['bird', 'bunny'], buff: ['elf', 0.05], col: '#ffd27a', elves: true, ess: { root: 0.5, bloom: 0.3, glow: 0.2 } },
  oasis: { name: 'Oasis Spring', from: 'desert', land: 'desert', desc: 'Two palms and a cool spring, carried home from the dunes.', homes: ['bird', 'fawn', 'bird'], buff: ['petals', 0.05], col: '#7fd8e8', ess: { bloom: 0.45, root: 0.35, glow: 0.2 } },
  hearth: { name: 'Ember Hearth', from: 'ash', land: 'ash', desc: 'Warm stones that still remember the ashfields.', homes: ['mouse', 'snail', 'mouse'], buff: ['dmg', 0.02], col: '#ff9a52', ess: { thorn: 0.45, glow: 0.35, root: 0.2 } },
  pine: { name: 'Frost Lantern Pine', from: 'frost', land: 'frost', desc: 'A silver pine hung with little ice lanterns.', homes: ['bunny', 'bird', 'bunny'], buff: ['cd', 0.012], col: '#bfe4ff', ess: { glow: 0.45, root: 0.4, bloom: 0.15 } },
  tidepool: { name: 'Tide Pool', from: 'salt', land: 'salt', desc: 'Starfish, sea glass and a pool that never dries.', homes: ['snail', 'bird', 'snail'], buff: ['speed', 0.015], col: '#9fe6d8', ess: { spore: 0.45, bloom: 0.35, glow: 0.2 } },
};
const KS_KEYS = Object.keys(KEEPSAKES);
const KS_OF_ESS = { bloom: 'bower', glow: 'lantern', thorn: 'burrow', spore: 'ring', root: 'oak' };
const KS_OF_LAND = { desert: 'oasis', ash: 'hearth', frost: 'pine', salt: 'tidepool' };
// how much of a land you must restore for its keepsake to come home, and at which star
const LAND_KS_AT = [0, 8, 18, 30, 45, 65];

// rare friends: named animals lost somewhere in a night. Shelter one in a grove and it comes home for good.
const FRIENDS = {
  clover: { name: 'Clover', title: 'the Lucky Hare', sp: 'bunny', land: null, minT: 50, buff: ['crit', 0.02], col: '#9fe05a',
    lines: ['Four leaves, four wishes. I used one to find you.', 'Luck is not magic. Well. It is a little bit magic.', 'Stick with me and things just... work out.', 'I found a clover with five leaves once. I gave it to the Heart Tree.'] },
  dune: { name: 'Dune', title: 'the Fennec', sp: 'bunny', land: 'desert', minT: 60, buff: ['speed', 0.03], col: '#e7b877',
    lines: ['My ears can hear the sand singing. Lately it sings about you.', 'So much green! Is all of it safe to nibble? Asking for me.', 'In the desert you learn to love every drop of shade. This place is all shade. And love.'] },
  cinder: { name: 'Cinder', title: 'the Salamander', sp: 'mouse', land: 'ash', minT: 60, buff: ['dmg', 0.03], col: '#ff8a4a',
    lines: ['I hatched in the embers. Your lantern is the warmest thing I have ever seen.', 'Fire is just sunlight in a hurry.', 'The ashfields will grow back. I have seen a sprout there. A real one.'] },
  snowdrop: { name: 'Snowdrop', title: 'the Snow Hare', sp: 'bunny', land: 'frost', minT: 60, buff: ['hp', 0.05], col: '#dff2ff',
    lines: ['It is so warm here! I might have to take off my scarf. Never mind, I love my scarf.', 'Frost is pretty, but flowers are prettier. Do not tell the frost.', 'I can hop on snow without sinking. Watch! Oh. There is no snow.'] },
  pinch: { name: 'Captain Pinch', title: 'the Hermit Crab', sp: 'snail', land: 'salt', minT: 60, buff: ['petals', 0.08], col: '#ff9a8a',
    lines: ['Ahoy! This shell has seen every tide pool on the flats.', 'I am looking for a bigger shell. Know any good ones?', 'A captain never abandons ship. But a captain can move to a nicer ship. Like this one.'] },
  lumen: { name: 'Lumen', title: 'the Moon Moth', sp: 'bird', land: null, minT: 230, buff: ['xp', 0.04], col: '#d8c8ff',
    lines: ['I follow the brightest light. That is how I found you.', 'The moon and your lantern are my two favourite lamps.', 'At night I count the glowing groves. There are more every time.'] },
  pebble: { name: 'Pebble', title: 'the Pearl Snail', sp: 'snail', land: null, minT: 80, buff: ['magnet', 0.08], col: '#f4ecff',
    lines: ['My shell is a pearl. It took me nine hundred years to grow. Just kidding. Nine.', 'Shiny things find me. I do not even try.', 'Slow and steady makes the whole forest grow.'] },
  hazel: { name: 'Hazel', title: 'the Dormouse', sp: 'mouse', land: null, minT: 80, buff: ['heal', 0.06], col: '#c98a4a',
    lines: ['*yawn* I sleep a lot so I can dream a lot. Dreaming is my job.', 'I keep an acorn for everyone I love. I have a lot of acorns now.', 'Shh... everyone is napping. Even the brambles.'] },
  silverhorn: { name: 'Old Silverhorn', title: 'the Elder Stag', sp: 'stag', land: null, minT: 330, needStage: 3, buff: ['grove', 0.04], col: '#e8f4ff',
    lines: ['I remember when all of this was one forest. You are helping the land remember.', 'Every grove you grow is a song the gloom forgot.', 'Walk softly, little lantern. Every root here knows your name.'] },
};
const FRIEND_KEYS = Object.keys(FRIENDS);

// names and personalities for the animals that live at home
const NAMES = {
  bunny: ['Juniper', 'Thistle', 'Mallow', 'Biscuit', 'Clementine', 'Poppy', 'Nutmeg', 'Willow', 'Barley', 'Dandelion', 'Marshmallow', 'Bun'],
  bird: ['Skye', 'Piper', 'Robin', 'Bluebell', 'Tweed', 'Cobalt', 'Zephyr', 'Lark', 'Indigo', 'Chirp', 'Sunny', 'Trill'],
  mouse: ['Crumb', 'Pippin', 'Acorn', 'Button', 'Squeak', 'Fig', 'Morsel', 'Tuck', 'Bean', 'Nibs', 'Tilly', 'Cricket'],
  snail: ['Shelby', 'Glimmer', 'Dewdrop', 'Spiral', 'Gloop', 'Slowpoke', 'Opal', 'Drizzle', 'Moonbeam', 'Puddle', 'Trudy', 'Mossy'],
  fawn: ['Dapple', 'Fern', 'Speckle', 'Hazelnut', 'Maple', 'Sprig', 'Birch', 'Meadow', 'Autumn', 'Twig', 'Daisy', 'Bracken'],
  stag: ['Greyhorn', 'Mossbeard', 'Elderhoof', 'Oakcrown'],
};
const PERSONAS = ['cheery', 'shy', 'sleepy', 'grumpy', 'curious', 'dreamy'];
const PERSONA_NAME = { cheery: 'Cheery', shy: 'Shy', sleepy: 'Sleepy', grumpy: 'Grumpy', curious: 'Curious', dreamy: 'Dreamy' };
// what animals sound like before you learn to Speak with Animals
const SOUNDS = {
  bunny: ['*thump thump*', '*nose wiggle*', '*happy hop*'], bird: ['Tweet! ♪', 'Chirrup?', '♪ ♫ ♪'], mouse: ['Squeak!', '*whisker twitch*', 'Eep!'],
  snail: ['...', '*slow blink*', '*happy shimmer*'], fawn: ['Mrrp!', '*soft bleat*', '*tail flick*'], stag: ['*deep huff*', '*antlers glimmer*'],
};
const TALK = {
  sp: {
    bunny: ['Is that a clover? It is a clover. Oh, it is a leaf. Still nice.', 'I dug a tunnel last night. Then I dug it again. Very good tunnel.', 'My ears can hear the gloom from very far away. Right now? Nothing. Lovely.', 'Do you think the Heart Tree likes carrots? I left it one, just in case.', 'Hop, hop, hop... sorry, I was counting hops. I lost count at three.'],
    bird: ['From up high your loops look like little suns.', 'I learned a new song! It goes tweet. Then another tweet. It is a ballad.', 'The wind told me a land out there is turning green. Was that you?', 'I can see the whole Sanctuary from the top branch. It keeps getting bigger!', 'Worms are overrated. Seeds are where it is at.'],
    mouse: ['I found a crumb this big! Okay, this small. But it was tasty.', 'I keep a list of everything shiny in the Sanctuary. You are on it.', 'Shh. I am being very small and very brave right now.', 'If you ever need anything carried, I can carry one seed. Maybe two.', 'Brambles keep my burrow cozy. Nobody gets in without an invitation.'],
    snail: ['Everyone is always in such a hurry. Not me. I am exactly on time.', 'I have been heading to the pond since Tuesday. Almost there.', 'My shell glows when I am happy. Look. Look. It is glowing.', 'Rain is the best weather. Second best: you visiting.', 'I left a shiny trail so you can always find me.'],
    fawn: ['I ran all the way around the Heart Tree! Twice! I am not even tired. I am a little tired.', 'The grass here tastes like sunshine. Is that weird?', 'When I grow up I want antlers as big as the White Stag.', 'My legs are wobbly but my heart is brave.', 'Want to race? You are fast. I am faster. Probably.'],
    stag: ['This land remembers being a forest. You are helping it remember.', 'I have seen many nights. Few lanterns burned as brightly as yours.', 'The gloom is only forgetting. Every grove you grow is remembering.'],
  },
  ps: {
    cheery: ['Best day ever! Well, best since yesterday, which was also the best.', 'Hi hi hi! You are back!', 'Everything is better when you are home.'],
    shy: ['Oh! Um. Hello. I like your lantern.', 'I am not hiding. I am just... resting behind this leaf.', 'Thank you for bringing me here. I mean it.'],
    sleepy: ['Five more minutes...', '*yawn* I dreamed we planted a forest as big as the sky.', 'Is it night already? It is always night somewhere.'],
    grumpy: ['Hmph. The flowers are fine. I guess. Fine.', 'Do not tell anyone, but I like it here.', 'Too many bluebirds singing. ...Okay, it is a nice song.'],
    curious: ['What is past the gloom? Are there more of us out there?', 'How does your lantern work? Is it a tiny sun?', 'I counted every tree. There are more than yesterday!'],
    dreamy: ['The stars look like seeds. Someone should plant them.', 'I think the Heart Tree hums when it is happy.', 'Sometimes the wind smells like a place I have never been.'],
  },
  love: [
    [],
    ['You smell like moonflowers. That is a compliment.'],
    ['I saved you the softest patch of moss.', 'You are my favourite lantern-bearer. You are the only one I know, but still.'],
    ['When you are out in the night, I watch the path until you come back.', 'I told everyone you are my friend. Everyone.'],
    ['You are family now. That is just how it is.', 'I would follow your lantern anywhere. Even into the gloom. Well. Almost.'],
    ['Best friends forever. That is a promise, and I always keep those.', 'I made you something! It is a pebble. It is the best pebble.'],
  ],
};
const PET_HINT = '(learn Speak with Animals to understand them)';

// elves that move into a treehouse at home
const ELF_NAMES = ['Fennel', 'Briar', 'Lumi', 'Sorrel', 'Wren', 'Tansy', 'Alder', 'Nettle', 'Linden', 'Yarrow', 'Rowan', 'Ivy', 'Sage', 'Aspen', 'Clove', 'Laurel'];
const ELF_TALK = {
  tip: ['Gloom that falls inside a grove feeds it. Lure them in, then close the loop!', 'Small loops grow fast, big loops hold more. A good forester uses both.', 'A grove that grows into an Elf Hamlet calls my kin. We will fight beside you.', 'Loop around a Wild Stone to draw wild cards. Risky, but the rewards!', 'Every animal still safe at the end of the night walks home with you. Give them homes here!', 'Loop a keepsake onto a matching piece and it grows a star stronger. Up to five!', 'Each land sends home its own keepsake. Restore more of the land and it comes home grander.', 'Rare friends get lost in the night. Loop a grove around one and it will come home with you.', 'Pet the animals after every night. They remember kindness, and kindness makes the Heart Tree grow.', 'The Heart Tree teaches new tending gifts as it grows.'],
  lore: ['Before the gloom, all of this was one forest. We called it the Evergreen. Maybe it will be again.', 'Elves are born when a forest grows old enough to dream. That is what my grandmother says.', 'Your lantern was lit from the Heart Tree\'s very first seed. Did you know?', 'The gloom is not wicked, I think. It is just what is left when a place forgets itself.'],
  kind: {
    bloom: ['I tend the roses every morning. They tend me back.', 'A little petal dart never hurt anyone. Except the gloom.'],
    glow: ['I can hit a firefly\'s wing from across the Sanctuary. Not that I would!', 'Light arrows are just very determined moonbeams.'],
    thorn: ['I keep watch at night. Sleep easy, forester.', 'Brambles make the best fences. Ask any mouse.'],
    spore: ['Mushrooms talk to each other underground. I am learning their language.', 'My spore bombs are mostly friendly. Mostly.'],
    root: ['My shield is cut from the Heart Tree\'s fallen bark. It has never cracked.', 'Stand behind me if the gloom comes. That is what an Oak Knight is for.'],
  },
};

// tending gifts: things you can do at home. Each one's reward refills after every night you play.
const TENDING = {
  speak: { name: 'Speak with Animals', short: 'Speak', key: 'Z', lv: 1, desc: 'Understand what your animals say, and hear their thoughts as you walk by.' },
  song: { name: "Bard's Song", short: 'Song', key: 'X', lv: 2, elf: true, cd: 8, desc: 'Play a tune. Nearby animals gather round and dance.' },
  firefly: { name: 'Firefly Call', short: 'Fireflies', key: 'V', lv: 4, cd: 16, desc: 'Fireflies light the Sanctuary. Once after each night, they lead you to hidden moonpetal caches.' },
};
const TEND_KEYS = Object.keys(TENDING);

// ---- spirit evolutions: the Heart Tree awakens your critter, at a steep moonpetal price ----
// a typical night earns ~1,500–2,500 moonpetals, so even the first form takes ten or more nights of saving
const EVO_COST = [25000, 60000, 140000, 300000];
const EVO_PERKS = [
  { txt: '+8% damage, +10% max health', might: 0.08, hp: 0.1 },
  { txt: 'Your signature weapon starts at level 2 · +1 armor · +10% experience', lv2: true, armor: 1, xp: 0.1 },
  { txt: "Your critter's own bonus is 50% stronger · +8% damage", modK: 1.5, might: 0.08 },
  { txt: "Your critter's own bonus is doubled · revive once every night · +10% max health", modK: 2, revive: 1, hp: 0.1 },
];
const EVOS = {
  kit: { col: '#ffb84d', forms: ['Ember Fox', 'Sunflare Kitsune', 'Moonmoth Kitsune'] },   // three evolutions, each a new animal (03r2_kitbeast.js)
  bramble: { col: '#ff7a8a', forms: ['Thornback', 'Briar Knight', 'Rosethorn Warden', 'Elder Bramble'] },
  pip: { col: '#9fd8ff', forms: ['Starling Owl', 'Moonwise Owl', 'Stormfeather', 'Aurora Owl'] },
  moss: { col: '#9ff0a8', forms: ['Lily Frog', 'Toadstool Sage', 'Bog King', 'Rain Spirit'] },
  luna: { col: '#d8c8ff', forms: ['Dusk Moth', 'Silk Lantern', 'Moonweaver', 'Aurora Moth'] },
  ash: { col: '#ffb070', forms: ['Acorn Scout', 'Leafcloak', 'Autumn Ranger', 'Oakheart'] },
  sol: { col: '#ffe28a', forms: ['Sun Badger', 'Hearthguard', 'Goldmane', 'Solar Warden'] },
};

// ---- Sanctuary activities: forage from the night, treats, glowbugs and requests ----
// what your groves let you forage each night, one ingredient per essence
const INGR = {
  berry: { name: 'Moonberry', ess: 'bloom', col: '#ff6fa8' },
  dew: { name: 'Starlight Dew', ess: 'glow', col: '#7fe8ff' },
  hip: { name: 'Rosehip', ess: 'thorn', col: '#ff7a5a' },
  cap: { name: 'Glowcap', ess: 'spore', col: '#ffd84a' },
  acorn: { name: 'Acorn', ess: 'root', col: '#c98a4a' },
};
const INGR_KEYS = Object.keys(INGR);
const INGR_OF_ESS = { bloom: 'berry', glow: 'dew', thorn: 'hip', spore: 'cap', root: 'acorn' };
const PANTRY_CAP = 40;
// two ingredients make a treat; unknown pairs make Forager's Mix
const RECIPES = {
  tart: { name: 'Moonberry Tart', a: 'berry', b: 'berry', col: '#ff6fa8' },
  jelly: { name: 'Starberry Jelly', a: 'berry', b: 'dew', col: '#c49cff' },
  candy: { name: 'Dewdrop Candy', a: 'dew', b: 'dew', col: '#7fe8ff' },
  jam: { name: 'Rosehip Jam', a: 'hip', b: 'berry', col: '#ff5a6a' },
  bar: { name: 'Bramble Bar', a: 'hip', b: 'acorn', col: '#c46a4a' },
  stew: { name: 'Glowcap Stew', a: 'cap', b: 'cap', col: '#ffc84a' },
  soup: { name: 'Moon Soup', a: 'cap', b: 'dew', col: '#9fd8c8' },
  cookie: { name: 'Acorn Cookie', a: 'acorn', b: 'acorn', col: '#d8a868' },
  crumble: { name: 'Forest Crumble', a: 'acorn', b: 'berry', col: '#e88a7a' },
  mix: { name: "Forager's Mix", a: null, b: null, col: '#a6e36b' },
};
const RECIPE_KEYS = Object.keys(RECIPES);
// what each animal loves (a big friendship boost) and likes
const TASTES = {
  bunny: { love: 'tart', like: ['crumble', 'jam'] }, bird: { love: 'cookie', like: ['jelly', 'candy'] }, mouse: { love: 'bar', like: ['cookie', 'crumble'] },
  snail: { love: 'stew', like: ['soup', 'candy'] }, fawn: { love: 'crumble', like: ['tart', 'cookie'] }, stag: { love: 'candy', like: ['soup', 'jelly'] },
  clover: { love: 'jam', like: ['tart'] }, dune: { love: 'candy', like: ['jelly'] }, cinder: { love: 'bar', like: ['jam'] }, snowdrop: { love: 'jelly', like: ['tart'] },
  pinch: { love: 'soup', like: ['stew'] }, lumen: { love: 'candy', like: ['jelly'] }, pebble: { love: 'stew', like: ['soup'] }, hazel: { love: 'cookie', like: ['crumble'] }, silverhorn: { love: 'soup', like: ['candy'] },
};
// glowbugs drift around the Sanctuary at night: loop them to catch them. Pieces draw their own kinds.
const GLOWBUGS = {
  amber: { name: 'Amber Firefly', col: '#ffd66b', rare: 1, where: null },
  mint: { name: 'Mint Firefly', col: '#9ff0a8', rare: 1, where: null },
  rose: { name: 'Rose Firefly', col: '#ff9cc8', rare: 1, where: null },
  petal: { name: 'Petal Sprite', col: '#ffb8d8', rare: 2, where: 'bower' },
  lantern: { name: 'Lantern Beetle', col: '#ffe9a0', rare: 2, where: 'lantern' },
  glimmer: { name: 'Bramble Glimmer', col: '#ff7a8a', rare: 2, where: 'burrow' },
  wisp: { name: 'Spore Wisp', col: '#fff08a', rare: 2, where: 'ring' },
  acorn: { name: 'Acorn Glow', col: '#d8f07a', rare: 2, where: 'oak' },
  star: { name: 'Star Beetle', col: '#fffbe0', rare: 3, where: 'stagstone' },
  elfly: { name: 'Elf Lanternfly', col: '#ffc86a', rare: 3, where: 'treehouse' },
  dragon: { name: 'Oasis Dragonfly', col: '#7fd8e8', rare: 2, where: 'oasis' },
  ember: { name: 'Ember Mote', col: '#ff9a52', rare: 2, where: 'hearth' },
  frost: { name: 'Frost Mote', col: '#cfeaff', rare: 2, where: 'pine' },
  tide: { name: 'Tide Sprite', col: '#9ff4e4', rare: 2, where: 'tidepool' },
  moon: { name: 'Moon Moth', col: '#d8c8ff', rare: 3, where: 'well' },
  golden: { name: 'Golden Firefly', col: '#ffe14a', rare: 4, where: null },
};
const BUG_KEYS = Object.keys(GLOWBUGS);
const BUG_PETALS = [0, 3, 8, 16, 60];

// ---- Heartseeds and lantern paths ----
// The Heart Tree is a doorway to other realms. Each night your lantern carries its life into a dying realm,
// and the realms you heal send back Heartseeds. Planted in the Heart Tree, a seed lights a lantern path
// through the gloom to a new part of the Sanctuary, or grows a part you have.
const HUB_R = [0, 370, 440, 510, 580, 650];   // a little roomier (Dec 2026)
const AREA_R = [0, 195, 225, 255, 285, 315];
const AREA_MAX = 5;
const AREAS = {
  hub: { name: 'Heart Clearing', short: 'Clearing', col: '#ffe28a', x: 0, y: 0, desc: 'The Heart Tree, the Den, the quest board and the path into the night.', lv: ['', 'A small clearing in the gloom', 'More room for pieces', 'More room for pieces', 'More room for pieces', 'The widest clearing'] },
  well: { name: 'Moonwell Glade', short: 'Moonwell', col: '#b8a8ff', x: 860, y: 40, desc: 'The Moonwell: step into its water to reach your grove. The memory stone beside it remembers your past nights. Moon Moths gather round its light.', lv: ['', 'The Moonwell and the memory stone', 'Remembers 8 nights, more Moon Moths', 'Remembers 10 nights, more room', 'Remembers 12 nights, more Moon Moths', 'Remembers 14 nights, the most Moon Moths'] },
  picnic: { name: 'Campfire Meadow', short: 'Campfire', col: '#ffb070', x: -860, y: 40, desc: "The campfire: cook a dish from what you forage and farm, and serve it as tonight's meal. It gives you a boon for the next night, stronger for every friend at the table.", lv: ['', 'The campfire: 3 seats at the table', '4 seats, pantry holds 50', '5 seats, pantry holds 60', '6 seats, pantry holds 70', '7 seats, pantry holds 80'] },
  glade: { name: 'Firefly Glade', short: 'Glade', col: '#ffd66b', x: 560, y: -660, desc: 'Where the fireflies you catch in the night come to live. Choose a swarm here to fly with you into each night.', lv: ['', 'A swarm of 2 fireflies', 'A swarm of 3', 'A swarm of 4', 'A swarm of 5', 'A swarm of 6'] },
  garden: { name: 'Garden Grove', short: 'Garden', col: '#9fe05a', x: -560, y: -660, big: 1.35, desc: 'A field for your ingredients. Seeds are free and each grows into one crop: ripe after a night, or within a minute if watered.', lv: ['', 'A field for 10 crops', 'A field for 15', 'A field for 20', 'A field for 25', 'A field for 30'] },
};
AREAS.meadow = { name: 'Wildflower Meadow', short: 'Meadow', col: '#ffb0e0', x: 620, y: 700, big: 1.45, desc: 'Open, sunny ground to plant whatever you like: flowers, trees and the strange plants of every realm you have healed.', lv: ['', 'Open ground to plant on, and the Seed Cart', 'More room', 'More room', 'More room', 'The widest meadow'] };
AREAS.well.fixed = 1;   // the Moonwell Glade is not grown at the Heart Tree: its Heartseeds go into the grove inside it (Ben, Dec 19)
const AREA_KEYS = Object.keys(AREAS);
const PATH_KEYS = AREA_KEYS.filter((k) => k !== 'hub');
// opening a path costs one seed; growing a part costs one, one, two, then two
const areaCost = (lv) => (lv <= 0 ? 1 : Math.ceil(lv / 2));   // 1 to open, then 1, 1, 2, 2 (Dec 14: one Heartseed a night has to go further)
const SEED_MARKS = [10, 30, 50];
const PATH_W = 96;
