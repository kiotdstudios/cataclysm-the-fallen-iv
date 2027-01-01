"use strict";
/* ENEMY STATS. Every story enemy's numbers in one place, and the order they stack in.
   ESTATS.base[type] is the Warrior, Veteran enemy. A placed enemy can change any of them with st:{...} in maps.js
   (the map editor's Stats box writes it) or in the Playground's picked-enemy box. Only the fields that differ are kept.
   Fields, in the units the editor shows:
     hp     health                 gd    guard strength
     dmg    hearts one hit takes   def   % of every cut he shrugs off (0-90)
     spd    % movement speed       atk   % attack speed (100 = normal windup, 125 = a quarter faster)
     see    % detection range      aggr  % aggression (how soon he swings again)
     fx     % status buildup he puts on Shadow (frost, poison, burn)
     res    % status resistance (burn and chill wear off sooner, ice holds him for less)
     coins  coins he drops (story rewards such as keys and Red Hound's purse still come on top)
   Stacking: base -> rank (novice / veteran / champion, mapkit.js) -> story difficulty (mode.js) -> Chapter 2 (chapter2.js) -> this enemy's own st.
   hp and gd overrides scale whatever the layers before made of the base, so a Novice with hp 30 still has half of 30.
   Big hitters: Iron Maw, Oni Warlord and Red Hound take 2 hearts a hit on Warrior and Legend; Story keeps every hit at 1 (MODES3 dmg).
   Hollow Witch keeps her own one- or two-life mechanic, so hp and guard do not apply to her. Swarm uses these base values and Story ranks through swarm.js, with independent wave scaling. */
const ESTATS=(()=>{
  const F=[["hp","Health",1,1,999],["dmg","Damage (hearts)",1,1,9],["def","Defense %",1,0,90],["gd","Guard",.1,0,20],["spd","Move speed %",5,10,300],["atk","Attack speed %",5,25,300],["see","Detection %",5,0,300],["aggr","Aggression %",5,10,400],["fx","Status buildup %",5,0,400],["res","Status resist %",5,0,100],["coins","Coins",1,0,99]];
  const D={def:0,spd:100,atk:100,see:100,aggr:100,fx:100,res:0};
  const row=(hp,gd,dmg,coins)=>Object.assign({hp,gd,dmg,coins},D);
  const base={pup:row(3,1,1,1),dog:row(6,1.6,1,1),ghost:row(6,1,1,3),brute:row(14,3,1,5),ronin:row(18,3,1,8),breaker:row(18,4,1,10),longshot:row(20,2,1,8),poodle:row(28,3,1,12),redhound:row(58,4,2,1),maw:row(52,5,2,48),boss:row(60,6,2,30),witch:row(2,0,1,8),puppet:row(2,0,1,0)};
  const NOHP=new Set(["witch"]);
  const of=t=>base[t]||base.dog;
  const clean=(t,st)=>{if(!st||typeof st!="object")return null;const B=of(t),o={};for(const[k,,,lo,hi]of F){const v=Number(st[k]);if(st[k]==null||st[k]===""||!Number.isFinite(v))continue;const c=Math.min(hi,Math.max(lo,v));if(c!==B[k])o[k]=c}return Object.keys(o).length?o:null};
  const value=(t,st,k)=>{const o=clean(t,st);return o&&o[k]!=null?o[k]:of(t)[k]};
  /* the enemy behind a hit: the foe himself, the owner of a zone or shot, or whoever is acting right now */
  let cur=null;
  const src=s=>s&&s.type&&s.max!=null?s:s&&s.o&&s.o.type?s.o:cur;
  const mode=()=>typeof dm=="function"?dm():{dmg:1};
  /* hearts a hit from him takes after story difficulty; never less than one */
  const hearts=s=>{const d=src(s);if(!d||!(d.dmg>1))return 1;const m=mode().dmg??1;return Math.max(1,Math.round(d.dmg*m))};
  const fx=s=>{const d=src(s);return d&&Number.isFinite(d.fxM)?d.fxM:1};
  /* coins worth 3 for the big purses, as the shop always paid them */
  const coinList=n=>{n=Math.max(0,Math.round(n));if(n>=30){const L=Array(Math.floor(n/3)).fill(3);for(let i=0;i<n%3;i++)L.push(1);return L}return Array(n).fill(1)};
  /* runs on the spawned enemy after its rank (MK.applyRank); f is the pack foe, f.st its own numbers */
  function apply(d,f){const t=d.type,B=of(t),o=clean(t,f&&f.st)||{},v=k=>o[k]!=null?o[k]:B[k];
    if(!NOHP.has(t)){
      if(o.hp!=null){const m=Math.max(1,Math.round(d.max*o.hp/(B.hp||o.hp)));d.hp=d.max=m}
      if(o.gd!=null){d.gd=d.gm=B.gd>0&&d.gm>0?d.gm*o.gd/B.gd:o.gd*((d.rank&&d.rank.guard)||1)}}
    if(o.spd!=null){d.sp0=(d.sp0||d.spd)*o.spd/100;d.spd=d.sp0}
    d.dmg=v("dmg");d.def=Math.min(.9,Math.max(0,v("def")/100));d.atkSp=Math.max(.25,v("atk")/100);d.aggr=Math.max(.1,v("aggr")/100);d.fxM=Math.max(0,v("fx")/100);d.res=Math.min(1,Math.max(0,v("res")/100));
    const r=d.rank||{hp:1,guard:1,speed:1,see:1,react:1};d.rank=Object.assign({},r,{see:(r.see||1)*v("see")/100});
    if(o.coins!=null)d.coins=o.coins;else delete d.coins;d.st=Object.keys(o).length?o:undefined;return d}
  return{fields:F,base,of,clean,value,apply,hearts,fx,src,coinList,noHp:t=>NOHP.has(t),get cur(){return cur},set cur(d){cur=d}}
})();
window.ESTATS=ESTATS;
/* the hooks. Each one only acts on enemies ESTATS.apply has seen, including ranked Swarm foes */
if(typeof hurtCat=="function")hurtCat=(f=>(k,d)=>{const h=k.hp;f(k,d);const n=ESTATS.hearts(d);
  if(n>1&&k.hp<h&&!k.down&&k.hp>0&&typeof STORY!="undefined"&&STORY.on&&!(typeof DU!="undefined"&&DU.step)){k.hp=Math.max(0,k.hp-(n-1));floatText(k.x,k.y-84,"-"+n,"#ff3b5c",true);if(k.hp<=0)downCat(k)}})(hurtCat);
