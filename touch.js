/* On-screen stick and buttons, shown only on touch screens. game.js reads TOUCH through readDev("touch"). */
const TOUCH={on:false,x:0,y:0,t:false,a:false,h:false,k:false,run:false};
(()=>{
  if(!matchMedia("(any-pointer:coarse)").matches)return;
  const css=document.createElement("style");css.textContent=`
#pad{position:fixed;inset:0;z-index:5;touch-action:none;user-select:none;-webkit-user-select:none;font:700 15px/1 system-ui,sans-serif;color:#fff4e0}
#pad>*,a,button{touch-action:none}#pad>*{position:absolute;-webkit-tap-highlight-color:transparent}
#stick{left:22px;bottom:26px;width:136px;height:136px;border-radius:50%;background:#1a0f0a88;border:3px solid #ffd98a66}
#nub{position:absolute;left:38px;top:38px;width:60px;height:60px;border-radius:50%;background:#ffd98acc}
#pad button{border:3px solid #ffd98a88;background:#1a0f0a99;color:#fff4e0;font:inherit;border-radius:50%;padding:0;margin:0}
#pad button.dn{background:#ffb070dd;color:#1a0f0a}
#bT{right:24px;bottom:34px;width:108px;height:108px;font-size:18px!important}
#bA{right:142px;bottom:22px;width:78px;height:78px}
#bH{right:36px;bottom:156px;width:84px;height:84px}
#bK{right:140px;bottom:112px;width:66px;height:66px;font-size:13px!important}#pad #bK.on{border-color:#ff6b6b;background:#5a1420cc}
#bP,#bS{top:12px;height:44px;border-radius:22px!important;min-width:84px;padding:0 16px!important}
#bP{right:14px}#bS{left:50%;transform:translateX(-50%);background:#ffb070ee!important;color:#1a0f0a!important}
@media(orientation:landscape){#bS{left:auto;right:14px;transform:none}}
@media(orientation:portrait){body.touch{align-items:flex-start!important;padding-top:64px;box-sizing:border-box}}`;
  document.head.append(css);document.body.classList.add("touch");
  const p=document.createElement("div");p.id="pad";
  p.innerHTML='<div id="stick"><div id="nub"></div></div><button id="bT">Attack</button><button id="bA">Dodge</button><button id="bH">Heavy</button><button id="bK">Target</button><button id="bP">Pause</button><button id="bS">Start</button>';
  document.body.append(p);TOUCH.on=true;
  const $=i=>document.getElementById(i),st=$("stick"),nub=$("nub");let id=null;
  const move=e=>{const r=st.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/(R*.72),y=(e.clientY-r.top-R)/(R*.72);const m=Math.hypot(x,y);TOUCH.run=m>1.25;if(m>1){x/=m;y/=m}if(m<.2)x=y=0;TOUCH.x=x;TOUCH.y=y;nub.style.transform=`translate(${x*40}px,${y*40}px)`};
  st.addEventListener("pointerdown",e=>{id=e.pointerId;st.setPointerCapture(id);move(e);e.preventDefault()});
  st.addEventListener("pointermove",e=>{if(e.pointerId==id)move(e)});
  const end=e=>{if(e.pointerId!=id)return;id=null;TOUCH.x=TOUCH.y=0;TOUCH.run=false;nub.style.transform=""};
  st.addEventListener("pointerup",end);st.addEventListener("pointercancel",end);
  for(const[b,k]of[["bT","t"],["bA","a"],["bH","h"],["bK","k"]]){const B=$(b),up=()=>{TOUCH[k]=false;B.classList.remove("dn")};
    B.addEventListener("pointerdown",e=>{B.setPointerCapture(e.pointerId);TOUCH[k]=true;B.classList.add("dn");const a=actx();a.resume&&a.resume();e.preventDefault()});
    B.addEventListener("pointerup",up);B.addEventListener("pointercancel",up)}
  $("bP").addEventListener("click",()=>togglePause());
  $("bS").addEventListener("click",()=>{const a=actx();a.resume&&a.resume();
    if(state=="menu"&&NET.role!="client"&&!slots.some(q=>q.dev)){slots[0].dev="touch";wearStart(slots[0]);slots[0].ready=true;joined[0]=true}startGame()});
  addEventListener("contextmenu",e=>e.preventDefault());
  /* two thumbs or a quick double tap must never zoom the page: iPhones ignore the zoom setting in the page header */
  const no=e=>{if(e.cancelable)e.preventDefault()},O={passive:false},ui=e=>e.target.closest&&e.target.closest("input,a,button,#np");let lt=0;
  for(const n of["gesturestart","gesturechange","gestureend","dblclick"])document.addEventListener(n,no,O);
  document.addEventListener("touchmove",e=>{if(e.touches.length>1||e.target.id=="pad"||e.target===c||e.target.closest&&e.target.closest("#stick"))no(e)},O);
  document.addEventListener("touchend",e=>{const t=performance.now();if(t-lt<350&&!ui(e))no(e);lt=t},O);
  /* and if it is zoomed anyway, put it back: changing the header makes the browser lay the page out again at normal size */
  const vp=document.querySelector("meta[name=viewport]"),V=window.visualViewport,base=vp.content;let bt=0;
  const fix=()=>{if(!V||V.scale<1.02||performance.now()-bt<700||document.activeElement&&document.activeElement.tagName=="INPUT")return;bt=performance.now();vp.content="width=device-width,initial-scale=1.0001,minimum-scale=1,maximum-scale=1.0001,user-scalable=no";setTimeout(()=>{vp.content=base;scrollTo(0,0)},60)};
  if(V)V.addEventListener("resize",()=>setTimeout(fix,120));setInterval(fix,900);addEventListener("orientationchange",()=>setTimeout(fix,400));
  setInterval(()=>{$("bS").style.display=state=="play"?"none":"";$("bS").textContent=state=="over"?"Play again":"Start";$("bP").style.display=state=="play"?"":"none";$("bP").textContent=paused?"Resume":"Pause"},120);
})();
