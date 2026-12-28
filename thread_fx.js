"use strict";
/* CRIMSON THREAD'S EFFECTS. The art is assets/thread_fx.webp (PixelLab, 16 pictures of 64px): 0 rope, 1 hot thread, 2 crescent, 3 crescent coming apart, 4 5 6 burst,
   7 needle, 8 thrust, 9 yarn ball, 10 vortex, 11 loop, 12 needle in the floor, 13 wool, 14 frayed end, 15 cross cut. Code only moves it.
   Everything is worked out from the thread, the cage or the dog himself, so a friend online sees the same. poodle.js still decides what hurts and where. */
function tfx(i,x,y,sz,rot=0,al=1,sx=1,sy=1){if(!IMG.tfx||al<=0||sz<=0)return;g.save();g.globalAlpha*=clamp(al,0,1);g.translate(x,y);if(rot)g.rotate(rot);g.scale(sx,sy);g.drawImage(IMG.tfx,i*64,0,64,64,-sz/2,-sz/2,sz,sz);g.restore()}
/* a one-off: plays pictures i to i+n-1, growing a little. It travels with the other effects, so it reaches friends online too */
function tfAdd(i,n,x,y,sz,m=.3,o={}){fxs.push(Object.assign({k:"tf",i,n,x,y,sz,rot:rnd(0,TAU),t:m,m,grow:.35,vx:0,vy:0,grav:0,spin:0},o))}
drawFx=(f=>q=>{if(q.k!="tf"){f(q);return}const p=1-clamp(q.t/q.m,0,1),e=p*q.m;tfx(q.i+Math.min(q.n-1,Math.floor(p*q.n)),q.x+q.vx*e,q.y+q.vy*e+q.grav*e*e,q.sz*(1-q.grow+q.grow*out3(p)*1.6),q.rot+q.spin*e,Math.min(1,(1-p)*2.6)*(q.al||1))})(drawFx);
/* rope pictures laid end to end along a list of points. hot: 0 plain, 1 white */
function strand(P,s=1.2,al=1,hot=0){if(P.length<2||al<=0)return;
  if(!IMG.tfx){g.save();g.globalAlpha*=al;g.strokeStyle=hot>.5?"#ffd0d6":THR;g.lineWidth=3*s;g.lineCap="round";g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore();return}
  const a0=g.globalAlpha;let sx=0;for(let i=1;i<P.length;i++){const[x1,y1]=P[i-1],[x2,y2]=P[i],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<.5)continue;const w=clamp(L/s,1,40);if(sx+w>58)sx=0;
    g.save();g.translate(x1,y1);g.rotate(Math.atan2(dy,dx));if(hot<1){g.globalAlpha=a0*al*(1-hot*.6);g.drawImage(IMG.tfx,2+sx,26,w,12,-.6,-6*s,L+1.4,12*s)}if(hot>0){g.globalAlpha=a0*al*hot;g.drawImage(IMG.tfx,66+sx,24,w,16,-.6,-8*s,L+1.4,16*s)}g.restore();sx+=w}
  g.globalAlpha=a0}
