"use strict";
/* CHAPTER TWO: FIND BISCUIT. The forest itself is in timber.js; this is what makes a chapter of it.
   In:    following Frostfall’s river downstream, or from the page of chapters. Shadow has all his moon power here.
   Out:   Red Hound drops Biscuit's water stone, and the last gate he cut will not close. Cut it, and Biscuit falls out. Then the title card.
   Saved: the Bowl of Leaves; legacy checkpoint keys remain readable.
   Harder than Chapter One, for a cat who has his powers back: see HARDER below. */
Object.assign(REST,{timber:{room:"timber",p:[150,440],n:"Timberfall Forest"},leaf:{room:"timber",p:TF.bowlHome,n:"The bowl of leaves"},wood:{room:"timber",p:[3440,610],n:"The village in the trees"},hound:{room:"timber",p:[5392,712],n:"Red Hound's stump"}});
const C2={sc:null,gate:null,ask:0},c2On=()=>STORY.on&&STORY.room=="timber",BIF=new Image();
/* the forest's pictures come in while he is still at the iron gate, or while the page of chapters is open */
function c2Load(){if(C2.ask)return;C2.ask=1;TF.art();hwLoad();lsLoad();rhLoad();bkLoad();BIF.src="assets/story/biscuit_free.webp"}
const c2Ready=()=>{c2Load();const i=STORY.img.timber;return STORY.ready()&&!!(i&&i.complete&&i.naturalWidth)};
const C1F=["heart_maw","woke","stone","road","stair","fed","les1","les2","les3","bowl","pass","whole","amb_maw","ironkey","ch1"],C2F=/^(amb_(t\d|cn\d|hd\d|boss|oracle)|tf|nest|timber|wstone|thin|tstone|orin|ch2|ch3|clear|heart_(redhound|oracle)|met_(witch|longshot|redhound|dark|ffang|tmaw|marshal|oracle))/;
/* ---------- starting it ---------- */
/* go: "on" carries on where he was, "new" from the first tree, "boss" straight to Red Hound */
function chapterTwo(dev,go="on"){const s=svGet(),F=s&&s.flags.ch1?Object.assign({},s.flags):{};if(!startStory(dev))return false;const k=cats[0],e=STORY.elder;if(go!="on")for(const f in F)if(C2F.test(f))delete F[f];
  /* whoever comes straight to this chapter has done the first one */
  for(const f of C1F)F[f]=1;for(const p of[...PACKS.stair,...PACKS.pass])F["amb_"+p.id]=1;for(const z of ELITES)F["frag_"+z]=1;if(go=="boss")Object.assign(F,{timber:1,nest:1,tfvil:1,tfgone:1,tflog:1,tflog2:1,tflog3:1,tfat:"leaf",amb_t1:1,amb_t2:1,amb_t3:1,amb_t5:1,amb_t6:1});
  STORY.flags=F;STORY.been=new Set(s&&s.been||[]);STORY.seen=new Set(s&&s.seen||[]);STORY.mode="play";STORY.talk=null;STORY.look=null;STORY.fade=1;STORY.fadeTo=null;STORY.hold=true;Object.assign(e,{ghost:0,go:true,there:true,x:764,y:424,sh:"elder",fl:-1});
  const first=go==="new"||go==="on"&&!s,rematch=go==="boss",R=rematch?REST.hound:first?REST.timber:REST.leaf;F.tfat="leaf";stRoom("timber",first?[120,440]:R.p);TF.back();
  if(!first&&!rematch){const p=TF.bowlSpawn();k.x=STORY.px=SX+p[0];k.y=STORY.py=SY+p[1];STORY.cam.x=k.x;STORY.cam.y=k.y-30}
  k.lv=3;k.mhp=storyMax(go=="on"?s:null,F);k.hp=k.mhp;k.fx=1;k.fy=.2;k.inv=2.5;SV.last="";SV.wake=.9;if(!first)STORY.place={n:R.n,t:0};return true}
