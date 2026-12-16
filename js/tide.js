import {sky,startSky,drawSky} from './sky.js?v=10'

const motion=matchMedia('(prefers-reduced-motion: reduce)')
let repaint=()=>{}
function report(){
 document.documentElement.dataset.phase=sky.phase
 document.querySelectorAll('[data-forecast]').forEach(label=>{
  const kind=sky.available||sky.forced?sky.kind:'unknown'
  label.querySelector('span').textContent=kind==='unknown'?'Weather unavailable':sky.label.split(' · ')[0]
  label.querySelector('svg').innerHTML=icons[kind]
 })
 repaint()
}
export function tide(){startSky(report)}
const cloud='<path d="M7 23a6 6 0 0 1-1-12 8.5 8.5 0 0 1 16-1 6.5 6.5 0 1 1 2 13Z"/>'
const icons={
 clear:'<circle cx="16" cy="16" r="7" fill="#ff4925" stroke="none"/><path d="M16 1v4m0 22v4M1 16h4m22 0h4M5 5l3 3m16 16 3 3M5 27l3-3M24 8l3-3"/>',
 cloudy:cloud,rain:cloud+'<path d="m9 26-2 4m9-4-2 4m9-4-2 4"/>',
 snow:'<path d="M16 1v30M3 9l26 14M3 23 29 9M12 5l4 4 4-4M12 27l4-4 4 4M4 14l5-2-1-6m16 20-1-6 5-2M4 18l5 2-1 6m16-20-1 6 5 2"/>',
 fog:'<path d="M3 9h20M8 16h21M3 23h21"/>',unknown:'<path d="M6 16h20"/>'
}
// Keep the source credit adjacent to the forecast without making it a destination.
export const bulletin=`<div class="weather" data-forecast>
 <svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"></svg>
 <span></span>
 <details><summary aria-label="About the weather">ⓘ</summary>
 <div>Island weather comes from <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</div>
 </details>
</div>`

export function weatherLayer(main){
 const map=main.querySelector('.ocean')
 const scene=map||main.querySelector('.viewfinder,.arrival-film')
 if(!scene){report();return ()=>{}}
 const veil=document.createElement('canvas'),c=veil.getContext('2d')
 veil.className='air';veil.setAttribute('aria-hidden','true')
 if(map)map.append(veil)
 else scene.after(veil)
 let timer,lights=[],dirty=true,raf
 const chart=main.querySelector('.chart')
 const buildings=Array.from(main.querySelectorAll('.local-photo,.find.lighthouse,.rider'))
 function position(){dirty=true}
 function paint(){
  clearTimeout(timer)
  if(document.hidden)return
  const w=veil.width,h=veil.height
  c.clearRect(0,0,w,h)
  if(dirty){
   const b=veil.getBoundingClientRect()
   lights=map?buildings.map(el=>{
    const rect=el.getBoundingClientRect()
    return {x:rect.left-b.left+rect.width*.5,y:rect.top-b.top+rect.height*.56,r:Math.max(rect.width*.83,62)}
   }):[{x:w*.72,y:h*.59,r:w*.5}]
   dirty=false
  }
  c.save()
  c.globalAlpha=map?.54:.41
  drawSky(c,w,h,.075,lights,motion.matches)
  c.restore()
  if(!motion.matches&&['rain','snow'].includes(sky.kind))timer=setTimeout(paint,85)
 }
 function update(){
  dirty=true
  if(sky.phase==='night'&&!raf)raf=requestAnimationFrame(()=>{raf=null;paint()})
 }
 function resize(){
  veil.width=scene.clientWidth;veil.height=scene.clientHeight
  dirty=true;paint()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(scene)
 chart?.addEventListener('project',update)
 motion.addEventListener('change',paint)
 document.addEventListener('visibilitychange',paint)
 repaint=()=>{position();paint()}
 resize();report()
 return ()=>{
  repaint=()=>{}
  clearTimeout(timer);cancelAnimationFrame(raf);observer.disconnect()
  motion.removeEventListener('change',paint)
  document.removeEventListener('visibilitychange',paint)
  chart?.removeEventListener('project',update)
  veil.remove()
 }
}
