"use strict";
/* BONE BREAKER'S BONES. In Story he has seven moves: cleave, smash and charge as ever (game.js), and these four.
   bkquake  he drives his sword down and rows of bone spikes burst up towards the cat. They stay up as walls; his sword is stuck for a moment.
   bkboom   he rips a bone off his back and throws it. It flies a wide curve and comes back; slash it on the way back and it hits him.
   bkrain   he slams the ground and bones fall where the cat stands, one after the other. Each one stays stuck as another spike.
   bkrage   once, at half health: every spike bursts, and he grows bone armour. He throws his sword away: until three hits break it off he gallops on all fours and pounds the ground with both fists, so quakes and bones come fast, one behind the other (bkpound, and bkrain as a flurry). Then he takes his sword up again and his quake goes three ways.
   Running or swinging through a spike never stuns him: the splinters fly at the cat. A cat breaks one with two hits.
   Art: assets/anim/bone_*.webp, assets/bone_fx.webp and the extra moves of "breaker" in anims.js. */
const BK={sp:[],boom:[],fall:[],sh:[]},BKC="#f0dfb8",isBk=d=>d.type=="breaker",bkOn=()=>STORY.on||(typeof SWARM!=="undefined"&&SWARM.active()),BKA={};let bkAsk=0;
function bkLoad(){if(bkAsk)return;bkAsk=1;for(const n of["grow","grow2","break","crown"]){const i=new Image();i.onload=()=>{BKA[n]={img:i,n:Math.round(i.naturalWidth/172)}};i.src="assets/anim/bone_"+n+".webp"}const f=new Image();f.onload=()=>{BKA.fx=f};f.src="assets/bone_fx.webp";const w=new Image();w.onload=()=>{BKA.sword=w};w.src="assets/bone_sword.webp"}
Object.assign(AT,{bkquake:{w:.85,a:.35,r:1.35},bkboom:{w:.75,a:9,r:.5},bkrain:{w:.7,a:2,r:.7},bkrage:{w:1,a:.7,r:.4},bkpound:{w:.5,a:.16,r:.85}});
for(const m of["bkquake","bkboom","bkrain","bkpound"])REDM.add(m);SOFTM.add("bkrage");
function bkReset(){BK.sp=[];BK.boom=[];BK.fall=[];BK.sh=[];BK.sword=null}
mwReset=(f=>()=>{f();bkReset()})(mwReset);
const bkChip=(x,y,n=10,v=260)=>{for(let i=0;i<n;i++)P({x:x+rnd(-16,16),y:y-rnd(0,30),vx:rnd(-v,v),vy:rnd(-v*1.3,-60),grav:1000,life:rnd(.4,.8),size:rnd(3,7),col:pick([BKC,"#cbb488","#8d7558","#5a4030"]),drag:.99})};
/* a spike comes up after `wait` seconds and hurts whoever stands on it */
function bkSpike(x,y,o,wait=0,stuck=0){if(!stFree(x,y)||BK.sp.some(s=>!s.die&&Math.hypot(s.x-x,s.y-y)<44))return null;const L=BK.sp.filter(s=>!s.die);if(L.length>=14)bkBreak(L[0]);const s={x,y,t:-wait,o,hp:2,v:Math.random()<.5?1:0,fl:Math.random()<.5?-1:1,life:14,stuck};BK.sp.push(s);return s}
/* break one. hot: the splinters hurt, flying along `a`, or all ways without it */
function bkBreak(s,hot,a){if(s.die)return;s.die=.01;SFX.hit();noise(.18,.09,1500);tone(170,.16,"square",.04,-90);bkChip(s.x,s.y,14,320);ring(s.x,s.y-20,70,BKC,.25,4);if(!hot)return;const n=a==null?6:5;for(let i=0;i<n;i++){const q=a==null?i/n*TAU+rnd(-.2,.2):a+(i-2)*.24,v=a==null?300:rnd(400,470);BK.sh.push({x:s.x+Math.cos(q)*20,y:s.y+Math.sin(q)*16,vx:Math.cos(q)*v,vy:Math.sin(q)*v*.85,t:0,k:i%8,o:s.o})}}
const bkBlow=(k,x,y)=>{if(k.down||k.inv>0||k.dash>0)return false;const h=k.hp;hurtCat(k,{x,y,vx:0,vy:0,stun:0});if(k.hp<h)heavy(k);return true};
function bkChoose(d,q){const H=d.hist=d.hist||[],o=[],add=(m,n)=>{while(n--)o.push(m)};if(!d.rage&&d.hp<=d.max/2)return"bkrage";
  if(d.arm>0){const l=H[H.length-1];if(q<520&&l!="bkpound")add("bkpound",3);if(l!="bkrain"&&!BK.fall.length)add("bkrain",2);if(q>110&&q<560&&l!="charge")add("charge",2);const c=o.length?pick(o):"bkpound";H.push(c);if(H.length>4)H.shift();return q<700?c:null}
  if(q<d.r+92)add("cleave",3);if(q<185)add("smash",2);if(q>95&&q<470)add("bkquake",3);if(q>150&&q<560&&!BK.boom.length)add("bkboom",3);if(q<560&&!BK.fall.length)add("bkrain",2);if(q>120&&q<470)add("charge",BK.sp.length>2?3:1);
  const m=o.filter(a=>!H.slice(-2).includes(a)),c=pick(m.length?m:o.length?o:["bkrain"]);H.push(c);if(H.length>4)H.shift();return q<600?c:null}
