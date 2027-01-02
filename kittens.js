"use strict";
/* THE LOST KITTENS. Five ran when the village burned. Each hides somewhere out in the world; find one and he follows Shadow until they are home,
   and with every kitten that comes home the village mends one more house. Flags: kt0..kt4 = 1 on the way, 2 home; kthome = how many houses stand again.
   Places are in world coordinates, so a kitten can also sit beside a road that belongs to no room. Pictures: kittens5.webp (8 to a row, one kitten each), houses2.webp. */
const KITTENS=[
  {n:"Yuki",at:[2106,1126],say:[["Yuki","I followed the lanterns. Then there weren't any more lanterns."],["Shadow","There's one more. Me. Stay close."]],home:"I can see our roof! We HAVE a roof!"},
  {n:"Taro",at:[7230,420],say:[["Taro","I'm not crying. The wind is very sharp here."],["Shadow","It is. Let's get you out of it."]],home:"I was brave the whole way. You saw it."},
  {n:"Kabo",at:[2896,1800],say:[["Kabo","I hid so well that nobody found me. For two days."],["Shadow","You win. Come home."]],home:"Is there food? I smelled food."},
  {n:"Suzu",at:[2450,4520],say:[["Suzu","The water is so loud. I couldn't hear if the dogs were coming."],["Shadow","They won't. Not while I'm here."]],home:"It's quiet here. Good quiet."},
  {n:"Mei",at:[7080,3506],say:[["Mei","The leaves kept me warm. Are the bad dogs gone?"],["Shadow","The ones that were in my way are."]],home:"Everybody's here. Everybody!"}];
const KT_HOUSES=["houseD","houseC","houseB","houseA","houseS"],KT={img:new Image(),him:new Image(),L:[],trail:[],sc:null,mew:3,bar:0,puff:[]};KT.img.src="assets/story/kittens5.webp";KT.mv=new Image();KT.mv.src="assets/story/kittens_move.webp";KT.him.src="assets/story/houses2.webp";
const ktF=i=>STORY.flags["kt"+i]||0,ktHome=()=>KITTENS.filter((_,i)=>ktF(i)==2).length,ktGuest=()=>typeof COOP!=="undefined"&&COOP.guest();
const ktBuilt=k=>STORY.on&&!window.EDITOR&&(STORY.flags.kthome||0)>KT_HOUSES.indexOf(k);
/* ---------- the mended houses: same spot, same door, whole again ---------- */
{STORY.img.houses2=KT.him;
 const R={houseA:[4,0,208,187],houseS:[234,4,161,181],houseC:[434,12,187,163],houseB:[54,214,134,142],houseD:[294,200,185,177]},lit={houseA:[150,-70],houseS:[0,-60],houseC:[-90,-70],houseB:[0,-50],houseD:[-90,-60]};
 for(const k in R){const o=KIT[k],n=KIT[k+"2"]=cut(k+"2",o.n.replace(/, burnt|Burnt |Blocked /,"")+" (mended)",R[k],null,{img:"houses2",feet:o.feet,low:14,light:{r:110,col:"#ffb45a",y:lit[k][1],x:lit[k][0]}}),old=o.draw,l0=o.light;
  o.draw=(x,y,t,q)=>(ktBuilt(k)?n.draw:old)(x,y,t,q);Object.defineProperty(o,"light",{configurable:true,enumerable:true,get:()=>ktBuilt(k)?n.light:l0})}
 /* the wreckage goes as the houses come back */
 for(const[k,n]of[["beamA",3],["beamB",3],["wires",5]]){const o=KIT[k],d=o.draw;o.draw=(...a)=>{if(STORY.on&&!window.EDITOR&&(STORY.flags.kthome||0)>=n)return;d(...a)}}}
