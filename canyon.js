"use strict";
/* SKYBREAK CANYON, between Timberfall and Heaven's Divide: the autumn wood thins out, the ground turns to rock, and the rock breaks off into the clouds.
   The name is a proposal by Claude; change it here, in one place. The ground is divide-road.webp; its outline is `area` of "divide-road" in world_stream.js;
   trees, rocks, ruins and bridges are pieces in maps.js ("divide-road", ids cn#). Made by tools/world_ground/climb.py and canyon.py (private repo).
   The western ledge (west.py, west_put.py; ids cw#) leads off the road in the last of the forest, over a third upright cliff and a bridge, to the Broken Ring: an old fighting floor kept free for a mini boss. */
const CN={name:"Skybreak Canyon",y0:1250,y1:-3300};
{const i=STORY.img.canyon=new Image();i.src="assets/story/canyon.webp";const c=(k,n,r,o)=>KIT[k]=cut(k,n,r,null,Object.assign({img:"canyon",feet:[],low:10},o));
 c("ropeV","Rope bridge, up and down",[5,8,70,365],{deck:364});c("ropeH","Rope bridge, across",[101,9,329,104],{deck:103});
 c("benchDry","Old bench, dry",[90,140,71,74],{feet:[[0,-10,60,14]]});c("tentDry","Cats' tent, no snow",[180,140,112,102],{feet:[[0,-22,88,24]]})}
Object.assign(TALK,{cn_sign:[["","The arrow points north. Somebody carved HEAVEN'S DIVIDE, and under it, smaller: mind the edge."]],
  cw_sign:[["","An older post. Whatever it said has been clawed away, all but one arrow. It points west, along the cliff."],[S_,"Somebody didn't want visitors."]],
  cn_bench:[["","Whoever put a bench here knew what they were doing. There is nothing in front of it but sky."]]});
/* where he is on the joined map, north to south */
const cnY=()=>{const o=STORY.on&&streamRegion(STORY.room),k=cats[0];return o&&k?k.y-SY+o.y:1e9},cnX=()=>{const o=streamRegion(STORY.room);return cats[0].x-SX+o.x};
const cnHere=()=>{if(!STORY.on||STORY.room!=="timber"&&STORY.room!=="divide")return false;const y=cnY();return y<CN.y0&&y>CN.y1};
/* rain and lightning come on slowly on the way up; falling leaves stop where the trees do */
const cnHigh=()=>{const u=clamp((-500-cnY())/2300,0,1);return u*u*(3-2*u)},/* and they end once Cloud is free (storm_end.js) */hvClear=()=>STORY.flags&&STORY.flags.ch3?clamp(HVN.clear||0,0,1):0,cnStorm=()=>cnHigh()*Math.max(0,1-hvClear()*1.25);
/* THE DOGS OF THE CANYON stand in maps.js under "divide-road", as its own map pixels, so the editor can move them. The canyon belongs to two areas
   (Timberfall up to the landing, Heaven's Divide from there), so each pack is given to both; a beaten one is beaten in both. */
const CNP="divide-road";
if(!window.EDITOR)for(const r of["timber","divide"]){const A=STREAM.paint[CNP],o=STREAM.atlas[r],m=([x,y])=>[x+A.x-o.x,y+A.y-o.y];for(const p of PACKS[CNP]||[])(PACKS[r]||(PACKS[r]=[])).push({...p,when:F=>!!F.ch2,foes:p.foes.map(f=>{const[x,y]=m([f.x,f.y]);return{...f,x,y,...(f.path?{path:f.path.map(m)}:null)}})})}
/* whoever falls up here wakes at the first rope bridge, not back in the wood and not in the city beyond */
const cnBack=()=>{if(!cnHere())return null;const o=streamRegion(STORY.room);return[11270-o.x,-40-o.y]};
const cnLoad=()=>STREAM.paint["divide-road"].load?.();if(window.EDITOR||/try=divide/.test(location.search))cnLoad();
stStep=(f=>dt=>{f(dt);if(!STORY.on)return;if(STORY.flags.ch2)cnLoad();const y=STORY.room==="timber"?cnY():1e9;window.cnLeaf=clamp((y-300)/1700,0,1);
  if(cnHere()&&STORY.mode==="play"&&!STORY.talk&&!STORY.fadeTo&&!STORY.been.has(CN.name)){STORY.been.add(CN.name);STORY.place={n:CN.name,t:0};tone(294,.8,"triangle",.03,90);tone(440,1.1,"triangle",.02,60)}
  /* in the city STORY.place runs on its own clock (heaven.js) */if(STORY.place&&STORY.room==="timber"&&STORY.place.n===CN.name&&(STORY.place.t+=dt)>3.4)STORY.place=null})(stStep);
