"use strict";
/* WHAT THE JUMP IS FOR (docs/CLAUDE_ORDER_JUMP_MAP.md).
   gaps    water or sky that only a jumping cat gets across: an area that counts as ground while he is in the air. Come down in it and he is back where he jumped from, half a heart poorer.
   pads    ground that no road leads to: ice floes, the far bank, a broken bridge's other half
   drops   a wall he can jump off, downwards only
   pieces  crackIce / crackWood / crackStone break under a plunge (heavy attack in the air) and hide something; stoneSnow / stoneMarble / stoneMoss carry a bag of coins that only
           a jump reaches. They are ordinary pieces in maps.js: put down more with the editor and they work. Flags: cr_<id>, jb_<id>.
   Gaps, pads and drops are in world coordinates. Pictures: jump.webp. */
const JP={gaps:[{x:2420,y:2770,w:240,h:170,n:"river"},{x:2262,y:4330,w:300,h:260,n:"river"},{x:7730+1500,y:-3280+1966,w:184,h:104,n:"sky"}],
  pads:[[2740,2856,118,40],[2544,2850,38,20],[2330,2850,112,52],[2428,4496,40,22],[2340,4440,36,20],[2230,4374,82,42]],
  floes:[[2544,2850,0],[2428,4496,1],[2340,4440,0]],
  drops:[{x:7730+1850,y:-3280+2316,w:1060,h:262},{x:7730+3490,y:-3280+2316,w:1060,h:262}],safe:null,L:[],t:0,fall:0};
{const i=STORY.img.jump=new Image();i.src="assets/story/jump.webp";const c=(k,n,r,o={})=>KIT[k]=cut(k,n,r,null,Object.assign({img:"jump",feet:[],low:10},o));
 c("crackIce","Thin ice (plunge)",[9,80,141,71],{flat:1,broke:[179,80,141,71]});c("crackWood","Rotten planks (plunge)",[350,86,140,65],{flat:1,broke:[520,86,140,65]});c("crackStone","Cracked floor (plunge)",[9,189,141,61],{flat:1,broke:[179,189,141,61]});
 c("stoneSnow","Jump stone, snow",[9,304,103,70],{feet:[[0,-22,86,26]],bag:1});c("stoneMarble","Jump stone, marble",[130,305,103,69],{feet:[[0,-22,86,26]],bag:1});c("stoneMoss","Jump stone, moss",[250,305,103,69],{feet:[[0,-22,86,26]],bag:1});c("pawSign","Paw sign: jump here",[504,305,53,67],{feet:[[0,-2,10,6]]});
 /* the cracked ones lie flat: in the game they are drawn under everybody, by jpFloor */
 for(const k of["crackIce","crackWood","crackStone"]){const d=KIT[k].draw;KIT[k].draw=(x,y,t,o)=>{if(window.EDITOR)d(x,y,t,o)}}}
const jpCut=(r,x,y,z=2,al=1)=>{const im=STORY.img.jump;if(!im?.complete||!im.naturalWidth)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.drawImage(im,...r,Math.round(x-r[2]*z/2),Math.round(y-r[3]*z/2),r[2]*z,r[3]*z);g.restore()};
const jpIn=(q,x,y)=>x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h,jpPad=(x,y)=>JP.pads.some(([a,b,c,d])=>((x-a)/c)**2+((y-b)/d)**2<1),jpAir=()=>cats.some(k=>k&&!k.down&&(k.jz||0)>0);
/* everything of the kind, wherever it stands on the joined map */
const jpAll=()=>{const L=[];for(const r in STREAM.atlas)for(const o of MK.data.rooms[r]?.things||[])if(KIT[o.k]?.bag||KIT[o.k]?.flat)L.push({o,x:STREAM.atlas[r].x+o.x,y:STREAM.atlas[r].y+o.y});for(const p of STREAM.roads){const A=STREAM.paint[p.id];for(const o of MK.data.rooms[p.id]?.things||[])if(KIT[o.k]?.bag||KIT[o.k]?.flat)L.push({o,x:A.x+o.x,y:A.y+o.y})}return L};
stFree=(f=>(x,y)=>{if(f(x,y))return true;if(!STORY.on||window.EDITOR)return false;const o=streamRegion(STORY.room);if(!o)return false;const wx=x-SX+o.x,wy=y-SY+o.y;if(jpPad(wx,wy))return !mtBlock(x-SX,y-SY);
  if(JP.fall>0)return JP.drops.some(q=>jpIn(q,wx,wy));return jpAir()&&(JP.gaps.some(q=>jpIn(q,wx,wy))||JP.drops.some(q=>jpIn(q,wx,wy)&&cats[0].vy>-20))})(stFree);
