"use strict";
/* IRON MAW, the boss. Four blows, each with its own answer:
   cut     a slow, wide swing. Dodge through it or parry it. Once he is angry a second one comes back the other way.
   smash   his cleaver sends a line of fire along the ground and stays stuck in it. That is the time to hit him.
   charge  runs straight at the cat. Get out of the way in front of a wall, a tree or water and he knocks himself silly.
   roar    breathes a cone of fire that slowly follows the cat.
   At half health he gets angry: faster, three lines of fire, a burning trail behind his charge, and everything burns longer.
   Only the story has him; place him with the map editor, or with spawnDog("maw",{x,y}). */
const isMw=d=>d.type=="maw",MWC="#ff7a1f",MWR=140,MWL=600;/* reach of the cut past his body, and how far his fire runs */
/* burn: patches of fire on the ground. line: fire still running outwards */
const MAW={burn:[],line:[],bar:0,lag:1,hp:1};
function mwReset(){MAW.burn=[];MAW.line=[]}
Object.assign(AT,{mwcut:{w:.95,a:.2,r:.8},mwsmash:{w:1.05,a:.12,r:1.9},mwcharge:{w:.95,a:1.15,r:.9},mwroar:{w:1.05,a:1.5,r:.8},mwrage:{w:.8,a:1,r:.4}});
const mwFree=(x,y)=>window.STORY&&STORY.on?stFree(x,y)&&!isWet(x-SX,y-SY):x>AX0&&x<AX1&&y>AY0&&y<AY1;
function mwBurn(x,y,d,r=22){if(!mwFree(x,y)||MAW.burn.some(b=>b.t>.6&&Math.hypot(b.x-x,b.y-y)<17))return;const m=(d.rage?4.6:2.2)*rnd(.9,1.1);MAW.burn.push({x,y,r,t:m,m,o:d,n:Math.floor(rnd(0,60)),f:Math.random()<.5?-1:1});if(MAW.burn.length>110)MAW.burn.shift()}
const mwHurt=(k,x,y)=>{if(k.down||k.inv>0||k.dash>0||k.rush)return false;hurtCat(k,{x,y:y+(Math.hypot(k.x-x,k.y-y)<2?2:0),vx:0,vy:0,stun:0});burst(k.x,k.y-14,MWC,14,260,{glow:true,life:.45});return true};
function mwChoose(d,q){
  if(!d.rage&&d.hp<=d.max/2)return"mwrage";
  const o=[];if(q<d.r+MWR-10)o.push("mwcut","mwcut","mwsmash");else if(q<400)o.push("mwsmash");
  if(q>150&&q<620)o.push("mwcharge");if(q>90&&q<330)o.push("mwroar");
  const n=o.filter(m=>m!=d.lastM);return n.length?pick(n):o.length?pick(o):null}
