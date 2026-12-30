const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),read=n=>fs.readFileSync(path.join(__dirname,"..",n),"utf8");
const timber=read("timber.js"),reach=read("reach.js"),story=read("story.js");
const ctx=vm.createContext({ROOMS:{},TAU:Math.PI*2,clamp:(v,l,h)=>Math.max(l,Math.min(h,v)),SX:0,SY:0,STORY:{room:"timber",on:true,mode:"play",flags:{},npcs:[]},AWAY:new Set(),TF:{},LEAN:[1226,1006]});
const run=s=>vm.runInContext(s,ctx);
run("{"+timber.slice(timber.indexOf("const TW="),timber.indexOf("const R=ROOMS.timber"))+"}");
run(story.slice(story.indexOf("const inPoly="),story.indexOf("/* ---------- words")));
run(timber.slice(timber.indexOf("const LOG_ANGLE="),timber.indexOf("CAST.timber=")));
const R=ctx.ROOMS.timber,logs=ctx.TF.LT;
for(const t of logs){
  const center=t.log[0].map((_,i)=>(t.log[0][i]+t.log[1][i]+t.log[2][i]+t.log[3][i])/4),[x,y]=center;
  assert.equal(run(`stFree(${x},${y})`),false,"gap is impassable before tree falls");
  R.more.push(t.log);assert.equal(run(`stFree(${x},${y})`),true,"visible trunk is walkable");
  assert.equal(run(`stFree(${x},${y+29})`),false,"below the visible trunk is not walkable");
  assert.equal(run(`stFree(${x},${y-29})`),false,"above the visible trunk is not walkable");
  // Verify the original floor overlaps both ends along the centerline.
  const a=t.log[0].map((v,i)=>(v+t.log[3][i])/2),b=t.log[1].map((v,i)=>(v+t.log[2][i])/2);
  for(let u=.01;u<1;u+=.04){const p=a.map((v,i)=>v+(b[i]-v)*u);assert.equal(run(`stFree(${p[0]},${p[1]})`),true)}
  R.more.pop();
  assert.equal(run(`stFree(${a[0]},${a[1]})`),true,"near bank overlaps bridge");
  assert.equal(run(`stFree(${b[0]},${b[1]})`),true,"far bank overlaps bridge");
}
let drawn=[];
Object.assign(ctx,{cats:[{x:300,y:300,vx:0,vy:0}],UI:{rt:0},paused:false,AMBUSH:false,stIn:{x:0,y:0},stAim:()=>[900,300],stScreen:(x,y)=>[x,y],W:1280,H:720,icon:(...a)=>drawn.push(a),ways:()=>({w:1,h:1,F:[1]}),stArrow:()=>{}});
run(reach.slice(reach.indexOf("const GUIDE="),reach.indexOf("function guideStep")));
run("function guideStep(){return [500,300]}");
run(reach.slice(reach.indexOf("/* Render only one lantern")));
for(let i=0;i<=99;i++){ctx.UI.rt=i/10;run("stArrow()")}assert.equal(drawn.length,0,"no cue before ten seconds");
ctx.UI.rt=10;run("stArrow()");assert.equal(drawn.length,1);assert.equal(drawn[0][0],"lantern");assert.equal(drawn[0][1],500);
ctx.stIn.x=1;ctx.UI.rt=10.1;run("stArrow()");assert.equal(drawn.length,1,"input hides immediately");
ctx.stIn.x=0;for(let i=102;i<=200;i++){ctx.UI.rt=i/10;run("stArrow()")}assert.equal(drawn.length,1);
ctx.UI.rt=20.2;run("stArrow()");assert.equal(drawn.length,2,"ten seconds idle again");
ctx.paused=true;ctx.UI.rt=20.3;run("stArrow()");assert.equal(drawn.length,2);
console.log("All three visible log bridges: walkable centerline, connected banks, no invisible side floor; guide lantern ten-second idle and instant hide passed");
