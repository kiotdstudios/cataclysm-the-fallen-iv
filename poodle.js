"use strict";
/* CRIMSON THREAD, the poodle. He dashes and leaves red thread behind, then yanks it tight. Loose thread is harmless and
   can be cut; thread that glows is about to slice. Cutting a glowing one tangles him up in his own wool.
   One at a time from wave 7. Story maps can place him with spawnDog("poodle",{x,y}); he brings no other dogs along. */
const THR="#ff2b4a",isPd=d=>d.type=="poodle"||d.type=="puppet";
/* thread: st 0 loose, 1 glowing, 2 slicing, 3 fading. cage: a closing ring of 14 threads, seg marks which are left */
let threads=[],cages=[],poodleW=0,poodleMet=false;
function pdReset(){threads=[];cages=[];poodleW=0}
function poodleDue(){if(wave<7||dogs.some(d=>d.type=="poodle"&&!d.dead))return false;if(poodleW!=wave&&wave==7)return poodleW=wave,true;return Math.random()<.06}
Object.assign(AT,{stitch:{w:.5,a:.24,r:.3},yank:{w:.85,a:.24,r:1.15},jab:{w:.58,a:.44,r:.7},cage:{w:.7,a:.3,r:.6},wool:{w:.7,a:.45,r:.8},strings:{w:.8,a:.3,r:.6},rage:{w:.9,a:.3,r:.3},stab:{w:.6,a:.22,r:1}});
/* his fur soaks red from the tips up; his thread copies are all red */
function pdTint(src,h,deep){const k=document.createElement("canvas");k.width=src.width;k.height=src.height;const x=k.getContext("2d");if(deep)x.filter="grayscale(1) contrast(1.25) brightness(1.15)";x.drawImage(src,0,0);x.filter="none";x.globalCompositeOperation="multiply";
  for(let r=0;r<5;r++){const q=x.createLinearGradient(0,r*h,0,(r+1)*h);q.addColorStop(.05,deep?"#ff8090":"#ffc4b4");q.addColorStop(.45,deep?"#ff4a62":"#ff6a68");q.addColorStop(1,deep?"#e02848":"#e8304a");x.fillStyle=q;x.fillRect(0,r*h,k.width,h)}
  x.globalCompositeOperation="destination-in";x.drawImage(src,0,0);return k}
function pdMeet(){if(!poodleMet){poodleMet=true;callouts.push({s:"CRIMSON THREAD",sub:"Slash the glowing threads before he pulls them!",col:THR,t:3,m:3,o:Math.min(2,callouts.length)})}
  let i=0;for(const n in AN.poodle||{})for(const k of["poodleR","poodleT"])setTimeout(()=>foeSheet(k,n),60*++i)}
function pdChoose(d,q){
  if(d.type=="puppet")return q<340?"stab":null;
  if(!d.rage&&d.hp<=d.max/2)return"rage";
  const o=[],mine=dogs.filter(z=>z.type=="puppet"&&z.own===d).length;
  if(q<d.r+96)o.push("jab","jab");if(q>70&&q<560)o.push("stitch","stitch");
  if(q<460&&!cages.length)o.push("cage");if(q<430)o.push("wool");if(!mine)o.push("strings");
  const n=o.filter(m=>m!=d.lastM),m=pick(n.length?n:o);return m||null}
function pdStart(d,type){if(type!="yank")d.lastM=type;if(d.rage)d.ai.w*=.85;
  if(type=="yank"){for(const h of threads)if(h.o===d&&h.st==0){h.st=1;h.t=0}tone(180,d.ai.w,"sawtooth",.05,620)}
  if(type=="strings"||type=="cage")tone(520,.4,"triangle",.05,-200)}
