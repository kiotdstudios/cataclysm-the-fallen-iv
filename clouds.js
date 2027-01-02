"use strict";
/* THE SEA OF CLOUDS under Heaven's Divide and Skybreak Canyon, in depth. All of it is cut from the one painted tile (connectors/tile_clouds.webp), at its own size:
     far:  the whole painting, darkened, lying deepest: it follows the camera most and hardly drifts;
     mid:  banks of it that thin out to nothing at their edges, rolling;
     near: fewer, brighter banks, closest to the city: they stay with the ground and blow past quickest.
   The tops billow: every dot wanders round a small circle, each part of the cloud a little later than the next (CL.N pictures, a seamless loop).
   Now and then one of the painted bolts inside the cloud really goes off. */
const CL={N:16,fps:3.5,W:0,H:0,far:null,mid:[],near:[],bolt:null,step:0,on:false,flat:false,spots:[[125,128],[445,171],[200,275],[475,285],[450,5]]};
function cloudWork(){const im=STREAM.tile.clouds.im,w=CL.W=im.naturalWidth,h=CL.H=im.naturalHeight,[k,c]=mkc(w,h);c.drawImage(im,0,0);const S=c.getImageData(0,0,w,h).data;let sd=11;const R=Array.from({length:997},()=>(sd=sd*16807%2147483647)/2147483647);
  /* smooth noise that repeats with the tile */
  const field=(kx,ky,s)=>{const F=new Float32Array(w*h),sm=t=>t*t*(3-2*t),at=(a,b)=>R[((a%kx)+(b%ky)*31+s*101)%997];for(let y=0;y<h;y++){const v=y/h*ky,b=Math.floor(v),q=sm(v-b);for(let x=0;x<w;x++){const u=x/w*kx,a=Math.floor(u),p=sm(u-a);F[y*w+x]=lerp(lerp(at(a,b),at(a+1,b),p),lerp(at(a,b+1),at(a+1,b+1),p),q)}}return F};
  const A=field(9,5,1),B=field(7,4,2),bank=field(4,3,3),bank2=field(5,3,4),L=new Float32Array(w*h),V=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){const r=S[i*4],e=S[i*4+1],b=S[i*4+2];L[i]=(r*.3+e*.5+b*.2)/255;V[i]=b-e>52&&b>90?1:0}
  /* light of a whole puff, not of one dot: else the edge of a layer would be crumbs */
  let M=L;for(const[dx,dy]of[[1,0],[0,1]]){const q=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let d=-4;d<=4;d++)s+=M[((y+dy*d+h)%h)*w+(x+dx*d+w)%w];q[y*w+x]=s/9}M=q}
  /* how thick each layer is at each dot, 0 to 255: soft where a bank ends, and bright puffs reach further out than the dark between them */
  const on1=new Uint8Array(w*h),on2=new Uint8Array(w*h),soft=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};for(let i=0;i<w*h;i++){const m=M[i]*.75+L[i]*.25;on1[i]=Math.round(soft(bank[i]*.62+m*.9,.44,.74)*16)/16*245;on2[i]=Math.round(soft(bank2[i]*.8+m*.95,.66,.98)*16)/16*235}
  {const[q,x]=mkc(w,h);x.drawImage(im,0,0);x.fillStyle="#0b1230";x.globalAlpha=.42;x.fillRect(0,0,w,h);CL.far=q}
  {const[q,x]=mkc(w,h),D=x.createImageData(w,h);for(let i=0;i<w*h;i++)if(V[i]){D.data[i*4]=Math.min(255,S[i*4]*1.5);D.data[i*4+1]=Math.min(255,S[i*4+1]*1.6);D.data[i*4+2]=255;D.data[i*4+3]=Math.min(255,(S[i*4+2]-80)*3)}x.putImageData(D,0,0);CL.bolt=q}
  return f=>{for(const[on,out,amp,lift]of[[on1,CL.mid,3,1.04],[on2,CL.near,4,1.2]]){const[q,x]=mkc(w,h),D=x.createImageData(w,h),d=D.data,a=f/CL.N*TAU;
      for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X,sx=(X+Math.round(Math.cos(a+A[i]*TAU*2)*amp)+w)%w,sy=(y+Math.round(Math.sin(a+B[i]*TAU*2)*amp*.7)+h)%h,j=sy*w+sx;if(!on[j])continue;const o=i*4,p=j*4;d[o]=Math.min(255,S[p]*lift);d[o+1]=Math.min(255,S[p+1]*lift);d[o+2]=Math.min(255,S[p+2]*lift);d[o+3]=on[j]}
      x.putImageData(D,0,0);out[f]=q}}}
