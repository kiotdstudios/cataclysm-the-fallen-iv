"use strict";
/* HIGH GROUND. In the story nobody notices, walks or strikes across a cliff, rocks or the river: if Shadow cannot get there in a straight line, neither can they, and he cannot cut them from there either.
   A demon who is after him runs round by the stairs or a bridge instead.
   GND is the walkable ground of the room as a grid of 4 pixel squares; WAYS is the way to Shadow from everywhere, worked out again a few times a second while someone needs it. */
const GND={room:null},WAYS={room:null,t:-9};
function gnd(){const R=ROOMS[STORY.room];if(GND.room==STORY.room)return GND;const w=Math.ceil(R.w/4)+1,h=Math.ceil(R.h/4)+1,M=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if([R.floor,...(R.more||[])].some(p=>inPoly(p,x*4,y*4)))M[y*w+x]=1;return Object.assign(GND,{room:STORY.room,w,h,M})}
const onGnd=(x,y)=>{const G=gnd(),i=Math.round((x-SX)/4),j=Math.round((y-SY)/4);return i>=0&&j>=0&&i<G.w&&j<G.h&&G.M[j*G.w+i]==1};
/* a cliff is more than 22 pixels in a row with nothing to stand on, so clipping a corner does not count */
function cliff(x1,y1,x2,y2){if(!STORY.on)return false;const q=Math.hypot(x2-x1,y2-y1),n=Math.ceil(q/4);let run=0;for(let i=1;i<n;i++){if(onGnd(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n))run=0;else if((run+=q/n)>22)return true}return false}
/* the true outline of the ground, for walls thinner than a square of the grid */
const real=(x,y)=>{const R=ROOMS[STORY.room];return[R.floor,...(R.more||[])].some(p=>inPoly(p,x,y))};
const apart=(a,b)=>cliff(a.x,a.y,b.x,b.y);
function ways(){const k=cats[0];if(WAYS.room==STORY.room&&time-WAYS.t<.35&&time>=WAYS.t)return WAYS;const R=ROOMS[STORY.room],C=16,w=Math.ceil(R.w/C),h=Math.ceil(R.h/C);
  if(WAYS.room!=STORY.room){const F=new Uint8Array(w*h),free=(x,y)=>real(x,y)&&!R.solid.some(s=>{if(AWAY.has(s[4]))return false;const a=(x-s[0])/(s[2]+14),b=(y-s[1])/(s[3]+8);return a*a+b*b<1})&&!MT.L.some(o=>{const s=KIT[o.k].foot;if(!s)return false;const a=(x-o.x)/(s[0]+14),b=(y-o.y)/(s[1]+8);return a*a+b*b<1});for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x*C+8,Y=y*C+8;F[y*w+x]=onGnd(SX+X,SY+Y)&&[-8,-6,-4,-2,0,2,4,6,8].every(e=>free(X+e,Y)&&real(X,Y+e))?1:0}Object.assign(WAYS,{room:STORY.room,w,h,F,D:new Int32Array(w*h)})}
  WAYS.t=time;const{F,D}=WAYS;D.fill(-1);const s=near(k.x,k.y,i=>F[i]);if(s<0)return WAYS;const Q=[s];D[s]=0;for(let n=0;n<Q.length;n++){const i=Q[n],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&F[j]&&D[j]<0){D[j]=D[i]+1;Q.push(j)}}return WAYS}
