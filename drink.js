"use strict";
/* ---------- the coin ---------- */
/* A thick round gold coin with a paw on it, worked out pixel by pixel for sixteen turns of a real spin, at whatever size is asked for (one art pixel is two on screen).
   icon("coin",...) lands here; its squash value, which used to flatten a picture, now picks the turn. */
const COINS={};
const PAWS={13:["..#.#..","#.#.#.#","#.....#","..###..",".#####.",".#####.","..#.#.."],17:["...#.#...","..##.##..","#.##.##.#","##.....##",".#.###.#.","..#####..",".#######.",".#######.","..##.##.."]};
function coinArt(n,f){const key=n+"_"+f;if(COINS[key])return COINS[key];const a=f/16*Math.PI,cs=Math.cos(a),sn=Math.sin(a),R=n/2-.2,th=Math.max(1.6,n*.17),W0=n+4,[k,c]=mkc(W0,n+2),mx=W0/2-.5,my=n/2+.5,px=(x,y,q)=>{c.fillStyle=q;c.fillRect(x,y,1,1)};
  const G=["#6b3208","#a85a10","#d98a1c","#f7b92c","#ffdc55","#fff3a6","#ffffff"],paw=PAWS[n<16?13:17],pn=paw.length,sc=n<16?n/13:n/17,fw=Math.max(.35,Math.abs(cs)*R),off=sn*th/2*(cs>=0?1:-1);
  const face=(x,y)=>{const u=(x-mx-off)/fw,v=(y-my)/R;return u*u+v*v<=1},body=(x,y)=>{const v=(y-my)/R;if(v*v>1)return false;const h=Math.sqrt(1-v*v)*fw,b=Math.abs(sn)*th/2;return Math.abs(x-mx)<=h+b};
  for(let y=0;y<n+2;y++)for(let x=0;x<W0;x++){if(!body(x,y)){if(body(x-1,y)||body(x+1,y)||body(x,y-1)||body(x,y+1))px(x,y,"#3a1806");continue}
    if(!face(x,y)){px(x,y,(y&1)?G[1]:G[2]);if(y<my-R*.5)px(x,y,G[3]);continue}
    const u=(x-mx-off)/fw,v=(y-my)/R,r=Math.hypot(u,v),lt=-(u*Math.sign(cs||1)*.5+v*.8);let q=r>.8?(lt>.25?5:lt>-.35?4:2):r>.66?(lt>.2?1:lt>-.3?2:3):lt>.3?3.4:3;
    if(r<=.66){const i=Math.floor(u*R/sc+pn/2),j=Math.floor(v*R/sc+pn/2),P=(i,j)=>paw[j]&&paw[j][i]=="#";if(P(i,j))q=P(i,j-1)?1:.6;else if(P(i,j-1))q=5}
    /* a band of light crosses the face as it turns */
    const g=(u+v*.5)-(((f+5)%16)/16*4-2);if(Math.abs(g)<.2&&r<.98)q+=1.6;px(x,y,G[clamp(Math.round(q),0,6)])}
  return COINS[key]=k}
icon=(f=>(n,x,y,sz=32,rot=0,sx=1,sy=1,al=1)=>{if(n!="coin")return f(n,x,y,sz,rot,sx,sy,al);const N=clamp(Math.round(sz*.86/2),11,24),v=clamp(sx,-1,1),k=coinArt(N,Math.abs(v)>.985?0:clamp(Math.round(Math.acos(v)/Math.PI*16),0,15)),z=sz*.86/N;
  g.save();g.globalAlpha*=al;g.translate(x,y);g.rotate(rot);g.scale(1,sy);g.imageSmoothingEnabled=false;g.drawImage(k,-k.width*z/2,-k.height*z/2,k.width*z,k.height*z);g.restore()})(icon);

/* ---------- drinking from the Purification Bowl ---------- */
/* He walks up to the side of the bowl, puts his sword away, bows down to the water and laps. Every lap gives a heart back while the moonlight climbs out of the water into him;
   then he rises, shakes the drops off, and his sword is in his paw again. The poses are the bow out of his own dash, with the sword lifted off the picture. */
