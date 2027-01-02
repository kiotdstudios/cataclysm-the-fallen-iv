"use strict";
/* HIDING IN THE LEAVES, like a hay cart. Shadow runs at a heap (or jumps near one), crouches, leaps, tips over head first and is gone: the leaves fly up and the heap
   itself closes over him. No second heap is drawn; the one on the map heaves, trembles and swells (piece1 in timber.js asks LV.shape).
   Inside he looks out now and then and ducks when a dog is near. Push any way and he leaps out; attack and he bursts out cutting.
   It works at every leaf pile on the map, wherever the editor puts one. TF.hide is true while he is in there (timber.js, ambush.js).
   The bowl of leaves (timber.js) uses the same dive, through LV.pose. Places are kept in world coordinates, because the map he is on can change under him. */
const LV={s:null,t:0,p:null,x:0,y:0,a:null,b:null,T:0,h:0,peek:0,raw:null,let:0,cd:0,sq:0,sv:0,ride:[],pose:null,L:[],key:"",step:0,
  REACH:112,CROUCH:.13,AIR:.5,OUT:.46};
const lvO=()=>typeof streamRegion=="function"?streamRegion(STORY.room):null,lvC=(x,y)=>{const o=lvO();return[x-o.x+SX,y-o.y+SY]},lvW=(x,y)=>{const o=lvO();return[x-SX+o.x,y-SY+o.y]};
/* every heap there is, on every map and road */
function lvAll(){const L=[],add=(r,A)=>{for(const o of MK.data.rooms[r]?.things||[])if(KIT[o.k]?.tfKind=="pile")L.push({id:o.id,x:A.x+o.x,y:A.y+o.y})};for(const r in STREAM.atlas)add(r,STREAM.atlas[r]);for(const p of STREAM.roads)add(p.id,STREAM.paint[p.id]);return L}
/* how the heap he is in (or just left) is drawn: [wider, taller, sideways] */
LV.shape=id=>{if(!LV.p||id!==LV.p.id)return null;const i=LV.s=="in"?1:0,k=cats[0],sh=i&&LV.peek<.9?Math.sin(time*26)*LV.shake:0;LV.in1=(LV.in1||0)+(i-(LV.in1||0))*.2;return[1+.1*LV.in1-LV.sq*.5,1+.2*LV.in1+LV.sq+(i?Math.sin(time*2.3)*.015:0),sh]};LV.shake=0;
function lvBurst(x,y,n,v,big){for(const s of[-34,0,34])TF.kick(x+s,y-14,Math.ceil(n/3),v*(s?.75:1));
  for(let i=0;i<n*1.2;i++){const a=rnd(-Math.PI+.25,-.25);P({x:x+rnd(-44,44),y:y-rnd(8,40),vx:Math.cos(a)*rnd(90,big?460:260),vy:Math.sin(a)*rnd(140,big?560:330),grav:620,life:rnd(.6,1.2),size:rnd(4,9),col:pick(["#c8402a","#e07a2c","#f0b040","#8a2a20","#d85a24"]),shape:"q",drag:.975})}
  noise(big?.34:.22,big?.07:.045,big?2600:1900);noise(.12,.03,5200);if(big){addShake(4);gust&&gust(x,y+4,230,0,-120,240)}}
const lvRide=(n,a=-62)=>{LV.ride=Array.from({length:n},()=>({a:rnd(0,9),x:rnd(-16,16),y:rnd(a,-14),t:rnd(.5,1.5),c:pick(["#c8402a","#e07a2c","#f0b040"])}))};
const lvDog=(k,r)=>dogs.some(d=>!d.dead&&Math.hypot(d.x-k.x,d.y-k.y)<r),lvAwake=(k,r)=>!!AMBUSH||dogs.some(d=>!d.dead&&!d.nap&&!(d.spawn>0)&&Math.hypot(d.x-k.x,d.y-k.y)<r);
function lvClear(k){LV.s=null;LV.pose=null;if(k){k.z=0;k.over=0}}
/* in he goes */
function lvDive(k,p){const w=lvW(k.x,k.y),[px,py]=lvC(p.x,p.y),dx=px-k.x,dy=py-k.y,m=Math.hypot(dx,dy)||1;LV.p=p;LV.s="leap";LV.t=(k.jz||0)>0?LV.CROUCH:0;LV.z0=k.jz||0;LV.a=w;LV.b=[p.x,p.y];LV.from=w;LV.peek=0;LV.step=0;
  LV.fx=m>20?dx/m:k.fx;LV.fy=m>20?dy/m:k.fy;LV.sd=dx<-4?-1:dx>4?1:k.fx<0?-1:1;k.jz=0;k.jv=0;k.jmp=0;k.plg=0;k.sprint=false;k.still=0;k.emo=null}
