/* The throne hall: its map, its door both ways, and the Storm Marshal's strips being as long as marshal.js says. */
const fs=require("fs"),vm=require("vm"),path=require("path"),assert=require("assert"),R=path.join(__dirname,".."),read=f=>fs.readFileSync(path.join(R,f),"utf8");
const c={window:{},location:{search:""},localStorage:{}};vm.createContext(c);vm.runInContext(read("maps.js")+";window.MAPS=MAPS;"+read("mapkit.js").split("MK.packs=")[0]+";this.MK=MK;this.MAPS=MAPS",c);
const plain=o=>JSON.parse(JSON.stringify(o)),T=plain(c.MK.data.rooms.throne);
assert.ok(T.enemies.every(e=>isFinite(e.x)&&isFinite(e.y)));assert.ok(c.MK.rooms.throne);
/* a map saved before the hall existed gets it, and the two courtyard Marshals are not there twice */
const old=plain(c.MAPS);delete old.rooms.throne;old.rooms.divide.enemies.push({g:"hd4",t:"marshal",x:2700,y:1330,look:[1,1]},{g:"hd5",t:"marshal",x:3700,y:1330,look:[1,1]});
const F=plain(c.MK.fix(old));assert.equal(F.rooms.throne.enemies.length,3);assert.ok(T.enemies.some(e=>e.g==="oracle"&&e.t==="oracle"));assert.ok(F.rooms.throne.things.length>10);assert.ok(!F.rooms.divide.enemies.some(e=>e.g==="hd4"||e.g==="hd5"));
/* one that was emptied on purpose stays empty */
old.rooms.throne={enemies:[],things:[],people:{}};assert.equal(plain(c.MK.fix(old)).rooms.throne.things.length,0);
const th=read("throne.js");assert.match(th,/to:"divide"/);assert.match(th,/stGo\(\{to:"throne"\}\)/);assert.ok(read("index.html").includes("throne.js"));
/* strips: width = squares x 256 */
const size=f=>{const b=fs.readFileSync(path.join(R,f));const i=b.indexOf("VP8L");const n=b.readUInt32LE(i+9);return[(n&0x3fff)+1,((n>>14)&0x3fff)+1]};
const m=read("marshal.js"),SMF=vm.runInNewContext("("+m.match(/SMF=(\{[\s\S]*?\}\});/)[1]+")");
for(const k in SMF)for(const q in SMF[k].n){assert.deepEqual(size(`assets/anim/sm_${k}_${q}.webp`),[SMF[k].n[q]*256,256],k+"_"+q);const P=q==="n"?null:SMF[k][q];if(P)for(const a of Object.values(P))assert.ok(a[1]<SMF[k].n[q],k+q)}
assert.deepEqual(size("assets/story/throne.webp"),[688,922]);
console.log("throne ok");
