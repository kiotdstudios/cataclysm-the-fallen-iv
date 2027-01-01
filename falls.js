"use strict";
/* THE FALLS. Where Frostfall's river goes over the edge of the snow and drops into Timberfall's low ground. A trail turns off the river road just before
   Timberfall. Nobody fights here: it is a place to stop. Two things to do:
   1. Fish jump in the pool. Shadow hates water but not fish: swing when one is in the air and it lands in the satchel.
   2. Something glints in the cave beside the water: one extra heart, once.
   The picture is part of connectors/ground.webp (tools/world_ground in the private repo), the moving water is the last length of ground_flow. */
ROOMS.falls={w:1376,h:768,floor:[[850,456],[938,450],[1018,444],[1088,482],[1120,542],[1102,598],[954,610],[894,664],[772,700],[688,722],[538,750],[448,754],[394,730],[454,698],[534,658],[594,644],[720,630],[814,618],[850,574],[878,528],[878,482]],
  solid:[],front:[],doors:[],spawn:[960,540],fires:[],lamps:[],dark:.08,snow:.25,chap:"Explore",back:"#120c10"};
CAST.falls=()=>[];
const CASC={foot:[536,404],pool:[536,530],rx:290,ry:118,list:[],left:4,t:2,away:-1e9,tip:0,miss:0};
const inFalls=()=>STORY.on&&STORY.room==="falls";
Object.assign(TALK,{fallcave0:[[S_,"Cold air. And something red, back there in the dark."],[S_,"If I don't think about the water, there is no water."]],
  fallcave1:[[S_,"Just rocks now. Wet ones."]]});
SPOTS.falls=[{x:866,y:470,r:62,name:"Reach into the cave",when:F=>!F.fallheart,act:()=>say("fallcave0",()=>{const F=STORY.flags;if(F.fallheart)return;F.fallheart=1;const p=mkDrop(SX+720,SY+352,"bheart");Object.assign(p,{life:1e6,x:SX+900,y:SY+506});drops.push(p);
    for(let i=0;i<16;i++)P({x:SX+760+rnd(-30,30),y:SY+390,vx:rnd(20,170),vy:rnd(-190,-50),grav:420,life:rnd(.4,.8),size:3,col:pick(["#dff0f8","#8fb8de"]),shape:"q"});SFX.perfect&&SFX.perfect()})},
  {x:866,y:470,r:50,name:"Look",when:F=>!!F.fallheart,talk:"fallcave1"}];
/* THE FISH. Koi, trout and, rarely, a golden dragon carp. They circle the pool under the surface; one comes in towards whoever waits at the edge, the camera
   leans in, and it leaps. Swing while it is in the air and Shadow goes after it: crouch, leap, snatch, roll, land, hold it up.
   Pictures: fish2.webp (86x128 cells, 8 to a row: leaping koi, carp, trout, then the same three from above), splash2.webp (172x192, 8), fishcat.webp (172x192, 8 to a row,
   a row per fish). The camera, the slow motion and the light are made here. */
const FI={};for(const n of["fish2","splash2","fishcat"]){FI[n]=new Image();FI[n].src="assets/story/"+n+".webp"}
const FKIND=[{n:"KOI",w:[1.8,6.4],c:"#ffb0a0",h:118},{n:"GOLDEN DRAGON CARP",w:[7.5,14.8],c:"#ffd24a",h:138},{n:"RIVER TROUT",w:[.8,3.6],c:"#bfe4ff",h:128}];
Object.assign(CASC,{swim:[],sp:[],sc:null,bar:0,tilt:0,cam:0,lens:[]});
const fiCell=(n,c,r,w,h,x,y,z,o={})=>{const im=FI[n];if(!im.complete||!im.naturalWidth)return;g.save();g.globalAlpha*=o.al==null?1:o.al;g.imageSmoothingEnabled=false;g.translate(x,y);if(o.rot)g.rotate(o.rot);g.scale((o.fl||1)*z,(o.fy||1)*z);g.drawImage(im,c*w,r*h,w,h,-(o.cx==null?w/2:o.cx),-(o.cy==null?h/2:o.cy),w,h);g.restore()};
const fishSplash=(x,y,z=1,T=.75)=>{CASC.sp.push({x,y,t:0,T,z});for(let i=0;i<22*z;i++){const a=rnd(-2.5,-.64),v=rnd(120,360)*z;P({x:SX+x+rnd(-12,12),y:SY+y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,grav:620,life:rnd(.4,.95),size:rnd(2,5),col:pick(["#f4fbff","#cfe6f6","#8fb8de","#5f90c0"]),shape:"q"})}
  noise(.22,.075*z,rnd(700,1000));noise(.4,.035*z,2600);tone(150,.16,"sine",.06*z,-80)};
