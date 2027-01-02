"use strict";
/* CLOUD'S RESCUE, the end of Chapter Three (2027-01-02). With the thunder stone in his paw Shadow looks up at the sun over the throne: a cage of light comes down out of it with Cloud asleep inside.
   Three cuts, it shatters, she wakes, the stone goes home, and the chapter closes on its card. Saved as ch3.
   Pictures: cage.webp (PixelLab; 8 frames humming, 14 shattering) and cage_front.webp (what stands before her), cut by tools/pixellab_shots/cage_cut.py.
   cloud_free.webp is her own falling animation, played backwards, and her idle with the sword taken out: tools/cloud.py (both private repo). Try it: ?try=throne&rescue */
const RS={sc:null,im:{}},RSC=[688,648],RSH=8,rsOn=()=>inThrone()&&RS.sc&&STORY.mode=="scene4";
function rsLoad(){for(const n of["cage","cage_front","cloud_free"])if(!RS.im[n]){const i=RS.im[n]=new Image();i.src="assets/story/"+n+".webp"}}
Object.assign(TALK,{
  or_seat:[["","The thunder stone goes warm in his paw. It pulls upwards, at the golden sun over the throne."],[S_,"Cloud?"]],
  th_empty:[["","Only a chair, now that nobody is sitting in it."]],
  c3cage:[["","She is asleep in there, lying very still. The light hums and does not let go of her."],[S_,"No shade in there. Not one bit of it. So that's how he kept you from me."],[S_,"Hold still, Cloud."]],
  c3wake:[["Cloud","...Five more minutes."],[S_,"Cloud."],["Cloud","It was so bright, Shadow. I shut my eyes and it was still bright. So I stopped opening them."],[S_,"It's off now. Look."],["Cloud","Oh. There you are. You're the nicest bit of dark I ever saw."],[S_,"I've got something of yours."]],
  c3stone:[["Cloud","There's my thunder. Hear it? It's been outside the window the whole time, looking for me."],[S_,"Mochi is holding the road. Biscuit is standing in the sun."],["Cloud","Then that's all of us."],[S_,"All but the Light. No Name still has it."],["Cloud","Then we go and ask him for it. Nicely. All four of us."]],
  c3cl:[["Cloud","You go on. I want to hear one storm from the inside, with the door open."]]});
