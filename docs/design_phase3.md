## Phase 3: land edges, keepsakes, friends and tending (Dec 2026)

### Research
- **Show a territory score.** Paper.io keeps a live percentage of the map each player controls and makes it the score. Each night now shows "% restored" live, and the summary map shows the whole land.
- **Petting builds friendship, once a day.** In Stardew Valley daily petting raises an animal's friendship (hearts) and mood, and better friendship means better produce. Here the first pet after each night adds a heart step, and fond animals leave bigger gifts.
- **Decorating brings the world back to life.** Cozy Grove's spirit bears and lamps bring color back to a grey island, and its campsite decorating is what reviewers single out. Sanctuary pieces are hand-made decorations with homes and bonuses, not copies of night groves.
- **Personality is the heart of talking to animals.** Animal Crossing villagers are loved for distinct personalities and unpredictable dialogue. Residents here have names, six personalities, species lines, friendship lines and lines that react to your last night.

### Lands have edges
- Every land is an ellipse with a gloom wall around it: Desert 1050×740, Ash 1120×780, Frost 1180×820, Salt 1250×860. Past the wall the gloom pushes you back (you can wade about 6% past the line). Wild Stones and rare friends always appear inside.
- **% restored** = green cells inside the wall ÷ all cells. A grove counts its own cells plus its living edge (the aura that grows with forest level, 16–110 px). It shows live under the timer.
- Milestones at 10/25/40/60/80% pay 20/50/100/180/300 moonpetals. Best % per land is kept and shown on critter select. The summary shows a map of the whole land.
- Bot nights restore 11–22% of the desert. Earlier tests on a 1500×1050 land gave 2.5–9%, which was too low.

### Keepsakes (what comes home)
- Your 3 best groves each send a keepsake of their leading essence. Stars come from stage: Thicket ★1, Wildwood ★2, Elf Hamlet ★3, Elven Haven ★4.
- The first Ancient grove sends a **Stag Stone** (one per night). A village (Hamlet or bigger) sends an **Elf Treehouse**. The land sends its own piece at 8/18/30/45/65% restored (★1–★5).
- Draw a loop at home to place a keepsake. Pieces have their own art and a little garden, and trees never grow on or in front of them. Stand at a piece to pick it up and move it; it keeps its stars and its animals follow.
- **Stars merge like 2048**: two pieces of the same star make the next star (points 1/2/4/8/16), up to ★5. A different kind of piece won't go on top of another.
- Each piece has 2 + stars homes for particular animals, and a bonus × [1, 1.6, 2.2, 2.8, 3.5] by star.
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
- **Bonuses taper so variety pays**: the best piece of each bonus counts in full, the next half, then a quarter. There are also caps (health +20%, damage +12%, XP +15%, healing +25%, pickup +30%, cooldown 8%, speed 8%, moonpetals +30%, grove power +15%, elf +30%, crit 6%).
- A piece is worth 15 + 20 × stars + life × 0.1 restoration.

### Who comes home
- **Every animal still safe when the night ends (dawn or when you fall) walks home.** Carried ones don't, unless you catch the hound. The queue holds up to 24.
- At home each animal needs a home: the Heart Tree shelters 4 of any kind (+1 every second level, up to 10), and pieces house their own animals. The rest wait by the path.
- Animals still waiting when you head into the next night go back to the wild with a thank-you gift (3 × their gift value). The summary says exactly how many walk home, how many homes are free, and who went back.
- The HUD chip shows residents and homes (e.g. 13/52 · 2 waiting). It opens **Your Sanctuary**: rare friends (with silhouettes of those not yet found), residents with names, personalities, hearts and homes, elves, pieces with homes used and bonuses, and the total you carry into every night.

### Rare friends
- 9 named animals: Clover the Lucky Hare, Dune the Fennec (desert), Cinder the Salamander (ash), Snowdrop the Snow Hare (frost), Captain Pinch the Hermit Crab (salt), Lumen the Moon Moth (late), Pebble the Pearl Snail, Hazel the Dormouse, and Old Silverhorn the Elder Stag (late, needs a Wildwood).
- Your second night always has one; after that, 40% of nights do (own-land friends first). A rare friend appears 330–430 px away, tagged and with a gold edge arrow.
- It waits, lost, and never fades. Loop a grove around it to shelter it, then keep it safe until the night ends.
- It lives by the Heart Tree without taking a home, starts at one heart, and gives a permanent bonus (+2–8%).