const DR={on:false,t:0,s:1,x:0,y:0,laps:0,hp:0,rp:[],T:4.5},BOWLX=1778,BOWLY=1046,DSX=92,DSY=-6;/* he drinks from the side, level with the water, so he looks straight at it */
/* the same cat with no sword: take away steel-coloured pixels, then whatever is no longer joined to him */
const BARE={};function bare(nm,f,row){const key=nm+f+"_"+row;if(BARE[key])return BARE[key];const s=AN.black[nm],{w,h}=s,[k,c]=mkc(w,h);c.drawImage(s.img,f*w,row*h,w,h,0,0,w,h);const m=c.getImageData(0,0,w,h),d=m.data,n=w*h,G=new Int32Array(n);
  for(let i=0;i<n;i++){const o=i*4,r=d[o],q=d[o+1],b=d[o+2];if(d[o+3]&&b>=r-6&&q>=r-14&&r>92&&!(b>q+38))d[o+3]=0}
  let best=0,bs=0,id=0;for(let i=0;i<n;i++){if(G[i]||!d[i*4+3])continue;const st=[i];G[i]=++id;let sz=0;while(st.length){const j=st.pop();sz++;const x=j%w;for(const q of[x?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(q>=0&&q<n&&!G[q]&&d[q*4+3]){G[q]=id;st.push(q)}}if(sz>bs){bs=sz;best=id}}
  for(let i=0;i<n;i++)if(G[i]!=best)d[i*4+3]=0;
  /* the thin outline the blade leaves behind goes too */
  for(let p=0;p<14;p++){const off=[];for(let i=0;i<n;i++){if(!d[i*4+3])continue;const x=i%w,y=i/w|0,a=(X,Y)=>X>=0&&X<w&&Y>=0&&Y<h&&d[(Y*w+X)*4+3]?1:0;if(y>h*.55&&a(x-1,y)+a(x+1,y)+a(x,y-1)+a(x,y+1)<=1)off.push(i)}if(!off.length)break;for(const i of off)d[i*4+3]=0}
  c.putImageData(m,0,0);return BARE[key]=k}
function stDrink(spot){const k=cats[0],F=STORY.flags,first=!F.bowl,x=k.x-SX,y=k.y-SY,s=x<BOWLX?-1:1,go=()=>{
    /* round the rim, never through it */
    const P=[[k.x-SX,k.y-SY]];if(k.y-SY<BOWLY+20)P.push([BOWLX+s*116,Math.min(k.y-SY,BOWLY-8)]);P.push([BOWLX+s*(DSX+22),BOWLY+14]);
    stAuto(P,()=>{STORY.mode="drink";Object.assign(DR,{on:true,t:0,s,x:BOWLX+s*DSX,y:BOWLY+DSY,laps:0,rp:[],hp:k.hp,first});k.fx=-s;k.fy=.01;k.vx=k.vy=0;STORY.look={x:SX+BOWLX+s*22,y:SY+BOWLY-30,z:1.72};
      DR.end=()=>{DR.on=false;k.over=0;STORY.look=null;STORY.mode="play";STORY.hold=true;if(first){F.bowl=1;SFX.perfect&&SFX.perfect();stBowl();say("bowl3")}else{ring(k.x,k.y,110,"#bfe4ff",.6,4);floatText(k.x,k.y-80,"All hearts full","#bfe4ff",true)}}})};
  first?say("bowl1",go):go()}
const LAP0=1.15,LAPS=5,LAPT=.44,mouth=()=>[SX+DR.x-DR.s*48,SY+DR.y-22];
function drinkStep(dt){const k=cats[0],t0=DR.t,t=DR.t+=dt,at=v=>t0<v&&t>=v,[mx,my]=mouth();{/* a step in to the water, and a step back from it when he has had enough */const e=clamp((t-.12)/.4,0,1)*clamp((3.86-t)/.36,0,1),u=1-e*e*(3-2*e);k.x=STORY.px=SX+DR.x+DR.s*22*u;k.y=STORY.py=SY+DR.y+(14-DSY)*u-Math.sin(u*Math.PI)*5;k.over=34}k.vx=k.vy=0;k.inv=Math.max(k.inv,.2);STORY.near=null;
  if(at(.12)){tone(1300,.12,"triangle",.035,-700);noise(.09,.03,4200);fxs.push({k:"star",x:k.x-DR.s*-16,y:k.y-26,a:.4,r:30,col:"#fff",st:4,t:.2,m:.2})}
  if(at(.62))tone(196,1.6,"sine",.05,120);
  for(let i=0;i<LAPS;i++)if(at(LAP0+i*LAPT)){DR.laps++;DR.rp.push({t:0});tone(760+i*70,.05,"sine",.05,-260);noise(.03,.03,2600);
      for(let j=0;j<4;j++)P({x:mx+rnd(-6,6),y:my,vx:rnd(-40,40),vy:rnd(-90,-40),grav:380,life:.35,size:2,col:"#dff2ff",shape:"q"});
      const want=i==LAPS-1?k.mhp:Math.min(k.mhp,DR.hp+Math.ceil((k.mhp-DR.hp)*(i+1)/LAPS));if(want>k.hp){k.hp=want;floatText(k.x,k.y-84,"+1 HEART","#ff8fa8",true);tone(523+i*90,.25,"triangle",.05,90);burst(k.x,k.y-34,"#ff9ab0",7,110,{glow:true,life:.45})}}
  for(const r of DR.rp)r.t+=dt;DR.rp=DR.rp.filter(r=>r.t<1.3);
  /* light lifts off the water and winds into him */
  if(t>LAP0&&t<3.5&&Math.random()<dt*34){const a=rnd(0,TAU),x=SX+BOWLX+Math.cos(a)*50,y=SY+BOWLY-36+Math.sin(a)*16;P({x,y,vx:(k.x-x)*.9+rnd(-14,14),vy:-rnd(50,100),life:rnd(.7,1.1),size:rnd(2,4),col:pick(["#cfe6ff","#8fc6ff","#d9c8ff"]),glow:true,drag:.99})}
  if(at(3.78)){noise(.22,.045,3000);addShake(1);for(let i=0;i<20;i++){const a=rnd(-2.9,-.25);P({x:k.x-DR.s*8+rnd(-10,10),y:k.y-48+rnd(-8,8),vx:Math.cos(a)*rnd(90,210),vy:Math.sin(a)*rnd(60,150),grav:420,life:rnd(.35,.6),size:3,col:pick(["#eaf6ff","#a9d4ff"]),shape:"q"})}}
  if(at(4.2)){tone(900,.12,"triangle",.04,700);fxs.push({k:"star",x:k.x-DR.s*26,y:k.y-30,a:.2,r:36,col:"#fff",st:4,t:.2,m:.2})}
  if(t>=DR.T)DR.end()}
stStep=(f=>dt=>{if(STORY.mode!="drink"||STORY.fadeTo)return f(dt);STORY.t+=dt;STORY.dt=dt;drinkStep(dt)})(stStep);
stRoom=(f=>(r,at)=>{DR.on=false;cats[0]&&(cats[0].over=0);if(STORY.mode=="drink")STORY.mode="play";f(r,at)})(stRoom);
/* which pose, and how far down he is */
function drinkPose(){const t=DR.t,up=LAP0+LAPS*LAPT+.15;if(t<.55)return[0,0];if(t<.75)return[2,0];if(t<up){const u=((t-LAP0)/LAPT)%1,lap=t>LAP0-.1&&t<LAP0+LAPS*LAPT;return[3,lap?(u<.32?3:u<.55?1.5:0):0,lap&&u<.4]}if(t<up+.2)return[2,0];return[0,0]}
drawCat=(f=>k=>{if(!DR.on||STORY.mode!="drink"||k!==cats[0]||!AN.black||!AN.black.dash)return f(k);if(DR.t>4.24)return f(k);
  const[fr,dip,tg]=drinkPose(),s=AN.black.dash,im=DR.t<.14?null:bare("dash",fr,2);if(!im)return f(k);const z=1.7*s.k,sh=DR.t>3.7&&DR.t<4.1?Math.sin(time*62)*2.6:0,q=DR.t>3.7&&DR.t<4.1?1+Math.sin(time*62)*.05:1;
  shadow(k.x,k.y+10,26,.45);g.save();g.globalAlpha=.75;g.strokeStyle=PC[k.c].col;g.lineWidth=2.5;g.beginPath();g.ellipse(k.x,k.y+13,29,12,0,0,TAU);g.stroke();g.restore();
  const al=clamp((DR.t-LAP0)/1.8,0,1)*clamp((4.3-DR.t)*2,0,1);glow(k.x,k.y-32,76,"#8fc6ff",.45*al);
  g.save();g.translate(k.x+sh,k.y+dip);g.scale(-DR.s*q,1);g.imageSmoothingEnabled=false;g.drawImage(im,s.ox*z,s.oy*z+7.88*1.7,s.w*z,s.h*z);if(tg){g.fillStyle="#ff8fa3";g.fillRect(43,-21,4,7);g.fillStyle="#d85a78";g.fillRect(43,-15,4,2)}g.restore()})(drawCat);
/* rings on the water, and a moon in it that breaks up with every lap. Drawn over the bowl, before the light */
lightPass=(f=>()=>{if(DR.on&&STORY.room=="stair"){const u=clamp(DR.t/.8,0,1)*clamp((DR.T-DR.t)*2,0,1),x=SX+BOWLX,y=SY+BOWLY-34,[mx,my]=mouth(),w=DR.rp.length?1-DR.rp[DR.rp.length-1].t/1.3:0;
    g.save();g.beginPath();g.ellipse(x,y,56,19,0,0,TAU);g.clip();g.globalCompositeOperation="lighter";
    for(let j=-9;j<=9;j++){const h=Math.sqrt(1-(j/9.5)**2)*22,sx=Math.sin(j*1.3+time*9)*7*w+Math.sin(j*.9+time*2)*1.2;g.fillStyle="rgba(214,234,255,"+(.62*u)+")";g.fillRect(Math.round((x+8*-DR.s+sx-h)/2)*2,Math.round((y+j)/2)*2,Math.round(h)*2,1.2)}
    for(const r of DR.rp){const p=r.t/1.3;for(const d of[0,.16]){const e=p-d;if(e<=0)continue;g.strokeStyle="rgba(230,244,255,"+(.85*(1-e))+")";g.lineWidth=2;g.beginPath();g.ellipse(mx,my+6,6+e*70,(6+e*70)*.36,0,0,TAU);g.stroke()}}g.restore();f();
    glow(x,y,130,"#8fd0ff",.32*u+.25*w*u);return}f()})(lightPass);
