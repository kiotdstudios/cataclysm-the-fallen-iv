"use strict";
/* THE WAY TO THE FALLS. The pieces themselves (sign, camp, shrine, chest, benches) are in maps.js under "falls-road" and can be moved in the editor; what they do is here,
   and follows them wherever they stand. Pictures: camp.webp, the same sheet as the Iron Gate outpost. */
{const c=(k,n,r,feet,o={})=>KIT[k]=cut(k,n,r,null,Object.assign({img:"camp",feet,low:10},o));STORY.img.camp=new Image();STORY.img.camp.src="assets/story/camp.webp";
c("sign","Signpost",[96,267,78,94],[[0,-6,14,8]]);c("shrineRoad","Roadside shrine",[16,247,80,124],[[0,-26,66,26]]);c("chest","Old chest",[209,311,58,52],[[0,-16,50,18]]);c("chestOpen","Old chest, open",[288,303,59,60],[[0,-16,50,18]]);
c("potfire","Camp pot",[382,281,74,87],[[0,-14,46,18]],{light:{r:120,col:"#ff8a3a",y:-20}});c("benchOld","Old bench",[584,287,71,74],[[0,-10,60,14]]);c("tentCat","Cats' tent",[10,9,112,102],[[0,-22,88,24]]);c("stallCat","Cats' market stall",[145,19,72,88],[[0,-14,62,16]]);c("wallCat","Finished wall",[241,56,105,51],[[0,-10,98,12]]);
/* an open chest looks open */const d=KIT.chest.draw;KIT.chest.draw=(x,y,t,o)=>(STORY.on&&!window.EDITOR&&o&&STORY.flags["ch_"+o.id]?KIT.chestOpen.draw:d)(x,y,t,o)}
const TR={at:0,ate:-1e9};
const trAll=()=>["falls-road","divide-road"].flatMap(id=>{const B=STREAM.paint[id];return(MK.data.rooms[id]?.things||[]).filter(o=>["sign","shrineRoad","chest","potfire","benchOld","benchDry"].includes(o.k)).map(o=>({o,id,x:B.x+o.x,y:B.y+o.y}))});
Object.assign(TALK,{tr_sign:[["","Two arrows, half under the snow. One says TIMBERFALL. The other says WATER, and somebody has scratched a fish beside it."]],
  tr_bench:[["","The wood is worn smooth by years of cats who stopped here to listen to the river."]],
  tr_shrine0:[["","A stone cat, so old that its face is nearly gone. Somebody still brings it flowers."],[S_,"For the ones who fish, and the ones who wait for them."]],
  tr_shrine2:[["","The coin lies where he put it. The stone cat seems to be smiling. It probably always did."]]});
function trUse(q){const o=q.o,F=STORY.flags,k=cats[0];
  if(o.k=="sign")return say(o.id.startsWith("cw")?"cw_sign":q.id=="divide-road"?"cn_sign":"tr_sign");if(o.k=="benchOld"||o.k=="benchDry")return say(q.id=="divide-road"?"cn_bench":"tr_bench");
  if(o.k=="chest"){if(F["ch_"+o.id])return say([["","Empty. He looks again anyway."]]);F["ch_"+o.id]=1;const r=streamRegion(STORY.room),x=q.x-r.x+SX,y=q.y-r.y+SY;bank(120);SFX.coin&&SFX.coin();SFX.perfect&&SFX.perfect();addShake(4);floatText(x,y-90,"+120","#ffe27a",true);ring(x,y-20,110,"#ffd24a",.5,6);
    for(let i=0;i<26;i++)P({x:x+rnd(-20,20),y:y-24,vx:rnd(-170,170),vy:rnd(-330,-120),grav:620,life:rnd(.6,1.1),size:rnd(4,7),col:pick(["#ffd24a","#fff2c8","#ffb030"]),shape:"star",glow:true});svWrite(true);return}
  if(o.k=="potfire"){if(time-TR.ate<90)return say([["","He has had his share. The rest is for whoever comes next."]]);if(k.hp>=k.mhp)return say([["","Fish stew, still warm. Whoever made it left in no hurry. He isn't hurt, so he lets it be."]]);
    return say([["","Fish stew, still warm. There's a second bowl, as if somebody was expected."]],()=>{TR.ate=time;k.hp=Math.min(k.mhp,k.hp+1);SFX.pick&&SFX.pick();floatText(k.x,k.y-74,"+1 heart","#ff8a9a",true);burst(k.x,k.y-30,"#ffb080",16,150,{glow:true,shape:"star",life:.7});ring(k.x,k.y,70,"#ffb080",.4,5)})}
  if(o.k=="shrineRoad"){if(F.trluck)return say("tr_shrine2");return say("tr_shrine0",()=>{if(SAVE.coins<20)return floatText(k.x,k.y-74,"20 coins to leave one","#dff0ff",false);SAVE.coins-=20;keep(true);F.trluck=1;CASC.dry=6;SFX.coin&&SFX.coin();tone(784,.6,"triangle",.05);tone(1175,.9,"triangle",.035);ring(k.x,k.y-10,130,"#ffe2a0",.8,6);floatText(k.x,k.y-80,"The water remembers","#ffe2a0",true);svWrite(true)})}}
const trName={sign:"Read the sign",benchOld:"Look",benchDry:"Look",chest:"Open the chest",potfire:"Look in the pot",shrineRoad:"Leave a coin"};
for(const r of["stair","timber","falls","divide"])for(let i=0;i<24;i++){const q=()=>TR.L?.[i],R=()=>streamRegion(r);SPOTS[r].push({get x(){return q()?q().x-R().x:-1e5},get y(){return q()?q().y-R().y:-1e5},r:96,get name(){return q()?trName[q().o.k]:""},when:()=>!!q()&&!(q().o.k=="chest"&&STORY.flags["ch_"+q().o.id]),act:()=>trUse(q())})}
stRoom=(f=>(r,at)=>{if(typeof STREAM!="undefined")TR.L=trAll();f(r,at)})(stRoom);
/* the camp fire gives light and a little smoke, seen from any part of the joined map */
lightPass=(f=>()=>{f();if(!STORY.on||window.EDITOR||!TR.L)return;const r=streamRegion(STORY.room);if(!r)return;for(const q of TR.L){if(q.o.k!="potfire")continue;const x=q.x-r.x+SX,y=q.y-r.y+SY;if(Math.abs(x-cam.x)>W/2/cam.z+200||Math.abs(y-cam.y)>H/2/cam.z+200)continue;
  glow(x,y-16,130+Math.sin(time*7)*8,"#ff7a2a",.4);glow(x,y-20,50,"#ffd08a",.4);for(let i=0;i<4;i++){const u=(time*.22+i/4)%1;vfx(6,x+Math.sin(time*.8+i*2)*10*u,y-96-u*90,26+u*46,i+time*.1,.2*Math.sin(u*Math.PI))}if(!paused&&Math.random()<UI.dt*5)P({x:x+rnd(-14,14),y:y-14,vx:rnd(-12,12),vy:rnd(-90,-40),life:rnd(.5,1),size:rnd(2,3),col:"#ffb45a",glow:true})}})(lightPass);
