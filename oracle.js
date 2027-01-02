"use strict";
/* STORM ORACLE, the bloodhound with the crystal staff: the boss of Heaven's Divide (look 3, picked by the owner 2027-01-01). He has seen the fight already, so his blows go where the cat has been or will be.
   FORETOLD         every spot the cat walks over is struck a second later. Keep moving, and never cross your own trail.
   BALL LIGHTNING   slow balls drift after the cat. Cut one and it flies back into him and breaks his guard.
   STORM FRONT      a wall of lightning rolls over the floor with one calm gap in it. Too tall to jump: run to the gap or dodge through.
   STAFF SWEEP      his only blow up close. White flash: it can be parried.
   Under half his health, two more. His EYES GLOW for these and only these (the owner's rule):
   EYE OF THE STORM the whole floor is struck, but for one calm circle that wanders. Stay in it. Afterwards he is spent and wide open.
   FALSE OMENS      three Oracles stand round the cat. Only the real one's eyes glow. Cut him and the spell breaks; cut a false one and it bites.
   Everything he can do is settled in ORV. His moving pictures are still to be made in PixelLab; one still stands in, and the map has none of him yet.
   Place him in the Playground (?try=divide,3200,1300&playground&foe=oracle) or with spawnDog("oracle",{x,y}). */
const ORC="#8fe0ff",ORG="#ffd36a",ORI=new Image(),ORE=new Image(),ORB=new Image(),isOr=d=>d.type=="oracle",
ORV={reach:118,sweepW:.58,
  steps:{novice:12,veteran:17,champion:22},stepGap:.17,stepWait:1,stepR:46,
  balls:{novice:1,veteran:2,champion:3},ballV:150,backV:640,ballLife:7,ballR:30,ballGuard:1.7,ballHp:2,
  fronts:{novice:1,veteran:2,champion:3},frontGap:1.15,frontWait:.85,frontV:330,frontRun:760,frontHalf:430,calm:74,
  eye:6.2,eyeR:138,eyeMin:104,eyeV:92,eyeGrace:.5,eyeTick:1.1,spent:3,eyeEvery:24,omenEvery:15,
  omen:2.4,omenR:178,broken:2.4};
const OR={step:[],ball:[],front:[],eye:null,fake:[],beam:[],die:[],bar:0,lag:1};
const orTier=d=>d.tier||d.rank&&d.rank.id||"veteran",orN=(o,d)=>o[orTier(d)]||o.veteran,orGlow=d=>d.ai&&(d.ai.type=="oreye"||d.ai.type=="oromen")&&(d.ai.st=="wind"||d.ai.st=="act")&&!(d.stun>0);
function orLoad(){if(ORI.src)return;ORI.src="assets/standby/storm_oracle.webp";ORE.src="assets/standby/storm_oracle_eyes.webp";ORB.src="assets/oracle_orb.webp"}
Object.assign(AT,{orsweep:{w:ORV.sweepW,a:.18,r:.85},orstep:{w:.75,a:.25,r:.6},orball:{w:.8,a:.3,r:.7},orfront:{w:.9,a:.25,r:.6},oreye:{w:1.3,a:ORV.eye,r:ORV.spent},oromen:{w:.7,a:ORV.omen,r:.9}});
for(const m of["orstep","orball","orfront","oreye","oromen"]){REDM.add(m);SOFTM.add(m)}
DUEL.oracle={hp:64,gd:5};NAMES.oracle=["STORM ORACLE","He strikes where you have been. Watch his eyes.",ORC];
spawnDog=(f=>(t,at)=>{if(t!="oracle")return f(t,at);orLoad();const m=roninMet;roninMet=true;f("ronin",at);roninMet=m;const h=Math.round(DUEL.oracle.hp*dm().hp);Object.assign(dogs[dogs.length-1],{type:"oracle",hp:h,max:h,gd:5,gm:5,r:38,spd:84,sp0:84,sc:1,rage:0,eyeAt:0})})(spawnDog);
const orHead=d=>[d.x+(d.fl||1)*88,d.y-168-(d.lift||0)],orBolt=(a,b,x,y,w=6,t=.24,n=2)=>mkBolt({x:a,y:b},{x,y},ORC,w,t,n);
const orSpark=(x,y,n,v=260,c)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.3,1)*v;P({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8-50,grav:240,life:rnd(.2,.55),size:rnd(2,5),col:pick(c||["#fff","#dff6ff",ORC,"#c9a2ff"]),glow:true,drag:.94})}};
const orSafe=k=>k.down||k.inv>0||k.dash>0||k.rush;
function orBurn(k,d,x,y,jump=true){if(orSafe(k)||jump&&(k.jz||0)>30)return false;hurtCat(k,{x,y:y+(Math.hypot(k.x-x,k.y-y)<2?2:0),vx:0,vy:0,stun:0,o:d});orSpark(k.x,k.y-24,16);SFX.zap&&SFX.zap();return true}
function orChoose(d,q){const o=[],add=(m,n)=>{if(m!=d.lastM)while(n-->0)o.push(m)};
  /* half way the storm answers him, and that always opens with the Eye */
  if(!d.rage&&d.hp<=d.max/2)return"oreye";
  if(d.rage&&time>d.eyeAt&&d.lastM!="oromen")return"oreye";if(d.rage&&time>(d.omAt||0)&&q<620)return"oromen";
  if(q<d.r+ORV.reach)add("orsweep",4);
  if(!OR.step.length&&!d.tr)add("orstep",3);if(OR.ball.length<2)add("orball",3);if(!OR.front.length&&q<700)add("orfront",2);return o.length?pick(o):"orsweep"}
