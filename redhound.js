"use strict";
/* RED HOUND, boss of the Great Stump in Timberfall Forest. He cuts gates into the air and hunts through them. No fire: black and deep red.
   step   GATE HUNT, his main game: into the nearest gate, out of another one swinging, back in, out again. The gate he will come out of glows; cut it while he is inside and he falls out, stunned.
   cut    opens gates: one near the cat and one near himself. No gates, no teleporting, so cutting them shut is how you beat him.
   leash  chains in two parts: every open gate throws a chain that ties the cat up, then he throws his own and drags it in. Slash to cut free.
   fall   in at one gate and out of the sky, sword first. His sword is stuck after that.
   gate   HELLGATE: he cuts the ground itself open under the cat and a storm of red blades comes up.
   saw    three cuts with the saw blade; the third one waits, to catch whoever dodges early.
   wide   once, at half health: gates open all round him and the hunt gets longer and faster.
   A gate takes two hits, a glowing one takes one. Shut the last one and he staggers.
   His moves are PixelLab strips (assets/anim/rh_*, "_b" from behind), his gates and the Hellgate are rhv_*, slashes and chains rh_fx; assets/redhound.webp stands in until they have loaded. Place him with spawnDog("redhound",{x,y}). */
const isRh=d=>d.type=="redhound",RHC="#ff2038",RHD="#5a0a18",RH={tear:[],bite:[],ch:[],bar:0,lag:1,hp:1};
/* his PixelLab moves: strips of 256 by 160 pictures, feet on line 154, body in the middle (128). "_b" is the same move seen from behind. They load the first time he is needed */
const RHA={},RHN=["idle","run","windup","slash","back","plunge","stuck","land","throw","yank","stun","hurt","roar"];let rhAsk=0;
function rhLoad(){if(rhAsk)return;rhAsk=1;for(const n of RHN)for(const b of n=="roar"?[""]:n=="run"?["","_b","_f"]:["","_b"]){const i=new Image();i.onload=()=>{RHA[n+b]={img:i,n:Math.round(i.naturalWidth/256)}};i.src="assets/anim/rh_"+n+b+".webp"}
  for(const n of["g_open","g_loop","g_eyes","g_break","h_open","h_burst","h_storm","s_loop"]){const i=new Image();i.onload=()=>{RHA[n]={img:i,n:Math.round(i.naturalWidth/172)}};i.src="assets/anim/rhv_"+n+".webp"}
  const f=new Image();f.onload=()=>{RHA.fx={img:f}};f.src="assets/rh_fx.webp"}
/* one picture of an effect: cells of 172 by 192, (ax,ay) of the cell lands on x,y */
function rhFx(n,i,x,y,z,ax,ay,al=1,white){const S=RHA[n];if(!S||al<=0)return false;i=clamp(Math.floor(i),0,S.n-1);g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.drawImage(white?rhTint(S,"#ffe0e4"):S.img,i*172,0,172,192,Math.round(x-ax*z),Math.round(y-ay*z),172*z,192*z);g.restore();return true}
/* a great crimson cut (three sorts on the sheet): it sweeps open, holds, and is eaten away from the tail */
function rhArc(k,sz,rot,u,dir=1){const S=RHA.fx;if(!S||u<0||u>=1)return;const cx=[60,290,520][k],x0=[48,268,498][k],w=[150,168,166][k],z=sz/260,A=1.75,h=out3(clamp(u/.3,0,1)),t=clamp((u-.45)/.55,0,1),a=-A+2*A*t*t,b=-A+2*A*h;g.save();g.rotate(rot);g.scale(z,z*dir);g.imageSmoothingEnabled=false;g.beginPath();g.moveTo(-60,0);for(let i=0;i<=12;i++){const q=a+(b-a)*i/12;g.lineTo(-60+Math.cos(q)*330,Math.sin(q)*330)}g.closePath();g.clip();g.globalAlpha*=1-t*t*.7;g.drawImage(S.img,x0,4,w,232,x0-cx,-116,w,232);g.restore()}
if(/try=timber/.test(location.search))rhLoad();
/* Locomotion is driven by travelled ground distance, not time multiplied by
   a changing velocity. No phase advance while blocked, stunned or teleporting. */
function rhStride(d,dt){
  const prev=d.rhPos,dx=prev?d.x-prev[0]:0,dy=prev?d.y-prev[1]:0,dist=Math.hypot(dx,dy);
  d.rhPos=[d.x,d.y];const ground=(d.nap||d.ai.st==="chase")&&!(d.stun>0)&&!d.lift&&(d.ghostA==null||d.ghostA>=.95);
  d.rhMoving=!!(ground&&dist>.05&&dist<=Math.max(35,dt*400));
  if(d.rhMoving)d.rhPhase=((d.rhPhase||0)+dist/92)%1;
}
/* which way he is seen: -1 from behind, 1 from the front (running at the camera, rh_run_f), 0 from the side. Diel 12-31: he used to run side-on even when coming straight down,
   so the picture only changed on the up diagonals. Diel 12-31 ("got no face"): the back only shows running almost straight up, so the up diagonals keep his face side-on. The gap between the switch-on and switch-off lines keeps him from flickering between two views on a curve. */
function rhView(d){const y=d.fy||0,v=d.rhV||0;return d.rhV=y<(v<0?-.72:-.86)?-1:y>(v>0?.45:.62)?1:0}
function rhGait(d,mv){const moving=d.rhMoving??(mv>8),n=RHA.run?.n||RHA.run_b?.n||1;return moving?["run",Math.min(n-1,Math.floor((d.rhPhase||0)*n))]:null}
/* which move, and how far into it: [name, picture] */
function rhPose(d,ai,p,mv){const N=k=>RHA[k]?RHA[k].n:1,L=(k,f)=>[k,Math.floor(time*f)%Math.max(1,N(k)-1)],U=(k,u)=>[k,clamp(Math.floor(u*N(k)),0,N(k)-1)],ty=ai.type,t=ai.t;
  if(d.nap)return rhGait(d,mv)||L("idle",6);if(d.stun>0){d.stT=(d.stT||0)+UI.dt;return d.stT<.28?U("hurt",d.stT/.28):L("stun",9)}d.stT=0;
  if(ai.st=="wind"){if(ty=="rhsaw"&&ai.n>1)return U("back",p/.7);if(ty=="rhsaw"||ty=="rhcut"||ty=="rhgate")return U("windup",p/.75);if(ty=="rhleash")return U("throw",p*.45);if(ty=="rhwide")return U("roar",p*.55);return p<.5?L("idle",9):L("run",22)}
  if(ai.st=="act"){const S=e=>["slash",clamp(3+Math.floor(e/.05),3,N("slash")-1)];if(ty=="rhsaw"||ty=="rhcut")return S(t);if(ty=="rhstep")return ai.ph=="out"?S(ai.p):L("run",24);
    if(ty=="rhleash")return RH.ch.some(c=>!c.tie&&c.st==1)?L("yank",14):!ai.own?U("throw",.45):U("throw",.5+Math.min(1,(t-(ai.thr||0))/.3)*.5);
    if(ty=="rhgate")return t<.4?U("plunge",.12+t/.4*.88):L("stuck",9);if(ty=="rhfall")return ai.did?U("land",(t-1.02)/.28):["land",0];if(ty=="rhwide")return U("roar",.55+t/ai.a*.45)}
  if(ai.st=="rec"){if(ty=="rhgate"||ty=="rhfall")return L("stuck",9);if(ty=="rhsaw"||ty=="rhcut"||ty=="rhstep")return["slash",N("slash")-1]}
  if(d.flash>0)return U("hurt",.5);return rhGait(d,mv)||L("idle",9)}
