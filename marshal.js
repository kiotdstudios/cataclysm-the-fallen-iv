"use strict";
/* STORM MARSHAL, the big dog in the winged helm: a regular enemy inside Heaven's Divide (look 3; moves picked by the owner 2027-01-02). He fights with LIGHT, not lightning. The spear is what you watch, the light is what gets you.
   THREE SPEARS     his blow up close: three thrusts, a spear of light leaping out of each. Quick, quick, and a third he holds back. White flash: any of them can be parried, and that ends it.
   STORED LIGHT     not an attack. Every cut he blocks goes into his shield (the gold bar). Left alone it fades. Full, it all comes out at once in a ring: get away from him or dodge through. Breaking his guard spills it.
   HALL OF MIRRORS  three mirrors of light round the cat, and a beam that runs from one to the next: a thin line first, then the light. Two cuts (or a heavy one) break a mirror, and with one left there is no beam. It can be jumped.
   MIRROR STEP      into one mirror and out of another. The one he will come out of shines first. One cut while it shines breaks it, and he falls out of it, wide open.
   SPEARPOINT       he levels the spear and a heavy beam comes out of its tip. He aims, then stops aiming: step aside then. He is slow to lift it again.
   His EYES GLOW for the four light spells and never for the plain thrusts (the owner's rule). HIS BREASTPLATE STAYS EMPTY until the owner brings his sigil.
   Everything he can do is settled in SMV. His moving pictures are PixelLab's: assets/anim/sm_<clip>_<side>.webp, 256 px squares, see SMF. West is the east side mirrored. The still one with the spear taken out (assets/marshal_*.webp) is only used when he levels the beam steeply up or down the screen, where no drawn side points.
   The light is the Oracle's (assets/anim/ol_*, orArt in oracle.js). Playground: ?try=divide,3200,1300&playground&foe=marshal */
const SMC="#ffe28a",SMG="#ffc23a",SMI={all:new Image(),eyes:new Image(),body:new Image(),beyes:new Image(),spear:new Image()},isSm=d=>d.type=="marshal",SMZ=.8,
SMV={reach:[150,150,196],wide:36,jabW:[.5,.26,.52],lunge:[300,260,420],
  light:.17,heavy:.27,rest:3.4,fade:.2,burstR:185,
  hallR:205,hallLife:{novice:8,veteran:11,champion:14},warn:{novice:.95,veteran:.75,champion:.6},lit:.5,mirHp:2,hallW:24,
  stepIn:.26,stepWait:.72,fell:2,
  beamL:660,beamW:38,beamLock:.7,beamT:.95};
/* ---------- his moving pictures. n: how many squares, by side (s towards us, se, ne, n away). w wind-up, a the blow, r after it: first and last square */
const SMA={},SMF={idle:{n:{s:8,se:8,ne:8,n:8}},walk:{n:{s:8,se:8,ne:8,n:8}},fall:{n:{se:9}},
  thrust:{n:{s:8,se:9,ne:8},s:{w:[0,3],a:[4,5],r:[6,7]},se:{w:[0,2],a:[3,5],r:[6,8]},ne:{w:[0,3],a:[4,5],r:[6,7]}},
  raise:{n:{s:11,se:11,ne:7},s:{w:[1,7],a:[8,10]},se:{w:[0,6],a:[7,10]},ne:{w:[0,3],a:[4,6]}}};
/* the tip of the drawn spear in the square while it is thrust out, by side */
const SMT={s:[250,222],se:[253,158],ne:[250,125]};
/* which side he shows when he looks along (c,s) */
const smSide=(c,s)=>s<-.28?(Math.abs(c)<.34?"n":"ne"):s>.8?"s":"se",
/* a beam steeply up or down the screen: no drawn side points there, so the spear by itself is laid along it */
smLay=d=>d.ai.type=="smbeam"&&(s=>s>.36||s<-.72)(Math.sin(d.ai.a0||0)),
smLean=(c,s,q)=>q=="s"?0:clamp((Math.atan2(s*.8,Math.abs(c))-(q=="ne"?-.5:.08))*.5,-.2,.2);
const smPick=(r,u)=>r[0]+Math.min(r[1]-r[0],Math.floor(clamp(u,0,.999)*(r[1]-r[0]+1)));
const SMK={mir:[],hall:[],fx:[],die:[]};
const smTier=d=>d.tier||d.rank&&d.rank.id||"veteran",smN=(o,d)=>o[smTier(d)]||o.veteran,smSpell=ty=>ty=="smhall"||ty=="smstep"||ty=="smbeam"||ty=="smburst",
  smGlow=d=>!!d.ai&&smSpell(d.ai.type)&&(d.ai.st=="wind"||d.ai.st=="act")&&!(d.stun>0);
function smLoad(){if(SMI.all.src)return;SMI.all.src="assets/standby/storm_marshal.webp";SMI.eyes.src="assets/standby/storm_marshal_eyes.webp";SMI.body.src="assets/marshal_body.webp";SMI.beyes.src="assets/marshal_body_eyes.webp";SMI.spear.src="assets/marshal_spear.webp";
  for(const c in SMF)for(const q in SMF[c].n){const i=SMA[c+"_"+q]=new Image();i.src="assets/anim/sm_"+c+"_"+q+".webp"}
  for(const n in ORF)if(!ORA[n]){const i=ORA[n]=new Image();i.src="assets/anim/ol_"+n+".webp"}}
