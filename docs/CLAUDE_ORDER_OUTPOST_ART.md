# CLAUDE_ORDER: art for the cat outpost and Maw's Forge (Iron Gate)

From Aki, for Claude. Diel asked for this handoff on 2027-01-01.

## What this is

After Iron Maw is beaten, the cats move into his stone yard at the Iron Gate, and the camp grows with every chapter. The code is in `outpost.js` and already works in the game. But four pieces are **drawn in code as placeholders**, and MAP_GUIDE rule 10 says all scenery has to come from PixelLab. This order replaces them with real art and adds icons for the four new items.

Look at it first: open `index.html?try=timber`, then in the console run
`chapterTwo(false,'boss');Object.assign(STORY.flags,{ch1:1,ch2:1,amb_maw:1});stRoom('pass',[2440,330])`.
Add `STORY.flags.ch3=1` and `stRoom('pass',[2960,330])` to see the last stage.

| Stage | Flag | What shows |
|---|---|---|
| 1 | `ch1` | tent, a cat warming up by it (`warm`), a watch fire by the gate, a lookout with a lantern on the cliff (`lamp`) |
| 2 | `ch2` | red banners on the gate arch, half-built wall (`KIT.wall`), carpenter (`carp`), trader Tora (`cart`) with the Maw's Forge stall |
| 3 | `ch3` | the wall finished (right now it's two copies of the half wall), a flag on the cliff |

## The money rule (read this first)

Every PixelLab run that costs something needs Diel's yes **before** you spend it. Tell him the price first. An Edit Pro or create run is about 25 generations; he had 4,386 left on 2027-01-01. Never put the API key in a file, a commit, a log or a message.

Suggested budget: **one run for a prop sheet** (tent, banner, flag, stall, finished wall) plus **one run for the 4 icons**, so about 50 generations. Ask before each.

## The pieces

Match the Iron Gate painting (`assets/story/pass.webp`): the same snowy dark-stone palette, the same pixel size, top-down 3/4 view like `scenery.webp`. Red and gold for the cats' colours (placeholder red `#8e1f24`, gold `#e0b24a`). Transparent background, no baked-in shadow (the code draws shadows).

| Piece | Art size (px) | Now drawn by | Notes |
|---|---|---|---|
| Tent | about 96 x 80 | `opTent` | canvas A-frame tent, snow on top, a small red pennant on the pole, dark open flap facing the viewer |
| Banner | about 16 x 40 | `opBanner` | hangs from a short wooden rod, red cloth, gold paw print. One piece; the code places two. It sways, so keep the rod as a separate top row, or make 4 frames |
| Flag | about 36 x 52 | `opFlag` | pole plus a waving red flag with the gold paw. 4 to 6 frames if you can, otherwise one |
| Market stall | about 48 x 44 | `opStall` | wooden counter, striped orange and black awning, goods on the counter (burnt iron, a coat, bombs, a key) |
| Finished wall | about 84 x 30 | `KIT.wall` twice | the same style as `wall6` in `kit2.webp`, but finished and with a small banner slot |

Rules from MAP_GUIDE: **2 world px per art px**, `x` and `y` even, no fades, no mirrored strips, no pasted tiles.

## Wiring it in

1. Put the pieces on one sheet, `assets/story/outpost.png`. Run `python3 tools/webp.py`, then move the PNG master out of the public repo (masters are kept in the private repo only).
2. Load it with the others in `story.js` (`STORY_MORE` list) and cut each piece with `cut(...)` in `map_things.js`, so they are also real `KIT` pieces the editor can place.
3. In `outpost.js`, make `opTent`, `opBanner`, `opFlag` and `opStall` draw the cut pieces, and make stage 3 draw the finished wall instead of two half walls. Keep the positions in `OP` and the feet in `opFoot(...)` in step with the art.
4. Icons: the four Forge items use stand-in icons (`shield`, `bomb`, `fire`, `ikey`). Add four 48 x 48 icons to `assets/icons.webp`, or to the extra list in `shop.js` (`names` in `art()`). Name them `ecoat`, `ebomb`, `etrail`, `ekey`, then change `ic:` in `FORGE` in `outpost.js`.
5. `python3 tools/stamp.py`, `python3 tools/map_check.py` (must PASS), run all of `tests/*.cjs`, then look at all three stages in the running game and take screenshots.
6. `git pull` before you start and before you push. Leave `maps.js` alone.

## Don't change

- What the items do and what they cost (`FORGE` in `outpost.js`). Diel signs those off.
- The stage flags.
