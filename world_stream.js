"use strict";
/* CONTINUOUS OVERWORLD
   Regions keep their authored local collision, NPC, enemy and checkpoint coordinate systems.
   An atlas places every outdoor region in one stable world. A floating origin is rebased
   only at the midpoint of a real connecting trail: player and camera world coordinates
   remain identical before and after the rebase. Interiors remain door-loaded rooms. */
const STREAM={
  atlas:{
    village:{x:94,y:0,w:1376,h:768},
    stair:{x:1632,y:0,w:2176,h:1248},
    pass:{x:4096,y:-130,w:3296,h:768},
    timber:{x:3600,y:2200,w:6720,h:1536},
    falls:{x:2032,y:3808,w:1376,h:768},
    divide:{x:7730,y:-8880,w:6400,h:5600}
  },
  /* OPEN WORLD: every road is open from the start. Nothing on the way is locked behind a boss or a chapter; whoever walks into
     stronger enemies early does so at their own risk. `gate` stays so a road could still be shut for a scene. */
  roads:[
    {id:"mountain-road",a:"village",b:"stair",width:60,gate:()=>true,points:[[1200,130],[1280,60],[1330,-24],[1346,-120],[1440,-212],[1600,-242],[1800,-248],[2000,-236],[2140,-160],[2224,-60],[2238,0],[2216,112]]},
    {id:"iron-road",a:"stair",b:"pass",width:70,gate:()=>true,points:[[3700,312],[3808,304],[3920,300],[4096,300],[4226,300]]},
    /* over the lower bridge, then down the river's east bank and out of the snow */
    {id:"river-road",a:"stair",b:"timber",width:60,gate:()=>true,points:[[2840,1040],[2834,1120],[2824,1248],[2852,1380],[2880,1560],[2836,1720],[2810,1880],[2852,2040],[2940,2200],[3080,2340],[3220,2450],[3360,2560],[3500,2626],[3600,2640],[3740,2640]],warm:true},
    /* off the river road just before Timberfall, a long way down through the forest beside the river, past two clearings, to the pool. It shares the river road's last stretch, so it hands over well down the trail */
    {id:"falls-road",a:"timber",b:"falls",width:44,gate:()=>true,wide:[[2996,2836,170,96],[3264,3400,160,100],[3410,3480,110,50]],points:[[3740,2640],[3600,2640],[3500,2626],[3360,2560],[3220,2460],[3144,2568],[3036,2660],[2996,2836],[3156,2976],[3310,3060],[3350,3200],[3296,3400],[3200,3580],[3000,3650],[2950,3680],[3120,3792],[3256,3940],[3240,4120],[3120,4240],[2992,4324],[2960,4370],[2810,4476],[2680,4508]]},
    /* SKYBREAK CANYON (the name is a proposal): out of Timberfall's east exit, north through the last thinning trees, over two rope bridges and a round ruin, up to the landing of
       Heaven's Divide. area: the whole plateau can be walked, not only the road; an outline in world coordinates. Both are written by tools/world_ground/canyon.py. */
    {id:"divide-road",a:"timber",b:"divide",width:52,gate:F=>!!F.ch2,points:[[10160,2982],[10320,2976],[10500,2962],[10640,2930],[10750,2876],[10812,2810],[10846,2756],[10884,2600],[10912,2420],[10885,2236],[10798,2073],[10672,1936],[10600,1763],[10648,1585],[10781,1453],[10936,1348],[11041,1195],[11006,1013],[10972,835],[10983,647],[10979,462],[10982,276],[11045,104],[11193,-11],[11356,-96],[11486,-235],[11471,-408],[11336,-533],[11210,-642],[11380,-727],[11506,-861],[11588,-1028],[11605,-1210],[11511,-1371],[11349,-1457],[11200,-1569],[11197,-1754],[11199,-1939],[11207,-2129],[11163,-2304],[11040,-2442],[10878,-2537],[10731,-2651],[10685,-2827],[10787,-2986],[10918,-3116],[10930,-3298],[10876,-3472],[10710,-3556]],
      area:[[11560,-3578],[10084,-3578],[10072,-3560],[10100,-3526],[10102,-3488],[10074,-3454],[10074,-3378],[10108,-3350],[10116,-3352],[10190,-3270],[10192,-3252],[10208,-3232],[10204,-3222],[10216,-3210],[10216,-3200],[10186,-3168],[10214,-3140],[10212,-3130],[10226,-3112],[10220,-3070],[10206,-3054],[10228,-3018],[10224,-3000],[10260,-2958],[10260,-2934],[10268,-2926],[10286,-2944],[10310,-2948],[10338,-2918],[10340,-2900],[10362,-2878],[10362,-2868],[10344,-2850],[10346,-2822],[10362,-2790],[10348,-2760],[10330,-2742],[10334,-2730],[10276,-2664],[10276,-2652],[10252,-2630],[10218,-2630],[10186,-2574],[10166,-2554],[10132,-2536],[10130,-2512],[10104,-2486],[10048,-2462],[10012,-2436],[9954,-2430],[9940,-2416],[9942,-2386],[9920,-2364],[9894,-2374],[9884,-2364],[9882,-2338],[9846,-2300],[9812,-2306],[9778,-2294],[9762,-2278],[9738,-2294],[9706,-2292],[9684,-2312],[9658,-2308],[9648,-2298],[9658,-2288],[9664,-2292],[9686,-2270],[9688,-2244],[9728,-2214],[9746,-2212],[9768,-2226],[9806,-2220],[9840,-2204],[9866,-2210],[9892,-2184],[9918,-2174],[9942,-2182],[9988,-2180],[10022,-2158],[10104,-2126],[10166,-2114],[10190,-2100],[10228,-2056],[10266,-2042],[10348,-2042],[10362,-2030],[10394,-2020],[10460,-2022],[10560,-1964],[10588,-1974],[10620,-1968],[10640,-1972],[10680,-2002],[10716,-2012],[10740,-2034],[10760,-2026],[10786,-2042],[10792,-2066],[10840,-2108],[10870,-2086],[10872,-2066],[10896,-2042],[10918,-2046],[10932,-2040],[10950,-2054],[10966,-2054],[10992,-2036],[11010,-2034],[11034,-2010],[11056,-2030],[11106,-2054],[11154,-2096],[11156,-1700],[11132,-1676],[11112,-1666],[11078,-1672],[11058,-1666],[11024,-1690],[11004,-1674],[10986,-1682],[10958,-1672],[10928,-1692],[10900,-1694],[10862,-1648],[10824,-1642],[10798,-1630],[10748,-1632],[10734,-1640],[10694,-1636],[10680,-1644],[10642,-1624],[10620,-1628],[10600,-1622],[10568,-1642],[10552,-1642],[10536,-1652],[10498,-1614],[10488,-1614],[10448,-1650],[10404,-1632],[10376,-1642],[10346,-1672],[10316,-1680],[10294,-1674],[10274,-1694],[10244,-1710],[10226,-1710],[10186,-1742],[10122,-1678],[10074,-1712],[10024,-1664],[10004,-1660],[9990,-1664],[9970,-1684],[9950,-1678],[9916,-1688],[9856,-1752],[9846,-1752],[9796,-1792],[9746,-1842],[9734,-1844],[9720,-1830],[9684,-1822],[9652,-1828],[9628,-1852],[9566,-1850],[9546,-1832],[9522,-1826],[9488,-1790],[9476,-1786],[9440,-1812],[9426,-1812],[9380,-1790],[9360,-1810],[9342,-1814],[9292,-1770],[9216,-1754],[9148,-1710],[9160,-1698],[9178,-1716],[9190,-1716],[9226,-1688],[9254,-1684],[9266,-1674],[9290,-1682],[9308,-1668],[9334,-1666],[9364,-1640],[9382,-1646],[9406,-1634],[9418,-1634],[9458,-1680],[9470,-1684],[9506,-1652],[9514,-1632],[9542,-1610],[9578,-1626],[9632,-1580],[9660,-1580],[9684,-1566],[9702,-1572],[9732,-1546],[9776,-1548],[9782,-1554],[9846,-1554],[9866,-1574],[9920,-1580],[9960,-1550],[9988,-1540],[10042,-1496],[10066,-1506],[10076,-1502],[10102,-1520],[10140,-1524],[10172,-1556],[10210,-1568],[10248,-1594],[10266,-1596],[10288,-1578],[10310,-1576],[10346,-1602],[10396,-1606],[10430,-1582],[10534,-1574],[10546,-1584],[10576,-1560],[10642,-1558],[10684,-1524],[10742,-1462],[10758,-1476],[10790,-1486],[10820,-1452],[10818,-1426],[10804,-1394],[10812,-1386],[10820,-1394],[10844,-1390],[10870,-1406],[10888,-1404],[10918,-1372],[10912,-1346],[10920,-1338],[10948,-1342],[10978,-1328],[10998,-1308],[11012,-1274],[11044,-1240],[11042,-1216],[11048,-1202],[11044,-1178],[11008,-1142],[11010,-1130],[11038,-1102],[11016,-820],[10864,-650],[10794,-482],[10758,-452],[10724,-458],[10716,-466],[10656,-470],[10634,-450],[10610,-442],[10558,-476],[10524,-448],[10496,-448],[10470,-468],[10448,-466],[10434,-476],[10414,-470],[10394,-490],[10370,-474],[10354,-472],[10334,-492],[10330,-524],[10352,-548],[10350,-566],[10370,-586],[10564,-610],[10582,-620],[10630,-820],[10750,-916],[10750,-1080],[10788,-1110],[10800,-1112],[10818,-1100],[10826,-1108],[10802,-1134],[10778,-1138],[10758,-1158],[10750,-1198],[10734,-1222],[10708,-1218],[10692,-1228],[10676,-1226],[10662,-1240],[10588,-1274],[10564,-1274],[10544,-1260],[10508,-1300],[10472,-1286],[10432,-1258],[10402,-1268],[10354,-1240],[10300,-1238],[10240,-1254],[10212,-1240],[10196,-1240],[10138,-1180],[10102,-1172],[10042,-1188],[10028,-1202],[10010,-1200],[9992,-1216],[9980,-1210],[9954,-1214],[9942,-1204],[9912,-1196],[9880,-1200],[9850,-1172],[9836,-1178],[9804,-1170],[9772,-1176],[9724,-1172],[9690,-1202],[9670,-1234],[9632,-1244],[9610,-1266],[9598,-1266],[9578,-1252],[9526,-1260],[9500,-1280],[9476,-1270],[9456,-1250],[9412,-1234],[9402,-1224],[9400,-1200],[9364,-1170],[9348,-1174],[9298,-1226],[9288,-1220],[9270,-1230],[9212,-1220],[9194,-1206],[9164,-1232],[9110,-1172],[9116,-1156],[9088,-1126],[9094,-1028],[9050,-978],[9058,-954],[9028,-896],[9026,-870],[9036,-858],[9036,-848],[9026,-838],[9032,-810],[9016,-794],[9012,-766],[9044,-720],[8564,-720],[8552,-746],[8552,-774],[8564,-792],[8554,-838],[8574,-892],[8548,-934],[8524,-910],[8498,-896],[8426,-896],[8386,-868],[8354,-870],[8316,-892],[8304,-872],[8262,-832],[8262,-816],[8244,-786],[8244,-762],[8230,-736],[8232,-704],[8216,-656],[8220,-618],[8186,-572],[8170,-532],[8172,-512],[8162,-494],[8166,-430],[8146,-410],[8120,-398],[8110,-368],[8116,-336],[8112,-316],[8142,-280],[8134,-262],[8142,-238],[8132,-214],[8154,-166],[8152,-148],[8174,-126],[8196,-126],[8216,-106],[8220,-90],[8214,-74],[8174,-38],[8176,-14],[8160,16],[8140,36],[8148,50],[8152,90],[8146,106],[8150,124],[8138,156],[8146,186],[8138,200],[8166,230],[8138,258],[8146,270],[8128,302],[8136,314],[8134,324],[8094,364],[8106,380],[8138,380],[8162,404],[8162,424],[8176,448],[8178,480],[8190,494],[8190,510],[8152,554],[8146,596],[8108,636],[8110,656],[8088,680],[8088,696],[8108,744],[8092,784],[8096,824],[8120,850],[8122,890],[8142,958],[8134,996],[8120,1024],[8126,1038],[8120,1054],[8126,1086],[8100,1112],[8056,1128],[8048,1136],[8050,1150],[8038,1164],[8040,1212],[8066,1238],[8370,1238],[8424,1320],[8510,1414],[8582,1472],[8680,1530],[8800,1580],[8984,1640],[9322,1764],[9484,1812],[9670,1854],[9832,1878],[9968,1888],[10096,1888],[10224,1878],[10346,1858],[10482,1822],[10656,1750],[10674,1730],[10682,1710],[10678,1672],[10656,1644],[10628,1632],[10598,1634],[10478,1686],[10366,1720],[10258,1742],[10132,1756],[9972,1758],[9858,1750],[9606,1708],[9308,1622],[8774,1430],[8644,1356],[8592,1312],[8528,1240],[8838,1238],[8846,1230],[8820,1198],[8798,1202],[8772,1224],[8744,1198],[8744,1176],[8706,1122],[8704,1110],[8722,1090],[8708,1072],[8706,1044],[8640,988],[8656,882],[8646,858],[8648,840],[8700,792],[8724,758],[8724,748],[8716,740],[8682,734],[8660,754],[8636,728],[8640,714],[8632,706],[8622,706],[8604,722],[8560,682],[8560,674],[8576,658],[8576,644],[8628,572],[8634,544],[8662,516],[8664,506],[8656,490],[8654,454],[8640,434],[8656,414],[8640,394],[8648,370],[8600,302],[8608,276],[8580,216],[8604,192],[8602,166],[8672,102],[8670,76],[8640,20],[8646,-6],[8640,-62],[8622,-90],[8610,-126],[8618,-186],[8608,-204],[8600,-254],[8608,-296],[8656,-354],[8666,-406],[8640,-432],[8636,-452],[8590,-500],[8582,-522],[8588,-554],[8572,-580],[8572,-600],[8538,-634],[8534,-654],[9074,-656],[9080,-662],[9090,-652],[9088,-644],[8998,-552],[9028,-522],[9028,-494],[9020,-472],[9002,-454],[9004,-430],[8982,-408],[8990,-388],[9010,-368],[8998,-346],[9000,-320],[8988,-288],[8992,-268],[8980,-256],[8994,-242],[8990,-180],[9000,-146],[9028,-108],[9008,-68],[9006,-36],[8964,12],[8962,26],[8928,54],[8930,70],[8910,92],[8920,138],[8908,156],[8916,174],[8906,196],[8912,216],[8898,230],[8916,254],[8938,256],[8962,280],[8956,300],[8972,320],[8952,344],[8956,360],[8944,394],[8928,414],[8928,428],[8900,458],[8902,480],[8894,512],[8924,532],[8952,562],[8960,612],[8980,656],[8980,676],[8944,712],[8912,728],[8896,758],[8936,812],[8940,832],[8996,884],[9018,930],[9002,966],[8974,1004],[8990,1024],[8988,1048],[9000,1096],[9020,1124],[9030,1156],[9004,1214],[8988,1230],[8996,1238],[9026,1238],[9034,1230],[9036,1198],[12710,1198],[12718,1190],[12718,928],[12710,920],[12690,924],[12668,914],[12626,868],[12602,852],[12568,842],[12532,846],[12488,816],[12450,806],[12418,814],[12362,808],[12334,832],[12304,844],[12258,844],[12242,860],[12230,848],[12200,854],[12176,840],[12142,836],[12112,822],[12090,802],[12038,782],[12010,788],[11988,772],[11932,790],[11898,816],[11826,806],[11796,816],[11730,770],[11700,778],[11640,774],[11626,786],[11606,786],[11574,816],[11536,818],[11502,806],[11470,830],[11410,794],[11384,790],[11368,774],[11338,760],[11294,770],[11278,782],[11256,778],[11200,820],[11180,828],[11124,832],[11106,850],[11080,860],[11052,852],[11026,826],[11026,370],[11054,382],[11076,362],[11124,362],[11188,424],[11242,416],[11272,402],[11298,404],[11352,356],[11382,342],[11418,346],[11442,338],[11458,352],[11468,342],[11504,350],[11552,342],[11594,360],[11626,392],[11664,370],[11690,378],[11710,376],[11744,410],[11742,420],[11756,434],[11772,434],[11812,406],[11832,408],[11850,400],[11868,382],[11914,358],[11950,320],[11964,314],[11978,322],[12010,318],[12138,380],[12170,354],[12236,362],[12298,334],[12312,320],[12312,308],[12264,266],[12230,268],[12188,226],[12174,222],[12132,174],[12134,164],[12202,104],[12194,80],[12238,30],[12228,18],[12214,18],[12180,-2],[12132,-56],[12132,-66],[12564,-66],[12570,-56],[12544,-28],[12540,-14],[12548,18],[12526,42],[12518,78],[12590,142],[12608,144],[12638,178],[12644,246],[12666,274],[12660,332],[12668,364],[12696,392],[12718,376],[12718,-1580],[12708,-1590],[12642,-1580],[12586,-1602],[12516,-1592],[12468,-1638],[12452,-1622],[12438,-1628],[12422,-1614],[12462,-1564],[12456,-1528],[12464,-1514],[12458,-1504],[12528,-1432],[12528,-1418],[12518,-1408],[12518,-1382],[12526,-1374],[12546,-1376],[12610,-1320],[12606,-1286],[12614,-1278],[12626,-1280],[12648,-1252],[12620,-1224],[12610,-1224],[12594,-1240],[12586,-1232],[12586,-1168],[12548,-1132],[12534,-1102],[12460,-1038],[12454,-1010],[12440,-992],[12470,-956],[12464,-928],[12442,-906],[12412,-890],[12396,-898],[12388,-890],[12388,-876],[12406,-852],[12400,-832],[12408,-808],[12400,-796],[12406,-784],[12404,-758],[12414,-742],[12394,-704],[12394,-690],[12364,-652],[12370,-624],[12362,-598],[12350,-584],[12368,-566],[12344,-512],[12372,-484],[12380,-458],[12418,-436],[12446,-404],[12432,-356],[12406,-330],[12402,-316],[12442,-278],[12442,-258],[12452,-240],[12444,-222],[12462,-204],[12466,-184],[12482,-164],[12476,-148],[12486,-138],[12506,-148],[12526,-132],[12078,-130],[12078,-140],[12060,-166],[12078,-192],[12058,-234],[12064,-260],[12040,-284],[12038,-300],[12046,-308],[12034,-322],[12024,-372],[12004,-398],[12012,-438],[12046,-474],[12050,-508],[12034,-530],[12072,-564],[12042,-602],[12042,-616],[12026,-632],[12014,-670],[11980,-704],[11998,-732],[12004,-778],[12018,-794],[12000,-816],[12000,-832],[12042,-872],[12068,-880],[12104,-904],[12124,-906],[12132,-914],[12132,-938],[12146,-954],[12150,-1004],[12140,-1014],[12124,-1012],[12098,-1046],[12108,-1100],[12142,-1132],[12158,-1126],[12180,-1134],[12248,-1188],[12248,-1212],[12270,-1280],[12256,-1320],[12256,-1368],[12204,-1414],[12196,-1440],[12202,-1468],[12180,-1502],[12216,-1578],[12208,-1586],[12160,-1586],[12110,-1624],[12086,-1624],[12074,-1636],[12030,-1652],[12006,-1676],[12010,-1688],[11992,-1704],[11954,-1690],[11890,-1696],[11866,-1708],[11848,-1706],[11798,-1678],[11742,-1678],[11732,-1658],[11704,-1632],[11654,-1638],[11622,-1666],[11572,-1676],[11534,-1708],[11512,-1700],[11488,-1702],[11476,-1690],[11466,-1690],[11454,-1698],[11392,-1704],[11348,-1698],[11322,-1722],[11310,-1714],[11294,-1724],[11244,-1726],[11244,-2068],[11262,-2078],[11312,-2050],[11362,-2056],[11392,-2050],[11410,-2036],[11440,-2042],[11448,-2034],[11482,-2062],[11510,-2056],[11548,-2062],[11568,-2042],[11594,-2060],[11614,-2084],[11612,-2092],[11640,-2120],[11694,-2122],[11812,-2034],[11824,-2034],[11852,-2056],[11868,-2046],[11880,-2052],[11922,-2050],[11942,-2040],[11998,-2082],[12042,-2080],[12060,-2064],[12080,-2084],[12092,-2086],[12176,-2004],[12252,-2030],[12266,-2030],[12280,-2020],[12308,-2028],[12326,-2016],[12354,-2030],[12378,-2022],[12406,-2026],[12426,-2006],[12486,-2010],[12506,-2018],[12522,-2008],[12544,-2014],[12556,-2002],[12576,-2008],[12592,-1998],[12622,-1998],[12650,-1984],[12686,-1952],[12718,-1994],[12718,-2084],[12710,-2092],[12678,-2078],[12640,-2120],[12606,-2110],[12590,-2116],[12564,-2146],[12574,-2176],[12588,-2190],[12580,-2198],[12550,-2196],[12536,-2184],[12516,-2196],[12478,-2198],[12456,-2182],[12438,-2180],[12418,-2190],[12404,-2186],[12378,-2196],[12352,-2196],[12322,-2212],[12270,-2260],[12232,-2256],[12212,-2262],[12196,-2252],[12178,-2264],[12156,-2256],[12142,-2262],[12120,-2260],[12080,-2278],[12054,-2282],[11988,-2360],[11940,-2370],[11922,-2386],[11908,-2380],[11872,-2412],[11778,-2436],[11744,-2472],[11728,-2470],[11672,-2498],[11648,-2522],[11652,-2552],[11632,-2578],[11640,-2596],[11636,-2618],[11642,-2634],[11636,-2656],[11656,-2680],[11664,-2726],[11652,-2798],[11582,-2866],[11564,-2894],[11568,-2912],[11514,-2970],[11536,-3000],[11582,-3042],[11572,-3052],[11586,-3098],[11576,-3126],[11584,-3152],[11574,-3230],[11582,-3276],[11570,-3292],[11576,-3350],[11596,-3372],[11586,-3394],[11594,-3428],[11618,-3476],[11608,-3494],[11582,-3478],[11554,-3504],[11584,-3540],[11564,-3560],[11568,-3570]]}
  ],
  /* THE GROUND. One painting for the whole snow country, from the woods west of the village to the Iron Gate and down into the first autumn leaves
     (tools/world_ground.py in the private repo), 2 world px to 1 art px. Nothing that stands is painted in: every tree, rock, house and lantern is a
     piece in maps.js. village.webp, stair.webp and pass.webp are cut from this same picture, so there is no join to see.
     The three roads have no picture of their own (`of`): they are the parts of the ground that the editor opens under their names. flow: the river. */
  paint:{
    ground:{x:-760,y:-800,w:8560,h:5440,flow:[1420,70,530,2622]},
    "mountain-road":{x:-760,y:-800,w:4160,h:3800,of:"ground"},
    "iron-road":{x:3200,y:-800,w:4600,h:2940,of:"ground"},
    "river-road":{x:1600,y:1000,w:2760,h:2000,of:"ground"},
    "falls-road":{x:2600,y:2440,w:1200,h:2200,of:"ground"},
    /* Skybreak Canyon, one picture (tools/world_ground/climb.py), see-through where the clouds are */
    "divide-road":{x:7700,y:-4080,w:5700,h:7424,late:true /* big, so it is fetched once Chapter 2 is won (canyon.js) */}
  },
  /* past the edge of every picture the same snow or forest floor goes on, as a tile laid on the world's own grid */
  tile:{snow:{},woods:{},clouds:{}},
  patch:{}
};
const streamRegion=r=>STREAM.atlas[r];
const streamRoad=id=>STREAM.roads.find(p=>p.id===id);
const streamPainting=p=>{const A=STREAM.paint[p.id]||STREAM.patch[p.id];return A?.im?.complete&&A.im.naturalWidth?A:null};
if(typeof Image!=="undefined")for(const t in STREAM.tile){const i=STREAM.tile[t].im=new Image();i.src="assets/story/connectors/tile_"+t+".webp"}
if(typeof Image!=="undefined")for(const [id,A] of [...Object.entries(STREAM.paint),...Object.entries(STREAM.patch)]){
  if(A.of)continue; // part of a bigger picture
  A.im=new Image();const src="assets/story/connectors/"+id+".webp";if(A.late)A.load=()=>{A.load=null;A.im.src=src;A.im.decode?.().catch(()=>{})};else A.im.src=src;
  /* the river in three lengths: above Frostfall, through it (Frostfall runs that part itself while he is there) and below */
  if(A.flow){const[x,y,w]=A.flow,im=new Image();im.src="assets/story/connectors/"+id+"_flow.webp";A.wet=[[0,330],[330,624,"stair"],[954,640],[1594,640],[2234,388,"falls"]].map(([sy,h,here])=>({x,y:y+sy,w,h,sy,at:-1,L:null,im,here}))}
}
/* The connectors are independent scenery layers in the editor, not loading zones.
   Their local origin is the painted rectangle in world space. */
