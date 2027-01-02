"use strict";
/* UI: menu, HUD, wave titles, pause and results. Panels, bars, buttons and icons are PixelLab art
   (assets/ui.png, assets/icons.png); this file only slices, places and animates them. */
const UI={rt:0,dt:.016,sp:{},menuT:0,playT:0,overT:0,pauseT:0,cards:[],hud:[],snap:null,cut:0,waveMax:1,trailBoss:1,last:"menu",lant:[]};
const PCE={ring:[12,12,59,59],bar:[80,31,161,20,10],panel:[16,88,132,154,16],btn:[160,96,81,21,8]};
const ICN={scroll:0,triple:1,fire:2,giant:3,bomb:4,shock:5,bounce:6,shield:7,fish:8,heart:9,hollow:10,oni:11,trophy:12,katanas:13,lantern:14,coin:15};
const back=(t,s=1.7)=>{t=clamp(t,0,1)-1;return t*t*((s+1)*t+s)+1},out3=t=>1-Math.pow(1-clamp(t,0,1),3),in3=t=>Math.pow(clamp(t,0,1),3);
/* a named spring: every moving bit of UI eases to its target instead of jumping */
function spr(k,to,st=170,da=16,from){let s=UI.sp[k];if(!s)s=UI.sp[k]={x:from==null?to:from,v:0,f:-1};if(s.f!=UI.frame){s.f=UI.frame;let d=Math.min(.05,UI.dt);for(let i=0;i<2;i++){s.v+=((to-s.x)*st-s.v*da)*d/2;s.x+=s.v*d/2}}return s.x}
function nudge(k,v){const s=UI.sp[k];if(s)s.v+=v}
function icon(n,x,y,sz=32,rot=0,sx=1,sy=1,al=1){if(!IMG.icons)return;g.save();g.globalAlpha*=al;g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.drawImage(IMG.icons,ICN[n]*48,0,48,48,-sz/2,-sz/2,sz,sz);g.restore()}
/* nine-slice from the kit, s = pixel size */
function nine(n,x,y,w,h,s=2){const im=IMG.ui;if(!im)return;const[px,py,pw,ph,c]=PCE[n],cc=Math.min(c*s,w/2,h/2),k=n=="bar"||n=="btn"?Math.min(ph/2-1,c):c;
  const X=[0,cc,w-cc,w],Y=[0,cc,h-cc,h],U=[0,c,pw-c,pw],V=[0,k,ph-k,ph];x=Math.round(x);y=Math.round(y);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){const dw=X[i+1]-X[i],dh=Y[j+1]-Y[j];if(dw>0&&dh>0)g.drawImage(im,px+U[i],py+V[j],U[i+1]-U[i],V[j+1]-V[j],x+X[i],y+Y[j],Math.ceil(dw),Math.ceil(dh))}}
function ringArt(x,y,d){const p=PCE.ring;if(IMG.ui)g.drawImage(IMG.ui,p[0],p[1],p[2],p[3],x-d/2,y-d/2,d,d)}
/* bar with a coloured fill inside the kit's frame */
function meter(x,y,w,h,v,col,lag,s=1.5){nine("bar",x,y,w,h,s);const p=5*s*.9,iw=w-p*2,ih=h-p*2;if(ih<2)return;g.save();g.beginPath();g.roundRect(x+p,y+p,iw,ih,ih/2);g.clip();
  if(lag!=null){g.fillStyle="#fff2d0";g.fillRect(x+p,y+p,iw*clamp(lag,0,1),ih)}
  g.fillStyle=col;g.fillRect(x+p,y+p,iw*clamp(v,0,1),ih);g.fillStyle="#ffffff55";g.fillRect(x+p,y+p,iw*clamp(v,0,1),Math.max(2,ih*.3));g.restore()}
/* big lettering: dark extrusion, gold face, and an optional shine that sweeps across */
function big(s,x,y,sz,o={}){g.save();g.font=sz+"px "+BODY;g.textAlign=o.al||"center";g.lineJoin="round";const d=o.d==null?sz*.07:o.d;
  g.strokeStyle="#14080f";g.lineWidth=sz*.16;g.strokeText(s,x,y+d);g.strokeText(s,x,y);g.fillStyle=o.side||"#8a2418";for(let i=d;i>0;i-=1)g.fillText(s,x,y+i);
  if(o.flat)g.fillStyle=o.flat;else{const q=g.createLinearGradient(0,y-sz*.62,0,y);q.addColorStop(0,o.a||"#fff6c8");q.addColorStop(.5,o.b||"#ffc84a");q.addColorStop(.52,o.c||"#ff9a2e");q.addColorStop(1,o.e||"#ffdf7a");g.fillStyle=q}
  g.fillText(s,x,y);if(o.flash>0){g.globalAlpha*=o.flash;g.fillStyle="#fff";g.fillText(s,x,y)}g.restore()}