startStory=(f=>w=>{C2.sc=C2.gate=null;return f(w)})(startStory);
Object.assign(TALK,{
iron2:[["","The gate was Mochi’s prison. To reach Timberfall, return to the lower bridge and follow the river downstream."],[S_,"Biscuit's down there."]],
c2in:[["Mochi","Smell that? Leaves. I was in that cage so long I forgot there was anything but snow."],[S_,"Can you keep up?"],["Mochi","Not yet. My legs are still asleep. You go. I'll hold this road so nothing comes up behind you."],["Mochi","He hates the dark, Shadow. Biscuit does. Don't tell him I told you."]],
c2mochi:[["Mochi","Nothing's got past me. Nothing's tried, but still."]],
c2mochi2:[["Mochi","You got him out? Then tell him he owes me a fish."]],
c2gate0:[["","A gate that won't close. Something is breathing on the other side, slow and shallow."],[S_,"The stone first. He'll need it."]],
c2gate:[["","The water stone goes cold in his paw and pulls towards the gate."],[S_,"Hold on, Biscuit."]],
c2wake:[["Biscuit","...Is it over? Is it dark out here too?"],[S_,"No. Look. It's evening. That's just leaves."],["Biscuit","Shadow. He put me in there and I couldn't see my own paws. I counted. I got to nine thousand."],[S_,"I've got something of yours."]],
c2stone:[["Biscuit","My stone. You know I'm the only cat alive who can't stand getting wet, and THIS is the one I get."],[S_,"Mochi says you owe him a fish."],["Biscuit","Mochi's out? Then it's just Cloud. They took her up, Shadow. Past the trees, past the clouds. Heaven's Divide."],[S_,"Can you walk?"],["Biscuit","I can walk. Let's never stop walking."]],
c2bis:[["Biscuit","Go on ahead. I'm going to stand in the light for a minute."]]});
/* the rescue gate is not the road to Timberfall */
SPOTS.pass[0].act=()=>{const F=STORY.flags;if(F.ch1)say("iron2");else if(F.amb_maw&&F.ironkey)say("iron1",chGate);else if(F.amb_maw)say("iron3");else say("iron0")};
stStep=(f=>dt=>{f(dt);if(STORY.on&&STORY.room=="pass"){{const G=SPOTS.pass[0],o=!!STORY.flags.ch1;/* Mochi stands close by, so the way through sits a little to the side of him */G.x=o?3132:3096;G.y=o?290:286;}if(STORY.flags.amb_maw)c2Load()}})(stStep);
/* ---------- friends without their swords ---------- */
/* who: his strip, how the frames are laid out, and where his feet are */
function c2Mochi(x,y,fl){const S=AN.orange&&AN.orange.idle;if(!S||!MOF.naturalWidth)return;const z=1.7*S.k;shadow(x,y+3,24,.4);g.save();g.imageSmoothingEnabled=false;g.translate(x,y);g.scale(fl,1);g.drawImage(MOF,MOH[Math.floor(time*7)%8]*S.w,79,S.w,S.h,S.ox*z,S.oy*z+7.88*1.7,S.w*z,S.h*z);g.restore()}
/* u: 0 lying as he fell, 1 on his feet */
function c2Bis(x,y,u,fl,al=1){if(!BIF.naturalWidth)return;const n=u<1?6-Math.min(5,Math.floor(u*6)):[1,2,3,2][Math.floor(time*3.2)%4],z=1.62,up=n>4?9:0;shadow(x,y+3,24,.4*al);g.save();g.imageSmoothingEnabled=false;g.globalAlpha=al;g.translate(x,y);g.scale(fl,1);g.drawImage(BIF,n*85,0,85,82,-44*z,(-58-up)*z,85*z,82*z);g.restore()}
const MOAT=[250,372],GAT=[5960,730],BIAT=[5960,800];
CAST.timber=(f=>()=>{const F=STORY.flags,L=f();if(F.ch1&&!MK.trying)L.push(N("mochi",MOAT[0],MOAT[1],F.ch2?"c2mochi2":"c2mochi"));if(F.ch2)L.push(N("biscuit",BIAT[0],BIAT[1],"c2bis"));return L})(CAST.timber);
SPOTS.timber.push({x:GAT[0],y:GAT[1]+40,r:104,when:F=>F.amb_boss&&!F.ch2&&!AMBUSH&&C2.gate,name:"Cut the last gate",act:()=>STORY.flags.wstone?say("c2gate",c2Scene):say("c2gate0")});
stProps=(f=>()=>{f();if(STORY.room!="timber")return;const q=(y,f)=>({t:"story",r:-1e4,x:-9999,y:SY+y,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f});
  props.push(q(MOAT[1],()=>{if(STORY.flags.ch1&&!MK.trying)c2Mochi(SX+MOAT[0],SY+MOAT[1],1)}),q(GAT[1],c2Gate),q(BIAT[1],()=>{const S=C2.sc;if(S)return S.b&&c2Bis(SX+S.b.x,SY+S.b.y-(S.b.z||0),S.b.u,S.b.fl);if(STORY.flags.ch2)c2Bis(SX+BIAT[0],SY+BIAT[1],1,-1)}))})(stProps);
