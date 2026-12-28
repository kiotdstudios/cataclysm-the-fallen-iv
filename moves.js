"use strict";
/* UPGRADE PICKS between Swarm waves, the PERFECT DODGE, and the LAUNCHER with its air juggle.
   Loads after story.js and wraps the game's own steps. Upgrades last for one run and live on the cat as k.bo = {id: level}. */

/* ---------- upgrades ---------- */
const BOONS={
  reach:{n:"Long Blade",ic:"giant",col:"#c9a0ff",max:3,d:"Your slashes reach further."},
  edge:{n:"Sharp Edge",ic:"katanas",col:"#ffd98a",max:2,d:"Heavy hits, spins and the third slash of a combo hit harder."},
  fire:{n:"Fire Dash",ic:"fire",col:"#ff8a3c",max:3,d:"Dodging leaves burning floor behind you."},
  ember:{n:"Ember Claws",ic:"bomb",col:"#ff5a4a",max:3,d:"Some of your hits set demons on fire."},
  frost:{n:"Frost Paws",ic:"ice",col:"#8fe6ff",max:3,d:"Some of your hits freeze a demon on the spot."},
  storm:{n:"Storm Whiskers",ic:"shock",col:"#7fe6ff",max:3,d:"Every few hits, lightning jumps to demons nearby."},
  echo:{n:"Echo Slash",ic:"triple",col:"#ffd24a",max:2,d:"The third slash of a combo sends out a flying cut."},
  leech:{n:"Nine Lives",ic:"vamp",col:"#ff7fa8",max:3,d:"Beating enough demons gives you back a heart."},
  heart:{n:"Big Heart",ic:"heart",col:"#ff6b81",max:3,d:"One more heart for the rest of the run."},
  ward:{n:"Paper Ward",ic:"shield",col:"#7fb7ff",max:1,d:"Start every wave with a shield that blocks one hit."},
  quick:{n:"Quick Paws",ic:"bounce",col:"#6dff9a",max:3,d:"Walk and run faster."},
  breath:{n:"Deep Breath",ic:"scroll",col:"#bfe8ff",max:2,d:"Stamina fills faster and spinning costs less."},
  counter:{n:"Moon Counter",ic:"time",col:"#b9a4ff",max:2,d:"A perfect dodge blasts every demon around you."},
  high:{n:"High Flyer",ic:"trophy",col:"#ffb0e0",max:2,d:"Hits on a demon in the air do more damage."},
  luck:{n:"Lucky Bell",ic:"lucky",col:"#8df0a0",max:2,d:"Beaten demons often drop an extra coin."}};
const SNACK={fish:{n:"Grilled Fish",ic:"fish",col:"#ff8fa3",d:"Fills all your hearts right now."},purse:{n:"Fat Purse",ic:"coin",col:"#ffe27a",d:"Fifteen coins right now."}};
const bo=(k,id)=>(k.bo&&k.bo[id])||0,boonOf=id=>BOONS[id]||SNACK[id];
const PICK={on:false,wave:0,t:0,end:0,lim:0,c:[],raw:{},hits:[],at:0};
const PICKLIM=25;/* seconds to choose when friends are waiting */
function offer(k){const L=Object.keys(BOONS).filter(id=>bo(k,id)<BOONS[id].max&&!(id=="heart"&&k.mhp>=MAXHP)),o=[];
  while(o.length<3&&L.length)o.push(L.splice(Math.floor(Math.random()*L.length),1)[0]);for(const s of["fish","purse"])if(o.length<3)o.push(s);return o}
function pickOpen(){PICK.on=true;PICK.wave=wave;PICK.t=PICK.end=0;PICK.lim=NET.role=="host"&&cats.length>1?PICKLIM:0;PICK.c=cats.map(k=>({i:k.i,o:offer(k),s:1,d:0}));for(const k of cats){k.vx=k.vy=0;k.charging=false;k.hv=0;k.lk=0;k.sprint=false}tone(523,.14,"triangle",.05);tone(784,.3,"triangle",.045)}
function pickTake(e){if(e.d)return;e.d=1;const k=cats.find(z=>z.i==e.i),id=e.o[e.s],b=boonOf(id);if(!k)return;
  if(BOONS[id])k.bo=Object.assign({},k.bo,{[id]:bo(k,id)+1});if(id=="heart"&&k.mhp<MAXHP){k.mhp++;if(!k.down)k.hp++}if(id=="fish"&&!k.down)k.hp=k.mhp;if(id=="purse"){runCoins+=15;bank(15)}if(id=="ward")k.shield=true;
  SFX.perfect();ring(k.x,k.y,170,b.col,.5,8);pulse(k.x,k.y,360,b.col,.35);burst(k.x,k.y-24,b.col,20,230,{glow:true,life:.6,shape:"star"});floatText(k.x,k.y-74,b.n+"!",b.col,true)}