function fallJump(){
  const k=cats.filter(k=>!k.down).sort((a,b)=>Math.hypot(a.x-SX-CASC.pool[0],a.y-SY-CASC.pool[1])-Math.hypot(b.x-SX-CASC.pool[0],b.y-SY-CASC.pool[1]))[0];if(!k)return;
  const x=k.x-SX,y=k.y-SY,dx=CASC.pool[0]-x,dy=CASC.pool[1]-y,l=Math.hypot(dx,dy)||1;
  let e=0;while(e<260&&!isWet(x+dx/l*e,y+dy/l*e))e+=8;if(e>120)return; // nobody near the water
  const a=x+dx/l*(e+44),b=y+dy/l*(e+36),s=Math.random()<.5?-1:1,w=rnd(62,90),r=Math.random(),kind=r<.16||CASC.dry>5?1:r<.5?2:0,K=FKIND[kind];CASC.dry=kind==1?0:(CASC.dry||0)+1;
  const q={x0:a-s*w,x1:a+s*w,y:b,t:0,tell:1.15,T:kind==1?1.0:1.18,h:K.h+rnd(-10,14),s,kind,gold:kind==1,kg:lerp(K.w[0],K.w[1],Math.pow(Math.random(),1.5))};if(!isWet(q.x0,q.y))q.x0=a;if(!isWet(q.x1,q.y))q.x1=a;
  q.from=[lerp(q.x0,CASC.pool[0],.6)-s*120,lerp(q.y,CASC.pool[1],.7)];CASC.list.push(q);tone(260,.5,"sine",.02,120)}
const fishAt=q=>{const u=clamp((q.t-q.tell)/q.T,0,1);return{u,x:lerp(q.x0,q.x1,u),z:Math.sin(u*Math.PI)*q.h}};
function fallPay(q,k){const K=FKIND[q.kind],F=STORY.flags,key="fk"+q.kind,rec=q.kg>(F[key]||0)+.05;q.rec=rec&&!!F[key];if(rec)F[key]=Math.round(q.kg*10)/10;STORY.flags.fallfish=1;
  if(q.gold){bank(150);SFX.coin&&SFX.coin();q.pay="+150 coins"}
  else if(fishCount()<PROV.cap){STORY.flags.fishStock=fishCount()+1;SFX.pick&&SFX.pick();q.pay="+1 fish in the satchel"}
  else{bank(40);SFX.coin&&SFX.coin();q.pay="Satchel full, +40 coins"}
  if(q.rec){bank(30);q.pay+="   New record, +30"}}
function fallCatch(q,k,x,y){q.got=1;CASC.left--;
  if(k!==cats[0]||cats.length>1){SFX.hit&&SFX.hit();hitFxSafe(SX+x,SY+y);fallPay(q,k);floatText(k.x,k.y-74,FKIND[q.kind].n,FKIND[q.kind].c,true);return}
  const{z}=fishAt(q);CASC.sc={q,t:0,kx:k.x-SX,ky:k.y-SY,fx:x,gy:q.y,z,fl:x>=k.x-SX?1:-1,tr:[],ray:0};STORY.mode="fishing";STORY.near=null;k.atk=0;k.rush=null;k.dash=0;k.vx=k.vy=0;k.charging=false;SFX.dash&&SFX.dash()}
const hitFxSafe=(x,y)=>{fxSpr(8,x,y,60,.3,{grow:.5});burst(x,y,"#dff0f8",10,200,{})};
/* ---------- the catch, shot like a film ---------- */
const FT={crouch:.24,up:.62,grab:.92,down:1.42,land:1.72,end:3.9};
function fishCatPos(S){const t=S.t,gx=S.fx-S.fl*34,gz=S.gy-S.ky,top=[gx,Math.max(40,S.z-92-(S.gy-S.ky))];
  if(t<FT.crouch)return{x:S.kx,z:0,f:0,r:0};
  if(t<FT.up){const u=(t-FT.crouch)/(FT.up-FT.crouch),e=1-Math.pow(1-u,2.2);return{x:lerp(S.kx,gx,e),z:lerp(0,top[1],e),f:u<.45?1:2,r:-.25*(1-u)*S.fl}}
  if(t<FT.grab)return{x:gx,z:top[1]+4*Math.sin((t-FT.up)*12),f:3,r:0};
  if(t<FT.down){const u=(t-FT.grab)/(FT.down-FT.grab);return{x:lerp(gx,S.kx,u),z:Math.max(0,lerp(top[1],0,u*u)+46*Math.sin(u*Math.PI)),f:4,r:-S.fl*TAU*Math.min(1,u*1.08)}}
  return{x:S.kx,z:0,f:t<FT.land?5:(t%.9<.45||t<FT.land+.5)?6:7,r:0}}
