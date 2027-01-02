# Map guide: what went wrong with the joined-up world, how to fix it, how to do the next one

For Codex, and for anyone else who touches the map. Written 2026-12-30 after checking commits `b76d19d`, `c48a471`, `a6c377a` and `8027a0a` in the running game.

**The one rule:** the world must look like **one painting by one artist**. A player who can point at where a new piece starts has found a bug, even if every test passes.

**Status, 2027-01-01: the whole map was rebuilt.** The owner asked for one set of colours everywhere and for every building, tree and rock to be a piece he can move. Sections 1, 2 and 5 are history, kept as lessons. To work on the map, read this part and sections 3, 4 and 6.

### How the map is built now

- **The ground is bare.** `assets/story/connectors/ground.webp` is one painting of all the snow country, with nothing standing on it. `village`, `stair` and `pass.webp` are cut from it. `timber.webp` is Timberfall's bare ground. Past the edges the same ground goes on as a tile (`streamBase`).
- **Everything that stands is a piece in `maps.js`**: houses, fences, bridges, lanterns, every tree. The kinds are in `kit_snow.js` (made by a script), `map_things.js` and `timber.js`. **Never paint a tree, house or rock into a ground picture.**
- **A house brings its door** (`door` in `kit_snow.js`). A bridge draws its near rail in front of the cat and its boards under him (`deck`). Lanterns bring their light.
- **Bridges and rocks can be moved, but the ground cannot follow:** where the cat may walk is still the `floor` outline in the code. A bridge that is moved does not make the water there walkable.
- Trees of neighbouring maps are sorted in together (`streamStands`), so no crown is cut off at a map's edge.
- The opener uses `village_scene.webp` and `stair_scene.webp`, pictures of the finished places.

- **The falls** (`falls.js`, room `falls`): where the river leaves the snow. Its water is the last length of `ground_flow.webp`, drawn over the room's own picture. The trail (`falls-road`) branches off the river road.

### A new area, step by step

1. Paint the **ground only** in PixelLab, in the colours of its neighbour (section 4). Ask for no objects and no shadows of objects.
2. Paint the **pieces** on flat magenta `#ff00ff`, several to a sheet, not touching each other: "each one a complete free-standing object".
3. Cut them out, add them to the kit with a name and the ground they block, and place them in `maps.js`.
4. `python3 tools/map_check.py` must say PASS, then walk it in the game.

Sources and scripts: `tools/world_ground/` in the private repo. Don't run its `all.sh` over the owner's own edits, it puts every piece back.

## 1. What is good. Keep it.

- The streaming in `world_stream.js`. I walked all three roads in both directions with real key input: never stuck, no fade, no camera jump at the handover.
- The shared world coordinates, the story gates on the roads, and the minimap that shows the connected ground.
- The route (Timberfall is reached down the river from Frostfall). This is an art job. Don't redesign the route.

The mistake was calling it finished because the tests passed. `tests/world_stream.test.cjs` checks that the pictures exist, are over 10 kB and cover the path. It can't see what they look like.

## 2. What was wrong

| # | Where | Problem | Measured |
|---|---|---|---|
| 1 | River road into Timberfall | Bright orange ground runs into Timberfall's brown earth in a **straight vertical line**. The trees are a different kind too: spiky orange, not Timberfall's round crowns. | Colour step 79 (18 is the limit). Orange `#cf822f` against brown `#754e2e` |
| 2 | River road out of Frostfall | Snow is almost white next to blue evening snow. The river turns flat bright blue under the bridge and loses its foam and current lines. | Snow `#e5f0fa`, should be `#7a99bf` to `#9ab3cf`. River `#154b77`, should be `#49658d` |
| 3 | River road, mountain road | **Wrong pixel size.** Pictures were stretched to fit, so their pixels are bigger than the rest of the world. | 2.5x and 2.33x. Every map is exactly 2x |
| 4 | Iron road | A pale vertical band down the middle of the road. A pine by the gate is cut in half and mirrored. | Colour steps 22 and 32. Cuts inside the picture at art x = 266 and 409 |
| 5 | Mountain road | Dark green pines with no snow, next to Frostfall's snowy ones. Branches and trunks are cut off along the join. | Cuts at art x = 327 and y = 215. Steps 92 and 36 |
| 6 | Mountain road, river road | **Empty dark space on screen** while walking. The painting stops and there is nothing behind it. | Up to 37% of the screen on the mountain road, 20% on the river road |
| 7 | River road | **Invisible walls.** The painting shows a wide clearing, but the cat can only walk a thin strip through it. | About 44 px up and 44 px down |
| 8 | Start of Timberfall | **This one was wrong, and it was Claude's mistake.** The slowdown came from how it was measured. Timed properly, the game is about as fast with the roads as without. | About 11 to 14 ms with the roads, 13 without, when every frame is made to finish |
| 9 | Housekeeping | `timber-road.webp` is unused but shipped. README still says the third road is Iron Gate to Timberfall. No PNG masters were saved to the private repo. | |

