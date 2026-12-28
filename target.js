"use strict";
/* TARGETING. In Story, Shadow always has somebody marked: the nearest foe, or the one the stick leans toward. His cuts go there by themselves.
   Locking on holds one foe until he drops: the Target button or T picks the marked one, again for the next, and past the last lets go. On a phone, tap a dog. */
const TG={cur:null};
const tgList=()=>dogs.filter(d=>!d.dead&&!(d.spawn>0));
function tgPick(k){const i=k.inp||{x:0,y:0},m=Math.hypot(i.x,i.y)>.3,a=Math.atan2(i.y,i.x);let b=null,bs=1e9;for(const d of tgList()){const q=dist(k,d);if(q>(d.nap?230:430)||wetLine(k.x,k.y,d.x,d.y)&&q>150)continue;let s=q+(m?Math.abs(angDiff(Math.atan2(d.y-k.y,d.x-k.x),a))*110:0)-(d===TG.cur?70:0)+(d.nap?120:0);if(s<bs){bs=s;b=d}}return b}
let tgId=0;function tgLock(k,d){if(d&&!d.id)d.id="s"+ ++tgId;k.lk=d?d.id:0;tone(d?880:360,.06,"triangle",.05,d?220:-80)}
/* the button: marked one, then each of the others from near to far, then off */
function tgNext(k){const L=tgList().filter(d=>dist(k,d)<700&&!(d.nap&&dist(k,d)>320)).sort((a,b)=>dist(k,a)-dist(k,b));if(!L.length){tgLock(k,null);return}
  if(!k.lk){TG.seen=new Set();const d=STORY.on&&TG.cur&&L.includes(TG.cur)?TG.cur:L[0];TG.seen.add(d);tgLock(k,d);return}
  const n=L.find(d=>!(TG.seen&&TG.seen.has(d))&&d.id!=k.lk);if(n){(TG.seen||(TG.seen=new Set())).add(n);tgLock(k,n)}else tgLock(k,null)}
lockStep=(f=>(k,inp)=>{if(NET.role||!(STORY.on||slots[k.i].dev=="touch"))return f(k,inp);if(!inp.k)TG.held=0;if(inp.kp&&!TG.held||TG.tap&&slots[k.i].dev=="touch"){TG.held=TG.tap;TG.tap=0;tgNext(k);}f(k,inp.kp?Object.assign({},inp,{kp:false}):inp)})(lockStep);
aimAngle=(f=>(k,r=240)=>{if(duel()&&!k.lk){const i=k.inp||{};if(!(Math.hypot(i.ax||0,i.ay||0)>.35)){const d=TG.cur;if(d&&!d.dead&&dogs.includes(d)&&dist(k,d)<Math.max(260,r))return Math.atan2(d.y-k.y,d.x-k.x)}}return f(k,r)})(aimAngle);
update=(f=>dt=>{f(dt);const k=cats[0];TG.cur=duel()&&state=="play"&&k&&!k.down?(lockOf(k)||tgPick(k)):null})(update);
/* four small corners round the marked foe; the turning ring means locked on */
drawLocks=(f=>()=>{f();const k=cats[0],d=TG.cur;if(!d||!k||k.lk||d.dead)return;const h=d.type=="ronin"?34:44,w=d.type=="ronin"?26:34,x=d.x,y=d.y-h+8-(d.z||0),o=2*Math.sin(time*6),L=9;g.save();g.globalAlpha=d.nap?.5:.95;g.lineCap="square";for(const[c,z]of[["#14080f",6],[d.nap?"#cfd6e6":"#fff6da",3]]){g.strokeStyle=c;g.lineWidth=z;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const X=x+a*(w+o),Y=y+b*(h+o);g.beginPath();g.moveTo(X-a*L,Y);g.lineTo(X,Y);g.lineTo(X,Y-b*L);g.stroke()}}g.restore()})(drawLocks);
/* lean the view toward the locked foe, so both stay in sight */
updateCam=(f=>(...a)=>{const k=cats[0],d=STORY.on&&k&&!STORY.look&&STORY.mode=="play"&&!STORY.talk?lockOf(k):null;TG.lx=lerp(TG.lx||0,d?clamp((d.x-k.x)*.3,-150,150):0,.06);TG.ly=lerp(TG.ly||0,d?clamp((d.y-k.y)*.3,-90,90):0,.06);if(!(Math.abs(TG.lx)+Math.abs(TG.ly)>.5)||!STORY.on)return f(...a);k.x+=TG.lx;k.y+=TG.ly;const r=f(...a);k.x-=TG.lx;k.y-=TG.ly;return r})(updateCam);
if(TOUCH.on){const B=document.getElementById("bK"),up=()=>{TOUCH.k=false;B.classList.remove("dn")};
  B.addEventListener("pointerdown",()=>{TG.tap=1});/* even a tap shorter than a frame */
  setInterval(()=>{const k=cats[0];B.style.display=state=="play"?"":"none";B.classList.toggle("on",!!(k&&k.lk))},120);
  /* the pad lies over the whole picture, so taps on the game arrive through it */
  addEventListener("pointerdown",e=>{if(!(e.target===c||e.target.id=="pad")||state!="play"||paused||!cats[0]||NET.role||STORY.on&&(STORY.talk||STORY.card||STORY.mode!="play"))return;const r=c.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*W-W/2)/cam.z+cam.x,y=((e.clientY-r.top)/r.height*H-H/2)/cam.z+cam.y;let b=null,bs=110;for(const d of tgList()){const q=Math.hypot(d.x-x,d.y-26-y);if(q<bs){bs=q;b=d}}const k=cats.find(z=>slots[z.i].dev=="touch")||cats[0];if(b){tgLock(k,k.lk==b.id?null:b);TG.seen=new Set([b])}})}
