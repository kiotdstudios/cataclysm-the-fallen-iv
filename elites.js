"use strict";
/* MOON SHARDS. No Name broke Shadow's moon stone in four, and four elite dogs carry a piece each. Until he has all four he fights with a plain sword.
   They can be met in any order: each one beaten makes the next ones tougher and teaches them another trick. Bowls give no power; they heal and save. */
const ELITES=["e1","e2","e3","e4"],shards=()=>ELITES.filter(id=>STORY.flags["frag_"+id]).length;
const ES={at:{},sh:{}};
const ETIP=["He carries a moon shard. Cut the glowing thread!","This one throws needles. Dodge through them!","This one can cage you. Cut your way out!","The last one uses everything he has."],ESET=[["stitch","jab"],["stitch","jab","wool"],["stitch","jab","wool","cage"],null];
pdChoose=(f=>(d,q)=>{if(!duel()||!d.elite||!ESET[d.stage])return f(d,q);const r=d.rage;d.rage=1;let m=null;for(let i=0;i<14;i++){m=f(d,q);if(m&&ESET[d.stage].includes(m))break;m=null}d.rage=r;return m||(q<d.r+96?"jab":q<560?"stitch":null)})(pdChoose);
/* what he can do is settled when he sees Shadow */
ambWake=(f=>(id,by)=>{if(by&&by.nap&&by.elite){by.stage=shards();by.hp=by.max=Math.round((20+by.stage*4)*dm().hp)}f(id,by)})(ambWake);
ambPlace=(f=>p=>{f(p);if(ELITES.includes(p.id))for(const d of packDogs(p.id))d.elite=p.id})(ambPlace);
dmgDog=(f=>(d,...a)=>{f(d,...a);if(d.elite&&d.dead)ES.at[d.elite]=[d.x,d.y]})(dmgDog);
function eliteStep(dt){const k=cats[0],F=STORY.flags;if(STORY.room!="stair"||!k)return;
  for(const id of ELITES){if(!F["amb_"+id]||F["frag_"+id]){delete ES.sh[id];continue}
    const s=ES.sh[id]||(ES.sh[id]=(()=>{const a=ES.at[id],p=packOf(id).foes[0];return{x:a?a[0]:SX+p.x,y:a?a[1]:SY+p.y,t:0}})());s.t+=dt;
    if(k.down||STORY.mode!="play")continue;const q=Math.hypot(k.x-s.x,k.y-s.y);if(s.t>.9&&q<190&&q>1){const v=Math.min(q,(90+(190-q)*4)*dt);s.x+=(k.x-s.x)/q*v;s.y+=(k.y-s.y)/q*v}
    if(s.t>.9&&q<30){F["frag_"+id]=1;delete ES.sh[id];const n=shards();callouts.push({s:"MOON SHARD",sub:n+" of 4",col:"#bfe4ff",t:2.2,m:2.2,o:0});SFX.perfect();tone(523+n*90,.6,"triangle",.05,200);tone(784+n*90,.9,"triangle",.04,180);ring(k.x,k.y,170,"#bfe4ff",.7,6);fxSpr(9,k.x,k.y-34,150,.6,{grow:.8});burst(k.x,k.y-30,"#cfe6ff",20,220,{glow:true,life:.8,shape:"star"})}}
  /* all four: only now does the moon answer him */
  if(shards()==4&&!F.whole&&!AMBUSH&&STORY.mode=="play"&&!STORY.talk&&!STORY.fadeTo&&callouts.length==0){F.whole=1;say("whole",()=>{k.lv=3;STORY.bowlT=time;STORY.rung=0;STORY.giftAt=[k.x-60,k.y+6];addShake(5);callouts.push({s:"MOON STYLE",sub:"Hold Heavy to charge a moon rush. Dash through demons to cut them.",col:"#d9b8ff",t:3.6,m:3.6,o:0})})}}
update=(f=>dt=>{f(dt);if(duel()&&state=="play")eliteStep(Math.min(dt,.05))})(update);
startStory=(f=>w=>{ES.at={};ES.sh={};return f(w)})(startStory);
function drawShard(x,y,z,a=1){glow(x,y,z*1.5,"#a8dcff",.5*a);vfx(4,x,y,z,Math.sin(time*2)*.25-.5,a);vfx(2,x,y,z*.7,Math.sin(time*2)*.25-.5,a*.8)}
/* the piece he guards hangs over his head, so an elite is known from far off */
drawDog=(f=>d=>{f(d);if(d.elite&&!d.dead){const y=d.y-(d.nap?142:152)+Math.sin(time*2.4)*4;drawShard(d.x,y,34);if(Math.random()<.12)P({x:d.x+rnd(-14,14),y:y+rnd(-8,8),vy:rnd(10,30),life:rnd(.5,1),size:rnd(2,4),col:"#cfe6ff",glow:true})}})(drawDog);
drawLocks=(f=>()=>{f();if(!duel()||STORY.room!="stair")return;for(const id in ES.sh){const s=ES.sh[id],u=back(clamp(s.t/.6,0,1),1.6);shadow(s.x,s.y+4,14,.3);drawShard(s.x,s.y-26-30*(1-u)+Math.sin(time*4)*4,58*u)}})(drawLocks);
/* where the guide lantern leads: the nearest elite still standing, by a way he can really walk. The one in the hideout stays a secret until he is the last. */
stLead=()=>{const x=cats[0].x-SX,y=cats[0].y-SY,F=STORY.flags;if(HP.food)return[HP.food.x-SX,HP.food.y-SY-96];
  let T=[2140,300];const L=ELITES.filter(id=>!F["frag_"+id]);if(L.length){const M=L.length>1?L.filter(id=>id!="e2"):L;let bs=1e9;for(const id of M){const s=ES.sh[id],p=packOf(id).foes[0],a=s?[s.x-SX,s.y-SY-110]:[p.x,p.y-196],q=Math.hypot(a[0]-x,p.y-y);if(q<bs){bs=q;T=a}}}
  const zone=(x,y)=>x>1130?"E":y<770&&!(x<680&&y>760)?"U":"L",a=zone(x,y),b=zone(T[0],T[1]+(L.length?150:0));if(a==b)return a=="L"&&T[0]<680&&x>740?[720,1050]:a=="E"&&y>800&&T[1]<760&&x<1660?[1600,1010]:a=="E"&&y>800&&T[1]<760?[1780,800]:T;
  if(a=="E")return b=="U"?[1148,446]:[1100,1028];if(a=="U")return b=="L"?[560,770]:[1148,446];return x<690?[740,1050]:b=="U"?[600,800]:[1100,1028]};