const RHI=new Image();RHI.src="assets/redhound.webp";
Object.assign(AT,{rhsaw:{w:.62,a:.2,r:.2},rhcut:{w:.55,a:.3,r:.3},rhstep:{w:.6,a:99,r:.8},rhleash:{w:.8,a:1.5,r:.6},rhgate:{w:.95,a:1.5,r:1.9},rhfall:{w:.6,a:1.35,r:1.5},rhwide:{w:.9,a:.9,r:.3}});
function rhReset(){RH.tear=[];RH.bite=[];RH.ch=[]}
mwReset=(f=>()=>{f();rhReset()})(mwReset);
/* he starts from another foe's sheet of numbers, then becomes himself */
spawnDog=(f=>(t,at)=>{if(t!="redhound")return f(t,at);rhLoad();const m=breakerMet;breakerMet=true;f("breaker",at);breakerMet=m;Object.assign(dogs[dogs.length-1],{type:"redhound",sh:"redhound",hp:36,max:36,spd:96,r:42,sc:3.8})})(spawnDog);
const rhHurt=(k,x,y)=>{if(k.down||k.inv>0||k.dash>0||k.rush)return false;hurtCat(k,{x,y:y+1,vx:0,vy:0,stun:0});burst(k.x,k.y-14,RHC,14,260,{glow:true,life:.45});return true};
const rhSpot=(x,y)=>{for(let i=0;i<30;i++){const a=i*2.4,q=i*7,X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q*.8;if(mwFree(X,Y)&&!RH.tear.some(t=>Math.hypot(t.x-X,t.y-Y)<105))return[X,Y]}return null};
function rhTear(x,y,d){const p=rhSpot(x,y);if(!p)return null;const L=rhOpen();if(L.length>=(d.rage?5:4))L[0].shut=1;const t={x:p[0],y:p[1],t:0,hp:2,o:d,ph:rnd(0,9),life:40};RH.tear.push(t);noise(.3,.06,900);tone(180,.4,"sawtooth",.04,-120);ring(t.x,t.y-46,70,RHC,.35,4);burst(t.x,t.y-46,RHC,14,220,{glow:true,life:.5});return t}
const rhOpen=()=>RH.tear.filter(t=>!t.shut),rhNear=o=>rhOpen().sort((a,b)=>dist(a,o)-dist(b,o))[0];
function rhChoose(d,q){
  if(!d.rage&&d.hp<=d.max/2)return"rhwide";if(d.rage==1){d.rage=2;return"rhstep"}
  const n=rhOpen().length,o=[],H=d.hist=d.hist||[],add=(a,k)=>{while(k--)o.push(a)};
  /* the hunt comes first. Everything else fills the time until there are gates to hunt through */
  if(n>1&&d.lastM!="rhstep")return rhPick(d,"rhstep");
  if(n<2&&d.lastM!="rhcut")return rhPick(d,"rhcut");
  if(q<d.r+122)add("rhsaw",2);if(q<520)add("rhleash",2);if(n)add("rhfall",2);if(q<560&&time>(d.hgAt||0))add("rhgate",2);if(n<4)add("rhcut",1);
  const m=o.filter(a=>!H.includes(a));return rhPick(d,pick(m.length?m:o.length?o:["rhcut"]))}
function rhPick(d,c){const H=d.hist=d.hist||[];H.push(c);if(H.length>3)H.shift();if(c=="rhgate")d.hgAt=time+15;return c}
function rhStart(d,ty,t){const ai=d.ai;d.lastM=ty;if(d.rage)ai.w*=.86;d.x0=d.x;d.y0=d.y;d.lift=0;
  if(ty=="rhstep"||ty=="rhfall"){ai.src=rhNear(d)||null;ai.n0=0;if(!ai.src){startAtk(d,"rhcut",t);return}ai.src.pull=ai.w}
  if(ty=="rhleash"){ai.L=rhOpen().filter(z=>dist(z,t)<560).sort((a,b)=>dist(a,t)-dist(b,t)).slice(0,3);tone(300,.4,"square",.02,200)}
  if(ty=="rhgate"||ty=="rhwide"){tone(58,ai.w,"sawtooth",.06,40);noise(ai.w*.8,.03,400)}}