chooseAtk=(f=>(d,q)=>isBk(d)&&bkOn()&&!d.nap&&!d.les?bkChoose(d,q):f(d,q))(chooseAtk);
startAtk=(f=>(d,ty,t)=>{f(d,ty,t);if(!isBk(d)||!bkOn())return;bkLoad();if(ty=="bkrage"){tone(60,.9,"sawtooth",.06,60);for(const s of BK.sp)s.hot=1}if(d.rage&&ty=="bkquake")d.ai.w*=.88;if(d.arm>0){if(ty=="cleave"||ty=="smash"){d.ai.type="bkpound";d.ai.a=AT.bkpound.a;d.ai.r=AT.bkpound.r;d.ai.left=0}if(ty=="bkrain"){d.ai.w*=.7;d.ai.a=1.45;d.ai.r*=.7}if(ty=="charge")d.ai.w*=.8;if(ty=="bkpound"&&d.ai.left==null)d.ai.left=2}})(startAtk);
const bkLines=d=>d.rage?[-.5,0,.5]:[0];
enemyAct=(f=>(d,t,dt)=>{if(!isBk(d)||!d.ai.type||!d.ai.type.startsWith("bk")){
    f(d,t,dt);if(isBk(d)&&bkOn()&&BK.sp.length&&d.ai.st=="act"){const a=d.ai.a0;if(d.ai.type=="charge"){for(const s of BK.sp)if(!s.die&&s.t>.1&&Math.hypot(s.x-d.x,(s.y-d.y)/.8)<d.r+34){bkBreak(s,1,a);addShake(8);d.ai.brk=1}}
      else if(d.ai.type=="cleave"||d.ai.type=="smash")for(const s of BK.sp)if(!s.die&&s.t>.1&&Math.hypot(s.x-d.x,(s.y-d.y)/.8)<d.r+96&&Math.abs(angDiff(Math.atan2(s.y-d.y,s.x-d.x),a))<1.1)bkBreak(s,1,a)}return}
  const ai=d.ai,ty=ai.type;ai.t+=dt;d.vx*=Math.pow(.004,dt);d.vy*=Math.pow(.004,dt);
  const face=()=>{ai.a0=Math.atan2(t.y-d.y,t.x-d.x);d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0)};
  /* the armour grows and the sword goes: it spins off and stands in the ground until he wants it back */
  if(ty=="bkrage"&&!ai.thr&&ai.t>ai.w*.24){ai.thr=1;SFX.dash();const s0=d.fx<0?1:-1;let X=d.x+s0*96,Y=d.y+20;for(const[i,j]of[[s0*96,20],[-s0*96,30],[0,-90],[0,90]])if(stFree(d.x+i,d.y+j)){X=d.x+i;Y=d.y+j;break}BK.sword={o:d,x0:d.x,y0:d.y-30,x:X,y:Y,t:0,s:s0}}
  if(ai.st=="wind"){if(ai.t<ai.w*.72)face();if(ty=="bkrage"&&Math.random()<dt*50){const q=rnd(0,TAU);P({x:d.x+Math.cos(q)*80,y:d.y-40+Math.sin(q)*70,vx:-Math.cos(q)*220,vy:-Math.sin(q)*190,life:.34,size:rnd(3,6),col:BKC,drag:1})}if(ai.t>=ai.w){ai.st="act";ai.t=0}else return}
  if(ai.st=="act"){const a=ai.a0;
    if(!ai.fired){ai.fired=true;
      if(ty=="bkquake"){SFX.boom();tone(48,.5,"sine",.12,-14);addShake(13);stop(.05);const x=d.x+Math.cos(a)*40,y=d.y+Math.sin(a)*30;splat(x,y,"#1a0c10",1.4,8);ring(x,y,110,BKC,.35,8);for(const o of bkLines(d))for(let i=0;i<(d.rage?5:6);i++){const q=88+i*66,b=a+o;bkSpike(d.x+Math.cos(b)*q,d.y+Math.sin(b)*q*.88,d,.06+i*.095)}}
      /* one pound: a short row of spikes straight at the cat. He aims again for each */
      else if(ty=="bkpound"){SFX.boom();tone(56,.35,"sine",.1,-16);addShake(9);stop(.03);const x=d.x+Math.cos(a)*34,y=d.y+Math.sin(a)*26;splat(x,y,"#1a0c10",1.1,6);ring(x,y,96,BKC,.3,7);bkChip(x,y,9,320);const n=clamp(Math.ceil((dist(d,t)+40)/66),3,5);for(let i=0;i<n;i++){const q=82+i*66;bkSpike(d.x+Math.cos(a)*q,d.y+Math.sin(a)*q*.88,d,.05+i*.07)}}
      else if(ty=="bkboom"){SFX.dash();noise(.2,.1,900);tone(210,.3,"triangle",.06,-90);const q=clamp(dist(d,t)*1.3,300,520);BK.boom.push({o:d,x0:d.x,y0:d.y,a,R:q,S:Math.random()<.5?1:-1,t:0,T:d.rage?1.75:2.05,hit:new Set(),x:d.x,y:d.y})}
      else if(ty=="bkrain"){SFX.boom();addShake(11);ring(d.x,d.y,150,BKC,.4,8);bkChip(d.x,d.y,18,420);ai.n=0;ai.N=d.arm>0?10:d.rage?8:6;ai.nx=0}
      else if(ty=="bkrage"){d.rage=1;d.arm=3;SFX.boom();tone(70,.8,"sawtooth",.09,-30);addShake(16);stop(.08);pulse(d.x,d.y-30,420,BKC,.35);ring(d.x,d.y,220,"#fff",.45,9);floatText(d.x,d.y-140,"BONE ARMOR!",BKC,true);bkChip(d.x,d.y,26,460);for(const s of BK.sp)bkBreak(s,1)}}
    if(ty=="bkrain"){if(ai.n<ai.N&&ai.t>=ai.nx){ai.nx=ai.t+(d.arm>0?.13:d.rage?.2:.27);if(d.arm>0&&ai.n%3==0){SFX.boom();addShake(6);ring(d.x+(d.fx||0)*30,d.y+10,80,BKC,.25,5)};ai.n++;const T=cats.filter(k=>!k.down),k=T.length?T[ai.n%T.length]:t,far=ai.n%3==0,q=rnd(0,TAU);BK.fall.push({o:d,x:k.x+(k.vx||0)*.35+(far?Math.cos(q)*90:rnd(-12,12)),y:k.y+(k.vy||0)*.35+(far?Math.sin(q)*70:rnd(-10,10)),t:0,T:.85})}}
    if(ty=="bkboom"){const B=BK.boom.find(b=>b.o===d);if(!B||B.t>B.T-.18){if(ai.got==null)ai.got=ai.t;if(ai.t>ai.got+.34){ai.st="rec";ai.t=0}}else{const b=B;d.fx=Math.sign(b.x-d.x)||1;d.fy=clamp((b.y-d.y)/160,-1,1)}return}
    if(ai.t>=ai.a){if(ty=="bkpound"&&ai.left>0&&d.arm>0){const l=ai.left-1;startAtk(d,"bkpound",t);d.ai.left=l;d.ai.w=.36;return}ai.st="rec";ai.t=0;if(ty=="bkquake")floatText(d.x,d.y-122,"stuck!","#ffd9a0")}return}
  if(ai.t>=ai.r)aiReset(d,d.arm>0?rnd(.25,.5):rnd(.7,1.3))})(enemyAct);
