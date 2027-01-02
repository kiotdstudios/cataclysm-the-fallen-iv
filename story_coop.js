"use strict";
/* Local, same-screen two-player Story. Only Shadow owns quests, dialogue and saves.
   Guest is session-only; joining never writes a second character into the story save. */
const COOP=(()=>{
  const roster=[0,1,3],tuning=Object.freeze({hpScale:1.5,leash:490,fightLeash:900,reviveRange:70});
  /* Diel 12-31: in a fight (ambush or any awake enemy) the cats may spread much further before Player 2 is pulled back */
  const fighting=()=>!!(typeof AMBUSH!=="undefined"&&AMBUSH)||dogs.some(d=>d&&!d.dead&&!d.nap&&d.hp>0);
  let pending=null,guestMemory=null,previous=new Map(),missing=0,primaryLost=null,primaryMissing=0;
  const active=()=>!!(STORY.on&&state==="play"&&!NET.role&&!window.PG);
  const guest=()=>active()?(cats.find(k=>k.i===1)||null):null;
  const leader=()=>cats[0];
  const primaryPads=()=>STORY.on?pads().filter(p=>"pad"+p.index===STORY.dev):pads();
  const calm=()=>STORY.mode==="play"&&!STORY.talk&&!STORY.card&&!STORY.fadeTo&&STORY.fade<.15;
  const locked=()=>!calm()||!!pending;
  const button=(p,n)=>!!(p?.buttons[n]?.pressed);
  function reset(){pending=null;guestMemory=null;previous.clear();primaryLost=null;primaryMissing=0;for(const p of pads())previous.set("pad"+p.index,{start:button(p,9),ok:button(p,0),back:button(p,1),nx:0});missing=0}
  function stop(k){if(k.sw)endSwing(k);if(k.rush?.rib)k.rush.rib.t=Math.min(k.rush.rib.t,.12);Object.assign(k,{vx:0,vy:0,atk:0,atkBuf:0,dash:0,dashBuf:0,dA:0,rush:null,charging:false,chg:0,hv:0,lk:0,sprint:false})}
  function spot(k){for(const r of [56,36,85,18])for(let i=0;i<8;i++){const a=i*Math.PI/4,x=k.x+Math.cos(a)*r,y=k.y+Math.sin(a)*r*.7;if(stFree(x,y))return [x,y]}return [k.x,k.y]}
  function place(k,near=leader()){const [x,y]=spot(near);stop(k);k.x=x;k.y=y;k.inv=Math.max(k.inv||0,.5)}
  function scale(d,n=guest()?tuning.hpScale:1){
    if(!d||d.dead||!(d.max>0)||d.type==="witch"||d.type==="puppet")return;
    const old=d.coopScale||1;if(old===n)return;
    const hp=Math.max(0,d.hp/d.max),base=d.coopScaledMax===d.max?d.coopBaseMax:d.max/old;d.max=Math.max(1,Math.round(base*n));
    d.coopBaseMax=base;d.coopScaledMax=d.max;d.hp=hp*d.max;d.coopScale=n
  }
  function scaleAll(){for(const d of dogs)scale(d)}
  function attach(dev,ch){
    const s=leader();if(!active()||guest()||!s||s.down||!roster.includes(ch))return false;
    Object.assign(slots[1],{dev,ch,cos:0,ready:true});joined[1]=true;
    const [x,y]=spot(s),k=mkCat(1,x,y);Object.assign(k,{c:ch,cos:0,lv:s.lv,mhp:s.mhp,hp:s.mhp,inv:2,sta:1});
    if(guestMemory){Object.assign(k,{hp:Math.min(k.mhp,guestMemory.hp),down:guestMemory.down,sta:guestMemory.sta,frost:guestMemory.frost,ailments:guestMemory.ailments,rev:0});if(k.down)k.dnT=1}
    cats.push(k);readDev(dev);pending=null;missing=0;scaleAll();SFX.join();ring(x,y,115,PC[ch].glow,.45,5);floatText(x,y-80,PC[ch].n+" joined",PC[ch].glow,true);return true
  }
  function detach(){
    const k=guest();if(!k)return false;
    guestMemory={hp:k.hp,down:k.down,sta:k.sta,frost:k.frost,ailments:k.ailments};
    stop(k);waves=waves.filter(w=>w.o!==k);cats=cats.filter(q=>q!==k);Object.assign(slots[1],{dev:null,ready:false});joined[1]=false;missing=0;scaleAll();return true
  }
  function poll(ps,dt=1/60){
    if(!active()){pending=null;previous.clear();return}
    const s=leader();if(!s)return;
    // Preserve the device that started the campaign. An unplugged primary may fall back to keyboard.
    if(primaryLost&&ps.some(p=>"pad"+p.index===primaryLost)&&slots[1].dev!==primaryLost){STORY.dev=slots[0].dev=primaryLost;primaryLost=null;primaryMissing=0}
    if(STORY.dev?.startsWith("pad")&&!ps.some(p=>"pad"+p.index===STORY.dev)){primaryMissing+=dt;if(primaryMissing>=1){primaryLost=STORY.dev;STORY.dev=slots[0].dev="kb0"}}else primaryMissing=0;
    let g=guest();if(g){if(!ps.some(p=>"pad"+p.index===slots[1].dev)){missing+=dt;if(missing>=1)detach()}else missing=0}
    if(pending&&!ps.some(p=>"pad"+p.index===pending.dev))pending=null;
    for(const p of ps){
      const dev="pad"+p.index,old=previous.get(dev)||{},nx=(p.axes[0]||0)>.55||button(p,15)?1:(p.axes[0]||0)<-.55||button(p,14)?-1:0;
      const now={start:button(p,9),ok:button(p,0),back:button(p,1),nx};previous.set(dev,now);
      const edge=n=>now[n]&&!old[n];
      if(pending){
        if(dev!==pending.dev)continue;
        if(now.nx&&now.nx!==old.nx){pending.pick=(pending.pick+now.nx+roster.length)%roster.length;tone(550,.06,"triangle",.035)}
        if(edge("back")||edge("start")){pending=null;continue}
        if(edge("ok")){attach(dev,roster[pending.pick]);continue}
        continue
      }
      if(!edge("start"))continue;
      if(dev===STORY.dev){togglePause();continue}
      g=guest();
      if(g&&dev===slots[1].dev){detach();continue}
      if(!g&&!paused&&calm()&&STORY.flags.woke&&!s.down&&!(typeof DU!=="undefined"&&DU.step)){pending={dev,pick:0};stop(s);SFX.join()}
    }
    for(const d of previous.keys())if(!ps.some(p=>"pad"+p.index===d))previous.delete(d)
  }
  function read(i){
    const k=guest();if(i!==1||!k)return null;
    const o=readDev(slots[1].dev);
    if(locked()||k.down){if(!k.down){stop(k);k.inv=Math.max(k.inv||0,.2)}for(const n of ACTS)o[n]=o[n+"p"]=false;o.x=o.y=o.ax=o.ay=0;o.run=false}
    return o
  }
  function nearest(d){let best=null,q=Infinity;for(const k of cats){if(k.down)continue;const v=dist(k,d);if(v<q){q=v;best=k}}return best||leader()}
  function constrain(k,x,y){
    if(!guest()||k.i!==1||k.down||locked())return;
    const dx=k.x-x,dy=k.y-y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/8));
    let px=x,py=y;
    for(let i=1;i<=n;i++){const nx=x+dx*i/n,ny=y+dy*i/n;if(stFree(nx,ny)){px=nx;py=ny}else{if(stFree(nx,py))px=nx;else if(stFree(px,ny))py=ny;break}}
    if(px!==k.x||py!==k.y){k.x=px;k.y=py;k.vx*=.5;k.vy*=.5;if(k.rush)stop(k)}
  }
  function follow(){
    const k=guest(),s=leader();if(!k||!s)return;
    k.lv=s.lv; if(k.mhp!==s.mhp){const diff=s.mhp-k.mhp;k.mhp=s.mhp;if(!k.down)k.hp=Math.max(1,Math.min(k.mhp,k.hp+Math.max(0,diff)))}
    /* Diel 12-31: a downed cat stays where it fell (the partner walks over to revive it), and nobody is pulled while Shadow is down */
    if(k.down||s.down)return;
    if(!calm()){if(dist(k,s)>180)place(k);return}
    if(!stFree(k.x,k.y)||dist(k,s)>(fighting()?tuning.fightLeash:tuning.leash)){place(k);floatText(k.x,k.y-68,"Stay together",PC[k.c].glow)}
  }
  function rest(){const k=guest();if(k){stop(k);Object.assign(k,{hp:k.mhp,down:false,rev:0,dnT:0,sta:1,tired:false,inv:2});FROST.clear(k);AILMENTS.clear(k);place(k)}
    guestMemory=null}
  function camera(k){const p=guest();if(!p||locked()||STORY.look)return null;const dx=Math.abs(p.x-k.x),dy=Math.abs(p.y-k.y);return{x:(p.x+k.x)/2,y:(p.y+k.y)/2-34,z:Math.min(1.003,W/(dx+450),H/(dy+300))}}
  function hud(){
    if(!active()||!STORY.flags.woke||STORY.talk||STORY.card||STORY.mode!=="play")return;
    const k=guest();
    if(k&&!paused){/* right of the D-pad item bar (dpad_hud.js), same bottom row */const x=262,y=H-(TOUCH.on?335:108),L=hudPlateLayout(k),w=238+L.extra;g.save();nine("panel",x,y,w,85,1.25);face(k.c,0,x+35,y+41,58,PC[k.c].col);txt("P2 · "+PC[k.c].n,x+70,y+24,17,PC[k.c].glow,"left");
      for(let i=0;i<L.hearts;i++){const hx=x+82+i*27,hy=y+44;if(k.hp-i>=1){icon("heart",hx,hy,23);continue}icon("hollow",hx,hy,23);if(k.hp>i){g.save();g.beginPath();g.rect(hx-23,hy-23,23,46);g.clip();icon("heart",hx,hy,23);g.restore()}}
      stamBar(x+70,y+62,144+L.staminaExtra,14,k.sta??1,k.sta??1,k.tired,1,k.sprint,L.spinCost);g.restore();
      let sy=y-50;if(FROST.level(k)>0){FROST.meter(k,x,sy);sy-=50}for(const kind of AILMENTS.kinds)if(AILMENTS.level(k,kind)>0){AILMENTS.meter(k,kind,sy,x);sy-=50}
      if(k.down||leader().down){const d=k.down?k:leader();const [sx,sy]=stScreen(d.x,d.y-76);txt("Stay close to revive "+Math.ceil(Math.max(0,2-d.rev))+"s",clamp(sx,160,W-160),clamp(sy,140,H-80),17,"#ffd1dc")}
    }
    if(!pending&&!paused&&!AMBUSH&&(k||pads().some(p=>"pad"+p.index!==STORY.dev)))txt("P2 · "+padNames()[0]+(k?" to leave":" to join"),W/2,H-22,17,"#e6d7be");
    if(pending){g.save();g.fillStyle="#080611b8";g.fillRect(0,0,W,H);nine("panel",W/2-300,H/2-154,600,308,2);txt("PLAYER 2 — SELECT YOUR CAT",W/2,H/2-105,30,"#ffd98a");
      for(let i=0;i<roster.length;i++){const ch=roster[i],x=W/2+(i-1)*170,y=H/2-10;g.globalAlpha=i===pending.pick?1:.55;face(ch,0,x,y,120,PC[ch].col);txt(PC[ch].n,x,y+86,23,PC[ch].glow);if(i===pending.pick){g.strokeStyle="#ffd98a";g.lineWidth=3;g.strokeRect(x-70,y-70,140,168)}}g.globalAlpha=1;txt("Left / Right   ·   "+pb("ok")+" Join   ·   "+pb("bk")+" Cancel",W/2,H/2+128,20,"#fff4e0");g.restore()}
  }
  return {tuning,active,guest,primaryPads,locked,selecting:()=>!!pending,reset,poll,attach,detach,read,nearest,scale,scaleAll,stop,place,constrain,follow,rest,camera,hud};
})();
window.COOP=COOP;
// Reposition guest on room load; seamless rebases restore their world coordinates separately.
startStory=(f=>w=>{COOP.reset();return f(w)})(startStory);
endStory=(f=>()=>{COOP.reset();return f()})(endStory);
stRoom=(f=>(r,at)=>{const v=f(r,at),k=COOP.guest();if(k)COOP.place(k);return v})(stRoom);
ambPlace=(f=>p=>{const v=f(p);if(COOP.active())COOP.scaleAll();return v})(ambPlace);
ambWake=(f=>(id,d)=>{const was=d?.nap,v=f(id,d);if(was&&d?.elite&&COOP.guest()){d.coopScale=1;delete d.coopScaledMax;COOP.scale(d)}return v})(ambWake);
stStep=(f=>dt=>{const old=STORY.mode;f(dt);if(COOP.active()){if((old==="drink"||old==="nest")&&STORY.mode==="play")COOP.rest();COOP.follow()}})(stStep);
for(const spot of SPOTS.timber)if(spot.name==="Rest by the fire"){const act=spot.act;spot.act=()=>{const v=act();if(STORY.fadeTo){const done=STORY.fadeTo;STORY.fadeTo=()=>{done();COOP.rest()}}return v}}
drawHUD=(f=>()=>{f();COOP.hud()})(drawHUD);
