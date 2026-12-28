# The game loads .webp pictures: the same pixels as the PNGs, at about a third of the size.
# Put new or changed art in assets/ as .png, then run this. It converts each PNG that is newer than its .webp and checks that every pixel matches.
# PNG masters are kept in the private repo only.
import os
import numpy as np
from PIL import Image
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets");n=0
for d,_,fs in os.walk(A):
    for f in fs:
        if not f.endswith(".png"):continue
        p=os.path.join(d,f);q=p[:-4]+".webp"
        if os.path.exists(q) and os.path.getmtime(q)>=os.path.getmtime(p):continue
        im=Image.open(p).convert("RGBA");exact="flow" in f  # stair_flow.png is data, so its hidden colours count too
        im.save(q,"WEBP",lossless=True,quality=75,method=4,exact=exact)
        a=np.array(im);b=np.array(Image.open(q).convert("RGBA"));same=(a==b).all(2)
        if not exact:same|=(a[...,3]==0)&(b[...,3]==0)
        assert same.all(),p
        n+=1
print(n,"converted")
