const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const noop=()=>{},param=()=>({value:1,cancelScheduledValues:noop,setValueAtTime:noop,linearRampToValueAtTime:noop,setTargetAtTime:noop}),gain=()=>({gain:param(),connect:noop,disconnect:noop});
const notes=[],AC={state:"running",currentTime:0,createGain:gain},MU={on:true,vol:2,L:[0,0,0,0,0,0],heat:0,b:{koto:"koto",sham:"sham",rim:"rim",taiko:"taiko",shake:"shake"},f:{frequency:param()},g:gain()};
const ctx=vm.createContext({AC,MU,MUV:[0,.4,.8,1.25],D4:293.66,STORY:{on:true,room:"village"},state:"play",dogs:[],NET:{role:null},document:{hidden:false},paused:false,chrono:0,performance:{now:()=>AC.currentTime*1000},pat:s=>s.trim().split(/\s+/).map(a=>a==="."?null:+a),play:(...a)=>notes.push(a),hold:(...a)=>notes.push(a),muTick:noop,muStep:noop,muBuild:noop,muHeat:()=>0,dropCoins:noop,newGame:noop,startStory:noop,endStory:noop,setTimeout:noop,clamp:(v,a,b)=>Math.max(a,Math.min(v,b))});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../score.js"),"utf8"),ctx);const run=s=>vm.runInContext(s,ctx);
const rooms=["village","shrine","shelter","home","stair","pass","timber"],bosses=["maw","redhound","boss","poodle","oracle"];
for(const id of [...rooms,...bosses]){const C=run('SCORE_CUES["'+id+'"]');assert.equal(C.melody.every(bar=>bar.length===16),true,id);assert.equal(C.beat.length,16,id);assert.ok(C.bpm>0);assert.ok(C.roots.length>=4)}
assert.equal(new Set([...rooms,...bosses].map(id=>JSON.stringify(run('SCORE_CUES["'+id+'"].melody')))).size,12);
for(const r of rooms){ctx.STORY.room=r;assert.equal(run("scoreTarget()"),r);run("muTick()");assert.equal(run("SCORE.active"),r);AC.currentTime+=.3}
for(const boss of bosses){
  run("scoreReset()");ctx.dogs=[{type:boss,nap:true,dead:false}];assert.equal(run("scoreTarget()"),"timber");ctx.dogs[0].nap=false;assert.equal(run("scoreTarget()"),boss);run("muTick()");assert.equal(run("SCORE.active"),boss);
  ctx.dogs[0].dead=true;run("dropCoins(dogs[0],null)");assert.equal(run("scoreTarget()"),"win:"+boss);AC.currentTime+=.1;run("muTick()");assert.equal(run("SCORE.active"),"win:"+boss);
  const end=run("SCORE.win.until");while(AC.currentTime<end){AC.currentTime+=.05;run("muTick()")};assert.equal(run("SCORE.win"),null);assert.equal(run("SCORE.active"),"timber");
  run("dropCoins(dogs[0],null)");assert.equal(run("SCORE.win"),null,"duplicate death must not replay");
}
assert.ok(notes.length>100);assert.equal(notes.every(a=>a.slice(1,4).filter(x=>typeof x==="number").every(Number.isFinite)),true);
run("scoreReset()");ctx.dogs=[{type:"maw",dead:true}];MU.vol=0;run("dropCoins(dogs[0],null)");assert.equal(run("SCORE.win"),null);MU.vol=2;ctx.STORY.on=false;assert.equal(run("scoreTarget()"),"legacy");console.log("score: distinct room and boss cues, victory priority/end/duplicate, mute and scheduler passed");
