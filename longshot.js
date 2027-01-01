"use strict";
/* LONGSHOT, the greyhound archer of Timberfall Forest. Deadly from far off, weak up close: the fight is about getting to him.
   DEAD EYE     a thin line of light shows where he aims. It follows the cat, then locks, then the arrow comes. Trunks, stumps and logs stop it. A cut at the right moment sends it back to him.
   TRICK ARROWS he shoots into the sky and three shadows gather round the cat. One arrow is real: just before they land the false ones flicker and his stays solid. He shoots in pairs. Below half his health it is three in a row, and the shadows come twice.
   BOW SWIPE    whoever stands next to him gets the bow, and is thrown back. White flash: it can be parried.
   LEAF STEP    he goes up in leaves and comes out by another tree. The leaves shake there first: be waiting, and he is caught.
   Place him with spawnDog("longshot",{x,y}). Art: assets/anim/ls_*.webp, cells of 172 by 192, feet on line 178, body centre 86; "_b" is from behind. */
const isLs=d=>d.type=="longshot",LSC="#7fd4ff",LSZ=1.3,LSA={},LS={fx:[],ar:[],vo:[],fr:[],bm:[],go:[],die:null};let lsAsk=0;
function lsLoad(){if(lsAsk)return;lsAsk=1;for(const n of["idle","idle_b","walk","walk_b","aim","aim_b","sky","sky_b","swipe","swipe_b","die","arrow","fall","hit","arc","leaf","chg","vol"]){const i=new Image();i.onload=()=>{LSA[n]={img:i,n:Math.max(1,Math.round(i.naturalWidth/172))}};i.src="assets/anim/ls_"+n+".webp"}}
function lsReset(){LS.fx=[];LS.ar=[];LS.vo=[];LS.fr=[];LS.bm=[];LS.go=[];LS.die=null}
mwReset=(f=>()=>{f();lsReset()})(mwReset);
spawnDog=(f=>(t,at)=>{if(t!="longshot")return f(t,at);lsLoad();const m=roninMet;roninMet=true;f("ronin",at);roninMet=m;const d=dogs[dogs.length-1],h=Math.round(20*dm().hp);Object.assign(d,{type:"longshot",hp:h,max:h,gd:2,gm:2,r:24,sc:LSZ,stp:0,sw:0})})(spawnDog);
DUEL.longshot={hp:20,gd:2};
NAMES.longshot=["LONGSHOT","Get behind a tree. Then get to him.",LSC];
if(/try=timber/.test(location.search))lsLoad();
const lsFx=(n,x,y,T,o={})=>LS.fx.push(Object.assign({n,x,y,t:0,T,fl:1,z:LSZ,rot:0,up:0},o));
const lsLeaves=(x,y,n,v=300)=>{const K=STORY.on&&TF.kick;if(K)K(x,y,n,v);for(let i=0;i<n*.6;i++)P({x:x+rnd(-24,24),y:y-rnd(0,90),vx:rnd(-170,170),vy:rnd(-190,-20),grav:120,life:rnd(.4,.9),size:rnd(3,6),col:pick(["#c8402a","#e07a2c","#f0b040","#8a2a20"]),drag:.95})};
const lsSpark=(x,y,n,v=300)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.3,1)*v;P({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8-40,life:rnd(.25,.65),size:rnd(2,5),col:pick(["#fff","#dff6ff",LSC,"#3a8fe0"]),glow:true,drag:.92})}};
const lsTo=(d,st,o)=>{d.ai=Object.assign({st,t:0,cd:9,w:1,a:1,r:1,a0:(d.ai&&d.ai.a0)||0},o)};
const lsFace=(d,t)=>{const a=Math.atan2(t.y-d.y,t.x-d.x);d.ai.a0=a;d.fx=Math.cos(a);d.fy=Math.sin(a)};
const lsMad=d=>d.hp<=d.max/2;
/* what an arrow runs into at foot height: a trunk, a stump, a log. ig: what he himself is leaning on */
function lsWall(x,y,ig){if(!STORY.on)return null;x-=SX;y-=SY;for(const s of ROOMS[STORY.room].solid){if(ig&&ig.includes(s)||typeof AWAY!="undefined"&&AWAY.has(s[4]))continue;const a=(x-s[0])/(s[2]+7),b=(y-s[1])/(s[3]+7);if(a*a+b*b<1)return s}return null}
const lsLean=d=>!STORY.on?[]:ROOMS[STORY.room].solid.filter(s=>{const a=(d.x-SX-s[0])/(s[2]+16),b=(d.y-SY-s[1])/(s[3]+10);return a*a+b*b<1});
function lsRay(x,y,a,q,ig){const c=Math.cos(a),s=Math.sin(a);for(let i=20;i<q;i+=6)if(lsWall(x+c*i,y+s*i,ig))return[x+c*i,y+s*i,1];return[x+c*q,y+s*q,0]}
/* a place beside a tree or a stump, well away from the cat; otherwise any free ground */
function lsSpot(d,k){const o=[],hx=d.hx==null?d.x:d.hx,hy=d.hy==null?d.y:d.hy,ok=(x,y,far)=>{const q=Math.hypot(x-k.x,y-k.y);return q>230&&q<far&&Math.hypot(x-hx,y-hy)<520&&Math.hypot(x-d.x,y-d.y)>130&&stFree(x,y)&&!apart({x,y},k)};
  if(STORY.on&&STORY.room=="timber")for(const p of TF.PR){if(!["tree","giant","stump","down"].includes(p.k))continue;for(const s of[-1,1]){const w=p.k=="giant"?86:p.k=="down"?120:p.k=="stump"?62:44,x=SX+p.x+s*w,y=SY+p.y+6;if(ok(x,y,470))o.push([x,y])}}
  if(o.length)return pick(o);for(let i=0;i<40;i++){const a=rnd(0,TAU),q=rnd(240,400),x=k.x+Math.cos(a)*q,y=k.y+Math.sin(a)*q*.8;if(ok(x,y,430))return[x,y]}return[d.x,d.y]}
