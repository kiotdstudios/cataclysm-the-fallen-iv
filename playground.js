"use strict";
/* PLAYGROUND. The Playground button on the animations page opens the game here: ?try=room,x,y&playground (&foe=type picks one to start with).
   Put any enemy on the map with its rank, fight it, and read how long it took and how many hearts it cost. Nothing touches the story save:
   the ?try boot (map_things.js) already keeps it out, and the room's own packs are taken away while the playground is open.
   Each enemy placed is a pack of one in PACKS[room], so ambush.js does the rest: watching, waking, chasing, going home, and putting them back after Shadow goes down.
   The setup is kept in localStorage "kc_playground", one list per room. Toggle the panel with the ` key.
   Beaten enemies drop fish and nothing else. Click and drag any enemy on the field to move it (its post moves with it); the panel shows the one picked.
   The Player row swaps Shadow for any of the four cats. */
(()=>{if(!/[?&]playground\b/.test(location.search))return;
if(!MK.trying){location.replace(location.pathname+"?try=timber,5960,820&playground");return}
const FOES=[["ronin","Blind Ronin"],["ronin:mini","Blind Ronin, easy moves"],["breaker","Bone Breaker"],["poodle","Crimson Thread"],["maw","Iron Maw"],["witch","Hollow Witch"],["longshot","Longshot"],["tmaw","Thunder Maw"],["marshal","Storm Marshal"],["oracle","Storm Oracle"],["ffang","Frostfang"],["redhound","Red Hound"],["dog","Hellhound"],["pup","Pup"],["ghost","Ghost"],["brute","Oni"],["boss","Oni Warlord"]];
const FN=Object.fromEntries(FOES),
/* how big each one stands, for its picture (the same sizes the map editor uses) */
BOX={ronin:[76,104],breaker:[92,118],poodle:[84,122],dog:[84,84],pup:[62,62],ghost:[84,84],brute:[96,106],boss:[150,178],maw:[150,216],witch:[96,140],longshot:[96,150],tmaw:[190,180],marshal:[170,205],oracle:[200,250],ffang:[180,210],redhound:[180,246]},
TH={},tk=k=>k.split(":")[0],
TIERS=[["novice","Novice"],["veteran","Veteran"],["champion","Champion"]];
const ARENAS={timber:["Timberfall Forest",[["Red Hound's yard",5960,820],["First clearing",800,430],["Village in the trees",3440,640]]],stair:["Frostfall Peak",[["Purification Bowl",1778,960],["The clearing",420,640]]],pass:["The Iron Gate",[["The yard",1700,430]]],divide:["Heaven's Divide",[["The royal courtyard",3200,1300],["The market",3200,3430]]]};
const q=(location.search.match(/[?&]try=([\w.,-]+)/)||["",""])[1].split(","),room=ARENAS[q[0]]?q[0]:"timber";
const KEY="kc_playground";let SV0={};try{SV0=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){}
const foeQ=(location.search.match(/[?&]foe=([\w:]+)/)||[])[1];
const PG={on:false,list:((SV0.rooms||{})[room]||[]).filter(e=>FN[e.t+(e.mini?":mini":"")]),sel:FN[foeQ]?foeQ:SV0.sel||"ronin",tier:SV0.tier||"veteran",wlv:SV0.wlv??1,awake:!!SV0.awake,god:!!SV0.god,moon:SV0.moon??true,hearts:SV0.hearts||4,dm:SV0.dm??DM.i,
  speed:1,placing:false,spot:isFinite(q[1])&&q[1]!==""&&isFinite(q[2])&&q[2]!==""?[+q[1],+q[2]]:ARENAS[room][1][0].slice(1),fight:null,log:[],wakeAt:0,wasDown:false,mx:-1,my:-1,clock:0,ui:null,panel:SV0.panel??true,cat:SV0.cat??2,pick:null,drag:null,cur:""};
window.PG=PG;
const store=()=>{try{const s=Object.assign({},SV0,{sel:PG.sel,tier:PG.tier,wlv:PG.wlv,awake:PG.awake,god:PG.god,moon:PG.moon,hearts:PG.hearts,dm:PG.dm,panel:PG.panel,cat:PG.cat});s.rooms=Object.assign({},SV0.rooms,{[room]:PG.list});SV0=s;localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const label=e=>FN[e.t+(e.mini?":mini":"")]+(e.t=="witch"?", level "+e.lv:"")+" ("+(TIERS.find(t=>t[0]==e.tier)||TIERS[1])[1]+")";
const beaten=e=>!!STORY.flags["amb_"+e.id];
/* ---------- enemies ---------- */
/* a Novice gets the same lower health and guard (and the easy ronin moves) as one placed on the story map; st carries its own stats */
function packFor(e){const dx=PG.spot[0]-e.x,dy=PG.spot[1]-e.y,m=Math.hypot(dx,dy)||1;return{id:e.id,back:PG.spot.slice(),foes:[Object.assign({t:e.t,x:Math.round(e.x),y:Math.round(e.y),look:[dx/m,dy/m],tier:e.tier,lv:e.t=="witch"?e.lv:undefined,mini:e.mini?1:undefined},e.tier=="novice"&&e.t!="witch"?MK.novice(e.t):null,e.st?{st:e.st}:null)]}}
const L=()=>PACKS[room]||(PACKS[room]=[]);
function arm(){const P=L();P.length=0;for(const e of PG.list)P.push(packFor(e))}
/* new stats take effect at once: the enemy is stood up again with them, and keeps fighting if it was */
function respawn(e){const p=L().find(p=>p.id==e.id);if(p)p.foes=packFor(e).foes;const was=dogs.some(d=>d.gp==e.id&&!d.dead&&!d.nap);dogs=dogs.filter(d=>d.gp!=e.id);AMB.on.delete(e.id);delete STORY.flags["amb_"+e.id];if(!hunting().length)AMBUSH=false;put(e);if(was||e.awake)wake(z=>z===e)}
function put(e){const p=L().find(p=>p.id==e.id);if(p&&!AMB.on.has(p.id)&&!beaten(e))ambPlace(p)}
function wake(test){const k=cats[0];if(!k||k.down)return;for(const e of PG.list)if(test(e))for(const d of packDogs(e.id))if(d.nap)ambWake(e.id,d)}
function place(x,y){if(!stFree(SX+x,SY+y)){floatText(SX+x,SY+y-30,"Can't stand there","#ff8a8a",true);return}
  const[t,mini]=PG.sel.split(":"),n=PG.list.reduce((a,e)=>Math.max(a,+e.id.slice(2)||0),0)+1,e={id:"pg"+n,t,mini:mini?1:0,x:Math.round(x),y:Math.round(y),tier:PG.tier,lv:PG.wlv,awake:PG.awake};
  PG.list.push(e);L().push(packFor(e));delete STORY.flags["amb_"+e.id];put(e);if(e.awake)wake(z=>z===e);tone(520,.1,"triangle",.05,160);store();draw()}
function remove(id){if(PG.pick==id)PG.pick=null;if(PG.drag&&PG.drag.id==id)PG.drag=null;PG.list=PG.list.filter(e=>e.id!=id);const P=L(),i=P.findIndex(p=>p.id==id);if(i>=0)P.splice(i,1);dogs=dogs.filter(d=>d.gp!=id);AMB.on.delete(id);delete STORY.flags["amb_"+id];if(!hunting().length)AMBUSH=false;store();draw()}
function home(){const k=cats[0];Object.assign(k,{x:SX+PG.spot[0],y:SY+PG.spot[1],vx:0,vy:0,dash:0,rush:null,atk:0,lk:0});STORY.px=k.x;STORY.py=k.y;STORY.cam.x=k.x;STORY.cam.y=k.y-30}
function reset(){const k=cats[0];if(typeof FROST!=="undefined")FROST.clear(k);if(typeof AILMENTS!=="undefined")AILMENTS.clear(k);if(PG.fight)end("Reset");ambWipe();callouts=[];drops=[];for(const e of PG.list)delete STORY.flags["amb_"+e.id];arm();
  Object.assign(k,{down:false,hp:k.mhp,inv:1.2,sta:1,tired:false,dnT:0});home();for(const e of PG.list)put(e);PG.wakeAt=PG.clock+.6;draw()}
function clearAll(){for(const e of PG.list.slice())remove(e.id);reset()}
/* ---------- picking enemies up and moving them ---------- */
const live=e=>dogs.find(d=>d.gp==e.id&&!d.dead);
function hitFoe(x,y){let b=null,bd=1e9;for(const e of PG.list){const d=live(e);if(!d)continue;const px=d.x-SX,py=d.y-SY,[w,h]=BOX[e.t]||[90,110];
  if(Math.abs(x-px)<w*.5&&y>py-h*.95&&y<py+22){const m=Math.hypot(x-px,y-(py-h*.45));if(m<bd){bd=m;b=e}}}return b}
function moveFoe(e,x,y){const d=live(e);e.x=Math.round(x);e.y=Math.round(y);if(d){d.x=d.hx=SX+x;d.y=d.hy=SY+y;d.vx=d.vy=0}const p=L().find(p=>p.id==e.id);if(p)p.foes=packFor(e).foes}
/* ---------- the player cat ---------- */
const CATS=[[0,"Mochi"],[1,"Biscuit"],[2,"Shadow"],[3,"Cloud"]],CIM={};
function catTile(cv,i){cv.width=84;cv.height=66;const im=CIM[i]||(CIM[i]=Object.assign(new Image(),{src:"assets/"+CATK[i]+".webp"})),z=cv.getContext("2d"),f=()=>{z.clearRect(0,0,84,66);z.imageSmoothingEnabled=false;z.drawImage(im,12,14,72,66,6,0,72,66)};if(im.complete&&im.naturalWidth)f();else im.addEventListener("load",f,{once:true})}
function setCat(i){const k=cats[0];PG.cat=i;if(k){if(PG.cos0==null)PG.cos0=k.cos||0;k.c=i;k.cos=i==2?PG.cos0:0;if(slots[k.i])slots[k.i].ch=i}if(i!=2&&typeof loadSet=="function")loadSet("swarm");store();draw()}
/* ---------- pictures: drawn once each, the way the map editor does, at the end of a frame and then the frame is put back ---------- */
function thumbStep(){const t=FOES.map(f=>tk(f[0])).find(t=>!TH[t]||!TH[t].ok&&TH[t].n<40);if(!t)return;const T=TH[t]||(TH[t]={n:0});T.n++;
  const b=BOX[t]||[90,110],w=b[0]+60,h=b[1]+44,X=W/2,Y=H/2+80,q=document.createElement("canvas");q.width=w;q.height=h;
  const bk=document.createElement("canvas");bk.width=W;bk.height=H;bk.getContext("2d").drawImage(c,0,0);const keep=dogs,F=[fxs,parts,rings,callouts].map(a=>a.slice());
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
  try{dogs=[];spawnDog(t,{x:X,y:Y});const d=dogs[0];if(d){Object.assign(d,{spawn:0,nap:1,see:0,el:false,fx:-1,fy:.3,x:X,y:Y,gd:0,gm:0,max:1,hp:1});dogs=keep;drawDog(d)}}catch(e){}
  dogs=keep;[fxs,parts,rings,callouts]=F;const x=q.getContext("2d");x.drawImage(c,X-w/2,Y-h+20,w,h,0,0,w,h);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation="source-over";g.drawImage(bk,0,0);g.restore();
  /* a picture with nothing in it means the sheet was still loading; try again on a later frame */
  const px=x.getImageData(0,0,w,h).data;let n=0;for(let i=3;i<px.length;i+=16)if(px[i]>40)n++;if(n>30){T.k=q;T.ok=true;paintTiles()}}
function tile(cv,t){const T=TH[t];cv.width=84;cv.height=66;if(!T||!T.ok)return;const z=cv.getContext("2d"),s=Math.min(84/T.k.width,66/T.k.height);z.imageSmoothingEnabled=false;z.drawImage(T.k,42-T.k.width*s/2,66-T.k.height*s,T.k.width*s,T.k.height*s)}
function paintTiles(){if(PG.ui)for(const cv of PG.ui.querySelectorAll("canvas[data-t]"))if(!cv.dataset.ok&&TH[cv.dataset.t]&&TH[cv.dataset.t].ok){tile(cv,cv.dataset.t);cv.dataset.ok=1}}
/* the panel open pauses the fight; hiding it gives Shadow two seconds before anyone moves */
const HOLD=2;
function setPanel(v){PG.panel=v;if(!v){PG.placing=false;PG.hold=HOLD}store();draw()}
/* for tests and the console */
PG.api={place:(...a)=>place(...a),reset:()=>reset(),clear:()=>clearAll(),remove:id=>remove(id),move:(id,x,y)=>{const e=PG.list.find(e=>e.id==id);if(e)moveFoe(e,x,y)},cat:i=>setCat(i),stats:(id,st)=>{const e=PG.list.find(e=>e.id==id);if(!e)return;const s=ESTATS.clean(e.t,st);if(s)e.st=s;else delete e.st;store();respawn(e);draw()}};
/* ---------- the fight log ---------- */
function end(r){const F=PG.fight;if(!F)return;PG.fight=null;PG.log.unshift({r,t:PG.clock-F.t0,lost:F.lost,who:[...F.who].join(", ")});PG.log.length=Math.min(PG.log.length,10);draw()}
/* ---------- drops: a beaten enemy leaves fish, and nothing else turns up ---------- */
const BIG={oracle:3,ffang:2,ffang:2,maw:3,boss:3,redhound:3,witch:2,poodle:2,breaker:2};
dropCoins=(f=>(d,by)=>{if(!PG.on||STORY.room!=room)return f(d,by);if(d.type=="puppet")return;for(let i=0;i<(BIG[d.type]||1);i++)drops.push(Object.assign(mkDrop(d.x+rnd(-30,30),d.y+rnd(-20,20),"fish"),{pg:1}))})(dropCoins);
/* ---------- each frame ---------- */
update=(f=>dt=>{if(!PG.on||!STORY.on||state!="play"||paused||STORY.room!=room)return f(dt);const k=cats[0];if(!k)return f(dt);if(PG.panel)return;dt*=PG.speed;
  /* the grace after the panel closes: the room keeps still, Shadow can move */
  let pin=null;if(PG.hold>0){PG.hold-=dt/PG.speed;pin=[];for(const d of dogs)if(d.gp&&String(d.gp).startsWith("pg")&&!d.dead){d.see=0;pin.push([d,d.x,d.y]);d.vx=d.vy=0;if(d.ai)d.ai.cd=Math.max(d.ai.cd||0,.4)}}
  PG.clock+=dt;
  k.lv=PG.moon?3:0;if(k.mhp!=PG.hearts){k.mhp=PG.hearts;k.hp=Math.min(Math.max(k.hp,1),k.mhp)}
  const god=PG.god&&!k.down;if(god)k.hp=99;const h0=k.hp,had=new Set(drops);f(dt);
  if(drops.length)drops=drops.filter(p=>(had.has(p)&&p.t!="coin")||p.pg||p.mt||p===HP.food);
  if(PG.drag){const e=PG.list.find(e=>e.id==PG.drag.id),d=e&&live(e);if(d){d.x=SX+PG.drag.x;d.y=SY+PG.drag.y;d.vx=d.vy=0}}
  if(pin)for(const[d,x,y]of pin){d.x=x;d.y=y;d.vx=d.vy=0}const lost=Math.max(0,h0-k.hp);if(god)k.hp=k.mhp;if(PG.fight)PG.fight.lost+=lost;
  if(PG.wasDown&&!k.down){home();PG.wakeAt=PG.clock+1.2}PG.wasDown=!!k.down;
  if(PG.wakeAt&&PG.clock>PG.wakeAt&&!(PG.hold>0)){PG.wakeAt=0;wake(e=>e.awake)}
  if(AMBUSH&&!PG.fight&&!k.down)PG.fight={t0:PG.clock,lost,who:new Set()};
  if(PG.fight){for(const d of hunting()){const e=PG.list.find(e=>e.id==d.gp);if(e)PG.fight.who.add(label(e))}
    if(k.down)end("Went down");else if(!AMBUSH)end(PG.list.some(e=>PG.fight.who.has(label(e))&&!beaten(e))?"Got away":"Cleared")}})(update);
/* while placing, the mouse belongs to the playground */
const toWorld=e=>{const r=c.getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*W,sy=(e.clientY-r.top)/r.height*H;return[(sx-W/2)/cam.z+cam.x-SX,(sy-H/2)/cam.z+cam.y-SY]};
/* left click on an enemy picks it up and drags it; left click on open ground places one while placing; right click on an enemy takes it away */
let eat=false;
addEventListener("pointerdown",e=>{if(!PG.on||e.target!==c||STORY.room!=room)return;const[x,y]=toWorld(e),hit=hitFoe(x,y);
  if(e.button==2){if(PG.placing||hit){eat=true;e.preventDefault();e.stopImmediatePropagation();if(hit)remove(hit.id)}return}if(e.button!=0)return;
  if(hit){eat=true;e.preventDefault();e.stopImmediatePropagation();const d=live(hit);PG.pick=hit.id;PG.drag={id:hit.id,x:d.x-SX,y:d.y-SY,x0:hit.x,y0:hit.y,dx:d.x-SX-x,dy:d.y-SY-y};draw();return}
  if(PG.placing){eat=true;e.preventDefault();e.stopImmediatePropagation();PG.pick=null;place(x,y)}},true);
addEventListener("mousedown",e=>{if(eat&&e.target===c){e.preventDefault();e.stopImmediatePropagation()}eat=false},true);
addEventListener("contextmenu",e=>{if(PG.on&&e.target===c)e.preventDefault()},true);
addEventListener("pointerup",()=>{const D=PG.drag;if(!D)return;PG.drag=null;const e=PG.list.find(e=>e.id==D.id);if(!e)return;
  if(stFree(SX+D.x,SY+D.y))moveFoe(e,D.x,D.y);else{moveFoe(e,D.x0,D.y0);floatText(SX+D.x0,SY+D.y0-30,"Can't stand there","#ff8a8a",true)}store();draw()},true);
addEventListener("mousemove",e=>{const r=c.getBoundingClientRect();PG.mx=(e.clientX-r.left)/r.width*W;PG.my=(e.clientY-r.top)/r.height*H;if(!PG.on||STORY.room!=room)return;const[x,y]=toWorld(e);
  if(PG.drag){PG.drag.x=x+PG.drag.dx;PG.drag.y=y+PG.drag.dy;const z=PG.list.find(z=>z.id==PG.drag.id),d=z&&live(z);if(d){d.x=SX+PG.drag.x;d.y=SY+PG.drag.y;d.vx=d.vy=0}}
  const cu=PG.drag?"grabbing":e.target===c&&hitFoe(x,y)?"grab":"";if(cu!=PG.cur){PG.cur=cu;c.style.cursor=cu}},true);
addEventListener("keydown",e=>{if(!PG.on)return;if(e.code=="Backquote"){setPanel(!PG.panel);e.stopImmediatePropagation()}else if(e.code=="Escape"&&(PG.placing||PG.pick)){PG.placing=false;PG.pick=null;draw();e.stopImmediatePropagation();e.preventDefault()}else if((e.code=="Delete"||e.code=="Backspace")&&PG.pick&&!/INPUT|SELECT/.test(e.target.tagName||"")){remove(PG.pick);e.stopImmediatePropagation();e.preventDefault()}},true);
drawHUD=(f=>()=>{f();if(!PG.on||!STORY.on||STORY.room!=room)return;
  for(const e of PG.list){const d=dogs.find(d=>d.gp==e.id&&!d.dead);if(!d||!d.nap)continue;const s=stScreen(d.x,d.y);txt(e.id.slice(2),s[0],s[1]+26,18,"#ffe6b0")}
  {const id=PG.drag?PG.drag.id:PG.pick,e=id&&PG.list.find(e=>e.id==id),d=e&&live(e);if(d){const s=stScreen(d.x,d.y),ok=!PG.drag||stFree(d.x,d.y),[w]=BOX[e.t]||[90];g.save();g.strokeStyle=ok?"#ffc84a":"#ff5a5a";g.lineWidth=3;g.globalAlpha=.9;g.beginPath();g.ellipse(s[0],s[1]+4,w*.42*cam.z,w*.16*cam.z,0,0,TAU);g.stroke();g.restore()}}
  if(PG.placing&&PG.mx>=0&&!PG.drag&&PG.cur!="grab"){const x=(PG.mx-W/2)/cam.z+cam.x,y=(PG.my-H/2)/cam.z+cam.y,ok=stFree(x,y),col=ok?"#9cff62":"#ff5a5a";g.save();g.strokeStyle=col;g.lineWidth=3;g.globalAlpha=.85;g.beginPath();g.ellipse(PG.mx,PG.my,26*cam.z,12*cam.z,0,0,TAU);g.stroke();const T=TH[tk(PG.sel)];
    if(T&&T.ok){g.globalAlpha=ok?.8:.45;g.imageSmoothingEnabled=false;const s=cam.z;g.drawImage(T.k,PG.mx-T.k.width*s/2,PG.my-(T.k.height-20)*s,T.k.width*s,T.k.height*s)}g.restore();
    txt(FN[PG.sel],PG.mx,PG.my-((T&&T.ok?T.k.height-20:0)*cam.z+14),20,col)}
  if(PG.on)thumbStep()
  if(PG.panel)txt("Paused",W/2,104+(TOUCH.qy||0),30,"#ffc84a");else if(PG.hold>0)txt("Ready "+PG.hold.toFixed(1),W/2,104+(TOUCH.qy||0),30,"#ffc84a");else
  if(PG.fight)txt((PG.clock-PG.fight.t0).toFixed(1)+" s",W/2,104+(TOUCH.qy||0),26,"#ffe6b0")})(drawHUD);
/* ---------- the panel ---------- */
const css=`#pg{position:fixed;right:10px;top:10px;width:300px;max-height:calc(100vh - 20px);overflow:auto;z-index:10;background:#1c1016ee;border:2px solid #a8743a;border-radius:12px;color:#ffe6b0;font:16px/1.25 'Jersey 20',system-ui,sans-serif;padding:10px 12px;scrollbar-width:thin}
#pg h3{margin:0 0 6px;font-size:24px;letter-spacing:1px;color:#ffc84a;display:flex;justify-content:space-between;align-items:center}
#pg h4{margin:10px 0 4px;font-size:15px;color:#c9a878;text-transform:uppercase;letter-spacing:1px}
#pg button,#pg select{font:inherit;color:#ffe6b0;background:#3a1f24;border:1px solid #a8743a;border-radius:7px;padding:4px 8px;cursor:pointer}
#pg select{width:100%}#pg button[aria-pressed=true]{background:#ffc84a;color:#1c1016}#pg button.big{width:100%;padding:7px;font-size:19px;margin-top:6px}
#pg .row{display:flex;gap:5px;margin-top:5px;align-items:center}#pg .row>*{flex:1}#pg ol{margin:4px 0 0;padding:0;list-style:none}
#pg li{display:flex;gap:6px;align-items:center;padding:3px 0;border-bottom:1px solid #3a1f24}#pg li span{flex:1}#pg li button{flex:none;padding:0 7px}
#pg .dim{color:#a08a70}#pg .live{margin-top:8px;padding:6px 8px;background:#0e080b;border-radius:7px}#pg label{display:flex;gap:6px;align-items:center;margin-top:5px;cursor:pointer}
#pg .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}#pg button.tile{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 2px;font-size:14px;line-height:1.05;text-align:center}
#pg .tile canvas{width:84px;height:66px;image-rendering:pixelated}#pg .tiles.cats{grid-template-columns:repeat(4,1fr)}#pg .cats canvas{width:56px;height:44px}#pg li{cursor:pointer}#pg li.on{background:#3a1f24;outline:1px solid #ffc84a}#pg .tile[aria-pressed=true] span{color:#1c1016}
#pg .stats{display:grid;grid-template-columns:1fr 1fr;gap:4px 6px;margin-top:4px}#pg .stats label{flex-direction:column;align-items:stretch;gap:1px;margin:0;font-size:13px;color:#c9a878;cursor:default}#pg .stats input{font:inherit;font-size:16px;width:100%;box-sizing:border-box;color:#ffe6b0;background:#3a1f24;border:1px solid #6a4a2a;border-radius:6px;padding:2px 6px}#pg .stats input.set{border-color:#ffc84a;color:#ffc84a}
#pgo{position:fixed;right:10px;top:10px;z-index:10;font:20px 'Jersey 20',sans-serif;color:#ffe6b0;background:#1c1016e6;border:2px solid #a8743a;border-radius:10px;padding:6px 14px;cursor:pointer}`;
const el=(t,a={},...k)=>{const n=document.createElement(t);for(const i in a)i=="on"?n.addEventListener("click",e=>{a.on(e);n.blur()}):i=="ch"?n.addEventListener("change",e=>{a.ch(e);n.blur()}):n.setAttribute(i,a[i]);n.append(...k);n.tabIndex=-1;return n};
const opts=(L,v)=>L.map(([k,n])=>{const o=el("option",{value:k},n);if(k==v)o.selected=true;return o});
/* the picked enemy's own numbers; a gold box is changed from the usual */
function statsBox(e){const B=ESTATS.of(e.t),st=e.st||{},g=el("div",{class:"stats"});
  for(const[k,n,step,lo,hi]of ESTATS.fields){if(ESTATS.noHp(e.t)&&(k=="hp"||k=="gd"))continue;const i=el("input",{type:"number",step,min:lo,max:hi,value:st[k]!=null?st[k]:B[k],"data-st":k});if(st[k]!=null)i.className="set";
    i.addEventListener("keydown",ev=>ev.stopPropagation());i.addEventListener("change",()=>{const s=ESTATS.clean(e.t,Object.assign({},e.st,{[k]:i.value===""?null:+i.value}));if(s)e.st=s;else delete e.st;store();respawn(e);draw()});g.append(el("label",{},el("span",{},n),i))}
  const d=live(e),now=d?el("div",{class:"dim"},(ESTATS.noHp(e.t)?"":"Health "+Math.max(0,Math.ceil(d.hp))+"/"+d.max+", guard "+(+(d.gm||0).toFixed(1))+", ")+"hits for "+(ESTATS.hearts(d)==.5?"half a heart":ESTATS.hearts(d)+" heart"+(ESTATS.hearts(d)==1?"":"s"))):"";
  return[el("h4",{},"Stats"),g,now,el("div",{class:"row"},el("button",{on:()=>{delete e.st;store();respawn(e);draw()}},"Reset stats"))]}
const seg=(L,v,set)=>el("div",{class:"row"},...L.map(([k,n])=>el("button",{"aria-pressed":String(k==v),on:()=>{set(k);store();draw()}},n)));
function draw(){if(!PG.ui)return;const U=PG.ui;U.innerHTML="";if(!PG.panel){U.append(el("button",{id:"pgo",on:()=>setPanel(true)},"Playground"));return}
  const k=cats[0],P=el("div",{id:"pg"});U.append(P);
  P.append(el("h3",{},"PLAYGROUND",el("button",{on:()=>setPanel(false)},"Hide")));
  P.append(el("h4",{},"Arena"),el("select",{ch:e=>{location.href=location.pathname+"?try="+e.target.value+","+ARENAS[e.target.value][1][0].slice(1).join(",")+"&playground"}},...opts(Object.entries(ARENAS).map(([k,v])=>[k,v[0]]),room)),
    el("div",{class:"row"},el("select",{ch:e=>{PG.spot=ARENAS[room][1][+e.target.value].slice(1);arm();home();draw()}},...ARENAS[room][1].map((a,i)=>{const o=el("option",{value:i},a[0]);if(a[1]==PG.spot[0]&&a[2]==PG.spot[1])o.selected=true;return o}))));
  P.append(el("h4",{},"Enemy"),el("div",{class:"tiles"},...FOES.map(([k,n])=>{const cv=el("canvas",{"data-t":tk(k)});tile(cv,tk(k));if(TH[tk(k)]&&TH[tk(k)].ok)cv.dataset.ok=1;return el("button",{class:"tile","aria-pressed":String(k==PG.sel),title:n,on:()=>{PG.sel=k;PG.placing=true;store();draw()}},cv,el("span",{},n))})),seg(TIERS,PG.tier,v=>PG.tier=v));
  if(PG.sel=="witch")P.append(seg([[0,"Level 0"],[1,"Level 1"],[2,"Level 2"]],PG.wlv,v=>PG.wlv=v));
  P.append(seg([[false,"Stands guard"],[true,"Comes at you"]],PG.awake,v=>PG.awake=v));
  P.append(el("button",{class:"big","aria-pressed":String(PG.placing),on:()=>{PG.placing=!PG.placing;draw()}},PG.placing?"Placing: click the map":"Place on the map"));
  if(PG.placing)P.append(el("div",{class:"dim"},"Click open ground to place. Drag one to move it, right-click to take it away. Esc stops."));
  P.append(el("button",{class:"big",on:()=>{const k=cats[0],a=Math.atan2(k.fy||0,k.fx||1);let x=k.x-SX+Math.cos(a)*260,y=k.y-SY+Math.sin(a)*200;for(let i=0;i<12&&!stFree(SX+x,SY+y);i++){x=k.x-SX+Math.cos(a+i*.6)*240;y=k.y-SY+Math.sin(a+i*.6)*180}place(x,y)}},"Drop one in front of Shadow"));
  P.append(el("h4",{},"On the map ("+PG.list.length+")"));const ol=el("ol");P.append(ol);
  for(const e of PG.list){const d=dogs.find(d=>d.gp==e.id&&!d.dead),st=beaten(e)?"beaten":d?(d.nap?"on watch":"fighting")+(d.type=="witch"?"":" "+Math.max(0,Math.ceil(d.hp))+"/"+d.max):"";
    const li=el("li",{class:e.id==PG.pick?"on":""},el("span",{},e.id.slice(2)+". "+label(e)+" ",el("span",{class:"dim"},st)),el("button",{title:"Remove",on:ev=>{ev.stopPropagation();remove(e.id)}},"x"));li.addEventListener("click",()=>{PG.pick=PG.pick==e.id?null:e.id;draw()});ol.append(li)}
  {const e=PG.pick&&PG.list.find(e=>e.id==PG.pick);if(e)P.append(el("div",{class:"live"},el("b",{},e.id.slice(2)+". "+label(e)),el("div",{class:"dim"},"Drag it on the map to move it. Delete takes it away."),
    seg([[false,"Stands guard"],[true,"Comes at you"]],!!e.awake,v=>{e.awake=v;if(v)wake(z=>z===e)}),el("div",{class:"row"},el("button",{on:()=>wake(z=>z===e)},"Wake it"),el("button",{on:()=>remove(e.id)},"Remove")),...statsBox(e)))}
  if(!PG.list.length)ol.append(el("li",{class:"dim"},"Nobody yet"));
  P.append(el("div",{class:"row"},el("button",{class:"big",on:()=>wake(()=>true)},"Fight!"),el("button",{class:"big",on:reset},"Reset"),el("button",{class:"big",on:clearAll},"Clear")));
  P.append(el("h4",{},"Player"),el("div",{class:"tiles cats"},...CATS.map(([i,n])=>{const cv=el("canvas");catTile(cv,i);return el("button",{class:"tile","aria-pressed":String(i==PG.cat),title:n,on:()=>setCat(i)},cv,el("span",{},n))})));
  P.append(el("div",{class:"row"},el("span",{},"Hearts"),el("button",{on:()=>{PG.hearts=Math.max(1,PG.hearts-1);store();draw()}},"-"),el("span",{style:"text-align:center"},String(PG.hearts)),el("button",{on:()=>{PG.hearts=Math.min(10,PG.hearts+1);k.hp=PG.hearts;store();draw()}},"+")));
  if(typeof FROST!=="undefined"){P.append(el("h4",{},"Frostbite test"),el("div",{class:"dim"}, "Frost: "+Math.ceil(FROST.level(k))+"%"+(FROST.frozen(k)?" · Frozen":"")+" — hide the panel to resume"),
    el("div",{class:"row"},el("button",{on:()=>{FROST.apply(k,25);draw()}},"+25%"),el("button",{on:()=>{FROST.clear(k);FROST.apply(k,100);setPanel(false)}},"Freeze"),el("button",{on:()=>{FROST.clear(k);draw()}},"Clear frost")))}
  if(typeof AILMENTS!=="undefined")for(const kind of AILMENTS.kinds){const name=kind==="poison"?"Poison":"Burn";P.append(el("h4",{},name+" test"),el("div",{class:"dim"},name+": "+Math.ceil(AILMENTS.level(k,kind))+"%"+(AILMENTS.active(k,kind)?" · "+AILMENTS.tuning[kind].activeLabel:"")+" — hide the panel to resume"),
    el("div",{class:"row"},el("button",{on:()=>{AILMENTS.apply(k,kind,25);draw()}},"+25% "+name),el("button",{on:()=>{AILMENTS.clear(k,kind);AILMENTS.apply(k,kind,100);setPanel(false)}},kind==="poison"?"Poison now":"Ignite"),el("button",{on:()=>{AILMENTS.clear(k,kind);draw()}},"Clear "+kind)))}
  const box=(n,v,set)=>{const i=el("input",{type:"checkbox"});i.checked=v;i.addEventListener("change",()=>{set(i.checked);store();i.blur()});return el("label",{},i,n)};
  P.append(box("Moon power (Chapter 2 moves)",PG.moon,v=>PG.moon=v),box("Can't die (hearts still counted)",PG.god,v=>PG.god=v));
  P.append(el("div",{class:"row"},el("select",{ch:e=>{PG.dm=DM.i=+e.target.value;store();reset()}},...opts(MODES3.map((m,i)=>[i,m.n]),PG.dm)),el("select",{ch:e=>{PG.speed=+e.target.value}},...opts([[1,"Speed 1x"],[.5,"Speed 0.5x"],[.25,"Speed 0.25x"]],PG.speed))));
  if(room=="timber")P.append(el("div",{class:"dim"},"Timberfall uses the Chapter 2 rules (no guard break from quick combos)."));
  const F=PG.fight;P.append(el("div",{class:"live"},F?"Fighting: "+(PG.clock-F.t0).toFixed(1)+" s, "+F.lost+" heart"+(F.lost==1?"":"s")+" lost":"Not fighting"));
  if(PG.log.length){P.append(el("h4",{},"Results"));const r=el("ol");P.append(r);for(const z of PG.log)r.append(el("li",{},el("span",{},z.r+" in "+z.t.toFixed(1)+" s, "+z.lost+" heart"+(z.lost==1?"":"s")+" lost",el("br"),el("span",{class:"dim"},z.who||"-"))))}
  P.append(el("h4",{},""),el("a",{href:"animations/",style:"color:#ffc84a"},"Back to the animations"))}
/* ---------- start, once the try link has put Shadow in the room ---------- */
const go=setInterval(()=>{if(!(STORY.on&&state=="play"&&STORY.room==room&&STORY.mode=="play"&&cats[0]))return;clearInterval(go);
  for(const n of["hwLoad","lsLoad","rhLoad","bkLoad","c2Load"])if(typeof window[n]=="function")window[n]();
  Object.assign(STORY.flags,{wstone:1,tfgone:1});DM.i=PG.dm;ambWipe();arm();const k=cats[0];k.mhp=PG.hearts;k.hp=k.mhp;home();for(const e of PG.list)put(e);PG.wakeAt=PG.clock+1;PG.hold=PG.panel?0:HOLD;PG.on=true;STORY.noGoal=true;/* a link with a dog in it finds him already there */if(FN[foeQ]&&!PG.list.some(e=>e.t==foeQ.split(":")[0])&&stFree(SX+PG.spot[0],SY+PG.spot[1]-210))place(PG.spot[0],PG.spot[1]-210);if(PG.cat!=2)setCat(PG.cat);
  for(const a of document.querySelectorAll("a"))if(/Back to the editor/.test(a.textContent))a.remove();
  const s=document.createElement("style");s.textContent=css;document.head.append(s);PG.ui=document.createElement("div");document.body.append(PG.ui);draw();setInterval(()=>{const a=document.activeElement;if(a&&a.tagName=="INPUT"&&PG.ui.contains(a))return;if(PG.panel&&!PG.placing||PG.fight)draw()},250)},120);
})();