/* points from a to b, pushed sideways by off(u) and down by sag */
function thPts(x1,y1,x2,y2,off,sag=0,step=13){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,n=clamp(Math.round(L/step),2,46),nx=-dy/L,ny=dx/L,P=[];for(let i=0;i<=n;i++){const u=i/n,o=off(u,L);P.push([x1+dx*u+nx*o,y1+dy*u+ny*o+sag*4*u*(1-u)])}return P}
const pinch=u=>Math.min(1,u*5,(1-u)*5);
/* the needle at a thread's end: it drops in, digs, and quivers */
function thStake(x,y,t,al=1,sz=46){const p=clamp(t/.13,0,1),q=t>.13?Math.exp(-(t-.13)*7)*Math.sin(t*70)*.22:0;g.save();g.translate(x,y+7-(1-p)*70);g.rotate(q);tfx(12,0,-sz*.36,sz,0,al*Math.min(1,p*2));g.restore();if(t<.3&&p>=1)glow(x,y,26*(1-(t-.13)/.17),"#ffd0d6",.5)}
const pdHand=d=>[d.x+(d.fx||0)*22,d.y-46+(d.fy||0)*8];
const pdOwner=h=>h.o||dogs.find(d=>d.type=="poodle"&&!d.dead);
drawThreads=()=>{
  if(!threads.length&&!cages.length&&!dogs.some(isPd))return;g.save();g.imageSmoothingEnabled=false;
  for(const h of threads){const y1=h.y1-14,y2=h.y2-14,L=Math.hypot(h.x2-h.x1,y2-y1),ph=(h.x1*.13+h.y1*.07)%TAU,a=Math.atan2(y2-y1,h.x2-h.x1),at=u=>[lerp(h.x1,h.x2,u),lerp(y1,y2,u)];
    if(h.st==0){
      /* paid out behind him it cracks like a whip; let go, it swings out and hangs */
      const amp=h.live?15:17*Math.exp(-h.t*3.2)+2.5,f=h.live?26:h.t<1.2?20:3,off=(u,l)=>Math.sin(u*l/(h.live?30:44)-time*f+ph)*amp*pinch(u);
      const S=thPts(h.x1,h.y1+2,h.x2,h.y2+2,off,h.live?0:9);g.save();g.globalAlpha=.3;g.strokeStyle="#0a0610";g.lineWidth=5;g.beginPath();S.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore();
      strand(thPts(h.x1,y1,h.x2,y2,off,h.live?0:11),1.25,1,h.live?.25:0);
      thStake(h.x1,h.y1,h.live?h.t:9);if(!h.live)thStake(h.x2,h.y2,h.t);
      if(!h.live){const u=(time*.45+ph)%1.6;if(u<1){const p=at(u);glow(p[0],p[1]+10*4*u*(1-u),13,"#ff8090",.55)}}}
    else if(h.st==1){
      /* he hauls it in: slack gone, humming, white heat closing from both ends, light running to his hand */
      const p=clamp(h.t/.8,0,1),tight=1-out3(clamp(h.t/.22,0,1)),off=(u,l)=>(Math.sin(u*l/9-time*70)*(1.5+3.5*p)+Math.sin(u*l/40-time*20)*9*tight)*pinch(u),d=pdOwner(h);
      g.save();g.globalCompositeOperation="lighter";thLine(h.x1,y1,h.x2,y2,34,THR,.05+.12*p);thLine(h.x1,h.y1+4,h.x2,h.y2+4,10+14*p,THR,.1+.14*p);g.restore();
      if(d&&!d.dead){const H=pdHand(d);for(const[x,y]of[[h.x1,y1],[h.x2,y2]])strand(thPts(x,y-10,H[0],H[1],(u,l)=>Math.sin(u*l/12-time*60)*2.2*pinch(u),14*tight,18),.6,.55,.2+.5*p);glow(H[0],H[1],22+16*p+4*Math.sin(time*50),"#ff5a70",.7)}
      const P=thPts(h.x1,y1,h.x2,y2,off,11*tight),n=P.length-1,k=Math.max(1,Math.round(n*p*.5));strand(P,1.3+.25*p,1,.12+.3*p);strand(P.slice(0,k+1),1.35+.45*p,1,1);strand(P.slice(n-k),1.35+.45*p,1,1);
      for(let i=0;i<3;i++){const u=(time*1.9+i/3)%1,q=at(u);glow(q[0],q[1],12+10*p,"#ffd0d6",.8)}
      thStake(h.x1,h.y1,9);thStake(h.x2,h.y2,9);if(p>.55&&Math.random()<.5){const q=at(Math.random());P_(q[0],q[1])}}
    else if(h.st==2){
      /* the cut: a white line that thins, crescents tearing along it, a burst at each needle */
      const q=clamp(h.t/.3,0,1),al=1-q,run=out3(clamp(h.t/.16,0,1));g.save();g.globalCompositeOperation="lighter";thLine(h.x1,y1,h.x2,y2,70*al,THR,.5*al);thLine(h.x1,h.y1+6,h.x2,h.y2+6,26*al,"#ff8090",.6*al);g.restore();
      strand(thPts(h.x1,y1,h.x2,y2,(u,l)=>Math.sin(u*l/16-time*90)*6*q*pinch(u)),2.9*al+.5,Math.min(1,al*1.6),1);
      const n=Math.max(2,Math.round(L/95));for(let i=0;i<n;i++){const u=(i+.5)/n;if(u>run+.05)continue;const p=at(u),s=i%2?1:-1;tfx(q<.45?2:3,p[0],p[1]-6,96+60*q,a+s*(.9+q*1.5),al*1.5,1,s)}
      for(const u of[.02,.98]){const p=at(u);tfx(4+Math.min(2,Math.floor(q*3)),p[0],p[1],70+50*q,ph+q,Math.min(1,al*1.7))}}
    else{
      /* parted: both halves spring back to their needles, curling as they go */
      const q=clamp(h.t/.35,0,1),e=out3(q),m=h.cx!=null&&Math.abs(h.x2-h.x1)>30?clamp((h.cx-h.x1)/(h.x2-h.x1),.08,.92):.5,M=at(m);
      for(const[x,y,yy]of[[h.x1,y1,h.y1],[h.x2,y2,h.y2]]){const tx=lerp(M[0],x,e*.8),ty=lerp(M[1],y,e*.8)-Math.sin(q*Math.PI)*34,P=thPts(x,y,tx,ty,(u,l)=>Math.sin(u*9+q*7)*26*q*u,18*q,9);strand(P,1.25,(1-q)*1.6);const z=P[P.length-1],w=P[P.length-2];tfx(14,z[0],z[1],40,Math.atan2(z[1]-w[1],z[0]-w[0])+.95,(1-q)*1.5);thStake(x,yy,9,1-q)}}}
  for(const c of cages)drawCage(c);
  g.restore()};
