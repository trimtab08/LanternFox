// ---------- The tutorial, and Kyu who gives it (Dec 14, 2026) ----------
// Ben: "Let's start building out a tutorial ... really handholding at first and slowly introducing mechanics. Let's bring
// a new npc into the sanctuary to help us walk thru it."
// Kyu (art in 03y6_kyu.js) lives beside the Heart Tree. A lesson is a short list of steps: she either says something
// (tap to go on) or sets one thing to do and waits until it is done, running ahead to it while a gold arrow bobs over
// it. Only the thing she asks for answers while a step is waiting. Lessons come one at a time, each when it first
// matters; finished lessons are kept in the save (Save.d.tut.done). The night itself is taught in a practice night of
// its own (04y_practice.js), which uses the same steps and has Kyu walking beside you.
const TUT_OFF = typeof window !== 'undefined' && !!window.__LF_NOTUT;   // the test suites switch Kyu and the tutorial off
function tut() { return Save.d.tut || (Save.d.tut = { done: {} }); }
const kyuOn = () => !TUT_OFF;
function tutOn() { return !TUT_OFF && !(Save.d.set && Save.d.set.tutOff); }
const tutDone = (id) => !!(Save.d.tut && Save.d.tut.done && Save.d.tut.done[id]);
function tutFinish(id) { tut().done[id] = 1; Save.write(); }
const TUT = { les: null, i: 0, line: 0, ok: 0, entered: 0, wait: 0, stuck: 0, say0: 0 };   // what is running now (not saved)
const tutKyu = () => (G.tg ? G.tg.kyu : G.hub ? G.hub.kyu : null);
const tutTouch = () => Input.touchUsed || coarsePointer();
const tutLm = (id) => LANDMARKS.find((L) => L.id === id) || { x: 0, y: 0 };
const tutNear = (x, y, r) => { const p = G.player; return Math.hypot(p.x - x, p.y - y) < r; };
const tutAreas = () => { const a = sanct().areas || {}; let n = 0; for (const k in a) n += a[k]; return n; };
const tq = (sel) => document.querySelector(sel), tqa = (sel) => Array.from(document.querySelectorAll(sel));
const tutBeside = (id, dx, dy) => () => ({ x: tutLm(id).x + dx, y: tutLm(id).y + dy });
const tutPanning = () => { const h = G.hub; return !!(h && h.pan && G.t < h.pan.t1 + 0.4); };

// ---- a new place: Kyu comes to you (Dec 19, 2026) ----
// Ben: "When any new area opens up it should automatically draw Kyu over to you to explain how it works and walk you
// through simply with arrows pointing and guiding your clicks so you don't click the wrong things at first."
// A place that opened since the last look is "fresh": its lesson starts wherever you are, as soon as the path has
// finished lighting up. A place that was already open (an older save) has its lesson the next time you walk into it.
function tutSeenSync() {
  const T = tut(), first = !T.seen; T.seen = T.seen || {}; T.fresh = T.fresh || {};
  for (const k in AREAS) if (k !== 'hub' && areaOpen(k) && !T.seen[k]) { T.seen[k] = 1; if (!first) T.fresh[k] = 1; }
}
function tutAreaReady(k, r) { const T = tut(), A = AREAS[k]; return !!A && areaOpen(k) && !G.hub.inWG && !tutPanning() && (!!(T.fresh && T.fresh[k]) || tutNear(A.x, A.y, r)); }
const tutAreaBegin = (k, more) => () => { const T = tut(); if (T.fresh) delete T.fresh[k]; if (more) more(); };
// which place the Heart Tree lesson opens: the Firefly Glade first (Ben: "have it grow the firefly area first so you can see it")
function tutTreeTarget() { for (const k of ['glade', 'picnic', 'garden', 'meadow']) if (!areaOpen(k) && canPlant(k)) return k; for (const k of AREA_KEYS) if (canPlant(k)) return k; return null; }
// the two ingredients she has you cook with: a pair of one kind if the pantry has it, else two different ones
function tutCookPair() { const P = sanct().pantry || {}; for (const k of INGR_KEYS) if ((P[k] || 0) >= 2) return [k, k]; const one = INGR_KEYS.filter((k) => (P[k] || 0) >= 1); return one.length >= 2 ? [one[0], one[1]] : null; }
const tutDarkFam = () => { const h = G.hub; return (h && h.fams || []).find((f) => { const r = famRec(f.id); return r && r.st === 'dark'; }) || null; };
const tutPlots = () => ensurePlots().slice(0, plotCount());