function mwStart(d,ty){d.lastM=ty;if(d.rage)d.ai.w*=.84;if(ty=="mwroar"||ty=="mwrage"){tone(70,d.ai.w,"sawtooth",.05,60);noise(d.ai.w*.8,.03,500)}if(ty=="mwcharge")tone(55,.5,"sawtooth",.07,20)}
const mwMouth=d=>{const a=d.ai.a0;return[d.x+Math.cos(a)*92,d.y-134+Math.sin(a)*(a>0?12:14)]};
function mwCrash(d){const a=d.ai.a0;d.stun=2.7;d.gd=0;aiReset(d,1);d.vx=-Math.cos(a)*170;d.vy=-Math.sin(a)*130;addShake(15);stop(.08);SFX.boom();tone(70,.5,"sine",.1,-40);const x=d.x+Math.cos(a)*40,y=d.y+Math.sin(a)*30;burst(x,y-30,"#a07850",30,380,{life:.7,size:8});burst(x,y-40,"#dfe6f4",14,300,{life:.6,size:5});ring(x,y-10,170,"#ffb070",.4,10);floatText(d.x,d.y-236,"CRASH!","#ffb070",true)}
function mwAct(d,t,dt){
  const ai=d.ai,ty=ai.type;ai.t+=dt;const slowly=()=>{d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt)};
  if(ai.st=="wind"){
    if(ai.t<ai.w*(ty=="mwroar"?.8:.65))ai.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0);slowly();
    if(ty=="mwcharge"){/* paws the ground */ai.pw=(ai.pw||0)-dt;if(ai.pw<=0){ai.pw=.26;burst(d.x-d.fx*30,d.y+8,"#d8c8a8",7,170,{life:.45,size:6});tone(62,.08,"sine",.06);addShake(1.5)}}
    if((ty=="mwroar"||ty=="mwrage")&&Math.random()<dt*46){/* air and sparks drawn into his mouth */const[x,y]=mwMouth(d),q=rnd(0,TAU),r=rnd(50,110);P({x:x+Math.cos(q)*r,y:y+Math.sin(q)*r,vx:-Math.cos(q)*r*2.6,vy:-Math.sin(q)*r*2.6,life:.34,size:rnd(3,6),col:pick([MWC,"#ffd24a"]),glow:true,drag:1})}
    if(ty=="mwsmash"&&Math.random()<dt*24)P({x:d.x+rnd(-40,40),y:d.y-rnd(150,220),vy:-60,life:.4,size:4,col:MWC,glow:true});
    if(ai.t>=ai.w){ai.st="act";ai.t=0;ai.fired=false}}
  if(ai.st=="act"){const a=ai.a0,c=Math.cos(a),s=Math.sin(a);
    if(!ai.fired){ai.fired=true;
      if(ty=="mwcut"){tone(120,.3,"sawtooth",.07,-70);noise(.26,.1,600);addShake(7);d.vx=c*260;d.vy=s*220;gust(d.x+c*70,d.y+s*50,260,c*340,s*340);hitProps(d.x+c*80,d.y+s*60,90,a,"#ffb070",null)}
      else if(ty=="mwsmash"){const x=d.x+c*96,y=d.y+s*76;d.vx=d.vy=0;SFX.boom();tone(50,.4,"sine",.1,-20);addShake(15);stop(.07);pulse(x,y,330,MWC,.3);ring(x,y,140,"#ffb070",.35,11);splat(x,y,"#1a0c10",2.2,10);gust(x,y,260,0,0,560);hitProps(x,y,96,a,"#ff9a4a",null);burst(x,y,MWC,26,380,{glow:true,life:.6,size:8});
        for(let i=0;i<7;i++)cracks.push({x:x+rnd(-20,20),y:y+rnd(-12,12),a:a+rnd(-1.6,1.6),L:rnd(30,70),t:3,m:3});
        for(let i=0;i<14;i++)P({x:x+rnd(-50,50),y:y+rnd(-26,26),vx:rnd(-190,190),vy:rnd(-460,-200),grav:1100,life:.8,size:rnd(5,9),col:pick(["#7a5a3a","#a07850","#5a4030"]),drag:.99});
        for(const k of cats)if(!k.down&&Math.hypot(k.x-x,(k.y-y)/.8)<92&&!ai.hit.has(k)){ai.hit.add(k);if(foeHit(k,d))heavy(k)}
        if(d.ai!==ai)return;for(const o of d.rage?[-.42,0,.42]:[0])MAW.line.push({x,y,a:a+o,q:0,o:d,n:0});floatText(d.x,d.y-236,"stuck!","#ffd9a0",true)}
      else if(ty=="mwcharge"){SFX.dash();tone(60,.7,"sawtooth",.08,50);pulse(d.x,d.y,260,"#ff5a3a",.25);burst(d.x,d.y+10,"#e8d6aa",18,260,{life:.5,size:7});addShake(6)}
      else if(ty=="mwroar"||ty=="mwrage"){tone(95,ai.a,"sawtooth",.1,-30);tone(143,ai.a,"square",.03,-50);noise(ai.a,.11,700);addShake(9);
        if(ty=="mwrage"){d.rage=1;d.spd*=1.2;if(d.sp0)d.sp0*=1.2;floatText(d.x,d.y-236,"FURNACE!",MWC,true);pulse(d.x,d.y-40,520,MWC,.5);for(let i=0;i<4;i++)rings.push({x:d.x,y:d.y-10,r:6,max:220+i*70,col:MWC,t:.4+i*.13,m:.4+i*.13,w:9});burst(d.x,d.y-90,MWC,40,420,{glow:true,life:.8,size:8});
          for(const k of cats)if(!k.down&&dist(k,d)<200){const q=dist(k,d)||1;k.vx+=(k.x-d.x)/q*760;k.vy+=(k.y-d.y)/q*760}}}}
    if(ty=="mwcut"){slowly();if(ai.t>.03)for(const k of cats){if(k.down||ai.hit.has(k)||dist(k,d)>=d.r+MWR||Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))>=1.4)continue;if(k.dash>0||k.inv>0)continue;ai.hit.add(k);if(foeHit(k,d)){if(d.ai!==ai)return;heavy(k)}}}
    else if(ty=="mwcharge"){d.vx=c*640;d.vy=s*640*.9;d.trT=(d.trT||0)-dt;if(d.trT<=0){d.trT=.05;trail(d,.35);cracks.push({x:d.x,y:d.y+8,a:a+rnd(-.5,.5),L:rnd(16,34),t:2.4,m:2.4});addShake(2.5);if(d.rage)mwBurn(d.x-c*30,d.y-s*24,d)}
      P({x:d.x+rnd(-20,20),y:d.y+6,vx:-c*120,vy:rnd(-160,-40),grav:500,life:.5,size:rnd(5,9),col:"#e8d6aa"});
      for(const k of cats){if(k.down||ai.hit.has(k)||k.dash>0)continue;if(dist(k,d)<d.r+24){ai.hit.add(k);if(foeHit(k,d)){heavy(k);if(d.ai!==ai)return}}}
      if(ai.t>.1&&!mwFree(d.x+c*42,d.y+s*36)){mwCrash(d);return}}
    else if(ty=="mwroar"){slowly();if(!t.down)ai.a0+=clamp(angDiff(Math.atan2(t.y-d.y,t.x-d.x),a),-1,1)*Math.min(1,dt*(d.rage?1.1:.75));d.fx=c;d.fy=s;addShake(dt*30);
      const R=Math.min(1,ai.t/.28)*330;ai.bT=(ai.bT||0)-dt;if(ai.bT<=0){ai.bT=.075;const q=a+rnd(-.36,.36),r=rnd(90,R);if(R>120)mwBurn(d.x+Math.cos(q)*r,d.y+Math.sin(q)*r*.85,d,rnd(17,23))}
      for(const k of cats){if(k.down)continue;const q=Math.hypot(k.x-d.x,(k.y-d.y)/.85);if(q<R&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<.44+14/Math.max(40,q)&&!(window.STORY&&STORY.on&&apart(d,k)))mwHurt(k,d.x,d.y)}}
    else slowly();
    if(ai.t>=ai.a){if(ty=="mwcharge"){d.vx*=.35;d.vy*=.35}
      if(ty=="mwcut"&&d.rage&&!ai.chain&&dist(d,t)<d.r+MWR+60){startAtk(d,"mwcut",t);d.ai.w=.5;d.ai.chain=1;return}
      ai.st="rec";ai.t=0}}
  if(ai.st=="rec"){slowly();
    if(ty=="mwsmash"&&Math.random()<dt*10)P({x:d.x+Math.cos(ai.a0)*80+rnd(-14,14),y:d.y+Math.sin(ai.a0)*60,vy:-70,life:.6,size:rnd(4,8),col:"#8a8090"});
    if(ai.t>=ai.r)aiReset(d,rnd(.7,1.3)*(d.rage?.7:1))}}