/* nearest point of a thread to x,y, and how far away it is on the tilted floor */
function thNear(h,x,y){const dx=h.x2-h.x1,dy=h.y2-h.y1,u=clamp(((x-h.x1)*dx+(y-h.y1)*dy)/(dx*dx+dy*dy||1),0,1),px=h.x1+dx*u,py=h.y1+dy*u;return{x:px,y:py,q:Math.hypot(x-px,(y-py)/.8)}}
function thCutBy(k,x,y){if(k.down)return false;const q=Math.hypot(x-k.x,y-k.y);if(k.rush)return q<64;return k.atk>0&&q<k.atkR*.95&&(k.atkN==2||q<34||Math.abs(angDiff(Math.atan2(y-k.y,x-k.x),k.atkA))<1.5)}
function thSnip(x,y){burst(x,y-16,THR,12,240,{glow:true,life:.4,size:5});ring(x,y-14,42,"#ffd0d6",.2,4);tone(1500,.07,"triangle",.06,-700);noise(.05,.05,4200)}
const thDrop=d=>{for(const h of threads)if(h.o===d&&h.st<2){h.st=3;h.t=0}cages=cages.filter(c=>c.o!==d)};
function pdTangle(d){thDrop(d);d.stun=2.6;d.tang=2.6;aiReset(d,.8);d.vx=d.vy=0;floatText(d.x,d.y-128,"TANGLED!","#ffd0d6",true);SFX.parry();addShake(7);stop(.06);ring(d.x,d.y-20,120,THR,.35,8);burst(d.x,d.y-30,"#f4e8dc",18,260,{life:.7,size:7});score+=25}
function pdHurt(k,x,y){if(k.down||k.inv>0||k.dash>0||k.rush)return false;hurtCat(k,{x,y:y+(Math.hypot(k.x-x,k.y-y)<2?2:0),vx:0,vy:0,stun:0});burst(k.x,k.y-14,THR,12,280,{glow:true,life:.4});return true}
function stepThreads(dt){
  const on=o=>o&&!o.dead&&dogs.includes(o)&&!(o.stun>0);
  for(const h of threads){h.t+=dt;if(h.st<2&&!on(h.o)){h.st=3;h.t=0}
    if(h.st<2&&!h.live)for(const k of cats){if(k.down||!(k.atk>0||k.rush))continue;const p=thNear(h,k.x,k.y);if(!thCutBy(k,p.x,p.y))continue;const hot=h.st==1,o=h.o;h.st=3;h.t=0;h.cx=p.x;thSnip(p.x,p.y);if(hot)pdTangle(o);break}
    if(h.st==2&&h.t<.17)for(const k of cats){if(h.hit.has(k))continue;const p=thNear(h,k.x,k.y);if(p.q<20&&pdHurt(k,p.x,p.y))h.hit.add(k)}}
  threads=threads.filter(h=>!(h.st==2&&h.t>.3||h.st==3&&h.t>.35));
  for(const c of cages){c.t+=dt;if(!c.o||c.o.dead||!dogs.includes(c.o)){c.dead=true;continue}
    const p=clamp((c.t-.45)/1.9,0,1);c.r=lerp(195,30,p*p*.35+p*.65);
    for(const k of cats){if(k.down)continue;const e=Math.hypot(k.x-c.x,(k.y-c.y)/.8),i=Math.floor(((Math.atan2((k.y-c.y)/.8,k.x-c.x)-c.a+TAU*2)%TAU)/TAU*14)%14;
      if(k.atk>0||k.rush)for(let j=0;j<14;j++)if(c.seg[j]){const a=c.a+(j+.5)/14*TAU,x=c.x+Math.cos(a)*c.r,y=c.y+Math.sin(a)*c.r*.8;if(thCutBy(k,x,y)){c.seg[j]=0;thSnip(x,y)}}
      if(c.t>.45&&c.seg[i]&&Math.abs(e-c.r)<13&&!c.hit.has(k)&&pdHurt(k,c.x+(k.x-c.x)*1.6,c.y+(k.y-c.y)*1.6))c.hit.add(k)}
    const left=c.seg.reduce((a,b)=>a+b,0);if(left>5&&p>=1)for(const k of cats)if(!c.hit.has(k)&&Math.hypot(k.x-c.x,(k.y-c.y)/.8)<50&&pdHurt(k,c.x,c.y+1))c.hit.add(k);
    if(left<6||p>=1){c.dead=true;for(let j=0;j<14;j++)if(c.seg[j]){const a=c.a+(j+.5)/14*TAU;P({x:c.x+Math.cos(a)*c.r,y:c.y+Math.sin(a)*c.r*.8-14,vx:Math.cos(a)*120,vy:Math.sin(a)*90,life:.4,size:4,col:THR,glow:true})}}}
  cages=cages.filter(c=>!c.dead);
  for(const d of dogs)if(d.type=="puppet"&&!d.dead&&(!d.own||d.own.dead||!dogs.includes(d.own)))dmgDog(d,99,null,0,0,"string");
  for(const d of dogs)if(d.tang>0)d.tang=d.stun>0?Math.max(0,d.tang-dt):0}