**The cause behind 1, 2, 4 and 5:** each picture was made on its own from a description, then its edges were faded out. A fade can't hide a different colour, a different tree or a different pixel size. It only makes the join blurry.

## 3. The rules for map art

1. **2 world pixels per art pixel, always.** `w` = art width x 2, `h` = art height x 2. Never stretch a picture to fit a gap. If the gap is bigger than one picture, paint more pictures. `x` and `y` must be even numbers.
2. **Paint from the neighbour, never from words alone.** The real pixels of the finished map must be in the picture you send to PixelLab (section 4).
3. **Never re-colour the world to match a new piece.** Village, Frostfall, the pass and Timberfall are finished. The new piece matches them.
4. **Don't invent new kinds of things.** Pines, rocks, lanterns, crowns, stumps and paths must be the ones the map already has. Best of all, use the real pieces from the map editor (`KIT`: pines, rocks, `tfTree`, `tfStump`, `tfBush` and so on).
5. **No fades, no mirrored strips, no tiles pasted side by side.** A join goes along something natural: a cliff foot, a tree line, a river bank. Hide it with editor pieces standing on top.
6. **Never show empty space.** With the camera on the cat (1280 x 720), everything on screen must be painted, all along the road. That means 640 px to each side of the path and 360 px above and below it.
7. **What looks walkable is walkable.** Trace the ground outline from the finished painting, not a ribbon of fixed width.
8. **Light and weather match.** Everything in Frostfall is blue evening. No white daylight snow.
9. **Cats don't go in water.** New water needs to be a real wall, and it moves like the old water (`stair_flow` in the private repo's `STORY_MODE.md`).
10. **All art comes from PixelLab.** Code may lay out, crop and place pieces that were already painted. It may not draw new scenery.

### Colours to match

| | Main colours, taken from the finished maps |
|---|---|
| Frostfall snow | `#7a99bf` `#9ab3cf` `#8aa6c9` |
| Frostfall path | `#819aba` `#5d7aa0` `#a8b9cb` |
| Frostfall river | `#49658d` `#33496c` `#26324d`, pale foam lines |
| Frostfall pines | `#192c32` `#303b45` with snow `#6885ab` |
| Road to the iron gate | `#839ab2` `#7a90a9` `#95b0cb` |
| Timberfall earth | `#754e2e` `#93683d` `#8c6038` `#613c26` |
| Timberfall forest floor | `#1e1415` `#261817` `#2a1e18` |

## 4. How to paint a join with PixelLab

This is how the existing maps were made. Use **Edit image (Pro)** on a **688 x 384** canvas, which covers 1376 x 768 in the world.

1. **Build the canvas from real pixels.** Crop the finished map right up to its edge, at art size (no scaling), and put it on the canvas where it belongs. Leave **at least 160 art px** of real map on that side.
2. **If the gap has two sides, put both neighbours on the same canvas**, at their true positions. One picture then closes both ends.
3. **Fill the rest with flat magenta `#ff00ff`.** That is the part to paint. For a complicated shape, draw a rough layout there first (path, bank, cliff) in the colours above.
4. **Prompt for a continuation.** For example: *"Continue this exact map into the magenta area. Same pixel size, same outlines, same blue evening light, same snow-covered pines, same path stones, same river. The path leaves the left part at the same width and height and runs on. Don't change the finished part. No text, no characters, no border."*
5. **Put the real pixels back.** Paste the original crop over its own area. PixelLab always shifts it a little, and those shifts are the seam.
6. **Compare the new part with the crop.** If the average colour is off, correct the whole new part towards it, then compare again. If the *shapes* are off (wrong trees, wrong stones), throw it away and run it again.
7. **Longer than one picture?** Use the last 160 art px you just finished as the start of the next canvas. Never paint two pieces apart and push them together.
8. **Dress the join** with real `KIT` pieces.
9. **Save the PNG** in the private repo, make the `.webp` with `tools/webp.py`, and write down the prompt and the seed.

