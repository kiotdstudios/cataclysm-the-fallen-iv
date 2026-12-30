/* Isolated logic regression checks. Run with node tests/world_polish.test.cjs. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const noop=()=>{},k={hp:2,mhp:3,inv:0,x:140,y:440,fx:1,fy:0},story={on:true,mode:"play",room:"timber",flags:{woke:1},cam:{}};
const ctx=vm.createContext({STORY:story,cats:[k],state:"play",paused:false,AMBUSH:false,SAVE:{coins:400},SV:{off:false},MAXHP:8,SX:0,SY:0,TAU:Math.PI*2,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),SPOTS:{pass:[{act:noop}],timber:[]},ROOMS:{timber:{solid:[],floor:[[0,0],[1000,0],[1000,1000]]}},stIn:{x:0,y:0},zones:[],eps:[],shocks:[],threads:[],cages:[],fires:[],props:[],drops:[],dogs:[],SFX:{coin:noop,perfect:noop,pick:noop},N:(sh,x,y,talk,o)=>({sh,x,y,talk,...o}),stRoom:(r,a)=>{story.room=r;k.x=a[0];k.y=a[1]},stGo:noop,stStep:noop,stProps:noop,stFire:noop,stNpc:noop,drawHUD:noop,dropCoins:noop,readDev:()=>({}),startStory:noop,endStory:noop,collect:noop,update:noop,addEventListener:noop,document:{getElementById:()=>null},pads:()=>[],ring:noop,floatText:noop,mwReset:noop,svWrite:noop,keep:noop,c2On:()=>story.room==="timber",AWAY:new Set(),g:new Proxy({},{get:()=>noop}),nine:noop,txt:noop,icon:noop,W:1280,H:720,TOUCH:{on:false},time:0});
vm.runInContext(fs.readFileSync(require("node:path").join(__dirname,"../world_polish.js"),"utf8"),ctx);
const run=s=>vm.runInContext(s,ctx);
assert.equal(run('storyMax({flags:{amb_maw:1,amb_boss:1}})'),5);
run('dropCoins({type:"maw"},cats[0])');assert.equal(k.mhp,4);assert.equal(k.hp,3);run('dropCoins({type:"maw"},cats[0])');assert.equal(k.mhp,4);
run('dropCoins({type:"redhound"},cats[0])');assert.equal(k.mhp,5);assert.equal(k.hp,4);assert.equal(k.inv,2);
run('provOpen("market")');assert.equal(run('PROV.open'),'market');assert.equal(run('provBuy()'),true);assert.equal(ctx.SAVE.coins,50);assert.equal(run('fishCount()'),1);
run('provClose(); AMBUSH=true');assert.equal(run('provUse()'),true);assert.equal(k.hp,5);assert.equal(run('fishCount()'),0);
assert.equal(run('provUse()'),false);assert.equal(k.hp,5);
run('AMBUSH=false; STORY.flags.fishStock=9');assert.equal(run('provBuy()'),false);assert.equal(ctx.SAVE.coins,50);
run('STORY.flags.fishStock=0; SAVE.coins=0');assert.equal(run('provBuy()'),false);
run('collect(cats[0],{t:"fish",x:0,y:0})');assert.equal(run('fishCount()'),1);
run('roadCross("pass",[3030,350])');assert.equal(story.room,"pass");assert.equal(k.mhp,5);run('roadCross("timber",[140,440])');assert.equal(story.room,"timber");assert.equal(k.hp,5);
run('storyMini()');console.log("world polish regression checks passed");
