"use strict";
/* HEALTH, and how the story teaches it. Shadow wakes with one heart left. The last heart pounds and the edges of the screen glow red when the next hit would drop him;
   his first meal lies on the stairs just past the village gate, before any fight. Food always carries a small heart, brighter when somebody needs it. */
const HP={tip:null,t:0,beat:0,food:null};
const hpTip=(a,b,ic)=>{HP.tip={a,b,ic};HP.t=0};
/* the village title card has that corner of the screen first */
const hpWait=()=>STORY.talk||(STORY.title!=null&&STORY.room=="village");
const hpLow=()=>{if(state!="play"||NET.role)return null;const k=cats.length==1?cats[0]:null;return k&&!k.down&&k.hp==1&&k.mhp>1?k:null};
startStory=(f=>w=>{const r=f(w);if(r){cats[0].hp=1;HP.tip=null;HP.food=null}return r})(startStory);
/* the meal on the stairs: waits as long as it has to, and slides to him when he comes near, so nobody can walk past it */
stRoom=(f=>(r,at)=>{f(r,at);HP.food=null;if(r=="stair"&&!STORY.flags.fed){HP.food=Object.assign(mkDrop(SX+272,SY+296,"fish"),{x:SX+272,y:SY+296,life:1e6});drops.push(HP.food)}})(stRoom);
collect=(f=>(k,p)=>{const h=k.hp;f(k,p);if(!STORY.on||p.t!="fish")return;if(p===HP.food){STORY.flags.fed=1;HP.food=null;ring(k.x,k.y,120,"#ff8fa3",.6,6);tone(523,.18,"triangle",.05);tone(659,.3,"triangle",.05,60);hpTip("Food fills one heart","Running low? Look for the pink glow.","fish")}})(collect);
stLead=(f=>()=>HP.food?[HP.food.x-SX,HP.food.y-SY-96]:f())(stLead);
update=(f=>dt=>{f(dt);if(state!="play")return;const F=HP.food,k=cats[0];if(!hpWait())HP.t+=dt;if(HP.tip&&HP.t>7)HP.tip=null;
  if(F&&k&&STORY.mode=="play"){const q=dist(F,k);if(q<125&&q>1){const v=Math.min(q,(140+(125-q)*4)*dt);F.pull=1;F.x+=(k.x-F.x)/q*v;F.y+=(k.y-F.y)/q*v}}
  /* the heartbeat is only heard when something is there to land that hit */
  if(hpLow()&&(STORY.on?AMBUSH:dogs.length)&&!paused){HP.beat-=dt;if(HP.beat<=0){HP.beat=.95;tone(62,.13,"sine",.13,-18);setTimeout(()=>tone(54,.16,"sine",.1,-16),190)}}else HP.beat=.3})(update);
let HPV=null;function hpEdge(){if(HPV)return HPV;const[k,c]=mkc(320,180),r=c.createRadialGradient(160,90,70,160,90,186);r.addColorStop(0,"rgba(190,16,44,0)");r.addColorStop(.55,"rgba(190,16,44,.16)");r.addColorStop(1,"rgba(170,8,34,.8)");c.fillStyle=r;c.fillRect(0,0,320,180);return HPV=k}
drawHUD=(f=>()=>{const k=hpLow();if(k&&!(STORY.on&&(STORY.card||STORY.mode=="intro"||STORY.mode=="wake"))){const b=Math.pow(Math.max(0,Math.sin(UI.rt*6.6)),3),hot=STORY.on?AMBUSH:dogs.length;g.save();g.globalAlpha=hot?.4+.35*b:.07+.07*b;g.imageSmoothingEnabled=true;g.drawImage(hpEdge(),0,0,W,H);g.restore()}
  f();const T=HP.tip;if(!T||!STORY.on||hpWait()||STORY.card||STORY.mode=="wake")return;
  const e=back(clamp(HP.t/.35,0,1),1.2)*clamp((7-HP.t)*4,0,1);g.save();g.font=17*BZ+"px "+BODY;const w=g.measureText(T.b).width;g.font=21*BZ+"px "+BODY;const w2=Math.max(w,g.measureText(T.a).width)+96;g.globalAlpha=clamp(e,0,1);g.translate(-(1-e)*60,0);nine("panel",20,122,w2,78,1.4);
  const z=1+Math.max(0,Math.sin(UI.rt*9))*.2;icon(T.ic,56,161,42*z);txt(T.a,86,154,21,"#ffd98a","left");txt(T.b,86,180,17,"#fff4e0","left");
  g.fillStyle="#ffd98a";const y=112+Math.sin(UI.rt*6)*4;g.beginPath();g.moveTo(136,y-12);g.lineTo(124,y+4);g.lineTo(148,y+4);g.fill();g.restore()})(drawHUD);
/* food wears a heart, so it reads as health at a glance */
drawDrop=(f=>p=>{f(p);if(p.t!="fish"||(p.life<3&&Math.floor(time*10)%2))return;const need=cats.some(k=>!k.down&&k.hp<k.mhp),low=cats.some(k=>!k.down&&k.hp==1),y=p.y-14+Math.sin(p.bob)*4;if(low)glow(p.x,y,86,"#ff5a7a",.35+.25*Math.sin(time*6));if(need)icon("heart",p.x+20,y-24,low?26+Math.max(0,Math.sin(time*9))*6:22)})(drawDrop);