function letters(s,x,y,sz,t,o={}){g.save();g.font=sz+"px "+BODY;const gap=sz*.02,ws=[...s].map(c=>g.measureText(c).width+gap),W0=ws.reduce((a,b)=>a+b,0);let q=x-W0/2;g.restore();
  const shine=o.shine?((UI.rt*.42)%1.9-.3)*W0+x-W0/2:-1e9;
  [...s].forEach((c,i)=>{const cx=q+ws[i]/2;q+=ws[i];if(c==" ")return;const u=(t-i*(o.gap||.045))/(o.dur||.42);if(u<=0)return;const e=back(u,2.4),bob=o.bob?Math.sin(UI.rt*2.2+i*.55)*o.bob*clamp(u-1,0,1):0;
    g.save();g.translate(cx,y+(o.from||-220)*(1-e)+bob);if(u<1){const k=1-clamp(u,0,1);g.rotate(k*(i%2?.7:-.7));g.scale(1+k*.6,1+k*.6);g.globalAlpha=clamp(u*3,0,1)}
    big(c,0,0,sz,{...o,flash:Math.max(u<1.6?clamp(1.6-u,0,1)*.9:0,clamp(1-Math.abs(cx-shine)/(sz*.5),0,1)*.8)});g.restore()})}
/* the portrait: a cat's face inside the ring */
function face(c,cos,x,y,d,col,o={}){ringArt(x,y,d);const sh=catSh(c,cos);if(!sh)return;g.save();g.beginPath();g.arc(x,y,d*.36,0,TAU);g.clip();g.fillStyle=col;g.globalAlpha=.35;g.fillRect(x-d,y-d,d*2,d*2);g.globalAlpha=o.al||1;
  sprite(sh,x+(o.dx||0),y+d*.62+(o.dy||0),0,1,0,d/54,o.sx||1,o.sy||1,!!o.flash,o.al||1);g.restore()}
function extraFrame(c,row,t,loop){const E=SH.extra&&SH.extra[c];if(!E)return null;if(c==0&&row==1)row=2;if(c==2&&row<2){const st=row==0;row=st?1:2;if(st){const q=[0,3,4,5,6],n=Math.min(4,Math.floor(t/.11));return{sh:E,row:1,fr:q[n]}}}const q=(EMO[c]||{})[row],n=q?q.length:9;let f=Math.floor(t/.11);if(loop&&f>=n)f=n-1-(Math.floor(t/.32)%2);f=Math.min(n-1,f);return{sh:E,row,fr:q?q[f]:f}}
/* frame lists for the one-direction poses, leaving out frames where a blade sat behind the head */
const EMO={0:{1:[0,3,3,6,7,8,8,7,8],5:[0,3,4,5,6,7,8]},1:{},2:{},3:{2:[0,1,2,3,4,5,6,6,5,6],5:[0,3,4,5,6,7,8]}};
const HAS={0:[1,1,1,1,1,1,1],1:[1,1,1,1,1,1,1],2:[1,1,1,1,1,1,1],3:[1,1,1,0,1,1,0]};
function poseRow(k,row){return k.cos==0&&SH.extra&&SH.extra[k.c]&&HAS[k.c][row]}
function drawPose(e,x,y,sc,sx=1,sy=1,flash=false,al=1){if(!e)return;const S=e.sh,ce=S.cell,q=sc*S.k;g.save();g.globalAlpha*=al;g.translate(x,y);g.scale(sx,sy);g.drawImage(flash?S.flash:S.img,e.fr*ce,e.row*ce,ce,ce,-ce*q/2,-ce*sc*.72-(S.by*S.k-77)*sc,ce*q,ce*q);g.restore()}

function uiTick(rdt){UI.frame=(UI.frame||0)+1;UI.dt=rdt;UI.rt+=rdt;UI.cut=Math.max(0,UI.cut-rdt/.62);
  if(state!=UI.last){if(state=="play"){UI.playT=0;UI.sp={};UI.hud=[];if(!calm){UI.snap=UI.snap||document.createElement("canvas");UI.snap.width=W;UI.snap.height=H;UI.snap.getContext("2d").drawImage(c,0,0);UI.cut=1;SFX.slash(2)}}if(state=="over")UI.overT=0;UI.last=state}
  if(state=="menu")UI.menuT+=rdt;else if(state=="play")UI.playT+=rdt;else UI.overT+=rdt;UI.pauseT=paused?UI.pauseT+rdt:0}
/* screen change: the old screen is cut on a diagonal and the halves slide apart */
function drawCut(){if(UI.cut<=0||!UI.snap)return;const p=1-UI.cut,e=in3(clamp((p-.22)/.78,0,1)),L=1100,ang=-.42,ca=Math.cos(ang),sa=Math.sin(ang);
  for(const s of[-1,1]){g.save();g.translate(W/2-sa*s*e*760*-1*-1,H/2+ca*s*e*760);g.rotate(s*e*.12);g.beginPath();g.moveTo(-ca*L,-sa*L);g.lineTo(ca*L,sa*L);g.lineTo(ca*L-sa*s*L,sa*L+ca*s*L);g.lineTo(-ca*L-sa*s*L,-sa*L+ca*s*L);g.clip();g.drawImage(UI.snap,-W/2,-H/2);g.restore()}
  const a=1-clamp((p-.1)/.45,0,1);if(a>0){const q=out3(p/.2);g.save();g.translate(W/2,H/2);g.rotate(ang);g.fillStyle="#fff";g.globalAlpha=a;g.beginPath();g.moveTo(-L,0);g.lineTo(-L+2*L*q,-9*a);g.lineTo(-L+2*L*q,9*a);g.fill();g.restore()}}

