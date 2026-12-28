"use strict";
/* MUSIC. Every note is made here from generated koto, shamisen, flute and taiko sounds, so there are no sound files.
   Layers stack up with the combo: 0 calm koto, 1 drums and bass, 2 shaker, 3 fast koto, 4 shamisen tune, 5 flute on top. */
const MU={vol:(()=>{try{const v=localStorage.getItem("kc_music");return v==null?2:clamp(+v|0,0,3)}catch(e){return 2}})(),on:false,heat:0,step:0,at:0,L:[0,0,0,0,0,0],say:0},MUN=["off","quiet","normal","loud"],MUV=[0,.4,.8,1.25];
const D4=293.66,SC=[0,1,5,7,8];/* the Japanese "in" scale on D */
const deg=n=>D4*Math.pow(2,(SC[((n%5)+5)%5]+12*Math.floor(n/5))/12);
function mkBuf(sec,f){const n=Math.floor(AC.sampleRate*sec),b=AC.createBuffer(1,n,AC.sampleRate),x=b.getChannelData(0);f(x,AC.sampleRate,n);let p=0;for(let i=0;i<n;i++)p=Math.max(p,Math.abs(x[i]));for(let i=0;i<n;i++)x[i]*=Math.min(1,(n-i)/400)/(p||1);return b}
/* a plucked string: a burst of noise going round and round a loop, losing its brightness */
const pluck=(f,damp,soft)=>(x,R,n)=>{const N=Math.round(R/f),q=new Float32Array(N);let l=0;for(let i=0;i<N;i++){const w=Math.random()*2-1;l+=(w-l)*soft;q[i]=l}for(let i=0,j=0;i<n;i++){const k=(j+1)%N;x[i]=q[j];q[j]=(q[j]+q[k])*.5*damp;j=k}};
function muBuild(){MU.on=true;const hit=(f0,f1,d,nz,sec)=>mkBuf(sec,(x,R,n)=>{let ph=0,l=0;for(let i=0;i<n;i++){const t=i/R,f=f1+(f0-f1)*Math.exp(-t*26);ph+=TAU*f/R;l+=(Math.random()*2-1-l)*.18;x[i]=Math.sin(ph)*Math.exp(-t/d)+l*nz*Math.exp(-t*38)}});
  MU.b={koto:mkBuf(1.8,pluck(D4,.9965,.5)),sham:mkBuf(.7,pluck(D4,.985,.95)),taiko:hit(150,58,.24,1.1,1),rim:hit(420,260,.045,1.6,.22),shake:mkBuf(.09,(x,R,n)=>{let a=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;x[i]=(w-a)*Math.pow(1-i/n,2.4);a=w}})};
  MU.f=AC.createBiquadFilter();MU.f.type="lowpass";MU.f.frequency.value=9000;MU.f.Q.value=.4;MU.g=AC.createGain();MU.g.gain.value=0;MU.f.connect(MU.g);MU.g.connect(AC.destination);
  /* a soft echo gives the hall some room */
  const d=AC.createDelay(1),fb=AC.createGain(),lp=AC.createBiquadFilter();d.delayTime.value=.33;fb.gain.value=.34;lp.type="lowpass";lp.frequency.value=2300;MU.e=AC.createGain();MU.e.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(MU.f)}
function play(b,t,v,rate=1,echo=0,pan=0){const s=AC.createBufferSource(),G=AC.createGain();s.buffer=b;s.playbackRate.value=rate;G.gain.value=v;s.connect(G);let o=G;if(pan&&AC.createStereoPanner){o=AC.createStereoPanner();o.pan.value=pan;G.connect(o)}o.connect(MU.f);if(echo){const E=AC.createGain();E.gain.value=echo;G.connect(E);E.connect(MU.e)}s.start(t)}
function hold(t,f,d,v,type,cut,vib){const o=AC.createOscillator(),G=AC.createGain(),q=AC.createBiquadFilter();o.type=type;o.frequency.value=f;q.type="lowpass";q.frequency.value=cut;G.gain.setValueAtTime(.0001,t);G.gain.linearRampToValueAtTime(v,t+Math.min(.09,d*.3));G.gain.setValueAtTime(v,t+d*.65);G.gain.linearRampToValueAtTime(.0001,t+d);
  if(vib){const w=AC.createOscillator(),W=AC.createGain();w.frequency.value=5.2;W.gain.setValueAtTime(0,t);W.gain.linearRampToValueAtTime(f*.011,t+d*.6);w.connect(W);W.connect(o.frequency);w.start(t);w.stop(t+d+.05)}
  o.connect(q);q.connect(G);G.connect(MU.f);if(vib){const E=AC.createGain();E.gain.value=.5;G.connect(E);E.connect(MU.e)}o.start(t);o.stop(t+d+.05)}