Object.assign(AT,{smjab:{w:SMV.jabW[0],a:.15,r:.8},smbeam:{w:1.15,a:SMV.beamT,r:1.35},smhall:{w:.85,a:.25,r:.55},smstep:{w:.4,a:9,r:.1},smburst:{w:.75,a:.25,r:1}});
for(const m of["smbeam","smhall","smstep","smburst"])REDM.add(m);for(const m of["smhall","smstep"])SOFTM.add(m);
DUEL.marshal={hp:22,gd:3};NAMES.marshal=["STORM MARSHAL","Do not feed his shield. Break the mirrors.",SMC];
spawnDog=(f=>(t,at)=>{if(t!="marshal")return f(t,at);smLoad();const m=roninMet;roninMet=true;f("ronin",at);roninMet=m;const h=Math.round(DUEL.marshal.hp*dm().hp);Object.assign(dogs[dogs.length-1],{type:"marshal",hp:h,max:h,gd:3,gm:3,r:32,spd:104,sp0:104,sc:1,sto:0,stoT:0})})(spawnDog);
/* the paw that holds the spear, and the tip of it when it is levelled along (c,s) */
const smPaw=d=>[d.x+(d.fl||1)*22,d.y-46],smTip=(d,c,s,o=0)=>{const q=smSide(c,s);if(d.ai&&/^sm(jab|beam)$/.test(d.ai.type)&&!smLay(d)&&q!="s"&&q!="n"){const fl=c<0?-1:1,a=smLean(c,s,q)*fl,u=(SMT[q][0]-122)*SMZ*fl,v=(SMT[q][1]-249)*SMZ,x=u*Math.cos(a)-v*Math.sin(a),y=u*Math.sin(a)+v*Math.cos(a);return[d.x+x+c*o,d.y+10+y+s*.8*o]}const[x,y]=smPaw(d);return[x+c*(142+o),y+s*.8*(142+o)]};
const smMirs=d=>SMK.mir.filter(m=>m.o===d&&!m.end);
const smFx=(n,x,y,rot,z,T,o)=>SMK.fx.push(Object.assign({n,x,y,rot,z,T,t:0,fy:y+50},o));
function smChoose(d,q){const o=[],M=smMirs(d),add=(m,n)=>{if(m!=d.lastM)while(n-->0)o.push(m)};
  if(d.sto>=1)return"smburst";
  if(q<190)add("smjab",5);if(!M.length&&q<560)add("smhall",3);if(M.length>1&&q>110)add("smstep",4);if(q>150&&q<620)add("smbeam",3);return o.length?pick(o):q<190?"smjab":null}
/* any blow the shared rules give him by name becomes the first of his three thrusts */
startAtk=(f=>(d,ty,t,...z)=>{if(!isSm(d))return f(d,ty,t,...z);if(!/^sm/.test(ty))ty="smjab";const n=ty=="smjab"?d.smN|0:0;d.smN=0;f(d,ty,t);d.lastM=ty;const A=d.ai;A.n=n;A.hit=new Set();
  if(ty=="smjab"){if(n)A.w=SMV.jabW[n]*(.9+dm().w*.1);A.r=n==2?1.15:.5}
  else{tone(330,.5,"triangle",.045,220);noise(.4,.025,1800)}
  if(ty=="smbeam"){tone(90,A.w,"sawtooth",.04,80);tone(700,A.w,"sine",.03,700)}
  if(ty=="smburst"){tone(160,A.w,"sawtooth",.05,240);floatText(d.x,d.y-222,"STORED LIGHT",SMG,true)}})(startAtk);
/* three places round the cat, as even as the ground allows */
function smHall(d,t){for(const m of smMirs(d))m.end=1;SMK.hall=SMK.hall.filter(h=>h.o!==d);const cx=lerp(t.x,d.x,.25),cy=lerp(t.y,d.y,.25),a0=Math.atan2(d.y-t.y,d.x-t.x)+rnd(.7,1.3),L=[];
  for(let i=0;i<3;i++){let p=null;for(const z of[0,.25,-.25,.5,-.5])for(const r of[1,.8,1.2,.6]){if(p)break;const a=a0+i*TAU/3+z,x=cx+Math.cos(a)*SMV.hallR*r,y=cy+Math.sin(a)*SMV.hallR*r*.8;if(stFree(x,y)&&!L.some(q=>Math.hypot(q.x-x,q.y-y)<120)&&!cliff(t.x,t.y,x,y))p=[x,y]}
    if(p){const m={x:p[0],y:p[1],o:d,hp:SMV.mirHp,t:0,cut:new Set(),ph:rnd(0,9),sh:0};L.push(m);SMK.mir.push(m);orFx("star",m.x,m.y,.9,.5);orSpark(m.x,m.y-62,14,260)}}
  if(L.length>1)SMK.hall.push({o:d,i:0,t:-.35,ph:0,life:smN(SMV.hallLife,d),hit:new Set()});for(const[i,f]of[784,988,1318].entries())tone(f,.5-i*.08,"sine",.04,-40)}
