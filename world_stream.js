"use strict";
/* CONTINUOUS OVERWORLD
   Regions keep their authored local collision, NPC, enemy and checkpoint coordinate systems.
   An atlas places every outdoor region in one stable world. A floating origin is rebased
   only at the midpoint of a real connecting trail: player and camera world coordinates
   remain identical before and after the rebase. Interiors remain door-loaded rooms. */
const STREAM={
  atlas:{
    village:{x:94,y:0,w:1376,h:768},
    stair:{x:1632,y:0,w:2176,h:1248},
    pass:{x:4096,y:-130,w:3296,h:768},
    timber:{x:3600,y:2200,w:6720,h:1536},
    falls:{x:2032,y:3808,w:1376,h:768},
    divide:{x:7730,y:-3280,w:6400,h:5600}
  },
  /* OPEN WORLD: every road is open from the start. Nothing on the way is locked behind a boss or a chapter; whoever walks into
     stronger enemies early does so at their own risk. `gate` stays so a road could still be shut for a scene. */
  roads:[
    {id:"mountain-road",a:"village",b:"stair",width:60,gate:()=>true,points:[[1200,130],[1280,60],[1330,-24],[1346,-120],[1440,-212],[1600,-242],[1800,-248],[2000,-236],[2140,-160],[2224,-60],[2238,0],[2216,112]]},
    {id:"iron-road",a:"stair",b:"pass",width:70,gate:()=>true,points:[[3700,312],[3808,304],[3920,300],[4096,300],[4226,300]]},
    /* over the lower bridge, then down the river's east bank and out of the snow */
    {id:"river-road",a:"stair",b:"timber",width:60,gate:()=>true,points:[[2840,1040],[2834,1120],[2824,1248],[2852,1380],[2880,1560],[2836,1720],[2810,1880],[2852,2040],[2940,2200],[3080,2340],[3220,2450],[3360,2560],[3500,2626],[3600,2640],[3740,2640]],warm:true},
    /* off the river road just before Timberfall, a long way down through the forest beside the river, past two clearings, to the pool. It shares the river road's last stretch, so it hands over well down the trail */
    {id:"falls-road",a:"timber",b:"falls",width:44,gate:()=>true,wide:[[2996,2836,170,96],[3264,3400,160,100],[3410,3480,110,50]],points:[[3740,2640],[3600,2640],[3500,2626],[3360,2560],[3220,2460],[3144,2568],[3036,2660],[2996,2836],[3156,2976],[3310,3060],[3350,3200],[3296,3400],[3200,3580],[3000,3650],[2950,3680],[3120,3792],[3256,3940],[3240,4120],[3120,4240],[2992,4324],[2960,4370],[2810,4476],[2680,4508]]},
    /* HEAVEN'S DIVIDE, section 1 of 3: out of Timberfall's east exit behind Red Hound, then bending north. It ends in the forest for now (a==b: no handover);
       sections 2 and 3 carry it on up to the marble floor. Shut until Chapter 2 is won, like the exit it leaves by. */
    {id:"divide-road",a:"timber",b:"divide",width:52,gate:F=>!!F.ch2,points:[[10160,2982],[10320,2976],[10500,2962],[10640,2930],[10750,2876],[10812,2810],[10846,2756],[10884,2600],[10912,2420],[10912,2310],[10902,2230]]}
  ],
  /* THE GROUND. One painting for the whole snow country, from the woods west of the village to the Iron Gate and down into the first autumn leaves
     (tools/world_ground.py in the private repo), 2 world px to 1 art px. Nothing that stands is painted in: every tree, rock, house and lantern is a
     piece in maps.js. village.webp, stair.webp and pass.webp are cut from this same picture, so there is no join to see.
     The three roads have no picture of their own (`of`): they are the parts of the ground that the editor opens under their names. flow: the river. */
  paint:{
    ground:{x:-760,y:-800,w:8560,h:5440,flow:[1420,70,530,2622]},
    "mountain-road":{x:-760,y:-800,w:4160,h:3800,of:"ground"},
    "iron-road":{x:3200,y:-800,w:4600,h:2940,of:"ground"},
    "river-road":{x:1600,y:1000,w:2760,h:2000,of:"ground"},
    "falls-road":{x:2600,y:2440,w:1200,h:2200,of:"ground"},
    /* PixelLab Edit (Pro), two 512 x 512 pieces continued from Timberfall's real east edge; masters in the private repo */
    "divide-road":{x:10320,y:2320,w:1344,h:1024}
  },
  /* past the edge of every picture the same snow or forest floor goes on, as a tile laid on the world's own grid */
  tile:{snow:{},woods:{},clouds:{}},
  patch:{}
};
const streamRegion=r=>STREAM.atlas[r];
const streamRoad=id=>STREAM.roads.find(p=>p.id===id);
const streamPainting=p=>{const A=STREAM.paint[p.id]||STREAM.patch[p.id];return A?.im?.complete&&A.im.naturalWidth?A:null};
if(typeof Image!=="undefined")for(const t in STREAM.tile){const i=STREAM.tile[t].im=new Image();i.src="assets/story/connectors/tile_"+t+".webp"}
if(typeof Image!=="undefined")for(const [id,A] of [...Object.entries(STREAM.paint),...Object.entries(STREAM.patch)]){
  if(A.of)continue; // part of a bigger picture
  A.im=new Image();A.im.src="assets/story/connectors/"+id+".webp";
  /* the river in three lengths: above Frostfall, through it (Frostfall runs that part itself while he is there) and below */
  if(A.flow){const[x,y,w]=A.flow,im=new Image();im.src="assets/story/connectors/"+id+"_flow.webp";A.wet=[[0,330],[330,624,"stair"],[954,640],[1594,640],[2234,388,"falls"]].map(([sy,h,here])=>({x,y:y+sy,w,h,sy,at:-1,L:null,im,here}))}
}
/* The connectors are independent scenery layers in the editor, not loading zones.
   Their local origin is the painted rectangle in world space. */
