"use strict";
/* MOON SHARDS. No Name broke Shadow's moon stone in four, and four elite dogs carry a piece each. Until he has all four he fights with a plain sword.
   They can be met in any order: each one beaten makes the next ones tougher and teaches them another trick. Bowls give no power; they heal and save. */
const ELITES=["e1","e2","e3","e4"],shards=()=>ELITES.filter(id=>STORY.flags["frag_"+id]).length;
const ES={at:{},sh:{}};
const ETIP=["He carries a moon shard. Cut the glowing thread!","This one throws needles. Dodge through them!","This one can cage you. Cut your way out!","The last one uses everything he has."],ESET=[["stitch","jab"],["stitch","jab","wool"],["stitch","jab","wool","cage"],null];
pdChoose=(f=>(d,q)=>{if(!duel()||!d.elite||!ESET[d.stage])return f(d,q);const r=d.rage;d.rage=1;let m=null;for(let i=0;i<14;i++){m=f(d,q);if(m&&ESET[d.stage].includes(m))break;m=null}d.rage=r;return m||(q<d.r+96?"jab":q<560?"stitch":null)})(pdChoose);
/* what he can do is settled when he sees Shadow */
ambWake=(f=>(id,by)=>{if(by&&by.nap&&by.elite){by.stage=shards();by.hp=by.max=Math.round((20+by.stage*4)*dm().hp*(by.rank?.hp||1))}f(id,by)})(ambWake);
ambPlace=(f=>p=>{f(p);if(ELITES.includes(p.id))for(const d of packDogs(p.id))d.elite=p.id})(ambPlace);
dmgDog=(f=>(d,...a)=>{f(d,...a);if(d.elite&&d.dead)ES.at[d.elite]=[d.x,d.y]})(dmgDog);
function eliteStep(dt){const k=cats[0],F=STORY.flags;if(STORY.room!="stair"||!k)return;
  for(const id of ELITES){if(!F["amb_"+id]||F["frag_"+id]){delete ES.sh[id];continue}
    const s=ES.sh[id]||(ES.sh[id]=(()=>{const a=ES.at[id],p=packOf(id).foes[0];return{x:a?a[0]:SX+p.x,y:a?a[1]:SY+p.y,t:0}})());s.t+=dt;
    if(k.down||STORY.mode!="play")continue;const q=Math.hypot(k.x-s.x,k.y-s.y);if(s.t>.9&&q<190&&q>1){const v=Math.min(q,(90+(190-q)*4)*dt);s.x+=(k.x-s.x)/q*v;s.y+=(k.y-s.y)/q*v}
    if(s.t>.9&&q<30){F["frag_"+id]=1;delete ES.sh[id];const n=shards();callouts.push({s:"MOON SHARD",sub:n+" of 4",col:"#bfe4ff",t:2.2,m:2.2,o:0});SFX.perfect();tone(523+n*90,.6,"triangle",.05,200);tone(784+n*90,.9,"triangle",.04,180);ring(k.x,k.y,170,"#bfe4ff",.7,6);fxSpr(9,k.x,k.y-34,150,.6,{grow:.8});burst(k.x,k.y-30,"#cfe6ff",20,220,{glow:true,life:.8,shape:"star"})}}
  /* all four: only now does the moon answer him */
  if(shards()==4&&!F.whole&&!AMBUSH&&STORY.mode=="play"&&!STORY.talk&&!STORY.fadeTo&&callouts.length==0){F.whole=1;say("whole",()=>{k.lv=3;STORY.bowlT=time;STORY.rung=0;STORY.giftAt=[k.x-60,k.y+6];addShake(5);callouts.push({s:"MOON STYLE",sub:"The combo comes back, and the dash cuts through demons. The Moon Rush grows stronger.",col:"#d9b8ff",t:3.6,m:3.6,o:0})})}}