function fishStep(dt){const S=CASC.sc,q=S.q,k=cats[0],t0=S.t,slowmo=t0>FT.crouch+.1&&t0<FT.up?.55:t0>=FT.up&&t0<FT.grab?.8:1,t=S.t+=dt*slowmo,at=v=>t0<v&&t>=v,p=fishCatPos(S),C=STORY.cam,K=FKIND[q.kind];
  k.inv=1;k.vx=k.vy=0;k.x=SX+S.kx;k.y=SY+S.ky;k.fx=S.fl;k.fy=.2;STORY.near=null;STORY.px=k.x;STORY.py=k.y;
  if(at(FT.crouch)){kick(0,-1,4);noise(.1,.06,1800);tone(240,.25,"sine",.05,420)}
  if(t>FT.crouch&&t<FT.down){S.tr.push([p.x,p.z,p.f,p.r]);if(S.tr.length>7)S.tr.shift()}else S.tr.shift();
  if(at(FT.up)){/* got it */hitstop=.09;flashA=.45;addShake(13);SFX.hit&&SFX.hit();SFX.perfect&&SFX.perfect();impactFrame&&impactFrame();const X=SX+S.fx,Y=SY+S.gy-S.z;ring(X,Y,150,K.c,.45,7);
    for(let i=0;i<36;i++){const a=rnd(0,TAU),v=rnd(90,430);P({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,grav:420,life:rnd(.4,1),size:rnd(3,6),col:pick(q.gold?["#fff2c8","#ffd24a","#ffb030"]:["#f4fbff","#cfe6f6","#8fb8de"]),shape:q.gold?"star":"q",glow:q.gold})}}
  if(t>FT.crouch&&t<FT.down&&Math.random()<.75)P({x:SX+p.x+rnd(-16,16),y:SY+S.ky-p.z-rnd(10,50),vx:rnd(-30,30),vy:rnd(0,80),grav:500,life:rnd(.3,.6),size:rnd(2,4),col:pick(["#f4fbff","#8fb8de"]),shape:"q"});
  if(at(FT.down)){addShake(9);kick(0,1,12);noise(.14,.09,500);tone(70,.22,"sine",.12,-24);for(let i=0;i<8;i++)fxSpr(6,k.x+(i-3.5)*16,k.y+10,rnd(20,34),.4,{grow:.7,vx:(i-3.5)*34,vy:-12})}
  if(at(FT.land)){fallPay(q,k);for(const[i,f]of(q.gold?[523,659,784,1046,1318]:[523,659,784]).entries())setTimeout(()=>tone(f,.34,"triangle",.06),i*85);ring(k.x,k.y-70,120,K.c,.6,5)}
  if(t>FT.land){S.ray=Math.min(1,S.ray+dt*3);if(Math.random()<(q.gold?.7:.3))P({x:k.x+rnd(-70,70),y:k.y-rnd(60,150),vy:rnd(-50,-15),vx:rnd(-12,12),life:rnd(.5,1.1),size:rnd(3,7),col:pick([K.c,"#fff6da"]),shape:"star",glow:true})}
  /* the camera: low and close on the crouch, up with the leap, punched in on the snatch, a slow push on the trophy */
  const L=t<FT.crouch?[S.kx+S.fl*20,S.ky-26,1.62,.0]:t<FT.up?[p.x+S.fl*26,S.ky-p.z-34,1.42,-.045*S.fl]:t<FT.grab?[S.fx-S.fl*8,S.gy-S.z+6,2.15,-.07*S.fl]:t<FT.down?[p.x,S.ky-p.z*.8-30,1.5,.03*S.fl]:[S.kx,S.ky-62,1.66+.1*clamp((t-FT.land)/2,0,1),0];
  const a=1-Math.exp(-dt*(t>FT.up&&t<FT.grab?16:t<FT.down?8:4.5));C.x+=(SX+L[0]-C.x)*a;C.y+=(SY+L[1]-C.y)*a;C.z+=(L[2]-C.z)*a;CASC.tilt+=(L[3]-CASC.tilt)*a;STORY.look={x:SX+L[0],y:SY+L[1],z:L[2]};
  if(t>FT.end||t>FT.land+.7&&(stIn.okp||stIn.tp||stIn.atkp)){CASC.sc=null;STORY.look=null;STORY.mode="play";STORY.hold=true;CASC.t=1.8}}
