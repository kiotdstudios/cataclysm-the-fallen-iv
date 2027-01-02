"use strict";
/* THE STORM ORACLE IN THE THRONE HALL: the boss of Chapter Three (2027-01-02). How he fights is oracle.js; this is his entrance, the shut doors and what he leaves behind.
   Comes:  once every other dog of the hall has fallen and Shadow walks up the carpet. He steps out of a shaft of light before the throne. He speaks the first time only; after a fall he is straight down to business.
   Shut:   spears of light stand across the doors until one of the two has fallen.
   Leaves: Cloud's thunder stone, a heart (world_polish.js), coins. Flags: amb_oracle, tstone, orin (has spoken).
   Where he stands is his place in maps.js (pack "oracle"); move him in the map editor. Try him: ?try=throne&boss */
const HB={sc:null,t:0,go:false,wall:0},HBY=1716,hbFoe=()=>dogs.find(d=>isOr(d)&&!d.dead&&d.gp=="oracle"),hbFight=()=>{const d=inThrone()&&hbFoe();return !!d&&!d.nap},
hbPack=()=>(PACKS.throne||[]).find(p=>p.id=="oracle"),hbReady=F=>(PACKS.throne||[]).every(p=>p.id=="oracle"||F["amb_"+p.id]);
{const p=hbPack();if(p)p.when=()=>HB.go}
Object.assign(TALK,{
  or_in:[["Storm Oracle","Both my Marshals. I saw it yesterday, before you had climbed the stairs."],[S_,"Then you know how this ends."],["Storm Oracle","I know where you will stand. That is enough."],[S_,"Where's Cloud?"],["Storm Oracle","Behind me. Come, little shadow. Step into the light."]],
  or_stone:[["","The stone jumps in his paw like something with a heartbeat."],[S_,"He didn't see that one coming."],[S_,"Hold on, Cloud."]],
  or_seat:[["","Behind the seat the thunder stone goes warm, and leans towards the wall."],[S_,"Cloud?"],["","This is as far as the story goes for now."]]});
SPOTS.throne[0].act=()=>say(STORY.flags.tstone?"or_seat":"th_throne");
/* ---------- he steps out of the light ---------- */
const hbChord=()=>{for(const[f,w]of[[98,0],[196,120],[294,240],[392,360],[587,480]])setTimeout(()=>tone(f,1.5,"triangle",.05,4),w);noise(1.1,.05,2600)};
function hbStart(){const k=cats[0];orLoad();HB.sc={st:0,t:0,first:!STORY.flags.orin,d:null};STORY.mode="scene3";STORY.near=null;STORY.place=null;k.vx=k.vy=0;k.dash=0;k.rush=null;k.lk=0;tone(55,1.6,"sine",.09,-8);addShake(4)}
function hbStep(dt){const S=HB.sc,k=cats[0],p=hbPack(),f=p&&p.foes[0];if(!f)return hbEnd();S.t+=dt;const X=SX+f.x,Y=SY+f.y,T=S.first?1.5:.7,to=n=>{S.st=n;S.t=0};
  STORY.near=null;k.vx=k.vy=0;k.inv=Math.max(k.inv,1);const a=Math.atan2(Y-k.y,X-k.x);k.fx=Math.cos(a);k.fy=Math.sin(a);if(S.first)STORY.look={x:X,y:Y-(STORY.talk?10:90),z:S.st==2?1.5:1.3};
  if(S.st==0){/* the light gathers */const u=Math.min(1,S.t/T);if(Math.random()<dt*(16+50*u)){const q=rnd(0,TAU),r=rnd(90,230);P({x:X+Math.cos(q)*r,y:Y-70+Math.sin(q)*r*.7,vx:-Math.cos(q)*r*1.9,vy:-Math.sin(q)*r*1.3,life:.5,size:rnd(2,5),col:pick(["#fff",ORC,"#ffb52e"]),glow:true,drag:1})}
    if(S.t>=T){/* nobody stands where he lands */const q=Math.hypot(k.x-X,k.y-Y);if(q<150){for(let i=0;i<40&&Math.hypot(k.x-X,k.y-Y)<150;i++)if(stFree(k.x,k.y+5))k.y+=5;STORY.px=k.x;STORY.py=k.y}
      HB.go=true;const n=dogs.length;if(!AMB.on.has("oracle"))ambPlace(p);S.d=dogs[n]||hbFoe();hbChord();SFX.boom();addShake(16);for(let i=-2;i<3;i++)orFx("beam",X+i*64,Y+Math.abs(i)*10,2-Math.abs(i)*.35,.6);orFx("star",X,Y,2.4,.6);orFx("pop",X,Y-90,2,.5);orSpark(X,Y-90,50,520);ring(X,Y,300,ORG,.6,9);pulse(X,Y-80,760,ORC,.45);to(1)}return}
  if(S.st==1){if(S.t>(S.first?1.1:.5)){if(S.first){to(2);say("or_in",()=>{STORY.flags.orin=1;to(3)})}else to(3)}return}
  if(S.st==3&&S.t>.15)hbEnd()}
