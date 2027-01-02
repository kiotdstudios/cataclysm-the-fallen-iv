/* Chapter Three on the page of chapters: what it offers for each save, and what starting over forgets. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const SAVE={chap:2},c=vm.createContext({SAVE,PACKS:{divide:[{id:"hd1"},{id:"cn1"}],throne:[{id:"oracle"}]}});vm.runInContext(read("chapter3.js"),c);const run=s=>vm.runInContext(s,c),keys=f=>JSON.parse(JSON.stringify(run("c3Sub("+JSON.stringify(f&&{flags:f})+")"))).map(a=>a[2]);
assert.deepEqual(keys(null),["c3new"]);assert.deepEqual(keys({ch1:1}),["c3new"]);assert.deepEqual(keys({ch2:1}),["c3new"]);assert.deepEqual(keys({ch2:1,hdseen:1}),["c3on","c3new"]);
assert.deepEqual(keys({ch2:1,hdseen:1,thin:1,amb_oracle:1}),["c3on","c3new","c3boss"]);SAVE.chap=3;assert.deepEqual(keys({ch2:1}),["c3new","c3boss"]);
for(const f of["ch3","tstone","orin","thin","clear","hdseen"])assert.ok(run("C3F").test(f),f);for(const f of["ch1","ch2","hdsky","heart_oracle","ch_th_chest","timber"])assert.ok(!run("C3F").test(f),f);
const m=read("story_menu.js");for(const k of["c3on","c3new","c3boss"])assert.ok(m.includes(k+":"),k);console.log("chapter 3 menu ok");
