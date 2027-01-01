"use strict";
/* Story Mode, the opening: Shadow wakes in the ruined square. Loads after everything else and only acts while STORY.on is true, so Swarm is untouched.
   story_menu.js (the home menu) starts it with startStory(). Add ?opening to the address to jump straight in while testing, or ?opening=stair for the road down the mountain. All pictures are PixelLab. */
var STORY={on:false,img:{},room:"village",mode:"play",t:0,flags:{},talk:null,near:null,fade:0,fadeTo:null,npcs:[],cam:{x:700,y:560,z:1.12},look:null,card:null,seen:new Set(),dev:"kb0"};
const SX=132,SY=170,MW=1376,MH=768;/* where the 2x map sits in the world, and how big a one-screen room is; a big area carries its own w and h */
const rw=()=>ROOMS[STORY.room].w||MW,rh=()=>ROOMS[STORY.room].h||MH;
/* the opener shows the village and the mountain, so those two come at once and the rest after it has started */
{const get=(k,n)=>{if(STORY.img[k])return;const i=new Image();i.src="assets/story/"+n+".webp";STORY.img[k]=i};let more=false;
STORY.load=()=>{get("village","village");get("stair","stair")};
window.STORY_MORE=()=>{more=true;STORY.load();for(const n of["shrine","shelter","home","stair_over","stair_flow","pass","scenery"])get(n,n);for(const n in STORY_SHEETS)get("n_"+n,n)};
STORY.ready=()=>more&&setIn("story")&&Object.values(STORY.img).every(i=>i.complete&&i.naturalWidth)}

/* ---------- places: floor outline, solid things, things drawn in front, doors ---------- */
const lanternCut=(x,b)=>({b,p:[[x-2,b-74],[x+3,b-74],[x+19,b-56],[x+13,b-46],[x+12,b-32],[x+8,b-28],[x+9,b-16],[x+19,b],[x-19,b],[x-9,b-16],[x-8,b-28],[x-12,b-32],[x-13,b-46],[x-18,b-56]]});
const box=(x0,y0,x1,y1)=>({b:y1,p:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]});
const ROOMS={
village:{floor:[[268,292],[330,266],[392,248],[470,188],[604,188],[645,248],[700,222],[850,212],[930,256],[985,190],[1068,140],[1078,106],[1136,106],[1136,175],[1075,215],[1190,238],[1262,288],[1250,296],[1160,262],[1094,320],[1092,450],[1225,512],[1296,528],[1290,622],[1180,622],[1062,602],[930,662],[925,694],[765,694],[612,694],[530,694],[512,652],[470,628],[425,690],[330,662],[232,636],[190,570],[180,440],[296,430],[298,300]],
  solid:[[320,362,20,10],[416,296,20,10],[567,697,24,12],[810,697,24,12],[295,549,66,37],[738,230,40,13],[672,236,26,11],[862,240,48,16,"bonfire"],[635,236,9,6],[921,254,9,6],[1080,343,9,6],[367,236,20,10],[1290,508,56,20],[1022,268,42,8,"carp"],[955,276,26,6,"carp"],[496,232,38,9,"plank"],[632,246,14,6,"saw"],[960,482,30,11,"stone"]],
  front:[lanternCut(320,368),lanternCut(416,300),lanternCut(567,702),lanternCut(810,702),box(629,110,641,239),box(916,124,927,257),box(1075,214,1085,346),/* the gate road's gate: roof, beam and left posts in front of whoever walks through, right post on its own foot */{b:142,p:[[1030,22],[1040,8],[1100,12],[1160,30],[1184,52],[1170,68],[1152,82],[1137,82],[1073,66],[1073,132],[1060,132],[1060,142],[1046,142],[1046,58],[1032,50]]},{b:166,p:[[1137,78],[1152,82],[1152,166],[1137,166]]},{b:580,p:[[262,444],[330,458],[341,470],[326,474],[326,508],[338,518],[336,566],[295,580],[256,566],[253,520],[264,508],[264,480],[247,486]]}],
  doors:[{x:302,y:290,to:"shelter",name:"Enter the healers' house"},{x:792,y:224,to:"shrine",name:"Enter the shrine"},{x:1246,y:286,to:"home",name:"Enter the house"}],
  spawn:[690,436],fires:[[862,232,54,1,"bonfire"],[98,634,40,0],[66,684,34,0],[1228,142,26,0]],lamps:[[380,122],[320,328],[416,262],[567,652],[810,652],[1242,208],[1198,178]],dark:.12,snow:1},
shrine:{floor:[[225,348],[530,348],[592,402],[786,402],[832,412],[960,398],[1062,412],[1150,430],[1150,690],[872,690],[872,618],[756,626],[752,742],[624,742],[618,626],[505,616],[505,690],[232,690]],
  solid:[[252,692,28,12],[470,692,28,12],[903,692,28,12],[1120,692,28,12],[288,630,14,8]],
  front:[box(229,446,276,702),box(447,476,493,702),box(881,514,927,702),box(1097,456,1144,702)],
  doors:[{x:688,y:732,to:"village",at:[792,242],name:"Leave the shrine",auto:1}],spawn:[688,690],fires:[],lamps:[[860,250]],dark:.1,snow:.35},
shelter:{floor:[[505,346],[862,346],[880,432],[1130,440],[1170,520],[975,556],[985,684],[776,690],[772,524],[602,524],[600,690],[520,690],[516,584],[408,560],[440,480]],solid:[[652,368,30,10]],front:[],
  doors:[{x:687,y:516,to:"village",at:[318,302],name:"Go outside",auto:1}],spawn:[687,470],fires:[],lamps:[[455,290],[690,240],[1048,250],[207,250]],dark:.05,snow:0},
home:{floor:[[440,372],[520,310],[640,276],[740,290],[800,290],[762,352],[880,362],[965,402],[1080,430],[1010,478],[880,520],[850,590],[772,600],[772,524],[606,524],[592,500],[470,506],[350,486],[300,462]],solid:[],front:[],
  doors:[{x:687,y:516,to:"village",at:[1226,276],name:"Go outside",auto:1}],spawn:[687,470],fires:[],lamps:[[696,200]],dark:.05,snow:.5},
/* the road down the mountain: one large open area, 2176 by 1248, that the camera roams over. In at the top of the stair, out by the road past the old gate. The fights here are in ambush.js.
   It is four PixelLab paintings joined into stair.png. `more` adds floor, `over` lists what stands tall enough to walk behind: [x,y,w,h in stair_over.png, x,y on the map, ground line]. */
stair:{w:2176,h:1248,floor:[[430,104],[610,104],[640,120],[560,205],[478,250],[452,300],[440,362],[352,376],[342,405],[366,470],[386,540],[398,588],[404,560],[398,492],[455,494],[532,498],[560,452],[505,392],[600,380],[612,292],[700,280],[770,282],[830,308],[930,308],[958,348],[1000,376],[1036,415],[1262,415],[1330,425],[1330,490],[1265,480],[1036,480],[1030,530],[1004,588],[940,578],[890,606],[846,640],[838,690],[745,694],[650,672],[560,634],[592,700],[600,760],[490,760],[430,738],[330,728],[262,700],[246,650],[176,612],[180,545],[196,470],[190,376],[120,362],[120,330],[200,272],[262,200],[345,135]],
  more:[[[470,742],[585,695],[622,770],[722,835],[780,905],[870,962],[985,1000],[1000,1008],[1195,1008],[1290,990],[1410,985],[1410,1085],[1290,1085],[1200,1048],[1000,1048],[960,1085],[940,1110],[850,1110],[780,1078],[730,1078],[690,1010],[635,915],[545,862]],[[765,1040],[765,1090],[690,1105],[600,1112],[560,1130],[480,1120],[400,1130],[330,1120],[290,1110],[170,1060],[190,1000],[185,945],[240,945],[290,905],[345,912],[470,905],[525,892],[592,925],[624,962],[636,1020],[668,1060],[720,1050]],[[1262,415],[1300,392],[1420,395],[1530,345],[1590,315],[1690,300],[1720,262],[1930,255],[2190,262],[2190,350],[2100,362],[2060,420],[2040,520],[2030,640],[2060,800],[2060,930],[2010,960],[2040,1040],[2030,1190],[1960,1215],[1560,1215],[1480,1150],[1440,1090],[1400,1085],[1400,985],[1470,975],[1560,950],[1590,900],[1585,820],[1660,790],[1660,720],[1580,700],[1540,640],[1470,610],[1430,520],[1330,490],[1262,480]]],
  over:[[0,0,66,321,2044,606,1240],[67,0,70,213,2036,350,768],[138,0,95,196,1262,480,864],[234,0,75,159,0,930,1244],[310,0,100,155,1388,626,924],[411,0,102,155,1908,630,924],[514,0,100,155,1132,636,934],[0,322,92,152,122,636,928],[93,322,92,146,1268,956,1240],[186,322,89,137,498,974,1240],[276,322,79,122,636,1004,1240],[356,322,55,101,1810,268,468],[412,322,63,100,1724,210,410],[476,322,78,79,140,1090,1244],[555,322,71,73,774,1102,1244],[0,475,78,73,1410,1102,1244],[79,475,81,68,1154,1112,1244],[161,475,74,67,1936,1114,1244],[236,475,59,66,60,902,1012],[296,475,52,66,386,1116,1244],[349,475,80,58,1698,968,1046],[430,475,27,53,1654,310,412],[458,475,27,53,1918,390,494],[486,475,67,50,1856,570,660],[554,475,64,48,1752,656,738],[619,475,28,45,1888,1062,1150],[0,549,54,41,1294,864,936],[55,549,27,40,1614,890,968],[83,549,24,39,1622,1076,1150],[108,549,19,38,294,856,930],[128,549,27,38,1878,888,960],[156,549,41,37,1574,726,792],[198,549,44,31,1424,330,382]],
  solid:[[1466,376,30,8],[1682,405,18,9],[1947,487,18,9],[1752,402,11,6],[1872,464,11,6],[1922,648,58,14],[1815,730,54,14],[1778,1046,74,26],[1641,957,20,8],[1905,950,22,8],[1643,1140,22,8],[1918,1140,24,8],[1866,1155,12,5],[1614,790,32,8],[215,925,24,10],[314,925,18,9],[1410,950,18,7],[2012,922,22,8],[375,126,18,9],[167,352,18,9],[432,271,18,9],[292,687,18,9]],
  front:[...[[375,128],[167,354],[432,273],[292,689]].map(q=>lanternCut(q[0],q[1])),box(1026,466,1272,526),box(990,1050,1206,1084)],
  doors:[],spawn:[540,120],fires:[],lamps:[[375,82],[658,54],[432,225],[167,308],[292,643],[314,884],[1682,360],[1947,440],[1648,936],[1902,1112]],dark:.1,snow:1}};
const inPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
function stFree(x,y){const R=ROOMS[STORY.room];x-=SX;y-=SY;if(!inPoly(R.floor,x,y)&&!(R.more&&R.more.some(p=>inPoly(p,x,y))))return false;for(const s of R.solid){if(AWAY.has(s[4]))continue;const a=(x-s[0])/(s[2]+12),b=(y-s[1])/(s[3]+5);if(a*a+b*b<1)return false}
  for(const n of STORY.npcs)if(!n.path&&!n.flat&&!n.ghost){const a=(x-n.x)/26,b=(y-n.y)/13;if(a*a+b*b<1)return false}return true}

