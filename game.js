"use strict";
/* Cataclysm: The Fallen IV: co-op wave survival (1-4 players). stage.js holds the room, fx.js the camera and effects. */
/* the picture is 1280 by 720, except on a phone held upright, where touch.js asks for a narrower, taller one */
let W=1280,H=720;const c=document.getElementById("c"),g=c.getContext("2d");
let AX0=70,AY0=274,AX1=WW-70,AY1=WH-62;const VMAX=1700;/* the far limits move out for the big story areas */
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pick=a=>a[Math.floor(Math.random()*a.length)];
const TAU=Math.PI*2;
let AC;let BUS,NB;const MUTE={};let noAC=false;/* a browser without sound gets an empty stand-in, so a press still counts */
function actx(){if(!AC){if(noAC)return MUTE;try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){noAC=true;return MUTE}const q=AC.createDynamicsCompressor();q.threshold.value=-20;q.ratio.value=5;BUS=AC.createGain();BUS.gain.value=1.25;BUS.connect(q);q.connect(AC.destination)}return AC}
function tone(f,d=.1,type="sine",v=.05,slide=0){try{f*=.97+Math.random()*.06;const a=actx(),o=a.createOscillator(),G=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),a.currentTime+d);G.gain.setValueAtTime(v,a.currentTime);G.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(G);G.connect(BUS);o.start();o.stop(a.currentTime+d)}catch(e){}}
function noise(d=.15,v=.05,f=1200){try{const a=actx(),t=a.currentTime;if(!NB){NB=a.createBuffer(1,a.sampleRate,a.sampleRate);const x=NB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const s=a.createBufferSource(),fl=a.createBiquadFilter(),G=a.createGain();fl.type="bandpass";fl.frequency.value=f*(.9+Math.random()*.2);G.gain.setValueAtTime(v,t);G.gain.exponentialRampToValueAtTime(.0001,t+d);s.buffer=NB;s.connect(fl);fl.connect(G);G.connect(BUS);s.start(t,Math.random()*.5);s.stop(t+d)}catch(e){}}
const SFX={throw:()=>{noise(.18,.05,1800);tone(500,.12,"triangle",.03,300)},hit:()=>{noise(.12,.08,500);tone(180,.1,"square",.05,-90)},kill:()=>{tone(300,.18,"sawtooth",.05,-200);noise(.2,.07,300)},hurt:()=>{tone(150,.25,"sawtooth",.07,-80)},
 /* a cat is knocked out: the breath goes out of it, then it lands (see FALL). defeat: nobody is left standing */
 down:()=>{tone(560,.55,"triangle",.1,-400);tone(284,.62,"sawtooth",.045,-205);noise(.3,.05,900);setTimeout(()=>{tone(78,.34,"sine",.2,-36);noise(.16,.1,260)},700)},
 defeat:()=>{tone(62,1.3,"sine",.22,-24);noise(.5,.09,180);[[440,.34],[415,.34],[349,.4],[294,1.7]].forEach(([f,d],i)=>setTimeout(()=>{tone(f,d,"triangle",.095);tone(f/2,d*1.1,"sine",.075);if(i==3){tone(147,2,"sawtooth",.028);tone(58,1.5,"sine",.2,-22)}},260+i*260))},
 catch:()=>{tone(880,.08,"triangle",.05);tone(1320,.1,"triangle",.04)},perfect:()=>{[880,1100,1320,1760].forEach((f,i)=>setTimeout(()=>tone(f,.12,"triangle",.05),i*50))},pick:()=>{tone(660,.08,"square",.04);setTimeout(()=>tone(990,.12,"square",.04),70)},
 coin:()=>{tone(1180,.05,"square",.022);setTimeout(()=>tone(1760,.11,"square",.022),45)},dash:()=>noise(.14,.04,2600),boom:()=>{noise(.4,.12,200);tone(90,.35,"sawtooth",.08,-50)},zap:()=>{noise(.15,.06,4000);tone(1200,.12,"square",.03,-800)},wave:()=>{[220,277,330].forEach((f,i)=>setTimeout(()=>tone(f,.25,"triangle",.05),i*110))},join:()=>{tone(523,.1,"triangle",.05);setTimeout(()=>tone(784,.14,"triangle",.05),90)},revive:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.15,"triangle",.05),i*80))}};
const IMG={};
function load(n,u){return new Promise(r=>{const i=new Image();i.onload=()=>{IMG[n]=i;r()};i.onerror=()=>r();i.src=u})}
function tinted(src,filter){const k=document.createElement("canvas");k.width=src.width;k.height=src.height;const x=k.getContext("2d");x.filter=filter;x.drawImage(src,0,0);return k}
function flashed(src){const k=document.createElement("canvas");k.width=src.width;k.height=src.height;const x=k.getContext("2d");x.drawImage(src,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="#fff";x.fillRect(0,0,k.width,k.height);return k}
function buildSheets(){
  const S=(img)=>({img,cell:img.height/8,flash:flashed(img)});
  window.SH={slash:["slash0","slash1","slash2","slash3"].map(n=>IMG[n]?S(IMG[n]):null),cats:["cat0","cat1","cat2","cat3"].map(n=>IMG[n]?S(IMG[n]):null),dog:S(IMG.dog),brute:S(IMG.brute)};
  SH.ghost=S(tinted(IMG.dog,"hue-rotate(205deg) saturate(1.5) brightness(1.1)"));
  SH.boss=S(tinted(IMG.brute,"hue-rotate(110deg) saturate(1.4) brightness(1.05)"));SH.pup=S(tinted(IMG.dog,"hue-rotate(70deg) saturate(1.6)"));
  SH.run=[0,1,2,3].map(c=>IMG["run"+c]?S(IMG["run"+c]):null);SH.dash=[0,1,2,3].map(c=>IMG["dash"+c]?S(IMG["dash"+c]):null);
  for(const n of["hbite","hpounce","hhowl"])if(IMG[n]){SH[n]=S(IMG[n]);SH[n+"P"]=S(tinted(IMG[n],"hue-rotate(70deg) saturate(1.6)"));SH[n+"G"]=S(tinted(IMG[n],"hue-rotate(205deg) saturate(1.5) brightness(1.1)"))}
  for(const n of["oslam","oclaw"])if(IMG[n]){SH[n]=S(IMG[n]);SH[n+"B"]=S(tinted(IMG[n],"hue-rotate(110deg) saturate(1.4) brightness(1.05)"))}
  // one size for every cat: SIZE holds [scale, foot line] measured from each sheet
  const fit=(sh,c,i)=>{const z=SIZE[c][i];if(sh&&z){sh.k=z[0];sh.by=z[1]}return sh};window.fitCat=fit;
  SH.extra=[0,1,2,3].map(c=>IMG["ex"+c]?(q=>({...q,cell:96}))(S(IMG["ex"+c])):null);
  for(let c=0;c<4;c++)for(const L of[SH.cats,SH.slash,SH.run,SH.dash,SH.extra])fit(L[c],c,0);
  buildStage();
}
const keys={},/* The layout follows Black Myth: Wukong. t light attack, h heavy attack, a dodge, l sword spin, k lock on, e emote;
   ok, bk and sw are confirm, back and swap sword in the menus. Each lists the keys that do it. */
KM=[{u:"KeyW",d:"KeyS",l:"KeyA",r:"KeyD",run:["ShiftLeft"],b:{t:["KeyF"],h:["KeyQ"],a:["KeyG"],j:["Space"],m:["KeyX"],sl:["Digit1"],sr:["Digit2"],l:["KeyV"],k:["KeyT"],e:["KeyR"],ok:["KeyE","KeyF"],bk:["KeyG"],sw:["KeyR"]}},
 {u:"ArrowUp",d:"ArrowDown",l:"ArrowLeft",r:"ArrowRight",run:["ShiftRight","ControlRight"],b:{t:["Slash"],h:["Quote"],a:["Period"],j:["KeyO"],m:["KeyK"],sl:[],sr:[],l:["Semicolon"],k:["KeyL"],e:["Comma"],ok:["Slash"],bk:["Period"],sw:["Comma"]}}],
 ACTS=["t","a","h","l","k","e","ok","bk","sw","j","m","sl","sr"];
/* a tap shorter than one frame still counts */
const KQ={},tapped=q=>keys[q]||performance.now()-(KQ[q]||-1e9)<200;
addEventListener("keydown",e=>{if(e.repeat)return;keys[e.code]=1;KQ[e.code]=performance.now();if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Slash","Quote"].includes(e.code))e.preventDefault();if(e.code=="Space"||e.code=="Enter")startGame();if(e.code=="KeyP"||e.code=="KeyO"&&paused&&state=="play"&&!NET.panel)togglePause();if(e.code=="KeyC")calm=!calm;actx().resume&&actx().resume()});
addEventListener("keyup",e=>keys[e.code]=0);
/* the mouse belongs to player one: left light, right heavy, middle locks on. A click swings toward the pointer. */
const MS={x:0,y:0,b:[0,0,0],q:[0,0,0],at:-1e9},MSB={t:0,k:1,h:2};
addEventListener("mousemove",e=>{MS.x=e.clientX;MS.y=e.clientY});
addEventListener("mousedown",e=>{if(e.target!==c||state!="play"||paused||(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)||e.button>2)return;e.preventDefault();MS.x=e.clientX;MS.y=e.clientY;MS.b[e.button]=MS.q[e.button]=1;const a=actx();a.resume&&a.resume()});
addEventListener("mouseup",e=>{if(e.button<3&&MS.b[e.button]){MS.b[e.button]=0;MS.at=performance.now()}});
c.addEventListener("contextmenu",e=>e.preventDefault());
/* keys let go while the window is not in front never report it, so forget them all */
addEventListener("blur",()=>{for(const k in keys)keys[k]=0;MS.b=[0,0,0];MS.q=[0,0,0]});
function mouseAim(o){if(!MS.b[0]&&!MS.b[2]&&!MS.q[0]&&!MS.q[2]&&performance.now()-MS.at>160)return;const k=cats.find(z=>slots[z.i].dev=="kb0")||(STORY.on?cats[0]:null);if(!k||k.lk)return;
  const r=c.getBoundingClientRect(),dx=((MS.x-r.left)/r.width*W-W/2)/cam.z+cam.x-k.x,dy=((MS.y-r.top)/r.height*H-H/2)/cam.z+cam.y-k.y+16,m=Math.hypot(dx,dy);if(m>12){o.ax=dx/m;o.ay=dy/m}}
const dz=v=>Math.abs(v)>.22?v:0;
const pst=[{},{},{},{}];
const CATK=["orange","gray","black","white"],COSN=["Dojo Gi","Night Watch","Painted Haori","Samurai","Shinobi","Festival","Shark Onesie","Storm Mage"];
function catSh(c,cs){const A=cs&&wearAn(c,cs);if(A)return A.idle;return(cs&&SH.cos&&SH.cos[c][cs]&&SH.cos[c][cs].w)||SH.cats[c]}
function slashSh(c,cs){return(cs&&SH.cos&&SH.cos[c][cs]&&SH.cos[c][cs].s)||SH.slash[c]}
function cosOk(c,cs){return!cs||!!wearAn(c,cs)||!!(SH.cos&&SH.cos[c][cs]&&SH.cos[c][cs].w)}
const slots=[0,1,2,3].map(i=>({dev:null,ch:i,cos:0,ready:false})),dst={};let padInfo="",lastBtn="";
function togglePause(){if(NET.role!="client")paused=!paused}
/* the controller's Options (Start) button pauses and resumes a fight. It is read every frame, because the cats stop reading buttons while paused. */
let padSt=false,padBk=false;
function padPause(){const ps=pads(),coop=typeof COOP!=="undefined"&&COOP.active();const b=ps.some(p=>p.buttons[9]&&p.buttons[9].pressed);if(coop)COOP.poll(ps,UI.dt);else if(b&&!padSt&&state=="play")togglePause();padSt=b;
  /* Circle (B) backs out of the pause menu. It is also the dodge button, so the press is marked as already used */
  const o=(coop?COOP.primaryPads():ps).filter(p=>p.buttons[1]&&p.buttons[1].pressed);if(o.length&&!padBk&&state=="play"&&paused&&!NET.panel){togglePause();for(const p of o){const v=dst["pad"+p.index]||(dst["pad"+p.index]={});v.a=v.bk=true}}padBk=o.length>0}
/* what those two buttons are called on the controller in use */
function padNames(){const id=pads().map(p=>p.id).join(" ");return/dualsense/i.test(id)?["Options","Create"]:/054c|dualshock|playstation/i.test(id)?["Options","Share"]:["Start","Select"]}
/* PlayStation pads get their own shapes in the hints, others get letters */
const isPS=()=>pads().some(p=>/054c|dualsense|dualshock|playstation/i.test(p.id));
const PBN={ok:["Cross","A"],bk:["Circle","B"],t:["Square","X"],h:["Triangle","Y"],a:["Circle","B"],run:["R1","RB"],l:["L2","LT"],k:["R3","RS"],e:["L1","LB"],j:["Cross","A"],m:["R2","RT"]},pb=n=>"["+PBN[n][isPS()?0:1]+"]";
function pads(){let a=[];try{a=navigator.getGamepads?navigator.getGamepads():navigator.webkitGetGamepads?navigator.webkitGetGamepads():[]}catch(e){}return Array.from(a||[]).filter(Boolean)}
function stanceLive(){return false}/* shadow_moves.js fills this in */
function readDev(dev){
  const o={x:0,y:0,ax:0,ay:0,t:false,a:false,h:false,l:false,k:false,e:false,ok:false,bk:false,sw:false,st:false,run:false,j:false,m:false,sl:false,sr:false};
  if(dev=="kb0"||dev=="kb1"){const k=KM[+dev[2]];o.x=(keys[k.r]?1:0)-(keys[k.l]?1:0);o.y=(keys[k.d]?1:0)-(keys[k.u]?1:0);for(const n in k.b)o[n]=k.b[n].some(tapped);for(const n in k.b)for(const q of k.b[n])KQ[q]=0;o.run=k.run.some(q=>keys[q]);
    if(dev=="kb0"){for(const n in MSB)if(MS.b[MSB[n]]||MS.q[MSB[n]])o[n]=true;if(state=="play")mouseAim(o);MS.q=[0,0,0]}}
  else if(dev=="touch"){o.x=TOUCH.x;o.y=TOUCH.y;/* a tap shorter than a frame still counts */const T=n=>{const v=!!(TOUCH[n]||TOUCH.q[n]);TOUCH.q[n]=0;return v},mn=T("mn"),fi=T("fi");o.t=o.ok=T("t");o.a=o.bk=T("a");o.h=T("h")||mn;o.t=o.t||fi;o.m=mn||fi;o.j=T("j");o.k=T("k");o.sr=T("sr");o.run=TOUCH.run}
  else if(dev&&dev.startsWith("pad")){const p=pads().find(q=>"pad"+q.index==dev);
    if(p){const B=n=>!!(p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.4));
      const px=dz(p.axes[0]||0),py=dz(p.axes[1]||0);o.x=px;o.y=py;
      if(B(12))o.y=-1;if(B(13))o.y=1;if(!stanceLive()){if(B(14))o.x=-1;if(B(15))o.x=1}
      o.ax=dz(p.axes[2]||0);o.ay=dz(p.axes[3]||0);
      /* Square, Triangle, Circle dodges. Cross talks and confirms, and jumps otherwise. R2 is the spell key (R2 + Triangle). D-pad left and right switch stance once there is more than one. */
      o.t=B(2);o.h=B(3);o.a=B(1);o.j=B(0);o.m=B(7);o.sl=B(14);o.sr=B(15);o.l=B(6);o.k=B(11);o.e=B(4);o.run=B(5)||B(10);o.st=B(9);o.ok=B(0);o.bk=B(1);o.sw=B(3)}}
  const m=Math.hypot(o.x,o.y);if(m>1){o.x/=m;o.y/=m}
  const pv=dst[dev]||(dst[dev]={});for(const n of ACTS){o[n+"p"]=o[n]&&!pv[n];pv[n]=o[n]}o.sp=o.st&&!pv.st;o.nx=(o.x>.6?1:o.x<-.6?-1:0);o.nxp=o.nx&&o.nx!=pv.nx?o.nx:0;o.ny=(o.y>.6?1:o.y<-.6?-1:0);o.nyp=o.ny&&o.ny!=pv.ny?o.ny:0;pv.ny=o.ny;
  pv.st=o.st;pv.nx=o.nx;return o}
function readPlayer(i){const d=slots[i].dev||(i<2?"kb"+i:null);const o=readDev(d);if(o.sp&&state!="menu"&&state!="play")startGame();return o}
function allDevs(){return["kb0","kb1"].concat(TOUCH.on?["touch"]:[],pads().map(p=>"pad"+p.index))}
function menuInput(){
  const ps=pads();padInfo=ps.length?ps.map(p=>p.id.slice(0,34)+" ["+p.mapping+"]").join(" | "):"";
  for(const p of ps)p.buttons.forEach((b,n)=>{if(b.pressed)lastBtn="pad"+p.index+" button "+n});
  for(const dev of allDevs()){const o=readDev(dev);let sl=slots.findIndex(q=>q.dev==dev);
    if(sl<0){if(o.okp){sl=slots.findIndex(q=>!q.dev);if(sl>=0){const q=slots[sl];q.dev=dev;q.ready=false;const used=slots.filter(z=>z!==q&&z.dev).map(z=>z.ch);q.ch=[0,1,2,3].find(c=>!used.includes(c));wearStart(q);SFX.join()}}continue}
    const q=slots[sl];
    if(!q.ready){if(o.nxp){const used=slots.filter(z=>z!==q&&z.dev).map(z=>z.ch);let c=q.ch;for(let n=0;n<4;n++){c=(c+o.nxp+4)%4;if(!used.includes(c))break}q.ch=c;q.cos=0;tone(600+c*80,.06,"triangle",.05)}
      if(o.nyp){let cs=q.cos;const N=COSN.length;for(let n=0;n<N;n++){cs=(cs+o.nyp+N)%N;if(cosAllowed(q.dev,q.ch,cs))break}q.cos=cs;remember(q);tone(800+cs*60,.06,"square",.04)}
      if(o.swp){nextSword(q);remember(q)}
      if(o.okp){q.ready=true;SFX.perfect()}if(o.bkp){q.dev=null;tone(200,.1)}}
    else{if(o.bkp){q.ready=false;tone(300,.08)}if(o.sp)startGame()}
    if(o.sp&&!q.ready){q.ready=true}
    if(o.sp&&q.ready&&slots.every(z=>!z.dev||z.ready))startGame()}
  for(let i=0;i<4;i++)joined[i]=!!(slots[i].dev&&slots[i].ready)}
const PC=[{n:"Mochi",col:"#ff8a3c",glow:"#ffb070"},{n:"Biscuit",col:"#5fb3d6",glow:"#a5dcf5"},{n:"Shadow",col:"#b57cff",glow:"#d9b8ff"},{n:"Cloud",col:"#ffd24a",glow:"#fff0a0"}];
const LVN=["BASIC SLASH","COMBO SLASH","CHARGED TECHNIQUE","FLASH STEP + PARRY","BLADE WAVES","FINAL FORM UNLOCKED"],LVD=["","Tap attack to chain 3 slashes","Hold heavy attack to charge, release to rush","Dash cuts through demons, slash to parry","Combo finisher fires a wave, stronger rush","Full charge unleashes your Final Form"];
const PW={scroll:{col:"#fff2b0",n:"TECHNIQUE SCROLL",ch:0},triple:{col:"#ffd24a",n:"TRIPLE WAVE",ch:10},fire:{col:"#ff6a1f",n:"FLAME BLADE",ch:10},giant:{col:"#c9a0ff",n:"GIANT BLADE",ch:8},bomb:{col:"#ff4a4a",n:"BLAST SLASH",ch:8},shock:{col:"#7fe6ff",n:"THUNDER BLADE",ch:10},bounce:{col:"#6dff9a",n:"RICOCHET WAVE",ch:10},shield:{col:"#7fb7ff",n:"SHIELD",ch:1},ice:{col:"#8fe6ff",n:"FROST WAVE",ch:10},vamp:{col:"#ff7fa8",n:"HEART BLADE",ch:12},time:{col:"#8fb4ff",n:"SLOW CLOCK",ch:0},coin:{col:"#ffd24a",n:"COIN",ch:0},bheart:{col:"#ff4a5e",n:"BOSS HEART",ch:0}};
const MAXHP=8;/* most hearts one cat can hold */
let chrono=0;/* seconds of slow motion left for the demons */
let state="menu",paused=false,joined=[false,false,false,false],cats=[],dogs=[],parts=[],drops=[],floaters=[],rings=[],bolts=[],fires=[];
let wave=0,score=0,time=0,spawnQ=0,spawnT=0,breakT=0,shake=0,zoom=0,hitstop=0,slow=0,combo=0,comboT=0,flashA=0,banner=null,kills=0;
let best=(()=>{try{return+(localStorage.getItem("bcw_best")||0)}catch(e){return 0}})();
function startGame(){if(state=="menu"){if(!joined.some(Boolean)){const q=slots.find(z=>z.dev);if(q){q.ready=true;joined[slots.indexOf(q)]=true}else{slots[0].dev="kb0";wearStart(slots[0]);slots[0].ready=true;joined[0]=true}}newGame()}else if(state=="over")overEnter()}
function newGame(){
  wave=0;roninW=0;breakerW=0;pdReset();mwReset();score=0;shownScore=0;kills=0;runCoins=0;chrono=0;dogs=[];corpses=[];ghosts=[];debris=[];resetProps();STG.dx.clearRect(0,0,WW,WH);cam.x=WW/2;cam.y=(AY0+AY1)/2;cam.z=1.3;eps=[];zones=[];shocks=[];cracks=[];waves=[];fxs=[];pulses=[];callouts=[];bolts=[];dim=0;parts=[];drops=[];floaters=[];rings=[];bolts=[];fires=[];combo=0;spawnQ=0;breakT=1.2;banner=null;
  cats=[];const spots=[[-120,-60],[120,-60],[-120,60],[120,60]];
  for(let i=0;i<4;i++)if(joined[i]){const kk=mkCat(i,WW/2+spots[i][0],(AY0+AY1)/2+spots[i][1]);kk.c=slots[i].ch;kk.cos=slots[i].cos;gear(kk,slots[i]);cats.push(kk)}
  state="play";tone(440,.1);
}
function mkCat(i,x,y){return{i,c:i,lv:0,bl:0,mhp:3,x,y,vx:0,vy:0,fx:0,fy:1,hp:3,inv:0,out:0,chg:0,charging:false,dash:0,dashCd:0,dx:0,dy:0,anim:0,pw:null,pwc:0,shield:false,down:false,rev:0,sq:1,hurt:0,kills:0,catchBuf:0,afterT:0,atk:0,atkM:.18,atkN:0,atkS:1,atkA:0,atkR:80,atkBuf:0,cm:0,cmT:0,holdT:0,rush:null,hv:0,lk:0,bufK:"",swA:0,swTr:[],lastA:null,hitSet:new Set(),dashSet:new Set(),atkT:null,atkD:1}}
function P(o){parts.push(Object.assign({x:0,y:0,vx:0,vy:0,life:.5,size:4,col:"#fff",grav:0,drag:.9,glow:false,shrink:true,shape:"c"},o,{max:o.life||.5}))}
function burst(x,y,col,n=10,sp=200,o={}){for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.25,1)*sp;P(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.25,.6),size:rnd(3,8),col},o))}}
function ring(x,y,r,col,t=.35,w=6){rings.push({x,y,r:6,max:r,col,t,m:t,w})}
function floatText(x,y,s,col="#fff",big=false){floaters.push({x,y,s,col,t:big?1.1:.8,m:big?1.1:.8,big})}
function addShake(v){shake=Math.min(26,Math.max(shake,v))}
function waveSize(){return SWARM.bossFor(wave)?1:SWARM.countFor(wave,cats.length)}
function nextWave(){wave++;regrow();if(wave>1&&wave%2==0)for(const k of cats)if(k.lv<Math.min(5,wave/2))drops.push(mkDrop(WW/2+rnd(-150,150),(AY0+AY1)/2+rnd(-80,80),"scroll"));SWARM.begin(wave)}
/* the blind ronin: one at a time from wave 4, up to two from wave 9 */
function roninDue(){const n=dogs.filter(d=>d.type=="ronin"&&!d.dead).length;if(wave<4||n>=(wave>=9?2:1))return false;if(roninW!=wave&&wave==4)return roninW=wave,true;return Math.random()<(wave>=9?.13:.09)}
let roninW=0,roninMet=false;
/* Bone Breaker: slow, tough and heavy. One at a time from wave 6. Story maps can place him with spawnDog("breaker",{x,y}) */
function breakerDue(){if(wave<6||dogs.some(d=>d.type=="breaker"&&!d.dead))return false;if(breakerW!=wave&&wave==6)return breakerW=wave,true;return Math.random()<.07}
let breakerW=0,breakerMet=false;
function spawnDog(type,at){
  if(!type&&roninDue())type="ronin";if(!type&&breakerDue())type="breaker";if(!type&&poodleDue())type="poodle";if(!type){const r=Math.random();type=wave>=6&&r<.12?"ghost":wave>=3&&r<.28?"brute":r<.45?"pup":"dog"}
  // appear in a ring around the cats, never on top of one
  const live=cats.filter(k=>!k.down),o=live.length?pick(live):{x:WW/2,y:WH/2};let x=0,y=0;for(let n=0;n<24;n++){const a=rnd(0,TAU),r=rnd(330,540);x=clamp(o.x+Math.cos(a)*r,AX0,AX1);y=clamp(o.y+Math.sin(a)*r*.8,AY0,AY1);if(live.every(k=>Math.hypot(k.x-x,k.y-y)>240))break}
  if(at){x=at.x;y=at.y}
  const T={pup:{hp:1,sp:118,sc:1.05,sh:"pup",r:15},dog:{hp:2,sp:78,sc:1.4,sh:"dog",r:21},brute:{hp:6,sp:52,sc:1.8,sh:"brute",r:30},ghost:{hp:3,sp:88,sc:1.4,sh:"ghost",r:21},boss:{hp:34,sp:42,sc:3.0,sh:"boss",r:58},ronin:{hp:5,sp:175,sc:1.72,sh:"ronin",r:23},breaker:{hp:10,sp:66,sc:1.95,sh:"breaker",r:28},poodle:{hp:16,sp:150,sc:1.8,sh:"poodle",r:23},maw:{hp:40,sp:62,sc:2.2,sh:"maw",r:42},puppet:{hp:1,sp:105,sc:1.55,sh:"poodleT",r:20}}[type];
  dogs.push({type,el:(wave>=7&&type!="boss"&&type!="ghost"&&type!="ronin"&&type!="breaker"&&type!="poodle"&&type!="puppet"&&type!="maw"&&Math.random()<.22),ai:{st:"chase",cd:rnd(1,2.2)},x,y,vx:0,vy:0,fx:0,fy:1,max:T.hp,hp:T.hp,spd:T.sp+wave*2,sc:T.sc,sh:T.sh,r:T.r,flash:0,anim:rnd(0,6),stun:0,sp:0,fire:0,spawn:.45,dashT:rnd(2,4)});
  if(type=="breaker"&&!breakerMet){breakerMet=true;callouts.push({s:"BONE BREAKER",sub:"Dodge the big smash, then hit him while his sword is stuck!",col:"#ff9a4a",t:2.8,m:2.8,o:Math.min(2,callouts.length)})}
  if(type=="poodle")pdMeet();
  if(type=="ronin"&&!roninMet){roninMet=true;callouts.push({s:"BLIND RONIN",sub:"He hears every step. Strike after his third dash!",col:"#ff6b6b",t:2.6,m:2.6,o:Math.min(2,callouts.length)})}
  fxSpr(15,x,y-20,150,.45,{grow:.8});burst(x,y,"#b04aff",12,160,{life:.5,glow:true});ring(x,y,60,"#b04aff",.3,4);
}
function dashCat(k,inp){
  if(k.dashCd>0||k.down){k.dashBuf=.16;return}k.dashBuf=0;let dx=inp.x,dy=inp.y;if(!dx&&!dy){dx=k.fx;dy=k.fy}const m=Math.hypot(dx,dy)||1;k.dx=dx/m;k.dy=dy/m;k.dash=.2;k.dA=.34;k.dashCd=.6;k.dashSet=new Set();k.charging=false;k.chg=0;k.hv=0;pulse(k.x,k.y,240,PC[k.c].glow,.2);k.inv=Math.max(k.inv,.22);SFX.dash();k.sq=.7;fxSpr(13,k.x-k.dx*26,k.y-6,92,.34,{vx:-k.dx*46,vy:-10,fl:k.dx<0?-1:1,grow:.55});endSwing(k);gust(k.x,k.y-20,170,k.dx*420,k.dy*420);kick(k.dx,k.dy,.9);
  burst(k.x,k.y+8,"#f3e2b8",10,120,{life:.4,size:6});if(typeof AILMENTS!=="undefined")AILMENTS.onDodge(k);
}
const STY=[{n:"FLAME STYLE",f:["Ember Swipe","Tiger Blaze","Wildfire Pounce"]},{n:"WATER STYLE",f:["River Cut","Whirling Tide","Endless Rain"]},{n:"MOON STYLE",f:["New Moon","Midnight Prowl","Moonlit Fang"]},{n:"STORM STYLE",f:["Spark Step","Static Cage","Nine-Tail Thunder"]}];
let waves=[],fxs=[],pulses=[],callouts=[],dim=0,storm=0,stormT=3;
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
Object.assign(SFX,{slash:n=>{noise(.12,.08,2600+n*700);tone(1000+n*250,.1,"sawtooth",.025,-600)},parry:()=>{tone(2200,.07,"square",.05);tone(3300,.14,"triangle",.04);noise(.06,.07,6000)},rush:()=>{noise(.4,.12,1600);tone(180,.35,"sawtooth",.06,1000);tone(90,.4,"square",.05,-30)},charge:()=>tone(260,.5,"sine",.035,600),thunder:()=>{noise(.9,.16,140);tone(55,.9,"sawtooth",.08,-20);setTimeout(()=>noise(.5,.08,300),180)}});
function aimAngle(k,rng=240){const i=k.inp||{x:0,y:0,ax:0,ay:0};let dx=k.fx,dy=k.fy,man=false;
  if(Math.hypot(i.ax,i.ay)>.35){dx=i.ax;dy=i.ay;man=true}else if(Math.hypot(i.x,i.y)>.2){dx=i.x;dy=i.y}
  const L=lockOf(k);if(L)return Math.atan2(L.y-k.y,L.x-k.x);
  let a=Math.atan2(dy,dx);
  if(!man){let bd=rng,bt=null;for(const d of dogs){if(d.spawn>0)continue;const q=dist(k,d);if(q<bd&&(q<110||Math.abs(angDiff(Math.atan2(d.y-k.y,d.x-k.x),a))<.9)){bd=q;bt=d}}if(bt)a=Math.atan2(bt.y-k.y,bt.x-k.x)}
  return a}
