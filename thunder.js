"use strict";
/* THUNDER MAW, the Tibetan mastiff with the hammer: a regular enemy of Heaven's Divide (picked by the owner 2027-01-01).
   THUNDERCLAP   he strikes the floor: a white flash first, and the blow itself one beat later, as thunder follows lightning. Dodging on the flash is too early.
   STATIC MANE   not an attack. His fur fills with static (the blue bar) and crackles while it lasts. A quick cut shocks the cat; a heavy cut grounds him and he stands open. Or wait: it runs out.
   HAMMERFALL    a slow blow from overhead. Rings of lightning roll out of it: dodge through them or jump over them. His hammer is stuck for a moment after.
   STORM MARK    marks fall where the cat was standing and the bolts strike them in the same order.
   THUNDER STEP  he is a bolt: three corners, then he stands beside the cat and swings. White flash: that last one can be parried.
   Everything he can do is settled in TMV. He stands on the round stone landing of Skybreak Canyon, on the road to Heaven's Divide (maps.js, "divide-road", pack cn1; canyon.js puts that list into the game).
   Place him in the Playground (?try=divide,3200,1300&playground&foe=tmaw) or with spawnDog("tmaw",{x,y}). */
const TMC="#7fc8ff",TMI=new Image(),isTm=d=>d.type=="tmaw",TMZ=.5,
TMV={beat:.62,clapR:215,ringV:300,ringMax:430,ringGap:.72,rings:{novice:1,veteran:2,champion:3},fallR:92,
  marks:{novice:4,veteran:6,champion:8},markGap:.3,markWait:.9,markR:62,leg:.15,legs:3,reach:104,hitW:.5,
  maneOn:5.5,maneOff:8,zap:.18,rub:.16,ground:1.5};
const TM={clap:[],ring:[],mark:[],die:[]};
const tmTier=d=>d.tier||d.rank&&d.rank.id||"veteran",tmN=(o,d)=>o[tmTier(d)]||o.veteran,tmMane=d=>!!d.mane&&!(d.stun>0)&&!d.nap&&!d.dead;
/* HIS BODY (PixelLab, in the game since 2027-01-02): strips of 256 px squares, assets/anim/tm_<clip>_<side>.webp; the west is the east turned over.
   TMF: frames and sides of every clip. tmPose picks clip, side and frame. TMO: the middle of his body and the line of his feet in the square, by side. TMI is the old still picture, shown until a strip has come (and on the home menu).
   PixelLab's hammer raise from behind has a wrong face and is left out: the overhead blow stands in there. */