update=(f=>dt=>{f(dt);if(duel()&&state=="play")eliteStep(Math.min(dt,.05))})(update);
startStory=(f=>w=>{ES.at={};ES.sh={};return f(w)})(startStory);
/* the moon stone, drawn here pixel by pixel and broken in four: MOONP[0..3] are its quarters, each cut along the same two cracks so they fit back together */
const MOONP=(()=>{const N=44,C=22,R=17,Z=[0,-3,3,-1,2,-3,0],zg=(v,o)=>{const t=clamp((v+o+21)/7,0,5.99),i=Math.floor(t);return Math.round(lerp(Z[i],Z[i+1],t-i)+v*.14)}/* long clean breaks */,PAL=["#3a4f9c","#5c7fce","#83aaf0","#aed0ff","#d8ecff","#ffffff"],CR=[[-7,-6,4],[6,-9,2.6],[8,3,4.4],[-3,7,3.2],[-11,3,2.2],[3,12,2.4],[1,-2,1.8]];
  const quad=(x,y)=>x*x+y*y>R*R+4?-1:(x>zg(y,3)?1:0)+(y>zg(x,8)?2:0);
  return Object.assign([0,1,2,3].map(q=>{const[k,c]=mkc(N,N),px=(x,y,col)=>{c.fillStyle=col;c.fillRect(C+x,C+y,1,1)},on=(x,y)=>quad(x,y)==q;let sx=0,sy=0,n=0;
    for(let y=-C;y<C;y++)for(let x=-C;x<C;x++){if(on(x,y)){sx+=x;sy+=y;n++;continue}
      if(on(x,y-1)||on(x,y-2))px(x,y,on(x,y-1)?"#5a78c4":"#2c3a78");/* the thick lower side of the stone */
      else if(on(x+1,y)||on(x-1,y)||on(x,y+1)||on(x,y-3)||on(x-1,y-1)||on(x+1,y-1)||on(x-1,y-2)||on(x+1,y-2))px(x,y,"#10142e")}
    for(let y=-C;y<C;y++)for(let x=-C;x<C;x++){if(!on(x,y))continue;let v=3.1-((x-sx/n)*.13+(y-sy/n)*.17)-(Math.hypot(x,y)>R-1.6&&x+y>0?.8:0);for(const[a,b,r]of CR){const d=Math.hypot(x-a,y-b);if(d<r)v-=1.25-(x-a+y-b)/r*.55;else if(d<r+1.2&&x-a+y-b>0)v+=.8}
      const rim=Math.hypot(x,y)<R-1&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!on(x+a,y+b));px(x,y,rim?(x-sx/n+y-sy/n<2?"#ffffff":"#9cc2fb"):PAL[clamp(Math.round(v),0,5)])}
    return{k,x:sx/n,y:sy/n}}),{cut:(x,y)=>(x>zg(y,3)?1:0)+(y>zg(x,8)?2:0)})})();
/* Diel 01-01: the four stones are PixelLab art now (moon, Mochi's fire, Biscuit's water, Cloud's sky). The moon one replaces the drawn stone as soon as it loads,
   cut into the same four quarters along the same two cracks (its 27px radius read as the old 17), with a dark line where each break runs. */
const STONE={};for(const n of["moon","fire","water","sky"]){const i=new Image();if(n=="moon")i.onload=()=>moonArt(i);i.src="assets/story/stone_"+n+".webp";STONE[n]=i}
function moonArt(im){const N=64,C=32,f=17/27,[k0,c0]=mkc(N,N);c0.drawImage(im,0,0);const D=c0.getImageData(0,0,N,N).data,A=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&D[(y*N+x)*4+3]>40,Q=(x,y)=>MOONP.cut((x-C)*f,(y-C+.5)*f);
  for(let q=0;q<4;q++){const[k,c]=mkc(N,N),o=c.createImageData(N,N);let sx=0,sy=0,n=0;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!A(x,y)||Q(x,y)!=q)continue;const j=(y*N+x)*4,edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>A(x+a,y+b)&&Q(x+a,y+b)!=q);
      if(edge){o.data.set([16,20,46,255],j)}else o.data.set(D.subarray(j,j+4),j);sx+=x-C;sy+=y-C;n++}
    c.putImageData(o,0,0);Object.assign(MOONP[q],{k,x:sx/n*f,y:sy/n*f,n:N,f})}}
