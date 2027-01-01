const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
/* Diel 12-31: Bone Breaker's boss moves had only two views (3/4 front in rows 0-2, 3/4 back in rows 3-4). Row 2 (facing right) is now a true side profile, redrawn from each front frame with PixelLab. */
const s=fs.readFileSync(path.join(__dirname,"../anims.js"),"utf8"),A=JSON.parse(s.slice(s.indexOf("{",s.indexOf("const ANIMS=")),s.lastIndexOf("}")+1).replace(/;\s*$/,"")).breaker;
const size=f=>{const b=fs.readFileSync(path.join(__dirname,"../assets/anim/"+f));assert.equal(b.toString("ascii",0,4),"RIFF");const t=b.toString("ascii",12,16);
  if(t=="VP8L"){const v=b.readUInt32LE(21);return[(v&0x3fff)+1,((v>>14)&0x3fff)+1]}if(t=="VP8X")return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];return[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]};
for(const nm of["plant","grab","throw","catch","slam","rage","aidle","apound","arun"]){const o=A[nm],[w,h]=size("breaker_"+nm+".webp");assert.equal(w,o.n*o.w,nm+" width");assert.equal(h,5*o.h,nm+" has five rows")}
console.log("Bone Breaker boss sheets keep five rows with the new side row");
