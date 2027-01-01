const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const rh=fs.readFileSync(path.join(__dirname,"../redhound.js"),"utf8");
/* Diel 12-31: Red Hound's run was choppy and he ran side-on even when coming straight down. He now has three run strips: side, behind (_b) and front (_f) */
const webpSize=f=>{const b=fs.readFileSync(path.join(__dirname,"../assets/anim/"+f));assert.equal(b.toString("ascii",0,4),"RIFF");const t=b.toString("ascii",12,16);
  if(t=="VP8L"){const v=b.readUInt32LE(21);return[(v&0x3fff)+1,((v>>14)&0x3fff)+1]}if(t=="VP8X")return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];return[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]};
for(const s of["","_b","_f"]){const[w,h]=webpSize("rh_run"+s+".webp");assert.equal(h,160,"rh_run"+s+" is one row of 160");assert.equal(w%256,0);assert.equal(w/256,8,"rh_run"+s+" has 8 frames")}
assert.match(rh,/n=="run"\?\["","_b","_f"\]/,"the front run strip is loaded");
const ctx=vm.createContext({});vm.runInContext(rh.match(/function rhView[^\n]+/)[0],ctx);const V=(d,fy)=>{d.fy=fy;return vm.runInContext("rhView(d)",Object.assign(ctx,{d}))};
const d={};assert.equal(V(d,1),1,"straight down shows the front");assert.equal(V(d,.5),1,"stays front through a gentle curve");assert.equal(V(d,.3),0,"then turns side-on");
assert.equal(V(d,-.7),0,"up diagonal keeps his face, side-on");assert.equal(V(d,-.95),-1,"straight up shows his back");assert.equal(V(d,-.78),-1,"no flicker on a curve");assert.equal(V(d,-.6),0);assert.equal(V(d,0),0);assert.equal(V(d,.6),0,"needs a clear turn to show the front");
assert.match(rh,/front=vw>0&&V\[0\]=="run"&&RHA\.run_f,S=front\|\|back\|\|/,"the front strip is only used for running");
console.log("Red Hound run strips (side, back, front) and view choice passed");
