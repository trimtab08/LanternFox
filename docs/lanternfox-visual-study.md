# Lanternfox — visual study notes: Cult of the Lamb (Dec 8, 2026)

Ben asked for a study session before any more visual work: character movement, animation, scenery design for the Sanctuary, and spell animations in Cult of the Lamb. The aim is inspiration, not copying: take the subtle detail to heart and add a cute/dark flair that makes the familiars and the environment stand out.

**How this was studied.** Interviews and write-ups from the developers, plus footage stepped through frame by frame in the browser (contact sheets of 18–32 frames, down to 0.05 s apart). I looked at stills in sequence, not live playback, so timing notes are counted from frame spacing.

**Footage used**
- Massive Monster's own "Cult of the Lamb – Spine showcase" (1:10): the Lamb and followers in the animation tool, then the same animations in the game. https://www.youtube.com/watch?v=M4J6LAmsV7A
- A no-commentary full-game walkthrough, sampled around the base and three dungeon areas. https://www.youtube.com/watch?v=rl9j2kecjAY

**Reading**
- Unity interview (2.5D, camera, lighting): https://unity.com/blog/games/recipe-behind-smash-hit-cult-of-the-lamb
- Game Rant interview with art director James Pearmain: https://gamerant.com/cult-of-the-lamb-interview-massive-monster-genres-art-style-replayability/
- DreadXP interview with Pearmain: https://www.dreadxp.com/?p=27832
- Game Developer interview: https://gamedeveloper.com/design/interview-corralling-the-inherent-cuteness-of-cult-of-the-lamb
- NME feature (Midsommar / The Witch as references): https://www.nme.com/features/cult-of-the-lamb-is-happy-tree-friends-meets-midsommar-and-it-just-might-be-your-new-favourite-game-3207717
- Spine showcase page (all animation made in Spine): https://esotericsoftware.com/spine-showcase-all

**Gaps.** I found good footage of melee slashes, hit effects, the tentacle curse, the tarot-card draw and pickup bursts. I did not find clean footage of the fireball, blast or ichor curses, or of followers walking about the base at length. Worth a second, shorter session before the ability pass.

---

## 1. What the developers say

- **Cute first, then make it dangerous.** Their style was always cute and cartoony; the work was making the world feel scary away from home. The directors kept pushing the art director: too cute, make it more monstrous.
- **Contrast is the whole idea.** Bright daytime, robes and flowers, then sudden horrible moments. Horror-film references: Midsommar, The Witch, The Wicker Man (folk horror in daylight, not gore).
- **Grounded, not gory.** Enemies are twisted versions of animals that belong to their place. Violence used sparingly so it keeps its punch.
- **The hero carries both sides.** An innocent lamb plus a dark crown: one character that can flip between light and dark.
- **Home and away are deliberately different speeds.** Fast action out there, slow reflective chores at home to "wash the horrors away".
- **How it is built.** Flat 2D drawings standing up in a 3D scene, with a mostly fixed, sort-of-top-down camera; important things go at the top/back of the screen. Lighting was a dedicated job and a large part of the look. Characters are cut-out rigs animated in Spine.

## 2. Character design (from the rigs)

- **Proportions:** head is a little over half the total height. Body is a small bell (the robe); legs are two short black pegs; arms are tiny or hidden until needed.
- **Outline:** one thick, even, near-black line round every part, including where parts overlap. It is slightly warm/purple, not pure black. This single choice does most of the "sticker" look and makes characters pop off any ground.
- **Flat fills, two tones at most.** Almost no gradients on characters. Shading is a second flat tone plus a few ink ticks (wool curls, robe hem pattern).
- **Eyes are the personality.** Large white ovals with heavy dark lids, set wide and low on the face. Default is half-lidded (calm, slightly sinister). States are drawn as whole eye swaps: closed arcs (content), huge red discs (possessed / power), angry slant, sparkle. No pupils-tracking subtlety; it is all swaps.
- **One dark accent per character.** The crown: black with a single red eye. A small dark-and-red object on something soft is the "cute/dark" formula in one picture.
- **Costume swaps keep the silhouette.** Robes change colour and hem pattern (scales, leaves, hearts) with a small emblem at the throat (skull, flame, heart). Silhouette never changes.
- **Followers** are the same recipe: big head, one or two flat colours, a forehead mark, tiny robe.

## 3. Movement and animation

