const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"../timber.js"),"utf8");
const start=src.indexOf('update=(f=>dt=>{const S=STORY.on&&STORY.room=="timber"'),end=src.indexOf('})(update);',start)+11;
assert.ok(start>=0&&end>start);
let ambient=0,kicks=0;
const k={x:400,y:400,vx:300,vy:0,atk:0,down:false};
const ctx={update(){},STORY:{on:true,room:"timber",mode:"play",flags:{}},state:"play",cats:[k],TF:{hide:false,creak:20,wind:0,open:false},dogs:[],timberPieces:()=>[],AMBUSH:false,SX:0,SY:0,Math:Object.create(Math),inVil:()=>false,lerp:(a,b,t)=>a+(b-a)*t,clamp:(v,l,h)=>Math.max(l,Math.min(h,v)),leaves:()=>ambient++,kick:()=>kicks++,LT:[],yardStep(){},floatText(){}};
ctx.Math.random=()=>0;
vm.createContext(ctx);vm.runInContext(src.slice(start,end),ctx);
for(const speed of [100,300,600]){k.vx=speed;k.dash=speed===600?.2:0;ctx.update(.016)}
assert.equal(kicks,0,"No leaf trail while walking, running or dashing");
assert.equal(ambient,3,"Ambient leaves still update");
k.dash=0;ctx.timberPieces=()=>[{k:"pile",x:k.x,y:k.y}];ctx.update(.016);
assert.equal(ctx.TF.hide,true,"Leaf heap stealth still works");assert.equal(kicks,0);
console.log("Timberfall movement: no footstep leaves, ambient and stealth remain active");
