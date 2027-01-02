"use strict";
/* ONLINE: one player hosts and runs the real game; friends join with a room code, send their controls, and get the
   action streamed back over a direct browser-to-browser link (PeerJS introduces the two sides, then steps out).
   A joined player's own cat moves and slashes on their screen at once, and is gently corrected from the host. */
const NET={v:9,owns:new Map(),role:null,code:"",peer:null,conns:new Map(),conn:null,pid:0,next:1,inp:new Map(),ev:[],up:false,dep:0,own:null,gid:0,sT:0,snaps:[],seq:0,cnt:{},hist:new Map(),off:null,rtt:80,err:"",busy:false,panel:false,lastRx:0,cfg:window.__netcfg||{}};
const NPRE="katana-cats-v1-",isNet=d=>!!d&&d.startsWith("net:"),devPid=d=>+d.split(":")[1];
/* is this cat played on this device? */
function mineCat(k){return !NET.role||!isNet(slots[k.i].dev)&&!!slots[k.i].dev}
const n2=v=>Math.round(v*100)/100;
function tidy(v){if(typeof v=="number")return Number.isFinite(v)?n2(v):0;if(Array.isArray(v))return v.map(tidy);if(v&&typeof v=="object"){if(v instanceof Set)return 0;const o={};for(const k in v)if(k[0]!="_")o[k]=tidy(v[k]);return o}return v}

/* ---------- effects: the host notes each one it starts, and friends replay the list ---------- */
const LOGF={burst,ring,floatText,addShake,kick,impactFrame,splat,gash,gust,pulse,mkBolt,fxSpr,cutFx,tone,noise};
function note(e){(NET.own||NET.ev).push(e)}
function logged(name,fn){return function(...a){const on=NET.role=="host"&&NET.up&&!NET.dep;if(on)note([name,...tidy(a)]);NET.dep++;try{return fn.apply(null,a)}finally{NET.dep--;if(NET.role=="host"){if(name=="fxSpr"&&fxs.length)fxs[fxs.length-1]._n=1;if(name=="ring"&&rings.length)rings[rings.length-1]._n=1}}}}
burst=logged("burst",burst);ring=logged("ring",ring);floatText=logged("floatText",floatText);addShake=logged("addShake",addShake);kick=logged("kick",kick);impactFrame=logged("impactFrame",impactFrame);splat=logged("splat",splat);gash=logged("gash",gash);gust=logged("gust",gust);pulse=logged("pulse",pulse);mkBolt=logged("mkBolt",mkBolt);fxSpr=logged("fxSpr",fxSpr);cutFx=logged("cutFx",cutFx);tone=logged("tone",tone);noise=logged("noise",noise);
for(const k in SFX){const f=SFX[k];SFX[k]=(...a)=>{if(NET.role=="host"&&NET.up&&!NET.dep)note(["sfx",k,...a]);NET.dep++;try{f(...a)}finally{NET.dep--}}}
P=(f=>o=>{if(NET.role=="host"&&NET.up&&!NET.dep)note(["P",n2(o.x||0),n2(o.y||0),Math.round(o.vx||0),Math.round(o.vy||0),n2(o.life||.5),n2(o.size||4),o.col||"#fff",o.grav||0,o.drag||.9,o.glow?1:0,o.shape||"c"]);f(o)})(P);
ghost=(f=>(k,a,t)=>{if(NET.role=="host"&&NET.up&&!NET.dep)note(["gh",k.i,a,t]);f(k,a,t)})(ghost);
trail=(f=>(d,a)=>{if(NET.role=="host"&&NET.up&&!NET.dep)note(["tr",d.id,a]);f(d,a)})(trail);
slice=(f=>(d,x,y)=>{if(NET.role=="host"&&NET.up&&!NET.dep)note(["sl",d.id,n2(x),n2(y)]);NET.dep++;try{f(d,x,y)}finally{NET.dep--}})(slice);
thunder=(f=>()=>{NET.dep++;try{f()}finally{NET.dep--}})(thunder);
hitProps=(f=>(x,y,R,a,col,set)=>{if(NET.role=="client"&&!NET.replay)return 0;const nd=drops.length;NET.dep++;let n;try{n=f(x,y,R,a,col,set)}finally{NET.dep--}if(NET.role=="client")drops.length=Math.min(drops.length,nd);else if(n&&NET.role=="host"&&NET.up&&!NET.dep)note(["hp",n2(x),n2(y),n2(R),n2(a),col]);return n})(hitProps);
/* on a friend's screen only the host decides what gets hit */
slashHit=(f=>(k,d,s)=>{if(NET.role!="client")f(k,d,s)})(slashHit);fireWaves=(f=>(...a)=>{if(NET.role!="client")f(...a)})(fireWaves);
/* effects that belong to one player's own press are bundled, so that player does not see or hear them twice */
const owned=f=>(k,...a)=>{if(NET.role!="host"||!NET.up||NET.own)return f(k,...a);NET.own=[];try{f(k,...a)}finally{const e=NET.own;NET.own=null;if(e.length)NET.ev.push(["@",k.i,e])}};
startSlash=owned(startSlash);dashCat=owned(dashCat);

/* ---------- controls ---------- */
/* what a friend sends for each device: move, aim, held buttons, then a running count of each press */
/* jp, slp, srp came with the Wukong layout (01-01); a friend on the old build sends none, and counts it never sent read as no press */
const TAPS=["tp","ap","ep","sp","hp","lp","kp","okp","bkp","swp","jp","slp","srp"],NOIN=Array(5+TAPS.length).fill(0);
const readLocal=readDev,localDevs=allDevs;
readDev=dev=>{if(!isNet(dev))return readLocal(dev);
  const r=NET.inp.get(dev)||NOIN,o={x:r[0],y:r[1],ax:r[2],ay:r[3],t:!!(r[4]&1),a:!!(r[4]&2),run:!!(r[4]&4),h:!!(r[4]&8),m:r[4]&32?!!(r[4]&16):undefined,st:false,e:false},pv=dst[dev]||(dst[dev]={c:NOIN.slice(5)});
  TAPS.forEach((n,i)=>{const v=r[5+i]??0;o[n]=v!=pv.c[i];pv.c[i]=v});
  o.nx=o.x>.6?1:o.x<-.6?-1:0;o.nxp=o.nx&&o.nx!=pv.nx?o.nx:0;o.ny=o.y>.6?1:o.y<-.6?-1:0;o.nyp=o.ny&&o.ny!=pv.ny?o.ny:0;pv.nx=o.nx;pv.ny=o.ny;return o};
