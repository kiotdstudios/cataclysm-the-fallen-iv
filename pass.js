"use strict";
/* THE IRON GATE: the last stretch of the road, past the leaning gate on Frostfall Peak. A snowy pass, then the round stone yard where Iron Maw keeps the gate.
   The painting (pass.webp) is only the ground. Every tree, rock and lantern is a loose piece from scenery.webp, placed with the map editor; the first layout is in mapkit.js. */
ROOMS.pass={w:3296,h:768,floor:[[24,332],[135,328],[150,270],[205,264],[240,226],[330,208],[400,208],[440,228],[480,252],[540,274],[590,302],[700,304],[880,310],[960,314],[1090,327],[1110,272],[1165,264],[1200,226],[1290,208],[1360,208],[1400,228],[1450,252],[1500,274],[1560,302],[1648,300],[1848,304],[1925,324],[2048,322],[2063,268],[2118,258],[2148,230],[2248,208],[2348,198],[2798,198],[2858,204],[2938,218],[2998,238],[3048,254],[3100,268],[3166,294],[3192,310],[3232,352],[3244,420],[3214,480],[3198,550],[3156,582],[3134,626],[2980,662],[2940,692],[2262,692],[2148,650],[2066,620],[2040,575],[1978,546],[1868,538],[1778,550],[1706,574],[1690,622],[1640,634],[1510,668],[1480,688],[1300,688],[1260,664],[1190,644],[1112,622],[1084,582],[1030,550],[950,538],[850,546],[786,562],[736,596],[720,622],[640,636],[560,666],[520,688],[340,688],[300,660],[230,640],[146,622],[126,582],[70,553],[24,546]],
  solid:[],front:[],doors:[],spawn:[130,430],fires:[],lamps:[],dark:.1,snow:1};
CAST.pass=()=>[];SPOTS.pass=[{x:3096,y:286,r:78,iron:1,name:"Open the iron gate"}];
/* the stone yard */
const psYard=(x,y)=>((x-2640)/496)**2+((y-430)/204)**2<1;
/* the seams of ember in its floor: x, y, how wide */
const EMBERS=[[2460,288,58],[2384,370,62],[2376,480,66],[2680,402,56],[2790,412,84],[2780,352,68],[2520,572,56],[2880,552,60],[2990,298,72]];
/* in from Frostfall Peak, on foot */
function psIn(){SFX.dash&&SFX.dash();noise(.6,.03,400);STORY.near=null;STORY.title=null;STORY.fadeTo=()=>{const first=!STORY.flags.pass;STORY.flags.pass=1;stRoom("pass",[24,430]);stAuto([[-30,430],[130,430]],()=>{});if(first)STORY.title=0}}
/* paw prints in the snow, and the way back up at the left edge */
function psTrail(){const k=cats[0],x=k.x-SX,y=k.y-SY,L=STORY.prints,l=L[L.length-1];
  if((!l||Math.hypot(l.x-x,l.y-y)>17)&&!psYard(x,y)){const a=l?Math.atan2(y-l.y,x-l.x):0,s=L.length&1?1:-1;if(Math.hypot(k.vx,k.vy)>20)L.push({x,y,px:x-Math.sin(a)*5*s,py:y+4+Math.cos(a)*3*s,t:time});if(L.length>90)L.shift()}
  if(STORY.mode!="play"||STORY.talk||STORY.fadeTo||STORY.card||AMBUSH)return;
  /* The world streamer handles the west road on foot. */}
/* the guide lantern: Iron Maw, and once he is beaten the gate */
function psLead(){const d=dogs.find(d=>d.gp=="maw"&&!d.dead);return d?[d.x-SX,d.y-SY-250]:STORY.flags.amb_maw?(chKey()||[3103,200]):[2640,300]}
/* the way there on foot goes in by the mouth of the yard */
const psWay=()=>STORY.flags.amb_maw?(chKey()||[3103,300]):[2500,430];
/* no lantern where it is plain where to go: in the yard with Iron Maw, in any fight, or right by the gate */
const psClose=()=>{const k=cats[0],[x]=psLead();return AMBUSH||!STORY.flags.amb_maw&&k.x-SX>2060||Math.abs(SX+x-k.x)<480};
lightPass=(f=>()=>{f();if(!STORY.on||STORY.room!="pass")return;for(const[x,y,w]of EMBERS){if(Math.abs(SX+x-cam.x)>W/2/cam.z+90)continue;glow(SX+x,SY+y,w+Math.sin(time*2.3+x)*6,"#ff6a1f",.2+.07*Math.sin(time*3.1+y));if(!paused&&Math.random()<UI.dt*.9)P({x:SX+x+rnd(-w,w)*.6,y:SY+y+rnd(-8,8),vx:rnd(-8,8),vy:rnd(-52,-20),life:rnd(.7,1.6),size:rnd(2,3),col:pick(["#ff9a34","#ff7a24","#ffd98a"]),glow:true,drag:.99})}})(lightPass);
