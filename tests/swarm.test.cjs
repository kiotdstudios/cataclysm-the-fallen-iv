"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const noop=()=>{},ranks={novice:{hp:.5,guard:.6,speed:1},veteran:{hp:1,guard:1,speed:1},champion:{hp:1.5,guard:1.3,speed:1.15}},types=["ronin","breaker","poodle","longshot","witch","maw","redhound"],calls=[],story={on:false};let baseHits=0,parries=0;
const ctx=vm.createContext({window:{},STORY:story,state:"play",MK:{rank:ranks},dogs:[],cats:[{x:600,y:500},{x:700,y:500}],wave:1,spawnQ:0,spawnT:0,banner:null,
  W:1280,H:720,WW:1700,AX0:70,AX1:1630,AY0:274,AY1:870,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),SFX:{wave:noop},
  spawnDog:(type,at)=>{assert.ok(types.includes(type));calls.push(type);ctx.dogs.push({type,x:at?.x||500,y:at?.y||400,hp:5,max:5,spd:120+ctx.wave*2,ai:{st:"chase"}})},newGame:noop,
  stFree:()=>false,wetLine:()=>true,foeHit:()=>{parries++;return true},hurtCat:k=>{baseHits++;if(--k.hp<=0)k.down=true},downCat:k=>{k.down=true},time:1,REDM:new Set(["mwcharge"]),floatText:noop,startAtk:(d)=>{d.ai={st:"wind"}},enemyAct:noop,drawHUD:noop,mwBar:noop,drawDog:noop,txt:noop,hwLoad:noop,lsLoad:noop,rhLoad:noop,bkLoad:noop,dropCoins:noop,drops:[],mkCoin:(x,y,v)=>({x,y,v})});
vm.runInContext(read("enemy_stats.js"),ctx);vm.runInContext(read("swarm.js"),ctx);const S=ctx.window.SWARM;
assert.equal(S.bossFor(5),"maw");assert.equal(S.bossFor(10),"redhound");assert.equal(S.bossFor(15),"maw");assert.equal(S.bossFor(25),"maw");
assert.equal(S.rankFor(1,0),"novice");assert.equal(S.rankFor(6,1),"veteran");assert.equal(S.rankFor(24,1),"champion");
assert.equal(S.stats("witch","novice",1,1).hp,1);assert.equal(S.stats("witch","champion",30,4).hp,2);
assert.ok(S.stats("ronin","champion",24,2).hp>S.stats("ronin","veteran",8,2).hp);
assert.ok(S.stats("maw","champion",15,2).hp>S.stats("maw","veteran",5,2).hp);
assert.ok(S.stats("maw","veteran",5,2).hp>S.stats("maw","veteran",5,1).hp);
for(let players=1;players<=4;players++)for(let w=1;w<=80;w++){
  ctx.cats=Array.from({length:players},(_,i)=>({x:600+i*40,y:500}));ctx.wave=w;ctx.dogs=[];S.begin(w);
  if(w%5===0){assert.equal(ctx.spawnQ,0);assert.equal(ctx.dogs.length,1);assert.equal(ctx.dogs[0].type,S.bossFor(w));assert.ok(ctx.dogs[0].swarmBoss);assert.ok(ctx.banner.sub.includes(S.names[ctx.dogs[0].type].toUpperCase()));continue}
  const expected=ctx.spawnQ;let spawned=0,ticks=0;
  while(ctx.spawnQ){if(++ticks>500)throw Error("wave stalled "+w);
    if(S.spawnNext()){ctx.spawnQ--;spawned++;assert.ok(ctx.dogs.every(d=>types.includes(d.type)&&!d.swarmBoss&&d.swarm));assert.ok(ctx.dogs.length<=S.liveCap(w,players));assert.ok(ctx.dogs.filter(d=>d.type==="witch").length<=1);assert.ok(ctx.dogs.filter(d=>d.type==="breaker").length<=1)}
    else ctx.dogs.shift();
  }
  assert.equal(spawned,expected);assert.equal(spawned,S.countFor(w,players));
}
assert.ok(calls.every(t=>types.includes(t)));
const boss={type:"maw",swarm:true,swarmBoss:true,max:80,dmg:2,ai:{type:"mwcharge"}};
let k={hp:5,inv:0,atk:1,lv:5,fresh:true,swAt:.9};ctx.foeHit(k,boss);assert.equal(k.hp,3);assert.equal(parries,0);
boss.ai.type="mwcut";ctx.foeHit(k,boss);assert.equal(parries,1);
ctx.STORY.on=true;assert.equal(ctx.stFree(500,500),false);assert.equal(ctx.wetLine(),true);ctx.STORY.on=false;assert.equal(ctx.stFree(500,500),true);assert.equal(ctx.wetLine(),false);
ctx.STORY.on=true;k={hp:5};ctx.hurtCat(k,boss);assert.equal(k.hp,3,"Story not affected by swarm damage wrapper");
const game=read("game.js"),index=read("index.html");
assert.ok(game.includes("SWARM.begin(wave)"));assert.ok(game.includes("if(SWARM.spawnNext())"));assert.ok(game.includes('d.type=="maw"||d.swarmBoss'));assert.ok(index.includes("swarm.js?v="));assert.ok(read("longshot.js").includes("if(!STORY.on)return null"));
console.log("Swarm: all 80 waves × 1–4 players, real boss schedule, roster/rank caps, party scaling, parry/damage and Story isolation passed.");