/* called while the floor is clear. True keeps the next wave waiting. */
function pickHold(dt){if(wave<1||STORY.on)return false;
  if(!PICK.on){if(PICK.wave==wave)return false;if(breakT>1.7)return false;pickOpen();return true}
  PICK.t+=dt;for(const k of cats)if(!PICK.c.some(e=>e.i==k.i))PICK.c.push({i:k.i,o:offer(k),s:1,d:0});PICK.c=PICK.c.filter(e=>cats.some(k=>k.i==e.i));
  for(const e of PICK.c){const o=PICK.raw[e.i];if(e.d||!o)continue;if(o.nxp){e.s=(e.s+o.nxp+3)%3;tone(620+e.s*90,.05,"triangle",.045)}
    /* a short wait, so the last swing of the fight does not pick a card */
    if((o.okp||o.tp)&&PICK.t>.6)pickTake(e);else if(PICK.lim&&PICK.t>PICK.lim)pickTake(e)}
  if(PICK.c.every(e=>e.d)&&(PICK.end+=dt)>.7){PICK.on=false;breakT=.7;return false}return true}
/* whoever is choosing is not also running about */
readPlayer=(f=>i=>{const o=f(i);if(!PICK.on||STORY.on)return o;PICK.raw[i]=Object.assign({},o);for(const n of ACTS)o[n]=o[n+"p"]=false;o.x=o.y=o.ax=o.ay=0;o.run=false;return o})(readPlayer);
newGame=(f=>()=>{Object.assign(PICK,{on:false,wave:0,c:[],raw:{}});f()})(newGame);toMenu=(f=>()=>{PICK.on=false;f()})(toMenu);
nextWave=(f=>()=>{f();for(const k of cats)if(bo(k,"ward")&&!k.shield){k.shield=true;ring(k.x,k.y,80,"#7fb7ff",.4,5)}})(nextWave);
dropCoins=(f=>(d,by)=>{f(d,by);if(by&&d.type!="puppet"&&Math.random()<.35*bo(by,"luck"))drops.push(mkCoin(d.x,d.y,1))})(dropCoins);
/* picking with the mouse or a finger; a friend's screen asks the host */
function pickAt(ev){const r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*W,y=(ev.clientY-r.top)/r.height*H;return PICK.hits.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)}
function pickSet(h,go){const e=PICK.c.find(z=>z.i==h.i);if(!e||e.d)return;if(NET.role=="client"){e.s=h.n;try{NET.conn.send(JSON.stringify({pick:[h.i,h.n,go?1:0]}))}catch(x){}return}if(e.s!=h.n){e.s=h.n;tone(620+h.n*90,.05,"triangle",.045)}if(go&&PICK.t>.35)pickTake(e)}
const picking=()=>PICK.on&&state=="play"&&!paused&&!NET.panel;
addEventListener("pointermove",ev=>{if(!picking()||ev.pointerType=="touch")return;const h=pickAt(ev);if(h){const e=PICK.c.find(z=>z.i==h.i);if(e&&e.s!=h.n)pickSet(h,false)}});
addEventListener("pointerdown",ev=>{if(!picking()||ev.target!==c)return;const h=pickAt(ev);if(h)pickSet(h,true);ev.preventDefault()},true);
addEventListener("mousedown",ev=>{if(picking()&&ev.target===c){ev.stopImmediatePropagation();ev.preventDefault()}},true);
/* online: the choices travel with everything else */
pack=(f=>()=>{const s=f();if(PICK.on&&state!="menu")s.pk=[n2(PICK.t),PICK.lim,PICK.c.map(e=>[e.i,e.o,e.s,e.d])];return s})(pack);
clientWorld=(f=>d=>{f(d);const p=state=="play"&&NET.now&&NET.now.pk;if(p&&!PICK.on)PICK.at=UI.rt;PICK.on=!!p;if(p){PICK.t=p[0];PICK.lim=p[1];PICK.c=p[2].map(a=>({i:a[0],o:a[1],s:a[2],d:a[3]}))}})(clientWorld);
function gotPick(pid,a){if(!Array.isArray(a)||!PICK.on)return;const q=slots[a[0]|0],n=a[1]|0;if(!q||!isNet(q.dev)||devPid(q.dev)!=pid||n<0||n>2)return;pickSet({i:a[0]|0,n},!!a[2])}