/* his armour takes three hits, one piece each; a flurry only rings off it */
slashHit=(f=>(k,d,s)=>{if(!isBk(d)||!(d.arm>0)||d.dead||!bkOn())return f(k,d,s);const a=Math.atan2(k.y-d.y,k.x-d.x);if(time<(d.armT||0)){tone(1500,.05,"square",.03,-300);k.vx=Math.cos(a)*200;k.vy=Math.sin(a)*200;return}dmgDog(d,1,k,0,0,"sword")})(slashHit);
dmgDog=(f=>(d,n,by,kx,ky,s)=>{if(!isBk(d)||!(d.arm>0)||n>=99)return f(d,n,by,kx,ky,s);if(time<(d.armT||0))return;d.armT=time+.7;d.arm--;d.flash=.12;d.sq=.4;SFX.parry();stop(.05);bkChip(d.x,d.y-40,20,420);ring(d.x,d.y-40,90,"#fff",.25,6);floatText(d.x,d.y-130,d.arm?"crack!":"ARMOR BROKEN!",d.arm?BKC:"#fff",true);if(!d.arm){addShake(10);d.stun=1.5;aiReset(d,.6);tone(620,.3,"triangle",.07,220)}})(dmgDog);
function bkStep(dt){const live=d=>d&&!d.dead&&dogs.includes(d);
  if(BK.sword){const w=BK.sword,p=w.t;w.t+=dt;if(p<.5&&w.t>=.5){SFX.hit();tone(900,.2,"triangle",.04,-300);bkChip(w.x,w.y,6,180);addShake(3)}
    if(w.back!=null){w.back+=dt;if(w.back>.28){BK.sword=null;tone(1200,.12,"triangle",.04,300)}}else if(!live(w.o)){if((w.gone=(w.gone||0)+dt)>2.5)BK.sword=null}else if(w.t>1.2&&!(w.o.arm>0))w.back=0}
  for(const s of BK.sp){const was=s.t;s.t+=dt;if(s.die){s.die+=dt;continue}s.life-=dt;if(s.t<0)continue;
    if(was<0||s.t==dt&&!was){bkChip(s.x,s.y,8,300);noise(.09,.07,700);tone(110,.09,"square",.03,60);addShake(3);if(!s.stuck)for(const k of cats)if(Math.hypot(k.x-s.x,(k.y-s.y)/.8)<46)bkBlow(k,s.x,s.y+6)}
    if(s.life<=0||!live(s.o)&&(s.end=(s.end||0)+dt)>.3+s.v*.3){bkBreak(s);continue}
    if(s.t<.12)continue;
    /* they stand in the way of everyone but him */for(const k of cats.concat(dogs.filter(z=>!isBk(z)))){if(k.down||k.dead)continue;const X=k.x-s.x,Y=(k.y-s.y)/.7,q=Math.hypot(X,Y)||1,R=34;if(q<R){const nx=s.x+X/q*R,ny=s.y+Y/q*R*.7;if(stFree(nx,ny)){k.x=nx;k.y=ny}}}
    for(const k of cats)if(rhSwing(k)&&s.sw!==k.swAt&&Math.hypot(k.x+(k.fx||0)*26-s.x,k.y+(k.fy||0)*20-s.y)<62){s.sw=k.swAt==null?time:k.swAt;if(time<(s.cd||0))continue;s.cd=time+.2;s.hp--;s.j=.16;bkChip(s.x,s.y,7,240);SFX.hit();if(s.hp<=0){bkBreak(s);break}}
    s.j=Math.max(0,(s.j||0)-dt)}
  BK.sp=BK.sp.filter(s=>!(s.die>.45));
  for(const b of BK.fall){b.t+=dt;if(b.t>=b.T&&!b.did){b.did=1;SFX.hit();noise(.14,.09,500);addShake(6);ring(b.x,b.y,64,BKC,.25,5);bkChip(b.x,b.y,9,300);for(const k of cats)if(Math.hypot(k.x-b.x,(k.y-b.y)/.8)<44)bkBlow(k,b.x,b.y+6);if(live(b.o)&&!BK.sp.some(s=>!s.die&&Math.hypot(s.x-b.x,s.y-b.y)<44)){const s=bkSpike(b.x,b.y,b.o,0,1);if(s){s.t=.3;s.life=11}}}}
  BK.fall=BK.fall.filter(b=>b.t<b.T+.42);
  for(const b of BK.boom){b.t+=dt;const d=b.o;if(!live(d)||d.stun>0&&!b.back){b.dead=1;bkChip(b.x,b.y,10);continue}
    if(b.back){const q=Math.hypot(d.x-b.x,d.y-30-b.y)||1;b.x+=(d.x-b.x)/q*960*dt;b.y+=(d.y-30-b.y)/q*960*dt;if(q<44){b.dead=1;SFX.boom();stop(.08);addShake(14);bkChip(b.x,b.y,24,460);floatText(d.x,d.y-140,"BONK!","#fff",true);if(d.arm>0){d.arm=0;bkChip(d.x,d.y-40,20,420)}dmgDog(d,4,b.back,Math.cos(b.a)*200,0,"bone");if(!d.dead){aiReset(d,.8);d.stun=1.8}}continue}
    const u=b.t/b.T,c=Math.cos(b.a),s=Math.sin(b.a),f=Math.sin(Math.PI*u)*b.R,w=Math.sin(TAU*u)*b.S*170,e=u*u;b.x=lerp(b.x0,d.x,e)+c*f-s*w;b.y=lerp(b.y0,d.y,e)+(s*f+c*w)*.82;if(u>.5&&!b.half){b.half=1;b.hit=new Set()}
    if(Math.random()<dt*30)P({x:b.x+rnd(-20,20),y:b.y-20,life:.3,size:rnd(3,5),col:BKC,drag:1});b.wT=(b.wT||0)-dt;if(b.wT<=0){b.wT=.2;noise(.07,.03,700)}
    for(const z of BK.sp)if(!z.die&&z.t>.1&&Math.hypot(z.x-b.x,(z.y-b.y)/.8)<46)bkBreak(z,1,Math.atan2(b.y-(b.py||b.y),b.x-(b.px||b.x)));
    for(const k of cats){if(k.down||b.hit.has(k))continue;const q=Math.hypot(k.x-b.x,(k.y-b.y)/.85);if(rhSwing(k)&&q<84){b.hit.add(k);SFX.parry();stop(.06);ring(b.x,b.y-20,90,"#fff",.25,6);if(u>.5){b.back=k;b.a=Math.atan2(d.y-k.y,d.x-k.x);floatText(k.x,k.y-76,"RETURN!","#fff",true);break}else floatText(k.x,k.y-76,"clang","#fff")}else if(q<40){b.hit.add(k);bkBlow(k,b.x,b.y)}}
    b.px=b.x;b.py=b.y;if(u>=1)b.dead=1}
  BK.boom=BK.boom.filter(b=>!b.dead);
  for(const h of BK.sh){h.t+=dt;h.x+=h.vx*dt;h.y+=h.vy*dt;if(h.t>.05)for(const k of cats){if(k.down)continue;const q=Math.hypot(k.x-h.x,k.y-10-h.y);if(rhSwing(k)&&q<66){h.t=9;SFX.hit();bkChip(h.x,h.y,5);break}if(q<20&&bkBlow(k,h.x,h.y)){h.t=9;break}}if(h.t<9&&!stFree(h.x,h.y))h.t=9}
  BK.sh=BK.sh.filter(h=>h.t<.95)}