/* the arrowhead at full draw */
const lsTip=(d,a)=>{const f=d.fl||1;return[d.x+f*44+Math.cos(a)*28,d.y-84+Math.sin(a)*20]};
function lsStep(d,k,quick){const s=lsSpot(d,k);lsFx("leaf",d.x,d.y,.5);lsLeaves(d.x,d.y,22,520);lsSpark(d.x,d.y-50,8,220);ring(d.x,d.y-30,90,LSC,.3,5);noise(.28,.09,2600);tone(620,.22,"triangle",.045,380);d.hid=1;d.vx=d.vy=0;d.stp=time+(lsMad(d)?3.4:4.6);
  /* a streak of leaves runs from here to there */const n=Math.ceil(Math.hypot(s[0]-d.x,s[1]-d.y)/46);for(let i=1;i<n;i++)LS.go.push({x:lerp(d.x,s[0],i/n),y:lerp(d.y,s[1],i/n),t:i/n*.34});
  lsTo(d,"gone",{w:quick?.62:.82,to:s})}
const lsAim=d=>lsTo(d,"aim",{w:(lsMad(d)?.68:.84)*dm().w,r:.6,n:lsMad(d)?3:2});
const lsSky=d=>lsTo(d,"sky",{w:.52*dm().w,r:.9,n:lsMad(d)?2:1});
const lsSwipe=(d,w=.5)=>{lsTo(d,"wind",{type:"lsswipe",w:Math.max(.36,w*dm().w),a:.2,r:1.05,gl:0});tone(180,.2,"sawtooth",.035,120)};
function lsAct(d,t,dt){const ai=d.ai;ai.t+=dt;const q=dist(d,t);d.vx*=Math.pow(.01,dt);d.vy*=Math.pow(.01,dt);
  if(ai.st=="roam"){lsFace(d,t);if(d.hold>time){ai.t=0;return}if(ai.s==null){ai.s=Math.random()<.5?1:-1;ai.fl=0}ai.fl-=dt;
    /* he keeps his distance, and circles */const a=ai.a0,want=q<250?-1:q>390?1:0,X=Math.cos(a)*want+Math.cos(a+1.57)*ai.s*.8,Y=Math.sin(a)*want+Math.sin(a+1.57)*ai.s*.8,m=Math.hypot(X,Y)||1,v=want<0?128:92;if(ai.fl<=0&&!stFree(d.x+X/m*34,d.y+Y/m*34)){ai.s*=-1;ai.fl=.6}d.vx=X/m*v;d.vy=Y/m*v;
    if(apart(d,t)){ai.t=0;return}
    if(q<112){ai.nr=(ai.nr||0)+dt;if(ai.nr>.16){if(time>d.stp&&Math.random()<.5)lsStep(d,t);else lsSwipe(d)}return}ai.nr=0;
    if(ai.t<ai.cd)return;const wall=lsRay(d.x,d.y,a,q-20,lsLean(d))[2];d.k=(d.k||0)+1;
    if(wall&&time>d.stp&&d.k%2)lsStep(d,t);else if(wall||d.k%3==2)lsSky(d);else lsAim(d);return}
  if(ai.st=="gone"){d.hid=1;const s=ai.to;/* the leaves shake where he is about to be */if(ai.t>ai.w*.3){if(!ai.s1){ai.s1=1;noise(.3,.05,3600)}if(Math.random()<dt*46)lsLeaves(s[0]+rnd(-26,26),s[1]-rnd(0,30),1,240);if(Math.random()<dt*30)P({x:s[0]+rnd(-30,30),y:s[1]-rnd(60,170),vx:rnd(-20,20),vy:rnd(50,130),life:.7,size:rnd(3,6),col:pick(["#c8402a","#e07a2c","#f0b040"]),drag:.99})}
    if(ai.t<ai.w)return;d.x=s[0];d.y=s[1];d.hid=0;lsFx("leaf",d.x,d.y,.45);lsLeaves(d.x,d.y,16,420);noise(.2,.08,2200);lsTo(d,"land",{w:.34});lsFace(d,t);return}
  if(ai.st=="land"){lsFace(d,t);if(ai.t>ai.w){d.k=(d.k||0)+1;d.k%2?lsAim(d):lsSky(d)}return}
  if(ai.st=="aim"){const lock=ai.w-.28;if(ai.t<lock){lsFace(d,t);ai.D=q-44;if(q<92&&ai.t>.2){lsSwipe(d,.42);return}}if(!ai.s1){ai.s1=1;tone(140,ai.w,"sawtooth",.02,240);noise(.1,.05,900)}
    /* light and leaves are drawn in to the tip */const[tx,ty]=lsTip(d,ai.a0);if(Math.random()<dt*70){const b=rnd(0,TAU),r=rnd(50,120);P({x:tx+Math.cos(b)*r,y:ty+Math.sin(b)*r,vx:-Math.cos(b)*r*3.4,vy:-Math.sin(b)*r*3.4,life:.28,size:rnd(2,5),col:pick(["#fff",LSC,"#3a8fe0"]),glow:true,drag:1})}
    if(!ai.lk&&ai.t>=lock){ai.lk=1;tone(1900,.12,"triangle",.07,600);ring(tx,ty,46,"#fff",.2,4);pulse(tx,ty,160,LSC,.2)}
    if(ai.t<ai.w)return;lsLoose(d,ai.a0);if(--ai.n>0){const n=ai.n;lsTo(d,"aim",{w:.5*dm().w,r:.7,n});return}lsTo(d,"rec",{r:ai.r,p:"aim"});return}
  if(ai.st=="sky"){lsFace(d,t);if(!ai.s1){ai.s1=1;tone(200,.6,"sawtooth",.025,320)}if(q<92&&ai.t<ai.w*.5){lsSwipe(d,.42);return}if(ai.t<ai.w)return;lsVolley(d,t,1.42);if(ai.n>1)LS.vo.push({wait:.95,d});lsTo(d,"rec",{r:.55,p:"sky"});return}
  if(ai.st=="wind"){if(ai.t<ai.w*.7)lsFace(d,t);if(ai.t<ai.w)return;ai.st="act";ai.t=0;const a=ai.a0;noise(.2,.14,1500);tone(320,.2,"sawtooth",.05,-200);addShake(5);d.vx=Math.cos(a)*260;d.vy=Math.sin(a)*220;lsFx("arc",d.x+Math.cos(a)*54,d.y-36+Math.sin(a)*34,.32,{rot:a,z:1.5});lsLeaves(d.x+Math.cos(a)*50,d.y+Math.sin(a)*40,14,360);lsSpark(d.x+Math.cos(a)*60,d.y-34+Math.sin(a)*40,10,340);
    for(const k of cats){if(k.down)continue;if(dist(k,d)<d.r+96&&Math.abs(angDiff(Math.atan2(k.y-d.y,k.x-d.x),a))<1.35){const h=k.hp;if(foeHit(k,d)){if(d.stun>0)return;if(k.hp<h){k.vx=Math.cos(a)*980;k.vy=Math.sin(a)*820}break}}}return}
  if(ai.st=="act"){if(ai.t>ai.a){ai.st="rec";ai.t=0;ai.p="swipe"}return}
  if(ai.st=="rec"){if(ai.t>ai.r){if(q<190&&time>d.stp)lsStep(d,t);else lsTo(d,"roam",{cd:rnd(.04,.16)})}return}
  if(d.wasOpen){d.wasOpen=0;lsStep(d,t,1);return}lsTo(d,"roam",{cd:rnd(.3,.8)})}
