"use strict";
/* Swarm uses the actual Story roster and rank definitions, not the benched Oni pool.
   Script loads last so all specialist spawn/attack hooks receive explicit types. */
const SWARM=(()=>{
  const tuning={bossEvery:5,maxPack:52},bosses=["maw","redhound"];
  const names={ronin:"Blind Ronin",breaker:"Bone Breaker",poodle:"Crimson Thread",longshot:"Longshot",witch:"Hollow Witch",maw:"Iron Maw",redhound:"Red Hound"};
  const caps={ronin:5,breaker:1,poodle:1,longshot:2,witch:1};
  const labels={novice:"Novice",veteran:"Veteran",champion:"Champion"};
  let queue=[],intro=new Set();
  const active=()=>!STORY.on&&state==="play";
  const bossFor=w=>w>0&&w%tuning.bossEvery===0?bosses[(w/tuning.bossEvery-1)%bosses.length]:null;
  function rankFor(w,i){
    if(w<=2)return "novice";
    if(w<=4)return i%3===0?"veteran":"novice";
    if(w<=7)return "veteran";
    if(w<=11)return i%4===0?"champion":"veteran";
    if(w<=15)return i%2===0?"champion":"veteran";
    if(w<=19)return i%3===0?"veteran":"champion";
    return "champion";
  }
  function bossRank(w){return w>=15?"champion":"veteran"}
  function roster(w){
    const pool=["ronin","ronin"];
    if(w>=2)pool.push("breaker");
    if(w>=3)pool.push("longshot");
    if(w>=4)pool.push("poodle");
    if(w>=6)pool.push("witch");
    if(w>=9)pool.push("breaker","longshot","poodle");
    return pool;
  }
  const countFor=(w,n)=>Math.min(tuning.maxPack,Math.round((4+w*1.4)*(1+.45*(Math.max(1,n)-1))));
  const liveCap=(w,n)=>Math.min(11,3+Math.floor(w/4)+Math.max(1,n)-1);
  const interval=w=>Math.max(.32,.92-w*.022);
  function plan(w,n){
    const boss=bossFor(w);if(boss)return [{type:boss,tier:bossRank(w),boss:true}];
    const pool=roster(w),count=countFor(w,n);
    return Array.from({length:count},(_,i)=>({type:pool[(i+w-1)%pool.length],tier:rankFor(w,i)}));
  }
  function stats(type,tier,w,n){
    const B=ESTATS.of(type),r=MK.rank[tier],boss=bosses.includes(type),extra=Math.min(2.1,1+Math.max(0,w-4)*(boss?.045:.034)),
      party=1+(boss?.48:.27)*(Math.max(1,n)-1),rankHP=type==="witch"?1:r.hp;
    const hp=type==="witch"?(tier==="novice"?1:2):Math.ceil(B.hp*rankHP*extra*party);
    return {hp,speed:r.speed*Math.min(1.28,1+Math.max(0,w-2)*.012),
      defense:tier==="champion"?.16:tier==="veteran"?.06:0,attack:tier==="champion"?1.2:tier==="veteran"?1.08:1,
      aggression:(tier==="champion"?1.5:tier==="veteran"?1.22:1)*Math.min(1.2,1+w*.008),
      damage:boss?2:tier==="champion"&&w>=20?2:1};
  }
  function apply(d,e,w,n){
    const S=stats(e.type,e.tier,w,n),B=ESTATS.of(e.type),r=MK.rank[e.tier];
    Object.assign(d,{swarm:true,swarmBoss:!!e.boss,tier:e.tier,rank:r,el:false,hp:S.hp,max:S.hp,
      gd:B.gd*r.guard,gm:B.gd*r.guard,def:S.defense,atkSp:S.attack,aggr:S.aggression,dmg:S.damage,fxM:1,
      mini:e.type==="ronin"&&e.tier==="novice"?1:0,witchLv:e.type==="witch"?["novice","veteran","champion"].indexOf(e.tier):undefined});
    // The legacy arena added +2 movement speed per wave; replace that runaway bonus.
    const speed=e.type==="redhound"?96:Math.max(40,d.spd-w*2);
    d.spd=d.sp0=speed*S.speed;d.ai.cd=e.boss?1.5:.25+Math.random()*.3;
    if(e.boss)d.spawn=1.2;
    return d;
  }
  function summon(e,at){
    const count=dogs.length;
    spawnDog(e.type,at);const d=dogs[count];
    if(!d||d.type!==e.type)throw new Error("Swarm could not spawn "+e.type);
    apply(d,e,wave,cats.length);return d;
  }
  function bossSpot(){
    const L=cats.filter(k=>!k.down),a=L[0]||{x:WW/2,y:(AY0+AY1)/2};let best=null,score=Infinity;
    for(let i=0;i<16;i++){const t=i*Math.PI/8,x=clamp(a.x+Math.cos(t)*320,AX0+45,AX1-45),y=clamp(a.y+Math.sin(t)*270,AY0+45,AY1-45);
      const q=L.length?Math.min(...L.map(k=>Math.hypot(k.x-x,k.y-y))):320,s=Math.abs(q-305)+(q<200?1000:0);
      if(s<score){best={x,y};score=s}}
    return best;
  }
  function begin(w){
    const plan0=plan(w,cats.length),boss=plan0[0]?.boss?plan0[0]:null;
    queue=boss?[]:plan0;spawnQ=queue.length;spawnT=.5;
    if(boss){banner={t:3,m:3,s:"BOSS WAVE "+w,sub:names[boss.type].toUpperCase()+" · "+labels[boss.tier]};summon(boss,bossSpot())}
    else{const tiers=[...new Set(plan0.map(e=>labels[e.tier]))];banner={t:2.4,m:2.4,s:"WAVE "+w,sub:tiers.join(" / ").toUpperCase()+" DOGS APPROACH"}}
    SFX.wave();
  }
  function spawnNext(){
    const alive=dogs.filter(d=>!d.dead);
    if(alive.length>=liveCap(wave,cats.length))return false;
    const i=queue.findIndex(e=>alive.filter(d=>d.type===e.type).length<(caps[e.type]||1));
    if(i<0)return false;
    const e=queue.splice(i,1)[0];summon(e);return true;
  }
  function reset(){queue=[];intro=new Set();if(typeof MAW!=="undefined")MAW.bar=0;if(typeof RH!=="undefined")RH.bar=0}
  function first(t){if(intro.has(t))return false;intro.add(t);return true}
  return {tuning,names,labels,active,bossFor,bossRank,rankFor,roster,countFor,liveCap,interval,plan,stats,apply,begin,spawnNext,reset,first};
})();
window.SWARM=SWARM;
newGame=(f=>()=>{SWARM.reset();return f()})(newGame);
/* Story specialist movement needs the arena rectangle when not on a story map. */
stFree=(f=>(x,y,...a)=>STORY.on?f(x,y,...a):x>=AX0+10&&x<=AX1-10&&y>=AY0+10&&y<=AY1-10)(stFree);
wetLine=(f=>(...a)=>STORY.on?f(...a):false)(wetLine);
/* At high ranks and on bosses a held/spammed slash is not a free automatic parry. */
foeHit=(f=>(k,d,x,y)=>{
  if(!SWARM.active()||!d?.swarm||!(d.swarmBoss||d.tier==="champion"))return f(k,d,x,y);
  if(k.inv>0||k.down)return false;
  const fresh=k.atk>0&&k.lv>=3&&k.fresh&&time-k.swAt<.28&&!REDM.has(d.ai?.type);
  if(fresh)return f(k,d,x,y);
  hurtCat(k,d);return true;
})(foeHit);
hurtCat=(f=>(k,s)=>{
  const d=SWARM.active()?ESTATS.src(s):null,h=k.hp;f(k,s);
  if(d?.swarm&&d.dmg>1&&k.hp<h&&!k.down){k.hp=Math.max(0,k.hp-(d.dmg-1));floatText(k.x,k.y-84,"-"+d.dmg,"#ff3b5c",true);if(k.hp<=0)downCat(k)}
})(hurtCat);
startAtk=(f=>(d,ty,t)=>{f(d,ty,t);if(SWARM.active()&&d.swarm&&d.mini&&d.type==="ronin")d.ai.chain=2})(startAtk);
/* Longshot and Witch have their own state machines rather than generic attack windups. */
enemyAct=(f=>(d,t,dt)=>f(d,t,SWARM.active()&&d.swarm&&(d.type==="witch"||d.type==="longshot")?dt*d.atkSp:dt))(enemyAct);
// Both actual bosses pay a comparable arena bounty. Keep the Story purse untouched.
dropCoins=(f=>(d,by)=>{f(d,by);if(d.swarmBoss&&d.type==="redhound"&&!STORY.on)for(const v of ESTATS.coinList(47))drops.push(mkCoin(d.x,d.y,v))})(dropCoins);
drawHUD=(f=>()=>{f();if(SWARM.active())mwBar()})(drawHUD);
drawDog=(f=>d=>{
  // Remote clients receive snapshots instead of calling the spawn functions.
  if(!STORY.on){if(d.type==="witch")hwLoad();else if(d.type==="longshot")lsLoad();else if(d.type==="redhound")rhLoad();else if(d.type==="breaker")bkLoad()}
  f(d);
  if(!SWARM.active()||!d.swarm||d.swarmBoss||d.hid||d.dead||d.spawn>0)return;
  const h={ronin:118,breaker:136,poodle:140,longshot:162,witch:178}[d.type]||100;
  txt(SWARM.labels[d.tier]||"",d.x,d.y-h-(d.z||0),15,d.tier==="champion"?"#ffaf65":d.tier==="veteran"?"#f4db98":"#c8c8d0");
})(drawDog);
