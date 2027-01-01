/* The retired village departure pair must not be spawned on re-entry or in the editor. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const root=path.join(__dirname,".."),src=fs.readFileSync(path.join(root,"story.js"),"utf8");
const code=src.slice(src.indexOf("const N="),src.indexOf("const SPOTS="));
function cast(s){const ctx=vm.createContext({STORY_SHEETS:{cart:{},limp:{},hug:{},wave:{}}});return vm.runInContext(s+"\nCAST.village()",ctx)}
const active=cast(code);assert.ok(!active.some(n=>n.sh==="limp"));assert.ok(active.some(n=>n.sh==="sweep"));assert.ok(active.some(n=>n.sh==="hug"));assert.ok(active.some(n=>n.sh==="cart"));
const restored=cast(code.replace("VILLAGE_LIMP_ENABLED=false","VILLAGE_LIMP_ENABLED=true"));const pair=restored.find(n=>n.sh==="limp");assert.ok(pair&&pair.path.length===4&&pair.talk==="leave2");assert.ok(fs.existsSync(path.join(root,"assets/story/limp.webp")));
console.log("Wounded traveller pair benched; remaining villagers and reversible route preserved.");