if(typeof MK!=="undefined"&&typeof CAST!=="undefined")for(const p of STREAM.roads){
  const A=STREAM.paint[p.id],loc=([x,y])=>[x-A.x,y-A.y],polys=[];
  for(let i=1;i<p.points.length;i++){
    const a=p.points[i-1],b=p.points[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),nx=-dy/len*p.width,ny=dx/len*p.width;
    polys.push([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]].map(loc));
  }
  for(const [x,y] of p.points)polys.push(Array.from({length:20},(_,i)=>loc([x+Math.cos(i*Math.PI/10)*p.width,y+Math.sin(i*Math.PI/10)*p.width])));
  if(p.area)polys.push(p.area.map(loc));
  ROOMS[p.id]={w:A.w,h:A.h,floor:polys[0],more:polys.slice(1),solid:[],front:[],fires:[],lamps:[],dark:0,snow:0,doors:[],spawn:loc(p.points[Math.floor(p.points.length/2)]),back:"#141823"};
  CAST[p.id]=()=>[];SPOTS[p.id]=[];
}

const streamWorld=(r,x,y)=>{const o=streamRegion(r);return [x+o.x-SX,y+o.y-SY]};
const streamLocal=(r,x,y)=>{const o=streamRegion(r);return [x-o.x+SX,y-o.y+SY]};
const streamOpen=r=>STREAM.roads.filter(p=>(p.a===r||p.b===r)&&p.gate(STORY.flags));
const streamIn=(p,x,y)=>{const P=p.area,B=p.box||(p.box=[Math.min(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[0])),Math.max(...P.map(q=>q[1]))]);if(x<B[0]||y<B[1]||x>B[2]||y>B[3])return false;
  let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>y!=b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