/* ---------- the arrow ---------- */
function lsLoose(d,a){const ig=lsLean(d),e=lsRay(d.x,d.y,a,980,ig),x=d.x+Math.cos(a)*44,y=d.y+Math.sin(a)*30,[tx,ty]=lsTip(d,a);LS.ar.push({x,y,a,d,ig,q:0,t:0,h:y-ty,h0:y-ty,D:Math.max(60,d.ai.D||300)});{const D=(d.ai.D||300)+44,L=Math.min(Math.hypot(e[0]-d.x,e[1]-d.y),D+130);LS.bm.push({x1:tx,y1:ty,x2:d.x+Math.cos(a)*L,y2:d.y+Math.sin(a)*L-lerp(84,34,Math.min(1.3,L/D)),t:0})};SFX.shoot&&SFX.shoot();noise(.18,.16,4200);tone(980,.22,"triangle",.09,-700);tone(90,.18,"sine",.1,-40);addShake(7);stop(.035);zoom=Math.max(zoom,.012);ring(tx,ty,80,"#fff",.22,6);ring(tx,ty,130,LSC,.34,4);pulse(tx,ty,300,LSC,.22);lsSpark(tx,ty,18,440);lsLeaves(d.x,d.y,10,340);d.vx-=Math.cos(a)*200;d.vy-=Math.sin(a)*160;
  /* the wind of it lifts the leaves all along the way */const L=Math.hypot(e[0]-x,e[1]-y);for(let i=30;i<Math.min(L,760);i+=52)LS.go.push({x:x+Math.cos(a)*i,y:y+Math.sin(a)*i,t:i/1150,n:2})}
