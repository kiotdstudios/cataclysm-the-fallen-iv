"use strict";
/* RED HOUND, boss of the Great Stump in Timberfall Forest. He cuts gates to hell into the air and fights through them. No fire: black and deep red.
   saw    three cuts with the saw blade; the third one waits, to catch whoever dodges early. Parry it.
   cut    slashes the air and leaves a red tear there. A moment later claws come out of it, and it stays open as a door.
   step   goes in at one tear and comes out swinging at another. The one he will use glows first.
   leash  a chain out of the tear drags the cat in. Slash the chain, or step aside.
   gate   HELLGATE: plants his sword, a ring of teeth lights up under the cat, and a giant hound's head bites up through it. His sword is stuck after that.
   pack   three hounds of red light run out of the tears. Slash them or let them pass.
   wide   once, at half health: tears open all round him and the next Hellgate bites three times.
   Any tear can be slashed shut (two hits). For now he is one front picture (assets/redhound.webp) moved by code; his real moves come from PixelLab later. Place him with spawnDog("redhound",{x,y}). */
const isRh=d=>d.type=="redhound",RHC="#ff2038",RHD="#5a0a18",RH={tear:[],bite:[],run:[],chain:null,bar:0,lag:1,hp:1};
const RHI=new Image();RHI.src="assets/redhound.webp";
Object.assign(AT,{rhsaw:{w:.62,a:.2,r:.2},rhcut:{w:.7,a:.2,r:.55},rhstep:{w:.75,a:.75,r:.75},rhleash:{w:.85,a:.5,r:.7},rhgate:{w:.95,a:1.5,r:2},rhpack:{w:.9,a:.7,r:.7},rhwide:{w:.9,a:.9,r:.4}});
function rhReset(){RH.tear=[];RH.bite=[];RH.run=[];RH.chain=null}
mwReset=(f=>()=>{f();rhReset()})(mwReset);
/* he starts from another foe's sheet of numbers, then becomes himself */
spawnDog=(f=>(t,at)=>{if(t!="redhound")return f(t,at);const m=breakerMet;breakerMet=true;f("breaker",at);breakerMet=m;Object.assign(dogs[dogs.length-1],{type:"redhound",sh:"redhound",hp:36,max:36,spd:96,r:34,sc:2.3})})(spawnDog);
const rhHurt=(k,x,y)=>{if(k.down||k.inv>0||k.dash>0||k.rush)return false;hurtCat(k,{x,y:y+1,vx:0,vy:0,stun:0});burst(k.x,k.y-14,RHC,14,260,{glow:true,life:.45});return true};
const rhSpot=(x,y)=>{for(let i=0;i<30;i++){const a=i*2.4,q=i*7,X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q*.8;if(mwFree(X,Y)&&!RH.tear.some(t=>Math.hypot(t.x-X,t.y-Y)<70))return[X,Y]}return null};
function rhTear(x,y,d,claw=1){const p=rhSpot(x,y);if(!p)return null;if(RH.tear.length>=5)RH.tear.shift().shut=1;const t={x:p[0],y:p[1],t:0,hp:2,claw,o:d,ph:rnd(0,9),life:17};RH.tear.push(t);noise(.3,.06,900);tone(180,.4,"sawtooth",.04,-120);ring(t.x,t.y-46,70,RHC,.35,4);burst(t.x,t.y-46,RHC,14,220,{glow:true,life:.5});return t}
function rhChoose(d,q){
  if(!d.rage&&d.hp<=d.max/2)return"rhwide";if(d.rage==1){d.rage=2;return"rhgate"}
  /* everything that makes sense from here, minus the last two things he did, so the fight never settles into one move */
  const n=RH.tear.filter(t=>!t.shut).length,o=[];if(q<d.r+118)o.push("rhsaw","rhsaw");if(n<4)o.push("rhcut");if(q>100&&q<480)o.push("rhleash");if(q<560)o.push("rhgate");if(n)o.push("rhstep","rhpack");
  const H=d.hist=d.hist||[],m=o.filter(a=>!H.includes(a)),c=pick(m.length?m:o);if(c){H.push(c);if(H.length>2)H.shift()}return c}
function rhStart(d,ty,t){const ai=d.ai;d.lastM=ty;if(d.rage)ai.w*=.86;d.x0=d.x;
  if(ty=="rhstep"){const L=RH.tear.filter(z=>!z.shut&&z.t>.4),far=L.slice().sort((a,b)=>dist(a,t)-dist(b,t));ai.out=far[0]||null;if(!ai.out){const a=rnd(0,TAU);ai.out=rhTear(t.x+Math.cos(a)*120,t.y+Math.sin(a)*90,d,0)}if(ai.out)ai.out.hot=ai.w+.45}
  if(ty=="rhgate"||ty=="rhwide"){tone(58,ai.w,"sawtooth",.06,40);noise(ai.w*.8,.03,400)}
  if(ty=="rhleash")tone(300,.4,"square",.02,200)}