function mkBolt(a,b,col="#9ff0ff",w=5,t=.22,br=1){
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,n=Math.max(4,Math.floor(len/26)),nx=-dy/len,ny=dx/len,pts=[];
  for(let i=0;i<=n;i++){const q=i/n,j=(i==0||i==n)?0:rnd(-1,1)*Math.min(28,len*.14+8);pts.push({x:lerp(a.x,b.x,q)+nx*j,y:lerp(a.y,b.y,q)+ny*j})}
  const o={pts,col,w,t,m:t,br:[]};
  for(let k=0;k<br;k++){const i=1+Math.floor(Math.random()*(n-1)),p=pts[i],ang=Math.atan2(dy,dx)+rnd(-1,1)*1.1,L=rnd(40,100);o.br.push([p,{x:p.x+Math.cos(ang)*L+rnd(-10,10),y:p.y+Math.sin(ang)*L+rnd(-10,10)}])}
  bolts.push(o)}
function drawBolt(b){const a=Math.min(1,b.t/b.m*1.6)*(Math.random()<.18?.45:1);g.save();g.globalCompositeOperation="lighter";g.lineJoin="round";g.lineCap="round";
  const path=(pts)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y))};
  g.globalAlpha=a*.35;g.strokeStyle=b.col;g.lineWidth=b.w*3.2;path(b.pts);g.stroke();
  g.globalAlpha=a;g.lineWidth=b.w;path(b.pts);g.stroke();g.strokeStyle="#fff";g.lineWidth=b.w*.4;path(b.pts);g.stroke();
  g.strokeStyle=b.col;g.lineWidth=b.w*.45;g.globalAlpha=a*.8;for(const s of b.br){path(s);g.stroke()}g.restore()}
function cutFx(x,y,ang,sc=1,col="#fff"){if(sc>1)fxSpr(4,x,y-14,120*sc,.26,{rot:ang+.6,grow:.35})}
function pulse(x,y,r,col,t=.25,a=1){pulses.push({x,y,r,col,t,m:t,a})}
function fireWaves(k,a,type,dmg,spd,life,force){
  const ds=type=="triple"?[-.4,0,.4]:[0];
  for(const da of ds){const aa=a+da;waves.push({o:k,x:k.x+Math.cos(aa)*34,y:k.y-6+Math.sin(aa)*26,vx:Math.cos(aa)*spd,vy:Math.sin(aa)*spd,a:aa,type,dmg:type=="giant"?Math.max(dmg,3):dmg,sz:(type=="giant"?1.8:1)*(force||1),t:0,life,hits:new Set(),b:0,tr:[]})}}
/* ---------- lock on: face and strike one demon until it falls, then move to the next ---------- */
function lockOf(k){return k.lk?dogs.find(d=>d.id==k.lk):null}
function lockNear(k,R,ang,from=k){let b=null,bs=1e9;for(const d of dogs){if(d.spawn>0||d===from||dist(k,d)>R)continue;const q=dist(from,d),off=ang==null?0:Math.abs(angDiff(Math.atan2(d.y-from.y,d.x-from.x),ang));if(from!==k&&off>1)continue;const s=q*(1+off*.6);if(s<bs){bs=s;b=d}}if(b&&!b.id)b.id=nid++;return b}
function lockStep(k,inp){
  if(inp.kp){if(k.lk)k.lk=0;else{const d=lockNear(k,700,Math.atan2(k.fy,k.fx));k.lk=d?d.id:0}tone(k.lk?880:360,.06,"triangle",.05,k.lk?220:-80)}
  if(!k.lk)return;let d=lockOf(k);if(!d||dist(k,d)>860){d=lockNear(k,560);k.lk=d?d.id:0;if(!d)return}
  const m=Math.hypot(inp.ax,inp.ay);if(m>.6&&!k.flk){k.flk=true;const n=lockNear(k,860,Math.atan2(inp.ay,inp.ax),d);if(n){k.lk=n.id;tone(980,.05,"triangle",.04,120)}}else if(m<.35)k.flk=false}
function lockFace(k){if(k.atk>0||k.sprint||k.dash>0)return;const d=lockOf(k);if(!d)return;const q=dist(k,d);if(q>4){k.fx=(d.x-k.x)/q;k.fy=(d.y-k.y)/q}}
function drawLocks(){for(const k of cats){const d=!k.down&&mineCat(k)&&lockOf(k);if(d)tgGem(d,1)}}
/* ---------- asking for a swing: "" light, "h" heavy, "s" the spin, which costs sprint energy. True when it starts now. ---------- */
const SPINCOST=.3;
function swingAsk(k,kind){
  if(kind=="s"&&(k.tired||(k.sta==null?1:k.sta)<SPINCOST*(1-.25*bo(k,"breath")))){if(NET.role!="client")floatText(k.x,k.y-60,"winded","#ffd1dc");return false}
  if(k.atk>.07&&k.dash<=0){/* mashing Attack does not wipe out a Heavy already waiting its turn */if(!(k.atkBuf>0&&k.bufK=="h"&&!kind))k.bufK=kind;k.atkBuf=.25;return false}startSlash(k,!kind&&k.atkBuf>0&&k.bufK=="h"?"h":kind);return true}