stStep=(f=>dt=>{
  if(CASC.sc){if(!inFalls()){CASC.sc=null;if(STORY.mode=="fishing"){STORY.mode="play";STORY.look=null}}else{STORY.t+=dt;STORY.dt=dt;fishStep(dt);fishAmb(dt);return}}
  f(dt);CASC.tilt*=Math.exp(-dt*5);if(!inFalls()||STORY.mode!="play"||STORY.talk||STORY.fadeTo||paused){if(CASC.cam){CASC.cam=0;if(!STORY.talk)STORY.look=null}return}
  fishAmb(dt);CASC.t-=dt;if(CASC.t<=0){CASC.t=rnd(1.6,3);if(CASC.left>0&&CASC.list.length<1)fallJump()}
  for(const q of CASC.list){const o=q.t,u0=(q.t-q.tell)/q.T;/* it hangs at the top of its leap */q.t+=dt*(u0>0?lerp(1.35,.5,Math.sin(clamp(u0,0,1)*Math.PI)):1);const u=(q.t-q.tell)/q.T;if(u<0)continue;
    if(o<q.tell){fishSplash(q.x0,q.y,q.gold?1.15:1);addShake(q.gold?5:3);if(q.gold)tone(1046,.5,"triangle",.05,500)}
    const{x,z}=fishAt(q),y=q.y-z;if(Math.random()<.7)P({x:SX+x+rnd(-20,20),y:SY+y+rnd(-8,14),vx:rnd(-40,40)-q.s*30,vy:rnd(-20,60),grav:520,life:rnd(.3,.65),size:rnd(2,4),col:q.gold?pick(["#ffe27a","#fff6da"]):pick(["#f4fbff","#8fb8de"]),shape:"q",glow:q.gold});
    for(const k of cats){if(q.got||k.down||!(k.atk>0)&&!k.rush)continue;const d=Math.hypot(k.x-SX-x,(k.y-SY-26-y)*.7);if(d<270&&z>12)fallCatch(q,k,x,y)}
    if(u>=1&&!q.got){fishSplash(q.x1,q.y,.9);CASC.miss++;if(CASC.miss<=2&&!STORY.flags.fallfish)floatText(cats[0].x,cats[0].y-86,"Swing while it's in the air","#dff0ff",false)}}
  CASC.list=CASC.list.filter(q=>!q.got&&q.t<q.tell+q.T);
  /* the camera leans in when one comes near, and follows it up */
  if(CASC.sc)return;const q=CASC.list[0],k=cats[0],near=q&&Math.hypot(k.x-SX-q.x0,k.y-SY-q.y)<330;
  if(near&&cats.length<2){const a=fishAt(q),u=(q.t-q.tell)/q.T;CASC.cam=1;STORY.look={x:lerp(k.x,SX+a.x,.55),y:lerp(k.y-34,SY+q.y-a.z,u>0?.62:.45),z:u>0?1.42:1.1+.26*clamp(q.t/q.tell,0,1)};if(u>0){const C=STORY.cam,e=1-Math.exp(-dt*3.5);C.x+=(STORY.look.x-C.x)*e;C.y+=(STORY.look.y-C.y)*e;CASC.tilt+=(q.s*.022-CASC.tilt)*e}}
  else if(CASC.cam){CASC.cam=0;STORY.look=null}
})(stStep);
/* five of them going round under the surface; and the splashes */
function fishAmb(dt){if(!CASC.swim.length)CASC.swim=Array.from({length:6},(_,i)=>({a:i*1.07,r:rnd(.35,.8),v:rnd(.16,.3)*(i%2?1:-1),k:i==5?1:i%3==0?2:0,ph:rnd(0,9)}));
  for(const s of CASC.swim){s.a+=s.v*dt*(1+.5*Math.sin(time*.7+s.ph));if(Math.random()<dt*.07)CASC.sp.push({x:CASC.pool[0]+Math.cos(s.a)*CASC.rx*s.r,y:CASC.pool[1]+Math.sin(s.a)*CASC.ry*s.r,t:0,T:1.3,z:.5,rg:1})}
  for(const s of CASC.sp)s.t+=dt;CASC.sp=CASC.sp.filter(s=>s.t<s.T)}