/* ---------- the water stone: it flies out with the rest of what Red Hound drops, and never fades ---------- */
PW.wstone={col:"#5fd0ff",n:"WATER STONE",ch:1};
const wsDrop=()=>drops.find(p=>p.t=="wstone"&&p.life>0),mkWs=(x,y)=>({x,y,t:"wstone",life:1e6,bob:0});
dropCoins=(f=>(d,by)=>{f(d,by);if(STORY.on&&d.type=="redhound"&&!STORY.flags.wstone)drops.push(mkWs(d.x,d.y))})(dropCoins);
collect=(f=>(k,p)=>{if(p.t!="wstone")return f(k,p);STORY.flags.wstone=1;SFX.pick();SFX.perfect();tone(880,.6,"sine",.06,-220);tone(1320,.5,"triangle",.04,80);ring(p.x,p.y,130,"#5fd0ff",.6,7);pulse(k.x,k.y,340,"#5fd0ff",.4);burst(p.x,p.y-10,"#a5e8ff",26,240,{glow:true,life:.8});
  callouts.push({s:"WATER STONE",sub:"It belongs to Biscuit",col:"#7fdcff",t:2.6,m:2.6,o:Math.min(2,callouts.length)});svWrite()})(collect);
/* the stone itself: a drop of deep water, cut like a gem */
{const wsArt=(()=>{const[k,c]=mkc(17,21),R=["#0b2440","#155a8c","#2f9bd6","#8fe4ff","#f2fdff"];for(let y=0;y<21;y++)for(let x=0;x<17;x++){const w=y<9?y*.86+.6:Math.sqrt(Math.max(0,64-(y-12)**2)),d=Math.abs(x-8);if(d>w)continue;const e=d>w-1.3||y>18,v=e?0:x<8&&y<13?(x+y<13&&x>4?4:3):x+y>21?1:2;c.fillStyle=R[v];c.fillRect(x,y,1,1)}return k})();
/* the PixelLab water stone (Diel 01-01) takes over once it loads, cropped to the stone */
const wsNew=()=>{const[k,c]=mkc(48,61);c.drawImage(STONE.water,8,1,48,61,0,0,48,61);C2.art=k};if(STONE.water.complete&&STONE.water.naturalWidth)setTimeout(wsNew);else STONE.water.addEventListener("load",wsNew);
icon=(f=>(n,x,y,s,...a)=>{if(n!="wstone")return f(n,x,y,s,...a);g.save();g.imageSmoothingEnabled=false;g.translate(x,y);if(a[0])g.rotate(a[0]);const z=s/24,A=C2.art,h=21*z,w=h*A.width/A.height;g.drawImage(A,-w/2,-h/2,w,h);g.restore()})(icon);C2.art=C2.art||wsArt}
/* ---------- the last gate ---------- */
function c2Gate(){const G=C2.gate;if(!G||!RHA.g_loop)return;const x=SX+GAT[0],y=SY+GAT[1],z=1.62;if(G.br!=null){if(G.br<1)rhFx("g_break",G.br*RHA.g_break.n,x,y,z*(1+G.br*.3),86,184,1-clamp((G.br-.6)/.4,0,1));return}
  const j=G.j>0?rnd(-4,4):0;glow(x,y-90*z*.6,150,"#5fd0ff",(.12+.06*Math.sin(time*2.2))*(G.t>.42?1:0));if(G.t<.42)rhFx("g_open",G.t/.42*RHA.g_open.n,x,y,z,86,184);else rhFx("g_loop",time*7%RHA.g_loop.n,x+j,y,z*(1+.015*Math.sin(time*1.6)),86,184,1,G.w>0);
  /* two eyes in the dark, blinking slowly; they are not the hound's */if(G.t>1.4&&!C2.sc){const b=(time%3.4)<.16?.2:1;for(const s of[-9,9]){g.fillStyle="#8fe4ff";g.fillRect(x+s-4,y-108-4*b,8,8*b);g.fillStyle="#08202e";g.fillRect(x+s-1,y-108-3*b,3,6*b);glow(x+s,y-108,14,"#8fe4ff",.35*b)}}}
