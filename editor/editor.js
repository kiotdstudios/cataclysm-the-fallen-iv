"use strict";
{
const $=i=>document.getElementById(i),ov=$("ov");
const PLACE=MK.rooms;
const FOES={ronin:["Blind Ronin",76,104],breaker:["Bone Breaker",92,118],poodle:["Crimson Thread",84,122],dog:["Hellhound",84,84],pup:["Pup",62,62],ghost:["Ghost",84,84],brute:["Oni",96,106],boss:["Oni Warlord",150,178],maw:["Iron Maw (boss)",150,216],witch:["Hollow Witch",96,140],longshot:["Longshot",96,150],redhound:["Red Hound (boss)",180,246],tmaw:["Thunder Maw",190,210],ffang:["Frostfang (mini boss)",190,220],marshal:["Storm Marshal",170,205],oracle:["Storm Oracle (boss)",190,246]};
/* the ones offered for story levels; the rest belong to Swarm */
const STORYFOES=["ronin","breaker","poodle","maw"],foeKinds=()=>E.room==="timber"?[...STORYFOES,"witch","longshot"]:E.room==="divide-road"||E.room==="divide"||E.room==="throne"?["tmaw","marshal","ffang"]:STORYFOES;
const FOLK={sweep:"Sweeper",carp:"Carpenter",boss:"Foreman",sad:"Sad cat",fish:"Fish seller",plank:"Wood carrier",bucket:"Water carrier",cart:"Traveller with cart",limp:"Limping traveller",hug:"Hugging pair",warm:"Night watch",saw:"Saw cat",wave:"Waving cat",stone:"Stone carrier",monk:"Monk",lamp:"Lamp cat",rock:"Cat with rock",nurse:"Nurse",helper:"Helper",crutch:"Cat on crutch",cry:"Crying cat",lie1:"Patient",lie2:"Patient",lie3:"Patient",sit:"Sitting patient",father:"Father",mother:"Mother",kitten:"Kitten",frame:"Cat with frame",bonfire:"Bonfire by the shrine"};
const TIPS={scenery:"Pick a tree, rock or lantern above, then click the map to put one down.",enemies:"Pick an enemy above, then click the map to put one down.",pickups:"Each one can be picked up once in a story.",people:"Drag a villager to move them. Untick a name to send them away."};
const DIRS=[[-1,-1],[0,-1],[1,-1],[-1,0],null,[1,0],[-1,1],[0,1],[1,1]],ARW=["↖","↑","↗","←","","→","↙","↓","↘"];
const E={room:"stair",tab:"enemies",tool:"select",filter:"all",grid:false,snap:false,gridSize:16,space:false,brush:null,library:"assets",sceneLimit:80,put:null,sel:null,mx:0,my:0,over:false,cam:{x:0,y:0,z:.5},fit:true,walk:false,undo:[],redo:[],items:[],thumbs:{},ready:false};
window.EDITOR=E;
let pub=JSON.stringify(MK.data);/* what the public game has right now */
const str=()=>JSON.stringify(MK.data),R=()=>MK.data.rooms[E.room],uid=()=>Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
let last=pub;
const store=()=>{try{const j=str();if(j==pub)localStorage.removeItem("kcMapDraft");else localStorage.kcMapDraft=JSON.stringify({d:MK.data,base:E.base})}catch(e){}};

/* ---------- putting the map on screen ---------- */
function build(){AWAY.clear();MK.data.away.forEach(a=>AWAY.add(a));for(const k in PACKS)delete PACKS[k];Object.assign(PACKS,MK.packs());TF.back([150,440]);
  STORY.flags={woke:1,fed:1};stRoom(E.room);STORY.npcs.forEach(n=>{n.t0=0;n.hide=false});HP.food=null;drops=MT.items.slice();MT.items=[];STORY.elder.ghost=0;cats[0].x=-9999;cats[0].y=-9999;dogs=[];
  for(const p of PACKS[E.room])ambPlace(p);callouts=[];banner=null;floaters=[];
  /* packs keep their own order, so match each dog to its entry through the pack */
  const D=dogs.slice(),used=new Set();E.items=[];
  for(const p of PACKS[E.room])for(const e of R().enemies.filter(e=>e.g==p.id)){const d=D.find(d=>d.gp==p.id&&!used.has(d));used.add(d);E.items.push({t:"enemies",o:e,d})}
  for(const o of R().things)if(KIT[o.k])E.items.push({t:"things",o});
  const P=STORY.npcs.filter(n=>!n.elder);for(const n of P)E.items.push({t:"people",o:n,key:MT.key(P,n)});
  around();
  if(E.sel){const s=E.sel;E.sel=E.items.find(i=>i.t==s.t&&(s.t=="people"?i.key==s.key:i.o===s.o))||null}}
/* THE AREAS NEXT DOOR stand there as solid as the open one, sorted in with it. Touching a piece of theirs opens its area on the spot, without moving the view (see hop). */
const areaOf=r=>{const S=navAtlas();return S&&(S.atlas[r]||S.paint[r])||null};
function around(){E.far=[];const A=areaOf(E.room);if(!A||typeof props==="undefined")return;
  const add=(y,w,h,X,Y,f)=>{const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,seen:()=>mtSeen({w,h},X(),Y()),f};Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:y,set(){}});props.push(p)};
  const shift=f=>()=>{g.save();g.translate(-A.x,-A.y);try{f()}catch(e){}g.restore()};
  E.far=worldItems().filter(i=>i.r!==E.room);
  for(const i of E.far){const[w,h]=box(i),X=()=>SX+i.A.x+i.o.x-A.x,Y=()=>SY+i.A.y+i.o.y-A.y;add(()=>under(i)?-9e4:Y(),w,h,X,Y,shift(()=>worldDrawItem(i)))}
  for(const n of worldFolk())if(n.r!==E.room)add(()=>SY+n.y-A.y,64,96,()=>SX+n.x-A.x,()=>SY+n.y-A.y,shift(()=>stNpc(n)))}
/* the piece of another area under the pointer, unless one of this area stands in front of it */
function farHit(x,y){const A=areaOf(E.room);if(!A||!E.far?.length)return null;const q=E.far.filter(i=>eligible(i)&&inside(i,x+A.x-i.A.x,y+A.y-i.A.y)).sort((a,b)=>(b.t==="enemies")-(a.t==="enemies")||worldDepth(b)-worldDepth(a))[0];if(!q)return null;
  const own=hit(x,y);return own&&(own===E.sel||own.t!=="things"||!under(own)&&own.o.y+A.y>=worldDepth(q))?null:q}
/* open another area while everything stays where it is on the screen */
function hop(r){const a=areaOf(E.room),b=areaOf(r);if(!a||!b||r===E.room)return;E.room=r;location.hash=r;E.sel=null;E.cam.x+=a.x-b.x;E.cam.y+=a.y-b.y;if(!tabs().some(t=>t[0]==E.tab))E.tab=tabs()[0][0];build();clampCam();ui()}
/* call after every change: remembers the step, saves the draft, redraws */
function done(){const j=str();if(j!=last){E.undo.push(last);if(E.undo.length>200)E.undo.shift();E.redo=[];last=j}store();build();panel()}
function step(a,b){if(!a.length)return;b.push(last);last=a.pop();MK.data=MK.fix(JSON.parse(last));E.sel=null;store();build();panel()}
const box=i=>{if(i.t=="enemies")return[FOES[i.o.t][1],FOES[i.o.t][2]];if(i.t=="things")return[KIT[i.o.k].w,KIT[i.o.k].h];return i.o.market?[78,110]:i.o.flat?[110,60]:[64,96]};
const bottom=i=>i.o.market?30:16;
const inside=(i,x,y)=>{const[w,h]=box(i);return Math.abs(x-i.o.x)<w/2+4&&y>i.o.y-h-4&&y<i.o.y+bottom(i)&&(i.t!=="things"||!KIT[i.o.k].solidAt||KIT[i.o.k].solidAt(x-i.o.x,y-i.o.y))};
/* Selection filter is independent of the asset library. Alt-click cycles overlapping pieces. */
const itemLayer=i=>i.t==="things"?KIT[i.o.k].tab:i.t;
const eligible=i=>E.filter==="all"||itemLayer(i)===E.filter;
const hits=(x,y)=>E.items.filter(i=>eligible(i)&&inside(i,x,y)).sort((a,b)=>{const ap=itemLayer(a)===E.tab,bp=itemLayer(b)===E.tab;if(ap!==bp)return bp-ap;/* a garden lies under what stands on it */const au=a.t==="things"&&!!KIT[a.o.k].under,bu=b.t==="things"&&!!KIT[b.o.k].under;if(au!==bu)return au-bu;/* of two painted pieces, the one in front: that is the one being looked at */if(a.t==="things"&&b.t==="things"&&(KIT[a.o.k].solidAt||KIT[b.o.k].solidAt))return b.o.y-a.o.y;const area=box(a)[0]*box(a)[1]-box(b)[0]*box(b)[1];return Math.abs(area)<1?b.o.y-a.o.y:area});
const hit=(x,y)=>hits(x,y)[0]||null;
const selectAt=(x,y,cycle=false)=>{const L=hits(x,y);if(!L.length)return null;if(cycle)return L[(L.indexOf(E.sel)+1)%L.length];return E.sel&&L.includes(E.sel)&&box(L[0])[0]>=box(E.sel)[0]*.6?E.sel:L[0]};
const place=(i,x,y)=>{i.o.x=x;i.o.y=y;if(i.d){i.d.x=i.d.hx=SX+x;i.d.y=i.d.hy=SY+y}};
const PAD=()=>typeof streamRegion!=="undefined"&&streamRegion(E.room)?600:0;
const coord=(v,max,snap=E.snap)=>Math.round(clamp(snap?Math.round(v/E.gridSize)*E.gridSize:v,-PAD(),max+PAD()));
const shiftedPath=(p,dx,dy)=>p&&[coord(p[0]+dx,rw(),false),coord(p[1]+dy,rh(),false)];
function commitPosition(i,x,y){if(!i||!Number.isFinite(x)||!Number.isFinite(y))return;const X=coord(x,rw(),false),Y=coord(y,rh(),false),dx=X-i.o.x,dy=Y-i.o.y;
  if(!dx&&!dy)return;if(i.t==="people"){const p=R().people,m=p[i.key]||[0,0];p[i.key]=[m[0]+dx,m[1]+dy]}else{place(i,X,Y);if(i.o.to)i.o.to=shiftedPath(i.o.to,dx,dy)}done()}
