"use strict";
/* COINS AND SHOP: beaten demons drop coins, coins buy outfits, swords, power-ups and charms.
   The purse is kept in this browser. Online, everyone in the room gets every coin, and each player brings their own things. */

/* ---------- what is for sale ---------- */
const FREE_OUTFITS=2;/* Dojo Gi and Night Watch */
const SWORDS=[{n:"Dojo Katana",d:"The blade every cat starts with."},
  {n:"Ember Fang",cost:2400,d:"Every third hit sets a demon on fire."},
  {n:"Frost Whisker",cost:3000,d:"Demons it cuts are slowed for a moment."},
  {n:"Lucky Jade",cost:3600,d:"Half the demons it defeats drop an extra coin."},
  {n:"Storm Claw",cost:4800,d:"Every fourth hit jumps to another demon as lightning."},
  {n:"Moon Reaper",cost:6600,d:"Reaches a quarter further than any other blade."}];
const GOODS={
  outfits:[[0,0],[1,0],[2,1800],[4,2700],[3,3600],[5,4200],[6,6000],[7,7500]].map(([i,cost])=>({id:"o"+i,i,cost,n:COSN[i]})),
  swords:SWORDS.map((s,i)=>({id:"s"+i,i,cost:s.cost||0,n:s.n,d:s.d,ic:"blade"+i})),
  /* none of these drop in a fight until somebody in the room owns them */
  powers:[{id:"shield",cost:1500,n:"Shield",d:"New drop. Blocks the next hit completely and pushes the demon back.",ic:"shield"},
    {id:"triple",cost:1800,n:"Triple Wave",d:"New drop. Your slashes throw three waves at once, spread out.",ic:"triple"},
    {id:"fire",cost:1800,n:"Flame Blade",d:"New drop. Your slashes set demons on fire and leave burning floor.",ic:"fire"},
    {id:"shock",cost:2100,n:"Thunder Blade",d:"New drop. Lightning jumps to up to three more demons.",ic:"shock"},
    {id:"bounce",cost:2100,n:"Ricochet Wave",d:"New drop. Your waves bounce off the walls up to four times.",ic:"bounce"},
    {id:"ice",cost:2100,n:"Frost Wave",d:"New drop. Your slashes throw waves that freeze demons in place.",ic:"ice"},
    {id:"bomb",cost:2400,n:"Blast Slash",d:"New drop. Every hit explodes and hurts demons nearby.",ic:"bomb"},
    {id:"vamp",cost:2700,n:"Heart Blade",d:"New drop. Every third demon you defeat with it gives back a heart.",ic:"vamp"},
    {id:"giant",cost:3000,n:"Giant Blade",d:"New drop. Much longer reach and three times the damage.",ic:"giant"},
    {id:"time",cost:3300,n:"Slow Clock",d:"New drop. Every demon moves in slow motion for five seconds.",ic:"time"}],
  charms:[{id:"magnet",cost:1800,n:"Coin Magnet",d:"Coins fly to you from much further away.",ic:"magnet"},
    {id:"start",cost:3000,n:"Old Scroll",d:"Start every fight already knowing the combo slash.",ic:"scroll"},
    {id:"lucky",cost:3900,n:"Lucky Cat",d:"Demons drop power-ups more often.",ic:"lucky"},
    {id:"heart",cost:5400,n:"Extra Heart",d:"Start every fight with four hearts.",ic:"gold"}]};
const TABS=[["outfits","Outfits"],["swords","Swords"],["powers","Power-ups"],["charms","Charms"]];
const IDS=new Set(Object.values(GOODS).flat().map(z=>z.id));

/* ---------- the purse ---------- */
const SAVE=(()=>{let s;try{s=JSON.parse(localStorage.getItem("kc_shop"))}catch(e){}s=s&&typeof s=="object"?s:{};
  return{coins:Math.max(0,Math.floor(+s.coins)||0),own:(Array.isArray(s.own)?s.own:[]).filter(z=>IDS.has(z)),cos:s.cos|0,bl:s.bl|0,found:s.found&&typeof s.found=="object"?s.found:{},chap:Math.max(0,s.chap|0),story:s.story&&typeof s.story=="object"?s.story:null}})();