function hbEnd(){const d=HB.sc&&HB.sc.d;HB.sc=null;STORY.look=null;STORY.mode="play";if(d&&!d.dead){ambWake("oracle",d);HB.wall=0;SFX.boom();orChime();addShake(7)}}
stStep=(f=>dt=>{const S=HB.sc;if(S&&!STORY.talk)stIn.okp=false;f(dt);if(!inThrone()||paused)return;const F=STORY.flags,k=cats[0];
  if(S){if(STORY.mode=="scene3")hbStep(Math.min(dt,.05));return}
  HB.wall=clamp(HB.wall+(hbFight()?dt*1.7:-dt*2),0,1);if(F.amb_oracle||!hbPack())return;
  if(!HB.go&&hbReady(F)&&STORY.mode=="play"&&!STORY.talk&&!STORY.fadeTo&&!STORY.card&&!AMBUSH&&STORY.fade<.1&&!k.down&&(AMB.go<2.6)&&k.y-SY<1560)hbStart()})(stStep);
/* every way out of the fight puts the scene back to its beginning */
const hbClear=()=>{HB.go=false;HB.wall=0;if(HB.sc){HB.sc=null;STORY.look=null;if(STORY.mode=="scene3")STORY.mode="play"}};
ambWipe=(f=>()=>{f();hbClear()})(ambWipe);
stRoom=(f=>(r,at)=>{hbClear();if(r=="throne"||r=="divide")orLoad();f(r,at)})(stRoom);
/* he is tall and keeps his distance: the picture leans his way, so that his staff and his eyes are to be seen */
updateCam=(f=>(...a)=>{const k=cats[0],d=k&&STORY.on&&STORY.mode=="play"&&!STORY.look&&!STORY.talk&&inThrone()&&hbFoe(),e=.05,lk=d&&typeof TG!="undefined"?TG:{};
  HB.lx=lerp(HB.lx||0,d&&!d.nap?clamp((d.x-k.x)*.4,-190,190)-(lk.lx||0):0,e);HB.ly=lerp(HB.ly||0,d&&!d.nap?clamp((d.y-130-k.y)*.5,-170,40)-(lk.ly||0):0,e);
  if(!k||!(Math.abs(HB.lx)+Math.abs(HB.ly)>.5))return f(...a);k.x+=HB.lx;k.y+=HB.ly;const r=f(...a);k.x-=HB.lx;k.y-=HB.ly;return r})(updateCam);
/* ---------- the doors ---------- */
stFree=(f=>(x,y)=>f(x,y)&&!(HB.wall>0&&y>SY+HBY&&hbFight()))(stFree);
/* he does not go home while the doors are shut, and nobody is left outside them */
update=(f=>dt=>{const on=STORY.on&&state=="play"&&!paused&&hbFight();if(on){hbFoe().far=0;for(const k of cats)if(k.y>SY+HBY-4)k.y=SY+HBY-4}f(dt);if(!STORY.on||state!="play"||paused||!inThrone())return;
  /* the stone never fades, and comes to him when he is near */
  const F=STORY.flags,k=cats[0];if(!F.amb_oracle||F.tstone||!k)return;let p=drops.find(p=>p.t=="tstone"&&p.life>0);if(!p)drops.push(p=mkTs(SX+688,SY+700));p.life=1e6;if(!(p.hold>0)&&STORY.mode=="play"&&!k.down){const q=dist(p,k);if(q<110&&q>1){const v=Math.min(q,(120+(110-q)*4)*dt);p.x+=(k.x-p.x)/q*v;p.y+=(k.y-p.y)/q*v}}})(update);
