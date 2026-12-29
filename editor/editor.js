"use strict";
{
const $=i=>document.getElementById(i),ov=$("ov");
const PLACE={stair:"Frostfall Peak",village:"Village",shrine:"Shrine",shelter:"Healers' house",home:"House"};
const FOES={ronin:["Blind Ronin",76,104],breaker:["Bone Breaker",92,118],poodle:["Crimson Thread",84,122],dog:["Hellhound",84,84],pup:["Pup",62,62],ghost:["Ghost",84,84],brute:["Oni",96,106],boss:["Oni Warlord",150,178]};
const FOLK={sweep:"Sweeper",carp:"Carpenter",boss:"Foreman",sad:"Sad cat",fish:"Fish seller",plank:"Wood carrier",bucket:"Water carrier",cart:"Traveller with cart",limp:"Limping traveller",hug:"Hugging pair",warm:"Night watch",saw:"Saw cat",wave:"Waving cat",stone:"Stone carrier",monk:"Monk",lamp:"Lamp cat",rock:"Cat with rock",nurse:"Nurse",helper:"Helper",crutch:"Cat on crutch",cry:"Crying cat",lie1:"Patient",lie2:"Patient",lie3:"Patient",sit:"Sitting patient",father:"Father",mother:"Mother",kitten:"Kitten",frame:"Cat with frame",bonfire:"Bonfire by the shrine"};
const TIPS={enemies:"Pick one, then click the map. Each click puts down another.",scenery:"Shadow and the demons walk around these.",pickups:"Each one can be picked up once in a story.",people:"Drag a villager to move them. Untick a name to send them away."};
const DIRS=[[-1,-1],[0,-1],[1,-1],[-1,0],null,[1,0],[-1,1],[0,1],[1,1]],ARW=["↖","↑","↗","←","","→","↙","↓","↘"];
const E={room:"stair",tab:"enemies",put:null,sel:null,mx:0,my:0,over:false,cam:{x:0,y:0,z:.5},fit:true,walk:false,undo:[],redo:[],items:[],thumbs:{},ready:false};
window.EDITOR=E;
const pub=JSON.stringify(MK.data);/* what the public game has right now */
const str=()=>JSON.stringify(MK.data),R=()=>MK.data.rooms[E.room],uid=()=>Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
let last=pub;
const store=()=>{try{const j=str();if(j==pub)localStorage.removeItem("kcMapDraft");else localStorage.kcMapDraft=JSON.stringify({d:MK.data,base:E.base})}catch(e){}};

/* ---------- putting the map on screen ---------- */
function build(){AWAY.clear();MK.data.away.forEach(a=>AWAY.add(a));for(const k in PACKS)delete PACKS[k];Object.assign(PACKS,MK.packs());
  STORY.flags={woke:1,fed:1};stRoom(E.room);STORY.npcs.forEach(n=>{n.t0=0;n.hide=false});HP.food=null;drops=MT.items.slice();MT.items=[];STORY.elder.ghost=0;cats[0].x=-9999;cats[0].y=-9999;dogs=[];
  for(const p of PACKS[E.room])ambPlace(p);callouts=[];banner=null;floaters=[];
  /* packs keep their own order, so match each dog to its entry through the pack */
  const D=dogs.slice(),used=new Set();E.items=[];
  for(const p of PACKS[E.room])for(const e of R().enemies.filter(e=>e.g==p.id)){const d=D.find(d=>d.gp==p.id&&!used.has(d));used.add(d);E.items.push({t:"enemies",o:e,d})}
  for(const o of R().things)if(KIT[o.k])E.items.push({t:"things",o});
  const P=STORY.npcs.filter(n=>!n.elder);for(const n of P)E.items.push({t:"people",o:n,key:MT.key(P,n)});
  if(E.sel){const s=E.sel;E.sel=E.items.find(i=>i.t==s.t&&(s.t=="people"?i.key==s.key:i.o===s.o))||null}}
/* call after every change: remembers the step, saves the draft, redraws */
function done(){const j=str();if(j!=last){E.undo.push(last);if(E.undo.length>200)E.undo.shift();E.redo=[];last=j}store();build();panel()}
function step(a,b){if(!a.length)return;b.push(last);last=a.pop();MK.data=MK.fix(JSON.parse(last));E.sel=null;store();build();panel()}
const box=i=>{if(i.t=="enemies")return[FOES[i.o.t][1],FOES[i.o.t][2]];if(i.t=="things")return[KIT[i.o.k].w,KIT[i.o.k].h];return i.o.flat?[110,60]:[64,96]};
const inside=(i,x,y)=>{const[w,h]=box(i);return Math.abs(x-i.o.x)<w/2+4&&y>i.o.y-h-4&&y<i.o.y+16};
/* the smallest thing under the pointer wins, so nothing hides behind a tree */
const hit=(x,y)=>E.items.filter(i=>inside(i,x,y)).sort((a,b)=>box(a)[0]*box(a)[1]-box(b)[0]*box(b)[1])[0]||null;
const place=(i,x,y)=>{i.o.x=x;i.o.y=y;if(i.d){i.d.x=i.d.hx=SX+x;i.d.y=i.d.hy=SY+y}};
const locked=i=>i&&i.t=="enemies"&&/^e[1-4]$/.test(i.o.g)&&E.room=="stair";
const bad=i=>i.t=="enemies"&&(!stFree(SX+i.o.x,SY+i.o.y)||isWet(i.o.x,i.o.y)||i.o.to&&(!stFree(SX+i.o.to[0],SY+i.o.to[1])));

/* ---------- the game's own loop, held still ---------- */
const minZ=()=>Math.min(W/rw(),H/rh());
function clampCam(){const C=E.cam,m=minZ();C.z=clamp(C.z,m*.96,2.4);const hw=W/2/C.z,hh=H/2/C.z;C.x=rw()<=hw*2?rw()/2:clamp(C.x,hw,rw()-hw);C.y=rh()<=hh*2?rh()/2:clamp(C.y,hh,rh()-hh)}
const fit=()=>{E.cam={x:rw()/2,y:rh()/2,z:minZ()*.96}};
function start(){
  update=dt=>{time+=dt;for(const k of cats)k.hp=k.mhp;for(const d of dogs){const e=d.e||{};d.fx=d.lx;d.fy=d.ly;d.see=0}for(const a of[parts,fxs,rings])a.length=0};
  updateCam=()=>{clampCam();cam.x=SX+E.cam.x;cam.y=SY+E.cam.y;cam.z=E.cam.z};
  /* wipe the whole picture first: past the edge of the map nothing else would */
  draw=(f=>()=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation="source-over";g.fillStyle="#0a1022";g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore();f()})(draw);
  drawCat=()=>{};drawPause=()=>{};drawPetals=()=>{};drawDrop=(f=>p=>{p.life=1e6;f(p)})(drawDrop);drawHUD=overlay;togglePause=()=>{};endStory=()=>{};startGame=()=>{};actx=(f=>()=>f())(actx);
  E.base=pub;let D=null;try{D=JSON.parse(localStorage.kcMapDraft||"null")}catch(e){}
  if(D&&D.d&&JSON.stringify(D.d)!=pub){MK.data=MK.fix(D.d);E.base=D.base;if(D.base!=pub)ask()}last=str();
  const h=location.hash.slice(1);if(PLACE[h])E.room=h;build();fit();E.ready=true;ui();$("load").remove();for(const t of[300,1500,4000,9000])setTimeout(thumbs,t)}
