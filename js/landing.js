import {loadPlate} from './print.js?v=10'
import {cast,wardrobe} from './feet.js?v=10'
import {stock,redInk,blueInk,mountains} from './paper.js'

const crew=()=>document.getElementById('cast')
export const crewReady=()=>Promise.all([crew().decode(),wardrobe().decode()])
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
export function runLanding(canvas,n,onEnd,display){
 const c=canvas.getContext('2d')
 const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const stroke=(d,color,width=2)=>{c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(d))}
 const disc=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()}
 function flag(x,y,size,f){
  rect(x-2,y,4,size,black)
  let flap=[0,-5,-9,-3,3,6,2][f%7]
  fill('M'+x+' '+y+'l-34 '+(4+flap)+' -42 '+(16-flap*1.35)+' 45 '+(3+flap)+' 31 '+(6-flap)+'Z',red)
 }
 let left=0,span=600,edge=600,sun,sea
 function horizon(f){
  rect(left-1,0,span+2,860,paper)
  if(!sun){sun=c.createPattern(stock(redInk),'repeat');sea=c.createPattern(stock(blueInk),'repeat')}
  c.save();c.beginPath();c.arc(457,193,Math.min(270,span*.29),0,7);c.clip()
  rect(left-1,0,span+2,390,sun);c.restore()
  mountains(c,edge+3,355,Math.min(span*1.1,1290))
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
   rect(x,604,8,133,'#756859')
   stroke('M'+(x-12)+' 741h48m-26 8h29',paper,3)
  }
  stroke('M420 707l146 -88M511 715l95 -62',black,14)
  flag(574,span>900?274:310,span>900?332:296,f)
  rect(568,510,12,95,black)
  fill('M389 603L619 580 618 650 389 645Z',black)
  fill('M389 603L449 574 620 576 610 608 390 616Z',c.createPattern(stock('#cabca7'),'repeat'))
  stroke('M392 605L609 598M390 624L616 618','#ada798',3)
  for(let i=0;i<6;i++)stroke('M'+(392+44*i)+' 605l39 -30',black,1.4)
  rect(554,558,15,37,black);rect(546,557,31,9,black)
 }
 // Register the deck at the passenger’s feet. The plate rolls as a single print.
 const vessel=loadPlate('ferry-print')
 function ferry(f,x,y,roll){
  const width=Math.min(1000,Math.max(690,span*.61)),height=width/3
  const deck=height*.74
  c.save();c.translate(x,y);c.rotate(rad(roll))
  c.drawImage(vessel,-width,-deck,width,height)
  for(let i=0;i<width/31;i++){
   const wx=-52-i*31-((f*8+i*3)%26),wy=height*.235+i%4*3
   fill('M'+wx+' '+wy+'l-20 -3 -44 5 31 1Z',i%3?paper:'#9abbf0')
  }
  c.restore()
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
 Promise.all([crewReady(),vessel.decode()]).then(()=>{
  ready=true
  if(stopped)return
  if(paused)expose(Math.max(0,frame-1))
  else advance()
 },()=>{if(!stopped)onEnd()})
 return {
  seek(f){paused=true;clearTimeout(timer);frame=f+1;if(ready&&!stopped)expose(f)},
  pause(){paused=!paused;if(!paused&&frame>52)frame=0;resume();return paused},
  stop(){stopped=true;clearTimeout(timer);watch.disconnect();document.removeEventListener('visibilitychange',resume)}
 }
}

// The boarding shot is a close-up of the same photograph used in the film.
// Extend only the empty stretch of railing so all three visitors fit on deck.
function deckPrint(w,base,water,wide,scale,vessel){
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d')
 const bow=w*(wide?.986:1.04),cabin=w*(wide?.466:.191)
 const fullHeight=wide?Math.min(base/1590,.41):Math.min((base-water+18)/532,.32)
 const unit=Math.max(.16,Math.min(fullHeight,wide?.41:w/1000))
 const join=1438,tip=2038,srcW=vessel.naturalWidth,srcH=vessel.naturalHeight
 const sx=wide?Math.min(unit,cabin/1480):Math.max(w/1110,unit)
 const height=srcH*unit
 const top=-535*unit
 const end=bow-(srcW-tip)*unit
 sheet.width=Math.ceil(w*scale);sheet.height=Math.ceil(height*scale)
 g.scale(scale,scale)
 g.drawImage(vessel,0,0,join,srcH,cabin-join*sx,0,join*sx+1,height)
 // Stretch the straight railing once. The rising bow must stay at the tip.
 g.drawImage(vessel,join,0,tip-join,srcH,cabin,0,end-cabin+1,height)
 g.drawImage(vessel,tip,0,srcW-tip,srcH,end,0,bow-end,height)
 return {sheet,top,bottom:height+top}
}

export function runDeck(canvas,reduce){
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
 const vessel=loadPlate('ferry-print')
 let base,stature,water,ship,centres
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
  s.fillStyle=s.createPattern(stock(redInk),'repeat');s.fillRect(0,0,w,h)
  s.restore()
  mountains(s,w+1,water,wide?w*.546:w*.65)
  s.fillStyle=s.createPattern(stock(blueInk),'repeat');s.fillRect(0,water,w,h)
  const origin=wide?w*.459:w*.087,gap=((wide?.932:.981)*w-origin)/3
  centres=targets.map((_,i)=>origin+(i+.5)*gap)
  // Reserve room for the captions, the depth of the hull and the waterline.
  const captions=targets[0].querySelector('span').offsetHeight
  const bottom=parseFloat(getComputedStyle(targets[0].parentNode).bottom)||0
  const clearance=captions+bottom+Math.min(74,w*.19)
  base=h-(wide?Math.max(198,Math.min(w*.152,239)):Math.max(h<560?161:h<660?172:202,clearance))
  stature=Math.min(gap*2.02,base-h*(wide?.095:.465),538)
  ship=deckPrint(w,base,water,wide,scale,vessel)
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
  const k=stature/720
  c.drawImage(ship.sheet,0,ship.top,ship.sheet.width/scale,ship.sheet.height/scale)
  c.fillStyle=paper
  for(let j=0;j<20;j++){
   const x=(j+1)*w/21-(f*(j%3+1)*1.6)%27
   const y=ship.bottom-8+(j*47)%6
   c.fill(new Path2D('M'+x+' '+y+'l'+(14+j%4*11)+' -1 -9 3 -32 0Z'))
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
 Promise.all([crewReady(),vessel.decode()]).then(()=>{if(!stopped){ready=true;size();loop()}})
 return {stop(){stopped=true;clearTimeout(timer);observer.disconnect();document.removeEventListener('visibilitychange',loop);reduce.removeEventListener('change',loop)}}
}