const TB={},TMF={idle:[4,["s","se","e","ne","n"]],walk:[6,["s","se","e","ne","n"]],run:[6,["s","se","e","ne","n"]],slam:[9,["se","ne"]],swing:[9,["se","ne"]],raise:[9,["se"]],mane:[8,["se"]],hurt:[8,["se"]],defeat:[8,["se","ne"]]},TMO={s:[112,226],se:[110,232],e:[114,233],ne:[138,228],n:[142,226]};
function tmLoad(){if(TMI.src)return;TMI.src="assets/standby/thunder_maw.webp";for(const n in TMF)for(const k of TMF[n][1]){const i=TB[n+"_"+k]=new Image();i.src="assets/anim/tm_"+n+"_"+k+".webp"}}
/* five sides out of the way he faces, with a little give so that he does not flicker between two */
function tmSide(d){const a=Math.atan2(d.fy||0,Math.abs(d.fx||0))*180/Math.PI,L=[["n",-90],["ne",-45],["e",0],["se",45],["s",90]],o=L.find(q=>q[0]==d.od);if(o&&Math.abs(a-o[1])<30)return d.od;return d.od=L.reduce((p,q)=>Math.abs(a-q[1])<Math.abs(a-p[1])?q:p)[0]}
function tmPose(d){const A=d.ai||{},ty=A.type,st=A.st,k=tmSide(d),v=Math.hypot(d.vx,d.vy),p=st=="wind"?clamp(A.t/A.w,0,1):0,two=k[0]=="n"?"ne":"se",in_=(a,b,u)=>Math.min(b,a+Math.floor(clamp(u,0,1)*(b-a+1)));
  if(d.stun>0)return["hurt","se",d.stT<.55?in_(0,4,d.stT/.55):3+Math.floor(time*3)%3];
  if(ty=="tmhit"){if(st=="wind")return["swing",two,in_(0,4,p)];if(st=="act")return["swing",two,in_(5,6,A.t/A.a)];if(st=="rec")return["swing",two,in_(7,8,A.t/A.r)]}
  else if(ty=="tmfall"||ty=="tmclap"){if(st=="wind")return["slam",two,in_(0,4,p*1.05)];if(st=="act")return["slam",two,in_(5,7,A.t/.14)];if(st=="rec")return["slam",two,A.t>A.r-.16?0:7+Math.floor(time*8)%2]}
  else if(ty=="tmmark"){if(two=="ne"){if(st=="wind")return["slam","ne",in_(0,3,p)];if(st=="act"||st=="rec")return["slam","ne",st=="rec"&&A.t>A.r*.6?0:3]}
    else{if(st=="wind")return["raise","se",in_(0,5,p)];if(st=="act")return["raise","se",5];if(st=="rec")return["raise","se",in_(6,8,A.t/A.r)]}}
  else if(ty=="tmstep"&&st=="wind")return two=="se"?["mane","se",in_(0,4,p)]:["idle",k,Math.floor(time*10)%4];
  if(d.mane&&d.mT<.8&&two=="se")return["mane","se",in_(0,7,d.mT/.8)];
  if(v>95)return["run",k,Math.floor((d.anim||0)*.75/TAU*6)%6];if(v>16)return["walk",k,Math.floor((d.anim||0)*.7/TAU*6)%6];return["idle",k,Math.floor(time*5)%4]}
function tmBody(c,x,y,fl,al,tint){const im=TB[c[0]+"_"+c[1]],o=TMO[c[1]];if(!im||!im.naturalWidth)return tmPic(x,y,fl,0,1,1,al,tint);if(al<=0)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(x),Math.round(y));g.scale(fl,1);const f=Math.min(Math.max(0,c[2]),im.naturalWidth/256-1);tintNow=tint||null;(tint?stained:(...a)=>g.drawImage(...a))(im,f*256,0,256,256,-o[0],-o[1],256,256);tintNow=null;g.restore()}
Object.assign(AT,{tmclap:{w:.85,a:TMV.beat+.1,r:.75},tmfall:{w:1,a:.12,r:1.5},tmmark:{w:.75,a:.2,r:.55},tmstep:{w:.55,a:9,r:.1},tmhit:{w:TMV.hitW,a:.16,r:.8}});
for(const m of["tmclap","tmfall","tmmark","tmstep"])REDM.add(m);for(const m of["tmclap","tmmark"])SOFTM.add(m);
DUEL.tmaw={hp:26,gd:3};NAMES.tmaw=["THUNDER MAW","Count one beat after the flash. Never cut a crackling mane.",TMC];
spawnDog=(f=>(t,at)=>{if(t!="tmaw")return f(t,at);tmLoad();const m=roninMet;roninMet=true;f("ronin",at);roninMet=m;const h=Math.round(DUEL.tmaw.hp*dm().hp);Object.assign(dogs[dogs.length-1],{type:"tmaw",hp:h,max:h,gd:3,gm:3,r:34,spd:118,sp0:118,sc:TMZ,chg:.45,mane:0})})(spawnDog);
const tmBolt=(x1,y1,x2,y2,w=6,t=.24,n=2)=>mkBolt({x:x1,y:y1},{x:x2,y:y2},TMC,w,t,n);
const tmSpark=(x,y,n,v=260)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.3,1)*v;P({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8-50,grav:260,life:rnd(.2,.55),size:rnd(2,5),col:pick(["#fff","#dff2ff",TMC,"#4a8fff"]),glow:true,drag:.94})}};
/* where the head of his hammer is, by the side he shows */
const tmHead=d=>{const[x,y]={s:[86,142],e:[42,172],ne:[-74,158],n:[-86,150]}[d.od]||[92,150];return[d.x+(d.fl||1)*x,d.y-y]};
/* lightning on the ground: no body behind it, so a cat in the air is over it */
function tmBurn(k,d,x,y){if(k.down||k.inv>0||k.dash>0||k.rush||(k.jz||0)>30)return false;hurtCat(k,{x,y:y+(Math.hypot(k.x-x,k.y-y)<2?2:0),vx:0,vy:0,stun:0,o:d});tmSpark(k.x,k.y-24,16);SFX.zap&&SFX.zap();return true}
function tmChoose(d,q){const o=[],add=(m,n)=>{if(m!=d.lastM)for(let i=0;i<n;i++)o.push(m)};
  if(q<210){add("tmclap",3);add("tmfall",2);if(q<d.r+TMV.reach)add("tmhit",1)}else if(q<330)add("tmfall",1);
  if(q>150&&q<560)add("tmstep",3);if(q<620&&!d.mk&&!TM.mark.some(m=>m.o===d))add("tmmark",q>260?2:1);return o.length?pick(o):null}