/* one bite of the Hellgate: the ring follows the cat, stops, and shuts */
const rhBite=(k,d,o={})=>{RH.bite.push(Object.assign({x:k.x,y:k.y,k,t:0,f:.62,l:.42,r:104,o:d},o));tone(90,.6,"sawtooth",.05,60)};
function rhAct(d,t,dt){
  const ai=d.ai,ty=ai.type;ai.t+=dt;const slowly=()=>{d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt)};
  if(ai.st=="wind"){if(ai.t<ai.w*.7)ai.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0);slowly();
    if((ty=="rhgate"||ty=="rhwide"||ty=="rhpack")&&Math.random()<dt*50){const q=rnd(0,TAU),r=rnd(60,120);P({x:d.x+Math.cos(q)*r,y:d.y-50+Math.sin(q)*r,vx:-Math.cos(q)*r*2.6,vy:-Math.sin(q)*r*2.6,life:.34,size:rnd(3,6),col:pick([RHC,"#ff8a90"]),glow:true,drag:1})}
    if(ty=="rhstep")d.ghostA=1-clamp((ai.t/ai.w-.45)/.55,0,1);
    if(ai.t>=ai.w){ai.st="act";ai.t=0;ai.fired=false}}
  if(ai.st=="act"){const a=ai.a0,c=Math.cos(a),s=Math.sin(a);
    if(!ai.fired){ai.fired=true;
      if(ty=="rhsaw"){SFX.dash();tone(140,.2,"sawtooth",.06,-60);noise(.2,.08,1400);d.vx=c*(ai.n==3?560:400);d.vy=s*(ai.n==3?480:340);addShake(ai.n==3?7:3);gust(d.x+c*70,d.y+s*50,220,c*300,s*300)}
      else if(ty=="rhcut"){noise(.2,.09,2200);d.vx=c*160;d.vy=s*140;addShake(4);const q=clamp(dist(d,t),110,260);rhTear(d.x+c*(q+34),d.y+s*(q+34)-6,d);if(d.rage)rhTear(d.x+Math.cos(a+.9)*q,d.y+Math.sin(a+.9)*q,d)}
      else if(ty=="rhleash"){RH.chain={o:d,a,q:0,t:0,st:0};noise(.3,.08,3200);tone(500,.25,"square",.03,-300)}
      else if(ty=="rhgate"){SFX.boom();tone(46,.6,"sine",.12,-14);addShake(14);stop(.06);splat(d.x+30,d.y+6,"#1a0408",1.8,9);ring(d.x,d.y,170,RHC,.45,9);pulse(d.x,d.y,360,RHC,.35);for(let i=0;i<8;i++)cracks.push({x:d.x+rnd(-24,24),y:d.y+rnd(-10,14),a:rnd(0,TAU),L:rnd(40,90),t:3,m:3});
        ai.b=0;ai.N=d.rage?3:1;ai.a=ai.N>1?2.6:1.35}
      else if(ty=="rhpack"){const L=RH.tear.filter(z=>!z.shut&&z.t>.3);for(let i=0;i<3;i++){const z=L[i%Math.max(1,L.length)]||{x:d.x+Math.cos(i*2.1)*120,y:d.y+Math.sin(i*2.1)*90};RH.run.push({x:z.x,y:z.y,d:.55+i*.38,t:0,k:t,a:Math.atan2(t.y-z.y,t.x-z.x),v:0,o:d,i})}tone(420,.6,"sawtooth",.04,-220);noise(.5,.05,700)}
      else if(ty=="rhwide"){d.rage=1;d.spd*=1.18;addShake(16);SFX.boom();tone(80,1,"sawtooth",.1,-30);floatText(d.x,d.y-170,"THE GATES ARE OPEN",RHC,true);pulse(d.x,d.y-40,620,RHC,.5);for(let i=0;i<4;i++){rings.push({x:d.x,y:d.y-10,r:6,max:200+i*70,col:RHC,t:.4+i*.13,m:.4+i*.13,w:8});const q=i*TAU/4+.7;rhTear(d.x+Math.cos(q)*210,d.y+Math.sin(q)*140,d,0)}for(const k of cats)if(!k.down&&dist(k,d)<190){const q=dist(k,d)||1;k.vx+=(k.x-d.x)/q*760;k.vy+=(k.y-d.y)/q*760}}}
    if(ty=="rhsaw"){slowly();for(const k of cats){if(k.down||ai.hit.has(k)||k.dash>0||k.inv>0||dist(k,d)>=d.r+108||Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))>=1.25)continue;ai.hit.add(k);if(foeHit(k,d)){if(d.ai!==ai)return;if(ai.n==3)heavy(k)}}
      if(ai.t>=ai.a&&(ai.n||1)<3){const n=(ai.n||1)+1;startAtk(d,"rhsaw",t);d.ai.n=n;/* the third one hangs in the air */d.ai.w=n==3?rnd(.66,.92):.3;return}}
    else if(ty=="rhstep"){slowly();const o=ai.out;if(ai.t<.42||!o){d.ghostA=0;d.inv=1;if(!o&&ai.t>.4)d.ghostA=null}
      else if(!ai.came){ai.came=1;d.x=o.x;d.y=o.y+6;d.ghostA=null;ai.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0);d.vx=d.fx*330;d.vy=d.fy*280;SFX.dash();noise(.2,.09,1500);addShake(6);burst(o.x,o.y-40,RHC,24,320,{glow:true,life:.5});ring(o.x,o.y-20,130,RHC,.3,7)}
      else if(ai.t<.64)for(const k of cats)if(!k.down&&!ai.hit.has(k)&&!(k.dash>0)&&!(k.inv>0)&&dist(k,d)<d.r+92){ai.hit.add(k);if(foeHit(k,d)){if(d.ai!==ai)return;heavy(k)}}}
    else if(ty=="rhgate"){slowly();const gap=ai.N>1?.62:9;if(ai.b<ai.N&&ai.t>=ai.b*gap){const last=ai.N>1&&ai.b==ai.N-1;rhBite(t,d,last?{lead:.34,r:122}:ai.N>1?{f:.4,l:.38}:{});ai.b++}}
    else slowly();
    if(ai.t>=ai.a){d.ghostA=null;ai.st="rec";ai.t=0;if(ty=="rhgate")floatText(d.x,d.y-160,"stuck!","#ffb0b8",true)}}
  if(ai.st=="rec"){slowly();if(ai.t>=ai.r)aiReset(d,rnd(.55,1.15)*(d.rage?.75:1))}}
