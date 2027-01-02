"use strict";
/* FROSTFANG, the Siberian husky with two daggers of ice: mini boss of the Broken Ring in Skybreak Canyon (owner, 2027-01-02). His power is ICE: he hurts little with one blow, but he makes Shadow slow, then stiff, then freezes him (frostbite.js).
   TWIN FANGS         three cuts: one dagger, the other, both. White flash: each can be parried. After the third he stands open.
   GLACIAL DASH       he crouches, then shoots along a line. Ice spikes come up behind him a moment later, so do not step back into his path. The dash itself can be parried.
   ARCTIC BREATH      freezing mist that rolls out of his mouth; he turns after the cat, slowly. It does not hurt, it only freezes. Run round him, he cannot follow.
   FROZEN REFLECTION  a mirror of ice stands up behind the cat and a second Frostfang, all of ice, breaks out of it and dashes once. One cut breaks him.
   FROST SHARD        he throws shards of ice. A parry sends them back.
   SHATTERSTEP        he turns to ice and bursts (stand back), runs as frost over the floor, and comes together again behind the cat with one cut.
   He CHAINS his moves: two or three run into each other, and only then does he stand open. A parry breaks the chain.
   Under half his health: a longer chain, a second dash, and hardly any rest.
   All numbers are in FFV. All pictures are PixelLab's: body assets/anim/ff_<clip>_<side>.webp (256 px squares), ice assets/anim/fi_*.webp (128 px squares).
   He stands in maps.js, "divide-road", pack cn8. The ring (CNR in canyon.js) shuts with ice spikes once Shadow is inside and he is awake, and opens when either falls.
   Alone: ?try=divide,3200,1300&playground&foe=ffang, or spawnDog("ffang",{x,y}). */
const FFC="#a5e6ff",FFD="#4f9fe0",isFf=d=>d.type=="ffang",
FFV={cuts:[0,.36,.78],cutT:.12,twinA:1.02,cutsN:{novice:2,veteran:3,champion:3},reach:112,lunge:330,melee:15,
  dashV:900,dashL:520,dashHit:58,spikeGap:74,spikeWait:.42,spikeOn:1.15,spikeR:42,spikeFrost:25,
  breathR:300,breathH:.4,breathTurn:.62,breathT:{novice:1.2,veteran:1.6,champion:1.9},breathFrost:{novice:30,veteran:38,champion:48},
  shards:{novice:1,veteran:2,champion:3},shardFrost:{novice:30,veteran:45,champion:60},shardV:400,
  burstR:104,burstFrost:25,gone:.62,form:.42,clones:{novice:1,veteran:1,champion:2},cloneWait:.55,cloneV:640,
  ringX:452,ringY:252,rest:[.12,.4],
  /* CHAINS: one move runs straight into the next with a short wind-up, and only the end of a chain is an opening. How many follow the first, by tier; one more under half his health */
  chain:{novice:1,veteran:2,champion:3},linkW:{fftwin:.4,ffcut:.34,ffdash:.42,ffstep:.4,ffbreath:.5,ffshard:.34,ffmirror:.5},open:.7,spd:235,
  /* a parry or a broken guard holds him only this long, or until he has lost this much health in one go; then he breaks out with a blow of his own */stun:{novice:1.7,veteran:1.2,champion:.95},stunHp:9,
  /* and for this long after he broke out nothing staggers him: a parry still turns the blow away, but he flows into the next one */steel:{novice:0,veteran:2.6,champion:3.8}};
const FF={img:{},mist:[],ice:[],cl:[],die:[],fx:[],shut:null,bar:0,hp:1,lag:1,wall:0,open:0};
const ffTier=d=>d.tier||d.rank&&d.rank.id||"veteran",ffN=(o,d)=>o[ffTier(d)]||o.veteran,ffHalf=d=>d.hp<d.max*.5;
/* ---------- his pictures ---------- */
const FFF={idle:["s","se","e","ne","n"],walk:["s","se","e","ne","n"],run:["s","se","e","ne","n"],fangs:["s","se","e","ne"],dash:["s","se","e","ne"],breath:["s","se","e","ne","n"],throw:["s","se","e","ne"],mirror:["se","ne"],shatter:["se","ne"],hurt:["se"],defeat:["se","ne"]},
/* the line of his feet and the middle of his body in the square, by side */
FFO={s:[123,234],se:[123,237],e:[124,238],ne:[129,236],n:[130,236]},
/* which pictures belong to which part of a move, by side: w wind-up, a the blow, r after it, c the three cuts */
FFP={fangs:{se:{w:[0,2],c:[[3,5],[6,9],[10,11]],r:[12,16]},ne:{w:[0,2],c:[[3,7],[8,9],[10,11]],r:[12,16]},e:{w:[0,2],c:[[3,4],[5,9],[10,11]],r:[12,16]},s:{w:[0,1],c:[[2,4],[5,8],[9,11]],r:[12,16]}},
  dash:{se:{w:[1,4],a:[5,8]},ne:{w:[2,6],a:[7,8]},e:{w:[2,6],a:[7,8]},s:{w:[2,6],a:[7,8]}},
  breath:{se:{w:[1,10],a:[11,14],r:[15,16]},ne:{w:[1,9],a:[10,14],r:[15,16]},e:{w:[1,7],a:[8,14],r:[15,16]},s:{w:[1,7],a:[8,14],r:[15,16]},n:{w:[1,8],a:[9,13],r:[14,16]}},
  throw:{se:{w:[1,4],a:[5,5],r:[6,8]},ne:{w:[1,4],a:[5,5],r:[5,5]},e:{w:[1,3],a:[4,4],r:[5,8]},s:{w:[1,5],a:[6,6],r:[7,8]}},
  mirror:{se:{w:[1,9],a:[10,13],r:[14,16]},ne:{w:[1,7],a:[8,13],r:[14,16]}}},