if(typeof MK!=="undefined"&&typeof CAST!=="undefined")for(const p of STREAM.roads){
  const A=STREAM.paint[p.id],loc=([x,y])=>[x-A.x,y-A.y],polys=[];
  for(let i=1;i<p.points.length;i++){
    const a=p.points[i-1],b=p.points[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),nx=-dy/len*p.width,ny=dx/len*p.width;
    polys.push([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]].map(loc));
  }
  for(const [x,y] of p.points)polys.push(Array.from({length:20},(_,i)=>loc([x+Math.cos(i*Math.PI/10)*p.width,y+Math.sin(i*Math.PI/10)*p.width])));
  ROOMS[p.id]={w:A.w,h:A.h,floor:polys[0],more:polys.slice(1),solid:[],front:[],fires:[],lamps:[],dark:0,snow:0,doors:[],spawn:loc(p.points[Math.floor(p.points.length/2)]),back:"#141823"};
  CAST[p.id]=()=>[];SPOTS[p.id]=[];
}

const streamWorld=(r,x,y)=>{const o=streamRegion(r);return [x+o.x-SX,y+o.y-SY]};
const streamLocal=(r,x,y)=>{const o=streamRegion(r);return [x-o.x+SX,y-o.y+SY]};
const streamOpen=r=>STREAM.roads.filter(p=>(p.a===r||p.b===r)&&p.gate(STORY.flags));
function streamProject(road,x,y){
  let best={d:Infinity,s:0,x:0,y:0},total=0;
  for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
    const u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(l*l),0,1),px=a[0]+dx*u,py=a[1]+dy*u,d=Math.hypot(x-px,y-py);
    if(d<best.d)best={d,s:total+u*l,x:px,y:py};total+=l;
  }
  best.t=best.s/total;return best;
}
/* wide: clearings along a road, each an ellipse [x, y, half width, half height] */
const streamOnRoad=(r,x,y)=>streamOpen(r).some(p=>streamProject(p,x,y).d<=p.width||p.wide?.some(([a,b,c,d])=>((x-a)/c)**2+((y-b)/d)**2<=1));
const streamInMap=(r,x,y)=>{const o=streamRegion(r);return x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h};
/* World-space bounds include adjacent corridors, but collision still limits movement to
   the original polygons and road ribbons. Story-only lower bounds also permit north exits. */
