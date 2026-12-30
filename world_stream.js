"use strict";
/* CONTINUOUS OVERWORLD
   Regions keep their authored local collision, NPC, enemy and checkpoint coordinate systems.
   An atlas places every outdoor region in one stable world. A floating origin is rebased
   only at the midpoint of a real connecting trail: player and camera world coordinates
   remain identical before and after the rebase. Interiors remain door-loaded rooms. */
const STREAM={
  atlas:{
    village:{x:0,y:0,w:1376,h:768},
    stair:{x:1632,y:0,w:2176,h:1248},
    pass:{x:4096,y:-130,w:3296,h:768},
    timber:{x:7776,y:-640,w:6720,h:1536}
  },
  roads:[
    {id:"mountain-road",a:"village",b:"stair",width:72,gate:F=>!!(F.road&&F.stone),points:[[1106,130],[1106,0],[1110,-130],[1230,-240],[1990,-240],[2160,-140],[2232,0],[2217,112]]},
    {id:"iron-road",a:"stair",b:"pass",width:70,gate:F=>!!F.whole,points:[[3700,312],[3808,300],[3900,300],[4000,300],[4120,300],[4226,300]]},
    {id:"timber-road",a:"pass",b:"timber",width:64,gate:F=>!!F.ch1,points:[[7220,170],[7220,68],[7220,-102],[7250,-180],[7350,-272],[7520,-272],[7670,-228],[7776,-200],[7896,-200]],warm:true}
  ],
  art:new Map(),preview:new Map()
};
const streamRegion=r=>STREAM.atlas[r];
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
const streamOnRoad=(r,x,y)=>streamOpen(r).some(p=>streamProject(p,x,y).d<=p.width);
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
const streamBaseFree=stFree;
stFree=(x,y)=>{
  if(streamBaseFree(x,y))return true;
  const r=STORY.room;if(!STORY.on||!streamRegion(r))return false;const [wx,wy]=streamWorld(r,x,y);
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
    for(const [x,y] of p.points){B[0]=Math.min(B[0],x-440);B[1]=Math.min(B[1],y-440);B[2]=Math.max(B[2],x+440);B[3]=Math.max(B[3],y+440)}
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
  stRoom(to,[nx-SX,ny-SY]);Object.assign(k,motion);k.lk=0;k.hitSet?.clear();k.dashSet?.clear();
  if(k.rush){const r=k.rush;r.x0+=dx;r.y0+=dy;r.px+=dx;r.py+=dy;r.set.clear();if(r.rib){const b=r.rib;b.x1+=dx;b.y1+=dy;b.x2+=dx;b.y2+=dy;fxs.push(b)}}
  if(sw){sw.x+=dx;sw.y+=dy;fxs.push(sw)}
  for(const q of [...carryGhosts,...carryParts]){q.x+=dx;q.y+=dy}ghosts.push(...carryGhosts);parts.push(...carryParts);
  STORY.px=nx;STORY.py=ny;STORY.cam.x=cx+dx;STORY.cam.y=cy+dy;STORY.cam.z=cz;cam.x=fx+dx;cam.y=fy+dy;
  if(to==="timber"){k.lv=Math.max(3,k.lv);TF.back((REST[STORY.flags.tfat]||REST.timber).p)}
  STORY.fade=0;STORY.fadeTo=null;svWrite(true);
}
function streamStep(){
  if(!roadReady()||paused||!streamRegion(STORY.room))return;
  const r=STORY.room,k=cats[0],[x,y]=streamWorld(r,k.x,k.y);
  for(const p of streamOpen(r)){const q=streamProject(p,x,y);if(q.d>p.width)continue;
    // Hysteresis avoids repeated room swaps on the exact centre line.
    if(r===p.a&&q.t>.53){streamRebase(p.b);return}
    if(r===p.b&&q.t<.47){streamRebase(p.a);return}
  }
}
stStep=(f=>dt=>{f(dt);if(STORY.on&&streamRegion(STORY.room)){streamBounds();streamStep()}})(stStep);
/* Disable old interact-to-teleport shortcuts. Gates still have their story prerequisite. */
const streamVillageGate=SPOTS.village.find(s=>s.gate);
delete streamVillageGate.gate;
streamVillageGate.when=F=>!F.road;
streamVillageGate.act=()=>{if(!STORY.flags.stone)return say("gate0");say("end",()=>{STORY.flags.road=1;streamBounds()})};
SPOTS.stair=SPOTS.stair.filter(s=>!s.back);
SPOTS.pass[0].when=F=>!F.ch1;
stAim=(f=>()=>{if(STORY.on&&STORY.room==="pass"&&STORY.flags.ch1&&!STORY.near)return[3124,290];return f()})(stAim);
stArrow=(f=>()=>{const r=STORY.room,k=cats[0];if(!STORY.on||!k||!streamRegion(r))return f();const [wx,wy]=streamWorld(r,k.x,k.y);if(streamInMap(r,wx,wy))return f();
  const p=streamOpen(r).find(p=>streamProject(p,wx,wy).d<=p.width+10);if(!p)return;const q=streamProject(p,wx,wy),pts=r===p.a?p.points:[...p.points].reverse();let best=pts[pts.length-1],d=Infinity;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((wx-a[0])*dx+(wy-a[1])*dy)/(dx*dx+dy*dy),0,1),dist=Math.hypot(wx-a[0]-u*dx,wy-a[1]-u*dy);if(dist<d){d=dist;best=b}}const [lx,ly]=streamLocal(r,...best),[x,y]=stScreen(lx,ly);if(x<0||x>W||y<0||y>H){const X=clamp(x,45,W-45),Y=clamp(y,155,H-55);hintRow(r===p.a?"Road continues":"Return along the road",X,Y,18)}
})(stArrow);
/* Use cached half-resolution terrain strips, with pixels sampled from a deterministic
   distance field. The final trail thaws into autumn. Original map paintings stay untouched. */
