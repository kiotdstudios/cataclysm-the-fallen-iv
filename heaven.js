"use strict";
/* HEAVEN'S DIVIDE, Chapter 3: a giant city of the old cats, built on the peaks above the clouds. A road climbs to it out of Timberfall once Red Hound is beaten.
   From south to north: the heath, the great bridge, the gate, the market streets (gardens in the west, the temple of the dome in the east, each over its own bridge),
   the Walk of Kings, and the palace with the royal courtyard, which is the boss's ground. The old watch stands beyond a broken bridge and takes a jump.
   divide.webp is the ground alone, see-through where there is only sky: the sea of clouds under it is drawn here and drifts. Buildings, trees and lamps are pieces (kit_city.js, maps.js).
   Made by tools/world_ground/c3_city.py and c3_kit.py (private repo). The Storm Marshals stand guard here (marshal.js, placed in maps.js). */
ROOMS.divide={"w":6400,"h":5600,"floor":[[2400,792],[4000,792],[4000,1644],[2400,1644]],"more":[[[2924,1630],[3476,1630],[3476,1890],[2924,1890]],[[1836,1890],[4564,1890],[4564,2320],[1836,2320]],[[2924,2300],[3476,2300],[3476,2570],[2924,2570]],[[1272,2570],[5128,2570],[5128,3896],[1272,3896]],[[2432,3880],[3968,3880],[3968,4320],[2432,4320]],[[3080,4300],[3320,4300],[3320,5000],[3080,5000]],[[3056,5040],[3112,4996],[3332,4996],[3400,5040],[3372,5084],[3112,5092]],[[3224,5602],[3227,5484],[3183,5391],[3093,5333],[2989,5291],[2959,5266],[2969,5263],[3059,5226],[3136,5168],[3191,5109],[3121,5043],[3072,5096],[3013,5142],[2911,5185],[2865,5286],[2939,5373],[3051,5419],[3113,5457],[3133,5500],[3128,5598]],[[472,2752],[912,2752],[912,3576],[472,3576]],[[900,3380],[1280,3380],[1280,3484],[900,3484]],[[5492,2752],[6248,2752],[6248,3576],[5492,3576]],[[5120,3380],[5500,3380],[5500,3484],[5120,3484]],[[752,1632],[1348,1632],[1348,2056],[752,2056]],[[1336,1980],[1524,1980],[1524,2060],[1336,2060]],[[1660,1980],[1850,1980],[1850,2060],[1660,2060]]],"solid":[],"front":[],"doors":[],"spawn":[3200,4240],"fires":[],"lamps":[],"dark":0.16,"snow":0,"chap":"Chapter 3","back":"#0b1022"};
CAST.divide=()=>[];
const HVN={t:6,flash:0,bolt:null,rain:[],bell:0},inHeaven=()=>STORY.on&&STORY.room==="divide";
/* the picture is big: it is fetched when he gets near, not at the start of the game */
const hdLoad=()=>{if(!STORY.img.divide){const i=STORY.img.divide=new Image();i.src="assets/story/divide.webp?v=2"/* new number whenever the picture changes, so nobody sees the old ground */;/* unpacked ahead of time, so the first look at the city does not stutter */i.decode?.().catch(()=>{})}};if(window.EDITOR||/try=divide/.test(location.search))hdLoad();
Object.assign(TALK,{
  hd_door:[["","The doors of the palace are three cats high and shut. Something on the other side breathes, slowly, like a storm a long way off."],[S_,"Cloud's in there."],["","The lightning over the arch flickers, as if it had heard him."]],
  hd_king:[["","A king of the old cats. The name on the stone has been scratched out by something with very large claws."]],
  hd_temple:[["","The temple is lit inside. Hundreds of little candles, and every one of them has burned down to the same height."]],
  hd_stall:[["","The fruit is fresh. The fish is on ice. There is nobody to pay."],[S_,"They left in the middle of a day."]],
  hd_fount:[["","Cold, clean rainwater. He drinks without letting it touch his whiskers."]],
  hd_throne:[["","A throne, left out in a garden. Somebody liked to sit here and not be king for a while."]],
  hd_watch:[["","The sky stones hum when he holds a paw near them. From up here you can see every roof in the city, and not one thread of smoke."]]});