/* world to picture */
const px=(x,y)=>[(x+SX-cam.x)*cam.z+W/2,(y+SY-cam.y)*cam.z+H/2];
const tag=(s,x,y,col="#fff4e0",sz=20)=>{g.font=sz+"px "+BODY;const w=g.measureText(s).width+14;g.fillStyle="#140b12d8";g.fillRect(x-w/2,y-sz,w,sz+7);g.fillStyle=col;g.textAlign="center";g.fillText(s,x,y);g.textAlign="left"};
const line=(P,close)=>{g.beginPath();P.forEach((p,i)=>{const q=px(p[0],p[1]);i?g.lineTo(...q):g.moveTo(...q)});if(close)g.closePath()};
function overlay(){paused=false;thumbDraw();g.save();const Q=ROOMS[E.room],z=cam.z;
  if(E.walk){g.fillStyle="#58e08a38";g.strokeStyle="#58e08a";g.lineWidth=2;for(const p of[Q.floor,...(Q.more||[])]){line(p,1);g.fill();g.stroke()}g.fillStyle="#ff4a5a70";for(const s of Q.solid){if(AWAY.has(s[4]))continue;const q=px(s[0],s[1]);g.beginPath();g.ellipse(q[0],q[1],(s[2]+12)*z,(s[3]+5)*z,0,0,TAU);g.fill()}for(const o of R().things){const f=KIT[o.k]&&KIT[o.k].foot;if(!f)continue;const q=px(o.x,o.y);g.beginPath();g.ellipse(q[0],q[1],(f[0]+12)*z,(f[1]+5)*z,0,0,TAU);g.fill()}}
  for(const d of Q.doors){const q=px(d.x,d.y);tag("Door: "+PLACE[d.to],q[0],q[1]-6,"#bfe4ff",17)}
  if(E.room=="stair"){for(const[n,x,y]of[["Shadow comes in",470,150],["Purification Bowl",1778,1075],["Way out",2110,300]])tag(n,...px(x,y),"#bfe4ff",17)}
  for(const i of E.items){if(i.t!="enemies")continue;const e=i.o,on=i===E.sel;
    if(e.to){g.strokeStyle=on?"#ffd98a":"#ffd98a99";g.lineWidth=on?3:2;g.setLineDash([8,7]);line([[e.x,e.y],e.to]);g.stroke();g.setLineDash([]);const q=px(...e.to);g.fillStyle="#140b12";g.beginPath();g.arc(q[0],q[1],10,0,TAU);g.fill();g.fillStyle="#ffd98a";g.beginPath();g.arc(q[0],q[1],7,0,TAU);g.fill()}
    if(bad(i)){const q=px(e.x,e.y-box(i)[1]);tag("Stuck here",q[0],q[1]-4,"#ff8a90",18)}}
  const mark=(i,col,w)=>{const[a,b]=box(i),q=px(i.o.x-a/2,i.o.y-b);g.strokeStyle="#140b12";g.lineWidth=w+3;g.strokeRect(q[0],q[1],a*z,(b+10)*z);g.strokeStyle=col;g.lineWidth=w;g.strokeRect(q[0],q[1],a*z,(b+10)*z)};
  const hv=E.over&&!E.put&&!E.dr?hit(E.mx,E.my):null;if(hv&&hv!==E.sel){mark(hv,"#fff4e0",2);const q=px(hv.o.x,hv.o.y-box(hv)[1]);tag(name(hv),q[0],q[1]-8)}
  if(E.sel){mark(E.sel,"#ffd98a",3);const q=px(E.sel.o.x,E.sel.o.y-box(E.sel)[1]);if(!bad(E.sel))tag(name(E.sel),q[0],q[1]-8,"#ffd98a")}
  if(E.put&&E.over){const[t,k]=E.put,q=px(E.mx,E.my),T=E.thumbs[t+k],b=t=="enemies"?FOES[k].slice(1):[KIT[k].w,KIT[k].h],ok=t!="enemies"||stFree(SX+E.mx,SY+E.my);g.strokeStyle=ok?"#58e08a":"#ff5a6e";g.lineWidth=3;g.beginPath();g.ellipse(q[0],q[1],b[0]/2*z,b[0]/5*z,0,0,TAU);g.stroke();if(T){g.globalAlpha=.75;g.imageSmoothingEnabled=false;const s=T.s*z;g.drawImage(T.k,q[0]-T.k.width*s/2,q[1]-(T.k.height-20)*s,T.k.width*s,T.k.height*s)}}
  g.restore()}
