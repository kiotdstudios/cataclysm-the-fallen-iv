/* Kittens hide from fights. Run with node tests/kit_hide.test.cjs. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),src=fs.readFileSync(require("node:path").join(__dirname,"../kit_hide.js"),"utf8");
const inPoly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[e,f]=P[j];if((b>y)!=(f>y)&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c};
let r=0;const rnd=(a,b)=>a+(b-a)*((r=(r*9301+49297)%233280)/233280);
const ctx={STORY:{room:"t",mode:"play"},AMBUSH:null,dogs:[],cats:[{x:500,y:500,fx:1}],SX:0,SY:0,streamRegion:()=>({x:0,y:0}),AWAY:new Set(),KIT:{rock:{w:100,h:80}},
  MK:{data:{rooms:{t:{things:[]}}}},ROOMS:{t:{floor:[[0,0],[2000,0],[2000,1000],[0,1000]]}},inPoly,rnd,lerp:(a,b,u)=>a+(b-a)*u,pick:a=>a[0],P(){},noise(){},glow(){},TAU:Math.PI*2,
  KT:{L:[],sc:0},ktStep:()=>{},stRoom:()=>{},ktShow:()=>{},props:[],time:0,Math};
vm.createContext(ctx);vm.runInContext(src+";this.khPick=khPick;this.KH=KH;this.ktStep=ktStep;this.khPath=khPath",ctx);
const kit=i=>({i,s:1,x:480-i*8,y:505,fl:1});
/* no dogs near: no fight, nobody hides */
ctx.KT.L=[kit(0)];ctx.ktStep(1/60);assert.equal(ctx.KT.L[0].hd,undefined,"calm: no hiding");
/* dog to the east, rock close by: hide on the rock's west edge */
ctx.dogs=[{x:900,y:500}];ctx.MK.data.rooms.t.things=[{id:"a",k:"rock",x:380,y:520}];
const h=ctx.khPick(kit(0),{});assert.equal(h.kind,"behind");assert.ok(h.x<380,"sits on the side away from the dog");
/* each thing holds two kittens, the third digs in */
const tk={};ctx.khPick(kit(0),tk);ctx.khPick(kit(1),tk);assert.equal(ctx.khPick(kit(2),tk).kind,"pile");
/* a rock off the floor is not reachable */
ctx.ROOMS.t.floor=[[0,0],[2000,0],[2000,510],[0,510]];ctx.MK.data.rooms.t.things=[{id:"a",k:"rock",x:380,y:700}];assert.equal(ctx.khPick(kit(0),{}).kind,"pile");
/* full flow: run, jump, in, then out once the dogs are gone */
ctx.ROOMS.t.floor=[[0,0],[2000,0],[2000,1000],[0,1000]];ctx.KT.L=[kit(0),kit(1),kit(2)];ctx.MK.data.rooms.t.things=[];
for(let i=0;i<180;i++){ctx.time+=1/60;ctx.ktStep(1/60)}
assert.ok(ctx.KT.L.every(q=>q.hd&&q.hd.st=="in"),"all dug in");
const spots=ctx.KT.L.map(q=>[q.hd.x,q.hd.y]);for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)assert.ok(Math.hypot(spots[a][0]-spots[b][0],spots[a][1]-spots[b][1])>40,"separate drifts");
assert.equal(ctx.KH.piles.length,3);
ctx.dogs=[];for(let i=0;i<120;i++){ctx.time+=1/60;ctx.ktStep(1/60)}
assert.ok(ctx.KT.L.every(q=>!q.hd),"popped back out");
console.log("kit_hide ok");