// ---- the lessons at home, in the order they are offered ----
// A step is one of:
//   say:   lines she speaks (tap her box to go on). With panel: she speaks over that screen, and spot() rings the part she means.
//   goal:  one thing to do. at(): where she runs to. mark(): a gold arrow in the world. only: the one thing that answers the
//          action button. pick(): the button(s) on screen that must be tapped: a gold arrow points at the first, and no
//          other button answers. panel: the screen the step belongs to (if it is closed too soon, she goes back a step).
//          skip(): leave the step out. done(): it is finished.
const TUT_LESSONS = [
  { id: 'wake', ready: () => !G.hub.inWG, steps: [
    { say: ['There you are, little lantern-bearer!', 'I am Kyu. I am a small piece of Hoshiko, the spirit of the Heart Tree. She sent me to walk with you.'], at: () => ({ x: 0, y: 40 }) },
    { goal: () => (tutTouch() ? 'Drag anywhere to walk. Come over to Kyu!' : 'Walk with WASD or the arrow keys. Come over to Kyu!'), at: () => ({ x: -70, y: 10 }), mark: () => ({ x: G.hub.kyu.x, y: G.hub.kyu.y }), only: [], done: () => tutNear(G.hub.kyu.x, G.hub.kyu.y, 62) && !G.hub.kyu.mv },
    { say: ['Well done!', 'The Heart Tree is a doorway to dying lands. Each night we carry its light into one and bring it back to life.', 'Before the real thing, let me show you how. A practice night, just you and me.'] },
  ] },
  // the practice night (04y_practice.js) is its own game; at home this only leads you to the path, and it is marked done when the practice is finished
  { id: 'practice', ready: () => tutDone('wake') && !G.hub.inWG, steps: [
    { say: ['Ready for the practice night? Follow me to the path.'] },
    { goal: () => 'Follow Kyu to the path, then tap the glowing button', at: () => ({ x: 52, y: 206 }), mark: () => tutLm('path'), only: ['path'], swap: { id: 'tutpath', act: 'Step into the practice night' }, done: () => false },
  ] },
  // the two ways to plant a Heartseed. She makes sure you hold two, and one is kept back for the tree (tutSeedKept) so
  // that nobody plants both in the Moonwell and arrives at the second lesson with nothing in hand.
  { id: 'seed', ready: () => tutDone('practice') && !G.hub.inWG, begin: () => { const s = sanct(); if (!wg().totems.length && s.hs < 2) giveSeeds(2 - s.hs); if (!wg().totems.length && Save.d.petals < 300) Save.d.petals = 300; },   // enough for a first patch of ground and its first growth
    steps: [
    { say: ['Home again! Hoshiko left two Heartseeds here for you. A real night sends one home each dawn.', 'Heartseeds make this place grow, and there are two ways to plant one. Come, I will show you the first.'] },
    { goal: () => 'Follow Kyu to the Moonwell, then tap the glowing button', at: () => ({ x: tutLm('well').x + 64, y: tutLm('well').y + 56 }), mark: () => tutLm('well'), only: ['well'], done: () => !!G.hub.inWG },
    { say: ['This is your Moonwell grove. It is all gloom now, but it is yours to grow.', 'Bring me a Heartseed and your moonpetals, and I will plant them for you. Come and talk to me.'] },
    { goal: () => 'Walk up to Kyu and tap Plant with Kyu', mark: () => wgRitSpot(), only: ['wgrit'], pick: () => tq('#wgBar [data-act="ritOpen"]'), done: () => UI.cur === 'ritual' || !!G.hub.rit || wg().totems.length > 0 },
    { say: ['One Heartseed becomes a totem. Your moonpetals lay the ground round it and make it grow.', 'I have set it all up for you.'], panel: 'ritual', spot: () => tq('#ritual .ritfoot'), skip: () => !!G.hub.rit || wg().totems.length > 0 },
    { goal: () => { const b = tq('#ritGo'); return `Tap ${b && b.textContent.trim() ? b.textContent.trim() : 'Plant'}`; }, panel: 'ritual', pick: () => tq('#ritGo'), done: () => !!G.hub.rit || wg().totems.length > 0 },
    { goal: () => 'Watch your grove grow', only: ['wgskip'], quiet: 1, done: () => !G.hub.rit && wg().totems.length > 0 },
    { say: ['A totem! It pushes the gloom back, and the boon it carries goes with you into every night.', 'Your moonpetals laid the ground and grew it. Bring me more and the grove grows further.', 'Open Customize next time, and you can shape what the moonpetals lay down.', 'The animals you keep safe at night will come to live here.', 'Keep your other Heartseed: it is for the Heart Tree. Step back into the moon pool and I will show you.'] },
    { goal: () => 'Walk into the moon pool, then tap the glowing button to go home', at: () => ({ x: WG.x + 60, y: WG.y + 50 }), mark: () => ({ x: WG.x, y: WG.y }), only: ['wgpool'], done: () => !G.hub.inWG },
  ] },
  { id: 'tree', ready: () => tutDone('seed') && !G.hub.inWG, begin: () => { if (sanct().hs < 1) giveSeeds(1); TUT.tree = tutTreeTarget(); },
    steps: [
    { say: ['Now the other way to plant a Heartseed: at the Heart Tree.', 'Planted there, it lights a path to a new place, or grows a place you already have.'] },
    { goal: () => 'Follow Kyu to the Heart Tree, then tap the glowing button', at: () => ({ x: HEART_T.x + 70, y: HEART_T.y + 34 }), mark: () => HEART_T, only: ['heart'], swap: { id: 'tutheart', act: 'Plant your Heartseed' }, enter: () => { TUT.areas0 = tutAreas(); TUT.tree = tutTreeTarget(); TUT.treeGrow = !!TUT.tree && areaOpen(TUT.tree); }, done: () => UI.cur === 'heart' || tutAreas() > TUT.areas0 },
    { say: () => ['Each card is a place. A sealed one opens with a Heartseed.', `Let us open the ${AREAS[TUT.tree] ? AREAS[TUT.tree].name : 'next place'} first.`], panel: 'heart', spot: () => { const b = tq(`#htBody [data-act="plantHs"][data-id="${TUT.tree}"]`); return b ? b.closest('.htcard') : null; }, skip: () => !TUT.tree || tutAreas() > TUT.areas0 },
    { goal: () => { const A = AREAS[TUT.tree]; return A ? `Tap ${TUT.treeGrow ? 'Grow' : 'Open the path'} on the ${A.name}` : 'Plant your Heartseed'; }, panel: 'heart', pick: () => tq(`#htBody [data-act="plantHs"][data-id="${TUT.tree}"]`), done: () => tutAreas() > TUT.areas0 },
    { goal: () => 'Watch the lantern path light up', only: [], done: () => !tutPanning() },
    { say: ['A new path! Every place you open gives you something new to do, and I will walk you through each one.', 'So: a totem in the Moonwell makes you stronger at night. A seed at the tree gives you more to do at home. From here on, you choose.', 'That is the heart of it: light a land at night, and plant what it sends home.'] },
  ] },

  // ---- each place, the moment it opens: she comes to you, leads you there and has you do the thing once ----
  { id: 'glade2', ready: () => tutAreaReady('glade', 210),
    begin: tutAreaBegin('glade', () => { const s = sanct(); s.jar = s.jar || {}; s.bugs = s.bugs || {}; TUT.gift = !BUG_KEYS.some((k) => (s.jar[k] || 0) > 0); if (TUT.gift) { s.jar.amber = 1; s.bugs.amber = Math.max(1, s.bugs.amber || 0); saveSanct(); } }),
    steps: [
    { say: ['The Firefly Glade is open! Come, I will show you what it is for.'] },
    { goal: () => 'Follow Kyu to the Firefly Stump, then tap the glowing button', at: tutBeside('glowstump', 66, 56), mark: () => tutLm('glowstump'), only: ['glowstump'], done: () => UI.cur === 'glade' },
    { say: () => ['Fireflies live here. In the night, touch one or run a loop round it to catch it.', TUT.gift ? 'I caught an Amber Firefly for you, to start you off.' : 'You have caught some already. Well done!', 'A swarm flies with you into each night, and every firefly in it brings a small gift.'], panel: 'glade', spot: () => tq('#glBody .glbugs') },
    { goal: () => 'Tap a firefly to add it to your swarm', panel: 'glade', pick: () => tqa('#glBody button.glb:not([disabled])'), skip: () => (sanct().swarm || []).length > 0, done: () => (sanct().swarm || []).length > 0 },
    { say: ['There! It flies with you tonight.', 'Grow the glade with more Heartseeds and your swarm can be bigger.'], panel: 'glade', spot: () => tq('#glBody .glswarm') },
    { goal: () => 'Tap Done', panel: 'glade', pick: () => tq('#glade [data-act="back"]'), done: () => UI.cur !== 'glade' },
    { say: ['That is the glade. Every new kind of firefly you catch pays moonpetals too.'] },
  ] },
  { id: 'picnic2', ready: () => tutAreaReady('picnic', 210),
    begin: tutAreaBegin('picnic', () => { const s = sanct(); s.pantry = s.pantry || {}; TUT.gift = !tutCookPair(); if (TUT.gift) { s.pantry.berry = Math.max(2, s.pantry.berry || 0); saveSanct(); } TUT.cook = tutCookPair() || ['berry', 'berry']; }),
    steps: [
    { say: ['The Campfire Meadow is open! Come and cook with me.'] },
    { goal: () => 'Follow Kyu to the campfire, then tap the glowing button', at: tutBeside('picnic', 70, 60), mark: () => tutLm('picnic'), only: ['picnic'], enter: () => { TUT.cook = tutCookPair() || TUT.cook; UI.kA = null; UI.kB = null; UI.kGame = null; }, done: () => UI.cur === 'kitchen' },
    { say: () => ['This is your pantry: what the night foraged and the garden grew.', TUT.gift ? 'I brought you two Moonberries to start with.' : 'You have enough to cook with already.', 'Two ingredients make a dish.'], panel: 'kitchen', spot: () => tq('#kPantry') },
    { goal: () => `Tap ${INGR[TUT.cook[0]].name}`, panel: 'kitchen', pick: () => tq(`#kPantry [data-id="${TUT.cook[0]}"]`), skip: () => !!UI.kA || !!UI.kGame || treatCount() > 0, done: () => !!UI.kA },
    { goal: () => `Tap ${INGR[TUT.cook[1]].name}${TUT.cook[0] === TUT.cook[1] ? ' again' : ''}`, panel: 'kitchen', pick: () => tq(`#kPantry [data-id="${TUT.cook[1]}"]`), skip: () => (!!UI.kA && !!UI.kB) || !!UI.kGame || treatCount() > 0, done: () => !!UI.kA && !!UI.kB },
    { goal: () => 'Tap Cook', panel: 'kitchen', pick: () => tq('#kCook [data-act="kCook"]'), skip: () => !!UI.kGame || treatCount() > 0, done: () => !!UI.kGame },
    { goal: () => 'Tap Stir now! Try for the green', panel: 'kitchen', pick: () => tq('#kCook [data-act="kStir"]'), skip: () => treatCount() > 0, done: () => !UI.kGame && treatCount() > 0 },
    { say: ['You cooked a pot!', 'One dish can be served as tonight\'s meal. It is a boon for your next night, and every friend at the table makes it stronger.'], panel: 'kitchen', spot: () => tq('#kMeal'), skip: () => !!mealNow() },
    { goal: () => 'Tap your dish to serve it tonight', panel: 'kitchen', pick: () => tq('#kMeal [data-act="kServe"]'), skip: () => !!mealNow(), done: () => !!mealNow() },
    { say: ['Tonight you carry that meal with you.', 'Animals you keep safe in the night come to live with you, and they sit at this table. A fuller table means a stronger meal.'] },
  ] },
  { id: 'garden2', ready: () => tutAreaReady('garden', 240), begin: tutAreaBegin('garden'),
    steps: [
    { say: ['The Garden Grove is open! Seeds are free here. Come.'] },
    { goal: () => 'Follow Kyu to the Seed Box, then tap the glowing button', at: tutBeside('seedbox', 56, 50), mark: () => tutLm('seedbox'), only: ['seedbox'], done: () => UI.cur === 'garden' },
    { say: ['This is your field. Each seed grows into one ingredient for the campfire.'], panel: 'garden', spot: () => tq('#gdBody .gdsow') || tq('#gdBody .gdgrid') },
    { goal: () => 'Tap a crop to sow every empty place', panel: 'garden', pick: () => tqa('#gdBody [data-act="gPlantAll"]'), skip: () => !tutPlots().some((P) => !P.k), done: () => !tutPlots().some((P) => !P.k) },
    { goal: () => 'Tap Done', panel: 'garden', pick: () => tq('#garden [data-act="back"]'), done: () => UI.cur !== 'garden' },
    { say: ['Sown! They are ripe after your next night.', 'Water a crop and it is ripe within a minute.'] },
    { goal: () => 'Walk up to a crop, then tap the glowing button to water it', at: () => { const q = plotPos(0); return { x: q.x - 60, y: q.y + 80 }; }, mark: () => { const P = tutPlots(), i = P.findIndex(canWater); return i < 0 ? null : plotPos(i); }, only: ['plot'],
      skip: () => !tutPlots().some(canWater), done: () => tutPlots().some((P) => P.k && (P.w || P.wc === sanct().cyc)) },
    { say: ['Watered! When a crop glows it is ripe: walk up to it to pick it.', 'The Seed Box can also call the animals to water the whole field for a few moonpetals.'] },
  ] },
  { id: 'meadow2', ready: () => tutAreaReady('meadow', 230),
    begin: tutAreaBegin('meadow', () => { TUT.gift = Save.d.petals < 40; if (TUT.gift) { Save.d.petals = 40; Save.write(); } }),
    steps: [
    { say: ['The Wildflower Meadow is open: ground to plant whatever you like.'] },
    { goal: () => 'Follow Kyu to the Seed Cart, then tap the glowing button', at: tutBeside('seedcart', 60, 54), mark: () => tutLm('seedcart'), only: ['seedcart'], done: () => UI.cur === 'seedcart' || !!G.hub.holdDecor },
    { say: () => ['The cart sells plants from home, and from every land you have lit.', TUT.gift ? 'Here are a few moonpetals for your first one.' : 'Pick one you like.'], panel: 'seedcart', spot: () => tq('#scBody .scgrid'), skip: () => !!G.hub.holdDecor },
    { goal: () => 'Tap a plant to buy it', panel: 'seedcart', pick: () => tqa('#scBody .scitem:not([disabled])'), skip: () => !!G.hub.holdDecor, done: () => !!G.hub.holdDecor },
    { goal: () => 'Follow Kyu to the open grass, then tap Plant here', at: () => ({ x: AREAS.meadow.x + 70, y: AREAS.meadow.y + 60 }), mark: () => ({ x: AREAS.meadow.x + 10, y: AREAS.meadow.y + 40 }), only: ['plantdecor'], enter: () => { TUT.dec0 = (sanct().decor || []).length; }, tick: () => { if (!G.hub.holdDecor) tutJump(1); }, done: () => (sanct().decor || []).length > TUT.dec0 },
    { goal: () => 'Tap Done planting', only: [], pick: () => tq('#hubDone'), skip: () => !G.hub.holdDecor, done: () => !G.hub.holdDecor },
    { say: ['Lovely! Walk up to a plant to dig it up again, for half its price back.', 'Tansy sells the same plants from her cart in the clearing.'] },
  ] },
  { id: 'field2', ready: () => tutAreaReady('field', 220), begin: tutAreaBegin('field'),
    steps: [
    { say: ['A lost familiar came home with you! It waits in the Field of Familiars, as a shadow.'], skip: () => !tutDarkFam() },
    { goal: () => 'Follow Kyu to the shadow, then tap the glowing button', at: () => { const f = tutDarkFam(); return f ? { x: f.x + 60, y: f.y + 40 } : { x: AREAS.field.x + 30, y: AREAS.field.y + 96 }; }, mark: () => { const f = tutDarkFam(); return f ? { x: f.x, y: f.y } : null; }, only: ['fam'], skip: () => !tutDarkFam(), done: () => UI.cur === 'fam' },
    { say: ['It needs its favourite dish, three helpings, to be itself again.', 'Cook that dish at the campfire and bring it here. Then you can walk the night as this familiar.'], panel: 'fam', spot: () => tq('#famBody') },
    { goal: () => 'Tap Done', panel: 'fam', pick: () => tq('#fam [data-act="back"]'), done: () => UI.cur !== 'fam' },
    { say: ['Lost familiars wait here as shadows. Each one hides in its own land, once your forest there is big enough.'] },
  ] },
  // the quest board, as the guide to what to do next (Ben: "make sure Kyu walks you through the quest board so you can use that as a guide")
  { id: 'board2', ready: () => tutDone('tree') && !G.hub.inWG && !tutPanning(), steps: [
    { say: ['One more thing to show you: the quest board. It is the best guide to what to do next.', 'Follow me.'] },
    { goal: () => 'Follow Kyu to the quest board, then tap the glowing button', at: tutBeside('board', 58, 40), mark: () => tutLm('board'), only: ['board'], done: () => UI.cur === 'quests' },
    { say: ['Today has three small tasks. They change every day.', 'Finish all three and the board pays a Heartseed.'], panel: 'quests', spot: () => tq('#qTasks ul.qlist') },
    { say: ['This week has three bigger ones. Each pays moonpetals and a Heartseed.'], panel: 'quests', spot: () => tqa('#qTasks ul.qlist')[1] || null },
    { goal: () => 'A task is finished! Tap Claim', panel: 'quests', pick: () => tq('#qTasks [data-act="taskClaim"]'), enter: () => { TUT.claim0 = tqa('#qTasks [data-act="taskClaim"]').length; }, skip: () => !tq('#qTasks [data-act="taskClaim"]'), done: () => tqa('#qTasks [data-act="taskClaim"]').length < TUT.claim0 },
    { say: ['Below those are the quests: bigger goals that pay moonpetals by themselves, the moment you finish one.', 'When you wonder what to do next, look here. A Claim button means a reward is waiting.'], panel: 'quests', spot: () => tq('#qlist') },
    { goal: () => 'Tap Done', panel: 'quests', pick: () => tq('#quests [data-act="back"]'), done: () => UI.cur !== 'quests' },
    { say: ['A gold dot on the Menu button means a task is ready to claim.'] },
  ] },
  // and off into the first real night: a pointer to the path, nothing locked
  { id: 'go', loose: 1, ready: () => tutDone('board2') && Save.d.stats.runs === 0 && !G.hub.inWG && !tutPanning(), begin: () => { tutFinish('go'); TUT.goT = 0; }, steps: [
    { say: ['That is everything at home for now. The real night is waiting!', 'Step onto the path whenever you are ready. I will be here when you come back.'] },
    { goal: () => 'Step onto the path into the night', at: () => ({ x: 52, y: 206 }), mark: () => tutLm('path'), tick: (dt) => { TUT.goT += dt; }, done: () => !!G.hub.inWG || TUT.goT > 45 },
  ] },
  { id: 'spirit', ready: () => Save.d.stats.runs >= 3 && tutDone('tree') && !G.hub.inWG && tutNear(HEART_T.x, HEART_T.y, 150), steps: [
    { say: ['My bigger self waits inside the tree, in the Spirit Realm.', 'When you have gathered a great many moonpetals, Hoshiko can change your shape into something stronger.'], at: () => ({ x: HEART_T.x + 70, y: HEART_T.y + 34 }) }] },
];

