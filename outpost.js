"use strict";
/* THE CATS TAKE BACK THE IRON GATE. Once Iron Maw is beaten the cats move into his yard, and their camp grows with every chapter:
   after Chapter 1  a tent with a cat warming up beside it, a watch fire by the gate, and a lookout with a lantern up on the cliff
   after Chapter 2  banners on the arch, a half-built wall with a carpenter, and Tora's trading post, Maw's Forge, on the yard floor
   after Chapter 3  the wall finished and a flag on the cliff
   The tent, banners, flag and stall are drawn here in code until their pictures come (docs/CLAUDE_ORDER_OUTPOST_ART.md).
   Maw's Forge sells four things made from what Iron Maw left behind. They are kept with the rest of the shop (SAVE.own) and work in the story. */
const OP={tent:[2380,240],warm:[2462,252],fire:[2930,262],look:[2962,66],wall:[2712,238],carp:[2636,248],trader:[2330,604],stall:[2414,610],banners:[[3028,112],[3192,112]],flag:[3238,40]};
const opStage=()=>{const F=STORY.flags;return !F.ch1?0:F.ch3?3:F.ch2?2:1};
const opHere=s=>STORY.on&&STORY.room=="pass"&&opStage()>=s;
Object.assign(TALK,{
  op_warm:[["Kuro","Iron Maw kept this yard warm for years. Now the warmth is ours."],["Kuro","Hana's up on the cliff with the lantern. If anything comes up the road, she'll see it first."]],
  op_carp:[["Haru","One stone at a time. When it's done, nobody locks a cat in that cage again."]],
  op_trader:[["Tora","Iron Maw left a lot behind. Burnt iron, his coat, that key. Shame to waste it. Have a look."]]});
/* added after the room is built: the editor's list of hidden villagers goes by picture, and these pictures are hidden in the village */
function opCast(){const L=[],s=opStage();
  if(s>=1)L.push(N("warm",...OP.warm,"op_warm",{fl:-1,op:1}),N("lamp",...OP.look,null,{fl:-1,op:1}));
  if(s>=2)L.push(N("carp",...OP.carp,"op_carp",{fl:1,op:1}),N("cart",...OP.trader,null,{fl:1,forge:true,op:1}));return L}
stRoom=(f=>(r,at)=>{f(r,at);if(r!="pass"||!STORY.npcs)return;const L=opCast();STORY.npcs.push(...L);
  for(const n of L){const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,n,f:()=>stNpc(n)};Object.defineProperty(p,"x",{get:()=>SX+n.x,set(){}});Object.defineProperty(p,"y",{get:()=>SY+n.y,set(){}});props.push(p)}})(stRoom);
/* what the cat bumps into; each foot is out of the way until its stage comes */
const opFoot=(at,rx,ry,s,dy=0)=>{const o=[0,0,rx,ry];Object.defineProperties(o,{0:{get:()=>opHere(s)?at[0]:-1e7},1:{get:()=>opHere(s)?at[1]+dy:-1e7}});return o};
ROOMS.pass.solid.push(opFoot(OP.tent,92,22,1),opFoot(OP.fire,24,9,1),opFoot(OP.wall,44,9,2),opFoot(OP.stall,40,12,2));
/* ---------- the camp, drawn in code for now ---------- */
function opTent(x,y){shadow(x,y+4,96,.4);g.save();g.translate(x,y);g.scale(1.6,1.6);g.translate(-x,-y);
  g.fillStyle="#5c4532";g.beginPath();g.moveTo(x-60,y);g.lineTo(x,y-74);g.lineTo(x+60,y);g.closePath();g.fill();
  g.fillStyle="#8a6a48";g.beginPath();g.moveTo(x-60,y);g.lineTo(x,y-74);g.lineTo(x+14,y);g.closePath();g.fill();
  g.fillStyle="#1c1216";g.beginPath();g.moveTo(x-6,y);g.lineTo(x+4,y-44);g.lineTo(x+26,y);g.closePath();g.fill();
  g.fillStyle="#e8eef8";g.beginPath();g.moveTo(x-26,y-42);g.lineTo(x,y-74);g.lineTo(x+26,y-42);g.lineTo(x+14,y-46);g.lineTo(x,y-62);g.lineTo(x-14,y-46);g.closePath();g.fill();
  g.fillStyle="#3a2a20";g.fillRect(x-2,y-86,4,14);g.fillStyle="#a3262a";g.fillRect(x+2,y-86,14,8);g.restore()}
