import {createWorld} from './explore.js'
import {buildingsIn} from './islands.js'
import {shoeCheck,shoeroom,lineUp,readyLineUp,names} from './feet.js'
import {printIcons} from './print.js'
const wide=matchMedia('(min-width: 820px) and (min-aspect-ratio: 6/5)')
let world=createWorld(wide.matches)
import {runLanding,runDeck} from './landing.js'
import {site,studio,caseStudies as cases,places} from './content.js'
import {caseDetails} from './cases.js'

const $=s=>document.querySelector(s), main=$('main'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
// Use a direct URL. Multi-megabyte data URLs exceed CSS custom property limits.
const sheet=$('#artwork')
$('#paper-stock').textContent='.cut,.water{background-image:url("'+sheet.src+'")}'
// Mirror measured swatches so ink stays on the printed parts at any size.
sheet.decode().then(()=>{
 for(const [name,x,y,w,h] of [['vermilion',414,140,151,151],['stone',1259,663,96,63],['sea-ink',649,1096,75,36]]){
  const tile=document.createElement('canvas')
  tile.width=w*2;tile.height=h*2
  const c=tile.getContext('2d')
  c.drawImage(sheet,x,y,w,h,0,0,w,h)
  c.scale(-1,1);c.drawImage(tile,0,0,w,h,-2*w,0,w,h)
  c.scale(-1,-1);c.drawImage(tile,0,0,2*w,h,0,-2*h,2*w,h)
  document.documentElement.style.setProperty('--'+name,'url('+tile.toDataURL()+')')
 }
})
const venues={museum:['Museum','Case studies'],studio:['Studio','CV'],talks:['Stage','Talks & workshops'],bench:['The bench','Approach'],post:['Post office','Contact'],info:['Festival info','Visitor guide']}
const guests=[
 'Two minutes. Twelve tabs. I need a shortlist.',
 'I came for the work. I stayed for the kerning.',
 'Can she help us define “just a small change”?'
]
const titles=['AdIntelligence','Nordic bank','eGov justice','Mingly']
const store='vh-design-islands-festival'
let state={who:1,visited:[],torn:[],clues:[],spot:'museum',finds:{},bike:false,wasWide:wide.matches,location:[905,754]}
try{Object.assign(state,JSON.parse(localStorage.getItem(store)))}catch{}
const save=()=>{try{localStorage.setItem(store,JSON.stringify(state))}catch{}}
const collect=(arr,k)=>{if(!arr.includes(k))arr.push(k);save()}
let movie,page,timeout,voice,draft='',skipClick=false
const button=(id,label,c='action')=>'<button class="'+c+'" data-go="'+id+'">'+label+'</button>'
const label=t=>'<small>'+t+'</small>'
const title=(t,sub)=>'<h1>'+t+'</h1>'+(sub?'<p class="lead">'+sub+'</p>':'')
const backToMap=()=>button('map','← Map','back')
const index=i=>'0'+(i+1)
const clues=[
['A festival within a festival','Veronika organised MULTIFEST, a student film festival for more than 200 people. She also made its graphics and visual identity.'],
['A very long first date','Mingly was Veronika’s master’s thesis. The project took her from research to a prototype for an accessible dating and community app.'],
['Out of office','Veronika spent a semester studying communication design at the University of Algarve in Portugal.']]
const clue=i=>'<details data-clue="'+i+'" '+(state.clues.includes(i)?'open':'')+'><summary>✳ &nbsp; '+clues[i][0]+'</summary><p>'+clues[i][1]+'</p><small>Stamped in your pass</small></details>'
// The art is a single local print. Each window uses the print's native coordinate system.

function crop(x,y,w,h){
 return 'background-size:'+184800/w+'% '+123000/h+'%;background-position:'+100*x/(1848-w)+'% '+100*y/(1230-h)+'%;aspect-ratio:'+w+'/'+h
}
const cut=(box,cls='')=>'<span aria-hidden="true" class="cut '+cls+'" style="'+crop(...box)+'"></span>'
const buildings={studio:[636,162,280,134],talks:[938,158,287,168],museum:[666,438,514,192],info:[934,799,289,166],post:[635,851,269,131],bench:[225,445,389,80]}
const island=k=>k==='bench'?cut(buildings[k],'photo bench-photo'):'<canvas data-building="'+k+'" class="photo"></canvas>'
function ferry(){
 return '<section class="boarding"><canvas class="viewfinder" aria-hidden="true"></canvas>'+
 '<div class="bill"><p>Welcome to <b>Design Islands</b>, <b>Veronika Hniličková’s</b> portfolio. She’s a Senior Product Designer and Experience Lead at Ciklum.</p><h1>Who’s<br>arriving<br>today?</h1></div>'+
 '<h2 class="pick" id="pick">Choose your character</h2>'+
 '<div class="guests" role="group" aria-labelledby="pick">'+names.map((n,i)=>'<button data-go="pick'+i+'" class="guest"><span><strong>'+n+'</strong><em>'+guests[i]+'</em></span></button>').join('')+'</div></section>'
}
function landing(){
 return '<canvas width="1200" height="1720" aria-label="'+names[state.who]+' rides the ferry and jumps onto the museum pier"></canvas><div class="transport"><input id="frames" type="range" min="0" max="52" aria-label="Arrival frame" value="0"><div class="options"><button class="text" id="pauseMovie">Pause</button>'+button('pass','Skip arrival','text')+'</div></div>'
}
function pass(){
 const total=state.visited.length,who=names[state.who]
 const stamps=Object.entries(venues).map(([id,[place,subject]])=>{
  const seen=state.visited.includes(id)
  return '<button data-go="'+id+'" class="stamp'+(seen?' visited':'')+'" aria-label="'+place+' · '+subject+(seen?' · visited':'')+'">'+
   '<strong>'+place+'</strong><span>'+subject+'</span></button>'
 }).join('')
 return '<div class="pass-layout"><div class="guide"><h1>Your festival pass</h1>'+
 '<p>Open the map and tap a place to visit. Start at the <b>Museum</b> to see Veronika’s case studies, or head to the <b>Studio</b> for her CV.</p>'+
 button('map',total?'Back to the map':'Open the map')+
 '<p class="hint">Your pass collects stamps as you go. Every stop is open from the start.</p></div>'+
 '<section class="booklet" aria-label="Your stamps"><div class="holder"><div><h2>'+who+'</h2>'+button('ferry','Change character','swap')+'</div>'+
 '<div class="idphoto"><canvas width="288" height="288" aria-hidden="true"></canvas></div></div>'+
 '<div class="stamps">'+stamps+'</div><div class="pass-links">'+
 '<span>'+total+' of 6 places visited</span>'+button('landing','Replay arrival','swap')+'</div></section></div>'+
 world.souvenirBook(state)+state.clues.map(clue).join('')
}
function passPicture(){
 const canvas=$('.idphoto canvas'),image=$('#cast')
 const bounds=[[457,34,217],[974,44,236],[1486,0,263]][state.who]
 image.decode().then(()=>{
  const [x,y,size]=bounds
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,x,y,size,size,0,0,288,288)
 })
}
function mapView(){return world.worldHTML({state,venues})}
function tickets(){
return cases.map((c,i)=>'<button class="ticket '+(state.torn.includes(i)?'used':'')+'" data-ticket="'+i+'"><span>'+label('№ '+index(i)+' / '+c.year)+'<strong>'+titles[i]+'</strong><i>ADMIT ONE</i></span><b>'+(state.torn.includes(i)?'View ↗':'Open ↗')+'</b></button>').join('')
}
function museum(){return shoeroom(state.who,tickets())}
function heading(k,t){return backToMap()+'<div class="venue">'+island(k)+'</div>'+title(t)}