/* a cat's swing counts once for each tear, chain or hound */
const rhSwing=k=>k.atk>0&&!k.down;
function rhStep(dt){const B=dogs.find(d=>isRh(d)&&!d.dead),on=B&&!B.nap;for(const d of dogs)if(isRh(d)){d.hopT=9;if(d.ai.type!="rhstep"||d.ai.st=="chase")d.ghostA=null;if(d.stun>0)d.ghostA=null}
  if(!RH.tear.length&&!RH.bite.length&&!RH.run.length&&!RH.chain)return;
  for(const t of RH.tear){t.t+=dt;t.hot=Math.max(0,(t.hot||0)-dt);if(!on||t.t>t.life)t.shut=t.shut||1;if(t.shut){t.shut+=dt*3.5;continue}
    if(Math.random()<dt*9)P({x:t.x+rnd(-12,12),y:t.y-rnd(10,90),vx:rnd(-20,20),vy:rnd(-50,-10),life:.6,size:rnd(2,4),col:pick([RHC,"#ff8a90","#8a1024"]),glow:true});
    /* claws, once */if(t.claw&&t.t>.95){if(!t.did){t.did=1;noise(.18,.09,1800);tone(120,.2,"sawtooth",.05,80);addShake(4)}if(t.t<1.2)for(const k of cats)if(Math.hypot(k.x-t.x,(k.y-t.y)/.8)<84&&!t.hit){if(rhHurt(k,t.x,t.y))t.hit=1}}
    for(const k of cats)if(rhSwing(k)&&t.sw!==k.swAt&&Math.hypot(k.x+(k.fx||0)*30-t.x,k.y+(k.fy||0)*24-t.y)<82&&t.t>.25){t.sw=k.swAt==null?time:k.swAt;if(time<(t.cd||0))continue;t.cd=time+.2;t.hp--;t.j=.2;SFX.hit();burst(t.x,t.y-46,"#ffd0d4",10,240,{glow:true,life:.35});if(t.hp<=0){t.shut=1;floatText(t.x,t.y-104,"Gate closed","#ffd0d4",true);ring(t.x,t.y-46,90,"#fff",.3,5);tone(660,.25,"triangle",.06,200)}}
    t.j=Math.max(0,(t.j||0)-dt)}
  RH.tear=RH.tear.filter(t=>!(t.shut>2));
  for(const b of RH.bite){b.t+=dt;if(!on){b.dead=1;continue}if(b.t<b.f&&b.k){const u=1-Math.exp(-dt*9),L=b.lead||0;b.x+=(b.k.x+b.k.vx*L-b.x)*u;b.y+=(b.k.y+b.k.vy*L-b.y)*u}
    if(b.t>=b.f+b.l&&!b.did){b.did=1;SFX.boom();tone(70,.35,"sawtooth",.1,-30);addShake(15);stop(.05);ring(b.x,b.y,b.r*1.5,RHC,.35,8);burst(b.x,b.y-20,RHC,30,380,{glow:true,life:.6,size:7});burst(b.x,b.y,"#a07040",14,300,{life:.6,size:7});for(let i=0;i<6;i++)cracks.push({x:b.x+rnd(-30,30),y:b.y+rnd(-16,16),a:rnd(0,TAU),L:rnd(30,70),t:3,m:3});
      for(const k of cats)if(Math.hypot(k.x-b.x,(k.y-b.y)/.72)<b.r&&!(k.down||k.inv>0||k.dash>0||k.rush)){if(dm().red>1&&k.hp>1&&!k.shield)k.hp--;rhHurt(k,b.x,b.y);heavy(k)}}
    if(b.t>b.f+b.l+.6)b.dead=1}
  RH.bite=RH.bite.filter(b=>!b.dead);
  for(const h of RH.run){if(!on)h.dead=1;h.t+=dt;if(h.t<h.d){h.a=Math.atan2(h.k.y-h.y,h.k.x-h.x);continue}if(!h.go){h.go=1;tone(260,.2,"sawtooth",.05,-90);burst(h.x,h.y-24,RHC,12,220,{glow:true,life:.4})}h.x+=Math.cos(h.a)*430*dt;h.y+=Math.sin(h.a)*430*.9*dt;if(Math.random()<dt*40)P({x:h.x,y:h.y-rnd(6,40),vx:0,vy:-20,life:.4,size:rnd(3,6),col:RHC,glow:true});
    for(const k of cats){if(rhSwing(k)&&Math.hypot(k.x+(k.fx||0)*34-h.x,k.y+(k.fy||0)*28-h.y)<74){h.dead=1;SFX.hit();stop(.03);burst(h.x,h.y-24,"#ffd0d4",20,300,{glow:true,life:.45});floatText(h.x,h.y-70,"cut!","#ffd0d4")}else if(!h.hit&&Math.hypot(k.x-h.x,k.y-h.y)<38&&rhHurt(k,h.x-Math.cos(h.a)*20,h.y-Math.sin(h.a)*20))h.hit=1}
    if(h.t>h.d+1.5)h.dead=1}
  RH.run=RH.run.filter(h=>!h.dead);
  const C=RH.chain;if(C){C.t+=dt;const d=C.o,k=C.k||cats[0];if(!on||d.stun>0||C.t>1.1){RH.chain=null}else if(C.st==0){C.q+=1500*dt;const x=d.x+Math.cos(C.a)*C.q,y=d.y+Math.sin(C.a)*C.q;for(const z of cats)if(!z.down&&Math.hypot(z.x-x,z.y-y)<46){if(z.dash>0||z.inv>0||z.rush)continue;C.st=1;C.k=z;C.t=.2;SFX.hit();floatText(z.x,z.y-76,"Slash the chain!","#ffd0d4",true);break}if(C.q>470)C.st=2}
    else if(C.st==1){const q=dist(k,d)||1;if(rhSwing(k)&&C.t>.26){RH.chain=null;d.stun=1.1;aiReset(d,.8);SFX.parry();stop(.05);floatText(k.x,k.y-76,"CHAIN CUT!","#fff",true);burst((k.x+d.x)/2,(k.y+d.y)/2-20,"#ffd0d4",22,320,{glow:true,life:.5});return}
      if(q>86){k.vx=(d.x-k.x)/q*470;k.vy=(d.y-k.y)/q*470}else{RH.chain=null;startAtk(d,"rhsaw",k);d.ai.n=3;d.ai.w=.5}}
    else{C.q-=1700*dt;if(C.q<0)RH.chain=null}}}
