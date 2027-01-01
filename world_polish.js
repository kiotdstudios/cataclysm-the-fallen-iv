"use strict";
/* Story-only quality-of-life: persistent heart rewards, travel, local map and provisions. */
function storyMax(s,F=s&&s.flags||{}){
  // Migrate older saves: completed boss milestones imply their permanent reward.
  const earned=3+Number(!!(F.heart_maw||F.amb_maw))+Number(!!(F.heart_redhound||F.amb_boss));
  return clamp(Math.max(earned,Number(s&&s.mhp)||3),3,MAXHP);
}
dropCoins=(f=>(d,by)=>{f(d,by);if(!STORY.on||!["maw","redhound"].includes(d.type))return;
  const k=cats[0],F=STORY.flags,id="heart_"+d.type;
  if(!F[id]){F[id]=1;const max=storyMax(null,F);if(k.mhp<max){k.mhp=max;k.hp=Math.min(max,k.hp+1);floatText(k.x,k.y-100,"+1 MAX HEART","#ffb0b8",true);ring(k.x,k.y,155,"#ff627d",.55,7);SFX.perfect()}}
  // Clear the defeated boss's lingering damage before the same simulation tick can hit Shadow.
  zones=zones.filter(z=>z.o!==d);eps=[];shocks=[];threads=[];cages=[];fires=[];mwReset();k.inv=Math.max(k.inv,2);
})(dropCoins);
/* Two-way foot travel through the Iron Gate. The map engine keeps regional chunks; no chapter menu is needed. */
const roadReady=()=>STORY.on&&STORY.mode=="play"&&!STORY.talk&&!STORY.card&&!STORY.fadeTo&&!AMBUSH&&!cats[0].down;
function roadCross(room,at){STORY.near=null;STORY.title=null;STORY.look=null;stRoom(room,at);STORY.fade=0;STORY.cam.x=cats[0].x;STORY.cam.y=cats[0].y-30;cats[0].inv=Math.max(cats[0].inv,.5);svWrite(true)}
/* Fishmonger: a stock of healing fish, separate from Swarm's automatic pickups. */
const MARKET_HOME=[3525,580];
/* The merchant is a real map NPC. The editor's existing people.fish offset is
   the source of truth; during a drag the live NPC also drives all shop parts. */
CAST.timber=(f=>()=>[...f(),N("fish",...MARKET_HOME,null,{fl:1,market:true})])(CAST.timber);
const marketNPC=()=>STORY.room==="timber"&&STORY.npcs?.find(n=>n.market);
const marketOffset=()=>MK.data.rooms.timber.people.fish||[0,0];
const marketVisible=()=>STORY.room==="timber"?!!marketNPC():!MK.data.rooms.timber.away.includes("fish");
const PROV={open:null,msg:"",cost:350,cap:9,pads:[false,false],
  get x(){return marketNPC()?.x??MARKET_HOME[0]+marketOffset()[0]},
  get y(){return marketNPC()?.y??MARKET_HOME[1]+marketOffset()[1]}};
const fishCount=()=>clamp(STORY.flags.fishStock|0,0,PROV.cap);
const provReady=()=>roadReady()&&!paused;
function provClose(){PROV.open=null;STORY.mode="play";STORY.hold=true;STORY.near=null}
function provOpen(kind){if(!provReady()||kind=="market"&&(STORY.room!="timber"||!marketVisible()))return;PROV.open=kind;PROV.msg="";STORY.mode="provisions";STORY.near=null}
function provBuy(){if(fishCount()>=PROV.cap){PROV.msg="Your satchel is full.";return false}if(SAVE.coins<PROV.cost){PROV.msg="Not enough coins.";return false}
  SAVE.coins-=PROV.cost;STORY.flags.fishStock=fishCount()+1;PROV.msg="Fish added to satchel.";SFX.coin();svWrite(true);if(!SV.off)keep(true);return true}
function provUse(k=cats[0]){if(!k||k.down||paused||STORY.talk||STORY.card||(!PROV.open&&(STORY.mode!="play"||STORY.fadeTo||STORY.fade>.1)))return false;
  if(k.hp>=k.mhp){PROV.msg="Health is already full.";return false}
  if(!fishCount()){PROV.msg="No fish left.";return false}
  if(k.atk>0||k.dash>0||k.rush||k.hurt>0||k.charging){PROV.msg="Finish your move first.";return false}
  STORY.flags.fishStock=fishCount()-1;k.hp++;PROV.msg="Restored one heart.";SFX.pick();ring(k.x,k.y,85,"#ff9eb0",.45,5);floatText(k.x,k.y-68,"+1 HEART","#ff8fa3",true);if(!AMBUSH)svWrite(true);else if(!SV.off&&SAVE.story){SAVE.story.flags.fishStock=fishCount();keep(true)}return true}