/* he is thrown out of a gate that was cut while he was in it */
function rhThrown(d,x,y,say){d.x=x;d.y=y+6;d.ghostA=null;d.lift=0;d.inv=0;aiReset(d,.5);d.stun=1.9;SFX.boom();addShake(12);stop(.06);floatText(x,y-236,say,"#fff",true);burst(x,y-40,"#ffd0d4",34,380,{glow:true,life:.6,size:6});ring(x,y-30,170,"#fff",.4,8);splat(x,y+6,"#1a0408",1.6,8)}
/* slide into a gate: u 0..1 */
const rhInto=(d,z,u)=>{const e=u*u;d.x=lerp(d.x0,z.x,e);d.y=lerp(d.y0,z.y+6,e);d.vx=d.vy=0;d.ghostA=u>.75?1-(u-.75)/.25:1};
const rhGone=z=>{burst(z.x,z.y-46,RHC,16,260,{glow:true,life:.4});ring(z.x,z.y-46,80,RHC,.25,5);tone(220,.18,"sawtooth",.05,-140);noise(.14,.07,1200)};
/* one Hellgate: the cuts follow the cat, stop, and the ground opens */
const rhBite=(k,d,o={})=>{RH.bite.push(Object.assign({x:k.x,y:k.y,k,t:0,f:.62,l:.46,r:112,o:d,a:rnd(0,TAU)},o));tone(90,.6,"sawtooth",.05,60)};
function rhAct(d,t,dt){
  const ai=d.ai,ty=ai.type;ai.t+=dt;const slowly=()=>{d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt)};
  if(ai.st=="wind"){if(ai.t<ai.w*.7)ai.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0);slowly();
    if((ty=="rhgate"||ty=="rhwide")&&Math.random()<dt*50){const q=rnd(0,TAU),r=rnd(60,120);P({x:d.x+Math.cos(q)*r,y:d.y-50+Math.sin(q)*r,vx:-Math.cos(q)*r*2.6,vy:-Math.sin(q)*r*2.6,life:.34,size:rnd(3,6),col:pick([RHC,"#ff8a90"]),glow:true,drag:1})}
    if(ty=="rhstep"||ty=="rhfall"){const z=ai.src,u=clamp((ai.t/ai.w-.5)/.5,0,1);if(z.shut){d.ghostA=null;d.stun=.8;aiReset(d,.4);floatText(d.x,d.y-236,"no way in!","#ffd0d4",true);return}if(u<=0){d.x0=d.x;d.y0=d.y}else rhInto(d,z,u);if(ai.t>=ai.w)rhGone(z)}
    if(ai.t>=ai.w){ai.st="act";ai.t=0;ai.fired=false}}
  if(ai.st=="act"){const a=ai.a0,c=Math.cos(a),s=Math.sin(a);
    if(!ai.fired){ai.fired=true;
      if(ty=="rhsaw"){SFX.dash();tone(140,.2,"sawtooth",.06,-60);noise(.2,.08,1400);d.vx=c*(ai.n==3?560:400);d.vy=s*(ai.n==3?480:340);addShake(ai.n==3?7:3);gust(d.x+c*70,d.y+s*50,220,c*300,s*300)}
      else if(ty=="rhcut"){noise(.2,.09,2200);d.vx=c*160;d.vy=s*140;addShake(4);const q=clamp(dist(d,t),130,300),g0=d.rage?1:.5;rhTear(t.x+c*120,t.y+s*96,d);rhTear(d.x-c*90+s*80,d.y-s*70-c*76,d);if(d.rage||Math.random()<g0)rhTear(d.x+Math.cos(a+1)*q,d.y+Math.sin(a+1)*q*.8,d)}
      else if(ty=="rhleash"){for(const z of ai.L)if(!z.shut)RH.ch.push({o:d,z,q:0,t:-RH.ch.length*.14,st:0,a:Math.atan2(t.y-z.y,t.x-z.x),tie:1});ai.thr=RH.ch.length?.62:.02;noise(.3,.08,3200)}
      else if(ty=="rhgate"){SFX.boom();tone(46,.6,"sine",.12,-14);addShake(14);stop(.06);splat(d.x+30,d.y+6,"#1a0408",1.8,9);ring(d.x,d.y,170,RHC,.45,9);pulse(d.x,d.y,360,RHC,.35);for(let i=0;i<8;i++)cracks.push({x:d.x+rnd(-24,24),y:d.y+rnd(-10,14),a:rnd(0,TAU),L:rnd(40,90),t:3,m:3});
        ai.b=0;ai.N=d.rage?3:1;ai.a=ai.N>1?2.7:1.45}
      else if(ty=="rhwide"){d.rage=1;d.spd*=1.18;addShake(16);SFX.boom();tone(80,1,"sawtooth",.1,-30);floatText(d.x,d.y-250,"EVERY GATE OPENS",RHC,true);pulse(d.x,d.y-40,620,RHC,.5);for(let i=0;i<4;i++){rings.push({x:d.x,y:d.y-10,r:6,max:200+i*70,col:RHC,t:.4+i*.13,m:.4+i*.13,w:8});const q=i*TAU/4+.7;rhTear(d.x+Math.cos(q)*210,d.y+Math.sin(q)*140,d)}for(const k of cats)if(!k.down&&dist(k,d)<190){const q=dist(k,d)||1;k.vx+=(k.x-d.x)/q*760;k.vy+=(k.y-d.y)/q*760}}}
    if(ty=="rhsaw"){slowly();for(const k of cats){if(k.down||ai.hit.has(k)||k.dash>0||k.inv>0||dist(k,d)>=d.r+108||Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))>=1.25)continue;ai.hit.add(k);if(foeHit(k,d)){if(d.ai!==ai)return;if(ai.n==3)heavy(k)}}
      if(ai.t>=ai.a&&(ai.n||1)<3){const n=(ai.n||1)+1;startAtk(d,"rhsaw",t);d.ai.n=n;/* the third one hangs in the air */d.ai.w=n==3?rnd(.66,.92):.3;return}}
    else if(ty=="rhstep")rhHunt(d,t,dt,ai);
    else if(ty=="rhleash"){slowly();const T=ai.thr||0;if(!ai.own){if(ai.t<T-.16||T<.1)ai.a1=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a1);d.fy=Math.sin(ai.a1);if(ai.t>=T){ai.own=1;RH.ch.push({o:d,a:ai.a1,q:0,t:0,st:0});noise(.3,.09,3200);tone(500,.25,"square",.04,-300);addShake(4)}}else if(!RH.ch.length)ai.t=Math.max(ai.t,ai.a)}
    else if(ty=="rhfall"){d.vx=d.vy=0;if(!ai.m){ai.m=1;ai.mx=t.x;ai.my=t.y}const L=.78,D=1.02;if(ai.t<L){const u=1-Math.exp(-dt*11);ai.mx+=(t.x+t.vx*.12-ai.mx)*u;ai.my+=(t.y+t.vy*.12-ai.my)*u}d.x=ai.mx;d.y=ai.my;
      if(ai.t<D-.17){d.ghostA=0;d.inv=1;d.lift=420}else if(ai.t<D){d.ghostA=1;d.inv=1;d.lift=420*(1-Math.pow((ai.t-D+.17)/.17,2));if(!ai.wh){ai.wh=1;noise(.2,.1,1800)}}
      else if(!ai.did){ai.did=1;d.lift=0;d.ghostA=null;d.inv=0;SFX.boom();tone(52,.5,"sine",.13,-16);addShake(18);stop(.07);splat(d.x,d.y+4,"#1a0408",2,12);ring(d.x,d.y,190,RHC,.4,10);pulse(d.x,d.y,320,RHC,.3);burst(d.x,d.y,"#a07040",20,340,{life:.6,size:7});for(let i=0;i<10;i++)cracks.push({x:d.x+rnd(-20,20),y:d.y+rnd(-10,12),a:rnd(0,TAU),L:rnd(50,110),t:3,m:3});
        for(const k of cats)if(Math.hypot(k.x-d.x,(k.y-d.y)/.75)<104&&rhHurt(k,d.x,d.y))heavy(k)}}
    else if(ty=="rhgate"){slowly();const gap=ai.N>1?.62:9;if(ai.b<ai.N&&ai.t>=ai.b*gap){const last=ai.N>1&&ai.b==ai.N-1;rhBite(t,d,last?{lead:.34,r:122}:ai.N>1?{f:.4,l:.38}:{});ai.b++}}
    else slowly();
    if(ai.t>=ai.a){d.ghostA=null;ai.st="rec";ai.t=0;if(ty=="rhgate"||ty=="rhfall")floatText(d.x,d.y-240,"stuck!","#ffb0b8",true)}}
  if(ai.st=="rec"){slowly();if(ai.t>=ai.r)aiReset(d,rnd(.55,1.15)*(d.rage?.75:1))}}
