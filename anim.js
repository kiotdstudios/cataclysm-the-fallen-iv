"use strict";
/* ANIM: long PixelLab animations. Each sheet has five rows (down, down-right, right, up-right, up); the other three
   directions are the same frames mirrored. anims.js lists every sheet: frame count, frame box, and imp, the column
   where the blow lands. Sheets are wind-up, then strike from imp on, then recovery from tail on. */
const AN={},ROW8=[[0,0],[1,1],[2,1],[3,1],[4,0],[3,0],[2,0],[1,0]];let animGot=0,animAll=0;
const lazy=(o,k,f)=>Object.defineProperty(o,k,{configurable:true,enumerable:true,get(){const v=f();Object.defineProperty(o,k,{value:v,enumerable:true,writable:true});return v}});
/* outfits with their own long animations are listed as orange6, orange7 and so on; they load after the game has started */
const wearAn=(c,cos)=>{const A=AN[CATK[c]+(cos||"")];return A&&A.slash1&&A.run&&A.idle?A:null};
/* WHAT LOADS WHEN. "first" is what the opener and the home menu show, and nothing waits for more than that. Then "story" (Shadow and the new dogs) and "swarm"
   (everyone else) come in quietly, then the outfits. Picking a mode before its set is in shows the loading bar for the rest of it. */
/* Diel 12-31 ("they should be the same size"): Biscuit's PixelLab sheets came out chunkier than Shadow's (~6% more body pixels, ~4% wider, about as tall; measured in
   idle/walk/run/hurt/dash). .97 matches his width without making him shorter than Shadow by much. Mochi and Cloud are within 1-2%. Drawing only; hitboxes do not change. Outfits (gray6, gray7) too. */
const SIZEFIT={gray:.97};
const LD={},animSet=(who,nm)=>/\d$/.test(who)?"fits":who=="black"?(/^(idle|charge|slash1)$/.test(nm)?"first":"story"):/^(ronin|poodle|breaker|maw)$/.test(who)?"story":"swarm";
for(const who in ANIMS)for(const nm in ANIMS[who])if(animSet(who,nm)!="fits")animAll++;
const setIn=s=>!!LD[s]&&LD[s].got>=LD[s].all;
function loadSet(s){if(LD[s])return LD[s].p;const D=LD[s]={got:0,all:0},L=[];
  for(const who in ANIMS)for(const nm in ANIMS[who])if(animSet(who,nm)==s){D.all++;L.push(new Promise(r=>{const i=new Image(),fin=()=>{D.got++;if(s!="fits")animGot++;r()};
    i.onload=()=>{const o=Object.assign({an:1,img:i,cell:96},ANIMS[who][nm]);o.k*=SIZEFIT[who.replace(/\d+$/,"")]||1;lazy(o,"flash",()=>flashed(i));(AN[who]||(AN[who]={}))[nm]=o;s=="first"&&i.decode?i.decode().then(fin,fin):fin()};
    const u="assets/anim/"+who+"_"+nm+".webp";let tries=0;/* a dropped picture is asked for again before the move falls back */i.onerror=()=>{if(++tries<4)setTimeout(()=>i.src=u+"?r="+tries,300*tries);else fin()};i.src=u}))}
  if(s=="story"&&window.STORY_MORE)STORY_MORE();
  return D.p=Promise.all(L)}
