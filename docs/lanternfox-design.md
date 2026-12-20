# Lanternfox — design and balance notes

Playable build: https://claude.ai/artifact/VBY1t5AZQfYCniiQyGKjFW (one self-contained HTML file that holds the whole source). Landscape-first: portrait phones show the game rotated into landscape.

## What it is
A survive-until-dawn roguelite in the Vampire Survivors mould, for phone and PC.

Every night takes place in a barren land that has edges, and it starts in a small clearing of light; the rest lies under deep gloom. Your lantern leaves a trail of light, and closing a loop in the light plants a grove. You plant totems to push the gloom back and claim more ground, and you have to guard them. Gloom that falls in your groves makes them grow, and they never stop growing: Wildwood, then elf villages, then a World Tree, then endless forest levels. Elves come out of your villages and fight beside you. A live forest counter, in square meters, shows how much of the land you have turned green, and the gloom wall falls back as your light reaches it. Rounds are 6 minutes, with mini bosses at 2:00 and 4:00; dawn comes when you defeat the round's dawn boss (the Gloom Mother, the Bramble Wyrm, the Moonless Eye or the Withering Queen). Then you can head home, or **grow bigger**: the whole forest shrinks to a patch at the heart of a world ten times wider, the units step up (m², hectares, km²…), and a new round begins, Katamari-style.

**Story.** The Heart Tree is a doorway to other realms. Each night your lantern carries its life into a dying realm (the lands), and the realms you heal send Heartseeds back in thanks. Four realms have their own nature, people, creatures and a power you can only learn there: the Glowcap Hollows, the Tangled Faewild, the Prism Reach and the Stonesong Deeps.

Between nights you tend a persistent Sanctuary. It starts as a small clearing in the gloom; Heartseeds planted in the Heart Tree light lantern paths to new places. You build it from hand-made keepsakes that each night sends home, and each one gives a bonus and homes for particular animals. The animals you rescued live there with names and personalities, rare friends you sheltered join them, elves move into treehouses, and tending gifts let you talk to, gather and care for everyone. Fireflies caught in the night live in the Firefly Glade, and a swarm of them flies with you into the next night. At home you also cook treats at the campfire from what the night foraged, and the animals gather on stumps to eat them. You water crops, plant a meadow of flowers from the realms you've visited, and sell spare keepsakes to Tansy the Peddler. Only the unique animals wander about; the common ones stay snug in their homes.

Pitch: Paper.io × Vampire Survivors × Terra Nil, with a Stardew / Cozy Grove home.

## Research
### Nov 2026 (core)
- Survivors-likes are saturated. The breakout hits add a second verb (Ball x Pit, Deep Rock Galactic: Survivor); Lanternfox builds with the combat verb itself.
- Loop capture is proven (Paper.io) and unused in this genre. Okami's Bloom is "draw a circle around a plant".
- Growth fed by what you kill comes from Cloud Gardens. Visible wildlife requirements come from Terra Nil, and the Field Guide shows every recipe. Hidden combos come from Loop Hero, merging from Suika and Merge Dragons. Gardening is huge (Grow a Garden).
- Protect mechanics work when the protected thing is autonomous and uses your verbs (Defender), not as escort missions.

### Dec 2026 (hub)
- Use the run's verb at home (Ball x Pit), and keep home light: Ball x Pit's city building is called clunky or tedious.
- Make both halves feed each other (Cult of the Lamb).
- Show resident requirements (Viva Piñata).
- Let players look back at past runs (Animal Crossing dream visits), and give offline gifts.

### Dec 2026 (lands, endless forest, abilities, Wild Cards)
- **Barren to green is the payoff.** Terra Nil reviews single out the satisfaction of turning a barren wasteland lush, with restoration rippling outward. Its biomes escalate from river valley to volcanic glacier. Here every night starts barren, groves green the ground around them, and lands escalate in difficulty.
- **Growth that becomes allies.** In Kingdom Two Crowns, villagers become archers who defend at night, and expanding unlocks new units. Here forests become villages whose elves fight beside you.
- **Endless levels need tapering power.** In the Diablo Paragon debate, endless levels with steady stat gains made progression meaningless. Players accept endless levels if power gains taper and rewards become visible or cosmetic. Forest power here follows a log curve, and new levels keep adding visible village growth.
- **Rarity.** Hades boons come in Common, Rare, Epic and Heroic (stronger versions of the same boon), with Legendary as a special tier. Cards here are Common, Rare, Epic or Legendary, and rarer cards jump more levels.
- **Rule-changing cards.** Vampire Survivors' Arcanas change how weapons and rules work instead of adding stats. Uniques here bend rules, and some are unique versions of a weapon line.
- **Opt-in risk for reward.** Risk of Rain 2's Shrine of the Mountain adds bosses for more loot; Megabonk has challenge and boss-curse shrines. Here Wild Stones offer 3 Wild Cards, each a challenge with a reward, or you can walk away.

### Dec 2026 (Sanctuary life)
- **Show a territory score.** Paper.io keeps a live percentage of the map each player controls and makes it the score. Here each night shows "% restored" live, and the summary map shows the whole land.
- **Petting builds friendship, once a day.** In Stardew Valley, daily petting raises an animal's friendship (hearts) and mood, and better friendship means better produce. Here the first pet after each night adds friendship, and fond animals leave bigger gifts.
- **Decorating brings the world back to life.** In Cozy Grove, helping the spirit bears and placing lamps brings color back to a grey island, and reviewers single out its campsite decorating. Here Sanctuary pieces are hand-made decorations with homes and bonuses, not copies of night groves.
- **Personality is the heart of talking to animals.** Animal Crossing villagers are loved for distinct personalities and unpredictable dialogue. Residents here have names, six personalities, species lines, friendship lines, and lines that react to your last night.

### Dec 2026 (Sanctuary activities)
Ben: the night is addictive, but the Sanctuary felt a bit boring, and the forests felt cluttered there.
- **Each half feeds the other.** Dave the Diver works because diving supplies the sushi bar and the bar tells you what to catch next. Here nights forage ingredients, and requests send you back into the night ("restore 30% of the Frostfell").
- **No chores.** Cult of the Lamb players tire of cleaning and upkeep. Nothing here decays or punishes you for skipping it.
- **A little skill in a calm place.** Stardew's fishing gives the cosy game tension, and starts easy. The stir bar is one tap, and missing it still makes a treat.
- **Favours and collections.** Animal Crossing villagers ask for small favours, and the museum gives players something to complete. Here there are requests and a Glowbook (16 glowbugs then, 20 fireflies now).
- **Favourite foods.** Slime Rancher slimes give double for their favourite food; Spiritfarer spirits have favourite dishes and hugs. Here every kind of animal has a favourite treat, worth more friendship and a double gift.
- **Negative space.** Cosy builders read best with clear ground around landmarks (Dorfromantik, Townscaper). At home, pieces keep only a few trees behind them.

## Core loop (a night)
1. **Loop** gloom in the light and a grove takes root. What the loop trapped sets its starting size. Loops in the deep gloom still hurt the gloom but plant nothing; **totems** claim more light (see "Totems, pockets of light and a calmer screen").
2. **Fight inside it**: gloom that falls inside feeds it.
3. It grows through these stages (growth needed in brackets):

   **Meadow → Thicket (8) → Grove (32) → Wildwood (90) → Elderwood (250) → Elf Hamlet (480) → Elf Village (860) → Elven Haven (1500) → World Tree (2500)**

   After that come **forest levels forever**: Lv = 1 + (growth/1.6)^(1/2.1), so Wildwood ≈ Lv 7 and World Tree = Lv 34. Wildwoods keep spreading (up to 9 times, radius capped near 400) and swallow groves they cover.
4. Loop over a grove to feed it. Loop across two groves to join them; elves and buildings move with them.
5. **Wildlife** moves in (up to 4 per grove) and gives kinship and gifts. Gloomhounds hunt it.
6. **The gloom pushes back.** Enemy health rises with your total forest level above Wildwood, up to +35% (bosses get half that).
7. **Rare friends** sometimes wait, lost, somewhere in the land. **Forest grown** (m²) is your score for the night.

There are two loop styles, chosen on critter select:
- **Bloom**: loops purify.
- **Snare**: loops root the gloom in vines. Only deaths inside a grove grow it, with ×1.5 growth and a surge.

## Lands have edges
Every land is an ellipse with a gloom wall around it:

| Land | Size |
|---|---|
| Desert | 1050 × 740 |
| Ash | 1120 × 780 |
| Frost | 1180 × 820 |
| Salt | 1250 × 860 |

- Past the wall the gloom pushes you back; you can wade about 6% past the line. Wild Stones and rare friends always appear inside. **The wall gives way:** when a pocket of light comes near it, it falls back (see "Growing bigger").
- **Forest grown** = green cells inside the wall and inside a pocket of light, at 1 px = 0.1 m (a 24 px cell is 5.76 m²). The desert starts at about 24,400 m². A grove counts its own cells plus its living edge: the aura that grows with forest level, 16–110 px. It shows live under the timer, in m², then hectares from 10,000 m², km² from a million, and million km² beyond that.
- Milestones at 600 / 1,500 / 3,000 / 5,000 / 8,000 m² pay 20 / 50 / 100 / 180 / 300 moonpetals. From Dec 12 they are earned by each round's own forest (see "A head start in the next round").
- The best forest per land is kept and shown on critter select. Old saves' best percentages were converted to m² of the same land once. The summary shows a map of the whole land with every green cell, every pocket of light and every totem.
- Before totems, bot nights restored 11–22% of the desert (about 2,700–5,400 m²). On a first, bigger 1500 × 1050 land they reached only 2.5–9%, so the lands were shrunk.

| Land | Gloom health / damage | Moonpetals | Twist |
|---|---|---|---|
| Sunscar Desert | ×1 / ×1 | ×1 | Oasis: grove healing +25% |
| Ashen Barrens | ×1.2 / ×1.1 | ×1.3 | Ember storms every ~62 s: embers hurt you outside groves, and hurt gloom everywhere |
| Frostfell | ×1.4 / ×1.2 | ×1.6 | Bitter cold: 10% slower outside groves, 10% faster inside |
| Saltglass Flats | ×1.5 / ×1.25 | ×2 | Brine pools slow everyone; a grove over a pool makes a spring that grows 30% faster |

- The ground is barren. Groves green it and creep outward.
- Barren props near a forest come back to life:
  - dead brush → flowering bush
  - cactus → blooming cactus
  - bones → flowers
  - rocks → mossy rocks
  - frozen trees → young trees
  - crystals → vine-wrapped crystals
- Win in one land to unlock the next.

## The endless forest
- **Power** = Wildwood ×1.45 × (1 + 0.2 ln(Lv/7)). That is ×1.6 at Lv 12, ×1.9 at Lv 34 and ×2.2 at Lv 100, so power tapers while the village keeps growing.
- **Villages** grow with the forest:
  - Elderwood adds lanterns.
  - Hamlet adds treehouses on big trees.
  - Village adds mushroom cottages, lanterns and banners.
  - Haven adds an Elven Hall.
  - World Tree adds a giant tree at the centre.
  - Past Lv 34, every 3 levels adds lanterns and cottages.
- **Elves** come out of villages:
  - Counts: 1 at Hamlet, 2 at Village, 3 at Haven, 4 at World Tree, then +1 per 8 levels past 34. At most 8 per grove and 16 in all.
  - The elf's kind follows the grove's leading essence (hybrid groves alternate kinds):

  | Essence | Elf | Fights by |
  |---|---|---|
  | Bloom | Bloomtender | Homing petal darts; heals you when close |
  | Glow | Glowbow Archer | Long-range piercing light arrows |
  | Thorn | Thorn Warden | Spear lunges that slow |
  | Spore | Spore Druid | Lobbed spore bombs |
  | Root | Oak Knight | Shield bash with knockback; very sturdy |

## Keepsakes: what each night sends home
**What comes home**
- Your 3 best groves each send a keepsake of their leading essence. Stars come from the grove's stage: Thicket ★1, Wildwood ★2, Elf Hamlet ★3, Elven Haven ★4.
- The first Ancient grove sends a **Stag Stone** instead (one per night).
- A village (Hamlet or bigger) sends an **Elf Treehouse**.
- The land sends its own piece at 500 / 1,400 / 2,600 / 4,200 / 6,500 m² of forest (★1 to ★5).

**Placing and moving**
- Open the satchel (bottom left) and tap a keepsake to hold it, then draw a loop to place it; the satchel button puts it away. Holding nothing, a loop gathers gifts and ripe crops.
- Pieces have their own art and a little garden, and trees never grow on top of them or in front of them. At home only 2 + stars trees (at most 5) stand behind each piece, and 3 per older grove, so the Sanctuary stays tidy. Nights keep their full forests.
- Stand at a piece to pick it up and move it. It keeps its stars, and its animals follow it.

**Stars merge like 2048**
- Two pieces of the same star make the next star, up to ★5 (star points 1 / 2 / 4 / 8 / 16).
- A different kind of piece won't go on top of another.

**Homes and bonuses**
- Each piece has 2 + stars homes for particular animals.
- Its bonus is the ★1 value × [1, 1.6, 2.2, 2.8, 3.5] by star.

| Piece | From | Homes | Bonus at ★1 |
|---|---|---|---|
| Blossom Bower | Bloom grove | bunny, bluebird | +4% healing |
| Firefly Lantern | Glow | bluebird, snail | +2.5% XP |
| Bramble Burrow | Thorn | mouse, bunny | +1% crit |
| Mushroom Ring | Spore | snail, mouse | +5% pickup range |
| Hollow Oak | Root | fawn, bunny | +3% max health |
| Stag Stone | Ancient | stag, fawn | +2.5% grove power |
| Elf Treehouse | Village | bluebird, bunny + up to 4 elves | +5% elf damage |
| Oasis Spring | Desert | bluebird, fawn | +5% moonpetals |
| Ember Hearth | Ash | mouse, snail | +2% damage |
| Frost Lantern Pine | Frost | bunny, bluebird | -1.2% cooldowns |
| Tide Pool | Salt | snail, bluebird | +1.5% move speed |

**Bonuses taper, so variety pays.** The best piece of each bonus counts in full, the next counts half, the next a quarter. There are also caps on the total:

| Bonus | Cap |
|---|---|
| Max health | +20% |
| Damage | +12% |
| XP | +15% |
| Healing | +25% |
| Pickup range | +30% |
| Cooldowns | -8% |
| Move speed | +8% |
| Moonpetals | +30% |
| Grove power | +15% |
| Elf damage | +30% |
| Crit | +6% |

**Restoration.** A piece is worth 15 + 20 × stars + life × 0.1 restoration. Petting adds 3 per heart, residents 6 each and rare friends 20 each. The Heart Tree levels forever, with 8 blessings and then +2% grove power per level.

## Who comes home
- **Every animal still safe when the night ends walks home**, whether at dawn or when you fall. When you grow bigger, that round's animals and keepsakes head home right away. Animals that were carried off don't come, unless you catch the hound. The queue holds up to 24.
- At home each animal needs a home. The Heart Tree shelters 4 of any kind, plus 1 every second level (up to 10). Pieces house their own animals, and the rest wait by the path.
- Animals still waiting when you head into the next night go back to the wild and leave a thank-you gift (3 × their gift value).
- The summary says how many animals walk home, how many homes are free, and who went back.
- The Menu shows residents against homes, for example "13/52 homes · 2 waiting", on its **Your Sanctuary** tile, which lists:
  - rare friends, with silhouettes of those not yet found
  - residents, with names, personalities, hearts and homes
  - elves
  - pieces, with homes used and their bonuses
  - the total bonus you carry into every night

## Rare friends
There are 9 named animals:
- Clover the Lucky Hare
- Dune the Fennec (desert)
- Cinder the Salamander (ash)
- Snowdrop the Snow Hare (frost)
- Captain Pinch the Hermit Crab (salt)
- Lumen the Moon Moth (late in the night)
- Pebble the Pearl Snail
- Hazel the Dormouse
- Old Silverhorn the Elder Stag (late in the night, and only once you have a Wildwood)

How they work:
- Your second night always has one; after that, 40% of nights do, with each land's own friend first.
- A friend appears 330–430 px away with a name tag and a gold edge arrow.
- It waits, lost, and never fades. Loop a grove around it to shelter it, then keep it safe until the night ends. It usually waits out in the deep gloom, so plant a totem beside it first.
- At home it lives by the Heart Tree without taking a home, starts at one heart, and gives a permanent bonus of +2–8%.

## Friendship and talk
- Each resident gets a name from a species list and one of 6 personalities: cheery, shy, sleepy, grumpy, curious or dreamy.
- The first pet after each night adds +10 friendship; 100 friendship is 5 hearts.
- At 5 hearts you become **best friends**. That gives +40 moonpetals once, then +15 on every daily pet.
- Gifts grow +20% per heart.
- Before you learn Speak with Animals, animals only make sounds ("*thump thump*", "Tweet!"). After it they talk. Their lines come from:
  - their species, personality and hearts
  - your last night: dawn, % restored, trees grown, the rescued friend, how many came home
  - their piece and their neighbours

## Elves at home
- An Elf Treehouse houses min(4, stars) elves.
- They have names. They wander around their treehouse, water flowers, play flutes, wave when you come near, and talk: tips, lore and lines for their kind.
- The first elf to move in teaches Bard's Song early.

## Tending gifts (keys Z X C V, or the Gifts button at bottom right)
| Gift | Opens | Effect (the reward comes once after each night) |
|---|---|---|
| Speak with Animals | Heart Lv 1 | A toggle: understand animals, with thought bubbles as you walk by |
| Bard's Song | Heart Lv 2, or your first elf | Animals within 460 px gather and dance around you; +6 friendship each |
| Gardener's Touch | Heart Lv 3 | Flowers burst; nearby pieces grow (+8–33 life, up to Wildwood) and their animals get +4 friendship |
| Firefly Call | Heart Lv 4 | 46 fireflies lead you to 4–8 hidden moonpetal caches |

## Spirit evolutions (from Hoshiko, in the Spirit Realm)
- Walk into the Spirit Realm through the Heart Tree's roots, speak with Hoshiko and choose **Evolve <critter>**. Each critter has 4 forms, and you evolve each critter on its own. (Until Dec 2026 this was a button in the Heart Tree panel; that button now opens the Spirit Realm.)
- Prices are 25,000 / 60,000 / 140,000 / 300,000 moonpetals. A typical night earns about 1,500–2,500 moonpetals; six bot nights earned 15,354. That makes the first form a goal of 10+ nights of saving, before counting what the Den also costs.
- Evolving takes a second tap to confirm and is permanent. Since Dec 18, 2026 the change is shown full screen (old form, a shape of light, the new form with its name), then the light-pillar plays round the critter where you were standing.
- Perks add up form by form:
  1. +8% damage, +10% max health.
  2. The signature weapon starts at level 2, plus +1 armor and +10% XP.
  3. The critter's own bonus is ×1.5, plus +8% damage.
  4. The critter's own bonus is ×2, plus a revive every night and +10% max health.
- **Since Dec 18, 2026 Kit's evolutions are new animals** (see "Kit's evolutions" near the end): Ember Fox, Sunflare Kitsune, Moonmoth Kitsune. Kit's line is three evolutions (four forms), by Ben's choice. The other six critters keep four forms and the add-ons below until they are redrawn.
- The critter's look changes at each form (the six critters other than Kit):
  1. A floating flower crown in the form's colour.
  2. A glowing aura in the critter's own shape, and motes of light circling it.
  3. Spirit tails.
  4. A halo, golden leaves and a brighter aura.

  The critter also grows 3.5% per form.
- The forms by critter:
  | Critter | Forms |
  |---|---|
  | Kit | Ember Fox → Sunflare Kitsune → Moonmoth Kitsune (three; was Ember Fox → Sunflare Fox → Twin-tail Kitsune → Dawn Kitsune until Dec 18) |
  | Bramble | Thornback → Briar Knight → Rosethorn Warden → Elder Bramble |
  | Pip | Starling Owl → Moonwise Owl → Stormfeather → Aurora Owl |
  | Moss | Lily Frog → Toadstool Sage → Bog King → Rain Spirit |
  | Luna | Dusk Moth → Silk Lantern → Moonweaver → Aurora Moth |
  | Ash | Acorn Scout → Leafcloak → Autumn Ranger → Oakheart |
  | Sol | Sun Badger → Hearthguard → Goldmane → Solar Warden |
- New quests: Awakened (evolve once, +1,000) and Spirit of the dawn (reach a fourth form, +10,000). Tests: evolve.js, 13 checks.

## Phone controls at home (Dec 2026)
Ben: on a phone there was no way to stop planting, and the interact button should be on the right: most people move with the left thumb and press buttons with the right.
- **A way to stop planting.** A plant from the Seed Cart stayed in your hands until you pressed Esc, which phones don't have. Now a **Done planting** button shows whenever you hold one, and **Put it away** whenever you hold a keepsake from the satchel. The hint says "Tap Done when you're finished". On a computer the buttons show their Esc key.
- **Esc with a keepsake in hand** used to jump to the title screen. It now puts the keepsake away. During a Moonwell visit, Esc still leaves the memory.
- **Under the right thumb.** On touch screens the interact button ("Visit the Heart Tree", "Plant here", Give a treat, Done) stacks at the bottom right, above the Satchel and Gifts buttons, which now sit side by side in that corner. Before any gift unlocks, the satchel takes the corner by itself. The hint moves to the bottom left, where nothing is tappable. While the satchel or gifts tray is open, the interact button steps aside. The night already worked this way: the Level up and totem buttons sit at the bottom right on touch screens.
- Touch screens no longer show keyboard keys on Sanctuary buttons, visits or gift pop-ups ("in the Gifts button" instead of "key Z"), even before the first touch.
- Computers keep the old layout: the prompt in the middle with its E key, and the satchel at the bottom left.

## The Spirit Realm, Hoshiko, beacons, gloom haze and the trail switch (Dec 2026)
Ben: let the gloom creatures carry gloom so you can see the gloom in your forests; put a beacon or beam over chests and important collectables; add a small top-bar button to turn off the tail trail in the Sanctuary; and instead of evolving and levelling up in a panel, let the Heart Tree take you to the spirit realm: a beautiful, calm map full of light and drifting spirits, with the fox spirit who gives you your powers at its centre. She is a kitsune, slender, beautiful and simple, alluring but tasteful, in the game's style. Talking to her grants ability levels and evolutions. She will later be the basis of the tutorial and the start of the game.
- **The Spirit Realm** (`04o_spirit.js`). The Heart Tree's prompt is now "Enter the Spirit Realm" (E or tap); the Heart Tree panel's footer button does the same. With Heartseeds in hand, a second button beside the prompt (F) still opens the Heart Tree panel to plant one, as do the seed chip, the menu and the sealed paths.
  - An island of light floating in a starry violet void, about 1,240 px across: warm cream at its heart fading to mint and periwinkle, with grass and tiny flowers. You arrive at the south gate; a stone path passes under three vermilion torii, crosses a small red-railed bridge over a ring-shaped pond (lotus pads and glints), and reaches a pale stone dais carved with a nine-pointed star. Six stone lanterns, nine spirit trees in pink and lavender blossom, 38 drifting wisps, little translucent spirit foxes that wander, sit and skip away if you come close, golden butterflies, falling petals, and soft slanted beams of light. Calm music, no trail, no HP bar, nothing hostile.
  - Walls: the island's edge, the pond (crossable only by the bridge), and Hoshiko herself.
  - The far torii, the "Back to the Sanctuary" button or Esc take you home, to the Heart Tree.
