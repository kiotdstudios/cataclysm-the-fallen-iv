"use strict";
/* CURSOR PLAY. The PS5 browser moves a cursor with the stick and never hands the controller to the page, so there the whole game is played with the cursor and Cross.
   The cat walks toward the cursor. Cross close to the cat cuts (hold for Heavy, which charges), Cross far from the cat dodges that way.
   Turns itself on for console browsers, or anywhere with ?cursor, and steps aside when a real controller or a keyboard is used. */
const CUR={ok:/PlayStation|Nintendo|Xbox/i.test(navigator.userAgent)||/[?&]cursor\b/.test(location.search),key:false,dn:false,at:0,way:"",go:false,pv:{},md:-1e9,seen:false};
const curOn=()=>CUR.ok&&!CUR.key&&!TOUCH.on&&!NET.role&&!pads().length;
{
  const NEAR=230,box={x:W-74,get y(){return STORY.on?112:20},w:54,h:54},at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]},inB=(b,x,y)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
  if(CUR.ok){
    addEventListener("keydown",e=>{if(e.isTrusted&&/^(Key[WASD]|Arrow)/.test(e.code))CUR.key=true},true);
    addEventListener("mousemove",()=>{CUR.seen=true;CUR.key=false},true);
    /* some browsers send only the click, and a click always means the button is up again */
    addEventListener("mousedown",()=>{CUR.md=performance.now();CUR.seen=true},true);
    addEventListener("click",e=>{if(e.target===c&&state=="play"&&!paused&&performance.now()-CUR.md>5000&&!CUR.eat){MS.x=e.clientX;MS.y=e.clientY;MS.q[0]=1;CUR.seen=true}CUR.eat=false;if(MS.b[0]){MS.b[0]=0;MS.at=performance.now()}},true);
    addEventListener("pointerdown",e=>{CUR.eat=false;if(!curOn()||state!="play"||NET.panel||e.target!==c)return;const[x,y]=at(e);
      if(!paused){if(inB(box,x,y)){CUR.eat=true;e.stopImmediatePropagation();e.preventDefault();togglePause()}return}
      if(inB(box,x,y)||Math.abs(x-W/2)<230&&Math.abs(y-pauseLay().go)<21){CUR.eat=true;e.stopImmediatePropagation();togglePause()}
      else if(pauseHit("shake",x,y))calm=!calm;else if(STORY.on&&pauseHit("mode",x,y))dmSet(DM.i+1)},true);
    addEventListener("mousedown",e=>{if(CUR.eat&&e.target===c)e.stopImmediatePropagation()},true);
  }
  readDev=(f=>dev=>{if(dev!="kb0"||state!="play"||paused||!curOn())return f(dev);
    const dn=!!(MS.b[0]||MS.q[0]),o=f(dev),now=performance.now(),k=cats.find(z=>slots[z.i].dev=="kb0")||cats[0];if(!k)return o;
    const r=c.getBoundingClientRect(),dx=((MS.x-r.left)/r.width*W-W/2)/cam.z+cam.x-k.x,dy=((MS.y-r.top)/r.height*H-H/2)/cam.z+cam.y-k.y+16,m=Math.hypot(dx,dy);
    CUR.go=CUR.seen&&m>(CUR.go?34:58);if(CUR.go){const s=clamp((m-10)/90,.35,1);o.x=dx/m*s;o.y=dy/m*s;o.run=m>330}else{o.x=o.y=0;o.run=false}
    if(dn&&!CUR.dn){CUR.at=now;CUR.way=m>NEAR&&!(STORY.on&&(STORY.near||STORY.talk||STORY.card||STORY.mode!="play"))&&!PICK.on?"a":"t"}
    const long=now-CUR.at>280,cut=dn&&CUR.way=="t";CUR.dn=dn;
    o.t=o.ok=cut&&!long;o.h=cut&&long;o.a=dn&&CUR.way=="a";o.bk=false;if(o.a){o.x=dx/m;o.y=dy/m}
    for(const n of["t","ok","h","a"]){o[n+"p"]=o[n]&&!CUR.pv[n];CUR.pv[n]=o[n]}o.bkp=false;
    return o})(readDev);
  /* the words on screen name the cursor and Cross instead of keys */
  hintRow=(f=>(s,...a)=>f(curOn()&&typeof s=="string"?s.replace(/\[A\] \[D\] +(Choose|Look around).*/,"Point and press [Cross]").replace(/\[E\](?: +\[Enter\])?|\[Enter\]/g,"[Cross]").replace(/\[(?:M|C|N|H|P|B|Z|Esc)\] +/g,""):s,...a))(hintRow);
  pauseLine=(f=>(n,key,...a)=>f(n,curOn()?"":key,...a))(pauseLine);
  keyRows=(f=>k=>curOn()&&k!="pad"?["Your cat walks to the cursor      [Cross]  Attack, hold for Heavy","Point far away and press [Cross]  to dodge"]:f(k))(keyRows);
  const btn=(s,b)=>{nine("btn",b.x,b.y,b.w,b.h,2);txt(s,b.x+b.w/2,b.y+b.h/2+8,22,"#fff6da")};
  const esc=()=>dispatchEvent(new KeyboardEvent("keydown",{code:"Escape",key:"Escape"}));
  /* the cat menu: a click on the card sits down or shows the next cat, and one button starts the fight */
  const seat=()=>{const q=slots[0];if(q.dev!="kb0"){q.dev="kb0";wearStart(q);SFX.join()}else{q.ch=(q.ch+1)%4;q.cos=0;wearStart(q);tone(600+q.ch*80,.06,"triangle",.05)}q.ready=false};
  drawMenu=(f=>()=>{f();if(!curOn()||OPN.on)return;const add=(b,fn)=>SHOP.hits.unshift({x:b.x,y:b.y,w:b.w,h:b.h,f:fn});
    const pick=STORY.page=="select"&&!SHOP.open;if(STORY.chap!=null||STORY.sub!=null||STORY.dsub!=null||pick||SHOP.open){const b={x:20,y:12,w:120,h:48};btn("Back",b);add(b,esc)}
    if(pick){add({x:W/2-200,y:540,w:400,h:68},()=>startGame());add({x:60,y:190,w:270,h:330},seat)}})(drawMenu);
  drawMenuFoot=(f=>()=>{if(!curOn()){f();return}const b={x:W/2-170,y:543,w:340,h:62};glow(W/2,574,230,"#ff6a3a",.4);btn("Fight",b);txt("Press Cross on your card to change cat",W/2,642,20,"#ffd98a");keyRows("kb0").forEach((s,j)=>hintRow(s,W/2,672+j*28,16))})(drawMenuFoot);
  drawCut=(f=>()=>{f();if(!curOn()||state!="play"||NET.panel)return;g.save();nine("btn",box.x,box.y,box.w,box.h,2);g.fillStyle="#fff6da";if(paused){g.beginPath();g.moveTo(box.x+20,box.y+15);g.lineTo(box.x+38,box.y+27);g.lineTo(box.x+20,box.y+39);g.fill()}else{g.fillRect(box.x+18,box.y+16,6,22);g.fillRect(box.x+30,box.y+16,6,22)}g.restore()})(drawCut);
}
