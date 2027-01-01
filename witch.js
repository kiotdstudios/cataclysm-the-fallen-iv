"use strict";
/* HOLLOW WITCH, elite of Timberfall Forest. Two moves and two lives. Nothing can touch him: a sword goes straight through and he is already behind the cat.
   BEHIND YOU   he goes up in smoke and forms again at the cat's back. His lantern creaks, the cat's shadow stretches out long and green, and he swings. To swing he has to be solid:
                turn round and parry, or slip past him with a perfect dodge, and he is open. Slashing at him wildly only brings him back faster, and a blow in the back costs two hearts.
                Sometimes he teases: he vanishes before the white flash and forms on the other side. The flash never lies.
   LIGHTS OUT   the first real hit makes him blow out his lantern. The forest goes black and three green lights circle the cat. One is him: his white eyes blink, the others have none.
                A false one bursts in the face of whoever cuts it. The lights rush in one at a time. Cut or parry the real one and he is gone for good.
   Place him with spawnDog("witch",{x,y}). Art: assets/anim/hw_*.webp, cells of 172 by 192, feet on line 178, body centre 86; "_b" is from behind. */
const isHw=d=>d.type=="witch",HWC="#9cff62",HWD="#1d3a1c",HWZ=1.36,HWA={},HW={L:[],fx:[],dk:0,on:0,die:null,d:null};let hwAsk=0;
function hwLoad(){if(hwAsk)return;hwAsk=1;for(const n of["idle","idle_b","walk","walk_b","form","form_b","strike","strike_b","melt","melt_b","blow","blow_b","scream","scream_b","die","die_b","lamp","face","burst","swirl","arc"]){const i=new Image();i.onload=()=>{HWA[n]={img:i,n:Math.max(1,Math.round(i.naturalWidth/172))}};i.src="assets/anim/hw_"+n+".webp?v=2"}}
function hwReset(){HW.L=[];HW.fx=[];HW.dk=HW.on=0;HW.die=null}
mwReset=(f=>()=>{f();hwReset()})(mwReset);
spawnDog=(f=>(t,at)=>{if(t!="witch")return f(t,at);hwLoad();const m=roninMet;roninMet=true;f("ronin",at);roninMet=m;Object.assign(dogs[dogs.length-1],{type:"witch",hp:2,max:2,gd:0,gm:1,r:24,sc:HWZ,lo:0,ms:0})})(spawnDog);
NAMES.witch=["HOLLOW WITCH","You can't touch him. He is already behind you.",HWC];
if(/try=timber/.test(location.search))hwLoad();
const hwFx=(n,x,y,T,fl=1,z=HWZ)=>HW.fx.push({n,x,y,t:0,T,fl,z});
const hwPuff=(x,y,n=14)=>{for(let i=0;i<n;i++)P({x:x+rnd(-26,26),y:y-rnd(0,90),vx:rnd(-90,90),vy:rnd(-110,20),life:rnd(.4,.9),size:rnd(5,12),col:pick(["#2f5a2a","#1d3a1c","#477a38"]),drag:.94});for(let i=0;i<n/2;i++)P({x:x+rnd(-20,20),y:y-rnd(40,100),vx:rnd(-160,160),vy:rnd(-160,40),life:rnd(.4,.8),size:rnd(2,3),col:pick(["#fff","#dfe6e6",HWC]),glow:true,drag:.95})};
const hwCreak=(p=1)=>{tone(210*p,.16,"sawtooth",.028,130);tone(330*p,.24,"triangle",.03,-120)},hwLaugh=()=>{for(let i=0;i<4;i++)setTimeout(()=>tone(520-i*62,.09,"square",.022,-90),i*85)};
/* how hard this one is, from his line in PACKS: 0 never teases, 1 teases, 2 teases more and brings four lights */
const hwLv=d=>{if(d.witchLv!=null)return d.witchLv;const p=d.gp&&packOf(d.gp),f=p&&p.foes.find(f=>f.t=="witch");return f&&f.lv!=null?f.lv:1};
const hwUnit=k=>{const q=Math.hypot(k.fx||0,k.fy||0)||1;return[(k.fx||(k.fy?0:1))/q,(k.fy||0)/q]};
/* somewhere he can stand: at angle a and distance q from the cat, or the nearest angle that works */
function hwSpot(k,a,q){for(const z of[1,.8,1.2,.6])for(const o of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.4,-2.4,Math.PI]){const x=k.x+Math.cos(a+o)*q*z,y=k.y+Math.sin(a+o)*q*z*.82;if(stFree(x,y)&&!wetLine(k.x,k.y,x,y))return[x,y]}return[k.x+20,k.y]}
const hwTo=(d,st,o)=>{d.ai=Object.assign({st,t:0,cd:9,w:1,a:1,r:1,a0:0},o)};
const hwFace=(d,t)=>{const a=Math.atan2(t.y-d.y,t.x-d.x);d.ai.a0=a;d.fx=Math.cos(a);d.fy=Math.sin(a)};
function hwAct(d,t,dt){const ai=d.ai;ai.t+=dt;d.vx*=Math.pow(.01,dt);d.vy*=Math.pow(.01,dt);HW.d=d;
  if(ai.st=="roam"){hwFace(d,t);if(d.hold>time){ai.t=0;return}if(ai.o==null){ai.o=Math.atan2(d.y-t.y,d.x-t.x);ai.s=Math.random()<.5?1:-1}ai.o+=ai.s*dt*.55;const p=[t.x+Math.cos(ai.o)*215,t.y+Math.sin(ai.o)*165],X=p[0]-d.x,Y=p[1]-d.y,q=Math.hypot(X,Y)||1,v=Math.min(q*2,105);d.vx=X/q*v;d.vy=Y/q*v;/* something in the way: he turns and circles back */if(ai.fl>0)ai.fl-=dt;else if(!stFree(p[0],p[1])||(ai.sk=v>24&&ai.lx!=null&&Math.hypot(d.x-ai.lx,d.y-ai.ly)<v*dt*.35?(ai.sk||0)+dt:0)>.14){ai.s*=-1;ai.sk=0;ai.fl=.7;ai.o=Math.atan2(d.y-t.y,d.x-t.x)+ai.s*.35}ai.lx=d.x;ai.ly=d.y;
    if(HW.on){ai.t=0;d.hid=1;return}if(d.hid)d.hid=0;
    if(d.hp<d.max&&time>(d.lo||0)){hwTo(d,"blow");return}
    if(ai.t>ai.cd||dist(d,t)<96)hwTo(d,"melt",{go:"back"});return}
  if(ai.st=="melt"){if(!ai.s1){ai.s1=1;noise(.3,.05,900);tone(170,.35,"sine",.05,-90)}if(ai.t>.36){d.hid=1;hwPuff(d.x,d.y,8);hwTo(d,"gone",{go:ai.go,w:ai.go=="back"?.24:.5})}return}
  if(ai.st=="gone"){d.hid=1;d.vx=d.vy=0;if(ai.t<ai.w)return;const u=hwUnit(t);d.hid=0;
    if(ai.go=="back"){const[x,y]=hwSpot(t,Math.atan2(-u[1],-u[0]),78);d.x=x;d.y=y;hwTo(d,"wind",{type:"hwback",w:Math.max(.42,.82-.13*(d.ms||0)+(hwLv(d)?0:.14))*dm().w,a:.2,r:.42});hwFace(d,t);hwFx("swirl",x,y+4,.6,1,.9);hwCreak()}
    else{const[x,y]=hwSpot(t,rnd(0,TAU),rnd(215,270));d.x=x;d.y=y;hwTo(d,"roam",{cd:rnd(.9,2.1)});hwFace(d,t);hwPuff(x,y,10)}return}
  if(ai.st=="wind"){if(ai.t<ai.w*.75)hwFace(d,t);if(!ai.c2&&ai.t>ai.w*.5){ai.c2=1;hwCreak(1.3)}
    /* sometimes he is only teasing: gone again just before the white flash, and back on the other side */if(ai.t>ai.w-.44&&ai.fe==null){{const v=hwLv(d);ai.fe=v>0&&(d.fe||0)<1+v&&Math.random()<(v>1?.52:.4)}if(ai.fe){d.fe=(d.fe||0)+1;hwFx("burst",d.x,d.y,.4,d.fl||1);hwPuff(d.x,d.y,8);d.hid=1;hwLaugh();hwTo(d,"gone",{go:"back",w:.16});return}d.fe=0}if(ai.t<ai.w)return;ai.st="act";ai.t=0;const a=ai.a0;noise(.16,.12,1300);tone(240,.2,"sawtooth",.05,-140);addShake(4);d.vx=Math.cos(a)*300;d.vy=Math.sin(a)*260;hwFx("arc",d.x+Math.cos(a)*40,d.y-34+Math.sin(a)*30,.24,1,a);
    for(const k of cats){if(k.down)continue;const q=dist(k,d);if(q<d.r+100&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<1.25){const u=hwUnit(k),back=(d.x-k.x)*u[0]+(d.y-k.y)*u[1]<0,h=k.hp;if(foeHit(k,d)){if(d.stun>0){hwOpen(d);return}/* a blow in the back goes deep, but never takes the last heart by itself */if(k.hp<h){if(back&&k.hp>1&&!(DU.step)){k.hp--;floatText(k.x,k.y-84,"behind you...",HWC)}heavy(k);hwLaugh()}break}}}
    return}
  if(ai.st=="act"){if(ai.t>ai.a){ai.st="rec";ai.t=0}return}
  if(ai.st=="rec"){if(ai.t>ai.r){d.ms=Math.max(0,(d.ms||0)-1);hwTo(d,"melt",{go:"away"})}return}
  if(ai.st=="scream"){if(ai.t>.95)hwTo(d,"blow");return}
  if(ai.st=="blow"){hwFace(d,t);if(!ai.s1&&ai.t>.55){ai.s1=1;noise(.5,.1,1700);tone(900,.6,"sine",.05,-760)}if(ai.t>.95)hwDark(d,t);return}
  if(ai.st=="dark")return;hwTo(d,"roam",{cd:rnd(.6,1.3)})}