function streamProject(road,x,y){
  let best={d:Infinity,s:0,x:0,y:0},total=0;
  for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
    const u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(l*l),0,1),px=a[0]+dx*u,py=a[1]+dy*u,d=Math.hypot(x-px,y-py);
    if(d<best.d)best={d,s:total+u*l,x:px,y:py};total+=l;
  }
  /* out on a road's open ground he is still on the road */if(road.area&&best.d>road.width*.9&&streamIn(road,x,y))best.d=road.width*.9;
  best.t=best.s/total;return best;
}
/* wide: clearings along a road, each an ellipse [x, y, half width, half height] */
const streamOnRoad=(r,x,y)=>streamOpen(r).some(p=>streamProject(p,x,y).d<=p.width||p.wide?.some(([a,b,c,d])=>((x-a)/c)**2+((y-b)/d)**2<=1));
const streamInMap=(r,x,y)=>{const o=streamRegion(r);return x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h};
/* World-space bounds include adjacent corridors, but collision still limits movement to
   the original polygons and road ribbons. Story-only lower bounds also permit north exits. */
const streamLimits=r=>{
  const o=streamRegion(r),roads=streamOpen(r);let l=o.x,t=o.y,u=o.x+o.w,v=o.y+o.h;
  for(const p of roads)for(const [x,y] of p.area?[...p.points,...p.area]:p.points){l=Math.min(l,x-p.width-8);t=Math.min(t,y-p.width-8);u=Math.max(u,x+p.width+8);v=Math.max(v,y+p.width+8)}
  return [l,t,u,v];
};
function streamBounds(){const o=streamRegion(STORY.room);if(!o)return;const B=streamLimits(STORY.room);AX0=B[0]-o.x+SX;AY0=B[1]-o.y+SY;AX1=B[2]-o.x+SX;AY1=B[3]-o.y+SY}
stBounds=(f=>on=>{AX0=70;AY0=274;f(on);if(on)streamBounds()})(stBounds);
const streamLoose=p=>typeof MK==="undefined"?[]:(MK.data.rooms[p.id]?.things||[]).filter(o=>typeof KIT!=="undefined"&&KIT[o.k]?.tab==="scenery");
/* only the pieces that stand within reach of the road can ever be in the way; the list is made once */
function streamLooseNear(p){
  const L=MK.data.rooms[p.id]?.things||[];if(p.nearOf===L&&p.nearN===L.length&&!window.EDITOR)return p.nearL;
  const A=STREAM.paint[p.id];p.nearOf=L;p.nearN=L.length;
  return p.nearL=streamLoose(p).flatMap(o=>mtFeet(o).map(([dx,dy,rx,ry])=>[A.x+o.x+dx,A.y+o.y+dy,rx+12,ry+5])).filter(f=>window.EDITOR||streamProject(p,f[0],f[1]).d<p.width+f[2]+60);
}
function streamLooseBlock(r,wx,wy){
  if(typeof mtFeet==="undefined")return false;
  return streamOpen(r).some(p=>streamLooseNear(p).some(([x,y,rx,ry])=>((wx-x)/rx)**2+((wy-y)/ry)**2<1));
}
const streamBaseFree=stFree;
stFree=(x,y)=>{
  const r=STORY.room;
  if(STORY.on&&streamRegion(r)){
    const [wx,wy]=streamWorld(r,x,y);
    if(streamLooseBlock(r,wx,wy))return false;
  }
  if(streamBaseFree(x,y))return true;if(!STORY.on||!streamRegion(r))return false;const [wx,wy]=streamWorld(r,x,y);
  return streamOnRoad(r,wx,wy);
};
/* Guide/camera keep their local coordinate contract. Only the camera clamp expands when
   close to a connection, gradually, so distant map edges retain their original framing. */