/* the sets the screen in front of the player cannot do without */
const needSets=()=>typeof STORY=="undefined"?["first"]:typeof NET!="undefined"&&NET.role||(state=="menu"?STORY.page=="select":!STORY.on)?["first","story","swarm","wear"]:["first"];
function stillLoading(){if(document.readyState=="loading"||!window.SH||!setIn("first"))return true;const N=needSets();for(const s of N)if(!LD[s])s=="wear"?loadWear():loadSet(s);return!N.every(setIn)}
const loadPart=()=>{let a=0,b=0;for(const s of["base",...needSets()])if(LD[s]){a+=LD[s].got;b+=LD[s].all}else b+=10;return b?a/b:0};
/* recoloured copies for the pup, the ghost and the warlord, made the first time one is needed */
const TINTS={pup:"hue-rotate(70deg) saturate(1.6)",ghost:"hue-rotate(205deg) saturate(1.5) brightness(1.1)",boss:"hue-rotate(110deg) saturate(1.4) brightness(1.05)"};
function foeSheet(kind,nm){const pd=kind.startsWith("poodle"),sw=pd||kind=="ronin"||kind=="breaker"||kind=="maw";if(sw&&nm=="dead")nm="ko";const who=pd?"poodle":sw?kind:kind=="brute"||kind=="boss"?"oni":"hound",b=AN[who]&&AN[who][nm];if(!b)return null;const f=pd?kind!="poodle":TINTS[kind];if(!f)return b;const c=b.tint||(b.tint={});if(!c[kind]){const o=c[kind]=Object.assign({},b,{tint:null});delete o.flash;delete o.img;const im=pd?pdTint(b.img,b.h,kind=="poodleT"):tinted(b.img,f);o.img=im;lazy(o,"flash",()=>flashed(im))}return c[kind]}
/* the easier ronin wears a blue blindfold: only the red cloth changes, pixel by pixel */
function easyCloth(src){const[k,x]=mkc(src.width,src.height);x.drawImage(src,0,0);const m=x.getImageData(0,0,k.width,k.height),p=m.data;for(let i=0;i<p.length;i+=4){const r=p[i],q=p[i+1],b=p[i+2];if(p[i+3]&&r>60&&r-q>40&&r-b>22){p[i]=q*1.1;p[i+1]=q+(r-q)*.62;p[i+2]=Math.min(255,r*1.38+14)}}x.putImageData(m,0,0);return still(k)}
let easyR=false;foeSheet=(f=>(kind,nm)=>{const b=f(kind,nm);if(!easyR||kind!="ronin"||!b)return b;const c=b.tint||(b.tint={});if(!c.easy){const o=c.easy=Object.assign({},b,{tint:null});delete o.flash;delete o.img;const im=easyCloth(b.img);o.img=im;lazy(o,"flash",()=>flashed(im))}return c.easy})(foeSheet);
function drawAnim(sh,x,y,row8,frame,scale,sx,sy,flash,alpha){const[r,m]=ROW8[row8],s=scale*sh.k,fr=clamp(Math.floor(frame),0,sh.n-1);g.save();g.globalAlpha=alpha;g.translate(x,y);g.scale(m?-sx:sx,sy);(tintNow?stained:(...a)=>g.drawImage(...a))(flash&&!tintNow?sh.flash:sh.img,fr*sh.w,r*sh.h,sh.w,sh.h,sh.ox*s,sh.oy*s+7.88*scale,sh.w*s,sh.h*s);g.restore()}
const at01=(sh,p,a=0,b)=>{b=b==null?sh.n:b;return Math.min(b-1,a+Math.floor(clamp(p,0,.999)*(b-a)))};
/* which cat animation is showing, and where in it we are */
function catAnim(k){
  const A=wearAn(k.c,k.cos),O=k.cos>0;if(!A)return null;const v=Math.hypot(k.vx,k.vy),R=(sh,fr,fx,fy)=>sh?{sh,fr,fx:fx==null?k.fx:fx,fy:fy==null?k.fy:fy}:null;let r;
  if(k.down)return A.ko?R(A.ko,at01(A.ko,(k.dnT||0)/1.05),0,1):null;
  // until a pose has its long version, the shorter one plays
  // outfits have no pose for these, so they borrow the nearest one
  if(O){if(k.dA>0&&!A.dash&&k.atk<=0&&!k.rush){k.tail=null;return R(A.run,at01(A.run,1-k.dA/.34),k.dx,k.dy)}
    if(k.emo&&!A.win&&k.atk<=0&&!k.rush){const s=k.emo.row%2?A.slash2:A.spin;if(s)return R(s,at01(s,k.emo.t/1.9),0,1)}
    if(k.charging&&!A.charge&&k.atk<=0&&!k.rush)return R(A.slash1,at01(A.slash1,k.chg,0,A.slash1.imp))}
  else if((k.hurt>0&&!A.hurt)||(k.emo&&!A.win)||(k.dA>0&&!A.dash&&k.atk<=0&&!k.rush))return null;
  if(k.rush&&!A.rush){k.tail={nm:'slash1',t:0};return R(A.slash1,at01(A.slash1,k.rush.t/k.rush.T,Math.max(0,A.slash1.imp-1),A.slash1.tail))}
  if(k.rush){const p=k.rush.t/k.rush.T;k.tail={nm:"rush",t:0};return R(A.rush,p<.25?at01(A.rush,p*4,Math.max(0,A.rush.imp-4),A.rush.imp):at01(A.rush,(p-.25)/.75,A.rush.imp,A.rush.tail))}
  if(k.atk>0){const nm=["slash1","slash2","spin"][k.atkN],s=A[nm]||A.slash1;k.tail={nm:A[nm]?nm:"slash1",t:0};return R(s,at01(s,1-k.atk/k.atkM,0,s.tail))}
  if(k.dA>0&&A.dash){k.tail=null;return R(A.dash,at01(A.dash,1-k.dA/.34),k.dx,k.dy)}
  if(k.hurt>0&&A.hurt)return R(A.hurt,at01(A.hurt,1-k.hurt/.35));
  if(k.emo){const s=k.emo.row%2?A.taunt:A.win;if(s)return R(s,at01(s,k.emo.t/1.9),0,1)}
  if(k.charging&&A.charge){const s=A.charge,m=s.n-8;return R(s,k.chg<.97&&k.chg<(k.lv>=5?1:k.lv>=4?.97:.48)?at01(s,k.chg,0,m):m+Math.floor(time*16)%8)}
  if(v>185){k.tail=null;return R(A.run,Math.floor(k.anim*2.3)%A.run.n)}
  if(v>45&&A.walk){k.tail=null;return R(A.walk,Math.floor(k.anim*3.6)%A.walk.n)}
  if(k.tail){const s=A[k.tail.nm];k.tail.t+=UI.dt;if(s&&k.tail.t<.2)return R(s,at01(s,k.tail.t/.2,s.tail,s.n));k.tail=null}
  return A.idle?R(A.idle,Math.floor(time*13+k.i*5)%A.idle.n):R(A.slash1,0)}
