"use strict";
/* TIMBERFALL FOREST, area 2. chapter2.js makes a chapter of it; ?try=timber opens it straight away
   The ground is one PixelLab picture (assets/story/timber.webp, 3360 by 768, shown at double size; everything east of the first 1376 is laid from pieces of the painted west); trees and trunks are loose pieces cut from two sheets (timber_a, timber_b).
   What the code draws is only there until the pictures have loaded.
   What makes it different from Frostfall Peak: no snow and no water. Autumn trees that shed their leaves, giants broken off by the storm, a dry gorge crossed on fallen trunks,
   leaf heaps to hide in, a leaning tree Shadow can cut down to make his own bridge, and a Purification Bowl that is a hollow stump full of glowing leaves. */
{
const TW=6720,TW0=2752,TH=1536,R0=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
/* ---------- the ground ---------- */
const blob=(cx,cy,rx,ry,n=22,j=.1)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=1+(R0()-.5)*2*j;return[Math.round(cx+Math.cos(a)*rx*q),Math.round(cy+Math.sin(a)*ry*q)]});
const lane=(L,w)=>{const A=[],B=[];L.forEach((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/m*w/2,y=(b[0]-a[0])/m*w/2;A.push([p[0]+x,p[1]+y]);B.unshift([p[0]-x,p[1]-y])});return A.concat(B)};
const HOLLOW=[1150,312,1610,392];
const LAND=[blob(270,440,250,140),[[24,380],[200,372],[200,510],[24,505]],lane([[430,440],[640,440]],150),blob(850,430,285,185),lane([[1060,380],[1190,352]],120),
 lane([[800,560],[730,700],[700,860]],130),blob(700,1030,310,195),lane([[470,1110],[330,1200]],96),blob(240,1245,165,105),lane([[940,1040],[1130,1042]],120),blob(1180,1042,92,92),
 blob(1900,430,350,205),blob(1610,352,90,80),lane([[1890,600],[1850,760],[1760,900],[1690,1000]],130),blob(1690,1035,110,92),lane([[1740,1050],[1960,1090]],130),blob(2270,1090,370,230,26,.05),
 lane([[2190,400],[2330,350]],110),blob(2470,330,190,120),lane([[2580,1040],[2790,985]],120)];
/* THE EAST: from the stone ring to a village in the trees where nobody fights, and south into the deep wood; the Great Stump lies on the other way round.
   From the deep wood one road runs on east to Red Hound's own ground, over two more gorges. Each has a tree leaning over it that Shadow has to cut down.
   EXIT, the road out behind him, stays shut until he is beaten. */
const S1=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242),blob1=(cx,cy,rx,ry,n=26,j=.07)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=1+(S1()-.5)*2*j;return[Math.round(cx+Math.cos(a)*rx*q),Math.round(cy+Math.sin(a)*ry*q)]});
const VIL=[3440,470,600,300],YARD=[5960,790,580,320],EXIT=lane([[6500,790],[6620,776],[6760,770]],130);
const EAST=[lane([[2590,335],[2760,380],[2920,425]],124),blob1(...VIL),lane([[3440,740],[3490,840],[3430,960]],130),blob1(3400,1130,360,215),lane([[3110,1125],[2910,1015],[2730,985]],126),lane([[3700,1120],[3900,1066],[4060,1044]],130),blob1(4110,1042,92,92),
 blob1(4620,1042,120,98),lane([[4650,1000],[4770,880],[4810,730]],126),blob1(4880,700,120,96),blob1(5392,706,104,92),lane([[5400,706],[5480,745]],124),blob1(...YARD,40,0)];
LAND.push(...EAST,EXIT);
const inVil=(x,y,m=0)=>((x-VIL[0])/(VIL[2]+m))**2+((y-VIL[1])/(VIL[3]+m))**2<1;
const TUN=[[HOLLOW[0],HOLLOW[1]],[HOLLOW[2],HOLLOW[1]],[HOLLOW[2],HOLLOW[3]],[HOLLOW[0],HOLLOW[3]]];
ROOMS.timber={w:TW,h:TH,floor:LAND[0],more:[...LAND.slice(1),TUN],solid:[],front:[],doors:[],spawn:[120,440],fires:[[3440,505,46,1,"campfire"]],lamps:[],dark:.06,snow:0,chap:"Chapter 2",back:"#120c10"};
const R=ROOMS.timber,BOWL=[700,1010],LEAN=[1226,1006],TF={ca:0,creak:9,wind:0,hide:0,leaf:[],nest:null,rust:0,D:[],YARD,EAST:[...EAST,EXIT]};window.TF=TF;
/* The bowl is solid at ground level; its scripted rest hop still enters it. */
R.solid.push([BOWL[0],BOWL[1]+38,100,43]);
/* people who left the Shrine of Bastet, and people who were here before them */
Object.assign(TALK,{
tvlamp:[["Lamp keeper","Warm light, see? Yellow. If you ever see a green one out there, don't walk to it."],["Lamp keeper","And if it goes out all at once, look for the eyes. Only one of them has any."]],
tvold:[["Old storyteller","He was a lantern-maker once, the hollow one. He went into the wood to find a lost kitten and the wood kept him."],["Old storyteller","Your sword goes straight through him. He has to be solid to hit you, though. Turn round and be ready."],[S_,"Good to know."]],
tvmum:[["Mother","Shadow! We never made it down the valley. The road's shut and the woods are full of them."],["Mother","But they won't come in here. Nobody can tell me why."]],
tvkit:[["Kitten","Mister Fish says this is our house now. It's a TREE."]],
tvdad:[["Father","Built a house, left a house, now I'm living in a stump. Roof's better than the last one, I'll say that."]],
tvhurt:[["Wounded hunter","I went out to the far stump with four others. He cut a hole in the air and came out of it behind us."],["Wounded hunter","The red one. When you see the ring of teeth, don't stand in it. That's all I've got."]],
tvsweep:[["Sweeper","You try sweeping a forest."]],
tvhug:[["Two sisters","We're staying together from now on. Even if it's in a log."]],
tvwood:[["Woodcutter","Everything's down already. Storm did my whole year's work in one night. I just cut it up."],["Woodcutter","The red one moved into the far stump, past the deep wood. Both bridges went down in the storm. Two trees are leaning over the gaps, though. That sword of yours still cut?"],[S_,"It cuts."]]});
/* the three leaning trees: where the foot is, the ground each one makes when it is down, and the flag that remembers it */
/* Match the visible fallen trunk: the artwork is rotated almost 90 degrees,
   with transparent margins. Only the narrow wooden surface is walkable. */
const LOG_ANGLE=Math.PI/2-.02,LOG_ROOT=8,LOG_LENGTH=428,LOG_WIDTH=17;
const logSurface=(x,y)=>[[-LOG_WIDTH,-8],[-LOG_WIDTH,-LOG_LENGTH],[LOG_WIDTH,-LOG_LENGTH],[LOG_WIDTH,-8]].map(([u,v])=>[x+LOG_ROOT+u*Math.cos(LOG_ANGLE)-v*Math.sin(LOG_ANGLE),y+u*Math.sin(LOG_ANGLE)+v*Math.cos(LOG_ANGLE)]);
const LT=[[LEAN[0],LEAN[1]+30,"tflog"],[4156,1036,"tflog2"],[4936,700,"tflog3"]].map(([x,y,flag],i)=>({x,y,flag,i,fell:0,cuts:0,t:0,hit:0,log:logSurface(x,y)}));TF.LT=LT;
CAST.timber=()=>[N("lamp",3075,505,"tvlamp",{fl:-1}),N("sad",3318,482,"tvold"),N("mother",3630,480,"tvmum",{still:1,fl:-1}),N("father",3692,502,"tvdad",{still:1}),N("kitten",3585,520,"tvkit",{still:1,small:1}),N("crutch",3200,430,"tvhurt"),N("sweep",3575,705,"tvsweep"),N("hug",3445,392,"tvhug"),N("saw",3790,575,"tvwood",{fl:-1})];
SPOTS.timber=[{x:BOWL[0],y:BOWL[1]+46,r:128,leap:1,act:()=>nestIn(),name:"Rest in the leaves"},{x:6630,y:776,r:80,when:F=>F.ch2,act:()=>say([["","The road goes on, out of the trees. This is as far as the map runs for now."]]),name:"Look down the road"},
 {x:3440,y:552,r:74,act:()=>vilRest(),name:"Rest by the fire"},{x:3950,y:590,r:70,act:()=>{if(STORY.flags.tfcoin2)return say([["","Just moss."]]);STORY.flags.tfcoin2=1;SFX.coin&&SFX.coin();burst(SX+3950,SY+585,"#ffd24a",16,220,{glow:true});for(let i=0;i<8;i++)drops.push(Object.assign(mkCoin(SX+3950+rnd(-50,50),SY+590+rnd(-20,20),2)));say([["","A little shrine of stacked stones, and an offering nobody came back for."]])},name:"Look at the stones"},
 {x:240,y:1235,r:70,act:()=>{if(STORY.flags.tfcoin)return say([["","Only leaves now."]]);STORY.flags.tfcoin=1;SFX.coin&&SFX.coin();burst(SX+240,SY+1225,"#ffd24a",16,220,{glow:true});say([["","Under the roots, wrapped in a leaf: a few old coins."],[S_,"Somebody was hiding here."]])},name:"Look under the roots"}];
/* ---------- pieces: each is drawn once, at half size, in chunky pixels ---------- */
const AUT=[["#5a1a14","#8e2a1a","#c4441e","#e8702a"],["#6a3410","#a85a16","#d98a22","#f4bc48"],["#5e1c28","#92283a","#c8404a","#ec7a62"],["#5c4a12","#8e7a1e","#c4a632","#e8d466"]];
const BARK=["#1c1216","#2e1d1c","#452c24","#5e3f2e","#7a563c"],WOOD=["#6e4526","#9a6a38","#c89a58","#e8c88a"];
const px=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
/* a trunk, column by column: light on the left, ridges in the bark, roots flaring out at the foot */
function trunk(c,cx,top,bot,w,o={}){for(let y=top;y<bot;y++){const u=(y-top)/(bot-top),f=u>.8?(u-.8)*5:0,W=w*(1+u*.12)+f*f*w*.75,x0=cx-W/2;for(let i=0;i<W;i++){const v=i/W,r=Math.sin(i*1.9+Math.sin(y*.09)*1.3)+Math.sin(i*.7+y*.03)*.6;let s=v<.08||v>.93?0:v<.42?3:v<.7?2:1;if(r>1)s=Math.max(0,s-1);else if(r<-1.1&&v<.6)s=Math.min(4,s+1);px(c,x0+i,y,1,1,BARK[s])}}
  if(o.moss)for(let i=0;i<w*2.4;i++){const y=bot-R0()*R0()*(bot-top)*.7;px(c,cx-w/2+R0()*w*.55,y,2,1,R0()<.5?"#56682a":"#3e4e22")}}