- **Idle is never still.** Head bobs against the body (the head and body move a few frames apart), the robe hem swings late, ears lag. Overlap, not a single up-and-down.
- **Snappy poses, then hold.** Actions go: one frame of anticipation → a one-to-two-frame smear → a recovery pose held for about half a second with a small settle. Very few in-between frames; the eye fills them in.
- **The smear is extreme.** On a sword swing the whole character flattens to roughly half height and half again as wide for a single frame, with the weapon drawn as a huge wedge-shaped arc. On the next frame it is back in a normal, readable pose.
- **Turn-away as anticipation.** Before the tarot-card draw the Lamb turns its back (all wool), then snaps round into the power pose. A full-body "hide then reveal" for one beat.
- **The power pose:** eyes swap to big red discs, mouth open, arms out, radial white streaks behind for ~0.2 s, then props (cards) orbit the body on a tilted ring, passing behind and in front.
- **Weapon follow-through.** After a swing the weapon rests at a new angle and drifts back; it does not return on the same frame as the body.
- **In the world,** characters keep the same rig but gain: a soft dark blob shadow, a slight lean into movement, and a hop on each step.

## 4. Spells, slashes and hits (the simple, strong part)

Shared rules across everything I saw:
- **Three values only:** pure white core, one saturated colour (their red), and black. No soft multi-colour gradients.
- **Shapes are solid and hard-edged,** with a soft glow behind, never made of many small particles alone.
- **3–5 frames of main shape, then a short ink aftermath.** Fast in, slow out.
- **Black is used as an effect colour** (ink blobs, ground cracks), which is what makes effects feel dark rather than sparkly.

Specifics:
- **Slash:** a thick white crescent appears at full size on frame one, glows, and thins from the tail over about four frames. The enemy flashes pale on contact.
- **Hit / kill:** a black ink splat bursts outward as irregular blobs with a red patch on the ground beneath, plus a handful of dark chunks flying. Over the next ~0.3 s the blobs break into thin curling black strokes and vanish. Reads as "the darkness left the body", which suits our gloom exactly.
- **Tentacle curse:** a jagged black rip opens along the ground first, then red spikes with black cores erupt in sequence along it. Each spike comes up tall and thin, then settles shorter and fatter (stretch then squash). Debris is thrown at the base. The spikes sink, and the black rip lingers a moment longer before closing.
- **Big hit / crit burst:** white starburst with long thin radial streaks in white and red, red droplets, lasting a few frames.
- **Pickup / blessing:** pale blue-white soft burst with short streaks, small and quick, clearly a different "family" from combat effects.
- **Ritual / boss:** a glowing circle drawn on the floor with symbols, white bolts leaping from its points, everything else dimmed to purple.
- **Readability trick:** enemies have glowing yellow eyes on dark-red bodies, so they show through any amount of effects.

## 5. Scenery and the base

- **Everything has the same ink line as the characters.** Grass blades, logs, stones, huts: thick dark outline, flat fill, a few hatching strokes for texture (wood grain, straw, stone cracks). That shared line is why characters and world feel like one piece. This is the main thing our Sanctuary lacks: our props are soft-shaded with no line, our characters now have more shape, and the two don't match.
- **Ground is flat washes, not texture.** Two or three large, soft-edged patches (sage green, dusty maroon dirt where feet go), with small sparse marks: three-stroke grass ticks, tiny purple flowers, pale dashes. Lots of empty ground.
- **Walls of tall grass.** The edges of the base are dense rows of tall, dark-outlined blades, with rope-tied twig fences in front. They frame the space and sway.
- **Worn paths are colour, not paving.** A darker, warmer stain under the cooking area and between buildings.
- **Props are chunky and slightly wonky.** Nothing is straight: posts lean, roofs sag, planks are uneven. Things are tied with rope, patched, hand-made.
- **Shadows are dark blobs** (purple, see-through) directly under things. Tree shade is large soft purple shapes laid over the ground.
- **Small lights with warm glow.** Lanterns hang from forked branches; windows are lit yellow; fire has a flat orange shape with a grey smoke puff.
- **Cute/dark props:** a red eye painted on a sign and on a hut door, a golden idol of the hero, a flower-wreathed pole (Midsommar), bone piles, candles on mossy stone steps, a stone shrine with a red glyph. Dark symbols rendered in the same cheerful style.
- **Time of day changes the whole palette.** Night is a blue-purple wash over everything with red light sources kept bright.
- **Dungeon rooms are lit islands in darkness.** A warm, bright floor patch; beyond it the scenery falls to near-black silhouettes with only red glowing accents (windows in giant mushrooms, hanging lights); big dark foreground shapes frame the bottom corners. One strong hue per biome (orange-red, teal, purple). This is very close to our clearing-in-the-gloom, and shows how to make the gloom itself beautiful instead of a flat veil.

