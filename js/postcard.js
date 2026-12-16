import {site} from './content.js?v=15'

// Deliberately keep the unsent note in memory only.
let draft='',reply='',sending=false,notice=''
export function postcard(){
 return '<form class="postcard"><label for="message">A quick note</label>'+
 '<textarea name="message" id="message" maxlength="1600" rows="4" placeholder="Hi Veronika…" required></textarea>'+
 (site.formKey?'<label for="reply">Your email</label><input id="reply" name="email" type="email" autocomplete="email" required><p>Web3Forms delivers your note and reply address to Veronika.</p>':'<p>Your email app will open with the note ready to send.</p>')+
 '<button type="submit" class="action"></button><button type="button" class="copy-note">Copy note</button><small role="status"></small></form>'
}
function refresh(){
 const form=document.querySelector('.postcard')
 if(!form)return
 const send=form.querySelector('button')
 send.disabled=sending
 send.textContent=site.formKey?(sending?'Sending…':'Send postcard'):'Open email draft ↗'
 for(const field of form.querySelectorAll('input,textarea'))field.readOnly=sending
 form.querySelector('small').textContent=notice
 form.elements.message.value=draft
 if(site.formKey)form.elements.email.value=reply
}
export function bindPostcard(form){
 refresh()
 const message=form.elements.message
 form.oninput=()=>{
  draft=message.value
  reply=form.elements.email?.value||''
  notice='';form.querySelector('small').textContent=''
  message.setCustomValidity('')
 }
 form.querySelector('.copy-note').onclick=async()=>{
  if(!draft.trim()){message.focus();return}
  try{await navigator.clipboard.writeText(draft);notice='Note copied.'}
  catch{message.select();notice='Select Copy to keep the note.'}
  refresh()
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(sending)return
  draft=message.value
  if(!draft.trim()){message.setCustomValidity('Write a note first.');message.reportValidity();return}
  if(!site.formKey){
   location.href='mailto:'+site.email+'?subject=Hello%20from%20Design%20Islands&body='+encodeURIComponent(draft)
   notice='Send it from your email app. If it didn’t open, copy the note and email '+site.email+'.'
   refresh();return
  }
  reply=form.elements.email.value.trim()
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),12000)
  sending=true;notice='';refresh()
  try{
   const response=await fetch('https://api.web3forms.com/submit',{
    method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:controller.signal,
    body:JSON.stringify({access_key:site.formKey,subject:'A postcard from Design Islands',email:reply,message:draft})
   })
   if(!response.ok||!(await response.json()).success)throw Error('Not accepted')
   notice='Postcard sent. Thank you!';draft=reply=''
  }catch{
   notice='Delivery unconfirmed. Your note is still here. You can email it to '+site.email+'.'
  }finally{clearTimeout(timeout);sending=false;refresh()}
 }
}