land=(f=>k=>{const hard=k.plg;f(k);if(!STORY.on||k!==cats[0]||window.EDITOR)return;const o=streamRegion(STORY.room);if(!o)return;const x=k.x-SX+o.x,y=k.y-SY+o.y;
  if(!jpPad(x,y)){const q=JP.gaps.find(q=>jpIn(q,x,y));if(q&&!stFree(k.x,k.y)){jpFall(k,q);return}if(JP.drops.some(q=>jpIn(q,x,y))&&!stFree(k.x,k.y)){JP.fall=1;return}}
  if(hard)for(const s of JP.L)if(KIT[s.o.k].flat&&!STORY.flags["cr_"+s.o.id]&&((x-s.x)/130)**2+((y-s.y+60)/80)**2<1)jpBreak(s,k)})(land);
/* into the water, or off the edge: a splash or a long second of nothing, and he is back */
function jpFall(k,q){const x=k.x,y=k.y,S=JP.safe||[k.x,k.y];if(q.n=="river"){fishSplash&&fishSplash(x-SX,y-SY,.9);floatText(x,y-70,"HSSS!","#cfe6ff",true);tone(760,.2,"sawtooth",.02,-420)}else{tone(520,.7,"sine",.05,-420);noise(.6,.03,500);for(let i=0;i<14;i++)P({x:x+rnd(-20,20),y,vx:rnd(-40,40),vy:rnd(40,200),life:rnd(.5,1),size:rnd(4,8),col:"#9fb0d0",shape:"q"})}
  k.hp=Math.max(.5,k.hp-.5);k.inv=1.2;k.vx=k.vy=0;k.dash=0;k.x=S[0];k.y=S[1];STORY.px=k.x;STORY.py=k.y;k.sq=.6;flashA=.3;floatText(k.x,k.y-60,"-½","#ff8a9a",true)}
function jpBreak(s,k){const F=STORY.flags,o=streamRegion(STORY.room),x=s.x-o.x+SX,y=s.y-o.y+SY-60,C={crackIce:["#dff2ff","#9fd0ee","#6fa8d0"],crackWood:["#a8764a","#6b4a34","#3a2a20"],crackStone:["#dfe3ee","#aab2c8","#6a7290"]}[s.o.k];F["cr_"+s.o.id]=1;addShake(9);noise(.3,.12,s.o.k=="crackIce"?3200:900);tone(s.o.k=="crackIce"?1600:150,.2,"triangle",.06,-500);
  for(let i=0;i<30;i++)P({x:x+rnd(-90,90),y:y+rnd(-30,30),vx:rnd(-200,200),vy:rnd(-380,-90),grav:760,life:rnd(.5,1),size:rnd(4,9),col:pick(C),shape:"q"});
  if(s.o.k=="crackIce"&&fishCount()<PROV.cap){F.fishStock=fishCount()+1;SFX.pick&&SFX.pick();setTimeout(()=>floatText(k.x,k.y-84,"+1 FISH, under the ice","#ffd98a",true),250)}else{bank(80);SFX.coin&&SFX.coin();setTimeout(()=>floatText(k.x,k.y-84,"+80","#ffe27a",true),250)}svWrite(true)}