const P_=(x,y)=>P({x,y,vx:rnd(-90,90),vy:rnd(-150,-30),life:.3,size:rnd(2,4),col:pick([THR,"#ffd0d6"]),glow:true});
/* the cage: needles rain down one after another, thread races round them, then it spins shut under a tent of strings */
function drawCage(c){
  const p=clamp((c.t-.45)/1.9,0,1),n=14,pos=j=>{const a=c.a+j/n*TAU;return[c.x+Math.cos(a)*c.r,c.y+Math.sin(a)*c.r*.8]},top=[c.x+Math.sin(time*5)*5*p,c.y-150+40*p],hot=.15+.55*p*(.6+.4*Math.sin(time*(14+24*p)));
  g.save();g.translate(c.x,c.y);g.scale(1,.8);tfx(10,0,0,c.r*2.05,time*(2+7*p),.13+.2*p);g.restore();glow(c.x,c.y,c.r*1.15,THR,.1+.22*p);
  for(let j=0;j<n;j++){if(!c.seg[j])continue;const t=c.t-j*.026,A=pos(j),B=pos(j+1);if(t<=0)continue;const in0=clamp((t-.12)/.12,0,1);
    if(in0>0){const E=[lerp(A[0],B[0],in0),lerp(A[1],B[1],in0)];for(const z of[11,37])strand(thPts(A[0],A[1]-z,E[0],E[1]-z,(u,l)=>Math.sin(u*l/11-time*(16+34*p)+j+z)*(4.5-2.5*p)*pinch(u),z==11?3:-3,12),1.15,1,hot);
      strand([[A[0],A[1]-37],[E[0],E[1]-11]],.6,.7,hot*.6);
      if(j%2==0)strand(thPts(A[0],A[1]-37,top[0],top[1],(u,l)=>Math.sin(u*7-time*9+j)*6*(1-p)*pinch(u),18*(1-p),22),.5,(.2+.45*p)*in0,hot*.5)}
    thStake(A[0],A[1],t)}
  const s=(time*(.5+1.6*p))%1,k=Math.floor(s*n);if(c.seg[k]&&c.t>.5){const A=pos(k),B=pos(k+1),u=s*n-k;glow(lerp(A[0],B[0],u),lerp(A[1],B[1],u)-24,26,"#ffd0d6",.8)}
  if(p>.05)tfx(9,top[0],top[1],16+26*p,time*(3+8*p),.9)}
