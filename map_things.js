"use strict";
/* Everything the map editor can put down that is not an enemy. KIT[kind]: n name, tab, w h its size on the map (for clicking), foot [rx,ry] the ground it blocks, light {r,col,y}, draw(x,y) with x,y the middle of its foot. */
const PIECE={};/* trees, stones and lanterns from scenery.webp, kept once cut */
function piece(k,sx,sy,w,h,from){if(PIECE[k])return PIECE[k];const im=STORY.img[from||"scenery"];if(!im||!im.complete||!im.naturalWidth)return null;const[q,c]=mkc(w,h);c.drawImage(im,sx,sy,w,h,0,0,w,h);return PIECE[k]=still(q)}
/* the shadow of a piece is made from its own outline: the lowest `low` rows of it, moved a little down and to the right, so it always touches the piece. Trees also get a faint round shade at the root */
const SHADE={},WHOLE={},SP=12;
/* is any of it on the screen? what is not is left out before the sorting */
const mtSeen=(K,x,y)=>{const u=W/2/cam.z+30,v=H/2/cam.z+30;return Math.abs(x-cam.x)<u+K.w/2&&y-K.h<cam.y+v&&y+40>cam.y-v};
function shade(k,i,low,root){if(SHADE[k])return SHADE[k];const w=i.width,h=i.height,A=i.getContext("2d").getImageData(0,0,w,h).data,[q,c]=mkc(w+SP*2,h+SP*2),D=c.createImageData(q.width,q.height),put=(x,y,a)=>{x+=SP;y+=SP;if(x<0||y<0||x>=q.width||y>=q.height)return;const p=(y*q.width+x)*4;D.data[p]=10;D.data[p+1]=14;D.data[p+2]=38;D.data[p+3]=Math.max(D.data[p+3],a)};
  if(root){const[cx,rx]=root,ry=rx*.34;for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-rx;x<=rx;x++)if(x*x/rx/rx+y*y/ry/ry<=1)put(cx+x+2,h-5+y,52)}
  for(let y=Math.max(0,h-low);y<h;y++)for(let x=0;x<w;x++)if(A[(y*w+x)*4+3]>120)for(const[a,b,v]of[[0,1,112],[1,1,112],[-1,1,112],[2,2,112],[0,2,112],[1,3,58],[3,2,58],[4,3,58],[-2,1,58]])put(x+a,y+b,v);
  c.putImageData(D,0,0);return SHADE[k]=q}
const cut=(k,n,r,foot,o={})=>({n,tab:"scenery",wild:1,w:r[2]*2,h:r[3]*2,foot,dy:o.dy||8,...o,/* is there paint at this spot? for picking it up in the editor */solidAt:(dx,dy)=>{const i=piece(k,...r,o.img);if(!i)return true;const A=i.px||(i.px=i.getContext("2d").getImageData(0,0,r[2],r[3]).data),x=Math.floor((dx+r[2])/2),y=Math.floor((dy+r[3]*2-(o.dy||8))/2);if(x<0||y<0||x>=r[2]||y>=r[3])return false;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(A[((y+b)*r[2]+x+a)*4+3]>120)return true;return false},draw:(x,y,t)=>{const i=piece(k,...r,o.img);if(!i)return;
  /* a bridge: the boards and the far rail lie under everybody (see stRoom), only the near rail is drawn in front */if(o.deck&&t&&t.near){const d=o.deck;g.save();g.imageSmoothingEnabled=false;g.drawImage(i,0,d,r[2],r[3]-d,Math.round(x-r[2]),Math.round(y-r[3]*2+(o.dy||8))+d*2,r[2]*2,(r[3]-d)*2);g.restore();return}
  /* a tall one thins out while Shadow is behind it */
  const b=cats[0],top=r[3]*2,hid=t&&top>130&&b&&b.y<y&&b.y>y-top+30&&Math.abs(b.x-x)<r[2]*.8;if(t)t.a=lerp(t.a==null?1:t.a,hid?.5:1,.12);
  g.save();g.globalAlpha*=t?t.a:1;g.imageSmoothingEnabled=false;/* the piece and its shadow as one picture: a wood is a lot of trees */let b2=WHOLE[k];if(!b2){const sd=shade(k,i,o.low||10,o.root),[q,c]=mkc(sd.width,sd.height);c.drawImage(sd,0,0);c.drawImage(i,SP,SP);b2=WHOLE[k]=still(q)}g.drawImage(b2,Math.round(x-r[2])-SP*2,Math.round(y-top+(o.dy||8))-SP*2,b2.width*2,b2.height*2);g.restore()}});