update=(f=>dt=>{f(dt);if(!c2On()||state!="play"||paused)return;const F=STORY.flags,k=cats[0],G=C2.gate,e=Math.min(dt,.05);if(!k)return;
  if(F.amb_boss&&!F.ch2&&!AMBUSH){if(!G&&!C2.sc){C2.gate={t:0,j:0,w:0};tone(90,.8,"sawtooth",.05,-30);noise(.4,.05,800)}
    if(!F.wstone){let p=wsDrop();if(!p)drops.push(p=mkWs(SX+5900,SY+850));p.life=1e6;if(!(p.hold>0)&&STORY.mode=="play"&&!k.down){const q=dist(p,k);if(q<110&&q>1){const v=Math.min(q,(120+(110-q)*4)*dt);p.x+=(k.x-p.x)/q*v;p.y+=(k.y-p.y)/q*v}}}}
  if(G){G.t+=e;G.j=Math.max(0,G.j-e);G.w=Math.max(0,G.w-e);if(G.br!=null)G.br+=e*2.2}
  /* Mochi has a word the first time */
  if(F.timber&&!F.tfgone&&!MK.trying&&STORY.mode=="play"&&!STORY.talk&&!STORY.fadeTo&&STORY.title==null&&k.x-SX>150){F.tfgone=1;say("c2in")}})(update);