/* ---------- menu ---------- */
function drawLanterns(){if(!UI.lant.length)for(let i=0;i<13;i++)UI.lant.push({x:Math.random()*W,y:Math.random()*(H+200),z:.35+Math.random()*.9,p:Math.random()*6});
  for(const l of UI.lant){l.y-=UI.dt*(calm?6:18)*l.z;if(l.y<-70){l.y=H+70;l.x=Math.random()*W}const x=l.x+Math.sin(UI.rt*.6+l.p)*22*l.z,s=46*l.z+14;glow(x,l.y,s*1.5,"#ff8a3a",.32*l.z);icon("lantern",x,l.y,s,Math.sin(UI.rt*1.1+l.p)*.12,1,1,.35+.5*l.z)}}
function drawTitle(t){
  const clash=.5,sl=out3(t/clash),hit=clamp((t-clash)*3,0,1),sh=t>clash&&t<clash+.25?(1-(t-clash)/.25)*9:0;
  g.save();g.translate(W/2+rnd(-sh,sh),104+rnd(-sh,sh));
  // the crossed blades swing in and ring behind the name
  g.save();g.translate(0,-6);const wob=Math.exp(-Math.max(0,t-clash)*5)*Math.sin((t-clash)*40)*.12;icon("katanas",0,10,236,(1-sl)*2.6+(t>clash?wob:0),.4+.6*sl,.4+.6*sl,clamp(t*3,0,1)*.95);g.restore();
  if(hit<1&&t>clash){g.save();g.globalCompositeOperation="lighter";glow(0,-6,380*hit+80,"#fff2c0",1-hit);g.restore()}
  letters("CATACLYSM",0,42,150,t-.42,{shine:true,bob:3,gap:.05});g.restore();
  const w=430*back((t-1.15)/.45,1.4);if(t>1.15&&w>20){const y=182;nine("btn",W/2-w/2,y-21,w,42,2);if(w>330)txt("THE FALLEN IV",W/2,y+9,26,"#fff4d6");icon("oni",W/2-w/2-6,y,52,Math.sin(UI.rt*2)*.08);icon("oni",W/2+w/2+6,y,52,-Math.sin(UI.rt*2)*.08,-1)}}