function streamClamp(C,hw,hh){
  const r=STORY.room,o=streamRegion(r);if(!o)return false;
  const k=cats[0],[wx,wy]=streamWorld(r,k.x,k.y);
  let closest=null;for(const p of streamOpen(r)){const q=streamProject(p,wx,wy);if(!closest||q.d<closest.q.d)closest={p,q}}
  let a=0,B=[o.x,o.y,o.x+o.w,o.y+o.h];
  if(closest){const {p,q}=closest,n=streamRegion(p.a===r?p.b:p.a);a=clamp(1-Math.max(0,q.d-p.width-100)/550,0,1);a=a*a*(3-2*a);
    // Identical world-space limits from either side of the same road.
    B=[Math.min(o.x,n.x),Math.min(o.y,n.y),Math.max(o.x+o.w,n.x+n.w),Math.max(o.y+o.h,n.y+n.h)];
    for(const [x,y] of p.area?[...p.points,...p.area]:p.points){B[0]=Math.min(B[0],x-680);B[1]=Math.min(B[1],y-400);B[2]=Math.max(B[2],x+680);B[3]=Math.max(B[3],y+400)}
  }
  const l=lerp(SX,B[0]-o.x+SX,a),t=lerp(SY,B[1]-o.y+SY,a),u=lerp(SX+o.w,B[2]-o.x+SX,a),v=lerp(SY+o.h,B[3]-o.y+SY,a);
  C.x=clamp(C.x,l+hw,u-hw);C.y=clamp(C.y,t+hh,v-hh);return true;
}
/* Move the local frame, not Shadow in world space. Keep velocity, facing, zoom, animation,
   and the player-bound rush / slash VFX. Reinitialize only region-owned entities. */
