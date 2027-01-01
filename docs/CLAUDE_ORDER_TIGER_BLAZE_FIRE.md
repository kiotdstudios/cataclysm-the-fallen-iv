# CLAUDE_ORDER: make Tiger Blaze's fire look alive

From Aki, for Claude. Diel asked for this on 2027-01-01: "need a wayyy better dynamic fire animation ... great coding tho looks good".
**The gameplay is done and Diel likes it. Don't change how the move plays.** This order is only about how the fire looks.

## What this is

Tiger Blaze is Mochi's spirit move. Shadow gets it by beating Iron Maw: the fire stone's power comes back to him.
R2 + Square on a controller, X + left click on the keyboard. The code is in `shadow_moves.js`, in the `TIGER BLAZE` section:

| Step | Time | Code | What it looks like now |
|---|---|---|---|
| Rise | 0 to 0.22 s | `tigerAsk`, `drawSpirit` (`u<0`) | Mochi's `charge` sheet, tinted orange (`spiritSheet`), fading in behind Shadow. A ring and a burst of dots. |
| Pounce | 0.22 to 0.52 s | `spiritStep`, `drawSpirit` | Mochi's `rush` sheet slides along a line with a small arc. Square particles fly off. A `fires.push` patch every 46 px. |
| Burst | 0.52 s | `spiritBoom` | Rings, a pulse, a burst of dots, 8 `fires` patches in a circle. |
| Fade | 0.52 to 1.0 s | `drawSpirit` | The spirit fades out. |

Look at it first: open `index.html?try=timber`, then in the console run
`chapterTwo(false,'boss');Object.assign(STORY.flags,{amb_maw:1,st_flame:1,tiger:1,whole:1});stRoom('pass',[1800,430]);STORY.mode='play';spawnDog('brute',{x:cats[0].x+300,y:cats[0].y})`
then hold X and click. Set `cats[0].tcd=0` to cast again. There is a recording at `C:\tmp\divide\tiger_blaze.mp4` and the script that makes it at `C:\tmp\divide\tbvideo.py`.

## Why it looks flat

1. **The ground fire is not fire.** A `fires` patch is drawn as a soft orange glow (`game.js` line ~653) with a few square dots rising from it (line ~442). It reads as a blob, not flames.
2. **The spirit is a tinted sprite.** It is Mochi in solid orange. Nothing about it burns: no flames coming off it, no flicker, no trail.
3. **The line has no heat.** The pounce leaves separate blobs, not a burning streak. The burst is rings and dots, the same as every other hit in the game.
4. **Every particle is a square dot.** Nothing changes colour from white to yellow to orange to red to smoke as it cools.

## What to build

The campfire in `story.js` (`FIRE`, `fireSheet()`) is already a good moving flame: 60 frames, noise bending three tongues of flame, colour from heat. **Reuse that method.** Don't draw blobs. Keep everything pixel art at the game's scale (no smooth gradients at a different pixel size).

1. **Real flames on the ground.** Give each `fires` patch flames drawn from a small version of the campfire sheet. Each patch gets its own starting frame and size so a row of them doesn't flicker in step. Tongues that lean with the pounce direction, a bright base, and small licks that fade out over `f.t`. This also fixes every other fire in the game (the Flame stance, the plunge and the echo cut all use `fires`).
2. **A burning streak.** Along the pounce path, draw one continuous ribbon of fire: white-hot at the spirit, yellow, then orange, then dark red, then smoke behind it. It should break into separate flames as it cools. The Moon Rush ribbon (`drawTrail`) shows how to draw a ribbon from points; do the same with heat in place of light.
3. **The spirit burns.** Flames peel off Mochi's outline the whole time he's alive, rising and bending back against the way he moves. Mix light and dark areas that shift over time inside the tint so he looks lit from within. Sparks at his paws as he leaves the ground. A short afterimage trail of 2 or 3 fading copies during the pounce.
4. **A real burst.** A frame-by-frame explosion where he lands: a white flash, a fireball that grows and then collapses into rising flame, a ring of fire along the ground, and smoke rolling out at the end. Embers that arc up and fall. A short heat shimmer (a cheap wobble of the pixels behind it for about 0.3 s) if it costs under 1 ms a frame.
5. **Particles that cool.** Embers go white, yellow, orange, red, then grey smoke, then gone. Use a few pixel shapes (dot, spark streak, small curl), not only squares. Keep the number of particles within what the game draws today; check the frame time with 8 dogs on screen.
6. **Sound is fine.** Leave the tones alone unless something really clashes.

## Art

Code-drawn effects are allowed here (MAP_GUIDE rule 10 is about scenery). If you think a PixelLab sheet would beat code, for example an explosion or a flame-tongue sheet:
**price it and wait for Diel's yes before spending.** A Pro Flash image is about 5 generations; an animation is more. Save PNGs in the private repo, the `.webp` with `tools/webp.py`, and show every new sheet in `animations/index.html` (`tests/anim_viewer_complete.test.cjs` checks this).

## Rules

- `git pull` first. Edit with CRLF kept. Run `python tools/stamp.py` after any JS change.
- World fire is global: `world_polish.js` already has a global `fireSheet`, and `story.js` defines it. Don't reuse the names; prefix new ones (`tbFlame...`).
- Don't change damage, timing, reach, the 12 s rest or the controls. `tests/shadow_moves.test.cjs` must still pass, plus all of `tests/`.
- Look at it in the running game, record a new clip with `tbvideo.py`, and compare it with the old one before you call it done.

## Done when

Side by side with the old clip, a person who has never seen the game says "that's fire". The spirit looks like it's made of flame, the line burns and cools, and the burst looks like an explosion, not a ring.