/* the pool fills up again while he is away */
stRoom=(f=>(r,at)=>{if(STORY.room==="falls"&&r!=="falls")CASC.away=time;f(r,at);CASC.list=[];CASC.sp=[];CASC.sc=null;if(r==="falls"){if(time-CASC.away>90||CASC.away<0)CASC.left=4;CASC.t=1.6;
  const q={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:fallDraw};Object.defineProperty(q,"x",{get:()=>-9999,set(){}});Object.defineProperty(q,"y",{get:()=>-5e4,set(){}});props.push(q)}})(stRoom);
function fishUnder(x,y,a,k,f,al,z=1.15){fiCell("fish2",f&7,k+3,86,128,SX+x,SY+y,z,{rot:Math.atan2(Math.sin(a)*.7,Math.cos(a)),al,fy:Math.cos(a)<0?-1:1})}
function fallDraw(){
  for(const s of CASC.swim){const x=CASC.pool[0]+Math.cos(s.a)*CASC.rx*s.r,y=CASC.pool[1]+Math.sin(s.a)*CASC.ry*s.r,d=Math.sign(s.v);if(isWet(x,y))fishUnder(x,y,Math.atan2(Math.cos(s.a)*CASC.ry*d,-Math.sin(s.a)*CASC.rx*d),s.k,(time*7+s.ph)|0,.42,1.0)}
  for(const q of CASC.list){const u=(q.t-q.tell)/q.T,X=SX+q.x0,Y=SY+q.y,K=FKIND[q.kind];g.save();
    if(u<0){/* it comes in under the water, faster and faster, and the rings close over the spot */const a=clamp(q.t/q.tell,0,1),e=a*a,x=lerp(q.from[0],q.x0,e),y=lerp(q.from[1],q.y,e);fishUnder(x,y,Math.atan2(q.y-q.from[1],q.x0-q.from[0]),q.kind,(time*(8+12*a))|0,.45+.45*a,1.25);
      if(q.gold)glow(SX+x,SY+y,70,"#ffd24a",.35*a);g.globalAlpha=.8*a;g.strokeStyle=K.c;g.lineWidth=2;for(const r of[.45,1]){const R=40*(1.35-r*a)+4;g.beginPath();g.ellipse(X,Y,R,R*.4,0,0,TAU);g.stroke()}}
    else if(u<1){const p=fishAt(q),x=SX+p.x;g.globalAlpha=.4*(1-p.z/300);g.fillStyle="#050c18";g.beginPath();g.ellipse(x,Y+4,26,8,0,0,TAU);g.fill();g.globalAlpha=1}
    g.restore()}
  for(const s of CASC.sp){const u=s.t/s.T;fishSp(s,u)}}
function fishSp(s,u){const f=s.rg?(u<.35?6:7):Math.min(7,u*8|0);fiCell("splash2",f%4,f>>2,172,192,SX+s.x,SY+s.y+8,(s.rg?.55:1.35)*s.z*(s.rg?.7+.6*u:1),{cy:170,al:s.rg?.5*(1-u):1-clamp((u-.8)*5,0,1)})}
/* in the air it is in front of everything */
function fishAir(){for(const q of CASC.list){const u=(q.t-q.tell)/q.T;if(u<0||u>=1)continue;const p=fishAt(q),x=SX+p.x,y=SY+q.y-p.z;if(q.gold){glow(x,y,95,"#ffd24a",.6);glow(x,y,40,"#fff2c8",.5)}else glow(x,y,60,"#bfe4ff",.22);
  for(let i=3;i>0;i--){const b=clamp(u-i*.035,0,1);fiCell("fish2",Math.min(7,b*8|0),q.kind,86,128,SX+lerp(q.x0,q.x1,b),SY+q.y-Math.sin(b*Math.PI)*q.h,1.4,{fl:q.s,al:.13*(4-i)})}
  fiCell("fish2",Math.min(7,u*8|0),q.kind,86,128,x,y,1.4,{fl:q.s})}}
