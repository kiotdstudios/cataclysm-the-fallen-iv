"use strict";
/* Game over: the last cat finishes its fall, the title lands, then the results and three choices.
   Nothing can be picked until the results are up and the players have stopped mashing Attack. */
const OV={on:false,t:0,sel:0,quiet:0,armed:false,nb:false,thud:false,pop:9},OVSHOW=1.9,OVREADY=2.9;
{const s=document.createElement("style");s.textContent="body.ending #pad>*{display:none!important}";document.head.append(s)}
function overBegin(){Object.assign(OV,{on:true,t:0,sel:0,quiet:0,armed:false,thud:false,pop:9});UI.overT=0;banner=null;callouts=[];TOUCH.t=TOUCH.a=TOUCH.h=TOUCH.run=false;TOUCH.x=TOUCH.y=0;
  OV.nb=score>0&&score>best;if(OV.nb){best=score;try{localStorage.setItem("bcw_best",score)}catch(e){}}
  const f=()=>SFX.defeat();if(NET.dep!=null){NET.dep++;try{f()}finally{NET.dep--}/* every screen plays its own, so the host does not send it round */}else f()}
const overWait=()=>NET.role=="client";
const OVB=[["Fight again",()=>newGame()],["Choose cats",()=>toMenu()],["Shop",()=>shopToggle(true)],["Main menu",()=>{toMenu();goHome()}]];
const overList=()=>overWait()?OVB.slice(2,3):NET.role?OVB.slice(0,3):OVB;
function overGo(i){if(!OV.armed)return;const b=overList()[i];if(!b)return;OV.sel=i;OV.pop=0;tone(700,.08,"triangle",.05,240);b[1]()}
function overMove(d){const n=overList().length;OV.sel=(OV.sel+d+n)%n;tone(620,.05,"triangle",.04)}
/* Enter, Space or the controller's Start button */
function overEnter(){if(OV.t>OVREADY){OV.armed=true;overGo(OV.sel)}}
/* one step per frame, before the world is drawn */
function overTick(dt){
  if(state!="over"){if(OV.on){OV.on=false;document.body.classList.remove("ending")}return}
  if(!OV.on)overBegin();document.body.classList.add("ending");OV.t+=dt;OV.pop+=dt;
  if(!overWait())for(const k of cats)if(k.down)k.dnT=(k.dnT||0)+dt*.75;
  if(!OV.thud&&cats.every(k=>(k.dnT||0)>=FALL)){OV.thud=true;addShake(10);tone(70,.3,"sine",.12,-30)}
  if(!calm)zoom=Math.max(zoom,.2*out3(OV.t/1.4));
  const open=shopOn(),L=overWait()?Object.values(NET.loc||{}):allDevs().map(d=>[d,readDev(d)]).filter(q=>!isNet(q[0])).map(q=>q[1]);
  if(open){if(!overWait())shopInput(L);return}
  OV.quiet=L.some(o=>o.t||o.a||o.h||o.ok)?0:OV.quiet+dt;if(!OV.armed){if(OV.t>OVREADY&&OV.quiet>.45){OV.armed=true;tone(520,.09,"triangle",.05,200)}for(const o of L)if(o.sp)overEnter();return}
  for(const o of L){if(o.nxp)overMove(o.nxp);if(o.okp||o.sp){overGo(OV.sel);return}}}