/* THE HUNT. in: he is between gates and the next one glows. out: he comes out swinging. back: he runs for the nearest gate and goes again */
function rhHunt(d,t,dt,ai){const N=d.rage?5:3,fast=d.rage?.42:.56;
  if(!ai.ph){ai.ph="in";ai.p=0;ai.n0=0}ai.p+=dt;
  if(ai.ph=="in"){d.ghostA=0;d.inv=1;d.vx=d.vy=0;
    if(!ai.out){const L=rhOpen().filter(z=>z!=ai.src);ai.out=L.sort((a,b)=>dist(a,t)-dist(b,t))[L.length>2&&Math.random()<.4?1:0]||(!ai.src.shut&&ai.src);if(!ai.out){rhThrown(d,ai.src.x,ai.src.y,"NO WAY OUT!");return}ai.out.hot=fast+.05;ai.p=0;tone(340+ai.n0*70,.2,"triangle",.05,120)}
    if(ai.out.shut){rhThrown(d,ai.out.x,ai.out.y,"GATE BROKEN!");return}
    if(ai.p>=fast){const o=ai.out;ai.ph="out";ai.p=0;ai.n0++;ai.hit=new Set();d.x=o.x;d.y=o.y+6;d.ghostA=null;d.inv=0;ai.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0);const v=clamp(dist(d,t)*3.4,260,900);d.vx=d.fx*v;d.vy=d.fy*v*.92;ai.big=ai.n0>=N;SFX.dash();noise(.2,.1,1500);tone(140,.2,"sawtooth",.06,-60);addShake(ai.big?10:6);burst(o.x,o.y-40,RHC,24,340,{glow:true,life:.5});ring(o.x,o.y-30,130,RHC,.3,7);gust(d.x,d.y,240,d.fx*320,d.fy*320);ai.src=o;ai.out=null}}
  else if(ai.ph=="out"){d.vx*=Math.pow(.006,dt);d.vy*=Math.pow(.006,dt);
    if(ai.p<.24)for(const k of cats)if(!k.down&&!ai.hit.has(k)&&!(k.dash>0)&&!(k.inv>0)&&dist(k,d)<d.r+100){ai.hit.add(k);if(foeHit(k,d)){if(d.ai!==ai)return;if(ai.big)heavy(k)}}
    if(ai.p>(ai.big?.3:d.rage?.3:.42)){if(ai.big){rhHuntEnd(d,t,ai);return}
      /* he keeps cutting new ones as he goes */if(rhOpen().length<(d.rage?4:3)&&Math.random()<(d.rage?.85:.5)){const a=ai.a0+pick([-1,1])*rnd(.8,1.5);rhTear(t.x+Math.cos(a)*150,t.y+Math.sin(a)*120,d);noise(.15,.08,2200)}
      const z=rhNear(d);if(!z||rhOpen().length<2){rhHuntEnd(d,t,ai);return}ai.ph="back";ai.p=0;ai.src=z;d.x0=d.x;d.y0=d.y}}
  else{const z=ai.src;if(z.shut){d.ghostA=null;d.stun=1;aiReset(d,.4);floatText(d.x,d.y-236,"no way in!","#ffd0d4",true);return}const u=clamp(ai.p/(d.rage?.24:.32),0,1);d.fx=Math.sign(z.x-d.x0)||1;d.fy=0;rhInto(d,z,u);if(u>=1){rhGone(z);ai.ph="in";ai.p=0;ai.out=null}}}
function rhHuntEnd(d,t,ai){d.ghostA=null;ai.st="rec";ai.t=0}
/* a cat's swing counts once for each tear, chain or hound */
const rhSwing=k=>k.atk>0&&!k.down;
function rhStep(dt){const B=dogs.find(d=>isRh(d)&&!d.dead),on=B&&!B.nap;for(const d of dogs)if(isRh(d)){rhStride(d,dt);d.hopT=9;if(d.ai.type!="rhstep"&&d.ai.type!="rhfall"||d.ai.st=="chase")d.ghostA=null;if(d.stun>0)d.ghostA=null;if(d.ai.type!="rhfall")d.lift=0}
  if(!RH.tear.length&&!RH.bite.length&&!RH.ch.length)return;
  for(const t of RH.tear){t.t+=dt;t.hot=Math.max(0,(t.hot||0)-dt);if(!on||t.t>t.life)t.shut=t.shut||1;if(t.shut){t.shut+=dt*2.1;continue}
    if(Math.random()<dt*9)P({x:t.x+rnd(-12,12),y:t.y-rnd(10,90),vx:rnd(-20,20),vy:rnd(-50,-10),life:.6,size:rnd(2,4),col:pick([RHC,"#ff8a90","#8a1024"]),glow:true});
    for(const k of cats)if(rhSwing(k)&&t.sw!==k.swAt&&Math.hypot(k.x+(k.fx||0)*30-t.x,k.y+(k.fy||0)*24-t.y)<92&&t.t>.25){t.sw=k.swAt==null?time:k.swAt;if(time<(t.cd||0))continue;t.cd=time+.2;t.hp-=t.hot>0?2:1;t.j=.2;SFX.hit();burst(t.x,t.y-46,"#ffd0d4",10,240,{glow:true,life:.35});if(t.hp<=0){t.shut=1;floatText(t.x,t.y-190,"Gate closed","#ffd0d4",true);ring(t.x,t.y-46,90,"#fff",.3,5);tone(660,.25,"triangle",.06,200);if(!rhOpen().length&&B.ai.st=="chase"&&!(B.stun>0)){B.stun=1;aiReset(B,.5);floatText(B.x,B.y-150,"NO GATES LEFT!","#fff",true)}}}
    t.j=Math.max(0,(t.j||0)-dt)}
  RH.tear=RH.tear.filter(t=>!(t.shut>2));
  for(const b of RH.bite){b.t+=dt;if(!on){b.dead=1;continue}if(b.t<b.f&&b.k){const u=1-Math.exp(-dt*9),L=b.lead||0;b.x+=(b.k.x+b.k.vx*L-b.x)*u;b.y+=(b.k.y+b.k.vy*L-b.y)*u}
    if(b.t>=b.f+b.l&&!b.did){b.did=1;SFX.boom();tone(70,.35,"sawtooth",.1,-30);addShake(15);stop(.05);ring(b.x,b.y,b.r*1.5,RHC,.35,8);burst(b.x,b.y-20,RHC,30,380,{glow:true,life:.6,size:7});burst(b.x,b.y,"#a07040",14,300,{life:.6,size:7});for(let i=0;i<6;i++)cracks.push({x:b.x+rnd(-30,30),y:b.y+rnd(-16,16),a:rnd(0,TAU),L:rnd(30,70),t:3,m:3});
      for(const k of cats)if(Math.hypot(k.x-b.x,(k.y-b.y)/.72)<b.r&&!(k.down||k.inv>0||k.dash>0||k.rush)){if(dm().red>1&&k.hp>1&&!k.shield)k.hp--;rhHurt(k,b.x,b.y);heavy(k)}}
    if(b.t>b.f+b.l+1.15)b.dead=1}
  RH.bite=RH.bite.filter(b=>!b.dead);
  rhChains(dt,on)}
