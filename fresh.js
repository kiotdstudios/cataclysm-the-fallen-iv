"use strict";
/* FRESH: browsers may hold on to an old copy of the page for ten minutes, so a refresh can still show yesterday's game.
   On the menu, never in a game or an online room, this asks for the page as it is now. If its files have other stamps (tools/stamp.py) than the ones running, it loads the new one.
   Each new version is tried once, so it can never go round and round. */
(()=>{if(!/^http/.test(location.protocol)||/\/editor\//.test(location.pathname)||/[?&](join|try|opening)\b/.test(location.search))return;
  const marks=t=>[...t.matchAll(/src="([\w./-]+\.js\?v=\w+)"/g)].map(m=>m[1]).join(),mine=[...document.querySelectorAll("script[src]")].map(s=>s.getAttribute("src")).filter(s=>/\.js\?v=\w+$/.test(s)).join();
  if(!mine)return;let at=-1e9;
  const idle=()=>state=="menu"&&STORY.page=="home"&&STORY.chap==null&&STORY.sub==null&&!NET.role&&!NET.panel&&!STORY.on&&!(typeof SHOP!="undefined"&&SHOP.open);
  async function look(){if(document.hidden||!idle()||performance.now()-at<45000)return;at=performance.now();
    try{const r=await fetch(location.pathname+"?fresh="+Date.now(),{cache:"no-store"});if(!r.ok)return;const now=marks(await r.text());if(!now||now==mine||!idle()||sessionStorage.getItem("fresh")==now)return;
      sessionStorage.setItem("fresh",now);const u=new URL(location.href);u.searchParams.set("fresh",Date.now().toString(36));location.replace(u)}catch(e){}}
  setTimeout(look,300);setInterval(look,5000);document.addEventListener("visibilitychange",look)})();