startAtk=(f=>(d,ty,t)=>{if(!isOr(d))return f(d,ty,t);if(!/^or/.test(ty))ty="orsweep";f(d,ty,t);d.lastM=ty;const A=d.ai;if(ty=="orsweep")A.w=Math.max(.44,ORV.sweepW*(d.rage?.88:1));
  if(ty=="orstep"||ty=="orball"||ty=="orfront"){tone(330,.5,"triangle",.045,220);noise(.4,.025,1800)}
  if(ty=="oreye"||ty=="oromen"){tone(70,A.w,"sawtooth",.06,50);tone(520,A.w,"sine",.04,500);noise(A.w*.8,.04,700);floatText(d.x,d.y-262,ty=="oreye"?"EYE OF THE STORM":"FALSE OMENS",ORG,true);pulse(d.x,d.y-120,420,ORC,.35);addShake(5)}
  if(ty=="oreye"){if(!d.rage){d.rage=1;d.spd*=1.12}d.eyeAt=time+ORV.eyeEvery;d.omAt=time+ORV.eye+5}if(ty=="oromen")d.omAt=time+ORV.omenEvery})(startAtk);
/* somewhere with floor, near (x,y) */
const orSpot=(x,y,R0,R1)=>{for(let i=0;i<24;i++){const a=rnd(0,TAU),r=rnd(R0,R1),X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.78;if(stFree(X,Y))return[X,Y]}return[x,y]};
function orFront(d,t,i){const a=i%2?rnd(-.35,.35)+Math.PI/2:Math.atan2(t.y-d.y,t.x-d.x)+rnd(-.3,.3),s=i%2&&Math.random()<.5?-1:1,c=Math.cos(a)*s,n=Math.sin(a)*s;
  /* it starts behind him, or off to one side, and runs over the cat. The gap is never where the cat already stands */
  OR.front.push({x:t.x-c*ORV.frontRun*.5,y:t.y-n*ORV.frontRun*.5,c,s:n,g:(Math.random()<.5?-1:1)*rnd(90,210),t:-i*ORV.frontGap-ORV.frontWait,q:0,o:d,hit:new Set()})}
function orOmens(d,t){const L=[],a0=rnd(0,TAU);for(let i=0;i<8&&L.length<3;i++){const a=a0+i*TAU/3+(i>2?.5:0),x=t.x+Math.cos(a)*ORV.omenR,y=t.y+Math.sin(a)*ORV.omenR*.8;if(stFree(x,y)&&!L.some(p=>Math.hypot(p[0]-x,p[1]-y)<130))L.push([x,y])}
  if(!L.length)L.push([d.x,d.y]);const r=Math.floor(Math.random()*L.length);orSpark(d.x,d.y-90,30,420);d.x=L[r][0];d.y=L[r][1];d.vx=d.vy=0;
  L.forEach((p,i)=>{pulse(p[0],p[1]-90,300,ORC,.25);orSpark(p[0],p[1]-90,18,320);if(i!=r)OR.fake.push({x:p[0],y:p[1],o:d,t:0,fl:t.x<p[0]?-1:1,ph:rnd(0,9)})});d.fx=Math.sign(t.x-d.x)||1;d.fy=0}
