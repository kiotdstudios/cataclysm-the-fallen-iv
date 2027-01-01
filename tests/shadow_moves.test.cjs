/* Shadow's Wukong layout: R2 + Triangle rush with a rest, Cross jump, stances. Run with node tests/shadow_moves.test.cjs. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const noop=()=>{},story={on:true,mode:"play",flags:{},room:"pass"};
const k={i:0,c:2,lv:0,x:100,y:100,fx:1,fy:0,vx:0,vy:0,atk:0,dash:0,hurt:0,down:false,charging:false,chg:0,inv:0};
const calls=[];
const ctx=vm.createContext({STORY:story,ELITES:["e1","e2","e3","e4"],cats:[k],dogs:[],fires:[],rings:[],callouts:[],state:"play",paused:false,AMBUSH:null,NET:{role:"solo"},time:0,TAU:Math.PI*2,W:1280,H:720,TOUCH:{on:false},PC:[{},{},{col:"#b57cff",glow:"#d9b8ff"},{}],
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),rnd:(a,b)=>(a+b)/2,pick:a=>a[0],Math,
  heavyStep:()=>calls.push("legacy"),swingAsk:(k,kind)=>{calls.push("swing"+kind);return true},startRush:(k,ch)=>{calls.push("rush");k.rush={rib:{w:10},ch}},startSlash:noop,hurtCat:(k,d)=>calls.push("hurt"),slashHit:noop,dashCat:noop,catAnim:()=>null,update:noop,drawLocks:noop,drawHUD:noop,startStory:noop,stanceLive:()=>false,
  SFX:{charge:noop,perfect:noop,rush:noop},ring:noop,floatText:noop,tone:noop,burst:noop,gust:noop,P:noop,pulse:noop,addShake:noop,stop:noop,svWrite:noop,pads:()=>[],pb:n=>n,isPS:()=>true,apart:()=>false,dmgDog:(d,n)=>{d.hp-=n},cutFx:noop,tinted:x=>x,glow:noop,sprite:noop,txt:noop,AN:{},STONE:{},at01:()=>0});
vm.runInContext(fs.readFileSync(__dirname+"/../shadow_moves.js","utf8")+";this.SM=SM;this.rushKnown=rushKnown;this.stOpen=stOpen;this.heavyStep=heavyStep;this.hurtCat=hurtCat;this.startRush=startRush;this.jump=jump;this.update=update;this.stanceLive=stanceLive;this.swingAsk=swingAsk;this.tigerKnown=tigerKnown",ctx);
const S=ctx;
/* the rush is the first thing he learns: no shard, no rush */
assert.equal(S.rushKnown(k),false);story.flags.frag_e3=1;assert.equal(S.rushKnown(k),true);
/* Triangle alone is a heavy cut, never a charge */
S.heavyStep(k,{hp:true,h:true,m:false},.016);assert.deepEqual(calls.splice(0),["swingh"]);assert.equal(k.charging,false);
/* R2 + Triangle charges */
S.heavyStep(k,{hp:true,h:true,m:true},.016);assert.equal(k.charging,true);assert.equal(k.mrCast,1);
/* letting go rushes and the moon rests */
S.startRush(k,.3);assert.ok(k.rcd>6.9&&k.rcd<=7);assert.equal(S.SM.trails.length,1);
k.charging=false;k.rush=null;S.heavyStep(k,{hp:true,h:true,m:true},.016);assert.equal(k.charging,false,"resting moon will not charge");
/* the rest runs down */
for(let i=0;i<500;i++)S.update(.016);assert.equal(k.rcd,0);
/* an old co-op pad with no R2 keeps hold-to-charge */
S.heavyStep(k,{hp:true,h:true},.016);assert.deepEqual(calls.splice(0).filter(c=>c=="legacy"),["legacy"]);
/* the jump goes up and comes back down */
k.inp={jp:true};S.update(.016);assert.ok(k.jz>0);k.inp={};let top=0;for(let i=0;i<120&&k.jz>0;i++){S.update(.016);top=Math.max(top,k.jz)}assert.equal(k.jz,0);assert.ok(top>70&&top<120,"apex "+top);
/* high up, a ground sweep misses; a dog's bite does not */
k.jz=60;k.jv=0;calls.length=0;S.hurtCat(k,{x:0,y:0});assert.deepEqual(calls,[]);S.hurtCat(k,{type:"pup"});assert.deepEqual(calls,["hurt"]);k.jz=0;
/* the Flame stance comes from Iron Maw */
assert.deepEqual([...S.stOpen()],["moon"]);story.flags.amb_maw=1;S.callouts.length=0;S.update(.016);assert.equal(story.flags.st_flame,1);assert.deepEqual([...S.stOpen()],["moon","flame"]);assert.equal(k.stn,"flame");
k.rcd=0;S.startRush(k,.3);assert.ok(k.rcd>9.7,"flame rests longer");
/* Tiger Blaze: beating Iron Maw gives Shadow Mochi's spirit too, on R2 + Square. Square alone stays a cut. */
S.callouts.length=0;S.update(.016);assert.equal(story.flags.tiger,1);assert.ok(S.tigerKnown(k));
const dog={x:k.x+200,y:k.y,r:20,hp:40};S.dogs.push(dog);k.inp={m:true,tp:true};calls.length=0;k.tcd=0;k.rush=null;k.charging=false;assert.equal(S.swingAsk(k,""),false);assert.deepEqual(calls,[]);assert.equal(S.SM.sp.length,1);assert.equal(k.tcd,12);
for(let i=0;i<40;i++)S.update(.025);assert.equal(S.SM.sp.length,0);assert.equal(dog.hp,37,"pounce 2 + burst 1");assert.ok(dog.fire>0,"set alight");
k.inp={m:true,tp:true};S.swingAsk(k,"");assert.equal(S.SM.sp.length,0,"resting");k.inp={tp:true};S.swingAsk(k,"");assert.deepEqual(calls,["swing"]);
/* co-op: R2 and the new taps travel; an old build sends no R2 and keeps hold-to-charge */
{const n=fs.readFileSync(__dirname+"/../net.js","utf8");assert.match(n,/"jp","slp","srp"\]/);assert.match(n,/m:r\[4\]&32\?!!\(r\[4\]&16\):undefined/);assert.match(n,/\(o\.m\?16:0\)\|\(o\.m===undefined\?0:32\)/)}
console.log("shadow_moves ok");
