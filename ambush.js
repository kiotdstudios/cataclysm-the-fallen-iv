"use strict";
/* STORY FOES. The dogs live on the map: standing guard or pacing a path, there to be seen, sneaked past or taken by surprise. Nothing walls the player in.
   Each dog has only his own eyes: he comes when Shadow gets close to him, and the rest of his pack stay at their posts until he gets close to them too.
   One that is after him will follow over the bridges. Run far enough and he goes home. A pack stays beaten once all of it has fallen.
   PACKS[room]: id; foes {t type, x, y, look [dx,dy] or path [[x,y],[x,y]], and hp, gd, sc, mini to change one}; when(F) if it is there at all; back, where Shadow wakes if he falls to it before his first bowl.
   All places are the area's own map pixels. mini is a lesser ronin: single cuts and one dash. AMBUSH is true while anybody is after him. */
var AMBUSH=false;
/* who stands where comes from maps.js, by way of mapkit.js; place them with the map editor */
const PACKS=MK.packs();
const NAMES={ronin:["BLIND RONIN","He hears every step. Strike after his third dash!","#ff6b6b"],breaker:["BONE BREAKER","Dodge the big smash, then hit him while his sword is stuck!","#ff9a4a"],poodle:["CRIMSON THREAD","Slash the glowing threads before he pulls them!","#ff2b4a"],redhound:["RED HOUND","Slash his gates shut, and get out of the ring of teeth!","#ff2038"],maw:["IRON MAW","Hit him while his cleaver is stuck, or let him run into a wall!","#ff7a1f"]};
const AMB={on:new Set(),tries:{},from:null,go:0,down:0,left:0};
const packOf=id=>(PACKS[STORY.room]||[]).find(p=>p.id==id),packDogs=id=>dogs.filter(d=>d.gp==id&&!d.dead),hunting=()=>dogs.filter(d=>!d.dead&&d.gm&&!d.nap);
/* does the straight way from one place to another cross the river */
function wetLine(x1,y1,x2,y2){for(let i=1;i<16;i++)if(isWet(x1+(x2-x1)*i/16-SX,y1+(y2-y1)*i/16-SY))return true;return false}
function ambPlace(p){AMB.on.add(p.id);const keepF=[fxs,parts,rings,callouts].map(a=>a.slice());roninMet=breakerMet=true;if(p.foes.some(f=>f.t=="poodle")){poodleMet=true;pdMeet()}
  for(const f of p.foes){const a=f.path?f.path[0]:[f.x,f.y];spawnDog(f.t,{x:SX+a[0],y:SY+a[1]});const d=dogs[dogs.length-1];Object.assign(d,{gp:p.id,nap:1,see:0,spawn:0,el:false,hx:d.x,hy:d.y,path:f.path,pi:1,pw:rnd(0,1.5),les:f.les,mini:f.mini,lx:(f.look||[1,.3])[0],ly:(f.look||[1,.3])[1],hold:0});
    if(f.hp)d.hp=d.max=f.t==="witch"?f.hp:Math.max(1,Math.round(f.hp*dm().hp));if(f.gd)d.gd=d.gm=f.gd;if(f.sc)d.sc=f.sc;MK.applyRank(d,f);if(typeof ESTATS!="undefined")ESTATS.apply(d,f)}
  [fxs,parts,rings,callouts]=keepF}