function opBanner(x,y){const s=Math.sin(time*1.7+x)*3;g.save();g.fillStyle="#2a1d18";g.fillRect(x-16,y-4,32,5);
  g.fillStyle="#8e1f24";g.beginPath();g.moveTo(x-13,y);g.lineTo(x+13,y);g.lineTo(x+13+s,y+70);g.lineTo(x+s,y+58);g.lineTo(x-13+s,y+70);g.closePath();g.fill();
  g.fillStyle="#e0b24a";const px=x+s*.5,py=y+30;g.beginPath();g.arc(px,py+3,5,0,TAU);g.fill();for(const[a,b]of[[-6,-5],[-2,-8],[2,-8],[6,-5]]){g.beginPath();g.arc(px+a,py+b,2.2,0,TAU);g.fill()}g.restore()}
function opFlag(x,y){g.save();g.fillStyle="#2a1d18";g.fillRect(x-2,y-96,4,98);g.fillStyle="#8e1f24";g.beginPath();g.moveTo(x+2,y-94);
  for(let i=0;i<=8;i++)g.lineTo(x+2+i*7,y-94+Math.sin(time*4+i*.8)*3*i/8);for(let i=8;i>=0;i--)g.lineTo(x+2+i*7,y-66+Math.sin(time*4+i*.8)*3*i/8);g.closePath();g.fill();
  g.fillStyle="#e0b24a";g.beginPath();g.arc(x+30,y-80+Math.sin(time*4+3)*1.5,5,0,TAU);g.fill();g.restore()}
function opStall(x,y){g.save();shadow(x,y+4,44,.4);g.fillStyle="#3a2a20";g.fillRect(x-40,y-70,5,70);g.fillRect(x+35,y-70,5,70);
  for(let i=0;i<6;i++){g.fillStyle=i%2?"#201417":"#d8762a";g.fillRect(x-46+i*16,y-80,16,14)}
  g.fillStyle="#211416";g.fillRect(x-38,y-28,76,30);g.fillStyle="#6b4a34";g.fillRect(x-36,y-28,72,10);g.fillStyle="#a8764a";g.fillRect(x-35,y-28,70,3);
  FORGE.forEach((z,i)=>icon(z.ic,x-27+i*18,y-34,20));g.restore()}
stProps=(f=>()=>{f();if(STORY.room!="pass")return;const q=(y,fn)=>{const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:fn};Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:()=>SY+y,set(){}});return p};
  props.push(q(OP.tent[1],()=>opHere(1)&&opTent(SX+OP.tent[0],SY+OP.tent[1])),q(OP.fire[1],()=>opHere(1)&&stFire(OP.fire)),
    q(OP.wall[1],()=>{if(!opHere(2))return;KIT.wall.draw(SX+OP.wall[0],SY+OP.wall[1]);if(opStage()>=3)KIT.wall.draw(SX+OP.wall[0]+84,SY+OP.wall[1])}),
    q(OP.stall[1],()=>opHere(2)&&opStall(SX+OP.stall[0],SY+OP.stall[1])),q(200,()=>{if(!opHere(2))return;for(const[x,y]of OP.banners)opBanner(SX+x,SY+y)}),q(OP.flag[1],()=>opHere(3)&&opFlag(SX+OP.flag[0],SY+OP.flag[1])))})(stProps);