function setTool(tool){if(E.dr){restoreDrag(E.dr);E.dr=null;ov.classList.remove("drag");build()}E.tool=tool;E.space=false;E.put=tool==="place"?E.brush:null;if(tool==="erase")E.sel=null;if(tool==="place")E.library="assets";ui()}
function frameSelection(){if(!E.sel)return;const [w,h]=box(E.sel),o=E.sel.o;E.cam.x=o.x;E.cam.y=o.y-h/2;E.cam.z=clamp(Math.min(W/(w+220),H/(h+200)),minZ()*.96,2.1);clampCam()}
function toolState(){for(const b of document.querySelectorAll("[data-tool]"))b.setAttribute("aria-pressed",String(E.tool===b.dataset.tool));
  for(const [id,on] of [["grid",E.grid],["snap",E.snap],["showAssets",E.library==="assets"],["showScene",E.library==="scene"]])$(id).setAttribute("aria-pressed",String(on));
  $("selectFilter").value=E.filter;$("gridSize").value=String(E.gridSize);$("frame").disabled=!E.sel;
  $("assetBox").hidden=E.library!=="assets";$("sceneBox").hidden=E.library!=="scene";
  ov.classList.toggle("hand",E.tool==="hand"||E.space);ov.classList.toggle("erase",E.tool==="erase"&&!E.space);ov.classList.toggle("put",!E.space&&E.tool==="place"&&!!E.put);ov.classList.toggle("on",false);
  $("modeHelp").textContent=({select:"Drag object to move · drag empty ground to pan · Alt-click cycles",hand:"Drag to pan · wheel or pinch to zoom",place:E.put?"Click to place · V returns to selection":"Choose an asset from the library",erase:"Click an object to erase · V returns to selection"})[E.tool]}
const lockedIn=(i,r)=>i&&i.t=="enemies"&&(r=="stair"&&/^e[1-4]$/.test(i.o.g)||r=="pass"&&i.o.g=="maw"||r==="timber"&&i.o.g==="boss"&&i.o.t==="redhound"||r==="throne"&&i.o.g==="oracle"),locked=i=>lockedIn(i,E.room);
/* where trees, rocks and lanterns are loose pieces. On the older maps they are painted in, so they are not offered there */
const connector=()=>typeof streamRoad!=="undefined"&&streamRoad(E.room);
const LOOSE=["village","stair","pass","timber","falls","divide","throne"],tabs=()=>connector()?[["scenery","Scenery"],...(E.room==="divide-road"?[["enemies","Enemies"]]:[])]:[["enemies","Enemies"],...(LOOSE.includes(E.room)?[["scenery","Scenery"]]:[]),["pickups","Pickups"],["people","People"]],kinds=t=>Object.keys(KIT).filter(k=>KIT[k].tab==t&&(t!="scenery"||KIT[k].wild&&(!KIT[k].room||KIT[k].room===E.room||E.room==="throne"&&KIT[k].room==="divide"||(E.room==="river-road"||E.room==="falls"||E.room==="falls-road")&&KIT[k].room==="timber")&&!(E.room==="timber"&&!KIT[k].room&&/^pine|^bush/.test(k))));
const folksAway=()=>E.room==="timber"?R().away:MK.data.away;
const bad=i=>i.t=="enemies"&&(!stFree(SX+i.o.x,SY+i.o.y)||isWet(i.o.x,i.o.y)||i.o.to&&(!stFree(SX+i.o.to[0],SY+i.o.to[1])));

/* ---------- the game's own loop, held still ---------- */
const minZ=()=>Math.min(W/rw(),H/rh());
function clampCam(){const C=E.cam,m=minZ(),A=areaOf(E.room),L=A&&worldExtent();/* on the joined map the view goes wherever the world goes */if(L){C.z=clamp(C.z,Math.min(m*.96,.1),2.4);C.x=clamp(C.x,L[0]-A.x,L[2]-A.x);C.y=clamp(C.y,L[1]-A.y,L[3]-A.y);return}C.z=clamp(C.z,m*.96,2.4);const hw=W/2/C.z,hh=H/2/C.z;const P=PAD();C.x=rw()+P*2<=hw*2?rw()/2:clamp(C.x,hw-P,rw()+P-hw);C.y=rh()+P*2<=hh*2?rh()/2:clamp(C.y,hh-P,rh()+P-hh)}
const fit=()=>{E.cam={x:rw()/2,y:rh()/2,z:minZ()*.96};drawNavigator()};
function start(){
  update=dt=>{time+=dt;for(const k of cats)k.hp=k.mhp;for(const d of dogs){const e=d.e||{};d.fx=d.lx;d.fy=d.ly;d.see=0}for(const a of[parts,fxs,rings])a.length=0};
  updateCam=()=>{clampCam();cam.x=SX+E.cam.x;cam.y=SY+E.cam.y;cam.z=E.cam.z};
  /* wipe the whole picture first: past the edge of the map nothing else would */
  draw=(f=>()=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation="source-over";g.fillStyle="#0a1022";g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore();f()})(draw);
  drawCat=()=>{};drawPause=()=>{};drawPetals=()=>{};drawDrop=(f=>p=>{p.life=1e6;f(p)})(drawDrop);drawHUD=overlay;togglePause=()=>{};endStory=()=>{};startGame=()=>{};actx=(f=>()=>f())(actx);
  /* the public page is a minute behind a save, so for a little while trust what was just sent */
  try{const S=JSON.parse(localStorage.kcMapSent||"null");if(S&&Date.now()-S.t<6e5&&S.d!=pub){MK.data=MK.fix(JSON.parse(S.d));pub=str()}}catch(e){}
  E.base=pub;let D=null;try{D=JSON.parse(localStorage.kcMapDraft||"null")}catch(e){}
  /* a draft from before a new map was added gets it too */if(D)try{D.base=JSON.stringify(MK.fix(JSON.parse(D.base)));D.d=MK.fix(D.d)}catch(e){}
  if(D&&D.d&&JSON.stringify(D.d)!=pub){MK.data=MK.fix(D.d);E.base=D.base;if(D.base!=pub)asked()}last=str();
  const h=location.hash.slice(1);if(PLACE[h])E.room=h;if(connector())E.tab="scenery";build();fit();E.ready=true;ui();$("load").remove();for(const t of[300,1500,4000,9000])setTimeout(thumbs,t)}