const pdOut=d=>d.x<AX0&&d.vx<0||d.x>AX1&&d.vx>0||d.y<AY0&&d.vy<0||d.y>AY1&&d.vy>0;
function pdAct(d,t,dt){
  const ai=d.ai,ty=ai.type;ai.t+=dt;
  if(ai.st=="wind"){
    if(ty!="yank"&&ai.t<ai.w*(ty=="jab"?.45:.6))ai.a0=Math.atan2(t.y-d.y,t.x-d.x);if(ty!="yank"){d.fx=Math.cos(ai.a0);d.fy=Math.sin(ai.a0)}
    d.vx*=Math.pow(.01,dt);d.vy*=Math.pow(.01,dt);
    if(Math.random()<dt*22)P({x:d.x+rnd(-d.r,d.r),y:d.y-rnd(0,70),vy:-60,life:.35,size:4,col:THR,glow:true});
    if(ty=="wool"&&Math.random()<dt*30)P({x:d.x+rnd(-44,44),y:d.y-rnd(50,95),vx:rnd(-30,30),vy:rnd(-40,10),life:.6,size:rnd(4,8),col:"#e6dccb"});
    if(ai.t>=ai.w){ai.st="act";ai.t=0;ai.fired=false}}
  if(ai.st=="act"){const a=ai.a0;
    if(!ai.fired){ai.fired=true;
      if(ty=="stitch"||ty=="stab"){d.pv=ty=="stab"?900:1250;SFX.dash();pulse(d.x,d.y,190,THR,.2);burst(d.x,d.y+10,"#e8d6aa",8,190,{life:.4,size:5});
        if(ty=="stitch"){ai.th={x1:d.x,y1:d.y,x2:d.x,y2:d.y,st:0,t:0,o:d,live:true,hit:new Set()};threads.push(ai.th)}}
      else if(ty=="yank"){let n=0;for(const h of threads)if(h.o===d&&h.st==1){h.st=2;h.t=0;n++;const mx=(h.x1+h.x2)/2,my=(h.y1+h.y2)/2;pulse(mx,my,170,THR,.2);for(let i=0;i<8;i++){const u=Math.random();P({x:lerp(h.x1,h.x2,u),y:lerp(h.y1,h.y2,u)-16,vx:rnd(-160,160),vy:rnd(-220,-40),life:.4,size:rnd(3,6),col:pick([THR,"#ffd0d6"]),glow:true})}hitProps(mx,my,46,Math.atan2(h.y2-h.y1,h.x2-h.x1),THR,null)}
        if(n){addShake(9);stop(.05);tone(1900,.16,"sawtooth",.06,-1500);noise(.16,.1,3200)}}
      else if(ty=="cage"){const free=(x,y)=>x>AX0+20&&x<AX1-20&&y>AY0+20&&y<AY1-20&&!(window.STORY&&STORY.on&&!stFree(x,y)),open=d.rage?2:3;let gap=rnd(0,TAU);for(let i=0;i<24&&!free(t.x+Math.cos(gap)*170,t.y+Math.sin(gap)*136);i++)gap=rnd(0,TAU);
        cages.push({x:t.x,y:t.y,r:195,a:gap-open/28*TAU,seg:Array.from({length:14},(_,i)=>i<open?0:1),t:0,o:d,hit:new Set()});floatText(t.x,t.y-90,"get out!","#ffd0d6");tone(900,.3,"triangle",.05,500)}
      else if(ty=="wool")pdNeedles(d,d.rage?12:10,rnd(0,TAU));
      else if(ty=="strings"){floatText(d.x,d.y-128,"PUPPETS!",THR,true);tone(300,.4,"triangle",.05,500);for(let i=0;i<(d.rage?2:1);i++){const s=i?-1:1,x=clamp(d.x-Math.sin(a)*s*95,AX0+20,AX1-20),y=clamp(d.y+Math.cos(a)*s*80,AY0+20,AY1-20),ok=!(window.STORY&&STORY.on&&!stFree(x,y));spawnDog("puppet",{x:ok?x:d.x,y:ok?y:d.y});const p=dogs[dogs.length-1];p.own=d;p.spawn=.9;p.ai.cd=rnd(.7,1.3)}}
      else if(ty=="rage"){d.rage=1;d.sh="poodleR";d.spd*=1.15;d.flash=.15;floatText(d.x,d.y-128,"BLOOD WOOL!",THR,true);SFX.boom();addShake(9);pulse(d.x,d.y-20,420,THR,.5);for(let i=0;i<3;i++)rings.push({x:d.x,y:d.y-10,r:6,max:200+i*60,col:THR,t:.35+i*.12,m:.35+i*.12,w:8});burst(d.x,d.y-50,THR,30,340,{glow:true,life:.7,size:7});for(const k of cats)if(!k.down&&dist(k,d)<130){const q=dist(k,d)||1;k.vx+=(k.x-d.x)/q*620;k.vy+=(k.y-d.y)/q*620}}
    }
    if(ty=="stitch"||ty=="stab"){d.vx=Math.cos(a)*d.pv;d.vy=Math.sin(a)*d.pv;if(ai.th){ai.th.x2=d.x;ai.th.y2=d.y}d.trT=(d.trT||0)-dt;if(d.trT<=0){d.trT=.035;trail(d,.45)}P({x:d.x,y:d.y-14,life:.3,size:7,col:THR,glow:true,drag:1});
      for(const k of cats){if(k.down||ai.hit.has(k))continue;if(dist(k,d)<d.r+18){ai.hit.add(k);if(foeHit(k,d)&&d.ai!==ai){if(ai.th)ai.th.live=false;return}}}
      if(pdOut(d))ai.t=ai.a}
    else{d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt)}
    if(ty=="jab"){const n=Math.min(2,Math.floor(ai.t/ai.a*3));if(ai.n!==n){ai.n=n;tone(1100+n*160,.05,"triangle",.05,-500);noise(.05,.05,3800);d.vx=Math.cos(a)*230;d.vy=Math.sin(a)*230;pulse(d.x+Math.cos(a)*70,d.y+Math.sin(a)*56,130,THR,.12);
        for(const k of cats){if(k.down)continue;if(dist(k,d)<d.r+100&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<.5&&foeHit(k,d)&&d.ai!==ai)return}}}
    if(ty=="wool"&&d.rage&&!ai.two&&ai.t>ai.a*.8){ai.two=true;pdNeedles(d,12,ai.off+Math.PI/12)}
    if(ai.t>=ai.a){
      if(ty=="stitch"){d.vx*=.1;d.vy*=.1;ai.th.x2=d.x;ai.th.y2=d.y;ai.th.live=false;ai.th.t=0;if(Math.hypot(ai.th.x2-ai.th.x1,ai.th.y2-ai.th.y1)<50)threads=threads.filter(h=>h!==ai.th);
        const c=(ai.chain||0)+1;if(c<(d.rage?4:3)){startAtk(d,"stitch",t);d.ai.w=d.rage?.24:.3;d.ai.chain=c}else if(threads.some(h=>h.o===d&&h.st==0))startAtk(d,"yank",t);else{ai.st="rec";ai.t=0}return}
      if(ty=="stab"){d.vx*=.1;d.vy*=.1}
      ai.st="rec";ai.t=0}}
  if(ai.st=="rec"){d.vx*=Math.pow(.02,dt);d.vy*=Math.pow(.02,dt);if(ai.t>=ai.r)aiReset(d,ty=="cage"?1.5:rnd(.8,1.6)*(d.rage?.7:1)*(d.type=="puppet"?1.5:1))}}