Object.defineProperty(SPOTS.throne[0],"name",{configurable:true,enumerable:true,get:()=>STORY.flags.tstone&&!STORY.flags.ch3?"Hold up the thunder stone":"Look at the throne"});
SPOTS.throne[0].act=()=>{const F=STORY.flags;if(!F.tstone)return say("th_throne");if(F.ch3)return say("th_empty");rsLoad();say("or_seat",rsStart)};
SPOTS.throne.push({x:RSC[0],y:RSC[1]+14,r:98,when:F=>F.ch3,name:"Talk to Cloud",act:()=>say("c3cl")});
function rsStart(){const k=cats[0];RS.sc={st:0,t:0,n:0,z:360,al:0,br:-1,c:{u:0,z:0},j:0};STORY.mode="scene4";STORY.near=null;k.vx=k.vy=0;k.dash=0;k.rush=null}
const rsHop=()=>{tone(700,.12,"triangle",.05,240);for(let i=0;i<14;i++)P({x:SX+RSC[0]+rnd(-14,14),y:SY+RSC[1]-46,vx:rnd(-70,70),vy:rnd(-150,-50),grav:120,life:rnd(.5,1),size:rnd(4,7),col:pick(["#fff0a0","#ffd24a","#ffffff"]),glow:true,shape:i%2?"star":"c"})};
function rsStep(dt){const S=RS.sc,k=cats[0],X=SX+RSC[0],Y=SY+RSC[1],to=s=>{S.st=s;S.t=0;S.n=0};S.t+=dt;const t=S.t,e=u=>u*u*(3-2*u);STORY.near=null;k.inv=Math.max(k.inv,1);S.j=Math.max(0,S.j-dt);
  const up=S.st<1||S.st==1&&t<.9;STORY.look=up?{x:X,y:SY+330,z:1.05}:{x:X-34,y:Y-(STORY.talk||STORY.card?24:70),z:S.st<4?1.3:1.5};
  if(S.st==0){/* he steps back from the throne and looks up */const gx=SX+534,gy=SY+690,dx=gx-k.x,dy=gy-k.y,q=Math.hypot(dx,dy),v=250*dt;if(q>v&&t<4){k.vx=dx/q*250;k.vy=dy/q*250;k.x+=dx/q*v;k.y+=dy/q*v;k.fx=dx/q;k.fy=dy/q;STORY.px=k.x;STORY.py=k.y;return}k.x=STORY.px=gx;k.y=STORY.py=gy;k.vx=k.vy=0;k.fx=.4;k.fy=-.9;to(1);hbChord();TRH.flash=1;return}
  k.vx=k.vy=0;k.fx=S.st<2?.5:1;k.fy=S.st<2?-.85:-.25;
  if(S.st==1){/* the cage comes down out of the sun */S.al=clamp((t-.3)*1.3,0,1);S.z=360*(1-e(clamp((t-.3)/2.7,0,1)));if(Math.random()<dt*50*S.al)P({x:X+rnd(-90,90),y:Y-S.z-rnd(0,230),vx:rnd(-14,14),vy:rnd(20,70),life:rnd(.5,1),size:rnd(2,5),col:pick(["#fff",ORC,"#ffb52e"]),glow:true});
    if(t>3&&!S.n){S.n=1;tone(70,.3,"sine",.12,-24);tone(880,1.2,"sine",.03,-60);noise(.16,.06,500);addShake(6);orFx("star",X,Y+2,1.8,.5);for(let i=0;i<14;i++){const a=rnd(0,TAU);P({x:X+Math.cos(a)*80,y:Y+Math.sin(a)*24,vx:Math.cos(a)*90,vy:Math.sin(a)*40-20,life:rnd(.4,.8),size:rnd(4,8),col:pick(["#cfc6b8","#e8dcc0"]),drag:.94})}}if(t>3.7){to(2);say("c3cage",()=>to(3))}return}
  if(S.st==3){/* three cuts, each one deeper */const at=[.3,.95,1.75];if(S.n<3&&t>at[S.n]){const i=S.n++,a=[-.5,.9,-1.2][i],y=Y-110;SFX.dash&&SFX.dash();tone(1180-i*160,.22,"triangle",.06,-420);noise(.18,.1,2600);cutFx(X,y,a,1.6+i*.5);S.j=.3;addShake(4+i*4);orSpark(X,y,16+i*12,320);k.atk=.2;
      if(i==2){stop(.12);S.br=0;SFX.boom&&SFX.boom();orChime();pulse(X,y,560,ORC,.55);ring(X,y,240,ORG,.6,9);orSpark(X,y,60,560);to(4)}}return}
  if(S.st==4){S.br+=dt*13;if(t>2){to(5)}return}
  if(S.st==5){/* she comes round */const c=S.c;if(c.u<1){if(t>.3)c.u=Math.min(1,c.u+dt*(c.u<.3?.24:.62))}else if(!S.n){S.n=1;S.t=0}else if(t>.5){to(6);say("c3wake",()=>to(7))}return}
  if(S.st==7){/* the stone goes home */const u=clamp(t/1.5,0,1),x=lerp(k.x+22,X,u),y=lerp(k.y-30,Y-54,u)-Math.sin(u*Math.PI)*46;S.s=u<1?[x,y,u]:null;if(Math.random()<dt*40)P({x:x+rnd(-6,6),y:y+rnd(-6,6),vx:rnd(-20,20),vy:rnd(-10,40),life:rnd(.4,.8),size:rnd(2,4),col:pick(["#fff0a0","#ffffff"]),glow:true});
    if(u>=1&&!S.n){S.n=1;const y=Y-46;SFX.perfect();tone(1180,.9,"sine",.06,-180);noise(1.2,.07,140);tone(48,1.1,"sine",.08,-12);TRH.flash=1;pulse(X,y,560,"#ffe27a",.6);for(let i=0;i<3;i++)rings.push({x:X,y:y+20,r:6,max:120+i*70,col:"#ffe27a",t:.6+i*.15,m:.6+i*.15,w:6});rsHop();STORY.flags.tstone=2}
    if(t>2.6){to(8);say("c3stone",()=>{to(9);rsHop();STORY.flags.ch3=1;SAVE.chap=Math.max(3,SAVE.chap||0);ENDG.fresh=1;keep(true);svWrite(true)})}return}
  if(S.st==9&&t>1.4&&!STORY.card){STORY.card={t:0,ch:2};[440,587,740,988].forEach((f,i)=>setTimeout(()=>{tone(f,.5,"triangle",.06);tone(f/2,.5,"sine",.05)},500+i*150))}}
