# CLAUDE_ORDER: give the jump something to do in the world

From Aki, for Claude. Diel approved this on 2027-01-01 ("you can do the rest").

## What this is

Shadow can jump now (`shadow_moves.js`): Cross on a controller, Space on the keyboard. It has PixelLab art (`assets/anim/black_jump.webp`).
The numbers: `SM.jv` 560 up, `SM.gr` 1650 gravity, about 90 px at the top, about 0.68 s in the air. While `k.jz > 30`, slams, rings, fire and
low shots pass under him (the `hurtCat` wrap); a dog's bite still reaches. In the air Square is an air cut (it holds him up, twice a jump)
and Triangle is a plunge (`plunge()`: a 2 damage slam where he lands, plus fire in Flame stance).

Right now the jump is only a combat move. This order makes the map use it. **Do not add dog leg sweeps.** Diel said no to those.

Look at it first: open `index.html?try=timber`, then in the console run
`chapterTwo(false,'boss');Object.assign(STORY.flags,{amb_maw:1,whole:1});stRoom('pass',[1800,430]);STORY.mode='play'`, then press Space.

## Rules that still apply

- `maps.js` is Diel's own editor work. Don't edit it. Put new data in a new file (for example `jump_spots.js`, loaded after `reach.js`) and load it from `index.html`, then run `python tools/stamp.py`.
- Read `MAP_GUIDE.md`. All new scenery comes from PixelLab (rule 10), 2 world px per art px (rule 1). Price every PixelLab run and wait for Diel's yes before spending.
- `python tools/map_check.py` must say PASS. Walk everything in the game before you call it done.

## What to build, in order

1. **Jump gaps.** A list of small rectangles where the ground mask says "not ground", but where a jumping cat can cross: while `k.jz > 30`, treat them as ground in the walk test (`onGnd` / `cliff` in `reach.js`). Landing inside one drops him back to the last safe spot with half a heart gone, the same way falling is handled elsewhere. Good first places: the ice floes at the Frostfall falls (stepping stones across the pool below the falls) and one cracked gap in the pass road. Each gap at most about 150 px wide, since that is what one jump covers at a run (check it: 0.68 s at run speed 420).
2. **Low ledges.** Cliff edges under about 40 px where a jump goes up and walking goes down. Mark them as one-way in the same new file. One or two in Timberfall, so the player can take a short cut back.
3. **Jump over shockwaves.** Iron Maw's slam and Red Hound's ground ring already pass under a jumping cat. Teach it: the first time each ring is fired in Story, show a callout: "JUMP IT", with the jump button from `pb("j")`. Once per save (a flag such as `F.tip_jump`).
4. **Plunge spots.** Cracked ice and rotten planks that only a plunge breaks (`plunge()` then `land()` with `k.plg` set). Under them: a hidden fish, a coin bag or a way down. One per area to start. The cracked piece is new art (one PixelLab sheet for all of them).
5. **High pick-ups.** A few coins or fish on top of stumps and rocks (the real `KIT` pieces: `tfStump`, rocks). Picked up only when `k.jz > 50` and the cat is over the piece. Draw them raised by the piece's height.
6. **The tutorial moment.** The first jump gap in Story shows the jump callout once: "JUMP", sub "Cross / Space. Cross gaps, hop ledges, jump rings." (`F.tip_jump0`).

## Tests

Add `tests/jump_spots.test.cjs`: every gap is within the size limit, no gap overlaps a door, a spawn or an NPC, and every plunge spot and high pick-up sits on real ground. Keep `tests/shadow_moves.test.cjs` passing.
