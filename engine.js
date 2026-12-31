const fields=['id','deliverable','round','source','outcome','credits','per1000','review','correction','rate','other']
const outcomes=['Rejected','Review','Accepted']
function number(x,max=1e7,dp=2){
 if(!/^\d+(\.\d+)?$/.test(String(x))||Number(x)>max||(String(x).split('.')[1]||'').length>dp)throw Error('Check non-negative values and decimal precision: '+x)
 return Number(x)
}
function validate(row){
 const r={}
 for(let f of fields){const v=String(row[f]??'').trim()
 if(!v||v.length>90||/^[=+@-]/.test(v))throw Error('Check '+f)
 r[f]=['id','deliverable','source','outcome'].includes(f)?v:number(v,1e6,['round','review','correction'].includes(f)?0:2)}
 if(!outcomes.includes(r.outcome)||r.round<1)throw Error('Invalid round or outcome')
 return r
}
function cents(v){return Math.round(v*100)}
function costs(r){
 const ai=Math.round(Math.round(r.credits*100)*cents(r.per1000)/100000)
 const review=Math.round(r.review*cents(r.rate)/60),correction=Math.round(r.correction*cents(r.rate)/60),other=cents(r.other)
 return {ai,review,correction,other,total:ai+review+correction+other}
}
function report(rows,fee,margin,extra){
 const seen=new Set(),latest=new Map(),rounds=new Map(),parts={ai:0,review:0,correction:0,other:0,total:0}
 let rejected=0
 for(let row of rows){
 const r=validate(row)
 if(seen.has(r.id))throw Error('Duplicate event '+r.id)
 seen.add(r.id)
 const c=costs(r)
 for(const k in parts)parts[k]+=c[k]
 if(!Number.isSafeInteger(parts.total)||parts.total>1e12)throw Error('Project limit exceeded')
 if(r.outcome==='Rejected')rejected+=c.total
 const key=r.deliverable.toLowerCase()
 if(!latest.has(key)||latest.get(key).round<=r.round)latest.set(key,r)
 rounds.set(r.round,(rounds.get(r.round)||0)+c.total)
 }
 const accepted=[...latest.values()].filter(r=>r.outcome==='Accepted').length
 const price=cents(number(fee)),pct=number(margin,95,0),projected=parts.total+cents(number(extra))
 if(!price)throw Error('Fee must be positive')
 const budget=Math.floor(price*(100-pct)/100)
 return {parts,accepted,count:latest.size,rejected,rounds,price,projected,budget,headroom:budget-parts.total,unit:accepted?Math.round(parts.total/accepted):null,quote:Math.max(0,Math.ceil(projected*100/(100-pct))-price)}
}
function parse(text){
 const lines=[];let row=[],cell='',quoted=false
 for(let i=0;i<text.length;i++){
 const ch=text[i]
 if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
 else if(!quoted&&(ch===','||ch==='\n')){row.push(cell.trim());cell='';if(ch==='\n'){if(row.join(''))lines.push(row);row=[]}}
 else cell+=ch
 }
 if(quoted)throw Error('Missing closing quote')
 if(row.length||cell.trim())lines.push([...row,cell.trim()])
 if(lines.shift()?.join(',')!==fields.join(',')||!lines.length)throw Error('Use the CSV template, including its header.')
 return lines.map((r,i)=>{if(r.length!==fields.length)throw Error('Check CSV row '+(i+2));return validate(Object.fromEntries(fields.map((f,j)=>[f,r[j]])))})
}
function csv(rows){return [fields,...rows.map(r=>fields.map(f=>'"'+String(r[f]).replaceAll('"','""')+'"'))].map(a=>a.join(',')).join('\r\n')}
if(typeof module!=='undefined')module.exports={parse,report,costs,csv}
/* Match complete shot titles only. The latest round includes all its retries. */
function shotHistory(rows){
 const shots=new Map()
 for(const row of rows){
  const key=row.deliverable.toLowerCase()
  const previous=shots.get(key)
  if(!previous||previous.round<row.round)shots.set(key,{title:row.deliverable,round:row.round,amount:0,ids:[]})
  const shot=shots.get(key)
  if(shot.round===row.round){shot.amount+=costs(row).total;shot.ids.push(row.id)}
 }
 return [...shots.values()]
}
function matchFeedback(text,shots){
 const normalize=s=>' '+s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' '
 return text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(line=>{
  const matches=shots.filter(s=>normalize(s.title).length>2&&normalize(line).includes(normalize(s.title)))
  const shot=matches.length===1?matches[0]:null
  return {line,amount:shot?.amount??null,shot:shots.indexOf(shot),included:true}
 })
}
function fitChanges(items,limit){
 let left=limit
 const selected=new Set()
 for(const [i,item] of items.entries())if(item.amount!==null&&item.amount<=left){
  selected.add(i);left-=item.amount
 }
 return selected
}
const catalog=[
 ['Gen-4 Turbo',5,0,'https://runwayml.com/'],
 ['Gen-4.5',12,0,'https://runwayml.com/research/introducing-runway-gen-4.5'],
 ['Veo 3.1 Fast',10,15,'https://deepmind.google/models/veo/'],
 ['Veo 3.1',20,40,'https://deepmind.google/models/veo/']
]
function compareModels(kind,audio,seconds,minutes,wage,attempts){
 return catalog.flatMap(([name,silent,sound,url],i)=>{
  if((kind==='text'&&i===0)||(audio&&!sound))return []
  const duration=i===0?(seconds<=5?5:10):seconds
  const rate=audio?sound:silent
  const generation=duration*rate,review=Math.round(minutes*wage*100/60)
  return [{i,name,url,duration,rate,generation,review,total:(generation+review)*attempts[i],attempts:attempts[i]}]
 })
}
if(typeof module!=='undefined')Object.assign(module.exports,{shotHistory,matchFeedback,fitChanges,compareModels})
