"use strict";
/* MOON STYLE, one slash for each swing of the combo. The third swing keeps the big purple moon (row 2 of slash_anim); the first two are worked out here, pixel by pixel,
   on the same 17 frames of 64: 0-7 sweep in, 8 full, 9-16 break up.
   11 New Moon: a razor of cold silver light, barely there, with a thin echo behind it and glints flung off the tip.
   12 Midnight Prowl: three claw cuts, one after the other, with the moon's phases caught between them. */
STC[11]={d:"#232a6e",m:"#8fb0ff",l:"#f0f6ff"};STC[12]={d:"#3a1488",m:"#8a5cff",l:"#ffd9fb"};
function moonSheet(kind){const N=64,k=document.createElement("canvas");k.width=N*17;k.height=N;const c=k.getContext("2d"),O=30,Q=30,A0=-1.35,A1=2.35,
    PAL=kind==11?["#141a4a","#2f3f9c","#6f92f2","#bcd2ff","#f2f8ff","#ffffff"]:["#1c0b48","#43189c","#7c46f0","#b98bff","#ffd0fa","#ffffff"],
    /* each cut: outer radius, thickness, start and end angle, how late it follows, shade offset */
    CUT=kind==11?[[30,4.6,A0,A1,0,0],[23.5,1.5,A0+.5,A1-.55,.16,-1]]:[[30,4.4,A0+.12,A1-.1,0,0],[22,4,A0+.02,A1-.35,.1,0],[14.2,3.4,A0-.02,A1-.7,.2,0]];
  const noise=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
  for(let f=0;f<17;f++){const X=f*N,px=(x,y,q)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<N&&y<N){c.fillStyle=q;c.fillRect(X+x,y,1,1)}},inn=Math.min(1,(f+1)/7.2),out=f>8?(f-8)/8.4:0;
    for(const[R,T,a0,a1,late,sh]of CUT){const u1=clamp((inn-late)/(1-late),0,1),u0=out?clamp(out*1.25-.18,0,1):0,drift=out*(kind==12?3:1.5);if(u1<=0)continue;
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x-O,dy=y-Q,r=Math.hypot(dx,dy);if(r<R-T-2+drift||r>R+2+drift)continue;let a=Math.atan2(dy,dx);if(a<A0-.4)a+=TAU;const u=(a-a0)/(a1-a0);if(u<0||u>u1)continue;
        /* fat near the leading end while it moves, even once it is whole */
        const lead=u1<1?Math.sin(Math.PI*Math.pow(u/u1,1.7)):Math.sin(Math.PI*Math.pow(u,.95)),th=T*Math.pow(Math.max(0,lead),kind==12?.7:.8)*(1-out*.75),w=(R+drift-r);if(w<-.4||w>th)continue;
        /* the tail goes first, in flakes */
        if(out){const e=noise(x>>1,(y>>1)+R);if(u<u0*(.75+.5*e)||e<out*1.05-.12)continue}
        const v=th<.9?.2:w/th,hot=f>=2&&f<=5&&u>u1-.42;let q=v<.28?4:v<.55?3:v<.8?2:1;if(hot)q=v<.72?5:4;else if(f>=9)q-=1;q+=sh;if(kind==11&&!hot&&v<.3&&noise(x,y)<.1)q=5;px(x,y,PAL[clamp(q,0,5)])}
      /* a dark line under the blade so it reads on snow */
    }
    /* loose light, thrown along the way he cut */
    const G=kind==11?[[.94,34,0],[.72,33,1],[.5,19,2],[.3,33.5,3],[.83,18,4]]:[[.96,33,0],[.62,33.6,2],[.2,33,3]];
    for(const[u,R,s]of G){const t=f/8-u*.9;if(t<0||t>1.05)continue;const a=A0+(A1-A0)*(u+t*.05),rr=R+(R>25?-t*1:t*2),x=O+Math.cos(a)*Math.min(rr,31.5),y=Q+Math.sin(a)*Math.min(rr,31.5),b=t<.25?1:t<.6?2:t<.85?1:0;px(x,y,PAL[5]);for(let i=1;i<=b;i++)for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]])px(x+p*i,y+q*i,PAL[i==1?4:3])}
    /* new moon, half, full: they light up one by one between the claws, then go out */
    if(kind==12)[[.2,0],[.46,1],[.74,2]].forEach(([u,ph],i)=>{const t=(f-2-i*1.4);if(t<0||f>12+i)return;const a=A0+(A1-A0)*u,rr=25.9+out*4,x=Math.round(O+Math.cos(a)*rr),y=Math.round(Q+Math.sin(a)*rr),r=2.6;
        for(let j=-4;j<=4;j++)for(let i2=-4;i2<=4;i2++){const d=Math.hypot(i2,j);if(d>r+1)continue;if(d>r){px(x+i2,y+j,PAL[0]);continue}const lit=ph==2||ph==1&&i2>=0||ph==0&&Math.hypot(i2+1.6,j)>r;px(x+i2,y+j,lit?(t<1.2?"#ffffff":"#fff3c8"):PAL[1])}});
    /* outline: one dark pixel wherever light meets nothing, only while the cut is whole enough to have an edge */
    if(f<13){const m=c.getImageData(X,0,N,N),d=m.data,B=hex(PAL[0]),E=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(d[(y*N+x)*4+3])continue;const n=(p,q)=>p>=0&&q>=0&&p<N&&q<N&&d[(q*N+p)*4+3]>0;if(n(x-1,y)||n(x+1,y)||n(x,y-1)||n(x,y+1))E.push(y*N+x)}for(const i of E){d[i*4]=B[0];d[i*4+1]=B[1];d[i*4+2]=B[2];d[i*4+3]=out?120:215}c.putImageData(m,X,0)}}
  return k}
slashSpr=(f=>(st,...a)=>{if((st==11||st==12)&&!SLASHART[st])SLASHART[st]=moonSheet(st);f(st,...a)})(slashSpr);
/* first swing, second swing; the third, the heavy cut and the spin keep the big moon */
startSlash=(f=>(k,kind="")=>{f(k,kind);const s=k.swL;if(!kind&&s&&s.live&&s.st==2&&k.atkN<2){s.st=11+k.atkN;if(k.atkN==1)s.w*=1.25}})(startSlash);
