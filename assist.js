"use strict";
/* ATTACK HINTS, a choice in the pause panel, for both modes and remembered in this browser. On: boxes, rings and "!" show where a blow will land.
   Off: none of that. The dogs' own moves, the short flash before a blow and its sound are all there is to go by. Falling lightning keeps its circles, since nothing else gives it away. */
const AH={on:(()=>{try{return localStorage.getItem("kc_hints")!="0"}catch(e){return true}})(),pad:0};
function ahSet(){AH.on=!AH.on;try{localStorage.setItem("kc_hints",AH.on?"1":"0")}catch(e){}tone(AH.on?760:420,.07,"triangle",.05)}
drawTele=(f=>d=>{if(AH.on)f(d)})(drawTele);
drawZone=(f=>z=>{if(AH.on||!z.slam)f(z)})(drawZone);
drawPause=(f=>()=>{f();pauseLine("hints",pads().length?"[\u2191] [\u2193]":TOUCH.on?"":"[H]","Attack hints",AH.on?"on":"off");
  const p=pads().some(p=>[12,13].some(b=>p.buttons[b]&&p.buttons[b].pressed));if(p&&!AH.pad)ahSet();AH.pad=p})(drawPause);
addEventListener("keydown",e=>{if(e.code=="KeyH"&&!e.repeat&&paused&&state=="play")ahSet()});
addEventListener("pointerdown",e=>{if(!paused||state!="play"||!(e.target===c||e.target.id=="pad"))return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;if(pauseHit("hints",x,y)){e.preventDefault();ahSet()}},true);
/* on a phone the pause choices are real buttons, big enough for a thumb */
if(TOUCH.on){const css=document.createElement("style");css.textContent=`#pm{position:fixed;z-index:6;display:none;gap:10px;justify-content:center}
#pm button{height:48px;border-radius:12px;padding:0 12px;font:20px/1 'Jersey 20',system-ui,sans-serif;border:3px solid #a8743a;box-shadow:0 0 0 2px #14080f;background:#1a0f12f0;color:#fff4e0;white-space:nowrap}
#pm button:last-child{border-color:#ff6b6b}
body.pz #pm{display:flex}body.pz #stick,body.pz #pad button:not(#bP){display:none!important}
@media(orientation:portrait){#pm{display:none;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);grid-template-columns:1fr 1fr}body.pz #pm{display:grid}#pm button:last-child{grid-column:1/-1}body.pz #pad #bP{--c:#ffc84a;right:12px!important;left:12px;width:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 262px)!important}}
@media(orientation:landscape){#pm{left:12px;right:12px;bottom:10px;flex-wrap:wrap}#pm button{height:40px;font-size:17px}}`;document.head.append(css);
  const d=document.createElement("div");d.id="pm";const mk=(txtf,act)=>{const b=document.createElement("button");b.addEventListener("click",()=>{act();ref()});b.tf=txtf;d.append(b);return b};
  mk(()=>"Attack hints: "+(AH.on?"on":"off"),ahSet);const df=mk(()=>"Difficulty: "+dm().n,()=>{if(STORY.on)dmSet(DM.i+1)});mk(()=>"Music: "+MUN[MU.vol],()=>muSet(1));mk(()=>"Less shake: "+(calm?"on":"off"),()=>{calm=!calm});const fb=mk(()=>"Full screen: "+(fsOn()?"on":"off"),()=>fsToggle()),lv=mk(quitLabel,quitFight);
  const ref=()=>{if(typeof fsHas=="undefined")return;const on=paused&&state=="play"&&!NET.panel;document.body.classList.toggle("pz",on);if(on)for(const b of d.children){const s=b.tf();if(b.textContent!=s)b.textContent=s}fb.style.display=fsHas()?"":"none";lv.style.display=NET.role=="client"?"none":"";df.style.display=STORY.on?"":"none"};document.body.append(d);setInterval(ref,120)}
