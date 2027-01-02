/* On-screen stick and buttons, shown only on touch screens. game.js reads TOUCH through readDev("touch"). */
/* q holds taps until the game has read them; tall is a phone held upright in play, and qy how far the HUD moves down there */
const TOUCH={on:false,tall:false,qy:0,q:{},x:0,y:0,t:false,a:false,h:false,k:false,run:false};
(()=>{
  if(!matchMedia("(any-pointer:coarse)").matches)return;
  const css=document.createElement("style");css.textContent=`
#pad{--u:1px;position:fixed;inset:0;z-index:5;touch-action:none;user-select:none;-webkit-user-select:none;font:calc(20*var(--u))/1 'Jersey 20',system-ui,sans-serif;color:#fff4e0;--l:env(safe-area-inset-left,0px);--r:env(safe-area-inset-right,0px);--b:env(safe-area-inset-bottom,0px);--t:env(safe-area-inset-top,0px)}
#pad>*,a,button{touch-action:none}#pad>*{position:absolute;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
#stick{left:calc(var(--l) + 18*var(--u));bottom:calc(var(--b) + 30*var(--u));width:calc(142*var(--u));height:calc(142*var(--u));border-radius:50%;background:radial-gradient(circle,#2a1a1299 0 38%,#150c0fb0 70%);border:3px solid #a8743a;box-shadow:0 0 0 2px #14080f,inset 0 0 18px #0008}
#nub{position:absolute;left:50%;top:50%;width:44%;height:44%;margin:-22% 0 0 -22%;border-radius:50%;background:radial-gradient(circle at 38% 32%,#ffe9b8,#d9a957 60%,#a8743a);box-shadow:0 3px 0 #14080f}
#pad button{--c:#a8743a;right:calc(var(--r) + var(--x)*var(--u));bottom:calc(var(--b) + var(--y)*var(--u));width:calc(var(--d)*var(--u));height:calc(var(--d)*var(--u));border:3px solid var(--c);background:#1a0f12d0;color:#fff4e0;font:inherit;border-radius:50%;padding:0;margin:0;box-shadow:0 0 0 2px #14080f,0 4px 0 #14080f;text-shadow:0 2px 0 #14080f}
#pad button.dn{background:var(--c);color:#14080f;text-shadow:none;transform:translateY(2px)}
#pad #bT{--x:18;--y:40;--d:106;--c:#ffc84a;font-size:calc(27*var(--u))}
#pad #bA{--x:132;--y:24;--d:76;--c:#6fb7ff;font-size:calc(22*var(--u))}
#pad #bJ{--x:128;--y:108;--d:64;--c:#7fdc8a}
#pad #bH{--x:30;--y:156;--d:78;--c:#ff8a5a;font-size:calc(22*var(--u))}
#pad #bM{--x:113;--y:186;--d:55;font-size:calc(18*var(--u));--c:#b57cff}
#pad #bI{--x:174;--y:190;--d:47;--c:#ff8a1f;font-size:calc(18*var(--u))}
#pad .lf{right:auto;left:calc(var(--l) + var(--x)*var(--u))}
#pad #bK{--x:14;--y:188;--d:52;--c:#ff6b6b;font-size:calc(16*var(--u))}#pad #bK.on{background:#8a1f30}
#pad #bF{--x:71;--y:188;--d:52;--c:#ff8fa3;font-size:calc(16*var(--u))}#pad #bF.no{opacity:.5}
#pad #bX{--x:127;--y:190;--d:45;font-size:calc(13*var(--u))}
#pad .cd{position:relative;overflow:hidden}#pad button>i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(#0000 var(--p,100%),#07040cd0 0);pointer-events:none}#pad button>b{position:relative;font-weight:400}
#pad #bP,#pad #bS{top:calc(var(--t) + 10px);bottom:auto;width:auto;height:44px;border-radius:12px;font-size:21px}
#pad #bP{right:calc(var(--r) + 10px);width:44px}#pad #bP.w{width:auto;padding:0 18px}
#pad #bS{right:auto;left:50%;transform:translateX(-50%);padding:0 22px;background:#ffb070;color:#1a0f0a;--c:#ffe0b0;text-shadow:none}
@media(orientation:landscape){#pad #bS{left:auto;right:calc(var(--r) + 14px);transform:none}}
body.touch{box-sizing:border-box}
@media(orientation:portrait){body.touch{align-items:flex-start!important;padding-top:calc(env(safe-area-inset-top,0px) + 64px)}
 body.tall{padding-top:env(safe-area-inset-top,0px)!important}body.tall canvas#c{max-height:none}
 body.tall #pad #bP{top:auto;bottom:calc(var(--b) + 268*var(--u));right:10px}body.tall.talk #pad #bP{display:none!important}body.tall a[href^="editor"]{display:none}
 body.tall #pgo{top:auto!important;right:auto!important;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + var(--k))}
 body.home{align-items:center!important;padding-top:0}}
/* on the first page everything is tapped, so the stick and the fight buttons stay away */
body.home #stick,body.home #bT,body.home #bA,body.home #bH{display:none}`;
  document.head.append(css);document.body.classList.add("touch");
  const p=document.createElement("div");p.id="pad";const B0=(id,t,c="")=>`<button id="${id}" class="${c}">${t}</button>`;
  p.innerHTML='<div id="stick"><div id="nub"></div></div>'+B0("bT","Attack")+B0("bA","Dodge")+B0("bH","Heavy")+B0("bJ","Jump")+B0("bM","<i></i><b>Moon</b>")+B0("bI","<i></i><b>Fire</b>")+B0("bK","Target","lf")+B0("bF","Fish","lf")+B0("bX","","lf")+B0("bP","II")+B0("bS","Start");
  document.body.append(p);TOUCH.on=true;
  const $=i=>document.getElementById(i),st=$("stick"),nub=$("nub");let id=null;
  const move=e=>{const r=st.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/(R*.72),y=(e.clientY-r.top-R)/(R*.72);const m=Math.hypot(x,y);TOUCH.run=m>1.25;if(m>1){x/=m;y/=m}if(m<.2)x=y=0;TOUCH.x=x;TOUCH.y=y;nub.style.transform=`translate(${x*R*.56}px,${y*R*.56}px)`};
  st.addEventListener("pointerdown",e=>{id=e.pointerId;st.setPointerCapture(id);move(e);e.preventDefault()});
  st.addEventListener("pointermove",e=>{if(e.pointerId==id)move(e)});
  const end=e=>{if(e.pointerId!=id)return;id=null;TOUCH.x=TOUCH.y=0;TOUCH.run=false;nub.style.transform=""};
  st.addEventListener("pointerup",end);st.addEventListener("pointercancel",end);
  /* mn is the moon power, fi the fire stone, sr the next stance */
  for(const[b,k]of[["bT","t"],["bA","a"],["bH","h"],["bK","k"],["bJ","j"],["bM","mn"],["bI","fi"],["bX","sr"]]){const B=$(b),up=()=>{TOUCH[k]=false;B.classList.remove("dn")};
    B.addEventListener("pointerdown",e=>{B.setPointerCapture(e.pointerId);TOUCH[k]=true;TOUCH.q[k]=1;B.classList.add("dn");const a=actx();a.resume&&a.resume();e.preventDefault()});
    B.addEventListener("pointerup",up);B.addEventListener("pointercancel",up)}
  $("bF").addEventListener("pointerdown",e=>{e.preventDefault();touchFish()});
  $("bP").addEventListener("click",()=>togglePause());
  $("bS").addEventListener("click",()=>{const a=actx();a.resume&&a.resume();
    if(state=="menu"&&NET.role!="client"&&!slots.some(q=>q.dev)){slots[0].dev="touch";wearStart(slots[0]);slots[0].ready=true;joined[0]=true}startGame()});
  /* THE SHAPE OF THE PICTURE. A phone held upright gets a picture 800 wide and as tall as the room above the buttons, so everything in a fight is over one and a half times as big.
     Menus, and a phone on its side, keep the usual 1280 by 720. */
  const CTL=262,probe=document.createElement("div");probe.style.cssText="position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";document.body.append(probe);let was="";
  function shape(){if(typeof setView=="undefined"||typeof state=="undefined")return;const w=innerWidth,h=innerHeight,up=h>w,play=state=="play",tall=up&&play,u=up?Math.min(1.3,Math.max(.8,w/393)):Math.min(1.25,Math.max(.74,Math.min(h/390,w/780))),q=getComputedStyle(probe),room=h-parseFloat(q.paddingTop)-parseFloat(q.paddingBottom)-CTL*u,ph=Math.round(Math.min(w*1.5,Math.max(w*.8,room))),key=[w,h,tall,u,ph].join();
    if(key!=was){was=key;p.style.setProperty("--u",u+"px");document.body.style.setProperty("--k",(CTL+6)*u+"px");document.body.classList.toggle("tall",tall);TOUCH.tall=tall;TOUCH.qy=tall?60:0;
      if(tall){setView(800,Math.round(800*ph/w/2)*2);c.style.cssText=`width:${w}px;height:${ph}px;aspect-ratio:auto`}else{setView(1280,720);c.style.cssText=""}}}
  addEventListener("resize",shape);addEventListener("orientationchange",()=>setTimeout(shape,300));
  const show=(b,v)=>{b.style.display=v?"":"none"},label=(b,t)=>{if(b.textContent!=t)b.textContent=t},spin=(b,left,all)=>{b.style.setProperty("--p",left>0?(1-left/all)*100+"%":"100%");label(b.lastChild,left>0?String(Math.ceil(left)):b.id=="bM"?"Moon":"Fire")};
  /* which buttons there are follows what the cat can do; what Attack does follows where he stands */
  const ref=()=>{if(typeof state=="undefined"||typeof STORY=="undefined"||typeof rushKnown=="undefined"||typeof PROV=="undefined")return;shape();const play=state=="play",k=play&&(cats.find(z=>slots[z.i]&&slots[z.i].dev=="touch")||cats[0]),S=STORY.on,go=play&&!paused;
    document.body.classList.toggle("talk",!!(S&&(STORY.talk||STORY.card)));document.body.classList.toggle("home",state=="menu"&&STORY.page=="home"&&!NET.role);
    show($("bJ"),go);show($("bM"),go&&k&&rushKnown(k));show($("bI"),go&&k&&tigerKnown(k));show($("bF"),go&&S);show($("bX"),go&&S&&stOpen().length>1);
    if(go&&k){spin($("bM"),k.rcd||0,rushRest(k));spin($("bI"),k.tcd||0,SM.tcd);if(S){const n=fishCount();label($("bF"),"Fish "+n);$("bF").classList.toggle("no",!n);const s=stOf(k);label($("bX"),"Stance");$("bX").style.setProperty("--c",STANCES[s].col)}}
    label($("bT"),S&&play&&!paused?STORY.talk||STORY.card||STORY.mode=="wake"?"Next":PROV.open=="market"?"Buy":PROV.open?"Eat":STORY.near&&!AMBUSH?"Use":"Attack":"Attack");label($("bA"),S&&PROV.open?"Close":"Dodge")};
  setInterval(ref,100);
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
  setInterval(()=>{$("bS").style.display=state=="play"||document.body.classList.contains("home")?"none":"";$("bS").textContent=state=="over"?"Play again":"Start";$("bP").style.display=state=="play"?"":"none";$("bP").textContent=paused?"Resume":"II";$("bP").setAttribute("aria-label",paused?"Resume":"Pause");$("bP").classList.toggle("w",paused)},120);
})();
