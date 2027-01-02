"use strict";
/* STAGE: the moonlit dojo. World is bigger than the screen; the camera in fx.js frames it.
   Everything static is painted once at half resolution and drawn 2x so it matches the pixel art. */
const WW=1640,WH=1040,WALL=246,HOLE={x:410,y:44,w:820,h:176};
let STG=null,props=[],debris=[],petals=[],blood=0,lampSwing=0;
function mkc(w,h){const k=document.createElement("canvas");k.width=Math.ceil(w);k.height=Math.ceil(h);const x=k.getContext("2d");x.imageSmoothingEnabled=false;return[k,x]}
/* A FINISHED PICTURE. Drawing one canvas onto another costs Chrome about a millisecond every time, however small it is, so a wood of 50 trees took 50 ms a frame (measured 2027-01-02).
   still(k) makes a plain picture out of a canvas that will not change any more, and from then on that one is drawn instead (4 to 5 times faster). k itself still works for reading.
   Use it for anything that is painted once and drawn often. Never for a canvas that is painted again later. They are made a few at a time, so nothing stutters. */
const STILL=[];let stillT=0;
function still(k){if(k&&!k.pic&&typeof createImageBitmap=="function"){STILL.push(k);if(!stillT)stillT=setTimeout(stillNext,0)}return k}
function stillNext(){stillT=0;const t=performance.now();while(STILL.length&&performance.now()-t<4){const k=STILL.shift();try{createImageBitmap(k.getContext("2d").getImageData(0,0,k.width,k.height)).then(b=>{k.pic=b},()=>{})}catch(e){}}if(STILL.length)stillT=setTimeout(stillNext,12)}
if(typeof CanvasRenderingContext2D!="undefined"){const D=CanvasRenderingContext2D.prototype,f=D.drawImage;D.drawImage=function(im,...a){return f.call(this,im&&im.pic||im,...a)}}
function seeded(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
function paw(x,cx,cy,s,sq=1){const e=(dx,dy,rx,ry)=>{x.beginPath();x.ellipse(cx+dx*s,cy+dy*s*sq,rx*s,ry*s*sq,0,0,Math.PI*2);x.fill()};e(0,.32,.52,.42);e(-.62,-.18,.2,.27);e(-.24,-.58,.21,.29);e(.24,-.58,.21,.29);e(.62,-.18,.2,.27)}
function buildSky(red){
  const w=HOLE.w/2+80,h=HOLE.h/2,r=seeded(red?91:17),out=[];
  let[k,x]=mkc(w,h);const gr=x.createLinearGradient(0,0,0,h);(red?["#1a0512","#5a1020","#c2412c"]:["#0b1030","#28306e","#7a6fb4"]).forEach((c,i)=>gr.addColorStop(i/2,c));x.fillStyle=gr;x.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){x.fillStyle="rgba(255,255,255,"+(.2+r()*.7)+")";x.fillRect(r()*w|0,r()*h*.8|0,1,1)}
  const mx=w/2,my=38;for(let i=5;i>0;i--){x.fillStyle=(red?"rgba(255,90,60,":"rgba(200,215,255,")+.07+")";x.beginPath();x.arc(mx,my,24+i*6,0,TAU);x.fill()}
  x.fillStyle=red?"#ff6a48":"#fdf6dc";x.beginPath();x.arc(mx,my,24,0,TAU);x.fill();x.fillStyle=red?"#d63a2c":"#e2d9bd";[[-8,-6,5],[6,4,7],[-4,10,3],[10,-10,3]].forEach(q=>{x.beginPath();x.arc(mx+q[0],my+q[1],q[2],0,TAU);x.fill()});out.push([k,.04]);
  [k,x]=mkc(w,h);x.fillStyle=red?"#4a0f22":"#2b2f68";x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=4)x.lineTo(i,h-22-Math.abs(Math.sin(i*.021)*16+Math.sin(i*.057)*7));x.lineTo(w,h);x.fill();out.push([k,.1]);
  [k,x]=mkc(w,h);x.fillStyle=red?"#26081a":"#161a42";for(let i=0;i<w;i+=5){const q=9+r()*8;x.beginPath();x.arc(i,h-4,q,0,TAU);x.fill()}
  const pg=(px,s)=>{for(let i=0;i<4;i++){const y=h-14-i*13*s,ww=(24-i*4)*s;x.beginPath();x.moveTo(px-ww,y);x.lineTo(px-ww*.6,y-6*s);x.lineTo(px+ww*.6,y-6*s);x.lineTo(px+ww,y);x.fill();x.fillRect(px-ww*.45,y,ww*.9,8*s)}x.fillRect(px-1,h-14-60*s,2,14*s)};pg(w*.27,1);
  x.fillStyle=red?"#ffb060":"#ffcf7a";for(let i=0;i<3;i++)x.fillRect(w*.27-2,h-11-i*13,4,3);
  x.fillStyle=red?"#4a0f1c":"#7a2438";const tx=w*.74;x.fillRect(tx-17,h-40,4,40);x.fillRect(tx+13,h-40,4,40);x.fillRect(tx-25,h-45,50,5);x.fillRect(tx-19,h-34,38,3);out.push([k,.2]);
  [k,x]=mkc(w,h);x.strokeStyle=x.fillStyle=red?"#12040c":"#0b0d26";for(const b of[18,34,47,w-20,w-38,w-52]){x.lineWidth=3;x.beginPath();x.moveTo(b,h);x.quadraticCurveTo(b+4,h/2,b+(b<w/2?10:-10),0);x.stroke();for(let i=0;i<7;i++){const y=r()*h*.8;x.beginPath();x.ellipse(b+r()*20-8,y,9,2,r()*1.6-.8,0,TAU);x.fill()}}
  out.push([k,.36]);return out}