**Money:** tell the owner the price and wait for his yes **before** any PixelLab run that costs something. On the website a 688 x 384 Edit Pro run cost $0.15 on 2026-12-29. Check what the API charges. Never put the API key in a file, a commit, a log or a message.

## 5. The fixes, in order (all done)

Do one road at a time. Show the owner a screenshot of each before starting the next.

**A. Iron road (smallest, do it first to prove the method).** The gap is only 288 px, which is 144 art px. One canvas: Frostfall's real right edge on the left, the pass's real left edge on the right, magenta between. Continue the same path band and the cliff line. No pale band, no mirrored pine.

**B. River road, Frostfall half.** Start from Frostfall's real bottom edge. Snow, pines and river carry on in the same colours, with the river at the same width, dark, with foam lines. A waterfall is fine if it uses that water. Where the path has to open the tree line inside Frostfall's own map, make a small patch at 2x (see `STREAM.patch` below) and delete the `streamRiverMouth` fade.

**C. River road, Timberfall half.** Don't paint new autumn. Lay **Timberfall's own ground** westward: `tools/timber_east.py` in the private repo already builds new Timberfall ground from the painted original, at no cost (set the folder paths at the top; its outlines are in `tools/timber_east.json`). Then stand real `tfTree`, `tfBush`, `tfStump` and `tfLeaves` pieces on it. Snow gives way to autumn over **at least 600 px**: snow, then patchy snow on dark earth, then bare earth with a few leaves, then Timberfall. Its first Timberfall-coloured ground should start well before x = 3180, so no line can show there.

**D. Mountain road.** Repaint from the village's real top right corner and Frostfall's real top edge. Snowy Frostfall pines only. Keep the curve and the lanterns, they are good.

**E. Fill the empty space** round roads B, C and D to the distance in rule 6: Frostfall's dark tree line and cliffs in the snow, Timberfall's crowns in the autumn. Real editor pieces over a dark ground work, and cost nothing. If a spot can't be filled, stop the camera there instead.

**F. Walkable ground.** Replace the river road's `width: 40` ribbon with an outline traced from the finished painting. Rocks, trunks and water block, open ground doesn't.

**G. Speed.** Draw only the part of a road picture that is on screen. (Done, though the slowdown in row 8 was not real.)

**H. Tidy up.** Delete `timber-road.webp`, correct the README, save the masters.

`STREAM.patch` is optional and new: `patch:{"stair-south":{x,y,w,h}}`, with the picture in `assets/story/connectors/`. It is for a piece laid **over** a finished region where a road leaves it. Draw it straight after the region, with hard edges. `tools/map_check.py` already understands it.

## 6. Before you say it is done

1. `python3 tools/map_check.py` ends with **PASS**. It checks pixel size, cuts inside a picture, colour steps at every join, empty space and unused files. It passes today (it failed on 17 things before the fix). Don't raise its limits to get a pass.
2. Open `docs/map_check.png`, the whole world laid flat, and look at it at full size. The check can't recognise a wrong kind of tree. You can.
3. **Walk every road both ways in the real game** and take a screenshot every 300 px, plus one on every join. If you can find the join in the screenshot, it isn't finished.
4. Look at it on a phone-sized screen as well.
5. All of `tests/*.cjs` still pass.
6. Send the owner the screenshots and the list of what you changed. Say what isn't right yet. "The tests pass" is not a description of how it looks.

## 7. Working together

- `git pull` before you start and again before you push. More than one agent works on this repo.
- `maps.js` holds the **owner's own placements** from the map editor. Never reset, reorder or "clean" it.
- Don't change enemies, story text, names or balance in an art job.
- Later areas (the desert, the clouds and whatever comes next) follow sections 3, 4 and 6 from the first picture on.
- What has been decided is in `STORY_MODE.md` in the private repo. Anything marked **[Decided]** needs the owner's yes to change.