/* ---------- words ---------- */
const E_="Elder Whiskers",S_="Shadow";
const TALK={
wake:[[E_,"Easy now. Slowly. You took the worst of it, and you were still swinging when the rest of us had stopped."],
  [S_,"The hounds. Where are they?"],
  [E_,"Gone, for tonight. Look around you. This is what they left of our village.",{pan:[690,300]}],
  [E_,"Their master came himself. Nobody knows what he's called, so folks just say No Name.",{pan:[790,250]}],
  [E_,"He tore the back off the shrine and swallowed the Ninth Light whole. That was Bastet's gift to us. It was our power, and it held the barrier up. There's no getting it back.",{pan:[790,250]}],
  [S_,"Mochi. Biscuit. Cloud."],
  [E_,"Taken. Their stones too. He handed one to each of his three chiefs."],
  [S_,"Then I'm going to get them.",{spark:1}],
  [E_,"I'd bet on you over all of them. But he broke your moon stone, and without it that sword is only a sword."],
  [E_,"Four of his thread dogs carry a piece each, down on Frostfall Peak. You'll have to beat them with a plain sword and your wits."],
  [E_,"See the shrine first. You should know what he did. Then take the gate road. Mochi is the closest.",{pan:[1100,190]}],
  [E_,"And eat something. You've got one heart left in you, and I can hear it pounding from here. The fishmonger dropped half his catch on the stair when he ran."]],
elder:[[[E_,"The shrine is the one with the red pillars. Go and look."]],[[E_,"The gate road leads down Frostfall Peak. Four dogs with red thread. Each one has a piece of your moon stone. If you're hurt, find the Purification Bowl. It's safe there."],[E_,"And Shadow? They ran from you once already. They remember it."]]],
stone:[["","The Ninth Light rested here. Now there's a crack down the middle, and the stone is cold."],[S_,"He carried it off inside himself."],[S_,"Fine. I know where to find it."]],
claw:[["","Four gouges, each one as long as a cat. They run from the hole in the wall straight to the stone."]],
hole:[["","He didn't use the door. Snow is blowing in through what's left of the back wall."]],
blocked:[["","The beams have come down across the door. Nobody is getting in this way."]],
board:[["","The festival notices are still up. Someone has pinned a list of missing cats over them."]],
gate0:[[S_,"Not yet. I need to see the shrine first."]],
nurse:[["Healer","Eleven hurt, and we'll keep all eleven. You did that. You held the square long enough for us to carry them in."],["Healer","Bring the others home, will you? Mochi still owes me a kettle."]],
helper:[["Healer's helper","Hold still, nearly done. Sorry, not you, Shadow. You go on."]],
crutch:[["Wounded cat","I saw you go through four of them at once. Four! I've been telling everyone."],["Wounded cat","If this leg worked I'd be coming with you."]],
cry:[["Kitten","The big dog was so loud. Is he coming back?"],[S_,"No. I'm going to him."]],
patient:[["Sleeping cat","Zzz... get the lanterns up... festival's tomorrow..."]],
patient2:[["Wounded cat","The barrier's really gone, isn't it? You can feel how cold it's got."]],
carp:[["Carpenter","New wall first, then the roof. If I stop hammering I start thinking, so I'm not stopping."]],
boss:[["Foreman","Planks to the saw! Stones to the new wall! Oh, Shadow. You're up. Good. That'll put some heart in them."]],
plank:[["Builder","Coming through! Heavy! This lot's for the saw."]],
bucket:[["Water carrier","Well's still good. This one's for the healers' house. Clean water for the wounded."]],
sweep:[["Sweeper","It's silly, isn't it? Half the roofs are gone and I'm sweeping. But it's our square."]],
sad:[["Old cat","Sixty winters that light burned over my house. What's the point in building it all again?"],[S_,"Leave the door open. I'll be back with the others."],["Old cat","...You really mean that."]],
fish:[["Fishmonger","Hounds flattened the roof and never touched the fish. No taste at all. Take one for the road.",{heal:1}]],
fish2:[["Fishmonger","Eat while it's cold. Everything's cold."]],
lamp:[["Lamplighter","It won't bring the Light back. But nobody should have to pray in the dark."]],
rock:[["Young mother","He slept through all of it. Can you believe that? Every bit of it."],["Young mother","I'd like him to grow up under a barrier. If that's a thing you can still do."]],
frame:[["Older sister","It was the only picture we had of all of us."],[S_,"Keep the pieces."]],
wave:[["Neighbour","That's the Hanakos gone. Three houses empty on this side now."]],
stone1:[["Stonemason","One stone at a time. That's how it went up, and that's how it goes up again."]],
monk:[["Shrine keeper","I lit this lantern from the Ninth Light every evening. Tonight I had to use a match."],["Shrine keeper","The bowls on the mountain are older than this shrine. He may not even know they're there."]],
mother:[["Mother","We're leaving at first light. I can't put her to bed under a hole in the roof and tell her it's safe."],[S_,"I understand."],["Mother","If you do bring it back... send word down the valley."]],
father:[["Father","Built this place with my own paws. Now I'm deciding which half of it fits on a cart."]],
kitten:[["Kitten","I'm bringing Mister Fish. Mum says there's no barrier where we're going either, so what's the difference?"]],
leave:[["Villager","Don't try to stop us, Shadow. There's nothing left to stay for."]],
leave2:[["Wounded traveller","There's a doctor over the pass. We'll come back if the lights do."]],
hug:[["Two sisters","We thought we'd lost each other. We're all right. We're all right now."]],
warm:[["Night watch","Sit if you like. No? Didn't think so. You never could sit still."]],
saw:[["Carpenter's mate","Measure twice, cut once, cry later. That's the plan."]],
end:[["","Past the gate, stone steps wind down the mountain. Someone has kept the lanterns lit."],[S_,"Hold on, Mochi."]],
cart:[["","A cart from the village, still loaded when it stopped. Whoever was pulling it ran the rest of the way."]],
bridge:[["","The river is loud and freezing. Down here it's the only thing making a sound."],[S_,"Mochi used to fish off this bridge. He never caught a thing. Never got his paws wet, either."]],
camp:[["","Cold ashes, and paw prints that go in circles. Somebody hid down here and waited for the noise to stop."],["","They left in a hurry. There are a few coins in the snow."]],
torii:[["","The old gate leans over the road. The claw marks on it are higher than any cat can reach."],[S_,"He came this way."]],
notyet:[[S_,"Not yet. He still has pieces of me out here. All four, then I go."]],
bowl1:[["","A Purification Bowl. The full moon is in the water, but there's no moon in the sky."],[S_,"...The light in the water knows me."]],
bowl3:[["","The cold goes all the way through him, and every ache goes with it."],["","If he falls, he'll wake here."]],
iron0:[["","Iron bars, each one thicker than a tail. They do not move."],[S_,"He has the key. Of course he does."]],
iron1:[["","The key is heavy and still warm. It turns."]],
iron3:[["","Locked. The key must be where he fell."]],
iron2:[["","The road goes on into the dark. Chapter Two starts here."],[S_,"Soon."]],
mochi1:[["Mochi","I'm fine. Really. Is there anything left of that fish?"]],
reunion0:[["???","...Shadow?"]],
reunion:[["Mochi","It IS you! I heard fighting, and I thought, nobody else is that rude to a guard dog."],[S_,"Can you walk?"],["Mochi","Walk? I can run. I can eat. Did you bring anything to eat?"],[S_,"A fish. I ate it."],["Mochi","...Biscuit and Cloud are alive, Shadow. They took them down the river past the lower bridge, where the snow gives way to forest."],[S_,"Then that's where we're going."],["Mochi","Together this time."]],
whole:[["","The four shards turn in the air, slow, and find each other."],[S_,"There you are.",{spark:1}],[S_,"Now let's see him smile."]]};

/* ---------- who stands where (map pixels) ---------- */
const N=(sh,x,y,talk,o={})=>Object.assign({sh,x,y,talk,fl:1,ph:Math.random()*9},o);
/* The wounded traveller pair used the old village exit. Keep their art, dialogue and route on the bench until a new path is authored. */
const VILLAGE_LIMP_ENABLED=false;
const CAST={
stair:()=>[],
village:()=>[N("sweep",765,500,"sweep"),N("carp",955,268,"carp",{fl:1}),N("boss",884,350,"boss",{fl:1}),N("sad",440,384,"sad"),N("fish",1060,440,"fish",{fl:1}),
  N("plank",1035,400,"plank",{path:[[704,800],[712,640],[640,540],[622,420],[590,306],[548,262]],sp:50,wait:[2.5,1.4],inn:[1,0],job:(e,n)=>{n.empty=e;if(e){const J=STORY.job;J.wood=Math.min(9,J.wood+2);stPuff(496,232);stTap(496,232,150)}}}),
  N("bucket",386,566,"bucket",{path:[[386,566],[404,470],[368,404],[352,326],[312,296],[302,280]],sp:52,wait:[2.2,6],inn:[0,1],job:(e,n)=>{n.empty=e;if(!e){stTap(330,548,520);for(let i=0;i<8;i++)P({x:SX+346+rnd(-8,8),y:SY+548,vx:rnd(-50,50),vy:rnd(-110,-40),grav:380,life:.5,size:3,col:"#9fd0ff",shape:"q"})}}}),
  ...(STORY_SHEETS.cart?[N("cart",1376,590,"leave",{path:[[1376,590],[900,560],[700,610],[694,790]],sp:34,once:1,wait:5,back:-1})]:[]),
  ...(VILLAGE_LIMP_ENABLED&&STORY_SHEETS.limp?[N("limp",1376,606,"leave2",{path:[[1376,606],[930,585],[712,630],[700,800]],sp:27,once:1,wait:7,t0:3,back:-1})]:[]),
  ...(STORY_SHEETS.hug?[N("hug",874,536,"hug"),N("warm",470,560,"warm"),N("saw",572,240,"saw"),...(STORY_SHEETS.wave?[N("wave",900,640,"wave",{fl:-1})]:[]),N("stone",930,482,"stone1",{path:[[930,482],[930,400],[990,306]],sp:30,wait:[1.6,1.6],job:(e,n)=>{n.empty=e;if(e){STORY.job.stones=Math.min(8,STORY.job.stones+1);stPuff(1015,276);stTap(1015,276,90)}}})]:[])],
shrine:()=>[N("monk",860,470,"monk",{fl:-1}),...(STORY_SHEETS.lamp?[N("lamp",1010,560,"lamp",{fl:-1}),N("rock",355,520,"rock")]:[])],
shelter:()=>[N("bucket",687,512,"bucket",{t0:1.5,path:[[687,512],[690,420],[716,384]],sp:46,wait:[8,2.4],inn:[1,0],job:(e,n)=>{n.empty=e;if(e){stTap(652,370,520);for(let i=0;i<14;i++)P({x:SX+660+rnd(-12,12),y:SY+346,vx:rnd(-60,60),vy:rnd(-150,-50),grav:420,life:.55,size:3,col:"#9fd0ff",shape:"q"})}}}),N("nurse",560,400,"nurse"),N("helper",830,420,"helper",{fl:1}),N("crutch",900,520,"crutch",{fl:-1}),N("cry",545,560,"cry"),
  ...(STORY_SHEETS.lie1?[N("lie1",345,385,"patient",{flat:1}),N("lie2",335,470,"patient2",{flat:1}),N("lie3",250,625,null,{flat:1}),N("sit",985,378,"patient2",{flat:1}),N("lie1",1115,620,"patient",{flat:1,fl:-1})]:[])],
home:()=>[N("father",500,455,"father",{still:1}),N("mother",850,440,"mother",{still:1}),N("kitten",930,455,"kitten",{still:1,small:1}),...(STORY_SHEETS.frame?[N("frame",570,345,"frame")]:[])]};
const SPOTS={village:[{x:510,y:192,r:44,talk:"blocked",name:"Look"},{x:306,y:428,r:46,talk:"board",name:"Read"},{x:1106,y:128,r:52,gate:1,name:"Take the gate road"}],
shrine:[{x:688,y:414,r:64,talk:"stone",name:"Look at the stone",key:"stone"},{x:800,y:560,r:46,talk:"claw",name:"Look at the marks"},{x:960,y:410,r:52,talk:"hole",name:"Look at the wall"}],shelter:[],home:[],
stair:[{x:585,y:112,r:50,back:1,name:"Go back to the village"},{x:478,y:512,r:52,talk:"cart",name:"Look at the cart"},{x:1148,y:446,r:62,talk:"bridge",name:"Look at the river"},{x:430,y:1030,r:74,talk:"camp",name:"Look at the ashes",key:"camp",coins:25},{x:1812,y:436,r:56,talk:"torii",name:"Look at the old gate"},{x:1778,y:1010,r:132,talk:"bowl1",name:"Drink from the bowl",key:"bowl",then:"bowl2"}]};