function streamRebase(to){
  const from=STORY.room,k=cats[0],[wx,wy]=streamWorld(from,k.x,k.y),[nx,ny]=streamLocal(to,wx,wy),dx=nx-k.x,dy=ny-k.y,
    cx=STORY.cam.x,cy=STORY.cam.y,cz=STORY.cam.z,fx=cam.x,fy=cam.y,
    motion={vx:k.vx,vy:k.vy,dash:k.dash,rush:k.rush},sw=k.sw;
  const carryGhosts=ghosts.filter(q=>Math.hypot(q.x-k.x,q.y-k.y)<320);
  const carryParts=parts.filter(q=>Math.hypot(q.x-k.x,q.y-k.y)<240);
  STORY.near=null;STORY.title=null;STORY.look=null;STORY.fade=0;STORY.fadeTo=null;
  if(to==="stair")STORY.flags.stair=1;if(to==="pass")STORY.flags.pass=1;
  const mate=typeof COOP!=="undefined"?COOP.guest():null,mp=mate?{x:mate.x+dx,y:mate.y+dy,vx:mate.vx,vy:mate.vy}:null;
  stRoom(to,[nx-SX,ny-SY]);if(mate&&stFree(mp.x,mp.y))Object.assign(mate,mp);Object.assign(k,motion);k.lk=0;k.hitSet?.clear();k.dashSet?.clear();
  if(k.rush){const r=k.rush;r.x0+=dx;r.y0+=dy;r.px+=dx;r.py+=dy;r.set.clear();if(r.rib){const b=r.rib;b.x1+=dx;b.y1+=dy;b.x2+=dx;b.y2+=dy;fxs.push(b)}}
  if(sw){sw.x+=dx;sw.y+=dy;fxs.push(sw)}
  for(const q of [...carryGhosts,...carryParts]){q.x+=dx;q.y+=dy}ghosts.push(...carryGhosts);parts.push(...carryParts);
  STORY.px=nx;STORY.py=ny;STORY.cam.x=cx+dx;STORY.cam.y=cy+dy;STORY.cam.z=cz;cam.x=fx+dx;cam.y=fy+dy;
  if(to==="timber"){if(STORY.flags.whole)k.lv=Math.max(3,k.lv);STORY.flags.tfat="leaf";TF.back()}
  STORY.fade=0;STORY.fadeTo=null;svWrite(true);
}
/* how dark it is here: one value for the whole screen, sliding from one region's to the next along the road */
function streamDark(){const r=STORY.room,k=cats[0];if(!streamRegion(r)||!k)return null;const[x,y]=streamWorld(r,k.x,k.y);let v=ROOMS[r].dark,d=1e9;
  for(const p of streamOpen(r)){const q=streamProject(p,x,y);if(q.d>p.width+260||q.d>d)continue;d=q.d;const u=clamp((q.t-.12)/.76,0,1),w=clamp(1-(q.d-p.width)/260,0,1);v=lerp(ROOMS[r].dark,lerp(ROOMS[p.a].dark,ROOMS[p.b].dark,u*u*(3-2*u)),w)}return v}