updateFoes=(f=>dt=>{f(dt);/* spikes never leave him dazed, even when they end at a wall */if(STORY.on)for(const d of dogs)if(isBk(d)&&d.ai.brk&&d.stun>0){d.stun=0;aiReset(d,.5);const n=floaters.findIndex(q=>q.s=="CRASH!"||q.t=="CRASH!"||q.str=="CRASH!");if(n>=0)floaters.splice(n,1)}if(BK.sword||BK.sp.length||BK.boom.length||BK.fall.length||BK.sh.length)bkStep(dt)})(updateFoes);
/* ---------- pictures ---------- */
function bkCell(n,i,x,y,z,fl=1,al=1,white){const S=BKA[n];if(!S)return;i=clamp(Math.floor(i),0,S.n-1);g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(x),Math.round(y));g.scale(fl*z,z);g.drawImage(white?rhTint(S,"#fff4dc"):S.img,i*172,0,172,192,-86,-168,172,192);g.restore()}
/* loose bones on the sheet: 0-7 splinters, "thigh", "tusk" */
function bkBit(k,x,y,z,rot,al=1){const I=BKA.fx;if(!I)return;const R=k=="thigh"?[0,48,172,96]:k=="tusk"?[222,0,72,184]:[344+k%4*42,32+(k>>2)*76,42,54];g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(x),Math.round(y));g.rotate(rot);g.drawImage(I,R[0],R[1],R[2],R[3],-R[2]*z/2,-R[3]*z/2,R[2]*z,R[3]*z);g.restore()}
function bkSpikeDraw(s){const z=.86,j=s.j>0?rnd(-3,3):0,x=s.x+j;if(s.t<0)return;if(s.die){bkCell("break",s.die/.45*6,x,s.y+8,z,s.fl,1-clamp((s.die-.3)/.15,0,1));return}
  if(s.stuck){bkCell("grow",0,s.x,s.y+6,.56,s.fl);g.save();g.beginPath();g.rect(s.x-60,s.y-200,120,201);g.clip();bkBit("tusk",x,s.y-40,.86,s.fl*.12);g.restore();if(s.life<1.2&&Math.floor(time*12)%2)return;return}
  const n=s.v?"grow":"grow2",N=(BKA[n]||{n:1}).n;bkCell(n,s.t<.2?s.t/.2*N:N-1,x,s.y+8,z,s.fl,1,s.hot&&Math.floor(time*18)%2)}
