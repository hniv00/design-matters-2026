import {cast,wardrobe} from './feet.js'
import {objects} from './print.js'

const crew=()=>document.getElementById('cast')
export const crewReady=photo=>Promise.all([photo.decode(),crew().decode(),wardrobe().decode(),objects().decode()])
const paper='#f8eddb',black='#161619',red='#ff3816',blue='#092fbd'
const clamp=x=>Math.min(1,Math.max(0,x))
const rad=a=>a*Math.PI/180

// Coordinates are in the two original prints. Each trouser leg includes
// its sock and shoe. Only the inner seam moves when the visitor steps.
const outfits=[
 {hip:511,centre:565,hem:'M355 490H790V572L653 579 540 568 453 554 408 543H355Z',
  crop:[22,503],axis:263,ground:753,scale:.645,
  seam:'M314 205L307 268 260 400 225 555 235 776',
  contacts:[[-74,-1,22],[85,-5,56]]},
 {hip:424,centre:1081,hem:'M880 365H1296V416L1175 422 1140 436 1124 377 1113 439 1062 419 1041 402 1014 435 975 500 934 485 880 460Z',
  crop:[522,1028],axis:765,ground:756,scale:.625,
  seam:'M780 186L775 317 760 438 758 776',
  contacts:[[-84,-4,50],[97,-5,56]]},
 {hip:493,centre:1613,hem:'M1425 455H1837V522L1746 536 1713 543 1661 554 1599 550 1501 526 1464 513H1425Z',
  crop:[1120,1440],axis:1273,ground:763,scale:.65,
  backHeel:true,seam:'M1284 180L1260 296 1250 405 1226 533 1221 652Q1230 684 1279 709L1326 734 1348 776',
  contacts:[[-25,-3,55],[46,-22,27]]}
]
function trousers(c,b,step,tap){
 const [left,right]=b.crop
 const top=b.ground-(718-b.hip+55)/b.scale
 const print=()=>c.drawImage(wardrobe(),left,top,right-left,775-top,left,top,right-left,775-top)
 c.save()
 c.translate(b.centre,718)
 c.scale(b.scale,b.scale)
 c.translate(-b.axis,-b.ground)
 if(!step&&!tap)print()
 else{
  // Pivot behind the coat when walking, or on Bird's toe on deck.
  const pivot=b.ground-(718-b.hip)/b.scale
  for(const side of [1,-1]){
   c.save()
   const x=tap?157:b.axis+side*57,y=tap?b.ground:pivot
   c.translate(x,y)
   c.rotate(tap?(side<0?tap:0):-step*side)
   c.translate(-x,-y)
   const edge=side>0?right:left
   // In the crossed pose the front boot hides part of the back heel.
   // Extend the heel behind it only while the legs swing apart.
   if(side>0&&b.backHeel){
    c.save()
    c.translate(1222,659);c.rotate(.41)
    c.beginPath();c.rect(-12,-38,92,72);c.clip()
    c.drawImage(wardrobe(),1125,790,316,208,-12,-103,177,117)
    c.restore()
   }
   if(side>0)c.translate(-2,0)
   c.clip(new Path2D(b.seam+'H'+edge+'V150Z'))
   if(side>0)c.translate(2,0)
   print()
   c.restore()
  }
 }
 c.restore()
}
function printVisitor(c,n,lean,step,pose=null){
 const a=cast[n],b=outfits[n],cx=b.centre
 c.save()
 c.translate(-cx,-718)
 trousers(c,b,step,pose?.tap)

 // The coat overlaps the hips. Its complete silhouette turns as a unit.
 c.translate(cx+(pose?.shift||0),b.hip+(pose?.dip||0));c.rotate(lean);c.translate(-cx,-b.hip)
 const upper=new Path2D(b.hem)
 upper.rect(a.x,-1,a.w,b.hip-15)
 c.clip(upper)
 c.drawImage(crew(),a.x,0,a.w,606,a.x,0,a.w,606)
 c.restore()
}
export function drawPassenger(c,n,x,y,lean,step){
 c.save();c.translate(x,y);c.scale(.354,.354)
 printVisitor(c,n,rad(lean),step)
 c.restore()
}
export function runLanding(canvas,photo,n,onEnd,display){
 const c=canvas.getContext('2d')
 const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const stroke=(d,color,width=2)=>{c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(d))}
 const disc=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()}
 function print(d,sx,sy,sw,sh,x,y,w,h){
  c.save();c.clip(new Path2D(d));c.drawImage(photo,sx,sy,sw,sh,x,y,w,h);c.restore()
 }
 function flag(x,y,size,f){
  rect(x-2,y,4,size,black)
  let flap=[0,-5,-9,-3,3,6,2][f%7]
  fill('M'+x+' '+y+'l-34 '+(4+flap)+' -42 '+(16-flap*1.35)+' 45 '+(3+flap)+' 31 '+(6-flap)+'Z',red)
 }
 let left=0,span=600,edge=600,stock,sea
 function horizon(f){
  rect(left-1,0,span+2,860,paper)
  if(!stock){
   const pattern=(x,y,w,h)=>{
    const swatch=document.createElement('canvas')
    swatch.width=w;swatch.height=h
    swatch.getContext('2d').drawImage(photo,x,y,w,h,0,0,w,h)
    return c.createPattern(swatch,'repeat')
   }
   stock=pattern(410,124,148,148);sea=pattern(649,1096,75,36)
  }
  c.save();c.beginPath();c.arc(457,193,Math.min(270,span*.29),0,7);c.clip()
  rect(left-1,0,span+2,390,stock);c.restore()
  mountains(c,photo,edge+3,355,Math.min(span*1.1,1290))
  for(let i=0;i<3;i++){
   let bx=(span>970?260:100)+f*5+i*53,by=173+i*22-Math.round(18*Math.sin(f*.14+i)),tilt=[-7,-3,0,5,0,-3][(f+i)%6]
   fill('M'+bx+' '+by+'l-18 '+tilt+' 16 '+(tilt*-1+6)+' 22 '+(tilt-7)+' -21 '+(2-tilt)+'Z',black)
  }
  rect(left-1,354,span+2,510,sea)
  for(let i=0;i<span/13;i++){
   let x=left+(i*117+span+100-(f*(1+i%3))%span)%(span+100)-55,y=369+i*37%392
   c.globalAlpha=i%3?.55:.85
   fill('M'+x+' '+y+'l'+(15+i%5*12)+' -2 -5 3 -22 1Z',i%3?'#97b4ef':paper)
  }
  c.globalAlpha=1
 }
 function jetty(f){
  if(edge>600){
   for(let x=650;x<edge+36;x+=92){
    rect(x,595,27,146,black);rect(x,617,6,115,'#928473')
    stroke('M'+x+' 703l94 -85',black,14)
    rect(x-12,740,52,3,paper)
   }
   rect(580,585,edge-579,65,black)
   rect(580,576,edge-579,33,'#c4b5a2')
   for(let x=596;x<edge+36;x+=44)stroke('M'+x+' 605l39 -30',black,1.4)
   rect(600,616,edge-596,3,'#ada798')
  }
  // Rough wood, dark understructure, worn paper top.
  for(let i=0;i<3;i++){
   let x=412+i*82
   rect(x,599,28,144,black)
   c.drawImage(photo,1310,434,18,185,x,604,8,133)
   stroke('M'+(x-12)+' 741h48m-26 8h29',paper,3)
  }
  stroke('M420 707l146 -88M511 715l95 -62',black,14)
  flag(574,span>900?274:310,span>900?332:296,f)
  rect(568,510,12,95,black)
  fill('M389 603L619 580 618 650 389 645Z',black)
  print('M389 603L449 574 620 576 610 608 390 616Z',1530,704,190,42,389,571,235,48)
  stroke('M392 605L609 598M390 624L616 618','#ada798',3)
  for(let i=0;i<6;i++)stroke('M'+(392+44*i)+' 605l39 -30',black,1.4)
  rect(554,558,15,37,black);rect(546,557,31,9,black)
 }
 function ferry(f,x,y,roll){
  c.save();c.translate(x,y);c.rotate(rad(roll))
  // Continue the print to the edge of wide windows. Keep the texture,
  // portholes and deck railing registered as the vessel rolls.
  const stern=Math.min(-665,Math.floor(left-410))
  const run=-stern
  // Upper deck, wheelhouse, windows and a moving pennant.
  flag(-264,-284,111,f)
  rect(-294,-221,5,48,black)
  print('M'+stern+' 6V-168L-208 -170 -172 -35 -166 0Z',1328,678,210,61,stern,-172,run-158,189)
  fill('M'+stern+' -160H-205L-192 -102 '+stern+' -93Z',paper)
  for(let i=-249;i>stern-61;i-=64)fill('M'+i+' -149l49 -2 6 46 -54 1Z',black)
  fill('M'+stern+' -185L-192 -180 -201 -164 '+stern+' -162Z',black)
  stroke('M-200 -107Q-121 -85 -79 -50M-201 -134L-74 -133',black,5)
  rect(stern,-24,run-165,28,paper);rect(-79,-135,6,137,black)
  fill('M'+stern+' 0L-3 -3 -46 117 '+stern+' 123Z',paper)
  print('M'+stern+' 54L-15 44 -42 112 '+stern+' 121Z',1293,445,86,118,stern,43,run,91)
  stroke('M'+stern+' 4L-2 0',black,8)
  for(let i=-224;i>stern;i-=61)disc(i,27,11,black)
  c.font='900 30px Work, sans-serif';c.fillStyle=black;c.fillText('01',-88,34)
  stroke('M'+stern+' -64L-168 -64 -168 3M'+stern+' -31H-168',paper,7)
  for(let i=-224;i>stern;i-=58)rect(i,-66,5,68,paper)
  disc(-195,-36,35,red);disc(-195,-36,18,black)
  for(let i=0;i<4;i++){c.save();c.translate(-195,-36);c.rotate(i*Math.PI/2+.63);rect(-6,18,13,16,paper);c.restore()}
  c.restore()
  for(let i=0;i<run/48;i++){
   const wx=x-50-i*48-((f*9+i*3)%31)
   fill('M'+wx+' '+(y+109+i%3*6)+'l-20 -7 -54 8 41 2Z',paper)
  }
 }
 // Twelve exposures per second. Hold poses instead of tweening the print.
 function expose(f){
  display(f)
  const pixelScale=canvas.height/860
  span=canvas.width/pixelScale
  left=-.52*(span-600);edge=left+span
  c.setTransform(pixelScale,0,0,pixelScale,-left*pixelScale,0)
  const approach=clamp(f/20), swell=[0,2,4,4,2,0,-3,-4,-3,-2][f%10]
  const from=26,to=36,t=clamp((f-from)/(to-from))
  const boatX=346-Math.round(430*(1-approach)**2)-Math.round(30*t)
  const boatY=583+swell+(f>=24&&f<=27?4:0)-(f===29?5:0)
  const roll=[-.45,-.2,0,.5,.75,.3,.2,0,-.4,-.6][f%10]
  horizon(f);jetty(f);ferry(f,boatX,boatY,roll)
  const step=Math.round(clamp((f-13)/7)*56)
  const anticipation=[0,3,8,13,17,13,6][f-20]||0
  const settle=[13,9,4,-2,0][f-to]||0
  const x=f<from?boatX-115+step:287+194*t
  const height=[102,88,113][n]
  const y=f<from?boatY-2:581+17*t-height*4*t*(1-t)
  const tilt=f<from?roll+anticipation*.65:f<to?10-17*t:settle*.85
  const legs=f>=from&&f<=to?Math.round(Math.sin(Math.PI*t)*[39,30,34][n]):0
  if(t>.5){
   c.save();c.translate(481,597);c.scale(1,.125);disc(0,0,Math.max(11,49*t),'#1513119e');c.restore()
  }
  drawPassenger(c,n,x,y,tilt*.62,legs?rad(legs)*.77:f>=13&&f<20?.31*Math.sin(f*1.4):0)
  if(f>=36&&f<=38)stroke('M433 575l-16 -13M518 577l14 -17M524 585l17 -4',black,4)
  c.fillStyle=black
  c.font=Math.min(span*.125,146)+'px Anton, Impact, sans-serif'
  if(f>38||span>970)c.fillText(f>38?'Landed.':'Land in sight.',left+span*.04,span>970?193:137,span*.4)
  c.fillStyle=paper;c.font='bold 22px Work, sans-serif'
  c.fillText(f<36?'Mind the gap.':['Could have flown.','Perfectly intentional.','Antlers accounted for.'][n],left+span*.045,812)
  c.font='18px monospace';c.fillText(String(f+1).padStart(2,'0')+' / 53',edge-span*.045-80,812)
 }
 let timer,stopped=false,frame=0,paused=false,ready=false
 function resize(){
  const span=Math.max(600,860*canvas.clientWidth/Math.max(1,canvas.clientHeight))
  const scale=Math.min(2,3300/span)
  canvas.width=Math.round(span*scale);canvas.height=Math.round(860*scale)
  if(ready&&!stopped)expose(Math.max(0,frame-1))
 }
 const watch=new ResizeObserver(resize)
 watch.observe(canvas);resize()
 function advance(){
  if(stopped||document.hidden||!ready)return
  if(paused){if(frame===0)expose(0);return}
  if(frame>52){onEnd();return}
  expose(frame++)
  timer=setTimeout(advance,1000/12)
 }
 function resume(){clearTimeout(timer);advance()}
 document.addEventListener('visibilitychange',resume)
 crewReady(photo).then(()=>{ready=true;if(!stopped){if(paused)expose(Math.max(0,frame-1));else advance()}}).catch(()=>{if(!stopped)onEnd()})
 return {
  seek(f){paused=true;clearTimeout(timer);frame=f+1;if(ready&&!stopped)expose(f)},
  pause(){paused=!paused;if(!paused&&frame>52)frame=0;resume();return paused},
  stop(){stopped=true;clearTimeout(timer);watch.disconnect();document.removeEventListener('visibilitychange',resume)}
 }
}

