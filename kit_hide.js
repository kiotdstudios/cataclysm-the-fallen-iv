"use strict";
/* KITTENS HIDE. When a fight starts, a kitten following Shadow runs for cover: behind a rock, stump, log or barrel, into a bush or a leaf pile,
   or, with nothing close, it burrows into a snow drift (a leaf heap in the autumn woods). It jumps in, the snow or leaves fly, it trembles and peeks
   out now and then, and when the fight is over it pops back out and runs to catch up. Cover comes from the room's own things (MK.data.rooms[r].things). */
const KH={behind:new Set(["rock","rock2","boulder","stumpB","snowLog","logs","tfStump","tfStump2","tfLog","tfLog2","barrels","barrels2","cartA","cartB","well","pots"]),
  inside:new Set(["bush","bushes","tfBush","tfBush2","tfBush3","tfBush4","tfBush5","tfLeaves","juniper","grass"]),reach:420,calm:.9,piles:[]};
const khLeafy=()=>STORY.room=="timber"||STORY.room=="falls";
const khFight=()=>!!AMBUSH||dogs.some(d=>!d.dead&&!d.nap&&Math.hypot(d.x-cats[0].x,d.y-cats[0].y)<620);
const khDogD=(x,y)=>dogs.reduce((m,d)=>d.dead?m:Math.min(m,Math.hypot(d.x-x,d.y-y)),1e9);
/* in cat space (the space cats[0] and dogs live in) */
const khC=(x,y)=>{const o=streamRegion(STORY.room);return[x-o.x+SX,y-o.y+SY]},khCat=q=>khC(q.x,q.y),khWorld=(x,y)=>{const o=streamRegion(STORY.room);return[x-SX+o.x,y-SY+o.y]};
/* hiding places are kept in world coordinates, like the kittens themselves */
function khPick(q,taken){const [cx,cy]=khCat(q),kd=Math.min(khDogD(cx,cy),900),R=MK.data&&MK.data.rooms[STORY.room],L=(R&&R.things)||[];let best=null,bs=1e9;
  for(const t of L){const kind=KH.behind.has(t.k)?"behind":KH.inside.has(t.k)?"in":null;if(!kind||AWAY.has(t.id))continue;const n=taken[t.id]||0;if(n>=2)continue;
    const tx=SX+t.x,ty=SY+t.y,d=Math.hypot(tx-cx,ty-cy);if(d>KH.reach||!khPath(cx,cy,tx,ty-9))continue;const dd=khDogD(tx,ty),s=d+900*Math.max(0,1-dd/380)+2*Math.max(0,kd-dd);if(s<bs){bs=s;best={t,kind,n}}}
  if(best){taken[best.t.id]=best.n+1;const K=KIT[best.t.k]||{w:90,h:70},tx=SX+best.t.x,nd=dogs.filter(d=>!d.dead).sort((a,b)=>Math.abs(a.x-tx)-Math.abs(b.x-tx))[0],away=nd?(nd.x>tx?-1:1):(cx<tx?-1:1),
    /* he hugs the far edge of the thing, on the side away from the dogs: the rock covers his front half from them, the player still sees him tremble and peek round it */
    sx=best.kind=="behind"?away*((K.w||90)*.5-6+(best.n==1?30:0)):best.n?away*22:0;const [wx,wy]=khWorld(SX+best.t.x+sx,SY+best.t.y-(best.kind=="behind"?9:5));return{kind:best.kind,k:best.t.k,id:best.t.id,x:wx,y:wy,lean:sx?-away:0}}
  /* nothing to hide behind: dig in, a little way from the nearest dog */
  let ax=-1,ay=0,nd=null,m=1e9;for(const d of dogs)if(!d.dead){const e=Math.hypot(d.x-cx,d.y-cy);if(e<m){m=e;nd=d}}
  if(nd){ax=cx-nd.x;ay=cy-nd.y;const l=Math.hypot(ax,ay)||1;ax/=l;ay/=l}else{ax=-(cats[0].fx||1);ay=0}
  /* each kitten digs his own drift: skip a spot another kitten has already dug into */
  const dug=KT.L.filter(o=>o!==q&&o.hd&&o.hd.kind=="pile").map(o=>khC(o.hd.x,o.hd.y));
  let px=cx,py=cy;dig:for(const r of[110,170,230])for(const a of[0,.6,-.6,1.2,-1.2,Math.PI]){const c=Math.cos(a),s=Math.sin(a),ux=ax*c-ay*s,uy=ax*s+ay*c,x=cx+ux*r+rnd(-14,14),y=cy+uy*r*.64+rnd(-8,8);
    if(dug.every(([u,v])=>Math.hypot(u-x,(v-y)*1.6)>72)&&khPath(cx,cy,x,y)){px=x;py=y;break dig}}
  const [wx,wy]=khWorld(px,py);return{kind:"pile",mat:khLeafy()?"leaf":"snow",x:wx,y:wy}}