/* ---------- the scene ---------- */
function c2Scene(){const k=cats[0];C2.sc={st:0,t:0,n:0,b:null};STORY.mode="scene2";STORY.near=null;k.vx=k.vy=0}
const bisHop=()=>{const b=C2.sc.b;tone(700,.12,"triangle",.05,240);for(let i=0;i<14;i++)P({x:SX+b.x+rnd(-14,14),y:SY+b.y-40,vx:rnd(-70,70),vy:rnd(-150,-50),grav:120,life:rnd(.5,1),size:rnd(4,7),col:pick(["#a5dcf5","#5fd0ff","#f2fdff"]),glow:true,shape:i%2?"star":"c"})};
function c2Step(dt){const S=C2.sc,k=cats[0],b=S.b;S.t+=dt;const t=S.t,to=s=>{S.st=s;S.t=0;S.n=0};STORY.near=null;k.inv=1;{const far=S.st<3;STORY.look={x:SX+(far?5930:5925),y:SY+GAT[1]+(STORY.talk||STORY.card?66:far?-50:20),z:far?1.22:1.6}}
  const stand=[GAT[0]-150,GAT[1]+58];
  if(S.st==0){/* he takes his place */const X=SX+stand[0]-k.x,Y=SY+stand[1]-k.y,q=Math.hypot(X,Y),v=230*dt;if(q>v){k.vx=X/q*230;k.vy=Y/q*230;k.x+=X/q*v;k.y+=Y/q*v;k.fx=X/q;k.fy=Y/q}else{k.vx=k.vy=0;k.fx=.8;k.fy=-.5;to(1)}STORY.px=k.x;STORY.py=k.y;return}
  k.vx=k.vy=0;k.fx=1;k.fy=S.st<3?-.4:0;
  if(S.st==1){/* three cuts, each one deeper */const at=[.35,.95,1.7];if(S.n<3&&t>at[S.n]){const i=S.n++,a=[-.5,.9,-1.2][i],x=SX+GAT[0],y=SY+GAT[1]-92;SFX.dash&&SFX.dash();tone(240-i*40,.2,"sawtooth",.06,-120);noise(.18,.1,1800);cutFx(x,y,a,1.5+i*.5);C2.gate.j=.3;C2.gate.w=.1;addShake(4+i*4);burst(x,y,i<2?"#ff5a6a":"#8fe4ff",18+i*14,280,{glow:true,life:.5});k.atk=.2;if(i==2){stop(.12);C2.gate.br=0;SFX.boom&&SFX.boom();pulse(x,y,460,"#8fe4ff",.5);ring(x,y,220,"#8fe4ff",.6,9);for(let j=0;j<40;j++)P({x:x+rnd(-40,40),y:y+rnd(-70,80),vx:rnd(-160,160),vy:rnd(-220,20),grav:420,life:rnd(.5,1.1),size:rnd(3,6),col:pick(["#8fe4ff","#5fd0ff","#f2fdff"]),glow:true});to(2)}}return}
  if(S.st==2){/* he falls out of the dark */if(!S.b&&t>.18)S.b={x:GAT[0],y:GAT[1]+8,z:70,u:0,fl:-1,v:0};if(b){b.v+=520*dt;b.z=Math.max(0,b.z-b.v*dt);b.x=lerp(GAT[0],BIAT[0]+20,clamp((t-.18)/.5,0,1));b.y=lerp(GAT[1]+8,BIAT[1]-24,clamp((t-.18)/.5,0,1));if(b.z<=0&&!S.n){S.n=1;tone(80,.2,"sine",.1,-30);noise(.12,.06,600);addShake(3)}}if(t>2){to(3)}return}
  if(S.st==3){/* and comes round */if(b.u<1){if(t>.5)b.u=Math.min(1,b.u+dt*(b.u<.2?.22:.75))}else if(!S.n){S.n=1;S.t=0}else if(t>.5){to(4);say("c2wake",()=>{to(5)})}return}
  if(S.st==5){/* the stone finds its own way home */const u=clamp(t/1.5,0,1),x=lerp(k.x+22,SX+b.x,u),y=lerp(k.y-30,SY+b.y-52,u)-Math.sin(u*Math.PI)*46;S.s=u<1?[x,y,u]:null;if(Math.random()<dt*40)P({x:x+rnd(-6,6),y:y+rnd(-6,6),vx:rnd(-20,20),vy:rnd(-10,40),life:rnd(.4,.8),size:rnd(2,4),col:pick(["#8fe4ff","#f2fdff"]),glow:true});
    if(u>=1&&!S.n){S.n=1;const X=SX+b.x,Y=SY+b.y-44;SFX.perfect();tone(1040,.9,"sine",.06,-180);pulse(X,Y,520,"#5fd0ff",.6);for(let i=0;i<3;i++)rings.push({x:X,y:Y+20,r:6,max:120+i*70,col:"#8fe4ff",t:.6+i*.15,m:.6+i*.15,w:6});bisHop();STORY.flags.wstone=2}
    if(t>2.6){to(6);say("c2stone",()=>{to(7);bisHop();c2Save()})}return}
  if(S.st==7&&t>1.4&&!STORY.card){STORY.card={t:0,ch:1};[392,523,659,880].forEach((f,i)=>setTimeout(()=>{tone(f,.5,"triangle",.06);tone(f/2,.5,"sine",.05)},500+i*150))}}
