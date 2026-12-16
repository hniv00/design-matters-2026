// Set the matching case's audio field in content.js to a local recording URL.
// Only request the track when someone starts listening.
const scripts={
 adintelligence:'Imagine buying an ad and trying to find out what a competitor spent. You might have thirty seconds before a meeting. Your colleague might have the whole afternoon to investigate. Both of you open the same dashboard. Veronika and a researcher interviewed customers and ran a survey to understand those two ways of working. They took the findings into the product roadmap. As you look at the screens, try following a single question. How far do you have to go to find the first useful answer?',
 nordic:'A mortgage calculator is good at answering one question. How much could you borrow? Once the application is in, a different question takes over. Where is it now? Veronika was the bank’s first dedicated web UX designer. She worked on the calculators, ran the bank’s first A B tests and designed a way for applicants to follow their mortgage online. Look for the point where a customer can see what to do next without picking up the phone.',
 egov:'A citizen sees one court case. Behind it, different teams handle different pieces, often in different systems. Veronika’s team joined a national justice programme already in progress. They mapped the handovers with another vendor and worked on a design system for right to left interfaces. The most useful thing to look at first is the service blueprint. Follow one handover across it. That is where a small disagreement between two teams can become a very long wait for someone outside the building.',
 mingly:'This dating app started as Veronika’s master’s project. It was designed primarily for people with disabilities and open to everyone. She took the work from interviews through a new visual identity to a prototype tested with people with disabilities. Look at how much information a profile presents at once. There is a design question tucked inside a very ordinary moment. Can someone find out enough to start a conversation, on their own terms?'
}
export function guide(item){
 const recorded=Boolean(item.audio)
 const listen=recorded||('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window)
 return '<section class="listening">'+(listen?'<button id="listen" aria-pressed="false">'+(recorded?'Play audio guide':'Read guide aloud')+'</button>':'')+
 '<details><summary>Guide transcript</summary><p>'+(item.audioScript||scripts[item.id])+'</p></details><small role="status">'+(recorded?'Recorded guide':listen?'Uses your device’s English voice.':'')+'</small></section>'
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
  const source=item.audio?new Audio(item.audio):new SpeechSynthesisUtterance(box.querySelector('p').textContent)
  current=source
  const finish=()=>{if(current===source)stop()}
  const fail=()=>{
   if(current!==source)return
   stop()
   status.textContent='Audio unavailable. The transcript is open.'
   box.querySelector('details').open=true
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