const hdPiece=(k,n=0)=>MK.data.rooms.divide.things.filter(o=>o.k===k&&o.id[0]==="d"&&o.x>0)[n];
/* what there is to do follows the pieces wherever the editor puts them */
const hdSpot=(k,n,dx,dy,r,name,act)=>({get x(){const o=hdPiece(k,n);return o?o.x+dx:-1e5},get y(){const o=hdPiece(k,n);return o?o.y+dy:-1e5},r,name,act});
function hdStrike(x,y,big){HVN.flash=big?1:.6;HVN.t=rnd(7,15);setTimeout(()=>{noise(1.6,big?.16:.07,130);noise(.5,big?.1:.04,500);tone(44,1.4,"sine",big?.12:.05,-14)},big?60:rnd(300,1300));if(x!=null){addShake(big?12:4);ring(x,y,220,"#bfe4ff",.6,8);for(let i=0;i<26;i++)P({x:x+rnd(-20,20),y:y-rnd(0,30),vx:rnd(-260,260),vy:rnd(-320,-60),grav:420,life:rnd(.4,.9),size:rnd(3,6),col:pick(["#dff2ff","#8fd0ff","#5fa8ff"]),glow:true,shape:"star"})}}
SPOTS.divide=[hdSpot("hdPalace",0,0,60,110,"Listen at the doors",()=>say("hd_door")),
  hdSpot("hdKing",0,0,40,150,"Read the stone",()=>say("hd_king")),hdSpot("hdKing",1,0,40,150,"Read the stone",()=>say("hd_king")),
  hdSpot("hdStallA",0,0,40,80,"Look at the stall",()=>say("hd_stall")),hdSpot("hdStallB",1,0,40,80,"Look at the stall",()=>say("hd_stall")),
  ...[0,1,2].map(i=>hdSpot("hdFount",i,0,44,110,"Drink",()=>say("hd_fount",()=>{const k=cats[0];if(k.hp<k.mhp){k.hp=k.mhp;floatText(k.x,k.y-78,"All hearts full","#ffd98a",true);SFX.pick&&SFX.pick();ring(k.x,k.y,80,"#bfe4ff",.4,5)}svWrite(true)}))),
  {x:2935*2,y:1610*2+40,r:110,name:"Look inside",act:()=>say("hd_temple")},
  {x:260*2,y:1420*2+44,r:80,name:"Look",act:()=>say("hd_throne")},
  hdSpot("hdCryst",0,0,36,90,"Touch the sky stones",()=>say("hd_watch",()=>{const F=STORY.flags;if(F.hdsky)return;F.hdsky=1;bank(250);const k=cats[0];SFX.coin&&SFX.coin();floatText(k.x,k.y-80,"+250","#ffe27a",true);ring(k.x,k.y-10,160,"#8fdcff",.7,7);svWrite(true)})),
  {x:3084*2,y:1470*2+40,r:96,name:"Ring the bell",act:()=>{const x=SX+3084*2,y=SY+1470*2;HVN.bell=1;for(const[i,f]of[196,392,587,784].entries())tone(f,3.2-i*.5,"sine",.09/(i+1),-4);setTimeout(()=>hvClear()<.55&&hdStrike(SX+3200,SY+1200,true),1500);ring(x,y-330,420,"#ffd98a",1,9);addShake(3);
    if(!STORY.flags.hdbell){STORY.flags.hdbell=1;setTimeout(()=>{if(inHeaven()&&!STORY.talk)say([["","The bell rolls out over the roofs. For a moment the whole city holds its breath."],["",STORY.flags.ch3?"Nothing answers. It is a good sort of quiet.":"Then, from the palace, something answers."]],()=>svWrite(true))},2600)}}},
  ...[0,1].map(i=>hdSpot("hdGong",i,0,36,80,"Strike the gong",()=>{const o=hdPiece("hdGong",i);tone(98,2.6,"sine",.12,-8);tone(147,2,"triangle",.05,-6);noise(.5,.04,900);ring(SX+o.x,SY+o.y-80,260,"#ffd98a",.8,7);addShake(4)}))];
/* ---------- the storm ---------- */
const HVNZ=[["The great bridge",3000,4340,3400,5000],["The Gate of Heaven's Divide",2400,3900,4000,4330],["The market of paws",1270,2570,5130,3890],["The hanging gardens",470,2750,920,3580],["The temple of the dome",5490,2750,6250,3580],["The Walk of Kings",1830,1890,4570,2330],["The old watch",750,1630,1350,2060],["The royal courtyard",2400,790,4000,1640]];
stStep=(f=>dt=>{f(dt);if(!STORY.on)return;if(STORY.flags.ch2&&(STORY.room==="timber"||STORY.room==="divide"))hdLoad();if(!inHeaven()||paused)return;
  HVN.t-=dt*(1-hvClear());if(HVN.t<0&&hvClear()<.55){const far=Math.random()<.7;hdStrike(null,null,!far&&!STORY.talk&&cnStorm()>.9)}
  const k=cats[0],x=k.x-SX,y=k.y-SY;if(STORY.mode==="play"&&!STORY.talk&&!STORY.fadeTo)for(const z of HVNZ)if(x>z[1]&&x<z[3]&&y>z[2]&&y<z[4]&&!STORY.been.has(z[0])){STORY.been.add(z[0]);STORY.place={n:z[0],t:0};tone(392,.6,"triangle",.03,120);tone(587,.9,"triangle",.02,60);break}
  if(STORY.place&&(STORY.place.t+=dt)>3.4)STORY.place=null})(stStep);