allDevs=()=>NET.role=="host"?localDevs().concat([...NET.inp.keys()]):localDevs();
startGame=(f=>()=>{if(NET.role=="client"){if(state=="over")overEnter();else NET.startN=(NET.startN||0)+1;return}if(NET.panel)return;f()})(startGame);
newGame=(f=>()=>{NET.gid++;f()})(newGame);
const firstDev=()=>TOUCH.on?"touch":pads().length?"pad"+pads()[0].index:"kb0";
function seat(dev){// give a device a chair; in the middle of a fight it drops straight in
  let i=slots.findIndex(q=>q.dev==dev);if(i>=0)return i;i=slots.findIndex(q=>!q.dev);if(i<0)return -1;
  const q=slots[i],used=slots.filter(z=>z!==q&&z.dev).map(z=>z.ch);q.dev=dev;q.ready=false;q.ch=[i,0,1,2,3].find(c=>!used.includes(c));wearStart(q);SFX.join();
  if(state=="play"){q.ready=joined[i]=true;const m=cats.find(k=>!k.down)||cats[0]||{x:WW/2,y:WH/2},k=mkCat(i,clamp(m.x+rnd(-70,70),AX0,AX1),clamp(m.y+60,AY0,AY1));k.c=q.ch;k.cos=q.cos;k.lv=cats.length?Math.min(...cats.map(z=>z.lv)):0;gear(k,q);k.inv=2.5;cats.push(k);cats.sort((a,b)=>a.i-b.i);NET.up=true;ring(k.x,k.y,150,PC[k.c].glow,.5,8);floatText(k.x,k.y-60,PC[k.c].n+" joined",PC[k.c].glow,true);SFX.join();NET.up=false}
  return i}
function unseat(pid){slots.forEach((q,i)=>{if(isNet(q.dev)&&devPid(q.dev)==pid){q.dev=null;q.ready=false;joined[i]=false;const k=cats.find(z=>z.i==i);if(k){endSwing(k);cats=cats.filter(z=>z!==k);if(state=="play")floatText(k.x,k.y-60,PC[k.c].n+" left","#ffd1dc",true)}}});for(const d of[...NET.inp.keys()])if(devPid(d)==pid)NET.inp.delete(d);if(state!="menu"&&!cats.length)toMenu()}

/* ---------- host: pack the world ---------- */
const CF="i c cos lv x y vx vy fx fy hp inv chg charging dA dx dy anim pw pwc shield down rev sq lean hurt kills atk atkM atkN atkS atkA atkR swA sta tired sprint still dnT cm cmT dash dashCd bl mhp lk bo z ctr".split(" "),
 DF="id type el x y z vx vy fx fy max hp sc sh r flash anim stun fire spawn ghostA frenzy hop sq cold tang rage air jg swarm swarmBoss tier mini hid fl lift arm stT witchLv".split(" "),AF="st type t w a r a0".split(" "),
 WF="id x y vx vy type sz t life".split(" "),ZF="x y r t m slam rain done cancel".split(" "),EF="id x y vx vy col r".split(" ");
const pk=(o,F)=>F.map(f=>{const v=o[f];return typeof v=="number"?n2(v):v===undefined?null:v===true?1:v===false?0:v}),un=(a,F,o={})=>{for(let i=0;i<F.length;i++)o[F[i]]=a[i];return o};
let nid=1;
function pack(){
  for(const L of[dogs,waves,eps,drops])for(const o of L)if(!o.id)o.id=nid++;
  const s={t:Math.round(performance.now()),g:NET.gid,st:state,pa:paused?1:0,sl:slots.map(q=>[q.dev,q.ch,q.cos,q.ready?1:0,q.bl||0]),ack:Object.fromEntries([...NET.conns.values()].map(c=>[c.pid,c.seq||0]))};
  if(state!="menu"){
    s.v=[wave,score,combo,n2(comboT),kills,spawnQ,n2(slow),n2(dim),n2(zoom),n2(hitstop),runCoins,n2(chrono)];s.b=banner?[n2(banner.t),banner.m,banner.s,banner.sub]:0;
    s.c=cats.map(k=>[pk(k,CF),k.emo?[k.emo.row,n2(k.emo.t)]:0,k.rush?[n2(k.rush.t),n2(k.rush.T),...["x1","y1","x2","y2","w","st","sd"].map(f=>n2(k.rush.rib[f]))]:0,k.sw?["x","y","a0","a1","R","w","st","sd"].map(f=>n2(k.sw[f])).concat(k.sw.own?1:0):0]);
    s.d=dogs.map(d=>pk(d,DF).concat(d.ai?pk(d.ai,AF):[]));s.w=waves.map(w=>pk(w,WF).concat(w.o.i));s.z=zones.map(z=>pk(z,ZF));s.e=eps.map(e=>pk(e,EF));
    s.r=drops.map(p=>[p.id,n2(p.x),n2(p.y),p.t,n2(p.life),n2(p.z||0),n2(p.pull||0)]);s.f=fires.map(f=>[n2(f.x),n2(f.y),n2(f.t),f.m,f.r]);s.k=shocks.map(w=>[n2(w.x),n2(w.y),n2(w.r),w.max]);s.h=threads.map(h=>[n2(h.x1),n2(h.y1),n2(h.x2),n2(h.y2),h.st,n2(h.t),h.live?1:0]);s.q=cages.map(c=>[n2(c.x),n2(c.y),n2(c.r),n2(c.a),c.seg.join(""),n2(c.t)]);s.p=props.map(p=>p.cut&&p.grow<=0?1:0).join("")}
  return s}