function drawCard(i,t){
  const q=slots[i],K=UI.cards[i]||(UI.cards[i]={dev:null,ch:q.ch,cos:0,rd:false,jT:9,cT:9,oT:9,rT:9,pose:0}),j=!!q.dev,col=PC[q.ch],x=190+i*300,PW2=258,PH=302;
  if(j&&!K.dev)K.jT=0;if(j&&q.ch!=K.ch)K.cT=0;if(j&&q.cos!=K.cos&&q.ch==K.ch)K.oT=0;if(q.ready&&!K.rd){K.rT=0;nudge("cs"+i,3.2)}K.dev=q.dev;K.ch=q.ch;K.cos=q.cos;K.rd=q.ready;for(const n of["jT","cT","oT","rT"])K[n]+=UI.dt;
  const e=back((t-1.1-i*.09)/.55,1.5);if(t<1.1+i*.09)return;
  const lift=spr("cl"+i,q.ready?-12:j?-5:0),sc=spr("cs"+i,q.ready?1.03:1),dim=spr("cd"+i,j?1:0);
  g.save();g.translate(x,366+(1-e)*420+lift);g.rotate((1-e)*(i%2?.25:-.25)+(j&&!q.ready?Math.sin(UI.rt*1.6+i)*.006:0));g.scale(sc,sc);
  if(j){glow(0,0,240,col.col,(q.ready?.5:.24)*dim)}
  nine("panel",-PW2/2,-PH/2,PW2,PH,2);
  // stage light behind the cat
  g.save();g.beginPath();g.rect(-PW2/2+18,-PH/2+18,PW2-36,PH-36);g.clip();
  if(j){g.globalAlpha=.16+.05*Math.sin(UI.rt*2+i);g.fillStyle=col.col;for(let r=0;r<6;r++){const a=UI.rt*.25+r*TAU/6;g.beginPath();g.moveTo(0,28);g.lineTo(Math.cos(a)*300,28+Math.sin(a)*300);g.lineTo(Math.cos(a+.45)*300,28+Math.sin(a+.45)*300);g.fill()}g.globalAlpha=1;glow(0,30,120,col.glow,.35);
    g.fillStyle="#0007";g.beginPath();g.ellipse(0,92,58,14,0,0,TAU);g.fill();
    const dr=clamp(K.jT/.3,0,1),drop=-220*(1-dr*dr),land=K.jT>.3?Math.exp(-(K.jT-.3)*7)*Math.cos((K.jT-.3)*26)*.28:0,slide=K.cT<.25?(1-out3(K.cT/.25))*120:0,pop=K.oT<.4?Math.exp(-K.oT*7)*Math.sin(K.oT*30)*.3:0;
    const sx=1+land+pop,sy=1-land-pop;K.pose=q.ready?K.rT:Math.min(K.jT,K.cT)-.3;
    const k0={c:q.ch,cos:q.cos},row=q.ready&&K.rT<2.4?1+(i%2):0;let ps=null;if(K.pose>0&&poseRow(k0,row))ps=extraFrame(q.ch,row,q.ready&&row==0?K.pose-2.4:K.pose,true);
    const MA=wearAn(q.ch,q.cos),ms=MA&&(q.ready&&K.rT<2&&MA.win?(i%2&&MA.taunt||MA.win):q.ready&&K.rT>.8?MA.run:MA.idle);if(ms)sprite(ms,slide,88+drop,ms===MA.run?1:0,ms===MA.run?0:1,q.ready&&K.rT<2&&MA.win?at01(ms,K.rT/2):Math.floor(UI.rt*(q.ready?26:13))%ms.n,2.35,sx,sy,K.oT<.07);else if(ps)drawPose(ps,slide,88+drop,2.35,sx,sy);else sprite(catSh(q.ch,q.cos),slide,88+drop,Math.sin(UI.rt*.9+i)*.5,1,q.ready?1+Math.floor(UI.rt*8)%6:0,2.35,sx,sy,K.oT<.07);
    if(K.oT<.35||K.cT<.35||K.rT<.4){const m=Math.min(K.oT,K.cT,K.rT)/.4;g.save();g.globalCompositeOperation="lighter";g.globalAlpha=1-clamp(m,0,1);g.strokeStyle=col.glow;g.lineWidth=10*(1-clamp(m,0,1))+1;g.beginPath();g.ellipse(0,30,30+m*120,24+m*90,0,0,TAU);g.stroke();g.restore()}}
  else icon("lantern",0,-26,92,Math.sin(UI.rt*1.3+i)*.1,1,1,.55);
  g.restore();
  // name plate
  const pw=170;nine("bar",-pw/2,-PH/2-14,pw,36,1.8);txt(j?col.n:"Player "+(i+1),0,-PH/2+11,20,j?col.glow:"#b8a690");
  if(j){txt(COSN[q.cos],0,-PH/2+46,16,"#ffe6b0");if(q.bl){icon("blade"+q.bl,90,-PH/2+82,46,Math.sin(UI.rt*2+i)*.06);txt(SWORDS[q.bl].n,0,-PH/2+66,14,STC[4+q.bl].l)}
    const ok=COSN.map((_,n)=>n).filter(n=>cosAllowed(q.dev,q.ch,n)),n0=ok.length;ok.forEach((o,n)=>{const on=o==q.cos,r=spr("dot"+i+n,on?6:3.2);g.fillStyle="#14080f";g.beginPath();g.arc((n-(n0-1)/2)*18,PH/2-60,r+2.5,0,TAU);g.fill();g.fillStyle=on?col.glow:"#8d7a6a";g.beginPath();g.arc((n-(n0-1)/2)*18,PH/2-60,r,0,TAU);g.fill()});
    if(!q.ready){const n=Math.sin(UI.rt*6)*5;for(const e2 of[-1,1]){g.fillStyle="#ffd98a";g.strokeStyle="#14080f";g.lineWidth=6;g.lineJoin="round";g.beginPath();g.moveTo(e2*(104+n),30);g.lineTo(e2*(86+n),16);g.lineTo(e2*(86+n),44);g.closePath();g.stroke();g.fill()}txt("Choosing",0,PH/2-26,19,"#e8d6c0")}
    else{const u=clamp(K.rT/.18,0,1),s=lerp(2.6,1,in3(u)),r=(1-u)*.5-.05,jl=K.rT>.18?Math.exp(-(K.rT-.18)*9)*Math.sin((K.rT-.18)*50)*4:0;g.save();g.translate(jl,PH/2-32);g.rotate(r);g.scale(s,s);g.globalAlpha=u;nine("btn",-68,-21,136,42,2);txt("Ready",0,9,25,"#fff6da");g.restore()}}
  else{const nx=slots.findIndex(z=>!z.dev)==i,bp=1+Math.sin(UI.rt*4.5)*.05;
    if(nx){const free=["kb0","kb1"].filter(d=>!slots.some(z=>z.dev==d)).map(d=>d=="kb0"?"[E]":"[/]").join("  ");g.save();g.translate(0,62);g.scale(bp,bp);if(TOUCH.on)txt("Tap Attack",0,6,24);else if(free)hintRow(free,0,0,25);g.restore();txt(TOUCH.on?"to join":free?"to join, or "+(isPS()?"Cross":"A")+" on a pad":"Connect a controller",0,104,16,"#e8d6c0")}
    else txt("Open seat",0,78,19,"#a08e7c")}
  g.restore()}
function drawMenu(){
  const t=calm?UI.menuT+3:UI.menuT;
  g.imageSmoothingEnabled=false;g.save();applyCam(g);drawStage();[...props].sort((a,b)=>a.y-b.y).forEach(drawProp);lightPass();drawPetals();g.restore();
  const vg=g.createLinearGradient(0,0,0,H);vg.addColorStop(0,"#0a0610b0");vg.addColorStop(.4,"#0a061080");vg.addColorStop(1,"#0a0610f0");g.fillStyle=vg;g.fillRect(0,0,W,H);
  drawLanterns();drawTitle(t);for(let i=0;i<4;i++)drawCard(i,t);
  g.save();g.globalAlpha=clamp((t-1.8)*2.5,0,1);g.translate(0,(1-out3((t-1.8)/.5))*60);drawMenuFoot();g.restore()}