// Ben: "We have to be careful of players using all seeds in the moonwell, that could break the tutorial loop explain the
// tree as well." Until the Heart Tree lesson is done, the Moonwell grove will not take your last Heartseed.
function tutSeedKept() { return tutOn() && !tutDone('tree') && (sanct().hs || 0) <= 1; }

// ---- what Kyu says when you just walk up and talk to her ----
function tutAdvice() {
  const s = sanct(), out = [], pan = s.pantry || {};
  if (s.hs > 0) out.push(`You have ${s.hs === 1 ? 'a Heartseed' : s.hs + ' Heartseeds'} to plant: at the Heart Tree for a new place, or in the Moonwell grove as a totem.`);
  if (blankTotems()) out.push('A totem in your Moonwell grove is still blank. Walk up to it and carve a boon.');
  if (areaOpen('picnic') && !mealNow() && (treatCount() || INGR_KEYS.reduce((n, k) => n + (pan[k] || 0), 0) >= 2)) out.push('Nothing is cooked for tonight. A meal at the campfire is a boon for the night.');
  if (tasksReady()) out.push('The quest board has a task you can claim.');
  if (!out.length) out.push(pick(['The night is waiting. Every land you light sends a Heartseed home.', 'I like it here. It is quiet, and it smells of moss.', 'Hoshiko is proud of you. She would never say so, so I am saying it.', 'Nine tails are a lot to keep clean. Worth it.']));
  return out.slice(0, 2);
}
function tutTalk() { if (TUT.les) return; Snd.play('click'); TUT.les = { id: '_talk', free: 1, steps: [{ say: tutAdvice() }] }; TUT.i = 0; TUT.line = 0; TUT.ok = 0; TUT.entered = 0; TUT.say0 = performance.now(); kyuCheer(0.5); tutUiSync(); }

