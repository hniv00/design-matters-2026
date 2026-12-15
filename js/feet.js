import {objects,drawObject} from './print.js'

// Shared registration points on the cast contact sheet. Ankle positions and
// trouser hems differ for each walker. Keep the original printed feet intact.
export const cast=[
 {x:360,w:430,split:550,hem:548,ankles:[[424,625],[660,638]],name:'Bird',feet:'Webbed feet'},
 {x:884,w:410,split:1081,hem:478,ankles:[[945,619],[1179,636]],name:'Tanuki',feet:'Paws'},
 {x:1423,w:408,split:1607,hem:516,ankles:[[1497,606],[1720,611]],name:'Sika deer',feet:'Cloven hooves'}
]
// Common shoe registration: x = ankle centre, y = floor. The shoe check
// uses this same artwork, without the sock cutouts on the discarded pair.
export function shoe(c,n,x,y,size,angle=0,reverse=false){
 c.save()
 c.translate(x,y)
 if(angle){c.translate(76,0);c.rotate(angle);c.translate(-76,0)}
 c.scale((reverse?-1:1)*size/120,size/120)
 const ink='#201f21',stock=document.getElementById('artwork')
 const fill=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))}
 const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))}
 if(n===0){
  // Low black penny loafer, cropped below the trouser hem in the print.
  const path='M-35 -43L-1 -33 15 -38 37 -23 68 -19Q87 -17 84 -6L58 -2 17 -3 2 -9 -6 -3H-35Z'
  fill(path,ink)
  c.save();c.clip(new Path2D(path));c.drawImage(stock,509,1027,55,29,-36,-53,123,54);c.restore()
  line('M-34 -8L1 -10 28 -6 66 -6 83 -10','#0e1016',5)
  line('M12 -22L28 -29M36 -18L64 -14','#ccc0ab',2)
 }else if(n===1){
  // Printed canvas low-tops with a red stripe and stitched rubber sole.
  const body='M-39 -9L-35 -55 -13 -47 16 -49 23 -56 49 -32 72 -25Q85 -21 81 -9L57 -2 -39 -2Z'
  fill(body,'#eee4ce')
  c.save();c.clip(new Path2D(body));c.drawImage(stock,1264,674,110,56,-40,-56,123,56)
  fill('M-40 -35L-17 -31 26 -41 37 -35 -14 -18 -40 -22Z','#db3814')
  fill('M-40 -16L27 -15 85 -23 80 0H-40Z','#ffeed6')
  c.restore()
  line(body,ink,2.1);line('M-39 -6H30L78 -13',ink,2.4)
  line('M15 -44L28 -48M24 -40L36 -43M33 -35L45 -38',ink,3)
 }else{
  drawObject(c,'boot',-40,-84,121,85)
 }
 c.restore()
}
const photo=()=>document.getElementById('cast')
export const names=cast.map(a=>a.name)
export function lineUp(){
 return '<section class="lineup"><h1>Shoes off.</h1><p>Choose a visitor to enter the museum.</p>'+
 '<div class="parade">'+cast.map((a,i)=>'<button data-walker="'+i+'"><canvas aria-label="'+a.feet+'" width="'+a.w+'" height="724"></canvas><strong>'+a.name+' ↗</strong><canvas class="detail-foot" width="204" height="185" aria-hidden="true"></canvas></button>').join('')+'</div></section>'
}
export function readyLineUp(main){
 photo().decode().then(()=>main.querySelectorAll('[data-walker]').forEach((el,i)=>{
  const a=cast[i]
  el.querySelector('canvas').getContext('2d').drawImage(photo(),a.x,0,a.w,724,0,0,a.w,724)
  const detail=el.querySelector('.detail-foot').getContext('2d')
  detail.drawImage(photo(),[616,1108,1641][i],562,184,162,10,5,184,162)
 }))
}