function hbWall(){if(!inThrone()||HB.wall<=0)return[];const n=17,L=[];for(let i=0;i<n;i++){const x=SX+150+i*67.3,y=SY+HBY+14,u=clamp(HB.wall*2-Math.abs(i-8)/8,0,1);if(u<=0)continue;L.push({y,f:()=>{glow(x,y-30,84,ORG,.17*u);orArt("spear",(time*11+i*1.7)%5,x,y+6,1.15,0,u,63,116,i%2?1:-1,1.15*u*(1+.05*Math.sin(time*9+i)))}})}return L}
drawnBurns=(f=>()=>f().concat(hbWall()))(drawnBurns);
/* ---------- what he leaves: the thunder stone ---------- */
PW.tstone={col:"#ffd24a",n:"THUNDER STONE",ch:1};
const mkTs=(x,y)=>({x,y,t:"tstone",life:1e6,bob:0});
dropCoins=(f=>(d,by)=>{const mine=STORY.on&&isOr(d)&&d.gp=="oracle",die=OR.die,fx=OR.fx;f(d,by);if(!mine)return;
  /* his own lights are put out with the rest of his blows; his fall is not one of them */OR.die=die;OR.fx=fx;HB.go=false;for(let i=0;i<16;i++)drops.push(Object.assign(mkCoin(d.x+rnd(-80,80),d.y+rnd(-30,60),3)));if(!STORY.flags.tstone)drops.push(Object.assign(mkTs(d.x,Math.max(d.y+50,SY+600)),{hold:1.2}))})(dropCoins);
collect=(f=>(k,p)=>{if(p.t!="tstone")return f(k,p);STORY.flags.tstone=1;SFX.pick();SFX.perfect();tone(988,.6,"sine",.06,-180);tone(1480,.5,"triangle",.04,80);ring(p.x,p.y,130,"#ffd24a",.6,7);pulse(k.x,k.y,340,"#ffe27a",.4);burst(p.x,p.y-10,"#fff0a0",26,240,{glow:true,life:.8});
  callouts.push({s:"THUNDER STONE",sub:"It belongs to Cloud",col:"#ffe27a",t:2.6,m:2.6,o:Math.min(2,callouts.length)});svWrite();HB.say=2.4})(collect);
stStep=(f=>dt=>{f(dt);if(HB.say>0&&inThrone()&&STORY.mode=="play"&&!STORY.talk&&!AMBUSH&&!cats[0].down&&(HB.say-=dt)<=0)say("or_stone")})(stStep);
icon=(f=>(n,x,y,s,...a)=>{if(n!="tstone")return f(n,x,y,s,...a);const A=STONE.sky;if(!A.complete||!A.naturalWidth)return;g.save();g.imageSmoothingEnabled=false;g.translate(x,y);if(a[0])g.rotate(a[0]);const z=s/24*.42;g.drawImage(A,-32*z,-32*z,64*z,64*z);g.restore()})(icon);
/* ---------- his face beside his words, and the bars of the scene ---------- */
stPortrait=(f=>(who,n,x,y)=>{if(who!="Storm Oracle")return f(who,n,x,y);ringArt(x,y,112);const S=OB.idle_s;if(!S||!S.naturalWidth)return;g.save();g.beginPath();g.arc(x,y,40,0,TAU);g.clip();g.imageSmoothingEnabled=false;g.fillStyle="#3a2c5a";g.fillRect(x-50,y-50,100,100);g.drawImage(S,Math.floor(time*7)%8*256+62,18,108,108,x-42,y-44,86,86);g.restore()})(stPortrait);
drawHUD=(f=>()=>{const S=HB.sc;if(!S||!S.first||STORY.mode!="scene3"||STORY.talk)return f();const h=46*clamp(S.st==0?S.t*3:1,0,1);g.fillStyle="#05060f";g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)})(drawHUD);
/* the light gathering before the throne */
mwFloor=(f=>()=>{f();const S=HB.sc,p=S&&hbPack();if(!S||S.st||!p)return;const u=clamp(S.t/(S.first?1.5:.7),0,1),x=SX+p.foes[0].x,y=SY+p.foes[0].y;orArt("ring",time*16,x,y+8,(S.first?2.6:2.2)*(.4+.6*u),0,u,63,80);glow(x,y-20,90+120*u,ORC,.5*u)})(mwFloor);
/* ?try=throne&boss: the two Marshals are beaten already */
if(/[?&]boss\b/.test(location.search)&&MK.trying)stRoom=(f=>(r,at)=>{if(r=="throne")for(const p of PACKS.throne)if(p.id!="oracle")STORY.flags["amb_"+p.id]=1;f(r,at)})(stRoom);