function lsArrows(dt){for(const A of LS.ar){A.t+=dt;const v=A.back?1700:1450;if(A.back){if(A.d.dead||A.d.hid){A.end=1;continue}A.a=Math.atan2(A.d.y-A.y,A.d.x-A.x)}
    const n=Math.max(1,Math.ceil(v*dt/8));for(let i=0;i<n&&!A.end;i++){A.x+=Math.cos(A.a)*v*dt/n;A.y+=Math.sin(A.a)*v*dt/n;A.q+=v*dt/n;A.h=A.back?46:lerp(A.h0,34,Math.min(1,A.q/A.D));
      if(A.back){if(Math.hypot(A.d.x-A.x,A.d.y-A.y)<26){A.end=1;const d=A.d,k=cats[0];d.stun=1.7;d.gd=0;d.gt=0;aiReset(d,1);stop(.1);addShake(12);lsFx("hit",d.x,d.y,.5,{z:.95});ring(d.x,d.y-40,150,"#fff",.35,8);pulse(d.x,d.y-40,380,LSC,.3);lsSpark(d.x,d.y-46,28,460);floatText(d.x,d.y-140,"RIGHT BACK!","#fff",true);SFX.perfect();dmgDog(d,4,k,Math.cos(A.a)*340,Math.sin(A.a)*280,"sword")}continue}
      const s=lsWall(A.x,A.y,A.ig);if(s){A.end=1;lsStuck(A,s);break}
      for(const k of cats){if(k.down||Math.hypot(k.x-A.x,(k.y-A.y)/.8)>25)continue;
        /* a cut just as it arrives */if(k.swAt!=null&&k.fresh&&time-k.swAt<dm().par+.07&&!(k.inv>0&&k.hurt>0)){A.back=1;A.t=0;A.q=0;k.inv=Math.max(k.inv,.35);SFX.parry();stop(.11);slow=Math.max(slow,.2);addShake(9);zoom=Math.max(zoom,.03);clang(k,{x:A.x,y:A.y},true);ring(k.x,k.y-24,120,"#fff",.3,8);pulse(k.x,k.y,320,"#fff",.25);floatText(k.x,k.y-84,"PARRY!","#fff",true);k.sta=Math.min(1,(k.sta||0)+.4);k.tired=false;break}
        if(k.dash>0){if(!A.gz){A.gz=1;try{perfect(k,A.d)}catch(e){}}continue}if(k.inv>0)continue;A.end=1;lsFx("hit",k.x,k.y+4,.42,{z:.7});lsSpark(k.x,k.y-26,20,380);hurtCat(k,{x:k.x-Math.cos(A.a)*20,y:k.y-Math.sin(A.a)*16,vx:0,vy:0,stun:0});heavy(k);break}
      if(A.q>1150)A.end=1}
    for(let i=0;i<3;i++)P({x:A.x-Math.cos(A.a)*rnd(0,40),y:A.y-A.h-Math.sin(A.a)*rnd(0,30)+rnd(-7,7),vx:-Math.cos(A.a)*rnd(40,190),vy:-Math.sin(A.a)*rnd(40,160)+rnd(-40,40),life:rnd(.2,.5),size:rnd(2,6),col:pick(["#fff","#dff6ff",LSC,"#3a8fe0"]),glow:true,drag:.94})}
  LS.ar=LS.ar.filter(a=>!a.end)}
function lsStuck(A,s){const x=A.x,y=A.y-A.h;SFX.block?SFX.block():tone(150,.14,"square",.07,-60);noise(.12,.13,700);addShake(6);lsSpark(x,y,18,320);ring(x,y,64,LSC,.28,5);pulse(x,y,190,LSC,.2);for(let i=0;i<12;i++)P({x,y,vx:-Math.cos(A.a)*rnd(40,260)+rnd(-90,90),vy:rnd(-220,30),grav:600,life:rnd(.4,.8),size:rnd(3,7),col:pick(["#6b4022","#8a5a30","#3c2414"])});lsLeaves(SX+s[0],SY+s[1],16,300);LS.bm.push({stuck:1,x,y,a:A.a,t:0})}
/* ---------- three shadows ---------- */
function lsVolley(d,t,T){const r=Math.floor(rnd(0,3)),a=rnd(0,TAU);LS.vo.push({t:0,T,cx:t.x,cy:t.y,d,S:[0,1,2].map(i=>({i,real:i==r,a:a+i*TAU/3+rnd(-.2,.2),q:rnd(60,74),x:t.x,y:t.y,b:rnd(0,9)}))});
  lsFx("vol",d.x+(d.fl||1)*34,d.y-96,.55,{z:1.7});noise(.24,.15,3800);tone(700,.4,"triangle",.08,900);tone(1050,.4,"triangle",.05,900);addShake(6);stop(.03);ring(d.x,d.y-90,110,LSC,.35,6);pulse(d.x,d.y-100,340,LSC,.3);lsSpark(d.x,d.y-100,18,380);lsLeaves(d.x,d.y,14,560)}
const LSR=78;
function lsSkyStep(dt){for(const V of LS.vo){if(V.wait!=null){if((V.wait-=dt)<0){V.end=1;if(!V.d.dead&&!V.d.nap&&cats[0]&&!cats[0].down)V.nx=1}continue}V.t+=dt;const k=cats.find(k=>!k.down),L=V.T-V.t;if(k&&L>.68){const e=1-Math.exp(-dt*7);V.cx=lerp(V.cx,k.x+k.vx*.08,e);V.cy=lerp(V.cy,k.y+k.vy*.08,e)}
    if(!V.s1&&L<.68){V.s1=1;tone(1250,.5,"sine",.045,-620);tone(1500,.5,"sine",.03,-800)}
    for(const s of V.S){const o=out3(clamp(V.t/.4,0,1));s.x=V.cx+Math.cos(s.a+V.t*(L>.68?.5:0)+(L>.68?0:(V.T-.68)*.5))*s.q*o;s.y=V.cy+Math.sin(s.a+(L>.68?V.t*.5:(V.T-.68)*.5))*s.q*.78*o}
    if(V.t>=V.T){V.end=1;for(const s of V.S)s.real?lsLand(s):lsFake(s)}}
  for(const V of LS.vo.filter(v=>v.nx))lsVolley(V.d,cats[0],1.3);LS.vo=LS.vo.filter(v=>!v.end)}