## Moved south on 2027-01-01
Timberfall, the falls and the divide road lie 640 world px further south than before (timber y 2200, falls y 2408), with new pine forest between. Pieces inside those maps keep their own coordinates.

## Lost kittens, mended houses, fishing, leaves
- `kittens.js`: places are in **world** coordinates (`at`). Flags `kt0..kt4` (1 following, 2 home) and `kthome` (houses mended, in the order of `KT_HOUSES`). `houseA2..houseD2, houseS2` are the mended pictures; moving a burnt house in the editor moves its mended one too.
- `falls.js`: fish sheets `fish2`, `splash2`, `fishcat`. `kick(dx,dy,v)` is the camera kick, not dust.
- `leaves.js`: only the look of hiding; the rule (`TF.hide`) is in `timber.js`.

## The long trail to the falls
The falls lie at y 3808. `falls-road` may have `wide` ellipses (clearings) beside its points. Sign, pot, shrine, chest and benches are pieces in `falls-road`; `trail.js` gives them their use wherever they are moved. `camp.webp` also holds the Iron Gate outpost's tent, stall, banners, flag, wall and the four Forge icons.

## Heaven's Divide (Chapter 3)

- Room `divide`, 6400 by 5600, in `heaven.js`. It is a city of the cat gods in the sky: landing, great bridge, gate, market, steps, kings' terrace, royal courtyard and palace, with gardens to the west and the temple of the dome to the east. The courtyard (centre 3200, 1218) is kept empty for the boss.
- `assets/story/divide.webp` is the ground only and is see-through where there is sky. The clouds under it are drawn by `clouds()` in `world_stream.js`. It loads when Timberfall is done (`hdLoad`), never from `STORY.img` at the start, because `STORY.ready()` waits for every picture in there.
- Every building, tree, lamp and statue is a piece (`kit_city.js`) and can be moved in the editor.
- The first visit plays a short camera flight once (flag `hdseen`). Test address: `?try=divide`.

## Things to do with the jump

- `jump_spots.js` holds them: gaps, floes you can land on, and ledges, all in world coordinates. Pieces: `crackIce`, `crackWood`, `crackStone` (only the plunge opens them), `stoneSnow`, `stoneMarble`, `stoneMoss` (a coin bag on top) and `pawSign`.
- Nothing on the main road needs a jump. Falling in costs half a heart and puts him back on the near side.
- Not built: a gap in the pass road (it would block the main way; the broken city bridge does that job) and ledges in Timberfall.

## Path grid

`ways()` in `reach.js` marks each thing in the way on the grid once. Do not go back to asking every square about every thing: in the city that took 17 seconds, and it now takes 0.1.

## Skybreak Canyon (between Timberfall and Heaven's Divide)

- The name is a proposal; it lives in one place, `CN.name` in `canyon.js` (and the editor's list in `mapkit.js`). It is the road `divide-road`, grown into an area of its own: 4600 by 7424, from the last autumn trees to the landing of the city. Heaven's Divide moved 5600 north for it (`STREAM.atlas.divide.y` is -8880).
- `area` on a road is an outline in world coordinates. Everything inside it can be walked, not only the ribbon of the road. Canyons are simply left out of it, and the rope bridges are narrow strips in it: **if a bridge is moved in the editor, the walkable strip does not move with it.**
- The ground is `connectors/divide-road.webp`, fetched once Chapter 2 is won (`late`). Every tree, rock, ruin and bridge is a piece (ids `cn#`).
- Rain and lightning grow with the height (`cnStorm`), falling leaves stop where the trees do (`cnLeaf`).
- No dogs in it yet.

## The western ledge and the Broken Ring (Skybreak Canyon)

- A second path leaves the road in the last of the forest, follows the cliff on the far west, crosses a rope bridge and ends in a ring: world 9584, -830, about 460 by 240 from the middle (`CNR` in `canyon.js`). It is kept empty for a mini boss. The ring can also be reached from the camp in the east.
- `divide-road` now starts at x 7700 (it was 8800) and is 5700 wide. Pieces ids `cw#`. Scripts: `west.py`, then `west_put.py`, `put_maps.js`.
- Rope bridges move: `brAt()` in `canyon.js` gives the push at any spot, and the cat is drawn with the same push. Any `ropeV` or `ropeH` piece under "divide-road" does it by itself.
