/* Paint the sample film's landscape locally, including reflections and grain. */
function panorama(){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=2400;canvas.height=960;c.scale(1.5,1.5)
 let seed=142
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function gradient(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  c.fillStyle=g;c.fillRect(0,y,1600,h)
 }
 gradient(0,482,'#b7daff','#deefff','#fff6ee','#ffd5ad')
 const light=c.createRadialGradient(1090,393,15,1090,393,295)
 light.addColorStop(0,'#fffde8');light.addColorStop(.32,'#fff7d7ad');light.addColorStop(1,'#fff4df00')
 c.fillStyle=light;c.fillRect(0,0,1600,480)
 c.beginPath();c.ellipse(1090,393,38,38*Math.min(1,$("vista").offsetWidth/Math.max(1,$("vista").offsetHeight)/2.5),0,0,7);c.fillStyle='#fffef6';c.fill()
 for(let i=0;i<75;i++){
  c.fillStyle='#ffffff25';c.beginPath();c.ellipse(rand()*1600,240+rand()*161,rand()*136,rand()*2,0,0,7);c.fill()
 }
 function ridge(points,col,tree=0){
  c.fillStyle=col;c.beginPath();c.moveTo(0,480)
  function line(x,y,X,Y,a){
   if(X-x>2){let u=(x+X)/2,v=(y+Y)/2+(rand()-.5)*a;line(x,y,u,v,a*.61);line(u,v,X,Y,a*.61)}
   else{c.lineTo(x,y);if(tree&&rand()<.48){let h=tree*(.15+rand()**3);c.lineTo(x-h*.12,y+1);c.lineTo(x,y-h);c.lineTo(x+h*.13,y+1)}}
  }
  points.slice(1).forEach(([x,y],i)=>line(...points[i],x,y,(x-points[i][0])*.21))
  c.lineTo(1600,480);c.fill()
 }
 ridge([[0,280],[170,348],[339,280],[529,411],[732,363],[944,434],[1030,404],[1180,433],[1420,267],[1600,314]],'#c0c7df')
 ridge([[0,281],[152,237],[359,387],[454,352],[715,452],[897,425],[1100,454],[1270,373],[1350,390],[1600,211]],'#90b4dd')
 ridge([[0,246],[280,402],[338,395],[549,453],[910,479],[1140,460],[1466,356],[1600,302]],'#6499cd',5)
 ridge([[0,298],[245,423],[490,471],[730,481],[920,480],[1180,466],[1260,437],[1440,411],[1600,329]],'#3779b4',12)
 ridge([[0,380],[120,417],[205,453],[421,479],[950,484],[1280,479],[1480,434],[1600,400]],'#14548b',34)
 c.save();c.translate(0,960);c.scale(1,-1);c.drawImage(canvas,0,0,1600,640);c.restore()
 gradient(480,160,'#e7f2ff55','#86c1f1a6','#3677ccea')
 for(let i=0;i<1900;i++){
  c.fillStyle=i%4?'#ffffff26':'#145caa17'
  c.fillRect(rand()*1600,480+rand()*160,rand()*65,rand()*1.3)
 }
 for(let i=0;i<230;i++){
  c.fillStyle='#fffde7a0';c.fillRect(1070+(rand()-.5)*rand()*180,480+rand()*160,rand()*32,1)
 }
 for(let i=0;i<7;i++){
  let x=136+rand()*114,y=174+rand()*64,w=4+rand()*8
  c.beginPath();c.moveTo(x-w,y-3);c.quadraticCurveTo(x-3,y-4,x,y);c.quadraticCurveTo(x+2,y-6,x+w,y-6);c.strokeStyle='#244e79';c.lineWidth=1.3;c.stroke()
 }
 const pixels=c.getImageData(0,0,2400,960)
 for(let i=0;i<pixels.data.length;i+=4){let n=(rand()-.5)*11;for(let j=0;j<3;j++)pixels.data[i+j]+=n}
 c.putImageData(pixels,0,0)
 canvas.className='scene';canvas.setAttribute('aria-hidden','true')
 $('vista').prepend(canvas)
 const mini=document.createElement('canvas');mini.width=960;mini.height=384
 mini.getContext('2d').drawImage(canvas,0,0,960,384)
 document.documentElement.style.setProperty('--film','url('+mini.toDataURL('image/jpeg',.92)+')')
}
panorama()
function tryPrice(){
 const n=+$('tryCost').value,example=report(parse(sampleText),800,40,n)
 $('tryValue').textContent='$'+n
 $('tryFee').textContent='$'+Math.ceil(example.quote/100)
 $('tryCost').style.setProperty('--fill',n/3+'%')
 $('reason').textContent=example.quote?'Charging $'+Math.ceil(example.quote/100)+' more protects your 40% profit margin.':'You can cover this edit and still keep at least 40% as profit.'
}
$('tryCost').oninput=tryPrice
tryPrice()
function route(){
 const active=location.hash||'#home'
 const dash=['#workspace','#pricing','#history','#scope','#models','#clients','#billing'].includes(active)
 $('clientsView').hidden=active!=='#clients'
 $('billingView').hidden=active!=='#billing'
 $('modelsView').hidden=active!=='#models'
 $('scopeView').hidden=active!=='#scope'
 $('overviewView').hidden=active!=='#workspace'
 $('pricingView').hidden=active!=='#pricing'
 $('historyView').hidden=active!=='#history'
 document.querySelectorAll('aside a').forEach(a=>a.classList.toggle('selected',a.hash===active))
 $('home').hidden=dash;$('studio').hidden=!dash
 document.title=dash?'Studio · Cutline':'Cutline · Pricing for AI video studios'
 const target=$(location.hash.slice(1))
 if(dash||!target)window.scrollTo(0,0)
 else target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
window.addEventListener('hashchange',route)
route()