function lsLand(s){const{x,y}=s;SFX.boom();noise(.4,.2,1500);tone(70,.5,"sine",.16,-30);tone(1700,.5,"triangle",.06,-900);addShake(15);stop(.07);zoom=Math.max(zoom,.03);lsFx("hit",x,y+6,1.05,{z:1.75});ring(x,y,LSR*1.5,"#fff",.3,9);ring(x,y,LSR*2.4,LSC,.55,6);pulse(x,y-20,520,LSC,.35);lsSpark(x,y-20,44,620);lsLeaves(x,y,30,640);for(let i=0;i<14;i++)P({x:x+rnd(-20,20),y,vx:rnd(-280,280),vy:rnd(-460,-120),grav:900,life:rnd(.5,1),size:rnd(4,9),col:pick(["#6b4a34","#4a3226","#8fd6ff"])});LS.fr.push({x,y,t:0,s:rnd(0,9)});
  for(const k of cats)if(!k.down&&!(k.inv>0)&&!(k.dash>0)&&Math.hypot(k.x-x,(k.y-y)/.8)<LSR){hurtCat(k,{x:lerp(k.x,x,.12),y:lerp(k.y,y,.12),vx:0,vy:0,stun:0});heavy(k)}}
function lsFake(s){lsFx("leaf",s.x,s.y,.4,{z:.8,al:.75});lsLeaves(s.x,s.y,12,360);noise(.1,.04,3000)}
/* ---------- when he is cut ---------- */
slashHit=(f=>(k,d,s)=>{if(!isLs(d)||NET.role=="client")return f(k,d,s);if(d.dead||d.hid)return;const st=d.ai.st;if(d.nap)return f(k,d,s);
  /* a calm cut opens him up, and he is his for a few blows. Wild swinging only makes him vanish */
  if(!(d.stun>0)){const calm=k.fresh||k.ctr>0||k.atkM>.4||k.upp;if(["land","aim","sky","rec"].includes(st)){if(!calm){floatText(d.x,d.y-140,"too slow","#cfeaff");lsStep(d,k,1);return}d.stun=st=="land"?1.7:1.15;d.cut=0;d.gd=0;d.gt=0;aiReset(d,1);floatText(d.x,d.y-140,st=="land"?"CAUGHT HIM!":st=="rec"?"OPEN!":"TOO CLOSE!","#ffe27a",true);if(st=="land"){SFX.perfect();ring(d.x,d.y-40,130,"#ffe27a",.35,7)}}
    else if((st=="roam"||st=="chase")&&!(k.ctr>0)&&(time>d.stp||!calm)){floatText(d.x,d.y-140,"too slow","#cfeaff");lsStep(d,k);return}}
  if(d.stun>0&&(d.cut=(d.cut||0)+1)>4){d.cut=0;d.stun=0;d.wasOpen=0;lsStep(d,k,1);return}
  f(k,d,s);if(!d.dead&&d.ai.type&&d.ai.type!="lsswipe")lsSwipe(d,.42)})(slashHit);
dmgDog=(f=>(d,n,...a)=>{if(isLs(d)&&d.hid)return;f(d,n,...a)})(dmgDog);
chooseAtk=(f=>(d,q)=>isLs(d)?null:f(d,q))(chooseAtk);
enemyAct=(f=>(d,t,dt)=>isLs(d)?lsAct(d,t,dt):f(d,t,dt))(enemyAct);
drawTele=(f=>d=>{if(!isLs(d))f(d)})(drawTele);
updateFoes=(f=>dt=>{f(dt);for(const d of dogs)if(isLs(d)&&!d.dead){d.hopT=9;if(!d.nap&&!(d.stun>0)&&d.ai.st=="chase"){if(d.wasOpen&&cats[0]){d.wasOpen=0;lsStep(d,cats[0],1)}else lsTo(d,"roam",{cd:rnd(.12,.3)})}if(d.nap)d.hid=0;if(d.stun>0){d.wasOpen=1;d.hid=0;d.stT=(d.stT||0)+dt}else{d.stT=0;d.cut=0}}
  lsArrows(dt);lsSkyStep(dt);for(const q of LS.fx)q.t+=dt;LS.fx=LS.fx.filter(q=>q.t<q.T);for(const q of LS.bm)q.t+=dt;LS.bm=LS.bm.filter(q=>q.t<(q.stuck?1.4:.42));for(const q of LS.fr)q.t+=dt;LS.fr=LS.fr.filter(q=>q.t<4.5);
  for(const q of LS.go)if((q.t-=dt)<0)lsLeaves(q.x,q.y,q.n||3,q.n?190:260);LS.go=LS.go.filter(q=>q.t>=0);if(LS.die){LS.die.t+=dt;if(LS.die.t>7)LS.die=null}})(updateFoes);
