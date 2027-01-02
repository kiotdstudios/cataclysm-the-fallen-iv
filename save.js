"use strict";
/* STORY SAVE. Progress is written to this browser (SAVE.story, next to the coins) a moment after anything changes, never in the middle of a fight.
   `at` is where Continue puts Shadow: "village", "road" (top of the stairs) or a Purification Bowl. The bowl is also where he comes back when he goes down.
   A new bowl needs one line in REST. The ?opening test links neither read nor write the save. */
const REST={village:{room:"village",p:[686,480],n:"Shrine of Bastet"},road:{room:"stair",p:[450,172],n:"Frostfall Peak"},bowl:{room:"stair",p:[1778,925],n:"The Purification Bowl"},pass:{room:"pass",p:[130,430],n:"The Iron Gate"}};
const SV={t:0,last:"",say:0,off:/[?&](opening|try)\b/.test(location.search)||!!window.STORY_BOOT};
const svGet=()=>{const s=SAVE.story;if(SV.off||!s||s.v!==1||!REST[s.at]||!s.flags||typeof s.flags!=="object")return null;return REST[s.at].room==="timber"?Object.assign({},s,{at:"leaf",flags:Object.assign({},s.flags,{tfat:"leaf"})}):s};
const svAt=()=>{const F=STORY.flags;return STORY.room=="timber"||STORY.room=="divide"||STORY.room=="throne"||STORY.room=="falls"&&(F.timber||F.ch1)?"leaf":STORY.room=="pass"?"pass":STORY.room=="village"?"village":F.bowl?"bowl":F.stair?"road":"village"};
function svWrite(quiet){if(SV.off||!STORY.on||!STORY.flags.woke||!cats[0])return;const k=cats[0],at=svAt(),s={v:1,at,flags:Object.assign({},STORY.flags),lv:k.lv,mhp:k.mhp,hp:Math.max(1,k.hp),been:[...STORY.been],seen:[...STORY.seen]},j=JSON.stringify(s);if(j==SV.last)return;
  const step=!SAVE.story||SAVE.story.at!=at||Object.keys(s.flags).length!=Object.keys(SAVE.story.flags||{}).length;SV.last=j;SAVE.story=s;keep(true);if(step&&!quiet)SV.say=2.2}
update=(f=>dt=>{f(dt);if(!STORY.on||state!="play")return;SV.say=Math.max(0,SV.say-dt);SV.t-=dt;if(SV.t>0||AMBUSH||STORY.talk||STORY.fadeTo||STORY.card||STORY.mode!="play"||cats[0].down)return;SV.t=.5;svWrite()})(update);
endStory=(f=>()=>{const k=cats[0];if(k&&!AMBUSH&&!k.down&&STORY.mode!="intro"&&STORY.mode!="wake")svWrite(true);f()})(endStory);
startStory=(f=>w=>{SV.last="";SV.say=0;return f(w)})(startStory);
/* pick the story up where it was left */
function continueStory(want){const s=svGet();if(!s)return startStory(want);if(REST[s.at].room=="timber")return chapterTwo(want);if(!startStory(want))return false;const R=REST[s.at],k=cats[0],e=STORY.elder;
  Object.assign(STORY.flags,s.flags);STORY.been=new Set(s.been||[]);STORY.seen=new Set(s.seen||[]);STORY.mode="play";STORY.talk=null;STORY.look=null;STORY.fade=1;STORY.fadeTo=null;STORY.hold=true;Object.assign(e,{ghost:0,go:true,there:true,x:764,y:424,sh:"elder",fl:-1});
  stRoom(R.room,R.p);k.lv=STORY.flags.whole?3:0;k.mhp=storyMax(s);k.hp=s.at=="bowl"?k.mhp:clamp(s.hp||1,1,k.mhp);k.fx=.2;k.fy=1;k.inv=1.5;STORY.place={n:R.n,t:0};SV.last=JSON.stringify(s);SV.wake=.9;return true}
/* the screen opens from black */
update=(f=>dt=>{f(dt);if(SV.wake>0&&STORY.on&&!STORY.fadeTo){SV.wake=Math.max(0,SV.wake-dt);STORY.fade=SV.wake/.9}})(update);
/* where he wakes after going down: the last bowl he drank from, or just outside the fight if he has not found one yet */
/* at the Iron Gate: a few steps short of the yard, so nobody has to walk the whole pass again */
const svBack=()=>typeof cnBack!="undefined"&&cnBack()||(STORY.room=="falls"?[960,540]:STORY.room=="divide"?[3200,4240]:STORY.room=="throne"?[688,1716]:STORY.room=="timber"?TF.bowlSpawn():STORY.room=="pass"?(cats[0].x-SX>1500?[1700,430]:[130,430]):STORY.flags.bowl?REST.bowl.p:AMB.from);
drawHUD=(f=>()=>{f();if(!STORY.on||SV.say<=0||STORY.card||STORY.talk)return;const e=clamp(SV.say*3,0,1)*clamp((2.2-SV.say)*5,0,1),x=TOUCH.on?W/2:W-34,y=TOUCH.on?H-40:H-34;g.save();g.globalAlpha=e;const al=TOUCH.on?"center":"right";txt("Progress saved",x,y,19,"#ffe2a8",al);const w=g.measureText("Progress saved").width;icon("lantern",x-(TOUCH.on?w/2:w)-20,y-8,30+Math.sin(UI.rt*8)*2);g.restore()})(drawHUD);