function khBurst(x,y,mat,n,v){const C=mat=="leaf"?["#c8402a","#e07a2c","#f0b040","#8a2a20","#d85a24"]:["#ffffff","#eef4fb","#dfe8f3","#c9d7e8"];
  for(let i=0;i<n;i++){const a=rnd(-Math.PI,0);P({x:x+rnd(-18,18),y:y-rnd(0,16),vx:Math.cos(a)*rnd(40,v),vy:Math.sin(a)*rnd(60,v*1.15),grav:mat=="leaf"?240:420,life:rnd(.35,.8),size:rnd(3,mat=="leaf"?6:5),col:pick(C),shape:mat=="leaf"?"q":"c",drag:.93})}
  noise(.16,.035,mat=="leaf"?2100:3200)}
/* the spot must be floor, and so must the way there: no running up a cliff to a rock on its ledge */
const khFloor=(x,y)=>{const R=ROOMS[STORY.room];x-=SX;y-=SY;return!!R&&(inPoly(R.floor,x,y)||!!(R.more&&R.more.some(p=>inPoly(p,x,y))))};
const khPath=(ax,ay,bx,by)=>{for(let i=1;i<=10;i++){const u=i/10;if(!khFloor(lerp(ax,bx,u),lerp(ay,by,u)))return false}return true};
const khMat=h=>h.mat||(khLeafy()||/^tf/.test(h.k||"")?"leaf":"snow");
ktStep=(f=>dt=>{const live=STORY.mode=="play"&&!KT.sc,was=KT.L.map(q=>q.hd?[q.x,q.y,q.fl]:null);f(dt);if(!live||!cats[0])return;
  const fight=khFight(),taken={};for(const q of KT.L)if(q.hd&&q.hd.id)taken[q.hd.id]=(taken[q.hd.id]||0)+1;
  KT.L.forEach((q,i)=>{if(q.s!=1){q.hd=null;return}if(was[i]){q.x=was[i][0];q.y=was[i][1];q.fl=was[i][2]}const h=q.hd;
    if(!h){if(!fight)return;const s=khPick(q,taken);q.hd={...s,st:"run",t:0,calm:0,tp:{},ph:rnd(0,9)};return}
    h.t+=dt;h.calm=fight?0:h.calm+dt;const [cx,cy]=khCat(q),[hx,hy]=khC(h.x,h.y);
    if(h.st=="run"){const dx=hx-cx,dy=hy-cy,d=Math.hypot(dx,dy);if(Math.abs(dx)>3)q.fl=dx>0?1:-1;
      if(d<46||h.t>3.2){h.st="jump";h.t=0;h.sx=q.x;h.sy=q.y}else{const v=Math.min(d,380*dt);const [wx,wy]=khWorld(cx+dx/d*v,cy+dy/d*v);q.x=wx;q.y=wy;q.mv=.12}return}
    if(h.st=="jump"){const p=Math.min(1,h.t/.42);q.x=lerp(h.sx,h.x,p);q.y=lerp(h.sy,h.y,p);
      if(p>=1){h.st="in";h.t=0;const m=khMat(h);khBurst(hx,hy-(h.kind=="behind"?4:8),m,h.kind=="behind"?7:16,h.kind=="behind"?120:230);if(h.kind=="pile")KH.piles.push({x:h.x,y:h.y,mat:m,a:1,grow:0,q,tp:{}})}return}
    if(h.st=="in"){if(h.kind!="behind"&&Math.random()<dt*.35)khBurst(hx,hy-14,khMat(h),2,60);if(h.calm>KH.calm){h.st="out";h.t=0;const m=khMat(h);khBurst(hx,hy-8,m,h.kind=="behind"?6:14,260);q.fl=cats[0].x>hx?1:-1;const pl=KH.piles.find(p=>p.q===q);if(pl)khLeave(pl)}return}
    if(h.st=="out"){const p=Math.min(1,h.t/.4);q.x=h.x+q.fl*34*p;q.y=h.y+6*p;if(p>=1){q.hd=null;q.mv=.12}}});
  for(const p of KH.piles){p.grow=Math.min(1,p.grow+dt*5);if(!p.q)p.a-=dt/4}KH.piles=KH.piles.filter(p=>p.a>0)})(ktStep);