const streamLimits=r=>{
  const o=streamRegion(r),roads=streamOpen(r);let l=o.x,t=o.y,u=o.x+o.w,v=o.y+o.h;
  for(const p of roads)for(const [x,y] of p.points){l=Math.min(l,x-p.width-8);t=Math.min(t,y-p.width-8);u=Math.max(u,x+p.width+8);v=Math.max(v,y+p.width+8)}
  return [l,t,u,v];
};
function streamBounds(){const o=streamRegion(STORY.room);if(!o)return;const B=streamLimits(STORY.room);AX0=B[0]-o.x+SX;AY0=B[1]-o.y+SY;AX1=B[2]-o.x+SX;AY1=B[3]-o.y+SY}
stBounds=(f=>on=>{AX0=70;AY0=274;f(on);if(on)streamBounds()})(stBounds);
const streamLoose=p=>typeof MK==="undefined"?[]:(MK.data.rooms[p.id]?.things||[]).filter(o=>typeof KIT!=="undefined"&&KIT[o.k]?.tab==="scenery");
/* only the pieces that stand within reach of the road can ever be in the way; the list is made once */
function streamLooseNear(p){
  const L=MK.data.rooms[p.id]?.things||[];if(p.nearOf===L&&p.nearN===L.length&&!window.EDITOR)return p.nearL;
  const A=STREAM.paint[p.id];p.nearOf=L;p.nearN=L.length;
  return p.nearL=streamLoose(p).flatMap(o=>mtFeet(o).map(([dx,dy,rx,ry])=>[A.x+o.x+dx,A.y+o.y+dy,rx+12,ry+5])).filter(f=>window.EDITOR||streamProject(p,f[0],f[1]).d<p.width+f[2]+60);
}
function streamLooseBlock(r,wx,wy){
  if(typeof mtFeet==="undefined")return false;
  return streamOpen(r).some(p=>streamLooseNear(p).some(([x,y,rx,ry])=>((wx-x)/rx)**2+((wy-y)/ry)**2<1));
}
const streamBaseFree=stFree;
stFree=(x,y)=>{
  const r=STORY.room;
  if(STORY.on&&streamRegion(r)){
    const [wx,wy]=streamWorld(r,x,y);
    if(streamLooseBlock(r,wx,wy))return false;
  }
  if(streamBaseFree(x,y))return true;if(!STORY.on||!streamRegion(r))return false;const [wx,wy]=streamWorld(r,x,y);
  return streamOnRoad(r,wx,wy);
};
/* Guide/camera keep their local coordinate contract. Only the camera clamp expands when
   close to a connection, gradually, so distant map edges retain their original framing. */
function streamClamp(C,hw,hh){
  const r=STORY.room,o=streamRegion(r);if(!o)return false;
  const k=cats[0],[wx,wy]=streamWorld(r,k.x,k.y);
  let closest=null;for(const p of streamOpen(r)){const q=streamProject(p,wx,wy);if(!closest||q.d<closest.q.d)closest={p,q}}
  let a=0,B=[o.x,o.y,o.x+o.w,o.y+o.h];
  if(closest){const {p,q}=closest,n=streamRegion(p.a===r?p.b:p.a);a=clamp(1-Math.max(0,q.d-p.width-100)/550,0,1);a=a*a*(3-2*a);
    // Identical world-space limits from either side of the same road.
    B=[Math.min(o.x,n.x),Math.min(o.y,n.y),Math.max(o.x+o.w,n.x+n.w),Math.max(o.y+o.h,n.y+n.h)];
    for(const [x,y] of p.points){B[0]=Math.min(B[0],x-680);B[1]=Math.min(B[1],y-400);B[2]=Math.max(B[2],x+680);B[3]=Math.max(B[3],y+400)}
  }
  const l=lerp(SX,B[0]-o.x+SX,a),t=lerp(SY,B[1]-o.y+SY,a),u=lerp(SX+o.w,B[2]-o.x+SX,a),v=lerp(SY+o.h,B[3]-o.y+SY,a);
  C.x=clamp(C.x,l+hw,u-hw);C.y=clamp(C.y,t+hh,v-hh);return true;
}
/* Move the local frame, not Shadow in world space. Keep velocity, facing, zoom, animation,
   and the player-bound rush / slash VFX. Reinitialize only region-owned entities. */
