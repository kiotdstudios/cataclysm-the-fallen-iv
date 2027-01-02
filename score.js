"use strict";
/* Original adaptive Cataclysm score. Uses the project's existing WebAudio instruments:
   independent melodic, harmonic and rhythmic identities, with a one-shot victory cue.
   All pitches below are semitone offsets from the cue's tonic, not shared tune variations. */
const scoreCue=(name,bpm,key,lead,roots,melody,beat,opts={})=>({name,bpm,key,lead,roots,melody:melody.map(pat),beat:pat(beat),...opts});
const SCORE_CUES={
 village:scoreCue("Lanterns of Bastet",72,62,"koto",[0,-3,-5,-2,0,-3,-5,0],[
 "0 . . . 3 . 7 . . . 10 . 7 . . .","5 . . . 3 . . . 0 . . . 2 . . .",
 "7 . . . 10 . 12 . . . 10 . 5 . . .","3 . . . 2 . . . 0 . . . . . . ."],"1 . . . . . . . . . . . . . . .",{warm:1}),
 shrine:scoreCue("Prayer to Bastet",58,57,"bell",[0,5,3,0],[
 "12 . . . . . . . 7 . . . . . . .","14 . . . . . . . 10 . . . . . . .","15 . . . 14 . . . 10 . . . . . . .","7 . . . . . . . 12 . . . . . . ."],". . . . . . . . . . . . . . . ."),
 shelter:scoreCue("A Place to Rest",67,60,"koto",[0,-3,-5,0],[
 "7 . . . 4 . . . 2 . . . 0 . . .","4 . . . 7 . . . 9 . . . . . . .","5 . . . 4 . . . 2 . . . 7 . . .","4 . . . 2 . . . 0 . . . . . . ."],". . . . . . . . . . . . . . . .",{warm:1}),
 home:scoreCue("What Remains",64,65,"flute",[0,-2,-5,-3],[
 "0 . . . . . 3 . 7 . . . . . . .","5 . . . . . 3 . 2 . . . . . . .","7 . . . 10 . . . 8 . . . . . . .","3 . . . 2 . . . 0 . . . . . . ."],". . . . . . . . . . . . . . . ."),
 stair:scoreCue("Frostfall Ascent",83,59,"flute",[0,3,-2,-5,0,-2,3,-5],[
 "12 . . . . . 11 . 7 . . . 2 . . .","3 . . . 7 . . . 14 . . . 11 . . .","12 . . 14 . . 15 . . . 14 . 7 . . .","2 . . . 6 . . . 7 . . . . . . ."],"1 . . . . . . . . . . . . . . .",{air:1}),
 pass:scoreCue("Heaven's Divide",92,55,"sham",[0,1,0,-5,0,3,1,-2],[
 "0 . 7 . . 8 . . 7 . . 3 . . 1 .","1 . . 6 . . 8 . . 6 . . 1 . . .","0 . 7 . 12 . . . 10 . . 8 . 7 . .","5 . . 3 . . 1 . 0 . . . . . . ."],"1 . . . . . . 0.4 . . . . . . . .",{dark:1}),
 timber:scoreCue("Whispers of Timberfall",78,64,"flute",[0,-4,5,3,0,5,-2,-4],[
 "7 . . 9 . . 12 . . . 11 . 7 . . .","4 . . . 7 . 9 . . . 4 . 2 . . .","5 . . 9 . . 14 . . . 12 . 9 . . .","7 . . . 4 . . . 2 . . . . . . ."],"0.5 . . . . . . . . . 0.4 . . . . .",{warm:1,wood:1}),
 maw:scoreCue("Iron Maw — Teeth of the Mountain",112,43,"sham",[0,1,0,6,0,1,3,6],[
 "0 . 0 1 . 0 . 6 . 0 . 1 . 6 . .","0 . . 7 . 6 . 1 . 0 . . 6 . 7 .","12 . 6 . 1 . 0 . . 1 . 6 . 0 . .","6 . 6 7 . 6 . 3 . 1 . 0 . 1 . ."],"1 . . 0.7 . . 0.8 . 1 . . . 0.9 . 0.6 .",{boss:1,dark:1}),
 redhound:scoreCue("Red Hound — Blood Among the Leaves",146,50,"sham",[0,-3,1,6,0,6,-3,1],[
 "12 . 9 7 . 8 7 . 3 . 7 8 . 12 13 .","12 10 . 8 7 . 5 . 3 1 . 0 . 1 3 .","13 . 12 8 . 7 8 . 15 . 13 12 . 8 7 .","6 7 . 8 10 . 12 . 13 12 . 8 . 7 1 ."],"1 . 0.5 . . 0.8 . 0.6 1 . 0.5 . . 0.8 0.5 .",{boss:1,fast:1}),
 oracle:scoreCue("Storm Oracle — What the Light Has Seen",138,47,"bell",[0,-4,3,-2,0,-4,5,7],[
 "12 . 7 . 15 . 14 . 12 . 7 . 10 . 8 .","8 . 12 . 15 . 12 . 20 . 19 . 15 . 12 .","15 . 14 . 10 . 7 . 15 . 19 . 17 . 15 .","14 . . 10 . . 17 . 14 . . 10 . 11 . 12"],"1 . . 0.6 . . 1 . . 0.6 . . 0.9 . 0.6 .",{boss:1,fast:1}),
 boss:scoreCue("Oni Warlord — Crimson Throne",126,48,"sham",[0,3,1,-5,0,3,6,-5],[
 "0 . 3 . 7 . 3 . 0 . 1 . 3 . 7 .","6 . 3 . 1 . 3 . 6 . 7 . 10 . 7 .","12 . . 10 . 7 . 6 . 3 . 1 . 0 . .","7 . 8 . 7 . 3 . 1 . 0 . 1 . 3 ."],"1 . . . 0.8 . . . 1 . . 0.6 . . 0.9 .",{boss:1}),
 poodle:scoreCue("The Marionette's Waltz",132,53,"bell",[0,-1,3,6,0,-1,6,3],[
 "12 . 15 . 13 . 7 . 10 . 6 . 3 . . .","11 . 14 . 12 . 6 . 9 . 5 . 2 . . .","15 . 18 . 16 . 10 . 13 . 9 . 6 . . .","6 . 9 . 13 . 12 . 7 . 3 . 1 . . ."],"1 . . . . . 0.7 . . . . . 0.8 . . .",{boss:1,wood:1}),
};
/* Each boss resolves differently; the cue is intentionally finite, never a loop. */
const SCORE_WINS={
 maw:scoreCue("The Mountain Stands Silent",100,55,"sham",[0,5,0],["0 . . . 7 . . . 12 . . . 14 . . .","15 . . . 14 . . . 12 . . . 7 . . .","12 . . . . . . . . . . . . . . ."],"1 . . . . . . . 0.7 . . . . . . .",{win:1}),
 redhound:scoreCue("Dawn in Timberfall",108,62,"flute",[0,5,0],["0 . 4 . 7 . . . 12 . 11 . 9 . . .","7 . . . 9 . . . 12 . . . 16 . . .","14 . 12 . . . . . . . . . . . . ."],"1 . . . . . 0.6 . 0.8 . . . . . . .",{win:1}),
 oracle:scoreCue("He Did Not See It",96,59,"bell",[0,5,0],["0 . . . 7 . . . 12 . 14 . 16 . . .","17 . . . 16 . . . 12 . . . 9 . . .","12 . . . . . . . . . . . . . . ."],"1 . . . . . . . 0.6 . . . . . . .",{win:1}),
 boss:scoreCue("Warlord Fallen",116,60,"sham",[0,5,0],["0 . . 4 . . 7 . 12 . . . 7 . . .","9 . . . 12 . . . 16 . . . 19 . . .","12 . . . . . . . . . . . . . . ."],"1 . . . 0.6 . . . 1 . . . . . . .",{win:1}),
 poodle:scoreCue("Strings Severed",104,65,"bell",[0,5,0],["7 . . . 4 . . . 0 . . . 7 . . .","9 . 12 . . . 14 . . . 16 . . . . .","12 . . . . . . . . . . . . . . ."],"1 . . . . . . . 0.6 . . . . . . . .",{win:1})
};
const SCORE={active:null,step:0,at:0,win:null,seen:new WeakSet(),heat:0,last:0};
const scoreBoss=d=>!!d&&Object.hasOwn(SCORE_WINS,d.type);
function scoreTarget(){if(state!=="play")return "legacy";if(SCORE.win)return "win:"+SCORE.win.type;
  const boss=dogs.find(d=>scoreBoss(d)&&!d.dead&&!d.nap&&!d.spawn);
  if(boss)return boss.type;return STORY.on?(Object.hasOwn(SCORE_CUES,STORY.room)?STORY.room:"village"):"legacy";
}
function scoreVictory(d){if(!scoreBoss(d)||SCORE.seen.has(d))return;SCORE.seen.add(d);
  if(!MU.vol||!AC||AC.state!=="running"||state!=="play")return;
  SCORE.win={type:d.type,until:0}; // set exact end time when the first note is scheduled
}
function scoreReset(){SCORE.win=null;SCORE.seen=new WeakSet();SCORE.active=null;SCORE.at=0}
dropCoins=(f=>(d,by)=>{f(d,by);scoreVictory(d)})(dropCoins);
newGame=(f=>(...a)=>{scoreReset();return f(...a)})(newGame);
startStory=(f=>(...a)=>{scoreReset();return f(...a)})(startStory);
endStory=(f=>(...a)=>{scoreReset();return f(...a)})(endStory);
const scoreHz=(key,n)=>440*Math.pow(2,(key+n-69)/12);
function scoreStep(C,t,n,sp,heat){
  const i=n%16,bar=Math.floor(n/16),root=C.roots[bar%C.roots.length],m=C.melody[bar%C.melody.length][i],B=MU.b,hz=p=>scoreHz(C.key,p),boss=!!C.boss,win=!!C.win,combat=boss?1:heat,final=win&&bar===C.melody.length-1;
  if(i===0){const len=sp*(final?15:15.4),r=root-12;hold(t,hz(r),len,boss?.085:.048,"triangle",700);hold(t,hz(r+7),len,boss?.035:.027,"triangle",950);
    if(!boss){const third=C.warm||win?4:3;hold(t,hz(r+12+third),len,.019,"sine",1200);if(win)hold(t,hz(r+19),len,.035,"triangle",1800)}
    if(boss)hold(t,hz(r-12),sp*7,.035,"sawtooth",420)}
  if(m!=null){const p=hz(m),accent=i%4===0?1:.76;
    if(C.lead==="flute"){hold(t,p,sp*(C.air?4.6:2.8),.105*accent,"triangle",2800,1);hold(t,p*2,sp*2,.016*accent,"sine",4000,1)}
    else if(C.lead==="bell"){hold(t,p,sp*5,.07*accent,"sine",3500);hold(t,p*2.01,sp*2,.025*accent,"sine",4800);play(B.koto,t,.055*accent,p/D4,.3)}
    else play(B[C.lead],t,(boss?.25:.17)*accent,p/D4,.32,i%2?.22:-.2);
    if(win||boss&&i%4===0)play(B.koto,t,win?.15:.1,p/(2*D4),.28);
  }
  // Distinct backing textures; ordinary fights add percussion without replacing the regional melody.
  if(!final&&!win&&(!boss&&[2,6,10,14].includes(i)||boss&&i%2===0)){
    const arp=[0,7,12,3][Math.floor(i/4)];play(B.koto,t,(boss?.12:.065)+combat*.045,hz(root+arp)/D4,.23,i%4?.32:-.32);
  }
  const beat=C.beat[i];if(beat!=null&&!final)play(B.taiko,t,beat*(boss?.32:win?.25:.055+combat*.23),C.dark?.78:C.fast?1.12:1,.08);
  if(!win&&combat>.05){if(i===4||i===12)play(B.rim,t,.12*combat,C.fast?1.18:1,.1,.2);
    if(C.fast||i%2===0)play(B.shake,t,(i%4===0?.1:.047)*combat,1,0,-.3);
    if((boss||combat>.65)&&[0,3,6,8,11,14].includes(i))hold(t,hz(root-12+(i===14?7:0)),sp*1.6,.075*combat,"sawtooth",boss?850:460);
    if(C.wood&&[3,9,15].includes(i))play(B.rim,t,.11*combat,1.6,.12,-.2)}
  if(win&&final&&i===0){play(B.taiko,t,.25,.9,.24);hold(t,hz(12),sp*14,.085,"triangle",2600,1);hold(t,hz(19),sp*13,.044,"triangle",2400)}
}
function scoreSwitch(id,t){const old=MU.bus;if(old){old.gain.cancelScheduledValues(t);old.gain.setValueAtTime(old.gain.value,t);old.gain.linearRampToValueAtTime(0,t+.32);setTimeout(()=>old.disconnect(),1200)}
  MU.bus=AC.createGain();MU.bus.gain.value=0;MU.bus.connect(MU.f);MU.bus.gain.setValueAtTime(0,t);MU.bus.gain.linearRampToValueAtTime(1,t+.22);
  SCORE.active=id;SCORE.step=0;SCORE.at=t+.035;MU.step=0;MU.at=SCORE.at;MU.heat=0;MU.L.fill(0);
  if(id.startsWith("win:")){const c=SCORE_WINS[id.slice(4)];SCORE.win.until=SCORE.at+c.melody.length*16*60/c.bpm/4}
}
muTick=()=>{
  if(!AC||AC.state!=="running")return;if(!MU.on){if(!MU.vol)return;muBuild()}
  const t=AC.currentTime,now=performance.now(),dt=Math.min(.3,(now-SCORE.last)/1000||.05);SCORE.last=now;
  if(state!=="play"||SCORE.win?.until&&t>=SCORE.win.until)SCORE.win=null;
  const id=scoreTarget(),C=id.startsWith("win:")?SCORE_WINS[id.slice(4)]:SCORE_CUES[id];
  if(MU.vol&&id!==SCORE.active)scoreSwitch(id,t);
  MU.boss=!!C?.boss;const H=Math.max(muHeat(),MU.boss?3:0);
  MU.heat=H>MU.heat?H:Math.max(H,MU.heat-dt*.42);for(let i=1;i<6;i++){const w=clamp(MU.heat-i+1,0,1);MU.L[i]+=(w-MU.L[i])*(1-Math.exp(-dt*(w>MU.L[i]?5:2.2)))}
  const slowed=chrono>0&&state==="play",quiet=document.hidden&&!NET.role?0:paused?.4:state==="over"?.5:(STORY.on&&STORY.talk&&!SCORE.win)?.6:1;
  MU.g.gain.setTargetAtTime(MUV[MU.vol]*quiet,t,.18);MU.f.frequency.setTargetAtTime(paused?650:slowed?520:state==="over"?1100:9500,t,slowed?.05:.25);
  if(!MU.vol){SCORE.active=null;SCORE.win=null;return}
  if(SCORE.at<t-.2)SCORE.at=t+.06;
  if(C){const sp=60/C.bpm/4,heat=clamp(MU.heat/3,0,1);while(SCORE.at<t+.18&&(!C.win||SCORE.step<C.melody.length*16)){scoreStep(C,SCORE.at,SCORE.step++,sp,heat);SCORE.at+=sp}}
  else{while(SCORE.at<t+.18){if(SCORE.step%16===0)MU.bpm=state!=="play"?84:104+Math.min(10,MU.heat*2);const sp=60/(MU.bpm||84)/4;muStep(SCORE.at+(SCORE.step%2?sp*.06:0),SCORE.step,sp);SCORE.at+=sp;SCORE.step++}}
};