const clump=(c,x,y,r,P)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=Math.hypot(i,j*1.25)/r+(R0()-.5)*.26;if(q>1)continue;const l=(-i*.45-j)/r+(R0()-.5)*.7;px(c,x+i,y+j,1,1,P[l>.62?3:l>.1?2:l>-.5?1:0])}};
const TREE=[];for(let v=0;v<6;v++){const P=AUT[v%4],[tk,t]=mkc(120,170),[ck,c]=mkc(120,120);trunk(t,60,70,166,13,{moss:1});for(const[a,b]of[[-1,.5],[1,.35],[-1,.15]])for(let i=0;i<24;i++)px(t,60+a*(4+i),104-b*60-i*.8,3,3,BARK[i%5?2:3]);
  const L=v<3?[[36,62,25],[84,58,26],[60,74,24],[46,38,26],[76,34,25],[60,24,20]]:[[30,70,20],[90,66,22],[60,66,28],[42,44,22],[80,42,23],[60,28,22],[62,48,24]];for(const[x,y,r]of L)clump(c,x,y,r,[P[0],P[0],P[1],P[2]]);for(const[x,y,r]of L)clump(c,x-3,y-5,r*.72,P);TREE.push({tk,ck,P})}
/* a giant snapped off by the storm: pale splinters where it broke, claw marks lower down */
const GIANT=[];for(let v=0;v<3;v++){const[k,c]=mkc(110,190),w=[52,44,58][v],top=[58,86,30][v];trunk(c,55,top,186,w,{moss:1});for(let i=0;i<w;i++){const x=55-w/2+i,h=Math.abs(Math.sin(i*1.3+v))*16+Math.abs(Math.sin(i*.31+v*2))*26*(v==1?1-i/w:i/w)+4;for(let y=0;y<h;y++)px(c,x,top-y,1,1,y>h-2?WOOD[3]:WOOD[(i+(y>>2))%3])}for(let i=0;i<w;i++)px(c,55-w/2+i,top+Math.sin(i)*2,1,3,BARK[1]);
  if(v!=1)for(let s=0;s<3;s++)for(let i=0;i<22;i++){px(c,40+s*7+i*.35,118+i,2,1,WOOD[1]);px(c,41+s*7+i*.35,118+i,1,1,"#e06a4a")}GIANT.push(k)}
/* what stands low: snapped off short trunks, bushes and ferns. These go wherever a whole tree would hide the path */
const SNAG=[],BUSH=[];for(let v=0;v<4;v++){const w=[22,30,18,26][v],h=[52,38,64,30][v],[k,c]=mkc(w*2.4,h+34),cx=k.width/2,b=h+30;trunk(c,cx,b-h,b,w,{moss:1});for(let i=0;i<w;i++){const q=Math.abs(Math.sin(i*1.7+v))*9+Math.abs(Math.sin(i*.4+v*1.7))*16*(v&1?i/w:1-i/w)+2;for(let y=0;y<q;y++)px(c,cx-w/2+i,b-h-y,1,1,y>q-2?WOOD[3]:WOOD[(i+(y>>2))%3])}SNAG.push(k)}
for(let v=0;v<5;v++){const[k,c]=mkc(58,40),P=v==4?["#1e2a16","#34461e","#52682a","#7c8f3a"]:AUT[v];for(const[x,y,q]of[[17,27,12],[40,28,12],[29,19,14]])clump(c,x,y,q,[P[0],P[0],P[1],P[2]]);for(const[x,y,q]of[[15,24,8],[37,25,8],[27,15,9]])clump(c,x,y,q,P);BUSH.push(k)}
/* a trunk lying on its side, sawn end to the left */
const DOWN=[];for(const[L,r]of[[150,17],[104,13],[200,24]]){const[k,c]=mkc(L+r*2+6,r*2+14);for(let x=r;x<L+r;x++)for(let y=-r;y<=r;y++){const v=(y+r)/(2*r),s=v<.08?1:v<.3?4:v<.55?3:v<.8?2:1,n=Math.sin(y*1.7+Math.sin(x*.07)*1.6);px(c,x,y+r+4,1,1,BARK[clamp(s-(n>.8?1:0),0,4)])}
  for(let i=0;i<L*.5;i++)px(c,r+R0()*L,4+R0()*r*.5,2+R0()*3,1,R0()<.5?"#5c7030":"#43552a");for(let i=0;i<16;i++)px(c,L+r+R0()*9,4+R0()*r*2,3+R0()*5,1,WOOD[1+(i%3)]);
  for(let y=-r;y<=r;y++)for(let x=-r*.55;x<=r*.55;x++){const q=Math.hypot(x/(r*.55),y/r);if(q<=1)px(c,x+r*.6+3,y+r+4,1,1,q>.88?BARK[2]:WOOD[(Math.floor(q*r*.55)%2)+1])}DOWN.push(k)}
const STUMP=[];for(const w of[30,46]){const[k,c]=mkc(w+34,w*.5+34),cx=k.width/2,ty=w*.22+3;trunk(c,cx,ty,k.height-3,w,{moss:1});for(let y=-w*.22;y<=w*.22;y++)for(let x=-w/2;x<=w/2;x++){const q=Math.hypot(x/(w/2),y/(w*.22));if(q<=1)px(c,cx+x,ty+y,1,1,q>.9?BARK[3]:WOOD[(Math.floor(q*w*.22)%2)+1+(x<0&&q<.5?1:0)])}STUMP.push(k)}
const PILE=(()=>{const[k,c]=mkc(72,34);for(let i=0;i<900;i++){const a=R0()*Math.PI,q=Math.sqrt(R0()),P=AUT[(R0()*4)|0],y=32-Math.sin(a)*q*26,x=36+Math.cos(a)*q*34;px(c,x,y,2+(R0()<.4),1+(R0()<.5),P[clamp(Math.round(3.2-(y-6)/9+R0()-.5),0,3)])}return k})();
for(const k of[...TREE.flatMap(t=>[t.tk,t.ck]),...GIANT,...SNAG,...BUSH,...DOWN,...STUMP,PILE])still(k);/* see stage.js: a wood of these is slow to draw otherwise */
/* the bowl: a stump split and hollowed by hand long ago, held up by its own roots, full of leaves that glow */
const BOWLP=(()=>{const[k,c]=mkc(150,92);for(const s of[-1,1])for(let r=0;r<3;r++)for(let i=0;i<46;i++){const u=i/46,x=75+s*(36+i*(.55+r*.18)),y=58+r*5+u*u*20-Math.sin(u*Math.PI)*(8-r*2);for(let q=0;q<7*(1-u)+2;q++)px(c,x,y+q,1.5,1,BARK[q<2?4:q<4?3:1])}
  for(let y=0;y<44;y++){const u=y/44,w=104*(1-u*u*.42);for(let i=0;i<w;i++){const v=i/w,n=Math.sin(i*.8+Math.sin(y*.15));let s=v<.06||v>.94?0:v<.4?4:v<.7?3:2;if(n>.7)s=Math.max(0,s-1);px(c,75-w/2+i,40+y,1,1,BARK[s])}}
  for(let y=-20;y<=20;y++)for(let x=-52;x<=52;x++){const q=Math.hypot(x/52,y/20);if(q<=1)px(c,75+x,38+y,1,1,q>.93?WOOD[3]:q>.8?WOOD[1]:q>.74?BARK[1]:"#3a1c14")}
  for(let i=0;i<760;i++){const a=R0()*TAU,q=Math.sqrt(R0())*.76,P=[["#a85a16","#e09a2a","#ffd24a","#fff0a0"],AUT[1],AUT[0]][R0()<.65?0:R0()<.6?1:2];px(c,75+Math.cos(a)*q*52,39+Math.sin(a)*q*20-2,2+(R0()<.4),1+(R0()<.4),P[1+(R0()*3)|0])}
  /* a ring of paw marks cut round the rim */for(let i=0;i<7;i++){const x=39+i*12,y=62+Math.sin(i/6*Math.PI)*7;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1],[-1,-2],[1,-3],[3,-2]])px(c,x+a,y+b,1,1,"#ffc45a")}return k})();
/* homes in the giants: assets/story/timber_homes.webp, put together from the painted trunks */
const HOMES=[[110,190],[122,196],[250,104],[110,146],[150,238]].map(a=>mkc(a[0],a[1])[0]),HLIT=[[[0,-40,120],[-30,-190,50]],[[4,-44,120],[-8,-210,50]],[[-196,-86,130],[196,-86,110],[0,-40,90]],[[0,-40,110]],[[-60,-372,150],[60,-372,80],[0,-300,70]]];
/* the giant hollow trunk over the gorge: its roof lifts away (fades) while Shadow is inside */
const HW=(HOLLOW[2]-HOLLOW[0])/2+20,ROOF=(()=>{const[k,c]=mkc(HW,96);for(let x=0;x<HW;x++)for(let y=0;y<92;y++){const v=y/92,n=Math.sin(y*.9+Math.sin(x*.05)*1.8)+Math.sin(x*.02+y*.3)*.4;let s=v<.05?1:v<.25?4:v<.5?3:v<.78?2:1;if(n>.9)s=Math.max(0,s-1);px(c,x,y,1,1,BARK[s])}for(let i=0;i<330;i++)px(c,R0()*HW,R0()*R0()*40,3+R0()*5,1+(R0()<.3),R0()<.5?"#5c7030":"#43552a");
  for(const[x,y,r]of[[70,46,7],[168,38,9]])for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=Math.hypot(i,j*.8)/r;if(q<=1)px(c,x+i,y+j,1,1,q>.7?BARK[0]:"#0c0709")}
  /* an open mouth at each end, tall enough for a cat */for(const e of[0,1])for(let y=-41;y<=41;y++)for(let x=-19;x<=19;x++){const q=Math.hypot(x/19,y/41);if(q<=1)px(c,(e?HW-23:23)+x,50+y,1,1,q>.9?WOOD[3]:q>.78?WOOD[1]:q>.7?BARK[1]:"#070305")}
  for(const e of[0,1])for(let y=0;y<92;y++){const n=Math.abs(Math.sin(y*.55+e*2))*9+4,x=e?HW-n:0;c.clearRect(e?HW-n:0,y,n,1);px(c,e?HW-n-2:n,y,2,1,WOOD[2]);void x}return k})();