/* the pictures are made one at a time between frames, so nothing stutters */
function cloudMake(){if(CL.on)return;const im=STREAM.tile.clouds.im;if(!im?.complete||!im.naturalWidth)return;CL.on=true;let work=null,f=0;const go=()=>{if(!work)work=cloudWork();else work(f++);if(f<CL.N)setTimeout(go,40);else CL.ready=true};setTimeout(go,0)}
clouds=(old=>(o,D)=>{const X=SX+D.x-o.x,Y=SY+D.y-o.y,vx=cam.x-W/2/cam.z-20,vy=cam.y-H/2/cam.z-20,vw=W/cam.z+40,vh=H/cam.z+40;
  /* sky in every direction but south and, low down, west, where the snow country begins */
  const A=[[X,-1e6,1e6,Y+10580],[-1e6,-1e6,1e6,Y+6500],[X+5670,-1e6,1e6,Y+10920]].map(([a,b,c,d])=>[Math.max(a,vx),Math.max(b,vy),Math.min(c,vx+vw),Math.min(d,vy+vh)]).filter(q=>q[2]>q[0]&&q[3]>q[1]);if(!A.length)return;
  cloudMake();if(!CL.mid[0])return old(o,D);
  const z=cam.z,pat=k=>k.pat||(k.pat=g.createPattern(k,"repeat")),par=CL.flat?0:1,F=Math.floor(time*CL.fps),
   /* k.day: the same bank in the sun, laid over it as the storm clears (storm_end.js) */sun=window.hvSea?hvSea():0,lay=(k,p,dx,dy,ox,oy,al=1)=>{const u=Math.round(((cam.x-X)*p*par+time*dx)/2)*2+ox,v=Math.round(((cam.y-Y)*p*par+time*dy)/2)*2+oy;g.save();g.globalAlpha=al;g.translate(X+u,Y+v);g.scale(2,2);g.fillStyle=pat(k);g.fillRect((vx-X-u)/2-1,(vy-Y-v)/2-1,vw/2+2,vh/2+2);g.restore();return[X+u,Y+v]},both=(k,...a)=>{if(sun<1||!k.day)lay(k,...a,k.day?1-sun*sun:1);if(sun>0&&k.day)lay(k.day,...a,sun)};
  g.save();g.imageSmoothingEnabled=false;g.beginPath();for(const q of A)g.rect(q[0],q[1],q[2]-q[0],q[3]-q[1]);g.clip();
  const L=lay(CL.far,.5,4,1,0,0);if(sun>0&&CL.far.day)lay(CL.far.day,.5,4,1,0,0,sun);
  /* lightning inside the cloud, under the tops, so it lights them from behind */
  if(z>.3&&sun<.55){const w=CL.W*2,h=CL.H*2;g.globalCompositeOperation="lighter";for(let j=Math.floor((vy-L[1])/h);j*h+L[1]<vy+vh;j++)for(let i=Math.floor((vx-L[0])/w);i*w+L[0]<vx+vw;i++)CL.spots.forEach((s,n)=>{const c=time/3.1+((i*7+j*13+n*5)%10+10)%10/10,e=Math.floor(c),r=Math.abs(Math.sin(e*91.7+i*17.3+j*29.1+n*53.9)*4375.5)%1;if(r>.3)return;const t=(c-e)*3.1,a=t<.5?(1-t/.5)*(.55+.45*Math.sin(t*70)):0;if(a<=.02)return;
      const q=calm?.35:1,x=L[0]+i*w+s[0]*2,y=L[1]+j*h+s[1]*2;glow(x,y,190,"#7c86ff",.5*a*q);g.globalAlpha=a*q;const sx=Math.max(0,s[0]-62),sy=Math.max(0,s[1]-40),sw=Math.min(CL.W-sx,124),sh=Math.min(CL.H-sy,80);g.drawImage(CL.bolt,sx,sy,sw,sh,L[0]+i*w+sx*2,L[1]+j*h+sy*2,sw*2,sh*2);g.globalAlpha=1});g.globalCompositeOperation="source-over"}
  both(CL.mid[F%CL.mid.length],.3,13,2,310,170);both(CL.near[F%CL.near.length],.1,30,4,-140,330);g.restore()})(clouds);
