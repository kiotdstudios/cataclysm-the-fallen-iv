"use strict";
/* HITS YOU CAN FEEL. Everything that shows a blow has landed on a foe:
   - hit flash: one white frame while the world stands still, then his whole body burns red and fades. White alone means he is about to strike, so red is kept for being hurt.
   - hit stop: the freeze. Light cuts, heavy cuts, critical strikes and kills each hold a little longer (stop() in fx.js; a small bank keeps crowds from stuttering).
   - damage numbers, ten for each point of health, and a tally of the fight on the left.
   Critical strikes: one sword hit in seven does double. A surprise attack, and the counter after a perfect dodge, are always critical; they already carry their own extra damage. */
const CRIT=.15,HIT={L:[],dmg:0,crit:0,all:0,allC:0,t:9,pop:0,popC:0,wave:0,amb:false};
const foeTop=d=>d.sh=="maw"||d.type=="maw"?120:d.sh=="redhound"?116:d.type=="boss"?96:d.type=="oracle"?130:d.type=="ffang"?110:isPd(d)?66:d.sh=="breaker"?64:d.sh=="ronin"?54:d.r*1.2;
/* what every screen shows, also a friend's */
function hitShow(d,x,y,n,c){d&&(d.hitAt=time,d.hitC=c);const s=HIT.L.length&1?1:-1;HIT.L.push({x:x+rnd(-10,10),y:y+rnd(-8,8),n,c,t:0,m:c?1.05:.75,vx:s*rnd(14,34)});if(HIT.L.length>40)HIT.L.shift();
  HIT.dmg+=n;HIT.all+=n;HIT.t=0;HIT.pop=1;if(c){HIT.crit++;HIT.allC++;HIT.popC=1}}
/* certain ones are settled before the hit itself uses up the counter */
slashHit=(f=>(k,d,s)=>{k.sure=k.ctr>0||!!d.nap;try{return f(k,d,s)}finally{k.sure=false}})(slashHit);
dmgDog=(f=>(d,n,by,kx,ky,src)=>{if(d.dead||NET.role=="client"||n>=99)return f(d,n,by,kx,ky,src);
  const cut=by&&(src=="sword"||src=="wave"),sure=cut&&by.sure,c=!!(cut&&n>=1&&(sure||Math.random()<CRIT));if(c){by.sure=false;if(!sure)n*=2}
  const h=d.hp,x=d.x,y=d.y-(d.z||0)-foeTop(d);f(d,n,by,kx,ky,src);const did=d.dead||d.air?n:h-d.hp;if(!(did>0))return;const v=Math.round(did*10);
  if(cut){if(c){stopBank=Math.max(stopBank,.1);stop(.1);addShake(6);d.sq=.6;ring(x,y+20,86,"#ffd24a",.28,7);fxs.push({k:"star",x,y:y+20,a:rnd(0,1),r:64,col:"#ffe27a",st:4,t:.2,m:.2});tone(1250,.1,"square",.03,-500);tone(1900,.16,"triangle",.045,300)}else stop(d.dead?.09:n>=2?.075:.05)}
  hitShow(d,x,y,v,c?1:0);if(NET.role=="host"&&NET.up)note(["dm",d.id,n2(x),n2(y),v,c?1:0])})(dmgDog);