function streamStep(){
  if(!roadReady()||paused||!streamRegion(STORY.room))return;
  const r=STORY.room,k=cats[0],[x,y]=streamWorld(r,k.x,k.y);
  for(const p of streamOpen(r)){const q=streamProject(p,x,y);if(q.d>p.width)continue;
    // Hysteresis avoids repeated room swaps on the exact centre line.
    if(p.a===p.b)continue; // a dead-end road out of one region: nothing to hand over to
    if(r===p.a&&q.t>.53){streamRebase(p.b);return}
    if(r===p.b&&q.t<.47){streamRebase(p.a);return}
  }
}
stStep=(f=>dt=>{f(dt);if(STORY.on&&streamRegion(STORY.room)){streamBounds();streamStep()}})(stStep);
/* Open world, fair warning: heading down the river road before Chapter 1 is done, Elder Whiskers speaks up once each time the game is
   started. Nothing stops Shadow; it is the player's call. */
if(typeof TALK!=="undefined"){Object.assign(TALK,{
  south0:[[E_,"Shadow. Stop a moment. That road runs down out of the snow, into Timberfall."],
    [E_,"You've no moon in you yet. The four shards are still out on this mountain, and without them your blade is just a blade."],
    [E_,"Whatever waits in those trees is stronger than anything up here. Stronger than the Iron Maw, even."],
    [E_,"Turn around. Win back the shards, deal with the Maw, then go. Or go now, and I'll keep a lantern lit for you."],
    [S_,"I hear you, Elder."]],
  south1:[[E_,"Shadow. You've got your moon back, I can feel it from here. But the Iron Maw still holds the gate, and Mochi is still behind it."],
    [E_,"The foes down in Timberfall are stronger still. Finish what's up here first."],
    [E_,"Or don't. It's your neck, not mine."],
    [S_,"I hear you, Elder."]]});
let streamWarned=false;
startStory=(f=>w=>{streamWarned=false;return f(w)})(startStory);
stStep=(f=>dt=>{f(dt);const F=STORY.flags,k=cats[0];if(streamWarned||!STORY.on||F.ch1||STORY.room!=="stair"||STORY.mode!=="play"||STORY.talk||STORY.fadeTo||STORY.card||AMBUSH||!k||k.down||window.PG)return;
  const p=streamRoad("river-road"),[x,y]=streamWorld("stair",k.x,k.y),q=streamProject(p,x,y);
  if(q.d<=p.width&&q.t>.12&&q.t<.5){streamWarned=true;k.vx=k.vy=0;say(F.whole?"south1":"south0")}})(stStep);}
/* Disable old interact-to-teleport shortcuts. Gates still have their story prerequisite. */
const streamVillageGate=SPOTS.village.find(s=>s.gate);
delete streamVillageGate.gate;
streamVillageGate.when=F=>!!F.stone&&!F.road;
streamVillageGate.act=()=>{if(!STORY.flags.stone)return say("gate0");say("end",()=>{STORY.flags.road=1;streamBounds()})};
SPOTS.stair=SPOTS.stair.filter(s=>!s.back);
SPOTS.pass[0].when=F=>!F.ch1;
/* The Chapter 1 gate is the rescue chamber, not the road to the next biome.
   The idle lantern sends Shadow back along the Iron road, then down the low river bank. */
