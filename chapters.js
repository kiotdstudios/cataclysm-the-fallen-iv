"use strict";
/* THE END OF CHAPTER ONE, and the page of chapters in the story menu.
   With Iron Maw's key the gate really opens: its bars are lifted out of the painting (pass.webp) once and slide up into the arch. Mochi walks out, they talk, and the chapter closes on its title card.
   To add a chapter: give it a line in CHAPTERS and let choose() in story_menu.js open it. */
const CHAPTERS=[{n:"The Night the Light Went Out",c:2},{n:"Find Biscuit",c:1},{n:"Find Cloud",c:3},{n:"Face No Name",c:-1}],ORD=["One","Two","Three","Four"];
const chDone=i=>SAVE.chap>i||!!(svGet()&&svGet().flags["ch"+(i+1)]);
const chOpen=i=>i==0||(i==1||i==2)&&chDone(i-1);
/* ---------- the gate, in pixels of the painting ---------- */
const GATE={x:1518,y:44,w:70,h:100,lift:60,P:[[1526,112],[1526,52],[1533,47],[1546,46],[1556,50],[1566,55],[1576,62],[1583,74],[1585,82],[1585,142],[1570,136]],bars:null,hole:null,mo:null};
const gateFoot=x=>112+(x-1529)*.41;
function gateCut(){if(GATE.bars)return true;const im=STORY.img.pass;if(!im||!im.complete||!im.naturalWidth)return false;const{x:X,y:Y,w,h,P}=GATE,[a,b]=mkc(w,h),[c,d]=mkc(w,h);b.drawImage(im,-X,-Y);const I=b.getImageData(0,0,w,h),J=d.createImageData(w,h),p=I.data,q=J.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,u=x+X,v=y+Y,f=gateFoot(u),L=p[o]*.3+p[o+1]*.59+p[o+2]*.11;let bar=0;
    if(u>=1527&&u<1585&&inPoly(P,u+.5,v+.5)){if(v<f){bar=L>31;const k=f-v,z=k<4?[44,40,42]:k<8?[34,32,37]:k<13?[25,26,33]:[17,19,28];q[o]=z[0];q[o+1]=z[1];q[o+2]=z[2];q[o+3]=255}
      else if(p[o+2]>p[o]+2&&v<f+8){bar=1;q[o]=62;q[o+1]=57;q[o+2]=59;q[o+3]=255}}
    if(!bar)p[o+3]=0}
  b.putImageData(I,0,0);d.putImageData(J,0,0);GATE.bars=a;GATE.hole=c;return true}
const gatePath=low=>{g.beginPath();GATE.P.forEach((p,i)=>i?g.lineTo(SX+p[0]*2,SY+p[1]*2):g.moveTo(SX+p[0]*2,SY+p[1]*2));g.closePath();if(low){g.moveTo(SX+2900,SY+gateFoot(1450)*2);g.lineTo(SX+3240,SY+gateFoot(1620)*2);g.lineTo(SX+3240,SY+620);g.lineTo(SX+2900,SY+620);g.closePath()}};
function drawGate(){const o=ENDG.open;if(o<=0||!gateCut())return;const{x,y,w,h,lift}=GATE;g.save();gatePath();g.clip();g.imageSmoothingEnabled=false;g.drawImage(GATE.hole,SX+x*2,SY+y*2,w*2,h*2);
  if(ENDG.eyes>0){const b=ENDG.eyes%1.5>1.36?.15:1,a=clamp(ENDG.eyes*2.5,0,1);for(const s of[-8,8]){glow(SX+3112+s,SY+196,15,"#ffb24a",.5*a);g.globalAlpha=a;g.fillStyle="#ffd98a";g.fillRect(SX+3109+s,SY+196-4*b,6,8*b);g.fillStyle="#20120a";g.fillRect(SX+3111+s,SY+196-3*b,2,6*b);g.globalAlpha=1}}
  g.drawImage(GATE.bars,SX+x*2,SY+(y-lift*o)*2,w*2,h*2);g.restore()}
