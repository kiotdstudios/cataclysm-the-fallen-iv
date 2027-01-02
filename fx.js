"use strict";
/* FX: camera, inked elemental slashes, sliced demons, afterimages, impact frames. */
const CALMQ=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)");
let calm=!!(CALMQ&&CALMQ.matches);// V toggles: less shake, no flashes
const cam={x:WW/2,y:WH/2,z:1,kx:0,ky:0,vx:0,vy:0,ox:0,oy:0,rot:0};
let corpses=[],ghosts=[],impact=0,impactCd=0,stopBank=.1,tscale=1,hudKick=0,shownScore=0,comboPop=0;
// palette per blade style: ink, deep, mid, light. index 4 is the plain steel of level 0
const INK="#140a1a",STC=[{d:"#c2240f",m:"#ff6a1a",l:"#ffd65a"},{d:"#1450b0",m:"#2f9be8",l:"#b4f0ff"},{d:"#45199a",m:"#9a50ff",l:"#ead0ff"},{d:"#c06a00",m:"#ffbe1a",l:"#fff4a0"},{d:"#4a5a82",m:"#a9bbdc",l:"#ffffff"},
 /* 5-9 the shop swords, 10 the heart blade */{d:"#8f1420",m:"#ff4a2a",l:"#ffc07a"},{d:"#1a6fa8",m:"#74dcff",l:"#f2feff"},{d:"#0f6b3c",m:"#3fdc80",l:"#e6ffc0"},{d:"#8a6a00",m:"#ffe12e",l:"#fffde0"},{d:"#6a1a7a",m:"#f06adf",l:"#ffe0ff"},{d:"#8a1c4c",m:"#ff6f9f",l:"#ffe6ee"}];
const styOf=k=>k.bl?4+k.bl:k.lv>=1?k.c:4;
/* hit-stop draws from a small bank that refills, so a crowd kill punches once instead of stuttering */
function stop(t){const u=Math.min(t,Math.max(0,stopBank));if(u>hitstop){stopBank-=u-Math.max(0,hitstop);hitstop=u}}
function kick(dx,dy,v){if(calm)v*=.3;cam.vx+=dx*v*26;cam.vy+=dy*v*26}
function impactFrame(){if(calm||impactCd>0)return;impact=.07;impactCd=1.2}
function updateCam(rdt,menu){
  const own=NET.role?cats.filter(mineCat):cats,of=own.length?own:cats,live=of.filter(k=>!k.down),L=live.length?live:of;let tx=WW/2,ty=WH/2,tz=1;
  if(menu||!L.length){tx=WW/2+Math.sin(time*.16)*150;ty=WH*.44;tz=1.02}
  else{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const k of L){const lx=k.x+clamp(k.vx*.22,-90,90)+k.fx*24,ly=k.y+clamp(k.vy*.2,-70,70)+k.fy*18;a=Math.min(a,lx);b=Math.max(b,lx);c=Math.min(c,ly);d=Math.max(d,ly)}
    tx=(a+b)/2;ty=(c+d)/2-24;tz=Math.min(1.16,W/(b-a+620),H/(d-c+430));if(dogs.length>7)tz-=.05;if(dogs.some(d=>d.type=="boss"))tz-=.1;if(L.some(k=>k.charging))tz+=.05;if(slow>0)tz+=.1}
  tz=Math.max(tz,.79);const f=1-Math.exp(-rdt*4.2);cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f;cam.z+=(tz-cam.z)*(1-Math.exp(-rdt*2.6));
  const hw=W/2/cam.z,hh=H/2/cam.z;cam.x=clamp(cam.x,hw,WW-hw);cam.y=clamp(cam.y,hh-64,WH-hh);
  cam.vx+=(-cam.kx*420-cam.vx*26)*rdt;cam.vy+=(-cam.ky*420-cam.vy*26)*rdt;cam.kx+=cam.vx*rdt;cam.ky+=cam.vy*rdt;
  // smooth noise instead of a random jump every frame
  const s=calm?shake*.25:shake,t=performance.now()/1000;cam.ox=(Math.sin(t*61)+Math.sin(t*97+2))*.5*s;cam.oy=(Math.sin(t*71+1)+Math.sin(t*89+4))*.5*s;cam.rot=Math.sin(t*53+3)*s*.0009}
