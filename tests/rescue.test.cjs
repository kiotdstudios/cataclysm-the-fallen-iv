/* Cloud's rescue: her pictures are as long as rescue.js says, every word of the scene exists, and a fresh start of Chapter Two forgets it. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const size=f=>{const b=fs.readFileSync(path.join(__dirname,"..",f));assert.equal(b.toString("latin1",12,16),"VP8L",f);const n=b.readUInt32LE(21);return[(n&16383)+1,((n>>>14)&16383)+1]};
assert.deepEqual(size("assets/story/cage.webp"),[128*22,128]);assert.deepEqual(size("assets/story/cage_front.webp"),[128*8,128]);assert.deepEqual(size("assets/story/cloud_free.webp"),[96*34,72]);
const r=read("rescue.js");for(const m of r.matchAll(/say\("(\w+)"/g))assert.ok(r.includes(m[1]+":[[")||read("throne.js").includes(m[1]+":[["),m[1]);
const C2F=new RegExp(read("chapter2.js").match(/C2F=\/(.+?)\/;/)[1]);for(const f of["ch3","tstone","orin","thin","amb_oracle","amb_hd4","heart_oracle","met_oracle"])assert.ok(C2F.test(f),f);
const h=read("index.html");assert.ok(h.indexOf("throne.js")<h.indexOf("hall_boss.js")&&h.indexOf("hall_boss.js")<h.indexOf("rescue.js"));console.log("rescue ok");