/* ---------- the cards ---------- */
function wrapTxt(s,w,sz){g.font=sz*BZ+"px "+BODY;const o=[];let l="";for(const q of s.split(" ")){if(g.measureText(l+q).width>w&&l){o.push(l.trim());l=""}l+=q+" "}o.push(l.trim());return o}
function drawPick(){PICK.hits=[];if(!PICK.on||state!="play")return;const mine=PICK.c.filter(e=>{const k=cats.find(z=>z.i==e.i);return k&&mineCat(k)}),T=PICK.t,n=mine.length,a=clamp(T*4,0,1)*(PICK.end?clamp(1-(PICK.end-.45)*4,0,1):1);
  g.save();g.globalAlpha=a;const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,"#0a061040");v.addColorStop(.3,"#0a0610d8");v.addColorStop(.8,"#0a0610d8");v.addColorStop(1,"#0a061060");g.fillStyle=v;g.fillRect(0,0,W,H);
  const top=n>2?122:n>1?140:176;big(n>1?"Pick your upgrades":"Pick an upgrade",W/2,top,n>2?40:52);
  if(!n)txt("Your friends are choosing",W/2,H/2,26,"#ffe6b0");
  const Z=n<2?1:n==2?.76:.66,cw=250,ch=310,gap=22,sp=cw*3+gap*2;
  mine.forEach((e,j)=>{const k=cats.find(z=>z.i==e.i),cx=n<2?W/2:n==2?W/2+(j?1:-1)*318:W/2+(j%2?1:-1)*300,cy=n<2?374:n==2?390:250+Math.floor(j/2)*236,cs=n>2?.68:1;
    if(n>1)face(k.c,k.cos,cx-sp*Z/2+8,cy-ch*Z*cs/2-6,52,PC[k.c].col);
    e.o.forEach((id,i)=>{const b=boonOf(id),lv=bo(k,id),on=e.s==i,u=back((T-.08-i*.09)/.42,1.5);if(T<.08+i*.09)return;const took=e.d&&on,x=cx+(i-1)*(cw+gap)*Z,h=ch*cs,s=Z*(1+spr("pk"+e.i+i,on?.05:0)),dimd=e.d&&!on?.25:on?1:.7;
      g.save();g.globalAlpha=a*dimd;g.translate(x,cy+(1-u)*380-(on?8:0));g.rotate((1-u)*(i-1)*.3);g.scale(s,s);if(on)glow(0,0,240,b.col,took?.9:.42+.1*Math.sin(UI.rt*4));nine("panel",-cw/2,-h/2,cw,h,2);
      const iy=-h/2+(cs<1?52:82);glow(0,iy,64,b.col,.45);icon(b.ic,0,iy,cs<1?60:88,Math.sin(UI.rt*2+i)*.06);
      const ny=iy+(cs<1?50:80);txt(b.n,0,ny,cs<1?25:27,on?"#fff6da":"#e8d6c0");
      if(BOONS[id])for(let q=0;q<b.max;q++){const px=(q-(b.max-1)/2)*20;g.fillStyle="#14080f";g.fillRect(px-7,ny+12,14,14);g.fillStyle=q<lv?b.col:q==lv?(Math.sin(UI.rt*5)>0?"#fff6da":b.col):"#4a3a44";g.fillRect(px-5,ny+14,10,10)}
      const sz=cs<1?19:18;wrapTxt(b.d,cw-44,sz).forEach((l,q)=>txt(l,0,ny+(cs<1?48:54)+q*(cs<1?21:24),sz,"#ffe6c8"));g.restore();
      if(!e.d)PICK.hits.push({x:x-cw*Z/2,y:cy-h*Z/2,w:cw*Z,h:h*Z,i:e.i,n:i})})});
  if(n&&mine.some(e=>!e.d)){const kd=[...new Set(mine.map(e=>devKind(NET.role=="client"?(slots[e.i].dev||"kb0"):slots[e.i].dev)))],L=kd.map(q=>q=="touch"?"Tap a card":q=="pad"?"[Stick]  Choose    "+pb("ok")+"  Take":q=="kb1"?"[\u2190] [\u2192]  Choose    [/]  Take":"[A] [D]  Choose    [E]  Take, or click a card");hintRow(L.join("        "),W/2,n>2?H-20:n>1?596:592,n>1?18:21)}
  else if(n&&PICK.c.some(e=>!e.d))txt("Waiting for your friends",W/2,n>2?H-14:600,22,"#ffe6b0");
  if(PICK.lim&&T>PICK.lim-10&&PICK.c.some(e=>!e.d))txt(String(Math.max(0,Math.ceil(PICK.lim-T))),W/2,n>2?H-44:640,30,"#ff9a7a");
  g.restore()}