/* world to picture */
const px=(x,y)=>[(x+SX-cam.x)*cam.z+W/2,(y+SY-cam.y)*cam.z+H/2];
const tag=(s,x,y,col="#fff4e0",sz=20)=>{g.font=sz+"px "+BODY;const w=g.measureText(s).width+14;g.fillStyle="#140b12d8";g.fillRect(x-w/2,y-sz,w,sz+7);g.fillStyle=col;g.textAlign="center";g.fillText(s,x,y);g.textAlign="left"};
const line=(P,close)=>{g.beginPath();P.forEach((p,i)=>{const q=px(p[0],p[1]);i?g.lineTo(...q):g.moveTo(...q)});if(close)g.closePath()};
function overlay(){paused=false;thumbDraw();g.save();const Q=ROOMS[E.room],z=cam.z;
  if(E.grid){let step=E.gridSize;while(step*z<12)step*=2;const l=Math.max(0,E.cam.x-W/2/z),r=Math.min(rw(),E.cam.x+W/2/z),t=Math.max(0,E.cam.y-H/2/z),b=Math.min(rh(),E.cam.y+H/2/z);g.strokeStyle="#e4d7a630";g.lineWidth=1;g.beginPath();for(let x=Math.ceil(l/step)*step;x<=r;x+=step){g.moveTo(...px(x,t));g.lineTo(...px(x,b))}for(let y=Math.ceil(t/step)*step;y<=b;y+=step){g.moveTo(...px(l,y));g.lineTo(...px(r,y))}g.stroke()}

  if(E.walk){g.fillStyle="#58e08a38";g.strokeStyle="#58e08a";g.lineWidth=2;for(const p of[Q.floor,...(Q.more||[])]){line(p,1);g.fill();g.stroke()}g.fillStyle="#ff4a5a70";for(const s of Q.solid){if(AWAY.has(s[4]))continue;const q=px(s[0],s[1]);g.beginPath();g.ellipse(q[0],q[1],(s[2]+12)*z,(s[3]+5)*z,0,0,TAU);g.fill()}for(const o of R().things)for(const [dx,dy,rx,ry] of mtFeet(o)){const q=px(o.x+dx,o.y+dy);g.beginPath();g.ellipse(q[0],q[1],(rx+12)*z,(ry+5)*z,0,0,TAU);g.fill()}}
  for(const d of Q.doors){const q=px(d.x,d.y);tag("Door: "+PLACE[d.to],q[0],q[1]-6,"#bfe4ff",17)}
  if(E.room=="stair"){for(const[n,x,y]of[["Shadow comes in",470,150],["Purification Bowl",1778,1075],["Way out",2110,300]])tag(n,...px(x,y),"#bfe4ff",17)}
  if(E.room=="pass"){for(const[n,x,y]of[["Shadow comes in",130,430],["Iron gate",3103,262]])tag(n,...px(x,y),"#bfe4ff",17)}
  if(E.room==="timber"){for(const[n,x,y]of[["Forest entrance",120,440],["Bowl of leaves",700,1010],["Village in the trees",3440,470],["Red Hound’s stump",5960,790],["Last gate",6500,790]])tag(n,...px(x,y),"#ffdb9b",17)}
  for(const i of E.items){if(i.t!="enemies")continue;const e=i.o,on=i===E.sel;
    if(e.to){g.strokeStyle=on?"#ffd98a":"#ffd98a99";g.lineWidth=on?3:2;g.setLineDash([8,7]);line([[e.x,e.y],e.to]);g.stroke();g.setLineDash([]);const q=px(...e.to);g.fillStyle="#140b12";g.beginPath();g.arc(q[0],q[1],10,0,TAU);g.fill();g.fillStyle="#ffd98a";g.beginPath();g.arc(q[0],q[1],7,0,TAU);g.fill()}
    if(bad(i)){const q=px(e.x,e.y-box(i)[1]);tag("Stuck here",q[0],q[1]-4,"#ff8a90",18)}}
  const mark=(i,col,w)=>{const[a,b]=box(i),q=px(i.o.x-a/2,i.o.y-b);g.strokeStyle="#140b12";g.lineWidth=w+3;g.strokeRect(q[0],q[1],a*z,(b+(i.o.market?30:10))*z);g.strokeStyle=col;g.lineWidth=w;g.strokeRect(q[0],q[1],a*z,(b+(i.o.market?30:10))*z)};
  const hv=E.over&&!E.dr&&!E.space&&(E.tool==="select"||E.tool==="erase")?hit(E.mx,E.my):null,fv=E.over&&!E.dr&&!E.space&&(E.tool==="select"||E.tool==="erase")?farHit(E.mx,E.my):null;
  if(fv){const A=areaOf(E.room),i={...fv,o:{...fv.o,x:fv.o.x+fv.A.x-A.x,y:fv.o.y+fv.A.y-A.y}};mark(i,E.tool==="erase"?"#ff5a6e":"#fff4e0",2);const q=px(i.o.x,i.o.y-box(i)[1]);tag(name(fv),q[0],q[1]-8)}
  else if(hv&&hv!==E.sel){mark(hv,E.tool==="erase"?"#ff5a6e":"#fff4e0",2);const q=px(hv.o.x,hv.o.y-box(hv)[1]);tag(name(hv),q[0],q[1]-8)}
  if(E.sel){mark(E.sel,"#ffd98a",3);const q=px(E.sel.o.x,E.sel.o.y-box(E.sel)[1]),[ax,ay]=px(E.sel.o.x,E.sel.o.y);g.strokeStyle="#ffd98a";g.lineWidth=2;g.beginPath();g.moveTo(ax-11,ay);g.lineTo(ax+11,ay);g.moveTo(ax,ay-11);g.lineTo(ax,ay+11);g.stroke();g.fillStyle="#ffd98a";g.fillRect(ax-3,ay-3,6,6);if(!bad(E.sel))tag(name(E.sel),q[0],q[1]-8,"#ffd98a")}
  if(E.put&&E.over&&!E.space){const[t,k]=E.put,q=px(coord(E.mx,rw()),coord(E.my,rh())),T=E.thumbs[t+k],b=t=="enemies"?FOES[k].slice(1):[KIT[k].w,KIT[k].h],ok=t!="enemies"||stFree(SX+E.mx,SY+E.my);g.strokeStyle=ok?"#58e08a":"#ff5a6e";g.lineWidth=3;g.beginPath();g.ellipse(q[0],q[1],b[0]/2*z,b[0]/5*z,0,0,TAU);g.stroke();if(T){g.globalAlpha=.75;g.imageSmoothingEnabled=false;const s=T.s*z;g.drawImage(T.k,q[0]-T.k.width*s/2,q[1]-(T.k.height-20)*s,T.k.width*s,T.k.height*s)}}
  g.restore()}
const RANK_LABEL={novice:"Novice",veteran:"Veteran",champion:"Champion"};
const name=i=>i.t=="enemies"?FOES[i.o.t][0]+" ("+RANK_LABEL[MK.tier(i.o)]+")":i.t=="things"?KIT[i.o.k].n:i.o.market?"Fishmonger (Market)":FOLK[i.o.sh]||"Villager";

/* ---------- little pictures: the game draws each piece on a clean canvas, and it is copied off before the next frame ---------- */
let want=[];
function thumbs(){want=[...[...STORYFOES,"witch","longshot","redhound","tmaw","marshal","ffang","oracle"].map(k=>["enemies",k]),...[...kinds("pickups"),...Object.keys(KIT).filter(k=>KIT[k].tab==="scenery"&&KIT[k].wild)].map(k=>["things",k])]}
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
  $("rooms").innerHTML=Object.keys(PLACE).map(r=>`<option value="${r}"${r===E.room?" selected":""}>${PLACE[r]}</option>`).join("");
  $("tabs").innerHTML=tabs().map(t=>btn(t[1],t[0]==E.tab,`data-t="${t[0]}"`)).join("");
  const query=$("assetSearch").value.trim().toLowerCase(),L=(E.tab=="enemies"?foeKinds().map(k=>["enemies",k,FOES[k][0]]):kinds(E.tab).map(k=>["things",k,KIT[k].n])).filter(([t,k,n])=>!query||n.toLowerCase().includes(query)||k.toLowerCase().includes(query)).sort((a,b)=>a[2].localeCompare(b[2]));
  if(E.tab=="people"){const folkLabel=s=>E.room==="timber"&&s==="fish"?"Fishmonger (Market)":FOLK[s]||s;const S=[...new Set([...CAST[E.room]().map(n=>n.sh),...(E.room=="village"?["bonfire"]:[])])];$("tiles").className="names";$("tiles").innerHTML=S.filter(s=>!query||folkLabel(s).toLowerCase().includes(query)||s.includes(query)).map(s=>`<label class="ck"><input type="checkbox" data-w="${s}" ${folksAway().includes(s)?"":"checked"}>${folkLabel(s)}</label>`).join("")||"<p>Nobody lives here.</p>"}
  else{$("tiles").className="";$("tiles").innerHTML=L.map(([t,k,n])=>`<button data-put="${t}:${k}" aria-pressed="${!!E.put&&E.put[1]==k&&E.put[0]==t}"><canvas></canvas>${n}</button>`).join("");for(const[t,k]of L){const T=E.thumbs[t+k],el=document.querySelector(`[data-put="${t}:${k}"] canvas`);if(T&&el)tile(el,T.k)}if(!L.length)$("tiles").innerHTML="<p>No matching assets.</p>"}
  panel()}
function sceneList(){if(E.library!=="scene")return;const q=$("sceneSearch").value.trim().toLowerCase(),L=E.items.map((i,n)=>({i,n})).filter(({i})=>eligible(i)&&(!q||name(i).toLowerCase().includes(q)||String(i.o.id||i.o.g||i.key||"").toLowerCase().includes(q)));
  if(q)L.sort((a,b)=>name(a.i).localeCompare(name(b.i)));else L.sort((a,b)=>Math.hypot(a.i.o.x-E.cam.x,a.i.o.y-E.cam.y)-Math.hypot(b.i.o.x-E.cam.x,b.i.o.y-E.cam.y));
  $("sceneCount").textContent=L.length+" objects · "+(q?"search results":"nearest to view first");$("sceneMore").hidden=L.length<=E.sceneLimit;
  const root=$("sceneList");root.replaceChildren();for(const{i,n}of L.slice(0,E.sceneLimit)){const b=document.createElement("button"),label=document.createElement("span"),pos=document.createElement("small");b.className="scene-row";b.dataset.scene=String(n);b.setAttribute("aria-pressed",String(i===E.sel));label.textContent=name(i);pos.textContent=Math.round(i.o.x)+", "+Math.round(i.o.y);b.append(label,pos);root.append(b)}}
