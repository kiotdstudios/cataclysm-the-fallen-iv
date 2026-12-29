"use strict";
/* STORY COMBAT. Story fights are duels, not a swarm: few foes, each one dangerous, and mashing loses. Swarm Mode never runs any of this.
   - Foes guard. A light cut on a ready foe is blocked, and a second one is answered. Heavy cuts wear the guard down until it breaks.
   - A foe is open while he recovers from his own attack, while stunned, after a parry, and to the counter that follows a perfect dodge.
   - White flash: swing just then, after a calm moment, to parry. Red glow: cannot be parried, dodge it.
   - Nobody waits his turn: every foe closes in and strikes when he can. The only courtesy is that two blows never land in the same instant, so each can be read.
   - Every swing costs stamina, and a blocked one costs more. */
const DUEL={pup:{hp:3,gd:1},dog:{hp:6,gd:1.6},ghost:{hp:6,gd:1,slip:1},ronin:{hp:18,gd:3},brute:{hp:14,gd:3},breaker:{hp:18,gd:4},poodle:{hp:28,gd:3},puppet:{hp:2,gd:0},boss:{hp:60,gd:6},maw:{hp:52,gd:5},redhound:{hp:46,gd:4}};
const REDM=new Set(["pounce","charge","phase","flash","slam","smash","rain","stitch","stab","yank","cage","mwsmash","mwcharge","mwroar","rhgate","rhleash"]),SOFTM=new Set(["howl","blink","fan","summon","strings","wool","rage","mwrage","rhwide","rhpack","rhcut"]);
const FRESH=.42;/* seconds: how early a parry may be swung, and how long the sword must rest first */
const DU={step:0,t:0,miss:0};
const duel=()=>window.STORY!==undefined&&STORY.on&&!NET.role;
const isOpen=(k,d)=>d.stun>0||d.air||d.ai.st=="rec"||k.ctr>0;
const clang=(k,d,hard)=>{const x=(k.x+d.x)/2,y=(k.y+d.y)/2-18;tone(hard?1500:2100,.06,"square",.035,-300);tone(hard?700:980,.12,"triangle",.05,-120);noise(.05,.05,5200);fxs.push({k:"star",x,y,a:rnd(0,1),r:hard?54:38,col:"#fff",st:4,t:.16,m:.16});for(let i=0;i<8;i++)P({x,y,vx:rnd(-260,260),vy:rnd(-260,120),grav:500,life:rnd(.15,.35),size:rnd(2,4),col:pick(["#fff","#ffe2a0","#ffb860"]),glow:true})};
spawnDog=(f=>(t,at)=>{const n=dogs.length;f(t,at);if(!duel())return;for(const d of dogs.slice(n)){const q=DUEL[d.type];if(!q)continue;d.hp=d.max=Math.max(1,Math.round(q.hp*dm().hp));d.gd=d.gm=q.gd;d.gt=0;d.sp0=d.spd;d.ai.cd=rnd(.8,1.6);d.hold=0}})(spawnDog);
/* swinging costs breath; an empty bar means no swing at all */
startSlash=(f=>(k,kind="")=>{if(duel()&&AMBUSH&&kind!="s"){const c=kind=="h"?.28:.13,s=k.sta==null?1:k.sta;if(k.tired||s<c){if(!(k.wnd>time)){k.wnd=time+.9;floatText(k.x,k.y-60,"winded","#ffd1dc")}k.atkBuf=0;return}k.sta=s-c;if(k.sta<.04)k.tired=true}
  k.fresh=time-(k.swAt==null?-9:k.swAt)>FRESH;k.swAt=time;f(k,kind)})(startSlash);