function streamRebase(to){
  const from=STORY.room,k=cats[0],[wx,wy]=streamWorld(from,k.x,k.y),[nx,ny]=streamLocal(to,wx,wy),dx=nx-k.x,dy=ny-k.y,
    cx=STORY.cam.x,cy=STORY.cam.y,cz=STORY.cam.z,fx=cam.x,fy=cam.y,
    motion={vx:k.vx,vy:k.vy,dash:k.dash,rush:k.rush},sw=k.sw;
  const carryGhosts=ghosts.filter(q=>Math.hypot(q.x-k.x,q.y-k.y)<320);
  const carryParts=parts.filter(q=>Math.hypot(q.x-k.x,q.y-k.y)<240);
  STORY.near=null;STORY.title=null;STORY.look=null;STORY.fade=0;STORY.fadeTo=null;
  if(to==="stair")STORY.flags.stair=1;if(to==="pass")STORY.flags.pass=1;
  const mate=typeof COOP!=="undefined"?COOP.guest():null,mp=mate?{x:mate.x+dx,y:mate.y+dy,vx:mate.vx,vy:mate.vy}:null;
  stRoom(to,[nx-SX,ny-SY]);if(mate&&stFree(mp.x,mp.y))Object.assign(mate,mp);Object.assign(k,motion);k.lk=0;k.hitSet?.clear();k.dashSet?.clear();
  if(k.rush){const r=k.rush;r.x0+=dx;r.y0+=dy;r.px+=dx;r.py+=dy;r.set.clear();if(r.rib){const b=r.rib;b.x1+=dx;b.y1+=dy;b.x2+=dx;b.y2+=dy;fxs.push(b)}}
  if(sw){sw.x+=dx;sw.y+=dy;fxs.push(sw)}
  for(const q of [...carryGhosts,...carryParts]){q.x+=dx;q.y+=dy}ghosts.push(...carryGhosts);parts.push(...carryParts);
  STORY.px=nx;STORY.py=ny;STORY.cam.x=cx+dx;STORY.cam.y=cy+dy;STORY.cam.z=cz;cam.x=fx+dx;cam.y=fy+dy;
  if(to==="timber"){if(STORY.flags.whole)k.lv=Math.max(3,k.lv);STORY.flags.tfat="leaf";TF.back()}
  STORY.fade=0;STORY.fadeTo=null;svWrite(true);
}
/* how dark it is here: one value for the whole screen, sliding from one region's to the next along the road */
function streamDark(){const r=STORY.room,k=cats[0];if(!streamRegion(r)||!k)return null;const[x,y]=streamWorld(r,k.x,k.y);let v=ROOMS[r].dark,d=1e9;
  for(const p of streamOpen(r)){const q=streamProject(p,x,y);if(q.d>p.width+260||q.d>d)continue;d=q.d;const u=clamp((q.t-.12)/.76,0,1),w=clamp(1-(q.d-p.width)/260,0,1);v=lerp(ROOMS[r].dark,lerp(ROOMS[p.a].dark,ROOMS[p.b].dark,u*u*(3-2*u)),w)}return v}
function streamStep(){
  if(!roadReady()||paused||!streamRegion(STORY.room))return;
  const r=STORY.room,k=cats[0],[x,y]=streamWorld(r,k.x,k.y);
  for(const p of streamOpen(r)){const q=streamProject(p,x,y);if(q.d>p.width)continue;
    // Hysteresis avoids repeated room swaps on the exact centre line.
    if(p.a===p.b)continue; // a dead-end road out of one region: nothing to hand over to
    if(r===p.a&&q.t>.53){streamRebase(p.b);return}
    if(r===p.b&&q.t<.47){streamRebase(p.a);return}
  }
}
stStep=(f=>dt=>{f(dt);if(STORY.on&&streamRegion(STORY.room)){streamBounds();streamStep()}})(stStep);
/* Open world, fair warning: heading down the river road before Chapter 1 is done, Elder Whiskers speaks up once each time the game is
   started. Nothing stops Shadow; it is the player's call. */