function buildStage(){
  const w=WW/2,h=WH/2,[k,x]=mkc(w,h),r=seeded(5),fl=IMG.floor,T=fl.width/4;
  // plank walkway round the room
  for(let y=0;y<h;y+=30)for(let i=0;i<w;i+=30)x.drawImage(fl,1,1,30,30,i,y,30,30);
  x.globalCompositeOperation="multiply";x.fillStyle="#a8655a";x.fillRect(0,0,w,h);x.globalCompositeOperation="source-over";
  // tatami, laid as real mats with brocade edging
  const mw=96,mh=48,x0=(w-mw*7)/2,y0=AY0/2+20,rows=6;x.fillStyle="#1d1420";x.fillRect(x0-6,y0-6,mw*7+12,mh*rows+12);x.fillStyle="#7a4a2c";x.fillRect(x0-4,y0-4,mw*7+8,mh*rows+8);x.fillStyle="#4a4634";x.fillRect(x0-1,y0-1,mw*7+2,mh*rows+2);
  const mat=(mx,my,ww)=>{for(let yy=0;yy<mh-1;yy+=16)for(let xx=0;xx<ww-1;xx+=22)x.drawImage(fl,5,T+8,22,16,mx+xx,my+yy,Math.min(22,ww-1-xx),Math.min(16,mh-1-yy));
    x.globalCompositeOperation="multiply";x.fillStyle=["#c9cf9c","#d8d3a2","#bcc695","#d2c79a"][r()*4|0];x.fillRect(mx,my,ww-1,mh-1);x.globalCompositeOperation="source-over";
    for(const yy of[my,my+mh-4]){x.fillStyle="#5d6148";x.fillRect(mx,yy,ww-1,3);x.fillStyle="#8c8a5c";for(let i=1;i<ww-2;i+=5)x.fillRect(mx+i,yy+1,2,1)}
    x.fillStyle="#ffffff18";x.fillRect(mx,my+3,ww-1,1);
    if(r()<.4){x.fillStyle="#3a2a1a30";for(let i=0;i<3;i++)x.fillRect(mx+8+r()*(ww-24),my+10+r()*24,3+r()*8,1)}};
  for(let j=0;j<rows;j++){const y=y0+j*mh;if(j%2){mat(x0,y,48);for(let i=0;i<6;i++)mat(x0+48+i*mw,y,mw);mat(x0+48+6*mw,y,48)}else for(let i=0;i<7;i++)mat(x0+i*mw,y,mw)}
  // crest dyed into the mats
  const cx=w/2,cy=y0+mh*rows/2;x.save();x.globalCompositeOperation="multiply";x.fillStyle="#b8514a";x.beginPath();x.ellipse(cx,cy,136,100,0,0,TAU);x.ellipse(cx,cy,124,90,0,0,TAU,true);x.fill();x.beginPath();x.ellipse(cx,cy,114,82,0,0,TAU);x.fill();x.restore();
  x.fillStyle="#f0cf8c";x.globalAlpha=.5;paw(x,cx,cy+4,62,.76);x.globalAlpha=1;
  // wear, so nothing reads as a flat fill
  for(let i=0;i<500;i++){x.fillStyle=r()<.5?"#00000016":"#ffffff12";x.fillRect(r()*w|0,r()*h|0,1+r()*3|0,1)}
  // contact shadow under the wall, and the front step
  let gr=x.createLinearGradient(0,WALL/2,0,WALL/2+34);gr.addColorStop(0,"#0a0612cc");gr.addColorStop(1,"#0a061200");x.fillStyle=gr;x.fillRect(0,WALL/2,w,34);
  x.fillStyle="#3a1f1c";x.fillRect(0,h-16,w,3);x.fillStyle="#c98a56";x.fillRect(0,h-17,w,1);x.fillStyle="#160c14";x.fillRect(0,h-13,w,13);
  // back wall
  const wb=WALL/2;x.fillStyle="#2c1820";x.fillRect(0,0,w,wb);const bay=w/8;
  for(let b=0;b<8;b++){const bx=b*bay;if(b>1&&b<6)continue;x.fillStyle="#f1ddae";x.fillRect(bx+8,26,bay-16,78);x.fillStyle="#e2c78f";x.fillRect(bx+8,84,bay-16,20);
    x.fillStyle="#4a2a22";for(let i=1;i<4;i++)x.fillRect(bx+8+i*(bay-16)/4-1,26,2,78);for(let i=1;i<4;i++)x.fillRect(bx+8,26+i*19,bay-16,2);x.fillRect(bx+bay/2-2,22,4,84)}
  x.clearRect(HOLE.x/2,HOLE.y/2,HOLE.w/2,HOLE.h/2);
  const post=(px,ww)=>{x.fillStyle="#1a0d14";x.fillRect(px-ww/2-1,0,ww+2,wb);x.fillStyle="#6b2f2c";x.fillRect(px-ww/2,0,ww,wb);x.fillStyle="#9a4a3a";x.fillRect(px-ww/2,0,2,wb);x.fillStyle="#d9a552";x.fillRect(px-ww/2,wb-12,ww,3)};
  for(let b=0;b<=8;b++)if(b!=4&&b!=3&&b!=5)post(b*bay,b==2||b==6?12:8);
  // railing over the garden view
  x.fillStyle="#1a0d14";x.fillRect(HOLE.x/2,86,HOLE.w/2,3);x.fillStyle="#b23a34";x.fillRect(HOLE.x/2,87,HOLE.w/2,4);x.fillRect(HOLE.x/2,99,HOLE.w/2,3);for(let i=HOLE.x/2+14;i<HOLE.x/2+HOLE.w/2;i+=20){x.fillRect(i,87,3,24);x.fillStyle="#e8b850";x.fillRect(i,85,3,2);x.fillStyle="#b23a34"}
  x.fillStyle="#1a0d14";x.fillRect(0,0,w,17);x.fillStyle="#54262a";x.fillRect(0,9,w,10);x.fillStyle="#8a4438";x.fillRect(0,9,w,2);x.fillStyle="#54262a";x.fillRect(0,wb-14,w,12);x.fillStyle="#a05a42";x.fillRect(0,wb-14,w,2);x.fillStyle="#d9a552";for(let i=6;i<w;i+=34)x.fillRect(i,13,3,3);
  // hanging scrolls
  for(const bx of[bay,bay*7]){x.fillStyle="#1a0d14";x.fillRect(bx-13,24,26,74);x.fillStyle="#8c2430";x.fillRect(bx-12,25,24,72);x.fillStyle="#f3e6c4";x.fillRect(bx-9,33,18,56);x.fillStyle="#26161c";paw(x,bx,58,9);x.fillStyle="#d9a552";x.fillRect(bx-15,23,30,3);x.fillRect(bx-15,96,30,3)}
  // props
  const spr=(ww,hh,f)=>{const[c,q]=mkc(ww,hh);f(q);return c};
  const pST=spr(18,46,q=>{q.fillStyle="#1a0d14";q.fillRect(3,0,12,40);q.fillRect(0,38,18,8);q.fillStyle="#d8b060";q.fillRect(4,1,10,38);q.fillStyle="#f0d48a";q.fillRect(5,1,3,38);q.fillStyle="#a87c3c";for(let i=3;i<38;i+=3)q.fillRect(4,i,10,1);q.fillStyle="#8c2430";q.fillRect(4,8,10,3);q.fillRect(4,28,10,3);q.fillStyle="#6b3a2a";q.fillRect(1,39,16,6);q.fillStyle="#955640";q.fillRect(1,39,16,2)});
  const pot=spr(20,22,q=>{q.fillStyle="#160c18";q.beginPath();q.ellipse(10,13,10,9,0,0,TAU);q.fill();q.fillRect(5,0,10,7);q.fillStyle="#2f6f9a";q.beginPath();q.ellipse(10,13,8.5,7.5,0,0,TAU);q.fill();q.fillRect(6,1,8,6);q.fillStyle="#8fd0ea";q.fillRect(5,9,3,5);q.fillRect(6,1,8,2);q.fillStyle="#f3e6c4";q.fillRect(3,14,14,1);paw(q,11,11,3)});
  const lamp=spr(18,34,q=>{q.fillStyle="#1a0d14";q.fillRect(1,0,16,28);q.fillRect(2,28,3,6);q.fillRect(13,28,3,6);q.fillStyle="#ffdf9a";q.fillRect(3,3,12,22);q.fillStyle="#fff6d8";q.fillRect(6,9,6,11);q.fillStyle="#6b2f2c";q.fillRect(8,2,2,24);q.fillRect(2,13,14,2);q.fillRect(1,1,16,2);q.fillRect(1,25,16,3)});
  const dark=src=>{const[c,q]=mkc(src.width,src.height);q.drawImage(src,0,0);q.globalCompositeOperation="source-atop";q.fillStyle="#241018";q.fillRect(0,0,c.width,c.height);return c};
  STG={img:k,sky:buildSky(false),red:buildSky(true),post:pST,pot,lamp,shade:[dark(IMG.dog),dark(IMG.brute)]};
  const[dk,dx]=mkc(WW/2,WH/2);STG.dec=dk;STG.dx=dx;STG.fadeT=0;resetProps()}