/* ---------- the scene ---------- */
const ENDG={on:false,st:0,t:0,open:0,eyes:0,notch:0,m:null};
const MOP=[[3112,238],[3104,282],[3086,330]];
function chGate(){const k=cats[0];STORY.near=null;stAuto([[k.x-SX,k.y-SY],[2960,346]],()=>{STORY.mode="scene";Object.assign(ENDG,{on:true,st:0,t:0,open:0,eyes:0,notch:0,m:null})})}
const mochiAt=(x,y)=>({x,y,i:1,go:false,hop:0,fx:-.7,fy:.7,dark:0});
function scStep(dt){const k=cats[0],m=ENDG.m;ENDG.t+=dt;const t=ENDG.t;STORY.near=null;k.inv=1;k.vx=k.vy=0;k.fx=.8;k.fy=-.45;if(m&&ENDG.st>=3){k.fx=1;k.fy=-.1}
  if(!STORY.talk&&!STORY.card)STORY.look={x:SX+3040,y:SY+262,z:1.75};else STORY.look={x:SX+3040,y:SY+306,z:1.75};
  if(ENDG.st==0){/* up it goes, a notch at a time */const u=clamp((t-.7)/3,0,1),n=Math.min(9,Math.floor(u*9)),f=clamp((u*9-n)*2.4,0,1);ENDG.open=Math.min(1,(n+f*f*(3-2*f))/9);
    if(u>0&&n>=ENDG.notch&&n<9){ENDG.notch=n+1;addShake(3.2);tone(84+n*5,.16,"square",.06,-24);noise(.14,.07,900);tone(1500,.04,"square",.012,-300);for(let i=0;i<9;i++)P({x:SX+rnd(3052,3170),y:SY+rnd(96,130),vx:rnd(-16,16),vy:rnd(0,40),grav:360,life:rnd(.5,.9),size:pick([3,4,5]),col:pick(["#cfe0f2","#8fa8c8","#5b6070"]),shape:"q"})}
    if(u>=1&&ENDG.notch<20){ENDG.notch=20;addShake(9);tone(52,.5,"sine",.14,-18);noise(.3,.09,300);for(let i=0;i<22;i++)P({x:SX+rnd(3048,3176),y:SY+rnd(232,282),vx:rnd(-90,90),vy:rnd(-60,-10),life:rnd(.5,1.1),size:rnd(4,9),col:pick(["#8d8a90","#b9c6d8"]),drag:.94})}
    if(t>4.7){ENDG.st=1;ENDG.t=0}}
  else if(ENDG.st==1){ENDG.eyes+=dt;if(ENDG.eyes>1.7&&!STORY.talk&&!ENDG.asked){ENDG.asked=1;say("reunion0",()=>{ENDG.st=2;ENDG.t=0;ENDG.asked=0;ENDG.m=mochiAt(...MOP[0]);ENDG.m.go=true;ENDG.m.dark=1})}}
  else if(ENDG.st==2){ENDG.eyes=Math.max(0,ENDG.eyes-dt*6);if(m.go){const p=MOP[m.i],dx=p[0]-m.x,dy=p[1]-m.y,q=Math.hypot(dx,dy),v=62*dt;m.fx=dx/(q||1);m.fy=dy/(q||1);m.dark=clamp(1-(m.y-238)/56,0,1);ENDG.pw=(ENDG.pw||0)-dt;if(ENDG.pw<=0){ENDG.pw=.26;noise(.04,.02,1300)}if(q<=v){[m.x,m.y]=p;if(++m.i>=MOP.length){m.go=false;m.fx=-1;m.fy=.35;m.dark=0;ENDG.t=0;hopMo()}}else{m.x+=dx/q*v;m.y+=dy/q*v}}
    else if(ENDG.t>.8){ENDG.st=3;say("reunion",()=>{ENDG.st=4;ENDG.t=0;hopMo();chSave()})}}
  else if(ENDG.st==4){if(t>1.5&&!STORY.card){STORY.card={t:0};[392,494,587,784].forEach((f,i)=>setTimeout(()=>{tone(f,.5,"triangle",.06);tone(f/2,.5,"sine",.05)},500+i*150))}}
  if(m)m.hop=Math.max(0,m.hop-dt*2.2)}
