const usd=c=>'$'+(c/100).toFixed(2)
function setupModels(){
 $('choices').innerHTML=catalog.map(([name,,,url],i)=>'<div class=modelRow><div><a href="'+url+'" target=_blank rel=noopener>'+name+' ↗</a><small></small></div><label>Paid takes<input id="tries'+i+'" type=number min=1 max=100 step=1 value=3></label><strong></strong></div>').join('')
 $('modelsView').oninput=showModels
}
function showModels(){
 const audio=$('audioKind').value==='yes',seconds=+$('seconds').value
 const rows=compareModels($('sourceKind').value,audio,seconds,+$('minutes').value,+$('wage').value,catalog.map((_,i)=>+$('tries'+i).value))
 document.querySelectorAll('.modelRow').forEach((el,i)=>el.hidden=!rows.some(r=>r.i===i))
 const allowed=[$('minutes'),$('wage'),...rows.map(r=>$('tries'+r.i))].every(x=>x.value!==''&&x.checkValidity())
 $('usePlan').hidden=!allowed||p.currency!=='USD'
 $('advice').textContent=''
 for(const row of rows){
  const el=$('tries'+row.i).closest('.modelRow')
  el.querySelector('small').textContent=row.duration+'s × '+usd(row.rate)+'/s'+(row.duration>seconds?' (trim to '+seconds+'s)':'')+(allowed?' + '+usd(row.review)+' review per take':'')
  el.querySelector('strong').textContent=allowed?usd(row.total):'—'
  el.classList.remove('best')
 }
 if(!allowed){$('pick').textContent='Enter valid review costs and 1–100 whole paid takes per model.';return}
 const [best,next]=rows.sort((a,b)=>a.total-b.total)
 $('tries'+best.i).closest('.modelRow').classList.add('best')
 $('pick').innerHTML='<small>Lowest planned cost · '+rows.length+' compatible models</small><h2>'+best.name+' · '+usd(best.total)+'</h2>'+usd(best.generation*best.attempts)+' generation + '+usd(best.review*best.attempts)+' human review. '+(next.total>best.total?'Save '+usd(next.total-best.total)+' versus '+next.name+' at these attempt counts.':'Tied with '+next.name+'.')
 const limit=Math.floor(next.total/(best.review+best.generation))
 $('advice').textContent='Cost tip — '+best.name+' stays competitive through '+limit+' paid takes versus '+next.name+' at '+next.attempts+'. '+(best.attempts>1?'Avoiding one retry saves '+usd(best.review+best.generation)+'. ':'')+(audio?'If you already have a soundtrack, switch off generated audio and compare again.':'Approve the framing before rendering multiple variations.')+(p.currency!=='USD'?' Convert USD to '+p.currency+' manually before quoting.':'')
 $('usePlan').onclick=()=>{$('extra').value=(best.total/100).toFixed(2);$('slider').max=Math.max(+$('slider').max,Math.ceil(best.total/100));scenario();location.hash='pricing'}
}
setupModels()