/* one quarter by itself, centred on x,y; or in its own place in the whole stone when `whole` is set */
function drawPiece(i,x,y,z=2,rot=0,whole=false){const p=MOONP[i],n=(p.n||44)*(p.f||1)*z,s=n/2;g.save();g.translate(x,y);g.rotate(rot);g.imageSmoothingEnabled=false;g.drawImage(p.k,-s-(whole?0:p.x*z),-s-(whole?0:p.y*z),n,n);g.restore()}
/* lying in the snow: a thin beam to find it by, soft light, and a glint now and then */
function drawShard(i,x,y,u){const a=clamp(u,0,1),v=.5+.5*Math.sin(time*2.2+i),b=g.createLinearGradient(0,y-190,0,y+10);b.addColorStop(0,"rgba(168,216,255,0)");b.addColorStop(1,"rgba(200,232,255,"+(.3+.12*v)*a+")");g.save();g.globalCompositeOperation="lighter";g.fillStyle=b;g.fillRect(x-7,y-190,14,200);g.fillRect(x-2,y-190,4,200);g.restore();
  glow(x,y,58+6*v,"#5f9cff",(.3+.1*v)*a);drawPiece(i,x,y,2,Math.sin(time*1.7+i)*.1);const t=(time*.7+i*.3)%1;if(t<.22){const s=Math.sin(t/.22*Math.PI)*9;g.fillStyle="#fff";g.fillRect(x+7-s,y-9,s*2,2);g.fillRect(x+6,y-8-s,2,s*2)}
  if(Math.random()<.1)P({x:x+rnd(-14,14),y:y+rnd(-4,12),vy:rnd(-34,-14),life:rnd(.6,1.2),size:rnd(2,3),col:"#dff0ff",glow:true,drag:.99})}
/* he keeps it hidden; it springs out of him when he falls, and lands a little way off */
drawLocks=(f=>()=>{f();if(!duel()||STORY.room!="stair")return;for(const id in ES.sh){const s=ES.sh[id],u=clamp(s.t/.75,0,1),hop=u<1?Math.sin(u*Math.PI)*92+(1-u)*40:Math.abs(Math.sin(Math.min(1,(s.t-.75)/.3)*Math.PI))*14;shadow(s.x,s.y+4,16,.32);drawShard(ELITES.indexOf(id),s.x,s.y-24-hop-(s.t>1.05?Math.sin((s.t-1.05)*3)*4:0),u*2)}})(drawLocks);
/* beside the count, the stone fills in as the quarters come back */
drawHUD=(f=>()=>{f();const F=STORY.flags;if(!duel()||STORY.room!="stair"||!F.fed||STORY.talk||STORY.card||F.whole)return;const X=TOUCH.on?W/2-104:W-214,y=123+(TOUCH.qy||0),s=1+Math.abs(spr("moon",0))*.12,n=shards();if(n!=ES.n){if(n>(ES.n||0))nudge("moon",9);ES.n=n}
  g.save();g.translate(X,y);g.scale(s,s);if(n)glow(0,0,28,"#8fc6ff",.12*n);for(let i=0;i<4;i++){g.globalAlpha=F["frag_"+ELITES[i]]?1:.2;drawPiece(i,0,0,1,0,true)}g.restore()})(drawHUD);
/* where the guide lantern leads: the nearest elite still standing, by a way he can really walk. The one in the hideout stays a secret until he is the last. */
stLead=()=>{const x=cats[0].x-SX,y=cats[0].y-SY,F=STORY.flags;if(HP.food)return[HP.food.x-SX,HP.food.y-SY-96,HP.food.y-SY];/* the third number is the ground below */
  let T=[2140,300];const L=ELITES.filter(id=>!F["frag_"+id]);if(L.length){const M=L.length>1?L.filter(id=>id!="e2"):L;let bs=1e9;for(const id of M){const s=ES.sh[id],p=packOf(id).foes[0],a=s?[s.x-SX,s.y-SY-110,s.y-SY]:[p.x,p.y-196,p.y],q=Math.hypot(a[0]-x,p.y-y);if(q<bs){bs=q;T=a}}}
  const zone=(x,y)=>x>1130?"E":y<770&&!(x<680&&y>760)?"U":"L",a=zone(x,y),b=zone(T[0],T[1]+(L.length?150:0));if(a==b)return a=="L"&&T[0]<680&&x>740?[720,1050]:a=="E"&&y>800&&T[1]<760&&x<1660?[1600,1010]:a=="E"&&y>800&&T[1]<760?[1780,800]:T;
  if(a=="E")return b=="U"?[1148,446]:[1100,1028];if(a=="U")return b=="L"?[560,770]:[1148,446];return x<690?[740,1050]:b=="U"?[600,800]:[1100,1028]};