if(typeof TALK!=="undefined"){Object.assign(TALK,{
  south0:[[E_,"Shadow. Stop a moment. That road runs down out of the snow, into Timberfall."],
    [E_,"You've no moon in you yet. The four shards are still out on this mountain, and without them your blade is just a blade."],
    [E_,"Whatever waits in those trees is stronger than anything up here. Stronger than the Iron Maw, even."],
    [E_,"Turn around. Win back the shards, deal with the Maw, then go. Or go now, and I'll keep a lantern lit for you."],
    [S_,"I hear you, Elder."]],
  south1:[[E_,"Shadow. You've got your moon back, I can feel it from here. But the Iron Maw still holds the gate, and Mochi is still behind it."],
    [E_,"The foes down in Timberfall are stronger still. Finish what's up here first."],
    [E_,"Or don't. It's your neck, not mine."],
    [S_,"I hear you, Elder."]]});
let streamWarned=false;
startStory=(f=>w=>{streamWarned=false;return f(w)})(startStory);
stStep=(f=>dt=>{f(dt);const F=STORY.flags,k=cats[0];if(streamWarned||!STORY.on||F.ch1||STORY.room!=="stair"||STORY.mode!=="play"||STORY.talk||STORY.fadeTo||STORY.card||AMBUSH||!k||k.down||window.PG)return;
  const p=streamRoad("river-road"),[x,y]=streamWorld("stair",k.x,k.y),q=streamProject(p,x,y);
  if(q.d<=p.width&&q.t>.12&&q.t<.5){streamWarned=true;k.vx=k.vy=0;say(F.whole?"south1":"south0")}})(stStep);}
/* Disable old interact-to-teleport shortcuts. Gates still have their story prerequisite. */
const streamVillageGate=SPOTS.village.find(s=>s.gate);
delete streamVillageGate.gate;
streamVillageGate.when=F=>!!F.stone&&!F.road;
streamVillageGate.act=()=>{if(!STORY.flags.stone)return say("gate0");say("end",()=>{STORY.flags.road=1;streamBounds()})};
SPOTS.stair=SPOTS.stair.filter(s=>!s.back);
SPOTS.pass[0].when=F=>!F.ch1;
/* The Chapter 1 gate is the rescue chamber, not the road to the next biome.
   The idle lantern sends Shadow back along the Iron road, then down the low river bank. */