/* ---------- pictures ---------- */
function lsCell(n,i,x,y,z,fl=1,al=1,tint){const S=LSA[n];if(!S||al<=0)return false;i=clamp(Math.floor(i),0,S.n-1);g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(Math.round(x),Math.round(y));g.scale(fl*z,z);g.drawImage(tint?rhTint(S,tint):S.img,i*172,0,172,192,-86,-178,172,192);g.restore();return true}
/* a cell turned round its middle */
function lsTurn(n,i,x,y,z,a,al=1,cx=86,cy=96){const S=LSA[n];if(!S||al<=0)return;i=((Math.floor(i)%S.n)+S.n)%S.n;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=al;g.translate(x,y);g.rotate(a);if(Math.cos(a)<0)g.scale(1,-1);g.scale(z,z);g.drawImage(S.img,i*172,0,172,192,-cx,-cy,172,192);g.restore()}
function lsDraw(d){if(d.hid)return;const ai=d.ai,st=ai.st;if(Math.abs(d.fx)>.12)d.fl=d.fx<0?-1:1;const fl=d.fl||1,b=(d.fy||0)<-.42?"_b":"",N=n=>(LSA[n]||{n:1}).n;let q=["idle"+b,Math.floor(time*7)%N("idle"+b)],p=0,jx=0;
  if(d.stun>0)q=["die",d.stT<.12?1:Math.sin(time*15)>-.2?2:3];
  else if(st=="aim"){p=clamp(ai.t/ai.w,0,1);q=["aim"+b,clamp(ai.t/.28,0,1)*(N("aim"+b)-.01)];if(ai.lk)jx=rnd(-1.4,1.4)}
  else if(st=="sky"){p=clamp(ai.t/ai.w,0,1);q=["sky"+b,clamp(p/.6,0,1)*(N("sky"+b)-.01)]}
  else if(st=="wind"){p=clamp(ai.t/ai.w,0,1);q=["swipe"+b,p<.75?p/.75*4:4]}else if(st=="act")q=["swipe"+b,5];
  else if(st=="rec"){const n=(ai.p||"aim")+b,m=N(n);q=[n,ai.p=="swipe"||ai.t<ai.r*.45?m-1:clamp(1-(ai.t-ai.r*.45)/(ai.r*.4),0,1)*(m-1)]}
  else if(st!="land"){const v=Math.hypot(d.vx,d.vy);if(d.wkX!=null){const X=d.x-d.wkX,Y=d.y-d.wkY,m=Math.hypot(X,Y);if(m<30)d.wk=(d.wk||0)+m*(X*fl<0&&Math.abs(X)>Math.abs(Y)?-1:1)}d.wkX=d.x;d.wkY=d.y;d.wv=lerp(d.wv||0,v,.2);if(d.wv>16&&LSA["walk"+b])q=["walk"+b,((Math.floor(d.wk/12)%8)+8)%8]}
  shadow(d.x,d.y+8,d.r*1.2,.36);const X=d.x+jx,Y=d.y+10,wn=st=="wind"&&ai.t>ai.w*.75&&Math.floor(time*16)%2==0;
  if(!lsCell(q[0],q[1],X,Y,LSZ,fl,1,d.flash>0||wn?"#eafaff":null))glow(X,Y-60,60,LSC,.6);
  if(d.stun>0)for(let i=0;i<3;i++){const a=time*5+i*TAU/3;glow(d.x+Math.cos(a)*24,d.y-138+Math.sin(a)*7,9,"#ffe27a",.9)}
  if(st=="aim"){const[tx,ty]=lsTip(d,ai.a0);glow(tx,ty,40+90*p,LSC,.3+.5*p);lsTurn("chg",ai.lk&&ai.w-ai.t>.21?1:0,tx,ty,.22+.42*p+(ai.lk?.16:0),time*2.2,.45+.55*p);if(ai.lk)glow(tx,ty,70,"#fff",.7)}
  if(st=="sky"){const tx=d.x+fl*36,ty=d.y-148;glow(tx,ty,40+100*p,LSC,.3+.5*p);lsTurn("chg",0,tx,ty,.25+.6*p,time*2.6,.4+.6*p)}
  if(!d.nap){const w=66,y=d.y-160;g.fillStyle="#000a";g.fillRect(d.x-w/2,y,w,7);g.fillStyle=lsMad(d)?"#4aa8ff":LSC;g.fillRect(d.x-w/2+1,y+1,(w-2)*Math.max(0,d.hp/d.max),5)}}