/* what a cut does depends on whether he is ready for it */
slashHit=(f=>(k,d,s)=>{if(!duel()||d.dead||s.src||!d.gm)return f(k,d,s);const hv=k.upp||s.dmg>=2||k.atkM>.4;
  /* he never saw it coming */
  if(d.nap){ambWake(d.gp,d);d.stun=1.5;d.gd=0;d.hold=0;s.dmg+=3;s.kb*=.35;floatText(d.x,d.y-d.r*2.4-30,"SURPRISE!","#ffe27a",true);SFX.perfect();return f(k,d,s)}
  if(isOpen(k,d)&&!(DU.step==1&&!(d.stun>0))){if(k.ctr>0&&!(d.stun>0)){d.stun=Math.max(d.stun,1);d.gd=0;d.gt=0}s.kb*=.35;return f(k,d,s)}
  /* with the moon back, a dash cuts on its way through */
  if(k.dash>0&&!(k.atk>0)&&!k.rush){d.gt=0;return dmgDog(d,1,k,0,0,"sword")}
  const wind=d.ai.st=="wind"||d.ai.st=="act",a=Math.atan2(k.y-d.y,k.x-d.x);
  if(DUEL[d.type].slip&&!hv&&!wind&&!(d.slT>time)){d.slT=time+1.5;const r=Math.random()<.5?1:-1;for(const z of[r,-r]){const x=d.x+Math.cos(a+z*1.5)*120,y=d.y+Math.sin(a+z*1.5)*100;if(stFree(x,y)){burst(d.x,d.y,"#b04aff",12,220,{glow:true,life:.35});trail(d,.6);d.x=x;d.y=y;burst(x,y,"#b04aff",12,220,{glow:true,life:.35});break}}floatText(d.x,d.y-60,"missed","#d9b8ff");return}
  d.gt=0;d.flash=.05;d.fx=Math.cos(a);d.fy=Math.sin(a);
  /* a second heavy right behind the first is read: he slides out of it and cuts back */
  if(hv&&!k.rush&&!wind&&d.hvT>time&&d.type!="breaker"&&d.type!="brute"&&d.type!="boss"&&d.type!="maw"&&d.type!="redhound"&&DU.step!=2){d.hvT=0;for(const z of[Math.random()<.5?1:-1,0]){const r=z||1,x=d.x+Math.cos(a+r*1.9)*76,y=d.y+Math.sin(a+r*1.9)*62;if(stFree(x,y)){trail(d,.6);d.x=x;d.y=y;break}}burst(d.x,d.y+10,"#e8d6aa",9,170,{life:.35,size:5});floatText(d.x,d.y-d.r*2.4-18,"read you","#ffb0a0");startAtk(d,d.type=="ronin"?"iai":d.type=="poodle"?"jab":"claw",k);d.ai.w=.4;return}
  if(hv){d.hvT=time+1.5;d.gd-=k.rush?2:1;clang(k,d,true);addShake(5);stop(.05);
    if(d.gd<=.01&&DU.step!=1){d.gd=0;d.stun=1.7;aiReset(d,1);d.vx=-Math.cos(a)*260;d.vy=-Math.sin(a)*260;floatText(d.x,d.y-d.r*2.4-20,"GUARD BROKEN","#ffe2a0",true);ring(d.x,d.y-10,110,"#ffe2a0",.35,8);SFX.parry();if(DU.step==2)lessonDone();return}
    if(!wind){d.vx-=Math.cos(a)*200;d.vy-=Math.sin(a)*200;d.ai.cd=Math.max(d.ai.cd||0,.35)}k.vx*=.2;k.vy*=.2;return}
  /* a light cut: chips a foe who is busy winding up, never stops him; rings off one who is ready */
  if(wind){d.gd=Math.max(.2,d.gd-.15);if(DU.step!=1)dmgDog(d,.5,k,0,0,"sword");clang(k,d);return}
  d.gd=Math.max(.2,d.gd-.12);clang(k,d);k.sta=Math.max(0,(k.sta==null?1:k.sta)-.1);if(k.sta<=0)k.tired=true;k.vx=Math.cos(a)*230;k.vy=Math.sin(a)*230;k.atkBuf=0;if(!(d.blT>time)){d.blT=time+.5;floatText(d.x,d.y-d.r*2.4-18,"blocked","#cfd6e6")}
  d.bk=(d.bkT>time?d.bk||0:0)+1;d.bkT=time+1.6;if(d.bk>=(d.type=="poodle"?1:2)&&!(d.spawn>0)){d.bk=0;const m=d.type=="ronin"?"iai":d.type=="breaker"?"cleave":d.type=="maw"?"mwcut":d.type=="redhound"?"rhsaw":d.type=="poodle"?"jab":"claw";startAtk(d,m,k);d.ai.w=d.type=="maw"?.55:.36;d.ai.rip=1}})(slashHit);
