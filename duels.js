"use strict";
/* THE HOME MENU'S BACKDROP (Diel 2027-01-01: "have all 4 cats fighting different dogs", "the bg can be the different ones we have so far").
   Four slanted panels, one for each place: Mochi and Crimson Thread in the village, Shadow and Iron Maw in the shrine, Biscuit and Red Hound in Timberfall,
   Cloud and Thunder Maw on Heaven's Divide. The places are views of the real maps (assets/menu), the fighters are the game's own sheets, so nothing here is new art.
   drawDuels(t) is called by the home menu in story_menu.js; t is UI.menuT. */
let drawDuels=()=>{};
const MBG={bg:[],rh:{},ask:0,more:0};
{
  const SL=58,GY=438,P=3.5,ST=[0,1.15,2.3,.6];/* slant, ground, length of one exchange, where each panel starts in it */
  const pic=(u,f)=>{const i=new Image();let n=0;i.onload=()=>f(i);i.onerror=()=>{if(++n<4)setTimeout(()=>i.src=u+"?r="+n,400*n)};i.src=u};
  function ask(){if(!MBG.ask){MBG.ask=1;for(let i=0;i<4;i++)pic("assets/menu/bg"+i+".webp",m=>MBG.bg[i]=m)}
    if(!MBG.more&&setIn("first")){MBG.more=1;tmLoad();for(const n of["idle","slash","hurt"])pic("assets/anim/rh_"+n+".webp",m=>MBG.rh[n]={img:m,n:Math.round(m.naturalWidth/256)})}}
  /* one exchange: the cat cuts and the dog reels, the dog answers and the cat reels, then both swing and the blades meet */
  const beat=q=>q<.85?["a1",q/.85,"hurt",(q-.2)/.5]:q<1.2?["idle",0,"idle",0]:q<2.05?["hurt",(q-1.2-.34)/.42,"atk",(q-1.2)/.85]:q<2.4?["idle",0,"idle",0]:q<3.25?["a2",(q-2.4)/.85,"atk",(q-2.4)/.85]:["idle",0,"idle",0];
  const HIT=[.2,1.54,2.68];
  const sheet=(A,k,u,x,y,f,z)=>{if(u<0||u>=1)k="idle";const S=A[k]||A.idle;if(!S)return false;sprite(S,x,y,f,0,k=="idle"?Math.floor(UI.rt*13)%S.n:at01(S,u),z);return true};
  const DOG=[
    (k,u,x,y)=>AN.poodle&&sheet(AN.poodle,k=="atk"?"slash1":k,u,x,y,-1,2.35),
    (k,u,x,y)=>AN.maw&&sheet(AN.maw,k=="atk"?"slash1":k,u,x+14,y,-1,1.72),
    (k,u,x,y)=>{if(u<0||u>=1)k="idle";const S=MBG.rh[k=="atk"?"slash":k]||MBG.rh.idle;if(!S)return false;const f=k=="idle"?Math.floor(UI.rt*7)%S.n:Math.min(S.n-1,Math.floor(u*S.n)),z=2.05;g.save();g.translate(x+22,y+8);g.scale(-z,z);g.drawImage(S.img,f*256,0,256,160,-128,-154,256,160);g.restore();return true},
    (k,u,x,y)=>{if(!TMI.naturalWidth)return false;const on=u>=0&&u<1,w=on&&k=="atk"?(u<.4?-.2*out3(u/.4):u<.5?lerp(-.2,.2,(u-.4)/.1):.2*(1-(u-.5)/.5)):0,h=on&&k=="hurt"?1-u:0,b=Math.sin(UI.rt*2.6)*.014;
      tmPic(x+2+h*14-w*60,y+6,-1,-w+h*.1,1-b,1+b,1,h>.75?["#ffffff",.8]:null);return true}];
  const CATZ=[2.35,2.35,2.35,2.35],STEEL=["#ffb070","#d9b8ff","#a5dcf5","#fff0a0"],WHO=[0,2,1,3];
  function fight(i,cx){const c=WHO[i],A=wearAn(c,0),q=(UI.rt+ST[i])%P,[ck,cu,dk,du]=beat(q);if(!A||!A.hurt)return;
    const near=q<.85?out3(q/.16)*(1-clamp((q-.5)/.35,0,1)):q>2.4&&q<3.25?out3((q-2.4)/.2)*(1-clamp((q-2.9)/.35,0,1)):0,dn=q>1.2&&q<2.05?out3((q-1.2)/.3)*(1-clamp((q-1.75)/.3,0,1)):0;
    const cr=q>1.54&&q<2.05?Math.sin((q-1.54)/.51*Math.PI)*26:q>2.68&&q<3.25?Math.sin((q-2.68)/.57*Math.PI)*16:0,dr=q>.2&&q<.85?Math.sin((q-.2)/.65*Math.PI)*24:q>2.68&&q<3.25?Math.sin((q-2.68)/.57*Math.PI)*16:0;
    const x=cx-(i==3?104:i?92:84)+near*26-cr,dx=cx+78-dn*26+dr;
    shadow(x,GY+4,44,.45);shadow(dx+(i==3?6:10),GY+4,i?62:44,.45);
    if(!DOG[i](dk,du,dx,GY))return;
    sheet(A,ck=="a1"?"slash1":ck=="a2"?"slash2":ck,ck=="hurt"&&cu>=0?.3+.7*cu:cu/* the first frames of the hurt sheets have a slash drawn into them */,x,GY,1,CATZ[i]);
    const mx=cx+6,my=GY-62;
    HIT.forEach((h,n)=>{const e=(q-h+.06)/.34;if(e>0&&e<1){if(n!=1)slashSpr(c,x+62,my+4,210,n?-.5:.1,1-e*e,1,n?-1:1,Math.min(16,3+Math.floor(e*13)))}
      const s=(q-h)/.3;if(s>0&&s<1){const X=n==0?dx-10:n==1?x+12:mx,o=1-s;glow(X,my,(n==2?130:86)*(.6+s*.6),n==2?"#fff2c0":n?"#ff7a5a":STEEL[i],.75*o);vfx(10,X,my,(n==2?120:84)*(.7+.5*s),i+n+s,o);
        g.fillStyle=n==2?"#fff6d0":"#ffe0a0";for(let j=0;j<9;j++){const a=j*.698+n+i,r=14+out3(s)*(n==2?92:62);g.globalAlpha=o;g.fillRect(Math.round(X+Math.cos(a)*r),Math.round(my+Math.sin(a)*r*.8+s*s*30),4,4)}g.globalAlpha=1}});
    if(i==3){const s=q-2.68;if(s>0&&s<.16){g.globalAlpha=.3*(calm?.3:1);g.fillStyle="#cfe4ff";g.fillRect(cx-300,0,600,H);g.globalAlpha=1}}}
  drawDuels=t=>{ask();g.fillStyle="#0a0610";g.fillRect(0,0,W,H);const pw=W/4;
    for(let i=0;i<4;i++){const e=out3((t-.1-i*.08)/.5);if(e<=0)continue;const x0=i*pw,x1=x0+pw,cx=x0+pw/2,q=(UI.rt+ST[i])%P;let sh=0;for(const h of HIT)if(q>h&&q<h+.18)sh=(1-(q-h)/.18)*(h==HIT[2]?5:2.5);if(calm)sh=0;
      const a=i?x0+SL:-90,b=i?x0-SL:-90,c=i<3?x1+SL:W+90,d=i<3?x1-SL:W+90;
      g.save();g.translate(0,(i%2?1:-1)*(1-e)*H);g.beginPath();g.moveTo(a,0);g.lineTo(c,0);g.lineTo(d,H);g.lineTo(b,H);g.closePath();g.clip();
      g.save();g.translate(rnd(-sh,sh),rnd(-sh,sh));const B=MBG.bg[i];if(B){const z=1.3;g.imageSmoothingEnabled=false;g.drawImage(B,Math.round(cx-B.width*z/2+Math.sin(UI.rt*.22+i)*14),-14,B.width*z,B.height*z)}
      g.fillStyle="#0a06181c";g.fillRect(x0-90,0,pw+180,H);glow(cx,GY-40,230,PC[WHO[i]].col,.16);fight(i,cx);g.restore();g.restore();
      if(i){g.save();g.globalAlpha=e;g.lineCap="butt";for(const[w,k]of[[14,"#0a0610"],[4,"#ffd98a"]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x0+SL,-4);g.lineTo(x0-SL,H+4);g.stroke()}g.restore()}}
    const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,"#07040ec0");v.addColorStop(.28,"#07040e50");v.addColorStop(.42,"#07040e00");v.addColorStop(.6,"#07040e10");v.addColorStop(.72,"#07040e90");v.addColorStop(1,"#07040ee0");g.fillStyle=v;g.fillRect(0,0,W,H)};
}