if(typeof dmgDog=="function")dmgDog=(f=>(d,n,...a)=>{if(d&&d.def>0&&n>0)n*=1-d.def;return f(d,n,...a)})(dmgDog);
if(typeof enemyAct=="function")enemyAct=(f=>(d,t,dt)=>{const c=ESTATS.cur;ESTATS.cur=d;try{return f(d,t,dt)}finally{ESTATS.cur=c}})(enemyAct);
if(typeof startAtk=="function")startAtk=(f=>(d,ty,t)=>{f(d,ty,t);const A=d.ai;if(!(d.atkSp>0)||d.atkSp===1||!A||A.st!="wind"||!(A.w>0))return;const w=A.w;A.w=Math.max(.18,w/d.atkSp);
  for(const z of typeof zones!="undefined"?zones:[])if(z.o===d&&!z.done&&z.slam&&Math.abs(z.t-w)<1e-6)z.t=z.m=A.w})(startAtk);
if(typeof slashHit=="function")slashHit=(f=>(k,d,s)=>{const c=d&&d.cold||0,r=f(k,d,s);if(d&&d.res>0&&(d.cold||0)>c){d.cold*=1-d.res;d.stun*=1-d.res}return r})(slashHit);
if(typeof updateFoes=="function")updateFoes=(f=>dt=>{for(const d of dogs){if(d.dead)continue;
    if(d.res>0){const q=d.res>=1?1e9:d.res/(1-d.res);if(d.fire>0)d.fire=Math.max(0,d.fire-dt*q);if(d.cold>0)d.cold=Math.max(0,d.cold-dt*q)}
    if(d.aggr&&d.aggr!==1&&!d.nap&&d.ai&&d.ai.st=="chase"&&!(d.stun>0)&&d.ai.cd>0)d.ai.cd-=dt*(d.aggr-1)}
  return f(dt)})(updateFoes);