const FOEN={claw:"bite",rake:"claw",pounce:"pounce",phase:"pounce",howl:"howl",fan:"cast",blink:"blink"},ONIN={claw:"claw",slam:"slam",charge:"charge",fan:"cast",rain:"rain",summon:"summon"};
function roninAnim(d){
  const ai=d.ai,S=n=>foeSheet("ronin",n),A=ai&&ai.st!="chase"?ai:null;let s;
  if(d.stun>0&&(s=S("hurt")))return{sh:s,f:at01(s,1-Math.min(1,d.stun/.6))};
  if(A&&(A.type=="iai"||A.type=="iai2")&&(s=S(A.type=="iai"?"slash1":"slash2")))return{sh:s,f:A.st=="wind"?at01(s,A.t/A.w,0,s.imp):A.st=="act"?at01(s,A.t/Math.max(.01,A.a),s.imp,s.imp+4):at01(s,A.t/Math.max(.05,A.r),s.imp+4,s.n)};
  if(A&&A.type=="flash"&&A.st!="rec"&&(s=S("dash")))return{sh:s,f:A.st=="wind"?at01(s,A.t/A.w,0,3):at01(s,A.t/Math.max(.01,A.a),3,s.n-2)};
  if((!A&&Math.hypot(d.vx,d.vy)>40||d.hop>0)&&(s=S("run")))return{sh:s,f:Math.floor(d.anim*4.3)%s.n};
  s=S("idle");return s?{sh:s,f:Math.floor(time*(A&&A.st=="rec"?34:13))%s.n}:null}
function breakerAnim(d){
  const ai=d.ai,S=n=>foeSheet("breaker",n),A=ai&&ai.st!="chase"?ai:null;let s;
  if(d.stun>0&&(s=S("hurt")))return{sh:s,f:at01(s,1-Math.min(1,d.stun/.8))};
  if(A&&(A.type=="cleave"||A.type=="smash")&&(s=S(A.type=="cleave"?"slash1":"slash2"))){const sm=A.type=="smash",p=A.t/Math.max(.05,A.r),m=s.imp+(sm?3:6);
    return{sh:s,f:A.st=="wind"?at01(s,Math.pow(clamp(A.t/A.w,0,1),.7),0,s.imp):A.st=="act"?at01(s,A.t/Math.max(.01,A.a),s.imp,m):p<.65?at01(s,p/.65,m,s.tail):at01(s,(p-.65)/.35,s.tail,s.n)}}
  if(A&&A.type=="charge"&&(s=S("dash")))return{sh:s,f:A.st=="wind"?at01(s,A.t/A.w,0,3):A.st=="act"?3+Math.floor(A.t*18)%(s.n-5):at01(s,A.t/Math.max(.05,A.r),s.n-2,s.n)};
  if(!A&&Math.hypot(d.vx,d.vy)>28&&(s=S("run")))return{sh:s,f:Math.floor(d.anim*2.2)%s.n};
  s=S("idle");return s?{sh:s,f:Math.floor(time*12)%s.n}:null}
function foeAnim(d){
  if(d.air){const s=foeSheet(d.sh,"hurt");if(s)return{sh:s,f:at01(s,.45)}}
  if(isPd(d))return poodleAnim(d);
  if(d.sh=="breaker")return breakerAnim(d);
  if(d.sh=="ronin")return roninAnim(d);
  const oni=d.sh=="brute"||d.sh=="boss",ai=d.ai,S=n=>foeSheet(d.sh,n),nm=ai&&ai.st!="chase"?(oni?ONIN:FOEN)[ai.type]:null;
  if(nm){const s=S(nm)||(nm=="rain"||nm=="summon"?S("cast"):null);if(s){
      if(nm=="charge")return{sh:s,f:ai.st=="wind"?Math.floor(ai.t*22)%s.n:ai.st=="act"?Math.floor(ai.t*34)%s.n:0};
      if(nm=="blink")return{sh:s,f:at01(s,ai.t/ai.w)};
      if(ai.st=="wind")return{sh:s,f:at01(s,Math.pow(clamp(ai.t/ai.w,0,1),.8),0,s.imp)};
      if(ai.st=="act")return{sh:s,f:at01(s,ai.t/Math.max(.01,ai.a),s.imp,s.tail)};
      if(ai.st=="rec")return{sh:s,f:at01(s,ai.t/Math.max(.05,ai.r*.8),s.tail,s.n)}}}
  const v=Math.hypot(d.vx,d.vy),run=!oni&&(v>105||d.hop>0),m=S(run?"gallop":"walk")||S("walk");if(!m)return null;
  return{sh:m,f:d.stun>0||v<12?0:Math.floor(d.anim*(run?3.6:oni?1.9:2.3))%m.n}}