/* a cat against a line on the floor: how far off it is, and how far along */
const smOff=(k,x,y,c,s)=>{const px=k.x-x,py=(k.y-y)/.8,s8=s;return[px*c+py*s8,Math.abs(-px*s8+py*c)]};
function smBreakOut(d,say,T){SFX.perfect();stop(.1);addShake(9);d.gone=0;d.inv=0;d.sto=0;d.gd=0;d.gt=0;aiReset(d,1);d.stun=T;floatText(d.x,d.y-222,say,SMG,true);orFx("break",d.x,d.y-90,1.9,.55);ring(d.x,d.y-50,170,SMG,.4,9);orSpark(d.x,d.y-80,30,420)}
function smAct(d,t,dt){const A=d.ai,ty=A.type;A.t+=dt;const slowly=()=>{d.vx*=Math.pow(.01,dt);d.vy*=Math.pow(.01,dt)};
  if(A.st=="wind"){if(A.t<A.w*(ty=="smbeam"?SMV.beamLock:.85)){const a=Math.atan2(t.y-d.y,t.x-d.x);A.a0=A.a0==null||ty!="smbeam"?a:A.a0+clamp(angDiff(a,A.a0),-dt*3.2,dt*3.2);d.fx=Math.cos(A.a0);d.fy=Math.sin(A.a0)}slowly();
    if(ty!="smjab"&&Math.random()<dt*46){const[x,y]=ty=="smbeam"?smTip(d,Math.cos(A.a0),Math.sin(A.a0)):[d.x+(d.fl||1)*46,d.y-(ty=="smburst"?84:196)],a=rnd(0,TAU),r=rnd(40,100);P({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*2.8,vy:-Math.sin(a)*r*2.8,life:.32,size:rnd(2,5),col:pick(["#fff",SMC,"#ffb52e"]),glow:true,drag:1})}
    if(A.t>=A.w){A.st="act";A.t=0;A.fired=false}else return}
  const c=Math.cos(A.a0),s=Math.sin(A.a0);
  if(A.st=="act"){
    if(!A.fired){A.fired=true;
      if(ty=="smjab"){const n=A.n,v=SMV.lunge[n];d.vx=c*v;d.vy=s*v*.85;SFX.slash(2);tone(900+n*260,.09,"triangle",.05,500);noise(.1,.06,3600);const[x,y]=smTip(d,c,s,n==2?-26:-56);smFx("spear",x,y,Math.atan2(s*.8,c)+Math.PI/2,n==2?1.15:.85,n==2?.42:.3,{lance:1});gust(d.x+c*80,d.y+s*60,180,c*300,s*300);if(n==2)addShake(4)}
      else if(ty=="smhall"){smHall(d,t);addShake(4)}
      else if(ty=="smburst"){d.sto=0;SFX.boom();orChime();addShake(13);stop(.06);flashA=Math.max(flashA,calm?.06:.2);orFx("star",d.x,d.y,2.7,.55);orFx("pop",d.x,d.y-84,2.4,.5);ring(d.x,d.y,SMV.burstR*1.05,SMC,.34,14);pulse(d.x,d.y-40,SMV.burstR*2.6,SMC,.3);gust(d.x,d.y,SMV.burstR*1.5,0,0,620);orSpark(d.x,d.y-60,40,560);hitProps(d.x,d.y,SMV.burstR*.8,rnd(0,TAU),SMC,null);
        for(const k of cats)if(Math.hypot(k.x-d.x,(k.y-d.y)/.8)<SMV.burstR)orBurn(k,d,d.x,d.y,false)}
      else if(ty=="smbeam"){SFX.boom();orChime();tone(190,SMV.beamT,"sawtooth",.05,-60);noise(SMV.beamT,.05,2400);addShake(9);flashA=Math.max(flashA,calm?.05:.14);const[x,y]=smTip(d,c,s);orFx("pop",x,y,1.7,.45)}
      else if(ty=="smstep"){const M=smMirs(d),near_=[...M].sort((a,b)=>dist(a,d)-dist(b,d))[0],out=M.filter(m=>m!==near_).sort((a,b)=>dist(a,t)-dist(b,t))[0];if(!out){aiReset(d,.3);return}A.in=near_;A.out=out;A.ph=0;A.from=[d.x,d.y];d.inv=.2;tone(600,.3,"sine",.05,900)}}
    if(ty=="smjab"){slowly();if(dist(t,d)<84){d.vx*=.5;d.vy*=.5}const R=SMV.reach[A.n];for(const k of cats){if(k.down||A.hit.has(k)||k.dash>0||k.inv>0)continue;const[u,v]=smOff(k,d.x,d.y,c,s);if(u<-14||u>R||v>SMV.wide+(u<60?14:0))continue;A.hit.add(k);if(foeHit(k,d)){if(d.ai!==A)return;if(A.n==2)heavy(k)}}}
    else if(ty=="smbeam"){slowly();d.vx-=c*40*dt;addShake(.5);if(Math.random()<dt*50){const r=rnd(60,SMV.beamL);orSpark(d.x+c*(142+r*.8),d.y-46+s*.8*(142+r*.8),1,160)}for(const k of cats){if(k.down)continue;const[u,v]=smOff(k,d.x,d.y,c,s);if(u>20&&u<142+SMV.beamL&&v<SMV.beamW)orBurn(k,d,d.x+c*(u-30),d.y+s*(u-30)*.8,false)}}
    else if(ty=="smstep"){d.inv=.2;d.vx=d.vy=0;
      if(A.ph==0){const u=Math.min(1,A.t/SMV.stepIn);d.x=lerp(A.from[0],A.in.x,u);d.y=lerp(A.from[1],A.in.y,u);d.thin=u;if(u>=1){A.ph=1;A.t=0;d.gone=1;A.in.sh=1;orFx("pop",A.in.x,A.in.y-62,1.3,.4);tone(1500,.2,"sine",.05,-600)}return}
      /* he is in there. The way out shines; struck to pieces, it throws him out */
      A.out.call=clamp(A.t/SMV.stepWait,0,1);
      if(A.out.end){d.x=A.out.x;d.y=A.out.y;d.thin=0;smBreakOut(d,"SHATTERED!",SMV.fell);return}
      if(A.t>=SMV.stepWait){d.x=A.out.x;d.y=A.out.y+2;d.gone=0;d.thin=0;d.inv=0;A.out.call=0;A.out.sh=1;orFx("pop",d.x,d.y-70,1.7,.42);orFx("star",d.x,d.y,1,.4);orSpark(d.x,d.y-70,22,360);addShake(4);const a=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(a);d.fy=Math.sin(a);startAtk(d,"smjab",t)}return}
    else slowly();
    if(A.t>=A.a){A.st="rec";A.t=0;if(ty=="smjab"&&A.n<2){d.smN=A.n+1;startAtk(d,"smjab",t);return}}}
  else if(A.st=="rec"){slowly();if(A.t>=A.r)aiReset(d,rnd(.6,1.1))}}
