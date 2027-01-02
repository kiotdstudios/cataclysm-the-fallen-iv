"use strict";
/* THE SOUND OF THE MOUNTAIN, made here like everything else, no sound files. The river is heard from the side it lies on and swells as he comes near; wind breathes over it;
   paws crunch in snow, knock on planks and click on stone; and dogs growl from wherever they are, so a careful player hears them first. */
const AB={n:null,step:0,x:0,y:0,gt:2,ct:1};
function abBuild(){const a=actx(),mk=(sec,f)=>{const b=a.createBuffer(1,Math.floor(a.sampleRate*sec),a.sampleRate),x=b.getChannelData(0);let l=0,m=0;for(let i=0;i<x.length;i++){const w=Math.random()*2-1;l+=(w-l)*f;m+=(l-m)*f;x[i]=m*3.2}const n=Math.floor(a.sampleRate*.25);for(let i=0;i<n;i++)x[i]=x[i]*(i/n)+x[x.length-n+i]*(1-i/n);return b},
  loop=(b,type,fr,q,len)=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g0=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;s.buffer=b;s.loop=true;s.loopEnd=len-.25;f.type=type;f.frequency.value=fr;f.Q.value=q;g0.gain.value=0;s.connect(f);f.connect(g0);if(p){g0.connect(p);p.connect(BUS)}else g0.connect(BUS);s.start();return{f,g:g0.gain,p:p&&p.pan}};
  const A=mk(5,.55),B=mk(7,.12);AB.n={river:loop(A,"bandpass",620,.45,5),deep:loop(B,"lowpass",240,.3,7),wind:loop(B,"bandpass",340,1.1,7)}}
const abSet=(p,v,t=.25)=>p&&p.setTargetAtTime(v,AC.currentTime,t);
const panOf=x=>clamp((x-cam.x)/620,-.85,.85);
/* how far to the nearest water, and where it is */
let BANKS=null;/* left and right bank for every 24 pixels of the map, read off the painted water */
function banks(){if(BANKS||!WET.M)return BANKS;BANKS=[];for(let y=0;y<=1248;y+=24){const r=Math.min(WET.h-1,y>>1);let a=-1,b=-1;for(let x=0;x<WET.w;x++)if(WET.M[r*WET.w+x]==1){if(a<0)a=x;b=x}BANKS.push(a<0?null:[WET.x*2+a*2,WET.x*2+b*2])}return BANKS}
function nearWater(x,y){const B=banks();let bs=1e9,bx=x;if(B)B.forEach((r,i)=>{if(!r)return;const X=clamp(x,r[0],r[1]),q=Math.hypot(X-x,i*24-y);if(q<bs){bs=q;bx=(r[0]+r[1])/2}});return[bs,bx]}
function growl(d,q){try{const a=actx(),t=a.currentTime,o=a.createOscillator(),l=a.createOscillator(),lg0=a.createGain(),f=a.createBiquadFilter(),G=a.createGain(),p=a.createStereoPanner&&a.createStereoPanner(),D=rnd(.7,1.2),F=d.type=="maw"?38:d.type=="breaker"?48:d.type=="poodle"?92:74,v=.16*Math.pow(1-q/430,1.3)*(d.nap?.8:1);
  o.type="sawtooth";o.frequency.setValueAtTime(F,t);o.frequency.linearRampToValueAtTime(F*1.25,t+D*.4);o.frequency.linearRampToValueAtTime(F*.8,t+D);l.frequency.value=rnd(21,28);lg0.gain.value=.5;f.type="lowpass";f.frequency.value=d.type=="poodle"?620:420;G.gain.setValueAtTime(.0001,t);G.gain.linearRampToValueAtTime(v,t+.12);G.gain.linearRampToValueAtTime(.0001,t+D);
  const am=a.createGain();am.gain.value=.55;l.connect(lg0);lg0.connect(am.gain);o.connect(f);f.connect(am);am.connect(G);if(p){p.pan.value=panOf(d.x);G.connect(p);p.connect(BUS)}else G.connect(BUS);o.start();l.start();o.stop(t+D);l.stop(t+D)}catch(e){}}