const ktPiece=k=>MK.data.rooms.village.things.find(o=>o.k==k);
/* ---------- where each one is ---------- */
const ktWorld=()=>{const o=streamRegion(STORY.room);return o?[cats[0].x-SX+o.x,cats[0].y-SY+o.y]:null};
const ktDraw=(i,f,x,y,z=2,fl=1,hop=0)=>{if(!KT.img.complete||!KT.img.naturalWidth)return;shadow(x,y+2,20-hop*.1,.34);g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y+4-hop));g.scale(fl,1);g.drawImage(KT.img,f*86,i*76,86,76,-42*z/1,-68*z,86*z,76*z);g.restore()};
const KZ=1.5;
/* walk and run cycles, kittens_move.webp: 96px cells, row 2i walk and 2i+1 run, 8 frames each (PixelLab 01-01). The cycle advances with distance, so feet do not slide. */
const KT_RUN=290,ktDrawM=(i,run,f,x,y,z,fl)=>{const m=KT.mv;if(!m.complete||!m.naturalWidth)return false;shadow(x,y+2,20,.34);g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y+4));g.scale(fl,1);g.drawImage(m,f*96,(i*2+run)*96,96,96,-47*z,-80*z,96*z,96*z);g.restore();return true};
function ktGait(q){const t=time,dt=q.gt==null?0:Math.min(.1,Math.max(0,t-q.gt));q.gt=t;const d=q.gx==null?0:Math.hypot(q.x-q.gx,q.y-q.gy);q.gx=q.x;q.gy=q.y;if(dt>0)q.spd=(q.spd||0)+(d/dt-(q.spd||0))*Math.min(1,dt*10);const run=(q.spd||0)>KT_RUN?1:0,stride=run?15:7;q.ph=((q.ph||0)+Math.min(d,40)/stride)%8;return run}
function ktLoad(){KT.trail=[];const w=ktWorld();KT.L=KITTENS.map((q,i)=>{const s=ktF(i),h=ktPlay(i,0),v=streamRegion("village");return{i,s,x:s==1&&w?w[0]-20-i*8:s==2?h[0]+v.x:q.at[0],y:s==1&&w?w[1]+6:s==2?h[1]+v.y:q.at[1],fl:1,mv:0,a:rnd(0,9),hop:0}})}
/* at home they play: everyone on a round of his own */
const ktPlay=(i,t)=>{const[cx,cy,rx,ry,v]=[[700,560,120,46,.5],[700,560,120,46,.5],[470,640,70,34,-.6],[1010,620,90,30,.45],[860,470,60,26,-.5]][i],a=t*v+i*2.6;return[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]};
stRoom=(f=>(r,at)=>{f(r,at);if(window.EDITOR)return;const w=ktWorld(),old=KT.L;if(!KT.L.length||KT.flags!==STORY.flags){KT.flags=STORY.flags;ktLoad()}
  for(const q of KT.L){q.s=ktF(q.i);if(q.s==1&&w&&Math.hypot(q.x-w[0],q.y-w[1])>600){q.x=w[0]-24-q.i*6;q.y=w[1]+8;KT.trail=[]}
    const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:()=>ktShow(q)};Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:()=>{const o=streamRegion(STORY.room);return o?q.y-o.y+SY:-9e4},set(){}});props.push(p)}})(stRoom);
function ktShow(q){const o=streamRegion(STORY.room);if(!o||STORY.mode=="intro"||STORY.mode=="wake")return;const x=q.x-o.x+SX,y=q.y-o.y+SY;if(Math.abs(x-cam.x)>W/2/cam.z+80||Math.abs(y-cam.y)>H/2/cam.z+120)return;
  const run=ktGait(q),f=q.joy>0?7:q.s==0||q.scared?(time*1.4+q.i)%2|0:2,moving=q.mv>0&&!(q.joy>0)&&q.s!=0&&!q.scared;
  if(q.s==0){glow(x,y-22,58,"#ffe2a0",.22+.08*Math.sin(time*2.4+q.i))}if(moving&&ktDrawM(q.i,run,q.ph|0,x,y,KZ,q.fl))return;ktDraw(q.i,f,x+(q.s==0?Math.sin(time*26)*.7:0),y,KZ,q.fl,q.joy>0?Math.abs(Math.sin(time*9))*20:0)}