const smGone=o=>!o||o.dead||!dogs.includes(o);
function smMirrorHit(m,k){m.hp-=m.call>0||k.atkM>.4||k.upp||k.rush?2:1;m.sh=1;clang(k,{x:m.x,y:m.y},m.hp<=0);orSpark(m.x,m.y-62,12,300);
  if(m.hp<=0){m.end=1;orFx("break",m.x,m.y-62,1.5,.55);stop(.04);addShake(5);noise(.25,.09,6000);tone(2100,.3,"triangle",.05,-1300);floatText(m.x,m.y-142,"mirror broken",SMC)}}
function smTick(dt){
  for(const d of dogs){if(!isSm(d)||d.dead)continue;d.hopT=9;d.inv=Math.max(0,(d.inv||0)-dt);d.shT=Math.max(0,(d.shT||0)-dt*3);if(d.ai.type!="smstep"||d.stun>0){d.gone=0;d.thin=0}
    if(d.nap||d.stun>0)d.sto=0;else if((d.stoT=(d.stoT||0)-dt)<0&&d.ai.type!="smburst")d.sto=Math.max(0,(d.sto||0)-dt*SMV.fade);
    /* full: he does not wait for his turn */
    if(d.sto>=1&&d.ai.st=="chase"&&!d.nap&&!(d.stun>0)){const k=cats.filter(k=>!k.down).sort((a,b)=>dist(a,d)-dist(b,d))[0];if(k)startAtk(d,"smburst",k)}}
  for(const m of SMK.mir){m.t+=dt;m.sh=Math.max(0,m.sh-dt*3);if(smGone(m.o)||m.o.nap){m.end=1;continue}if(m.t<.3)continue;
    for(const k of cats)if(k.atk>0&&!k.down&&!m.end&&!m.cut.has(k.i+"_"+k.swAt)&&Math.hypot(k.x+(k.fx||0)*30-m.x,(k.y+(k.fy||0)*24-m.y)/.85)<74){m.cut.add(k.i+"_"+k.swAt);smMirrorHit(m,k)}}
  /* THE HALL. ph 0: a thin line between two mirrors; ph 1: the light runs along it; then the next two */
  for(const h of SMK.hall){const M=smMirs(h.o);h.life-=dt;if(M.length<2||h.life<0||smGone(h.o)){h.end=1;if(h.life<0)for(const m of M){m.end=1;orFx("pop",m.x,m.y-62,.9,.35)}continue}h.t+=dt;if(h.t<0)continue;
    if(!h.a||h.a.end||h.b.end){h.i=(h.i+1)%M.length;h.a=M[h.i];h.b=M[(h.i+1)%M.length];h.ph=0;h.t=0;h.hit.clear();tone(1100,.06,"sine",.025,200)}
    const W=smN(SMV.warn,h.o);if(h.ph==0&&h.t>=W){h.ph=1;h.t=0;h.a.sh=h.b.sh=1;orChime();addShake(3);orFx("pop",h.b.x,h.b.y-60,1.1,.35)}
    else if(h.ph==1){const dx=h.b.x-h.a.x,dy=(h.b.y-h.a.y)/.8,L=Math.hypot(dx,dy)||1;for(const k of cats){if(k.down||h.hit.has(k))continue;const[u,v]=smOff(k,h.a.x,h.a.y,dx/L,dy/L);if(u>-6&&u<L+6&&v<SMV.hallW&&h.t<SMV.lit*.8&&orBurn(k,h.o,h.a.x+dx*u/L,h.a.y+(h.b.y-h.a.y)*u/L))h.hit.add(k)}if(h.t>=SMV.lit)h.a=null}}
  SMK.hall=SMK.hall.filter(h=>!h.end);SMK.mir=SMK.mir.filter(m=>!m.end);for(const q of SMK.fx)q.t+=dt;SMK.fx=SMK.fx.filter(q=>q.t<q.T);for(const q of SMK.die)q.t+=dt;SMK.die=SMK.die.filter(q=>q.t<4)}
