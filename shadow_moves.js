"use strict";
/* SHADOW'S MOVES: the Wukong layout.
   Cross jumps. Circle dodges. R2 + Triangle is the Moon Rush, the first thing Shadow learns: the first moon shard back teaches it.
   Hold to charge, let go to cut, and then the moon rests before it will answer again. The rush leaves a new trail: a ribbon of light,
   crescents shed along the way, and a moment later the whole line cuts a second time.
   D-pad left and right switch stance once there is more than one. Beating Iron Maw teaches the Flame stance, and Mochi's Tiger Blaze (R2 + Square). */
const SM={cd:7,jv:560,gr:1650,trails:[],ping:{}};
/* ---------- what he knows ---------- */
function rushKnown(k){if(!k)return false;if(!STORY.on)return k.lv>=2;const F=STORY.flags;return!!(F.whole||F.moonrush||ELITES.some(id=>F["frag_"+id]))}
const STANCES={moon:{n:"MOON STANCE",col:"#b57cff",gl:"#d9b8ff",sub:"Balanced. The Moon Rush rests 7s."},flame:{n:"FLAME STANCE",col:"#ff6b00",gl:"#ffb070",sub:"Heavy cuts and finishers hit harder and set demons alight. Slower dodge, longer rest."}};
function stOpen(){if(!STORY.on)return["moon"];const F=STORY.flags,L=["moon"];if(F.st_flame)L.push("flame");return L}
const stOf=k=>STORY.on&&k===cats[0]&&stOpen().includes(k.stn)?k.stn:"moon",flameOn=k=>stOf(k)=="flame";
stanceLive=()=>STORY.on&&state=="play"&&!paused&&STORY.mode=="play"&&!STORY.talk&&!STORY.card&&!(typeof PICK!=="undefined"&&PICK.on)&&!(typeof SHOP!=="undefined"&&SHOP.open)&&stOpen().length>1;
function rushRest(k){return SM.cd*(flameOn(k)?1.4:1)}
/* ---------- R2 + Triangle. Without R2, Triangle is only ever the heavy cut. A co-op pad from the old build (no R2 sent) keeps hold-to-charge. ---------- */
const heavy0=heavyStep;
heavyStep=function(k,inp,dt){
  if(inp.m===undefined)return heavy0(k,inp,dt);
  k.mrBuf=Math.max(0,(k.mrBuf||0)-dt);
  if(inp.hp&&(k.jz||0)>0&&!inp.m){plunge(k);return false}
  if(inp.hp&&inp.m&&rushKnown(k)){
    if((k.rcd||0)>0){restNote(k);return false}
    if(k.atk>0||k.dash>0||k.rush||(k.jz||0)>0){k.mrBuf=.3;return false}
    castRush(k);return false}
  if(k.mrBuf>0&&inp.h&&inp.m&&k.atk<=0&&k.dash<=0&&!k.rush&&!k.charging&&!((k.rcd||0)>0)&&!((k.jz||0)>0)){k.mrBuf=0;castRush(k);return false}
  if(inp.hp){k.hv=0;return swingAsk(k,"h")}
  return false};
function castRush(k){if(NET.role=="client")return;k.charging=true;k.chg=0;k.mrCast=1;k.mrC=0;k.hv=0;SFX.charge();ring(k.x,k.y,70,stCol(k).gl,.25,4)}
function restNote(k){if(time-(k.rnT||-9)<.7)return;k.rnT=time;floatText(k.x,k.y-70,"MOON RESTING "+Math.ceil(k.rcd)+"s","#9fb0d8");tone(180,.12,"triangle",.04,-40)}
const stCol=k=>STANCES[stOf(k)];
startRush=(f=>(k,ch)=>{/* once the stone is whole, the rush charges past the first tier */if(k.mrCast&&STORY.on&&STORY.flags.whole)ch=Math.max(ch,Math.min(.98,k.mrC||0));f(k,ch);k.mrCast=0;k.rcd=rushRest(k);const r=k.rush;if(!r)return;const S=stCol(k),fl=flameOn(k);if(fl)r.rib.st=0;r.rib.w*=.42;
  const C=fl?{a:"#ff6b00",b:"#ffd27a",c:"#fff3d0"}:k.c==2?{a:"#7c46f0",b:"#b98bff",c:"#f2f8ff"}:{a:PC[k.c].col,b:PC[k.c].glow,c:"#ffffff"};
  if(fl){const c=callouts[callouts.length-1],tier=r.ch<.5?0:r.ch<.99?1:2;if(c){c.s=["Ember Rush","Wildfire Rush","Inferno Rush"][tier];c.sub="FLAME STYLE";c.col="#ff8a1f"}}
  SM.trails.push({k,C,fl,pts:[{x:k.x,y:k.y-16,t:0}],cr:[],t:0,live:true,end:0,echo:0,dist:0,ch})})(startRush);