/* ---------- finding one ---------- */
function ktFound(i){const q=KT.L[i],K=KITTENS[i];if(!q||q.s)return;q.fl=cats[0].x-SX+streamRegion(STORY.room).x>q.x?1:-1;say(K.say,()=>{STORY.flags["kt"+i]=1;q.s=1;q.joy=1.1;KT.trail=[];const o=streamRegion(STORY.room),x=q.x-o.x+SX,y=q.y-o.y+SY;SFX.perfect&&SFX.perfect();ring(x,y-14,90,"#ffe2a0",.5,5);
  for(let n=0;n<18;n++)P({x:x+rnd(-14,14),y:y-rnd(0,50),vx:rnd(-130,130),vy:rnd(-210,-60),grav:220,life:rnd(.5,1),size:rnd(4,7),col:pick(["#ffe2a0","#fff6da","#ffb0c0"]),shape:"star",glow:true});floatText(x,y-92,K.n+" follows you home","#ffe2a0",true);svWrite(true)})}
for(const r of["village","stair","pass","timber","falls"])KITTENS.forEach((K,i)=>{(SPOTS[r]=SPOTS[r]||[]).push({get x(){const q=KT.L[i];return q?q.x-streamRegion(r).x:-1e5},get y(){const q=KT.L[i];return q?q.y-streamRegion(r).y:-1e5},r:74,name:"Comfort the kitten",when:()=>!ktGuest()&&!!KT.L[i]&&!KT.L[i].s,act:()=>ktFound(i)},
  ...(r=="village"?[{get x(){const q=KT.L[i];return q?q.x-streamRegion(r).x:-1e5},get y(){const q=KT.L[i];return q?q.y-streamRegion(r).y:-1e5},r:52,name:"Talk to "+K.n,when:()=>!!KT.L[i]&&KT.L[i].s==2&&!KT.sc,act:()=>{KT.L[i].joy=1.6;say([[K.n,K.home]])}}]:[]))});
/* ---------- every moment ---------- */
function ktStep(dt){const w=ktWorld();if(!w||!KT.L.length)return;const o=streamRegion(STORY.room),T=KT.trail,l=T[T.length-1];if(!l||Math.hypot(l[0]-w[0],l[1]-w[1])>9)T.push(w);if(T.length>90)T.shift();
  const fight=!!AMBUSH||dogs.some(d=>!d.dead&&!d.nap&&Math.hypot(d.x-cats[0].x,d.y-cats[0].y)<620);let n=0;
  for(const q of KT.L){q.joy=Math.max(0,(q.joy||0)-dt);q.mv=Math.max(0,q.mv-dt);if(KT.sc&&KT.sc.q===q)continue;
    if(q.s==1){q.scared=fight;if(fight)continue;const p=T[Math.max(0,T.length-1-6*(++n))]||w,dx=p[0]-q.x,dy=p[1]-q.y,d=Math.hypot(dx,dy);if(Math.hypot(q.x-w[0],q.y-w[1])>760){q.x=w[0]-20;q.y=w[1]+8;continue}
      if(d>10&&Math.hypot(q.x-w[0],q.y-w[1])>40){const v=Math.min(d,Math.max(210,d*3.4)*dt);q.x+=dx/d*v;q.y+=dy/d*v;q.mv=.12;if(Math.abs(dx)>4)q.fl=dx>0?1:-1}}
    else if(q.s==2&&STORY.room=="village"){const u=(time*.12+q.i*.37)%1,go=u<.66;if(go&&!STORY.talk){q.pt=(q.pt||0)+dt;const p=ktPlay(q.i,q.pt),v=streamRegion("village"),x=p[0]+v.x,y=p[1]+v.y;if(Math.abs(x-q.x)>.2)q.fl=x>q.x?1:-1;q.x+=(x-q.x)*Math.min(1,dt*5);q.y+=(y-q.y)*Math.min(1,dt*5);q.mv=.1}}}
  /* crying can be heard before it can be seen */
  KT.mew-=dt;if(KT.mew<0&&!STORY.talk&&!fight){KT.mew=3.4;let b=null,bd=640;for(const q of KT.L)if(q.s==0){const d=Math.hypot(q.x-w[0],q.y-w[1]);if(d<bd){bd=d;b=q}}if(b){const v=1-bd/700;tone(980,.16,"triangle",.05*v,260);setTimeout(()=>tone(1180,.3,"triangle",.045*v,-420),130);floatText(b.x-o.x+SX,b.y-o.y+SY-66,"mew...","#dff0ff")}}
  /* home */
  if(STORY.room=="village"&&!KT.sc&&!ktGuest()&&!fight&&STORY.mode=="play"&&!STORY.talk&&!STORY.fadeTo&&!STORY.card&&w[0]-o.x<1290&&w[1]-o.y>190){const q=KT.L.find(q=>q.s==1);if(q)ktArrive(q)}}
