import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const url='http://127.0.0.1:4180/'
const browser=await chromium.launch({channel:'chrome'})
async function exercise(width){
 const page=await browser.newPage({viewport:{width,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(!r.url().startsWith(url))errors.push(r.url())})
 page.setDefaultTimeout(6000)
 await page.goto(url)
 await page.waitForSelector('.live')
 const canvas=page.locator('canvas')
 const slider=(id,value)=>page.locator('#'+id).evaluate((input,value)=>{
  input.value=value
  input.dispatchEvent(new Event('input',{bubbles:true}))
 },value)
 const capture=async()=>{
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  return (await canvas.screenshot()).toString('base64')
 }
 const initial=await capture()
 const views=new Set()
 for(const angle of [-15,0,45]){
  await slider('angle',angle)
  for(const name of ['Close-up','Medium','Full','Wide']){
   await page.getByRole('button',{name,exact:true}).click()
   assert.equal(await page.innerText('[aria-pressed=true]'),name)
   assert.equal(await page.inputValue('#angle'),String(angle))
   views.add(await capture())
  }
 }
 assert.equal(views.size,12)
 await page.click('#reset')
 assert.ok(initial===await capture(),'reset should restore original scene')
 await slider('bearing',90)
 const side=await capture()
 assert.ok(side!==initial)
 await slider('power',0)
 const ambient=await capture()
 assert.ok(ambient!==side)
 await slider('bearing',-90)
 assert.ok(ambient===await capture(),'direction should have no effect at zero intensity')
 await slider('power',200)
 assert.ok(ambient!==await capture())
 assert.equal(await page.inputValue('#bearing'),'-90')
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log(width,'passed camera, lighting, reset, local requests and layout')
 await page.close()
}
try{
 for(const width of [1360,390])await exercise(width)
 const page=await browser.newPage()
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 await page.goto(url)
 assert.match(await page.innerText('#status'),/WebGL 2/)
 assert(await page.isDisabled('#angle'))
 console.log('Unavailable graphics message passed')
}finally{await browser.close()}