/* STORED LIGHT: what he blocks, he keeps. A cut that gets through him feeds nothing */
slashHit=(f=>(k,d,s)=>{if(!isSm(d)||d.dead||NET.role=="client")return f(k,d,s);if(d.gone||d.inv>0)return;if(s.src)return f(k,d,s);const nap=d.nap,hp=d.hp,hv=k.upp||s.dmg>=2||k.atkM>.4,open=d.stun>0||d.ai.st=="rec";f(k,d,s);
  if(nap||open||d.dead||d.hp<hp||d.stun>0)return;d.sto=Math.min(1,(d.sto||0)+(hv?SMV.heavy:SMV.light));d.stoT=SMV.rest;d.shT=1;orFx("pop",d.x+(d.fl||1)*44,d.y-80,.6+.6*d.sto,.3);tone(500+d.sto*900,.12,"sine",.05,120)})(slashHit);
dmgDog=(f=>(d,n,by,kx,ky,s)=>{if(!isSm(d))return f(d,n,by,kx,ky,s);if(d.gone)return;f(d,n,by,(kx||0)*.3,(ky||0)*.3,s)})(dmgDog);
chooseAtk=(f=>(d,q)=>isSm(d)?d.nap?null:smChoose(d,q):f(d,q))(chooseAtk);
chooseAtk=(f=>(d,q)=>isSm(d)&&STORY.on&&cats[0]&&apart(d,cats[0])?null:f(d,q))(chooseAtk);
enemyAct=(f=>(d,t,dt)=>isSm(d)?smAct(d,t,dt):f(d,t,dt))(enemyAct);
updateFoes=(f=>dt=>{f(dt);smTick(dt)})(updateFoes);
mwReset=(f=>()=>{f();Object.assign(SMK,{mir:[],hall:[],fx:[],die:[]})})(mwReset);
/* a dodge at the last moment counts as perfect against these as well */
inDanger=(f=>k=>{const r=f(k);if(r)return r;for(const d of dogs){if(!isSm(d)||d.dead)continue;const A=d.ai;if(A.st=="wind"&&A.w-A.t<.18){if(A.type=="smburst"&&Math.hypot(k.x-d.x,(k.y-d.y)/.8)<SMV.burstR)return d;if(A.type=="smbeam"){const[u,v]=smOff(k,d.x,d.y,Math.cos(A.a0),Math.sin(A.a0));if(u>20&&u<142+SMV.beamL&&v<SMV.beamW)return d}}}
  for(const h of SMK.hall)if(h.a&&h.ph==0&&smN(SMV.warn,h.o)-h.t<.16){const dx=h.b.x-h.a.x,dy=(h.b.y-h.a.y)/.8,L=Math.hypot(dx,dy)||1,[u,v]=smOff(k,h.a.x,h.a.y,dx/L,dy/L);if(u>0&&u<L&&v<SMV.hallW)return h.o}return r})(inDanger);
/* ---------- pictures ---------- */
function smImg(im,x,y,fl,rot,sx,sy,al,tint,r){if(!im.naturalWidth||al<=0)return;g.save();g.imageSmoothingEnabled=true;g.globalAlpha*=al;g.translate(x,y);g.rotate(rot);g.scale(fl*sx*SMZ,sy*SMZ);tintNow=tint||null;const q=r||[0,0,256,256];(tint?stained:(...a)=>g.drawImage(...a))(im,q[0],q[1],q[2],q[3],q[0]-122,q[1]-249,q[2],q[3]);tintNow=null;g.restore()}
function smStrip(clip,q,i,x,y,fl,rot,sx,sy,al,tint){const im=SMA[clip+"_"+q];if(!im||!im.complete||!im.naturalWidth)return smImg(SMI.all,x,y,fl,rot,sx,sy,al,tint);if(al<=0)return;g.save();g.imageSmoothingEnabled=true;g.globalAlpha*=al;g.translate(x,y);g.rotate(rot);g.scale(fl*sx*SMZ,sy*SMZ);tintNow=tint||null;(tint?stained:(...a)=>g.drawImage(...a))(im,i*256,0,256,256,-122,-249,256,256);tintNow=null;g.restore()}
/* the spear by itself: (x,y) is the paw, a the way it points on the screen, o how far it is pushed out */
function smSpear(x,y,a,o,al=1,tint){const S=SMI.spear;if(!S.naturalWidth||al<=0)return;g.save();g.imageSmoothingEnabled=true;g.globalAlpha*=al;g.translate(x+Math.cos(a)*o,y+Math.sin(a)*o);g.rotate(a+Math.PI/2);g.scale(SMZ,SMZ);tintNow=tint||null;(tint?stained:(...a)=>g.drawImage(...a))(S,0,0,41,247,-20.5,-177,41,247);tintNow=null;g.restore()}
/* a mirror of light: the Oracle's ring stood on end, and what shines in it */
/* the ring on end: an oval rw wide and rh high (halves). Only the ring is kept, its flames would blow sideways. Dark = cracked */
function smOval(x,y,rw,rh,f,al,dark){const S=ORA.ring;if(!S||!S.naturalWidth||al<=0)return;const q=Math.floor(f)%10,i=dark?6+q%5:q<6?q:10-q;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=clamp(al,0,1);g.translate(x,y);g.beginPath();g.ellipse(0,0,rw*1.07,rh*1.05,0,0,TAU);g.clip();g.rotate(Math.PI/2);g.scale(rh/47,rw/19);g.drawImage(S,i*128,0,128,128,-64,-77,128,128);g.restore()}
function smMirror(m){const z=Math.min(1,m.t*4),p=m.call||0,f=time*(9+p*16)+m.ph*3,x=m.x,y=m.y-64,low=m.hp<2;shadow(m.x,m.y+4,30,.3);glow(x,y,90+70*p+50*m.sh,SMC,.3+.4*p+.3*m.sh);g.save();g.translate(x,y);g.scale(z,1);g.beginPath();g.ellipse(0,0,33,66,0,0,TAU);g.clip();
  const G=g.createLinearGradient(-30,-60,30,60);G.addColorStop(0,"#ffffff");G.addColorStop(.4,"#ffe9a8");G.addColorStop(.55,"#9fc4ff");G.addColorStop(1,"#fff6d8");g.globalAlpha=.42+.45*p+.13*m.sh;g.fillStyle=G;g.fillRect(-34,-68,68,136);
  const u=(time*.55+m.ph)%1.7;if(u<1){g.globalAlpha=.6;g.fillStyle="#fff";g.beginPath();g.moveTo(-60+u*120,-70);g.lineTo(-44+u*120,-70);g.lineTo(-74+u*120,70);g.lineTo(-90+u*120,70);g.fill()}
  if(low){g.globalAlpha=.9;g.strokeStyle="#7a4a12";g.lineWidth=2;g.beginPath();for(const[a,b,c,d]of[[4,-8,-22,-44],[4,-8,26,-30],[4,-8,-26,18],[4,-8,16,50],[-9,5,-4,40]]){g.moveTo(a,b);g.lineTo((a+c)/2+4,(b+d)/2-3);g.lineTo(c,d)}g.stroke()}
  g.restore();smOval(x,y,33*z,66,f,1,low)}