lightPass=(f=>()=>{f();if(!opHere(1))return;const[x,y]=OP.fire;glow(SX+x,SY+y-14,150+Math.sin(time*7)*8,"#ff6a1f",.34);glow(SX+OP.warm[0],SY+OP.warm[1]-10,70,"#ff8a3a",.25);glow(SX+OP.look[0]+18,SY+OP.look[1]-70,60+Math.sin(time*5)*4,"#ffc070",.3)})(lightPass);
/* ---------- Maw's Forge ---------- */
const FORGE=[{id:"f_coat",cost:2400,n:"Ember Coat",d:"Burning ground can't hurt you any more.",ic:"shield"},
  {id:"f_bomb",cost:2700,n:"Ember Bombs",d:"Every fourth demon you defeat bursts into fire and burns the ones near it.",ic:"bomb"},
  {id:"f_trail",cost:3000,n:"Burnt Iron Charm",d:"Your dodge leaves a trail of fire that burns demons.",ic:"fire"},
  {id:"f_key",cost:3600,n:"Iron Key Edge",d:"Heavy slashes send a line of fire along the ground, like Iron Maw's cleaver.",ic:"ikey"}];
const FG={open:false,i:0,msg:"",ny:0,kills:0,lines:[]};
const fgOwn=id=>SAVE.own.includes(id),forgeOn=id=>STORY.on&&fgOwn(id);
const fgTrader=()=>STORY.room=="pass"&&STORY.npcs?.find(n=>n.forge);
function fgOpen(){if(!provReady()||!fgTrader())return;FG.open=true;FG.msg="";FG.ny=1;STORY.mode="provisions";STORY.near=null;if(!STORY.flags.op_met){STORY.flags.op_met=1;FG.open=false;STORY.mode="play";say("op_trader",()=>{FG.open=true;FG.ny=1;STORY.mode="provisions"})}}
function fgClose(){FG.open=false;STORY.mode="play";STORY.hold=true;STORY.near=null}
function fgBuy(){const z=FORGE[FG.i];if(fgOwn(z.id)){FG.msg="That one's already yours.";return false}if(SAVE.coins<z.cost){FG.msg="Not enough coins.";return false}
  SAVE.coins-=z.cost;SAVE.own.push(z.id);keep(true);FG.msg=z.n+" is yours.";SFX.coin();svWrite(true);return true}
SPOTS.pass.push({get x(){const n=fgTrader();return n?n.x+40:-1e5},get y(){const n=fgTrader();return n?n.y+30:-1e5},r:86,when:()=>opStage()>=2&&!!fgTrader(),name:"Trade at Maw's Forge",act:fgOpen});
stStep=(f=>dt=>{if(!FG.open)return f(dt);if(stIn.bkp){fgClose();return}const y=Math.abs(stIn.y)>.5?Math.sign(stIn.y):0;if(y&&y!=FG.ny){FG.i=(FG.i+y+FORGE.length)%FORGE.length;FG.msg="";tone(760+FG.i*60,.05,"square",.04)}FG.ny=y;if(stIn.okp||stIn.tp)fgBuy()})(stStep);
startStory=(f=>w=>{FG.open=false;FG.lines=[];return f(w)})(startStory);
endStory=(f=>()=>{FG.open=false;FG.lines=[];return f()})(endStory);
drawHUD=(f=>()=>{f();if(!STORY.on||!cats[0]||paused||STORY.talk||STORY.card)return;const n=fgTrader();
  if(STORY.mode=="play"&&n&&!AMBUSH&&Math.hypot(cats[0].x-SX-n.x,cats[0].y-SY-n.y)<480){const[mx,my]=stScreen(SX+n.x+40,SY+n.y-120);if(mx>95&&mx<W-95&&my>145&&my<H-80){nine("btn",mx-86,my-19,172,37,1);icon("fire",mx-64,my,24);txt("MAW'S FORGE",mx+10,my+5,15,"#ffd2a0")}}
  if(!FG.open)return;g.fillStyle="#100b17bd";g.fillRect(0,0,W,H);const X=W/2-300,Y=H/2-220;nine("panel",X,Y,600,440,2.3);
  txt("MAW'S FORGE",W/2,Y+58,32,"#ffb070");txt("Purse: "+SAVE.coins+" coins",W/2,Y+88,18,"#ffd98a");
  FORGE.forEach((z,i)=>{const y=Y+112+i*56,on=i==FG.i;if(on){g.fillStyle="#ffb07026";g.fillRect(X+30,y,540,50);g.strokeStyle="#ffb070";g.lineWidth=2;g.strokeRect(X+30,y,540,50)}
    icon(z.ic,X+60,y+25,36);txt(z.n,X+92,y+32,22,on?"#fff1d3":"#d8c6ad","left");txt(fgOwn(z.id)?"OWNED":z.cost+" coins",X+552,y+32,19,fgOwn(z.id)?"#78dfac":"#ffd98a","right")});
  txt(FORGE[FG.i].d,W/2,Y+354,18,"#e0cbb2");txt(FG.msg,W/2,Y+382,18,"#ffd98a");
  hintRow((pads().length?"Stick":"W/S")+" Choose    "+stKey()+" Buy    "+(pads().length?"[Circle]":TOUCH.on?"[Dodge]":"[G]")+" Close",W/2,Y+414,19)})(drawHUD);