function hostStep(){// after each game step: pick up effects the game started directly, then send
  for(const f of fxs)if(!f._n){f._n=1;if(f.k!="sw"&&f.k!="rib")NET.ev.push(["fx",tidy(f)])}
  for(const f of rings)if(!f._n){f._n=1;NET.ev.push(["rg",tidy(f)])}for(const f of callouts)if(!f._n){f._n=1;NET.ev.push(["co",tidy(f)])}for(const f of cracks)if(!f._n){f._n=1;NET.ev.push(["ck",tidy(f)])}
  const now=performance.now();if(now-NET.sT<(state=="menu"?60:30))return;NET.sT=now;
  let ev=NET.ev;NET.ev=[];if(ev.length>260)ev=ev.filter(e=>e[0]!="P");if(!NET.conns.size)return;
  const s=pack();s.ev=ev;const m=JSON.stringify(s);
  for(const c of NET.conns.values()){if(!c.open)continue;if(now-c.rx>15000){dropConn(c);continue}const b=c.dataChannel?c.dataChannel.bufferedAmount:0;if(b<400000)try{c.send(m)}catch(e){}}}
update=(f=>dt=>{if(NET.role!="host")return f(dt);NET.up=true;NET.dep=0;try{f(dt)}finally{NET.up=false}})(update);
/* a hidden tab stops drawing, which would freeze every friend, so the host keeps stepping from a worker clock */
function bgClock(){if(NET.wk)return;try{NET.wk=new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),33)"])))}catch(e){return}NET.wk.onmessage=()=>{if(NET.role!="host"||!document.hidden)return;const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(state=="play"&&!paused)update(dt);else if(state=="menu")menuInput();hostStep()}}

/* ---------- friend: play back the world ---------- */
function replay(L){NET.replay=true;NET.dep++;try{for(const e of L)try{
    const n=e[0];if(n=="@"){const k=cats.find(z=>z.i==e[1]);if(!(k&&mineCat(k)&&k._me))replay(e[2]);NET.replay=true}
    else if(n=="P")P({x:e[1],y:e[2],vx:e[3],vy:e[4],life:e[5],size:e[6],col:e[7],grav:e[8],drag:e[9],glow:!!e[10],shape:e[11]});
    else if(n=="sfx"){if(SFX[e[1]])SFX[e[1]](...e.slice(2))}
    else if(n=="gh"){const k=cats.find(z=>z.i==e[1]);if(k&&!(mineCat(k)&&k._me&&!k.rush))ghost(k,e[2],e[3])}
    else if(n=="dm")hitShow(dogs.find(z=>z.id==e[1]),e[2],e[3],e[4],e[5]);
    else if(n=="hp")hitProps(e[1],e[2],e[3],e[4],e[5],null);
    else if(n=="fx")fxs.push(e[1]);else if(n=="rg")rings.push(e[1]);else if(n=="co")callouts.push(e[1]);else if(n=="ck")cracks.push(e[1]);
    else if(n=="tr"){const d=dogs.find(z=>z.id==e[1]);if(d)trail(d,e[2])}
    else if(n=="sl"){const d=dogs.find(z=>z.id==e[1]);if(d)slice(d,e[2],e[3])}
    else if(LOGF[n]){if(n=="addShake"||n=="kick")e[e.length-1]*=.6;const a=e.slice(1);({burst,ring,floatText,addShake,kick,impactFrame,splat,gash,gust,pulse,mkBolt,fxSpr,cutFx,tone,noise})[n](...a)}
  }catch(x){}}finally{NET.dep--;NET.replay=false}}
function rxSnap(m){let s;try{s=JSON.parse(m)}catch(e){return}if(s.hi){NET.pid=s.hi;NET.busy=false;NET.panel=false;panelDraw();return}if(s.no){leaveRoom(s.no);return}
  const now=performance.now();NET.lastRx=now;const o=now-s.t;NET.off=NET.off==null?o:o<NET.off?o:NET.off+(o-NET.off)*.004;NET.jit=lerp(NET.jit||8,Math.min(90,o-NET.off),.06);
  const late=[];NET.now=s;s.rx=now;
  // hits, sounds and sparks play on arrival; things tied to a demon's body wait for that body
  const go=[];for(const e of s.ev||[])(e[0]=="sl"||e[0]=="tr"?late:go).push(e);s.late=late;
  NET.snaps.push(s);if(NET.snaps.length>40)NET.snaps.splice(0,NET.snaps.length-40);if(s.st!="menu"&&state!="menu"&&s.g==NET.gid)replay(go);
  // where the host puts my cat, against where I had it when that control was sent
  const a=s.ack[NET.pid];if(a&&NET.hist.has(a)){const h=NET.hist.get(a);NET.rtt=lerp(NET.rtt,now-h.t,.1);if(s.c)for(const c of s.c){const k=cats.find(z=>z.i==c[0][0]),p=h.p[c[0][0]];if(!k||!p||!k._me)continue;let ex=c[0][4]-p[0],ey=c[0][5]-p[1];const q=Math.hypot(ex,ey);if(q<2)continue;const f=q>150?1:q>60?.35:.14;ex*=f;ey*=f;k.x+=ex;k.y+=ey;for(const r of NET.hist.values())if(r.p[k.i]){r.p[k.i][0]+=ex;r.p[k.i][1]+=ey}}
    for(const n of NET.hist.keys())if(n<a)NET.hist.delete(n);else break}}