/* wind over the open rock: pale streaks, and mist that drifts across the lower edge of the screen */
lightPass=(f=>()=>{f();if(!STORY.on||window.EDITOR||STORY.room!=="timber"&&STORY.room!=="divide")return;const y=cnY(),a=clamp((1500-y)/1100,0,1)*clamp((y+4300)/900,0,1);if(a<=0)return;
  const w=W/cam.z+300,h=H/cam.z+120,x0=cam.x-w/2,y0=cam.y-h/2;g.save();g.strokeStyle="#cfe0f5";g.lineWidth=2;for(let i=0;i<9;i++){const s=(i*.377)%1,v=420+s*260,x=x0+((i*433+time*v)%w),yy=y0+((i*271.7+Math.floor((i*433+time*v)/w)*167)%h),l=70+s*90;g.globalAlpha=a*(.07+.07*s);g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+l*.5,yy-7,x+l,yy+3);g.stroke()}g.restore()})(lightPass);
/* THE ROPE BRIDGES MOVE. Each hangs from its two ends: the wind sways it, a cat's weight pulls it down where he stands, every step sends a wave along it, and a landing makes it jump.
   The picture is drawn in thin slices, each pushed by brAt(); the cat is pushed by the same amount, so his feet stay on the planks. */
const BR={L:[],by:{}};
const brAll=()=>{const A=STREAM.paint["divide-road"];BR.L=(MK.data.rooms["divide-road"]?.things||[]).filter(o=>o.k==="ropeV"||o.k==="ropeH").map(o=>{const V=o.k==="ropeV",K=KIT[o.k],b=BR.by[o.id]||{amp:0,ph:Math.random()*9,load:[],cr:0};return Object.assign(b,{V,x:A.x+o.x,y:A.y+o.y+8,w:K.w,h:K.h,id:o.id})});BR.by={};for(const b of BR.L)BR.by[b.id]=b};
/* how far along the bridge (0 to 1) a spot on the joined map is, or null */
const brOn=(b,x,y)=>{if(b.V){const u=(y-(b.y-b.h)-20)/(b.h-40);return Math.abs(x-b.x)<62&&u>0&&u<1?u:null}const u=(x-(b.x-b.w/2)-20)/(b.w-40);return y>b.y-112&&y<b.y-8&&u>0&&u<1?u:null};
/* the push at u: [sideways, down] in world px */
function brAt(b,u){const e=Math.sin(Math.PI*clamp(u,0,1)),t=b.ph,L=b.V?730:658;let dip=0,wave=0;for(const q of b.load){const d=(u-q.u)*L;dip+=q.m*15*Math.sqrt(Math.sin(Math.PI*clamp(q.u,0,1)))*Math.exp(-d*d/(2*130*130));wave+=q.m*Math.sin(t*10-Math.abs(d)*.021)*Math.exp(-Math.abs(d)/300)}
  const wind=Math.sin(t*1.25+u*2.2)*1.6+Math.sin(t*2.1-u*4)*.8,sw=Math.sin(t*3.4+u*3)*b.amp;
  return b.V?[e*(wind+sw*5.5),Math.min(1,e*3)*dip+e*wave*b.amp*5]:[0,Math.min(1,e*3)*dip+e*(wind*.8+wave*b.amp*6+sw*2)]}
