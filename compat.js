"use strict";
/* Small gaps in console browsers (PS5 and the like). Loaded before everything else; does nothing where the browser has it all. */
{
  /* Some browsers send only mouse events or only a click, and the menus listen for "pointerdown". The first real one switches this off for good. */
  let real=false,last=-1e9;
  addEventListener("pointerdown",e=>{if(e.isTrusted)real=true},true);
  const stand=e=>{if(real||!e.isTrusted||performance.now()-last<400&&e.type=="click")return;
    if(e.type=="click"&&(e.target.closest&&e.target.closest("button,a,input")||!e.clientX&&!e.clientY))return;
    last=performance.now();const o={bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,button:e.button},E=window.PointerEvent||MouseEvent;
    if(window.PointerEvent)o.pointerType="mouse";e.target.dispatchEvent(new E("pointerdown",o))};
  addEventListener("mousedown",stand,true);addEventListener("click",stand,true);
  const P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
  if(P&&!P.roundRect)P.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(+r||0,w/2,h/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
}
