"use strict";
// Co-op leash: wider in fights, and a downed cat is never pulled (Player 2 down stays put; Shadow down, nobody is pulled).
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=fs.readFileSync(path.join(__dirname,"..","story_coop.js"),"utf8");const noop=()=>{};
const p1={x:0,y:0,i:0,c:2,hp:4,mhp:4,lv:3,down:false,vx:0,vy:0},boss={x:300,y:0,hp:40,max:40,type:"redhound",nap:false};
const ctx=vm.createContext({window:{},STORY:{on:true,mode:"play",dev:"pad0",flags:{woke:1},fade:0},state:"play",NET:{role:null},cats:[p1],slots:[{dev:"pad0",ready:true},{dev:null}],joined:[true,false],dogs:[],waves:[],SFX:{join:noop},PC:[{n:"Mochi"},{n:"Biscuit"},{n:"Shadow"},{n:"Cloud"}],pads:()=>[],paused:false,togglePause:noop,stFree:()=>true,mkCat:(i,x,y)=>({i,x,y,down:false,hp:3,mhp:3,sta:1,inv:0}),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),readDev:()=>({x:0,y:0}),ACTS:["t","a","ok"],ring:noop,floatText:noop,tone:noop,endSwing:noop,FROST:{clear:noop},AILMENTS:{clear:noop},startStory:noop,endStory:noop,stRoom:noop,ambPlace:noop,ambWake:noop,stStep:noop,SPOTS:{timber:[]},drawHUD:noop,W:1280,H:720});
vm.runInContext(src,ctx);const C=ctx.window.COOP;assert.ok(C.attach("pad1",1));const k=C.guest();assert.ok(k);
const far=x=>{k.x=x;k.y=0;C.follow();return k.x};
assert.ok(far(600)<600,"out of a fight, 600px apart still regroups");
ctx.dogs.push(boss);
assert.equal(far(800),800,"in a boss fight, 800px apart is allowed");
assert.ok(far(1000)<1000,"in a fight, 1000px apart still regroups");
k.down=true;assert.equal(far(1500),1500,"a downed Player 2 stays where he fell");k.down=false;
p1.down=true;assert.equal(far(1500),1500,"while Shadow is down, Player 2 is not pulled to him");p1.down=false;
boss.dead=true;assert.ok(far(600)<600,"fight over: the normal leash is back");
console.log("Co-op leash: 900 in fights, 490 otherwise, downed cats never pulled.");
