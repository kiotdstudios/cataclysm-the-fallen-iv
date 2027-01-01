"use strict";
// Player 2 (co-op guest) can cut the leaning trees in Chapter 2, not only Shadow.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=fs.readFileSync(path.join(__dirname,"..","timber.js"),"utf8");
const a=src.indexOf("for(const T of LT){T.hit=Math.max"),b=src.indexOf("TF.ca=k.atk;",a);
assert.ok(a>0&&b>a,"tree-cut loop found");
const loop=src.slice(a,b)+"TF.ca=k.atk;";
let fell=0;const noop=()=>{};
const T={x:1000,y:500,i:0,fell:0,cuts:0,t:0,hit:0};
const shadow={i:0,x:0,y:0,atk:0},guest={i:1,x:1000,y:500,atk:0};
const ctx=vm.createContext({LT:[T],TF:{},STORY:{mode:"play"},SX:0,SY:0,e:1/60,cats:[shadow,guest],k:shadow,
  addShake:noop,tone:noop,noise:noop,burst:noop,kick:noop,fall:t=>{t.fell=1;fell++},landed:noop});
const step=()=>vm.runInContext(loop,ctx);
for(let n=0;n<3;n++){guest.atk=.2;step();step();guest.atk=0;step()}
assert.equal(T.cuts,3,"three guest swings = three cuts (one per swing)");assert.equal(fell,1,"tree falls to the guest");
const T2={x:1000,y:500,i:1,fell:0,cuts:0,t:0,hit:0};ctx.LT=[T2];guest.down=true;guest.atk=.2;step();
assert.equal(T2.cuts,0,"a downed guest does not cut");guest.down=false;guest.atk=0;step();
shadow.x=1000;shadow.y=500;shadow.atk=.2;step();assert.equal(T2.cuts,1,"Shadow still cuts");
console.log("Co-op tree cutting: Player 2 cuts and fells trees, one cut per swing, downed guest can't, Shadow unchanged.");