function orAct(d,t,dt){const A=d.ai,ty=A.type;A.t+=dt;const slowly=()=>{d.vx*=Math.pow(.01,dt);d.vy*=Math.pow(.01,dt)};
  if(A.st=="wind"){if(A.t<A.w*.85){A.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(A.a0);d.fy=Math.sin(A.a0)}slowly();
    if(ty!="orsweep"&&Math.random()<dt*46){const[x,y]=orHead(d),a=rnd(0,TAU),r=rnd(40,100);P({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*2.8,vy:-Math.sin(a)*r*2.8,life:.32,size:rnd(2,5),col:pick(["#fff",ORC,"#c9a2ff"]),glow:true,drag:1})}
    if(A.t>=A.w){A.st="act";A.t=0;A.fired=false}else return}
  const c=Math.cos(A.a0),s=Math.sin(A.a0),[hx,hy]=orHead(d);
  if(A.st=="act"){slowly();
    if(!A.fired){A.fired=true;
      if(ty=="orsweep"){SFX.slash(2);noise(.2,.09,800);d.vx=c*190;d.vy=s*160;gust(d.x+c*70,d.y+s*50,240,c*320,s*320)}
      else if(ty=="orstep"){d.tr={n:orN(ORV.steps,d)+(d.rage?4:0),t:0};orBolt(hx,hy,hx+rnd(-50,50),hy-420,8,.3,3);SFX.thunder();addShake(4)}
      else if(ty=="orball"){const n=orN(ORV.balls,d);for(let i=0;i<n;i++){const a=A.a0+(i-(n-1)/2)*.9;OR.ball.push({x:hx,y:hy+110,h:110,vx:Math.cos(a)*190,vy:Math.sin(a)*150,t:-i*.25,o:d,ph:rnd(0,9)})}orSpark(hx,hy,24,320);tone(700,.3,"square",.03,-420);addShake(3)}
      else if(ty=="orfront"){const n=orN(ORV.fronts,d);for(let i=0;i<n;i++)orFront(d,t,i);SFX.thunder();addShake(6);pulse(hx,hy,320,ORC,.25)}
      else if(ty=="oreye"){OR.eye={x:t.x,y:t.y,r:ORV.eyeR*1.5,t:0,o:d,to:null,out:new Map()};SFX.thunder();SFX.boom();addShake(14);pulse(d.x,d.y-100,760,ORC,.4)}
      else if(ty=="oromen"){for(const k of cats)if(k.lk==d.id)k.lk=0;orOmens(d,t)}}
    if(ty=="orsweep"){for(const k of cats){if(k.down||A.hit.has(k)||k.dash>0||k.inv>0||dist(k,d)>d.r+ORV.reach||Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),A.a0))>1.3)continue;A.hit.add(k);if(foeHit(k,d)){if(d.ai!==A)return;heavy(k)}}}
    else if(ty=="oreye"){d.vx=d.vy=0;d.inv=.1;d.lift=lerp(d.lift||0,34+Math.sin(time*2)*6,1-Math.exp(-dt*5));if(Math.random()<dt*7)orBolt(hx,hy,hx+rnd(-120,120),hy-rnd(200,420),5,.2,2)}
    else if(ty=="oromen"){d.vx=d.vy=0;d.fx=Math.sign(t.x-d.x)||1;
      if(!A.aim&&A.t>A.a-.42){A.aim=1;tone(980,.3,"square",.035,700);for(const p of[d,...OR.fake])OR.beam.push({x:p.x,y:p.y-60,tx:t.x,ty:t.y,t:.42,o:d})}}
    if(A.t>=A.a){A.st="rec";A.t=0;if(ty=="oreye"){OR.eye=null;d.gd=0;d.gt=0;floatText(d.x,d.y-262,"SPENT!",ORG,true);tone(240,.6,"sine",.06,-160)}if(ty=="oromen")orPoof()}}
  else if(A.st=="rec"){slowly();if(ty=="oreye"&&!(d.stun>0)){d.inv=0;d.stun=ORV.spent;aiReset(d,.8);return}if(A.t>=A.r)aiReset(d,rnd(.5,1)*(d.rage?.75:1))}}
