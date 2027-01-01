"use strict";
/* Chapter 2 sun rays: soft volumetric streaks that move, not one flat cone (Diel 12-31) */
const assert=require("assert"),fs=require("fs"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"..","timber.js"),"utf8");
const a=src.indexOf("const TRAY="),b=src.indexOf("lightPass=(f=>()=>{f();if(!STORY.on||STORY.room!=\"timber\")return;sunRays();");
assert.ok(a>0&&b>a,"sunRays sits before the timber lightPass and is called from it");
assert.ok(!/g\.moveTo\(X\+130,Y-260\)/.test(src),"the old hard-edged cone is gone");
const draws=[],trans=[],alphas=[];let saves=0,restores=0,ops=[];
const g={save(){saves++},restore(){restores++},transform(...m){trans.push(m)},drawImage(){draws.push(this.globalAlpha)},fillRect(){},set globalAlpha(v){alphas.push(v);this._a=v},get globalAlpha(){return this._a},set globalCompositeOperation(v){ops.push(v)}};
const ctx2={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},set fillStyle(v){},set globalCompositeOperation(v){}};
const document={createElement:()=>({getContext:()=>ctx2})};
const run=new Function("g","document","time","SX","SY","TF","seen",src.slice(a,b)+";sunRays();return RAYS.length");
const n=run(g,document,12.3,0,0,{wind:0},()=>true);
assert.equal(draws.length,n*6,"a haze plus five streaks per shaft");assert.equal(saves,restores,"balanced save/restore");assert.deepEqual(ops,["lighter"]);
assert.ok(alphas.every(v=>v>=0&&v<=1),"alphas in range");assert.ok(Math.max(...alphas)<.25,"soft: no streak brighter than .25");
const t1=trans.map(m=>m[4]);trans.length=0;run(g,document,14.8,0,0,{wind:0},()=>true);assert.ok(trans.some((m,i)=>Math.abs(m[4]-t1[i])>1),"the streaks drift over time");
console.log("Timber sun rays: soft streaks, drift, balanced canvas state passed.");