/* ---------- what the four things do ---------- */
function fgCoat(k){return forgeOn("f_coat")&&!!k}
dropCoins=(f=>(d,by)=>{f(d,by);if(!forgeOn("f_bomb")||d.type=="puppet"||NET.role=="client")return;if(++FG.kills%4)return;
  SFX.boom();addShake(6);ring(d.x,d.y,120,"#ff8a1f",.4,8);burst(d.x,d.y-10,"#ff8a1f",22,320,{glow:true,life:.5,size:7});
  for(let i=0;i<7;i++){const a=i/7*TAU;fires.push({x:d.x+Math.cos(a)*40,y:d.y+Math.sin(a)*26,t:1.8,m:1.8,r:22})}
  for(const o of dogs)if(!o.dead&&o!==d&&Math.hypot(o.x-d.x,o.y-d.y)<130)o.fire=Math.max(o.fire||0,2.5)})(dropCoins);
startSlash=(f=>(k,kind="")=>{f(k,kind);if(kind=="h"&&forgeOn("f_key")&&NET.role!="client"&&cats.includes(k)){const a=k.atkA;FG.lines.push({x:k.x+Math.cos(a)*50,y:k.y+Math.sin(a)*36,a,q:0,n:0});floatText(k.x,k.y-110,"IRON KEY","#ffb070")}})(startSlash);
update=(f=>dt=>{f(dt);if(!STORY.on||state!="play"||paused)return;
  if(forgeOn("f_trail"))for(const k of cats){if(k.down||!(k.dash>0)){k.fgT=0;continue}k.fgT=(k.fgT||0)-dt;if(k.fgT<=0){k.fgT=.035;fires.push({x:k.x,y:k.y+4,t:1.3,m:1.3,r:18})}}
  for(const l of FG.lines){const v=520*dt;l.q+=v;l.n-=v;l.x+=Math.cos(l.a)*v;l.y+=Math.sin(l.a)*v*.9;if(l.q>420||!mwFree(l.x,l.y)){l.dead=true;continue}
    if(l.n<=0){l.n=26;fires.push({x:l.x,y:l.y,t:1.6,m:1.6,r:20});P({x:l.x,y:l.y-10,vy:-160,life:.4,size:10,col:"#ffd24a",glow:true});cracks.push({x:l.x,y:l.y,a:l.a+rnd(-.4,.4),L:24,t:2,m:2})}}
  FG.lines=FG.lines.filter(l=>!l.dead)})(update);