/* where his open mouth is, from his feet */
FFM={s:[24,-134],se:[72,-138],e:[74,-128],ne:[66,-138],n:[-16,-146]},
FFI={breath:8,rise:9,break:6,mirror:8,shard:1};
function ffLoad(){if(FF.img.ready)return;FF.img.ready=1;for(const c in FFF)for(const s of FFF[c]){const i=FF.img[c+"_"+s]=new Image();i.src="assets/anim/ff_"+c+"_"+s+".webp"}for(const n in FFI){const i=FF.img["fi_"+n]=new Image();i.src="assets/anim/fi_"+n+".webp"}}
function ffIce(n,i,x,y,z=1,o={}){const S=FF.img["fi_"+n];if(!S||!S.naturalWidth||i<0||i>=FFI[n])return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=clamp(o.al??1,0,1);g.translate(Math.round(x),Math.round(y));if(o.rot)g.rotate(o.rot);g.scale(z*(o.fl||1),z*(o.sy||1));g.drawImage(S,Math.floor(i)*128,0,128,128,-(o.ax??64),-(o.ay??64),128,128);g.restore()}
/* the side he shows, with a little give so he does not flicker between two. A move keeps the side it has until its blow is over */
function ffSide(d){const a=Math.atan2(d.fy||0,Math.abs(d.fx||0))*180/Math.PI,L=[["n",-90],["ne",-45],["e",0],["se",45],["s",90]],o=L.find(q=>q[0]==d.od);if(o&&Math.abs(a-o[1])<30)return d.od;return d.od=L.reduce((p,q)=>Math.abs(a-q[1])<Math.abs(a-p[1])?q:p)[0]}
const ffHas=(c,k)=>FFF[c].includes(k)?k:k=="n"?"ne":k=="ne"?"ne":"se",ffIn=([a,b],u)=>Math.min(b,a+Math.floor(clamp(u,0,1)*(b-a+1)));
function ffPose(d){const A=d.ai||{},ty=A.type,st=A.st,k=ffSide(d),v=Math.hypot(d.vx,d.vy),p=st=="wind"?clamp(A.t/A.w,0,1):0;
  if(d.stun>0)return["hurt","se",d.stT<.5?ffIn([0,4],d.stT/.5):5+Math.floor(time*4)%4];
  if(ty=="fftwin"||ty=="ffcut"){const s=ffHas("fangs",k),F=FFP.fangs[s];if(st=="wind")return["fangs",s,ffIn(F.w,p*1.1)];
    if(st=="act"){if(ty=="ffcut")return["fangs",s,ffIn(F.c[0],A.t/A.a)];let i=0;while(i<A.n-1&&A.t>=FFV.cuts[i+1])i++;const a=FFV.cuts[i],b=i<A.n-1?FFV.cuts[i+1]:A.a;return["fangs",s,ffIn(F.c[i],(A.t-a)/(b-a))]}
    if(st=="rec")return["fangs",s,ffIn(F.r,A.t/Math.max(.3,A.r))]}
  else if(ty=="ffdash"){const s=ffHas("dash",k),F=FFP.dash[s];if(st=="wind")return["dash",s,ffIn(F.w,p*1.15)];if(st=="act")return["dash",s,ffIn(F.a,A.t/.16)];if(st=="rec"&&A.t<.22)return["dash",s,F.w[1]]}
  else if(ty=="ffbreath"||ty=="ffshard"||ty=="ffmirror"){const c=ty=="ffbreath"?"breath":ty=="ffshard"?"throw":"mirror",s=ffHas(c,k),F=FFP[c][s];
    if(st=="wind")return[c,s,ffIn(F.w,p)];if(st=="act")return[c,s,ty=="ffbreath"?A.t<.12?F.a[0]:F.a[0]+1+Math.floor(time*11)%(F.a[1]-F.a[0]):ffIn(F.a,A.t/A.a)];if(st=="rec"&&A.t<A.r*.7)return[c,s,ffIn(F.r,A.t/(A.r*.7))]}
  else if(ty=="ffstep"&&st=="wind"){const s=k[0]=="n"?"ne":"se";return["shatter",s,ffIn([1,11],p)]}
  if(v>120)return["run",k,Math.floor((d.anim||0)*.8/TAU*8)%8];if(v>16)return["walk",k,Math.floor((d.anim||0)*.75/TAU*8)%8];return["idle",k,Math.floor(time*6)%8]}
function ffBody(c,x,y,fl,al,tint){const im=FF.img[c[0]+"_"+c[1]],o=FFO[c[1]];if(!im||!im.naturalWidth||al<=0)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(x),Math.round(y));g.scale(fl,1);const f=Math.min(Math.max(0,c[2]),im.naturalWidth/256-1);tintNow=tint||null;(tint?stained:(...a)=>g.drawImage(...a))(im,f*256,0,256,256,-o[0],-o[1],256,256);tintNow=null;g.restore()}
/* ---------- his place among the others ---------- */
Object.assign(AT,{fftwin:{w:.6,a:FFV.twinA,r:.95},ffcut:{w:.42,a:.2,r:.6},ffdash:{w:.72,a:.6,r:.62},ffbreath:{w:.8,a:1.6,r:.85},ffshard:{w:.55,a:.14,r:.5},ffmirror:{w:.75,a:.45,r:.45},ffstep:{w:.62,a:9,r:.1}});
for(const m of["ffbreath","ffmirror","ffstep"]){REDM.add(m);SOFTM.add(m)}SOFTM.add("ffshard");
DUEL.ffang={hp:60,gd:4};NAMES.ffang=["FROSTFANG","Keep moving, the cold slows you. Cut him after the third slash!",FFC];
spawnDog=(f=>(t,at)=>{if(t!="ffang")return f(t,at);ffLoad();const m=roninMet;roninMet=true;f("ronin",at);roninMet=m;const h=Math.round(DUEL.ffang.hp*dm().hp);Object.assign(dogs[dogs.length-1],{type:"ffang",hp:h,max:h,gd:4,gm:4,r:30,spd:FFV.spd,sp0:FFV.spd,sc:.5,cdM:5,ghostA:null})})(spawnDog);
const ffSnow=(x,y,n,v=220)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.3,1)*v;P({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8-50,grav:300,life:rnd(.25,.6),size:rnd(2,5),col:pick(["#fff","#e9faff",FFC,"#67b8fa"]),shape:"q",glow:Math.random()<.4,drag:.94})}};
const ffChime=(f=1500,v=.05)=>{tone(f,.16,"triangle",v,-f*.35);tone(f*1.5,.1,"sine",v*.6,-300);noise(.1,v*.9,4600)};
/* a hit from his ice: hurts and freezes a little; a jump or a dodge carries the cat over it */
const ffSting=(k,d,x,y,n)=>{if(k.down||k.inv>0||k.dash>0||k.rush||(k.jz||0)>30)return false;const r=FROST.damage(k,{x,y:y+(Math.hypot(k.x-x,k.y-y)<2?2:0),vx:0,vy:0,stun:0,o:d,type:d.type,fxM:d.fxM,dmg:d.dmg,max:d.max},n);ffSnow(k.x,k.y-24,12);return r};
/* a cluster of spikes comes up at a spot: wait, up, stand, down */
const ffSpike=(d,x,y,w=FFV.spikeWait,z=.8)=>{if(stFree(x,y)&&!(typeof isWet!="undefined"&&STORY.on&&isWet(x-SX,y-SY)))FF.ice.push({x,y,w,t:0,o:d,z,hit:new Set(),fl:Math.random()<.5?-1:1})};
function ffChoose(d,q,t){const o=[],add=(m,n)=>{if(m!=d.lastM)for(let i=0;i<n;i++)o.push(m)};
  if(FROST.frozen(t)){/* a frozen cat is not cut to pieces */return q<d.r+FFV.reach+20?"ffcut":null}
  if(q<d.r+FFV.reach+26)add("fftwin",5);if(q<250){add("ffbreath",2);add("ffstep",1)}if(q>100&&q<620)add("ffdash",q>170?3:2);if(q>220&&q<680)add("ffshard",3);if(q>120&&q<620&&!FF.cl.length&&(d.mirT||0)<=0)add("ffmirror",3);if(q>300)add("ffstep",1);return o.length?pick(o):null}
