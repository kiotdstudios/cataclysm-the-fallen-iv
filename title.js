"use strict";
/* THE TITLE OPENER, once per visit. Shadow waits in the burnt village; any key, button or tap makes him draw, and his slash cuts the screen open onto the title,
   which then slides up into the home menu. Any press after that skips it. The first press is also what lets the browser play sound.
   Not shown when a link goes straight somewhere (?join, ?opening) or with ?notitle, which the tests use. */
/* where the logo rests on the home menu, and how big: clear of the fights under it */
const LOGO={z:.84,y:90},homeLogo=t=>{g.save();g.translate(W/2,LOGO.y);g.scale(LOGO.z,LOGO.z);g.translate(-W/2,-104);drawTitle(t);g.restore()};
const OPN={on:!/[?&](join|opening|notitle|try)\b/.test(location.search),t:0,a:0,v:0,go:false,end:0,set:false,pd:null};
{
  const CUT=3,T0=CUT+.46,OUT=T0+2.5,TR=.6;
  const snow=[...Array(110)].map((_,i)=>({x:Math.random()*W,y:Math.random()*H,z:.4+Math.random()*1.3,p:Math.random()*6})),emb=[...Array(46)].map(()=>({x:Math.random()*W,y:Math.random()*H,z:.5+Math.random(),p:Math.random()*6}));
  const snap=document.createElement("canvas");snap.width=W;snap.height=H;const sx=snap.getContext("2d");let fired={},bare=false;
  const once=(k,t,at,f)=>{if(t>=at&&!fired[k]){fired[k]=1;f()}};
const cover=(im,z,ox,oy)=>{const s=Math.max(W/im.width,H/im.height)*z;g.imageSmoothingEnabled=false;g.drawImage(im,W/2-im.width*s/2+ox,H/2-im.height*s/2+oy,im.width*s,im.height*s)};
const vig=(a,b)=>{const v=g.createRadialGradient(W/2,H*.52,H*.2,W/2,H*.52,W*.62);v.addColorStop(0,a);v.addColorStop(1,b);g.fillStyle=v;g.fillRect(0,0,W,H)};
const flakes=(t,al)=>{g.fillStyle="#eef4ff";for(const f of snow){const y=(f.y+t*62*f.z)%(H+20)-10,x=(f.x+Math.sin(t*.9+f.p)*16-t*22*f.z+W*4)%W;g.globalAlpha=al*Math.min(1,f.z*.7);const s=f.z>1.2?4:f.z>.8?3:2;g.fillRect(Math.round(x),Math.round(y),s,s)}g.globalAlpha=1};
const embers=(t,al)=>{for(const f of emb){const y=H-((f.y+t*70*f.z)%(H+40))+10,x=f.x+Math.sin(t*1.6*f.z+f.p)*26,a=al*(.5+.5*Math.sin(t*7+f.p));glow(x,y,11*f.z,"#ff8a3a",a*.7);g.globalAlpha=a;g.fillStyle="#ffd9a0";g.fillRect(x-1.5,y-1.5,3,3);g.globalAlpha=1}};
function scene(t){g.fillStyle="#05030a";g.fillRect(0,0,W,H);const V=STORY.img.village_scene;if(V&&V.width)cover(V,1.32+.05*t,30-t*10,46);g.fillStyle="#0a08187a";g.fillRect(0,0,W,H);
  const dr=clamp((t-1.75)/.95,0,1);glow(W/2,430,430+90*dr,"#8a5cff",.22+.34*dr);vig("#0000","#04020af2");flakes(OPN.a,.75);
  const A=wearAn(2,0),y=600,wu=clamp((t-2.3)/.6,0,1),hitS=t>CUT?Math.exp(-(t-CUT)*8):0,ju=dr*dr*2.4*(t<CUT)+hitS*11;
  g.save();g.translate(W/2+rnd(-hitS,hitS)*(calm?2:9),430+rnd(-hitS,hitS)*(calm?2:7));const zz=1+.1*wu*wu*(t<CUT?1:Math.exp(-(t-CUT)*5))+hitS*.05;g.scale(zz,zz);g.translate(-W/2,-430);
  g.fillStyle="#0009";g.beginPath();g.ellipse(W/2,y+14,120,24,0,0,TAU);g.fill();
  if(dr>0&&t<CUT)for(let i=0;i<11;i++){const a=i*TAU/11+t*2.6,r=(1-((t*1.6+i*.37)%1))*250;glow(W/2+Math.cos(a)*r,470+Math.sin(a)*r*.7,20,"#c79aff",dr*.85)}
  /* breathe, sink into the stance, coil, then the real slash: blade low on the left to high on the right */
  let an="idle",f=Math.floor(OPN.a*13)%24;if(t>1.55){an="charge";f=Math.min(6,Math.floor((t-1.55)*13))}
  if(t>2.45){an="slash1";f=t<2.93?3:t<2.965?4:t<CUT?5:t<CUT+.07?6:t<CUT+.13?7:t<CUT+.19?8:10}
  if(t>1.9&&t<2.93)glow(W/2+(t<2.45?20:-150),t<2.45?560:470,70+70*dr,"#b57cff",dr*.8);
  if(A&&A[an])sprite(A[an],W/2+rnd(-ju,ju)*(t<CUT?1:0),y,0,1,f,5.2);
  if(t>2.94&&t<CUT+.34){const u=(t-2.94)/.4,al=1-clamp((u-.3)/.7,0,1);g.save();g.globalCompositeOperation="lighter";for(const[z,q]of[[620,.9],[500,.6]])vfx(2,W/2-10,470,z*(.8+.25*out3(u*2)),.9-1.5*out3(u*2.2),al*q);g.restore();vfx(10,W/2+150,300,260*(1-u*.4),t*3,al)}
  g.restore();
  const bar=62;g.fillStyle="#000";g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar);
  const k=1-clamp((OPN.v-.05)/.6,0,1);if(k>0){g.globalAlpha=k;g.fillStyle="#000";g.fillRect(0,0,W,H);g.globalAlpha=1}}
