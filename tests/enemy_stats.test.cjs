"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const root=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8"),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+" != "+b);
const noop=()=>{},shown=[],MODE={dmg:1,hp:1};
const ctx=vm.createContext({window:{},location:{search:""},localStorage:{},STORY:{on:true},dogs:[],zones:[],floatText:(x,y,s)=>shown.push(s),downCat:k=>{k.down=true;k.hp=0},dm:()=>MODE,
  hurtCat:(k,d)=>{k.hp--},dmgDog:(d,n)=>{d.hp-=n},enemyAct:(d,t,dt)=>ctx.hurtCat(t,{x:0,y:0}),startAtk:(d,ty)=>{d.ai={st:"wind",type:ty,w:.8,t:0}},slashHit:(k,d,s)=>{if(s.type=="ice"){d.cold=2.2;d.stun=1.3}},updateFoes:dt=>{for(const d of ctx.dogs){if(d.ai&&d.ai.st=="chase")d.ai.cd-=dt;if(d.fire>0)d.fire-=dt}}});
const run=s=>vm.runInContext(s,ctx);
run(read("mapkit.js"));run(read("enemy_stats.js"));const ES=run("ESTATS");

/* the table starts from the combat engine's own numbers */
const duel=read("duel.js").match(/const DUEL=(\{.*?\}\});/)[1],DUEL=vm.runInNewContext("("+duel+")");DUEL.longshot={hp:20,gd:2};DUEL.tmaw={hp:26,gd:3};DUEL.marshal={hp:22,gd:3};DUEL.oracle={hp:64,gd:5};
for(const t in DUEL)assert.deepEqual([ES.base[t].hp,ES.base[t].gd],[DUEL[t].hp,DUEL[t].gd],t);
assert.match(read("longshot.js"),/DUEL\.longshot=\{hp:20,gd:2\}/);assert.match(read("marshal.js"),/DUEL\.marshal=\{hp:22,gd:3\}/);assert.match(read("thunder.js"),/DUEL\.tmaw=\{hp:26,gd:3\}/);
assert.deepEqual(["maw","boss","redhound","witch"].map(t=>ES.base[t].dmg),[1,1,1,1]);/* Diel 12-31: bosses hit for 1 heart, regular dogs half */for(const t of["pup","dog","ghost","brute","ronin","breaker","longshot","poodle","puppet"])assert.equal(ES.base[t].dmg,.5,t);

/* only changed, in-range numbers are kept */
assert.equal(ES.clean("ronin",{hp:18,spd:100}),null);
assert.deepEqual(JSON.parse(JSON.stringify(ES.clean("ronin",{hp:30,def:200,spd:"",coins:-4}))),{hp:30,def:90,coins:0});

/* the Playground's Novice is the story map's Novice (it used to keep full health and guard) */
const pg=read("playground.js"),a=pg.indexOf("function packFor("),b=pg.indexOf("\n",a);
run("const PG={spot:[0,0]};"+pg.slice(a,b));
const nov=run('packFor({id:"pg1",t:"ronin",x:100,y:0,tier:"novice"}).foes[0]');assert.equal(nov.hp,9);assert.equal(nov.gd,2);assert.equal(nov.mini,1);
run('MK.data.rooms.timber.enemies=[{g:"n",t:"ronin",x:10,y:20,tier:"novice"}]');assert.equal(run("MK.packs().timber[0].foes[0].hp"),nov.hp);
assert.equal(run('packFor({id:"pg2",t:"ronin",x:100,y:0,tier:"veteran"}).foes[0].hp'),undefined);
assert.equal(run('packFor({id:"pg3",t:"witch",x:100,y:0,tier:"novice",lv:2}).foes[0].lv'),2);
assert.deepEqual(JSON.parse(JSON.stringify(run('packFor({id:"pg4",t:"maw",x:1,y:0,tier:"veteran",st:{dmg:3}}).foes[0].st'))),{dmg:3});
/* and any spawn path that forgets the novice numbers still gets half health and less guard */
run('var n0={type:"puppet",max:2,hp:2,gd:0,gm:0,spd:105};MK.applyRank(n0,{t:"puppet",tier:"novice"});var n1={type:"ronin",max:18,hp:18,gd:3,gm:3,spd:175};MK.applyRank(n1,{t:"ronin",tier:"novice"});var n2={type:"ronin",max:7,hp:7,gd:2,gm:2,spd:175};MK.applyRank(n2,{t:"ronin",tier:"novice",hp:9,gd:2})');
assert.equal(run("n0.max"),1);assert.equal(run("n1.max"),9);near(run("n1.gm"),1.8);assert.equal(run("n2.max"),7);