function hopMo(){const m=ENDG.m;m.hop=1;tone(620,.12,"triangle",.05,260);for(let i=0;i<12;i++)P({x:SX+m.x+rnd(-14,14),y:SY+m.y-40,vx:rnd(-70,70),vy:rnd(-150,-50),grav:120,life:rnd(.5,1),size:rnd(4,7),col:pick(["#ffb070","#ffd98a","#ff9fc0"]),glow:true,shape:"star"})}
/* the chapter counts from here on, also if the page is closed on the title card. It stays complete when a new story is started */
function chSave(){STORY.flags.ch1=1;SAVE.chap=Math.max(1,SAVE.chap||0);ENDG.fresh=1;keep(true);svWrite(true)}
stStep=(f=>dt=>{const S=STORY.mode=="scene";if(S&&!STORY.talk&&!STORY.card)stIn.okp=false;if(STORY.room=="pass"&&STORY.flags.ch1&&!S&&ENDG.open<1){ENDG.open=1;ENDG.eyes=0;if(!ENDG.m)ENDG.m=mochiAt(3086,330)}SPOTS.pass[0].name=STORY.flags.ch1?"Inspect the open gate":"Open the iron gate";
  f(dt);if(S&&STORY.mode=="scene"&&STORY.on)scStep(dt);STORY.seen.delete("mochi1")})(stStep);
stRoom=(f=>(r,at)=>{Object.assign(ENDG,{on:false,st:0,t:0,open:0,eyes:0,m:null,asked:0});if(r=="pass"&&STORY.flags.ch1){ENDG.open=1;ENDG.m=mochiAt(3086,330)}f(r,at)})(stRoom);
CAST.pass=()=>STORY.flags.ch1?[N("mochi",3086,330,"mochi1")]:[];
/* Mochi was a prisoner, so he has no sword here: mochi_free.webp is his own walk (12 frames of 88x79) and his smiling stand (12 of 83x69), facing down-right, with the blade lifted off */
const MOF=new Image();MOF.src="assets/story/mochi_free.webp";const MOH=[2,3,4,5,6,5,4,3];
function drawMochi(){const m=ENDG.m,A=AN.orange,S=A&&(m&&m.go?A.run:A.idle);if(!m||!S||!MOF.naturalWidth)return;const x=SX+m.x,y=SY+m.y,h=Math.sin(m.hop*Math.PI)*22,z=1.7*S.k,fr=m.go?Math.floor(time*13)%12:MOH[Math.floor(time*7)%8];g.save();if(m.go||m.y<262){gatePath(true);g.clip()}
  if(m.dark<.5)shadow(x,y+3,24,.4*(1-m.dark*2));if(m.dark>0)tintNow=["#11131c",m.dark];g.translate(x,y-h);g.scale(-1,1);(tintNow?stained:(...a)=>g.drawImage(...a))(MOF,fr*S.w,m.go?0:79,S.w,S.h,S.ox*z,S.oy*z+7.88*1.7,S.w*z,S.h*z);tintNow=null;g.restore()}
stProps=(f=>()=>{f();if(STORY.room!="pass")return;const q=(y,f)=>({t:"story",r:-1e4,x:-9999,y,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f});const mo=q(0,drawMochi);Object.defineProperty(mo,"y",{get:()=>SY+(ENDG.m?ENDG.m.y:0),set(){}});props.push(q(SY+226,drawGate),mo)})(stProps);
/* ---------- Iron Maw's key ---------- */
/* It flies out with the rest of what he drops, never fades, and slides to Shadow when he comes near. Without it the gate stays shut.
   Leave it lying, or load a save from before there was a key, and it waits in the middle of the yard. */