/* and out again, towards (x,y); he comes down on open ground */
function lvLeap(k,x,y){const m=Math.hypot(x,y);if(m<.2){x=k.fx||1;y=0}else{x/=m;y/=m}const a=Math.atan2(y,x);let go=null;
  out:for(const t of[0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9,2.5,-2.5,Math.PI])for(const r of[124,106,90]){const X=k.x+Math.cos(a+t)*r,Y=k.y+Math.sin(a+t)*r*.8;if(stFree(X,Y)){go=[X,Y];break out}}
  LV.s="out";LV.t=0;LV.a=lvW(k.x,k.y);LV.b=go?lvW(go[0],go[1]):LV.from;const[bx,by]=lvC(LV.b[0],LV.b[1]),q=Math.hypot(bx-k.x,by-k.y)||1;LV.fx=(bx-k.x)/q;LV.fy=(by-k.y)/q;LV.sd=LV.fx<0?-1:1;k.fx=LV.fx;k.fy=LV.fy;
  lvBurst(k.x,k.y,20,320);LV.sv=3.4;tone(420,.08,"triangle",.045,260);lvRide(7)}
/* bursting out with the sword: he springs at the nearest dog */
function lvStrike(k,o){let b=null,m=250;for(const d of dogs){if(d.dead||d.spawn>0)continue;const q=Math.hypot(d.x-k.x,d.y-k.y);if(q<m){m=q;b=d}}const x=b?b.x-k.x:Math.hypot(o.x,o.y)>.3?o.x:k.fx,y=b?b.y-k.y:Math.hypot(o.x,o.y)>.3?o.y:k.fy,q=Math.hypot(x,y)||1;
  lvClear(k);LV.cd=.9;k.fx=x/q;k.fy=y/q;k.vx=k.fx*(b?Math.min(640,m*4.4):520);k.vy=k.fy*(b?Math.min(640,m*4.4):520);k.inv=Math.max(k.inv,.35);lvBurst(k.x,k.y,34,460,true);LV.sv=4.5;lvRide(4)}
readPlayer=(f=>i=>{const o=f(i),k=cats[0];if(i||!k||!STORY.on||state!="play"||!o)return o;
  const calm=STORY.mode=="play"&&!STORY.talk&&!STORY.card&&!STORY.fadeTo,m=Math.hypot(o.x,o.y);
  /* the jump button beside the bowl is a leap into the bowl */
  if(calm&&!LV.s&&o.jp&&STORY.near?.s?.leap&&!AMBUSH){o.jp=false;STORY.near.s.act();return o}
  if(!LV.s){const ok=calm&&lvO()&&!k.down&&!(k.atk>0)&&!k.rush&&!k.charging&&!(k.hurt>0)&&!(k.hv>0)&&!k.plg&&STORY.fade<.3;if(!ok||LV.cd>0)return o;
    const w=lvW(k.x,k.y),air=(k.jz||0)>0;let b=null,bd=170;for(const p of LV.L){const q=Math.hypot(p.x-w[0],(p.y-w[1])*1.25);if(q<bd){bd=q;b=p}}if(!b)return o;
    const dx=b.x-w[0],dy=b.y-w[1],d=Math.hypot(dx,dy)||1,hx=m>.35?o.x/m:k.fx,hy=m>.35?o.y/m:k.fy,to=(dx*hx+dy*hy)/d,
      jump=o.jp&&!air&&!(k.dash>0)&&(bd<64||to>.35),run=!air&&!(k.dash>0)&&m>.4&&bd<LV.REACH&&bd>30&&to>.8&&!lvAwake(k,440),fall=air&&(k.jv||0)<120&&bd<100&&(bd<50||to>.5);
    if(!jump&&!run&&!fall)return o;lvDive(k,b);LV.let=run?m:9}
  const r=LV.raw={x:o.x,y:o.y};
  if(LV.s=="in"&&calm){if(o.tp||o.hp||o.lp||o.ap){lvStrike(k,o);return o}
    if(m<.3)LV.let=0;if(o.jp||m>.5&&(!LV.let||LV.t>.75)&&LV.t>.3)lvLeap(k,o.x,o.y)}
  for(const n of ACTS)o[n]=o[n+"p"]=false;o.ep=false;o.x=o.y=o.ax=o.ay=0;o.run=false;return o})(readPlayer);