const hwOpen=d=>{floatText(d.x,d.y-140,"HE'S SOLID!","#fff",true);hwFx("burst",d.x,d.y,.4,1,.9)};
/* ---------- a sword goes through him ---------- */
function hwPass(d,k){const st=d.ai.st;hwPuff(d.x,d.y,10);noise(.12,.05,2400);
  if(st=="roam"||st=="rec"||st=="chase"){d.ms=time-(d.msT||-9)<1.6?Math.min(3,(d.ms||0)+1):0;d.msT=time;hwFx("burst",d.x,d.y,.55,d.fl||1);tone(150,.3,"sine",.05,-70);d.hid=1;hwTo(d,"gone",{go:"back",w:d.ms?.1:.2})}}
function hwWound(d,k){stop(.13);addShake(12);SFX.kill();ring(d.x,d.y-50,190,HWC,.45,9);pulse(d.x,d.y-40,420,HWC,.35);hwPuff(d.x,d.y,26);const a=Math.atan2(d.y-k.y,d.x-k.x);cutFx(d.x,d.y-30,a,1.6);d.flash=.14;d.stun=0;d.hid=0;
  if(d.hp<=1){if(HW.who===d||!HW.on){HW.on=0;HW.L=[]}d.ok=1;dmgDog(d,99,k,Math.cos(a)*200,Math.sin(a)*160,"sword");return}
  d.hp=1;d.lo=0;d.ms=0;hwTo(d,"scream");d.vx=Math.cos(a)*420;d.vy=Math.sin(a)*340;floatText(d.x,d.y-140,"ONE.","#fff",true);tone(1250,.8,"sawtooth",.05,-700);tone(1330,.8,"square",.025,-820)}