/* what the coins are heading for */
function overGoal(){const z=Object.values(GOODS).flat().filter(z=>!bought(z)).sort((a,b)=>a.cost-b.cost)[0];return z&&{n:z.n,c:z.cost,ok:SAVE.coins>=z.cost,p:clamp(SAVE.coins/z.cost,0,1)}}
drawOver=()=>{const t=OV.t,s=out3((t-OVSHOW+.5)/.5),X=W/2;
  {const v=g.createRadialGradient(X,H/2,120,X,H/2,820);v.addColorStop(0,"rgba(40,4,14,"+.25*clamp(t,0,1)+")");v.addColorStop(1,"rgba(10,2,8,"+.95*clamp(t*1.4,0,1)+")");g.fillStyle=v;g.fillRect(0,0,W,H);g.fillStyle="rgba(14,5,14,"+.62*s+")";g.fillRect(0,0,W,H)}
  const w=out3((t-.45)/.3)*(1-s);if(w>0){g.fillStyle="rgba(10,4,12,"+.72*w+")";g.fillRect(0,H/2-96,W,176);g.fillStyle="#e8483f";g.fillRect(X-W/2*w,H/2-96,W*w,4);g.fillRect(X-W/2*w,H/2+76,W*w,4)}
  g.save();g.translate(X,lerp(H/2+26,104,s));const z=lerp(1,.62,s);g.scale(z,z);letters("The dojo has fallen",0,0,116,t-.5,{side:"#3a0a10",a:"#ffe0dc",b:"#ff8f8a",c:"#e8483f",e:"#ffb09a",from:-160,gap:.03});g.restore();
  if(t<OVSHOW)return;
  const e=back((t-OVSHOW)/.5,1.2),T=t-OVSHOW,cu=(a,v)=>Math.round(v*out3((T-a)/.7));
  g.save();g.translate(X,350+(1-e)*620);nine("panel",-400,-206,800,412,3);
  [["oni","Wave",wave],["trophy","Score",score],["katanas","Demons cut",kills],["fire","Damage",HIT.all],["bomb","Critical hits",HIT.allC],["coin","Coins found",runCoins]].forEach((r,i)=>{const a=.3+i*.12;if(T<a)return;const u=back((T-a)/.35,1.8);g.save();g.translate((i-2.5)*126,-118);g.scale(u,u);icon(r[0],0,-22,64,Math.sin(UI.rt*2+i)*.06);txt(String(cu(a,r[2])),0,48,40,"#fff4e0");txt(r[1],0,76,19,"#ffd98a");g.restore()});
  const n=cats.length;cats.forEach((k,i)=>{const u=out3((T-.8-i*.1)/.3),x=(i-(n-1)/2)*160;if(u<=0)return;g.save();g.globalAlpha=u;g.translate(x,40+(1-u)*30);face(k.c,k.cos,0,-6,92,PC[k.c].col);txt(PC[k.c].n+"  "+k.kills+(k.kills==1?" cut":" cuts"),0,62,20,PC[k.c].glow);g.restore()});
  const q=overGoal();if(q&&T>1){g.save();g.globalAlpha=out3((T-1)/.3);txt(q.ok?"You can unlock "+q.n+" in the shop":"Next unlock: "+q.n,-330,146,20,q.ok?"#9fe8a0":"#ffd98a","left");txt(SAVE.coins+" / "+q.c,330,146,20,"#ffe27a","right");meter(-336,156,672,24,q.p*out3((T-1)/.8),q.ok?"#6fd46a":"#ffb040");g.restore()}
  if(OV.nb&&T>1.1){const u=clamp((T-1.1)/.2,0,1),m=lerp(3,1,in3(u));g.save();g.translate(404,-206);g.rotate(.16);g.scale(m,m);g.globalAlpha=u;glow(0,0,110,"#ffd24a",.5);icon("trophy",0,-8,96);txt("New best",0,52,25,"#fff6a0");g.restore()}
  else if(!OV.nb&&best>0&&T>1.1)txt("Best score  "+best,0,-222,20,"#e8d6c0");
  g.restore();
  SHOP.hits=[];const L=overList(),bw=250,gp=22,x0=X-(L.length*(bw+gp)-gp)/2+bw/2;
  L.forEach((b,i)=>{const u=back((T-.6-i*.08)/.35,1.6);if(T<.6+i*.08)return;const on=OV.armed&&i==OV.sel,x=x0+i*(bw+gp),y=622,m=u*(on?1.05+Math.sin(UI.rt*5)*.015:1);
    if(on)glow(x,y,170,"#ffd24a",.35);g.save();g.translate(x,y);g.scale(m,m);g.globalAlpha=OV.armed?1:.5;nine("btn",-bw/2,-32,bw,64,3);
    if(b[0]=="Shop"){const s=String(SAVE.coins);txt("Shop",-46,10,26,on?"#fff6da":"#e8d6c0");txt(s,96,9,22,"#ffe27a","right");g.font=22*BZ+"px "+BODY;icon("coin",80-g.measureText(s).width,0,28)}else txt(b[0],0,10,26,on?"#fff6da":"#e8d6c0");
    g.restore();if(OV.armed)inBox(x-bw/2,y-32,bw,64,()=>overGo(i))});
  if(T>1&&OV.armed){const d=slots.find(q=>q.dev&&!isNet(q.dev)),k=d&&devKind(d.dev);if(overWait())txt("Waiting for the host to start the next fight",X,690,20,"#e8d6c0");else if(TOUCH.on)txt("Tap to choose",X,690,19,"#e8d6c0");else hintRow(k=="pad"?"[Stick]  Choose      "+pb("ok")+"  Confirm":k=="kb1"?"[\u2190] [\u2192]  Choose      [/]  Confirm":"[A] [D]  Choose      [F]  Confirm",X,686,19)}};
/* a tap counts as mashing until the buttons wake up; the mouse can point at a button */
addEventListener("pointerdown",()=>{if(!OV.armed)OV.quiet=0},true);
addEventListener("pointermove",e=>{if(state!="over"||!OV.armed||SHOP.open)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,i=SHOP.hits.findIndex(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h);if(i>=0)OV.sel=i});