function pdNeedles(d,n,off){d.ai.off=off;for(let i=0;i<n;i++){const a=off+i/n*TAU;eps.push({x:d.x+Math.cos(a)*24,y:d.y-10+Math.sin(a)*20,vx:Math.cos(a)*235,vy:Math.sin(a)*235*.8,t:0,life:2.4,r:9,col:THR,o:d})}
  SFX.zap();addShake(4);burst(d.x,d.y-60,"#efe6d6",26,300,{life:.7,size:8});ring(d.x,d.y-14,90,THR,.25,6)}
/* ---------- pictures ---------- */
function poodleAnim(d){
  const ai=d.ai,S=n=>foeSheet(d.sh,n),A=ai&&ai.st!="chase"?ai:null;let s;
  if(d.stun>0&&(s=S("hurt")))return{sh:s,f:d.stun>.6?1+Math.floor(time*9)%3:at01(s,1-d.stun/.6)};
  if(A){const ty=A.type,p=clamp(A.t/A.w,0,1);
    if((ty=="stitch"||ty=="stab")&&A.st!="rec"&&(s=S("dash")))return{sh:s,f:A.st=="wind"?at01(s,p,0,4):at01(s,A.t/A.a,5,9)};
    if((ty=="yank"||ty=="jab")&&(s=S(ty=="yank"?"slash2":"slash1")))return{sh:s,f:A.st=="wind"?at01(s,Math.pow(p,.7),0,s.imp-(ty=="yank"?1:0)):A.st=="act"?at01(s,A.t/A.a,s.imp,s.imp+7):at01(s,A.t/Math.max(.05,A.r),s.imp+7,s.n)};
    if((ty=="cage"||ty=="wool"||ty=="strings"||ty=="rage")&&(s=S("cast")))return{sh:s,f:A.st=="wind"?at01(s,Math.pow(p,.6),0,11):A.st=="act"?at01(s,A.t/A.a,11,13):at01(s,A.t/Math.max(.05,A.r),13,s.n)}}
  if((!A&&Math.hypot(d.vx,d.vy)>40||d.hop>0)&&(s=S("run")))return{sh:s,f:Math.floor(d.anim*3.4)%s.n};
  s=S("idle");return s?{sh:s,f:Math.floor(time*(A?20:11))%s.n}:null}