const made=(n,a,foot)=>({n,tab:"scenery",w:ART[a][0]*2,h:ART[a][1]*2,foot,draw:(x,y)=>{shadow(x,y+2,ART[a][0]*.9,.35);stArt(a,x,y+6)}});
const dojo=(n,t,r,w,h,o={})=>({n,tab:"scenery",w,h,foot:t=="cushion"?null:[r,7],...o,draw:(x,y)=>_prop({t,x,y,r,w:0,grow:0,cut:false})});
const KIT={
/* the four numbers are x, y, w, h in scenery.webp */
pine:cut("pine","Tall pine",[1,1,97,155],[20,9],{dy:10,low:9,root:[50,30]}),pine2:cut("pine2","Young pine",[189,1,71,80],[24,9],{low:7,root:[35,22]}),
pineB:cut("pineB","Wide pine",[100,1,87,152],[20,9],{dy:10,low:9,root:[46,30]}),boulder:cut("boulder","Boulder",[612,1,59,63],[46,16],{dy:14,low:26}),
bush:cut("bush","Snowy bush",[262,1,40,35],[30,9],{low:14}),bushes:cut("bushes","Two bushes",[304,1,65,47],[50,12],{low:24}),
rock:cut("rock","Big rock",[371,1,61,45],[50,14],{low:26}),rock2:cut("rock2","Small rock",[567,1,43,28],[32,10],{low:14}),
lampS:cut("lampS","Stone lantern",[434,1,27,53],[18,9],{light:{r:74,col:"#ff9a4a",y:-62}}),lampL:cut("lampL","Iron lantern",[463,1,18,38],[12,6],{light:{r:58,col:"#ff9a4a",y:-44}}),
rune:cut("rune","Rune stone, lit",[483,1,27,40],[22,8],{light:{r:46,col:"#ffd98a",y:-34}}),rune2:cut("rune2","Rune stone",[512,1,27,38],[22,8]),slab:cut("slab","Plain stone",[541,1,24,39],[20,8]),
bowl:cut("bowl","Stone bowl",[673,1,80,58],[74,26],{dy:20,low:28}),
fire:{n:"Bonfire",tab:"scenery",wild:1,w:112,h:120,foot:[48,16],light:{r:140,col:"#ff6a1f",y:-10},draw:(x,y)=>stFire([x-SX,y-SY,54])},
bench:made("Work bench","bench",[30,8]),deck:made("Stack of planks","deck",[56,14]),stump:made("Stump with axe","stump",[14,6]),pile:made("Log pile","pile7",[40,9]),tub:made("Water tub","tub",[34,10]),wall:made("Half-built wall","wall6",[42,8]),
paper:dojo("Paper lamp","lamp",16,36,68,{light:{r:60,col:"#ffc070",y:-34}}),pot:dojo("Blue pot","pot",16,40,44),post:dojo("Training post","post",16,42,106),bonsai:dojo("Bonsai","bonsai",20,88,84),cushion:dojo("Cushion","cushion",24,72,60),
fish:{n:"Fish, +1 heart",tab:"pickups",w:52,h:52,item:"fish"},bheart:{n:"Extra heart slot",tab:"pickups",w:56,h:56,item:"bheart"},
coins:{n:"25 coins",tab:"pickups",w:56,h:44,draw:(x,y)=>{shadow(x,y+4,20,.3);glow(x,y-10,44,"#ffd24a",.35);for(const[a,b]of[[-13,0],[13,1],[0,-11]])icon("coin",x+a,y-8+b,30,0,1)}}};
const MT={L:[],items:[],blocks:[]};
/* A piece may have several footprint ellipses, e.g. the original fallen trunks.
   Empty feet explicitly preserve decorative/non-colliding original forest pieces. */