function streamBend(p,x,y,reverse=false){
  const q=streamProject(p,x,y),pts=p.points,walk=reverse?[...pts].reverse():pts;
  let d=0,goal=walk.at(-1),left=(reverse?1-q.t:q.t)*pts.slice(1).reduce((n,b,i)=>n+Math.hypot(b[0]-pts[i][0],b[1]-pts[i][1]),0)+110;
  for(let i=1;i<walk.length;i++){const a=walk[i-1],b=walk[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d+l>=left){const t=clamp((left-d)/l,0,1);goal=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];break}d+=l}
  const v=streamLocal(STORY.room,...goal).map((a,i)=>a-(i?SY:SX));v.direct=true;return v
}
stAim=(f=>()=>{const r=STORY.room,k=cats[0],F=STORY.flags;if(!STORY.on||!k||!streamRegion(r)||STORY.near)return f();
  const [wx,wy]=streamWorld(r,k.x,k.y),p=streamOpen(r).find(p=>streamProject(p,wx,wy).d<=p.width+10);
  if(r==="falls"||r==="divide")return null; // nothing to be led to here
  if(!streamInMap(r,wx,wy))return p?streamBend(p,wx,wy,p.id==="iron-road"&&!!F.ch1):null;
  if(F.ch1&&r==="pass"){
    const iron=streamRoad("iron-road");if(p===iron)return streamBend(iron,wx,wy,true);
    const v=[125,430];v.direct=true;return v
  }
  if(F.ch1&&r==="stair"){
    const river=streamRoad("river-road");if(p===river)return streamBend(river,wx,wy);
    return [1208,1040]; // the east end of the low bridge; the navigation grid finds the way there
  }
  return f()
})(stAim);
const streamVisible=(x,y,w,h)=>x+w>cam.x-W/2/cam.z-250&&x<cam.x+W/2/cam.z+250&&y+h>cam.y-H/2/cam.z-250&&y<cam.y+H/2/cam.z+250;
/* a picture on the shared world, only as much of it as the screen shows */
function streamShow(im,X,Y,w,h){const u=cam.x-W/2/cam.z-60,v=cam.y-H/2/cam.z-60,k=w/im.naturalWidth,a=Math.max(0,Math.floor((u-X)/k)),b=Math.max(0,Math.floor((v-Y)/k)),c=Math.min(im.naturalWidth,Math.ceil((u+W/cam.z+120-X)/k)),d=Math.min(im.naturalHeight,Math.ceil((v+H/cam.z+120-Y)/k));if(c>a&&d>b)g.drawImage(im,a,b,c-a,d-b,X+a*k,Y+b*k,(c-a)*k,(d-b)*k)}
function streamPiece(id,o){const A=streamPainting({id});if(A)streamShow(A.im,SX+A.x-o.x,SY+A.y-o.y,A.w,A.h);return A}
/* what lies under and around every picture */
function streamBase(o){const k=(t,x0,y0,x1,y1)=>{const T=STREAM.tile[t];if(!T?.im?.complete||!T.im.naturalWidth)return;T.p=T.p||g.createPattern(T.im,"repeat");
    const u=(cam.x-W/2/cam.z-SX+o.x)/2-4,v=(cam.y-H/2/cam.z-SY+o.y)/2-4,a=Math.max(x0/2,u),b=Math.max(y0/2,v),c=Math.min(x1/2,u+W/cam.z/2+8),d=Math.min(y1/2,v+H/cam.z/2+8);if(c<=a||d<=b)return;
    g.save();g.translate(SX-o.x,SY-o.y);g.scale(2,2);g.fillStyle=T.p;g.fillRect(a,b,c-a,d-b);g.restore()};
  k("snow",-1e5,-1e5,1e5,1e5);k("woods",7780,2040,1e5,1e5);k("woods",1570,4620,1e5,1e5);
  /* the sea of clouds under Heaven's Divide drifts, and lies deeper than the city: it follows the camera a little */
  const D=STREAM.atlas.divide;if(D)clouds(o,D)}
function clouds(o,D){const T=STREAM.tile.clouds;if(!T.im?.complete||!T.im.naturalWidth)return;T.p=T.p||g.createPattern(T.im,"repeat");const X=SX+D.x-o.x,Y=SY+D.y-o.y,x0=Math.max(X,cam.x-W/2/cam.z-20),y0=Math.max(Y,cam.y-H/2/cam.z-20),x1=Math.min(X+D.w,cam.x+W/2/cam.z+20),y1=Math.min(Y+5320,cam.y+H/2/cam.z+20);if(x1<=x0||y1<=y0)return;
  const u=Math.round((cam.x-X)*.35/2)*2+time*9,v=Math.round((cam.y-Y)*.35/2)*2;g.save();g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();g.translate(X+u,Y+v);g.scale(2,2);g.fillStyle=T.p;g.fillRect((x0-X-u)/2-1,(y0-Y-v)/2-1,(x1-x0)/2+2,(y1-y0)/2+2);g.restore()}