function ambWake(id,by){const L=[by].filter(d=>d&&d.nap&&!d.dead),k=cats[0];if(!L.length)return;const first=!packDogs(id).some(d=>d.woke);by.woke=1;if(!AMBUSH){AMBUSH=true;AMB.from=(packOf(id)||{}).back||[k.x-SX,k.y-SY];AMB.go=0;combo=0;STORY.near=null;STORY.place=null;STORY.title=null}
  for(const d of L){d.nap=0;d.see=0;d.spd=d.sp0||d.spd;d.ai.cd=rnd(.18,.45);d.hopT=rnd(1,2);floatText(d.x,d.y-(d.type=="ronin"?106:d.type=="maw"?240:d.type=="redhound"?246:d.type=="oracle"?262:d.type=="ffang"?222:d.type=="tmaw"?226:d.type=="marshal"?226:124),"!","#ff5a5a",true);const n=NAMES[d.type];if(n&&!d.mini){d.hold=time+1.6;d.ai.cd=1.8;if(d.elite||!STORY.flags["met_"+d.type]){STORY.flags["met_"+d.type]=1;callouts.push({s:n[0],sub:d.elite?ETIP[d.stage]:n[1],col:n[2],t:2.4,m:2.4,o:0})}}}
  tone(150,.3,"sawtooth",.05,-60);tone(620,.14,"square",.03,260);addShake(3);
  /* a pack that has beaten him before leaves food lying about */
  const t=first&&dm().food?AMB.tries[id]||0:0,c=L[0];for(let i=0;i<Math.min(2,t);i++)for(let n=0;n<40;n++){const a=rnd(0,TAU),x=c.hx+Math.cos(a)*rnd(60,150),y=c.hy+Math.sin(a)*rnd(50,120);if(stFree(x,y)&&!isWet(x-SX,y-SY)){drops.push(Object.assign(mkDrop(x,y,"fish"),{x,y,life:40}));break}}}