function bkBoomDraw(b){const h=26;shadow(b.x,b.y+8,40,.35);for(let i=3;i>0;i--)bkBit("thigh",b.x-(b.x-(b.lx||b.x))*i*.8,b.y-h-(b.y-(b.ly||b.y))*i*.8,.62,b.t*17-i*.5,.16);bkBit("thigh",b.x,b.y-h,.62,b.t*17);if(b.t/b.T>.5&&!b.back)glow(b.x,b.y-h,70,"#fff2c8",.35+.25*Math.sin(time*22));b.lx=b.x;b.ly=b.y}
function bkFallDraw(b){const u=b.t/b.T;if(u>=1){bkCell("crown",(b.t-b.T)/.2*3,b.x,b.y+8,.62,1,1-clamp((b.t-b.T-.25)/.17,0,1));return}const H=1-clamp((b.t-b.T+.24)/.24,0,1);if(H<1)bkBit("tusk",b.x,b.y-60-H*620,.86,0)}
function bkSword(){const w=BK.sword,I=BKA.sword;if(!I)return;const u=clamp(w.t/.5,0,1);let x=lerp(w.x0,w.x,u),y=lerp(w.y0,w.y-26,u)-Math.sin(Math.PI*u)*110,a=-.92+w.s*.14+(1-u)*w.s*13;if(w.back!=null){const v=clamp(w.back/.28,0,1);x=lerp(w.x,w.o.x,v);y=lerp(w.y-26,w.o.y-36,v)-Math.sin(Math.PI*v)*60;a+=v*9}
  const stuck=u>=1&&w.back==null;if(stuck){shadow(w.x,w.y+4,16,.35);bkCell("grow",0,w.x,w.y+6,.3)}g.save();g.imageSmoothingEnabled=false;if(stuck){g.beginPath();g.rect(w.x-60,w.y-150,120,152);g.clip()}if(w.gone>1.5)g.globalAlpha=clamp(2.5-w.gone,0,1);g.translate(Math.round(x),Math.round(y));g.rotate(a);const z=1.95;g.drawImage(I,-I.width*z/2,-I.height*z/2,I.width*z,I.height*z);g.restore()}