function panel(){$("un").disabled=!E.undo.length;$("re").disabled=!E.redo.length;toolState();sceneList();
  const n=connector()?R().things.length:R().enemies.length;$("hint").textContent=n+(connector()?" scenery objects · ":" enemies · ")+(str()==pub?"Saved":"Unsaved changes");
  const s=E.sel,el=$("sel");$("selectionStatus").textContent=s?itemLayer(s):"No selection";
  if(E.tool==="place"){el.innerHTML=E.put?`<div class="top"><h2>Placing: ${E.put[0]==="enemies"?FOES[E.put[1]][0]:KIT[E.put[1]].n}</h2>${btn("Select",null,'data-a="stop"')}</div><p>Click the map to place. Press V to select.</p>`:"<p>Choose an asset below to start placing.</p>";return}
  if(!s){el.innerHTML=E.tool==="erase"?"<p>Click an object to erase it. Story-critical objects are protected.</p>":E.tool==="hand"?"<p>Drag the map or switch to Select to edit.</p>":"<p>Select an object on the map, or find it in Scene Objects.</p>";return}
  const o=s.o,foe=s.t=="enemies",lk=locked(s),seg=(a,b)=>`<div class="seg">${a}${b}</div>`;
  let h=`<div class="top">${foe&&!lk?`<select data-a="type" aria-label="Kind of enemy">${Object.keys(FOES).filter(k=>foeKinds().includes(k)||k==o.t).map(k=>`<option value="${k}"${k==o.t?" selected":""}>${FOES[k][0]}</option>`).join("")}</select>`:`<h2>${name(s)}</h2>`}${s.t=="people"?"":(lk?"":btn("Copy",null,'data-a="copy"')+btn("Delete",null,'data-a="del"'))}</div>`;
  h+=`<div class="pos"><label>X <input type="number" aria-label="X position" data-axis="x" value="${Math.round(o.x)}" min="0" max="${rw()}" step="1"></label><label>Y <input type="number" aria-label="Y position" data-axis="y" value="${Math.round(o.y)}" min="0" max="${rh()}" step="1"></label></div><div class="row">${btn("Focus",null,'data-a="focus"')}${btn("Next overlapping",null,'data-a="cycle"')}</div>`;
  if(foe){if(bad(s))h+='<p id="warn">This spot is a wall, a tree or water. Move this one to open ground.</p>';
    const rank=MK.tier(o),rankHelp={novice:o.t==="witch"?"One life; no feints":"Lower health and guard",veteran:"Standard combat and detection",champion:o.t==="witch"?"Two lives, more feints, four lights and faster detection":"50% more health, stronger guard, faster movement and detection"};h+=`<div class="ranklabel">Enemy rank</div><div class="seg ranks">${MK.tiers.map(t=>btn(RANK_LABEL[t],rank===t,`data-rank="${t}" title="${rankHelp[t]}"`)).join("")}</div><p class="rankhelp">${rankHelp[rank]}</p>`+seg(btn("Stands guard",!o.to,'data-a="stand"'),btn("Walks a path",o.to,'data-a="walk"'));
    const a=Math.atan2((o.look||[1,.3])[1],(o.look||[1,.3])[0]),q=((Math.round(a/(Math.PI/4))%8)+8)%8;
    h+=`<div class="face"><div id="pad" aria-label="Which way he looks">${DIRS.map((d,i)=>d?btn(ARW[i],((Math.round(Math.atan2(d[1],d[0])/(Math.PI/4))%8)+8)%8==q&&!o.to,`data-d="${i}"`):"<span></span>").join("")}</div><p>${o.to?"Drag the yellow dot to where his walk ends. An arrow makes him stand guard that way.":"Which way he faces."}</p></div>`;
    /* this one's own numbers (enemy_stats.js); a gold box differs from the usual for his kind and is saved with him */
    if(typeof ESTATS!="undefined"){const B=ESTATS.of(o.t),st=o.st||{};h+=`<div class="ranklabel">Stats</div><div class="stats">${ESTATS.fields.filter(([k])=>!(ESTATS.noHp(o.t)&&(k=="hp"||k=="gd"))).map(([k,n,step,lo,hi])=>`<label>${n}<input type="number" aria-label="${n}" data-st="${k}" step="${step}" min="${lo}" max="${hi}" value="${st[k]!=null?st[k]:B[k]}"${st[k]!=null?' class="set"':""}></label>`).join("")}</div>${o.st?`<div class="row">${btn("Reset stats",null,'data-a="nostats"')}</div>`:""}`}
    if(lk)h+=`<p>${E.room==="timber"?"Chapter 2 needs Red Hound":E.room=="pass"?"The story ends with him":"Carries a moon shard"}, so he can't be deleted.</p>`}
  if(s.t==="things"&&KIT[o.k].tfKind==="home")h+=btn(o.m?"Unmirror":"Mirror",null,'data-a="mirror"');
  if(s.t=="people")h+=`<p>${o.market?"Move the entire fish market: seller, stall, collision and shop interaction.":"Drag to move."}</p><div class="row">${btn("Usual spot",null,'data-a="home"')}${btn("Send away",null,'data-a="away"')}</div>`;
  el.innerHTML=h}
function del(){const s=E.sel;if(!s||locked(s))return;if(s.t=="people"){folksAway().push(s.o.sh);E.sel=null;done();ui();return}const L=R()[s.t];L.splice(L.indexOf(s.o),1);E.sel=null;done()}
function copy(){const s=E.sel;if(!s||s.t=="people"||locked(s))return;const o=JSON.parse(JSON.stringify(s.o));const x=coord(o.x+48,rw()),y=coord(o.y+32,rh());if(o.to)o.to=shiftedPath(o.to,x-o.x,y-o.y);o.x=x;o.y=y;if(s.t=="enemies")o.g="m"+uid();else o.id=uid();R()[s.t].push(o);E.sel={t:s.t,o};done()}
const stop=()=>setTool("select");
$("side").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const D=b.dataset,s=E.sel;
  if(D.t){E.tab=D.t;$("assetSearch").value="";if(E.tool==="place")setTool("select");else ui()}
  else if(D.put){E.brush=D.put.split(":");E.sel=null;setTool("place")}
  else if(D.scene!==undefined){const i=E.items[+D.scene];if(i){E.sel=i;E.pickAt=[i.o.x,i.o.y-8];setTool("select");frameSelection();panel()}}
  else if(D.a==="focus"){frameSelection();sceneList()}
  else if(D.a==="cycle"&&s){const next=selectAt(...(E.pickAt||[s.o.x,s.o.y-8]),true);if(next){E.sel=next;panel()}}
  else if(D.d&&s){const d=DIRS[D.d];s.o.look=d;delete s.o.to;done()}
  else if(D.a=="stop")stop();else if(D.a=="del"||D.a=="away")del();else if(D.a=="copy")copy();
  else if(D.a=="home"){delete R().people[s.key];done()}
  else if(D.a==="mirror"&&s?.t==="things"){if(s.o.m)delete s.o.m;else s.o.m=1;done()}
  else if(D.rank&&s?.t==="enemies"){MK.setTier(s.o,D.rank);done()}
  else if(D.a==="nostats"&&s?.t==="enemies"){delete s.o.st;done()}
  else if(D.a=="stand"){delete s.o.to;done()}else if(D.a=="walk"&&!s.o.to){let to=[s.o.x+120,s.o.y];for(const v of[[120,0],[-120,0],[0,90],[0,-90],[70,50],[-70,-50]])if(stFree(SX+s.o.x+v[0],SY+s.o.y+v[1])){to=[s.o.x+v[0],s.o.y+v[1]];break}s.o.to=to;done()}});
$("side").addEventListener("change",e=>{const t=e.target;if(t.dataset.axis&&E.sel){const i=E.sel,v=t.value.trim()===""?NaN:Number(t.value);commitPosition(i,t.dataset.axis==="x"?v:i.o.x,t.dataset.axis==="y"?v:i.o.y);panel()}else if(t.id=="walk")E.walk=t.checked;else if(t.dataset.w){const A=folksAway(),i=A.indexOf(t.dataset.w);if(t.checked){if(i>=0)A.splice(i,1)}else if(i<0)A.push(t.dataset.w);done()}else if(t.dataset.st&&E.sel?.t==="enemies"){const o=E.sel.o,s=ESTATS.clean(o.t,Object.assign({},o.st,{[t.dataset.st]:t.value===""?null:+t.value}));if(s)o.st=s;else delete o.st;done()}else if(t.dataset.a=="type"&&E.sel){E.sel.o.t=t.value;delete E.sel.o.hp;delete E.sel.o.lv;delete E.sel.o.st;t.blur();done()}});
function chooseRoom(r,point){if(!PLACE[r])return;if(E.dr){restoreDrag(E.dr);E.dr=null;ov.classList.remove("drag")}E.room=r;location.hash=r;E.sel=null;E.put=null;E.brush=null;E.tool="select";E.filter="all";E.sceneLimit=80;$("sceneSearch").value="";$("assetSearch").value="";if(!tabs().some(t=>t[0]==E.tab))E.tab=tabs()[0][0];build();fit();ui();if(point){E.cam.z=Math.max(E.cam.z,.8);E.cam.x=point[0];E.cam.y=point[1];clampCam();drawNavigator()}}
$("rooms").addEventListener("change",e=>chooseRoom(e.target.value));
$("tools").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.tool)setTool(b.dataset.tool);else if(b.id==="grid"){E.grid=!E.grid;toolState()}else if(b.id==="snap"){E.snap=!E.snap;if(E.snap)E.grid=true;toolState()}else if(b.id==="frame"){frameSelection();sceneList()}});
$("selectFilter").onchange=()=>{E.filter=$("selectFilter").value;if(E.sel&&!eligible(E.sel))E.sel=null;E.sceneLimit=80;panel()};
$("gridSize").onchange=()=>{E.gridSize=Number($("gridSize").value)||16;toolState()};
$("showAssets").onclick=()=>{E.library="assets";ui()};$("showScene").onclick=()=>{E.library="scene";E.sceneLimit=80;panel()};
$("sceneSearch").oninput=()=>{E.sceneLimit=80;sceneList()};$("assetSearch").oninput=()=>ui();
$("sceneMore").onclick=()=>{E.sceneLimit+=80;sceneList()};
$("un").onclick=()=>step(E.undo,E.redo);$("re").onclick=()=>step(E.redo,E.undo);
const zoom=(f,x,y)=>{const C=E.cam;if(x==null){x=C.x;y=C.y}const z=C.z;C.z=clamp(z*f,areaOf(E.room)?Math.min(minZ()*.96,.1):minZ()*.96,2.4);C.x=x+(C.x-x)*z/C.z;C.y=y+(C.y-y)*z/C.z;clampCam()};
$("zi").onclick=()=>zoom(1.35);$("zo").onclick=()=>zoom(1/1.35);$("zf").onclick=fit;