/* any blow the shared rules give him by name becomes his plain swing */
startAtk=(f=>(d,ty,t)=>{if(!isTm(d))return f(d,ty,t);if(!/^tm/.test(ty))ty="tmhit";f(d,ty,t);d.lastM=ty;const A=d.ai;
  if(ty=="tmhit")A.w=TMV.hitW;else if(ty=="tmfall")A.w=Math.max(.9,A.w);
  if(ty=="tmclap"||ty=="tmfall"){tone(64,A.w,"sawtooth",.05,30)}if(ty=="tmmark"){tone(190,.6,"sawtooth",.04,240);noise(.5,.03,900)}if(ty=="tmstep"){tone(420,.45,"square",.025,900)}})(startAtk);
function tmLegs(d,t){const a=Math.atan2(t.y-d.y,t.x-d.x),q=dist(d,t),L=[],s=Math.random()<.5?1:-1,n=TMV.legs;
  for(let i=1;i<n;i++){const u=i/n,side=(i%2?s:-s)*Math.min(150,60+q*.28);L.push([d.x+Math.cos(a)*q*u-Math.sin(a)*side,d.y+Math.sin(a)*q*u+Math.cos(a)*side*.85])}
  /* he comes out beside the cat, on either hand, wherever there is floor */
  let e=null;for(const z of[1.2,-1.2,.5,-.5,Math.PI]){const x=t.x-Math.cos(a+z*s)*84,y=t.y-Math.sin(a+z*s)*66;if(stFree(x,y)){e=[x,y];break}}L.push(e||[d.x,d.y]);
  /* a corner over the edge of the city is left out */return L.filter((p,i)=>i==n-1||stFree(p[0],p[1]))}