/* loops of thread wound round a body, t turns them */
function pdWrap(x,y,r,h,turns,t,s,al,hot){const N=Math.round(turns*12),P=[];for(let i=0;i<=N;i++){const u=i/N,a=u*turns*TAU+t,R=r*(.65+.5*Math.sin(u*Math.PI));P.push([x+Math.cos(a)*R,y-u*h+Math.sin(a)*R*.32])}strand(P,s,al,hot)}
pdOver=d=>{
  const ai=d.ai||{},ty=ai.type,wind=ai.st=="wind",act=ai.st=="act",p=wind?clamp(ai.t/ai.w,0,1):act?clamp(ai.t/ai.a,0,1):0,a=ai.a0||0,H=pdHand(d);g.save();g.imageSmoothingEnabled=false;
  if(d.type=="puppet"){const al=d.spawn>0?1-d.spawn/.9:1,tug=wind?p*9:act?-7:0;[[-24,-44],[-8,-92],[10,-92],[26,-44]].forEach(([x,y],i)=>{const P=[];for(let j=0;j<=16;j++){const u=j/16;P.push([d.x+x+Math.sin(time*(act?26:4)+u*6+i)*(3+7*u),d.y+y-u*330-tug*(1-u)])}for(let j=0;j<4;j++)strand(P.slice(j*4,j*4+5),.6,al*(.95-j*.23),act?.6:.1)});if(d.spawn>0)tfx(10,d.x,d.y-40,130*(d.spawn/.9),time*9,.8)}
  /* gathering a big one: thread streams in and winds up his body, a ball grows over the hand */
  if((ty=="cage"||ty=="wool"||ty=="strings"||ty=="rage")&&wind){const R=58-16*p;g.save();g.translate(d.x,d.y+4);g.scale(1,.42);tfx(10,0,0,90+90*p,time*7,.35+.4*p);g.restore();pdWrap(d.x,d.y+2,R,96,1.6+1.5*p,-time*9,.8,.35+.6*p,ty=="rage"?p:.3*p);
    for(let i=0;i<6;i++){const u=(time*1.7+i/6)%1,q=i*2.4+time,r=130*(1-u);tfx(i%2?14:6,d.x+Math.cos(q)*r,d.y-50+Math.sin(q)*r*.7,22+10*(1-u),q+2.2,u*.9)}
    const sd=(d.fx||1)<0?-1:1,bx=d.x+sd*52,by=d.y-72-6*Math.sin(time*9);glow(bx,by,30+34*p,THR,.6*p);strand(thPts(H[0],H[1],bx,by,(u,l)=>Math.sin(u*6-time*20)*6*pinch(u),0,9),.7,.8,.2);tfx(ty=="wool"?13:9,bx,by,(ty=="wool"?66:58)*back(p,1.4)+3*Math.sin(time*40)*p,time*(2+9*p),Math.min(1,p*3))}
  if((ty=="cage"||ty=="wool"||ty=="strings"||ty=="rage")&&act){const z=ty=="rage"?330:ty=="wool"?210:170;tfx(4+Math.min(2,Math.floor(p*3)),d.x,d.y-60,z*(.45+.75*out3(p)),p*.8,1.6-1.5*p);if(ty=="wool")tfx(13,d.x,d.y-60,90+150*out3(p),p,.9-p);
    if(ty=="cage")for(let i=0;i<5;i++){const c=cages[cages.length-1];if(!c)break;const q=c.a+i/5*TAU+.4,u=out3(p);strand(thPts(d.x,d.y-90,lerp(d.x,c.x+Math.cos(q)*c.r,u),lerp(d.y-90,c.y+Math.sin(q)*c.r*.8,u),(v,l)=>Math.sin(v*7-time*30)*7*pinch(v),-50),.9,1-p*.5,.5)}}
  /* the lunge: thread whips round the blade while he aims, then a thrust of light in front and a ribbon behind */
  if(ty=="stitch"||ty=="stab"){if(wind){const x=H[0]-Math.cos(a)*30*p,y=H[1]+14-Math.sin(a)*24*p;strand(thPts(x,y,x-Math.cos(a)*(46+40*p),y-Math.sin(a)*(36+30*p),(u,l)=>Math.sin(u*8-time*34)*(9+9*p)*u,0,8),.95,.4+.6*p,p*.7);if(p>.6)tfx(4,H[0]+Math.cos(a)*34,H[1]+Math.sin(a)*26,34+50*(p-.6),time*8,(p-.6)*2.5)}
    if(act){const x=d.x+Math.cos(a)*46,y=d.y-34+Math.sin(a)*38,q=Math.atan2(Math.sin(a)*.8,Math.cos(a));glow(x,y,60,THR,.5);tfx(8,x,y,150,q,.95,1,.8+.25*Math.sin(time*80));for(const s of[-1,1])strand(thPts(d.x-Math.cos(a)*12,d.y-30,d.x-Math.cos(a)*105,d.y-30-Math.sin(a)*84,(u,l)=>s*Math.sin(u*7-time*40+s)*15*u,0,10),.8,.8,.3)}}
  /* three thrusts, each a flash with a spark on the point */
  if(ty=="jab"){if(wind&&p>.5)tfx(4,H[0]+Math.cos(a)*30,H[1]+16+Math.sin(a)*24,26+34*(p-.5),time*9,(p-.5)*2);
    if(act){const n=Math.min(2,Math.floor(ai.t/ai.a*3)),q=(ai.t/ai.a*3)%1,b=a+(n-1)*.2,L=(d.r+100)*Math.min(1,.35+q*2.6),ang=Math.atan2(Math.sin(b)*.8,Math.cos(b)),x=d.x+Math.cos(b)*L*.55,y=d.y-30+Math.sin(b)*L*.44,fa=clamp((1-q)*2,0,1);tfx(8,x,y,L*1.25,ang,fa,1,.75+.5*(1-q));tfx(4+Math.min(2,Math.floor(q*3)),d.x+Math.cos(b)*L*1.05,d.y-30+Math.sin(b)*L*.84,44+46*q,n*2+q,fa);
      strand(thPts(H[0],H[1]+16,d.x+Math.cos(b)*L,d.y-30+Math.sin(b)*L*.8,(u,l)=>Math.sin(u*9-time*50)*8*pinch(u),0,10),.65,fa,.5);for(let i=0;i<n;i++){const o=a+(i-1)*.2,l=d.r+92;tfx(6,d.x+Math.cos(o)*l,d.y-30+Math.sin(o)*l*.8,58,i*2,.7*(1-p))}}}
  /* the pull: a crescent of thread tears round him */
  if(ty=="yank"){if(wind)pdWrap(d.x,d.y-6,40,70,2,time*(6+16*p),.75,.3+.6*p,p*.8);if(act){const s=(d.fx||1)<0?-1:1;tfx(p<.5?2:3,d.x,d.y-34,210+70*p,s*(-1.9+3.6*out3(p)),1.5*(1-p)+.2,1,s);tfx(4+Math.min(2,Math.floor(p*3)),H[0],H[1],90+60*p,p,1-p*.6)}}
  /* blood wool: loose threads never lie still again */
  if(d.rage&&!d.dead&&!(d.stun>0))for(let i=0;i<3;i++){const q=i*2.1+time*1.3,x=d.x+Math.cos(q)*20,y=d.y-52+Math.sin(q)*14;strand(thPts(x,y,x+Math.cos(q)*52-d.vx*.06,y-26+Math.sin(q*1.7)*22-d.vy*.06,(u,l)=>Math.sin(u*7-time*13+i)*11*u,0,9),.7,.8,.15+.15*Math.sin(time*9+i))}
  /* caught in his own wool: he strains and the loops slip */
  if(d.tang>0){const s=Math.sin(time*24)*3,al=clamp(d.tang*3,0,1);pdWrap(d.x+s,d.y+2,34,78,4,Math.sin(time*7)*.5,1.2,al,0);pdWrap(d.x-s,d.y-4,31,70,3,2+Math.sin(time*9)*.6,1,al,0);for(let i=0;i<3;i++){const q=i*2.2+.6,x=d.x+Math.cos(q)*26,y=d.y-30-i*14;strand(thPts(x,y,x+Math.cos(q)*44,y+16,(u,l)=>Math.sin(u*6-time*18+i)*14*u,0,8),.85,al)}tfx(9,d.x+s,d.y-96,40,Math.sin(time*8)*.5,al)}
  g.restore()};