/* ---------- pointer and keys ---------- */
const at=e=>{const r=ov.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H),x=(e.clientX-r.left-(r.width-W*s)/2)/s,y=(e.clientY-r.top-(r.height-H*s)/2)/s;return[(x-W/2)/E.cam.z+E.cam.x,(y-H/2)/E.cam.z+E.cam.y,s]};
const PT=new Map();
function restoreDrag(D){if(!D||!D.i)return;if(D.k==="move"){place(D.i,D.ox,D.oy);if(D.to)D.i.o.to=D.to.slice()}else if(D.k==="to")D.i.o.to=D.to.slice()}
function dragCamera(e,x,y,s){const D=E.dr;ov.classList.add("drag");E.cam.x=D.X-(e.clientX-D.cx)/s/E.cam.z;E.cam.y=D.Y-(e.clientY-D.cy)/s/E.cam.z;clampCam()}
ov.addEventListener("pointerdown",e=>{if(!E.ready)return;ov.setPointerCapture(e.pointerId);PT.set(e.pointerId,[e.clientX,e.clientY]);if(document.activeElement)document.activeElement.blur();let[x,y]=at(e);E.mx=x;E.my=y;E.over=true;
  if(PT.size>1){restoreDrag(E.dr);build();panel();E.dr={k:"pinch"};return}
  const D={cx:e.clientX,cy:e.clientY,X:E.cam.x,Y:E.cam.y};
  if(e.button===1||e.button===2||E.space||E.tool==="hand"){E.dr={k:"pan",...D};return}
  if(E.tool==="erase"){const q=farHit(x,y);if(q){hop(q.r);E.dr={k:"erase",i:E.items.find(i=>i.o===q.o),...D,X:E.cam.x,Y:E.cam.y};return}E.dr={k:"erase",i:hit(x,y),...D};return}
  if(E.tool==="place"){E.dr={k:"put",...D};return}
  const rad=16/E.cam.z,w=[E.sel,...E.items].find(i=>i&&eligible(i)&&i.o.to&&i.t==="enemies"&&Math.hypot(i.o.to[0]-x,i.o.to[1]-y)<rad);
  if(w){E.sel=w;E.dr={k:"to",i:w,to:w.o.to.slice(),...D};panel();return}
  const q=e.altKey?null:farHit(x,y);if(q){hop(q.r);[x,y]=at(e);E.mx=x;E.my=y;D.X=E.cam.x;D.Y=E.cam.y}
  E.pickAt=[x,y];const i=q?E.items.find(i=>i.o===q.o):selectAt(x,y,e.altKey);
  if(i){E.sel=i;E.dr={k:"move",i,dx:i.o.x-x,dy:i.o.y-y,ox:i.o.x,oy:i.o.y,to:i.o.to&&i.o.to.slice(),...D};panel()}
  else{E.dr={k:"blank",...D}}
});
ov.addEventListener("pointermove",e=>{if(!E.ready)return;const old=PT.get(e.pointerId);if(old&&PT.size===2){const o=[...PT].find(p=>p[0]!==e.pointerId)[1],a=Math.hypot(old[0]-o[0],old[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);PT.set(e.pointerId,[e.clientX,e.clientY]);const m=at({clientX:(e.clientX+o[0])/2,clientY:(e.clientY+o[1])/2});if(a>10)zoom(b/a,m[0],m[1]);return}
  if(old)PT.set(e.pointerId,[e.clientX,e.clientY]);const[x,y,s]=at(e);E.mx=x;E.my=y;E.over=true;const D=E.dr;
  if(!D){ov.classList.toggle("on",E.tool==="select"&&!E.space&&!!(farHit(x,y)||hit(x,y)));return}
  if(D.cx!=null&&!D.mv){if(Math.hypot(e.clientX-D.cx,e.clientY-D.cy)<5)return;D.mv=1}
  if(D.k==="pan"||D.k==="blank"){dragCamera(e,x,y,s);return}
  if(D.k==="to"){D.i.o.to=[coord(x,rw()),coord(y,rh())];return}
  if(D.k==="move"){let X=coord(x+D.dx,rw()),Y=coord(y+D.dy,rh());if(e.shiftKey){if(Math.abs(X-D.ox)>=Math.abs(Y-D.oy))Y=D.oy;else X=D.ox}place(D.i,X,Y);if(D.to)D.i.o.to=shiftedPath(D.to,X-D.ox,Y-D.oy);
    const m=MT.items.find(p=>p.mt===D.i.o)||drops.find(p=>p.mt===D.i.o);if(m){m.x=SX+X;m.y=SY+Y}for(const input of $("sel").querySelectorAll("[data-axis]"))input.value=Math.round(D.i.o[input.dataset.axis]);}
});
const up=e=>{PT.delete(e.pointerId);ov.classList.remove("drag");const D=E.dr;if(!D)return;if(D.k==="pinch"){if(!PT.size)E.dr=null;return}E.dr=null;
  if(e.type==="pointercancel"){restoreDrag(D);build();panel();return}
  if(D.k==="put"&&!D.mv&&E.put){/* put down on the ground of another area, it belongs there */
    const A=areaOf(E.room);if(A&&(E.mx<0||E.my<0||E.mx>A.w||E.my>A.h)){const q=worldPick(E.mx+A.x,E.my+A.y);if(q&&q[0]!==E.room&&(E.put[0]==="things"||!streamRoad(q[0]))){hop(q[0]);const B=areaOf(E.room);E.mx+=A.x-B.x;E.my+=A.y-B.y}}
    const[t,k]=E.put,o={x:coord(E.mx,rw()),y:coord(E.my,rh())};R()[t].push(t==="enemies"?{g:"m"+uid(),t:k,...o,look:[-1,.3]}:{id:uid(),k,...o});done()}
  else if(D.k==="erase"&&!D.mv&&D.i){E.sel=D.i;del();panel()}
  else if(D.k==="to"&&D.mv)done();
  else if(D.k==="move"&&D.mv){if(D.i.t==="people"){const p=R().people,m=p[D.i.key]||[0,0];p[D.i.key]=[m[0]+D.i.o.x-D.ox,m[1]+D.i.o.y-D.oy]}E.pickAt=[D.i.o.x,D.i.o.y-8];done()}
  else if(D.k==="blank"&&!D.mv){E.sel=null;panel()}
  else if(D.k==="pan"||D.k==="blank")sceneList();
};
ov.addEventListener("pointerup",up);ov.addEventListener("pointercancel",up);ov.addEventListener("pointerleave",()=>{if(!E.dr){E.over=false;ov.classList.remove("on")}});ov.addEventListener("contextmenu",e=>e.preventDefault());
ov.addEventListener("wheel",e=>{e.preventDefault();const[x,y]=at(e);zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0022),x,y)},{passive:false});
window.EDKEY=e=>{if(!E.ready)return;const k=e.key,m=e.ctrlKey||e.metaKey,low=k.toLowerCase();
  if(e.type==="keyup"){if(k===" "&&E.space){E.space=false;toolState()}return}
  if($("dlg").open)return;if($("worldDlg").open)return worldKey(e);
  if(k===" "&&!m){e.preventDefault();E.space=true;toolState();return}
  if(m&&low==="z"){e.preventDefault();e.shiftKey?step(E.redo,E.undo):step(E.undo,E.redo)}
  else if(m&&low==="y"){e.preventDefault();step(E.redo,E.undo)}
  else if(m&&low==="d"){e.preventDefault();copy()}else if(m&&low==="s"){e.preventDefault();save()}
  else if(k==="Escape"){if(E.dr){restoreDrag(E.dr);E.dr=null;build()}E.sel=null;setTool("select")}
  else if((k==="Delete"||k==="Backspace")&&!m){e.preventDefault();del()}
  else if(!m&&!e.altKey&&["v","h","b","x","g","s","f"].includes(low)){e.preventDefault();const tool={v:"select",h:"hand",b:"place",x:"erase"}[low];if(tool)setTool(tool);else if(low==="g"){E.grid=!E.grid;toolState()}else if(low==="s"){E.snap=!E.snap;if(E.snap)E.grid=true;toolState()}else{frameSelection();sceneList()}}
  else if(k.startsWith("Arrow")&&(!E.sel||E.tool==="hand"||E.space)){e.preventDefault();const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(v){const n=(e.shiftKey?240:80)/E.cam.z;E.cam.x+=v[0]*n;E.cam.y+=v[1]*n;clampCam();drawNavigator()}}
  else if(k.startsWith("Arrow")&&E.sel){e.preventDefault();const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k],n=(E.snap?E.gridSize:1)*(e.shiftKey?10:1),s=E.sel;commitPosition(s,s.o.x+v[0]*n,s.o.y+v[1]*n)}
};
window.addEventListener("blur",()=>{if(E.space){E.space=false;toolState()}});
/* ---------- world and area navigation ---------- */
const nav=$("navCanvas"),worldCanvas=$("worldCanvas"),worldDlg=$("worldDlg");
function navTransform(c,x,y,w,h){const z=Math.min((c.width-12)/w,(c.height-12)/h);return {x,y,z,ox:(c.width-w*z)/2,oy:(c.height-h*z)/2}}
const navXY=(T,x,y)=>[T.ox+(x-T.x)*T.z,T.oy+(y-T.y)*T.z];
function navPoint(c,T,e){const r=c.getBoundingClientRect();return [T.x+((e.clientX-r.left)*c.width/r.width-T.ox)/T.z,T.y+((e.clientY-r.top)*c.height/r.height-T.oy)/T.z]}
function navImage(g,T,A,im){if(!A||!im?.complete||!im.naturalWidth)return;const [x,y]=navXY(T,A.x,A.y);g.drawImage(im,x,y,A.w*T.z,A.h*T.z)}
function navBox(g,T,A,col){const [x,y]=navXY(T,A.x,A.y);g.strokeStyle=col;g.lineWidth=1.5;g.strokeRect(x,y,A.w*T.z,A.h*T.z)}
function navBase(c){const g=c.getContext?.("2d");if(!g)return null;g.fillStyle="#0b1022";g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;return g}
function navAtlas(){return typeof STREAM==="undefined"?null:STREAM}
function drawNavigator(){if(!E.ready&&typeof ROOMS==="undefined")return;const g=navBase(nav);if(!g)return;const w=rw(),h=rh(),T=navTransform(nav,0,0,w,h),A={x:0,y:0,w,h},S=navAtlas(),road=S?.roads.find(p=>p.id===E.room),src=S?.paint[E.room];
  if(road&&src){navImage(g,T,src.of?{...S.paint[src.of],x:S.paint[src.of].x-src.x,y:S.paint[src.of].y-src.y}:A,src.of?S.paint[src.of].im:src.im);for(const r of [road.a,road.b]){const a=S.atlas[r];navImage(g,T,{...a,x:a.x-src.x,y:a.y-src.y},STORY.img?.[r])}}
  else navImage(g,T,A,STORY.img?.[E.room]);
  navBox(g,T,A,"#746454");const C=E.cam,hw=W/2/C.z,hh=H/2/C.z,l=Math.max(0,C.x-hw),t=Math.max(0,C.y-hh),r=Math.min(w,C.x+hw),b=Math.min(h,C.y+hh);
  const [x,y]=navXY(T,l,t);g.fillStyle="#ffd98a20";g.fillRect(x,y,(r-l)*T.z,(b-t)*T.z);navBox(g,T,{x:l,y:t,w:r-l,h:b-t},"#ffd98a");
  $("navArea").textContent=PLACE[E.room];$("zoomLevel").textContent=Math.round(C.z*100)+"%";
}
function navMove(e){const T=navTransform(nav,0,0,rw(),rh()),[x,y]=navPoint(nav,T,e);E.cam.x=x;E.cam.y=y;clampCam();drawNavigator()}
nav.addEventListener("pointerdown",e=>{if(!E.ready||e.button!==0)return;if(E.dr)return;nav.setPointerCapture(e.pointerId);E.navPointer=e.pointerId;navMove(e)});
nav.addEventListener("pointermove",e=>{if(E.navPointer===e.pointerId)navMove(e)});
for(const k of ["pointerup","pointercancel","lostpointercapture"])nav.addEventListener(k,e=>{if(E.navPointer===e.pointerId)E.navPointer=null});
nav.addEventListener("wheel",e=>{if(!E.ready)return;e.preventDefault();const T=navTransform(nav,0,0,rw(),rh()),[x,y]=navPoint(nav,T,e);zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0022),x,y);drawNavigator()},{passive:false});
$("navFit").onclick=fit;
/* THE WORLD MAP: the whole joined-up world at the editor's own scale, with everything that stands on it, and all of it can be edited there.
   Click a piece to pick it, drag it to move it, Delete to remove it. Drag empty ground to move the view, wheel to zoom, double-click to open that area.
   Drawn with the game's own drawing code on the main canvas, a screen at a time, then copied. */
