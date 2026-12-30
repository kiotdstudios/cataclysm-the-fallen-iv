/* Exercise the actual original-placement generator, migration, and editor export/footprints. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),root=path.join(__dirname,".."),read=n=>fs.readFileSync(path.join(root,n),"utf8"),plain=o=>JSON.parse(JSON.stringify(o));
const timber=read("timber.js"),editor=read("editor/editor.js"),mapThings=read("map_things.js"),dims=(w,h)=>({width:w,height:h});
const ctx=vm.createContext({window:{},location:{search:""},localStorage:{},TF:{},KIT:{},R:{floor:[[100,300],[1300,300],[1300,600],[100,600]],more:[],solid:[]},TW:6720,TW0:2752,TH:1536,HOLLOW:[1150,312,1610,392],TAU:Math.PI*2,R0:(s=>()=>(s=s*16807%2147483647)/2147483647)(177),DOWN:[dims(190,40),dims(136,40),dims(254,60)],STUMP:[dims(64,50),dims(80,60)],SNAG:[dims(55,86),dims(70,72),dims(43,98),dims(60,64)],HOMES:[dims(110,190),dims(122,196),dims(250,104),dims(110,146),dims(150,238)],piece1:()=>{},inPoly:(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!=(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}});
const run=s=>vm.runInContext(s,ctx);
run(read("maps.js"));ctx.window.MAPS=ctx.MAPS;run(read("mapkit.js"));
const a=timber.indexOf("const PR=[]"),b=timber.indexOf("/* ---------- painting the ground",a);run(timber.slice(a,b));
const c=timber.indexOf("const TF_TYPES="),d=timber.indexOf("function leanTree",c);run(timber.slice(c,d));
const defaults=plain(run("MK.timberDefaults"));assert.ok(defaults.length>100);assert.equal(new Set(defaults.map(o=>o.id)).size,defaults.length);
assert.equal(defaults.filter(o=>o.k.startsWith("tfHome")).length,8);assert.equal(run("barriers.length"),6);
assert.equal(run("R.solid.length"),1,"only the fixed campfire retains baked collision");
assert.equal(run("MK.data.rooms.timber.sceneryVersion"),1);
/* the shipped map keeps its editor-placed scenery as saved */
assert.deepEqual(plain(run("MK.data.rooms.timber.things")),plain(run("MAPS.rooms.timber.things")));
/* a map saved before the scenery became editable gets the original placements; the rest of this test edits that */
run('MK.data=MK.fix({rooms:{timber:{enemies:[{g:"t1",t:"witch",x:900,y:400}],things:[],people:{},away:[]}}})');assert.equal(run("MK.data.rooms.timber.sceneryVersion"),1);
assert.deepEqual(plain(run("MK.data.rooms.timber.things")),defaults);
assert.equal(defaults.filter(o=>o.feet.length>0).length>20,true);
const target=defaults.find(o=>o.k==="tfTree"),log=defaults.find(o=>o.k==="tfLog2"),house=defaults.find(o=>o.k==="tfHome5"&&o.m);
assert.ok(target&&log&&house);assert.equal(log.feet.length,4);
ctx.treeId=target.id;ctx.houseId=house.id;
run('const T=MK.data.rooms.timber;T.things.find(o=>o.id===treeId).x+=400;T.things=T.things.filter(o=>o.id!==houseId);T.things.push({id:"user-copy",k:"tfBush",x:1000,y:1000});');
const old=plain(run("MK.data")),start=editor.indexOf("function file()"),end=editor.indexOf("E.file=file;",start);run("const PLACE=MK.rooms;"+editor.slice(start,end));
const saved=run("file()"),fresh=vm.createContext({});vm.runInContext(saved,fresh);ctx.imported=fresh.MAPS;run("MK.data=MK.fix(imported)");
assert.deepEqual(plain(run("MK.data")),old,"reopen preserves edits and deletion");
assert.equal(run("MK.data.rooms.timber.things.find(o=>o.id===treeId).x"),target.x+400);
assert.equal(run("MK.data.rooms.timber.things.some(o=>o.id===houseId)"),false);
assert.equal(run("TF.PR.some(o=>o.id===treeId&&o.x==="+(target.x+400)+")"),true);
assert.equal(run("TF.PR.some(o=>o.id===houseId)"),false);
const f=mapThings.indexOf("const MT="),g=mapThings.indexOf("const mtRoom=",f);run(mapThings.slice(f,g));
run('MT.blocks=[MK.data.rooms.timber.things.find(o=>o.id===treeId)]');
assert.equal(run("mtBlock("+(target.x+400)+","+target.y+")"),true);assert.equal(run("mtBlock("+target.x+","+target.y+")"),false);
run('MT.blocks=[]');assert.equal(run("mtBlock("+(target.x+400)+","+target.y+")"),false);
assert.equal(run('MK.fix({rooms:{timber:{things:[{id:"old-added",k:"tfBush",x:1000,y:200}]}}}).rooms.timber.things.length'),defaults.length+1);
assert.equal(run('MK.fix({rooms:{timber:{sceneryVersion:1,things:[]}}}).rooms.timber.things.length'),0);
console.log("Original Timberfall scenery:",defaults.length,"test placements; unique IDs, variants, migration, delete, move/collision, AI geometry and export passed");
