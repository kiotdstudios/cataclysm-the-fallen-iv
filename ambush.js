"use strict";
/* STORY FIGHT AREAS: cursed fire closes the way, Shadow clears the pack, the fire dies and an arrow points on.
   Each place fights once per story. `cd` is how soon a new foe may strike (seconds, from and to), `next` how few must be left before the next pack leaps in.
   x, y, rx, ry are in the area's own map pixels; `when` says if it may start; `packs` come one after another. */
var AMBUSH=false;
const FIGHTS={stair:[
  {id:"clearing",x:765,y:478,rx:262,ry:182,at:.62,sub:"They were waiting by the carts",packs:[["pup","pup","pup"],["dog","dog","pup"],["dog","dog","pup"]],cd:[.7,1.6],next:0},
  {id:"bowl",x:1778,y:1006,rx:280,ry:180,at:.86,when:F=>!F.bowl,sub:"They don't want you near the water",packs:[["dog","dog","pup","pup"],["ghost","dog","dog"],["ghost","dog","pup"]],cd:[.55,1.4],next:1},
  {id:"gate",x:1700,y:470,rx:285,ry:182,at:.74,when:F=>F.bowl,sub:"The pack is back, and it brought a brute",packs:[["dog","dog","pup","pup"],["brute","ghost","pup","pup"],["brute","dog","dog","ghost"]],cd:[.4,1],next:1}]};
const AMB={f:null,n:0,wait:0,from:null,go:0,down:0,out:0,flames:[]};
const ambIn=(f,x,y,m=1)=>{const a=(x-SX-f.x)/(f.rx*m),b=(y-SY-f.y)/(f.ry*m);return a*a+b*b<1};
/* while the fire is up it is a wall for everybody */
stFree=(f=>(x,y)=>f(x,y)&&(!AMBUSH||!AMB.f||ambIn(AMB.f,x,y)))(stFree);
let VFIRE=null;function ambFlame(o){const u=AMBUSH?clamp((time-o.t0)*2.6,0,1):clamp(1-(time-AMB.out)*2,0,1);if(u<=0)return;const x=SX+o.fx,y=o.y,z=1.5*o.s;if(Math.abs(x-cam.x)>W/2/cam.z+80||Math.abs(y-cam.y)>H/2/cam.z+130)return;
  if(!VFIRE)VFIRE=recolour(fireSheet(),0,0,FIRE.w*FIRE.n,FIRE.h,["#3a0f6e","#a03cf0","#f6d8ff"]);const fr=(Math.floor(time*FIRE.fps)+o.o)%FIRE.n,h=FIRE.h*z*(.25+.75*u);
  g.save();g.translate(x,y);g.scale(1,.4);glow(0,0,58,"#9a3cff",.42*u);g.restore();g.save();g.globalAlpha*=.92*Math.min(1,u*2);g.imageSmoothingEnabled=false;g.drawImage(VFIRE,fr*FIRE.w,0,FIRE.w,FIRE.h,x-FIRE.w*z/2,y+4-h,FIRE.w*z,h);g.restore()}
function ambSpawn(){const f=AMB.f,k=cats[0],P=f.packs[AMB.n];P.forEach((type,i)=>{let x=0,y=0,best=-1;for(let n=0;n<60;n++){const a=rnd(0,TAU),r=rnd(.35,.86),X=SX+f.x+Math.cos(a)*f.rx*r,Y=SY+f.y+Math.sin(a)*f.ry*r;if(!stFree(X,Y)||isWet(X-SX,Y-SY))continue;const q=Math.min(Math.hypot(X-k.x,Y-k.y),190)+Math.min(80,...dogs.map(d=>Math.hypot(d.x-X,d.y-Y)));if(q>best){best=q;x=X;y=Y}}
    if(best<0){x=SX+f.x;y=SY+f.y}spawnDog(type,{x,y});const d=dogs[dogs.length-1];d.spawn=.5+i*.22;d.el=false;d.ai.cd=rnd(f.cd[0],f.cd[1]);ring(x,y,70,"#b04aff",.5,6);burst(x,y,"#8a2ce0",12,190,{glow:true,life:.6})});AMB.n++;
  /* a fight he has already lost gets easier: a fish turns up with the second pack, and with the third after another try */
  if(AMB.n>1&&(f.tries||0)>=AMB.n-1){let x=k.x,y=k.y;for(let n=0;n<30;n++){const a=rnd(0,TAU),X=SX+f.x+Math.cos(a)*f.rx*.5,Y=SY+f.y+Math.sin(a)*f.ry*.5;if(stFree(X,Y)&&Math.hypot(X-k.x,Y-k.y)>90){x=X;y=Y;break}}drops.push(Object.assign(mkDrop(x,y,"fish"),{x,y,life:24}))}
  tone(150,.35,"sawtooth",.045,-60);noise(.25,.05,300)}
