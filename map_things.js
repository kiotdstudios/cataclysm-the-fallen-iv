"use strict";
/* Everything the map editor can put down that is not an enemy. KIT[kind]: n name, tab, w h its size on the map (for clicking), foot [rx,ry] the ground it blocks, light {r,col,y}, draw(x,y) with x,y the middle of its foot. */
const PIECE={};/* pieces cut from the mountain's own art, kept once cut */
function piece(k,sx,sy,w,h,clean){if(PIECE[k])return PIECE[k];const im=STORY.img.stair_over;if(!im||!im.complete||!im.naturalWidth)return null;const[q,c]=mkc(w,h);c.drawImage(im,sx,sy,w,h,0,0,w,h);
  if(clean){const m=c.getImageData(0,0,w,h),d=m.data;for(let y=clean;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(d[o+2]>d[o]+14)d[o+3]=0}c.putImageData(m,0,0)}return PIECE[k]=q}
const cut=(k,n,r,foot,o={})=>({n,tab:"scenery",w:r[2]*2,h:r[3]*2,foot,dy:o.dy||8,...o,draw:(x,y,t)=>{const i=piece(k,...r);if(!i)return;if(foot)shadow(x,y+2,foot[0]*1.15,.3);
  /* a tall one thins out while Shadow is behind it */
  const b=cats[0],top=r[3]*2,hid=t&&top>130&&b&&b.y<y&&b.y>y-top+30&&Math.abs(b.x-x)<r[2]*.8;if(t)t.a=lerp(t.a==null?1:t.a,hid?.5:1,.12);
  g.save();g.globalAlpha*=t?t.a:1;g.imageSmoothingEnabled=false;g.drawImage(i,Math.round(x-r[2]),Math.round(y-top+(o.dy||8)),r[2]*2,top);g.restore()}});
const made=(n,a,foot)=>({n,tab:"scenery",w:ART[a][0]*2,h:ART[a][1]*2,foot,draw:(x,y)=>{shadow(x,y+2,ART[a][0]*.9,.35);stArt(a,x,y+6)}});
const dojo=(n,t,r,w,h,o={})=>({n,tab:"scenery",w,h,foot:t=="cushion"?null:[r,7],...o,draw:(x,y)=>_prop({t,x,y,r,w:0,grow:0,cut:false})});
const KIT={
/* the boss: only his front is drawn so far, so he stands and breathes and does not fight yet. Twice Bone Breaker's height. */
maw:{n:"Iron Maw (boss)",tab:"enemies",w:150,h:216,foot:[52,17],draw:(x,y)=>{const i=STORY.img.maw;if(!i||!i.complete||!i.naturalWidth)return;const b=1+Math.sin(time*2.1)*.012,s=2.2,h=98*s*b;shadow(x,y+2,66,.42);glow(x,y-4,96,"#ff6a1f",.22+.05*Math.sin(time*5));g.save();g.imageSmoothingEnabled=false;g.drawImage(i,x-36*s,y+10-h,85*s,h);g.restore()}},
/* the four numbers are x, y, w, h in stair_over.webp */
pine:cut("pine","Tall pine",[138,0,95,196,140],[20,9],{dy:10}),pine2:cut("pine2","Young pine",[555,322,71,73],[24,9]),
bush:cut("bush","Snowy bush",[156,549,41,37],[30,9]),bushes:cut("bushes","Two bushes",[486,475,67,50],[50,12]),
rock:cut("rock","Big rock",[554,475,64,48],[50,14]),rock2:cut("rock2","Small rock",[198,549,44,31],[32,10]),
lampS:cut("lampS","Stone lantern",[430,475,27,53],[18,9],{light:{r:74,col:"#ff9a4a",y:-62}}),lampL:cut("lampL","Iron lantern",[108,549,19,38],[12,6],{light:{r:58,col:"#ff9a4a",y:-44}}),
rune:cut("rune","Rune stone, lit",[55,549,27,40],[22,8],{light:{r:46,col:"#ffd98a",y:-34}}),rune2:cut("rune2","Rune stone",[128,549,27,38],[22,8]),slab:cut("slab","Plain stone",[83,549,24,39],[20,8]),
bowl:cut("bowl","Stone bowl (looks only)",[349,475,80,58],[74,26],{dy:20}),
fire:{n:"Bonfire",tab:"scenery",w:112,h:120,foot:[48,16],light:{r:140,col:"#ff6a1f",y:-10},draw:(x,y)=>stFire([x-SX,y-SY,54])},
bench:made("Work bench","bench",[30,8]),deck:made("Stack of planks","deck",[56,14]),stump:made("Stump with axe","stump",[14,6]),pile:made("Log pile","pile7",[40,9]),tub:made("Water tub","tub",[34,10]),wall:made("Half-built wall","wall6",[42,8]),
paper:dojo("Paper lamp","lamp",16,36,68,{light:{r:60,col:"#ffc070",y:-34}}),pot:dojo("Blue pot","pot",16,40,44),post:dojo("Training post","post",16,42,106),bonsai:dojo("Bonsai","bonsai",20,88,84),cushion:dojo("Cushion","cushion",24,72,60),
fish:{n:"Fish, +1 heart",tab:"pickups",w:52,h:52,item:"fish"},bheart:{n:"Extra heart slot",tab:"pickups",w:56,h:56,item:"bheart"},
coins:{n:"25 coins",tab:"pickups",w:56,h:44,draw:(x,y)=>{shadow(x,y+4,20,.3);glow(x,y-10,44,"#ffd24a",.35);for(const[a,b]of[[-13,0],[13,1],[0,-11]])icon("coin",x+a,y-8+b,30,0,1)}}};
const MT={L:[],items:[]};
const mtRoom=()=>MK.data.rooms[STORY.room]||{things:[],people:{},enemies:[]};
const mtGot=o=>o.k=="coins"?(SAVE.found||{})["pk_"+o.id]&&!MK.trying||STORY.flags["pk_"+o.id]:STORY.flags["pk_"+o.id];
/* every villager is known by his picture's name, and by a number after it when there are two alike */
MT.key=(L,n)=>{const i=L.filter(q=>q.sh==n.sh).indexOf(n);return n.sh+(i?"#"+i:"")};
stRoom=(f=>(room,at)=>{f(room,at);const R=mtRoom(),P=STORY.npcs.filter(n=>!n.elder);
  for(const n of P){const m=R.people[MT.key(P,n)];if(!m)continue;n.x+=m[0];n.y+=m[1];if(n.path)n.path=n.path.map(p=>[p[0]+m[0],p[1]+m[1]])}
  MT.L=R.things.filter(o=>KIT[o.k]&&!(KIT[o.k].tab=="pickups"&&mtGot(o)));
  props=props.concat(MT.L.filter(o=>KIT[o.k].draw).map(o=>{const t={};const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,o,f:()=>{if(Math.abs(SX+o.x-cam.x)<W/2/cam.z+260&&Math.abs(SY+o.y-cam.y)<H/2/cam.z+420&&!o.got)KIT[o.k].draw(SX+o.x,SY+o.y,t)}};
    /* the game moves loose props about; these stay where they were put */
    Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:()=>SY+o.y,set(){}});return p}));
  MT.items=MT.L.filter(o=>KIT[o.k].item).map(o=>Object.assign(mkDrop(SX+o.x,SY+o.y,KIT[o.k].item),{x:SX+o.x,y:SY+o.y,life:1e6,mt:o}));drops.push(...MT.items)})(stRoom);