let saveT=0;
function keep(now){clearTimeout(saveT);const f=()=>{try{localStorage.setItem("kc_shop",JSON.stringify(SAVE))}catch(e){}};if(now)f();else saveT=setTimeout(f,300)}
addEventListener("pagehide",()=>keep(true));
function bank(n){SAVE.coins+=n;keep()}

/* ---------- who owns what ---------- */
function has(dev,id){if(!dev)return false;if(isNet(dev)){if(NET.role=="client")return true;const o=NET.owns.get(devPid(dev));return!!o&&o.own.includes(id)}return SAVE.own.includes(id)}
const roomHas=id=>slots.some(q=>has(q.dev,id));
function cosAllowed(dev,c,cs){return cosOk(c,cs)&&(cs<FREE_OUTFITS||has(dev,"o"+cs))}
const mySlots=()=>slots.filter(q=>q.dev&&!isNet(q.dev));
/* a cat that sits down puts on what its player wore last; a second player on the same keyboard starts plain */
function wearStart(q){const net=isNet(q.dev),w=net?NET.owns.get(devPid(q.dev)):mySlots()[0]===q?SAVE:null;q.cos=w&&cosAllowed(q.dev,q.ch,w.cos)?w.cos:0;q.bl=w&&has(q.dev,"s"+w.bl)?w.bl:0}
function remember(q){if(mySlots()[0]!==q)return;SAVE.cos=q.cos;SAVE.bl=q.bl||0;keep()}
function nextSword(q){let b=q.bl||0;for(let n=0;n<SWORDS.length;n++){b=(b+1)%SWORDS.length;if(!b||has(q.dev,"s"+b))break}if(b!=(q.bl||0)){q.bl=b;tone(900+b*70,.07,"triangle",.05,200)}}
/* what a cat carries into a fight */
function gear(k,q){k.bl=q.bl&&has(q.dev,"s"+q.bl)?q.bl:0;k.mhp=has(q.dev,"heart")?4:3;k.hp=k.mhp;k.mag=has(q.dev,"magnet");if(has(q.dev,"start"))k.lv=Math.max(1,k.lv)}
/* online: tell the host what I own, and later what I put on */
function sendOwn(){if(NET.role=="client"&&NET.conn&&NET.conn.open)try{NET.conn.send(JSON.stringify({own:SAVE.own,cos:SAVE.cos,bl:SAVE.bl}))}catch(e){}}
function gotOwn(pid,q){const own=q.own.slice(0,60).filter(z=>IDS.has(z)),o={own,cos:clamp(q.cos|0,0,COSN.length-1),bl:clamp(q.bl|0,0,SWORDS.length-1)};NET.owns.set(pid,o);
  if(state!="play")for(const s of slots)if(s.dev&&isNet(s.dev)&&devPid(s.dev)==pid)wearStart(s)}

/* ---------- coins ---------- */
let runCoins=0,coinSeen=null;
function mkCoin(x,y,v=1){const a=rnd(0,TAU),s=rnd(50,170);return{x:clamp(x,AX0+20,AX1-20),y:clamp(y,AY0+20,AY1-20),t:"coin",v,life:16,bob:rnd(0,6),z:14,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7,vz:rnd(210,330),old:0,pull:0}}
function dropCoins(d,by){if(d.type=="puppet")return;const L=d.coins!=null&&typeof ESTATS!="undefined"?ESTATS.coinList(d.coins):d.type=="maw"?Array(16).fill(3):d.type=="boss"?Array(10).fill(3):d.type=="poodle"?Array(12).fill(1):d.sh=="brute"?Array(5).fill(1):d.sh=="breaker"?Array(10).fill(1):d.sh=="ronin"?Array(8).fill(1):d.sh=="ghost"?[1,1,1]:[1];if(by&&by.bl==3&&Math.random()<.5)L.push(1);for(const v of L)drops.push(mkCoin(d.x,d.y,v))}
function coinStep(p,dt,alive,clear){
  p.old+=dt;p.vz-=950*dt;p.z+=p.vz*dt;if(p.z<0){p.z=0;p.vz=p.vz<-90?-p.vz*.45:0;p.vx*=.6;p.vy*=.6}
  let t=null,b=1e9;for(const k of alive){const q=dist(k,p);if(q<(clear?1e9:k.mag?270:95)&&q<b){b=q;t=k}}
  if(t&&p.old>.35){p.pull=Math.min(1,p.pull+dt*2.2);const s=(180+p.pull*760)/(b||1);p.vx=(t.x-p.x)*s;p.vy=(t.y-p.y)*s;p.life=Math.max(p.life,1)}
  else{p.pull=0;const f=Math.pow(.06,dt);p.vx*=f;p.vy*=f}
  p.x=clamp(p.x+p.vx*dt,AX0,AX1);p.y=clamp(p.y+p.vy*dt,AY0,AY1);
  if(t&&p.old>.35&&b<36){p.life=0;runCoins+=p.v;bank(p.v);SFX.coin();burst(t.x,t.y-26,"#ffd24a",4,130,{glow:true,life:.3,size:4});floatText(t.x+rnd(-14,14),t.y-64,"+"+p.v,"#ffe27a")}}