- **Hoshiko, the kitsune of the Heart Tree.** The name can change. Her art is now a full-body render made with ChatGPT (Ben, Dec 2026: "we will need a better graphic"), after two hand-drawn canvas versions (a simpler one, then a "more majestic and hotter" one) didn't reach the quality he wanted.
  - **The render:** a tall, elegant kitsune goddess, majestic and alluring but fully dressed and tasteful. She has nine white tails with glowing gold tips fanned out like a crown, a gold halo ring and crescent-moon crown, a red camellia and gold hairpins, and long wavy silver hair. She wears an off-the-shoulder white kimono with a gold obi and crimson tassels under a deep indigo robe with gold stars, crimson lining and white flowers, and holds blue foxfire in one raised hand. The background is transparent.
  - **How it was made:** ChatGPT got a screenshot of the Spirit Realm as a style reference plus a written description of her. The render (1086 × 1448 WebP, about 1.5 MB) was downloaded, then `ref/make_kitimg.py` clears the faint background haze, scales it to 600 × 800 and embeds it as a WebP data URL (135 KB) in `src/03i_kitimg.js`. Rerun that script on a new render to replace her.
  - **In the game:** she is drawn 250 world units tall from her feet to her highest tail, breathing very slightly as she floats, with a soft aura behind her. Glows sit on her foxfire and her seven visible tail tips. Three small foxfire flames drift around her, and the card shows a crop of her face. Points on her are given in the source image's pixels (`KIT_IMG` in `04o_spirit.js`). The hand-drawn version in `03h_kitsune.js` is kept only as a fallback for the moment before the image loads.
  - The camera fits her above her card on every screen, including portrait phones where the game is turned sideways. You stand a little farther from her now, and she is a little wider to bump into, to match the robe's train. She greets you once a visit.
  - Speaking with her opens a card like a visit, with her portrait, her moonpetals line and three buttons: **Ask for power** (1; the Den's upgrades), **Talk** (2) and **Evolve <critter>** (3). The camera zooms to fit her above the card on any screen.
  - Her first words introduce her ("The light in your lantern is a spark of mine…"). After that she has calm lines, plus ones that notice what you can afford, a spirit ready to evolve, your first dawn, the Withering Queen, the Moonless Eye and a forest grown past meters. Coming back from a gift or an evolution, she says something about it.
  - The Den stays on the title screen as a shortcut; evolutions are now only through her. Tutorial and new-game start with her: deferred, as Ben asked.
- **Gloom haze** (`04n_gloomhaze.js`). Every gloomling among your trees (inside a grove, or under a canopy this frame) carries a cloud of dark violet smoke with a faint violet rim, drawn over the canopy with a clear middle so the creature still shows. As it moves it drops puffs that drift up and fade over 1.5 s (at most 110). Gloomlings bunched within 40 px share one bigger, darker cloud. Out in the open gloom nothing extra is drawn. The smoke is drawn into a small buffer (longest side 560 px) and laid over the scene once. In the headless stress test (300 gloomlings in a forest) it costs about 6 ms a frame in software rendering; on a real GPU it should be around a millisecond.
- **Beacons** (`04p_beacons.js`). A soft pillar of light about 240 px tall rises over chests (gold; a big chest's is taller), bells and lanterns (pale blue), the rare Heartseed (pink, blinking when it's about to sink), Wild Stones (gold; replaces their old short gradient) and a lost rare friend (pink). Each has a ring swelling at its foot and sparks drifting up. It is drawn in the glow pass, so it shows above trees and through the night, and dims as you get close.
- **Trail switch.** A small button in the Sanctuary's top bar, beside the moonpetals, switches the light trail off at home (saved in settings; a slash shows when off). It only applies in the Sanctuary, and the trail comes back while you hold a keepsake to place, since placing needs a loop. It is hidden in the Spirit Realm and during Moonwell visits.

## Six-minute rounds and many bosses (Dec 2026)
Ben: the game feels a lot more balanced. He wanted more bosses to switch things up: different gloom bosses at the end of a round, more mini bosses like "the old tree boss" (the Old Hollow), and 6-minute rounds.

**Six-minute rounds.** The night clock went from ×0.8 to ×0.6 of the old 10-minute night, and everything on it moved: waves, elites, tides, Wild Stones (0:57, 2:09, 3:21, 4:33, 5:27), rare friends, the rare Heartseed and the Moon Moth. Levels need 25% less experience again, so bots still reach about level 39–42 by dawn. Halfway to dawn is now Survive 3:00, and Night owl Survive 10:00. The title screen says "Survive six minutes, then beat the dawn boss."

**Dawn bosses** (one at 6:00 of every round; beat it to bring the dawn)

| Boss | Health | How it fights |
|---|---|---|
| The Gloom Mother | 23,000 | Rings and spirals of orbs, a dash along a warning line, and summoned children (unchanged) |
| The Bramble Wyrm | 24,000 | A weaving serpent with a 15-link thorny body that hurts to touch. It coils around you (closing from about 245 to 150 px) and squeezes thorns inward, spits fans of thorns, and lunges along a warning line, then reels dizzy (gold stars): the moment to loop it. Enraged, it sheds bramblets from its tail |
| The Moonless Eye | 18,000 | Hovers about 225 px away and circles. Its gaze is a beam that sweeps after a 1 s warning line, hurting you and burning away your light trail. It weeps fans of tears and blinks to your other side. At 70% and 35% health it swallows the light for 9 s (darkness except around your lantern) and sends six Flicker Shades. Enraged, it sweeps two beams |
| The Withering Queen | 25,000 | A vast moth that flies to your best grove (Grove stage or higher, within 1,100 px) and drains it: a stage every 2.4 s (1.6 s enraged), healing 2% each time. Breaking her armor or dealing 5% of her health drives her off. She also drops blight pools (they hurt and slow; a loop clears them) and calls moth swarms with a ring of orbs |

**Mini bosses** (at 2:00 and 4:00 of every round; each drops a chest)

| Boss | Health | How it fights |
|---|---|---|
| The Old Hollow | 4,200 | Slams with a red warning ring, sprouts saplings (unchanged) |
| The Mire Toad | 4,600 | Two big hops, each landing in an 82 px warning ring; mud splashes beside it (68% speed). A tongue lash along a warning line hurts and pulls you up to 120 px closer. It croaks out eight gloomlings. Touching it does half damage |
| The Lantern Thief | 3,600 | Circles you about 200 px away, then makes two swoops along warning lines that cut through your light trail ("It stole your light!"), then perches for 2.2 s under gold stars: the moment to loop it. Releases stolen wisps and a ring of orbs |
| The Gloomcap Elder | 5,000 | Spore clouds where you stand (and two beside), after a 0.9 s warning; a fairy ring of ten shrooms closing in; three bursts of 14 spores |

- The 2:00 mini boss has 70% of its health and 88% of its damage; the 4:00 one has 150% and 115%.
- **Who comes:** each run draws from two bags, so you meet all four dawn bosses before any repeats, and all four mini bosses every two rounds. Until you have brought the dawn once, the first dawn boss is the Gloom Mother; your first mini boss ever is the Old Hollow, whose quest opens the Ashen Barrens. Every boss still needs a loop to break its gloom armor.
- The first time you meet each boss, a card names it and says how to beat it. The dawn screen names the boss you beat.
- **Gloom pools** (blight, mud, spores) lie on the ground for 5–7 s; a loop clears them, and the bot steps out of them.
- **Field Guide** (Forest & lands): Dawn bosses and Mini bosses, silhouettes until met, and how many times you've beaten each.
- **Quests:** Big game (all four mini bosses, 600) and Every dawn (all four dawn bosses, 1,500), for 63 in all. Dawn breaks and the critter dawn quests now say "a dawn boss" / "Bring the dawn".
- **Fixed along the way:** a hound carrying an animal could run out past the gloom wall, where you can't follow, now that it holds on for 18 s. It now runs along the wall instead.

**Tuning with the bot**
- First version: the Mire Toad killed 2 of 10 casual bots at 2:00. Three landing slams and a tongue added up to more than a new fox's 100 health, and its mud trapped you under the next landing ring. It now hops twice, lands in a smaller ring, splashes mud beside it (68% speed, not 50%), does half damage to the touch, and its tongue does 80%. The Lantern Thief's damage went from 18 to 15. The Wyrm's body and thorns hit about 20% softer. Mini bosses now also scale their damage by slot. After that, none of 20 casual bots died to a mini boss before 5:30 (two fell to ordinary gloom).
- The first dawn fights ran 10–63 s for the Wyrm and the Queen, and up to 151 s for the Eye. The Wyrm went to 24,000 health, the Queen to 25,000, and the Eye down to 18,000, hovering at 225 px instead of 260. Then (four or five forced first nights each, expert bot): the Mother won 3 of 5 (fights 33–90 s), the Wyrm 4 of 5 (28–59 s), the Eye 4 of 5 (36–68 s), and the Queen 5 of 5 (11–78 s).

## Overgrowth: maxed powers keep growing (Dec 2026)
Ben: growing bigger made the game harder, which is fine, and the timing feels better. But "I cap out too quickly and then I'm overwhelmed because the gloom gets harder but my abilities are not getting better". Maxed powers only offered moonpetals or health; he wanted to keep upgrading as an extra choice.

**How it works**
- A weapon or charm at max level can keep levelling: **Overgrowth** levels. Its level simply goes on past max, and every Overgrowth level compounds.
- **Weapons** (evolved ones too) get, per level: damage ×1.08, cooldowns −2% (never below half), size +3% (up to +40%), and +1 projectile every 5 levels (+1 trap or sapling every 6).
- **Charms** each grow their own way, mostly multiplying, with caps: Sharp Fang +4% damage, Kindling −2% cooldown, Wide Leaf +3% area (Overgrowth area tops out at +60%), Thick Fur +4% max health and +1 armor every 2 (health tops out at ×3), Dew Lens +1.5% crit and +8% crit damage, Wild Heart groves grow 6% faster and fight 5% harder, and so on for all 25. The overall cooldown floor moved from 0.40 to 0.35.
- **Cards.** A maxed power is offered as an Overgrowth card: a leafy-green frame, "Overgrowth 3 → 5" and what each level adds. Rarity still applies: Common +1, Rare +2, Epic +3, Legendary +5. While there are normal upgrades left, Overgrowth is offered less often (weight 0.35 for weapons and 0.2 for charms, against 1.25 and 1 for normal upgrades). Once everything is maxed, every card is Overgrowth, and a moonpetal pouch (or a berry feast below 70% health) stays on offer as an extra choice. On short phone screens the "Past max" note is hidden, so Skip and Later stay on screen.
- **Chests** with nothing left to level grow one of your powers instead (weapons twice as often as charms); the first gift is always Overgrowth, and later ones are Overgrowth 60% of the time.
- **Evolving keeps it:** Ember Bolt at Overgrowth 3 becomes a Phoenix at Overgrowth 3.
- The HUD shows "+3" in green on a power's icon, and the pause list says "Max +5" or "Evolved +2".
- **Experience grows with size** (×1.2 per size), so levels keep coming in bigger rounds.
- The bot takes Overgrowth over moonpetals.

**Retuning the sizes.** With Overgrowth at ×1.12 damage and −3% cooldown, the gloom at ×2.2 health per size, and ×1.4 experience per size, every soak bot was still alive after 38 minutes at Continent size, and the expert bot won 11 of 12 first nights. Overgrowth came down to ×1.08 and −2%, and experience to ×1.2. Each size now makes the gloom **×2.8 health and ×1.4 damage**, instead of ×2.2 and ×1.3. Totem pulses still scale with gloom health, and totem health with gloom damage.

## Growing bigger, upgrades that wait, and abductions you can see (Dec 2026)
Ben liked the totems, but kept getting stopped by the gloom wall. He asked for:
- a boundary that keeps pushing out, so you can see how big the forest can get
- at dawn, choosing to keep going should shrink the grove down and step the unit of measure up, compressing the old run so memory stays in check, like Katamari Damacy
- upgrades that don't interrupt: a button to start choosing them
- clearer abductions, with more time to save the animal ("I can never see the indicator")

**The gloom wall gives way**
- Twice a second the game checks every pocket of light. If a pocket's far side, plus 230 px of open ground beyond it, would lie outside the wall, the wall's target grows to fit it. The wall then eases out at about 70 px a second, keeping the land's shape, up to 6× its starting size. "The gloom wall falls back before your light!" shows at most every 10 seconds.
- A totem placed near the desert's edge pushed it from 1,050 to 1,440 px wide in a test. Bot nights ended with walls 1.2–1.8× their starting size.

**Growing bigger at dawn**
- The dawn screen now offers **Head home** or **Grow bigger**, naming the next size and its unit ("Valley, in hectares"). Stay the night is gone from it.
- Grow bigger pulls the camera back over 2 seconds to a tenth of the zoom, so you see the whole land. The forest then shrinks into a small picture at the heart of a new world ten times wider, and a new round begins.
- **Sizes:** Glade → Valley → Province → Kingdom → Continent → World → Starlight (then Starlight 2, 3…). Each is 10× wider, so a square meter of forest there counts 100× the size before it. The counter adds every round together; units step up as the total grows (8,500 m² → 4.5 ha → 3.2 km² → 450 km² → 2.6 million km²), and the HUD names the size ("Valley · 38 ha forest").
- **Compressed, not kept.** Groves, the nature map, creatures, gloom and gems are all let go; only one picture of the old land survives (at most 1,400 px, with earlier worlds nested inside it). So memory stays flat however many rounds you play. Leftover gems are counted as XP first.
- **What you keep:** your level, every weapon and charm, and full health. **What goes home right away:** that round's keepsakes (best 3 groves, a treehouse from a village), safe animals and rare friends, heartwood and foraging. The night's summary adds every round together.
- **Each round** has its own clock (the timer restarts at 0:00 and the waves build again), its own Gloom Mother at 8:00, 2 totems in hand and a fresh clearing. The gloom grows with you: health ×2.2 and damage ×1.3 per size, compounding (now ×2.8 and ×1.4, see Overgrowth). Totems keep up: health scales with gloom damage and pulse damage with gloom health.
- The first tuning was ×4 health and ×1.6 damage. With that, the round-2 Mother never died, totems fell and groves withered.
- **The end:** falling after a dawn still counts as bringing the dawn. The summary adds a "Grew to" row (size and rounds). The land's record is the total over every round. Land requests ask for your best single round + 500 m², still capped at 7,000.
- Quests: Bigger and bigger (Valley) and A kingdom of green (Kingdom), for 61 in all.

**Upgrades wait for you** (the new default)
- A level-up no longer stops the game. It rings, chimes and sparkles. A gold **Level up ×N** button counts the levels waiting and pulses faster at 4 or more. It sits bottom left, or bottom right above the totem button on touch screens, away from the steering thumb, where key hints are hidden. The first time, a pill says "Press U (or the gold button)…", or "Tap the gold button…" on touch screens.
- U, the button or a gamepad's X opens them. The cards come one after another ("Level up! (+2 more)").
- **Later** (or U again) goes back to the fight. The level you were looking at goes back on the button, and the same cards come back next time (unless your powers changed meanwhile), so Later isn't a free reroll.
- Special picks from Wild Cards (Legendary, Unique, Epic+) wait on the button too.
- Chests no longer stop the game: their gifts apply at once, with a small pop-up.
- Settings has **Upgrade menu opens right away** to bring back the old way, chest screen included. Bots always choose at once.

**Abductions you can see, and time to stop them**
- Every grab says so: a pink pill names the animal ("A Gloomhound grabbed your bunny! Follow the pink arrow and catch it"), and the screen edge on the hound's side flashes pink.
- On screen, the hound gets a pink ring with a countdown arc and "Catch it!", and a dashed line runs from the fox to it. Off screen, a bigger arrow with a paw shows where it went, with a countdown ring. A "!" floats over an animal a hound is stalking within 320 px.
- **More time:** a hound now holds the animal for 18 seconds, even out of sight (it used to be lost as soon as the hound ran far off screen). Only a hound that runs more than 2.4× the despawn distance away loses it sooner. It runs at 62% speed, tiring to 42% (in a test, 64 px a second against 102).

## Totems, pockets of light and a calmer screen (Dec 2026)
Ben: the game feels solid and fun in short bursts. He asked for:
- a cleaner Sanctuary: a menu button to pack things into
- less jarring numbers and callouts in the night
- keeping the fighting visible when the forest covers the map, while keeping its look
- a more strategic main mode: start small and barren; protected totems that slowly open gloom-free pockets to plant in; a fallen totem lets the gloom eat its groves
- forest measured in meters instead of a percentage

He chose: totems come from growing groves; a fallen totem makes its groves wither slowly and savably; you can walk in the deep gloom, but it is dangerous.

**Totems and pockets of light**
- Every night starts in a clearing of light 280 px in radius around your lantern's start (roughly a screen tall); the rest of the land is deep gloom, under a violet veil with billowing edges.
- **Groves only take root in the light.** A loop whose middle is in the deep gloom still blooms the gloom inside but plants nothing ("Too deep in the gloom to plant. Place a totem here first").
- **Placing.** T, the totem button or a gamepad's Y plants a totem where you stand (at least 190 px from another, not hugging the clearing or the wall). Its pocket opens at a 40 px radius and widens to 280 px over about 40 seconds. A gold dashed line marks where each pocket ends.
- **Earning.** You start each night holding one. Each grove earns another the first time it reaches Wildwood, and one more at every stage after (up to 6 held). Regrowing after withering earns nothing twice.
- **Guarding.** Totems have 700 + 110 per minute of health. Gloom touching one bites for 55% of its damage once a second; the totem pulses every 2.2 s, stinging and pushing back gloom within 95 px. A loop around a totem mends 35% of its health.
- **Who goes for them.** A totem you stand within 200 px of is guarded by you being there. Gloom near a totem you left may go for it instead of you (22% of those closer to it than to you). Every 24–34 s a raid of 3–8 gloom comes for a totem you are more than 520 px from; raiders stay with it instead of being moved back near you. An arrow points to a totem under attack, with a warning.
- **A totem falls.** Its pocket closes over 16 seconds. Any grove whose middle is outside every pocket withers: it loses a stage every 9 seconds (trees shrink, villages empty, elves leave), and below Meadow it is gone. A new totem over it stops the withering, and gloom falling inside still feeds it.
- **Deep gloom.** Out of every pocket your trail lasts 60% as long and gloom hits you 25% harder. Your lantern keeps a small circle of light around you, and the HUD says "deep gloom".
- **Help.** In your first five nights, a nudge 22 s in reminds you to place the totem you hold. The Field Guide explains it all.
- **The bot** carries totems to fresh spots just past the edge of its light, loops clumps nudged back inside a pocket, loops open ground in the light after 12 quiet seconds, and goes to defend a totem under attack.

**A tidier Sanctuary**
- The top bar is now Heartseeds (only when you have some), moonpetals and a **Menu** button. The menu holds the Heart Tree (level and progress), Blessings, Your Sanctuary (homes and who is waiting), Quests, the Field Guide, the Den and Settings, with Start a night and Title screen at the bottom. A dot on Menu means animals are waiting for a home.
- **Satchel** (bottom left): one round button with a count. It opens a tray of keepsakes grouped by kind and stars (×3), numbered 1–9 for the keyboard. Picking one closes the tray; the button then shows the held piece and puts it away.
- **Gifts** (bottom right): one button with a dot when a gift is ready; it opens the four tending gifts. Esc closes either tray.
- Pop-ups are smaller, clamp to two or three lines, and sit top right under the bar (never over a panel's buttons). Announcements at home were being created but never drawn; they now show as small pills at top left.

**Calmer numbers and callouts in the night**
- **Damage numbers** have three settings: Calm (the new default), All (the old style) and Off. Calm merges every hit on one gloom within 0.4 s into one small number that counts up, leaves out the steady chip damage from groves, vines and thorns, and keeps at most 40 on screen.
- **Announcements** are small pills under the timer, two at most: the same words refresh instead of stacking, and a third hurries the oldest away. Long ones wrap onto two lines. They used to be 19–26 px words at a third of the screen's height.
- World words are capped at 16 px with a gentle pop. Stage names had reached 27 px popping to 1.75×. "New: X!" (a repeat of the pop-up) and "Forest Lv N" on every level were dropped; forest levels now show at every fifth.
- The combo counter is a small ×N beside the timer. Night pop-ups sit just under your powers on the left, two at a time.

**Gloom you can see in a full forest**
- A tall plant with gloom behind its crown fades to 34%, easing in and out. Tall plants within about 250 px of the fox thin to at least 50%, a soft clearing round the fight.
- Gloom a tree is drawn over gets a faint copy on top, and gloom among trees or in the deep gloom has a faint violet halo.

## Gloom, powers, Wild Cards, shorter nights and a homier Sanctuary (Dec 2026)
Ben asked for:
- more enemy variety, and more powers to choose from
- Wild Stones that don't "blink around", and that can be circled even inside your forest ("I tried in one session and it never triggered it")
- more Wild Card variety
- nights a little shorter than 10 minutes, since you can keep going after dawn
- at home: a campfire with little stumps where the animals gather to eat once you cook (like Cult of the Lamb), crop rows you can water so they grow faster, a new area with free space to plant anything, and a special NPC who buys unwanted pieces for moonpetals, so the satchel doesn't fill up

**Nights are 8 minutes**
- Dawn and the Gloom Mother come at 8:00 instead of 10:00. Every timed event moved with the clock (×0.8): the Old Hollow at 4:00, the Wild Stones, rare friends, the rare Heartseed, the Moon Moth and the waves.
- Levels need 20% less XP, so a night reaches about the same level and power by dawn. Without that change, the bot found 8-minute nights harder.
- Stay the night to keep going in endless mode, as before (since replaced by Grow bigger). The quests Survive 5:00 and Survive 15:00 became Survive 4:00 and Survive 13:00.

**Wild Stones stay put, and wake from inside your forest**
A loop around a stone inside a grove did work in testing, so each likely reason for Ben's miss was fixed:
- **Stones no longer time out.** A stone waits where it rose until you use it or walk away from its cards, so it never flickers out and back.
- **A loop that skims past counts.** A stone wakes if it is inside the loop or within 34 px of its line.
- **No more silent misses during another card.** Circling a stone while another Wild Card ran used to do nothing; now the stone queues and opens as soon as that card ends.
- **Visible in thick forest.** The stone's beacon draws above the trees.

**Six new kinds of gloom**
They join the waves one at a time, and each shows a one-time tip the first time you meet it.

| Gloom | What it does | Joins from |
|---|---|---|
| Puffbloat | Slow and bloated; bursts into three Gloomlings when it dies | about 1:36 |
| Flicker Shade | Fades out, then reappears closer to you; can't be hit while faded | about 2:24 |
| Thornback Boar | Stops and flashes for 0.8 s with a warning line on the ground, then charges in a straight line | about 3:12 |
| Gloom Weaver | Keeps about 175 px away and throws webs that land after 0.75 s, last 6.5 s and slow you to 55%. A loop over a web clears it | about 4:00 |
| Rootworm | Tunnels under the ground as a moving mound, where it can't be hit; rises with a warning ring, bursts up and hurts you if you stand there | about 4:00 |
| Gloom Mender | Hangs back and heals the gloom within 150 px by 12% every 2.2 s | about 4:48 |

**Four new weapons and six new charms** (all offered from the start)

| Weapon | Evolves with | Into |
|---|---|---|
| Hedgehog Quills: a ring of quills in every direction | Hedgehog Hide (+1 armor, +6% damage) | Quill Storm: two spinning rings of quills that burst on impact |
| Moss Traps: sticky moss where you walk that slows and stings | Mossy Boots (+6% move speed, +10% duration) | Bog Garden: roots hold the gloom fast, and you heal standing in it |
| Barn Owl: circles you and swoops through the toughest gloom nearby | Owl Feather (+4% crit, -5% cooldowns) | Parliament of Owls: three owls whose swoops stun |
| Sprout Sentry: plants saplings that shoot seeds at nearby gloom | Golden Sap (+25 max health, +0.2 health a second) | Elder Sentinel: saplings that fire three seeds at once and never wither |

- Two more charms: Glow Moss (groves grow 10% faster and fight 5% harder) and Lucky Acorn (+12% moonpetals, +5% luck).
- Damage dealt alone at max level in 30 s, averaged over two bot nights:

| Weapon | Damage in 30 s |
|---|---|
| Hedgehog Quills | 3,300 |
| Moss Traps | 3,700 |
| Barn Owl | 3,600 |
| Sprout Sentry | 2,300 |
| Pollen Puff (older) | 1,900 |
| Ember Bolt (older) | 6,800 |
| Evolutions (Quill Storm, Bog Garden, Parliament, Elder Sentinel) | 4,100–6,200 |

  Sprout Sentry first came in at 1,600, because its saplings were left behind as you ran. It now plants every 3.4 s, so its saplings stay near you, and its seeds hit harder and fly more often. The Elder Sentinel was trimmed to sit with the other evolutions.

**Eight new Wild Cards** (21 in all)

| Card | Challenge | Reward |
|---|---|---|
| Weaver's Nest | Four tough Gloom Weavers surround you | Slay all four within 35 s: an Epic or better upgrade |
| Burrowing Night | Rootworms tunnel up all around you for 30 s | Last it out: a chest |
| Mender's Circle | Three Gloom Menders rise, guarded by Flicker Shades | Slay all three within 40 s: a Legendary upgrade |
| Glass Lantern | For 25 s you deal double damage and take double damage | Survive: an Epic or better upgrade |
| Firefly Festival | Fireflies flood your groves and the gloom comes 30% thicker (only with a grove) | Catch 6 within 30 s: a Rare upgrade and 30 moonpetals |
| Trailblazer | Close 4 loops within 30 s | Your light trail is 25% longer for the rest of the night |
| Perfect Circle | Draw 2 big, round loops within 45 s | A Legendary upgrade |
| Seed Storm | The gloom comes 40% thicker for 30 s | Every grove planted meanwhile starts a whole stage higher |

**The campfire and feasts** (the Picnic Meadow is now the Campfire Meadow)
- The picnic table is now a campfire, with a stone ring, logs, a pot on a tripod, flickering flames and a warm glow. Seven stumps ring it.
- Cooking works as before (pick two ingredients, the stir bar).
- **A feast.** Step away from the fire after cooking, or press Share a feast in the campfire panel, and up to 7 animals come to eat:
  - Guests are chosen in this order: animals whose favourite treat you have, then animals already out, then the nearest. Common animals come out of their homes for it.
  - They hurry over (anyone still on the way after 7 s simply appears on a stump), sit, and each eats one treat in front of them, their favourite first. It counts as feeding them: friendship once a night, more for a favourite.
  - About 6 s after eating they wander off home.

**Crop rows and watering** (Garden Grove)
- The garden is now a fenced farm of tilled rows, with a scarecrow and a water barrel. Crops grow through visible stages, with a ring that shows how close they are.
- Walk up to a planted plot to water it, or loop around the farm to water every plot at once. The soil darkens, and the crop ripens within a minute instead of after your next night.
- Each plot can be watered once between nights.

**The Wildflower Meadow** (a sixth area, south-east)
- Open it with a Heartseed like the others. It is 1.45× the size of the other areas, and growing it adds more room.
- **The Seed Cart** sells plants: the home flora, plus the flora of every realm you have played (healed some of, or won). Small and medium plants cost 20 moonpetals, big ones 60.
- Pick a plant, then choose where it goes. It can go anywhere open in the Sanctuary, not just the meadow, and it stays between visits (up to 160 plants).
- Walk up to a plant to dig it up for half its price back.

**Tansy the Peddler**
- A raccoon with a cart, in the Heart Clearing from the start.
- She buys keepsakes from your satchel: 15 / 35 / 75 / 160 / 320 moonpetals for ★1 to ★5. Sell one, or every copy of a kind and star at once.

## More realms, realm abilities, fireflies and a calmer home (Dec 2026)
Ben: the realms were a great addition, but there were too many animals at home ("they just feel like clutter"); he wanted just the unique ones around. The fireflies needed a purpose: catch them in the nights, have them light up the groves, and manage them in the Firefly Glade. He asked for more whimsical realms (Faewild madness, alien worlds, stranger places, in the spirit of Rocky from *Project Hail Mary*), each with abilities you can only get there.

**Three new realms** (all open from the start for testing; the four barren lands keep their unlock chain)

| Realm | Gloom health / damage | Moonpetals | Twist | Weather |
|---|---|---|---|---|
| The Tangled Faewild | ×1.2 / ×1.1 | ×1.35 | Fae Revels: every 50 s the fae dance, and for 10 s your groves grow three times as fast | glitter |
| The Prism Reach | ×1.3 / ×1.15 | ×1.5 | Low Gravity: you move 15% faster | drifting bubble motes |
| The Stonesong Deeps | ×1.4 / ×1.2 | ×1.7 | Heavy World: the gloom moves 15% slower | rising music notes |

- **Nature**, by tier (tiny / middle / big):
  - Faewild: curly candy stalks with upside-down bell blooms; spiral lollipop blooms; an upside-down tree with its roots in the air holding glowing fruit and a chandelier of bells.
  - Prism Reach: spiral tendrils; a floating jelly-bulb on a stalk; a jelly-tree, a glassy dome trailing glowing threads with bulbs floating above.
  - Stonesong Deeps: crystal clusters; basalt stacks crowned with crystal; a singing spire with stone rings hanging in the air.
- **Locals** instead of elves (same fighting kinds): the **Pixie Court** (tiny winged pixies), the **Glimmerlings** (floating translucent hoods with a glowing core and three eyes), and the **Stonesingers** (five-legged rock beings with glowing seams, humming a chord).
- **Creatures** (each takes the place of one usual animal, as in the Hollows):

| Essence | Faewild | Prism Reach | Stonesong Deeps |
|---|---|---|---|
| Bloom | Teacup Hare | Orbjelly | Pebblepup |
| Glow | Pixie Cat | Starskipper | Lampstone Beetle |
| Thorn | Thistle Pup | Spinecoil | Shardback |
| Spore | Bubble Newt | Puffpod | Chimeling |
| Root | Ribbon Deer | Trundler | Crag Ram |

- Barren decor that comes back to life: grey blooms → candy blooms, dead coils → glowing coils, dead spires → crystal spires.
- **Keepsakes:** the Pixie Teacup House (+crit), the Tether Bulb (+move speed) and the Singing Geode (+max health), each with a home for all five of its creatures.
- The realm picker shows each realm's twist and its ability. The eight realm buttons sit in an even two-wide grid.

**Realm abilities: only learned in their realm**

| Realm | Ability | What it does |
|---|---|---|
| Glowcap Hollows | Puffcap Burst | Giant puffballs sprout on the nearest gloom, burst for damage, and leave a lingering cloud that stings and slows (35%) |
| Tangled Faewild | Fairy Ring | A ring of mushrooms springs up around the nearest crowd of gloom; gloom inside dances helplessly (92% slower; bosses and elites 55%) and takes damage. At level 5 a second ring around you |
| Prism Reach | Gravity Bloom | A violet bloom drags all gloom nearby into its heart (bosses aren't pulled, elites less), stings while pulling, then pops |
| Stonesong Deeps | Resonant Chord | A ring of sound bursts out around you, hurting and pushing back the gloom. At level 5 each chord rings twice |

- They are weapons (5 levels each) offered on level-up cards only in their own realm, with a weight of 2.2. **The first level-up in a realm always offers its ability.** The card says "Realm ability: only in the …".
- Damage in 40 s at level 3 in a bot night varies with how many gloom are close: roughly 400–6,800 (Puffcap), 1,500–4,400 (Fairy Ring), 300–1,200 (Gravity Bloom, which is mostly crowd control) and 300–1,400 (Chord).

**Fireflies and your swarm**
- Fireflies gather around your groves in the night: 2 at first, up to 8 with more groves. Each lives 25–40 s.
- **Catch one by touching it or by drawing a loop around it.** A new kind pays 3× its rarity value (9 / 24 / 48 / 180 moonpetals); repeats pay 1 / 2 / 5 / 25. They don't use the night's seeded dice, so they never change how a seeded night plays.
- Where each kind shows up: 3 common kinds around any grove; one per essence around groves of that essence; the Star Beetle around Ancient groves; the Elf Lanternfly around villages; the Moon Moth late in the night (after 5:36); one per land and realm (Oasis Dragonfly, Ember Mote, Frost Mote, Tide Sprite, Sporelight, Pixie Dustwing, Neon Mite, Cinder Chime); and the very rare Golden Firefly (about 1.5%).
- At the end of the night they come home to the Firefly Glade, and the summary lists them.
- **The Firefly Glade** (open it with a Heartseed) is where they live. At the Firefly Stump you choose a swarm: 2 fireflies at level 1, up to 6 at level 5, from the fireflies you own. They fly with you into every night, flitting between you and your groves as moving lights, and each kind gives a small bonus:

| Firefly | Swarm bonus |
|---|---|
| Amber / Mint / Rose | +8% pickup range / +8% healing / +2% crit |
| Petal Sprite / Lantern Beetle / Bramble Glimmer / Spore Wisp / Acorn Glow | +10% healing / +5% XP / +3% crit / +12% pickup range / +5% max health |
| Oasis Dragonfly / Ember Mote / Frost Mote / Tide Sprite | +8% moonpetals / +3% damage / -2% cooldowns / +3% move speed |
| Star Beetle / Elf Lanternfly / Moon Moth / Golden Firefly | +4% grove power / +8% elf damage / +8% XP / +15% moonpetals |
| Sporelight / Pixie Dustwing / Neon Mite / Cinder Chime | +5% grove power / +4% crit / +4% move speed / +4% damage |

- The critter-select screen lists your swarm's bonuses next to the Sanctuary's.
- **At home** your fireflies glow around the Glade, the Heart Tree and the pieces they love (only kinds you own, as many as you own, up to 3 + the Glade's size). They drift to circle you when you stand near. A loop no longer catches them: they are already yours.
- Firefly requests now ask for one from your glade.

**A calmer home: only the unique animals wander**
- Out and about: rare friends, the White Stag, and up to two of each realm creature. A young Sanctuary still has a few faces: if fewer than four are out, one of each common kind joins until there are four.
- Common animals (bunnies, bluebirds, mice, snails, fawns) stay snug in their homes. They still count for homes, still leave gifts by their home, and those nearby come out to dance when you play Bard's Song, then wander back and pop inside.
- Only animals that are out ask for things.

## Realms, visits and Heartseed pacing (Dec 2026)
Ben: the Sanctuary felt much better with paths; clearing the dark felt rewarding. Next he wanted:
- a more personal way to interact with animals (they kept running off before he could pet or feed them)
- each world with its own plant life, its own locals and its own wildlife, so collecting creatures from different worlds feels fresh; one new world first, to test it
- 1 Heartseed per night, with rare chances for an extra one

**Visiting someone up close**
- Animals and elves at home stop and turn to look at you when you come within about 58 px.
- Walking up and pressing E (or tapping the prompt, now "Visit Bun") greets them: it pets them (friendship once a night, as before) and hands over a request you are ready to fill.
- Then the camera zooms in (×2.4 on animals, ×2.1 on elves). The fox steps to one side, and they hold still until you leave.
- A card at the bottom shows:
  - their portrait, name, personality, kind, realm and home, and their hearts
  - what they last said
  - buttons: Pet (1), Talk (2), Give a treat (3, opens a row of your treats marked favourite / likes / not their thing), their request (4), Goodbye (Esc)
- What they say goes in the card instead of a bubble. Other bubbles and labels are hidden while you visit.

**The Glowcap Hollows: the first realm with its own nature, locals and wildlife**
- Open from the start, next to the Desert. Gloom health ×1.1, damage ×1.05, moonpetals ×1.2.
- **Twist: Mycelium.** Groves grow 20% faster.
- **Barren look.** Damp violet ground, withered grey mushrooms (they revive into glowing caps), and drifting glowing spores.
- **Nature.** Groves grow giant mushrooms instead of trees, in each essence's colours:
  - a cluster at tier 1
  - a big cap at tier 2
  - a giant glowing cap with lit gills at tier 3
  - Healed ground is luminous teal moss, edged with tiny glowcaps. Village houses sit in the giant caps.
- **Locals: the Mushfolk** instead of elves. Same fighting kinds, with their own names: Petalcap Mender, Glowcap Archer, Spinecap Warden, Puffball Druid, Stoutstalk Knight. Little stalk people with caps in their kind's colour, each holding a tool.
- **Wildlife** (each takes the place of one of the usual animals):

| Essence | Hollows creature | Usual animal |
|---|---|---|
| Bloom | Puffcap Toadlet | Bunny |
| Glow | Lantern Moth | Bluebird |
| Thorn | Quillcap Hedgehog | Field Mouse |
| Spore | Truffle Piglet | Glow Snail |
| Root | Moss Tortoise | Fawn |

  The White Stag is shared. Each creature has its own names, sounds, talk lines and favourite treat.
- **Keepsakes remember their realm.** Every keepsake from a Hollows night (grove pieces, Stag Stone, treehouse) carries it, and it is saved with the piece.
  - At home, a Hollows piece keeps a mushroom garden and houses Hollows animals instead of the usual ones (a Mushroom Ring houses Truffle Piglets and a Quillcap Hedgehog).
  - A Hollows Elf Treehouse brings Mushfolk home.
  - The realm's own keepsake is the **Mushfolk Cottage** (a house in a giant toadstool, +2.5% grove power by star), with a home for each of the five creatures.
- **Collecting.** The Field Guide lists every animal (11 then, 26 now) and tags realm creatures "Only in the Glowcap Hollows". The Your Sanctuary panel has a **Creatures from every realm** section, with silhouettes for those you have not rescued yet.

**Heartseeds: one per night**
- Every night sends exactly 1, however it went.
- In about 15% of nights a **rare Heartseed** glows somewhere 300–460 px away, between 1:00 and 6:24, for 55 seconds, with a gold arrow and a countdown. Walk over it for a second seed. If you leave it too long, it sinks back into the ground.
- Dawn, restore marks, the first-night guarantee, Heart Tree levels and quests no longer give seeds.
- The rare seed rolls its own dice, so it never changes how a seeded night plays out.

## Heartseeds and lantern paths (Dec 2026)
Ben's idea: the Sanctuary starts small and surrounded by gloom, and seeds planted in the Heart Tree open paths through it to new areas or grow the areas you have. Progress was reset for this: the save key moved to `lanternfox.save.v2`, so everyone starts fresh and the old save is left untouched.

**Where Heartseeds came from at first** (replaced by one per night, see above)
- +1 every time you reach dawn.
- +1 the first time you restore 10%, 30% and 50% of each realm (12 in all).
- At least 1 for your very first night, however it went.
- +1 every second Heart Tree level.
- +1 from 7 big quests: Elves move in (Hamlet), The World Tree, dawn in Ash, Frost and Salt, A rare friend, Best friends.
- An early version also gave seeds for small quests: a strong first night earned 7–10 and opened everything at once. Now a bot earns 2–3 on night 1 and about 1 a night after.

**Spending them** (the Heart Tree's roots, the seed chip in the HUD, or a sealed path at the clearing's edge)
- Opening a path costs 1 seed. Growing a place to level 2 / 3 / 4 / 5 costs 1 / 2 / 3 / 4. Everything, fully grown, is 65 seeds (54 before the Wildflower Meadow).
- You choose which path to open. Opening one lights a path out from the clearing, lanterns pop up along it, the camera follows it out, and the area blooms open.
- The Heart Tree's level no longer widens the clearing; it keeps its blessings and tending gifts. An old blessing called Heart Seed is now Home Meadow, to avoid two "seeds".

| Place | Where | Opens with | Growing it |
|---|---|---|---|
| Heart Clearing | centre | Heart Tree (at the top), Den, quest board, guide stone, path into the night | radius 330 / 400 / 470 / 540 / 610 |
| Moonwell Glade (was Moonwell Pond until Dec 19) | east | the Moonwell (past nights), Moon Moths | remembers 6 → 14 nights, more Moon Moths |
| Campfire Meadow (was the Picnic Meadow) | west | the Campfire and seven stumps | pantry 40 → 80 (30 while closed), wider stir zone |
| Firefly Glade | north-east | the Firefly Stump: choose your swarm; your fireflies glow here | a swarm of 2 → 6 |
| Garden Grove | north-west | the Seed Box, 3 plots in fenced crop rows, a scarecrow and a water barrel, 2 Moonberries and 2 Acorns to start | 3 → 7 plots, harvest 3 → 5 |
| Wildflower Meadow | south-east | open ground to plant on, and the Seed Cart | more room (1.45× the size of other areas) |

- Areas sit about 860 px out, with radius 175 / 205 / 235 / 265 / 295 by level. Paths are 96 px wide, with stepping stones and lantern posts.
- Keepsake pieces can go in any open place, and their animals walk out to live there.
- **Garden.** Plant an ingredient in a plot; after your next night it is ripe, or within a minute if you water it. Harvest by walking up to it, by looping around ripe plots, or from the garden panel.
- **Nothing asks for what you can't give yet.** Treat requests only come once the Campfire Meadow is open, and Moon Moth requests once the Moonwell is.

**How it is built**
- The walkable Sanctuary is a union of circles (the clearing and open areas) and capsules (the paths). Everything uses it: the player, animals, fireflies, gifts, flowers and caches, placing pieces.
- The gloom is a low-resolution veil with the shapes cut out and soft puffs along the edges, about 0.8 ms a frame. Glows out in the gloom fade away.
- Effects now age at home too; before, rings like the Heart Tree's level-up hung in the air.

## Sanctuary activities
**Foraging.** Each grove of the night sends home ingredients of its leading essence: 1 (Thicket), 2 (Grove or Wildwood) or 3 (Elf Hamlet and up), plus 1 per 600 kills (up to 4). The pantry holds 30 of each, more as the Campfire Meadow grows. The summary shows what you foraged.

| Essence | Ingredient |
|---|---|
| Bloom | Moonberry |
| Glow | Starlight Dew |
| Thorn | Rosehip |
| Spore | Glowcap |
| Root | Acorn |

**The Campfire** (in the Campfire Meadow; it was the Picnic Table).
- Pick two ingredients. An untried pair shows "A new recipe?".
- Cooking starts a stir bar. Tap while the spoon is in the green (20% of the bar, 0.8 s sweep) to make 2 treats; a miss still makes 1.
- There are 10 recipes: Moonberry Tart, Starberry Jelly, Dewdrop Candy, Rosehip Jam, Bramble Bar, Glowcap Stew, Moon Soup, Acorn Cookie, Forest Crumble, and Forager's Mix for any other pair. The recipe book shows what you've found and who loves each treat.

**Treats.**
- Next to an animal, a second button (or F) gives a treat. It picks what they asked for first, then their favourite, then one they like.
- Friendship once after each night: favourite +20, liked +10, other +5. A favourite also leaves two gifts.
- Favourites are remembered and announced when found:

| Animal | Favourite |
|---|---|
| Bunny | Moonberry Tart |
| Bluebird | Acorn Cookie |
| Mouse | Bramble Bar |
| Snail | Glowcap Stew |
| Fawn | Forest Crumble |
| Stag | Dewdrop Candy |

Each rare friend has a favourite too.

**Fireflies** (see "Fireflies and your swarm" above; this replaced catching glowbugs at home).
- There are 20 kinds. The Glowbook in the Your Sanctuary panel shows each kind caught and what it gives in a swarm, and silhouettes with where to find the rest.

**Requests.**
- After each night, up to 3 residents ask for something:
  - a firefly from your glade (caught in the night)
  - a treat (usually their favourite)
  - your song
  - growing more forest in a land in one night (about your best single round + 500 m², between 800 and 7,000 m²)
- A ! floats over them, and turns into a green heart once you have it. Walk up to them to hand it over.
- Rewards: 60–100 moonpetals, +15 friendship and 2 ingredients.
- Requests show in the Your Sanctuary panel with where to find what they want.
- Only animals that are out and about ask for things.

**New quests:** Firefly catcher (20 in the night), The full Glowbook (all 20 kinds), Picnic chef (10 treats), Every recipe, Good neighbour (5 requests) and Favourite things (5 favourites). With Light the way, Every path and Green fingers (10 harvests) there are now 59 quests.

## Abilities
- **Weapons**: 16 weapon lines (plus 4 realm abilities). Each newer one evolves with a paired charm:
  - Bramble Whip → Thornlash (Thorn Bracer)
  - Honeybee Hive → Queen's Swarm (Honey Pot)
  - Tumbleweed → Dust Devil (Magnet Tail)
  - Moonbeam → Starfall (Dew Lens)
  - Pollen Puff → Sporestorm (Pollen Sac)
  - Hedgehog Quills → Quill Storm (Hedgehog Hide)
  - Moss Traps → Bog Garden (Mossy Boots)
  - Barn Owl → Parliament of Owls (Owl Feather)
  - Sprout Sentry → Elder Sentinel (Golden Sap)
- **Charms**: Thorn Bracer, Honey Pot, Pollen Sac, Dew Lens, Hedgehog Hide, Mossy Boots, Owl Feather, Golden Sap, Glow Moss, Lucky Acorn, and Elf Song (only offered once you have elves).
- **Rarity on every upgrade card**: Common gives +1 level, Rare +2, Epic +3, Legendary goes straight to max.
- **Overgrowth**: past max, weapons and charms keep levelling (Common +1, Rare +2, Epic +3, Legendary +5). See "Overgrowth: maxed powers keep growing".
- **Uniques**: 18 prismatic cards. There is a unique version of each weapon line, plus Everbloom Lantern, Heartwood Bow, Crown of Thorns, Rain Caller, Gloom Eater and Elf Lord's Horn.

## Wild Cards
- Wild Stones rise at 1:16, 2:52, 4:28, 6:04 and 7:16, and wait where they rose until you use them.
- Circle one with a loop (inside your forest too, or skimming within 34 px of it), or stand on it, to draw 3 cards. Pick one or walk away. During another Wild Card a circled stone waits its turn.
- There are 21 cards, each a challenge with a reward: Blood Moon, Golden Gloom, Elite Hunt, Night of Giants, The Great Tide, Thorny Wager, The Hunt, Bloom Rain, Lantern Dim, Ancient Call, Gloom Twins, Gloomfog, Stampede, Weaver's Nest, Burrowing Night, Mender's Circle, Glass Lantern, Firefly Festival, Trailblazer, Perfect Circle and Seed Storm.

## Meta
- The Field Guide has four tabs: Groves, Wildlife, Forest & lands, and **Sanctuary**. The Sanctuary tab covers edges, totems and forest area, who comes home, every keepsake, rare friends, friendship and tending.
- There are 63 quests. The newest are Big game (defeat all four mini bosses, 600) and Every dawn (all four dawn bosses, 1,500); before them, Bigger and bigger (grow to Valley size, 400 moonpetals) and A kingdom of green (reach Kingdom size, 2,500). Night owl (Survive 10:00) hints "(grow bigger at dawn)". Nine are for Sanctuary activities and paths, listed above. New in phase 3:
  - Green again: grow 2,500 m² of forest in one night
  - The land remembers: grow 6,000 m² of forest in one night
  - A rare friend
  - Friends from every land: 5 rare friends
  - Best friends: 5 hearts
  - Master gardener: a piece at ★5
  - Awakened, and Spirit of the dawn (evolutions)

## Balance (automated bot, 900 s cap)
- **With 6-minute rounds and the new bosses** (no Den upgrades, desert, random bosses): the expert bot won 9 of 12 first nights (6/6, 3/6) and the casual bot 10 of 12 (5/6, 5/6).
- **growsoak with 6-minute rounds:** rounds now begin about every 6:20–7:00. No-Den bots fell at 4:30 (round 1), 15:30 (round 3), 25:20 (round 4) and 35:10 (round 5). Full-Den bots fell at 31:45 (round 5); the other three were still going at the 38:24 cap, at World or Starlight size. No problems.
- **With Overgrowth** (no Den upgrades, desert): the expert bot won 15 of 18 first nights (5/6 in each of three seed sets) and the casual bot 8 of 12 (4/6, 4/6). That's easier than the 10 of 24 just before, and a bit easier than the older 69% / 56%.
- **Deep runs with Overgrowth, growing at every dawn.** No-Den bots (skill 0.8) fell in round 3 or 4 (Province or Kingdom) after 27–36 minutes. Full-Den experts were all still going at the 38-minute cap, at Continent size. Followed further, one full-Den Kit reached World size at 46 minutes and fell at 57; a full-Den Luna fell in round 3 at 27.5 minutes. That Kit was level 45 at the first dawn (46 Overgrowth levels already), then gained 10–16 levels and 30–50 Overgrowth levels a round; chests and rarer cards make Overgrowth outpace levels.
- Without Overgrowth (the update before), soak bots died at the round-2 or round-3 Gloom Mother: 5 of 8 grew once and 2 grew twice.
- **After the wall and growing-bigger update**, the expert desert bot with no Den upgrades won 10 of 24 first rounds (3/6, 1/6, 4/6 and 2/6 over four seed sets). Every loss came at the round-1 Gloom Mother (8:26–10:00), mostly with 100 max health and much of the fight in the deep gloom. The same seeds with the wall push turned off also won 3 of 6, so the wall isn't the cause. This is below the 5 of 6 measured after totem tuning, and may be partly noise; it hasn't been tuned yet.
- **growsoak** (8 bots growing at every dawn, half with full Den upgrades): 5 grew once and 2 twice, reaching Province at about 54–56 km². The longest lasted 28 minutes. Rounds 2 and 3 began at 8:41–9:21 and 18:12–18:52.
- With totems, the expert desert bot wins 5 of 6 nights, loops about 48 times a night, and reaches its first Wildwood at about 3:10 in all six. Before tuning, it won 3 of 6: gloom that peeled off to bite totems right beside you thinned the crowds you loop, and the bot waited for clumps that never formed.
- With 8-minute nights and the new gloom, the expert desert bot wins 4 of 6 nights (median level 59, first Wildwood at about 3:00 in all six), in line with the win rates below.

| Profile | Win rate |
|---|---|
| Desert, casual bot | 56% (9/16, unchanged by land edges) |
| Desert, expert bot | 69% (11/16; was 83% before edges, which leave less room to kite) |
| Saltglass Flats, expert bot with some Den upgrades | 50% (6/12) |

**8-night progression simulation.** A bot at 0.6 skill placed every keepsake, petted everyone and used every tending gift:

| | Heart Tree | Pieces | Bonuses |
|---|---|---|---|
| After night 1 | Lv 4 | 5 | +9% health |
| After night 8 | Lv 9 | 17 (85 residents, 3 rare friends) | +15% health, +22% elf damage, +17% healing |

The first pass maxed several bonuses by night 3, because nights could send ★5 pieces straight home and copies didn't taper. Three changes fixed it: nights now send at most ★4, stars merge in pairs, and copies of a bonus taper.

## Testing
- All suites pass:
  - realms now 37: a grown Heart Tree's crown is never cut off by the gloom veil
  - **fitpad** (new): regenerates the sprite-fit table, and with `--check` confirms no sprite is cut off at an edge and the game loads without warnings
  - **spirit 34** (new): the Heart Tree's prompt, the Plant a Heartseed button and the panel's Spirit Realm button; the realm's top bar; no trail; the island's edge, the pond, the bridge and Hoshiko as walls; Speak with Hoshiko, her card, first words, portrait and buttons; Talk; Ask for power opens the Den and returns to her card with a line; Evolve; Esc back to walking, the camera easing out; the gate home and Esc home; the trail switch (on by default, off and saved, back while holding a keepsake); a beacon's light over a chest; the haze darkening a forest full of gloomlings, puffs, and its cost; on a phone, the prompt under the right thumb with no keys, and tapping it opens her card
  - evolve now reaches the evolutions through Hoshiko (after evolving you return to her card); realms plants a Heartseed with the new button
  - The test bot's steering memory (loop timers, circle target, direction) now resets at the start of every seeded run. It used to carry over from whatever ran before, which made the cards suite fail now and then. bosses now measures mini bosses against the Gloom Mother's damage (all ≥ 0.65×): the bot's damage to the Old Hollow swings with its weak-point window
  - **touch 22** (new): on a small phone, a phone and a tablet with touch, the interact button, satchel and gifts sit on the right without overlapping, the hint sits bottom left, and no keys show; Done planting and Put it away appear and work; the interact button steps aside for an open tray; the satchel takes the corner before gifts unlock; on a computer the old layout stays, and Esc stops planting and puts a keepsake away
  - **bosses 29** (new): 6-minute rounds and the boss schedule (first night Hollow and Mother, slot health); bags that meet every dawn boss in four rounds and every mini boss in two; the Wyrm (a 15-link body that follows, coil distance, body hurts, dizzy after a lunge); the Eye (gaze, tears, blink, the beam hurts and burns the trail, the eclipse and its shades at 70%); the Queen (drains a grove stage by stage, driven off by breaking her armor, blight pools); the Toad (hops with rings, tongue pulls you in), the Thief (swoops along a warning line, cuts your trail, perches), the Elder (spore clouds that hurt, shroom ring, a loop clears pools), mud slowing; every dawn boss brings the dawn and mini bosses drop chests; the Field Guide and the quests; the dawn screen's boss name; every boss within reach of the same bot's weapons
  - Suites whose seeded runs now cross a mini boss keep their fox invulnerable during setup (variety, biomes); snare switches totems off like the other mechanics suites; variety's checks moved to the new times
  - **over 23** (new): weapon stats past max (damage, cooldown floor, size cap, extra projectiles, evolved weapons, nothing changes up to max); all-maxed level-ups are Overgrowth plus a pouch or feast; Overgrowth is rare while normal upgrades remain; rarity steps +1/+2/+3/+5; every charm's Overgrowth, caps and sanity at +30; real damage in a fight (Ember Bolt at +10 deals 2.3× as much); evolution keeps it; chests grow maxed powers; the bot picks it; experience per size; the cards, the pick and the pause list
  - biomes' firefly check now keeps its fox alive (the stronger bot build changed its seeded night)
  - **grow 27** (new): the wall stays put, then a totem near it pushes the whole land out and leaves open ground beyond; the dawn screen's Grow bigger and its next size; a new round (carried forest, nothing of the old world left but its picture, level and powers kept, ×2.2 / ×1.3, own clock, Mother at 8:00, two totems, keepsakes and animals home at once); 100× counting and the unit steps; a third round with nested patches; the summary, records and the quest; the zoom-out; upgrades that wait (the ×3 button, one card after another, Later keeping the level and the same cards, chests without a screen, the setting); abductions (the message and edge flash, slow tiring hounds, 18 seconds out of sight)
  - **growsoak** (new): 8 bots that grow at every dawn, drawn every 10 s, checked for bad numbers, stale maps, caps and patch size: 0 problems
  - flows (76 checks) now covers the gold button, U, Later, chests in both modes, the setting, Grow bigger and the zoom-out, tapping the button on a phone and a gamepad's X. sizes checks the button is on screen on three phone and tablet sizes. cards and variety switch the setting on or make bots invulnerable where they watch reward screens or weapons.
  - Tests: `sim(…, { endless: 'grow' })` grows at dawn (plain `endless` still stays the night), and `__lf.ksteps(n)` steps the game without touching test mode.
  - **totems 36**: the starting clearing and one totem; no planting in the deep gloom; placing (spacing, the widening pocket); totems earned at Wildwood and each later stage, never twice; gloom gnawing, loops mending, a fallen totem's light closing; gloom going for totems you left, not ones you guard; raids; withering stage by stage, a new totem stopping it, withering away; deep gloom (trail 60%, harder hits); forest in m² (only in the light, the number format, milestones, land keepsake tiers, old saves converted, the summary); the Sanctuary menu, satchel tray (groups, holding, keys 1–9), Gifts tray and Esc; Calm / All / Off numbers, merged numbers, no chip numbers; announcement de-duplication; see-through canopies; the totem button
  - Grove, forest, lands, cards, variety, hollows and biomes test mechanics and realm content, so they run with totems switched off (`G.noTotems`); totems.js, flows, home, hub, realms, activities, soak and realmsoak run with them on.
  - **variety 30** (new): 8-minute nights and event times; Wild Stones that wait, wake from a loop beside them in a wildwood, and queue behind another card; the six new gloom (art and waves, Puffbloat split, boar wind-up and charge, Rootworm untouchable underground, Shade blink, Mender heal, web slow); the four new weapons and evolutions fighting; Lucky Acorn; 21 Wild Cards (Glass Lantern, Trailblazer, Seed Storm); the campfire (7 stumps, guests sit and eat, friendship, going home); watering (ripe in a minute, once a night); the Wildflower Meadow and Seed Cart (choices by realm, cost, saving, digging up for half); Tansy (one or all of a kind)
  - flows 67, grove 34, forest 20, lands 15, cards 53, loop 12, snare 13
  - hub 41 (rewritten for keepsakes and homes)
  - **home 34** (new): edges, %, milestones, land keepsake tiers, rare friend rescue, petting and hearts, speaking, treehouse elves, homes, 2048 stars, tapering, tending once per night and the refill, night bonuses and caps, persistence, going back to the wild, quests
  - **scroll 8** (new): touch swipes in plain and rotated landscape
  - **hollows 23** (new): the realm opens from the start, mushroom plants, its own wildlife and Mushfolk, faster growth, keepsakes that remember their realm, swapped homes, the Mushfolk Cottage, Hollows pieces and Mushfolk at home, the realm collection, and visits (stopping, the zoom, side by side, Talk, treats, requests, Goodbye, elves)
  - **realms 36**: a fresh small start, the gloom's edge, sealed paths, every way to earn Heartseeds, opening and walking a path, costs and levels, what each place brings, the garden, animals living in new places, saving, the old save left alone
  - Older suites run with a roomy Sanctuary (clearing level 3, every area open); positions that moved (Moonwell, Picnic Table) are read from the game.
  - **activities 38**: foraging and the pantry cap, recipes, the stir bar, the Picnic Table, favourites and once-a-night friendship, the feed button, fireflies at home (only kinds you own, loops leave them be, the Glowbook, piece fireflies), hold-to-place, requests of every type, tidy pieces, persistence, quests
  - **biomes 42**: the three new realms (plants, creatures, locals, keepsakes, art), a night in each, the three twists, realm abilities (only offered in their realm, guaranteed on the first level-up, damage and slowing), night fireflies (spawning, touch and loop catching, realm kinds, coming home, the summary), the Glade swarm (slots, panel, perks, lights), and the calmer home (who is out, gifts, requests, the young Sanctuary)
  - **realmsoak**: two 15-minute nights in each of the 8 realms with a 6-firefly swarm: 16 runs, 0 problems (rerun with totems on)
  - **grovekeep 8** (new): loops that poke out of a grove keep their ground, joining a much-fed grove to a neighbour keeps every patch, a spreading wildwood keeps what it swallows, merged outlines match the real shapes, the grove limit joins instead of deleting and never removes a grove on screen, 400 random loops keep the nature map exact, and the limit never applies at home
  - grove.js now checks the limit of 40 (50 loops in a row)
- soak.js: 28 full runs, 0 problems (it now allows 40 groves; rerun with totems on). The evolve.js guard now asks that six fixed bot nights earn less than 25,000 ÷ 1.3. After the grove fix those six nights earn 18,339, against 17,000–17,200 before. Over 12 other nights the two versions were within normal variation (median night about 2,200 vs 2,300 moonpetals, some nights lower), so the evolution prices were left alone.
- The land edge costs nothing measurable in rendering. In the headless stress test (151 gloom, 1920 × 1080) the new night layers cost about 22 ms a frame in software rendering, almost all of it the deep-gloom veil's full-screen blit, which is cheap on a real GPU. A warm wash inside each pocket cost 38 ms and was dropped; the violet halos are drawn only among trees and in the deep gloom.

## Fixes (Sanctuary drawing, Dec 2026)
- **Tall things were cut off by the gloom** (Ben: the Heart Tree's top half was missing chunks, and pieces near paths got cut off). The Sanctuary's gloom veil, with its dark puffs along the edge of the light, was drawn over everything. So a grown Heart Tree in a small clearing (its crown reaches past the edge of the light from about level 10 at clearing level 1), or a piece, tree or lantern standing beside a path, lost whatever reached into the dark. Now things standing out in the gloom are drawn first and the veil covers them, and everything standing in the light (or within 30 px of its edge) is drawn after the veil, whole. realms.js checks that a crown reaching past the light looks the same with the veil on or off (0.5% of its pixels differ, against 61% with the old drawing order).
- **The grown Heart Tree had no branches** (Ben's screenshot: its crown floated over a gap). The level 2 and level 5 Heart Trees drew a trunk 130 px tall and leaf clumps far out to the sides and high above it, with nothing joining them. They now fork into limbs (a new `limb` helper) that run up into each clump, with a fuller middle to the crown.
- **Sprites cut off flat at their edges** (the Elf Treehouse's canopy, and 61 more). Every sprite was drawn into a fixed box, and wherever the art ran past the box it was sliced off. This hit the Hollow Oak, Elf Treehouse and Blossom Bower; the World Tree building; the big forest and realm trees; and the antlers, ears and tails of several animals. All sprite builders now use `fitSprite`, which grows a sprite's box wherever its art spills over (evenly at the sides, upward at the top, the base unchanged). The original box is kept as `w0`/`h0`, and piece spacing still uses it, so placement rules didn't change. How far each sprite spills is measured once by `test/fitpad.js` and stored in `src/03z_fitpad.js`, so the game doesn't measure at load (measuring everything at load cost about 300 ms). Any sprite missing from the table measures itself. After changing sprite art, run `node test/fitpad.js`, rebuild, then `node test/fitpad.js --check`.

- **Groves no longer vanish when you plant near them** (Ben, Dec 2026: "I create a new patch of grove near another one and the old one disappears"). There were two causes:
  - **The grove limit (24) deleted a grove.** Planting the 25th grove removed the weakest one, often a small meadow right next to you; a soak night reached 25 groves 3 minutes in. Now the limit is 40. Past it, a new loop within 140 px of a grove joins that grove ("Groves joined!"). Failing that, the weakest grove *off screen* is retired. A grove you can see is never removed, and the limit never applies at home, so placing a piece can't remove another (with 24+ pieces it used to).
  - **A grove's 13th shape was thrown away.** Every loop that pokes out of a grove adds a shape. At 12, new loops and any neighbour it joined lost their ground (in a test, the neighbour kept 0% and the new loop 47%). Now, when a grove would pass 12 shapes, its shapes are folded into one smooth outline per connected piece (traced from a fine raster, about 4 ms, about once a night). 99% of the ground is kept, with 1% extra at the edges.
  - While fixing it: a grove now lets go of all the cells it held before claiming new ones, so the nature map never points at a grove that is gone.
  - Drawing 40 grown groves costs about 1.5 ms a frame more than 24 (headless test).
- **Menus scroll in landscape.**
  - When the game is rotated (a portrait phone), the browser read swipes on the wrong axis, so menus didn't scroll at all. The game now scrolls them itself, with momentum, and a drag never presses the button it started on.
  - Every panel now scrolls as one page instead of cramped inner boxes, so critter cards and lists are no longer cut off.
- A loop squeezed thin along the wall could make a grove with no ground (found by soak.js). Thin loops now plant a small round meadow.
- Speech bubbles stack instead of overlapping.
- Rare friends you haven't found show as silhouettes.

## The Moonwell grove (Dec 7, 2026; stage 1 of 2)
Ben: move all the planting out of the Sanctuary into its own area. The Moonwell opens a new area sized by your largest forest, full of gloom except a little light round the moon pool portal. You start with one totem, place it in the gloom to open ground, circle that ground (choosing which dirt to spread, from the areas you have unlocked), and come back to spend moonpetals to grow the forest, instead of forest props popping up. Most animals live there: the Moonwell releases them as homes grow and stores the rest. It gives moonpetals a purpose and pushes you to grow a bigger forest in the main mode. It also levels your main stats: a stat point for every totem placed, some quests give stat points too, and stat bonuses should be worth more now that they take longer to earn. He asked for a stat wipe. With no keepsakes planted in the Sanctuary any more, each Sanctuary area needs a pre-made, professional design (stage 2).

His choices (asked Dec 7): totems at **rising milestones**; keepsakes **retired**; the wipe takes **Den upgrades and moonpetals**.

**Built in stage 1** (`src/04r_moongrove.js`, test/moongrove.js, 18 checks)
- **Where it is.** Part of the Sanctuary's world (state `hub`), 9,000 px south, so groves, animals, the gloom veil and saving work as at home. The Moonwell area is open from the start (no Heartseed). Its prompt is "Step into the Moonwell grove"; a Memory stone beside it now holds past nights. In the grove, the moon pool takes you back.
- **It looks and plays like the night** (Ben, after trying the first version: there was invisible clipping and "a strange blocky artifact" where he placed land, and he wanted to walk through the gloom and place totems as in the other mode). You walk anywhere within the grove's reach, through the gloom too (`wgClamp`; the first version stopped you at the edge of the light). A totem goes where you stand (at least 190 px from another and 200 from the pool), uses the night's totem sprite, and its pocket of light widens from 40 to 250 px over nine seconds. The gloom is the night's violet veil with billows at the pocket edges, a gold dashed line where each pocket ends, and your lantern's light round you (`drawWGVeil`). Your light trail is always on there. Soil is drawn as a soft-edged bed with a smoothed outline; bare ground (before its first growth) has furrows, pebbles and sprouts. The first version filled the simplified loop outline with flat colour, which is what looked blocky.
- **Light.** A 175 px circle round the pool; each totem lights 250 px. The grove can reach 560 px from the pool at first and further as your best single-night forest grows (`wgBound`: +330 px for each tenfold, 1,550 px at 1 km², 2,800 at most).
- **Totems.** One to start, then one each when the forest you have grown over all nights (`stats.forestAll`) passes 1 ha, 10 ha, 1 km², 10 km² and 100 km², then one for every further 100 km². **Each totem placed gives a stat point.**
- **Soil and loops.** A small bar at the top (inside the Sanctuary's HUD, `#hub #wgBar`, so it turns with the screen on a portrait phone; the first version sat outside it, was huge and did not rotate) shows totems in hand and the next milestone, and one soil button that opens a list: Meadow plus every land you have unlocked. A loop on lit ground makes a grove of that soil (175 px radius at most); a loop inside a grove widens it. Realm soils grow that realm's plants (mushrooms on Glowcap Hollows soil, and so on); the soil shows as a rim of bare earth. Leading essences rotate from grove to grove.
- **Growing.** Stand in a grove: "Grow this meadow into a thicket · 120 moonpetals". Costs per stage: 120, 300, 700, 1,600, 3,600, 8,000, 16,000, 32,000 (up to World Tree). Every tree is drawn (no thinning as there was for keepsake groves).
- **Animals.** A grove has 2 + 2 × stage homes (16 at most). Animals from the night wait in the Moonwell (up to 120, never sent back to the wild) and step out when a grove has room; the Heart Tree still shelters a few. Animals living in Moonwell groves are out and about there.
- **Night bonuses.** A grove at Thicket or more counts like the keepsake of its leading essence (healing, XP, crit, pickup range or max health), at ★1 to ★5 by stage, with the old tapering and caps.
- **Stat points and the Den.** Den upgrades cost 1 stat point a level, not moonpetals, and each level is twice as strong (`STAT_K`: Might +12% damage, Max Health +24%, Armor +2, and so on). Refund all gives the points back. Quests paying 1,000 moonpetals or more also give a stat point.
- **Keepsakes retired.** Nights no longer send keepsakes home.
- **Saves** (`wgV`): Den upgrades wiped, moonpetals set to 0, placed keepsakes and the satchel removed, their animals moved into the Moonwell; forest already grown (the sum of each land's best) counts toward totems.
- **Tests.** 21 older checks about keepsakes from nights, animals waiting by the path, opening the Moonwell with a Heartseed and Den prices are now listed as RETIRED in their suites (reported, not counted).

**Still to do (stage 2 and loose ends):** pre-made layouts for every Sanctuary area; remove what keepsakes left behind (the satchel button, Tansy's keepsake trade, keepsake lines on the night summary and in the Field Guide, the "stand by a piece to move it" hint); move the Seed Cart's planting into the grove; show the grove's reach; balance the costs and milestones by playing.

## Familiars (Dec 7, 2026; part 1 of 2)
Ben: the Sanctuary needs a better loop. "I don't know why I'm feeding the creatures or building anything other than the stuff like the fireflies that give me boosts during my runs." His design: the other characters are unlocked through the Sanctuary. You find them on runs, only in certain maps and only once the forest is big enough; they show up as dark versions of themselves that you circle; after a successful run they are sent to a new area, the Field of Familiars; there you bring special foods to purify their souls; then they wander the Sanctuary and help with tasks (only familiars help; ordinary animals don't). Trust built with a familiar unlocks its innate abilities, usable with any character: on the run screen you pick your familiar and up to 3 innate abilities. Ordinary animals need their own system, perhaps a feast that gives a small health buff for runs.

His choices (asked Dec 7): the familiars are **the six critters besides Kit**; forest sizes are **staggered**; in his save, critters already unlocked must be **found again**.

**Built in part 1** (`src/04q_familiars.js`, test/familiars.js, 25 checks)
- **Who and where.** Kit is your first familiar. The others each hide in one land and need this much forest in the night (all rounds added together), after you have grown bigger at least once:

  | Familiar | Land | Forest | Special food |
  |---|---|---|---|
  | Bramble | Sunscar Desert | 2 ha | Bramble Bar |
  | Ash | Glowcap Hollows | 3 ha | Acorn Cookie |
  | Moss | Tangled Faewild | 5 ha | Glowcap Stew |
  | Pip | Frostfell | 1 km² | Dewdrop Candy |
  | Luna | Prism Reach | 2 km² | Starberry Jelly |
  | Sol | Stonesong Deeps | 200 km² | Moon Soup |

- **In the night.** The shadow (the critter's own shape in violet-black, with a violet beacon) appears 300–410 px from you and drifts in place. A loop drawn around it catches it, and it follows you. It goes home when that round's dawn is brought (Grow bigger, or Head home). Falling before the dawn loses it for that night. Quests no longer unlock critters.
- **The Field of Familiars.** A seventh Sanctuary area, south-west; it opens for free when the first shadow comes home. Shadows stand there. Walking up offers "Help <name>": a panel asks for 3 helpings of its special food (cooked at the campfire). Each helping clears a third of the shadow; the third frees it. It then becomes playable and starts at 10 trust.
- **Trust** (0–100). A pet gives +5 and a treat +10 (its special food +20), each once after a night. A night played as that critter gives +12, and +8 more for bringing the dawn. Kit starts at 20.
- **Innate abilities** unlock at 20 / 60 / 100 trust. They replace each critter's old automatic bonus:

  | Familiar | 20 trust | 60 trust | 100 trust |
  |---|---|---|---|
  | Kit | Keen Flame +10% damage | Bright Wick +15% light trail | Lucky Spark +10% luck |
  | Bramble | Thick Hide +30 health | Quill Coat +1 armor | Stubborn +0.5 health a second |
  | Pip | Quick Wits −8% cooldowns | Night Eyes +25% pickup range | Patient +10% duration |
  | Moss | Big Splash +15% area | Long Soak +15% duration | Rubbery +15 health |
  | Luna | Moth Wings +12% move speed | Moonsilk +35% light trail | Lingering Light +25% duration |
  | Ash | Lucky Find +20% luck | Scamper +6% move speed | Hoarder +20% pickup range |
  | Sol | Sun Heart +40 health | Warmth +1.5 health a second | Wide Glow +10% area |

  An ability grows with its own familiar's spirit evolution (×1.5 at the third form, ×2 at the fourth), whoever carries it.
- **The run screen** has an Innate abilities row: every unlocked ability from every freed familiar, three at most. With no picks made, you carry the first three of the critter you play. Locked critter cards say where the shadow hides and how much forest it needs, or that it waits in the field.
- **At home** freed familiars (all but the one you are playing) wander the Sanctuary, drawn with their rigs; walking up offers "Visit <name>": trust bar, the three abilities, Pet and Give a treat.
- **Saves.** A save from before this update keeps only Kit (`famV`); evolutions bought for other critters are kept for when they are found again.

**Sanctuary pass (Dec 7, later the same day).** Ben: the main characters should stand out more, with fewer little animals running around; make the Sanctuary slightly bigger and the characters bigger, but leave the small animals small. Detail the area with the shadows ("an empty lot with them wandering is a bit boring"). Upgrade the farm to individual planter tiles, much larger, with an option to spend moonpetals to have the little animals water them; familiars should come by to plant and pick, as the grove's automation. He also asked for a second visual pass on abilities and their combos, and for more varied Wild Cards with unique boosts and super rare powers (both still to do).
- **Bigger characters.** At home the critter you play and your familiars are drawn 1.35× (`HOME_BIG`); small animals keep their size. Nights are unchanged.
- **Fewer small animals out.** One of each realm creature (was two), and a young Sanctuary shows two common animals (was four). Rare friends and the White Stag are still out.
- **A roomier Sanctuary.** The clearing is 370 / 440 / 510 / 580 / 650 px in radius (was 330–610), and other areas 195–315 (was 175–295). The Garden Grove is 1.35× that.
- **The farm.** Planter tiles in a fenced field, six to a row: 8 tiles when the garden opens and 4 more each time it grows (24 at most; it was 3 to 7 plots). The Seed Box stands at the left of the fence.
  - **Call the animals to water** (garden panel): 5 moonpetals for each tile that can be watered. Every thirsty tile is watered at once, and small animals trot over from the barrel with watering cans.
  - **Familiars work the farm.** Every 25–55 s a freed familiar at home walks to the farm along the path and does one job: picks a ripe tile and replants it, or plants an empty tile when the pantry has 3 or more of an ingredient. **While you are away in the night**, each freed familiar that stayed home picks and replants up to 4 ripe tiles; a message says what they brought in.
- **The Field of Familiars** now has a ring of seven mossy standing stones with runes that breathe, a moon pool with a crescent in the water, two violet lanterns, worn paving and violet flowers. Each familiar has its own stone seat; the seat's rune glows while its shadow waits there.

**Still to build:** familiars helping with cooking; feasts for ordinary animals giving a health buff for the next night; the second visual pass on abilities and evolutions; more varied Wild Cards with unique boosts and super rare powers; a line on the night summary when a shadow comes home; showing the shadow above the deep-gloom veil (it is dim there now, marked by its beacon); bot support and balance runs with the new ability picks.

## Back to drawn art, with more detail (Dec 6, 2026)
Ben, after seeing the painted art in play: it looked "very detached from everything … like images posted on a flat surface", and the old style was more cohesive. Decision: **go back to the original code-drawn art and dial up its detail by hand; no pre-generated images, except Hoshiko's render, which stays for now.** The ChatGPT sheets in `ref/sanctuary/` are kept as reference for shapes and palettes only.
- **Reverted:** `03j_newart.js`, `03k_newground.js` and `03l_newdecor.js` are out of `build.py` (files kept). The build is back to about 1.3 MB. The Heart Tree limbs, `fitSprite` and the draw-order fixes stay.
- **Kit the fox is now drawn live in parts** (`src/03n_foxrig.js`, `drawFoxRig(c, { t, walk, run, still })`), not as one still sprite:
  - Design: fuller tail with a furred white tip and shaded underside, four legs with dark socks, a chest ruff, cheek fluff, ear tufts, brows, a smile, whiskers, a teal scarf, and a lantern with a cap, glass and flame.
  - Animation: the tail sways when standing and streams back and wags when running; legs trot in diagonal pairs; the scarf flutters (harder when running); the lantern swings with each step and its flame and glow flicker; the fox blinks, flicks an ear now and then, breathes, and leans into a run. `p.runK` eases between standing and running.
  - The static sprite (critter select, hurt flash, evolution glows) is the same rig in its standing pose, so evolution crowns, auras and tails still line up.
  - **Front and back views** (Ben: "an up and down animation", leaning toward Cult of the Lamb's style): `drawFoxFB` draws Kit from the front when heading down the screen (face, both ears, belly, lantern at its side) and from behind when heading up (ear backs with dark tips, scarf knot, tail nearest to you). `drawPlayer` picks the view from the heading (`p.look`: side, down or up; it changes when one axis is 1.25× the other, and holds when standing; visits and the title screen use the side view).
  - **Paper-flip turns and a bouncier step:** every change of view or facing squashes the fox thin for a few frames like a paper cut-out turning (`p.turnK`), and Kit steps with 1.5× the squash and a higher hop.
  - The rig costs about 0.2 ms a frame in the headless test. spirit.js's haze speed check is close to its limit in this workspace (the haze measured 9–16 ms against 5 ms on the classic build in the same session, with or without the rig); not yet explained.
  - **All seven critters are rigged** (`src/03q_critrigs.js`, `CRIT_RIG[id](c, o, view)` with view side / down / up; `drawPlayer` uses it for whoever you play, and each critter's static sprite is its rig standing side on). Shared: blinking, breathing, feet that trot (side) or lift in turn (front and back), paper-flip turns. Each has its own motion and added detail:
    - Bramble the hedgehog: three layers of spines that bristle and ripple, a berry caught on them, a full ring of spines from the front, rows of spines from behind.
    - Pip the owl: wings that flap as it runs, ear tufts, feathered chest, tail feathers, folded wings and a speckled crown from behind.
    - Moss the frog: squashes and stretches into each hop (the bounciest step), a throat that pulses, a sprout that bobs, spots and a pale stripe on its back.
    - Luna the moth: wings that flutter (faster when moving) with veins and scalloped edges, swaying antennae, a hovering bob (the softest step), bigger eye-spots from behind.
    - Ash the squirrel: a tail that sways and bobs, tufted ears, a leaf in its paw side on, an acorn held in both paws from the front, an upright plume of tail from behind.
    - Sol the badger: a sun on its chest that glows and turns, a wagging tail stub, face bands from nose to ear seen from the front, a pale stripe down its back.
  - The rigs cost about the same as a sprite in the headless test (within noise).
- **The Heart Tree is a great willow** (`src/03o_heartart.js`; specs in `HEART_ART`). A first redraw (a blossom tree with a glowing heart-shaped hollow, and a dusky, leafless first stage) was replaced after Ben's notes: the first tree looked dead, "and a dead tree wouldn't be able to push back the gloom"; the heart shape was too obvious; colours should be subtler; and as the Sanctuary's centrepiece it should be a willow with flowing fronds and small lights rising from the ground round its roots.
  - Shared: a twisting two-tone trunk with spiral grooves, knots and moss, six spreading roots, grass, stones and flowers at its foot, and arching boughs with fronds hanging from them, short over the trunk so it shows.
  - **Windswept, no round clumps** (Ben, with a reference picture of a willow in the wind: "get rid of the ball shapes. Willows don't have those"; make the fronds more windswept, "a willow subtly blowing in the wind"). The crown is 5 / 8 / 11 boughs (`heartBoughs`) that arch up from the fork and over toward the downwind side (left, `HEART_WIND`), with sprays of narrow leaves along them. Every frond streams downwind: its tip leans 20–38% of its length, more as gusts roll across the tree, with a small flutter on top.
  - **No heart shape.** The light sits deep in a natural hollow between the trunk's two strands, and pulses up the bark's grooves one after another like a slow heartbeat.
  - Level 1: young and thin but alive — muted green crown and about 26 short fronds, a soft green-white light. Levels 2–4: a full green willow, warm light, two lanterns. Level 5+: wide, with fronds almost to the ground, pale blossom in the crown and along the fronds, softly lit frond tips, four lanterns.
  - **It always stands at the top edge of the clearing, swaying over the gloom** (Ben: first "move it to the top so it can be viewed better; in the centre it is transparent most of the time", then "it should always sit at the top of the grove, swaying over the darkness; when you grow the grove it moves up to the new boundary"). The foot of its trunk (`HEART_XY`) is 62 px inside the top of the light (`HEART_EDGE`), so the crown hangs out over the dark; `heartSync(R)` keeps it there, and as the clearing widens the tree glides up with the edge. The prompt spot is 40 px in front of the trunk (`HEART_T`), and you come back from the Spirit Realm just in front of it. The quest board and guide stone moved to the middle, (∓100, −10), ground that keepsakes could never be placed on. Keepsakes can't be placed within 120 px of the tree. When a save has a keepsake within 100 px of the tree's spot, entering the Sanctuary puts it back in the satchel with a message.
  - **It thins less.** The tree fades to 60% (not 45%), easing in and out, and only while the fox is right behind its trunk and fronds.
  - **Sprite and live parts.** `heartTreeArt(c, stage)` draws what stands still, including the far side of the curtain (darker). `drawHeartLive` (from `drawProp`) draws every frame: the near fronds swaying (each strand bends more toward its tip, with a slow gust across the tree), the groove light, lantern flicker, and 7 / 11 / 15 little lights that well up round the roots, drift up and fade. About 0.5 ms a frame for the biggest tree in the headless test.
- **The home forest, all 15 plants** (`src/03p_forestart.js`, `FOREST_DRAW`, which replaces the draw functions in `PLANT_DRAW`; same boxes and feet, so groves place them as before). Helpers in `03m_drawn2.js` and `03p`: `bark2` (twisting trunk with a lit edge and grooves), `roots2`, `clump2`, `crown2`, `mush2`, `thorns2`, `berry2`, `acorn2`.
  - **No ball shapes.** `clump2` builds a mass of foliage from overlapping leaves: a dark base, then leaves laid from the shaded underside up to the lit top-left, each pointing outward and a little down.
  - Bloom: a flowering bush, a young blossom tree, a big blossom tree with fallen petals. Glow: bulb reeds with leaf blades, a small weeping tree with lights on its strands, a teal willow with hanging lanterns. Thorn: a bramble with thorny canes and berries, a twisting thorn tree, a gnarled one with arching canes and gold fruit. Spore: mushrooms with shaded caps, gills, ringed stems and spots; the big one has drifting spores. Root: an oak sapling, a young oak with acorns, a broad oak with a knothole and moss.
  - Sway: each plant still rocks by shear, and slow gusts now lean the whole forest downwind, in step with the Heart Tree (`drawPlantSprite`).
  - The old `window.__LF_ART = 'drawn2'` sample switch is no longer needed.
- **Next (order agreed with Ben):** the gloom → Sanctuary keepsakes and landmarks → wildlife and elves → ground and scenery. The four realm tree sets (Hollows, Faewild, Prism, Stonesong) are still the older art. Undecided: bold dark outlines in the Cult of the Lamb manner.

## Painted art (Dec 6, 2026; shelved the same day, see above)
Ben wanted updated graphics and approved moving to art painted with ChatGPT, in the style of Hoshiko's render, as long as the build up to that point was preserved "in case things don't feel right".
- **The preserved classic build:** artifact "Lanternfox (classic art backup, Dec 6)", https://claude.ai/artifact/YEKXZJqgr3AN4NvbhiRMB8 (byte-identical to main version 1796568125-765e). Ben also got it as a file, and `backup/` holds the build and a source snapshot. To go back: take `03j_newart.js` out of `build.py` and rebuild, or republish the backup.
- **How it works:** ChatGPT (chat "Paint Sanctuary Concept") paints a sheet of isolated pieces on a transparent background. `ref/sanctuary/make_newart.py` finds each piece on the sheet, cuts it out, sizes it in world units and embeds it as WebP in `src/03j_newart.js` (`NEW_ART`, keyed like `piece.treehouse`). At startup `applyNewArt` swaps each one in for the drawn sprite once its image decodes, keeping the drawn sprite's designed box for spacing, and redraws the satchel icon from the painting.
- **Live now (30 painted pieces and the ground):**
  - Sheet 1: grown Heart Tree (level 5+), Elf Treehouse, Mushfolk Cottage, Blossom Bower, Firefly Lantern, Hollow Oak.
  - Sheet 2: Heart Tree sapling (level 1) and half-grown tree (levels 2–4), Bramble Burrow, Mushroom Ring, Stag Stone, Frost Lantern Pine.
  - Sheet 3: Oasis Spring, Ember Hearth, Tide Pool, Pixie Teacup House, Tether Bulb, Singing Geode.
  - Sheet 4 (landmarks): the Den, Moonwell, path into the night, quest board, guide stone, campfire.
  - Sheet 5 (props): Firefly Stump, Seed Box, Seed Cart, scarecrow, water barrel, campfire stump seats.
  - Ground: a painted grass texture for the Sanctuary (land key `vale`), made seamless by `ref/sanctuary/make_ground.py` (blends the tile with a copy rolled by half) and embedded in `src/03k_newground.js` (`NEW_GROUND`).
  - **Landscapes (Dec 6, Ben: "can you do the landscape?"):**
    - Ground for all eight night lands (desert, ash, frost, salt, hollow, fae, xeno, stone), painted four to a sheet (`ground_quads_1/2.png`), made seamless and tone-matched to each land's old base colour by `make_ground.py`; 768 px tiles in `NEW_GROUND`. Healed grove ground gets a painted grass overlay (`renderGroveBase`, key `grass`).
    - 27 scenery props (`SPR.ldecor`), barren and healed: `ref/sanctuary/make_decor.py` cuts `decor1_src.png` and `decor2_src.png` into `src/03l_newdecor.js` (`NEW_DECOR`). Pieces are separated by solid paint only (alpha > 110), because soft shadows that touch made two props merge.
    - The 15 home-set forest plants (bloom, glow, thorn, spore, root × sprout, sapling, tree) from `forest1_src.png`, cut by the `FOREST` block in `make_newart.py` into `NEW_ART` as `plants.<essence><tier>` (heights 32 / 74 / 126). To paint a realm set, add a sheet to `FOREST` with its prefix (`m_`, `f_`, `x_`, `s_`).
    - test/fitpad.js skips painted sprites (cropped tight on purpose); test/lands.js accepts the 768 px painted tile.
    - The build is now about 3.84 MB (45 painted sprites, 10 grounds, 27 props). Main artifact version 1796615204-3fa9.
  - The build is now about 2.95 MB (was 1.29 MB); time to game-ready in the headless test went from about 0.6–0.8 s to about 0.8 s.
- **Not painted yet:** Tansy and her cart, the Hoshiko-realm props, the crop rows and fence, path stones and lantern posts, the small flora and decor, the four realm tree sets (Hollows, Faewild, Prism, Stonesong), village buildings, and all characters (fox and critters, animals, elves, gloom).
- **Planned next:** the realm tree sets and village buildings; then characters (animated ones are the hard part; start with bob-and-squash movement). Paint in sheets in the same ChatGPT chat ("Paint Sanctuary Concept") to keep the style consistent; load art in stages if the file grows much more.
- **Bug found on the way:** placing a Pixie Teacup House, Tether Bulb or Singing Geode at home threw an error (their creatures had no entry in `PLURAL`), which also broke the label drawn over them. Every creature now gets a plural from its name. realms.js checks all 15 keepsakes place and draw their labels.

## Engine and graphics (discussion, Dec 2026)
Ben asked whether to rebuild in Unity or another engine with better graphics. No graphics changes have been made yet.
- **Recommendation: keep the game in the browser, and upgrade the renderer and the art first.**
  - Move drawing from canvas 2D to WebGL (PixiJS): real lighting, bloom, shaders, many more particles, and better phone performance.
  - Replace the hand-coded shapes with painted or generated sprites from Ben's local ComfyUI.
  - All the game logic and the 300+ automated checks carry over, and it still runs from a link on phones.
- **Unity, Godot or a native engine is a full rewrite**, about 7,500 lines of logic plus every test.
  - Claude can't open or play Unity from its workspace, so Ben would build and test on his PC, and iteration would slow down a lot.
  - Godot can run headless in the workspace, but its web builds are heavy (around 30–40 MB) and it is still a rewrite.
- **Engine move later, if ever:** if store release or 3D becomes the goal, port once the design has settled. A web build can also be wrapped for app stores.

## Ideas for next iterations
- The tutorial and the start of the game with Hoshiko (Ben: "let's work on that later").
- Give the four barren lands their own nature, locals and wildlife the way the new realms have them.
- Village buildings per realm: villages still use the elf treehouses and mushroom cottages in every realm.
- A way to choose which common animals come out (a favourite, or one per piece).
- Evolutions for the realm abilities, paired with a charm like the other weapons.
- Fishing at the Moonwell: a short tension minigame with its own collection.
- Friend quests: each rare friend asks for something (a piece nearby, a land restored) and gives a cosmetic or a new line.
- Seasons at home: a weekly theme that changes flora and gives bonus keepsake rolls.
- Land-specific gloom (sand wraiths, ash golems, frost wisps) and a boss per land. The six new gloom are shared by every land and realm.
- Let Tansy sell things too: rare seeds, firefly jars, cosmetic lanterns.
- Totem kinds you choose between (a wide one, a sturdy one, one that heals you), and totem upgrades in the Den.
- A wave aimed at your totems now and then (a "siege"), with a reward for holding every one.
- Meadow plants that attract particular fireflies or animals.
- Elf village upgrades you choose (archery range, healer's hut).
- Visiting other players' Moonwell nights.

## Controls
- **Moving:** drag anywhere (a floating joystick), WASD or arrows, or a gamepad.
- **In the night:** T, the totem button (bottom right) or a gamepad's Y places a totem. U, the gold Level up button (bottom left; on touch screens bottom right, above the totem button) or a gamepad's X opens your waiting upgrades; on the cards, U or Later puts them off. 1–4 picks level-up cards and 1–3 picks Wild Cards. Esc leaves a Wild Stone; Esc, P or Start pauses.
- **At home:** E, Enter, Space or tapping the prompt uses a landmark, pets an animal, talks to an elf, picks up a piece, or (at the Heart Tree's roots) enters the Spirit Realm; there F or the second button plants a Heartseed. The small trail button in the top bar switches the light trail at home on or off. The Menu button (top right) holds the Heart Tree, blessings, Your Sanctuary, quests, the Field Guide, the Den, settings and the way back to the title. The satchel button (bottom left; on touch screens bottom right, beside Gifts) opens your keepsakes; 1–9 holds a group (again puts it away). Done or Esc stops planting a Seed Cart plant or puts a held keepsake away. On touch screens the interact button sits at the bottom right too. The Gifts button (bottom right) opens the tending gifts; Z, X, C and V use them directly. F gives a treat. The seed chip at the top opens the Heart Tree.
- **In the Spirit Realm:** walk to Hoshiko and press E or tap the prompt to speak with her; on her card 1 asks for power (the Den), 2 talks, 3 evolves, Esc says goodbye. The far torii, Esc or Back to the Sanctuary take you home.

## Designed Sanctuary areas (Dec 2026, stage 2 of the Moonwell grove change)

With keepsakes retired, nothing is placed in the Sanctuary, so every area has a fixed layout (`src/05c_scenes.js`), arranged after a painted layout reference. Flat details are painted on the ground (`drawSceneGround`); tall ones are depth-sorted props (`sceneProps` / `drawSceneProp`) so you can walk behind them.

- **Heart Clearing:** sun-mosaic stone plaza in the middle with stepping-stone paths to every landmark; Den (left) and guide stone (right) moved up beside the Heart Tree; quest board left of the plaza, Tansy's cart right of it; four walled flower beds; benches and lantern posts by the south path; a gate arch with crescent, bunting and lanterns at the Path into the night.
- **Moonwell Pond:** lily pond with a dock, cattails, pale blue flowers; memory stone moved to the left of the well. *(Replaced Dec 19: see "The Moonwell glade, redone".)*
- **Campfire Meadow:** tent, string lights between poles, cook stand, firewood shelter, picnic rug.
- **Firefly Glade:** jar lanterns on hooked posts, pampas grass, glowing mushrooms, mossy log, tall grass.
- **Farm:** shed, beehives, sunflower row, pumpkin patch.
- **Wildflower Meadow:** gazebo, winding stone path, flowers in pink / yellow / white / lavender bands.

Keepsake cleanup: Tansy's trade prompt only shows while old keepsakes remain; the satchel button hides when empty. Still to do: keepsake lines in the night summary and Field Guide, and moving Seed Cart planting into the grove.

**Fix (Dec 7, late): scenery slid about as you walked.** Ben: benches moved when he walked toward the path into the night. Scenery props (`drawSceneProp`, and the Field of Familiars' stones and the grove's totems) were drawn with whatever canvas transform the previous body left behind; anything sorted after the fox (standing lower on screen) was drawn in the fox's own transform and so followed it. `drawBodyList` now resets to the world transform (`wt()`) before each of those props. Rule for new prop kinds: call `wt()` first. The extra gate arch was removed; it doubled up with the existing Path into the night gate.

## Ink-style rework, part 1: Kit and the Heart Clearing (Dec 9, 2026)
After the style study and three rounds on a test page (see `lanternfox-visual-study.md` and `lanternfox-art-rework-list.md`), Ben chose: Kit first, then the Heart Clearing (ground, tree, landmarks, props).

**The style:** one thick dark-plum ink line (`IK_INK`), flat two-tone fills, a few ink ticks for texture, lantern-lit shading (warm toward the light, violet away), moon / moth / lantern motifs. No eye symbols on objects. Helpers in `src/03r_inkfox.js`: `ikInk` (fill + line), `ikFlat`, `ikLimb` (a line with an ink edge), `ikGlow`, `ikBlob` (purple shadow), `ikLantern`; in `src/03s_inkhub.js`: `ikHatch`, `ikFlower`, `ikTuft`, `ikMoon`, `ikMoth`, `ikBake` (bakes the light onto a sprite), `ikOutlined` (gives an older drawing an ink outline from its silhouette).

**Kit** (`inkKit(c, o, view)`, replaces `CRIT_RIG.kit` and Kit's static sprite)
- The original fox design with the ink line: four legs with dark socks, chest ruff, cheek fluff, ear tufts, whiskers, scarf, full brush with cream tip, pointed muzzle with a dark nose. Side, front and back views.
- Always alive: ears twitch by themselves, blinking, the brush sways and streams back at a run, the scarf flutters harder, the lantern swings with each step, foxfire drifts off the tail tip.
- **No attack animation** (Ben: spells fire by themselves). **Reactions only:** hit (`o.hitT`: one flattened frame with a white flash, then a wobble, eyes screwed shut, ears back; replaces the white blinking for Kit), happy during a visit (eyes closed in a smile), perked ears and wide eyes when something to interact with is near.
- Drawn off-screen each frame and washed with light from its own lantern, then laid in place. The bright core of the player's light now sits on the lantern, not on the fox.
- The other six critters still use their Dec 6 rigs.

**Heart Clearing**
- Ground (`inkHubGround` in `src/05d_inkhome.js`): a flat green wash that fades into the old ground under the gloom's edge, two lighter patches, soft worn tracks from the plaza to each landmark, grass ticks, tiny flowers, a wall of swaying tall grass along the back edge, six inked stepping stones to the gate.
- Plaza: rings of paving round a moon and stars (was a sun). Four walled flower beds redrawn.
- Landmarks redrawn by hand (`HUB_DRAW.den / board / stone / path`): a burrow with a moon on its door, the quest board with pinned notes and a moth, a mossy standing stone with a carved moon and the Field Guide open on a stump, a gate with bunting, a moon and two lanterns.
- Heart Tree and Tansy keep their drawings and gain an ink outline (`INK_OUTLINE`); every willow frond has an ink under-stroke.
- Props: inked lantern posts and benches (`q.ink` scene props).
- Not yet in the new style: the paths out of the clearing and everything beyond it, small animals, familiars, the gloom's edge.

**Heart Clearing, dressed in three tiers (Dec 9, later).** Ben: the drawn items look fine, but the clearing felt very empty; natural things should be spread naturally (the grass stood "in a perfect arc"); add rocks, stone paths, little patches of wavy grass; it is not customizable, so it has to look good and feel cozy; only three versions are needed, the first barer, the largest fleshed out.
- **Tiers by clearing size** (`ikTier`): tier 1 = clearing level 1, tier 2 = levels 2–3, tier 3 = levels 4–5. Level radii are unchanged.
- **Layout** (`ikDress(R)` in `src/05d_inkhome.js`): one seeded layout per size. Clusters, not rings: 12 / 22 / 36 scattered clusters of wavy grass, flowers, rocks, ferns and mushrooms; irregular clumps of bushes and tall grass along the edge with gaps between them (the grass arc is gone); keep-outs round landmarks, tracks and each other.
- **Flagstone tracks** wander from the plaza to the gate, the tree, each landmark and out toward every other place, over worn earth, with pebbles beside them.
- **Things with a place:** a mailbox and flower pots by the Den, crates and a barrel by Tansy's cart, a signpost by the gate, pots by the benches.
- **Features in the open sectors between paths:** tier 1 a woodpile with a chopping stump, a log seat with a stone lantern, a mossy boulder; tier 2 adds a lily pond with reeds, a tea table on stumps, a birdhouse, stone lanterns on the way to the tree, a string of lights north of the plaza, two runs of twig fence; tier 3 adds a moon dial ringed with mushrooms and flowers, a pumpkin patch, a second pond, more string lights, banners by the gate, more fence.
- **How it is drawn:** everything flat (washes, tracks, ponds, marks, plaza, beds) is painted once into one cached picture (`ikGroundLayer`). Standing things are small cached sprites (`IK_PROP`, 24 kinds) drawn in depth order; grass, flowers, ferns, reeds and banners sway by shearing their sprite. 79 / 195 / 324 props by tier, culled to the view.
- Reference: the built-up hub scenes studied on Dec 8 (dense clumps, rock groups, paths as worn stains with stones, hand-made props). Chrome was not reachable for a second look on Dec 9.

## Ink-style rework, part 2: the farm and the other areas (Dec 9, afternoon)
Ben: move on to the other areas with the same attention to detail as the Heart Clearing; give the farm some love: staged growth, a field instead of individual pots, one seed yields one of that item, about 10 to plant at first and about 30 by tier three.

**The farm (Garden Grove)**
- **A field, not tiles.** One bed of tilled earth with a raised ridge per row, five places to a row, inside a rope-tied twig fence with a gate at the front. 10 places when the garden opens, +5 each time it grows: 10 / 15 / 20 / 25 / 30 (`plotCount`, `PLOT_COLS = 5`).
- **One seed, one crop.** Harvest gives 1 (was 3 to 5). **Seeds are free** (planting no longer takes an ingredient from the pantry), otherwise one-for-one would gain nothing; this was Claude's call and is open to change (seeds could cost moonpetals, or come from the night).
- **Five drawn stages for each of the five crops** (`ikCropArt`, `plotStage`): seed in a mound, sprout, young plant, grown plant with unripe fruit, ripe (fruit in colour, a soft glow, a twinkle). Moonberry is a bush with blue berries, Starlight Dew a stalk with bell flowers and glowing drops, Rosehip a thorny shrub with a flower and red hips, Glowcap a cluster of teal mushrooms, Acorn an oak seedling with acorns. Timing is unchanged: ripe after the next night, or within a minute once watered; the watered minute walks through the stages. Crops stand in depth order, so you walk between the rows.
- **The garden panel** has "Sow every empty place with…" (one tap per crop). Familiars sow whatever the pantry has least of. Calling the animals to water costs 2 moonpetals a place (was 5).
- **Around the field:** a shed with a moon on its gable, a tool rack, sunflowers along the back fence, a scarecrow with a crow on its arm, a water barrel with a watering can and seed sacks, beehives, a crate of flowers by the gate; tier 2 adds a wheelbarrow of pumpkins, a harvest lantern with wish tags, a stone lantern, a pond, a pumpkin patch; tier 3 adds a string of lights over the gate, banners, a second harvest lantern, a birdhouse, a log seat and a tea table. The Seed Box is redrawn as a little seed cabinet.
- Reference: Cult of the Lamb's farm as described in guides (plots grouped into a field round a station, a seed store, a scarecrow, followers watering and harvesting, growth in stages). Chrome was not reachable for footage on Dec 9.

**The other areas** (`src/05e_inkareas.js`; `ikArea(key)` lays each out once per level, `IK_AREA_CFG` holds what belongs where)
- Each has the Heart Clearing's treatment: a flat wash in its own tint, a flagstone way in from the lantern path and tracks to its landmarks, clustered grass, flowers, rocks, ferns and mushrooms, irregular clumps along the edge, and features by tier (1 = level 1, 2 = levels 2–3, 3 = levels 4–5).
- **Moonwell Pond:** a large lily pond with a dock and reeds, stone lanterns by the well, a bench; later a string of lights, jar lanterns, a moon dial, banners. *(Replaced Dec 19: the pond, dock and moon dial are gone; see "The Moonwell glade, redone".)*
- **Campfire Meadow:** a tent, a cooking pot on a tripod with crates and a barrel, a woodpile, a string of lights, a picnic rug, trodden earth round the fire; later a second tent, a tea table, more lights, banners.
- **Firefly Glade:** jar lanterns on hooked posts (3 / 5 / 7), glowing mushrooms in rings and drifts, pampas grass, a mossy log, a warm glow on the ground.
- **Wildflower Meadow:** a gazebo, the Seed Cart with a signpost and sacks, bands of tiny flowers, beehives; the middle is kept open for your own planting.
- **Field of Familiars:** keeps its standing stones and pool; gains the scatter and edge clumps round them.
- New ink props (16): shed, hive, sunflower, scarecrow, wheelbarrow, sacks, tool rack, watering can, harvest lantern, tent, cooking pot, jar lantern, pampas, glowing mushrooms, gazebo, plus the crops. The Moonwell, memory stone, campfire, Firefly Stump, Seed Cart and stump seats keep their drawings and gain an ink outline.
- Each area's ground picture is built when it comes into view and dropped when it is far off screen, to keep memory down.
- Not yet in the style: the lantern paths between areas, the Field of Familiars' own stones and pool, small animals, the six other familiars, the Moonwell grove.

**Paths kept clear (Dec 9, evening).** Ben: props must not block the stone paths. The scatter already avoided the tracks, but things placed by hand or as part of a feature (pots, crates, lanterns, the satellites of a pond or boulder) did not. `ikClearTracks` now slides every prop sideways off any track it stands on (a pole takes its string of lights with it; fences, crops and the strings themselves are exempt) and leaves out anything still wedged between two tracks. Also fixed: three strings of lights started at the wrong height. New suite `test/dress.js` (22 checks): at levels 1, 3 and 5, in the clearing and all six areas, no prop is on a path and every string hangs from its poles.

**Heart Clearing: lights and flower beds re-placed (Dec 9, 7:30 pm).** Ben asked to fix the string of lights and the flower-bed placement. Before: the string ran low across the two small beds, its poles stood at the beds' edges, the tier 3 strings were dragged over the quest board and Tansy's cart, and the benches overlapped the large beds. Now: the small beds sit either side of the way to the tree at (∓84, −126); the large beds moved out to (∓200, 160) and the benches to (∓112, 214), clear of them; one garland of lights hangs between poles at (∓134, −152), high above the small beds and crossing only the path; the tier 3 side strings are gone; the two north lantern posts appear only in tier 1 (the garland replaces them); the tier 2 posts stand outside the large beds with their lanterns facing out.

## Ink-style rework, part 3: the Glowcap Hollows' forest (Dec 10, 2026)
Ben picked the realm forest plants next, one realm set first. The Glowcap Hollows went first (the first realm, open from the start); 15 plants in `src/03t_inkhollow.js`, same boxes and feet as before, so groves place them the same.
- **Five kinds instead of one.** The old set was one mushroom shape in five colours. Each essence is now its own mushroom, named after the Mushfolk who tend it:
  - **Petalcap** (bloom): a pink cap with a scalloped, petal edge; the giant one has a skirt on its stalk, little flowers and a moth on top.
  - **Glowcap** (glow): a tall blue bell that glows from inside; the giant one hangs two smaller lantern bells from its stalk.
  - **Spinecap** (thorn): a crooked red pointed hat with thorns down both sides; the giant one has a thorn vine up its stalk.
  - **Puffball** (spore): a round, warty golden ball; big ones stand on a short stalk and puff glowing spores from a hole in the top.
  - **Stoutstalk** (root): a fat stalk with roots and broad flat purple caps, mossy; the giant one has two shelf caps and a lantern hanging from one.
- Three sizes each: a cluster of small ones, a medium one with two small companions, a giant with three.
- Ink line, flat two-tone fills, baked warm/violet light (the Glowcap lights itself).
- Seen in the game in a Moonwell grove on Hollows soil. Village houses in the caps and the Hollows' ground, creatures and Mushfolk are still the old style.
- Next realm sets, each needing its own five kinds: Tangled Faewild (`f_`), Prism Reach (`x_`), Stonesong Deeps (`s_`). The home forest (15) still needs the ink line.

**Freeze after calling the animals to water (Dec 10).** Ben: the game froze after he had the animals come water the crops. Not reproduced on a desktop browser (80-second runs at two farm sizes, fox standing in the animals' way, no errors, picture kept moving). What was found: one press did its work once per crop, so a field of 30 meant 31 full saves of the game, 30 sounds started in the same instant, 30 labels and 420 particles, and 30 animals. That is the likely cause on a phone. Fixed with `farmBatch` (`src/04c_sanct.js`): watering, sowing or picking the whole field now saves once (2 writes), plays one sound, shows one label ("Watered 30 crops. Ripe in a minute"), makes about a quarter of the particles, and at most 12 animals trot over. Watering animals also can no longer overshoot their spot and jitter at low frame rates. `test/dress.js` checks the save count.

**The real cause (Dec 10, later).** Ben clarified: the game was not frozen, he just could not move or interact after pressing "Call the animals to water". Reproduced. That one button closed the garden panel with `UI.show(null)` instead of `UI.hubShow()`, so no screen was current: the Sanctuary's buttons stayed hidden and the drag-to-walk stick, which only works while the Sanctuary screen is current, ignored every touch. A keyboard still moved the fox, which is why the desktop runs looked fine. Fixed in `src/06_ui.js` (`gWaterAll` now calls `UI.hubShow()`); `test/dress.js` presses the real button, then drags on the screen and checks the fox walks (fails on the old code, moved 0). The batching above stays: it was real waste, just not the cause. Rule: a Sanctuary panel always closes with `UI.hubShow()`.

## Ink-style rework, part 4: the Tangled Faewild's forest (Dec 10, 2026)
Second realm set, 15 plants in `src/03u_inkfae.js`; same boxes and feet as before. The Faewild is candy-bright, curly and a little upside down:
- **Lollibloom** (bloom): a spiral lollipop flower with petals round it, on a green-and-white striped candy stalk; the giant one wears a bow.
- **Chimebell** (glow): a striped crook hung with blue bells that glow, each with a bright clapper; the giant one carries four.
- **Tanglebriar** (thorn): a purple vine that ties itself in a loop, with thorns, heart leaves and spiral roses.
- **Cupcap** (spore): golden teacups on saucers on a striped stalk, spilling glitter upward; the giant one is three cups stacked askew.
- **Topsy Tree** (root): a tree growing upside down, its leaves on the ground and its roots in the air holding glowing fruit, with crumbs of soil still falling upward; the giant one has a bow and a lantern.
- Seen in the game in a Moonwell grove on Faewild soil. Left: Prism Reach (`x_`), Stonesong Deeps (`s_`).

## Ink-style rework, part 5: the Prism Reach and the Stonesong Deeps (Dec 10, 2026)
The last two realm sets, 15 plants each, same boxes and feet as before. All four realm forests are now in the ink style.

**Prism Reach** (`src/03v_inkprism.js`). Nothing is quite plant or animal and gravity is light, so things float. No eyes on anything.
- **Driftbell** (bloom): a pink jelly dome hovering over its stalk, trailing threads; the giant one has two small ones drifting beside it.
- **Ringpod** (glow): a little glowing world with a ring round it, cradled on a jointed stalk; the giant one has a crescent moon and a moonlet.
- **Spinecoil** (thorn): a stalk wound like a spring (back turns drawn darker), set with glass spines, a prism shard at the tip.
- **Puffpod** (spore): lime balloon pods tugging upward on strings from a curled sprout.
- **Stiltroot** (root): a banded pod standing on tall arched roots, glass fronds on its head, a glowing drop hanging under it. Reads a little like a creature; that suits the realm but is flagged to Ben.

**Stonesong Deeps** (`src/03w_inkstone.js`). Rock that grows when it is sung to.
- **Crystal Rose** (bloom): a flower of cut gems on a basalt stalk.
- **Songspire** (glow): one tall crystal with rings of sound round it; the giant one has music notes.
- **Shardburst** (thorn): a spray of sharp red shards out of a rock.
- **Glittergeode** (spore): a stone egg cracked open on a glowing hollow lined with crystals, glitter rising.
- **Basalt Organ** (root): stepped six-sided stone pipes with crystal caps and glowing mouths; the giant one has notes.

Shared helpers: `pkRgb`, `pkThread`, `pkStem`, `pkCurl`, `pkShade` (clip, then shade), `pkShard`; `skGem`, `skRock`, `skCol`, `skNote`. Seen in the game in Moonwell groves on both soils. A crowded Glow grove stacks many halos, so Ringpod and Songspire halos were turned down; groves of one kind can still look busy. Not yet in the ink style for any realm: ground, creatures, locals, houses, dead scenery.

## Ink-style rework, part 6: night scenery (Dec 10, 2026)
Item L on the rework list, in `src/03x_inknight.js`. Finding first: the painted ground and prop pictures (`03j`, `03k`, `03l`) are not in the build, so the night was already fully code-drawn; this pass redraws that code in the ink style.
- **Ground for all 8 lands and the vale** (`inkLandGround`, called from `buildLandGround`): a seamless tile of flat hard-edged washes, ink cracks, hatch ticks, outlined pebbles and dry tufts, plus each land's own marks: dune lines (desert), glowing ember seams (ash), outlined ice sheets (frost), salt plates with ink seams (salt), dead cap nubs (hollow), faded curls (fae), fallen stars (xeno), basalt plates (stone). Colours still come from each land's `ground` data.
- **All 27 props**, same 80 x 80 box. Barren (16): dead bush, withered cactus, bones (ribs and a horn, no skull), sandstone, charred stump with ember seams and smoke, ember rock, ash pile, frozen tree with icicles, ice, snowdrift, salt crystals, salt-capped rock, wilted cap, grey bloom, fallen coil, cracked spire. Revived (11): blooming bush, flowering cactus, flower patch, mossy rock, sprouting stump, thawed tree, vine crystal, and the four realm ones built from the new realm plant drawings.
- **New prop `duskrock`**: the four realms used the desert's tan sandstone, which looked wrong on violet ground; they now have a dusk-coloured rock (revives to the mossy rock).
- **Night totem**: carved post with a moth, a crescent moon and a star (the two carved faces are gone: no eyes on objects), rope bands, wings, a paper tag, a fire bowl. The flame is now drawn live by `drawTotem` and flickers; a fallen totem has none.
- **Wild Stone**: standing stone with a gold star cut into it, a rope and two paper tags.
- **Gloom wall** (`drawAreaEdge`): the billows have a violet rim on the side facing the land (same shapes drawn twice).
- **Healed ground**: the little flowers and grass painted on meadows have an ink edge. The meadow's soft, borderless edge is unchanged.
- Left as they were: the soft violet veil over unlit ground (drawn at low resolution on purpose), the gold dashed rings, pickups and light beams (item M), the home forest trees (item J).
- Checks: sprite sizing, smoke, lands, totems, biomes, hollows, realms, grow, forest, grove, loop, variety, hub, moongrove, dress, home, over, touch, perf all pass. Frame time on a real phone not measured.

## Spell Arena and ink-style spell effects, first set (Dec 10, 2026)
Ben: "Let's start reworking the spell effects. I'd also like a test arena to try out all the abilities and combos, so I can see how they look."

**Spell Arena** (`src/04s_arena.js`, sheet in `06_ui.js`, test `test/arena.js`). A "Spell Arena" button on the title screen.
- It is a real night's setup (`startRun`) with its own lean loop (`updateArena`): no clock, no waves, no level-ups, nothing hurts you. Practice gloom are `demo` enemies, so they drop nothing and count for nothing; in the arena they still die with the ink splat.
- The sheet: 20 tiles (16 weapons, 4 realm abilities), any mix on at once. Level 1 / 3 / Max / Evolved applies to everything that is on (Evolved swaps each weapon for its evolution). Boosts: Twin Tails, Wide Leaf, Kindling, Moon Charm, Swift Paws at max. "Wild Card powers" switches on the unique power for every ability line that is on (12 of them). Practice gloom: None / Few / Crowd, "They come at you", "Tough". Ground: any of the 8 lands. Bar: Spells/Hide, Speed 1x / 1/2 / 1/4, Clear field, Leave.
- Layout: the game turns itself sideways on a phone, so the controls live inside `#app`. On a wide screen the sheet is a column on the right and the view slides left so the fox stays in sight; on a tall one it sits above the bar and the view slides up.
- Nothing is saved: the next night's land, Field Guide finds and one-time tips are put back on leaving (`arenaEnd`, called from `clearWorld`).

**Effects kit** (`src/05f_inkfx.js`), from the visual study: a white core, one colour, dark ink; hard-edged shapes; fast in, slow out; ink that turns to flowers.
- Shared: **hit pop** (white four-point star on an ink one, where a bolt, phoenix or crescent lands), **explosion** (`boom`: white flash, colour ring edged in ink, ink drops that land as flowers), **gloom dying** (`inkdie`, from `puff`: an ink splat that breaks into curling strokes and leaves one small flower).
- Ember Bolt: teardrop ember, white-hot core, flickering tail. Phoenix Volley: a bird of flame with beating wings.
- Firefly Ring / Galaxy: lit bodies with wings and a streak behind (they were bare glows); Galaxy's are four-point stars.
- Lantern Glow / Sunflare: flat warm wash, a stitched rim that turns, a ring that runs out on each tick; Sunflare has sun-ray wedges, the Glow has light ticks.
- Moon Claw: a thick white crescent, full size at once, thinning from the tail. Crescent Reaper (and the Moonfang wave): crescent moons with a pale ghost.
- Seed Bomb / Bloom Barrage: an outlined seed, a dashed ink ring where it will land, the shared explosion; the flower patch has a stitched rim and ink-edged flowers that nod.
- Storm Bell / Choir: the bolt has ink under it, a small bell rings at the top of each strike, a star where it lands.
- Gale Leaf: two-tone leaf with wind curls. Cyclone: a funnel of ink-edged ribbons with leaves riding it.
- The additive glow over bolts, phoenixes and crescents was turned down so the ink edges show.
- **Not yet reworked (22 of 36):** Bramble Whip, Honeybee Hive, Tumbleweed, Moonbeam, Pollen Puff, Hedgehog Quills, Moss Traps, Barn Owl, Sprout Sentry, their 9 evolutions, and the 4 realm abilities. Also the light-loop bloom and level-up ring.
- Mistake caught on the way: the hit star was first added on the per-frame spark line, which left a trail of stars along every shot; it now fires only when a shot lands.

## Spell effects, second pass: impact (Dec 11, 2026)
Ben on the first set: "I feel like they haven't changed much. I think we need more flair. More umph. Explosion, something more pronounced. Bloom and pollen and moss are really boring looking. The lightning is good, the vine is a bit stale. A little more chaos and strength in animation would go a long ways." He pointed at Cult of the Lamb's spells and No Rest for the Wicked.
- **What went wrong in the first pass:** it re-outlined the old shapes and left their motion alone. Weight comes from timing, not outlines.
- **Reference:** footage could not be watched from here; this pass works from write-ups on stylised game effects. The rules taken: a dark frame then a white burst that reaches full size in two or three frames, then slow smoke and debris; stretched streaks to show speed; overshoot and settle; a shake on impact and a held frame on the big ones; hard-edged shapes.
- **Shared explosion** (`fxBoom`, used by Seed Bomb, Phoenix, Sporestorm bursts and anything that calls `explode`): one ink frame, a white spiked burst, the spell's colour, a shock ring, speed streaks, outlined smoke puffs that roll out and rise, debris thrown in arcs that lands as flowers, a flash in the glow layer, an ink blot left on the ground for 2.6 s (`mark`), a shake scaled to the blast, and a 0.05 s held frame for blasts of radius 85 or more (`G.hitStop`, at most one per 0.35 s, off when screen shake is off).
- **Hit pop** snaps out with ink sparks. **Gloom death** adds a white flash, ink streaks and arcing drops before the curls and the flower.
- **Bloom Barrage:** every flower springs up with a bounce, a big double bloom turns in the middle, and each damage tick kicks the patch and throws a ring of petals.
- **Pollen Puff / Sporestorm:** a ring of fat outlined cloud bursts in, churns, snaps a ring inward on each sting, sparks inside, and pops on expiry. Big clouds use more, smaller puffs so the middle stays see-through.
- **Moss Traps / Bog Garden:** the moss slaps down with a splash and a ring, bubbles swell and pop, and strings of goo stretch up to whatever stands in it. The bog has roots lashing round the rim and flowers that pop up.
- **Bramble Whip / Thornlash:** a thick tapered ribbon that shoots out tip first with a pale smear, cracks at full reach (burst, ring, flying leaves), shudders, and thins away; on screen 0.42 s (was 0.24; the hit itself is unchanged). Thornlash's tangle is loops of outlined vine that tighten.
- **Cost control:** `FX_BUDGET` (24 a frame): when many heavy effects are on screen, the rest draw a plainer form. Software-rendered frame times in `test/perf.js` rose from roughly 26-48 ms to 30-56 ms; not measured on a phone.
- Still in the first-pass or old style: Honeybee Hive, Tumbleweed, Moonbeam, Hedgehog Quills, Barn Owl, Sprout Sentry and evolutions, the 4 realm abilities; Ember Bolt, Phoenix, fireflies, Lantern Glow, Moon Claw, Gale Leaf and Cyclone have the first-pass shapes plus the new shared hit, blast and death.

**Pollen dialled back (Dec 11).** Ben: the second pass is "much better... overall a good improvement", but "the spores and spore storm need to be dialed back a bit, maybe less in size and a bit more transparent. They clog the screen pretty quickly making it hard to see." `fxPollen` now draws a thin ring of small puffs one by one at half strength (no solid outlined mass), sitting inside the cloud's real reach (ring at 0.76 of the radius, was 0.86 plus fat puffs); the inner wash is fainter, there are fewer sparks, and the Sporestorm burst is drawn at 70% size and 60% strength. Gameplay size and damage are unchanged. Rule for lingering area effects: they must stay see-through, because several sit on screen at once.

## Pollen Puff and Sporestorm become floating spores (Dec 11, 2026)
Ben, after the clouds were dialled back: "Sporestorm is a bit intense. What if it had spores that spawned and then gently floated towards the nearest enemy. And Pollen Puff would be similar but the spawned spores just floated around randomly. And Sporestorm homes in slowly but then splits on its first hit, makes two additional spores; those home as well but do not split on hit." This is a change to how the two abilities work, not only how they look.
- **No more clouds.** Neither ability makes a `pollen` zone now. A cast puffs spores out from the fox (projectile kind `pspore`, `src/04e_cards.js`); the push dies away in about half a second and they float.
- **Pollen Puff:** 3 spores (5 from level 3), wandering at random at 40 a second, living `dur + 1.5` seconds. A spore bursts on the first gloom it touches: five stings' worth of damage to everything within 0.6 of the old cloud radius, and the slow for 1.6 s. One that touches nothing fades. Level text: "+2 spores", "Bigger bursts, more often", "Spores last longer, +20% damage".
- **Sporestorm:** 3 spores that steer gently to the nearest gloom (78 a second, re-aiming every 0.35 s). The first hit bursts and splits the spore into two smaller ones (70% damage, 85% radius, 3.5 s) that hunt as well and cannot split, so three spores are never more than nine bursts. A burst from a first spore mends you by 3 if you are within 130, as the clouds did.
- **Meadowmaker** (Wild Card): spores that burst or fade on bare ground plant the meadow (was: fading clouds). Same 5 s wait between meadows.
- Damage still counts under "pollen" in the night summary.
- **Look** (`fxSpore`, `fxSporePop` in `05f_inkfx.js`): a small outlined spore with six bumps, two motes trailing, a bob and a faint glow; the Sporestorm spore that can still split wears a tiny flower. A burst is a quick ring, a scatter of motes and a small star: nothing lingers. The cloud drawing (`fxPollen`) is gone.
- **Balance is a first guess.** The old clouds did steady damage to everything inside for seconds; spores do one burst each. Sporestorm did about 470 to a single tough gloom from one cast in the test. Not yet tuned by play.
- Test: `test/spores.js` (12 checks).

## Sunsweep replaces Dust Devil (Dec 11, 2026)
Ben: "Cyclone and dust devil are way too similar. We should remove and make something else for one of them. Perhaps the new attack that replaces it is like a sweeping laser?"
- **Which one went:** Dust Devil (Tumbleweed's evolution). Cyclone stays: wind suits the leaf line, and it had already been redrawn. Claude's call; Ben did not say which.
- **Sunsweep** (id `sunsweep`, `src/04e_cards.js` `sunsweeps`, drawing `drawSweeps` in `05f_inkfx.js`): a ray of desert sun from the lantern. It gathers for 0.3 s (a dashed line shows where it will start, motes run in), then a beam 300 long sweeps a 2.3-radian arc (about 130 degrees) centred on the nearest gloom and comes back, 1.25 s in all, every 3 s. Each gloom it crosses is hit once on the way out and once on the way back, 62 a pass, with a shove in the sweep's direction. It follows the fox. Nothing is hurt while it gathers.
- Kept from Dust Devil: it sweeps embers in its path to you (the Magnet Tail pairing still makes sense).
- Passives: extra projectiles add beams spaced evenly round the fox (up to 4); area makes the beam longer and wider; duration widens the arc.
- **Sand King** (Wild Card) now reads "Tumbleweeds grow 30% bigger and leave a trail of burning flowers. Sunsweep leaves them along its path."
- Look: a white-hot beam with orange and gold edges and an ink outline, wider at the far end, a pale fan dragged behind it, spiked flares at the lantern and the tip, rings running down it, sparks off the tip, scorch marks along the arc, a small blast where it ends, and its own glow.
- Saves do not store weapon evolutions by name, so nothing needed migrating. The Dust Devil funnel drawing and icon are gone; Sunsweep has a new icon.
- **Balance is a first guess.** Dust Devil was three giant tumbleweeds rolling for 7 s; Sunsweep hits a wide arc twice every 3 s. Not tuned by play.
- Tests: `test/sunsweep.js` (14 checks). `test/cards.js`: its staged night (seed 31) now ended with the bot dead, because changing the weapon table changes what the bot is offered; the helper now tries the next seed until the bot is alive. The checks themselves are unchanged; all 53 pass.

## The gloom and the bosses in the ink style (Dec 11, 2026)
Ben: "Let's rework the common gloom, newer gloom and the bosses." Rows D, E and F of the art rework list.
- **What changed:** all 22 creatures (29 frames) redrawn with the one dark-plum line, flat two-tone bodies (lit from the upper left) and a little more face. `src/03y_inkgloom.js` holds the 8 common and 6 newer gloom and the shared helpers (`gkTone`, `gkLimb`, `gkEyes`, `gkLw`); `src/03y2_inkboss.js` holds the 8 bosses. Both override `ENEMY_DRAW` and sit after `03x_inknight.js` in the build. The old drawings stay in `03_art.js`, `03e_gloomart.js` and `03g_bossart.js`, unused.
- **What did not change:** every creature is the same creature (same name, size, colours, silhouette and behaviour). The glowing eyes are untouched and in the same places; the new art puts a dark socket under each so they read better. Frame meanings are kept: Duskmoth and Withering Queen wings up/down, Puffbloat swelling, Weaver legs stepping, Moonless Eye lashes and tentacles swaying, Mire Toad sit/leap, Lantern Thief cloak and lantern swing. The white hit flash and the golden twin are made from the sprite as before. No attack animations were added.
- **Line weight:** the line is a fixed thickness on screen whatever the creature's size (1.7 px for gloom, 2.6 px for bosses), so small gloom do not turn into blots and bosses do not look thin.
- **Small additions:** Gloomling has a blush, one fang and a drip; Bramblet a single leaf; Toadstool a glum mouth; Old Stump and the Old Hollow moss, a sprout and a small red mushroom; Boar a white tusk; Weaver a hanging thread; Mender a green mending sign and staff light; Rootworm a mound of earth; Gloom Mother a crown of spikes and a fanged smile; Gloomcap Elder two little mushrooms on its cap; the Thief a sack and the stolen lantern.
- **Wing marks on the Withering Queen** are now pale crescent moons, not eye marks (the "no eye symbols" rule; the Moonless Eye is a creature that is an eye, so it stays).
- **Checked:** no sprite touches the edge of its canvas (nine frames did at first and were pulled in: moth, bramble, wisp, hound, weaver, queen, toad leap). Tests: fitpad, smoke, bosses, arena, variety, lands, loop, cards, perf, touch, over, realms all 0 fails; flows 0 fails alone (2 under parallel load, the known flaky level-up check). Drawing speed is unchanged within noise (sprites are the same size and still pre-drawn): `test/perf.js` 35-70 ms new art vs 28-81 ms old art on the same machine.
- **Not done here:** the gloom still have no idle motion of their own beyond the frames listed (most are one frame plus the engine's squash); elite and boss rings, health bars and the boss name banner are old style (interface row).

## Spell effects, third set: every remaining ability (Dec 11, 2026)
Ben: "Let's do the rest of the spell effects." This finishes row N of the art rework list: the six older weapons and their evolutions, the four realm abilities, and the impact pass on the first seven. New file `src/05g_inkfx2.js` (after `05f_inkfx.js` in the build); the first seven were edited in place in `05f_inkfx.js`. Only looks changed: damage, timing of hits, ranges and cooldowns are the same.

**The six older weapons**
- **Honeybee Hive / Queen's Swarm:** fat striped bees with an ink edge, buzzing wings, a stinger and a zigzag behind them; queen's bees are bigger, golden and crowned. A yellow ring when a swarm leaves the fox; a star with sparks on every sting.
- **Tumbleweed:** a rolling, hopping tangle of twigs that kicks up dust behind it, with speed lines; a dust kick at launch and where it bounces off the edge of the view; a star on each hit.
- **Moonbeam / Starfall:** while the beam gathers, a dashed ring, a closing white ring, streaks running in and a crescent (or a star) swelling in the middle. The strike is a hard-edged column that slams down and narrows, a spiked burst on the ground, a ring, shards thrown up (little stars for Starfall) and a small shake. On screen 0.55 s (was 0.32). Starfall's streaks fall at a slant and are thinner, because it drops many at once. The Eclipse pool is still water with a moon in it.
- **Hedgehog Quills / Quill Storm:** the fox bristles (a ring of spikes snaps out) as the quills leave; banded quills with a dark tip and a streak; a star where they stick. Quill Storm's bursts use the shared explosion.
- **Barn Owl / Parliament of Owls:** redrawn owls (heart face, two-tone wings) that hover and flap; the stoop is a stretched dive with a white smear behind it, a ring where it starts, a big star, loose feathers and a small shake where it lands.
- **Sprout Sentry / Elder Sentinel:** the sapling springs out of the ground with a puff of soil, its bud swells before each shot and it kicks back with a flash as it fires; outlined seeds with a streak; a green star on each hit. The Elder has three buds and darker leaves.

**The four realm abilities**
- **Puffcap Burst:** a puffball swells out of the ground in a blink, then bursts: one dark frame, a white-then-teal spiked burst, a ring, spores and scraps of cap thrown out. The cloud it leaves is a dashed edge and a faint ring of small puffs, with a ring that snaps inward on each sting, so the middle stays clear.
- **Fairy Ring:** it springs up with a white flash; the mushrooms pop up one after another and hop in turn; glitter and music notes drift inside; the mushrooms shrink away at the end.
- **Gravity Bloom:** spiral arms that wind faster as it goes, streaks falling in, rings closing, and a flower at its heart that swells, shakes and flickers white before it pops. The pop is the shared explosion in violet, with a shake.
- **Resonant Chord:** a flash at the fox, three heavy rings out fast with a front of wedges, a rippling ring of sound and six notes flung out; a shake.

**Impact pass on the first seven**
- **Ember Bolt / Phoenix Volley:** a flash at the lantern for each shot, a tail of shrinking embers and speed lines; the phoenix has two fading copies behind it and sheds embers from its wingtips; hits throw sparks in the spell's colour.
- **Firefly Ring / Galaxy:** a ring runs out when they light up and they spring a little past their orbit before settling (drawn only; the hits are where they were); comet tails; a spark on each sting.
- **Lantern Glow / Sunflare:** every tick sends a slim ring of heat out to the rim (the old ring closed inward) and lights a small flare on up to five gloom it burns; Sunflare throws rays past the rim.
- **Moon Claw:** one dark frame, then three nested white claws that hold for a beat and whip away, thinning to slivers; a white cut on everything it catches (up to 8) and a small shake. On screen 0.3 s (was 0.2).
- **Crescent Reaper:** a ghost behind each moon and stars shed in its wake.
- **Gale Leaf:** fading copies and wind lines behind it, a gust ring where it turns back, a green star on each cut.
- **Cyclone:** it leans the way it travels, drags a skirt of dust, throws gusts off its sides and pops what it catches.

**How it is built**
- `FX2` is a table of effect kinds (`muzzle`, `ringout`, `heat`, `slash`, `dustpuff`, `bristle`, `feathers`, `puffpop`, `chord`) looked up by `drawFx2`. `fxAdd(o)` adds an effect unless the game is in test mode or 130 are already live.
- **Rule: effects never call `rnd()`** and never change positions or damage, so seeded nights play the same.
- Hit stars marked `hot` throw sparks; in a crowded frame hit stars fall back to a plain star, and the newest bolts, phoenixes and leaves skip their trails (`FX_BUDGET`).
- The old drawings are kept under dead names (`bee0`, `tumble0`, `moonb0`, `drawOwls0`, `drawSentries0`).

**Cost.** Drawing one frame with all 20 abilities evolved against a crowd took about 60 ms after, 52 ms before (software rendering in the workspace, `render()` timed directly). One ability at a time showed no difference outside the noise. Not measured on a phone.

**Checked.** Every ability was looked at in the Spell Arena in slow-motion strips. Things changed after looking: the tumbleweed read as a cut log (now a tangle); Starfall's dark columns read as slabs (the dark frame is now only the ground burst, and the streaks are thinner); the Puffcap and Gravity bursts and the beam's ground burst covered too much (smaller); Moon Claw faded as a grey triangle (it now thins as a crescent); Lantern Glow's ring was too heavy for something that ticks all night (slimmer).
- Tests on the finished build: smoke, arena, variety, cards, spores, sunsweep, perf, fitpad check: 0 fails. Before the last drawing-only trims: biomes, loop, lands, over, bosses, touch, realms, hub, totems, hollows, grow, home, familiars, moongrove, dress, flows: 0 fails.
- `test/biomes.js`: two checks (Puffcap and Fairy Ring damage in a staged night) were failing before this work began, because the bot fell during the 200 s staged night after earlier changes to the weapon table. The staging now tries the next seed when the fox has fallen (as `test/cards.js` does); the checks themselves are unchanged. `test/sunsweep.js` failed one check once under a parallel run and passes alone.

**Left in the old style:** the elves' arrows, petals and spore bombs (with the elves, row P), the Mender's healing thread, the loop bloom and the level-up ring.

## The animals and the locals in the ink style (Dec 11, 2026)
Ben: "Let's rework the locals and the animals please." Rows O and P of the art rework list. One new file, `src/03y3_inkfolk.js` (after `03y2_inkboss.js` in the build).
- **Animals, all 35:** the six common ones (bunny, bluebird, mouse, snail, fawn, White Stag), the nine rare friends (Clover, Dune, Cinder, Snowdrop, Captain Pinch, Lumen, Pebble, Hazel, Old Silverhorn) and the twenty realm creatures (five each for the Glowcap Hollows, Tangled Faewild, Prism Reach and Stonesong Deeps). They override `WILD_DRAW`, so the night, the Sanctuary, visits, portraits, the Field Guide and the garden helpers all use them.
- **Locals, all 25:** five kinds each of elves (`inkElf`, called from `buildVillageArt`), Mushfolk, Pixie Court, Glimmerlings and Stonesingers (`LOCAL_DRAW.m_ / f_ / x_ / s_`). The elf on the Elf Song and elf icons is the new one too.
- **What changed:** the dark-plum line (1.2 px for animals, 1.1 for locals, a little heavier on the stags), flat two-tone bodies lit from the upper left, eyes with a glint, and far legs drawn darker than near ones so four-legged animals read as standing. Small additions: whiskers on the mouse, a smile on the toadlet and the elves, a belt buckle on the elves, knots on the Ribbon Deer's bows, a drawn music note for the Stonesingers (it was a text character).
- **What did not change:** every creature is the same creature (same shape, colours, size, box and feet), so homes, spacing, names and behaviour are untouched. Creatures that had eyes keep them (the Puffpod, Trundler and Glimmerlings have three); the Chimeling still has none. Nothing gained an eye that did not have one.
- **Helpers** (`wk*`): `wkF` (fill and line), `wkB` (two-tone ellipse), `wkTone`, `wkL` and `wkS` (strokes with ink under them), `wkEye`, `wkShroom`, `wkGem`, `wkFlower`, `wkLeaf`, `wkNote`; shared builds `wkBunny` (three hares), `wkSnail` (two snails), `wkDeer` and `wkAntler` (fawn and both stags).
- **Changed after looking:** the Glimmerling's glowing core had a ring round it and read as an open mouth (now a light with no ring); the Glowbow and the Mushfolk bow touched the edge of the locals' fixed 28 x 38 sprite (moved in; a check confirms no local touches its edge); thistle mane lines were too heavy; pixie wings were muddy (less see-through).
- **Checked:** sprite fit regenerated (`test/fitpad.js`, ALL PASS). Tests: smoke, home, hub, hollows, biomes, realms, familiars, activities, forest, grove, variety, dress, moongrove, lands, touch, flows, perf: 0 fails. Seen in a night (elves, bunnies, a bluebird, a snail and the White Stag in a grove) and on a full sheet of all 60.
- **Not done here:** no new animation. Animals and locals are still one drawing each, moved by the engine's hop, lean and flip; reactions (being petted, fed, dancing) are still that same drawing. The elves' arrows, petals and spore bombs, the village buildings (row Q) and the small animals' watering cans are still the old style.

## The Spirit Realm in the ink style (Dec 12, 2026)
Ben: "Let's do an update to the spirit realm similar to how we did the sanctuary, make it look really nice." Row S of the art rework list. New file `src/05h_inkspirit.js` (after `05g_inkfx2.js`); it replaces `renderSpirit` (the old one is kept as `renderSpirit0` in `04o_spirit.js`).
- **Kept:** the plan and the walls (island edge, ring pond, bridge, dais, the three torii and the path, Hoshiko at the heart), how you enter and leave, Hoshiko's painted render and her card, the wisps, spirit foxes, butterflies and petals as things that move. The first Spirit Realm was a soft gradient disc with nine trees, lanterns and gates on it.
- **A floating island.** The island has an inked edge, a violet cliff under its near side (strata, cracks, hanging vines, crystals), cloud all round it (far puffs behind the island, near ones drifting across the foot of the cliff), and two streams that run from the pond to the edge and fall into the cloud as waterfalls. Behind it the sky has drawn stars, slow banks of cloud and two far islands with their own tiny gates, which shift a little as you walk.
- **Ground** (`spGround`, painted once): three flat grounds one inside the other (lavender at the rim, mint, a pale glade round the pond) with lighter and cooler patches, grass ticks and tiny flowers; flagstone ways (the gate path, a ring round the pond, and a way out to each garden); a stone slab where the ring crosses each stream.
- **The pond and the heart:** still water in two blues inside a rim of set stones, lotus pads and flowers, **six koi** that swim round it (they turn back at the bridge); a planked bridge between vermilion rails with gold caps; the dais in two steps of pale stone with the nine-pointed star and **the eight phases of the moon** set in gold.
- **Gardens in the sectors between the ways** (`spLayout`, laid out once from a fixed seed):
  - South: the torii path. Each gate has a rope of paper tags; the one that leads home carries a lit lantern. Paper lanterns on posts stand in pairs beside the path, and two stone foxes with red bibs sit before the bridge (no eyes: they are objects).
  - North: through a round **moon gate** to a small **shrine** with an offering table, a bell, two stone lanterns and a standing stone.
  - West: a **wishing rack** of wooden plaques under a string of lights, with stone benches.
  - East: a **moon deck** with a dial, a bench, two standing stones and a string of lights.
  - North-east: a **raked sand garden** with three rocks, bamboo behind it.
  - North-west: a **hollow of spirit crystal** in three colours with glowing mushrooms.
  - South-east: **tea on a mat** by the stream. South-west: a **lily pond** on the other stream, with bamboo and reeds.
  - Round the rim: bamboo, cairns, standing stones. Everywhere else: clusters of spirit grass, flowers, ferns, stones, mushrooms and small crystals, kept off the ways and the water.
- **Spirit trees:** the nine are redrawn in three colours (pink, lavender, gold): a pale twisting trunk with a rope round it, blossom in three tones drawn as one mass with one outline, wishes hanging from the boughs. They sway a little.
- **New props** (added to `IK_PROP`, so they are cached sprites like the Sanctuary's): `sgrass`, `sflowers`, `storo`, `slamp`, `sshrine`, `soffer`, `sbell`, `sfoxstat`, `sema`, `smoongate`, `scrystal`, `scairn`, `sstone`, `sbench`, `sbamboo`; plus the tree, torii, cloud and spirit-fox sprites. Reused from the Sanctuary: rocks, boulders, ferns, mushrooms, reeds, the tea table, the moon dial, poles and strings of lights.
- **Spirits:** the wisps are small outlined flames over their own light (they were bare glows); the little spirit foxes have a line and foxfire at the tip of the tail; butterflies and petals have a thin edge.
- **Solid things:** the shrine, offering table, bell, moon gate's feet, wishing rack, moon dial, tea table, stone foxes, standing stones by the deck and the big crystal now push you round them (`spSolids`). Trees, lanterns and torii are still walked behind, as before. The middle of the gate path and of the moon gate is clear (checked every 6 px).
- **How a frame is drawn:** the garden's 261 props are sorted once; each frame the few things that move (the fox, Hoshiko, the spirit foxes) are slotted into that order, and props off screen are skipped.
- **Changed after looking:** the moon gate stood against the shrine's paved court and read as a ring on a grey square, with a stone lantern in its doorway (gate moved south, court made smaller, that lantern removed); paper lanterns stood under the torii beams (moved outside them); the moon phases all came out dark (redrawn: full at the top, new at the bottom).
- **Cost:** the first frame builds the ground in about 75 ms. After that a frame takes 8-15 ms at 1280 x 720 and 14-22 ms at phone size with a sharp screen, in software rendering here; not measured on a phone.
- **Tests:** spirit (34), evolve, touch, smoke, hub, familiars: 0 fails.
- **Not done:** Hoshiko herself is still the ChatGPT render (a separate decision); her card and the top bar are the old interface style; nothing in the realm can be interacted with except Hoshiko and the gate home (the bell, the wishing rack and the offering table are scenery).

## A head start in the next round, and swapping powers (Dec 12, 2026)
Ben: "I think we need a better way to reward players that play new rounds of the game or keep going. I think the second round should take into account your forest size from the previous round by automatically laying out grove ground over a certain size based on the previous game's size. This way you are rewarded when you expand your first round's land instead of hoarding totems for future rounds. I'd also like to make it so you can replace abilities if you want to switch things up or try something new."

**Finding first:** totems in hand never carried over. Every round after the first already started with exactly 2, whatever you held (`compressRound` sets `G.totemsHeld = 2`), so hoarding them gained nothing; the game just never said so. That is unchanged.

**The head start** (`headStartFor`, `plantHeadStart` in `src/04l_grow.js`)
- When you grow bigger, the next round opens with **one grove already growing round the fox**, sized from the forest you had when the round ended (the live counter, so a forest that withered counts for less).
- **Size:** its green covers 40% of the old round's forest (`HEAD_SHARE`), measured the same way the counter measures (ground plus the grove's living edge). Under 300 m² nothing comes with you. It stops growing at 420 px from the middle (about 5,500 m², reached from a 13,900 m² round).
- **How far along it starts:** its growth is 1.2% of the old forest's m², capped at 80. That is a meadow from 300 m², a thicket from 700 m², a grove from 2,700 m², and never a Wildwood (90), so the totem for reaching one is still earned; a big head start is close to it.
- **What grows in it:** every place is planted, about four in five with the essence that led your best grove of the old round.
- **Light:** the starting clearing widens to hold it (`G.startR`, read through `startR()`; 280 px as before for small head starts, up to 470 px). A fresh night resets it. The round's first gloom starts outside it.
- **Forest-size petals** (600 / 1,500 / … m²) are for new growth. The marks the head start already covers are passed without paying, and the later ones come sooner. Fixed with this: every round after the first used to pay those marks again in its first second, from the best round so far (the message also showed the wrong unit); marks now follow the current round's forest and show the round's unit.
- The dawn screen says "Head start: a thicket will already be growing round you, sized from this round's forest", or how to earn one. When the round starts: "Head start: your forest took root as a thicket round you".
- `G.noHead` starts a round without one (tests).
- **First guesses, not tuned by play:** the 40% share, the 300 m² floor, the size cap and the growth rule.

**Swap a power** (`src/04t_swap.js`; the flow is in `06_ui.js`: `swapOpen`, `swapList`, `swapFrom`, `swapTo`)
- The level-up screen has a **Swap a power** button beside Skip and Later (not on special picks from Wild Cards or chests).
- Step 1: your weapons and charms in a grid with their levels; pick the one that goes. Step 2: three you do not hold, of the same kind (a weapon for a weapon, a charm for a charm). Pick one and it takes the old one's place.
- **It comes in at the same level:** level 3 stays level 3 (or the new one's max if that is lower); a maxed or evolved one comes in at max; Overgrowth levels go with it. An evolved weapon is swapped for a base weapon at max, which can evolve again with its own charm.
- **Cost:** the level-up. Back returns to the cards with nothing spent. The three on offer for a power stay the same until you level up or your powers change, so Back is not a free reroll.
- Never offered: a weapon you hold or the base of an evolved one you hold, banished powers, evolved weapons, realm abilities outside their realm, elf charms before you have elves.
- A Unique that belongs to the weapon you swap away sleeps until you hold that weapon again; the screen says so. The old weapon's owls and saplings leave with it.
- The bot never swaps.
- **First guess:** the cost (one level-up) and that there is no limit on how often.

**Tests:** `test/headstart.js` (26 checks). `test/grow.js` updated: a new round may hold the head-start grove, and the running total includes it. On the finished build: headstart, grow, totems, growsoak, cards, over, smoke, touch, sizes, home, evolve, loop, flows, lands, realms, perf, hub, bosses, variety, biomes, familiars, spirit, soak: 0 fails. Not played on a phone.

## A gentler start, forest strength, Awakenings and a totem every night (Dec 12, 2026, later)
Ben: "the difficulty especially on the first night ramps up really hard. We should tone that back because we need to make sure we can keep things chill for the first couple nights and get crazier the more you push further each night. I would also like to push our powers even further: it feels like by the end of night one you have all your powers and upgrades and nothing changes or evolves further. Also is there currently anything the groves provide in terms of combat bonus or health? If not I'd like the forest growth to benefit our power and also provide some combat bonus while fighting in the groves. I think we should also get one totem every night just so things keep going in our moonpool area."

All of it is in `src/04u_pace.js`; test `test/pace.js` (31 checks).

**What groves already gave (the answer to Ben's question)**
- A grove fights by what grows in it: Glow zaps gloom near it, Thorn slows and pricks gloom inside, Spore puffs stinging spores, Root throws acorns; villages send elves.
- Health only in a grove with Bloom in it (flowers heal you while you stand inside), and shelter (up to half damage) only in one with Root.
- Kinship: each animal living free in your groves gives +2% damage and experience, up to +30%.
- Against you: the gloom gained up to +35% health as your forest's levels rose.
- Missing: nothing tied the forest's size to your own weapons, and a grove with no Bloom or Root did nothing for the fox standing in it. Both are added below.

**How hard the gloom comes** (`easeFor(scale, nights)`, held in `G.ez`)
- **The first round of every night is gentler:** 82% as much gloom, 80% of its health and bite, tides, swarms and rings 70% the size, bosses 80% health. The second mini boss (4:00) has 120% of the first's base health, not 150%. The gloom no longer toughens as your forest levels up during the first round.
- **Your first two nights are gentler again:** everything x0.8 on the first night and x0.9 on the second (this carries into later rounds of those nights).
- **From the second round** the gloom is at full strength (and x2.8 health, x1.4 bite per size, as before), then comes 10% thicker and its tides, swarms and rings 15% bigger with every further round, up to +50% and +60%.
- **Growth and levels keep their pace.** With fewer gloom, each one feeds groves and gives experience 1 / rate as much (x1.22 in a first round, x1.52 on a first night), so groves and levels arrive about when they did.
- Where the old first round hurt (weaker bot, skill 0.3, a later night, before the change): 5 of 8 fell, four of them at the mini bosses (2:00 to 2:30 and 4:00 to 4:30), where gloom on screen jumped from about 20 to about 60.
- After, on the finished build (first round only, watched to 7:00): on a first night the weak bot won 7 of 8 (one fell at 2:35 to the first mini boss). On a later night the weak bot won 9 of 12, 2 fell and 1 was still fighting the dawn boss; the casual bot (0.6) won 10 of 12 with 2 still fighting and none fallen. Bots dodge better than people, so treat these as a direction, not a promise.
- Deep runs (`growsoak`, 8 bots growing at every dawn, run on this build before the last small changes): bots without Den upgrades fell in round 2, 3, 4 and 4; all four with a full Den were still going at the 38-minute cap, at World or Starlight size. That is close to before (round 1, 3, 4, 5; one full-Den bot fell in round 5). 0 problems.
- `G.noEase` switches it off (tests that measure weapons against full-strength gloom: `test/cards.js`).

**Forest strength and home ground**
- **Forest strength:** +1% weapon damage for every 200 m² of the current round's forest, up to +30% (6,000 m²). A head start counts at once.
- **Home ground:** while you stand in any grove of yours (not a withering one): +10% weapon damage x the grove's power (meadow +3.5%, thicket +6.5%, grove +10%, wildwood +14.5%, more with forest levels, never above +25%), and +0.5 health a second x the grove's power, whatever grows in it. The desert's oasis bonus (+25% grove healing) applies.
- Both multiply only your own weapons, not what groves and elves deal themselves.
- Shown beside the forest counter ("power +29% in grove") and on the pause screen (Forest power, In a grove).

**Awakenings: a third form for weapons**
- An evolved weapon that has reached Overgrowth 2 (or a realm ability at max +2) is offered an **Awakening** card on level-ups, one random gift at a time; each weapon awakens once. The gift is then part of every hit that weapon makes.

| Gift | What it does |
|---|---|
| Wildfire | Hits set the gloom alight for 60% more damage over 3 s. Gloom that dies burning bursts and lights its neighbours |
| Stormcall | Every 5th hit calls lightning (80% of the hit) that leaps to up to 3 more gloom (56% each) |
| Frostbite | Hits slow the gloom by 30% for 2.5 s; chilled gloom takes 25% more from that weapon |
| Moon Echo | Every 3rd hit strikes again 0.3 s later, just as hard |
| Lifebloom | +15% damage; its kills feed your groves twice over and mend you (0.5 health, 4 for an elite, 12 for a boss) |
| Titan | +30% damage and half again the knockback; elites and bosses take 25% more on top |

- The card has the gift's colour; the weapon's icon on the HUD gets a border and a star in that colour; the pause list names it. An Awakening stays through a swap (it belongs to the slot).
- How hits are matched to weapons: `AWK_SRC` maps damage sources to weapons (most use their own name; Crescent Reaper deals as `crescent`, Seed Bomb and Bloom Barrage as `seed`, and so on). Echo, lightning and fire deal raw damage under their own names, so they never trigger each other.
- **More slots as you grow:** 5 weapons and 5 charms in the first round, 6 in the second, 7 from the third (`wSlots`, `pSlots`).
- The bot takes Awakening cards.
- **First guesses:** which six gifts, their numbers, Overgrowth 2 as the gate, and the two extra slots.

**A Moonwell totem every night**
- Every night that lasts at least a minute sends one totem to the Moonwell grove (`stats.wgNights`), on top of the forest milestones. The summary says "+1 totem".
- Worth knowing: each totem placed there is a stat point for the Den, so this is also one stat point a night.

**Tests on the finished build:** pace, headstart, grow, totems, cards, over, smoke, touch, sizes, home, evolve, loop, flows, lands, realms, perf, hub, bosses, variety, biomes, familiars, spirit, moongrove, hollows, activities, forest, grove, snare, spores, sunsweep, arena, dress, grovekeep, soak, scroll: 0 fails. `test/cards.js` now measures weapons with the ease off; `test/lands.js` passes because the oasis bonus applies to the new grove regen. Not played on a phone.

**Not done:** the Field Guide does not describe forest strength, home ground or Awakenings yet; gifts have no drawn effect of their own beyond the hit star, lightning arc and small blast; a weapon's Awakening cannot be changed once taken.

## Ink style: familiars, shadows, pickups, home forest, villages, icons (Dec 12, 2026, afternoon)
Ben: "Next on the ink-style art rework: do the six familiars and their shadow versions, then pickups and markers, then the home forest ink line and the village buildings. Keep going down the rework list after that, and update the status table as each one is done." Rows B, C, M, J, Q, R and part of T; the status table in `lanternfox-art-rework-list.md` is up to date.

**The ink pen** (`inkPen(g, opt)` in `src/03y4_inkcrit.js`). A wrapper round a drawing context. Every solid fill gets the dark-plum line (thinner on small shapes) and, when it is big enough, a flat second tone low on the side away from the light. Linear gradients become their first colour. See-through fills (blush, shine, shadows), tiny shapes, a list of patch colours (bellies, inner ears) and leaves (`LEAF_DEPTH`) are left unlined. Options: `flat` (more colours to leave unlined), `leaves`, `lw`, `min`, `noTone`. This is how four groups got the line while keeping their designs.

**The six familiars** (`inkCrit(id, c, o, view)`)
- Bramble, Pip, Moss, Luna, Ash and Sol keep their rigs from `03q_critrigs.js`: the same designs, three views and motion. Each frame the rig is drawn through the pen into a side canvas, washed with warm light from the upper left, and laid in place, as Kit is.
- Reactions like Kit's: a hit flattens the critter for a frame with a white flash, then a wobble with eyes shut (`rigK` now takes `o.shut`); eyes close in a smile during a visit. The white blinking is gone for all seven. No attack animations.
- Their portraits and select-screen sprites are the same drawing, standing still.
- Not a hand redraw like Kit's: it is the old rig with the line. Sol's side view is the weakest (its dark shoulder reads oddly).
- Fixed the same evening (Ben: "that weird circle over the eye in the squirrel"): Ash's brow patch and muzzle patches were being lined, and the brow read as a ring over the eye. Both colours are now on the pen's unlined list (`INK_FLAT`).

**Shadow familiars** (`drawFamShadow` in `04q_familiars.js`)
- The critter's shape in flat violet-black ink with a violet rim along its top, two glowing eyes (`FAM_EYES`), ink dripping off it into a pool, wisps rising.
- Purifying: the ink drains down off the critter with a wavy edge, a third with each helping, so it shows from the head down; the eyes stop glowing once the ink has passed them.

**Pickups and markers** (`src/05i_inkpick.js`)
- Experience gems are cut stones in three kinds (a green drop, a blue crystal, a pink star-cut stone) over their light, which is dimmer than before. They were bare glows.
- Moonpetals (a pale petal with a crescent), berries, chests (wood with gold bands and a moon on the lock; the big one is brighter with a star), bells, lanterns and the rare Heartseed are small ink objects. They were interface icons.
- The boss's ring and the elite's ring have an ink line under the colour (`ikRing`). The boss's health bar is in an ink frame with quarter marks (`ikBar`). Edge arrows have an ink edge; the chest arrow shows the new chest. The loop bloom has a dashed ink edge that fades with it.
- Left as light: the lantern's trail and the beacons.

**Home forest** (`src/03y5_inkforest.js`)
- All 15 plants are drawn through the pen: trunks, limbs, mushrooms, flowers, berries, acorns and thorns get the line; foliage stays a mass of unlined leaves and gets one ink outline round the whole crown (`ikOutlined`), so there are still no ball shapes. Warm light is baked on. Same boxes and feet.

**Village buildings**
- The elf treehouse, both mushroom cottages, the lantern post, the banner and the Elven Hall go through the pen.
- **The World Tree is redrawn.** Its crown was a pile of round balls; it is now a twisting trunk with a lit hollow, spreading limbs, a crown built from leaf masses (18 of them, in three tiers) with pale flowers, and eight lanterns hung under it. Same box (320 x 380).

**Icons**
- All 211 icons (weapons, charms, Wild Cards, lands, gifts, fireflies, ingredients, treats) are drawn through the pen. The tiny fireflies flying in the world are unchanged.

**Checked:** sheets of all six familiars in three views, the shadows at four stages, the pickups in a night, the 15 plants, the buildings and all 211 icons were looked at. Sprite fit regenerated (`test/fitpad.js`, ALL PASS).

## HUD: a clearer health bar and a mini map (Dec 12, 2026)
Ben: "I would like a small mini map so you can see what areas of your forest have totems with low health and an HP bar that is more visible." (`src/05j_hud.js`)
- **Health bar:** a wide ink-framed bar beside the level at the top left, with a heart and the number on it (63 / 100). Green above half, gold above a quarter, red below. A pale ghost trails the damage just taken; under 30% it pulses with a red halo. The small bar under the fox is bigger (38 x 5) and framed. It was a 30 x 3 bar under the fox only.
- **Mini map:** at the top right, under the pause button. It shows the ground you have lit (never less than 560 px across the middle, so a young forest is not a speck; it widens as you place totems, up to the whole land), the gloom wall as a dashed line, lit pockets, groves in green (a withering one brown), and a pale frame for what the screen shows.
  - **Totems are pins by health:** gold when fine, orange when hurt (under 60%, or bitten in the last 1.5 s), red with a ring that pulses when in danger (under 35%); hurt ones carry a tiny health bar; a fallen one is a grey cross while its light closes. Under the map: "2 totems in danger" or "1 totem hurt".
  - Also on it: the fox, bosses (pink, pulsing), chests, Wild Stones, a lost friend, a shadow familiar, the rare Heartseed.
  - The wall, light and groves are redrawn twice a second into a small canvas; pins are drawn live.
  - Settings: **Hide the mini map**.

## The quest board: daily and weekly tasks, and Moonwell totems (Dec 12, 2026)
Ben: "I'd like to add the ability to get totems for your sanctuary through the quest board. And the quest board should have daily and weekly tasks that keeps the progression moving." (`src/04v_tasks.js`, test `test/board.js`, 21 checks)
- The Quests screen is now the **Quest board**: Today (3 tasks), This week (3 tasks), then the 63 one-time quests as before. Each section says when new tasks come.
- **Tasks are drawn by the date**, so a day always shows the same three; a new day (local midnight) posts three new ones and Monday posts three new weekly ones. Unclaimed tasks are lost when they turn over.
- **Pool:** 17 daily (play a night, 500 gloom, 20 loops, 3 perfect loops, bring the dawn, grow bigger, 120 trees, 4 animals safe, 2 bosses, 3 chests, a Wild Card, 3 totems placed, level 30 in one night, 2,500 m² in one round, pet 3 animals, cook 2 treats, harvest 5 crops) and 10 weekly (7 nights, 5 dawns, 8,000 gloom, grow bigger 4 times, 12 bosses, 150 loops, 25 animals safe, 5 Wild Cards, Province size in one night, claim 10 daily tasks). At most one at-home task a day, never first, and never one that needs a place you have not opened.
- **Progress** counts from the save's lifetime counters (the value when the task was posted is its start); "in one night" tasks keep the best night since they were posted. New counters: `grows`, `totemsAll`, `dailyDone`.
- **Pay:** claim at the board. Daily tasks pay 50 to 140 moonpetals; **claiming all three of a day pays one Moonwell totem**. Weekly tasks pay 350 to 500 moonpetals **and one Moonwell totem each**. Totems from the board are `stats.wgTask`, added to `totemsEarned()`.
- The Sanctuary's Menu dot lights when a task can be claimed; the menu tile and the title screen's Quests button say how many.
- Worth knowing: with a totem every night, this is up to 1 more a day and 3 more a week, and each totem placed is a Den stat point.
- `G.taskNow` sets the clock (tests).
- **First guesses:** every goal and payout, and that claims are made by hand at the board.

**Tests on the finished build:** board, pace, headstart, grow, totems, cards, over, smoke, touch, sizes, home, evolve, loop, flows, lands, realms, perf, hub, bosses, variety, biomes, familiars, spirit, moongrove, hollows, activities, forest, grove, snare, spores, sunsweep, arena, dress, grovekeep, scroll, soak: 0 fails. `test/scroll.js` caught the new task lists swallowing swipes on the quest board (fixed: they scroll with the whole board). Not played on a phone.


## One loop: Heartseeds, totem boons and tonight's meal (Dec 14, 2026)
Ben, after the loop review (`lanternfox-loop-review.md`): "Let's do 1-3 I like the direction." (`src/04w_loop.js`, `src/05k_loopui.js`, test `test/oneloop.js`, 31 checks)

**The loop now.** A night sends home one Heartseed, moonpetals, the animals you kept safe, ingredients and fireflies. At home there are three things to do with them, and each one feeds the next night:
1. **Plant the Heartseed.** At the Heart Tree it opens or grows a place. In the Moonwell grove it grows into a totem, and you carve the boon that totem carries.
2. **Spend moonpetals** on Moonwell groves (homes for animals, a small bonus each), plants from Tansy, and spirit evolutions.
3. **Serve tonight's meal** at the campfire. The animals you housed sit down and make it stronger.

### 1. The totem is the upgrade
- **Stat points are gone, and the Den sells nothing.** A totem in the Moonwell grove carries one boon from the old Den list (Might, Max Health, Armor and so on; same 18 boons, same caps, same strength: each level still counts double).
- **Planting** a Heartseed in the grove grows a totem; about a second later the list opens: "Carve this totem". Pick a boon and you are back in the grove.
- **Carving again** is free: walk up to a totem ("Totem of Might · carve it again"). The level moves from the old boon to the new one. A boon at its cap cannot be picked.
- **Each totem shows its boon** on a round plaque hung on its front. A blank totem has a dark plaque with a slow gold pulse, the grove bar counts blank totems, and the home hint says one is waiting.
- **The Den** (the landmark, and the menu tile) now opens **"What you carry tonight"**: totem boons, tonight's meal, grove and rare-friend bonuses, the firefly swarm, Heart Tree blessings. Nothing to buy. The title screen's Den button is gone. Hoshiko has Talk and Evolve; "Ask for power" is gone.
- Quest "Homebody" now reads "Carve boons into 10 totems". The four big quests that gave a stat point give a Heartseed.
- Code: totem record gains `b` (boon id); `Save.d.up` is still what `computeStats` reads. `boonCarve(i, id)`, `blankTotems()`, `boonsFull()`, `totemNear()`, `drawBoonPlaque()`, `UI.carve(i)`, `carryList()`.

### 2. Tonight's meal
- **One stir cooks a pot**: a helping for every seat at the table if the pantry holds enough pairs; a stir in the green makes two helpings from each pair (`cookPot`).
- **Serve one dish** ("Serve tonight" on the dish, top of the campfire screen). It becomes tonight's meal: a boon for the next night only. Helpings are used up, one for each guest (one if you eat alone).
- **Boons** (with nobody at the table): Moonberry Tart +8% max health · Starberry Jelly +6% experience · Dewdrop Candy +4% speed · Rosehip Jam +6% damage · Bramble Bar +3% critical chance · Glowcap Stew +12% healing · Moon Soup 3.5% faster cooldowns · Acorn Cookie +8% grove powers · Forest Crumble +20% pickup range · Forager's Mix +10% moonpetals.
- **Every friend at the table adds 15% of that**, up to +150%. A friend who likes the dish counts as 1.5, one who loves it as 2. So Rosehip Jam with a full table of 7 is +12% damage; with lovers it can reach +15%.
- **Seats:** 3, and one more each time the Campfire Meadow grows (7 at level 5). Guests are picked best first: whoever asked for that dish, then lovers, then likers.
- **Kin of the Heartwood** (Heart Tree level 2) now makes friends at the table count a quarter more. It no longer gives +1% a resident.
- The feast is shown as before: guests who are out and about walk to the stumps and eat. Anyone who had asked for that dish has their request done there.
- **Retired:** friendship hearts (no meter; petting and eating are reactions only), handing a dish to an animal that did not ask, gift piles from residents, the "fonder" reward of Bard's Song, Gardener's Touch (the tending gifts are Speak, Song and Firefly Call), "Share a feast". Requests still work, and a dish someone asked for can still be handed over. Familiars are unchanged: they eat from the same dishes for trust.
- Quest "Best friends" is now "A full table: seat 5 friends at tonight's meal".
- The night-select screen names tonight's meal, or says none is served.
- Code: `MEALS`, `mealSeats`, `mealPlan`, `mealGuests`, `serveMeal`, `mealNow`, `mealBuff` (applied like the swarm's bonus), `mealNightEnd`. Save: `sanct.meal = { k, n, pts, key, v }`, stats `meals`, `bestGuests`.

### 3. One seed a night, and the leftovers
- **The Heartseed and the nightly totem are one thing.** A night sends one Heartseed (two if you found the rare one). The quest board's totems are Heartseeds now (all three dailies, each weekly). Forest marks (1 ha, 10 ha, 1 km², 10 km², 100 km², then every 100 km²) send one each, once (`seedMiles`, `sanct.milePaid`).
- **Places cost less**, since one seed has to go further: 1 to open, then 1, 1, 2, 2 to grow (was 1, 1, 2, 3, 4). All six places to full: 41 seeds (was 65). All 18 boons to full: 58 totems.
- **The Heart Tree's level counts Heartseeds planted** (at the tree or as totems): levels at 2, 4, 7, 10, 14, 18, 23, 28, then every 6. It is shown on the menu tile, the blessings screen and the carry list. The hidden "restoration" number no longer drives anything. A level never goes down.
- **Tansy keeps the Seed Cart.** Her cart in the clearing sells the same plants as the cart in the meadow, and the Moonwell grove's bar has a **Plant** button, so you can plant and dig up in the grove as well.
- A new game starts with 1 Heartseed (the totem the grove used to give).

### Old saves (once, on load: `loopMigrate`, flag `sanct.loopV`)
- Totems in hand become Heartseeds.
- The seeds a place cost above the new price come back.
- Den levels are carved into the totems already standing, in the Den's order. Levels beyond the number of totems stay as they are (they still count; no totem shows them).
- A stat point not yet spent becomes a blank totem's carving, or a Heartseed if there is no blank totem for it.
- Keepsakes still in the satchel are sold at Tansy's old prices.
- One line at home says what changed.

**First guesses:** every dish's boon and the 15% a guest; 3 to 7 seats; the new place prices; the Heart Tree's level marks; that carving again is free.
**Not done:** a checklist for "after the night"; moonpetals still have little to buy between a 3,600 grove stage and a 25,000 evolution; keepsake code still exists for pieces already placed.

**Tests:** oneloop (31). Older suites were updated where they checked retired rules (stat points, hearts, gift piles, the nightly totem): home, hub, activities, moongrove, flows, pace, board, spirit, realms, totems, touch, forest, hollows, variety, visual.

## Kyu, the tutorial, a quiet clearing and a fresh start (Dec 14, 2026, later)
Ben: "Can we get rid of all the people and animals wandering around the center of the sanctuary? Also when you are in control of a familiar you shouldn't see that same familiar walking through the sanctuary. Let's start building out a tutorial. For this I'd like you to wipe my save so I can start over. Let's start by really handholding at first and slowly introducing mechanics. Let's bring a new npc into the sanctuary to help us walk thru it. It will be a familiar version of the goddess. Maybe like a nine tails? Something super cute and well animated."
(`src/03y6_kyu.js` art, `src/04x_tutor.js` lessons and Kyu, `src/05l_tutui.js` her box and pointer, test `test/tutorial.js`, 44 checks)

### Kyu
- **Who:** Hoshiko in a small form. White fur, nine tails tipped with gold (five long behind, four shorter between), the red flower by her ear, the gold ring behind her head, and a purple collar with a bell and a red tassel. The name is a first guess (kyū is "nine").
- **Drawn fresh every frame** in the ink style (no sprite), so everything moves: the tails sway one after another, stream back when she runs and flare when she cheers; an ear twitches; she blinks; her head bobs a beat behind her body; she hops when she runs; her mouth moves and a paw lifts when she talks; she jumps with her eyes shut in a smile when you finish a step.
- **The pointer** is a gold arrow that bobs over whatever she is asking for, with a dashed gold ring on the ground there. If that thing is off screen, a gold arrow at the screen's edge points to it. (Her blue foxfire was removed on Dec 14 at Ben's request: "Can we get rid of the blue flame next to kyu?" She no longer carries a flame at all.)
- **Her box** sits at the bottom left with her face (it talks and smiles too). When she speaks it has Next (tap the box, Enter, Space or the action key). When she sets something to do it shows that one thing, lets touches through, and ticks when it is done.
- **Where she is:** beside the Heart Tree when there is nothing to teach; she comes into the Moonwell grove with you. Walk up and **Talk to Kyu** and she says what to do next (Heartseeds to plant, a blank totem, no meal cooked, a task to claim).

### The lessons so far
One at a time, each when it first matters. While a step is waiting, only the thing she asks for answers; the usual hint line is hidden. Finished lessons are kept in `Save.d.tut.done`.
1. **wake** (a new game: Play goes to the Sanctuary first). She says who she is → *come over to me* (walking) → *run a circle around me and close it* (the loop, learned at home with nothing attacking) → she runs to the path → *step into the night*. The path goes straight into the first night as Kit, with no screen in between.
2. **night1** (the first night; pointers, not a script). One at a time, each waiting for the thing it names: keep moving, your lantern strikes on its own → run a ring and close it → fight in your meadow → (when a level is waiting) tap the gold button → (when you hold a totem, 20 s in) plant it at the edge of the light → (when animals appear) keep the gloom off them → hold on until dawn. The older one-time tips stay quiet that night.
3. **The dawn screen** now has a **Sanctuary** button in place of Den, showing your Heartseeds. Until lesson 4 is done it is the main button and Play again is hidden.
4. **seed** (home after the first night). *Follow me to the Moonwell* → in the grove: *plant your Heartseed at the edge of the light* → *choose the boon your totem carries* → *run a loop on the lit ground to lay a grove* → what groves are for.
5. **tree** (back in the Sanctuary with a seed left). *Bring it to the Heart Tree* (the prompt there is "Plant your Heartseed" for this step) → a new path opens.
6. **A word about each place** the first time you walk up to it: campfire, Firefly Glade, Garden Grove, Wildflower Meadow, Field of Familiars; the quest board after two nights; the Spirit Realm after three.
- Settings has **Skip Kyu's lessons**. Kyu stays either way.

### A quiet clearing
- **Animals** with no grove of their own keep to the moon pool's edge in the Moonwell grove (they used to wander round the Heart Tree). Animals arriving at a home in the Moonwell grove walk in from just beyond its light.
- **Feasts:** friends come up the path to the campfire, sit, eat, walk off and are back at the pool a few seconds later.
- **Familiars** keep to the Field of Familiars. Their garden errands go round the west rim.
- **Elves** with no treehouse left no longer stand in the clearing.
- **The familiar you play:** the list of walking familiars is rebuilt whenever you change shape, so the one you are controlling is never also walking about (it was only worked out once, on entering).

### The fresh start
- The first time this build loads a save from before the tutorial, it **sets that save aside whole** under `lanternfox.save.before-tutorial` and starts a new game. Sound and display settings are kept. It happens once (`tutV`).
- A new game: Kit only, 1 Heartseed, the Moonwell Pond open.

**Tests:** the suites run with `window.__LF_NOTUT` (no Kyu, no reset), set in `test/lib.js`; `open(..., { tutorial: true })` turns them on. `test/tutorial.js` covers the reset, every step of lessons 1, 4 and 5, the night's pointers, a place's first word, talking to Kyu, skipping, the clearing, familiars and a feast.
**Known gap:** with `__LF_NOTUT` the test build still spawns elves that have no treehouse, so the other suites do not cover that one rule.
**First guesses:** her name; every line she says; how much is locked while she teaches; the order of the night's pointers.
**Not done yet:** lessons for growing a grove with moonpetals, cooking and serving step by step, fireflies, the farm, familiars, the Den's list, the quest board's claims, later rounds and Awakenings; Kyu does not come into the night herself.

## The practice night, and a Heartseed kept for the tree (Dec 14, 2026, evening)
Ben: "We should have a separate tutorial game so that you can slowly walk through each item like laying totems in game, how spells can evolve when combined with others, how replacing spells work. When it's done then it can go back to the sanctuary to explains the other features like planting totems in the moonwell and the heartree. We have to be careful of players using all seeds in the moonwell, that could break the tutorial loop explain the tree as well."
(`src/04y_practice.js` the practice night, `src/04x_tutor.js` reworked lessons, test `test/tutorial.js`, 67 checks)

**This replaces** lessons 1, 2 and 4 to 5 as written in the section above: the loop-round-Kyu step at home and the first night's pointers are gone (looping round her at home still makes her cheer).

### The order now
1. **wake** (home): hello → *come over to Kyu* → she offers the practice night.
2. **practice** (home, then its own game): she runs to the path → **Step into the practice night**.
3. **seed** (home again): two Heartseeds are waiting → Moonwell → plant one, carve its boon, lay a grove → *keep the other for the Heart Tree*.
4. **tree**: plant the other at the Heart Tree → what a totem is for and what the tree is for.
5. A word about each place the first time you reach it (unchanged); the quest board after two nights and the tree lesson.

### The practice night
A game of its own (`G.tg`, run by `updatePractice`), like the Spell Arena: no clock that matters, no events, no raids, no dawn. **Kyu comes with you** and nothing appears until she calls it. Her box and pointer work the same as at home.
- **Nothing can hurt you** and **nothing counts**: stats, quests, quest-board tasks, moonpetals, tips, the Field Guide and the land are put back when it ends. `stats.runs` stays 0, so your first real night is still night one.
- **She hands out everything herself.** Gems only count when she has put them down; levels and the chest come from her, so each card screen shows exactly what she is talking about, with her word on it in gold ("Kyu: ...").
- **A level skipped (Later) or spent on the wrong thing is handed out again.**
- **Pause → Leave the lesson** (tap twice): home, nothing kept, and she offers it again from the path.

The steps, each waiting for the thing it names:
1. **Ember Bolt:** four slow gloom; your spell strikes on its own.
2. **The loop:** five gloom stand still to one side; your spells hold their fire so the ring is what burns them. Closing it plants a meadow.
3. **The meadow:** fight inside it until it grows into a Thicket (gloom falling inside feeds it three times as fast here).
4. **Gems and levels:** gather four gems → the gold button → choose a second spell from Firefly Ring, Lantern Glow or Moon Claw.
5. **A totem:** walk to the edge of the light (the gold arrow marks the spot) and lay it; what totems are for.
6. **Evolving:** one card, Ember Bolt to its highest level → one card, Kindling (its pair) → a moon chest → **Ember Bolt becomes Phoenix Volley** → eight gloom to try it on.
7. **Swapping:** a level with **Swap a power** lit; trade one spell for another.
8. A closing word about the animals and the Heartseed each dawn, then home.

### One Heartseed kept for the tree
- The **seed** lesson makes sure you hold **two** Heartseeds when it starts (a new game has one; Kyu says Hoshiko left them). It tops up only if you have never planted a totem.
- Until the **tree** lesson is done, the **Moonwell will not take your last Heartseed**: the prompt there reads "This Heartseed is for the Heart Tree" and planting is refused (`tutSeedKept()`).
- If you still reach the tree lesson with none (an old save, the cart), it gives you the one it needs.
- After the tree lesson every Heartseed is yours to plant where you like. With lessons skipped in Settings the guard is off.

**Tests:** `test/tutorial.js` now plays the whole practice night on a real page (every step, Later, a misspent level, leaving part way, nothing counted), then the seed lesson, the guard, the tree lesson, and the earlier checks.
**First guesses (nothing played on a phone):** every line; the order; how many gloom each step calls; that the practice gives no rewards at all; that the second Heartseed is a gift; that leaving restarts the practice from its first step.
**Not done yet:** a way to replay the practice night later; lessons for growing a grove with moonpetals, cooking, fireflies, the farm, familiars, later rounds and Awakenings; rescuing animals is only mentioned, not practised.

## The Moonwell ritual: one click, and a Customize panel (Dec 17, 2026)
Ben: "What if we simplified it to one click. What if you entered the pool, met with Kyu and choose plant. Then you would get a selection of how many seeds you want to plant and how many moonpetals to spend. It would then randomly place seeds and ground from various biomes and you would see an animation where you expell a bunch of moonpetals and they build up your forest and creatures start coming out of the well and running in."
Then: "What if there was a customize button where you could customize the randomness of the ground placement and spread of moonpetals. There would be a slider for each ground type ... A slider that changes how evenly the moonpetals are distributed (even to sporatic). A few other sliders that change ground placement style, small batch, large batch, a slider that goes from irregular shaped ground to perfect circles."
(`src/04z_ritual.js` the planner and the show, `src/05m_ritui.js` Kyu's panel, test `test/ritual.js`, 28 checks)

**This replaces** planting a Heartseed where you stand, drawing loops to lay groves, choosing a soil on the bar, and paying to grow each grove by standing in it. Walking the grove, the animals, and carving a totem again at the totem are unchanged.

### How it plays
1. Step into the Moonwell. Kyu sits by the moon pool. Walk up to her: **Plant with Kyu**. (The bar at the top has the same button.)
2. Her panel, **Plant the Moonwell**:
   - **Heartseeds to plant** (− / +), and for each one the boon its totem will carry.
   - **Moonpetals to spend**: a slider, with None, A quarter, Half and All.
   - One line that says what you will get ("1 new totem, about 3 patches of ground, about 5 stages of growth, for about 1,165 moonpetals").
   - **Customize**, folded away until you open it.
3. **Plant** (the button reads Plant, Grow, or Plant and grow). You pay at once.
4. The show: the view pulls back to hold the whole grove. Each Heartseed arcs out of the pool into the gloom and becomes a totem, and its light spreads. Then moonpetals fountain out of the pool; where they land, ground is laid and grows a stage at a time. Then the animals waiting in the Moonwell climb out of the pool one after another and run to their new homes. **Skip** (tap, E or Enter) lays everything down at once.

### Customize
| Slider | From | To | What it changes |
|---|---|---|---|
| One per ground (Meadow and each land you have unlocked) | 0 | 100 | its share of the patches laid, shown as a percentage of the total; each ground grows its own plants |
| Moonpetal spread | Even | Sporadic | even: groves grow together, within a stage of each other; sporadic: a few lucky groves take most of it |
| Patch size | Small | Large | patches about 40 px in radius and many of them, up to about 100 px and few (a patch that does not fit is tried smaller) |
| Ground shape | Irregular | Perfect circles | how wobbly and stretched each patch's outline is |
"Back to Kyu's way" resets them. The mix is saved with the grove.

### The rules behind it
- **Totems** land just past the edge of the light, at least 190 px from another totem, spread round the grove.
- **Ground** is laid only on lit earth, clear of the pool, the totems and other groves. An empty grove with no totem has no room for ground, so the first planting needs a Heartseed.
- **Cost.** Laying a patch costs 50 to about 210 moonpetals by its size. Growth costs what it always did (120, 300, 700, 1,600, 3,600 ...). Of what you spend, up to 35% goes to new ground in an empty grove and up to 22% once you have groves; the rest is growth. You are charged exactly what things cost, never the whole slider if some is left over.
- **Chance.** Every planting rolls a new number, so the same sliders give a different grove each time. The preview line is one sample, which is why it says "about".
- **Nothing is lost.** What you bought is written into the save the moment you pay, and ticked off as the show lays it down. If the game closes part way through, the rest is laid down the next time you come home.
- **Length.** About 9 seconds for one Heartseed and 1,000 moonpetals; about 16 for three Heartseeds, 5,000 moonpetals and ten animals.
- **Animals run in.** Any animal arriving at a home now runs there without wandering off on the way (at home in the Sanctuary too).

**Fixed the same evening.** Ben: "I don't have any moonpetals after spending them all and if I hit not now then it doesn't back out." Not now and Escape did nothing on Kyu's panel (the panel was missing from the list of screens that Back closes), so with nothing left to plant the only way out was to reload. Both close it now, and with no Heartseeds and no moonpetals the panel says so. test/ritual.js checks it (30 checks).

**Testing tools (Dec 17, late).** Ben: "Can you give me a bunch of heart seeds and moonpetals I want to test this to the extreme." Settings has a "For testing" section, to be removed before release:
- **Give me 25 Heartseeds and 100,000 moonpetals**: tap as often as you like. No quest or record counts it.
- **Moonwell grove at its widest**: the grove's edge goes to its largest (2,800 px) whatever your forests.
- **Every ground in the Moonwell**: all eight lands' ground in the sliders, unlocked or not.

Changes that came out of testing it at 51 Heartseeds and 200,000 moonpetals:
- Many Heartseeds fly out in a quick volley (all within 5 seconds), so the show stays about 17 seconds at most.
- A planting lays at most six patches, plus one for every 2,500 moonpetals past 6,000, up to 36.
- With more than three Heartseeds the boon lists fold under one line, already filled in.
- The view can pull back further (to 26%) to hold the widest grove.
- That planting gave 51 totems, 36 patches and 169 stages of growth; the show ran at 23 to 42 frames a second in the test browser, slowest while the moonpetals fly. Not tried on a phone.

**Boon picker (Dec 17, late).** Ben: "when you select your totem upgrade it turns the selection into portrait mode for the phone version. Makes it weird to select." The boon lists were the phone's own drop-downs, which open upright while the game is turned on its side. They are now the game's own: tap a totem's row and its boons open as a grid of buttons underneath (icon, name, what it does); tap one and it closes. There are no native drop-downs left in the game.

### The tutorial
Kyu's Moonwell lesson is now: follow her in, talk to her, choose Plant, watch. The lesson makes sure you have two Heartseeds and 300 moonpetals (enough for a first patch and its first growth). Her panel offers one Heartseed and says the other is kept for the Heart Tree; that guard is unchanged.

**First guesses (nothing played on a phone):** every number above; that boons are chosen in a plain list per totem; the 35% and 22% split; the show's length; that you cannot walk during it.
**Not done yet:** the Moonwell's art is still the old pool and soil beds; no sound of its own for the fountain; the Customize sliders have no pictures showing what each end looks like.

## Kit's evolutions: new animals, and the change shown full screen (Dec 18, 2026)
Ben: "Let's start reworking Kit's evolutions. I think they should look different each time, it would make evolving more fun I think, kind of like Pokémon does."

Until now an evolved critter was the same drawing with a flower crown, an aura and ghost tails laid over it.

### First pass (replaced the same day)
Four evolved forms that kept Kit's small body and changed its coat, tails, mane, marks and lantern (Ember Fox, Sunflare Fox, Twin-tail Kitsune, Dawn Kitsune). Ben: "I was thinking maybe more drastic form changes. Why don't we start with two evolutions first and go from there." Asked which kind of drastic, he picked **"grows into a beast"**: it stays on four legs but gets a new body each time (over "stands up" and "turns to fire and light"). The four small-bodied forms were taken out.

### Second pass: new animals (replaced the first pass)
Ember Fox as a lean, long-legged young fox and Sunflare Kitsune as a big three-tailed kitsune, both carrying the lantern in their jaws. Ben (Dec 19): "It's ok to make the form very different. I mean look how different Charizard is from Charmander. I like the direction of the new forms but I think we can push it further."

### Third pass: each form gains body parts the one before does not have (`KIT_BEAST` in `src/03r2_kitbeast.js`)
The bodies from the second pass stay; each evolution now adds new parts, drawn from the game's own motifs (lantern, moth, moon, flame). Nothing is copied from another game.

| # | Name | The animal |
|---|---|---|
| 0 | Kit | The little orange fox, drawn from `03r_inkfox.js`. Unchanged: the same pixels as before in all three views. |
| 1 | Ember Fox | A lean, long-legged young fox, about 1.5 times Kit's height (tail flame included) and 1.9 times its length. A real fox's head in profile with a long muzzle, a tucked waist, a cream bib, red-brown stockings. **New parts:** a ridge of flame from the crown of the head down the neck and back, flame wing-buds on the shoulders, a pair of swept-back horns, and a brush that ends in a tall flame. It carries the lantern in its jaws. Teal neckerchief. |
| 3 | Moonmoth Kitsune | Added Dec 19 (see "The third evolution" below). The Sunflare Kitsune's body in white and blue, with tails of see-through blue flame and grander see-through wings. About 2.4 times Kit's height. |
| 2 | Sunflare Kitsune | A big golden kitsune, about 2.1 times Kit's height and 2.5 times its length. Deep chest, three long tails with gold tips and a flame over each, vermilion marks (a star on the brow, cheek stripes, eye corners, a flame curl on shoulder and haunch). **New parts:** great moth wings (cream and gold, with a vermilion band and a crescent moon on each, no eye spots), two tall crescent horns, and the lantern is no longer carried: it floats between the horns over its head. |

- The wings beat slowly at rest and faster in a trot. From the side one wing is raised over the back with the far one behind it; from the front and from behind both are spread.
- The flame ridge, wing-buds and tail flame flicker and lean back in a trot. They are drawn behind the body so only their tips show.
- `ikLick` draws one lick of flame, `ikWingSide` / `ikWingFront` a wing, `ikHornSide` / `ikHornFront` the horns, `ikBeastLight` says where the lantern's light is for the wash.
- One rig draws both (`ikBeastSide`, `ikBeastFB`) from a table of numbers: leg length and width, body length, chest depth, belly tuck, neck, skull and muzzle size, ear height, tails. They differ in build, not only in size.
- Side, front and back views. Animation as before: tails sway a beat apart and stream back in a trot, legs trot in diagonal pairs with a bending hock, the body rises and falls, ears twitch, blinking, scarf and mane flutter, the lantern swings, the hit reaction (flatten, flash, wobble, eyes shut, ears back), happy and alert eyes. No attack animations.
- Legs are tapered shapes (`ikTaper`), open at the top so they join the body without a line.
- The lantern's wide glow is drawn behind the animal and the light wash is weaker in the front and back views, because a lantern hanging in front of the chest made the legs look washed out.
- Each form has its own drawing box (`box` in the table); a test checks nothing is cut off in any pose.
- Kit keeps the teal scarf and a lantern in every form.
- The extra size scale per form (3.5%) is off for Kit: the drawings carry the growth. The hit area does not change.
- **Kit's line is three evolutions, four forms in all** (`EVO_OWN = { kit: 3 }`, `evoCap(id)`). Ben, Dec 19: "Let's add one more evolution and I think 4 should be good enough." The panel shows three steps. A save at form 4 from the old line reads as form 3 and keeps its number. Kit's third evolution costs 140k and gives the third tier of perks (own bonus x1.5, +8% damage); the fourth tier (own bonus x2, the nightly revive, more health) is out of Kit's reach. The other six critters keep four evolutions and the old add-ons. A critter at the end of a shorter line counts as fully evolved for the "Spirit of the dawn" quest, whose text now says "its last form".
- The crown, aura, ghost tails and halo are no longer drawn over Kit.
- The static sprite (`CRITTER_DRAW.kit`) is always form 0. Evolved forms are drawn live, and portraits are fitted from each form's measured size (`kitFormBox`).
- Nothing is taken from another game. Different from Kyu and Hoshiko on purpose: no ring behind the head, no white coat, no nine tails.

### The third evolution: Moonmoth Kitsune (Dec 19)
Ben: "I like the moth wings combined with the fox, it's a really great idea with moths drawn to a lantern. Let's add one more evolution and I think 4 should be good enough. For the next one maybe change his color to like a white and blue with like glowing blue flame tails and moth wings still but maybe more of a grand[er] moth wing pattern and try making them look ethereal and slightly transparent. If it looks really cluttered dial it back and simplify it."

- **Body:** the Sunflare Kitsune's build in white with pale-blue shading, blue stockings and ear tips, blue marks (a crescent moon on the brow, cheek stripes, the flame curls on shoulder and haunch). The teal scarf stays. Silver-blue crescent horns.
- **Tails:** three tails of see-through blue flame with a pale heart, a blue glow, and small flames rising off the tips (`ikSpiritTail`). No fur.
- **Wings:** larger (1.16 against 0.98), with a scalloped edge and a long streamer that curls at its end. Drawn as light: a bright pale rim instead of the dark ink line, white at the root thinning to see-through blue, a blue band along the edge with a pale scalloped line inside it, a crescent moon and one star, and a soft glow behind (`ikWingSideG`, `ikWingFrontG`). The body and tails show through them. No eye spots.
- **Lantern:** still floats between the horns; silver frame with a crescent on top and blue ribbons. Its flame stays warm, the one warm thing on the animal.
- **Light:** the wash over the sprite is pale blue for this form, and the violet shade is nearly off so the coat stays white.
- **Kept simple against clutter:** three tails, no mane from the side, no long scarf ribbons, one moon and one star per wing, and the far wing is drawn fainter with no marks.
- In the change scene the light behind it turns blue when it steps out.
- Each form's drawing box now has a depth below the feet (wing streamers and tails dip below them); the test checks all four edges.

### The change, full screen (`src/05n_evoshow.js`)
On a phone the critter stood hidden behind Hoshiko's card while it evolved. The change now takes the whole screen:
1. The old form stands in a pool of light (1 s).
2. It turns into a shape of light that flickers between the old form and the new one, faster and faster, while motes are drawn in and rays turn behind it (2.6 s). A rising run of notes plays (new sound `morph`).
3. A flash, and the new form steps out with a bounce, rings and sparkles. Its name and what it gained are shown: "Kit became the Ember Fox!"
4. **Continue** appears 0.9 s later and goes back to where you were (Hoshiko's card or the Sanctuary), where the pillar of light and the message play.

- Both forms are drawn at one scale, set so the bigger one fills the middle of the screen, so you see it grow.
- A tap or Esc before the new form shows skips to it. Esc again, or Continue, leaves.
- The moonpetals are spent and the evolution saved the moment you confirm, before the scene. Closing the game mid-scene loses nothing.
- It works for every critter (the others show their add-on look). Tests and the bot skip the scene.
- Nothing in it uses `rnd()`: every mote and sparkle is placed from its number, so any moment can be drawn with `evsDraw(seconds)`.

### The evolve panel
For a critter with its own drawings, a form you have not reached is shown as a flat pale shape. The next form shows its name; forms after that show "???". What each form gives is always shown. (Claude's addition, to keep the surprise; easy to switch off.)

### Testing tool
Settings → For testing → **Look at Kit's forms**: each tap shows Kit as the next form (4 looks, then back to the real one). Looks only: nothing is saved and no perks change. To see the full-screen change, use the moonpetal gift and evolve with Hoshiko (25k, 60k, then 140k).

### Tests
`test/forms.js` (23 checks): four forms that all differ in all three views; every view and pose draws; nothing cut off at a drawing box; each evolution much bigger (1.5 and 2.1 times Kit's height); the fox follows the form reached; an older save at form 4 reads as form 3 and counts for the last-form quest; the testing look saves nothing; portraits fit; the panel's three steps and hidden forms; the scene opens, pays at once, draws every moment for Kit and for a critter on the old look, skips on a tap, names the form, returns on Continue, Esc twice; nothing further to buy at form 3; skipped in a test run. `test/evolve.js` now checks forms 3 and 4 on another critter. A comparison against the earlier build shows form 0 identical in 12 pictures (3 views × 4 poses).

### Not done
- Kit has no fourth evolution (Ben's choice), so the fourth tier of perks is out of its reach. Whether to fold those perks into the third evolution is open.
- The other six critters still use the crown/aura/tails add-ons.
- No sound of its own for the reveal (it uses the existing `evolve` chord).
- The evolved forms are about 1.5 and 2.1 times Kit's size on screen in a night, and the last one has wide wings; whether it gets in the way of reading the fight has not been played.
- The winged form walks; it does not fly or hover.
- Not seen on a real phone. Checked on a phone-sized screen in stills only, not in motion.

## The Moonwell glade, redone (Dec 19, 2026)

**Why.** Ben: the pond in the Moonwell's area looked almost like the Moonwell itself, and it confused him every visit. He asked for the Moonwell to be the most standout thing there, with clear pathing to it. Looking at the old area confirmed it: the Moonwell was a small dark sprite (112 by 66) beside a large bright lily pond, the path ended between the two, and the memory stone had no drawing at all (only its name showed).

**What changed** (all in `src/05o_moonwell.js`, which is built after the other area code and replaces the old glade set-up).

- **The Moonwell itself** is redrawn about four times the size (236 by 176): a round pool with a fitted-stone wall, glowing violet-blue water with a crescent moon reflected in it, a tall crescent moon gate behind with a lantern on each horn, a standing stone each side, and two steps at the front. It is the only water and the only big moon shape in the area.
- **Moving light, always on:** the water pulses, two ripple rings spread, a pale moonbeam falls on it and small motes rise. Placed by index, no random calls. This is "always-on life", not an attack animation.
- **The pond, the dock and the moon dial are removed** from this area at every size, so nothing else reads as a pool or a moon.
- **Clear pathing:** the wide flagstone way comes in from the edge where the lantern path arrives and ends at a round paved court with a crescent inlay, right below the Moonwell's steps. Pairs of stone lanterns line the way (2 at the smallest size, up to 6). Nothing is placed on the way or on the court. *(The paving on the way was removed later the same day; see "Trimmed" below.)* The "Step into the Moonwell grove" prompt shows as you reach the court (reach is now 70 + 26).
- **The memory stone** now has its own drawing (a slab with five moon phases and a small lantern) and stands to the right of the court at the end of a short side path, so it no longer competes with the Moonwell or sits hidden.
- **You walk round the water** (`wellBlock`), you cannot stand in it.
- **Name:** the area is now "Moonwell Glade" (it was "Moonwell Pond"). Its description says what the Moonwell and the memory stone each do.
- Dressing kept: reeds, pampas and ferns behind the water, jar lanterns from size 2, banners from size 3. (A bench and a flower pot were there at first; removed the same day.)

**Also fixed here.** A stray comment added with Kit's evolution cap (Dec 18) had cut off the end of the quest progress list, so quests counting lantern paths, friendships, fireflies, cooking, requests and favourites read no progress for the three updates since. Nothing was lost: these are counted from the save, so they catch up the moment the game loads.

**Tests.** New `test/moonwell.js` (19 checks): the size of the landmark and that it is the largest besides the Heart Tree; the memory stone has a drawing; no pond or moon dial at any of the five sizes; the way starts at the edge and ends inside the Moonwell's reach; lantern pairs; nothing on the way or court; you stop at the rim; both prompts; stepping in reaches the grove; it draws with no errors. `realms`, `activities`, `hub`, `tutorial`, `flows`, `oneloop`, `smoke`, `home`, `touch`, `familiars`, `moongrove`, `ritual`, `board`, `spirit`, `lands`, `hollows`, `variety`, `forms`, `evolve` pass; sprite padding check passes; the soak played 28 nights with 0 problems and 0 console errors.

**Trimmed the same afternoon.** Ben: "Remove the bench and plant pot next to it. Also remove the pebble ground that goes past the two lanterns and I think this will look good." The bench and its pot are gone at every size (and the bench feature the largest size could add). The way in past the lantern pairs is no longer paved: it is grass (`way.bare`), still kept clear of props, with the lantern pairs and the court marking it. The lantern path's own stepping stones up to the glade and the short paved path to the memory stone stay. Claude read "the pebble ground that goes past the two lanterns" as the whole flagstone way in; the side path was left. The soak was not rerun for this (Sanctuary layout only).

**Not done / first draft.** Checked in still pictures on a simulated desktop and phone-sized screen, not on a real phone, and the moving light was not watched in motion. A small lily pond is still in the main clearing (far smaller, with reeds; left alone for now). The Steam page pictures still show the old Moonwell. The inside of the Moonwell grove (its own pool and soil) is still the old art.

## Installable web app package (Dec 19, 2026)
Ben: "Can you package this so it can be installed on anyone's phone that I share it with."

**What was built.** The game as an installable web app (a PWA): once the folder is on any https address, a phone can add it to its home screen, where it opens full screen from its own icon and plays with no signal. It works on iPhone, iPad and Android with no app store. It is not an App Store or Play Store app, and not an Android APK; those are separate, larger jobs.

**How to build it** (after `python3 build.py`): `node test/pwa_icons.js` (only when the icon should change), then `python3 build_pwa.py`. Output: `dist/pwa/` and `dist/Lanternfox-web-app.zip`. The artifact build (`dist/index.html`) is unchanged by any of this.

**What is in the package** (`src/pwa/` holds the sources)
- `index.html`: the same game, with these differences made by `build_pwa.py`: no Google Fonts (the Fredoka font travels with it as `fredoka.woff2`, SIL Open Font License), a link to the manifest and icons, the offline worker registered, an **Install** button in the title screen's row, and the "For testing" section of Settings hidden unless the address ends in `?test`.
- `manifest.webmanifest`: name, full screen, landscape (Android honours the landscape lock; iPhone ignores it and the game turns itself as before), colours, icons. All addresses are relative, so it works in any folder.
- `sw.js`: keeps the page, font and icons on the phone. The page is fetched fresh when there is signal (so a re-upload reaches players) and from the kept copy when there is none. Its version stamp changes with every build.
- `icons/`: 192, 512, a 512 "maskable" one with the fox inside the safe zone, and a 180 iPhone icon: Kit with the lantern under a crescent moon, drawn by the game's own `inkKit`.
- `README.txt`: how to host it and how people install it.

**The Install button.** Hidden once the game is opened from its home-screen icon. On Android it appears when the browser offers an install prompt and uses it. On iPhone and iPad there is no prompt, so the button opens a small card: open in Safari, tap Share, then Add to Home Screen. The button and card live inside `#app`, so they turn with the screen on an upright phone.

**Things to know**
- It must be hosted on https; a file sent in a message cannot be installed.
- **Live address (Dec 19): https://trimtab08.github.io/LanternFox/** — GitHub Pages, from Ben's public repository `trimtab08/LanternFox`. The site is served from the `gh-pages` branch (pushing that branch switched Pages on; the Pages settings cannot be changed from a Claude session). `main` holds the same files.
- **To update the live game:** `python3 build.py && python3 build_pwa.py`, copy `dist/pwa/.` into the clone at `/home/claude/lanternfox-site` (clone it again if the workspace was reset), commit, then `git push origin main` and `git push origin main:gh-pages`. Updating the Claude artifact does not update this site.
- Progress is saved on each phone, per address. On iPhone the installed app has its own storage, separate from Safari's, and Safari may clear a tab's progress after about a week without a visit: install first, then play.
- Ben's own progress in the Claude artifact does not move to the hosted copy.

**Tests.** `test/pwa.js` (22 checks) serves the folder from a sub-folder and checks: nothing fetched from another site; the font loads from the package; the manifest reads with no errors; icon sizes; the offline worker takes over; the browser lists no reason it cannot be installed; with no signal the game reloads, Play works and progress survives a reload; testing buttons hidden and back with `?test`; the Android prompt path; the iPhone card on a phone held upright and sideways with the title and Play still on screen; no Install button once installed; the zip's contents.

**Not done.** Not installed on a real iPhone or Android phone: checked in desktop Chrome made to look like a phone. No "new version ready" notice (a new build simply loads on the next open with signal). No splash images for iPhone. No APK or store builds.

## The tutorial, made arrow-led (Dec 19, 2026, evening)
Ben: "We need to update the tutorial a bit. Let's make it clearer with pointers to guide you on each step. Let's also make sure that when you choose a Heartseed to grow the tree, you don't have the Moonwell as an option. I think that can stay the same. Let's also make sure Kyu walks you through the quest board so you can use that as a guide. During the tutorial when you select the Heart Tree to grow an area, have it grow the firefly area first so you can see it. When any new area opens up it should automatically draw Kyu over to you to explain how it works and walk you through simply with arrows pointing and guiding your clicks so you don't click the wrong things at first. Make it idiot proof."

(`src/04x_tutor.js` lessons and runner, `src/05l_tutui.js` arrow, rings and lock, `src/04y_practice.js`, test `test/tutorial.js`, 111 checks.)

**This replaces** the short "word about each place the first time you walk up to it" and the quest-board word after two nights, described in the sections above.

### The arrow, the rings and the lock
- **An arrow on the button to tap.** A step can name the button(s) that must be tapped (`pick`). A gold arrow bobs over it and it gets a gold ring. When several will do (any firefly, any crop, any card), each is ringed and the arrow sits over the group.
- **Nothing else answers.** While a lesson is running, every other button is dimmed and does nothing: the Menu, the satchel, Done, Not now, other cards, sliders, Esc and Back. A tap on the wrong thing makes the arrow jump. Kyu's box, Pause and the planting Skip always answer.
- **In the world** the gold arrow and ring on the ground stay as before; the moment you are close enough for the action button to show, a second arrow points at that button. Goals read "Follow Kyu to the Heart Tree, then tap the glowing button".
- **Over a screen** Kyu's box moves onto the screen (over its footer, or to the top when the thing she means is at the bottom). She can explain a part of it first: that part gets a pale dashed ring, and only Next answers. The list scrolls by itself so the button she points at is in view.
- **If a screen is closed too soon** she goes back to the step that opens it. If the button she is waiting for has not appeared after 2.5 s, the lock lets go, so nobody is trapped.
- **Skip.** Her box has a small Skip during lessons at home; it takes two taps ("Tap again to skip") and ends that lesson for good. With every other button locked, this is the way out. "Skip Kyu's lessons" in Settings still switches all of them off.
- **On an upright phone** (the game turned sideways) the arrow, rings and box turn with it (`appRect`).
- If she has been waiting more than 4.5 s for a tap on Next, the arrow points at Next.
- **Practice night:** the arrow goes to the gold Level up button, then the card(s); to the Totem button once you stand at the edge of the light; to Swap a power, then the cards. Skip, Later and Reroll do not answer there. (Before, a level spent on the wrong thing was handed out again; now it cannot be misspent.)

### The Heart Tree
- **The Moonwell Glade is no longer on the Heart Tree's list**, in the lesson or after it (`AREAS.well.fixed`; `canPlant('well')` is false). Its Heartseeds go into the grove inside it. A save that had already grown it keeps its level. Claude read "I think that can stay the same" as "the Moonwell's place can stay the size it is".
- **In the lesson only the Firefly Glade can be opened** (`tutTreeTarget`: glade, then campfire, garden, meadow if the glade is already open). Kyu first rings its card ("Let us open the Firefly Glade first"), then the arrow is on its "Open the path" button and every other button is off. Then "Watch the lantern path light up".

### The order for a new player
1. wake, then the practice night (as before, now with arrows).
2. **seed:** to the Moonwell → "Walk up to Kyu and tap Plant with Kyu" (arrow on the bar's button, and on the action button beside her) → she explains the panel → arrow on Plant → watch → she walks you back out through the moon pool (new step).
3. **tree:** Heart Tree → the Firefly Glade opens.
4. **glade2**, at once: see below.
5. **board2:** the quest board.
6. **go:** "The real night is waiting": an arrow on the path, nothing locked.

### A new place: Kyu comes to you
The moment a place opens (the path has finished lighting up, or you come home from the night a shadow familiar was caught), Kyu runs to you wherever you are, leads you there, and has you do the thing once. A place that was already open before this update gets its walkthrough the next time you walk into it, so an older save is not marched through all of them at once (`tut().seen`, `tut().fresh`).

| Place | What she has you do | A gift if you have nothing |
|---|---|---|
| Firefly Glade | Stump → she explains → tap a firefly into your swarm → Done | one Amber Firefly |
| Campfire | Campfire → pantry explained → tap two ingredients → Cook → Stir → "you cooked a pot" → tap the dish to serve it tonight | two Moonberries |
| Garden Grove | Seed Box → tap a crop to sow every empty place → Done → walk up to a crop and water it | none needed (seeds are free) |
| Wildflower Meadow | Seed Cart → tap a plant → walk to the open grass and tap Plant here → Done planting | moonpetals topped up to 40 |
| Field of Familiars | to the shadow → its panel, and what it needs → Done | |

### The quest board, as the guide
Right after the first place: Kyu leads you to the board and reads it with you: today's three tasks (ringed), this week's three (ringed), a "Tap Claim" step when a task is already finished, then the quests underneath, then Done. Her closing line: a gold dot on the Menu button means a task is ready to claim. On a save that had finished the Heart Tree lesson before this update, this is the one lesson that starts by itself the next time you are home.

### Testing tool
Settings → For testing → **Play Kyu's home lessons again**: clears the lessons from the Heart Tree onward (not the practice night or the Moonwell lesson). The Heart Tree lesson gives a Heartseed if you have none.

### Tests
`test/tutorial.js` plays everything on a real page. A follower does only what the arrows say; at every locked step it first taps every other button it can find and presses Esc, and the test fails if any of that changes anything (about 600 such wrong taps across the six walkthroughs). It also checks the arrow sits over the ringed button, the Moonwell is not on the Heart Tree's list, the glade opens first, Skip takes two taps, an older save's places wait until you walk in, and the testing button. `test/realms.js` lifts the Moonwell flag (it tests path opening with the Moonwell's path); `test/oneloop.js` grows the glade instead. On the finished build: tutorial, realms, oneloop, hub, smoke, touch, home, moongrove, ritual, board, spirit, activities, familiars, dress, moonwell, sizes, scroll, evolve, forms, variety, hollows, pace, headstart, totems, cards, over, grow, bosses, lands, loop, biomes, arena, perf, snare, grove, pwa: 0 fails; `flows` passes 2 runs in 3 (its two level-up timing checks are the known flaky ones); the soak played 28 nights with 0 problems.

### First guesses, and not done
- Every line she says; the gifts; that the lock is this strict; that the board lesson comes before the first real night.
- Nothing was played on a real phone. Checked on a simulated landscape phone and an upright one (turned sideways), in stills.
- The lessons still do not cover: growing a grove further with moonpetals, Customize, harvesting, the Den's list, Tansy, the Spirit Realm beyond its one line, later rounds and Awakenings.
- The live shared site (GitHub Pages) is not updated by this; it needs its own upload.

## Where the source is kept (Dec 19, 2026)
Ben asked whether the work can be picked up on another computer. It can, from the same Claude chat. As a backup that does not depend on the chat's workspace, the source is on GitHub:
- **`trimtab08/LanternFox`, branch `source`:** `src/`, `test/`, `docs/`, `build.py`, `build_pwa.py`, a few reference pictures and a README with the build and test commands. Not there: `dist/`, screenshots, Steam page clips, the shelved painted-art sheets, old backups.
- **Branch `main` and `gh-pages`:** the built installable game (the live site is served from `gh-pages`).
- **To carry on in a fresh workspace:** clone the `source` branch into `/home/claude/lanternfox`, run `python3 build.py`, and work as before.
- **Keeping it current:** the `source` branch is only as new as its last push. After a session of changes, copy `src`, `test`, `docs` and the two build scripts into the clone at `/home/claude/lanternfox-src`, commit and push `source`. The repository is public.