/* the leaning tree */
const LEANT=(()=>{const[k,c]=mkc(60,214);trunk(c,30,6,210,22,{moss:1});for(let i=0;i<22;i++)px(c,19+i,6-Math.abs(Math.sin(i*1.4))*5,1,8,WOOD[i%3]);return k})();
/* ---------- where it all stands ---------- */
const PR=[],tree=(x,y,v)=>PR.push({k:"tree",x,y,v,feet:[[0,0,15,8]]}),giant=(x,y,v)=>PR.push({k:"giant",x,y,v,feet:[[0,-8,[52,46,58][v],18]]}),down=(x,y,v)=>PR.push({k:"down",x,y,v,feet:[-.66,-.22,.22,.66].map(i=>[i*DOWN[v].width,-10,DOWN[v].width*.3,[13,11,17][v]])}),stump=(x,y,v)=>PR.push({k:"stump",x,y,v,feet:[[0,-8,[26,38][v],12]]}),pile=(x,y)=>PR.push({k:"pile",x,y});
const land=(x,y)=>[R.floor,...R.more].some(p=>inPoly(p,x,y)),edge=(x,y,r)=>{for(let a=0;a<12;a++)if(land(x+Math.cos(a/12*TAU)*r,y+Math.sin(a/12*TAU)*r*.7))return true;return false},GX=[1400,4330,5110],gorge=(x,y)=>GX.some(c=>Math.abs(x-(c+Math.sin(y*.006)*34+Math.sin(y*.021)*12))<(108+Math.sin(y*.011+2)*20));
/* on the open ground, by hand */
giant(330,350,0);tree(150,350,0);stump(455,520,0);tree(545,352,1);giant(770,312,1);tree(1000,330,2);stump(1010,540,1);down(860,555,1);tree(620,540,4);giant(930,900,0);tree(470,960,1);tree(478,1176,3);down(800,1190,0);tree(955,1170,0);stump(415,1035,0);tree(860,905,5);
stump(1700,330,1);stump(1810,300,0);down(1905,335,1);stump(2080,330,1);giant(2140,540,2);stump(1720,520,0);stump(2020,566,0);stump(1880,455,1);tree(1962,806,1);tree(1712,850,2);tree(2420,262,3);giant(2570,300,1);stump(2350,410,0);tree(180,1190,5);tree(330,1290,0);
pile(700,360);pile(960,455);pile(640,760);pile(2030,450);pile(1850,690);pile(2440,390);pile(1090,1010);
/* the east, by hand: homes cut into the giants round the fire, then the deep wood */
const home=(x,y,v,m)=>PR.push({k:"home",x,y,v,m,feet:[[0,-10,[62,66,215,58,62][v],[22,22,20,20,22][v]]]});home(2985,385,4);home(3205,318,1);home(3452,300,2);home(3705,328,0);home(3905,402,4,1);home(3085,742,2,1);home(3775,752,3);home(3985,545,3,1);
stump(3545,578,0);stump(3345,578,0);R.solid.push([3440,501,46,16]);pile(3640,665);pile(3130,560);stump(3860,600,0);down(3630,735,1);stump(3950,575,0);
stump(3230,1040,1);down(3330,1275,1);giant(3705,1008,0);stump(3560,1240,0);tree(3130,1230,1);pile(3270,1160);pile(3480,1290);stump(2850,1040,0);
/* round Red Hound's stump: broken giants on the far side, and leaves heaped where the wind drops them */
for(const[x,y,v]of[[5470,560,0],[5640,470,2],[5870,430,1],[6090,432,0],[6310,480,2],[6480,590,1]])giant(x,y,v);
for(const[x,y]of[[4690,1085],[4560,985],[4930,765]])pile(x,y);stump(4555,1090,0);stump(4960,640,0);
/* what bars the road out */
for(const[k,x,y,v]of[["snag",6575,735,1],["snag",6590,842,3],["bush",6560,790,2],["down",6700,775,0],["down",6690,815,1],["bush",6610,855,0]])PR.push({k,x,y,v,bar:1});
/* and a thick wood all round, kept off the paths */
const over=(x,y,w,a,b)=>{for(let d=a;d<=b;d+=34)for(let i=-w;i<=w;i+=w/2)if(land(x+i,y-d))return true;return false};
for(const[xa,xb]of[[-10,TW0+40],[TW0+66,TW+40]])for(let y=60;y<TH+330;y+=62)for(let x=xa;x<xb;x+=84){const X=x+(R0()-.5)*56+(((y/62)|0)%2)*42,Y=y+(R0()-.5)*36,q=R0();if(land(X,Y)||edge(X,Y,30)||gorge(X-30,Y)||gorge(X+30,Y)||/* never in front of something that matters */[[HOLLOW[0]-40,HOLLOW[1]-60,HOLLOW[2]+40,HOLLOW[3]+60],[1120,960,1700,1120],[2560,900,2900,1130],[4040,940,4700,1130],[4860,610,5470,790],[6480,680,6720,880]].some(b=>X>b[0]&&X<b[2]&&Y>b[1]&&Y<b[3]))continue;
  if(!over(X,Y,96,60,320)&&!over(X,Y,40,0,60)&&!(X>1040&&X<1720&&Y<1420&&Y>900)){if(q<.86)PR.push({k:q<.12?"giant":"tree",x:X,y:Y,v:(R0()*6)|0,far:1})}
  else if(Y<TH+30){if(q<.24&&!over(X,Y,26,30,150))PR.push({k:"snag",x:X,y:Y,v:(R0()*4)|0});else if(q<.7&&!over(X,Y,40,10,64))PR.push({k:"bush",x:X,y:Y,v:(R0()*5)|0})}}
for(const p of PR)if(p.k=="giant"&&p.v>2)p.v%=3;
/* ---------- painting the ground ---------- */
function paint(){const w=TW/2,h=TH/2,[mk,m]=mkc(w,h),fill=(P,k)=>{m.fillStyle=k;m.beginPath();P.forEach((p,i)=>i?m.lineTo(p[0]/2,p[1]/2):m.moveTo(p[0]/2,p[1]/2));m.closePath();m.fill()};
  for(const p of LAND)fill(p,"#fff");const M=m.getImageData(0,0,w,h).data,[sk,s]=mkc(w,h);s.filter="blur(9px)";s.drawImage(mk,0,0);s.filter="none";const S=s.getImageData(0,0,w,h).data,[k,c]=mkc(w,h),D=c.createImageData(w,h),d=D.data;
  const H=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},V=(x,y,z)=>{x/=z;y/=z;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(H(i,j),H(i+1,j),a),lerp(H(i,j+1),H(i+1,j+1),a),b)};
  const hex=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),DIRT=["#3e2820","#523626","#68462e","#7e5836","#94693f"].map(hex),WILD=["#120c12","#1b1217","#281a1a","#38241c"].map(hex),ROCK=["#0a070c","#141018","#211a22","#33292c","#4a3b38"].map(hex),LV=AUT.map(p=>p.map(hex));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,on=M[o+3]>120,q=S[o+3]/255,n=V(x,y,26)*.6+V(x,y,8)*.28+H(x>>1,y>>1)*.12,X=x*2,Y=y*2;let C;
    if(on){C=DIRT[clamp(Math.floor(n*3.4+(q-.5)*2.6),0,4)];/* leaves lie thick at the edges and thin where paws have walked */const l=H(x>>1,y);if(l<.05+(1-q)*.5+(V(x+900,y,34)>.62?.2:0)){const P=LV[Math.floor(V(x,y+400,40)*7.9)%4];C=P[l<.02?3:l<.09?2:1]}
      if(!M[Math.max(0,o-w*8)+3])C=C.map(v=>v*.62)}
    else if(gorge(X,Y)){const c0=1400+Math.sin(Y*.006)*34+Math.sin(Y*.021)*12,e=Math.abs(X-c0)/(108+Math.sin(Y*.011+2)*20)+(V(x,y,9)-.5)*.18;C=ROCK[e>.93?4:e>.8?3:e>.62?2:e>.36?1:0];if(e>.6&&H(x>>2,y)>.93)C=ROCK[3];/* the dry stream bed at the very bottom */if(e<.2&&V(x,y,6)>.55)C=[30,24,30];if(e>.97&&H(x,y)<.5)C=LV[1][1]}
    else{C=WILD[clamp(Math.floor(n*3.2+q*1.5),0,3)];if(H(x>>1,y)<.045+q*.22)C=LV[Math.floor(V(x,y+400,40)*7.9)%4][H(x,y)<.3?1:0]}
    d[o]=C[0];d[o+1]=C[1];d[o+2]=C[2];d[o+3]=255}
  c.putImageData(D,0,0);
  /* the floor of the hollow trunk, and pale rings worn into the yard of the Great Stump */
  const[a,b,e,f]=HOLLOW.map(v=>v/2);for(let y=b-20;y<f+4;y++)for(let x=a;x<e;x++){const v=(y-b+20)/(f-b+24),n=Math.sin(y*.9+Math.sin(x*.06)*1.4);px(c,x,y,1,1,BARK[v<.3?0:v<.48?1:n>.5?2:3])}
  for(let y=-112;y<=112;y++)for(let x=-182;x<=182;x++){const q=Math.hypot(x/182,y/112);if(q>1)continue;const X=1135+x,Y=545+y,ring=Math.floor(q*19+V(X,Y,30)*1.2)%2,crack=Math.abs(Math.sin(Math.atan2(y*1.6,x)*3.5+q))<.018&&q>.18;px(c,X,Y,1,1,q>.965?BARK[1]:q>.93?BARK[4]:crack?BARK[2]:H(X>>1,Y)<.02?LV_(X,Y):["#8a5c34","#a06e40"][ring])}
  for(let i=0;i<=364;i++){const x=i-182,b=Math.sqrt(Math.max(0,1-(x/182)**2))*112;for(let y=0;y<15;y++){const n=Math.sin(i*.9)+Math.sin(i*.31);px(c,1135+x,545+b+y,1,1,BARK[y<1?4:n>.9?0:n<-.6?3:y>11?1:2])}}
  function LV_(X,Y){return AUT[Math.floor(H(X,Y)*4)][2]}
  k.complete=true;k.naturalWidth=w;k.naturalHeight=h;return k}
