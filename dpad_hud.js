/* D-pad item bar (story mode). Four slots in a cross at the bottom left: consumables and projectiles.
   Plain D-pad uses a slot. R2 + D-pad left/right switches stance, R2 + D-pad down opens the satchel.
   Add items later with dpadSet(dir,{kind,id,icon,count,use,key}). Empty slots draw dimmed. */
const DPAD={dirs:["up","left","right","down"],btn:{up:12,down:13,left:14,right:15},
  kinds:{up:"projectile",left:"projectile",right:"consumable",down:"consumable"},
  slots:{up:null,left:null,right:null,down:null},fl:{},prev:{},guestPrev:{},sg:{},r2b:false};
function dpadSet(dir,def){DPAD.slots[dir]=def?{kind:DPAD.kinds[dir],...def}:null}
dpadSet("down",{kind:"consumable",id:"fish",icon:"fish",key:"KeyH",count:()=>fishCount(),cap:()=>PROV.cap,use:k=>provUse(k)});
function dpadLive(){return STORY.on&&state=="play"&&!paused&&STORY.mode=="play"&&!STORY.talk&&!STORY.card&&!PROV.open}
function dpadUse(dir,k=cats[0]){const s=DPAD.slots[dir],ok=!!(s&&s.use&&s.use(k));DPAD.fl[dir]={t:performance.now()/1000,ok};return ok}
const dpadR2=p=>!!(p&&p.buttons[7]&&(p.buttons[7].pressed||p.buttons[7].value>.4));
const dpadHeld=(p,i)=>!!(p&&p.buttons[i]&&p.buttons[i].pressed);
update=(f=>dt=>{if(STORY.on&&state=="play"&&!paused){const ps=typeof COOP!=="undefined"&&COOP.active()?COOP.primaryPads():pads(),r2=ps.some(dpadR2);
  for(const d of DPAD.dirs){const b=ps.some(p=>dpadHeld(p,DPAD.btn[d]));if(b&&!DPAD.prev[d]&&!r2&&dpadLive())dpadUse(d);DPAD.prev[d]=b}
  const bag=r2&&ps.some(p=>dpadHeld(p,13));if(bag&&!DPAD.r2b&&STORY.mode=="play"&&!STORY.talk&&!STORY.card){if(PROV.open)provClose();else provOpen("satchel")}DPAD.r2b=bag;
  const guest=typeof COOP!=="undefined"?COOP.guest():null;if(guest){const p=pads().find(p=>"pad"+p.index===slots[1].dev);for(const d of DPAD.dirs){const b=dpadHeld(p,DPAD.btn[d])&&!dpadR2(p);if(b&&!DPAD.guestPrev[d]&&dpadLive())dpadUse(d,guest);DPAD.guestPrev[d]=b}}}f(dt)})(update);
/* On a pad in story play the D-pad is the item bar: it no longer moves the cat, and stance needs R2 held. */
readDev=(f=>dev=>{const o=f(dev);if(STORY.on&&dev&&dev.startsWith("pad")){const p=pads().find(p=>"pad"+p.index==dev);if(p){const r2=dpadR2(p),pv=DPAD.sg[dev]||(DPAD.sg[dev]={}),l=r2&&dpadHeld(p,14),r=r2&&dpadHeld(p,15);
  o.sl=l;o.sr=r;o.slp=l&&!pv.l;o.srp=r&&!pv.r;pv.l=l;pv.r=r;
  if(STORY.mode=="play"&&[12,13,14,15].some(i=>dpadHeld(p,i))){o.x=dz(p.axes[0]||0);o.y=dz(p.axes[1]||0)}}}return o})(readDev);
addEventListener("keydown",e=>{if(e.repeat||!STORY.on||paused||PROV.open)return;for(const d of DPAD.dirs){const s=DPAD.slots[d];if(s&&s.key===e.code)dpadUse(d)}});
function drawDpad(){const pad=pads().length>0;/* a phone has its own fish button */if(TOUCH.on&&!pad)return;const cx=118,cy=H-114,o=57,s=52,now=performance.now()/1000,AR={up:"↑",down:"↓",left:"←",right:"→"},P={up:[0,-o],down:[0,o],left:[-o,0],right:[o,0]};
  g.save();g.globalAlpha=.55;g.fillStyle="#0c0a09";g.beginPath();g.arc(cx,cy,20,0,TAU);g.fill();g.globalAlpha=1;g.fillStyle="#d8ccb4";
  for(let i=0;i<4;i++){g.save();g.translate(cx,cy);g.rotate(i*Math.PI/2);g.globalAlpha=.8;g.beginPath();g.moveTo(0,-15);g.lineTo(-6,-7);g.lineTo(6,-7);g.closePath();g.fill();g.restore()}
  g.fillRect(cx-3,cy-3,6,6);g.restore();
  for(const d of DPAD.dirs){const sl=DPAD.slots[d],[dx,dy]=P[d],fl=DPAD.fl[d],a=fl?now-fl.t:9,n=sl&&sl.count?sl.count():0,have=sl&&n>0;
    let sc=1,sh=0;if(a<.28){if(fl.ok)sc=1+.16*(1-a/.28);else sh=Math.sin(a*70)*5*(1-a/.28)}
    const x=cx+dx+sh,y=cy+dy;g.save();g.translate(x,y);g.scale(sc,sc);g.globalAlpha=sl?1:.7;nine("panel",-s/2,-s/2,s,s,.8);
    if(a<.28&&fl.ok){g.globalAlpha=.5*(1-a/.28);g.fillStyle="#fff2d8";g.fillRect(-s/2+4,-s/2+4,s-8,s-8)}
    g.globalAlpha=1;if(sl){icon(sl.icon,0,-2,34,0,1,1,have?1:.35);txt("×"+n,s/2-4,s/2-5,14,have?"#fff4df":"#8d8273","right")}
    else txt("—",0,6,20,"#8d8273");
    const lab=pad?AR[d]:sl&&sl.key?sl.key.replace("Key",""):"";if(lab)txt(lab,-s/2+7,-s/2+14,12,"#c9fafe","left");
    g.restore()}
  const hx=cx+34,hy=cy+o-6;txt(pad?"R2+↓ Bag":"I  Bag",hx,hy,14,"#bcb1a0","left");
  if(pad&&typeof stOpen=="function"&&stOpen().length>1)txt("R2+←→ Stance",hx,hy+16,13,"#bcb1a0","left")}
drawHUD=(f=>()=>{f();if(!STORY.on||!STORY.flags.woke||STORY.talk||STORY.card||STORY.fade>.15||!cats[0]||paused||STORY.mode!="play")return;drawDpad()})(drawHUD);