/* what you have picked so far, in a small row under your own panel */
function drawBoons(){if(STORY.on)return;cats.forEach((k,idx)=>{const L=k.bo?Object.keys(k.bo).filter(id=>BOONS[id]):[];if(!L.length||UI.playT<1)return;const R=idx%2,B=idx>1,m=R?-1:1,y=B?H-70-104:62+106;g.save();g.globalAlpha=k.down?.4:.95;
  L.forEach((id,i)=>{const x=(R?W-30:30)+m*(i%8)*34,yy=y+(B?-1:1)*Math.floor(i/8)*34;g.fillStyle="#14080fb0";g.fillRect(x-15,yy-15,30,30);icon(BOONS[id].ic,x,yy,26);if(k.bo[id]>1)txt(String(k.bo[id]),x+9,yy+14,13,"#fff6da")});g.restore()})}
drawBanner=(f=>()=>{drawBoons();if(!PICK.on)f();drawPick()})(drawBanner);

/* ---------- the perfect dodge: dodge as a blow is about to land ---------- */
const READ=.27;/* how late counts as the last moment, in seconds */
function inDanger(k){const near=(x,y,r)=>Math.hypot(k.x-x,(k.y-y)/.85)<r;
  for(const d of dogs){if(d.dead||d.spawn>0||d.stun>0||!d.ai)continue;const ai=d.ai,q=dist(k,d);
    if(ai.st=="wind"&&ai.w-ai.t<READ){const r={claw:66,rake:84,iai:78,iai2:78,cleave:100,flash:250,pounce:230,charge:260,phase:260,slam:0,smash:0,rain:0,summon:0,howl:0,blink:0,fan:0}[ai.type];
      if(r==null){if(q<d.r+100)return d}else if(r&&q<d.r+r+16&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),ai.a0))<(r>200?.45:1.2))return d}
    if(ai.st=="act"&&Math.hypot(d.vx,d.vy)>300&&!(ai.hit&&ai.hit.has(k))&&q<175&&(d.vx*(k.x-d.x)+d.vy*(k.y-d.y))>q*180)return d}
  for(const z of zones)if(!z.done&&!z.cancel&&z.t<READ&&near(z.x,z.y,z.r+8))return z;
  for(const w of shocks)if(!w.hit.has(k)){const e=Math.hypot(k.x-w.x,(k.y-w.y)/.8)-w.r;if(e>-10&&e<95)return w}
  for(const e of eps){const dx=k.x-e.x,dy=k.y-e.y-14,q=Math.hypot(dx,dy);if(q<115&&(e.vx*dx+e.vy*dy)>q*80)return e}
  return null}