/* ---------- drawing the pieces ---------- */
const seen=(x,y,w,h)=>Math.abs(x-cam.x)<W/2/cam.z+w&&y>cam.y-H/2/cam.z-20&&y-h<cam.y+H/2/cam.z,put=(k,x,y,z=2)=>g.drawImage(k,Math.round(x-k.width*z/2),Math.round(y-k.height*z),k.width*z,k.height*z);
const behind=(p,x,y,w,h)=>{const k=cats[0],hd=o=>o&&o.y<y&&o.y>y-h&&Math.abs(o.x-x)<w,b=hd(k)||AMBUSH&&dogs.some(d=>!d.nap&&!d.dead&&hd(d));p.a=lerp(p.a==null?1:p.a,b?AMBUSH?.26:.42:1,.12);g.globalAlpha=p.a};
function piece1(p){if(p.bar&&STORY.flags.ch2)return;const x=SX+p.x,y=SY+p.y;if(!p.preview&&!seen(x,y,240,400))return;g.save();g.imageSmoothingEnabled=false;
  if(p.k=="tree"){const T=TREE[p.v%6],wd=TF.wind,s=Math.sin(time*1.1+p.x*.02)*3+wd*16*(1+.3*Math.sin(time*7+p.x));shadow(x,y-2,44,.34);behind(p,x,y,92,330);put(T.tk,x,y+8);/* the crown sways in three slices, more the higher it is */for(let i=0;i<3;i++)g.drawImage(T.ck,0,i*40,120,40,Math.round(x-120+s*(3-i)*.5),y-322+i*80,240,80)}
  else if(p.k=="giant"){shadow(x,y-6,84,.4);behind(p,x,y,70,340);put(GIANT[p.v%3],x,y+8)}
  else if(p.k=="down"){shadow(x,y-4,DOWN[p.v].width*.9,.36);put(DOWN[p.v],x,y+10)}
  else if(p.k=="stump"){shadow(x,y-4,[44,62][p.v],.34);put(STUMP[p.v],x,y+8)}
  else if(p.k=="snag"){shadow(x,y-4,40,.36);put(SNAG[p.v],x,y+8)}
  else if(p.k=="home"){const w=[116,122,250,104,130][p.v],u=.8+.12*Math.sin(time*3+p.x)+.06*Math.sin(time*11+p.x);shadow(x,y-6,w,.4);if(p.v!=2)behind(p,x,y,80,p.v==3?250:p.v==4?470:360);const K=HOMES[p.v];if(p.m){g.save();g.translate(Math.round(x),0);g.scale(-1,1);put(K,0,y+8);g.restore()}else put(K,x,y+8);g.globalAlpha=1;for(const[a,b,r]of HLIT[p.v])glow(x+(p.m?-a:a),y+b,r,"#ffa348",.42*u)}
  else if(p.k=="bush"){shadow(x,y-3,46,.3);put(BUSH[p.v],x+Math.round(Math.sin(time*1.4+p.x)*1.2+TF.wind*5),y+6)}
  else if(p.k=="pile"){const k=cats[0],in_=k&&Math.hypot(k.x-x,(k.y-y)*1.5)<56,j=in_&&Math.hypot(k.vx,k.vy)>30?Math.sin(time*30)*2:0,V=typeof LV!=="undefined"&&p.id&&LV.shape(p.id);shadow(x,y-2,70,.25);/* he is in it: it swells, heaves and trembles (leaves.js) */if(V){g.translate(x+V[2],y+12);g.scale(V[0],V[1]);g.translate(-x,-y-12)}else g.translate(j,0);put(PILE,x,y+12)}
  g.restore()}
/* Every decorative placement, including the original generated forest, now belongs to
   the editor's map data. Stable IDs ensure old drafts migrate once and deletions stay deleted.
   Story gate barriers, bridges and checkpoint structures remain scripted. */
const TF_TYPES={
 tree:{keys:["tfTree","tfTree2","tfTree3","tfTree4","tfTree5","tfTree6"],names:["Autumn tree","Golden tree","Red tree","Amber tree","Autumn tree (wide)","Golden tree (wide)"],size:v=>[240,350],foot:v=>[[0,0,15,8]]},
 giant:{keys:["tfGiant","tfGiant2","tfGiant3"],names:["Broken giant","Broken giant II","Broken giant III"],size:v=>[220,380],foot:v=>[[0,-8,[52,46,58][v],18]]},
 stump:{keys:["tfStump","tfStump2"],names:["Tree stump","Wide stump"],size:v=>[STUMP[v].width*2,STUMP[v].height*2],foot:v=>[[0,-8,[26,38][v],12]]},
 down:{keys:["tfLog","tfLog2","tfLog3"],names:["Fallen log","Short fallen log","Large fallen log"],size:v=>[DOWN[v].width*2,DOWN[v].height*2],foot:v=>[-.66,-.22,.22,.66].map(i=>[i*DOWN[v].width,-10,DOWN[v].width*.3,[13,11,17][v]])},
 snag:{keys:["tfSnag","tfSnag2","tfSnag3","tfSnag4"],names:["Snapped trunk","Snapped trunk II","Snapped trunk III","Snapped trunk IV"],size:v=>[SNAG[v].width*2,SNAG[v].height*2],foot:v=>[]},
 bush:{keys:["tfBush","tfBush2","tfBush3","tfBush4","tfBush5"],names:["Autumn bush","Golden bush","Red bush","Amber bush","Green bush"],size:v=>[116,80],foot:v=>[]},
 pile:{keys:["tfLeaves"],names:["Leaf pile"],size:v=>[144,68],foot:v=>[]},
 home:{keys:["tfHome","tfHome2","tfHome3","tfHome4","tfHome5"],names:["Tree house","Tree house II","Hollow log house","Tree house IV","Tall tree house"],size:v=>[HOMES[v].width*2,HOMES[v].height*2],foot:v=>[[0,-10,[62,66,215,58,62][v],[22,22,20,20,22][v]]]}
};
for(const [k,D] of Object.entries(TF_TYPES))D.keys.forEach((id,v)=>{const[w,h]=D.size(v);KIT[id]={n:D.names[v],tab:"scenery",wild:1,room:"timber",w,h,feet:D.foot(v),tfKind:k,tfVariant:v,draw:(x,y,t={},o={})=>piece1(Object.assign(t||{},{k,v,id:o.id,x:x-SX,y:y-SY,m:o.m,preview:!!window.EDITOR}))}});
const original=PR.filter(p=>!p.bar),barriers=PR.filter(p=>p.bar);
MK.timberDefaults=original.map((p,i)=>({id:"tf-original-"+i,k:TF_TYPES[p.k].keys[p.v||0],x:p.x,y:p.y,...(p.m?{m:1}:{}),...(p.far?{far:1}:{}),feet:p.feet||[]}));
MK.data=MK.fix(MK.data);
let pieceSource=null,pieceLength=-1,pieceCache=[];
const timberPieces=()=>{const L=MK.data.rooms.timber.things;if(L!==pieceSource||L.length!==pieceLength){pieceSource=L;pieceLength=L.length;pieceCache=L.filter(o=>KIT[o.k]?.tfKind).map(o=>({k:KIT[o.k].tfKind,v:KIT[o.k].tfVariant,get x(){return o.x},get y(){return o.y},get far(){return o.far},get m(){return o.m},id:o.id}))}return pieceCache};
Object.defineProperty(TF,"PR",{get:()=>[...timberPieces(),...barriers]});
TF.preview=()=>{for(const p of barriers)piece1(p)};TF.previewPiece=piece1;
function leanTree(T){const x=SX+T.x,y=SY+T.y;if(!seen(x+180,y+60,420,480))return;const u=T.fell>=2?1:T.fell==1?clamp(T.t/1.15,0,1):0,a=.16+(Math.PI/2-.16-.02)*u*u*u+(T.fell?0:Math.sin(time*1.3+T.i)*.008+(T.hit>0?Math.sin(T.hit*60)*T.hit*.08:0));
  g.save();g.imageSmoothingEnabled=false;shadow(x+6,y-2,42,.35);g.save();g.translate(x,y+(T.fell>=2?2:0));if(!T.fell||u<1){g.rotate(a);g.drawImage(LEANT,-60,-420,120,428)}g.restore();
  /* the notch, deeper with every cut */if(!T.fell)for(let i=0;i<T.cuts;i++){px(g,x-18+i*2,y-46+i*3,14+i*5,5,WOOD[3]);px(g,x-18+i*2,y-42+i*3,12+i*5,4,WOOD[1])}else{put(STUMP[0],x,y+6)}g.restore()}