const LERPC=["x","y","vx","vy","anim","sq","lean","chg","dnT","rev","still"],LERPD=["x","y","z","anim","ghostA","vx","vy"];
function mix(o,a,b,F,L,u){for(const f of L){const i=F.indexOf(f),p=a[i],q=b[i];if(typeof p=="number"&&typeof q=="number"&&!((f=="x"||f=="y")&&Math.abs(q-p)>170))o[f]=p+(q-p)*u}}
/* counters that run down: ease them too, but never across a restart */
function fall(o,a,b,f,i,u){if(b[i]!=null&&a[i]!=null&&b[i]<a[i])o[f]=a[i]+(b[i]-a[i])*u}
const mySlot=s=>s.sl.map(q=>{const d=q[0];return d&&isNet(d)&&devPid(d)==NET.pid?d.split(":")[2]:d?(isNet(d)?d:"net:0:"+d):null});
function applySlots(s){const d=mySlot(s);s.sl.forEach((q,i)=>{slots[i].dev=d[i];slots[i].ch=q[1];slots[i].cos=q[2];slots[i].ready=!!q[3];slots[i].bl=q[4]||0;joined[i]=!!(d[i]&&q[3])})}
function freshStage(){corpses=[];ghosts=[];debris=[];parts=[];floaters=[];rings=[];bolts=[];fxs=[];pulses=[];callouts=[];cracks=[];cats=[];dogs=[];waves=[];drops=[];shownScore=0;resetProps();STG.dx.clearRect(0,0,WW,WH);cam.x=WW/2;cam.y=(AY0+AY1)/2;cam.z=1.3;NET.hist.clear()}
function clientWorld(rdt){
  const S=NET.snaps;if(!S.length)return;const T=performance.now()-NET.off-(38+Math.min(70,NET.jit*1.6));
  while(S.length>1&&S[1].t<=T){const n=S[1];S.shift();if(n.late.length&&state!="menu")replay(n.late)}
  const A=S[0],B=S[1]||A,u=B===A?0:clamp((T-A.t)/(B.t-A.t),0,1),N=NET.now;
  applySlots(N);paused=!!N.pa;if(A.g!=NET.gid&&A.st!="menu"){NET.gid=A.g;freshStage()}state=A.st;if(state=="menu"||!A.c)return;
  const v=N.v;wave=v[0];score=v[1];if(v[2]>combo)comboPop=1;combo=v[2];comboT=v[3];kills=v[4];spawnQ=v[5];slow=v[6];dim=Math.max(dim,v[7]);zoom=Math.max(zoom,v[8]);coinSync(v[10]);chrono=v[11]||0;banner=A.b?{t:lerp(A.b[0],B.b?B.b[0]:A.b[0],B.b&&B.b[0]<A.b[0]?u:0),m:A.b[1],s:A.b[2],sub:A.b[3]}:null;
  // cats
  cats=A.c.map(ca=>{const id=ca[0][0],k=cats.find(z=>z.i==id)||mkCat(id,ca[0][4],ca[0][5]),cb=B.c&&B.c.find(z=>z[0][0]==id)||ca;if(mineCat(k)){const cn=N.c&&N.c.find(z=>z[0][0]==id)||ca;myCat(k,cn,rdt);return k}
    k._me=false;const hp=k.hp;un(ca[0],CF,k);if(k.hp<hp)k.hudK=1;mix(k,ca[0],cb[0],CF,LERPC,u);for(const f of["atk","dA","hurt","inv"])fall(k,ca[0],cb[0],f,CF.indexOf(f),u);swing(k,ca,cb,u);return k});
  dogs=A.d.map(a=>{const id=a[0],d=dogs.find(z=>z.id==id)||{id},b=B.d&&B.d.find(z=>z[0]==id)||a;un(a,DF,d);mix(d,a,b,DF,LERPD,u);const i=DF.length;const ai=un(a.slice(i),AF,d.ai||{}),b1=b[i],same=b1==a[i]&&b[i+1]==a[i+1]&&b[i+2]>=a[i+2];if(same&&ai.t!=null)ai.t=lerp(a[i+2],b[i+2],u);d.ai=ai;d.sq=d.sq||0;return d});
  const mv=(a,b,F,o)=>{un(a,F,o);o.x+=(o.vx||0)*u*(B.t-A.t)/1000;o.y+=(o.vy||0)*u*(B.t-A.t)/1000;return o};
  waves=A.w.map(a=>{const w=waves.find(z=>z.id==a[0])||{id:a[0],tr:[],hits:new Set()};mv(a,a,WF,w);w.o=cats.find(k=>k.i==a[WF.length])||cats[0];w.tr.push({x:w.x,y:w.y});if(w.tr.length>8)w.tr.shift();return w}).filter(w=>w.o);
  eps=A.e.map(a=>mv(a,a,EF,{}));zones=A.z.map(a=>un(a,ZF));shocks=A.k.map((a,i)=>({x:a[0],y:a[1],r:a[2]+430*u*(B.t-A.t)/1000,max:a[3]}));fires=A.f.map(a=>({x:a[0],y:a[1],t:a[2],m:a[3],r:a[4]}));
  threads=(A.h||[]).map(a=>({x1:a[0],y1:a[1],x2:a[2],y2:a[3],st:a[4],t:a[5]+u*(B.t-A.t)/1000,live:!!a[6]}));cages=(A.q||[]).map((a,i)=>{const b=B.q&&B.q[i];return{x:a[0],y:a[1],r:b&&b[0]==a[0]?lerp(a[2],b[2],u):a[2],a:a[3],seg:[...a[4]].map(Number),t:a[5]}});
  drops=A.r.map(a=>{const p=drops.find(z=>z.id==a[0])||{id:a[0],bob:rnd(0,6)};p.x=a[1];p.y=a[2];p.t=a[3];p.life=a[4];p.z=a[5]||0;p.pull=a[6]||0;return p});
  props.forEach((p,i)=>{const c=A.p[i]=="1";if(c&&!p.cut){p.cut=true;p.grow=0;p.ch=p.t=="pot"?0:20}else if(!c&&p.cut&&p.grow<=0)p.grow=.5})}