/* ---------- starting and leaving ---------- */
function startStory(want){
  if(NET.role)return false;STORY.load();const dev=want||(slots.find(q=>q.dev&&!isNet(q.dev))||{}).dev||(TOUCH.on?"touch":"kb0");
  slots.forEach((q,i)=>{q.dev=null;q.ready=false;joined[i]=false});Object.assign(slots[0],{dev,ch:2,cos:0,ready:true});joined[0]=true;
  newGame();Object.assign(STORY,{on:true,dev,title:null,slide:1,hold:false,px:null,py:null,flags:{},talk:null,near:null,fade:1,fadeTo:null,card:null,walk:null,prints:[],lit:{},been:new Set(),place:null,bowlT:null,mode:"intro",t:0,press:0,wk:15,seen:new Set(),look:null});
  const k=cats[0];k.lv=0;k.shield=false;k.pw=null;breakT=1e9;STORY.job={wood:3,boards:1,hits:0,stones:2,done:0,saw:0,fr:-1};STORY.elder=N("elder",792,226,"elder",{ghost:1,elder:1});stRoom("village",[686,440]);STORY.cam={x:SX+686,y:SY+400,z:1.7};return true}
function endStory(){STORY.talk=null;STORY.card=null;STORY.fadeTo=null;toMenu();STORY.on=false;stBounds(false);slots.forEach(q=>q.dev=null);resetProps()}
/* villagers sent away for now, to keep the square clear: foreman, night watch, carpenter, his mate at the saw, stone carrier, the traveller with the cart, fish seller, wood carrier; and the bonfire by the shrine.
   The list is in maps.js, and the map editor can bring each one back; their benches and heaps, marked with the same name, come and go with them. */
const AWAY=new Set(MK.data.away);
/* the arena limits in game.js grow to fit the area, and go back when the story ends */
function stBounds(on){AX1=on?Math.max(WW-70,SX+rw()):WW-70;AY1=on?Math.max(WH-62,SY+rh()):WH-62}
function stRoom(room,at){STORY.room=room;stBounds(true);const R=ROOMS[room],k=cats[0],p=at||R.spawn;k.x=SX+p[0];k.y=SY+p[1];k.vx=k.vy=0;k.dash=0;k.rush=null;STORY.npcs=CAST[room]().filter(n=>room==="timber"?!MK.data.rooms.timber.away.includes(n.sh):!AWAY.has(n.sh));if(room=="village"&&STORY.elder)STORY.npcs.push(STORY.elder);
  debris=[];parts=[];fxs=[];waves=[];ghosts=[];drops=[];dogs=[];spawnQ=0;STORY.prints=[];STORY.px=null;STORY.place=null;STORY.been=STORY.been||new Set();stProps();STORY.cam.x=k.x;STORY.cam.y=k.y-30}
/* villagers and foreground pieces ride along in the game's own depth sorting */
function stProps(){const R=ROOMS[STORY.room],q=o=>Object.assign({t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false},o);
  props=STORY.npcs.map(n=>q({n,get x(){return SX+n.x},get y(){return SY+n.y-(n.flat?60:0)},f:()=>stNpc(n)})).map((p,i)=>{const n=STORY.npcs[i];Object.defineProperty(p,"x",{get:()=>SX+n.x,set(){}});Object.defineProperty(p,"y",{get:()=>SY+n.y-(n.flat?60:0),set(){}});return p})
  .concat(R.front.map(c=>q({x:-9999,y:SY+c.b,f:()=>{g.save();g.beginPath();c.p.forEach((a,i)=>i?g.lineTo(SX+a[0],SY+a[1]):g.moveTo(SX+a[0],SY+a[1]));g.clip();g.drawImage(STORY.img[STORY.room],SX,SY,rw(),rh());g.restore()}})),(R.over||[]).map(o=>q({x:-9999,y:SY+o[6],f:()=>stOver(o)})),
    R.fires.filter(f=>f[3]&&!AWAY.has(f[4])).map(f=>q({x:-9999,y:SY+f[1]+4,f:()=>stFire(f)})),(THINGS[STORY.room]||[]).filter(o=>!AWAY.has(o[3])).map(o=>q({x:-9999,y:SY+o[1],f:()=>o[2](SX+o[0],SY+o[1])})))}
/* a tree or stone in front of Shadow; a tall one thins out while he is behind it, so he is never lost */
function stOver(o){const k=cats[0],z=2,x=SX+o[4],y=SY+o[5],w=o[2]*z,h=o[3]*z;if(Math.abs(x+w/2-cam.x)>w/2+W/2/cam.z+30||Math.abs(y+h/2-cam.y)>h/2+H/2/cam.z+30)return;
  const hid=h>130&&w>80&&k.y<SY+o[6]&&k.y-20>y&&k.x>x+w*.08&&k.x<x+w*.92&&k.y-24>y+Math.abs(k.x-x-w/2)/(w/2)*h*.5;o.a=lerp(o.a==null?1:o.a,hid?.5:1,.12);
  g.save();g.globalAlpha=o.a;g.imageSmoothingEnabled=false;g.drawImage(STORY.img[STORY.room+"_over"],o[0],o[1],o[2],o[3],x,y,w,h);g.restore()}
/* grown villagers stand as tall as Shadow; kittens stay little, and cats in bed still fit the bed */
const BIG={kitten:.92,cry:1,father:1.14,mother:1.14,elder:1.16,elderwalk:1.16,lie1:1.12,lie2:1.12,lie3:1.12,sit:1.16},stBig=n=>BIG[n.sh]||1.28;
function stNpc(n){if(n.hide)return;let S=STORY_SHEETS[n.sh],im=STORY.img["n_"+n.sh];if(!S||!im.complete)return;if(n.empty){if(n.sh=="bucket")[S,im]=handsFree();else{S=STORY_SHEETS[n.sh+"free"]||S;im=STORY.img["n_"+n.sh+"free"]||im}}const s=S.s*stBig(n),fr=n.still||(n.path&&n.wt>0)?0:Math.floor(time*(n.fps||S.fps||11)+n.ph*3)%S.n,br=n.still||n.wt>0?1+Math.sin(time*2.4+n.ph)*.012:1;
  if(!n.flat)shadow(SX+n.x,SY+n.y+3,24*stBig(n),.42);g.save();g.translate(SX+n.x,SY+n.y+6);g.scale((n.fl*(S.dir||1)),br);g.drawImage(im,fr*S.w,0,S.w,S.h,-S.cx*s,-S.by*s,S.w*s,S.h*s);g.restore()}

/* ---------- the villagers' work: props drawn at the map's own pixel size, twice as big on screen ---------- */
const WD={o:"#170d14",d:"#4a2b26",m:"#6d4333",l:"#8e5f43",h:"#b58a62"},ST={o:"#14131d",d:"#3d3f50",m:"#5d6072",l:"#858999",h:"#aab0bd"};
const beam=(r,x,y,w,h=5)=>{r(x,y,w,h,WD.o);r(x+1,y+1,w-2,h-2,WD.m);r(x+1,y+1,w-2,1,WD.h);r(x+1,y+h-2,w-2,1,WD.d);for(let i=x+5;i<x+w-3;i+=9)r(i,y+2,3,1,WD.d)},
 post=(r,x,y,h,w=4)=>{r(x,y,w,h,WD.o);r(x+1,y+1,w-2,h-2,WD.m);r(x+1,y+1,1,h-2,WD.h)},
 rock=(r,x,y,w,h)=>{r(x+1,y,w-2,h,ST.o);r(x,y+1,w,h-2,ST.o);r(x+1,y+1,w-2,h-2,ST.m);r(x+2,y+1,w-4,1,ST.h);r(x+1,y+2,2,1,ST.l);r(x+1,y+h-2,w-2,1,ST.d)},
 logEnd=(r,x,y)=>{r(x+2,y,5,9,WD.o);r(x,y+2,9,5,WD.o);r(x+1,y+1,7,7,WD.o);r(x+2,y+1,5,7,WD.l);r(x+1,y+2,7,5,WD.l);r(x+3,y+2,3,1,WD.h);r(x+3,y+3,3,3,WD.d);r(x+4,y+4,1,1,WD.h)};
const ART={
 bench:[36,20,r=>{post(r,4,8,11);post(r,28,8,11);r(8,14,20,1,WD.o);r(8,13,20,1,WD.d);beam(r,0,4,36,6);beam(r,7,1,22,4);r(12,0,1,2,"#d5dae4");r(23,0,1,2,"#d5dae4")}],
 deck:[62,17,r=>{for(const x of[3,29,55])r(x,12,4,5,WD.o),r(x+1,12,2,4,WD.d);r(0,0,62,14,WD.o);for(let i=0;i<3;i++){r(1,1+i*3,60,3,i%2?WD.d:WD.m);r(1,1+i*3,60,1,i%2?WD.m:WD.l);r(14+i*13,1+i*3,1,3,WD.o)}r(1,10,60,3,WD.d);r(1,10,60,1,WD.l);for(const[x,y]of[[34,3],[39,6],[44,4],[48,7],[41,8],[30,7],[52,5]])r(x,y,3,1,"#d8b184")}],
 stump:[18,22,r=>{r(1,9,16,12,WD.o);r(2,10,14,10,WD.d);r(4,14,1,6,WD.o);r(10,13,1,6,WD.o);r(1,7,16,5,WD.o);r(2,8,14,3,WD.h);r(5,9,8,1,WD.m);for(let i=0;i<7;i++)r(8+i,7-i,2,2,WD.l);r(5,3,5,5,ST.o);r(6,4,3,3,ST.h)}],
 tub:[38,24,r=>{r(1,5,36,15,WD.o);r(3,20,32,2,WD.o);r(6,22,26,1,WD.o);r(2,8,34,11,WD.m);r(4,19,30,2,WD.d);for(let x=6;x<35;x+=5)r(x,9,1,11,WD.d);r(2,11,34,2,ST.l);r(2,12,34,1,ST.d);r(3,17,32,1,ST.l);r(4,1,30,1,WD.o);r(2,2,34,1,WD.o);r(1,3,36,6,WD.o);r(4,2,30,7,WD.l);r(2,4,34,4,WD.l);r(5,3,28,5,"#2c4f86");r(4,4,30,3,"#3f6ea8");r(7,4,22,2,"#6fa6dc")}],
 fireback:[52,22,r=>{for(const[x,y,w]of[[4,5,9],[13,2,9],[22,1,9],[31,2,9],[40,5,9]])rock(r,x,y,w,6);r(8,8,36,11,"#120a10");for(let i=0;i<24;i++){r(8+i,9+Math.floor(i/3),5,4,WD.o);r(9+i,10+Math.floor(i/3),3,2,"#3a1f1c")}for(let i=0;i<24;i++){r(39-i,9+Math.floor(i/3),5,4,WD.o);r(40-i,10+Math.floor(i/3),3,2,i%5<2?"#c8502a":"#4a2620")}}],
 firefront:[56,16,r=>{beam(r,10,4,36,5);r(13,5,4,2,"#ff8a3c");r(24,6,6,1,"#ffb050");r(35,5,5,2,"#e8602c");for(const[x,y,w]of[[1,2,9],[7,7,10],[17,9,11],[28,9,11],[39,7,10],[46,2,9]])rock(r,x,y,w,7)}]};