drawCat=(f=>k=>{const S=CASC.sc;if(!S||k!==cats[0]){f(k);if(k===cats[0]&&inFalls())fishAir();return}
  const q=S.q,K=FKIND[q.kind],p=fishCatPos(S),z=1.28,Y=SY+S.ky+12,draw=(x,h,c,r,al)=>{g.save();g.translate(SX+x,Y-h-46);g.rotate(r);fiCell("fishcat",c,q.kind,172,192,0,46,z,{fl:S.fl,cx:80,cy:172,al});g.restore()};
  if(S.ray>0){/* light behind the trophy */g.save();g.globalCompositeOperation="lighter";g.translate(SX+S.kx,SY+S.ky-112);for(let i=0;i<12;i++){const a=i*TAU/12+time*.35,w=i%2?.1:.055,R=(i%2?150:205)*S.ray;g.globalAlpha=(q.gold?.2:.11)*S.ray;g.fillStyle=K.c;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-w)*R,Math.sin(a-w)*R);g.lineTo(Math.cos(a+w)*R,Math.sin(a+w)*R);g.fill()}g.restore();glow(SX+S.kx,SY+S.ky-112,120,K.c,(q.gold?.6:.35)*S.ray)}
  shadow(SX+p.x,SY+S.ky+10,26*(1-Math.min(.5,p.z/400)),.45);
  if(S.t<FT.up){const u=S.t/FT.up;fiCell("fish2",3+(u*2|0),q.kind,86,128,SX+S.fx,SY+S.gy-S.z-Math.sin(u*3)*3,1.4,{fl:q.s})}
  S.tr.forEach((b,i)=>{if(i<S.tr.length-1)draw(b[0],b[1],b[2],b[3],.05+.045*i)});const sq=S.t<FT.crouch?Math.sin(S.t/FT.crouch*Math.PI)*3:0;draw(p.x+rnd(-sq,sq)*.3,p.z-sq,p.f,p.r,1);
  if(S.t>=FT.up&&S.t<FT.up+.2){const u=(S.t-FT.up)/.2;vfx(8,SX+S.fx,SY+S.gy-S.z,110+170*u,u*.6,1-u);glow(SX+S.fx,SY+S.gy-S.z,150,K.c,.7*(1-u))}})(drawCat);
applyCam=(f=>(c,q)=>{if(!CASC.tilt||!STORY.on)return f(c,q);const r=cam.rot;cam.rot+=CASC.tilt;f(c,q);cam.rot=r})(applyCam);
drawHUD=(f=>()=>{const S=CASC.sc,want=inFalls()?S?1:CASC.cam&&CASC.list[0]?.45:0:0;CASC.bar+=(want-CASC.bar)*.1;if(!S)f();if(CASC.bar>.01){const h=62*CASC.bar;g.fillStyle="#05060f";g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)}
  if(S&&S.t>FT.land){const t=S.t-FT.land,q=S.q,K=FKIND[q.kind],a=clamp(t*4,0,1)*clamp((FT.end-S.t)*4,0,1);g.save();g.globalAlpha=a;letters(K.n,W/2,H-118,q.gold?54:48,t,{gap:.02,side:"#1a1020",a:"#fff6e4",b:K.c,c:K.c,e:"#fff"});txt(q.kg.toFixed(1)+" kg"+(q.rec?"   NEW RECORD":""),W/2,H-84,24,q.rec?"#ffe27a":"#dff0ff");txt(q.pay||"",W/2,H-22,19,"#ffe9c4");g.restore()}})(drawHUD);
/* spray and mist where it lands: the game's own smoke picture, slow and pale */
const fallMist=(ox,oy)=>{const x=SX+ox+CASC.foot[0],y=SY+oy+CASC.foot[1];if(Math.abs(x-cam.x)>W/2/cam.z+260||Math.abs(y-cam.y)>H/2/cam.z+220)return;
  for(let i=0;i<7;i++){const u=(time*.16+i/7)%1,s=i%2?1:-1;vfx(6,x+s*(24+u*96)+Math.sin(time*.7+i*2)*8,y-4-u*74,70+u*86,i*.9+time*.1*s,.20*Math.sin(u*Math.PI))}
  if(!paused&&Math.random()<UI.dt*26)P({x:x+rnd(-84,84),y:y+rnd(-16,6),vx:rnd(-46,46),vy:rnd(-130,-50),grav:300,life:rnd(.35,.75),size:rnd(2,3),col:pick(["#eef8ff","#bcdcf2"]),shape:"q"})};
lightPass=(f=>()=>{f();if(!STORY.on||window.EDITOR||typeof streamRegion!="function")return;const o=streamRegion(STORY.room),A=streamRegion("falls");if(o)fallMist(A.x-o.x,A.y-o.y)})(lightPass);
