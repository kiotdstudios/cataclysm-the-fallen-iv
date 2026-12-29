"use strict";
/* THE MAP FILE. maps.js holds everything that has been placed in the story: enemies, scenery, pickups and where the villagers stand. It is written by the map editor (editor/), so change it there.
   This file turns it into what the game uses. If maps.js is missing or damaged the story still runs, with the four shard dogs in their usual places.
   rooms[room]: enemies {g pack name, t type, x, y, look [dx,dy] or to [x,y] for one who walks there and back, easy 1 for a weaker one}; things {id, k kind in KIT, x, y}; people {villager: [dx,dy]}. away: villagers sent off. */
const MK={trying:/[?&]try=/.test(location.search),data:null};
{let d=window.MAPS;if(MK.trying)try{d=JSON.parse(localStorage.kcMapTry)||d}catch(e){}
MK.fix=d=>{d=d&&typeof d=="object"?d:{};const rooms=d.rooms||{};d={away:Array.isArray(d.away)?d.away:[],rooms:{}};/* always in the same order, so two maps can be compared as text */for(const r of["stair","village","shrine","shelter","home"]){const q=rooms[r]||{};d.rooms[r]={enemies:(q.enemies||[]).filter(e=>e&&isFinite(e.x)&&isFinite(e.y)&&e.t),things:(q.things||[]).filter(o=>o&&o.k&&isFinite(o.x)&&isFinite(o.y)),people:q.people||{}};
  /* the first Iron Maw only stood there; one placed back then is the real one now */
  for(const o of d.rooms[r].things.filter(o=>o.k=="maw"))d.rooms[r].enemies.push({g:"m"+(o.id||r),t:"maw",x:o.x,y:o.y,look:[-1,.3]});d.rooms[r].things=d.rooms[r].things.filter(o=>o.k!="maw")}
  /* the story cannot be finished without its four shard dogs */
  for(const[g,x,y,look]of[["e1",955,480,[-1,.2]],["e2",380,1025,[1,.1]],["e3",1835,625,[-.6,1]],["e4",2000,315,[-1,.3]]])if(!d.rooms.stair.enemies.some(e=>e.g==g))d.rooms.stair.enemies.push({g,t:"poodle",x,y,look});return d};
MK.data=MK.fix(d)}
/* the lesson dog leaves once the clearing is won, and the first packs know where Shadow wakes if he falls to them */
const PACKRULE={scout:{when:F=>!F.amb_clearing,back:[250,430]},clearing:{back:[420,640]},e1:{back:[420,640]},e2:{back:[930,1040]},e3:{back:[1500,455]},bank:{back:[960,446]},low:{back:[930,1040]},bowl:{back:[1330,1030]},e4:{back:[1780,860]}};
/* a weaker one has half the health and less guard; an easy ronin also only knows single cuts and one dash */
const EASY={ronin:{mini:1,hp:9,gd:2},breaker:{hp:9,gd:2.5},poodle:{hp:14,gd:2},dog:{hp:3,gd:1},pup:{hp:1,gd:.5},ghost:{hp:3,gd:.5},brute:{hp:7,gd:2},boss:{hp:30,gd:4},maw:{hp:30,gd:3}};
MK.packs=()=>{const P={};for(const r in MK.data.rooms){const L=P[r]=[];for(const e of MK.data.rooms[r].enemies){let p=L.find(q=>q.id==e.g);if(!p)L.push(p=Object.assign({id:e.g,foes:[]},r=="stair"?PACKRULE[e.g]:null));
  p.foes.push(Object.assign({t:e.t,x:e.x,y:e.y,look:e.look||[1,.3]},e.easy?EASY[e.t]:null,e.to?{path:[[e.x,e.y],e.to]}:null,e.g=="scout"&&r=="stair"?{les:1}:null))}}return P};
