"use strict";
/* HIDING IN THE LEAVES. The rule itself lives in timber.js (TF.hide). This is what it looks like: Shadow dives into the heap and the leaves fly up, only his
   ears and eyes stay out, the heap rustles and walks along with him, he ducks and peeks while he waits, and he bursts out of it again.
   The heap and the leaves are the forest's own pictures (KIT.tfLeaves, TF.kick). */
const LV={h:0,was:false,t:0,peek:1,step:0,x:0,y:0,ride:[],tp:{}};
function lvBurst(x,y,n,v,big){TF.kick(x,y-10,n,v);
  for(let i=0;i<n*.8;i++){const a=rnd(-Math.PI,0);P({x:x+rnd(-26,26),y:y-rnd(0,22),vx:Math.cos(a)*rnd(60,big?330:190),vy:Math.sin(a)*rnd(90,big?360:230),grav:260,life:rnd(.5,1.1),size:rnd(4,8),col:pick(["#c8402a","#e07a2c","#f0b040","#8a2a20","#d85a24"]),shape:"q",drag:.94})}
  noise(big?.34:.22,big?.07:.045,big?2600:1900);noise(.12,.03,5200);if(big){ring(x,y,120,"#f0b040",.35,5);addShake(5);gust&&gust(x,y+4,230,0,-120,240)}}
update=(f=>dt=>{f(dt);const k=cats[0];if(!k||!STORY.on||STORY.room!="timber"||state!="play"){LV.h=0;LV.was=false;LV.ride=[];return}const e=Math.min(dt,.05),hid=!!TF.hide&&STORY.mode=="play",v=Math.hypot(k.vx,k.vy);
  if(hid&&!LV.was){lvBurst(k.x,k.y,15,300);LV.t=0;LV.peek=0;k.sq=.7}
  if(!hid&&LV.was){const hit=k.atk>0||k.rush||k.dash>0;lvBurst(k.x,k.y,hit?30:13,hit?430:240,hit);LV.ride=Array.from({length:hit?4:7},()=>({a:rnd(0,9),x:rnd(-16,16),y:rnd(-62,-14),t:rnd(.5,1.5),c:pick(["#c8402a","#e07a2c","#f0b040"])}))}
  LV.was=hid;LV.h+=((hid?1:0)-LV.h)*(1-Math.exp(-e*(hid?11:16)));LV.t+=e;
  if(hid){LV.x=k.x;LV.y=k.y;
    if(v>30){LV.step-=e*v/120;LV.peek+=(.55-LV.peek)*Math.min(1,e*9);if(LV.step<0){LV.step=.24;TF.kick(k.x-Math.sign(k.vx)*16,k.y,2,130);noise(.07,.022,rnd(1500,2600))}}
    else{/* he waits: down to the ears, up to the eyes, a look around */const u=LV.t%3.4,to=u<.5?0:u<2.7?1:.12;LV.peek+=(to-LV.peek)*Math.min(1,e*7);if(Math.random()<e*.8)TF.kick(k.x+rnd(-20,20),k.y,1,70)}}
  for(const q of LV.ride){q.t-=e;if(q.t<=0)TF.kick(k.x+q.x,k.y+q.y+20,1,20)}LV.ride=LV.ride.filter(q=>q.t>0)})(update);
/* how far he sinks, and the heap that closes in front of him */
drawCat=(f=>k=>{if(k!==cats[0]||LV.h<.03||!STORY.on||STORY.room!="timber"||k.down){f(k);if(k===cats[0])for(const q of LV.ride){g.save();g.translate(Math.round(k.x+q.x),Math.round(k.y+q.y));g.rotate(q.a);g.fillStyle=q.c;g.fillRect(-4,-2,8,4);g.fillRect(-2,-4,4,8);g.restore()}return}
  const h=LV.h,sink=h*(22+20*(1-LV.peek)),sh=Math.hypot(k.vx,k.vy)>30?Math.sin(time*34)*2.4:Math.sin(time*2.2)*.5;
  g.save();g.beginPath();g.rect(k.x-lerp(200,31,h),k.y-260,lerp(400,62,h),260+12);g.clip();g.translate(0,sink);f(k);g.restore();
  g.save();g.globalAlpha*=clamp(h*1.6,0,1);g.translate(Math.round(k.x+sh),Math.round(k.y+10));const z=.66+.1*h+.03*Math.sin(time*(LV.h>.9?3:20));g.scale(z,z*(.8+.28*h));g.translate(-k.x,-k.y);KIT.tfLeaves.draw(k.x,k.y,LV.tp,{k:"tfLeaves",x:k.x-SX,y:k.y-SY});g.restore();
  if(h>.8&&LV.peek>.5){const b=(time%3.1)<.12?0:1;for(const s of[-1,1])glow(k.x+s*7+k.fx*4,k.y-28+(1-LV.peek)*18,13,"#ffcf5a",.5*b*h)}})(drawCat);
/* the world outside gets dark and narrow while he is in there */
drawHUD=(f=>()=>{if(LV.h>.03&&STORY.on&&STORY.room=="timber"&&!STORY.talk){const p=stScreen(LV.x,LV.y-30),G=g.createRadialGradient(p[0],p[1],190,p[0],p[1],760);G.addColorStop(0,"rgba(20,8,4,0)");G.addColorStop(.55,"rgba(20,8,4,"+.34*LV.h+")");G.addColorStop(1,"rgba(14,5,3,"+.72*LV.h+")");g.fillStyle=G;g.fillRect(0,0,W,H)}f()})(drawHUD);
