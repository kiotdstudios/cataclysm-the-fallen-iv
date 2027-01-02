"use strict";
/* THE MAP FILE. maps.js holds everything that has been placed in the story: enemies, scenery, pickups and where the villagers stand. It is written by the map editor (editor/), so change it there.
   This file turns it into what the game uses. If maps.js is missing or damaged the story still runs, with the four shard dogs in their usual places.
   rooms[room]: enemies {g pack name, t type, x, y, look [dx,dy] or to [x,y] for one who walks there and back, tier novice/veteran/champion (legacy easy 1 still supported), st its own stats (see enemy_stats.js)}; things {id, k kind in KIT, x, y}; people {villager: [dx,dy]}. away: villagers sent off. */
const MK_ROOMS={stair:"Frostfall Peak",village:"Village",shrine:"Shrine",shelter:"Healers' house",home:"House",pass:"The Iron Gate",timber:"Timberfall Forest (Ch. 2)",falls:"The falls",divide:"Heaven's Divide (Ch. 3)",throne:"The throne hall (Ch. 3)","mountain-road":"Connector: Village → Frostfall","iron-road":"Connector: Frostfall → Iron Gate","river-road":"Connector: Frostfall River → Timberfall","falls-road":"Connector: Down to the falls","divide-road":"Skybreak Canyon (Timberfall → Heaven's Divide)"};
const MK_TIMBER=[
 {g:"t1",t:"witch",x:882,y:396,look:[-1,.4],hp:1,lv:0},
 {g:"t2",t:"witch",x:1767,y:883,look:[-1,-.3],hp:1,lv:1},
 {g:"t3",t:"breaker",x:2270,y:1080,look:[-1,0]},
 {g:"t5",t:"witch",x:3192,y:1193,look:[.2,-1],lv:2,to:[3888,1093]},
 {g:"t6",t:"longshot",x:1930,y:425,look:[-1,.2],tier:"champion"},
 {g:"boss",t:"redhound",x:6308,y:785,look:[-1,.1]}
];
/* the throne hall as it was first laid out: a map saved before it existed gets this once, and the two Marshals of the courtyard go inside */
const MK_THRONE={enemies:[{"g":"hd4","t":"marshal","x":430,"y":1010,"look":[0.5,1]},{"g":"hd5","t":"marshal","x":946,"y":1010,"look":[-0.5,1]},{"g":"oracle","t":"oracle","x":688,"y":650,"look":[0,1]}],things:[{"id":"th0","k":"hdCol","x":232,"y":800},{"id":"th1","k":"hdCol","x":1144,"y":800},{"id":"th2","k":"hdCol","x":232,"y":1120},{"id":"th3","k":"hdCol","x":1144,"y":1120},{"id":"th4","k":"hdCol","x":232,"y":1440},{"id":"th5","k":"hdCol","x":1144,"y":1440},{"id":"th6","k":"hdCol","x":232,"y":1740},{"id":"th7","k":"hdCol","x":1144,"y":1740},{"id":"th8","k":"hdFire","x":170,"y":960},{"id":"th9","k":"hdFire","x":1206,"y":960},{"id":"th10","k":"hdFire","x":170,"y":1280},{"id":"th11","k":"hdFire","x":1206,"y":1280},{"id":"th12","k":"hdFire","x":170,"y":1590},{"id":"th13","k":"hdFire","x":1206,"y":1590},{"id":"th14","k":"hdGuard","x":392,"y":650},{"id":"th15","k":"hdGuard","x":984,"y":650},{"id":"th16","k":"hdVaseG","x":176,"y":604},{"id":"th17","k":"hdVaseG","x":1200,"y":604},{"id":"th_chest","k":"chestL","x":1072,"y":600}]};
const MK={rooms:MK_ROOMS,trying:/[?&]try=/.test(location.search),data:null};
{let d=window.MAPS;if(MK.trying)try{d=JSON.parse(localStorage.kcMapTry)||d}catch(e){}
MK.fix=d=>{d=d&&typeof d=="object"?d:{};const rooms=d.rooms||{};d={away:Array.isArray(d.away)?d.away:[],rooms:{}};/* always in the same order, so two maps can be compared as text */for(const r of Object.keys(MK_ROOMS)){const q=rooms[r]||{};d.rooms[r]={enemies:(q.enemies||[]).filter(e=>e&&isFinite(e.x)&&isFinite(e.y)&&e.t),things:(q.things||[]).filter(o=>o&&o.k&&isFinite(o.x)&&isFinite(o.y)),people:q.people||{}};if(r==="timber"){d.rooms[r].away=Array.isArray(q.away)?q.away:[];d.rooms[r].sceneryVersion=q.sceneryVersion===1?1:0;}
  /* the three gardens of Heaven's Divide used to be painted into the ground. They are pieces now; a map from before that gets them once, and one that is deleted stays deleted */
  if(r==="divide"){const T=d.rooms[r].things;if(q.gardens!==1)for(const[id,x,y]of[["dkg3",4962,3246],["dkg2",1442,3246],["dkg1",752,3068]])if(!T.some(o=>o.id===id))T.unshift({id,k:"hdGarden",x,y});d.rooms[r].gardens=1;if(!rooms.throne)d.rooms[r].enemies=d.rooms[r].enemies.filter(e=>!(e.t==="marshal"&&(e.g==="hd4"||e.g==="hd5")))}
  if(r==="throne"&&!rooms.throne)Object.assign(d.rooms[r],JSON.parse(JSON.stringify(MK_THRONE)))
  /* the first Iron Maw only stood there; one placed back then is the real one now */
  for(const o of d.rooms[r].things.filter(o=>o.k=="maw"))d.rooms[r].enemies.push({g:"m"+(o.id||r),t:"maw",x:o.x,y:o.y,look:[-1,.3]});d.rooms[r].things=d.rooms[r].things.filter(o=>o.k!="maw")}
  /* the Iron Gate as it was first laid out, until it is saved from the editor once. It always has its Iron Maw */
  if(!rooms.pass)d.rooms.pass.things=[["pine",255,268],["pineB",368,250],["pine2",470,290],["bush",548,318],["lampS",645,376],["pineB",742,336],["pine2",838,340],["rock2",925,344],["lampS",1010,376],["pine",1205,268],["pine2",1296,246],["pineB",1392,262],["rock",1486,302],["lampS",1640,372],["rune",1562,338],["pine2",186,598],["bushes",268,622],["bush",1214,626],["pine2",1330,664],["boulder",1448,662],["rune2",700,606],["lampL",2104,372],["lampL",2104,512],["boulder",2292,262],["rock",2236,618],["boulder",2992,628],["slab",2500,226],["rock2",3176,402],["lampS",2760,226],["lampS",2944,250]].map(([k,x,y],i)=>({id:"p"+i,k,x,y}));
  if(!d.rooms.pass.enemies.some(e=>e.g=="maw"))d.rooms.pass.enemies.push({g:"maw",t:"maw",x:2790,y:430,look:[-1,.1]});
  /* Migrate pre-Chapter 2 maps, preserving later edits and Red Hound's story-critical pack. */
  const T=d.rooms.timber;if(!rooms.timber||!Array.isArray(rooms.timber.enemies)||(!rooms.timber.enemies.length&&!Array.isArray(rooms.timber.away)))T.enemies=JSON.parse(JSON.stringify(MK_TIMBER));
  if(MK.timberDefaults&&T.sceneryVersion!==1){const ids=new Set(T.things.map(o=>o.id));T.things=[...MK.timberDefaults.filter(o=>!ids.has(o.id)).map(o=>JSON.parse(JSON.stringify(o))),...T.things];T.sceneryVersion=1;}
  if(!T.enemies.some(e=>e.g==="boss"&&e.t==="redhound"))T.enemies.push(JSON.parse(JSON.stringify(MK_TIMBER.at(-1))));
  /* nor without the Storm Oracle: a hall saved before he came gets him once more */
  {const H=d.rooms.throne.enemies;if(H.length&&!H.some(e=>e.g==="oracle"&&e.t==="oracle"))H.push(JSON.parse(JSON.stringify(MK_THRONE.enemies.at(-1))))}
  /* the story cannot be finished without its four shard dogs */
  for(const[g,x,y,look]of[["e1",955,480,[-1,.2]],["e2",380,1025,[1,.1]],["e3",1835,625,[-.6,1]],["e4",2000,315,[-1,.3]]])if(!d.rooms.stair.enemies.some(e=>e.g==g))d.rooms.stair.enemies.push({g,t:"poodle",x,y,look});return d};
MK.data=MK.fix(d)}
/* the lesson dog leaves once the clearing is won, and the first packs know where Shadow wakes if he falls to them */
const PACKRULE={scout:{when:F=>!F.amb_clearing,back:[250,430]},clearing:{back:[420,640]},e1:{back:[420,640]},e2:{back:[930,1040]},e3:{back:[1500,455]},bank:{back:[960,446]},low:{back:[930,1040]},bowl:{back:[1330,1030]},e4:{back:[1780,860]}};
/* a weaker one has half the health and less guard; an easy ronin also only knows single cuts and one dash */
const EASY={ronin:{mini:1,hp:9,gd:2},breaker:{hp:9,gd:2.5},poodle:{hp:14,gd:2},dog:{hp:3,gd:1},pup:{hp:1,gd:.5},ghost:{hp:3,gd:.5},brute:{hp:7,gd:2},boss:{hp:30,gd:4},maw:{hp:30,gd:3},witch:{hp:1,lv:0},longshot:{hp:10,gd:1},tmaw:{hp:13,gd:2},marshal:{hp:11,gd:2},oracle:{hp:36,gd:3},ffang:{hp:27,gd:2.5},redhound:{hp:33,gd:2.5}};
/* Per-enemy ranks stack with the player's story difficulty. Untouched legacy maps keep their authored variants. */
MK.tiers=["novice","veteran","champion"];
MK.tier=e=>MK.tiers.includes(e.tier)?e.tier:e.easy?"novice":"veteran";
MK.setTier=(e,t)=>{if(!MK.tiers.includes(t))return;delete e.easy;e.tier=t;if(e.t==="witch"){delete e.hp;delete e.lv}};
MK.rank={novice:{hp:.5,guard:.6,speed:1,see:1,react:1},veteran:{hp:1,guard:1,speed:1,see:1,react:1},champion:{hp:1.5,guard:1.3,speed:1.15,see:1.2,react:1.25}};
/* Apply to the fully spawned enemy, after global difficulty and chapter adjustments. Witches have a fixed 2-life mechanic. */
MK.novice=t=>EASY[t]?Object.assign({},EASY[t]):null;
/* a Novice usually arrives with its EASY numbers already (MK.packs); one that does not still gets half health and less guard here */
MK.applyRank=(d,f)=>{d.tier=f.tier||"veteran";const q=MK.rank[d.tier]||MK.rank.veteran;d.rank=q;d.witchLv=f.t==="witch"?(f.lv??1):undefined;
  if(d.tier==="novice"&&d.type!=="witch"&&!(f.hp>0)){d.hp=d.max=Math.max(1,Math.ceil(d.max*q.hp));if(d.gm>0)d.gd=d.gm=d.gm*q.guard}
  if(d.tier==="champion"){if(d.type!=="witch"){d.hp=d.max=Math.ceil(d.max*q.hp);if(d.gm>0)d.gd=d.gm=Math.max(d.gm+1,d.gm*q.guard)}d.sp0=(d.sp0||d.spd)*q.speed;d.spd=d.sp0}
};
MK.packs=()=>{const P={};for(const r in MK.data.rooms){const L=P[r]=[];for(const e of MK.data.rooms[r].enemies){let p=L.find(q=>q.id==e.g);if(!p)L.push(p=Object.assign({id:e.g,foes:[]},r=="stair"?PACKRULE[e.g]:r==="timber"?{back:[150,440]}:null));
  const tier=MK.tier(e);
  p.foes.push(Object.assign({t:e.t,x:e.x,y:e.y,look:e.look||[1,.3],tier},r==="timber"&&e.t==="witch"?{...(Number.isFinite(e.hp)?{hp:e.hp}:{}),...(Number.isFinite(e.lv)?{lv:e.lv}:{})}:null,tier==="novice"?EASY[e.t]:null,tier==="champion"&&e.t==="witch"?{hp:2,lv:2}:null,e.to?{path:[[e.x,e.y],e.to]}:null,e.g=="scout"&&r=="stair"?{les:1}:null,e.st&&typeof e.st=="object"?{st:e.st}:null))}}return P};

