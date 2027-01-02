#!/usr/bin/env python3
"""Does the joined-up world look like ONE painting? Run it before every push that touches the map:
       python3 tools/map_check.py
Needs node and Pillow + numpy. Writes docs/map_check.png (the whole world, flat). LOOK AT IT. Ends with FAIL if anything is off.
It reads STREAM (atlas, roads, paint) out of world_stream.js, so there is nothing to keep in step by hand."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parent.parent
js = (R / "world_stream.js").read_text(encoding="utf-8")
src = js[js.index("const STREAM={"):js.index("const streamRegion=")]
S = json.loads(subprocess.check_output(["node", "-e", src + ";console.log(JSON.stringify({atlas:STREAM.atlas,roads:STREAM.roads,paint:Object.fromEntries(Object.entries(STREAM.paint).filter(([k,v])=>!v.of)),patch:STREAM.patch||{}}))"]))
A, P, O = S["atlas"], S["paint"], S["patch"]      # patch (optional): pieces laid OVER a region, e.g. where a road leaves it
JOIN, HALF, VOID = 18, 60, 2      # colour step allowed at a join; half the width looked at; % of the screen that may be empty
bad = []
def say(ok, t):
    print(("ok    " if ok else "FAIL  ") + t)
    if not ok: bad.append(t)
art = {k: Image.open(R / f"assets/story/{k}.webp").convert("RGBA") for k in A}
art.update({k: Image.open(R / f"assets/story/connectors/{k}.webp").convert("RGBA") for k in [*P, *O]})
box = {**A, **P, **O}
def cuts(d, m, ax):
    """lines where the picture jumps all along, while the lines beside them do not"""
    n = m.sum(ax); v = np.where(n > (120 if m.mean() > .95 else .25 * m.shape[ax]),   # a see-through picture: only lines that cross a good part of it
                                                                  (d * m).sum(ax) / np.maximum(n, 1), np.nan); out = []
    for i in range(10, len(v) - 10):
        near = np.r_[v[i - 7:i - 1], v[i + 2:i + 8]]
        if np.isfinite(v[i]) and np.isfinite(near).all() and v[i] > 2.1 * near.max(): out.append(i)
    return out
# 1. one art pixel is exactly 2 world pixels, on the same grid, everywhere
for k, b in box.items():
    s = (b["w"] / art[k].width, b["h"] / art[k].height)
    say(s == (2, 2), f"pixel size  {k}: {s[0]:.3f} x {s[1]:.3f} (must be 2 x 2)")
    say(b["x"] % 2 == 0 and b["y"] % 2 == 0, f"pixel grid  {k}: starts at {b['x']},{b['y']} (must be even)")
# 2. no straight cut inside a painting (tiles pasted side by side)
for k in [*P, *O]:
    a = np.asarray(art[k]).astype(float); rgb = a[..., :3]; op = a[..., 3] > 250
    for ax, name in ((1, "x"), (0, "y")):
        d = np.abs(np.diff(rgb, axis=ax)).mean(2); m = op[:, 1:] & op[:, :-1] if ax == 1 else op[1:] & op[:-1]
        cut = cuts(d, m, 1 - ax)
        say(not cut, f"cuts        {k}: " + (f"hard line at art {name} = {cut}" if cut else f"none across {name}"))
# the whole world, flat: roads first, regions over them, as the game does
x0, y0 = min(b["x"] for b in box.values()), min(b["y"] for b in box.values())
x1, y1 = max(b["x"] + b["w"] for b in box.values()), max(b["y"] + b["h"] for b in box.values())  + 800   # the tiles go on below the last picture
W = Image.new("RGBA", ((x1 - x0) // 2 + 1, (y1 - y0) // 2 + 1))
# past the pictures the snow or the forest floor goes on as a tile (streamBase in world_stream.js)
_t = lambda n: Image.open(R / f"assets/story/connectors/tile_{n}.webp").convert("RGBA")
def _fill(n, a, b, c, d):
    t = _t(n); m = np.asarray(t); ys = (np.arange(max(0, (b - y0) // 2), min(W.height, (d - y0) // 2)) + y0 // 2) % t.height; xs = (np.arange(max(0, (a - x0) // 2), min(W.width, (c - x0) // 2)) + x0 // 2) % t.width
    if len(xs) and len(ys): W.paste(Image.fromarray(m[ys][:, xs]), (max(0, (a - x0) // 2), max(0, (b - y0) // 2)))
_fill("snow", x0, y0, x1, y1); _fill("woods", 7780, 2040, x1, y1); _fill("woods", 1570, 4380, x1, y1)
for k in [*P, *A, *O]:
    b = box[k]; i = art[k].resize((round(b["w"] / 2), round(b["h"] / 2)), Image.NEAREST); W.alpha_composite(i, (int((b["x"] - x0) / 2), int((b["y"] - y0) / 2)))
w = np.asarray(W).astype(float)
Image.alpha_composite(Image.new("RGBA", W.size, (20, 24, 35, 255)), W).convert("RGB").save(R / "docs/map_check.png")
# 3. the ground is the same colour on both sides of a join, where the cat walks over it
for r in S["roads"]:
    if r["id"] not in P: continue      # part of the one ground picture: section 2 looks for cuts in it
    pts = r["points"]
    for reg in (r["a"], r["b"]):
        b = A[reg]; inside = lambda p: b["x"] <= p[0] < b["x"] + b["w"] and b["y"] <= p[1] < b["y"] + b["h"]
        for p, q in zip(pts, pts[1:]):
            if inside(p) == inside(q): continue
            ra = np.asarray(art[reg])[..., 3]; cx, cy = [int(np.clip((v_ - o_) / 2, 2, lim - 3)) for v_, o_, lim in ((p[0], b['x'], ra.shape[1]), (p[1], b['y'], ra.shape[0]))]
            if ra[cy - 2:cy + 3, cx - 2:cx + 3].max() < 10: continue      # the region's picture is see-through here: no join
            u = np.linspace(0, 1, 400); L = [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) for t in u]; i = next(i for i in range(399) if inside(L[i]) != inside(L[i + 1])); X, Y = (L[i][0] - x0) / 2, (L[i][1] - y0) / 2
            X, Y = int(X), int(Y); H = HALF // 2
            if abs(q[0] - p[0]) > abs(q[1] - p[1]): m, n = w[Y - H:Y + H, X - 42:X - 4], w[Y - H:Y + H, X + 4:X + 42]
            else: m, n = w[Y - 42:Y - 4, X - H:X + H], w[Y + 4:Y + 42, X - H:X + H]
            c, e = m[..., :3].reshape(-1, 3).mean(0), n[..., :3].reshape(-1, 3).mean(0); g = float(np.linalg.norm(c - e))
            say(g <= JOIN, f"join        {r['id']} | {reg}: colour step {g:.0f} (max {JOIN})  {c.astype(int).tolist()} -> {e.astype(int).tolist()}")
            break
# 4. nothing empty on screen anywhere along a road, with the camera on the cat (1280 x 720)
for r in S["roads"]:
    worst, at = 0, None
    for p, q in zip(r["points"], r["points"][1:]):
        for t in np.linspace(0, 1, 6):
            X, Y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t; l, o = int((X - 640 - x0) / 2), int((Y - 360 - y0) / 2)
            v = np.zeros((360, 640)); s = w[max(0, o):max(0, o + 360), max(0, l):max(0, l + 640), 3]; v[:s.shape[0], :s.shape[1]] = s; e = 100 * (v < 128).mean()
            if e > worst: worst, at = e, (int(X), int(Y))
    say(worst <= VOID, f"empty       {r['id']}: {worst:.0f}% of the screen is bare at {at} (max {VOID}%)")
# 4b. the same from where the cat stands inside a map: every corner of the village's and Frostfall's floors
st = (R / "story.js").read_text(encoding="utf-8")
def block(t, at):
    n = 0
    for i in range(at, len(t)):
        n += {"{": 1, "}": -1}.get(t[i], 0)
        if n == 0: return t[at:i + 1]
F = json.loads(subprocess.check_output(["node", "-e", st[st.index("const lanternCut="):st.index("const ROOMS={")] + "const ROOMS=" + block(st, st.index("const ROOMS={") + 12) +
    ";console.log(JSON.stringify(Object.fromEntries(['village','stair'].map(r=>[r,[ROOMS[r].floor,...(ROOMS[r].more||[])]]))))"]))
for reg, polys in F.items():
    worst, at = 0, None
    for X, Y in (q for p in polys for q in p):
        X, Y = X + A[reg]["x"], Y + A[reg]["y"]; l, o = int((X - 640 - x0) / 2), int((Y - 360 - y0) / 2)
        v = np.zeros((360, 640)); s = w[max(0, o):max(0, o + 360), max(0, l):max(0, l + 640), 3]; v[:s.shape[0], :s.shape[1]] = s; e = 100 * (v < 128).mean()
        if e > worst: worst, at = e, (int(X), int(Y))
    say(worst <= VOID, f"empty       {reg} floor: {worst:.0f}% of the screen is bare at {at} (max {VOID}%)")
# 4c. everything that stands is a piece the editor knows, and no list has two pieces with one id
kit = (R / "map_things.js").read_text(encoding="utf-8") + (R / "kit_snow.js").read_text(encoding="utf-8") + (R / "timber.js").read_text(encoding="utf-8") + (R / "kit_city.js").read_text(encoding="utf-8") + re.sub(r'c\("(\w+)"',r"\1:cut(",(R / "canyon.js").read_text(encoding="utf-8")) + re.sub(r'c\("(\w+)"',r"\1:cut(",(R / "trail.js").read_text(encoding="utf-8") + (R / "chests.js").read_text(encoding="utf-8")) + re.sub(r'c\("(\w+)"',r"\1:cut(",(R / "jump_spots.js").read_text(encoding="utf-8"))
M = json.loads(subprocess.check_output(["node", "-e", 'global.window=global;require("vm").runInThisContext(require("fs").readFileSync("maps.js","utf8"));console.log(JSON.stringify(MAPS.rooms))'], cwd=R))
for r, q in M.items():
    un = sorted({o["k"] for o in q["things"] if not re.search(r'(?<![\w])"?%s"?(?![\w])' % re.escape(o["k"]), kit)}); ids = [o["id"] for o in q["things"]]
    say(not un and len(ids) == len(set(ids)), f"pieces      {r}: {len(ids)} " + (f"unknown {un}" if un else "all movable"))
# 5. nothing left over
for f in sorted((R / "assets/story/connectors").glob("*")):
    if f.stem.endswith('_flow') and f.stem[:-5] in P: continue      # which pixels of a road are moving water
    if f.stem.startswith('tile_'): continue
    say(f.stem in P or f.stem in O, f"unused      {f.name}" if f.stem not in P and f.stem not in O else f"used        {f.name}")
print(f"\n{'FAIL: ' + str(len(bad)) + ' things to fix' if bad else 'PASS'}. Now open docs/map_check.png and look at it."); sys.exit(bool(bad))
