#!/usr/bin/env python3
"""The deep woods around the joined maps, so the camera never looks into the void past a map's edge.
       python3 tools/wilds.py
Built only from the game's own pieces: the snow pines and bushes in assets/story/scenery.webp.
Writes two pictures into assets/story/connectors/ (2 world px to 1 art px, like every connector):
  wilds.webp       under everything: snow and a dense pine wood filling the whole box
  edge-wilds.webp  over the maps: the front trees whose crowns reach up across a map's lower edge.
                   Only trees that stand further down the screen than any floor they cover, so they are
                   always rightly in front of the cat.
Prints the boxes to paste into STREAM.paint / STREAM.patch in world_stream.js."""
import json, random, subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = Path(__file__).resolve().parent.parent
js = (R / "world_stream.js").read_text(encoding="utf-8")
src = js[js.index("const STREAM={"):js.index("const streamRegion=")]
S = json.loads(subprocess.check_output(["node", "-e", src + ";console.log(JSON.stringify({atlas:STREAM.atlas,roads:STREAM.roads}))"]))
st = (R / "story.js").read_text(encoding="utf-8")
def block(text, at):
    """the {...} that starts at text[at], braces matched"""
    n = 0
    for i in range(at, len(text)):
        n += {"{": 1, "}": -1}.get(text[i], 0)
        if n == 0: return text[at:i + 1]
rooms = block(st, st.index("const ROOMS={") + 12)
FLOOR = json.loads(subprocess.check_output(["node", "-e", st[st.index("const lanternCut="):st.index("const ROOMS={")] +
    "const ROOMS=" + rooms + ";console.log(JSON.stringify(Object.fromEntries(['village','stair'].map(r=>[r,[ROOMS[r].floor,...(ROOMS[r].more||[])]]))))"]))
X0, Y0, X1, Y1 = -760, -800, 4400, 2400          # the box, in world px (even numbers)
WARM = (2600, 1500)                               # past here (right of x, below y) Timberfall's autumn begins: no snow wood
SC = Image.open(R / "assets/story/scenery.webp").convert("RGBA")
PIECES = {"pine": (1, 1, 97, 155), "pineB": (100, 1, 87, 152), "pine2": (189, 1, 71, 80), "bush": (263, 1, 41, 35)}
def dim(im, f):
    a = np.asarray(im).astype(float); a[..., :3] *= f; return Image.fromarray(a.clip(0, 255).astype("uint8"), "RGBA")
spr = {k: SC.crop((x, y, x + w, y + h)) for k, (x, y, w, h) in PIECES.items()}
deep = {k: dim(v, .86) for k, v in spr.items()}      # the deep wood sits back a little behind the maps' own trees
rnd = random.Random(7)
W, H = (X1 - X0) // 2, (Y1 - Y0) // 2
# where the cat can stand, in art px of this box: maps' floors and the road ribbons
walk = Image.new("L", (W, H)); d = ImageDraw.Draw(walk)
for r, polys in FLOOR.items():
    a = S["atlas"][r]
    for p in polys: d.polygon([((a["x"] + x - X0) / 2, (a["y"] + y - Y0) / 2) for x, y in p], fill=255)
for road in S["roads"]:
    d.line([((x - X0) / 2, (y - Y0) / 2) for x, y in road["points"]], fill=255, width=road["width"])