/* chains: tie = out of a gate, holds the cat where it is. The other one is thrown by hand and drags it in */
function rhChains(dt,on){for(const C of RH.ch){C.t+=dt;const d=C.o;if(!on||d.stun>0||C.z&&C.z.shut){C.dead=1;continue}if(C.t<0)continue;const X=C.z?C.z.x:d.x,Y=C.z?C.z.y:d.y;
    if(C.st==0){if(!C.snd){C.snd=1;noise(.12,.07,3400);tone(620,.12,"square",.025,-300)}C.q+=1450*dt;const x=X+Math.cos(C.a)*C.q,y=Y+Math.sin(C.a)*C.q;for(const z of cats)if(!z.down&&Math.hypot(z.x-x,z.y-y)<(C.tie?38:46)){if(z.dash>0||z.inv>0||z.rush)continue;C.st=1;C.k=z;C.t=0;C.kx=z.x;C.ky=z.y;SFX.hit();addShake(4);if(!RH.ch.some(o=>o!=C&&o.st==1&&o.k==z))floatText(z.x,z.y-76,C.tie?"TIED UP! Slash!":"Slash the chain!","#ffd0d4",true);break}if(C.q>(C.tie?560:520))C.st=2}
    else if(C.st==1){const k=C.k;if(k.down){C.dead=1;continue}if(rhSwing(k)&&C.t>.22){const own=RH.ch.some(o=>o.k==k&&o.st==1&&!o.tie);for(const o of RH.ch)if(o.k==k&&o.st==1)o.dead=1;SFX.parry();stop(.05);floatText(k.x,k.y-76,own?"CHAIN CUT!":"FREE!","#fff",true);burst(k.x,k.y-20,"#ffd0d4",24,340,{glow:true,life:.5});if(own){d.stun=1.1;aiReset(d,.8)}break}
      if(C.tie){if(C.t>1.5){C.dead=1;continue}if(!RH.ch.some(o=>o.k==k&&o.st==1&&!o.tie)){k.x=lerp(k.x,C.kx,.5);k.y=lerp(k.y,C.ky,.5);k.vx=k.vy=0}}
      else{const q=dist(k,d)||1;if(q>86){k.vx=(d.x-k.x)/q*500;k.vy=(d.y-k.y)/q*500;if(C.t>1.3)C.dead=1}else{for(const o of RH.ch)o.dead=1;startAtk(d,"rhsaw",k);d.ai.n=3;d.ai.w=.5;break}}}
    else{C.q-=1700*dt;if(C.q<0)C.dead=1}}
  RH.ch=RH.ch.filter(C=>!C.dead)}
/* ---------- pictures ---------- */
/* he is a single picture, so the life is in how it moves: he breathes, leans back before a blow, and is thrown forward by it */
const rhTint=(S,c)=>(S[c]=S[c]||silhouette(S.img,c).img);
function rhDraw(d){const ai=d.ai||{},w=RHI.naturalWidth,h=RHI.naturalHeight,z=d.sc,p=ai.w?clamp(ai.t/ai.w,0,1):0,W0=ai.st=="wind",A=ai.st=="act",R_=ai.st=="rec",ty=ai.type,fl=(d.fx||0)<-.15?-1:(d.fx||0)>.15?1:d.fl||1;d.fl=fl;let dx=0,dy=0,rot=0,sx=1,sy=1,al=d.ghostA==null?1:d.ghostA;
  const mv=Math.hypot(d.vx,d.vy);if(ai.st=="chase"&&mv>24){dy=-Math.abs(Math.sin(time*9))*7;rot=Math.sin(time*9)*.05}else{sy=1+Math.sin(time*2.6)*.014;sx=2-sy}
  if(W0){const e=Math.pow(p,.6);rot=-.17*e*fl;dx=-(d.fx||0)*14*e;dy=-(ty=="rhgate"||ty=="rhwide")*34*e;sy=1+.05*e;sx=1-.03*e;if(p>.8)dx+=rnd(-2,2)}
  if(A){const e=Math.min(1,ai.t/.12);if(ty=="rhsaw"||ty=="rhcut"||ty=="rhstep"&&ai.ph=="out"){rot=lerp(-.17,.24,Math.min(1,ai.p/.1)||e)*fl;dx=(d.fx||0)*16*e}else if(ty=="rhgate"){rot=.1*fl;dy=lerp(-34,8,e);sy=lerp(1.05,.93,e);sx=2-sy}else if(ty=="rhstep"||ty=="rhfall"){rot=.2*fl;sx=ty=="rhfall"&&d.lift>0?.86:1;sy=2-sx}else{sy=1.04;dx=rnd(-2,2)}}
  const V=rhPose(d,ai,p,mv),vw=rhView(d),back=vw<0&&RHA[V[0]+"_b"],front=vw>0&&V[0]=="run"&&RHA.run_f,S=front||back||RHA[V[0]]||RHA[V[0]+"_b"];if(!S&&!RHI.naturalWidth)return;if(S){rot=0;sx=sy=1;dx=W0&&p>.8?rnd(-2,2):0;dy=0}
  /* pulled thin as he goes into a gate */if(d.ghostA!=null&&al<1&&al>0){sx*=.35+.65*al;sy*=1.1}dy-=d.lift||0;
  if((R_||A&&ai.did)&&(ty=="rhgate"||ty=="rhfall")&&!S){rot=.12*fl+Math.sin(time*16)*.02;dy=8;sy=.96}
  if(d.stun>0&&!S){rot=Math.sin(time*9)*.09;dy=4;sy=.95}
  if(d.nap){rot=0;dy=0}
  if(!(al<.05))shadow(d.x,d.y+8,d.r*1.5,.4*al);
  if(d.rage&&al>.1&&!(d.stun>0)){glow(d.x,d.y-100,190,RHC,.26+.08*Math.sin(time*9));if(Math.random()<.3)P({x:d.x+rnd(-44,44),y:d.y-rnd(10,210),vy:rnd(-90,-40),life:.6,size:rnd(2,5),col:pick([RHC,"#ff8a90"]),glow:true})}
  const one=(im,a)=>{g.save();g.translate(d.x+dx,d.y+12+dy);g.rotate(rot);g.scale(fl*sx*(1+d.sq*.2),sy*(1-d.sq*.18)*(d.spawn>0?1-d.spawn:1));g.globalAlpha*=a;if(S)g.drawImage(im==RHI?S.img:rhTint(S,im),V[1]%S.n*256,0,256,160,-128*2.2,-154*2.2,256*2.2,160*2.2);else g.drawImage(im==RHI||im.naturalWidth?im:silhouette(RHI,im).img,-w*z/2+9*z,-h*z,w*z,h*z);g.restore()};
  g.save();g.imageSmoothingEnabled=false;if(al>0){one(RHI,al);const f=d.flash>0?.8:W0&&p>.8&&Math.floor(time*16)%2==0?.45:0;if(f)one(d.flash>0?"#ffffff":"#ff5a68",f*al)}g.restore();
  /* the red cuts */
  if((ty=="rhsaw"||ty=="rhcut"||ty=="rhstep"&&ai.ph=="out")&&(A||R_)){const e=ty=="rhstep"?ai.p:ai.t+(R_?ai.a:0);if(e>=0&&e<.34){g.save();g.translate(d.x+Math.cos(ai.a0)*24,d.y-26+Math.sin(ai.a0)*16);g.scale(1,.82);if(RHA.fx)rhArc(ai.n==3||ai.big?1:ai.n==2||ty=="rhstep"&&ai.n0%2==0?2:0,ai.n==3||ty=="rhstep"?430:370,ai.a0,e/.34,(ty=="rhstep"?ai.n0%2==0:ai.n==2)?-1:1);else rhSlash(ai.n==3||ty=="rhstep"?560:450,ai.a0,1,1,(ty=="rhstep"?ai.n0%2==0:ai.n==2)?-1:1,Math.min(16,3+Math.floor(e/.34*14)));g.restore();glow(d.x+Math.cos(ai.a0)*70,d.y-20+Math.sin(ai.a0)*50,120,RHC,.4*(1-e/.34))}}
  if(d.stun>0)for(let i=0;i<3;i++){const q=time*4+i*TAU/3;txt("✦",d.x+Math.cos(q)*54,d.y-226+Math.sin(q)*12,22,"#fff6a0")}}