function applyCam(c,q=1){c.setTransform(q,0,0,q,0,0);c.translate(W/2+cam.ox+cam.kx,H/2+cam.oy+cam.ky);c.rotate(cam.rot);const z=cam.z*(1+zoom);c.scale(z,z);c.translate(-cam.x,-cam.y)}
/* glows are baked once per colour; building gradients every call was the main frame cost */
const GS=new Map();function glowSpr(col){let s=GS.get(col);if(!s){const[k,x]=mkc(128,128),c=col.length<7?"#"+[...col.slice(1,4)].map(q=>q+q).join(""):col.slice(0,7),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,c);gr.addColorStop(.45,c+"60");gr.addColorStop(1,c+"00");x.fillStyle=gr;x.fillRect(0,0,128,128);GS.set(col,s=still(k))}return s}
function glow(x,y,r,col,a=.5){const p=g.globalCompositeOperation,o=g.globalAlpha,s=g.imageSmoothingEnabled;g.globalCompositeOperation="lighter";g.globalAlpha=clamp(a,0,1);g.imageSmoothingEnabled=true;g.drawImage(glowSpr(col),x-r,y-r,r*2,r*2);g.globalCompositeOperation=p;g.globalAlpha=o;g.imageSmoothingEnabled=s}
const SIL=new Map();function silhouette(img,col){let m=SIL.get(img);if(!m)SIL.set(img,m={});if(!m[col]){const[k,x]=mkc(img.width,img.height);x.drawImage(img,0,0);x.globalCompositeOperation="source-atop";x.fillStyle=col;x.fillRect(0,0,k.width,k.height);m[col]={img:k,flash:k,cell:img.height/8}}return m[col]}
function ghost(k,a=.6,t=.24){const s=k._spr;if(s)ghosts.push({sh:Object.assign({},s.sh,silhouette(s.sh.img,PC[k.c].col)),x:k.x,y:k.y,fx:s.fx,fy:s.fy,fr:s.fr,sc:1.7,t,m:t,a})}
/* one blade shape for everything: outer edge, tapered inside, style decides how the edge breaks up */
function edge(st,u,w,sd){if(st==0){const q=Math.sin(u*19-time*26+sd);return Math.max(0,q)*Math.max(0,q)*w*.75*u}if(st==1)return Math.abs(Math.sin(u*11+sd))*w*.26;if(st==3){const q=(u*9+sd)%1;return(q<.5?q*2:2-q*2)*w*.5-w*.12}return 0}
function blade(f,th,grow,prof,plain){const n=26,sp=f.a1-f.a0,o=[],i=[];for(let j=0;j<=n;j++){const u=j/n,p=prof(u),lag=f.st==0&&!plain?-.12*Math.sign(sp)*Math.max(0,Math.sin(u*19-time*26+f.sd))*u:0,a=f.a0+sp*u,e=plain?0:edge(f.st,u,f.w,f.sd)*p,R=f.R+e+grow,r=f.R-f.w*th*p-grow*Math.min(1,p*4);o.push([f.x+Math.cos(a+lag)*R,f.y+Math.sin(a+lag)*R*.8]);i.push([f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.8])}g.beginPath();o.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));for(let j=n;j>=0;j--)g.lineTo(i[j][0],i[j][1]);g.closePath()}
const HEAVY=u=>Math.sin(Math.PI*Math.pow(u,1.9)),EVEN=u=>Math.sin(Math.PI*u);
/* PixelLab effect sprites, 64px each: 0-4 slashes by style, 5 blast, 6 smoke, 7 spark, 8 splash, 9 star, 10 shock, 11 fire, 12 katana, 13 dust, 14 claws, 15 orb */
/* slash animations (assets/slash_anim.png, PixelLab): a row per style plus the claws, 17 frames of 64px: 0-7 sweep in, 8 full, 9-16 break up */
const SWIN=2.9,SWOUT=.34;
/* the picture stays put while the blade sweeps along it; a full spin carries it round after that */
function swRot(f){const sg=Math.sign(f.a1-f.a0)||1,q=Math.abs(f.a1-f.a0);return q<=SWIN&&!f.spun?f.a0+sg*1.05:(f.spun=true,f.a1-sg*(SWIN-1.05))}
function swFrame(f){if(!f.live)return 8+Math.min(8,Math.floor((1-f.t/f.m)*9));if(f.spun)return 4+Math.floor(time*30)%4;const e=clamp(Math.abs(f.a1-f.a0)/SWIN,0,1);return Math.min(7,Math.floor((1-Math.cbrt(1-e))*8))}
function vfx(i,x,y,sz,rot=0,al=1,sx=1,sy=1){if(!IMG.vfx||al<=0)return;g.save();g.globalAlpha*=clamp(al,0,1);g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.drawImage(IMG.vfx,i*64,0,64,64,-sz/2,-sz/2,sz,sz);g.restore()}
function fxSpr(i,x,y,sz,t=.25,o={}){fxs.push(Object.assign({k:"spr",i,x,y,sz,rot:0,vx:0,vy:0,grow:.5,t,m:t},o))}
const HITV=[11,8,9,10,7,11,7,9,10,9,7];
function drawBlade(f,al,prof=HEAVY){
  if(IMG.vfx){const sw=f.k=="sw",sg=Math.sign(f.a1-f.a0)||1,mid=(f.a0+f.a1)/2,sz=(f.R+f.w*.35)*2.2,rot=sw?swRot(f):mid-sg*.35,fr=sw?swFrame(f):4+Math.floor(time*22)%5;
    g.save();g.translate(f.x,f.y);g.scale(1,.82);slashSpr(f.st,0,0,sz,rot,al*(f.soft?.35:1),1,sg,fr);g.restore();if(f.soft)return;
    if(!sw||f.live){const h=sw?f.a1:mid;glow(f.x+Math.cos(h)*f.R*.85,f.y+Math.sin(h)*f.R*.7,f.w*2.4,STC[f.st].m,.45*al)}return}
  const c=STC[f.st];g.save();g.lineJoin="round";g.globalAlpha=al;
  blade(f,1.05,f.w*.09+1.5,prof);g.fillStyle=INK;g.fill();
  blade(f,1,0,prof);g.fillStyle=c.d;g.fill();blade(f,.7,-1,prof);g.fillStyle=c.m;g.fill();blade(f,.38,-2,prof);g.fillStyle=c.l;g.fill();blade(f,.15,-2,prof,true);g.fillStyle="#fff";g.fill();
  const sp=f.a1-f.a0,at=(u,r)=>{const a=f.a0+sp*u;return[f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.8,a]};
  if(f.st==1){// woodblock water: current lines and foam curls
    g.strokeStyle="#e8fbff";g.lineWidth=1.6;for(const q of[.5,.76]){g.beginPath();for(let j=4;j<=22;j++){const u=j/24,p=at(u,f.R-f.w*q*prof(u));j==4?g.moveTo(p[0],p[1]):g.lineTo(p[0],p[1])}g.stroke()}
    for(let j=0;j<7;j++){const u=.32+j*.095,p=at(u,f.R+f.w*.2*prof(u)),r=f.w*(.1+.07*((j*7)%3))*prof(u)+.5;g.fillStyle=INK;g.beginPath();g.arc(p[0],p[1],r+1.6,0,TAU);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.fill()}}
  if(f.st==2)for(let j=0;j<4;j++){// loose crescent moons riding the edge
    const u=.36+j*.17,p=at(u,f.R+f.w*.42),r=f.w*(.17+.05*(j%2));g.fillStyle=c.l;g.beginPath();g.arc(p[0],p[1],r,p[2]-1.7,p[2]+1.7);g.arc(p[0]-Math.cos(p[2])*r*.55,p[1]-Math.sin(p[2])*r*.55,r*.95,p[2]+1.35,p[2]-1.35,true);g.fill()}
  g.restore();const h=at(.8,f.R-f.w*.3);glow(h[0],h[1],f.w*2.6,c.m,.4*al)}