const name=i=>i.t=="enemies"?FOES[i.o.t][0]+(i.o.easy?" (easier)":""):i.t=="things"?KIT[i.o.k].n:FOLK[i.o.sh]||"Villager";

/* ---------- little pictures: the game draws each piece on a clean canvas, and it is copied off before the next frame ---------- */
let want=[];
function thumbs(){want=[...Object.keys(FOES).map(k=>["enemies",k]),...Object.keys(KIT).map(k=>["things",k])]}
function thumbDraw(){if(!want.length)return;const[t,k]=want.shift(),b=t=="enemies"?FOES[k].slice(1):[KIT[k].w,KIT[k].h],w=b[0]+60,h=b[1]+44;const[q,c]=mkc(w,h),[bk,bc]=mkc(W,H);bc.drawImage(g.canvas,0,0);
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const X=W/2,Y=H/2+80,keep=dogs,cx=cam.x,cy=cam.y;
  try{if(t=="enemies"){const F=[fxs,parts,rings,callouts].map(a=>a.slice());dogs=[];spawnDog(k,{x:X,y:Y});const d=dogs[0];Object.assign(d,{spawn:0,nap:1,see:0,el:false,fx:-1,fy:.3,x:X,y:Y,gd:0,gm:0,max:1,hp:1});dogs=keep;drawDog(d);[fxs,parts,rings,callouts]=F}
    else if(KIT[k].item){const p=mkDrop(X,Y,KIT[k].item);p.x=X;p.y=Y;p.age=1;p.bob=0;drawDrop(p)}else KIT[k].draw(X,Y)}catch(e){}
  dogs=keep;c.drawImage(g.canvas,X-w/2,Y-h+20,w,h,0,0,w,h);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation="source-over";g.drawImage(bk,0,0);g.restore();
  E.thumbs[t+k]={k:q,s:1};const el=document.querySelector(`[data-put="${t}:${k}"] canvas`);if(el)tile(el,q)}