/* another player's blade and rush trail */
function swing(k,a,b,u){k.emo=a[1]?{row:a[1][0],t:a[1][1]}:null;const r=a[2],q=b[2];
  if(r){const t=q&&q[0]>=r[0]?u:0;k.rush={t:q?lerp(r[0],q[0],t):r[0],T:r[1]};if(!k._rib||k._rib.sd!=r[8]){k._rib={k:"rib",st:r[7],sd:r[8],w:r[6],m:.42};fxs.push(k._rib)}const f=k._rib;f.x1=r[2];f.y1=r[3];f.x2=q?lerp(r[4],q[4],t):r[4];f.y2=q?lerp(r[5],q[5],t):r[5];f.t=.42}else k.rush=null;
  if(k._local)return;const s=a[3],z=b[3];if(s){if(!k.sw||k.sw.sd!=s[7]){endSwing(k);k.sw=k.swL={k:"sw",m:.13,live:true,own:!!s[8],st:s[6],sd:s[7]};fxs.push(k.sw)}const f=k.sw,t=z&&z[7]==s[7]?u:0;f.t=f.m;["x","y","a0","a1","R","w"].forEach((n,i)=>f[n]=t?lerp(s[i],z[i],t):s[i])}else if(k.sw)endSwing(k)}
/* my own cat: health, powers and hits come from the host, movement and swings happen here first */
const MINE="i c cos lv hp inv chg charging pw pwc shield down rev hurt kills sta tired sprint still dnT bl mhp lk bo z ctr".split(" ");
function myCat(k,c,rdt){
  const h=un(c[0],CF),dt=rdt*(tscale||1),hp=k.hp,first=!k._me;if(first){un(c[0],CF,k);k._me=true;k._local=false;k.atkBuf=0;k.hitSet=new Set();k.sw=null}
  for(const f of MINE)k[f]=h[f];if(k.hp<hp&&!first)k.hudK=1;
  const dev=slots[k.i].dev,i=(!PICK.on&&NET.loc&&NET.loc[dev])||{x:0,y:0,ax:0,ay:0};k.inp=i;swingRemote(k,c);
  const away=(performance.now()-NET.now.rx)/1000+NET.rtt/2000;
  if(k.rush||k.down||h.hurt>.05){// carried by the host: follow closely
    if(k.sw)endSwing(k);k.atk=0;k.dash=0;k.dA=0;k._local=false;const e=1-Math.exp(-rdt*20);k.x+=(clamp(h.x+h.vx*Math.min(.12,away),AX0,AX1)-k.x)*e;k.y+=(clamp(h.y+h.vy*Math.min(.12,away),AY0,AY1)-k.y)*e;k.vx=h.vx;k.vy=h.vy;k.fx=h.fx;k.fy=h.fy;k.anim=h.anim;k.sq=h.sq;return}
  const mag=Math.hypot(i.x,i.y);k.atk=Math.max(0,k.atk-dt);k.atkBuf=Math.max(0,(k.atkBuf||0)-dt);k.cmT-=dt;if(k.cmT<=0)k.cm=0;if(k.atk<=0&&k.sw){endSwing(k)}if(k.atk<=0)k._local=false;
  const spd=(k.charging?0:k.hv>0?90:k.atk>0?200:i.run&&!k.tired&&k.sta>0&&mag>.3?420:260)*(1+.09*bo(k,"quick"));
  if(k.dash>0){k.dash-=dt;k.vx=k.dx*820;k.vy=k.dy*820;k.afterT=(k.afterT||0)-dt;if(k.afterT<=0){k.afterT=.028;ghost(k,.7,.26)}}
  else{const turn=k.atk<=0&&i.x*k.vx+i.y*k.vy<0,f=1-Math.exp(-dt*(k.atk>0?4.5:turn?26:mag>.1?15:11));k.vx+=(i.x*spd-k.vx)*f;k.vy+=(i.y*spd-k.vy)*f}
  if(!paused){k.x=clamp(k.x+k.vx*dt,AX0,AX1);k.y=clamp(k.y+k.vy*dt,AY0,AY1)}
  if(k.atk<=0){if(mag>.2){k.fx=i.x;k.fy=i.y}if(!k.lk&&Math.hypot(i.ax,i.ay)>.35){k.fx=i.ax;k.fy=i.ay}}lockFace(k);
  k.dA=Math.max(0,(k.dA||0)-dt);k.dashCd=Math.max(0,(k.dashCd||0)-dt);k.anim+=dt*Math.hypot(k.vx,k.vy)/22;k.sqv=(k.sqv||0)+((1-k.sq)*420-(k.sqv||0)*22)*dt;k.sq=clamp(k.sq+k.sqv*dt,.55,1.3);const lv=clamp(k.vx/420,-1.6,1.6)*.13;k.lean=(k.lean||0)+(lv-(k.lean||0))*(1-Math.exp(-dt*13));
  if(paused)return;
  if(i.ap&&k.dashCd<=0){dashCat(k,i);k._local=false}
  {const a=i.tp&&swingAsk(k,""),b=i.lp&&swingAsk(k,"s"),d=heavyStep(k,i,rdt);if(a||b||d)k._local=true;else if(k.atk<=0&&k.atkBuf>0){startSlash(k,k.bufK);k._local=true}}
  if(k.atk>0)swingStep(k,dt);else{const sd=k.fx<-.2?-1:k.fx>.2?1:(k.sd||1),low=Math.hypot(k.vx,k.vy)>60||k.charging?Math.PI-.3:.42;k.sd=sd;k.swA+=angDiff((sd>0?low:Math.PI-low)+Math.sin(time*2+k.i)*.05,k.swA)*Math.min(1,dt*14)}
  for(const f of MINE)k[f]=h[f]}