/* ---------- pictures ---------- */
/* he is a single picture, so the life is in how it moves: he breathes, leans back before a blow, and is thrown forward by it */
function rhDraw(d){if(!RHI.naturalWidth)return;const ai=d.ai||{},w=RHI.naturalWidth,h=RHI.naturalHeight,z=d.sc,p=ai.w?clamp(ai.t/ai.w,0,1):0,W0=ai.st=="wind",A=ai.st=="act",R_=ai.st=="rec",ty=ai.type,fl=(d.fx||0)<-.15?-1:(d.fx||0)>.15?1:d.fl||1;d.fl=fl;let dx=0,dy=0,rot=0,sx=1,sy=1,al=d.ghostA==null?1:d.ghostA;
  const mv=Math.hypot(d.vx,d.vy);if(ai.st=="chase"&&mv>24){dy=-Math.abs(Math.sin(time*9))*7;rot=Math.sin(time*9)*.05}else{sy=1+Math.sin(time*2.6)*.014;sx=2-sy}
  if(W0){const e=Math.pow(p,.6);rot=-.17*e*fl;dx=-(d.fx||0)*14*e;dy=-(ty=="rhgate"||ty=="rhwide")*34*e;sy=1+.05*e;sx=1-.03*e;if(p>.8)dx+=rnd(-2,2)}
  if(A){const e=Math.min(1,ai.t/.12);if(ty=="rhsaw"||ty=="rhcut"||ty=="rhstep"){rot=lerp(-.17,.24,e)*fl;dx=(d.fx||0)*16*e}else if(ty=="rhgate"){rot=.1*fl;dy=lerp(-34,8,e);sy=lerp(1.05,.93,e);sx=2-sy}else{sy=1.04;dx=rnd(-2,2)}}
  if(R_&&ty=="rhgate"){rot=.12*fl+Math.sin(time*16)*.02;dy=8;sy=.96}
  if(d.stun>0){rot=Math.sin(time*9)*.09;dy=4;sy=.95}
  if(d.nap){rot=0;dy=0}
  if(!(al<.05))shadow(d.x,d.y+8,d.r*1.5,.4*al);
  if(d.rage&&al>.1&&!(d.stun>0)){glow(d.x,d.y-60,130,RHC,.26+.08*Math.sin(time*9));if(Math.random()<.3)P({x:d.x+rnd(-44,44),y:d.y-rnd(10,130),vy:rnd(-90,-40),life:.6,size:rnd(2,5),col:pick([RHC,"#ff8a90"]),glow:true})}
  const one=(im,a)=>{g.save();g.translate(d.x+dx,d.y+12+dy);g.rotate(rot);g.scale(fl*sx*(1+d.sq*.2),sy*(1-d.sq*.18)*(d.spawn>0?1-d.spawn:1));g.globalAlpha*=a;g.drawImage(im,-w*z/2+9*z,-h*z,w*z,h*z);g.restore()};
  g.save();g.imageSmoothingEnabled=false;if(al>0){one(RHI,al);const f=d.flash>0?.8:W0&&p>.8&&Math.floor(time*16)%2==0?.45:0;if(f)one(silhouette(RHI,d.flash>0?"#ffffff":"#ff5a68").img,f*al)}g.restore();
  /* the red cuts */
  if((ty=="rhsaw"||ty=="rhcut"||ty=="rhstep"&&ai.came)&&(A||R_)){const e=ty=="rhstep"?ai.t-.42+(R_?ai.a:0):ai.t+(R_?ai.a:0);if(e>=0&&e<.34){g.save();g.translate(d.x+Math.cos(ai.a0)*24,d.y-26+Math.sin(ai.a0)*16);g.scale(1,.82);rhSlash(ai.n==3||ty=="rhstep"?430:350,ai.a0,1,1,ai.n==2?-1:1,Math.min(16,3+Math.floor(e/.34*14)));g.restore();glow(d.x+Math.cos(ai.a0)*70,d.y-20+Math.sin(ai.a0)*50,120,RHC,.4*(1-e/.34))}}
  if(d.stun>0)for(let i=0;i<3;i++){const q=time*4+i*TAU/3;txt("✦",d.x+Math.cos(q)*36,d.y-146+Math.sin(q)*10,22,"#fff6a0")}}
