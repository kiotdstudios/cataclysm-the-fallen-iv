"use strict";
/* THE FALLS. Where Frostfall's river goes over the edge of the snow and drops into Timberfall's low ground. A trail turns off the river road just before
   Timberfall. Nobody fights here: it is a place to stop. Two things to do:
   1. Fish jump in the pool. Shadow hates water but not fish: swing when one is in the air and it lands in the satchel.
   2. Something glints in the cave beside the water: one extra heart, once.
   The picture is part of connectors/ground.webp (tools/world_ground in the private repo), the moving water is the last length of ground_flow. */
ROOMS.falls={w:1376,h:768,floor:[[850,456],[938,450],[1018,444],[1088,482],[1120,542],[1102,598],[954,610],[894,664],[772,700],[688,722],[538,750],[448,754],[394,730],[454,698],[534,658],[594,644],[720,630],[814,618],[850,574],[878,528],[878,482]],
  solid:[],front:[],doors:[],spawn:[960,540],fires:[],lamps:[],dark:.08,snow:.25,chap:"Explore",back:"#120c10"};
CAST.falls=()=>[];
const CASC={foot:[536,404],pool:[536,530],rx:290,ry:118,list:[],left:4,t:2,away:-1e9,tip:0,miss:0};
const inFalls=()=>STORY.on&&STORY.room==="falls";
Object.assign(TALK,{fallcave0:[[S_,"Cold air. And something red, back there in the dark."],[S_,"If I don't think about the water, there is no water."]],
  fallcave1:[[S_,"Just rocks now. Wet ones."]]});
SPOTS.falls=[{x:866,y:470,r:62,name:"Reach into the cave",when:F=>!F.fallheart,act:()=>say("fallcave0",()=>{const F=STORY.flags;if(F.fallheart)return;F.fallheart=1;const p=mkDrop(SX+720,SY+352,"bheart");Object.assign(p,{life:1e6,x:SX+900,y:SY+506});drops.push(p);
    for(let i=0;i<16;i++)P({x:SX+760+rnd(-30,30),y:SY+390,vx:rnd(20,170),vy:rnd(-190,-50),grav:420,life:rnd(.4,.8),size:3,col:pick(["#dff0f8","#8fb8de"]),shape:"q"});SFX.perfect&&SFX.perfect()})},
  {x:866,y:470,r:50,name:"Look",when:F=>!!F.fallheart,talk:"fallcave1"}];
/* a fish clears the water near whoever stands at the edge: rings first, then the jump */
function fallJump(){
  const k=cats.filter(k=>!k.down).sort((a,b)=>Math.hypot(a.x-SX-CASC.pool[0],a.y-SY-CASC.pool[1])-Math.hypot(b.x-SX-CASC.pool[0],b.y-SY-CASC.pool[1]))[0];if(!k)return;
  const x=k.x-SX,y=k.y-SY,dx=CASC.pool[0]-x,dy=CASC.pool[1]-y,l=Math.hypot(dx,dy)||1;
  let e=0;while(e<260&&!isWet(x+dx/l*e,y+dy/l*e))e+=8;if(e>120)return; // nobody near the water
  const a=x+dx/l*(e+34),b=y+dy/l*(e+30),s=Math.random()<.5?-1:1,w=rnd(46,78),gold=Math.random()<.16;
  const q={x0:a-s*w,x1:a+s*w,y:b,t:0,tell:gold?.6:.8,T:gold?.72:.92,h:rnd(66,92),s,gold};if(!isWet(q.x0,q.y))q.x0=a;if(!isWet(q.x1,q.y))q.x1=a;CASC.list.push(q)}
const fallPlop=(x,y,n=9)=>{fxSpr(8,SX+x,SY+y-6,54,.4,{grow:.6,vy:-20});for(let i=0;i<n;i++)P({x:SX+x+rnd(-8,8),y:SY+y-4,vx:rnd(-70,70),vy:rnd(-170,-60),grav:460,life:rnd(.25,.5),size:3,col:pick(["#dff0f8","#8fb8de"]),shape:"q"});noise(.12,.035,rnd(700,1100))};
function fallCatch(q,k,x,y){
  q.got=1;CASC.left--;SFX.hit&&SFX.hit();hitFxSafe(SX+x,SY+y);
  if(q.gold){bank(150);SFX.coin&&SFX.coin();floatText(k.x,k.y-74,"GOLDEN CARP +150","#ffe27a",true);burst(SX+x,SY+y,"#ffd24a",16,220,{glow:true});return}
  if(fishCount()<PROV.cap){STORY.flags.fishStock=fishCount()+1;SFX.pick&&SFX.pick();floatText(k.x,k.y-70,"+1 FISH","#ffd98a",true);ring(k.x,k.y,65,"#ffd98a",.3,4)}
  else{bank(40);SFX.coin&&SFX.coin();floatText(k.x,k.y-70,"Satchel full, +40","#ffe27a",true)}}