/* parry, or take it */
foeHit=(f=>(k,d,x,y)=>{if(!duel()||!d)return f(k,d,x,y);if(k.inv>0||k.down)return false;const ty=d.ai&&d.ai.type;
  if(!REDM.has(ty)&&k.swAt!=null&&k.fresh&&time-k.swAt<dm().par){parry(k,d);d.vx*=.3;d.vy*=.3;d.stun=1.9;d.gd=0;d.gt=0;aiReset(d,1.1);k.sta=Math.min(1,(k.sta||0)+.4);k.tired=false;slow=Math.max(slow,.14);DU.miss=0;if(DU.step==1)lessonDone();return true}
  if(REDM.has(ty)&&dm().red>1&&k.hp>1&&!k.shield&&!DU.step)k.hp--;hurtCat(k,d);return true})(foeHit);
/* while he is still learning, the last heart is safe */
hurtCat=(f=>(k,d)=>{if(duel()&&DU.step){DU.miss++;if(k.hp<=1&&DU.miss<5){k.hp++;f(k,d);return}}f(k,d)})(hurtCat);
/* the teacher cannot fall before the lesson is over */
dmgDog=(f=>(d,n,...a)=>{if(d.les&&duel()&&!(STORY.flags.les1&&STORY.flags.les2&&STORY.flags.les3))n=Math.min(n,Math.max(0,d.hp-1));f(d,n,...a)})(dmgDog);
/* everyone attacks; strikes are held for uneven beats so they have to be watched */
chooseAtk=(f=>(d,q)=>{if(!duel()||!d.gm)return f(d,q);if(d.nap)return null;if(d.les&&DU.step){return DU.step==3?(q>110&&q<430?"flash":null):q<d.r+76?"iai":null}return f(d,q)})(chooseAtk);
startAtk=(f=>(d,ty,t)=>{f(d,ty,t);if(!duel()||!d.gm)return;const A=d.ai;if(d.mini)A.chain=2;A.w=(ty=="iai"?.6:ty=="claw"?.56:A.w)*rnd(1,1.4)*dm().w;if(DU.step)A.w=Math.max(A.w,.75);A.r*=1.35;for(let n=0;n<4;n++){if(!dogs.some(o=>o!==d&&!o.dead&&o.ai.st=="wind"&&Math.abs(o.ai.w-o.ai.t-A.w)<.26))break;A.w+=.14}for(const z of zones)if(z.o===d&&!z.done&&z.slam)z.t=z.m=A.w;A.gl=0;if(REDM.has(ty))tone(92,.4,"sawtooth",.05,-20)})(startAtk);
/* ---------- the lesson: parry, then guard break, then dodge, all from the first dog on the stairs ---------- */
const btn=n=>TOUCH.on?{t:"Attack",h:"Heavy",a:"Dodge"}[n]:pads().length?pb(n):{t:"F or left click",h:"Q or right click",a:"Space"}[n];
const lesTxt=n=>[null,["White flash: parry",()=>"Wait for it, then hit "+btn("t")+" once.","katanas"],["He blocks light cuts",()=>"Break his guard with "+btn("h")+".","shield"],["Red glow: can't be parried",()=>"Dodge with "+btn("a")+" as he rushes you.","bomb"]][n];
function lessonStart(n){DU.step=n;DU.t=0;DU.miss=0;const L=lesTxt(n);hpTip(L[0],L[1](),L[2])}
function lessonDone(){const n=DU.step;if(!n)return;DU.step=0;DU.rest=time+.9;STORY.flags["les"+n]=1;HP.tip=null;const k=cats[0];floatText(k.x,k.y-104,["","Clean.","","Too slow for you."][n],"#ffe27a",true);SFX.perfect()}
perfect=(f=>(k,o)=>{f(k,o);if(duel()){DU.miss=0;if(DU.step==3)lessonDone()}})(perfect);
function duelStep(dt){const k=cats[0],L=dogs.filter(d=>!d.dead&&d.gm);if(!L.length){if(!AMBUSH&&DU.step){DU.step=0;HP.tip=null}return}
  {const T=L.find(d=>d.les&&!d.nap),F=STORY.flags;if(T&&!DU.step&&!(T.stun>0)&&!(DU.rest>time)){const n=[1,2,3].find(i=>!F["les"+i]);if(n)lessonStart(n)}if(!T&&DU.step){DU.step=0;HP.tip=null}}
  if(DU.step){DU.t+=dt;HP.t=Math.min(HP.t,1);/* nobody is kept in class for ever */if(DU.t>26||DU.miss>6){STORY.flags["les"+DU.step]=1;DU.step=0;HP.tip=null}
    if(DU.step==3)for(const d of L)if(d.ai.type=="flash"&&d.ai.st=="rec"&&!d.ai.hit.size&&!d.ai.ok){d.ai.ok=1;if(k.dashAt>time-1.2)lessonDone();break}}
  for(const d of L){if(d.nap)continue;const q=dist(d,k);d.gt+=dt;if(d.gt>2.4&&!(d.stun>0))d.gd=Math.min(d.gm,d.gd+dt*.7);if(d.stun>0)d.wasS=1;else if(d.wasS){d.wasS=0;d.gd=d.gm}
    if(d.hold>time)d.ai.cd=Math.max(d.ai.cd||0,.4);d.spd=d.hold>time?d.sp0*(q<260?-.25:.3):DU.step==3?(q<185?-d.sp0*1.3:d.sp0*.6):d.sp0*1.25;
    const A=d.ai;if(A.st=="wind"&&!SOFTM.has(A.type)){const left=A.w-A.t;if(!A.gl&&left<Math.min(.34,dm().par+.04)){A.gl=1;const r=REDM.has(A.type);DU.fl=time;A.gt=time;if(!r){tone(2300,.09,"triangle",.07,500)}}}}}