function fallen(T){if(T.fell<2)return;const x=SX+T.x+14,y=SY+T.y;if(!seen(x+200,y+60,440,200))return;g.save();g.imageSmoothingEnabled=false;g.fillStyle="rgba(6,3,8,.45)";g.fillRect(x+10,y+34,356,12);g.translate(SX+T.x+LOG_ROOT,y);g.rotate(LOG_ANGLE);g.drawImage(LEANT,-44,-LOG_LENGTH,88,LOG_LENGTH);g.restore()}
function roof(){const x=SX+(HOLLOW[0]+HOLLOW[2])/2,y=SY+HOLLOW[3]+6,k=cats[0];if(!seen(x,y,300,220))return;const i=k&&k.x>SX+HOLLOW[0]-64&&k.x<SX+HOLLOW[2]+64&&k.y>SY+HOLLOW[1]-46&&k.y<y+8;TF.roof=lerp(TF.roof==null?1:TF.roof,i?.2:1,.1);g.save();g.imageSmoothingEnabled=false;g.globalAlpha=TF.roof;put(ROOF,x,y);g.restore()}
function bowl(){const x=SX+BOWL[0],y=SY+BOWL[1]+46;if(!seen(x,y,180,200))return;shadow(x,y-8,130,.42);g.save();g.imageSmoothingEnabled=false;put(BOWLP,x,y+14);g.restore()}
/* ---------- coming in ---------- */
/* it gets harder as he goes: a witch who dies in one hit and never teases, one who teases, Bone Breaker, one who puts the lights out, and one with four lights in the deep wood */
/* The editor's map data is now the single source of truth for Chapter 2 encounters. */
/* One checkpoint for the whole chapter. Keep it beside the bowl, never in a pack. */
TF.bowlHome=[BOWL[0]+124,BOWL[1]+62];
const back=()=>{for(const f of PACKS.timber||[])f.back=TF.bowlHome};back();TF.back=back;
TF.bowlSpawn=()=>{
  const F=STORY.flags,foes=(PACKS.timber||[]).filter(p=>!F["amb_"+p.id]&&(!p.when||p.when(F))).flatMap(p=>p.foes);
  const clearance=([x,y])=>foes.reduce((min,f)=>{const a=f.path?.[0]||[f.x,f.y],b=f.path?.[1]||a,dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.min(min,Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy))},Infinity);
  const candidates=[TF.bowlHome];for(const r of[126,150,180,210,250,300,360])for(let i=0;i<16;i++){const a=i*TAU/16;candidates.push([Math.round(BOWL[0]+Math.cos(a)*r),Math.round(BOWL[1]+Math.sin(a)*r*.8)])}
  let best=null,d=-1;for(const p of candidates){if(!stFree(SX+p[0],SY+p[1])||isWet(...p))continue;const q=clearance(p);if(q>=560)return p;if(q>d){best=p;d=q}}
  return best||TF.bowlHome
};
const mkP=(y,f)=>{const p={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f};Object.defineProperty(p,"x",{get:()=>-9999,set(){}});Object.defineProperty(p,"y",{get:()=>SY+y,set(){}});return p};
/* the shut ways come and go with Red Hound */
function bars(){const o=!!STORY.flags.ch2;for(const p of[EXIT]){const i=R.more.indexOf(p);if(o&&i<0)R.more.push(p);if(!o&&i>=0)R.more.splice(i,1)}TF.open=o;GND.room=null;WAYS.room=null}
/* ---------- Red Hound's ground: the stump splits further with every third of his life, and what shines up through it turns from sap to blood ---------- */
const CRK=[],YD={n:0,red:0,a:0};
function crackArt(){const w=YARD[2],h=YARD[3],rr=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(991);
  /* wood splits along straight lines out from the heart: wide at one end, a point at the other, stepping sideways where it crosses the grain */
  for(let s=0;s<3;s++){const[k,c]=mkc(w,h),[k2,c2]=mkc(w,h),N=[4,6,9][s],Q=[];
    const split=(a,r0,r1,z,out)=>{let o=0,L=[];const n=Math.ceil(Math.abs(r1-r0)*w/2);for(let i=0;i<=n;i++){const u=i/n,r=lerp(r0,r1,u);if(i%9==0)o+=(rr()-.5)*4.2;const A=a+o/(r*w/2+14);L.push([w/2+Math.cos(A)*r*w/2,h/2+Math.sin(A)*r*h/2,Math.max(.5,z*(out?u:1-u))])}Q.push(L);
      if(z>2.4)for(const q of[.35,.62]){const e=L[Math.floor(n*q)],f=(rr()<.5?-1:1)*(.7+rr()*.3),M=[];const m=10+rr()*16;for(let i=0;i<m;i++)M.push([e[0]+Math.cos(a+f)*i,e[1]+Math.sin(a+f)*i*.55,Math.max(.5,z*.45*(1-i/m))]);Q.push(M)}};
    for(let i=0;i<N;i++){const a=(i+.5*(s%2)+(rr()-.5)*.5)/N*TAU+s*.4;if(s==0)split(a,.06,.3+rr()*.18,1.8);else if(s==1)split(a,.99,.52-rr()*.16,3,0);else split(a,.03,.62+rr()*.36,4.2)}
    for(const L of Q)for(const[x,y,q]of L)px(c,x-q-1,y-q*.7-1,q*2+2,q*1.4+2,"#5a3420");for(const L of Q)for(const[x,y,q]of L)px(c,x-q-1,y+q*.7,q*2+2,1,"#d09a58");for(const L of Q)for(const[x,y,q]of L)px(c,x-q,y-q*.7,q*2,q*1.4,"#120608");
    for(const L of Q)for(const[x,y,q]of L)if(q>1)px(c2,x-q*.55,y-q*.2,q*1.1,Math.max(1,q*.6),"#fff");CRK.push([k,k2])}}
function yardFloor(){const x=SX+YARD[0],y=SY+YARD[1];if(!seen(x,y+YARD[3],YARD[2]+60,YARD[3]*2+60))return;if(!CRK.length)crackArt();const L=YARD[2],H2=YARD[3];g.save();g.imageSmoothingEnabled=false;
  for(let i=0;i<3;i++){const u=clamp(YD.a-i,0,1);if(u<=0)continue;g.globalAlpha=u;g.drawImage(CRK[i][0],x-L,y-H2,L*2,H2*2);
    const K=CRK[i][1],col=YD.red>.5?"#ff2038":"#ffae3c";if(K.col!=col){const c=K.getContext("2d");c.globalCompositeOperation="source-in";c.fillStyle=col;c.fillRect(0,0,K.width,K.height);c.globalCompositeOperation="source-over";K.col=col}g.globalAlpha=u*(.55+.35*Math.sin(time*(YD.red>.5?5:2)+i*1.7));g.drawImage(K,x-L,y-H2,L*2,H2*2)}g.restore();
  glow(x,y,L*.8,YD.red>.5?"#ff2038":"#ffae3c",.06+.05*YD.a+.03*Math.sin(time*2))}
function yardStep(e){const k=cats[0],d=dogs.find(d=>d.type=="redhound"),F=STORY.flags,n=F.amb_boss?3:!d?1:d.nap?1:d.rage||d.hp<=d.max/2?3:d.hp<=d.max*.78?2:1;
  if(!YD.n||n<YD.n)YD.a=n;if(n>YD.n&&YD.n){addShake(14);SFX.boom&&SFX.boom();tone(52,.9,"sawtooth",.08,-20);TF.g=2.6;for(let i=0;i<26;i++){const a=rnd(0,TAU),q=Math.sqrt(Math.random())*.9;kick(SX+YARD[0]+Math.cos(a)*YARD[2]*q,SY+YARD[1]+Math.sin(a)*YARD[3]*q,2,300)}}YD.n=n;YD.a=Math.min(n,YD.a+e*1.6);YD.red=lerp(YD.red,n>2&&!F.amb_boss?1:0,1-Math.exp(-e*3));
  if(Math.abs(k.x-SX-YARD[0])>YARD[2]+300)return;/* what is in the cracks rises */
  if(Math.random()<e*(5+n*6)){const a=rnd(0,TAU),q=Math.sqrt(Math.random())*.85;P({x:SX+YARD[0]+Math.cos(a)*YARD[2]*q,y:SY+YARD[1]+Math.sin(a)*YARD[3]*q,vx:rnd(-8,8),vy:rnd(-60,-22),life:rnd(.8,1.8),size:rnd(2,4),col:YD.red>.5?pick(["#ff2038","#ff6a72"]):pick(["#ffb84a","#ffe08a"]),glow:true,drag:.99})}
  /* leaves wheel round the rim, faster as he gets angrier */
  if(TF.leaf.length<300&&Math.random()<e*(10+n*9)){const a=time*(.5+n*.25)+pick([0,TAU/3,TAU*2/3])+rnd(-.2,.2);TF.leaf.push({x:SX+YARD[0]+Math.cos(a)*YARD[2]*.97,y:SY+YARD[1]+Math.sin(a)*YARD[3]*.97-rnd(10,120),g:SY+YARD[1]+Math.sin(a)*YARD[3]*.97+rnd(-10,20),a:rnd(0,9),s:rnd(.8,1.4),c:pick(LC),l:0,up:-rnd(10,90)})}}
/* lights strung from home to home */
const STR=[[2985,120,3205,60],[3205,60,3452,120],[3452,120,3705,70],[3705,70,3905,140]];
const stringEnds=()=>{const homes=original.map((p,i)=>({...p,id:"tf-original-"+i})).filter(p=>p.k==="home"),active=MK.data.rooms.timber.things;return STR.flatMap(([a,b,c,d])=>{const A=homes.find(p=>p.x===a),B=homes.find(p=>p.x===c),P=active.find(p=>p.id===A?.id),Q=active.find(p=>p.id===B?.id);return P&&Q?[[P.x,b+P.y-A.y,Q.x,d+Q.y-B.y]]:[]})};
function strings(){if(!seen(SX+VIL[0],SY+500,VIL[2]+60,700))return;stringEnds().forEach(([a,b,c,d],j)=>{const n=8;for(let i=0;i<=n*6;i++){const u=i/n/6,x=SX+lerp(a,c,u),y=SY+lerp(b,d,u)+Math.sin(u*Math.PI)*(56+Math.sin(time*1.2+j)*3+TF.wind*8);px(g,x,y,5,2,"#1c1216");if(i%6==0&&i&&i<n*6){const s=Math.sin(time*1.7+i+j)*2;px(g,x-5+s,y+3,10,3,"#5e3f2e");px(g,x-6+s,y+6,12,11,(i/6+j)%3==0?"#ff8a3c":"#ffc45a");px(g,x-3+s,y+8,6,6,"#fff0b0");px(g,x-4+s,y+17,8,2,"#5e3f2e");glow(x+s,y+11,44,"#ffb84a",.3+.05*Math.sin(time*5+i*2+j))}}})}
function vilRest(){const k=cats[0];STORY.fadeTo=()=>{k.hp=k.mhp;k.fx=0;k.fy=-1;back();STORY.flags.tfrest=1;STORY.flags.tfat="leaf";floatText(k.x,k.y-80,"All hearts full","#ffd98a",true);say([["","He sleeps an hour with his back to the fire. If he falls, he will wake at the bowl of leaves."]])}}
stRoom=(f=>(r,at)=>{if(r=="timber"){pieceSource=null;/* trees that are down stay down */for(const T of LT){const o=!!STORY.flags[T.flag],i=R.more.indexOf(T.log);T.fell=o?2:0;T.t=o?2:0;T.cuts=T.hit=0;if(o&&i<0)R.more.push(T.log);if(!o&&i>=0)R.more.splice(i,1)}bars();art();if(!STORY.img.timber)STORY.img.timber=paint()};f(r,at);if(r!="timber")return;/* map_things has already applied the editor’s NPC positions */Object.assign(TF,{nest:null,leaf:[],hide:0,roof:1});
  props=props.concat(barriers.map(p=>mkP(p.y+(p.k=="pile"?14:0),()=>piece1(p))),[mkP(-901,yardFloor),mkP(VIL[1]+VIL[3]+30,strings),...LT.flatMap(T=>[mkP(T.y+4,()=>leanTree(T)),mkP(-900,()=>fallen(T))]),mkP(HOLLOW[3]+6,roof),mkP(BOWL[1]+48,bowl)]);if(!STORY.flags.timber){STORY.flags.timber=1;STORY.title=0}})(stRoom);
