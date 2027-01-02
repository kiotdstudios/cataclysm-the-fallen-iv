# Cataclysm: The Fallen IV

Co-op (1-4 players) wave survival. Cozy cats with katanas, each with their own Blade Style, against hordes of demon hounds. Art by PixelLab. Open `index.html` through any static server (e.g. `python -m http.server`).

Every character's moves: https://kiotdstudios.github.io/cataclysm-the-fallen-iv/animations/

## Modes
- **Story Mode**: Shadow wakes up in the Shrine of Bastet, a mountain village, after the attack. The opening is playable, with more on the way.
- **Swarm Mode**: survive the demon waves with 1 to 4 players.

## Controls
The layout follows Black Myth: Wukong.

| | PlayStation | Xbox | Player 1 | Player 2 |
|---|---|---|---|---|
| Move | Left stick | Left stick | WASD | Arrows |
| Light attack | Square | X | Left click or F | / |
| Heavy attack (hold to charge) | Triangle | Y | Right click or Q | ' |
| Dodge | Circle | B | Space or G | . |
| Sprint | R1 or L3 | RB or LS | Shift | Right Shift |
| Spin | L2 | LT | V | ; |
| Lock on | R3 | RS | Middle click or T | L |
| Emote | L1 | LB | R | , |
| Talk, confirm | Cross | A | E | / |
| Pause | Options | Start | P | P |
| Full screen (or the corner button on the menus) | R1 while paused | RB while paused | Z | Z |
| Quit (while paused, press twice in Swarm) | Triangle | Y | Esc | Esc |
| Back to Story or Swarm from the cat menu | Circle | B | Esc | Esc |

The right stick aims, or picks another target while locked on. In menus Cross / A confirms and Circle / B goes back. Enter / Options begins a fight. C turns down the shake.

**PS5 browser** (or any browser with `?cursor`): the page never gets the controller there, so `cursor.js` plays the whole game with the cursor and Cross. The cat walks to the cursor, Cross attacks (hold for Heavy), Cross far from the cat dodges.

## Playtime
`playtime.js` reports how long the public game is really played and how far people get (no names, no cookies) to KIOTD's own server. It is silent in the editor, `?try`, `?playground`, `?opening`, `?noplaytime` and local copies. Open the game once with `?mine` to keep that browser's time apart as the maker's own.

## Combat
- **Tap Attack**: 3-hit combo, each slash lunges forward with aim assist. The 3rd is a spin. Mash to chain.
- **Heavy Attack**: one slow, wide cut for double damage.
- **Hold Heavy**: charge your cat's Blade Style, release to rush through the hounds. A full charge is the Final Form.
- **Spin**: cuts all around you and costs sprint energy.
- **Lock on**: face and strike one demon. When it falls, the lock moves to the next.
- **Dodge**: flash step with i-frames that cuts dogs it passes through. You can cancel it into a slash.
- **Parry**: if a dog touches you mid-slash, it is deflected and stunned.
- **Revive**: stand next to a downed cat for 2s.
- **Blade Styles**: every cat has its own, and the move gets stronger the longer you charge.
  - **Flame Style** (Mochi): Ember Swipe, Tiger Blaze, Wildfire Pounce
  - **Water Style** (Biscuit): River Cut, Whirling Tide, Endless Rain
  - **Moon Style** (Shadow): New Moon, Midnight Prowl, Moonlit Fang
  - **Storm Style** (Cloud): Spark Step, Static Cage, Nine-Tail Thunder
- **Loot**: fish and scrolls always drop. Every power-up has to be bought in the shop before it can drop: triple wave, flame blade, giant blade, blast slash, thunder blade, ricochet wave, shield, frost wave, heart blade, slow clock. Until then, coins drop in their place.
- **Coins and shop**: every defeated demon drops coins (ghosts 3, brutes 5, the blind ronin 8, Bone Breaker 10, Crimson Thread 12, the warlord 30). Press B (Select on a controller) on the menu or after a fight to spend them on outfits, swords, power-up drops and charms. The purse is saved in the browser (`kc_shop`). Everything for sale and its price is at the top of `shop.js`.
- **Boss heart**: the Oni Warlord (every 5th wave) drops a horned heart. The cat that takes it gains one more heart for that fight, up to 8.
- **Slash animations**: `assets/slash_anim.webp`, one row per style plus the claws, 17 frames each (sweep in, full, break up), drawn in `fx.js`.
- **Game over screen**: `over.js`. Results first, then Fight again, Choose cats or Shop.
- **Lighting**: a dynamic light map. Lanterns, slashes, waves, fire and lightning light the dojo, the room dims during techniques, and storms flash through the windows.
- **Pictures are `.webp`**: identical pixels, about a third of the size. Add art as `.png`, then run `python3 tools/webp.py`. `anim.js` decides what loads first (`first`, `story`, `swarm`, then outfits); the opener only waits for `first`.
- **Crimson Thread's effects**: `assets/thread_fx.webp` (PixelLab, 16 pictures of 64px), moved by `thread_fx.js`. `poodle.js` still decides what hurts and where.

### Story provisions and world travel
- **Satchel:** I (keyboard), D-pad Left (controller), Fish button (touch). Open outside combat; confirm to eat, back to close.
- **Quick heal:** H (keyboard), D-pad Down (controller), Fish button during combat (touch). Restores one heart from stored fish if Shadow is not mid-attack, dodging, or hurt.
- Timberfall's fishmonger (just southeast of the central campfire in the village in the trees, marked with a fish icon on the minimap) sells fish for 350 coins; carry up to 9. Timberfall fish pickups fill the satchel, while Chapter One's original tutorial meal still heals on contact.
- Boss heart increases persist in Story saves; Chapter cards return to gameplay.
- **Continuous overworld:** the village, Frostfall stair, Heaven’s Divide/pass and Timberfall share a world atlas (`world_stream.js`). Three physical, two-way trails respect the existing story gates. Crossing the midpoint streams the active region without a fade or a camera cut; world position, camera framing, momentum and zoom are retained. Neighboring paintings are drawn before the handoff, and the minimap shows their connected collision ground. Original indoor rooms still use doors; only the implemented outdoor regions are connected. Region-owned combat and NPC simulation still loads per region. The ground between the maps is painted from the maps' own pieces (see `MAP_GUIDE.md`).
- Regression: `node tests/world_stream.test.cjs` checks all six travel directions, original floor overlap, locked gates, bounds and camera/position/momentum invariance at the handoff.
- Story parry: wait for the white flash, then tap Light Attack once. In Warrior, the sword must have rested for 0.42 seconds and the hit must land within 0.30 seconds of the swing. Story difficulty grants 0.42 seconds, Legend 0.20. Red attacks must be dodged instead.

### Music
- Original WebAudio score in `score.js`: distinct themes for all seven Story rooms and four named boss types (Iron Maw, Red Hound, Oni Warlord and the Poodle). Local combat adds percussion and bass without replacing the regional melody. Boss activation crossfades to its own theme; each boss death plays a one-shot victory cue, then returns to the current area or combat track. Existing music volume controls still apply.
- Regression: `node tests/score.test.cjs` validates selection, motif data, scheduling, victory completion and deduplication.

### Continuous-world connector art

The ground of the whole snow country is one picture with nothing standing on it (`assets/story/connectors/ground.webp`). Houses, trees, rocks, bridges, fences and lanterns are all pieces in `maps.js`, and the map editor can move, copy, delete or add any of them. The three roads are parts of that ground, opened under their own names. How it is made is in `MAP_GUIDE.md`. The Try It Here button starts in the adjoining region on the real route. Enemies and pickups remain in their existing chapter maps.
