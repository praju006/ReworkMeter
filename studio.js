const groups=[['ai','AI credits','#2466ed'],['review','Review','#5dcabe'],['correction','Corrections','#a289fa'],['other','Other','#ffb468']]
function overview(){
 const total=R.parts.total
 $('summary').innerHTML=[
 ['Project fee',money(R.price),'Agreed with client'],
 ['Spent so far',money(total),money(R.rejected)+' on rejected takes'],
 ['Current profit',money(R.price-total),((R.price-total)*100/R.price).toFixed(1)+'% of your fee'],
 ['Cost per shot',R.unit===null?'—':money(R.unit),R.accepted+' / '+R.count+' accepted']
 ].map(([title,value,sub])=>'<div>'+title+'<div class=money>'+value+'</div><span>'+sub+'</span></div>').join('')
 $('attempts').textContent=p.rows.length+' takes'
 let offset=0
 const arcs=groups.map(([k,t,color],i)=>{
  const share=100*R.parts[k]/(total||1)
  const arc='<circle cx="56" cy="56" r="47" pathLength="100" stroke="'+color+'" stroke-dashoffset="'+(-offset)+'" stroke-dasharray="'+Math.max(0,share-Math.min(share*.15,.65))+' 100" data-slice="'+i+'"/>'
  offset+=share
  return arc
 }).join('')
 $('breakdown').innerHTML='<div class=ring><svg viewBox="0 0 112 112" fill="none" stroke-width="14"><circle cx="56" cy="56" r="47" stroke="#f0f4fa"/>'+arcs+'</svg><div id=center></div></div><div class=keys>'+groups.map(([k,t,c],i)=>'<button type=button aria-pressed=false style="--swatch:'+c+'" onclick="highlight('+i+')">'+t+'<strong>'+money(R.parts[k])+'</strong></button>').join('')+'</div>'
 highlight(-1)
 $('takes').innerHTML=p.rows.slice(-3).reverse().map((r,i)=>'<button onclick="entry('+(p.rows.length-1-i)+')"><span class=frame></span><span>'+esc(r.deliverable)+'<small>Round '+r.round+' · '+esc(r.source)+'</small></span><span class=status>'+r.outcome+'</span><strong>'+money(costs(r).total)+'</strong></button>').join('')||'<p>Use Log work to add your first take or import a CSV in Work history.</p>'
}
function highlight(i){
 const keys=[...document.querySelectorAll('.keys button')]
 if(keys[i]?.getAttribute('aria-pressed')==='true')i=-1
 keys.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
 document.querySelectorAll('[data-slice]').forEach((arc,j)=>arc.style.opacity=i<0||i===j?1:.15)
 $('center').innerHTML=i<0?'<small>Total spent</small>'+money(R.parts.total):'<small>'+groups[i][1]+'</small>'+((R.parts[groups[i][0]]*100)/(R.parts.total||1)).toFixed(1)+'%'
}
function updateQuote(){
 $('hint').textContent='If the edit costs '+money(R.projected-R.parts.total)+', here’s what to charge on top of your fee to keep a '+p.margin+'% profit margin.'
 $('quick').textContent=money(R.quote)
 $('math').innerHTML=[['Spent so far',money(R.parts.total)],['Estimated edit',money(R.projected-R.parts.total)],['Total after edit',money(R.projected)],['Original fee',money(R.price)],['Additional charge',money(R.quote)],['New client price',money(R.price+R.quote)]].map(([t,v])=>'<div class=row>'+t+'<strong>'+v+'</strong></div>').join('')
}