/* the closest usable square to a place */
function near(x,y,ok){const{w,h}=WAYS,cx=Math.floor((x-SX)/16),cy=Math.floor((y-SY)/16);let b=-1,bd=1e9;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const X=cx+i,Y=cy+j;if(X<0||Y<0||X>=w||Y>=h||!ok(Y*w+X))continue;const wx=SX+X*16+8,wy=SY+Y*16+8,q=Math.hypot(wx-x,wy-y)+(cliff(x,y,wx,wy)?500:0);if(q<bd){bd=q;b=Y*w+X}}return b}
/* a tree, a rock or anything else standing in the way; clear(): none of them between two places */
const inWay=(x,y)=>MT.L.some(o=>{const f=KIT[o.k].foot;if(!f)return false;const a=(x-o.x)/(f[0]+12.5),b=(y-o.y)/(f[1]+5.5);return a*a+b*b<1});
const clear=(a,b)=>{if(!MT.L.length)return true;const q=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(q/8);for(let i=1;i<n;i++)if(inWay(a.x+(b.x-a.x)*i/n-SX,a.y+(b.y-a.y)*i/n-SY))return false;return true};
/* the furthest square on the way that he can walk to in a straight line */
function wayTo(d){const{w,h,D}=ways();let i=near(d.x,d.y,i=>D[i]>=0);if(i<0)return null;let go=i;for(let n=0;n<12&&D[i]>0;n++){const x=i%w;let b=-1;for(const j of[i-1,i+1,i-w,i+w,i-w-1,i-w+1,i+w-1,i+w+1])if(j>=0&&j<w*h&&Math.abs(j%w-x)<2&&D[j]>=0&&/* no cutting across a corner */(j%w==x||Math.floor(j/w)==Math.floor(i/w)||D[i-x+j%w]>=0&&D[j-j%w+x]>=0)&&(b<0||D[j]<D[b]))b=j;if(b<0||D[b]>=D[i])break;i=b;const X=SX+i%w*16+8,Y=SY+Math.floor(i/w)*16+8;let ok=true;/* checked every few steps, so a thin wall is not missed */const L=Math.hypot(X-d.x,Y-d.y)||1,N=Math.ceil(L/4),sx=(d.y-Y)/L*6,sy=(X-d.x)/L*6;for(let s=1;s<N&&ok;s++){const u=d.x+(X-d.x)*s/N-SX,v=d.y+(Y-d.y)*s/N-SY;ok=real(u,v)&&!inWay(u,v)&&(s*4<10||real(u+sx,v+sy)&&real(u-sx,v-sy))}if(ok||n<1)go=i}
  return[SX+go%w*16+8,SY+Math.floor(go/w)*16+8]}
/* what stands about differs from room to room, and Try it can bring other things to the same one */
stRoom=(f=>(r,at)=>{WAYS.room=null;WAYS.t=-9;f(r,at)})(stRoom);
chooseAtk=(f=>(d,q)=>STORY.on&&cats[0]&&apart(d,cats[0])?null:f(d,q))(chooseAtk);
foeHit=(f=>(k,d,x,y)=>STORY.on&&d&&apart(d,k)?false:f(k,d,x,y))(foeHit);
hurtCat=(f=>(k,d)=>{if(STORY.on&&d&&apart(d,k))return;f(k,d)})(hurtCat);
slashHit=(f=>(k,d,s)=>{if(STORY.on&&apart(k,d))return;f(k,d,s)})(slashHit);
update=(f=>dt=>{const S=STORY.on&&state=="play",P=S?dogs.map(d=>[d,d.x,d.y]):null;f(dt);if(!S||!STORY.on||state!="play"||STORY.mode!="play")return;const k=cats[0];if(!k)return;
  /* needles stop at rock, but fly over water */
  for(const e of eps)if(!onGnd(e.x,e.y+10)&&!isWet(e.x-SX,e.y-SY))e.dead=true;
  for(const d of dogs){if(d.dead||d.nap||!d.gm||d.stun>0||!d.ai||d.ai.st!="chase"||k.down)continue;const cut=apart(d,k);if(!cut&&(dist(d,k)<110||clear(d,k)))continue;const t=wayTo(d);if(!t)continue;const x=t[0]-d.x,y=t[1]-d.y,m=Math.hypot(x,y)||1;const v=cut?190:Math.max(70,Math.hypot(d.vx,d.vy));d.vx=x/m*v;d.vy=y/m*v;d.fx=x/m;d.fy=y/m;/* round a tree he may strike whenever he likes, up a cliff he may not */if(cut)d.ai.cd=Math.max(d.ai.cd,.35)}
  /* nobody walks, dashes or gets knocked off the ground they stand on */
  for(const[d,x,y]of P){if(d.dead||onGnd(d.x,d.y)||!onGnd(x,y)||Math.hypot(d.x-x,d.y-y)>120)continue;if(onGnd(d.x,y))d.y=y;else if(onGnd(x,d.y))d.x=x;else{d.x=x;d.y=y}}})(update);