function tmAct(d,t,dt){const A=d.ai,ty=A.type;A.t+=dt;const slowly=()=>{d.vx*=Math.pow(.01,dt);d.vy*=Math.pow(.01,dt)};
  if(A.st=="wind"){if(A.t<A.w*(ty=="tmfall"?.72:.85)){A.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(A.a0);d.fy=Math.sin(A.a0)}slowly();
    if(ty!="tmhit"&&Math.random()<dt*40){const[x,y]=tmHead(d),a=rnd(0,TAU),r=rnd(40,90);P({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*2.8,vy:-Math.sin(a)*r*2.8,life:.32,size:rnd(2,5),col:pick(["#fff",TMC]),glow:true,drag:1})}
    if(A.t>=A.w){A.st="act";A.t=0;A.fired=false}else return}
  const c=Math.cos(A.a0),s=Math.sin(A.a0);
  if(A.st=="act"){
    if(!A.fired){A.fired=true;
      if(ty=="tmclap"){/* the flash. The blow is still on its way */const x=d.x+c*46,y=d.y+s*36;TM.clap.push({x,y,t:0,o:d});flashA=Math.max(flashA,calm?.08:.3);pulse(x,y,520,"#ffffff",.18);tone(2600,.05,"square",.03,-900);tmSpark(x,y-6,18,300);addShake(2);tmBolt(x,y-420,x,y,7,.16,3)}
      else if(ty=="tmfall"){const x=d.x+c*88,y=d.y+s*68;SFX.boom();SFX.thunder();addShake(14);stop(.07);pulse(x,y,420,TMC,.3);tmBolt(x+rnd(-30,30),y-520,x,y,11,.34,4);tmSpark(x,y,30,420);gust(x,y,300,0,0,560);hitProps(x,y,TMV.fallR,A.a0,TMC,null);for(let i=0;i<8;i++)cracks.push({x:x+rnd(-18,18),y:y+rnd(-12,12),a:rnd(0,TAU),L:rnd(34,76),t:3,m:3});
        for(const k of cats)if(Math.hypot(k.x-x,(k.y-y)/.8)<TMV.fallR)tmBurn(k,d,x,y);const n=tmN(TMV.rings,d);for(let i=0;i<n;i++)TM.ring.push({x,y,r:40,w:i*TMV.ringGap,o:d,hit:new Set(),s:rnd(0,9)})}
      else if(ty=="tmmark"){const[x,y]=tmHead(d);tmBolt(x,y,x+rnd(-60,60),y-520,9,.34,3);SFX.thunder();addShake(4);d.mk={n:tmN(TMV.marks,d),t:0}}
      else if(ty=="tmstep"){A.L=tmLegs(d,t);A.i=0;A.from=[d.x,d.y];d.ghostA=.02;SFX.zap&&SFX.zap();tmSpark(d.x,d.y-60,26,420);pulse(d.x,d.y-50,260,TMC,.2)}
      else if(ty=="tmhit"){SFX.slash(2);noise(.2,.09,700);d.vx=c*200;d.vy=s*170;gust(d.x+c*60,d.y+s*40,220,c*300,s*300)}}
    if(ty=="tmhit"){slowly();for(const k of cats){if(k.down||A.hit.has(k)||k.dash>0||k.inv>0||dist(k,d)>d.r+TMV.reach||Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),A.a0))>1.2)continue;A.hit.add(k);if(foeHit(k,d)){if(d.ai!==A)return;heavy(k)}}}
    else if(ty=="tmstep"){const p=A.L[A.i],u=Math.min(1,A.t/TMV.leg),F=A.from,x=lerp(F[0],p[0],u),y=lerp(F[1],p[1],u);tmBolt(d.x,d.y-46,x,y-46,8,.2,1);d.x=x;d.y=y;d.vx=d.vy=0;d.inv=.1;
      if(u>=1){/* a corner */A.from=[x,y];A.t=0;A.i++;pulse(x,y-40,260,"#ffffff",.14);tmSpark(x,y-40,14,300);tone(900+A.i*260,.06,"square",.035,-300);noise(.06,.05,3200);addShake(2.5);
        if(A.i>=A.L.length){d.ghostA=null;ring(x,y,120,TMC,.3,7);const a=Math.atan2(t.y-y,t.x-x);d.fx=Math.cos(a);d.fy=Math.sin(a);startAtk(d,"tmhit",t);return}}}
    else slowly();
    if(A.t>=A.a){A.st="rec";A.t=0}}
  else if(A.st=="rec"){slowly();if(ty=="tmfall"&&Math.random()<dt*14)tmSpark(d.x+c*88,d.y+s*68,2,120);if(A.t>=A.r)aiReset(d,rnd(.6,1.15))}}
