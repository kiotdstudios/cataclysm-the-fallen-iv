"use strict";
/* THE THRONE HALL, inside the palace of Heaven's Divide (owner, 2027-01-02). In through the great doors of the courtyard, out again at the end of the carpet.
   throne.webp is the hall itself (wall, windows, steps, floor, carpet): two PixelLab pictures joined by tools/world_ground/c3_hall.py (private repo), 2 map px for each of its own.
   Columns, braziers, guardian cats, the chest and the two Storm Marshals are pieces in maps.js: move them with the map editor ("The throne hall"). MK_THRONE in mapkit.js has the same layout for a map saved before there was a hall. */
ROOMS.throne={w:1376,h:1844,chap:"Chapter 3",
  floor:[[112,660],[136,596],[196,500],[376,500],[376,570],[1000,570],[1000,500],[1180,500],[1240,596],[1264,660],[1264,1812],[112,1812]],
  /* the steps, up to the throne */more:[[[444,578],[932,578],[886,480],[490,480]]],
  solid:[[688,452,52,18,"throne"]],front:[],
  /* the end of the carpet is as wide as he likes to walk */doors:[[688,1],[626],[750]].map(([x])=>({x,y:1806,to:"divide",at:[3200,908],name:"Leave the palace",auto:1})),
  spawn:[688,1716],fires:[],lamps:[[586,290],[788,290],[118,372],[1258,372]],dark:.16,snow:0,back:"#0b0d1c"};
CAST.throne=()=>[];
/* the picture is fetched when he comes up to the city, not at the start of the game */
const thLoad=()=>{if(!STORY.img.throne){const i=STORY.img.throne=new Image();i.src="assets/story/throne.webp";i.decode?.().catch(()=>{})}},inThrone=()=>STORY.on&&STORY.room==="throne";
if(window.EDITOR||/try=(throne|divide)/.test(location.search))thLoad();
Object.assign(TALK,{
  hd_door:[["","The doors of the palace are three cats high. Something on the other side breathes, slowly, like a storm a long way off."],[S_,"Cloud's in there."],["","He puts his shoulder to the gold. It was never locked."]],
  th_throne:[["","The seat was made for a cat. Something much bigger has been sitting in it."],[S_,"Still warm."]],
  th_window:[["","The storm stands right outside the glass. It does not rain in here, but the candles lean away from it."]]});
SPOTS.throne=[{x:688,y:500,r:84,name:"Look at the throne",act:()=>say("th_throne")},{x:300,y:512,r:60,name:"Look outside",act:()=>say("th_window")},{x:1076,y:512,r:60,name:"Look outside",act:()=>say("th_window")}];
chSpots("throne");
/* the way in: the first time he stops and listens */
const thEnter=()=>{const go=()=>{thLoad();noise(.9,.06,160);tone(62,1.4,"sine",.07,-10);addShake(3);stGo({to:"throne"})};if(STORY.flags.thin)return go();say("hd_door",()=>{STORY.flags.thin=1;go()})};
{const s=SPOTS.divide[0];SPOTS.divide[0]=Object.defineProperties({},{...Object.getOwnPropertyDescriptors(s),name:{value:"Enter the palace"},act:{value:thEnter}})}
const TRH={t:4,flash:0};
stRoom=(f=>(r,at)=>{if(r==="throne")thLoad();f(r,at);if(r==="throne"){STORY.place={n:"The throne hall",t:0};TRH.t=rnd(3,6)}})(stRoom);
stStep=(f=>dt=>{f(dt);if(!STORY.on||paused)return;if(STORY.room==="divide"&&STORY.flags.ch2)thLoad();if(!inThrone())return;
  if(STORY.place&&(STORY.place.t+=dt)>3.4)STORY.place=null;TRH.flash=Math.max(0,TRH.flash-dt*1.9);if((TRH.t-=dt)<0&&hvClear()<.55){TRH.t=rnd(6,13);TRH.flash=1;setTimeout(()=>{noise(1.3,.06,120);tone(44,1.2,"sine",.05,-12)},rnd(300,900))}})(stStep);
/* the storm outside lights the windows and throws them on the floor */
lightPass=(f=>()=>{f();if(!inThrone())return;const a=TRH.flash*TRH.flash*(calm?.35:.75+.25*Math.sin(time*55));g.save();g.globalCompositeOperation="lighter";
  for(const x of[304,458,918,1072]){glow(SX+x,SY+260,150,"#8fc0ff",.16*(1-hvClear())+.5*a);if(a>.01){g.globalAlpha=.3*a;g.fillStyle="#9fc4ff";g.beginPath();g.moveTo(SX+x-44,SY+490);g.lineTo(SX+x+44,SY+490);g.lineTo(SX+x+(x<688?40:10),SY+800);g.lineTo(SX+x-(x<688?10:40),SY+800);g.fill();g.globalAlpha=1}}g.restore();
  glow(SX+688,SY+150,190,"#ffcf6a",.16+.03*Math.sin(time*2))})(lightPass);
