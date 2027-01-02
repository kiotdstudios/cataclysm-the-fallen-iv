"use strict";
/* FROSTBITE — reusable player status, independent of Frostfang's animation sheets.
   The player owns the transient state; it is not persisted in story flags or save files.
   Enemy integration: FROST.melee, FROST.damage, FROST.contact, FROST.shard, FROST.apply.
   See docs/FROSTBITE.md for the attack contract. */
const FROST=(()=>{
  const tuning=Object.freeze({max:100,particlesAt:25,slowAt:50,shortDodgeAt:75,moveScale:.65,dodgeScale:.55,freezeSeconds:1.5,thawGrace:1.75,decayDelay:3,decayPerSecond:10});
  const blue="#a5e6ff",white="#e9faff",deep="#408dcc";
  const level=k=>k?.frost?.level||0, frozen=k=>(k?.frost?.freeze||0)>0;
  const ready=k=>!!k&&!k.down&&k.hp>0;
  const ensure=k=>k.frost||(k.frost={level:0,freeze:0,grace:0,delay:0,flake:0});
  function clear(k){if(k)delete k.frost}
  function emit(k,n=8){for(let i=0;i<n;i++)P({x:k.x+rnd(-20,20),y:k.y-rnd(4,58),vx:rnd(-90,90),vy:rnd(-95,-20),grav:120,life:rnd(.25,.65),size:rnd(2,5),col:i%3?blue:white,shape:"q",glow:i%3===0})}
  function stopMoves(k){
    if(k.sw)endSwing(k);
    if(k.rush?.rib)k.rush.rib.t=Math.min(k.rush.rib.t,.12);
    Object.assign(k,{vx:0,vy:0,atk:0,atkBuf:0,dash:0,dashBuf:0,dA:0,rush:null,charging:false,chg:0,hv:0,sprint:false,hop:0,z:0,still:0,emo:null,lean:0});
  }
  function lockInput(o){if(!o)return;for(const n of ACTS)o[n]=o[n+"p"]=false;o.x=o.y=o.ax=o.ay=0;o.run=false}
  function apply(k,amount){
    if(!ready(k)||!Number.isFinite(amount)||amount<=0)return false;
    const s=ensure(k);if(s.freeze>0||s.grace>0)return false;
    const old=s.level;s.level=Math.min(tuning.max,old+amount);s.delay=tuning.decayDelay;
    if(s.level>=tuning.max){s.freeze=tuning.freezeSeconds;stopMoves(k);emit(k,20);ring(k.x,k.y,88,blue,.4,5);floatText(k.x,k.y-90,"FROZEN!",white,true);tone(880,.16,"triangle",.055,-620);noise(.14,.045,3600);return true}
    // Breath may add small amounts every frame. Only milestones make a burst or play a sound.
    for(const [at,label] of [[25,"CHILLED"],[50,"SLOWED"],[75,"DODGE WEAKENED"]])if(old<at&&s.level>=at){emit(k,8);floatText(k.x,k.y-78,label,blue,true);tone(760,.11,"triangle",.035,-230)}
    return true
  }
  function canContact(k){return ready(k)&&!(k.inv>0)&&!(k.dash>0)}
  // Use only for a confirmed, non-damaging ice hit (e.g. breath). Shield/dodge/invulnerability block buildup.
  function contact(k,amount){return canContact(k)&&!k.shield?apply(k,amount):false}
  // Normal enemy damage, then status only if a real heart was lost; shield and parry never add frost.
  const fxOf=s=>typeof ESTATS!=="undefined"?ESTATS.fx(s):1;/* the enemy's status buildup, enemy_stats.js */
  function damage(k,source,amount){if(source&&source.type)amount*=fxOf(source);/* a shot was scaled when it was fired */if(!canContact(k))return false;const hp=k.hp;hurtCat(k,source);if(k.hp<hp&&!k.down)apply(k,amount);return k.hp<hp}
  function melee(k,source,amount){amount*=fxOf(source);if(!canContact(k))return false;const hp=k.hp,hit=foeHit(k,source,source.x,source.y);if(k.hp<hp&&!k.down)apply(k,amount);return hit}
  // Native enemy projectile: normal collision, parry, lifetime, and map boundaries.
  // Default is a full-freeze shard. A designer can lower frost or make it status-only.
  function shard(source,target,{frost=100,speed=410,life=2.4,damage:dealsDamage=true}={}){
    const a=Math.atan2(target.y-source.y,target.x-source.x),dx=Math.cos(a),dy=Math.sin(a),r=source.r||24;
    const e={x:source.x+dx*r,y:source.y-14+dy*r,vx:dx*speed,vy:dy*speed,t:0,life,r:12,col:blue,o:source,frost:frost*fxOf(source),frostOnly:!dealsDamage};
    eps.push(e);return e
  }
  function step(k,dt){
    if(!k?.frost)return false;
    if(!ready(k)){clear(k);return false}
    const s=k.frost;
    if(!(dt>0))return frozen(k);
    if(typeof STORY!=="undefined"&&STORY.on&&(STORY.mode!=="play"||STORY.talk||STORY.card||STORY.fadeTo))return false;
    if(s.freeze>0){
      stopMoves(k);s.freeze=Math.max(0,s.freeze-dt);
      if(s.freeze<=0){s.level=0;s.grace=tuning.thawGrace;s.delay=0;emit(k,16);ring(k.x,k.y,96,white,.3,4);tone(520,.12,"triangle",.04,450);noise(.1,.035,4200)}
      return s.freeze>0
    }
    s.grace=Math.max(0,s.grace-dt);
    const wait=Math.min(dt,s.delay);s.delay=Math.max(0,s.delay-dt);
    s.level=Math.max(0,s.level-(dt-wait)*tuning.decayPerSecond);
    if(s.level>=tuning.particlesAt){
      s.flake-=dt;if(s.flake<=0){s.flake=s.level>=75?.075:.16;emit(k,1)}
    }
    if(s.level<=0&&s.grace<=0)clear(k);
    return false
  }
  const speed=k=>level(k)>=tuning.slowAt?tuning.moveScale:1;
  const dodge=k=>level(k)>=tuning.shortDodgeAt?tuning.dodgeScale:1;
  function crystal(x,y,w,h,alpha){g.save();g.globalAlpha=alpha;g.beginPath();g.moveTo(x,y-h);g.lineTo(x+w*.62,y-h*.48);g.lineTo(x+w*.42,y);g.lineTo(x-w*.42,y);g.lineTo(x-w*.63,y-h*.48);g.closePath();g.fillStyle=deep;g.fill();g.strokeStyle=blue;g.lineWidth=2;g.stroke();g.beginPath();g.moveTo(x,y-h);g.lineTo(x,y);g.lineTo(x-w*.42,y);g.lineTo(x-w*.63,y-h*.48);g.closePath();g.fillStyle=white;g.globalAlpha=alpha*.65;g.fill();g.restore()}
  function backIce(k){if(!frozen(k))return;g.save();g.translate(k.x,k.y+12);g.scale(1,.45);glow(0,0,136,blue,.53);g.restore();crystal(k.x-21,k.y+10,35,83,.42);crystal(k.x+19,k.y+9,40,76,.35)}
  function frontIce(k){if(k.down||level(k)<25)return;const n=level(k);if(frozen(k)){crystal(k.x,k.y+14,62,99,.42);crystal(k.x-22,k.y+14,24,44,.85);crystal(k.x+22,k.y+12,25,51,.8);glow(k.x,k.y-40,79,blue,.19)}
    else{g.save();g.fillStyle=blue;g.globalAlpha=.65;for(let i=0;i<Math.floor(n/14);i++){const a=i*2.39+time*.8, y=k.y-9-(i*19%58);g.fillRect(Math.round((k.x+Math.cos(a)*24)/2)*2,Math.round(y/2)*2,3,3)}g.restore()}}
  function meter(k,x=68,y=113){const n=level(k);if(!n||k.down)return;
    const w=232,h=46,q=frozen(k),label=q?"FROZEN":n>=75?"SHORT DODGE":n>=50?"SLOWED":n>=25?"CHILLED":"FROSTBITE";
    g.save();nine("panel",x,y,w,h,1.1);icon("ice",x+19,y+23,27);txt(label,x+38,y+17,14,blue,"left");txt(Math.ceil(n)+"%",x+w-9,y+17,14,white,"right");
    const bx=x+38,by=y+25,bw=w-49,gap=3,sw=(bw-gap*9)/10;
    for(let i=0;i<10;i++){g.fillStyle="#2e4255";g.fillRect(bx+i*(sw+gap),by,sw,10);const part=Math.max(0,Math.min(1,n/10-i));if(part){g.fillStyle=q?white:"#67b8fa";g.fillRect(bx+i*(sw+gap),by,sw*part,10)}}
    g.restore()
  }
  function drawShard(e){g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(e.vy,e.vx));glow(0,0,64,blue,.55);g.fillStyle=deep;g.beginPath();g.moveTo(-16,-5);g.lineTo(17,0);g.lineTo(-16,5);g.lineTo(-8,0);g.closePath();g.fill();g.strokeStyle=white;g.lineWidth=2;g.stroke();g.fillStyle=blue;g.fillRect(-11,-2,20,3);g.restore()}
  return Object.freeze({tuning,level,frozen,clear,apply,contact,damage,melee,shard,step,speed,dodge,lockInput,backIce,frontIce,meter,drawShard})
})();
window.FROST=FROST;
drawCat=(f=>k=>{FROST.backIce(k);f(k);FROST.frontIce(k)})(drawCat);
drawEp=(f=>e=>e.frost>0?FROST.drawShard(e):f(e))(drawEp);
drawHUD=(f=>()=>{f();const k=cats[0];if(STORY.on&&state==="play"&&STORY.mode==="play"&&!STORY.talk&&!STORY.card&&!paused&&k)FROST.meter(k,68,113+(typeof TOUCH!="undefined"&&TOUCH.qy||0))})(drawHUD);
// Resting clears a combat status; crossing a seamless region boundary does not.
stDrink=(f=>spot=>{FROST.clear(cats[0]);return f(spot)})(stDrink);
for(const spot of SPOTS.timber)if(spot.name==="Rest in the leaves"||spot.name==="Rest by the fire"){const act=spot.act;spot.act=()=>{FROST.clear(cats[0]);return act()}}
provOpen=(f=>kind=>{if(!FROST.frozen(cats[0]))return f(kind)})(provOpen);
provUse=(f=>(k=cats[0])=>FROST.frozen(k)?false:f(k))(provUse);