drawDog=(f=>d=>{if(!isLs(d))return f(d);lsDraw(d);if(d.nap&&d.see>.05)txt("?",d.x,d.y-168,22+d.see*14,d.see>.6?"#ff9a4a":"#ffe6b0");const A=d.ai;if(A.st=="wind"&&A.gl){const e=time-A.gt,u=Math.min(1,e/.07);glint(0,d.x,d.y-104,104*u*(1-.25*clamp((e-.12)/.2,0,1)),1-clamp((e-.24)/.12,0,1))}})(drawDog);
/* on the ground: frost where an arrow came down, and the three shadows */
mwFloor=(f=>()=>{f();for(const F of LS.fr){const o=clamp((4.5-F.t)/2,0,1);g.save();g.translate(F.x,F.y+4);g.scale(1,.5);g.globalAlpha=.5*o;g.fillStyle="#0c1a30";g.beginPath();g.arc(0,0,LSR*.8,0,TAU);g.fill();g.globalAlpha=.75*o;g.strokeStyle="#a5e6ff";for(let i=0;i<9;i++){const a=F.s+i*.7,l=LSR*(.6+.45*Math.abs(Math.sin(F.s*3+i*2.1)));g.lineWidth=5;g.beginPath();g.moveTo(Math.cos(a)*14,Math.sin(a)*14);g.lineTo(Math.cos(a+.16)*l*.55,Math.sin(a+.16)*l*.55);g.lineTo(Math.cos(a-.05)*l,Math.sin(a-.05)*l);g.stroke()}g.restore();glow(F.x,F.y,LSR*1.3,LSC,.35*o)}
  for(const V of LS.vo){if(!V.S)continue;const L=V.T-V.t,o=clamp(V.t/.25,0,1),z=clamp(V.t/V.T,0,1),tell=L<.52;for(const s of V.S){let al=o;if(tell&&!s.real)al=Math.sin(time*46+s.b)>0?.12:.72;const R=LSR*(1.35-.35*z);g.save();g.translate(s.x,s.y+4);g.scale(1,.62);g.globalAlpha=al*(.34+.36*z);g.fillStyle="#040a18";g.beginPath();g.arc(0,0,R*(.55+.4*z),0,TAU);g.fill();
      /* the arrow's own shadow, turning slower and slower */g.globalAlpha=al*.85;g.save();g.rotate(s.b+(1-z)*(1-z)*7);g.fillStyle="#02060e";g.fillRect(-R*.5,-4,R,8);g.beginPath();g.moveTo(R*.74,0);g.lineTo(R*.42,-15);g.lineTo(R*.42,15);g.fill();g.beginPath();g.moveTo(-R*.62,-13);g.lineTo(-R*.36,0);g.lineTo(-R*.62,13);g.fill();g.restore();
      g.globalAlpha=al*(.5+.45*z);g.strokeStyle=LSC;g.lineWidth=5;g.setLineDash([20,13]);g.lineDashOffset=-time*90;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();g.setLineDash([]);g.lineWidth=3;g.strokeStyle="#eafaff";g.beginPath();g.arc(0,0,R*Math.max(.05,L/V.T),0,TAU);g.stroke();g.restore();glow(s.x,s.y,R*1.3,LSC,al*(.12+.3*z))}}})(mwFloor);
function lsFxDraw(q){const u=q.t/q.T,S=LSA[q.n];if(!S)return;const al=(q.al||1)*(1-clamp((u-.75)/.25,0,1));if(q.n=="arc"){lsTurn("arc",Math.min(S.n-1,u*S.n),q.x,q.y,q.z*(.85+.4*u),q.rot,al);glow(q.x,q.y,120,LSC,.5*(1-u));return}
  if(q.n=="vol"){lsTurn("vol",Math.min(S.n-1,u*S.n),q.x,q.y-70-260*u*u,q.z*(1+.3*u),0,al);glow(q.x,q.y-90,170,LSC,.8*(1-u));return}
  if(q.n=="leaf")for(let i=0;i<1;i++){lsCell("leaf",(time*16)%S.n,q.x,q.y+12,q.z*(.75+.5*u),1,al);return}
  /* the crystals shoot up fast, stand a moment, then shatter */if(q.n=="hit"){const n=S.n,k=u<.2?u/.2*4:u<.52?4.2:4.99+(u-.52)/.48*4;lsCell("hit",Math.min(n-1,k),q.x+(u<.3?rnd(-3,3):0),q.y+12,q.z,1,1-clamp((u-.88)/.12,0,1));glow(q.x,q.y-30*q.z,110*q.z,LSC,.75*(1-u));return}
  lsCell(q.n,u*S.n,q.x,q.y+10,q.z,q.fl,al)}
