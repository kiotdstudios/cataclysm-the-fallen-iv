"use strict";
/* TREASURE CHESTS (owner, 2027-01-02): all the same small size; colour and design tell how rare one is. Pictures: assets/story/chests.webp, 64 px cells, closed above, open below (PixelLab).
     chest    common, plain wood          chestU  uncommon, green and bronze      chestR  rare, blue and silver, a moon on the lock
     chestE   epic, purple with crystals   chestL  legendary, red and gold with cat ears
   They stand in maps.js and can be put into any area with the map editor; what is opened stays open (flag ch_<id>). Everything to tune is in CHEST. */
const CHEST={chest:{n:"Common chest",i:0,coins:60,col:"#ffd24a",glow:0},chestU:{n:"Uncommon chest",i:1,coins:120,col:"#8fe08a",glow:0},chestR:{n:"Rare chest",i:2,coins:250,col:"#8fc4ff",glow:.22},chestE:{n:"Epic chest",i:3,coins:500,col:"#c78bff",glow:.38,hearts:1},chestL:{n:"Legendary chest",i:4,coins:1200,col:"#ffd24a",glow:.55,hearts:1}},CHZ=1.4;
STORY.img.chests=new Image();STORY.img.chests.src="assets/story/chests.webp";
const chIsOpen=o=>!!(STORY.on&&!window.EDITOR&&o&&STORY.flags["ch_"+o.id]);
{const c=(k,n,r,feet,o={})=>KIT[k]=cut(k,n,r,null,Object.assign({img:"chests",feet,low:10},o));
c("chest","Chest, common",[0,0,64,64],[[0,-10,32,11]]);c("chestU","Chest, uncommon",[64,0,64,64],[[0,-10,32,11]]);c("chestR","Chest, rare",[128,0,64,64],[[0,-10,32,11]]);c("chestE","Chest, epic",[192,0,64,64],[[0,-10,32,11]]);c("chestL","Chest, legendary",[256,0,64,64],[[0,-10,32,11]])}
for(const k in CHEST){const C=CHEST[k],K=KIT[k];K.w=70;K.h=72;K.solidAt=(dx,dy)=>Math.abs(dx)<32&&dy<4&&dy>-62;
  K.draw=(x,y,t,o)=>{const S=STORY.img.chests;if(!S.complete||!S.naturalWidth)return;const op=chIsOpen(o),z=64*CHZ,p=.75+.25*Math.sin(time*2.6+x);shadow(x,y-4,32,.3);
    if(C.glow&&!op)glow(x,y-30,(C.i==4?74:58)*p+10,C.col,C.glow*p);
    g.save();g.imageSmoothingEnabled=false;g.drawImage(S,C.i*64,op?64:0,64,64,Math.round(x-z/2),Math.round(y-z+4),z,z);g.restore();
    /* now and then a glint on the best two */
    if(C.i>2&&!op){const u=(time*.5+x*.013)%1;if(u<.35){const a=Math.sin(u/.35*Math.PI),q=Math.floor(time*.5+x*.013)%3;glow(x+[-20,18,2][q],y-[46,38,24][q],12*a,"#ffffff",.9*a)}}}}
/* every chest of the joined world, and those of a room behind a door */
const chAll=()=>{const L=[];for(const id in MK.data.rooms){const B=STREAM.paint[id]||STREAM.atlas[id];for(const o of MK.data.rooms[id].things||[])if(CHEST[o.k]&&(B||id===STORY.room))L.push({o,x:(B?B.x:0)+o.x,y:(B?B.y:0)+o.y})}return L};
const CH={L:[]};
function chUse(q){const o=q.o,C=CHEST[o.k],F=STORY.flags,k=cats[0];if(F["ch_"+o.id])return;F["ch_"+o.id]=1;const r=streamRegion(STORY.room)||{x:0,y:0},x=q.x-r.x+SX,y=q.y-r.y+SY,n=C.i;
  bank(C.coins);SFX.coin&&SFX.coin();SFX.perfect&&SFX.perfect();addShake(3+n*2);for(let i=0;i<=n;i++)tone(523*[1,1.26,1.5,2,2.52][i],.5+.15*i,"triangle",.045,10);
  floatText(x,y-86,"+"+C.coins,C.col,true);if(n)floatText(x,y-116,C.n.toUpperCase(),C.col);ring(x,y-20,90+n*24,C.col,.5,6);if(n>1)pulse(x,y-20,200+n*70,C.col,.3);if(n>3)flashA=Math.max(flashA,calm?.05:.16);
  for(let i=0;i<20+n*12;i++)P({x:x+rnd(-20,20),y:y-24,vx:rnd(-170,170)*(1+n*.12),vy:rnd(-330,-120)*(1+n*.1),grav:620,life:rnd(.6,1.1),size:rnd(4,7),col:pick(["#fff2c8",C.col,"#ffd24a"]),shape:"star",glow:true});
  if(C.hearts&&k.hp<k.mhp){k.hp=k.mhp;floatText(k.x,k.y-78,"All hearts full","#ff8a9a",true)}svWrite(true)}
const chSpots=r=>{for(let i=0;i<24;i++){const q=()=>CH.L[i],R=()=>streamRegion(r)||{x:0,y:0};(SPOTS[r]=SPOTS[r]||[]).push({get x(){return q()?q().x-R().x:-1e5},get y(){return q()?q().y-R().y:-1e5},r:78,get name(){return q()?"Open the chest":""},when:()=>!!q()&&!STORY.flags["ch_"+q().o.id],act:()=>chUse(q())})}};
for(const r in STREAM.atlas)chSpots(r);
stRoom=(f=>(r,at)=>{STORY.room=r;CH.L=chAll();f(r,at)})(stRoom);