/* fire on the ground: runs, burns, dies down */
function mwStep(dt){if(!MAW.line.length&&!MAW.burn.length)return;
  for(const l of MAW.line){const v=560*dt;l.q+=v;l.n-=v;l.x+=Math.cos(l.a)*v;l.y+=Math.sin(l.a)*v*.9;/* it passes a tree or a stone, but a cliff or the river puts it out */if(mwFree(l.x,l.y))l.off=0;else l.off=(l.off||0)+v;if(l.q>MWL||l.off>64||!dogs.includes(l.o)){l.dead=true;continue}
    if(l.n<=0){l.n=27;mwBurn(l.x,l.y,l.o,24);P({x:l.x,y:l.y-10,vy:-160,life:.4,size:12,col:"#ffd24a",glow:true});cracks.push({x:l.x,y:l.y,a:l.a+rnd(-.4,.4),L:26,t:2.4,m:2.4})}}
  MAW.line=MAW.line.filter(l=>!l.dead);
  for(const b of MAW.burn){b.t-=dt;if(!dogs.includes(b.o))b.t=Math.min(b.t,.4);if(Math.random()<dt*5)P({x:b.x+rnd(-12,12),y:b.y-rnd(6,30),vy:rnd(-90,-40),life:.5,size:rnd(2,5),col:pick([MWC,"#ffd24a"]),glow:true});
    if(b.t>.35&&b.m-b.t>.07)for(const k of cats)if(!k.down&&!(typeof fgCoat=="function"&&fgCoat(k))&&Math.hypot(k.x-b.x,(k.y+6-b.y)/.62)<b.r+7)mwHurt(k,b.x,b.y)}
  MAW.burn=MAW.burn.filter(b=>b.t>0)}
