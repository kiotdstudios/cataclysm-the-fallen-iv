"use strict";
/* CHAPTER THREE ON THE PAGE OF CHAPTERS (2027-01-02). Opens once Chapter Two is done.
   Continue: the great bridge of Heaven's Divide, or the throne hall once he has been inside. Start: the first rope bridge of Skybreak Canyon. Fight Storm Oracle: the hall with both Marshals beaten.
   Starting over or fighting the Oracle again never takes back the chapter's COMPLETE (SAVE.chap) or a heart he has won. */
const C3F=/^(ch3|tstone|orin|thin|clear|hdseen|met_(oracle|marshal|tmaw|ffang))/,c3Packs=()=>new Set([...(PACKS.divide||[]),...(PACKS.throne||[])].map(p=>p.id));
const c3Load=()=>{c2Load();hdLoad();thLoad();cnLoad();orLoad();rsLoad()},c3Ready=()=>{c3Load();const ok=i=>!!(i&&i.complete&&i.naturalWidth);return c2Ready()&&ok(STORY.img.divide)&&ok(STORY.img.throne)};
/* where Continue puts him, for the menu too */
const c3At=F=>F.thin?["throne",[688,1716],"The throne hall"]:F.hdseen?["divide",[3200,4240],"The great bridge"]:null;
function chapterThree(dev,go="on"){const s=svGet(),old=s&&s.flags.ch2?s.flags:{};if(!chapterTwo(dev,"on"))return false;const F=STORY.flags,k=cats[0],P=c3Packs();
  /* whoever comes straight here has done the first two */
  Object.assign(F,{timber:1,nest:1,tfvil:1,tfgone:1,tflog:1,tflog2:1,tflog3:1,tfat:"leaf",wstone:2,ch2:1,amb_boss:1,heart_redhound:1});for(const p of PACKS.timber)if(!P.has(p.id))F["amb_"+p.id]=1;
  if(go!="on"||!old.ch2)for(const f in F)if(C3F.test(f)||f.startsWith("amb_")&&P.has(f.slice(4)))delete F[f];
  if(go=="boss"){Object.assign(F,{hdseen:1,thin:1});for(const p of PACKS.throne)if(p.id!="oracle")F["amb_"+p.id]=1}
  HVN.clear=null;const o=STREAM.atlas.timber,A=c3At(F)||["timber",[11270-o.x,-40-o.y],CN.name];stRoom(A[0],A[1]);k.fx=0;k.fy=-1;k.mhp=storyMax(s&&s.flags.ch2?s:null,F);k.hp=k.mhp;k.inv=2.5;STORY.cam.x=k.x;STORY.cam.y=k.y-30;STORY.place={n:A[2],t:0};STORY.hold=true;SV.last="";return true}
/* what it offers: [words, small words, what it does] */
function c3Sub(s){const L=[],on=s&&s.flags.ch2,A=on&&c3At(s.flags);if(A)L.push(["Continue",A[2],"c3on"]);L.push([A?"Start Over":"Start Chapter Three",on||!s?"From the rope bridges":"Skips ahead in your save","c3new"]);
  if(on&&s.flags.amb_oracle||SAVE.chap>2)L.push(["Fight Storm Oracle","Straight to the last battle","c3boss"]);return L}
