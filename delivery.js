const gmailConnector='connector_2128aebfecb84f64a069897515042a44'
const privateStudio=/*PRIVATE*/false
function hostedURL(raw,id){
 if(!raw.trim())return ''
 let url
 try{url=new URL(raw)}catch{throw Error('Paste a full Stripe payment link.')}
 if(url.origin!=='https://buy.stripe.com'||url.username||url.password||!/^\/[A-Za-z0-9_-]+$/.test(url.pathname))throw Error('Use a https://buy.stripe.com/ payment link.')
 url.search='';url.hash='';url.searchParams.set('client_reference_id',id)
 return url.href
}
function stripeLink(i){
 const b=store.invoices[i]
 modal('Stripe payment link','<p>Use a <a href="https://dashboard.stripe.com/payment-links" target=_blank rel=noopener>Stripe Payment Link</a> for exactly '+b.currency+' '+fmt(b.total-b.paid,b.currency)+'. Confirm the merchant, currency and amount on Stripe. Cutline cannot check or disable the link.</p><label>Hosted checkout URL<input id=hosted type=url maxlength=500 placeholder="https://buy.stripe.com/…" value="'+esc(b.link||'')+'"></label><small>Leave blank to unlink. Deactivate old payment links in Stripe after payment. Never paste API keys.</small>','Save link',()=>{
  const old=b.link
  b.link=hostedURL($('hosted').value,b.id)
  try{persistCRM()}catch(e){b.link=old;throw e}
 })
}
function invoiceText(b,reminder){
 const link=b.link&&b.paid<b.total?hostedURL(b.link,b.id):''
 return 'Hi '+b.to+',\n\n'+(reminder?'A reminder for ':'Here is ')+b.id+' from '+b.from+'.\n\n'+b.description+'\n\nInvoice total: '+b.currency+' '+fmt(b.total,b.currency)+'\nPaid: '+fmt(b.paid,b.currency)+'\nBalance due: '+b.currency+' '+fmt(b.total-b.paid,b.currency)+(b.due<today()?' was due ':' due ')+b.due+'\n'+(link?'\nPay with Stripe: '+link+'\n':'')+'\n'+b.notes+'\n\nThank you,\n'+b.from
}
async function gmailRPC(method,params){
 const res=await fetch('/chatgpt_connectors/'+gmailConnector,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:crypto.randomUUID(),method,params})})
 if(!res.ok)throw Error('Gmail unavailable. Check sign-in and access.')
 const response=await res.json()
 if(response.error||!response.result||response.result.isError)throw Error('Gmail did not confirm the request. Check Sent before retrying.')
 return response.result
}
async function gmailAction(type,args){
 const list=await gmailRPC('tools/list',{})
 const tool=list.tools.find(x=>x.name===type||x.name.endsWith('gmail_'+type))
 if(!tool)throw Error('Gmail action unavailable. Check connection permissions.')
 return gmailRPC('tools/call',{name:tool.name,arguments:args})
}
function emailBill(i,reminder=false){
 const b=store.invoices[i],c=store.clients.find(x=>x.id===b.contactId)
 const subject=(reminder?'Payment reminder ':'Invoice ')+b.id+' · '+b.from
 let sending=false
 modal(privateStudio?'Review Gmail message':'Prepare email','<label>Recipient<input type=email id=dest required value="'+esc(c?.email||'')+'"></label><p>'+esc(subject)+'</p><textarea id=letter required></textarea><small>Inline invoice. Review the recipient, balance and payment link. No PDF attached.</small><button type=button id=copyLetter>Copy text</button>',privateStudio?'Send with Gmail':'Open email app',async()=>{
  if(sending)throw Error('Already sending.')
  const to=$('dest').value,content=$('letter').value
  if(!privateStudio){
   location.href='mailto:'+encodeURIComponent(to)+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(content)
   $('msg').textContent='Finish sending in your email app.'
   return
  }
  if(!confirm('Send this message about '+b.id+' to '+to+' now?'))throw Error('Not sent.')
  sending=true
  const submit=$('form').querySelector('.dark')
  submit.disabled=true;$('cancel').disabled=true;$('box').oncancel=e=>e.preventDefault()
  try{
   const result=await gmailAction('send_email',{to,subject,payload:{mime_type:'text/plain',charset:'UTF-8',body:{content}},response_fields:['id']})
   if(!result.structuredContent?.id&&!result.content?.length)throw Error('Check Sent before retrying.')
   $('msg').textContent='Gmail accepted the message to '+to+'.'
  }finally{sending=false;submit.disabled=false;$('cancel').disabled=false;$('box').oncancel=null}
 })
 $('letter').value=invoiceText(b,reminder)
 $('copyLetter').onclick=async()=>{try{await navigator.clipboard.writeText($('letter').value);$('copyLetter').textContent='Copied'}catch{$('letter').select()}}
}
if(privateStudio){
 $('connectionBox').hidden=false
 $('checkMail').onclick=async()=>{
  try{
   await gmailAction('get_profile',{})
   $('mailState').textContent='Gmail connected'
  }catch(e){$('mailState').textContent=e.message}
 }
}
function moveInvoice(i){
 const b=store.invoices[i],client=store.clients.find(x=>x.id===b.contactId)
 const a=document.createElement('a')
 a.download=b.id+'.cutline.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify({invoice:b,email:client?.email||'',project:p.name})],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('importBill').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
  if(file.size>40000)throw Error('Choose a single Cutline invoice file.')
  const {invoice:b,email,project}=JSON.parse(await file.text())
  if(typeof email!=='string'||(email&&!/^[^\s,;@]+@[^\s,;@]+$/.test(email))||![project,b.to,b.from,b.notes,b.description,b.id,b.issued,b.due,b.currency].every(x=>typeof x==='string')||!/^INV-\d{1,9}$/.test(b.id)||![b.issued,b.due].every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x))||![b.total,b.paid].every(Number.isSafeInteger)||b.total<=0||b.paid<0||b.paid>b.total||!Intl.supportedValuesOf('currency').includes(b.currency))throw Error('Invalid invoice details.')
  if(store.invoices.some(x=>x.id===b.id))throw Error('Invoice number already exists. No changes made.')
  const link=hostedURL(b.link||'',b.id)
  if(!confirm('Import '+b.id+' for '+b.to+' ('+email+'), total '+fmt(b.total,b.currency)+' into a new local project? Check payment links before sharing.'))return
  const previous=JSON.stringify(store)
  try{
   let c=email&&store.clients.find(x=>x.email===email)
   if(email&&!c){c={name:b.to,email,days:14,id:crypto.randomUUID()};store.clients.push(c)}
   const job={name:project,fee:Math.min(10000000,b.total/100),margin:0,currency:b.currency,extra:0,rows:[],contactId:c?.id}
   store.index=store.projects.push(job)-1
   const invoice={...b,link,job:store.index,contactId:c?.id}
   store.invoices.push(invoice);persistCRM();p=job;render();showBill(invoice)
  }catch(err){store=JSON.parse(previous);p=store.projects[store.index];throw err}
 }catch(err){$('msg').textContent=err.message}
}