// The mountain and the waterline stay in world space. Only the rail,
// shadows and passengers share the movement of the deck.
function mountains(c,photo,right,base,width){
 c.save()
 c.translate(right-width,base)
 c.scale(width/400,width/400)
 c.clip(new Path2D('M0 0L42 -19 61 -21 71 -16 102 -30 116 -27 148 -40 171 -38 211 -65 236 -74 254 -72 276 -63 330 -39 348 -40 389 -32 400 -14 400 1H0Z'))
 c.drawImage(photo,218,450,397,76,0,-76,400,77)
 c.restore()
}
// All dimensions are local to the deck. Build the print once per resize.
// The deck, cabin, rail, passengers and contact shadows share one transform.
function shipPrint(photo,w,h,wide,scale,rise){
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d')
 const k=h/720,unit=k*scale
 const edge=w/k+(wide?0:60),stern=wide?130:0
 sheet.width=Math.ceil((edge+12+stern)*unit);sheet.height=Math.ceil(1080*unit)
 g.scale(unit,unit);g.translate(6+stern,960)
 const cut=(d,x,y,a,b,l,t,r,s)=>{
  g.save();g.clip(new Path2D(d));g.drawImage(photo,x,y,a,b,l,t,r,s);g.restore()
 }
 const area=(d,ink)=>{g.fillStyle=ink;g.fill(new Path2D(d))}
 const rule=(x,y,a,b,ink,weight)=>{
  g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=ink;g.lineWidth=weight;g.stroke()
 }
 const R=String(edge)
 if(wide){
  // A continuous stern and bow with room for water beyond both ends.
  for(const x of [-108,-53]){
   rule(x,-258,x,-51,black,13)
   rule(x,-258,x,-51,paper,8)
  }
  for(const y of [-254,-181,-122]){
   rule(-114,y,20,y,black,14)
   rule(-114,y,20,y,paper,9)
  }
  area('M-114 -94H6V44H-90Z','#f1e4d1')
  const ring=(x,y,r)=>{
   g.save();g.translate(x,y);g.rotate(-.43)
   g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=black;g.lineWidth=r*.54;g.stroke()
   g.strokeStyle=red;g.lineWidth=r*.46;g.stroke()
   g.setLineDash([.38*r,(Math.PI*.5-.38)*r]);g.strokeStyle=paper;g.stroke();g.restore()
  }
  ring(-56,-160,48)
  g.save()
  g.clip(new Path2D('M-10 -410H'+(edge-79)+'L'+(edge-45)+' -82 '+edge+' 42H-10Z'))
 }
 // Weathered rail. The top cap, uprights and sill are separate printed strips.
 const rail=-365,far=-90
 for(let x=112;x<=edge+12;x+=230){
  g.drawImage(photo,587,777,21,198,x,rail,26,287)
 }
 for(let i=0;i<4;i++){
  const y=rail+i*68,t=i?8:17
  rule(95,y+2,edge,y+2,'#262127',t+2)
  rule(95,y,edge,y,'#ded4c6',t)
  for(let x=95;x<edge;x+=103)g.drawImage(photo,216,770,42,12,x,y-t*.51,104,t*.85)
 }
 rule(100,far-15,edge,far-15,black,44)
 for(let x=86;x<edge;x+=183)g.drawImage(photo,105,976,135,31,x,far-36,184,39)
 // Scuffed planks and the dark edge of the hull.
 if(wide)rule(edge-85,-374,edge-54,-90,paper,17)
 const apron='M0 39L0 -66 109 -95H'+R+'V55H0Z'
 area(apron,'#c7bdad')
 g.save();g.clip(new Path2D(apron))
 g.globalAlpha=.72
 for(let x=0;x<edge;x+=245)g.drawImage(photo,1252,667,125,87,x,-95,246,150)
 g.globalAlpha=1
 for(let x=0;x<=edge+350;x+=165){
  rule(x,-95,x-146,52,'#635d5399',2)
  rule(x+3,-95,x-143,52,'#fff6df99',1.8)
 }
 for(const y of [-81,-56,-21,23])rule(0,y,edge,y,'#322b2355',1.4)
 g.restore()
 if(wide)g.restore()
 const aft=wide?-94:0
 area('M'+aft+' 37H'+R+'l-52 60H'+(aft+38)+'Z',black)
 area('M'+(aft+2)+' 42H'+(edge-4)+'l-26 30H'+(aft+22)+'Z','#efe6d6')
 area('M'+(aft+21)+' 69H'+(edge-28)+'l-14 17H'+(aft+33)+'Z',red)
 if(wide){
  area('M'+(edge-57)+' -95L'+(edge-9)+' 32H'+(edge-29)+'Z',black)
  rule(edge-55,-107,edge-12,31,paper,13)
  for(let i=0;i<3;i++){g.beginPath();g.arc(edge-60-i*32,55,8,0,7);g.fillStyle=black;g.fill()}
 }
 // Bridge side, original window and loudhailer from the ferry photograph.
 g.save()
 const cabinWidth=wide?193:167
 g.translate(cabinWidth,-49);g.scale(wide?1.26:1.43,rise);g.translate(-73,-997)
 const left=73-cabinWidth/(wide?1.26:1.43)
 const side='M'+left+' 503L69 550 74 606 73 997 '+left+' 1030Z'
 area(side,'#d7cdbf')
 cut(side,6,799,59,162,left,500,-left+75,540)
 cut('M5 554L116 592 118 618 93 626 80 640 74 677 70 994 5 1024Z',5,548,116,481,5,548,116,481)
 if(wide){
  cut('M-65 546H6V1014L-65 1030Z',7,813,52,148,-67,546,74,493)
  rule(-19,586,-19,1015,'#88837b',1.6)
  for(let y=628;y<=975;y+=53){g.fillStyle='#504b46';g.beginPath();g.arc(-23,y,1.8,0,7);g.fill()}
 }
 area('M'+left+' 470L92 529 108 576 '+left+' 529Z','#19181b')
 cut('M'+left+' 486L91 523 111 579 110 597 '+left+' 544Z',7,584,66,34,left,481,118-left,127)
 area('M'+left+' 492L92 540 94 561 '+left+' 515Z','#161619')
 cut('M'+left+' 499L118 572 118 617 '+left+' 552Z',5,527,110,86,left,494,120-left,126)
 rule(left,496,119,571,paper,4)
 rule(left,553,118,618,black,3)
 // Foremast, guard wire, signal lantern and bell of the horn.
 rule(22,524,22,400,black,5)
 rule(26,525,26,401,paper,2)
 rule(left,427,101,485,black,3)
 rule(left,455,101,510,black,2)
 rule(99,484,99,562,black,3)
 rule(102,486,102,564,paper,2)
 g.drawImage(objects(),94,630,131,144,-5,344,63,72)
 rule(left+1,428,left+1,503,black,4)
 cut('M34 494L69 489 85 502 113 497 132 486 143 478 150 480 156 492 157 515 152 531 145 537 138 537 128 530 107 523 85 524 71 538 37 529Z',30,475,132,70,30,475,132,70)
 rule(45,527,49,538,black,4)
 g.restore()
 return {sheet,k,stern}
}

