/* Kitten walk/run gait. Run with node tests/kitten_gait.test.cjs. */
const assert=require("node:assert/strict"),fs=require("node:fs"),src=fs.readFileSync(require("node:path").join(__dirname,"../kittens.js"),"utf8");
const m=src.match(/const KT_RUN=[^\n]*\nfunction ktGait\(q\)\{[^\n]*/);assert.ok(m,"gait code present");
const ctx={time:0,g:{},shadow(){},KT:{mv:{}}};const f=new Function("ctx","with(ctx){"+m[0]+";return {ktGait,KT_RUN}}")(ctx);
const step=(q,v,n)=>{let r;for(let i=0;i<n;i++){ctx.time+=1/60;q.x+=v/60;r=f.ktGait(q)}return r};
const q={x:0,y:0};assert.equal(step(q,150,60),0,"slow = walk");const ph=q.ph;step(q,150,1);assert.ok(q.ph!==ph,"walk phase advances");
assert.equal(step(q,420,60),1,"fast = run");
const s={x:0,y:0};step(s,0,30);const p0=s.ph;step(s,0,30);assert.equal(s.ph,p0,"standing still does not animate");
assert.ok(fs.existsSync(require("node:path").join(__dirname,"../assets/story/kittens_move.webp")));
console.log("kitten gait ok");
