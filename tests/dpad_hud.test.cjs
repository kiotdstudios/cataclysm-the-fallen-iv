/* D-pad item bar checks. Run with node tests/dpad_hud.test.cjs. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const noop=()=>{},k={hp:2,mhp:3},calls=[];let padState=[];
const btn=on=>({pressed:!!on,value:on?1:0});
const mkPad=(held)=>({index:0,axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>btn(held.includes(i)))});
const ctx=vm.createContext({STORY:{on:true,mode:"play",flags:{woke:1,fishStock:2}},state:"play",paused:false,cats:[k],PROV:{cap:9,open:null},
  fishCount:()=>ctx.STORY.flags.fishStock,provUse:kk=>{calls.push(["use",kk]);return true},provOpen:m=>{calls.push(["open",m]);ctx.PROV.open=m},provClose:()=>{calls.push(["close"]);ctx.PROV.open=null},
  pads:()=>padState,update:noop,readDev:()=>({sl:true,sr:false,slp:true,srp:false,x:-1,y:0}),drawHUD:noop,addEventListener:noop,dz:v=>Math.abs(v)>.22?v:0,
  stOpen:()=>["moon","flame"],g:new Proxy({},{get:()=>noop}),nine:noop,txt:noop,icon:noop,W:1280,H:720,TAU:Math.PI*2,TOUCH:{on:false},performance,slots:[{},{}]});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../dpad_hud.js"),"utf8"),ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('DPAD.slots.down.id'),"fish");assert.equal(run('DPAD.slots.up'),null);assert.equal(run('DPAD.kinds.up'),"projectile");
padState=[mkPad([13])];run('update(1/60)');assert.deepEqual(calls.map(c=>c[0]),["use"]);
run('update(1/60)');assert.equal(calls.length,1,"held down does not repeat");
padState=[mkPad([])];run('update(1/60)');padState=[mkPad([12])];run('update(1/60)');assert.equal(calls.length,1,"empty slot uses nothing");assert.equal(run('DPAD.fl.up.ok'),false);
padState=[mkPad([7,13])];run('update(1/60)');assert.deepEqual(calls.at(-1),["open","satchel"]);assert.equal(calls.filter(c=>c[0]=="use").length,1,"R2+down opens bag, no fish");
run('PROV.open=null');
let o=run('readDev("pad0")');assert.equal(o.sl,false);assert.equal(o.slp,false);assert.equal(o.x,0,"d-pad left does not move in story play");
padState=[mkPad([7,14])];o=run('readDev("pad0")');assert.equal(o.sl,true);assert.equal(o.slp,true);o=run('readDev("pad0")');assert.equal(o.slp,false);
run('dpadSet("up",{id:"star",icon:"triple",count:()=>3,use:()=>true})');assert.equal(run('DPAD.slots.up.kind'),"projectile");
padState=[mkPad([])];run('update(1/60)');padState=[mkPad([12])];run('update(1/60)');assert.equal(run('DPAD.fl.up.ok'),true);
run('drawDpad()');
console.log("dpad_hud ok");