/* rush trail: the same ink treatment pulled along the path */
function drawRibbon(f,al){
  const c=STC[f.st],dx=f.x2-f.x1,dy=f.y2-f.y1,L=Math.hypot(dx,dy);if(L<8)return;const ux=dx/L,uy=dy/L,n=Math.max(8,L/16|0);g.save();g.globalAlpha=al;
  const lay=(q,gr,col)=>{const A=[],B=[];for(let j=0;j<=n;j++){const u=j/n,p=Math.pow(u,.6)*(1-Math.pow(u,14)),wv=Math.sin(u*L*.022-time*14+f.sd)*f.w*.22*(1-u),e=f.st==4?0:edge(f.st,(u*L/160)%1,f.w,f.sd)*p,h=f.w*.5*q*p*al+gr,X=f.x1+dx*u-uy*wv,Y=f.y1+dy*u+ux*wv;A.push([X-uy*(h+e*q),Y+ux*(h+e*q)]);B.push([X+uy*(h+e*q*.6),Y-ux*(h+e*q*.6)])}g.fillStyle=col;g.beginPath();A.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));for(let j=n;j>=0;j--)g.lineTo(B[j][0],B[j][1]);g.fill()};
  lay(1.05,2.5,INK);lay(1,0,c.d);lay(.7,0,c.m);lay(.4,0,c.l);lay(.16,0,"#fff");g.restore()}
