"use strict";
/* THE STORM CLEARS once Cloud is free (owner: "after the boss falls, the storm clears over time"). HVN.clear goes from 0 to 1 in HVC.time seconds of play, wherever in the story he is.
   Kept in the save as the flag `clear`, in steps, so it is not written twice a second.
   What it changes: rain and lightning (cnStorm, in canyon.js, is the storm's own strength), the dusk over the city, the sea of clouds, sunlight on the stone, and the windows of the throne hall.
   No new pictures: the clouds and the window panes are the PixelLab ones with their colours turned from night to day. See it: ?try=divide,3200,4700&clear=1 (any number from 0 to 1) */
const HVC={time:300,start:.12,sea:0,seaA:0,win:null};
const hvSun=()=>STORY.on&&!window.EDITOR?(inThrone()?1:cnHigh())*hvClear():0;
{const q=(location.search.match(/[?&]clear=([\d.]+)/)||[])[1];if(q!=null&&MK.trying)stRoom=(f=>(r,at)=>{STORY.flags.ch3=1;STORY.flags.tstone=2;STORY.flags.hdseen=1;HVN.clear=STORY.flags.clear=clamp(+q,0,1);if(HVN.clear>=1)STORY.flags.clearsaid=1;f(r,at)})(stRoom)}
startStory=(f=>w=>{HVN.clear=null;return f(w)})(startStory);
stStep=(f=>dt=>{f(dt);if(!STORY.on||paused)return;const F=STORY.flags;if(!F.ch3){HVN.clear=0;return}
  if(HVN.clear==null||HVN.clear<(F.clear||0))HVN.clear=Math.max(HVC.start,F.clear||0);if(STORY.mode!="play"||STORY.card)return;
  if(HVN.clear<1)HVN.clear=Math.min(1,HVN.clear+dt/HVC.time);const s=HVN.clear>=1?1:Math.floor(HVN.clear*20)/20;if(s!==F.clear)F.clear=s;
  if(HVN.clear>=1&&inHeaven()&&!F.clearsaid&&!STORY.talk&&!STORY.fadeTo&&!AMBUSH){F.clearsaid=1;STORY.place={n:"The storm is over",t:0};[392,494,587,784].forEach((n,i)=>setTimeout(()=>tone(n,1.6,"triangle",.035,0),i*170))}})(stStep);
/* the dusk lifts with it */
for(const r of["divide","throne"]){const d=ROOMS[r].dark;Object.defineProperty(ROOMS[r],"dark",{configurable:true,enumerable:true,get:()=>STORY.on&&!window.EDITOR?d*(1-.95*hvClear()):d,set(){}})}
/* a picture in other colours. ramp: [brightness, r, g, b], dark to light */
function hvTurn(im,x,y,w,h,ramp,use){const[c,q]=mkc(w,h);q.drawImage(im,x,y,w,h,0,0,w,h);const D=q.getImageData(0,0,w,h),p=D.data;
  for(let i=0;i<p.length;i+=4){const X=i/4%w,Y=Math.floor(i/4/w);if(!p[i+3])continue;if(use&&!use(p[i],p[i+1],p[i+2],X+x,Y+y)){p[i+3]=0;continue}
    const L=ramp.of?ramp.of(p[i],p[i+1],p[i+2],X+x,Y+y):p[i]*.3+p[i+1]*.59+p[i+2]*.11;let k=1;while(k<ramp.length-1&&L>ramp[k][0])k++;const a=ramp[k-1],b=ramp[k],u=clamp((L-a[0])/(b[0]-a[0]),0,1);p[i]=lerp(a[1],b[1],u);p[i+1]=lerp(a[2],b[2],u);p[i+2]=lerp(a[3],b[3],u)}
  q.putImageData(D,0,0);return c}
/* the sea of clouds in the sun: every bank clouds.js has cut gets a second picture in day colours, made one at a time so nothing stutters. hvSea: how much of it shows */
const HVR={far:[[8,58,112,184],[30,92,148,212],[60,140,184,228],[140,214,228,240]],top:[[14,104,140,196],[34,142,172,216],[58,188,204,230],[92,236,234,238],[140,255,246,230],[255,255,255,255]]};
function hvSeaMake(){if(HVC.sea)return;if(!CL.ready){cloudMake();return}HVC.sea=1;const Q=[CL.far,...CL.mid,...CL.near],go=()=>{const k=Q.shift();if(!k){HVC.sea=2;return}k.day=hvTurn(k,0,0,CL.W,CL.H,k===CL.far?HVR.far:HVR.top);setTimeout(go,30)};go()}
window.hvSea=()=>HVC.sea===2?HVC.seaA:0;
stStep=(f=>dt=>{f(dt);if(!STORY.on||window.EDITOR||!STORY.flags.ch3)return HVC.seaA=0;hvSeaMake();HVC.seaA=HVC.sea===2?HVC.seaA+clamp(hvClear()-HVC.seaA,-dt,dt*.8):0})(stStep);
/* the windows: panes and bolts become a morning sky. Numbers are pixels of throne.webp; the right half of the wall is the left half turned over */
const hvPane=(r,gg,b,x,y)=>{const lf=x<344;if(!lf)x=687-x;const A=x>=133&&x<=171,B=x>=210&&x<=248;if(!A&&!B||y<44||y>187)return false;
  if(lf&&B&&(y<120?x>213&&x<246:Math.abs(x-229.5)<(139-y)*.78))return false;/* the banner */
  if(b-r>48&&b>r*1.4)return true;const m=A?[135,149,153.5,169]:[212,226.5,230.5,246];return y>70&&(y<115||y>119.5)&&y<186&&(x>=m[0]&&x<m[1]||x>m[2]&&x<m[3])&&r+gg+b>430&&b>=r};