function perfect(k,o){const col=PC[k.c].glow;k.inv=Math.max(k.inv,.55);k.ctr=2;k.dashCd=Math.min(k.dashCd,.3);chrono=Math.max(chrono,1.5);slow=Math.max(slow,.16);score+=25;
  k.sta=Math.min(1,(k.sta==null?1:k.sta)+.25);if(k.sta>.35)k.tired=false;
  SFX.perfect();tone(300,.5,"sine",.06,-210);ring(k.x,k.y,230,"#dfe8ff",.5,9);ring(k.x,k.y,130,col,.4,6);pulse(k.x,k.y,620,"#b9c8ff",.5);burst(k.x,k.y-20,"#e8f0ff",18,300,{glow:true,life:.5,shape:"star"});floatText(k.x,k.y-78,"PERFECT!","#dfe8ff",true);addShake(3);
  const c=bo(k,"counter");if(c){ring(k.x,k.y,190+c*30,"#b9a4ff",.45,12);fxSpr(6,k.x,k.y-30,230,.5,{grow:.6});for(const d of dogs.slice())if(!d.dead&&d.spawn<=0&&dist(k,d)<180+c*30){const q=dist(k,d)||1;dmgDog(d,1+c,k,(d.x-k.x)/q*520,(d.y-k.y)/q*520,"sword");d.stun=Math.max(d.stun,.7)}}}
dashCat=(f=>(k,inp)=>{const was=k.dash,threat=NET.role!="client"&&!k.down&&k.dashCd<=0&&k.inv<=0?inDanger(k):null;f(k,inp);if(threat&&k.dash>was)perfect(k,threat)})(dashCat);

/* ---------- the launcher: Heavy straight after a light slash knocks a demon into the air, and more hits keep it there ---------- */
const FLIES=new Set(["pup","dog","ghost","ronin","puppet"]),AIRMAX=7;
slashHit=(f=>(k,d,s)=>{if(NET.role=="client"||d.dead)return f(k,d,s);const own=!s.src;
  if(k.ctr>0&&own){k.ctr=0;s.dmg+=2;ring(d.x,d.y-14,90,"#dfe8ff",.3,6);floatText(d.x,d.y-d.r*2.6-(d.z||0),"COUNTER!","#dfe8ff",true)}
  let up=false;
  if(d.air&&own){d.jg=(d.jg||0)+1;s.dmg+=bo(k,"high");s.kb*=.12;d.vz=Math.max(d.vz,300-d.jg*16);k.hop=.34;tone(520+d.jg*85,.09,"triangle",.05,160);if(d.jg>1){floatText(d.x,d.y-d.z-d.r*2.2,d.jg+" IN THE AIR!","#ffb0e0",d.jg>3);score+=d.jg*5}}
  else if(own&&k.upp&&k.atk>0&&d.spawn<=0){if(FLIES.has(d.type)){up=true;s.dmg=1;s.kb=70}else{s.kb*=1.4;if(d.type!="boss")d.stun=Math.max(d.stun,.45)}}
  if(up){d.air=1;d.jg=0;d.vz=470;d.z=Math.max(d.z||0,6);d.stun=.3;if(d.ai)aiReset(d,1)}
  f(k,d,s);
  if(up&&!d.dead){d.vx*=.25;d.vy*=.25;k.hop=.3;SFX.rush();ring(d.x,d.y+8,96,"#fff6da",.35,7);gust(d.x,d.y-40,170,0,-420);for(let i=0;i<14;i++)P({x:d.x+rnd(-16,16),y:d.y+rnd(-20,8),vx:rnd(-50,50),vy:rnd(-520,-180),life:rnd(.25,.5),size:rnd(3,6),col:pick(["#fff","#ffe6b0",PC[k.c].glow]),glow:true});if(!k.lnc||k.lnc<time){k.lnc=time+.4;floatText(d.x,d.y-96,"LAUNCH!","#fff2b0",true)}}
  if(!own||d.dead)return;const e=bo(k,"ember"),fr=bo(k,"frost"),st=bo(k,"storm");
  if(e&&Math.random()<.18*e)d.fire=Math.max(d.fire||0,2.2);
  if(fr&&Math.random()<.11*fr){d.cold=2.2;d.stun=Math.max(d.stun,d.type=="boss"?.25:1.1);burst(d.x,d.y-14,"#d8f6ff",10,190,{glow:true,life:.5});ring(d.x,d.y,54,"#8fe6ff",.3,5)}
  if(st&&(k.stn=(k.stn||0)+1)%(6-st)==0){let from=d,n=0;const used=new Set([d]);while(n<1+st){let b=null,bd=230;for(const o of dogs){if(used.has(o)||o.dead||o.spawn>0)continue;const q=dist(from,o);if(q<bd){bd=q;b=o}}if(!b)break;used.add(b);mkBolt({x:from.x,y:from.y-14-(from.z||0)},{x:b.x,y:b.y-14},"#9ff0ff",6,.28,2);dmgDog(b,1,k,0,0,"shock");from=b;n++}if(n)SFX.zap()}})(slashHit);