function streamRoadDraw(p,o){
  const A=streamPiece(p.id,o);if(!A||!A.wet)return;
  // the river runs here just as it does in Frostfall
  const X=A.x-o.x,Y=A.y-o.y;for(const Q of A.wet)if(Q.here!==STORY.room&&streamVisible(SX+X+Q.x*2,SY+Y+Q.y*2,Q.w*2,Q.h*2))stWater(Q,X,Y,A.im,Q.im)
}
/* Trees that stand across a map's edge. The south gate is always open: the way to Timberfall is never hidden. */
function streamEdges(o){for(const id in STREAM.patch)streamPiece(id,o)}
/* the falls are drawn once their own picture lies on top; also answers whether a spot down there is water */
const streamFalls=()=>STREAM.paint.ground.wet?.find(Q=>Q.here==="falls");
function streamFallsDraw(o){const A=streamPainting({id:"ground"}),Q=streamFalls();if(A&&Q)stWater(Q,A.x-o.x,A.y-o.y,A.im,Q.im)}
function streamWet(x,y){const Q=streamFalls(),A=STREAM.paint.ground,R=STREAM.atlas.falls;if(!Q?.M)return false;const a=((x+R.x-A.x)>>1)-Q.x,b=((y+R.y-A.y)>>1)-Q.y;return a>=0&&b>=0&&a<Q.w&&b<Q.h&&Q.M[b*Q.w+a]==1}
function streamNeighbor(r,o){
  const n=streamRegion(r),im=STORY.img[r],x=SX+n.x-o.x,y=SY+n.y-o.y;
  if(!im||!im.complete||!im.naturalWidth||!streamVisible(x,y,n.w,n.h))return;
  if(r==="timber"||r==="divide")streamShow(im,x,y,n.w,n.h); // the snow country is all one picture, already drawn
  // Local terrain details stay visible from the adjoining road, before its simulation activates.
  const dx=n.x-o.x,dy=n.y-o.y,ox=cam.x,oy=cam.y;g.save();g.translate(dx,dy);cam.x-=dx;cam.y-=dy;
  try{
    if(r==="timber"&&TF.preview)TF.preview();
    if(r==="pass"&&STORY.flags.ch1&&gateCut()){const was=ENDG.open;ENDG.open=1;drawGate();ENDG.open=was}
  }finally{cam.x=ox;cam.y=oy;g.restore()}
}
/* every standing piece of the other maps and of the roads, in world coordinates */
function streamStands(r,B){const L=[];
  const take=(things,X,Y)=>{for(const item of things||[]){const K=typeof KIT!=="undefined"&&KIT[item.k];if(!K||K.tab!=="scenery"||!K.draw)continue;const x=X+item.x,y=Y+item.y;if(!B||x>B[0]&&x<B[2]&&y>B[1]&&y<B[3])L.push({item,x,y})}};
  for(const n in STREAM.atlas)if(n!==r)take(MK.data.rooms[n]?.things,STREAM.atlas[n].x,STREAM.atlas[n].y);
  for(const p of STREAM.roads)if(r!==p.id&&p.gate(STORY.flags)){const A=STREAM.paint[p.id];take(MK.data.rooms[p.id]?.things,A.x,A.y)}
  return L}
/* Give edited connector props the same depth sorting as the rest of the world.
   Attach both sides of the road to the current floating origin; they remain stable
   when the engine rebases on the opposite region. */