function title(t,logo=true){/* t since the cut */const S=STORY.img.stair_scene;g.fillStyle="#07040e";g.fillRect(0,0,W,H);if(S&&S.width)cover(S,1.25+.018*t,-50+t*7,-30);g.fillStyle="#0b0618a8";g.fillRect(0,0,W,H);
  glow(W/2,350,640,"#7a3cff",.3+.05*Math.sin(t*2));glow(W/2,380,440,"#ff7a2a",.2*clamp(t-.4,0,1));vig("#0000","#04020aee");
  drawLanterns();flakes(OPN.a,.55);embers(t,clamp(t*2,0,1));
  const hit=t>.5?Math.exp(-(t-.5)*7)*12:0,h2=t>1.45?Math.exp(-(t-1.45)*9)*7:0,z=1.27+.012*t;
  if(logo){g.save();g.translate(W/2+rnd(-h2,h2),342+rnd(-h2,h2));g.scale(z,z);g.translate(-W/2,-104);drawTitle(t);g.restore()}
  if(hit>1){g.globalAlpha=Math.min(calm?.15:.6,hit/14);g.fillStyle="#fff";g.fillRect(0,0,W,H);g.globalAlpha=1}}
function split(t){if(t>1.15)return;const p=clamp(t/.7,0,1),e=in3(clamp((t-.4)/.62,0,1)),sl=5*clamp((t-.3)/.1,0,1),L=1300,ang=-.3,ca=Math.cos(ang),sa=Math.sin(ang);
  for(const s of[-1,1]){g.save();g.translate(W/2-sa*s*e*780+ca*s*sl,H/2-150+ca*s*e*820+sa*s*sl);g.rotate(s*e*.13);g.beginPath();g.moveTo(-ca*L,-sa*L);g.lineTo(ca*L,sa*L);g.lineTo(ca*L-sa*s*L,sa*L+ca*s*L);g.lineTo(-ca*L-sa*s*L,-sa*L+ca*s*L);g.clip();g.drawImage(snap,-W/2,-H/2+150,W,H);g.restore()}
  const a=1-clamp((p-.15)/.5,0,1);if(a>0){const q=out3(p/.18);g.save();g.translate(W/2,H/2-150);g.rotate(ang);glow(-L+2*L*q,0,260*a,"#b57cff",a);g.fillStyle="#c79aff";g.globalAlpha=a*.7;g.beginPath();g.moveTo(-L,0);g.lineTo(-L+2*L*q,-26*a);g.lineTo(-L+2*L*q,26*a);g.fill();g.fillStyle="#fff";g.globalAlpha=a;g.beginPath();g.moveTo(-L,0);g.lineTo(-L+2*L*q,-11*a);g.lineTo(-L+2*L*q,11*a);g.fill();g.restore()}}