/* a friend's screen hears the room's coin count and puts the same amount in this purse */
function coinSync(n){n=n||0;if(coinSeen==null)coinSeen=n;if(n<coinSeen)coinSeen=0;if(n>coinSeen)bank(n-coinSeen);coinSeen=runCoins=n}

/* ---------- what the swords do ---------- */
function bladeHit(k,d){k.bn=(k.bn||0)+1;
  if(k.bl==1&&k.bn%3==0){d.fire=Math.max(d.fire||0,2.2);burst(d.x,d.y-12,"#ff8a1f",8,170,{glow:true,life:.4})}
  else if(k.bl==2)d.cold=Math.max(d.cold||0,1.4);
  else if(k.bl==4&&k.bn%4==0){let b=null,bd=230;for(const o of dogs){if(o===d||o.dead||o.spawn>0)continue;const q=dist(d,o);if(q<bd){bd=q;b=o}}if(b){mkBolt({x:d.x,y:d.y-14},{x:b.x,y:b.y-14},"#ffe35a",6,.26,2);SFX.zap();dmgDog(b,1,k,0,0,"shock")}}}

/* ---------- pictures: PixelLab art recoloured for the new things ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/* dark parts stay as the outline, the rest runs from the deep colour to the light one */
function recolour(src,sx,sy,w,h,[d,m,l],from=0){const k=document.createElement("canvas");k.width=w;k.height=h;const x=k.getContext("2d");x.drawImage(src,sx,sy,w,h,0,0,w,h);let im;try{im=x.getImageData(0,0,w,h)}catch(e){return k}
  const D=hex(d),M=hex(m),L=hex(l),p=im.data;for(let i=0;i<p.length;i+=4){if(!p[i+3]||(i/4)%w<from)continue;const v=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255;if(v<.13)continue;const u=v<.55?(v-.13)/.42:(v-.55)/.45,A=v<.55?D:M,B=v<.55?M:L;for(let c=0;c<3;c++)p[i+c]=A[c]+(B[c]-A[c])*u}
  x.putImageData(im,0,0);return k}
/* st picks the row; the shop swords borrow a row and get their own colours */
const SLASHART={},SLROW={5:0,6:1,7:2,8:3,9:2,10:4};
function slashSpr(st,x,y,sz,rot,al,sx,sy,fr=8){if(!IMG.slashA){vfx(st<5?st:SLROW[st],x,y,sz,rot,al,sx,sy);return}if(al<=0)return;
  const im=st<5?IMG.slashA:SLASHART[st]||(SLASHART[st]=recolour(IMG.slashA,0,SLROW[st]*64,1088,64,[STC[st].d,STC[st].m,STC[st].l]));
  g.save();g.globalAlpha*=clamp(al,0,1);g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.drawImage(im,fr*64,st<5?st*64:0,64,64,-sz/2,-sz/2,sz,sz);g.restore()}