stRoom=(f=>(...a)=>{const r=f(...a);KH.piles=[];for(const q of KT.L)q.hd=null;return r})(stRoom);
/* an empty pile stays where it was dug and melts, drawn in the room's depth order */
function khLeave(pl){pl.q=null;const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:()=>{if(pl.a>0&&KH.piles.includes(pl)){const [x,y]=khC(pl.x,pl.y);khPileDraw(pl,x,y)}}};Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:()=>khC(pl.x,pl.y)[1],set(){}});props.push(p)}
function khPileDraw(p,x,y){const z=(.35+.65*p.grow)*(1+.04*Math.sin(time*(p.q?20:3)+x)),a=Math.min(1,p.a*1.5);g.save();g.globalAlpha*=a;g.translate(Math.round(x),Math.round(y));g.scale(z,z*(p.q?1:.6+.4*p.a));
  {const E=(ex,ey,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(ex,ey,rx,ry,0,0,TAU);g.fill()};const l=p.mat=="leaf";
    E(0,3,38,10,"rgba(40,55,80,.28)");E(0,-5,34,15,l?"#9a3a1c":"#c3d1e2");E(-15,-9,16,12,l?"#c8502a":"#dfe8f3");E(14,-11,17,13,l?"#d8682a":"#e6eef7");E(0,-17,15,11,l?"#e88a30":"#f2f7fc");
    E(-6,-23,7,4,l?"#f0b040":"#ffffff");E(12,-18,6,3,l?"#f0b040":"#ffffff");E(-20,-12,5,3,l?"#f0b040":"#ffffff");g.fillStyle=l?"#7a2416":"#a9bbd2";g.fillRect(-30,0,60,3);
    /* a leaf heap gets loose leaves lying on top, fixed per pile so they do not flicker */
    if(l){p.lv=p.lv||Array.from({length:14},()=>[rnd(-30,30),rnd(-24,-2),pick(["#f0b040","#c8402a","#8a2a20","#e07a2c"])]);for(const [u,v,c]of p.lv){g.fillStyle=c;g.fillRect(u-2,v-1,4,3)}}}
  g.restore()}
/* a pile or bush hides him; a peek lifts his ears and eyes out for a moment */
const khPeek=h=>{const u=(time+h.ph)%3.3;return u<.25?u/.25:u<1.3?1:u<1.55?1-(u-1.3)/.25:0};
ktShow=(f=>q=>{const h=q.hd;if(!h||h.st=="run")return f(q);const o=streamRegion(STORY.room);if(!o)return;const x=q.x-o.x+SX,y=q.y-o.y+SY;
  if(h.st=="jump"){const p=Math.min(1,h.t/.42);ktDraw(q.i,7,x,y,KZ*(1-.12*Math.max(0,p-.7)/.3),q.fl,Math.sin(p*Math.PI)*46+(1-p)*4);return}
  if(h.st=="out"){const p=Math.min(1,h.t/.4);ktDraw(q.i,7,x,y,KZ,q.fl,Math.sin(p*Math.PI)*40);return}
  const pk=khPeek(h),shake=Math.sin(time*31+h.ph)*.8*(1-pk);
  if(h.kind=="pile"){const sink=30-pk*16;g.save();g.beginPath();g.rect(x-60,y-200,120,200-16);g.clip();g.translate(0,sink);ktDraw(q.i,pk>.5?2:0,x+shake,y,KZ,q.fl,0);g.restore();
    const pl=KH.piles.find(p=>p.q===q);if(pl)khPileDraw(pl,x,y);if(pk<.3&&(time+h.ph)%2.4<2.25)for(const s of[-1,1])glow(x+s*6+q.fl*3,y-24,10,"#ffe2a0",.35);return}
  /* behind a rock or in a bush: the thing in front (drawn later, it sits lower on screen) covers him */
  const fl=h.lean||q.fl;ktDraw(q.i,pk>.5?2:(time*1.4+q.i)%2|0,x+shake+(h.lean?h.lean*pk*12:0),y+(1-pk)*(h.lean?4:12),KZ*(.92+.08*pk),fl,0)})(ktShow);
