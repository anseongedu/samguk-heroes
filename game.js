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
 [1,'유','318765','관우와 장비를 앞세워 소패에서 서주를 노리세요.'],
 [51,'조','3a68ac','인재와 물자가 넉넉한 중원에서 여포와 겨룹니다.'],
 [102,'손','b8453a','주유의 지략을 빌려 장강 남쪽으로 진출하세요.'],
 [151,'여','9a4835','기병의 돌파력으로 포위망을 뚫으세요.'],
 [156,'원','a67a22','풍부한 병력을 바탕으로 하북을 통일하세요.'],
 [186,'유','438482','형주의 비옥한 땅과 장강을 지키세요.'],
 [194,'마','805744','서량 기병을 이끌고 관중으로 진출하세요.'],
 [157,'원','987239','수춘을 중심으로 강동과 중원을 잇습니다.'],
 [191,'유','477047','촉의 산세를 활용해 내실을 다지세요.'],
 [184,'공','497da0','백마 기병과 함께 북방의 패권을 노리세요.'],
 [171,'이','7c4950','한 황실이 머무는 장안을 지키세요.'],
 [185,'도','b3795c','서주의 인재를 모아 강국 사이에서 살아남으세요.'],
 [193,'장','725c98','한중의 험준한 산길을 지키며 병력을 키우세요.'],
 [355,'공','466c81','북해의 명망으로 인재를 끌어모으세요.'],
 [357,'유','38696c','태사자와 함께 손책을 저지하세요.'],
 [359,'엄','745441','오군에서 강동의 호족들을 규합하세요.'],
 [284,'왕','574e85','회계에서 해안 교역을 키우고 북상하세요.'],
 [358,'공','756988','요동에서 기회를 엿보며 남하하세요.'],
 [401,'장','657941','하내를 지켜 중원으로 통하는 길을 여세요.'],
 [404,'사','327482','외진 교지에서 힘을 길러 북상하세요.'],
 [195,'한','8d694f','금성의 기병을 이끌고 서량을 제패하세요.'],
 [361,'장','7e485c','흑산군의 기동력으로 하북을 흔드세요.'],
 [173,'장','965b48','장수와 함께 관중과 중원 사이의 길목을 노리세요.'],
 [196,'맹','49754f','남만의 용사들과 익주를 공략하세요.'],
 [153,'동','6a3f57','서량의 철기로 낙양을 장악하고 천하를 흔드세요.'],
 [101,'견','c4693a','장사 태수로 의병을 일으켜 동탁을 치고 강동으로 나아가세요.'],
 [103,'권','3f6fa8','장강의 천험과 주유의 지략으로 조조의 남하를 막으세요.'],
 [181,'황','c79a2a','태평도 신도들을 이끌고 한실을 무너뜨려 새 세상을 여세요.'],
 [177,'하','a14d3f','대장군의 권세로 황건의 난을 평정하고 한실 조정을 지키세요.'],
 [192,'언','7d6b3f','익주의 산세와 곡창을 발판으로 천하의 한쪽을 지키세요.'],
 [188,'종','7a6a4f','형주의 유산을 지키며 조조와 손권 사이에서 살아남으세요.'],
 [438,'강','41697a','요동의 기병으로 북방의 패권을 지키세요.'],
 [CAND,'신','287e76','나만의 군주를 만들어 상용에서 시작합니다.']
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
const has=(id,k)=>!!id&&lord(id).k.includes(k),ability=(id,i)=>id?Math.min(100,lord(id).v[i]+Math.floor((S?.xp[id]||0)/4)):45
const fullName=n=>n?lord(n).name:'공백지',faction=f=>f?fullName(f)+'군':'공백지'
const count=f=>lands(f).length,army=f=>lands(f).reduce((v,i)=>v+city(i).n,0)
const palette=f=>f?'#'+sides.find(row=>row[0]===f)[2]:'#606661'
const listLords=()=>sides.map(row=>row[0]).filter(f=>lands(f).length)
const pact=f=>S.pacts[f]>0, maxAP=()=>Math.min(9,4+Math.floor(mine().length/3)+Math.min(2,Math.floor((S.merit||0)/3)))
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
 if(spare.length){
   const near=spare.find(i=>adj[b].includes(i))??spare[0]
   city(near).h.push(...y.h)
   report='패잔군은 '+wn(near)+' 방면으로 물러났습니다.'
 }else if(old){
   y.free.unshift(...y.h);for(const id of y.h)S.discovered[id]=S.turn
   report=faction(old)+' 멸망. 소속 장수가 재야로 돌아갔습니다.'
   delete S.pacts[old];delete S.favor[old]
 }
 y.policy=0;y.governor=0;y.o=now;y.h=movers.filter(id=>id&&x.h.includes(id));x.h=x.h.filter(id=>!y.h.includes(id))
 if(!y.h.length&&x.h.length>1)y.h.push(x.h.pop())
 if(!x.h.length&&y.h.length>1&&now!==S.me)x.h.push(y.h.pop())
 if(!x.h.includes(x.governor))x.governor=0
 if(!x.h.length&&x.free.length&&now!==S.me)x.h.push(x.free.shift())
 sanitizeCourts()
 y.dr=Math.max(35,x.dr-5);y.n=Math.max(1,n);y.wall=Math.max(10,y.wall-27);y.order=55
 if(now===S.me){S.sel=b;S.gold+=350;S.rice+=600}
 note(faction(now)+'의 '+wn(b)+' 함락. '+report)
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
 const jobs=delegateOrders()
 if(typeof afterJobs==="function")afterJobs()
 const E=economy(),w=validRaid(S.warn)?S.warn:null
 S.warn=null;S.turn++;S.duties={};S.rewards={}
 let income=E.money-E.pay,food=E.food-E.consume,extra=''
 S.gold+=income;S.rice+=food
 for(const i of mine()){
  let c=city(i);c.order=clamp(c.order+orderShift(i),0,100);c.wall=Math.min(100,c.wall+1+tech(5))
  if(S.rice<0)c.n=Math.max(Math.min(c.n,500),round(c.n*.9))
  if(S.gold<0)c.order=Math.max(0,c.order-8)
 }
 if(S.rice<0)extra='군량 부족으로 병력이 10% 줄었습니다.'
 if(S.gold<0)extra+=' 녹봉 부족으로 민심이 떨어졌습니다.'
 S.gold=Math.max(0,S.gold);S.rice=Math.max(0,S.rice)
 if(S.turn%3===0){
   let i=choose(mine()),event=rnd(4),c=city(i)
   if(event===0){S.gold+=500;S.rice+=650;extra+=' 상단 지원으로 금 500과 군량 650 확보'}
   else if(event===1){S.rice+=2000;extra+=' 풍년으로 군량 2,000 확보'}
   else if(event===2){S.gold+=950;extra+=' 대상단이 금 950 기부'}
   else {c.n+=1400;extra+=' '+wn(i)+' 의용병 1,400 합류'}
 }
 for(const f of Object.keys(S.pacts))if(S.pacts[f]>0&&!--S.pacts[f])note(faction(+f)+'과의 휴전 만료')
 aiMonth(w);checkEnd();S.ap=maxAP();sanitizeCourts()
 const arrivals=settleRoll()
 S.monthly=jobs.concat(arrivals.map(s=>'인재의 기척 · '+s))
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
const due=(id,s=S||DEFAULT_ERA)=>{const p=timeline[id];if(!p)return true;if(retiredIn(id,s))return false;const sc=scenarioOf(s||DEFAULT_ERA);const y=currentYear(s),m=currentMonth(s);if(sc.early&&y-p.birth>=sc.early)return true;return p.year<y||p.year===y&&p.month<=m}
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
 return (auto?'위임 · ':'')+wn(i)+' · '+(dutyKeys.includes(k)?offName(id)+' · ':'')+name+' +'+fmt(amt)
}
function delegateOrders(){
 const reports=[]
 for(const i of mine()){
   const c=city(i)
   if(!S.ap||!c.policy||!c.h.length)continue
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
 return clamp(Math.max(80,S.loyal[id]??(83+(id*17)%12))+loyOf(id),0,100)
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
function damageWall(B,wd,x){
 if(B.wallHp<=0)return
 B.wallHp=Math.max(0,B.wallHp-wd);B.walls=(B.walls||0)+wd;B.wallMark=(B.wallMark||0)+wd;B.wallFlashAt=B.time
 if(B.wallHp<=0){B.wallHp=0;shout(B,'성벽 붕괴! 방어 보너스 상실');fx(B,{x:500,y:322,t:0},'breach','성벽 붕괴!');B.wallMark=0;return}
 const pct=B.wallHp/B.wallMax
 const stage=pct<=.25?3:pct<=.5?2:pct<=.75?1:0
 if(stage>(B.wallStage||0)){B.wallStage=stage;shout(B,'성벽 내구도 '+(stage===3?'25% 이하!':stage===2?'50% 이하':'75% 이하')+' · 방어 보너스 감소')}
 if(B.time-(B.lastWallFx??-9)>.42){const mk=B.wallMark;B.wallMark=0;fx(B,{x:clamp(x||500,150,850),y:344,t:0},'wall','성벽 −'+mk);pushLog(B,'성벽 −'+mk+' · 잔존 '+Math.round(B.wallHp/Math.max(1,B.wallMax)*100)+'%');B.lastWallFx=B.time}
}
function battlefieldBounds(B){
 if(B.stance==='field'){
   if(terrain(B.b)==='강변')return [72,710]
   if(terrain(B.b)==='산지')return [220,780]
 }
 return [72,928]
}
function createBattle(a,b,n,ids,kinds,def=false,stance=null){
 const x=city(a),y=city(b)
 const st=stance==='field'||stance==='siege'?stance:(def?'siege':aiDefenseStance(b,n))
 const B={a,b,def,n,d:y.n,u:[],time:0,clock:0,ev:[],over:null,rate:1,targetCity:wn(b),ally:def?b:a,stance:st,wall0:y.wall,wallMax:Math.max(90,Math.round(y.wall*9)),wallHp:0,wallStage:0,wallMark:0,mitSum:0,mitN:0,counter:0,walls:0,bl:[],callAt:0}
 B.wallHp=st==='siege'?B.wallMax:0
 const [leftEdge,rightEdge]=battlefieldBounds(B)
 const add=(side,total,leaders,att)=>{
   const team=att===def?1:0,amounts=splitArmy(total,leaders,att&&!def),hside=att?x.o:y.o,adv=advFx(hside)
   const isDef=!att
   for(let j=0;j<leaders.length;j++){
    const h=leaders[j],k=att&&!def?kinds[j]:specialty(h)
    const land=terrain(b)
    const bonus=has(h,'매')&&(land==='숲'||land==='산지')||has(h,'수')&&land==='강변'
    const arch=k===2,horse=k===1,N=amounts[j]
    let spdM=1,powM=1,chgM=1,armM=1,rngM=1
    if(st==='field'){
      if(isDef){spdM=1.14;chgM=1.16;powM=1.05;if(horse||has(h,'돌')||has(h,'매'))powM*=1.07}
      else{chgM=.9;powM=.97}
    }else{
      if(isDef){spdM=.82;powM=.95;if(arch){powM*=1.12;rngM=1.12}if(has(h,'방'))armM*=.94}
      else{powM=.95}
    }
    B.u.push({id:B.u.length,t:team,h,k,n:N,n0:N,x:(leftEdge+rightEdge)/2+(j-(leaders.length-1)/2)*Math.min(232,(rightEdge-leftEdge)/3),y:team===Number(!def)?(arch?183:275):(arch?1067:975),order:'auto',mark:null,spot:null,focus:null,out:false,
     range:(arch?(team?1:1+tech(4)*.03)*(has(h,'궁')?392:325):horse?106:100)*rngM,spd:(horse?(team?1:1+tech(3)*.04)*(has(h,'기')?99:84):arch?49:56)*spdM,
     tactics:(team?1:techFactor(7))*(1+adv.charge)*chgM,pow:(devoted(h)?1.03:1)*(team?1:techFactor(2+k)*(agenda(2)?1.1:1))*(.42+battleRating(h)*.006+side.dr*.0018)*(bonus?1.2:1)*(arch?(has(h,'궁')?1.08:.91):horse&&has(h,'기')?1.14:1)*(has(h,'일')&&!arch?1.14:1)*(team? [.87,1,1.1][S.diff]:1)*(1+atkOf(h))*(1+adv.dmg)*powM,
     arm:(att||team?1:techFactor(5))*(att?1:(has(h,'방')?.82:1))*(1.16-ability(h,0)*.002)*(1-defOf(h))*armM,
     cd:.3+Math.random(),charge:0,buff:0,stun:0,swings:0,using:false,walking:false})
   }
 }
 add(x,n,ids,true);add(y,y.n,division(b,y.n),false)
 if(!def){S.rice-=expense(n,ids);S.ap--;S.attacks++}
 S.pending=null;S.battle=B;return B
}
function fx(B,u,kind,label='',v=u){
 B.ev.push({kind,x:u.x,y:u.y,ex:v.x,ey:v.y,t:u.t,at:B.time,label})
}
const tacName=u=>has(u.h,'고')?'고무':has(u.h,'화')?'화공':has(u.h,'교')?'교란':u.k===1?'돌격':u.k===2?'일제 사격':'강습'
function hit(B,u,v,dmg,skill){
 const attack=u.t===Number(B.def)
 let fort=1,mit=0
 if(B.stance==='siege'&&attack){
   const wr=B.wallHp/Math.max(1,B.wallMax)
   if(wr>0){
     mit=clamp((B.wall0/100)*wr*0.95*(has(u.h,'공')?0.58:1)+(B.def?tech(5)*0.03*wr:0),0,.70)
     fort=1-mit
   }else fort=1.12
 }
 let extra=1;if(skill&&has(v.h,'간'))extra=.6
 const hurt=Math.max(1,round(dmg*v.arm*fort*extra))
 v.n=Math.max(0,v.n-hurt)
 fx(B,v,'hurt','−'+hurt)
 if(!v.n){fx(B,v,'rout',offName(v.h)+' 패주');pushLog(B,offName(v.h)+' 패주')}
 if(B.stance==='siege'&&attack){
   if(mit>0){B.mitSum+=mit;B.mitN++}
   if(B.wallHp>0){
     const wd=Math.max(1,round(dmg*0.02*(has(u.h,'공')?1.6:1)*(skill?2.2:1)*(u.k===2?.55:1)))
     damageWall(B,wd,clamp(u.x,160,840))
   }
   if(B.wallHp>0&&!skill){const loss=Math.max(1,round(u.n*0.0035));u.n=Math.max(0,u.n-loss);if(!u.n)fx(B,u,'rout',offName(u.h)+' 소모 패주')}
 }
 if(B.stance==='field'&&attack&&!skill&&living(u)&&v.t===Number(!B.def)&&distance(u,v)<=155&&Math.random()<.34){
   const back=Math.max(1,round(hurt*.24));u.n=Math.max(0,u.n-back);B.counter=(B.counter||0)+back
   if(!u.n){fx(B,u,'rout',offName(u.h)+' 패주');pushLog(B,offName(u.h)+' 패주')}
   if(B.time-(B.lastCtr??-9)>.5){fx(B,v,'counter','역습 −'+back,u);B.lastCtr=B.time}
 }
}
function orderUnit(u,type,p){
 if(!living(u))return
 u.order=type;u.focus=null;u.spot=null;u.mark=null
 if(type==='move'){u.spot=p;u.stuck=0}
 if(type==='focus')u.mark=p.id
 if(type==='out')u.out=true
}
function stepBattle(B,dt){
 if(B.over)return
 B.time+=dt
 B.ev=B.ev.filter(e=>B.time-e.at<1.15)
 for(const u of (Math.random()>.5?B.u:B.u.slice().reverse())){
  if(!living(u))continue
  u.walking=false;u.cd-=dt;u.stun-=dt;u.buff-=dt
  u.charge=Math.min(100,u.charge+dt*(u.tactics||1)*(5.45+ability(u.h,2)*.021))
  if(u.stun>0)continue
  let foes=party(B,1-u.t)
  if(!foes.length)break
  let v=B.u[u.mark]
  if(!v||!living(v)){
   if(u.order==='focus')orderUnit(u,'auto')
   v=foes.sort((a,b)=>distance(u,a)-distance(u,b))[0]
  }
  const d=distance(u,v)
  if(u.spot){const dist=distance(u,u.spot);u.stuck=(u.lastDist!=null&&u.lastDist-dist<u.spd*dt*.14)?(u.stuck||0)+dt:0;u.lastDist=dist;if(dist<9||u.stuck>1.4){u.lastDist=null;orderUnit(u,'auto')}}
  const point=u.spot||v,far=distance(u,point)
  u.focus=v.id
  const cast=u.charge>=100&&(u.t===1||u.using||B.autoSkill!==false)
  if(cast&&(d<Math.max(285,u.range+35)||has(u.h,'고'))){
    u.using=false;u.charge=0
    if(has(u.h,'고')){for(const ally of party(B,u.t))ally.buff=7}
    else{
     let td=(95+Math.sqrt(u.n)*5+ability(u.h,2)*1.1)*(has(u.h,'화')?1.48:1)*u.pow
     if(B.stance==='field'&&u.t===Number(!B.def)&&(u.k===1||has(u.h,'돌')||has(u.h,'매')))td*=1.28
     hit(B,u,v,td,true)
     if(has(u.h,'교')&&!has(v.h,'간'))v.stun=3.2
     fx(B,u,'blast','',v)
    }
    fx(B,u,'tactic',tacName(u))
    pushLog(B,offName(u.h)+' '+tacName(u)+(u.t?' (적)':''))
    if(!living(v))continue
  }
  const rootHold=u.order==='hold'||(B.stance==='siege'&&u.t===Number(!B.def)&&u.order==='auto')
  if(u.spot||(!rootHold&&d>u.range)){
    const ratio=Math.min(1,u.spd*dt/Math.max(1,far))
    u.x+=(point.x-u.x)*ratio;u.y+=(point.y-u.y)*ratio;u.walking=true
  }
  if(d<=u.range+6&&u.cd<=0&&(!u.spot||u.k===2)){
   const mod=(u.k+1)%3===v.k?1.24:(v.k+1)%3===u.k?.88:1
   u.cd=u.k===2?1.52:1.24
   const damage=(25+Math.sqrt(u.n)*1.78+u.n*.006)*u.cd*(.88+Math.random()*.24)*mod*u.pow*(u.buff>0?1.38:1)*(u.swings===0&&has(u.h,'돌')?1.5:1)*(u.k===2&&d<135?.69:1)
   u.swings++
   fx(B,u,u.k===2?'arrow':'slash','',v)
   hit(B,u,v,damage,false)
  }
 }
 for(const u of B.u)if(living(u)){
  for(const v of B.u)if(v.id>u.id&&living(v)){
    const d=distance(u,v)||1,min=u.t===v.t?131:94
    if(d<min){
     const k=(min-d)/d*.24,dx=(v.x-u.x||.01)*k,dy=(v.y-u.y)*k
     if(u.order!=='hold'){u.x-=dx;u.y-=dy}if(v.order!=='hold'){v.x+=dx;v.y+=dy}
    }
  }
  u.x=clamp(u.x,...battlefieldBounds(B));u.y=clamp(u.y,110,1170)
 }
 if(!strength(B,0))B.over='loss'
 else if(!strength(B,1))B.over='win'
 else if(B.time>=90)B.over=B.def?'win':'loss'
}
function settle(B){
 const win=B.over==='win',captured=win!==B.def,x=city(B.a),y=city(B.b)
 const homecoming=u=>u.n+round((u.n0-u.n)*(.13+(has(u.h,'의')?.20:0)))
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
 let headline=wn(B.b)+(win?(B.def?' 방어 성공':' 점령 성공'):(B.def?' 함락':B.over==='retreat'?' 철군':' 공략 실패'))
 note(headline+' · '+stanceName+' · 아군 피해 '+fmt((B.def?B.d:B.n)-returns(0))+(B.stance==='siege'?' · 성벽 '+w0+'→'+w1+(B.wallHp<=0?' (붕괴)':''):'')+(B.counter?' · 역습 '+fmt(B.counter):''))
 S.battle=null
 if(!validRaid(S.warn))S.warn=null
 checkEnd()
 S.result={win,headline,detail,def:B.def,sec:Math.floor(B.time),withdrawn:captured?withdrawn:0,a:B.def?B.d:B.n,b:B.def?B.n:B.d,own:returns(0),enemy:returns(1),stars:B.u.filter(u=>!u.t&&u.h).map(u=>u.h),stance:B.stance,wall0:w0,wall1:w1,collapsed:B.stance==='siege'&&B.wallHp<=0,mit,counter:B.counter||0,walls:B.walls||0}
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
const mutating=new Set(['work','reward','do','hire','scheme','gift','peace','goMove','goal','resolve','nextMonth','fight','defend','begin','writeNow','read','launchForce','customOK','dropPerson','asRuler','removePerson','scout','setRank','unrank','setAdvisor','clearAdvisor','setGov'])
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
 panel.innerHTML='<header>'+(back&&back!=='lock'?ib(back,'back','돌아가기'):'')+'<h2>'+badgeTitle(title)+title+'</h2>'+(back==='lock'?'':ib('close','x','닫기'))+'</header><div class="inside">'+html+'</div>'+(foot?'<footer>'+foot+'</footer>':'')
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
 sheetPushed=false;hide();if(mode==='world'&&(S.pending||S.over||S.result))showPriority()
})
actions.close=()=>{hide();if(mode==='world'&&(S.pending||S.over||S.result))showPriority()}
actions.audio=()=>audioMenu()
const pic=(n,c='',alt='')=>'<img class="pic '+c+'" '+(typeof n==='string'?'src="'+n+'"':imgs[n]?'src="'+imgs[n]+'"':'data-officer="'+n+'"')+' alt="'+alt+'" draggable="false">'
const face=(id,c='')=>id?pic(id>=CAND&&lord(id).parts?officerImages[id]:lord(id).photo,c,fullName(id)):'<span class="pic nobody '+c+'">'+ic('shield')+'</span>'
const avs=(ids,limit=4)=>'<span class="avs">'+ids.slice(0,limit).map(h=>face(h)).join('')+(ids.length>limit?'<i>+'+(ids.length-limit)+'</i>':'')+'</span>'
const tags=ks=>ks.map(k=>'<em>'+DB.skills[k][0]+'</em>').join('')
const bars=vs=>'<div class="stats">'+vs.map((v,i)=>'<div><small>'+stats[i]+'</small><strong class="'+(v>=90?'gold':'')+'">'+v+'</strong><i style="--v:'+v+'%"></i></div>').join('')+'</div>'
const vitals=id=>bars(stats.map((_,i)=>ability(id,i)))
const flag=f=>'<span class="flag" style="--flag:'+palette(f)+'">'+(f===CAND?fullName(f)[0]:sides.find(a=>a[0]===f)?.[1]||'空')+'</span>'
function bio(id){
 const h=lord(id)
 return '<div class="bio">'+face(id,'portrait')+'<div><h2>'+h.name+'</h2><p>'+[h.han,h.alias?'자 '+h.alias:'',h.role].filter(Boolean).join(' · ')+'</p>'+(S?locationOf(id):'')+(S&&(officeChip(id)||officerLord(id)===S.me)?'<div class="courtBar">'+officeChip(id)+(S&&officerLord(id)&&officerLord(id)===S.me?'<span class="chip">충성 '+loyalty(id)+'</span>':'')+'</div>':'')+'</div></div>'+historicalProfile(id)+vitals(id)+h.k.map(k=>'<p class="skill">'+tags([k])+' '+effects[k]+'</p>').join('')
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
 newGame(+id,diff,people[0]||null,people.slice(1),house.city,selectedScenario);chime();enterWorld(true);saveGame()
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
 root.innerHTML='<div class="world"><div id="hud"></div><div id="atlas"><div id="board"><div id="land" style="background-image:url('+art.map+')"></div><svg id="roads" viewBox="0 0 800 533" preserveAspectRatio="none"></svg><div id="pins"></div></div><div id="tools">'+ib('zoom 1','plus','지도 확대')+ib('zoom -1','minus','지도 축소')+ib('focus','pin','내 도시로')+'</div><div id="mapopts">'+btn('cities',ic('city')+' 도시','glass')+btn('advice',ic('book')+' 참모','glass')+btn('log',ic('scroll')+' 기록','glass')+'</div><div id="notice"></div></div><div id="dock"></div></div>'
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
 paintRoads()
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
 board.style.setProperty('--scale',clamp(z/1.75,.64,1.18));board.classList.toggle('far',z<1.45)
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
 sheet('세력 현황','<div class="lordInfo">'+face(S.me,'lg')+'<div><h2>'+faction(S.me)+'</h2>'+sub('도시 '+mine().length+'곳 · 병력 '+fmt(e.soldiers)+' · '+S.wins+'승')+sub(scenarioTitle(S)+' · '+today()+' · '+diffNames[S.diff])+'</div></div>'+head('다음 달 예상 수지')+'<table><tr><th></th><th>생산</th><th>소비</th><th>순수입</th></tr><tr><td>금</td><td>'+fmt(e.money)+'</td><td>'+fmt(e.pay)+'</td><td>'+signed(e.money-e.pay)+'</td></tr><tr><td>군량</td><td>'+fmt(e.food)+'</td><td>'+fmt(e.consume)+'</td><td>'+signed(e.food-e.consume)+'</td></tr></table>'+head('군사와 관직','녹봉 포함')+'<div class="courtSummary"><span class="chip jade">군사 '+(adv?fullName(adv)+' · 지력 '+ability(adv,2)+' 정치 '+ability(adv,3):'없음')+'</span>'+myRanks.map(([id,k])=>'<span class="chip">'+rankMap[k].name+' '+fullName(+id)+'</span>').join('')+'</div>'+sub('군사와 관직의 녹봉은 도시 소비에 포함됩니다. [인사 → 임명]에서 바꿀 수 있습니다.','dim')+head('천하 정세','병력순')+listLords().sort((a,b)=>army(b)-army(a)).map(f=>btn('jump '+lands(f)[0],flag(f)+'<b class="grow">'+faction(f)+'</b><small>도시 '+count(f)+'</small><b>'+fmt(army(f))+'</b>'+ic('next'),'line')).join(''))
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
}
actions.month=()=>{
 if(S.pending||S.battle||S.over)return showPriority()
 if(S.ap&&S.turn===0||validRaid(S.warn)||S.ap&&mine().some(i=>city(i).policy))return sheet('다음 달로',sub((S.ap?'남은 명령 '+S.ap+'회는 '+(mine().some(i=>city(i).policy)?'위임한 도시에 먼저 사용합니다. ':'다음 달로 이월되지 않습니다. '):'')+(validRaid(S.warn)?wn(S.warn.to)+'에서 방어전이 시작됩니다. 요격(야전)과 농성(성 방어) 중 대응 방식을 고르게 됩니다.':'각 세력이 움직이고 금과 군량을 정산합니다.')),row(btn('close','돌아가기'),btn('nextMonth','진행','primary')))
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
 const base=2+ability(id,3)*.16+(key==='wall'?4:0)+(devoted(id)?2:0)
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
actions.do=k=>{
 if(dutyKeys.includes(k))return actions.assign(k)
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
 sheet(wn(i)+' 군사',commandHead()+head('병력 관리','명령 1회씩 · 반복 가능')+scaleKey(true)+opt('n')+opt('dr')+btn('transfer',ic('change')+'<div class="grow"><b>수송 및 재배치</b><small>연결된 아군 영지에 부대와 장수 이동</small></div>'+ic('next'),'line op')+head('인접 지역 교란','명령 1회 · 금 420'+(advFx(S.me).spy?' · 군사 보좌 +'+advFx(S.me).spy+'%p':''))+(adj[i].filter(j=>!ours(j)&&city(j).o&&!pact(city(j).o)).map(j=>btn('scheme '+j,flag(city(j).o)+'<div class="grow"><b>'+wn(j)+'</b>　성벽 '+city(j).wall+'<small>성공 시 성벽 −'+Math.min(24,city(j).wall)+' · 훈련 −'+drillLoss(city(j).dr,12,18)+'</small></div><b class="jade">성공 '+spyOdds(j)+'%</b>','line')).join('')||sub('교란 가능한 세력이 없습니다.')),btn('march','출진 준비 '+ic('next'),'primary'),'','',true)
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
 sheet(wn(i)+' → '+wn(+j),head('이동 병력','최대 '+fmt(avail))+'<input type="range" id="shipping" aria-label="수송 병력" min="0" max="'+avail+'" step="100" value="'+transport.n+'"><p class="gold" id="sum">'+fmt(transport.n)+'명</p>'+head('이동할 장수 선택')+generals(i).map(id=>btn('take '+id,cardPerson(id)+ic('check'),'line selectable')).join(''),btn('goMove','재배치 · 명령 1회','primary'),'transfer')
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
const treatyOdds=f=>clamp(round(9+(S.favor[f]||0)+ability(envoy(),4)*.24+advFx(S.me).treaty),15,100)
let talkFrom=''
actions.talk=(n,from='')=>{
 const f=+n,fav=S.favor[f]||0
 talkFrom=from
 sheet(faction(f)+' 외교',commandHead()+'<div class="lordInfo">'+face(f,'lg')+'<div><h2>'+fullName(f)+'</h2>'+sub('우호 '+fav+' · '+(pact(f)?'휴전 '+S.pacts[f]+'개월':'교전 가능'))+sub('보유 도시 '+count(f)+'곳 · 병력 '+fmt(army(f)))+'</div></div>'+head('외교 사절',offName(envoy()))+(advFx(S.me).id?'<div class="adviceNote">군사 '+offName(advFx(S.me).id)+'의 보좌 · 휴전 성공률 +'+advFx(S.me).treaty+'%p · 예물 우호 +'+advFx(S.me).gift+'</div>':'')+btn('gift '+f,ic('gift')+'<div class="grow">예물 전달<small>우호 '+fav+(fav>=100?' · 최대':canPay(dipCost(460))?' · '+canPay(dipCost(460)):' → '+Math.min(100,fav+28+advFx(S.me).gift)+' (+'+Math.min(100-fav,28+advFx(S.me).gift)+') · 명령 1회')+'</small>'+gauge(fav,canPay(dipCost(460))?0:28+advFx(S.me).gift)+'</div>'+money(dipCost(460)),'line op',fav>=100||!!canPay(dipCost(460)))+btn('peace '+f,ic('scroll')+'<div class="grow">6개월 휴전<small>성공 '+treatyOdds(f)+'% · 명령 1회</small></div>'+money(dipCost(740)),'line op',pact(f))+sub('휴전 중엔 양측 모두 상대의 영지에 출진하거나 교란할 수 없습니다.'),'',from==='warn'?'warn':from?'':'diplo')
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
 plan={a,b,ids,kinds,n:unit(x.n*.82)}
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
 if(y.wall>=60&&!ids.some(id=>has(id,'공')))tips.push(wn(b)+'의 성벽이 '+y.wall+'으로 높으니 공성 특기를 가진 장수를 앞세우십시오.')
 return '<div class="prepTip">'+speech(adv,'주공, '+tips.slice(0,2).join(' '),'군사')+'</div>'
}
function preparation(keep=false){
 const {a,b,ids,kinds}=plan,x=city(a),y=city(b),cap=limits()
 plan.n=clamp(plan.n,500,cap)
 const pred=stancePredict(b,plan.n),advId=advisorId(S.me)||best(a,2)||0
 let html='<div class="versus theater" style="--scene:url('+groundFor(b,pred.stance)+')"><div>'+flag(x.o)+'<b>'+wn(a)+'</b><small>'+fmt(x.n)+'</small></div>'+ic('war')+'<div>'+flag(y.o)+'<b>'+wn(b)+'</b><small>'+fmt(y.n)+'</small></div></div>'+sub(terrain(b)+' · 성벽 '+y.wall+' · '+(y.h.length?division(b,y.n).map(h=>offName(h)+'('+types[specialty(h)]+')').join(', '):'수비대(창병)'))
  +'<div class="adviceNote stancePred" id="stancePred" data-stance="'+pred.stance+'"><b>군사 예측</b> '+(advId?offName(advId)+' · ':'')+'<span id="stanceText">'+pred.text+'</span> <small>(성벽 '+y.wall+' · 적 '+fmt(y.n)+' 대 아군 '+fmt(plan.n)+')</small></div>'
  +marchAdvice(a,b,plan.n,ids)+head('부대 편성 '+ids.length+' / 4','병종을 눌러 변경')+
 generals(a).map(id=>'<div class="leadrow '+(ids.includes(id)?'chosen':'')+'">'+btn('lead '+id,face(id)+'<div class="grow"><b>'+fullName(id)+'</b> '+tags(lord(id).k)+(rankOf(id)?' <em class="rankChip">'+rankOf(id).name+'</em>':'')+'<small>통 '+ability(id,0)+' · 무 '+ability(id,1)+' · <span class="allocate" id="a'+id+'">한도 '+fmt(capacity(id))+'</span></small></div>','lead')+btn('troop '+id,types[kinds[id]]+ic('change'),'kind',!ids.includes(id))+'</div>').join('')+sub('창병은 기병에, 기병은 궁병에, 궁병은 창병에 강합니다. 선택한 장수가 점령지에 남습니다.')
 let foot='<div class="rangeTitle"><span>출진 병력 <b id="force">'+fmt(plan.n)+'</b></span><small id="reserv"></small></div><input id="forceBar" type="range" aria-label="출진 병력" min="'+Math.min(cap,500)+'" max="'+cap+'" step="100" value="'+plan.n+'"><div class="rangeTitle"><small id="marchCost"></small><small>명령 1회</small></div>'+btn('fight',ic('war')+' 출진','primary')
 sheet(wn(b)+' 공략',html,foot,'march','tall',keep)
 const update=()=>{
 const amounts=splitArmy(plan.n,ids,true);ids.forEach((id,j)=>{$('#a'+id).textContent=fmt(amounts[j])+'명'})
 $('#force').textContent=fmt(plan.n);$('#reserv').textContent='잔류 '+fmt(x.n-plan.n)+' · '+(x.h.length===ids.length?'무장 없음':'무장 '+(x.h.length-ids.length)+'명')
 $('#reserv').classList.toggle('unmanned',x.h.length===ids.length)
 $('#marchCost').textContent='군량 '+fmt(expense(plan.n,ids))+' / '+fmt(S.rice)
 const pr=stancePredict(plan.b,plan.n),el=$('#stancePred');if(el){if(el.dataset.stance!==pr.stance)$('.theater').style.setProperty('--scene','url('+groundFor(plan.b,pr.stance)+')');el.dataset.stance=pr.stance;$('#stanceText').textContent=pr.text}
 let b=$('[data-a=fight]'),why=!ids.length?'출진할 장수를 선택하세요':canPay(0,expense(plan.n,ids))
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
 if(S.battle||!ours(a)||!access(a,b)||!ids.length||!n||n>limits()||canPay(0,expense(n,ids)))return
 S.tip=0;const enemy=city(b).o;if(enemy)S.favor[enemy]=Math.max(0,(S.favor[enemy]||0)-20)
 const st=aiDefenseStance(b,n)
 if(!S.stanceTally||typeof S.stanceTally!=='object')S.stanceTally={field:0,siege:0}
 S.stanceTally[st]=(S.stanceTally[st]||0)+1
 createBattle(a,b,n,ids,ids.map(h=>kinds[h]),false,st);saveGame();fieldScreen()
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
 +head('대응 방식 선택','요격 · 농성 — 성벽 '+y.wall+' · 수비 부대 '+division(w.to,y.n).map(h=>offName(h)).join(', '))
 +card('field','요격 (야전)','flag',['기동·반격·역습이 살아나고 돌격·매복·기병 전법이 강해집니다.','적의 기세를 역습으로 꺾고 적 병력·사기를 압박합니다.'],['성벽 보호를 전혀 받지 못합니다. 정면 힘싸움입니다.'])
 +card('siege','농성 (성 방어)','shield',['성벽 내구도에 비례해 받는 피해가 크게 줄어듭니다.','수성·궁술 효율이 오르고 적은 성벽을 뚫느라 병력을 소모합니다.'],['기동·반격이 둔해집니다.','성벽 내구도가 깎여 무너지면 방어 보너스가 사라지고 피해가 커집니다.'])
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
 root.innerHTML='<div class="battle" style="--ground:url('+groundFor(B.b,B.stance)+')\"><div class="wargame"><div class="warHead">'+ib('quitBattle','back','전장 이탈')+'<b>'+name+'</b><em class="stanceBadge '+B.stance+'">'+stTag+'</em>'+btn('pause',ic('pause'),'ib',false,'일시 정지 또는 재개')+btn('speed',B.rate+'×','rate')+'</div><div class="scores"><div><small>아군</small><b id="green"></b></div><div class="clock"><b id="timer"></b></div><div><b id="red"></b><small>적군</small></div></div><div id="combat"><canvas id="plain" aria-label="부대를 선택하고 이동할 지점이나 공격할 적을 누르세요"></canvas>'+(B.stance==='siege'?'<div id="wallBar" class="wallBar"><span>성벽 <b>'+B.wall0+'</b></span><div class="wbTrack"><i id="wallFill"></i></div><b id="wallPct">100%</b></div>':'')+'<div id="warLog" class="warLog"></div><div id="warMsg" role="status" aria-live="polite"></div><div id="halt" hidden>일시 정지 · 명령 가능</div></div><div id="controls"><div class="warHelp">'+btn('autoTac','전법 자동','togg')+'<small id="intent"></small></div><div id="squads">'+allyUnits(B).map(u=>btn('selectUnit '+u.id,face(u.h)+'<span><b>'+squadTitle(u)+'</b><small></small></span><i></i>','squad u'+u.id)).join('')+'</div><div id="commands">'+btn('cmd auto',ic('war')+'자동')+btn('cmd hold',ic('shield')+'고수')+btn('skill',ic('star')+'전법')+btn('tactic',ic('target')+'<span id="tacticLbl">'+tacticName(B)+'</span>')+btn('finishFast',ic('sun')+'즉시 결착')+btn('unitOut',ic('flag')+'퇴각')+'</div></div></div></div>'
 fieldNode=$('#plain');ctx=fieldNode.getContext('2d')
 fieldNode.width=1000;fieldNode.height=1250
 fieldNode.onclick=fieldTap
 chime();refreshField();banner(resume?'이어하기 · 재생을 눌러 전투 재개':(B.stance==='siege'?'농성전 · 성벽을 등지고 버티십시오':'요격전 · '+terrain(B.b)+'에서 맞서 싸우십시오'),4000)
 lastTick=performance.now();frameID=requestAnimationFrame(tick)
}
function tacticName(B){
 if(!B)return '전술'
 if(B.stance==='field'&&B.def)return '역습 돌격'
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
  el.querySelector('small').textContent=u.out?'퇴각':u.n?fmt(u.n):'패주'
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
 const status={auto:'자동',hold:'위치 고수',move:'이동 중',focus:(B.u[u.mark]?squadTitle(B.u[u.mark]):'적')+' 집중 공격'}[u.order]
 $('#intent').textContent=squadTitle(u)+' · '+types[u.k]+' · '+status
 for(const cmd of ['auto','hold']){const el=$('[data-a="cmd '+cmd+'"]');el.classList.toggle('active',u.order===cmd);el.setAttribute('aria-pressed',u.order===cmd)}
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
  mine.forEach(u=>{u.buff=7;u.charge=Math.min(100,u.charge+45)})
  party(B,1).forEach(u=>{u.charge=Math.max(0,u.charge-30)})
  txt='역습 돌격! 아군 사기 상승 · 적 전법 충전 지연'
 }else if(mine.some(u=>u.k===2)){
  const archs=mine.filter(u=>u.k===2);let n=0
  for(const a of archs){a.charge=Math.min(100,a.charge+50)
   const v=party(B,1).filter(living).sort((p,q)=>distance(a,p)-distance(a,q))[0]
   if(v){hit(B,a,v,(95+Math.sqrt(a.n)*5+ability(a.h,2)*1.1)*a.pow*1.2,true);fx(B,a,'blast','',v);n++}
  }
  txt='일제 사격! 궁병 '+archs.length+'부대 일제 발사'
 }else{
  mine.forEach(u=>{u.buff=6;u.charge=Math.min(100,u.charge+35)})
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
  +(stSiege?'<span class="chip">성벽 '+(r.wall0||0)+' → '+(r.wall1||0)+(wd>0?' (−'+wd+')':' · 피해 없음')+'</span>'+(r.collapsed?'<span class="chip red">성벽 붕괴</span>':'<span class="chip jade">성벽 잔존 '+Math.round(100*(r.wall1||0)/Math.max(1,r.wall0||1))+'%</span>')+'<span class="chip jade">방어 보너스 체감 −'+(r.mit||0)+'%</span>':'<span class="chip">성벽 피해 없음</span><span class="chip jade">역습 피해 '+fmt(r.counter||0)+'</span>')+'</div>'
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
 if(B.stance!=='siege')return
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
 const units=B.u.filter(living).sort((a,b)=>a.y-b.y),sel=B.u[chosen],time=B.time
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
 // 전투 형태 배지 (캔버스 우하단)
 const label=B.stance==='siege'?'농성전 · 성채':'요격전 · '+terrain(B.b)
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
 if(E.food<E.consume||S.rice<2000)propose('dom','군량을 확보하세요','농업을 개발하거나 시장에서 군량을 매입하세요.','rice')
 if(!c.h.length)propose('people 1','무장 확보가 시급합니다','인재를 등용하거나 군사에서 장수를 옮겨 오세요.','people')
 if(c.reserve.length&&c.used.scout!==S.turn)propose('people 0','인재 탐색',wn(i)+'에 아직 모습을 드러내지 않은 인재의 기척이 있습니다. 탐색대로 찾아보세요.','people')
 if(c.free.some(id=>S.hireLog[id]?.turn!==S.turn)){
  const h=c.free.filter(id=>S.hireLog[id]?.turn!==S.turn).sort((a,b)=>Math.max(...lord(b).v)-Math.max(...lord(a).v))[0]
  propose('offer '+h+' '+i,fullName(h)+' 등용 추천',lord(h).k.map(k=>DB.skills[k][0]).join(' · ')+' 특기를 보유하고 있습니다.','people')
 }
 if(!advisorId(S.me)&&myOfficers().some(id=>id!==S.me&&ability(id,2)>=75))propose('people 2','군사를 임명하세요','지력·정치가 높은 장수를 군사로 두면 탐색·등용·전법·교란·외교가 든든해집니다.','book')
 if(!issueResearch(1)||science.some((_,j)=>!issueResearch(j)))propose('study','이번 달 기술을 개발하세요','수입이 부족하면 상업을, 원정 중이면 군수를 추천합니다.','book')
 if(c.n<8000||c.dr<65)propose('army','전투 준비','징병으로 병력을 모으고 훈련으로 부대 위력을 키우세요.','shield')
 let target=adj[i].filter(j=>access(i,j)).sort((a,b)=>city(a).n-city(b).n)[0]
 if(target!=null&&c.n>city(target).n*1.35&&c.h.length)propose('deploy '+i+' '+target,wn(target)+' 공략 검토','인접한 '+wn(target)+'의 주둔군은 '+fmt(city(target).n)+'명입니다.','war')
 if(c.com<100&&c.used.com!==S.turn)propose('dom','상업 개발','매달 거두는 금을 늘려 다음 기술 개발을 준비하세요.','gold')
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
     +head('영지 탐색','도시마다 월 1회 · 명령 1')+mine().map(k=>{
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
   const subTabs='<div class="tabs">'+btn('people 1 0','발견 인재 '+mine().reduce((n,k)=>n+city(k).free.length,0)+'명',hireTab?'':'active')+btn('people 1 1','인접 적장',hireTab?'active':'')+'</div>'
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
   body=top+head('포상 대상','충성이 낮은 순')+sub('금 250 · 명령 소모 없음 · 장수별 월 1회. 충성이 10 오릅니다. 충성 95 이상이면 내정 기본 효과 +2, 부대 공격력 +3%가 적용됩니다.')+list.map(id=>{
     const v=loyalty(id),why=rewardBlock(id)
     return btn('reward '+id,face(id)+'<div class="grow"><b>'+offName(id)+'</b> · '+wn(S.c.findIndex(c=>c.h.includes(id)))+'<small>충성 '+v+(v>=95?' · 헌신':'')+'</small>'+gauge(v,why?0:10)+'</div><span>'+(why||'+'+Math.min(10,100-v)+' 포상')+'</span>','line reward',!!why)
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
 changes.map(x=>'<p class="dispatch">'+x+'</p>').join('')
 if(f)h+=head(f[0],wn(i))+speech(advisorId(S.me)||best(i,2)||S.me,f[1],advisorId(S.me)?'군사':'군의')+f.slice(2).map(([title,desc,g,r,k,v,b=0],j)=>btn('resolve '+j,'<div class="grow"><b>'+title+'</b><small>'+(v>0&&k!=='n'?desc.replace('+'+v,'+'+Math.min(v,100-city(i)[k])):desc)+'</small></div>'+ic('next'),'line decision',S.gold+g<0||S.rice+r<0||city(i).n+b<1||v>0&&k!=='n'&&city(i)[k]>=100||v<0&&city(i)[k]<-v)).join('')
 else h+=head('이번 달의 방침')+sub(S.pending?'수비 부대를 정비하고 적의 진격을 막으십시오.':goalText())
 sheet('월간 군보',h,btn('resolve skip',S.pending?'방어전으로':f?'이번 제안 넘기기':'확인 · '+currentMonth()+'월 시작','primary'),'lock','monthPage')
}
actions.resolve=j=>{
 const r=S.report;if(!r)return
 let msg=''
 if(j!=='skip'){
  const c=city(r.i),o=affairs[r.event]?.[2+Number(j)]
  if(!o||!ours(r.i))return
  const [t,desc,g,food,k,v,b=0]=o
  if(S.gold+g<0||S.rice+food<0||c.n+b<1||v<0&&c[k]<-v||v>0&&k!=='n'&&c[k]>=100)return
  const delta=k==='n'?v:clamp(c[k]+v,0,100)-c[k]
  S.gold+=g;S.rice+=food;c.n+=b;c[k]+=delta
  msg=wn(r.i)+' · '+t+'  '+(v>0&&k!=='n'?desc.replace('+'+v,'+'+delta):desc);note(msg);cue('coins')
 }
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
  S.report={...before,i:S.sel,news,event:!S.pending&&S.turn%2?Math.floor(S.turn/2)%affairs.length:null}
 }
 saveGame();paintWorld();if(prev!==S.sel)centerMap(S.sel)
 cue('gong');showPriority()
 const flash=document.createElement('div');flash.className='timeFlash';flash.style.setProperty('--season',toneSeason())
 flash.innerHTML='<div><small>'+old+'　→　'+seasons[season()]+'</small><strong>'+today()+'</strong></div>'
 document.body.append(flash);setTimeout(()=>flash.remove(),1090)
}

;
document.documentElement.style.setProperty('--regalia','url('+art.emblems+')')
const badge=j=>'<i aria-hidden="true" class="regalia" style="background-position:'+j%3*50+'% '+Math.floor(j/3)*100+'%"></i>'
function badgeTitle(t){let j=[/내정|개발|보수|민심|운영 방침|군주 메뉴/,/인재|인사|포상|등용|교섭|재야|인물|관직|휘하|탐색/,/군사|방어전|수송/,/기술|대업|군보|기록/,/외교|세력 현황/,/출진|공략|전투/].findIndex(p=>p.test(t));return j<0?'':badge(j)}
const scores=[['천하의 문'], ['깃발 아래'], ['봄 · 복사꽃'], ['여름 · 강물'], ['가을 · 낙엽'], ['겨울 · 설야'], ['궁중의 등불'], ['옥새와 서신'], ['출진의 북'], ['불타는 전장'], ['개선행렬'], ['저무는 별']]
let musicMix={bg:46,fx:68,pick:-1},nowScore=-1
const trackUrl=i=>'audio/'+String(i+1).padStart(2,'0')+'.mp3'
try{const z=JSON.parse(localStorage.getItem('sgyr-musicMix'));if(z&&[z.bg,z.fx,z.pick].every(Number.isInteger)&&z.bg>=0&&z.bg<=100&&z.fx>=0&&z.fx<=100&&z.pick>=-1&&z.pick<scores.length)musicMix=z}catch{}
function scoreNow(){
 if(musicMix.pick>=0)return musicMix.pick
 if(S?.result)return S.result.win?10:11
 if(S?.over)return S.over==='패망'?11:10
 if(mode==='battle')return 9
 const h=veil.hidden?'':panel.getAttribute('aria-label')||''
 if(mode==='title')return /시대 선택|군주 선택|신세력|시작|난이도|신장수|군주 등록|초상 선택/.test(h)?1:0
 return /출진|공략|방어전|군사/.test(h)?8:/외교|교섭/.test(h)?7:/내정|인재|인사|기술|대업|군주 메뉴|관직|임명|탐색|군보|태수/.test(h)?6:2+season()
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
 const i=scoreNow(),switching=i!==nowScore
 if(switching){playingRequest=0;audioBlocked=false;nowScore=i;bgm.src=trackUrl(i)}
 if(bgGain){
  const gain=bgGain.gain,t=soundCtx.currentTime,target=musicMix.bg/100
  if(switching||bgGain.level!==target){gain.cancelScheduledValues(t);gain.setValueAtTime(switching?0:gain.value,t);gain.linearRampToValueAtTime(target,t+(switching?.45:.06));bgGain.level=target}
 }else bgm.volume=musicMix.bg/100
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
 sheet('궁중 악방',bannerArt(art.town,'악곡 열두 수','자동 연주를 선택하면 계절과 전황에 맞춰 곡이 바뀝니다.')+slider('bg','배경음악')+slider('fx','효과음')+btn('listen -1','자동 연주'+(musicMix.pick<0?'　◆ '+scores[scoreNow()][0]:''),musicMix.pick<0?'primary autoSong':'autoSong')+'<div id="nowMusic" role="status"></div><div class="opts">'+scores.map(([n],j)=>btn('listen '+j,(musicMix.pick===j?'♫ ':'')+n,musicMix.pick===j?'primary':'')).join('')+'</div>',row(btn('silence',musicMix.bg||musicMix.fx?'모두 끄기':'소리 켜기'),btn('close','확인','primary')))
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
 try{localStorage.setItem(baseKey+slot,data);return true}catch{
  if(!warnedStorage||slot)toast('기기 저장을 사용할 수 없습니다. 저장 파일로 내보내세요.',4000)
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
 if(!['','천하 통일','패망'].includes(s.over)||!['turn','gold','rice','wins','attacks'].every(k=>num(s[k])))return false
 const ok=t=>typeof t==='string'&&t.length<=300&&!/[<>&"'\x00-\x1f]/.test(t)
 for(const table of [s.duties,s.rewards])if(table!=null&&(typeof table!=='object'||Array.isArray(table)||!Object.entries(table).every(([k,v])=>/^[1-9]\d{0,2}$/.test(k)&&+k<=445&&v===1)))return false
 if(s.civilPoints!=null&&!num(s.civilPoints))return false
 if(s.merit!=null&&!num(s.merit)||s.goal&&(!num(s.goal.i,3)||!num(s.goal.base)||!num(s.goal.end)||typeof s.goal.paid!=='boolean'))return false
 if(s.report&&(!pos(s.report.i)||!Array.isArray(s.report.news)||!s.report.news.every(ok)||s.report.event!=null&&!num(s.report.event,5)||!['g','r','n'].every(k=>num(s.report[k]))))return false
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
 const ids=extended?s.absent.slice():[]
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
  if(!pos(b.a)||!pos(b.b)||!adj[b.a].includes(b.b)||![1,2,4].includes(b.rate)||!Array.isArray(b.u)||b.u.length>8||!Array.isArray(b.ev)||!Number.isFinite(b.time)||b.over||!num(b.n)||!num(b.d))return false
  if(!['field','siege'].includes(b.stance))return false
  if(!Number.isFinite(b.wall0)||b.wall0<0||b.wall0>100||!Number.isFinite(b.wallMax)||b.wallMax<=0||!Number.isFinite(b.wallHp)||b.wallHp<0||b.wallHp>b.wallMax)return false
  if(b.stance==='field'&&b.wallHp!==0)return false
  if(![0,1].every(t=>b.u.some(u=>t===u.t&&living(u))))return false
  if(!b.u.every((u,j)=>u.id===j&&num(u.h,top)&&num(u.t,1)&&num(u.k,2)&&['move','hold','auto','out','focus'].includes(u.order)&&['x','y','range','spd','pow','arm','cd','charge','stun','buff','swings','n','n0'].every(k=>Number.isFinite(u[k]))&&(!u.spot||[u.spot.x,u.spot.y].every(Number.isFinite))&&(u.mark==null||num(u.mark,7))&&(u.focus==null||num(u.focus,7))))return false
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
 const entries=[['star','군주의 대업','objectives'],['loud','음악 설정','audio'],['safe','저장','saves'],['book','불러오기','loads'],['people','인물록','roster'],['flag','세력 현황','nation'],['book','기술 개발','study'],['people','참모 조언','advice'],['scroll','군정 기록','log'],['map','도시 일람','cities'],['star','도움말','guide'],['home','첫 화면','home']]
 sheet('군주 메뉴','<div class="lordInfo">'+face(S.me,'lg')+'<div><h2>'+faction(S.me)+'</h2>'+sub(scenarioTitle(S)+' · '+today()+' · 도시 '+mine().length+'곳 · '+S.wins+'승')+'</div>'+ib('audio',musicMix.bg||musicMix.fx?'loud':'mute','음악과 효과음')+'</div><div class="opts">'+entries.map(([k,l,a])=>btn(a,ic(k)+l)).join('')+'</div>'+sub('이 기기의 브라우저에 자동 저장됩니다. 다른 기기로 옮기려면 저장에서 파일을 내보내세요.'),btn('close','지도 복귀','primary'))
}
actions.home=()=>{saveIfCurrent();home()}
const slotDesc=s=>cleanName(s.custom?.name||H[s.me].name)+'군 · '+scenarioShort(s)+' · '+dateOf(s)
function slots(write){
 sheet(write?'진행 상황 저장':'불러오기',Array.from({length:4},(_,i)=>{
   const d=readSave(i)
   return btn((write?'write ':'read ')+i,'<div class="grow"><b>'+(i?'기록 '+i:'자동 저장')+'</b><small>'+(d?slotDesc(d)+(d.battle?' · 전투 중':d.over?' · '+d.over:' · 도시 '+d.c.filter(c=>c.o===d.me).length+'곳'):'빈 기록')+'</small></div>'+ic(write?'safe':'next'),'line',write?!i:!d)
 }).join('')+sub(write?'명령을 내릴 때마다 자동 저장합니다. 직접 저장한 세 기록은 새로 시작해도 유지됩니다.':'불러오면 현재 자동 저장이 선택한 기록으로 바뀝니다.'),btn(write?'out':'in',ic('change')+(write?'진행 파일 내보내기':'저장 파일 가져오기'),'primary'),S?'menu':'')
}
actions.saves=()=>slots(true)
actions.loads=()=>slots(false)
actions.write=i=>{if(readSave(i))sheet('기록 '+i+' 덮어쓰기',sub('기존 기록을 현재 진행 상황으로 교체할까요?'),row(btn('saves','취소'),btn('writeNow '+i,'저장','primary')),'saves');else actions.writeNow(i)}
actions.writeNow=i=>{const ok=saveGame(+i);slots(true);if(ok)toast('기록 '+i+'에 저장했습니다.')}
actions.read=i=>loadGame(readSave(i))
actions.out=()=>{
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}))
 link.download='삼국영웅록_'+fullName(S.me)+'_'+today().replace(' ','')+'.json';link.href=url
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
actions.in=()=>$('#import').click()
$('#import').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f)return
 try{if(f.size>500000)throw Error()
 const state=JSON.parse(await f.text());if(!validate(state))throw Error()
 await loadGame(state);toast('저장 파일을 불러왔습니다.')}
 catch{toast('이 게임에서 내보낸 JSON 파일을 선택하세요.')}
}
actions.guide=()=>sheet('군주를 위한 길잡이','<div class="scenery" style="background-image:url('+art.town+')"></div>'+head('천하 통일')+sub('모든 적 세력을 무너뜨리면 승리합니다. 마지막 영지를 빼앗기면 패망합니다. 194년 군웅할거를 바탕으로 세력과 지리를 재구성했고 나이는 해가 바뀌면 한 살씩 오릅니다. 연령에 따른 강제 퇴장은 없습니다. 생년과 활동 시기에는 게임용 추정값이 포함됩니다. 인물록에서 도시와 등장 연도를 검색할 수 있습니다. 발견 인재 일람에서 지금까지 발견한 인재를 지역별로 찾으세요.')+head('다섯 시대')+sub('새 게임을 누르면 시대 선택 화면이 열립니다. 184년 황건의 난, 190년 반동탁 연합, 194년 군웅할거, 200년 관도대전, 208년 적벽대전 중 하나를 골라 그 시대의 군주로 시작합니다. 시대마다 시작 연도와 월, 세력의 영지·병력·장수, 숨겨진 재야 인재가 다릅니다. 신세력은 고른 시대의 공백지에서 거병합니다.')+head('신세력과 신장수')+sub('첫 화면의 신세력에서 군주 1명과 신장수 4명까지 등록합니다. 인물별로 능력 430점과 두 가지 특기를 배분할 수 있습니다. 등록한 신장수는 선택한 거점에서 군주와 함께 시작합니다.')+head('군주의 대업과 군보')+sub('지도 위 목표를 눌러 이번 계절의 혜택을 정하세요. 군주의 대업은 군주 메뉴에서도 열 수 있습니다. 매달 군보를 확인하고 격월로 열리는 군의에서 도시의 방침을 선택하세요. 방어전이 있으면 군의를 생략합니다.')+head('첫 달은 이렇게')+sub('194년 군웅할거의 유비로 시작해 소패에서 징병과 훈련을 한 뒤 광릉에 출진해 보세요. 관우와 장비를 보내고 유비는 소패에 남겨 수비를 맡길 수 있습니다.')+sub('지도를 밀어 이동하고 두 손가락으로 확대합니다. 도시를 누르면 정보와 명령이 열립니다. 위쪽 군주 초상에서 다음 달 수입과 세력 순위를 확인하세요.')+head('내정과 인사')+sub('명령은 매달 4~9회입니다. 농업은 군량을, 상업은 금을 늘립니다. 민심이 높을수록 생산량이 늘고 징병이 수월합니다. 장수에게 녹봉이, 병사에게 군량이 필요합니다.')+sub('재야 장수 등용과 외교에는 매력이 중요합니다. 등용 사절은 매력과 등용 특기에 따라 자동 배정됩니다. 공훈 4마다 모든 능력치가 1씩 오릅니다. 군사에서 장수와 병력을 연결된 아군 도시로 옮기세요.')+head('관직과 군사')+sub('영지를 넓히면 관직이 열립니다. 영지 1곳에서 교위와 주부가 열리고, 7곳이면 대장군과 승상이 열립니다. [인사 → 임명]에서 무관·문관 관직과 군사, 태수를 임명합니다. 무관은 지휘 병력·공격·방어를, 문관은 내정·수입·군량·충성을 돕습니다. 군사는 지력·정치에 따라 탐색·등용·전법·교란·외교를 보좌하며 출진과 등용 때 한마디 조언을 건넵니다. 녹봉은 도시 소비에 포함됩니다.')+head('태수와 민심')+sub('내정의 각 항목은 도시별로 한 달에 한 번씩 실행합니다. 태수의 정치는 월 생산량을, 담당 장수의 정치는 개발량을 높입니다. 담당 선택에서 장수를 누르면 즉시 시행합니다. 한 장수가 같은 달에 두 번째로 맡는 일부터는 효과가 25% 줄어듭니다. 위임 시에는 예상 효과가 가장 큰 장수가 맡습니다. 민심은 태수의 정치에 따라 안정되며, 높을수록 생산과 징병이 수월하고 낮으면 어려워집니다. 위임한 도시는 월말에 남은 명령을 하나씩 써서 지정한 사업을 진행합니다.')+head('포상과 인연')+sub('인사 → 포상에서 장수 한 명당 월 1회 금 250으로 충성을 최대 10 높입니다. 명령은 쓰지 않습니다. 충성은 매달 떨어지지 않으며 95 이상이면 내정 기본 효과 +2, 전투 공격력 +3%를 얻습니다. 군주와 후보의 능력 성향과 공통 특기로 궁합이 정해집니다. 군주 및 동료와의 인연과 현 주군에 대한 충성도 교섭에 반영됩니다. 인연은 게임 설정입니다.')+head('인재와 교섭')+sub('재야 인재는 처음에는 모습을 드러내지 않습니다. [인사 → 탐색]으로 도시를 수색해 발견한 인재만 등용 목록에 올라옵니다. 탐색은 명령 1회를 쓰고 도시마다 한 달에 한 번이며, 매력·지력·정치가 높은 장수일수록 잘 찾아냅니다. 연고가 있는 인물은 그 고을에서 더 잘 발견됩니다. 상대 세력의 접경 도시에서도 군주와 마지막 장수를 제외한 인재에게 접근할 수 있습니다.')+head('기술과 성장')+sub('한 달에 세력 전체에서 한 번, 금과 명령 1회로 한 분야를 한 단계 발전시킵니다. 여덟 분야를 5단계까지 올릴 수 있고 모든 보너스는 전체 도시에 즉시 적용됩니다.')+head('부대별 실시간 전투')+sub('출진 부대는 최대 네 개입니다. 장수를 눌러 편성하고 오른쪽 병종을 눌러 바꿉니다. 창병은 기병에, 기병은 궁병에, 궁병은 창병에 강합니다. 궁병은 근접전에 약합니다.')+sub('각 부대는 자동으로 교전합니다. 아군이나 아래 초상을 누른 뒤 빈 땅을 누르면 이동, 적을 누르면 집중 공격입니다. 고수는 현재 위치를 지킵니다. 일시 정지 중에도 명령할 수 있습니다.')+sub('전법은 충전되면 자동 발동합니다. 전법 수동으로 바꾸면 원하는 시점에 전법을 눌러 발동을 예약합니다. 전투는 최대 90초이며 시간 종료 시 수비군이 승리합니다. 개별 퇴각은 해당 부대만 전투에서 이탈합니다.')+head('요격과 농성')+sub('남의 공격을 받으면 방어전을 시작하기 전에 대응 방식을 고릅니다. 요격(야전)은 성 밖으로 나가 맞서 싸우는 것으로 기동·반격·역습과 돌격·매복·기병 전법이 강해지는 대신 성벽 보호가 없습니다. 농성(성 방어)은 성 안에서 버티는 것으로 성벽 내구도에 비례해 받는 피해가 크게 줄고 수성·궁술이 강해지지만 기동이 둔하고, 적의 공성으로 성벽 내구도가 깎여 무너지면 방어 보너스가 사라집니다. 선택 화면에서 성벽 수치, 양측 병력, 예상 유불리와 군사 추천을 확인하세요.')+sub('출진 편성에서는 상대 성벽과 군사의 예측(적이 농성할 가능성이 높습니다 / 요격해 올 가능성이 높습니다)을 봅니다. 전투 중에는 선택한 부대의 전법을 쓰고, 전술 버튼으로 일제 사격·역습 돌격·전군 돌격을 펼칩니다(재사용 16초). 속도는 1×/2×로 바꿉니다.')+head('점령과 수비')+sub('점령한 도시에는 출진 부대가 주둔합니다. 성벽은 방어전, 특히 농성에서 피해를 크게 줄여 줍니다. 침공 예고가 뜨면 다음 달을 누르기 전에 병력을 보충하거나 휴전을 교섭하세요.')+head('장수 특기 18종')+Object.entries(effects).map(([k,v])=>'<p class="skill">'+tags([k])+' '+v+'</p>').join(''),btn('close','확인','primary'),S?'menu':'','tall')
function ending(){
 sheet('삼국영웅록','<div class="result good" style="background-image:linear-gradient(#09131555,#091315a8),url('+art.cover+')"><div>'+S.over+'</div><h2>'+fullName(S.me)+'군</h2></div>'+sub(today()+' · 재위 '+(S.turn+1)+'개월 · '+S.wins+'승')+sub(S.over==='패망'?'마지막 성마저 함락되었습니다. 다른 군주로 다시 도전하거나 직접 저장한 기록을 불러오세요.':'마지막 경쟁 세력을 꺾고 천하의 주인이 되었습니다.'),row(btn('endLoads','기록 불러오기'),btn('home','첫 화면','primary')),'lock')
}
actions.endLoads=()=>{home();slots(false)}
window.addEventListener('resize',()=>{if(mode==='world')centerMap(S.sel)})
window.addEventListener('pagehide',saveIfCurrent)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S){if(mode==='battle'){paused=true;lastTick=performance.now();refreshField()}saveIfCurrent()}})
home()

})()