for(let n=0;n<=9;n++)ART["pile"+n]=[44,30,r=>{post(r,0,6,24,3);post(r,41,6,24,3);const P=[[4,20],[13,20],[22,20],[31,20],[8,12],[17,12],[26,12],[13,4],[22,4]];for(let i=0;i<n;i++)logEnd(r,P[i][0]+.5|0,P[i][1])}];
/* the new shrine wall: a frame, boards nailed on from the bottom, a row of stones at its foot */
for(let n=0;n<=8;n++)ART["wall"+n]=[42,44,r=>{for(let i=0;i<n;i++){const y=35-i*4;r(3,y,36,4,WD.o);r(4,y,34,3,i%2?WD.m:"#7a4d3a");r(4,y,34,1,WD.l);r(5,y+1,1,1,"#d5dae4");r(36,y+1,1,1,"#d5dae4")}post(r,0,1,43,5);post(r,37,1,43,5);post(r,19,4,n>7?0:36,4);beam(r,0,0,42,6)}];
for(let n=0;n<=8;n++)ART["foot"+n]=[52,13,r=>{for(let i=0;i<n;i++)rock(r,i<5?i*10:5+(i-5)*13,i<5?5:0,i<5?11:12,i<5?8:7)}];
const ARTC={};function stArt(n,x,y,z=2){const a=ART[n];let k=ARTC[n];if(!k){const[q,c]=mkc(a[0],a[1]);a[2]((x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)});k=ARTC[n]=q}g.imageSmoothingEnabled=false;g.drawImage(k,Math.round(x-a[0]*z/2),Math.round(y-a[1]*z),a[0]*z,a[1]*z)}
/* the stone from the stonemason's own picture, for the heap he works from */
function stRock(x,y,s=1.31){let k=ARTC.rock;if(!k){const[q,c]=mkc(28,24);c.beginPath();c.ellipse(14,12,13.6,11.4,0,0,TAU);c.clip();c.drawImage(STORY.img.n_stone,24,16,28,24,0,0,28,24);k=ARTC.rock=q}g.imageSmoothingEnabled=false;g.drawImage(k,x-14*s,y-24*s,28*s,24*s)}
const THINGS={
village:[[955,277,(x,y)=>stArt("bench",x,y+6),"carp"],[1022,262,(x,y)=>{shadow(x,y+6,40,.35);stArt("wall"+STORY.job.boards,x,y+8)},"carp"],[1022,274,(x,y)=>stArt("foot"+STORY.job.stones,x,y+6),"carp"],
  [572,232,(x,y)=>stArt("deck",x+4,y+26),"saw"],[632,250,(x,y)=>{shadow(x,y+2,18,.4);stArt("stump",x,y+4)},"saw"],[496,236,(x,y)=>{shadow(x,y+2,42,.4);stArt("pile"+STORY.job.wood,x,y+4)},"plank"],
  [960,484,(x,y)=>{shadow(x,y+3,36,.4);stRock(x-20,y+4);stRock(x+20,y+4);stRock(x,y-12);stRock(x+2,y+9)},"stone"]],
shelter:[[652,372,(x,y)=>{shadow(x,y+2,38,.4);stArt("tub",x,y+6);g.fillStyle="#cfe8ff";g.globalAlpha=.7;for(let i=0;i<3;i++){const u=(time*.5+i/3)%1;g.fillRect(Math.round(x-22+i*15+u*8),y-34+(i%2)*2,6,2)}g.globalAlpha=1}]]};
/* the water carrier on the way back: the same picture with the water gone from the bucket (the wood and stone cats have pictures of their own for this) */
let FREE=null;function handsFree(){if(FREE)return FREE;const S=STORY_SHEETS.bucket,[k,c]=mkc(S.w*S.n,S.h);c.drawImage(STORY.img.n_bucket,0,0);const m=c.getImageData(0,0,k.width,k.height),d=m.data;
  for(let o=0;o<d.length;o+=4)if(d[o+3]&&d[o+2]>d[o]+14&&d[o+2]>70){d[o]=38;d[o+1]=24;d[o+2]=26}
  c.putImageData(m,0,0);return FREE=[S,k]}
/* sounds of work are quiet, and only heard close by */
function stTap(x,y,f){const k=cats[0],q=Math.hypot(k.x-SX-x,k.y-SY-y);if(q>330||STORY.talk||STORY.mode!="play")return;const v=1-q/330;noise(.045,.028*v,f*9);tone(f,.05,"triangle",.03*v,-f*.4)}
function stPuff(x,y){for(let i=0;i<8;i++)P({x:SX+x+rnd(-26,26),y:SY+y+rnd(-4,6),vx:rnd(-40,40),vy:rnd(-50,-10),life:rnd(.4,.8),size:rnd(3,6),col:"#cfd6e6"})}
/* the hammer comes down four times in each loop of the carpenter's picture; ten good knocks nail on one board */
function stJobs(dt){const J=STORY.job,c=STORY.npcs.find(n=>n.sh=="carp"),s=STORY.npcs.find(n=>n.sh=="saw");
  if(c){const S=STORY_SHEETS.carp,f=Math.floor(time*(S.fps||11)+c.ph*3)%S.n;if(f!=J.fr&&[5,12,19,27].includes(f)){const x=c.x+(f==5||f==27?-4:4);for(let i=0;i<4;i++)P({x:SX+x,y:SY+c.y-36,vx:rnd(-90,90),vy:rnd(-110,-20),grav:300,life:.3,size:2.5,col:i%2?"#ffd98a":"#d8b184",shape:"q"});stTap(c.x,c.y,430+(f&1)*70);
      if(J.boards<8&&++J.hits>=10){J.hits=0;J.boards++;for(let i=0;i<6;i++)P({x:SX+1022+rnd(-34,34),y:SY+262-J.boards*8+rnd(-4,4),vx:rnd(-30,30),vy:rnd(-50,0),life:.5,size:3,col:"#d8b184"})}}J.fr=f}
  /* a finished wall is carried off to the shrine and the next one begins */
  if(J.boards>=8&&(J.done+=dt)>16){J.done=0;J.boards=0;J.stones=1;stPuff(1022,262);stPuff(1022,232)}
  if(!s&&J.wood>5&&(J.saw+=dt)>20){J.saw=0;J.wood--}
  if(s&&J.wood>0){if((J.saw+=dt)>15){J.saw=0;J.wood--;stTap(s.x,s.y,200)}if(Math.random()<dt*7)P({x:SX+s.x+26+rnd(-8,8),y:SY+s.y-10,vx:rnd(-10,40),vy:rnd(-40,0),grav:200,life:.5,size:2.5,col:"#e0bd8c",shape:"q"})}}

/* ---------- fire ---------- */
/* One looping blaze, worked out once at the size of the map's own pixels: rising noise bends and tears three tongues of flame, then heat picks the colour. */
const FIRE={w:46,h:60,n:60,fps:22,sheet:null};
function fireSheet(){if(FIRE.sheet)return FIRE.sheet;const{w,h,n}=FIRE,[k,x]=mkc(w*n,h),im=x.createImageData(w*n,h),R=[];let sd=7;for(let i=0;i<4096;i++){sd=(sd*16807)%2147483647;R.push(sd/2147483647)}
  const at=(X,Y,o)=>R[((X&15)+(Y&15)*16+o*256)&4095],sm=t=>t*t*(3-2*t),nz=(X,Y,o)=>{const a=Math.floor(X),b=Math.floor(Y),u=sm(X-a),v=sm(Y-b);return lerp(lerp(at(a,b,o),at(a+1,b,o),u),lerp(at(a,b+1,o),at(a+1,b+1,o),u),v)};
  const T=[[-.02,.27,1,0],[-.46,.17,.6,2.1],[.42,.18,.7,4.2]],C=[[.05,96,20,22,150],[.13,168,34,20,225],[.25,222,70,20,250],[.4,245,122,28,255],[.58,255,178,48,255],[.78,255,224,110,255],[1.02,255,248,206,255]];
  for(let f=0;f<n;f++){const p=f/n;for(let j=0;j<h;j++){for(let i=0;i<w;i++){const X=(i+.5)/w*2-1,up=(h-1-j)/(h-1)-.05*X*X-.035*nz(X*6+30,p*8,5);if(up<0)continue;
    const sway=(nz(3+X*.8,up*2.6-p*16,1)-.5)*.62*up+(nz(9+X*2.4,up*6-p*32,2)-.5)*.26*Math.min(1,up*2);let b=0;
    for(const[c,r,t,a]of T){const top=t*(.84+.12*Math.sin(p*TAU*3+a)+.07*Math.sin(p*TAU*7+a*2)),q=up/top;if(q>=1.15)continue;const wd=r*(up<.1?.72+up*2.8:1)*Math.pow(Math.max(0,1.15-q),.72),d=Math.abs(X+sway-c*(1-up*.75))/Math.max(.02,wd);b=Math.max(b,(1-d*d)*(1.18-q*.72))}
    if(up<.2&&Math.abs(X)<.74)b=Math.max(b,(1-(X/.74)**2)*(1.12-up*5.2));/* the bed the tongues rise from */
    const tear=nz(X*4.2+20,up*5.5-p*32,3)*.62+nz(X*8+5,up*11-p*48,4)*.38;let v=b-tear*(.22+up*1.02)+.1;if(up<.05)v-=(.05-up)*9;
    let c=null;for(const q of C)if(v>q[0])c=q;if(!c)continue;const o=(j*w*n+f*w+i)*4;im.data[o]=c[1];im.data[o+1]=c[2];im.data[o+2]=c[3];im.data[o+3]=c[4]}}}
  x.putImageData(im,0,0);return FIRE.sheet=k}
function stFire(f){const{w,h,n,fps}=FIRE,s=fireSheet(),x=SX+f[0],y=SY+f[1],fl=.5+.3*Math.sin(time*11+f[0])+.2*Math.sin(time*17.3),fr=Math.floor(time*fps)%n,z=2;
  g.save();g.translate(x,y+12);g.scale(1,.42);glow(0,0,f[2]*2.5,"#ff7a24",.34+.12*fl);g.restore();glow(x,y-26,f[2]*1.9,"#ff6a1f",.26+.1*fl);
  for(let i=0;i<5;i++){const u=(time*.17+i/5)%1;g.save();g.globalAlpha=.55;vfx(6,x+u*u*50+Math.sin(time*.8+i*2)*5,y-64-u*112,26+u*64,i+u*.8,.34*Math.sin(u*Math.PI));g.restore()}
  stArt("fireback",x,y+12);g.imageSmoothingEnabled=false;g.drawImage(s,fr*w,0,w,h,x-w*z/2,y+2-h*z,w*z,h*z);stArt("firefront",x,y+18);
  g.save();g.globalCompositeOperation="lighter";for(let i=0;i<11;i++){const r=.38+(i*37%11)/26,c=time*r+i*.37,u=c%1,m=Math.floor(c)*7+i,a=(m*53%17)/17-.5;g.globalAlpha=Math.min(1,(1-u)*1.8);g.fillStyle=u<.35?"#ffe08a":u<.7?"#ff9a34":"#d8401c";const e=u<.55&&i%3==0?4:2;g.fillRect(Math.round((x+a*40+Math.sin(u*7+m)*9*u+u*u*26)/2)*2,Math.round((y-18-u*(84+m*29%46))/2)*2,e,e)}g.restore()}