/* stacking: base -> rank -> difficulty -> chapter -> this enemy's own numbers */
run('var c={type:"ronin",max:18,hp:18,gd:3,gm:3,sp0:175,spd:175};MK.applyRank(c,{t:"ronin",tier:"champion"});ESTATS.apply(c,{t:"ronin",tier:"champion",st:{hp:30,gd:6,spd:120,see:150,atk:200,aggr:150,def:25,res:50,fx:200,coins:20}})');
assert.equal(run("c.max"),45);assert.equal(run("c.gm"),8);near(run("c.sp0"),175*1.15*1.2);near(run("c.rank.see"),1.2*1.5);assert.equal(run("c.rank.react"),1.25);assert.equal(run("MK.rank.champion.see"),1.2);
assert.equal(run("c.def"),.25);assert.equal(run("c.atkSp"),2);assert.equal(run("c.aggr"),1.5);assert.equal(run("c.res"),.5);assert.equal(run("c.fxM"),2);assert.equal(run("c.coins"),20);
/* a Story-difficulty Novice with hp 30 keeps both reductions: 9 * 0.75 = 7 on the field, then 30/18 of that */
run('var s={type:"ronin",max:7,hp:7,gd:2,gm:2,sp0:175,spd:175};MK.applyRank(s,{t:"ronin",tier:"novice",hp:9});ESTATS.apply(s,{t:"ronin",st:{hp:30}})');assert.equal(run("s.max"),12);
run('var w={type:"witch",max:2,hp:2,gd:0,gm:1,spd:175};ESTATS.apply(w,{t:"witch",st:{hp:40,gd:9}})');assert.equal(run("w.max"),2);assert.equal(run("w.gm"),1);
run('var v={type:"maw",max:52,hp:52,gd:5,gm:5,sp0:62,spd:62};MK.applyRank(v,{t:"maw"});ESTATS.apply(v,{t:"maw",st:{dmg:2}})');assert.equal(run("v.max"),52);assert.equal(run("v.coins"),undefined);

/* damage: a map-made big hitter (dmg 2) takes two hearts on Warrior, one on Story; zones and acting enemies count as his */
assert.equal(run("ESTATS.hearts(v)"),2);assert.equal(run("ESTATS.hearts({x:0,y:0,o:v})"),2);assert.equal(run("ESTATS.hearts({x:0,y:0})"),.5);
const k={hp:4,down:false,x:0,y:0};ctx.k=k;run("hurtCat(k,v)");assert.equal(k.hp,2);
run("enemyAct(v,k,.016)");assert.equal(k.hp,0);assert.equal(k.down,true);assert.equal(run("ESTATS.cur"),null);
MODE.dmg=.5;k.hp=4;k.down=false;run("hurtCat(k,v)");assert.equal(k.hp,3);MODE.dmg=1;
/* half-heart hits: a regular dog takes half, the last half downs, a shield costs nothing, a boss takes one */
run('var r={type:"ronin",max:18,hp:18,gd:3,gm:3};ESTATS.apply(r,{t:"ronin"});var b={type:"boss",max:60,hp:60,gd:6,gm:6};ESTATS.apply(b,{t:"boss"})');assert.equal(run("ESTATS.hearts(r)"),.5);assert.equal(run("ESTATS.hearts(b)"),1);
k.hp=3;k.down=false;run("hurtCat(k,r)");assert.equal(k.hp,2.5);assert.equal(k.hitN,undefined);run("hurtCat(k,b)");assert.equal(k.hp,1.5);
k.hp=1;run("hurtCat(k,r)");assert.equal(k.hp,.5);assert.equal(k.down,false);run("hurtCat(k,r)");assert.equal(k.hp,0);assert.equal(k.down,true);
assert.match(read("game.js"),/"-"\+\(k\.hitN==\.5\?"½":k\.hitN\|\|1\)/);assert.match(read("ui.js"),/half=k\.hp-i<1/);assert.match(read("story_coop.js"),/k\.hp-i>=1/);
assert.match(read("mode.js"),/red:1,dmg:\.5\}/);assert.match(read("game.js"),/stun:0,o:z\.o\}/);

