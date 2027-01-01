"use strict";
/* Hollow Witch faces away in every move that has a back view (Diel 12-31): blow and die have _b sheets, with the same frame counts as the front */
const assert=require("assert"),fs=require("fs"),path=require("path"),R=p=>path.join(__dirname,"..",p);
const src=fs.readFileSync(R("witch.js"),"utf8");
for(const n of["blow_b","die_b"])assert.ok(src.includes('"'+n+'"'),n+" is loaded");
assert.match(src,/HWA\["blow"\+b\]\?"blow"\+b:"blow"/);assert.match(src,/D\.b&&HWA\.die_b\?"die_b":"die"/);assert.match(src,/b:\(d\.fy\|\|0\)<-\.35\}/);
const w=p=>{const b=fs.readFileSync(R("assets/anim/"+p));assert.equal(b.toString("ascii",0,4),"RIFF");const i=b.indexOf("VP8L");return 1+(b.readUInt32LE(i+9)&0x3fff)};
for(const[a,c]of[["hw_blow.webp","hw_blow_b.webp"],["hw_die.webp","hw_die_b.webp"],["hw_form.webp","hw_form_b.webp"],["hw_melt.webp","hw_melt_b.webp"]])assert.equal(w(c),w(a),c+" matches "+a);
console.log("Hollow Witch back sheets: blow_b and die_b loaded and used, frame counts match.");