PW.ikey={col:"#ff9a4a",n:"IRON KEY",ch:0};
const keyDrop=()=>drops.find(p=>p.t=="ikey"&&p.life>0),chKey=()=>{const p=STORY.flags.ironkey?null:keyDrop();return p&&[p.x-SX,p.y-SY]};
const mkKey=(x,y)=>({x,y,t:"ikey",life:1e6,bob:0});
dropCoins=(f=>(d,by)=>{f(d,by);if(STORY.on&&d.type=="maw"&&!STORY.flags.ironkey)drops.push(mkKey(d.x,d.y))})(dropCoins);
collect=(f=>(k,p)=>{if(p.t!="ikey")return f(k,p);const F=STORY.flags;F.ironkey=1;SFX.pick();SFX.perfect();tone(196,.5,"triangle",.07,8);tone(1480,.35,"triangle",.04,-20);ring(p.x,p.y,130,"#ff9a4a",.6,7);pulse(k.x,k.y,340,"#ff9a4a",.4);burst(p.x,p.y-10,"#ffc070",24,240,{glow:true,life:.7});
  callouts.push({s:"IRON KEY",sub:"The gate will open now",col:"#ffb060",t:2.4,m:2.4,o:Math.min(2,callouts.length)});svWrite()})(collect);
update=(f=>dt=>{f(dt);if(!STORY.on||STORY.room!="pass"||state!="play")return;const F=STORY.flags,k=cats[0];if(!F.amb_maw||F.ironkey||F.ch1||!k)return;let p=keyDrop();if(!p)drops.push(p=mkKey(SX+2640,SY+440));p.life=1e6;
  if(!(p.hold>0)&&!paused&&STORY.mode=="play"&&!k.down){const q=dist(p,k);if(q<100&&q>1){const v=Math.min(q,(120+(100-q)*4)*dt);p.x+=(k.x-p.x)/q*v;p.y+=(k.y-p.y)/q*v}}})(update);
/* the last battle again, from the saved story: he is back in his yard, and the chapter stays complete */
const canRematch=()=>{const s=svGet();return !!(s&&(s.flags.amb_maw||s.flags.ch1||SAVE.chap>=1&&s.flags.whole))};
function rematch(dev){if(!continueStory(dev))return false;delete STORY.flags.amb_maw;delete STORY.flags.ch1;delete STORY.flags.ironkey;STORY.fade=1;stRoom("pass",[1800,430]);const k=cats[0];k.lv=3;k.hp=k.mhp;k.fx=1;k.fy=0;k.inv=1.5;STORY.place={n:"The Iron Gate",t:0};SV.last="";return true}
/* in the scene there is only the picture: black bars, and the words when somebody speaks */
drawHUD=(f=>()=>{if(!STORY.on||STORY.mode!="scene"||STORY.talk||STORY.card)return f();const h=46*clamp(ENDG.st==0?ENDG.t*3:1,0,1);g.fillStyle="#05060f";g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)})(drawHUD);
/* ---------- the title card ---------- */
function chCard(t){if(TOUCH.tall){const w=W,h=H,s=W/1280;g.fillStyle="rgba(6,4,14,"+clamp(t*1.4,0,1)*.93+")";g.fillRect(0,0,W,H);g.save();g.translate(0,(h-720*s)/2);g.scale(s,s);W=1280;H=720;try{chCard0(t)}finally{W=w;H=h;g.restore()}return}chCard0(t)}
function chCard0(t){const C=STORY.card.ch||0,o=clamp(t*1.4,0,1),al=(a,v=2.5)=>clamp((t-a)*v,0,1);g.fillStyle="rgba(6,4,14,"+o*.93+")";g.fillRect(0,0,W,H);glow(W/2,300,430,"#b57cff",.2*o);
  g.save();g.globalAlpha=al(.5);txt("CHAPTER "+ORD[C].toUpperCase(),W/2,176,30,"#ffd98a");const w=300*out3(al(.5,1.6));g.fillStyle="#b57cff";g.fillRect(W/2-w,196,w*2,3);g.restore();
  letters(CHAPTERS[C].n,W/2,270,68,t-.8,{gap:.025,side:"#2a0a3a",a:"#f4eaff",b:"#c9a0ff",c:"#9a6ae0",e:"#e0ccff"});
  const s=clamp((t-2)/.18,0,1);if(s>0){g.save();g.translate(W/2,352);g.scale(lerp(2.4,1,in3(s)),lerp(2.4,1,in3(s)));g.globalAlpha=s;g.rotate(-.03);big("COMPLETE",0,0,62,{});g.restore();if(!STORY.card.hit){STORY.card.hit=1;tone(70,.35,"sine",.13,-30);noise(.12,.06,500)}}
  /* who is back, and who is still out there */
  [2,0,1,3].forEach((c,i)=>{const a=al(2.3+i*.14);if(a<=0)return;const x=W/2+(i-1.5)*128,free=i<2+C;g.save();g.globalAlpha=a;chFace(c,x,452,free?96:84,free);txt(PC[c].n,x,524,18,free?PC[c].glow:"#7a7290");g.restore()});
  g.save();g.globalAlpha=al(2.9);txt(["Mochi is free. Biscuit and Cloud are still out there.","Biscuit is free. Only Cloud is still out there.","All four are free. Only No Name is left."][C],W/2,572,22,"#e8d6c0");if(!SV.off)txt("Your progress is saved.",W/2,602,17,"#a99cc4");g.restore();
  if(t>3){g.save();g.globalAlpha=al(3);hintRow(stKey()+"  Continue",W/2,656,24);g.restore()}}