function tile(el,q){el.width=168;el.height=132;const c=el.getContext("2d"),s=Math.min(168/q.width,132/q.height);c.imageSmoothingEnabled=false;c.drawImage(q,84-q.width*s/2,132-q.height*s,q.width*s,q.height*s)}

/* ---------- panel ---------- */
const btn=(t,on,at="")=>`<button ${on==null?"":`aria-pressed="${!!on}"`} ${at}>${t}</button>`;
function ui(){
  $("rooms").innerHTML=Object.keys(PLACE).map(r=>btn(PLACE[r],r==E.room,`data-r="${r}"`)).join("");
  $("tabs").innerHTML=[["enemies","Enemies"],["scenery","Scenery"],["pickups","Pickups"],["people","People"]].map(t=>btn(t[1],t[0]==E.tab,`data-t="${t[0]}"`)).join("");
  $("tip").textContent=TIPS[E.tab];const L=E.tab=="enemies"?Object.keys(FOES).map(k=>["enemies",k,FOES[k][0]]):Object.keys(KIT).filter(k=>KIT[k].tab==E.tab).map(k=>["things",k,KIT[k].n]);
  if(E.tab=="people"){const S=[...new Set([...CAST[E.room]().map(n=>n.sh),...(E.room=="village"?["bonfire"]:[])])];$("tiles").style.display="block";$("tiles").innerHTML=S.map(s=>`<label class="ck"><input type="checkbox" data-w="${s}" ${AWAY.has(s)?"":"checked"}>${FOLK[s]||s}</label>`).join("")||"<p>Nobody lives here.</p>"}
  else{$("tiles").style.display="";$("tiles").innerHTML=L.map(([t,k,n])=>`<button data-put="${t}:${k}" aria-pressed="${!!E.put&&E.put[1]==k&&E.put[0]==t}"><canvas></canvas>${n}</button>`).join("");for(const[t,k]of L){const T=E.thumbs[t+k];if(T)tile(document.querySelector(`[data-put="${t}:${k}"] canvas`),T.k)}}
  panel()}