function ktArrive(q){const n=Math.min(4,ktHome()),k=KT_HOUSES[n],p=ktPiece(k),v=streamRegion("village");if(!p)return;const d={houseD:[-60,46],houseC:[-86,40],houseB:[0,40],houseA:[90,36],houseS:[0,44]}[k];
  KT.sc={q,k,n,t:0,p,x:p.x+v.x,y:p.y+v.y,to:[p.x+v.x+d[0],p.y+v.y+d[1]],st:0};STORY.mode="kitten";STORY.near=null;STORY.title=null;cats[0].vx=cats[0].vy=0}
function ktDust(x,y,n){for(let i=0;i<n;i++)fxSpr(6,x+rnd(-130,130),y-rnd(0,110),rnd(70,130),rnd(.5,.9),{grow:.7,vy:-50,vx:rnd(-60,60)})}
function ktScene(dt){const S=KT.sc,q=S.q,o=streamRegion("village"),X=SX+S.x-o.x,Y=SY+S.y-o.y,t0=S.t,t=S.t+=dt,at=v=>t0<v&&t>=v,K=KITTENS[q.i],h=KIT[S.k].h;cats[0].inv=1;STORY.near=null;q.joy=Math.max(0,(q.joy||0)-dt);q.mv=Math.max(0,q.mv-dt);
  const qx=q.x-o.x+SX,qy=q.y-o.y+SY;
  if(S.st==0){/* he runs ahead */const dx=S.to[0]-q.x,dy=S.to[1]-q.y,d=Math.hypot(dx,dy),v=Math.min(d,330*dt);if(d>1){q.x+=dx/d*v;q.y+=dy/d*v;q.mv=.1;if(Math.abs(dx)>3)q.fl=dx>0?1:-1}STORY.look={x:qx,y:qy-30,z:1.42};if(d<4||t>4){S.st=1;S.t=0;q.joy=9;SFX.perfect&&SFX.perfect()}return}
  /* everyone lends a paw: dust, hammers, and there it stands */
  STORY.look={x:X,y:Y-h*.32,z:t<2.5?1.3+.1*t:1.45-.14*Math.min(1,(t-2.5)*.6)};
  if(t<2.45){if((S.h=(S.h||0)-dt)<0){S.h=rnd(.13,.22);noise(.04,.08,rnd(1400,2600));tone(rnd(190,300),.05,"square",.03,-60);ktDust(X,Y-20,2);addShake(3);for(let i=0;i<4;i++)P({x:X+rnd(-120,120),y:Y-rnd(20,150),vx:rnd(-120,120),vy:rnd(-240,-60),grav:620,life:rnd(.4,.8),size:rnd(4,7),col:pick(["#a8764a","#6b4a34","#dfe9f6"]),shape:"q"})}}
  if(at(2.1))ktDust(X,Y,16);
  if(at(2.45)){STORY.flags["kt"+q.i]=2;q.s=2;STORY.flags.kthome=S.n+1;flashA=.35;addShake(12);SFX.boom&&SFX.boom();ktDust(X,Y+10,14);ring(X,Y-50,260,"#ffd98a",.7,8);for(const[i,f]of[523,659,784,1046].entries())setTimeout(()=>tone(f,.5,"triangle",.06),i*90);
    for(let i=0;i<34;i++)P({x:X+rnd(-150,150),y:Y-rnd(20,h),vx:rnd(-60,60),vy:rnd(-150,-30),grav:40,life:rnd(.9,1.9),size:rnd(4,8),col:pick(["#ffd98a","#fff2c8","#ffb45a"]),shape:"star",glow:true});svWrite(true)}
  if(t>5||t>3.4&&(stIn.okp||stIn.tp)){const last=S.n>=4;KT.sc=null;STORY.look=null;STORY.mode="play";STORY.hold=true;q.joy=1;bank(80+20*S.n);SFX.coin&&SFX.coin();floatText(cats[0].x,cats[0].y-84,"+"+(80+20*S.n),"#ffe27a",true);
    say([[K.n,K.home],...(last?[["Elder Whiskers","Five went out into the dark and five came back. The village has nothing left to give you but this."]]:[])],()=>{svWrite(true);if(last&&!STORY.flags.ktheart){STORY.flags.ktheart=1;const k=cats[0];drops.push(Object.assign(mkDrop(k.x,k.y,"bheart"),{x:k.x,y:k.y,life:1e6}))}})}}