/* a shaft of light between two places on the screen: the Oracle's column, lying down */
function smShaft(x1,y1,x2,y2,f,k){const S=ORA.column;if(!S||!S.naturalWidth||f<0)return;const L=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.round(L/(24*k))),h=L/n;g.save();g.imageSmoothingEnabled=false;g.translate(x1,y1);g.rotate(Math.atan2(y2-y1,x2-x1)+Math.PI/2);for(let i=0;i<n;i++)g.drawImage(S,Math.min(14,f)*128+40,2,48,24,-23*k,-(i+1)*h,48*k,h+.6);g.restore()}
function smBeamDraw(d){const A=d.ai,c=Math.cos(A.a0),s=Math.sin(A.a0),[x,y]=smTip(d,c,s,-6),u=clamp(A.t/A.a,0,1),f=u<.12?2+Math.floor(u/.12*3):u>.8?9+Math.floor((u-.8)/.2*5):5+Math.floor(time*18)%4,L=SMV.beamL*Math.min(1,A.t/.07),/* it ends on the very line that burns */e=[d.x+c*(142+L),d.y-46+s*.8*(142+L)];
  g.save();g.globalCompositeOperation="lighter";for(let i=0;i<8;i++)glow(lerp(x,e[0],i/7),lerp(y,e[1],i/7),90,SMG,.28*(1-u*.5));g.restore();smShaft(x,y,e[0],e[1],f,2.1);orArt("sun",time*26,x,y,1.05);orArt("sun",time*26+5,e[0],e[1],.8,0,.8)}
function smHallDraw(h){if(!h.a||h.t<0)return;const a=h.a,b=h.b,y1=a.y-60,y2=b.y-60;if(h.ph==0){const u=clamp(h.t/smN(SMV.warn,h.o),0,1);g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.25+.6*u;g.strokeStyle=u>.8&&Math.floor(time*24)%2?"#fff":SMC;g.lineWidth=2+2*u;g.setLineDash([14,10]);g.lineDashOffset=-time*90;g.beginPath();g.moveTo(a.x,y1);g.lineTo(b.x,y2);g.stroke();g.restore();return}
  const u=h.t/SMV.lit,run=Math.min(1,h.t/.09);smShaft(a.x,y1,lerp(a.x,b.x,run),lerp(y1,y2,run),u<.2?3:u>.7?9+Math.floor((u-.7)/.3*5):5+Math.floor(time*18)%4,1.15);for(let i=0;i<5;i++)glow(lerp(a.x,b.x,i/4*run),lerp(y1,y2,i/4*run),60,SMG,.35*(1-u))}