/* everything of his that is under way without him */
function tmStep(dt){
  for(const d of dogs){if(!isTm(d)||d.dead)continue;d.hopT=9;d.inv=Math.max(0,(d.inv||0)-dt);if(d.stun>0||d.nap||d.ai.st=="chase"||d.ai.type!="tmstep")d.ghostA=null;d.stT=d.stun>0?(d.stT||0)+dt:0;
    /* the mane fills, crackles, runs dry */
    if(d.nap){d.mane=0;d.chg=.45}else if(d.stun>0)d.mane=0;
    else if(d.mane){d.chg-=dt/TMV.maneOn;d.mT=(d.mT||0)+dt;if(Math.random()<dt*16){const a=rnd(0,TAU);tmBolt(d.x+Math.cos(a)*26,d.y-112+Math.sin(a)*24,d.x+Math.cos(a)*64,d.y-108+Math.sin(a)*50,2.5,.12,0)}if(d.chg<=0){d.chg=0;d.mane=0;tone(300,.3,"triangle",.03,-180)}}
    else{d.chg=Math.min(1,(d.chg||0)+dt/TMV.maneOff);if(d.chg>=1){d.mane=1;d.mT=0;floatText(d.x,d.y-226,"STATIC MANE",TMC,true);pulse(d.x,d.y-90,300,TMC,.3);tmSpark(d.x,d.y-110,24,300);tone(110,.5,"sawtooth",.05,260);noise(.4,.05,4200)}}
    /* the marks go down one by one, each where the cat is at that moment */
    const M=d.mk;if(M){if(d.stun>0)d.mk=null;else if((M.t-=dt)<=0){M.t=TMV.markGap;const k=cats.filter(k=>!k.down).sort((a,b)=>dist(a,d)-dist(b,d))[0];if(k){TM.mark.push({x:k.x,y:k.y,t:TMV.markWait,o:d});tone(620,.05,"square",.02,200)}if(--M.n<=0)d.mk=null}}}
  const gone=o=>!o||o.dead||!dogs.includes(o);
  for(const q of TM.clap){const was=q.t;q.t+=dt;/* struck down before the beat: no thunder */if(gone(q.o)||q.o.stun>0&&q.t<TMV.beat){q.end=1;continue}
    if(was<TMV.beat&&q.t>=TMV.beat){SFX.thunder();SFX.boom();addShake(15);stop(.05);ring(q.x,q.y,TMV.clapR*1.05,TMC,.34,14);pulse(q.x,q.y,TMV.clapR*2.4,TMC,.3);gust(q.x,q.y,TMV.clapR*1.5,0,0,620);tmSpark(q.x,q.y,34,520);hitProps(q.x,q.y,TMV.clapR*.8,rnd(0,TAU),TMC,null);
      for(let i=0;i<9;i++){const a=i/9*TAU+rnd(-.2,.2);tmBolt(q.x,q.y-8,q.x+Math.cos(a)*TMV.clapR,q.y+Math.sin(a)*TMV.clapR*.78,6,.26,1)}for(const k of cats)if(Math.hypot(k.x-q.x,(k.y-q.y)/.78)<TMV.clapR)tmBurn(k,q.o,q.x,q.y)}
    if(q.t>TMV.beat+.1)q.end=1}
  TM.clap=TM.clap.filter(q=>!q.end);
  for(const w of TM.ring){if(gone(w.o)){w.r=1e9;continue}if(w.w>0){w.w-=dt;if(w.w<=0&&w.o){tone(70,.2,"sine",.07,-20);pulse(w.x,w.y,200,TMC,.2)}continue}w.r+=TMV.ringV*dt;
    for(const k of cats){if(k.down||w.hit.has(k))continue;const e=Math.hypot(k.x-w.x,(k.y-w.y)/.8);if(Math.abs(e-w.r)<17){if(k.dash>0||k.inv>0||(k.jz||0)>30){if(!w.ok&&k.dash>0){w.ok=1}continue}w.hit.add(k);tmBurn(k,w.o,w.x,w.y)}}}
  TM.ring=TM.ring.filter(w=>w.r<TMV.ringMax);
  for(const m of TM.mark){if(gone(m.o)){m.t=-9;continue}m.t-=dt;if(m.t<=0){tmBolt(m.x+rnd(-50,50),m.y-560,m.x,m.y,10,.28,3);noise(.3,.12,260);tone(90,.25,"sawtooth",.06,-40);addShake(5);ring(m.x,m.y,TMV.markR*1.3,TMC,.28,8);pulse(m.x,m.y,240,"#fff",.16);tmSpark(m.x,m.y,16,320);hitProps(m.x,m.y,TMV.markR,rnd(0,TAU),TMC,null);cracks.push({x:m.x,y:m.y,a:rnd(0,TAU),L:40,t:2,m:2});for(const k of cats)if(Math.hypot(k.x-m.x,(k.y-m.y)/.8)<TMV.markR)tmBurn(k,m.o,m.x,m.y)}}
  TM.mark=TM.mark.filter(m=>m.t>0);for(const q of TM.die)q.t+=dt;TM.die=TM.die.filter(q=>q.t<5)}