/* the steel slash, dyed the colour of his gates */
let rhDye=null;function rhSlash(sz,rot,al,sx,sy,fr,X=0,Y=0){const A=IMG.slashA;if(!A)return slashSpr(4,X,Y,sz,rot,al,sx,sy,fr);if(!rhDye){const[k,x]=mkc(A.width,A.height);x.drawImage(A,0,0);x.globalCompositeOperation="multiply";x.fillStyle="#ff2840";x.fillRect(0,0,k.width,k.height);x.globalCompositeOperation="destination-in";x.drawImage(A,0,0);rhDye=k}IMG.slashA=rhDye;try{slashSpr(4,X,Y,sz,rot,al,sx,sy,fr)}finally{IMG.slashA=A}}
/* a tear: a jagged black slit with a burning red edge */
function rhTearDraw(t){const o=t.shut?Math.max(0,1-(t.shut-1)*1.2):Math.min(1,t.t/.18),hot=t.hot>0?.5+.5*Math.sin(time*26):0,H=222*(t.shut?1:.5+.5*o),j=t.j>0?rnd(-5,5):0,wd=(34+5*Math.sin(time*4+t.ph)+hot*9)*o;if(o<=0)return;
  g.save();g.translate(t.x+j,t.y);g.scale(1,.42);glow(0,0,120,RHC,.4*o+.3*hot);g.restore();glow(t.x+j,t.y-105,150+hot*50,RHC,(.42+.3*hot)*o);
  if(RHA.g_loop&&RHA.g_break){const x=t.x+j,y=t.y+4,z=1.36,F=(n,i,a=1)=>rhFx(n,i,x,y,z,86,184,a,t.j>.12);if(t.shut)rhFx("g_break",(t.shut-1)*RHA.g_break.n,x,y,z*(1+(t.shut-1)*.25),86,184,1-clamp((t.shut-1.6)/.4,0,1));else if(t.t<.42)F("g_open",t.t/.42*RHA.g_open.n);else if(t.hot>0&&RHA.g_eyes){t.ey=(t.ey||0)+UI.dt;F("g_eyes",Math.min(RHA.g_eyes.n-1,t.ey*13)+(t.ey>.4&&Math.floor(time*14)%2?-1:0))}else{t.ey=0;F("g_loop",(time*11+t.ph*3)%(RHA.g_loop.n-1))}
    if(t.hp==1&&!t.shut&&!(t.hot>0)&&Math.floor(time*9)%4==0)F("g_break",0,.6);if(t.hot>0&&!t.shut){g.save();g.translate(t.x,t.y+2);g.scale(1,.5);g.strokeStyle="rgba(255,150,160,"+(.5+.5*Math.sin(time*26))+")";g.lineWidth=5;g.beginPath();g.arc(0,0,84,0,TAU);g.stroke();g.restore()}return}
  for(const[k,c]of[[1.55,"#ff5a68"],[1.2,RHC],[.8,"#22030a"],[.42,"#050103"]]){g.fillStyle=c;for(let y=0;y<H;y+=4){const v=y/H,q=Math.sin(v*Math.PI)*wd*k+(k>1?1.5:0),m=Math.sin(v*9+t.ph)*7+(Math.floor(v*7)%2?3:-3);if(q>.8)g.fillRect(Math.round(t.x+j+m-q),Math.round(t.y-6-y),Math.round(q*2),4)}}
  /* he is looking out of the one he will use */if(t.hot>0&&!t.shut){g.fillStyle="#ffd0d4";for(const s of[-1,1])g.fillRect(Math.round(t.x+s*13-4),Math.round(t.y-150),8,6);g.save();g.translate(t.x,t.y+2);g.scale(1,.5);g.strokeStyle="rgba(255,150,160,"+(.5+.5*Math.sin(time*26))+")";g.lineWidth=5;g.beginPath();g.arc(0,0,74,0,TAU);g.stroke();g.restore()}
  if(t.hp==1&&!t.shut&&!(t.hot>0)){g.strokeStyle="#ffd0d4";g.lineWidth=3;g.beginPath();g.moveTo(t.x-32,t.y-150);g.lineTo(t.x+30,t.y-84);g.stroke()}}
