// Optional check against the local prototype. Requires playwright-core and Chrome.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
async function check(browser,width){
 const page=await browser.newPage({viewport:{width,height:850},permissions:['clipboard-read','clipboard-write']})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(3500)
 await page.goto('http://127.0.0.1:4173/')
 const click=s=>page.click(s)
 assert.equal(await page.locator('article').count(),14)
 await click('[data-cat="1"]')
 assert.equal(await page.locator('article').count(),3)
 await click('[data-open="4"]')
 await click('summary')
 await click('dialog [data-open="5"]')
 await click('dialog [data-compare]')
 assert.equal(await page.locator('.pairs button').count(),3)
 await page.keyboard.press('Escape')
 await click('[data-save="4"]')
 await page.reload()
 await click('#saved')
 assert.equal(await page.locator('article').count(),1)
 await click('#saved')
 await page.fill('input','watercolor')
 assert.equal(await page.locator('article').count(),1)
 await click('.mode')
 await page.waitForFunction(()=>typeof ready!=='undefined'&&ready)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const initial=await page.innerText('#description')
 for(const i of [3,6,8,12])await click('[data-choice="'+i+'"]')
 const prompt=await page.innerText('#description')
 for(const part of ['wide shot','high angle','golden hour','pixel art'])assert(prompt.includes(part))
 await click('#copy')
 await page.waitForSelector('#copy:has-text("Copied")')
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),prompt)
 await click('#reset')
 assert.equal(await page.innerText('#description'),initial)
 if(width>900){
  const result=await page.evaluate(()=>{
   const pixels=new Set(),texts=new Set(),times=[]
   for(let a=0;a<4;a++)for(let b=4;b<7;b++)for(let c=7;c<10;c++)for(let d=10;d<14;d++){
    const indices=[a,b,c,d]
    for(const i of indices){
     const el=document.querySelector('[data-choice="'+i+'"]')
     if(el.getAttribute('aria-pressed')==='true')continue
     const start=performance.now()
     el.click()
     times.push(performance.now()-start)
    }
    const prompt=document.querySelector('#description').textContent
    const actual=[...document.querySelectorAll('[data-choice][aria-pressed=true]')].map(el=>+el.dataset.choice)
    if(String(actual)!==String(indices)||phrases.some((s,i)=>prompt.includes(s)!==indices.includes(i)))throw Error(indices)
    texts.add(prompt)
    const data=document.querySelector('canvas').getContext('2d').getImageData(0,0,768,512).data
    let h=0
    for(let k=0;k<data.length;k+=37)h=(Math.imul(h,31)+data[k])|0
    pixels.add(h)
   }
   times.sort((a,b)=>a-b)
   return [pixels.size,texts.size,times[Math.floor(times.length*.95)]]
  })
  console.log('Distinct pixel samples, prompts, p95 click handler ms',result)
  assert.deepEqual(result.slice(0,2),[144,144])
 }
 await click('.mode')
 await page.waitForSelector('article')
 assert.equal(await page.locator('article').count(),14)
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
}
chromium.launch({channel:'chrome'}).then(async browser=>{
 try{for(const width of [1280,390])await check(browser,width)}
 finally{await browser.close()}
})
