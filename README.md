# Katana Cats vs Zombie Dogs

Co-op (1-4 players) wave survival. Cozy cats with katanas, Demon Slayer style breathing techniques, hordes of zombie dogs. Art by PixelLab. Open `index.html` through any static server (e.g. `python -m http.server`).

## Modes
- **Story Mode**: Shadow wakes up in Ninemoon Village after the attack. The opening is playable, with more on the way.
- **Swarm Mode**: survive the demon waves with 1 to 4 players.

## Controls
| | Move | Attack | Dash |
|---|---|---|---|
| P1 | WASD | F | G |
| P2 | Arrows | / | . |
| P3-P4 / pads | Left stick | A / RB / RT (right stick aims) | B / X / LB / LT |

Press Attack on the menu to join. Space / Enter / Start (Options) begins. P, or Options / Start on a controller, pauses and resumes.

## Combat
- **Tap Attack**: 3-hit combo, each slash lunges forward with aim assist. The 3rd is a spin. Mash to chain.
- **Hold Attack**: charge a breathing technique, release to rush through dogs. A full charge is the Final Form.
- **Dash**: flash step with i-frames that cuts dogs it passes through. You can cancel it into a slash.
- **Parry**: if a dog touches you mid-slash, it is deflected and stunned.
- **Revive**: stand next to a downed cat for 2s.
- **Breathing styles**: Flame (P1), Water (P2), Moon (P3), Thunder (P4), each with its own slash particles.
- **Loot**: fish and scrolls always drop. Every power-up has to be bought in the shop before it can drop: triple wave, flame blade, giant blade, blast slash, thunder blade, ricochet wave, shield, frost wave, heart blade, slow clock. Until then, coins drop in their place.
- **Coins and shop**: every defeated demon drops coins (ghosts 3, brutes 5, the blind ronin 8, the warlord 30). Press B (Select on a controller) on the menu or after a fight to spend them on outfits, swords, power-up drops and charms. The purse is saved in the browser (`kc_shop`). Everything for sale and its price is at the top of `shop.js`.
- **Boss heart**: the Oni Warlord (every 5th wave) drops a horned heart. The cat that takes it gains one more heart for that fight, up to 8.
- **Slash animations**: `assets/slash_anim.png`, one row per style plus the claws, 17 frames each (sweep in, full, break up), drawn in `fx.js`.
- **Game over screen**: `over.js`. Results first, then Fight again, Choose cats or Shop.
- **Lighting**: a dynamic light map. Lanterns, slashes, waves, fire and lightning light the dojo, the room dims during techniques, and storms flash through the windows.