/* ---------- leaves in the air ---------- */
/* one leaf, turning over as it falls: four shapes, two or three pixels each */
function leaf(x,y,a,c){const q=((a*1.6|0)%4+4)%4;g.fillStyle=c;if(q==0)g.fillRect(x-4,y-1,8,3),g.fillRect(x-2,y-3,4,7);else if(q==1)g.fillRect(x-3,y-3,4,4),g.fillRect(x-1,y-1,4,4);else if(q==2)g.fillRect(x-1,y-4,3,8);else g.fillRect(x-1,y-3,4,4),g.fillRect(x-3,y-1,4,4)}
const LC=AUT.flatMap(p=>[p[2],p[3]]);
function leaves(dt){const L=TF.leaf,z=cam.z,x0=cam.x-W/2/z-60,x1=cam.x+W/2/z+60,y0=cam.y-H/2/z-60,y1=cam.y+H/2/z+60;
  /* every tree in sight lets go of its own, in its own colour; a gust shakes loose many more */
  for(const p of timberPieces())if(p.k=="tree"&&SX+p.x>x0&&SX+p.x<x1&&SY+p.y>y0&&SY+p.y-330<y1&&L.length<240&&Math.random()<(window.cnLeaf??1)*dt*(p.far?.5:1.9)*(1+TF.wind*9)){const P=TREE[p.v%6].P;L.push({x:SX+p.x+rnd(-84,84),y:SY+p.y-rnd(150,270),g:SY+p.y+rnd(-20,46),a:rnd(0,9),s:rnd(.7,1.3),c:pick([P[2],P[2],P[3]]),l:0})}
  for(const q of L){if(q.l>0){q.l+=dt;continue}q.a+=dt*(1.6+TF.wind*6)*q.s;q.x+=(Math.sin(q.a*1.25)*46+TF.wind*300+10)*dt;q.y+=(34+Math.cos(q.a*2.5)*20)*q.s*dt+(q.up||0)*dt;if(q.up)q.up*=Math.pow(.05,dt);if(q.y>=q.g)q.l=.01}
  TF.leaf=L.filter(q=>q.l<3.2&&q.x>x0-200&&q.x<x1+200)}
const kick=TF.kick=(x,y,n,v)=>{for(let i=0;i<n;i++)if(TF.leaf.length<330)TF.leaf.push({x:x+rnd(-16,16),y:y-rnd(0,8),g:y+rnd(-8,14),a:rnd(0,9),s:rnd(.8,1.4),c:pick(LC),l:0,up:-rnd(.5,1)*v})};
drawPetals=(f=>()=>{if(!STORY.on||STORY.room!="timber")return f();for(const q of TF.leaf){g.globalAlpha=q.l>0?clamp(3.2-q.l,0,1):1;leaf(Math.round(q.x),Math.round(q.y),q.l>0?q.a|0:q.a,q.c)}g.globalAlpha=1;
  /* a few big ones close to the eye */for(let i=0;i<9*(window.cnLeaf??1);i++){const w=W/cam.z+200,h=H/cam.z+200,x=cam.x-w/2+wrap(i*397+time*(60+i*9)+TF.wd-cam.x*.35,w),y=cam.y-h/2+wrap(i*211+time*(70+i*7)-cam.y*.35,h);g.save();g.globalAlpha=.5;g.translate(x+Math.sin(time+i)*30,y);g.scale(2.3,2.3);leaf(0,0,time*1.3+i,LC[i%8]);g.restore()}})(drawPetals);
/* slanting evening light between the trunks (volumetric shafts), the glow of the bowl, mushrooms in the hollow trunk.
   Each shaft is a faint wide haze plus five soft streaks with feathered edges; the streaks sway and breathe on their own
   slow clocks, and dust drifts down through the light. TRAY is the one soft streak texture, drawn sheared along the slant */
const TRAY=(()=>{let c=null;return()=>{if(c)return c;c=document.createElement("canvas");c.width=64;c.height=256;const x=c.getContext("2d"),Hg=x.createLinearGradient(0,0,64,0);
  for(const[u,v]of[[0,0],[.18,.12],[.34,.5],[.5,1],[.66,.5],[.82,.12],[1,0]])Hg.addColorStop(u,"rgba(255,196,110,"+v+")");x.fillStyle=Hg;x.fillRect(0,0,64,256);
  x.globalCompositeOperation="destination-in";const V=x.createLinearGradient(0,0,0,256);for(const[u,v]of[[0,0],[.22,.9],[.4,1],[.7,.5],[1,0]])V.addColorStop(u,"rgba(0,0,0,"+v+")");x.fillStyle=V;x.fillRect(0,0,64,256);return typeof still=="function"?still(c):c}})();
const RAYS=[[420,300,90],[860,300,120],[690,840,130],[1880,300,150],[2270,850,190],[2480,220,100]];
function sunRays(){const T=TRAY(),H0=590;g.save();g.globalCompositeOperation="lighter";
  for(const[x,y,w]of RAYS){const a=(.075+.02*Math.sin(time*.5+x))*(1-TF.wind*.3),X=SX+x,Y=SY+y,top=Y-260,sh=-220+w*.25,mid=X+130+w*.5;if(!seen(X-60,Y+300,360,700))continue;
    const streak=(cx,ww,al)=>{if(al<=0)return;g.save();g.globalAlpha=Math.min(1,al);g.transform(ww/64,0,sh/256,H0/256,cx-ww/2,top);g.drawImage(T,0,0);g.restore()};
    streak(mid+Math.sin(time*.13+x)*w*.08,w*1.9,a*1.15);
    for(let i=0;i<5;i++){const s=x*.013+i*1.7,ww=w*(.3+.07*((i*3)%5))*(1+.18*Math.sin(time*.31+s*2));streak(mid+(i-2)*w*.24+Math.sin(time*.19+s)*w*.16,ww,a*(.8+.55*Math.sin(time*.47+s*3))*(1+.25*Math.sin(time*1.3+s*5)*Math.sin(time*.23+s)))}
    for(let j=0;j<8;j++){const v=(j/8+time*.014+x*.0007)%1,f=Math.sin(v*Math.PI),tw=.6+.4*Math.sin(time*2.1+j*1.9+x);if(f<.15)continue;
      const mx=mid+sh*v+Math.sin(time*.5+j*2.3+x)*w*.38,my=top+H0*v+Math.sin(time*.7+j)*6;g.fillStyle="rgba(255,226,170,"+(f*tw*.55*(1-TF.wind*.3))+")";g.fillRect(Math.round(mx),Math.round(my),2,2)}}
  g.restore()}
lightPass=(f=>()=>{f();if(!STORY.on||STORY.room!="timber")return;sunRays();
  const bx=SX+BOWL[0],by=SY+BOWL[1]-34,o=TF.nest?1.2:1;glow(bx,by,170*o,"#ffb84a",(.3+.07*Math.sin(time*2))*o);if(!paused&&Math.random()<UI.dt*(TF.nest?40:9))P({x:bx+rnd(-84,84),y:by+rnd(-10,14),vx:rnd(-10,10),vy:rnd(-60,-22),life:rnd(1,2.1),size:rnd(2,4),col:pick(["#ffd98a","#ffb84a","#fff0b0"]),glow:true,drag:.99});
  /* mushrooms light the way in at both ends */for(const[x,y,z]of[[1128,404,1],[1112,396,.7],[1146,412,.8],[1634,404,1],[1652,396,.75],[1618,412,.8]]){const X=SX+x,Y=SY+y;glow(X,Y-8,46*z,"#7affc0",.42+.1*Math.sin(time*2+x));px(g,X-3*z,Y-8*z,6*z,10*z,"#d8f8e8");px(g,X-10*z,Y-16*z,20*z,9*z,"#58d8a0");px(g,X-6*z,Y-19*z,12*z,4*z,"#a8f8d0")}
  for(const x of[HOLLOW[0]+32,HOLLOW[2]-32])glow(SX+x,SY+348,60,"#7affc0",.22*(TF.roof==null?1:TF.roof));
  for(let i=0;i<6;i++){const x=SX+1210+i*68,y=SY+300+(i%2)*6,a=1-(TF.roof==null?1:TF.roof);if(a>.05){glow(x,y,34,"#7affc0",.4*a);g.globalAlpha=a;px(g,x-3,y-2,2,6,"#d8f8e8");px(g,x-7,y-6,10,5,"#58d8a0");px(g,x+7,y+1,2,5,"#d8f8e8");px(g,x+4,y-1,8,4,"#46b888");g.globalAlpha=1}}})(lightPass);
/* ---------- the bowl of leaves ---------- */
/* no drinking here: he crouches, leaps high, tips over and goes in head first. Then his ears come up, he curls round once and lets the leaves bury him. They spin up into the light, and he leaps out whole.
   NT: when he leaves the ground, lands, looks up, leaps out, stands. His place on the ground is k.x, k.y and his height is k.z; the pictures come from leaves.js (LV.pose) */