/* eight bars: numbers are steps of the scale, . is a rest */
const pat=s=>s.trim().split(/\s+/).map(q=>q=="."?null:+q);
const ROOT=[0,0,4,3,0,0,1,3],
 CALM=["5 . . . . . 8 . . . 7 . . . . .","5 . . . 3 . . . . . . . 4 . . .","9 . . . . . 8 . . . 6 . . . . .","8 . . . . . . . 7 . 6 . . . . .","5 . . . . . 8 . . . 10 . . . . .","9 . . . 8 . . . . . . . 7 . . .","6 . . . . . 8 . . . 9 . . . . .","8 . . . . . . . . . . . 3 . . ."].map(pat),
 TUNE=["5 . 5 6 . 8 . . 7 . 8 . 5 . . .","5 . 5 6 . 8 . 9 . . 8 . 10 . . .","9 . 9 8 . 7 . . 9 . 10 . 9 . 8 .","8 . 7 . 6 . 5 . 3 . . . 3 . 4 .","5 . 5 6 . 8 . . 7 . 8 . 10 . . .","12 . 11 . 10 . 9 . 10 . . 9 8 . 7 .","6 . 6 8 . 9 . . 11 . 10 . 9 . 8 .","8 . . 8 10 . 8 . 13 . . . . . . ."].map(pat),
 HIGH=[[[0,10,8],[8,13,8]],[[0,12,12]],[[0,14,8],[8,13,8]],[[0,13,14]],[[0,10,8],[8,13,8]],[[0,15,12]],[[0,16,8],[8,14,8]],[[0,13,16]]],
 KICK="1 . . . . . .6 . 1 . . .5 . . . .".split(" "),KICK2="1 . . .5 . . .8 . 1 . .6 . .7 . .5 .5".split(" "),FILL=". . . . . . . . 1 . .7 .7 1 .7 1 1".split(" ");
function muStep(t,n,sp){const L=MU.L,b=n%16,bar=Math.floor(n/16)%8,r=ROOT[bar],B=MU.b,boss=MU.boss,h=()=>1+(Math.random()-.5)*.16;
  const c=CALM[bar][b],calm=L[3]>.5?0:1;if(c!=null&&calm)play(B.koto,t,.17*h(),deg(c)/D4,.45,(b%5-2)*.12);
  if(b==0&&bar%2==0){hold(t,deg(r-10),sp*30,.055,"triangle",420);hold(t,deg(r-7),sp*30,.022,"triangle",600)}
  if(L[1]>.03){const v=L[1],K=bar%4==3&&b>7&&L[2]>.4?FILL:L[4]>.4||boss?KICK2:KICK,k=parseFloat(K[b]);if(k>0)play(B.taiko,t,.27*v*k*h(),boss?.84:1);if(b==4||b==12)play(B.rim,t,.13*v*h(),1,.2,.25);
    if([0,3,6,8,11,14].includes(b))hold(t,deg(r-10+(b==14?2:b==6?5:0)),sp*(b%8==0?2.6:1.6),.09*v,"sawtooth",boss?520:360)}
  if(L[2]>.03){play(B.shake,t,(b%4==2?.13:b%2?.045:.075)*L[2]*h(),1,0,-.3);if(b%8==7)play(B.rim,t,.07*L[2],1.5,.2,-.35)}
  if(L[3]>.03){const A=[0,2,3,5,3,2,5,7,8,7,5,3,5,3,2,3][b];play(B.koto,t,(b%4?.13:.19)*L[3]*h(),deg(5+r+A)/D4,.25,b%2?.32:-.32)}
  if(L[4]>.03){const m=TUNE[bar][b];if(m!=null){play(B.sham,t,.36*L[4]*h(),deg(m)/D4,.3,.08);if(boss)play(B.sham,t,.12*L[4],deg(m-5)/D4,0,-.1)}}
  if(L[5]>.03)for(const q of HIGH[bar])if(q[0]==b){hold(t,deg(q[1]),sp*q[2]*.95,.085*L[5],"triangle",2600,1);hold(t,deg(q[1])*2,sp*q[2]*.9,.014*L[5],"sine",4000,1)}}
