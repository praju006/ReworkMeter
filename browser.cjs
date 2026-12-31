const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:1350,height:920}})
p.on('pageerror',x=>console.error(x));p.on('dialog',d=>d.accept());p.setDefaultTimeout(3500)
await p.goto(process.env.TEST_URL||'http://127.0.0.1:4570');await p.waitForSelector('#summary .money')
const see=async (sel,re)=>assert.match(await p.innerText(sel),re)
await see('#verdict',/100.00/)
await p.screenshot({animations:'disabled',path:'preview.png'})
await p.click('#quote');await p.screenshot({animations:'disabled',path:'quote.png'});assert.doesNotMatch(await p.inputValue('#draft'),/margin|390|140|40%/);await p.click('#cancel')
await p.fill('#extra','90');await see('#verdict',/Remaining cost allowance/)
await p.click('text=＋ Project');await p.fill('#fname','Test project');await p.fill('#ffee','800');await p.click('form .dark')
await p.setInputFiles('#file','sample.csv');await see('#msg',/Imported/).catch(async()=>{await p.waitForSelector('text=Imported 6')})
await p.setInputFiles('#file','sample.csv');await p.waitForSelector('text=Duplicate event')
await p.reload();await see('#summary',/390.00/)
await p.locator('td button').last().click();await p.selectOption('#foutcome','Review');await p.click('form .dark');await see('#summary',/2 \/ 3 accepted/)
await p.setViewportSize({width:390,height:820})
assert.equal(await p.evaluate(()=>document.body.scrollWidth),390)
console.log('Browser checks passed')
}finally{await b.close()}
})()