// ---- running a lesson ----
function tutStep() { const L = TUT.les; return L ? L.steps[TUT.i] || null : null; }
function tutSay(st) { return st && st.say ? (typeof st.say === 'function' ? st.say() : st.say) : null; }
function tutPick() { if (!tutOn() || !G.hub) return null; tutSeenSync(); for (const L of TUT_LESSONS) if (!tutDone(L.id) && L.ready()) return L; return null; }
function tutBegin(L) { TUT.les = L; TUT.i = 0; TUT.line = 0; TUT.ok = 0; TUT.entered = 0; TUT.stuck = 0; TUT.say0 = performance.now(); TUT.skipAsk = 0; if (L.begin) L.begin(); if (tutKyu()) kyuCheer(0.4); tutUiSync(); }
function tutEnd() { const L = TUT.les; TUT.les = null; TUT.wait = 1.2; if (L && !L.free) tutFinish(L.id); if (L && L.onEnd) L.onEnd(); tutUiSync(); }
function tutGo(i) { TUT.i = i; TUT.line = 0; TUT.ok = 0; TUT.entered = 0; TUT.stuck = 0; TUT.say0 = performance.now(); if (!tutStep()) tutEnd(); else tutUiSync(); }
function tutAdvance() { const was = tutStep(); if (was && was.exit && TUT.entered) was.exit(); tutGo(TUT.i + 1); }
function tutJump(i) { tutGo(i); }   // back to an earlier step (the thing it needed was put away)
// a step that belongs to a screen, and the screen was closed before it was done: back to the step that opens the screen
function tutRewind() { const S = TUT.les.steps; let j = TUT.i - 1; while (j > 0 && S[j].panel) j--; tutGo(Math.max(0, j)); }
// a tap on her box, or the action key: the next thing she says. Returns true if she had something to say.
function tutNext() {
  const st = tutStep(), say = tutSay(st); if (!say) return false;
  Snd.play('click'); TUT.line++; TUT.say0 = performance.now();
  if (TUT.line >= say.length) tutAdvance(); else tutUiSync();
  return true;
}
// "Skip" on her box (tap it twice): this lesson is over and will not come back. Nobody can be left stuck in one.
function tutSkip() {
  const L = TUT.les; if (!L || L.free || G.tg) return;
  if (!(TUT.skipAsk && performance.now() - TUT.skipAsk < 3500)) { TUT.skipAsk = performance.now(); Snd.play('click'); tutUiSync(); return; }
  Snd.play('click'); TUT.les = null; TUT.wait = 2.5; TUT.skipAsk = 0; tutFinish(L.id); const T = tut(); if (T.fresh) for (const k in T.fresh) delete T.fresh[k]; tutUiSync();
}
function tutRun(dt) {
  if (!TUT.les) { TUT.wait -= dt; if (TUT.wait > 0) return; TUT.wait = 0.4; const L = tutPick(); if (L) tutBegin(L); return; }
  const st = tutStep(); if (!st) { tutEnd(); return; }
  if (st.panel && !TUT.ok && UI.cur !== st.panel && !(st.done && st.done())) { tutRewind(); return; }
  if (!TUT.entered) { if (st.skip && st.skip()) { tutAdvance(); return; } TUT.entered = 1; if (st.enter) st.enter(); tutUiSync(); }
  if (st.say) return;
  if (!TUT.ok && st.done()) { TUT.ok = G.t; kyuCheer(); if (!G.testMode) Snd.play('friend'); tutUiSync(); }
  if (!TUT.ok && st.tick) st.tick(dt);   // only while the thing is still to do
  if (TUT.ok && G.t - TUT.ok > (st.panel || tutOpens(st) ? 0.45 : 0.9)) tutAdvance();
}
// the next step belongs to a screen that this step has just opened: go on quickly, before anything else there is tapped
function tutOpens(st) { const nx = TUT.les && TUT.les.steps[TUT.i + 1]; return !!(nx && nx.panel && UI.cur === nx.panel); }
function tutHubLoop(poly) { const k = G.hub && G.hub.kyu; if (k && !TUT.les && inPoly(k.x, k.y, poly)) kyuCheer(); }   // run a ring round her at home and she jumps for joy
function tutRunStart() { if (!kyuOn()) return; TUT.les = null; tutUiSync(); }
function tutNightEnd() { tutUiSync(); }