function panel(){$("un").disabled=!E.undo.length;$("re").disabled=!E.redo.length;ov.classList.toggle("put",!!E.put);
  const n=R().enemies.length;$("hint").textContent=`${n} ${n==1?"enemy":"enemies"} here. ${str()==pub?"Same as the public game.":"Changes saved on this device."}`;
  const s=E.sel,el=$("sel");if(E.put){el.innerHTML=`<h2>Placing: ${E.put[0]=="enemies"?FOES[E.put[1]][0]:KIT[E.put[1]].n}</h2><p>Click the map to put one down.</p>${btn("Stop placing",null,'data-a="stop"')}`;return}
  if(!s){el.innerHTML="<h2>Nothing picked</h2><p>Click anything on the map to move it, change it or delete it. Drag the snow to look around.</p>";return}
  let h=`<h2>${name(s)}</h2>`;const o=s.o;
  if(s.t=="enemies"){if(bad(s))h+='<p id="warn">This spot is a wall, a tree or water. Move this one to open ground.</p>';if(locked(s))h+="<p>Carries a moon shard. The story needs this dog, so you can move it but not delete it.</p>";
    if(!locked(s))h+=`<div class="row"><select data-a="type" aria-label="Kind of enemy">${Object.keys(FOES).map(k=>`<option value="${k}"${k==o.t?" selected":""}>${FOES[k][0]}</option>`).join("")}</select></div>`;
    h+=`<div class="row">${btn("Normal",!o.easy,'data-a="hard"')}${btn("Easier",o.easy,'data-a="easy"')}</div><div class="row">${btn("Stands guard",!o.to,'data-a="stand"')}${btn("Walks a path",o.to,'data-a="walk"')}</div>`;
    if(o.to)h+="<p>Drag the yellow dot to where the walk ends.</p>";else{const a=Math.atan2((o.look||[1,.3])[1],(o.look||[1,.3])[0]),q=((Math.round(a/(Math.PI/4))%8)+8)%8;h+=`<div id="pad" aria-label="Which way he looks">${DIRS.map((d,i)=>d?btn(ARW[i],((Math.round(Math.atan2(d[1],d[0])/(Math.PI/4))%8)+8)%8==q,`data-d="${i}"`):"<span></span>").join("")}</div>`}}
  if(s.t=="people")h+=`<p>Drag to move.</p><div class="row">${btn("Back to the usual spot",null,'data-a="home"')}${btn("Send away",null,'data-a="away"')}</div>`;
  else h+=`<div class="row">${btn("Make a copy",null,'data-a="copy"')}${locked(s)?"":btn("Delete",null,'data-a="del"')}</div>`;
  el.innerHTML=h}
function del(){const s=E.sel;if(!s||locked(s))return;if(s.t=="people"){MK.data.away.push(s.o.sh);E.sel=null;done();ui();return}const L=R()[s.t];L.splice(L.indexOf(s.o),1);E.sel=null;done()}
function copy(){const s=E.sel;if(!s||s.t=="people")return;const o=JSON.parse(JSON.stringify(s.o));o.x+=50;o.y+=26;if(o.to)o.to=[o.to[0]+50,o.to[1]+26];if(s.t=="enemies")o.g="m"+uid();else o.id=uid();R()[s.t].push(o);E.sel={t:s.t,o};done()}
const stop=()=>{E.put=null;ui()};
$("side").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset,s=E.sel;
  if(D.t){E.tab=D.t;E.put=null;ui()}
  else if(D.put){const p=D.put.split(":");E.put=E.put&&E.put[1]==p[1]&&E.put[0]==p[0]?null:p;E.sel=null;ui()}
  else if(D.d&&s){const d=DIRS[D.d];s.o.look=d;done()}
  else if(D.a=="stop")stop();else if(D.a=="del"||D.a=="away")del();else if(D.a=="copy")copy();
  else if(D.a=="home"){delete R().people[s.key];done()}
  else if(D.a=="hard"){delete s.o.easy;done()}else if(D.a=="easy"){s.o.easy=1;done()}
  else if(D.a=="stand"){delete s.o.to;done()}else if(D.a=="walk"&&!s.o.to){let to=[s.o.x+120,s.o.y];for(const v of[[120,0],[-120,0],[0,90],[0,-90],[70,50],[-70,-50]])if(stFree(SX+s.o.x+v[0],SY+s.o.y+v[1])){to=[s.o.x+v[0],s.o.y+v[1]];break}s.o.to=to;done()}});