/* ---------- the running story ---------- */
let stIn={tp:false,x:0,y:0};
const _read=readPlayer;readPlayer=i=>{if(!STORY.on)return _read(i);if(i===1&&typeof COOP!=="undefined"&&COOP.active())return COOP.read(i)||readDev(null);let o=null,b=-1;
  // whichever controller is doing the most drives Shadow
  if(typeof COOP!=="undefined"&&COOP.active()){o=readDev(STORY.dev);slots[0].dev=STORY.dev}else for(const d of allDevs()){const q=readDev(d),m=Math.hypot(q.x,q.y),any=ACTS.some(n=>q[n+"p"]),s=m+(any?2:0)+(ACTS.some(n=>q[n])?1:0)+(d==STORY.dev?.1:0);if(any||m>.3)STORY.dev=d;if(s>b){b=s;o=q}}
  if(STORY.tapQ){STORY.tapQ=false;o.tp=o.okp=true}stIn=Object.assign({},o);if(cats[0].down)for(const n of ACTS)stIn[n]=stIn[n+"p"]=false;const lock=STORY.mode!="play"||STORY.talk||STORY.fadeTo||STORY.card||cats[0].down;if(lock&&o.tp&&!cats[0].down)stIn.okp=true;
  // the press that talks must not also swing or dodge
  if(stIn.okp&&(lock||STORY.near))STORY.hold=true;if(lock||STORY.hold){for(const n of ACTS)o[n]=o[n+"p"]=false;if(lock){o.x=o.y=o.ax=o.ay=0;o.run=false}}if(!stIn.ok&&!stIn.t)STORY.hold=false;return o};
/* a quick tap can begin and end between two frames, so taps are remembered; tapping the picture also moves the talk along */
addEventListener('pointerdown',e=>{if(!STORY.on||paused)return;const id=e.target.id;if(id=='bT'||(id=='c'&&(STORY.talk||STORY.card||STORY.mode=='wake'))){STORY.tapQ=true;if(e.pointerType=='touch')STORY.dev='touch'}},true);
const stKey=()=>{const f=devKind(STORY.dev);return f=="kb1"?"[/]":f=="pad"?pb("ok"):f=="touch"?"[Attack]":"[E]"};
const say=(id,then)=>{STORY.talk={L:Array.isArray(id)?id:TALK[id],i:0,c:0,then,t:0};stLine()};
function stLine(){const T=STORY.talk,l=T.L[T.i],o=l[2]||{};T.c=0;STORY.look=o.pan?{x:SX+o.pan[0],y:SY+o.pan[1],z:1.105}:null;const k=cats[0];
  if(o.spark){for(let i=0;i<14;i++)P({x:k.x+rnd(-20,20),y:k.y-30+rnd(-14,14),vx:rnd(-60,60),vy:rnd(-120,-20),grav:260,life:rnd(.3,.7),size:3,col:"#8a7ab8",shape:"q"});fxSpr(6,k.x+14,k.y-34,60,.7,{vy:-30});tone(320,.25,"triangle",.05,-240);noise(.2,.03,900)}
  if(o.heal){k.hp=Math.min(k.mhp,k.hp+o.heal);burst(k.x,k.y-30,"#8dffb0",14,150,{glow:true,life:.5,shape:"star"});tone(660,.15,"triangle",.05,300);STORY.flags.fish=1}}
function stStep(dt){const k=cats[0],F=STORY.flags;STORY.t+=dt;STORY.dt=dt;breakT=1e9;spawnQ=0;if(!window.AMBUSH)combo=0;const press=stIn.okp;
  // keep Shadow on the floor
  if(STORY.mode!="walk"&&STORY.px!=null&&STORY.room=="stair"){const a=STORY.px,b=STORY.py,dx=k.x-a,dy=k.y-b,n=Math.ceil(Math.hypot(dx,dy)/10);for(let i=1;i<=n;i++)if(isWet(a+dx*i/n-SX,b+dy*i/n-SY)&&!stFree(a+dx*i/n,b+dy*i/n)){k.x=a+dx*i/n;k.y=b+dy*i/n;break}}
  if(STORY.mode!="walk"&&!stFree(k.x,k.y)){const a=STORY.px,b=STORY.py;if(a!=null){if(STORY.room=="stair"){const mx=k.rush?k.rush.ux:stIn.x,my=k.rush?k.rush.uy:stIn.y;if(k.rush&&isWet(k.x-SX+mx*30,k.y-SY+my*30)){k.rush=null}if(Math.hypot(mx,my)>.3)stWet(k,mx,my)}const dx=k.x-a,dy=k.y-b;let ok=false;const sd=STORY.slide||1;// glance off walls and people instead of stopping dead
      for(const q of[.35,-.35,.75,-.75,1.15,-1.15,1.5,-1.5]){const r=q*sd,c=Math.cos(r),n=Math.sin(r),m=Math.max(.45,c),x=a+(dx*c-dy*n)*m,y=b+(dx*n+dy*c)*m;if(stFree(x,y)){k.x=x;k.y=y;STORY.slide=Math.sign(r);ok=true;break}}if(!ok){k.x=a;k.y=b;k.vx*=.5;k.vy*=.5}}}else if(Math.random()<.02)STORY.slide=1;STORY.px=k.x;STORY.py=k.y;
  for(const n of STORY.npcs){if(n.path)stWalk(n,dt)}if(STORY.room=="village")stJobs(dt);
  STORY.fade+=((STORY.fadeTo?1:0)-STORY.fade)*0;if(STORY.fadeTo){STORY.fade=Math.min(1,STORY.fade+dt*3.4);if(STORY.fade>=1){const f=STORY.fadeTo;STORY.fadeTo=null;f()}}else if(STORY.mode!="intro")STORY.fade=Math.max(0,STORY.fade-dt*2.6);
  // dialogue
  const T=STORY.talk;if(T){T.t+=dt;const s=T.L[T.i][1],c0=Math.floor(T.c);T.c=Math.min(s.length,T.c+dt*46);if(Math.floor(T.c)!=c0&&Math.floor(T.c)%3==0&&T.L[T.i][0])tone(T.L[T.i][0]==S_?250:T.L[T.i][0]==E_?190:330,.03,"square",.012);
    if(press&&T.t>.15){if(T.c<s.length)T.c=s.length;else if(++T.i<T.L.length)stLine();else{STORY.talk=null;STORY.look=null;STORY.hold=true;T.then&&T.then()}tone(520,.04,"triangle",.03)}return}
  if(STORY.card){STORY.card.t+=dt;if(STORY.card.t>3&&press){if(STORY.flags.ch1||STORY.flags.ch2){STORY.card=null;STORY.mode="play";STORY.look=null;STORY.hold=true;ENDG.on=false;C2.sc=null;if(STORY.room=="timber"&&STORY.flags.ch2&&!STORY.npcs.some(n=>n.sh=="biscuit"))STORY.npcs.push(N("biscuit",5960,800,"c2bis"));svWrite(true)}else endStory()}return}
  if(STORY.mode=="intro"){const e=STORY.elder,t=STORY.t;k.x=SX+686;k.y=SY+440;k.inv=0;STORY.look={x:SX+690,y:SY+410,z:1.62};
    if(t>4.6)STORY.fade=1-clamp((t-4.6)/.5,0,1)*.55+(t>5.3?clamp((t-5.3)/.25,0,1)*.55:0)-(t>5.9?clamp((t-5.9)/1.1,0,1):0);
    if(t>4.4&&!e.go){e.go=true;e.x=800;e.y=262;e.sh="elderwalk"}
    if(e.go&&!e.there){const dx=764-e.x,dy=424-e.y,q=Math.hypot(dx,dy),v=52*dt;e.fl=-1;if(q<v+1){e.there=true;e.sh="elder"}else{e.x+=dx/q*v;e.y+=dy/q*v}}
    if(e.there&&t>7){STORY.mode="wake";STORY.fade=0;STORY.t=0}return}
  if(STORY.mode=="wake"){const want=[15,12.4,8.6,3.9][STORY.press];STORY.wk+=(want-STORY.wk)*(1-Math.exp(-dt*5));if(press&&STORY.press<3&&Math.abs(STORY.wk-want)<.7){STORY.press++;burst(k.x,k.y+4,"#dfe8ff",10,120,{life:.5,size:4});tone(160+STORY.press*70,.16,"triangle",.06,60);addShake(2)}
    if(STORY.press==3&&STORY.wk<4.2){STORY.mode="play";k.fx=1;k.fy=.4;k.still=0;ring(k.x,k.y,80,"#dfe8ff");SFX.revive&&SFX.revive();say("wake",()=>{F.woke=1;hpTip("One heart left","When it pounds, the next hit drops you.","heart");STORY.elder.ghost=0;STORY.title=0})}return}
  if(STORY.title!=null){STORY.title+=dt;if(STORY.title>4.5)STORY.title=null}
  if(STORY.room=="stair")stTrail();if(STORY.room=="pass")psTrail();
  if(STORY.mode=="walk"){STORY.near=null;const w=STORY.walk,p=w.path[w.i],dx=p[0]-w.x,dy=p[1]-w.y,q=Math.hypot(dx,dy),v=118*dt;if(q<=v){[w.x,w.y]=p;if(++w.i>=w.path.length){STORY.mode="play";STORY.walk=null;k.vx=k.vy=0;w.then&&w.then();return}}else{w.x+=dx/q*v;w.y+=dy/q*v;k.vx=dx/q*118;k.vy=dy/q*118;k.fx=dx/q;k.fy=dy/q}k.x=STORY.px=SX+w.x;k.y=STORY.py=SY+w.y;return}
  // what is close enough to use
  let best=null,bd=1e9;const mx=k.x-SX,my=k.y-SY,see=(x,y,r,o)=>{const q=Math.hypot(mx-x,(my-y)*1.25);if(q<r&&q<bd){bd=q;best=o}};
  for(const n of STORY.npcs)if(!n.hide&&n.talk)see(n.x,n.y,n.flat?176:62,{n,name:"Talk",x:n.x,y:n.y-(n.flat?46:16+76*stBig(n))});
  for(const s of SPOTS[STORY.room])if(!s.when||s.when(STORY.flags))see(s.x,s.y,s.r,{s,name:s.name,x:s.x,y:STORY.room=="stair"?Math.min(s.y-116,my-108):s.y-74});
  for(const d of ROOMS[STORY.room].doors){if(d.auto){if(Math.hypot(mx-d.x,my-d.y)<(d.y>600?30:26)&&stIn.y>.2&&!STORY.fadeTo){stGo(d);return}}see(d.x,d.y,46,{d,name:d.name,x:d.x,y:d.y-84})}
  STORY.near=best;if(!best||!press||STORY.fadeTo)return;
  if(best.d)stGo(best.d);else if(best.s){const s=best.s;if(s.gate){if(!F.stone)say("gate0");else if(F.road)stDown();else say("end",()=>{F.road=1;stDown()})}else if(s.act)s.act();else if(s.back)stGo({to:"village",at:[1106,150]});else if(s.key=="bowl")stDrink(s);else if(s.iron){if(F.ch1)say("iron2");else if(F.amb_maw&&F.ironkey)say("iron1",chGate);else if(F.amb_maw)say("iron3");else say("iron0")}else say(s.then&&F[s.key]?s.then:s.talk,()=>{if(s.key&&!F[s.key]){F[s.key]=1;SFX.perfect&&SFX.perfect();if(s.coins)stCoins(s)}})}
  else{const n=best.n;if(!n.path&&n.sh!="fish")n.fl=n.face0?n.fl:n.fl;if(!STORY.seen.has(n.talk)&&!n.elder){STORY.seen.add(n.talk)}k.fx=n.x>mx?1:-1;k.fy=.3;n.wt=n.path?Math.max(n.wt||0,.1):n.wt;STORY.held=n;
    say(n.elder?TALK.elder[F.stone?1:0]:n.talk=="fish"&&F.fish?"fish2":n.talk)}}