function orPoof(){for(const q of OR.fake)orSpark(q.x,q.y-90,16,260);OR.fake=[]}
/* struck out of a spell: everything of it ends */
function orBreak(d,k,say,s){if(k)clang(k,d,true);SFX.perfect();stop(.1);addShake(10);orPoof();OR.beam=OR.beam.filter(b=>b.o!=d);d.gd=0;d.gt=0;aiReset(d,1);d.stun=s;floatText(d.x,d.y-262,say,ORG,true);ring(d.x,d.y-60,190,ORG,.4,9);for(let i=0;i<6;i++){const a=i/6*TAU;orBolt(d.x,d.y-110,d.x+Math.cos(a)*130,d.y-60+Math.sin(a)*70,5,.3,1)}}
const orGone=o=>!o||o.dead||!dogs.includes(o);
function orStrike(x,y,R,o,big){orBolt(x+rnd(-50,50),y-560,x,y,big?10:7,.26,big?3:2);noise(.2,.09,300);tone(100,.2,"sawtooth",.045,-40);addShake(big?5:2.5);ring(x,y,R*1.25,ORC,.26,6);orSpark(x,y,10,280);if(Math.random()<.5)cracks.push({x,y,a:rnd(0,TAU),L:34,t:1.6,m:1.6});for(const k of cats)if(Math.hypot(k.x-x,(k.y-y)/.8)<R)orBurn(k,o,x,y)}
function orTick(dt){
  for(const d of dogs){if(!isOr(d)||d.dead)continue;d.hopT=9;d.inv=Math.max(0,(d.inv||0)-dt);d.stT=d.stun>0?(d.stT||0)+dt:0;if(d.ai.type!="oreye"||d.stun>0){d.lift=Math.max(0,(d.lift||0)-dt*170);if(OR.eye&&OR.eye.o==d)OR.eye=null}
    if(OR.fake.length&&(d.ai.type!="oromen"||d.stun>0))orPoof();
    /* FORETOLD: where the cat is now, struck a second from now */
    const M=d.tr;if(M){if(d.stun>0)d.tr=null;else if((M.t-=dt)<=0){M.t=ORV.stepGap;const k=cats.filter(k=>!k.down).sort((a,b)=>dist(a,d)-dist(b,d))[0];if(k){OR.step.push({x:k.x,y:k.y,t:ORV.stepWait,o:d});tone(820+M.n*14,.04,"sine",.018,120)}if(--M.n<=0)d.tr=null}}}
  for(const m of OR.step){if(orGone(m.o)||m.o.stun>0){m.t=-9;continue}m.t-=dt;if(m.t<=0)orStrike(m.x,m.y,ORV.stepR,m.o)}OR.step=OR.step.filter(m=>m.t>0);
  /* BALL LIGHTNING */
  for(const b of OR.ball){b.t+=dt;const d=b.o;if(orGone(d)){b.end=1;orSpark(b.x,b.y-26,12);continue}if(b.t<0)continue;b.h=lerp(b.h,26,1-Math.exp(-dt*2.5));
    if(b.back){const q=Math.hypot(d.x-b.x,d.y-b.y)||1;b.x+=(d.x-b.x)/q*ORV.backV*dt;b.y+=(d.y-b.y)/q*ORV.backV*dt;b.h=lerp(b.h,90,1-Math.exp(-dt*6));if(Math.random()<dt*60)P({x:b.x,y:b.y-b.h,vx:rnd(-40,40),vy:rnd(-40,40),life:.3,size:rnd(3,6),col:pick(["#fff",ORC]),glow:true});
      if(q<d.r+16){b.end=1;SFX.boom();addShake(9);stop(.05);ring(d.x,d.y-80,150,ORC,.3,8);orSpark(d.x,d.y-90,30,460);if(!(d.inv>0)){if(d.gd>0&&!(d.stun>0)){d.gd=Math.max(0,d.gd-ORV.ballGuard);d.gt=0}dmgDog(d,ORV.ballHp,b.k,0,0,{src:"ball",dmg:ORV.ballHp});if(!d.dead&&d.gd<=0&&!(d.stun>0))orBreak(d,null,"GUARD BROKEN!",2.2)}}continue}
    const k=cats.filter(k=>!k.down).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];if(k){const q=Math.hypot(k.x-b.x,k.y-b.y)||1,u=1-Math.exp(-dt*2.1),v=ORV.ballV*(d.rage?1.2:1);b.vx=lerp(b.vx,(k.x-b.x)/q*v,u);b.vy=lerp(b.vy,(k.y-b.y)/q*v,u)}b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const k of cats){if(k.down)continue;const q=Math.hypot(k.x-b.x,(k.y-b.y)/.85),X=Math.hypot(k.x+(k.fx||0)*30-b.x,k.y+(k.fy||0)*24-b.y);
      if(k.atk>0&&X<78&&b.t>.2){b.back=1;b.k=k;SFX.parry();stop(.05);addShake(4);floatText(b.x,b.y-90,"SENT BACK!","#fff",true);orSpark(b.x,b.y-b.h,18,340);break}
      if(b.t>.35&&q<ORV.ballR+14&&!orSafe(k)&&!((k.jz||0)>60)){b.end=1;orBurn(k,d,b.x,b.y,false);ring(b.x,b.y-20,90,ORC,.25,6);SFX.boom();break}}
    if(b.t>ORV.ballLife){b.end=1;orSpark(b.x,b.y-b.h,14)}}OR.ball=OR.ball.filter(b=>!b.end);
  /* STORM FRONT. u: how far past the line the cat is; v: how far along it */
  for(const w of OR.front){if(orGone(w.o)||w.o.stun>0){w.q=1e9;continue}const was=w.t;w.t+=dt;if(was<0&&w.t>=0){SFX.thunder();addShake(5)}if(w.t<0)continue;w.q+=ORV.frontV*(w.o.rage?1.12:1)*dt;const X=w.x+w.c*w.q,Y=w.y+w.s*w.q;if(Math.random()<dt*20)addShake(.8);
    for(const k of cats){if(k.down||w.hit.has(k))continue;const u=(k.x-X)*w.c+(k.y-Y)*w.s,v=-(k.x-X)*w.s+(k.y-Y)*w.c;if(Math.abs(u)<16&&Math.abs(v)<ORV.frontHalf&&Math.abs(v-w.g)>ORV.calm){if(orSafe(k))continue;w.hit.add(k);orBurn(k,w.o,X,Y,false)}}}OR.front=OR.front.filter(w=>w.q<ORV.frontRun);
  /* EYE OF THE STORM */
  const E=OR.eye;if(E){E.t+=dt;E.r=lerp(E.r,lerp(ORV.eyeR,ORV.eyeMin,clamp(E.t/ORV.eye,0,1)),1-Math.exp(-dt*3));
    if(E.t>1){if(!E.to||Math.hypot(E.to[0]-E.x,E.to[1]-E.y)<14)E.to=orSpot(E.o.x,E.o.y,90,290);const q=Math.hypot(E.to[0]-E.x,E.to[1]-E.y)||1,v=ORV.eyeV*clamp((E.t-1)*1.5,0,1);E.x+=(E.to[0]-E.x)/q*v*dt;E.y+=(E.to[1]-E.y)/q*v*dt}
    if(E.t>.5&&Math.random()<dt*17){for(let i=0;i<6;i++){const a=rnd(0,TAU),r=rnd(E.r+36,620),x=E.x+Math.cos(a)*r,y=E.y+Math.sin(a)*r*.8;if(!stFree(x,y))continue;orBolt(x+rnd(-60,60),y-560,x,y,rnd(4,8),.2,2);ring(x,y,50,ORC,.22,5);orSpark(x,y,5,220);if(Math.random()<.3)noise(.12,.05,400);break}addShake(1.4)}
    if(E.t>.9)for(const k of cats){if(k.down)continue;const out=Math.hypot(k.x-E.x,(k.y-E.y)/.8)>E.r;let h=E.out.get(k)||0;h=out?h+dt:Math.max(0,h-dt*2);if(h>ORV.eyeGrace){if(!orSafe(k)){orBolt(k.x+rnd(-40,40),k.y-560,k.x,k.y,11,.3,3);SFX.thunder();orBurn(k,E.o,k.x,k.y,false);h=ORV.eyeGrace-ORV.eyeTick}else h=ORV.eyeGrace*.8}E.out.set(k,h)}}
  /* FALSE OMENS: a cut on a false one */
  for(const q of OR.fake){q.t+=dt;for(const k of cats)if(k.atk>0&&!k.down&&q.t>.25&&Math.hypot(k.x+(k.fx||0)*30-q.x,k.y+(k.fy||0)*24-q.y)<84){q.end=1;orSpark(q.x,q.y-90,26,380);floatText(q.x,q.y-250,"false!","#c9a2ff",true);OR.beam=OR.beam.filter(b=>Math.hypot(b.x-q.x,b.y+60-q.y)>4);if(!orSafe(k))orBurn(k,q.o,q.x,q.y,false);break}}OR.fake=OR.fake.filter(q=>!q.end);
  for(const b of OR.beam){if(orGone(b.o)){b.t=-9;continue}const was=b.t;b.t-=dt;if(was>0&&b.t<=0){const a=Math.atan2(b.ty-60-b.y,b.tx-b.x),L=Math.hypot(b.tx-b.x,b.ty-60-b.y)+170,X=b.x+Math.cos(a)*L,Y=b.y+Math.sin(a)*L;orBolt(b.x,b.y,X,Y,12,.3,3);SFX.thunder();addShake(8);b.ok=1;
      for(const k of cats){const px=k.x-b.x,py=k.y-60-b.y,u=clamp(px*Math.cos(a)+py*Math.sin(a),0,L);if(Math.hypot(px-Math.cos(a)*u,py-Math.sin(a)*u)<34)orBurn(k,b.o,b.x,b.y+60)}}}OR.beam=OR.beam.filter(b=>b.t>0);
  for(const q of OR.die)q.t+=dt;OR.die=OR.die.filter(q=>q.t<5)}