/* STATIC MANE: what a cut does to him while he crackles */
slashHit=(f=>(k,d,s)=>{if(!isTm(d)||d.dead||NET.role=="client")return f(k,d,s);if(d.inv>0&&d.ai.type=="tmstep")return;const hv=k.upp||k.atkM>.4||k.rush;
  /* every quick cut rubs more static into his fur, so hammering at him only wakes it sooner */
  if(!tmMane(d)||s.src){if(!hv&&!s.src&&!d.nap)d.chg=Math.min(1,(d.chg||0)+TMV.rub);return f(k,d,s)}
  if(hv){d.mane=0;d.chg=0;d.mk=null;d.gd=0;d.gt=0;d.ghostA=null;aiReset(d,1);d.stun=TMV.ground;clang(k,d,true);SFX.perfect();stop(.1);addShake(10);floatText(d.x,d.y-230,"GROUNDED!","#ffe27a",true);for(let i=0;i<6;i++){const a=i/6*TAU;tmBolt(d.x,d.y-90,d.x+Math.cos(a)*120,d.y+Math.sin(a)*60,5,.3,1)}ring(d.x,d.y,170,"#ffe27a",.4,9);return}
  if(time<(d.zpT||0))return;d.zpT=time+.5;d.chg=Math.max(.05,d.chg-TMV.zap);clang(k,d);tmBolt(d.x,d.y-80,k.x,k.y-26,8,.26,2);if(SFX.zap)SFX.zap();d.fx=(k.x-d.x)/(dist(k,d)||1);d.fy=(k.y-d.y)/(dist(k,d)||1);
  if(!(k.inv>0)&&!(k.dash>0)&&!k.down){const h=k.hp;hurtCat(k,{x:d.x,y:d.y,vx:0,vy:0,stun:0,o:d});if(k.hp<h)floatText(k.x,k.y-92,"shocked",TMC)}if(d.ai.st=="chase"){startAtk(d,"tmhit",k)}})(slashHit);
dmgDog=(f=>(d,n,by,kx,ky,s)=>{if(!isTm(d))return f(d,n,by,kx,ky,s);if(d.inv>0&&d.ai.type=="tmstep")return;f(d,n,by,(kx||0)*.3,(ky||0)*.3,s)})(dmgDog);
chooseAtk=(f=>(d,q)=>isTm(d)?d.nap?null:tmChoose(d,q):f(d,q))(chooseAtk);
enemyAct=(f=>(d,t,dt)=>isTm(d)?tmAct(d,t,dt):f(d,t,dt))(enemyAct);
updateFoes=(f=>dt=>{f(dt);tmStep(dt)})(updateFoes);
mwReset=(f=>()=>{f();TM.clap=[];TM.ring=[];TM.mark=[];TM.die=[]})(mwReset);
/* a dodge at the last moment counts as perfect against these as well */
inDanger=(f=>k=>{const r=f(k);if(r)return r;for(const q of TM.clap)if(TMV.beat-q.t<.2&&q.t<TMV.beat&&Math.hypot(k.x-q.x,(k.y-q.y)/.78)<TMV.clapR)return q.o;
  for(const w of TM.ring)if(!(w.w>0)&&!w.hit.has(k)){const e=Math.hypot(k.x-w.x,(k.y-w.y)/.8)-w.r;if(e>0&&e<46)return w.o}
  for(const m of TM.mark)if(m.t<.16&&Math.hypot(k.x-m.x,(k.y-m.y)/.8)<TMV.markR)return m.o;return r})(inDanger);