/* ---------- the jump ---------- */
function canJump(k){return!k.down&&!((k.jz||0)>0)&&k.atk<=0&&!k.rush&&!k.charging&&k.dash<=0&&!(k.hurt>0)&&!((k.z||0)>4)}
function jump(k){k.jz=.1;k.jv=SM.jv;k.jmp=1;k.airN=0;k.plg=0;k.sq=.72;k.sqv=-3;tone(420,.08,"triangle",.045,260);burst(k.x,k.y+8,"#eadfc8",8,130,{life:.35,size:5});gust(k.x,k.y,120,0,-300)}
function plunge(k){if(k.plg||(k.jz||0)<18)return;k.plg=1;k.jv=-1250;k.atk=0;SFX.rush();tone(300,.18,"sawtooth",.04,-180);ring(k.x,k.y-k.jz,50,stCol(k).gl,.2,4)}
function land(k){const hard=k.plg,fl=flameOn(k);k.jz=0;k.jv=0;k.jmp=0;k.z=0;k.plg=0;k.sq=hard?.6:.8;k.sqv=0;
  if(!hard){burst(k.x,k.y+8,"#eadfc8",10,160,{life:.35,size:5});tone(140,.06,"sine",.05,-40);return}
  const S=stCol(k);addShake(7);stop(.05);ring(k.x,k.y+6,120,S.gl,.35,8);ring(k.x,k.y+6,70,"#fff",.2,5);pulse(k.x,k.y,300,S.gl,.3);burst(k.x,k.y+6,"#e8d6aa",18,300,{life:.45,size:7});SFX.boom&&SFX.boom();
  for(let i=0;i<10;i++){const a=i/10*TAU;P({x:k.x+Math.cos(a)*30,y:k.y+6+Math.sin(a)*20,vx:Math.cos(a)*320,vy:Math.sin(a)*200,life:.35,size:rnd(3,6),col:fl?"#ffb070":"#cfe0ff",glow:true})}
  if(fl)for(let i=0;i<6;i++){const a=i/6*TAU;fires.push({x:k.x+Math.cos(a)*56,y:k.y+Math.sin(a)*36,t:1.4,m:1.4,r:20})}
  if(NET.role=="client")return;for(const d of dogs){if(d.dead||d.spawn>0||STORY.on&&apart(k,d))continue;const q=Math.hypot(d.x-k.x,(d.y-k.y)/.8);if(q<110+d.r){const u=q||1;dmgDog(d,2+(fl?1:0),k,(d.x-k.x)/u*420,(d.y-k.y)/u*420,"slam");if(!d.dead){d.stun=Math.max(d.stun||0,.45);if(fl)d.fire=Math.max(d.fire||0,1.6)}}}}
/* in the air he can still cut, and a cut holds him up a moment, twice a jump */
startSlash=(f=>(k,kind="")=>{f(k,kind);if((k.jz||0)>0&&k.atk>0){k.airN=(k.airN||0)+1;if(k.airN<=2)k.jv=Math.max(k.jv,170)}
  if(flameOn(k)){if(k.sw)k.sw.st=0;if(kind=="h"||k.atkN==2)k.atkD+=1;burst(k.x+k.fx*40,k.y-20+k.fy*30,"#ff8a1f",8,220,{glow:true,life:.35})}})(startSlash);