/* how hot the fight is: the combo lifts it at once, and it cools down slowly so the tune does not cut out */
function muHeat(){if(state!="play")return 0;if(STORY.on)return typeof AMB!="undefined"&&AMB.on?1+(combo>=3)+(combo>=8)+(combo>=15):0;if(PICK.on)return 1;return 1+(combo>=3)+(combo>=8)+(combo>=15)+(combo>=25)}
let muLast=0;
function muTick(){if(!AC||AC.state!="running")return;if(!MU.on){if(!MU.vol)return;muBuild()}
  const now=performance.now(),dt=Math.min(.3,(now-muLast)/1000||.05),t=AC.currentTime;muLast=now;MU.boss=state=="play"&&dogs.some(d=>d.type=="boss"||d.type=="poodle");
  const H=Math.max(muHeat(),MU.boss&&!STORY.on?3:0);MU.heat=H>MU.heat?H:Math.max(H,MU.heat-dt*.42);for(let i=1;i<6;i++){const w=clamp(MU.heat-i+1,0,1);MU.L[i]+=(w-MU.L[i])*(1-Math.exp(-dt*(w>MU.L[i]?5:2.2)))}
  const slowed=chrono>0&&state=="play",quiet=document.hidden&&!NET.role?0:paused?.4:state=="over"?.5:STORY.on&&STORY.talk?.6:1;MU.g.gain.setTargetAtTime(MUV[MU.vol]*quiet,t,.18);MU.f.frequency.setTargetAtTime(paused?650:slowed?520:state=="over"?1100:9500,t,slowed?.05:.25);
  if(!MU.vol){MU.at=0;return}if(MU.at<t-.2){MU.at=t+.06}
  while(MU.at<t+.22){if(MU.step%16==0)MU.bpm=state!="play"?84:STORY.on&&!(typeof AMB!="undefined"&&AMB.on)?76:MU.boss?122:104+Math.min(10,MU.heat*2);const sp=60/(MU.bpm||84)/4;muStep(MU.at+(MU.step%2?sp*.06:0),MU.step,sp);MU.at+=sp;MU.step++}}
setInterval(()=>{try{muTick()}catch(e){MU.err=String(e)}},60);
newGame=(f=>()=>{f();MU.step=0;MU.heat=0})(newGame);
function muSet(d){MU.vol=((MU.vol+d)%4+4)%4;MU.say=1.6;try{localStorage.setItem("kc_music",MU.vol)}catch(e){}const a=actx();a.resume&&a.resume();tone(500+MU.vol*120,.07,"triangle",.04)}
addEventListener("keydown",e=>{if(e.code=="KeyM"&&!e.repeat&&!(e.target.closest&&e.target.closest("input,textarea")))muSet(1)});
/* the line on the pause panel: M, a tap or click, or left and right on a controller */
const muLine=()=>({x:W/2,y:H/2-(STORY.on?48:0)*.62-22+128+(STORY.on?48:0)});
addEventListener("pointerdown",e=>{if(!paused||state!="play"||e.target!==c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,q=muLine();if(Math.abs(x-q.x)<200&&Math.abs(y-6-q.y)<18){muSet(1);e.stopImmediatePropagation();e.preventDefault()}},true);
let muPad=0;
drawPause=(f=>()=>{f();const n=pads().length,q=muLine(),e=back(UI.pauseT/.38,1.5);hintRow((n?"[\u2190] [\u2192]":TOUCH.on?"Tap here.":"[M]")+"  Music: "+MUN[MU.vol],q.x,q.y+(1-e)*-520,19);
  let d=0;for(const p of pads())d=d||((p.buttons[15]&&p.buttons[15].pressed)?1:(p.buttons[14]&&p.buttons[14].pressed)?-1:0);if(d&&d!=muPad)muSet(d);muPad=d})(drawPause);
/* pressing M away from the pause panel says what it did */
const muSay=f=>()=>{f();if(MU.say>0){MU.say-=UI.dt;if(!(paused&&state=="play")){g.save();g.globalAlpha=clamp(MU.say*2,0,1);nine("btn",W/2-110,H-66,220,44,2);txt("Music: "+MUN[MU.vol],W/2,H-37,21,"#ffe6b0");g.restore()}}};
drawCut=muSay(drawCut);drawMenu=muSay(drawMenu);