function smDraw(d){const A=d.ai||{},ty=A.type,W0=A.st=="wind",act=A.st=="act",rec=A.st=="rec",p=W0?clamp(A.t/A.w,0,1):0;if(Math.abs(d.fx||0)>.15)d.fl=d.fx<0?-1:1;const fl=d.fl||1;if(d.gone)return;
  shadow(d.x,d.y+8,48*(1-.6*(d.thin||0)),.36);const ht=hitTint(d),wh=W0&&ty=="smjab"&&p>.75&&Math.floor(time*16)%2==0,tint=ht||(wh?["#ffffff",.8]:d.thin?["#fff3c8",.5+.5*d.thin]:null),eyes=smGlow(d),v=Math.hypot(d.vx,d.vy),
    out=!(d.stun>0)&&A.a0!=null&&(ty=="smjab"||ty=="smbeam")&&(W0||act||rec),up=(ty=="smhall"||ty=="smburst")&&(W0||act);
  const aim=A.a0!=null&&(W0||act||rec)&&/^sm/.test(ty),lay=out&&smLay(d),c=Math.cos(aim?A.a0:Math.atan2(d.fy||0,d.fx||fl)),s=Math.sin(aim?A.a0:Math.atan2(d.fy||0,d.fx||fl));let q=smSide(c,s),sx=1,sy=1,dy=0;if(d.thin){sx=1-.75*d.thin;sy=1+.15*d.thin}
  const Y=d.y+10,al=1-.3*(d.thin||0);
  if(d.stun>0){const i=Math.floor(time*3.2)%6;q="se";smStrip("fall","se",i<4?i:6-i,d.x,Y,fl,0,sx,sy,al,tint)}
  else if(lay){const B=eyes?SMI.beyes:SMI.body,flat=Math.atan2(s*.8,c),stand=-Math.PI/2+fl*.17,px=d.x+fl*22,py=Y-54;let a=flat,o=0,lx=0;
    if(W0){a=stand+angDiff(flat,stand)*out3(clamp(p*3,0,1));o=-16*p}else if(act){o=-16+rnd(-2,2);lx=-.05}else{const u=clamp(A.t/A.r,0,1),low=flat+fl*.28;a=u<.65?flat+angDiff(low,flat)*clamp(u*4,0,1):low+angDiff(stand,low)*clamp((u-.65)/.35,0,1);o=-10*(1-u)}
    const back=s<-.25;if(back)smSpear(px,py,a,o,1,tint);smImg(B,d.x,Y,fl,lx*fl,1,sy,1,tint);if(!back){smSpear(px,py,a,o,1,tint);if(Math.abs(o)<60)smImg(B,d.x,Y,fl,lx*fl,1,sy,1,tint,[138,169,26,24])}}
  else if(out){if(q=="n")q="ne";const T=SMF.thrust[q],n=A.n|0,beam=ty=="smbeam",lean=smLean(c,s,q)*fl*(W0?clamp(p*3,0,1):rec?1-clamp(A.t/A.r*2,0,1):1),
      i=W0?smPick(T.w,beam?p*2.2:n?.5+p*.6:p*1.2):act?(beam?T.a[1]:smPick(T.a,A.t/.1)):smPick(T.r,A.t/A.r*(beam?.9:1.1)),u=act?(beam?-3+rnd(-1.5,1.5):10*out3(clamp(A.t/.07,0,1))):W0?-9*clamp(p*1.4,0,1):0;
    smStrip("thrust",q,i,d.x+c*u,Y+s*u*.8,fl,lean,1,1,1,tint)}
  else if(up||rec&&(ty=="smhall"||ty=="smburst")||ty=="smstep"&&(W0||act)){if(q=="n")q="ne";const T=SMF.raise[q],i=W0||ty=="smstep"?smPick(T.w,ty=="smstep"?.99:p*1.15):smPick(T.a,act?A.t/A.a*.4:.4+A.t/A.r*.8);smStrip("raise",q,i,d.x,Y,fl,0,sx,sy,al,tint)}
  else if(v>16){smStrip("walk",q,Math.floor((d.smW=(d.smW||0)+UI.dt*clamp(v/104,.5,1.5)*9))%8,d.x,Y,fl,0,1,1,al,tint)}
  else smStrip("idle",q,Math.floor(time*6+d.x)%8,d.x,Y,fl,0,sx,sy,al,tint);
  const back=q=="ne"||q=="n";
  if(W0&&ty=="smbeam"){const[x,y]=smTip(d,c,s,-8);glow(x,y,40+80*p,SMG,.4+.5*p);orArt("sun",time*22,x,y,.25+.6*p)}
  if(W0&&up){const x=d.x+fl*(q=="s"?-14:q=="ne"?50:-26),y=Y-166;glow(x,y,40+70*p,SMG,.4+.5*p);orArt("sun",time*20,x,y,.2+.5*p)}
  /* the shield of light on his arm: the more he keeps, the brighter it burns */
  if(!(d.stun>0)&&!d.nap&&!d.thin&&!out){const q=(d.sto||0)*(back?.5:1),z=1+.25*(d.shT||0)+(W0&&ty=="smburst"?.9*p:0),x=d.x+fl*48,y=Y-78;glow(x,y,46+70*q,SMC,.18+.5*q);g.save();g.globalAlpha=.1+.4*q;g.fillStyle=q>.75&&Math.floor(time*12)%2?"#fff":SMC;g.beginPath();g.ellipse(x,y,20*z,38*z,0,0,TAU);g.fill();g.restore();smOval(x,y,21*z,40*z,time*(10+14*q),.5+.5*q)}
  /* his eyes: the raised spear has them drawn white already */
  if(eyes&&!back)for(const[x,y]of lay?[[-10,-131],[12,-131]]:q=="s"?[[-13,-128],[9,-128]]:ty=="smbeam"?[[-6,-122]]:[[10,-128]])glow(d.x+fl*x,Y+y,ty=="smbeam"?12:9,"#dff4ff",ty=="smbeam"?.9:.5);
  if(d.stun>0)for(let i=0;i<3;i++){const a=time*4+i*TAU/3;txt("✦",d.x+Math.cos(a)*34,d.y-206+Math.sin(a)*9,22,"#fff6a0")}
  if(d.nap)return;/* health, the light he has stored, his guard */
  const w=84,y=d.y-218;g.fillStyle="#000a";g.fillRect(d.x-w/2,y,w,8);g.fillStyle="#ff8fa3";g.fillRect(d.x-w/2+1,y+1,(w-2)*Math.max(0,d.hp/d.max),6);
  g.fillStyle="#000a";g.fillRect(d.x-w/2,y+9,w,7);g.fillStyle=d.sto>.75&&Math.floor(time*14)%2?"#ffffff":SMG;g.fillRect(d.x-w/2+1,y+10,(w-2)*clamp(d.sto||0,0,1),5);
  if(!(d.stun>0)){const n=Math.ceil(d.gm);for(let i=0;i<n;i++){const x=d.x+(i-(n-1)/2)*13,q=clamp(d.gd-i,0,1);g.fillStyle="#14080f";g.fillRect(x-6,y-11,12,7);g.fillStyle=q>.15?"#dfe6f4":"#4a4458";g.fillRect(x-5,y-10,Math.max(q>.15?3:10,10*q),5)}}}