(function art(){if(!IMG.icons||!IMG.vfx)return setTimeout(art,60);
  const S=IMG.icons,names=["ice","vamp","time","magnet","lucky","gold","lock","bheart","ikey","blade0","blade1","blade2","blade3","blade4","blade5"],k=document.createElement("canvas"),n0=S.width/48;k.width=S.width+names.length*48;k.height=48;const x=k.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(S,0,0);
  const at=n=>(n0+names.indexOf(n))*48,C=(n,src,cols)=>x.drawImage(recolour(S,ICN[src]*48,0,48,48,cols),at(n),0),R=(X,a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(X+a,b,w,h)};
  C("ice","bounce",["#1c5fa8","#69c8f5","#f2fdff"]);C("lucky","coin",["#1c6b3a","#5fd67a","#eaffd0"]);C("gold","heart",["#a05a08","#ffc02e","#fff6c0"]);
  C("vamp","giant",["#8a1c4c","#ff6f9f","#ffe6ee"]);x.drawImage(S,ICN.heart*48,0,48,48,at("vamp")+22,22,25,25);
  // the clock: the round shield's rim with a plain face and two hands
  C("time","shield",["#1f3f8f","#6fa8ff","#e6f1ff"]);{const X=at("time");x.fillStyle="#0f1a3a";x.beginPath();x.arc(X+24,24,14.5,0,TAU);x.fill();x.fillStyle="#f2f7ff";x.beginPath();x.arc(X+24,24,12.5,0,TAU);x.fill();for(const[a,b]of[[23,13],[23,33],[13,23],[33,23]])R(X,a,b,2,2,"#1f3f8f");R(X,23,16,2,9,"#0f1a3a");R(X,23,23,8,2,"#c8324a")}
  // the warlord's heart: the heart with the oni mask's gold horns
  {const X=at("bheart"),O=ICN.oni*48;x.drawImage(S,O,0,48,17,X,0,48,17);x.drawImage(recolour(S,ICN.heart*48,0,48,48,["#8a0a24","#f0263e","#ffd0c8"]),X+3,9,42,38)}
  {const X=at("magnet");for(const[o,col]of[[2,"#1a0c14"],[0,"#d8303f"]]){R(X,9-o,8-o,11+o*2,24+o,col);R(X,28-o,8-o,11+o*2,24+o,col);R(X,11-o,30,26+o*2,8+o,col);R(X,14-o,36,20+o*2,5+o,col)}R(X,20,8,8,20,"#1a0c14");x.clearRect(X+22,5,4,21);R(X,9,8,11,7,"#e8eef5");R(X,28,8,11,7,"#e8eef5");R(X,9,14,11,2,"#8a98ac");R(X,28,14,11,2,"#8a98ac");R(X,11,17,3,14,"#ff7a80")}
  {const X=at("lock");R(X,14,7,20,18,"#14080f");x.clearRect(X+20,13,8,10);R(X,16,9,16,3,"#c9d2de");R(X,16,9,3,15,"#c9d2de");R(X,29,9,3,15,"#c9d2de");R(X,9,20,30,22,"#14080f");R(X,11,22,26,18,"#e0a030");R(X,11,22,26,4,"#ffd97a");R(X,22,28,4,7,"#14080f")}
  // Iron Maw's key: black iron, a ring with two ears, and teeth still hot from the furnace
  {const X=at("ikey"),K="#14080f",I="#7f879c",H="#d3dae8",D="#4b5166";R(X,13,2,8,8,K);R(X,27,2,8,8,K);R(X,12,6,24,18,K);R(X,14,4,20,22,K);R(X,20,22,8,24,K);R(X,26,28,12,8,K);R(X,26,38,14,8,K);
    R(X,15,4,4,6,I);R(X,29,4,4,6,I);R(X,14,8,20,14,I);R(X,16,6,16,18,I);R(X,16,8,12,2,H);R(X,14,10,2,8,H);R(X,30,20,2,2,D);R(X,18,22,14,2,D);R(X,32,12,2,8,D);R(X,18,11,12,8,K);x.clearRect(X+20,12,8,6);
    R(X,22,24,4,20,I);R(X,22,24,2,12,H);R(X,26,30,10,4,"#c8481c");R(X,26,40,12,4,"#ff8a2a");R(X,32,30,4,2,"#ff8a2a");R(X,32,40,6,2,"#ffd98a");R(X,22,38,4,6,"#c8481c")}
  for(let i=0;i<6;i++){const im=i?recolour(IMG.vfx,768,0,64,64,[STC[4+i].d,STC[4+i].m,STC[4+i].l],21):null;x.save();x.translate(at("blade"+i)+24,24);x.rotate(-Math.PI/4);if(im)x.drawImage(im,-31,-31,62,62);else x.drawImage(IMG.vfx,768,0,64,64,-31,-31,62,62);x.restore()}
  names.forEach((n,i)=>ICN[n]=n0+i);IMG.icons=k})();

