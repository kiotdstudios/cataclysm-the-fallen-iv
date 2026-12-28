"use strict";
/* The home menu with Story and Swarm (see STORY_MODE.md), on for everyone since 2026-12-27. The story itself is in story.js. */
Object.assign(STORY,{page:"home",pick:0,wait:null});
{
  STORY.load();
  const MODES=[{n:"Story Mode",sub:"Shadow's journey through Ninemoon",c:2},{n:"Swarm Mode",sub:"Survive the demon waves, 1 to 4 players",c:-1}];
  const homeOn=()=>state=="menu"&&STORY.page=="home"&&NET.role!="client"&&!NET.role;
  const firstOn=()=>TOUCH.on?"touch":"kb0";
  function choose(i,dev){
    STORY.pick=i;SFX.perfect();
    if(i==1){STORY.on=false;STORY.page="select";UI.menuT=1.1;return}
    if(STORY.ready()){STORY.wait=null;startStory(dev||firstOn())}else STORY.wait=dev||firstOn()}
  function homeInput(){
    if(STORY.wait&&STORY.ready()){choose(0,STORY.wait);return}
    for(const dev of allDevs()){const o=readDev(dev);
      if(o.nxp){STORY.pick=(STORY.pick+o.nxp+2)%2;tone(600+STORY.pick*120,.06,"triangle",.05)}
      if(o.okp||(o.sp&&dev.startsWith("pad"))){choose(STORY.pick,dev);return}}}
  /* the menu's Enter, Space and touch Start all land in startGame */
  startGame=(f=>()=>{if(homeOn()){if(NET.panel)return;choose(STORY.pick,slots[0].dev||firstOn());return}f()})(startGame);
  menuInput=(f=>()=>{if(homeOn()&&!shopOn()){if(!NET.panel)homeInput()}else f()})(menuInput);
  drawMenu=(f=>()=>{if((!homeOn()&&!STORY.on)||shopOn()){f();if(state=="menu"&&STORY.page=="select"&&!TOUCH.on)hintRow("[Esc]  Back to modes",20,28,14,"left");return}drawHome()})(drawMenu);
  toMenu=(f=>()=>{f();STORY.page=STORY.on?"home":"select";STORY.on=false})(toMenu);
  addEventListener("keydown",e=>{if(e.code!="Escape"||NET.role||(typeof SHOP!="undefined"&&SHOP.open))return;
    if(state=="menu"&&STORY.page=="select"){STORY.page="home";UI.menuT=1.1;slots.forEach((q,n)=>{q.dev=null;q.ready=false;joined[n]=false});tone(300,.08)}
    else if(state=="play"&&STORY.on){endStory()}});

  function drawHome(){
    const t=UI.menuT;SHOP.hits=[];
    g.imageSmoothingEnabled=false;g.save();applyCam(g);drawStage();[...props].sort((a,b)=>a.y-b.y).forEach(drawProp);lightPass();drawPetals();g.restore();
    const vg=g.createLinearGradient(0,0,0,H);vg.addColorStop(0,"#0a0610b0");vg.addColorStop(.4,"#0a061080");vg.addColorStop(1,"#0a0610f0");g.fillStyle=vg;g.fillRect(0,0,W,H);
    drawLanterns();drawTitle(t);
    MODES.forEach((m,i)=>{const e=back((t-1.1-i*.12)/.55,1.5);if(t<1.1+i*.12)return;const on=STORY.pick==i,x=W/2+(i?1:-1)*250,y=410,CW=420,CH=300;
      const lift=spr("hl"+i,on?-14:0),sc=spr("hs"+i,on?1.04:.96);
      g.save();g.translate(x,y+(1-e)*420+lift);g.rotate((1-e)*(i?.25:-.25));g.scale(sc,sc);g.globalAlpha=on?1:.72;
      if(on)glow(0,0,280,i?"#ff6a3a":"#b57cff",.32+.1*Math.sin(UI.rt*3));
      nine("panel",-CW/2,-CH/2,CW,CH,2);
      g.save();g.beginPath();g.rect(-CW/2+18,-CH/2+18,CW-36,CH-36);g.clip();
      if(i==0){glow(0,10,150,"#d9b8ff",.3);g.fillStyle="#0007";g.beginPath();g.ellipse(0,58,60,14,0,0,TAU);g.fill();
        const A=wearAn(2,0),s=A&&A.idle;if(s)sprite(s,0,54,0,1,Math.floor(UI.rt*13)%s.n,2.4);else sprite(catSh(2,0),0,54,0,1,0,2.4)}
      else{for(let c=0;c<4;c++){const fx=(c-1.5)*86;face(c,0,fx,2+Math.sin(UI.rt*2+c)*3,78,PC[c].col)}
        icon("oni",0,-78,58,Math.sin(UI.rt*2)*.08)}
      g.restore();
      txt(m.n,0,CH/2-62,30,on?"#fff6da":"#e8d6c0");txt(m.sub,0,CH/2-32,17,on?"#ffd98a":"#a08e7c");
      g.restore();inBox(x-CW/2,y-CH/2,CW,CH,()=>choose(i,firstOn()))});
    if(t>1.6){const u=out3((t-1.6)/.4);g.save();g.globalAlpha=u;
      hintRow(STORY.wait?"Lighting the lanterns...":TOUCH.on?"Tap a mode to begin":pads().length?"[Stick]  Choose      "+pb("ok")+"  Confirm":"[A] [D]  Choose      [E] [Enter]  Confirm",W/2,620,22);g.restore()}}
}