stStep=(f=>dt=>{if(KT.sc){if(STORY.room!="village"){KT.sc=null;if(STORY.mode=="kitten"){STORY.mode="play";STORY.look=null}}else{STORY.t+=dt;STORY.dt=dt;ktScene(dt);return}}f(dt);if(STORY.on&&!window.EDITOR&&!paused)ktStep(dt)})(stStep);
/* black bars and the words under the picture */
drawHUD=(f=>()=>{const S=KT.sc;KT.bar+=((S?1:0)-KT.bar)*.14;if(!S){f()}if(KT.bar>.02){const h=54*KT.bar;g.fillStyle="#05060f";g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)}
  if(S&&S.st==1&&S.t>2.6){const a=clamp((S.t-2.6)*3,0,1)*clamp((5-S.t)*3,0,1),n=["The burnt house stands again","The red house stands again","The blocked door is open","The healers have a roof","The shrine shines over the valley"][S.n];g.save();g.globalAlpha=a;big(n,W/2,H-128,42,{});txt("Kittens home  "+(S.n+1)+" of 5",W/2,H-84,22,"#ffd98a");g.restore()}})(drawHUD);
/* the notice board keeps count, and the blocked house is blocked no longer */
{const old=TALK.board;Object.defineProperty(TALK,"board",{configurable:true,enumerable:true,get:()=>{const n=ktHome(),m=KITTENS.filter((_,i)=>ktF(i)<2).map(k=>k.n);return n>=5?[["","The list of missing cats is gone. Somebody has drawn five small paw prints in its place."]]:[...old,["",(n?n+" of five names crossed out. Still missing: ":"Five of the names are kittens: ")+m.join(", ")+"."],...(n?[]:[["Shadow","They ran when the roofs burned. They can't have gone far."]])]}});
 const b=TALK.blocked;Object.defineProperty(TALK,"blocked",{configurable:true,enumerable:true,get:()=>ktBuilt("houseB")?[["","New beams, a new door. It smells of fresh pine."]]:b});
 const m=TALK.mother;Object.defineProperty(TALK,"mother",{configurable:true,enumerable:true,get:()=>ktBuilt("houseC")?[["Mother","A roof. You gave us back a roof."],["Mother","We're staying. Of course we're staying."]]:m})}
startStory=(f=>w=>{KT.L=[];KT.sc=null;KT.flags=null;return f(w)})(startStory);
/* the camera may look past the edge of a room in a filmed moment: the painted country goes on there */
streamClamp=(f=>(C,a,b)=>KT.sc||CASC.sc?true:f(C,a,b))(streamClamp);