/* a tap is one strong cut. Held (from level 2) it charges the rush, which only the host starts. */
function heavyStep(k,inp,dt){
  if(inp.hp){if(k.lv<2||!inp.h){k.hv=0;return swingAsk(k,"h")}k.hv=.001;return false}
  if(!(k.hv>0)||k.charging)return false;if(!inp.h){k.hv=0;return swingAsk(k,"h")}
  k.hv+=dt;if(k.hv>.2&&k.atk<=0&&k.dash<=0){k.hv=0;if(NET.role!="client"){k.charging=true;k.chg=0;SFX.charge()}}return false}
function startSlash(k,kind=""){
  const heavy=kind=="h",spin=kind=="s";k.upp=heavy&&k.cm>0;/* Heavy right after a light slash is the launcher, see moves.js */
  const type=k.pw&&k.pwc>0?k.pw:null,a=aimAngle(k),n=spin?2:heavy?0:k.lv>=1?k.cm%3:0,dur=heavy?.44:n==2?.36:.24,sgn=n==1?-1:1;
  k.dash=0;k.charging=false;k.chg=0;k.hv=0;k.atk=dur;k.atkM=dur;k.atkA=a;k.atkN=n;k.atkS=sgn;k.hitSet=new Set();k.atkT=type;k.atkD=(type=="giant"?(heavy?4:3):heavy?2:n==2&&!spin?2:1)+(heavy||n==2?bo(k,"edge"):0);k.atkK=heavy?640:n==2?560:400;
  k.lastA=n==2?a+sgn*-.9:a+sgn*-1.45;k.swTr=[];k.cm=kind?0:k.cm+1;k.cmT=.6;k.atkBuf=0;if(spin)k.sta=Math.max(0,(k.sta==null?1:k.sta)-SPINCOST*(1-.25*bo(k,"breath")));k.atkR=(type=="giant"?1.75:1)*(1+.14*bo(k,"reach"))*(k.bl==5?1.25:1)*(n==2?92:heavy?100:82);
  let near=1e9;for(const d of dogs){if(d.spawn>0||d.dead||STORY.on&&apart(k,d))continue;const q=dist(k,d);if(q<near&&Math.abs(angDiff(Math.atan2(d.y-k.y,d.x-k.x),a))<.5)near=q}
  /* he lunges only at a demon he can reach. With nobody there he plants his feet, or keeps the pace he was moving at */const v0=Math.hypot(k.vx,k.vy),sp=near<270?clamp((near-52)*5.4,160,900)*(spin?.35:1):v0>130?Math.min(v0,320):80;endSwing(k);gust(k.x+Math.cos(a)*50,k.y-20+Math.sin(a)*40,190,Math.cos(a+sgn*.9)*340,Math.sin(a+sgn*.9)*300);kick(Math.cos(a),Math.sin(a),n==2?.8:heavy?1.1:.4);
  {const w=(heavy?54:n==2?46:38)*(type=="giant"?1.5:1)*(k.lv?1:.62);k.sw={k:"sw",x:k.x,y:k.y-16,a0:k.lastA,a1:k.lastA,R:k.atkR+w*.3,w,st:type=="fire"?0:styOf(k),sd:rnd(0,6),t:.13,m:.13,live:true,own:!!wearAn(k.c,k.cos)};k.swL=k.sw;fxs.push(k.sw)}
  k.vx=Math.cos(a)*sp;k.vy=Math.sin(a)*sp;k.fx=Math.cos(a);k.fy=Math.sin(a);k.sq=.8;k.sqv=0;
  SFX.slash(heavy?2:n);pulse(k.x,k.y,260,PC[k.c].glow,.2,.8);
  if(type){k.pwc--;fireWaves(k,a,type,1,720,.6);if(k.pwc<=0)k.pw=null}
  else if(n==2&&!spin&&k.lv>=4)fireWaves(k,a,null,1,700,.5);
}
function endSwing(k){if(k.sw){const f=k.sw;f.live=false;f.t=f.m=Math.abs(f.a1-f.a0)>1.2?SWOUT:.1;k.sw=null}}
function swingStep(k,dt){
  const p=1-k.atk/k.atkM,e=1-Math.pow(1-p,3),n=k.atkN,s=k.atkS,a0=k.atkA,col=PC[k.c];
  const ang=n==2?a0+s*(-.9+TAU*e):a0+s*(-1.45+2.9*e);k.swA=ang;
  k.swTr.push(ang);if(k.swTr.length>5)k.swTr.shift();
  if(k.sw){const f=k.sw;f.x=k.x;f.y=k.y-16-(k.z||0);f.a1=ang;f.t=f.m;if(Math.abs(f.a1-f.a0)>4.4)f.a0=f.a1-Math.sign(f.a1-f.a0)*4.4;if(k.atk<=dt)endSwing(k)}
  hitProps(k.x,k.y,k.atkR,a0,STC[styOf(k)].l,k.hitSet);
  k.lastA=ang;
  const tx=k.x+Math.cos(ang)*k.atkR,ty=k.y-14+Math.sin(ang)*k.atkR*.8;
  if(k.bl){const C=STC[4+k.bl];P({x:tx,y:ty,vx:rnd(-70,70),vy:rnd(-110,-10),life:.5,size:rnd(3,7),col:pick([C.m,C.l]),glow:true,shape:k.bl==5||k.bl==3?"star":"c"})}else if(k.lv<1){}else if(k.c==0){P({x:tx,y:ty,vx:rnd(-40,40),vy:rnd(-110,-30),life:.5,size:rnd(3,7),col:pick(["#ff8a1f","#ffd24a","#ff4a1f"]),glow:true});}
  else if(k.c==1){P({x:tx,y:ty,vx:rnd(-90,90),vy:rnd(-140,-20),grav:500,life:.5,size:rnd(3,5),col:"#8fd8ff",glow:true});if(Math.random()<.4)ring(tx,ty,26,"#8fd8ff",.25,3)}
  else if(k.c==2){P({x:tx,y:ty,vx:rnd(-60,60),vy:rnd(-60,60),life:.5,size:rnd(4,9),col:k.sw?STC[k.sw.st].l:"#c9a0ff",glow:true,shape:"star"})}
  else{if(Math.random()<.35)mkBolt({x:tx,y:ty},{x:tx+rnd(-70,70),y:ty+rnd(-70,70)},"#ffe35a",3,.12,0)}
  if(p>.1)for(const d of dogs){if(d.spawn>0||k.hitSet.has(d))continue;const q=dist(k,d);if(q<k.atkR+d.r*.8){
      if(n==2||Math.abs(angDiff(Math.atan2(d.y-k.y,d.x-k.x),ang))<1.1){k.hitSet.add(d);const dx=(d.x-k.x)/(q||1),dy=(d.y-k.y)/(q||1);slashHit(k,d,{type:k.atkT,dmg:k.atkD,dx,dy,kb:k.atkK||400})}}}
}
function startRush(k,ch){
  const a=aimAngle(k,420),D=180+440*ch,T=.14+.12*ch,type=k.pw&&k.pwc>0?k.pw:null;
  if(type){k.pwc--;if(k.pwc<=0)k.pw=null}
  k.rush={x0:k.x,y0:k.y,px:k.x,py:k.y,ux:Math.cos(a),uy:Math.sin(a),D,T,t:0,set:new Set(),a,ch,type};k.atk=0;k.dash=0;k.fx=Math.cos(a);k.fy=Math.sin(a);k.inv=Math.max(k.inv,T+.3);
  endSwing(k);k.rush.rib={k:"rib",x1:k.x,y1:k.y-14,x2:k.x,y2:k.y-14,w:46+ch*50,st:styOf(k),sd:rnd(0,6),t:.42,m:.42};fxs.push(k.rush.rib);kick(Math.cos(a),Math.sin(a),2+ch*2);dim=1;addShake(5+ch*7);zoom=Math.max(zoom,.03);SFX.rush();pulse(k.x,k.y,420,PC[k.c].glow,.35);
  const st=STY[k.c],tier=ch<.5?0:ch<.99?1:2;callouts.push({s:st.f[tier],sub:st.n,col:PC[k.c].col,t:1.5,m:1.5,o:Math.min(2,callouts.length)});
  if(ch>.6)fxs.push({k:"screen",a:a+rnd(-.3,.3),ox:rnd(-120,120),oy:rnd(-80,80),col:PC[k.c].glow,t:.28,m:.28});
  burst(k.x,k.y,PC[k.c].glow,16,320,{glow:true,life:.4});
}
function rushStep(k,dt){
  const r=k.rush,col=PC[k.c];r.t+=dt;k.inv=Math.max(k.inv,.1);
  const p=Math.min(1,r.t/r.T),e=1-Math.pow(1-p,2.2),nx=clamp(r.x0+r.ux*r.D*e,AX0,AX1),ny=clamp(r.y0+r.uy*r.D*e,AY0,AY1);
  const sx=nx-r.px,sy=ny-r.py,sl=sx*sx+sy*sy||1;
  for(const d of dogs){if(d.spawn>0||r.set.has(d))continue;let t=clamp(((d.x-r.px)*sx+(d.y-r.py)*sy)/sl,0,1);const qx=r.px+sx*t,qy=r.py+sy*t;
    if(Math.hypot(d.x-qx,d.y-qy)<d.r+46){r.set.add(d);slashHit(k,d,{type:r.type,dmg:(r.type=="giant"?4:2)+(r.ch>.99?1:0),dx:r.ux,dy:r.uy,kb:560})}}
  r.rib.x2=nx;r.rib.y2=ny-14;r.rib.t=r.rib.m;hitProps(nx,ny,50,r.a,STC[styOf(k)].l,r.set);gust(nx,ny-20,190,r.ux*300,r.uy*300,260);
  if(k.c==3&&Math.hypot(sx,sy)>2)mkBolt({x:r.px,y:r.py-14},{x:nx,y:ny-14},col.glow,5,.2,2);r.gT=(r.gT||0)-dt;if(r.gT<=0){r.gT=.03;ghost(k,.75,.36)}
  P({x:nx,y:ny-14,vx:rnd(-80,80),vy:rnd(-80,80),life:.3,size:5,col:"#fff",glow:true});
  r.px=nx;r.py=ny;k.x=nx;k.y=ny;k.swA=r.a+.05;
  if(p>=1){k.rush=null;k.vx=r.ux*260;k.vy=r.uy*260;
    gash((r.x0+nx)/2,(r.y0+ny)/2,r.a,Math.hypot(nx-r.x0,ny-r.y0),STC[styOf(k)].d);
    fireWaves(k,r.a,r.type,2,900,.55,r.ch>.99?1.5:1.1);
    ring(nx,ny,r.ch>.99?220:120,col.glow,.4,9);pulse(nx,ny,360,col.glow,.3);addShake(6);
    if(r.ch>.99){stunNear(nx,ny,170,.9);floatText(nx,ny-70,"FINAL FORM!","#fff6a0",true);stop(.09);impactFrame()}}
}
function parry(k,d){k.inv=.35;d.stun=1;const q=dist(k,d)||1;d.vx+=(d.x-k.x)/q*700;d.vy+=(d.y-k.y)/q*700;SFX.parry();stop(.07);addShake(6);
  const mx=(k.x+d.x)/2,my=(k.y+d.y)/2-14;ring(mx,my,90,"#fff",.25,6);for(let i=0;i<12;i++)P({x:mx,y:my,vx:rnd(-340,340),vy:rnd(-340,340),life:.3,size:rnd(2,4),col:"#fff",glow:true});
  mkBolt({x:mx-46,y:my+rnd(-20,20)},{x:mx+46,y:my+rnd(-20,20)},"#fff",5,.15,1);pulse(mx,my,240,"#fff",.2);floatText(k.x,k.y-70,"PARRY!","#fff",true);score+=10}
function slashHit(k,d,s){
  dmgDog(d,s.dmg,k,s.dx*s.kb,s.dy*s.kb,s.src||"sword");const HC=STC[styOf(k)];kick(s.dx,s.dy,.5);
  fxs.push({k:"star",x:d.x-s.dx*d.r*.5,y:d.y-16-s.dy*d.r*.5,a:rnd(0,1),r:30+d.r*.7,col:HC.l,st:styOf(k),t:.2,m:.2});{const a=Math.atan2(s.dy,s.dx);for(let i=0;i<7;i++){const q=a+rnd(-.6,.6),v=rnd(260,640);P({x:d.x,y:d.y-16,vx:Math.cos(q)*v,vy:Math.sin(q)*v-60,life:rnd(.15,.36),size:rnd(2,4.5),col:pick([HC.l,HC.m,"#fff"]),glow:true})}}
  cutFx(d.x,d.y,Math.atan2(s.dy,s.dx),.7,PC[k.c].glow);pulse(d.x,d.y,150,PC[k.c].glow,.15);
  const type=s.type;if(k.bl&&!d.dead)bladeHit(k,d);
  if(type=="ice"&&!d.dead){d.cold=2.2;d.stun=Math.max(d.stun||0,d.type=="boss"?.35:1.3);burst(d.x,d.y-14,"#d8f6ff",10,190,{glow:true,life:.5});ring(d.x,d.y,54,"#8fe6ff",.3,5)}
  if(type=="vamp"&&d.dead){k.sip=(k.sip||0)+1;burst(d.x,d.y-20,"#ff7fa8",8,150,{glow:true,life:.6});if(k.sip>=3&&k.hp<k.mhp){k.sip=0;k.hp=Math.min(k.mhp,k.hp+1);floatText(k.x,k.y-60,"+1 HEART","#ff6b81",true);ring(k.x,k.y,90,"#ff7fa8",.4,6);SFX.pick()}}
  if(type=="fire")d.fire=2.2;
  if(type=="bomb")explode(d.x,d.y,k);
  if(type=="shock"){let from=d,n=0;const used=new Set([d]);while(n<3){let best=null,bd=200;for(const o of dogs){if(used.has(o)||o.spawn>0||o.dead)continue;const dd=dist(from,o);if(dd<bd){bd=dd;best=o}}if(!best)break;used.add(best);mkBolt({x:from.x,y:from.y-14},{x:best.x,y:best.y-14},"#9ff0ff",6,.28,2);dmgDog(best,1,k,0,0,"shock");from=best;n++}
    if(n)SFX.zap();ring(d.x,d.y,70,"#7fe6ff",.25,4)}
}
/* the storm over the arena roof. It is only weather, so it never shakes the screen, and the story has no such roof */
function thunder(){if(typeof STORY!="undefined"&&STORY.on)return;storm=1;const x=rnd(HOLE.x+80,HOLE.x+HOLE.w-80);mkBolt({x,y:HOLE.y},{x:x+rnd(-60,60),y:HOLE.y+HOLE.h-46},"#cfe6ff",5,.35,3);SFX.thunder();for(const px of [560,820,1080])pulse(px,AY0+20,420,"#9fb8ff",.3)}
let eps=[],zones=[];
const MV={ronin:["iai","flash"],breaker:["cleave","smash","charge"],pup:["claw","rake","pounce"],dog:["claw","rake","pounce","howl"],brute:["claw","slam","charge"],ghost:["claw","rake","blink","fan","phase"],boss:["claw","slam","fan","rain","summon","charge"]};
const AT={cleave:{w:.82,a:.16,r:.7},smash:{w:.95,a:.1,r:1.4},iai:{w:.32,a:.1,r:.26},iai2:{w:.17,a:.1,r:.45},flash:{w:.46,a:.2,r:1.05},claw:{w:.46,a:.14,r:.45},rake:{w:.56,a:.16,r:.5},pounce:{w:.55,a:.3,r:.6},charge:{w:.85,a:.6,r:.8},slam:{w:.8,a:.1,r:.7},fan:{w:.6,a:.1,r:.5},blink:{w:.32,a:.05,r:.05},rain:{w:.9,a:.1,r:.9},summon:{w:.9,a:.1,r:.8},howl:{w:.45,a:.55,r:.35},phase:{w:.5,a:.42,r:.5}};
let shocks=[],cracks=[];
function trail(d,a=.4){(d.trail||(d.trail=[])).push({x:d.x,y:d.y-(d.z||0),fx:d.fx,fy:d.fy,fr:1+Math.floor(d.anim*.8)%6,t:.22,a})}
function clawMarks(x,y,a,col,L=70){fxSpr(14,x+Math.cos(a)*18,y+Math.sin(a)*14,L*1.9,.42,{rot:a+.9,grow:.12})}
function aiReset(d,cd){d.ai={st:"chase",cd:cd==null?rnd(.6,1.6):cd}}
function chooseAtk(d,q){
  if(isPd(d))return pdChoose(d,q);
  const mv=(d.el&&!MV[d.type].includes("fan"))?MV[d.type].concat("fan"):MV[d.type],o=[];
  for(const m of mv){
    if(m=="iai"&&q<d.r+84)o.push(m,m);
    else if(m=="cleave"&&q<d.r+92)o.push(m,m);
    else if(m=="smash"&&q<185)o.push(m);
    else if(m=="flash"&&q>100&&q<460)o.push(m);
    else if(m=="claw"&&q<d.r+70)o.push("claw","claw");
    else if(m=="rake"&&q<d.r+92&&foeSheet(d.sh,"claw"))o.push("rake","rake");
    else if((m=="pounce"||m=="charge"||m=="phase")&&q>130&&q<400)o.push(m);
    else if(m=="howl"&&!(d.frenzy>0)&&dogs.filter(z=>z!==d&&!z.dead&&dist(z,d)<340).length>=2)o.push(m);
    else if(m=="slam"&&q<(d.type=="boss"?300:200))o.push(m,m);
    else if(m=="fan"&&q>170&&q<560)o.push(m);
    else if(m=="blink"&&q>110)o.push(m);
    else if(m=="rain"||m=="summon"&&dogs.length<14)o.push(m)}
  return o.length?pick(o):null}