const LAMPS=[[118,330],[WW-118,330],[118,900],[WW-118,900],[WW/2-330,AYB()],[WW/2+330,AYB()]];function AYB(){return 930}
function resetProps(){
  const old=props;props=[];const add=(t,x,y,r,o)=>props.push(Object.assign({t,x,y,r,hx:x,hy:y,w:0,wv:0,vx:0,vy:0,cut:false,grow:0},o));
  LAMPS.forEach(l=>add("lamp",l[0],l[1],16));for(const q of[[300,420],[WW-300,420],[300,800],[WW-300,800]])add("post",q[0],q[1],16);
  for(const q of[[500,320],[534,334],[WW-500,320],[WW-150,610],[150,610],[170,642],[600,945],[WW-600,945]])add("pot",q[0],q[1],16);
  for(const q of[[560,880],[WW-560,880],[430,610],[WW-430,610]])add("cushion",q[0],q[1],24);for(const q of[[230,300],[WW-230,300]])add("bonsai",q[0],q[1],20);
  petals=[];for(let i=0;i<70;i++)petals.push({x:Math.random()*WW,y:Math.random()*WH,z:Math.random()*160,vx:0,vy:0,p:Math.random()*6,s:Math.random()<.3?3:2,g:i%3==0})}
// brings cut posts and broken pots back between waves
function regrow(){for(const p of props)if(p.cut&&p.grow<=0)p.grow=.5}
/* anything sharp or heavy calls this. set = the attack's hit set, so one swing hits a prop once */
function hitProps(x,y,R,a,col,set){let n=0;for(const p of props){if(p.cut||p.grow>0||(set&&set.has(p)))continue;const q=Math.hypot(p.x-x,p.y-y);if(q>R+p.r)continue;set&&set.add(p);n++;const c=Math.cos(a),s=Math.sin(a);p.wv+=(c>=0?1:-1)*9;
    if(p.t=="post"){p.cut=true;const h=16+Math.random()*12|0;p.ch=h;cutFx(p.x,p.y-40,a,.8,col);debris.push({img:STG.post,sy:0,sh:h,sx:0,sw:18,sc:2.3,x:p.x,y:p.y+2,z:(46-h)*2.3,vx:c*150,vy:s*90,vz:190,r:0,vr:(c>=0?1:-1)*5,t:1.6});for(let i=0;i<14;i++)P({x:p.x,y:p.y-50,vx:c*140+rnd(-130,130),vy:rnd(-240,-30),grav:620,life:rnd(.4,.9),size:rnd(2,4),col:pick(["#f0d48a","#d8b060","#a87c3c"]),shape:"q",drag:.97});noise(.08,.07,3200)}
    else if(p.t=="pot"){p.cut=true;p.ch=0;for(let i=0;i<4;i++)debris.push({img:STG.pot,sx:i%2*10,sy:(i>>1)*11,sw:10,sh:11,sc:2,x:p.x+(i%2?9:-9),y:p.y,z:i<2?26:6,vx:c*160+rnd(-120,120),vy:s*110+rnd(-60,60),vz:rnd(130,280),r:0,vr:rnd(-12,12),t:1.3});burst(p.x,p.y-14,"#8fd0ea",8,220,{life:.35,size:4,shape:"q"});tone(1900,.09,"triangle",.05,-700);noise(.14,.07,5200);if(Math.random()<.16&&typeof cats!="undefined"&&cats.length)drops.push(mkDrop(p.x,p.y,"fish"));else if(Math.random()<.4&&typeof mkCoin!="undefined")drops.push(mkCoin(p.x,p.y))}
    else if(p.t=="lamp"){for(let i=0;i<8;i++)P({x:p.x,y:p.y-40,vx:c*120+rnd(-90,90),vy:rnd(-160,20),grav:260,life:rnd(.4,.9),size:3,col:"#ffcf7a",glow:true,shape:"q"});pulse(p.x,p.y-30,300,"#ffb060",.3)}
    else if(p.t=="cushion"){p.vx+=c*420;p.vy+=s*420}
    else if(p.t=="bonsai")for(let i=0;i<10;i++)P({x:p.x+rnd(-20,20),y:p.y-50,vx:rnd(-90,90)+c*70,vy:rnd(-120,0),grav:180,life:rnd(.6,1.1),size:3,col:pick(["#3f8f4f","#6fbf5f"]),shape:"q"})}
  return n}