if(typeof MK!=="undefined")stRoom=(f=>(r,at)=>{
  f(r,at);const o=streamRegion(r);if(!o||window.EDITOR)return;
  /* Everything that stands anywhere near, whichever map it belongs to, is sorted in with the cats: no crown is ever cut off at a map's edge. */
  const B=streamLimits(r);for(const A of streamStands(r,[B[0]-900,B[1]-500,B[2]+900,B[3]+900])){
    const {item}=A,x=SX+A.x-o.x,y=SY+A.y-o.y,K=KIT[item.k],t={near:!!K.deck};
    const q={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,seen:()=>mtSeen(K,x,y),f:()=>K.draw(x,y,t,item)};
    Object.defineProperty(q,"x",{get:()=>-9999,set(){}});Object.defineProperty(q,"y",{get:()=>y,set(){}});props.push(q);
    if(K.deck){const d={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,seen:()=>mtSeen(K,x,y),f:()=>K.draw(x,y,null,item)};Object.defineProperty(d,"x",{get:()=>-9999,set(){}});Object.defineProperty(d,"y",{get:()=>-1e5,set(){}});props.push(d)}
  }
})(stRoom);
const streamGlow={r:null,L:[]};
if(typeof lightPass!=="undefined")lightPass=(f=>()=>{f();const o=STORY.on&&streamRegion(STORY.room);if(!o||window.EDITOR)return;
  if(streamGlow.r!==STORY.room){streamGlow.r=STORY.room;streamGlow.L=streamStands(STORY.room).filter(s=>KIT[s.item.k].light)}
  for(const s of streamGlow.L){const l=KIT[s.item.k].light,x=SX+s.x-o.x+(l.x||0),y=SY+s.y-o.y+l.y;if(streamVisible(x-l.r,y-l.r,l.r*2,l.r*2))glow(x,y,l.r,l.col,.34)}
})(lightPass);
/* THE EDITOR shows a map with everything that stands round it; only the pieces of the map that is open can be picked up, the rest is faded. */
function streamAround(r,o){const L=streamStands(r).filter(s=>{const K=KIT[s.item.k];return streamVisible(SX+s.x-o.x-K.w/2,SY+s.y-o.y-K.h,K.w,K.h)}).sort((a,b)=>a.y-b.y);g.save();g.globalAlpha=.5;for(const s of L)KIT[s.item.k].draw(SX+s.x-o.x,SY+s.y-o.y,{a:.5},s.item);g.restore()}
drawStage=(f=>()=>{if(window.EDITOR){
  const p=streamRoad(STORY.room),A=p?STREAM.paint[p.id]:streamRegion(STORY.room);if(!A)return f();
  g.imageSmoothingEnabled=false;streamBase(A);streamPiece("ground",A);streamPiece("divide-road",A);
  if(typeof hdLoad!="undefined")hdLoad();
  for(const r of["timber","divide"]){const T=streamRegion(r),im=STORY.img[r];if(im?.complete&&im.naturalWidth)streamShow(im,SX+T.x-A.x,SY+T.y-A.y,T.w,T.h)}
  if(!p)f();streamAround(STORY.room,A);return
}const r=STORY.room,o=STORY.on&&streamRegion(r);if(!o)return f();
  g.save();g.imageSmoothingEnabled=false;g.fillStyle="#141823";g.fillRect(cam.x-W/cam.z-300,cam.y-H/cam.z-300,2*W/cam.z+600,2*H/cam.z+600);
  streamBase(o);streamRoadDraw({id:"ground"},o);
  for(const p of STREAM.roads)if(!STREAM.paint[p.id].of&&p.gate(STORY.flags))streamRoadDraw(p,o);
  for(const n in STREAM.atlas)if(n!==r)streamNeighbor(n,o);
  f();if(r==="falls")streamFallsDraw(o);
  streamEdges(o);
  g.restore()
})(drawStage);
/* Preload Timberfall as soon as the story starts so its painting is available before
   it reaches the viewport. No synchronous asset loading at a region handoff. */
startStory=(f=>w=>{const ok=f(w);if(ok)c2Load();return ok})(startStory);
/* Minimap uses the same atlas and trail geometry as collision. */
function streamMiniPaths(r,x0,y0,sc,xx,yy){
  const o=streamRegion(r);if(!o)return false;
  const drawPoly=(p,dx,dy)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(xx(x+dx),yy(y+dy)):g.moveTo(xx(x+dx),yy(y+dy)));g.closePath();g.fillStyle="#77705e";g.fill();g.strokeStyle="#b4a282";g.lineWidth=1;g.stroke()};
  for(const n in STREAM.atlas){const a=streamRegion(n),R=ROOMS[n];for(const p of[R.floor,...R.more||[]])drawPoly(p,a.x-o.x,a.y-o.y)}
  for(const p of STREAM.roads)if(p.gate(STORY.flags)){g.beginPath();p.points.forEach(([x,y],i)=>i?g.lineTo(xx(x-o.x),yy(y-o.y)):g.moveTo(xx(x-o.x),yy(y-o.y)));g.lineWidth=p.width*2*sc;g.lineJoin="round";g.lineCap="round";g.strokeStyle="#aaa08a";g.stroke()}
  return true;
}