export function runDeck(canvas,photo,reduce){
 const c=canvas.getContext('2d'),root=canvas.parentElement,targets=[...root.querySelectorAll('.guest')]
 const scene=document.createElement('canvas'),s=scene.getContext('2d')
 const emphasis=[0,0,0]
 // A low-resolution ink silhouette is enough for the foreshortened shadows.
 const shade=document.createElement('canvas'),ink=shade.getContext('2d')
 shade.width=250;shade.height=376
 function castShadow(i,pose){
  ink.setTransform(.5,0,0,.5,125,370)
  ink.clearRect(-250,-740,500,752)
  printVisitor(ink,i,pose.lean,0,pose)
  ink.globalCompositeOperation='source-in'
  ink.fillStyle='#191421'
  ink.fillRect(-250,-740,500,752)
  ink.globalCompositeOperation='source-over'
  c.save()
  c.globalAlpha=.26
  c.transform(1,0,.29,-.055,0,-2)
  c.drawImage(shade,-250,-740,500,752)
  c.restore()
  for(const [x,y,r] of outfits[i].contacts){
   c.save();c.translate(x,y)
   c.scale(r,5)
   const soft=c.createRadialGradient(0,0,.1,0,0,1.12)
   soft.addColorStop(0,'#1c1521d9');soft.addColorStop(1,'#1c152100')
   c.fillStyle=soft
   c.fillRect(-1.15,-1.15,2.3,2.3)
   c.restore()
  }
 }
 let w,h,wide,scale,timer,f=0,stopped=false,focus=-1,ready=false
 let start,base,stature,water,ship,centres
 function size(){
  if(!ready||stopped)return
  w=root.clientWidth;h=root.clientHeight
  wide=matchMedia('(min-width:820px) and (min-aspect-ratio:1/1)').matches
  scale=Math.min(2.5,Math.max(1.55,window.devicePixelRatio||1))
  canvas.width=scene.width=Math.round(w*scale)
  canvas.height=scene.height=Math.round(h*scale)
  s.scale(scale,scale)
  water=Math.round(h*(wide?.65:.409))
  s.fillStyle='#f8eddd';s.fillRect(0,0,w,h)
  const r=wide?Math.min(w*.224,h*.39):Math.min(w*.373,h*.205)
  s.save();s.beginPath();s.arc(w*(wide?.809:.887),h*(wide?.273:.258),r,0,7);s.clip()
  const ink=document.createElement('canvas')
  ink.width=ink.height=148
  ink.getContext('2d').drawImage(photo,410,124,148,148,0,0,148,148)
  s.fillStyle=s.createPattern(ink,'repeat');s.fillRect(0,0,w,h)
  s.restore()
  mountains(s,photo,w+1,water,wide?w*.546:w*.65)
  const tile=document.createElement('canvas');tile.width=146;tile.height=36
  tile.getContext('2d').drawImage(photo,650,1096,146,36,0,0,146,36)
  s.fillStyle=s.createPattern(tile,'repeat');s.fillRect(0,water,w,h)
  const origin=wide?w*.459:w*.087,gap=((wide?.932:.981)*w-origin)/3
  centres=targets.map((_,i)=>origin+(i+.5)*gap)
  base=h-(wide?Math.max(207,Math.min(w*.152,239)):172)
  stature=Math.min(gap*2.02,base-h*(wide?.095:.465),538)
  start=wide?origin-stature*.296:-stature*.085
  const limit=wide?22:water-14
  const rise=Math.min(1.43,((base-limit)*720/stature-49)/653)
  ship=shipPrint(photo,(wide?w*.979:w)-start,stature,wide,scale,rise)
  paint()
 }
 function paint(){
  if(!w||stopped)return
  c.setTransform(1,0,0,1,0,0);c.drawImage(scene,0,0)
  c.setTransform(scale,0,0,scale,0,0)
  c.fillStyle='#fff9ea99'
  for(let i=0;i<(stature<185?9:19);i++){
   const x=(wide?w*.38:0)+(((i*97-f*(1+i%3)*1.6)%(w*.99)+w*.99)%(w*.99))
   const y=water+(wide?19:50)+(i*37.67)%Math.max(4,base-water-53)
   c.fillRect(x,y,9+i*19%29,i%2?1:1.6)
  }
  c.save()
  const pitch=f*.135,bob=reduce.matches?0:Math.round(Math.sin(pitch)*stature*.009),roll=reduce.matches?0:.47*Math.sin(pitch*.56)
  c.translate(w*.65,base+bob);c.rotate(rad(roll));c.translate(-w*.65,0)
  const {sheet,k,stern}=ship
  c.drawImage(sheet,start-(6+stern)*k,-960*k,sheet.width/scale,sheet.height/scale)
  if(wide){
   // A narrow wake follows the waterline in the wide shot.
   c.fillStyle=paper
   for(let j=0;j<20;j++){
    const x=start-85*k+j*(w-start)/21-(f*(j%3+1)*1.6)%27
    const y=k*(94+(j*47)%24)
    c.fill(new Path2D('M'+x+' '+y+'l'+(18+j%4*11)+' -1 -9 3 -32 0Z'))
   }
  }
  // Separate held beats keep balance shifts independent from the ship's roll.
  const beat=(period,offset,duration)=>{
   if(reduce.matches)return 0
   const frame=(f+offset)%period
   return frame<duration?Math.sin(Math.PI*frame/duration)**2:0
  }
  const hover=i=>!reduce.matches?emphasis[i]:0
  const tap=beat(49,4,7)+beat(49,43,6)
  const sway=beat(91,40,52),look=beat(78,57,22)
  const poses=[
   {lean:.083+.035*tap+.052*hover(0),tap:.045*tap,shift:7+3*tap,dip:-3*tap},
   {lean:-.06+.052*sway+.083*hover(1),shift:-10+17*sway,dip:5*sway},
   {lean:.017-.052*look-.039*hover(2),shift:10-7*look,dip:-3*look}
  ]
  // Two points of contact per passenger, plus the long afternoon shadow.
  for(let i=0;i<3;i++){
   c.save();c.translate(centres[i],0);c.scale(k,k)
   castShadow(i,poses[i])
   c.restore()
  }
  for(let i=0;i<3;i++){
   const pose=poses[i]
   c.save();c.translate(centres[i],0);c.scale(k,k)
   printVisitor(c,i,pose.lean,0,pose)
   c.restore()
  }
  c.restore()
 }
 targets.forEach((b,i)=>{
  b.onpointerenter=b.onfocus=()=>{focus=i}
  b.onpointerleave=b.onblur=()=>{focus=-1}
 })
 function loop(){
  clearTimeout(timer)
  if(!ready||stopped||document.hidden)return
  for(let i=0;i<3;i++)emphasis[i]=clamp(emphasis[i]+(i===focus?.34:-.25))
  paint()
  if(!reduce.matches){f++;timer=setTimeout(loop,100)}
 }
 const observer=new ResizeObserver(size)
 observer.observe(root)
 document.addEventListener('visibilitychange',loop);reduce.addEventListener('change',loop)
 crewReady(photo).then(()=>{if(!stopped){ready=true;size();loop()}})
 return {stop(){stopped=true;clearTimeout(timer);observer.disconnect();document.removeEventListener('visibilitychange',loop);reduce.removeEventListener('change',loop)}}
}