/* tapered cut: replaces the old round-capped lines */
function lens(x1,y1,x2,y2,w){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L*w,ny=dx/L*w,mx=(x1+x2)/2,my=(y1+y2)/2;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(mx+nx,my+ny,x2,y2);g.quadraticCurveTo(mx-nx,my-ny,x1,y1);g.fill()}
function drawFx(f){
  const a=clamp(f.t/f.m,0,1);
  if(f.k=="sw"){if(IMG.vfx){if(f.live||Math.abs(f.a1-f.a0)>.5)drawBlade(f,f.live?1:Math.min(1,a*3));return}const F=Object.assign({},f);if(!f.live){F.a0=lerp(f.a1,f.a0,Math.pow(a,.7));F.w=f.w*(.25+.75*a);F.R=f.R+(1-a)*10}if(Math.abs(F.a1-F.a0)>.12)drawBlade(F,Math.min(1,a*2.2));return}
  if(f.k=="rib"){drawRibbon(f,Math.min(1,a*1.4));return}
  if(f.k=="spr"){const p=1-a,e=1-(1-p)*(1-p),z=f.sz*(1-f.grow+f.grow*e);if(f.i==14&&IMG.slashA){g.save();g.globalAlpha*=Math.min(1,a*4);g.translate(f.x,f.y);g.rotate(f.rot);g.drawImage(IMG.slashA,Math.min(16,Math.floor(p*17))*64,320,64,64,-z/2,-z/2,z,z);g.restore();return}vfx(f.i,f.x+f.vx*p,f.y+f.vy*p,z,f.rot,a*2.4,f.fl||1,1);return}
  if(f.k=="star"&&IMG.vfx){const p=1-a;vfx(HITV[f.st==null?4:f.st],f.x,f.y,f.r*(1.7+1.5*Math.sqrt(p)),f.st==0||f.st==1?0:f.a,a*1.8);return}
  g.save();
  if(f.k=="arc"){const F={x:f.x,y:f.y,a0:f.a0,a1:f.a1,R:f.r,w:f.w*1.5*(.3+.7*a),st:2,sd:0};g.globalAlpha=a;blade(F,1.1,3,EVEN);g.fillStyle=INK;g.fill();blade(F,1,0,EVEN,true);g.fillStyle=f.col;g.fill();blade(F,.45,0,EVEN,true);g.fillStyle=f.gl;g.fill()}
  else if(f.k=="line"){const w=f.w*a*1.5;g.globalAlpha=Math.min(1,a*1.6);g.fillStyle=INK;lens(f.x1,f.y1,f.x2,f.y2,w+4);g.fillStyle=f.col;lens(f.x1,f.y1,f.x2,f.y2,w+1);g.fillStyle="#fff";lens(f.x1,f.y1,f.x2,f.y2,w*.5)}
  else if(f.k=="star"){const r=f.r*(1.15-.5*a);g.translate(f.x,f.y);g.rotate(f.a);for(const q of[[1.16,INK],[1,f.col],[.6,"#fff"]]){g.fillStyle=q[1];g.beginPath();for(let i=0;i<16;i++){const R=(i%2?.3:i%4?.62:1)*r*q[0]*Math.sqrt(a),an=i*Math.PI/8;g.lineTo(Math.cos(an)*R,Math.sin(an)*R)}g.fill()}}
  g.restore()}
