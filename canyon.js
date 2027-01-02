"use strict";
/* SKYBREAK CANYON, between Timberfall and Heaven's Divide: the autumn wood thins out, the ground turns to rock, and the rock breaks off into the clouds.
   The name is a proposal by Claude; change it here, in one place. The ground is divide-road.webp; its outline is `area` of "divide-road" in world_stream.js;
   trees, rocks, ruins and bridges are pieces in maps.js ("divide-road", ids cn#). Made by tools/world_ground/climb.py and canyon.py (private repo). No dogs yet. */
const CN={name:"Skybreak Canyon",y0:1250,y1:-3300};
{const i=STORY.img.canyon=new Image();i.src="assets/story/canyon.webp";const c=(k,n,r,o)=>KIT[k]=cut(k,n,r,null,Object.assign({img:"canyon",feet:[],low:10},o));
 c("ropeV","Rope bridge, up and down",[5,8,70,365],{deck:364});c("ropeH","Rope bridge, across",[101,9,329,104],{deck:103});
 c("benchDry","Old bench, dry",[90,140,71,74],{feet:[[0,-10,60,14]]});c("tentDry","Cats' tent, no snow",[180,140,112,102],{feet:[[0,-22,88,24]]})}
Object.assign(TALK,{cn_sign:[["","The arrow points north. Somebody carved HEAVEN'S DIVIDE, and under it, smaller: mind the edge."]],
  cn_bench:[["","Whoever put a bench here knew what they were doing. There is nothing in front of it but sky."]]});
/* where he is on the joined map, north to south */
const cnY=()=>{const o=STORY.on&&streamRegion(STORY.room),k=cats[0];return o&&k?k.y-SY+o.y:1e9},cnX=()=>{const o=streamRegion(STORY.room);return cats[0].x-SX+o.x};
const cnHere=()=>{if(!STORY.on||STORY.room!=="timber"&&STORY.room!=="divide")return false;const y=cnY();return y<CN.y0&&y>CN.y1};
/* rain and lightning come on slowly on the way up; falling leaves stop where the trees do */
const cnStorm=()=>{const u=clamp((-500-cnY())/2300,0,1);return u*u*(3-2*u)};
const cnLoad=()=>STREAM.paint["divide-road"].load?.();if(window.EDITOR||/try=divide/.test(location.search))cnLoad();
stStep=(f=>dt=>{f(dt);if(!STORY.on)return;if(STORY.flags.ch2)cnLoad();const y=STORY.room==="timber"?cnY():1e9;window.cnLeaf=clamp((y-300)/1700,0,1);
  if(cnHere()&&STORY.mode==="play"&&!STORY.talk&&!STORY.fadeTo&&!STORY.been.has(CN.name)){STORY.been.add(CN.name);STORY.place={n:CN.name,t:0};tone(294,.8,"triangle",.03,90);tone(440,1.1,"triangle",.02,60)}
  /* in the city STORY.place runs on its own clock (heaven.js) */if(STORY.place&&STORY.room==="timber"&&STORY.place.n===CN.name&&(STORY.place.t+=dt)>3.4)STORY.place=null})(stStep);
/* wind over the open rock: pale streaks, and mist that drifts across the lower edge of the screen */
lightPass=(f=>()=>{f();if(!STORY.on||window.EDITOR||STORY.room!=="timber"&&STORY.room!=="divide")return;const y=cnY(),a=clamp((1500-y)/1100,0,1)*clamp((y+4300)/900,0,1);if(a<=0)return;
  const w=W/cam.z+300,h=H/cam.z+120,x0=cam.x-w/2,y0=cam.y-h/2;g.save();g.strokeStyle="#cfe0f5";g.lineWidth=2;for(let i=0;i<9;i++){const s=(i*.377)%1,v=420+s*260,x=x0+((i*433+time*v)%w),yy=y0+((i*271.7+Math.floor((i*433+time*v)/w)*167)%h),l=70+s*90;g.globalAlpha=a*(.07+.07*s);g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+l*.5,yy-7,x+l,yy+3);g.stroke()}g.restore()})(lightPass);