const NT=[.24,1.04,1.34,5.2,5.78];
const bowlClip=()=>{const x=SX+BOWL[0],y=SY+BOWL[1]-48;g.rect(x-400,y-500,800,500);g.ellipse(x,y,84,31,0,0,Math.PI)};
function nestIn(){const k=cats[0],s=k.x-SX<BOWL[0]?-1:1,first=!STORY.flags.nest;if(TF.nest)return;const go=()=>{STORY.mode="nest";TF.nest={t:0,s,hp:k.hp,n:0,x:k.x-SX,y:k.y-SY,first}};first?say([["","A bowl, cut from the stump of the oldest tree in the forest. No water in it."],[S_,"...Good."]],go):go()}
stStep=(f=>dt=>{const N=TF.nest;if(!STORY.on||STORY.room!="timber"||!N||STORY.fadeTo)return f(dt);const k=cats[0],t0=N.t,t=N.t+=dt,at=v=>t0<v&&t>=v,bx=BOWL[0],by=BOWL[1]-34,T=NT[4],V=typeof LV!=="undefined"?LV:{},d0=Math.sign(bx-N.x)||1;STORY.t+=dt;STORY.dt=dt;STORY.near=null;k.inv=Math.max(k.inv,.3);k.vx=k.vy=0;STORY.look={x:SX+bx,y:SY+by-10,z:1.7};
  const hop=(a,b,u,h)=>{k.x=STORY.px=SX+lerp(a[0],b[0],u);k.y=STORY.py=SY+lerp(a[1],b[1],u);k.z=Math.sin(u*Math.PI)*h};N.in=t>NT[1]&&t<NT[3];V.pose=null;
  if(t<NT[1]){const m=Math.hypot(bx-N.x,by-N.y)||1,u=clamp((t-NT[0])/(NT[1]-NT[0]),0,1),q=clamp((u-.36)/.5,0,1);k.fx=(bx-N.x)/m;k.fy=(by-N.y)/m;hop([N.x,N.y],[bx,by],u,150);
    V.pose=t<NT[0]?{fr:t/NT[0]*2.9,sq:1-.28*Math.sin(t/NT[0]*Math.PI/2)}:{fr:4+u*6,sq:u<.2?1.18:1,rot:d0*q*q*(3-2*q)*2.5,sink:clamp((u-.84)/.16,0,1)*34,clip:u>.7?bowlClip:null,noShadow:u>.5};
    if(at(NT[0])){tone(420,.12,"triangle",.055,320);noise(.12,.03,1400);burst(k.x,k.y+8,"#eadfc8",12,160,{life:.35,size:5})}}
  else if(t<NT[3]){k.x=STORY.px=SX+bx;k.y=STORY.py=SY+by;k.z=0}
  else{const u=clamp((t-NT[3])/(NT[4]-NT[3]),0,1),q=clamp(u/.6,0,1);k.fx=N.s;k.fy=.3;hop([bx,by],[bx+N.s*124,BOWL[1]+62],u,104);V.pose={fr:u<.88?4+u*7:11,sq:u<.2?1.18:1,rot:-N.s*(1-q)*(1-q)*.5,sink:(1-Math.min(1,u*4))*34,clip:u<.22?bowlClip:null,noShadow:u<.5}}
  k.over=t<T-.1?110:0;if(at(NT[1])){noise(.34,.08,2400);noise(.14,.04,5200);tone(104,.16,"sine",.07,-44);addShake(5);kick(k.x-40,k.y,18,330);kick(k.x,k.y,26,430);kick(k.x+40,k.y,18,330);for(let i=0;i<36;i++){const a=rnd(-2.7,-.44);P({x:k.x+rnd(-50,50),y:k.y-rnd(0,14),vx:Math.cos(a)*rnd(90,480),vy:Math.sin(a)*rnd(200,620),grav:680,life:rnd(.7,1.3),size:rnd(4,9),col:pick(["#ffd24a","#fff0a0","#e09a2a","#e07a2c","#c8402a"]),shape:"q",drag:.98})}}if(at(NT[2])){noise(.1,.03,2200);kick(k.x,k.y,6,120)}
  for(let i=0;i<k.mhp;i++)if(at(2.6+i*.55)){tone(392+i*130,.4,"triangle",.05,90);kick(k.x,k.y,8,220);if(N.hp+i<k.mhp){k.hp=Math.min(k.mhp,N.hp+i+1);floatText(k.x,k.y-84,"+1 HEART","#ffb060",true)}}
  if(at(NT[3])){noise(.25,.06,3000);kick(k.x,k.y,40,300);ring(k.x,k.y,200,"#ffd98a",.8,5);tone(784,.7,"triangle",.05,200);addShake(2)}
  if(t>=T){k.hp=k.mhp;TF.nest=null;k.over=0;k.z=0;V.pose=null;k.sq=.74;k.sqv=0;STORY.look=null;STORY.mode="play";STORY.hold=true;back();STORY.flags.nest=1;STORY.flags.tfat="leaf";floatText(k.x,k.y-80,"All hearts full","#ffd98a",true);if(N.first)say([["","Warm all the way through. If he falls, he'll wake here."]])}})(stStep);
drawCat=(f=>k=>{const N=TF.nest;if(!N||STORY.room!="timber"||k!==cats[0]||N.t<NT[1]||N.t>NT[3])return f(k);if(N.t<NT[2])return;const S=AN.black&&AN.black.ko;if(!S)return f(k);const u=clamp((N.t-NT[2]-.5)/.7,0,1),up=clamp((N.t-NT[2])/.22,0,1);g.save();/* nothing of him shows through the front of the bowl */g.beginPath();bowlClip();g.clip();sprite(S,k.x+4,k.y+lerp(64,6,up*(2-up))-u*4,0,1,Math.round(5+u*10),1.7);g.restore()})(drawCat);
/* the leaves that bury him, and the ones that wheel round him, over everything */
drawGhosts=(f=>()=>{f();const N=TF.nest;if(!STORY.on||STORY.room!="timber")return;if(N&&N.in){const x=SX+BOWL[0],y=SY+BOWL[1]-38,u=clamp((N.t-2)/1,0,1)*clamp((NT[3]-N.t)*5,0,1);for(let i=0;i<70*u;i++){const a=i*2.4,q=Math.sqrt(i/70);leaf(Math.round(x+Math.cos(a)*q*62),Math.round(y+Math.sin(a)*q*20-8*(1-q)-2),i,LC[i%8])}
    for(let i=0;i<80;i++){const v=clamp((N.t-2.3-i*.012)/.6,0,1)*clamp((NT[3]+.15-N.t)*3,0,1);if(v<=0)continue;const h=(i*13.7+N.t*70)%190,a=N.t*(4+h*.006)+i*.9,r=(46+h*.34)*v;g.globalAlpha=v*clamp((190-h)/60,0,1);g.save();g.translate(Math.round(x+Math.cos(a)*r),Math.round(y+16-h+Math.sin(a)*r*.34));g.scale(1.35,1.35);leaf(0,0,a,i%3?"#fff0a0":LC[i%8]);g.restore()}g.globalAlpha=1}})(drawGhosts);
/* ---------- every moment ---------- */
function fall(T){T.fell=1;T.t=0;STORY.look={x:SX+T.x+174,y:SY+T.y-26,z:1.05};tone(90,1.1,"sawtooth",.05,-40);noise(1,.05,500);floatText(SX+T.x,SY+T.y-120,"TIMBER!","#ffd98a",true)}
function landed(T){T.fell=2;T.t=0;STORY.flags[T.flag]=1;if(!R.more.includes(T.log))R.more.push(T.log);GND.room=null;WAYS.room=null;addShake(16);SFX.boom&&SFX.boom();tone(44,.7,"sine",.16,-14);for(let i=0;i<9;i++)kick(SX+T.x+34+i*44,SY+T.y+4,7,260);burst(SX+T.x+374,SY+T.y+4,"#c89a58",18,300,{life:.7,size:6});gust(SX+T.x+214,SY+T.y+4,400,0,-60,300);
  /* whoever stands where it lands wishes he did not */for(const d of dogs)if(!d.dead&&d.x>SX+T.x+254&&d.x<SX+T.x+474&&Math.abs(d.y-SY-T.y)<54){if(d.nap)ambWake(d.gp,d);dmgDog(d,7,cats[0],260,0,"bomb");d.stun=2.4}}
update=(f=>dt=>{const S=STORY.on&&STORY.room=="timber"&&state=="play",k=cats[0];let hid=false;const prevHide=TF.hide,was=S?dogs.map(d=>[d,d.see||0]):null;
  if(S&&k){/* leaves.js knows when he has dived into one */hid=typeof LV!=="undefined"?LV.s=="in":!k.down&&!(k.atk>0)&&!k.rush&&!(k.dash>0)&&timberPieces().some(p=>p.k=="pile"&&Math.hypot(k.x-SX-p.x,(k.y-SY-p.y)*1.5)<56)}
  if(S)TF.hide=hid;f(dt);if(!S||!STORY.on||STORY.room!="timber")return;const e=Math.min(dt,.05);TF.wd=(TF.wd||0)+TF.wind*e*260;
  /* in a leaf heap nobody on watch sees him, unless he is right on top of him */
  if(hid&&!AMBUSH&&!(typeof COOP!=="undefined"&&COOP.guest()))for(const[d,s]of was)if(d.nap&&dist(d,k)>58)d.see=Math.max(0,Math.min(d.see,s)-e*.8);TF.hide=hid;
  /* the forest breathes: now and then a gust, and somewhere far off another tree goes down */
  TF.creak-=e;if(TF.creak<0){TF.creak=rnd(13,22);TF.g=2.6;if(!AMBUSH&&!STORY.talk){tone(70,1.2,"sawtooth",.014,-26);setTimeout(()=>{if(STORY.on&&STORY.room=="timber"){tone(46,.6,"sine",.05,-10);noise(.5,.018,300)}},1300)}noise(1.6,.02,900)}
  if(!TF.open!=!STORY.flags.ch2){bars();for(const p of barriers)kick(SX+p.x,SY+p.y,9,260);addShake(6)}
  /* nobody follows him into the village */
  if(inVil(k.x-SX,k.y-SY,20)){if(!STORY.flags.tfvil){STORY.flags.tfvil=1;STORY.place={n:"The village in the trees",t:0}}if(AMBUSH&&!k.down){for(const d of hunting())ambHome(d);zones=[];eps=[];shocks=[];threads=[];floatText(k.x,k.y-84,"They won't follow him in","#ffd98a",true)}}
  TF.g=Math.max(0,(TF.g||0)-e);TF.wind=lerp(TF.wind,TF.g>0?Math.sin(clamp(TF.g/2.6,0,1)*Math.PI):0,1-Math.exp(-e*5));leaves(e);
  /* Keep ambient leaves and event bursts, but no movement-triggered leaf trail. */
  /* cutting the leaning tree: one bite for each swing */
  for(const T of LT){T.hit=Math.max(0,T.hit-e);/* co-op: either cat's swing cuts (Shadow or the Player 2 guest), one cut per swing each */if(!T.fell&&STORY.mode=="play"&&cats.some(c=>c&&!c.down&&c.atk>0&&!(c.tfca>0)&&Math.hypot(c.x-SX-T.x,(c.y-SY-T.y)*1.2)<96)){T.cuts++;T.hit=.4;addShake(4);tone(150,.12,"square",.07,-70);noise(.1,.08,1500);burst(SX+T.x-10,SY+T.y-44,"#e8c88a",12,240,{life:.5,size:5});kick(SX+T.x+40,SY+T.y-10,8,60);if(T.cuts>=3)fall(T)}
    if(T.fell==1){T.t+=e;if(T.t>=1.15)landed(T)}else if(T.fell==2&&T.t<1.2){T.t+=e;if(T.t>=1.1)STORY.look=null}}for(const c of cats)if(c)c.tfca=c.atk;TF.ca=k.atk;yardStep(e)})(update);