slashHit=(f=>(k,d,s)=>{if(!isOr(d)||d.dead||NET.role=="client")return f(k,d,s);if(d.inv>0)return;
  if(d.ai.type=="oromen"&&d.ai.st=="act"&&!s.src&&d.ai.t>.25){orBreak(d,k,"SEEN THROUGH!",ORV.broken);return}return f(k,d,s)})(slashHit);
dmgDog=(f=>(d,n,by,kx,ky,s)=>{if(!isOr(d))return f(d,n,by,kx,ky,s);if(d.inv>0)return;f(d,n,by,(kx||0)*.2,(ky||0)*.2,s)})(dmgDog);
chooseAtk=(f=>(d,q)=>isOr(d)?d.nap?null:orChoose(d,q):f(d,q))(chooseAtk);
enemyAct=(f=>(d,t,dt)=>isOr(d)?orAct(d,t,dt):f(d,t,dt))(enemyAct);
updateFoes=(f=>dt=>{f(dt);orTick(dt)})(updateFoes);
mwReset=(f=>()=>{f();Object.assign(OR,{step:[],ball:[],front:[],eye:null,fake:[],beam:[],die:[]})})(mwReset);
inDanger=(f=>k=>{const r=f(k);if(r)return r;for(const m of OR.step)if(m.t<.16&&Math.hypot(k.x-m.x,(k.y-m.y)/.8)<ORV.stepR)return m.o;
  for(const w of OR.front)if(w.t>=0&&!w.hit.has(k)){const X=w.x+w.c*w.q,Y=w.y+w.s*w.q,u=(k.x-X)*w.c+(k.y-Y)*w.s,v=-(k.x-X)*w.s+(k.y-Y)*w.c;if(u>0&&u<56&&Math.abs(v)<ORV.frontHalf&&Math.abs(v-w.g)>ORV.calm)return w.o}
  for(const b of OR.beam)if(b.t<.18)return b.o;return r})(inDanger);