/* what follows a blow: near he cuts on or vanishes, further off he dashes or throws */
function ffNext(d,t){const q=dist(d,t),o=[],add=(m,n)=>{if(m!=d.lastM)for(let i=0;i<n;i++)o.push(m)};
  if(FROST.frozen(t))return q<190?"ffcut":"ffdash";if(q<175){add("fftwin",4);add("ffstep",2);add("ffdash",1);add("ffbreath",1)}else if(q<330){add("ffdash",4);add("ffstep",2);add("ffshard",2);add("ffbreath",q<250?1:0)}else{add("ffdash",3);add("ffshard",3);add("ffstep",2)}
  if(q>110&&!FF.cl.length&&(d.mirT||0)<=0)add("ffmirror",2);return pick(o)}
function ffLink(d,t,m){const n=d.chain;d.link=1;startAtk(d,m||ffNext(d,t),t);d.link=0;d.chain=n}
startAtk=(f=>(d,ty,t)=>{if(!isFf(d))return f(d,ty,t);if(!d.link)d.chain=ffN(FFV.chain,d)+(ffHalf(d)?1:0);/* the shared counter after two cuts into his guard: one cut back, or now and then all three */if(!/^ff/.test(ty))ty=Math.random()<.7?"ffcut":"fftwin";f(d,ty,t);d.lastM=ty;const A=d.ai;
  if(ty=="fftwin"){A.n=ffN(FFV.cutsN,d);A.a=A.n<3?FFV.cuts[2]-.08:FFV.twinA;A.w=Math.max(.5,A.w);tone(520,.2,"triangle",.03,300)}
  if(ty=="ffbreath"){A.a=ffN(FFV.breathT,d);tone(210,A.w,"sine",.05,160);noise(A.w,.03,1400)}
  if(ty=="ffdash"){A.w=Math.max(.6,A.w);tone(330,.5,"triangle",.04,420)}if(ty=="ffmirror"){ffChime(900,.05)}if(ty=="ffstep"){tone(1200,.6,"triangle",.03,900);noise(.5,.03,5200)}
  /* no dawdling: a wind-up is never longer than written, and inside a chain it is short */A.w=d.link?FFV.linkW[ty]:Math.min(A.w,AT[ty].w*1.08)})(startAtk);