/* a tree he can cut says so */
drawHUD=(f=>()=>{f();if(!STORY.on||STORY.room!="timber")return;/* until he has been through once, the trunk says that it is a way across */{const k=cats[0],x=k.x-SX,y=k.y-SY;if(x>HOLLOW[0]+120&&x<HOLLOW[2]-120&&y<HOLLOW[3]+8&&y>HOLLOW[1]-8)TF.thru=1;if(!TF.thru&&!AMBUSH&&!STORY.talk&&STORY.title==null&&STORY.mode=="play"&&Math.hypot(x-HOLLOW[0],y-352)<210){const p=stScreen(SX+HOLLOW[0]+60,SY+190);hintRow("Go in: the trunk is hollow",clamp(p[0],220,W-220),Math.max(150,p[1]),22)}}})(drawHUD);
drawHUD=(f=>()=>{f();if(!STORY.on||STORY.room!="timber"||STORY.talk||STORY.mode!="play"||AMBUSH||STORY.near)return;const k=cats[0],T=LT.find(T=>!T.fell&&Math.hypot(k.x-SX-T.x,k.y-SY-T.y)<190);if(T){const p=stScreen(SX+T.x+30,SY+T.y-170);hintRow("Cut the leaning tree"+(T.cuts?"   "+T.cuts+" / 3":""),p[0],Math.max(150,p[1]),22)}})(drawHUD);
/* where the guide lantern leads */
window.tfLead=()=>{const F=STORY.flags,x=cats[0].x-SX,y=cats[0].y-SY;/* always along the path, never straight through the trees */
  if(x<1250){if(!F.nest)return y<620?(x<640?[740,440]:x>980?[850,460]:[770,620]):y<840?[700,900]:[700,1080];return LT[0].fell?[1330,1036]:y<620?[1130,352]:[1180,1060]}
  if(F.amb_boss&&!F.ch2&&x>5300){const p=!F.wstone&&drops.find(p=>p.t=="wstone");return p?[p.x-SX,p.y-SY]:[5960,770]}const goal=F.ch2?32:F.amb_boss?30:F.tfvil?30:6;if(TF.goal!=goal){TF.goal=goal;const D=TF.far=ND.map(()=>1e9);D[goal]=0;for(let n=0;n<ND.length;n++)for(const[a,b]of WE){const l=Math.hypot(ND[a][0]-ND[b][0],ND[a][1]-ND[b][1]);D[a]=Math.min(D[a],D[b]+l);D[b]=Math.min(D[b],D[a]+l)}}
  const D=TF.far;let e=WE[0],bd=1e9;for(const w of WE){const p=ND[w[0]],q=ND[w[1]],X=q[0]-p[0],Y=q[1]-p[1],u=clamp(((x-p[0])*X+(y-p[1])*Y)/(X*X+Y*Y),0,1),z=Math.hypot(p[0]+X*u-x,p[1]+Y*u-y);if(z<bd){bd=z;e=w}}
  let b=D[e[0]]<D[e[1]]?e[0]:e[1];if(b!=goal&&Math.hypot(ND[b][0]-x,ND[b][1]-y)<110)for(const w of WE)if(w.includes(b)){const o=w[0]==b?w[1]:w[0];if(D[o]<D[b]){b=o;break}}
  const T=LT.find(T=>T.i&&!T.fell&&ND[b][0]>T.x&&x<T.x+60&&x>T.x-500);return T?[T.x-30,T.y+20]:ND[b]};
/* bends of the paths, and which ones join */
const ND=[[1660,352],[1890,420],[2170,410],[2470,340],[2760,380],[2960,490],[3440,640],[3490,840],[3430,960],[3400,1130],[3110,1125],[2910,1015],[2620,1010],[2270,1090],[1960,1090],[1720,1040],[1760,900],[1860,740],[1890,560],[3700,1120],[3900,1066],[4100,1045],[4350,1036],[4600,1042],[4760,890],[4810,740],[4890,700],[5120,700],[5390,706],[5600,770],[5960,790],[6480,790],[6640,774]];
const WE=[[18,1],...[...Array(18).keys()].map(i=>[i,i+1]),[9,19],...[...Array(13).keys()].map(i=>[i+19,i+20])];
window.tfQuest=F=>!F.nest&&cats[0].x-SX<1250?"Find the bowl of leaves":!F.amb_boss&&!LT[0].fell&&cats[0].x-SX<1250?(cats[0].y-SY<620?"Go through the hollow trunk":"Cut the leaning tree to cross"):!F.amb_boss?(!F.tfvil?"Find the village in the trees":LT[2].fell?"Defeat Red Hound":"Cut a way east to Red Hound"):F.ch2?"Complete. Biscuit is free":F.wstone?"Cut the last gate":"Pick up the water stone";
dropCoins=(f=>(d,by)=>{f(d,by);if(STORY.on&&d.type=="redhound")for(let i=0;i<14;i++)drops.push(Object.assign(mkCoin(d.x+rnd(-70,70),d.y+rnd(-40,40),3)))})(dropCoins);
groundAt=(f=>(x,y)=>STORY.room!="timber"?f(x,y):x>HOLLOW[0]&&x<HOLLOW[2]&&y<HOLLOW[3]+4&&y>HOLLOW[1]-4||LT.some(T=>T.fell===2&&inPoly(T.log,x,y))||((x-YARD[0])/YARD[2])**2+((y-YARD[1])/YARD[3])**2<1||((x-2270)/364)**2+((y-1090)/224)**2<1?"wood":"snow")(groundAt);
startStory=(f=>w=>{for(const T of LT){T.fell=T.cuts=T.t=T.hit=0;const i=R.more.indexOf(T.log);if(i>=0)R.more.splice(i,1)}back();return f(w)})(startStory);
/* ---------- the painted pieces ----------
   Two PixelLab sheets lie in assets/story/ (timber_a, timber_b). Each cell is painted over the coded stand-in it replaces, so size, feet and collisions stay as they were. [canvas, sheet, x, y, w, h, from y in the canvas] */
const CELL=[...[0,1,2,3,4].map(i=>[TREE[i].ck,0,6+i*136,2,120,120,0]),[TREE[5].ck,0,6,126,120,120,0],...[0,1,2,3].map(i=>[TREE[i].tk,0,142+i*136,126,120,116,54]),
 ...[[6,262],[74,262],[160,262],[218,262]].map((c,i)=>[SNAG[i],0,c[0],c[1],SNAG[i].width,SNAG[i].height,0]),[STUMP[0],0,294,262,STUMP[0].width,STUMP[0].height,0],[STUMP[1],0,372,262,STUMP[1].width,STUMP[1].height,0],
 ...[[468,258],[540,258],[612,258],[468,318],[540,318]].map((c,i)=>[BUSH[i],0,c[0],c[1],58,40,0]),[PILE,0,606,322,72,34,0],
 ...[0,1,2].map(i=>[GIANT[i],1,6+i*120,6,110,190,0]),[LEANT,1,370,4,60,214,0],[BOWLP,1,480,6,150,92,0],[ROOF,1,436,104,HW,104,0],[DOWN[2],1,8,236,DOWN[2].width,DOWN[2].height,0],[DOWN[0],1,284,236,DOWN[0].width,DOWN[0].height,0],[DOWN[1],1,500,236,DOWN[1].width,DOWN[1].height,0]];
let artOn=0;TF.art=()=>art();function art(){if(artOn)return;artOn=1;const L=[0,1].map(()=>new Image()),G=new Image();for(const n of[0,1]){L[n].onload=()=>{for(const[k,s,x,y,w,h,f]of CELL)if(s==n){const c=k.getContext("2d");if(k==ROOF)k.height=h;c.clearRect(0,0,k.width,k.height);c.drawImage(L[n],x,y,w,h,0,f,w,h);if(k==ROOF||1)delete k.sil}/* two trees share trunks with the others */if(n==0)for(const i of[4,5]){const c=TREE[i].tk.getContext("2d");c.clearRect(0,0,120,170);c.drawImage(TREE[i-4].tk,0,0)}};L[n].src="assets/story/timber_"+"ab"[n]+".webp"}
  G.onload=()=>{STORY.img.timber=G};G.src="assets/story/timber.webp";const Q=new Image();Q.onload=()=>{let x=0;for(const k of HOMES){k.getContext('2d').drawImage(Q,x,0,k.width,k.height,0,0,k.width,k.height);x+=k.width}};Q.src="assets/story/timber_homes.webp"}
if(/try=timber/.test(location.search))art();

}