function drawScreenFx(f){if(calm)return;const a=f.t/f.m;g.save();g.globalAlpha=Math.min(1,a*1.5);g.translate(W/2+f.ox,H/2+f.oy);g.rotate(f.a);const w=30*a*a;g.fillStyle=INK;lens(-W,0,W,0,w+5);g.fillStyle=f.col;lens(-W,0,W,0,w);g.fillStyle="#fff";lens(-W,0,W,0,w*.45);g.restore()}
function drawWave(w){
  const st=w.type?({fire:0,triple:3,giant:2,bomb:0,shock:1,bounce:1,ice:6,vamp:10}[w.type]):styOf(w.o),a=Math.atan2(w.vy,w.vx),fade=Math.min(1,(w.life-w.t)*5),R=46*w.sz,c=STC[st];
  w.tr.forEach((t,i)=>{if(i%2)return;const q=i/w.tr.length,F={x:t.x-Math.cos(a)*R*.6,y:t.y-14-Math.sin(a)*R*.6,a0:a-1.05,a1:a+1.05,R,w:20*w.sz*q,st:4,sd:0};g.globalAlpha=q*.3*fade;blade(F,1,0,EVEN,true);g.fillStyle=c.m;g.fill()});g.globalAlpha=1;
  drawBlade({x:w.x-Math.cos(a)*R*.6,y:w.y-14-Math.sin(a)*R*.6,a0:a-1.2,a1:a+1.2,R,w:30*w.sz,st,sd:time*6},fade,EVEN)}
/* killed demons come apart along the cut */
function slice(d,kx,ky){const dead=foeSheet(d.sh,"dead");if(dead){const n=Math.hypot(kx,ky)||1,b=d.type=="boss"||d.type=="maw",T=d.type=="maw"?2.6:b?1.7:1.05;corpses.push({an:1,sh:dead,x:d.x,y:d.y-(d.z||0),fx:d.fx||0,fy:d.fy==null?1:d.fy,sc:d.sc,r:d.r,a:Math.atan2(ky,kx),vx:kx/n*(b?40:260),vy:ky/n*(b?30:190),t:T,m:T});splat(d.x,d.y,d.type=="ghost"?"#3a4fc0":"#5a1470",b?3:d.r/20,b?16:7);return}const as=atkSheet(d),big=d.type=="boss",n=Math.hypot(kx,ky)||1;corpses.push({sh:as?as.sh:SH[d.sh],fr:as?as.f:0,x:d.x,y:d.y-(d.z||0),fx:d.fx||0,fy:d.fy||1,sc:d.sc,r:d.r,a:(n>1?Math.atan2(ky,kx):rnd(0,TAU))+rnd(-.35,.35),vx:kx/n*(big?40:210),vy:ky/n*(big?30:150),t:big?1.3:.62,m:big?1.3:.62});
  splat(d.x,d.y,d.type=="ghost"?"#3a4fc0":"#5a1470",big?3:d.r/20,big?16:7)}
function drawCorpse(c){
  if(c.an){const p=1-c.t/c.m;shadow(c.x,c.y+10,c.r*1.2,.3*(1-p));sprite(c.sh,c.x,c.y,c.fx,c.fy,at01(c.sh,p),c.sc,1,1,p<.06,1);if(p<.12){g.save();g.globalAlpha=1-p*8;g.fillStyle="#ff9ae0";const ca=Math.cos(c.a),sa=Math.sin(c.a);lens(c.x-ca*c.r*2,c.y-c.r*.7-sa*c.r*2,c.x+ca*c.r*2,c.y-c.r*.7+sa*c.r*2,5);g.restore()}return}
  if(!c.sh)return;const p=1-c.t/c.m,off=c.r*(.1+p*1.1),ca=Math.cos(c.a),sa=Math.sin(c.a),cy=-c.sh.cell*c.sc*.2;shadow(c.x,c.y+10,c.r*1.2,.3*(1-p));
  for(const s of[-1,1]){g.save();g.translate(c.x-sa*s*off,c.y+ca*s*off*.6-Math.sin(p*Math.PI)*c.r*.7*(s<0?1.3:.7));g.translate(0,cy);g.rotate(s*p*.7);g.beginPath();const B=500;g.moveTo(-ca*B,-sa*B);g.lineTo(ca*B,sa*B);g.lineTo(ca*B-sa*s*B,sa*B+ca*s*B);g.lineTo(-ca*B-sa*s*B,-sa*B+ca*s*B);g.closePath();g.clip();sprite(c.sh,0,-cy,c.fx,c.fy,c.fr,c.sc,1,1,p<.16,Math.min(1,(1-p)*1.8));
    if(p<.5){g.globalAlpha=1-p*2;g.fillStyle="#ff9ae0";lens(-ca*c.r*1.5,-sa*c.r*1.5,ca*c.r*1.5,sa*c.r*1.5,4)}g.restore()}}