slashHit=(f=>(k,d,s)=>{if(!isHw(d)||NET.role=="client")return f(k,d,s);if(d.dead||d.hid)return;const st=d.ai.st;if(st=="scream"||st=="blow")return;
  if(d.nap){ambWake(d.gp,d);d.hold=0;return hwPass(d,k)}
  if(st=="dark"){const L=HW.L.find(l=>l.real);if(L&&HW.on>1&&!(L.sp>0))hwWound(d,k);return}
  if(d.stun>0||k.ctr>0&&(st=="rec"||st=="act")){k.ctr=0;return hwWound(d,k)}hwPass(d,k)})(slashHit);
dmgDog=(f=>(d,n,...a)=>{if(isHw(d)&&!d.ok)return;f(d,n,...a)})(dmgDog);
chooseAtk=(f=>(d,q)=>isHw(d)?null:f(d,q))(chooseAtk);
enemyAct=(f=>(d,t,dt)=>isHw(d)?hwAct(d,t,dt):f(d,t,dt))(enemyAct);
drawTele=(f=>d=>{if(!isHw(d))f(d)})(drawTele);
/* ---------- lights out ---------- */
function hwDark(d,t){if(HW.on){hwTo(d,"roam",{cd:2});return}HW.who=d;HW.n=hwLv(d)>1?4:3;HW.on=1;HW.t=0;HW.next=2.3;HW.c={x:t.x,y:t.y};HW.o=Math.atan2(d.y-t.y,d.x-t.x);hwTo(d,"dark");d.vx=d.vy=0;for(const k of cats)k.lk=0;TG.cur=null;hwDeal();hwLaugh();tone(60,1.4,"sine",.1,-18);if(STORY.on?!STORY.flags.met_dark:SWARM.first("dark")){if(STORY.on)STORY.flags.met_dark=1;callouts.push({s:"LIGHTS OUT",sub:"Only one of them has eyes.",col:HWC,t:2.6,m:2.6,o:0})}}
function hwDeal(){const r=Math.floor(rnd(0,HW.n));HW.L=[0,1,2,3].slice(0,HW.n).map(i=>({i,real:i==r,sp:1,x:HW.c.x,y:HW.c.y,st:"ring",t:0,b:rnd(0,1)}))}
function hwPop(L,k,hurt=1){L.pop=.01;L.k=hurt&&k;SFX.boom();noise(.3,.12,900);tone(700,.5,"sawtooth",.06,-520);addShake(8);hwFx("face",L.x,L.y,.55,1,1.5);ring(L.x,L.y-40,120,HWC,.35,7);for(const z of HW.L)if(z!==L)z.sp=.9;if(hurt)hwLaugh();HW.next=Math.max(HW.next,1.5)}
function hwLights(d,dt){HW.t+=dt;if(HW.t>.5)HW.on=2;const k0=cats.find(k=>!k.down);if(!k0)return;HW.c.x=lerp(HW.c.x,k0.x,1-Math.exp(-dt*3));HW.c.y=lerp(HW.c.y,k0.y,1-Math.exp(-dt*3));const fast=HW.L.some(l=>l.sp>0);HW.o+=dt*(fast?7:.5);HW.next-=dt;
  for(const L of HW.L){L.t+=dt;L.sp=Math.max(0,L.sp-dt);
    if(L.pop){const p=L.pop;L.pop+=dt;/* it blows up a moment after the cut: long enough to jump back */if(p<.2&&L.pop>=.2&&L.k)for(const k of cats)if(!k.down&&!(k.inv>0)&&!(k.dash>0)&&Math.hypot(k.x-L.x,(k.y-L.y)/.85)<104){hurtCat(k,{x:lerp(k.x,L.x,.1),y:lerp(k.y,L.y,.1),vx:0,vy:0,stun:0});heavy(k)}continue}
    const a=HW.o+L.i*TAU/HW.n,R0=fast?120:178,rr=[1,.8,.6].map(z=>z*R0).find(z=>stFree(HW.c.x+Math.cos(a)*z,HW.c.y+Math.sin(a)*z*.78))||R0*.55,X=HW.c.x+Math.cos(a)*rr,Y=HW.c.y+Math.sin(a)*rr*.78;
    if(L.st=="ring"){const e=1-Math.exp(-dt*(fast?14:6));L.x=lerp(L.x,X,e);L.y=lerp(L.y,Y,e)}
    else if(L.st=="wind"){L.x+=Math.cos(L.a+Math.PI)*34*dt;L.y+=Math.sin(L.a+Math.PI)*28*dt;if(L.t<.5)L.a=Math.atan2(k0.y-L.y,k0.x-L.x);if(L.t>.72){L.st="rush";L.t=0;L.hit=0;noise(.2,.1,1200);tone(300,.25,"sawtooth",.05,-160)}}
    else if(L.st=="rush"){L.x+=Math.cos(L.a)*760*dt;L.y+=Math.sin(L.a)*640*dt;P({x:L.x,y:L.y-50,life:.4,size:rnd(8,16),col:HWC,glow:true,drag:1});
      if(!L.hit)for(const k of cats){if(k.down||Math.hypot(k.x-L.x,(k.y-L.y)/.85)>46)continue;L.hit=1;if(k.inv>0||k.dash>0)continue;
        if(k.swAt!=null&&k.fresh&&time-k.swAt<dm().par+.05){if(L.real){L.st="ring";d.x=L.x;d.y=L.y;parry(k,d);hwWound(d,k);return}SFX.parry();stop(.06);floatText(k.x,k.y-84,"PARRY!","#fff",true);hwPop(L,k,0);break}
        hurtCat(k,{x:lerp(k.x,L.x,.1),y:lerp(k.y,L.y,.1),vx:0,vy:0,stun:0});heavy(k);hwLaugh()}
      if(L.t>.42){L.st="ring";L.t=0}}
    /* a false light, cut */if(!L.real&&!L.pop&&!(L.sp>0)&&HW.on>1)for(const k of cats)if(rhSwing(k)&&L.sw!==k.swAt&&Math.hypot(k.x+(k.fx||0)*30-L.x,(k.y+(k.fy||0)*24-L.y))<62){L.sw=k.swAt;hwPop(L,k);break}}
  HW.L=HW.L.filter(l=>!(l.pop>.5));const live=HW.L.filter(l=>!l.pop);
  if(live.length==1&&HW.L.length==1){HW.alone=(HW.alone||0)+dt;if(HW.alone>1.1){HW.alone=0;HW.c={x:k0.x,y:k0.y};hwDeal();hwCreak()}}else HW.alone=0;
  if(HW.next<0&&!fast){const c=live.filter(l=>l.st=="ring");if(c.length){const L=pick(c);L.st="wind";L.t=0;L.a=Math.atan2(k0.y-L.y,k0.x-L.x);hwCreak(L.real?1:1)}HW.next=rnd(1.7,2.5)}
  const R=HW.L.find(l=>l.real);if(R){d.x=R.x;d.y=R.y;d.vx=d.vy=0}
  if(HW.t>17){HW.on=0;HW.L=[];d.lo=time+8;const s=hwSpot(k0,rnd(0,TAU),230);d.x=s[0];d.y=s[1];hwTo(d,"roam",{cd:1.2});hwLaugh()}}