stStep=(f=>dt=>{const on=rsOn();if(on&&!STORY.talk&&!STORY.card)stIn.okp=false;if(inThrone()&&STORY.flags.amb_oracle&&!STORY.flags.ch3)rsLoad();f(dt);if(!inThrone())return;if(rsOn()){if(!paused)rsStep(Math.min(dt,.05));return}
  if(RS.sc&&STORY.mode=="play")RS.sc=null;if(STORY.flags.ch3)rsLoad()})(stStep);
stRoom=(f=>(r,at)=>{RS.sc=null;f(r,at)})(stRoom);
/* ---------- drawing ---------- */
/* u: 0 fast asleep, 1 on her feet */
function rsCloud(x,y,u){const S=RS.im.cloud_free;if(!S||!S.naturalWidth)return;const n=u<1?9-Math.min(9,Math.floor(u*10)):10+Math.floor(time*8)%24,z=1.69;shadow(x,y-1,u<.5?44:26,.4);g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));g.drawImage(S,n*96,0,96,72,-46*z,-67*z,96*z,72*z);g.restore()}
function rsCage(n,i,x,y,al){const S=RS.im[n];if(!S||!S.naturalWidth||al<=0)return;g.save();g.imageSmoothingEnabled=false;g.globalAlpha=al;g.translate(Math.round(x),Math.round(y));g.drawImage(S,i*128,0,128,128,-65*2,-119*2,256,256);g.restore()}
function rsDraw(){const S=RS.sc,X=SX+RSC[0],Y=SY+RSC[1];if(!S){if(STORY.flags.ch3&&inThrone())rsCloud(X,Y,1);return}
  if(S.st<1)return;const y=Y-S.z,j=S.j>0?rnd(-4,4):0,i=Math.floor(time*8)%RSH;
  if(S.br<0){shadow(X,Y+4,84*(1-S.z/520),.4*S.al);glow(X,y-110,230,ORC,(.3+.07*Math.sin(time*3))*S.al);rsCage("cage",i,X+j,y+14,S.al);g.save();g.globalAlpha=S.al;rsCloud(X+j+6,y-18,0);g.restore();rsCage("cage_front",i,X+j,y+14,S.al)}
  else{/* she is let down softly as it goes */const d=S.st==4?clamp(S.t*2.4-.5,0,1):1;rsCloud(X+6*(1-d),Y-18*(1-d)*(1-d),S.c.u);if(S.br<14){glow(X,Y-110,260,ORC,.5*(1-S.br/14));rsCage("cage",RSH+Math.floor(S.br),X,Y+14,1)}}}
stProps=(f=>()=>{f();if(STORY.room=="throne")props.push({t:"story",r:-1e4,x:-9999,y:SY+RSC[1],w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:rsDraw})})(stProps);
/* the sun over the throne answers the stone */
lightPass=(f=>()=>{f();const S=RS.sc;if(!S||!inThrone()||S.st>1)return;const a=S.st?clamp(1.2-S.t*.3,0,1):.3;glow(SX+688,SY+150,330,"#ffdc7a",.75*a)})(lightPass);
drawGhosts=(f=>()=>{f();const S=RS.sc;if(!S||!S.s||!inThrone())return;const[x,y,u]=S.s,z=2+Math.sin(u*Math.PI)*.8;glow(x,y,60*z*.5,"#ffe27a",.6);icon("tstone",x,y,24*z,Math.sin(time*3)*.15)})(drawGhosts);
drawHUD=(f=>()=>{const S=RS.sc;if(!S||STORY.mode!="scene4"||STORY.talk||STORY.card)return f();const h=46*clamp(S.st==0?S.t*3:1,0,1);g.fillStyle="#05060f";g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)})(drawHUD);
stPortrait=(f=>(who,n,x,y)=>{if(who=="Cloud")return face(3,0,x,y,112,PC[3].col);f(who,n,x,y)})(stPortrait);
/* ?try=throne&rescue: the Oracle is beaten and the stone is in his paw */
if(/[?&]rescue\b/.test(location.search)&&MK.trying)stRoom=(f=>(r,at)=>{if(r=="throne"){for(const p of PACKS.throne)STORY.flags["amb_"+p.id]=1;STORY.flags.tstone=1}f(r,at)})(stRoom);
