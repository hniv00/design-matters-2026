// Set the matching case's audio field in content.js to a local recording URL.
// Only request the track when someone starts listening.
const scripts={
 adintelligence:'Imagine you’re about to walk into a meeting. You have thirty seconds to find out how much your competitor spent on advertising last month. Your colleague is looking at the same data. Except they have the whole afternoon and want to understand exactly where that money went. Both of you open the same dashboard. What should you see first? That was one of the questions Veronika explored while working on AdIntelligence. Have a look at the homepage concept further down the exhibition. What would you want to see there before your meeting?',
 nordic:'Have you ever applied for a mortgage? If you have, you might remember the part where you’ve sent off all your documents and then… you wait. Did they receive everything? Is someone looking at it? Should you call? Veronika spent two and a half years working with a Scandinavian bank. One of the things she designed was a way for customers to follow their mortgage application online. As you explore the exhibition, have a look at the application timeline. Imagine you’re still waiting for that mortgage. Would you pick up the phone?',
 egov:'A citizen sees one court case. Behind it, different teams handle different pieces, often in different systems. Veronika’s team joined a national justice programme already in progress. They mapped the handovers with another vendor and worked on a design system for right to left interfaces. The most useful thing to look at first is the service blueprint. Follow one handover across it. That is where a small disagreement between two teams can become a very long wait for someone outside the building.',
 mingly:'This dating app started as Veronika’s master’s project. It was designed primarily for people with disabilities and open to everyone. She took the work from interviews through a new visual identity to a prototype tested with people with disabilities. Look at how much information a profile presents at once. There is a design question tucked inside a very ordinary moment. Can someone find out enough to start a conversation, on their own terms?'
}
export function guide(item){
 const recorded=Boolean(item.audio)
 const listen=recorded||('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window)
 if(!listen)return ''
 return '<section class="listening"><button id="listen" aria-pressed="false">'+(recorded?'Play audio guide':'Read guide aloud')+'</button><small role="status"></small></section>'
}
export function bindGuide(root,item){
 const button=root.querySelector('#listen')
 if(!button)return ()=>{}
 const box=button.closest('.listening'),status=box.querySelector('small')
 const idle=button.textContent,label=status.textContent
 let current=null
 function stop(){
  const source=current
  current=null
  if(source instanceof HTMLAudioElement)source.pause()
  else if(source)window.speechSynthesis.cancel()
  button.setAttribute('aria-pressed','false')
  button.textContent=idle
 }
 button.onclick=()=>{
  if(current){stop();return}
  status.textContent=label
  const source=item.audio?new Audio(item.audio):new SpeechSynthesisUtterance(item.audioScript||scripts[item.id])
  current=source
  const finish=()=>{if(current===source)stop()}
  const fail=()=>{
   if(current!==source)return
   stop()
   status.textContent='Audio unavailable.'
  }
  button.setAttribute('aria-pressed','true')
  button.textContent='Stop guide'
  source.onerror=fail
  if(item.audio){
   source.onended=finish
   source.play().catch(fail)
  }else{
   source.lang='en-US';source.onend=finish
   window.speechSynthesis.speak(source)
  }
 }
 return stop
}