SPOTS.timber.push({get x(){return PROV.x},get y(){return PROV.y+40},r:82,when:marketVisible,name:"Buy fish — 350 coins",act:()=>provOpen("market")});
/* The NPC's usual depth-sorted prop renders the seller; the stall follows him. */
stProps=(f=>()=>{f();const n=marketNPC();if(!n)return;const stall={t:"story",r:-1e4,x:-9999,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:()=>{const x=SX+n.x,y=SY+n.y+22;g.save();g.fillStyle="#211416";g.fillRect(x-35,y-26,70,30);g.fillStyle="#825139";g.fillRect(x-33,y-26,66,11);g.fillStyle="#c58a50";g.fillRect(x-32,y-26,64,3);g.fillStyle="#533123";g.fillRect(x-29,y-12,58,5);for(let i=0;i<3;i++)icon("fish",x-20+i*20,y-22,22);g.restore()}};
  Object.defineProperty(stall,"y",{get:()=>SY+n.y+24,set(){}});props.push(stall)})(stProps);
/* One dynamic footprint, including when the seller is moved, reset, or hidden. */
const marketFoot=[0,0,29,12];
Object.defineProperties(marketFoot,{0:{get:()=>marketVisible()?PROV.x:-1e7},1:{get:()=>marketVisible()?PROV.y+10:-1e7}});
ROOMS.timber.solid.push(marketFoot);
collect=(f=>(k,p)=>{if(!c2On()||p.t!="fish")return f(k,p);if(fishCount()>=PROV.cap)return f(k,p);STORY.flags.fishStock=fishCount()+1;SFX.pick();ring(p.x,p.y,65,"#ffd98a",.3,4);floatText(k.x,k.y-60,"+1 FISH","#ffd98a");})(collect);
startStory=(f=>w=>{PROV.open=null;PROV.msg="";return f(w)})(startStory);
endStory=(f=>()=>{PROV.open=null;return f()})(endStory);
stStep=(f=>dt=>{if(!PROV.open)return f(dt);if(stIn.bkp){provClose();return}if(stIn.okp||stIn.tp){if(PROV.open=="market")provBuy();else provUse()} })(stStep);
addEventListener("keydown",e=>{if(e.repeat||!STORY.on||paused)return;if(e.code=="KeyI"){if(PROV.open)provClose();else provOpen("satchel")}if(e.code=="KeyH"&&!PROV.open)provUse();});
update=(f=>dt=>{if(STORY.on&&state=="play"&&!paused){const ps=typeof COOP!=="undefined"&&COOP.active()?COOP.primaryPads():pads(),b=[14,13].map(i=>ps.some(p=>p.buttons[i]&&p.buttons[i].pressed));if(b[0]&&!PROV.pads[0]){if(PROV.open)provClose();else provOpen("satchel")}if(b[1]&&!PROV.pads[1]&&!PROV.open)provUse();PROV.pads=b;const guest=typeof COOP!=="undefined"?COOP.guest():null;if(guest){const p=pads().find(p=>"pad"+p.index===slots[1].dev),b=!!p?.buttons[13]?.pressed;if(b&&!guest.fishPad&&!PROV.open)provUse(guest);guest.fishPad=b}}f(dt)})(update);
// In story mode the two D-pad shortcuts are reserved; the left stick still moves freely.
readDev=(f=>dev=>{const o=f(dev);if(STORY.on&&dev&&dev.startsWith("pad")){const p=pads().find(p=>"pad"+p.index==dev);if(p){if(p.buttons[14]?.pressed)o.x=dz(p.axes[0]||0);if(p.buttons[13]?.pressed)o.y=dz(p.axes[1]||0)}}return o})(readDev);
const provPad=document.getElementById("pad");
if(provPad){const b=document.createElement("button");b.textContent="Fish";Object.assign(b.style,{right:"234px",bottom:"34px",width:"64px",height:"64px"});provPad.append(b);b.addEventListener("pointerdown",e=>{e.preventDefault();if(PROV.open)provClose();else if(AMBUSH)provUse();else provOpen("satchel")});setInterval(()=>{b.style.display=STORY.on&&state=="play"?"":"none"},150)}
/* Map is a clipped, local view of actual walkable polygons (including cut log bridges). */
function storyMini(){const k=cats[0],R=ROOMS[STORY.room],w=210,h=142,x=W-w-26,y=TOUCH.on?H-h-200:H-h-48,sc=.14,px=k.x-SX,py=k.y-SY,xx=u=>x+w/2+(u-px)*sc,yy=v=>y+h/2+(v-py)*sc;
  g.save();nine("panel",x-8,y-26,w+16,h+38,1.2);txt(({village:"SHRINE OF BASTET",stair:"FROSTFALL PEAK",pass:"IRON GATE",timber:"TIMBERFALL FOREST",falls:"THE FALLS"})[STORY.room]||"INTERIOR",x+2,y-7,14,"#ffd99d","left");g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle="#191722";g.fillRect(x,y,w,h);
  if(typeof streamMiniPaths!="function"||!streamMiniPaths(STORY.room,px,py,sc,xx,yy))for(const p of[R.floor,...(R.more||[])]){g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(xx(a),yy(b)):g.moveTo(xx(a),yy(b)));g.closePath();g.fillStyle="#77705e";g.fill();g.strokeStyle="#b4a282";g.lineWidth=1;g.stroke()}
  for(const s of R.solid){if(AWAY.has(s[4]))continue;g.fillStyle="#302a29";g.beginPath();g.ellipse(xx(s[0]),yy(s[1]),Math.max(1,s[2]*sc),Math.max(1,s[3]*sc),0,0,TAU);g.fill()}
  if(typeof MT!=="undefined")for(const o of MT.blocks)for(const [dx,dy,rx,ry] of mtFeet(o)){g.fillStyle="#302a29";g.beginPath();g.ellipse(xx(o.x+dx),yy(o.y+dy),Math.max(1,rx*sc),Math.max(1,ry*sc),0,0,TAU);g.fill()}
  const dot=(a,b,col,r=3)=>{g.fillStyle=col;g.beginPath();g.arc(xx(a),yy(b),r,0,TAU);g.fill()};
  for(const s of SPOTS[STORY.room]||[])if(!s.when||s.when(STORY.flags))dot(s.x,s.y,s.name.includes("Rest")?"#78dfac":"#e5c66a",3);
  if(STORY.room==="timber"&&marketVisible()){const mx=xx(PROV.x),my=yy(PROV.y+40);if(mx>=x&&mx<=x+w&&my>=y&&my<=y+h){dot(PROV.x,PROV.y+40,"#162e3a",9);g.strokeStyle="#7ce1e7";g.lineWidth=1.5;g.stroke();icon("fish",mx,my,16)}}
  for(const d of dogs)if(!d.dead&&!d.nap)dot(d.x-SX,d.y-SY,"#ff625e",4);const mate=typeof COOP!=="undefined"?COOP.guest():null;if(mate)dot(mate.x-SX,mate.y-SY,PC[mate.c].glow,5);
  g.save();g.translate(x+w/2,y+h/2);g.rotate(Math.atan2(k.fy,k.fx));g.fillStyle="#fcf2d5";g.beginPath();g.moveTo(8,0);g.lineTo(-5,-5);g.lineTo(-3,0);g.lineTo(-5,5);g.closePath();g.fill();g.restore();g.restore()}