/* the steel slash, dyed the colour of his gates */
let rhDye=null;function rhSlash(sz,rot,al,sx,sy,fr){const A=IMG.slashA;if(!A)return slashSpr(4,0,0,sz,rot,al,sx,sy,fr);if(!rhDye){const[k,x]=mkc(A.width,A.height);x.drawImage(A,0,0);x.globalCompositeOperation="multiply";x.fillStyle="#ff2840";x.fillRect(0,0,k.width,k.height);x.globalCompositeOperation="destination-in";x.drawImage(A,0,0);rhDye=k}IMG.slashA=rhDye;try{slashSpr(4,0,0,sz,rot,al,sx,sy,fr)}finally{IMG.slashA=A}}
/* a tear: a jagged black slit with a burning red edge */
function rhTearDraw(t){const o=t.shut?Math.max(0,1-(t.shut-1)*1.2):Math.min(1,t.t/.18),hot=t.hot>0?.5+.5*Math.sin(time*26):0,H=136*(t.shut?1:.5+.5*o),j=t.j>0?rnd(-5,5):0,wd=(21+4*Math.sin(time*4+t.ph)+hot*9)*o;if(o<=0)return;
  g.save();g.translate(t.x+j,t.y);g.scale(1,.42);glow(0,0,86,RHC,.4*o+.3*hot);g.restore();glow(t.x+j,t.y-66,96+hot*40,RHC,(.42+.3*hot)*o);
  for(const[k,c]of[[1.55,"#ff5a68"],[1.2,RHC],[.8,"#22030a"],[.42,"#050103"]]){g.fillStyle=c;for(let y=0;y<H;y+=4){const v=y/H,q=Math.sin(v*Math.PI)*wd*k+(k>1?1.5:0),m=Math.sin(v*9+t.ph)*7+(Math.floor(v*7)%2?3:-3);if(q>.8)g.fillRect(Math.round(t.x+j+m-q),Math.round(t.y-6-y),Math.round(q*2),4)}}
  /* eyes in the dark, then the claws */if(t.claw&&t.t>.35&&!t.did&&!t.shut){g.fillStyle="#ffd0d4";for(const s of[-1,1])g.fillRect(Math.round(t.x+s*8-2),Math.round(t.y-84),5,4)}
  if(t.did&&t.t<1.35){const e=clamp((t.t-.95)/.4,0,1);for(let i=0;i<3;i++){const a=-.5+i*.5+(i-1)*.1;for(const s of[-1,1])vfx(3,t.x+s*(24+e*26),t.y-34+i*14,96,(s<0?Math.PI:0)+a*.5,1-e)}g.save();g.globalCompositeOperation="lighter";g.strokeStyle="rgba(255,60,80,"+(1-e)+")";g.lineWidth=6;for(const s of[-1,1])for(let i=0;i<3;i++){g.beginPath();g.moveTo(t.x+s*10,t.y-70+i*20);g.quadraticCurveTo(t.x+s*(50+e*20),t.y-76+i*20,t.x+s*(66+e*22),t.y-30+i*18);g.stroke()}g.restore()}}
