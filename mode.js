"use strict";
/* STORY DIFFICULTY. Picked with a new story, changed any time in the pause panel, kept in the save.
   hp foes' health, w how long they wind up, par how early a parry may be swung, see how far they notice, food whether a lost fight leaves food, red hearts a red blow costs, dmg how much of a big hitter's extra damage counts (enemy_stats.js). */
const MODES3=[{n:"Story",sub:"Easier fights, longer warnings",hp:.75,w:1.22,par:.42,see:.85,food:1,red:1,dmg:.5},{n:"Warrior",sub:"The way it's meant to be played",hp:1,w:1,par:.3,see:1,food:1,red:1,dmg:1},{n:"Legend",sub:"Fast, tough, and red hits take two hearts",hp:1.2,w:.84,par:.2,see:1.2,food:0,red:2,dmg:1}];
const DM={i:(()=>{try{const v=localStorage.getItem("kc_mode");return v==null?1:clamp(+v|0,0,2)}catch(e){return 1}})(),pad:0};
const dm=()=>MODES3[DM.i];
function dmSet(i){const o=dm();DM.i=(i+3)%3;try{localStorage.setItem("kc_mode",DM.i)}catch(e){}tone(420+DM.i*180,.08,"triangle",.05,80);
  /* dogs already standing on the map take on the new health */
  if(STORY.on)for(const d of dogs)if(d.gm&&!d.dead&&d.type!=="witch"){const p=d.hp/d.max;d.max=Math.max(1,Math.round(d.max/o.hp*dm().hp));d.hp=Math.max(1,d.max*p)}}
drawPause=(f=>()=>{f();if(!STORY.on)return;pauseLine("mode",pads().length?pb("l"):TOUCH.on?"":"[N]","Difficulty",dm().n);
  const p=(typeof COOP!=="undefined"&&COOP.active()?COOP.primaryPads():pads()).some(p=>p.buttons[6]&&p.buttons[6].pressed);if(p&&!DM.pad)dmSet(DM.i+1);DM.pad=p})(drawPause);
addEventListener("keydown",e=>{if(e.code=="KeyN"&&!e.repeat&&paused&&state=="play"&&STORY.on)dmSet(DM.i+1)});