/* Shadow walks a set path by himself: onto the stair, and off the bottom of it */
function stAuto(path,then){STORY.walk={x:path[0][0],y:path[0][1],i:1,path,then};STORY.mode="walk";const k=cats[0];k.x=STORY.px=SX+path[0][0];k.y=STORY.py=SY+path[0][1]}
function stDown(){SFX.dash&&SFX.dash();noise(.6,.03,400);STORY.near=null;STORY.title=null;STORY.fadeTo=()=>{const first=!STORY.flags.stair;STORY.flags.stair=1;stRoom("stair",[600,30]);STORY.cam.x=SX+660;STORY.cam.y=SY+MH;STORY.cam.y=SY+200;stAuto([[612,20],[560,92],[505,140],[450,172]],()=>{});if(first)STORY.title=0}}
/* lanterns flare as he passes them, his paws leave prints in the snow, and the lowest steps lead on */
function stTrail(){const k=cats[0],x=k.x-SX,y=k.y-SY,L=ROOMS.stair.lamps,P0=STORY.prints,l=P0[P0.length-1];
  L.forEach((q,i)=>{if(STORY.lit[i]==null&&Math.hypot(x-q[0],(y-q[1]-44)*1.2)<112){STORY.lit[i]=time;tone(520+i*36,.35,"triangle",.028,60);for(let n=0;n<9;n++)P({x:SX+q[0]+rnd(-8,8),y:SY+q[1]+rnd(-6,6),vx:rnd(-26,26),vy:rnd(-70,-18),life:rnd(.5,1.2),size:rnd(2,4),col:pick(["#ff9a34","#ffd98a","#ff7a24"]),glow:true})}});
  if(!l||Math.hypot(l.x-x,l.y-y)>17){const a=l?Math.atan2(y-l.y,x-l.x):0,s=P0.length&1?1:-1;if(Math.hypot(k.vx,k.vy)>20)P0.push({x,y,px:x-Math.sin(a)*5*s,py:y+4+Math.cos(a)*3*s,t:time});if(P0.length>90)P0.shift()}
  if(STORY.mode!="play"||STORY.talk||STORY.fadeTo||STORY.card)return;
  for(const q of PLACES)if(!STORY.been.has(q[3])&&Math.hypot(x-q[0],y-q[1])<q[2]){STORY.been.add(q[3]);STORY.place={n:q[3],t:0};tone(392,.5,"triangle",.03,120);break}
  if(STORY.place&&(STORY.place.t+=STORY.dt||.016)>3.4)STORY.place=null;
}
/* names that come up the first time Shadow walks into a place */
const PLACES=[[1500,455,150,"The far bank"],[1812,430,130,"The leaning gate"],[1100,1028,110,"The low bridge"],[430,1030,190,"The hideout under the pines"],[1778,1050,210,"The Purification Bowl"]];
function stCoins(s){SAVE.found=SAVE.found||{};if(SAVE.found[s.key])return;SAVE.found[s.key]=1;bank(s.coins);for(let i=0;i<10;i++)P({x:SX+s.x+rnd(-24,24),y:SY+s.y-10,vx:rnd(-60,60),vy:rnd(-190,-80),grav:380,life:.8,size:4,col:"#ffd24a",glow:true});floatText(cats[0].x,cats[0].y-70,"+"+s.coins,"#ffe27a",true);SFX.coin&&SFX.coin()}
/* the bowl heals and keeps his place; it gives no power */
function stBowl(){const k=cats[0],x=SX+1778,y=SY+1016;addShake(2);fxSpr(8,x,y-26,190,.7,{grow:.6,vy:-60});fxSpr(8,x-44,y-10,110,.55,{grow:.7,vy:-40});fxSpr(8,x+44,y-10,110,.6,{grow:.7,vy:-40});ring(x,y,230,"#bfe4ff",.9,4);burst(k.x,k.y-30,"#cfe6ff",26,220,{glow:true,life:.8,shape:"star"});tone(523,.5,"triangle",.05,260);tone(784,.8,"triangle",.04,200)}
function stGo(d){SFX.dash&&SFX.dash();noise(.12,.04,500);STORY.near=null;STORY.title=null;STORY.fadeTo=()=>stRoom(d.to,d.at)}
function stWalk(n,dt){const k=cats[0];if(n.t0>0){n.t0-=dt;n.hide=true;return}if(STORY.talk&&STORY.held===n)return;if(n.wt>0){n.wt-=dt;if(n.wt>0)return;if(n.hide){if(!n.once&&Math.hypot(k.x-SX-n.x,k.y-SY-n.y)<70)return void(n.wt=.3);n.hide=false}}
  if(n.i==null){n.i=1;n.d=1;[n.x,n.y]=n.path[0]}const p=n.path[n.i],dx=p[0]-n.x,dy=p[1]-n.y,q=Math.hypot(dx,dy),v=n.sp*dt;if(Math.hypot(k.x-SX-n.x-dx/(q||1)*30,k.y-SY-n.y-dy/(q||1)*18)<34)return void(n.wt=.12);
  if(Math.abs(dx)>6)n.fl=dx>0?1:-1;if(q<=v){n.x=p[0];n.y=p[1];n.i+=n.d;if(n.i>=n.path.length||n.i<0){if(n.once){n.i=1;n.hide=true;n.wt=n.wait;[n.x,n.y]=n.path[0]}else{n.d*=-1;n.i+=n.d*2;{const e=n.d<0?1:0;n.wt=Array.isArray(n.wait)?n.wait[e]:n.wait;if(n.inn&&n.inn[e])n.hide=true;if(n.job)n.job(e,n)}}}}else{n.x+=dx/q*v;n.y+=dy/q*v}}
const _update=update;update=dt=>{_update(dt);if(STORY.on&&state=="play")stStep(Math.min(dt,.05))};
const _cam=updateCam;updateCam=(dt,menu)=>{if(!STORY.on||menu)return _cam(dt,menu);const C=STORY.cam,k=cats[0],L=STORY.look,tk=STORY.talk;_cam(dt,menu);
  const party=typeof COOP!=="undefined"?COOP.camera(k):null,mb=mwView(k),tx=L?L.x:party?party.x:k.x+k.vx*.16+mb[0],ty=L?L.y:party?party.y:k.y-34+(tk?(TOUCH.on?-60:46):mb[1]),tz=L?L.z:party?party.z:tk?1.14:1.003*mb[2],f=1-Math.exp(-dt*(L?2.4:4.6));C.x+=(tx-C.x)*f;C.y+=(ty-C.y)*f;C.z+=(tz-C.z)*(1-Math.exp(-dt*2.4));/* never so far out that there is something past the edge of the map to see */C.z=Math.max(C.z,W/rw(),H/rh());
  const hw=W/2/C.z,hh=H/2/C.z;if(typeof streamClamp!="function"||!streamClamp(C,hw,hh)){C.x=clamp(C.x,SX+hw,SX+rw()-hw);C.y=clamp(C.y,SY+hh,SY+rh()-hh);}cam.x=C.x;cam.y=C.y;cam.z=C.z};

/* ---------- drawing ---------- */
/* Living water. stair_flow.png says which pixels are water and which way each one runs (worked out from the banks and rocks); the painted PixelLab water
   is carried along that current in two overlapping passes, then snapped back to its own colours so it stays crisp. Bowl water only sways. */
const WET={x:440,y:0,w:490,h:624,at:-1,L:null,k:null};
function wetInit(WET,a,b){if(!a||!b||!a.complete||!b.complete||!b.naturalWidth)return false;const{w,h}=WET,[k,c]=mkc(w,h),[,d]=mkc(w,h);c.drawImage(a,-WET.x,-WET.y);d.drawImage(b,0,0);
  const A=c.getImageData(0,0,w,h),p=A.data,f=d.getImageData(0,0,w,h).data,n=w*h,L=new Uint8Array(n),M=new Uint8Array(n),bins=[];let cnt=0;
  for(let i=0;i<n;i++){const o=i*4;M[i]=f[o+3]==255?1:f[o+3]==254?2:0;L[i]=p[o]*.3+p[o+1]*.59+p[o+2]*.11;if(M[i]==1){cnt++;const q=bins[L[i]>>3]||(bins[L[i]>>3]=[0,0,0,0]);q[0]+=p[o];q[1]+=p[o+1];q[2]+=p[o+2];q[3]++}}
  const C=new Uint32Array(256);let lastC=0;for(let j=0;j<32;j++){const q=bins[j];if(q)lastC=(255<<24|Math.round(q[2]/q[3])<<16|Math.round(q[1]/q[3])<<8|Math.round(q[0]/q[3]))>>>0;for(let e=0;e<8;e++)C[j*8+e]=lastC}for(let j=255;j>=0;j--)if(!C[j])C[j]=C[j+1]||lastC;
  const ix=new Uint32Array(cnt+4000),vx=new Float32Array(cnt+4000),vy=new Float32Array(cnt+4000),ph=new Float32Array(cnt+4000),row=new Uint32Array(h+1);let m=0;
  for(let y=0;y<h;y++){row[y]=m;for(let x=0;x<w;x++){const i=y*w+x;if(!M[i])continue;ix[m]=i;vx[m]=(f[i*4]-128)/60;vy[m]=(f[i*4+1]-128)/60;ph[m]=f[i*4+2]/255*2;m++}}row[h]=m;
  const out=c.createImageData(w,h);Object.assign(WET,{L,M,C,ix,vx,vy,ph,row,k,c,out,px:new Uint32Array(out.data.buffer),src:new Uint32Array(A.data.buffer.slice(0))});c.clearRect(0,0,w,h);return true}