const TIPS2=["Slash, then Heavy: launch a demon into the air and keep hitting it.","Dodge at the very last moment to slow time and hit back harder.","Pick a new upgrade after every Swarm wave.","Scrolls teach your cat stronger techniques, up to level 5.","Slash just as a demon touches you to parry it.","Dash through a demon to cut it without getting hurt.","Stand next to a fallen friend to bring them back.","Fish heal one heart.","Defeat a Story boss every fifth Swarm wave and claim its extra heart.","Defeated demons drop coins. Spend them in the shop on outfits, swords and more.","Clear a wave and every coin left on the floor flies to you."];
function drawMenuFoot(){
  const on=slots.filter(q=>q.dev),wait=on.find(q=>!q.ready&&!isNet(q.dev))||on.find(q=>!q.ready),nPad=pads().length,touch=TOUCH.on,f=wait&&devKind(wait.dev);
  const ok=f=="kb1"?"[/]":f=="pad"?pb("ok"):"[E]",pick=f=="kb1"?"[\u2190] [\u2192]  Cat    [\u2191] [\u2193]  Outfit":f=="pad"||f=="touch"?"[Stick]  Cat and outfit":"[A] [D]  Cat    [W] [S]  Outfit",y=574,sw=wait&&!isNet(wait.dev)&&f!="touch"&&SWORDS.some((_,n)=>n&&has(wait.dev,"s"+n))?"    "+(f=="kb1"?"[,]":f=="pad"?pb("h"):"[R]")+"  Sword":"";
  if(wait&&f=="net")hintRow("Waiting for your friends to get ready",W/2,y,24);
  else if(wait)hintRow(f=="touch"?"Stick picks cat and outfit.  Tap Attack when ready":pick+sw+"    "+ok+"  Ready",W/2,y,24);
  else{const p=spr("go",on.length?1:.9)*(1+Math.sin(UI.rt*4)*(on.length?.03:.012)),w=on.length?360:330;g.save();g.translate(W/2,y);g.scale(p,p);if(on.length)glow(0,0,230,"#ff6a3a",.35+.15*Math.sin(UI.rt*4));nine("btn",-w/2,-31,w,62,3);
    hintRow(touch&&(!on.length||on[0].dev=="touch")?"Tap Start to fight":nPad&&on.length&&devKind(on[0].dev)=="pad"?"["+padNames()[0]+"]  Fight":on.length?"[Enter]  Fight":"[Enter]  Quick start",0,0,26);g.restore()}
  let two=false;if(!touch){const kinds=[...new Set(on.map(q=>devKind(q.dev)))].filter(k=>k!="net").slice(0,2);if(!kinds.length)kinds.push(nPad?"pad":"kb0");two=kinds.length>1;kinds.forEach((k,i)=>{const R=keyRows(k);if(two)hintRow("P"+(slots.findIndex(q=>devKind(q.dev)==k)+1)+":   "+R[0],W/2,632+i*34,15.5);else R.forEach((s,j)=>hintRow(s,W/2,628+j*33,16.5))})}
  if(!two){const u=(UI.rt%6)/6,a=Math.min(1,Math.sin(u*Math.PI)*4),n=Math.floor(UI.rt/6)%TIPS2.length;g.save();g.globalAlpha*=a;txt(TIPS2[n],W/2+(1-out3(u*8))*50-in3((u-.88)*8)*50,692,18,"#ffd98a");g.restore()}
  if(!touch)hintRow("[M]  Music: "+MUN[MU.vol]+"    [C]  Less shake: "+(calm?"on":"off"),W-20,704,13,"right");if(best)txt("Best score  "+best,20,708,16,"#ffe6b0","left")}

/* ---------- in game ---------- */
/* stamina: a gold-framed bar in the art's own chunky pixels. A pale trail shows what was just spent, the notches mark
   the cost of each spin, and it burns red while the cat is winded. m = -1 fills from the right for the right-hand cats */
function stamBar(x,y,w,h,v,lag,tired,m,run,spinCost=SPINCOST){v=clamp(v,0,1);lag=clamp(lag,0,1);g.save();g.translate(Math.round(x),Math.round(y));g.scale(m,1);const b=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(X,Y,w,h)};
  b(2,-2,w-4,h+4,"#14080f");b(-2,2,w+4,h-4,"#14080f");b(0,0,w,h,"#14080f");b(2,0,w-4,h,"#a8743a");b(0,2,w,h-4,"#a8743a");b(2,0,w-4,2,"#f2cf82");b(2,h-2,w-4,2,"#6b4322");b(2,2,w-4,h-4,"#14080f");
  const X=4,Y=4,iw=w-8,ih=h-8,q=n=>Math.round(iw*n/2)*2,F=q(v),C=tired?["#ffc0a8","#ff6a5a","#c42f3c","#7d1a30"]:["#e2fbff","#74dcff","#2f9be6","#1f5fb4"],t=ih/5;
  b(X,Y,iw,ih,"#231a33");b(X,Y,iw,2,"#120b1c");if(lag>v)b(X+F,Y,q(lag)-F,ih,tired?"#ffd9c8":"#f4fbff");
  if(tired)g.globalAlpha*=.72+.28*Math.sin(UI.rt*12);b(X,Y,F,ih,C[1]);b(X,Y,F,Math.ceil(t),C[0]);b(X,Y+Math.round(t*3),F,ih-Math.round(t*3),C[2]);b(X,Y+Math.round(t*4),F,ih-Math.round(t*4),C[3]);
  if(F>3)b(X+F-2,Y,2,ih,"#ffffff");
  /* light runs along it while the cat sprints */
  if(!tired&&F>14){g.save();g.beginPath();g.rect(X,Y,F-2,ih);g.clip();const p=(UI.rt*(run?2.4:.45))%1.6*iw;g.globalAlpha*=run?.6:.3;for(let i=0;i<ih;i+=2)b(X+p-i-10,Y+i,run?16:10,2,"#ffffff");g.restore()}
  g.globalAlpha=1;for(let n=spinCost;n<.99;n+=spinCost){b(X+q(n)-1,Y,2,ih,"#14080fb0")}g.restore()}