export function shoeroom(who,tickets){
 const a=cast[who]
 return '<section class="foyer"><div class="gallery-sky"><h1>Museum</h1><i class="disc"></i></div>'+
 '<canvas class="facade" data-building="museum" aria-hidden="true"></canvas>'+
 '<div class="forecourt"></div>'+
 '<div class="walker"><canvas width="620" height="830" aria-label="'+a.name+' · '+a.feet+'"></canvas></div>'+
 '<button class="shoe-tag" data-go="visitors" aria-label="Meet all three visitors"><span>'+['Mind the parquet.','Paws welcome.','Antlers stay.'][who]+'</span><small>Visitors ↗</small></button>'+
 '<button class="left-boots" aria-label="Replay shoe check"><canvas width="270" height="186"></canvas><canvas width="270" height="186"></canvas></button></section>'+
 '<section class="ticket-tray" aria-label="Museum tickets"><div class="tray-head"><strong>Case studies</strong><small>Tap a ticket or tear the stub</small></div><div class="fan">'+tickets+'</div></section>'
}

export function shoeCheck(main,who,reduce){
 const walker=main.querySelector('.walker'),canvas=walker.querySelector('canvas')
 const c=canvas.getContext('2d'),boots=main.querySelector('.left-boots')
 const a=cast[who]
 let stopped=false,timer,phase=0
 function frame(step,off,tilt=0){
  c.resetTransform();c.clearRect(0,0,620,830)
  c.translate(310,798);c.rotate(tilt);c.translate(-a.x-a.w/2,-718)
  // Rotate each leg around its own paper hinge. The boot covers only
  // the end of the leg until it lands beside the other boot.
  for(let i=0;i<2;i++){
   const [px,py]=a.ankles[i],pivot=px+(i?-68:68)
   c.save();c.translate(pivot,a.hem);c.rotate((i?1:-1)*step);c.translate(-pivot,-a.hem)
   const start=i?a.split:a.x,end=i?a.x+a.w:a.split
   const bottom=off>i?724:py+14
   c.drawImage(photo(),start,a.hem-3,end-start,bottom-a.hem+3,start,a.hem-3,end-start,bottom-a.hem+3)
   if(off<=i){
    const floor=716-(i?0:8)
    c.fillStyle=who===0?'#f8efdc':'#232225'
    c.fillRect(px-24,py-16,46,floor-py-6)
    shoe(c,who,px,floor,151)
   }
   c.restore()
  }
  c.drawImage(photo(),a.x,0,a.w,a.hem, a.x,0,a.w,a.hem)
 }
 function play(){
  clearTimeout(timer)
  const beats=[[.27,0,-.05],[.16,0,-.03],[0,0,0],[.05,0,.02],[.13,0,.03],[-.08,0,.06],[-.14,1,.05],[0,1,.01],[.1,1,-.03],[-.08,1,-.06],[-.13,2,-.04],[.06,2,.02],[0,2,0]]
  phase=reduce?beats.length-1:0
  boots.dataset.count='0'
  function advance(){
   if(stopped)return
   const [angle,off,tilt]=beats[phase]
   frame(angle,off,tilt)
   walker.style.translate=(Math.min(phase-3,0)*5)+'% 0'
   boots.dataset.count=String(off)
   if(++phase<beats.length)timer=setTimeout(advance,86)
  }
  advance()
 }
 Promise.all([photo().decode(),objects().decode(),document.getElementById('artwork').decode()]).then(()=>{
  if(stopped)return
  boots.querySelectorAll('canvas').forEach(el=>shoe(el.getContext('2d'),who,87,182,251))
  play()
 })
 boots.onclick=play
 return {
  enter(){
   if(reduce)return
   clearTimeout(timer)
   main.classList.add('entering')
   let i=0
   function walk(){
    if(stopped||!photo().naturalWidth)return
    frame([0,.17,.34,.23,.09,.02][i],2,.035)
    if(++i<6)timer=setTimeout(walk,83)
   }
   walk()
  },
  stop(){stopped=true;clearTimeout(timer)}
 }
}