/* high in the air, what sweeps the ground (slams, rings, fire, low shots) passes under him. A dog's bite still reaches. */
hurtCat=(f=>(k,d)=>{if((k.jz||0)>30&&!(d&&d.type))return;if((k.jz||0)>0){k.jv=Math.min(k.jv,0);k.plg=0}return f(k,d)})(hurtCat);
slashHit=(f=>(k,d,s)=>{f(k,d,s);if(flameOn(k)&&!d.dead){d.fire=Math.max(d.fire||0,1.5);burst(d.x,d.y-18,"#ff8a1f",6,180,{glow:true,life:.4})}})(slashHit);
dashCat=(f=>(k,inp)=>{const c0=k.dashCd;f(k,inp);if(flameOn(k)&&k.dashCd>c0)k.dashCd+=.15})(dashCat);
/* Shadow's PixelLab jump (Diel 01-01): frames 0-3 gather, 4-11 are the air, 12 the landing; height comes from jz, so the art stays in place.
   The outfits have no jump art yet, so the dash pose stands in for them: gathered going up, stretched coming down */
catAnim=(f=>k=>{if(!((k.jz||0)>0)||k.atk>0||k.rush||k.down)return f(k);const A=wearAn(k.c,k.cos);if(!A)return f(k);const up=k.jv>0,u=clamp(1-k.jv/SM.jv,0,2)/2;
  if(A.jump){const s=A.jump;return{sh:s,fr:k.plg?s.n-3:at01(s,u,4,s.n-1),fx:k.fx,fy:k.fy}}
  const s=A.dash||A.run;if(!s)return f(k);return{sh:s,fr:k.plg?s.n-1:up?Math.min(s.n-1,1):Math.floor(s.n*.55),fx:k.fx,fy:k.fy}})(catAnim);
/* ---------- stances ---------- */
function setStance(k,id,quiet){k.stn=id;if(STORY.on)STORY.flags.stn=id;const S=STANCES[id];if(quiet)return;k.stT=time;ring(k.x,k.y,130,S.gl,.35,7);pulse(k.x,k.y,260,S.gl,.25);burst(k.x,k.y-24,S.col,18,260,{glow:true,life:.5,shape:"star"});floatText(k.x,k.y-74,S.n,S.gl,true);tone(id=="flame"?330:620,.14,"triangle",.05,id=="flame"?-90:160);tone(id=="flame"?220:930,.2,"sine",.04,80)}
function stanceStep(k,inp){const L=stOpen();if(!stOpen().includes(k.stn))k.stn=STORY.on&&L.includes(STORY.flags.stn)?STORY.flags.stn:"moon";if(L.length<2||k.rush)return;const d=(inp.slp?-1:0)+(inp.srp?1:0);if(!d)return;const i=L.indexOf(k.stn);setStance(k,L[(i+d+L.length)%L.length])}
/* ---------- every frame, after the game has moved ---------- */
update=(f=>dt=>{f(dt);if(state!="play"||paused)return;const F=STORY.flags;
  for(const k of cats){const inp=k.inp||{};
    if(k.tcd>0){k.tcd=Math.max(0,k.tcd-dt);if(!k.tcd&&!k.down&&tigerKnown(k)){ring(k.x,k.y-10,80,"#ff8a1f",.3,4);tone(660,.12,"sine",.04,160);SM.ping.t=time}}
    if(k.rcd>0){k.rcd=Math.max(0,k.rcd-dt);if(!k.rcd&&!k.down&&rushKnown(k)){ring(k.x,k.y-10,80,stCol(k).gl,.3,4);tone(880,.12,"sine",.04,200);SM.ping[k.i]=time}}
    if(k.charging&&k.mrCast){k.mrC=(k.mrC||0)+dt/.7;k.chg=Math.max(k.chg,.21,STORY.on&&F.whole?Math.min(.98,k.mrC):0)}if(!k.charging)k.mrCast=0;
    if(k.down){k.jz=0;k.jmp=0;continue}
    if(inp.jp&&canJump(k))jump(k);
    if((k.jz||0)>0){k.jv-=SM.gr*dt*(k.plg?1.8:k.atk>0?.45:1);k.jz+=k.jv*dt;if(k.jz<=0)land(k);else k.z=k.jz}
    if(k===cats[0])stanceStep(k,inp);
    if(flameOn(k)&&Math.random()<dt*14)P({x:k.x+rnd(-14,14),y:k.y-(k.z||0)+rnd(-10,8),vx:rnd(-20,20),vy:rnd(-90,-40),life:rnd(.3,.6),size:rnd(2,4),col:pick(["#ff8a1f","#ffb070","#ffd27a"]),glow:true})}
  /* the first shard back teaches the rush; Iron Maw beaten teaches the flame */
  if(STORY.on&&STORY.mode=="play"&&!STORY.talk&&!STORY.card&&!STORY.fadeTo&&!AMBUSH&&callouts.length==0){const k=cats[0];
    if(!F.moonrush&&rushKnown(k)){F.moonrush=1;if(!F.whole){callouts.push({s:"MOON RUSH",sub:"Hold "+mrKeys()+" to charge, let go to cut. Then the moon rests.",col:"#d9b8ff",t:3.8,m:3.8,o:0});ring(k.x,k.y,180,"#d9b8ff",.5,6);SFX.perfect()}}
    else if(!F.st_flame&&F.amb_maw){F.st_flame=1;setStance(k,"flame");callouts.push({s:"FLAME STANCE",sub:"Iron Maw's fire is yours. "+stKeys()+" to switch stance.",col:"#ff9a4a",t:4,m:4,o:0});for(let i=0;i<3;i++)rings.push({x:k.x,y:k.y,r:8,max:140+i*60,col:"#ff8a1f",t:.6+i*.15,m:.6+i*.15,w:6});svWrite&&svWrite()}
    else if(!F.tiger&&F.st_flame){F.tiger=1;callouts.push({s:"TIGER BLAZE",sub:"The fire stone's power is Shadow's now. "+tbKeys()+" calls Mochi's spirit.",col:"#ffb070",t:4.2,m:4.2,o:0});ring(k.x,k.y,200,"#ff8a1f",.5,7);SFX.perfect();svWrite&&svWrite()}}
  trailStep(dt);spiritStep(dt)})(update);