/* what lies on the ground: the ring of teeth, and the warnings */
function rhFloor(){for(const b of RH.bite){const T=b.f+b.l,u=clamp(b.t/T,0,1),o=b.did?clamp(1-(b.t-T-.2)/.4,0,1):1,lock=b.t>=b.f,R=b.r;g.save();g.translate(b.x,b.y+4);g.scale(1,.62);g.globalAlpha=(.35+.5*u)*o;g.fillStyle="#120206";g.beginPath();g.arc(0,0,R*(lock?1:.55+.45*u),0,TAU);g.fill();g.globalAlpha=o;g.strokeStyle=lock&&!b.did&&Math.floor(time*22)%2?"#ffd0d4":RHC;g.lineWidth=5;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();
    /* teeth all round, growing inwards as time runs out */const L=lerp(12,b.did?R*.9:R*.5,u*u);for(let i=0;i<18;i++){const a=i/18*TAU,q=.12;g.fillStyle=i%2?"#f4e4d8":"#d8b8a8";g.beginPath();g.moveTo(Math.cos(a-q)*R,Math.sin(a-q)*R);g.lineTo(Math.cos(a+q)*R,Math.sin(a+q)*R);g.lineTo(Math.cos(a)*(R-L),Math.sin(a)*(R-L));g.fill()}g.restore();glow(b.x,b.y,R*1.5,RHC,(.2+.35*u)*o)}
  for(const h of RH.run)if(h.t<h.d){const u=h.t/h.d;g.save();g.translate(h.x,h.y);g.scale(1,.9);g.rotate(h.a);g.globalCompositeOperation="lighter";g.fillStyle="rgba(255,32,56,"+(.12+.25*u)+")";g.fillRect(0,-16,560*u,32);g.restore()}}