updateFoes=(f=>dt=>{f(dt);const all=dogs.filter(z=>isHw(z)&&!z.dead);if(HW.on&&!all.includes(HW.who)){HW.on=0;HW.L=[]}
  for(const d of all){d.hopT=9;if(!d.nap&&!(d.stun>0)&&d.ai.st=="chase")hwTo(d,"roam",{cd:rnd(.8,1.6)});if(d.nap){d.hid=0;d.ms=0;if(HW.on&&HW.who===d){HW.on=0;HW.L=[]}}if(d.stun>0){d.hid=0;d.stT=(d.stT||0)+dt}else d.stT=0;if(HW.on&&HW.who===d&&d.ai.st=="dark")hwLights(d,dt)}
  HW.dk=clamp(HW.dk+(HW.on?dt*2.4:-dt*2),0,1);for(const q of HW.fx)q.t+=dt;HW.fx=HW.fx.filter(q=>q.t<q.T);if(HW.die){HW.die.t+=dt;if(HW.die.t>7)HW.die=null}})(updateFoes);
/* in the dark nothing marks him: no gem, no lock, and the sword leans to any light alike */
tgPick=(f=>k=>{const d=HW.on?null:f(k);return d&&d.hid?null:d})(tgPick);tgNext=(f=>k=>{if(!HW.on)f(k)})(tgNext);
aimAngle=(f=>(k,r)=>{if(HW.on){let b=null,q=165;for(const L of HW.L){const z=Math.hypot(L.x-k.x,L.y-k.y);if(!L.pop&&z<q){q=z;b=L}}const i=k.inp||{};if(Math.hypot(i.ax||0,i.ay||0)>.35)return Math.atan2(i.ay,i.ax);if(Math.hypot(i.x||0,i.y||0)>.3)return Math.atan2(i.y,i.x);return b?Math.atan2(b.y-k.y,b.x-k.x):Math.atan2(k.fy||0,k.fx||1)}const h=dogs.some(d=>d.hid);if(!h)return f(k,r);const D=dogs;dogs=dogs.filter(d=>!d.hid);try{return f(k,r)}finally{dogs=D}})(aimAngle);
tgGem=(f=>(d,on)=>{if(d.hid||isHw(d)&&HW.on)return;f(d,on)})(tgGem);
/* ---------- pictures ---------- */
function hwCell(n,i,x,y,z,fl=1,al=1,tint){const S=HWA[n];if(!S||al<=0)return false;i=clamp(Math.floor(i),0,S.n-1);g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(x),Math.round(y));g.scale(fl*z,z);g.drawImage(tint?rhTint(S,tint):S.img,i*172,0,172,192,-86,-178,172,192);g.restore();return true}
function hwDraw(d){if(d.hid)return;const ai=d.ai,st=ai.st;if(st=="dark")return;if(Math.abs(d.fx)>.12)d.fl=d.fx<0?-1:1;const fl=d.fl||1,b=(d.fy||0)<-.35?"_b":"",N=n=>(HWA[n]||{n:1}).n,L=(n,f)=>[n,Math.floor(time*f)%N(n)];let q=L("idle"+b,7),al=1,z=0,p;
  if(d.stun>0)q=["scream"+b,Math.min(N("scream")-1,d.stT*14)-(Math.sin(time*18)>.4?1:0)];
  else if(st=="melt"){p=ai.t/.36;q=["melt"+b,p*N("melt")]}else if(st=="wind"){p=ai.t/ai.w;q=["form"+b,clamp(p/.55,0,1)*(N("form")-.01)]}else if(st=="act"||st=="rec")q=["strike"+b,st=="act"?1+ai.t/.12*(N("strike")-1):N("strike")-1];
  else if(st=="scream")q=["scream"+b,ai.t<.25?ai.t/.25*N("scream"):N("scream")-1-(Math.sin(time*30)>.3?1:0)];else if(st=="blow")q=[HWA["blow"+b]?"blow"+b:"blow",clamp(ai.t/.6,0,1)*(N("blow")-.01)];
  else{/* on foot: the steps keep pace with the ground he covers, and run backwards when he backs away */const v=Math.hypot(d.vx,d.vy);if(d.wkX!=null){const X=d.x-d.wkX,Y=d.y-d.wkY,m=Math.hypot(X,Y);if(m<30)d.wk=(d.wk||0)+m*(X*fl<0&&Math.abs(X)>Math.abs(Y)?-1:1)}d.wkX=d.x;d.wkY=d.y;d.wv=lerp(d.wv||0,v,.2);if(d.wv>16&&HWA["walk"+b])q=["walk"+b,((Math.floor(d.wk/11)%8)+8)%8]}
  shadow(d.x,d.y+8,d.r*1.25,.38);const X=d.x+(st=="scream"?rnd(-3,3):0),Y=d.y+10-z,wn=st=="wind"&&ai.t>ai.w*.8&&Math.floor(time*16)%2==0;
  if(!hwCell(q[0],q[1],X,Y,HWZ,fl,al,d.flash>0||wn?"#f4ffe8":null))glow(X,Y-60,60,HWC,.6);
  if(st!="blow"||ai.t<.6)glow(X+fl*(st=="act"||st=="rec"?96:40)*1,Y-(st=="wind"?148:st=="act"||st=="rec"?34:62),st=="wind"?70+90*p:58,HWC,st=="wind"?.35+.5*p:.38+.08*Math.sin(time*9));
  if(!d.nap&&!(st=="melt"))for(let i=0;i<2;i++){const x=d.x+(i-.5)*20,y=d.y-150-z;g.fillStyle="#0a140a";g.fillRect(x-7,y-7,14,14);g.fillStyle=i<d.hp?HWC:"#2a3a28";g.fillRect(x-5,y-5,10,10)}}