const mrKeys=()=>pads().length?pb("m")+" + "+pb("h"):TOUCH.on?"[Moon]":"[X] + [Right click]",tbKeys=()=>pads().length?pb("m")+" + "+pb("t"):TOUCH.on?"[Fire]":"[X] + [Left click]",stKeys=()=>pads().length?"D-pad left and right":TOUCH.on?"The stance button":"[1] and [2]";
/* ---------- the trail ---------- */
function trailStep(dt){for(const T of SM.trails){T.t+=dt;const k=T.k;
  if(T.live){const p=T.pts[T.pts.length-1],x=k.x,y=k.y-16,q=Math.hypot(x-p.x,y-p.y);if(q>3){T.pts.push({x,y,t:T.t});T.dist+=q;
      if(T.dist-(T.lastC||0)>34){T.lastC=T.dist;const a=Math.atan2(y-p.y,x-p.x),sd=T.cr.length%2?1:-1;T.cr.push({x,y,a,sd,t:T.t,r:rnd(12,18)+T.ch*8})}
      if(Math.random()<.9)P({x:x+rnd(-8,8),y:y+rnd(-8,8),vx:rnd(-60,60),vy:rnd(-90,20),life:rnd(.3,.6),size:rnd(2,4),col:pick([T.C.b,T.C.c]),glow:true})}
    if(!k.rush){T.live=false;T.end=T.t}}
  else if(!T.echo&&T.t-T.end>.3){T.echo=T.t;echoCut(T)}}
  SM.trails=SM.trails.filter(T=>T.live||T.t-T.end<1.5)}