const mtFeet=o=>Array.isArray(o.feet)?o.feet:KIT[o.k]?.feet|| (KIT[o.k]?.foot?[[0,0,...KIT[o.k].foot]]:[]);
const mtBlock=(x,y,px=12,py=5)=>MT.blocks.some(o=>mtFeet(o).some(([dx,dy,rx,ry])=>((x-o.x-dx)/(rx+px))**2+((y-o.y-dy)/(ry+py))**2<1));
const mtRoom=()=>MK.data.rooms[STORY.room]||{things:[],people:{},enemies:[]};
const mtGot=o=>o.k=="coins"?(SAVE.found||{})["pk_"+o.id]&&!MK.trying||STORY.flags["pk_"+o.id]:STORY.flags["pk_"+o.id];
/* every villager is known by his picture's name, and by a number after it when there are two alike */
MT.key=(L,n)=>{const i=L.filter(q=>q.sh==n.sh).indexOf(n);return n.sh+(i?"#"+i:"")};
stRoom=(f=>(room,at)=>{f(room,at);const R=mtRoom(),P=STORY.npcs.filter(n=>!n.elder);
  for(const n of P){const m=R.people[MT.key(P,n)];if(!m)continue;n.x+=m[0];n.y+=m[1];if(n.path)n.path=n.path.map(p=>[p[0]+m[0],p[1]+m[1]])}
  MT.L=R.things.filter(o=>KIT[o.k]&&!(KIT[o.k].tab=="pickups"&&mtGot(o)));MT.blocks=MT.L.filter(o=>mtFeet(o).length&&o.x>-60&&o.y>-60&&o.x<rw()+60&&o.y<rh()+90);
  /* a house brings its door along, and whoever comes out stands in front of it */
  if(ROOMS[room]?.doors)for(const d of ROOMS[room].doors){const o=R.things.find(o=>KIT[o.k]?.door?.to===d.to);if(!o)continue;d.x=o.x+KIT[o.k].door.dx;d.y=o.y+KIT[o.k].door.dy;d.out=1}
  /* the first open ground below the step, so nobody comes out into a wall or a tree */
  const clear=(x,y)=>{const F=ROOMS[room];return[F.floor,...(F.more||[])].some(p=>inPoly(p,x,y))&&!R.things.some(o=>mtFeet(o).some(([a,b,rx,ry])=>((x-o.x-a)/(rx+14))**2+((y-o.y-b)/(ry+7))**2<1))};
  for(const d of ROOMS[room]?.doors||[])if(d.out){const q=ROOMS[d.to]?.doors.find(q=>q.to===room);if(!q)continue;let at=[d.x,d.y+12];find:for(let r=10;r<150;r+=6)for(const u of[0,.35,-.35,.7,-.7,1.1,-1.1]){const x=d.x+Math.sin(u)*r,y=d.y+Math.cos(u)*r;if(clear(x,y)){at=[Math.round(x),Math.round(y)];break find}}q.at=at}
  /* Frostfall's lanterns light up as he passes: that list follows the pieces too */
  if(room==="stair"&&!window.EDITOR)ROOMS.stair.lamps=R.things.filter(o=>KIT[o.k]?.light&&!KIT[o.k].door).map(o=>[o.x,o.y+KIT[o.k].light.y+8]);
  props=props.concat(MT.L.filter(o=>KIT[o.k].deck).map(o=>{const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:()=>KIT[o.k].draw(SX+o.x,SY+o.y,null,o)};Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:()=>-1e5,set(){}});return p}),MT.L.filter(o=>KIT[o.k].draw).map(o=>{const t={near:!!KIT[o.k].deck&&!window.EDITOR};const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,o,f:()=>{if(Math.abs(SX+o.x-cam.x)<W/2/cam.z+Math.max(260,KIT[o.k].w/2)&&Math.abs(SY+o.y-cam.y)<H/2/cam.z+Math.max(420,KIT[o.k].h)&&!o.got)KIT[o.k].draw(SX+o.x,SY+o.y,t,o)}};p.seen=()=>mtSeen(KIT[o.k],SX+o.x,SY+o.y);
    /* the game moves loose props about; these stay where they were put */
    Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:()=>KIT[o.k].under?-9e4:SY+o.y+(KIT[o.k].tfKind==="pile"?14:0),set(){}});return p}));
  MT.items=MT.L.filter(o=>KIT[o.k].item).map(o=>Object.assign(mkDrop(SX+o.x,SY+o.y,KIT[o.k].item),{x:SX+o.x,y:SY+o.y,life:1e6,mt:o}));drops.push(...MT.items)})(stRoom);