/* ---------- the shop screen ---------- */
const SHOP={open:false,tab:0,sel:[0,0,0,0],t:0,pop:9,no:9,hits:[],pad:false,msg:"",btn:null};
function shopOn(){if(SHOP.open&&state=="play")shopToggle(false);return SHOP.open}
function shopToggle(v){if(v&&(state=="play"||NET.panel))return;SHOP.open=v;SHOP.t=0;SHOP.msg="";SHOP.pop=SHOP.no=9;document.body.classList.toggle("shopping",v);tone(v?620:380,.08,"triangle",.05,v?260:-120)}
{const s=document.createElement("style");s.textContent="body.shopping #pad>*,body.shopping #nb{display:none!important}";document.head.append(s)}
const shopItem=()=>GOODS[TABS[SHOP.tab][0]][SHOP.sel[SHOP.tab]],bought=z=>!z.cost||SAVE.own.includes(z.id);
function shopCat(){const i=slots.findIndex(q=>q.dev&&!isNet(q.dev)),q=slots[i];return q?q.ch:0}
const wearing=z=>{const q=mySlots()[0],w=q||SAVE;return SHOP.tab==0?w.cos==z.i:SHOP.tab==1?(w.bl||0)==z.i:false};
function putOn(z){const q=mySlots()[0];
  if(SHOP.tab==0){if(q&&!cosOk(q.ch,z.i)){SHOP.msg="There is no "+z.n+" for "+PC[q.ch].n+" yet. Pick another cat to wear it.";return false}SAVE.cos=z.i;if(q)q.cos=z.i}
  else if(SHOP.tab==1){SAVE.bl=z.i;if(q)q.bl=z.i}else return false;
  keep(true);sendOwn();return true}
function shopAct(){const z=shopItem();SHOP.msg="";
  if(bought(z)){if(SHOP.tab>1||wearing(z)){tone(300,.06);return}if(putOn(z)){SHOP.pop=0;SFX.join()}else{SHOP.no=0;tone(200,.12)}return}
  if(SAVE.coins<z.cost){SHOP.no=0;SHOP.msg="You need "+(z.cost-SAVE.coins)+" more coins.";tone(190,.14,"square",.05,-60);return}
  SAVE.coins-=z.cost;SAVE.own.push(z.id);keep(true);SHOP.pop=0;SFX.perfect();putOn(z);sendOwn()}
function shopMove(x,y){const L=GOODS[TABS[SHOP.tab][0]].length;if(y){SHOP.tab=(SHOP.tab+y+4)%4}if(x)SHOP.sel[SHOP.tab]=(SHOP.sel[SHOP.tab]+x+L)%L;SHOP.msg="";tone(x?760:560,.05,"triangle",.04)}
function shopInput(L){for(const o of L){if(o.nxp||o.nyp){const y=o.nyp||0,i=SHOP.sel[2]+y*5;/* the power-ups fill two rows: go between them before changing shelf */
    if(y&&TABS[SHOP.tab][0]=="powers"&&i>=0&&i<GOODS.powers.length)shopMove(y*5,0);else shopMove(o.nxp||0,y)}if(o.okp)shopAct();if(o.bkp){shopToggle(false);return}}}