/* wind: slashes, dashes and blasts throw the petals about */
function gust(x,y,R,vx,vy,rad=0){for(const p of petals){const dx=p.x-x,dy=p.y-p.z-y,q=Math.hypot(dx,dy);if(q<R){const f=1-q/R;p.vx+=(vx+dx/(q||1)*rad)*f;p.vy+=(vy+dy/(q||1)*rad)*f;p.z+=30*f;p.g=false}}}
function splat(x,y,col,s=1,n=6){const d=STG&&STG.dx;if(!d)return;d.fillStyle=col;for(let i=0;i<n;i++){const a=Math.random()*TAU,r=Math.random()*24*s,q=(1-r/(26*s))*7*s+1;d.globalAlpha=.45+Math.random()*.25;d.beginPath();d.ellipse((x+Math.cos(a)*r)/2,(y+8+Math.sin(a)*r*.7)/2,q*.8,q*.5,0,0,TAU);d.fill()}d.globalAlpha=1}
function gash(x,y,a,L,col){const d=STG&&STG.dx;if(!d)return;const c=Math.cos(a),s=Math.sin(a)*.8,X=x/2,Y=(y+6)/2,l=L/4;d.globalAlpha=.6;for(const q of[[2.4,col],[1.1,"#1a0c10"]]){d.fillStyle=q[1];d.beginPath();d.moveTo(X-c*l,Y-s*l);d.lineTo(X-s*q[0],Y+c*q[0]);d.lineTo(X+c*l,Y+s*l);d.lineTo(X+s*q[0],Y-c*q[0]);d.fill()}d.globalAlpha=1}
function updateStage(dt){
  blood=lerp(blood,wave>0&&wave%5==0?1:0,1-Math.exp(-dt*1.2));lampSwing*=Math.exp(-dt*1.4);
  STG.fadeT+=dt;if(STG.fadeT>1.4){STG.fadeT=0;const d=STG.dx;d.globalCompositeOperation="destination-out";d.fillStyle="rgba(0,0,0,.07)";d.fillRect(0,0,WW/2,WH/2);d.globalCompositeOperation="source-over"}
  for(const p of props){p.wv+=(-p.w*170-p.wv*7)*dt;p.w+=p.wv*dt;if(p.grow>0){p.grow-=dt;if(p.grow<=0)p.cut=false}
    if(p.t=="cushion"){p.x=clamp(p.x+p.vx*dt,AX0,AX1);p.y=clamp(p.y+p.vy*dt,AY0+20,AY1);const f=Math.exp(-dt*4);p.vx*=f;p.vy*=f}
    const gone=p.cut&&p.t=="pot";if(gone)continue;
    for(const list of[cats,dogs])for(const o of list){if(o.down||o.spawn>0)continue;const m=p.r+(o.r?o.r*.6:12),dx=o.x-p.x,dy=(o.y-p.y)*1.25,q=Math.hypot(dx,dy)||1;if(q>=m)continue;
      if(o.r&&o.ai&&o.ai.st=="act"&&(o.ai.type=="charge"||o.ai.type=="pounce"))hitProps(p.x,p.y,1,o.ai.a0,"#ff7a5a",null);
      if(p.t=="cushion"){p.vx-=dx/q*(60+Math.abs(o.vx)*.25);p.vy-=dy/q*(60+Math.abs(o.vy)*.25);if(p.wv*p.wv<4)p.wv+=2}else if(!o.rush){o.x=p.x+dx/q*m;o.y=p.y+dy/q*m/1.25;if(Math.abs(p.wv)<1.5&&Math.hypot(o.vx,o.vy)>200)p.wv+=dx>0?-3:3}}}
  for(const d of debris){d.t-=dt;d.vz-=900*dt;d.z+=d.vz*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.r+=d.vr*dt;if(d.z<0){d.z=0;if(d.vz<-120){P({x:d.x,y:d.y,vy:-20,life:.3,size:6,col:"#d8c49a"})}d.vz*=-.35;d.vx*=.55;d.vy*=.55;d.vr*=.5}}debris=debris.filter(d=>d.t>0);
  for(const p of petals){p.p+=dt*2;const f=Math.exp(-dt*2.2);p.vx*=f;p.vy*=f;if(!p.g){p.z-=26*dt;p.x+=(p.vx+Math.sin(p.p)*22-14)*dt;p.y+=(p.vy+8)*dt;if(p.z<=0){p.z=0;p.g=true;p.rest=rnd(4,12)}}else if((p.rest=(p.rest||6)-dt)<0){p.g=false;p.x=rnd(0,WW);p.y=rnd(AY0,WH);p.z=rnd(140,240)}
    if(p.x<-20)p.x=WW+10;if(p.x>WW+20)p.x=-10;if(p.y>WH+20)p.y=AY0;if(p.y<AY0-60)p.y=AY0-60}}