stStep=(f=>dt=>{f(dt);if(!STORY.on||window.EDITOR||paused)return;const k=cats[0],o=streamRegion(STORY.room);if(!k||!o)return;const x=k.x-SX+o.x,y=k.y-SY+o.y,F=STORY.flags,air=(k.jz||0)>0;
  /* down a wall: he slides the rest of the way */if(JP.fall>0){if(JP.drops.some(q=>jpIn(q,x,y))){k.y+=720*dt;STORY.px=k.x;STORY.py=k.y;k.vx*=.9}else{JP.fall=0;k.sq=.6;addShake(3);burst(k.x,k.y+8,"#dfe3ee",12,170,{life:.35,size:5})}return}
  if(!air&&!k.down&&stFree(k.x,k.y))JP.safe=[k.x,k.y];
  /* a bag on a stone */if((k.jz||0)>34)for(const s of JP.L)if(KIT[s.o.k].bag&&!F["jb_"+s.o.id]&&Math.hypot(x-s.x,(y-s.y+20)*1.3)<132){F["jb_"+s.o.id]=1;bank(40);SFX.coin&&SFX.coin();SFX.pick&&SFX.pick();floatText(k.x,k.y-110,"+40","#ffe27a",true);burst(s.x-o.x+SX,s.y-o.y+SY-120,"#ffd24a",16,220,{glow:true,shape:"star"});svWrite(true)}
  if((JP.t-=dt)>0||STORY.talk||STORY.mode!="play"||AMBUSH&&!(MAW.line.length||shocks.length)||callouts.length)return;JP.t=.3;const key=pads().length?pb("j"):TOUCH.on?"Jump":"[Space]";
  if(!F.tip_jump0&&JP.gaps.some(q=>Math.hypot(x-clamp(x,q.x,q.x+q.w),y-clamp(y,q.y,q.y+q.h))<90)){F.tip_jump0=1;callouts.push({s:"JUMP",sub:key+"   Cross gaps, hop off ledges, reach what stands high.",col:"#bfe4ff",t:4,m:4,o:0})}
  else if(!F.tip_jump&&(MAW.line.length||shocks.length)){F.tip_jump=1;callouts.push({s:"JUMP IT",sub:key+"   What runs along the ground passes under you.",col:"#ffb070",t:2.6,m:2.6,o:0})}
  else if(!F.tip_plunge&&JP.L.some(s=>KIT[s.o.k].flat&&!F["cr_"+s.o.id]&&Math.hypot(x-s.x,y-s.y+60)<110)){F.tip_plunge=1;callouts.push({s:"PLUNGE",sub:key+", then "+(pads().length?pb("h"):TOUCH.on?"Heavy":"[Right click]")+" in the air. Something is under there.",col:"#dff2ff",t:4,m:4,o:0})}})(stStep);
/* floes, holes and cracked floors, under everybody; the bags above their stones */
function jpFloor(){const o=streamRegion(STORY.room);if(!o)return;const see=(x,y)=>Math.abs(x-cam.x)<W/2/cam.z+180&&Math.abs(y-cam.y)<H/2/cam.z+140;
  for(const[a,b,i]of JP.floes){const x=a-o.x+SX,y=b-o.y+SY;if(see(x,y))jpCut([[349,200,77,50],[440,199,83,51]][i],x,y+8+Math.sin(time*1.6+a)*2,1.3)}
  for(const s of JP.L)if(KIT[s.o.k].flat){const x=s.x-o.x+SX,y=s.y-o.y+SY-60;if(see(x,y))jpCut(STORY.flags["cr_"+s.o.id]?KIT[s.o.k].broke:{crackIce:[9,80,141,71],crackWood:[350,86,140,65],crackStone:[9,189,141,61]}[s.o.k],x,y)}}
stRoom=(f=>(r,at)=>{f(r,at);JP.fall=0;JP.safe=null;if(window.EDITOR||!streamRegion(r))return;JP.L=jpAll();const add=(y,fn)=>{const q={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:fn};Object.defineProperty(q,"x",{get:()=>-9999,set(){}});Object.defineProperty(q,"y",{get:y,set(){}});props.push(q)};add(()=>-4e4,jpFloor);
  for(const s of JP.L)if(KIT[s.o.k].bag)add(()=>s.y-streamRegion(STORY.room).y+SY+1,()=>{if(STORY.flags["jb_"+s.o.id])return;const o=streamRegion(STORY.room),x=s.x-o.x+SX,y=s.y-o.y+SY-126+Math.sin(time*2.4+s.x)*4;if(Math.abs(x-cam.x)>W/2/cam.z+100||Math.abs(y-cam.y)>H/2/cam.z+200)return;glow(x,y,44,"#ffd24a",.35);jpCut([627,192,50,58],x,y,1)})})(stRoom);
/* the far banks lie outside what the roads reach: the edge of the world gives way near a gap */
streamBounds=(f=>()=>{f();const o=streamRegion(STORY.room),k=cats[0];if(!o||!k)return;const x=k.x-SX+o.x,y=k.y-SY+o.y;for(const[a,b,c,d]of JP.pads)if(Math.abs(a-x)<900&&Math.abs(b-y)<700){AX0=Math.min(AX0,a-c-o.x+SX);AX1=Math.max(AX1,a+c-o.x+SX);AY0=Math.min(AY0,b-d-o.y+SY);AY1=Math.max(AY1,b+d-o.y+SY)}})(streamBounds);
/* and the camera goes along, over to the other side */
streamClamp=(f=>(C,a,b)=>{const o=streamRegion(STORY.room),k=cats[0];if(HVN.sc)return true;if(o&&k){const x=k.x-SX+o.x,y=k.y-SY+o.y;if(JP.pads.some(([a,b,c,d])=>Math.abs(x-a)<c+190&&Math.abs(y-b)<d+120))return true}return f(C,a,b)})(streamClamp);