/* ---------- pictures: one still one, and the same one with lit eyes, until PixelLab has drawn the rest ---------- */
/* while the false ones stand about nothing but his eyes gives him away: no gem, no lock, no guard marks, and the sword leans to any of the three */
const orVeil=d=>isOr(d)&&d.ai&&d.ai.type=="oromen"&&d.ai.st=="act"&&!(d.stun>0),orHid=()=>dogs.find(orVeil);
tgPick=(f=>k=>{const d=f(k);return d&&orVeil(d)?null:d})(tgPick);tgGem=(f=>(d,on)=>{if(!orVeil(d))f(d,on)})(tgGem);tgNext=(f=>k=>{if(!orHid())f(k)})(tgNext);
aimAngle=(f=>(k,r)=>{const d=orHid();if(!d)return f(k,r);const i=k.inp||{};if(Math.hypot(i.ax||0,i.ay||0)>.35)return Math.atan2(i.ay,i.ax);if(Math.hypot(i.x||0,i.y||0)>.3)return Math.atan2(i.y,i.x);const b=[d,...OR.fake].sort((p,q)=>dist(p,k)-dist(q,k))[0];return dist(b,k)<165?Math.atan2(b.y-k.y,b.x-k.x):Math.atan2(k.fy||0,k.fx||1)})(aimAngle);
function orPic(im,x,y,fl,rot,sx,sy,al,tint){const w=im.naturalWidth,h=im.naturalHeight;if(!w||al<=0)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(x),Math.round(y));g.rotate(rot);g.scale(fl*sx,sy);tintNow=tint||null;(tint?stained:(...a)=>g.drawImage(...a))(im,0,0,w,h,-104,-h+6,w,h);tintNow=null;g.restore()}
/* he is tall enough to hide a cat, so he thins out while one stands behind him */
const orThin=(x,y)=>cats.some(k=>!k.down&&Math.abs(k.x-x)<128&&k.y<y-6&&k.y>y-226)?.5:1;
function orDraw(d){const A=d.ai||{},W0=A.st=="wind",p=W0?clamp(A.t/A.w,0,1):0,ty=A.type;if(Math.abs(d.fx||0)>.15)d.fl=d.fx<0?-1:1;const fl=d.fl||1,v=Math.hypot(d.vx,d.vy),lit=orGlow(d),li=d.lift||0;
  let rot=0,sx=1,sy=1+.01*Math.sin(time*2.2),dx=0,dy=0;const e=u=>u*u*(3-2*u);
  if(d.stun>0){rot=-fl*.1+Math.sin(time*12)*.018;sy=.95}
  else if(W0){if(ty=="orsweep")rot=-fl*.17*e(p);else{dy=-9*e(p);sy=1+.035*p}}
  else if(ty=="orsweep"&&A.st=="act")rot=fl*lerp(-.17,.22,Math.min(1,A.t/.08));
  else if(ty=="orsweep"&&A.st=="rec")rot=fl*lerp(.22,0,e(clamp(A.t/A.r,0,1)));
  else if(v>16){rot=Math.sin(d.anim*.7)*.02;dy=-Math.abs(Math.sin(d.anim*.7))*4}
  shadow(d.x,d.y+6,56-li*.4,.38);const ht=hitTint(d),wh=W0&&ty=="orsweep"&&p>.76&&Math.floor(time*16)%2==0;
  if(lit){glow(d.x,d.y-150-li,170+10*Math.sin(time*13),ORC,.4)}
  orPic(lit?ORE:ORI,d.x+dx,d.y+10+dy-li,fl,rot,sx,sy,orThin(d.x,d.y),ht||(wh?["#ffffff",.85]:null));
  if(lit)for(const q of[-6,20])glow(d.x+fl*q,d.y-182+dy-li,20+5*Math.sin(time*21+q),"#dff6ff",.85);
  if(W0&&ty!="orsweep"){const[x,y]=orHead(d);glow(x,y,50+70*p,ORC,.35+.5*p)}
  if(d.stun>0)for(let i=0;i<3;i++){const a=time*4+i*TAU/3;txt("✦",d.x+Math.cos(a)*44,d.y-246+Math.sin(a)*10,24,"#fff6a0")}
  if(d.nap||d.stun>0||orVeil(d))return;const n=Math.ceil(d.gm);for(let i=0;i<n;i++){const x=d.x+(i-(n-1)/2)*15,q=clamp(d.gd-i,0,1),y=d.y-256-li;g.fillStyle="#14080f";g.fillRect(x-7,y,14,8);g.fillStyle=q>.15?"#ffe09a":"#4a4458";g.fillRect(x-6,y+1,Math.max(q>.15?3:12,12*q),6)}}