function updateFx(dt,rdt){
  stopBank=Math.min(duel()?.16:.1,stopBank+rdt*(duel()?.32:.2));impact-=rdt;impactCd-=rdt;hudKick*=Math.exp(-rdt*9);comboPop*=Math.exp(-rdt*8);shownScore+=(score-shownScore)*(1-Math.exp(-rdt*9));if(score-shownScore<1)shownScore=score;
  for(const c of corpses){c.t-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=Math.exp(-dt*4);c.vy*=Math.exp(-dt*4);if(Math.random()<dt*34)P({x:c.x+rnd(-c.r,c.r),y:c.y-rnd(0,c.r*1.6),vx:rnd(-20,20),vy:rnd(-110,-40),life:rnd(.4,.9),size:rnd(2,4),col:pick(["#c04aff","#ff5a8a","#ffb060"]),glow:true,shape:"q",drag:.98})}corpses=corpses.filter(c=>c.t>0);
  for(const q of ghosts)q.t-=dt;ghosts=ghosts.filter(q=>q.t>0);if(parts.length>650)parts.splice(0,parts.length-650)}
function drawGhosts(){for(const q of ghosts)sprite(q.sh,q.x,q.y,q.fx,q.fy,q.fr,q.sc,1,1,false,q.a*q.t/q.m)}
/* two or three frames of pure black and white on the biggest hits */
function drawImpact(){if(impact<=0)return;g.fillStyle="#f6efe2";g.fillRect(cam.x-W,cam.y-H,W*2,H*2);const one=(sh,x,y,fx,fy,fr,sc)=>{if(sh)sprite(Object.assign({},sh,silhouette(sh.img,INK)),x,y,fx,fy,fr,sc)};for(const d of dogs)one(SH[d.sh],d.x,d.y,d.fx,d.fy,0,d.sc);for(const c of corpses)one(c.sh,c.x,c.y,c.fx,c.fy,c.fr,c.sc);for(const k of cats)if(k._spr&&!k.down)one(k._spr.sh,k.x,k.y,k._spr.fx,k._spr.fy,k._spr.fr,1.7)}
function drawPart(p){
  const a=clamp(p.life/p.max,0,1),s=p.shrink?p.size*(.25+.75*a):p.size;
  if(p.glow&&p.size>=14&&p.shape=="c"){glow(p.x,p.y,s*1.6,p.col,a*.5);return}
  g.globalCompositeOperation=p.glow?"lighter":"source-over";g.globalAlpha=Math.min(1,a*1.6);g.fillStyle=p.col;const v=Math.hypot(p.vx,p.vy);
  if(p.shape=="star"){g.save();g.translate(p.x,p.y);g.rotate(time*3);g.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.35:s;g.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r)}g.fill();g.restore()}
  else if(p.glow&&v>90){const l=Math.min(26,v*.05)+s;lens(p.x-p.vx/v*l,p.y-p.vy/v*l,p.x+p.vx/v*s,p.y+p.vy/v*s,s*.9)}
  else if(p.shape=="q"||p.glow)g.fillRect(p.x-s/2,p.y-s/2,s,s);
  else{g.globalAlpha=a*.75;g.beginPath();g.arc(p.x,p.y,p.size*(1.25-.6*a),0,TAU);g.fill()}
  g.globalAlpha=1;g.globalCompositeOperation="source-over"}
const RANK=[[3,"SHARP","#a5dcf5"],[8,"FIERCE","#ffd24a"],[15,"PURRFECT","#ff8a3c"],[25,"NINE LIVES","#ff5a8a"]];
function drawCombo(){if(combo<3||state!="play")return;let r=RANK[0];for(const q of RANK)if(combo>=q[0])r=q;const s=1+comboPop*.45,x=W-34,y=232;g.save();g.translate(x,y);g.transform(1,-.06,-.14,1,0,0);g.scale(s,s);txt(combo+"",0,0,78,r[2],"right");txt(r[1],0,34,30,"#fff4e0","right");g.fillStyle="#000a";g.fillRect(-150,46,150,7);g.fillStyle=r[2];g.fillRect(-150*clamp(comboT/2.2,0,1),46,150*clamp(comboT/2.2,0,1),7);g.restore()}