const short=n=>n>999999?(n/1e6).toFixed(1)+"m":n>99999?Math.floor(n/1000)+"k":String(n);
/* Keep each heart legible; reserve additional horizontal space for upgrades.
   Deep Breath reduces spin cost and improves recovery (sta remains normalized). */
function hudPlateLayout(k){
  const hearts=Math.max(1,Math.floor(k.mhp||3)),breath=clamp(bo(k,"breath"),0,2);
  const staminaExtra=36*breath,extra=Math.max(24*Math.max(0,hearts-3),staminaExtra);
  return {hearts,extra,staminaExtra,spinCost:SPINCOST*(1-.25*breath),width:324+extra,staminaWidth:154+staminaExtra};
}
function drawPlate(k,idx){
  const n=cats.length,col=PC[k.c],R=idx%2,B=idx>1,m=R?-1:1,h=UI.hud[idx]||(UI.hud[idx]={hp:k.hp,brk:Array(8).fill(9),gain:Array(8).fill(9),lv:k.lv,lvT:9,kills:0,pw:null,pwT:9}),en=back((UI.playT-.35-idx*.1)/.6,1.3);if(UI.playT<.35+idx*.1)return;
  if(k.hp<h.hp)for(let i=Math.floor(Math.max(0,k.hp));i<Math.ceil(h.hp);i++)h.brk[i]=0;if(k.hp>h.hp)for(let i=Math.floor(h.hp);i<Math.ceil(k.hp);i++)h.gain[i]=0;h.hp=k.hp;if(k.lv!=h.lv){h.lvT=0;h.lv=k.lv}if(k.kills!=h.kills){h.kills=k.kills;nudge("kl"+idx,5)}const pw=k.shield?"shield":k.pw;if(pw!=h.pw){h.pw=pw;h.pwT=0}
  for(let i=0;i<8;i++){h.brk[i]+=UI.dt;h.gain[i]+=UI.dt}h.lvT+=UI.dt;h.pwT+=UI.dt;k.hudK=(k.hudK||0)*Math.exp(-UI.dt*8);
  const x=(R?W-66:66)+m*(en-1)*360+Math.sin(UI.rt*70)*k.hudK*8,y=(B?H-70:62)+Math.cos(UI.rt*61)*k.hudK*5;
  g.save();if(k.down)g.globalAlpha=.75;const L=hudPlateLayout(k),pwid=L.width,px=R?x-pwid:x,own=cats.findIndex(q=>!NET.role||mineCat(q))==idx;nine("panel",px,y-43,pwid,86,1.4);
  const T=q=>x+m*q,al=R?"right":"left";
  txt(col.n,T(60),y-15,20,col.glow,al);
  // demons cut, and the purse on your own plate; each bumps when it grows
  g.fillStyle="#a8743a";g.fillRect(T(224+L.extra)-1,y-27,2,54);g.fillStyle="#14080f";g.fillRect(T(224+L.extra)+m*2-1,y-27,2,54);
  const tally=(ic,n,yy,key,c,sx)=>{const s=1+Math.abs(spr(key,0))*.22;g.save();g.translate(T(242+L.extra),yy);g.scale(s,s);icon(ic,0,0,26,0,sx);g.restore();const w=short(n);txt(w,T(258+L.extra),yy+7,w.length>4?16:19,c,al)};
  tally("katanas",k.kills||0,own?y-15:y,"kl"+idx,"#fff4e0",1);
  if(own){if(h.cn!=null&&SAVE.coins>h.cn)nudge("pc"+idx,5);h.cn=SAVE.coins;tally("coin",SAVE.coins,y+16,"pc"+idx,"#ffe27a",Math.cos(UI.rt*2.2)||.1)}
  for(let i=0;i<L.hearts;i++){const hs=30,hx=T(74+i*32),hy=y+3,low=k.hp<=1&&i==0&&!k.down?1+Math.max(0,Math.sin(UI.rt*9))*.22:1;icon("hollow",hx,hy,hs);if(i<k.hp){const a=clamp(h.gain[i]/.3,0,1),half=k.hp-i<1;if(half){g.save();g.beginPath();g.rect(hx-hs,hy-hs,hs,hs*2);g.clip()}icon("heart",hx,hy,hs*low*(h.gain[i]<.3?back(a,3):1));if(half)g.restore()}
    const b=h.brk[i];if(b<.7){g.save();g.globalAlpha*=1-b/.7;for(const s of[-1,1]){g.save();g.beginPath();g.rect(hx+(s<0?-60:0)+s*b*40,hy-60+b*b*160,60,120);g.clip();icon("heart",hx+s*b*40,hy+b*b*160-b*40,30+b*14,s*b*1.4);g.restore()}g.restore()}}
  const st=k.sta==null?1:k.sta;h.st=h.st==null||st>h.st?st:h.st+(st-h.st)*(1-Math.exp(-UI.dt*3.2));stamBar(T(60),y+18,L.staminaWidth,16,st,h.st,k.tired,m,k.sprint,L.spinCost);
  const rs=1+k.hudK*.15;g.save();g.translate(x,y);g.scale(rs,rs);g.rotate(k.hudK*.2*Math.sin(UI.rt*50));face(k.c,k.cos,0,0,104,col.col,{flash:k.hurt>0&&Math.floor(UI.rt*24)%2,al:k.down?.35:1,dy:Math.sin(UI.rt*2.4+idx)*1.2});g.restore();
  /* the level sits on the portrait like a badge */
  {const f=h.lvT<.8?1-h.lvT/.8:0,s=1+f*.5,top=k.lv>=5;g.save();g.translate(x,y+43);g.scale(s,s);g.fillStyle="#14080f";g.fillRect(-25,-12,50,24);g.fillRect(-27,-10,54,20);g.fillStyle=top?"#ffe27a":"#c08a44";g.fillRect(-23,-10,46,20);g.fillRect(-25,-8,50,16);g.fillStyle=f>0?"#ffd98a":top?"#7a2418":"#2a1626";g.fillRect(-23,-8,46,16);txt("Lv "+k.lv,0,6,16,f>0?"#fff":top?"#fff2b0":"#ffd98a");g.restore()}
  if(k.down&&k.rev>0){g.strokeStyle="#ffd1dc";g.lineWidth=6;g.beginPath();g.arc(x,y,44,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,k.rev/2));g.stroke()}
  // the held power drops in under the plate with its charges
  if(pw){const u=back(h.pwT/.35,2.6),yy=y+(B?-68:70),c0=PW[pw];g.save();g.translate(T(84),yy);g.scale(u,u);glow(0,0,44,c0.col,.5+.2*Math.sin(UI.rt*7));icon(pw,0,0,42,Math.sin(UI.rt*3)*.1);g.restore();
    if(!k.shield)for(let i=0;i<c0.ch;i++){const on=i<k.pwc,yy2=yy-8;g.fillStyle="#14080f";g.fillRect(T(112+i*11)-(R?9:0)-1,yy2-1,11,18);g.fillStyle=on?c0.col:"#4a3a44";g.fillRect(T(112+i*11)-(R?9:0)+1,yy2+1,7,14)}else txt("Shield",T(112),yy+6,16,"#bfe0ff",al)}
  g.restore()}