/* a cat's face in its ring; one who is still missing is only an outline */
function chFace(c,x,y,d,lit){if(lit)return face(c,0,x,y,d,PC[c].col);ringArt(x,y,d);const S=catSh(c,0);g.save();g.beginPath();g.arc(x,y,d*.36,0,TAU);g.clip();g.fillStyle="#1a1526";g.fillRect(x-d,y-d,d*2,d*2);tintNow=["#4a3f68",1];sprite(S,x,y+d*.5,0,1,0,d/86);tintNow=null;g.restore()}
/* off the card and onto the page of chapters, where the first one gets its stamp */
endStory=(f=>()=>{const c=STORY.card,n=c&&c.ch||0;f();ENDG.on=false;if(c){STORY.chap=n;ENDG.stCh=n;STORY.chapAt=STORY.subAt=UI.rt;STORY.pick=0;ENDG.stamp=UI.rt+.7}})(endStory);
/* ---------- the page of chapters ---------- */
function chLock(x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineWidth=5;g.strokeStyle="#0a0610";g.beginPath();g.arc(0,-8,9,Math.PI,0);g.stroke();g.lineWidth=3;g.strokeStyle="#b9a88f";g.stroke();g.fillStyle="#0a0610";g.fillRect(-14,-10,28,22);g.fillStyle="#d8a94a";g.fillRect(-12,-8,24,18);g.fillStyle="#7a5520";g.fillRect(-12,6,24,4);g.fillStyle="#20120a";g.fillRect(-2,-3,4,8);g.restore()}
function chPage(live,go){const e=UI.rt-STORY.chapAt,CW=272,CH=372,y0=352,sv=svGet(),svIn=sv&&(sv.flags.timber&&REST[sv.at].room=="timber"?1:0);if(chDone(0))c2Load();if(chDone(1))c3Load();g.fillStyle="rgba(8,4,14,"+.95*clamp(e*5,0,1)+")";g.fillRect(0,0,W,H);big("Story Mode",W/2,96,56,{});txt("Choose a chapter",W/2,134,20,"#ffd98a");
  if(live&&TOUCH.on)inBox(0,0,W,150,()=>{STORY.chap=null});
  CHAPTERS.forEach((c,i)=>{const u=back(clamp((e-i*.06)/.35,0,1),1.2);if(e<i*.06)return;const on=STORY.chap==i,open=chOpen(i),dn=chDone(i),sh=on&&!open&&UI.rt-(STORY.no||-9)<.35?Math.sin(UI.rt*70)*7:0,x=W/2+(i-1.5)*296+sh,s=spr("ch"+i,on?1.04:.96);
    g.save();g.translate(x,y0+(1-u)*300+spr("cl"+i,on?-10:0));g.scale(s,s);g.globalAlpha=on?1:open?.85:.7;if(on)glow(0,0,220,open?"#b57cff":"#5a5078",.3);nine("panel",-CW/2,-CH/2,CW,CH,2);
    /* its picture */
    const px=-CW/2+20,py=-CH/2+20,pw=CW-40,ph=164,im=STORY.img[["village_scene","timber","divide","pass"][i]];g.save();g.beginPath();g.rect(px,py,pw,ph);g.clip();g.fillStyle="#120d1c";g.fillRect(px,py,pw,ph);
    if(open&&im&&im.complete&&im.naturalWidth){g.imageSmoothingEnabled=false;const cx=i==2?1600:i?1135:im.naturalWidth*.5,cy=i==2?600:i?500:im.naturalHeight*.34;g.drawImage(im,cx-110,cy-78,pw,ph,px,py,pw,ph);g.fillStyle="rgba(10,6,24,.42)";g.fillRect(px,py,pw,ph)}else{const v=g.createRadialGradient(0,py+80,10,0,py+80,140);v.addColorStop(0,"#2c2440");v.addColorStop(1,"#100b1a");g.fillStyle=v;g.fillRect(px,py,pw,ph)}
    if(open){if(dn){chFace(2,-42,py+84,100,true);chFace([0,1,3][i],46,py+88,88,true)}else chFace(2,0,py+84,112,true)}else if(c.c>=0)chFace(c.c,0,py+84,104,dn);else{ringArt(0,py+84,104);txt("?",0,py+100,46,"#6a5a8a")}
    g.restore();if(!open&&!dn)chLock(CW/2-44,py+30,1.15);
    txt("CHAPTER "+ORD[i].toUpperCase(),0,26,18,open?"#ffd98a":"#8a7ea0");g.font=24*BZ+"px "+BODY;stWrap(c.n,CW-44).forEach((l,j)=>txt(l,0,58+j*27,24,open?"#fff4e0":"#a99fbd"));
    if(!dn)txt(i==2?(!open?"Finish Chapter Two first":sv&&sv.flags.ch2&&c3At(sv.flags)?"In progress: "+c3At(sv.flags)[2]:"Not started"):open?(sv&&(svIn==i||i==1&&sv.flags.timber)?"In progress: "+REST[svIn==i?sv.at:sv.flags.tfat||"timber"].n:"Not started"):i==1?"Finish Chapter One first":"Coming soon",0,CH/2-34,16,open?"#cfe0ff":"#7a7290");
    else{const t=UI.rt-(ENDG.stCh===i&&ENDG.stamp||-9),k=clamp(t/.16,0,1);if(t>0){if(ENDG.fresh&&k>=1){ENDG.fresh=0;tone(70,.3,"sine",.12,-30);noise(.1,.05,500)}const z=lerp(2.6,1,in3(k));g.save();g.translate(0,CH/2-46);g.scale(z,z);g.globalAlpha*=k;g.rotate(-.05);g.fillStyle="#0f2a18";g.fillRect(-92,-21,184,42);g.fillStyle="#6fd46a";g.fillRect(-92,-21,184,3);g.fillRect(-92,18,184,3);g.strokeStyle="#8dffb0";g.lineWidth=5;g.lineCap="round";g.beginPath();g.moveTo(-78,0);g.lineTo(-71,8);g.lineTo(-58,-9);g.stroke();txt("COMPLETE",14,8,23,"#d8ffe0");g.restore()}}
    g.restore();if(live&&u>.8)inBox(x-CW/2,y0-CH/2,CW,CH,()=>go(i))})}