update=(f=>dt=>{const k=cats[0],on=()=>!!(STORY.on&&state=="play"&&cats[0]&&lvO());
  if(on()){if(LV.key!==STORY.room||LV.src!==MK.data){LV.key=STORY.room;LV.src=MK.data;LV.L=lvAll()}}
  const was=on()&&TF.hide&&STORY.room!="timber"?dogs.map(d=>[d,d.see||0]):null,h0=TF.hide;
  f(dt);if(!on()||cats[0]!==k){LV.s=LV.pose=null;TF.hide=false;LV.ride=[];LV.h=0;return}const e=Math.min(dt,.05);LV.cd=Math.max(0,LV.cd-e);
  /* the heap springs back */LV.sv+=(-LV.sq*210-LV.sv*9)*e;LV.sq=clamp(LV.sq+LV.sv*e,-.5,.5);LV.shake*=Math.exp(-e*5);
  if(LV.s){const c=lvC(LV.p.x,LV.p.y),far=Math.hypot(k.x-c[0],k.y-c[1])>260;
    if(k.down||far||STORY.mode!="play"||STORY.fadeTo){lvClear(k);LV.cd=.6}
    else if(k.hurt>0&&LV.s=="in"){lvClear(k);LV.cd=1;lvBurst(k.x,k.y,24,360);LV.sv=3.4;lvRide(6)}}
  if(LV.s){const t0=LV.t,t=LV.t+=e,put=(x,y,z)=>{const c=lvC(x,y);k.x=STORY.px=c[0];k.y=STORY.py=c[1];k.z=z;k.vx=k.vy=0};k.fx=LV.fx;k.fy=LV.fy;k.still=0;
    if(LV.s=="leap"){const C=LV.CROUCH,A=LV.AIR,u=clamp((t-C)/A,0,1);if(t<C){put(LV.a[0],LV.a[1],0);LV.pose={fr:t/C*2.9,sq:1-.24*Math.sin(t/C*Math.PI/2),rot:0}}
      else{if(t0<C||t0==C&&u<.2&&!LV.off){LV.off=1;tone(420,.1,"triangle",.05,300);noise(.1,.03,1400);if(!LV.z0)burst(k.x,k.y+8,"#eadfc8",8,130,{life:.35,size:5})}
        const s=u<1?u:1;put(lerp(LV.a[0],LV.b[0],s),lerp(LV.a[1],LV.b[1],s),LV.z0*(1-u)+Math.sin(u*Math.PI)*92);/* over the top he tips forward and goes in head first */const q=clamp((u-.34)/.5,0,1);LV.pose={fr:4+u*6,sq:u<.25?1.16:1,rot:LV.sd*q*q*(3-2*q)*2.35,sink:clamp((u-.78)/.22,0,1)*26,clip:u>.62};
        if(u>=1){LV.s="in";LV.t=0;LV.off=0;LV.pose=null;LV.shake=5;LV.sv=-6;lvBurst(k.x,k.y-14,34,430,true);tone(110,.12,"sine",.06,-40);k.fx=LV.sd;k.fy=.5;LV.fx=LV.sd;LV.fy=.5}}}
    else if(LV.s=="in"){put(LV.b[0],LV.b[1],0);LV.b=[LV.p.x,LV.p.y];/* quite still at first, then ears, then eyes; down again when a dog comes by */const near=lvDog(k,210),v=t%4.2,to=t<.7?0:near?.3:v<.5?.25:v<3.3?1:.1;if(LV.peek<.5&&to>.5&&Math.random()<e*9)LV.shake=Math.max(LV.shake,1.6);LV.peek+=(to-LV.peek)*Math.min(1,e*(to>LV.peek?6:11));if(near&&Math.random()<e*1.5)LV.shake=1.4;if(Math.random()<e*.9)TF.kick(k.x+rnd(-34,34),k.y-rnd(10,40),1,70);
      if(t>1.1&&!STORY.flags.tip_leaf&&!callouts.length&&!AMBUSH){STORY.flags.tip_leaf=1;callouts.push({s:"HIDDEN",sub:"Move to leap out. Attack to burst out cutting.",col:"#f0b040",t:3.2,m:3.2,o:0})}}
    else{const u=clamp(t/LV.OUT,0,1),q=clamp(u/.62,0,1);put(lerp(LV.a[0],LV.b[0],u),lerp(LV.a[1],LV.b[1],u),Math.sin(u*Math.PI)*78-(1-Math.min(1,u*5))*30);LV.pose={fr:u<.86?4+u*7:11,sq:u<.2?1.18:1,rot:LV.sd*-(1-q)*(1-q)*.55,sink:0,clip:u<.3};
      if(u>=1){lvClear(k);LV.cd=.55;k.sq=.74;k.sqv=0;const m=Math.hypot(LV.raw?.x||0,LV.raw?.y||0);k.vx=LV.fx*(m>.3?240:90);k.vy=LV.fy*(m>.3?240:90);burst(k.x,k.y+8,"#eadfc8",10,160,{life:.35,size:5});tone(140,.06,"sine",.05,-40);TF.kick(k.x,k.y,6,150)}}}
  TF.hide=LV.s=="in"&&STORY.mode=="play";LV.h+=((TF.hide?1:0)-LV.h)*(1-Math.exp(-e*(TF.hide?6:14)));LV.x=k.x;LV.y=k.y;
  if(TF.hide&&!h0&&!AMBUSH)floatText(k.x,k.y-92,"Hidden","#d9e8a0");
  if(was&&TF.hide&&!AMBUSH)for(const[d,s]of was)if(d.nap&&dist(d,k)>58)d.see=Math.max(0,Math.min(d.see,s)-e*.8);
  for(const q of LV.ride){q.t-=e;if(q.t<=0)TF.kick(k.x+q.x,k.y+q.y+20,1,20)}LV.ride=LV.ride.filter(q=>q.t>0)})(update);