const list=items=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
const figure=(src,alt,caption='')=>'<figure><img loading="lazy" src="'+src+'" alt="'+alt.replaceAll('"','&quot;')+'">'+(caption?'<figcaption>'+caption+'</figcaption>':'')+'</figure>'
function block(b){
 if(b.type==='cards')return b.cards.map(c=>'<h3>'+c.title+'</h3><p>'+c.html+'</p>').join('')
 if(b.type==='pull')return '<blockquote>'+b.html+'</blockquote>'
 if(b.type==='list')return list(b.items)
 return '<h3>'+b.title+'</h3>'+b.paras.map(p=>'<p>'+p+'</p>').join('')+(b.image?figure(b.image.src,b.image.alt):'')
}
function exhibit(i){
 const c=cases[i],d=caseDetails[c.id],next=(i+1)%4
 return button('museum','← Museum','back')+title(titles[i],d.headline)+label(c.year+' · '+c.role)+figure(c.image,c.imageAlt,d.heroCaption)+
 ('speechSynthesis' in window?'<button class="back" id="listen">▷ Listen to overview</button>':'')+
 '<article><p>'+d.intro+'</p><details><summary>Project details</summary>'+d.facts.map(([l,t])=>'<p><b>'+l+'</b><br>'+t+'</p>').join('')+'</details>'+
 d.parts.map(part=>'<h2>'+part.title+'</h2>'+part.blocks.map(block).join('')).join('')+
 '<h2>What she learned</h2><p>'+d.learned+'</p></article>'+button('case'+next,'Next · '+titles[next]+' →')+button('museum','All case studies','back')
}
function studioView(){
return heading('studio','Veronika’s CV')+'<p class="lead">'+studio.intro+'</p>'+
'<section class="paper"><h2>On her desk</h2>'+list(studio.desk.items.map(i=>i.text))+'</section><h2>Experience</h2>'+
studio.line.roles.map(r=>'<details><summary>'+r.role+'<small>'+r.where+' · '+r.when+'</small></summary><p>'+r.line+'</p>'+(r.points?list(r.points):'')+'</details>').join('')+
'<h2>Education</h2>'+studio.wall.items.map(i=>'<h3>'+i.text+'</h3>'+label(i.when)+'<p>'+i.where+'</p>').join('')+clue(2)+button('talks','Talks & workshops ↗','link')+button('post','Get in touch →')
}
function bench(){
return heading('bench','Her approach')+'<p class="lead">There’s no usability test at the end of this.</p><button id="tea" class="back">Pour some tea ↗</button><div id="pause" role="status"></div>'+
[['What would change the team’s mind?','On AdIntelligence, Veronika and the team took the assumptions behind the product back to the people using it. She wanted to know where a quick answer mattered more than another filter.'],['Who has to make this work?','In Nordic banking, she followed mortgage applications beyond the calculator. One question shaped the status flow. What happens after a customer hits submit?'],['Can everyone see the same thing?','In justice services, a shared map helped teams see where a case changed hands. That gave the team something concrete to disagree about.'],['Who’s missing from the room?','Mingly started with a question about who gets left out of online dating. Accessibility shaped the research and the components.']].map(([h,p],i)=>'<h2>'+h+'</h2><p>'+p+'</p>'+button('case'+i,titles[i]+' ↗','back')).join('')+button('talks','Talks & workshops →')
}
function post(){
return heading('post','Contact')+'<section class="paper card"><h2>'+site.name+'</h2><p>'+site.tagline+'</p><a href="mailto:'+site.email+'">'+site.email+'</a><br><a href="'+site.linkedin+'" target="_blank" rel="noopener">LinkedIn ↗</a></section>'+
'<form><label for="message">A quick note</label><textarea id="message" rows="4" placeholder="Hi Veronika…" required></textarea><button class="action">Open email draft ↗</button></form><h2>Know someone?</h2><a class="back" href="mailto:?subject=I%20found%20someone%20you%20should%20know&body='+encodeURIComponent('I found someone you should know.\n\n'+site.name+' · '+site.tagline+'\n'+(location.protocol==='https:'?location.href.split('#')[0]:site.linkedin)+'\n'+site.email)+'">Introduce Veronika by email ↗</a>'
}
const views={ferry,landing,visitors:lineUp,map:mapView,pass,museum,studio:studioView,bench,post,
 talks:()=>heading('talks','Talks & workshops')+places.find(p=>p.id==='talks').body.replace(/<p>.*?<\/p>/,'<p>Veronika speaks about AI and accessibility, hosts design evenings and runs workshops.</p>')+clue(0)+button('post','Invite Veronika →'),
 info:()=>backToMap()+title('Festival info')+'<div class="kiosk">'+island('info')+'<button id="bell" aria-label="Ring the desk bell"></button></div><div role="status" id="notice"></div>'+'<p class="lead">Welcome to Veronika Hniličková’s portfolio. She’s a Senior Product Designer and Experience Lead at Ciklum.</p><p>Tap a place to visit or use the shortcuts above. Drag the map to look around. Tap land to walk or water to row. Your pass collects stamps as you go.</p>'+Object.keys(venues).slice(0,5).map((k,i)=>button(k,venues[k].join(' · ')+' ↗','link')).join('')+button('ferry','Return to ferry','back')}