drawDog=(f=>d=>{if(!isSm(d))return f(d);smDraw(d);if(d.gone)return;if(d.nap&&d.see>.05)txt("?",d.x,d.y-218,22+d.see*14,d.see>.6?"#ff9a4a":"#ffe6b0");const A=d.ai||{};if(A.st=="act"&&A.type=="smbeam")smBeamDraw(d);
  if(A.st=="wind"&&A.gl){const e=time-A.gt,r=REDM.has(A.type),u=Math.min(1,e/.07);glint(r,d.x+(d.fx||0)*14,d.y-112,(r?64:112)*u*(1-.25*clamp((e-.12)/.2,0,1)),1-clamp((e-.24)/.12,0,1))}})(drawDog);
drawTele=(f=>d=>{if(!isSm(d))return f(d);const A=d.ai;if(!AH.on||!A||A.st!="wind"||d.gone)return;const p=clamp(A.t/A.w,0,1),c=Math.cos(A.a0),s=Math.sin(A.a0);g.save();g.globalCompositeOperation="lighter";g.lineWidth=3;
  const lane=(L,w,col,q)=>{g.save();g.translate(d.x,d.y);g.scale(1,.8);g.rotate(A.a0);g.fillStyle=col;g.globalAlpha=.1+.1*p;g.fillRect(0,-w,L,w*2);g.globalAlpha=.16+.3*p;g.fillRect(0,-w*q,L,w*2*q);g.restore()};
  if(A.type=="smjab")lane(SMV.reach[A.n]+SMV.lunge[A.n]*.08,SMV.wide,"#ffe9b0",p);
  else{g.strokeStyle="#ff3a4a";g.globalAlpha=.9;g.beginPath();g.ellipse(d.x,d.y+8,72,32,0,0,TAU);g.stroke();if(A.type=="smbeam")lane(142+SMV.beamL,SMV.beamW,"#ff3a4a",p);
    if(A.type=="smburst"){const R=SMV.burstR;g.fillStyle="#ff3a4a";g.globalAlpha=.25;g.beginPath();g.ellipse(d.x,d.y,R*p,R*p*.8,0,0,TAU);g.fill();g.globalAlpha=.8;g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,0,TAU);g.stroke()}}
  g.restore()})(drawTele);
mwFloor=(f=>()=>{f();for(const m of SMK.mir)orArt("ring",time*14,m.x,m.y,.55+.35*(m.call||0),0,.5+.5*(m.call||0),63,80)})(mwFloor);
slice=(f=>(d,x,y)=>{if(!isSm(d))return f(d,x,y);SMK.die.push({x:d.x,y:d.y,t:0,fl:d.fl||1});SFX.boom();orChime();orFx("break",d.x,d.y-90,2.1,.6);orFx("pop",d.x,d.y-90,2,.5);orFx("beam",d.x,d.y,1.5,.6);orSpark(d.x,d.y-80,50,520);ring(d.x,d.y,220,SMC,.5,9);pulse(d.x,d.y,460,SMC,.35);addShake(13)})(slice);
/* beaten, he goes down on one knee, falls, and goes up in light; the spear stays standing beside him to the last */
function smDie(q){const u=clamp(q.t/1.15,0,1),e=clamp((q.t-2.3)/1.2,0,1);shadow(q.x,q.y+8,48+14*u,.3*(1-e));if(e>=1)return;smStrip("fall","se",4+Math.min(4,Math.floor(u*5)),q.x,q.y+10,q.fl,0,1,1,1-e,e>0?["#fff3c8",clamp(e*1.4,0,1)]:null);if(q.t>1.6&&Math.random()<.5)P({x:q.x+rnd(-60,80),y:q.y-rnd(0,50),vx:rnd(-20,20),vy:rnd(-120,-40),life:rnd(.5,1),size:rnd(2,5),col:pick(["#fff",SMC]),glow:true})}
function smFxDraw(q){const u=q.t/q.T,c=Math.cos(q.rot-Math.PI/2),s=Math.sin(q.rot-Math.PI/2),o=out3(u)*46;glow(q.x+c*(50+o),q.y+s*(50+o),90*q.z,SMG,.7*(1-u));orArt(q.n,orPlay(q.n,u),q.x+c*o,q.y+s*o,q.z,q.rot,1,63,116)}
drawnBurns=(f=>()=>f().concat(SMK.mir.map(m=>({y:m.y,f:()=>smMirror(m)})),SMK.hall.filter(h=>h.a).map(h=>({y:Math.max(h.a.y,h.b.y)-4,f:()=>smHallDraw(h)})),SMK.fx.map(q=>({y:q.fy,f:()=>smFxDraw(q)})),SMK.die.map(q=>({y:q.y,f:()=>smDie(q)}))))(drawnBurns);
if(/foe=marshal|try=divide/.test(location.search))smLoad();