function brStep(dt){const o=streamRegion(STORY.room);if(!o)return;for(const b of BR.L){b.ph+=dt;const on=[];for(const k of cats){if(!k||k.down)continue;const u=brOn(b,k.x-SX+o.x,k.y-SY+o.y);if(u==null){if(k.brz&&k.brz.b===b)k.brz=null;continue}
      const air=(k.jz||0)>6,v=Math.hypot(k.vx||0,k.vy||0);if(!k.brz||k.brz.b!==b)k.brz={b,air};if(k.brz.air&&!air){b.amp=Math.min(2.4,b.amp+1.5);noise(.16,.05,300);tone(96,.18,"triangle",.05,-30)}k.brz.air=air;if(air)continue;
      on.push({k,u});b.amp+=(Math.min(1.25,v/230)-b.amp)*Math.min(1,dt*(v>40?3.2:1.1));
      if(v>60&&(b.cr-=dt*v/230)<0){b.cr=rnd(.34,.7);tone(rnd(150,240),.13,"sawtooth",.009,rnd(-50,60));noise(.05,.018,700)}}
    /* the weight comes on and goes off softly */for(const q of on){const w=b.load.find(z=>z.k===q.k);if(w){w.u=q.u;w.on=1}else b.load.push({k:q.k,u:q.u,m:0,on:1})}
    for(const w of b.load){w.m=clamp(w.m+(w.on?6:-4)*dt,0,1);w.on=0}b.load=b.load.filter(w=>w.m>0);if(!on.length)b.amp*=Math.pow(.32,dt)}}
stStep=(f=>dt=>{f(dt);if(STORY.on&&!paused&&!window.EDITOR)brStep(dt)})(stStep);
stRoom=(f=>(r,at)=>{if(typeof STREAM!="undefined")brAll();f(r,at)})(stRoom);
for(const k of["ropeV","ropeH"]){const d=KIT[k].draw,V=k==="ropeV",R=V?[5,8,70,365]:[101,9,329,104];KIT[k].draw=(x,y,t,o)=>{const b=o&&BR.by[o.id],im=STORY.img.canyon;if(window.EDITOR||!b||!im.complete||!im.naturalWidth)return d(x,y,t,o);if(t&&t.near)return;
  const X=Math.round(x-R[2]),Y=Math.round(y-R[3]*2+8),n=V?R[3]:R[2],s=5;g.save();g.imageSmoothingEnabled=false;let p=brAt(b,0);for(let i=0;i<n;i+=s){const c=Math.min(s,n-i),q=brAt(b,(i+c)/n);
    if(V)g.drawImage(im,R[0],R[1]+i,R[2],c,X+Math.round(p[0]),Y+i*2+Math.round(p[1]),R[2]*2,Math.max(1,c*2+Math.round(q[1])-Math.round(p[1])));
    else g.drawImage(im,R[0]+i,R[1],c,R[3],X+i*2,Y+Math.round(p[1]),c*2,R[3]*2);p=q}g.restore()}}
drawCat=(f=>k=>{const b=STORY.on&&k&&k.brz&&k.brz.b;if(!b||k.down)return f(k);const o=streamRegion(STORY.room),u=o?brOn(b,k.x-SX+o.x,k.y-SY+o.y):null;if(u==null)return f(k);const[a,c]=brAt(b,u);g.save();g.translate(Math.round(a),Math.round(c));try{f(k)}finally{g.restore()}})(drawCat);
if(typeof groundAt!="undefined")groundAt=(f=>(x,y)=>STORY.on&&cats.some(k=>k&&k.brz)&&BR.L.some(b=>{const o=streamRegion(STORY.room);return o&&brOn(b,x+o.x,y+o.y)!=null})?"wood":f(x,y))(groundAt);
/* the Broken Ring, where the western ledge ends. A mini boss goes here: a pack in maps.js at these world coordinates */
const CNR={x:9584,y:-830,rx:420,ry:210,name:"The Broken Ring"};
stStep=(f=>dt=>{f(dt);if(!STORY.on||STORY.room!=="timber"&&STORY.room!=="divide"||STORY.mode!=="play"||STORY.talk||STORY.been.has(CNR.name))return;if(((cnX()-CNR.x)/CNR.rx)**2+((cnY()-CNR.y)/CNR.ry)**2<1){STORY.been.add(CNR.name);STORY.place={n:CNR.name,t:0};tone(196,1.2,"triangle",.04,-20);tone(98,1.6,"sine",.05,0)}})(stStep);
/* on the western ledge the camera stops short of the Iron Gate's snow, which begins at 7800; it comes in gently on the way out of the forest */
streamClamp=(f=>(C,a,b)=>{const q=f(C,a,b);if((STORY.room==="timber"||STORY.room==="divide")&&!HVN.sc){const x=cnX(),y=cnY(),w=clamp((2100-y)/700,0,1);if(x>7900&&w>0){const o=streamRegion(STORY.room);C.x=Math.max(C.x,lerp(x-a-400,7850+a,w*w*(3-2*w))-o.x+SX)}}return q})(streamClamp);