function c2Save(){STORY.flags.ch2=1;STORY.flags.tfat="leaf";SAVE.chap=Math.max(2,SAVE.chap||0);ENDG.fresh=1;keep(true);svWrite(true)}
stStep=(f=>dt=>{const S=STORY.mode=="scene2"&&C2.sc;if(S&&!STORY.talk&&!STORY.card)stIn.okp=false;f(dt);if(S&&STORY.on&&STORY.mode=="scene2")c2Step(dt);STORY.seen.delete("c2bis")})(stStep);
stRoom=(f=>(r,at)=>{C2.gate=C2.sc=null;f(r,at)})(stRoom);
drawGhosts=(f=>()=>{f();const S=C2.sc;if(!S||!S.s||!c2On())return;const[x,y,u]=S.s,z=2+Math.sin(u*Math.PI)*.8;glow(x,y,60*z*.5,"#5fd0ff",.6);g.save();g.imageSmoothingEnabled=false;g.translate(x,y);g.rotate(Math.sin(time*3)*.15);{const A=C2.art,h=21*z,w=h*A.width/A.height;g.drawImage(A,-w/2,-h/2,w,h)}g.restore()})(drawGhosts);
drawHUD=(f=>()=>{if(!STORY.on||STORY.mode!="scene2"||STORY.talk||STORY.card)return f();const S=C2.sc,h=46*clamp(S&&S.st==0?S.t*3:1,0,1);g.fillStyle="#05060f";g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)})(drawHUD);
/* the faces beside their words */
stPortrait=(f=>(who,n,x,y)=>{if(who=="Biscuit")return face(1,0,x,y,112,PC[1].col);f(who,n,x,y)})(stPortrait);
/* ---------- HARDER: what Timberfall asks of him, now that the moon is back ---------- */
/* - the third cut of a quick combo no longer breaks a guard: only a real heavy cut does
   - a blocked cut costs more breath, and they answer the first one, not the second
   - pressing attack while winded spoils the next parry, so hammering the button never parries by luck
   - Bone Breaker and Red Hound last longer, and everyone winds up a little faster */
/* Heaven's Divide asks the same of him */
const c2Hard=()=>STORY.on&&(STORY.room=="timber"||STORY.room=="divide"||STORY.room=="throne");
const HD={hp:{breaker:1.3,redhound:1.45},w:.9,sta:.09};
slashHit=(f=>(k,d,s)=>{if(!c2Hard()||d.nap||s.src||!d.gm||isHw(d))return f(k,d,s);const real=k.upp||k.atkM>.4||k.rush,open=isOpen(k,d),wind=d.ai.st=="wind"||d.ai.st=="act";
  if(!real&&!open&&s.dmg>=2){const n=k.atkM;s=Object.assign({},s,{dmg:1})}
  const b0=d.bkT>time?d.bk||0:0;if(!real&&!open&&!wind&&!(k.dash>0)){k.sta=Math.max(0,(k.sta==null?1:k.sta)-HD.sta);d.bkT=time+1.6;d.bk=Math.max(1,b0)}f(k,d,s)})(slashHit);
startSlash=(f=>(k,kind="")=>{const w=k.swAt;f(k,kind);if(!c2Hard()||!AMBUSH)return;if(k.swAt===w){k.wdAt=time;k.fresh=false}else if(time-(k.wdAt==null?-9:k.wdAt)<.5)k.fresh=false})(startSlash);
spawnDog=(f=>(t,at)=>{const n=dogs.length;f(t,at);if(!c2Hard())return;for(const d of dogs.slice(n)){const q=HD.hp[d.type];if(q)d.hp=d.max=Math.round(d.max*q)}})(spawnDog);
startAtk=(f=>(d,ty,t)=>{f(d,ty,t);if(!c2Hard()||!d.gm||isHw(d))return;const w=d.ai.w;d.ai.w=Math.max(.34,w*HD.w);for(const z of zones)if(z.o===d&&!z.done&&z.slam&&z.t==w)z.t=z.m=d.ai.w})(startAtk);
if(/try=timber/.test(location.search))c2Load();

