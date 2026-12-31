"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const noop=()=>{},calls=[],ctx=vm.createContext({W:1280,H:720,SPINCOST:.3,bo:(k,id)=>k.bo?.[id]||0,clamp:(v,min,max)=>Math.max(min,Math.min(max,v)),PC:[{n:"Shadow",col:"#fff",glow:"#fff"}],NET:{role:null},SAVE:{coins:350},g:new Proxy({}, {get:(o,k)=>o[k]||noop}),txt:noop,cats:[],calls});
vm.runInContext(read("ui.js"),ctx);
vm.runInContext('UI.playT=2; nine=(...args)=>calls.push(["panel",...args]); icon=(...args)=>calls.push(["icon",...args]); face=()=>{}; stamBar=(...args)=>calls.push(["stamina",...args]);',ctx);
const layout=k=>{ctx.k=k;return vm.runInContext("hudPlateLayout(k)",ctx)};
let prev=0;
for(let mhp=3;mhp<=8;mhp++){
  const l=layout({mhp});assert.ok(l.width>prev);prev=l.width;
  for(let breath=0;breath<=2;breath++){
    const k={mhp,hp:mhp-1,bo:{breath},sta:.5,c:0,lv:0,kills:2};
    const L=layout(k);
    assert.equal(L.staminaWidth,154+36*breath);assert.equal(L.spinCost,.3*(1-.25*breath));
    for(const idx of [0,1]){
      calls.length=0;ctx.cats=[k,k];ctx.idx=idx;vm.runInContext("drawPlate(k,idx)",ctx);
      const plate=calls.find(c=>c[0]==="panel"),hearts=calls.filter(c=>c[0]==="icon"&&c[1]==="hollow"),fill=calls.filter(c=>c[0]==="icon"&&c[1]==="heart"),bar=calls.find(c=>c[0]==="stamina");
      assert.equal(plate[4],L.width);assert.equal(hearts.length,mhp);assert.equal(fill.length,mhp-1);
      for(let i=0;i<hearts.length;i++){assert.equal(hearts[i][4],30);if(i)assert.equal(Math.abs(hearts[i][2]-hearts[i-1][2]),32)}
      assert.equal(bar[3],L.staminaWidth);assert.equal(bar[5],.5);assert.equal(bar[10],L.spinCost);
      assert.ok(74+(mhp-1)*32+15<224+L.extra);assert.ok(60+L.staminaWidth<224+L.extra);
      assert.ok(66+L.width<=512,"no overlap with normal central wave panel");
      assert.ok(82+(mhp-1)*27+12<238+L.extra,"guest hearts fit");
      assert.ok(70+144+L.staminaExtra<238+L.extra,"guest stamina fits");
    }
  }
}
console.log("HUD: all 3–8 heart counts, both sides, all stamina upgrade levels, fill and plate bounds pass.");