function bkFloor(){for(const b of BK.fall)if(b.t<b.T){const u=b.t/b.T;g.save();g.translate(b.x,b.y+4);g.scale(1,.62);g.globalAlpha=.2+.45*u;g.fillStyle="#140a08";g.beginPath();g.arc(0,0,12+30*u,0,TAU);g.fill();g.globalAlpha=1;g.strokeStyle=u>.7&&Math.floor(time*22)%2?"#fff":"#ff6a4a";g.lineWidth=4;g.beginPath();g.arc(0,0,46,0,TAU);g.stroke();g.restore()}
  for(const s of BK.sp)if(s.t<0&&!s.die){g.save();g.translate(s.x,s.y+4);g.scale(1,.62);g.strokeStyle="#ff6a4a";g.lineWidth=4;g.globalAlpha=.8;g.beginPath();g.arc(0,0,40,0,TAU);g.stroke();g.restore()}}
mwFloor=(f=>()=>{f();bkFloor()})(mwFloor);
drawnBurns=(f=>()=>f().concat(BK.sword?[{y:BK.sword.y,f:bkSword}]:[],BK.sp.map(s=>({y:s.y,f:()=>bkSpikeDraw(s)})),BK.fall.map(b=>({y:b.y+2,f:()=>bkFallDraw(b)})),BK.boom.map(b=>({y:b.y+14,f:()=>bkBoomDraw(b)})),BK.sh.map(h=>({y:h.y,f:()=>bkBit(h.k,h.x,h.y-16,.8,Math.atan2(h.vy,h.vx)+h.t*14)}))))(drawnBurns);
drawTele=(f=>d=>{if(!isBk(d)||!d.ai||!d.ai.type||!d.ai.type.startsWith("bk"))return f(d);const ai=d.ai;if(ai.st!="wind")return;const p=clamp(ai.t/ai.w,0,1),a=ai.a0;g.save();g.globalCompositeOperation="lighter";g.fillStyle="rgba(255,90,60,"+(.12+.24*p)+")";g.strokeStyle="rgba(255,170,130,"+(.35+.5*p)+")";g.lineWidth=3;
  if(ai.type=="bkpound"){g.save();g.translate(d.x,d.y);g.scale(1,.88);g.rotate(a);g.fillRect(48,-24,340*p,48);g.strokeRect(48,-24,340,48);g.restore()}
  else if(ai.type=="bkquake")for(const o of bkLines(d)){g.save();g.translate(d.x,d.y);g.scale(1,.88);g.rotate(a+o);g.fillRect(50,-26,(d.rage?340:400)*p,52);g.strokeRect(50,-26,d.rage?340:400,52);g.restore()}
  else{const R=ai.type=="bkrage"?70+130*(1-p):60+30*p;g.beginPath();g.ellipse(d.x,d.y,R,R*.7,0,0,TAU);g.stroke();if(ai.type=="bkboom"){g.save();g.translate(d.x,d.y);g.rotate(a);g.beginPath();g.ellipse(200,0,200*p,120*p,0,0,TAU);g.stroke();g.restore()}}
  g.restore();if(p<1)txt("!",d.x,d.y-126,30+p*10,"#ff4a5a")})(drawTele);