walk = np.asarray(walk) > 0
maps = [((a["x"] - X0) // 2, (a["y"] - Y0) // 2, (a["x"] + a["w"] - X0) // 2, (a["y"] + a["h"] - Y0) // 2) for a in S["atlas"].values()]
warm = lambda x, y: x * 2 + X0 > WARM[0] and y * 2 + Y0 > WARM[1]
inside = lambda x, y: any(l <= x < r and t <= y < b for l, t, r, b in maps)
# the ground: shaded snow, a little uneven
g = np.random.default_rng(3)
n = Image.fromarray((g.random((H // 8 + 1, W // 8 + 1)) * 255).astype("uint8")).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
t = np.asarray(n).astype(float)[..., None] / 255
lo, hi = np.array([58, 70, 100]), np.array([96, 112, 150])
ground = Image.fromarray(np.dstack([(lo + (hi - lo) * t).astype("uint8"), np.full((H, W), 255, "uint8")]), "RGBA")
under = ground.copy(); over = Image.new("RGBA", (W, H))
# trees: a jittered grid, drawn back to front; the open mouth below the village's south gate stays a little clearing
vil = S["atlas"]["village"]
clear = lambda x, y: abs(x - (vil["x"] + 694 - X0) / 2) < 46 and (vil["y"] + 768 - Y0) / 2 <= y < (vil["y"] + 768 - Y0) / 2 + 60
trees = []
for j, y in enumerate(range(-40, H + 160, 30)):
    for x in range(-60 + (j % 2) * 22, W + 60, 44):
        X, Y = x + rnd.randint(-12, 12), y + rnd.randint(-8, 8)
        if inside(X, Y) or clear(X, Y) or warm(X, Y): continue
        k = rnd.choices(["pine", "pineB", "pine2", "bush"], [5, 5, 2, 1])[0]
        trees.append((Y, X, k, rnd.random() < .5))
trees.sort()
front = 0
for Y, X, k, flip in trees:
    s = (spr if any(not (X + 50 <= ml or X - 50 >= mr or Y + 40 <= mt or Y - 160 >= mb) for ml, mt, mr, mb in maps) else deep)[k]
    s = s.transpose(Image.FLIP_LEFT_RIGHT) if flip else s
    l, t = X - s.width // 2, Y - s.height + 4
    under.alpha_composite(s, (l, t)) if 0 <= l and 0 <= t and l + s.width <= W and t + s.height <= H else under.paste(s, (l, t), s)
    # over a map? then only if every floor under its crown lies further up the screen than its foot
    L, T, Rr, B = max(0, l), max(0, t), min(W, l + s.width), min(H, Y)
    if any(not (Rr <= ml or L >= mr or B <= mt or T >= mb) for ml, mt, mr, mb in maps):
        if not walk[T:min(H, Y + 36), L:Rr].any():      # nor where the cat, standing just below, would reach up into it
            over.paste(s, (l, t), s); front += 1
# nothing under the maps themselves (they are opaque), nor in the warm corner: smaller file
u = np.asarray(under).copy()
for l, t, r, b in maps: u[max(0, t):max(0, b), max(0, l):max(0, r), 3] = 0
u[(WARM[1] - Y0) // 2:, (WARM[0] - X0) // 2:, 3] = 0
under = Image.fromarray(u, "RGBA")
def save(im, name):
    bb = im.getbbox(); c = im.crop(bb); c.save(R / f"assets/story/connectors/{name}.webp", lossless=True)
    print(f'"{name}":{{x:{X0 + bb[0] * 2},y:{Y0 + bb[1] * 2},w:{c.width * 2},h:{c.height * 2}}}')
save(under, "wilds"); save(over, "edge-wilds"); print(len(trees), "trees,", front, "in front")
# the village's south gap: nothing lies down there, so the fence runs on across it, cut from the fence beside it.
# Only the fence's own pixels (posts, rails, the snow on the post tops), so the old path still shows through.
V = Image.open(R / "assets/story/village.webp").convert("RGBA")
src = np.asarray(V.crop((402, 352, 498, 384))).copy()
lum = src[..., :3].astype(float) @ [.3, .59, .11]
keep = lum < 62
post = keep[6:20].mean(0) > .8                      # columns that are a post all the way down
for y in range(0, 7): keep[y] |= post & (lum[y] > 62)  # the snow cap on each post top
keep[:3] &= post                                    # nothing else from the strip above the fence
src[..., 3] = np.where(keep, 255, 0)
fence = Image.fromarray(src, "RGBA"); a = S["atlas"]["village"]
fence.save(R / "assets/story/connectors/village-fence.webp", lossless=True)
print(f'"village-fence":{{x:{a["x"] + 297 * 2},y:{a["y"] + 352 * 2},w:{fence.width * 2},h:{fence.height * 2}}}')