/* ---------- pictures ---------- */
function mawAnim(d){
  const ai=d.ai,S=n=>foeSheet("maw",n),A=ai&&ai.st!="chase"?ai:null;let s;
  if(d.stun>0&&(s=S("hurt")))return{sh:s,f:d.stun>.7?Math.min(6,Math.floor((d.stT||0)*14))+(d.stT>.5?Math.floor(time*4)%2:0):at01(s,1-d.stun/.7,7,s.n)};
  if(A){const p=clamp(A.t/A.w,0,1),r=A.t/Math.max(.05,A.r),e=A.t/A.a;
    if(A.type=="mwcut"&&(s=S("slash1")))return{sh:s,f:A.st=="wind"?at01(s,Math.pow(p,.6),0,s.imp):A.st=="act"?at01(s,e,s.imp,s.imp+4):r<.6?at01(s,r/.6,s.imp+4,s.tail):at01(s,(r-.6)/.4,s.tail,s.n)};
    if(A.type=="mwsmash"&&(s=S("slash2")))return{sh:s,f:A.st=="wind"?at01(s,Math.pow(p,.6),0,s.imp):A.st=="act"?at01(s,e,s.imp,s.imp+2):r<.8?s.imp+2+Math.floor(A.t*7)%4:at01(s,(r-.8)/.2,s.tail-1,s.n)};
    if(A.type=="mwcharge"&&(s=S("dash")))return{sh:s,f:A.st=="wind"?at01(s,p*1.6,0,4):A.st=="act"?4+Math.floor(A.t*17)%9:at01(s,r*2,13,s.n)};
    if(s=S("cast"))return{sh:s,f:A.st=="wind"?at01(s,p,0,s.imp):A.st=="act"?(A.t<.12?s.imp:s.imp+1+Math.floor(A.t*14)%(s.tail-s.imp-2)):at01(s,r,s.tail-1,s.n)}}
  if(!A&&Math.hypot(d.vx,d.vy)>24&&(s=S("run")))return{sh:s,f:Math.floor(d.anim*1.7)%s.n};
  s=S("idle");return s?{sh:s,f:Math.floor(time*11)%s.n}:null}
/* one flame from the same drawn fire the village burns with */
function mwFlame(x,y,z,n,al,rot=0,f=1){const{w,h}=FIRE,s=fireSheet();g.save();g.globalAlpha*=clamp(al,0,1);g.translate(x,y);if(rot)g.rotate(rot);g.scale(f,1);g.drawImage(s,(Math.floor(n)%FIRE.n)*w,0,w,h,-w*z/2,-h*z,w*z,h*z);g.restore()}
function drawBurn(b){const u=clamp((b.m-b.t)/.12,0,1),o=clamp(b.t/.5,0,1),z=b.r/22*1.25*(.35+.65*Math.min(u,o));mwFlame(b.x,b.y+8,z,time*22+b.n,1,0,b.f)}
function mwFloor(){for(const b of MAW.burn){const o=clamp(b.t/.5,0,1);g.save();g.translate(b.x,b.y+4);g.scale(1,.5);g.globalAlpha=.4*o;g.fillStyle="#160a08";g.beginPath();g.arc(0,0,b.r*1.15,0,TAU);g.fill();g.restore();g.save();g.translate(b.x,b.y+4);g.scale(1,.55);glow(0,0,b.r*2.2,MWC,.42*o);g.restore()}}
let drawnBurns=()=>MAW.burn.map(b=>({y:b.y,f:()=>drawBurn(b)}));
/* under him: heat once he is angry */
function mwUnder(d){if(d.rage&&!(d.stun>0)){glow(d.x,d.y-60,150,"#ff4a1a",.26+.08*Math.sin(time*9));if(Math.random()<.35)P({x:d.x+rnd(-50,50),y:d.y-rnd(20,190),vy:rnd(-110,-50),life:.7,size:rnd(2,5),col:pick([MWC,"#ffd24a"]),glow:true})}}
/* FURNACE: at half health the fire in him gets out, straight up from his jaws and high over his head, so it shows from every side */
function mwFount(d){const ai=d.ai||{};if(ai.type!="mwrage"||!(ai.st=="act"||ai.st=="rec"&&ai.t<.3))return;const on=ai.st=="act"?Math.min(1,ai.t/.12):1-ai.t/.3,[mx,my]=mwMouth(d),N=40;g.save();g.imageSmoothingEnabled=false;glow(mx,my,150*on,"#ffb04a",.9*on);
  const V=[];for(let i=0;i<N;i++){const u=(time*1.7+i/N)%1,j=((i*17)%N)/N*2-1;V.push([mx+j*(14+105*u*u)*on+Math.sin(time*9+i)*6*u,my+26-215*Math.pow(u,.85)*on,(.7+1.35*Math.sin(Math.min(1,u*1.35)*Math.PI*.75)),i,u,j])}
  V.sort((p,q)=>q[4]-p[4]);for(const[x,y,z,i,u,j]of V)mwFlame(x,y,z,time*26+i*13,on*Math.min(1,u*7)*(u>.75?(1-u)*4:1),j*.5*u,i%2?1:-1);
  g.globalCompositeOperation="lighter";for(const[x,y,z,i]of V)if(i%3==0)glow(x,y-20,44*z,MWC,.2*on);g.restore()}