function startAtk(d,type,t){
  const A=AT[type],sp=1/(1+Math.min(.5,wave*.02));
  d.ai={st:"wind",type,t:0,w:A.w*sp*(d.type=="boss"?.85:1),a:A.a,r:A.r,fired:false,hit:new Set(),a0:Math.atan2(t.y-d.y,t.x-d.x),tx:t.x,ty:t.y};
  d.vx*=.2;d.vy*=.2;d.tele=type;if(isPd(d))pdStart(d,type);
  if(type=="smash"){const a=d.ai.a0;d.fx=Math.cos(a);d.fy=Math.sin(a);zones.push({x:d.x+d.fx*82,y:d.y+d.fy*66,r:92,t:d.ai.w,m:d.ai.w,dmg:1,o:d,slam:true})}
  if(type=="slam"){const R=d.type=="boss"?230:140;d.ai.R=R;}
  if(type=="rain"){d.ai.zs=[];for(const k of cats.filter(c=>!c.down)){zones.push({x:k.x,y:k.y,r:78,t:d.ai.w+.15,m:d.ai.w+.15,dmg:1,o:d,rain:true});}
    for(let i=0;i<4;i++){const z={x:rnd(AX0+60,AX1-60),y:rnd(AY0+40,AY1-40),r:78,t:d.ai.w+.15+i*.12,m:d.ai.w+.15+i*.12,dmg:1,o:d,rain:true};zones.push(z)}}
  if(type=="slam")zones.push({x:d.x,y:d.y,r:d.ai.R,t:d.ai.w,m:d.ai.w,dmg:1,o:d,slam:true});
  tone(120+Math.random()*40,.2,"sawtooth",.04,80)}
/* Bone Breaker's blows send a cat flying; a parried or shielded one does not */
function heavy(k){if(k.hurt>.3){k.vx*=1.7;k.vy*=1.7}}
function foeHit(k,d,fromX,fromY){
  if(k.inv>0||k.down)return false;
  if(k.atk>0&&d&&k.lv>=3){parry(k,d);d.ai&&aiReset(d,1.4);return true}
  hurtCat(k,d||{x:fromX,y:fromY,vx:0,vy:0,stun:0});return true}
function enemyAct(d,t,dt){
  if(isPd(d))return pdAct(d,t,dt);
  const ai=d.ai;ai.t+=dt;const q=dist(d,t)||1;
  if(ai.st=="wind"){
    if(ai.type!="slam"&&ai.type!="smash"&&ai.type!="rain"&&ai.type!="summon"&&ai.t<ai.w*.6){ai.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0)}
    d.vx*=Math.pow(.01,dt);d.vy*=Math.pow(.01,dt);
    if(ai.type=="blink")d.ghostA=1-ai.t/ai.w;
    if(Math.random()<dt*20)P({x:d.x+rnd(-d.r,d.r),y:d.y-d.r,vy:-50,life:.3,size:4,col:"#ff4a5a",glow:true});
    if(ai.t>=ai.w){ai.st="act";ai.t=0;ai.fired=false}
  }
  if(ai.st=="act"){
    if(!ai.fired){ai.fired=true;const ty=ai.type,a=ai.a0;
      if(ty=="claw"){if(d.sh=="brute"||d.sh=="boss")clawMarks(d.x+Math.cos(a)*(d.r+34),d.y-14+Math.sin(a)*(d.r+26),a,"#ff4a5a",d.r*2.6);else fxSpr(7,d.x+Math.cos(a)*(d.r+20),d.y-18+Math.sin(a)*(d.r+12),d.r*2.6,.16,{grow:.4});pulse(d.x+Math.cos(a)*50,d.y+Math.sin(a)*40,160,"#ff5a5a",.18);tone(220,.1,"sawtooth",.05,-120);noise(.1,.05,1500);d.vx=Math.cos(a)*220;d.vy=Math.sin(a)*220;
        for(const k of cats){if(k.down)continue;const qq=dist(k,d);if(qq<d.r+66&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<1.05&&!ai.hit.has(k)){ai.hit.add(k);if(foeHit(k,d))break}}}
      else if(ty=="iai"||ty=="iai2"){tone(ty=="iai"?980:1240,.07,"triangle",.05,-500);noise(.08,.06,3800);d.vx=Math.cos(a)*330;d.vy=Math.sin(a)*330;pulse(d.x+Math.cos(a)*50,d.y+Math.sin(a)*40,150,"#dfe9ff",.14);
        for(const k of cats){if(k.down)continue;const qq=dist(k,d);if(qq<d.r+78&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<1.15&&!ai.hit.has(k)){ai.hit.add(k);if(foeHit(k,d))break}}if(d.ai!==ai)return}
      else if(ty=="cleave"){tone(150,.22,"sawtooth",.06,-90);noise(.2,.09,700);addShake(5);d.vx=Math.cos(a)*250;d.vy=Math.sin(a)*250;pulse(d.x+Math.cos(a)*60,d.y+Math.sin(a)*46,210,"#ffb070",.18);gust(d.x+Math.cos(a)*50,d.y+Math.sin(a)*40,200,Math.cos(a)*300,Math.sin(a)*300);
        for(const k of cats){if(k.down)continue;const qq=dist(k,d);if(qq<d.r+100&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<1.25&&!ai.hit.has(k)){ai.hit.add(k);if(foeHit(k,d)){heavy(k);break}}}if(d.ai!==ai)return}
      else if(ty=="smash")floatText(d.x,d.y-122,"stuck!","#ffd9a0");
      else if(ty=="rake"){clawMarks(d.x+Math.cos(a)*(d.r+30),d.y-8+Math.sin(a)*(d.r+20),a,"#ff4a5a",d.r*2.4);fxSpr(13,d.x+Math.cos(a)*(d.r+34),d.y+4+Math.sin(a)*(d.r+18),d.r*3,.36,{grow:.5,fl:Math.cos(a)<0?-1:1});pulse(d.x+Math.cos(a)*50,d.y+Math.sin(a)*40,170,"#c04aff",.18);tone(150,.16,"sawtooth",.05,-80);noise(.14,.07,900);addShake(3);d.vx=Math.cos(a)*300;d.vy=Math.sin(a)*300;d.sq=.5;
        for(const k of cats){if(k.down)continue;const qq=dist(k,d);if(qq<d.r+84&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<1.15&&!ai.hit.has(k)){ai.hit.add(k);if(foeHit(k,d))break}}}
      else if(ty=="pounce"||ty=="charge"||ty=="phase"||ty=="flash"){d.pv=ty=="flash"?1080:ty=="charge"?560:ty=="phase"?760:660;SFX.dash();pulse(d.x,d.y,200,ty=="phase"?"#b04aff":ty=="flash"?"#dfe9ff":"#ff5a5a",.2);burst(d.x,d.y+10,"#e8d6aa",10,200,{life:.4,size:6});if(ty=="phase")d.ghostA=.35}
      else if(ty=="howl"){floatText(d.x,d.y-d.r*2.4,"HOWL!","#ff7a8a",true);tone(300,.5,"sawtooth",.05,260);tone(450,.55,"triangle",.04,200);addShake(4);for(let i=0;i<3;i++)rings.push({x:d.x,y:d.y-10,r:6,max:340,col:i%2?"#ff3a4a":"#c04aff",t:.45+i*.15,m:.45+i*.15,w:8});
        for(const o of dogs)if(!o.dead&&dist(o,d)<340){o.frenzy=6;o.flash=.1;if(o.ai.st=="chase")o.ai.cd=Math.min(o.ai.cd,.4)}}
      else if(ty=="slam"){}
      else if(ty=="fan"){const n=d.type=="boss"?9:d.el?5:3,sp=d.type=="boss"?1.9:.85;for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*(sp/(n-1||1))*(n>1?1:0);eps.push({x:d.x+Math.cos(aa)*d.r,y:d.y-10+Math.sin(aa)*d.r,vx:Math.cos(aa)*300,vy:Math.sin(aa)*300,t:0,life:3.2,r:13,col:"#c04aff",o:d})}SFX.zap();ring(d.x,d.y,70,"#c04aff",.25,4)}
      else if(ty=="blink"){burst(d.x,d.y,"#b04aff",16,260,{glow:true,life:.4});const tt=cats.filter(c=>!c.down);const k=tt.length?pick(tt):t,ang=rnd(0,TAU);d.x=clamp(k.x+Math.cos(ang)*84,AX0,AX1);d.y=clamp(k.y+Math.sin(ang)*84,AY0,AY1);d.ghostA=0;burst(d.x,d.y,"#b04aff",16,260,{glow:true,life:.4});ring(d.x,d.y,90,"#b04aff",.25,4);
        startAtk(d,"claw",k);d.ai.w=.3;return}
      else if(ty=="rain"){SFX.thunder();addShake(3)}
      else if(ty=="summon"){for(let i=0;i<2;i++){const n=dogs.length;spawnDog("pup");const p=dogs[dogs.length-1];p.x=d.x+rnd(-70,70);p.y=d.y+rnd(-50,50)}ring(d.x,d.y,150,"#b04aff",.4,8);floatText(d.x,d.y-d.r*2.4,"SUMMON!","#e0a0ff",true)}
    }
    if(ai.type=="pounce"||ai.type=="charge"||ai.type=="phase"||ai.type=="flash"){d.vx=Math.cos(ai.a0)*d.pv;d.vy=Math.sin(ai.a0)*d.pv;P({x:d.x,y:d.y,life:.3,size:d.r*(ai.type=="flash"?.22:1.2),col:ai.type=="phase"?"#b04aff":ai.type=="flash"?"#dfe9ff":"#ff3a4a",glow:true,drag:1});d.trT=(d.trT||0)-dt;if(d.trT<=0){d.trT=.035;trail(d,ai.type=="phase"?.6:.4)}
      if(ai.type=="pounce")d.z=Math.sin(Math.PI*Math.min(1,ai.t/ai.a))*(d.type=="pup"?40:62);
      if(ai.type=="charge"){d.ckT=(d.ckT||0)-dt;if(d.ckT<=0){d.ckT=.05;cracks.push({x:d.x,y:d.y+8,a:ai.a0+rnd(-.5,.5),L:rnd(16,34),t:2.4,m:2.4});P({x:d.x,y:d.y+6,vx:rnd(-120,120),vy:rnd(-200,-80),grav:800,life:.6,size:rnd(4,7),col:pick(["#7a5a3a","#a07850","#ff7a3a"])})}}
      for(const k of cats){if(k.down||ai.hit.has(k))continue;if(dist(k,d)<d.r+20){ai.hit.add(k);if(foeHit(k,d)){if(d.type=="breaker")heavy(k);if(k.atk>0)return}}}
      if(d.x<AX0||d.x>AX1||d.y<AY0||d.y>AY1){ai.t=ai.a;if(ai.type=="charge"){d.stun=1.1;addShake(9);SFX.boom();burst(d.x,d.y,"#a07850",20,320,{life:.6,size:7});ring(d.x,d.y,120,"#ff9a4a",.35,8);floatText(d.x,d.y-d.r*2.4,"CRASH!","#ffb070",true)}}}
    if(ai.t>=ai.a){
      if(ai.type=="pounce"){d.z=0;ring(d.x,d.y,90,"#ff5a5a",.3,6);burst(d.x,d.y+8,"#e8d6aa",14,240,{life:.45,size:6});addShake(3);noise(.12,.06,400);for(const k of cats)if(!k.down&&!ai.hit.has(k)&&dist(k,d)<d.r+44){ai.hit.add(k);foeHit(k,d)}}
      if(ai.type=="phase")d.ghostA=.3;
      // three dashes in a row, aimed again each time, then he has to catch his breath
      if(ai.type=="flash"){d.vx*=.12;d.vy*=.12;if((ai.chain||0)<2){const c=(ai.chain||0)+1;startAtk(d,"flash",t);d.ai.w=.2;d.ai.chain=c;return}floatText(d.x,d.y-104,"huff...","#dfe9ff")}
      if((ai.type=="iai"||ai.type=="iai2")&&(ai.chain||0)<2&&dist(d,t)<d.r+130){const c=(ai.chain||0)+1;startAtk(d,c%2?"iai2":"iai",t);d.ai.w=.17;d.ai.chain=c;return}
      if(ai.type=="claw"&&(d.type=="pup"||d.type=="dog"||d.el)&&(ai.chain||0)<(d.type=="pup"?1:2)&&Math.random()<.55){const c=(ai.chain||0)+1;startAtk(d,Math.random()<.5&&foeSheet(d.sh,"claw")?"rake":"claw",t);d.ai.w=.24;d.ai.chain=c;return}
      ai.st="rec";ai.t=0}
  }
  if(ai.st=="rec"){d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt);if(ai.t>=ai.r)aiReset(d,rnd(.9,2)/(1+wave*.03)*(d.type=="boss"?.6:d.type=="ronin"?.6:1))}
}
function updateFoes(dt){
  stepThreads(dt);
  for(const z of zones){z.t-=dt;if(z.slam&&(!z.o||z.o.dead||z.o.stun>0||z.o.ai.st=="chase")){z.t=-9;z.cancel=true}
    if(z.t<=0&&!z.done){z.done=true;if(z.cancel)continue;
      ring(z.x,z.y,z.r*1.1,z.slam?"#ff7a3a":"#c04aff",.4,10);burst(z.x,z.y,z.slam?"#ff7a3a":"#c04aff",z.slam?24:16,z.slam?380:300,{glow:true,life:.5,size:8});
      pulse(z.x,z.y,z.r*3,z.slam?"#ff9a4a":"#c04aff",.3);addShake(z.slam?12:7);SFX.boom();splat(z.x,z.y,"#1a0c10",z.r/40,10);gust(z.x,z.y,z.r*2.4,0,0,560);lampSwing=.2;hitProps(z.x,z.y,z.r,rnd(0,TAU),"#ff9a4a",null);if(z.slam){shocks.push({x:z.x,y:z.y,r:z.r*.9,v:430,max:z.r+(z.o&&z.o.type=="boss"?380:z.o&&z.o.type=="breaker"?80:240),hit:new Set()});for(let i=0;i<10;i++)P({x:z.x+rnd(-z.r,z.r)*.6,y:z.y+rnd(-z.r,z.r)*.4,vx:rnd(-160,160),vy:rnd(-420,-200),grav:1100,life:.8,size:rnd(5,9),col:pick(["#7a5a3a","#a07850","#5a4030"]),drag:.99});stop(.05);fxs.push({k:"screen",a:0,ox:0,oy:0,col:"#ff7a3a",t:.18,m:.18})}
      if(!z.slam)mkBolt({x:z.x+rnd(-30,30),y:z.y-340},{x:z.x,y:z.y},"#e0a0ff",8,.3,3);
      for(const k of cats){if(k.down||k.inv>0)continue;if(Math.hypot(k.x-z.x,(k.y-z.y)/.8)<z.r){if(k.atk>0&&z.o&&!z.slam&&k.lv>=3){parry(k,z.o)}else{hurtCat(k,{x:z.x,y:z.y,vx:0,vy:0,stun:0,o:z.o});if(z.o&&z.o.type=="breaker")heavy(k)}}}
      z.life=.2}}
  zones=zones.filter(z=>!z.done||z.life>0&&(z.life-=dt)>0);
  for(const w of shocks){w.r+=w.v*dt;if(Math.random()<dt*30){const a=rnd(0,TAU);P({x:w.x+Math.cos(a)*w.r,y:w.y+Math.sin(a)*w.r*.8,vy:rnd(-160,-60),grav:500,life:.4,size:rnd(4,7),col:pick(["#ff7a3a","#a07850"])})}
    for(const k of cats){if(k.down||k.inv>0||k.dash>0||w.hit.has(k))continue;const e=Math.hypot(k.x-w.x,(k.y-w.y)/.8);if(Math.abs(e-w.r)<20){w.hit.add(k);hurtCat(k,{x:w.x,y:w.y,vx:0,vy:0,stun:0})}}}
  shocks=shocks.filter(w=>w.r<w.max);for(const c of cracks)c.t-=dt;cracks=cracks.filter(c=>c.t>0);
  for(const e of eps){e.t+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(Math.random()<dt*40)P({x:e.x+rnd(-6,6),y:e.y-12+rnd(-6,6),life:.3,size:rnd(3,6),col:e.col,glow:true});
    if(e.t>e.life||e.x<AX0-30||e.x>AX1+30||e.y<AY0-30||e.y>AY1+30)e.dead=true;
    for(const k of cats){if(k.down||e.dead)continue;
      if(k.atk>0&&k.lv>=3&&dist(k,e)<k.atkR+10){e.dead=true;SFX.parry();burst(e.x,e.y,"#fff",8,260,{glow:true,life:.25});ring(e.x,e.y,50,"#fff",.2,4);score+=2;continue}
      if(dist(k,{x:e.x,y:e.y+14})<e.r+16&&k.inv<=0){e.dead=true;const src={x:e.x,y:e.y,vx:0,vy:0,stun:0,o:e.o};if(typeof FROST!=="undefined"&&e.frost>0){if(e.frostOnly)FROST.contact(k,e.frost);else FROST.damage(k,src,e.frost)}else if(typeof AILMENTS!=="undefined"&&e.ailment){if(e.ailmentOnly)AILMENTS.contact(k,e.ailment,e.ailmentAmount);else AILMENTS.damage(k,src,e.ailment,e.ailmentAmount)}else hurtCat(k,src)}}}
  eps=eps.filter(e=>!e.dead)}