function streamBend(p,x,y,reverse=false){
  const q=streamProject(p,x,y),pts=p.points,walk=reverse?[...pts].reverse():pts;
  let d=0,goal=walk.at(-1),left=(reverse?1-q.t:q.t)*pts.slice(1).reduce((n,b,i)=>n+Math.hypot(b[0]-pts[i][0],b[1]-pts[i][1]),0)+110;
  for(let i=1;i<walk.length;i++){const a=walk[i-1],b=walk[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d+l>=left){const t=clamp((left-d)/l,0,1);goal=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];break}d+=l}
  const v=streamLocal(STORY.room,...goal).map((a,i)=>a-(i?SY:SX));v.direct=true;return v
}
stAim=(f=>()=>{const r=STORY.room,k=cats[0],F=STORY.flags;if(!STORY.on||!k||!streamRegion(r)||STORY.near)return f();
  const [wx,wy]=streamWorld(r,k.x,k.y),p=streamOpen(r).find(p=>streamProject(p,wx,wy).d<=p.width+10);
  if(r==="falls"||r==="divide")return null; // nothing to be led to here
  if(!streamInMap(r,wx,wy))return p?streamBend(p,wx,wy,p.id==="iron-road"&&!!F.ch1):null;
  if(F.ch1&&r==="pass"){
    const iron=streamRoad("iron-road");if(p===iron)return streamBend(iron,wx,wy,true);
    const v=[125,430];v.direct=true;return v
  }
  if(F.ch1&&r==="stair"){
    const river=streamRoad("river-road");if(p===river)return streamBend(river,wx,wy);
    return [1208,1040]; // the east end of the low bridge; the navigation grid finds the way there
  }
  return f()
})(stAim);
const streamVisible=(x,y,w,h)=>x+w>cam.x-W/2/cam.z-250&&x<cam.x+W/2/cam.z+250&&y+h>cam.y-H/2/cam.z-250&&y<cam.y+H/2/cam.z+250;
/* a picture on the shared world, only as much of it as the screen shows */
function streamShow(im,X,Y,w,h){const u=cam.x-W/2/cam.z-60,v=cam.y-H/2/cam.z-60,k=w/im.naturalWidth,a=Math.max(0,Math.floor((u-X)/k)),b=Math.max(0,Math.floor((v-Y)/k)),c=Math.min(im.naturalWidth,Math.ceil((u+W/cam.z+120-X)/k)),d=Math.min(im.naturalHeight,Math.ceil((v+H/cam.z+120-Y)/k));if(c>a&&d>b)g.drawImage(im,a,b,c-a,d-b,X+a*k,Y+b*k,(c-a)*k,(d-b)*k)}
function streamPiece(id,o){const A=streamPainting({id});if(A)streamShow(A.im,SX+A.x-o.x,SY+A.y-o.y,A.w,A.h);return A}
/* what lies under and around every picture */
function streamBase(o){const k=(t,x0,y0,x1,y1)=>{const T=STREAM.tile[t];if(!T?.im?.complete||!T.im.naturalWidth)return;T.p=T.p||g.createPattern(T.im,"repeat");
    const u=(cam.x-W/2/cam.z-SX+o.x)/2-4,v=(cam.y-H/2/cam.z-SY+o.y)/2-4,a=Math.max(x0/2,u),b=Math.max(y0/2,v),c=Math.min(x1/2,u+W/cam.z/2+8),d=Math.min(y1/2,v+H/cam.z/2+8);if(c<=a||d<=b)return;
    g.save();g.translate(SX-o.x,SY-o.y);g.scale(2,2);g.fillStyle=T.p;g.fillRect(a,b,c-a,d-b);g.restore()};
  k("snow",-1e5,-1e5,1e5,1e5);k("woods",7780,2040,1e5,1e5);k("woods",1570,4620,1e5,1e5);
  /* the sea of clouds under Heaven's Divide drifts, and lies deeper than the city: it follows the camera a little */
  const D=STREAM.atlas.divide;if(D)clouds(o,D)}
function clouds(o,D){const T=STREAM.tile.clouds;if(!T.im?.complete||!T.im.naturalWidth)return;T.p=T.p||g.createPattern(T.im,"repeat");const X=SX+D.x-o.x,Y=SY+D.y-o.y,x0=Math.max(X,cam.x-W/2/cam.z-20),y0=Math.max(Y,cam.y-H/2/cam.z-20),x1=Math.min(X+D.w,cam.x+W/2/cam.z+20),y1=Math.min(Y+10580,cam.y+H/2/cam.z+20);if(x1<=x0||y1<=y0)return;
  const u=Math.round((cam.x-X)*.35/2)*2+time*9,v=Math.round((cam.y-Y)*.35/2)*2;g.save();g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();g.translate(X+u,Y+v);g.scale(2,2);g.fillStyle=T.p;g.fillRect((x0-X-u)/2-1,(y0-Y-v)/2-1,(x1-x0)/2+2,(y1-y0)/2+2);g.restore()}
function streamRoadDraw(p,o){
  const A=streamPiece(p.id,o);if(!A||!A.wet)return;
  // the river runs here just as it does in Frostfall
  const X=A.x-o.x,Y=A.y-o.y;for(const Q of A.wet)if(Q.here!==STORY.room&&streamVisible(SX+X+Q.x*2,SY+Y+Q.y*2,Q.w*2,Q.h*2))stWater(Q,X,Y,A.im,Q.im)
}
/* Trees that stand across a map's edge. The south gate is always open: the way to Timberfall is never hidden. */
function streamEdges(o){for(const id in STREAM.patch)streamPiece(id,o)}
/* the falls are drawn once their own picture lies on top; also answers whether a spot down there is water */
const streamFalls=()=>STREAM.paint.ground.wet?.find(Q=>Q.here==="falls");
function streamFallsDraw(o){const A=streamPainting({id:"ground"}),Q=streamFalls();if(A&&Q)stWater(Q,A.x-o.x,A.y-o.y,A.im,Q.im)}
function streamWet(x,y){const Q=streamFalls(),A=STREAM.paint.ground,R=STREAM.atlas.falls;if(!Q?.M)return false;const a=((x+R.x-A.x)>>1)-Q.x,b=((y+R.y-A.y)>>1)-Q.y;return a>=0&&b>=0&&a<Q.w&&b<Q.h&&Q.M[b*Q.w+a]==1}
function streamNeighbor(r,o){
  const n=streamRegion(r),im=STORY.img[r],x=SX+n.x-o.x,y=SY+n.y-o.y;
  if(!im||!im.complete||!im.naturalWidth||!streamVisible(x,y,n.w,n.h))return;
  if(r==="timber"||r==="divide")streamShow(im,x,y,n.w,n.h); // the snow country is all one picture, already drawn
  // Local terrain details stay visible from the adjoining road, before its simulation activates.
  const dx=n.x-o.x,dy=n.y-o.y,ox=cam.x,oy=cam.y;g.save();g.translate(dx,dy);cam.x-=dx;cam.y-=dy;
  try{
    if(r==="timber"&&TF.preview)TF.preview();
    if(r==="pass"&&STORY.flags.ch1&&gateCut()){const was=ENDG.open;ENDG.open=1;drawGate();ENDG.open=was}
  }finally{cam.x=ox;cam.y=oy;g.restore()}
}
/* every standing piece of the other maps and of the roads, in world coordinates */
function streamStands(r,B){const L=[];
  const take=(things,X,Y)=>{for(const item of things||[]){const K=typeof KIT!=="undefined"&&KIT[item.k];if(!K||K.tab!=="scenery"||!K.draw)continue;const x=X+item.x,y=Y+item.y;if(!B||x>B[0]&&x<B[2]&&y>B[1]&&y<B[3])L.push({item,x,y})}};
  for(const n in STREAM.atlas)if(n!==r)take(MK.data.rooms[n]?.things,STREAM.atlas[n].x,STREAM.atlas[n].y);
  for(const p of STREAM.roads)if(r!==p.id&&(window.EDITOR||p.gate(STORY.flags))){/* the editor shows every road, whatever the story has opened */const A=STREAM.paint[p.id];take(MK.data.rooms[p.id]?.things,A.x,A.y)}
  return L}