/* a demon beaten in the air stays up while the cat keeps hitting it, and only then comes down for good */
dmgDog=(f=>(d,n,by,kx,ky,src)=>{if(d.dead)return;
  if(d.air&&d.hp-n<=0&&src!="slam"&&(d.jg||0)<AIRMAX){d.doom=by||d.doom||null;d.doomed=1;f(d,Math.max(0,d.hp-.01),by,kx,ky,src);return}
  f(d,n,by,kx,ky,src);if(d.dead&&by){const l=bo(by,"leech");if(l&&(by.lc=(by.lc||0)+1)>=18-l*4){by.lc=0;if(!by.down&&by.hp<by.mhp){by.hp++;floatText(by.x,by.y-60,"+1 HEART","#ff6b81",true);ring(by.x,by.y,90,"#ff7fa8",.4,6);SFX.pick()}}}})(dmgDog);
function airLand(d){d.z=0;d.air=0;d.stun=Math.max(d.stun,.5);const by=d.doom||null,n=d.jg||0;ring(d.x,d.y+6,60+n*12,"#ffe6b0",.3,6);burst(d.x,d.y+8,"#e8d6aa",12,220,{life:.4,size:6});addShake(3+n*.6);noise(.12,.07,420);tone(90,.12,"sine",.08,-40);
  if(n>1)for(const o of dogs)if(o!==d&&!o.dead&&!o.air&&o.spawn<=0&&dist(o,d)<70+n*10){const q=dist(o,d)||1;dmgDog(o,1,by,(o.x-d.x)/q*380,(o.y-d.y)/q*380,"bomb")}
  if(d.doomed){if(by&&n>2)for(let i=0;i<Math.min(3,n-2);i++)drops.push(mkCoin(d.x,d.y,1));dmgDog(d,99,by,rnd(-60,60),-60,"slam")}}
updateFoes=(f=>dt=>{for(const d of dogs.slice()){if(d.dead)continue;
    if(d.air){d.vz-=(1050+(d.jg||0)*70)*dt;d.z+=d.vz*dt;d.stun=Math.max(d.stun,.12);d.vx*=Math.pow(.05,dt);d.vy*=Math.pow(.05,dt);if(d.z<=0&&d.vz<0||d.jg>=AIRMAX&&d.doomed)airLand(d)}
    else if(d.z>0&&d.stun>0)d.z=Math.max(0,d.z-420*dt)}
  for(const k of cats){k.ctr=Math.max(0,(k.ctr||0)-dt);k.hop=Math.max(0,(k.hop||0)-dt);const up=k.hop>0&&!k.down?34:0;k.z=(k.z||0)+(up-(k.z||0))*(1-Math.exp(-dt*(up?20:11)));if(k.z<.4)k.z=0;
    const fl=bo(k,"fire");if(fl&&k.dash>0){k.fdT=(k.fdT||0)-dt;if(k.fdT<=0){k.fdT=.045;fires.push({x:k.x,y:k.y+6,t:.9+fl*.5,m:.9+fl*.5,r:18+fl*4})}}}
  f(dt)})(updateFoes);
/* the third slash's flying cut */
startSlash=(f=>(k,kind="")=>{f(k,kind);const e=bo(k,"echo");if(e&&k.atkN==2&&kind!="s"&&NET.role!="client")fireWaves(k,k.atkA,null,e,760,.42+.12*e)})(startSlash);
/* a cat striking upwards leaves the floor for a moment; its shadow stays behind */
let lift=0;shadow=(f=>(x,y,r,a)=>f(x,y+lift,Math.max(5,r),a))(shadow);
drawCat=(f=>k=>{const z=k.down?0:k.z||0;if(k.ctr>0&&!k.down)glow(k.x,k.y-24,64,"#cfd8ff",.35+.2*Math.sin(time*16));if(z<.5)return f(k);const y=k.y;lift=z;k.y=y-z;try{f(k)}finally{k.y=y;lift=0}})(drawCat);