/* angry: small flames keep burning on his back and shoulders */
function mwEmber(d){if(!d.rage||d.stun>0||d.dead)return;g.save();g.imageSmoothingEnabled=false;for(let i=0;i<5;i++){const j=(i-2)/2,b=Math.sin(time*7+i*2);mwFlame(d.x+j*46-(d.fx||0)*14,d.y-138+Math.abs(j)*24+b*3,.62+.16*b,time*20+i*7,.9,j*.3,i%2?1:-1)}g.restore()}
/* the flame from his mouth; when he faces away it is drawn behind him, and arcs up over his head so that his own back does not hide it */
function mwFlames(d){const ai=d.ai||{},a=ai.a0;
  if(ai.type=="mwroar"&&ai.st=="act"||ai.type=="mwroar"&&ai.st=="rec"&&ai.t<.25){const on=ai.st=="act"?Math.min(1,ai.t/.22):1-ai.t/.25,[mx,my]=mwMouth(d),L=320*(ai.st=="act"?on:1);g.save();g.imageSmoothingEnabled=false;glow(mx,my,80*on,"#ffb04a",.8*on);
    const N=44,V=[],away=clamp((-Math.sin(a)-.35)*2,0,1);for(let i=0;i<N;i++){const u=(time*1.9+i/N)%1,j=((i*17)%N)/N*2-1,q=a+j*.42*(.35+.65*u),r=30+u*L,k=Math.pow(u,.8),gx=d.x+Math.cos(q)*r,gy=d.y+Math.sin(q)*r*.85-14,x=lerp(mx,gx,k),y=lerp(my,gy,k)-away*(100*Math.sin(Math.min(1,u*1.2)*Math.PI*.8)+16);V.push([x+away*j*34*u,y,(.5+u*1.25)*(1+away*.3),i,u,Math.atan2(gy-my,gx-mx)])}
    V.sort((p,q)=>p[4]-q[4]);/* each tongue points the way it flies, and stands up as it reaches the ground */for(const[x,y,z,i,u,w]of V){const up=angDiff(w,-Math.PI/2);mwFlame(x-Math.cos(w)*22*z,y-Math.sin(w)*22*z*(1-u)+20*z*u,z,time*26+i*13,on*Math.min(1,u*8)*(u>.82?(1-u)*5.5:1),up*(1-u*u*.75),i%2?1:-1)}
    g.globalCompositeOperation="lighter";for(const[x,y,z,i,u]of V)if(i%2)glow(x,y,40*z,MWC,.2*on);g.restore()}}
/* over him: the cut, the flame from his mouth, stars while he is stunned */
function mwOver(d){const ai=d.ai||{},a=ai.a0;
  if(ai.type=="mwcut"&&(ai.st=="act"||ai.st=="rec")){const e=ai.t+(ai.st=="rec"?ai.a:0);if(e<.4){g.save();g.translate(d.x+Math.cos(a)*22,d.y-26+Math.sin(a)*16);g.scale(1,.8);slashSpr(4,0,0,440,a,1,1,ai.chain?-1:1,Math.min(16,3+Math.floor(e/.4*14)));g.restore()}}
  if(!(Math.sin(a)<-.5))mwFlames(d);
  if((ai.type=="mwroar"||ai.type=="mwrage")&&ai.st=="wind"){const[mx,my]=mwMouth(d),p=ai.t/ai.w;glow(mx,my,20+50*p,"#ffa03a",.3+.6*p)}
  if(d.stun>0)for(let i=0;i<3;i++){const q=time*4+i*TAU/3;txt("✦",d.x+Math.cos(q)*44,d.y-206+Math.sin(q)*12,24,"#fff6a0")}}
