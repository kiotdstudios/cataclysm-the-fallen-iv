"use strict";
/* ATTACK HINTS, a choice in the pause panel, for both modes and remembered in this browser. On: boxes, rings and "!" show where a blow will land.
   Off: none of that. The dogs' own moves, the short flash before a blow and its sound are all there is to go by. Falling lightning keeps its circles, since nothing else gives it away. */
const AH={on:(()=>{try{return localStorage.getItem("kc_hints")!="0"}catch(e){return true}})(),pad:0};
function ahSet(){AH.on=!AH.on;try{localStorage.setItem("kc_hints",AH.on?"1":"0")}catch(e){}tone(AH.on?760:420,.07,"triangle",.05)}
drawTele=(f=>d=>{if(AH.on)f(d)})(drawTele);
drawZone=(f=>z=>{if(AH.on||!z.slam)f(z)})(drawZone);
const ahLine=()=>{const q=muLine();return{x:q.x,y:q.y+30}};
drawPause=(f=>()=>{f();const n=pads().length,q=ahLine(),e=back(UI.pauseT/.38,1.5);hintRow((n?"[\u2191] [\u2193]":TOUCH.on?"":"[H]")+"  Attack hints: "+(AH.on?"on":"off"),q.x,q.y+(1-e)*-520,19);
  const p=pads().some(p=>[12,13].some(b=>p.buttons[b]&&p.buttons[b].pressed));if(p&&!AH.pad)ahSet();AH.pad=p})(drawPause);
addEventListener("keydown",e=>{if(e.code=="KeyH"&&!e.repeat&&paused&&state=="play")ahSet()});
addEventListener("pointerdown",e=>{if(!paused||state!="play"||!(e.target===c||e.target.id=="pad"))return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,q=ahLine();if(Math.abs(x-q.x)<230&&Math.abs(y-q.y+6)<15){e.preventDefault();ahSet()}},true);
/* on a phone the pause choices are real buttons, big enough for a thumb */
if(TOUCH.on){const css=document.createElement("style");css.textContent=`#pm{position:fixed;z-index:6;display:none;gap:10px;justify-content:center}
#pm button{position:static!important;height:46px;border-radius:23px!important;padding:0 20px!important;font:700 15px/1 system-ui,sans-serif;border:3px solid #ffd98a88;background:#1a0f0aee;color:#fff4e0;white-space:nowrap}
body.pz #pm{display:flex}body.pz #stick,body.pz #bT,body.pz #bA,body.pz #bH,body.pz #bK{visibility:hidden}
@media(orientation:portrait){#pm{left:0;right:0;top:calc(80px + 56.25vw);flex-direction:column;align-items:center}#pm button{width:250px}}
@media(orientation:landscape){#pm{left:0;right:0;bottom:10px;flex-wrap:wrap}#pm button{height:40px;font-size:13px;padding:0 14px!important}}`;document.head.append(css);
  const d=document.createElement("div");d.id="pm";const mk=(txtf,act)=>{const b=document.createElement("button");b.addEventListener("click",()=>{act();ref()});b.tf=txtf;d.append(b);return b};
  mk(()=>"Attack hints: "+(AH.on?"on":"off"),ahSet);const df=mk(()=>"Difficulty: "+dm().n,()=>{if(STORY.on)dmSet(DM.i+1)});mk(()=>"Music: "+MUN[MU.vol],()=>muSet(1));mk(()=>"Less shake: "+(calm?"on":"off"),()=>{calm=!calm});const fb=mk(()=>"Full screen: "+(fsOn()?"on":"off"),()=>fsToggle()),lv=mk(quitLabel,quitFight);
  const ref=()=>{if(typeof fsHas=="undefined")return;const on=paused&&state=="play"&&!NET.panel;document.body.classList.toggle("pz",on);if(on)for(const b of d.children){const s=b.tf();if(b.textContent!=s)b.textContent=s}fb.style.display=fsHas()?"":"none";lv.style.display=NET.role=="client"?"none":"";df.style.display=STORY.on?"":"none"};document.body.append(d);setInterval(ref,120)}