drawDog=(f=>d=>{if(!isHw(d))return f(d);hwDraw(d);if(d.nap&&d.see>.05)txt("?",d.x,d.y-168,22+d.see*14,d.see>.6?"#ff9a4a":"#ffe6b0");const A=d.ai;if(A.st=="wind"&&A.gl){const e=time-A.gt,u=Math.min(1,e/.07);glint(0,d.x,d.y-104,104*u*(1-.25*clamp((e-.12)/.2,0,1)),1-clamp((e-.24)/.12,0,1))}})(drawDog);
/* the green light at the cat's back throws his shadow out long in front of him */
mwFloor=(f=>()=>{f();const d=dogs.find(z=>isHw(z)&&!z.dead&&z.ai.st=="wind");if(!d)return;const p=clamp(d.ai.t/d.ai.w,0,1);glow(d.x,d.y,150+60*p,HWC,.25+.35*p);for(const k of cats){if(k.down||dist(k,d)>190)continue;const a=Math.atan2(k.y-d.y,k.x-d.x),l=60+190*p;g.save();g.translate(k.x,k.y+14);g.rotate(a);g.globalAlpha=.62;g.fillStyle="#04100a";g.beginPath();g.moveTo(0,-13);g.lineTo(l*.72,-20);/* his ears */g.lineTo(l*.98,-22);g.lineTo(l*.86,-6);g.lineTo(l*.86,6);g.lineTo(l*.98,22);g.lineTo(l*.72,20);g.lineTo(0,13);g.closePath();g.fill();g.restore()}})(mwFloor);
function hwFxDraw(q){const u=q.t/q.T,S=HWA[q.n];if(!S)return;if(q.n=="arc"){g.save();g.imageSmoothingEnabled=false;g.translate(q.x,q.y);g.rotate(q.z);g.scale(1,.86);g.globalAlpha=1-clamp((u-.55)/.45,0,1);const z=1.35*(.8+.35*u);g.beginPath();const w=out3(clamp(u/.4,0,1));g.rect(-120*z,-100*z,240*z,200*z*w);g.clip();g.drawImage(S.img,-70*z,-96*z,172*z,192*z);g.restore();return}
  hwCell(q.n,u*S.n,q.x,q.y+(q.n=="swirl"?10:q.n=="face"?60:10),q.z,q.fl,1-clamp((u-.7)/.3,0,1));if(q.n=="face")glow(q.x,q.y-40,170,HWC,.7*(1-u))}