function streamArt(p){
  if(STREAM.art.has(p.id))return STREAM.art.get(p.id);
  const m=440,minX=Math.floor(Math.min(...p.points.map(q=>q[0]))-m),minY=Math.floor(Math.min(...p.points.map(q=>q[1]))-m),
    maxX=Math.ceil(Math.max(...p.points.map(q=>q[0]))+m),maxY=Math.ceil(Math.max(...p.points.map(q=>q[1]))+m),w=Math.ceil((maxX-minX)/2),h=Math.ceil((maxY-minY)/2),[im,c]=mkc(w,h),data=c.createImageData(w,h);
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t))),hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const q=streamProject(p,minX+x*2,minY+y*2),n=hash(x,y),big=hash(x>>3,y>>3),edge=q.d+(big-.5)*22+(n-.5)*8;if(edge>420)continue;
    const z=p.warm?clamp((q.t-.35)*1.75,0,1):0,trail=edge<p.width,bank=edge<p.width+37;
    const cold=trail?[128,154,177]:bank?[96,117,145]:edge<175?[73,92,119]:edge<290?[46,58,78]:[25,32,47];
    const fall=trail?[152,106,63]:bank?[106,65,41]:edge<175?[78,47,31]:edge<290?[50,31,25]:[29,20,20];
    const rgb=mix(cold,fall,z),shade=(n-.5)*17+(big-.5)*22+(trail?Math.sin(q.s*.09+edge*.08)*4:0),i=(y*w+x)*4;
    for(let a=0;a<3;a++)data.data[i+a]=clamp(rgb[a]+shade,0,255);
    data.data[i+3]=Math.round(clamp((420-edge)/65,0,1)*255);
  }
  c.putImageData(data,0,0);const A={im,x:minX,y:minY,w:w*2,h:h*2};STREAM.art.set(p.id,A);return A;
}
const streamVisible=(x,y,w,h)=>x+w>cam.x-W/2/cam.z-250&&x<cam.x+W/2/cam.z+250&&y+h>cam.y-H/2/cam.z-250&&y<cam.y+H/2/cam.z+250;
function streamRoadDraw(p,o){
  const minX=Math.min(...p.points.map(q=>q[0]))-440,minY=Math.min(...p.points.map(q=>q[1]))-440,maxX=Math.max(...p.points.map(q=>q[0]))+440,maxY=Math.max(...p.points.map(q=>q[1]))+440;
  if(!streamVisible(SX+minX-o.x,SY+minY-o.y,maxX-minX,maxY-minY))return;
  const A=streamArt(p);g.drawImage(A.im,SX+A.x-o.x,SY+A.y-o.y,A.w,A.h);
}
/* Existing map-editor sprites dress the corridor shoulders. They are outside the walkable
   ribbon, so the decorative terrain can never create an invisible roadblock. */