/* ---------- the moves ---------- */
const ffAim=(d,t,A)=>{A.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(A.a0);d.fy=Math.sin(A.a0)};
function ffCut(d,A,turn=1.15){const c=Math.cos(A.a0),s=Math.sin(A.a0);for(const k of cats){if(k.down||A.hit.has(k)||dist(k,d)>d.r+FFV.reach||Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),A.a0))>turn)continue;A.hit.add(k);FROST.melee(k,d,FFV.melee);if(d.ai!==A)return true}return false}
const ffSwish=(d,A,i)=>{const c=Math.cos(A.a0),s=Math.sin(A.a0);SFX.slash(2);tone(1500+i*220,.07,"triangle",.04,-500);d.vx=c*FFV.lunge*(i==2?1.2:1);d.vy=s*FFV.lunge*(i==2?1.2:1);gust(d.x+c*60,d.y+s*40,200,c*280,s*280);ffSnow(d.x+c*70,d.y-40+s*50,i==2?14:7,240);if(i==2)addShake(4)};
/* somewhere beside or behind the cat with floor under it */
function ffBehind(d,t,R=96){const a=Math.atan2(t.y-d.y,t.x-d.x);for(const z of[0,.7,-.7,1.4,-1.4,2.2,-2.2,Math.PI]){const x=t.x+Math.cos(a+z)*R,y=t.y+Math.sin(a+z)*R*.82;if(stFree(x,y))return[x,y]}return[d.x,d.y]}
function ffAct(d,t,dt){const A=d.ai,ty=A.type;A.t+=dt;const slowly=(m=.01)=>{d.vx*=Math.pow(m,dt);d.vy*=Math.pow(m,dt)};
  if(A.st=="wind"){const lock=ty=="ffdash"?.72:ty=="fftwin"?.9:.8;if(ty!="ffstep"&&A.t<A.w*lock)ffAim(d,t,A);
    /* he comes on while he lifts the daggers */if((ty=="fftwin"||ty=="ffcut")&&A.t<A.w*.75&&dist(d,t)>92){d.vx=Math.cos(A.a0)*300;d.vy=Math.sin(A.a0)*300}else slowly();
    if(ty!="fftwin"&&ty!="ffcut"&&Math.random()<dt*34){const a=rnd(0,TAU),r=rnd(40,96),y=d.y-(ty=="ffstep"?60:100);P({x:d.x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*2.8,vy:-Math.sin(a)*r*2.8,life:.32,size:rnd(2,5),col:pick(["#fff",FFC]),shape:"q",glow:true,drag:1})}
    if(ty=="ffmirror"&&!A.cast&&A.t>A.w*.45){A.cast=1;ffReflect(d,t)}
    if(A.t>=A.w){A.st="act";A.t=0;A.fired=false}else return}
  const c=Math.cos(A.a0),s=Math.sin(A.a0);
  if(A.st=="act"){
    if(!A.fired){A.fired=true;A.cut=0;
      if(ty=="ffcut")ffSwish(d,A,0);
      else if(ty=="ffdash"){SFX.dash();ffChime(1100);pulse(d.x,d.y-40,220,FFC,.2);A.L=0;A.next=40;A.max=Math.min(FFV.dashL,Math.max(260,dist(d,t)+130));d.dashN=(d.dashN||0)+1}
      else if(ty=="ffbreath"){noise(A.a,.06,1800);tone(140,A.a,"sawtooth",.02,40);addShake(3)}
      else if(ty=="ffshard"){const n=ffN(FFV.shards,d);for(let i=0;i<n;i++){const a=A.a0+(i-(n-1)/2)*.26;FROST.shard({...d,x:d.x,y:d.y-20,r:58},{x:d.x+Math.cos(a)*400,y:d.y-34+Math.sin(a)*400},{frost:ffN(FFV.shardFrost,d),speed:FFV.shardV,life:2.2,damage:true}).o=d}ffChime(1700);ffSnow(d.x+c*70,d.y-60+s*40,10,260)}
      else if(ty=="ffmirror"){ffChime(1300);pulse(d.x,d.y-90,260,FFC,.25)}
      else if(ty=="ffstep"){/* the statue bursts */FF.fx.push({k:"burst",x:d.x,y:d.y,t:0,T:.34,fl:d.fl||1,s:ffSide(d)[0]=="n"?"ne":"se"});SFX.boom();ffChime(2000,.07);addShake(7);ring(d.x,d.y,FFV.burstR,FFC,.3,8);ffSnow(d.x,d.y-60,34,460);hitProps(d.x,d.y,FFV.burstR*.8,rnd(0,TAU),FFC,null);for(const k of cats)if(Math.hypot(k.x-d.x,(k.y-d.y)/.8)<FFV.burstR)ffSting(k,d,d.x,d.y,FFV.burstFrost);A.from=[d.x,d.y];d.ghostA=.02}}
    if(ty=="fftwin"){slowly(.004);for(let i=A.cut;i<A.n;i++)if(A.t>=FFV.cuts[i]){A.cut=i+1;A.hit=new Set();if(i)ffAim(d,t,A);ffSwish(d,A,i)}const e=A.t-FFV.cuts[A.cut-1];if(A.cut&&e<FFV.cutT&&ffCut(d,A))return;
      /* the small flash before the next one */if(A.cut<A.n&&A.tell!==A.cut&&FFV.cuts[A.cut]-A.t<.17){A.tell=A.cut;FF.fx.push({k:"glint",d,t:0,T:.2});tone(2300,.06,"triangle",.045,500)}}
    else if(ty=="ffcut"){slowly(.004);if(A.t<FFV.cutT&&ffCut(d,A))return}
    else if(ty=="ffdash"){d.vx=c*FFV.dashV;d.vy=s*FFV.dashV*.92;A.L+=FFV.dashV*dt;d.trT=(d.trT||0)-dt;if(d.trT<=0){d.trT=.035;FF.fx.push({k:"ghost",x:d.x,y:d.y,t:0,T:.24,fl:d.fl||1,p:ffPose(d)})}
      while(A.L>A.next){ffSpike(d,d.x-c*(A.L-A.next),d.y-s*(A.L-A.next)*.92,FFV.spikeWait,.72+.16*((A.next/FFV.spikeGap|0)%2));A.next+=FFV.spikeGap}
      for(const k of cats)if(!k.down&&!A.hit.has(k)&&dist(k,d)<FFV.dashHit){A.hit.add(k);FROST.melee(k,d,FFV.melee);if(d.ai!==A)return}
      if(A.L>=A.max||!stFree(d.x+c*34,d.y+s*30)){d.vx=c*120;d.vy=s*120;if((ffHalf(d)||ffTier(d)=="champion")&&!A.again){const w=d.dashN%2;if(w){ffLink(d,t,"ffdash");d.ai.again=1;return}}d.dashN=0;A.t=A.a=1}else A.a=A.t+1}
    else if(ty=="ffbreath"){slowly();const want=Math.atan2(t.y-d.y,t.x-d.x),m=FFV.breathTurn*dt*(ffHalf(d)?1.35:1);A.a0+=clamp(angDiff(want,A.a0),-m,m);d.fx=Math.cos(A.a0);d.fy=Math.sin(A.a0);if(A.t>.14)for(const k of cats){if(k.down||(k.jz||0)>60)continue;const q=dist(k,d);if(q<Math.min(FFV.breathR,A.t*640)&&q>20&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),A.a0))<FFV.breathH+18/q)FROST.contact(k,ffN(FFV.breathFrost,d)*ESTATS.fx(d)*dt)}
      if(A.t<A.a-.12)ffExhale(d,A,dt)}
    else if(ty=="ffstep"){slowly();d.inv=.1;d.vx=d.vy=0;if(!A.to){A.to=ffBehind(d,t);A.tt=t}const u=clamp(A.t/FFV.gone,0,1);
      if(!A.came){const x=lerp(A.from[0],A.to[0],out3(u)),y=lerp(A.from[1],A.to[1],out3(u));if(Math.random()<dt*90)P({x:x+rnd(-26,26),y:y+rnd(-10,10),vy:-30,life:.4,size:rnd(3,6),col:pick(["#fff",FFC]),shape:"q",glow:true});A.px=x;A.py=y;if(u>=1){A.came=1;d.x=A.to[0];d.y=A.to[1];ffAim(d,t,A);ffChime(1000)}}
      else if(A.t>=FFV.gone+FFV.form){d.ghostA=null;ffSnow(d.x,d.y-60,16,300);d.chain=Math.max(1,d.chain||0);ffLink(d,t,"ffcut");return}}
    else slowly();
    if(A.t>=A.a){if(d.chain>0){d.chain--;ffLink(d,t);return}A.st="rec";A.t=0;d.gt=0;A.r=Math.max(ty=="fftwin"?.95:.7,FFV.open*(ffHalf(d)?.85:1));floatText(d.x,d.y-216,"open!","#ffe9b0")}}
  else if(A.st=="rec"){slowly();if(A.t>=A.r)aiReset(d,rnd(...FFV.rest)*(ffHalf(d)?.5:1))}}