## 6. What this means for Lanternfox (proposals, nothing built yet)

**A. One line for everything (biggest single change).** Decide the outline question as yes: a thick, even, dark plum outline on characters, familiars, props, trees and gloom. Flat two-tone fills, ink ticks for texture. This answers "undecided: bold dark outlines" in the design doc and would fix the mismatch behind "quality has dropped".

**B. Familiars and Kit**
- Push heads bigger and bodies smaller; simplify legs to pegs.
- Eye swaps as the main expression system: half-lidded default, closed-arc happy, wide for alarm, glowing for ability use.
- One dark accent each (Kit's lantern is ours: make the lantern the "crown", with a little face or eye in its flame).
- Shadow familiars: keep the cute silhouette, add glowing eyes and dripping ink edges, so purifying them visibly removes the ink.
- Idle overlap (head, ears, tail a few frames apart); snappier turns; a one-frame squash smear on dashes and ability casts.

**C. Abilities (for the pending "more graphical impact" pass)**
- Rebuild each weapon effect from the same kit: solid white core shape + one essence colour + black ink, 3–5 frames, short ink aftermath.
- Give each essence a signature shape rather than a colour only: Bloom = petals/crescents, Glow = beams/rings, Thorn = spikes that stretch then squash, Spore = puffs that pop, Root = ground cracks that erupt.
- Gloom death = ink splat that breaks into curling strokes; purified gloom could leave a small flower where the ink lands (our twist: darkness out, life in).
- Evolutions get the ground-circle treatment: a drawn ring with symbols on first cast.
- Keep enemies readable with glowing eyes.

**D. Sanctuary**
- Redraw props in the inked, wonky, hand-tied style; fewer of them, bigger, with clear empty ground between.
- Ground as two or three flat washes with worn-path stains instead of stepping stones everywhere.
- Edge the clearing with tall swaying grass and silhouetted trees so the gloom boundary is a designed frame, with dark foreground shapes at the bottom corners.
- Cute/dark set dressing that is ours: lantern shrines with a single eye-like flame, moth and moon motifs, ribbon-wrapped pole at the Heart Tree, little offering bowls, gloom-stained stones that familiars have cleaned.
- Purple blob shadows under everything; warm point lights; a night wash.

**E. Order I would suggest**
1. A style test on one screen: Kit, one familiar, one shadow familiar, three props and a patch of ground in the new line, side by side with today's. Ben approves or adjusts before anything else is touched.
2. Ability effects kit (slash, hit/ink death, one spell per essence).
3. Characters and familiars across all views.
4. Sanctuary props and ground, area by area.
5. The gloom and night scenery.

## 7. Style test and Ben's notes (Dec 8, evening)

Test page: artifact "Lanternfox style test" (https://claude.ai/artifact/S2DyL3LsNMqVbYUy2x4LzG), source in `styletest/` (`new.js`, `page.html`; not part of the game build).

**First pass → Ben:** "not too bad… overall an improvement", but (1) the head floated too much, (2) the stone with a carved eye was far too close to Cult of the Lamb: avoid copying, (3) give it another pass with our own twist, (4) the original fox design is cute: lean back into it; he liked the twitching ears.

**Rules from that:**
- No eye symbols on objects (no eye glyphs, eye flames, eye crowns). No half-lidded white-oval eyes; keep our own dark shining eyes.
- Kit keeps the original fox design (four legs with dark socks, cheek fluff, ear tufts, whiskers, scarf, full brush, twitching ears). The new style adds the ink line and flat fills; it does not replace the design.
- Head and body bob together; a chest ruff joins them.

**Our own twists tried in the second pass:**
- **Lantern-lit ink:** every body is washed warm gold on the side facing the nearest lantern and cool violet away from it, line included.
- **Foxfire:** pale blue wisps drift up from Kit's tail tip.
- **Moth and moon motifs** in place of dark symbols: a wishing cairn (stacked stones, paper moon lantern, a moth, wish tags on a line).
- **Ink to flowers:** gloom bursts into ink, and a flower grows where it lands.

**Third pass (Dec 8, later).** Ben: looking better; give the fox a fox nose; let him walk around to feel the full animation. Kit now has a pointed cream muzzle with a dark nose at its tip. The test page is playable: drag to walk (or WASD/arrows), tap / Strike / Space to strike; Kit trots in diagonal pairs with a hop and a forward lean, the brush streams back, the scarf flutters harder, the lantern swings with the step, and turning flips like paper. A gloomling drifts toward Kit; striking it leaves ink and then a flower that stays. Side view only so far (front and back views not drawn in the new style yet).