function drawTele(d){
  if(isPd(d))return pdTele(d);
  const ai=d.ai;if(!ai||ai.st!="wind")return;const p=clamp(ai.t/ai.w,0,1),a=ai.a0,ty=ai.type;
  g.save();g.globalCompositeOperation="lighter";const al=.25+.5*p;g.fillStyle="rgba(255,40,70,"+al+")";g.strokeStyle="rgba(255,150,150,"+(al+.2)+")";g.lineWidth=3;
  if(ty=="iai"||ty=="iai2"){const R=d.r+78;g.fillStyle="rgba(255,70,80,"+al*.8+")";g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R*p+10,(R*p+10)*.8,0,a-1.05,a+1.05);g.closePath();g.fill();g.strokeStyle="rgba(235,242,255,"+(al+.25)+")";g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,a-1.05,a+1.05);g.stroke()}
  else if(ty=="cleave"){const R=d.r+100;g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R*p+10,(R*p+10)*.8,0,a-1.15,a+1.15);g.closePath();g.fill();g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,a-1.15,a+1.15);g.stroke()}
  else if(ty=="flash"){const L=240,wd=d.r+4;g.translate(d.x,d.y);g.rotate(a);g.scale(1,.8);g.fillRect(0,-wd*p,L,wd*2*p);g.strokeStyle="rgba(235,242,255,"+(al+.25)+")";g.strokeRect(0,-wd,L,wd*2);g.beginPath();g.moveTo(L,-wd);g.lineTo(L+26,0);g.lineTo(L,wd);g.stroke()}
  else if(ty=="claw"||ty=="rake"){const R=d.r+(ty=="rake"?84:66);g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R*p+10,(R*p+10)*.8,0,a-.95,a+.95);g.closePath();g.fill();g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,a-.95,a+.95);g.stroke()}
  else if(ty=="pounce"||ty=="charge"||ty=="phase"){if(ty=="phase"){g.fillStyle="rgba(176,74,255,"+al+")";g.strokeStyle="rgba(220,170,255,"+(al+.2)+")"}const L=ty=="charge"?420:ty=="phase"?320:260,wd=d.r+16;g.translate(d.x,d.y);g.rotate(a);g.save();g.scale(1,.8);g.fillRect(0,-wd,L*p,wd*2);g.strokeRect(0,-wd,L,wd*2);g.restore()}
  else if(ty=="fan"){const n=d.type=="boss"?9:d.el?5:3,sp=d.type=="boss"?1.9:.85;g.strokeStyle="rgba(200,100,255,"+(al+.2)+")";for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*(sp/(n-1||1))*(n>1?1:0);g.beginPath();g.moveTo(d.x,d.y);g.lineTo(d.x+Math.cos(aa)*(120+p*160),d.y+Math.sin(aa)*(120+p*160)*.8);g.stroke()}}
  else if(ty=="howl"){g.strokeStyle="rgba(255,80,90,"+(al+.2)+")";for(let i=0;i<3;i++){const rr=d.r*(1.2+i*.7+p*.6);g.beginPath();g.ellipse(d.x,d.y-10,rr,rr*.8,0,0,TAU);g.stroke()}}
  else if(ty=="summon"||ty=="rain"||ty=="blink"){g.strokeStyle="rgba(200,100,255,"+(al+.2)+")";g.beginPath();g.ellipse(d.x,d.y,d.r*(1.5+2*(1-p)),d.r*(1.5+2*(1-p))*.8,0,0,TAU);g.stroke()}
  g.restore();
  if(p<1&&ty!="slam"&&ty!="rain"){txt("!",d.x,d.y-(d.sh=="ronin"?98:d.sh=="breaker"?126:d.r*2.3),30+p*10,"#ff4a5a")}}
function drawZone(z){if(z.done||z.cancel)return;const p=1-z.t/z.m,col=z.slam?"255,120,50":"200,90,255";g.save();g.globalCompositeOperation="lighter";
  g.fillStyle="rgba("+col+","+(.1+.35*p*p)+")";g.beginPath();g.ellipse(z.x,z.y,z.r,z.r*.8,0,0,TAU);g.fill();
  g.strokeStyle="rgba("+col+","+(.5+.4*p)+")";g.lineWidth=4;g.beginPath();g.ellipse(z.x,z.y,z.r,z.r*.8,0,0,TAU);g.stroke();
  g.lineWidth=3;g.beginPath();g.ellipse(z.x,z.y,z.r*p,z.r*p*.8,0,0,TAU);g.stroke();g.restore()}
function drawEp(e){if(e.col==THR)return drawNeedle(e);glow(e.x,e.y-12,52,e.col,.7);vfx(15,e.x,e.y-14,54+Math.sin(time*20)*4,Math.atan2(e.vy||0,e.vx||1)-Math.PI/2+Math.PI)}
function update(rdt){
  tscale+=((slow>0?.35:1)-tscale)*(1-Math.exp(-rdt*(slow>0?22:6)));const dt=rdt*(hitstop>0?.04:1)*tscale;updateStage(dt);updateFx(dt,rdt);hitstop-=rdt;slow-=rdt;time+=dt;
  for(const k of cats){const inp=readPlayer(k.i),ox=k.x,oy=k.y;k.inp=inp;
    // Status timers use simulation delta, not wall-clock time; pause/hitstop cannot skip a freeze.
    if(typeof AILMENTS!=="undefined")AILMENTS.step(k,dt);
    if(typeof FROST!=="undefined"&&FROST.step(k,dt)){
      FROST.lockInput(inp);if(STORY.on&&k.i===0&&typeof stIn!=="undefined")FROST.lockInput(stIn);
      k.inv=Math.max(0,k.inv-dt);k.hurt=Math.max(0,k.hurt-dt);k.dashCd=Math.max(0,k.dashCd-dt);continue
    }
    /* Diel 12-31: the hurt timer keeps running while down, or the HUD portrait flashes the whole time he is down */
    if(k.down){k.hurt=Math.max(0,k.hurt-dt);const t0=k.dnT||0;k.dnT=t0+dt;if(t0<FALL&&k.dnT>=FALL){burst(k.x-24,k.y+10,"#e8d6aa",14,190,{life:.45,size:6});addShake(6);tone(90,.14,"sine",.07,-40)}const mates=cats.filter(m=>!m.down&&dist(m,k)<70);if(mates.length){k.rev+=dt*mates.length;if(k.rev>=2){k.down=false;k.hp=Math.min(k.mhp,2);k.inv=2;k.rev=0;SFX.revive();burst(k.x,k.y,"#ffd1dc",24,260,{glow:true});ring(k.x,k.y,120,"#ffd1dc");floatText(k.x,k.y-60,"BACK IN THE FIGHT!","#ffd1dc",true)}}else k.rev=Math.max(0,k.rev-dt);continue}
    const mv2=Math.hypot(inp.x,inp.y)>.2||inp.tp||inp.ap||inp.hp||inp.lp||k.hv>0||k.atk>0||k.rush||k.charging||k.dash>0||k.hurt>0;k.still=mv2?0:(k.still||0)+dt;if(mv2)k.emo=null;else if(k.emo){k.emo.t+=dt;if(k.emo.t>1.9){k.emo=null;k.still=1.2}}
    if(inp.ep&&!mv2&&poseRow(k,1)){k.emN=(k.emN||0)+1;k.emo={row:1+k.emN%2,t:0};burst(k.x,k.y-60,PC[k.c].glow,10,160,{glow:true,life:.5,shape:"star"});tone(700+k.c*90,.1,"triangle",.05,300)}
    k.atk=Math.max(0,k.atk-dt);k.cmT-=dt;if(k.cmT<=0)k.cm=0;k.atkBuf=Math.max(0,k.atkBuf-dt);
    if(k.atk<=0&&k.sw)endSwing(k);if(k.rush){rushStep(k,dt);if(typeof COOP!=="undefined")COOP.constrain(k,ox,oy);continue}
    if(k.sta==null)k.sta=1;const want=inp.run&&Math.hypot(inp.x,inp.y)>.3&&!k.charging&&k.atk<=0;
    if(want&&k.sta>0&&!k.tired){k.sprint=true;k.sta=Math.max(0,k.sta-dt*.4);if(k.sta<=0){k.tired=true;floatText(k.x,k.y-60,"winded","#ffd1dc")}}else{k.sprint=false;k.sta=Math.min(1,k.sta+dt*(want?.12:.35)*(1+.4*bo(k,"breath"))*(typeof AILMENTS==="undefined"?1:AILMENTS.stamina(k)));if(k.sta>.35)k.tired=false}
    const spd=(k.charging?0:k.hv>0?90:k.atk>0?200:k.sprint?420:260)*(1+.09*bo(k,"quick"))*(typeof FROST==="undefined"?1:FROST.speed(k)),col=PC[k.c];
    if(k.sprint&&Math.hypot(k.vx,k.vy)>300){k.runT=(k.runT||0)-dt;if(k.runT<=0){k.runT=.06;ghost(k,.28,.2);P({x:k.x+rnd(-8,8),y:k.y+16,vx:-k.vx*.15,vy:rnd(-60,-20),life:.4,size:rnd(4,7),col:"#e8d6aa"})}}
    if(k.dash>0){k.dash-=dt;const ds=820*(typeof FROST==="undefined"?1:FROST.dodge(k));k.vx=k.dx*ds;k.vy=k.dy*ds;k.afterT-=dt;if(k.afterT<=0){k.afterT=.028;ghost(k,.7,.26)}
      if(k.lv>=3)for(const d of dogs){if(d.spawn>0||k.dashSet.has(d))continue;if(dist(k,d)<d.r+34){k.dashSet.add(d);slashHit(k,d,{type:null,dmg:1,dx:k.dx,dy:k.dy,kb:320})}}
      P({x:k.x+rnd(-12,12),y:k.y-rnd(4,44),vx:-k.dx*260,vy:-k.dy*260,life:.22,size:3,col:col.glow,glow:true})}
    else{const turn=k.atk<=0&&inp.x*k.vx+inp.y*k.vy<0,f=1-Math.exp(-dt*(k.charging?24:k.atk>0?4.5:turn?26:Math.hypot(inp.x,inp.y)>.1?15:11));if(turn&&Math.hypot(k.vx,k.vy)>200&&!k.skid){k.skid=.18;k.sq=.84;fxSpr(13,k.x,k.y,58,.3,{vx:k.vx*.1,grow:.5,fl:k.vx<0?-1:1});burst(k.x,k.y+12,"#e8d6aa",6,110,{life:.35,size:5})}k.skid=Math.max(0,(k.skid||0)-dt);k.vx+=(inp.x*spd-k.vx)*f;k.vy+=(inp.y*spd-k.vy)*f}
    /* no blow or dodge moves him faster than this; a pile-up of knockbacks once threw him across the map */{const m=Math.hypot(k.vx,k.vy);if(m>VMAX){if(!k.vw){k.vw=1;console.warn("Speed spike on "+k.c+": "+Math.round(m))}k.vx*=VMAX/m;k.vy*=VMAX/m}}
    k.x=clamp(k.x+k.vx*dt,AX0,AX1);k.y=clamp(k.y+k.vy*dt,AY0,AY1);if(typeof COOP!=="undefined")COOP.constrain(k,ox,oy);
    lockStep(k,inp);if(k.atk<=0){if(Math.hypot(inp.x,inp.y)>.2){k.fx=inp.x;k.fy=inp.y}if(!k.lk&&Math.hypot(inp.ax,inp.ay)>.35){k.fx=inp.ax;k.fy=inp.ay}}lockFace(k);
    k.dA=Math.max(0,(k.dA||0)-dt);k.anim+=dt*(Math.hypot(k.vx,k.vy)/22);k.inv=Math.max(0,k.inv-dt);k.dashCd=Math.max(0,k.dashCd-dt);k.hurt=Math.max(0,k.hurt-dt);
    k.sqv=(k.sqv||0)+((1-k.sq)*420-(k.sqv||0)*22)*dt;k.sq=clamp(k.sq+k.sqv*dt,.55,1.3);{const v=clamp(k.vx/420,-1.6,1.6)*.13;k.lean=(k.lean||0)+(v-(k.lean||0))*(1-Math.exp(-dt*13))}
    if(Math.hypot(k.vx,k.vy)>150&&Math.random()<dt*14)P({x:k.x+rnd(-6,6),y:k.y+16,vx:rnd(-20,20),vy:rnd(-30,-5),life:.35,size:rnd(3,6),col:"#e8d6aa"});
    if(Math.hypot(k.vx,k.vy)>420&&k.afterT<=0){k.afterT=.04;ghost(k,.4,.18)}
    k.dashBuf=Math.max(0,(k.dashBuf||0)-rdt);if(inp.ap||(k.dashBuf>0&&k.dashCd<=0))dashCat(k,inp);
    if(inp.tp)swingAsk(k,"");if(inp.lp)swingAsk(k,"s");heavyStep(k,inp,rdt);
    if(k.atk<=0&&k.atkBuf>0)startSlash(k,k.bufK);
    if(k.atk>0)swingStep(k,dt);
    else{
      const sd=k.fx<-.2?-1:k.fx>.2?1:(k.sd||1),run0=Math.hypot(k.vx,k.vy)>60;k.sd=sd;const low=run0||k.charging?Math.PI-.3:.42,idle=(sd>0?low:Math.PI-low)+Math.sin(time*2+k.i)*.05;k.swA+=angDiff(idle,k.swA)*Math.min(1,dt*14);
      if(k.charging){k.chg=Math.min(k.lv>=5?1:k.lv>=4?.98:.49,k.chg+dt/.7);
        if(Math.random()<dt*(10+k.chg*50)){const a=rnd(0,TAU),r=rnd(20,50);mkBolt({x:k.x+Math.cos(a)*r,y:k.y-14+Math.sin(a)*r},{x:k.x+Math.cos(a)*(r+rnd(20,50)),y:k.y-14+Math.sin(a)*(r+rnd(20,50))},col.glow,3,.12,0)}
        if(k.chg>=1&&Math.random()<dt*20)P({x:k.x+rnd(-18,18),y:k.y-30,vy:-80,life:.4,size:5,col:"#fff",glow:true});
        if(!inp.h){k.charging=false;const c=k.chg;k.chg=0;if(c>.2)startRush(k,c);else startSlash(k,"h")}}
    }
    if(!inp.h&&k.charging){k.charging=false;k.chg=0}
  }
  for(const w of waves){w.t+=dt;w.x+=w.vx*dt;w.y+=w.vy*dt;const sp=Math.hypot(w.vx,w.vy)||1;w.vx*=Math.pow(.55,dt);w.vy*=Math.pow(.55,dt);
    w.tr.push({x:w.x,y:w.y});if(w.tr.length>8)w.tr.shift();w.a=Math.atan2(w.vy,w.vx);
    if(w.x<AX0||w.x>AX1||w.y<AY0||w.y>AY1){if(w.type=="bounce"&&w.b<4){if(w.x<AX0||w.x>AX1)w.vx*=-1;if(w.y<AY0||w.y>AY1)w.vy*=-1;w.x=clamp(w.x,AX0,AX1);w.y=clamp(w.y,AY0,AY1);w.b++;w.t=Math.max(0,w.t-.15);w.hits.clear();burst(w.x,w.y,"#6dff9a",8,160,{glow:true,life:.3});tone(700+w.b*120,.06,"triangle",.04)}else{w.dead=true;burst(w.x,w.y,"#fff",6,140,{life:.25,glow:true})}}
    if(w.t>w.life||sp<80)w.dead=true;
    const c=w.type?PW[w.type].col:PC[w.o.c].glow;if(Math.random()<dt*40)P({x:w.x+rnd(-12,12),y:w.y-14+rnd(-12,12),life:.3,size:rnd(3,6),col:c,glow:true});
    if(w.type=="fire"){w.fT=(w.fT||0)-dt;if(w.fT<=0){w.fT=.08;fires.push({x:w.x,y:w.y,t:1.6,m:1.6,r:20})}}
    hitProps(w.x,w.y,26*w.sz,w.a,"#fff",w.hits);if(Math.random()<dt*20)gust(w.x,w.y-14,110,w.vx*.3,w.vy*.3);
    for(const d of dogs){if(d.spawn>0||d.dead||w.hits.has(d))continue;if(Math.hypot(d.x-w.x,d.y-w.y)<d.r+30*w.sz){w.hits.add(d);const q=Math.hypot(w.vx,w.vy)||1;slashHit(w.o,d,{type:w.type,dmg:w.dmg,dx:w.vx/q,dy:w.vy/q,kb:360,src:"wave"});if(w.type=="bomb")w.dead=true}}
  }
  waves=waves.filter(w=>!w.dead);
  for(const f of fires){f.t-=dt;if(Math.random()<dt*14)P({x:f.x+rnd(-14,14),y:f.y+rnd(-8,8),vy:rnd(-60,-25),life:.45,size:rnd(4,9),col:pick(["#ff8a1f","#ffd24a","#ff4a1f"]),glow:true});for(const d of dogs)if(Math.hypot(d.x-f.x,d.y-f.y)<f.r+d.r*.6)d.fire=Math.max(d.fire,1.2)}
  fires=fires.filter(f=>f.t>0);
  const alive=cats.filter(k=>!k.down);
  chrono=Math.max(0,chrono-dt);const foeDt=dt*(chrono>0?.35:1);
  for(const d of dogs){d.cold=Math.max(0,(d.cold||0)-dt);const dt1=foeDt*(d.cold>0?.5:1);{const dt=dt1;if(d.trail){for(const r of d.trail)r.t-=dt;d.trail=d.trail.filter(r=>r.t>0)}if(d.frenzy>0){d.frenzy-=dt;if(Math.random()<dt*14)P({x:d.x+rnd(-d.r,d.r),y:d.y-d.r*1.2,vy:-90,life:.4,size:5,col:"#ff3a4a",glow:true})}
    if(Math.hypot(d.vx,d.vy)>260&&(!d.ai||d.ai.st!="act")&&Math.random()<dt*20)P({x:d.x+rnd(-8,8),y:d.y+10,vx:-d.vx*.1,vy:rnd(-40,-10),life:.3,size:rnd(3,6),col:"#e8d6aa"});
    d.sq=Math.max(0,(d.sq||0)-dt*3);if(d.ghostA!=null&&d.ghostA<1&&(!d.ai||d.ai.st!="wind"))d.ghostA=Math.min(1,d.ghostA+dt*3);d.anim+=dt*7;d.flash=Math.max(0,d.flash-dt);d.stun=Math.max(0,d.stun-dt);d.spawn=Math.max(0,d.spawn-dt);d.sp=Math.max(0,d.sp-dt);
    if(d.fire>0){d.fire-=dt;d.burnT=(d.burnT||0)-dt;if(d.burnT<=0){d.burnT=.35;dmgDog(d,1,null,0,0,"fire")}}
    let t=null,bd=1e9;for(const k of alive){const q=dist(k,d);if(q<bd){bd=q;t=k}}
    if(d.spawn>0)continue;
    if(d.stun>0&&d.ai.st!="chase")aiReset(d,.8);
    if(t&&d.stun<=0&&d.ai.st!="chase")enemyAct(d,t,dt);
    else if(t&&d.stun<=0){const q=bd||1;const sp=d.spd*(d.frenzy>0?1.45:1),ux=(t.x-d.x)/q,uy=(t.y-d.y)/q,px=-uy,py=ux;let mx=ux,my=uy;
      if(d.seed==null)d.seed=rnd(0,100);const side=d.seed%2<1?1:-1;
      if(d.type=="pup"){const w=Math.sin(time*9+d.seed)*.95;mx+=px*w;my+=py*w}
      else if((d.type=="dog"||d.type=="ronin"||d.type=="poodle")&&q>160&&q<420){mx=ux*.35+px*side;my=uy*.35+py*side}
      else if(d.type=="ghost"){const w=Math.sin(time*3+d.seed)*.8;mx+=px*w;my+=py*w;d.trT=(d.trT||0)-dt;if(d.trT<=0){d.trT=.09;trail(d,.22)}}
      const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;
      d.hop=Math.max(0,(d.hop||0)-dt);d.hopT=(d.hopT==null?rnd(1,3):d.hopT)-dt;
      const threat=cats.some(k=>!k.down&&(k.atk>0||k.charging)&&dist(k,d)<150);
      if(d.type!="brute"&&d.type!="boss"&&d.type!="breaker"&&d.type!="maw"&&d.hopT<=0&&q<300&&(threat||Math.random()<dt*1.5)){d.hopT=rnd(1.2,2.8)/(d.frenzy>0?1.6:1);const s2=Math.random()<.5?1:-1,bk=threat?-.6:.2;d.vx=(px*s2+ux*bk)*560;d.vy=(py*s2+uy*bk)*560;d.hop=.2;burst(d.x,d.y+10,"#e8d6aa",8,160,{life:.35,size:5});trail(d,.5);noise(.06,.03,2200)}
      if(d.hop>0){d.trT=(d.trT||0)-dt;if(d.trT<=0){d.trT=.03;trail(d,.45)}}
      else{d.vx+=(mx*sp-d.vx)*Math.min(1,dt*3.2);d.vy+=(my*sp-d.vy)*Math.min(1,dt*3.2)}
      d.fx=ux;d.fy=uy;
      const big=d.type=="boss"||d.type=="maw";if(big||d.type=="brute"||d.type=="breaker"){d.stepT=(d.stepT||0)-dt;if(d.stepT<=0){d.stepT=big?.55:.42;burst(d.x,d.y+d.r*.4,"#c8b090",big?10:5,120,{life:.4,size:6});if(q<360)addShake(big?2.5:1);tone(60,.08,"sine",.05)}}
      d.ai.cd-=dt;if(d.ai.cd<=0){const m=chooseAtk(d,q);if(m)startAtk(d,m,t);else d.ai.cd=.25}}
    else{d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt)}
    for(const o of dogs){if(o===d||o.spawn>0)continue;const q=dist(d,o),m=(d.r+o.r)*.85;if(q<m&&q>0){const p=(m-q)/q*.5,nx=d.x+(d.x-o.x)*p*.5,ny=d.y+(d.y-o.y)*p*.5;if(!(window.STORY&&STORY.on&&!stFree(nx,ny))){d.x=nx;d.y=ny}}}
    const ox=d.x,oy=d.y;d.x=clamp(d.x+d.vx*dt,AX0-30,AX1+30);d.y=clamp(d.y+d.vy*dt,AY0-30,AY1+30);
    // on a story map, foes keep to the same ground the cats can walk on; a charge into a wall knocks him silly
    if(window.STORY&&STORY.on&&stFree(ox,oy)&&!stFree(d.x,d.y)){if(d.ai.st=="act"&&d.ai.type=="charge"&&!(d.stun>0)){d.stun=1.1;addShake(9);SFX.boom();burst(d.x,d.y,"#a07850",20,320,{life:.6,size:7});floatText(d.x,d.y-d.r*2.4,"CRASH!","#ffb070",true)}if(stFree(d.x,oy))d.y=oy;else if(stFree(ox,d.y))d.x=ox;else{d.x=ox;d.y=oy}}
  }}
  updateFoes(foeDt);
  dogs=dogs.filter(d=>!d.dead);
  const clear=!spawnQ&&!dogs.length;for(const p of drops){p.life-=dt;p.bob+=dt*4;if(p.t=="coin"){coinStep(p,dt,alive,clear);continue}if(p.hold>0){dropFly(p,dt);continue}for(const k of alive){if(p.life>0&&dist(k,p)<34){collect(k,p);p.life=0}}}
  drops=drops.filter(p=>p.life>0);
  if(state=="play"){
    if(spawnQ>0){spawnT-=dt;if(spawnT<=0){if(SWARM.spawnNext()){spawnQ--;spawnT=SWARM.interval(wave)}else spawnT=.18}}
    else if(!dogs.length&&!(window.STORY&&STORY.on)){if(wave>0&&UI.cheer!=wave){UI.cheer=wave;for(const k of cats)if(!k.down){k.cheer=.5}}for(const k of cats)if(k.cheer>0){k.cheer-=dt;if(k.cheer<=0&&(k.still||0)>.2&&poseRow(k,2))k.emo={row:1+wave%2,t:0}}if(!pickHold(dt))breakT-=dt;if(breakT<=0){breakT=3;nextWave();if(wave>1)for(const k of cats){if(k.down){k.down=false;k.hp=1;k.inv=2}else if(k.hp<k.mhp&&(SWARM.bossFor(wave-1)||wave%3===1))k.hp++}}}
    if(spawnQ==0&&dogs.length==1&&wave>0&&slow<=0&&dogs[0].spawn<=0&&!dogs[0].announced){dogs[0].announced=true;slow=.7}
    if(cats.length&&cats.every(k=>k.down)&&!(window.STORY&&STORY.on)){/* the story picks Shadow up again, see ambush.js */state="over";SFX.hurt()}
  }
  comboT-=dt;if(comboT<=0)combo=0;
  tickFx(dt,rdt);
}
/* everything that only fades, drifts or flashes; also run by a joined player's screen */
function tickFx(dt,rdt){
  dim=Math.max(0,dim-dt*1.6);storm=Math.max(0,storm-rdt*5);stormT-=rdt;if(stormT<=0){stormT=rnd(5,10);thunder()}
  for(const p of pulses)p.t-=dt;pulses=pulses.filter(p=>p.t>0);for(const f of fxs)if(!f.live)f.t-=dt;fxs=fxs.filter(f=>f.t>0);for(const c of callouts)c.t-=dt;callouts=callouts.filter(c=>c.t>0);
  for(const p of parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;const dr=Math.pow(p.drag,dt*60);p.vx*=dr;p.vy*=dr}parts=parts.filter(p=>p.life>0);
  for(const r of rings)r.t-=dt;rings=rings.filter(r=>r.t>0);
  for(const b of bolts)b.t-=dt;bolts=bolts.filter(b=>b.t>0);
  for(const f of floaters)f.t-=dt;floaters=floaters.filter(f=>f.t>0);
  if(banner){banner.t-=dt;if(banner.t<=0)banner=null}
  shake*=Math.pow(.001,dt);zoom*=Math.pow(.0004,dt);flashA=Math.max(0,flashA-dt*3);
}
function stunNear(x,y,r,t){for(const d of dogs)if(Math.hypot(d.x-x,d.y-y)<r){d.stun=t;const q=Math.hypot(d.x-x,d.y-y)||1;d.vx+=(d.x-x)/q*300;d.vy+=(d.y-y)/q*300}ring(x,y,r,"#fff6a0",.4,5)}
function explode(x,y,o){fxSpr(6,x,y-34,270,.7,{vy:-60,grow:.45});fxSpr(5,x,y-14,300,.42,{grow:.6,rot:rnd(-.4,.4)});SFX.boom();addShake(14);splat(x,y,"#1a0c10",2.6,14);gust(x,y,320,0,-60,620);lampSwing=.25;hitProps(x,y,140,rnd(0,TAU),"#ffd65a",null);stop(.07);flashA=.15;ring(x,y,150,"#ff9a3a",.45,10);ring(x,y,100,"#ffe08a",.3,6);burst(x,y,"#ff8a1f",34,420,{glow:true,life:.7,size:9});burst(x,y,"#3a2a22",14,260,{life:.8,size:10});
  for(const d of dogs)if(Math.hypot(d.x-x,d.y-y)<150&&d.spawn<=0){const q=Math.hypot(d.x-x,d.y-y)||1;dmgDog(d,3,o,(d.x-x)/q*500,(d.y-y)/q*500,"bomb")}}
