"use strict";
/* Player ailments: independent, transient buildup and affliction timers.
   See docs/STATUS_EFFECTS.md for enemy/animation integration. */
const AILMENTS=(()=>{
  const tuning=Object.freeze({
    poison:Object.freeze({color:"#9ee66c",dark:"#344e30",label:"POISON",activeLabel:"POISONED",delay:3,decay:10,duration:8,tick:4,grace:1.5}),
    burn:Object.freeze({color:"#ff9b49",dark:"#59372e",label:"BURN",activeLabel:"BURNING",delay:3,decay:15,duration:3,tick:1.5,grace:1.5})
  });
  const kinds=Object.keys(tuning),valid=kind=>Object.prototype.hasOwnProperty.call(tuning,kind),ready=k=>!!k&&!k.down&&k.hp>0;
  const get=(k,kind)=>k?.ailments?.[kind],level=(k,kind)=>get(k,kind)?.level||0,active=(k,kind)=>(get(k,kind)?.remaining||0)>0;
  function clear(k,kind){if(!k)return;if(kind===undefined){delete k.ailments;return}if(k.ailments){delete k.ailments[kind];if(!Object.keys(k.ailments).length)delete k.ailments}}
  function ensure(k,kind){const all=k.ailments||(k.ailments={});return all[kind]||(all[kind]={level:0,delay:0,remaining:0,tick:0,grace:0,particle:0,dodges:0})}
  function emit(k,kind,n=5){const t=tuning[kind];for(let i=0;i<n;i++)P({x:k.x+rnd(-19,19),y:k.y-rnd(4,52),vx:rnd(-35,35),vy:rnd(-100,-35),life:rnd(.25,.6),size:rnd(2,6),col:kind==="burn"&&i%3===0?"#ffe18a":t.color,glow:kind==="burn",shape:"q"})}
  function apply(k,kind,amount){
    if(!valid(kind)||!ready(k)||!Number.isFinite(amount)||amount<=0)return false;
    const s=ensure(k,kind),t=tuning[kind];if(s.remaining>0||s.grace>0)return false;
    const old=s.level;s.level=Math.min(100,old+amount);s.delay=t.delay;
    if(s.level===100){s.remaining=t.duration;s.tick=t.tick;s.dodges=0;emit(k,kind,18);ring(k.x,k.y,85,t.color,.4,5);floatText(k.x,k.y-88,t.activeLabel+"!",t.color,true);tone(kind==="burn"?280:180,.18,"triangle",.045,-90)}
    else for(const at of [25,50,75])if(old<at&&s.level>=at){emit(k,kind,5);floatText(k.x,k.y-80,t.label+" "+at+"%",t.color,true)}
    return true
  }
  const canContact=k=>ready(k)&&!(k.inv>0)&&!(k.dash>0);
  function contact(k,kind,amount){return valid(kind)&&canContact(k)&&!k.shield?apply(k,kind,amount):false}
  const fxOf=s=>typeof ESTATS!=="undefined"?ESTATS.fx(s):1;/* the enemy's status buildup, enemy_stats.js */
  function damage(k,source,kind,amount){if(source&&source.type)amount*=fxOf(source);/* a shot was scaled when it was fired */if(!valid(kind)||!canContact(k))return false;const hp=k.hp;hurtCat(k,source);if(k.hp<hp&&!k.down)apply(k,kind,amount);return k.hp<hp}
  function melee(k,source,kind,amount){amount*=fxOf(source);if(!valid(kind)||!canContact(k))return false;const hp=k.hp,hit=foeHit(k,source,source.x,source.y);if(k.hp<hp&&!k.down)apply(k,kind,amount);return hit}
  function projectile(source,target,kind,{amount=35,speed=380,life=2.4,damage:dealsDamage=true}={}){
    if(!valid(kind)||!Number.isFinite(amount)||amount<=0)return null;
    const a=Math.atan2(target.y-source.y,target.x-source.x),dx=Math.cos(a),dy=Math.sin(a),r=source.r||24;
    const e={x:source.x+dx*r,y:source.y-14+dy*r,vx:dx*speed,vy:dy*speed,t:0,life,r:12,col:tuning[kind].color,o:source,ailment:kind,ailmentAmount:amount*fxOf(source),ailmentOnly:!dealsDamage};
    eps.push(e);return e
  }
  function finish(k,kind,s){s.level=0;s.remaining=0;s.tick=0;s.delay=0;s.grace=tuning[kind].grace;floatText(k.x,k.y-79,kind==="burn"?"EXTINGUISHED":"POISON FADED",tuning[kind].color,true);emit(k,kind,5)}
  // Called exactly once per successful dodge start (not per frame or attempted input).
  function onDodge(k){const s=get(k,"burn");if(!s||!ready(k))return;if(s.remaining>0){if(++s.dodges>=2)finish(k,"burn",s);else floatText(k.x,k.y-78,"DODGE AGAIN TO EXTINGUISH","#ffbc76")}else if(s.level>0){s.level=Math.max(0,s.level-25);if(s.level===0)clear(k,"burn")}}
  function stamina(k){const n=level(k,"poison");return n>=75?.5:n>=50?.75:1}
  function step(k,dt){
    if(!k?.ailments)return;
    if(!ready(k)){clear(k);return}
    if(!(dt>0)||typeof STORY!=="undefined"&&STORY.on&&(STORY.mode!=="play"||STORY.talk||STORY.card||STORY.fadeTo))return;
    for(const kind of kinds){const s=get(k,kind),t=tuning[kind];if(!s)continue;
      if(s.remaining>0){
        const elapsed=Math.min(dt,s.remaining);s.remaining=Math.max(0,s.remaining-elapsed);s.tick-=elapsed;
        while(s.tick<=1e-8&&ready(k)){s.tick+=t.tick;ailmentHeart(k,kind,t.color);emit(k,kind,8)}
        if(!ready(k)){clear(k);return}
        if(s.remaining<=1e-8)finish(k,kind,s);
      }else{
        s.grace=Math.max(0,s.grace-dt);
        const wait=Math.min(dt,s.delay);s.delay=Math.max(0,s.delay-dt);
        s.level=Math.max(0,s.level-(dt-wait)*t.decay);
      }
      if(s.level>=25){s.particle-=dt;if(s.particle<=0){s.particle=s.level>=75?.08:s.level>=50?.14:.25;emit(k,kind,1)}}
      if(s.level<=0&&s.grace<=0)clear(k,kind);
    }
  }
  function overlay(k){if(!ready(k))return;for(const kind of kinds){const n=level(k,kind);if(n<25)continue;const t=tuning[kind];g.save();g.fillStyle=t.color;g.globalAlpha=.75;for(let i=0;i<Math.floor(n/15);i++){const a=i*2.39+time*(kind==="burn"?3:1.3),x=k.x+Math.cos(a)*24,y=k.y-8-(i*17%52);g.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,kind==="burn"?4:3,kind==="burn"?6:3)}g.restore()}}
  function meter(k,kind,y,x=68){const n=level(k,kind);if(!n||k.down)return;const t=tuning[kind],a=active(k,kind),w=232,h=46;
    let label=a?t.activeLabel:kind==="poison"&&n>=75?"SEVERE POISON":kind==="poison"&&n>=50?"WEAKENED":t.label;
    g.save();nine("panel",x,y,w,h,1.1);
    // Simple pixel sigils: droplet / flame, no new art required.
    g.fillStyle=t.color;g.beginPath();g.moveTo(x+19,y+7);g.lineTo(x+30,y+23);g.lineTo(x+25,y+33);g.lineTo(x+13,y+33);g.lineTo(x+8,y+23);g.closePath();g.fill();if(kind==="burn"){g.fillStyle="#fff0bd";g.fillRect(x+17,y+22,5,8)}
    txt(label,x+38,y+17,14,t.color,"left");txt(a?Math.ceil(get(k,kind).remaining)+"s":Math.ceil(n)+"%",x+w-9,y+17,14,"#fff4e0","right");
    const bx=x+38,by=y+25,bw=w-49,gap=3,sw=(bw-gap*9)/10;
    const fill=a?get(k,kind).remaining/t.duration*100:n;
    for(let i=0;i<10;i++){g.fillStyle=t.dark;g.fillRect(bx+i*(sw+gap),by,sw,10);const p=Math.max(0,Math.min(1,fill/10-i));if(p){g.fillStyle=t.color;g.fillRect(bx+i*(sw+gap),by,sw*p,10)}}g.restore()
  }
  function drawProjectile(e){g.save();glow(e.x,e.y-8,55,e.col,.5);g.fillStyle=e.col;g.translate(e.x,e.y);g.rotate(Math.atan2(e.vy,e.vx));g.fillRect(-10,-5,20,10);g.fillStyle="#fff5d8";g.fillRect(1,-2,7,4);g.restore()}
  return Object.freeze({tuning,kinds,level,active,clear,apply,contact,damage,melee,projectile,step,onDodge,stamina,overlay,meter,drawProjectile})
})();
window.AILMENTS=AILMENTS;
drawCat=(f=>k=>{f(k);AILMENTS.overlay(k)})(drawCat);
drawEp=(f=>e=>e.ailment&&AILMENTS.tuning[e.ailment]?AILMENTS.drawProjectile(e):f(e))(drawEp);
drawHUD=(f=>()=>{f();const k=cats[0];if(!STORY.on||state!=="play"||STORY.mode!=="play"||STORY.talk||STORY.card||paused||!k)return;
  let y=113+(typeof TOUCH!="undefined"&&TOUCH.qy||0)+(typeof FROST!=="undefined"&&FROST.level(k)>0?50:0);for(const kind of AILMENTS.kinds)if(AILMENTS.level(k,kind)>0){AILMENTS.meter(k,kind,y);y+=50}})(drawHUD);
stDrink=(f=>spot=>{AILMENTS.clear(cats[0]);return f(spot)})(stDrink);
for(const spot of SPOTS.timber)if(spot.name==="Rest in the leaves"||spot.name==="Rest by the fire"){const act=spot.act;spot.act=()=>{AILMENTS.clear(cats[0]);return act()}}