function lsArrowDraw(A){const x=A.x,y=A.y-A.h;for(let i=3;i>0;i--)lsTurn("arrow",time*20-i,x-Math.cos(A.a)*i*30,y-Math.sin(A.a)*i*30,.95-i*.08,A.a,.3-.07*i,104);glow(x,y,96,LSC,.75);glow(x+Math.cos(A.a)*20,y+Math.sin(A.a)*20,36,"#fff",.9);lsTurn("arrow",time*20,x,y,1.05,A.a,1,104);g.save();g.globalAlpha=.4;g.fillStyle="#04101e";g.beginPath();g.ellipse(A.x,A.y+4,30,7,A.a,0,TAU);g.fill();g.restore();glow(A.x,A.y+4,54,LSC,.35)}
/* the line of light: thin while it follows, bright when it locks. It stops where a trunk would stop the arrow */
function lsLine(d){const A=d.ai,a=A.a0,p=clamp(A.t/A.w,0,1),k=cats[0],q=Math.min(900,dist(d,k)+(A.lk?420:40)),e=lsRay(d.x,d.y,a,q,lsLean(d)),[x1,y1]=lsTip(d,a),D=Math.max(60,A.D||300),L0=Math.hypot(e[0]-d.x,e[1]-d.y),L=Math.min(L0,D+(A.lk?120:44)),x2=d.x+Math.cos(a)*L,y2=d.y+Math.sin(a)*L-lerp(84,34,Math.min(1.25,L/(D+44))),lk=A.lk,f=lk?.6+.4*Math.sin(time*60):0;g.save();g.globalCompositeOperation="lighter";g.lineCap="round";
  for(const[w,c,al]of lk?[[16,"#1c5fae",.35],[7,LSC,.6+.3*f],[3,"#ffffff",1]]:[[7,"#1c5fae",.12+.22*p],[2,LSC,.35+.45*p]]){g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
  g.globalAlpha=.5+.5*p;g.strokeStyle="#fff";g.lineWidth=2;g.setLineDash([10,46]);g.lineDashOffset=-time*(160+420*p);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([]);
  if(!e[2]){const R=34-16*p,x=k.x,y=k.y-30;if(!lk){g.globalAlpha=.9;g.lineWidth=3;g.strokeStyle=LSC;g.translate(x,y);g.rotate(time*1.6);for(let i=0;i<4;i++){g.rotate(TAU/4);g.beginPath();g.moveTo(R,-8);g.lineTo(R+7,0);g.lineTo(R,8);g.stroke()}}}g.restore();if(e[2]){glow(x2,y2,34,LSC,.9);if(!paused&&Math.random()<.5)P({x:x2,y:y2,vx:-Math.cos(a)*rnd(30,140),vy:rnd(-90,60),life:.3,size:rnd(2,4),col:LSC,glow:true})}}
function lsBeam(q){const u=q.t/.42;if(q.stuck){lsTurn("arrow",0,q.x-Math.cos(q.a)*8,q.y-Math.sin(q.a)*8,.62,q.a+Math.sin(q.t*60)*.05*Math.max(0,1-q.t*3),clamp((1.4-q.t)*2,0,1),104);glow(q.x,q.y,46,LSC,.5*clamp(1.4-q.t,0,1));return}g.save();g.globalCompositeOperation="lighter";for(const[w,c]of[[26,"#1c5fae"],[11,LSC],[4,"#fff"]]){g.globalAlpha=(1-u)*(1-u)*.8;g.strokeStyle=c;g.lineWidth=w*(1-u);g.beginPath();g.moveTo(q.x1,q.y1);const n=9;for(let i=1;i<=n;i++)g.lineTo(lerp(q.x1,q.x2,i/n),lerp(q.y1,q.y2,i/n)+Math.sin(i*1.9+q.x1)*10*u);g.stroke()}g.restore()}
/* the real one comes down out of the sky */
function lsFalls(V,s){const L=V.T-V.t,u=1-L/.2,y=s.y-620*(1-u),al=s.real?1:.35*(1-u);g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.5*al;const G=g.createLinearGradient(0,y-520,0,y);G.addColorStop(0,"rgba(127,212,255,0)");G.addColorStop(1,"#dff6ff");g.fillStyle=G;g.fillRect(s.x-9,y-520,18,520);g.restore();lsTurn("fall",time*22,s.x,y-60,1.35,0,al);glow(s.x,y-20,90,LSC,.8*al)}
function lsDie(){const D=LS.die,S=LSA.die;if(!S)return;shadow(D.x,D.y+8,30,.32);lsCell("die",clamp(D.t/1.05,0,1)*(S.n-.01),D.x+(D.t<.4?rnd(-3,3):0),D.y+10,LSZ,D.fl,clamp((7-D.t)*1.5,0,1))}
slice=(f=>(d,x,y)=>{if(!isLs(d))return f(d,x,y);LS.die={x:d.x,y:d.y,t:0,fl:d.fl||1};LS.ar=[];LS.vo=[];lsLeaves(d.x,d.y,44,700);lsSpark(d.x,d.y-50,40,520);lsFx("leaf",d.x,d.y,.8,{z:1.6});ring(d.x,d.y-40,220,LSC,.5,8);pulse(d.x,d.y-40,480,LSC,.4);addShake(12);TF.wind=Math.max(TF.wind,.8);tone(880,1,"triangle",.06,-640);noise(.9,.09,1900)})(slice);
drawnBurns=(f=>()=>{const L=f();for(const q of LS.fx)L.push({y:q.y+(q.n=="arc"?60:14),f:()=>lsFxDraw(q)});for(const A of LS.ar)L.push({y:A.y+10,f:()=>lsArrowDraw(A)});for(const q of LS.bm)L.push({y:Math.max(q.y2||0,q.y1||0,q.y||0)+60,f:()=>lsBeam(q)});for(const V of LS.vo)if(V.S&&V.T-V.t<.2)for(const s of V.S)L.push({y:s.y+12,f:()=>lsFalls(V,s)});for(const d of dogs)if(isLs(d)&&!d.dead&&d.ai.st=="aim"&&!(d.stun>0)&&!d.nap)L.push({y:Math.max(d.y,cats[0].y)+40,f:()=>lsLine(d)});if(LS.die)L.push({y:LS.die.y,f:lsDie});return L})(drawnBurns);