function dmgDog(d,n,by,kx,ky,src){
  if(d.dead)return;if(d.ai&&d.ai.st=="act"&&d.ai.type=="phase"&&src!="wave"){burst(d.x,d.y,"#b04aff",6,200,{glow:true,life:.3});return}d.hp-=n;d.flash=.12;d.sq=.4;const kr=d.type=="brute"?.4:d.type=="breaker"?.3:d.type=="poodle"?.45:d.type=="boss"||d.type=="maw"?.12:1;d.vx+=kx*kr;d.vy+=ky*kr;
  burst(d.x,d.y-8,"#ff4a6a",7,180,{life:.35,size:5,glow:true});
  if(src=="sword"||src=="wave"||src=="bomb"){stop(d.hp<=0?.07:.03);addShake(d.hp<=0?7:3.5);SFX.hit();zoom=Math.max(zoom,d.hp<=0?.018:.008)}
  if(d.hp<=0){const big=d.type=="boss"||d.type=="maw"||d.swarmBoss;d.dead=true;SFX.kill();tone(420+Math.min(combo,14)*48,.09,"triangle",.045);slice(d,kx,ky);comboPop=1;gust(d.x,d.y-20,150,kx*.4,ky*.4,220);cutFx(d.x,d.y,Math.atan2(ky,kx),big?3:1.5);kills++;dropCoins(d,by);if(by)by.kills++;combo++;comboT=2.2;const pts=Math.round((big?500:d.type=="poodle"?150:d.sh=="breaker"?120:d.sh=="ronin"?80:d.sh=="brute"?60:d.sh=="ghost"?40:10)*(1+Math.min(combo,10)*.1));score+=pts;
    floatText(d.x,d.y-34,"+"+pts,"#fff6a0",big);
    ring(d.x,d.y,big?260:d.sh=="brute"||d.sh=="ronin"||d.sh=="breaker"?110:70,"#ffb0c8",.35,5);
    burst(d.x,d.y-12,"#b04aff",big?60:10,300,{life:.6,size:8,glow:true});burst(d.x,d.y-12,"#ff4a2a",big?40:6,240,{life:.7,size:7,glow:true});
    for(let i=0;i<(big?20:6);i++)P({x:d.x,y:d.y,vx:rnd(-160,160),vy:rnd(-300,-120),grav:900,life:.9,size:rnd(4,7),col:pick(["#ff6a2a","#ffd24a","#c04aff"]),drag:.98,glow:true});
    P({x:d.x,y:d.y-10,vy:-90,life:1.1,size:26,col:"#e0a0ff",glow:true,shape:"star",drag:.97});
    if(big){addShake(24);stopBank=.2;stop(.2);impactCd=0;impactFrame();flashA=.4;slow=1.2;for(let i=0;i<(d.swarmBoss?Math.max(1,cats.length):5);i++)drops.push(mkDrop(d.x+rnd(-60,60),d.y+rnd(-40,40),d.swarmBoss||d.type=="maw"?"fish":i<cats.length?"scroll":null));if(!STORY.on)drops.push(Object.assign(mkDrop(d.x,d.y+26,"bheart"),{life:60}))}
    else if(d.type=="puppet"){}else if(d.swarm?Math.random()<(roomHas("lucky")?.38:.25):d.sh=="brute"||d.sh=="ronin"||d.sh=="breaker"||d.type=="poodle"||Math.random()<(roomHas("lucky")?.3:.2))drops.push(mkDrop(d.x,d.y));
  }
}
function mkDrop(x,y,f){const lo=Math.min(...cats.map(k=>k.lv)),r=Math.random(),own=["triple","triple","fire","fire","giant","bomb","bomb","shock","shock","bounce","shield","ice","vamp","time"].filter(roomHas),t=f||(r<(lo<5?.16:0)?"scroll":r<.3?"fish":own.length?pick(own):"coin");
  /* every power-up has to be bought first; until someone owns one, a coin worth 2 drops in its place */
  if(t=="coin")return mkCoin(x,y,2);return{x:clamp(x,AX0+20,AX1-20),y:clamp(y,AY0+20,AY1-20),t,life:14,bob:rnd(0,6)}}
function hurtCat(k,d){
  if(k.shield){k.shield=false;k.inv=1;ring(k.x,k.y,90,"#7fb7ff",.4,8);burst(k.x,k.y,"#7fb7ff",22,260,{glow:true});SFX.hit();addShake(5);const q=dist(k,d)||1;d.vx+=(d.x-k.x)/q*500;d.vy+=(d.y-k.y)/q*500;d.stun=.5;return}
  k.hp--;k.inv=1.3;k.hurt=.35;SFX.hurt();addShake(12);stop(.06);flashA=.1;hudKick=1;k.hudK=1;endSwing(k);zoom=Math.max(zoom,.02);
  const q=dist(k,d)||1;k.vx=(k.x-d.x)/q*520;k.vy=(k.y-d.y)/q*520;k.sq=.6;burst(k.x,k.y,"#ff6b81",16,260,{glow:true});floatText(k.x,k.y-60,"-"+(k.hitN==.5?"½":k.hitN||1),"#ff6b81");ring(k.x,k.y,80,"#ff6b81",.3,5);
  if(k.hp<=0)downCat(k)
}
function downCat(k){if(typeof SFX!=="undefined")SFX.down();if(typeof FROST!=="undefined")FROST.clear(k);k.down=true;k.hp=0;k.dnT=0;k.rev=0;k.charging=false;k.hv=k.lk=0;if(typeof AILMENTS!=="undefined")AILMENTS.clear(k);floatText(k.x,k.y-70,cats.length>1?"DOWN! stand close to revive":"DOWN!","#fff",true);addShake(16)}
// A confirmed ailment deals periodic heart damage without knockback, hitstop, or stun.
/* poison and burn ticks: half a heart in Story (Diel 12-31), a full one elsewhere */
function ailmentHeart(k,kind,col){if(k.down||k.hp<=0)return false;const n=window.STORY&&STORY.on?.5:1;k.hp=Math.max(0,k.hp-n);k.hudK=1;hudKick=1;floatText(k.x,k.y-60,(n==.5?"-½ ":"-1 ")+kind.toUpperCase(),col);ring(k.x,k.y,65,col,.25,3);tone(180,.09,"triangle",.035,-70);if(k.hp<=0){endSwing(k);downCat(k)}return true
}
function collect(k,p){SFX.pick();ring(p.x,p.y,70,"#fff6a0",.3,4);burst(p.x,p.y,"#fff6a0",14,200,{glow:true});
  if(p.t=="scroll"){if(k.lv<5){k.lv++;SFX.perfect();callouts.push({s:LVN[k.lv],sub:PC[k.c].n+" learned a NEW TECHNIQUE",col:PC[k.c].col,t:2.2,m:2.2,o:callouts.length});floatText(k.x,k.y-60,LVD[k.lv],"#fff2b0");ring(k.x,k.y,180,PC[k.c].glow,.5,8);pulse(k.x,k.y,400,PC[k.c].glow,.4)}else{score+=50;floatText(k.x,k.y-60,"+50","#fff6a0")}}
  else if(p.t=="fish"){if(k.hp<k.mhp){k.hp=Math.min(k.mhp,k.hp+1);floatText(k.x,k.y-60,"+1 HEART","#ff6b81",true)}else{score+=20;floatText(k.x,k.y-60,"+20","#fff6a0")}}
  /* the warlord's heart: one more heart for the rest of the fight, already full */
  else if(p.t=="bheart"){if(k.mhp<MAXHP){k.mhp++;k.hp++;callouts.push({s:STORY.on?"IRON HEART":"BOSS HEART",sub:PC[k.c].n+" now has "+k.mhp+" hearts",col:"#ff5a6e",t:2.2,m:2.2,o:Math.min(2,callouts.length)})}else{k.hp=k.mhp;score+=250;floatText(k.x,k.y-60,"ALL HEARTS FULL","#ff6b81",true)}SFX.perfect();ring(k.x,k.y,170,"#ff4a5e",.5,8);pulse(k.x,k.y,380,"#ff4a5e",.4);burst(k.x,k.y-20,"#ff6b81",22,240,{glow:true,life:.7})}
  else if(p.t=="shield"){k.shield=true;floatText(k.x,k.y-60,"SHIELD!","#7fb7ff",true)}
  else if(p.t=="time"){chrono=5;pulse(k.x,k.y,700,"#8fb4ff",.6);ring(k.x,k.y,420,"#8fb4ff",.7,8);floatText(k.x,k.y-60,"SLOW CLOCK!","#8fb4ff",true);tone(700,.5,"sine",.05,-520)}
  else{k.pw=p.t;k.sip=0;k.pwc=PW[p.t].ch;floatText(k.x,k.y-60,PW[p.t].n+"!",PW[p.t].col,true)}}