function inBox(x,y,w,h,f){SHOP.hits.push({x,y,w,h,f})}
function drawShop(){
  SHOP.t+=UI.dt;SHOP.pop+=UI.dt;SHOP.no+=UI.dt;SHOP.hits=[];const e=back(SHOP.t/.36,1.2),T=TABS[SHOP.tab][0],L=GOODS[T],sel=SHOP.sel[SHOP.tab];
  g.fillStyle="rgba(10,6,16,"+.8*clamp(SHOP.t*6,0,1)+")";g.fillRect(0,0,W,H);g.save();g.translate(0,(1-e)*-H);nine("panel",30,20,1220,680,3);
  big("Shop",92,104,64,{al:"left"});{const w=mySlots();if(w.length>1)txt("Outfits and swords go to "+PC[w[0].ch].n,262,100,17,"#e8d6c0","left")}
  const cs=1+Math.max(0,.25-SHOP.pop)*.8;g.save();g.translate(1180,86);g.scale(cs,cs);txt(String(SAVE.coins),0,10,34,"#ffe27a","right");g.font=34*BZ+"px "+BODY;icon("coin",-g.measureText(String(SAVE.coins)).width-30,-2,44);g.restore();
  TABS.forEach(([k,n],i)=>{const x=92+i*276,on=i==SHOP.tab,y=132-spr("tab"+i,on?4:0);g.save();if(!on)g.globalAlpha=.6;nine("btn",x,y,264,48,2);txt(n,x+132,y+32,22,on?"#fff6da":"#e8d6c0");g.restore();inBox(x,y,264,48,()=>{if(SHOP.tab!=i)shopMove(0,i-SHOP.tab)})});
  const gap=12,cw=Math.min(200,(1096-gap*(L.length-1))/L.length),x0=W/2-(cw*L.length+gap*(L.length-1))/2,cy=198,ch=262,cat=shopCat();
  if(T=="powers")L.forEach((z,i)=>{const on=i==sel,own=bought(z),w=209,h=126,x=92+i%5*(w+12),j=on&&SHOP.no<.3?Math.sin(SHOP.no*70)*6*(1-SHOP.no/.3):0,y=200+(i/5|0)*(h+12)-spr("it"+T+i,on?5:0),s=(on?84:74)*(on&&SHOP.pop<.4?back(SHOP.pop/.4,3):1);
    if(on)glow(x+w/2,y+h/2,150,"#ffd24a",.3);nine("panel",x+j,y,w,h,1.6);if(on)glow(x+j+50,y+68,62,"#ffb040",.35);icon(z.ic,x+j+50,y+68,s,on?Math.sin(UI.rt*2.4)*.08:0,1,1,own?1:.8);if(!own)icon("lock",x+j+w-22,y+24,26);
    txt(z.n,x+j+92,y+66,z.n.length>12?14:16,on?"#fff6da":"#e8d6c0","left");if(own)txt("Owned",x+j+92,y+96,17,"#9fe8a0","left");else{icon("coin",x+j+103,y+90,24);txt(String(z.cost),x+j+120,y+97,19,SAVE.coins>=z.cost?"#ffe27a":"#ff9a8a","left")}
    inBox(x,y,w,h,()=>{if(i==SHOP.sel[SHOP.tab])shopAct();else shopMove(i-SHOP.sel[SHOP.tab],0)})});
  else L.forEach((z,i)=>{const on=i==sel,own=bought(z),x=x0+i*(cw+gap),up=spr("it"+T+i,on?10:0),j=on&&SHOP.no<.3?Math.sin(SHOP.no*70)*6*(1-SHOP.no/.3):0,mx=x+cw/2+j,y=cy-up;
    if(on)glow(mx,y+ch/2,190,"#ffd24a",.3);nine("panel",x+j,y,cw,ch,1.6);
    if(T=="outfits"){const c=cosOk(cat,z.i)?cat:[0,1,2,3].find(q=>cosOk(q,z.i)),A=c!=null&&wearAn(c,z.i);g.save();g.beginPath();g.rect(x+j+8,y+8,cw-16,ch-16);g.clip();g.fillStyle="#0006";g.beginPath();g.ellipse(mx,y+158,36,9,0,0,TAU);g.fill();
      if(c!=null){const s=A?(on&&A.run&&own?A.run:A.idle):catSh(c,z.i),fr=A?Math.floor(UI.rt*13)%s.n:0;sprite(s,mx,y+152,on&&A&&s===A.run?1:0,on&&A&&s===A.run?0:1,fr,1.6,1,1,on&&SHOP.pop<.12,own?1:.6)}g.restore()}
    else{const s=(on?112:94)*(on&&SHOP.pop<.4?back(SHOP.pop/.4,3):1);if(on)glow(mx,y+100,86,z.i&&T=="swords"?STC[4+z.i].m:"#ffb040",.35);icon(z.ic,mx,y+100,s,on?Math.sin(UI.rt*2.4)*.08:0,1,1,own?1:.8)}
    if(!own)icon("lock",x+j+cw-26,y+28,32);
    txt(z.n,mx,y+194,cw<150?15:18,on?"#fff6da":"#e8d6c0");
    if(wearing(z))txt(T=="outfits"?"Wearing":"Using",mx,y+230,17,"#9fe8a0");else if(own)txt("Owned",mx,y+230,17,"#bfae9a");
    else{const ok=SAVE.coins>=z.cost;txt(String(z.cost),mx+13,y+231,20,ok?"#ffe27a":"#ff9a8a");icon("coin",mx-(z.cost>999?27:22),y+224,z.cost>999?23:26)}
    inBox(x,y,cw,ch,()=>{if(i==SHOP.sel[SHOP.tab])shopAct();else shopMove(i-SHOP.sel[SHOP.tab],0)})});
  const z=L[sel],own=bought(z),who=T=="outfits"?[0,1,2,3].filter(c=>cosOk(c,z.i)).map(c=>PC[c].n):0,
    d=who?(who.length==4?"Every cat can wear this.":"For "+who.slice(0,-1).join(", ")+(who.length>1?" and ":"")+who.slice(-1)+"."):z.d;
  txt(z.n,92,520,30,"#ffd98a","left");txt(SHOP.msg||d,92,558,20,SHOP.msg?"#ffb0a0":"#fff4e0","left");
  const lab=own?(SHOP.tab>1?"Owned":wearing(z)?(SHOP.tab?"Using":"Wearing"):(SHOP.tab?"Use this":"Wear this")):"Buy for "+z.cost,live=!own||(SHOP.tab<2&&!wearing(z)),p=live?1+Math.sin(UI.rt*4)*.02:1;
  g.save();g.translate(1066,532);g.scale(p,p);if(!live)g.globalAlpha=.55;nine("btn",-122,-32,244,64,3);txt(lab,0,10,25,"#fff6da");g.restore();inBox(944,500,244,64,shopAct);
  if(TOUCH.on){nine("btn",92,606,190,56,2.4);txt("Back",187,642,24,"#fff6da");inBox(92,606,190,56,()=>shopToggle(false));txt("Tap something to look, tap again to buy or wear it",320,641,19,"#e8d6c0","left")}
  else{const pd=mySlots()[0];hintRow(pd&&devKind(pd.dev)=="pad"?"[Stick]  Look around      "+pb("ok")+"  Buy or wear      "+pb("bk")+"  Back":"[A] [D]  Look around      [W] [S]  Change shelf      [F]  Buy or wear      [B]  Back",W/2,640,19);inBox(W/2+250,612,220,56,()=>shopToggle(false))}
  g.restore()}
