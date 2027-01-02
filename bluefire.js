"use strict";
/* THE BLUE BRAZIERS of Heaven's Divide burn. The bowl is the painted one with its still flame left off; the fire in it is the bonfire's own moving blaze (fireSheet, story.js)
   in the five blues of the painted flame, with licks that tear loose, embers, cold smoke and a light that breathes on the floor. Each one burns to its own beat. */
const BF={rim:51,sheet:null,C:[[.0,58,84,172],[.2,74,111,205],[.38,88,150,226],[.55,112,198,240],[.72,158,232,248],[.9,222,252,255]]};
/* the orange blaze turned blue: how hot a dot is (by how bright it was) picks its colour */
function blueSheet(){if(BF.sheet)return BF.sheet;const s=fireSheet(),[k,c]=mkc(s.width,s.height);c.drawImage(s,0,0);const m=c.getImageData(0,0,k.width,k.height),d=m.data;
  for(let i=0;i<d.length;i+=4)if(d[i+3]){const h=(d[i]*.35+d[i+1]*.45+d[i+2]*.2-40)/205;let q=BF.C[0];for(const a of BF.C)if(h>=a[0])q=a;d[i]=q[1];d[i+1]=q[2];d[i+2]=q[3];d[i+3]=Math.min(255,d[i+3]+30)}
  c.putImageData(m,0,0);return BF.sheet=k}
{const K=KIT.hdFire,old=K.draw,bowl=cut("hdFireBowl","Blue brazier",[677,1182+BF.rim,40,107-BF.rim],null,{img:"city",low:12});
 K.draw=(x,y,t,o)=>{const im=STORY.img.city;if(!im?.complete||!im.naturalWidth)return;const s=blueSheet(),n=o?(o.x*7+o.y*13)%97:0,T=time+n*.37,ry=y-(107-BF.rim)*2+8,
   fl=.5+.28*Math.sin(T*11)+.22*Math.sin(T*17.3+n),near=cam.z>.3;
  /* light on the floor and round the flame */
  if(near){g.save();g.translate(x,y+2);g.scale(1,.42);glow(0,0,150,"#3f8dff",.3+.12*fl);g.restore();glow(x,ry-34,104,"#4fa4ff",.26+.12*fl)}
  /* cold smoke behind the flame */
  if(near&&typeof vfx!="undefined")for(let i=0;i<4;i++){const u=(T*.19+i/4)%1;g.save();g.globalAlpha*=.45;vfx(6,x+u*u*38+Math.sin(T*.8+i*2)*5,ry-70-u*92,20+u*46,i+u*.8,.26*Math.sin(u*Math.PI));g.restore()}
  g.save();g.imageSmoothingEnabled=false;const{w,h,n:N,fps}=FIRE,fr=Math.floor(T*fps)%N,X=Math.round(x-w),hh=Math.round((h*2+2+8*Math.sin(T*3.1))/2)*2;
  /* a second blaze, mirrored and out of step, fills the bowl from rim to rim behind the first */
  const f2=(fr+27)%N,h2=Math.round(hh*.39)*2;g.globalAlpha*=.8;for(const sx of[-16,16])g.drawImage(s,(f2+(sx>0?11:0))%N*w,0,w,h,Math.round(x+sx)-32,Math.round(ry+10-h2),64,h2);g.globalAlpha/=.8;
  g.drawImage(s,fr*w,0,w,h,X,Math.round(ry+10-hh),w*2,hh);g.restore();
  bowl.draw(x,y,t,o);
  if(!near)return;
  /* the near lip of the bowl catches the light; licks and embers fly off the top */
  g.save();g.globalCompositeOperation="lighter";g.fillStyle="#58b4ff";g.globalAlpha=.12+.12*fl;g.fillRect(Math.round(x/2)*2-36,Math.round(ry),72,4);
  for(let i=0;i<12;i++){const r=.42+(i*37%12)/26,c=T*r+i*.37,u=c%1,m=Math.floor(c)*7+i+n,a=(m*53%17)/17-.5,e=u<.45&&i%3==0?4:2;g.globalAlpha=Math.min(1,(1-u)*1.7);g.fillStyle=u<.3?"#e2fcff":u<.65?"#7cd6ff":"#4a78e0";
    g.fillRect(Math.round((x+a*46+Math.sin(u*7+m)*10*u+u*u*24)/2)*2,Math.round((ry-16-u*(92+m*29%52))/2)*2,e,i%4==0&&u<.5?6:e)}
  g.restore()}}