function ambWipe(){dogs=[];zones=[];eps=[];shocks=[];threads=[];cages=[];fires=[];mwReset();AMB.on.clear();AMBUSH=false}
function ambHome(d){const f=packOf(d.gp);d.x=d.hx;d.y=d.hy;d.nap=1;d.see=0;d.hp=d.max;d.gd=d.gm;d.vx=d.vy=0;d.stun=0;d.far=0;d.pi=1;aiReset(d,9);if(d.rage){d.rage=0;if(isMw(d))d.sp0/=1.2;else if(d.type=="poodle")d.sh="poodle";d.spd=d.sp0}}
function ambStep(dt){const k=cats[0],F=STORY.flags;if(!k)return;AMB.go=Math.max(0,AMB.go-dt);
  if(cats.every(q=>q.down)){AMB.down+=dt;if(AMB.down>2.1&&!STORY.fadeTo){AMB.down=-9;STORY.fadeTo=()=>{for(const id of new Set(hunting().map(d=>d.gp)))AMB.tries[id]=(AMB.tries[id]||0)+1;ambWipe();callouts=[];drops=drops.filter(p=>p===HP.food);const B=svBack();Object.assign(k,{down:false,hp:k.mhp,inv:2.5,dnT:0,vx:0,vy:0,dash:0,rush:null,atk:0,lk:0,sta:1,tired:false});k.x=STORY.px=SX+B[0];k.y=STORY.py=SY+B[1];STORY.cam.x=k.x;STORY.cam.y=k.y-30;if(typeof COOP!=="undefined")COOP.rest();floatText(k.x,k.y-80,"Again.","#d9b8ff",true)}}return}
  AMB.down=0;
  for(const p of PACKS[STORY.room]||[])if(!AMB.on.has(p.id)&&!F["amb_"+p.id]&&(!p.when||p.when(F)))ambPlace(p);
  const calm=STORY.mode!="play"||STORY.talk||STORY.fadeTo||STORY.fade>.1||STORY.card;
  for(const d of dogs){if(d.dead||!d.gp)continue;const k=typeof COOP!=="undefined"&&COOP.guest()?COOP.nearest(d):cats[0],q=dist(d,k);
    if(d.nap){/* on watch */
      if(d.path){const t=d.path[d.pi],x=SX+t[0]-d.x,y=SY+t[1]-d.y,m=Math.hypot(x,y);if(m<6){d.pw-=dt;d.vx=d.vy=0;if(d.pw<=0){d.pi=1-d.pi;d.pw=rnd(1,2.2)}}else{d.lx=x/m;d.ly=y/m;d.vx=d.lx*62;d.vy=d.ly*62}}
      else{d.vx=d.vy=0;if(Math.abs(d.x-d.hx)+Math.abs(d.y-d.hy)>3){d.x+=(d.hx-d.x)*dt*2;d.y+=(d.hy-d.y)*dt*2}}
      d.fx=d.lx;d.fy=d.ly;if(calm)continue;
      const seen=cats.filter(k=>!k.down).some(k=>{const q=dist(d,k),front=Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),Math.atan2(d.ly,d.lx)))<1.55,R=(front?385:k.sprint?310:190)*dm().see*(d.rank?.see||1),hidden=k.i===0&&typeof TF!=="undefined"&&TF.hide&&q>85;return q<R&&!hidden&&!wetLine(d.x,d.y,k.x,k.y)&&!apart(d,k)});
      d.see=clamp((d.see||0)+(seen?dt*(q<170?12:5)*(d.rank?.react||1):-dt*2),0,1);if(d.see>=1)ambWake(d.gp,d);continue}
    /* on the hunt: round by the bridge when the river is in the way */
    if(!(d.stun>0)&&d.ai.st=="chase"&&wetLine(d.x,d.y,k.x,k.y)){let b=null,bs=1e9;const W0=d.x-SX<1130;for(const[a,e]of[[[1012,446],[1290,440]],[[978,1028],[1230,1028]]]){const n=W0?a:e,f=W0?e:a,s=Math.hypot(n[0]+SX-d.x,n[1]+SY-d.y)+Math.hypot(f[0]+SX-k.x,f[1]+SY-k.y);if(s<bs){bs=s;b=[n,f,a[1]]}}
      const on=Math.abs(d.y-SY-b[2])<26&&d.x-SX>980&&d.x-SX<1285,t=on?(W0==(k.x-SX<1130)?b[0]:b[1]):b[0],x=SX+t[0]-d.x,y=SY+t[1]-d.y,m=Math.hypot(x,y)||1;d.vx=x/m*190;d.vy=y/m*190;d.fx=x/m;d.fy=y/m;d.ai.cd=Math.max(d.ai.cd,.35)}
    d.far=q>680?(d.far||0)+dt:0;if(d.far>2.5&&(Math.abs(d.hx-k.x)>700||Math.abs(d.hy-k.y)>430))ambHome(d)}
  const H=hunting();
  if(AMBUSH){STORY.near=null;/* no talking in the middle of a fight, so the same button only swings */
    for(const p of PACKS[STORY.room]||[])if(AMB.on.has(p.id)&&!F["amb_"+p.id]&&!packDogs(p.id).length){F["amb_"+p.id]=1;AMB.tries[p.id]=0;AMB.won=1}
    if(!H.length){AMBUSH=false;if(AMB.won){AMB.won=0;AMB.go=5;zones=[];eps=[];shocks=[];slow=Math.max(slow,.45);k.lk=0;callouts=[{s:"CLEARED!",sub:k.hp<k.mhp?"You catch your breath":"",col:"#ffe27a",t:1.5,m:1.5,o:0}];for(const p of cats)if(!p.down&&p.hp<p.mhp){p.hp++;floatText(p.x,p.y-66,"+1 HEART","#ff6b81",true)}k.cheer=.5;SFX.perfect();tone(523,.2,"triangle",.05);tone(784,.45,"triangle",.05,60)}}}}
