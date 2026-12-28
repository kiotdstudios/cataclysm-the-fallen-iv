"use strict";
/* FULL SCREEN: Z or a click on the corner button on the menus, and a line in the pause panel (R1 on a controller, a button on phones).
   Browsers only allow it after a key, click or tap, so a controller press may be refused; then a short note says how.
   iPhones have no full screen for web pages at all. There the page can be added to the Home Screen, which opens it without the browser bars. */
const FS={say:0,msg:"",pad:true,ok:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),ios:/iPhone|iPod/.test(navigator.userAgent),app:matchMedia("(display-mode: standalone),(display-mode: fullscreen)").matches||!!navigator.standalone};
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),fsHas=()=>FS.ok||FS.ios&&!FS.app&&!/claude/.test(location.hostname);
const fsNote=m=>{FS.msg=m;FS.say=5};
function fsToggle(){
  if(!FS.ok){if(FS.ios)fsNote("On iPhone: tap Share, then Add to Home Screen, and open it from there.");return}
  if(fsOn()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
  const e=document.documentElement,no=()=>fsNote(TOUCH.on?"Your browser would not go full screen.":"Press Z or click the corner button for full screen.");
  try{const p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:"hide"});
    /* phones turn sideways, and Esc goes to the game, where it pauses (hold Esc to leave full screen) */
    if(p&&p.then)p.then(()=>{try{TOUCH.on&&screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>0)}catch(x){}try{navigator.keyboard&&navigator.keyboard.lock&&navigator.keyboard.lock(["Escape"]).catch(()=>0)}catch(x){}},no)}catch(x){no()}}
{
  const css=document.createElement("style");css.textContent=`:fullscreen canvas#c{width:min(100vw,177.778vh);height:auto}:-webkit-full-screen canvas#c{width:min(100vw,177.778vh);height:auto}
#fsb{position:fixed;z-index:7;width:46px;height:46px;padding:9px;box-sizing:border-box;border-radius:10px;border:3px solid #ffd98a66;background:#1a0f0ac0;cursor:pointer;color:#ffe6b0}
#fsb:hover{border-color:#ffd98a}#fsb:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}#fsb svg{display:block;width:100%;height:100%}#fsb[hidden]{display:none}body.opening #fsb{display:block}`;document.head.append(css);
  const b=document.createElement("button");b.id="fsb";b.type="button";b.hidden=true;b.setAttribute("aria-label","Full screen");b.title="Full screen (Z)";
  const IC=["M2 8V2h6M16 2h6v6M22 16v6h-6M8 22H2v-6","M8 2v6H2M22 8h-6V2M16 22v-6h6M2 16h6v6"];b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d=""/></svg>';
  b.addEventListener("pointerdown",e=>e.stopPropagation());b.addEventListener("click",()=>{b.blur();fsToggle()});document.body.append(b);
  const place=()=>{b.hidden=!fsHas()||state!="menu"||NET.panel||SHOP.open;if(b.hidden)return;b.firstChild.firstChild.setAttribute("d",IC[fsOn()?1:0]);const r=c.getBoundingClientRect();
    if(TOUCH.on){b.style.left="14px";b.style.top="68px"}else{b.style.left=Math.min(innerWidth-58,r.right-58)+"px";b.style.top=Math.min(innerHeight-58,r.bottom-58)+"px"}};
  setInterval(place,150);addEventListener("resize",place)}
addEventListener("keydown",e=>{if(e.code=="KeyZ"&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!NET.panel&&fsHas())fsToggle()});
const fsLine=()=>{const q=muLine();return{x:q.x,y:q.y+(STORY.on?90:60)}};
drawPause=(f=>()=>{f();if(!fsHas())return;const q=fsLine(),e=back(UI.pauseT/.38,1.5);hintRow((TOUCH.on?"":pads().length?pb("run"):"[Z]")+"  Full screen: "+(fsOn()?"on":"off"),q.x,q.y+(1-e)*-520,19)})(drawPause);
padPause=(f=>()=>{f();const p=pads().some(p=>p.buttons[5]&&p.buttons[5].pressed);if(p&&!FS.pad&&paused&&state=="play"&&fsHas())fsToggle();FS.pad=p})(padPause);
addEventListener("pointerdown",e=>{if(!paused||state!="play"||NET.panel||TOUCH.on||!fsHas()||e.target!==c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,q=fsLine();if(Math.abs(x-q.x)<200&&Math.abs(y-q.y+6)<15){e.preventDefault();fsToggle()}},true);
drawCut=(f=>()=>{f();if(FS.say>0){FS.say-=UI.dt;g.save();g.globalAlpha=clamp(FS.say*2,0,1);g.font=21*BZ+"px "+BODY;const w=g.measureText(FS.msg).width+90;nine("btn",W/2-w/2,H-70,w,46,2);txt(FS.msg,W/2,H-40,21,"#ffe6b0");g.restore()}})(drawCut);