function drawHUD(){
  cats.forEach(drawPlate);
  const left=dogs.length+spawnQ;if(wave!=UI.wv){UI.wv=wave;UI.waveMax=Math.max(1,left);nudge("wv",9)}UI.waveMax=Math.max(UI.waveMax,left);
  const dn=back((UI.playT-.2)/.6,1.3),y=(dn-1)*150+(TOUCH.tall?108:0);if(wave>0){g.save();g.translate(W/2,y+Math.abs(spr("wv",0))*3);const v=spr("wp",left?1-left/UI.waveMax:1,90,16,0);
    nine("panel",-128,6,256,66,1.4);txt("Wave "+wave,0,35,25,"#ffd98a");meter(-104,42,208,20,v,"#ff5a3a",null,1.1);const ox=-96+192*clamp(v,0,1);icon("katanas",ox,51,36+Math.abs(spr("om",0))*4,Math.sin(UI.rt*5)*.12);
    if(kills!=UI.kl){UI.kl=kills;nudge("om",8);nudge("sc",4)}
    const s=1+spr("sc",0)*.08;g.save();g.translate(0,98);g.scale(s,s);icon("trophy",-112,-7,26);txt(String(Math.round(shownScore)).padStart(6,"0"),-46,0,20,"#fff4e0");g.restore();
    if(runCoins!=UI.rc){if(runCoins>(UI.rc||0))nudge("cn",6);UI.rc=runCoins}{const s=1+Math.abs(spr("cn",0))*.12;g.save();g.translate(52,98);g.scale(s,s);icon("coin",0,-7,26,0,Math.cos(UI.rt*2.6)||.1);txt(String(runCoins),20,0,20,"#ffe27a","left");g.restore()}
    if(chrono>0){icon("time",0,134,42,Math.sin(UI.rt*8)*.08);meter(-70,158,140,14,chrono/5,"#8fb4ff",null,.8)}g.restore()}
  const bs=dogs.find(d=>d.type=="boss"),bu=spr("bb",bs?1:0,120,17,0);if(bs){UI.bh=bs.hp/bs.max;UI.trailBoss+=(UI.bh-UI.trailBoss)*(1-Math.exp(-UI.dt*2.2));if(UI.trailBoss<UI.bh)UI.trailBoss=UI.bh}else if(bu<.02)UI.trailBoss=1;
  if(bu>.02){const w=560,yy=H-58+(1-bu)*110,j=bs&&bs.flash>0?rnd(-4,4):0;meter(W/2-w/2+j,yy,w,34,bs?UI.bh:0,"#ff2f3f",UI.trailBoss,2);icon("oni",W/2-w/2+4+j,yy+16,72,Math.sin(UI.rt*3)*.06);txt("Oni Warlord",W/2,yy-6,21,"#ffb0a0")}}