/* FROZEN REFLECTION: the mirror stands up on the far side of the cat; what comes out of it is only ice */
function ffReflect(d,t){d.mirT=12;const n=ffN(FFV.clones,d),a=Math.atan2(t.y-d.y,t.x-d.x);for(let i=0;i<n;i++){let x=0,y=0,ok=0;for(const R of[210,160,120])for(const z of[0,.6,-.6,1.2,-1.2,2,-2]){if(ok)break;x=t.x+Math.cos(a+z+(i?1.7:0))*R;y=t.y+Math.sin(a+z+(i?1.7:0))*R*.8;ok=stFree(x,y)&&!FF.cl.some(q=>Math.hypot(q.x-x,q.y-y)<90)}if(ok)FF.cl.push({x,y,t:0,st:"rise",o:d,fl:t.x<x?-1:1,wait:i*.5,a:0,fx:t.x-x,fy:t.y-y})}}
function ffClone(q,dt){q.t+=dt;const k=cats.filter(k=>!k.down).sort((a,b)=>dist(a,q)-dist(b,q))[0],end=(say)=>{q.end=1;FF.fx.push({k:"burst",x:q.x,y:q.y,t:0,T:.34,fl:q.fl,s:"se"});ffChime(1800,.06);ffSnow(q.x,q.y-60,22,380);if(say)floatText(q.x,q.y-210,say,"#e9faff",true)};
  if(q.o.dead||!dogs.includes(q.o)||!k)return end();
  if(q.st!="rise"&&q.t>0)for(const c of cats)if(c.atk>0&&!c.down&&Math.hypot(c.x+(c.fx||0)*30-q.x,c.y+(c.fy||0)*24-q.y)<84)return end("shattered!");
  if(q.st=="rise"){if(q.t>.75){q.st="wait";q.t=0;FF.fx.push({k:"glass",x:q.x,y:q.y,t:0,T:.4});ffChime(1500,.06);ffSnow(q.x,q.y-60,14,300)}}
  else if(q.st=="wait"){q.fx=k.x-q.x;q.fy=k.y-q.y;q.fl=q.fx<0?-1:1;if(q.t>FFV.cloneWait+q.wait){q.st="wind";q.t=0;tone(330,.4,"triangle",.035,420)}}
  else if(q.st=="wind"){if(q.t<.42){q.a=Math.atan2(k.y-q.y,k.x-q.x);q.fx=Math.cos(q.a);q.fy=Math.sin(q.a);q.fl=q.fx<0?-1:1;q.L=Math.min(480,dist(k,q)+110)}if(q.t>.62){q.st="dash";q.t=0;q.go=0;q.hit=new Set();SFX.dash()}}
  else if(q.st=="dash"){const x=q.x+Math.cos(q.a)*FFV.cloneV*dt,y=q.y+Math.sin(q.a)*FFV.cloneV*.92*dt;q.go+=FFV.cloneV*dt;if(q.go>q.L||!stFree(x,y))return end();q.x=x;q.y=y;for(const c of cats)if(!c.down&&!q.hit.has(c)&&dist(c,q)<54){q.hit.add(c);if(ffSting(c,q.o,q.x,q.y,FFV.melee))return end()}}}
function ffCloneDraw(q){const s=(a=>a<-22?"ne":"se")(Math.atan2(q.fy,Math.abs(q.fx))*180/Math.PI),T=["#9fdcff",.55];if(q.st=="rise"){const u=clamp(q.t/.35,0,1);shadow(q.x,q.y+4,44,.3*u);g.save();g.beginPath();g.rect(q.x-110,q.y-220,220,226);g.clip();ffIce("mirror",0,q.x,q.y+6+(1-out3(u))*190,1.75,{ay:113,fl:q.fl});g.restore();if(q.t>.5)glow(q.x,q.y-90,110,FFC,(q.t-.5)*3);return}
  shadow(q.x,q.y+8,44,.3);glow(q.x,q.y-90,90,FFC,.35);const p=q.st=="wind"?["dash",s,ffIn(FFP.dash[s].w,q.t/.5)]:q.st=="dash"?["dash",s,ffIn(FFP.dash[s].a,q.t/.16)]:["shatter",s,s=="ne"?11:9];ffBody(p,q.x,q.y+10,q.fl,1,p[0]=="shatter"?null:T)}
/* ---------- the ring ---------- */
const ffRing=(x,y,m=1)=>{const o=STORY.on&&streamRegion(STORY.room);if(!o)return 9;const a=(x-SX+o.x-CNR.x)/(FFV.ringX*m),b=(y-SY+o.y-CNR.y)/(FFV.ringY*m);return a*a+b*b},ffInCanyon=()=>STORY.on&&!window.PG&&(STORY.room==="timber"||STORY.room==="divide");
stFree=(f=>(x,y)=>f(x,y)&&(!FF.shut||ffRing(x,y)<1))(stFree);
/* while the ring is shut the map is not handed over from one area to the next: that would put every dog back at his post */
streamStep=(f=>()=>{if(!FF.shut)f()})(streamStep);
function ffGate(dt){/* only for the one whose post is in the ring: placed anywhere else he is an ordinary foe */const b=ffInCanyon()&&dogs.find(d=>isFf(d)&&!d.dead&&d.gp&&(FF.shut||ffRing(d.hx,d.hy)<1)),up=cats.filter(k=>!k.down);FF.open=Math.max(0,FF.open-dt);
  if(FF.shut){FF.wall=Math.min(1,FF.wall+dt*1.8);if(!b||!up.length){FF.shut=null;FF.open=.55;if(!b&&up.length){ffChime(1200,.08);SFX.boom();addShake(6)}return}
    for(const k of cats.concat(b)){const q=ffRing(k.x,k.y);if(q<.985)continue;const o=streamRegion(STORY.room),cx=CNR.x-o.x+SX,cy=CNR.y-o.y+SY,m=.985/Math.sqrt(q);k.x=cx+(k.x-cx)*m;k.y=cy+(k.y-cy)*m}return}
  if(!b){if(!FF.open)FF.wall=0;return}ffLoad();
  /* he waits in the ring and takes no notice of anybody outside it */
  if(b.nap){if(!up.some(k=>ffRing(k.x,k.y,.9)<1))b.see=0;else if(ffRing(up[0].x,up[0].y,.72)<1)b.see=Math.max(b.see||0,.6)}
  else if(up.length&&up.every(k=>ffRing(k.x,k.y,.94)<1)&&ffRing(b.x,b.y)<1){FF.shut=1;FF.wall=0;b.far=0;SFX.boom();ffChime(700,.08);addShake(8)}}