$("side").addEventListener("change",e=>{const t=e.target;if(t.id=="walk")E.walk=t.checked;else if(t.dataset.w){const A=MK.data.away,i=A.indexOf(t.dataset.w);if(t.checked){if(i>=0)A.splice(i,1)}else if(i<0)A.push(t.dataset.w);done()}else if(t.dataset.a=="type"&&E.sel){E.sel.o.t=t.value;t.blur();done()}});
$("rooms").addEventListener("click",e=>{const r=e.target.dataset.r;if(!r)return;E.room=r;E.sel=null;build();fit();ui()});
$("un").onclick=()=>step(E.undo,E.redo);$("re").onclick=()=>step(E.redo,E.undo);
const zoom=(f,x,y)=>{const C=E.cam;if(x==null){x=C.x;y=C.y}const z=C.z;C.z=clamp(z*f,minZ()*.96,2.4);C.x=x+(C.x-x)*z/C.z;C.y=y+(C.y-y)*z/C.z;clampCam()};
$("zi").onclick=()=>zoom(1.35);$("zo").onclick=()=>zoom(1/1.35);$("zf").onclick=fit;

/* ---------- pointer and keys ---------- */
const at=e=>{const r=ov.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H),x=(e.clientX-r.left-(r.width-W*s)/2)/s,y=(e.clientY-r.top-(r.height-H*s)/2)/s;return[(x-W/2)/E.cam.z+E.cam.x,(y-H/2)/E.cam.z+E.cam.y,s]};
const PT=new Map();
ov.addEventListener("pointerdown",e=>{if(!E.ready)return;ov.setPointerCapture(e.pointerId);PT.set(e.pointerId,[e.clientX,e.clientY]);if(document.activeElement)document.activeElement.blur();const[x,y]=at(e);E.mx=x;E.my=y;E.over=true;
  if(PT.size>1){E.dr={k:"pinch"};return}
  if(e.button==1||e.button==2){E.dr={k:"pan",cx:e.clientX,cy:e.clientY,X:E.cam.x,Y:E.cam.y,mv:1};return}
  if(E.put){E.dr={k:"put",cx:e.clientX,cy:e.clientY,X:E.cam.x,Y:E.cam.y};return}
  const rad=16/E.cam.z,w=[E.sel,...E.items].find(i=>i&&i.o.to&&i.t=="enemies"&&Math.hypot(i.o.to[0]-x,i.o.to[1]-y)<rad);if(w){E.sel=w;E.dr={k:"to",i:w};panel();return}
  const i=E.sel&&inside(E.sel,x,y)&&!(hit(x,y)&&hit(x,y)!==E.sel&&box(hit(x,y))[0]<box(E.sel)[0]*.6)?E.sel:hit(x,y);
  if(i){E.sel=i;E.dr={k:"move",i,dx:i.o.x-x,dy:i.o.y-y,ox:i.o.x,oy:i.o.y,to:i.o.to&&i.o.to.slice(),path:i.t=="people"&&i.o.path&&i.o.path.map(p=>p.slice()),cx:e.clientX,cy:e.clientY};panel()}
  else E.dr={k:"pan",cx:e.clientX,cy:e.clientY,X:E.cam.x,Y:E.cam.y}});