const WV={x:0,y:0,z:1,down:null,dirty:true,sel:null,over:null,took:0,at:0,folk:null,folkKey:""};
function worldExtent(){const S=navAtlas();if(!S)return null;const A=[...Object.values(S.atlas),...Object.values(S.paint)],P=S.roads.flatMap(r=>r.points);
  return [Math.min(...A.map(a=>a.x),...P.map(p=>p[0])),Math.min(...A.map(a=>a.y),...P.map(p=>p[1])),Math.max(...A.map(a=>a.x+a.w),...P.map(p=>p[0])),Math.max(...A.map(a=>a.y+a.h),...P.map(p=>p[1]))]}
function DPR(){return typeof devicePixelRatio!=="undefined"&&devicePixelRatio||1}
function worldSize(){const k=DPR(),w=Math.round((worldCanvas.clientWidth||920)*k),h=Math.round((worldCanvas.clientHeight||350)*k);if(worldCanvas.width!==w||worldCanvas.height!==h){worldCanvas.width=w;worldCanvas.height=h;WV.dirty=true}return k}
function worldTransform(){const k=worldSize(),z=WV.z*k;return {x:WV.x-worldCanvas.width/2/z,y:WV.y-worldCanvas.height/2/z,z,ox:0,oy:0}}
function worldClamp(){const X=worldExtent();if(!X)return;const k=DPR(),fit=Math.min(worldCanvas.width/k/(X[2]-X[0]),worldCanvas.height/k/(X[3]-X[1]))*.9;WV.z=clamp(WV.z,Math.min(fit,1),2.4);WV.x=clamp(WV.x,X[0],X[2]);WV.y=clamp(WV.y,X[1],X[3])}
function worldFit(){const X=worldExtent();if(!X)return;worldSize();WV.x=(X[0]+X[2])/2;WV.y=(X[1]+X[3])/2;WV.z=0;worldClamp();WV.dirty=true}
function worldHere(){const S=navAtlas(),A=S&&(S.atlas[E.room]||S.paint[E.room]);if(A){WV.x=A.x+E.cam.x;WV.y=A.y+E.cam.y}WV.z=E.cam.z||1;worldClamp();WV.dirty=true}
/* everything placed anywhere on the joined map: r its area, A where that area lies, t and o as in E.items */
function worldItems(){const S=navAtlas(),L=[];if(!S)return L;for(const r of Object.keys(PLACE)){const A=S.atlas[r]||S.paint[r],d=MK.data.rooms[r];if(!A||!d)continue;
  for(const o of d.things||[])if(KIT[o.k])L.push({r,A,t:"things",o});for(const o of d.enemies||[])if(FOES[o.t])L.push({r,A,t:"enemies",o})}return L}
const under=i=>i.t==="things"&&!!KIT[i.o.k].under,worldDepth=i=>i.A.y+i.o.y-(under(i)?1e6:0);
const worldLocked=i=>i.t==="enemies"&&lockedIn(i,i.r);
const worldHit=(x,y)=>worldItems().filter(i=>inside(i,x-i.A.x,y-i.A.y)).sort((a,b)=>(b.t==="enemies")-(a.t==="enemies")||worldDepth(b)-worldDepth(a))[0]||null;
/* the villagers of every area, where the map file has put them. They are shown here and moved in their own area */
function worldFolk(){const key=JSON.stringify([MK.data.away,...Object.keys(PLACE).map(r=>[MK.data.rooms[r]?.people,MK.data.rooms[r]?.away])]);if(WV.folkKey===key)return WV.folk;WV.folkKey=key;WV.folk=[];const S=navAtlas();
  for(const r in S.atlas){let P=[];try{P=CAST[r]().filter(n=>!(r==="timber"?MK.data.rooms.timber.away:MK.data.away).includes(n.sh))}catch(e){}const A=S.atlas[r];for(const n of P){const m=MK.data.rooms[r].people[MT.key(P,n)]||[0,0];n.x+=m[0]+A.x;n.y+=m[1]+A.y;n.t0=0;n.hide=false;delete n.path;n.r=r;WV.folk.push(n)}}return WV.folk}
function worldDrawItem(i){const x=SX+i.A.x+i.o.x,y=SY+i.A.y+i.o.y,K=i.t==="things"&&KIT[i.o.k];if(K&&K.draw&&!K.item)return K.draw(x,y,{},i.o);
  const T=E.thumbs[i.t+(K?i.o.k:i.o.t)];if(T)g.drawImage(T.k,x-T.k.width/2,y-T.k.height+20)}
/* one screen of the world on the game's canvas, as the game itself would draw it: ground, trails, the pieces on them */
function worldScreen(cx,cy,z,w,h){const S=navAtlas(),o={x:0,y:0},kc=c.width/W,keep={x:cam.x,y:cam.y,z:cam.z};if(typeof CL!=="undefined")CL.flat=true;/* many screens side by side: the clouds must not slide between them */
  g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle="#0b1022";g.fillRect(0,0,c.width,c.height);
  cam.x=SX+cx;cam.y=SY+cy;cam.z=z;g.setTransform(kc*z,0,0,kc*z,c.width/2-cam.x*kc*z,c.height/2-cam.y*kc*z);g.imageSmoothingEnabled=false;
  try{streamBase(o);streamPiece("ground",o);for(const p of S.roads)if(!S.paint[p.id].of)streamPiece(p.id,o);for(const n in S.atlas)streamNeighbor(n,o);
    /* one piece that cannot be drawn must never take the rest away with it */
    const L=worldItems().filter(i=>{const[a,b]=box(i);return streamVisible(SX+i.A.x+i.o.x-a/2,SY+i.A.y+i.o.y-b,a,b+40)}).map(i=>({d:worldDepth(i),f:()=>worldDrawItem(i)}));
    for(const n of worldFolk())if(streamVisible(SX+n.x-60,SY+n.y-110,120,130))L.push({d:n.y,f:()=>stNpc(n)});
    for(const q of L.sort((a,b)=>a.d-b.d)){g.save();try{q.f()}catch(e){if(!WV.said){WV.said=1;console.warn("world map piece",e)}}g.restore()}
  }catch(e){console.warn("world map",e)}finally{cam.x=keep.x;cam.y=keep.y;cam.z=keep.z;if(typeof CL!=="undefined")CL.flat=false;g.restore()}}