dashCat=(f=>(k,i)=>{const w=k.dash;f(k,i);if(k.dash>w)k.dashAt=time})(dashCat);
update=(f=>dt=>{if(duel()&&state=="play"&&cats[0])duelStep(Math.min(dt,.05));f(dt)})(update);
startStory=(f=>w=>{Object.assign(DU,{step:0,t:0,miss:0});return f(w)})(startStory);
/* the two signals: PixelLab's burst in clean white, or in red */
const GLINT={};function glint(r,x,y,sz,a){if(!IMG.vfx)return;const s=IMG.vfx.height,k=r?"r":"w";if(!GLINT[k])GLINT[k]=recolour(IMG.vfx,7*s,0,s,s,r?["#8a0014","#ff1a2e","#ffd0d4"]:["#1d2f7a","#dcefff","#ffffff"]);g.save();g.globalAlpha=clamp(a,0,1);g.imageSmoothingEnabled=false;g.translate(x,y);g.rotate(.2);g.drawImage(GLINT[k],-sz/2,-sz/2,sz,sz);g.restore()}
const eyeY=d=>d.y-(d.z||0)-(isPd(d)?84:d.sh=="maw"?172:d.sh=="redhound"?104:d.sh=="breaker"?88:d.sh=="ronin"?62:d.r*1.5+12);
/* red ring for the whole wind-up, and the guard shown as small steel studs over the health bar */
drawDog=(f=>d=>{const A=d.ai,on=duel()&&d.gm&&!(d.spawn>0);if(on&&AH.on&&A&&A.st=="wind"&&REDM.has(A.type)){const p=clamp(A.t/A.w,0,1);const R=d.r*1.9+8;g.save();g.globalAlpha=.35+.4*p;g.fillStyle="#ff1a2e";g.beginPath();g.ellipse(d.x,d.y+8,R*p,R*p*.45,0,0,TAU);g.fill();g.globalAlpha=.95;g.strokeStyle="#ff1a2e";g.lineWidth=4+2*Math.sin(time*20);g.beginPath();g.ellipse(d.x,d.y+8,R,R*.45,0,0,TAU);g.stroke();g.restore();glow(d.x,d.y-20,d.r*2.4,"#ff1a2e",.4+.4*p)}
  f(d);if(!on||d.dead)return;if(A&&A.st=="wind"&&A.gl){const e=time-A.gt,r=REDM.has(A.type),u=Math.min(1,e/.07),x=d.x+(d.fx||0)*18,y=eyeY(d);if(!r)glow(x,y,70*u,"#bfe0ff",.6);glint(r,x,y,(r?52:104)*u*(1-.25*clamp((e-.12)/.2,0,1)),1-clamp((e-.24)/.12,0,1))}
  if(d.max>2&&!d.nap&&!(d.stun>0)){const n=Math.ceil(d.gm),y=d.y-(d.z||0)-(isPd(d)?122:d.sh=="maw"?222:d.sh=="redhound"?140:d.sh=="breaker"?118:d.sh=="ronin"?100:d.r*2.1)-9;for(let i=0;i<n;i++){const x=d.x+(i-(n-1)/2)*13,v=clamp(d.gd-i,0,1);g.fillStyle="#14080f";g.fillRect(x-6,y-3,12,7);g.fillStyle=v>.15?"#dfe6f4":"#4a4458";g.fillRect(x-5,y-2,Math.max(v>.15?3:10,10*v),5)}}})(drawDog);