/* the picture for a leap: his own jump, or the dash for an outfit that has none */
function lvSheet(k,fr){const A=typeof AN!=="undefined"&&wearAn(k.c,k.cos);if(!A)return null;if(A.jump)return[A.jump,Math.min(A.jump.n-1,Math.floor(fr))];const s=A.dash||A.run;return s?[s,fr<4?0:Math.min(s.n-1,1+Math.floor((fr-4)*.5))]:null}
/* a cat in the air: {fr, rot, sq, sink, clip}. clip is true for a heap (nothing shows under it) or a function that lays down a path of its own */
function lvDraw(k,q){const S=lvSheet(k,q.fr);if(!S)return false;const z=k.z||0,a=1-Math.min(.6,z/190);if(!q.noShadow)shadow(k.x,k.y+10,26*a+6,.42*a);
  g.save();if(q.clip){g.beginPath();if(typeof q.clip=="function")q.clip();else g.rect(k.x-260,k.y-420,520,420+6);g.clip()}
  g.translate(k.x,k.y-z-34+(q.sink||0));g.rotate(q.rot||0);const s=q.sq||1;sprite(S[0],0,34,k.fx,k.fy,S[1],1.7,1+(1-s)*.7,s);g.restore();return true}
drawCat=(f=>k=>{if(k!==cats[0]||!STORY.on||k.down)return f(k);
  if(LV.pose&&lvDraw(k,LV.pose)){lvLeaves(k);return}
  if(LV.s=="in"){/* only what looks out over the top; the heap is drawn after him, in front */if(LV.peek<.06)return;const S=lvSheet(k,0),A=wearAn(k.c,k.cos),I=A&&A.idle||S&&S[0];if(!I)return;g.save();g.beginPath();g.rect(k.x-29,k.y-200,58,182);g.clip();sprite(I,k.x,k.y+lerp(40,-8,LV.peek)+Math.sin(time*2.3)*1,0,1,Math.floor(time*13)%I.n,1.7);g.restore();return}
  f(k);if(LV.ride.length)lvLeaves(k)})(drawCat);
const lvLeaves=k=>{for(const q of LV.ride){g.save();g.translate(Math.round(k.x+q.x),Math.round(k.y-(k.z||0)+q.y));g.rotate(q.a);g.fillStyle=q.c;g.fillRect(-4,-2,8,4);g.fillRect(-2,-4,4,8);g.restore()}};
/* the world outside gets dark and narrow while he is in there */
drawHUD=(f=>()=>{if(LV.h>.03&&STORY.on&&!STORY.talk){const p=stScreen(LV.x,LV.y-30),G=g.createRadialGradient(p[0],p[1],190,p[0],p[1],760);G.addColorStop(0,"rgba(20,8,4,0)");G.addColorStop(.55,"rgba(20,8,4,"+.34*LV.h+")");G.addColorStop(1,"rgba(14,5,3,"+.72*LV.h+")");g.fillStyle=G;g.fillRect(0,0,W,H)}f()})(drawHUD);