/* Q: which water. X, Y: where its picture starts, for the river outside Frostfall (world_stream.js) */
function stWater(Q=WET,X=0,Y=0,a=STORY.img.stair,b=STORY.img.stair_flow){if(!Q.L&&!wetInit(Q,a,b))return;const{w,h,L,M,C,ix,vx,vy,ph,row,px,src}=Q,z=cam.z,T=SY+Y+Q.y*2,y0=clamp(Math.floor((cam.y-H/2/z-T)/2)-2,0,h),y1=clamp(Math.ceil((cam.y+H/2/z-T)/2)+2,0,h);
  const f=Math.floor(time*20);if(f!=Q.at){Q.at=f;const t=f/20;for(let j=row[y0],e=row[y1];j<e;j++){const i=ix[j],x=i%w,y=(i-x)/w;
    if(M[i]==2){const q=i+Math.round(1.6*Math.sin(y*.75+t*2.6)+.8*Math.sin(x*.3-t*1.7));px[i]=M[q]==2?src[q]:src[i];continue}
    const a=(t*.62+ph[j])%1,b=(a+.5)%1,wa=1-Math.abs(2*a-1),R=30,wob=Math.sin(t*3+y*.21+x*.13)*.6;
    let u=(y-Math.round(vy[j]*R*(a-.5)))*w+x-Math.round(vx[j]*R*(a-.5)+wob),v=(y-Math.round(vy[j]*R*(b-.5)))*w+x-Math.round(vx[j]*R*(b-.5)-wob);if(M[u]!=1)u=i;if(M[v]!=1)v=i;
    const p=L[u],q=L[v];px[i]=C[Math.min(255,p*wa+q*(1-wa)+Math.abs(p-q)*.16)|0]}
    Q.c.putImageData(Q.out,0,0,0,y0,w,Math.max(1,y1-y0))}
  g.imageSmoothingEnabled=false;if(y1>y0)g.drawImage(Q.k,0,y0,w,y1-y0,SX+X+Q.x*2,T+y0*2,w*2,(y1-y0)*2);if(Q!==WET)return;
  /* drops thrown up where the rapids break */
  if(!paused&&Math.random()<UI.dt*16){const q=pick([[1080,730,110],[1010,690,26],[1064,570,20],[1182,612,16],[960,842,26],[1066,880,20],[1012,942,16],[1152,1180,22],[1050,1176,16],[1096,300,20]]);P({x:SX+q[0]+rnd(-q[2],q[2]),y:SY+q[1]+rnd(-6,6),vx:rnd(-24,24),vy:rnd(-70,-25),grav:240,life:rnd(.25,.5),size:pick([2,2,4]),col:pick(["#dff0f8","#a9c8e6"]),shape:"q"})}}
const isWet=(x,y)=>STORY.room=="stair"&&WET.M&&x>=880&&x<1860&&y>=0&&y<1248&&WET.M[(y>>1)*WET.w+((x-880)>>1)]==1;
/* cats don't do water: at the edge Shadow jumps back and shakes the drops off */
function stWet(k,dx,dy){const q=Math.hypot(dx,dy)||1,ux=dx/q,uy=dy/q,x=k.x-SX,y=k.y-SY;let d=0;for(const r of[14,24,34,44])if(isWet(x+ux*r,y+uy*r)){d=r;break}if(!d||time<(STORY.wetT||0))return;STORY.wetT=time+1.5;
  const wx=k.x+ux*(d+8),wy=k.y+uy*(d+8);k.dash=0;k.vx=-ux*330;k.vy=-uy*330;k.fx=ux;k.fy=uy||.2;k.sq=.7;STORY.shake=time;fxSpr(8,wx,wy-10,78,.45,{grow:.6,vy:-30});
  for(let i=0;i<12;i++)P({x:wx+rnd(-12,12),y:wy-6,vx:-ux*rnd(20,130)+rnd(-60,60),vy:rnd(-190,-70),grav:460,life:rnd(.3,.6),size:3,col:pick(["#dff0f8","#8fb8de"]),shape:"q"});
  noise(.16,.05,1500);tone(760,.16,"sawtooth",.018,-420);floatText(k.x,k.y-84,"Hsss!","#cfe6ff",true)}
const _stage=drawStage;drawStage=()=>{if(!STORY.on)return _stage();/* between joined maps the neighbours are already painted, so no backdrop and no smear */const joined=!window.EDITOR&&typeof streamRegion=="function"&&!!streamRegion(STORY.room);if(!joined){g.fillStyle=ROOMS[STORY.room].back?ROOMS[STORY.room].back:STORY.room=="village"||STORY.room=="stair"||STORY.room=="pass"?"#0b1022":"#04051a";g.fillRect(-300,-300,WW+600,WH+600);}const im=STORY.img[STORY.room];if(im&&im.complete){g.imageSmoothingEnabled=false;/* the outermost pixels carry on a little way, for when the screen shakes */const a=im.naturalWidth,b=im.naturalHeight,w=rw(),h=rh(),e=48;if(!window.EDITOR&&!joined){g.drawImage(im,0,0,a,1,SX,SY-e,w,e);g.drawImage(im,0,b-1,a,1,SX,SY+h,w,e);g.drawImage(im,0,0,1,b,SX-e,SY,e,h);g.drawImage(im,a-1,0,1,b,SX+w,SY,e,h)}g.drawImage(im,SX,SY,w,h)}
  if(STORY.room=="stair"||STORY.room=="pass"){for(const p of STORY.prints){const a=1-(time-p.t)/16;if(a>0){g.globalAlpha=a*.5;g.fillStyle="#35507e";g.fillRect(Math.round((SX+p.px)/2)*2-3,Math.round((SY+p.py)/2)*2-2,6,4);g.fillRect(Math.round((SX+p.px)/2)*2-1,Math.round((SY+p.py)/2)*2-4,2,2)}}g.globalAlpha=1}
  if(STORY.room=="stair"){
    stWater();
    /* the bowl: the moon in the water */
    {const x=SX+1778,y=SY+1016,F=STORY.flags.bowl;g.save();g.translate(x,y);g.scale(1,.5);glow(0,0,F?150:104+Math.sin(time*2)*8,"#8fd0ff",F?.5:.34+.1*Math.sin(time*2));g.restore()}
    g.globalAlpha=1}};
/* the moon stone's light climbs out of the water in crescents, circles Shadow and sinks into him */
function stGift(){const t=time-STORY.bowlT,k=cats[0],[x,y]=STORY.giftAt||[SX+1778,SY+1000];if(t<0||t>2.6){STORY.bowlT=null;return}const u=clamp((t-.35)/1.05,0,1),e=u*u*(3-2*u),cx=lerp(x,k.x,e),cy=lerp(y-20,k.y-34,e)-Math.sin(u*Math.PI)*70,R=t<1.4?34+30*Math.sin(u*Math.PI):Math.max(0,64*(1-(t-1.4)/.5)),al=clamp(t*4,0,1)*clamp((1.95-t)*4,0,1);
  glow(cx,cy,130,"#b9a4ff",.45*al);/* the four quarters circle him, closer and closer */g.save();g.globalAlpha=al;for(let i=0;i<4;i++){const a=t*5+i*TAU/4;drawPiece(i,cx+Math.cos(a)*R,cy+Math.sin(a)*R*.6,2)}g.restore()
  if(t>1.75){const q=(t-1.75)/.85;vfx(9,k.x,k.y-34,90+q*190,q*.8,1-q);vfx(7,k.x,k.y-34,60+q*90,-q,(1-q)*.8);glow(k.x,k.y-30,150,"#b57cff",.6*(1-q));if(!STORY.rung){STORY.rung=1;addShake(5);tone(784,.8,"triangle",.05,200)}}}
const _light=lightPass;lightPass=()=>{if(!STORY.on)return _light();const R=ROOMS[STORY.room];{const e=window.EDITOR?0:48,j=e&&typeof streamDark=="function"?streamDark():null;/* outdoors the dusk lies over the neighbours too, and changes slowly from one to the next */g.fillStyle="rgba(8,6,30,"+(j==null?R.dark:j)+")";if(j==null)g.fillRect(SX-e,SY-e,rw()+e*2,rh()+e*2);else g.fillRect(cam.x-W/cam.z,cam.y-H/cam.z,2*W/cam.z,2*H/cam.z)}
  if(STORY.room=="stair"){const F=STORY.flags.bowl,x=SX+1778,y=SY+1010;glow(x,y-14,120,"#a8dcff",F?.34:.2+.08*Math.sin(time*2));if(!paused&&Math.random()<UI.dt*(F?9:4))P({x:x+rnd(-54,54),y:y+rnd(-12,12),vx:rnd(-6,6),vy:rnd(-46,-18),life:rnd(1,2.2),size:rnd(2,4),col:pick(["#bfe4ff","#e8f6ff","#8fd0ff"]),glow:true,drag:.99})}
  if(STORY.room=="stair")R.lamps.forEach((l,i)=>{const b=STORY.lit[i],u=b==null?0:Math.min(1,(time-b)*2),f=b==null?0:Math.exp(-(time-b)*1.6);glow(SX+l[0],SY+l[1],62+u*30+f*60+Math.sin(time*5+l[0])*4,"#ff9a4a",.16+u*.3+f*.4+.04*Math.sin(time*9+l[1]))});else for(const l of R.lamps)glow(SX+l[0],SY+l[1],74+Math.sin(time*5+l[0])*5,"#ff9a4a",.34+.05*Math.sin(time*9+l[1]));
  for(const f of R.fires){if(AWAY.has(f[4]))continue;const x=SX+f[0],y=SY+f[1];/* the big blaze is drawn among the cats by stFire; here it only warms whoever is near */
    if(f[3]){glow(x,y-10,f[2]*2.8,"#ff6a1f",.13+.05*Math.sin(time*11+f[0]));continue}
    glow(x,y-10,f[2]*2.6,"#ff6a1f",.42+.1*Math.sin(time*11+f[0]));
    if(!paused&&Math.random()<UI.dt*9)P({x:x+rnd(-20,20),y:y-10,vx:rnd(-12,26),vy:rnd(-90,-35),life:rnd(.8,1.9),size:rnd(2,4),col:pick(["#ff8a1f","#ffd24a","#ff5a2a"]),glow:true,drag:.99});
    for(let i=0;i<4;i++){const u=(time*.22+i/4+f[0]*.013)%1;vfx(6,x+u*46+Math.sin(time+i)*6,y-30-u*110,34+u*60,i,.2*Math.sin(u*Math.PI))}}
  if(STORY.room=="stair"&&STORY.bowlT!=null)stGift();
  if(STORY.room=="shrine"&&!STORY.flags.stone)glow(SX+688,SY+250,120,"#9fc4ff",.2+.08*Math.sin(time*2))};