function drawWorld(){const S=navAtlas(),T=worldTransform(),wg=navBase(worldCanvas);if(!S||!T||!wg)return;WV.dirty=false;const t0=performance.now();
  const cw=c.width,ch=c.height,k=cw/W;
  if(typeof streamNeighbor==="function"&&c.getContext)for(let ty=0;ty<worldCanvas.height;ty+=ch)for(let tx=0;tx<worldCanvas.width;tx+=cw){
    worldScreen(T.x+(tx+cw/2)/T.z,T.y+(ty+ch/2)/T.z,T.z/k,cw,ch);wg.drawImage(c,0,0,cw,ch,tx,ty,cw,ch)}
  else{for(const A of Object.values(S.paint))navImage(wg,T,A,A.im);for(const [r,A] of Object.entries(S.atlas))navImage(wg,T,A,STORY.img?.[r])}
  /* the names would cover what is being worked on, so they are only there from far away */
  for(const [r,A] of Object.entries(S.atlas)){if(WV.z>.16)break;if(E.room===r)navBox(wg,T,A,"#ffd98a");const [x,y]=navXY(T,A.x+A.w/2,A.y+A.h/2);wg.font="bold "+Math.round(13*(DPR()))+"px sans-serif";wg.textAlign="center";const n=PLACE[r].replace(" (Ch. 2)","");const w=wg.measureText(n).width+12;wg.fillStyle="#100b13cc";wg.fillRect(x-w/2,y-12,w,24);wg.fillStyle="#fff4e0";wg.fillText(n,x,y+5)}
  const ring=(i,col)=>{const[a,b]=box(i),[x,y]=navXY(T,i.A.x+i.o.x-a/2,i.A.y+i.o.y-b),q=DPR(),h=(b+10)*T.z;wg.lineWidth=5*q;wg.strokeStyle="#140b12";wg.strokeRect(x,y,a*T.z,h);wg.lineWidth=2*q;wg.strokeStyle=col;wg.strokeRect(x,y,a*T.z,h);
    wg.font="bold "+Math.round(13*q)+"px sans-serif";wg.textAlign="center";const n=name(i),w=wg.measureText(n).width+12*q,m=x+a*T.z/2,v=Math.max(22*q,y-6*q);wg.fillStyle="#100b13e0";wg.fillRect(m-w/2,v-15*q,w,20*q);wg.fillStyle=col;wg.fillText(n,m,v)};
  if(WV.over&&WV.over.o!==WV.sel?.o)ring(WV.over,"#fff4e0");if(WV.sel)ring(WV.sel,"#ffd98a");
  $("worldZoom").textContent=Math.round(WV.z*100)+"%";WV.took=performance.now()-t0;WV.at=performance.now();
}
function worldPick(x,y){const S=navAtlas();if(!S)return null;
  for(const [r,A] of Object.entries(S.atlas))if(x>=A.x&&x<=A.x+A.w&&y>=A.y&&y<=A.y+A.h)return [r,[x-A.x,y-A.y]];
  let best=null,d=Infinity;for(const p of S.roads){const q=streamProject(p,x,y);if(q.d<d&&q.d<=Math.max(p.width,150)){d=q.d;best=[p.id,[q.x-S.paint[p.id].x,q.y-S.paint[p.id].y]]}}return best;
}
function worldChoose(r,point){worldDlg.close();chooseRoom(r,point)}
function openWorld(){if(!E.ready)return;const root=$("worldAreas");root.replaceChildren();for(const r of Object.keys(PLACE)){const b=document.createElement("button");b.textContent=PLACE[r];b.setAttribute("aria-pressed",String(r===E.room));b.onclick=()=>worldChoose(r);root.append(b)}WV.sel=WV.over=null;worldDlg.showModal();worldBar();worldSize();worldHere();drawWorld()}
$("worldOpen").onclick=openWorld;$("worldClose").onclick=()=>worldDlg.close();$("worldFit").onclick=()=>{worldFit();drawWorld()};$("worldHere").onclick=()=>{worldHere();drawWorld()};
const worldAt=e=>{const T=worldTransform();return T?navPoint(worldCanvas,T,e):[0,0]};
/* the line under the title: what is picked, and what can be done with it */
function worldBar(){const i=WV.sel;WV.dirty=true;$("worldName").textContent=i?name(i)+" · "+PLACE[i.r]:"Click a prop to pick it · drag to move it · drag the ground to look around · double-click the ground to open that area";
  $("worldCopy").disabled=!i||worldLocked(i);$("worldDel").disabled=!i||worldLocked(i);$("worldOpenSel").disabled=!i;$("worldUn").disabled=!E.undo.length;$("worldRe").disabled=!E.redo.length;$("worldSave").disabled=str()===pub}
function worldPut(i,x,y){const o=i.o,pad=i.t==="things"?600:0,X=Math.round(clamp(x,-pad,i.A.w+pad)),Y=Math.round(clamp(y,-pad,i.A.h+pad));if(o.to){o.to=[Math.round(clamp(o.to[0]+X-o.x,0,i.A.w)),Math.round(clamp(o.to[1]+Y-o.y,0,i.A.h))]}o.x=X;o.y=Y}
/* a prop that is dropped in another area belongs to that area from then on, so it blocks the way and sorts as it should there */
function worldSettle(i){if(i.t!=="things")return;const wx=i.A.x+i.o.x,wy=i.A.y+i.o.y,own=wx>=i.A.x&&wy>=i.A.y&&wx<=i.A.x+i.A.w&&wy<=i.A.y+i.A.h;if(own)return;
  for(const [r,A] of Object.entries(navAtlas().atlas))if(r!==i.r&&wx>=A.x&&wy>=A.y&&wx<=A.x+A.w&&wy<=A.y+A.h){const from=MK.data.rooms[i.r].things,to=MK.data.rooms[r].things;from.splice(from.indexOf(i.o),1);if(to.some(o=>o.id===i.o.id))i.o.id=uid();i.o.x=wx-A.x;i.o.y=wy-A.y;to.push(i.o);i.r=r;i.A=A;return}}
function worldDel(){const i=WV.sel;if(!i||worldLocked(i))return;const L=MK.data.rooms[i.r][i.t];L.splice(L.indexOf(i.o),1);if(E.sel?.o===i.o)E.sel=null;WV.sel=WV.over=null;done();worldBar()}
function worldCopy(){const i=WV.sel;if(!i||worldLocked(i))return;const o=JSON.parse(JSON.stringify(i.o)),c={...i,o};if(i.t==="enemies")o.g="m"+uid();else o.id=uid();worldPut(c,o.x+48,o.y+32);MK.data.rooms[i.r][i.t].push(o);WV.sel=c;done();worldBar()}
function worldStep(a,b){step(a,b);WV.sel=WV.over=null;worldBar()}
worldCanvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;worldCanvas.setPointerCapture?.(e.pointerId);const[x,y]=worldAt(e),L=WV.sel&&inside(WV.sel,x-WV.sel.A.x,y-WV.sel.A.y)&&WV.sel,i=L||worldHit(x,y);
  WV.down={id:e.pointerId,x:e.clientX,y:e.clientY,wx:WV.x,wy:WV.y,moved:false,i,dx:i?i.o.x-x:0,dy:i?i.o.y-y:0,was:i&&{x:i.o.x,y:i.o.y,to:i.o.to&&i.o.to.slice()}};if(i){WV.sel=i;worldBar()}});
worldCanvas.addEventListener("pointermove",e=>{const D=WV.down;if(!D){const q=worldHit(...worldAt(e));if(q?.o!==WV.over?.o){WV.over=q;WV.dirty=true;worldCanvas.style&&(worldCanvas.style.cursor=q?"move":"")}return}if(D.id!==e.pointerId)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;if(Math.hypot(dx,dy)>5)D.moved=true;if(!D.moved)return;
  if(D.i){const[x,y]=worldAt(e);let X=x+D.dx,Y=y+D.dy;if(E.snap){X=Math.round(X/E.gridSize)*E.gridSize;Y=Math.round(Y/E.gridSize)*E.gridSize}worldPut(D.i,X,Y)}else{WV.x=D.wx-dx/WV.z;WV.y=D.wy-dy/WV.z;worldClamp()}WV.dirty=true});
const worldBack=D=>{if(D?.i&&D.moved){Object.assign(D.i.o,{x:D.was.x,y:D.was.y});if(D.was.to)D.i.o.to=D.was.to}};
worldCanvas.addEventListener("pointerup",e=>{const D=WV.down;WV.down=null;if(!D)return;if(D.i){if(D.moved){worldSettle(D.i);done();worldBar()}return}if(!D.moved&&WV.sel){WV.sel=null;worldBar()}});
worldCanvas.addEventListener("pointercancel",()=>{worldBack(WV.down);WV.down=null;WV.dirty=true});
worldCanvas.addEventListener("dblclick",e=>{const p=worldAt(e);if(worldHit(...p))return;const q=worldPick(...p);if(q)worldChoose(...q)});
$("worldDel").onclick=worldDel;$("worldCopy").onclick=worldCopy;$("worldUn").onclick=()=>worldStep(E.undo,E.redo);$("worldRe").onclick=()=>worldStep(E.redo,E.undo);$("worldSave").onclick=()=>save();
$("worldOpenSel").onclick=()=>{const i=WV.sel;if(!i)return;worldChoose(i.r,[i.o.x,i.o.y]);E.sel=E.items.find(q=>q.o===i.o)||null;panel()};
/* Escape lets go of the picked piece first, and closes the map after that */
worldDlg.addEventListener("cancel",e=>{if(WV.sel){e.preventDefault();worldBack(WV.down);WV.down=null;WV.sel=null;worldBar()}});
worldCanvas.addEventListener("wheel",e=>{e.preventDefault();const T=worldTransform(),[x,y]=navPoint(worldCanvas,T,e),f=Math.exp(-clamp(e.deltaY,-120,120)*.0022),z0=WV.z;WV.z*=f;worldClamp();const s=z0/WV.z;WV.x=x-(x-WV.x)*s;WV.y=y-(y-WV.y)*s;worldClamp();WV.dirty=true},{passive:false});
/* the page hands every key to EDKEY, which passes it on while the world map is open */
function worldKey(e){const mod=e.ctrlKey||e.metaKey,low=(e.key||"").toLowerCase();
  if(mod){const f={z:()=>e.shiftKey?worldStep(E.redo,E.undo):worldStep(E.undo,E.redo),y:()=>worldStep(E.redo,E.undo),d:worldCopy,s:()=>save()}[low];if(f){e.preventDefault();f()}return}
  if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();worldDel();return}
  if(WV.sel&&low.startsWith("arrow")){e.preventDefault();const v={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[low],n=(E.snap?E.gridSize:2)*(e.shiftKey?10:1);worldPut(WV.sel,WV.sel.o.x+v[0]*n,WV.sel.o.y+v[1]*n);worldSettle(WV.sel);done();worldBar();return}
  const s=240/WV.z,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s],KeyA:[-s,0],KeyD:[s,0],KeyW:[0,-s],KeyS:[0,s]}[e.code];if(m){e.preventDefault();WV.x+=m[0];WV.y+=m[1];worldClamp();WV.dirty=true}}