/* wave title: a lacquer band shoots across, the words land one letter at a time, then it splits */
function drawBanner(){if(!banner)return;const t=banner.m-banner.t,o=in3(1-clamp(banner.t/.35,0,1)),b=out3(t/.28),boss=wave%5==0,y=H/2-70;
  g.save();g.globalAlpha=1-o*.6;g.translate(W/2,y);g.rotate(-.035);const h=118*back(t/.32,2)*(1-o);if(h>8){g.fillStyle="#0a0610b0";g.fillRect(-W,-h*.72,W*2,h*1.44);nine("btn",-W*.62-W*.7*(1-b)+o*W,-h/2,W*1.24,h,4)}g.restore();
  g.save();g.globalAlpha=1-o;letters(banner.s,W/2+o*120,y+34,122,t-.16,{gap:.05,from:-140,side:"#3a0a10",bob:1.5});g.restore();
  for(const s of[-1,1]){const u=back((t-.25)/.4,2.2);if(t>.25)icon("katanas",W/2+s*(360+(1-u)*500+o*400),y-4,boss?150:112,s*(1-u)*1.5+Math.sin(UI.rt*4)*.05,s)}
  const u=out3((t-.55)/.35);if(t>.55){g.save();g.globalAlpha=u*(1-o);txt(banner.sub,W/2+(1-u)*140-o*140,y+94,27,boss?"#ffb0a0":"#fff4e0");g.restore()}}
function drawCallout(c){const t=c.m-c.t,b=out3(t/.22),o=in3(1-clamp(c.t/.3,0,1)),y=196+(TOUCH.qy||0)+c.o*92;g.save();g.globalAlpha=(1-o)*b;g.translate(W/2-(1-b)*420+o*260,y);g.transform(1,0,-.2,1,0,0);
  g.font="58px "+BODY;const w=g.measureText(c.s).width+90;g.fillStyle="#0a0610a8";g.fillRect(-w/2,-34,w,56);g.fillStyle=c.col;g.fillRect(-w/2*b,22,w*b,4);g.fillRect(-w/2*b,-38,w*b,4);big(c.s,0,14,58,{flat:c.col,side:"#14080f",flash:clamp(1-t*4,0,1)});if(TOUCH.tall){g.font=23*BZ+"px "+BODY;const L=stWrap(c.sub||"",W-90);L.forEach((l,i)=>txt(l,0,52+i*28,23,"#fff4e0"))}else txt(c.sub,0,-46,20,"#fff4e0");g.restore()}
/* the pause panel has room for the way out, unless a friend is only visiting the room */
const pauseQ=()=>STORY.on||NET.role!="client";/* a joined player cannot end the fight */
/* THE PAUSE PANEL is laid out here, once. Every setting asks pauseRow for its place, so a new line only needs adding to this list
   and the panel grows to fit. The bottom never passes 512, which leaves room for the two rows of controls and the room button. */
const PSETS=["shake","music","hints","mode","full"],/* a phone has real buttons for these (assist.js) */pauseSets=()=>TOUCH.on?[]:PSETS.filter(n=>n=="mode"?STORY.on:n=="full"?fsHas():true);
function pauseLay(){const n=pauseSets().length,q=pauseQ()?46:0,h=158+q+54+(n-1)*36+46,top=64+Math.max(0,448-h)/2;return{top,h,go:top+158,quit:top+158+q,set:top+158+q+54}}
const pauseRow=n=>({x:W/2,y:pauseLay().set+pauseSets().indexOf(n)*36});
/* one setting: its key, its name and its value, each in a column of its own */
function pauseLine(n,key,label,val){if(!pauseSets().includes(n))return;const q=pauseRow(n),y=q.y+(1-back(UI.pauseT/.38,1.5))*-520,x=key?-98:-150;if(key)hintRow(key,q.x-154,y,18);txt(label,q.x+x,y+7,20,"#fff4e0","left");txt(val,q.x+190,y+7,20,"#ffd98a","right")}
const pauseHit=(n,x,y)=>{if(!pauseSets().includes(n))return false;const q=pauseRow(n);return Math.abs(x-q.x)<205&&Math.abs(y-q.y)<18};
function drawPause(){const t=UI.pauseT,e=back(t/.38,1.5),P=pauseLay(),n=pads().length;g.fillStyle="rgba(10,6,16,"+.66*clamp(t*5,0,1)+")";g.fillRect(0,0,W,H);g.save();g.translate(W/2,P.top+(1-e)*-520);g.rotate((1-e)*.12);nine("panel",-250,0,500,P.h,3);icon("katanas",0,0,112,Math.sin(UI.rt*1.4)*.06);letters("Paused",0,112,80,t-.12,{bob:2,from:-60});
  hintRow((n?pb("bk"):TOUCH.on?"Tap Resume to keep fighting":"[P]")+(TOUCH.on&&!n?"":"  Keep fighting"),0,P.go-P.top,24);if(pauseQ())hintRow((n?pb("h")+"  ":TOUCH.on?"":"[Esc]  ")+quitLabel(),0,P.quit-P.top,22);
  if(!TOUCH.on){g.fillStyle="#a8743a66";g.fillRect(-190,P.set-P.top-28,380,2)}g.restore();
  pauseLine("shake",TOUCH.on?"":"[C]","Less shake and flash",calm?"on":"off");
  if(!TOUCH.on){const q=mySlots()[0],k=devKind(STORY.on?STORY.dev:q?q.dev:"kb0");keyRows(k).forEach((s,j)=>hintRow(s,W/2,556+(1-e)*160+j*44,19))}}
let drawOver=()=>{};/* over.js */
/* while the sheets come in */
function drawLoading(){const p=loadPart();g.fillStyle="#0a0610";g.fillRect(0,0,W,H);txt("Sharpening the katanas",W/2,H/2-26,28,"#ffd98a");g.fillStyle="#3a1a20";g.fillRect(W/2-200,H/2,400,14);g.fillStyle="#ffb040";g.fillRect(W/2-200,H/2,400*p,14)}
