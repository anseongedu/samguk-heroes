'use strict';(()=>{
if(typeof CanvasRenderingContext2D!=='undefined'&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r=0){const q=Array.isArray(r)?r:[r,r,r,r];this.beginPath();this.moveTo(x+q[0],y);this.lineTo(x+w-q[1],y);this.quadraticCurveTo(x+w,y,x+w,y+q[1]);this.lineTo(x+w,y+h-q[2]);this.quadraticCurveTo(x+w,y+h,x+w-q[2],y+h);this.lineTo(x+q[3],y+h);this.quadraticCurveTo(x,y+h,x,y+h-q[3]);this.lineTo(x,y+q[0]);this.quadraticCurveTo(x,y,x+q[0],y);this.closePath();return this}
if(!Object.hasOwn)Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
// All coordinates below use the portrait artist's 314-unit face grid.
// Face: temple center, brow, philtrum center, mouth, relative temple and jaw sizes.
const anchors=[
 [157,113,159,203,1,.94],[158,111,161,202,1.02,1.05],[159,94,162,182,1.14,1.1],[156,111,158,205,.98,.94],
 [158,104,164,197,1.05,1.02],[158,94,160,180,1.03,1.03],[159,104,163,200,1,.98],[159,111,162,201,1.02,.96],
 [158,89,161,181,1.10,1.14],[159,104,161,197,1.03,1.09],[157,119,161,206,.99,.94],[157,106,160,201,1,.98],
 [158,111,161,203,1,.89],[158,116,161,206,1,.93],[158,115,162,202,1,.97],[159,116,162,206,1,.93]
]
// Each ornament stores its crop plus the point and scale needed to fit the face.
const hairMap=[
[37,3,238,273,158,161,.95,.80],[313,0,312,302,494,143,1.00,.91],
[629,0,276,309,791,172,.99,.86],[939,6,315,303,1099,116,1.10,1.03],
[0,310,296,315,181,476,1.04,.88],[346,308,255,308,477,483,.95,.80],
[625,313,315,314,788,483,.92,.78],[945,319,303,310,1101,497,.95,.78]
]
const hatMap=[
[21,627,288,313,155,834,1.04,.86],[343,625,282,316,473,845,1.03,.82],
[652,628,281,313,781,839,1.04,.82],[948,630,303,319,1097,834,1.02,.86],
[14,948,282,246,155,1131,.88,.81],[334,961,294,293,453,1100,.94,.92],
[634,948,288,242,776,1126,.89,.86],[944,948,310,289,1095,1145,.88,.83]]
const beardMap=[
 [67,107,305,138,220,116,.325,.32],[458,92,328,133,625,103,.28,.238],
 [832,78,391,133,1025,111,.30,.255],[72,366,294,240,222,375,.355,.352],
 [463,340,330,322,626,354,.37,.41],[867,330,315,287,1027,345,.43,.29],
 [28,678,405,398,231,714,.44,.384],[469,682,315,539,628,696,.46,.414],
 [894,692,256,444,1026,706,.406,.35]
]
const faceTypes=['은갑의 청년','강직한 대장','풍채 좋은 호족','젊은 문사','흉터 난 맹장','온화한 선비','노련한 책사','금갑의 용장','백전노장','북방의 호걸','냉철한 참모','기병 대장','비단옷의 귀인','붉은 갑옷의 장수','궁중의 지략가','은갑의 용사']
const hairTypes=['상투','흩날림','붉은 두건','긴 머리','높은 묶음','금관 상투','봉황 장식','꽃비녀']
const hatTypes=['없음','백호투구','적영투구','청영투구','황금사자투구','관모','녹색 두건','윤건','털모자']
const beardTypes=['없음','가는 콧수염','짧은 콧수염','치켜올린 수염','뾰족수염','세 갈래 수염','짧은 턱수염','구레나룻','긴 수염','가느다란 염소수염']
const cutHair=new Map()
function hairLayer(image,style,hat){
 const slot=style+(hat?8:0)
 if(cutHair.has(slot))return cutHair.get(slot)
 const [sx,sy,sw,sh,ax,ay]=hairMap[style]
 const cv=document.createElement("canvas")
 cv.width=sw;cv.height=sh
 const c=cv.getContext("2d")
 c.drawImage(image,sx,sy,sw,sh,0,0,sw,sh)
 c.globalCompositeOperation='destination-in'
 function fade(l,t,r,b,from,to){
  const g=c.createLinearGradient(l,t,r,b)
  g.addColorStop(0,'rgba(0,0,0,'+from+')');g.addColorStop(1,'rgba(0,0,0,'+to+')')
  c.fillStyle=g;c.fillRect(0,0,sw,sh)
 }
 if(hat)fade(0,ay-sy-19,0,ay-sy+18,0,1)
 if([3,4].includes(style)){
  fade(0,sh-79,0,sh,1,0)
  fade(sw-22,0,sw,0,1,0);fade(0,0,20,0,0,1)
 }
 cutHair.set(slot,cv);return cv
}
function compose(ctx,images,parts){
 const {face:f,hair:h,hat:t,beard:b}=parts
 const [x,brow,m,mouth,w,j]=anchors[f],dy=133-brow
 const left=Math.round(f%4*313.5)+3,top=Math.round(Math.floor(f/4)*313.5)+3
 ctx.save()
 ctx.scale(ctx.canvas.width/314,ctx.canvas.height/314)
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 ctx.fillStyle='#211c1c';ctx.fillRect(0,0,314,314);ctx.drawImage(images[0],left,top,307,2,0,0,314,dy+2);let shade=ctx.createLinearGradient(0,0,0,dy+3);shade.addColorStop(0,'#1b1717');shade.addColorStop(1,'rgba(28,23,23,0)');ctx.fillStyle=shade;ctx.fillRect(0,0,314,dy+3)
 ctx.drawImage(images[0],left,top,307,307,0,dy,314,314)
 function piece(img,[sx,sy,sw,sh,ax,ay,rx,ry],px,py,factor,shrink=1){
  const X=rx*factor*shrink,Y=ry*shrink
  ctx.save();ctx.shadowColor='rgba(24,9,4,0.55)';ctx.shadowBlur=5;ctx.shadowOffsetY=3
  const isHair=img===1&&sy<400;ctx.drawImage(isHair?hairLayer(images[1],h,t):images[img],isHair?0:sx,isHair?0:sy,sw,sh,px-(ax-sx)*X,py-(ay-sy)*Y,sw*X,sh*Y)
  ctx.restore()
 }
 // Under a helmet, only the hair below its rim remains visible.
 if(t){
   ctx.save()
   
   piece(1,hairMap[h],x,96,w,.94)
   ctx.restore()
   piece(1,hatMap[t-1],x,t===2?106:111,w)
 }else piece(1,hairMap[h],x,h===7?82:h===3?73:h===2?98:84,w)
 if(b)piece(2,beardMap[b-1],m,mouth+dy-(b===6?20:b===5?15:17),j)
 const vignette=ctx.createRadialGradient(157,147,90,157,147,221)
 vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(8,5,3,0.34)')
 ctx.fillStyle=vignette;ctx.fillRect(0,0,314,314)
 ctx.restore()
}

;
const DB=window.sgData, imgs=[], art=DB.art
const packs=new Map()
window.sgPortraits=(offset,list)=>list.forEach((v,j)=>imgs[offset+j]=v)
function fillPortrait(img){
 const id=Number(img.dataset.officer)
 if(imgs[id]){img.src=imgs[id];return}
 const group=Math.floor(id/10)
 if(!packs.has(group)){
  packs.set(group,new Promise((yes,no)=>{
   const script=document.createElement('script')
   script.src='faces-'+String(group).padStart(2,'0')+'.js'
   script.onload=()=>{script.remove();yes()}
   script.onerror=()=>{script.remove();packs.delete(group);no()}
   document.head.append(script)
  }))
 }
 packs.get(group).then(()=>{if(img.isConnected&&imgs[id])img.src=imgs[id]}).catch(()=>{
  if(img.isConnected&&!img.dataset.retry){img.dataset.retry='1';setTimeout(()=>fillPortrait(img),800)}
 })
}
new MutationObserver(changes=>{
 for(const change of changes)for(const el of change.addedNodes){
  if(el.nodeType!==1||!el.isConnected)continue
  if(el.matches('img[data-officer]'))fillPortrait(el)
  el.querySelectorAll('img[data-officer]').forEach(fillPortrait)
 }
}).observe(document.body,{childList:true,subtree:true})

const stats=['통솔','무력','지력','정치','매력'], types=['창병','기병','궁병']
const effects={돌:'첫 타격 피해 +50%',기:'기병 속도와 위력 상승',궁:'사거리 +20% · 궁병 강화',수:'강변 전투력 +20%',방:'수비 중 받는 피해 −18%',공:'공격전에서 성벽 효과 절반',일:'접전 피해 +14%',지:'통솔 부대 수용량 +15%',화:'전법에 화공 피해 추가',매:'숲과 산지에서 전투력 +20%',교:'교란 성공률 상승 · 전법으로 적 혼란',간:'계략과 전법 피해 감소',군:'출진 군량 −15%',내:'개발 및 보수 효과 +25%',인:'등용 확률 +15%p',외:'외교 비용 −20%',의:'전투 후 손실 병력 20% 회복',고:'전법으로 아군 사기를 끌어올림'}
const H=[null,...DB.roster.map((line,i)=>{const [name,han,role,alias='']=line.split(' '),[v,k]=DB.stats[i];return{id:i+1,name,han,role,alias,v,k,photo:i}})]
const CAND=441
const sides=[
 [1,'유','1f9e58','관우와 장비를 앞세워 소패에서 서주를 노리세요.'],
 [51,'조','2c6fd6','인재와 물자가 넉넉한 중원에서 여포와 겨룹니다.'],
 [102,'손','d6382f','주유의 지략을 빌려 장강 남쪽으로 진출하세요.'],
 [151,'여','8a3fb0','기병의 돌파력으로 포위망을 뚫으세요.'],
 [156,'원','dca01e','풍부한 병력을 바탕으로 하북을 통일하세요.'],
 [186,'유','f232a5','형주의 비옥한 땅과 장강을 지키세요.'],
 [194,'마','17b28a','서량 기병을 이끌고 관중으로 진출하세요.'],
 [157,'원','53a8cb','수춘을 중심으로 강동과 중원을 잇습니다.'],
 [191,'유','235d89','촉의 산세를 활용해 내실을 다지세요.'],
 [184,'공','4248cc','백마 기병과 함께 북방의 패권을 노리세요.'],
 [171,'이','a197cc','한 황실이 머무는 장안을 지키세요.'],
 [185,'도','d98c54','서주의 인재를 모아 강국 사이에서 살아남으세요.'],
 [193,'장','f47d11','한중의 험준한 산길을 지키며 병력을 키우세요.'],
 [355,'공','4fb322','북해의 명망으로 인재를 끌어모으세요.'],
 [357,'유','7b496e','태사자와 함께 손책을 저지하세요.'],
 [359,'엄','e56df3','오군에서 강동의 호족들을 규합하세요.'],
 [284,'왕','fe2a6e','회계에서 해안 교역을 키우고 북상하세요.'],
 [358,'공','7f4f04','요동에서 기회를 엿보며 남하하세요.'],
 [401,'장','9d353c','하내를 지켜 중원으로 통하는 길을 여세요.'],
 [404,'사','9d8fff','외진 교지에서 힘을 길러 북상하세요.'],
 [195,'한','818e00','금성의 기병을 이끌고 서량을 제패하세요.'],
 [361,'장','da80c2','흑산군의 기동력으로 하북을 흔드세요.'],
 [173,'장','a91271','장수와 함께 관중과 중원 사이의 길목을 노리세요.'],
 [196,'맹','ef7a8e','남만의 용사들과 익주를 공략하세요.'],
 [153,'동','5b4a86','서량의 철기로 낙양을 장악하고 천하를 흔드세요.'],
 [101,'견','d6382f','장사 태수로 의병을 일으켜 동탁을 치고 강동으로 나아가세요.'],
 [103,'권','d6382f','장강의 천험과 주유의 지략으로 조조의 남하를 막으세요.'],
 [181,'황','e0b414','태평도 신도들을 이끌고 한실을 무너뜨려 새 세상을 여세요.'],
 [177,'하','9f314c','대장군의 권세로 황건의 난을 평정하고 한실 조정을 지키세요.'],
 [192,'언','f47d11','익주의 산세와 곡창을 발판으로 천하의 한쪽을 지키세요.'],
 [188,'종','7f4f04','형주의 유산을 지키며 조조와 손권 사이에서 살아남으세요.'],
 [438,'강','c720a8','요동의 기병으로 북방의 패권을 지키세요.'],
 [CAND,'신','12a5a0','나만의 군주를 만들어 상용에서 시작합니다.']
]
const cities=[
 // 이름 · 지도 위치 · 군주 · 주둔군(백) · 지형 · 초기 무장
 ['소패',570,222,1,114,'평지',1,2,3,41,42],
 ['진류',462,189,51,148,'평지',51,52,56,57,58,69,251,281],
 ['복양',518,144,151,139,'평지',151,152,154,155,55,369,370,372,373],
 ['업',461,97,156,165,'평지',156,158,159,161,162,163,367,371,436],
 ['평원',544,84,156,85,'강변',165,166,167,283,375,64],
 ['북평',610,48,184,122,'평지',184,5,417,418,419,420],
 ['양평',690,33,358,93,'산지',358,438],
 ['진양',371,75,361,91,'산지',361,365],
 ['하내',385,135,401,84,'강변',401,273],
 ['낙양',349,195,0,42,'평지'],
 ['장안',253,175,171,155,'산지',171,172,60,421,422,176,353,354],
 ['홍농',286,229,173,92,'산지',173,160,423],
 ['천수',182,122,194,120,'산지',194,6,68],
 ['무위',114,63,194,62,'평지',17],
 ['금성',84,146,195,91,'산지',195,392],
 ['한중',206,242,193,107,'산지',193,381,382,385,433],
 ['상용',281,280,0,28,'산지'],
 ['허창',435,246,51,91,'평지',53,62,63,66,67,70,86,87],
 ['완',363,261,0,32,'평지'],
 ['북해',632,144,355,109,'강변',355,439],
 ['하비',657,217,185,114,'강변',185,43,44,426,427,428],
 ['광릉',610,275,0,31,'강변'],
 ['여남',502,289,0,34,'평지'],
 ['수춘',547,338,157,131,'강변',157,168,429,430,406],
 ['여강',476,352,0,39,'강변'],
 ['단양',607,336,102,122,'강변',102,104,111,112,113,119,120,142,325],
 ['건업',659,304,357,101,'강변',357,108,434,408],
 ['오',704,363,359,78,'평지',359,435],
 ['회계',653,414,284,92,'산지',284,334],
 ['시상',533,405,0,33,'강변'],
 ['장사',439,435,0,38,'강변'],
 ['강하',401,348,186,89,'강변',376,399,384],
 ['양양',367,305,186,139,'평지',186,187,189,190,380,396,440],
 ['강릉',312,371,186,74,'강변',88,188],
 ['영릉',340,449,0,32,'숲'],
 ['영안',230,357,0,38,'산지'],
 ['파서',150,274,191,77,'산지',18,432],
 ['성도',102,331,191,141,'평지',191,32,205,226,238,248,249,431],
 ['강주',161,386,191,70,'강변',209,208,20],
 ['건녕',116,454,196,108,'숲',196,197,198,394,395],
 ['운남',48,408,0,30,'산지'],
 ['교지',249,497,404,93,'숲',404,301],
 ['남해',488,489,0,31,'강변'],
 ['계',476,32,184,68,'평지',391],
 ['안정',275,100,0,36,'산지'],
 ['건안',559,474,0,24,'숲']
]
const adj=cities.map(()=>[])
for(const path of ['14 13 12 44 7 3 43 5 6','14 12 10 44 8 7','12 15 10 11 9 8 3 1 2 4 5','3 2 0 1 8','4 19 20 0 21 20','1 9 17 1','17 0 22 21 25 26 20','9 18 17 22 23 21','11 18 16 11','16 15 36 37 38 36','15 37','16 35 38 39 37 40 39 41 34 30 42 41','35 33 34 35','32 33 31 32 18','16 32 22','31 22 24 23 25 24 31','24 29 30 31','33 30','26 27 28 26','25 29 28 45 29','42 45']){
 const seq=path.split(' ').map(Number)
 seq.slice(1).forEach((j,k)=>{const i=seq[k];if(!adj[i].includes(j)){adj[i].push(j);adj[j].push(i)}})
}
// ── 다섯 시대 시나리오 ─────────────────────────────────────────────
// layout: 도시 46곳의 [군주ID, 주둔군(백), 소속장수ID...]. null이면 위 cities(194년 기준)를 그대로 쓴다.
const scenarios=[
{id:"yellow",year:184,month:2,title:"184년 황건의 난",short:"황건의 난",diffKey:"begin",diffTag:"입문",rec:181,early:14,retired:[],gold:[5400, 4100, 3200],rice:[10200, 8600, 7200],lords:[181, 177, 153, 1, 51, 101, 184, 186, 185, 194, 195, 192, 355, 359, 284, 404],overview:"태평도 교주 장각이 「창천이사, 황천당립」을 외치며 팔주에 봉기했습니다. 황건적은 거록·남양·영천을 휩쓸고, 한실은 하진을 중심으로 황보숭·노식·주준을 보내 맞섭니다. 동탁·손견·유비·조조·공손찬·유표·마등도 각자의 자리에서 난세의 기회를 엿봅니다.",layout:{"0":[1,95,1,2,3,41,42],"1":[51,120,51,69,52,53,62,63,66,57,281],"2":[177,85,415],"3":[181,150,181,182,183,348],"4":[177,70,180],"5":[184,115,184,5,417,419],"6":[184,70],"7":[0,80],"8":[177,75,401],"9":[177,170,177,156,175,179],"10":[153,155,153,170,169,171,172,424,425,437],"11":[153,85,173,421,423],"12":[194,105,194,68],"13":[194,60],"14":[195,90,195,392],"15":[0,85],"16":[0,28],"17":[177,80,276],"18":[181,95,363],"19":[355,105,355,439,256],"20":[185,100,185,427,43,44,426,428],"21":[0,31],"22":[181,100,364],"23":[0,70],"24":[0,45],"25":[0,65],"26":[0,70],"27":[359,75,359,435],"28":[284,90,284,334],"29":[0,35],"30":[101,105,101,111,112,113,347],"31":[186,80,376,384,399],"32":[186,135,186,380,190,189,7,396,440,386],"33":[186,70,88],"34":[0,34],"35":[0,38],"36":[192,75,18],"37":[192,140,192,248,432,431,32,226,191],"38":[192,70,208,209],"39":[0,60],"40":[0,30],"41":[404,90,404],"42":[404,55],"43":[184,65,418],"44":[0,40],"45":[0,26]}},
{id:"coalition",year:190,month:1,title:"190년 반동탁 연합",short:"반동탁 연합",diffKey:"normal",diffTag:"보통",rec:156,early:14,retired:[177,178,181,182,183,348,363,364],gold:[5500, 4200, 3300],rice:[10400, 8800, 7400],lords:[153, 156, 51, 101, 1, 184, 186, 185, 157, 194, 195, 192, 355, 358, 361, 401, 359, 284, 404],overview:"동탁이 낙양에 들어와 폭정을 펴자 원소·조조·손견 등 열여덟 제후가 반동탁 연합을 일으켰습니다. 동탁의 서량군이 낙양과 장안을 틀어쥐고, 원소는 하북에서, 조조는 동군에서, 손견은 장사에서 전열을 가다듬습니다. 유표·도겸·원술·공손찬·마등도 주변을 호시탐탐 노립니다.",layout:{"0":[1,95,1,2,3,41,42,45],"1":[51,130,51,52,53,62,63,66,57,69],"2":[51,85,67,87,281],"3":[156,160,156,158,159,161,162,163,367,371,436,64],"4":[156,90,375,283,165],"5":[184,115,184,5,417,419,418],"6":[358,90,358,438],"7":[361,85,361,365],"8":[401,80,401,273],"9":[153,190,153,170,169,151,55,155,60,175],"10":[153,150,171,172,421,422,353,354,424,425,437],"11":[153,90,173,423],"12":[194,115,194,68,17,6],"13":[194,60],"14":[195,90,195,392],"15":[192,85,193],"16":[0,28],"17":[51,95,58,59,70,90,86],"18":[157,90,406],"19":[355,100,355,439],"20":[185,110,185,43,44,426,427,428,256],"21":[0,31],"22":[0,80],"23":[157,125,157,168,429,430],"24":[0,45],"25":[0,70],"26":[0,75],"27":[359,75,359,435],"28":[284,90,284,334],"29":[0,35],"30":[101,105,101,111,112,113,347,102,142,325],"31":[186,85,376,384,399],"32":[186,140,186,380,190,189,7,396,440,386],"33":[186,70,88],"34":[0,34],"35":[0,38],"36":[192,75,18],"37":[192,140,192,248,432,431,32,226,191],"38":[192,70,208,209,20],"39":[0,60],"40":[0,30],"41":[404,90,404,301],"42":[404,50],"43":[184,65,420],"44":[0,40],"45":[0,26]}},
{id:"warlords",year:194,month:9,title:"194년 군웅할거",short:"군웅할거",diffKey:"normal",diffTag:"보통",rec:1,early:0,retired:null,gold:[5700, 4400, 3400],rice:[10900, 9200, 7700],lords:[1, 51, 102, 151, 156, 186, 194, 157, 191, 184, 171, 185, 193, 355, 357, 359, 284, 358, 401, 404, 195, 361, 173, 196],overview:"동탁이 죽고 낙양과 장안이 잿더미가 되었습니다. 중원의 군웅이 각자의 영지를 거점으로 패권을 다투는, 삼국영웅록의 기준 시대입니다. 유비는 소패에서, 조조는 연주에서, 손책은 강동에서, 원소는 하북에서 천하를 노립니다.",layout:null},
{id:"guandu",year:200,month:2,title:"200년 관도대전",short:"관도대전",diffKey:"hard",diffTag:"상급",rec:51,early:0,retired:[57,101,151,152,153,154,155,157,168,169,170,171,172,173,175,177,178,180,181,182,183,184,185,192,251,347,348,352,353,356,357,359,363,364,368,369,370,372,373,378,400,401,402,403,405,407,408,409,410,411,412,413,414,424,425,437],gold:[5800, 4500, 3500],rice:[11100, 9400, 7900],lords:[51, 156, 1, 102, 186, 191, 193, 194, 195, 358, 361, 404, 196],overview:"북방을 통일한 원소와 헌제를 모신 조조가 황하 남북에서 정면으로 맞부딪힙니다. 유비는 서주에서 재기를 노리고, 손책은 강동을 평정해 북상을 꿈꾸며, 유표·유장·마등·한수·장로는 각자의 영지를 지키고 있습니다.",layout:{"0":[1,110,1,2,3,5,41,42,14,48],"1":[51,150,51,52,53,56,58,69,59,75,81],"2":[51,95,66,67,87],"3":[156,175,156,158,159,161,162,163,164,367,371,436,374,64],"4":[156,95,165,166,167,283,375],"5":[156,105,265,418],"6":[358,95,358,438],"7":[361,95,361,365,270],"8":[51,85,278,289],"9":[51,90,65,276,92],"10":[51,120,60,98,354,295],"11":[51,80],"12":[194,120,194,6,17,68],"13":[194,60],"14":[195,90,195,392],"15":[193,110,193,381,382,385,433],"16":[0,28],"17":[51,120,70,86,91,277,285,355,279],"18":[51,90,160,90],"19":[156,95],"20":[1,105,43,44,427,49,426],"21":[51,70,428],"22":[0,80],"23":[51,95],"24":[102,85,106,122,123,349],"25":[102,140,102,104,107,110,111,112,113,117,119,120,125,142,146,302,307,320,323,324],"26":[102,115,103,93,108,118,126,129,309,331],"27":[102,100,128,141,304,305,115],"28":[102,95,145,130,148,313,334],"29":[102,75,147],"30":[186,85,7,377,398],"31":[186,90,376,384,399,109],"32":[186,145,186,187,188,189,190,380,396,440,386,12,10,327],"33":[186,75,88,211,212],"34":[186,60,383,397],"35":[186,55,201],"36":[191,80,18,432],"37":[191,145,191,248,32,205,226,238,249,431,11,245,19,20,33,229,247],"38":[191,75,208,209],"39":[196,110,196,197,198,394,395],"40":[0,30],"41":[404,95,404],"42":[404,55],"43":[156,65],"44":[0,40],"45":[0,26]}},
{id:"chibi",year:208,month:9,title:"208년 적벽대전",short:"적벽대전",diffKey:"hard",diffTag:"상급",rec:1,early:0,retired:[57,59,101,102,108,131,149,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,175,177,178,180,181,182,183,184,185,186,192,199,251,347,348,352,353,355,356,357,359,363,364,368,369,370,372,373,374,375,376,378,391,400,401,402,403,405,407,408,409,410,411,412,413,414,424,425,437],gold:[6000, 4700, 3700],rice:[11500, 9800, 8200],lords:[51, 1, 103, 188, 194, 195, 191, 193, 196, 438, 404],overview:"승상이 된 조조가 형주로 남하해 유표의 유산을 삼키려 합니다. 형주를 떠난 유비는 강하에서 손권과 손을 잡고, 주유의 수군이 장강에서 조조의 대군을 막아섭니다. 마등·한수·장로·유장·공손강·사섭은 사방에서 형세를 지켜봅니다.",layout:{"0":[51,95,87],"1":[51,170,51,52,56,58,69,70,75,81,84,90],"2":[51,110,55,67,66,265],"3":[51,175,64,72,74,280,286,282,246,283,366],"4":[51,90,420],"5":[51,105],"6":[438,95,438],"7":[51,100,361,270,294,95],"8":[51,95,54,278,289,273],"9":[51,110,65,276,92],"10":[51,130,60,98,354,295],"11":[51,80],"12":[194,125,194,6,17,68],"13":[194,60],"14":[195,95,195,392,393],"15":[193,110,193,381,382,385,433],"16":[0,28],"17":[51,150,61,62,63,82,53,86,91,277,285,279,284,93,94,176],"18":[51,85,89],"19":[51,100,256,257],"20":[51,105,428,427],"21":[51,70],"22":[51,90,258],"23":[51,100,287],"24":[103,115,109,122,123,142,146,302,323,325,320],"25":[103,150,104,106,110,111,112,113,117,119,120,125],"26":[103,125,103,118,126,129,309,331],"27":[103,105,105,128,114,115,121,124,141,304,307],"28":[103,100,130,145,148,313,334,329],"29":[103,80,147,311],"30":[1,90,7,10,26,35,377],"31":[1,100,1,4,2,3,5,187,14,36,41,42,45,48,49,43,44],"32":[188,140,188,189,190,380,396,440,88,386],"33":[188,80,211,212,204],"34":[188,60,383,397,398],"35":[188,55,216],"36":[191,80,18,432,29],"37":[191,145,191,248,32,33,205,226,238,11,245,19,20,229,247,231,239,217],"38":[191,75,208,209],"39":[196,110,196,197,198,394,395],"40":[0,30],"41":[404,95,404],"42":[404,55],"43":[51,65],"44":[0,40],"45":[0,26]}}
]
let S=null
const agenda=i=>S?.goal?.i===i&&S.goal.end>=S.turn
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rnd=n=>Math.floor(Math.random()*n),choose=arr=>arr[rnd(arr.length)],mix=arr=>{let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const round=n=>Math.round(n),fmt=n=>round(n).toLocaleString('ko-KR'),wn=i=>cities[i][0],terrain=i=>cities[i][5],unit=(n)=>Math.floor(n/100)*100
const city=i=>S.c[i],ours=i=>city(i).o===S.me,lands=f=>S.c.flatMap((c,i)=>c.o===f?[i]:[]),mine=()=>lands(S.me),lord=id=>id===CAND?S.custom:id>CAND?S.retinue[id-CAND-1]:H[id]
const has=(id,k)=>!!id&&lord(id).k.includes(k),ability=(id,i)=>id?Math.max(1,gearOf(id).v[i]+Math.min(100,lord(id).v[i]+Math.floor((S?.xp[id]||0)/4))-(i<2&&wounded(id)?10:0)):45
const fullName=n=>n?lord(n).name:'공백지',faction=f=>f?fullName(f)+'군':'공백지'
const count=f=>lands(f).length,army=f=>lands(f).reduce((v,i)=>v+city(i).n,0)
const palette=f=>f?'#'+sides.find(row=>row[0]===f)[2]:'#606661'
const listLords=()=>sides.map(row=>row[0]).filter(f=>lands(f).length)
const pact=f=>S.pacts[f]>0, maxAP=()=>Math.min(9,4+Math.floor(mine().length/3)+Math.min(2,Math.floor((S.merit||0)/3))+(S.title?1:0))
const cal=s=>{const t=(s?.y??194)*12+((s?.m??9)-1)+(s?.turn||0);return [Math.floor(t/12),t%12+1]}
const today=()=>{const [y,m]=cal(S);return y+'년 '+m+'월'}
const dateOf=s=>{const [y,m]=cal(s);return y+'년 '+m+'월'}
const scenarioOf=s=>scenarios[clamp((s||S)?.sc??2,0,4)]
const scenarioTitle=(s=S)=>scenarioOf(s).title
const scenarioShort=s=>scenarioOf(s).title
const scLayout=(k,i)=>{const L=scenarios[k].layout;return L?L[i]:[cities[i][3],cities[i][4],...cities[i].slice(6)]}
const scOwner=(k,i)=>scLayout(k,i)[0]
const best=(i,j)=>city(i).h.slice().sort((a,b)=>ability(b,j)-ability(a,j))[0]||0
const battleRating=id=>ability(id,0)*.42+ability(id,1)*.37+ability(id,2)*.21
const generals=i=>city(i).h.slice().sort((a,b)=>battleRating(b)-battleRating(a))
const hasPact=(a,b)=>a===S.me?pact(b):b===S.me?pact(a):false
const rank=(n)=>Math.max(1,Math.min(4,Math.ceil(n/3800)))
const capacity=id=>unit((3200+ability(id,0)*37)*(has(id,'지')?1.15:1)*(1+capOf(id)))
const specialty=id=>has(id,'기')?1:has(id,'궁')||ability(id,2)>ability(id,1)+8?2:0
function startingAides(si,count){
 const sc=scenarios[si],era={sc:si,y:sc.year,m:sc.month,turn:0}
 const taken=new Set(cities.flatMap((c,i)=>scLayout(si,i).slice(2)))
 const candidates=[223,45,...H.slice(1).filter(h=>Math.max(...h.v)<=83).map(h=>h.id)]
 return [...new Set(candidates)].filter(id=>!taken.has(id)&&!sc.lords.includes(id)&&due(id,era)&&sc.year-timeline[id].birth>=18).slice(0,Math.max(0,2-count))
}
function newGame(me,diff,custom=null,retinue=[],capital=16,scenario=2){
 const sc=scenarios[clamp(parseInt(scenario)||0,0,scenarios.length-1)],si=scenarios.indexOf(sc)
 const base=sc.layout||null
 S={v:4,sc:si,y:sc.year,m:sc.month,me,diff,custom,retinue,turn:0,gold:sc.gold[diff],rice:sc.rice[diff],ap:4,sel:0,xp:{},pacts:{},favor:{},log:[],pending:null,over:'',battle:null,wins:0,attacks:0,peaceful:0,spy:{},warn:null,tip:1,ranks:{},advisor:{},discovered:{},stanceTally:{field:0,siege:0}}
 S.c=cities.map(([name,x,y,o,n,land,...h],i)=>{
   let L=base?base[i]:[o,n,...h],lo=L[0],ln=L[1],lh=L.slice(2)
   if(i===capital&&me===CAND){lo=CAND;ln=121;lh=[CAND,...retinue.map(h=>h.id),...startingAides(si,retinue.length)]}
   ln=(lo===me?ln+[20,4,0][diff]:ln)
   return {o:lo,h:lh.slice(),n:ln*100,ag:lo?44+i%11:27,com:lo?42+i%13:25,wall:lo?46+i%23:26,dr:lo?62+i%9:43,order:lo?77:58,free:[]}
 })
 S.sel=S.c.findIndex(c=>c.o===me&&c.h.includes(me))
 resetTime(S)
 for(const f of listLords())if(f!==me)S.favor[f]=20+rnd(24)
 for(const f of listLords())if(f!==me)aiCourt(f)
 S.ap=maxAP()
 note(sc.title+' · '+fullName(me)+'군이 '+wn(S.sel)+'에서 천하 통일에 나섰습니다.')
 return S
}
function note(msg){S.log.unshift([today(),msg]);if(S.log.length>90)S.log.pop()}
function gain(id,n=1){if(id)S.xp[id]=Math.min(36,(S.xp[id]||0)+n)}
function economy(){
 let money=0,food=0,pay=0,consume=0,soldiers=0
 for(const i of mine()){
  const p=forecast(i)
  money+=p.money;food+=p.food;pay+=p.pay;consume+=p.consume;soldiers+=city(i).n
 }
 return{money,food,pay,consume,soldiers}
}
function access(a,b){return adj[a].includes(b)&&city(a).o!==city(b).o&&!hasPact(city(a).o,city(b).o)}
function connected(a,b){
 if(!ours(a)||!ours(b))return false
 let q=[a];for(const i of q)for(const j of adj[i])if(ours(j)&&!q.includes(j))q.push(j)
 return q.includes(b)
}
function checkEnd(){
 if(!mine().length)S.over='패망'
 else if(mine().length===cities.length||listLords().length===1)S.over='천하 통일'
 if(!S.over&&!ours(S.sel))S.sel=mine()[0]
 S.ap=Math.min(S.ap,maxAP())
}
const offName=id=>id?fullName(id):'수비대'
function validRaid(w){return !!w&&ours(w.to)&&city(w.from).o===w.enemy&&access(w.from,w.to)&&city(w.from).n>=2400}
function occupy(a,b,n,movers){
 const x=city(a),y=city(b),old=y.o,now=x.o,spare=old?lands(old).filter(i=>i!==b):[]
 let report=''
 const caught=now===S.me&&old?takeCaptives(y,old,!spare.length):[]
 if(spare.length){
   const near=spare.find(i=>adj[b].includes(i))??spare[0]
   city(near).h.push(...y.h)
   report='패잔군은 '+wn(near)+' 방면으로 물러났습니다.'
 }else if(old){
   y.free.unshift(...y.h);for(const id of y.h)S.discovered[id]=S.turn
   report=faction(old)+' 멸망. 소속 장수가 재야로 돌아갔습니다.'
   delete S.pacts[old];delete S.favor[old]
 }
 if(caught.length)report+=' 적장 '+caught.map(fullName).join(', ')+' 사로잡음.'
 if(now===S.me&&rnd(100)<(bigCities.has(wn(b))?22:9))findItem(wn(b)+' 점령')
 y.policy=0;y.governor=0;y.o=now;y.h=movers.filter(id=>id&&x.h.includes(id));x.h=x.h.filter(id=>!y.h.includes(id))
 if(!y.h.length&&x.h.length>1)y.h.push(x.h.pop())
 if(!x.h.length&&y.h.length>1&&now!==S.me)x.h.push(y.h.pop())
 if(!x.h.includes(x.governor))x.governor=0
 if(!x.h.length&&x.free.length&&now!==S.me)x.h.push(x.free.shift())
 sanitizeCourts()
 y.dr=Math.max(35,x.dr-5);y.n=Math.max(1,n);y.wall=Math.max(10,y.wall-27);y.order=55
 if(now===S.me){S.sel=b;S.gold+=350;S.rice+=600}
 note(faction(now)+'의 '+wn(b)+' 함락. '+report)
 if(now===S.me){
  const n=mine().length
  if(old&&!lands(old).length)chron(J(faction(old),'을','를')+' 멸망시키고 '+wn(b)+'에 입성했다.')
  else if(!(S.chron||[]).some(r=>r[1].startsWith('첫 원정'))&&S.battle&&!S.battle.def)chron('첫 원정에서 '+J(wn(b),'을','를')+' 얻었다.')
  if([10,20,30,40].includes(n))chron('영지가 '+n+'곳에 이르렀다.')
 }else if(old===S.me)chron(J(wn(b),'을','를')+' '+faction(now)+'에 빼앗겼다.')
 if(!validRaid(S.warn))S.warn=null
 return report
}
function aiMonth(avoid){
 let blocked=new Set(avoid?[avoid.from,avoid.to]:[])
 sanitizeCourts()
 for(const c of S.c)if(c.o&&c.o!==S.me){
   if(c.n<14800+S.diff*1800)c.n+=unit(350+rnd(390)+S.diff*125)
   if(c.reserve.length&&c.free.length<3&&rnd(100)<26+S.diff*9)c.free.unshift(c.reserve.splice(rnd(c.reserve.length),1)[0])
   if(c.free.length&&(!c.h.length||(c.h.length<7&&rnd(4)===0))){const sum=id=>lord(id).v.reduce((a,b)=>a+b,0),pick=c.free.reduce((b,id)=>sum(id)>sum(b)?id:b,c.free[0]);c.h.push(...c.free.splice(c.free.indexOf(pick),1))}
   c.dr=Math.min(88+S.diff*4,c.dr+rnd(4));c.wall=Math.min(82,c.wall+2)
 }
 for(const f of listLords())if(f!==S.me)aiCourt(f)
 for(let times=0;times<2+Math.floor(S.diff/2);times++){
   const opts=[]
   S.c.forEach((x,a)=>{
    if(!x.o||ours(a)||blocked.has(a)||x.n<5800)return
    for(const b of adj[a])if(!ours(b)&&!blocked.has(b)&&access(a,b)&&city(b).n<x.n*.88)opts.push([a,b,x.n/(city(b).n+700+city(b).wall*22)])
   })
   if(!opts.length||rnd(5)===0)continue
   const [a,b]=opts.map(o=>[o[0],o[1],o[2]*(.7+Math.random()*.6)]).sort((p,q)=>q[2]-p[2])[0],x=city(a),y=city(b),n=unit(x.n*.71),m=y.n
   blocked.add(a);blocked.add(b)
   const st=aiDefenseStance(b,n)
   if(!S.stanceTally||typeof S.stanceTally!=='object')S.stanceTally={field:0,siege:0}
   S.stanceTally[st]=(S.stanceTally[st]||0)+1
   let p=n*(52+battleRating(generals(a)[0]))*(.84+Math.random()*.34)*courtArm(x.o),q=m*(48+battleRating(generals(b)[0])+(st==='siege'?y.wall*.28:0))*courtArm(y.o)
   if(st==='field')p*=.96;else q*=1.0
   if(p>q){
    x.n-=n;occupy(a,b,Math.max(1600,unit(n-m*.57)),generals(a).slice(0,Math.max(1,Math.floor(x.h.length/2))))
   }else{x.n-=unit(n*.63);y.n=Math.max(800,m-unit(n*.42))}
 }
}
function mobilize(){
 const opts=[]
 for(const to of mine())for(const from of adj[to]){
   let x=city(from)
   if(!x.o||ours(from)||!access(from,to)||x.n<5200)continue
   const odds=x.n/(city(to).n+800)
   if(odds>.64-S.diff*.09)opts.push({from,to,enemy:x.o,score:odds*(1+Math.random())})
 }
 if(!opts.length||S.turn<3-S.diff||rnd(100)>[31,46,61][S.diff])return
 S.warn=opts.sort((a,b)=>b.score-a.score)[0]
 note('척후 보고! '+faction(S.warn.enemy)+'이 다음 달 '+wn(S.warn.to)+' 공격을 준비 중입니다.')
}
function passMonth(afterJobs){
 const jobs=delegateOrders().concat(legionOrders()),roamed=autoRoam()
 if(typeof afterJobs==="function")afterJobs()
 const E=economy(),w=validRaid(S.warn)?S.warn:null
 const moods=loyaltyMonth().concat(captiveMonth())
 S.warn=null;S.turn++;S.duties={};S.rewards={};S.served={}
 for(const [k,v] of Object.entries(S.wound))if(v<=S.turn)delete S.wound[k]
 let income=E.money-E.pay,food=E.food-E.consume,extra=''
 S.gold+=income;S.rice+=food
 for(const i of mine()){
  let c=city(i);c.order=clamp(c.order+orderShift(i)+(S.path==='han'?1:0),0,100);c.wall=Math.min(100,c.wall+1+tech(5))
  if(S.rice<0)c.n=Math.max(Math.min(c.n,500),round(c.n*.9))
  if(S.gold<0)c.order=Math.max(0,c.order-8)
 }
 if(S.rice<0)extra='군량 부족으로 병력이 10% 줄었습니다.'
 if(S.gold<0)extra+=' 녹봉 부족으로 민심이 떨어졌습니다.'
 S.gold=Math.max(0,S.gold);S.rice=Math.max(0,S.rice)
 if(S.turn%3===0){
   if(mine().length)extra+=fortune()
 }
 for(const f of Object.keys(S.pacts))if(S.pacts[f]>0&&!--S.pacts[f])note(faction(+f)+'과의 휴전 만료')
 aiMonth(w);checkEnd();S.ap=maxAP();sanitizeCourts()
 const arrivals=settleRoll()
 S.monthly=roamed.concat(moods,jobs,arrivals.map(s=>'인재의 기척 · '+s))
 if(arrivals.length)extra+=' 인재의 기척 '+arrivals.join(', ')
 if(jobs.length)extra+=' 위임 '+jobs.length+'건'
 if(validRaid(w))S.pending=w
 else mobilize()
 S.summary='금 '+signed(income)+'  ·  군량 '+signed(food)+(extra?'  ·  '+extra.trim():'')
 note(S.summary)
}
const signed=n=>(n>=0?'+':'')+fmt(n)

;
// 게임 연표. 열마다 도감 순서 10명씩, 생년 / 활동 시작 연도 / 첫 등장 도시.
// 생년이 전하지 않는 인물, 가공 인물과 연의의 활동 시점은 시나리오 설정이다.
const calendarRows=[
'161.184.0 160.184.0 167.184.0 181.207.32 168.191.5 176.194.12 148.194.30 179.201.32 202.221.12 175.199.32',
'176.197.37 171.196.32 183.201.32 181.198.0 200.218.33 202.220.37 176.194.13 155.184.36 170.195.37 172.194.38',
'207.223.37 182.201.30 193.213.37 190.210.37 190.209.32 174.195.22 189.209.15 182.201.37 188.208.36 187.205.32',
'189.209.38 163.190.37 171.196.37 181.202.15 174.195.22 189.207.31 240.257.37 227.244.37 244.261.37 194.213.17',
'157.184.0 159.184.0 165.190.20 168.190.20 165.194.0 198.216.33 203.221.37 176.194.0 175.195.20 200.218.37',
'155.184.1 157.189.1 160.189.17 179.208.8 169.189.2 170.194.1 162.190.1 163.191.1 170.194.1 147.185.10',
'187.204.17 168.190.17 169.190.17 167.190.4 169.195.9 163.190.17 155.192.17 170.194.12 141.184.1 157.189.17',
'192.210.3 189.207.3 204.222.9 183.199.3 160.194.1 208.225.17 211.229.9 236.254.9 197.216.22 225.243.9',
'174.195.1 187.204.17 196.215.9 178.198.1 188.206.17 172.194.17 174.194.17 165.194.33 180.201.18 170.194.1',
'166.194.17 156.195.9 157.197.26 171.195.24 174.197.7 199.218.3 193.215.10 179.200.10 238.255.23 217.235.9',
'155.184.30 175.194.25 182.199.27 175.194.25 183.203.27 172.194.24 178.195.25 166.194.26 170.196.31 169.194.25',
'145.184.25 150.184.25 154.184.25 189.205.27 178.198.27 190.208.29 170.195.25 182.200.26 156.194.25 153.194.25',
'189.207.27 180.198.24 182.199.24 186.204.27 153.194.25 174.196.26 203.221.26 168.194.27 172.194.26 170.196.28',
'184.201.27 185.202.27 198.216.27 200.218.26 209.226.26 243.259.26 235.252.26 242.259.27 219.237.26 231.249.26',
'177.196.27 156.190.25 204.223.26 196.214.27 169.195.28 177.195.25 174.196.29 169.196.28 165.194.27 226.245.29',
'158.188.2 175.192.2 138.168.10 154.189.2 161.189.2 154.184.3 155.184.23 157.190.3 158.190.3 169.192.11',
'151.190.3 154.190.3 155.188.3 155.194.3 173.193.4 176.194.4 175.194.4 160.190.23 155.185.9 155.184.10',
'152.184.10 154.184.10 152.184.11 177.195.2 137.166.9 181.198.17 135.168.9 135.160.9 141.184.10 139.175.4',
'140.175.7 145.178.7 148.180.7 151.184.5 132.184.20 142.184.32 173.194.32 176.194.33 162.190.32 160.190.32',
'165.194.37 135.168.37 156.191.15 156.187.12 146.184.14 170.194.39 174.194.39 165.190.39 145.195.22 177.195.8',
'178.200.35 188.208.32 174.197.39 181.201.33 170.194.37 178.201.32 209.227.37 162.190.38 164.190.38 184.205.36',
'178.200.33 175.200.33 176.202.30 213.232.37 182.202.15 184.204.35 177.198.37 204.222.37 207.225.37 203.221.33',
'210.230.37 188.208.32 170.194.22 218.237.32 216.237.37 146.186.37 184.205.37 195.216.37 152.197.37 207.226.37',
'169.196.37 189.210.37 197.217.37 174.196.37 165.198.37 192.212.37 188.209.37 168.194.37 166.195.37 213.232.37',
'218.236.37 201.220.36 195.215.37 215.237.15 176.196.37 175.196.3 178.199.37 165.190.37 165.191.37 229.248.37',
'177.194.1 179.200.1 202.222.17 188.208.17 196.215.3 165.194.19 168.195.19 153.194.22 190.210.1 178.200.7',
'198.217.1 198.218.2 185.205.17 181.203.17 167.195.3 199.218.17 195.215.1 178.200.1 197.216.7 172.196.7',
'222.242.10 194.214.1 156.190.8 187.206.17 226.246.12 151.194.9 174.197.17 174.195.8 170.195.17 165.194.3',
'159.190.1 165.195.3 150.190.4 152.190.28 175.196.17 174.196.3 161.196.23 209.228.9 180.200.8 195.214.17',
'232.249.9 241.257.9 246.262.9 178.197.7 169.195.10 222.242.10 221.241.7 206.226.10 220.240.8 205.223.9',
'161.194.41 160.194.25 188.207.27 179.199.27 172.195.27 185.204.27 155.194.27 194.213.26 178.198.26 204.222.26',
'183.202.29 191.211.27 178.199.28 191.210.26 199.218.27 204.223.26 182.202.27 209.228.29 193.214.29 169.196.25',
'190.210.27 200.221.28 171.195.25 174.196.25 151.190.25 174.198.41 173.196.32 175.196.4 188.206.27 193.213.27',
'175.195.26 207.225.27 165.195.19 164.190.28 193.213.28 198.218.27 219.238.26 205.223.27 227.245.26 183.202.27',
'207.227.26 228.250.26 224.242.26 224.242.27 213.231.26 183.202.27 155.184.25 155.184.7 174.196.24 236.256.26',
'158.194.17 144.184.3 155.189.10 142.180.10 153.184.19 145.180.9 156.190.26 150.189.6 162.190.27 191.211.6',
'164.185.7 166.194.19 150.184.18 154.184.22 164.190.7 166.194.3 155.190.3 166.194.2 167.194.2 165.194.2',
'155.190.3 168.194.2 167.194.2 155.194.3 155.190.4 156.190.31 154.198.30 170.194.2 168.195.3 159.190.32',
'161.191.15 166.191.15 175.199.34 170.194.31 167.191.15 150.194.32 128.171.7 150.197.24 142.197.27 209.228.4',
'167.190.43 158.190.14 168.195.14 173.194.39 170.194.39 157.190.32 170.199.34 165.199.30 168.194.31 135.171.43',
'155.188.8 150.194.1 155.194.21 137.185.41 151.194.24 166.194.23 160.194.27 162.194.26 150.184.8 150.184.1',
'151.184.1 148.184.22 147.184.1 150.184.17 143.184.9 161.194.4 160.190.5 163.190.5 159.190.5 171.194.5',
'159.189.10 160.189.10 158.189.11 155.185.10 157.185.10 164.190.20 142.184.20 170.194.20 165.190.23 166.190.23',
'163.190.37 163.190.36 158.191.15 163.191.26 168.190.27 157.190.3 150.184.10 173.194.6 164.190.19 165.190.32']
const past=new Set([101,153,169,170,175,177,178,180,181,182,183,192,347,348,352,356,363,364,400,409,410,411,412,413,414,424,425,437])
const timeline=[null,...calendarRows.flatMap(row=>row.split(' ')).map((triple,i)=>{
 const [birth,year,home]=triple.split('.').map(Number),id=i+1
 return {birth,year,home,month:year<=194||[4,54,9,103,105,107].includes(id)?1:(id*7)%12+1,retired:past.has(id)}
})]
const currentYear=(s=S)=>cal(s)[0]
const currentMonth=(s=S)=>cal(s)[1]
const DEFAULT_ERA={sc:2,y:194,m:9,turn:0}
const retiredIn=(id,s)=>{const sc=scenarioOf(s||DEFAULT_ERA);return sc.retired?sc.retired.includes(id):past.has(id)}
const due=(id,s=S||DEFAULT_ERA)=>{const p=timeline[id];if(!p)return true;if(s.fallen&&s.fallen.includes(id))return false;if(retiredIn(id,s))return false;const sc=scenarioOf(s||DEFAULT_ERA);const y=currentYear(s),m=currentMonth(s);if(sc.early&&y-p.birth>=sc.early)return true;return p.year<y||p.year===y&&p.month<=m}
function eraData(id){return id>=CAND?{birth:lord(id).birth,year:S.y,home:S.capital,month:S.m}:timeline[id]}
function ageNow(id){return currentYear()-eraData(id).birth}
function ageText(id){return !id?'수비대':eraData(id).retired&&(!S||S.absent.includes(id))?'기록 인물':ageNow(id)<0?'출생 전':ageNow(id)+'세'}
function historicalProfile(id){
 const d=eraData(id)
 return '<div class="dateLine"><b>'+ageText(id)+'</b><span>'+d.birth+'년생</span><span>'+d.year+'년 '+wn(d.home)+' 등장</span></div>'
}
function newArrivals(s,initial=false){
 const ready=[],later=[]
 for(const id of s.absent)(due(id,s)?ready:later).push(id)
 ready.sort((a,b)=>timeline[b].year-timeline[a].year||a-b)
 let seen=[]
 for(const id of ready){
  const home=timeline[id].home,c=s.c[home]
  if(!c)continue
  c.reserve.push(id)
  if(!initial&&c.o===s.me)seen.push(wn(home))
 }
 s.absent=later
 if(!initial&&seen.length)note('새로운 인재의 기척 · '+seen.join(', '))
 return seen
}
function resetTime(s,restore=false){
 s.sc=clamp(s.sc??2,0,scenarios.length-1);s.y=s.y??scenarios[s.sc].year;s.m=s.m??scenarios[s.sc].month;s.v=4
 s.study=Array(8).fill(0);s.studyTurn=-1;s.hireLog={};s.loyal={};s.history=[];s.monthly=[];s.absent=[];s.ranks={};s.advisor={};s.discovered={};s.stanceTally=s.stanceTally||{field:0,siege:0}
 fitState(s)
 s.retinue=s.retinue||[];s.capital=s.capital??Math.max(0,s.c.findIndex(c=>c.h.includes(s.me)))
 if(s.custom)s.custom.birth=s.custom.birth||168
 for(let i=0;i<s.c.length;i++){
  const c=s.c[i]
  c.used={};if(Object.hasOwn(c,'tax'))delete c.tax;c.policy=0;c.governor=0;c.reserve=[];c.free=[]
  if(!restore)c.h=c.h.filter(h=>h>=CAND||due(h,s))
 }
 let placed=new Set(s.c.flatMap(c=>c.h))
 s.absent=H.slice(1).filter(h=>!placed.has(h.id)).map(h=>h.id)
 newArrivals(s,true)
}
function statusOf(id){
 if(S?.fallen?.includes(id))return '이번 판에서 처형됨'
 {const x=S?.captives?.find(x=>x.id===id);if(x)return wn(jailAt(x))+' · 포로'}
 const p=eraData(id)
 if(p.retired)return '시나리오 시작 전 활동을 마침'
 if(id>=CAND)return '창설 명부'
 if(!due(id))return p.year+'년 '+p.month+'월 · '+wn(p.home)+' 등장 예정'
 if(!S)return '194년 시나리오 · 활동 가능'
 const found=S.c.findIndex(c=>c.free.includes(id))
 if(found>=0)return wn(found)+' · 발견된 재야'
 if(S.c.some(c=>c.reserve.includes(id)))return '아직 발견되지 않음'
 return '활동 가능'
}
function statusShort(id){
 if(S?.fallen?.includes(id))return '처형됨'
 if(S?.captives?.some(x=>x.id===id))return '포로'
 const p=eraData(id)
 if(id<CAND&&(!S||S.absent.includes(id))){
  if(p.retired)return '기록 인물'
  if(!due(id))return p.year+'년 등장'
 }
 if(S){
  const i=S.c.findIndex(c=>c.free.includes(id));if(i>=0)return wn(i)+' 재야'
  if(S.c.some(c=>c.reserve.includes(id)))return '미발견'
 }
 return ageText(id)
}

;
const science=[
 ['농정','leaf','군량 생산',8,'철제 농기구|관개 수로|저수지|윤작법|군둔 제도','도시의 월간 군량 생산량'],
 ['상업','gold','금 수입',8,'정기 시장|도량형 통일|창고 조합|수운 교역|대상단','시장에서 거두는 월간 수입'],
 ['창병','sword','창병 위력',6,'장창|철제 창날|밀집 대형|창벽 전술|정예 창대','창병의 일반 공격과 전법 피해'],
 ['기병','flag','기병 위력',6,'군마 사육|기마 훈련|기창|철갑 기병|쐐기 돌파','기병 위력과 단계당 이동 속도 4%'],
 ['궁병','target','궁병 위력',5,'깃 화살|강궁|연노|일제 사법|신궁 부대','궁병 위력과 단계당 사거리 3%'],
 ['축성','city','수비 피해',-5,'토루|목책|망루|석성|이중 성문','수비 중 받는 피해 감소와 월 성벽 회복 +1씩'],
 ['군수','rice','군량 소모',-8,'병량 창고|수레 개량|역참|수운 보급|군량 표준화','출진과 월간 주둔에 소모하는 군량'],
 ['병법','book','전법 충전',8,'봉화|기치 신호|진법|참모 교육|군략 총서','전법 충전 속도와 단계당 교란 성공률 3%p']
]
const studyPrice=[650,1200,2100,3400,5200]
const tuition=k=>round(studyPrice[k]*(agenda(3)?.85:1))
const researchName=(i,lv)=>science[i][4].split('|')[lv-1]
const tech=i=>S?.study?.[i]||0
const techFactor=(i,lv=tech(i))=>1+science[i][3]*lv/100
const techEffect=(i,lv=tech(i))=>science[i][2]+' '+(lv?signed(science[i][3]*lv):'0')+'%'
function issueResearch(i){
 if(!Number.isInteger(i)||!science[i])return '연구 분야를 선택하세요.'
 if(tech(i)>=5)return '모든 단계를 개발했습니다.'
 if(S.studyTurn===S.turn)return '이달 연구 완료 · 다음 달 개발 가능'
 return canPay(tuition(tech(i)))
}
function advanceStudy(i,expected){
 if(tech(i)!==expected||issueResearch(i)||!pay(tuition(expected)))return false
 S.study[i]++;S.studyTurn=S.turn
 note('기술 개발 · '+researchName(i,tech(i))+' / '+techEffect(i))
 return true
}
const civil=['ag','com','order','wall','buy','sell']
const policyNames=['직할','농상','민생','방어']
// ── 관직 · 군사 · 태수 제도 ─────────────────────────────────────────────
// 관직은 세력의 영지 수(명성 보정 포함)에 따라 열린다. 무관은 지휘 병력·공격·방어, 문관은 내정·수입·충성을 돕는다.
const ranks=[
 {k:'grandGeneral',name:'대장군',han:'大將軍',side:'무',need:7,slots:1,cap:.12,atk:.09,def:.07,sal:120},
 {k:'chariotGeneral',name:'거기장군',han:'車騎將軍',side:'무',need:5,slots:1,cap:.10,atk:.07,def:.05,sal:90},
 {k:'guardGeneral',name:'위장군',han:'衛將軍',side:'무',need:4,slots:1,cap:.08,atk:.06,def:.04,sal:70},
 {k:'dudu',name:'도독',han:'都督',side:'무',need:3,slots:2,cap:.06,atk:.04,def:.03,sal:50},
 {k:'general',name:'중랑장',han:'中郎將',side:'무',need:2,slots:2,cap:.04,atk:.03,def:.02,sal:30},
 {k:'xiaowei',name:'교위',han:'校尉',side:'무',need:1,slots:3,cap:.02,atk:.02,def:0,sal:15},
 {k:'chancellor',name:'승상',han:'丞相',side:'문',need:7,slots:1,dom:.12,gold:.05,loy:6,sal:120},
 {k:'situ',name:'사도',han:'司徒',side:'문',need:5,slots:1,dom:.09,food:.06,loy:4,sal:90},
 {k:'sikong',name:'사공',han:'司空',side:'문',need:4,slots:1,dom:.07,gold:.03,loy:3,sal:70},
 {k:'shangshu',name:'상서령',han:'尙書令',side:'문',need:3,slots:1,gold:.08,dom:.04,sal:50},
 {k:'shizhong',name:'시중',han:'侍中',side:'문',need:2,slots:2,gold:.05,loy:3,sal:30},
 {k:'zhubu',name:'주부',han:'主簿',side:'문',need:1,slots:2,food:.04,dom:.03,sal:15}
]
const rankMap={};for(const r of ranks)rankMap[r.k]=r
const pctText=v=>Math.round(v*100)+'%'
function rankFx(r){
 const a=[]
 if(r.cap)a.push('지휘 병력 +'+pctText(r.cap))
 if(r.atk)a.push('부대 공격력 +'+pctText(r.atk))
 if(r.def)a.push('받는 피해 −'+pctText(r.def))
 if(r.dom)a.push('내정 효율 +'+pctText(r.dom))
 if(r.gold)a.push('금 수입 +'+pctText(r.gold))
 if(r.food)a.push('군량 생산 +'+pctText(r.food))
 if(r.loy)a.push('충성 +'+r.loy)
 if(r.sal)a.push('월 녹봉 '+r.sal)
 return a.join(' · ')
}
const rankOf=id=>id&&S&&S.ranks&&Object.hasOwn(S.ranks,id)?rankMap[S.ranks[id]]||null:null
const atkOf=id=>{const r=rankOf(id);return r&&r.atk||0}
const defOf=id=>{const r=rankOf(id);return r&&r.def||0}
const capOf=id=>{const r=rankOf(id);return r&&r.cap||0}
const domOf=id=>{const r=rankOf(id);return r&&r.dom||0}
const loyOf=id=>{const r=rankOf(id);return r&&r.loy||0}
function officerLord(id){const c=S&&S.c.find(x=>x.h.includes(id));return c?c.o:0}
const meritBoost=(s=S,f)=>f===s.me?Math.min(2,Math.floor((Number(s.merit)||0)/3)):0
const courtScale=(f,s=S)=>s.c.reduce((n,c)=>n+(c.o===f?1:0),0)+meritBoost(s,f)
function rankSlots(f,s=S){const sc=courtScale(f,s),m={};for(const r of ranks)if(sc>=r.need)m[r.k]=r.slots;return m}
function advisorId(f=S.me){const v=S&&S.advisor?S.advisor[f]:0,id=v?+v:0;return id&&officerLord(id)===f?id:0}
function advFx(f=S.me){
 const id=advisorId(f),I=id?ability(id,2):0,P=id?ability(id,3):0
 return {id,I,P,discovery:id?Math.round(I*.14+P*.06):0,hire:id?Math.round(I*.08+P*.05):0,charge:id?I*.001:0,dmg:id?I*.0012:0,spy:id?Math.round(I*.12):0,treaty:id?Math.round(P*.10):0,gift:id?Math.round(P*.04):0}
}
const advFxList=x=>x.id?[['탐색','+'+x.discovery+'%p'],['등용','+'+x.hire+'%p'],['전법 충전','+'+Math.round(x.charge*100)+'%'],['전법 위력','+'+Math.round(x.dmg*100)+'%'],['교란','+'+x.spy+'%p'],['외교','+'+x.treaty+'%p']]:[]
const advisorScore=id=>Math.round(ability(id,2)*.70+ability(id,3)*.30+(lord(id).role==='책사'?18:0)-(ability(id,1)>ability(id,2)+8?Math.min(26,(ability(id,1)-ability(id,2))*.8):0))
const advEligible=id=>ability(id,2)>=72&&(lord(id).role==='책사'||ability(id,2)+4>=ability(id,1))
function courtTotals(f=S.me){let gold=0,food=0;for(const [id,k] of Object.entries(S.ranks||{})){if(officerLord(+id)!==f)continue;const r=rankMap[k];if(!r)continue;gold+=r.gold||0;food+=r.food||0}return{gold,food}}
function courtArm(f){let v=advisorId(f)?.03:0;for(const [id,k] of Object.entries(S.ranks||{})){if(officerLord(+id)!==f)continue;const r=rankMap[k];if(r)v+=(r.atk||0)*.3+(r.def||0)*.3}return 1+v}
const rankFit=(r,id)=>r.side==='무'?ability(id,0)*.55+ability(id,1)*.45:ability(id,3)*.75+ability(id,4)*.25
function officeChip(id){
 if(!id||!S)return ''
 const f=officerLord(id)
 if(f&&advisorId(f)===id)return '<em class="rankChip adv">군사</em>'
 const r=rankOf(id);if(r)return '<em class="rankChip">'+r.name+'</em>'
 const c=S.c.find(x=>x.h.includes(id));if(f&&c&&c.governor===id)return '<em class="rankChip gov">태수</em>'
 return ''
}
function sanitizeCourts(){
 if(!S)return
 if(!S.ranks||typeof S.ranks!=='object'||Array.isArray(S.ranks))S.ranks={}
 if(!S.advisor||typeof S.advisor!=='object'||Array.isArray(S.advisor))S.advisor={}
 if(!S.discovered||typeof S.discovered!=='object'||Array.isArray(S.discovered))S.discovered={}
 const inH=new Map()
 for(const c of S.c)for(const id of c.h)inH.set(id,c.o)
 for(const k of Object.keys(S.ranks)){const id=+k,f=inH.get(id)||0,v=S.ranks[k];if(!rankMap[v]||!f||f===id){delete S.ranks[k]}}
 for(const k of Object.keys(S.advisor)){const f=+k,id=+S.advisor[k];if(!inH.has(id)||inH.get(id)!==f||id===f||Object.hasOwn(S.ranks,id))delete S.advisor[k]}
 for(const f of sides.map(r=>r[0])){
  const sl=rankSlots(f),cnt={}
  for(const k of Object.keys(S.ranks)){
   const id=+k;if(inH.get(id)!==f)continue
   const v=S.ranks[k];cnt[v]=(cnt[v]||0)+1
   if(!sl[v]||cnt[v]>sl[v])delete S.ranks[k]
  }
 }
}
function aiCourt(f){
 if(!S||f===S.me)return
 const ids=S.c.filter(c=>c.o===f).flatMap(c=>c.h).filter(id=>id!==f)
 for(const k of Object.keys(S.ranks))if(officerLord(+k)===f)delete S.ranks[k]
 delete S.advisor[f]
 if(!ids.length)return
 const used=new Set()
 let adv=0,best=-1
 for(const id of ids){const s=advisorScore(id);if(advEligible(id)&&s>best){best=s;adv=id}}
 if(adv){S.advisor[f]=adv;used.add(adv)}
 const sl=rankSlots(f),order=ranks.slice().sort((a,b)=>b.need-a.need)
 for(const r of order){
  const slots=sl[r.k]||0
  for(let n=0;n<slots;n++){
   let pick=0,bf=-1
   for(const id of ids){if(used.has(id))continue;const fit=rankFit(r,id);if(fit>bf){bf=fit;pick=id}}
   if(!pick||bf<40)break
   S.ranks[pick]=r.k;used.add(pick)
  }
 }
}
const steward=i=>city(i).h.includes(city(i).governor)?city(i).governor:best(i,3)
function orderTarget(i,gov){
 const c=city(i),st=gov&&c.h.includes(gov)?gov:steward(i)
 return clamp(Math.round(44+ability(st,3)/4.5+(rankOf(st)?.dom?2:0)),34,82)
}
function orderShift(i,gov){
 const c=city(i)
 return clamp(Math.round((orderTarget(i,gov)-c.order)/5),-3,4)
}
function forecast(i,gov,c=city(i)){
 const st=gov&&c.h.includes(gov)?gov:steward(i),ct=courtTotals(S.me),m=(.6+c.order/210)*(.94+ability(st,3)/500)*(1+(rankOf(st)?.dom||0))
 return {money:round((345+c.com*6.4)*m*(1+ct.gold)*techFactor(1)),food:round((485+c.ag*13.8)*m*(1+ct.food)*techFactor(0)),pay:c.h.reduce((n,id)=>n+18+(rankOf(id)?.sal||0)+(advisorId(c.o)===id?30:0),0),consume:round(c.n*.037*techFactor(6)),order:orderShift(i,gov)}
}
const workHistory=new WeakMap()
const drillLoss=(v,n,floor)=>clamp(v-floor,0,n)
function recordWork(i,k,auto=false,worker=0){
 if(!ours(i)||!Object.hasOwn(operation,k))return ''
 const {g,r,why,id,name,amt}=opCalc(k,i,worker)
 if(why||!pay(g,r))return ''
 const c=city(i)
 if(civil.includes(k))c.used[k]=S.turn
 if(dutyKeys.includes(k))(S.duties??={})[id]=1
 if(k==='buy')S.rice+=amt
 else if(k==='sell')S.gold+=amt
 else {
   const before=c[k]
   c[k]+=amt
   if(k!=='n'){
     if(!workHistory.has(c))workHistory.set(c,{})
     workHistory.get(c)[k]={turn:S.turn,before,after:c[k]}
   }
 }
 if(["com","ag","order","wall"].includes(k))S.civilPoints=(S.civilPoints||0)+amt
 if(k==='n'){c.order-=9;c.dr-=drillLoss(c.dr,5,20)}
 gain(id)
 if(S.coach){S.coach.d[k]=1;if(dutyKeys.includes(k))S.coach.d.dom=1}
 return (auto?'위임 · ':'')+wn(i)+' · '+(dutyKeys.includes(k)?offName(id)+' · ':'')+name+' +'+fmt(amt)
}
function delegateOrders(){
 const reports=[]
 for(const i of mine()){
   const c=city(i)
   if(!S.ap||!c.policy||!c.h.length||legionOf(i))continue
   const first=c.ag<c.com?['ag','com']:['com','ag']
   const keys=[[],first,['order','ag'],['wall','order']][c.policy]
   for(const k of keys){
    const a=opCalc(k,i)
    if(a.why||S.gold-a.g<600||S.rice-a.r<500)continue
    const msg=recordWork(i,k,true)
    if(msg){reports.push(msg);note(msg);break}
   }
 }
 return reports
}
function settleRoll(){
 const coming=newArrivals(S)
 for(let i=0;i<cities.length;i++){
  const c=city(i)
  if(c.reserve.length&&c.free.length>=3&&S.turn%6===0&&!coming.some(s=>s.endsWith('('+wn(i)+')')))c.reserve.push(c.free.shift())
  while(c.reserve.length&&c.free.length<3)c.free.push(c.reserve.shift())
 }
 return coming
}
// Monthly duties and rewards are stored by officer, even after a transfer.
const dutyKeys=['ag','com','order','wall']
const devoted=id=>loyalty(id)>=95
function loyalty(id){
 if(!id)return 0
 if(id>=CAND||id===S.me||officerLord(id)===id)return 100
 const v=S.loyal[id]??(83+(id*17)%12)
 return clamp((officerLord(id)===S.me?v:Math.max(80,v))+loyOf(id),0,100)
}
const ties=[
 ['도원결의','유비 관우 장비',14],['손씨 일가','손견 손책 손권 손상향 손익 손광',13],
 ['혈연','유비 유선',12],['혈연','관우 관평 관흥 관은병',12],['혈연','장비 장포',12],
 ['조씨 일가','조조 조비 조식 조창 조충 조인 조홍',12],['하후 일문','조조 하후돈 하후연',11],
 ['형제','제갈량 제갈근 제갈균',10],['죽마고우','손책 주유',13],['수어지교','유비 제갈량',14],
 ['오랜 신뢰','유비 조운',12],['오랜 신뢰','조조 전위 허저',10],['오랜 신뢰','손권 노숙 주유',10],
 ['사제','제갈량 강유',12],['서량 일가','마등 마초 마대',12],['부부','주유 소교',12],['부부','손책 대교',12],
 ['원한','조조 마초',-18],['원한','조조 도겸',-18],['원한','유비 여포',-14],['숙적','유비 조조',-14],
 ['숙적','원소 공손찬',-16],['불화','원소 원술',-14],['원한','손책 황조',-17],['반목','여포 동탁',-18]
].map(([label,names,n])=>[label,names.split(' '),n])
function tie(a,b){
 if(!a||!b||a===b||a>=CAND||b>=CAND)return null
 return ties.find(([,names])=>names.includes(H[a].name)&&names.includes(H[b].name))
}
function affinity(id){
 const h=lord(id),l=lord(S.me)
 const style=v=>v[1]-v[3]+(v[0]-v[2])*.45
 const gap=Math.abs(style(l.v)-style(h.v))
 const match=l.k.some(k=>h.k.includes(k))
 const fit=gap>64?-13:gap>35?-6:gap<16?5:0
 const points=fit+(match?3:0)
 return [points>0?'뜻이 통함':points<0?'성향 차이':'무난',points]
}
function connections(i,j,id){
 const [tag,fit]=affinity(id),parts=[['군주 궁합 · '+tag,fit]]
 const direct=tie(S.me,id)
 if(direct)parts.push([offName(S.me)+' · '+direct[0],direct[2]])
 const friends=myOfficers().filter(h=>h!==S.me&&h!==id).map(h=>[h,tie(h,id)]).filter(([,t])=>t)
 for(const good of [true,false]){
   const pair=friends.find(([,t])=>(t[2]>0)===good)
   if(pair)parts.push([offName(pair[0])+' · '+pair[1][0],good?6:-7])
 }
 if(i!==j){
   const owner=city(j).o,r=tie(owner,id)
   if(r)parts.push(['현 주군 '+offName(owner)+' · '+r[0],r[2]>0?-14:8])
   parts.push(['타 세력 소속',-14],['충성 '+loyalty(id),-round((loyalty(id)-70)*.85)])
 }
 if(S.grace[id])parts.push(['석방의 은혜',12])
 if(grudge(id))parts.push(['벗을 잃은 원한',-20])
 return parts
}

const visitor=(i,id)=>city(i).free.includes(id)
function canApproach(i,j,id){
 if(!ours(i)||!id||!H[id])return false
 if(i===j)return visitor(i,id)
 const c=city(j)
 return adj[i].includes(j)&&c.o&&!ours(j)&&!pact(c.o)&&c.o!==id&&c.h.length>1&&c.h.includes(id)
}
const visitCost=(i,j,gift)=> (i===j?350:720)+(gift?450:0)
const envoyAt=i=>city(i).h.slice().sort((a,b)=>ability(b,4)+(has(b,'인')?15:0)-ability(a,4)-(has(a,'인')?15:0))[0]||0
function persuasion(i,j,id,gift=false){
 const h=envoyAt(i),retries=Math.min(3,S.hireLog[id]?.tries||0),value=Math.max(...lord(id).v)
 const base=40+(ability(h,4)-75)*.35-(value-75)*.67-Math.max(0,value-90)*.65
 const bonus=(agenda(1)?10:0)+(has(h,'인')?15:0)+(S.diff===0?7:S.diff===2?-6:0)+retries*5+(gift?10:0)+advFx(S.me).hire
 const pct=round(base+bonus+connections(i,j,id).reduce((t,p)=>t+p[1],0))
 return clamp(pct,i===j?7:1,i===j?82:48)
}
function processOffer(i,j,id,gift){
 if(!canApproach(i,j,id)||S.hireLog[id]?.turn===S.turn)return null
 const g=visitCost(i,j,gift),pct=persuasion(i,j,id,gift),sender=envoyAt(i)
 if(!pay(g))return null
 const win=rnd(100)<pct
 gain(sender)
 S.hireLog[id]={turn:S.turn,tries:win?0:1+(S.hireLog[id]?.tries||0)}
 if(i!==j)S.favor[city(j).o]=Math.max(0,(S.favor[city(j).o]||0)-12)
  if(win){
  let list=i===j?city(j).free:city(j).h;list.splice(list.indexOf(id),1)
  if(city(j).governor===id)city(j).governor=0
  city(i).h.push(id);S.loyal[id]=i===j?88:82;delete S.ranks[id];for(const fk of Object.keys(S.advisor))if(+S.advisor[fk]===id)delete S.advisor[fk];sanitizeCourts()
 }
 const msg=fullName(id)+(win?' 등용 성공 · '+wn(i)+' 합류':' 등용 실패 · 다음 달에 재교섭 가능')
 note(msg)
 return{win,g,pct,sender,id,i,j}
}

;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), living=u=>u.n>0&&!u.out
const party=(B,t)=>B.u.filter(u=>u.t===t&&living(u))
const strength=(B,t)=>party(B,t).reduce((n,u)=>n+u.n,0)
const expense=(n,ids)=>round(n*.155*techFactor(6)*(ids.some(id=>has(id,'군'))?.85:1))
function division(i,n){
 const a=generals(i).slice(0,rank(n))
 return a.length?a:[0]
}
function splitArmy(n,ids,limited){
 const r=ids.map(()=>0)
 let rest=n
 for(let k=0;k<=ids.length&&rest>0;k++){
  const ok=ids.map((id,j)=>limited?capacity(id)-r[j]:n)
  const amount=Math.ceil(rest/ok.filter(x=>x>0).length)
  for(let j=0;j<ids.length;j++){const v=Math.min(rest,ok[j],amount);r[j]+=v;rest-=v}
 }
 return r
}
function defenseScore(b,n){
 const y=city(b),L=y.o?lord(y.o):null
 let v=(y.wall-52)*.022+(y.n/Math.max(1,n)-.9)*1.5
 if(L)v+=(L.v[2]-L.v[1])*.012
 if(y.o&&(has(y.o,'돌')||has(y.o,'기')))v-=.12
 if(y.dr<55)v-=.08
 return v
}
const aiDefenseStance=(b,n)=>defenseScore(b,n)+(Math.random()-.5)*.18>0?'siege':'field'
function stancePredict(b,n){
 const v=defenseScore(b,n)
 return v>.10?{stance:'siege',text:'적이 농성할 가능성이 높습니다'}:v<-.10?{stance:'field',text:'요격해 올 가능성이 높습니다'}:{stance:v>=0?'siege':'field',text:v>=0?'농성이 다소 우세하나 요격 가능성도 있습니다':'요격 가능성이 다소 높으나 농성도 염두에 두십시오'}
}
function defenseAdvice(w){
 const y=city(w.to),n=unit(city(w.from).n*.79),rec=defenseScore(w.to,n)>=0?'siege':'field'
 const wallNote=y.wall>=60?'높은 성벽('+y.wall+')':y.wall>=42?'성벽('+y.wall+')':'낮은 성벽('+y.wall+')'
 const line=rec==='siege'
  ?'적은 '+fmt(n)+'명, 아군은 '+fmt(y.n)+'명이고 '+wallNote+'입니다. 성문을 굳게 걸고 농성해 적의 공성 소모를 늘리십시오.'
  :'적은 '+fmt(n)+'명, 아군은 '+fmt(y.n)+'명이고 '+wallNote+'입니다. 성 밖으로 나가 요격해 기동과 역습으로 적의 기세를 꺾으십시오.'
 return {stance:rec,line}
}
function pushLog(B,msg){if(!Array.isArray(B.bl))B.bl=[];B.bl.unshift(msg);if(B.bl.length>4)B.bl.pop()}
function shout(B,msg){pushLog(B,msg);try{if(mode==='battle'&&document.getElementById('warMsg'))banner(msg,1700)}catch{}}
// ── 4.4 전투 엔진 · 지형, 날씨, 측면, 사기, 성문 ─────────────────────────
const GATE={x:500,y:352},GATE_Y=408
const weatherName={clear:'맑음',rain:'비',wind:'강풍',snow:'눈'}
const weatherNote={clear:'날씨 영향 없음',rain:'궁병 사거리 −15% · 화공 −60%',wind:'화공 +45% · 궁병 위력 −8%',snow:'모든 부대 이동 −15%'}
const landNote={'평지':'기병 위력 +8%','숲':'양쪽 숲에서 3초 머물면 매복. 첫 공격 +60%','산지':'가운데 고지에서 공격 +15%, 받는 피해 −15%, 궁병 사거리 +22%','강변':'강물 안에서는 이동 −45%, 받는 피해 +18%. 수전 특기는 제외'}
function weatherAt(b,s=S){
 let x=Math.imul((s.turn+7)*7919+(b+3)*104729+((s.sc||0)+1)*1299709,2654435761)>>>0
 x=((x^x>>>15)>>>0)%100
 const [rain,wind,snow]=[[22,22,0],[40,10,0],[12,28,0],[0,25,32]][Math.floor((currentMonth(s)+9)%12/3)]
 return x<rain?'rain':x<rain+wind?'wind':x<rain+wind+snow?'snow':'clear'
}
const defTeam=B=>Number(!B.def)
const walled=(B,u)=>B.stance==='siege'&&B.wallHp>0&&u.t===defTeam(B)&&u.y<430
function zoneAt(B,u){
 if(B.stance!=='field')return ''
 const land=terrain(B.b)
 if(land==='숲'&&(u.x<255||u.x>745))return 'wood'
 if(land==='산지'&&Math.hypot((u.x-500)/1.25,u.y-625)<138)return 'hill'
 if(land==='강변'&&u.x>770)return 'water'
 return ''
}
const zoneName={wood:'숲',hill:'고지',water:'강물'}
const veiled=(B,v,u)=>v.amb>1.5&&zoneAt(B,v)==='wood'&&distance(u,v)>290
function damageWall(B,wd,x){
 if(B.wallHp<=0)return
 B.wallHp=Math.max(0,B.wallHp-wd);B.walls=(B.walls||0)+wd;B.wallMark=(B.wallMark||0)+wd;B.wallFlashAt=B.time
 if(B.wallHp<=0){
  B.wallHp=0;shout(B,'성문 돌파! 수비군의 방어 보너스가 사라졌습니다');fx(B,{x:500,y:322,t:0},'breach','성문 돌파!');B.wallMark=0
  shake(B,defTeam(B),-14);shake(B,1-defTeam(B),8);return
 }
 const pct=B.wallHp/B.wallMax
 const stage=pct<=.25?3:pct<=.5?2:pct<=.75?1:0
 if(stage>(B.wallStage||0)){B.wallStage=stage;shout(B,'성문 내구도 '+(stage===3?'25% 이하!':stage===2?'50% 이하':'75% 이하')+' · 방어 보너스 감소')}
 if(B.time-(B.lastWallFx??-9)>.42){const mk=B.wallMark;B.wallMark=0;fx(B,{x:clamp(x||500,150,850),y:344,t:0},'wall','성문 −'+round(mk));B.lastWallFx=B.time}
}
function battlefieldBounds(B){
 if(B.stance==='field'){
   if(terrain(B.b)==='강변')return [72,905]
   if(terrain(B.b)==='산지')return [220,780]
 }
 return [72,928]
}
// 병기: 1 충차 · 2 운제 · 3 둘 다. 창병 부대만 다룬다.
const gearName=['','충차','운제'],gearCost=[0,300,250,550]
const gearList=g=>[1,2].filter(k=>g&k)
const spearsOf=(ids,kinds)=>ids.filter((h,j)=>(Array.isArray(kinds)?kinds[j]:kinds[h])===0)
function handGear(units,gear){
 const free=units.filter(u=>u.k===0)
 for(const g of gearList(gear)){
  if(!free.length)return
  free.sort((a,b)=>g===1?(has(b.h,'공')-has(a.h,'공'))*40+ability(b.h,0)-ability(a.h,0):ability(b.h,1)-ability(a.h,1))
  free.shift().eng=g
 }
}
function createBattle(a,b,n,ids,kinds,def=false,stance=null,gear=0){
 const x=city(a),y=city(b)
 const st=stance==='field'||stance==='siege'?stance:(def?'siege':aiDefenseStance(b,n))
 const B={a,b,def,n,d:y.n,u:[],time:0,clock:0,ev:[],over:null,rate:1,targetCity:wn(b),ally:def?b:a,stance:st,wall0:y.wall,wallMax:Math.max(90,Math.round(y.wall*9)),wallHp:0,wallStage:0,wallMark:0,mitSum:0,mitN:0,counter:0,walls:0,bl:[],loot:[],callAt:0,wx:weatherAt(b),tower:1.5,sally:0,bridge:0,duels:0,foeDuel:0,flanks:0}
 B.wallHp=st==='siege'?B.wallMax:0
 const [leftEdge,rightEdge]=st==='field'&&terrain(b)==='강변'?[72,770]:battlefieldBounds(B)
 const land=terrain(b)
 const add=(side,total,leaders,att)=>{
   const team=att===def?1:0,amounts=splitArmy(total,leaders,att&&!def),hside=att?x.o:y.o,adv=advFx(hside)
   const isDef=!att,made=[]
   for(let j=0;j<leaders.length;j++){
    const h=leaders[j],k=att&&!def?kinds[j]:specialty(h)
    const bonus=has(h,'매')&&(land==='숲'||land==='산지')||has(h,'수')&&land==='강변'
    const arch=k===2,horse=k===1,N=amounts[j]
    let spdM=1,powM=1,chgM=1,armM=1,rngM=1
    if(st==='field'){
      if(isDef){spdM=1.14;chgM=1.16;powM=1.05;if(horse||has(h,'돌')||has(h,'매'))powM*=1.07}
      else{chgM=.9;powM=.97}
      if(horse&&land==='평지')powM*=1.08
    }else{
      if(isDef){spdM=.82;powM=.95;if(arch){powM*=1.12;rngM=1.12}if(has(h,'방'))armM*=.94}
      else{powM=.95}
    }
    const loyal=team?0:h?loyalty(h):80
    const u={id:B.u.length,t:team,h,k,n:N,n0:N,x:(leftEdge+rightEdge)/2+(j-(leaders.length-1)/2)*Math.min(232,(rightEdge-leftEdge)/3),y:team===Number(!def)?(arch?183:275):(arch?1067:975),order:'auto',mark:null,spot:null,focus:null,out:false,
     range:(arch?(team?1:1+tech(4)*.03)*(has(h,'궁')?392:325):horse?106:100)*rngM,spd:(horse?(team?1:1+tech(3)*.04)*(has(h,'기')?99:84):arch?49:56)*(1+gearOf(h).spd)*spdM,
     tactics:(team?1:techFactor(7))*(1+adv.charge)*chgM,pow:(devoted(h)?1.03:1)*(!team&&loyal<60?.95:1)*(team?1:techFactor(2+k)*(agenda(2)?1.1:1)*(S.path==='new'?1.04:1))*(.42+battleRating(h)*.006+side.dr*.0018)*(bonus?1.2:1)*(arch?(has(h,'궁')?1.03:.87):horse&&has(h,'기')?1.14:1)*(has(h,'일')&&!arch?1.14:1)*(team? [.87,1,1.1][S.diff]:1)*(1+atkOf(h))*(1+adv.dmg)*powM,
     arm:(att||team?1:techFactor(5))*(att?1:(has(h,'방')?.82:1))*(1.16-ability(h,0)*.002)*(1-defOf(h))*(1-gearOf(h).arm)*armM,
     cd:.3+Math.random(),charge:0,buff:0,stun:0,swings:0,using:false,walking:false,
     mor:clamp(round(52+side.dr*.28+ability(h,4)*.08+(devoted(h)?6:0)-(!team&&loyal<60?8:0)),40,100),
     fx:0,fy:team===Number(!def)?1:-1,eng:0,dl:0,rt:0,amb:0,lf:-9,lie:0,go:0,shock:0}
    u.hx=u.x;u.hy=u.y
    B.u.push(u);made.push(u)
   }
   return made
 }
 const attackers=add(x,n,ids,true),defenders=add(y,y.n,division(b,y.n),false)
 if(st==='siege'){
  if(def){
   gear=S.diff>1&&y.wall>=30?3:y.wall>=20?1:0
   if(gear&&!attackers.some(u=>u.k===0)&&attackers.length>1){const u=attackers.slice().sort((p,q)=>ability(p.h,2)-ability(q.h,2))[0];if(u.k===2){u.range=100;u.spd=56;u.y=975;u.hy=975}else u.spd=56;u.k=0}
  }
  handGear(attackers,gear)
  B.gear=gear
 }else{
  B.gear=0
  // 적의 매복과 우회
  const foe=B.u.filter(u=>u.t===1&&u.k!==2)
  if(land==='숲'&&def===false&&foe.length>1&&rnd(100)<[35,55,75][S.diff]){const u=foe.find(v=>has(v.h,'매'))||foe[foe.length-1];u.lie=1;u.order='hold';u.x=u.x<500?160:840;u.y=430}
  else if(foe.length>1){const u=foe.find(v=>v.k===1);if(u&&rnd(100)<[15,35,60][S.diff])u.order='flank'}
 }
 if(!def){S.rice-=expense(n,ids);S.ap--;S.attacks++;if(st==='siege')S.gold=Math.max(0,S.gold-gearCost[B.gear])}
 S.pending=null;S.battle=B;return B
}
function fx(B,u,kind,label='',v=u){
 B.ev.push({kind,x:u.x,y:u.y,ex:v.x,ey:v.y,t:u.t,at:B.time,label})
}
const tacName=u=>has(u.h,'고')?'고무':has(u.h,'화')?'화공':has(u.h,'교')?'교란':u.k===1?'돌격':u.k===2?'일제 사격':'강습'
// 사기가 바닥나면 병력이 남아도 전장을 떠난다.
function shake(B,t,x){for(const u of B.u)if(u.t===t&&living(u)){u.mor=clamp(u.mor+x,0,100);if(!u.mor)breakUnit(B,u)}}
function breakUnit(B,v){
 if(!living(v)||v.rt)return
 v.rt=1;v.mor=0;v.n=Math.max(1,round(v.n*.62));v.out=true
 fx(B,v,'rout',offName(v.h)+' 사기 붕괴');shout(B,offName(v.h)+(v.t?' (적)':'')+' 부대가 사기를 잃고 달아났습니다')
 if(party(B,v.t).length)shake(B,v.t,-9)
 for(const u of party(B,1-v.t))u.mor=Math.min(100,u.mor+6)
}
function fallen(B,v){
 fx(B,v,'rout',offName(v.h)+' 패주');pushLog(B,offName(v.h)+' 패주')
 if(party(B,v.t).length)shake(B,v.t,-11)
 for(const u of party(B,1-v.t))u.mor=Math.min(100,u.mor+7)
}
// 0 정면 · 1 측면 · 2 배후
function sideOf(B,u,v){
 if(walled(B,v)||v.order==='flank')return 0
 const d=distance(u,v)||1,c=((u.x-v.x)*v.fx+(u.y-v.y)*v.fy)/d
 return c<-.42?2:c<.34?1:0
}
function hit(B,u,v,dmg,skill){
 if(!living(v))return
 const attack=u.t===Number(B.def),zu=zoneAt(B,u),zv=zoneAt(B,v)
 let fort=1,mit=0
 if(attack&&walled(B,v)){
   const wr=B.wallHp/Math.max(1,B.wallMax)
   mit=clamp((.16+(B.wall0/100)*.62)*(.35+.65*wr)*(has(u.h,'공')?.7:1)*(u.eng===2?.15:B.bridge>B.time?.5:1)+(u.k===2?(B.bridge>B.time?.08:.21):0)+(B.def?tech(5)*.03*wr:0),0,.76)
   fort=1-mit;B.mitSum+=mit;B.mitN++
 }
 const side=sideOf(B,u,v)
 const flank=skill?[1,1.1,1.2][side]:u.k===2?[1,1.1,1.2][side]:[1,1.3,1.6][side]
 let land=1
 if(zu==='hill')land*=1.15
 if(zv==='hill')land*=.85
 if(zu==='water'&&!has(u.h,'수'))land*=.88
 if(zv==='water'&&!has(v.h,'수'))land*=1.18
 if(zv==='wood'&&u.k===2)land*=.66
 let extra=1;if(skill&&has(v.h,'간'))extra=.6
 let surprise=1
 if(u.shock&&!skill){u.shock=0;if(side){surprise=1.7;v.mor=Math.max(1,v.mor-8)}}
 if(!skill&&u.amb>3){surprise=1.6;fx(B,u,'counter','매복 기습!');shout(B,offName(u.h)+(u.t?' (적)':'')+' 매복 기습!');v.mor=Math.max(1,v.mor-10)}
 if(!skill)u.amb=0
 v.amb=0
 const hurt=Math.max(1,round(dmg*v.arm*fort*extra*flank*land*surprise*(v.order==='flank'?.78:1)*(v.eng===1&&u.k===2?.72:v.eng===2&&walled(B,u)?.68:1)*1))
 const before=v.n
 v.n=Math.max(0,v.n-hurt)
 fx(B,v,'hurt','−'+hurt)
 if(side&&!skill&&u.k!==2){
  B.flanks=(B.flanks||0)+(u.t?0:1)
  if(B.time-v.lf>2.2){v.lf=B.time;fx(B,v,'counter',side===2?'배후 공격!':'측면 공격!')}
 }
 if(!v.n)return fallen(B,v)
 v.mor=clamp(v.mor-Math.min(hurt,before)/Math.max(1,v.n0)*[58,96,140][side]*(has(v.h,'고')?.8:1)*(skill?1.15:1),0,100)
 if(v.mor<=0)return breakUnit(B,v)
 if(B.stance==='field'&&attack&&!skill&&living(u)&&v.t===defTeam(B)&&!side&&distance(u,v)<=155&&Math.random()<.34){
   const back=Math.max(1,round(hurt*.24));u.n=Math.max(0,u.n-back);B.counter=(B.counter||0)+back
   if(!u.n)fallen(B,u)
   if(B.time-(B.lastCtr??-9)>.5){fx(B,v,'counter','역습 −'+back,u);B.lastCtr=B.time}
 }
}
function orderUnit(u,type,p){
 if(!living(u))return
 u.order=type;u.focus=null;u.spot=null;u.mark=null;u.go=0;u.lie=0
 if(type==='move'){u.spot=p;u.stuck=0}
 if(type==='focus'||type==='flank')u.mark=p?p.id:null
 if(type==='out')u.out=true
}
function siegeLimit(B,u){return B.stance==='siege'&&B.wallHp>0&&u.t===Number(B.def)?(u.eng===2?378:GATE_Y):110}
function towerFire(B,dt){
 if(B.stance!=='siege'||B.wallHp<=0||B.bridge>B.time)return
 B.tower=(B.tower??1.5)-dt
 if(B.tower>0)return
 B.tower=1.5
 const foes=party(B,Number(B.def)).filter(u=>u.y<790).sort((a,b)=>a.y-b.y)
 if(!foes.length||!party(B,defTeam(B)).length)return
 const v=foes[rnd(Math.min(2,foes.length))],wr=B.wallHp/Math.max(1,B.wallMax)
 const hurt=Math.max(1,round((34+B.wall0*1.05)*(.45+.55*wr)*v.arm*(v.eng===1?.6:1)*(B.def?[1.1,1,.95][S.diff]:[.9,1,1.08][S.diff])))
 fx(B,{x:clamp(v.x,230,770),y:285,t:defTeam(B)},'arrow','',v);v.n=Math.max(0,v.n-hurt);fx(B,v,'hurt','−'+hurt)
 if(!v.n)return fallen(B,v)
 v.mor=clamp(v.mor-hurt/Math.max(1,v.n0)*50,0,100);if(v.mor<=0)breakUnit(B,v)
}
// 적 수비대는 호위 없는 궁병을 향해 출격한다.
function sortie(B){
 if(B.stance!=='siege'||B.wallHp<=0||B.def||B.time<(B.nextSortie??9))return
 B.nextSortie=B.time+[16,11,8][S.diff]
 const men=party(B,1).filter(u=>u.k!==2&&u.order==='auto'),foe=party(B,0)
 const prey=foe.filter(u=>u.k===2&&!foe.some(v=>v.k!==2&&distance(u,v)<250)).sort((a,b)=>a.y-b.y)[0]
 if(!prey||!men.length)return
 for(const u of men.slice(0,Math.max(1,men.length-1))){orderUnit(u,'focus',prey);u.buff=Math.max(u.buff,5)}
 shout(B,'적 수비대 출격! 호위 없는 궁병을 노립니다')
}
function flankPoint(B,u,v){
 // 표적의 옆을 지나 등 뒤로 돈다.
 const px=-v.fy,py=v.fx,s=((u.x-v.x)*px+(u.y-v.y)*py)>=0?1:-1
 const d=distance(u,v)||1,c=((u.x-v.x)*v.fx+(u.y-v.y)*v.fy)/d
 const far=c>.2?{x:v.x+px*s*225-v.fx*20,y:v.y+py*s*225-v.fy*20}:{x:v.x-v.fx*120+px*s*60,y:v.y-v.fy*120+py*s*60}
 const [l,r]=battlefieldBounds(B)
 return {x:clamp(far.x,l,r),y:clamp(far.y,siegeLimit(B,u),1170)}
}
function stepBattle(B,dt){
 if(B.over)return
 B.time+=dt
 B.ev=B.ev.filter(e=>B.time-e.at<1.15)
 towerFire(B,dt);sortie(B)
 const siege=B.stance==='siege',dT=defTeam(B),wx=B.wx||'clear'
 for(const u of (Math.random()>.5?B.u:B.u.slice().reverse())){
  if(!living(u))continue
  u.walking=false;u.cd-=dt;u.stun-=dt;u.buff-=dt
  u.charge=Math.min(100,u.charge+dt*(u.tactics||1)*(5.45+ability(u.h,2)*.021))
  const zone=zoneAt(B,u)
  u.amb=zone==='wood'&&u.k!==2?u.amb+dt:0
  if(u.stun>0)continue
  const foes=party(B,1-u.t)
  if(!foes.length)break
  const seen=foes.filter(v=>!veiled(B,v,u)),pool=seen.length?seen:foes
  const reach=u.range*(zone==='hill'&&u.k===2?1.22:1)*(wx==='rain'&&u.k===2?.85:1)
  let v=B.u[u.mark]
  if(!v||!living(v)){
   if(u.order==='focus'||u.order==='flank'&&u.mark!=null)orderUnit(u,'auto')
   v=B.u[u.focus]
   if(!v||!living(v)||v.t===u.t||distance(u,v)>reach*1.35)v=pool.slice().sort((a,b)=>distance(u,a)-distance(u,b))[0]
   if(u.order==='flank')u.mark=v.id
  }
  if(u.lie&&distance(u,v)<250){u.lie=0;u.order='auto'}
  const guard=siege&&u.t===dT&&B.wallHp>0&&!(B.sally>B.time)
  // 성문이 닫혀 있으면 공격 측 보병과 기병은 성문부터 두드린다.
  const besiege=siege&&u.t!==dT&&B.wallHp>0&&u.k!==2&&u.eng!==2&&walled(B,v)
  const d=distance(u,v)
  if(u.spot){const dist=distance(u,u.spot);u.stuck=(u.lastDist!=null&&u.lastDist-dist<u.spd*dt*.14)?(u.stuck||0)+dt:0;u.lastDist=dist;if(dist<9||u.stuck>1.4){u.lastDist=null;orderUnit(u,u.t?'auto':'hold');if(!u.t)u.order='auto'}}
  let goal=u.spot||v,stop=reach
  if(besiege&&!u.spot){goal={x:clamp(GATE.x+(u.id%4-1.5)*96,330,670),y:GATE_Y};stop=26}
  if(u.order==='flank'&&!besiege&&u.k!==2){
   u.go+=dt
   if(sideOf(B,u,v)&&d<reach+20||u.go>9){u.order='focus';if(u.go<=9){u.shock=1;u.cd=Math.min(u.cd,.2)}}
   else{goal=flankPoint(B,u,v);stop=8}
  }
  u.focus=v.id
  const home=guard&&u.order==='auto'&&u.y>430&&d>reach+30
  if(home){goal={x:u.hx,y:u.hy};stop=14}
  const far=distance(u,goal)
  // 바라보는 방향은 천천히 돈다.
  const look=u.spot&&d>reach||u.order==='flank'&&d>150?goal:v,ld=distance(u,look)||1
  const want=Math.atan2(look.y-u.y,look.x-u.x),now=Math.atan2(u.fy,u.fx)
  let turn=want-now;while(turn>Math.PI)turn-=2*Math.PI;while(turn<-Math.PI)turn+=2*Math.PI
  if(ld>4){const a=now+clamp(turn,-1.7*dt,1.7*dt);u.fx=Math.cos(a);u.fy=Math.sin(a)}
  const cast=u.charge>=100&&(u.t===1||u.using||B.autoSkill!==false)
  if(cast&&(d<Math.max(285,reach+35)||has(u.h,'고'))){
    u.using=false;u.charge=0
    if(has(u.h,'고')){for(const ally of party(B,u.t)){ally.buff=7;ally.mor=Math.min(100,ally.mor+14)}}
    else{
     const fire=has(u.h,'화')?1.48*(wx==='rain'?.4:wx==='wind'?1.45:1)*(zoneAt(B,v)==='wood'?1.2:1):1
     let td=(95+Math.sqrt(u.n)*5+ability(u.h,2)*1.1)*fire*u.pow
     if(!siege&&u.t===dT&&(u.k===1||has(u.h,'돌')||has(u.h,'매')))td*=1.28
     hit(B,u,v,td,true)
     if(has(u.h,'교')&&!has(v.h,'간'))v.stun=3.2
     fx(B,u,'blast','',v)
    }
    fx(B,u,'tactic',tacName(u))
    pushLog(B,offName(u.h)+' '+tacName(u)+(u.t?' (적)':''))
    if(!living(v)||!living(u))continue
  }
  const rootHold=u.order==='hold'||guard&&u.order==='auto'&&!home
  const near=besiege?far<=stop:d<=reach
  if(u.spot||home||!rootHold&&(u.order==='flank'||!near)){
    const pace=(u.eng?.86:1)*(u.order==='flank'?1.4:1)*(wx==='snow'?.85:1)*(zone==='wood'&&u.k===1?.7:1)*(zone==='water'&&!has(u.h,'수')?.55:1)
    const ratio=Math.min(1,u.spd*pace*dt/Math.max(1,far))
    u.x+=(goal.x-u.x)*ratio;u.y+=(goal.y-u.y)*ratio;u.walking=true
  }
  const onWall=walled(B,u)&&u.k!==2
  if(u.eng===2&&siege&&B.wallHp>0&&u.y<402){if(!(B.bridge>B.time-6))shout(B,'운제가 성벽에 걸렸습니다 · 성루의 화살이 멎고 수비가 흔들립니다');B.bridge=B.time+1}
  const strike=onWall?Math.max(reach,245):u.eng===2&&walled(B,v)?170:reach+6
  const battering=besiege&&!u.spot&&u.y<=GATE_Y+70&&Math.abs(u.x-GATE.x)<300
  const block=!battering&&d>strike&&u.k!==2&&(u.order==='focus'||u.order==='flank')?pool.filter(x=>x!==v&&!walled(B,x)&&distance(u,x)<=reach+6).sort((a,b)=>distance(u,a)-distance(u,b))[0]:null
  if(block&&u.cd<=0){v=block}
  if(u.cd<=0&&(battering||block||d<=strike&&(!u.spot||u.k===2))){
   const mod=(u.k+1)%3===v.k?1.24:(v.k+1)%3===u.k?.88:1
   u.cd=u.k===2?1.52:1.24
   const damage=(25+Math.sqrt(u.n)*1.78+u.n*.006)*u.cd*(.88+Math.random()*.24)*(battering?1:mod)*u.pow*(.8+u.mor*.0025)*(u.buff>0?1.38:1)*(u.swings===0&&has(u.h,'돌')?1.5:1)*(u.k===2&&d<135?.69:1)*(wx==='wind'&&u.k===2?.92:1)*(onWall&&d>reach+6?.78:1)
   u.swings++
   if(battering){
    const wd=damage*.055*(u.k===0?1.3:.7)*(u.eng===1?4:1)*(has(u.h,'공')?1.6:1)*(wx==='rain'&&u.eng===1?.85:1)
    fx(B,u,'slash','',{x:u.x,y:350});damageWall(B,wd,u.x)
   }else{
    fx(B,u,u.k===2||onWall&&d>reach+6?'arrow':'slash','',v)
    hit(B,u,v,damage,false)
    if(u.k===2&&walled(B,v)&&u.t!==dT)damageWall(B,damage*.004*(has(u.h,'공')?1.6:1),u.x)
   }
  }
 }
 for(const u of B.u)if(living(u)){
  for(const v of B.u)if(v.id>u.id&&living(v)){
    const d=distance(u,v)||1,min=u.t===v.t?(siege&&B.wallHp>0&&u.t!==dT?104:131):94
    if(d<min){
     const k=(min-d)/d*.24,dx=(v.x-u.x||.01)*k,dy=(v.y-u.y)*k
     if(u.order!=='hold'){u.x-=dx;u.y-=dy}if(v.order!=='hold'){v.x+=dx;v.y+=dy}
    }
  }
  u.x=clamp(u.x,...battlefieldBounds(B));u.y=clamp(u.y,siegeLimit(B,u),1170)
 }
 if(!strength(B,0))B.over='loss'
 else if(!strength(B,1))B.over='win'
 else if(B.time>=90)B.over=B.def?'win':'loss'
}
// 4.3 이전에 저장한 전투에는 새 값이 없으므로 채운다.
function fitBattle(B){
 if(!Object.hasOwn(weatherName,B.wx))B.wx='clear'
 for(const [k,v] of Object.entries({tower:1.5,sally:0,bridge:0,duels:0,foeDuel:0,flanks:0,gear:0}))if(!Number.isFinite(B[k]))B[k]=v
 delete B.nextSortie
 if(!Array.isArray(B.bl))B.bl=[]
 for(const u of B.u||[]){
  const base={shock:0,mor:75,fx:0,fy:u.t===Number(!B.def)?1:-1,eng:0,dl:0,rt:0,amb:0,lf:-9,lie:0,go:0,hx:u.x,hy:u.y}
  for(const [k,v] of Object.entries(base))if(!Number.isFinite(u[k]))u[k]=v
  u.mor=clamp(u.mor,1,100);if(![0,1,2].includes(u.eng))u.eng=0
 }
}

function settle(B){
 const win=B.over==='win',captured=win!==B.def,x=city(B.a),y=city(B.b)
 const homecoming=u=>u.n+round((u.n0-u.n)*(.13+(has(u.h,'의')?.20:0)+gearOf(u.h).heal))
 const returns=t=>B.u.filter(u=>u.t===t).reduce((sum,u)=>sum+homecoming(u),0)
 const att=Number(B.def),survive=returns(att),back=returns(1-att)
 const withdrawn=B.u.filter(u=>u.t===att&&u.out).reduce((s,u)=>s+homecoming(u),0)
 const left=survive-withdrawn,remain=back
 x.n=x.n-B.n+(captured?withdrawn:survive)
 let detail=''
 const w0=B.wall0??y.wall
 if(B.stance==='siege'){
   const ratio=clamp(B.wallHp/Math.max(1,B.wallMax),0,1)
   const wd=Math.round(w0*(1-ratio)*0.55)
   if(wd>0)y.wall=clamp(y.wall-wd,5,100)
 }
 if(captured){
  const other=lands(y.o).filter(i=>i!==B.b)
  if(y.o&&other.length)city(other[0]).n+=remain
  detail=occupy(B.a,B.b,Math.max(1,left),B.u.filter(u=>u.t===att&&!u.out).map(u=>u.h))
 }else{y.n=Math.max(1,remain);if(!B.def&&B.stance==='siege')y.wall=Math.max(5,y.wall-8)}
 const w1=y.wall,mit=B.mitN?Math.round(100*B.mitSum/B.mitN):0,stanceName=B.stance==='siege'?'농성':'요격'
 if(win)S.wins++
 for(let u of B.u)if(!u.t&&!u.out)gain(u.h,win?2:1)
 for(const u of B.u)if(!u.t&&u.h)S.served[u.h]=1
 let headline=wn(B.b)+(win?(B.def?' 방어 성공':' 점령 성공'):(B.def?' 함락':B.over==='retreat'?' 철군':' 공략 실패'))
 note(headline+' · '+stanceName+' · 아군 피해 '+fmt((B.def?B.d:B.n)-returns(0))+(B.stance==='siege'?' · 성벽 '+w0+'→'+w1+(B.wallHp<=0?' (성문 돌파)':''):'')+(B.counter?' · 역습 '+fmt(B.counter):''))
 S.battle=null
 if(!validRaid(S.warn))S.warn=null
 checkEnd()
 S.result={win,headline,detail,def:B.def,sec:Math.floor(B.time),withdrawn:captured?withdrawn:0,a:B.def?B.d:B.n,b:B.def?B.n:B.d,own:returns(0),enemy:returns(1),stars:B.u.filter(u=>!u.t&&u.h).map(u=>u.h),stance:B.stance,wall0:w0,wall1:w1,collapsed:B.stance==='siege'&&B.wallHp<=0,mit,counter:B.counter||0,walls:round(B.walls||0),rout:B.u.filter(u=>u.t&&u.rt).length,lost:B.u.filter(u=>!u.t&&u.rt).length,flanks:B.flanks||0,loot:(B.loot||[]).slice()}
 return S.result
}

;
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)),root=$('#app'),veil=$('#veil'),panel=$('#sheet')
const glyphs={
 play:'M7 4L20 12L7 20Z',back:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',x:'M5 5l14 14M19 5L5 19',plus:'M5 12h14M12 5v14',minus:'M5 12h14',menu:'M4 6h16M4 12h16M4 18h16',
 city:'M2 9q7 0 10-6 4 6 10 6H2M12 3V1M5 9v5m14-5v5M2 13l4 1h12l4-1-2 3H4ZM5 16v5h14v-5M10 21v-3h4v3M2 21h20',
 people:'M12 3a4 4 0 1 0 .01 0M4 21a8 8 0 0 1 16 0ZM3 6a3 3 0 1 1-1 5M21 6a3 3 0 1 0 1 5',
 sword:'M4 20l4-4M5 12l7 7M8 13L17 4l4-1-1 5-9 9M3 19l2 2',flag:'M5 22V3m0 1Q10 1 15 4t6-1l-2 5 2 5q-3 2-7 0t-9 0',
 shield:'M12 2q4 3 9 3v5q0 7-9 12-9-5-9-12V5q5 0 9-3ZM12 6v11M7 9h10',
 war:'M3 3l4 1 10 11-2 2L4 7ZM4 21l5-6M3 14l7 7M4 20l-1-1M17 10l3-3 1-4-4 1-3 3M7 13l3-3M14 21l7-7m-5 3 4 4',
 book:'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15M6 8v7m12-7v7',scroll:'M6 4h13a2 2 0 0 1 2 2v2h-4V6a2 2 0 0 1 2-2M17 6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2h10v2a2 2 0 0 0 2 2M6 16V4M9 8h5m-5 4h4',
 rice:'M12 22V6m0 2Q7 4 12 1q5 3 0 7Zm0 5Q5 13 4 6q6 0 8 7Zm0 0q1-6 8-7-1 7-8 7Zm0 6q-7 0-8-6 6 0 8 6Zm0 0q1-5 8-6-1 6-8 6Z',
 gold:'M12 2a10 10 0 1 0 .01 0M9 9h6v6H9Z',pin:'M3 12h4m10 0h4M12 3v4m0 10v4M12 5a7 7 0 1 0 .01 0M12 11v2',safe:'M5 3h12l4 4v14H3V3ZM7 3v6h9V3M7 21v-8h10v8',
 loud:'M3 9h4l6-5v16l-6-5H3ZM17 8q4 4 0 8m3-11q6 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3ZM16 9l6 6m0-6-6 6',
 pause:'M8 5v14m8-14v14',clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 3',
 arrow:'M3 12h17m-7-7 7 7-7 7',check:'M3 12l6 6L21 5',gift:'M3 8h18v4H3Zm2 4v9h14v-9M12 8v13M12 8Q2 7 6 3q4-2 6 5 10-1 6-5-4-2-6 5Z',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',dice:'M4 4h16v16H4zM8 8h.5m7.5 0h.5M12 12h.5M8 16h.5m7.5 0h.5',
 star:'M12 2l3 6.5L22 10l-5 5 1 7-6-3.5L6 22l1-7-5-5 7-1.5Z',target:'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5m-5-5V3m0 9 9-9m-5 5V4m0 4h4',
 change:'M3 7h18l-4-4M21 17H3l4 4',sun:'M12 6a6 6 0 1 0 .01 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 leaf:'M21 3Q2 2 4 16q14 8 17-13ZM3 21L15 9',home:'M2 11l10-9 10 9m-17-2v12h5v-7h4v7h5V9'
}
$('#defs').innerHTML=Object.entries(glyphs).map(([k,d])=>'<symbol id="i-'+k+'" viewBox="0 0 24 24"><path d="'+d+'"/></symbol>').join('')
const ic=k=>'<svg class="ic i-'+k+'" aria-hidden="true"><use href="#i-'+k+'"/></svg>'
const btn=(a,l,c='',d=false,title='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+(d?'disabled ':'')+(title?'aria-label="'+title+'"':'')+'>'+l+'</button>'
const ib=(a,k,t,c='')=>btn(a,ic(k),'ib '+c,false,t)
const head=(l,r='')=>'<h3>'+l+(r?'<small>'+r+'</small>':'')+'</h3>',sub=(s,c='')=>'<p class="sub '+c+'">'+s+'</p>'
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const money=n=>'<span class="gold">'+ic('gold')+fmt(n)+'</span>',rice=n=>'<span class="rice">'+ic('rice')+fmt(n)+'</span>'
const cleanName=s=>String(s).normalize('NFC').replace(/[^가-힣a-zA-Z0-9一-鿿]/gu,'').slice(0,6)
const actions={}
let lastMutate=0,keepScroll=null,lastFocus=null,sheetPushed=false,sheetBackTimer=0
const mutating=new Set(['work','reward','do','hire','scheme','gift','peace','goMove','goal','resolve','nextMonth','rewardAll','roam','crownGo','yield','legionSave','legionDrop','duelGo','duelYes','duelNo','fight','defend','begin','writeNow','read','launchForce','customOK','dropPerson','asRuler','removePerson','scout','setRank','unrank','setAdvisor','clearAdvisor','setGov'])
function hide(){
 veil.hidden=true;panel.innerHTML='';panel.className='';goBack=''
 try{root.inert=false}catch{}
 if(lastFocus&&lastFocus.isConnected){try{lastFocus.focus({preventScroll:true})}catch{}}
 lastFocus=null
 if(sheetPushed){clearTimeout(sheetBackTimer);sheetBackTimer=setTimeout(()=>{sheetBackTimer=0;if(!veil.hidden)return;sheetPushed=false;try{history.back()}catch{}},0)}
}
let mode='title',goBack='',toastTimer,customImg='',playing=true,soundCtx=null
function toast(s,ms=2350){let b=$('#toast');clearTimeout(toastTimer);b.textContent=s;b.className='up';toastTimer=setTimeout(()=>b.className='',ms)}
function sound(f=430,delay=0,len=.12,vol=.025,type='sine'){
 if(!playing||!musicMix.fx)return;vol*=musicMix.fx/100
 try{const c=soundCtx||(soundCtx=new (window.AudioContext||window.webkitAudioContext)());if(c.state==='suspended')c.resume()
 const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+len+.01)}catch{}
}
function chime(win=true){(win?[392,494,587,784]:[370,294,220]).forEach((n,j)=>sound(n,.147*j,.7,.05,'triangle'))}
function sheet(title,html,foot='',back='',c='',stay=false){
 const wasOpen=!veil.hidden
 if(!wasOpen)lastFocus=document.activeElement
 const top=stay?(keepScroll??($('.inside')?.scrollTop||0)):0
 keepScroll=null
 goBack=back;veil.hidden=false;panel.className=c
 panel.innerHTML='<header>'+(back&&back!=='lock'?ib(back,'back','돌아가기'):'')+'<h2>'+badgeTitle(title)+title+'</h2>'+(back==='lock'?'':ib('close','x','닫기'))+'</header><div class="inside">'+coachLine(title)+html+'</div>'+(foot?'<footer>'+foot+'</footer>':'')
 $('.inside').scrollTop=top
 panel.setAttribute('aria-label',title)
 try{root.inert=true}catch{}
 clearTimeout(sheetBackTimer);sheetBackTimer=0
 if(!sheetPushed){sheetPushed=true;try{history.pushState({sgSheet:1},'')}catch{}}
 try{panel.focus({preventScroll:true})}catch{}
}
function act(a){
 if(!a)return
 let [fn,...args]=a.split(' ')
 if(actions[fn])actions[fn](...args)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]')
 if(b&&!b.disabled){
   if(b.closest('#board')&&performance.now()<blockClick)return
   const fn=b.dataset.a.split(' ')[0]
   if(mutating.has(fn)){
     const now=performance.now()
     if(now-lastMutate<280)return
     lastMutate=now
   }
   unlockAudio();cue(fn);act(b.dataset.a)
 }else if(e.target===veil&&goBack!=='lock')actions.close()
})
document.addEventListener('keydown',e=>{
 if(veil.hidden)return
 if(e.key==='Escape'&&goBack!=='lock'){act(goBack||'close');return}
 if(e.key==='Tab'){
   const f=[...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]')].filter(el=>el.getClientRects().length)
   if(!f.length){e.preventDefault();return}
   const first=f[0],last=f[f.length-1],cur=document.activeElement
   if(cur===panel||!panel.contains(cur)){e.preventDefault();(e.shiftKey?last:first).focus()}
   else if(e.shiftKey&&cur===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&cur===last){e.preventDefault();first.focus()}
 }
})
window.addEventListener('popstate',()=>{
 if(veil.hidden){sheetPushed=false;return}
 if(goBack==='lock'){sheetPushed=true;try{history.pushState({sgSheet:1},'')}catch{};try{panel.focus({preventScroll:true})}catch{};return}
 sheetPushed=false;hide();if(mode==='world'&&(S.pending||S.over||S.result||S.report||S.captives.some(x=>!x.seen)))showPriority()
})
actions.close=()=>{hide();if(mode==='world'&&(S.pending||S.over||S.result||S.report||S.captives.some(x=>!x.seen)))showPriority()}
actions.audio=()=>audioMenu()
const pic=(n,c='',alt='')=>'<img class="pic '+c+'" '+(typeof n==='string'?'src="'+n+'"':imgs[n]?'src="'+imgs[n]+'"':'data-officer="'+n+'"')+' alt="'+alt+'" draggable="false">'
const face=(id,c='')=>id?pic(id>=CAND&&lord(id).parts?officerImages[id]:lord(id).photo,c,fullName(id)):'<span class="pic nobody '+c+'">'+ic('shield')+'</span>'
const avs=(ids,limit=4)=>'<span class="avs">'+ids.slice(0,limit).map(h=>face(h)).join('')+(ids.length>limit?'<i>+'+(ids.length-limit)+'</i>':'')+'</span>'
const tags=ks=>ks.map(k=>'<em>'+DB.skills[k][0]+'</em>').join('')
const bars=vs=>'<div class="stats">'+vs.map((v,i)=>'<div><small>'+stats[i]+'</small><strong class="'+(v>=90?'gold':'')+'">'+v+'</strong><i style="--v:'+Math.min(100,v)+'%"></i></div>').join('')+'</div>'
const vitals=id=>bars(stats.map((_,i)=>ability(id,i)))
const flag=f=>'<span class="flag" style="--flag:'+palette(f)+'">'+(f===CAND?fullName(f)[0]:sides.find(a=>a[0]===f)?.[1]||'空')+'</span>'
function bio(id){
 const h=lord(id)
 return '<div class="bio">'+face(id,'portrait')+'<div><h2>'+h.name+'</h2><p>'+[h.han,h.alias?'자 '+h.alias:'',h.role].filter(Boolean).join(' · ')+'</p>'+(S?locationOf(id):'')+(S&&(officeChip(id)||officerLord(id)===S.me)?'<div class="courtBar">'+officeChip(id)+(S&&officerLord(id)&&officerLord(id)===S.me?'<span class="chip'+(loyalty(id)<60?' red':'')+'">충성 '+loyalty(id)+'</span>':'')+(wounded(id)?'<span class="chip red">부상 '+(S.wound[id]-S.turn)+'개월</span>':'')+'</div>':'')+'</div></div>'+historicalProfile(id)+vitals(id)+gearOf(id).list.map(k=>'<p class="skill gemSkill"><em>'+treasures[k].name+'</em> '+effectText(treasures[k])+'</p>').join('')+h.k.map(k=>'<p class="skill">'+tags([k])+' '+effects[k]+'</p>').join('')
}
function locationOf(id){
 const loc=S.c.findIndex(c=>c.h.includes(id)||c.free.includes(id))
 return loc<0?'<small>'+statusOf(id)+'</small>':'<small>'+wn(loc)+' · '+(city(loc).h.includes(id)?faction(city(loc).o):'재야')+(S.xp[id]?' · 공훈 '+S.xp[id]:'')+'</small>'
}
const cardPerson=id=>face(id)+'<div class="grow"><b>'+offName(id)+'</b> '+(id?tags(lord(id).k):'')+(id?' '+officeChip(id):'')+'<small>통 '+ability(id,0)+'　무 '+ability(id,1)+'　지 '+ability(id,2)+'</small></div>'
let query='',idx=0,ownOnly=false
function libraryPage(){
 const ids=H.slice(1).map(h=>h.id)
 if(S?.custom)ids.push(CAND,...S.retinue.map(h=>h.id))
 const match=ids.filter(id=>{
  const h=lord(id)
  return(!ownOnly||!S||mine().some(i=>city(i).h.includes(id)))&&[h.name,h.role,h.alias,h.han,wn(eraData(id).home),String(eraData(id).year),...h.k.map(k=>DB.skills[k][0])].join(' ').includes(query)
 })
 if(idx*32>=match.length)idx=0
 $('#list').innerHTML='<div class="grid4 archive">'+match.slice(idx*32,idx*32+32).map(id=>btn('profile '+id,face(id)+'<b>'+fullName(id)+'</b><small>'+statusShort(id)+'</small>','popt')).join('')+'</div>'+(!match.length?sub('해당하는 인물이 없습니다.'):'')
 $('#pages').innerHTML=btn('page -1',ic('back'),'ib',!idx,'앞 페이지')+'<span>'+match.length+'명　'+(idx+1)+' / '+Math.max(1,Math.ceil(match.length/32))+'</span>'+btn('page 1',ic('next'),'ib',(idx+1)*32>=match.length,'다음 페이지')
 $('.inside').scrollTop=0
}
actions.page=d=>{idx+=+d;libraryPage()}
actions.roster=(back='')=>{
 if(!back){idx=0;query='';ownOnly=false}
 sheet('인물록','<div class="filter"><input type="search" placeholder="인물, 자, 특기, 도시 검색" aria-label="인물 검색">'+(S?btn('toggleOwn',ownOnly?'아군만':'전체 인물',ownOnly?'active':''):'')+'</div><div id="list"></div>','<div id="pages" class="row"></div>',S?'menu':'','tall')
 const input=$('.filter input');input.value=query;input.oninput=()=>{query=input.value.trim();idx=0;libraryPage()};libraryPage()
}
actions.toggleOwn=()=>{ownOnly=!ownOnly;idx=0;actions.roster('keep')}
actions.profile=(id,back='roster',arg='keep')=>sheet('인물 정보',bio(+id),btn(back+' '+arg,'돌아가기','primary'),back+' '+arg)
const diffNames=['입문','보통','상급']
let selectedLord=1,diff=1,selectedScenario=2,eraMode='play',create={name:'',photo:440,parts:null,class:0,gender:0}
function eraSelect(mode='play'){
 eraMode=mode;const base=scenarios[selectedScenario]
 const cards=scenarios.map((sc,i)=>{
   const owned=cities.filter((c,j)=>scOwner(i,j)).length
   const forces=(sc.lords||[]).map(f=>flag(f)+'<small>'+fullName(f)+'</small>').join('')
   return btn('pickScenario '+i,'<div class="eraHead"><b>'+sc.title+'</b><em class="eraDiff '+sc.diffKey+'">'+sc.diffTag+'</em>'+(selectedScenario===i&&mode==='play'?'<span class="eraCheck">선택</span>':'')+'</div><p class="eraOverview">'+sc.overview+'</p><div class="eraMeta"><span>시작 '+sc.year+'년 '+sc.month+'월</span><span>세력 '+(sc.lords||[]).length+' · 영지 '+owned+'곳 · 공백지 '+(cities.length-owned)+'곳</span><span>추천 군주 '+fullName(sc.rec||sc.lords[0])+'</span></div><div class="eraForces">'+forces+'</div>'+'<span class="eraGo">'+(mode==='create'?'이 시대로 신세력 거병 '+ic('next'):'이 시대로 시작 '+ic('next'))+'</span>','eraCard '+(selectedScenario===i?'picked':''))
 }).join('')
 sheet(mode==='create'?'시대 선택 · 신세력':'시대 선택',sub(mode==='create'?'신세력을 일으킬 시대를 먼저 고르세요. 고른 시대의 공백지에서 거병합니다.':'다섯 시대 중 하나를 고르면 그 시대의 군주 선택으로 이어집니다. 시대마다 시작 연도·세력 구도·재야 인재가 다릅니다.','dim')+'<div class="eraList">'+cards+'</div>','', '', 'tall')
}
actions.era=()=>eraSelect('play')
actions.pickScenario=i=>{
 selectedScenario=clamp(+i,0,scenarios.length-1)
 const sc=scenarios[selectedScenario]
 if(eraMode==='create'){newForce();return}
 const owners=(sc.lords||[]).filter(f=>sides.some(r=>r[0]===f))
 selectedLord=owners.includes(sc.rec)?sc.rec:owners[0]
 selection()
}
function selection(keep){
 const sc=scenarios[selectedScenario]
 const owners=(sc.lords||[]).filter(f=>sides.some(r=>r[0]===f))
 if(!owners.includes(selectedLord))selectedLord=owners.includes(sc.rec)?sc.rec:owners[0]
 const h=H[selectedLord],base=cities.map((c,i)=>i).filter(i=>scOwner(selectedScenario,i)===h.id),n=base.reduce((s,i)=>s+scLayout(selectedScenario,i)[1],0)
 const tiles=sides.filter(r=>owners.includes(r[0])).map(([id])=>btn('pickLord '+id,face(id)+'<b>'+fullName(id)+'</b>','popt '+(selectedLord===id?'picked':''))).join('')
 const daily=Object.keys(sc.layout||{}).length?sc.layout:null
 sheet('군주 선택','<div class="eraPicked"><b>'+sc.title+'</b><span>'+sc.year+'년 '+sc.month+'월 시작 · '+sc.lords.length+'세력 · '+sc.diffTag+'</span></div><div class="pickTop"><div class="lordInfo">'+face(h.id,'lg')+'<div><h2>'+h.name+' <small>'+h.han+'</small></h2>'+sub(base.map(i=>wn(i)).join(' · ')+'　병력 '+fmt((n+[20,4,0][diff]*base.length)*100))+'<div>'+tags(h.k)+'</div></div></div>'+sub(sides.find(a=>a[0]===h.id)[3],'tip')+'</div><div class="grid4 lords">'+tiles+'</div>',row(btn('createForce',ic('plus')+'신세력 작성','outline'),btn('pickStart',h.name+josa(h.name)+' 시작'+' '+ic('next'),'primary')),'era','tall selection',keep)
 $('.selection footer').insertAdjacentHTML('afterbegin','<div class="difficulty"><small>난이도</small>'+diffNames.map((d,i)=>btn('diff '+i,d,i===diff?'active':'')).join('')+'</div>')
}
const classes=[['덕장',[87,76,84,85,97],['인','고']],['맹장',[91,97,74,69,81],['돌','기']],['군사',[87,65,98,94,84],['화','교']],['명궁',[92,90,87,68,84],['궁','지']]]
const emblem='<span class="seal">三<br>國</span>'
function home(){
 mode='title';hide();S=null
 const save=readSave(0)
 root.innerHTML='<div class="title" style="--key:url('+art.key+');--cover:url('+art.cover+')"><div class="sparks">'+Array.from({length:24},(_,i)=>'<i style="left:'+rnd(100)+'%;animation-delay:-'+rnd(110)/10+'s;animation-duration:'+(6+rnd(6))+'s"></i>').join('')+'</div><div class="mast"><div class="era">후한 말기 · 다섯 시대</div><h1>삼국영웅록'+emblem+'</h1><div class="era subtitle">군 웅 할 거</div></div><div class="start">'+(save?btn('continue','이어하기 <small>'+cleanName(save.me===CAND?save.custom.name:H[save.me].name)+'군 · '+scenarioShort(save)+' · '+dateOf(save)+(save.battle?' · 전투 중':save.over?' · '+save.over:'')+'</small> '+ic('next'),'primary big'):'')+'<div class="startSplit">'+btn('chooseLord','새 게임 '+ic('next'),(save?'glass':'primary')+' big')+btn('createForce home',ic('flag')+'신세력','glass newBase')+'</div>'+'<div class="titleNav">'+btn('roster',ic('book')+'인물록')+btn('loads',ic('safe')+'불러오기')+btn('guide',ic('scroll')+'도움말')+'</div></div>'+ib('audio',musicMix.bg||musicMix.fx?'loud':'mute','음악과 효과음','sound glass')+'</div>'
}
function josa(s){let n=(s.charCodeAt(s.length-1)-44032)%28;return n>0&&n!==8?'으로':'로'}
actions.chooseLord=()=>eraSelect('play')
actions.pickLord=id=>{selectedLord=+id;selection(true)}
actions.diff=n=>{diff=+n;selection(true)}
actions.pickStart=()=>confirmStart(selectedLord)
function confirmStart(id){
 const back=id===CAND?'custom':'chooseLord'
 if(readSave(0))sheet('새 천하 열기',sub('현재 자동 저장 기록을 새 게임으로 바꿉니다. 직접 저장한 기록은 유지됩니다.'),row(btn(back,'취소'),btn('begin '+id,'새 게임 시작','primary')),back)
 else actions.begin(id)
}
let layers=null
async function renderParts(parts){
 if(!layers)layers=Promise.all(DB.layers.map(src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})))
 const list=await layers,can=document.createElement('canvas');can.width=can.height=314
 compose(can.getContext('2d'),list,parts)
 return can.toDataURL('image/webp',.93)
}

;
const draftKey='sgyr194-household-2', officerImages={}, placeholders=()=>({city:16,people:[]})
function readyOfficer(c){
 if(!c||typeof c.name!=='string'||!c.name||cleanName(c.name)!==c.name||!Number.isInteger(c.birth)||c.birth<119||c.birth>190)return false
 if(!Array.isArray(c.v)||c.v.length!==5||!c.v.every(v=>Number.isInteger(v)&&v>=40&&v<=99)||c.v.reduce((a,b)=>a+b,0)>430)return false
 if(!Array.isArray(c.k)||c.k.length!==2||c.k[0]===c.k[1]||!c.k.every(k=>typeof k==='string'&&Object.hasOwn(effects,k)))return false
 if(!Number.isInteger(c.photo)||c.photo<440||c.photo>489)return false
 if(c.parts&&!['face','hair','hat','beard'].every((k,i)=>Number.isInteger(c.parts[k])&&c.parts[k]>=0&&c.parts[k]<[16,8,9,10][i]))return false
 return true
}
function validHouse(h){
 return h&&Number.isInteger(h.city)&&cities[h.city]&&scOwner(selectedScenario,h.city)===0&&Array.isArray(h.people)&&h.people.length<=5&&h.people.every(readyOfficer)
}
let house=placeholders(),draftPhotos=[],editAt=-1,sourcePage='chooseLord'
try{let base=JSON.parse(localStorage.getItem(draftKey));if(base&&Number.isInteger(base.city)&&cities[base.city]&&Array.isArray(base.people)&&base.people.length<=5&&base.people.every(c=>readyOfficer(c)&&c.birth>=129&&c.birth<=176))house=base}catch{}
function keepHouse(){
 try{localStorage.setItem(draftKey,JSON.stringify(house))}catch{toast('이 브라우저에서는 이번 실행 동안에만 명단을 유지합니다.')}
}
async function drawCustom(officers){
 for(const h of officers)if(h.parts)officerImages[h.id]=await renderParts(h.parts)
}
function createProfile(c,index){
 return {id:CAND+index,name:cleanName(c.name),han:'',role:index?classes[c.class]?.[0]||'신장수':'군주',birth:scenarios[selectedScenario].year-(194-c.birth),photo:c.photo,parts:c.parts?{face:c.parts.face,beard:c.parts.beard,hair:c.parts.hair,hat:c.parts.hat}:null,v:c.v.slice(),k:c.k.slice()}
}
const displayDraft=i=>house.people[i].parts?draftPhotos[i]||house.people[i].photo:house.people[i].photo
async function newForce(stay=false){
 if(!house||!cities[house.city]||scOwner(selectedScenario,house.city)!==0){
  let cty=cities.findIndex((c,i)=>scOwner(selectedScenario,i)===0&&cities[i][5]!=='산지')
  if(cty<0)cty=cities.findIndex((c,i)=>scOwner(selectedScenario,i)===0)
  house={city:cty<0?16:cty,people:house?.people||[]};keepHouse()
 }
 for(const [i,c] of house.people.entries())if(c.parts&&!draftPhotos[i])draftPhotos[i]=await renderParts(c.parts)
 const hs=house.people,base=house.city,ret=Math.max(0,hs.length-1)
 const entry=(c,i)=>'<div class="rulerItem">'+btn('editPerson '+i,pic(displayDraft(i))+'<div class="grow"><small>'+(i?'신장수 '+i:'군주')+' · '+(194-c.birth)+'세</small><b>'+c.name+'</b> '+tags(c.k)+'<small>'+c.v.map((n,j)=>stats[j].slice(0,1)+' '+n).join(' · ')+'</small></div>','rulerEdit')+'<div class="vstack">'+(i?btn('asRuler '+i,'군주로','thin'):'<em>군주</em>')+btn('removePerson '+i,'삭제','thin')+'</div></div>'
 const start='<div class="baseTown" style="background-image:linear-gradient(95deg,#0a171aea,#08161540),url('+art.town+')">'+head('거병할 도시')+'<div class="between"><h2>'+wn(base)+' <small>'+terrain(base)+'</small></h2>'+btn('selectTown','도시 변경 '+ic('next'),'glass thin')+'</div>'+sub('병력 '+fmt((121+[20,4,0][diff])*100)+' · 인접 '+adj[base].map(wn).join(', '))+'</div>'
 const guidance=!hs.length?'군주를 먼저 등록하세요. 함께 출발할 신장수도 최대 네 명까지 만들 수 있습니다.':ret<2?'비어 있는 자리에는 '+startingAides(selectedScenario,ret).map(fullName).join(', ')+' 합류 예정':'등록한 장수들과 함께 거병합니다.'
 sheet('신세력 작성',sub(scenarios[selectedScenario].title+' · 시대를 바꿔도 등록한 나이는 유지됩니다.')+start+head('창설 명부','군주 '+(hs.length?1:0)+' / 1 · 신장수 '+ret+' / 4')+hs.map(entry).join('')+(hs.length<5?btn('editPerson '+hs.length,ic('plus')+(hs.length?'신장수 등록':'군주 등록'),'addRow'):'')+sub(guidance)+sub('등록한 인물을 누르면 다시 편집할 수 있습니다. 명부는 이 브라우저에 보관됩니다.','dim'),
 '<div class="difficulty"><small>난이도</small>'+diffNames.map((d,i)=>btn('forceDiff '+i,d,i===diff?'active':'')).join('')+'</div>'+btn('launchForce',hs.length?hs[0].name+'군 거병 · '+wn(base):'군주를 등록해 주세요','primary',!hs.length),sourcePage,'tall',stay)
}
actions.custom=()=>newForce()
actions.createForce=from=>{if(from==='home'){eraMode='create';eraSelect('create');return}sourcePage='chooseLord';eraMode='play';newForce()}
actions.forceDiff=d=>{diff=+d;newForce(true)}
actions.selectTown=()=>{
 const locs=cities.flatMap((c,i)=>scOwner(selectedScenario,i)===0?[i]:[])
 sheet('시작 도시 선택',sub(scenarios[selectedScenario].title+' · 주인이 없는 도시 중 한 곳에서 출발합니다.')+locs.map(i=>btn('pickBase '+i,ic('city')+'<div class="grow"><b>'+wn(i)+'</b>　'+terrain(i)+'<small>인접 '+adj[i].map(wn).join(' · ')+'</small></div>'+(house.city===i?ic('check'):ic('next')),'line '+(house.city===i?'picked':''))).join(''),'','custom')
}
actions.pickBase=n=>{house.city=+n;keepHouse();newForce()}
actions.asRuler=n=>{[house.people[0],house.people[n]]=[house.people[n],house.people[0]];[draftPhotos[0],draftPhotos[n]]=[draftPhotos[n],draftPhotos[0]];keepHouse();newForce()}
actions.removePerson=n=>sheet('명부에서 삭제',sub(house.people[n].name+' 장수를 창설 명부에서 제외할까요? 진행 중인 게임에는 영향이 없습니다.'+(+n===0&&house.people.length>1?' 다음 장수가 군주가 됩니다.':'')),row(btn('custom','취소'),btn('dropPerson '+n,'명부에서 삭제','dangerBtn')),'custom')
actions.dropPerson=n=>{house.people.splice(+n,1);draftPhotos.splice(+n,1);keepHouse();newForce()}
let nameSuggested=false
function suggestOfficer(gender,current=''){
 const unavailable=new Set([...H.slice(1).map(h=>h.name),...house.people.map(h=>h.name),current])
 const family='진 육 강 심 정 한 소 장 유 손 조 주 위 왕 여 서 곽 하 허 임 사 양 장 곡 백 문 공 채 윤 노 황 동 온 마 방 허 엄 풍 종 연'.split(' ')
 const given=(gender===0?'연화 월령 소란 설아 청아 수연 연희 운화 지란 채령 혜란 유란 서화 옥란 은령 하연 예린 명주 비연 소월 금화 영란 초아 자운 소향 연주 가령 선화 월영 난희 수련 보연':'무진 자명 현 진우 문혁 운룡 강휘 천우 경운 자헌 백호 운장 현도 문경 태원 유신 자헌 준영 진호 위강 현명 창 원휘 광운 자룡 명진 정무 윤성 승연 웅 진 혁 선').split(' ')
 const first=rnd(family.length),last=rnd(given.length)
 for(let j=0;j<given.length;j++)for(let i=0;i<family.length;i++){
   const name=family[(first+i)%family.length]+given[(last+j)%given.length]
   if(!unavailable.has(name))return name
 }
}
actions.rollName=()=>{
 create.name=suggestOfficer(create.gender,create.name);nameSuggested=true
 $('#newName').value=create.name
}
actions.editPerson=n=>{
 editAt=+n
 const prev=house.people[editAt],photo=Array.from({length:50},(_,i)=>440+i).find(p=>!house.people.some(h=>!h.parts&&h.photo===p))||440
 nameSuggested=!prev
 create=prev?JSON.parse(JSON.stringify(prev)):{name:suggestOfficer(photo>=480?1:0),birth:168,photo,parts:null,class:editAt%4,gender:0,v:classes[editAt%4][1].slice(),k:classes[editAt%4][2].slice()}
 create.gender=create.parts?2:create.photo>=480?1:0
 create.class=clamp(parseInt(create.class)||0,0,3)
 customImg=draftPhotos[editAt]||''
 customScreen()
}
const remaining=()=>430-create.v.reduce((a,b)=>a+b,0)
function refreshStats(){
 const node=$('#points')
 if(!node)return
 node.textContent='남은 점수 '+remaining()
 $$('.tuneStat').forEach((el,j)=>{
  el.querySelector('b').textContent=create.v[j]
  const bar=el.querySelector('input')
  bar.value=create.v[j]
  el.querySelectorAll('button')[0].disabled=create.v[j]<=40
  el.querySelectorAll('button')[1].disabled=create.v[j]>=99||!remaining()
 })
}
actions.shiftStat=(i,d)=>{create.v[i]=clamp(create.v[i]+ +d,40,Math.min(99,create.v[i]+remaining()));refreshStats()}
actions.shuffleStats=()=>{
 create.v=[50,50,50,50,50]
 let left=180
 while(left){const i=rnd(5),n=Math.min(1+rnd(17),99-create.v[i],left);create.v[i]+=n;left-=n}
 refreshStats()
}
actions.setSkill=(i,k)=>{if(create.k.includes(k))return toast('서로 다른 특기 두 개를 고르세요.');create.k[i]=k;customScreen(true)}
function customScreen(keep=false){
 const cr=create,pts=cr.parts
 const arr=cr.gender===0?Array.from({length:40},(_,i)=>i+440):Array.from({length:10},(_,i)=>i+480)
 const appearance=pts?'<div class="lordInfo">'+pic(customImg,'lg')+btn('random',ic('dice')+'무작위 조합','outline')+'</div>'+Object.entries({face:faceTypes,hair:hairTypes,hat:hatTypes,beard:beardTypes}).map(([key,opts],i)=>'<label class="drop">'+['얼굴','머리','관모','수염'][i]+'<select data-part="'+key+'">'+opts.map((s,j)=>'<option value="'+j+'" '+(pts[key]===j?'selected':'')+'>'+s+'</option>').join('')+'</select></label>').join(''):'<div class="grid4 custom">'+arr.map((p,i)=>btn('newPhoto '+p,pic(p,'','초상 '+(i+1))+'<b>'+(i+1)+'</b>','popt '+(p===cr.photo?'picked':''),house.people.some((h,j)=>j!==editAt&&!h.parts&&h.photo===p))).join('')+'</div>'
 const profile='<div class="lordInfo">'+btn('showFaces',pic(pts?customImg:cr.photo,'lg')+'<span>초상 변경</span>','choosePic')+'<div class="grow"><div class="namePick"><input type="text" autocomplete="off" id="newName" aria-label="장수 이름" maxlength="6" placeholder="이름 직접 입력" value="'+cleanName(cr.name)+'">'+btn('rollName',ic('dice')+'이름 추천','reroll')+'</div><label class="drop born">출생<select id="birth">'+Array.from({length:48},(_,i)=>'<option value="'+(176-i)+'" '+(cr.birth===176-i?'selected':'')+'>'+(scenarios[selectedScenario].year-18-i)+'년생 · '+(18+i)+'세</option>').join('')+'</select></label></div></div>'
 const values=stats.map((s,i)=>'<div class="tuneStat"><span>'+s+'</span><b>'+cr.v[i]+'</b>'+ib('shiftStat '+i+' -1','minus',s+' 감소')+'<input type="range" aria-label="'+s+'" min="40" max="99" value="'+cr.v[i]+'" data-stat="'+i+'">'+ib('shiftStat '+i+' 1','plus',s+' 증가')+'</div>').join('')
 const skills=cr.k.map((k,j)=>'<label class="drop">특기 '+(j+1)+'<select data-pick="'+j+'">'+Object.keys(effects).map(key=>'<option value="'+key+'" '+(k===key?'selected':'')+(cr.k[1-j]===key?' disabled':'')+'>'+DB.skills[key][0]+'</option>').join('')+'</select></label>'+sub(effects[k],'dim')).join('')
 sheet((editAt?'신장수':'군주')+(house.people[editAt]?' 편집':' 등록'),profile+head('능력치 배분','최대 430점')+'<div class="tabs">'+classes.map(([c],i)=>btn('class '+i,c,i===cr.class?'active':'')).join('')+'</div>'+values+'<div class="between"><b class="gold" id="points"></b>'+btn('shuffleStats',ic('dice')+'다시 배분','thin')+'</div>'+skills+head('초상 선택')+'<div class="tabs">'+['여성 40','남성 10','얼굴 조합'].map((s,i)=>btn('gender '+i,s,i===cr.gender?'active':'')).join('')+'</div>'+appearance,btn('customOK',house.people[editAt]?'수정 저장':(editAt?'신장수 등록':'군주 등록'),'primary'),'custom','tall character',keep)
 $('#newName').oninput=e=>{nameSuggested=false;create.name=e.target.value}
 $('#birth').onchange=e=>create.birth=+e.target.value
 $$('[data-stat]').forEach(s=>s.oninput=()=>{let i=+s.dataset.stat;create.v[i]=Math.min(+s.value,create.v[i]+remaining());refreshStats()})
 $$('[data-pick]').forEach(s=>s.onchange=()=>actions.setSkill(+s.dataset.pick,s.value))
 $$('select[data-part]').forEach(s=>s.onchange=()=>composeNew({...create.parts,[s.dataset.part]:+s.value}))
 refreshStats()
}
async function composeNew(parts){
 const url=await renderParts(parts)
 if(!$('#newName'))return
 if(nameSuggested&&create.gender===0)create.name=suggestOfficer(2,create.name)
 create.parts=parts;customImg=url;create.gender=2;customScreen(true)
}
actions.showFaces=()=>{const p=$('.character .inside'),tabs=$$('.character .tabs'),e=$('.character .tabs:last-of-type')||tabs[tabs.length-1];if(e)p.scrollTop+=e.getBoundingClientRect().top-p.getBoundingClientRect().top-12}
actions.random=()=>composeNew({face:rnd(16),hair:rnd(8),beard:rnd(10),hat:rnd(9)})
actions.class=i=>{create.class=+i;create.k=classes[i][2].slice();create.v=classes[i][1].slice();customScreen(true)}
actions.gender=i=>{if(+i===2)return actions.random();if(create.gender===+i)return
 if(nameSuggested&&Boolean(create.gender)!==Boolean(+i))create.name=suggestOfficer(+i,create.name)
 create.gender=+i;create.parts=null;create.photo=Array.from({length:+i?10:40},(_,j)=>(+i?480:440)+j).find(n=>!house.people.some((h,k)=>k!==editAt&&!h.parts&&h.photo===n));customScreen(true)}
actions.newPhoto=p=>{create.photo=+p;customScreen(true)}
actions.customOK=()=>{
 create.name=cleanName(create.name)
 if(!create.name){$('#newName').focus();return toast('이름을 한글, 한자, 영문 또는 숫자로 입력하세요.')}
 if(house.people.some((h,j)=>j!==editAt&&h.name===create.name))return toast('이미 명부에 있는 이름입니다.')
 if(!readyOfficer(create))return toast('생년과 능력치, 특기를 확인하세요.')
 house.people[editAt]=JSON.parse(JSON.stringify(create));draftPhotos[editAt]=create.parts?customImg:''
 keepHouse();newForce();sound(705,0,.3)
}
actions.launchForce=()=>{if(validHouse(house)&&house.people.length)confirmStart(CAND)}
actions.begin=async id=>{
 let people=+id===CAND?house.people.map(createProfile):[]
 if(+id===CAND&&!people.length)return newForce()
 if(people.length)await drawCustom(people)
 newGame(+id,diff,people[0]||null,people.slice(1),house.city,selectedScenario);chime();enterWorld(true);saveGame();coachAsk()
}
function checkNewState(s){
 const integer=(n,l,r)=>Number.isInteger(n)&&n>=l&&n<=r
 if(!integer(s.sc,0,scenarios.length-1)||s.y!==scenarios[s.sc].year||s.m!==scenarios[s.sc].month)return false
 if(s.stanceTally!=null&&(typeof s.stanceTally!=='object'||Array.isArray(s.stanceTally)||!['field','siege'].every(k=>integer(s.stanceTally[k]??0,0,99999))))return false
 if(!integer(s.capital,0,45)||!Array.isArray(s.retinue)||s.retinue.length>4||(!s.custom&&s.retinue.length))return false
 if(s.custom){
  if(!readyOfficer(s.custom))return false
  s.custom.id=CAND
  for(const [j,h] of s.retinue.entries()){
   if(!readyOfficer(h)||h.id!==CAND+1+j)return false
   h.han='';h.alias='';if(!classes.some(t=>t[0]===h.role))h.role='신장수'
  }
 }
 if(!Array.isArray(s.study)||s.study.length!==8||!s.study.every(x=>integer(x,0,5))||!integer(s.studyTurn,-1,s.turn)||!Array.isArray(s.absent)||s.absent.some(x=>!integer(x,1,440)))return false
 if(!s.hireLog||!s.loyal||typeof s.hireLog!=='object'||typeof s.loyal!=='object'||Object.values(s.loyal).some(v=>!integer(v,0,100))||Object.values(s.hireLog).some(v=>!v||!integer(v.turn,0,s.turn)||!integer(v.tries,0,999999)))return false
 if(!Array.isArray(s.monthly)||s.monthly.some(t=>typeof t!=='string'||/[<>&"']/.test(t)))return false
 if(!s.ranks||typeof s.ranks!=='object'||Array.isArray(s.ranks)||!Object.entries(s.ranks).every(([k,v])=>/^[1-9]\d{0,2}$/.test(k)&&typeof v==='string'&&Object.hasOwn(rankMap,v)))return false
 if(!s.advisor||typeof s.advisor!=='object'||Array.isArray(s.advisor)||!Object.entries(s.advisor).every(([k,v])=>sides.some(r=>r[0]===+k)&&integer(v,1,445)))return false
 if(!s.discovered||typeof s.discovered!=='object'||Array.isArray(s.discovered)||!Object.entries(s.discovered).every(([k,v])=>/^[1-9]\d{0,2}$/.test(k)&&integer(v,0,s.turn)))return false
 for(const c of s.c){
  if(!c||!integer(c.policy,0,3)||!integer(c.governor,0,445)||!c.used||typeof c.used!=='object'||Object.values(c.used).some(v=>!integer(v,0,s.turn))||!Array.isArray(c.reserve))return false
 }
 return true
}

;
let view={x:0,y:0,z:2},blockClick=0,winW=0,winH=0
const pts=new Map
const costNum=n=>n>=100000?(n/10000).toFixed(1)+'만':fmt(n)
const scoreNames={ag:'농업',com:'상업',order:'민심',wall:'성벽',dr:'훈련'}
function gauge(v,delta=0,recent=0){
 const cur=clamp(Number(v)||0,0,100),end=clamp(cur+delta,0,100),mid=Math.min(cur,end),base=Math.max(0,mid-recent)
 const part=(width,cls)=>width>0?'<i class="'+cls+'" style="width:'+width+'%"></i>':''
 return '<span class="gauge" aria-hidden="true">'+part(base,'held')+part(mid-base,'earned')+part(Math.abs(end-cur),delta<0?'loss':'pending')+'</span>'
}
function scaleKey(army=false){
 return '<div class="scaleKey"><span>현재</span><span>상승 예정</span>'+(army?'<span>감소 예정</span>':'')+'<b>100 만점</b></div>'
}
function scaleRow(name,v,d=0){
 return '<span class="scaleRow"><b>'+name+'</b>'+gauge(v,d)+'<span>'+v+(d?' → '+(v+d)+' <strong>'+signed(d)+'</strong>':'<small> / 100</small>')+'</span></span>'
}
function metric(k,v,cl=''){return '<div class="metric '+cl+'"><small>'+k+'</small><b>'+v+'</b>'+(Object.values(scoreNames).includes(k)&&Number.isFinite(v)?gauge(v):'')+'</div>'}
function resHud(){
 return '<div class="wealth">'+metric(ic('gold')+'금',costNum(S.gold),'gold')+metric(ic('rice')+'군량',costNum(S.rice),'rice')+metric(ic('scroll')+'명령',S.ap+'<small>/'+maxAP()+'</small>')+'</div>'
}
function enterWorld(center=false){
 mode='world';hide();pts.clear()
 root.innerHTML='<div class="world"><div id="hud"></div><div id="atlas"><div id="board"><div id="land" style="background-image:url('+art.map+')"></div><svg id="realm" viewBox="0 0 800 533" preserveAspectRatio="none" aria-hidden="true"></svg><svg id="roads" viewBox="0 0 800 533" preserveAspectRatio="none"></svg><div id="pins"></div></div><div id="tools">'+ib('zoom 1','plus','지도 확대')+ib('zoom -1','minus','지도 축소')+ib('focus','pin','내 도시로')+ib('mapLook','map','지도 표시 설정')+'</div><div id="mapopts">'+btn('cities',ic('city')+' 도시','glass')+btn('advice',ic('book')+' 참모','glass')+btn('log',ic('scroll')+' 기록','glass')+btn('saves',ic('safe')+' 저장','glass')+'</div><div id="coach" hidden></div><div id="notice"></div></div><div id="dock"></div></div>'
 bindMap();paintWorld(center);showPriority()
}
const bigCities=new Set(['낙양','장안','업','허창','건업','성도','양양','하비'])
const cityTier=i=>bigCities.has(wn(i))?2:city(i).o&&city(i).h.includes(city(i).o)||city(i).ag+city(i).com>=145?1:0
function paintWorld(recenter=false){
 const i=S.sel,c=city(i),w=validRaid(S.warn)?S.warn:null,own=ours(i),f=c.o
 $('#hud').innerHTML=btn('nation',face(S.me)+'<div><b>'+fullName(S.me)+'군</b><small>'+today()+'</small></div>','crest')+resHud()+ib('menu','menu','게임 메뉴')
 const stats=metric('병력',fmt(c.n))+metric('무장',c.h.length+'명')+metric('성벽',c.wall)+metric('훈련',c.dr)+metric('민심',c.order)
 const leadership=(own?generals(i):c.h)
 let nf=c.o===S.me?'아군':pact(c.o)?'휴전 '+S.pacts[c.o]+'개월':c.o?'타 세력':'공백지'
 const tabs=[['city','내정','dom'],['people','인사','people'],['shield','군사','army'],['book','기술','study'],['scroll','외교','diplo'],['war','출진','march']]
 const choices=own?tabs:[['book','정보','info'],['people','장수','officers'],['pin','본거지','focus'],['scroll','외교','diplo'],['war','공략','march']]
 $('#dock').innerHTML='<div class="town" style="--town:url('+art.town+')">'+btn('info','<div class="cityName">'+flag(f)+'<div><h2>'+wn(i)+' <em class="townTier">'+['소성','거점','대도시'][cityTier(i)]+'</em> '+ic('next')+'</h2><small>'+(f?faction(f)+' · ':'')+nf+' · '+terrain(i)+'</small></div></div>','loc')+btn('officers',leadership.length?avs(leadership,4):'수비대 주둔','unitList')+'</div><div class="dataStrip">'+stats+'</div><nav class="'+(own?'hasTech':'')+'">'+choices.map(([k,t,a],j)=>btn(a,(own?badge(j):ic(k))+t,j===choices.length-1?'sortie':'')).join('')+'</nav><div class="turn">'+btn('cycle',ic('flag')+' 영지 <b>'+mine().length+'</b> '+(mine().length>1?ic('next'):'/ '+cities.length),'quiet')+btn('month',ic('sun')+' 다음 달 '+ic('next'),'primary')+'</div>'
 $('#notice').innerHTML=w?btn('warn',ic('war')+wn(w.to)+' 침공 임박 · '+fullName(w.enemy)+'군 '+ic('next'),'threat'):btn('objectives',ic('star')+' '+goalText()+' '+ic('next'),'hint')
 $('#pins').innerHTML=S.c.map((o,j)=>{
  const t=ours(j),is=i===j,near=adj[i].includes(j)
  let major=o.o&&o.h.includes(o.o)
  const tier=cityTier(j)
  const fort='<img class="castle" src="art/fort'+tier+'.webp" alt="" draggable="false">'
  return '<button class="pin tier'+tier+' '+(t?'friendly ':'')+(major?'capital ':'')+(is?'selected ':'')+(near?'neighbor ':'')+(w&&w.to===j?'danger':'')+'" data-a="city '+j+'" aria-label="'+wn(j)+' '+faction(o.o)+'" style="--flag:'+palette(o.o)+';left:'+(cities[j][1]/8).toFixed(3)+'%;top:'+(cities[j][2]/5.33).toFixed(3)+'%">'+fort+flag(o.o)+'<span class="plate"><b>'+wn(j)+'</b><small>'+fmt(o.n)+'</small></span></button>'
 }).join('')
 paintRealm();paintRoads();paintCoach()
 if(recenter){view.z=initialZoom();centerMap(i)}
 else updateMap()
}
// Roads live in the 800×533 map coordinate space; the viewBox scales them with the board and non-scaling strokes keep line weight constant at every zoom.
function paintRoads(){
 const i=S.sel,[,x,y]=cities[i]
 $('#roads').innerHTML=adj[i].map(j=>{
   const [,u,v]=cities[j],bend=((i+j)%2?1:-1)*(i<j?1:-1)*.065
   return '<path d="M'+x+' '+y+' Q'+((x+u)/2-(v-y)*bend)+' '+((y+v)/2+(u-x)*bend)+' '+u+' '+v+'"/>'
 }).join('')
}
const initialZoom=()=>clamp($('#atlas').clientWidth/240,1.78,2.45)
function centerMap(i){const el=$('#atlas');view.x=el.clientWidth*.5-cities[i][1]*view.z;view.y=el.clientHeight*.51-cities[i][2]*view.z;updateMap()}
function updateMap(){
 if(mode!=='world')return
 const {clientWidth:w,clientHeight:h}=$('#atlas'),z=view.z
 winW=w;winH=h
 const minZ=Math.max(.95,(w-180)/800,(h-140)/533)
 if(z<minZ){view.z=minZ;return centerMap(S.sel)}
 view.x=clamp(view.x,w-800*z-90,90);view.y=clamp(view.y,h-533*z-80,80)
 const board=$('#board')
 board.style.width=(800*z)+'px';board.style.height=(533*z)+'px'
 board.style.setProperty('--scale',pinScale(z).toFixed(3));board.classList.toggle('far',z<1.45)
 shift()
}
function shift(){
 const {x,y,z}=view
 view.x=clamp(x,winW-800*z-90,90);view.y=clamp(y,winH-533*z-80,80)
 $('#board').style.transform='translate3d('+round(view.x)+'px,'+round(view.y)+'px,0)'
}
function magnify(k,x=winW/2,y=winH/2){
 const a=view.z,b=clamp(a*k,Math.max(.95,(winW-180)/800,(winH-140)/533),Math.max(3.3,winW/600))
 view.x=x+(view.x-x)*b/a;view.y=y+(view.y-y)*b/a;view.z=b;updateMap()
}
function bindMap(){
 const el=$('#atlas'),board=$('#board')
 let drag=false
 board.onpointerdown=e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});if(pts.size===1)drag=false}
 board.onpointermove=e=>{
  const p=pts.get(e.pointerId);if(!p)return
  if(!drag&&Math.hypot(p.ox-e.clientX,p.oy-e.clientY)<6)return
  if(!drag)board.setPointerCapture(e.pointerId)
  drag=true;blockClick=performance.now()+180
  const q=[...pts.values()].find(a=>a!==p)
  if(q){
    const rect=el.getBoundingClientRect()
    magnify(Math.hypot(q.x-e.clientX,q.y-e.clientY)/Math.max(1,distance(p,q)),(p.x+q.x)/2-rect.left,(p.y+q.y)/2-rect.top)
  }else{view.x+=e.clientX-p.x;view.y+=e.clientY-p.y;shift()}
  p.x=e.clientX;p.y=e.clientY
 }
 board.onpointerup=board.onpointercancel=e=>{pts.delete(e.pointerId);if(drag)blockClick=performance.now()+190}
 el.onwheel=e=>{e.preventDefault();const r=el.getBoundingClientRect();magnify(e.deltaY>0?.87:1.15,e.clientX-r.left,e.clientY-r.top)}
}
actions.zoom=n=>magnify(+n>0?1.21:.83)
actions.city=i=>{hide();S.sel=+i;S.tip=0;paintWorld();const pos=cities[S.sel],x=pos[1]*view.z+view.x,y=pos[2]*view.z+view.y;if(x<65||x>winW-64||y<70||y>winH-70)centerMap(S.sel)}
actions.focus=()=>{const a=mine();if(!a.length)return;actions.city(S.c.findIndex(c=>c.o===S.me&&c.h.includes(S.me))>=0?S.c.findIndex(c=>c.o===S.me&&c.h.includes(S.me)):a[0]);centerMap(S.sel)}
actions.learn=()=>{S.tip=0;$('#notice').innerHTML=''}
actions.warn=()=>{const w=S.warn;if(!w)return;actions.city(w.to);centerMap(w.to);sheet('침공 예고',sub(wn(w.from)+'의 '+faction(w.enemy)+'이 다음 달에 '+wn(w.to)+' 공격을 준비하고 있습니다. 징병하거나 성벽을 보수하세요. 휴전에 성공하면 공격이 취소됩니다. 방어전에서는 요격(야전) 또는 농성(성 방어)을 고를 수 있습니다.')+row(metric('적 주둔군',fmt(city(w.from).n)),metric('아군',fmt(city(w.to).n))),row(btn('army','군사 준비'),btn('talk '+w.enemy+' warn','외교 교섭'),btn('dom','성벽 보수')))}
const cityLine=(i,a='jump '+i)=>btn(a,flag(city(i).o)+'<div class="grow"><b>'+wn(i)+'</b>　'+fullName(city(i).o)+'<small>'+terrain(i)+' · 무장 '+city(i).h.length+'명 · 성벽 '+city(i).wall+'</small></div><b>'+fmt(city(i).n)+'</b>'+ic('next'),'line')
actions.jump=i=>{actions.city(i);centerMap(+i)}
actions.cities=()=>sheet('도시 일람',head('아군 영지',mine().length+'곳')+mine().map(i=>cityLine(i)).join('')+head('그 외 도시')+S.c.map((c,i)=>!ours(i)?cityLine(i):'').join(''),'','','tall')
actions.nation=()=>{
 const e=economy(),adv=advisorId(S.me),myRanks=Object.entries(S.ranks).filter(([id])=>officerLord(+id)===S.me)
 sheet('세력 현황','<div class="lordInfo">'+face(S.me,'lg')+'<div><h2>'+faction(S.me)+'</h2>'+sub('도시 '+mine().length+'곳 · 병력 '+fmt(e.soldiers)+' · '+S.wins+'승')+sub(scenarioTitle(S)+' · '+today()+' · '+diffNames[S.diff]+' · '+titleName())+'</div></div>'+head('다음 달 예상 수지')+'<table><tr><th></th><th>생산</th><th>소비</th><th>순수입</th></tr><tr><td>금</td><td>'+fmt(e.money)+'</td><td>'+fmt(e.pay)+'</td><td>'+signed(e.money-e.pay)+'</td></tr><tr><td>군량</td><td>'+fmt(e.food)+'</td><td>'+fmt(e.consume)+'</td><td>'+signed(e.food-e.consume)+'</td></tr></table>'+head('군사와 관직','녹봉 포함')+'<div class="courtSummary"><span class="chip jade">군사 '+(adv?fullName(adv)+' · 지력 '+ability(adv,2)+' 정치 '+ability(adv,3):'없음')+'</span>'+myRanks.map(([id,k])=>'<span class="chip">'+rankMap[k].name+' '+fullName(+id)+'</span>').join('')+'</div>'+sub('군사와 관직의 녹봉은 도시 소비에 포함됩니다. [인사 → 임명]에서 바꿀 수 있습니다.','dim')+head('천하 정세','병력순')+listLords().sort((a,b)=>army(b)-army(a)).map(f=>btn('jump '+lands(f)[0],flag(f)+'<b class="grow">'+faction(f)+'</b><small>도시 '+count(f)+'</small><b>'+fmt(army(f))+'</b>'+ic('next'),'line')).join(''))
}
actions.log=()=>sheet('군정 기록',S.log.map(([d,m])=>'<p class="entry"><small>'+d+'</small>'+m+'</p>').join(''))
actions.info=()=>{
 const c=city(S.sel),i=S.sel
 sheet(wn(i)+' 정보','<div class="scenery" style="background-image:url('+art.town+')"></div>'+head(faction(c.o),terrain(i)) +row(metric('병력',fmt(c.n)),metric('무장',c.h.length),metric('재야',c.free.length))+'<div class="scorePanel">'+Object.entries(scoreNames).map(([k,n])=>scaleRow(n,c[k])).join('')+'</div>'+(ours(i)?head('도시 운영',policyNames[c.policy])+sub('태수 '+offName(steward(i))+' · 월 생산 금 '+fmt(forecast(i).money)+' / 군량 '+fmt(forecast(i).food)+' · 월 민심 '+signed(orderShift(i))+' · 발견된 재야 '+c.free.length+'명'):'')+head('인접 도시')+adj[i].map(j=>cityLine(j)).join(''),row(btn('officers','소속 무장'),btn('march',ours(i)?'출진':'공략','primary')))
}
actions.officers=()=>{
 const c=city(S.sel)
 sheet(wn(S.sel)+' 주둔 무장',generals(S.sel).map(id=>btn('profile '+id+' officers',cardPerson(id)+ic('next'),'line')).join('')||sub('현지 수비대가 도시를 지키고 있습니다.'),ours(S.sel)?btn('people 0','인사 탐색','primary'):'','info')
}
function showPriority(){
 if(S.result)return resultSheet()
 if(S.over)return ending()
 if(S.report)return auditMonth()
 if(S.pending)return defense()
 if(S.captives.some(x=>!x.seen))return actions.captives()
}
actions.month=()=>{
 if(S.pending||S.battle||S.over)return showPriority()
 if(S.ap&&S.turn===0||validRaid(S.warn)||S.ap&&mine().some(i=>city(i).policy))return sheet('다음 달로',sub((S.ap?'남은 명령 '+S.ap+'회는 '+(mine().some(i=>city(i).policy)?'위임한 도시에 먼저 사용합니다. ':S.autoRoam?'자동으로 탐방에 써서 금과 군량을 얻습니다. ':'다음 달로 이월되지 않습니다. '):'')+(validRaid(S.warn)?wn(S.warn.to)+'에서 방어전이 시작됩니다. 요격(야전)과 농성(성 방어) 중 대응 방식을 고르게 됩니다.':'각 세력이 움직이고 금과 군량을 정산합니다.')),row(btn('close','돌아가기'),btn('nextMonth','진행','primary')))
 actions.nextMonth()
}
actions.nextMonth=()=>monthAdvance()

;
const commandHead=()=>'<div class="commandTop">'+resHud()+'</div>'
function canPay(g=0,r=0){
 if(S.ap<=0)return '명령을 모두 썼습니다. 다음 달로 진행하세요.'
 if(g>S.gold)return '금이 '+fmt(g-S.gold)+' 부족합니다.'
 if(r>S.rice)return '군량이 '+fmt(r-S.rice)+' 부족합니다.'
 return ''
}
function pay(g=0,r=0){
 const why=canPay(g,r)
 if(why){toast(why);return false}
 S.ap--;S.gold-=g;S.rice-=r;S.tip=0;return true
}
function done(msg,back=null,stay=false){
 note(msg);saveGame();keepScroll=panel.querySelector('.inside')?.scrollTop??null;hide();paintWorld()
 if(back&&(S.ap||stay))back()
 toast(msg)
}
const operation={
 ag:['leaf','농업 개발',380,0,3,'매달 군량 생산 증가'],
 com:['gold','상업 개발',410,0,3,'매달 금 수입 증가'],
 order:['people','민심 안정',250,380,4,'생산량과 징병 여건 개선'],
 wall:['city','성벽 보수',470,0,3,'수비 중 병력 피해 감소'],
 n:['flag','징병',590,780,4,'민심 −9 · 훈련 −5'],
 dr:['sword','훈련',290,340,0,'부대 공격력 상승'],
 buy:['rice','군량 매입',450,0,3,'군량 +1,800'],
 sell:['gold','군량 매각',0,2000,3,'금 +400']
}
function civicScore(id,key){
 const base=2+ability(id,3)*.16+(key==='wall'?4:0)+(devoted(id)?2:loyalty(id)<60?-2:0)
 return round(base*(has(id,'내')&&key!=='order'?1.25:1)*(1+domOf(id))*(S.duties?.[id] ? .75 : 1))
}
function candidates(i,k){
 return city(i).h.slice().sort((a,b)=>civicScore(b,k)-civicScore(a,k)||ability(b,3)-ability(a,3))
}
function opCalc(key,i=S.sel,worker=0){
 const c=city(i),[icon,name,g,r,idx,note]=operation[key],task=dutyKeys.includes(key)
 const id=task?(worker||candidates(i,key)[0]||0):idx===3?steward(i):best(i,idx)
 if(task&&(!id||!c.h.includes(id)))return {icon,name,g,r,id:0,amt:0,why:'이 도시에 담당 장수가 필요합니다.',note}
 const v=ability(id,idx)
 let amt=key==='n'?unit(1100+v*13):key==='buy'?1800:key==='sell'?400:Math.min(100-c[key],task?civicScore(id,key):round(6+v*.09))
 if(agenda(0)&&["ag","com","wall","order"].includes(key))amt=Math.min(100-c[key],round(amt*1.25))
 let why=civil.includes(key)&&c.used[key]===S.turn?'이달 완료 · 다음 달 가능':key==='n'&&c.order<25?'민심 25 이상 필요':!amt?'최대치 도달':canPay(g,r)
 return {icon,name,g,r,id,amt,why,note,rank:rankOf(id)}
}
function opt(key){
 const {icon,name,g,r,amt,why,note,rank,id}=opCalc(key),c=city(S.sel)
 if(scoreNames[key]||key==='n'){
   const v=c[key],rec=workHistory.get(c)?.[key]
   const recent=rec?.turn===S.turn&&rec.after===v?v-rec.before:0
   const n=key==='n',max=!n&&v>=100,used=civil.includes(key)&&c.used[key]===S.turn
   const cost=max||used?'<b class="jade">'+(max?'최대':'✓ 완료')+'</b>':(g?money(g):'')+(r?rice(r):'')
   const d=why?0:amt
   let hint=why||note
   if(!why&&['ag','com','order'].includes(key)){
     const old=forecast(S.sel),next=forecast(S.sel,undefined,{...c,[key]:v+d})
     hint='월 생산 예상 · '+[key!=='ag'?'금 +'+fmt(next.money-old.money):'',key!=='com'?'군량 +'+fmt(next.food-old.food):''].filter(Boolean).join(' · ')
   }
   if(!why&&rank&&civil.includes(key))hint+=' · '+rank.name+' 보좌'
   if(!why&&key==='order')hint+=' · 월 민심 '+signed(orderShift(S.sel))
   const values=d?fmt(v)+' → <b>'+fmt(v+d)+'</b> <strong>+'+fmt(d)+'</strong>':recent?(v-recent)+' → <b>'+v+'</b> <strong>+'+recent+'</strong>':fmt(v)+(n?'명':' / 100')
   const caption='<span class="scaleTitle">'+ic(icon)+'<b>'+name+'</b><span class="scaleValue">'+values+'</span></span>'
   const tracks=n?scaleRow('민심',c.order,d?-9:0)+scaleRow('훈련',c.dr,d?-drillLoss(c.dr,5,20):0):gauge(v,d,recent)
   if(n&&!why)hint='징병 후 민심과 훈련 변화'
   const detail='<span class="scaleDetail"><span>'+(recent&&d?'<b class="jade">직전 +'+recent+'</b> · ':'')+hint+'</span><span class="scalePrice">'+cost+'</span></span>'
   return btn((dutyKeys.includes(key)?'assign ':'do ')+key,caption+tracks+detail+(!why&&dutyKeys.includes(key)?'<span class="recommend">추천 · '+offName(id)+'　정치 '+ability(id,3)+'<b>담당 선택 ›</b></span>':''),'scaleOp'+(max||used?' isDone':why?' blocked':''),!!why)
 }
 return btn('do '+key,ic(icon)+'<div class="grow"><b>'+name+'</b> <b class="jade">'+(city(S.sel)[key]!=null?fmt(city(S.sel)[key])+' → '+fmt(city(S.sel)[key]+amt):'')+'</b><small>'+(why||note+(rank&&['ag','com','order','wall'].includes(key)?' · '+rank.name+' 보좌':'')+(key==='order'?' · 월 민심 '+signed(orderShift(S.sel)):''))+'</small></div><div class="cost">'+(g?money(g):'')+(r?rice(r):'')+'</div>','line op '+(city(S.sel).used[key]===S.turn?'finished':''),!!why)
}
actions.assign=k=>{
 const i=S.sel,c=city(i)
 if(!ours(i)||!dutyKeys.includes(k))return
 const op=opCalc(k,i)
 if(op.why)return toast(op.why)
 const rows=candidates(i,k).map((id,index)=>{
   const {amt}=opCalc(k,i,id)
   const mods=['정치 '+ability(id,3),has(id,'내')&&k!=='order'?'내정 특기':'',devoted(id)?'헌신 +2':'',domOf(id)?'관직 +'+round(100*domOf(id))+'%':'',S.duties?.[id]?'겸임 −25%':''].filter(Boolean)
   return btn('work '+i+' '+k+' '+id,face(id)+'<div class="grow"><b>'+offName(id)+'</b>'+(index?'':' <em>추천</em>')+'<small>'+mods.join(' · ')+'</small>'+gauge(c[k],amt)+'</div><div class="workDelta">+'+amt+'<small>'+c[k]+' → '+(c[k]+amt)+'</small></div>','line duty')
 }).join('')
 sheet(scoreNames[k]+' 담당 선택',commandHead()+head(wn(i)+' · '+scoreNames[k]+' '+c[k], '명령 1회')+row(money(op.g),op.r?rice(op.r):'')+sub('장수를 누르면 바로 시행합니다. 정치가 높을수록 효과가 커집니다. 같은 장수에게 이달 두 번째로 맡기는 내정부터 효과가 25% 줄어듭니다.')+rows,btn('dom','내정으로 돌아가기'),'dom')
}
actions.work=(pos,k,n)=>{
 const i=+pos,id=+n
 if(i!==S.sel||!ours(i)||!dutyKeys.includes(k)||!city(i).h.includes(id))return
 const op=opCalc(k,i,id),msg=recordWork(i,k,false,id)
 if(!msg)return toast(op.why||'다시 선택하세요.')
 const lines={ag:['수로를 정비했습니다. 이제 먼 논에도 물이 닿을 겁니다.','묵은 땅을 일굴 농가에 종자와 농기구를 나누었습니다.'],com:['장터의 통행세를 손보니 상인들이 돌아오기 시작했습니다.','객상들이 머물 곳을 마련했습니다. 벌써 새 점포가 들어섰습니다.'],order:['곳간을 열어 굶주린 이들을 돌보았습니다. 마을에 웃음이 돌아옵니다.','백성들의 억울한 사정을 듣고 잘못 걷은 세금을 돌려주었습니다.'],wall:['성문을 보강하고 무너진 곳을 메웠습니다. 이제 한결 든든합니다.','성벽에 새 돌을 쌓고 망루를 손보았습니다. 경계를 늦추지 않겠습니다.']}
 note(msg);saveGame();paintWorld()
 const after=city(i)[k]
 sheet(op.name+' 보고',speech(id,lines[k][(S.turn+id)%2],wn(i)+' · 정치 '+ability(id,3))+'<div class="scorePanel">'+scaleRow(scoreNames[k],after-op.amt,op.amt)+'</div>'+sub('이달 시행 완료 · 남은 명령 '+S.ap+'회'),row(btn('close','지도 복귀'),btn('dom','내정 계속','primary')))
}
actions.do=(k,sure)=>{
 if(dutyKeys.includes(k))return actions.assign(k)
 if(k==='n'&&!sure&&!opCalc('n').why){
  const x=troopLoad(S.sel,opCalc('n').amt)
  if(x.state>1)return sheet('징병 확인',commandHead()+troopPanel(S.sel)+sub('징병하면 세력 전체 병력이 '+fmt(x.total)+'명이 되어 감당할 수 있는 '+fmt(x.all)+'명을 넘습니다. 매달 군량이 '+fmt(-x.net)+'씩 줄고, 바닥나면 병력의 10%가 흩어집니다.'),row(btn('army','그만둔다','primary'),btn('do n sure','그래도 징병')),'army')
 }
 const manager=opCalc(k).id,msg=recordWork(S.sel,k)
 if(!msg)return
 if(k==='n'||k==='dr'){
   const i=S.sel,id=manager
   note(msg);saveGame();paintWorld()
   const line=k==='dr'?(city(i).dr===100?'이제 북소리 한 번에 전군이 한 몸처럼 움직입니다.':'대열을 다시 맞췄습니다. 뒤처지던 병사들도 제자리를 찾았습니다.'):'신병을 각 부대에 배치했습니다. 훈련으로 손발을 맞출 시간을 주십시오.'
   sheet(operation[k][1]+' 보고',(id?speech(id,line,wn(i)+' · '+operation[k][1]):'')+sub(msg+' · 남은 명령 '+S.ap+'회'),row(btn('close','지도 복귀'),btn('army','군사 계속','primary')))
 }else done(msg,actions.dom,true)
}
actions.army=()=>{
 const i=S.sel,c=city(i)
 sheet(wn(i)+' 군사',commandHead()+head('병력 관리','명령 1회씩 · 반복 가능')+scaleKey(true)+troopPanel(i)+opt('n')+opt('dr')+btn('transfer',ic('change')+'<div class="grow"><b>수송 및 재배치</b><small>연결된 아군 영지에 부대와 장수 이동</small></div>'+ic('next'),'line op')+head('인접 지역 교란','명령 1회 · 금 420'+(advFx(S.me).spy?' · 군사 보좌 +'+advFx(S.me).spy+'%p':''))+(adj[i].filter(j=>!ours(j)&&city(j).o&&!pact(city(j).o)).map(j=>btn('scheme '+j,flag(city(j).o)+'<div class="grow"><b>'+wn(j)+'</b>　성벽 '+city(j).wall+'<small>성공 시 성벽 −'+Math.min(24,city(j).wall)+' · 훈련 −'+drillLoss(city(j).dr,12,18)+'</small></div><b class="jade">성공 '+spyOdds(j)+'%</b>','line')).join('')||sub('교란 가능한 세력이 없습니다.')),btn('march','출진 준비 '+ic('next'),'primary'),'','',true)
}
function spyOdds(j){
 const h=best(S.sel,2),v=best(j,2)
 return clamp(round(64+3*tech(7)+(ability(h,2)-ability(v,2))*.69+(has(h,'교')?19:0)-(has(v,'간')?18:0)+advFx(S.me).spy-advFx(city(j).o).spy*.4),27,96)
}
actions.scheme=j=>{
 j=+j;if(!pay(420))return
 let win=rnd(100)<spyOdds(j)
 if(win){let c=city(j);c.wall=Math.max(0,c.wall-24);c.dr-=drillLoss(c.dr,12,18)}
 gain(best(S.sel,2));done(wn(j)+' 교란 '+(win?'성공 · 성벽과 훈련 감소':'실패'))
}
let transport={}
actions.transfer=()=>{
 let opts=mine().filter(j=>j!==S.sel&&connected(S.sel,j))
 sheet('수송 목적지',opts.length?opts.map(j=>cityLine(j,'tomove '+j)).join(''):sub('연결된 아군 도시가 없습니다. 인접 도시를 점령하면 장수와 병력을 이동할 수 있습니다.'),'','army')
}
actions.tomove=j=>{
 const i=S.sel,avail=Math.max(0,unit(city(i).n-500))
 transport={i,j:+j,n:unit(avail/2),h:[]}
 const cap=troopLoad(+j)
 sheet(wn(i)+' → '+wn(+j),head('이동 병력','최대 '+fmt(avail))+'<input type="range" id="shipping" aria-label="수송 병력" min="0" max="'+avail+'" step="100" value="'+transport.n+'"><p class="gold" id="sum">'+fmt(transport.n)+'명</p>'+sub(wn(+j)+' 주둔 '+fmt(cap.n)+'명 · 이 도시 생산으로 감당할 병력 '+fmt(cap.own)+'명','dim')+head('이동할 장수 선택')+generals(i).map(id=>btn('take '+id,cardPerson(id)+ic('check'),'line selectable')).join(''),btn('goMove','재배치 · 명령 1회','primary'),'transfer')
 $('#shipping').oninput=e=>{$('#sum').textContent=fmt(transport.n=+e.target.value)+'명'}
}
actions.take=id=>{
 id=+id;const r=transport.h
 if(r.includes(id))r.splice(r.indexOf(id),1);else r.push(id)
 $('button[data-a="take '+id+'"]').classList.toggle('picked',r.includes(id))
}
actions.goMove=()=>{
 const {i,j,n,h}=transport
 if(!n&&!h.length)return toast('병력이나 장수를 선택하세요.')
 if(!connected(i,j)||n>Math.max(0,city(i).n-500)||!pay())return
 city(i).n-=n;city(j).n+=n
 city(i).h=city(i).h.filter(id=>!h.includes(id));if(h.includes(city(i).governor))city(i).governor=0;city(j).h.push(...h)
 done(wn(j)+'에 병력 '+fmt(n)+'명 · 장수 '+h.length+'명 도착')
}
actions.diplo=()=>{
 const f=city(S.sel).o
 if(f&&f!==S.me)return actions.talk(f,'map')
 const near=new Set(mine().flatMap(i=>adj[i].map(j=>city(j).o)))
 sheet('외교',commandHead()+head('교섭할 세력','접경 세력 우선')+listLords().filter(f=>f!==S.me).sort((a,b)=>Number(near.has(b))-Number(near.has(a))).map(f=>btn('talk '+f,face(f)+'<div class="grow"><b>'+faction(f)+'</b><small>도시 '+count(f)+'곳 · 병력 '+fmt(army(f))+'</small></div>'+(pact(f)?'<em>휴전 '+S.pacts[f]+'개월</em>':'우호 '+(S.favor[f]||0))+ic('next'),'line')).join(''))
}
const envoy=()=>mine().flatMap(i=>city(i).h).sort((a,b)=>ability(b,4)+(has(b,'외')?20:0)-ability(a,4)-(has(a,'외')?20:0))[0]||0
const dipCost=g=>round(g*(has(envoy(),'외')?.8:1))
const treatyOdds=f=>clamp(round(9+(S.favor[f]||0)+ability(envoy(),4)*.24+advFx(S.me).treaty+(S.path==='han'?20:0)),15,100)
let talkFrom=''
actions.talk=(n,from='')=>{
 const f=+n,fav=S.favor[f]||0
 talkFrom=from
 sheet(faction(f)+' 외교',commandHead()+'<div class="lordInfo">'+face(f,'lg')+'<div><h2>'+fullName(f)+'</h2>'+sub('우호 '+fav+' · '+(pact(f)?'휴전 '+S.pacts[f]+'개월':'교전 가능'))+sub('보유 도시 '+count(f)+'곳 · 병력 '+fmt(army(f)))+'</div></div>'+head('외교 사절',offName(envoy()))+(advFx(S.me).id?'<div class="adviceNote">군사 '+offName(advFx(S.me).id)+'의 보좌 · 휴전 성공률 +'+advFx(S.me).treaty+'%p · 예물 우호 +'+advFx(S.me).gift+'</div>':'')+btn('gift '+f,ic('gift')+'<div class="grow">예물 전달<small>우호 '+fav+(fav>=100?' · 최대':canPay(dipCost(460))?' · '+canPay(dipCost(460)):' → '+Math.min(100,fav+28+advFx(S.me).gift)+' (+'+Math.min(100-fav,28+advFx(S.me).gift)+') · 명령 1회')+'</small>'+gauge(fav,canPay(dipCost(460))?0:28+advFx(S.me).gift)+'</div>'+money(dipCost(460)),'line op',fav>=100||!!canPay(dipCost(460)))+btn('peace '+f,ic('scroll')+'<div class="grow">6개월 휴전<small>성공 '+treatyOdds(f)+'% · 명령 1회</small></div>'+money(dipCost(740)),'line op',pact(f))+btn('yield '+f,ic('flag')+'<div class="grow">항복 권고<small>'+(yieldWhy(f)||'성공 '+yieldOdds(f)+'% · 명령 1회 · 성공하면 모든 도시와 장수가 합류')+'</small></div>'+money(1000),'line op',!!yieldWhy(f))+sub('휴전 중엔 양측 모두 상대의 영지에 출진하거나 교란할 수 없습니다.'),'',from==='warn'?'warn':from?'':'diplo')
}
actions.gift=f=>{if(S.favor[f]>=100||!pay(dipCost(460)))return;S.favor[f]=Math.min(100,(S.favor[f]||0)+28+advFx(S.me).gift);gain(envoy());done(faction(+f)+'과 우호도 '+S.favor[f],()=>actions.talk(f,talkFrom))}
actions.peace=f=>{
 if(pact(+f)||!pay(dipCost(740)))return
 const win=rnd(100)<treatyOdds(f);gain(envoy())
 if(win){S.pacts[f]=6;if(!validRaid(S.warn))S.warn=null}
 done(faction(+f)+' 휴전 '+(win?'성공 · 6개월':'결렬'),()=>actions.talk(f,talkFrom))
}
let plan={}
actions.march=()=>{
 const i=S.sel,att=ours(i)
 const opts=adj[i].filter(j=>att?access(i,j):ours(j)&&access(j,i))
 if(!opts.length)return sheet('출진',sub(att?'인접한 공격 목표가 없습니다. 국경에 있는 아군 도시에 병력을 옮겨 보세요.':pact(city(i).o)?'휴전 기간이 끝나야 공격할 수 있습니다.':'아군 영지와 길이 연결되지 않았습니다.'),btn('cities','도시 일람'))
 if(!att&&opts.length===1)return actions.deploy(opts[0],i)
 sheet(wn(i)+(att?' 출진':' 공략'),commandHead()+head(att?'공격 목표 선택':'출발 도시 선택')+opts.map(j=>cityLine(j,'deploy '+(att?i+' '+j:j+' '+i))).join('')+sub('인접한 도시로 출진합니다. 점령하면 남은 출진 병력과 지휘관이 새 도시에 주둔합니다.'))
}
actions.deploy=(a,b)=>{
 a=+a;b=+b
 const x=city(a)
 if(x.n<1000)return toast('먼저 징병하세요. 출진하려면 병력 1,000명이 필요합니다.')
 if(!x.h.length)return toast('출진할 장수가 없습니다. 등용 또는 재배치가 필요합니다.')
 let ids=division(a,x.n),kinds={}
 if(ids.length>1&&ids.length===x.h.length)ids.pop()
 x.h.forEach(h=>kinds[h]=specialty(h))
 plan={a,b,ids,kinds,n:unit(x.n*.82),gear:0,gearSet:false}
 preparation()
}
function limits(){
 const {a,ids}=plan
 return Math.min(unit(city(a).n-500),ids.reduce((s,id)=>s+capacity(id),0))
}
function advisorHireQuote(pct,tried){
 if(tried)return '이번 달에는 이미 답을 들었습니다. 다음 달에 다시 찾아가면 마음이 조금 누그러질 것입니다.'
 if(pct>=80)return '이 인재는 주공의 뜻에 크게 기울어 있습니다. 지금 청하면 뜻을 얻을 것입니다.'
 if(pct>=60)return '가능성이 있습니다. 예물을 함께 보내면 마음이 더 열릴 것입니다.'
 if(pct>=40)return '쉽지 않은 상대입니다. 예물로 정성을 보이거나 등용에 능한 사절을 보내십시오.'
 return '지금은 뜻이 통하기 어렵습니다. 예물을 준비하고 다시 청하는 편이 좋습니다.'
}
function marchAdvice(a,b,n,ids){
 const adv=advisorId(S.me)
 if(!adv)return ''
 const y=city(b),bestGen=generals(a).sort((p,q)=>battleRating(q)-battleRating(p))[0]
 const ratio=n/Math.max(1,y.n),tips=[]
 if(ratio<.85)tips.push('적 병력이 아군보다 많습니다. 병력을 더 모으거나 교란으로 성벽과 훈련을 깎으십시오.')
 else if(ratio>1.3)tips.push('아군이 병력에서 앞섭니다. 지금 출진하면 승산이 있습니다.')
 else tips.push('병력은 팽팽합니다. 병종 상성과 전법이 승부를 가를 것입니다.')
 if(bestGen&&!ids.includes(bestGen))tips.push(fullName(bestGen)+' 장수를 선봉에 세우는 편이 좋습니다.')
 if(y.wall>=60&&!ids.some(id=>has(id,'공')))tips.push(wn(b)+'의 성벽이 '+y.wall+'입니다. 창병에게 충차를 맡기고 공성 특기를 가진 장수를 앞세우십시오.')
 return '<div class="prepTip">'+speech(adv,'주공, '+tips.slice(0,2).join(' '),'군사')+'</div>'
}
function preparation(keep=false){
 const {a,b,ids,kinds}=plan,x=city(a),y=city(b),cap=limits()
 plan.n=clamp(plan.n,500,cap)
 const pred=stancePredict(b,plan.n),advId=advisorId(S.me)||best(a,2)||0
 let html='<div class="versus theater" style="--scene:url('+groundFor(b,pred.stance)+')"><div>'+flag(x.o)+'<b>'+wn(a)+'</b><small>'+fmt(x.n)+'</small></div>'+ic('war')+'<div>'+flag(y.o)+'<b>'+wn(b)+'</b><small>'+fmt(y.n)+'</small></div></div>'+sub(terrain(b)+' · 성벽 '+y.wall+' · '+(y.h.length?division(b,y.n).map(h=>offName(h)+'('+types[specialty(h)]+')').join(', '):'수비대(창병)'))
  +'<div class="adviceNote stancePred" id="stancePred" data-stance="'+pred.stance+'"><b>군사 예측</b> '+(advId?offName(advId)+' · ':'')+'<span id="stanceText">'+pred.text+'</span> <small>(성벽 '+y.wall+' · 적 '+fmt(y.n)+' 대 아군 '+fmt(plan.n)+')</small></div>'
  +skyLine(b)+marchAdvice(a,b,plan.n,ids)+head('부대 편성 '+ids.length+' / 4','병종을 눌러 변경')+
 generals(a).map(id=>'<div class="leadrow '+(ids.includes(id)?'chosen':'')+'">'+btn('lead '+id,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+(rankOf(id)?' <em class="rankChip">'+rankOf(id).name+'</em>':'')+(wounded(id)?' <em class="rankChip hurtChip">부상</em>':'')+'<small>통 '+ability(id,0)+' · 무 '+ability(id,1)+' · <span class="allocate" id="a'+id+'">한도 '+fmt(capacity(id))+'</span>'+(gearLine(id)?' · '+gearLine(id):'')+'</small></div>','lead')+btn('troop '+id,types[kinds[id]]+ic('change'),'kind',!ids.includes(id))+'</div>').join('')+sub('창병은 기병에, 기병은 궁병에, 궁병은 창병에 강합니다. 선택한 장수가 점령지에 남습니다.')+gearPanel(pred,y.wall)
 let foot='<div class="rangeTitle"><span>출진 병력 <b id="force">'+fmt(plan.n)+'</b></span><small id="reserv"></small></div><input id="forceBar" type="range" aria-label="출진 병력" min="'+Math.min(cap,500)+'" max="'+cap+'" step="100" value="'+plan.n+'"><div class="rangeTitle"><small id="marchCost"></small><small>명령 1회</small></div>'+btn('fight',ic('war')+' 출진','primary')
 sheet(wn(b)+' 공략',html,foot,'march','tall',keep)
 const update=()=>{
 const amounts=splitArmy(plan.n,ids,true);ids.forEach((id,j)=>{$('#a'+id).textContent=fmt(amounts[j])+'명'})
 $('#force').textContent=fmt(plan.n);$('#reserv').textContent='잔류 '+fmt(x.n-plan.n)+' · '+(x.h.length===ids.length?'무장 없음':'무장 '+(x.h.length-ids.length)+'명')
 $('#reserv').classList.toggle('unmanned',x.h.length===ids.length)
 $('#marchCost').textContent='군량 '+fmt(expense(plan.n,ids))+' / '+fmt(S.rice)+(plan.gear?' · 농성 시 금 '+gearCost[plan.gear]:'')
 const pr=stancePredict(plan.b,plan.n),el=$('#stancePred');if(el){if(el.dataset.stance!==pr.stance)$('.theater').style.setProperty('--scene','url('+groundFor(plan.b,pr.stance)+')');el.dataset.stance=pr.stance;$('#stanceText').textContent=pr.text}
 let b=$('[data-a=fight]'),why=!ids.length?'출진할 장수를 선택하세요':canPay(gearCost[plan.gear||0],expense(plan.n,ids))
 b.disabled=!!why;b.innerHTML=why||ic('war')+' 출진'
 }
 $('#forceBar').oninput=e=>{plan.n=+e.target.value;update()}
 update()
}
actions.lead=n=>{
 const h=+n,a=plan.ids
 if(a.includes(h))a.splice(a.indexOf(h),1)
 else if(a.length>=4)return toast('최대 네 부대까지 편성할 수 있습니다.')
 else {a.push(h);plan.n=Math.min(limits(),unit(city(plan.a).n*.82))}
 preparation(true)
}
actions.troop=n=>{plan.kinds[n]=(plan.kinds[n]+1)%3;preparation(true)}
actions.fight=()=>{
 const {a,b,ids,n,kinds}=plan
 if(S.battle||!ours(a)||!access(a,b)||!ids.length||!n||n>limits()||canPay(gearCost[plan.gear||0],expense(n,ids)))return
 S.tip=0;const enemy=city(b).o;if(enemy)S.favor[enemy]=Math.max(0,(S.favor[enemy]||0)-20)
 const st=aiDefenseStance(b,n)
 if(!S.stanceTally||typeof S.stanceTally!=='object')S.stanceTally={field:0,siege:0}
 S.stanceTally[st]=(S.stanceTally[st]||0)+1
 createBattle(a,b,n,ids,ids.map(h=>kinds[h]),false,st,plan.gear||0);saveGame();fieldScreen()
}
function defense(){
 const w=S.pending,x=city(w.from),y=city(w.to),n=unit(x.n*.79)
 const adv=defenseAdvice(w),rec=adv.stance
 const advId=advisorId(S.me)||best(w.to,2)||S.me
 const ratio=y.n/Math.max(1,n)
 const forecast=st=>{
  const hasW=y.h.some(h=>has(h,'방')),hasSt=y.h.some(h=>has(h,'돌')||has(h,'기'))
  const mult=st==='siege'?1+(y.wall/100)*.55+(tech(5)*.03)+(hasW?.1:0):1+(hasW?.03:0)+(hasSt?.09:0)
  const r=ratio*mult
  return r>=1.3?['유리','jade']:r>=.95?['팽팽','']:r>=.7?['불리','red']:['매우 불리','red']
 }
 const card=(st,title,icon,pros,cons)=>{
  const [fl,cl]=forecast(st),on=rec===st
  return '<div class="stanceCard '+st+(on?' rec':'')+'"><div class="scHead theater" style="--scene:url('+groundFor(w.to,st)+')"><span class="scIc">'+ic(icon)+'</span><div class="grow"><b>'+title+'</b><small>'+(st==='siege'?'성 안에서 굳게 지킵니다':'성 밖으로 나가 맞서 싸웁니다')+'</small></div>'+(on?'<em class="recBadge">군사 추천</em>':'')+'<em class="chip '+cl+'">예상 '+fl+'</em></div><ul class="scPros">'+pros.map(t=>'<li>'+t+'</li>').join('')+'</ul><ul class="scCons">'+cons.map(t=>'<li>'+t+'</li>').join('')+'</ul>'+btn('defend '+st,ic('war')+title+'로 지휘',on?'primary':'outline')+'</div>'
 }
 const html='<div class="lordInfo">'+face(w.enemy,'lg')+'<div><h2>'+faction(w.enemy)+' 침공</h2>'+sub(wn(w.from)+'에서 '+fmt(n)+'명이 진군 중입니다.')+'</div></div>'
 +'<div class="scores4">'+metric('아군 병력',fmt(y.n))+metric('적군 병력',fmt(n))+metric('성벽',y.wall)+metric('예상 유불리',ratio>=1.15?'우세':ratio>=.85?'팽팽':'열세',ratio>=1.15?'jade':ratio>=.85?'':'red')+'</div>'
 +speech(advId,adv.line,advisorId(S.me)?'군사':'참모')
 +skyLine(w.to)+head('대응 방식 선택','요격 · 농성 — 성벽 '+y.wall+' · 수비 부대 '+division(w.to,y.n).map(h=>offName(h)).join(', '))
 +card('field','요격 (야전)','flag',['지형을 이용하고 우회해 적의 측면과 배후를 칠 수 있습니다.','돌격·매복·기병 전법이 강해지고 역습으로 적의 기세를 꺾습니다.'],['성벽 보호를 전혀 받지 못합니다. 정면 힘싸움입니다.'])
 +card('siege','농성 (성 방어)','shield',['성문이 버티는 동안 받는 피해가 크게 줄고 측면을 내주지 않습니다.','성루의 화살이 다가오는 적을 쏩니다. 기회를 보아 출격할 수 있습니다.'],['적의 충차가 성문을 빠르게 부숩니다.','성문이 뚫리면 방어 보너스가 사라지고 사기가 떨어집니다.'])
 +sub('90초간 버티거나 적군을 전멸시키면 방어에 성공합니다. 결과만 보기는 군사 추천('+(rec==='siege'?'농성':'요격')+') 태세로 즉시 판정합니다.','dim')
 sheet(wn(w.to)+' 방어전',html,btn('defend fast','결과만 보기 · '+(rec==='siege'?'농성':'요격')+' 추천'),'lock','tall')
}
actions.defend=(a,b)=>{
 if(!S.pending)return
 const w=S.pending,n=unit(city(w.from).n*.79)
 const quick=a==='fast'||b==='fast'
 const rec=defenseAdvice(w).stance
 const stance=(a==='field'||a==='siege')?a:(b==='field'||b==='siege')?b:rec
 createBattle(w.from,w.to,n,division(w.from,n),[],true,stance)
 if(quick){while(!S.battle.over)stepBattle(S.battle,.05);settle(S.battle);saveGame();enterWorld(true)}
 else {saveGame();fieldScreen()}
}

;
let redraw=true,fieldNode,ctx,chosen,paused=false,frameID,lastPaint=0,lastSave=0,noticeLeft=0,labels=[],lastTick=0,artCache={},timerHint
const activeB=()=>S?.battle
const allyUnits=B=>B.u.filter(u=>!u.t)
const color=t=>t?'#ff7c5c':'#66f3dc'
const timerText=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
const squadTitle=u=>offName(u.h)
const groundFor=(i,stance)=>'art/'+(stance==='siege'?'citadel':({'평지':'plain','강변':'river','산지':'pass','숲':'forest'}[terrain(i)]||'plain'))+'.webp'
function fieldScreen(resume=false){
 mode='battle';hide();cancelAnimationFrame(frameID)
 const B=S.battle
 for(const u of B.u){
   u.x=clamp(u.x,...battlefieldBounds(B))
   if(u.spot)u.spot.x=clamp(u.spot.x,...battlefieldBounds(B))
 }
 chosen=allyUnits(B).find(living)?.id??null;paused=resume;lastSave=0;labels=[];noticeLeft=0
 const name=wn(B.b)+(B.def?' 방어전':' 공략전')
 const stTag=B.stance==='siege'?'농성전·성채':'요격전·'+terrain(B.b)
 const sky=B.wx&&B.wx!=='clear'?' · '+weatherName[B.wx]+' · '+weatherNote[B.wx]:''
 root.innerHTML='<div class="battle" style="--ground:url('+groundFor(B.b,B.stance)+')\"><div class="wargame"><div class="warHead">'+ib('quitBattle','back','전장 이탈')+'<b>'+name+'</b><em class="stanceBadge '+B.stance+'">'+stTag+'</em>'+btn('pause',ic('pause'),'ib',false,'일시 정지 또는 재개')+btn('speed',B.rate+'×','rate')+'</div><div class="scores"><div><small>아군</small><b id="green"></b></div><div class="clock"><b id="timer"></b></div><div><b id="red"></b><small>적군</small></div></div><div id="combat"><canvas id="plain" aria-label="부대를 선택하고 이동할 지점이나 공격할 적을 누르세요"></canvas>'+(B.stance==='siege'?'<div id="wallBar" class="wallBar"><span>성문 <b>'+B.wall0+'</b></span><div class="wbTrack"><i id="wallFill"></i></div><b id="wallPct">100%</b></div>':'')+'<div id="warLog" class="warLog"></div><div id="warMsg" role="status" aria-live="polite"></div><div id="halt" hidden>일시 정지 · 명령 가능</div></div><div id="controls"><div class="warHelp">'+btn('autoTac','전법 자동','togg')+'<small id="intent"></small></div><div id="squads">'+allyUnits(B).map(u=>btn('selectUnit '+u.id,face(u.h)+'<span><b>'+squadTitle(u)+'</b><small></small></span><u></u><i></i>','squad u'+u.id)).join('')+'</div><div id="commands">'+btn('cmd auto',ic('war')+'자동')+btn('cmd hold',ic('shield')+'고수')+btn('flank',ic('change')+'우회')+btn('skill',ic('star')+'전법')+btn('tactic',ic('target')+'<span id="tacticLbl">'+tacticName(B)+'</span>')+btn('duel',ic('sword')+'일기토')+btn('finishFast',ic('sun')+'즉시 결착')+btn('unitOut',ic('flag')+'퇴각')+'</div></div></div></div>'
 fieldNode=$('#plain');ctx=fieldNode.getContext('2d')
 fieldNode.width=1000;fieldNode.height=1250
 fieldNode.onclick=fieldTap
 chime();refreshField();banner(resume?'이어하기 · 재생을 눌러 전투 재개':(B.stance==='siege'?B.def?'농성전 · 성문이 뚫리기 전에 적을 꺾으십시오':'공성전 · 창병으로 성문을 부수십시오':'요격전 · '+terrain(B.b)+'에서 맞서 싸우십시오')+(resume?'':sky),4600)
 lastTick=performance.now();frameID=requestAnimationFrame(tick)
 if(!resume)coachBattle(B)
}
function tacticName(B){
 if(!B)return '전술'
 if(B.stance==='field'&&B.def)return '역습 돌격'
 if(B.stance==='siege'&&B.def&&B.wallHp>0)return '성문 출격'
 if(party(B,0).some(u=>u.k===2))return '일제 사격'
 return '전군 돌격'
}
function banner(txt,ms=2050){
 const n=$('#warMsg');if(!n)return
 n.textContent=txt;n.hidden=false;clearTimeout(timerHint);timerHint=setTimeout(()=>n.hidden=true,ms)
}
function refreshField(){
 redraw=true
 const B=activeB()
 if(!B||mode!=='battle')return
 $('#green').textContent=fmt(strength(B,0));$('#red').textContent=fmt(strength(B,1))
 $('#timer').textContent=timerText(Math.max(0,Math.ceil(90-B.time)))
 $('#halt').hidden=!paused
 $('[data-a=pause]').innerHTML=ic(paused?'play':'pause');$('[data-a=pause]').setAttribute('aria-pressed',paused)
 $('[data-a=speed]').textContent=B.rate+'×'
 const auto=$('[data-a=autoTac]');auto.textContent=B.autoSkill===false?'전법 수동':'전법 자동'
 auto.classList.toggle('active',B.autoSkill!==false);auto.setAttribute('aria-pressed',B.autoSkill!==false)
 for(const u of allyUnits(B)){
  const el=$('.u'+u.id);el.disabled=!living(u)
  el.classList.toggle('chosen',u.id===chosen)
  el.querySelector('small').textContent=u.rt?'사기 붕괴':u.out?'퇴각':u.n?fmt(u.n):'패주'
  el.querySelector('u').style.width=(living(u)?u.mor:0)+'%';el.classList.toggle('shaken',living(u)&&u.mor<35)
  el.querySelector('i').style.width=clamp(u.n/u.n0*100,0,100)+'%'
 }
 const wb=$('#wallBar')
 if(wb&&typeof B.wallHp==='number'){
  const pct=B.wallHp<=0?0:clamp(B.wallHp/Math.max(1,B.wallMax)*100,0,100)
  const fill=$('#wallFill');if(fill){fill.style.width=pct.toFixed(1)+'%';fill.className=pct<=25?'low':pct<=50?'mid':''}
  $('#wallPct').textContent=B.wallHp<=0?'붕괴':Math.round(pct)+'%'
  wb.classList.toggle('low',pct<=25);wb.classList.toggle('hit',B.time-(B.wallFlashAt??-9)<.3);wb.classList.toggle('gone',B.wallHp<=0)
 }
 const wl=$('#warLog');if(wl)wl.innerHTML=(B.bl||[]).slice(0,4).map((t,i)=>'<div'+(i===0?' class="new"':'')+'>'+t+'</div>').join('')
 const tb=$('[data-a=tactic]')
 if(tb){const cd=Math.max(0,Math.ceil((B.callAt||0)-B.time));const lbl=$('#tacticLbl');if(lbl)lbl.textContent=tacticName(B)+(cd?' '+cd:'')
  tb.classList.toggle('ready',cd<=0);tb.setAttribute('aria-pressed',cd<=0)}
 const u=B.u[chosen]
 if(!u)return
 const status={auto:'자동',hold:'위치 고수',move:'이동 중',focus:(B.u[u.mark]?squadTitle(B.u[u.mark]):'적')+' 집중 공격',flank:(B.u[u.mark]?squadTitle(B.u[u.mark]):'적')+' 우회'}[u.order]
 const zone=zoneAt(B,u)
 $('#intent').textContent=squadTitle(u)+' · '+types[u.k]+(u.eng?' · '+gearName[u.eng]:'')+' · 사기 '+Math.round(u.mor)+(zone?' · '+zoneName[zone]+(zone==='wood'&&u.amb>3?' 매복':''):'')+' · '+status
 for(const cmd of ['auto','hold']){const el=$('[data-a="cmd '+cmd+'"]');el.classList.toggle('active',u.order===cmd);el.setAttribute('aria-pressed',u.order===cmd)}
 {const el=$('[data-a=flank]');el.classList.toggle('active',u.order==='flank');el.setAttribute('aria-pressed',u.order==='flank');const du=$('[data-a=duel]'),can=B.duels<2&&!!duelFoe(B,u);du.classList.toggle('ready',can);du.setAttribute('aria-pressed',can)}
 let b=$('[data-a=skill]')
 b.classList.toggle('ready',u.charge>=100);b.setAttribute('aria-pressed',!!u.using);b.innerHTML=ic('star')+(u.using?'대기':u.charge>=100?tacName(u):'전법 '+Math.floor(u.charge)+'%')
}
function fieldTap(e){
 const B=S.battle,r=fieldNode.getBoundingClientRect(),p={x:1000*(e.clientX-r.x)/r.width,y:1250*(e.clientY-r.y)/r.height}
 const label=labels.find(v=>Math.abs(v.x-p.x)<90&&Math.abs(v.y-p.y)<39)
 const unit=label?.u||B.u.filter(living).sort((a,b)=>distance(a,p)-distance(b,p)).find(u=>distance(u,p)<76)
 const who=B.u[chosen]
 if(unit&&!unit.t)return actions.selectUnit(unit.id)
 if(!who||!living(who))return
 if(unit){orderUnit(who,'focus',unit);banner(squadTitle(who)+' → '+squadTitle(unit)+' 집중 공격')}
 else{p.x=clamp(p.x,...battlefieldBounds(B));p.y=clamp(p.y,112,1168);orderUnit(who,'move',p);banner(squadTitle(who)+' · 지정 위치로 이동')}
 sound(622);refreshField()
}
actions.selectUnit=i=>{chosen=+i;refreshField();banner('빈 땅은 이동 · 적 부대는 집중 공격')}
actions.cmd=cmd=>{const u=S.battle.u[chosen];if(!u)return;orderUnit(u,cmd);banner(squadTitle(u)+(cmd==='hold'?' · 제자리에서 교전':' · 자동 전투'));refreshField()}
actions.skill=()=>{
 const u=S.battle.u[chosen]
 if(!u)return
 if(u.charge<100)return banner(tacName(u)+' 충전 중 · '+Math.floor(u.charge)+'%')
 u.using=true;banner(tacName(u)+' 준비 · 적이 사정권에 들면 발동');refreshField()
}
actions.autoTac=()=>{let B=S.battle;B.autoSkill=B.autoSkill===false;banner(B.autoSkill?'전법을 자동으로 사용합니다':'충전 후 전법을 눌러 사용하세요');refreshField()}
actions.pause=()=>{paused=!paused;refreshField()}
actions.speed=()=>{let B=S.battle;B.rate=B.rate===1?2:1;refreshField()}
actions.tactic=()=>{
 const B=S.battle;if(!B||B.over)return
 if(B.callAt&&B.time<B.callAt)return banner('전술 재사용까지 '+Math.ceil(B.callAt-B.time)+'초')
 const mine=party(B,0);if(!mine.length)return
 let txt=''
 if(B.stance==='field'&&B.def){
  mine.forEach(u=>{u.buff=7;u.mor=Math.min(100,u.mor+8);u.charge=Math.min(100,u.charge+45)})
  party(B,1).forEach(u=>{u.charge=Math.max(0,u.charge-30)})
  txt='역습 돌격! 아군 사기 상승 · 적 전법 충전 지연'
 }else if(B.stance==='siege'&&B.def&&B.wallHp>0){
  B.sally=B.time+11;mine.forEach(u=>{if(u.k!==2){u.buff=6;if(u.order==='hold')u.order='auto'}})
  txt='성문 출격! 11초 동안 성 밖에서 싸운 뒤 돌아옵니다'
 }else if(mine.some(u=>u.k===2)){
  const archs=mine.filter(u=>u.k===2);let n=0
  for(const a of archs){a.charge=Math.min(100,a.charge+50)
   const v=party(B,1).filter(living).sort((p,q)=>distance(a,p)-distance(a,q))[0]
   if(v){hit(B,a,v,(95+Math.sqrt(a.n)*5+ability(a.h,2)*1.1)*a.pow*1.2,true);fx(B,a,'blast','',v);n++}
  }
  txt='일제 사격! 궁병 '+archs.length+'부대 일제 발사'
 }else{
  mine.forEach(u=>{u.buff=6;u.mor=Math.min(100,u.mor+8);u.charge=Math.min(100,u.charge+35)})
  txt='전군 돌격! 아군 사기 상승'
 }
 B.callAt=B.time+16
 shout(B,txt);banner(txt,1700);sound(370,0,.2,.05,'triangle');refreshField()
}
actions.unitOut=()=>{
 const u=S.battle.u[chosen];if(!u)return
 if(party(S.battle,0).length===1)return actions.quitBattle()
 sheet('부대 퇴각',sub(squadTitle(u)+' 부대만 전장에서 이탈합니다. 이 전투에는 다시 합류할 수 없습니다.'),row(btn('close','취소'),btn('returnUnit','부대 퇴각','dangerBtn')))
}
actions.returnUnit=()=>{
 const B=S.battle,u=B.u[chosen];orderUnit(u,'out')
 chosen=party(B,0)[0]?.id??null;hide();refreshField()
}
actions.quitBattle=()=>sheet('전투 지휘',sub('즉시 결착은 남은 전투를 자동으로 끝까지 진행해 결과를 냅니다. 총퇴각 시 패배합니다. '+(S.battle.def?'이 도시는 적에게 넘어갑니다.':'생존자는 출발 도시로 복귀합니다.')),row(btn('close','전장으로','primary'),btn('finishFast','즉시 결착'),btn('retreatAll','총퇴각','dangerBtn')))
actions.finishFast=()=>{let B=S.battle;while(!B.over)stepBattle(B,.05);endField(B)}
actions.retreatAll=()=>{S.battle.over='retreat';endField(S.battle)}
function endField(B){
 cancelAnimationFrame(frameID);let r=settle(B);chime(r.win);saveGame();enterWorld(true)
}
function resultSheet(){
 const r=S.result
 const report=(txt,total,back)=>'<tr><th>'+txt+'</th><td>'+fmt(total)+'</td><td>'+fmt(total-back)+'</td><td>'+fmt(back)+'</td></tr>'
 const stSiege=r.stance==='siege',stName=stSiege?'농성 (성 방어)':'요격 (야전)'
 const wd=Math.max(0,(r.wall0||0)-(r.wall1||0))
 const chips='<div class="resultChips"><span class="chip '+(stSiege?'':'jade')+'">전투 형태 · '+stName+'</span>'
  +(stSiege?'<span class="chip">성벽 '+(r.wall0||0)+' → '+(r.wall1||0)+(wd>0?' (−'+wd+')':' · 피해 없음')+'</span>'+(r.collapsed?'<span class="chip red">성문 돌파</span>':'<span class="chip jade">성벽 잔존 '+Math.round(100*(r.wall1||0)/Math.max(1,r.wall0||1))+'%</span>')+'<span class="chip jade">방어 보너스 체감 −'+(r.mit||0)+'%</span>':'<span class="chip">성벽 피해 없음</span><span class="chip jade">역습 피해 '+fmt(r.counter||0)+'</span>')+(r.rout?'<span class="chip jade">적 사기 붕괴 '+fmt(r.rout)+'부대</span>':'')+(r.lost?'<span class="chip red">아군 사기 붕괴 '+fmt(r.lost)+'부대</span>':'')+(r.flanks?'<span class="chip jade">측면·배후 공격 '+fmt(r.flanks)+'회</span>':'')+(r.loot||[]).filter(k=>treasures[k]).map(k=>'<span class="chip gemChip">보물 '+treasures[k].name+'</span>').join('')+'</div>'
 sheet('전황 보고','<div class="result '+(r.win?'good':'bad')+'" style="background-image:linear-gradient(0deg,#0b171bd9,#08171f63),url('+art.town+')"><div>'+(r.win?'승리':'패배')+'</div><h2>'+r.headline+'</h2></div>'+chips+head('병력 집계','교전 '+r.sec+'초 · 부상병 회복 반영')+'<table><tr><th></th><th>참전</th><th>손실</th><th>생환</th></tr>'+report('아군',r.a,r.own)+report('적군',r.b,r.enemy)+'</table>'+sub(r.detail)+(r.withdrawn?sub('퇴각한 '+fmt(r.withdrawn)+'명은 출발지로 복귀했습니다.'):'')+(r.win&&!r.def?sub('점령 보상　금 +350 · 군량 +600','gold'):'')+(stSiege&&r.wall1<r.wall0?sub('성벽 피해 '+wd+' · 농성 중 적의 공성으로 성벽이 깎였습니다.','dim'):'')+avs(r.stars),btn('afterBattle','확인','primary'),'lock')
}
actions.afterBattle=()=>{delete S.result;saveGame();hide();showPriority()}
function tick(now){
 const B=activeB()
 if(mode!=='battle'||!B)return
 let dt=Math.max(0,Math.min(.85,(now-lastTick)*.001));lastTick=now
 if(!paused&&veil.hidden&&!document.hidden){
   let rem=dt*B.rate
   const length=B.ev.filter(e=>e.kind==='tactic').length
   while(rem>0&&!B.over){const d=Math.min(.05,rem);stepBattle(B,d);rem-=d}
   if(B.over)return endField(B)
   foeChallenge(B)
   if(B.ev.filter(e=>e.kind==='tactic').length>length)sound(205,0,.25,.06,'triangle')
   if(!living(B.u[chosen]))chosen=party(B,0)[0].id
   if(now-lastSave>3500){lastSave=now;saveIfCurrent()}
 }
 if(!paused&&veil.hidden&&!document.hidden&&now-lastPaint>110){lastPaint=now;refreshField()}
 if((!paused&&veil.hidden&&!document.hidden)||redraw){drawField(B);redraw=false}
 frameID=requestAnimationFrame(tick)
}
function soldier(t,k,frame){
 const key=t*10+k*2+frame
 if(artCache[key])return artCache[key]
 const ca=document.createElement('canvas');ca.width=60;ca.height=70;const c=ca.getContext('2d')
 c.translate(30,43);c.lineJoin='round';c.lineCap='round'
 const base=t?'#9e3026':'#09666e',high=t?'#ff9161':'#64efeb'
 const line=(a,b,x,y,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()}
 const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 oval(0,8,k===1?19:12,k===1?7:5,'#261c1799')
 if(k===1){
  for(const a of [-1,1])line(a*7,-3,a*7+(frame?2:-2),11,'#271a15',4)
  oval(0,-5,11,17,'#532f21');oval(0,-8,9,16,'#a67043');oval(0,t?7:-18,6,11,'#493024');line(0,-5,0,16*(t?-1:1),'#1e211f',4)
  c.translate(0,-9)
 }else for(let a of [-1,1])line(a*3,-3,a*(frame?6:4),a*(frame?2:-2)+6,'#171b1c',5)
 if(k!==2){
  line(9,6,16,-32,'#2c241c',3);line(15,-28,17,-36,'#e2e9d9',3)
  line(12,-23,19,-27,base,4)
 }else{c.beginPath();c.arc(4,-11,12,-1.26,1.3);c.strokeStyle='#eaca84';c.lineWidth=3;c.stroke();line(7,-22,7,1,'#ddd5af',1)}
 oval(0,-7,10,11,'#1f2125');oval(0,-6,8,9,base)
 line(-7,-10,6,-10,high,3);line(-4,-2,4,-2,'#d0a562',2)
 if(!k){oval(-7,-4,7,9,'#352f28');oval(-7,-4,5,7,'#ad8c55');oval(-7,-4,3,5,base)}
 oval(0,-16,7,7,'#1c2229');oval(0,-18,6,5,'#858575')
 if(t)line(-3,-14,3,-14,'#e8b779',3)
 line(-6,-16,5,-16,'#e8cc8a',1.6);line(0,-21,-4,-25,high,3)
 return artCache[key]=ca
}
function pathLine(a,b,col,w,dash=false){
 ctx.save();ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=w;if(dash)ctx.setLineDash([14,12]);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore()
}
function ring(x,y,r,c,l,fill=false){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
 if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.lineWidth=l;ctx.strokeStyle=c;ctx.stroke()}
}
function textAt(s,x,y,size,c,anchor='center'){
 ctx.font='bold '+size+'px Han,"Noto Serif CJK KR",serif';ctx.textAlign=anchor;ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle='#142021d9';ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)
}
// The battlefield painting stays on the layer behind the transparent canvas.
function drawTerrain(B){
 if(B.stance!=='siege')return drawZones(B)
 const pct=clamp(B.wallHp/Math.max(1,B.wallMax),0,1),age=B.time-(B.wallFlashAt??-8)
 ctx.save()
 if(pct<.75){
   // Embers and smoke intensify as the rampart fails.
   for(let i=0;i<(pct===0?7:pct<.4?4:2);i++){
     const x=[215,805,365,645,470,530,500][i],y=330+10*Math.sin(i*12)
     const fire=ctx.createRadialGradient(x,y,0,x,y,46)
     fire.addColorStop(0,'rgba(255,193,69,.87)');fire.addColorStop(.35,'rgba(236,77,14,.6)');fire.addColorStop(1,'rgba(160,57,3,0)')
     ctx.fillStyle=fire;ctx.globalAlpha=.78+.19*Math.sin(B.time*12+i);ctx.fillRect(x-46,y-46,92,92)
     for(let j=0;j<5;j++){
       const f=(B.time*.42+j*.2+i*.39)%1,r=13+f*42,px=x+42*f+Math.sin(i+j)*9,py=y-18-133*f
       const haze=ctx.createRadialGradient(px,py,0,px,py,r)
       haze.addColorStop(0,'#1e1b18');haze.addColorStop(1,'rgba(45,40,38,0)')
       ctx.fillStyle=haze;ctx.globalAlpha=.68*(1-f);ctx.fillRect(px-r,py-r,r*2,r*2)
     }
   }
 }
 if(age>=0&&age<.35){
   const glow=ctx.createRadialGradient(500,328,3,500,328,170)
   glow.addColorStop(0,'#ffebaa');glow.addColorStop(1,'rgba(255,105,30,0)')
   ctx.globalAlpha=.75*(1-age/.35);ctx.fillStyle=glow;ctx.fillRect(330,158,340,340)
 }
 ctx.restore()
}
function drawField(B){
 ctx.clearRect(0,0,1000,1250);labels=[]
 drawTerrain(B)
 const own=party(B,0),units=B.u.filter(u=>living(u)&&!(u.t&&own.length&&own.every(o=>veiled(B,u,o)))).sort((a,b)=>a.y-b.y),sel=B.u[chosen],time=B.time
 if(sel){
  const tar=sel.spot||B.u[sel.mark]||B.u[sel.focus]
  if(sel.k===2)ring(sel.x,sel.y,sel.range,'#a0ffdf69',3)
  ring(sel.x,sel.y,86,'#59ffdb40',0,true);ring(sel.x,sel.y,85+Math.sin(time*6)*4,'#89ffdf',4)
  if(tar){pathLine(sel,tar,'#ffe296c9',4,true);ring(tar.x,tar.y,sel.spot?22:70,'#ffe59f',4)}
 }
 for(const u of units){
  const t=u.t,col=color(t),frame=Math.floor(time*(u.walking?8:3))
  if(u.buff>0)ring(u.x,u.y,78,'#ffdb72',4)
  if(u.stun>0)ring(u.x,u.y,68,'#b998fc',6)
  ctx.save();ctx.translate(u.x,u.y)
  const aim=u.spot||B.u[u.focus],sg=t?1:-1
  const angle=aim?Math.atan2(-(aim.x-u.x)*sg,(aim.y-u.y)*sg):0,cosa=Math.cos(angle),sina=Math.sin(angle)
  const n=clamp(Math.ceil(24*u.n/Math.max(u.n0,1)),4,24)
  for(let j=0;j<n;j++){
   const colIndex=[0,1,-1,2,-2,3][j%6],ry=Math.floor(j/6)
   const x=colIndex*24-12+Math.sin(j*7)*3,y=(ry-1.5)*27+(u.walking?Math.sin(time*17+j*3)*3:0)
   ctx.drawImage(soldier(t,u.k,(frame+j)%2),round(x*cosa-y*sina)-25,round(x*sina+y*cosa)-35,50,58)
  }
  ctx.restore()
  drawFacing(u);drawGear(u)
  if(zoneAt(B,u)==='wood'&&u.amb>3)ring(u.x,u.y,72,'#a8f08a',4)
  const mark={x:u.x-50,y:u.y-10}
  pathLine(mark,{x:mark.x,y:mark.y-87},'#211814',6)
  ctx.fillStyle=t?'#b33025':'#007c7b';ctx.strokeStyle='#f7d18b';ctx.lineWidth=2
  ctx.beginPath();ctx.moveTo(mark.x,mark.y-86);ctx.lineTo(mark.x+45,mark.y-83+4*Math.sin(time*7));ctx.lineTo(mark.x+39,mark.y-42);ctx.lineTo(mark.x,mark.y-45);ctx.closePath();ctx.fill();ctx.stroke()
  textAt(types[u.k][0],mark.x+21,mark.y-64,26,'#fff4d9')
 }
 for(const u of units){
  const x=clamp(u.x,94,906),sign=u.t?-1:1
  let y=clamp(u.y+sign*108,46,1204)
  let tries=0
  while(labels.some(o=>Math.abs(x-o.x)<181&&Math.abs(y-o.y)<78)&&tries<9){tries++;y+=sign*81;if(y<43||y>1207)y=u.y-sign*116}
  labels.push({x,y,u})
  pathLine(u,{x,y},color(u.t)+'b0',2)
  ctx.fillStyle=u.t?'#471e19f0':'#092c33f2';ctx.strokeStyle=u===sel?'#ffe598':color(u.t);ctx.lineWidth=u===sel?5:2.5
  ctx.beginPath();ctx.roundRect(x-87,y-34,174,68,9);ctx.fill();ctx.stroke()
  ctx.fillStyle='#111b1b';ctx.fillRect(x-80,y+22,160,6);ctx.fillStyle=color(u.t);ctx.fillRect(x-80,y+22,160*u.n/Math.max(1,u.n0),6)
  ctx.fillStyle=u.mor<35?'#ff6b52':'#ffd36b';ctx.fillRect(x-80,y+29,160*u.mor/100,3)
  const sname=squadTitle(u)
  textAt(sname.slice(0,6),x,y-15,sname.length>5?24:28,'#fff6dd')
  textAt(fmt(u.n),x,y+10,24,color(u.t))
 }
 for(const e of B.ev){
  const a=time-e.at
  ctx.save()
  if(e.kind==='arrow'&&a<.4){
   const r=a/.4,x=e.x+(e.ex-e.x)*r,y=e.y+(e.ey-e.y)*r-Math.sin(r*Math.PI)*55
   for(let k=-1;k<=1;k++)pathLine({x:x+k*26,y},{x:x+k*26+(e.ex-e.x)*.13,y:y+(e.ey-e.y)*.13},'#ffedb0',4)
  }else if(e.kind==='slash'||e.kind==='blast'){
   const b=e.kind==='blast'
   ctx.globalAlpha=clamp(1-a*(b?1.45:3.4),0,1)
   let x=(e.x+e.ex)/2,y=(e.y+e.ey)/2
   if(b){x=e.ex;y=e.ey;ring(x,y,88,'#ff9b3844',0,true);ring(x,y,a*170,'#ffbe5a',9)}
   for(let j=0;j<7;j++){let ang=j*2.4+a
    pathLine({x,y},{x:x+Math.cos(ang)*a*220,y:y+Math.sin(ang)*a*210},j%2?'#ffda71':'#ffffe9',4)}
  }else if(e.kind==='wall'&&e.label){
   ctx.globalAlpha=clamp(1-a*1.3,0,1);textAt(e.label,clamp(e.x,140,860),e.y-14-a*46,30,'#ffc06b')
  }else if(e.kind==='breach'){
   ctx.globalAlpha=clamp(1-(a-.5)*1.06,0,1);textAt(e.label||'성벽 붕괴!',500,300-a*30,52,'#ffb066')
  }else if(e.label){
   ctx.globalAlpha=clamp(1-(a-.42)*1.6,0,1)
   let hurt=e.kind==='hurt',ctr=e.kind==='counter'
   textAt(e.label,clamp(e.x+(hurt?28:0),100,900),e.y-42-a*87-(hurt?0:46),hurt?32:ctr?30:42,hurt?'#fff3db':ctr?'#9ff5e0':'#ffda70')
  }
  ctx.restore()
 }
 drawWeather(B)
 // 전투 형태 배지 (캔버스 우하단)
 const label=(B.stance==='siege'?'농성전 · 성채':'요격전 · '+terrain(B.b))+(B.wx&&B.wx!=='clear'?' · '+weatherName[B.wx]:'')
 ctx.save();ctx.font='bold 28px Han,"Noto Serif CJK KR",serif'
 const tw=ctx.measureText(label).width+48,bx=1000-tw-14,by=1250-64
 ctx.fillStyle=B.stance==='siege'?'rgba(58,32,16,.88)':'rgba(12,48,44,.88)';ctx.strokeStyle=B.stance==='siege'?'#f0c27b':'#8cecd2';ctx.lineWidth=3
 ctx.beginPath();ctx.roundRect(bx,by,tw,50,10);ctx.fill();ctx.stroke()
 ctx.fillStyle='#fff1d4';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(label,bx+24,by+26)
 ctx.restore()
}

;
const bannerArt=(img,title,detail)=>'<div class="baseTown" style="background-image:linear-gradient(90deg,#0b1d20f7,#102326a0),url('+img+')"><h2>'+title+'</h2>'+sub(detail)+'</div>'
const progressDots=n=>'<span class="steps">'+[1,2,3,4,5].map(k=>'<i class="'+(n>=k?'lit':'')+'"></i>').join('')+'</span>'
const skillIcon=k=>'<span class="tileIcon">'+ic(k)+'</span>'
actions.study=()=>{
 const sum=S.study.reduce((x,v)=>x+v,0)
 const lines=science.map(([name,symbol],i)=>{
   const lv=tech(i)
   return btn('branch '+i,skillIcon(symbol)+'<div class="grow"><div class="between"><b>'+name+' <small class="level">'+lv+' / 5</small></b>'+progressDots(lv)+'</div><div class="between"><small>'+(lv===5?'개발 완료':researchName(i,lv+1))+'</small><small class="gold">'+(lv===5?techEffect(i):money(tuition(lv)))+'</small></div></div>'+ic('next'),'line techRow')
 }).join('')
 sheet('기술 개발',commandHead()+bannerArt(art.town,'세력 기술　'+sum+' / 40',S.studyTurn===S.turn?'이달의 개발을 마쳤습니다. 다음 달에 다시 연구할 수 있습니다.':'한 달에 한 단계씩 개발합니다. 효과는 모든 도시에 적용됩니다.')+lines,btn('close','지도 복귀'),'','tall')
}
function techDetail(i,success=false){
 const [name,symbol,,step,,body]=science[i],lv=tech(i),why=issueResearch(i)
 const chain=Array.from({length:5},(_,k)=>{
  const ok=k<lv,next=k===lv
  return '<div class="stage '+(ok?'learned':next?'nextStage':'')+'"><span>'+(ok?ic('check'):k+1)+'</span><div class="grow"><b>'+researchName(i,k+1)+'</b><small>'+techEffect(i,k+1)+'</small></div>'+(ok?'<em>완료</em>':money(tuition(k)))+'</div>'
 }).join('')
 sheet(name+' 기술',commandHead()+'<div class="techHead">'+skillIcon(symbol)+'<div><h2>'+name+' '+lv+'단계</h2>'+sub(body)+'</div></div>'+(success?'<div class="achieve">'+ic('check')+researchName(i,lv)+' 개발 성공 · '+techEffect(i)+'</div>':'')+chain,
 (why?sub(why,'center'):'')+row(btn('study','다른 분야'),btn('studyStep '+i+' '+lv,lv<5?(lv+1)+'단계 개발 · 명령 1':'개발 완료','primary',!!why)),'study')
}
actions.branch=i=>techDetail(+i)
actions.studyStep=(i,n)=>{
 if(!advanceStudy(+i,+n))return toast(issueResearch(+i)||'앞 단계를 먼저 연구하세요.')
 saveGame();paintWorld();chime();techDetail(+i,true)
}
actions.dom=()=>{
 const i=S.sel,c=city(i),id=steward(i),p=forecast(i)
 if(!ours(i))return
 const local=btn('management',face(id)+'<div class="grow"><b>태수 '+offName(id)+'</b> '+tags(id?lord(id).k:[])+(rankOf(id)?'<em class="rankChip">'+rankOf(id).name+'</em>':'')+'<small>'+(c.policy?'위임 '+policyNames[c.policy]:'직할')+' · 민심 '+c.order+' ('+signed(p.order)+'/월) · 월수입 '+fmt(p.money)+'</small></div><span class="gold">방침</span>'+ic('next'),'line office')
 sheet(wn(i)+' 내정',commandHead()+local+head('도시 정비','추천 장수 기준 · 월 1회씩')+scaleKey()+['ag','com','order','wall'].map(opt).join('')+head('시장')+opt('buy')+opt('sell'),row(btn('management','태수 · 위임 설정'),btn('close','지도 복귀','primary')),'','',true)
}
let govEdit={}
actions.management=()=>{
 const i=S.sel,c=city(i)
 if(!ours(i))return
 govEdit={i,governor:c.governor,policy:c.policy}
 rulerScreen()
}
function rulerScreen(){
 const {i,governor,policy}=govEdit,c=city(i),st=governor||best(i,3)
 const box=(ar,which,active)=>'<div class="tabs">'+ar.map(([k,v])=>btn('govern '+which+' '+k,v,k===active?'active':'')).join('')+'</div>'
 const p=forecast(i,governor)
 const income=row(metric('월 금 수입',fmt(p.money),'gold'),metric('월 군량',fmt(p.food),'rice'),metric('매월 민심',signed(p.order)))
 const names=c.h.slice().sort((a,b)=>ability(b,3)-ability(a,3)).map(h=>'<option value="'+h+'" '+(h===governor?'selected':'')+'>'+fullName(h)+' · 정치 '+ability(h,3)+'</option>').join('')
 sheet(wn(i)+' 운영 방침',head('태수 임명')+'<div class="lordInfo">'+face(st)+'<select aria-label="태수 선택" id="governor"><option value="0">자동 임명 · 정치가 높은 장수</option>'+names+'</select></div>'+sub('태수의 정치는 금과 군량 생산, 농업·상업 개발, 성벽 보수와 민심 회복에 영향을 줍니다.')+head('민심 추이','현재 민심 '+c.order)+income+sub('민심은 태수의 정치에 따라 서서히 안정됩니다. 정치가 높은 태수를 두면 민심이 오르고 생산과 징병이 수월해지며, 민심이 낮으면 생산과 징병이 어려워집니다.')+head('월말 위임')+box(policyNames.map((n,j)=>[j,n]),'policy',policy)+sub(['직접 명령한 일만 진행합니다.','농업과 상업 중 낮은 항목부터 개발합니다.','민심 안정 후 농업을 우선합니다.','성벽 보수 후 민심을 돌봅니다.'][policy])+sub('위임 도시마다 월말에 남아 있는 명령으로 최대 한 항목을 처리합니다. 장수가 없거나 실행 후 금 600, 군량 500을 남길 수 없으면 건너뜁니다.','dim'),btn('saveGov','방침 적용','primary'),'dom','',true)
 $('#governor').onchange=e=>actions.govern('governor',+e.target.value)
}
actions.govern=(k,v)=>{govEdit[k]=+v;rulerScreen()}
actions.saveGov=()=>{
 const {i,policy,governor}=govEdit
 if(!ours(i))return
 Object.assign(city(i),{policy,governor})
 done(wn(i)+' · '+policyNames[policy]+' · 태수 '+offName(steward(i)),actions.dom)
}
actions.cycle=()=>{
 const a=mine();let next=a[(a.indexOf(S.sel)+1)%a.length]
 if(a.length===1&&S.sel===next)return actions.nation()
 actions.jump(next)
}
function adviceList(i){
 const c=city(i),suggest=[],E=economy(),w=validRaid(S.warn)?S.warn:null
 const propose=(a,title,body,ico)=>suggest.push({a,title,body,ico})
 if(w)propose('warn','침공에 대비하세요',wn(w.to)+' 방면에서 '+faction(w.enemy)+'이 움직입니다.','war')
 if(!S.ap){propose('month','다음 달로 이동','명령을 모두 썼습니다. 이번 달의 수입을 정산할 때입니다.','sun');return suggest}
 if(c.order<58)propose('dom','민심 안정이 급합니다','현재 민심 '+c.order+'입니다. 민심 안정을 시행하거나 정치가 높은 태수를 두세요.','people')
 {const low=myOfficers().filter(id=>loyalty(id)<60);if(low.length)propose('people 4','장수의 마음이 멀어지고 있습니다',fullName(low[0])+(low.length>1?' 외 '+(low.length-1)+'명':'')+'의 충성이 60 아래입니다. 포상하거나 일을 맡기세요.','gift')}
 if(S.captives.some(x=>x.no!==S.turn))propose('captives','포로를 설득하십시오','가두어 둔 적장 '+S.captives.length+'명에게 이달의 등용을 권할 수 있습니다.','people')
 if(treasures.some(t=>S.items[t.i]===0))propose('treasure','보물을 하사하십시오','창고에 잠든 보물이 있습니다. 어울리는 장수에게 내리면 힘과 충성이 함께 오릅니다.','gift')
 if(crownReady())propose('crown','천명을 살피십시오','새로운 칭호나 결말을 고를 수 있습니다.','star')
 if(legionMax()>(S.legions||[]).length)propose('legions','군단을 편성하세요','도시와 목표를 맡기면 군주의 명령 없이 스스로 싸웁니다.','flag')
 if(E.food<E.consume||S.rice<2000)propose('dom','군량을 확보하세요','농업을 개발하거나 시장에서 군량을 매입하세요.','rice')
 if(!c.h.length)propose('people 1','무장 확보가 시급합니다','인재를 등용하거나 군사에서 장수를 옮겨 오세요.','people')
 if(c.reserve.length&&c.used.scout!==S.turn)propose('people 0','인재 탐색',wn(i)+'에 아직 모습을 드러내지 않은 인재의 기척이 있습니다. 탐색대로 찾아보세요.','people')
 if(c.free.some(id=>S.hireLog[id]?.turn!==S.turn)){
  const h=c.free.filter(id=>S.hireLog[id]?.turn!==S.turn).sort((a,b)=>Math.max(...lord(b).v)-Math.max(...lord(a).v))[0]
  propose('offer '+h+' '+i,fullName(h)+' 등용 추천',lord(h).k.map(k=>DB.skills[k][0]).join(' · ')+' 특기를 보유하고 있습니다.','people')
 }
 if(!advisorId(S.me)&&myOfficers().some(id=>id!==S.me&&ability(id,2)>=75))propose('people 2','군사를 임명하세요','지력·정치가 높은 장수를 군사로 두면 탐색·등용·전법·교란·외교가 든든해집니다.','book')
 if(!issueResearch(1)||science.some((_,j)=>!issueResearch(j)))propose('study','이번 달 기술을 개발하세요','수입이 부족하면 상업을, 원정 중이면 군수를 추천합니다.','book')
 {const x=troopLoad(i);if(x.state>1)propose('army','병력이 너무 많습니다','세력이 감당할 병력은 '+fmt(x.all)+'명인데 지금 '+fmt(x.total)+'명입니다. 징병을 멈추고 농업을 돌보세요.','rice')}
 if((c.n<8000||c.dr<65)&&troopLoad(i).state<2)propose('army','전투 준비','징병으로 병력을 모으고 훈련으로 부대 위력을 키우세요.','shield')
 let target=adj[i].filter(j=>access(i,j)).sort((a,b)=>city(a).n-city(b).n)[0]
 if(target!=null&&c.n>city(target).n*1.35&&c.h.length)propose('deploy '+i+' '+target,wn(target)+' 공략 검토','인접한 '+wn(target)+'의 주둔군은 '+fmt(city(target).n)+'명입니다.','war')
 if(c.com<100&&c.used.com!==S.turn)propose('dom','상업 개발','매달 거두는 금을 늘려 다음 기술 개발을 준비하세요.','gold')
 if(S.ap&&roamMen().length)propose('roam all','남은 명령으로 탐방','할 일이 없으면 장수들을 보내 금과 군량을 얻으세요.','gold')
 if(!suggest.length)propose('cities','인접 도시를 점검하세요','도시 일람에서 전선을 살펴보고 병력을 재배치하세요.','city')
 return suggest
}
actions.advice=()=>{
 if(!ours(S.sel)){S.sel=mine()[0];paintWorld();centerMap(S.sel)}
 S.tip=0;const i=S.sel,adv=advisorId(S.me),h=adv||best(i,2)||S.me,s=adviceList(i)
 sheet('참모의 제안',commandHead()+speech(h,'주공, '+wn(i)+'의 사정을 살폈습니다. '+(S.ap?'이번 달에 내릴 수 있는 명령은 '+S.ap+'회입니다.':'이달 명령을 모두 쓰셨습니다.'),adv?'군사':'참모')+s.map(t=>btn(t.a,skillIcon(t.ico)+'<div class="grow"><b>'+t.title+'</b><small>'+t.body+'</small></div>'+ic('next'),'line suggestion')).join(''),btn('close','직접 명령하기','primary'))
}
actions.monthSummary=()=>sheet('이달의 보고',head(today())+sub(S.summary.split(' 인재의 기척')[0])+S.monthly.map(t=>'<div class="entry">'+t+'</div>').join(''),row(btn('log','군정 기록'),btn('close','확인','primary')))
function speech(h,line,role=''){
 return '<div class="speech">'+face(h,'talkFace')+'<div class="quote"><b>'+fullName(h)+'</b> <small>'+role+'</small><p>'+line+'</p></div></div>'
}
let hireTab=0,peopleTab=0
const myOfficers=()=>mine().flatMap(k=>city(k).h)
const hintOf=id=>{const h=lord(id).han;return h&&DB.hints?DB.hints[h]||'':''}
function cityClue(i){
 const hid=city(i).reserve
 if(!hid.length)return ''
 const names=hid.map(id=>hintOf(id)).filter(Boolean)
 if(!names.length)return '떠돌이 인재가 이 고을에 머문다는 소문이 있습니다.'
 if(names.some(t=>t.includes(wn(i))))return '이 고을과 인연이 깊은 인물이 숨어 있다는 풍문이 있습니다.'
 return '옛 명망 있는 집안의 인물이 은둔 중이라는 소문이 있습니다.'
}
function scoutChance(i,id){
 const c=city(i),n=c.reserve.length
 if(!n||!id)return 0
 const v=Math.max(ability(id,4),ability(id,2),ability(id,3))
 const pct=26+round(v*.46)+Math.min(12,(n-1)*4)+(has(id,'인')?8:0)+advFx(S.me).discovery+(S.diff===0?6:S.diff===2?-5:0)
 return clamp(pct,12,95)
}
function discoverLine(id){
 const h=lord(id)
 if(h.v[2]>=85)return '세상의 이치를 살피다가 이 고을에 몸을 숨겼습니다. 주공의 이야기를 들으러 왔습니다.'
 if(h.v[3]>=80)return '백성을 위해 쓸모 있는 일을 찾고 있었습니다. 이야기를 나눠 주시겠습니까?'
 if(h.v[1]>=85)return '난세에 한 몸을 맡길 곳을 찾고 있었습니다. 주공의 뜻을 듣고 싶습니다.'
 return '이 고을의 소문이 자자합니다. 주공께서 어떤 세상을 꿈꾸시는지 듣고 싶습니다.'
}
function advisorScoutQuote(left){
 if(!left)return '이 고을의 인재는 모두 모습을 드러냈습니다. 다른 영지를 살펴보십시오.'
 return '아직 인재의 기척이 남아 있습니다. 다음 달에 다른 장수를 보내 다시 살펴보십시오.'
}
const peopleTabs=active=>'<div class="tabs four personnel">'+btn('people 0','탐색',active===0?'active':'')+btn('people 1','등용',active===1?'active':'')+btn('people 2','임명',active===2?'active':'')+btn('people 3','휘하',active===3?'active':'')+btn('people 4','포상',active===4?'active':'')+'</div>'
function rewardBlock(id){
 if(id===S.me||!myOfficers().includes(id))return '대상 아님'
 if(loyalty(id)>=100)return '최대'
 if(S.rewards?.[id])return '이달 완료'
 return S.gold<250?'금 부족':''
}
actions.reward=n=>{
 const id=+n,why=rewardBlock(id)
 if(why)return toast(why)
 const before=loyalty(id),after=Math.min(100,before+10)
 S.gold-=250
 S.loyal[id]=after-loyOf(id)
 ;(S.rewards??={})[id]=1
 note(offName(id)+' 포상 · 금 −250 · 충성 '+before+' → '+after)
 saveGame();paintWorld()
 sheet('포상 하사',speech(id,after===100?'주공의 은혜를 잊지 않겠습니다. 끝까지 뜻을 함께하겠습니다.':ability(id,3)>ability(id,1)?'제 노고를 알아주시니 힘이 납니다. 백성을 더 살뜰히 돌보겠습니다.':'이 은혜는 전장에서 갚겠습니다. 다음 출진엔 선봉을 맡겨 주십시오.','포상 수령')+'<div class="scorePanel">'+scaleRow('충성',before,after-before)+'</div>'+sub('금 −250 · 남은 금 '+fmt(S.gold)+(after>=95?' · 헌신 효과 적용':'')),row(btn('close','지도 복귀'),btn('people 4','포상 목록','primary')))
}
actions.people=(tab=0,subTab=null)=>{
 const i=S.sel,c=city(i)
 if(!ours(i))return
 peopleTab=clamp(parseInt(tab)||0,0,4)
 if(subTab!=null)hireTab=+subTab
 freeTab=1
 const adv=advisorId(S.me),top=commandHead()+peopleTabs(peopleTab)
 let body='',foot=''
 if(peopleTab===0){
   const officers=myOfficers(),own=officers
   const discovered=Object.keys(S.discovered||{}).length
   const hiddenTotal=mine().reduce((n,k)=>n+city(k).reserve.length,0)
   body=top+(adv?speech(adv,hiddenTotal?'주공, 아직 이름을 드러내지 않은 인재의 기척이 곳곳에 느껴집니다. 매력과 지력이 높은 장수를 보내 탐색하게 하십시오.':'주공, 지금은 탐색할 기척이 없습니다. 인재가 활동을 시작하면 이곳에 기척이 나타날 것입니다.','군사'):'<div class="adviceNote">군사를 임명하면 탐색·등용·전법·교란·외교에 보좌를 받습니다. [임명]에서 임명해 보십시오.</div>')
     +sub('재야 인재는 처음에는 모습을 드러내지 않습니다. 도시를 탐색해 발견한 인재만 등용할 수 있습니다. 탐색은 명령 1회를 쓰며 도시마다 한 달에 한 번입니다.','dim')
     +roamPanel()+head('인재 탐색','도시마다 월 1회 · 명령 1')+mine().map(k=>{
       const cc=city(k),hid=cc.reserve.length,done=cc.used.scout===S.turn,clue=hid?cityClue(k):''
       const best=own.length?Math.max(...own.map(o=>scoutChance(k,o))):0
       const hint=done?'이달 탐색 완료':hid?'인재의 기척이 느껴짐':'별다른 기척 없음'
       const right=done?'<span class="chip dim">완료</span>':hid?'<span class="jade">탐색</span>':'<span class="muted">기척 없음</span>'
       return btn('scoutCity '+k,flag(cc.o)+'<div class="grow"><b>'+wn(k)+' <small class="han">'+terrain(k)+' · 민심 '+cc.order+'</small></b><small class="scoutHint'+(hid?'':' none')+'">'+hint+(clue&&!done?' · '+clue:'')+'</small>'+(hid&&!done?'<small>최고 성공률 '+best+'%'+(adv?' (군사 보좌 +'+advFx(S.me).discovery+'%p)':'')+'</small>':'')+'</div>'+right+ic('next'),'line '+(hid&&!done?'':'dimmed'),done||!hid)
     }).join('')
     +sub('아직 발견하지 못한 인재는 이름도 형체도 알 수 없습니다. 기척이 느껴지는 도시를 골라 탐색대를 보내십시오.','dim')
     +'<div class="courtSummary"><span class="chip">발견한 인재 '+discovered+'명</span><span class="chip">미발견 기척 '+mine().filter(k=>city(k).reserve.length).length+'곳</span></div>'
   foot=row(btn('findFree','발견 인재 일람'),btn('people 1','인사 등용',discovered?'primary':''))
 }
 if(peopleTab===1){
   const subTabs='<div class="tabs">'+btn('people 1 0','발견 인재 '+mine().reduce((n,k)=>n+city(k).free.length,0)+'명',hireTab?'':'active')+btn('people 1 1','인접 적장',hireTab?'active':'')+btn('captives','포로 '+S.captives.length+'명')+'</div>'
   const ax=advFx(S.me)
   if(!hireTab){
     const list=c.free.map(id=>[id,i])
     const rows=list.sort(([a],[b])=>persuasion(i,i,b)-persuasion(i,i,a)).map(([id])=>{
       const tried=S.hireLog[id]?.turn===S.turn,pct=persuasion(i,i,id,false)
       return btn('offer '+id+' '+i,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+'<small>'+ageText(id)+' · '+affinity(id)[0]+' · 통 '+ability(id,0)+'　무 '+ability(id,1)+'　지 '+ability(id,2)+'　정 '+ability(id,3)+'</small></div><span class="'+(tried?'muted':'jade')+'">'+(tried?'교섭 완료':pct+'%')+'</span>'+ic('next'),'line candidate')
     }).join('')
     const ready=list.filter(([id])=>S.hireLog[id]?.turn!==S.turn).sort(([a],[b])=>persuasion(i,i,b)-persuasion(i,i,a))
     const advLine=adv?speech(adv,c.free.length?(ready.length?'지금 등용할 수 있는 인재는 '+c.free.length+'명입니다. 가장 유력한 이는 '+fullName(ready[0][0])+'로 성공률 '+persuasion(i,i,ready[0][0],false)+'%입니다.':'이 도시의 인재는 이번 달 교섭을 마쳤습니다. 다음 달에 다시 찾아가십시오.'):'이 도시에는 아직 발견한 인재가 없습니다. 먼저 [인사 탐색]에서 인재를 찾아보십시오.','군사'):''
     const other=mine().filter(k=>k!==i&&city(k).free.length)
     body=top+subTabs+advLine+sub('발견한 재야 인재에게 사신을 보내 등용을 제안합니다. 같은 인재에게는 매월 한 번 제안할 수 있고 실패하면 재방문 보너스가 붙습니다.'+(ax.hire?' 군사 보좌로 성공률 +'+ax.hire+'%p.':''),'dim')
       +head(wn(i)+' 등용 대상','사절 '+offName(envoyAt(i))+(ax.hire?' · 군사 +'+ax.hire+'%p':''))
       +(rows||'<div class="tabEmpty"><b>발견된 인재가 없습니다</b>아직 이름을 드러내지 않은 인재가 곳곳에 있습니다.<br>먼저 인사 탐색으로 도시를 살펴보세요.'+btn('people 0','인사 탐색 시작','primary')+'</div>')
       +(other.length?head('다른 영지의 발견 인재','등용은 그 도시에서')+other.map(k=>city(k).free.map(id=>btn('peopleAt '+k,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+'<small>'+ageText(id)+' · '+wn(k)+'</small></div><span class="jade">그 도시로</span>'+ic('next'),'line candidate')).join('')).join(''):'')
     foot=row(btn('people 2','관직·임명'),btn('officers','소속 무장 '+c.h.length+'명','primary'))
   }else{
     const list=adj[i].flatMap(j=>city(j).h.filter(id=>canApproach(i,j,id)).map(id=>[id,j]))
     const rows=list.sort(([a,j],[b,k])=>persuasion(i,k,b)-persuasion(i,j,a)).map(([id,j])=>{
       const tried=S.hireLog[id]?.turn===S.turn
       return btn('offer '+id+' '+j,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+' '+officeChip(id)+'<small>'+ageText(id)+' · '+wn(j)+' · 충성 '+loyalty(id)+' · '+affinity(id)[0]+'</small></div><span class="'+(tried?'muted':'jade')+'">'+(tried?'교섭 완료':persuasion(i,j,id)+'%')+'</span>'+ic('next'),'line candidate')
     }).join('')
     body=top+subTabs+head('인접 적장 회유','사절 '+offName(envoyAt(i)))+(adv?speech(adv,'적장의 마음은 쉽게 돌아서지 않습니다. 예물과 매력 높은 사절도 중요하지만, 현 주군과의 인연이 깊으면 뜻을 돌리기 어렵습니다.','군사'):'')+sub('접경 세력의 장수에게 제안합니다. 군주와 성을 홀로 지키는 장수, 휴전 중인 상대는 제외됩니다. 상대 세력과의 우호도가 떨어집니다.','dim')+(rows||'<div class="tabEmpty"><b>회유할 수 있는 인접 장수가 없습니다</b>국경에 인접한 적 장수만 접근할 수 있습니다.</div>')
     foot=row(btn('people 1 0','발견 인재'),btn('officers','소속 무장 '+c.h.length+'명','primary'))
   }
 }
 if(peopleTab===2){
   const adv=advisorId(S.me),ax=advFx(S.me),sc=courtScale(S.me),mb=meritBoost(S.me,S.me),sl=rankSlots(S.me)
   const holders=rk=>Object.entries(S.ranks).filter(([id,v])=>v===rk&&officerLord(+id)===S.me).map(([id])=>+id)
   const rankCount=Object.keys(S.ranks).filter(id=>officerLord(+id)===S.me).length
   const totalSlots=Object.values(sl).reduce((a,b)=>a+b,0)
   let h=top+'<div class="courtSummary"><span class="chip">영지 '+count(S.me)+'곳</span><span class="chip">관직 '+rankCount+' / '+totalSlots+'</span><span class="chip jade">군사 '+(adv?fullName(adv):'없음')+'</span><span class="chip">태수 '+mine().filter(k=>city(k).governor&&city(k).h.includes(city(k).governor)).length+' / '+mine().length+'</span></div>'
     +sub('영지를 넓히면 더 높은 관직이 열립니다. 한 사람은 관직과 군사 중 하나만 맡을 수 있고 군주는 관직에 오르지 않습니다.','dim')
     +head('군사 임명','책사 · 세력을 보좌')
   if(adv){
     const lordAdv=lord(adv)
     h+='<div class="advisorCard">'+face(adv)+'<div class="grow"><b>'+lordAdv.name+' <small class="han">'+lordAdv.han+' · '+lordAdv.role+'</small></b><small>지력 '+ability(adv,2)+' · 정치 '+ability(adv,3)+'</small><div class="fxList">'+advFxList(ax).map(([a,b])=>'<span>'+a+' '+b+'</span>').join('')+'</div></div></div>'
     h+=row(btn('pickAdvisor','군사 교체'),btn('clearAdvisor','해제','dangerBtn'))
   }else{
     h+='<div class="advisorCard empty"><span class="tileIcon">'+ic('book')+'</span><div class="grow"><b>아직 군사가 없습니다</b><small>지력·정치가 높은 장수를 군사로 임명하면 탐색·등용·전법·교란·외교에 보좌를 받습니다.</small></div></div>'+btn('pickAdvisor',ic('plus')+'군사 임명','primary')
   }
   h+=head('관직','영지 '+sc+'곳 기준'+(mb?' · 명성 보정 +'+mb:''))
   const locked=[]
   for(const r of ranks){
     const cap=sl[r.k]||0
     if(!cap){locked.push(r);continue}
     const hs=holders(r.k)
     h+='<div class="officeBlock"><div class="officeTitle"><b>'+r.name+'</b><span class="han">'+r.han+'</span><span class="chip '+(r.side==='무'?'red':'jade')+'">'+r.side+'관</span><span class="sealCount">'+hs.length+' / '+cap+'</span></div><span class="officeEffect">'+rankFx(r)+'</span>'
     hs.forEach(id=>{
       const cty=mine().find(k=>city(k).h.includes(id))
       h+='<div class="officeHolder">'+face(id)+'<div class="grow name">'+fullName(id)+'<small>'+wn(cty!=null?cty:S.sel)+' · '+(r.side==='무'?'통 '+ability(id,0)+' · 무 '+ability(id,1):'정 '+ability(id,3)+' · 매 '+ability(id,4))+'</small></div>'+btn('unrank '+id,'해제','thin')+'</div>'
     })
     if(hs.length<cap)h+=btn('pickRank '+r.k,ic('plus')+'빈 자리 임명','line')
     h+='</div>'
   }
   if(locked.length){
     const next=locked.slice().sort((a,b)=>a.need-b.need).slice(0,2)
     h+=head('다음 관직','영지를 넓히면 열립니다')+next.map(r=>'<div class="officeBlock locked"><div class="officeTitle"><b>'+r.name+'</b><span class="han">'+r.han+'</span><span class="chip">'+r.side+'관</span><span class="sealCount">영지 '+r.need+'곳</span></div><span class="officeEffect">'+rankFx(r)+'</span></div>').join('')
   }
   h+=head('태수 임명','도시별 민심 · 생산 담당')
   h+=mine().map(k=>{
     const cc=city(k),eff=cc.h.includes(cc.governor)?cc.governor:best(k,3),p=forecast(k)
     const opts='<option value="0">자동 · '+fullName(steward(k))+'</option>'+cc.h.slice().sort((a,b)=>ability(b,3)-ability(a,3)).map(id=>'<option value="'+id+'" '+(cc.governor===id?'selected':'')+'>'+fullName(id)+' · 정치 '+ability(id,3)+'</option>').join('')
     return '<div class="govRow">'+face(eff)+'<div class="grow"><b>'+wn(k)+' <small class="han">태수 '+offName(eff)+'</small></b>'+(rankOf(eff)?'<em class="rankChip">'+rankOf(eff).name+'</em>':'')+'<small>정치 '+ability(eff,3)+' · 월 민심 '+signed(p.order)+' · 금 '+fmt(p.money)+' / 군량 '+fmt(p.food)+'</small></div><select data-gov="'+k+'" aria-label="'+wn(k)+' 태수 선택">'+opts+'</select></div>'
   }).join('')
   +sub('태수를 바꾸면 그 즉시 적용됩니다. 정치가 높은 태수는 생산과 개발을 늘리고 민심을 안정시킵니다.','dim')
   body=h
   foot=row(btn('officers','소속 무장 '+c.h.length+'명'),btn('close','지도 복귀','primary'))
 }
 if(peopleTab===3){
   const ids=mine().flatMap(k=>city(k).h.map(id=>({id,k}))).sort((a,b)=>a.k-b.k||battleRating(b.id)-battleRating(a.id))
   const rows=ids.map(({id,k})=>btn('profile '+id+' people 3',face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+' '+officeChip(id)+'<small>'+wn(k)+' · 충성 '+loyalty(id)+' · 통 '+ability(id,0)+'　무 '+ability(id,1)+'　지 '+ability(id,2)+'　정 '+ability(id,3)+'　매 '+ability(id,4)+'</small>'+gauge(loyalty(id))+'</div>'+ic('next'),'line candidate')).join('')
   body=top+head('휘하 장수',ids.length+'명 · 충성 · 임명 현황')+sub('장수를 누르면 상세 정보를 봅니다. 관직·군사·태수는 [임명]에서 바꿀 수 있습니다.','dim')+(rows||sub('아직 소속 장수가 없습니다.'))
   foot=row(btn('people 2','관직·임명'),btn('close','지도 복귀','primary'))
 }
 if(peopleTab===4){
   const list=myOfficers().filter(id=>id!==S.me).sort((a,b)=>loyalty(a)-loyalty(b))
   body=top+btn('treasure',treasureTile(treasures[24])+'<div class="grow"><b>보물 창고</b><small>하사하면 충성이 오르고 능력이 세집니다 · 창고에 '+treasures.filter(t=>S.items[t.i]===0).length+'점</small></div>'+ic('next'),'line')+head('포상 대상','충성이 낮은 순')+sub('금 250 · 명령 소모 없음 · 장수별 월 1회. 충성이 10 오릅니다. 충성은 매달 1씩 떨어지지만 이달에 내정이나 전투를 맡은 장수는 떨어지지 않습니다. 관직·군사·태수는 절반만 떨어집니다. 60 미만이면 능률이 떨어지고 45 미만이면 떠날 수 있습니다. 95 이상이면 내정 기본 효과 +2, 부대 공격력 +3%입니다.')+bulkReward()+list.map(id=>{
     const v=loyalty(id),why=rewardBlock(id)
     return btn('reward '+id,face(id)+'<div class="grow"><b>'+offName(id)+'</b> · '+wn(S.c.findIndex(c=>c.h.includes(id)))+'<small>충성 '+v+(v>=95?' · 헌신':v<45?' · 떠날 마음':v<60?' · 불만':'')+'</small>'+gauge(v,why?0:10)+'</div><span>'+(why||'+'+Math.min(10,100-v)+' 포상')+'</span>','line reward',!!why)
   }).join('')+(!list.length?sub('포상할 휘하 장수가 없습니다.'):'')
   foot=btn('close','지도 복귀','primary')
 }
 sheet(['인사 탐색','인사 등용','관직·임명','휘하 장수','장수 포상'][peopleTab],body,foot,'','tall',peopleTab===2)
 if(peopleTab===2)$$('[data-gov]').forEach(sel=>sel.onchange=()=>actions.setGov(+sel.dataset.gov,+sel.value))
}
actions.peopleAt=k=>{k=+k;if(!ours(k))return;actions.jump(k);actions.people(1)}
actions.scoutCity=k=>{
 k=+k
 if(!ours(k))return
 const cc=city(k)
 if(!cc.reserve.length)return toast('이 도시에는 인재의 기척이 없습니다.')
 if(cc.used.scout===S.turn)return toast('이 도시는 이달 탐색을 마쳤습니다.')
 const mine0=myOfficers()
 if(!mine0.length)return toast('탐색에 나설 장수가 없습니다.')
 const adv=advisorId(S.me),clue=cityClue(k)
 const list=mine0.map(id=>({id,pct:scoutChance(k,id)})).sort((a,b)=>b.pct-a.pct||a.id-b.id)
 const html=commandHead()+(adv?speech(adv,(clue?clue+' ':'')+'매력과 지력이 높은 장수일수록 인재를 찾아낼 가능성이 높습니다.','군사'):'')+sub('탐색에 나설 장수를 고르면 명령 1회를 쓰고 그 자리에서 수색을 시작합니다. 성공하면 미발견 인재 한 명이 모습을 드러냅니다.','dim')+head('탐색대 지휘','최고 성공률 '+list[0].pct+'%')
  +list.map(({id,pct})=>btn('scout '+k+' '+id,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+(rankOf(id)?' <em class="rankChip">'+rankOf(id).name+'</em>':'')+'<small>매력 '+ability(id,4)+' · 지력 '+ability(id,2)+' · 정치 '+ability(id,3)+(has(id,'인')?' · 등용 특기 +8%p':'')+'</small></div><span class="jade pct">'+pct+'%</span>'+ic('next'),'rankPick')).join('')
 sheet(wn(k)+' 인사 탐색',html,btn('people 0','인사 메뉴로'),'people 0','tall')
}
actions.scout=(k,id)=>{
 k=+k;id=+id
 const cc=city(k)
 if(!ours(k)||!cc.reserve.length||cc.used.scout===S.turn)return
 if(canPay())return
 const pct=scoutChance(k,id)
 if(!pay())return
 cc.used.scout=S.turn
 gain(id)
 const adv=advisorId(S.me)
 if(rnd(100)<pct){
   const hid=cc.reserve
   const weights=hid.map(x=>1+(hintOf(x).includes(wn(k))?1.5:0)+(hintOf(x)?0.5:0))
   let r=Math.random()*weights.reduce((a,b)=>a+b,0),pick=hid[0]
   for(let j=0;j<hid.length;j++){r-=weights[j];if(r<=0){pick=hid[j];break}}
   cc.reserve.splice(cc.reserve.indexOf(pick),1)
   cc.free.push(pick);S.discovered[pick]=S.turn
   note(wn(k)+' 인사 탐색 · '+fullName(pick)+' 발견')
   saveGame();paintWorld();chime()
   const h=lord(pick),org=hintOf(pick)
   const html='<div class="foundCard"><span class="stamp">發 見</span>'+face(pick,'foundPic')+'<h2>'+h.name+' <small class="han">'+h.han+'</small></h2><div class="meta">'+[h.alias?'자 '+h.alias:'',h.role,ageText(pick)].filter(Boolean).join(' · ')+'</div>'+vitals(pick)+(org?'<p class="origin">연고 · '+org+'</p>':'')+h.k.map(x=>'<p class="skill">'+tags([x])+' '+effects[x]+'</p>').join('')+'<div class="quote"><b>'+h.name+'</b> <small>재야</small><p>'+discoverLine(pick)+'</p></div></div>'+sub(fullName(id)+'의 탐색으로 '+wn(k)+'에서 인재를 발견했습니다. 등용 목록에 추가되었습니다.','center dim')+(adv?speech(adv,'좋은 인재를 만났습니다. 지금 찾아가 설득해 보십시오.','군사'):'')
   sheet('인재 발견',commandHead()+html,row(btn('people 0','계속 탐색'),btn('offer '+pick+' '+k,'등용하러 가기','primary')),'people 0','tall')
 }else{
   note(wn(k)+' 인사 탐색 · 아무도 만나지 못함')
   saveGame();paintWorld()
   const left=cc.reserve.length
   const html='<div class="scoutFail"><b>허탕</b>'+wn(k)+'을 뒤졌지만 아무도 만나지 못했습니다.'+(left?'<br>인재의 기척은 아직 남아 있습니다.':'')+'</div>'+(adv?speech(adv,advisorScoutQuote(left),'군사'):'')+sub('탐색 성공률 '+pct+'% · '+fullName(id)+'의 매력·지력·정치가 반영되었습니다.','center dim')
   sheet('탐색 결과',commandHead()+html,row(btn('people 0','다른 도시 탐색'),btn('close','확인','primary')),'people 0','tall')
 }
}
actions.pickAdvisor=()=>{
 if(!ours(S.sel))return
 const ids=myOfficers().filter(id=>id!==S.me)
 if(!ids.length)return toast('임명할 수 있는 장수가 없습니다.')
 const cur=advisorId(S.me)
 const ranked=ids.slice().sort((a,b)=>advisorScore(b)-advisorScore(a)||b-a)
 const rows=ranked.map(id=>{
  const I=ability(id,2),P=ability(id,3)
  const fx='탐색 +'+Math.round(I*.14+P*.06)+'%p · 등용 +'+Math.round(I*.08+P*.05)+'%p · 전법 +'+Math.round(I*.1)+'% · 교란 +'+Math.round(I*.12)+'%p · 외교 +'+Math.round(P*.1)+'%p'
  return btn('setAdvisor '+id,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+(cur===id?' <em class="rankChip adv">현 군사</em>':'')+(rankOf(id)?' <em class="rankChip">'+rankOf(id).name+'</em>':'')+'<small>지력 '+I+' · 정치 '+P+(I<70?' · 지략이 부족합니다':'')+'</small><small class="jade">'+fx+'</small></div>',!cur||cur!==id?'rankPick':'rankPick picked')
 }).join('')
 sheet('군사 임명',commandHead()+sub('군사는 지력으로 탐색·등용·전법·교란을, 정치로 외교를 보좌합니다. 한 사람은 관직과 군사 중 하나만 맡을 수 있습니다.','dim')+head('장수 선택','지력 · 정치 기준')+rows,cur?row(btn('people 2','돌아가기'),btn('clearAdvisor','현 군사 해제','dangerBtn')):btn('people 2','돌아가기'),'people 2','tall')
}
actions.setAdvisor=id=>{
 id=+id
 if(!ours(S.sel)||id===S.me||officerLord(id)!==S.me)return
 S.advisor[S.me]=id;delete S.ranks[id]
 S.loyal[id]=Math.max(Number(S.loyal[id]??loyalty(id)),loyalty(id))
 note('군사 임명 · '+fullName(id))
 saveGame();paintWorld();toast(fullName(id)+'을 군사로 임명했습니다.');actions.people(2)
}
actions.clearAdvisor=()=>{
 const id=advisorId(S.me)
 if(!id)return
 delete S.advisor[S.me]
 note('군사 해제 · '+fullName(id))
 saveGame();paintWorld();toast('군사 자리를 비웠습니다.');keepScroll=$('.inside')?.scrollTop??null;actions.people(2)
}
actions.pickRank=rk=>{
 const r=rankMap[rk]
 if(!r||!ours(S.sel))return
 const sl=rankSlots(S.me)
 const used=Object.entries(S.ranks).filter(([id,v])=>v===rk&&officerLord(+id)===S.me).length
 if(!sl[rk]||used>=sl[rk])return toast('빈 자리가 없습니다.')
 const adv=advisorId(S.me)
 const ids=myOfficers().filter(id=>id!==S.me&&id!==adv).sort((a,b)=>rankFit(r,b)-rankFit(r,a)||b-a)
 const rows=ids.map(id=>{
   const cur=rankOf(id)
   const stat=r.side==='무'?'통솔 '+ability(id,0)+' · 무력 '+ability(id,1):'정치 '+ability(id,3)+' · 매력 '+ability(id,4)
   return btn('setRank '+rk+' '+id,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+(cur?' <em class="rankChip">'+cur.name+'</em>':'')+'<small>'+stat+' · '+['통','무','지','정','매'][r.side==='무'?0:3]+' 적성 '+Math.round(rankFit(r,id))+'</small></div>','rankPick')
 }).join('')
 sheet(r.name+' 임명',commandHead()+'<div class="officeBlock"><div class="officeTitle"><b>'+r.name+'</b><span class="han">'+r.han+'</span><span class="chip '+(r.side==='무'?'red':'jade')+'">'+r.side+'관</span><span class="sealCount">'+used+' / '+sl[rk]+'</span></div><span class="officeEffect">'+rankFx(r)+'</span></div>'+sub((r.side==='무'?'무관은 통솔과 무력':'문관은 정치와 매력')+'이 높은 장수가 적합합니다. 다른 관직에 있던 장수를 고르면 그 자리가 비워집니다.','dim')+head('장수 선택','적성순')+(rows||sub('임명할 수 있는 장수가 없습니다.')),btn('people 2','돌아가기'),'people 2','tall')
}
actions.setRank=(rk,id)=>{
 id=+id
 const r=rankMap[rk]
 if(!r||!ours(S.sel)||id===S.me||officerLord(id)!==S.me||advisorId(S.me)===id)return
 const sl=rankSlots(S.me),prev=S.ranks[id]
 const used=Object.entries(S.ranks).filter(([k,v])=>v===rk&&officerLord(+k)===S.me&&+k!==id).length
 if(!sl[rk]||used>=sl[rk])return toast('빈 자리가 없습니다.')
 S.ranks[id]=rk
 note(r.name+' 임명 · '+fullName(id))
 saveGame();paintWorld();toast(fullName(id)+'을 '+r.name+'에 임명했습니다.');actions.people(2)
}
actions.unrank=id=>{
 id=+id
 const r=rankOf(id)
 if(!r||officerLord(id)!==S.me)return
 delete S.ranks[id]
 note(r.name+' 해제 · '+fullName(id))
 saveGame();paintWorld();toast(fullName(id)+'의 '+r.name+' 자리를 비웠습니다.');keepScroll=$('.inside')?.scrollTop??null;actions.people(2)
}
actions.setGov=(k,v)=>{
 k=+k;v=+v
 if(!ours(k))return
 const c=city(k)
 if(v&&!c.h.includes(v))return
 c.governor=v
 note(wn(k)+' 태수 · '+(v?fullName(v):'자동 임명('+offName(best(k,3))+')'))
 saveGame();paintWorld();toast(wn(k)+' 태수를 '+(v?fullName(v):offName(best(k,3))+' (자동)')+'으로 정했습니다.');keepScroll=$('.inside')?.scrollTop??null;actions.people(2)
}
function invitation(id,external){
 const h=lord(id),bond=tie(S.me,id),old=external?tie(officerLord(id),id):null
 if(old&&old[2]>0)return '지금의 주군과 저는 오랜 인연으로 맺어졌습니다. 어찌 그 정을 쉽게 끊겠습니까?'
 if(bond&&bond[2]<0)return '우리 사이의 묵은 앙금을 잊으라 하십니까? 먼저 그 까닭을 듣고 싶습니다.'
 if(bond&&bond[2]>0)return '옛정을 생각해서라도 한 번은 뵙고 싶었습니다. 함께할 날을 기다렸지요.'
 if(affinity(id)[1]<0)return '저와 주공은 난세를 헤쳐 나갈 방도가 꽤 다르군요. 제 의견도 받아 주시겠습니까?'
 if(S.hireLog[id]?.tries)return '다시 찾아오셨군요. 주공께서 품으신 뜻을 한 번 더 듣고 싶습니다.'
 if(external)return '지금 섬기는 분이 계십니다. 그 의리를 저버릴 만큼 큰 뜻을 품으셨습니까?'
 if(has(id,'내')||h.v[3]>=85)return '백성이 안심하고 농사를 지을 땅을 만들고 싶습니다. 주공의 생각은 어떠십니까?'
 if(h.v[1]>h.v[2])return '난세에 이 한 몸을 맡길 분을 찾고 있었습니다. 제 무예를 어디에 쓰실 생각입니까?'
 if(h.v[2]>=80)return '천하를 얻으려면 먼저 사람의 마음을 얻어야 합니다. 제 계책에 귀를 기울여 주시겠습니까?'
 return '이곳까지 찾아오신 연유를 듣고 싶습니다. 어떤 세상을 꿈꾸고 계십니까?'
}
function answerLine(id,success,outside){
 const h=lord(id)
 if(!success){
   if(affinity(id)[1]<0)return '가고자 하는 길이 다릅니다. 오늘은 각자의 길을 걷는 편이 좋겠습니다.'
   if(outside)return '아직 옛 주군과의 의리를 저버릴 수 없습니다. 부디 이만 돌아가 주십시오.'
   if(h.v[2]>=85)return '아직은 때가 아닌 듯합니다. 천하의 형세를 조금 더 지켜보겠습니다.'
   return choose(['정성은 고맙습니다만, 아직 이곳을 떠날 수 없습니다.','지금은 주공을 따르기 어렵습니다. 훗날 다시 뵙겠습니다.','제게도 지켜야 할 약속이 있습니다. 오늘은 물러가 주십시오.'])
 }
 if(outside)return '오랜 고민 끝에 결심했습니다. 오늘부터 주공의 깃발 아래 서겠습니다!'
 if(h.v[1]>=80)return '제 창을 주공께 바치겠습니다! 전장의 선봉은 제게 맡겨 주십시오.'
 if(h.v[2]>=85)return '뜻을 알아주시니 기쁩니다. 이제부터 주공 곁에서 계책을 올리겠습니다.'
 if(h.v[3]>=78)return '주공과 함께라면 백성의 삶을 바꿀 수 있겠습니다. 기꺼이 따르겠습니다.'
 return choose(['절 믿어 주신 뜻에 보답하겠습니다. 이 몸을 받아 주십시오!','오늘부터 주공을 섬기겠습니다. 작은 일부터 제게 맡겨 주십시오.'])
}
actions.offer=(n,j=S.sel,gift='0')=>{
 const id=+n,i=S.sel,other=+j!==i,bonus=+gift===1
 j=+j
 if(!canApproach(i,j,id))return actions.people(1,other?1:0)
 const g=visitCost(i,j,bonus),pct=persuasion(i,j,id,bonus),tried=S.hireLog[id]?.turn===S.turn,cause=tried?'이번 달 교섭 완료 · 다음 달 재도전':canPay(g)
 const bioLine='<div class="miniBio"><b>'+lord(id).han+' · '+lord(id).role+'</b><span>'+ageText(id)+' · '+wn(j)+(other?' · 충성 '+loyalty(id):' 재야')+(hintOf(id)?' · 연고 '+hintOf(id):'')+'</span></div>'
 const pair='<div class="tabs">'+btn('offer '+id+' '+j+' 0','설득',bonus?'':'active')+btn('offer '+id+' '+j+' 1','예물 +10%p · 금 450',bonus?'active':'')+'</div>'
 const who=envoyAt(i),adv=advisorId(S.me)
 const details=lord(id).k.map(k=>'<p class="skill">'+tags([k])+effects[k]+'</p>').join('')
 sheet('등용 교섭',speech(id,tried?'이번 달에는 이미 답을 드렸습니다. 다음 달에 다시 뵙지요.':invitation(id,other),other?faction(city(j).o):'재야')+bioLine+'<div class="bondBox">'+connections(i,j,id).map(([k,n])=>'<div>'+k+'<b class="'+(n<0?'red':'jade')+'">'+signed(n)+'%p</b></div>').join('')+'<small>교섭 상한 '+(other?48:82)+'% · 재방문 최대 +15%p</small></div>'+vitals(id)+details+(adv?'<div class="prepTip">'+speech(adv,advisorHireQuote(pct,tried),'군사')+'</div>':'')+pair+sub('사절 '+offName(who)+' · 매력 '+ability(who,4)+(adv?' · 군사 보좌 +'+advFx(S.me).hire+'%p':'')+(other?' · 상대 우호 −12':'')+(S.hireLog[id]?.tries?' · 재방문 보너스 +'+Math.min(S.hireLog[id].tries*5,15)+'%p':''),'dim'),
 '<div class="rangeTitle"><span>성공률 <b>'+pct+'%</b></span><small>'+money(g)+' / '+fmt(S.gold)+' · 명령 1</small></div>'+btn('hire '+id+' '+j+' '+Number(bonus),cause||'등용 제안','primary',!!cause),'people 1 '+Number(other),'audience',true)
}
actions.hire=(id,j,k)=>{
 const a=processOffer(S.sel,+j,+id,+k===1)
 if(!a)return
 const {win,g,sender,i}=a
 id=+id;j=+j
 saveGame();paintWorld();chime(win)
 const verdict=win?'등용 성공':'등용 실패'
 const msg=win?fullName(id)+' 장수가 '+wn(i)+'에 합류했습니다.':'다음 달부터 다시 제안할 수 있습니다. 재방문하면 성공률이 오릅니다.'
 const result='<div class="respond '+(win?'accept':'reject')+'"><div class="stagePicture" style="background-image:linear-gradient(0deg,#12262a 0%,#081a1b77 80%),url('+art.town+')\">'+face(id,'talkLarge')+'<div class="verdict">'+verdict+'</div></div><div class="reply"><b>'+fullName(id)+'</b><p>'+answerLine(id,win,j!==i)+'</p></div>'+sub(msg,'center')+sub('사절 '+offName(sender)+' · 금 −'+fmt(g)+' · 명령 −1','center dim')+'</div>'
 sheet('교섭 결과',result,row(btn('people 1 '+Number(j!==i),'등용 목록'),btn('close','확인','primary')),'','replySheet')
}
let freeTab=1
actions.findFree=(term='')=>{
 const here=mine(),all=S.c.flatMap((c,i)=>c.free.map(h=>({h,i})))
 const weight=i=>ours(i)?0:here.some(j=>adj[j].includes(i))?1:2
 all.sort((a,b)=>weight(a.i)-weight(b.i)||a.i-b.i||a.h-b.h)
 sheet('발견 인재 일람','<div class="filter"><input type="search" placeholder="장수, 특기, 도시 검색" aria-label="발견 인재 검색"></div><div id="freeSearch"></div>',btn('people 1','등용 목록으로','primary'),'people 1','tall')
 function fill(){
  const key=$('.filter input').value.trim(),set=all.filter(({h,i})=>[fullName(h),wn(i),lord(h).role,...lord(h).k.map(k=>DB.skills[k][0])].join(' ').includes(key))
  $('#freeSearch').innerHTML=head('발견한 인재 '+set.length+'명','아군과 인접 도시 우선')+sub('아직 발견하지 못한 인재는 이 목록에 나오지 않습니다. 인사 탐색으로 도시를 살펴보세요. 아군 도시에서 발견한 인재는 바로 교섭할 수 있습니다.','dim')+(set.map(({h,i})=>btn('visitFree '+i+' '+h,face(h)+'<div class="grow"><b>'+fullName(h)+'</b> '+tags(lord(h).k)+'<small>'+ageText(h)+' · '+wn(i)+' · '+(ours(i)?'아군':faction(city(i).o))+'</small></div><span class="'+(ours(i)?'jade':'muted')+'">'+(ours(i)?'교섭':'위치')+'</span>'+ic('next'),'line candidate')).join('')||'<div class="tabEmpty"><b>발견한 인재가 없습니다</b>인사 탐색으로 아직 모습을 드러내지 않은 인재를 찾아보세요.</div>')
  $('.inside').scrollTop=0
 }
 $('.filter input').oninput=fill;fill()
}
actions.visitFree=(i,id)=>{actions.jump(+i);if(ours(+i))actions.offer(+id,+i)}

;
const seasons=['봄','여름','가을','겨울'],season=()=>Math.floor((currentMonth()+9)%12/3),toneSeason=()=>['#efb5a7','#83dcbe','#f6c06d','#afd5f4'][season()]
const boons=['내정 수치 상승량 +25%','등용 확률 +10%p (상한 적용)','아군 일반 공격력 +10%','기술 연구비 −15%']
const orders3=[
 ['민생 안정','내정으로 도시 능력치 향상',35,950,750],
 ['인재 초빙','장수 등용 성공',1,800,1400],
 ['백전백승','공략전 또는 방어전 승리',1,1250,1600],
 ['학문 진흥','기술 개발',2,1450,500]
]
function values3(){return [S.civilPoints||0,Object.values(S.hireLog).filter(x=>x.tries===0).length,S.wins,S.study.reduce((a,b)=>a+b,0)]}
function mandate(){
 let m=S.goal
 if(!m||!Number.isInteger(m.i)||!orders3[m.i]||!Number.isInteger(m.base)||!Number.isInteger(m.end)||m.end<S.turn)return null
 const [title,desc,n,g,r]=orders3[m.i],v=clamp(values3()[m.i]-m.base,0,n)
 return{title,desc,n,g,r,v,won:v>=n}
}
function honor(){
 const m=mandate()
 if(!m||!m.won||S.goal.paid)return ''
 S.goal.paid=true;S.gold+=m.g;S.rice+=m.r;S.merit=(Number(S.merit)||0)+1
 const t='대업 달성 · '+m.title+'　금 +'+fmt(m.g)+' · 군량 +'+fmt(m.r)
 note(t)
 if(typeof document.createElement==='function'){
  const a=document.createElement('div');a.className='reward3';a.innerHTML='<small>◆　대업 달성　◆</small><strong>'+m.title+'</strong>금 +'+fmt(m.g)+'　군량 +'+fmt(m.r)
  document.body.append(a);setTimeout(()=>a.remove(),2700)
 }
 return t
}
const goalText=()=>{const m=mandate();return m?(S.goal.paid?'대업 달성 · '+m.title:m.title+'　'+m.v+' / '+m.n+'　남은 '+(S.goal.end-S.turn+1)+'개월'):'이번 계절의 목표 선택'}
function studyBlock(){
 const left=3-currentMonth()%3-Number(S.studyTurn===S.turn||S.ap<1)
 if(S.study.reduce((n,v)=>n+5-v,0)<2)return '남은 기술이 2개 미만입니다.'
 return left<2?'이번 계절 연구 가능 횟수 '+left+'회 · 다음 계절에 선택하세요.':''
}
actions.objectives=()=>{
 const m=mandate()
 sheet('군주의 대업',bannerArt(art.cover,fullName(S.me)+'군 · 공적 '+(Number(S.merit)||0)+'회','목표를 고르면 계절 내내 혜택이 적용됩니다. 달성하면 아래의 금과 군량도 받습니다.')+head(seasons[season()]+'의 목표',m?'진행 상황':'선택 후 계절이 끝날 때까지 유지')+
 orders3.map(([t,d,n,g,r],i)=>btn('goal '+i,skillIcon(['leaf','people','war','book'][i])+'<div class="grow"><b>'+t+'</b>'+(!m&&i===3&&studyBlock()?'<small class="stopReason">'+studyBlock()+'</small>':'')+'<small class="jade">'+boons[i]+'</small><small>'+d+' '+n+'</small><small>보상　'+money(g)+'　'+rice(r)+'</small></div>'+(m&&S.goal.i===i?(S.goal.paid?'달성':m.v+' / '+n):m?'':ic('next')),'line suggestion '+(m&&S.goal.i===i?'current':''),!!m||i===3&&!!studyBlock())).join('')+sub('공적 3회와 6회에 다음 달부터 명령 +1씩 (최대 9회). 목표는 선택한 시점부터 계산합니다. 봄은 3월, 여름은 6월, 가을은 9월, 겨울은 12월에 시작합니다.'),btn('close','지도 복귀','primary'))
}
actions.goal=n=>{
 if(mandate()||!orders3[+n]||+n===3&&studyBlock())return
 S.goal={i:+n,base:values3()[+n],end:S.turn+2-currentMonth()%3,paid:false}
 note('대업 선포 · '+goalText());S.tip=0;saveGame();hide();paintWorld();cue('gong');toast(goalText())
}
const affairs=[
 ['흉년을 피해 온 사람들','성문 앞에 피란민들이 모였습니다. 정착할 농토를 내리시겠습니까?', ['농지를 개간한다','군량 −900 · 농업 +9',0,-900,'ag',9],['의용대를 꾸린다','금 −400 · 병력 +1,500',-400,0,'n',1500]],
 ['비단 장수의 제안','강을 건너온 상단이 성 안에 큰 시장을 열고 싶다고 합니다.', ['시장 자리를 내준다','금 −500 · 상업 +12',-500,0,'com',12],['통행세를 걷는다','금 +850 · 민심 −7',850,0,'order',-7]],
 ['퇴역 장군의 청원','노장이 사병들을 데리고 찾아와 국경 수비를 맡겠다고 합니다.', ['교관으로 맞는다','금 −550 · 훈련 +14',-550,0,'dr',14],['성벽을 보강한다','군량 −780 · 성벽 +18',0,-780,'wall',18]],
 ['창고에 쌓인 곡식','상인들이 곡식을 높은 값에 사겠다고 합니다. 백성들도 진휼을 기다립니다.', ['곡식을 판다','군량 −1,200 · 금 +700',700,-1200,'order',0],['곳간을 연다','군량 −850 · 민심 +12',0,-850,'order',12]],
 ['북방의 말 장수','초원의 상단이 군마를 들여왔습니다. 마구간과 교역소 중 어디로 보내시겠습니까?', ['군마를 사들인다','금 −760 · 병력 +2,200',-760,0,'n',2200],['교역소를 세운다','금 −350 · 상업 +7',-350,0,'com',7]],
 ['장마 뒤의 제방','둑이 무너져 논밭으로 물이 들고 있습니다. 누구에게 복구를 맡기시겠습니까?', ['군사를 동원한다','병력 −400 · 농업 +15',0,0,'ag',15,-400],['일꾼을 고용한다','금 −450 · 민심 +9',-450,0,'order',9]]
]
function auditMonth(){
 const r=S.report
 if(!r)return
 const i=mine().includes(r.i)?r.i:mine()[0],f=Number.isInteger(r.event)?affairs[r.event]:null
 const w=S.pending||S.warn
 const changes=(Array.isArray(r.news)?r.news:[]).filter(x=>typeof x==='string'&&!/[<>&]/.test(x))
 const warning=w?'<div class="invasion">'+ic('war')+' '+wn(w.to)+' · '+faction(w.enemy)+(S.pending?' 침공 중':' 침공 예고')+'</div>':''
 let h='<div class="monthHero" style="--season:'+toneSeason()+';background-image:linear-gradient(90deg,#101620ed,#1018202d),url('+art.town+')"><small>'+['春','夏','秋','冬'][season()]+'　'+seasons[season()]+'의 군정 보고</small><h2>'+today()+'</h2><p>명령 '+S.ap+'회 충전　·　영지 '+mine().length+'곳</p></div>'+warning+
 '<div class="ledger">'+[['금',r.g,S.gold],['군량',r.r,S.rice],['병력',r.n,army(S.me)]].map(([t,v,z])=>metric(t+' '+fmt(z),signed(z-(Number(v)||0)),z>=v?'jade':'loss')).join('')+'</div>'+
 changes.map(x=>'<p class="dispatch'+(/^재해|떠났습니다|충성 60/.test(x)?' ill':'')+'">'+x+'</p>').join('')
 if(f)h+=head(f[0],wn(i))+speech(advisorId(S.me)||best(i,2)||S.me,f[1],advisorId(S.me)?'군사':'군의')+f.slice(2).map(([title,desc,g,r,k,v,b=0],j)=>btn('resolve '+j,'<div class="grow"><b>'+title+'</b><small>'+(v>0&&k!=='n'?desc.replace('+'+v,'+'+Math.min(v,100-city(i)[k])):desc)+'</small></div>'+ic('next'),'line decision',S.gold+g<0||S.rice+r<0||city(i).n+b<1||v>0&&k!=='n'&&city(i)[k]>=100||v<0&&city(i)[k]<-v)).join('')
 const gone=f&&affairMeta[r.event].skip
 if(crownReady())h+=btn('crown',skillIcon('star')+'<div class="grow"><b>천명을 살필 때입니다</b><small>새로운 칭호나 결말을 고를 수 있습니다.</small></div>'+ic('next'),'line suggestion')
 if(!f)h+=head('이번 달의 방침')+sub(S.pending?'수비 부대를 정비하고 적의 진격을 막으십시오.':goalText())
 sheet('월간 군보',h,btn('resolve skip',S.pending?'방어전으로':f?gone?gone[0]:'이번 제안 넘기기':'확인 · '+currentMonth()+'월 시작','primary'),'lock','monthPage')
}
actions.resolve=j=>{
 const r=S.report;if(!r)return
 let msg=''
 if(j!=='skip'){
  const c=city(r.i),o=affairs[r.event]?.[2+Number(j)]
  if(!o||!ours(r.i))return
  const [t,desc,g,food,k,v,b=0]=o
  if(S.gold+g<0||S.rice+food<0||c.n+b<1||v<0&&c[k]<-v||v>0&&k!=='n'&&c[k]>=100)return
  const delta=applyAffair(r,o.slice(1))
  if(o[8]==='item')findItem('보물상에게서 삼')
  if(o[7]&&o[7].length)S.chain.push({e:o[7][0],t:S.turn+o[7][1],i:r.i})
  msg=wn(r.i)+' · '+t+'  '+(v>0&&k!=='n'?desc.replace('+'+v,'+'+delta):desc);note(msg);cue('coins')
 }
 else if(affairMeta[r.event]?.skip&&ours(r.i)){const k=affairMeta[r.event].skip;applyAffair(r,k);msg=wn(r.i)+' · '+k[0];note(msg)}
 delete S.report;hide();saveGame();paintWorld();showPriority()
 if(msg)toast(msg)
}
function monthAdvance(){
 if(S.report||S.pending||S.battle||S.over)return showPriority()
 hide()
 const prev=S.sel,old=today(),before={g:S.gold,r:S.rice,n:army(S.me)},goal=mandate()
 let lateReward=''
 passMonth(()=>{lateReward=honor()});S.tip=0
 if(!S.over){
  let news=S.log.filter(([d])=>d===today()).map(a=>a[1]).reverse().filter(x=>!x.startsWith('척후')&&!x.startsWith('새로운')&&x!==S.summary)
  let special=S.summary.split('  ·  ').slice(2).join(' ').split(' 인재의 기척')[0].split(' 위임')[0].trim()
  if(goal&&!mandate())news.unshift('지난 계절 · '+goal.title+(S.goal.paid?' 달성':' 기한 종료'))
  if(special)news.unshift(special)
  if(lateReward)news.unshift(lateReward)
  news=[...new Set([...news,...S.monthly])]
  if(!news.length)news.push('국경에 큰 변화가 없습니다. 내정과 군비를 정비할 때입니다.')
  const ev=S.pending?null:pickAffair()
  S.report={...before,i:ev?ev.i:S.sel,news,event:ev?ev.e:null}
 }
 saveGame();paintWorld();if(prev!==S.sel)centerMap(S.sel)
 cue('gong');showPriority()
 const flash=document.createElement('div');flash.className='timeFlash';flash.style.setProperty('--season',toneSeason())
 flash.innerHTML='<div><small>'+old+'　→　'+seasons[season()]+'</small><strong>'+today()+'</strong></div>'
 document.body.append(flash);setTimeout(()=>flash.remove(),1090)
}

;
// ── 4.4 일기토 ────────────────────────────────────────────────────────
const wounded=id=>(S?.wound?.[id]||0)>(S?.turn??0)
const J=(w,a,b)=>{const n=(String(w).charCodeAt(String(w).length-1)-44032)%28;return w+(n>0?a:b)}
const duelMoves=[['강공','sword','필살의 준비 동작을 끊습니다'],['방어','shield','강공을 받아 넘기고 되칩니다'],['필살','star','방어를 뚫고 큰 피해를 줍니다']]
const duelTells=['무기를 높이 치켜들고 곧장 말을 몰아 옵니다.','고삐를 당기며 무기를 몸 앞으로 세웁니다.','숨을 고르며 단 한 번의 틈을 노립니다.']
const beatsMove=(a,b)=>a===(b+1)%3
let duel=null
const duelRange=360
function duelFoe(B,u){
 if(!u||!living(u)||!u.h||u.dl)return null
 return party(B,1).filter(v=>v.h&&!v.dl&&!walled(B,v)&&!veiled(B,v,u)&&distance(u,v)<duelRange).sort((a,b)=>distance(u,a)-distance(u,b))[0]||null
}
function duelOdds(my,foe){return clamp(round(58+(ability(foe,1)-ability(my,1))*1.3+(has(foe,'일')?20:0)-(ability(foe,2)>ability(foe,1)+15?30:0)),5,95)}
const readOdds=id=>clamp(round(38+ability(id,2)*.2+(has(id,'일')?8:0)),42,66)
function planFoe(){
 const id=S.battle.u[duel.v].h,m=ability(id,1),w=ability(id,2)
 const p=m>w+15?[.48,.2,.32]:w>m+10?[.24,.48,.28]:[.34,.33,.33]
 if(duel.hp[1]<45){p[2]+=.15;p[1]-=.08}
 const r=Math.random();duel.plan=r<p[0]?0:r<p[0]+p[1]?1:2
 duel.tell=rnd(100)<readOdds(S.battle.u[duel.u].h)?duel.plan:(duel.plan+1+rnd(2))%3
}
function startDuel(u,v){
 const B=S.battle;u.dl=1;v.dl=1;B.duels++
 duel={u:u.id,v:v.id,hp:[100,100],r:1,log:[],over:''}
 planFoe();cue('fight');duelSheet()
}
function duelBlow(w,l,move){
 const gap=clamp(1+(ability(w,1)-ability(l,1))*.017,.5,1.75)
 return Math.max(6,round([31,27,42][move]*gap*(has(w,'일')?1.12:1)*(.92+Math.random()*.16)))
}
function duelSheet(){
 const B=S.battle,u=B.u[duel.u],v=B.u[duel.v]
 const side=(x,k)=>'<div class="duelist '+(k?'foe':'')+(duel.hit===k?' struck':'')+'">'+face(x.h,'lg')+'<b>'+offName(x.h)+'</b><small>무력 '+ability(x.h,1)+(has(x.h,'일')?' · 일기토':'')+'</small><span class="duelHp"><i style="width:'+duel.hp[k]+'%"></i></span><small>기력 '+duel.hp[k]+'</small></div>'
 const log=duel.log.map(t=>'<p class="dispatch">'+t+'</p>').join('')
 let body='<div class="duelStage" style="background-image:linear-gradient(#0b151bcc,#0b151b88),url('+groundFor(B.b,B.stance)+')">'+side(u,0)+'<div class="duelMid">'+ic('war')+'<b>'+(duel.over?'승부':duel.r+'합')+'</b></div>'+side(v,1)+'</div>'
 if(duel.over){
  const t={win:'일기토 승리',loss:'일기토 패배',draw:'무승부'}[duel.over]
  body+='<div class="duelEnd '+duel.over+'">'+t+'</div>'+log+sub(duel.over==='win'?J(offName(v.h),'이','가')+' 부상을 입었습니다. 적군의 사기가 크게 꺾였습니다.'+(duel.prize?' '+J(duel.prize,'을','를')+' 손에 넣었습니다!':''):duel.over==='loss'?J(offName(u.h),'이','가')+' 부상을 입고 물러났습니다. 아군의 사기가 흔들립니다.':'두 장수가 서로를 인정하며 말머리를 돌렸습니다.','center')
  sheet('일기토',body,btn('duelEnd','전장으로','primary'),'lock','duelSheet')
 }else{
  body+='<div class="adviceNote"><b>적장의 기색</b> · '+duelTells[duel.tell]+' <small>(간파 확률 '+readOdds(u.h)+'%)</small></div>'
   +'<div class="duelMoves">'+duelMoves.map(([n,k,d],i)=>btn('duelMove '+i,ic(k)+'<b>'+n+'</b><small>'+d+'</small>')).join('')+'</div>'+log
   +sub('강공은 필살을, 필살은 방어를, 방어는 강공을 이깁니다. 3합이 끝나면 남은 기력으로 승부를 가립니다.','dim')
  sheet('일기토',body,btn('duelMove auto','장수에게 맡기기'),'lock','duelSheet')
 }
}
actions.duelMove=m=>{
 if(!duel||duel.over)return
 const B=S.battle,a=B.u[duel.u].h,b=B.u[duel.v].h,auto=m==='auto'
 do{
  const my=auto?(duel.tell+1)%3:+m,foe=duel.plan
  let line='<b>'+duel.r+'합</b> '+duelMoves[my][0]+' 대 '+duelMoves[foe][0]+' · '
  if(my===foe){
   const x=Math.min(duel.hp[0],round(duelBlow(b,a,0)*.42)),y=Math.min(duel.hp[1],round(duelBlow(a,b,0)*.42))
   duel.hp[0]-=x;duel.hp[1]-=y;duel.hit=2;line+='무기가 맞부딪쳤습니다. 서로 −'+x+' / −'+y
  }else if(beatsMove(my,foe)){const y=Math.min(duel.hp[1],duelBlow(a,b,my));duel.hp[1]-=y;duel.hit=1;line+=offName(b)+' −'+y}
  else{const x=Math.min(duel.hp[0],duelBlow(b,a,foe));duel.hp[0]-=x;duel.hit=0;line+=offName(a)+' −'+x}
  duel.log.unshift(line);duel.r++
  if(!duel.hp[0]||!duel.hp[1]||duel.r>3){const g=duel.hp[0]-duel.hp[1];duel.over=Math.abs(g)<7?'draw':g>0?'win':'loss';settleDuel(duel.over)}
  else planFoe()
 }while(auto&&!duel.over)
 sound(duel.hit===1?620:250,0,.22,.07,'triangle')
 if(duel.over)chime(duel.over!=='loss')
 duelSheet()
}
function settleDuel(r){
 const B=S.battle,u=B.u[duel.u],v=B.u[duel.v]
 S.duels??=[0,0]
 if(r==='draw'){u.mor=Math.min(100,u.mor+8);v.mor=Math.min(100,v.mor+8);pushLog(B,'일기토 무승부');return}
 const w=r==='win'?u:v,l=r==='win'?v:u
 S.duels[r==='win'?0:1]++
 S.wound[l.h]=S.turn+3
 w.mor=Math.min(100,w.mor+25);w.buff=Math.max(w.buff,8);l.mor=Math.max(6,l.mor-42);l.stun=Math.max(l.stun,2)
 for(const x of party(B,w.t))if(x!==w)x.mor=Math.min(100,x.mor+8)
 for(const x of party(B,l.t))if(x!==l)x.mor=Math.max(4,x.mor-13)
 if(r==='win')gain(u.h)
 if(r==='win'&&gearOf(v.h).list.length&&rnd(2)){const t=gainItem(choose(gearOf(v.h).list),offName(v.h)+'에게서 일기토로 얻음');duel.prize=t.name}
 note('일기토 · '+offName(u.h)+' 대 '+offName(v.h)+' · '+(r==='win'?'승리':'패배'))
 if(r==='win'&&ability(v.h,1)>=88)chron(wn(B.b)+'에서 '+J(offName(u.h),'이','가')+' 일기토로 '+J(offName(v.h),'을','를')+' 꺾었다.')
 pushLog(B,'일기토 '+(r==='win'?'승리':'패배')+' · '+offName(w.h))
}
actions.duelEnd=()=>{duel=null;hide();lastTick=performance.now();if(party(S.battle,0).length&&party(S.battle,1).length)saveGame();refreshField()}
actions.duel=()=>{
 const B=S.battle,u=B?.u[chosen];if(!B||!u)return
 if(B.duels>=2)return banner('한 전투에서 일기토는 두 번까지입니다')
 if(u.dl)return banner(squadTitle(u)+' · 이 전투에서는 이미 일기토에 나섰습니다')
 const v=duelFoe(B,u);if(!v)return banner('일기토를 걸 적장이 가까이 없습니다')
 const p=duelOdds(u.h,v.h)
 sheet('일기토 신청','<div class="duelStage" style="background-image:linear-gradient(#0b151bcc,#0b151b88),url('+groundFor(B.b,B.stance)+')">'+[u,v].map((x,k)=>'<div class="duelist '+(k?'foe':'')+'">'+face(x.h,'lg')+'<b>'+offName(x.h)+'</b><small>무력 '+ability(x.h,1)+' · 지력 '+ability(x.h,2)+'</small></div>').join('<div class="duelMid">'+ic('war')+'</div>')+'</div>'+sub('적장이 응할 가능성 '+p+'%. 거절하면 적 부대의 사기가 14 떨어집니다. 이기면 적군 전체의 사기가 꺾이고 적장은 부상을 입습니다. 지면 반대로 됩니다.')+sub('부상한 장수는 석 달 동안 통솔과 무력이 10씩 낮아집니다.','dim'),row(btn('close','그만두기'),btn('duelGo '+u.id+' '+v.id,'신청한다','primary')))
}
actions.duelGo=(a,b)=>{
 const B=S.battle,u=B?.u[+a],v=B?.u[+b]
 if(!u||!v||u.dl||v.dl||!living(u)||!living(v)||B.duels>=2)return actions.close()
 if(rnd(100)<duelOdds(u.h,v.h))return startDuel(u,v)
 u.dl=1;v.mor=Math.max(6,v.mor-14);u.mor=Math.min(100,u.mor+6);hide();lastTick=performance.now()
 shout(B,offName(v.h)+' 일기토 거절 · 적 사기 하락');refreshField()
}
// 무예에 자신 있는 적장이 먼저 도전하기도 한다.
function foeChallenge(B){
 if(B.foeDuel||B.duels>=2||B.time<6||Math.random()>.012)return
 const v=party(B,1).filter(x=>x.h&&!x.dl&&!walled(B,x)&&(has(x.h,'일')||ability(x.h,1)>=88)).sort((a,b)=>ability(b.h,1)-ability(a.h,1))[0]
 if(!v)return
 const u=party(B,0).filter(x=>x.h&&!x.dl&&distance(x,v)<duelRange).sort((a,b)=>ability(b.h,1)-ability(a.h,1))[0]
 if(!u)return
 B.foeDuel=1;cue('defend')
 sheet('적장의 도전',speech(v.h,has(v.h,'일')?'거기 장수는 이름을 밝혀라! 나와 겨룰 자가 있으면 앞으로 나서라!':'병사들의 피를 더 흘릴 것 없다. 장수끼리 승부를 가리자!',faction(B.def?city(B.a).o:city(B.b).o))+sub(offName(u.h)+' 무력 '+ability(u.h,1)+' · '+offName(v.h)+' 무력 '+ability(v.h,1)+'. 거절하면 '+offName(u.h)+' 부대의 사기가 12 떨어집니다.'),row(btn('duelNo '+u.id,'거절한다'),btn('duelYes '+u.id+' '+v.id,'응한다','primary')),'lock')
}
actions.duelNo=a=>{const B=S.battle,u=B.u[+a];u.mor=Math.max(6,u.mor-12);hide();lastTick=performance.now();shout(B,'일기토 거절 · '+offName(u.h)+' 사기 하락');refreshField()}
actions.duelYes=(a,b)=>{const B=S.battle,u=B.u[+a],v=B.u[+b];if(!living(u)||!living(v))return actions.duelEnd();startDuel(u,v)}

// ── 4.4 충성 ──────────────────────────────────────────────────────────
function loyaltyMonth(){
 const news=[]
 for(const i of mine())for(const id of city(i).h.slice()){
  if(id===S.me||id>=CAND)continue
  const bond=tie(S.me,id);if(bond&&bond[2]>0)continue
  let drop=1
  if(S.duties?.[id]||S.served?.[id])drop=0
  else if((rankOf(id)||advisorId(S.me)===id||city(i).governor===id||S.title)&&S.turn%2)drop=0
  else if(affinity(id)[1]<0&&S.turn%3===0)drop=2
  if(bond&&bond[2]<0)drop++
  if(drop)S.loyal[id]=Math.max(0,loyalty(id)-loyOf(id)-drop)
  const L=loyalty(id)
  if(L>=45||city(i).h.length<2||rnd(100)>=6+(45-L)*1.5)continue
  const c=city(i),out=adj[i].filter(j=>city(j).o&&!ours(j)&&!pact(city(j).o)),to=out.length&&rnd(2)?choose(out):-1
  c.h.splice(c.h.indexOf(id),1);if(c.governor===id)c.governor=0
  delete S.ranks[id];if(advisorId(S.me)===id||+S.advisor[S.me]===id)delete S.advisor[S.me]
  delete S.loyal[id]
  if(to<0){c.free.unshift(id);S.discovered[id]=S.turn}else city(to).h.push(id)
  const msg=J(fullName(id),'이','가')+' 세력을 떠났습니다 · '+(to<0?wn(i)+' 재야':faction(city(to).o)+' 투항')
  news.push(msg);note(msg);chron(J(fullName(id),'이','가')+' 곁을 떠났다.')
 }
 sanitizeCourts()
 const low=myOfficers().filter(id=>loyalty(id)<60).length
 if(low)news.push('충성 60 미만 장수 '+low+'명 · 인사의 포상에서 마음을 달래십시오.')
 return news
}
const bulkReward=()=>{
 const all=rewardList(100),pay=Math.min(all.length,Math.floor(S.gold/250))
 if(!all.length)return ''
 return btn('rewardAll 100','<span class="bulk">'+(pay<all.length&&pay?'충성 낮은 순으로 '+pay+'명 포상':'모두 포상 · '+all.length+'명')+'<small>금 '+fmt((pay||all.length)*250)+(pay<all.length?' · 대상 '+all.length+'명 전원은 금 '+fmt(all.length*250):'')+'</small></span>','primary bulkAll',!pay)
  +(all.length>3?row(...[70,85].map(n=>{const r=rewardList(n);return btn('rewardAll '+n,'<span class="bulk">충성 '+n+' 미만 · '+r.length+'명<small>금 '+fmt(r.length*250)+'</small></span>','outline',!r.length||S.gold<250)})):'')
}
const rewardList=n=>myOfficers().filter(id=>id!==S.me&&loyalty(id)<n&&!S.rewards?.[id]).sort((a,b)=>loyalty(a)-loyalty(b))
actions.rewardAll=n=>{
 n=+n;if(![70,85,100].includes(n))return
 const list=rewardList(n).slice(0,Math.floor(S.gold/250));if(!list.length)return toast(S.gold<250?'금이 부족합니다.':'대상 장수가 없습니다.')
 for(const id of list){S.gold-=250;S.loyal[id]=clamp(Math.min(100,loyalty(id)+10)-loyOf(id),0,100);(S.rewards??={})[id]=1}
 const msg='일괄 포상 · '+list.length+'명 · 금 −'+fmt(list.length*250)
 note(msg);saveGame();paintWorld();toast(msg);actions.people(4)
}

// ── 4.4 천명 · 항복 권고 · 군단 ───────────────────────────────────────
function chron(t){
 S.chron??=[];S.chron.push([today(),t]);if(S.chron.length>70)S.chron.splice(8,1)
}
const titleName=()=>S.title>1?(S.path==='han'?'한의 승상':'새 왕조의 천자'):S.title?'왕':'군웅'
const crownNeed=[14,26,36]
const crownCost=[3000,6000]
function crownWhy(){
 const n=mine().length
 const t=S.title||0,wait=(t===1?12:6)-(S.turn-(S.titleAt||0))
 if(n<crownNeed[t])return '영지 '+crownNeed[t]+'곳이 필요합니다. 현재 '+n+'곳'
 if(!t&&S.wins<10)return '전투에서 10번 이겨야 합니다. 현재 '+S.wins+'번'
 if(t&&wait>0)return (t===1?'왕위에 오른':'천명을 받든')+' 지 '+(t===1?12:6)+'개월이 지나야 합니다. '+wait+'개월 남음'
 if(t>1)return ''
 return S.gold<crownCost[S.title||0]?'금 '+fmt(crownCost[S.title||0])+'이 필요합니다.':''
}
const canTriad=()=>S.turn>=96&&mine().length>=12&&listLords().length===3
const crownReady=()=>!crownWhy()||canTriad()
actions.crown=()=>{
 const n=mine().length,t=S.title||0,why=crownWhy()
 const step=(k,name,need,body)=>'<div class="stage '+(t>k||S.over?'learned':t===k?'nextStage':'')+'"><span>'+(t>k?ic('check'):k+1)+'</span><div class="grow"><b>'+name+'</b><small>'+body+'</small></div><em>'+need+'</em></div>'
 let h=bannerArt(art.cover,fullName(S.me)+' · '+titleName(),'영지 '+n+' / '+cities.length+'곳 · 귀순한 세력 '+(S.yielded||0)+'곳')
  +step(0,'왕위에 오르다','영지 14 · 10승','매월 명령 +1 · 휘하 장수의 충성 하락 절반 · 항복 권고 +9%p')
  +step(1,'천명을 받들다','영지 26 · 1년 뒤','새 왕조를 열거나 한실을 다시 세웁니다')
  +step(2,'천하 통일 선포','영지 36 · 반년 뒤','남은 세력이 모두 고개를 숙이고 이야기가 끝납니다')
 let foot=btn('close','지도 복귀')
 if(t===0)foot=(why?sub(why,'center'):'')+row(btn('close','돌아가기'),btn('crownGo king','왕위에 오른다 · 금 3,000','primary',!!why))
 else if(t===1){
  h+=head('어느 길을 걷겠습니까','한 번 정하면 바꿀 수 없습니다')
   +btn('crownGo new','<div class="grow"><b>새 왕조를 연다</b><small>아군 공격력 +4% · 항복 권고 +20%p · 모든 세력 우호 −15</small></div>'+ic('next'),'line decision',!!why)
   +btn('crownGo han','<div class="grow"><b>한실을 다시 세운다</b><small>매월 모든 영지 민심 +1 · 휴전 성공 +20%p · 항복 권고 +10%p</small></div>'+ic('next'),'line decision',!!why)
  foot=(why?sub(why,'center'):sub('비용 금 6,000','center'))+btn('close','돌아가기')
 }else foot=(why?sub(why,'center'):'')+row(btn('close','돌아가기'),btn('crownGo unify','천하 통일을 선포한다','primary',!!why))
 if(canTriad())h+=head('천하 삼분')+sub('여덟 해가 넘는 싸움 끝에 세 세력만 남았습니다. 솥발처럼 나란히 서는 결말을 고를 수 있습니다.')+btn('crownGo triad','<div class="grow"><b>천하 삼분의 맹약을 맺는다</b><small>세 세력이 국경을 지키며 이야기를 마칩니다</small></div>'+ic('next'),'line decision')
 sheet('천명',h,foot)
}
actions.crownGo=k=>{
 if(S.over||S.battle)return
 const t=S.title||0
 if(k==='triad'){if(!canTriad())return;chron('세 세력이 맹약을 맺고 천하를 나누었다.');S.over='천하 삼분'}
 else if(k==='unify'){if(t<2||crownWhy())return;chron('천하 통일을 선포했다. 남은 '+(listLords().length-1)+'개 세력이 무릎을 꿇었다.');S.over='천하 통일'}
 else{
  if(crownWhy()||(k==='king')!==(t===0)||t>1)return
  S.gold-=crownCost[t];S.title=t+1;S.titleAt=S.turn
  if(k==='king')chron(fullName(S.me)+', 왕위에 올랐다.')
  else{S.path=k==='han'?'han':'new';if(k==='new')for(const f of Object.keys(S.favor))S.favor[f]=Math.max(0,S.favor[f]-15);chron(k==='han'?'한실을 다시 세우겠다고 천하에 알렸다.':'새 왕조를 열고 천자의 자리에 올랐다.')}
  note('천명 · '+titleName());S.ap=Math.min(maxAP(),S.ap+(k==='king'?1:0))
 }
 saveGame();paintWorld();chime()
 if(S.over)return showPriority()
 actions.crown()
}
const yieldRatio=f=>army(S.me)/Math.max(1,army(f))
function yieldWhy(f){
 if(mine().length<12)return '영지 12곳을 거느리면 권고할 수 있습니다.'
 if(count(f)>3)return '도시 3곳 이하인 세력에만 권고할 수 있습니다.'
 if(S.turn<(S.yieldAt||0))return '얼마 전 귀순한 세력을 추스르는 중입니다. '+(S.yieldAt-S.turn)+'개월 뒤 가능'
 if(!mine().some(i=>adj[i].some(j=>city(j).o===f)))return '국경이 맞닿은 세력에만 권고할 수 있습니다.'
 if(S.yieldTry?.[f]>S.turn-3)return '거절당한 지 석 달이 지나야 다시 권고할 수 있습니다.'
 if(yieldRatio(f)<5)return '아군 총병력이 상대의 5배를 넘어야 합니다.'
 return canPay(1000)
}
const yieldOdds=f=>clamp(round((yieldRatio(f)-5)*2.2+(3-count(f))*7+(S.favor[f]||0)*.24+(S.title?9:0)+(S.path==='new'?20:S.path==='han'?10:0)+advFx(S.me).treaty*.6-(lord(f).v[0]+lord(f).v[4]-140)*.3),5,75)
actions.yield=f=>{
 f=+f;const why=yieldWhy(f);if(why)return toast(why)
 const pct=yieldOdds(f),name=faction(f);if(!pay(1000))return
 S.yieldTry[f]=S.turn;gain(envoy())
 if(rnd(100)>=pct){
  S.favor[f]=Math.max(0,(S.favor[f]||0)-10)
  note(name+' 항복 권고 거절');saveGame();paintWorld();chime(false)
  return sheet('항복 권고',speech(f,choose(['내 비록 땅이 좁으나 무릎은 넓은 줄 아시오? 돌아가시오.','성이 남아 있는 한 깃발을 내리지 않겠소.','조상을 볼 낯이 없어 그 말은 따를 수 없소.']),name)+sub('우호 −10 · 석 달 뒤에 다시 권고할 수 있습니다.'),row(btn('talk '+f,'외교로'),btn('close','지도 복귀','primary')))
 }
 const got=lands(f),men=got.reduce((n,i)=>n+city(i).h.length,0)
 for(const i of got){
  const c=city(i)
  for(const id of c.h){S.loyal[id]=id===f?66:72;delete S.ranks[id]}
  c.o=S.me;c.governor=0;c.policy=1;c.n=Math.max(500,unit(c.n*.8));c.order=Math.max(45,c.order)
 }
 delete S.advisor[f];delete S.pacts[f];delete S.favor[f];S.yielded=(S.yielded||0)+1;S.yieldAt=S.turn+4
 if(!validRaid(S.warn))S.warn=null
 sanitizeCourts();checkEnd()
 note(name+' 항복 · 도시 '+got.length+'곳 · 장수 '+men+'명 합류');chron(J(fullName(f),'이','가')+' 싸우지 않고 귀순했다.')
 saveGame();paintWorld();chime()
 sheet('귀순','<div class="result good" style="background-image:linear-gradient(0deg,#0b171bd9,#08171f63),url('+art.town+')"><div>귀순</div><h2>'+name+'</h2></div>'+speech(f,'백성을 더 다치게 할 수 없소. 이 인수를 받아 주시오.','')+sub(got.map(wn).join(', ')+' · 장수 '+men+'명이 합류했습니다. 새 영지는 농상 위임으로 두었습니다.'),btn('close','확인','primary'))
}
// 군단은 자신에게 맡긴 도시만 쓰며 군주의 명령을 소모하지 않는다.
const legionOf=i=>(S.legions||[]).find(L=>L.c.includes(i))
const legionMax=()=>mine().length>=24?3:mine().length>=16?2:mine().length>=10?1:0
let leg=null
const legionFoes=()=>listLords().filter(f=>f!==S.me&&mine().some(i=>adj[i].some(j=>city(j).o===f)))
actions.legions=()=>{
 const max=legionMax(),L=S.legions||[]
 sheet('군단',commandHead()+sub('군단장에게 도시와 목표를 맡기면 매달 스스로 병력을 모으고 싸웁니다. 군주의 명령은 쓰지 않고 금과 군량은 함께 씁니다. 영지 10곳, 16곳, 24곳에서 군단을 하나씩 더 둘 수 있습니다.')+head('편성한 군단',L.length+' / '+max)
  +L.map((x,k)=>btn('legionEdit '+k,face(x.g)+'<div class="grow"><b>'+fullName(x.g)+' 군단</b><small>목표 '+(x.to?faction(x.to):'수비와 내정')+' · 도시 '+x.c.filter(ours).length+'곳 · 병력 '+fmt(x.c.filter(ours).reduce((n,i)=>n+city(i).n,0))+'</small></div>'+ic('next'),'line')).join('')
  +(L.length?'':sub('아직 군단이 없습니다.')),row(btn('close','지도 복귀'),btn('legionEdit new',ic('plus')+'군단 편성','primary',L.length>=max)))
}
actions.legionEdit=k=>{
 const L=S.legions||[]
 if(k==='new'){
  if(L.length>=legionMax())return
  const foes=legionFoes().sort((a,b)=>army(a)-army(b)),to=foes[0]||0,busy=new Set(L.map(x=>x.g)),home=S.c.findIndex(c=>c.h.includes(S.me))
  const near=mine().filter(i=>i!==home&&!legionOf(i)&&(!to||adj[i].some(j=>city(j).o===to)))
  const c=near.slice();for(const i of near)for(const j of adj[i])if(ours(j)&&j!==home&&!legionOf(j)&&!c.includes(j)&&c.length<7)c.push(j)
  const men=myOfficers().filter(id=>id!==S.me&&!busy.has(id)).sort((a,b)=>(c.includes(S.c.findIndex(x=>x.h.includes(b)))-c.includes(S.c.findIndex(x=>x.h.includes(a))))*200+battleRating(b)-battleRating(a))
  if(!men.length)return toast('군단장으로 세울 장수가 없습니다.')
  leg={k:-1,g:men[0],to,c}
 }else{const x=L[+k];if(!x)return;leg={k:+k,g:x.g,to:x.to,c:x.c.filter(ours)}}
 leg.top=new Set(leg.c)
 legionSheet()
}
function legionSheet(keep=false){
 const busy=new Set((S.legions||[]).filter((_,j)=>j!==leg.k).map(x=>x.g))
 const men=myOfficers().filter(id=>id!==S.me&&!busy.has(id)).sort((a,b)=>battleRating(b)-battleRating(a)).slice(0,60)
 const foes=legionFoes(),open=mine().filter(i=>{const o=legionOf(i);return !o||S.legions.indexOf(o)===leg.k}).sort((a,b)=>leg.top.has(b)-leg.top.has(a))
 sheet('군단 편성',head('군단장')+'<div class="lordInfo">'+face(leg.g)+'<select id="legLead" aria-label="군단장 선택">'+men.map(id=>'<option value="'+id+'" '+(id===leg.g?'selected':'')+'>'+fullName(id)+' · 통 '+ability(id,0)+' 무 '+ability(id,1)+' · '+wn(S.c.findIndex(c=>c.h.includes(id)))+'</option>').join('')+'</select></div>'
  +head('목표')+'<div class="lordInfo"><select id="legTo" aria-label="목표 세력 선택"><option value="0">수비와 내정에 전념</option>'+foes.map(f=>'<option value="'+f+'" '+(f===leg.to?'selected':'')+'>'+faction(f)+' · 도시 '+count(f)+'곳 · 병력 '+fmt(army(f))+(pact(f)?' · 휴전 중':'')+'</option>').join('')+'</select></div>'
  +head('맡길 도시',leg.c.length+'곳 선택')+open.map(i=>btn('legionCity '+i,flag(S.me)+'<div class="grow"><b>'+wn(i)+'</b><small>병력 '+fmt(city(i).n)+' · 무장 '+city(i).h.length+'명 · 접경 '+(adj[i].filter(j=>city(j).o&&!ours(j)).map(j=>fullName(city(j).o)).filter((v,x,a)=>a.indexOf(v)===x).join(', ')||'없음')+'</small></div>'+ic('check'),'line selectable '+(leg.c.includes(i)?'picked':''))).join('')
  +sub('군단은 맡은 도시의 병력이 상대보다 1.35배 많을 때 공격합니다. 점령한 도시도 군단이 이어서 맡습니다.','dim'),
  row(leg.k>=0?btn('legionDrop','해산','dangerBtn'):btn('legions','취소'),btn('legionSave','군단에 맡긴다','primary',!leg.c.length)),'legions','tall',keep)
 $('#legLead').onchange=e=>{leg.g=+e.target.value;legionSheet(true)}
 $('#legTo').onchange=e=>{leg.to=+e.target.value;legionSheet(true)}
}
actions.legionCity=i=>{i=+i;const k=leg.c.indexOf(i);k<0?leg.c.push(i):leg.c.splice(k,1);legionSheet(true)}
actions.legionSave=()=>{
 if(!leg||!leg.c.length||officerLord(leg.g)!==S.me)return
 S.legions??=[];const x={g:leg.g,to:leg.to,c:leg.c.filter(ours)}
 if(leg.k<0){if(S.legions.length>=legionMax())return;S.legions.push(x)}else S.legions[leg.k]=x
 const at=S.c.findIndex(c=>c.h.includes(x.g))
 if(!x.c.includes(at)){
  const to=x.c.slice().sort((p,q)=>(x.to?adj[q].some(j=>city(j).o===x.to)-adj[p].some(j=>city(j).o===x.to):0)*1e6+city(q).n-city(p).n).find(i=>connected(at,i))
  if(to!=null){
   const mv=[x.g,...generals(at).filter(id=>id!==x.g&&id!==S.me)].slice(0,Math.max(1,Math.min(4,city(at).h.length-1)))
   city(at).h=city(at).h.filter(id=>!mv.includes(id));if(mv.includes(city(at).governor))city(at).governor=0;city(to).h.push(...mv)
  }
 }
 note('군단 편성 · '+fullName(x.g)+' · 도시 '+x.c.length+'곳');saveGame();toast(fullName(x.g)+' 군단에 맡겼습니다.');actions.legions()
}
actions.legionDrop=()=>{const x=S.legions[leg.k];if(x){S.legions.splice(leg.k,1);note(fullName(x.g)+' 군단 해산');saveGame()}actions.legions()}
function legionWork(i,k){S.ap++;const m=recordWork(i,k,true);if(!m)S.ap--;return m}
function legionOrders(){
 const out=[]
 S.legions=(S.legions||[]).filter(L=>{const ok=officerLord(L.g)===S.me;if(!ok)out.push('군단장 부재로 군단 하나가 해산되었습니다.');return ok})
 for(const L of S.legions){
  L.c=L.c.filter(ours);const name=fullName(L.g)+' 군단',tell=t=>{out.push(name+' · '+t)}
  if(L.to&&!count(L.to)){tell('목표를 이루어 수비로 전환');L.to=0}
  if(!L.c.length){const at=S.c.findIndex(c=>c.h.includes(L.g));if(legionOf(at))continue;L.c.push(at)}
  let orders=3
  const hot=S.warn?.to
  if(L.to&&!pact(L.to)){
   let pick=null
   for(const a of L.c)for(const b of adj[a]){
    if(a===hot||!access(a,b)||city(b).o!==L.to&&city(b).o!==0)continue
    let ids=generals(a).filter(id=>id!==S.me).slice(0,4);if(ids.length===city(a).h.length)ids=ids.slice(0,-1)
    if(!ids.length)continue
    const n=Math.min(unit(city(a).n*.84),ids.reduce((s,id)=>s+capacity(id),0)),r=n/(city(b).n+400+city(b).wall*12)
    if(n>=1000&&r>=1.35&&S.rice>expense(n,ids)+1500&&(!pick||r>pick.r))pick={a,b,n,ids,r}
   }
   if(pick){
    const keep=S.sel,kinds=pick.ids.map(specialty);if(!kinds.includes(0)&&kinds.length>1)kinds[kinds.length-1]=0
    S.ap++;createBattle(pick.a,pick.b,pick.n,pick.ids,kinds,false,null,kinds.includes(0)&&S.gold>1200?1:0)
    while(!S.battle.over)stepBattle(S.battle,.05)
    const r=settle(S.battle);delete S.result;if(ours(keep))S.sel=keep
    if(r.win&&!L.c.includes(pick.b))L.c.push(pick.b)
    tell(wn(pick.b)+(r.win?' 점령':' 공략 실패')+' · 피해 '+fmt(r.a-r.own));orders--
    if(S.over)return out
   }
   const front=L.c.filter(i=>adj[i].some(j=>city(j).o===L.to)).sort((a,b)=>city(b).n-city(a).n)[0]
   if(front!=null){
    const rear=L.c.filter(i=>i!==front&&i!==hot&&city(i).n>3600&&!adj[i].some(j=>access(j,i))&&connected(i,front)).sort((a,b)=>city(b).n-city(a).n)[0]
    if(rear!=null){
     const m=unit(city(rear).n-1200),x=city(rear),mv=generals(rear).filter(id=>id!==S.me).slice(0,Math.max(0,x.h.length-1)).slice(0,4)
     x.n-=m;city(front).n+=m;x.h=x.h.filter(id=>!mv.includes(id));if(mv.includes(x.governor))x.governor=0;city(front).h.push(...mv)
     tell(wn(rear)+'에서 '+wn(front)+josa(wn(front))+' 병력 '+fmt(m)+' 이동');orders--
    }
    if(orders&&S.gold>2200&&S.rice>3000&&city(front).order>=48&&troopLoad(front,2000).state<2){const m=legionWork(front,'n');if(m){tell(m.replace('위임 · ',''));orders--}}
   }
  }
  while(orders-->0){
   if(S.gold<1500)break
   const i=L.c.filter(ours).sort((a,b)=>Math.min(city(a).order,city(a).com,city(a).ag)-Math.min(city(b).order,city(b).com,city(b).ag)).find(i=>['order','com','ag','wall'].some(k=>!opCalc(k,i).why||S.ap<1&&city(i).used[k]!==S.turn&&city(i)[k]<100&&city(i).h.length))
   if(i==null)break
   const c=city(i),k=['order','com','ag','wall'].filter(k=>c.used[k]!==S.turn&&c[k]<100).sort((a,b)=>c[a]-c[b])[0];if(!k)break
   const m=legionWork(i,k);if(!m)break
   tell(m.replace('위임 · ',''))
  }
 }
 for(const m of out)note(m)
 return out
}

// ── 4.4 월간 사건 ─────────────────────────────────────────────────────
// m 달 · chain 이어지는 사건 · skip 그냥 넘겼을 때 [설명, 금, 군량, 항목, 값, 병력]
const affairMeta=[{m:[10,11,12,1,2]},{m:[3,4,5,6,7,8,9,10]},{},{m:[9,10,11,12,1]},{m:[3,4,5,9,10,11]},{m:[6,7,8],skip:['그대로 둔다 · 농업 −7',0,0,'ag',-7]}]
const moreAffairs=[
 [{m:[3,4]},'씨앗이 모자란 봄','지난겨울을 넘기느라 종자까지 먹어 버린 집이 많습니다. 파종 때를 놓치면 가을이 빕니다.',['관의 종자를 빌려준다','군량 −700 · 농업 +12 · 가을에 소식',0,-700,'ag',12,0,[26,5]],['종자를 사서 나눈다','금 −350 · 농업 +7',-350,0,'ag',7]],
 [{m:[3,4]},'복사꽃 아래의 잔치','성 밖 언덕에 복사꽃이 한창입니다. 장수와 백성이 함께 어울릴 자리를 마련하자는 말이 나옵니다.',['잔치를 연다','금 −400 · 민심 +10',-400,0,'order',10],['꽃놀이 대신 조련한다','군량 −300 · 훈련 +8',0,-300,'dr',8]],
 [{m:[5,6,7],skip:['비를 기다린다 · 농업 −8',0,0,'ag',-8]},'갈라진 논바닥','한 달째 비가 오지 않아 논바닥이 갈라졌습니다. 물길을 찾지 못하면 벼가 마릅니다.',['우물과 보를 판다','금 −600 · 농업 +10',-600,0,'ag',10],['기우제를 올린다','군량 −300 · 민심 +6',0,-300,'order',6]],
 [{m:[6,7,8],skip:['지켜본다 · 민심 −8',0,0,'order',-8]},'역병의 조짐','저잣거리에 열병을 앓는 사람이 늘고 있습니다. 서두르지 않으면 병영까지 번집니다.',['의원을 불러 모신다','금 −700 · 민심 +8 · 뒷날 소식',-700,0,'order',8,0,[27,3]],['성문을 닫고 격리한다','금 −200 · 상업 −6',-200,0,'com',-6]],
 [{m:[7,8,9],skip:['바라만 본다 · 농업 −10',0,0,'ag',-10]},'하늘을 덮은 메뚜기','황충 떼가 서쪽에서 몰려옵니다. 들판의 곡식을 지켜야 합니다.',['군사와 백성이 함께 잡는다','군량 −600 · 민심 +5',0,-600,'order',5],['잡아 온 만큼 상금을 준다','금 −550 · 민심 +7',-550,0,'order',7]],
 [{m:[9,10]},'가을걷이 잔치','올해 농사가 잘되어 창고마다 곡식이 넘칩니다. 백성들이 풍년제를 청합니다.',['군량을 채워 둔다','군량 +1,500',0,1500,'order',0],['백성과 나눈다','군량 −300 · 민심 +14',0,-300,'order',14]],
 [{m:[10,11]},'늦가을의 사냥 대회','장수들이 몸을 풀 겸 큰 사냥을 열자고 합니다. 병사들을 조련할 기회이기도 합니다.',['사냥 대회를 연다','금 −300 · 훈련 +12',-300,0,'dr',12],['그 비용으로 세금을 덜어 준다','군량 −500 · 민심 +8',0,-500,'order',8]],
 [{m:[12,1,2]},'눈 속의 행상단','고갯길에서 행상단이 눈에 갇혔다는 전갈입니다. 날이 저물기 전에 움직여야 합니다.',['구조대를 보낸다','금 −200 · 민심 +6 · 봄에 소식',-200,0,'order',6,0,[28,4]],['버려진 짐만 거둔다','금 +600 · 민심 −9',600,0,'order',-9]],
 [{m:[12,1,2],skip:['참고 견디게 한다 · 훈련 −8',0,0,'dr',-8]},'얼어붙은 병영','솜옷이 모자라 보초를 서던 병사들이 동상에 걸리고 있습니다.',['겨울옷을 지어 입힌다','금 −600 · 훈련 +10',-600,0,'dr',10],['번갈아 고향에 보낸다','병력 −500 · 민심 +10',0,0,'order',10,-500]],
 [{m:[1]},'새해의 하례','새해를 맞아 고을 어른들과 상인들이 성을 찾아왔습니다.',['세찬을 베푼다','금 −300 · 민심 +9',-300,0,'order',9],['상인들의 예물을 받는다','금 +500',500,0,'order',0]],
 [{},'산채의 도적떼','험한 산에 자리 잡은 무리가 길손을 털고 있습니다. 두목은 한때 군졸이었다고 합니다.',['군사를 보내 토벌한다','병력 −500 · 민심 +10',0,0,'order',10,-500],['사람을 보내 달랜다','금 −600 · 병력 +1,500 · 뒷날 소식',-600,0,'n',1500,0,[29,4]]],
 [{},'떠도는 학자들','전란을 피해 온 학자들이 머물 곳을 찾습니다. 글을 가르치거나 관청 일을 도울 수 있다고 합니다.',['서당을 열어 준다','금 −450 · 민심 +8',-450,0,'order',8],['장부 정리를 맡긴다','금 −500 · 상업 +9',-500,0,'com',9]],
 [{},'이름난 대장장이','솜씨로 이름난 대장장이가 화로를 놓을 자리를 청합니다. 무엇을 벼리게 하시겠습니까?',['창과 갑옷을 맡긴다','금 −650 · 훈련 +13',-650,0,'dr',13],['쟁기와 낫을 맡긴다','금 −500 · 농업 +11',-500,0,'ag',11]],
 [{},'세금이 무겁다는 상소','고을 어른들이 함께 이름을 올린 상소가 올라왔습니다.',['세금을 덜어 준다','금 −600 · 민심 +15',-600,0,'order',15],['그대로 거둔다','금 +500 · 민심 −10',500,0,'order',-10]],
 [{skip:['내버려 둔다 · 성벽 −8',0,0,'wall',-8]},'성안의 수상한 그림자','밤마다 성벽 둘레를 살피는 자들이 있습니다. 이웃 세력의 첩자로 보입니다.',['성벽 순찰을 늘린다','금 −300 · 성벽 +9',-300,0,'wall',9],['거짓 소문을 흘린다','금 −450 · 훈련 +9',-450,0,'dr',9]],
 [{},'이웃 고을을 잇는 길','고을 사이의 길이 끊겨 장꾼들이 먼 길을 돌아다닙니다.',['큰길을 새로 닦는다','금 −550 · 상업 +11',-550,0,'com',11],['논길과 다리를 놓는다','군량 −700 · 농업 +10',0,-700,'ag',10]],
 [{m:[4,5,6,7,8,9]},'강가의 고기잡이 마을','고기 떼가 올라와 어부들이 바빠졌습니다. 관에서 거들 일이 있는지 묻습니다.',['배를 빌려 고기를 말린다','금 −400 · 군량 +1,800',-400,1800,'order',0],['어시장을 열어 준다','금 −350 · 상업 +8',-350,0,'com',8]],
 [{},'고향에서 온 편지','먼 고향에서 온 편지에 병영이 술렁입니다. 돌아가고 싶어 하는 병사가 많습니다.',['차례로 돌려보낸다','병력 −700 · 민심 +13',0,0,'order',13,-700],['위문품을 나눈다','금 −450 · 훈련 +9',-450,0,'dr',9]],
 [{m:[9,10,11,12]},'국경의 밀거래','밤마다 소금과 쇠를 실은 수레가 국경을 넘나듭니다.',['엄하게 단속한다','금 +700 · 상업 −7',700,0,'com',-7],['정식 장터로 끌어들인다','금 −300 · 상업 +10',-300,0,'com',10]],
 [{m:[3,4,5,6],skip:['뒤로 미룬다 · 성벽 −7',0,0,'wall',-7]},'겨우내 벌어진 성벽','얼었다 녹기를 되풀이한 성벽에 금이 갔습니다.',['헐고 다시 쌓는다','금 −700 · 성벽 +18',-700,0,'wall',18],['급한 곳만 메운다','군량 −400 · 성벽 +9',0,-400,'wall',9]],
 [{chain:1},'갚으러 온 농부들','봄에 종자를 빌려 간 농부들이 수레를 끌고 찾아왔습니다. 약속한 곡식보다 넉넉히 실었습니다.',['고맙게 받는다','군량 +1,700',0,1700,'order',0],['빚을 없던 일로 한다','민심 +15',0,0,'order',15]],
 [{chain:1},'의원의 제자들','열병을 다스린 의원이 제자들을 데리고 다시 왔습니다. 이 고을에 남고 싶다고 합니다.',['의원을 세워 준다','금 −400 · 민심 +14',-400,0,'order',14],['군중에 두고 다친 병사를 돌본다','병력 +1,300',0,0,'n',1300]],
 [{chain:1},'은혜를 잊지 않은 행상단','눈 속에서 살아 돌아간 행상단이 큰 상단이 되어 찾아왔습니다.',['이 고을에 점포를 열게 한다','상업 +14',0,0,'com',14],['감사의 예물을 받는다','금 +1,300',1300,0,'order',0]],
 [{chain:1},'산채 출신의 장정들','산에서 내려온 장정들이 반년 가까이 말썽 없이 지냈습니다. 앞으로의 자리를 청합니다.',['정규군으로 받아들인다','금 −300 · 훈련 +12',-300,0,'dr',12],['땅을 나누어 준다','군량 −500 · 농업 +13',0,-500,'ag',13]],
 [{},'무너진 사당','옛 충신을 모신 사당이 허물어져 비가 샙니다. 돌과 나무는 아직 쓸 만합니다.',['사당을 다시 짓는다','금 −400 · 민심 +9 · 뒷날 소식',-400,0,'order',9,0,[31,5]],['돌을 옮겨 성벽에 쓴다','성벽 +10',0,0,'wall',10]],
 [{chain:1},'사당에 모인 장인들','새로 지은 사당의 솜씨가 소문나 장인들이 모여들었습니다.',['성루를 올리게 한다','금 −300 · 성벽 +17',-300,0,'wall',17],['공방 거리를 내준다','상업 +13',0,0,'com',13]],
 [{cond:()=>lostItems().length>0},'떠돌이 보물상','먼 길을 돌아온 상인이 비단 보자기를 풀어 놓습니다. 주인을 잃은 진귀한 물건이라고 합니다.',['값을 치르고 산다','금 −1,500 · 보물 한 점',-1500,0,'order',0,0,null,'item'],['물건 대신 소문을 산다','금 −200 · 훈련 +7',-200,0,'dr',7]]
]
for(const [m,...a] of moreAffairs){affairMeta.push(m);affairs.push(a)}
function pickAffair(){
 S.chain=(S.chain||[]).filter(x=>x.t>=S.turn-6&&ours(x.i))
 const k=S.chain.findIndex(x=>x.t<=S.turn)
 if(k>=0){const [x]=S.chain.splice(k,1);return{e:x.e,i:x.i}}
 if(S.turn%2===0)return null
 const m=currentMonth(),seen=S.seen??=[]
 const pool=affairs.map((_,i)=>i).filter(i=>!affairMeta[i].chain&&(!affairMeta[i].cond||affairMeta[i].cond())&&(!affairMeta[i].m||affairMeta[i].m.includes(m)))
 const fresh=pool.filter(i=>!seen.includes(i)),now=fresh.filter(i=>affairMeta[i].m)
 const e=choose(now.length&&rnd(3)?now:fresh.length?fresh:pool)
 seen.push(e);if(seen.length>12)seen.shift()
 return{e,i:S.sel}
}
function applyAffair(r,o){
 const [,g,f,k,v,b=0]=o,c=city(r.i),delta=k==='n'?v:clamp(c[k]+v,0,100)-c[k]
 S.gold=Math.max(0,S.gold+g);S.rice=Math.max(0,S.rice+f);c.n=Math.max(1,c.n+b);c[k]+=delta
 return delta
}
// 석 달마다 오는 하늘의 뜻. 재해는 민심 75 이상이면 절반으로 줄어든다.
function fortune(){
 const m=currentMonth(),i=choose(mine()),c=city(i),bad=S.turn>3&&rnd(100)<[30,42,50][S.diff]
 if(!bad){
  const list=[()=>{S.gold+=500;S.rice+=650;return '상단 지원으로 금 500과 군량 650 확보'},()=>{S.gold+=950;return '대상단이 금 950 기부'},()=>{c.n+=1400;return wn(i)+' 의용병 1,400 합류'}]
  if([8,9,10].includes(m))list.push(()=>{S.rice+=2000;return '풍년으로 군량 2,000 확보'},()=>{S.rice+=2000;return '풍년으로 군량 2,000 확보'})
  if([3,4,5].includes(m))list.push(()=>{c.ag=Math.min(100,c.ag+6);return '때맞춘 봄비 · '+wn(i)+' 농업 +6'})
  return ' '+choose(list)()
 }
 const half=c.order>=75?.5:1,tail=half<1?' · 민심이 높아 피해 절반':''
 const cut=(k,n)=>{const d=Math.min(c[k],round(n*half));c[k]-=d;return d}
 const list=[
  ()=>{const g=round(Math.min(1500,S.gold*.12)*half);S.gold-=g;return '재해 · '+wn(i)+'에 도적떼 · 금 −'+fmt(g)+tail},
  ()=>{const n=unit(c.n*.09*half);c.n-=n;return '재해 · '+wn(i)+' 역병 · 병력 −'+fmt(n)+tail}]
 const wet=mine().filter(k=>terrain(k)==='강변')
 if([5,6,7].includes(m))list.push(()=>{const r=round(Math.min(2500,S.rice*.1)*half);S.rice-=r;return '재해 · 가뭄 · '+wn(i)+' 농업 −'+cut('ag',7)+' · 군량 −'+fmt(r)+tail})
 if([6,7,8].includes(m)&&wet.length)list.push(()=>{const k=choose(wet),x=city(k),h=x.order>=75?.5:1,w=Math.min(x.wall,round(12*h)),a=Math.min(x.ag,round(7*h));x.wall-=w;x.ag-=a;return '재해 · '+wn(k)+' 홍수 · 성벽 −'+w+' · 농업 −'+a})
 if([7,8,9].includes(m))list.push(()=>{const r=round(Math.min(3000,S.rice*.13)*half);S.rice-=r;return '재해 · 황충 · 군량 −'+fmt(r)+tail})
 if([12,1,2].includes(m))list.push(()=>{const r=round(Math.min(2000,S.rice*.08)*half);S.rice-=r;return '재해 · 한파 · 군량 −'+fmt(r)+' · '+wn(i)+' 훈련 −'+cut('dr',6)+tail})
 return ' '+choose(list.length>2?list.slice(rnd(2)):list)()
}

// ── 4.4 열전 ──────────────────────────────────────────────────────────
function finale(){
 const won=S.over==='천하 통일',years=Math.floor((S.turn+1)/12),n=mine().length
 if(S.over==='패망')return S.turn<24?['짧은 꿈','깃발을 올린 지 오래지 않아 뜻이 꺾였다. 그러나 이름을 기억하는 이들이 남았다.']:['저무는 별',years+'년을 버틴 깃발이 마침내 내려왔다. 끝까지 곁을 지킨 이들의 이야기가 남았다.']
 if(!won)return ['솥발처럼 선 천하','천하는 셋으로 나뉘었다. 싸움을 멈춘 국경에 장이 서고 아이들이 뛰놀았다.']
 if(S.path==='han')return ['한실을 다시 세운 충신','스스로 자리에 오를 수 있었으나 끝내 한의 깃발을 내리지 않았다.']
 if(S.path==='new')return ['새 왕조의 태조','낡은 시대가 저물고 새 이름의 왕조가 섰다. 사람들은 그 첫해를 오래 기억했다.']
 if((S.yielded||0)>=4)return ['덕으로 얻은 천하','칼을 뽑기 전에 먼저 손을 내밀었다. 성문은 안에서부터 열렸다.']
 return ['무력으로 평정한 천하','맞서는 성마다 북소리가 울렸고, 마지막 성에 깃발이 오른 날 싸움이 그쳤다.']
}
function biography(){
 const me=fullName(S.me),cap=wn(S.capital),start=S.me===CAND?1:scenarios[S.sc].layout?S.c.filter((_,i)=>scOwner(S.sc,i)===S.me).length:S.c.filter((_,i)=>scOwner(2,i)===S.me).length
 const years=Math.floor((S.turn+1)/12),mon=(S.turn+1)%12,span=(years?years+'년 ':'')+(mon?mon+'개월':'')
 const d=S.duels||[0,0],p=[]
 p.push(J(me,'은','는')+' '+scenarioOf(S).year+'년 '+cap+'에서 뜻을 세웠다. 처음 거느린 성은 '+start+'곳이었다.')
 p.push(span.trim()+' 동안 '+S.attacks+'번 출진했고 공격과 방어를 합쳐 '+S.wins+'번 이겼다.'+(d[0]+d[1]?' 장수들은 일기토에서 '+d[0]+'번 이기고 '+d[1]+'번 졌다.':''))
 if(S.caught)p.push('사로잡은 적장이 '+S.caught+'명이었고'+(S.cruel?' 그 가운데 '+S.cruel+'명을 베었다.':S.mercy?' 풀어 준 이가 '+S.mercy+'명이었다.':' 한 사람도 베지 않았다.'))
 if(S.yielded)p.push('싸우지 않고 귀순한 세력이 '+S.yielded+'곳이었다.')
 const top=myOfficers().filter(id=>id!==S.me).sort((a,b)=>(S.xp[b]||0)-(S.xp[a]||0)).slice(0,3)
 if(top.length){const n=top.map(fullName),z=n.pop();p.push('곁에서 가장 큰 공을 세운 이는 '+n.concat(J(z,'이었다','였다')).join(', ')+'.')}
 return {p,top,span:span.trim()}
}
function ending(){
 const [name,line]=finale(),{p,top,span}=biography(),good=S.over!=='패망'
 sheet('삼국영웅록 열전','<div class="result '+(good?'good':'bad')+'" style="background-image:linear-gradient(#09131555,#091315a8),url('+art.cover+')"><div>'+S.over+'</div><h2>'+name+'</h2></div>'
  +'<div class="scroll44"><h3>'+fullName(S.me)+' 열전</h3>'+p.map(t=>'<p>'+t+'</p>').join('')+'<p>'+line+'</p></div>'
  +row(metric('재위',span),metric('영지',mine().length+'곳'),metric('승리',S.wins+'회'))
  +(top.length?head('함께한 장수')+avs(top):'')
  +((S.chron||[]).length?head('연표')+S.chron.map(([a,t])=>'<p class="entry"><small>'+a+'</small>'+t+'</p>').join(''):''),
  row(btn('copyLife','열전 복사'),btn('endLoads','기록 불러오기'),btn('home','첫 화면','primary')),'lock','tall')
}
actions.copyLife=()=>{
 const [name,line]=finale(),{p}=biography()
 const t='삼국영웅록 · '+fullName(S.me)+' 열전\n['+S.over+'] '+name+'\n\n'+p.concat(line).join('\n')+((S.chron||[]).length?'\n\n연표\n'+S.chron.map(([a,b])=>a+' '+b).join('\n'):'')
 const ok=()=>toast('열전을 복사했습니다.'),no=()=>toast('이 브라우저에서는 복사할 수 없습니다.')
 try{navigator.clipboard.writeText(t).then(ok,no)}catch{no()}
}
// 새 값이 없는 옛 저장을 채운다.
function fitState(s){
 const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o)
 for(const k of ['wound','served','yieldTry','roam'])if(!obj(s[k]))s[k]={}
 if(s.autoRoam!==0)s.autoRoam=1
 for(const k of ['legions','chain','chron','seen'])if(!Array.isArray(s[k]))s[k]=[]
 if(!Array.isArray(s.duels)||s.duels.length!==2)s.duels=[0,0]
 if(s.title==null)s.title=0
 if(s.path==null)s.path=''
 for(const k of ['captives','fallen'])if(!Array.isArray(s[k]))s[k]=[]
 if(!obj(s.grace))s.grace={}
 for(const k of ['mercy','cruel','caught','itemRev'])if(!Number.isInteger(s[k])||s[k]<0)s[k]=0
 if(!obj(s.items)){try{initItems(s)}catch{s.items={}}}
 if(!obj(s.coach)||!Number.isInteger(s.coach.k)||!obj(s.coach.d))s.coach=null
 for(const k of ['yielded','yieldAt','titleAt'])if(s[k]==null)s[k]=0
}
function checkMore(s,num,pos,ok){
 const gid=k=>/^[1-9]\d{0,2}$/.test(k)&&+k<=445
 for(const k of ['wound','served','yieldTry','roam'])if(!Object.entries(s[k]).every(([a,v])=>gid(a)&&num(v)))return false
 if(!num(s.title,2)||!['','han','new'].includes(s.path)||(s.title===2)!==(s.path!=='')||!['yielded','yieldAt','titleAt'].every(k=>num(s[k]))||!s.duels.every(v=>num(v)))return false
 if(s.legions.length>3||!s.legions.every(L=>L&&num(L.g,445)&&num(L.to,CAND)&&(!L.to||sides.some(r=>r[0]===L.to))&&Array.isArray(L.c)&&L.c.every(pos)))return false
 if(s.chain.length>40||!s.chain.every(x=>x&&num(x.e,affairs.length-1)&&num(x.t)&&pos(x.i)))return false
 if(!Object.entries(s.items).every(([k,v])=>/^\d{1,2}$/.test(k)&&+k<treasures.length&&num(v,445))||!Object.keys(s.grace).every(gid)||!s.fallen.every(v=>num(v,440)))return false
 if(s.captives.length>60||!s.captives.every(x=>x&&num(x.id,440)&&x.id&&num(x.from,CAND)&&pos(x.at)&&num(x.t)&&Number.isInteger(x.no)&&num(x.seen,1)))return false
 if(!s.seen.every(x=>num(x,affairs.length-1)))return false
 return s.chron.length<=70&&s.chron.every(r=>Array.isArray(r)&&r.length===2&&r.every(ok))
}

// ── 4.5 탐방 · 남은 명령으로 살림에 보탠다 ─────────────────────────────
const roamWorth=id=>Math.max(ability(id,2),ability(id,3),ability(id,4))
const roamMen=()=>myOfficers().filter(id=>S.roam[id]!==S.turn&&!wounded(id)).sort((a,b)=>(S.duties?.[a]||0)-(S.duties?.[b]||0)||roamWorth(b)-roamWorth(a))
const roamBase=id=>{const i=S.c.findIndex(c=>c.h.includes(id));return .8*(70+roamWorth(id)*.9+(i<0?30:city(i).com)*.6)*(['인','외','내'].some(k=>has(id,k))?1.15:1)}
function roamOnce(id=roamMen()[0]){
 if(!id||S.ap<1||S.roam[id]===S.turn||officerLord(id)!==S.me)return null
 const base=roamBase(id)*(.8+Math.random()*.4),r=rnd(100),i=S.c.findIndex(c=>c.h.includes(id))
 S.ap--;S.tip=0;S.roam[id]=S.turn;S.served[id]=1
 let g=0,f=0,line
 if(rnd(100)<2&&lostItems().length){const t=findItem(fullName(id)+'의 탐방');return {id,i,g,f,gem:t.name,line:J(t.name,'을','를')+' 찾아 왔습니다!'}}
 if(r<8){g=40;line='별다른 소득 없이 노잣돈만 남겼습니다.'}
 else if(r<17){g=round(base*2.4);line=choose(['옛 관아 터에서 묻어 둔 궤짝을 찾았습니다.','길 잃은 상단을 도와 두둑한 사례를 받았습니다.'])}
 else if(r<40){f=round(base*3);line=choose(['마을 창고의 남는 곡식을 사 모았습니다.','묵은 밭을 일구던 이들이 곡식을 보탰습니다.'])}
 else{g=round(base);line=choose(['장터의 다툼을 풀어 주고 사례를 받았습니다.','상인들과 거래를 터 작은 이문을 남겼습니다.','고을 어른들이 뜻에 써 달라며 돈을 모아 주었습니다.'])}
 S.gold+=g;S.rice+=f
 return {id,i,g,f,line}
}
function roamAll(){const a=[];while(S.ap>0){const r=roamOnce();if(!r)break;a.push(r)}return a}
const roamSum=a=>['금 +'+fmt(a.reduce((n,x)=>n+x.g,0)),'군량 +'+fmt(a.reduce((n,x)=>n+x.f,0)),...a.filter(x=>x.gem).map(x=>'보물 '+x.gem)].filter(t=>!t.endsWith('+0')).join(' · ')
function autoRoam(){
 if(!S.autoRoam)return []
 const a=roamAll();if(!a.length)return []
 const t='남은 명령 탐방 '+a.length+'회 · '+roamSum(a);note(t);return [t]
}
const roamPanel=()=>{
 const men=roamMen(),n=Math.min(S.ap,men.length),b=men[0]?roamBase(men[0]):0
 return head('탐방','할 일이 없을 때')+'<div class="adviceNote">장수를 고을로 보내 금이나 군량을 얻습니다. 명령 1회마다 '+(b?'금 '+fmt(b*.8)+'~'+fmt(b*1.2)+' 안팎':'조금')+'이며 장수마다 한 달에 한 번입니다. 다녀온 장수는 그달에 충성이 떨어지지 않습니다.</div>'
  +row(btn('roam 1','탐방 1회','outline',!n),btn('roam all','남은 명령 '+n+'회 모두 탐방','primary',!n))
  +btn('roamAuto','<div class="grow"><b>달을 넘길 때 자동 탐방</b><small>남은 명령을 버리지 않고 모두 탐방에 씁니다</small></div><b class="'+(S.autoRoam?'jade':'muted')+'">'+(S.autoRoam?'켜짐':'꺼짐')+'</b>','line')
}
actions.roamAuto=()=>{S.autoRoam=S.autoRoam?0:1;saveGame();keepScroll=$('.inside')?.scrollTop??null;actions.people(0);toast('자동 탐방을 '+(S.autoRoam?'켰습니다.':'껐습니다.'))}
actions.roam=k=>{
 if(S.ap<1)return toast('명령을 모두 썼습니다. 다음 달로 진행하세요.')
 const one=k==='1'?roamOnce():null,a=k==='1'?(one?[one]:[]):roamAll()
 if(!a.length)return toast('이달에 보낼 수 있는 장수가 없습니다.')
 const sum=roamSum(a);note('탐방 '+a.length+'회 · '+sum);saveGame();paintWorld();cue('coins')
 sheet('탐방 보고',commandHead()+'<div class="achieve">'+ic('gold')+'탐방 '+a.length+'회 · '+sum+'</div>'+a.map(x=>'<div class="line roamRow">'+face(x.id)+'<div class="grow"><b>'+fullName(x.id)+'</b> · '+wn(x.i)+'<small>'+x.line+'</small></div>'+(x.gem?'<b class="gold">'+x.gem+'</b>':x.g?money(x.g):rice(x.f))+'</div>').join(''),row(btn('people 0','탐색으로'),btn('close','지도 복귀','primary')))
}
// ── 4.5 감당할 수 있는 병력 ────────────────────────────────────────────
const eatRate=()=>.037*techFactor(6)
function troopLoad(i,add=0){
 const E=economy(),rate=eatRate(),c=city(i),n=c.n+add
 const men=generals(i).slice(0,4),lead=men.reduce((s,id)=>s+capacity(id),0)
 const own=unit(forecast(i).food/rate),all=unit(E.food/rate),total=E.soldiers+add
 const net=round(E.food-total*rate),months=net<0?Math.floor(S.rice/-net):Infinity
 const state=total>all?(months<6?3:2):n>own?1:0
 return {n,own,all,total,net,months,lead,men:men.length,state}
}
const loadName=['여유','다른 도시가 보탬','한도 초과','군량 위험'],loadTone=['jade','','red','red']
function loadBar(now,add,cap){
 const top=Math.max(cap,now+add)*1.12||1,p=x=>clamp(x/top*100,0,100).toFixed(1)
 return '<span class="loadBar"><i class="now'+(now>cap?' over':'')+'" style="width:'+p(now)+'%"></i>'+(add?'<i class="add'+(now+add>cap?' over':'')+'" style="left:'+p(now)+'%;width:'+p(add)+'%"></i>':'')+'<u style="left:'+p(cap)+'%"></u></span>'
}
function troopPanel(i){
 const op=opCalc('n',i),add=op.amt,x=troopLoad(i),y=troopLoad(i,add),room=Math.max(0,x.all-x.total)
 const line=(t,now,cap)=>'<div class="loadRow"><div class="between"><b>'+t+'</b><span><b class="'+(now>cap?'red':'jade')+'">'+fmt(now)+'</b> / '+fmt(cap)+'명</span></div>'+loadBar(now,add,cap)+'</div>'
 const tell=x.state>1?'세력 전체가 감당할 병력을 '+fmt(x.total-x.all)+'명 넘겼습니다. '+(x.months<Infinity?'비축 군량으로 약 '+x.months+'개월 버팁니다. ':'')+'징병을 멈추고 농업을 개발하거나 군량을 사들이세요.'
  :room<add?'한 번 더 징병하면 군량 소모가 생산을 넘어섭니다. 이쯤에서 멈추는 편이 안전합니다.'
  :x.state===1?'이 도시 생산만으로는 모자라지만 다른 도시의 군량으로 감당합니다. 세력 전체로는 '+fmt(room)+'명 더 모을 수 있습니다.'
  :mine().length<2?'군량이 넉넉합니다. 앞으로 '+fmt(room)+'명 더 모을 수 있습니다.':'군량이 넉넉합니다. 이 도시에서 '+fmt(Math.max(0,Math.min(x.own-x.n,room)))+'명, 세력 전체로 '+fmt(room)+'명 더 모을 수 있습니다.'
 return '<div class="loadPanel"><div class="between"><b>감당할 수 있는 병력</b><em class="chip '+loadTone[x.state]+'">'+loadName[x.state]+'</em></div>'
  +line(wn(i)+' 생산 기준',x.n,x.own)+(mine().length>1?line('세력 전체 기준',x.total,x.all):'')
  +'<p>'+tell+'</p><small>월 군량 '+signed(x.net)+(add&&!op.why?' · 징병하면 '+signed(y.net):'')+' · '+wn(i)+' 장수 '+x.men+'명이 이끌 수 있는 병력 '+fmt(x.lead)+(x.n>x.lead+3000?'. 나머지는 수비만 맡습니다':'')+'</small></div>'
}

// ── 4.7 보물 ──────────────────────────────────────────────────────────
// 이름 · 한자 · 갈래 · [통솔 무력 지력 정치 매력] · 특수 효과 · 설명 · 처음 지닌 장수(앞에서부터 살아 있는 사람)
const treasures=[
 ['방천화극','方天畫戟','兵',[0,8,0,0,0],{},'달 모양 날이 달린 긴 창. 한 번 휘두르면 앞이 비었다고 한다.',[151]],
 ['청룡언월도','靑龍偃月刀','兵',[0,8,0,0,0],{},'용을 새긴 무거운 큰 칼.',[2]],
 ['장팔사모','丈八蛇矛','兵',[0,8,0,0,0],{},'날이 뱀처럼 굽은 긴 창.',[3]],
 ['쌍고검','雙股劍','兵',[2,4,0,0,2],{},'한 자루를 둘로 나눈 듯 짝을 이룬 검.',[1]],
 ['의천검','倚天劍','兵',[3,5,0,0,2],{},'하늘에 기댄다는 이름의 보검.',[51]],
 ['청강검','靑釭劍','兵',[0,7,0,0,0],{},'쇠를 진흙처럼 벤다는 검.',[252]],
 ['고정도','古錠刀','兵',[3,5,0,0,0],{},'강동의 맹주가 허리에 차던 옛 칼.',[101,102,103]],
 ['철척사모','鐵脊蛇矛','兵',[1,5,0,0,0],{},'등이 쇠로 된 굽은 창.',[112]],
 ['쌍철극','雙鐵戟','兵',[0,7,0,0,0],{},'한 쌍의 무거운 쇠갈래 창.',[57]],
 ['개산대부','開山大斧','兵',[1,6,0,0,0],{},'산을 연다는 큰 도끼.',[65]],
 ['칠성보도','七星寶刀','兵',[0,4,3,0,0],{},'일곱 개의 보석이 박힌 짧은 칼.',[]],
 ['보조궁','寶雕弓','兵',[2,5,0,0,0],{},'백 걸음 밖을 꿰뚫는 활.',[7]],
 ['적토마','赤兎馬','馬',[0,3,0,0,0],{spd:.22},'하루에 천 리를 간다는 붉은 말.',[151,2]],
 ['적로','的盧','馬',[0,0,0,0,4],{spd:.16},'깊은 물을 단숨에 뛰어넘은 말.',[186]],
 ['절영','絶影','馬',[2,0,0,0,0],{spd:.16},'그림자도 따라오지 못한다는 말.',[51]],
 ['조황비전','爪黃飛電','馬',[0,0,0,0,4],{spd:.13},'발굽이 노란 희고 큰 말.',[]],
 ['대완마','大宛馬','馬',[1,1,0,0,0],{spd:.13},'먼 서역에서 들여온 명마.',[194]],
 ['백룡구','白龍駒','馬',[1,2,0,0,0],{spd:.15},'눈처럼 흰 북방의 준마.',[184,5]],
 ['손자병법','孫子兵法','書',[6,0,6,0,0],{},'싸우지 않고 이기는 길을 적은 병서.',[]],
 ['맹덕신서','孟德新書','書',[4,0,5,0,0],{},'옛 병서를 추려 새로 엮은 책.',[51]],
 ['태평요술','太平要術','書',[0,0,6,0,5],{},'바람과 비를 부른다는 술법을 적은 책.',[181]],
 ['청낭서','靑囊書','書',[0,0,3,3,0],{heal:.18},'이름난 의원의 의술을 담은 책. 전투 뒤 부상병이 더 돌아온다.',[199]],
 ['둔갑천서','遁甲天書','書',[0,0,8,0,0],{},'하늘의 이치를 셈하는 비서.',[]],
 ['춘추좌씨전','春秋左氏傳','書',[0,0,3,5,0],{},'옛 나라들의 흥망을 적은 역사책.',[2]],
 ['전국옥새','傳國玉璽','寶',[0,0,0,4,8],{},'나라에서 나라로 전해 온 옥도장.',[]],
 ['백우선','白羽扇','寶',[0,0,6,2,2],{},'흰 깃을 엮은 부채.',[4]],
 ['명광개','明光鎧','寶',[2,0,0,0,0],{arm:.1},'거울처럼 빛나는 갑옷. 부대가 받는 피해가 줄어든다.',[]],
 ['동작대 옥배','銅雀玉杯','寶',[0,0,0,5,4],{},'잔치 자리를 빛내던 옥잔.',[]]
].map(([name,han,kind,v,x,desc,own],i)=>({i,name,han,kind,v,x,desc,own}))
const kindName={兵:'무기',馬:'명마',書:'서책',寶:'진귀한 보물'},kindIcon={兵:'sword',馬:'arrow',書:'book',寶:'star'}
// S.items[보물 번호] = 0 창고 · 장수 번호. 적힌 것이 없으면 행방을 모른다.
let heldFor=null,heldRev=-1,held=new Map()
const noGear={v:[0,0,0,0,0],spd:0,arm:0,heal:0,list:[]}
function gearOf(id){
 if(!S?.items||!id)return noGear
 if(heldFor!==S||heldRev!==S.itemRev){
  held=new Map();heldFor=S;heldRev=S.itemRev
  for(const [k,own] of Object.entries(S.items)){
   const t=treasures[k];if(!t||!own)continue
   if(!held.has(own))held.set(own,{v:[0,0,0,0,0],spd:0,arm:0,heal:0,list:[]})
   const g=held.get(own);t.v.forEach((n,i)=>g.v[i]+=n);for(const x of ['spd','arm','heal'])g[x]+=t.x[x]||0;g.list.push(+k)
  }
 }
 return held.get(id)||noGear
}
function setItem(k,own){if(own==null)delete S.items[k];else S.items[k]=own;S.itemRev=(S.itemRev||0)+1}
function initItems(s){
 const live=new Set(s.c.flatMap(c=>c.h||[]));s.items={};s.itemRev=1
 for(const t of treasures){const own=t.own.find(id=>live.has(id));if(own)s.items[t.i]=own}
 if(s.items[24]==null){const o=(s.sc===1?[101]:s.sc===2?[157]:[]).find(id=>live.has(id));if(o)s.items[24]=o}
 if(s.sc>=3&&live.has(1)){s.items[13]=1}
}
const lostItems=()=>treasures.filter(t=>S.items[t.i]==null)
const effectText=t=>t.v.map((n,i)=>n?stats[i]+' +'+n:'').filter(Boolean).concat(t.x.spd?'부대 이동 +'+round(t.x.spd*100)+'%':[],t.x.arm?'받는 피해 −'+round(t.x.arm*100)+'%':[],t.x.heal?'부상병 회복 +'+round(t.x.heal*100)+'%':[]).join(' · ')
function gainItem(k,how){
 setItem(k,0);S.battle?.loot?.push(k)
 const t=treasures[k];note('보물 획득 · '+t.name+' · '+how);chron(J(t.name,'을','를')+' 손에 넣었다.');return t
}
function findItem(how){const a=lostItems();return a.length?gainItem(choose(a).i,how):null}
const treasureTile=t=>'<span class="gemTile k'+'兵馬書寶'.indexOf(t.kind)+'"><b>'+t.kind+'</b></span>'
const gearLine=id=>gearOf(id).list.map(k=>treasures[k].name).join(', ')
function bumpLoyal(id,d){if(!id||id===S.me||id>=CAND)return;S.loyal[id]=clamp(loyalty(id)-loyOf(id)+d,0,100)}
actions.treasure=()=>{
 const mineIt=treasures.filter(t=>S.items[t.i]===0||officerLord(S.items[t.i])===S.me),seen=treasures.filter(t=>S.items[t.i]!=null&&!mineIt.includes(t)),gone=lostItems()
 const line=(t,tail,act)=>btn(act?'gem '+t.i:'',treasureTile(t)+'<div class="grow"><b>'+t.name+' <small class="han">'+t.han+'</small></b><small class="jade">'+effectText(t)+'</small></div><span class="'+(act?'gold':'muted')+'">'+tail+'</span>','line gem',!act)
 sheet('보물 창고',bannerArt(art.town,'모은 보물　'+mineIt.length+' / '+treasures.length,'장수마다 무기·명마·서책·보물을 하나씩 지닐 수 있습니다. 하사하면 충성이 8 오르고, 거두면 12 떨어집니다. 명령은 쓰지 않습니다.')
  +head('가진 보물',mineIt.length+'점')+(mineIt.map(t=>line(t,S.items[t.i]?fullName(S.items[t.i]):'창고 ›',true)).join('')||sub('아직 가진 보물이 없습니다.'))
  +head('다른 세력이 지닌 보물','사로잡거나 일기토로 이기면 얻습니다')+seen.map(t=>{const f=officerLord(S.items[t.i]);return line(t,fullName(S.items[t.i])+(f?'':' · 재야'))}).join('')
  +(gone.length?head('행방을 모르는 보물',gone.length+'점')+sub('탐방, 도시 점령, 떠돌이 보물상에게서 나타날 수 있습니다.')+'<p class="gemNames">'+gone.map(t=>t.name).join(' · ')+'</p>':''),btn('close','지도 복귀','primary'),'','tall')
}
actions.gem=k=>{
 const t=treasures[+k],own=S.items[+k];if(!t||own==null||own&&officerLord(own)!==S.me)return
 const score=id=>t.v.reduce((s,n,i)=>s+n*Math.max(0,ability(id,i)-40),0)+(t.x.spd?ability(id,1)*4+(has(id,'기')?200:0):0)+(t.x.arm||t.x.heal?battleRating(id)*5:0)
 const men=myOfficers().filter(id=>id!==own).sort((a,b)=>score(b)-score(a)).slice(0,40)
 sheet('보물 하사','<div class="gemHead">'+treasureTile(t)+'<div><h2>'+t.name+'</h2><small class="han">'+t.han+' · '+kindName[t.kind]+'</small><p>'+t.desc+'</p><b class="jade">'+effectText(t)+'</b></div></div>'
  +(own?'<div class="line">'+face(own)+'<div class="grow"><b>'+fullName(own)+'</b><small>지금 지닌 장수</small></div>'+btn('gemBack '+k,'거두기','thin')+'</div>':'')
  +head('누구에게 하사할까요','어울리는 순서')+men.map((id,n)=>{const old=gearOf(id).list.find(x=>treasures[x].kind===t.kind);return btn('gemGive '+k+' '+id,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+(n?'':'<em>추천</em>')+'<small>통 '+ability(id,0)+' · 무 '+ability(id,1)+' · 지 '+ability(id,2)+' · 정 '+ability(id,3)+' · 매 '+ability(id,4)+(id===S.me?'':' · 충성 '+loyalty(id))+'</small>'+(old!=null?'<small class="gold">'+J(treasures[old].name,'과','와')+' 바꿉니다</small>':'')+'</div>'+ic('next'),'line')}).join(''),btn('treasure','보물 창고로','primary'),'treasure','tall')
}
actions.gemGive=(k,id)=>{
 k=+k;id=+id;const t=treasures[k],own=S.items[k]
 if(!t||own==null||own&&officerLord(own)!==S.me||officerLord(id)!==S.me)return
 const old=gearOf(id).list.find(x=>treasures[x].kind===t.kind)
 if(old!=null)setItem(old,0)
 if(own)bumpLoyal(own,-12)
 setItem(k,id);bumpLoyal(id,old!=null?4:8)
 note(J(fullName(id),'이','가')+' '+J(t.name,'을','를')+' 하사받음');saveGame();paintWorld();chime()
 sheet('보물 하사',speech(id,id===S.me?'이 보물에 부끄럽지 않은 군주가 되겠다.':t.kind==='馬'?'이런 말을 타고 달리면 어느 전장이든 하루면 닿겠습니다!':t.kind==='書'?'밤을 새워 읽겠습니다. 배운 것은 모두 주공을 위해 쓰겠습니다.':t.kind==='兵'?'손에 착 감깁니다. 다음 싸움에서 이 무기의 값을 보여 드리겠습니다!':'이토록 귀한 것을 제게 주시다니, 은혜를 잊지 않겠습니다.',t.name)+'<div class="achieve">'+effectText(t)+(id===S.me||id>=CAND?'':' · 충성 '+loyalty(id))+'</div>',row(btn('treasure','보물 창고'),btn('close','확인','primary')))
}
actions.gemBack=k=>{k=+k;const own=S.items[k];if(!own||officerLord(own)!==S.me)return;setItem(k,0);bumpLoyal(own,-12);note(treasures[k].name+' 회수 · '+fullName(own));saveGame();toast(treasures[k].name+' 회수'+(own===S.me?'':' · 충성 −12'));actions.gem(k)}

// ── 4.7 포로 ──────────────────────────────────────────────────────────
const jailAt=x=>ours(x.at)?x.at:mine()[0]
const alive=f=>!!f&&lands(f).length>0
// 점령할 때 달아나지 못한 적장을 붙잡는다. 군주는 마지막 성이 떨어질 때만 붙잡힌다.
function takeCaptives(y,old,last){
 const out=[],horse=S.battle?.u?.some(u=>!u.t&&u.k===1&&!u.out)?7:0
 for(const id of y.h.slice()){
  if(out.length>=3||id===old&&!last)continue
  const u=S.battle?.u?.find(u=>u.h===id)
  const p=(last?52:24)+horse+(wounded(id)?18:0)+(u&&(u.rt||!u.n)?10:0)-(gearOf(id).spd?14:0)-Math.max(0,ability(id,1)-85)*.6
  if(rnd(100)>=p)continue
  y.h.splice(y.h.indexOf(id),1);out.push(id)
  S.captives.push({id,from:old,at:S.c.indexOf(y),t:S.turn,no:-1,seen:0})
  delete S.ranks[id];delete S.loyal[id];if(+S.advisor[old]===id)delete S.advisor[old]
  for(const k of gearOf(id).list.slice())gainItem(k,fullName(id)+'에게서 거둠')
  if(ability(id,0)>=90||ability(id,1)>=90||ability(id,2)>=90||id===old)chron(J(fullName(id),'을','를')+' 사로잡았다.')
 }
 S.caught=(S.caught||0)+out.length
 return out
}
function captiveOdds(x){
 const id=x.id,v=Math.max(...lord(id).v),bond=tie(S.me,id),oldBond=tie(x.from,id)
 let p=40+(ability(envoy(),4)-75)*.35-(v-75)*.55+affinity(id)[1]+(bond?bond[2]:0)+Math.min(20,(S.turn-x.t)*4)+Math.min(10,(S.mercy||0)*2)-Math.min(30,(S.cruel||0)*6)
 if(alive(x.from))p-=oldBond&&oldBond[2]>0?18:4;else p+=16
 if(id===x.from)p-=16
 if(grudge(id))p-=25
 return clamp(round(p),4,90)
}
const grudge=id=>(S.fallen||[]).some(f=>{const t=tie(f,id);return t&&t[2]>0})
const ransom=x=>round((Math.max(...lord(x.id).v)*9+lord(x.id).v.reduce((a,b)=>a+b,0)*.8)/50)*50*(x.id===x.from?2:1)
function sendHome(x){
 S.captives=S.captives.filter(y=>y!==x)
 if(alive(x.from))city(lands(x.from)[0]).h.push(x.id)
 else{const c=city(jailAt(x));c.free.unshift(x.id);S.discovered[x.id]=S.turn}
}
function captiveMonth(){
 const news=[]
 for(const x of S.captives.slice()){
  S.gold=Math.max(0,S.gold-15)
  if(rnd(100)<4){sendHome(x);news.push('포로 탈출 · '+J(fullName(x.id),'이','가')+' 달아났습니다');note(news[news.length-1])}
 }
 return news
}
actions.captives=()=>{
 for(const x of S.captives)x.seen=1
 const card=x=>{
  const id=x.id,tried=x.no===S.turn,home=alive(x.from),p=captiveOdds(x)
  return '<div class="captive"><div class="line">'+face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+'<small>'+(home?faction(x.from)+' 소속':'멸망한 '+faction(x.from)+' 출신')+' · '+(S.turn-x.t?S.turn-x.t+'개월째 구금':'방금 사로잡음')+'</small><small>통 '+ability(id,0)+' · 무 '+ability(id,1)+' · 지 '+ability(id,2)+' · 정 '+ability(id,3)+' · 매 '+ability(id,4)+'</small></div></div><div class="fate">'
   +btn('fate join '+id,'<b>등용</b><small>'+(tried?'다음 달에':p+'%')+'</small>','primary',tried)+btn('fate free '+id,'<b>석방</b><small>'+(home?'우호 +18':'재야로')+'</small>')+btn('fate sell '+id,'<b>몸값</b><small>'+(home?'금 +'+fmt(ransom(x)):'받을 곳 없음')+'</small>','',!home)+btn('fateAsk '+id,'<b>처형</b><small>원한을 삼</small>','dangerBtn')+'</div></div>'
 }
 sheet('포로',(S.captives.length?sub('사로잡은 적장의 거취를 정하십시오. 등용은 명령 없이 달마다 한 번 권할 수 있고, 가두어 둘수록 마음이 열립니다. 가두는 동안 매달 한 사람에 금 15가 들고 드물게 달아납니다.')+S.captives.map(card).join(''):'<div class="tabEmpty"><b>가두어 둔 포로가 없습니다</b>적의 도시를 점령할 때 달아나지 못한 장수를 사로잡습니다.<br>기병이 함께 출진하면 더 잘 붙잡습니다.</div>'),btn('close',S.captives.length?'나머지는 가두어 둔다':'지도 복귀','primary'),'','tall',true)
}
const captive=id=>S.captives.find(x=>x.id===+id)
actions.fate=(k,id)=>{
 const x=captive(id);if(!x)return
 id=x.id;const f=x.from,home=alive(f),name=fullName(id)
 if(k==='join'){
  if(x.no===S.turn)return
  const p=captiveOdds(x),win=rnd(100)<p;x.no=S.turn
  if(win){S.captives=S.captives.filter(y=>y!==x);city(jailAt(x)).h.push(id);S.loyal[id]=72;chron(J(name,'이','가')+' 마음을 돌려 휘하에 들어왔다.')}
  note(name+(win?' 등용 성공 · 포로에서 합류':' 등용 거절'));saveGame();paintWorld();chime(win)
  return sheet('포로 설득',speech(id,win?(home?'패한 장수를 이토록 대하시니 더 버틸 까닭이 없습니다. 이 목숨, 주공께 맡기겠습니다.':'옛 주인은 이미 없습니다. 남은 뜻을 주공과 함께 펴겠습니다.'):choose(['두 주인을 섬길 수는 없습니다. 뜻대로 하십시오.','성은 잃었으나 마음까지 잃지는 않았습니다.','아직은 대답할 때가 아닌 듯합니다.']),win?wn(jailAt(x))+' 합류':'포로')+sub(win?'충성 72로 시작합니다. 포상이나 보물로 마음을 붙잡으십시오.':'다음 달에 다시 권할 수 있습니다. 달이 지날수록 가능성이 오릅니다.'),row(btn('captives','포로 목록'),btn('close','확인','primary')))
 }
 let msg
 if(k==='free'){sendHome(x);S.grace[id]=1;S.mercy=(S.mercy||0)+1;if(home)S.favor[f]=Math.min(100,(S.favor[f]||0)+18);msg=name+' 석방'+(home?' · '+faction(f)+' 우호 +18':' · 재야로 돌아감')}
 else if(k==='sell'){if(!home)return;const g=ransom(x);sendHome(x);S.gold+=g;S.favor[f]=Math.min(100,(S.favor[f]||0)+5);msg=name+' 송환 · 몸값 금 +'+fmt(g)}
 else if(k==='kill'){
  S.captives=S.captives.filter(y=>y!==x);S.fallen.push(id);S.absent.push(id);S.cruel=(S.cruel||0)+1
  for(const l of Object.keys(S.favor))S.favor[l]=Math.max(0,S.favor[l]-(+l===f?35:6))
  for(const i of lands(f)){const c=city(i);c.dr=Math.max(20,c.dr-8)}
  for(const m of myOfficers()){const t=tie(m,id);if(t&&t[2]>0)bumpLoyal(m,-15)}
  msg=name+' 처형 · 모든 세력 우호 하락'+(home?' · 적군 훈련 −8':'');chron(J(name,'을','를')+' 처형했다.')
 }else return
 note(msg);saveGame();paintWorld();toast(msg,3200);cue(k==='kill'?'defend':'coins')
 S.captives.length?actions.captives():actions.close()
}
actions.fateAsk=id=>{const x=captive(id);if(!x)return;sheet('처형 확인',speech(x.id,'각오한 일입니다. 다만 병사들만은 돌려보내 주십시오.','포로')+sub('되돌릴 수 없습니다. '+J(fullName(x.id),'은','는')+' 이번 판에 다시 나오지 않습니다. '+(alive(x.from)?faction(x.from)+' 우호 −35, 적군 훈련 −8. ':'')+'다른 세력의 우호도 6씩 떨어지고, 그와 가까운 장수들은 원한을 품으며, 앞으로 포로들이 등용에 덜 응합니다.'),row(btn('captives','그만둔다','primary'),btn('fate kill '+x.id,'처형한다','dangerBtn')),'captives')}

// ── 4.7 첫 판 길잡이 ──────────────────────────────────────────────────
const weakest=()=>{let b=null;for(const i of mine())for(const j of adj[i])if(access(i,j)&&city(i).h.length>1){const r=city(i).n*.8/(city(j).n+400);if(!b||r>b.r)b={i,j,r}}return b}
const coachSteps=[
 {t:'고을부터 돌보기',go:'dom',b:()=>'내정에서 농업이나 상업을 한 번 개발하세요. 농업은 군량을, 상업은 금을 늘립니다.',re:/내정$|담당 선택/,s:'옥색은 지금 점수, 금색 빗금은 오를 점수입니다. 항목을 누르고 정치가 높은 장수에게 맡기세요.',ok:()=>Object.keys(S.duties||{}).length||S.coach.d.dom},
 {t:'사람 찾기',go:'people',b:()=>'인사의 탐색에서 숨은 인재를 찾거나, 탐방으로 금을 벌어 오세요.',re:/인사 탐색/,s:'기척이 있는 도시를 눌러 인재를 찾으세요. 기척이 없으면 탐방 1회를 누르면 됩니다.',ok:()=>Object.keys(S.roam).length||Object.keys(S.hireLog).length||S.c.some(c=>c.used.scout!=null)},
 {t:'병사 다듬기',go:'army',b:()=>'군사에서 훈련이나 징병을 한 번 하세요. 감당할 수 있는 병력도 여기서 볼 수 있습니다.',re:/군사$/,s:'금색 줄이 군량으로 먹일 수 있는 한도입니다. 한도 안에서 징병하고, 징병 뒤에는 훈련하세요.',ok:()=>S.coach.d.n||S.coach.d.dr},
 {t:'달 넘기기',go:'month',b:()=>'이달에 할 일을 마쳤으면 다음 달을 누르세요. 금과 군량이 들어오고 명령이 다시 찹니다.',re:/다음 달로|월간 군보/,s:'남은 명령은 자동으로 탐방에 씁니다. 군보에서 들어온 금과 군량, 고을의 일을 살피세요.',ok:()=>S.turn>S.coach.from},
 {t:'자리 맡기기',go:'people 2',b:()=>'인사의 임명에서 관직이나 군사를 한 사람 정하세요. 힘이 세지고 충성도 덜 떨어집니다.',re:/관직·임명|군사 임명|임명$/,s:'빈 자리 임명을 눌러 추천 장수를 고르세요. 무관은 전투를, 문관은 내정을 돕습니다.',ok:()=>advisorId(S.me)||myOfficers().some(id=>rankOf(id))},
 {t:'기술 익히기',go:'study',b:()=>'기술에서 한 분야를 개발하세요. 한 달에 한 번이고 모든 도시에 힘이 됩니다.',re:/기술/,s:'처음에는 상업이나 농정이 무난합니다. 곧 싸울 생각이면 주력 병종을 고르세요.',ok:()=>S.study.some(Boolean)},
 {t:'계절의 목표',go:'objectives',b:()=>'이번 계절의 목표를 하나 고르세요. 고르는 순간부터 혜택이 붙고, 이루면 상도 받습니다.',re:/대업/,s:'지금 하려는 일과 맞는 목표를 고르세요. 전쟁을 앞두었다면 백전백승이 좋습니다.',ok:()=>!!S.goal},
 {t:'첫 출진',go:'march',b:()=>{const w=weakest();return !w?'국경에 닿은 도시로 병력을 옮긴 뒤 출진하세요.':w.r>=1.3?wn(w.i)+'에서 '+J(wn(w.j),'을','를')+' 노려 볼 만합니다. 출진을 눌러 성을 빼앗으세요.':'가장 만만한 곳은 '+wn(w.j)+'입니다. 병력이 상대의 1.4배쯤 되도록 더 모은 뒤 출진하세요.'},re:/출진$|공략$/,s:'상대보다 1.4배쯤 많으면 해볼 만합니다. 적이 성을 지킬 것 같으면 창병에게 충차를 맡기세요.',ok:()=>S.attacks>0}
]
const coachOn=()=>!!(S?.coach?.on)&&S.coach.k<coachSteps.length
function coachCheck(){
 if(!coachOn()||mode!=='world')return
 let moved=0
 while(S.coach.k<coachSteps.length&&coachSteps[S.coach.k].ok()){S.coach.k++;moved++}
 if(!moved)return
 if(S.coach.k>=coachSteps.length){S.coach.on=0;S.gold+=500;S.rice+=800;note('길잡이를 마침 · 금 +500 · 군량 +800');setTimeout(()=>toast('길잡이를 마쳤습니다. 축하 선물로 금 500과 군량 800을 드립니다.',4200),3000)}
 else sound(880,.1,.4,.05)
}
function paintCoach(){
 coachCheck()
 const el=$('#coach');if(!el)return
 const on=coachOn(),k=S.coach?.k,x=on?coachSteps[k]:null
 el.hidden=!on;el.classList.toggle('low',!!validRaid(S.warn))
 $('#notice').classList.toggle('quietNote',on&&!validRaid(S.warn))
 if(!on){el.innerHTML='';return}
 el.innerHTML='<div class="coachTop"><em>길잡이 '+(k+1)+' / '+coachSteps.length+'</em><b>'+x.t+'</b>'+btn('coachStop','그만 보기','coachX')+'</div><p>'+x.b()+'</p>'+btn(x.go,'바로 가기 '+ic('next'),'coachGo')
 $$('#dock button').filter(b=>b.dataset.a===x.go||x.go.startsWith('people')&&b.dataset.a==='people').forEach(b=>b.classList.add('coachHint'))
}
const coachLine=title=>coachOn()&&mode==='world'&&coachSteps[S.coach.k].re.test(title)?'<div class="coachStrip"><b>길잡이</b> '+coachSteps[S.coach.k].s+'</div>':''
function startCoach(){S.coach={k:0,on:1,from:S.turn,d:{}};saveGame();hide();paintWorld()}
actions.coachStart=()=>startCoach()
actions.coachStop=()=>{S.coach.on=0;saveGame();paintWorld();toast('길잡이를 닫았습니다. 도움말에서 다시 켤 수 있습니다.')}
actions.coachNo=()=>{hide();toast('도움말에서 언제든 길잡이를 켤 수 있습니다.')}
function coachAsk(){
 try{if(localStorage.getItem('sgyr-coach'))return;localStorage.setItem('sgyr-coach','1')}catch{return}
 const h=advisorId(S.me)||best(S.sel,2)||S.me
 sheet('천하로 나서기 전에',speech(h,'주공, 처음 몇 달은 제가 곁에서 할 일을 하나씩 짚어 드리겠습니다. 어렵지 않으니 따라오시면 됩니다.','참모')+sub('여덟 단계로 내정부터 첫 출진까지 안내합니다. 언제든 그만둘 수 있고, 마치면 작은 선물이 있습니다.'),row(btn('coachNo','혼자 해 보겠다'),btn('coachStart','길잡이와 함께','primary')),'lock')
}
function coachBattle(B){
 if(!S.coach?.on&&!(S.coach&&S.coach.k>=coachSteps.length)||S.coach.d.war)return
 S.coach.d.war=1
 const tip=(k,t,b)=>'<div class="line tipRow"><span class="tileIcon">'+ic(k)+'</span><div class="grow"><b>'+t+'</b><small>'+b+'</small></div></div>'
 sheet('첫 전투',tip('people','부대 고르기','내 부대나 아래 초상을 누릅니다. 빈 땅을 누르면 이동하고, 적을 누르면 집중 공격합니다.')+tip('change','우회','적이 다른 부대와 싸우는 동안 우회를 누르면 옆과 뒤를 쳐 피해와 사기에서 크게 앞섭니다.')+tip('target','전술','주황색으로 빛날 때 누르세요. 16초마다 다시 쓸 수 있고 효과가 큽니다.')+tip('sword','일기토','빛나면 적장에게 도전할 수 있습니다. 이기면 적군의 사기가 꺾입니다.')+(B.stance==='siege'&&!B.def?tip('city','성문','성문이 뚫리기 전에는 창병과 기병이 성문부터 부숩니다. 궁병은 뒤에서 돕게 하세요.'):'')+sub('급하면 가만히 두어도 부대가 알아서 싸웁니다.'),btn('close','전투 시작','primary'),'','')
}

// 도시 46곳의 영토 구역과 구역 사이 경계선. 지도 좌표 800×533, 지도 그림의 해안선에 맞춰 미리 계산했다.
const realmShape=["M519.5 206.7 519.4 211.4 517.9 218.3 513.5 226.2 510.4 232.4 523.2 237.9 528.4 241.3 529.2 246.3 531.9 249.8 538.1 255.4 541.1 259.8 543.4 262.1 546.8 264.6 550.4 262.6 554.1 261.8 561.9 261.6 565.9 260.8 577.9 255.1 581.9 253.8 589.6 252.3 593.5 251.1 597.1 248.8 600.7 245.3 607.5 237.4 610.8 234.5 613.9 232.8 616.9 232.1 622.1 224 622.8 221.1 622.3 217.9 620.9 214.3 616.7 206.4 613.5 198.1 602.1 189.4 597.1 186.4 586 180.2 581.1 177.2 577.6 174 575.6 170.9 572.9 161.8 570.2 164.9 567.5 167 564.9 167.9 559.5 168.7 556.8 169.7 553.9 171.7 548 177.2 545 179.4 535.5 184.6 532.3 187.4 529 191.5Z","M519.5 206.7 509.9 200.7 505.5 197.6 502.2 194.3 500.3 191.1 498.6 184.3 497.2 180.9 494.8 177.4 484.4 166.8 481.8 163.2 477.9 156.1 475.7 152.5 472.8 148.9 465.7 142 461.1 141 453.7 137.8 448.7 134.4 444.7 133.7 439.8 136.1 433.1 147.2 429.7 151.8 426.5 155.2 420.5 160.9 415.4 167.9 409.9 178.4 406.2 184.8 410.6 190.6 412.4 194.1 416.6 194.7 421.4 196.6 424.8 199.2 431.3 202.4 446.1 207.8 454.8 211.4 470.2 218.9 477.9 223.3 480.9 225.7 482.9 228.2 486.6 236.2 493.6 237.1 497.6 236.9 501.7 236.1 510.4 232.4 513.5 226.2 517.9 218.3 519.4 211.4Z","M572.9 161.8 573.5 156.4 574 140.8 574.6 136.3 575.9 132.4 579.6 126.3 577.3 123.5 574.2 120.9 570.1 118.6 565.2 116.7 559.8 115 549.6 113 543.5 112.2 534.3 111.4 526.1 110 517 107.5 508.9 104.2 503.5 111 497.6 120.8 494.5 125.6 491.4 129.3 488.1 131.7 484.9 132.8 478.4 134.1 471.9 137.2 465.7 142 472.8 148.9 475.7 152.5 477.9 156.1 481.8 163.2 484.4 166.8 494.8 177.4 497.2 180.9 498.6 184.3 500.3 191.1 502.2 194.3 505.5 197.6 509.9 200.7 519.5 206.7 529 191.5 532.3 187.4 535.5 184.6 545 179.4 548 177.2 553.9 171.7 556.8 169.7 559.5 168.7 564.9 167.9 567.5 167 570.2 164.9Z","M465.7 142 471.9 137.2 478.4 134.1 484.9 132.8 488.1 131.7 491.4 129.3 494.5 125.6 497.6 120.8 503.5 111 508.9 104.2 508 100.6 506.4 97.2 504.1 94 494.5 84.7 492.3 81.3 491.1 77.9 486.4 76 479.5 69.5 471.8 63.6 467.1 60.8 462.1 58.2 452.4 54.5 443.9 52.6 428.1 50.1 417.2 47.6 416.4 56 416.4 67.3 415.6 79.5 414.1 88.5 412.2 95.5 414.6 97.5 421.1 101.6 426.2 106.2 431.3 117.5 436.1 124.4 438.2 128.2 439.6 132.1 439.8 136.1 444.7 133.7 448.7 134.4 453.7 137.8 461.1 141Z","M579.6 126.3 586.5 123.8 589.8 121.9 598 114.5 603.6 109.8 605 107.7 594.2 94.8 591.2 90.3 586 81.2 582.9 76.6 578.9 72 569.9 63.1 566.3 58.9 564 54.7 563.3 50.7 563.8 39.6 563 36.2 560.5 29.9 559.9 26.9 560.4 18.4 559.5 15.7 557.2 13 550.2 7.5 542 17.9 539 21.2 535.9 23.8 529.4 27.8 526 30.4 522.7 34.4 519.3 39.5 512.6 51.5 509.4 56.9 506.2 61 497.8 68.8 495.4 71.5 491.1 77.9 492.3 81.3 494.5 84.7 504.1 94 506.4 97.2 508 100.6 508.9 104.2 517 107.5 526.1 110 534.3 111.4 543.5 112.2 549.6 113 559.8 115 565.2 116.7 570.1 118.6 574.2 120.9 577.3 123.5Z","M605 107.7 608.4 107.5 611.4 106.2 619.1 99.3 624.3 96.9 630.4 95.8 634 94.5 646.6 87.5 651.3 85.5 656 84.4 660.8 84.2 657.8 82 654.2 77.3 651.4 71.2 644.4 58.2 642.5 53.1 641.9 47.8 642.5 42.4 644.1 37.2 647.8 27.9 649 20.6 648.9 15 649.3 12.7 652 5.5 651.8 2.5 650.5 0 549.6 0 550.2 7.5 557.2 13 559.5 15.7 560.4 18.4 559.9 26.9 560.5 29.9 563 36.2 563.8 39.6 563.3 50.7 564 54.7 566.3 58.9 569.9 63.1 578.9 72 582.9 76.6 586 81.2 591.2 90.3 594.2 94.8Z","M660.8 84.2 670.4 87 669.1 82.3 672 79 672.4 72.7 674.8 72 683 76 690 75 692 73 692 67 689.2 63.8 694.9 59.2 700 59 704 56 705.6 45.4 717.5 41 722 43 728 43 740 37 740 30 734.1 25.8 734.8 9.2 743 9 749.6 6 754 6.1 758 9 770 9 775.3 4.5 773.7 0 650.5 0 651.8 2.5 652 5.5 649.3 12.7 648.9 15 649 20.6 647.8 27.9 644.1 37.2 642.5 42.4 641.9 47.8 642.5 53.1 644.4 58.2 651.4 71.2 654.2 77.3 657.8 82Z","M417.2 47.6 416.6 44.4 417.2 41.4 419.6 35.8 420.1 33.1 419.2 30.6 413 22.8 411.6 20.1 410.1 14.1 408.8 10.9 406.5 7.5 399.8 0 321.2 0 313.6 5.5 308.2 8.2 306.4 14.8 306.4 18 307.2 24.2 307.1 27.4 303.9 37.1 303.7 40.5 304.7 44.1 306.9 47.8 313 55.4 315.5 59.2 317.3 63.2 320 71.3 321.9 75.5 324.5 79.7 330.6 88.3 332.9 92.6 333.9 97 333.8 101.3 332.2 109.8 331.9 113.8 338.6 112.7 342.6 113.2 351.4 115 356.4 115.3 361.4 114.8 366.5 113.5 380.9 107.5 385.2 106.5 395.4 105.8 400.3 103.4 404.6 99 409.4 95.8 412.2 95.5 414.1 88.5 415.6 79.5 416.4 67.3 416.4 56Z","M439.8 136.1 439.6 132.1 438.2 128.2 436.1 124.4 431.3 117.5 426.2 106.2 421.1 101.6 414.6 97.5 412.2 95.5 409.4 95.8 404.6 99 400.3 103.4 395.4 105.8 385.2 106.5 380.9 107.5 366.5 113.5 361.4 114.8 356.4 115.3 351.4 115 342.6 113.2 338.6 112.7 331.9 113.8 329.1 121 326.2 125.6 322.2 129.4 327.9 137.9 330.6 141.1 334.5 144.2 339.4 147.4 350.1 153.7 354.4 156.6 357.4 159.3 361.6 166.8 366.6 170.8 370.5 172.7 390.8 180.3 395.3 181.8 406.2 184.8 409.9 178.4 415.4 167.9 420.5 160.9 426.5 155.2 429.7 151.8 433.1 147.2Z","M406.2 184.8 395.3 181.8 390.8 180.3 370.5 172.7 366.6 170.8 361.6 166.8 357.4 159.3 354.4 156.6 350.1 153.7 339.4 147.4 334.5 144.2 330.6 141.1 327.9 137.9 322.2 129.4 318.9 130.8 315.8 133.6 312.6 137.7 306.6 147.4 302.4 156.9 296.6 167 295.1 173.2 295.8 180.2 302.8 185.6 305.8 188.2 312.9 196.7 316.1 199.8 324.9 206.3 328.9 209.8 331.9 213.3 333.3 217.1 333.6 220.9 332.9 229 336 228.2 345.4 224.5 348.9 223.9 352.6 224.3 356.6 225.6 365.3 229.2 369.9 230.6 374.6 231.2 379.4 230.9 392.8 228 400.4 227.2 403.1 224.8 405.4 221.6 407.4 217.2 409.1 211.8 410.5 205.7 412.4 194.1 410.6 190.6Z","M306.6 147.4 297 147.2 280.8 145.2 273.2 144.8 260.9 144.8 252.9 144.2 249.8 143.2 245.8 139.8 242.6 134.7 240.2 131.8 233 134.3 229.2 136.4 221.6 141.6 217.8 143.6 210.8 146.3 207.5 148.1 204.6 150.9 201.8 155.1 199.3 160.4 193.5 175.4 190.6 180.4 196.7 182.6 201.9 184.9 205.9 187.4 208.7 190.1 212.8 195.7 218.5 201.6 229.8 210.5 239 219.1 242.7 221.8 247.3 224.3 258.6 218.4 265.4 215.8 268.5 214.1 271.4 211.3 274.1 207.4 281.2 194.4 285.4 190 289.4 187.7 291.4 185.8 295.8 180.2 295.1 173.2 296.6 167 302.4 156.9Z","M295.8 180.2 291.4 185.8 289.4 187.7 285.4 190 281.2 194.4 274.1 207.4 271.4 211.3 268.5 214.1 265.4 215.8 258.6 218.4 247.3 224.3 252.8 234.3 253.7 237.1 252.3 242.3 249.1 247.7 247.8 250.8 254.2 254.4 261.1 256.6 268.1 256.3 279.1 253.9 287.2 253.8 301.6 256 311.1 256.9 318.9 256.4 324.4 243.4 328.4 236.1 332.9 229 333.6 220.9 333.3 217.1 331.9 213.3 328.9 209.8 324.9 206.3 316.1 199.8 312.9 196.7 305.8 188.2 302.8 185.6Z","M240.2 131.8 240.6 128.2 239.5 124.3 232.5 110.5 230.6 105.4 228 94.6 226.3 89.2 223.9 84 220.7 79 213.9 70.4 211.7 66.7 210.8 63.5 210.8 60.5 211.9 55.4 211.9 52.8 210.1 43.6 210.4 39.8 213.1 30.7 214.5 24.1 212.1 23.9 207.4 29.1 203.5 31.8 191.6 36.7 187.7 39.4 176.6 49.5 170 54.5 167 57.1 164.2 60.6 161.7 65.5 159.3 71.3 155.2 83.1 151.6 90.5 146.9 96.5 142.3 105.3 140.6 107.7 134.6 112.2 132.2 114.8 132.6 119.7 131.9 124.7 129.9 135.4 129.8 140.8 130.5 146 132.1 150.9 135.6 159.7 136.4 163.3 136.9 171.8 139.8 176.5 144.9 181.4 147.1 184.3 148.3 187.6 148.8 191.3 152.7 189.9 157.2 190.2 163.1 188.8 175.4 182.9 180.3 181.4 185.4 180.6 190.6 180.4 193.5 175.4 199.3 160.4 201.8 155.1 204.6 150.9 207.5 148.1 210.8 146.3 217.8 143.6 221.6 141.6 229.2 136.4 233 134.3Z","M212.1 23.9 204.5 22.3 197.7 19.3 194.5 17.3 188.9 12.4 183.8 6.1 178.2 0 49.8 0 44.2 6.1 41.5 9.6 36.6 16.9 34.5 20.8 30.9 28.3 27.9 36.6 26.8 40.9 25 49.5 24.1 58.9 23.8 67.5 23.2 71.3 20.9 78.7 17.8 84.5 24.1 87.2 33.1 89.6 43.5 90.3 53.9 89.7 63.8 88.2 67.5 88.5 91 95.7 102.5 99.8 110.5 103.5 118.8 108.2 132.2 114.8 134.6 112.2 140.6 107.7 142.3 105.3 146.9 96.5 151.6 90.5 155.2 83.1 159.3 71.3 161.7 65.5 164.2 60.6 167 57.1 170 54.5 176.6 49.5 187.7 39.4 191.6 36.7 203.5 31.8 207.4 29.1Z","M132.2 114.8 118.8 108.2 110.5 103.5 102.5 99.8 91 95.7 67.5 88.5 63.8 88.2 53.9 89.7 43.5 90.3 33.1 89.6 24.1 87.2 17.8 84.5 11.6 92.6 6.7 100 2.8 107.3 0 113.8 0 178.2 2.8 184.7 6.7 192.1 11.6 199.4 17.5 206.7 23.4 212.5 31.6 219.4 36.3 224.8 40 231.1 42.4 237.9 43.4 245.1 43.2 251.1 49.5 249.4 53.3 247.2 57 244.2 63.8 234.7 67.2 231.2 70.7 228.8 77.8 224.9 89.7 217.2 93.8 215.5 98 215 102.3 215.7 111 218.1 115.1 218.2 119.2 217.2 130.2 211.1 139.1 207.8 141.6 205.9 146 199.2 148.8 191.3 148.3 187.6 147.1 184.3 144.9 181.4 139.8 176.5 136.9 171.8 136.4 163.3 135.6 159.7 132.1 150.9 130.5 146 129.8 140.8 129.9 135.4 131.9 124.7 132.6 119.7Z","M190.6 180.4 185.4 180.6 180.3 181.4 175.4 182.9 163.1 188.8 157.2 190.2 152.7 189.9 148.8 191.3 146 199.2 147.7 207.2 149.8 211.2 158.2 223.2 160 226.9 162 234.2 163.4 237.7 165.8 240.9 174.9 249.8 176.3 252.4 176.4 254.9 175.4 259.5 176.9 263.8 182.2 270.1 185.4 277.2 188.1 279.9 192.2 282.8 202.7 289 207.3 292.4 211.5 292.5 215.4 293.2 222.2 295.2 227.7 295.9 231.4 287.9 234.8 282.9 236.9 277.1 239.5 267.4 243.1 257.2 245.3 253.5 247.8 250.8 249.1 247.7 252.3 242.3 253.7 237.1 252.8 234.3 247.3 224.3 242.7 221.8 239 219.1 229.8 210.5 218.5 201.6 212.8 195.7 208.7 190.1 205.9 187.4 201.9 184.9 196.7 182.6Z","M247.8 250.8 245.3 253.5 243.1 257.2 239.5 267.4 236.9 277.1 234.8 282.9 231.4 287.9 227.7 295.9 231.9 301.1 238.2 306.2 246.1 311.2 255.9 318.4 263.4 322.9 268.2 325.1 283.1 331.1 286.1 332.9 292.4 332.5 297.6 329.4 302.3 324.2 307.3 320.6 316.4 318 318.7 308.6 320.4 297.1 320.7 287.2 320.4 283.7 319.2 279.2 315.3 274.2 314.8 271.8 315.3 269.2 317.8 263.4 318.7 260.1 318.9 256.4 311.1 256.9 301.6 256 287.2 253.8 279.1 253.9 268.1 256.3 261.1 256.6 254.2 254.4Z","M412.4 194.1 410.5 205.7 409.1 211.8 407.4 217.2 405.4 221.6 403.1 224.8 400.4 227.2 399.6 235.5 400.6 244.2 399.9 247.4 398.4 250.8 394.2 258 392.7 261.7 392.2 265.5 392.8 269.2 394.3 273.1 398.1 280.6 406.4 287.9 413.1 292.6 422.3 297.5 436.4 299.4 443.1 300.8 445.9 296 447.4 290.9 450.2 284.4 454.4 279.9 458.8 272.1 462.1 267.9 466.1 264.6 471 257.9 476.8 247.5 479.9 242.6 483.2 238.8 486.6 236.2 482.9 228.2 480.9 225.7 477.9 223.3 470.2 218.9 454.8 211.4 446.1 207.8 431.3 202.4 424.8 199.2 421.4 196.6 416.6 194.7Z","M332.9 229 328.4 236.1 324.4 243.4 318.9 256.4 318.7 260.1 317.8 263.4 315.3 269.2 314.8 271.8 315.3 274.2 319.2 279.2 328.1 281.9 332.9 282.8 347.4 283.9 351.8 284.9 355.9 286.4 366.6 291.7 369.7 292.2 372.8 291.8 375.9 290.4 382.4 286.1 389.9 282.7 398.1 280.6 394.3 273.1 392.8 269.2 392.2 265.5 392.7 261.7 394.2 258 398.4 250.8 399.9 247.4 400.6 244.2 399.6 235.5 400.4 227.2 392.8 228 379.4 230.9 374.6 231.2 369.9 230.6 365.3 229.2 356.6 225.6 352.6 224.3 348.9 223.9 345.4 224.5 336 228.2Z","M613.5 198.1 623.3 195.4 626.2 193.8 629 191.2 637.2 179.5 640 176.2 643.1 174.1 646.4 172.9 653.7 171.3 657.7 169.9 666.4 165.9 670.9 164.3 675.5 163.6 680 163.7 688.6 165.1 690.7 165.1 690 157 688 155.1 677 152.9 669.2 148.1 670 146.1 676 146 680 143 679 137.1 674 136 667 138 664 140 663.4 143.7 658.2 145.3 652 141 646.9 140.8 645 138.7 645 132 639 128 639 117.5 647.4 114 664.4 112 671 118 678 119 688 113 689.1 106 692 104 692 102.8 686.9 99.8 684.6 97.7 680.3 92 675.5 92 671.4 90.3 670.4 87 660.8 84.2 656 84.4 651.3 85.5 646.6 87.5 634 94.5 630.4 95.8 624.3 96.9 619.1 99.3 611.4 106.2 608.4 107.5 605 107.7 603.6 109.8 598 114.5 589.8 121.9 586.5 123.8 579.6 126.3 575.9 132.4 574.6 136.3 574 140.8 573.5 156.4 572.9 161.8 575.6 170.9 577.6 174 581.1 177.2 586 180.2 597.1 186.4 602.1 189.4Z","M616.9 232.1 617.9 234.8 619.8 237.3 627.9 244.3 634.1 250.3 639.8 253.9 651.9 258.8 656.2 256.8 665.4 251.2 669.5 250.8 677.7 255.3 681.8 256.8 686.5 257.8 698.3 258.9 698 249 695 243 686 236 680.6 234.7 678.1 231.9 678 228.4 680.4 223.7 683 222 683.4 218.7 689 216 689.6 211.3 696.4 209.1 703 209 708 205.9 713 201 713.8 193.2 721.4 189.1 735 189 741 185 740 182.3 736.5 174.8 734.4 170.9 727.2 160.3 724.9 155.6 723 154 717.3 155.9 712.5 156.1 711 157 710.5 161.6 704 164 701.1 168.8 691 168.9 690.7 165.1 688.6 165.1 680 163.7 675.5 163.6 670.9 164.3 666.4 165.9 657.7 169.9 653.7 171.3 646.4 172.9 643.1 174.1 640 176.2 637.2 179.5 629 191.2 626.2 193.8 623.3 195.4 613.5 198.1 616.7 206.4 620.9 214.3 622.3 217.9 622.8 221.1 622.1 224Z","M546.8 264.6 548.4 268.1 553 276.1 558.9 278.9 563.8 281.9 567.5 285.1 570 288.4 574.5 295.2 577.5 298.9 580.8 298.9 587.8 300.8 595 304.2 602.5 307 610.4 307.8 623.4 306.8 628 306.8 629 304.6 632.9 300.6 636.1 294.2 641.7 279.4 643.7 275.1 649.9 263.3 651.9 258.8 639.8 253.9 634.1 250.3 627.9 244.3 619.8 237.3 617.9 234.8 616.9 232.1 613.9 232.8 610.8 234.5 607.5 237.4 600.7 245.3 597.1 248.8 593.5 251.1 589.6 252.3 581.9 253.8 577.9 255.1 565.9 260.8 561.9 261.6 554.1 261.8 550.4 262.6Z","M510.4 232.4 501.7 236.1 497.6 236.9 493.6 237.1 486.6 236.2 483.2 238.8 479.9 242.6 476.8 247.5 471 257.9 466.1 264.6 462.1 267.9 458.8 272.1 454.4 279.9 450.2 284.4 447.4 290.9 445.9 296 450.6 298.8 465.6 305.6 477.2 311.4 482.1 314.4 493 322.5 499.9 326.2 506.9 328.6 512.6 329.6 515.3 325.2 517.9 322 520.4 320 525.1 317.8 527.4 316.1 529.7 313.4 536.4 302.2 543.2 293.8 548 286.1 553 276.1 548.4 268.1 546.8 264.6 543.4 262.1 541.1 259.8 538.1 255.4 531.9 249.8 529.2 246.3 528.4 241.3 523.2 237.9Z","M553 276.1 548 286.1 543.2 293.8 536.4 302.2 529.7 313.4 527.4 316.1 525.1 317.8 520.4 320 517.9 322 515.3 325.2 512.6 329.6 511.9 334.6 509.3 344.6 508.5 349.6 508.6 354.4 509.4 358.8 512 366.5 513 372.9 520.6 374.2 527.6 374.3 534.7 372.9 544.8 369.9 550.2 369.5 555.4 371.1 562 374.3 571.5 377.7 570.7 372.8 570.9 367.6 571.9 362.4 574.4 352.6 575 348.4 575.1 339.3 576.5 334.9 579.9 329.4 581.3 325.8 582 321.3 581.8 316.1 580.8 310.5 577.5 298.9 574.5 295.2 570 288.4 567.5 285.1 563.8 281.9 558.9 278.9Z","M443.1 300.8 441.9 311.6 441.8 316 443 325.1 442 330.5 435.6 341.1 433.4 345.2 431.8 349.4 431 353.6 430.9 357.6 431.9 365.7 432.3 374.5 432.1 379.4 435.8 380.8 443.6 384.4 452.5 389.2 460.8 394.6 466.4 399.9 470.1 404.6 472.3 406.8 475.4 408.6 479.4 399.1 481.6 395.1 483.9 392.6 492.1 388.4 495.2 386.1 501.9 379.9 505.4 377.1 513 372.9 512 366.5 509.4 358.8 508.6 354.4 508.5 349.6 509.3 344.6 511.9 334.6 512.6 329.6 506.9 328.6 499.9 326.2 493 322.5 482.1 314.4 477.2 311.4 465.6 305.6 450.6 298.8 445.9 296Z","M577.5 298.9 580.8 310.5 581.8 316.1 582 321.3 581.3 325.8 579.9 329.4 576.5 334.9 575.1 339.3 575 348.4 574.4 352.6 571.9 362.4 570.9 367.6 570.7 372.8 571.5 377.7 586.2 389.2 590 393.1 592.5 396.9 594.1 400.8 596.5 398.2 603.1 388.1 605.4 386.1 612.9 384.2 615.6 382.8 625.4 375.2 629.1 373.3 637.3 370.9 641.6 369.1 646.2 366 651.5 354.4 650 347.5 648.5 344.1 644.4 337.2 642.8 333.9 642.1 330.6 642.8 321.1 641.8 318.1 639.5 315.1 636 312.3 628 306.8 623.4 306.8 610.4 307.8 602.5 307 595 304.2 587.8 300.8 580.8 298.9Z","M651.9 258.8 649.9 263.3 643.7 275.1 641.7 279.4 636.1 294.2 632.9 300.6 629 304.6 628 306.8 636 312.3 639.5 315.1 641.8 318.1 642.8 321.1 642.1 330.6 642.8 333.9 644.4 337.2 648.5 344.1 650 347.5 651.5 354.4 656 348.6 660.5 343.7 665.1 339.9 669.6 337.4 678.5 333.3 682.7 330.8 690.7 325.3 694 323.8 693.2 323.1 693.2 314.8 695.9 312.2 702 310 701.6 300.4 714 295.6 720.6 296.1 725 299 728 299 731 294.7 731 289 728 287 721.6 286.6 719 282.6 719 273 713 269 709.2 268.9 703.8 265.8 698.4 260.4 698.3 258.9 686.5 257.8 681.8 256.8 677.7 255.3 669.5 250.8 665.4 251.2 656.2 256.8Z","M646.2 366 649.5 368.2 663 374.7 666.1 376.9 668 379.2 669.9 384 674.1 389.1 685.2 397.2 694.6 406 698.9 409 710.4 415.4 712 414 712 404 710 399.2 713 395 715.6 386.4 728 383 730.6 378.4 737 375 739 353.1 734.4 349.4 734 346 731 344 708.8 344.8 708 335 705 333 698.6 332.6 697 330.8 697 326 694 323.8 690.7 325.3 682.7 330.8 678.5 333.3 669.6 337.4 665.1 339.9 660.5 343.7 656 348.6 651.5 354.4Z","M594.1 400.8 593.6 408.5 594.9 414.4 597.2 419.8 598 422.8 600 426.2 600.8 429.7 601.1 436.6 602.4 439.9 604.8 443.4 611.6 450.4 614.5 453.9 616.4 457.4 619.2 468.4 621.1 472.1 625.8 479.6 627.2 483.3 627.8 487.1 627.5 494.4 628.2 498.1 630.5 501.6 634.2 505 643.5 512 646.1 510 652.6 506.4 659.6 504 666.5 503 675.1 501.2 679.4 500.1 687.7 497.1 695.2 493.5 699 491.4 706.4 486.4 713.6 480.5 719.5 474.6 722.6 471 720 471 717 473 715.1 477.8 706.4 477.9 703.1 475.9 702 468 698 466 688 466 682.2 468.9 678.6 463.3 684 456 684.6 448.4 695 446 700 438.1 710 437 713 435 713 431 706 424.6 706.2 418.9 710.4 415.4 698.9 409 694.6 406 685.2 397.2 674.1 389.1 669.9 384 668 379.2 666.1 376.9 663 374.7 649.5 368.2 646.2 366 641.6 369.1 637.3 370.9 629.1 373.3 625.4 375.2 615.6 382.8 612.9 384.2 605.4 386.1 603.1 388.1 596.5 398.2Z","M513 372.9 505.4 377.1 501.9 379.9 495.2 386.1 492.1 388.4 483.9 392.6 481.6 395.1 479.4 399.1 475.4 408.6 477.9 413.6 481.4 418.4 489.1 427.2 492.1 431.1 494.1 434.6 497.1 443.4 500.9 446 511.9 452.4 515.9 455.6 517.1 457.7 520.1 455.2 526.6 448.9 530.2 446 534.1 443.8 542.5 440.2 547.1 437.9 551.8 434.9 561.1 427.6 565.8 424.6 570.3 422.8 574.6 422.2 578.7 422.6 586 424.1 589.4 424.3 598 422.8 597.2 419.8 594.9 414.4 593.6 408.5 594.1 400.8 592.5 396.9 590 393.1 586.2 389.2 571.5 377.7 562 374.3 555.4 371.1 550.2 369.5 544.8 369.9 534.7 372.9 527.6 374.3 520.6 374.2Z","M432.1 379.4 428.1 382.4 420.7 389.4 417.2 392.1 413.9 393.9 405.2 395.6 400.3 399.1 393.3 406.8 388.3 409.2 390.2 412.9 391.2 416.7 391.2 420.9 389.9 430.2 389.4 435.2 389.6 440.4 391.8 454.7 391.6 458.6 390.7 462.1 387.1 469.9 387.3 471.9 392.1 479.4 393.6 482.9 394.6 486.9 396.1 501.7 397.4 507.1 399.6 512.5 406.5 526.4 408.2 522.3 412.9 505.2 415.9 497.3 421.1 490.3 425.2 484 430.1 479.2 438.9 476.6 442.2 474.5 445.8 471.1 453.2 462.3 457.1 458.6 461.2 456.2 473.6 452.1 477.7 450.1 485.8 445.5 489.6 444 497.1 443.4 494.1 434.6 492.1 431.1 489.1 427.2 481.4 418.4 477.9 413.6 475.4 408.6 472.3 406.8 470.1 404.6 466.4 399.9 460.8 394.6 452.5 389.2 443.6 384.4 435.8 380.8Z","M422.3 297.5 414.2 306.3 408.5 314.1 405.6 317.5 402.5 319.9 399.4 321.1 393.1 322.4 389.9 323.9 386.7 326.7 377 338.2 373.8 341.1 364.1 346.8 361 349.2 354.8 355.1 354.4 359.4 353.4 363.3 350.4 370.1 349.6 373.1 350 375.9 351.8 378.6 357.5 384.2 360.2 387.4 362.4 390.8 364.1 394.6 371.5 399.8 379.9 404.8 388.3 409.2 393.3 406.8 400.3 399.1 405.2 395.6 413.9 393.9 417.2 392.1 420.7 389.4 428.1 382.4 432.1 379.4 432.3 374.5 431.9 365.7 430.9 357.6 431 353.6 431.8 349.4 433.4 345.2 435.6 341.1 442 330.5 443 325.1 441.8 316 441.9 311.6 443.1 300.8 436.4 299.4Z","M316.4 318 319.7 320.5 324.1 323.1 334.5 328.5 339.1 331.4 342.6 334.2 344.9 337.1 348.6 346.1 354.8 355.1 361 349.2 364.1 346.8 373.8 341.1 377 338.2 386.7 326.7 389.9 323.9 393.1 322.4 399.4 321.1 402.5 319.9 405.6 317.5 408.5 314.1 414.2 306.3 422.3 297.5 413.1 292.6 406.4 287.9 398.1 280.6 389.9 282.7 382.4 286.1 375.9 290.4 372.8 291.8 369.7 292.2 366.6 291.7 355.9 286.4 351.8 284.9 347.4 283.9 332.9 282.8 328.1 281.9 319.2 279.2 320.4 283.7 320.7 287.2 320.4 297.1 318.7 308.6Z","M286.1 332.9 279.1 342.9 276.3 348.1 273.8 353.9 271.6 359.9 270.1 365.6 267.2 378.8 266.2 381.9 262.1 391 259.8 398.2 259.7 405.4 260.6 408.8 263.8 418.3 264.1 422.2 263.8 426.8 268.1 429.4 273.2 432.1 281.8 428.8 286.2 426.6 290.6 423.7 299 417.1 303 414.4 306.8 412.9 310.3 412.4 316.6 412.8 319.6 412.4 322.3 411.2 330.2 405.8 332.9 404.9 342 404.5 345.4 403.6 348.9 401.9 356.4 397.1 360.3 395.4 364.1 394.6 362.4 390.8 360.2 387.4 357.5 384.2 351.8 378.6 350 375.9 349.6 373.1 350.4 370.1 353.4 363.3 354.4 359.4 354.8 355.1 348.6 346.1 344.9 337.1 342.6 334.2 339.1 331.4 334.5 328.5 324.1 323.1 319.7 320.5 316.4 318 307.3 320.6 302.3 324.2 297.6 329.4 292.4 332.5Z","M388.3 409.2 379.9 404.8 371.5 399.8 364.1 394.6 360.3 395.4 356.4 397.1 348.9 401.9 345.4 403.6 342 404.5 332.9 404.9 330.2 405.8 322.3 411.2 319.6 412.4 316.6 412.8 310.3 412.4 306.8 412.9 303 414.4 299 417.1 290.6 423.7 286.2 426.6 281.8 428.8 273.2 432.1 275.8 435.7 286.4 446.6 288.6 450.1 289.5 453.6 288.2 463.5 288.6 466.6 291.8 475.2 291.6 483.3 292.6 486 295.2 488.7 299.2 491.4 308.6 497.1 312.4 500.2 315.4 503.4 323.4 513.6 330.6 521.1 333.5 525.1 335.1 529.1 335.4 532 375.1 532 380.8 530.5 384.4 530 391.9 530.2 399.6 532 405.9 532 406.5 526.4 399.6 512.5 397.4 507.1 396.1 501.7 394.6 486.9 393.6 482.9 392.1 479.4 387.3 471.9 387.1 469.9 390.7 462.1 391.6 458.6 391.8 454.7 389.6 440.4 389.4 435.2 389.9 430.2 391.2 420.9 391.2 416.7 390.2 412.9Z","M207.3 292.4 205 295.3 202.6 299.4 197.6 309.4 194.9 313.9 192.2 317.4 189.3 320.1 183.3 324.8 180.2 327.7 181.6 333.7 183 336.6 190.5 345.4 192.1 348.4 192.4 351.6 191.1 358 190.7 361.4 191.2 364.9 195.8 376.2 196.8 380.1 197.6 388.2 198.8 392.4 201.2 396.4 205 400.6 214 408.6 217.8 412.6 220.6 416.6 226.1 427.9 230.3 428.5 234.4 429.6 242 432.7 245.4 433.7 248.8 433.9 254.8 431.9 260.7 428.2 263.8 426.8 264.1 422.2 263.8 418.3 260.6 408.8 259.7 405.4 259.8 398.2 262.1 391 266.2 381.9 267.2 378.8 270.1 365.6 271.6 359.9 273.8 353.9 276.3 348.1 279.1 342.9 286.1 332.9 283.1 331.1 268.2 325.1 263.4 322.9 255.9 318.4 246.1 311.2 238.2 306.2 231.9 301.1 227.7 295.9 222.2 295.2 215.4 293.2 211.5 292.5Z","M57 244.2 59.6 247.6 60.5 251.2 61.8 253.1 64.6 255.1 79 261.9 83.4 264.6 86.7 267.2 93.5 276.2 96.6 279.5 103.7 286.2 106.8 289.6 113.7 300.1 117.1 303.4 121.8 306.8 127.8 310.1 140.2 316.2 144.9 319.1 148.3 321.8 154.7 329.1 163.2 334.9 169.7 333.1 180.2 327.7 183.3 324.8 189.3 320.1 192.2 317.4 194.9 313.9 197.6 309.4 202.6 299.4 205 295.3 207.3 292.4 202.7 289 192.2 282.8 188.1 279.9 185.4 277.2 182.2 270.1 176.9 263.8 175.4 259.5 176.4 254.9 176.3 252.4 174.9 249.8 165.8 240.9 163.4 237.7 162 234.2 160 226.9 158.2 223.2 149.8 211.2 147.7 207.2 146 199.2 141.6 205.9 139.1 207.8 130.2 211.1 119.2 217.2 115.1 218.2 111 218.1 102.3 215.7 98 215 93.8 215.5 89.7 217.2 77.8 224.9 70.7 228.8 67.2 231.2 63.8 234.7Z","M43.2 251.1 41.4 259.4 38.4 265.9 36.5 269 29.6 277.6 24.6 284.9 22.5 288.8 18.9 296.3 15.9 304.6 13.7 313.1 11.2 318.7 14.7 321 17.7 323.9 19.3 326.6 20.7 332.1 22.1 334.7 24.7 337.1 28.2 339.5 39.9 345.8 45.5 349.2 51.6 352.4 62.2 356.4 65.1 359.1 65.8 361.9 70.2 365.2 84.9 371.3 93.6 376.2 100.4 381.9 102.9 380.4 111.2 380.6 114.1 379.6 117.2 377.6 126.9 368.6 136.9 361.6 140.2 358.2 143.4 353.9 149.7 344.5 152.7 340.9 155.5 338.4 163.2 334.9 154.7 329.1 148.3 321.8 144.9 319.1 140.2 316.2 127.8 310.1 121.8 306.8 117.1 303.4 113.7 300.1 106.8 289.6 103.7 286.2 96.6 279.5 93.5 276.2 86.7 267.2 83.4 264.6 79 261.9 64.6 255.1 61.8 253.1 60.5 251.2 59.6 247.6 57 244.2 53.3 247.2 49.5 249.4Z","M180.2 327.7 169.7 333.1 163.2 334.9 155.5 338.4 152.7 340.9 149.7 344.5 143.4 353.9 140.2 358.2 136.9 361.6 126.9 368.6 117.2 377.6 114.1 379.6 111.2 380.6 102.9 380.4 100.4 381.9 101.3 384.9 104.7 391.6 113.5 397.1 116.9 400 119.2 402.9 122.5 408.9 124.8 411.9 128.4 414.8 133.3 417.7 150.4 425.8 154.8 428.2 166.7 436.2 175.7 440.6 181.3 445.4 187.1 447.9 191.2 442.9 195.3 438.9 199.6 436.4 203.7 435.4 211.7 434.6 215.5 433.6 219.2 431.9 226.1 427.9 220.6 416.6 217.8 412.6 214 408.6 205 400.6 201.2 396.4 198.8 392.4 197.6 388.2 196.8 380.1 195.8 376.2 191.2 364.9 190.7 361.4 191.1 358 192.4 351.6 192.1 348.4 190.5 345.4 183 336.6 181.6 333.7Z","M104.7 391.6 102.3 405.4 101.5 408.8 99.5 414.3 94.3 424.9 92 428.4 89.3 431.2 86.4 433 79.8 435.4 76.2 437.6 72.5 441.4 68.8 446.4 61.6 458.2 55 467.7 49.2 474.9 44.4 482.9 40.2 491.3 38.4 494.4 33.9 499 38.4 502.2 41.4 504.9 49.5 514.6 55.4 520.5 59.1 523.8 66.2 529 71.2 532 172.4 532 172.6 521.8 171.1 510.6 169.4 503.4 169.2 497.9 169.9 494.8 172.7 487.1 179.7 472.4 182.4 464.8 187.1 447.9 181.3 445.4 175.7 440.6 166.7 436.2 154.8 428.2 150.4 425.8 133.3 417.7 128.4 414.8 124.8 411.9 122.5 408.9 119.2 402.9 116.9 400 113.5 397.1Z","M11.2 318.7 8.6 323 3.8 328.6 0 331.8 0 484.1 5.8 487.5 13.3 491.1 17.4 492.6 28.1 496.1 33.9 499 38.4 494.4 40.2 491.3 44.4 482.9 49.2 474.9 55 467.7 61.6 458.2 68.8 446.4 72.5 441.4 76.2 437.6 79.8 435.4 86.4 433 89.3 431.2 92 428.4 94.3 424.9 99.5 414.3 101.5 408.8 102.3 405.4 104.7 391.6 101.3 384.9 100.4 381.9 93.6 376.2 84.9 371.3 70.2 365.2 65.8 361.9 65.1 359.1 62.2 356.4 51.6 352.4 45.5 349.2 39.9 345.8 28.2 339.5 24.7 337.1 22.1 334.7 20.7 332.1 19.3 326.6 17.7 323.9 14.7 321Z","M263.8 426.8 260.7 428.2 254.8 431.9 248.8 433.9 245.4 433.7 242 432.7 234.4 429.6 230.3 428.5 226.1 427.9 219.2 431.9 215.5 433.6 211.7 434.6 203.7 435.4 199.6 436.4 195.3 438.9 191.2 442.9 187.1 447.9 182.4 464.8 179.7 472.4 172.7 487.1 169.9 494.8 169.2 497.9 169.4 503.4 171.1 510.6 172.6 521.8 172.4 532 335.4 532 335.1 529.1 333.5 525.1 330.6 521.1 323.4 513.6 315.4 503.4 312.4 500.2 308.6 497.1 299.2 491.4 295.2 488.7 292.6 486 291.6 483.3 291.8 475.2 288.6 466.6 288.2 463.5 289.5 453.6 288.6 450.1 286.4 446.6 275.8 435.7 273.2 432.1 268.1 429.4Z","M497.1 443.4 489.6 444 485.8 445.5 477.7 450.1 473.6 452.1 461.2 456.2 457.1 458.6 453.2 462.3 445.8 471.1 442.2 474.5 438.9 476.6 430.1 479.2 425.2 484 421.1 490.3 415.9 497.3 412.9 505.2 408.2 522.3 406.5 526.4 405.9 532 538.3 532 537.5 529 536.4 520.8 535.3 516 533.2 510.9 530.2 505.6 523 495.2 520.1 490.4 518.4 485.9 517.6 481.9 517.2 475.5 516.5 472.9 514.3 468.2 513.9 463.6 517.1 457.7 515.9 455.6 511.9 452.4 500.9 446Z","M491.1 77.9 495.4 71.5 497.8 68.8 506.2 61 509.4 56.9 512.6 51.5 519.3 39.5 522.7 34.4 526 30.4 529.4 27.8 535.9 23.8 539 21.2 542 17.9 550.2 7.5 549.6 0 399.8 0 406.5 7.5 408.8 10.9 410.1 14.1 411.6 20.1 413 22.8 419.2 30.6 420.1 33.1 419.6 35.8 417.2 41.4 416.6 44.4 417.2 47.6 428.1 50.1 443.9 52.6 452.4 54.5 462.1 58.2 467.1 60.8 471.8 63.6 479.5 69.5 486.4 76Z","M308.2 8.2 299.8 10.8 292.3 11.3 279.1 10.1 270.9 10.1 261.6 11 252.8 12.8 248.6 13.9 240.3 16.9 230.1 21.7 226.6 22.9 219.2 24.1 214.5 24.1 213.1 30.7 210.4 39.8 210.1 43.6 211.9 52.8 211.9 55.4 210.8 60.5 210.8 63.5 211.7 66.7 213.9 70.4 220.7 79 223.9 84 226.3 89.2 228 94.6 230.6 105.4 232.5 110.5 239.5 124.3 240.6 128.2 240.2 131.8 242.6 134.7 245.8 139.8 249.8 143.2 252.9 144.2 260.9 144.8 273.2 144.8 280.8 145.2 297 147.2 306.6 147.4 312.6 137.7 315.8 133.6 318.9 130.8 322.2 129.4 326.2 125.6 329.1 121 331.9 113.8 332.2 109.8 333.8 101.3 333.9 97 332.9 92.6 330.6 88.3 324.5 79.7 321.9 75.5 320 71.3 317.3 63.2 315.5 59.2 313 55.4 306.9 47.8 304.7 44.1 303.7 40.5 303.9 37.1 307.1 27.4 307.2 24.2 306.4 18 306.4 14.8Z","M598 422.8 589.4 424.3 586 424.1 578.7 422.6 574.6 422.2 570.3 422.8 565.8 424.6 561.1 427.6 551.8 434.9 547.1 437.9 542.5 440.2 534.1 443.8 530.2 446 526.6 448.9 520.1 455.2 517.1 457.7 513.9 463.6 514.3 468.2 516.5 472.9 517.2 475.5 517.6 481.9 518.4 485.9 520.1 490.4 523 495.2 530.2 505.6 533.2 510.9 535.3 516 536.4 520.8 537.5 529 538.3 532 627.8 532 631.5 527.4 638 517.7 643.5 512 634.2 505 630.5 501.6 628.2 498.1 627.5 494.4 627.8 487.1 627.2 483.3 625.8 479.6 621.1 472.1 619.2 468.4 616.4 457.4 614.5 453.9 611.6 450.4 604.8 443.4 602.4 439.9 601.1 436.6 600.8 429.7 600 426.2Z"]
const realmEdge=[[0,1,"M519.5 206.7 519.4 211.4 517.9 218.3 513.5 226.2 510.4 232.4"],[0,2,"M572.9 161.8 570.2 164.9 567.5 167 564.9 167.9 559.5 168.7 556.8 169.7 553.9 171.7 548 177.2 545 179.4 535.5 184.6 532.3 187.4 529 191.5 519.5 206.7"],[0,19,"M613.5 198.1 602.1 189.4 597.1 186.4 586 180.2 581.1 177.2 577.6 174 575.6 170.9 572.9 161.8"],[0,20,"M616.9 232.1 622.1 224 622.8 221.1 622.3 217.9 620.9 214.3 616.7 206.4 613.5 198.1"],[0,21,"M546.8 264.6 550.4 262.6 554.1 261.8 561.9 261.6 565.9 260.8 577.9 255.1 581.9 253.8 589.6 252.3 593.5 251.1 597.1 248.8 600.7 245.3 607.5 237.4 610.8 234.5 613.9 232.8 616.9 232.1"],[0,22,"M510.4 232.4 523.2 237.9 528.4 241.3 529.2 246.3 531.9 249.8 538.1 255.4 541.1 259.8 543.4 262.1 546.8 264.6"],[1,2,"M519.5 206.7 509.9 200.7 505.5 197.6 502.2 194.3 500.3 191.1 498.6 184.3 497.2 180.9 494.8 177.4 484.4 166.8 481.8 163.2 477.9 156.1 475.7 152.5 472.8 148.9 465.7 142"],[1,3,"M465.7 142 461.1 141 453.7 137.8 448.7 134.4 444.7 133.7 439.8 136.1"],[1,8,"M439.8 136.1 433.1 147.2 429.7 151.8 426.5 155.2 420.5 160.9 415.4 167.9 409.9 178.4 406.2 184.8"],[1,9,"M406.2 184.8 410.6 190.6 412.4 194.1"],[1,17,"M412.4 194.1 416.6 194.7 421.4 196.6 424.8 199.2 431.3 202.4 446.1 207.8 454.8 211.4 470.2 218.9 477.9 223.3 480.9 225.7 482.9 228.2 486.6 236.2"],[1,22,"M486.6 236.2 493.6 237.1 497.6 236.9 501.7 236.1 510.4 232.4"],[2,3,"M508.9 104.2 503.5 111 497.6 120.8 494.5 125.6 491.4 129.3 488.1 131.7 484.9 132.8 478.4 134.1 471.9 137.2 465.7 142"],[2,4,"M579.6 126.3 577.3 123.5 574.2 120.9 570.1 118.6 565.2 116.7 559.8 115 549.6 113 543.5 112.2 534.3 111.4 526.1 110 517 107.5 508.9 104.2"],[2,19,"M572.9 161.8 573.5 156.4 574 140.8 574.6 136.3 575.9 132.4 579.6 126.3"],[3,4,"M508.9 104.2 508 100.6 506.4 97.2 504.1 94 494.5 84.7 492.3 81.3 491.1 77.9"],[3,7,"M417.2 47.6 416.4 56 416.4 67.3 415.6 79.5 414.1 88.5 412.2 95.5"],[3,8,"M412.2 95.5 414.6 97.5 421.1 101.6 426.2 106.2 431.3 117.5 436.1 124.4 438.2 128.2 439.6 132.1 439.8 136.1"],[3,43,"M491.1 77.9 486.4 76 479.5 69.5 471.8 63.6 467.1 60.8 462.1 58.2 452.4 54.5 443.9 52.6 428.1 50.1 417.2 47.6"],[4,5,"M605 107.7 594.2 94.8 591.2 90.3 586 81.2 582.9 76.6 578.9 72 569.9 63.1 566.3 58.9 564 54.7 563.3 50.7 563.8 39.6 563 36.2 560.5 29.9 559.9 26.9 560.4 18.4 559.5 15.7 557.2 13 550.2 7.5"],[4,19,"M579.6 126.3 586.5 123.8 589.8 121.9 598 114.5 603.6 109.8 605 107.7"],[4,43,"M550.2 7.5 542 17.9 539 21.2 535.9 23.8 529.4 27.8 526 30.4 522.7 34.4 519.3 39.5 512.6 51.5 509.4 56.9 506.2 61 497.8 68.8 495.4 71.5 491.1 77.9"],[5,6,"M660.8 84.2 657.8 82 654.2 77.3 651.4 71.2 644.4 58.2 642.5 53.1 641.9 47.8 642.5 42.4 644.1 37.2 647.8 27.9 649 20.6 648.9 15 649.3 12.7 652 5.5 651.8 2.5 650.5 0"],[5,19,"M605 107.7 608.4 107.5 611.4 106.2 619.1 99.3 624.3 96.9 630.4 95.8 634 94.5 646.6 87.5 651.3 85.5 656 84.4 660.8 84.2"],[5,43,"M549.6 0 550.2 7.5"],[6,19,"M660.8 84.2 670.4 87"],[7,8,"M331.9 113.8 338.6 112.7 342.6 113.2 351.4 115 356.4 115.3 361.4 114.8 366.5 113.5 380.9 107.5 385.2 106.5 395.4 105.8 400.3 103.4 404.6 99 409.4 95.8 412.2 95.5"],[7,43,"M417.2 47.6 416.6 44.4 417.2 41.4 419.6 35.8 420.1 33.1 419.2 30.6 413 22.8 411.6 20.1 410.1 14.1 408.8 10.9 406.5 7.5 399.8 0"],[7,44,"M308.2 8.2 306.4 14.8 306.4 18 307.2 24.2 307.1 27.4 303.9 37.1 303.7 40.5 304.7 44.1 306.9 47.8 313 55.4 315.5 59.2 317.3 63.2 320 71.3 321.9 75.5 324.5 79.7 330.6 88.3 332.9 92.6 333.9 97 333.8 101.3 332.2 109.8 331.9 113.8"],[8,9,"M322.2 129.4 327.9 137.9 330.6 141.1 334.5 144.2 339.4 147.4 350.1 153.7 354.4 156.6 357.4 159.3 361.6 166.8 366.6 170.8 370.5 172.7 390.8 180.3 395.3 181.8 406.2 184.8"],[8,44,"M331.9 113.8 329.1 121 326.2 125.6 322.2 129.4"],[9,10,"M306.6 147.4 302.4 156.9 296.6 167 295.1 173.2 295.8 180.2"],[9,11,"M295.8 180.2 302.8 185.6 305.8 188.2 312.9 196.7 316.1 199.8 324.9 206.3 328.9 209.8 331.9 213.3 333.3 217.1 333.6 220.9 332.9 229"],[9,17,"M400.4 227.2 403.1 224.8 405.4 221.6 407.4 217.2 409.1 211.8 410.5 205.7 412.4 194.1"],[9,18,"M332.9 229 336 228.2 345.4 224.5 348.9 223.9 352.6 224.3 356.6 225.6 365.3 229.2 369.9 230.6 374.6 231.2 379.4 230.9 392.8 228 400.4 227.2"],[9,44,"M322.2 129.4 318.9 130.8 315.8 133.6 312.6 137.7 306.6 147.4"],[10,11,"M247.3 224.3 258.6 218.4 265.4 215.8 268.5 214.1 271.4 211.3 274.1 207.4 281.2 194.4 285.4 190 289.4 187.7 291.4 185.8 295.8 180.2"],[10,12,"M240.2 131.8 233 134.3 229.2 136.4 221.6 141.6 217.8 143.6 210.8 146.3 207.5 148.1 204.6 150.9 201.8 155.1 199.3 160.4 193.5 175.4 190.6 180.4"],[10,15,"M190.6 180.4 196.7 182.6 201.9 184.9 205.9 187.4 208.7 190.1 212.8 195.7 218.5 201.6 229.8 210.5 239 219.1 242.7 221.8 247.3 224.3"],[10,44,"M306.6 147.4 297 147.2 280.8 145.2 273.2 144.8 260.9 144.8 252.9 144.2 249.8 143.2 245.8 139.8 242.6 134.7 240.2 131.8"],[11,15,"M247.3 224.3 252.8 234.3 253.7 237.1 252.3 242.3 249.1 247.7 247.8 250.8"],[11,16,"M247.8 250.8 254.2 254.4 261.1 256.6 268.1 256.3 279.1 253.9 287.2 253.8 301.6 256 311.1 256.9 318.9 256.4"],[11,18,"M318.9 256.4 324.4 243.4 328.4 236.1 332.9 229"],[12,13,"M212.1 23.9 207.4 29.1 203.5 31.8 191.6 36.7 187.7 39.4 176.6 49.5 170 54.5 167 57.1 164.2 60.6 161.7 65.5 159.3 71.3 155.2 83.1 151.6 90.5 146.9 96.5 142.3 105.3 140.6 107.7 134.6 112.2 132.2 114.8"],[12,14,"M132.2 114.8 132.6 119.7 131.9 124.7 129.9 135.4 129.8 140.8 130.5 146 132.1 150.9 135.6 159.7 136.4 163.3 136.9 171.8 139.8 176.5 144.9 181.4 147.1 184.3 148.3 187.6 148.8 191.3"],[12,15,"M148.8 191.3 152.7 189.9 157.2 190.2 163.1 188.8 175.4 182.9 180.3 181.4 185.4 180.6 190.6 180.4"],[12,44,"M240.2 131.8 240.6 128.2 239.5 124.3 232.5 110.5 230.6 105.4 228 94.6 226.3 89.2 223.9 84 220.7 79 213.9 70.4 211.7 66.7 210.8 63.5 210.8 60.5 211.9 55.4 211.9 52.8 210.1 43.6 210.4 39.8 213.1 30.7 214.5 24.1"],[13,14,"M17.8 84.5 24.1 87.2 33.1 89.6 43.5 90.3 53.9 89.7 63.8 88.2 67.5 88.5 91 95.7 102.5 99.8 110.5 103.5 118.8 108.2 132.2 114.8"],[14,15,"M146 199.2 148.8 191.3"],[14,36,"M57 244.2 63.8 234.7 67.2 231.2 70.7 228.8 77.8 224.9 89.7 217.2 93.8 215.5 98 215 102.3 215.7 111 218.1 115.1 218.2 119.2 217.2 130.2 211.1 139.1 207.8 141.6 205.9 146 199.2"],[14,37,"M43.2 251.1 49.5 249.4 53.3 247.2 57 244.2"],[15,16,"M227.7 295.9 231.4 287.9 234.8 282.9 236.9 277.1 239.5 267.4 243.1 257.2 245.3 253.5 247.8 250.8"],[15,35,"M207.3 292.4 211.5 292.5 215.4 293.2 222.2 295.2 227.7 295.9"],[15,36,"M146 199.2 147.7 207.2 149.8 211.2 158.2 223.2 160 226.9 162 234.2 163.4 237.7 165.8 240.9 174.9 249.8 176.3 252.4 176.4 254.9 175.4 259.5 176.9 263.8 182.2 270.1 185.4 277.2 188.1 279.9 192.2 282.8 202.7 289 207.3 292.4"],[16,18,"M319.2 279.2 315.3 274.2 314.8 271.8 315.3 269.2 317.8 263.4 318.7 260.1 318.9 256.4"],[16,32,"M316.4 318 318.7 308.6 320.4 297.1 320.7 287.2 320.4 283.7 319.2 279.2"],[16,33,"M286.1 332.9 292.4 332.5 297.6 329.4 302.3 324.2 307.3 320.6 316.4 318"],[16,35,"M227.7 295.9 231.9 301.1 238.2 306.2 246.1 311.2 255.9 318.4 263.4 322.9 268.2 325.1 283.1 331.1 286.1 332.9"],[17,18,"M400.4 227.2 399.6 235.5 400.6 244.2 399.9 247.4 398.4 250.8 394.2 258 392.7 261.7 392.2 265.5 392.8 269.2 394.3 273.1 398.1 280.6"],[17,22,"M445.9 296 447.4 290.9 450.2 284.4 454.4 279.9 458.8 272.1 462.1 267.9 466.1 264.6 471 257.9 476.8 247.5 479.9 242.6 483.2 238.8 486.6 236.2"],[17,24,"M443.1 300.8 445.9 296"],[17,31,"M422.3 297.5 436.4 299.4 443.1 300.8"],[17,32,"M398.1 280.6 406.4 287.9 413.1 292.6 422.3 297.5"],[18,32,"M319.2 279.2 328.1 281.9 332.9 282.8 347.4 283.9 351.8 284.9 355.9 286.4 366.6 291.7 369.7 292.2 372.8 291.8 375.9 290.4 382.4 286.1 389.9 282.7 398.1 280.6"],[19,20,"M613.5 198.1 623.3 195.4 626.2 193.8 629 191.2 637.2 179.5 640 176.2 643.1 174.1 646.4 172.9 653.7 171.3 657.7 169.9 666.4 165.9 670.9 164.3 675.5 163.6 680 163.7 688.6 165.1 690.7 165.1"],[20,21,"M616.9 232.1 617.9 234.8 619.8 237.3 627.9 244.3 634.1 250.3 639.8 253.9 651.9 258.8"],[20,26,"M651.9 258.8 656.2 256.8 665.4 251.2 669.5 250.8 677.7 255.3 681.8 256.8 686.5 257.8 698.3 258.9"],[21,22,"M546.8 264.6 548.4 268.1 553 276.1"],[21,23,"M553 276.1 558.9 278.9 563.8 281.9 567.5 285.1 570 288.4 574.5 295.2 577.5 298.9"],[21,25,"M577.5 298.9 580.8 298.9 587.8 300.8 595 304.2 602.5 307 610.4 307.8 623.4 306.8 628 306.8"],[21,26,"M628 306.8 629 304.6 632.9 300.6 636.1 294.2 641.7 279.4 643.7 275.1 649.9 263.3 651.9 258.8"],[22,23,"M512.6 329.6 515.3 325.2 517.9 322 520.4 320 525.1 317.8 527.4 316.1 529.7 313.4 536.4 302.2 543.2 293.8 548 286.1 553 276.1"],[22,24,"M445.9 296 450.6 298.8 465.6 305.6 477.2 311.4 482.1 314.4 493 322.5 499.9 326.2 506.9 328.6 512.6 329.6"],[23,24,"M512.6 329.6 511.9 334.6 509.3 344.6 508.5 349.6 508.6 354.4 509.4 358.8 512 366.5 513 372.9"],[23,25,"M571.5 377.7 570.7 372.8 570.9 367.6 571.9 362.4 574.4 352.6 575 348.4 575.1 339.3 576.5 334.9 579.9 329.4 581.3 325.8 582 321.3 581.8 316.1 580.8 310.5 577.5 298.9"],[23,29,"M513 372.9 520.6 374.2 527.6 374.3 534.7 372.9 544.8 369.9 550.2 369.5 555.4 371.1 562 374.3 571.5 377.7"],[24,29,"M475.4 408.6 479.4 399.1 481.6 395.1 483.9 392.6 492.1 388.4 495.2 386.1 501.9 379.9 505.4 377.1 513 372.9"],[24,30,"M432.1 379.4 435.8 380.8 443.6 384.4 452.5 389.2 460.8 394.6 466.4 399.9 470.1 404.6 472.3 406.8 475.4 408.6"],[24,31,"M443.1 300.8 441.9 311.6 441.8 316 443 325.1 442 330.5 435.6 341.1 433.4 345.2 431.8 349.4 431 353.6 430.9 357.6 431.9 365.7 432.3 374.5 432.1 379.4"],[25,26,"M651.5 354.4 650 347.5 648.5 344.1 644.4 337.2 642.8 333.9 642.1 330.6 642.8 321.1 641.8 318.1 639.5 315.1 636 312.3 628 306.8"],[25,27,"M646.2 366 651.5 354.4"],[25,28,"M594.1 400.8 596.5 398.2 603.1 388.1 605.4 386.1 612.9 384.2 615.6 382.8 625.4 375.2 629.1 373.3 637.3 370.9 641.6 369.1 646.2 366"],[25,29,"M571.5 377.7 586.2 389.2 590 393.1 592.5 396.9 594.1 400.8"],[26,27,"M651.5 354.4 656 348.6 660.5 343.7 665.1 339.9 669.6 337.4 678.5 333.3 682.7 330.8 690.7 325.3 694 323.8"],[27,28,"M646.2 366 649.5 368.2 663 374.7 666.1 376.9 668 379.2 669.9 384 674.1 389.1 685.2 397.2 694.6 406 698.9 409 710.4 415.4"],[28,29,"M594.1 400.8 593.6 408.5 594.9 414.4 597.2 419.8 598 422.8"],[28,45,"M598 422.8 600 426.2 600.8 429.7 601.1 436.6 602.4 439.9 604.8 443.4 611.6 450.4 614.5 453.9 616.4 457.4 619.2 468.4 621.1 472.1 625.8 479.6 627.2 483.3 627.8 487.1 627.5 494.4 628.2 498.1 630.5 501.6 634.2 505 643.5 512"],[29,30,"M475.4 408.6 477.9 413.6 481.4 418.4 489.1 427.2 492.1 431.1 494.1 434.6 497.1 443.4"],[29,42,"M497.1 443.4 500.9 446 511.9 452.4 515.9 455.6 517.1 457.7"],[29,45,"M517.1 457.7 520.1 455.2 526.6 448.9 530.2 446 534.1 443.8 542.5 440.2 547.1 437.9 551.8 434.9 561.1 427.6 565.8 424.6 570.3 422.8 574.6 422.2 578.7 422.6 586 424.1 589.4 424.3 598 422.8"],[30,31,"M432.1 379.4 428.1 382.4 420.7 389.4 417.2 392.1 413.9 393.9 405.2 395.6 400.3 399.1 393.3 406.8 388.3 409.2"],[30,34,"M388.3 409.2 390.2 412.9 391.2 416.7 391.2 420.9 389.9 430.2 389.4 435.2 389.6 440.4 391.8 454.7 391.6 458.6 390.7 462.1 387.1 469.9 387.3 471.9 392.1 479.4 393.6 482.9 394.6 486.9 396.1 501.7 397.4 507.1 399.6 512.5 406.5 526.4"],[30,42,"M406.5 526.4 408.2 522.3 412.9 505.2 415.9 497.3 421.1 490.3 425.2 484 430.1 479.2 438.9 476.6 442.2 474.5 445.8 471.1 453.2 462.3 457.1 458.6 461.2 456.2 473.6 452.1 477.7 450.1 485.8 445.5 489.6 444 497.1 443.4"],[31,32,"M422.3 297.5 414.2 306.3 408.5 314.1 405.6 317.5 402.5 319.9 399.4 321.1 393.1 322.4 389.9 323.9 386.7 326.7 377 338.2 373.8 341.1 364.1 346.8 361 349.2 354.8 355.1"],[31,33,"M354.8 355.1 354.4 359.4 353.4 363.3 350.4 370.1 349.6 373.1 350 375.9 351.8 378.6 357.5 384.2 360.2 387.4 362.4 390.8 364.1 394.6"],[31,34,"M364.1 394.6 371.5 399.8 379.9 404.8 388.3 409.2"],[32,33,"M316.4 318 319.7 320.5 324.1 323.1 334.5 328.5 339.1 331.4 342.6 334.2 344.9 337.1 348.6 346.1 354.8 355.1"],[33,34,"M273.2 432.1 281.8 428.8 286.2 426.6 290.6 423.7 299 417.1 303 414.4 306.8 412.9 310.3 412.4 316.6 412.8 319.6 412.4 322.3 411.2 330.2 405.8 332.9 404.9 342 404.5 345.4 403.6 348.9 401.9 356.4 397.1 360.3 395.4 364.1 394.6"],[33,35,"M286.1 332.9 279.1 342.9 276.3 348.1 273.8 353.9 271.6 359.9 270.1 365.6 267.2 378.8 266.2 381.9 262.1 391 259.8 398.2 259.7 405.4 260.6 408.8 263.8 418.3 264.1 422.2 263.8 426.8"],[33,41,"M263.8 426.8 268.1 429.4 273.2 432.1"],[34,41,"M273.2 432.1 275.8 435.7 286.4 446.6 288.6 450.1 289.5 453.6 288.2 463.5 288.6 466.6 291.8 475.2 291.6 483.3 292.6 486 295.2 488.7 299.2 491.4 308.6 497.1 312.4 500.2 315.4 503.4 323.4 513.6 330.6 521.1 333.5 525.1 335.1 529.1 335.4 532"],[34,42,"M405.9 532 406.5 526.4"],[35,36,"M207.3 292.4 205 295.3 202.6 299.4 197.6 309.4 194.9 313.9 192.2 317.4 189.3 320.1 183.3 324.8 180.2 327.7"],[35,38,"M180.2 327.7 181.6 333.7 183 336.6 190.5 345.4 192.1 348.4 192.4 351.6 191.1 358 190.7 361.4 191.2 364.9 195.8 376.2 196.8 380.1 197.6 388.2 198.8 392.4 201.2 396.4 205 400.6 214 408.6 217.8 412.6 220.6 416.6 226.1 427.9"],[35,41,"M226.1 427.9 230.3 428.5 234.4 429.6 242 432.7 245.4 433.7 248.8 433.9 254.8 431.9 260.7 428.2 263.8 426.8"],[36,37,"M57 244.2 59.6 247.6 60.5 251.2 61.8 253.1 64.6 255.1 79 261.9 83.4 264.6 86.7 267.2 93.5 276.2 96.6 279.5 103.7 286.2 106.8 289.6 113.7 300.1 117.1 303.4 121.8 306.8 127.8 310.1 140.2 316.2 144.9 319.1 148.3 321.8 154.7 329.1 163.2 334.9"],[36,38,"M163.2 334.9 169.7 333.1 180.2 327.7"],[37,38,"M100.4 381.9 102.9 380.4 111.2 380.6 114.1 379.6 117.2 377.6 126.9 368.6 136.9 361.6 140.2 358.2 143.4 353.9 149.7 344.5 152.7 340.9 155.5 338.4 163.2 334.9"],[37,40,"M11.2 318.7 14.7 321 17.7 323.9 19.3 326.6 20.7 332.1 22.1 334.7 24.7 337.1 28.2 339.5 39.9 345.8 45.5 349.2 51.6 352.4 62.2 356.4 65.1 359.1 65.8 361.9 70.2 365.2 84.9 371.3 93.6 376.2 100.4 381.9"],[38,39,"M104.7 391.6 113.5 397.1 116.9 400 119.2 402.9 122.5 408.9 124.8 411.9 128.4 414.8 133.3 417.7 150.4 425.8 154.8 428.2 166.7 436.2 175.7 440.6 181.3 445.4 187.1 447.9"],[38,40,"M100.4 381.9 101.3 384.9 104.7 391.6"],[38,41,"M187.1 447.9 191.2 442.9 195.3 438.9 199.6 436.4 203.7 435.4 211.7 434.6 215.5 433.6 219.2 431.9 226.1 427.9"],[39,40,"M104.7 391.6 102.3 405.4 101.5 408.8 99.5 414.3 94.3 424.9 92 428.4 89.3 431.2 86.4 433 79.8 435.4 76.2 437.6 72.5 441.4 68.8 446.4 61.6 458.2 55 467.7 49.2 474.9 44.4 482.9 40.2 491.3 38.4 494.4 33.9 499"],[39,41,"M172.4 532 172.6 521.8 171.1 510.6 169.4 503.4 169.2 497.9 169.9 494.8 172.7 487.1 179.7 472.4 182.4 464.8 187.1 447.9"],[42,45,"M538.3 532 537.5 529 536.4 520.8 535.3 516 533.2 510.9 530.2 505.6 523 495.2 520.1 490.4 518.4 485.9 517.6 481.9 517.2 475.5 516.5 472.9 514.3 468.2 513.9 463.6 517.1 457.7"]]
// ── 4.6 세력 영토 · 지도 표시 설정 · 저장 슬롯 ─────────────────────────
let mapLook={size:1,color:1}
try{const z=JSON.parse(localStorage.getItem('sgyr-map'));if(z&&[0,1,2].includes(z.size)&&[0,1].includes(z.color))mapLook={size:z.size,color:z.color}}catch{}
const pinScale=z=>clamp(.5+z*.19,.62,.96)*[.82,1,1.22][mapLook.size]
let realmSign=''
function paintRealm(){
 const el=$('#realm');if(!el)return
 const sign=mapLook.color+'|'+S.me+'|'+S.sel+'|'+S.c.map(c=>c.o).join(',')
 if(el.dataset.sign===sign)return
 el.dataset.sign=sign
 if(!mapLook.color){el.innerHTML='';return}
 const area=S.c.map((c,i)=>c.o?'<path d="'+realmShape[i]+'" fill="'+palette(c.o)+'"'+(c.o===S.me?' class="own"':'')+'/>':'').join('')
 let inner='',front='',mine=''
 for(const [i,j,d] of realmEdge){const a=city(i).o,b=city(j).o;if(a===b){if(a)inner+=d}else if(a===S.me||b===S.me)mine+=d;else front+=d}
 el.innerHTML='<g class="area">'+area+'</g><path class="inner" d="'+inner+'"/><path class="front" d="'+front+'"/><path class="mineBack" d="'+mine+'"/><path class="mineLine" d="'+mine+'"/><path class="here" d="'+realmShape[S.sel]+'"/>'
}
function keepLook(){try{localStorage.setItem('sgyr-map',JSON.stringify(mapLook))}catch{}updateMap();paintRealm()}
actions.mapLook=(k,v)=>{
 if(k){mapLook[k]=+v;keepLook()}
 const tabs=(k,a)=>'<div class="tabs">'+a.map(([v,n])=>btn('mapLook '+k+' '+v,n,mapLook[k]===v?'active':'')).join('')+'</div>'
 const lords=listLords().sort((a,b)=>count(b)-count(a))
 sheet('지도 표시',head('도시 이름표 크기')+tabs('size',[[0,'작게'],[1,'보통'],[2,'크게']])+head('세력 색')+tabs('color',[[1,'영토에 칠하기'],[0,'칠하지 않기']])
  +head('세력별 색',lords.length+'개 세력')+'<div class="legend">'+lords.map(f=>btn('jump '+lands(f)[0],'<i style="background:'+palette(f)+'"></i><span><b>'+faction(f)+'</b><small>도시 '+count(f)+'곳'+(f===S.me?' · 아군':pact(f)?' · 휴전':'')+'</small></span>','')).join('')+'</div>'+sub('색이 없는 땅은 주인 없는 공백지입니다. 금색 선은 아군의 국경입니다.','dim'),btn('close','지도 복귀','primary'),'','mapSheet',true)
}
// 저장 슬롯. 시각은 진행 기록과 따로 보관한다.
const stampOf=i=>{try{const t=+localStorage.getItem(baseKey+i+'-at');if(!t)return '';const d=new Date(t),p=n=>String(n).padStart(2,'0');return (d.getMonth()+1)+'월 '+d.getDate()+'일 '+p(d.getHours())+':'+p(d.getMinutes())}catch{return ''}}
function slots(write){
 const card=i=>{
  const d=readSave(i),at=stampOf(i),own=d?d.c.filter(c=>c.o===d.me).length:0
  const pict=d?(d.me===CAND?'<span class="pic nobody">'+ic('flag')+'</span>':pic(H[d.me].photo)):'<span class="pic nobody">'+ic(write&&i?'plus':'safe')+'</span>'
  const title=i?'저장 슬롯 '+i:'자동 저장'
  const text=d?'<b>'+cleanName(d.custom?.name||H[d.me].name)+'군 · '+dateOf(d)+'</b><small>'+scenarioShort(d)+' · '+(d.battle?'전투 중':d.over?d.over:'도시 '+own+'곳')+' · '+d.wins+'승</small>'+(at?'<small>'+at+' 저장</small>':''):'<b>비어 있음</b><small>'+(write?i?'누르면 지금 상황을 저장합니다':'명령을 내리면 저장됩니다':'저장한 기록이 없습니다')+'</small>'
  return btn((write?'write ':'read ')+i,pict+'<div class="grow"><em>'+title+'</em>'+text+'</div><span class="slotGo">'+(write?(i?d?'덮어쓰기':'저장':'자동'):'불러오기')+'</span>','line slot'+(i?'':' auto')+(d?'':' vacant'),write?!i:!d)
 }
 sheet(write?'진행 상황 저장':'불러오기',(write?head('저장 슬롯','3개'):head('이어서 하기'))+(write?[1,2,3]:[0,1,2,3]).map(card).join('')+(write?head('자동 저장')+card(0):'')+sub(write?'명령을 내릴 때마다 자동 저장합니다. 슬롯 세 곳에 저장한 기록은 새 게임을 시작해도 그대로 남습니다.':'불러오면 현재 자동 저장이 선택한 기록으로 바뀝니다.'),btn('close',write?'지도 복귀':'닫기','primary'),S?'menu':'','slotSheet')
}

// ── 4.4 전장 표시 ─────────────────────────────────────────────────────
function drawZones(B){
 if(B.stance!=='field')return
 const land=terrain(B.b),tag=(s,x,y,c)=>{ctx.globalAlpha=.85;textAt(s,x,y,25,c);ctx.globalAlpha=1}
 ctx.save()
 if(land==='숲'){
  for(const [x,w] of [[0,255],[745,255]]){
   const g=ctx.createLinearGradient(x?1000:0,0,x?745:255,0);g.addColorStop(0,'rgba(6,34,14,.62)');g.addColorStop(1,'rgba(6,34,14,.08)');ctx.fillStyle=g;ctx.fillRect(x,0,w,1250)
  }
  ctx.setLineDash([10,16]);ctx.lineWidth=3;ctx.strokeStyle='#bfe7a166';for(const x of [255,745]){ctx.beginPath();ctx.moveTo(x,60);ctx.lineTo(x,1190);ctx.stroke()}
  ctx.setLineDash([]);tag('숲 · 매복',118,640,'#cdeeb4');tag('숲 · 매복',882,640,'#cdeeb4')
 }else if(land==='산지'){
  for(const [r,a] of [[1,.2],[.72,.2],[.44,.22]]){ctx.beginPath();ctx.ellipse(500,625,172*r,138*r,0,0,7);ctx.fillStyle='rgba(246,214,150,'+a+')';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#5b3f22aa';ctx.stroke()}
  tag('고지',500,625,'#ffe9b5')
 }else if(land==='강변'){
  ctx.fillStyle='rgba(24,92,112,.26)';ctx.fillRect(770,0,230,1250);ctx.setLineDash([10,16]);ctx.lineWidth=3;ctx.strokeStyle='#a9e6ee77';ctx.beginPath();ctx.moveTo(770,40);ctx.lineTo(770,1210);ctx.stroke();ctx.setLineDash([]);tag('강물',888,640,'#c9f3f6')
 }
 ctx.restore()
}
function drawWeather(B){
 const wx=B.wx;if(!wx||wx==='clear')return
 ctx.save()
 const t=B.time,move=(i,a,b,m)=>((i*a+t*b)%m+m)%m
 if(wx==='rain'){ctx.fillStyle='rgba(16,34,52,.2)';ctx.fillRect(0,0,1000,1250);ctx.strokeStyle='#cfe6f566';ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<70;i++){const x=move(i,137,-160,1050),y=move(i,263,1150,1300);ctx.moveTo(x,y);ctx.lineTo(x-9,y+44)}ctx.stroke()}
 if(wx==='wind'){ctx.strokeStyle='#fff0c84a';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<20;i++){const x=move(i,211,620,1300)-150,y=(i*173)%1250;ctx.moveTo(x,y);ctx.quadraticCurveTo(x+70,y-13,x+150,y+5)}ctx.stroke()}
 if(wx==='snow'){ctx.fillStyle='rgba(214,230,240,.13)';ctx.fillRect(0,0,1000,1250);ctx.fillStyle='#ffffffb0';for(let i=0;i<64;i++){const x=(move(i,149,-26,1040)+22*Math.sin(t+i)),y=move(i,227,95,1280);ctx.beginPath();ctx.arc(x,y,2.6+i%3,0,7);ctx.fill()}}
 ctx.restore()
}
function drawFacing(u){
 const a=Math.atan2(u.fy,u.fx);ctx.save();ctx.translate(u.x+u.fx*66,u.y+u.fy*66);ctx.rotate(a);ctx.fillStyle=u.t?'#ff9a7bcc':'#8ffbe4cc';ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-8,-11);ctx.lineTo(-3,0);ctx.lineTo(-8,11);ctx.closePath();ctx.fill();ctx.restore()
}
function drawGear(u){
 if(!u.eng)return
 ctx.save();ctx.translate(u.x+46,u.y-16);ctx.lineCap='round'
 const bar=(a,b,x,y,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()}
 if(u.eng===1){bar(0,34,0,-30,'#2a1a10',17);bar(0,34,0,-30,'#8a5a30',11);bar(0,-30,0,-38,'#c9c6b4',14);for(const y of [-10,18])for(const x of [-14,14]){ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill()}}
 else{for(const x of [-9,9])bar(x,36,x,-42,'#2a1a10',7);for(const x of [-9,9])bar(x,36,x,-42,'#b98a50',4);for(let y=-34;y<36;y+=13)bar(-9,y,9,y,'#dcb67a',4)}
 ctx.restore()
}
// 다른 아군과 싸우느라 등을 돌린 적이 가장 좋은 표적이다.
const flankPrey=(B,u)=>party(B,1).filter(x=>!veiled(B,x,u)&&!walled(B,x)).sort((a,b)=>{const w=x=>distance(u,x)-(x.focus!=null&&x.focus!==u.id?260:0)-sideOf(B,u,x)*120;return w(a)-w(b)})[0]
actions.flank=()=>{
 const B=S.battle,u=B?.u[chosen];if(!u||!living(u))return
 if(u.k===2)return banner('궁병은 우회할 수 없습니다. 위치를 지키며 쏘게 하세요')
 if(B.stance==='siege'&&!B.def&&B.wallHp>0)return banner('성문을 연 뒤에 우회할 수 있습니다')
 const v=(u.mark!=null&&living(B.u[u.mark])?B.u[u.mark]:null)||flankPrey(B,u)
 if(!v)return banner('우회할 표적이 없습니다')
 orderUnit(u,'flank',v);banner(squadTitle(u)+' → '+squadTitle(v)+' 측면으로 우회');sound(622);refreshField()
}
// 공성 병기 선택
actions.gear=k=>{
 const spears=spearsOf(plan.ids,plan.kinds).length,g=plan.gear^+k
 if(gearList(g).length>spears)return toast('병기 하나에 창병 부대 하나가 필요합니다.')
 plan.gear=g;plan.gearSet=true;preparation(true)
}
function gearPanel(pred,wall){
 const spears=spearsOf(plan.ids,plan.kinds).length
 while(gearList(plan.gear||0).length>spears)plan.gear=plan.gear===3?1:0
 if(!plan.gearSet&&pred.stance==='siege'&&spears&&wall>=20&&S.gold>1000)plan.gear=1
 const card=(k,n,cost,body)=>btn('gear '+k,'<div class="grow"><b>'+n+'</b><small>'+body+'</small></div>'+money(cost),'line selectable '+(plan.gear&k?'picked':''))
 return head('공성 병기','창병 부대 '+spears+'개')+card(1,'충차',300,'창병 한 부대가 성문을 4배 빠르게 부숩니다')+card(2,'운제',250,'성벽에 닿으면 성루의 화살을 막고 수비를 흔듭니다. 궁병과 좋습니다')+sub('적이 성 밖으로 요격해 오면 병기를 쓰지 않고 비용도 들지 않습니다.','dim')
}
const skyLine=b=>'<div class="adviceNote sky"><b>'+weatherName[weatherAt(b)]+'</b> · '+weatherNote[weatherAt(b)]+'<br><b>'+terrain(b)+'</b> 야전 · '+landNote[terrain(b)]+'</div>'

;
document.documentElement.style.setProperty('--regalia','url('+art.emblems+')')
const badge=j=>'<i aria-hidden="true" class="regalia" style="background-position:'+j%3*50+'% '+Math.floor(j/3)*100+'%"></i>'
function badgeTitle(t){let j=[/내정|개발|보수|민심|운영 방침|군주 메뉴/,/인재|인사|포상|등용|교섭|재야|인물|관직|휘하|탐색/,/군사|방어전|수송/,/기술|대업|군보|기록/,/외교|세력 현황/,/출진|공략|전투/].findIndex(p=>p.test(t));return j<0?'':badge(j)}
const scores=[['천하의 문'], ['깃발 아래'], ['봄 · 복사꽃'], ['여름 · 강물'], ['가을 · 낙엽'], ['겨울 · 설야'], ['궁중의 등불'], ['옥새와 서신'], ['출진의 북'], ['불타는 전장'], ['개선행렬'], ['저무는 별']]
let musicMix={bg:46,fx:68,pick:-1},nowScore=-1
const trackUrl=i=>'audio/'+String(i+1).padStart(2,'0')+'.mp3'
try{const z=JSON.parse(localStorage.getItem('sgyr-musicMix'));if(z&&[z.bg,z.fx,z.pick].every(Number.isInteger)&&z.bg>=0&&z.bg<=100&&z.fx>=0&&z.fx<=100&&z.pick>=-1&&z.pick<scores.length)musicMix=z}catch{}
// 4.8 · 지도에서는 메뉴를 열거나 달을 넘겨도 한 곡이 끝까지 이어지고, 끝나면 다음 곡으로 넘어간다.
const air={track:null,step:0,at:0}
let onWorld=false,battleAt=0,fadeEnd=0
const worldAir=()=>musicMix.pick<0&&mode==='world'&&!S?.over||musicMix.pick<0&&mode==='battle'&&!battleReady()
const battleReady=()=>battleAt&&performance.now()-battleAt>900
function nextAir(){air.step++;air.track=air.step%2?(air.step%4===1?6:7):2+season();air.at=0}
function scoreNow(){
 if(musicMix.pick>=0)return musicMix.pick
 if(mode==='title'||!S)return 0
 if(S.over)return S.over==='패망'?11:10
 if(mode==='battle'&&battleReady())return 9
 return air.track??=2+season()
}
let bgm=null,playingRequest=0,audioBlocked=false,priorMix=[46,68],bgGain,sourceNode
try{const old=JSON.parse(localStorage.getItem('sgyr-levels'));if(Array.isArray(old)&&old.length===2&&old.every(x=>Number.isInteger(x)&&x>=0&&x<=100))priorMix=old}catch{}
function bgStatus(){
 const info=document.getElementById('nowMusic')
 if(info)info.textContent=audioBlocked?'재생 대기 · 곡을 다시 누르세요':!musicMix.bg?'배경음악 꺼짐':(bgm?.paused?'준비 중 · ':'재생 중 · ')+scores[scoreNow()][0]
}
function playTrack(){
 if(playingRequest||!bgm.paused)return
 const req=++playTrack.seq;playingRequest=req
 bgm.play().catch(e=>{if(req===playingRequest&&e.name!=='AbortError'){audioBlocked=true;bgStatus();toast('음악을 재생하지 못했습니다. 악방에서 곡을 다시 선택하세요.')}}).finally(()=>{if(req===playingRequest)playingRequest=0})
}
playTrack.seq=0
function unlockAudio(){
 try{soundCtx??=new (window.AudioContext||window.webkitAudioContext)();soundCtx.resume()}catch{}
 if(!bgm){
  bgm=new Audio();bgm.loop=true;bgm.preload='none'
  if(soundCtx&&location.protocol!=='file:')try{
    bgGain=soundCtx.createGain();bgGain.gain.value=0;bgGain.connect(soundCtx.destination)
    sourceNode=soundCtx.createMediaElementSource(bgm);sourceNode.connect(bgGain)
  }catch{bgGain=null}
  bgm.onended=()=>{if(onWorld){nextAir();conduct();bgStatus()}}
  bgm.onplaying=()=>{audioBlocked=false;bgStatus()}
  bgm.onerror=()=>{audioBlocked=true;bgStatus()}
  setInterval(conduct,250)
 }
 if(audioBlocked){audioBlocked=false;nowScore=-1}
 conduct()
}
function conduct(){
 if(!bgm)return
 if(!musicMix.bg||document.hidden){if(!bgm.paused)bgm.pause();return}
 const now=performance.now()
 battleAt=mode==='battle'?battleAt||now:0
 const i=scoreNow(),world=worldAir(),gain=bgGain?.gain,target=musicMix.bg/100
 let fresh=false
 if(i!==nowScore){
  // 흐르던 곡을 먼저 줄인 뒤 바꾼다.
  if(gain&&nowScore>=0&&!bgm.paused&&!fadeEnd){const t=soundCtx.currentTime;gain.cancelScheduledValues(t);gain.setValueAtTime(gain.value,t);gain.linearRampToValueAtTime(0,t+.6);bgGain.level=-1;fadeEnd=now+620}
  if(fadeEnd&&now<fadeEnd)return
  fadeEnd=0
  if(onWorld&&!world)air.at=bgm.currentTime||0
  const back=world&&!onWorld?air.at:0
  playingRequest=0;audioBlocked=false;nowScore=i;fresh=true;bgm.src=trackUrl(i)
  if(back>1)bgm.addEventListener('loadedmetadata',()=>{if(nowScore===i&&back<bgm.duration-1)try{bgm.currentTime=back}catch{}},{once:true})
 }else fadeEnd=0
 onWorld=world;bgm.loop=!world
 if(gain){
  if(fresh||bgGain.level!==target){const t=soundCtx.currentTime;gain.cancelScheduledValues(t);gain.setValueAtTime(fresh?0:gain.value,t);gain.linearRampToValueAtTime(target,t+(fresh?.9:.12));bgGain.level=target}
 }else bgm.volume=target
 if(!audioBlocked)playTrack()
}
function cue(k){
 if(k==='win')return chime()
 if(k==='gong'){[117,235,349,481,715].forEach((f,j)=>sound(f,0,2.5-j*.22,.104/(1+j)));return}
 const tones={coins:[784,1175,1568],fight:[130,98,130,196],defend:[98,130,165],cmd:[294,220],skill:[370,740],dom:[392,523],army:[147,196],march:[131,196,262],people:[523,659],study:[440,659,880],diplo:[330,494],do:[523,784],close:[330,220],saveGov:[659,523],writeNow:[520,780],resolve:[392,523,659],pickLord:[294,392],begin:[196,294,392,587],cycle:[330,440],offer:[660,784],scout:[523,784,988],scoutCity:[523,659],setRank:[440,587,740],unrank:[330,262],setAdvisor:[440,660,880],clearAdvisor:[330,262],setGov:[392,523,659],pickRank:[440,550],pickAdvisor:[523,659],peopleAt:[392,523]}
 const a=tones[k]||[490]
 a.forEach((f,i)=>sound(f,i*.079,a.length===1?.085:.42,.045,f<300?'triangle':'sine'))
}
function audioMenu(){
 const slider=(k,l)=>'<label class="mix">'+l+'<input type="range" min="0" max="100" id="musicMix'+k+'" value="'+musicMix[k]+'"><b>'+musicMix[k]+'</b></label>'
 sheet('궁중 악방',bannerArt(art.town,'악곡 열두 수','자동 연주는 지도에서 메뉴를 열거나 달을 넘겨도 곡이 끊기지 않고 차례로 이어집니다. 전투가 시작되면 전장의 곡으로 바뀌고, 끝나면 듣던 곡이 이어집니다.')+slider('bg','배경음악')+slider('fx','효과음')+btn('listen -1','자동 연주'+(musicMix.pick<0?'　◆ '+scores[scoreNow()][0]:''),musicMix.pick<0?'primary autoSong':'autoSong')+'<div id="nowMusic" role="status"></div><div class="opts">'+scores.map(([n],j)=>btn('listen '+j,(musicMix.pick===j?'♫ ':'')+n,musicMix.pick===j?'primary':'')).join('')+'</div>',row(btn('silence',musicMix.bg||musicMix.fx?'모두 끄기':'소리 켜기'),btn('close','확인','primary')))
 bgStatus()
 for(const k of ['bg','fx']){
  const el=$('#musicMix'+k)
  el.oninput=()=>{musicMix[k]=+el.value;el.nextElementSibling.textContent=el.value;syncMix()}
  el.onchange=()=>{if(k==='fx')cue('people');const toggle=panel.querySelector('[data-a=silence]');if(toggle)toggle.textContent=musicMix.bg||musicMix.fx?'모두 끄기':'소리 켜기'}
 }
}
function syncMix(){
 try{localStorage.setItem('sgyr-musicMix',JSON.stringify(musicMix))}catch{}
 conduct();bgStatus()
 $$('button.sound').forEach(b=>b.innerHTML=ic(musicMix.bg||musicMix.fx?'loud':'mute'))
}
actions.listen=j=>{musicMix.pick=+j;musicMix.bg=musicMix.bg||40;syncMix();audioMenu()}
actions.silence=()=>{
 if(musicMix.bg||musicMix.fx){priorMix=[musicMix.bg,musicMix.fx];try{localStorage.setItem('sgyr-levels',JSON.stringify(priorMix))}catch{}musicMix.bg=musicMix.fx=0}
 else [musicMix.bg,musicMix.fx]=priorMix
 syncMix();audioMenu()
}
document.addEventListener('visibilitychange',()=>{if(soundCtx)document.hidden?soundCtx.suspend():soundCtx.resume();conduct()})
window.addEventListener('pagehide',()=>bgm?.pause())
window.addEventListener('pageshow',conduct)
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled||b.closest('#board'))return
 const spark=document.createElement('i');spark.className='glint';spark.style.left=e.clientX+'px';spark.style.top=e.clientY+'px';document.body.append(spark);setTimeout(()=>spark.remove(),480)
})

;
const baseKey='sgyr194-v1-'
let volatileStore={},warnedStorage=false
function saveGame(slot=0){
 if(!S)return false
 const achieved=honor();if(achieved){toast(achieved,3200);cue("win")}
 const data=JSON.stringify(S)
 volatileStore[slot]=data
 try{localStorage.setItem(baseKey+slot,data);try{localStorage.setItem(baseKey+slot+'-at',String(Date.now()))}catch{}return true}catch{
  if(!warnedStorage||slot)toast('이 브라우저에서는 저장할 수 없습니다. 사생활 보호 모드인지 확인하세요.',4000)
  warnedStorage=true;return false
 }
}
function saveIfCurrent(){
 if(!S)return false
 try{const latest=localStorage.getItem(baseKey+0);if(latest!==volatileStore[0]&&!warnedStorage)return false}catch{}
 return saveGame()
}
function validate(s){
 const num=(n,m=999999999)=>Number.isInteger(n)&&n>=0&&n<=m,who=f=>sides.some(row=>row[0]===f),pos=n=>num(n,cities.length-1)
 if(!s||![1,2,3,4].includes(s.v)||!who(s.me)||!num(s.diff,2)||!pos(s.sel)||!num(s.ap,9)||!Array.isArray(s.c)||s.c.length!==cities.length)return false
 fitState(s);if(!checkMore(s,num,pos,t=>typeof t==='string'&&t.length<=300&&!/[<>&"'\x00-\x1f]/.test(t)))return false
 if(!['','천하 통일','천하 삼분','패망'].includes(s.over)||!['turn','gold','rice','wins','attacks'].every(k=>num(s[k])))return false
 const ok=t=>typeof t==='string'&&t.length<=300&&!/[<>&"'\x00-\x1f]/.test(t)
 for(const table of [s.duties,s.rewards])if(table!=null&&(typeof table!=='object'||Array.isArray(table)||!Object.entries(table).every(([k,v])=>/^[1-9]\d{0,2}$/.test(k)&&+k<=445&&v===1)))return false
 if(s.civilPoints!=null&&!num(s.civilPoints))return false
 if(s.merit!=null&&!num(s.merit)||s.goal&&(!num(s.goal.i,3)||!num(s.goal.base)||!num(s.goal.end)||typeof s.goal.paid!=='boolean'))return false
 if(s.report&&(!pos(s.report.i)||!Array.isArray(s.report.news)||!s.report.news.every(ok)||s.report.event!=null&&!num(s.report.event,affairs.length-1)||!['g','r','n'].every(k=>num(s.report[k]))))return false
 if(!Array.isArray(s.log)||!s.log.every(r=>Array.isArray(r)&&r.length===2&&r.every(ok))||s.summary!=null&&!ok(s.summary))return false
 if(!!s.custom!==(s.me===CAND))return false
 if(s.custom){
  const c=s.custom
  if(c.name!==cleanName(c.name)||!c.name||!num(c.photo,489)||c.photo<440||!Array.isArray(c.k)||!c.k.every(k=>typeof k==='string'&&Object.hasOwn(effects,k))||!Array.isArray(c.v)||c.v.length!==5||!c.v.every(n=>num(n,100)))return false
  c.han='';c.role='군주';c.alias=''
  if(c.parts&&![['face',15],['hair',7],['beard',9],['hat',8]].every(([k,n])=>num(c.parts[k],n)))return false
 }
 if(s.v===4&&s.custom&&[1,4].includes(s.sc)&&s.c.filter(c=>Array.isArray(c?.h)&&c.h.includes(45)).length===2){
  const home=s.c.find(c=>c.o===CAND&&c.h.includes(CAND)&&c.h.includes(45))
  if(home){home.h=home.h.filter(h=>h!==45);if(home.governor===45)home.governor=0}
 }
 if(s.v===2){
  s.v=3;s.ranks={};s.advisor={};s.discovered={}
  for(const c of s.c){if(c&&typeof c==='object'){if(Object.hasOwn(c,'tax'))delete c.tax;if(Array.isArray(c.free))for(const id of c.free)if(Number.isInteger(id)&&id>0)s.discovered[id]=0}}
  if(Array.isArray(s.log)){s.log.unshift(['개편 안내','관직·군사 제도가 열렸습니다. 기존 등용 목록의 인재는 그대로 두고, 새로 등장하거나 대기하던 인재는 인사 탐색으로 발견해야 합니다.']);if(s.log.length>90)s.log.pop()}
 }
 if(s.v===3){
  s.v=4;s.sc=2;s.y=194;s.m=9
  if(!s.stanceTally||typeof s.stanceTally!=='object'||Array.isArray(s.stanceTally))s.stanceTally={field:0,siege:0}
  if(s.battle){
   const bt=s.battle,cw=s.c&&s.c[bt.b]?s.c[bt.b].wall:40
   if(bt.stance!=='field'&&bt.stance!=='siege')bt.stance='siege'
   if(!Number.isFinite(bt.wall0)||bt.wall0<0||bt.wall0>100)bt.wall0=cw
   if(!Number.isFinite(bt.wallMax)||bt.wallMax<=0)bt.wallMax=Math.max(90,Math.round(bt.wall0*9))
   if(!Number.isFinite(bt.wallHp))bt.wallHp=bt.stance==='siege'?bt.wallMax:0
   bt.wallHp=clamp(bt.wallHp,0,bt.wallMax)
   if(!Array.isArray(bt.bl))bt.bl=[]
  }
  if(s.result){
   const r=s.result
   if(r.stance!=='field'&&r.stance!=='siege')r.stance='siege'
   if(!num(r.wall0,100))r.wall0=0;if(!num(r.wall1,100))r.wall1=0;if(!num(r.mit,100))r.mit=0
   if(!num(r.counter))r.counter=0;if(!num(r.walls))r.walls=0
  }
  if(Array.isArray(s.log)){s.log.unshift(['개편 안내','다섯 시대와 요격·농성 방어전 개편이 적용되었습니다. 이 기록은 194년 군웅할거로 이어집니다.']);if(s.log.length>90)s.log.pop()}
 }
 const extended=s.v===4
 if(extended&&!checkNewState(s))return false
 const ids=extended?s.absent.concat(s.captives.map(x=>x.id)):[]
 for(const c of s.c){
   if(!c||c.o!==0&&(!who(c.o)||c.o===CAND&&!s.custom)||!Array.isArray(c.h)||!Array.isArray(c.free)||!['n','ag','com','wall','dr','order'].every(k=>num(c[k])))return false
   if(c.governor!=null&&c.governor!==0&&!c.h.includes(c.governor))return false
   ids.push(...c.h,...c.free);if(extended)ids.push(...c.reserve)
 }
 let top=s.custom?441+(extended?s.retinue.length:0):440
 if(ids.length!==top||new Set(ids).size!==top||!ids.every(h=>num(h,top)&&h))return false
 if(!s.over&&!s.c.some(c=>c.o===s.me))return false
 const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o)
 const gid=k=>/^[1-9]\d{0,2}$/.test(k)&&+k<=top
 const fid=k=>/^[1-9]\d{0,2}$/.test(k)&&sides.some(row=>row[0]===+k)
 for(const k of ['xp','pacts','favor'])if(!isObj(s[k])||!Object.entries(s[k]).every(([key,n])=>(k==='xp'?gid(key):fid(key))&&num(n)))return false
 for(const k of ['loyal','hireLog'])if(s[k]!=null&&(k==='loyal'?!isObj(s[k])||!Object.entries(s[k]).every(([key,n])=>gid(key)&&num(n)):!isObj(s[k])||!Object.entries(s[k]).every(([key,v])=>gid(key)&&!!v&&num(v.turn)&&num(v.tries))))return false
 if(extended){
  if(!['ranks','advisor','discovered'].every(k=>isObj(s[k])))return false
  for(const k of Object.keys(s.ranks))if(!gid(k))return false
  for(const k of Object.keys(s.advisor))if(!fid(k))return false
  for(const k of Object.keys(s.discovered))if(!gid(k))return false
  const inH=new Map();for(const c of s.c)for(const id of c.h)inH.set(id,c.o)
  const scaleOf=f=>s.c.reduce((n,c)=>n+(c.o===f?1:0),0)+(f===s.me?Math.min(2,Math.floor((Number(s.merit)||0)/3)):0)
  const slotsOf=f=>{const sc=scaleOf(f),m={};for(const r of ranks)if(sc>=r.need)m[r.k]=r.slots;return m}
  const employed=new Set(),slotUse={}
  for(const [k,v] of Object.entries(s.ranks)){
   const id=+k,f=inH.get(id)||0,rk=rankMap[v]
   if(!rk||!f||f===id||employed.has(id)||Number(s.advisor[f])===id)return false
   const sl=slotsOf(f);if(!sl[v])return false
   const key=f+':'+v;slotUse[key]=(slotUse[key]||0)+1;if(slotUse[key]>sl[v])return false
   employed.add(id)
  }
  for(const [k,v] of Object.entries(s.advisor)){
   const f=+k,loc=inH.get(v)
   if(!loc||loc!==f||v===f||employed.has(v))return false
   employed.add(v)
  }
 }
 for(const w of [s.pending,s.warn])if(w&&(!pos(w.from)||!pos(w.to)||!who(w.enemy)||s.c[w.from].o!==w.enemy))return false
 if(s.result){
 const r=s.result
 if(!['field','siege'].includes(r.stance)||!['wall0','wall1','mit'].every(k=>num(r[k],100))||!num(r.counter,99999999)||!num(r.walls,99999999))return false
 if((r.withdrawn!=null&&!num(r.withdrawn))||!ok(r.headline)||!ok(r.detail)||!['a','b','own','enemy','sec'].every(k=>num(r[k]))||!Array.isArray(r.stars)||!r.stars.every(h=>ids.includes(h)))return false
 }
 const b=s.battle
 if(b){
  if(Array.isArray(b.u))fitBattle(b)
  if(!pos(b.a)||!pos(b.b)||!adj[b.a].includes(b.b)||![1,2,4].includes(b.rate)||!Array.isArray(b.u)||b.u.length>8||!Array.isArray(b.ev)||!Number.isFinite(b.time)||b.over||!num(b.n)||!num(b.d))return false
  if(!['field','siege'].includes(b.stance))return false
  if(!Number.isFinite(b.wall0)||b.wall0<0||b.wall0>100||!Number.isFinite(b.wallMax)||b.wallMax<=0||!Number.isFinite(b.wallHp)||b.wallHp<0||b.wallHp>b.wallMax)return false
  if(b.stance==='field'&&b.wallHp!==0)return false
  if(![0,1].every(t=>b.u.some(u=>t===u.t&&living(u))))return false
  if(!b.u.every((u,j)=>u.id===j&&num(u.h,top)&&num(u.t,1)&&num(u.k,2)&&['move','hold','auto','out','focus','flank'].includes(u.order)&&['x','y','range','spd','pow','arm','cd','charge','stun','buff','swings','n','n0','mor','fx','fy','hx','hy','amb','go'].every(k=>Number.isFinite(u[k]))&&(!u.spot||[u.spot.x,u.spot.y].every(Number.isFinite))&&(u.mark==null||num(u.mark,7))&&(u.focus==null||num(u.focus,7))))return false
  b.ev=[]
 }
 if(!extended){s.retinue=[];s.capital=s.custom?16:Math.max(0,s.c.findIndex(c=>c.h.includes(s.me)));resetTime(s,true);s.log.unshift(['개편 안내','기존 영지와 소속 장수를 유지하고 미등용 인물만 새 연표에 맞춰 배치했습니다. 관직·군사 제도와 인사 탐색이 열렸습니다.'])}
 return true
}
function readSave(slot){
 let data=volatileStore[slot];if(!warnedStorage)try{data=localStorage.getItem(baseKey+slot)||data}catch{}
 try{const s=JSON.parse(data);return validate(s)?s:null}catch{return null}
}
async function loadGame(state){
 if(!state)return toast('유효한 저장 기록이 없습니다.')
 if(state.custom)await drawCustom([state.custom,...state.retinue])
 S=state
 sanitizeCourts()
 for(const c of S.c)for(const id of c.free)if(S.discovered[id]==null)S.discovered[id]=S.turn
 if(S.battle)fieldScreen(true)
 else enterWorld(true)
 saveGame()
}
actions.continue=()=>loadGame(readSave(0))
actions.menu=()=>{
 const entries=[['star','군주의 대업','objectives'],['flag','천명','crown'],['war','군단','legions'],['gift','보물','treasure'],['people','포로','captives'],['loud','음악 설정','audio'],['safe','저장','saves'],['book','불러오기','loads'],['people','인물록','roster'],['flag','세력 현황','nation'],['book','기술 개발','study'],['people','참모 조언','advice'],['scroll','군정 기록','log'],['map','도시 일람','cities'],['star','도움말','guide'],['home','첫 화면','home']]
 if(entries.length%2)entries.push(['people','포상','people 4'])
 sheet('군주 메뉴','<div class="lordInfo">'+face(S.me,'lg')+'<div><h2>'+faction(S.me)+'</h2>'+sub(scenarioTitle(S)+' · '+today()+' · 도시 '+mine().length+'곳 · '+S.wins+'승')+'</div>'+ib('audio',musicMix.bg||musicMix.fx?'loud':'mute','음악과 효과음')+'</div><div class="opts">'+entries.map(([k,l,a])=>btn(a,ic(k)+l)).join('')+'</div>'+sub('이 기기의 브라우저에 자동 저장됩니다. 지도 아래의 저장에서 슬롯 세 곳에 따로 남길 수 있습니다.'),btn('close','지도 복귀','primary'))
}
actions.home=()=>{saveIfCurrent();home()}
const slotDesc=s=>cleanName(s.custom?.name||H[s.me].name)+'군 · '+scenarioShort(s)+' · '+dateOf(s)
actions.saves=()=>slots(true)
actions.loads=()=>slots(false)
actions.write=i=>{if(readSave(i))sheet('저장 슬롯 '+i+' 덮어쓰기',sub('기존 기록을 현재 진행 상황으로 교체할까요?'),row(btn('saves','취소'),btn('writeNow '+i,'저장','primary')),'saves');else actions.writeNow(i)}
actions.writeNow=i=>{const ok=saveGame(+i);slots(true);if(ok)toast('저장 슬롯 '+i+'에 저장했습니다.')}
actions.read=i=>loadGame(readSave(i))
actions.guide=()=>sheet('군주를 위한 길잡이','<div class="scenery" style="background-image:url('+art.town+')"></div>'+head('천하 통일')+sub('모든 적 세력을 무너뜨리면 승리합니다. 영지가 늘면 군주 메뉴의 천명에서 왕위에 오르고, 영지 36곳에서 천하 통일을 선포할 수 있습니다. 걸어온 길에 따라 결말과 열전이 달라집니다. 마지막 영지를 빼앗기면 패망합니다. 194년 군웅할거를 바탕으로 세력과 지리를 재구성했고 나이는 해가 바뀌면 한 살씩 오릅니다. 연령에 따른 강제 퇴장은 없습니다. 생년과 활동 시기에는 게임용 추정값이 포함됩니다. 인물록에서 도시와 등장 연도를 검색할 수 있습니다. 발견 인재 일람에서 지금까지 발견한 인재를 지역별로 찾으세요.')+head('다섯 시대')+sub('새 게임을 누르면 시대 선택 화면이 열립니다. 184년 황건의 난, 190년 반동탁 연합, 194년 군웅할거, 200년 관도대전, 208년 적벽대전 중 하나를 골라 그 시대의 군주로 시작합니다. 시대마다 시작 연도와 월, 세력의 영지·병력·장수, 숨겨진 재야 인재가 다릅니다. 신세력은 고른 시대의 공백지에서 거병합니다.')+head('신세력과 신장수')+sub('첫 화면의 신세력에서 군주 1명과 신장수 4명까지 등록합니다. 인물별로 능력 430점과 두 가지 특기를 배분할 수 있습니다. 등록한 신장수는 선택한 거점에서 군주와 함께 시작합니다.')+head('군주의 대업과 군보')+sub('지도 위 목표를 눌러 이번 계절의 혜택을 정하세요. 군주의 대업은 군주 메뉴에서도 열 수 있습니다. 매달 군보를 확인하고 격월로 열리는 군의에서 도시의 방침을 선택하세요. 방어전이 있으면 군의를 생략합니다. 사건은 계절에 맞춰 찾아오고 어떤 선택은 몇 달 뒤 소식으로 돌아옵니다. 석 달마다 풍년이나 재해가 오며, 민심 75 이상인 도시는 재해 피해가 절반입니다.')+(S&&mode==='world'?btn('coachStart',ic('star')+'첫 판 길잡이 켜기','outline bulkAll'):'')+head('첫 달은 이렇게')+sub('194년 군웅할거의 유비로 시작해 소패에서 징병과 훈련을 한 뒤 광릉에 출진해 보세요. 관우와 장비를 보내고 유비는 소패에 남겨 수비를 맡길 수 있습니다.')+sub('지도를 밀어 이동하고 두 손가락으로 확대합니다. 도시를 누르면 정보와 명령이 열립니다. 위쪽 군주 초상에서 다음 달 수입과 세력 순위를 확인하세요. 영토는 세력마다 다른 색으로 칠해지고 금색 선이 아군의 국경입니다. 지도 오른쪽 아래의 지도 단추에서 이름표 크기와 색을 바꿀 수 있습니다. 지도 아래의 저장을 누르면 슬롯 세 곳에 진행 상황을 남깁니다.')+head('내정과 인사')+sub('명령은 매달 4~9회입니다. 농업은 군량을, 상업은 금을 늘립니다. 민심이 높을수록 생산량이 늘고 징병이 수월합니다. 장수에게 녹봉이, 병사에게 군량이 필요합니다.')+sub('재야 장수 등용과 외교에는 매력이 중요합니다. 등용 사절은 매력과 등용 특기에 따라 자동 배정됩니다. 공훈 4마다 모든 능력치가 1씩 오릅니다. 군사에서 장수와 병력을 연결된 아군 도시로 옮기세요.')+head('관직과 군사')+sub('영지를 넓히면 관직이 열립니다. 영지 1곳에서 교위와 주부가 열리고, 7곳이면 대장군과 승상이 열립니다. [인사 → 임명]에서 무관·문관 관직과 군사, 태수를 임명합니다. 무관은 지휘 병력·공격·방어를, 문관은 내정·수입·군량·충성을 돕습니다. 군사는 지력·정치에 따라 탐색·등용·전법·교란·외교를 보좌하며 출진과 등용 때 한마디 조언을 건넵니다. 녹봉은 도시 소비에 포함됩니다.')+head('태수와 민심')+sub('내정의 각 항목은 도시별로 한 달에 한 번씩 실행합니다. 태수의 정치는 월 생산량을, 담당 장수의 정치는 개발량을 높입니다. 담당 선택에서 장수를 누르면 즉시 시행합니다. 한 장수가 같은 달에 두 번째로 맡는 일부터는 효과가 25% 줄어듭니다. 위임 시에는 예상 효과가 가장 큰 장수가 맡습니다. 민심은 태수의 정치에 따라 안정되며, 높을수록 생산과 징병이 수월하고 낮으면 어려워집니다. 위임한 도시는 월말에 남은 명령을 하나씩 써서 지정한 사업을 진행합니다.')+head('포상과 인연')+sub('인사 → 포상에서 장수 한 명당 월 1회 금 250으로 충성을 최대 10 높입니다. 모두 포상을 누르면 한 번에 끝나며, 금이 모자라면 충성이 낮은 장수부터 받습니다. 명령은 쓰지 않습니다. 충성은 매달 1씩 떨어집니다. 그달에 내정이나 전투를 맡은 장수는 떨어지지 않고 관직·군사·태수는 절반만 떨어집니다. 군주와 좋은 인연이 있는 장수와 신장수는 변하지 않습니다. 60 미만이면 능률이 떨어지고 45 미만이면 재야나 이웃 세력으로 떠날 수 있습니다. 95 이상이면 내정 기본 효과 +2, 전투 공격력 +3%를 얻습니다. 군주와 후보의 능력 성향과 공통 특기로 궁합이 정해집니다. 군주 및 동료와의 인연과 현 주군에 대한 충성도 교섭에 반영됩니다. 인연은 게임 설정입니다.')+head('인재와 교섭')+sub('재야 인재는 처음에는 모습을 드러내지 않습니다. [인사 → 탐색]으로 도시를 수색해 발견한 인재만 등용 목록에 올라옵니다. 탐색은 명령 1회를 쓰고 도시마다 한 달에 한 번이며, 매력·지력·정치가 높은 장수일수록 잘 찾아냅니다. 연고가 있는 인물은 그 고을에서 더 잘 발견됩니다. 상대 세력의 접경 도시에서도 군주와 마지막 장수를 제외한 인재에게 접근할 수 있습니다.')+head('포로')+sub('적의 도시를 점령하면 달아나지 못한 장수를 사로잡습니다. 기병이 함께 가면 더 잘 붙잡고, 군주는 마지막 성이 떨어질 때 붙잡힙니다. 포로는 등용·석방·몸값·처형 가운데 고르거나 가두어 둘 수 있습니다. 석방은 우호와 평판을 높이고 뒷날 등용에 도움이 됩니다. 처형은 되돌릴 수 없고 모든 세력의 우호와 앞으로의 설득에 나쁜 영향을 줍니다.')+head('보물')+sub('무기, 명마, 서책, 진귀한 보물 28점이 있습니다. 적장을 사로잡거나 일기토에서 이기고, 도시를 점령하고, 탐방하고, 보물상을 만나 얻습니다. 군주 메뉴의 보물에서 장수에게 하사하면 능력과 충성이 오릅니다. 장수 한 사람이 갈래마다 하나씩 지닐 수 있습니다.')+head('탐방')+sub('내릴 명령이 없으면 [인사 → 탐색]의 탐방으로 장수를 보내 금이나 군량을 얻으세요. 자동 탐방을 켜 두면 달을 넘길 때 남은 명령을 알아서 씁니다. 위임한 도시와 군단이 먼저 움직입니다.')+head('감당할 수 있는 병력')+sub('군사 화면에서 도시와 세력이 매달 생산하는 군량으로 먹일 수 있는 병력을 보여 줍니다. 세력 전체 한도를 넘기면 비축 군량이 줄고, 바닥나면 병력이 흩어집니다. 농업, 민심, 태수의 정치와 농정·군수 기술이 한도를 높입니다.')+head('기술과 성장')+sub('한 달에 세력 전체에서 한 번, 금과 명령 1회로 한 분야를 한 단계 발전시킵니다. 여덟 분야를 5단계까지 올릴 수 있고 모든 보너스는 전체 도시에 즉시 적용됩니다.')+head('부대별 실시간 전투')+sub('출진 부대는 최대 네 개입니다. 장수를 눌러 편성하고 오른쪽 병종을 눌러 바꿉니다. 창병은 기병에, 기병은 궁병에, 궁병은 창병에 강합니다. 궁병은 근접전에 약합니다.')+sub('각 부대는 자동으로 교전합니다. 아군이나 아래 초상을 누른 뒤 빈 땅을 누르면 이동, 적을 누르면 집중 공격입니다. 고수는 현재 위치를 지킵니다. 일시 정지 중에도 명령할 수 있습니다.')+sub('전법은 충전되면 자동 발동합니다. 전법 수동으로 바꾸면 원하는 시점에 전법을 눌러 발동을 예약합니다. 전투는 최대 90초이며 시간 종료 시 수비군이 승리합니다. 개별 퇴각은 해당 부대만 전투에서 이탈합니다.')+head('측면과 사기')+sub('부대 앞의 화살표가 바라보는 방향입니다. 측면을 치면 피해가 30%, 배후를 치면 60% 늘고 적의 사기가 크게 떨어집니다. 우회를 누르면 고른 부대가 표적의 옆과 뒤로 돌아갑니다. 노란 막대가 사기이며 바닥나면 병력이 남아도 전장을 떠납니다.')+head('지형과 날씨')+sub('숲에서는 3초 머문 부대가 매복해 첫 공격이 60% 강해집니다. 산지의 고지는 공격과 방어, 궁병 사거리에 유리합니다. 강물에 들어가면 느려지고 피해를 더 받습니다. 평지에서는 기병이 강합니다. 비는 화공과 활을, 눈은 이동을 방해하고 강풍은 화공을 키웁니다. 날씨는 출진 준비에서 미리 볼 수 있습니다.')+head('공성전')+sub('성문이 닫혀 있으면 창병과 기병은 성문부터 부숩니다. 창병이 가장 빠르고, 충차를 맡기면 4배 빨라집니다. 운제를 맡은 창병이 성벽에 닿아 있는 동안에는 성루의 화살이 멎고 수비군의 방어 보너스가 줄어듭니다. 성루는 가까운 부대에 화살을 쏘고, 적 수비대는 호위 없는 궁병을 향해 출격합니다. 방어할 때는 성문 출격으로 나가 싸울 수 있습니다.')+head('일기토')+sub('적장과 가까워지면 일기토를 걸 수 있습니다. 강공은 필살을, 필살은 방어를, 방어는 강공을 이깁니다. 적장의 기색을 읽어 세 합을 겨루세요. 진 쪽은 부상을 입고 군 전체의 사기가 떨어집니다. 한 전투에 두 번까지 벌어집니다.')+head('후반의 천하')+sub('영지 12곳부터 외교에서 도시 3곳 이하인 세력에 항복을 권할 수 있습니다. 아군 병력이 상대의 5배를 넘어야 합니다. 영지 10곳부터 군단을 편성해 도시와 목표를 맡기면 군주의 명령 없이 매달 스스로 움직입니다.')+head('요격과 농성')+sub('남의 공격을 받으면 방어전을 시작하기 전에 대응 방식을 고릅니다. 요격(야전)은 성 밖으로 나가 맞서 싸우는 것으로 기동·반격·역습과 돌격·매복·기병 전법이 강해지는 대신 성벽 보호가 없습니다. 농성(성 방어)은 성 안에서 버티는 것으로 성벽 내구도에 비례해 받는 피해가 크게 줄고 수성·궁술이 강해지지만 기동이 둔하고, 적의 공성으로 성벽 내구도가 깎여 무너지면 방어 보너스가 사라집니다. 선택 화면에서 성벽 수치, 양측 병력, 예상 유불리와 군사 추천을 확인하세요.')+sub('출진 편성에서는 상대 성벽과 군사의 예측(적이 농성할 가능성이 높습니다 / 요격해 올 가능성이 높습니다)을 봅니다. 전투 중에는 선택한 부대의 전법을 쓰고, 전술 버튼으로 일제 사격·역습 돌격·전군 돌격을 펼칩니다(재사용 16초). 속도는 1×/2×로 바꿉니다.')+head('점령과 수비')+sub('점령한 도시에는 출진 부대가 주둔합니다. 성벽은 방어전, 특히 농성에서 피해를 크게 줄여 줍니다. 침공 예고가 뜨면 다음 달을 누르기 전에 병력을 보충하거나 휴전을 교섭하세요.')+head('장수 특기 18종')+Object.entries(effects).map(([k,v])=>'<p class="skill">'+tags([k])+' '+v+'</p>').join(''),btn('close','확인','primary'),S?'menu':'','tall')
actions.endLoads=()=>{home();slots(false)}
window.addEventListener('resize',()=>{if(mode==='world')centerMap(S.sel)})
window.addEventListener('pagehide',saveIfCurrent)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S){if(mode==='battle'){paused=true;lastTick=performance.now();refreshField()}saveIfCurrent()}})
home()

})()