ov.addEventListener("pointermove",e=>{if(!E.ready)return;const old=PT.get(e.pointerId);if(old&&PT.size==2){const o=[...PT].find(p=>p[0]!=e.pointerId)[1],a=Math.hypot(old[0]-o[0],old[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);PT.set(e.pointerId,[e.clientX,e.clientY]);const m=at({clientX:(e.clientX+o[0])/2,clientY:(e.clientY+o[1])/2});if(a>10)zoom(b/a,m[0],m[1]);return}
  if(old)PT.set(e.pointerId,[e.clientX,e.clientY]);const[x,y,s]=at(e);E.mx=x;E.my=y;E.over=true;const D=E.dr;
  if(!D){ov.classList.toggle("on",!E.put&&!!hit(x,y));return}
  if(D.cx!=null&&!D.mv){if(Math.hypot(e.clientX-D.cx,e.clientY-D.cy)<5)return;D.mv=1}
  const lx=clamp(x,0,rw()),ly=clamp(y,0,rh());
  if(D.k=="pan"||D.k=="put"){ov.classList.add("drag");E.cam.x=D.X-(e.clientX-D.cx)/s/E.cam.z;E.cam.y=D.Y-(e.clientY-D.cy)/s/E.cam.z;clampCam()}
  else if(D.k=="to"){D.mv=1;D.i.o.to=[Math.round(lx),Math.round(ly)]}
  else if(D.k=="move"){const X=Math.round(clamp(x+D.dx,0,rw())),Y=Math.round(clamp(y+D.dy,0,rh()));place(D.i,X,Y);if(D.to)D.i.o.to=[clamp(D.to[0]+X-D.ox,0,rw()),clamp(D.to[1]+Y-D.oy,0,rh())];const m=MT.items.find(p=>p.mt===D.i.o)||drops.find(p=>p.mt===D.i.o);if(m){m.x=SX+X;m.y=SY+Y}}});
const up=e=>{PT.delete(e.pointerId);ov.classList.remove("drag");const D=E.dr;if(!D)return;if(D.k=="pinch"){if(!PT.size)E.dr=null;return}E.dr=null;
  if(e.type=="pointercancel"){build();panel();return}
  if(D.k=="put"&&!D.mv){const[t,k]=E.put,o={x:Math.round(clamp(E.mx,0,rw())),y:Math.round(clamp(E.my,0,rh()))};R()[t].push(t=="enemies"?{g:"m"+uid(),t:k,...o,look:[-1,.3]}:{id:uid(),k,...o});done()}
  else if(D.k=="to")done();
  else if(D.k=="pan"&&!D.mv){E.sel=null;panel()}
  else if(D.k=="move"&&D.mv){if(D.i.t=="people"){const p=R().people,m=p[D.i.key]||[0,0];p[D.i.key]=[m[0]+D.i.o.x-D.ox,m[1]+D.i.o.y-D.oy]}done()}};
ov.addEventListener("pointerup",up);ov.addEventListener("pointercancel",up);ov.addEventListener("pointerleave",()=>{if(!E.dr)E.over=false});ov.addEventListener("contextmenu",e=>e.preventDefault());
ov.addEventListener("wheel",e=>{e.preventDefault();const[x,y]=at(e);zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0022),x,y)},{passive:false});
window.EDKEY=e=>{if(e.type!="keydown"||!E.ready||$("dlg").open)return;const k=e.key,m=e.ctrlKey||e.metaKey;
  if(m&&k.toLowerCase()=="z"){e.preventDefault();e.shiftKey?step(E.redo,E.undo):step(E.undo,E.redo)}else if(m&&k.toLowerCase()=="y"){e.preventDefault();step(E.redo,E.undo)}else if(m&&k.toLowerCase()=="d"){e.preventDefault();copy()}
  else if(k=="Escape"){if(E.put)stop();else{E.sel=null;panel()}}else if((k=="Delete"||k=="Backspace")&&!m){e.preventDefault();del()}
  else if(k.startsWith("Arrow")&&E.sel&&(document.activeElement===document.body||!document.activeElement)){e.preventDefault();const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k],n=e.shiftKey?20:4,s=E.sel;if(s.t=="people"){const p=R().people,q=p[s.key]||[0,0];p[s.key]=[q[0]+v[0]*n,q[1]+v[1]*n]}else{s.o.x+=v[0]*n;s.o.y+=v[1]*n}done()}};

/* ---------- trying it, and putting it in the game ---------- */
$("try").onclick=()=>{localStorage.kcMapTry=str();const s=E.sel,C=ROOMS[E.room];let p=[E.cam.x,E.cam.y];if(s)p=[s.o.x-150,s.o.y+40];/* the nearest open ground to what is being looked at */
  let b=null,bd=1e9;for(let y=40;y<rh();y+=24)for(let x=40;x<rw();x+=24){if(!stFree(SX+x,SY+y)||isWet(x,y))continue;const near=E.items.some(i=>i.t=="enemies"&&Math.hypot(i.o.x-x,i.o.y-y)<130),q=Math.hypot(x-p[0],y-p[1])+(near?400:0);if(q<bd){bd=q;b=[x,y]}}
  open(`./?try=${E.room}${b?","+b.map(Math.round).join(","):""}`,"kcTry")};