drawDog=(f=>d=>{if(!isOr(d))return f(d);orDraw(d);if(d.nap&&d.see>.05)txt("?",d.x,d.y-256,22+d.see*14,d.see>.6?"#ff9a4a":"#ffe6b0");const A=d.ai||{};
  if(A.type=="orsweep"&&(A.st=="act"||A.st=="rec")){const e=A.t+(A.st=="rec"?A.a:0);if(e<.36){g.save();g.translate(d.x+Math.cos(A.a0)*24,d.y-34+Math.sin(A.a0)*16);g.scale(1,.82);slashSpr(3,0,0,370,A.a0,1,1,d.fl||1,Math.min(16,3+Math.floor(e/.36*14)));g.restore()}}
  if(A.st=="wind"&&A.gl){const e=time-A.gt,r=REDM.has(A.type),u=Math.min(1,e/.07);glint(r,d.x+(d.fx||0)*14,d.y-130,(r?64:120)*u*(1-.25*clamp((e-.12)/.2,0,1)),1-clamp((e-.24)/.12,0,1))}})(drawDog);
drawTele=(f=>d=>{if(!isOr(d))return f(d);const A=d.ai;if(!AH.on||!A||A.st!="wind")return;const p=clamp(A.t/A.w,0,1);g.save();g.globalCompositeOperation="lighter";
  if(A.type=="orsweep"){g.fillStyle="#9fd4ff";g.globalAlpha=.14+.26*p;const R=d.r+ORV.reach;g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R,R*.82,0,A.a0-1.3,A.a0+1.3);g.closePath();g.fill()}
  else{g.strokeStyle="#ff3a4a";g.lineWidth=3;g.globalAlpha=.9;g.beginPath();g.ellipse(d.x,d.y+6,80,36,0,0,TAU);g.stroke()}g.restore()})(drawTele);