/* the way in, from the menu and from the results */
function shopBtn(x,y){const p=1+Math.max(0,.3-(UI.rt-(SHOP.gain||-9)))*.5;g.save();g.translate(x,y);g.scale(p,p);nine("btn",-104,-27,208,54,2.4);
  if(TOUCH.on)txt("Shop",-44,9,24,"#fff6da");else{const q=mySlots()[0],pad=q?devKind(q.dev)=="pad":pads().length>0;hintRow(pad?"["+padNames()[1]+"]  Shop":"[B]  Shop",pad?-37:-34,0,pad?16:21)}const cz=SAVE.coins>99999?12:SAVE.coins>9999?14:SAVE.coins>999?17:20;txt(String(SAVE.coins),90,cz*.38,cz,"#ffe27a","right");g.font=cz*BZ+"px "+BODY;icon("coin",90-g.measureText(String(SAVE.coins)).width-cz*.8,0,cz*1.3);g.restore();inBox(x-104,y-27,208,54,()=>shopToggle(true))}
function padShop(){const b=pads().some(p=>p.buttons[8]&&p.buttons[8].pressed);if(b&&!SHOP.pad)shopToggle(!SHOP.open);SHOP.pad=b}
drawMenu=(f=>()=>{f();padShop();if(shopOn())drawShop();else{SHOP.hits=[];if(UI.menuT>1.4)shopBtn(W-124,TOUCH.on?112:44)}})(drawMenu);
drawOver=(f=>()=>{f();padShop();if(shopOn())drawShop();})(drawOver);
startGame=(f=>()=>{if(shopOn()){shopAct();return}f()})(startGame);
menuInput=(f=>()=>{if(shopOn())shopInput(localDevs().map(d=>readDev(d)));else f()})(menuInput);
toMenu=(f=>()=>{f();coinSeen=null})(toMenu);
addEventListener("keydown",e=>{if(e.repeat||state=="play"||NET.panel)return;if(e.code=="KeyB")shopToggle(!SHOP.open);else if(e.code=="Escape"&&SHOP.open)shopToggle(false)});
addEventListener("pointerdown",e=>{if(state=="play"||NET.panel||e.target.closest&&e.target.closest("button,input,#np,#stick"))return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,h=SHOP.hits.find(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h);if(h){const a=actx();a.resume&&a.resume();e.preventDefault();h.f()}});