/* what lies on the ground: the cuts of the Hellgate, the hole they leave, and the shadow of a hound about to land */
function rhFloor(){for(const b of RH.bite){const T=b.f+b.l,lock=b.t>=b.f,art=RHA.h_open&&RHA.h_burst&&RHA.h_storm,o=b.did?clamp(1-(b.t-T-.45)/.4,0,1):1,R=b.r,blink=lock&&!b.did&&Math.floor(time*22)%2;g.save();g.translate(b.x,b.y+4);g.scale(1,.62);
    g.globalAlpha=.75*o;g.strokeStyle=blink?"#ffd0d4":RHC;g.lineWidth=4;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();
    if(art){g.restore();if(!b.did){const e=b.t/T;for(let i=0;i<3;i++){const q=(b.t-(.06+i*.24)*T/1.08)/.34;if(q>=0&&q<1){g.save();g.translate(b.x,b.y+4);g.scale(1,.62);rhArc(i==1?2:0,R*3,b.a+i*1.9,q,i%2?-1:1);g.restore()}}rhFx("h_open",e>.86?1:0,b.x,b.y+4,R*2/164,86,138,clamp(e*1.6-.25,0,1),blink);glow(b.x,b.y,R*1.6,RHC,.12+.25*e)}continue}
    /* the hole: closed, then torn wide open */const op=b.did?out3(clamp((b.t-T)/.1,0,1))*o:.1*clamp(b.t/T,0,1);for(const[z,c]of[[1.06,"#ff5a68"],[1,RHC],[.88,"#3a0612"],[.72,"#070103"]]){g.globalAlpha=o;g.fillStyle=c;g.beginPath();for(let i=0;i<=28;i++){const a=i/28*TAU,q=R*z*(i%2?.84:1.04);g[i?"lineTo":"moveTo"](Math.cos(a)*q*(b.did?op:.92),Math.sin(a)*q*op)}g.fill()}g.restore();
    /* three great cuts, one after the other */for(let i=0;i<3;i++){const e=b.t-(.1+i*.26)*(T/1.08);if(e>=0&&e<.4&&!b.did){g.save();g.translate(b.x,b.y+4);g.scale(1,.62);rhSlash(R*3.2,b.a+i*1.05,1,1,i%2?-1:1,Math.min(16,3+Math.floor(e/.4*14)));g.restore()}
      if(e>=.08&&!b.did){const a=b.a+i*1.05;g.save();g.translate(b.x,b.y+4);g.scale(1,.62);g.rotate(a);g.globalAlpha=.9;g.fillStyle=RHC;g.fillRect(-R*.95,-3,R*1.9,6);g.fillStyle="#ffd0d4";g.fillRect(-R*.9,-1,R*1.8,2);g.restore()}}
    if(!b.did)glow(b.x,b.y,R*1.6,RHC,.25*o)}
  for(const d of dogs)if(isRh(d)&&d.ai&&d.ai.type=="rhfall"&&d.ai.st=="act"&&!d.ai.did&&d.ai.m){const p=clamp(d.ai.t/1.02,0,1),lk=d.ai.t>.78;g.save();g.translate(d.ai.mx,d.ai.my+4);g.scale(1,.6);g.globalAlpha=.25+.5*p;g.fillStyle="#120206";g.beginPath();g.arc(0,0,30+66*p,0,TAU);g.fill();g.globalAlpha=1;g.strokeStyle=lk&&Math.floor(time*22)%2?"#ffd0d4":RHC;g.lineWidth=5;g.beginPath();g.arc(0,0,104,0,TAU);g.stroke();g.restore()}}
/* the blades that come up through the Hellgate */
function rhHead(b){const T=b.f+b.l,e=b.t-T;if(RHA.h_open&&RHA.h_burst&&RHA.h_storm){if(e<0)return;const z=b.r*2/164,x=b.x+(e<.35?rnd(-3,3):0),y=b.y+4,O=RHA.h_open.n,B=RHA.h_burst.n,F=(n,i,a)=>rhFx(n,i,x,y,z*(n=="h_open"?1:1.22),86,138,a);glow(b.x,b.y-110*(e<.8?1:0),220,RHC,.5*clamp(1-(e-.6)/.4,0,1));
    if(e<.08)F("h_open",1+e/.08*(O-2));else if(e<.24)F("h_burst",(e-.08)/.16*B);else if(e<.74)F("h_storm",(e-.24)*20%(RHA.h_storm.n-1));else if(e<.92)F("h_burst",(1-(e-.74)/.18)*(B-1));else F("h_open",(1-(e-.92)/.23)*(O-1),1-clamp((e-1.05)/.1,0,1));
    if(e<.7)P({x:b.x+rnd(-b.r,b.r)*.8,y:b.y+rnd(-20,20),vy:rnd(-620,-260),life:.5,size:rnd(3,7),col:pick([RHC,"#ff8a90","#ffd0d4","#22030a"]),glow:true});return}
  if(e<0||e>.8)return;for(let i=0;i<9;i++){const q=e-i*.035,u=(i*4%9-4)/4;if(q<0||q>.42)continue;const p=q/.42,x=b.x+u*b.r*.78,y=b.y+10+Math.sqrt(1-u*u*.8)*(i%2?20:-26);rhSlash(210+(i%3)*50,-Math.PI/2+u*.35,1-p*p,1,i%2?-1:1,Math.min(16,2+Math.floor(p*15)),x,y-60-150*out3(p))}
  glow(b.x,b.y-150,210,RHC,.55*(1-e/.8));if(Math.random()<.8)P({x:b.x+rnd(-b.r,b.r)*.8,y:b.y+rnd(-20,20),vy:rnd(-520,-220),life:.5,size:rnd(3,7),col:pick([RHC,"#ff8a90","#ffd0d4"]),glow:true})}
