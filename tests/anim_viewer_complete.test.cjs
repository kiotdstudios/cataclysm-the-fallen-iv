/* Every picture of a character, move or effect has to show in the animation viewer (animations/index.html).
   Add art or a move to the game and this fails until the viewer has it too. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,".."),read=n=>fs.readFileSync(path.join(root,n),"utf8");
const html=read("animations/index.html"),files=d=>fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith(".webp")).map(f=>f.slice(0,-5));
const q=s=>html.includes("'"+s+"'")||html.includes('"'+s+'"');
assert.match(html,/<script src="\.\.\/anims\.js"><\/script>/,"viewer loads the game's own anims.js");
assert.doesNotMatch(html,/const AN=\{/,"no pasted copy of anims.js in the viewer");
const ANIMS=JSON.parse((s=>s.slice(s.indexOf("{"),s.lastIndexOf("}")+1))(read("anims.js")));
const cats=new Set(["orange","gray","black","white"]),miss=[];
for(const k in ANIMS){const base=k.replace(/\d+$/,"");if(!cats.has(base)&&!q(k))miss.push("character "+k);for(const n in ANIMS[k])if(!q(n))miss.push("move "+k+"."+n)}
/* sheets from behind (_b) and from the front (_f) are listed in BACK and FRONT */
const list=n=>{const m=html.match(new RegExp("(?:const |,)"+n+"=(\\{[^}]*\\})"));assert.ok(m,n+" list");return Function("return "+m[1])()},BACK=list("BACK"),FRONT=list("FRONT");
for(const f of files("assets/anim")){const m=f.match(/^([a-z]+\d*)_(.+)$/);if(ANIMS[m[1]]&&ANIMS[m[1]][m[2]])continue;
  const v=f.match(/^(hw|ls|rh)_(.+?)(_b|_f)?$/);
  if(v){const[,c,n,e]=v;if(e=="_b"?!(BACK[c]||[]).includes(n):e=="_f"?!(FRONT[c]||[]).includes(n):!new RegExp("sq\\('"+c+"','"+n+"'").test(html)&&!q(f))miss.push("sheet "+f)}
  else if(!q(f))miss.push("sheet "+f)}
for(const c in BACK)for(const n of BACK[c])assert.ok(fs.existsSync(path.join(root,"assets/anim",c+"_"+n+"_b.webp")),"BACK lists a missing "+c+"_"+n+"_b");
for(const c in FRONT)for(const n of FRONT[c])assert.ok(fs.existsSync(path.join(root,"assets/anim",c+"_"+n+"_f.webp")),"FRONT lists a missing "+c+"_"+n+"_f");
/* every sheet the viewer asks for is really there */
for(const m of html.matchAll(/sq\('(\w+)','(\w+)'/g))assert.ok(fs.existsSync(path.join(root,"assets/anim",m[1]+"_"+m[2]+".webp")),"viewer wants "+m[1]+"_"+m[2]);
for(const m of html.matchAll(/fxs\('(\w+)'/g))assert.ok(fs.existsSync(path.join(root,"assets/anim",m[1]+".webp")),"viewer wants "+m[1]);
/* the atlases of effects */
for(const a of["rh_fx","bone_fx","bone_sword","thread_fx","vfx","slash_anim"])if(!q(a))miss.push("atlas "+a);
/* dogs on stand by, and every file the stand-by section points at exists */
for(const f of files("assets/standby"))if(!html.includes("standby/"+f+".webp"))miss.push("stand by "+f);
for(const m of html.matchAll(/standby\/(\w+)\.webp/g))assert.ok(fs.existsSync(path.join(root,"assets/standby",m[1]+".webp")),"stand by wants "+m[1]);
assert.deepEqual(miss,[],"not shown in animations/index.html");
/* the colour variants the game paints on the fly */
for(const id of["pup","ghost","warlord","rage","puppet","ronin2"])assert.ok(html.includes("id:'"+id+"'"),"cast has "+id);
/* the special attacks play their effects on the character during the move (an o:[...] track), not only in the Effects list */
const fn=n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,'viewer has '+n+'()');return html.slice(i,html.indexOf('\nfunction ',i+1))};
const SP={maw:['Wide cut','Ground smash','Fire roar','Furnace'],breaker:['Cleave','Bone Quake','Bone Boomerang','Bone Rain','Marrow Rage','Pound'],redhound:['Saw combo','Sky fall','Leash','Cut a gate','Gate hunt','Hellgate','Roar'],witch:['Vanish','Behind you','Lights out'],longshot:['Dead eye','Trick arrows','Bow swipe'],poodle:['Stab flurry','Blood Stitch','Thread yank','Thread powers']};
for(const c in SP){const b=fn(c);for(const n of SP[c]){const i=b.indexOf("'"+n+"'");assert.ok(i>=0,c+' has '+n);const e=b.indexOf('\n',i)<0?b.length:b.indexOf('\n',i);assert.match(b.slice(i,e),/,o:\[/,c+' '+n+' plays its effects on the move')}}
assert.match(fn('maw'),/fxm\('fflame'/,'Iron Maw has an Effects group');assert.match(html,/function fireSheet\(/,'the game fire is worked out in the viewer');
console.log("anim viewer complete ok");