/* ---------- pictures ---------- */
function tmPic(x,y,fl,rot,sx,sy,al,tint){const w=TMI.naturalWidth,h=TMI.naturalHeight;if(!w||al<=0)return;g.save();g.globalAlpha*=al;g.translate(x,y);g.rotate(rot);g.scale(fl*sx*TMZ,sy*TMZ);tintNow=tint||null;(tint?stained:(...a)=>g.drawImage(...a))(TMI,0,0,w,h,-w*.43,-h+4,w,h);tintNow=null;g.restore()}
function tmDraw(d){const A=d.ai||{},W0=A.st=="wind",p=W0?clamp(A.t/A.w,0,1):0,ty=A.type;if(Math.abs(d.fx||0)>.15)d.fl=d.fx<0?-1:1;const fl=d.fl||1;
  if(d.ghostA!=null){glow(d.x,d.y-50,90,TMC,.9);glow(d.x,d.y-50,40,"#fff",.9);return}
  shadow(d.x,d.y+8,50,.36);const mane=tmMane(d),ht=hitTint(d),wh=W0&&ty=="tmhit"&&p>.8&&Math.floor(time*16)%2==0;
  if(mane){glow(d.x,d.y-96,120+8*Math.sin(time*17),TMC,.55)}
  tmBody(tmPose(d),d.x,d.y+10,fl,1,ht||(wh?["#ffffff",.85]:mane&&Math.random()<.12?["#bfe4ff",.45]:null));
  if(W0&&ty!="tmhit"){const[x,y]=tmHead(d);glow(x,y,40+60*p,TMC,.35+.5*p)}
  if(d.stun>0)for(let i=0;i<3;i++){const a=time*4+i*TAU/3;txt("✦",d.x+Math.cos(a)*34,d.y-206+Math.sin(a)*9,22,"#fff6a0")}
  if(d.nap)return;/* health, then the static under it, then his guard */
  const w=84,y=d.y-222;g.fillStyle="#000a";g.fillRect(d.x-w/2,y,w,8);g.fillStyle="#ff8fa3";g.fillRect(d.x-w/2+1,y+1,(w-2)*Math.max(0,d.hp/d.max),6);
  g.fillStyle="#000a";g.fillRect(d.x-w/2,y+9,w,7);g.fillStyle=mane?(Math.floor(time*14)%2?"#ffffff":TMC):"#3f78b8";g.fillRect(d.x-w/2+1,y+10,(w-2)*clamp(d.chg||0,0,1),5);
  if(!(d.stun>0)){const n=Math.ceil(d.gm);for(let i=0;i<n;i++){const x=d.x+(i-(n-1)/2)*13,q=clamp(d.gd-i,0,1);g.fillStyle="#14080f";g.fillRect(x-6,y-11,12,7);g.fillStyle=q>.15?"#dfe6f4":"#4a4458";g.fillRect(x-5,y-10,Math.max(q>.15?3:10,10*q),5)}}}
drawDog=(f=>d=>{if(!isTm(d))return f(d);tmDraw(d);if(d.nap&&d.see>.05)txt("?",d.x,d.y-220,22+d.see*14,d.see>.6?"#ff9a4a":"#ffe6b0");const A=d.ai||{};
  if(A.st=="act"&&A.type=="tmhit"||A.st=="rec"&&A.type=="tmhit"){const e=A.t+(A.st=="rec"?A.a:0);if(e<.34){g.save();g.translate(d.x+Math.cos(A.a0)*20,d.y-30+Math.sin(A.a0)*14);g.scale(1,.82);slashSpr(4,0,0,330,A.a0,1,1,d.fl||1,Math.min(16,3+Math.floor(e/.34*14)));g.restore()}}
  if(A.st=="wind"&&A.gl){const e=time-A.gt,r=REDM.has(A.type),u=Math.min(1,e/.07);glint(r,d.x+(d.fx||0)*14,d.y-116,(r?64:112)*u*(1-.25*clamp((e-.12)/.2,0,1)),1-clamp((e-.24)/.12,0,1))}})(drawDog);