drawNeedle=e=>{const a=Math.atan2(e.vy||0,e.vx||1),x=e.x,y=e.y-12,c=Math.cos(a),s=Math.sin(a);g.save();g.imageSmoothingEnabled=false;glow(x,y,24,THR,.5);
  strand(thPts(x-c*18,y-s*18,x-c*74,y-s*74,(u,l)=>Math.sin(u*8-time*36+e.x*.01)*10*u,0,9),.7,.85,.2);tfx(7,x,y,58,a,1,1,Math.floor(time*16+e.vx)%2?1:-1);g.restore()};
thSnip=(f=>(x,y)=>{f(x,y);tfAdd(4,3,x,y-16,92,.32);tfAdd(15,1,x,y-16,70,.2,{rot:rnd(-.4,.4)});for(let i=0;i<2;i++)tfAdd(14,1,x,y-16,30,.5,{vx:rnd(-130,130),vy:rnd(-170,-70),grav:260,spin:rnd(-9,9)})})(thSnip);
pdTangle=(f=>d=>{f(d);tfAdd(4,3,d.x,d.y-44,230,.45)})(pdTangle);
pdHurt=(f=>(k,x,y)=>{const r=f(k,x,y);if(r){tfAdd(15,1,k.x,k.y-26,120,.28,{rot:rnd(-.3,.3)});tfAdd(4,3,k.x,k.y-26,96,.35)}return r})(pdHurt);
/* the cage snaps shut, or falls apart when enough of it is cut */
stepThreads=(f=>dt=>{const L=cages.slice();f(dt);for(const c of L)if(!cages.includes(c)){const shut=c.t>=2.3;tfAdd(4,3,c.x,c.y-26,shut?170:120,.3,{al:.7});if(shut){tfAdd(15,1,c.x,c.y-26,170,.25,{rot:rnd(-.3,.3)});addShake(5);tone(1500,.12,"sawtooth",.04,-1200)}
  for(let j=0;j<14;j+=2)if(c.seg[j]){const a=c.a+(j+.5)/14*TAU;tfAdd(14,1,c.x+Math.cos(a)*c.r,c.y+Math.sin(a)*c.r*.8-14,30,.45,{vx:Math.cos(a)*150,vy:Math.sin(a)*110-60,grav:240,spin:rnd(-8,8)})}}})(stepThreads);
