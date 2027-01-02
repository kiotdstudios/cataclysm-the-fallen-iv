"use strict";
/* PLAYTIME. Tells KIOTD's own server how long the game is really played and how far people get: seconds in Story and Swarm, room, chapter, wave, score,
   and keyboard, controller or touch. No names, no cookies: a player is a random number kept in this browser.
   A second counts only in a running game (not menus, pause, a hidden tab, or 90 s without touching anything). Every report carries the totals of this visit so far, so a lost one costs nothing.
   If the server is off the game never notices. Runs only on the public page: not in the editor, ?try, ?playground, ?opening, ?noplaytime or a copy on another address.
   ?mine once marks this browser as the maker's own, so its time is kept apart. */
(()=>{const q=/[?&](try|playground|opening|noplaytime)\b/;
if(location.hostname!="kiotdstudios.github.io"||q.test(location.search)||window.STORY_BOOT||window.EDITOR||navigator.webdriver)return;
const URL_="https://listen.keepitonthediel.com/game/beat",rid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,"0")).join("");
let player="",mine=false;try{player=localStorage.getItem("kc_player")||"";if(!/^[a-f0-9]{24}$/.test(player))localStorage.setItem("kc_player",player=rid());if(/[?&]mine\b/.test(location.search))localStorage.setItem("kc_mine","1");mine=localStorage.getItem("kc_mine")=="1"}catch(e){player=player||rid()}
let V,touched=performance.now(),last=performance.now(),sentAt=0,sent="",was="menu";
const fresh=()=>V={sid:rid(),at:Date.now(),on:Date.now(),story:0,swarm:0,online:false,cats:0,chapter:0,room:"",wave:0,score:0,kills:0,input:""};fresh();
const touch=how=>{touched=performance.now();V.input=how};
for(const[e,h]of[["keydown","keys"],["pointerdown"],["pointermove"]])addEventListener(e,x=>{if(x.isTrusted)touch(h||(x.pointerType=="touch"?"touch":"keys"))},{capture:true,passive:true});
const padUsed=()=>pads().some(p=>p.buttons.some(b=>b.pressed)||p.axes.slice(0,4).some(a=>Math.abs(a)>.35));
const top=(k,v)=>{v=Math.floor(+v||0);if(v>V[k])V[k]=v};
function look(){const now=performance.now(),dt=Math.min(2,(now-last)/1000);last=now;if(!document.hidden&&padUsed())touch("pad");
  if(state=="play"&&!paused&&!document.hidden&&now-touched<9e4){
    if(Date.now()-V.on>18e5&&V.story+V.swarm>0){const i=V.input;fresh();V.input=i}/* back after half an hour: a new visit */
    V.on=Date.now();V[STORY.on?"story":"swarm"]+=dt;if(NET.role)V.online=true;top("cats",cats.length);
    if(STORY.on){V.room=STORY.room||V.room;top("chapter",STORY.flags.ch3?3:STORY.flags.ch2?2:STORY.flags.ch1?1:0)}}
  if(!STORY.on&&state!="menu"){top("wave",wave);top("score",score);top("kills",kills)}
  const end=state!=was&&was=="play";was=state;if(end||now-sentAt>3e4)send()}
function send(){const b={story:Math.round(V.story),swarm:Math.round(V.swarm),online:V.online,cats:V.cats,chapter:V.chapter,room:V.room,wave:V.wave,score:V.score,kills:V.kills,input:V.input},k=V.sid+JSON.stringify(b);if(k==sent)return;
  sent=k;sentAt=performance.now();try{fetch(URL_,{method:"POST",keepalive:true,credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"text/plain"},body:JSON.stringify({sid:V.sid,player,mine,age:Math.round((Date.now()-V.at)/1000),...b})}).then(r=>{if(!r.ok&&r.status!=400)sent=""},()=>{sent=""})}catch(e){}}
const safe=f=>()=>{try{f()}catch(e){}};
setInterval(safe(look),500);setTimeout(safe(send),4000);addEventListener("pagehide",safe(()=>{look();send()}));document.addEventListener("visibilitychange",safe(()=>{if(document.hidden)send()}));
window.PLAYTIME=()=>({...V})})();