/* ---------- the flash ---------- */
const hitTint=d=>{const e=d.hitAt==null?9:time-d.hitAt;if(e<0||e>.24)return null;if(e<.035&&!calm)return["#ffffff",1];return["#ff1c34",(calm?.5:d.hitC?.9:.76)*clamp((.24-e)/.13,0,1)]};
/* one frame of a sheet, stained: worked out on a small spare canvas, so no second copy of every sheet is needed */
const TINT=mkc(64,64);let tintNow=null;
function stained(im,sx,sy,sw,sh,x,y,w,h){const[k,c]=TINT,a=Math.ceil(sw),b=Math.ceil(sh);if(k.width<a||k.height<b){k.width=Math.max(k.width,a);k.height=Math.max(k.height,b)}c.globalCompositeOperation="copy";c.globalAlpha=1;c.imageSmoothingEnabled=false;c.drawImage(im,sx,sy,sw,sh,0,0,a,b);c.globalCompositeOperation="source-atop";c.globalAlpha=tintNow[1];c.fillStyle=tintNow[0];c.fillRect(0,0,a,b);g.drawImage(k,0,0,a,b,x,y,w,h)}
/* nothing new while the game is paused: sparks used to pile up on the spot */
P=(f=>o=>{if(!(paused&&state=="play"))f(o)})(P);
/* ---------- numbers, drawn in the world above everything ---------- */
function drawHits(){for(const p of HIT.L){const u=p.t/p.m,z=p.c?(p.t<.07?lerp(2.4,1,p.t/.07):1+.06*Math.sin(p.t*30)*Math.max(0,1-p.t*4)):(p.t<.06?lerp(1.7,1,p.t/.06):1),y=p.y-(1-(1-u)*(1-u))*(p.c?58:44);g.save();g.globalAlpha=clamp((1-u)*3.2,0,1);g.translate(p.x+p.vx*u,y);g.scale(z,z);if(p.c){g.rotate(-.05);txt("CRITICAL",0,-42,19,"#fff4e0");txt(p.n+"!",0,0,48,"#ffb020")}else txt(String(p.n),0,0,30,"#fff4e0");g.restore()}}
/* the tally: this fight in the story, this wave in Swarm */
const hitClear=()=>{HIT.dmg=HIT.crit=0;HIT.t=9};
update=(f=>dt=>{f(dt);if(state!="play")return;const st=window.STORY&&STORY.on;if(st){if(AMBUSH&&!HIT.amb&&HIT.t>.3)hitClear();HIT.amb=AMBUSH}else if(wave!=HIT.wave){HIT.wave=wave;hitClear()}})(update);
function hitTick(dt){for(const p of HIT.L)p.t+=dt;HIT.L=HIT.L.filter(p=>p.t<p.m);HIT.t+=dt;HIT.pop*=Math.exp(-dt*9);HIT.popC*=Math.exp(-dt*7)}
updateFx=(f=>(dt,rdt)=>{f(dt,rdt);hitTick(rdt)})(updateFx);
newGame=(f=>(...a)=>{HIT.L=[];HIT.all=HIT.allC=0;HIT.wave=0;HIT.amb=false;hitClear();return f(...a)})(newGame);
freshStage=(f=>(...a)=>{HIT.L=[];HIT.all=HIT.allC=0;hitClear();return f(...a)})(freshStage);
drawHUD=(f=>()=>{f();if(state!="play"||!HIT.dmg)return;const st=window.STORY&&STORY.on;if(st&&(STORY.card||STORY.talk))return;const a=st&&AMBUSH?1:clamp((4-HIT.t)*2,0,1);if(a<=0)return;const y=158+(TOUCH.qy||0);
  g.save();g.globalAlpha=a;const row=(ic,n,t,yy,p,col)=>{const s=1+p*.28;ic?icon(ic,48,yy-9,34,-.1*p):txt("✦",48,yy+1,34,col);g.save();g.translate(74,yy);g.scale(s,s);txt(String(n),0,0,32,col,"left");const w=g.measureText(String(n)).width;g.restore();txt(t,74+w*s+10,yy-1,18,"#e8d6c0","left")};
  row("katanas",HIT.dmg,"damage",y,HIT.pop,"#fff4e0");if(HIT.crit)row("",HIT.crit,HIT.crit==1?"critical hit":"critical hits",y+38,HIT.popC,"#ffb020");g.restore()})(drawHUD);

/* ---------- what an enemy drops ---------- */
/* It bursts out of him, away from whoever struck, bounces, and lies there for a moment before it can be picked up, so you see what you won. Coins wait too before they fly over. */
dmgDog=(f=>(d,n,by,...a)=>{const was=d.dead,old=was?null:new Set(drops);f(d,n,by,...a);if(was||!d.dead)return;const L=drops.filter(p=>!old.has(p)),I=L.filter(p=>p.t!="coin"),big=d.type=="maw"||d.type=="boss",m=by&&by.x!=null?Math.atan2(d.y-by.y,d.x-by.x):rnd(0,TAU),wide=big?2.5:.5;
  for(const p of L)if(p.t=="coin"){p.old=big?-1.5:-.45;if(big){p.vx*=2.4;p.vy*=2.4;p.vz*=1.25}}
  I.forEach((p,i)=>{const u=I.length>1?i/(I.length-1)*2-1:rnd(-1,1),q=m+u*wide,s=big?rnd(400,520):rnd(190,240);Object.assign(p,{x:d.x,y:d.y,z:16,vx:Math.cos(q)*s,vy:Math.sin(q)*s*.75,vz:rnd(300,380),hold:big?2:1.05,life:big?60:p.life})})})(dmgDog);
function dropFly(p,dt){p.hold-=dt;p.vz-=1000*dt;p.z+=p.vz*dt;if(p.z<0){p.z=0;if(p.vz<-120){p.vz*=-.38;tone(420,.05,"triangle",.025,-120)}else p.vz=0;p.vx*=.5;p.vy*=.5}const v=Math.pow(.25,dt);p.vx*=v;p.vy*=v;
  const x=clamp(p.x+p.vx*dt,AX0+20,AX1-20),y=clamp(p.y+p.vy*dt,AY0+20,AY1-20);if(STORY.on&&!real(x-SX,y-SY)){p.vx*=-.3;p.vy*=-.3}else{p.x=x;p.y=y}if(p.hold<=0){p.z=0;p.hold=0}}
