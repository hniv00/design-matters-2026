import {quickMenu,passPrint,portrait,issuePass,directory} from './welcome.js?v=14'
import {businessCard,bindCard} from './card.js?v=15'
import {exhibition,titles,bindGallery} from './exhibition.js?v=15'
import {paper} from './paper.js'
import {tide,weatherLayer,bulletin} from './tide.js?v=14'
import {bindGuide} from './guides.js?v=10'
import {bindPostcard,postcard} from './postcard.js?v=15'
import {passport,bindPass} from './stations.js?v=16'
import {createWorld} from './explore.js?v=16'
import {buildingsIn} from './islands.js?v=14'
import {shoeCheck,shoeroom,names} from './feet.js?v=10'
import {runLanding,runDeck} from './landing.js?v=14'
import {site,studio,caseStudies as cases,places} from './content.js?v=15'

const wide=matchMedia('(min-width: 820px) and (min-aspect-ratio: 6/5)')
let world=createWorld(wide.matches)
const $=s=>document.querySelector(s), main=$('main'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
paper()
let heldForMenu=false
const closeMenu=quickMenu(open=>{
 if(page!=='landing'||!movie)return
 const control=$('#pauseMovie')
 if(open&&control.textContent==='Pause'){
  heldForMenu=movie.pause()
  control.textContent='Play'
 }else if(!open&&heldForMenu){
  heldForMenu=false
  movie.pause()
  control.textContent='Pause'
 }
})
let arriving=false,clearPass
const venues={museum:['Museum','Case studies'],studio:['Studio','CV'],talks:['Stage','Talks & workshops'],bench:['Philosophical Bench','Design approach'],post:['Post office','Contact'],info:['Festival info','Island guide']}
const guests=[
 'I’m hiring. Is Veronika the one I’m looking for?',
 'I design products too. How does she work?',
 'I have a project. Is she a good fit?'
]
const store='vh-design-islands-festival'
let state={stamps:{},who:1,visited:[],torn:[],spot:'museum',finds:{},bike:false,wasWide:wide.matches,location:[905,754]}
try{Object.assign(state,JSON.parse(localStorage.getItem(store)))}catch{}
const save=()=>{try{localStorage.setItem(store,JSON.stringify(state))}catch{}}
const collect=(arr,k)=>{if(!arr.includes(k))arr.push(k);save()}
let findOnMap,locatePrint,movie,page,timeout,skipClick=false,clearWeather,stopGuide
const button=(id,label,c='action')=>'<button class="'+c+'" data-go="'+id+'">'+label+'</button>'
const label=t=>'<small>'+t+'</small>'
const title=(t,sub)=>'<h1>'+t+'</h1>'+(sub?'<p class="lead">'+sub+'</p>':'')
const backToMap=()=>button('map','← Map','back')
const index=i=>'0'+(i+1)
const island=k=>k==='bench'?'<svg class="bench-art" viewBox="0 0 480 190" aria-hidden="true"><path fill="#082fc2" d="M0 112H480V190H0Z"/><path fill="#ffefdb" d="M0 139L273 126 415 185 0 190ZM348 122h58l-9 2h-50Z"/><g transform="translate(104 87) skewY(-5)" fill="#15151c"><path d="M4 3H152L150 15H6ZM5 19H151L150 31H6ZM0 37H156V48H0ZM8 44H19L15 79H4ZM140 44H150L154 79H144Z"/><path stroke="#15151c" stroke-width="6" d="M11 3L13 43M143 3L141 43"/></g></svg>':'<canvas data-building="'+k+'" class="photo"></canvas>'
function ferry(){
 return '<section class="boarding"><canvas class="viewfinder" aria-hidden="true"></canvas>'+
 '<div class="bill"><p>Welcome to <b>Design Islands</b>. This is <b>Veronika Hniličková’s</b> portfolio. She’s a Senior Product Designer at Ciklum.</p><h1>Who’s <br>arriving <br>today?</h1></div>'+
 '<h2 class="pick" id="pick">Choose your character</h2>'+
 '<div class="guests" role="group" aria-labelledby="pick">'+names.map((n,i)=>'<button data-go="pick'+i+'" class="guest"><span><strong>'+n+'</strong><em>'+guests[i]+'</em></span></button>').join('')+'</div></section>'
}
function landing(){
 return '<canvas class="arrival-film" width="1200" height="1720" aria-label="'+names[state.who]+' rides the ferry and jumps onto the museum pier"></canvas><div class="transport"><input id="frames" type="range" min="0" max="52" aria-label="Arrival frame" value="0"><div class="options"><button class="text" id="pauseMovie">Pause</button>'+button('map','Skip to map','text')+'</div></div>'
}
function pass(){
 return `<div class="passport-page">
  <div class="pass-front">
   <h1>Your festival pass</h1>
   <div class="booklet">
    ${passPrint(names[state.who],state.who)}
    <div class="pass-links">${button('ferry','Change character','swap')}${button('landing','Replay arrival','swap')}</div>
   </div>
   <p>Your pass includes four museum tickets, one for each exhibition. Tap a ticket in the museum to open one of Veronika’s case studies.</p>
   <div class="choices">
    ${button('museum','See case studies ↗','primary-stop')}
    ${button('map','Explore the islands ↗<small>See how Veronika works, what she teaches and where she speaks.</small>','island-link')}
    ${button('info','How the festival works ↗','island-link')}
   </div>
  </div>
  <div class="pass-pages">${passport(state)}</div>
 </div>`
}
function mapView(){return world.worldHTML({state,venues})}
function tickets(){
return cases.map((c,i)=>'<button class="ticket '+(state.torn.includes(i)?'used':'')+'" data-ticket="'+i+'"><span>'+label('№ '+index(i)+' / '+c.year)+'<strong>'+titles[i]+'</strong><i>ADMIT ONE</i></span><b>'+(state.torn.includes(i)?'View ↗':'Open ↗')+'</b></button>').join('')
}
function museum(){return shoeroom(state.who,tickets())}
function heading(k,t){return backToMap()+'<div class="venue">'+island(k)+'</div>'+title(t)}


const list=items=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
function studioView(){
return heading('studio','Veronika’s CV')+'<p class="lead">'+studio.intro+'</p>'+
businessCard()+'<section class="paper"><h2>On her desk</h2>'+list(studio.desk.items.map(i=>i.text))+'</section><h2>Experience</h2>'+
studio.line.roles.map(r=>'<details><summary>'+r.role+'<small>'+r.where+' · '+r.when+'</small></summary><p>'+r.line+'</p>'+(r.points?list(r.points):'')+'</details>').join('')+
'<h2>Education</h2>'+studio.wall.items.map(i=>'<h3>'+i.text+'</h3>'+label(i.when)+'<p>'+i.where+'</p>').join('')+button('talks','Talks & workshops ↗','link')+button('post','Get in touch →')
}
function bench(){
return heading('bench','Design approach')+'<p class="lead">There’s no usability test at the end of this.</p><button id="tea" class="back">Pour some tea ↗</button><div id="pause" role="status"></div>'+
[['What would change the team’s mind?','On AdIntelligence, Veronika and the team took the assumptions behind the product back to the people using it. She wanted to know where a quick answer mattered more than another filter.'],['Who has to make this work?','In Nordic banking, she followed mortgage applications beyond the calculator. One question shaped the status flow. What happens after a customer hits submit?'],['Can everyone see the same thing?','In justice services, a shared map helped teams see where a case changed hands. That gave the team something concrete to disagree about.'],['Who’s missing from the room?','Mingly started with a question about who gets left out of online dating. Accessibility shaped the research and the components.']].map(([h,p],i)=>'<h2>'+h+'</h2><p>'+p+'</p>'+button('case'+i,titles[i]+' ↗','back')).join('')+button('talks','Talks & workshops →')
}
function post(){
return heading('post','Contact')+businessCard()+
postcard()+'<h2>Know someone?</h2><a class="back" href="mailto:?subject=I%20found%20someone%20you%20should%20know&body='+encodeURIComponent('I found someone you should know.\n\n'+site.name+' · '+site.tagline+'\n'+(location.protocol==='https:'?location.href.split('#')[0]:site.linkedin)+'\n'+site.email)+'">Introduce Veronika by email ↗</a>'
}
const views={ferry,landing,map:mapView,pass,museum,studio:studioView,bench,post,
 talks:()=>heading('talks','Talks & workshops')+places.find(p=>p.id==='talks').body.replace(/<p>.*?<\/p>/,'<p>Veronika speaks about AI and accessibility, hosts design evenings and runs workshops.</p>')+button('post','Invite Veronika →'),
 info:()=>backToMap()+title('Festival info')+'<div class="kiosk">'+island('info')+bulletin+'</div>'+
 '<p class="guide-start">Each island shows a different part of Veronika’s work.</p>'+
 '<p>Drag the map to look around. Tap land to walk or water to take a boat. Tap a building to go in, or choose a place below.</p>'+
 directory
}
function dock(){
 state.spot='museum'
 state.location=[905,754]
 state.wasWide=wide.matches
 state.bike=false
 state.phoneScale=2
 state.wideScale=0
 save()
}
function go(id){
 if(page==='landing'&&id!=='landing'){location.replace('#'+id);return}
 if(id===page)render();else location.hash=id
}
function render(){
 closeMenu();clearPass?.();clearPass=null
 const landed=arriving;arriving=false
 movie?.stop();movie=null

 clearTimeout(timeout)
 stopGuide?.();stopGuide=null
 clearWeather?.()
 let id=location.hash.slice(1)
 if(id==='visitors')id='museum'
 if(id==='work')id='museum'
 const isCase=/^case[0-3]$/.test(id)
 page=Object.hasOwn(views,id)||isCase?id:'ferry'
 const stop=isCase?'museum':page
 if(Object.hasOwn(venues,stop)){state.spot=stop;state.location=world.doors[stop];state.wasWide=wide.matches;collect(state.visited,stop)}
 if(isCase)collect(state.torn,Number(id.at(-1)))
 main.className=page;document.title=(isCase?titles[+id.at(-1)]:({landing:'The pier',ferry:'Design Islands Festival · Product design portfolio',pass:'Festival pass',map:'Island map',work:'Case studies'}[page]||venues[page]?.[0]))+' · Veronika Hniličková'
 const content=isCase?exhibition(+id.at(-1)):views[page]()
 main.innerHTML=content.replace(/assets\/(?:collage|projects)\/[\w.-]+/g,p=>window.festivalFiles?.[p]||p)
 if(['studio','post','talks','bench' ,'info'].includes(page)){
  const aside=document.createElement('div'),detail=document.createElement('div')
  aside.className='intro';detail.className='detail'
  const split=main.querySelector(page==='info'?'.guide-start':'.venue + h1 + *')
  if(split){
   while(main.firstChild!==split)aside.append(main.firstChild)
   while(main.firstChild)detail.append(main.firstChild)
   main.append(aside,detail);main.classList.add('spread')
  }
 }
 if(page==='studio'||page==='post')bindCard(main)
 if(page==='post')bindPostcard(main.querySelector('form'))
 if(isCase){bindGallery(main);stopGuide=bindGuide(main,cases[+id.at(-1)])}
 document.querySelectorAll('[data-go]').forEach(b=>b.setAttribute('aria-current',b.dataset.go===(isCase?'museum':page)?'page':'false'))
 main.focus({preventScroll:true});window.scrollTo(0,0)
 if(page==='map'){
  movie=world.startWorld({main,state,save,go,reduce,findOnMap})
  findOnMap=null
  if(landed)clearPass=issuePass(names[state.who],state.who,reduce.matches)
  if(!landed&&!reduce.matches&&!state.visited.includes('museum')&&!main.querySelector('.hinted')){
   main.querySelector('.museum-door + .caption span')?.animate([
    {transform:'translateY(0)'},{transform:'translateY(-8px)',color:'#062bb8'},{transform:'translateY(0)'}
   ],{duration:540,iterations:2,easing:'steps(6)'})
  }
 }
 if(page==='pass'){
  portrait(state.who);bindPass(main,state,save)
  const item=locatePrint&&main.querySelector('[data-print="'+locatePrint+'"]')
  locatePrint=null
  if(item){
   item.click()
   item.focus({preventScroll:true})
   item.scrollIntoView({block:'center'})
  }
 }
 if(page!=='map')buildingsIn(main)
 if(page==='museum')movie=shoeCheck(main,state.who,reduce.matches)
 if(page==='ferry')movie=runDeck($('.viewfinder'),reduce)
 clearWeather=weatherLayer(main)
 if(page==='landing'){
  dock()
  const canvas=$('.arrival-film'),strip=$('#frames')
  movie=runLanding(canvas,state.who,()=>{if(canvas.isConnected){arriving=true;go('map')}},f=>{strip.value=f;strip.style.setProperty('--progress',f/52*100+'%')})
  strip.oninput=()=>{movie.seek(+strip.value);$('#pauseMovie').textContent='Play'}
  return
 }
 if(!reduce.matches&&page!=='map'&&page!=='pass')main.animate([{opacity:.68,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:215,easing:'steps(5,end)'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.id==='pauseMovie'){b.textContent=movie.pause()?'Play':'Pause';return}

 if(b.dataset.seek){findOnMap=b.dataset.seek;return go('map')}
 if(b.dataset.ticket){
 if(skipClick){skipClick=false;return}
 clearTimeout(timeout);const i=+b.dataset.ticket
 if(reduce.matches)return go('case'+i)
 movie.enter()
 b.classList.add('rip');timeout=setTimeout(()=>go('case'+i),585);return
 }
 if(b.dataset.locate)locatePrint=b.dataset.locate
 const id=b.dataset.go
 if(/^pick[012]$/.test(id)){
  state.who=+id.at(-1)
  arriving=reduce.matches
  if(arriving)dock()
  return go(arriving?'map':'landing')
 }
 if(id)return go(id)
 if(b.id==='tea'){
  b.hidden=true
  $('#pause').innerHTML='<div class="teatime"><svg width="66" height="70" viewBox="0 0 66 70" aria-hidden="true"><g fill="none" stroke="#151312" stroke-width="3"><path class="steam" d="M23 23q-9 -6 -2 -17M34 22Q43 16 34 3M43 24l4 -12"/><path d="M9 34Q30 26 55 34L49 61 19 63Z"/><path stroke="#103acb" stroke-width="5" d="M13 41l39 -1M15 49H50M18 57l30 -2"/></g></svg><p>Nothing productive happens here.</p></div>'
  return
 }
})
// Pull the perforation to the right, or use a regular tap or keyboard press.
main.addEventListener('pointerdown', e=>{
 const stub=e.target.closest('.ticket:not(.used) b')
 if(!stub||reduce.matches||!e.isPrimary||e.button!==0)return
 const ticket=stub.parentNode,origin=e.clientX
 let dx=0
 stub.setPointerCapture(e.pointerId)
 stub.onpointermove=ev=>{
  dx=Math.max(0,Math.min(86,ev.clientX-origin))
  stub.style.transform='translateX('+dx*.52+'px) rotate('+dx*.3+'deg)'
 }
 stub.onlostpointercapture=()=>{stub.onpointermove=null;stub.style.transform=''}
 stub.onpointerup=()=>{
  if(dx<28)return
  ticket.click()
  skipClick=true
  setTimeout(()=>skipClick=false,120)
 }
})
wide.addEventListener('change',()=>{
 world=createWorld(wide.matches)
 if(page==='map')render()
})
tide()
addEventListener('hashchange',render)
render()