function ffWall(){if(!FF.shut&&!FF.open)return[];const o=streamRegion(STORY.room);if(!o)return[];const n=34,L=[];for(let i=0;i<n;i++){const a=i/n*TAU+.05,x=CNR.x-o.x+SX+Math.cos(a)*(FFV.ringX+26),y=CNR.y-o.y+SY+Math.sin(a)*(FFV.ringY+20),z=(.95+.28*((i*7)%5)/4)*(Math.sin(a)>.2?.66:1)/* low in front, so nobody is hidden behind it */,u=clamp(FF.wall*2.2-(i*5%n)/n*.9,0,1);if(x<cam.x-W/cam.z*.5-90||x>cam.x+W/cam.z*.5+90)continue;L.push({y:y+4,f:()=>FF.shut?ffIce("rise",u*8.9,x,y+8,z,{ay:107,fl:i%2?1:-1}):ffIce("break",(1-FF.open/.55)*5.9,x,y+8,z,{ay:107,fl:i%2?1:-1})})}return L}
/* ---------- every moment ---------- */
function ffStep(dt){ffMistStep(dt);
  for(const d of dogs){if(!isFf(d)||d.dead)continue;d.hopT=9;d.hold=0;if(!d.nap)d.spd=FFV.spd*(ffHalf(d)?1.12:1);if(d.stun>0&&!d.held&&(d.steel||0)>time&&!d.nap){d.stun=0;d.gd=d.gm;const t=cats.find(k=>!k.down);if(t){d.chain=Math.max(1,d.chain||0);ffLink(d,t,d.lastM!="ffcut"&&dist(d,t)<150&&Math.random()<.5?"ffcut":0)}floatText(d.x,d.y-216,"unshaken!",FFC);ffChime(1900,.04)}
    if(d.stun>0){d.chain=0;if(!d.held){d.held=1;d.heldHp=d.hp;d.stun=Math.min(d.stun,ffN(FFV.stun,d)*(ffHalf(d)?.85:1));d.stunT0=time}else if(time-d.stunT0>ffN(FFV.stun,d)||d.heldHp-d.hp>=FFV.stunHp)d.stun=0}
    if(d.held&&!(d.stun>0)){d.held=0;d.gd=d.gm;d.steel=time+ffN(FFV.steel,d);const t=cats.filter(k=>!k.down).sort((a,b)=>dist(a,d)-dist(b,d))[0];if(t&&!d.nap){const q=dist(d,t);floatText(d.x,d.y-216,"breaks free!",FFC,true);ffSnow(d.x,d.y-90,16,300);d.chain=ffN(FFV.chain,d)+(ffHalf(d)?1:0);ffLink(d,t,q<150?pick(["ffstep","fftwin","ffdash"]):"ffdash")}}d.inv=Math.max(0,(d.inv||0)-dt);d.mirT=Math.max(0,(d.mirT||0)-dt);d.stT=d.stun>0?(d.stT||0)+dt:0;if(d.stun>0||d.nap||d.ai.type!="ffstep"||d.ai.st!="act")d.ghostA=null;if(d.stun>0)d.dashN=0;
    if(ffHalf(d)&&!d.cold2&&!d.nap){d.cold2=1;floatText(d.x,d.y-226,"COLDER!",FFC,true);pulse(d.x,d.y-90,420,FFC,.4);ffChime(800,.08);ffSnow(d.x,d.y-90,30,360)}if(d.nap)d.cold2=0}
  for(const q of FF.ice){if(q.o.dead&&q.t<q.w){q.end=1;continue}const was=q.t;q.t+=dt;if(was<q.w&&q.t>=q.w){noise(.07,.045,3200);tone(rnd(700,1100),.07,"triangle",.025,300);ffSnow(q.x,q.y-10,5,200)}const e=q.t-q.w;if(e>.06&&e<FFV.spikeOn)for(const k of cats)if(!q.hit.has(k)&&Math.hypot(k.x-q.x,(k.y-q.y)/.8)<FFV.spikeR){if(ffSting(k,q.o,q.x,q.y,FFV.spikeFrost))q.hit.add(k)}if(e>FFV.spikeOn+.35)q.end=1}
  FF.ice=FF.ice.filter(q=>!q.end);for(const q of FF.cl)ffClone(q,dt);FF.cl=FF.cl.filter(q=>!q.end);
  for(const q of FF.fx)q.t+=dt;FF.fx=FF.fx.filter(q=>q.t<q.T);for(const q of FF.die)q.t+=dt;FF.die=FF.die.filter(q=>q.t<6);if(STORY.on)ffGate(dt)}
updateFoes=(f=>dt=>{f(dt);ffStep(dt)})(updateFoes);
chooseAtk=(f=>(d,q)=>{if(!isFf(d))return f(d,q);if(d.nap)return null;const t=cats.filter(k=>!k.down).sort((a,b)=>dist(a,d)-dist(b,d))[0];return t?ffChoose(d,q,t):null})(chooseAtk);
enemyAct=(f=>(d,t,dt)=>isFf(d)?ffAct(d,t,dt):f(d,t,dt))(enemyAct);
slashHit=(f=>(k,d,s)=>{if(isFf(d)&&d.ghostA!=null)return;return f(k,d,s)})(slashHit);
dmgDog=(f=>(d,n,by,kx,ky,s)=>{if(!isFf(d))return f(d,n,by,kx,ky,s);if(d.ghostA!=null)return;f(d,n,by,(kx||0)*.35,(ky||0)*.35,s)})(dmgDog);
mwReset=(f=>()=>{f();FF.mist=[];FF.ice=[];FF.cl=[];FF.fx=[];FF.die=[];FF.shut=null;FF.wall=FF.open=0})(mwReset);
inDanger=(f=>k=>{const r=f(k);if(r)return r;for(const q of FF.ice)if(q.w-q.t<.14&&q.t<q.w&&Math.hypot(k.x-q.x,(k.y-q.y)/.8)<FFV.spikeR)return q.o;for(const q of FF.cl)if((q.st=="dash"||q.st=="wind"&&q.t>.5)&&dist(k,q)<130)return q.o;return r})(inDanger);
/* ---------- drawing him ---------- */
function ffDraw(d){const A=d.ai||{},ty=A.type,W0=A.st=="wind",p=W0?clamp(A.t/A.w,0,1):0;if(Math.abs(d.fx||0)>.15)d.fl=d.fx<0?-1:1;const fl=d.fl||1,ht=hitTint(d);
  if(d.ghostA!=null){/* only frost on the floor, then he comes together out of ice */if(A.came){const u=clamp((A.t-FFV.gone)/FFV.form,0,1),s=ffSide(d)[0]=="n"?"ne":"se",L=s=="ne"?[14,13,12,11,10,8,6,4]:[14,13,12,11,9,5,4,2];shadow(d.x,d.y+8,44*u,.34*u);glow(d.x,d.y-80,130,FFC,.7*(1-u));ffBody(["shatter",s,L[Math.min(7,Math.floor(u*8))]],d.x,d.y+10,fl,1)}else glow(A.px||d.x,(A.py||d.y)-6,70,FFC,.75);return}
  shadow(d.x,d.y+8,46,.36);const c=ffPose(d);if(d.cold2)glow(d.x,d.y-90,100+6*Math.sin(time*9),FFC,.22);
  ffBody(c,d.x,d.y+10,fl,1,ht||(W0&&(ty=="ffcut"||ty=="fftwin"||ty=="ffdash")&&p>.82&&Math.floor(time*16)%2==0?["#ffffff",.8]:null));
  if(W0&&ty=="ffbreath"){const m=FFM[c[1]];glow(d.x+m[0]*fl,d.y+10+m[1],20+46*p,FFC,.3+.5*p)}
  if(W0&&ty=="ffmirror")glow(d.x+fl*20,d.y-120,40+60*p,FFC,.3+.5*p);
  if(d.stun>0)for(let i=0;i<3;i++){const a=time*4+i*TAU/3;txt("✦",d.x+Math.cos(a)*32,d.y-204+Math.sin(a)*9,22,"#fff6a0")}
  if(d.nap)return;/* his health is in the bar below; over his head is only his guard */if(!(d.stun>0)){const n=Math.ceil(d.gm);for(let i=0;i<n;i++){const x=d.x+(i-(n-1)/2)*13,q=clamp(d.gd-i,0,1);g.fillStyle="#14080f";g.fillRect(x-6,d.y-221,12,7);g.fillStyle=q>.15?"#dfe6f4":"#4a4458";g.fillRect(x-5,d.y-220,Math.max(q>.15?3:10,10*q),5)}}}