const orJag=(x1,y1,x2,y2,n,j,sd)=>{g.beginPath();for(let i=0;i<=n;i++){const u=i/n,k=i&&i<n?Math.sin(i*12.9+sd+Math.floor(time*20)*3.1)*j:0;const x=lerp(x1,x2,u)+k*.5,y=lerp(y1,y2,u)+k;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};
/* on the floor: the trail, the two halves of a front with the calm between them, the calm eye and the dark round it */
mwFloor=(f=>()=>{f();
  const E=OR.eye;if(E){const a=.5*clamp(E.t*2,0,1);g.save();g.globalAlpha=a;g.fillStyle="#050a1e";g.beginPath();g.rect(E.x-1700,E.y-1300,3400,2600);g.ellipse(E.x,E.y,E.r,E.r*.8,0,0,TAU,true);g.fill();g.globalAlpha=.95;g.lineWidth=5;g.strokeStyle=ORG;g.beginPath();g.ellipse(E.x,E.y,E.r,E.r*.8,0,0,TAU);g.stroke();g.globalAlpha=.5;g.lineWidth=2;g.strokeStyle="#fff";g.beginPath();g.ellipse(E.x,E.y,E.r-9,(E.r-9)*.8,0,0,TAU);g.stroke();g.restore();glow(E.x,E.y,E.r*1.5,ORG,.22)}
  for(const m of OR.step){const u=1-m.t/ORV.stepWait,R=ORV.stepR;g.save();g.translate(m.x,m.y);g.scale(1,.8);g.globalAlpha=.16+.3*u;g.fillStyle="#123a6a";g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.globalAlpha=.35+.6*u;g.strokeStyle=m.t<.2?"#fff":ORC;g.lineWidth=3;g.beginPath();g.arc(0,0,R*(1-.25*u),0,TAU);g.stroke();g.restore();glow(m.x,m.y,R*1.3,ORC,.1+.4*u*u)}
  for(const b of OR.ball)if(b.t>=0)shadow(b.x,b.y,20,.4);
  for(const b of OR.beam){g.save();g.globalAlpha=.25+.6*(1-b.t/.42);g.strokeStyle="#ff5a68";g.lineWidth=3;g.beginPath();g.moveTo(b.x,b.y+60);g.lineTo(b.x+(b.tx-b.x)*1.6,b.y+60+(b.ty-60-b.y)*1.6);g.stroke();g.restore()}
  for(const w of OR.front){if(w.t<-ORV.frontWait)continue;const X=w.x+w.c*w.q,Y=w.y+w.s*w.q,al=w.t<0?.3+.25*Math.sin(time*18):clamp((ORV.frontRun-w.q)/90,0,1),H=ORV.frontHalf,at=v=>[X-w.s*v,Y+w.c*v],G=w.g,C=ORV.calm;
    g.save();/* where the gap will pass */if(AH.on){const[a,b]=at(G-C),[c,e]=at(G+C),L=ORV.frontRun-w.q;g.globalAlpha=.13;g.fillStyle=ORG;g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.lineTo(c+w.c*L,e+w.s*L);g.lineTo(a+w.c*L,b+w.s*L);g.fill()}
    for(const[v0,v1]of[[-H,G-C],[G+C,H]]){const[a,b]=at(v0),[c,e]=at(v1);g.globalAlpha=.62*al;g.strokeStyle="#07122e";g.lineWidth=46;g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.stroke();if(w.t>=0){g.globalAlpha=.34*al;g.fillStyle="#0c2a66";g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.lineTo(c,e-104);g.lineTo(a,b-104);g.fill()}}
    g.globalCompositeOperation="lighter";for(const[v0,v1]of[[-H,G-C],[G+C,H]]){if(v1<=v0)continue;const[a,b]=at(v0),[c,e]=at(v1);for(const[lw,k,o,j,h]of[[30,"#1c5fae",.35,4,0],[10,ORC,.7,11,0],[3,"#fff",1,13,0],[8,"#4a9cff",.8,12,34],[3,"#fff",1,14,34],[8,"#8a6cff",.7,13,68],[3,"#fff",.85,15,68],[6,"#4a9cff",.5,14,100]]){if(w.t<0&&h)continue;g.globalAlpha=o*al;g.strokeStyle=k;g.lineWidth=lw;orJag(a,b-h,c,e-h,Math.max(3,Math.round((v1-v0)/34)),j,v0+h)}}
    g.restore();for(const v of[G-C,G+C]){const[a,b]=at(v);glow(a,b-26,46,ORG,.7*al)}}})(mwFloor);
const orBall=b=>{const y=b.y-b.h,z=1.05+.07*Math.sin(time*9+b.ph);glow(b.x,y,62,ORC,.55+.15*Math.sin(time*17+b.ph));if(ORB.naturalWidth){g.save();g.imageSmoothingEnabled=false;g.translate(b.x,y);g.rotate(Math.sin(time*3+b.ph)*.5);g.scale(z,z);g.drawImage(ORB,-ORB.naturalWidth/2,-ORB.naturalHeight/2);g.restore()}
  g.save();g.globalCompositeOperation="lighter";g.strokeStyle="#fff";g.lineWidth=2;g.globalAlpha=.8;for(let i=0;i<3;i++){const a=time*5+i*TAU/3+b.ph;orJag(b.x+Math.cos(a)*18,y+Math.sin(a)*18,b.x+Math.cos(a+.5)*44,y+Math.sin(a+.5)*40,4,7,i)}g.restore()};
function orDie(q){const u=clamp(q.t/.8,0,1);shadow(q.x,q.y+6,56,.3);orPic(ORI,q.x,q.y+10,q.fl,-q.fl*1.4*u*u,1,1,clamp((5-q.t)*1.2,0,1),q.t<.1?["#ffffff",1]:["#0a1020",.3*u])}
drawnBurns=(f=>()=>f().concat(OR.die.map(q=>({y:q.y,f:()=>orDie(q)})),OR.ball.filter(b=>b.t>=0).map(b=>({y:b.y,f:()=>orBall(b)})),OR.fake.map(q=>({y:q.y,f:()=>{shadow(q.x,q.y+6,56,.38);orPic(ORI,q.x,q.y+10,q.fl,0,1,1+.01*Math.sin(time*2.2+q.ph),clamp(q.t*6,0,1)*orThin(q.x,q.y))}}))))(drawnBurns);
slice=(f=>(d,x,y)=>{if(!isOr(d))return f(d,x,y);OR.die.push({x:d.x,y:d.y,t:0,fl:d.fl||1});orPoof();SFX.thunder();SFX.boom();for(let i=0;i<4;i++)orBolt(d.x,d.y-100,d.x+rnd(-160,160),d.y-560,12,.5,4);orSpark(d.x,d.y-90,70,620);ring(d.x,d.y,320,ORG,.6,10);pulse(d.x,d.y,760,ORC,.5);addShake(20)})(slice);
/* the boss bar */
mwBar=(f=>()=>{f();const d=dogs.find(z=>isOr(z)&&!z.nap),u=OR.bar=clamp(OR.bar+(d?1:-1)*UI.dt*3,0,1);if(d)OR.hp=Math.max(0,d.hp/d.max);else if(!u){OR.lag=1;OR.hp=1}else OR.hp=0;if(!u)return;OR.lag=Math.max(OR.hp,OR.lag+(OR.hp-OR.lag)*(1-Math.exp(-UI.dt*2.2)));
  const w=TOUCH.on?420:560,y=H-58+(1-out3(u))*110,j=d&&d.flash>0?rnd(-4,4):0;meter(W/2-w/2+j,y,w,34,OR.hp,d&&d.rage?"#9a6cff":"#3fa8e8",OR.lag,2);txt("Storm Oracle",W/2,y-6,24,d&&d.rage?"#e0c8ff":"#bfeaff")})(mwBar);
if(/foe=oracle/.test(location.search))orLoad();