/* defense, attack speed, aggression and resistance */
run("var h={type:'ronin',hp:10,max:10,def:.5};dmgDog(h,2)");assert.equal(run("h.hp"),9);
run("var z0={o:c,slam:true,t:.8,m:.8};zones.push(z0);startAtk(c,'slam',k)");near(run("c.ai.w"),.4);near(run("z0.t"),.4);
run("var g={type:'ronin',ai:{st:'chase',cd:1},aggr:2,res:.5,fire:2};dogs.push(g);updateFoes(.1)");near(run("g.ai.cd"),.8);near(run("g.fire"),1.8);
run("var i={type:'ronin',res:.5};slashHit(k,i,{type:'ice'})");near(run("i.stun"),.65);near(run("i.cold"),1.1);

/* coins, and the shop pays them */
assert.deepEqual(JSON.parse(JSON.stringify(run("ESTATS.coinList(48)"))),Array(16).fill(3));assert.deepEqual(JSON.parse(JSON.stringify(run("ESTATS.coinList(31)"))),[...Array(10).fill(3),1]);assert.deepEqual(JSON.parse(JSON.stringify(run("ESTATS.coinList(12)"))),Array(12).fill(1));
assert.match(read("shop.js"),/d\.coins!=null&&typeof ESTATS!="undefined"\?ESTATS\.coinList\(d\.coins\)/);

/* status buildup reaches frost and poison */
const st=vm.createContext({window:{},STORY:{on:true,mode:"play"},P:noop,rnd:(a,b)=>(a+b)/2,ring:noop,floatText:noop,tone:noop,noise:noop,endSwing:noop,eps:[],ACTS:["t","a","h","l","ok"],drawCat:noop,drawEp:noop,drawHUD:noop,stDrink:noop,SPOTS:{timber:[]},provOpen:noop,provUse:noop,ESTATS:{fx:s=>s&&s.fxM||1},hurtCat:k=>{k.hp--},foeHit:k=>{k.hp--;return true}});
vm.runInContext(read("frostbite.js")+";"+read("status_effects.js"),st);const cat={x:0,y:0,hp:5,down:false,inv:0,dash:0,vx:0,vy:0};
st.window.FROST.melee(cat,{x:1,y:1,type:"maw",max:52,fxM:2},10);assert.equal(st.window.FROST.level(cat),20);
const cat2={x:0,y:0,hp:5,down:false,inv:0,dash:0,vx:0,vy:0};st.window.AILMENTS.melee(cat2,{x:1,y:1,type:"maw",max:52,fxM:2},"poison",10);assert.equal(st.window.AILMENTS.level(cat2,"poison"),20);
const shot=st.window.AILMENTS.projectile({x:0,y:0,fxM:.5},{x:9,y:0},"burn",{amount:40});assert.equal(shot.ailmentAmount,20);

/* the map keeps them: maps.js -> MK.fix -> MK.packs, and the editor writes them out */
run('MK.data=MK.fix({rooms:{stair:{enemies:[{g:"q",t:"ronin",x:5,y:5,st:{hp:40,dmg:2}}]}}})');assert.deepEqual(JSON.parse(JSON.stringify(run('MK.packs().stair.find(p=>p.id=="q").foes[0].st'))),{hp:40,dmg:2});
const editor=read("editor/editor.js"),ea=editor.indexOf("function file()"),eb=editor.indexOf("E.file=file;",ea);run("const PLACE=MK.rooms;"+editor.slice(ea,eb));assert.match(run("file()"),/"st":\{"hp":40,"dmg":2\}/);
assert.match(editor,/data-st="\$\{k\}"/);assert.match(read("ambush.js"),/ESTATS\.apply\(d,f\)/);assert.match(read("index.html"),/enemy_stats\.js[^<]*<\/script>(<script src="story_coop\.js[^<]*<\/script>)?<script src="playground\.js/);
assert.match(read("game.js"),/if\(k\.down\)\{k\.hurt=Math\.max\(0,k\.hurt-dt\);/);
console.log("Enemy stats: engine numbers, Playground novice, stacking order, damage, defense, speed, aggression, status buildup and resistance, coins and map saving passed.");
assert.equal(ES.base.redhound.hp,58);assert.ok(ES.base.redhound.hp>ES.base.maw.hp);