/* a dog on watch neither chases nor strikes */
update=(f=>dt=>{const S=STORY.on&&state=="play";if(S)for(const d of dogs)if(d.nap){d.spd=0;d.ai.cd=9;d.hopT=9;d.stun=0}f(dt);if(S&&STORY.on&&state=="play")ambStep(Math.min(dt,.05))})(update);
readPlayer=(f=>i=>{const o=f(i);if(AMBUSH)stIn.okp=false;return o})(readPlayer);
stRoom=(f=>(r,at)=>{AMBUSH=false;AMB.on.clear();AMB.go=0;AMB.down=0;f(r,at);threads=[];cages=[];zones=[];eps=[];mwReset()})(stRoom);
startStory=(f=>w=>{AMB.tries={};AMB.on.clear();return f(w)})(startStory);
endStory=(f=>()=>{ambWipe();f()})(endStory);
/* his power only comes back with the shards, so no scrolls fall here */
mkDrop=(f=>(x,y,t)=>{const d=f(x,y,t);if(STORY.on&&d.t=="scroll")d.t="fish";return d})(mkDrop);
/* the easier ronin is told apart by his blindfold, standing, fighting or falling */
drawDog=(f=>d=>{easyR=d.mini==1&&d.type=="ronin";try{f(d)}finally{easyR=false}})(drawDog);
slice=(f=>(d,...a)=>{easyR=d.mini==1&&d.type=="ronin";try{f(d,...a)}finally{easyR=false}})(slice);
/* a question mark fills while a dog is making up his mind */
drawDog=(f=>d=>{f(d);if(d.nap&&d.see>.05)txt("?",d.x,d.y-(d.type=="ronin"?100:d.type=="maw"?236:d.type=="redhound"?240:d.type=="ffang"?214:d.type=="tmaw"||d.type=="marshal"?220:128),22+d.see*14,d.see>.6?"#ff9a4a":"#ffe6b0")})(drawDog);
/* how many are after him, where the ones off screen are, and the arrow that says where to go next */
drawHUD=(f=>()=>{f();if(!STORY.on||STORY.card)return;if(!STORY.talk)mwBar();
  if(AMBUSH){const H=hunting(),n=H.length,X=TOUCH.on?W/2+60:W-34,w=1+Math.abs(spr("amb",0))*.1;if(n!=AMB.left){AMB.left=n;nudge("amb",6)}/* the boss has his own bar */if(n&&!(n==1&&(isMw(H[0])||isRh(H[0])||H[0].type=="oracle"||H[0].type=="ffang"||H[0].type=="ffang"))){g.save();g.translate(X,166+(TOUCH.qy||0));g.scale(w,w);txt(n+(n==1?" demon":" demons")+" on you",0,0,22,"#ffb0b8","right");g.restore()}
    for(const d of H){const s=stScreen(d.x,d.y-20);if(s[0]>10&&s[0]<W-10&&s[1]>10&&s[1]<H0()-10)continue;const a=Math.atan2(s[1]-H0()/2,s[0]-W/2),x=clamp(s[0],34,W-34),y=clamp(s[1],118,H0()-34),hot=d.ai.st=="wind"&&Math.sin(UI.rt*24)>0;g.save();g.translate(x,y);g.rotate(a);for(const[c,z]of[["#14080f",1.35],[hot?"#fff":"#ff4a5a",1]]){g.fillStyle=c;g.beginPath();g.moveTo(16*z,0);g.lineTo(-10*z,-13*z);g.lineTo(-4*z,0);g.lineTo(-10*z,13*z);g.fill()}g.restore()}}
  else if(AMB.go>0&&!STORY.talk&&STORY.room=="stair"){const p=stLead(),s=stScreen(SX+p[0],SY+p[1]),a=Math.atan2(s[1]-H/2,s[0]-W/2),b=Math.abs(Math.sin(UI.rt*5))*16,x=W/2+Math.cos(a)*(330+b),y=H/2+Math.sin(a)*(215+b),e=clamp(AMB.go*2,0,1)*clamp((5-AMB.go-.9)*3,0,1);if(e>0){g.save();g.globalAlpha=e;big("GO",x,y+16,54);g.translate(x+Math.cos(a)*78,y+Math.sin(a)*58);g.rotate(a);
    for(const[c,z]of[["#14080f",1.28],["#ffc84a",1]]){g.fillStyle=c;g.beginPath();g.moveTo(26*z,0);g.lineTo(-10*z,-25*z);g.lineTo(-10*z,-10*z);g.lineTo(-28*z,-10*z);g.lineTo(-28*z,10*z);g.lineTo(-10*z,10*z);g.lineTo(-10*z,25*z);g.fill()}g.restore()}}})(drawHUD);
const H0=()=>H;

