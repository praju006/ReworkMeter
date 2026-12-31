store.clients??=[]
store.invoices??=[]
const today=(days=0)=>{
 const d=new Date();d.setDate(d.getDate()+days)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
const contact=()=>store.clients.find(c=>c.id===p.contactId)
const fmt=(v,c)=>new Intl.NumberFormat('en-US',{style:'currency',currency:c}).format(v/100)
const stateOf=b=>b.paid===b.total?'Paid':b.due<today()?'Overdue':b.due===today()?'Due today':b.paid?'Partial':'Open'
function persistCRM(){
 const current=JSON.parse(localStorage.getItem('reworkmeter1')||'{}')
 if((current.billingVersion||0)!==(store.billingVersion||0))throw Error('Another tab changed billing. Reload to continue.')
 store.billingVersion=(store.billingVersion||0)+1
 try{localStorage.setItem('reworkmeter1',JSON.stringify(store))}catch(err){store.billingVersion--;throw err}
}
function onboard(link=false){
 const existing=contact()
 const brief=link?'':'<label>Paste intake details (optional)<textarea id=intake placeholder="Client: Mira Chen&#10;Email: mira@example.com&#10;Project: Launch film&#10;Budget: USD 800"></textarea></label><button type=button id=extract>Fill from intake</button>'
 const input=(key,label,val='',opts='maxlength=100')=>field(key,label,val,opts)
 modal(link?'Link this project':'Onboard client',brief+'<div class=pair>'+input('client','Client or company',link?existing?.name||'':'')+input('email','Email',link?existing?.email||'':'','type=email maxlength=160')+(link?'':input('job','Project name')+input('budget','Agreed fee','','type=number min=.01 max=1000000 step=.01')+input('code','Currency','USD','maxlength=3')+input('target','Target margin %',40,'type=number min=0 max=95 step=1'))+input('days','Payment terms · days',existing?.days??14,'type=number min=0 max=365 step=1')+'</div><small>Existing email addresses reuse their saved contact and payment terms. Details remain in this browser.</small>',link?'Link contact':'Create workspace',()=>{
  const name=get('client'),email=get('email').toLowerCase()
  if(!name)throw Error('Enter a client name.')
  const known=store.clients.find(c=>c.email===email)
  if(known&&known.name.toLowerCase()!==name.toLowerCase())throw Error('That email belongs to '+known.name+'. Check the contact name.')
  const client=known||{id:crypto.randomUUID(),name,email,days:+get('days')}
  const job=link?p:{name:get('job'),fee:number(get('budget')),currency:get('code').toUpperCase(),margin:number(get('target'),95,0),extra:0,rows:[]}
  if(!job.name||!Intl.supportedValuesOf('currency').includes(job.currency)||new Intl.NumberFormat('en',{style:'currency',currency:job.currency}).resolvedOptions().maximumFractionDigits!==2)throw Error('Enter a project name and two-decimal currency.')
  if(!known)store.clients.push(client)
  const old=job.contactId,idx=store.index
  job.contactId=client.id
  if(!link)store.index=store.projects.push(job)-1
  try{persistCRM()}catch(err){if(!known)store.clients.pop();if(!link)store.projects.pop();store.index=idx;job.contactId=old;throw err}
  p=job
  if(!link)location.hash='clients'
 })
 if(!link)$('extract').onclick=()=>{
  const text=$('intake').value
  const read=re=>text.match(re)?.[1]?.trim()||''
  $('fclient').value=read(/^(?:name|client|company)\s*[:=-]\s*(.+)$/im)
  $('femail').value=read(/([\w.+-]+@[\w.-]+\.[a-z]{2,})/i)
  $('fjob').value=read(/^(?:project|job)\s*[:=-]\s*(.+)$/im)
  const budget=text.match(/^(?:budget|fee)\s*[:=-]\s*([a-z]{3}|[$₹€£])?\s*([\d,.]+)\s*([a-z]{3})?$/im)
  $('fbudget').value=budget?.[2].replaceAll(',','')||''
  const code=(budget?.[1]||budget?.[3]||'').toUpperCase()
  $('fcode').value=({'₹':'INR','€':'EUR','£':'GBP','$':'USD'})[code]||code
  $('err').textContent='Review the extracted fields before saving.'
 }
}
function openJob(index,view){
 store.index=index;p=store.projects[index];render();location.hash=view
}
function draftMessage(title,body){
 modal(title,'<small>Review this draft. Copying it does not send an email.</small><textarea id=letter></textarea>','Copy draft',()=>navigator.clipboard.writeText($('letter').value))
 $('letter').value=body
}
function kickoff(index){
 const job=store.projects[index],c=store.clients.find(x=>x.id===job.contactId)
 draftMessage('Kickoff · '+c.email,'Hi '+c.name+',\n\nWe’re ready to start '+job.name+' at '+job.currency+' '+fmt(cents(job.fee),job.currency)+'. Could you share your brief, brand files, target delivery date and the person who will approve the final cut? Please also confirm the included revisions and '+c.days+'-day payment terms.\n\nThank you!')
}
function drawCRM(){
 $('crmList').innerHTML=store.clients.map(c=>{
  const invoices=store.invoices.filter(b=>b.contactId===c.id)
  const unpaid=invoices.filter(b=>b.total>b.paid)
  const stage=unpaid.some(b=>stateOf(b)==='Overdue')?'Overdue':unpaid.length?'Awaiting payment':invoices.length?'All invoices paid':'Onboarding'
  const sums={}
  unpaid.forEach(b=>sums[b.currency]=(sums[b.currency]||0)+b.total-b.paid)
  return '<div class=clientCard><div class=row><h2>'+esc(c.name)+'</h2><span class=pill>'+stage+'</span></div><small>'+esc(c.email)+' · Net '+c.days+'</small><p>Outstanding · '+(Object.entries(sums).map(([key,value])=>key+' '+fmt(value,key)).join(' / ')||'None')+'</p>'+store.projects.map((job,i)=>job.contactId===c.id?'<div class=row><strong>'+esc(job.name)+'</strong><nav><button onclick="kickoff('+i+')">Kickoff draft</button><button onclick="openJob('+i+',&quot;workspace&quot;)">Open project</button><button onclick="openJob('+i+',&quot;billing&quot;)">Invoice →</button></nav></div>':'').join('')+'</div>'
 }).join('')||'<div class=clientCard>Start with a client’s name, email and project fee. You can paste their intake details and check them before saving.</div>'
}
function billData(){
 return {id:'INV-'+String(store.invoices.reduce((max,b)=>Math.max(max,+b.id.slice(4)),0)+1).padStart(4,'0'),job:store.index,contactId:p.contactId,issued:$('issued').value,due:$('due').value,total:cents(+$('amount').value),currency:p.currency,from:$('sender').value.trim(),to:$('recipient').value.trim(),description:$('description').value.trim(),notes:$('payNote').value.trim(),paid:0}
}
function showBill(b,preview=false){
 $('paperTitle').textContent=preview?'Live preview':b.id
 $('printInvoice').hidden=preview
 $('sheet').innerHTML='<div class=row><h2>INVOICE</h2>'+b.id+'</div><p>Issued '+b.issued+' · Due '+esc(b.due)+'</p><small>From</small><p>'+esc(b.from||'Your studio')+'</p><small>Bill to</small><p>'+esc(b.to||'Client')+'</p><hr><p>'+esc(b.description)+'</p><div class=row>Total · '+b.currency+'<strong>'+fmt(b.total,b.currency)+'</strong></div><div class=row>Paid <strong>'+fmt(b.paid,b.currency)+'</strong></div><hr><div class=row>Balance due <h2>'+fmt(b.total-b.paid,b.currency)+'</h2></div><p>'+esc(b.notes)+'</p>'+(b.link&&b.paid<b.total?'<a target=_blank rel=noopener href="'+esc(hostedURL(b.link,b.id))+'">Pay with Stripe</a>':'')
}
function fillBill(kind,custom){
 $('basis').value=kind
 $('description').value=custom?.description||p.name+({base:' · Production',extra:' · Additional revision',both:' · Production and revision',custom:''})[kind]
 $('amount').value=custom?(custom.total/100).toFixed(2):kind==='custom'?'':((kind==='both'?R.price+R.quote:kind==='base'?R.price:R.quote)/100).toFixed(2)
 $('approved').checked=false
 showBill(billData(),true)
}
function billFromQuote(custom){
 location.hash='billing'
 fillBill(custom?'custom':'extra',custom)
 $('billForm').scrollIntoView({block:'center'})
}
$('basis').onchange=()=>fillBill($('basis').value)
$('billForm').oninput=e=>{
 if(e.target!==$('approved'))$('approved').checked=false
 showBill(billData(),true)
}
$('printInvoice').onclick=()=>window.print()
$('linkClient').onclick=()=>onboard(true)
function drawBills(){
 $('billList').innerHTML=store.invoices.map((b,i)=>b.job!==store.index?'':'<div class="row billRow"><div><strong>'+b.id+' · '+esc(b.to)+'</strong><br><small>'+stateOf(b)+' · Due '+b.due+' · '+fmt(b.total-b.paid,b.currency)+' left</small></div><nav><button onclick="showBill(store.invoices['+i+']);document.getElementById(&quot;sheet&quot;).scrollIntoView({block:&quot;center&quot;})">View</button><button onclick="moveInvoice('+i+')">Export invoice</button>'+(b.total===b.paid?'':'<button onclick="stripeLink('+i+')">'+(b.link?'Edit Stripe link':'Add Stripe link')+'</button><button onclick="emailBill('+i+')">Email invoice</button><button onclick="payment('+i+')">Record payment</button><button onclick="emailBill('+i+',true)">Reminder</button><button onclick="calendarDue('+i+')">Calendar ↓</button>')+'</nav></div>').reverse().join('')||'<p>No invoices for this project yet. Save one to track its balance and due date.</p>'
}
function resetBilling(){
 drawCRM();drawBills()
 $('billForm').reset();$('billError').textContent=''
 $('sender').value=store.invoices.at(-1)?.from||''
 $('recipient').value=contact()?.name||''
 $('recipient').readOnly=!!contact()
 $('issued').value=today();$('due').value=today(contact()?.days??14)
 $('linkClient').hidden=!!contact()
 fillBill('base')
}
$('billForm').onsubmit=e=>{
 e.preventDefault()
 const b=billData()
 if(b.due<b.issued){$('billError').textContent='Due date must follow or match issue date.';return}if(!b.from||!b.to||!b.description||!b.total){$('billError').textContent='Enter names, a description and a positive amount.';return}
 if(store.invoices.some(x=>x.job===b.job&&x.description===b.description&&x.total===b.total)&&!confirm('This project already has an invoice with this amount and description. Create another?'))return
 store.invoices.push(b)
 try{persistCRM()}catch(err){store.invoices.pop();$('billError').textContent=err.message;return}
 resetBilling();showBill(b);$('sheet').scrollIntoView({block:'center'})
}
function payment(i){
 const b=store.invoices[i]
 modal('Record payment · '+b.id,field('paid','Amount received · '+b.currency,((b.total-b.paid)/100).toFixed(2),'type=number min=.01 step=.01 max='+((b.total-b.paid)/100))+'<small>Records a payment already received. No funds move.</small>','Record payment',()=>{
  const amount=cents(number(get('paid'),1e9))
  if(!amount||amount>b.total-b.paid)throw Error('Check the amount.')
  const oldLink=b.link; b.link="";b.paid+=amount
  try{persistCRM()}catch(err){b.paid-=amount;b.link=oldLink;throw err}
 })
}
function remind(i){
 const b=store.invoices[i]
 draftMessage(stateOf(b)+' · '+b.id,'Hi '+b.to+',\n\nA quick reminder about '+b.id+'. The outstanding balance of '+b.currency+' '+fmt(b.total-b.paid,b.currency)+(b.due<today()?' was':' is')+' due on '+b.due+'. Please let me know if you need another copy.\n\nThank you,\n'+b.from)
}
function calendarDue(i){
 const b=store.invoices[i],stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cutline//Billing//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@cutline','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+b.due.replaceAll('-',''),'SUMMARY:Check payment for '+b.id,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Check invoice balance','TRIGGER:-PT12H','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar'}));a.download=b.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
setInterval(()=>{drawBills();drawCRM()},60000)
$('issued').oninput=()=>{
 if(!$('issued').value)return
 const d=new Date($('issued').value+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+(contact()?.days??14))
 $('due').value=d.toISOString().slice(0,10)
}