function drawStage(){
  g.fillStyle="#1a0d14";g.fillRect(-300,-300,WW+600,WH+600);
  g.save();g.beginPath();g.rect(HOLE.x,HOLE.y,HOLE.w,HOLE.h);g.clip();const lay=(L,a)=>{if(a<=.01)return;g.globalAlpha=a;for(const q of L)g.drawImage(q[0],HOLE.x-80+(cam.x-WW/2)*(.5-q[1])*.42,HOLE.y,q[0].width*2,q[0].height*2)};lay(STG.sky,1);lay(STG.red,blood);
  g.globalAlpha=1;g.fillStyle="#c8d0ff10";for(let i=0;i<4;i++){const x=(i*310+time*(7+i*3))%(HOLE.w+300)-150+HOLE.x;g.beginPath();g.ellipse(x,HOLE.y+38+i*20,130,9,0,0,TAU);g.fill()}g.restore();
  g.drawImage(STG.img,0,0,WW,WH);
  // lightning throws demon shadows on the paper screens
  if(storm>.05){g.save();g.beginPath();g.rect(16,52,378,156);g.rect(WW-394,52,378,156);g.clip();g.globalAlpha=Math.min(.85,storm);const c=STG.shade[0],n=c.height/8,o=STG.shade[1],m=o.height/8;g.drawImage(c,n,n*2,n,n,60,60,190,190);g.drawImage(o,0,0,m,m,WW-300,30,230,230);g.restore()}
  g.drawImage(STG.dec,0,0,WW,WH);
  const fl=.85+.15*Math.sin(time*7+Math.sin(time*2.3)*3);if(IMG.lantern)for(let i=0;i<8;i++){const x=102+i*205,a=Math.sin(time*1.3+i)*.05+lampSwing*Math.sin(time*9+i);g.save();g.translate(x,30);g.rotate(a);glow(0,52,120,"#ff9a4a",.42*fl);g.drawImage(IMG.lantern,-34,4,68,68);g.restore()}
  g.fillStyle="#e79ab4";for(const p of petals)if(p.g)g.fillRect(p.x,p.y,p.s*2,p.s)}