function thLine(x1,y1,x2,y2,w,col,al){g.globalAlpha=clamp(al,0,1);g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
/* a needle stuck in the floor at each end */
function thPin(x,y,al){g.globalAlpha=al;g.strokeStyle="#1a0a12";g.lineWidth=5;g.beginPath();g.moveTo(x,y+4);g.lineTo(x+3,y-24);g.stroke();g.strokeStyle="#e8ecf6";g.lineWidth=2.5;g.stroke()}
function drawThreads(){
  if(!threads.length&&!cages.length&&!dogs.some(isPd))return;g.save();g.lineCap="round";
  for(const h of threads){const y1=h.y1-16,y2=h.y2-16,fl=.5+.5*Math.sin(time*34);
    if(h.st==0){const sag=10+3*Math.sin(time*3+h.x1);for(const[w,c,al]of[[5,"#3a0612",.55],[2.5,THR,.95]]){g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(h.x1,y1);g.quadraticCurveTo((h.x1+h.x2)/2,(y1+y2)/2+sag,h.x2,y2);g.stroke()}thPin(h.x1,h.y1,1);if(!h.live)thPin(h.x2,h.y2,1)}
    else if(h.st==1){const p=clamp(h.t/.8,0,1);g.globalCompositeOperation="lighter";thLine(h.x1,y1,h.x2,y2,30,THR,.1+.22*p);thLine(h.x1,y1,h.x2,y2,12,THR,.35+.35*fl);g.globalCompositeOperation="source-over";thLine(h.x1,y1,h.x2,y2,3+p*2,fl>.5?"#fff":"#ff90a0",1);thPin(h.x1,h.y1,1);thPin(h.x2,h.y2,1)}
    else if(h.st==2){const a=1-h.t/.3;g.globalCompositeOperation="lighter";thLine(h.x1,y1,h.x2,y2,54*a,THR,.6*a);thLine(h.x1,y1,h.x2,y2,20*a,"#ff8090",a);thLine(h.x1,y1,h.x2,y2,7*a+1,"#fff",a);g.globalCompositeOperation="source-over"}
    else{const a=1-h.t/.35,mx=(h.x1+h.x2)/2,my=(y1+y2)/2,k=h.t*60;thLine(h.x1,y1,lerp(h.x1,mx,a*.9),lerp(y1,my,a*.9)+k,2.5,THR,a);thLine(h.x2,y2,lerp(h.x2,mx,a*.9),lerp(y2,my,a*.9)+k,2.5,THR,a)}}
  for(const c of cages){const in0=clamp(c.t/.45,0,1);for(let j=0;j<14;j++){if(!c.seg[j])continue;const a0=c.a+j/14*TAU,a1=c.a+(j+1)/14*TAU,x1=c.x+Math.cos(a0)*c.r,y1=c.y+Math.sin(a0)*c.r*.8,x2=c.x+Math.cos(a1)*c.r,y2=c.y+Math.sin(a1)*c.r*.8;
      for(const z of[10,34]){g.globalCompositeOperation="lighter";thLine(x1,y1-z,x2,y2-z,12,THR,.35*in0);g.globalCompositeOperation="source-over";thLine(x1,y1-z,x2,y2-z,3,c.t<.45?THR:"#ff90a0",in0)}
      thLine(x1,y1-34,x2,y2-10,1.5,THR,.7*in0);thPin(x1,y1,in0)}}
  g.restore()}
/* drawn on top of him: stabs, thread wraps, and the strings that hold a puppet up */
function pdOver(d){
  const ai=d.ai||{};
  if(d.type=="puppet"){g.save();const a=d.spawn>0?1-d.spawn/.9:1;for(const[x,y]of[[-24,-44],[-8,-92],[10,-92],[26,-44]]){const s=Math.sin(time*2+x)*5;for(const[y0,y1,al]of[[0,120,.8],[120,240,.5],[240,360,.2]])thLine(d.x+x+s*y0/200,d.y+y-y0,d.x+x+s*y1/200,d.y+y-y1,2,THR,al*a)}g.restore()}
  if(ai.type=="jab"&&ai.st=="act"){const p=(ai.t/ai.a*3)%1,a=ai.a0,n=Math.floor(ai.t/ai.a*3),o=(n-1)*.16,L=(d.r+100)*Math.min(1,p*3),x=d.x+Math.cos(a)*18,y=d.y-30+Math.sin(a)*14;g.save();g.lineCap="round";g.globalCompositeOperation="lighter";const x2=d.x+Math.cos(a+o)*L,y2=d.y-22+Math.sin(a+o)*L*.8;thLine(x,y,x2,y2,14*(1-p),THR,1-p);thLine(x,y,x2,y2,5*(1-p)+1,"#fff",1-p);g.restore()}
  if(d.tang>0){g.save();g.lineCap="round";for(let i=0;i<6;i++){const y=d.y-10-i*12,w=30-Math.abs(i-2)*3,s=Math.sin(time*22+i)*3;thLine(d.x-w+s,y-5*(i%2?1:-1),d.x+w+s,y+5*(i%2?1:-1),6,"#3a0612",.7);thLine(d.x-w+s,y-5*(i%2?1:-1),d.x+w+s,y+5*(i%2?1:-1),3,THR,1)}g.restore()}}
function pdTele(d){
  const ai=d.ai;if(!ai||ai.st!="wind")return;const p=clamp(ai.t/ai.w,0,1),a=ai.a0,ty=ai.type,al=.25+.5*p;g.save();g.globalCompositeOperation="lighter";g.fillStyle="rgba(255,30,60,"+al+")";g.strokeStyle="rgba(255,170,180,"+(al+.2)+")";g.lineWidth=3;
  if(ty=="stitch"||ty=="stab"){const L=ty=="stab"?215:320,w=d.r+8;g.translate(d.x,d.y);g.scale(1,.8);g.rotate(Math.atan2(Math.sin(a)/.8,Math.cos(a)));g.beginPath();g.moveTo(0,-w*p);g.lineTo(L-30,-w*p);g.lineTo(L,0);g.lineTo(L-30,w*p);g.lineTo(0,w*p);g.closePath();g.fill();g.beginPath();g.moveTo(0,-w);g.lineTo(L-30,-w);g.lineTo(L,0);g.lineTo(L-30,w);g.lineTo(0,w);g.closePath();g.stroke()}
  else if(ty=="jab"){const R=d.r+100;g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R*p+8,(R*p+8)*.8,0,a-.5,a+.5);g.closePath();g.fill();g.beginPath();g.moveTo(d.x,d.y);g.ellipse(d.x,d.y,R,R*.8,0,a-.5,a+.5);g.closePath();g.stroke()}
  else if(ty=="wool"){const n=d.rage?12:10;for(let i=0;i<n;i++){const q=i/n*TAU+time*.6;g.beginPath();g.moveTo(d.x+Math.cos(q)*40,d.y+Math.sin(q)*32);g.lineTo(d.x+Math.cos(q)*(50+p*80),d.y+Math.sin(q)*(40+p*64));g.stroke()}}
  else if(ty!="yank"){const R=d.r*(1.5+2*(1-p));g.beginPath();g.ellipse(d.x,d.y,R,R*.8,0,0,TAU);g.stroke()}
  g.restore();if(p<1)txt("!",d.x,d.y-(d.type=="puppet"?108:132),30+p*10,ty=="yank"?"#fff":THR)}
function drawNeedle(e){const a=Math.atan2(e.vy||0,e.vx||1),x=e.x,y=e.y-12,c=Math.cos(a),s=Math.sin(a);g.save();g.lineCap="round";g.globalCompositeOperation="lighter";thLine(x-c*46,y-s*46,x,y,8,THR,.35);g.globalCompositeOperation="source-over";thLine(x-c*40,y-s*40,x-c*10,y-s*10,2,THR,.9);thLine(x-c*13,y-s*13,x+c*13,y+s*13,7,"#1a0a12",1);thLine(x-c*12,y-s*12,x+c*12,y+s*12,3.5,"#ffe4e8",1);g.restore()}