/* THE GUIDE LANTERN stays in one place, low over the path. When Shadow gets to it, it goes out and the next one lights further along the way he has to walk: round cliffs, down stairs, over bridges. Close to the thing itself it marks that instead.
   GUIDE.D is how many squares every place is from the goal, worked out again only when the goal changes. */
const GUIDE={key:"",D:null,x:0,y:0,t:-9,s:-1},AHEAD=26;
function guideStep(p){const{w,h,F}=ways();let s=-1;for(const e of[0,64,110])if((s=near(SX+p[0],SY+(p[2]==null?p[1]:p[2])+e,i=>F[i]))>=0)break;if(s<0)return null;const key=STORY.room+s;
  if(GUIDE.key!=key||GUIDE.F!=F){const D=new Int32Array(w*h).fill(-1),Q=[s];D[s]=0;for(let n=0;n<Q.length;n++){const i=Q[n],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&F[j]&&D[j]<0){D[j]=D[i]+1;Q.push(j)}}Object.assign(GUIDE,{key,D,F})}
  const D=GUIDE.D,k=cats[0];let i=near(k.x,k.y,i=>D[i]>=0);if(i<0||D[i]<AHEAD+5&&(p[2]!=null||!real(p[0],p[1])))return null;
  for(let n=0;n<AHEAD;n++){const x=i%w;let b=i;for(const j of[i-w-1,i-w+1,i+w-1,i+w+1,i-1,i+1,i-w,i+w])if(j>=0&&j<w*h&&Math.abs(j%w-x)<2&&D[j]>=0&&D[j]<D[b]&&(j%w==x||Math.floor(j/w)==Math.floor(i/w)||D[i-x+j%w]>=0&&D[j-j%w+x]>=0))b=j;if(b==i)break;i=b}
  return[SX+i%w*16+8,SY+Math.floor(i/w)*16+8]}
stArrow=(f=>()=>{const G=GUIDE,k=cats[0],p=stAim(),w=p&&(STORY.room=="pass"?psWay():p),dt=clamp(UI.rt-G.t,0,.1),gap=UI.rt-G.t>.5||G.room!=STORY.room;G.t=UI.rt;
  if(gap){G.room=STORY.room;G.on=null;G.old=null;G.at=-9}
  /* only a new goal, reaching it, walking past it or leaving it far behind puts it out */
  const id=w&&String(w),o=G.on;let next=!o||o.id!=id;if(p&&!next&&!o.end){const q=Math.hypot(k.x-o.x,k.y-o.y);next=q<80||q>820;if(!next&&UI.rt-G.at>.25){G.at=UI.rt;const i=near(k.x,k.y,i=>G.D[i]>=0);next=i>=0&&G.D[i]<=o.d}}
  if(p&&next&&(o&&o.id==id||UI.rt-G.at>.25||!o)){G.at=UI.rt;const q=guideStep(w);if(o)G.old={x:o.x,y:o.y,a:o.a};G.on=q&&{x:q[0],y:q[1],id,a:0,d:G.D[Math.floor((q[1]-SY)/16)*WAYS.w+Math.floor((q[0]-SX)/16)]};if(G.on)G.on.end=G.on.d==0}
  if(!p&&G.on){G.old=G.on;G.on=null}
  const lamp=(o,e)=>{const[x,y]=stScreen(o.x,o.y),b=Math.sin(UI.rt*3)*4;if(e<=0)return;g.save();g.globalAlpha=e;g.save();g.translate(x,y);g.scale(1,.42);glow(0,0,84,"#ffb060",.55*e);g.restore();g.globalAlpha=e;g.fillStyle="rgba(10,14,38,.42)";g.beginPath();g.ellipse(x,y,13-b*.4,5,0,0,TAU);g.fill();glow(x,y-30+b,46,"#ffb060",.45*e);icon("lantern",x,y-30+b,44,Math.sin(UI.rt*2)*.1);g.restore()};
  if(G.old){G.old.a-=dt*3;lamp(G.old,G.old.a);if(G.old.a<=0)G.old=null}
  if(G.on){G.on.a=Math.min(1,G.on.a+dt*2.5);lamp(G.on,G.on.a)}else if(p)f()})(stArrow);