function swingRemote(k,c){const l=k._local;k._local=true;swing(k,c,c,0);k._local=l}
function sendInput(){// every device on this machine, 40 times a second, or at once when something changes
  const L=NET.loc={},d={};for(const v of localDevs()){const o=readLocal(v),c=NET.cnt[v]||(NET.cnt[v]=NOIN.slice(5));const shop=SHOP.open;if(!NET.panel&&!shop)TAPS.forEach((n,i)=>{if(o[n])c[i]++});else if(!shop)o.x=o.y=0;L[v]=o;const st=v==firstDev()?NET.startN||0:0;d[v]=[...(shop?[0,0,0,0,0]:[n2(o.x),n2(o.y),n2(o.ax),n2(o.ay),(o.t?1:0)|(o.a?2:0)|(o.run?4:0)|(o.h?8:0)|(o.m?16:0)|(o.m===undefined?0:32)]),...c.map((z,i)=>i==3?z+st:z)]}
  const m=JSON.stringify(d),now=performance.now();if(!NET.conn||!NET.conn.open||(m==NET.lastIn?now-NET.inT<60:now-NET.inT<14))return;NET.lastIn=m;NET.inT=now;NET.seq++;
  const p={};for(const k of cats)if(k._me)p[k.i]=[k.x,k.y];NET.hist.set(NET.seq,{t:now,p});if(NET.hist.size>400)NET.hist.delete(NET.hist.keys().next().value);
  try{NET.conn.send('{"s":'+NET.seq+',"d":'+m+"}")}catch(e){}}
function clientFrame(rdt){
  if(performance.now()-NET.lastRx>9000&&NET.lastRx){leaveRoom("The connection to the host was lost.");return}
  shopOn();sendInput();if(SHOP.open)shopInput(Object.values(NET.loc));const was=state;
  if(state!="menu"&&!paused){tscale+=((slow>0?.35:1)-tscale)*(1-Math.exp(-rdt*(slow>0?22:6)))}
  clientWorld(rdt);overTick(rdt);const dt=paused?0:rdt*tscale;time+=rdt;if(was!=state&&state!="menu")UI.last=was;
  if(state=="menu"){updateStage(rdt);updateCam(rdt,true);drawMenu();return}
  if(!paused){updateStage(dt);updateFx(dt,rdt);for(const d of dogs)if(d.trail){for(const r of d.trail)r.t-=dt;d.trail=d.trail.filter(r=>r.t>0)}for(const c of cracks)c.t-=dt;cracks=cracks.filter(c=>c.t>0);for(const p of drops)p.bob+=dt*4;
    for(const w of waves){const c=w.type?PW[w.type].col:PC[w.o.c].glow;if(Math.random()<dt*40)P({x:w.x+rnd(-12,12),y:w.y-14+rnd(-12,12),life:.3,size:rnd(3,6),col:c,glow:true})}
    tickFx(dt,rdt);updateCam(rdt)}
  draw();if(paused)drawPause();if(state=="over")drawOver()}
/* friends who are out of view get a marker at the edge of the screen */
function drawMates(){if(!NET.role||state!="play")return;const z=cam.z*(1+zoom);for(const k of cats){if(mineCat(k))continue;const x=W/2+(k.x-cam.x)*z,y=H/2+(k.y-30-cam.y)*z;if(x>30&&x<W-30&&y>60&&y<H-30)continue;const X=clamp(x,58,W-58),Y=clamp(y,150,H-120),a=Math.atan2(y-Y,x-X),c=PC[k.c];g.save();g.translate(X+Math.cos(a)*38,Y+Math.sin(a)*38);g.rotate(a);g.fillStyle=c.col;g.strokeStyle="#14080f";g.lineWidth=5;g.lineJoin="round";g.beginPath();g.moveTo(14,0);g.lineTo(-6,-11);g.lineTo(-6,11);g.closePath();g.stroke();g.fill();g.restore();face(k.c,k.cos,X,Y,58,c.col,{al:k.down?.4:1});if(k.down)txt("Down",X,Y+44,16,"#ffd1dc")}}
function drawSeatHint(){if(NET.role=="client"&&state=="play"&&!cats.some(mineCat))txt(cats.length<4?"Press Attack to jump in":"All four cats are taken. You are watching.",W/2,H-96,26,"#ffe6b0")}