window.addEventListener?.("resize",()=>{WV.dirty=true});
(function worldLoop(){if(typeof requestAnimationFrame==="undefined")return;requestAnimationFrame(worldLoop);if(!worldDlg.open)return;/* fire and clouds keep moving, as often as this computer draws them easily */if(WV.took<22&&performance.now()-WV.at>Math.max(66,WV.took*5))WV.dirty=true;if(WV.dirty)drawWorld()})();
setInterval(()=>{if(E.ready){drawNavigator();if(worldDlg.open)WV.dirty=true}},1000);
setInterval(()=>{if(E.ready)drawNavigator()},140);

/* ---------- trying it, and putting it in the game ---------- */
$("try").onclick=()=>{localStorage.kcMapTry=str();const s=E.sel,C=ROOMS[E.room];let p=[E.cam.x,E.cam.y];if(s)p=[s.o.x-150,s.o.y+40];/* the nearest open ground to what is being looked at */
  let b=null,bd=1e9;for(let y=40;y<rh();y+=24)for(let x=40;x<rw();x+=24){if(!stFree(SX+x,SY+y)||isWet(x,y))continue;const near=E.items.some(i=>i.t=="enemies"&&Math.hypot(i.o.x-x,i.o.y-y)<130),q=Math.hypot(x-p[0],y-p[1])+(near?400:0);if(q<bd){bd=q;b=[x,y]}}
  const road=connector();let room=E.room;if(road){const A=STREAM.paint[road.id],o=streamRegion(road.b);room=road.b;b=(b||C.spawn).map((v,i)=>v+(i?A.y-o.y:A.x-o.x))}open(`./?try=${room}${b?","+b.map(Math.round).join(","):""}`,"kcTry")};
/* one thing on each line, so the file stays easy to read */
function file(){const d=MK.data,j=JSON.stringify,L=a=>a.length?"["+a.map(x=>"\n   "+j(x)).join(",")+"]":"[]";return'/* Placed with the map editor: https://kiotdstudios.github.io/cataclysm-the-fallen-iv/editor/ */\nvar MAPS={\n"away":'+j(d.away)+',\n"rooms":{\n'+Object.keys(PLACE).map(r=>` "${r}":{\n  "enemies":${L(d.rooms[r].enemies)},\n  "things":${L(d.rooms[r].things)},\n  "people":${j(d.rooms[r].people)}${r==="timber"?',\n  "away":'+j(d.rooms[r].away)+',\n  "sceneryVersion":'+j(d.rooms[r].sceneryVersion):""}${r==="divide"?',\n  "gardens":1':""}}`).join(",\n")+"}};\n"}
E.file=file;
const dlg=$("dlg"),show=h=>{dlg.innerHTML=h;if(!dlg.open)dlg.showModal()},shut=btn("Close",null,'data-x="close"');

/* ---------- saving: one button puts the map in the public game ----------
   It writes maps.js on GitHub with a key the owner makes once. The key stays in this browser and is only ever sent to api.github.com. */
const API=E.api||"https://api.github.com/repos/kiotdstudios/cataclysm-the-fallen-iv/contents/maps.js",LIVE=()=>"maps.js?t="+Date.now();
const KEYPAGE="https://github.com/settings/personal-access-tokens/new?name=Map+editor&description=Saves+levels+from+the+map+editor&target_name=kiotdstudios&expires_in=366&contents=write";
const key=()=>{try{return localStorage.kcMapKey||""}catch(e){return""}};
const read64=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,"")),c=>c.charCodeAt(0))),write64=t=>{let s="";for(const b of new TextEncoder().encode(t))s+=String.fromCharCode(b);return btoa(s)};
/* what a maps.js says, as text that can be compared; null if it cannot be read */
const says=t=>{try{return JSON.stringify(MK.fix(JSON.parse(t.replace(/^[\s\S]*?MAPS\s*=/,"").replace(/;\s*$/,""))))}catch(e){return null}};
async function git(opt={}){const r=await fetch(API+(opt.method?"":"?ref=main&t="+Date.now()),{cache:"no-store",...opt,headers:{Authorization:"Bearer "+key(),Accept:"application/vnd.github+json"}});if(!r.ok)throw r.status;return r.json()}
function setup(why=""){show(`<h2>Set up saving, just once</h2>${why?`<p id="warn">${why}</p>`:""}<p>GitHub needs to know it's you. Make a key there, and after that saving is one press.</p><ol><li>Press <b>Open GitHub</b>. Most of the page is already filled in.</li><li>Under <b>Repository access</b>, pick <b>Only select repositories</b>, then <b>cataclysm-the-fallen-iv</b>.</li><li>Press <b>Generate token</b> at the bottom, then copy the key it shows.</li><li>Paste it here.</li></ol><div class="row">${btn("Open GitHub",null,'data-x="keypage"')}</div><label for="key">Your key</label><input id="key" type="password" autocomplete="off" spellcheck="false"><p id="said" role="status">Treat it like a password. It stays in this browser and only works on this game.</p><div class="row">${btn("Save new level",null,'class="go" data-x="setkey"')}${shut}</div>`)}
let busy=false,watch=0;
async function save(force){if(busy)return;const mine=str();if(mine==pub&&!force)return show(`<h2>Nothing new to save</h2><p>This map is the same as the public game.</p><div class="row">${shut}</div>`);if(!key())return setup();
  busy=true;$("pub").disabled=true;$("pub").textContent="Saving...";
  try{const now=await git(),there=says(read64(now.content));
    if(there!=mine){if(!force&&there!=null&&there!=E.base)return ask();
      await git({method:"PUT",body:JSON.stringify({message:"New level from the map editor",content:write64(file()),sha:now.sha,branch:"main"})})}
    pub=E.base=mine;store();try{localStorage.kcMapSent=JSON.stringify({d:mine,t:Date.now()})}catch(e){}panel();if(dlg.open)dlg.close();const n=E.items.filter(bad).length;
    show(`<h2>Saved</h2>${n?`<p id="warn">${n} ${n==1?"enemy is":"enemies are"} stuck in a wall or water here. You can move them and save again.</p>`:""}<p id="said" role="status">The public game gets it in about a minute.</p><div class="row">${shut}</div>`);live(mine)}
  catch(e){if(typeof e!="number")console.warn("save",e);if(e==401){localStorage.removeItem("kcMapKey");setup("GitHub didn't accept that key. It may have run out or been copied only partly. Make a new one.")}
    else if(e==403||e==404)setup("That key can't change this game. Make a new one, and check step 2.");
    else if(e==409||e==422)show(`<h2>Not saved yet</h2><p>The map changed on GitHub at the same moment. Press save again.</p><div class="row">${btn("Save new level",null,'class="go" data-x="again"')}${shut}</div>`);
    else show(`<h2>Not saved</h2><p>GitHub could not be reached. Your changes are still here on this device. Check your internet and press save again.</p><div class="row">${btn("Save new level",null,'class="go" data-x="again"')}${shut}</div>`)}
  finally{busy=false;$("pub").disabled=false;$("pub").textContent="Save new level"}}
/* looks at the public game until the new map is really there */
function live(want){clearInterval(watch);let n=0;watch=setInterval(async()=>{let t=null;try{t=says(await(await fetch(LIVE(),{cache:"no-store"})).text())}catch(e){}const s=$("said");if(t==want){clearInterval(watch);if(s&&dlg.open)s.textContent="It's in the public game now. Refresh the game to play it."}else if(++n>40){clearInterval(watch);if(s&&dlg.open)s.textContent="Saved on GitHub. The public game is taking longer than usual, so check again in a few minutes."}},E.beat||6000)}
$("pub").onclick=()=>save();
$("file").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([file()],{type:"text/javascript"}));a.download="maps.js";a.click()};
const reset=()=>{MK.data=MK.fix(JSON.parse(pub));E.base=pub;E.sel=null;done();ui()};
$("reset").onclick=reset;
function ask(){show(`<h2>The public map has changed</h2><p>It was updated after you started these changes. Saving yours will replace that update.</p><div class="row">${btn("Save mine",null,'class="go" data-x="force"')}${btn("Use the public map",null,'data-x="fresh"')}${shut}</div>`)}
function asked(){show(`<h2>The public map has changed</h2><p>It was updated after you started these changes. Saving yours will replace that update.</p><div class="row">${btn("Keep my changes",null,'data-x="keep"')}${btn("Use the public map",null,'data-x="reset"')}</div>`)}
dlg.addEventListener("click",async e=>{const x=e.target.dataset&&e.target.dataset.x;if(!x)return;
  if(x=="keypage")open(KEYPAGE,"_blank","noopener");
  else if(x=="setkey"){const v=$("key").value.trim();if(!/^(github_pat_|ghp_)\w{20,}$/.test(v)){$("said").textContent="That doesn't look like a whole key. It starts with github_pat_.";return}localStorage.kcMapKey=v;$("key").value="";save()}
  else if(x=="again"){dlg.close();save()}
  else if(x=="force"){dlg.close();save(true)}
  else if(x=="fresh"){dlg.close();try{const t=says(read64((await git()).content));if(t)pub=t}catch(e){}reset()}
  else if(x=="reset"){reset();dlg.close()}
  else if(x=="keep"){E.base=pub;store();dlg.close()}else dlg.close()});

const wait=setInterval(()=>{if(OPN.on){OPN.on=false;OPN.set=true;document.body.classList.remove("opening")}if(!STORY.asked){STORY.asked=1;STORY_MORE()}c2Load();if(!(window.SH&&animAll&&animGot>=animAll&&STORY.ready()&&state=="menu"))return;clearInterval(wait);SV.off=true;startStory("kb0");STORY.mode="play";STORY.fade=0;STORY.look=null;Object.assign(STORY.elder,{go:true,there:true,x:764,y:424});start()},100);
}