function mwTele(d){const ai=d.ai;if(!ai||ai.st!="wind")return;const p=clamp(ai.t/ai.w,0,1),a=ai.a0,ty=ai.type,al=.22+.45*p,arc=(R,h,q)=>{g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R,R*.82,0,a-h,a+h);g.closePath();q?g.fill():g.stroke()};
  g.save();g.globalCompositeOperation="lighter";g.fillStyle="rgba(255,70,30,"+al*.8+")";g.strokeStyle="rgba(255,180,120,"+(al+.2)+")";g.lineWidth=3;
  const lane=(q,L,w)=>{g.save();g.translate(d.x,d.y);g.scale(1,.88);g.rotate(Math.atan2(Math.sin(q)/.88,Math.cos(q)));g.fillRect(0,-w,L*p,w*2);g.strokeRect(0,-w,L,w*2);g.restore()};
  if(ty=="mwcut"){arc((d.r+MWR)*p+10,1.4,1);arc(d.r+MWR,1.4)}
  else if(ty=="mwroar"){arc(330*p+10,.42,1);arc(330,.42)}
  else if(ty=="mwcharge")lane(a,620,d.r+8);
  else if(ty=="mwsmash"){for(const o of d.rage?[-.42,0,.42]:[0])lane(a+o,MWL*.8,20);const x=d.x+Math.cos(a)*96,y=d.y+Math.sin(a)*76;for(const[r,f]of[[92*p,1],[92,0]]){g.beginPath();g.ellipse(x,y,r,r*.8,0,0,TAU);f?g.fill():g.stroke()}}
  else{const R=60+150*(1-p);g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,0,TAU);g.stroke()}
  g.restore();if(p<1)txt("!",d.x,d.y-244,36+p*10,ty=="mwcut"?"#fff":MWC)}
/* he is tall: while he fights, the view steps back and leans up toward him */
function mwView(k){const d=dogs.find(z=>isMw(z)&&!z.nap&&!z.dead);if(!d||dist(d,k)>700)return[0,0,1];return[clamp((d.x-k.x)*.22,-120,120),clamp((d.y-k.y)*.25,-80,30)-55,.86]}
/* his long health bar, along the bottom of the screen */
function mwBar(){const d=dogs.find(z=>isMw(z)&&!z.nap),u=MAW.bar=clamp(MAW.bar+(d?1:-1)*UI.dt*3,0,1);if(d){MAW.hp=Math.max(0,d.hp/d.max);MAW.lag=Math.max(MAW.hp,MAW.lag+(MAW.hp-MAW.lag)*(1-Math.exp(-UI.dt*2.2)))}else if(!u){MAW.lag=MAW.hp=1}else MAW.hp=dogs.some(isMw)?MAW.hp:0;if(!u)return;
  const w=TOUCH.on?420:560,y=H-58+(1-out3(u))*110,j=d&&d.flash>0?rnd(-4,4):0;meter(W/2-w/2+j,y,w,34,MAW.hp,d&&d.rage?"#ff7a1f":"#ff2f3f",MAW.lag,2);txt("Iron Maw",W/2,y-6,24,d&&d.rage?"#ffc48a":"#ffb0a0")}
/* he uses all of the game's usual steps, so the rest of it treats him like any other foe */
chooseAtk=(f=>(d,q)=>isMw(d)?mwChoose(d,q):f(d,q))(chooseAtk);
startAtk=(f=>(d,ty,t)=>{f(d,ty,t);if(isMw(d))mwStart(d,ty)})(startAtk);
enemyAct=(f=>(d,t,dt)=>isMw(d)?mwAct(d,t,dt):f(d,t,dt))(enemyAct);
drawTele=(f=>d=>isMw(d)?mwTele(d):f(d))(drawTele);
updateFoes=(f=>dt=>{f(dt);mwStep(dt);for(const d of dogs)if(isMw(d))d.stT=d.stun>0?(d.stT||0)+dt:0})(updateFoes);
foeAnim=(f=>d=>isMw(d)?mawAnim(d):f(d))(foeAnim);
drawDog=(f=>d=>{if(!isMw(d))return f(d);mwUnder(d);const away=d.ai&&Math.sin(d.ai.a0)<-.5;if(away)mwFlames(d);mwFount(d);if(!((d.fy||0)<-.3))mwEmber(d);f(d);if((d.fy||0)<-.3)mwEmber(d);mwOver(d)})(drawDog);