### Friendship and talk
- Residents get a name from a species list and one of 6 personalities (cheery, shy, sleepy, grumpy, curious, dreamy).
- The first pet after each night is +10 friendship (5 hearts at 100). At 5 hearts you become **best friends**: +40 petals once, then +15 on every daily pet. Gifts grow +20% per heart, and each heart adds 3 restoration.
- Before Speak with Animals they make sounds (*thump thump*, Tweet!). After it they talk: species, personality and heart lines, plus lines about your last night (dawn, % restored, trees, the rescued friend, how many came home) and about their piece and neighbours.

### Elves at home
- An Elf Treehouse houses min(4, stars) elves. They have names, wander their treehouse, water flowers, play flutes, wave when you come near, and talk (tips, lore, kind lines).
- The first elf to move in teaches Bard's Song early.

### Tending gifts (keys Z X C V, or the bar on the right)
| Gift | Opens | Effect (reward once after each night) |
|---|---|---|
| Speak with Animals | Heart Lv 1 | Toggle: understand animals; thought bubbles as you walk by |
| Bard's Song | Heart Lv 2 or first elf | Animals within 460 px gather and dance around you; +6 friendship each |
| Gardener's Touch | Heart Lv 3 | Flowers burst; pieces within reach grow (+8–33 life, up to Wildwood), their animals +4 |
| Firefly Call | Heart Lv 4 | 46 fireflies; 4–8 hidden moonpetal caches they lead you to |

### Balance (bot, 900 s cap, no Den upgrades)
| Profile | Win rate |
|---|---|
| Desert, casual bot | 56% (9/16, unchanged) |
| Desert, expert bot | 69% (11/16; was 83%, the edge leaves less room to kite) |
| Desert, expert + some Den upgrades | 69% (11/16) |
| Salt, expert + some Den upgrades | 50% (6/12) |

**8-night progression sim** (bot 0.6 skill, every keepsake placed, everyone petted, all tending used):
- Night 1: Heart Lv 4, 5 pieces, +9% health.
- Night 8: Heart Lv 9, 17 pieces, 85 residents, 3 rare friends, health +15%, elf +22%, healing +17%.

The first pass maxed several bonuses by night 3 (stars up to ★5 straight from nights, no taper). That is why stars now cap at ★4 from a night, merging needs pairs, and copies taper.

### Other fixes
- **Menus scroll in landscape.** When the game is rotated (portrait phone), the browser read swipes on the wrong axis, so menus didn't scroll at all. The game now scrolls them itself, with momentum; a drag never presses the button it started on. Every panel also now scrolls as one page instead of cramped inner boxes, so critter cards and lists are no longer cut off. Regression test: scroll.js (touch swipes, plain and rotated).
- A loop squeezed thin along the wall could make a grove with no ground (found by soak.js); thin loops now plant a small round meadow.
- Speech bubbles stack instead of overlapping.

### Testing
- New: home.js (36 checks: edges, %, milestones, land keepsake tiers, rare friend rescue, petting and hearts, speaking, treehouse elves, piece homes, 2048 stars, tapering, tending once per night, refill, night bonuses and caps, persistence, back to the wild, quests) and scroll.js (8).
- hub.js rewritten for keepsakes (40 checks).
- All suites pass: flows 66, grove 34, forest 20, lands 15, cards 53, loop 12, snare 13; soak.js 28 runs, 0 problems.
- Perf: the edge costs nothing measurable (a view at the wall draws faster than the middle of a busy night).

### New quests (48 total)
Green again (25%), The land remembers (50%), A rare friend, Friends from every land (5), Best friends (5 hearts), Master gardener (★5).

### Controls (home)
- E/Enter/Space/tap the prompt: use a landmark, pet an animal, talk to an elf, or pick up a piece.
- 1–9: pick a keepsake. Z/X/C/V: tending gifts.