/* the moon cuts twice: the whole line flashes and cuts again, and splits apart */
function echoCut(T){const P0=T.pts[0],P1=T.pts[T.pts.length-1],k=T.k;if(!P0||!P1)return;addShake(4);tone(1240,.25,"sine",.05,-600);tone(620,.3,"triangle",.04,-200);
  for(let i=0;i<T.pts.length;i+=2){const p=T.pts[i];const a=Math.atan2(P1.y-P0.y,P1.x-P0.x)+Math.PI/2*(i%4?1:-1);P({x:p.x,y:p.y,vx:Math.cos(a)*rnd(80,240),vy:Math.sin(a)*rnd(80,240),life:rnd(.35,.7),size:rnd(2,4),col:pick([T.C.b,T.C.c]),glow:true,shape:"star"})}
  if(T.fl)for(let i=0;i<T.pts.length;i+=Math.max(1,Math.floor(T.pts.length/7)))fires.push({x:T.pts[i].x,y:T.pts[i].y+16,t:1.6,m:1.6,r:20});
  if(NET.role=="client")return;const hit=new Set();for(let i=1;i<T.pts.length;i++){const a=T.pts[i-1],b=T.pts[i],sx=b.x-a.x,sy=b.y-a.y,sl=sx*sx+sy*sy||1;
    for(const d of dogs){if(d.dead||d.spawn>0||hit.has(d))continue;const u=clamp(((d.x-a.x)*sx+(d.y-16-a.y)*sy)/sl,0,1);if(Math.hypot(d.x-(a.x+sx*u),d.y-16-(a.y+sy*u))<d.r+30){hit.add(d);const q=Math.hypot(sx,sy)||1;dmgDog(d,1,k,-sy/q*260,sx/q*260,"sword");if(T.fl&&!d.dead)d.fire=Math.max(d.fire||0,1.5);cutFx(d.x,d.y,Math.atan2(sy,sx),.6,T.C.b)}}}}