/* ---------- rooms ---------- */
function toMenu(){state="menu";paused=false;cats=[];dogs=[];waves=[];drops=[];eps=[];zones=[];shocks=[];threads=[];cages=[];fires=[];fxs=[];rings=[];callouts=[];banner=null;wave=0;combo=0;dim=0;slow=0;tscale=1;UI.menuT=2;slots.forEach((q,i)=>{q.ready=false;joined[i]=false})}
function loadPeer(){return window.Peer?Promise.resolve():new Promise((r,x)=>{const s=document.createElement("script");s.src="peerjs.min.js";s.onload=r;s.onerror=()=>x(0);document.head.append(s)})}
const newCode=()=>{const a="ABCDEFGHJKMNPQRSTUVWXYZ23456789",r=crypto.getRandomValues(new Uint8Array(5));return[...r].map(n=>a[n%a.length]).join("")};
const NOREACH="Can't reach the online service from here. Check your internet, or open the web version of the game.";
async function hostRoom(tries=0){
  if(NET.role||NET.busy&&!tries)return;NET.busy=true;NET.err="";panelDraw();try{await loadPeer()}catch(e){NET.busy=false;NET.err=NOREACH;panelDraw();return}
  const code=newCode(),p=NET.peer=new Peer(NPRE+code.toLowerCase(),NET.cfg);const to=setTimeout(()=>{if(NET.busy){p.destroy();NET.busy=false;NET.err=NOREACH;panelDraw()}},12000);
  p.on("open",()=>{clearTimeout(to);if(NET.role)return;NET.role="host";NET.code=code;NET.busy=false;NET.next=1;NET.conns.clear();NET.inp.clear();if(state=="over")toMenu();if(!slots.some(q=>q.dev))seat(firstDev());bgClock();panelDraw()});
  p.on("connection",c=>{c.on("open",()=>{
      if(NET.conns.size>=6){c.send(JSON.stringify({no:"That room is full."}));setTimeout(()=>c.close(),400);return}
      c.pid=NET.next++;c.rx=performance.now();NET.conns.set(c.peer+c.connectionId,c);c.send(JSON.stringify({hi:c.pid}));panelDraw()});
    c.on("data",m=>{if(!c.pid||typeof m!="string"||m.length>4000)return;let q;try{q=JSON.parse(m)}catch(e){return}c.rx=performance.now();
      if(Array.isArray(q.own)){gotOwn(c.pid,q);return}if(q.pick){gotPick(c.pid,q.pick);return}
      if(q.hello){if(q.hello!=NET.v){c.send(JSON.stringify({no:"The host is on a different version. Refresh the page and try again."}));return}const dv=/^(kb[01]|touch|pad[0-7])$/.test(q.dev)?q.dev:"kb0",n="net:"+c.pid+":"+dv;NET.inp.set(n,NOIN.slice());if(state!="over")seat(n);return}
      if(q.d&&typeof q.d=="object"){c.seq=+q.s||0;let n=0;for(const v in q.d){if(++n>7||!/^(kb[01]|touch|pad[0-7])$/.test(v)||!Array.isArray(q.d[v]))continue;const a=q.d[v].slice(0,NOIN.length).map(z=>Number.isFinite(+z)?+z:0);while(a.length<NOIN.length)a.push(0);for(let i=0;i<4;i++)a[i]=clamp(a[i],-1,1);const l=Math.hypot(a[0],a[1]);if(l>1){a[0]/=l;a[1]/=l}NET.inp.set("net:"+c.pid+":"+v,a)}}});
    c.on("close",()=>dropConn(c));c.on("error",()=>dropConn(c))});
  p.on("disconnected",()=>{if(NET.role=="host"&&!p.destroyed)setTimeout(()=>{try{!p.destroyed&&p.disconnected&&p.reconnect()}catch(e){}},1500)});
  p.on("error",e=>{if(NET.role=="host")return;clearTimeout(to);p.destroy();if(e.type=="unavailable-id"&&tries<4){hostRoom(tries+1);return}NET.busy=false;NET.err=NOREACH;panelDraw()})}
function dropConn(c){const id=c.peer+c.connectionId;if(!NET.conns.has(id))return;NET.conns.delete(id);NET.owns.delete(c.pid);try{c.close()}catch(e){}unseat(c.pid);panelDraw()}
async function joinRoom(code){
  code=(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(NET.role||NET.busy)return;if(code.length!=5){NET.err="Room codes are 5 letters or numbers.";panelDraw();return}
  NET.busy=true;NET.err="";panelDraw();try{await loadPeer()}catch(e){NET.busy=false;NET.err=NOREACH;panelDraw();return}
  const p=NET.peer=new Peer(NET.cfg),fail=t=>{clearTimeout(to);if(NET.role)return;NET.busy=false;NET.err=t;try{p.destroy()}catch(e){}panelDraw()},to=setTimeout(()=>fail(NET.met?"Found the room, but the two networks would not connect. Try another Wi-Fi or phone data.":NOREACH),16000);NET.met=false;
  p.on("open",()=>{NET.met=true;const c=NET.conn=p.connect(NPRE+code.toLowerCase(),{reliable:true,serialization:"raw"});
    c.on("open",()=>{clearTimeout(to);NET.role="client";NET.code=code;NET.snaps=[];NET.off=null;NET.jit=8;NET.hist.clear();NET.seq=0;NET.cnt={};NET.startN=0;NET.lastRx=performance.now();NET.gid=-1;toMenu();slots.forEach(q=>q.dev=null);coinSeen=null;sendOwn();c.send(JSON.stringify({hello:NET.v,dev:firstDev()}));NET.panel=false;panelDraw()});
    c.on("data",rxSnap);c.on("close",()=>{if(NET.role=="client")leaveRoom("The host closed the room.")})});
  p.on("error",e=>{if(e.type=="peer-unavailable")fail("No room with that code. Check it with your friend.");else fail(NOREACH)})}
function leaveRoom(why){const p=NET.peer,was=NET.role;NET.role=null;NET.peer=null;NET.conn=null;NET.conns.clear();NET.inp.clear();NET.snaps=[];NET.code="";NET.busy=false;NET.lastRx=0;NET.ev=[];slots.forEach(q=>{if(was=="client"||isNet(q.dev))q.dev=null});if(was)toMenu();try{p&&p.destroy()}catch(e){}NET.err=why||"";NET.panel=!!why;panelDraw()}
setInterval(()=>{if(NET.role=="client"&&document.hidden&&NET.conn&&NET.conn.open)try{NET.conn.send('{"s":'+NET.seq+',"d":{}}')}catch(e){}},1000);
addEventListener("pagehide",()=>{try{NET.peer&&NET.peer.destroy()}catch(e){}});

/* ---------- the online window: real buttons and a text box, dressed in the game's own frames ---------- */
let NP;const canLink=()=>/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname);
function invite(){return location.origin+location.pathname+"?join="+NET.code}
function buildPanel(){
  const cut=(n)=>{const[x,y,w,h]=PCE[n],k=document.createElement("canvas");k.width=w;k.height=h;k.getContext("2d").drawImage(IMG.ui,x,y,w,h,0,0,w,h);try{return k.toDataURL()}catch(e){return''}},css=document.createElement("style");
  css.textContent=`#nb,#np,#np button,#np input{font-family:'Jersey 20','Trebuchet MS',sans-serif;color:#fff4e0;letter-spacing:.4px}
#nb,#np button{cursor:pointer;background:none;border:12px solid transparent;border-image:url(${cut("btn")}) 8 fill / 14px stretch;image-rendering:pixelated;font-size:24px;line-height:1;padding:3px 12px;min-height:50px;text-shadow:0 2px 0 #14080f}
#nb:hover,#np button:hover{filter:brightness(1.18)}#np button:active{transform:translateY(2px)}#nb:active{filter:brightness(.85)}#nb:focus-visible,#np :focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
#nb{position:fixed;z-index:7;${TOUCH.on?'left:14px;top:12px;font-size:20px;min-height:46px':'left:0;top:0;width:208px;height:54px;padding:0;box-sizing:border-box;white-space:nowrap;transform-origin:0 0'}}
#np{position:fixed;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;background:#0a0610c0;padding:12px;box-sizing:border-box}
#np[hidden],#nb[hidden]{display:none}#np section{box-sizing:border-box;width:min(460px,100%);max-height:100%;overflow:auto;border:30px solid transparent;border-image:url(${cut("panel")}) 16 fill / 32px stretch;image-rendering:pixelated;text-align:center}
#np h2{margin:0 0 6px;font-weight:400;font-size:40px;line-height:1;color:#ffd98a;text-shadow:0 3px 0 #8a2418,0 5px 0 #14080f}#np p{margin:8px 0;font-size:20px;line-height:1.2}
#np .code{font-size:68px;line-height:1;letter-spacing:8px;margin:8px 0 8px 8px;color:#fff2b0;user-select:all}#np .err{color:#ffb0a0}
#np form{display:flex;gap:8px;justify-content:center;margin:4px 0}#np input{width:150px;min-width:0;box-sizing:border-box;background:#14080f;border:3px solid #ffd98a88;border-radius:8px;font-size:32px;text-align:center;letter-spacing:4px;text-transform:uppercase;padding:4px}#np .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#np .or{color:#e8d6c0;margin:10px 0 4px}#np button:disabled{opacity:.5;cursor:default}`;
  document.head.append(css);const b=document.createElement("button");b.id="nb";b.onclick=()=>{b.blur();NET.panel=true;NET.err="";panelDraw()};NP=document.createElement("div");NP.id="np";NP.hidden=true;document.body.append(b,NP);
  for(const t of["keydown","keyup"])NP.addEventListener(t,e=>{e.stopPropagation();if(t=="keydown"&&e.key=="Escape"&&!NET.busy){NET.panel=false;panelDraw()}});NP.addEventListener("pointerdown",e=>{if(e.target===NP&&!NET.busy){NET.panel=false;panelDraw()}});
  /* the button keeps its place inside the game screen: under Shop on the cat menu, centred below the choices on the home menu.
     Alone, it is only offered on those two menus; in a room it also shows the code while paused and on the results */
  const place=()=>{const home=state=="menu"&&STORY.page=="home"&&!NET.role;b.hidden=/claude/.test(location.hostname)||STORY.on||state!="menu"&&!(NET.role&&(paused||state=="over"))||typeof SHOP!="undefined"&&SHOP.open;if(b.hidden||TOUCH.on)return;
    const r=c.getBoundingClientRect(),s=r.width/W,[x,y]=home?[W/2,670]:paused?[W/2,678]:state=="over"?[124,676]:[W-124,108];b.style.transform=`translate(${r.left+(x-104)*s}px,${r.top+(y-27)*s}px) scale(${s})`};
  addEventListener("resize",place);setInterval(()=>{place();const n=NET.conns.size;b.textContent=!NET.role?"Play online":NET.role=="host"?"Room "+NET.code+(n?"  +"+n:""):"Room "+NET.code},150)}