stFree=(f=>(x,y)=>f(x,y)&&!mtBlock(x-SX,y-SY))(stFree);
lightPass=(f=>()=>{f();if(STORY.on)for(const o of MT.L){const l=KIT[o.k].light;if(l&&(STORY.room!=="stair"||window.EDITOR))glow(SX+o.x+(l.x||0),SY+o.y+l.y,l.r+Math.sin(time*5+o.x)*4,l.col,.32+.05*Math.sin(time*9+o.y))}})(lightPass);
/* each pickup is there once in a story; the game clears loose drops when Shadow falls, so these are put back */
update=(f=>dt=>{f(dt);if(!STORY.on||state!="play"||STORY.fadeTo)return;const k=cats[0];if(!k)return;
  MT.items=MT.items.filter(p=>{if(p.life<=0){STORY.flags["pk_"+p.mt.id]=1;return false}p.life=1e6;if(!drops.includes(p))drops.push(p);return true});
  for(const o of MT.L)if(o.k=="coins"&&!o.got&&!k.down&&Math.hypot(k.x-SX-o.x,k.y-SY-o.y)<36){o.got=1;STORY.flags["pk_"+o.id]=1;if(!MK.trying){SAVE.found=SAVE.found||{};SAVE.found["pk_"+o.id]=1;bank(25)}floatText(k.x,k.y-70,"+25","#ffe27a",true);burst(SX+o.x,SY+o.y-10,"#ffd24a",14,200,{glow:true});SFX.coin&&SFX.coin()}})(update);
/* "Try it" in the editor opens the game here: ?try=room,x,y starts at that spot with the unpublished map, and saves nothing */
if(MK.trying){STORY.load();const a=(location.search.match(/[?&]try=([\w.,-]+)/)||["",""])[1].split(","),go=setInterval(()=>{if(!(window.SH&&animAll&&animGot>=animAll&&STORY.ready()&&state=="menu"))return;clearInterval(go);startStory();
  Object.assign(STORY.flags,{woke:1,stone:1,road:1,stair:1,fed:1,les1:1,les2:1,les3:1});Object.assign(STORY.elder,{ghost:0,go:true,there:true,x:764,y:424});STORY.mode="play";STORY.fade=0;STORY.look=null;const r=ROOMS[a[0]]?a[0]:"stair";if(r=="pass")Object.assign(STORY.flags,{bowl:1,pass:1,whole:1});if(r=="timber")Object.assign(STORY.flags,{whole:1,bowl:1,pass:1,ch1:1,tfgone:1});if(r=="divide"||r=="throne")Object.assign(STORY.flags,{whole:1,bowl:1,pass:1,ch1:1,ch2:1,tfgone:1});stRoom(r,isFinite(a[1])&&isFinite(a[2])&&a[2]!==""?[+a[1],+a[2]]:null);const k=cats[0];if(r=="pass"||r=="timber"||r=="divide"||r=="throne")k.lv=3;k.hp=k.mhp;k.inv=1.5},120);
  const b=document.createElement("a");b.textContent="Back to the editor";b.href="editor/#"+(a[0]||"stair");b.style.cssText="position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:9;font:20px 'Jersey 20',sans-serif;color:#ffe6b0;background:#1c1016e6;border:2px solid #a8743a;border-radius:10px;padding:8px 16px;text-decoration:none";document.body.append(b)}