/* the giant head that comes up through the ring: his own face, huge and burning red */
function rhHead(b){const T=b.f+b.l,e=b.t-T+.09;if(e<0||!RHI.naturalWidth)return;const up=out3(clamp(e/.13,0,1))*(1-clamp((e-.36)/.3,0,1)),z=b.r/104*6,sw=46,sh=33,x=b.x,y=b.y+20;if(up<=0)return;g.save();g.imageSmoothingEnabled=false;g.beginPath();g.rect(x-260,y-420,520,420);g.ellipse(x,y,b.r,b.r*.5,0,0,TAU);g.clip();const Y=y+30-sh*z*up,shk=e<.3?rnd(-4,4):0;
  g.globalAlpha=.96;g.drawImage(RHI,3,0,sw,sh,x-sw*z/2+shk,Y,sw*z,sh*z);g.globalCompositeOperation="source-atop";g.globalCompositeOperation="lighter";g.globalAlpha=.4;g.drawImage(silhouette(RHI,"#a00820").img,3,0,sw,sh,x-sw*z/2+shk,Y,sw*z,sh*z);g.restore();glow(x,y-90*up,170,RHC,.5*up);
  /* the lower teeth close in front */g.save();for(let i=0;i<9;i++){const u=(i-4)/4,X=x+u*b.r*.86,H=(58-Math.abs(u)*20)*up,Yb=y+Math.sqrt(Math.max(0,1-u*u*.74))*b.r*.42;g.fillStyle=INK;g.beginPath();g.moveTo(X-15,Yb+3);g.lineTo(X+15,Yb+3);g.lineTo(X,Yb-H-5);g.fill();g.fillStyle=i%2?"#f4e4d8":"#dcc0b0";g.beginPath();g.moveTo(X-11,Yb);g.lineTo(X+11,Yb);g.lineTo(X,Yb-H);g.fill()}g.restore()}
function rhRunDraw(h){const S=AN.hound&&AN.hound.gallop;if(!S||h.t<h.d-.25)return;const o=h.t<h.d?1-(h.d-h.t)/.25:clamp((h.d+1.5-h.t)*4,0,1),M=silhouette(S.img,RHD),L=silhouette(S.img,"#ff4a5a"),fr=Math.floor(time*18+h.i*3)%S.n,c=Math.cos(h.a),s=Math.sin(h.a);shadow(h.x,h.y+8,30,.3*o);glow(h.x,h.y-22,62,RHC,.45*o);sprite(Object.assign({},S,{img:L.img,flash:L.img}),h.x,h.y,c,s,fr,1.78,1,1,false,.8*o);sprite(Object.assign({},S,{img:M.img,flash:M.img}),h.x,h.y,c,s,fr,1.6,1,1,false,.92*o)}
function rhChain(){const C=RH.chain;if(!C)return;const d=C.o,k=C.k,x1=d.x,y1=d.y-52,x2=C.st==1?k.x:d.x+Math.cos(C.a)*C.q,y2=C.st==1?k.y-24:d.y+Math.sin(C.a)*C.q-24,L=Math.hypot(x2-x1,y2-y1),n=Math.floor(L/15),a=Math.atan2(y2-y1,x2-x1);for(let i=0;i<=n;i++){const u=i/Math.max(1,n),x=lerp(x1,x2,u),y=lerp(y1,y2,u)+Math.sin(u*Math.PI)*(C.st==1?6:16)+Math.sin(u*14+time*40)*2;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=INK;g.fillRect(-9,-6,18,12);g.fillStyle=i%2?"#8a1c30":"#c4384c";g.fillRect(-7,-4,14,8);g.fillStyle="#2a0610";if(i%2)g.fillRect(-3,-1,6,3);g.restore()}glow(x2,y2,46,RHC,.6)}
function rhTele(d){const ai=d.ai;if(!ai||ai.st!="wind")return;const p=clamp(ai.t/ai.w,0,1),a=ai.a0,ty=ai.type,al=.2+.4*p;g.save();g.globalCompositeOperation="lighter";g.fillStyle="rgba(255,30,60,"+al*.8+")";g.strokeStyle="rgba(255,150,160,"+(al+.2)+")";g.lineWidth=3;
  if(ty=="rhsaw"){const R=d.r+108;for(const[q,f]of[[R*p,1],[R,0]]){g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,q,q*.82,0,a-1.2,a+1.2);g.closePath();f?g.fill():g.stroke()}}
  else if(ty=="rhleash"){g.translate(d.x,d.y);g.scale(1,.95);g.rotate(a);g.fillRect(0,-15,470*p,30);g.strokeRect(0,-15,470,30)}
  else if(ty=="rhgate"||ty=="rhwide"||ty=="rhpack"){const R=60+130*(1-p);g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,0,TAU);g.stroke()}
  g.restore();if(p<1&&ty!="rhstep")txt("!",d.x,d.y-160,32+p*10,ty=="rhsaw"?"#fff":RHC)}