function hwDie(){const D=HW.die,S=HWA.die;if(!S)return;shadow(D.x,D.y+8,34,.35);hwCell(D.b&&HWA.die_b?"die_b":"die",clamp(D.t/1.15,0,1)*(S.n-.01),D.x+(D.t<.5?rnd(-3,3):0),D.y+10,HWZ,D.fl,clamp((7-D.t)*1.5,0,1));if(D.t>1)glow(D.x+D.fl*40,D.y,40,HWC,.4*clamp((5-D.t)/3,0,1)*(.6+.4*Math.sin(time*13)))}
slice=(f=>(d,x,y)=>{if(!isHw(d))return f(d,x,y);HW.die={x:d.x,y:d.y,t:0,fl:d.fl||1,b:(d.fy||0)<-.35};hwPuff(d.x,d.y,30);tone(1100,1.2,"sawtooth",.05,-980);noise(1,.07,700)})(slice);
drawnBurns=(f=>()=>f().concat(HW.fx.map(q=>({y:q.n=="swirl"?q.y-60:q.y+20,f:()=>hwFxDraw(q)})),HW.die?[{y:HW.die.y,f:hwDie}]:[]))(drawnBurns);
let hwC,hwG,hwS;
/* his shape in the dark: the same for all three, with black holes where the eyes should be */
function hwShade(){if(hwS)return hwS;const S=HWA.idle;if(!S)return null;const[k,c]=mkc(172,192);c.drawImage(S.img,0,0,172,192,0,0,172,192);c.globalCompositeOperation="source-atop";c.fillStyle="rgba(8,34,14,.5)";c.fillRect(0,0,172,192);c.fillStyle="#040a05";for(const x of[63,79]){c.fillRect(x-3,109,6,6);c.fillRect(x-4,110,8,4)}c.globalCompositeOperation="source-over";return hwS=k}
function hwNight(){const o=HW.dk;if(o<=0)return;if(!hwC)[hwC,hwG]=mkc(W/2,H/2);const c=hwG;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.globalAlpha=1;c.clearRect(0,0,W/2,H/2);c.fillStyle="rgba(2,6,5,"+.935*o+")";c.fillRect(0,0,W/2,H/2);c.globalCompositeOperation="destination-out";
  const hole=(x,y,r,a)=>{const p=stScreen(x,y),R=r*cam.z/2,G=c.createRadialGradient(p[0]/2,p[1]/2,0,p[0]/2,p[1]/2,R);G.addColorStop(0,"rgba(0,0,0,"+a+")");G.addColorStop(.45,"rgba(0,0,0,"+a*.55+")");G.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=G;c.fillRect(p[0]/2-R,p[1]/2-R,R*2,R*2)};
  for(const k of cats)if(!k.down)hole(k.x,k.y-26,k.atk>0?190:128,.8);for(const L of HW.L)hole(L.x,L.y-50,L.pop?230:140,L.pop?.9:.5);
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.imageSmoothingEnabled=true;g.drawImage(hwC,0,0,W,H);g.restore();
  for(const L of HW.L.slice().sort((a,b)=>a.y-b.y)){if(L.pop)continue;const fl=L.x>HW.c.x?-1:1,w=L.st=="wind"?clamp(L.t/.72,0,1):L.st=="rush"?1:0,y=L.y+8+Math.sin(time*2.4+L.i*2)*4,al=o*(L.sp>0?.5:1);
    {const S=hwShade();if(S){g.save();g.imageSmoothingEnabled=false;g.globalAlpha=.8*al;g.translate(Math.round(L.x),Math.round(y));g.scale(fl*HWZ,HWZ);g.drawImage(S,-86,-178);g.restore()}}/* only he has eyes */
    if(L.real&&!(L.sp>0)){const e=(time+L.b*2)%1.75;if(e<.62){const h=e<.08||e>.54?2:5;g.save();g.globalAlpha=al;g.fillStyle="#fff";for(const X of[-23,-6])g.fillRect(Math.round(L.x+fl*(X*HWZ))-4,Math.round(y-66*HWZ-h/2),8,h);g.restore();glow(L.x-fl*18,y-66*HWZ,26,"#fff",.4*al)}}
    const lx=L.x+fl*30*HWZ,ly=y-28*HWZ;glow(lx,ly-10,74+w*70+5*Math.sin(time*11+L.i),HWC,(.6+.4*w)*al);hwCell("lamp",time*9+L.i*3,lx,ly+50*(.52+.16*w),.52+.16*w,fl,al);
    if(w>0&&L.st=="wind"&&AH.on)txt("!",L.x,y-150,28+8*w,"#ff4a5a")}}
lightPass=(f=>()=>{const D=dogs;if(HW.on)dogs=dogs.filter(d=>!isHw(d));try{f()}finally{dogs=D}hwNight()})(lightPass);
/* the falling leaves go dark with the rest of the forest */
drawPetals=(f=>()=>{if(HW.dk<.6)f()})(drawPetals);