function drawProp(p){
  if(p.cut&&p.t=="pot"&&p.grow<=0)return;const up=p.grow>0?1-p.grow/.5:1;
  if(p.t!="cushion")shadow(p.x,p.y+2,p.r*1.3,.4);
  g.save();g.translate(p.x,p.y+6);g.rotate(p.w*(p.t=="post"?.05:.09));
  if(p.t=="post"){const h=p.cut&&p.grow<=0?p.ch:0;g.drawImage(STG.post,0,h,18,46-h,-20,-(46-h)*2.3*up,41,(46-h)*2.3*up);if(h){g.fillStyle="#fbe9b8";g.fillRect(-12,-(46-h)*2.3,24,4)}}
  else if(p.t=="pot")g.drawImage(STG.pot,-20,-40*up,40,44*up);
  else if(p.t=="lamp")g.drawImage(STG.lamp,-18,-64,36,68);
  else if(p.t=="cushion"&&IMG.cushion){g.scale(1+p.w*.1,1-p.w*.1);g.drawImage(IMG.cushion,-36,-44,72,72)}
  else if(p.t=="bonsai"&&IMG.bonsai)g.drawImage(IMG.bonsai,-44,-80,88,88);
  g.restore()}
function drawDebris(d){shadow(d.x,d.y,10,.25);g.save();g.globalAlpha=Math.min(1,d.t*3);g.translate(d.x,d.y-d.z-d.sh*d.sc/2);g.rotate(d.r);g.drawImage(d.img,d.sx,d.sy,d.sw,d.sh,-d.sw*d.sc/2,-d.sh*d.sc/2,d.sw*d.sc,d.sh*d.sc);g.restore()}
function drawPetals(){g.fillStyle=blood>.5?"#ff8a7a":"#ffc4d6";for(const p of petals)if(!p.g){const w=1+Math.abs(Math.sin(p.p*1.7))*p.s*2;g.globalAlpha=.9;g.fillRect(p.x,p.y-p.z,w,p.s*1.4)}g.globalAlpha=1}