drawHUD=(f=>()=>{f();if(!STORY.on||!STORY.flags.woke||STORY.talk||STORY.card||STORY.fade>.15||!cats[0]||paused)return;
  if(STORY.mode=="play"){storyMini();if(STORY.room==="timber"&&marketVisible()&&!AMBUSH&&Math.hypot(cats[0].x-SX-PROV.x,cats[0].y-SY-PROV.y)<480){const [mx,my]=stScreen(SX+PROV.x,SY+PROV.y-110);if(mx>95&&mx<W-95&&my>145&&my<H-80){nine("btn",mx-82,my-19,164,37,1);icon("fish",mx-60,my,24);txt("FISHMONGER",mx+10,my+5,15,"#c9fafe")}}const x=36,y=TOUCH.on?H-245:H-65;nine("panel",x-12,y-33,180,59,1.1);icon("fish",x+12,y-4,36);txt("× "+fishCount(),x+38,y+1,23,"#fff4df","left");txt(pads().length?"D-pad ↓ Use":"H Use  /  I Bag",x+38,y+20,13,"#bcb1a0","left")}
  if(!PROV.open)return;g.fillStyle="#100b17bd";g.fillRect(0,0,W,H);nine("panel",W/2-240,H/2-184,480,368,2.3);
  txt(PROV.open=="market"?"TIMBERFALL MARKET":"PROVISION SATCHEL",W/2,H/2-128,32,"#ffd98a");icon("fish",W/2,H/2-53,90);
  txt("Fresh fish",W/2,H/2+10,27,"#fff1d3");txt("Restores 1 heart  •  "+fishCount()+" / "+PROV.cap+" carried",W/2,H/2+44,21,"#e0cbb2");
  if(PROV.open=="market")txt(PROV.cost+" coins each  •  Purse: "+SAVE.coins,W/2,H/2+78,20,"#ffd98a");
  else txt("Health: "+cats[0].hp+" / "+cats[0].mhp,W/2,H/2+78,20,"#ffb0b8");
  txt(PROV.msg,W/2,H/2+110,19,"#ffd98a");hintRow(stKey()+" "+(PROV.open=="market"?"Buy fish":"Eat fish")+"    "+(pads().length?"[Circle]":TOUCH.on?"[Dodge]":"[G]")+" Close",W/2,H/2+148,20)
})(drawHUD);
/* A substantial stone hearth, stacked timber, layered flame, rising sparks and smoke. */
const oldStoryFire=stFire;
stFire=f=>{if(f[4]!=="campfire")return oldStoryFire(f);const x=SX+f[0],y=SY+f[1],z=2,fl=.8+.16*Math.sin(time*8)+.09*Math.sin(time*19);
  g.save();g.translate(x,y);g.scale(1,.42);glow(0,0,188,"#ff881f",.48*fl);g.restore();shadow(x,y+14,82,.55);
  g.save();g.translate(x,y);g.imageSmoothingEnabled=false;
  const block=(a,b,c,d,col)=>{g.fillStyle=col;g.fillRect(Math.round(a/2)*2,Math.round(b/2)*2,c,d)};
  for(let i=0;i<14;i++){const a=i*TAU/14,xx=Math.round(Math.cos(a)*64),yy=Math.round(Math.sin(a)*24),back=yy<0;if(!back)continue;block(xx-13,yy-12,26,22,"#30242a");block(xx-9,yy-14,18,8,"#91766a");block(xx-12,yy-5,22,9,"#59494a")}
  for(let i=0;i<5;i++){g.save();g.translate((i-2)*12,3);g.rotate((i%2?1:-1)*.42);block(-36,-8,72,15,"#2c1716");block(-32,-10,64,8,"#835031");block(-33,-5,62,3,"#ba7040");block(28,-8,12,14,"#d0975a");block(30,-4,7,6,"#68402a");g.restore()}
  const S=fireSheet(),fr=Math.floor(time*FIRE.fps)%FIRE.n;g.drawImage(S,fr*FIRE.w,0,FIRE.w,FIRE.h,-FIRE.w*z/2-15,-FIRE.h*z*fl+5,FIRE.w*z+30,FIRE.h*z*fl);
  for(let i=0;i<14;i++){const a=i*TAU/14,xx=Math.round(Math.cos(a)*64),yy=Math.round(Math.sin(a)*24);if(yy<0)continue;block(xx-13,yy-9,26,24,"#30242a");block(xx-11,yy-11,22,10,"#8c7768");block(xx-10,yy,20,12,"#59494a");block(xx-7,yy-11,12,3,"#d29b72")}
  for(let i=0;i<20;i++){const u=(time*(.37+i%5*.09)+i*.31)%1;g.globalAlpha=(1-u)*.88;block(Math.sin(i*17+u*7)*34+u*u*28,-18-u*(108+i%4*24),i%3?2:4,4,i%3?"#ffb143":"#fff0a1")}g.restore();
  for(let i=0;i<6;i++){const u=(time*.19+i/6)%1;vfx(6,x+u*u*62+Math.sin(i+time)*8,y-78-u*140,32+u*54,i+u,.22*Math.sin(u*Math.PI))}glow(x,y-35,135,"#ff8d28",.25*fl)
};