/* ARCTIC BREATH is mist, not a shape: puffs leave his mouth one after another, roll along the way he looks, spread, slow down, turn and hang over the floor for a moment.
   Each puff is a curl cut out of PixelLab's breath (fi_breath) with a ragged soft edge. {x,y} is the floor under it, h its height */
const FFPUFF=[[0,100,46,22],[2,98,78,21],[4,84,48,19],[5,86,76,19],[1,76,52,16],[6,106,64,21],[3,70,76,15],[7,92,62,24]];
function ffPuffs(){if(FF.puff)return FF.puff;const S=FF.img.fi_breath;if(!S||!S.naturalWidth)return null;return FF.puff=[.45,.08].flatMap(wh=>FFPUFF.map(([f,cx,cy,R],n)=>{const D=R*2,[k,x]=mkc(D,D);x.drawImage(S,f*128+cx-R,cy-R,D,D,0,0,D,D);const I=x.getImageData(0,0,D,D),p=I.data;for(let j=0;j<D;j++)for(let i=0;i<D;i++){const a=Math.atan2(j-R+.5,i-R+.5),q=Math.hypot(i-R+.5,j-R+.5)/R+.13*Math.sin(a*3+n)+.09*Math.sin(a*7+n*2),o=(j*D+i)*4,e=clamp((1-q)/.5,0,1);p[o]+=(236-p[o])*wh;p[o+1]+=(246-p[o+1])*wh;p[o+2]+=(255-p[o+2])*wh;/* whole steps of see-through, so it stays pixel art */p[o+3]*=Math.round(e*5)/5}x.putImageData(I,0,0);return k}))}
function ffExhale(d,A,dt){const s=ffHas("breath",ffSide(d)),m=FFM[s],fl=d.fl||1;A.mi=(A.mi||0)+dt*(A.t<.25?95:68);
  while(A.mi>=1){A.mi--;/* he blows in gusts, not evenly */const gst=1+.22*Math.sin(A.t*13),a=A.a0+(rnd(-1,1)+rnd(-1,1))*.5*FFV.breathH*.95,v=rnd(520,860)*gst,cu=Math.random()<.3/* a curl that keeps its drawing */;
    FF.mist.push({x:d.x+m[0]*fl*.9+Math.cos(a)*8,y:d.y+10+Math.sin(a)*8,h:-m[1]-4,a,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,T:rnd(.85,1.5),z0:rnd(.5,.8),z:cu?rnd(1.7,2.5):rnd(2.5,4),cu,r:rnd(0,TAU),w:rnd(-1.5,1.5),n:Math.random()*FFPUFF.length|0,al:cu?rnd(.75,.95):rnd(.4,.66),wb:rnd(0,TAU),fl:Math.random()<.5?-1:1})}
  if(Math.random()<dt*34){const a=A.a0+rnd(-.42,.42),v=rnd(260,620);P({x:d.x+m[0]*fl,y:d.y+10+m[1],vx:Math.cos(a)*v*.7,vy:Math.sin(a)*v*.7+90,grav:-60,life:rnd(.5,1),size:rnd(2,4),spin:2,col:pick(["#fff","#e9faff",FFC]),shape:"q",glow:Math.random()<.3,drag:.95})}}
function ffMistStep(dt){for(const p of FF.mist){p.t+=dt;const k=Math.pow(.07,dt);p.vx*=k;p.vy*=k;/* it curls as it slows */const c=Math.sin(p.wb+p.t*5)*46;p.x+=(p.vx-Math.sin(p.a)*c)*dt;p.y+=(p.vy+Math.cos(p.a)*c*.7)*dt;p.h+=((16+20*p.t)-p.h)*(1-Math.pow(.06,dt));p.r+=p.w*dt*(.4+Math.hypot(p.vx,p.vy)/400)}FF.mist=FF.mist.filter(p=>p.t<p.T);if(FF.mist.length>190)FF.mist.splice(0,FF.mist.length-190)}
function ffMistDraw(p){const L=ffPuffs();if(!L)return;const u=p.t/p.T,S=L[p.cu?p.n+FFPUFF.length:p.n],z=p.z0+(p.z-p.z0)*(1-Math.pow(1-u,2.2)),al=p.al*clamp(.35+u*14,0,1)*Math.pow(1-u,1.15);if(al<.02)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(p.x),Math.round(p.y-p.h));g.rotate(p.r);g.scale(z*p.fl,z*.86);g.drawImage(S,-S.width/2,-S.height/2);g.restore()}
drawDog=(f=>d=>{if(!isFf(d))return f(d);ffDraw(d);const A=d.ai||{};if(A.st=="wind"&&A.gl){const e=time-A.gt,r=REDM.has(A.type),u=Math.min(1,e/.07);glint(r,d.x+(d.fx||0)*14,d.y-130,(r?64:112)*u*(1-.25*clamp((e-.12)/.2,0,1)),1-clamp((e-.24)/.12,0,1))}})(drawDog);
/* warnings on the floor; the pause menu can hide them (AH.on) */
drawTele=(f=>d=>{if(!isFf(d))return f(d);const A=d.ai;if(!AH.on||!A||A.st!="wind")return;const p=clamp(A.t/A.w,0,1),c=Math.cos(A.a0),s=Math.sin(A.a0),ty=A.type;g.save();g.globalCompositeOperation="lighter";g.lineWidth=3;
  if(ty=="ffdash"){const L=Math.min(FFV.dashL,560);g.save();g.translate(d.x,d.y);g.rotate(Math.atan2(s*.92,c));g.globalAlpha=.16+.3*p;g.fillStyle=FFC;g.fillRect(0,-34,L*p,68);g.globalAlpha=.7;g.strokeStyle=FFC;g.strokeRect(0,-34,L,68);g.restore()}
  if(ty=="fftwin"||ty=="ffcut"){const R=d.r+FFV.reach;g.fillStyle=FFC;g.globalAlpha=.14+.26*p;g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R,R*.82,0,A.a0-1.15,A.a0+1.15);g.closePath();g.fill()}
  if(ty=="ffbreath"){/* a red haze on the floor where the mist will roll, with no hard edge */const R=FFV.breathR*(.45+.55*p);for(let i=0;i<5;i++){const h=FFV.breathH*(1-i*.17),G=g.createRadialGradient(d.x,d.y,20,d.x,d.y,R);G.addColorStop(0,"#ff5a6a00");G.addColorStop(.25,"#ff5a6a");G.addColorStop(.8,"#ff5a6a");G.addColorStop(1,"#ff5a6a00");g.fillStyle=G;g.globalAlpha=.05+.075*p;g.beginPath();g.moveTo(d.x,d.y);g.arc(d.x,d.y,R,A.a0-h,A.a0+h);g.closePath();g.fill()}}
  if(ty=="ffstep"){g.strokeStyle=g.fillStyle="#ff3a4a";g.globalAlpha=.25;g.beginPath();g.ellipse(d.x,d.y+6,FFV.burstR*p,FFV.burstR*.8*p,0,0,TAU);g.fill();g.globalAlpha=.85;g.beginPath();g.ellipse(d.x,d.y+6,FFV.burstR,FFV.burstR*.8,0,0,TAU);g.stroke()}
  g.restore()})(drawTele);