/* the gate in the sky he drops out of */
function rhSky(d){const ai=d.ai,p=clamp(ai.t/.35,0,1)*clamp((1.25-ai.t)/.25,0,1);if(p<=0)return;const x=ai.mx,y=ai.my-440;if(RHA.s_loop){glow(x,y,190,RHC,.5*p);g.save();g.translate(x,y);g.scale(p,1);rhFx("s_loop",time*11%(RHA.s_loop.n-1),0,0,2,86,48,1);g.restore();return}g.save();g.translate(x,y);for(const[k,c]of[[1.1,"#ff5a68"],[1,RHC],[.8,"#22030a"],[.6,"#050103"]]){g.fillStyle=c;g.beginPath();for(let i=0;i<=24;i++){const a=i/24*TAU,q=i%2?.9:1.05;g[i?"lineTo":"moveTo"](Math.cos(a)*130*k*q*p,Math.sin(a)*32*k*q*p)}g.fill()}g.restore();glow(x,y,150,RHC,.6*p)}
function rhChain(C){if(C.t<0)return;const d=C.o,k=C.k,x1=C.z?C.z.x:d.x,y1=(C.z?C.z.y-90:d.y-84),x2=C.st==1?k.x:x1+Math.cos(C.a)*C.q,y2=C.st==1?k.y-24:lerp(y1,(C.z?C.z.y:d.y)-24,Math.min(1,C.q/200))+Math.sin(C.a)*C.q,L=Math.hypot(x2-x1,y2-y1),n=Math.floor(L/15),a=Math.atan2(y2-y1,x2-x1);if(RHA.fx){const I=RHA.fx.img,z=1.5,sag=C.st==1?0:Math.sin(C.t*40)*3;g.save();g.imageSmoothingEnabled=false;g.translate(x1,y1);g.rotate(a);for(let q=L;q>0;q-=34*6*z){const w=Math.min(34*6*z,q);g.drawImage(I,30+34*6-w/z,270,w/z,26,q-w,-13*z+sag,w,26*z)}if(!(C.st==1&&C.tie))g.drawImage(I,470,250,90,68,L-14*z,-33*z,90*z,68*z);g.restore();if(C.st==1&&C.tie){const j=rnd(-1.5,1.5);for(const h of[0,14]){g.save();g.imageSmoothingEnabled=false;g.beginPath();g.rect(k.x-80,k.y-22-h,160,60);g.clip();g.drawImage(I,560,284,120,62,k.x-42+j,k.y-42-h,84,43);g.restore()}}glow(x2,y2,46,RHC,.45);return}
  const link=(x,y,a,i)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=INK;g.fillRect(-9,-6,18,12);g.fillStyle=i%2?"#8a1c30":"#c4384c";g.fillRect(-7,-4,14,8);g.fillStyle="#2a0610";if(i%2)g.fillRect(-3,-1,6,3);g.restore()};
  for(let i=0;i<=n;i++){const u=i/Math.max(1,n);link(lerp(x1,x2,u),lerp(y1,y2,u)+Math.sin(u*Math.PI)*(C.st==1?5:16)+Math.sin(u*14+time*40)*2,a,i)}
  /* wound round the cat */if(C.st==1&&C.tie)for(let i=0;i<9;i++){const q=i/9*TAU+C.a;if(Math.sin(q)>-.2)link(k.x+Math.cos(q)*24,k.y-18+Math.sin(q)*8,Math.cos(q)*.5,i)}
  glow(x2,y2,46,RHC,.6)}
function rhTele(d){const ai=d.ai;if(!ai)return;if(ai.type=="rhleash"&&ai.st=="act"&&!ai.own&&ai.a1!=null){g.save();g.globalCompositeOperation="lighter";g.translate(d.x,d.y);g.rotate(ai.a1);g.fillStyle="rgba(255,30,60,.35)";g.fillRect(0,-15,520*clamp(ai.t/(ai.thr||1),0,1),30);g.restore()}if(ai.st!="wind")return;const p=clamp(ai.t/ai.w,0,1),a=ai.a0,ty=ai.type,al=.2+.4*p;g.save();g.globalCompositeOperation="lighter";g.fillStyle="rgba(255,30,60,"+al*.8+")";g.strokeStyle="rgba(255,150,160,"+(al+.2)+")";g.lineWidth=3;
  if(ty=="rhsaw"){const R=d.r+108;for(const[q,f]of[[R*p,1],[R,0]]){g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,q,q*.82,0,a-1.2,a+1.2);g.closePath();f?g.fill():g.stroke()}}
  else if(ty=="rhleash"){const ln=(x,y,a,L,w)=>{g.save();g.translate(x,y);g.rotate(a);g.fillRect(0,-w/2,L*p,w);g.strokeRect(0,-w/2,L,w);g.restore()},t=cats.filter(k=>!k.down).sort((a,b)=>dist(a,d)-dist(b,d))[0];if(t)for(const z of ai.L)if(!z.shut)ln(z.x,z.y,Math.atan2(t.y-z.y,t.x-z.x),560,18);if(!ai.L.length)ln(d.x,d.y,a,500,30)}
  else if(ty=="rhgate"||ty=="rhwide"){const R=60+130*(1-p);g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,0,TAU);g.stroke()}
  g.restore();if(p<1&&ty!="rhstep")txt("!",d.x,d.y-250,34+p*10,ty=="rhsaw"?"#fff":RHC)}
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
function rhFall(){const F=RH.fall;if(!F)return;F.t+=UI.dt;const u=clamp((F.t-.5)/1.5,0,1);if(F.t>2.5){RH.fall=null;return}const z=F.sc,w=RHI.naturalWidth,h=RHI.naturalHeight,o=clamp(F.t*3,0,1)*clamp((2.5-F.t)*3,0,1);g.save();g.translate(F.x,F.y+6);g.scale(1,.5);g.globalAlpha=o;g.fillStyle="#0a0104";g.beginPath();g.arc(0,0,86,0,TAU);g.fill();g.strokeStyle=RHC;g.lineWidth=6;g.stroke();g.restore();glow(F.x,F.y,130,RHC,.5*o);g.save();g.imageSmoothingEnabled=false;g.beginPath();g.rect(F.x-220,F.y-300,440,300);g.ellipse(F.x,F.y+6,84,42,0,0,Math.PI);g.clip();g.translate(F.x+rnd(-2,2),F.y+12+u*h*z*1.1);g.rotate(Math.sin(F.t*8)*.06);g.scale(F.fl,1);if(RHA.stun)g.drawImage(RHA.stun.img,Math.floor(F.t*8)%RHA.stun.n*256,0,256,160,-128*2.2,-154*2.2,256*2.2,160*2.2);else g.drawImage(RHI,-w*z/2+9*z,-h*z,w*z,h*z);g.restore();
  /* red hands of light pull at him */if(Math.random()<.5)P({x:F.x+rnd(-70,70),y:F.y+rnd(-10,16),vy:rnd(-130,-40),life:.6,size:rnd(3,6),col:RHC,glow:true})}
mwFloor=(f=>()=>{f();rhFloor()})(mwFloor);
drawnBurns=(f=>()=>f().concat(RH.tear.map(t=>({y:t.y,f:()=>rhTearDraw(t)})),RH.bite.map(b=>({y:b.y+b.r*.3,f:()=>rhHead(b)})),RH.ch.map(C=>({y:Math.max(C.z?C.z.y:C.o.y,C.k?C.k.y:0)+1,f:()=>rhChain(C)})),dogs.filter(d=>isRh(d)&&d.ai&&d.ai.type=="rhfall"&&d.ai.st=="act"&&d.ai.m).map(d=>({y:d.y+400,f:()=>rhSky(d)})),RH.fall?[{y:RH.fall.y,f:rhFall}]:[]))(drawnBurns);