const wrap=(v,m)=>((v%m)+m)%m;/* snow falls across the view and stays put in the world as the camera roams */
const _petals=drawPetals;drawPetals=()=>{if(!STORY.on)return _petals();const s=ROOMS[STORY.room].snow;if(!s)return;g.fillStyle="#eaf2ff";const n=Math.floor(petals.length*s);for(let i=0;i<n;i++){const p=petals[i],X0=clamp(cam.x-MW/2,SX,SX+rw()-MW),Y0=clamp(cam.y-MH/2,SY,SY+rh()-MH),x=X0+wrap(p.x*.9+time*(14+i%5*6)-X0,MW),y=Y0+wrap(p.y+time*(34+i%7*8)-Y0,MH);if(STORY.room!="village"&&STORY.room!="stair"&&(x<SX+760||y>SY+440))continue;g.globalAlpha=.35+.5*(i%3)/2;g.fillRect(x+Math.sin(time*1.6+i)*10,y,i%4?3:4,i%4?3:4)}g.globalAlpha=1};
const _prop=drawProp;drawProp=p=>p.f?p.f():_prop(p);
const _cat=drawCat;drawCat=k=>{if(!STORY.on||(STORY.mode!="intro"&&STORY.mode!="wake"))return _cat(k);shadow(k.x+6,k.y+12,44,.4);sprite(AN.black.ko,k.x,k.y,0,1,Math.round(STORY.wk),1.7)};
function stWrap(s,w){const o=[];let l="";for(const q of s.split(" ")){if(g.measureText(l+q).width>w&&l){o.push(l.trim());l=""}l+=q+" "}o.push(l.trim());return o}
function stPortrait(who,n,x,y){if(who==S_)return face(2,0,x,y,112,PC[2].col);if(who=="Mochi")return face(0,0,x,y,112,PC[0].col);if(who=="???")return ringArt(x,y,112);ringArt(x,y,112);const S=STORY_SHEETS[who==E_?"elder":n&&n.sh],im=S&&STORY.img["n_"+(who==E_?"elder":n.sh)];if(!S||!im.complete)return;g.save();g.beginPath();g.arc(x,y,40,0,TAU);g.clip();g.fillStyle="#24304a";g.fillRect(x-50,y-50,100,100);const z=S.s*1.55;g.drawImage(im,Math.floor(time*8)%S.n*S.w,0,S.w,S.h,x-S.cx*z,y-34-(S.ty||0)*z,S.w*z,S.h*z);g.restore()}
const _hud=drawHUD;drawHUD=()=>{if(!STORY.on)return _hud();const k=cats[0],F=STORY.flags,T=STORY.talk;g.imageSmoothingEnabled=false;
  if(F.woke&&!T&&!STORY.card){drawPlate(k,0);if(!STORY.noGoal){
    const R=ROOMS[STORY.room],q=STORY.room=="timber"?tfQuest(F):STORY.room=="stair"?(!F.fed?"Find something to eat":F.ch1?"Follow the river downstream":F.whole?"Take the road past the leaning gate":"Win back the four moon shards"):STORY.room=="pass"?(F.amb_maw?(F.ch1?"Return to Frostfall’s river":F.ironkey?"Open the iron gate":"Pick up the iron key"):"Defeat Iron Maw"):F.stone?"Take the gate road down Frostfall Peak":"See what's left of the shrine";g.save();g.font=19*BZ+"px "+BODY;const w=Math.max(300,g.measureText(q).width+96);const X=TOUCH.on?Math.min(W,Math.max(W/2+w/2+18,66+hudPlateLayout(k).width+12+w+18)):W;nine("panel",X-w-18,20,w,84,1.4);txt(R.chap||"Chapter 1",X-w+56,48,16,"#ffd98a","left");txt(q,X-w+56,78,19,"#fff4e0","left");icon("lantern",X-w+26,62,40,Math.sin(UI.rt*2)*.08);g.restore();
    if(STORY.seen.size&&STORY.room!="stair"&&STORY.room!="pass"&&STORY.room!="timber")txt("Villagers met  "+STORY.seen.size,TOUCH.on?W/2:W-34,128,16,"#bcd0ee",TOUCH.on?"center":"right");if(STORY.room=="stair"&&F.fed)txt("Moon shards  "+shards()+" / 4",TOUCH.on?W/2:W-34,128,17,"#bfe4ff",TOUCH.on?"center":"right");if(STORY.room=="pass"&&F.ironkey&&!F.ch1){const x=TOUCH.on?W/2+44:W-34;txt("Iron key",x,128,17,"#ffc98a","right");icon("ikey",x-88,122,30)}stArrow()}}
  const nr=STORY.near;if(nr&&STORY.title==null&&!T&&!STORY.card&&!STORY.fadeTo&&STORY.mode=="play"){const p=stScreen(SX+nr.x,SY+nr.y);const y=clamp(p[1]+Math.sin(UI.rt*4)*3,130,H-60);hintRow(stKey()+"  "+nr.name,clamp(p[0],170,W-170),y,22)}
  if(STORY.fade>0){g.fillStyle="rgba(4,4,12,"+clamp(STORY.fade,0,1)+")";g.fillRect(0,0,W,H)}
  if(STORY.mode=="intro"){const t=STORY.t,L=[["The hounds came at dusk.",.4],["By midnight, the Ninth Light was gone.",2.3]];for(const[l,a]of L){const o=clamp((t-a)*2,0,1)*clamp((4.5-t)*2.4,0,1);if(o>0){g.save();g.globalAlpha=o;txt(l,W/2,a<1?H/2-14:H/2+34,30,a<1?"#e8eefc":"#ffcf8a");g.restore()}}
    if(t>5.2&&t<7.4){g.save();g.globalAlpha=clamp((t-5.2)*3,0,1);txt(t<6.4?"\u201cShadow...\u201d":"\u201cShadow! Open your eyes!\u201d",W/2,H-90,30,"#9fe0a8");g.restore()}}
  if(STORY.mode=="wake"){const p=1+Math.sin(UI.rt*6)*.05;g.save();g.translate(W/2,H-96);g.scale(p,p);hintRow(stKey()+"  "+["Open your eyes","Get up","Stand"][Math.min(2,STORY.press)],0,0,30);g.restore();for(let i=0;i<3;i++){g.fillStyle=i<STORY.press?"#ffd98a":"#3a3350";g.beginPath();g.arc(W/2+(i-1)*26,H-52,7,0,TAU);g.fill()}}
  if(T){const l=T.L[T.i],who=l[0],e=back(clamp(T.t/.28,0,1),1.2),y=TOUCH.on?22-(1-e)*220:540+(1-e)*220;g.fillStyle="#05060f";g.fillRect(0,0,W,TOUCH.on?0:46*clamp(T.t*5,0,1));nine("panel",150,y,980,166,2.4);const px=who?300:200;if(who)stPortrait(who,STORY.held,232,y+84);
    if(who)txt(who,px,y+44,24,who==E_?"#9fe0a8":who==S_?PC[2].glow:who=="Mochi"?PC[0].glow:"#ffd98a","left");g.font=25*BZ+"px "+BODY;const L=stWrap(l[1],1090-px);let left=Math.floor(T.c);L.forEach((s,i)=>{txt(s.slice(0,Math.max(0,left)),px,y+(who?78:62)+i*29,25,who?"#fff4e0":"#cfe0ff","left");left-=s.length+1});
    if(T.c>=l[1].length)hintRow(stKey(),1088,y+142+Math.sin(UI.rt*6)*3,20)}
  if(STORY.title!=null&&!T&&F.woke){const t=STORY.title,o=clamp(t*2,0,1)*clamp((4.4-t)*1.6,0,1);STORY.room=="timber"?drawPlace(t,"Where the giants fell","TIMBERFALL FOREST",84,TOUCH.on?210:330):STORY.room=="pass"?drawPlace(t,"Where the road ends","THE IRON GATE",88,TOUCH.on?210:330):STORY.room=="stair"?drawPlace(t,"The road down the mountain","FROSTFALL PEAK",88,TOUCH.on?210:330):drawPlace(t,"Chapter I.  The night the light went out")}
  if(STORY.place&&!T&&!STORY.card&&STORY.title==null){const t=STORY.place.t,o=clamp(t*2.5,0,1)*clamp((3.4-t)*2,0,1);g.save();g.globalAlpha=o;txt(STORY.place.n,W/2,TOUCH.on?170:H-96,34,"#fff4e0");g.fillStyle="#ffb060";const w=90*o;g.fillRect(W/2-w,(TOUCH.on?170:H-96)+16,w*2,3);g.restore()}
  if(STORY.card)chCard(STORY.card.t)};
function stScreen(x,y){const z=cam.z;return[(x-cam.x)*z+W/2,(y-cam.y)*z+H/2]}
/* on the open mountain either bridge will do, so it leads over the closer one */
function stLead(){const x=cats[0].x-SX,y=cats[0].y-SY;if(STORY.flags.bowl)return x<1050?(y<800?[1148,446]:[1100,1028]):y>700&&x<1500?[1540,1030]:y>820?[1780,830]:[2140,300];return x>1050?[1778,960]:y>760?[1100,1028]:x>640?[1148,446]:[545,770]}
/* points at the next place to go: over it when it is on screen, at the edge when it is not */
/* where the guide lantern is leading, or nothing */
function stAim(){const F=STORY.flags;if(STORY.near||F.ch1&&STORY.room=="pass"||STORY.room=="pass"&&psClose())return;if(STORY.mode=="walk")return;let p=STORY.room=="timber"?tfLead():STORY.room=="pass"?psLead():STORY.room=="stair"?stLead():STORY.room=="village"?(F.stone?[1106,60]:[792,130]):STORY.room=="shrine"&&!F.stone?[688,190]:null;if(!p){const d=ROOMS[STORY.room].doors[0],k=cats[0];p=[d.x,d.y+(d.y>600?-70:46)];if(Math.hypot(k.x-SX-d.x,k.y-SY-d.y)<70)return}return p}
function stArrow(){const p=stAim();if(!p)return;const s=stScreen(SX+p[0],SY+p[1]),x=clamp(s[0],60,W-60),y=clamp(s[1],150,H-60),b=Math.sin(UI.rt*4)*6;glow(x,y+b,52,"#ffb060",.5);icon("lantern",x,y+b,44,Math.sin(UI.rt*2)*.1);if(x!=s[0]||y!=s[1]){const a=Math.atan2(s[1]-y,s[0]-x);g.save();g.translate(x+Math.cos(a)*36,y+b+Math.sin(a)*36);g.rotate(a);g.fillStyle="#ffd98a";g.beginPath();g.moveTo(10,0);g.lineTo(-6,-9);g.lineTo(-6,9);g.fill();g.restore()}}
/* the way out of a fight, in both modes: Triangle (Y) on a pad, Esc, or a tap on its line in the pause panel. The story is saved, so it leaves at once.
   A Swarm run would be lost, so that one asks a second time. A room's host takes everyone back to choosing cats. */
const QT={at:-9};
const quitSure=()=>UI.rt-QT.at<3.5;
function quitLabel(){return STORY.on?"Leave the story":quitSure()?"Press again to end this run":NET.role=="host"?"End this fight":"Quit to the main menu"}
function quitFight(){if(state!="play"||NET.role=="client")return;if(STORY.on){endStory();return}
  if(!quitSure()){QT.at=UI.rt;tone(330,.1,"triangle",.06);return}
  QT.at=-9;tone(300,.12);if(score>best){best=score;try{localStorage.setItem("bcw_best",score)}catch(e){}}toMenu();if(!NET.role)goHome()}
let lvSt=true;padPause=(f=>()=>{f();if(!paused)QT.at=-9;const b=(typeof COOP!=="undefined"&&COOP.active()?COOP.primaryPads():pads()).some(p=>p.buttons[3]&&p.buttons[3].pressed);if(b&&!lvSt&&state=="play"&&paused&&!NET.panel)quitFight();lvSt=b})(padPause);
addEventListener("pointerdown",e=>{if(!paused||state!="play"||NET.panel||!(e.target===c||e.target.id=="pad"))return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;if(Math.abs(x-W/2)<230&&pauseQ()&&Math.abs(y-pauseLay().quit)<20){e.preventDefault();quitFight()}},true);
/* the title card, designed for the menu build */
function drawPlace(T,sub,name="THE KINGDOM OF BASTET",sz=72,dy=0){const a=Math.min(1,T*2,(4.2-T)*1.6);if(a<=0)return;g.save();g.globalAlpha=clamp(a,0,1);
  g.translate(0,dy);g.fillStyle="#0a0610b8";g.fillRect(0,H/2-230,W,170);g.fillStyle="#b57cff";g.fillRect(0,H/2-230,W,3);g.fillRect(0,H/2-63,W,3);
  letters(name,W/2,H/2-126,sz,T-.2,{gap:.06,side:"#2a0a3a",a:"#f4eaff",b:"#c9a0ff",c:"#9a6ae0",e:"#e0ccff"});
  if(T>1)txt(sub,W/2,H/2-82,26,"#e8d6c0");g.restore()}
if(/[?&]opening\b/.test(location.search)||window.STORY_BOOT){STORY.load();const go=setInterval(()=>{if(window.SH&&animAll&&animGot>=animAll&&STORY.ready()&&state=="menu"){clearInterval(go);startStory();if(/opening=stair/.test(location.search)){Object.assign(STORY.flags,{woke:1,stone:1,road:1});STORY.mode="play";STORY.fade=0;STORY.elder.ghost=0;stDown()}}},120)}


