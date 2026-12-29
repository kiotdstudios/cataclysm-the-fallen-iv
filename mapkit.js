"use strict";
/* THE MAP FILE. maps.js holds everything that has been placed in the story: enemies, scenery, pickups and where the villagers stand. It is written by the map editor (editor/), so change it there.
   This file turns it into what the game uses. If maps.js is missing or damaged the story still runs, with the four shard dogs in their usual places.
   rooms[room]: enemies {g pack name, t type, x, y, look [dx,dy] or to [x,y] for one who walks there and back, easy 1 for a weaker one}; things {id, k kind in KIT, x, y}; people {villager: [dx,dy]}. away: villagers sent off. */
const MK={trying:/[?&]try=/.test(location.search),data:null};
{let d=window.MAPS;if(MK.trying)try{d=JSON.parse(localStorage.kcMapTry)||d}catch(e){}
MK.fix=d=>{d=d&&typeof d=="object"?d:{};const rooms=d.rooms||{};d={away:Array.isArray(d.away)?d.away:[],rooms:{}};/* always in the same order, so two maps can be compared as text */for(const r of["stair","village","shrine","shelter","home","pass"]){const q=rooms[r]||{};d.rooms[r]={enemies:(q.enemies||[]).filter(e=>e&&isFinite(e.x)&&isFinite(e.y)&&e.t),things:(q.things||[]).filter(o=>o&&o.k&&isFinite(o.x)&&isFinite(o.y)),people:q.people||{}};
  /* the first Iron Maw only stood there; one placed back then is the real one now */
  for(const o of d.rooms[r].things.filter(o=>o.k=="maw"))d.rooms[r].enemies.push({g:"m"+(o.id||r),t:"maw",x:o.x,y:o.y,look:[-1,.3]});d.rooms[r].things=d.rooms[r].things.filter(o=>o.k!="maw")}
  /* the Iron Gate as it was first laid out, until it is saved from the editor once. It always has its Iron Maw */
  if(!rooms.pass)d.rooms.pass.things=[["pine",255,268],["pineB",368,250],["pine2",470,290],["bush",548,318],["lampS",645,376],["pineB",742,336],["pine2",838,340],["rock2",925,344],["lampS",1010,376],["pine",1205,268],["pine2",1296,246],["pineB",1392,262],["rock",1486,302],["lampS",1640,372],["rune",1562,338],["pine2",186,598],["bushes",268,622],["bush",1214,626],["pine2",1330,664],["boulder",1448,662],["rune2",700,606],["lampL",2104,372],["lampL",2104,512],["boulder",2292,262],["rock",2236,618],["boulder",2992,628],["slab",2500,226],["rock2",3176,402],["lampS",2760,226],["lampS",2944,250]].map(([k,x,y],i)=>({id:"p"+i,k,x,y}));
  if(!d.rooms.pass.enemies.some(e=>e.g=="maw"))d.rooms.pass.enemies.push({g:"maw",t:"maw",x:2790,y:430,look:[-1,.1]});
  /* the story cannot be finished without its four shard dogs */
  for(const[g,x,y,look]of[["e1",955,480,[-1,.2]],["e2",380,1025,[1,.1]],["e3",1835,625,[-.6,1]],["e4",2000,315,[-1,.3]]])if(!d.rooms.stair.enemies.some(e=>e.g==g))d.rooms.stair.enemies.push({g,t:"poodle",x,y,look});return d};
MK.data=MK.fix(d)}
/* the lesson dog leaves once the clearing is won, and the first packs know where Shadow wakes if he falls to them */
const PACKRULE={scout:{when:F=>!F.amb_clearing,back:[250,430]},clearing:{back:[420,640]},e1:{back:[420,640]},e2:{back:[930,1040]},e3:{back:[1500,455]},bank:{back:[960,446]},low:{back:[930,1040]},bowl:{back:[1330,1030]},e4:{back:[1780,860]}};
/* a weaker one has half the health and less guard; an easy ronin also only knows single cuts and one dash */
const EASY={ronin:{mini:1,hp:9,gd:2},breaker:{hp:9,gd:2.5},poodle:{hp:14,gd:2},dog:{hp:3,gd:1},pup:{hp:1,gd:.5},ghost:{hp:3,gd:.5},brute:{hp:7,gd:2},boss:{hp:30,gd:4},maw:{hp:30,gd:3}};
MK.packs=()=>{const P={};for(const r in MK.data.rooms){const L=P[r]=[];for(const e of MK.data.rooms[r].enemies){let p=L.find(q=>q.id==e.g);if(!p)L.push(p=Object.assign({id:e.g,foes:[]},r=="stair"?PACKRULE[e.g]:null));
  p.foes.push(Object.assign({t:e.t,x:e.x,y:e.y,look:e.look||[1,.3]},e.easy?EASY[e.t]:null,e.to?{path:[[e.x,e.y],e.to]}:null,e.g=="scout"&&r=="stair"?{les:1}:null))}}return P};