function sprite(sh,x,y,fx,fy,frame,scale,sx=1,sy=1,flash=false,alpha=1){
  if(!sh)return;const cell=sh.cell,deg=(Math.atan2(fy,fx)*180/Math.PI+360)%360,row=Math.round(((deg-90+360)%360)/45)%8;
  const row8=row;if(sh.an){drawAnim(sh,x,y,row8,frame,scale,sx,sy,flash,alpha);return}
  g.save();g.globalAlpha=alpha;g.translate(x,y);g.scale(sx,sy);const k=sh.k||1,by=sh.k?sh.by:77;(tintNow?stained:(...a)=>g.drawImage(...a))(flash&&!tintNow?sh.flash:sh.img,frame*cell,row*cell,cell,cell,-cell*scale*k/2,-cell*scale*.72-(by*k-77)*scale,cell*scale*k,cell*scale*k);g.restore();
}
function shadow(x,y,r,a=.3){g.fillStyle="rgba(30,15,5,"+a+")";g.beginPath();g.ellipse(x,y+4,r,r*.38,0,0,TAU);g.fill()}
const BODY="'Jersey 20', 'Trebuchet MS', sans-serif",BZ=1.22;try{g.letterSpacing='0.4px'}catch(e){}
function txt(s,x,y,sz,col="#fff4e0",al="center",font){if(!font)font=BODY;g.font=(font==BODY?sz*BZ:sz)+"px "+font;g.textAlign=al;g.lineWidth=Math.max(3,sz/7);g.strokeStyle="#1a0f0a";g.lineJoin="round";g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)}
/* knocked down: sway, tip over, bounce once and lie still. Used by every cat without a good drawn fall of its own */
const FALL=.74,SHUT=[3,1,3,3];
function drawFall(k,sh){const t=k.dnT||0,A=wearAn(k.c,k.cos),S=A&&A.hurt||sh,fr=A&&A.hurt?SHUT[k.c]:0,u=clamp((t-.4)/(FALL-.4),0,1),e=u*u,q=Math.max(0,t-FALL),on=t>=FALL,
    sway=Math.sin(t*17)*.2*clamp(t/.12,0,1)*(1-u),hop=on?Math.abs(Math.sin(q*13))*Math.exp(-q*8)*13:0,rock=on?Math.sin(q*13)*Math.exp(-q*7)*.16:0,flat=on?Math.exp(-q*15)*.12:0,br=on?Math.sin(time*2.6+k.i)*.018:0;
  g.save();g.translate(k.x+Math.sin(t*17)*5*(1-u)+44*e,k.y+13-24*e-hop);g.scale(1+flat,1-flat+br);g.rotate(sway-Math.PI/2*e+rock);sprite(S,0,-13,0,1,fr,1.7,1,1,t<.08);g.restore()}
function drawCat(k){
  const sh=catSh(k.c,k.cos),col=PC[k.c];if(!sh)return;
  const blink=k.inv>0&&!k.down&&Math.floor(time*20)%2;if(blink)g.globalAlpha=.55;
  if(k.down&&k.dnT>FALL)shadow(k.x,k.y+12,50,.45);else shadow(k.x,k.y+10,26,.45);if(!k.down){g.save();g.globalAlpha=.75;g.strokeStyle=col.col;g.lineWidth=2.5;g.beginPath();g.ellipse(k.x,k.y+13,29,12,0,0,TAU);g.stroke();g.restore()}
  const moving=Math.hypot(k.vx,k.vy)>40,run=k.sprint&&Math.hypot(k.vx,k.vy)>300&&SH.run&&SH.run[k.c]&&!k.cos,fr=moving?1+Math.floor(k.anim*(run?.8:1))%6:0;
  let sx=1+(1-k.sq)*.9,sy=k.sq;if(k.charging){sx*=1+k.chg*.1;sy*=1-k.chg*.08}if(k.rush){sx*=1.35;sy*=.75}
  const CA=catAnim(k);
  if(k.down){if(CA&&!(k.cos==0&&k.c<2))sprite(CA.sh,k.x,k.y,CA.fx,CA.fy,CA.fr,1.7,1,1,(k.dnT||0)<.08);else drawFall(k,sh);
    if((k.dnT||0)>FALL+.1)for(let i=0;i<3;i++){const a=time*3.6+i*TAU/3;vfx(9,k.x-38+Math.cos(a)*30,k.y-46+Math.sin(a)*9,20+Math.sin(a)*4,0,.75+.25*Math.sin(a))}}
  else{
    if(CA){if(k.swL&&k.swL.t>0&&(k.lv>0||k.bl))drawFx(k.swL);const S=k._spr=CA,v=Math.hypot(k.vx,k.vy)>45;g.save();g.translate(k.x,k.y+8);g.rotate(k.atk>0||k.rush||k.dA>0?0:(k.lean||0)*.5);let ax=1+(1-k.sq)*.7,ay=1+(k.sq-1)*.8;if(k.rush){ax*=1.12;ay*=.94}sprite(S.sh,k.charging?rnd(-1,1)*k.chg*2.4:0,-8,S.fx,S.fy,S.fr,1.7,ax,ay,k.hurt>.27);g.restore()}
    else{
    const SL=(k.atk>0||k.rush)&&slashSh(k.c,k.cos),sf=SL?Math.min(7,Math.floor((k.rush?Math.min(1,k.rush.t/k.rush.T):1-k.atk/k.atkM)*8)):0;
    const behind=k.atk>0||k.rush?Math.sin(k.swA)<0:k.fy<-.3;
    const DS=!SL&&k.dA>0&&SH.dash&&SH.dash[k.c]&&!k.cos;if(DS){sx/=1+(1-k.sq)*.9;sy=1}
    const S=k._spr={sh:SL?slashSh(k.c,k.cos):DS?SH.dash[k.c]:run?SH.run[k.c]:sh,fx:DS?k.dx:k.fx,fy:DS?k.dy:k.fy,fr:SL?sf:DS?Math.min(7,Math.floor(8*(1-k.dA/.34))):fr};
    if(behind&&!DS&&!(k.emo||(!moving&&k.still>1.2)))drawSword(k);
    const row=SL||DS?null:k.hurt>0&&poseRow(k,3)?3:k.emo?k.emo.row:k.charging&&k.fy>.3&&poseRow(k,5)?5:!moving&&!k.charging&&k.still>1.2&&poseRow(k,0)?0:null;
    const PS=row==null?null:extraFrame(k.c,row,row==3?.22+(.35-k.hurt)*1.6:row==5?.2+k.chg*.9:row==0?k.still-1.2:k.emo.t,row==0||row==1||row==2);k.posed=!!PS;
    const hop=moving&&!SL?Math.abs(Math.sin(k.anim*.55))*4:0,br=moving||SL?0:Math.sin(time*3+k.i)*.02;
    g.save();g.translate(k.x,k.y+8);g.rotate(SL?0:k.lean||0);if(PS)drawPose(PS,k.charging?rnd(-1,1)*k.chg*2.4:0,-8,1.7,sx-br,sy+br,k.hurt>.25);else sprite(S.sh,k.charging?rnd(-1,1)*k.chg*2.4:0,-8-hop,S.fx,S.fy,S.fr,1.7,sx-br,sy+br,k.hurt>0&&Math.floor(time*30)%2==0);g.restore();if(!behind&&!PS&&!DS)drawSword(k);}
    if(k.shield){glow(k.x,k.y-24,60,"#7fb7ff",.4);g.save();g.strokeStyle="#bfe0ff";g.globalAlpha=.8;g.lineWidth=4;g.beginPath();g.arc(k.x,k.y-22,46+Math.sin(time*6)*2,0,TAU);g.stroke();g.restore()}
    if(k.pw)glow(k.x,k.y-20,50,PW[k.pw].col,.25+.1*Math.sin(time*8));
  }
  g.globalAlpha=1;
  if(!STORY.on){const ty=k.y-98;g.save();g.fillStyle=col.col;g.beginPath();g.moveTo(k.x-8,ty);g.lineTo(k.x+8,ty);g.lineTo(k.x,ty+10);g.fill();txt(NET.role&&mineCat(k)?"You":"P"+(k.i+1),k.x,ty-4,20,col.col);g.restore()}
  if(k.charging&&!k.down){const m=Math.hypot(k.fx,k.fy)||1,ax=k.fx/m,ay=k.fy/m,L=170+k.chg*430;
    g.save();g.strokeStyle=col.glow;g.lineWidth=4;g.globalAlpha=.55;g.setLineDash([2,16]);g.lineCap="round";g.beginPath();g.moveTo(k.x+ax*40,k.y-8+ay*40);g.lineTo(k.x+ax*L,k.y-8+ay*L);g.stroke();g.setLineDash([]);
    g.globalAlpha=.9;g.lineWidth=6;g.beginPath();g.arc(k.x,k.y-8,46,-Math.PI/2,-Math.PI/2+TAU*k.chg);g.stroke();
    if(k.chg>=1){g.lineWidth=3;g.strokeStyle="#fff";g.beginPath();g.arc(k.x,k.y-8,52+Math.sin(time*30)*3,0,TAU);g.stroke()}g.restore()}
  if(k.down){const w=70;g.fillStyle="#000a";g.fillRect(k.x-w/2,k.y+30,w,9);g.fillStyle="#ffd1dc";g.fillRect(k.x-w/2+1,k.y+31,(w-2)*Math.min(1,k.rev/2),7)}
}
function atkSheet(d){const ai=d.ai;if(!ai||(ai.st!="wind"&&ai.st!="act"))return null;
  if(d.sh=="dog"||d.sh=="pup"||d.sh=="ghost"){const n=ai.type=="claw"?"hbite":ai.type=="pounce"||ai.type=="phase"?"hpounce":ai.type=="howl"?"hhowl":null;if(!n)return null;const sh=SH[n+(d.sh=="pup"?"P":d.sh=="ghost"?"G":"")];if(!sh)return null;
    const f=ai.st=="wind"?Math.min(3,Math.floor(4*ai.t/Math.max(.01,ai.w))):4+Math.min(3,Math.floor(4*ai.t/Math.max(.01,ai.a||.3)));return{sh,f}}
  if(d.sh!="brute"&&d.sh!="boss")return null;const n=ai.type=="slam"?"oslam":ai.type=="claw"?"oclaw":null;if(!n)return null;const sh=SH[n+(d.sh=="boss"?"B":"")];if(!sh)return null;
  const f=ai.st=="wind"?Math.min(4,Math.floor(5*ai.t/Math.max(.01,ai.w))):5+Math.min(2,Math.floor(3*ai.t/Math.max(.01,ai.a||.3)));return{sh,f}}
function drawDog(d){
  const bb=d.sh=="breaker",pd=isPd(d),mw=d.type=="maw",rn=bb||pd||mw||d.sh=="ronin",sh=rn?foeSheet(d.sh,"run")||SH.dog:SH[d.sh];if(!sh)return;const fa=foeAnim(d),as=fa||atkSheet(d);
  if(d.spawn>0){const p=1-d.spawn/.45,R=d.r*2.2;g.save();g.globalCompositeOperation="lighter";g.strokeStyle="rgba(200,40,90,"+(1-p*.5)+")";g.lineWidth=4;g.setLineDash([10,8]);g.lineDashOffset=time*60;g.beginPath();g.ellipse(d.x,d.y+8,R,R*.4,0,0,TAU);g.stroke();g.setLineDash([]);g.restore();glow(d.x,d.y,R*1.4,"#c02a5a",.6*(1-p));if(Math.random()<.6)P({x:d.x+rnd(-R,R),y:d.y+8,vy:-160,life:.45,size:5,col:"#ff4a7a",glow:true})}
  if(d.trail)for(const r of d.trail){g.save();g.globalCompositeOperation="lighter";g.translate(r.x,r.y);sprite(rn&&foeSheet(d.sh,"dash")||sh,0,0,r.fx||0,r.fy||1,r.fr,d.sc,1,1,true,r.a*r.t/.22*(d.ghostA!=null?.6:1));g.restore()}
  if(d.frenzy>0)glow(d.x,d.y-10,d.r*2,"#ff2a3a",.35+.15*Math.sin(time*14));
  const z=d.z||0;const a=d.spawn>0?1-d.spawn/.45:1;
  shadow(d.x,d.y+(d.type=="boss"?30:10),d.r*1.3*(1-z/140),.35*a*(1-z/120));
  const bob=Math.abs(Math.sin(d.anim))*2,fr=1+Math.floor(d.anim*.8)%6,lean=d.stun>0?Math.sin(time*40)*.08:0;
  const jx=hitstop>0&&d.flash>0?rnd(-6,6):0;g.save();g.translate(d.x+jx,d.y-bob-z);g.rotate(d.air?(d.fx<0?1:-1)*Math.min(1.15,z/70)+Math.sin(time*22)*.08:lean+(z>0?-(d.fx||0)*.25:0));g.scale(1+d.sq*.35,1-d.sq*.3);
  const wn=d.ai&&d.ai.st=="wind",cr=wn?1+.12*(d.ai.t/d.ai.w):1;tintNow=hitTint(d);sprite(as?as.sh:sh,0,0,d.fx||0,d.fy||1,as?as.f:wn?0:fr,d.sc,(d.spawn>0?1+d.spawn:1)*(as?1:cr),(d.spawn>0?1-d.spawn:1)/(as?1:cr),d.flash>0||(wn&&Math.floor(time*16)%2==0&&d.ai.t>d.ai.w*.82),a*(d.ghostA!=null?Math.max(.05,d.ghostA):1));tintNow=null;g.restore();
  // the ronin's cut: the same drawn slash the cats use, in plain steel. It runs through the strike and the start of the recovery
  if(rn&&d.ai&&(d.ai.type=="iai"||d.ai.type=="iai2")&&(d.ai.st=="act"||d.ai.st=="rec")){const e=d.ai.t+(d.ai.st=="rec"?d.ai.a:0);if(e<.3){const s=d.ai.type=="iai"?1:-1;g.save();g.translate(d.x+Math.cos(d.ai.a0)*14,d.y-14+Math.sin(d.ai.a0)*10);g.scale(1,.82);slashSpr(4,0,0,210,d.ai.a0,1,1,s,Math.min(16,3+Math.floor(e/.3*14)));g.restore()}}
  if(bb&&d.ai&&d.ai.type=="cleave"&&(d.ai.st=="act"||d.ai.st=="rec")){const e=d.ai.t+(d.ai.st=="rec"?d.ai.a:0);if(e<.36){g.save();g.translate(d.x+Math.cos(d.ai.a0)*16,d.y-20+Math.sin(d.ai.a0)*12);g.scale(1,.82);slashSpr(4,0,0,300,d.ai.a0,1,1,1,Math.min(16,3+Math.floor(e/.36*14)));g.restore()}}
  if(pd)pdOver(d);
  if(d.fire>0)glow(d.x,d.y-10,d.r*1.6,"#ff8a1f",.5);if(d.cold>0){glow(d.x,d.y-10,d.r*1.9,"#8fe6ff",.6);if(Math.random()<.15)P({x:d.x+rnd(-d.r,d.r),y:d.y-rnd(0,d.r*1.5),vy:20,life:.6,size:3,col:"#e8fbff",glow:true,shape:"star"})}if(d.el){glow(d.x,d.y-10,d.r*1.9,"#c04aff",.45+.15*Math.sin(time*8));if(Math.random()<.3)P({x:d.x+rnd(-d.r,d.r),y:d.y-d.r,vy:-60,life:.5,size:4,col:"#c04aff",glow:true})}if(d.type=="boss")glow(d.x,d.y-20,d.r*2.4,"#ff2a4a",.4);
  if(d.max>2&&!mw){const w=d.r*1.8;const by=d.y-z-(pd?122:bb?118:rn?100:d.r*2.1);g.fillStyle="#000a";g.fillRect(d.x-w/2,by,w,7);g.fillStyle=d.type=="boss"?"#ff4a4a":"#ff8fa3";g.fillRect(d.x-w/2+1,by+1,(w-2)*Math.max(0,d.hp/d.max),5)}
  if(d.stun>0&&!mw)txt("✦",d.x,d.y-z-(pd?128:bb?124:rn?106:d.r*2.2),22,"#fff6a0");
}
function drawSword(k){
  if(k.down||((k.atk>0||k.rush)&&slashSh(k.c,k.cos)))return;const col=PC[k.c],a=k.swA,giant=k.pw=="giant",L=giant?100:74,act=k.atk>0||k.charging||k.rush;
  const ca=Math.cos(a),sa=Math.sin(a),hx=k.x+ca*10,hy=k.y-16+sa*8,tx=k.x+ca*(10+L),ty=k.y-16+sa*(8+L)*.8;
  const line=(x1,y1,x2,y2)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const z=64*(giant?2.3:1.62),fl=ca<0?-1:1;if(act)glow((hx+tx)/2,(hy+ty)/2,64,col.glow,.45+.15*Math.sin(time*30));
  g.save();g.translate(hx,hy);g.rotate(Math.atan2(sa*.8,ca));vfx(12,z*.3,0,z,0,1,1,fl);g.restore()}