breakerAnim=(f=>d=>{const ai=d.ai,S=n=>foeSheet("breaker",n),A=ai&&ai.st!="chase"?ai:null,ty=A&&A.type;let s;const U=(s,u)=>({sh:s,f:clamp(Math.floor(u*s.n),0,s.n-1)}),L=(s,f)=>({sh:s,f:Math.floor(time*f)%Math.max(1,s.n-1)});
  if(d.stun>0)return f(d);
  if(ty=="bkquake"&&(s=S("plant")))return A.st=="wind"?U(s,Math.pow(A.t/A.w,2.2)*.99):A.st=="act"||A.t<A.r*.75?{sh:s,f:s.n-1}:U(s,1-(A.t/A.r-.75)/.25);
  if(ty=="bkboom"){if(A.st=="wind"&&(s=S("grab")))return U(s,A.t/A.w);if(A.st=="act"){if(A.got!=null&&(s=S("catch")))return U(s,(A.t-A.got)/.22);if(A.t<.3&&(s=S("throw")))return U(s,A.t/.24)}if(A.st=="rec"&&(s=S("catch")))return{sh:s,f:s.n-1};if((s=S("throw")))return{sh:s,f:s.n-1}}
  if(d.arm>0&&ty!="bkrage"){
    if(ty=="bkpound"&&(s=S("apound")))return A.st=="wind"?U(s,Math.pow(A.t/A.w,3)*.55):A.st=="act"?U(s,.5+A.t/.08):{sh:s,f:s.n-1};
    if(ty=="bkrain"&&(s=S("apound")))return A.st=="wind"?{sh:s,f:0}:A.st=="act"&&A.n<A.N?U(s,(A.t%.39)/.3):{sh:s,f:s.n-1};
    if(ty=="charge"&&A.st=="wind"&&(s=S("apound")))return{sh:s,f:s.n-1};
    if((ty=="charge"&&A.st=="act"||!A&&Math.hypot(d.vx,d.vy)>28)&&(s=S("arun")))return{sh:s,f:Math.floor(time*(ty?20:11))%s.n};
    if((s=S("aidle")))return{sh:s,f:Math.floor(time*2.6)%s.n}}
  if(ty=="bkrain"&&(s=S("slam")))return A.st=="wind"?U(s,A.t/A.w):A.st=="act"&&A.t<A.a*.8?{sh:s,f:s.n-1}:U(s,A.st=="rec"?0:1-(A.t/A.a-.8)/.2);
  if(ty=="bkrage"&&(s=S("rage")))return A.st=="wind"?U(s,A.t/A.w):{sh:s,f:s.n-1};
  return f(d)})(breakerAnim);
NAMES.breaker=["BONE BREAKER","Break his spikes early, and knock his bone back at him!","#ffcf8a"];
/* brown fur on brown bark: in the autumn forest a thin warm rim lifts him off the ground */
let bkRim=0;
sprite=(f=>(sh,x,y,...a)=>{if(bkRim==1&&g.globalCompositeOperation=="source-over"&&!a[6]){bkRim=2;const t=tintNow;tintNow=["#ffe9c0",1];const b=a.slice();b[7]=(b[7]==null?1:b[7])*.8;for(const[i,j]of[[-2,0],[2,0],[0,-2],[0,2]])f(sh,x+i,y+j,...b);tintNow=t;bkRim=1}return f(sh,x,y,...a)})(sprite);
drawDog=(f=>d=>{if(!isBk(d)||!STORY.on||STORY.room!="timber")return f(d);bkRim=1;try{f(d)}finally{bkRim=0}})(drawDog);