function ambStart(f){const k=cats[0];Object.assign(AMB,{f,n:0,wait:.55,go:0,down:0,from:[k.x-SX,k.y-SY]});AMBUSH=true;STORY.near=null;STORY.place=null;STORY.title=null;combo=0;
  AMB.flames=[];const n=Math.round((f.rx+f.ry)*3.3/44);for(let i=0;i<n;i++){const a=i/n*TAU,x=f.x+Math.cos(a)*f.rx,y=f.y+Math.sin(a)*f.ry;if(isWet(x,y))continue;let near=false;AMBUSH=false;for(const[p,q]of[[0,0],[-34,0],[34,0],[0,-26],[0,26]])near=near||stFree(SX+x+p,SY+y+q);AMBUSH=true;if(!near)continue;
    const o={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,x:-9999,y:SY+y,fx:x,o:i*7,s:.85+(i*37%10)/32,t0:time+Math.abs(Math.sin(a/2))*.25,amb:1};o.f=()=>ambFlame(o);AMB.flames.push(o)}
  props=props.filter(p=>!p.amb).concat(AMB.flames);callouts.push({s:"AMBUSH!",sub:f.sub,col:"#d59aff",t:2.2,m:2.2,o:0});addShake(8);SFX.boom();pulse(SX+f.x,SY+f.y,700,"#8a2ce0",.5);tone(98,.7,"sawtooth",.06,-30)}
function ambWipe(){dogs=[];zones=[];eps=[];shocks=[];threads=[];cages=[];fires=[]}
function ambWin(){const f=AMB.f,k=cats[0];f.tries=0;STORY.flags["amb_"+f.id]=1;AMBUSH=false;AMB.out=time;AMB.go=6;zones=[];eps=[];shocks=[];slow=Math.max(slow,.5);callouts=[];callouts.push({s:"CLEARED!",sub:k.hp<k.mhp?"You catch your breath":"The way is open",col:"#ffe27a",t:1.7,m:1.7,o:0});if(k.hp<k.mhp){k.hp++;floatText(k.x,k.y-66,"+1 HEART","#ff6b81",true)}k.cheer=.5;k.inv=Math.max(k.inv,1);
  for(const o of AMB.flames)for(let i=0;i<3;i++)P({x:SX+o.fx+rnd(-14,14),y:o.y-rnd(0,40),vx:rnd(-20,20),vy:rnd(-150,-50),life:rnd(.5,1.1),size:rnd(3,6),col:pick(["#c98aff","#f0d8ff","#8a2ce0"]),glow:true});ring(SX+f.x,SY+f.y,f.rx,"#e6c4ff",.7,8);SFX.perfect();tone(523,.2,"triangle",.05);tone(784,.45,"triangle",.05,60)}