function rhBar(){const d=dogs.find(z=>isRh(z)&&!z.nap&&!z.dead),u=RH.bar=clamp(RH.bar+(d?1:-1)*UI.dt*3,0,1);if(d){RH.hp=Math.max(0,d.hp/d.max);RH.lag=Math.max(RH.hp,RH.lag+(RH.hp-RH.lag)*(1-Math.exp(-UI.dt*2.2)))}else if(!u){RH.lag=RH.hp=1}else RH.hp=dogs.some(isRh)?RH.hp:0;if(!u)return;const w=TOUCH.on?420:560,y=H-58+(1-out3(u))*110;meter(W/2-w/2+(d&&d.flash>0?rnd(-4,4):0),y,w,34,RH.hp,d&&d.rage?"#ff2038":"#c41830",RH.lag,2);txt("Red Hound",W/2,y-6,24,"#ffb0b8")}
mwBar=(f=>()=>{f();rhBar()})(mwBar);
/* ---------- plugging him in ---------- */
chooseAtk=(f=>(d,q)=>isRh(d)?rhChoose(d,q):f(d,q))(chooseAtk);
startAtk=(f=>(d,ty,t)=>{f(d,ty,t);if(isRh(d))rhStart(d,ty,t)})(startAtk);
enemyAct=(f=>(d,t,dt)=>isRh(d)?rhAct(d,t,dt):f(d,t,dt))(enemyAct);
drawTele=(f=>d=>isRh(d)?rhTele(d):f(d))(drawTele);
updateFoes=(f=>dt=>{f(dt);rhStep(dt)})(updateFoes);
drawDog=(f=>d=>isRh(d)?rhDraw(d):f(d))(drawDog);
/* nothing can touch him while he is between two gates; and he is too heavy to be thrown about */
dmgDog=(f=>(d,n,by,kx,ky,s)=>{if(!isRh(d))return f(d,n,by,kx,ky,s);if(d.ghostA!=null&&d.ghostA<.3)return;f(d,n,by,(kx||0)*.14,(ky||0)*.14,s)})(dmgDog);
/* beaten, he is dragged down through his own gate */
slice=(f=>(d,kx,ky)=>{if(!isRh(d))return f(d,kx,ky);rhReset();RH.fall={x:d.x,y:d.y,t:0,fl:d.fl||1,sc:d.sc};splat(d.x,d.y,"#3a0610",3,16);pulse(d.x,d.y,600,RHC,.5)})(slice);
function rhFall(){const F=RH.fall;if(!F)return;F.t+=UI.dt;const u=clamp((F.t-.5)/1.5,0,1);if(F.t>2.5){RH.fall=null;return}const z=F.sc,w=RHI.naturalWidth,h=RHI.naturalHeight,o=clamp(F.t*3,0,1)*clamp((2.5-F.t)*3,0,1);g.save();g.translate(F.x,F.y+6);g.scale(1,.5);g.globalAlpha=o;g.fillStyle="#0a0104";g.beginPath();g.arc(0,0,86,0,TAU);g.fill();g.strokeStyle=RHC;g.lineWidth=6;g.stroke();g.restore();glow(F.x,F.y,130,RHC,.5*o);g.save();g.imageSmoothingEnabled=false;g.beginPath();g.rect(F.x-220,F.y-300,440,300);g.ellipse(F.x,F.y+6,84,42,0,0,Math.PI);g.clip();g.translate(F.x+rnd(-2,2),F.y+12+u*h*z*1.1);g.rotate(Math.sin(F.t*8)*.06);g.scale(F.fl,1);g.drawImage(RHI,-w*z/2+9*z,-h*z,w*z,h*z);g.restore();
  /* red hands of light pull at him */if(Math.random()<.5)P({x:F.x+rnd(-70,70),y:F.y+rnd(-10,16),vy:rnd(-130,-40),life:.6,size:rnd(3,6),col:RHC,glow:true})}
mwFloor=(f=>()=>{f();rhFloor()})(mwFloor);
drawnBurns=(f=>()=>f().concat(RH.tear.map(t=>({y:t.y,f:()=>rhTearDraw(t)})),RH.bite.map(b=>({y:b.y+b.r*.3,f:()=>rhHead(b)})),RH.run.map(h=>({y:h.y,f:()=>rhRunDraw(h)})),RH.chain?[{y:Math.max(RH.chain.o.y,cats[0]?cats[0].y:0)+1,f:rhChain}]:[],RH.fall?[{y:RH.fall.y,f:rhFall}]:[]))(drawnBurns);