let LC,lg;
function setView(w,h){if(w==W&&h==H)return;W=c.width=w;H=c.height=h;LC=null;if(typeof hwNight=="function")hwC=null;if(typeof UI!="undefined")UI.cut=0}
function lightPass(){
  if(!LC){LC=document.createElement("canvas");LC.width=W/2;LC.height=H/2;lg=LC.getContext("2d")}
  const t=clamp(dim,0,1),b=blood,st=calm?0:storm*110,mix=(n,r,d)=>Math.round(clamp(lerp(lerp(n,r,b),d,t)+st,0,255));
  lg.setTransform(1,0,0,1,0,0);lg.globalAlpha=1;lg.globalCompositeOperation="source-over";lg.fillStyle="rgb("+mix(92,120,34)+","+mix(100,62,36)+","+mix(168,92,78)+")";lg.fillRect(0,0,W/2,H/2);
  applyCam(lg,.5);lg.globalCompositeOperation="lighter";
  const L=(x,y,r,col,a=1)=>{lg.globalAlpha=clamp(a,0,1);lg.drawImage(glowSpr(col),x-r,y-r,r*2,r*2)};
  // the garden view and paper screens light themselves
  lg.globalAlpha=1-t*.45;lg.fillStyle="#a89c70";lg.fillRect(HOLE.x,HOLE.y,HOLE.w,HOLE.h);lg.fillStyle="#7a5230";lg.fillRect(16,52,378,156);lg.fillRect(WW-394,52,378,156);
  // moonlight falling across the mats
  const mg=lg.createLinearGradient(0,AY0,0,AY0+430);mg.addColorStop(0,b>.5?"#c0402e":"#7f94d8");mg.addColorStop(1,"#00000000");lg.fillStyle=mg;lg.globalAlpha=(.62+.06*Math.sin(time*.7))*(1-t*.6);for(let q=0;q<4;q++){const x=HOLE.x+14+q*205;lg.beginPath();lg.moveTo(x,AY0-24);lg.lineTo(x+176,AY0-24);lg.lineTo(x+110,AY0+430);lg.lineTo(x-110,AY0+430);lg.fill()}
  const flick=.85+.15*Math.sin(time*7+Math.sin(time*2.3)*3);
  for(let q=0;q<8;q++)L(102+q*205,100,250,"#ff9a4a",.6*flick);for(const p of props)if(p.t=="lamp")L(p.x,p.y-20,300,"#ffa050",.85*flick*(1-Math.min(.6,Math.abs(p.w)*.5)));
  for(const k of cats){if(k.down)continue;const c=PC[k.c];L(k.x,k.y-10,k.charging?280:170,c.glow,.5+(k.charging?k.chg*.4:0)+(k.atk>0?.3:0));if(k.rush)L(k.x,k.y,340,c.glow,1)}
  for(const f of fxs)if(f.k=="sw"){const m=lerp(f.a0,f.a1,.75);L(f.x+Math.cos(m)*f.R*.8,f.y+Math.sin(m)*f.R*.6,230,STC[f.st].m,.9*f.t/f.m)}else if(f.k=="rib")L((f.x1+f.x2)/2,(f.y1+f.y2)/2,320,STC[f.st].m,.8*f.t/f.m);
  for(const f of fxs)if(f.k=="arc"){const m=(f.a0+f.a1)/2;L(f.x+Math.cos(m)*f.r,f.y+Math.sin(m)*f.r*.8,170,f.gl,.9*f.t/f.m)}
  for(const w of waves)L(w.x,w.y-14,200*w.sz,w.type?PW[w.type].col:PC[w.o.c].glow,.9);
  for(const b of bolts){const a=b.t/b.m,n=b.pts.length;for(let i=0;i<n;i+=Math.max(1,Math.floor(n/4))){const p=b.pts[i];L(p.x,p.y,200,b.col,.8*a)}}
  for(const e of eps)L(e.x,e.y-12,150,e.col,.9);for(const z of zones)if(!z.done)L(z.x,z.y,z.r*1.8,z.slam?"#ff7a3a":"#c04aff",.4+.4*(1-z.t/z.m));for(const d of dogs){L(d.x,d.y-12,d.r*3.2,d.ai&&d.ai.st=="wind"?"#ff3a4a":"#a03060",d.ai&&d.ai.st=="wind"?.9:.35)}
  for(const b of MAW.burn)L(b.x,b.y,110,"#ff7a1f",.5*Math.min(1,b.t/.5));for(const f of fires)L(f.x,f.y,130,"#ff7a1f",.7*Math.min(1,f.t/.8));
  for(const p of drops)L(p.x,p.y-14,100,(p.t=="fish"?"#ff8fa3":PW[p.t].col),.7);
  for(const d of dogs){if(d.fire>0)L(d.x,d.y-10,120,"#ff8a1f",.8);else if(d.sh=="ghost")L(d.x,d.y-10,110,"#b57cff",.7);else if(d.type=="boss")L(d.x,d.y-10,200,"#ff4a4a",.55);else if(isPd(d))L(d.x,d.y-34,d.type=="puppet"?100:130,d.rage||d.type=="puppet"?"#ff9a90":"#ffe4d8",.75)}
  for(const p of pulses)L(p.x,p.y,p.r,p.col,p.a*p.t/p.m);
  lg.globalAlpha=1;
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation="multiply";g.imageSmoothingEnabled=true;g.drawImage(LC,0,0,W,H);g.restore();g.imageSmoothingEnabled=false}
function drawDrop(p){
  const info=p.t=="fish"?{col:"#ff8fa3"}:PW[p.t],y=p.y-14-(p.z||0)+Math.sin(p.bob)*4;
  if(p.life<3&&!(p.pull>0)&&Math.floor(time*10)%2)return;
  if(p.t=="coin"){const z=p.z||0;shadow(p.x,p.y+8,9,.3);glow(p.x,p.y-8-z,26,"#ffd24a",.35);icon("coin",p.x,p.y-8-z,30,0,Math.cos(p.bob*1.7)||.1);return}
  shadow(p.x,p.y+8,16,.3);glow(p.x,y,52,info.col,.5+.2*Math.sin(p.bob*2));
  p.age=(p.age||0)+.016;const u=clamp(p.age/.35,0,1),pop=back(u,3),turn=p.t=="bounce"?time*5:Math.sin(p.bob*.7)*.12,pul=1+Math.sin(p.bob*1.6)*.05;
  g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.35;g.translate(p.x,y);g.fillStyle=info.col;for(let q=0;q<5;q++){const a=time*.9+q*TAU/5;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*42*pop,Math.sin(a)*42*pop);g.lineTo(Math.cos(a+.32)*42*pop,Math.sin(a+.32)*42*pop);g.fill()}g.restore();
  icon(p.t,p.x,y-4-(1-u)*40*Math.sin(u*Math.PI),(p.t=="bheart"||p.t=="ikey"?66*(1+Math.max(0,Math.sin(time*7))*.1):50)*pop*pul,turn,p.t=="bounce"?1:1,1);
  if(Math.random()<.1)P({x:p.x+rnd(-14,14),y:y+rnd(-14,14),vy:-30,life:.5,size:3,col:info.col,glow:true});
}
function draw(){
  g.imageSmoothingEnabled=false;g.save();
  applyCam(g);drawStage();
  for(const c of cracks){g.strokeStyle="rgba(40,20,10,"+(.6*c.t/c.m)+")";g.lineWidth=3;g.beginPath();g.moveTo(c.x,c.y);g.lineTo(c.x+Math.cos(c.a)*c.L,c.y+Math.sin(c.a)*c.L*.6);g.stroke()}
  for(const w of shocks){const a=1-w.r/w.max;g.save();g.globalCompositeOperation="lighter";g.strokeStyle="rgba(255,140,60,"+(.9*a)+")";g.lineWidth=14*a+4;g.beginPath();g.ellipse(w.x,w.y,w.r,w.r*.8,0,0,TAU);g.stroke();g.strokeStyle="rgba(255,240,200,"+a+")";g.lineWidth=3;g.stroke();g.restore()}
  for(const z of zones)drawZone(z);
  for(const d of dogs)drawTele(d);
  mwFloor();for(const f of fires){glow(f.x,f.y,f.r*2.2,"#ff7a1f",.5*Math.min(1,f.t/.8))}
  const act=drawnBurns();for(const k of cats)act.push({y:k.y+(k.over||0),f:()=>drawCat(k)});for(const d of dogs)act.push({y:d.y,f:()=>drawDog(d)});for(const p of drops)act.push({y:p.y,f:()=>drawDrop(p)});for(const p of props)if(!p.seen||p.seen())act.push({y:p.y-(p.t=="cushion"?30:0),f:()=>drawProp(p)});for(const d of debris)act.push({y:d.y,f:()=>drawDebris(d)});for(const c of corpses)act.push({y:c.y,f:()=>drawCorpse(c)});
  act.sort((a,b)=>a.y-b.y);act.forEach(o=>o.f());
  for(const e of eps)drawEp(e);
  lightPass();for(const p of props)if(p.t=="lamp")glow(p.x,p.y-34,46,"#ffc070",.55);drawGhosts();drawLocks();
  for(const f of fxs)if(f.k!='screen'){if(f.own){if(f.st<4){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.3;const w=f.x;drawFx(Object.assign({},f,{soft:1}));g.restore()}}else drawFx(f)}
  drawThreads();
  for(const w of waves)drawWave(w);
  for(const b of bolts)drawBolt(b);
  for(const r of rings){const a=r.t/r.m,rad=lerp(r.max,r.r,a*a);g.save();g.globalCompositeOperation="lighter";g.globalAlpha=a;g.strokeStyle=r.col;g.lineWidth=r.w*a+1;g.beginPath();g.ellipse(r.x,r.y,rad,rad*.7,0,0,TAU);g.stroke();g.restore()}
  for(const p of parts)drawPart(p);drawPetals();drawImpact();
  for(const f of floaters){const a=f.t/f.m,pop=a>.8?1+(a-.8)*3:1;g.save();g.globalAlpha=Math.min(1,a*2.5);g.translate(f.x,f.y-(1-a)*(f.big?36:46));g.scale(pop,pop);txt(f.s,0,0,f.big?32:24,f.col);g.restore()}drawHits();
  g.restore();
  for(const f of fxs)if(f.k=='screen')drawScreenFx(f);
  if(flashA>0&&!calm){g.save();g.globalAlpha=flashA*.6;g.fillStyle="#fff";g.fillRect(0,0,W,H);g.restore()}
  if(cats.some(k=>k.hp<=1&&!k.down)){g.save();const a=.1+.08*Math.sin(time*6),v=g.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,W*.6);v.addColorStop(0,"#0000");v.addColorStop(1,"rgba(255,40,60,"+a*3+")");g.fillStyle=v;g.fillRect(0,0,W,H);g.restore()}
  if(tscale<.97){const h=(1-tscale)*64;g.fillStyle="#0a0510";g.fillRect(0,H-h,W,h);g.fillRect(0,0,W,h)}
  drawHUD();drawMates();drawSeatHint();drawCombo();callouts.forEach(drawCallout);
  drawBanner();
}
/* one line of plain words and key caps, centred on x. "[F]" draws a key. */
const PSK={Square:"#f0a0d8",Triangle:"#6fe0b8",Circle:"#ff7a86",Cross:"#8fb8ff"};
function hintRow(str,x,y,sz=22,al="center"){
  const parts=str.split(/(\[[^\]]+\])/).filter(Boolean).map(t=>t[0]=="["?{k:t.slice(1,-1)}:{t}),h=sz*1.55;let w=0;
  for(const p of parts){g.font=(p.k?sz*.95:sz)*BZ+"px "+BODY;p.w=PSK[p.k]?h:p.k?Math.max(h,g.measureText(p.k).width+sz*.8):g.measureText(p.t).width;w+=p.w}
  let q=al=="left"?x:al=="right"?x-w:x-w/2;
  for(const p of parts){
    if(p.k&&PSK[p.k]){// a PlayStation button: dark disc, coloured shape
      const X=q+h/2,Y=y,z=h*.25;g.fillStyle="#0a0610";g.beginPath();g.arc(X,Y+3,h/2,0,TAU);g.fill();g.fillStyle="#2c2a38";g.beginPath();g.arc(X,Y,h/2,0,TAU);g.fill();g.strokeStyle=PSK[p.k];g.lineWidth=Math.max(2,h*.09);g.lineJoin="round";g.lineCap="round";g.beginPath();
      if(p.k=="Square")g.rect(X-z*.85,Y-z*.85,z*1.7,z*1.7);else if(p.k=="Circle")g.arc(X,Y,z,0,TAU);else if(p.k=="Triangle"){g.moveTo(X,Y-z*1.1);g.lineTo(X+z*1.05,Y+z*.75);g.lineTo(X-z*1.05,Y+z*.75);g.closePath()}else{g.moveTo(X-z*.8,Y-z*.8);g.lineTo(X+z*.8,Y+z*.8);g.moveTo(X+z*.8,Y-z*.8);g.lineTo(X-z*.8,Y+z*.8)}g.stroke()}
    else if(p.k){g.fillStyle="#0a0610";g.beginPath();g.roundRect(q,y-h/2+4,p.w,h,6);g.fill();g.fillStyle="#fff4e0";g.beginPath();g.roundRect(q,y-h/2,p.w,h-2,6);g.fill();
      g.font=sz*.95*BZ+"px "+BODY;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#2a1620";g.fillText(p.k,q+p.w/2,y);g.textBaseline="alphabetic"}
    else{g.font=sz*BZ+"px "+BODY;g.textAlign="left";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=4;g.strokeStyle="#12080e";g.strokeText(p.t,q,y);g.fillStyle="#fff4e0";g.fillText(p.t,q,y);g.textBaseline="alphabetic"}
    q+=p.w}}
/* the two lines of controls shown on the cat menu and while paused */
function keyRows(k){
  if(k=="pad")return["[Left stick]  Move      "+pb("t")+"  Attack      "+pb("h")+"  Heavy      "+pb("a")+"  Dodge      "+pb("j")+"  Jump",pb("m")+" + "+pb("h")+"  Moon Rush      "+pb("run")+"  Sprint      "+pb("l")+"  Spin      "+pb("k")+"  Lock on      "+pb("e")+"  Emote      ["+padNames()[0]+"]  Pause"];
  if(k=="kb1")return["[\u2190] [\u2191] [\u2193] [\u2192]  Move      [/]  Attack      [']  Heavy      [.]  Dodge      [O]  Jump      [K] + [']  Moon Rush","[Right Shift]  Sprint      [;]  Spin      [L]  Lock on      [,]  Emote"];
  return["[W] [A] [S] [D]  Move      [Left click]  Attack      [Right click]  Heavy      [G]  Dodge      [Space]  Jump      [X] + [Right click]  Moon Rush","[Shift]  Sprint      [V]  Spin      [Middle click]  Lock on      [R]  Emote      No mouse: [F] [Q] [T]"]}
function devKind(d){return d&&d.startsWith("pad")?"pad":isNet(d)?"net":d}
let last=performance.now();
function frame(n){
  const dt=Math.min(.05,(n-last)/1000);last=n;
  if(stillLoading()){drawLoading();requestAnimationFrame(frame);return}
  uiTick(dt);padPause();
  if(NET.role=="client"){clientFrame(dt);drawCut();requestAnimationFrame(frame);return}
  if(state=="menu"){time+=dt;updateStage(dt);updateCam(dt,true);menuInput();drawMenu()}
  else{
    if(!paused&&state=="play"){if(typeof COOP==="undefined"||!COOP.selecting())update(dt)}else time+=dt;if(!paused)updateCam(dt);
    overTick(dt);if(state=="menu"){drawMenu();requestAnimationFrame(frame);return}
    draw();
    if(paused)drawPause();
    if(state=="over")drawOver();
  }
  drawCut();if(NET.role=="host")hostStep();requestAnimationFrame(frame);
}
addEventListener("blur",()=>{if(state=="play"&&!NET.role)paused=true});
/* the short sheets come first, with the opener's few long ones; see anim.js for the order after that */
const BASE=[["cat0","orange"],["cat1","gray"],["cat2","black"],["cat3","white"],["dog","demon"],["brute","oni"],["boom","boom"],["lantern","lantern"],["cushion","cushion"],["bonsai","bonsai"],["slash0","slash_orange"],["slash1","slash_gray"],["slash2","slash_black"],["slash3","slash_white"],["ui","ui"],["icons","icons"],["vfx","vfx"],["slashA","slash_anim"],["tfx","thread_fx"],["ex0","extra_orange"],["ex1","extra_gray"],["ex2","extra_black"],["ex3","extra_white"],["floor","floor"],["oslam","oni_slam"],["oclaw","oni_claw"],["hbite","demon_bite"],["hpounce","demon_pounce"],["hhowl","demon_howl"],["run0","run_orange"],["run1","run_gray"],["run2","run_black"],["run3","run_white"],["dash0","dash_orange"],["dash1","dash_gray"],["dash2","dash_black"],["dash3","dash_white"]];LD.base={got:0,all:BASE.length};
/* the first five outfits of each cat. A few were never drawn, so they are not asked for */
const NOWEAR=["black5","white1","white2","white3","white4","white5"];
function loadWear(){if(LD.wear)return LD.wear.p;const D=LD.wear={got:0,all:0},L=[],get=(n,f)=>{D.all++;L.push(load(n,"assets/costumes/"+f+".webp").then(()=>{D.got++}))};
  CATK.forEach((ck,c)=>{for(let i=1;i<=5;i++)if(!NOWEAR.includes(ck+i)){get("cw"+c+i,ck+i);get("cs"+c+i,ck+i+"_slash")}});D.all++;
  return D.p=Promise.all(L).then(()=>{const S=(img)=>img?{img,cell:img.height/8,flash:flashed(img)}:null;SH.cos=[0,1,2,3].map(c=>[null,1,2,3,4,5].map(i=>i&&IMG["cw"+c+i]?{w:fitCat(S(IMG["cw"+c+i]),c,i),s:fitCat(S(IMG["cs"+c+i]),c,i)}:null));D.got++})}
/* pictures can beat the last scripts on a slow line, so both have to be in */
const scriptsIn=new Promise(r=>document.readyState=="loading"?addEventListener("DOMContentLoaded",()=>r()):r());
Promise.all([scriptsIn,loadSet("first"),...BASE.map(([n,f])=>load(n,"assets/"+f+".webp").then(()=>{LD.base.got++}))]).then(()=>{buildSheets();loadSet("story").then(()=>loadSet("swarm")).then(loadWear).then(()=>loadSet("fits"))});
requestAnimationFrame(frame);
window.__bcw={get combo(){return combo},set combo(v){combo=v;comboT=2.2},set wave(v){wave=v},get state(){return state},get cats(){return cats},get dogs(){return dogs},get wave(){return wave},get waves(){return waves},get drops(){return drops},get coins(){return SAVE.coins},newGame,joined,slots,spawnDog,mkDrop,get paused(){return paused}};