drawTele=(f=>d=>{if(!isTm(d))return f(d);const A=d.ai;if(!AH.on||!A||A.st!="wind")return;const p=clamp(A.t/A.w,0,1),c=Math.cos(A.a0),s=Math.sin(A.a0),red=REDM.has(A.type);g.save();g.globalCompositeOperation="lighter";g.lineWidth=3;
  const el=(x,y,R,k,al)=>{g.globalAlpha=al;g.beginPath();g.ellipse(x,y,R,R*k,0,0,TAU)};
  if(red){g.strokeStyle="#ff3a4a";el(d.x,d.y+8,72,.45,.9);g.stroke()}
  if(A.type=="tmfall"){const x=d.x+c*88,y=d.y+s*68;g.fillStyle="#ff3a4a";el(x,y,TMV.fallR*p,.8,.28);g.fill();el(x,y,TMV.fallR,.8,.8);g.stroke()}
  if(A.type=="tmhit"){g.fillStyle="#9fd4ff";g.globalAlpha=.14+.26*p;const R=d.r+TMV.reach;g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R,R*.82,0,A.a0-1.2,A.a0+1.2);g.closePath();g.fill()}
  g.restore()})(drawTele);
/* on the floor: where the thunder will land, the rings, the marks */
mwFloor=(f=>()=>{f();
  for(const q of TM.clap){if(q.t>=TMV.beat)continue;const u=q.t/TMV.beat;g.save();g.translate(q.x,q.y);g.scale(1,.78);g.globalAlpha=.3;g.fillStyle="#0a1a38";g.beginPath();g.arc(0,0,TMV.clapR,0,TAU);g.fill();g.globalAlpha=.9;g.strokeStyle=TMC;g.lineWidth=4;g.beginPath();g.arc(0,0,TMV.clapR,0,TAU);g.stroke();/* the ring runs in from the edge: when it reaches the middle, it lands */if(AH.on){g.strokeStyle="#fff";g.lineWidth=6;g.beginPath();g.arc(0,0,Math.max(2,TMV.clapR*(1-u)),0,TAU);g.stroke()}g.restore();glow(q.x,q.y,60+120*u,TMC,.25+.5*u)}
  for(const w of TM.ring){if(w.w>0)continue;const al=clamp((TMV.ringMax-w.r)/90,0,1);g.save();g.translate(w.x,w.y);g.scale(1,.8);g.globalCompositeOperation="lighter";g.lineJoin="round";const n=46,path=j=>{g.beginPath();for(let i=0;i<=n;i++){const a=i%n/n*TAU,r=w.r+Math.sin(a*9+w.s+Math.floor(time*18)*2.3)*j;i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()};
    for(const[lw,c,a,j]of[[26,"#1c5fae",.35,3],[9,TMC,.75,7],[3,"#fff",1,9]]){g.globalAlpha=a*al;g.strokeStyle=c;g.lineWidth=lw;path(j)}g.restore()}
  const M=TM.mark;M.forEach((m,i)=>{const u=1-m.t/TMV.markWait,R=TMV.markR;g.save();g.translate(m.x,m.y);g.scale(1,.8);g.globalAlpha=.25+.3*u;g.fillStyle="#0a1a38";g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.globalAlpha=.95;g.strokeStyle=m.t<.2&&Math.floor(time*24)%2?"#fff":TMC;g.lineWidth=4;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();if(AH.on){g.globalAlpha=.6;g.fillStyle=TMC;g.beginPath();g.arc(0,0,R*u,0,TAU);g.fill()}g.restore();glow(m.x,m.y,R*1.4,TMC,.15+.4*u)})})(mwFloor);
slice=(f=>(d,x,y)=>{if(!isTm(d))return f(d,x,y);TM.die.push({x:d.x,y:d.y,t:0,fl:d.fl||1,k:(d.od||"se")[0]=="n"?"ne":"se"});SFX.thunder();tmBolt(d.x,d.y-60,d.x+rnd(-40,40),d.y-560,12,.4,4);tmSpark(d.x,d.y-70,50,560);ring(d.x,d.y,240,TMC,.5,9);pulse(d.x,d.y,520,TMC,.4);addShake(14)})(slice);
function tmDie(q){shadow(q.x,q.y+8,50,.3);tmBody(["defeat",q.k,Math.floor(q.t*8)],q.x,q.y+10,q.fl,clamp((5-q.t)*1.2,0,1),q.t<.08?["#ffffff",1]:null)}
drawnBurns=(f=>()=>f().concat(TM.die.map(q=>({y:q.y,f:()=>tmDie(q)}))))(drawnBurns);
if(/foe=tmaw|try=divide/.test(location.search))tmLoad();