function ambStep(dt){const k=cats[0],F=STORY.flags;if(!k)return;AMB.go=Math.max(0,AMB.go-dt);
  if(!AMBUSH){if(AMB.flames.length&&time-AMB.out>.7){AMB.flames=[];props=props.filter(p=>!p.amb)}
    if(STORY.mode!="play"||STORY.talk||STORY.fadeTo||STORY.fade>.1||STORY.card||k.down)return;const f=(FIGHTS[STORY.room]||[]).find(f=>!F["amb_"+f.id]&&(!f.when||f.when(F))&&ambIn(f,k.x,k.y,f.at));if(f)ambStart(f);return}
  STORY.near=null;/* no talking in the middle of a fight, so the same button only swings */
  if(k.down){AMB.down+=dt;if(AMB.down>2.1&&!STORY.fadeTo){AMB.down=-9;STORY.fadeTo=()=>{ambWipe();AMBUSH=false;AMB.flames=[];props=props.filter(p=>!p.amb);callouts=[];Object.assign(k,{down:false,hp:k.mhp,inv:2.5,dnT:0,vx:0,vy:0,dash:0,rush:null,atk:0});const B=svBack();k.x=STORY.px=SX+B[0];k.y=STORY.py=SY+B[1];STORY.cam.x=k.x;STORY.cam.y=k.y-30;AMB.f.tries=(AMB.f.tries||0)+1;floatText(k.x,k.y-80,"Again.","#d9b8ff",true)}}return}
  if(AMB.wait>0){AMB.wait-=dt;if(AMB.wait<=0)ambSpawn();return}
  if(AMB.n<AMB.f.packs.length){if(dogs.length<=AMB.f.next)AMB.wait=.7}else if(!dogs.length)ambWin()}
readPlayer=(f=>i=>{const o=f(i);if(AMBUSH)stIn.okp=false;return o})(readPlayer);
update=(f=>dt=>{f(dt);if(STORY.on&&state=="play")ambStep(Math.min(dt,.05))})(update);
stRoom=(f=>(r,at)=>{AMBUSH=false;AMB.flames=[];AMB.go=0;f(r,at)})(stRoom);
startStory=(f=>w=>{for(const r in FIGHTS)for(const q of FIGHTS[r])q.tries=0;return f(w)})(startStory);
endStory=(f=>()=>{AMBUSH=false;AMB.flames=[];f()})(endStory);
/* his power only grows at the bowls, so no scrolls fall here */
mkDrop=(f=>(x,y,t)=>{const d=f(x,y,t);if(STORY.on&&d.t=="scroll")d.t="fish";return d})(mkDrop);
/* how many are left, and the arrow that says the way is open */
drawHUD=(f=>()=>{f();if(!STORY.on||STORY.card)return;
  if(AMBUSH){const n=dogs.length+AMB.f.packs.slice(AMB.n).reduce((a,p)=>a+p.length,0),X=TOUCH.on?W/2+60:W-34,w=1+Math.abs(spr("amb",0))*.1;if(n!=AMB.left){AMB.left=n;nudge("amb",6)}g.save();g.translate(X,166);g.scale(w,w);txt(n+(n==1?" demon left":" demons left"),0,0,22,"#e6c4ff","right");g.restore()}
  else if(AMB.go>0&&!STORY.talk&&STORY.room=="stair"){const p=stLead(),s=stScreen(SX+p[0],SY+p[1]),a=Math.atan2(s[1]-H/2,s[0]-W/2),b=Math.abs(Math.sin(UI.rt*5))*16,x=W/2+Math.cos(a)*(330+b),y=H/2+Math.sin(a)*(215+b),e=clamp(AMB.go*2,0,1)*clamp((6-AMB.go-.9)*3,0,1);if(e>0){g.save();g.globalAlpha=e;big("GO",x,y+16,54);g.translate(x+Math.cos(a)*78,y+Math.sin(a)*58);g.rotate(a);
    for(const[c,z]of[["#14080f",1.28],["#ffc84a",1]]){g.fillStyle=c;g.beginPath();g.moveTo(26*z,0);g.lineTo(-10*z,-25*z);g.lineTo(-10*z,-10*z);g.lineTo(-28*z,-10*z);g.lineTo(-28*z,10*z);g.lineTo(-10*z,10*z);g.lineTo(-10*z,25*z);g.fill()}g.restore()}}})(drawHUD);