const hitFxSafe=(x,y)=>{fxSpr(8,x,y,60,.3,{grow:.5});burst(x,y,"#dff0f8",10,200,{})};
stStep=(f=>dt=>{f(dt);if(!inFalls()||STORY.mode!="play"||STORY.talk||STORY.fadeTo||paused)return;
  CASC.t-=dt;if(CASC.t<=0){CASC.t=rnd(1.5,3.2);if(CASC.left>0&&CASC.list.length<1)fallJump()}
  for(const q of CASC.list){const o=q.t;q.t+=dt;const u=(q.t-q.tell)/q.T;if(u<0)continue;if(o<q.tell)fallPlop(q.x0,q.y);
    const x=lerp(q.x0,q.x1,clamp(u,0,1)),z=Math.sin(Math.min(1,u)*Math.PI)*q.h,y=q.y-z;
    for(const k of cats){if(q.got||k.down||!(k.atk>0)&&!k.rush)continue;const d=Math.hypot(k.x-SX-x,(k.y-SY-26-y)*.8);if(d<118&&z>12)fallCatch(q,k,x,y)}
    if(u>=1&&!q.got){fallPlop(q.x1,q.y);CASC.miss++;if(CASC.miss===1&&!STORY.flags.fallfish)floatText(cats[0].x,cats[0].y-86,"Swing while it's in the air","#dff0ff",false)}if(q.got)STORY.flags.fallfish=1}
  CASC.list=CASC.list.filter(q=>!q.got&&q.t<q.tell+q.T);
})(stStep);
/* the pool fills up again while he is away */
stRoom=(f=>(r,at)=>{if(STORY.room==="falls"&&r!=="falls")CASC.away=time;f(r,at);CASC.list=[];if(r==="falls"){if(time-CASC.away>90||CASC.away<0)CASC.left=4;CASC.t=1.6;
  const q={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,f:fallDraw};Object.defineProperty(q,"x",{get:()=>-9999,set(){}});Object.defineProperty(q,"y",{get:()=>-5e4,set(){}});props.push(q)}})(stRoom);
function fallDraw(){for(const q of CASC.list){const u=(q.t-q.tell)/q.T,X=SX+q.x0,Y=SY+q.y;g.save();
    if(u<0){/* the shape under the water, and the rings over it */const a=q.t/q.tell;g.globalAlpha=.4*a;g.fillStyle="#050c18";g.beginPath();g.ellipse(X-q.s*(1-a)*26,Y+4,20,7,0,0,TAU);g.fill();g.globalAlpha=.75*a;g.strokeStyle=q.gold?"#ffe27a":"#cfe6f6";g.lineWidth=2;for(const r of[.45,1]){g.beginPath();g.ellipse(X,Y,26*r*a+6,(26*r*a+6)*.4,0,0,TAU);g.stroke()}}
    else if(u<1){const x=SX+lerp(q.x0,q.x1,u),z=Math.sin(u*Math.PI)*q.h;g.globalAlpha=.35;g.fillStyle="#050c18";g.beginPath();g.ellipse(x,Y+4,18,6,0,0,TAU);g.fill();g.globalAlpha=1;if(q.gold)glow(x,Y-z,46,"#ffd24a",.55);icon("fish",x,Y-z,48,(u-.5)*2.2*q.s,-q.s,1)}
    g.restore()}}
/* spray and mist where it lands: the game's own smoke picture, slow and pale */
const fallMist=(ox,oy)=>{const x=SX+ox+CASC.foot[0],y=SY+oy+CASC.foot[1];if(Math.abs(x-cam.x)>W/2/cam.z+260||Math.abs(y-cam.y)>H/2/cam.z+220)return;
  for(let i=0;i<7;i++){const u=(time*.16+i/7)%1,s=i%2?1:-1;vfx(6,x+s*(24+u*96)+Math.sin(time*.7+i*2)*8,y-4-u*74,70+u*86,i*.9+time*.1*s,.20*Math.sin(u*Math.PI))}
  if(!paused&&Math.random()<UI.dt*26)P({x:x+rnd(-84,84),y:y+rnd(-16,6),vx:rnd(-46,46),vy:rnd(-130,-50),grav:300,life:rnd(.35,.75),size:rnd(2,3),col:pick(["#eef8ff","#bcdcf2"]),shape:"q"})};
lightPass=(f=>()=>{f();if(!STORY.on||window.EDITOR||typeof streamRegion!="function")return;const o=streamRegion(STORY.room),A=streamRegion("falls");if(o)fallMist(A.x-o.x,A.y-o.y)})(lightPass);