function hvWindows(){const im=STORY.img.throne;if(!im||!im.complete||!im.naturalWidth)return null;if(!HVC.win){const R=[[0,255,214,150],[.5,214,214,210],[1,104,164,222]];R.of=(r,gg,b,x,y)=>1-clamp((y-50)/132,0,1)+((r+gg+b)>430?0:((r+gg+b)/765-.35)*.5);HVC.win=hvTurn(im,0,40,688,150,R,hvPane)}return HVC.win}
drawnBurns=(f=>()=>{const L=f(),a=inThrone()?hvClear():0,c=a>0&&hvWindows();if(c)L.push({y:SY-900,f:()=>{g.save();g.imageSmoothingEnabled=false;g.globalAlpha=a;g.drawImage(c,SX,SY+80,1376,300);g.restore()}});return L})(drawnBurns);
/* sunlight: a warm wash, and slow wide shafts that lie across the stone */
lightPass=(f=>()=>{f();const a=hvSun();if(a<=.02)return;const w=W/cam.z,h=H/cam.z,x0=cam.x-w/2,y0=cam.y-h/2;g.save();
  g.globalCompositeOperation="soft-light";g.globalAlpha=.42*a;g.fillStyle="#ffdf9a";g.fillRect(x0,y0,w,h);g.globalCompositeOperation="lighter";
  if(inThrone()){for(const x of[304,458,918,1072]){const s=x<688?1:-1,G=g.createLinearGradient(0,SY+470,0,SY+1150);G.addColorStop(0,"#ffe0a0");G.addColorStop(1,"rgba(255,224,160,0)");g.globalAlpha=.14*a;g.fillStyle=G;g.beginPath();g.moveTo(SX+x-40,SY+470);g.lineTo(SX+x+40,SY+470);g.lineTo(SX+x+s*190+70,SY+1150);g.lineTo(SX+x+s*190-70,SY+1150);g.fill();glow(SX+x,SY+230,170,"#ffd58a",.2*a)}}
  else{const S=620,sl=.55,u=time*7,n0=Math.floor((x0-h*sl-u-SX)/S)-1,n1=Math.ceil((x0+w+h*sl-u-SX)/S)+1;for(let n=n0;n<=n1;n++){const q=Math.abs(Math.sin(n*12.9898)*43758.5)%1,b=150+q*170,X=SX+n*S+u+q*240+(y0-SY)*-sl%S;g.globalAlpha=(.05+.05*q)*a*(.75+.25*Math.sin(time*.35+n*2));g.fillStyle="#ffe7b0";g.beginPath();g.moveTo(X,y0);g.lineTo(X+b,y0);g.lineTo(X+b-h*sl,y0+h);g.lineTo(X-h*sl,y0+h);g.fill()}}
  g.restore()})(lightPass);
Object.assign(TALK,{th_blue:[["","Blue, all the way out. Far below, the last of the clouds are going home."],[S_,"So that's what was behind it."]],c3calm:[["Cloud","It's gone so quiet. I think I miss it. No. No, I don't."]]});
for(const s of SPOTS.throne)if(s.name=="Look outside")s.act=()=>say(hvClear()>.6?"th_blue":"th_window");
for(const s of SPOTS.throne)if(s.name=="Talk to Cloud")s.act=()=>say(hvClear()>.6?"c3calm":"c3cl");
/* the dark mist over the canyon hangs in a picture of its own (tools/world_ground/haze_split.py, private repo) and goes with the storm */
const hvMist=new Image();
streamPiece=(f=>(id,o)=>{if(id!=="divide-road")return f(id,o);const A=STREAM.paint[id],al=window.EDITOR?1:1-(HVC.sea===2?HVC.seaA:0);if(!hvMist.src&&!A.load)hvMist.src="assets/story/canyon_mist.webp";
  if(A.im.complete&&A.im.naturalWidth&&hvMist.complete&&hvMist.naturalWidth&&al>.01){g.save();g.globalAlpha*=al;g.imageSmoothingEnabled=true;streamShow(hvMist,SX+A.x-o.x,SY+A.y-o.y,A.w,A.h);g.restore()}return f(id,o)})(streamPiece);