/* what is under his paws */
function groundAt(x,y){if(STORY.room=="throne")return"stone";if(STORY.room=="divide")return y>10900?"wood":"stone";if(STORY.room=="stair"){if(x>1010&&x<1285&&y>405&&y<490||x>990&&x<1206&&y>1000&&y<1055)return"wood";if(Math.hypot(x-1778,(y-1045)*1.5)<215)return"stone";if(x<600&&y>120&&y<560&&x<390||x>455&&x<880&&y>690&&y<1040&&!(x<640&&y>880))return"stone";return"snow"}if(STORY.room=="pass")return psYard(x,y)?"stone":"snow";return STORY.room=="village"?"stone":"wood"}
function abStep(dt){const k=cats[0],on=STORY.on&&state=="play"&&!paused&&k;if(!AC||AC.state!="running")return;if(!AB.n){if(!on)return;abBuild()}const N=AB.n,out=STORY.room=="stair"||STORY.room=="village"||STORY.room=="pass";
  if(!on||STORY.card){for(const n in N)abSet(N[n].g,0,.15);return}
  const x=k.x-SX,y=k.y-SY,gust=.6+.4*Math.sin(time*.23+Math.sin(time*.11)*2);abSet(N.wind.g,(out?.055:.016)*gust,.6);abSet(N.wind.f.frequency,out?300+190*gust:180,.6);abSet(N.wind.p,Math.sin(time*.13)*.4,.8);
  if(STORY.room=="stair"){const[q,wx]=nearWater(x,y),u=Math.pow(clamp(1-q/640,0,1),1.7),fall=clamp(1-Math.hypot(x-1080,y-730)/420,0,1),duck=(STORY.talk?.45:1)*(window.AMBUSH?.26:.4);/* the river sits under the music, and lower still in a fight */abSet(N.river.g,(.17*u+.08*fall)*duck);abSet(N.deep.g,(.2*u+.12*fall)*duck);abSet(N.river.f.frequency,520+500*u);const p=clamp((SX+wx-cam.x)/560,-.8,.8)*(1-.6*u);abSet(N.river.p,p);abSet(N.deep.p,p*.6)}
  else if(STORY.room=="falls"){const q=Math.hypot(x-CASC.foot[0],(y-CASC.foot[1])*1.2),u=Math.pow(clamp(1-q/900,0,1),1.5),duck=STORY.talk?.45:window.AMBUSH?.3:.5;abSet(N.river.g,.26*u*duck);abSet(N.deep.g,.34*u*duck);abSet(N.river.f.frequency,620+700*u);const p=clamp((SX+CASC.foot[0]-cam.x)/620,-.8,.8)*(1-.6*u);abSet(N.river.p,p);abSet(N.deep.p,p*.6)}
  else{abSet(N.river.g,0);abSet(N.deep.g,0)}
  /* paws */
  const v=Math.hypot(k.vx,k.vy);if(v>40&&!k.down&&!(k.dash>0)&&!k.rush)AB.step+=v*dt;const len=v>300?62:46;if(AB.step>len){AB.step=0;const G=groundAt(x,y),l=clamp(v/420,.4,1);if(G=="snow"){noise(.07,.042*l,rnd(1500,2100));noise(.05,.026*l,rnd(3200,4200))}else if(G=="wood"){tone(rnd(120,150),.07,"triangle",.07*l,-50);noise(.03,.02*l,700)}else noise(.035,.03*l,rnd(2400,3000))}
  /* dogs */
  AB.gt-=dt;if(AB.gt<=0){let b=null,bs=430;for(const d of dogs){if(d.dead||!d.gm)continue;const q=dist(d,k);if(q<bs){bs=q;b=d}}if(b){growl(b,bs);AB.gt=rnd(1.8,3.6)*(b.nap?1:.75)}else AB.gt=.5}
  /* lanterns spit now and then */
  AB.ct-=dt;if(AB.ct<=0){AB.ct=rnd(.15,.7);if(STORY.room=="stair"&&ROOMS.stair.lamps.some(a=>Math.hypot(a[0]-x,a[1]+44-y)<120))noise(.02,rnd(.01,.03),rnd(2600,5200))}}
{let last=0;const f0=frame;frame=t=>{f0(t);const n=performance.now();try{abStep(clamp((n-last)/1000,0,.05))}catch(e){}last=n}}
/* steel rings a little longer than it used to */
SFX.parry=(f=>()=>{f();tone(3120,.5,"sine",.03);tone(4680,.34,"sine",.018);tone(1560,.28,"triangle",.025)})(SFX.parry);
