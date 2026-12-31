let changes=[],historyShots=[]
function resetScope(){
 changes=[];$('notes').value='';$('results').hidden=true;$('scopeError').textContent=''
 $('exampleNotes').hidden=!p.demo
}
$('notes').oninput=()=>{$('results').hidden=true;$('scopeError').textContent=''}
$('exampleNotes').onclick=()=>{
 $('notes').value='Shorten the opening shot by two seconds.\nUse the new logo on the end card.'
 analyzeFeedback()
}
$('analyze').onclick=analyzeFeedback
function analyzeFeedback(){
 historyShots=shotHistory(p.rows)
 changes=matchFeedback($('notes').value,historyShots)
 $('results').hidden=true
 if(!changes.length||changes.length>30){$('scopeError').textContent='Enter 1 to 30 changes, one per line.';return}
 $('scopeError').textContent=''
 $('edits').innerHTML=changes.map((item,i)=>'<div class=editLine><label><input type=checkbox checked aria-label="Include change '+(i+1)+'"> '+esc(item.line)+'</label><div><select aria-label="Shot for change '+(i+1)+'"><option value="-1">Enter cost manually</option>'+historyShots.map((s,j)=>'<option value="'+j+'" '+(item.shot===j?'selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select><small></small></div><label>Cost · '+p.currency+'<input type=number min=0 step=.01 max=10000000 placeholder="Required"></label></div>').join('')
 document.querySelectorAll('.editLine').forEach((row,i)=>{
  const [check,input]=row.querySelectorAll('input'),select=row.querySelector('select'),note=row.querySelector('small'),item=changes[i]
  check.onchange=()=>{item.included=check.checked;decide()}
  select.onchange=()=>{
   item.shot=+select.value
   const shot=historyShots[item.shot]
   item.amount=shot?.amount??null
   note.textContent=shot?'Round '+shot.round+' · '+shot.ids.join(', ')+' · '+money(shot.amount):'No single match. Choose a shot or enter a cost.'
   input.value=shot?(shot.amount/100).toFixed(2):''
   decide()
  }
  input.oninput=()=>{item.amount=input.value&&input.checkValidity()?cents(+input.value):null;decide()}
  select.onchange()
 })
 $('results').hidden=false
}
function selectChanges(fit){
 const picked=fitChanges(changes,R.headroom)
 document.querySelectorAll('.editLine input[type=checkbox]').forEach((el,i)=>el.checked=changes[i].included=!fit||picked.has(i))
 decide()
}
$('allEdits').onclick=()=>selectChanges(false)
$('fit').onclick=()=>selectChanges(true)
function scopeCost(list){
 const extra=list.reduce((sum,item)=>sum+item.amount,0)
 if(extra>1e9)return null
 return report(p.rows,p.fee,p.margin,extra/100)
}
function decide(){
 const chosen=changes.filter(x=>x.included)
 const valid=changes.every(x=>x.amount!==null)&&scopeCost(changes)
 $('fit').disabled=!valid;$('invoiceScope').disabled=$('proposal').disabled=!valid||!chosen.length
 const box=$('decision')
 if(!valid){box.textContent='Fill in all costs to compare options. Total must be at most 10 million.';return}
 const result=scopeCost(chosen)
 const counts=changes.map(x=>x.shot).filter(i=>i>=0)
 const warning=counts.length!==new Set(counts).size?'Multiple changes use the same shot. Adjust estimates if they share a render.':''
 const free=Math.max(0,R.headroom)
 const line=(t,v)=>'<div><small>'+t+'</small><strong>'+v+'</strong></div>'
 box.innerHTML='<div class=compare>'+line('Available for edits',money(free))+line('Selected cost',money(result.projected-R.parts.total))+line('Margin if included',((R.price-result.projected)*100/R.price).toFixed(1)+'%')+line('Extra fee for '+p.margin+'% margin',money(result.quote))+'</div><p>'+(chosen.length?chosen.length+' of '+changes.length+' edits selected. '+(result.quote?'Proposed total '+money(result.price+result.quote)+'.':'These edits fit the current fee.'):'No edits fit this selection. Adjust costs or include a paid edit.')+' '+(R.headroom<0?'Existing work already exceeds the target. The fee includes this shortfall. ':'')+warning+'</p>'
}
$('proposal').onclick=()=>{
 const chosen=changes.filter(x=>x.included)
 const option=(title,list)=>{
  const result=scopeCost(list)
  return title+'\n'+list.map(item=>'• '+item.line).join('\n')+'\nAdditional fee: '+money(result.quote)+'\nTotal: '+money(result.price+result.quote)
 }
 const text=p.name+' · Revision options ('+p.currency+')\n\n'+option('Requested changes',changes)+(chosen.length<changes.length?'\n\n'+option('Reduced scope',chosen):'')+'\n\nPlease confirm the scope and price before we begin.'
 modal('Review before sharing','<small>Only your project title, feedback lines and prices are included. Remove any private details from the feedback.</small><textarea id=clientText></textarea><button type=button id=saveOptions>Download text</button>','Copy options',async()=>{await navigator.clipboard.writeText($('clientText').value);$('msg').textContent='Options copied.'})
 $('clientText').value=text
 $('saveOptions').onclick=()=>{const a=document.createElement('a');a.download='revision-options.txt';a.href=URL.createObjectURL(new Blob([$('clientText').value],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}

$('invoiceScope').onclick=()=>{
 const chosen=changes.filter(x=>x.included)
 const result=scopeCost(chosen)
 billFromQuote({description:p.name+' · Project including selected edits\n'+chosen.map(x=>x.line).join('\n'),total:result.price+result.quote})
}