stFree=(f=>(x,y)=>{if(!f(x,y))return false;for(const o of MT.L){const s=KIT[o.k].foot;if(!s)continue;const a=(x-SX-o.x)/(s[0]+12),b=(y-SY-o.y)/(s[1]+5);if(a*a+b*b<1)return false}return true})(stFree);
lightPass=(f=>()=>{f();if(STORY.on)for(const o of MT.L){const l=KIT[o.k].light;if(l)glow(SX+o.x,SY+o.y+l.y,l.r+Math.sin(time*5+o.x)*4,l.col,.32+.05*Math.sin(time*9+o.y))}})(lightPass);
/* each pickup is there once in a story; the game clears loose drops when Shadow falls, so these are put back */
update=(f=>dt=>{f(dt);if(!STORY.on||state!="play"||STORY.fadeTo)return;const k=cats[0];if(!k)return;
  MT.items=MT.items.filter(p=>{if(p.life<=0){STORY.flags["pk_"+p.mt.id]=1;return false}p.life=1e6;if(!drops.includes(p))drops.push(p);return true});
  for(const o of MT.L)if(o.k=="coins"&&!o.got&&!k.down&&Math.hypot(k.x-SX-o.x,k.y-SY-o.y)<36){o.got=1;STORY.flags["pk_"+o.id]=1;if(!MK.trying){SAVE.found=SAVE.found||{};SAVE.found["pk_"+o.id]=1;bank(25)}floatText(k.x,k.y-70,"+25","#ffe27a",true);burst(SX+o.x,SY+o.y-10,"#ffd24a",14,200,{glow:true});SFX.coin&&SFX.coin()}})(update);
/* "Try it" in the editor opens the game here: ?try=room,x,y starts at that spot with the unpublished map, and saves nothing */
if(MK.trying){STORY.load();const a=(location.search.match(/[?&]try=([\w.,-]+)/)||["",""])[1].split(","),go=setInterval(()=>{if(!(window.SH&&animAll&&animGot>=animAll&&STORY.ready()&&state=="menu"))return;clearInterval(go);startStory();
  Object.assign(STORY.flags,{woke:1,stone:1,road:1,stair:1,fed:1,les1:1,les2:1,les3:1});Object.assign(STORY.elder,{ghost:0,go:true,there:true,x:764,y:424});STORY.mode="play";STORY.fade=0;STORY.look=null;const r=ROOMS[a[0]]?a[0]:"stair";stRoom(r,isFinite(a[1])&&isFinite(a[2])&&a[2]!==""?[+a[1],+a[2]]:null);const k=cats[0];k.hp=k.mhp;k.inv=1.5},120);
  const b=document.createElement("a");b.textContent="Back to the editor";b.href="editor/";b.style.cssText="position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:9;font:20px 'Jersey 20',sans-serif;color:#ffe6b0;background:#1c1016e6;border:2px solid #a8743a;border-radius:10px;padding:8px 16px;text-decoration:none";document.body.append(b)}