function panelDraw(){
  if(!NP)return;NP.hidden=!NET.panel;if(!NET.panel)return;const s=document.createElement("section"),E=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},B=(x,f)=>{const e=E("button",x);e.type="button";e.onclick=f;return e},row=(...a)=>{const r=E("div",null,"row");r.append(...a);return r},shut=()=>{NET.panel=false;panelDraw()};
  s.setAttribute("role","dialog");s.setAttribute("aria-label","Play online");
  if(NET.role=="host"){const n=NET.conns.size;s.append(E("h2","Your room"),E("p","Friends join with this code"),E("div",NET.code,"code"));
    const L=[];if(canLink()){const b=B(navigator.share&&TOUCH.on?"Send invite":"Copy invite link",async()=>{const u=invite();try{if(navigator.share&&TOUCH.on)await navigator.share({title:"Cataclysm: The Fallen IV",text:"Fight demon hounds with me",url:u});else{await navigator.clipboard.writeText(u);b.textContent="Link copied"}}catch(e){if(e.name!="AbortError"){b.replaceWith(E("p",u))}}});L.push(b)}L.push(B("Back to game",shut));
    s.append(E("p",n?n+(n>1?" friends are here":" friend is here"):"Waiting for friends. You can start now and they can drop in."),row(...L),row(B("Close room",()=>leaveRoom())))}
  else if(NET.role=="client")s.append(E("h2","Room "+NET.code),E("p","You are in. The host starts and pauses the fight."),row(B("Back to game",shut),B("Leave room",()=>leaveRoom())));
  else{s.append(E("h2","Play online"));if(NET.busy)s.append(E("p","Connecting"));else{if(NET.err)s.append(E("p",NET.err,"err"));const f=E("form"),i=E("input");i.maxLength=5;i.placeholder="CODE";i.autocomplete="off";i.autocapitalize="characters";i.spellcheck=false;i.setAttribute("aria-label","Room code");const j=E("button","Join");j.type="submit";f.append(i,j);f.onsubmit=e=>{e.preventDefault();joinRoom(i.value)};
      s.append(E("p","Up to four cats, each on their own screen."),row(B("Host a game",()=>hostRoom())),E("p","or join a friend","or"),f,row(B("Back",shut)))}}
  NP.replaceChildren(s)}
/* a sandboxed page cannot reach the matchmaking service at all, so it keeps to one-screen play */
(function wait(){if(!window.SH||!IMG.ui)return setTimeout(wait,100);buildPanel();const j=new URLSearchParams(location.search).get("join");if(j){NET.panel=true;joinRoom(j);try{history.replaceState(null,"",location.pathname)}catch(e){}}})();
