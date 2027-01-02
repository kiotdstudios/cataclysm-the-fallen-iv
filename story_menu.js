"use strict";
/* The home menu with Story and Swarm (see STORY_MODE.md), on for everyone since 2026-12-27. The story itself is in story.js. */
let goHome=()=>{};/* back to Story or Swarm */
Object.assign(STORY,{page:"home",pick:0,wait:null,sub:null,subAt:0,chap:null,chapAt:0,fresh:false,dsub:null});
{
  STORY.load();
  const MODES=[{n:"Story Mode",sub:"Shadow's journey through Bastet",c:2},{n:"Swarm Mode",sub:"Survive the demon waves, 1 to 4 players",c:-1}];
  const homeOn=()=>state=="menu"&&STORY.page=="home"&&NET.role!="client"&&!NET.role;
  const firstOn=()=>TOUCH.on?"touch":"kb0";
  /* what a chapter offers when there is a save: [words, small words, what it does] */
  const subL=()=>{const s=svGet(),L=[];if(STORY.chap==2)return c3Sub(s);if(STORY.chap==1){if(s&&s.flags.timber)L.push(["Continue",REST[REST[s.at].room=="timber"?s.at:s.flags.tfat||"timber"].n,"c2on"]);if(s)L.push([s.flags.timber?"Start Over":"Start Chapter Two",s.flags.ch1?"From the first tree":"Replaces your save","c2new"]);if(s&&(s.flags.amb_boss||SAVE.chap>1))L.push(["Fight Red Hound","Straight to the last battle","c2boss"]);return L}
    if(!s)return L;if(REST[s.at].room!="timber")L.push(["Continue",REST[s.at].n,"on"]);L.push(["New Story","Replaces your save","new"]);if(canRematch())L.push(["Fight Iron Maw","Straight to the last battle","maw"]);return L};
  const GO={on:d=>continueStory(d),maw:d=>rematch(d),c2on:d=>chapterTwo(d,"on"),c2new:d=>chapterTwo(d,"new"),c2boss:d=>chapterTwo(d,"boss"),c3on:d=>chapterThree(d,"on"),c3new:d=>chapterThree(d,"new"),c3boss:d=>chapterThree(d,"boss")},ready=()=>STORY.chap==2?c3Ready():STORY.chap==1?c2Ready():STORY.ready()&&(!/^on/.test(STORY.goK||"")||REST[(svGet()||{at:"village"}).at].room!="timber"||c2Ready());
  function choose(i,dev){
    STORY.pick=i;SFX.perfect();
    if(i==1){STORY.on=false;STORY.page="select";UI.menuT=1.1;return}
    /* the four chapters; only the ones that are built can be opened */
    if(STORY.chap==null&&!STORY.wait){STORY.chap=0;STORY.chapAt=STORY.subAt=UI.rt;return}
    if(STORY.sub==null&&STORY.dsub==null&&!STORY.wait){if(UI.rt-STORY.chapAt<.25)return;if(!chOpen(STORY.chap)){STORY.no=UI.rt;tone(130,.16,"square",.05,-50);return}}
    /* a saved story asks first: carry on, or start over */
    if(subL().length&&STORY.sub==null&&STORY.dsub==null&&!STORY.wait){STORY.sub=0;STORY.subAt=UI.rt;return}
    if(!STORY.wait){if(STORY.sub!=null&&UI.rt-STORY.subAt<.25)return;if(STORY.dsub==null){const q=STORY.sub!=null&&subL()[STORY.sub];STORY.goK=q?q[2]:STORY.chap==1?"c2new":"new"}STORY.fresh=/new$/.test(STORY.goK);
      /* a new story picks its difficulty first */
      if(STORY.fresh&&STORY.dsub==null){STORY.dsub=DM.i;STORY.subAt=UI.rt;return}if(STORY.dsub!=null&&UI.rt-STORY.subAt<.25)return;if(STORY.fresh&&DM.i!=STORY.dsub)dmSet(STORY.dsub)}
    if(ready()){STORY.wait=null;STORY.sub=STORY.dsub=null;(GO[STORY.goK]||startStory)(dev||firstOn())}else STORY.wait=dev||firstOn()}
  const dPick=(n,dev)=>{STORY.dsub=n;STORY.subAt=0;choose(0,dev)};
  const subPick=(n,dev)=>{STORY.sub=n;STORY.subAt=0;choose(0,dev)};
  function homeInput(){
    if(STORY.wait&&ready()){choose(0,STORY.wait);return}
    for(const dev of allDevs()){const o=readDev(dev);
      if(STORY.dsub!=null){if(o.nxp){STORY.dsub=(STORY.dsub+o.nxp+3)%3;tone(600+STORY.dsub*120,.06,"triangle",.05)}if(o.bkp&&UI.rt-STORY.subAt>.25){STORY.dsub=null;STORY.subAt=UI.rt;tone(300,.08);return}if(o.okp||(o.sp&&dev.startsWith("pad"))){choose(0,dev);return}continue}
      if(STORY.sub!=null){if(o.nxp){{const n=subL().length;STORY.sub=(STORY.sub+o.nxp+n)%n}tone(600+STORY.sub*120,.06,"triangle",.05)}if(o.bkp&&UI.rt-STORY.subAt>.25){STORY.sub=null;STORY.subAt=UI.rt;tone(300,.08);return}if(o.okp||(o.sp&&dev.startsWith("pad"))){choose(0,dev);return}continue}
      if(STORY.chap!=null){if(o.nxp){STORY.chap=(STORY.chap+o.nxp+4)%4;tone(600+STORY.chap*90,.06,"triangle",.05)}if(o.bkp&&UI.rt-STORY.chapAt>.25&&UI.rt-STORY.subAt>.25){STORY.chap=null;tone(300,.08);return}if(o.okp||(o.sp&&dev.startsWith("pad"))){choose(0,dev);return}continue}
      if(o.nxp){STORY.pick=(STORY.pick+o.nxp+2)%2;tone(600+STORY.pick*120,.06,"triangle",.05)}
      if(o.okp||(o.sp&&dev.startsWith("pad"))){choose(STORY.pick,dev);return}}}
  /* the menu's Enter, Space and touch Start all land in startGame */
  startGame=(f=>()=>{if(homeOn()){if(NET.panel)return;choose(STORY.pick,slots[0].dev||firstOn());return}f()})(startGame);
  /* on the cat menu, Circle (B) first gives up the outfit, then the seat, and with nobody seated it goes back to the modes */
  let bkSt=true;
  menuInput=(f=>()=>{const b=pads().some(p=>p.buttons[1]&&p.buttons[1].pressed),hit=b&&!bkSt;bkSt=b;
    if(homeOn()&&!shopOn()){if(!NET.panel)homeInput();return}
    if(hit&&STORY.page=="select"&&!NET.role&&!NET.panel&&!shopOn()&&!slots.some(q=>q.dev)){goHome();tone(300,.08);for(const d of allDevs())readDev(d);return}f()})(menuInput);
  drawMenu=(f=>()=>{if((!homeOn()&&!STORY.on)||shopOn()){f();if(state=="menu"&&STORY.page=="select"&&!TOUCH.on)hintRow(pads().length?pb("bk")+"  Back":"[Esc]  Back to modes",20,28,pads().length?18:14,"left");return}drawHome()})(drawMenu);
  toMenu=(f=>()=>{f();STORY.sub=STORY.dsub=STORY.chap=null;STORY.page=STORY.on?"home":"select";STORY.on=false})(toMenu);
  addEventListener("keydown",e=>{if(e.code=="Escape"&&typeof PROV!="undefined"&&PROV.open){provClose();return}if(e.code!="Escape"||NET.role||(typeof SHOP!="undefined"&&SHOP.open))return;
    if(state=="menu"&&STORY.dsub!=null){STORY.dsub=null;tone(300,.08)}
    else if(state=="menu"&&STORY.sub!=null){STORY.sub=null;tone(300,.08)}
    else if(state=="menu"&&STORY.chap!=null&&!STORY.wait){STORY.chap=null;tone(300,.08)}
    else if(state=="menu"&&STORY.page=="select"){goHome();tone(300,.08)}
    else if(state=="play"&&STORY.on){endStory()}
    else if(state=="play"){paused?quitFight():togglePause()}});
  addEventListener("keydown",e=>{if(e.code=="Escape"&&!e.repeat&&NET.role=="host"&&!NET.panel&&state=="play")paused?quitFight():togglePause()});

  goHome=()=>{STORY.page="home";STORY.on=false;UI.menuT=1.1;slots.forEach((q,n)=>{q.dev=null;q.ready=false;joined[n]=false})};
  function drawHome(){
    const t=UI.menuT;SHOP.hits=[];
    drawDuels(t);homeLogo(t);
    MODES.forEach((m,i)=>{const e=back((t-1.1-i*.12)/.55,1.5);if(t<1.1+i*.12)return;const on=STORY.pick==i,x=W/2+(i?1:-1)*268,y=526,CW=510,CH=110;/* the logo, the fights, these two, the key hints and Play online (net.js) each have their own strip of the screen */
      const lift=spr("hl"+i,on?-3:0),sc=spr("hs"+i,on?1.02:.97);
      g.save();g.translate(x,y+(1-e)*420+lift);g.rotate((1-e)*(i?.25:-.25));g.scale(sc,sc);g.globalAlpha=on?1:.84;
      if(on)glow(0,0,280,i?"#ff6a3a":"#b57cff",.32+.1*Math.sin(UI.rt*3));
      nine("panel",-CW/2,-CH/2,CW,CH,2);
      g.save();g.beginPath();g.rect(-CW/2+14,-CH/2+14,CW-28,CH-28);g.clip();
      const px=-CW/2+84;if(i==0){glow(px,4,70,"#d9b8ff",.32);const A=wearAn(2,0),s=A&&A.idle;if(s)sprite(s,px+6,36,0,1,Math.floor(UI.rt*13)%s.n,1.3);else sprite(catSh(2,0),px,36,0,1,0,1.3)}
      else{glow(px,4,80,"#ff6a3a",.32);icon("oni",px,1,78,Math.sin(UI.rt*2)*.08)}
      g.restore();
      txt(m.n,-CW/2+150,1,36,on?"#fff6da":"#e8d6c0","left");txt(i==0&&svGet()?"Saved at: "+REST[svGet().at].n:m.sub,-CW/2+150,30,16.5,on?"#ffd98a":"#b8a694","left");
      g.restore();if(STORY.sub==null&&STORY.dsub==null&&STORY.chap==null)inBox(x-CW/2,y-CH/2,CW,CH,()=>choose(i,firstOn()))});
    if(STORY.chap!=null)chPage(STORY.sub==null&&STORY.dsub==null,n=>{if(UI.rt-STORY.chapAt<.25)return;STORY.chap=n;choose(0,firstOn())});
    if(STORY.dsub!=null){const e=back(clamp((UI.rt-STORY.subAt)/.3,0,1),1.2);g.fillStyle="rgba(8,4,14,.72)";g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(.8+.2*e,.8+.2*e);nine("panel",-470,-140,940,290,2);txt("Choose your difficulty",0,-84,30,"#d9b8ff");
      MODES3.forEach((b,n)=>{const on=STORY.dsub==n,x=(n-1)*296,s=spr("ds"+n,on?1.05:.96);g.save();g.translate(x,8);g.scale(s,s);g.globalAlpha=on?1:.62;nine("btn",-138,-44,276,88,2);txt(b.n,0,10,28,on?"#fff6da":"#e8d6c0");g.restore();if(e>.8)inBox(W/2+x-138,H/2-36,276,88,()=>dPick(n,firstOn()))});
      txt(MODES3[STORY.dsub].sub,0,92,20,"#ffd98a");txt("You can change it later in the pause menu.",0,122,15,"#a08e7c");g.restore();if(TOUCH.on)inBox(0,0,W,H/2-150,()=>{STORY.dsub=null})}
    else if(STORY.sub!=null){const e=back(clamp((UI.rt-STORY.subAt)/.3,0,1),1.2);g.fillStyle="rgba(8,4,14,.72)";g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(.8+.2*e,.8+.2*e);const L=subL();const PW=L.length>2?960:660;nine("panel",-PW/2,-130,PW,260,2);txt("Chapter "+ORD[STORY.chap||0],0,-78,30,"#d9b8ff");
      L.forEach((b,n)=>{const on=STORY.sub==n,x=(n-(L.length-1)/2)*(L.length>2?300:310),s=spr("sb"+n,on?1.05:.97);g.save();g.translate(x,14);g.scale(s,s);g.globalAlpha=on?1:.65;nine("btn",-138,-46,276,92,2);txt(b[0],0,-2,25,on?"#fff6da":"#e8d6c0");txt(b[1],0,26,15,on?"#ffd98a":"#a08e7c");g.restore();if(e>.8)inBox(W/2+x-138,H/2-32,276,92,()=>subPick(n,firstOn()))});
      g.restore();if(TOUCH.on)inBox(0,0,W,H/2-140,()=>{STORY.sub=null})}
    if(t>1.6){const u=out3((t-1.6)/.4);g.save();g.globalAlpha=u;
      hintRow(STORY.wait?"Lighting the lanterns...":STORY.sub!=null||STORY.dsub!=null?(TOUCH.on?"Tap one, or tap above to go back":pads().length?"[Stick]  Choose      "+pb("ok")+"  Confirm":"[A] [D]  Choose      [E] [Enter]  Confirm      [Esc]  Back"):STORY.chap!=null?(TOUCH.on?"Tap a chapter, or tap above to go back":pads().length?"[Stick]  Choose      "+pb("ok")+"  Open      "+pb("bk")+"  Back":"[A] [D]  Choose      [E] [Enter]  Open      [Esc]  Back"):TOUCH.on?"Tap a mode to begin":pads().length?"[Stick]  Choose      "+pb("ok")+"  Confirm":"[A] [D]  Choose      [E] [Enter]  Confirm",W/2,TOUCH.on?634:618,22);g.restore()}}
}