mwFloor=(f=>()=>{f();
  for(const q of FF.ice){const e=q.t-q.w;if(e>0){g.globalAlpha=.35;g.fillStyle="#9fdcff";g.beginPath();g.ellipse(q.x,q.y,40*q.z*1.2,20*q.z*1.2,0,0,TAU);g.fill();g.globalAlpha=1;continue}const u=clamp(q.t/q.w,0,1);glow(q.x,q.y,46,FFC,.15+.5*u);if(AH.on){g.save();g.globalAlpha=.25+.6*u;g.strokeStyle=FFC;g.lineWidth=3;g.beginPath();g.ellipse(q.x,q.y,FFV.spikeR,FFV.spikeR*.8,0,0,TAU);g.stroke();g.restore()}}
  for(const q of FF.cl)if(AH.on&&q.st=="wind"&&q.L){g.save();g.globalCompositeOperation="lighter";g.translate(q.x,q.y);g.rotate(Math.atan2(Math.sin(q.a)*.92,Math.cos(q.a)));g.globalAlpha=.4;g.fillStyle=FFC;g.fillRect(0,-28,q.L*clamp(q.t/.55,0,1),56);g.globalAlpha=.6;g.strokeStyle=FFC;g.lineWidth=3;g.strokeRect(0,-28,q.L,56);g.restore()}
  for(const d of dogs)if(isFf(d)&&d.ghostA!=null&&d.ai.to&&!d.ai.came&&AH.on){const[x,y]=d.ai.to,u=clamp(d.ai.t/FFV.gone,0,1);g.save();g.globalAlpha=.3+.5*u;g.strokeStyle=FFC;g.lineWidth=3;g.beginPath();g.ellipse(x,y+6,52,26,0,0,TAU);g.stroke();g.restore()}})(mwFloor);
const ffSpikeDraw=q=>{const e=q.t-q.w;if(e<0)return;if(e<FFV.spikeOn)ffIce("rise",Math.min(8,e*44),q.x,q.y+10,q.z,{ay:107,fl:q.fl});else ffIce("rise",8-(e-FFV.spikeOn)/.35*9,q.x,q.y+10,q.z,{ay:107,fl:q.fl})};
const ffFxDraw=q=>{const u=q.t/q.T;if(q.k=="burst")ffBody(["shatter",q.s,(q.s=="ne"?12:12)+Math.min(3,Math.floor(u*4))],q.x,q.y+10,q.fl,1);else if(q.k=="glass")ffIce("mirror",3+Math.min(4,Math.floor(u*5)),q.x,q.y+6,1.75,{ay:113});else if(q.k=="ghost")ffBody(q.p,q.x,q.y+10,q.fl,.45*(1-u),["#9fdcff",.8]);else if(q.k=="glint"&&!q.d.dead){glint(false,q.d.x+(q.d.fx||0)*14,q.d.y-130,90*(1-.3*u),1-u*u)}};
const ffDie=q=>{shadow(q.x,q.y+8,46,.3);ffBody(["defeat",q.k,Math.floor(q.t*9)],q.x,q.y+10,q.fl,clamp((6-q.t)*1.2,0,1),q.t<.08?["#ffffff",1]:null)};
drawnBurns=(f=>()=>f().concat(ffWall(),FF.mist.map(p=>({y:p.y+6,f:()=>ffMistDraw(p)})),FF.ice.map(q=>({y:q.y+2,f:()=>ffSpikeDraw(q)})),FF.cl.map(q=>({y:q.y,f:()=>ffCloneDraw(q)})),FF.fx.map(q=>({y:q.y!=null?q.y+1:q.d.y+2,f:()=>ffFxDraw(q)})),FF.die.map(q=>({y:q.y,f:()=>ffDie(q)}))))(drawnBurns);
/* his shards are PixelLab's too */
drawEp=(f=>e=>{if(!(e.frost>0)||!e.o||!isFf(e.o)||!FF.img.fi_shard?.naturalWidth)return f(e);const a=Math.atan2(e.vy,e.vx);glow(e.x,e.y-12,60,FFC,.55);ffIce("shard",0,e.x,e.y-12,1.05,{ax:82,ay:64,rot:a})})(drawEp);
slice=(f=>(d,x,y)=>{if(!isFf(d))return f(d,x,y);FF.die.push({x:d.x,y:d.y,t:0,fl:d.fl||1,k:(d.od||"se")[0]=="n"?"ne":"se"});FF.ice=[];SFX.boom();ffChime(900,.09);ffSnow(d.x,d.y-80,60,560);ring(d.x,d.y,300,FFC,.55,10);pulse(d.x,d.y-60,620,FFC,.45);addShake(16);for(const k of cats)FROST.clear(k)})(slice);
/* his bar */
mwBar=(f=>()=>{f();const d=dogs.find(z=>isFf(z)&&!z.nap),u=FF.bar=clamp(FF.bar+(d?1:-1)*UI.dt*3,0,1);if(d)FF.hp=Math.max(0,d.hp/d.max);else if(!u){FF.lag=1;FF.hp=1}else FF.hp=0;if(!u)return;FF.lag=Math.max(FF.hp,FF.lag+(FF.hp-FF.lag)*(1-Math.exp(-UI.dt*2.2)));
  const w=TOUCH.on?400:520,y=H-58+(1-out3(u))*110,j=d&&d.flash>0?rnd(-4,4):0;meter(W/2-w/2+j,y,w,34,FF.hp,d&&d.cold2?"#d6f4ff":"#67b8fa",FF.lag,2);txt("Frostfang",W/2,y-6,24,"#dff4ff")})(mwBar);
if(/foe=ffang/.test(location.search))ffLoad();