// ---- Kyu herself ----
function kyuSeat() { const h = G.hub; return h && h.inWG ? { x: WG.x + 98, y: WG.y + 88 } : { x: HEART_XY.x + 82, y: HEART_XY.y + 96 }; }
function kyuEnsure() {
  const h = G.hub; if (!h) return null;
  if (!h.kyu) { const q = kyuSeat(); h.kyu = { kyu: 1, x: q.x, y: q.y, face: -1, walk: 0, mv: 0, talk: 0, cheer: 0, look: 0, wx: q.x + 20, wy: q.y - 36, inWG: !!h.inWG, born: G.t }; }
  return h.kyu;
}
function kyuCheer(from) { const k = tutKyu(); if (!k) return; k.cheer = from || 0.01; if (!G.testMode && G.parts.length < 500) for (let i = 0; i < 7; i++) { const a = rnd() * TAU; G.parts.push({ x: k.x, y: k.y - 26, vx: Math.cos(a) * rr(40, 110), vy: Math.sin(a) * rr(40, 110) - 40, life: 0.7, max: 0.7, sz: 2.2, col: i % 2 ? '#ffe28a' : '#bfe9ff', glow: true, drag: 2 }); } }
function kyuPoof(k, x, y) { if (!G.testMode) { burst(k.x, k.y - 20, 10, '#fff1c8', 90, 0.5); burst(x, y - 20, 12, '#ffe9a8', 110, 0.6); } k.x = x; k.y = y; k.wx = x + 20; k.wy = y - 36; }
function tutHubEnter() { TUT.les = null; TUT.wait = 0.9; if (kyuOn()) kyuEnsure(); tutUiSync(); if (wg().pend) ritFlush(); }   // a ritual the game closed on is settled as soon as you are home
function tutHubUpdate(dt) {
  const h = G.hub; if (!h || G.state !== 'hub' || !kyuOn()) return;
  const k = kyuEnsure(), panel = UI.cur && UI.cur !== 'hub';
  if (k.inWG !== !!h.inWG) { k.inWG = !!h.inWG; const q = kyuSeat(); kyuPoof(k, q.x, q.y); }   // she goes where you go
  const st0 = tutStep();
  if (!panel || (TUT.les && st0 && (st0.panel || st0.done))) tutRun(dt);   // a lesson goes on while one of its screens is open
  kyuMove(k, dt, tutStep(), kyuSeat());
  tutUiSync();
}
// where she wants to be: where the step sends her, else beside you while she is teaching, else her seat (seat is null in the practice night: she stays beside you)
function kyuMove(k, dt, st, seat) {
  const p = G.player;
  let tx, ty;
  if (st && st.at) { const q = st.at(); tx = q.x; ty = q.y; }
  else if (TUT.les || !seat) { const d = Math.hypot(p.x - k.x, p.y - k.y); if (d > 96 || k.mv > 0.5) { tx = p.x - (p.face || 1) * 54; ty = p.y + 10; } else { tx = k.x; ty = k.y; } }
  else { tx = seat.x; ty = seat.y; }
  let dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy);
  if (d > 760) { kyuPoof(k, tx + rr(-20, 20), ty + rr(-10, 10)); dx = dy = d = 0; }
  const moving = d > 7;
  if (moving) { const v = Math.min(d, 270 * dt); k.x += dx / d * v; k.y += dy / d * v; k.face = dx > 0 ? 1 : -1; k.walk += dt * 14; }
  else if (Math.abs(p.x - k.x) > 6) k.face = p.x > k.x ? 1 : -1;
  k.mv += ((moving ? 1 : 0) - k.mv) * Math.min(1, dt * 10); if (k.mv < 0.02) k.mv = 0;
  k.talk += ((st && st.say ? 1 : 0) - k.talk) * Math.min(1, dt * 8); if (k.talk < 0.02) k.talk = 0;
  if (k.cheer > 0) { k.cheer += dt / 0.75; if (k.cheer >= 1) k.cheer = 0; }
  k.look += (clamp((p.x - k.x) / 120, -1, 1) * k.face - k.look) * Math.min(1, dt * 6);
  // the thing she is asking for (k.wm) gets a gold arrow and a ring (05l_tutui.js); k.wx/k.wy are no longer drawn
  const m = st && st.mark ? st.mark() || null : null, fx = m ? m.x : k.x + k.face * 21, fy = m ? m.y - 58 : k.y - 36;
  const e = Math.min(1, dt * (m ? 5 : 12)); k.wx += (fx - k.wx) * e; k.wy += (fy - k.wy) * e; k.wm = m;
}
function drawKyuEnt(k) {
  wt(); ctx.save(); ctx.translate(k.x, k.y); const s = 1.16; ctx.scale(k.face * s, s);
  const pop = Math.min(1, (G.t - k.born) / 0.35); if (pop < 1) ctx.scale(pop, pop);
  drawKyu(ctx, { t: G.t, walk: k.walk, mv: k.mv, talk: k.talk, cheer: k.cheer, look: k.look, happy: TUT.ok > 0 && G.t - TUT.ok < 0.9 });
  ctx.restore();
}