const drum=(v,f=78)=>{tone(f,.55,"sine",v,-34);tone(f*1.9,.16,"triangle",v*.4,-60);noise(.09,v*.35,260)};

  function cues(t){once("d2",t,1.75,()=>{drum(.27,70);tone(180,1.15,"sine",.07,640);tone(270,1.15,"triangle",.03,960)});once("d3",t,2.2,()=>drum(.2,74));once("d4",t,2.47,()=>{drum(.22,78);noise(.12,.06,900)});
  once("cut",t,CUT,()=>{SFX.rush();SFX.slash(2);noise(.35,.18,3400);noise(.6,.1,1500);tone(3100,.9,"sine",.05,-600)});
  once("open",t,CUT+.42,()=>{noise(.6,.14,240);drum(.3,54);tone(120,.7,"sawtooth",.05,-70)});const u=t-T0;once("cl",u,.5,()=>{SFX.parry();SFX.boom();drum(.34,60)});for(let i=0;i<9;i++)once("l"+i,u,.6+i*.05,()=>tone(190+i*26,.12,"triangle",.07,-60));once("bn",u,1.4,()=>{drum(.34,58);noise(.3,.1,300)});}
  const css=document.createElement("style");css.textContent="body.opening #pad>*,body.opening #nb{display:none!important}";document.head.append(css);
  const done=()=>{OPN.on=false;OPN.set=true;document.body.classList.remove("opening")};
  function press(){const a=actx();a.resume&&a.resume();if(!OPN.go){if(OPN.v<.5)return;OPN.go=true;OPN.t=1.5}else if(OPN.t>1.85&&OPN.t<OUT){done();UI.menuT=1.05;tone(520,.08,"triangle",.05,160)}}
  if(OPN.on){document.body.classList.add("opening");
    const live=()=>OPN.on&&state=="menu"&&!stillLoading();
    addEventListener("keydown",e=>{if(!live()||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key))return;e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)press()},true);
    addEventListener("pointerdown",e=>{if(!live())return;e.stopImmediatePropagation();e.preventDefault();press()},true)}
  menuInput=(f=>()=>{if(!OPN.on){f();return}
    /* keep reading every device, so a button still held down does not pick something the moment the menu appears */
    for(const d of allDevs())readDev(d);const b=pads().some(p=>p.buttons.some(q=>q.pressed));if(b&&OPN.pd===false)press();OPN.pd=b})(menuInput);
  drawTitle=(f=>t=>{if(OPN.hide)return;f(OPN.set?t+10:t)})(drawTitle);
  muHeat=(f=>()=>OPN.on&&state=="menu"&&OPN.t>CUT?4:f())(muHeat);
  drawMenu=(f=>()=>{if(!OPN.on){f();return}
    const dt=UI.dt;OPN.a+=dt;const V=STORY.img.village_scene;if(V&&V.width||OPN.a>3)OPN.v+=dt;OPN.t=OPN.go?OPN.t+dt:Math.min(1.2,OPN.t+dt);const t=OPN.t;g.save();g.setTransform(c.width/W,0,0,c.height/H,0,0);g.globalAlpha=1;
    if(OPN.go)cues(t);UI.menuT=.95;
    if(t<CUT)scene(t);
    else if(t<OUT){if(t<CUT+1.15){scene(t);sx.drawImage(c,0,0,W,H)}title(t-T0);split(t-CUT);const fl=1-clamp((t-CUT)/.12,0,1);if(fl>0&&!calm){g.globalAlpha=fl*.55;g.fillStyle="#e9d8ff";g.fillRect(0,0,W,H);g.globalAlpha=1}}
    else{/* the logo climbs to its place while the menu fades in under it */
      if(!bare){bare=true;title(t-T0,false);sx.globalAlpha=1;sx.drawImage(c,0,0,W,H)}
      const p=clamp((t-OUT)/TR,0,1),e=p*p*(3-2*p),z=lerp(1.27+.012*(t-T0),LOGO.z,e);UI.menuT=.95+(t-OUT);OPN.hide=true;f();OPN.hide=false;
      g.save();g.globalAlpha=1-e;g.drawImage(snap,0,0,W,H);g.restore();g.save();g.translate(W/2,lerp(342,LOGO.y,e));g.scale(z,z);g.translate(-W/2,-104);drawTitle(t-T0);g.restore();if(p>=1)done()}
    if(!OPN.go&&OPN.v>.8){g.save();g.globalAlpha=clamp((OPN.v-.8)*2,0,1)*(.8+.2*Math.sin(OPN.a*3.4));txt(TOUCH.on?"Tap to begin":"Press any button",W/2,H-22,28,"#ffe6b0");g.restore()}
    g.restore()})(drawMenu);
}