function streamRoadProps(p,o){
  let s=0;
  for(let i=1;i<p.points.length;i++){
    const a=p.points[i-1],b=p.points[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
    for(let t=48;t<l;t+=118){s++;const u=t/l;for(const sign of[-1,1])for(const ring of[0,1]){
      const off=p.width+45+(s*37%54)+ring*142,wx=a[0]+dx*u-dy/l*off*sign,wy=a[1]+dy*u+dx/l*off*sign;
      if(Object.keys(STREAM.atlas).some(r=>streamInMap(r,wx,wy))||streamProject(p,wx,wy).d<p.width+22)continue;
      const x=SX+wx-o.x,y=SY+wy-o.y;if(!streamVisible(x-150,y-330,300,370))continue;
      const warm=p.warm&&streamProject(p,wx,wy).t>.65;
      if(warm&&TF.previewPiece){TF.previewPiece({k:s%3?"tree":"stump",x:x-SX,y:y-SY,v:s%2});continue}
      const type=(s+(sign>0?1:0))%4===0?"rock2":s%2?"pine":"pineB";if(KIT[type]?.draw)KIT[type].draw(x,y,{});
    }}
  }
}
function streamNeighbor(r,o){
  const n=streamRegion(r),im=STORY.img[r],x=SX+n.x-o.x,y=SY+n.y-o.y;
  if(!im||!im.complete||!im.naturalWidth||!streamVisible(x,y,n.w,n.h))return;
  g.drawImage(im,x,y,n.w,n.h);
  // Local terrain details stay visible from the adjoining road, before its simulation activates.
  const dx=n.x-o.x,dy=n.y-o.y,ox=cam.x,oy=cam.y;g.save();g.translate(dx,dy);cam.x-=dx;cam.y-=dy;
  try{
    for(const s of MK.data.rooms[r]?.things||[]){const K=KIT[s.k];if(K?.tab==="scenery"&&K.draw&&streamVisible(SX+s.x-180,SY+s.y-360,360,420))K.draw(SX+s.x,SY+s.y,{},s)}
    if(r==="timber"&&TF.preview)TF.preview();
    if(r==="pass"&&STORY.flags.ch1&&gateCut()){const was=ENDG.open;ENDG.open=1;drawGate();ENDG.open=was}
  }finally{cam.x=ox;cam.y=oy;g.restore()}
}
drawStage=(f=>()=>{if(window.EDITOR)return f();const r=STORY.room,o=STORY.on&&streamRegion(r);if(!o)return f();
  g.save();g.imageSmoothingEnabled=false;g.fillStyle="#141823";g.fillRect(cam.x-W/cam.z-300,cam.y-H/cam.z-300,2*W/cam.z+600,2*H/cam.z+600);
  // Trails paint under original map rectangles; the mouths line up with the original paths.
  for(const p of STREAM.roads)if(p.gate(STORY.flags))streamRoadDraw(p,o);
  for(const n in STREAM.atlas)if(n!==r)streamNeighbor(n,o);
  g.save();g.beginPath();g.rect(SX,SY,o.w,o.h);g.clip();f();g.restore();
  // The Iron Gate opens into a real tunnel through the painted cliff, not a teleport.
  if(STORY.flags.ch1){const p=STREAM.roads[2],n=streamRegion("pass"),x=SX+n.x-o.x,y=SY+n.y-o.y;
    if(streamVisible(x+3068,y,112,184)){g.save();g.beginPath();g.rect(x+3070,y,108,92);g.clip();streamRoadDraw(p,o);g.restore()}}
  for(const p of STREAM.roads)if(p.gate(STORY.flags))streamRoadProps(p,o);
  g.restore()
})(drawStage);
/* Preload Timberfall as soon as the story starts so its painting is available before
   it reaches the viewport. No synchronous asset loading at a region handoff. */
startStory=(f=>w=>{const ok=f(w);if(ok){c2Load();const idle=window.requestIdleCallback||((cb)=>setTimeout(cb,40));let i=0;const next=()=>{if(i<STREAM.roads.length){streamArt(STREAM.roads[i++]);idle(next)}};idle(next)}return ok})(startStory);
/* Minimap uses the same atlas and trail geometry as collision. */
function streamMiniPaths(r,x0,y0,sc,xx,yy){
  const o=streamRegion(r);if(!o)return false;
  const drawPoly=(p,dx,dy)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(xx(x+dx),yy(y+dy)):g.moveTo(xx(x+dx),yy(y+dy)));g.closePath();g.fillStyle="#77705e";g.fill();g.strokeStyle="#b4a282";g.lineWidth=1;g.stroke()};
  for(const n in STREAM.atlas){const a=streamRegion(n),R=ROOMS[n];for(const p of[R.floor,...R.more||[]])drawPoly(p,a.x-o.x,a.y-o.y)}
  for(const p of STREAM.roads)if(p.gate(STORY.flags)){g.beginPath();p.points.forEach(([x,y],i)=>i?g.lineTo(xx(x-o.x),yy(y-o.y)):g.moveTo(xx(x-o.x),yy(y-o.y)));g.lineWidth=p.width*2*sc;g.lineJoin="round";g.lineCap="round";g.strokeStyle="#aaa08a";g.stroke()}
  return true;
}
