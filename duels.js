"use strict";
/* THE HOME MENU'S BACKDROP (Diel 2027-01-01: "have all 4 cats fighting different dogs", "the bg can be the different ones we have so far";
   2027-01-02: "fights look static have them run around, mochi can fight the new oracle boss").
   Four slanted panels: Mochi and the Storm Oracle on the sundial of Heaven's Divide, Shadow and Iron Maw in the shrine, Biscuit and Red Hound in Timberfall,
   Cloud and Thunder Maw by the old tower. The places are views of the real maps (assets/menu), the fighters are the game's own sheets, so nothing here is new art.
   Every fight is a short dance that is written down below and loops. drawDuels(t) is called by the home menu in story_menu.js; t is UI.menuT. */
let drawDuels=()=>{};
const MBG={bg:[],im:{},ask:0,more:0};
{
  /* slant of the panels, the floor, and the view of each place: picture, size, how far up it is pulled */
  const SL=58,GY=438,BG=[["bg4",1.3,-14],["bg1",1.5,-130],["bg2",1.3,-14],["bg3",1.53,-161]],WHO=[0,2,1,3],CZ=2.1,STEEL=["#ffb070","#d9b8ff","#a5dcf5","#fff0a0"];
  const pic=(u,f)=>{const i=new Image();let n=0;i.onload=()=>f(i);i.onerror=()=>{if(++n<4)setTimeout(()=>i.src=u+"?r="+n,400*n)};i.src=u};
  const strip=(k,w)=>pic("assets/anim/"+k+".webp",m=>MBG.im[k]={img:m,n:Math.round(m.naturalWidth/w)});
  function ask(){if(!MBG.ask){MBG.ask=1;BG.forEach((b,i)=>pic("assets/menu/"+b[0]+".webp",m=>MBG.bg[i]=m))}
    if(!MBG.more&&setIn("first")){MBG.more=1;tmLoad();for(const n of["idle","run","slash","plunge","hurt"])strip("rh_"+n,256);for(const n of["idle","walk","cast","sweep","stagger"])strip("ob_"+n+"_se",256);for(const n of["column","sun","star","slash"])strip("ol_"+n,128)}}

  /* THE FOUR DANCES. P: how long one lasts. c (the cat) and d (the dog) are lists of steps: [when, x, y, move, how high the leap]. A step runs until the next one and ends where that one stands;
     x is measured from the middle of the panel, y from the floor line (minus is further away). hit: [when, who strikes (c, d, or x when the blades meet), strength]. fx: the dog's own powers, drawn by POW. */
  const D=[
  {P:10.4,
    c:[[0,-100,0,"idle"],[.5,-100,0,"run"],[1,-66,-46,"run"],[1.55,30,-58,"run"],[2.05,104,-16,"slash1"],[2.75,62,-14,"slash2"],[3.45,48,-12,"dash"],[3.75,106,-6,"idle"],[4.55,106,-6,"spin",140],[5.35,-104,-2,"slash1"],[6.05,-74,0,"run"],[6.35,-104,2,"idle"],[7.15,-104,2,"hurt"],[7.75,-112,2,"charge"],[8.25,-112,2,"rush"],[8.7,104,0,"idle"],[8.95,104,0,"run"],[9.35,54,-56,"run"],[9.9,-54,-58,"run"]],
    d:[[0,58,-14,"idle"],[.2,58,-14,"cast"],[1.3,58,-14,"run"],[2.1,-38,-12,"idle"],[2.2,-38,-12,"hurt"],[2.91,-48,-12,"hurt"],[3.66,-58,-12,"run"],[4.3,-12,-10,"atk"],[5.3,-12,-10,"idle"],[5.5,-12,-10,"hurt"],[6.3,10,-12,"cast"],[7.4,10,-12,"idle"],[8.47,10,-12,"hurt"],[9.3,-2,-14,"run"],[10.25,58,-14,"idle"]],
    hit:[[2.21,"c",1],[2.91,"c",1.2],[5.5,"c",1],[7.15,"d",1],[8.47,"c",1.5]],fx:[["beam",.6,-96,-2],["beam",.86,-76,-34],["beam",1.12,-44,-50],["beam",1.38,0,-56],["sweep",4.7],["sun",6.75,7.15]]},
  {P:9.6,
    c:[[0,-96,0,"idle"],[.35,-96,0,"run"],[.8,-46,0,"slash1"],[1.45,-16,0,"slash2"],[1.82,0,0,"dash"],[2.12,-100,-4,"idle"],[2.68,-100,-4,"run"],[2.95,-64,-50,"run"],[3.5,66,-52,"run"],[3.8,100,-10,"rush"],[4.2,-26,-4,"spin"],[5,-32,-2,"idle"],[5.31,-32,-2,"hurt",46],[5.95,66,0,"run"],[6.2,100,2,"idle"],[6.5,100,2,"spin",130],[7.3,-14,2,"slash1"],[8,-30,2,"idle"],[8.25,-30,2,"run"],[8.6,-6,-52,"run"],[9.15,-80,-48,"run"]],
    d:[[0,64,-8,"idle"],[.95,64,-8,"hurt"],[1.45,80,-8,"atk"],[2.45,44,-8,"idle"],[2.7,44,-8,"dash"],[3.4,-88,-6,"hurt"],[3.9,-78,-8,"idle"],[4.03,-78,-8,"hurt"],[4.38,-84,-8,"hurt"],[4.88,-90,-8,"atk2"],[5.9,-72,-8,"cast"],[7.15,-72,-8,"hurt"],[7.45,-82,-8,"hurt"],[8.05,-90,-8,"idle"],[8.2,-90,-8,"run"],[9.3,64,-8,"idle"]],
    hit:[[.95,"c",1],[1.6,"c",.8],[4.03,"c",1.2],[4.38,"c",1],[5.31,"d",1.4],[7.15,"c",1.2],[7.45,"c",1]],fx:[["cut",1.93],["trail",2.75,3.4],["boom",3.4],["boom",5.31],["fire",6.3]]},
  {P:9.6,
    c:[[0,-100,0,"idle"],[1.02,-100,0,"run"],[1.3,-62,-50,"run"],[1.85,60,-52,"run"],[2.15,98,-10,"slash1"],[2.8,50,-8,"slash2"],[3.5,26,-6,"dash"],[3.82,104,-4,"idle"],[5.22,104,-2,"slash2"],[5.44,86,-2,"hurt"],[5.9,112,0,"rush"],[6.32,-96,0,"idle"],[7.37,-96,0,"hurt"],[7.9,-112,2,"charge"],[8.1,-112,2,"spin",70],[8.75,-58,2,"run"],[9.05,-100,0,"idle"]],
    d:[[0,76,-8,"idle"],[.3,76,-8,"run"],[.9,-16,-6,"atk"],[1.75,-34,-8,"idle"],[2.3,-34,-8,"hurt"],[2.95,-48,-8,"hurt"],[3.5,-62,-8,"atk2"],[4.6,-40,-8,"run"],[5.05,16,-6,"atk"],[5.44,34,-6,"hurt"],[6.1,16,-8,"hurt"],[6.65,30,-8,"run"],[7,-26,-6,"atk"],[7.85,-34,-8,"idle"],[8.28,-34,-8,"hurt"],[8.85,-8,-8,"run"],[9.45,76,-8,"idle"]],
    hit:[[2.3,"c",1],[2.95,"c",1.2],[5.42,"x",1.6],[6.1,"c",1.3],[7.37,"d",1.2],[8.28,"c",1.3]],fx:[["cut",1.27],["boom",3.98],["cut",5.4],["cut",7.35]]},
  {P:9.8,
    c:[[0,-104,0,"idle"],[1.02,-104,0,"spin",130],[1.8,88,-4,"slash1"],[2.45,62,-4,"slash2"],[3.1,46,-4,"dash"],[3.4,108,-2,"idle"],[3.7,108,-2,"run"],[4,62,-52,"run"],[4.55,-52,-56,"run"],[4.92,-106,-10,"charge"],[5.4,-106,-6,"slash1"],[6.1,-98,-4,"idle"],[7.25,-98,-4,"hurt",40],[7.85,-112,0,"rush"],[8.27,104,0,"run"],[8.65,62,-54,"run"],[9.3,-60,-54,"run"]],
    d:[[0,66,-10,"idle"],[.3,66,-10,"run"],[1,-2,-8,"atk"],[1.8,-12,-8,"idle"],[1.95,-12,-8,"hurt"],[2.6,-28,-8,"hurt"],[3.15,-42,-8,"cast"],[4.35,-42,-8,"idle"],[4.7,-42,-8,"run"],[5.25,10,-8,"idle"],[5.88,10,-8,"hurt"],[6.45,26,-8,"run"],[6.85,-14,-6,"atk"],[7.65,-18,-8,"idle"],[8.05,-18,-8,"hurt"],[8.75,-6,-8,"run"],[9.6,66,-10,"idle"]],
    hit:[[1.95,"c",1],[2.6,"c",1.2],[5.88,"c",1.4],[7.25,"d",1.5],[8.05,"c",1.4]],fx:[["zap",1.4,-70,2],["bolt",3.95,104,-4],["bolt",4.2,60,-50],["bolt",4.45,8,-56],["moon",5.56,5.88],["zap",7.25,-82,0]]}];

  const MOVE=new Set(["run","dash","rush","spin"]),AWAY={idle:0,cast:0,charge:0};
  /* where somebody is at the moment q: the step he is in, how far through it, and which way he is going */
  function at(K,P,q){q=(q%P+P)%P;let i=K.length-1;while(i&&K[i][0]>q)i--;const a=K[i],b=K[(i+1)%K.length],T=(i+1<K.length?b[0]:P)-a[0],u=(q-a[0])/T,m=a[3],e=m=="run"||m=="spin"?u:m=="dash"||m=="rush"?1-(1-u)*(1-u):m in AWAY?u*u*(3-2*u):out3(Math.min(1,u*1.3));
    let x=lerp(a[1],b[1],e),y=lerp(a[2],b[2],e);
    return{m,u,T,t:q-a[0],x,y,z:a[4]?4*a[4]*u*(1-u):0,vx:b[1]-a[1],vy:b[2]-a[2]}}
  const face=(s,o)=>{if(MOVE.has(s.m)&&Math.abs(s.vx)+Math.abs(s.vy)>24)return[s.vx,s.vy];return[o.x<s.x?-1:1,0]};
  const tinted=(on,f)=>{if(on&&!calm){tintNow=["#ffffff",.8];try{f()}finally{tintNow=null}}else f()};
  const shot=(S,w,h,f,ax,ay,x,y,z,fl=1,rot=0)=>{if(!S)return;g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));if(rot)g.rotate(rot);g.scale(z*fl,z);(tintNow?stained:(...a)=>g.drawImage(...a))(S.img,clamp(f,0,S.n-1)*w,0,w,h,-ax,-ay,w,h);g.restore()};
  const light=(k,u,x,y,z,rot=0,ax=64,ay=64,fl=1)=>{const S=MBG.im["ol_"+k];if(S&&u>=0&&u<1)shot(S,128,128,Math.floor(u*S.n),ax,ay,x,y,z,fl,rot)};
  const frame=(S,s,loop)=>loop?Math.floor(UI.rt*loop)%S.n:Math.min(S.n-1,Math.floor(s.u*S.n));
  const sheet=(A,k,s,x,y,f,z,al)=>{const S=A[k]||A.idle;if(!S)return;const loop=!A[k]||k=="idle"?13:k=="run"?20:0;sprite(S,x,y,f[0],f[1],k=="hurt"?at01(S,.3+.7*s.u)/* the first frames of the hurt sheets have a slash drawn into them */:frame(S,s,loop),z,1,1,false,al)};
  const DOG=[
    (s,f,x,y)=>{const k={atk:"sweep",hurt:"stagger",run:"walk"}[s.m]||s.m,S=MBG.im["ob_"+k+"_se"]||MBG.im.ob_idle_se;if(!S)return;if(s.m=="cast")glow(x+(f[0]<0?-60:60),y-150,70,"#ffe28a",.5*Math.sin(s.u*Math.PI));shot(S,256,256,frame(S,s,k=="idle"?7:k=="walk"?11:0),104,250,x,y+8,.84,f[0]<0?-1:1)},
    (s,f,x,y)=>{if(AN.maw)sheet(AN.maw,{atk:"slash1",atk2:"slash2"}[s.m]||s.m,s,x,y,f,1.5,1)},
    (s,f,x,y)=>{const S=MBG.im["rh_"+({atk:"slash",atk2:"plunge"}[s.m]||s.m)]||MBG.im.rh_idle;if(S)shot(S,256,160,frame(S,s,s.m=="idle"?7:s.m=="run"?13:0),128,154,x,y+6,1.75,f[0]<0?-1:1)},
    /* Thunder Maw has one drawn picture so far, so he is leant, squashed and bounced about */
    (s,f,x,y)=>{if(!TMI.naturalWidth)return;const fl=f[0]<0?-1:1,u=s.u,b=Math.sin(UI.rt*2.6)*.014;let w=0,sx=1,sy=1+b,h=0,dx=0;
      if(s.m=="run"){const n=Math.max(1,Math.round(s.T/.36)),p=u*n%1;h=Math.sin(p*Math.PI)*24;w=.1+.1*Math.cos(p*TAU);sy=p<.14?.93:1.03;sx=2-sy}
      else if(s.m=="atk"){const a=u<.42?out3(u/.42):0;if(u<.42){w=-.3*a;h=34*a;sy=1+.07*a}else if(u<.52){const v=(u-.42)/.1;w=lerp(-.3,.3,v);h=34*(1-v)}else{const v=(u-.52)/.48;w=.3*(1-v*v);sy=lerp(.9,1,out3(v));sx=2-sy}}
      else if(s.m=="cast"){const v=Math.sin(Math.min(1,u*1.15)*Math.PI);w=-.16*v;h=12*v;sy=1+.05*v;dx=calm?0:Math.sin(UI.rt*70)*2*v;glow(x+fl*52,y-150,60+50*v,"#7fc8ff",.7*v)}
      else if(s.m=="hurt"){w=-.2*(1-u);sy=1-.05*(1-u)}
      tmPic(x+dx,y+6-h,fl,fl*w,sx*.94,sy*.94,1,tintNow)}];

  /* crooked lightning that stays the same for a few frames */
  function zig(x,y0,y1,al,seed){g.save();g.globalCompositeOperation="lighter";g.lineJoin="bevel";const n=9,k=Math.floor(UI.rt*24)+seed,P=[];for(let i=0;i<=n;i++)P.push([x+(i==n?0:Math.sin(k*7.3+i*13.7)*26),lerp(y0,y1,i/n)]);for(const[w,c]of[[13,"#2f6fff"],[6,"#8fd0ff"],[2.5,"#ffffff"]]){g.globalAlpha=al*(w>10?.5:1);g.strokeStyle=c;g.lineWidth=w;g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}g.restore()}
  const wave=(x,y,r,col,al,w=6)=>{if(al<=0)return;g.save();g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.ellipse(x,y,r,r*.34,0,0,TAU);g.stroke();g.restore()};
  const flame=(x,y,h,al)=>{glow(x,y-h*.4,h*.9,"#ff6a1f",.55*al);for(let i=0;i<5;i++){const a=(UI.rt*2.6+i*.37+x*.013)%1,s=Math.round((1-a)*9);g.globalAlpha=al*(1-a*.7);g.fillStyle=a<.3?"#fff0a0":a<.65?"#ffb03a":"#ff5a1f";g.fillRect(Math.round(x+Math.sin(i*2.4+a*5)*9-s/2),Math.round(y-a*h-s),s,s)}g.globalAlpha=1};
  /* each power: back is drawn on the floor under the fighters, front over them */
  const POW={
    beam(q,[,t,X,Y],cx,C,d,front){const w=(q-t+.45)/.45,u=(q-t)/.55,x=cx+X,y=GY+Y;if(!front){if(w>0&&w<1){wave(x,y,34*(1.4-w*.4),"#ffe28a",.3+.6*w,3);glow(x,y,50,"#ffc23a",.35*w)}return}
      if(u<0||u>=1)return;const S=MBG.im.ol_column;if(!S)return;glow(x,y-20,100,"#ffc23a",.7*(1-u));const f=Math.floor(u*S.n),z=1.15;shot(S,128,128,f,63,109,x,y+4,z);if(f<15){g.save();g.imageSmoothingEnabled=false;for(let Y1=y+4-109*z;Y1>-30;Y1-=24*z)g.drawImage(S.img,f*128+40,2,48,24,Math.round(x)-23*z,Y1-24*z,48*z,24*z+.6);g.restore()}},
    sweep(q,[,t],cx,C,d,front){const u=(q-t)/.5,l=d.f[0]<0?-1:1;if(!front||u<0||u>=1)return;glow(d.x+l*70,d.y-50,110,"#ffc23a",.5*(1-u));light("slash",u,d.x+l*40,d.y-52,1.5,l*lerp(-.9,-.1,out3(u)),62,62,l)},
    sun(q,[,a,b],cx,C,d,front){const S=MBG.im.ol_sun;if(!front||!S)return;const u=(q-a)/(b-a);if(u>-.9&&u<1){const l=d.f[0]<0?-1:1,x=u<0?d.x+l*56:lerp(d.x+l*56,C.x,u),y=u<0?d.y-112:lerp(d.y-112,C.y-50,u*u),z=u<0?.2+.6*(1+u/.9):.85;glow(x,y,70*z,"#ffc23a",.7);shot(S,128,128,Math.floor(UI.rt*18)%S.n,64,64,x,y,z)}light("star",(q-b)/.5,C.x,C.y-50,1.3)},
    cut(q,[,t],cx,C,d,front){const u=(q-t+.06)/.36,l=d.f[0]<0?-1:1;if(front&&u>0&&u<1)slashSpr(0,d.x+l*64,d.y-62,230,l*.15,1-u*u,l,1,Math.min(16,3+Math.floor(u*13)))},
    boom(q,[,t],cx,C,d,front){const u=(q-t)/.55,l=d.f[0]<0?-1:1,x=d.x+l*58,y=d.y+4;if(u<0||u>=1)return;if(!front){wave(x,y,30+110*out3(u),"#ffb060",.8*(1-u),8);wave(x,y,16+70*out3(u),"#fff0c0",.9*(1-u),4)}else{glow(x,y-10,120,"#ff8a3a",.6*(1-u));for(let i=0;i<10;i++){const a=i*1.9,r=out3(u)*(40+i*7);g.globalAlpha=1-u;g.fillStyle=i%3?"#8a7a70":"#ffd090";g.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y-Math.abs(Math.sin(a))*r*.9*(1-u*.9)-4),6,6)}g.globalAlpha=1}},
    trail(q,[,a,b],cx,C,d,front,i){if(front||q<a||q>b+.9)return;for(let t=a;t<Math.min(b,q);t+=.07){const p=at(D[i].d,D[i].P,t),o=1-(q-t)/.9;if(o>0)flame(cx+p.x,GY+p.y+2,34*o+8,o)}},
    fire(q,[,t],cx,C,d,front){const u=(q-t)/.9;if(u<0||u>=1)return;const l=d.f[0]<0?-1:1;if(front)for(let i=0;i<5;i++){const v=u*1.25-i*.07;if(v>0&&v<1)flame(d.x+l*(50+v*170),d.y+6+(i%2?-8:4),70*(1-v*.5)*(i?.8:1),Math.min(1,(1-u)*3))}else glow(d.x+l*40,d.y-80,120,"#ff6a1f",.6*(1-u))},
    zap(q,[,t,X,Y],cx,C,d,front){const u=(q-t)/.5,x=cx+X,y=GY+Y;if(u<0||u>=1)return;if(!front){wave(x,y,24+130*out3(u),"#7fc8ff",.9*(1-u),7);wave(x,y,12+80*out3(u),"#ffffff",.8*(1-u),3)}else{glow(x,y-20,130,"#7fc8ff",.8*(1-u));if(u<.5)zig(x,-10,y,1-u*2,X)}},
    bolt(q,[,t,X,Y],cx,C,d,front){const w=(q-t+.5)/.5,x=cx+X,y=GY+Y;if(!front&&w>0&&w<1){wave(x,y,36*(1.4-w*.4),"#7fc8ff",.3+.6*w,3);return}POW.zap(q,[,t,X,Y],cx,C,d,front)},
    moon(q,[,a,b],cx,C,d,front){const u=(q-a)/(b-a);if(front&&u>=0&&u<1){const x=lerp(C.x+50,d.x-20,u);glow(x,C.y-54,90,"#fff0a0",.6);slashSpr(3,x,C.y-54,170,0,1,1,1,6)}}};

  function fight(i,cx){const c=WHO[i],A=wearAn(c,0),w=D[i],P=w.P,q=(UI.rt+i*2.3)%P;if(!A||!A.hurt)return 0;
    const C=at(w.c,P,q),d=at(w.d,P,q);C.f=face(C,d);d.f=face(d,C);
    const put=(s,f)=>{s.x+=cx;s.y+=GY;return f&&(s.f=f),s},cat=(s,al)=>sheet(A,s.m,s,s.x,s.y-s.z,s.f,CZ,al);put(C);put(d);
    /* struck in the last moment: a white blink */
    const lit=k=>w.hit.some(h=>(h[1]=="x"||h[1]!=k)&&q>h[0]&&q<h[0]+.07);
    for(const f of w.fx)POW[f[0]](q,f,cx,C,d,false,i);
    shadow(C.x,C.y+2,36*(1-C.z/260),.45);shadow(d.x,d.y+2,i==1?58:62,.45);
    /* dust where paws push off */
    for(const[s,K]of[[C,w.c],[d,w.d]])if(s.m=="run"||s.m=="dash"||s.m=="rush")for(let n=1;n<5;n++){const b=Math.floor(q/.09)*.09-n*.09,o=1-(q-b)/.5,p=at(K,P,b);if(o<=0||!MOVE.has(p.m)||p.m=="spin")continue;g.globalAlpha=.4*o;g.fillStyle="#e8dccb";const r=3+5*(1-o);g.fillRect(Math.round(cx+p.x-r+Math.sin(b*90)*7),Math.round(GY+p.y+2-(1-o)*13-r),r*2,r*2)}g.globalAlpha=1;
    const catAll=()=>{if(C.m=="dash"||C.m=="rush"||C.m=="spin"&&C.z)for(const[b,o]of[[.1,.16],[.05,.32]]){const p=at(w.c,P,q-b);if(p.m==C.m)cat(put(p,C.f),o)}tinted(lit("c"),()=>cat(C,1))},dogAll=()=>tinted(lit("d"),()=>DOG[i](d,d.f,d.x,d.y-d.z));
    if(C.y<d.y){catAll();dogAll()}else{dogAll();catAll()}
    /* the cat's blade */
    const l=C.f[0]<0?-1:1;if(/slash|spin|rush/.test(C.m)){const sp=C.m=="spin",ru=C.m=="rush",e=(C.u-(ru?.2:.14))/(ru?.9:.55);if(e>0&&e<1)slashSpr(c,C.x+l*(sp?16:52),C.y-C.z-50,sp?230:190,l*(C.m=="slash1"?-.45:C.m=="slash2"?.15:lerp(-1.2,1.6,e)),1-e*e,l,C.m=="slash1"?-1:1,Math.min(16,3+Math.floor(e*13)))}
    for(const f of w.fx)POW[f[0]](q,f,cx,C,d,true,i);
    /* where a blow lands */
    let sh=0;w.hit.forEach(([t,k,z],n)=>{const s=(q-t)/.32;if(s<=0||s>=1)return;if(s<.55)sh=Math.max(sh,(1-s/.55)*3.2*z);const X=k=="c"?d.x:k=="d"?C.x:(C.x+d.x)/2,Y=(k=="d"?C.y:d.y)-62,o=1-s;glow(X,Y,95*z*(.6+s*.6),k=="c"?STEEL[i]:k=="x"?"#fff2c0":"#ff7a5a",.75*o);vfx(10,X,Y,88*z*(.7+.5*s),i+n+s,o);
      g.fillStyle=k=="x"?"#fff6d0":"#ffe0a0";for(let j=0;j<9;j++){const a=j*.698+n+i,r=14+out3(s)*68*z;g.globalAlpha=o;g.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.8+s*s*30),4,4)}g.globalAlpha=1});
    MBG.sh[i]=calm?0:sh;MBG.pan[i]=lerp(MBG.pan[i],-(C.x+d.x-2*cx)*.07,.06)}
  MBG.sh=[0,0,0,0];MBG.pan=[0,0,0,0];
  drawDuels=t=>{ask();g.fillStyle="#0a0610";g.fillRect(0,0,W,H);const pw=W/4;
    for(let i=0;i<4;i++){const e=out3((t-.1-i*.08)/.5);if(e<=0)continue;const x0=i*pw,x1=x0+pw,cx=x0+pw/2,sh=MBG.sh[i];
      const a=i?x0+SL:-90,b=i?x0-SL:-90,c=i<3?x1+SL:W+90,d=i<3?x1-SL:W+90;
      g.save();g.translate(0,(i%2?1:-1)*(1-e)*H);g.beginPath();g.moveTo(a,0);g.lineTo(c,0);g.lineTo(d,H);g.lineTo(b,H);g.closePath();g.clip();
      g.save();g.translate(rnd(-sh,sh),rnd(-sh,sh));const B=MBG.bg[i],[,z,oy]=BG[i];if(B){g.imageSmoothingEnabled=false;g.drawImage(B,Math.round(cx-B.width*z/2+MBG.pan[i]),oy,B.width*z,B.height*z)}
      g.fillStyle="#0a06181c";g.fillRect(x0-90,0,pw+180,H);glow(cx,GY-40,230,PC[WHO[i]].col,.16);fight(i,cx);g.restore();g.restore();
      if(i){g.save();g.globalAlpha=e;g.lineCap="butt";for(const[w,k]of[[14,"#0a0610"],[4,"#ffd98a"]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x0+SL,-4);g.lineTo(x0-SL,H+4);g.stroke()}g.restore()}}
    const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,"#07040eb0");v.addColorStop(.22,"#07040e48");v.addColorStop(.34,"#07040e00");v.addColorStop(.61,"#07040e10");v.addColorStop(.7,"#07040ea8");v.addColorStop(1,"#07040ef0");g.fillStyle=v;g.fillRect(0,0,W,H)};
}