/* one thing on each line, so the file stays easy to read */
function file(){const d=MK.data,j=JSON.stringify,L=a=>a.length?"["+a.map(x=>"\n   "+j(x)).join(",")+"]":"[]";return'/* Placed with the map editor: https://kiotdstudios.github.io/cataclysm-the-fallen-iv/editor/ */\nvar MAPS={\n"away":'+j(d.away)+',\n"rooms":{\n'+Object.keys(PLACE).map(r=>` "${r}":{\n  "enemies":${L(d.rooms[r].enemies)},\n  "things":${L(d.rooms[r].things)},\n  "people":${j(d.rooms[r].people)}}`).join(",\n")+"}};\n"}
E.file=file;
const dlg=$("dlg"),GH="https://github.com/kiotdstudios/cataclysm-the-fallen-iv/edit/main/maps.js";
const show=h=>{dlg.innerHTML=h;if(!dlg.open)dlg.showModal()};
$("pub").onclick=()=>{const n=Object.values(E.items).filter(bad).length;
  if(str()==pub)return show(`<h2>Nothing to send yet</h2><p>This map is the same as the public game.</p>${btn("Close",null,'data-x="close"')}`);
  show(`<h2>Put it in the game</h2>${n?`<p id="warn">${n} ${n==1?"enemy is":"enemies are"} stuck in a wall or water here. You may want to fix that first.</p>`:""}<ol><li>Press the red button. It copies your map and opens the map file on GitHub. Sign in as kiotdstudios if it asks.</li><li>Click inside the big text box, press <b>Ctrl+A</b>, then <b>Ctrl+V</b>.</li><li>Press the green <b>Commit changes</b> button, twice.</li></ol><p>The public game has it a few minutes later. Refresh to see it.</p><div class="row">${btn("Copy and open GitHub",null,'class="go" data-x="gh"')}${btn("Close",null,'data-x="close"')}</div><p id="said" role="status"></p><div class="row">${btn("Save a copy as a file",null,'data-x="save"')}${btn("Undo everything",null,'data-x="reset"')}</div>`)};
function ask(){show(`<h2>The public map has changed</h2><p>It was updated after you started these changes. Sending yours would replace that update.</p><div class="row">${btn("Keep my changes",null,'data-x="keep"')}${btn("Use the public map",null,'data-x="reset"')}</div>`)}
dlg.addEventListener("click",async e=>{const x=e.target.dataset&&e.target.dataset.x;if(!x)return;
  if(x=="gh"){let ok=true;try{await navigator.clipboard.writeText(file())}catch(e){const t=document.createElement("textarea");t.value=file();dlg.append(t);t.select();ok=document.execCommand("copy");t.remove()}
    if(ok){$("said").textContent="Copied. GitHub is open in another tab.";open(GH,"_blank","noopener")}else $("said").textContent="Your browser blocked copying. Use Save a copy as a file, then paste what is in it."}
  else if(x=="save"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([file()],{type:"text/javascript"}));a.download="maps.js";a.click()}
  else if(x=="reset"){MK.data=MK.fix(JSON.parse(pub));E.base=pub;E.sel=null;done();ui();dlg.close()}
  else if(x=="keep"){E.base=pub;store();dlg.close()}else dlg.close()});

const wait=setInterval(()=>{if(OPN.on){OPN.on=false;OPN.set=true;document.body.classList.remove("opening")}if(!STORY.asked){STORY.asked=1;STORY_MORE()}if(!(window.SH&&animAll&&animGot>=animAll&&STORY.ready()&&state=="menu"))return;clearInterval(wait);SV.off=true;startStory("kb0");STORY.mode="play";STORY.fade=0;STORY.look=null;Object.assign(STORY.elder,{go:true,there:true,x:764,y:424});start()},100);
}