lightPass=(f=>()=>{f();if(!inHeaven()||window.EDITOR)return;const u0=cam.x-W/2/cam.z,v0=cam.y-H/2/cam.z,w=W/cam.z,h=H/cam.z;
  /* thin rain, slanting */g.save();g.strokeStyle="#b8d0ff";g.lineWidth=1.5;g.globalAlpha=.2*cnStorm();g.beginPath();for(let i=0;i<70;i++){const s=(i*97.13)%1,x=u0+((i*173.7+time*210)%(w+120))-60,y=v0+((i*311.9+time*(760+i%7*40))%(h+80))-40;g.moveTo(x,y);g.lineTo(x-7,y+24)}g.stroke();g.restore();
  HVN.flash=Math.max(0,HVN.flash-UI.dt*2.2);if(HVN.flash>0&&!calm){const a=HVN.flash*HVN.flash*(.75+.25*Math.sin(time*60));g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.34*a;g.fillStyle="#9fc0ff";g.fillRect(u0,v0,w,h);g.restore()}})(lightPass);
/* ---------- the first sight of it: from the brink the camera climbs over the bridge, the roofs and the kings up to the palace, and comes back ---------- */
const HVT={up:4.4,hold:7.4,end:9.6};
stStep=(f=>dt=>{const S=HVN.sc;
  if(!S){f(dt);if(inHeaven()&&!window.EDITOR&&!STORY.flags.hdseen&&STORY.mode==="play"&&!STORY.talk&&!STORY.fadeTo&&!paused&&!AMBUSH&&STORY.img.divide?.complete&&cats[0].y-SY<5010&&cats[0].y-SY>4300){HVN.sc={t:0};STORY.mode="heaven";STORY.near=null;STORY.place=null;STORY.been.add("The great bridge");cats[0].vx=cats[0].vy=0}return}
  if(!inHeaven()){HVN.sc=null;if(STORY.mode==="heaven"){STORY.mode="play";STORY.look=null}return f(dt)}
  const t0=S.t,t=S.t+=dt,at=v=>t0<v&&t>=v,k=cats[0],C=STORY.cam,e=u=>u*u*(3-2*u),ky=k.y-34,ty=SY+900;STORY.t+=dt;STORY.dt=dt;k.inv=1;k.fx=0;k.fy=-1;
  const a=t<HVT.up?e(clamp(t/HVT.up,0,1)):t<HVT.hold?1:1-e(clamp((t-HVT.hold)/(HVT.end-HVT.hold),0,1)),z=t<HVT.up?lerp(1,.56,e(clamp(t/2.2,0,1)))+.1*e(clamp((t-2.6)/1.8,0,1)):t<HVT.hold?.66+.03*(t-HVT.up)/3:lerp(.69,1,1-a);
  C.x=lerp(k.x,SX+3200,a);C.y=lerp(ky,ty,a);C.z=z;STORY.look={x:C.x,y:C.y,z};
  if(at(.5)){tone(98,5,"triangle",.05,20);tone(147,5,"sine",.04,30)}if(at(HVT.up-.2)){hdStrike(SX+3200,SY+1180,true);for(const[i,f]of[196,294,392,587].entries())tone(f,3.4,"triangle",.045/(1+i*.4),0)}
  if(t>HVT.end||t>1&&(stIn.okp||stIn.tp)&&t<HVT.hold&&(S.t=HVT.hold,false)){HVN.sc=null;STORY.look=null;STORY.mode="play";STORY.hold=true;STORY.flags.hdseen=1;svWrite(true)}})(stStep);
drawHUD=(f=>()=>{const S=HVN.sc;HVN.bar=(HVN.bar||0)+((S?1:0)-(HVN.bar||0))*.12;if(!S)f();if(HVN.bar>.01){const h=64*HVN.bar;g.fillStyle="#05060f";g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)}
  if(S&&S.t>HVT.up-.1&&S.t<HVT.hold+.5){const t=S.t-HVT.up+.1,a=clamp(t*2.5,0,1)*clamp((HVT.hold+.5-S.t)*2.5,0,1);g.save();g.globalAlpha=a;txt("CHAPTER THREE",W/2,H-176,26,"#ffd98a");letters("HEAVEN'S DIVIDE",W/2,H-104,78,t,{gap:.03,side:"#0a1030",a:"#ffffff",b:"#cfe2ff",c:"#8fb4f0",e:"#ffffff"});g.restore()}})(drawHUD);