// ---- what answers while she is teaching: only the thing she asks for ----
const KYU_T = { id: 'kyu', name: 'Kyu', act: 'Talk to Kyu' }, TUT_SWAP_T = { id: '' };
function hubTarget() {
  let t = hubTarget0(); const h = G.hub;
  if (!kyuOn() || !h || !h.kyu) return t;
  const st = tutStep(), k = h.kyu, p = G.player;
  if (t && t.id === 'wgskip') return t;   // the ritual's Skip always answers
  if (st && st.say) return null;
  if (st && st.only) {
    if (!t || !st.only.includes(t.id)) { t = null; if (!h.inWG) for (const L of promptMarks()) if (st.only.includes(L.id) && Math.hypot(p.x - L.x, p.y - L.y) < L.r + 26) { t = L; break; } if (!t) return null; }
    if (st.swap) { TUT_SWAP_T.id = st.swap.id; TUT_SWAP_T.act = st.swap.act; TUT_SWAP_T.name = t.name; TUT_SWAP_T.x = t.x; TUT_SWAP_T.y = t.y; return TUT_SWAP_T; }
    return t;
  }
  if (!TUT.les && !h.holdDecor && !h.visit && !h.inWG && Math.hypot(p.x - k.x, p.y - k.y + 6) < 46) { KYU_T.x = k.x; KYU_T.y = k.y; return KYU_T; }
  return t;
}
function hubInteract() {
  const st = tutStep(), t = G.hub && G.hub.near;
  if (kyuOn() && st && st.say) { tutNext(); return true; }
  if (t && t.id === 'kyu') { tutTalk(); return true; }
  if (t && t.id === 'tutpath') { if (!tutDone('wake')) tutFinish('wake'); startPractice(); return true; }
  if (t && t.id === 'tutheart') { Snd.play('click'); TUT.tree = tutTreeTarget() || TUT.tree; UI.heart(TUT.tree); return true; }
  return hubInteract0();
}
// a new game goes home first, where Kyu is waiting
function tutWantsHome() { return tutOn() && !tutDone('practice'); }
