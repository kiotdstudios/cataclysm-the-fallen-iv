/* What the jump is for: every gap can be cleared, and nothing hides under a cracked floor nobody can stand on. Run: node tests/jump_spots.test.cjs */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),src=fs.readFileSync(path.join(root,"jump_spots.js"),"utf8"),ctx=vm.createContext({});
vm.runInContext(src.slice(src.indexOf("const JP="),src.indexOf("{const i=STORY.img.jump"))+";this.JP=JP",ctx);const JP=ctx.JP;
const pad=(x,y)=>JP.pads.some(([a,b,c,d])=>((x-a)/c)**2+((y-b)/d)**2<1);
/* between one pad and the next there is never more than one running jump (420 x .68 s, and a little to spare) */
const edge=([a,b,c],[e,f,g])=>Math.hypot(a-e,b-f)-c-g;for(const[p,q]of[[0,1],[1,2],[3,4],[4,5]])assert.ok(edge(JP.pads[p],JP.pads[q])<150,`pads ${p} and ${q} are ${edge(JP.pads[p],JP.pads[q])|0} apart`);
for(const f of JP.floes)assert.ok(pad(f[0],f[1]),"a floe is drawn where he can stand");
const sky=JP.gaps.find(q=>q.n==="sky");assert.ok(sky.w<200,"the broken bridge takes one jump");
const win={};vm.runInNewContext(fs.readFileSync(path.join(root,"maps.js"),"utf8"),Object.assign(win,{window:win}));const ids=[];
for(const r in win.MAPS.rooms)for(const o of win.MAPS.rooms[r].things)if(/^(crack|stone(Snow|Marble|Moss))/.test(o.k))ids.push(o.id);
/* how many there are is up to the map editor */assert.equal(new Set(ids).size,ids.length,"every jump piece has its own flag");
console.log("jump spots: gaps, floes and pieces pass");