/* Give edited connector props the same depth sorting as the rest of the world.
   Attach both sides of the road to the current floating origin; they remain stable
   when the engine rebases on the opposite region. */
if(typeof MK!=="undefined")stRoom=(f=>(r,at)=>{
  f(r,at);const o=streamRegion(r);if(!o||window.EDITOR)return;
  /* Everything that stands anywhere near, whichever map it belongs to, is sorted in with the cats: no crown is ever cut off at a map's edge. */
  const B=streamLimits(r);for(const A of streamStands(r,[B[0]-900,B[1]-500,B[2]+900,B[3]+900])){
    const {item}=A,x=SX+A.x-o.x,y=SY+A.y-o.y,K=KIT[item.k],t={near:!!K.deck};
    const q={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,seen:()=>mtSeen(K,x,y),f:()=>K.draw(x,y,t,item)};
    Object.defineProperty(q,"x",{get:()=>-9999,set(){}});Object.defineProperty(q,"y",{get:()=>K.under?-9e4:y,set(){}});props.push(q);
    if(K.deck){const d={t:"story",r:-1e4,w:0,wv:0,vx:0,vy:0,grow:0,cut:false,seen:()=>mtSeen(K,x,y),f:()=>K.draw(x,y,null,item)};Object.defineProperty(d,"x",{get:()=>-9999,set(){}});Object.defineProperty(d,"y",{get:()=>-1e5,set(){}});props.push(d)}
  }
})(stRoom);
const streamGlow={r:null,L:[]};
if(typeof lightPass!=="undefined")lightPass=(f=>()=>{f();const o=STORY.on&&streamRegion(STORY.room);if(!o||window.EDITOR)return;
  if(streamGlow.r!==STORY.room){streamGlow.r=STORY.room;streamGlow.L=streamStands(STORY.room).filter(s=>KIT[s.item.k].light)}
  for(const s of streamGlow.L){const l=KIT[s.item.k].light,x=SX+s.x-o.x+(l.x||0),y=SY+s.y-o.y+l.y;if(streamVisible(x-l.r,y-l.r,l.r*2,l.r*2))glow(x,y,l.r,l.col,.34)}
})(lightPass);
/* THE EDITOR shows a map with everything that stands round it; only the pieces of the map that is open can be picked up, the rest is faded. */
/* what is drawn first: a garden lies under everything that stands on it */
const streamDepth=s=>KIT[s.item.k].under?s.y-1e6:s.y;
function streamAround(r,o){const L=streamStands(r).filter(s=>{const K=KIT[s.item.k];return streamVisible(SX+s.x-o.x-K.w/2,SY+s.y-o.y-K.h,K.w,K.h)}).sort((a,b)=>streamDepth(a)-streamDepth(b));g.save();g.globalAlpha=.5;for(const s of L)KIT[s.item.k].draw(SX+s.x-o.x,SY+s.y-o.y,{a:.5},s.item);g.restore()}
drawStage=(f=>()=>{if(window.EDITOR){
  const p=streamRoad(STORY.room),A=p?STREAM.paint[p.id]:streamRegion(STORY.room);if(!A)return f();
  g.imageSmoothingEnabled=false;streamBase(A);streamPiece("ground",A);streamPiece("divide-road",A);
  if(typeof hdLoad!="undefined")hdLoad();if(typeof cnLoad!="undefined")cnLoad();
  for(const r of["timber","divide"]){const T=streamRegion(r),im=STORY.img[r];if(im?.complete&&im.naturalWidth)streamShow(im,SX+T.x-A.x,SY+T.y-A.y,T.w,T.h)}
  if(!p)f();streamAround(STORY.room,A);return
}const r=STORY.room,o=STORY.on&&streamRegion(r);if(!o)return f();
  g.save();g.imageSmoothingEnabled=false;g.fillStyle="#141823";g.fillRect(cam.x-W/cam.z-300,cam.y-H/cam.z-300,2*W/cam.z+600,2*H/cam.z+600);
  streamBase(o);streamRoadDraw({id:"ground"},o);
  for(const p of STREAM.roads)if(!STREAM.paint[p.id].of&&p.gate(STORY.flags))streamRoadDraw(p,o);
  for(const n in STREAM.atlas)if(n!==r)streamNeighbor(n,o);
  f();if(r==="falls")streamFallsDraw(o);
  streamEdges(o);
  g.restore()
})(drawStage);
/* Preload Timberfall as soon as the story starts so its painting is available before
   it reaches the viewport. No synchronous asset loading at a region handoff. */
startStory=(f=>w=>{const ok=f(w);if(ok)c2Load();return ok})(startStory);
/* Minimap uses the same atlas and trail geometry as collision. */
function streamMiniPaths(r,x0,y0,sc,xx,yy){
  const o=streamRegion(r);if(!o)return false;
  const drawPoly=(p,dx,dy)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(xx(x+dx),yy(y+dy)):g.moveTo(xx(x+dx),yy(y+dy)));g.closePath();g.fillStyle="#77705e";g.fill();g.strokeStyle="#b4a282";g.lineWidth=1;g.stroke()};
  for(const p of STREAM.roads)if(p.area&&p.gate(STORY.flags))drawPoly(p.area,-o.x,-o.y);
  for(const n in STREAM.atlas){const a=streamRegion(n),R=ROOMS[n];for(const p of[R.floor,...R.more||[]])drawPoly(p,a.x-o.x,a.y-o.y)}
  for(const p of STREAM.roads)if(p.gate(STORY.flags)){g.beginPath();p.points.forEach(([x,y],i)=>i?g.lineTo(xx(x-o.x),yy(y-o.y)):g.moveTo(xx(x-o.x),yy(y-o.y)));g.lineWidth=p.width*2*sc;g.lineJoin="round";g.lineCap="round";g.strokeStyle="#aaa08a";g.stroke()}
  return true;
}