function go(id){
 if(page==='landing'&&id==='pass'){location.replace('#pass');return}
 if(id===page)render();else location.hash=id
}
function render(){
 movie?.stop();movie=null

 clearTimeout(timeout)
 if(voice)window.speechSynthesis?.cancel()
 let id=location.hash.slice(1)
 if(id==='work')id='museum'
 const isCase=/^case[0-3]$/.test(id)
 page=Object.hasOwn(views,id)||isCase?id:'ferry'
 const stop=isCase?'museum':page
 if(Object.hasOwn(venues,stop)){state.spot=stop;state.location=world.doors[stop];state.wasWide=wide.matches;collect(state.visited,stop)}
 if(isCase)collect(state.torn,Number(id.at(-1)))
 main.className=page;document.title=(isCase?titles[+id.at(-1)]:({landing:'The pier',ferry:'Design Islands Festival · Product design portfolio',pass:'Festival pass',map:'Island map',visitors:'Shoes off',work:'Case studies'}[page]||venues[page]?.[0]))+' · Veronika Hniličková'
 const content=isCase?exhibit(+id.at(-1)):views[page]()
 main.innerHTML=content.replace(/assets\/(?:collage|projects)\/[\w.-]+/g,p=>window.festivalFiles?.[p]||p)
 if(['studio','post','talks','bench' ,'info'].includes(page)||isCase){
  const aside=document.createElement('div'),detail=document.createElement('div')
  aside.className='intro';detail.className='detail'
  const split=main.querySelector(isCase?'article':page==='info'?'#notice':'.venue + h1 + *')
  if(split){
   while(main.firstChild!==split)aside.append(main.firstChild)
   while(main.firstChild)detail.append(main.firstChild)
   main.append(aside,detail);main.classList.add('spread')
  }
 }
 if($('#message'))$('#message').value=draft
 document.querySelectorAll('[data-go]').forEach(b=>b.setAttribute('aria-current',b.dataset.go===(isCase?'museum':page)?'page':'false'))
 main.focus({preventScroll:true});window.scrollTo(0,0)
 if(page==='map')movie=world.startWorld({main,state,save,go,sheet,reduce})
 if(page==='pass')passPicture()
 if(page==='pass'||page==='museum')printIcons(main)
 if(page!=='map')buildingsIn(main)
 if(page==='museum')movie=shoeCheck(main,state.who,reduce.matches)
 if(page==='visitors')readyLineUp(main)
 if(page==='ferry')movie=runDeck($('.viewfinder'),sheet,reduce)
 if(page==='landing'){
  const canvas=$('canvas'),strip=$('#frames')
  movie=runLanding(canvas,sheet,state.who,()=>{if(canvas.isConnected)go('pass')},f=>{strip.value=f;strip.style.setProperty('--progress',f/52*100+'%')})
  strip.oninput=()=>{movie.seek(+strip.value);$('#pauseMovie').textContent='Play'}
  return
 }
 if(!reduce.matches)main.animate([{opacity:.68,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:215,easing:'steps(5,end)'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.id==='pauseMovie'){b.textContent=movie.pause()?'Play':'Pause';return}

 if(b.hasAttribute('data-walker')){
  state.who=Number(b.dataset.walker);save();return go('museum')
 }
 if(b.dataset.ticket){
 if(skipClick){skipClick=false;return}
 clearTimeout(timeout);const i=+b.dataset.ticket
 if(reduce.matches)return go('case'+i)
 movie.enter()
 b.classList.add('rip');timeout=setTimeout(()=>go('case'+i),585);return
 }
 const id=b.dataset.go
 if(/^pick[012]$/.test(id)){state.who=+id.at(-1);state.spot='museum';state.location=[905,754];state.wasWide=wide.matches;state.bike=false;save();return go(reduce.matches?'pass':'landing')}
 if(id)return go(id)
 if(b.id==='bell'){
   $('#notice').textContent='The attendant is attending the festival.'
   if(!reduce.matches)b.animate([{scale:1,opacity:1},{scale:1.75,opacity:0}],{duration:420})
   return
 }
 if(b.id==='tea'){
  b.hidden=true
  $('#pause').innerHTML='<div class="teatime"><svg width="66" height="70" viewBox="0 0 66 70" aria-hidden="true"><g fill="none" stroke="#151312" stroke-width="3"><path class="steam" d="M23 23q-9 -6 -2 -17M34 22Q43 16 34 3M43 24l4 -12"/><path d="M9 34Q30 26 55 34L49 61 19 63Z"/><path stroke="#103acb" stroke-width="5" d="M13 41l39 -1M15 49H50M18 57l30 -2"/></g></svg><p>Nothing productive happens here.</p></div>'
  return
 }
 if(b.id==='listen'){
 if(speechSynthesis.speaking){speechSynthesis.cancel();b.textContent='▷ Listen to overview';return}
 voice=new SpeechSynthesisUtterance($('h1').textContent+'. '+$('.lead').innerText+' '+$('article p').innerText)
 voice.lang='en-US';voice.onend=()=>b.textContent='▷ Listen to overview';voice.onerror=()=>b.textContent='Audio unavailable · Retry';b.textContent='■ Stop audio';speechSynthesis.speak(voice)
 }
})
main.addEventListener('toggle',e=>{if(e.target.open&&e.target.hasAttribute('data-clue'))collect(state.clues,+e.target.dataset.clue)},true)
main.addEventListener('input',e=>{if(e.target.id==='message')draft=e.target.value})
main.addEventListener('submit',e=>{e.preventDefault();location.href='mailto:'+site.email+'?subject=Hello%20from%20Design%20Islands%20Festival&body='+encodeURIComponent($('#message').value)})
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
addEventListener('hashchange',render)
render()