function crescent(x,y,r,a,col,al){g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=al;g.fillStyle=col;g.beginPath();g.arc(0,0,r,-Math.PI/2,Math.PI/2);g.ellipse(0,0,r*.42,r,0,Math.PI/2,-Math.PI/2,true);g.fill();g.restore()}
function drawTrail(T){const N=T.pts.length;if(N<2)return;const life=.55,fade=T.live?1:clamp(1-(T.t-T.end)/1.1,0,1),C=T.C;
  g.save();g.globalCompositeOperation="lighter";g.lineCap="round";g.lineJoin="round";
  /* the soft wake */
  g.strokeStyle=C.a;g.globalAlpha=.22*fade;g.lineWidth=58+T.ch*30;g.beginPath();T.pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();
  /* the ribbon: it breathes along its length and is eaten from the tail */
  const side=(i,w)=>{const a=T.pts[Math.max(0,i-1)],b=T.pts[Math.min(N-1,i+1)],q=Math.hypot(b.x-a.x,b.y-a.y)||1;return[-(b.y-a.y)/q*w,(b.x-a.x)/q*w]};
  for(const[W0,col,al]of[[22+T.ch*14,C.b,.75],[8+T.ch*5,C.c,1]]){const L=[],R=[];for(let i=0;i<N;i++){const p=T.pts[i],age=T.t-p.t,e=clamp(1-age/(T.live?life:life*.6+.3),0,1),tip=Math.min(1,(N-1-i)/4+.35),w=W0*e*tip*(.72+.28*Math.sin(i*.9-T.t*34))*fade,[nx,ny]=side(i,w);L.push([p.x+nx,p.y+ny]);R.push([p.x-nx,p.y-ny])}
    g.globalAlpha=al*fade;g.fillStyle=col;g.beginPath();L.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(let i=R.length-1;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.closePath();g.fill()}
  /* crescents shed along the way: they pop, turn, drift off to the side and go out */
  for(const c of T.cr){const u=T.t-c.t;if(u>.9)continue;const s=u<.08?u/.08*1.25:1.25-Math.min(.25,(u-.08)*2),d=u*70*c.sd,x=c.x-Math.sin(c.a)*d,y=c.y+Math.cos(c.a)*d-u*14,al=(1-u/.9)*fade;
    crescent(x,y,c.r*s,c.a+(c.sd>0?0:Math.PI)+u*2.2*c.sd,C.b,.8*al);crescent(x,y,c.r*s*.7,c.a+(c.sd>0?0:Math.PI)+u*2.2*c.sd,C.c,.9*al)}
  /* the second cut */
  if(T.echo){const u=T.t-T.echo,P0=T.pts[0],P1=T.pts[N-1],ax=P1.x-P0.x,ay=P1.y-P0.y,q=Math.hypot(ax,ay)||1,nx=-ay/q,ny=ax/q;
    if(u<.55){const w=u<.06?u/.06:1-(u-.06)/.49,o=u*46;g.globalAlpha=w;g.strokeStyle=C.c;g.lineWidth=7*w+1;g.beginPath();g.moveTo(P0.x-ax/q*30,P0.y-ay/q*30);g.lineTo(P1.x+ax/q*30,P1.y+ay/q*30);g.stroke();
      g.strokeStyle=C.b;g.lineWidth=3;g.globalAlpha=w*.8;for(const s of[1,-1]){g.beginPath();g.moveTo(P0.x+nx*o*s,P0.y+ny*o*s);g.lineTo(P1.x+nx*o*s,P1.y+ny*o*s);g.stroke()}
      if(u<.12){g.globalAlpha=(1-u/.12)*.5;g.fillStyle=C.b;g.beginPath();g.ellipse((P0.x+P1.x)/2,(P0.y+P1.y)/2,q/2+40,40,Math.atan2(ay,ax),0,TAU);g.fill()}}}
  g.restore()}
drawLocks=(f=>()=>{f();for(const T of SM.trails)drawTrail(T);for(const S of SM.sp)drawSpirit(S);
  /* off the story, a small moon under each cat fills back in while it rests */
  if(!STORY.on)for(const k of cats)if(k.rcd>0&&!k.down){const u=1-k.rcd/rushRest(k);g.save();g.globalAlpha=.75;g.strokeStyle="#1a0f0a";g.lineWidth=5;g.beginPath();g.arc(k.x,k.y+10,24,-Math.PI/2,-Math.PI/2+TAU*u);g.stroke();g.strokeStyle=PC[k.c].glow;g.lineWidth=3;g.stroke();g.restore()}})(drawLocks);
/* ---------- the HUD: the spell and the stance, bottom right ---------- */
drawHUD=(f=>()=>{f();if(!STORY.on||state!="play")return;const k=cats[0];if(!k||!rushKnown(k)||STORY.card||STORY.talk||STORY.mode!="play"||TOUCH.on&&!pads().length)return;
  const X=TOUCH.on?W-86:W-300,Y=TOUCH.on?210:H-84,S=stCol(k),rest=k.rcd>0,u=rest?1-k.rcd/rushRest(k):1,ping=time-(SM.ping[k.i]??-9);
  g.save();g.translate(X,Y);const z=1+(ping<.3?Math.sin(ping/.3*Math.PI)*.22:0);g.scale(z,z);
  g.fillStyle="rgba(10,8,14,.82)";g.beginPath();g.arc(0,0,38,0,TAU);g.fill();g.lineWidth=4;g.strokeStyle="#1a0f0a";g.stroke();
  if(!rest)glow(0,0,60,S.gl,.35+.1*Math.sin(time*4));
  g.strokeStyle=rest?"#5a5470":S.gl;g.lineWidth=4;g.beginPath();g.arc(0,0,34,-Math.PI/2,-Math.PI/2+TAU*u);g.stroke();
  crescent(-4,0,22,0,rest?"#4a4660":S.col,1);crescent(-4,0,15,0,rest?"#6a6488":"#fff",rest?.6:.9);
  if(rest)txt(Math.ceil(k.rcd)+"",0,10,26,"#e8e0ff");
  txt(pads().length?(isPS()?"R2 + \u25b3":"RT + Y"):"X + RMB",0,58,15,"#e8d6c0");
  const L=stOpen();if(L.length>1){L.forEach((id,i)=>{const on=id==stOf(k),x=-66-(L.length-1-i)*30,y=6,T=STANCES[id];g.globalAlpha=on?1:.45;g.fillStyle=T.col;g.beginPath();g.arc(x,y,on?12:9,0,TAU);g.fill();g.lineWidth=3;g.strokeStyle=on?"#fff":"#1a0f0a";g.stroke()});g.globalAlpha=1;
    txt(S.n,-66-((L.length-1)*30)/2,-16,14,S.gl);txt(pads().length?"◀ ▶":"1  2",-66-((L.length-1)*30)/2,34,13,"#e8d6c0")}
  g.restore();if(tigerKnown(k))tigerHUD(k,X,Y-(TOUCH.on?-100:100))})(drawHUD);
/* Mochi's fire stone sits over the moon: it fills back in while it rests */
function tigerHUD(k,X,Y){const rest=k.tcd>0,u=rest?1-k.tcd/SM.tcd:1,ping=time-(SM.ping.t??-9),im=STONE.fire;g.save();g.translate(X,Y);const z=.8+(ping<.3?Math.sin(ping/.3*Math.PI)*.2:0);g.scale(z,z);
  g.fillStyle="rgba(14,8,6,.82)";g.beginPath();g.arc(0,0,38,0,TAU);g.fill();g.lineWidth=4;g.strokeStyle="#1a0f0a";g.stroke();if(!rest)glow(0,0,60,"#ff8a1f",.35+.1*Math.sin(time*5));
  g.strokeStyle=rest?"#5a4a40":"#ffb070";g.lineWidth=4;g.beginPath();g.arc(0,0,34,-Math.PI/2,-Math.PI/2+TAU*u);g.stroke();
  if(im&&im.complete&&im.naturalWidth){g.imageSmoothingEnabled=false;g.globalAlpha=rest?.45:1;g.drawImage(im,-24,-24,48,48);g.globalAlpha=1}
  if(rest)txt(Math.ceil(k.tcd)+"",0,10,26,"#fff0e0");txt(pads().length?(isPS()?"R2 + \u25a1":"RT + X"):"X + LMB",0,58,15,"#e8d6c0");g.restore()}
/* ---------- TIGER BLAZE: Mochi's spirit ----------
   Diel 01-01: like Wukong's spirits. Beating Iron Maw wins the fire stone's power back, and with it a move of Mochi's: R2 + Square calls his spirit,
   which rises behind Shadow, pounces on the nearest demon ahead in a line of fire and bursts where it lands. Then the stone rests 12s. */
SM.tcd=12;SM.sp=[];
const tigerKnown=k=>!!(STORY.on&&k===cats[0]&&STORY.flags.amb_maw);
swingAsk=(f=>(k,kind)=>{const i=k.inp||{};if(!kind&&i.m&&i.tp&&tigerKnown(k)){tigerAsk(k);return false}return f(k,kind)})(swingAsk);
function tigerAsk(k){if(NET.role=="client"||k.down||k.rush||k.charging)return;
  if((k.tcd||0)>0){if(time-(k.tnT||-9)>.7){k.tnT=time;floatText(k.x,k.y-70,"FIRE STONE RESTING "+Math.ceil(k.tcd)+"s","#ffb070");tone(180,.12,"triangle",.04,-40)}return}
  let fx=k.fx,fy=k.fy;const q0=Math.hypot(fx,fy)||1;fx/=q0;fy/=q0;let best=null,bd=430;
  for(const d of dogs){if(d.dead||d.spawn>0||apart(k,d))continue;const dx=d.x-k.x,dy=d.y-k.y,q=Math.hypot(dx,dy)||1;if(q<bd&&(dx*fx+dy*fy)/q>-.2){bd=q;best=d}}
  if(best){const q=Math.hypot(best.x-k.x,best.y-k.y)||1;fx=(best.x-k.x)/q;fy=(best.y-k.y)/q}
  k.tcd=SM.tcd;k.fx=fx;k.fy=fy;k.sq=.78;k.sqv=-2;
  SM.sp.push({k,x:k.x-fx*36,y:k.y-fy*36-2,x0:k.x-fx*36,y0:k.y-fy*36-2,fx,fy,L:clamp(best?bd+70:330,220,480),t:0,hit:new Set(),lastF:0,boom:0});
  ring(k.x,k.y,110,"#ff8a1f",.35,6);pulse(k.x,k.y,300,"#ff8a1f",.3);burst(k.x-fx*36,k.y-fy*36-20,"#ffb070",20,240,{glow:true,life:.6});
  floatText(k.x,k.y-80,"TIGER BLAZE","#ffb070",true);tone(150,.35,"sawtooth",.05,-60);tone(300,.3,"triangle",.045,120)}
const spEase=u=>1-(1-u)*(1-u);
function spiritStep(dt){for(const S of SM.sp){S.t+=dt;const u=(S.t-.22)/.3;
  if(u>0&&u<=1){const px=S.x,py=S.y,e=spEase(u);S.x=S.x0+S.fx*S.L*e;S.y=S.y0+S.fy*S.L*e;const q=Math.hypot(S.x-px,S.y-py);S.lastF+=q;
    if(S.lastF>46){S.lastF=0;fires.push({x:S.x,y:S.y+6,t:1.5,m:1.5,r:20})}
    for(let i=0;i<3;i++)P({x:S.x+rnd(-16,16),y:S.y-20+rnd(-14,14),vx:-S.fx*rnd(60,200)+rnd(-40,40),vy:-S.fy*rnd(60,200)-rnd(20,90),life:rnd(.3,.6),size:rnd(3,6),col:pick(["#ff6b00","#ff8a1f","#ffd27a"]),glow:true});
    if(NET.role!="client")for(const d of dogs){if(d.dead||d.spawn>0||S.hit.has(d))continue;if(Math.hypot(d.x-S.x,d.y-S.y)<d.r+38){S.hit.add(d);dmgDog(d,2,S.k,S.fx*520,S.fy*520,"sword");if(!d.dead)d.fire=Math.max(d.fire||0,2.5);cutFx(d.x,d.y,Math.atan2(S.fy,S.fx),1.1,"#ffb070");addShake(3)}}}
  if(u>1&&!S.boom){S.boom=1;spiritBoom(S)}}
  SM.sp=SM.sp.filter(S=>S.t<1)}
function spiritBoom(S){const k=S.k;addShake(8);stop(.05);ring(S.x,S.y,140,"#ff8a1f",.4,9);ring(S.x,S.y,80,"#fff3d0",.22,5);pulse(S.x,S.y,340,"#ff6b00",.35);burst(S.x,S.y-10,"#ffb070",26,340,{glow:true,life:.6});SFX.boom&&SFX.boom();tone(110,.4,"sawtooth",.05,-50);
  for(let i=0;i<8;i++){const a=i/8*TAU;fires.push({x:S.x+Math.cos(a)*64,y:S.y+Math.sin(a)*42,t:1.8,m:1.8,r:22})}
  if(NET.role=="client")return;for(const d of dogs){if(d.dead||d.spawn>0||apart(k,d))continue;const q=Math.hypot(d.x-S.x,(d.y-S.y)/.8);if(q<125+d.r){const w=q||1;dmgDog(d,S.hit.has(d)?1:2,k,(d.x-S.x)/w*460,(d.y-S.y)/w*460,"slam");if(!d.dead){d.fire=Math.max(d.fire||0,2.5);d.stun=Math.max(d.stun||0,.4)}}}}
/* the spirit is Mochi's own art, lit from inside: drawn once solid and faint, then again glowing */
function spiritSheet(sh){if(!sh)return null;if(!sh.spirit){const o=Object.assign({an:1,img:tinted(sh.img,"sepia(1) saturate(4.5) hue-rotate(-18deg) brightness(1.15)")},{n:sh.n,w:sh.w,h:sh.h,ox:sh.ox,oy:sh.oy,k:sh.k,cell:sh.cell});sh.spirit=o}return sh.spirit}
function drawSpirit(S){const A=AN.orange;if(!A)return;const u=(S.t-.22)/.3,rise=clamp(S.t/.22,0,1),fade=S.t<.52?1:clamp(1-(S.t-.52)/.48,0,1);
  const sh=spiritSheet(u<0?A.charge||A.idle:A.rush||A.dash);if(!sh)return;const fr=u<0?Math.floor(sh.n*.55*rise):at01(sh,clamp(u,0,1)*.7+(S.boom?.3*clamp((S.t-.52)/.3,0,1):0),0,sh.n),lift=u>0&&u<1?Math.sin(u*Math.PI)*46:0,x=S.x,y=S.y-lift,sc=1.7*(.75+.4*rise);
  glow(x,y-24,90,"#ff8a1f",.45*fade);g.save();g.globalAlpha=1;sprite(sh,x,y-8,S.fx,S.fy,fr,sc,1,1,false,.85*fade*rise);g.globalCompositeOperation="lighter";sprite(sh,x,y-8,S.fx,S.fy,fr,sc,1,1,false,.18*fade*rise);g.restore()}

startStory=(f=>w=>{SM.trails=[];SM.sp=[];return f(w)})(startStory);
