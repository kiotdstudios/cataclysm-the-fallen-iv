/* Continuous-world model and floating-origin regression. Run: node tests/world_stream.test.cjs */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const root=path.join(__dirname,".."),read=n=>fs.readFileSync(path.join(root,n),"utf8"),noop=()=>{};
const player={x:0,y:0,vx:220,vy:16,lv:3,hp:4,mhp:5,dash:0,rush:null,hitSet:new Set(),dashSet:new Set()};
const story={on:true,room:"village",flags:{stone:1,road:1,whole:1,ch1:1,woke:1},cam:{x:0,y:0,z:1.08},mode:"play"};
const ctx=vm.createContext({SX:132,SY:170,TAU:Math.PI*2,W:1280,H:720,STORY:story,cats:[player],cam:{x:0,y:0,z:1.08},paused:false,AX0:70,AY0:274,AX1:1300,AY1:900,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),lerp:(a,b,t)=>a+(b-a)*t,stBounds:noop,stStep:noop,stAim:noop,stArrow:noop,drawStage:noop,startStory:noop,roadReady:()=>true,SPOTS:{village:[{gate:1}],stair:[{back:1}],pass:[{}]},stRoom:(r,at)=>{story.room=r;player.x=132+at[0];player.y=170+at[1];player.vx=player.vy=0;story.cam.x=player.x;story.cam.y=player.y;ctx.ghosts=[];ctx.parts=[];ctx.fxs=[];ctx.stBounds(true)},ghosts:[],parts:[],fxs:[],TF:{back:noop},REST:{timber:{p:[150,440]}},svWrite:noop,window:{},say:noop,c2Load:noop,setTimeout:noop});
const storySrc=read("story.js");vm.runInContext(storySrc.slice(storySrc.indexOf("const lanternCut"),storySrc.indexOf("function stFree")),ctx);
const pass=read("pass.js");vm.runInContext(pass.slice(pass.indexOf("ROOMS.pass="),pass.indexOf("CAST.pass=")),ctx);
const timber=read("timber.js");vm.runInContext("{"+timber.slice(timber.indexOf("const TW="),timber.indexOf("const R=ROOMS.timber"))+"}",ctx);
vm.runInContext('var stFree=(x,y)=>{const R=ROOMS[STORY.room];return [R.floor,...(R.more||[])].some(p=>inPoly(p,x-SX,y-SY))}',ctx);
const fallsSrc=read("falls.js");vm.runInContext(fallsSrc.slice(fallsSrc.indexOf("ROOMS.falls="),fallsSrc.indexOf("CAST.falls=")),ctx);
// Load the published connector layer as the editor does, with fake browser images.
const heavenSrc=read("heaven.js");vm.runInContext(heavenSrc.slice(heavenSrc.indexOf("ROOMS.divide="),heavenSrc.indexOf("CAST.divide=")),ctx);
ctx.CAST={};ctx.MK={data:{rooms:{}}};ctx.KIT={rock:{tab:"scenery",w:60,h:40,draw:noop}};ctx.mtFeet=o=>o.k==="rock"?[[0,0,30,15]]:[];
ctx.props=[];ctx.Image=class{constructor(){this.complete=true;this.naturalWidth=688}};
vm.runInContext(read("world_stream.js"),ctx);
const run=s=>vm.runInContext(s,ctx);
const all=run("STREAM.roads"),roads=all.filter(p=>p.a!==p.b&&p.id!=="divide-road"),atlas=run("STREAM.atlas"); // the road to Heaven's Divide is shut at first and is checked on its own below
function place(room,world){story.room=room;[player.x,player.y]=run(`streamLocal("${room}",${world})`);story.cam.x=player.x-48;story.cam.y=player.y-120;ctx.cam.x=story.cam.x;ctx.cam.y=story.cam.y;ctx.cam.z=story.cam.z;run("streamBounds()")}
function at(road,t){const lengths=road.points.slice(1).map((b,i)=>Math.hypot(b[0]-road.points[i][0],b[1]-road.points[i][1]));let n=t*lengths.reduce((a,b)=>a+b,0);for(let i=0;i<lengths.length;i++){if(n<=lengths[i]){const a=road.points[i],b=road.points[i+1];return a.map((v,j)=>v+(b[j]-v)*n/lengths[i])}n-=lengths[i]}return road.points.at(-1)}
const world=()=>Array.from(run("streamWorld(STORY.room,cats[0].x,cats[0].y)"));
const camera=()=>Array.from(run("streamWorld(STORY.room,STORY.cam.x,STORY.cam.y)"));
const close=(a,b)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-7,`${v} != ${b[i]}`));
for(const road of roads){
  // Both mouths overlap the original region's floor and do not require a teleport.
  for(const [r,t] of [[road.a,0],[road.b,1]]){place(r,at(road,t));assert.equal(run("streamBaseFree(cats[0].x,cats[0].y)"),true,`${road.id}: ${r} mouth`)}
  place(road.a,at(road,.5));assert.equal(run("stFree(cats[0].x,cats[0].y)"),true);
  // Follow centreline forward and backward in small steps through the true handoff.
  for(const [from,to,start,end] of [[road.a,road.b,0,1],[road.b,road.a,1,0]]){
    place(from,at(road,start));player.vx=220;player.vy=16;
    for(let i=0;i<=100;i++){const t=start+(end-start)*i/100,pt=at(road,t);
      [player.x,player.y]=run(`streamLocal(STORY.room,${pt})`);assert.equal(run("stFree(cats[0].x,cats[0].y)"),true,`${road.id}: blocked ${t}`);
      assert.ok(player.x>=ctx.AX0&&player.x<=ctx.AX1&&player.y>=ctx.AY0&&player.y<=ctx.AY1);
      story.cam.x=player.x-48;story.cam.y=player.y-120;ctx.cam.x=story.cam.x;ctx.cam.y=story.cam.y;
      run("streamClamp(STORY.cam,640/STORY.cam.z,360/STORY.cam.z)");const before=world(),camBefore=camera(),old=story.room;run("streamStep()");
      close(world(),before);close(camera(),camBefore);assert.equal(player.vx,220);assert.equal(player.vy,16);assert.equal(story.cam.z,1.08);
      if(old!==story.room){const b=camera();run("streamClamp(STORY.cam,640/STORY.cam.z,360/STORY.cam.z)");close(camera(),b)}
    }
    assert.equal(story.room,to);
  }
}
// Every generated painting covers the complete path, with a separately editable scenery layer.
for(const p of roads){
  const A=run(`STREAM.paint["${p.id}"]`);
  // the three roads are parts of the one ground picture
  const Gr=run(`STREAM.paint["${A.of}"]`);assert.ok(fs.statSync(path.join(root,Gr.im.src)).size>100000);
  assert.ok(A.x>=Gr.x&&A.y>=Gr.y&&A.x+A.w<=Gr.x+Gr.w&&A.y+A.h<=Gr.y+Gr.h,p.id+" lies on the ground picture");
  const R=run(`ROOMS["${p.id}"]`);assert.equal(R.w,A.w);assert.equal(R.h,A.h);assert.ok(Array.isArray(R.lamps));assert.equal(R.dark,0);
  for(const [x,y] of p.points){assert.ok(x>=A.x&&x<=A.x+A.w&&y>=A.y&&y<=A.y+A.h);}
  const [x,y]=at(p,.5);ctx.MK.data.rooms[p.id]={things:[{k:"rock",x:x-A.x,y:y-A.y}]};
  for(const r of [p.a,p.b]){place(r,[x,y]);assert.equal(run("stFree(cats[0].x,cats[0].y)"),false,"editor scenery collision persists across handoff");}
  ctx.MK.data.rooms[p.id].things=[];assert.equal(run("stFree(cats[0].x,cats[0].y)"),true);
}
// Open world: with no story progress at all, every road is walkable and hands over to the next region.
{const keep=story.flags;story.flags={};for(const road of roads){place(road.a,at(road,.55));assert.equal(run("stFree(cats[0].x,cats[0].y)"),true,road.id+" is open before any chapter");run("streamStep()");assert.equal(story.room,road.b,road.id+" leads on without the boss")}story.flags=keep}
// The new Chapter 2 route is downstream of Frostfall, not through Mochi's prison.
const river=roads[2],iron=roads[1];
assert.equal(river.id,"river-road");assert.equal(river.a,"stair");assert.equal(river.b,"timber");
assert.ok(atlas.timber.y>atlas.stair.h);
place("pass",[7220,-102]);assert.equal(run("stFree(cats[0].x,cats[0].y)"),false,"old gate tunnel is closed to traversal");
place("pass",[7000,300]);assert.deepEqual(Array.from(run("stAim()")),[125,430],"post-rescue lantern points west");
place("pass",at(iron,.65));const aim=Array.from(run("stAim()"));assert.ok(aim[0]<player.x-ctx.SX,"guide reverses along Iron road");
place("stair",[3500,400]);assert.deepEqual(Array.from(run("stAim()")),[1208,1040],"guide aims for the east end of the lower bridge");
place("stair",at(river,.40));const q=Array.from(run("stAim()"));assert.ok(q[1]>player.y-ctx.SY,"guide follows the river downstream");
// Heaven's Divide: out of Timberfall's east exit and north, up to the city. Shut until Chapter 2 is won.
{const d=all.find(p=>p.id==="divide-road");assert.ok(d,"divide-road exists");assert.equal(d.a,"timber");assert.equal(d.b,"divide");
 place("timber",d.points[0]);assert.equal(run("streamBaseFree(cats[0].x,cats[0].y)"),true,"divide-road starts on Timberfall's EXIT lane");
 const keep=story.flags;story.flags={ch1:1};place("timber",at(d,.7));assert.equal(run("stFree(cats[0].x,cats[0].y)"),false,"divide-road is shut before Chapter 2");
 story.flags={ch1:1,ch2:1};place("timber",at(d,.7));assert.equal(run("stFree(cats[0].x,cats[0].y)"),true,"divide-road opens with Chapter 2");
 place("timber",at(d,1));assert.equal(run("stFree(cats[0].x,cats[0].y)"),true,"its end is walkable");run("streamStep()");assert.equal(story.room,"divide","the city takes over at the end");
 assert.equal(run("streamBaseFree(cats[0].x,cats[0].y)"),true,"the road ends on the city's own ground");
 story.flags=keep}
place("village",[1106,130]);run("stBounds(false)");assert.equal(ctx.AX0,70);assert.equal(ctx.AY0,274);
console.log("streaming: all six directions, gate locks, mouths, bounds, momentum and camera continuity pass");

