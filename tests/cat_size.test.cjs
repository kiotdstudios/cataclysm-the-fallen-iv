"use strict";
// Biscuit (gray) draws at Shadow's size: his sheets get the SIZEFIT factor, outfits included; other cats untouched.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"..","anim.js"),"utf8");
const m=/const SIZEFIT=(\{[^}]*\});/.exec(src);assert.ok(m,"SIZEFIT table");const F=new Function("return "+m[1])();
assert.ok(F.gray>.9&&F.gray<.99,"Biscuit scaled down a few percent");assert.equal(F.black,undefined,"Shadow is the reference");
assert.ok(src.includes('o.k*=SIZEFIT[who.replace(/\\d+$/,"")]||1;'),"applied on load, outfit sheets share it");
console.log("Cat size: Biscuit matched to Shadow, outfits included.");
