import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

export async function checkWorkspace(url) {
  const browser=await chromium.launch({channel:'chrome',args:process.env.CI ? ['--enable-unsafe-swiftshader'] : []})
  async function exercise(width){
   const page=await browser.newPage({viewport:{width,height:844},permissions:['clipboard-read','clipboard-write']})
   const errors=[]
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   page.on('pageerror',e=>errors.push(e.message))
   page.on('request',r=>{if(!r.url().startsWith(url))errors.push(r.url())})
   page.setDefaultTimeout(15000)
   await page.addInitScript(()=>{if(!localStorage.getItem('migration-seeded')){localStorage.setItem('explorer-saved',JSON.stringify([4]));localStorage.setItem('migration-seeded','yes')}})
   await page.goto(url)
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('explorer-saved'))),['low-angle'])
   const click=s=>page.click(s)
   assert.equal(await page.locator('article').count(),21)
   assert.equal(await page.locator('#domain').evaluate(el => el.tagName), 'SELECT')
   await page.selectOption('#domain','ui-ux')
   assert.equal(await page.locator('article').count(),2)
   const uiIds=await page.locator('article [data-open]').evaluateAll(els=>els.map(el=>el.dataset.open))
   assert.equal(new Set(uiIds).size,2)
   for(const id of uiIds){
    await page.click(`[data-open="${id}"]`)
    const diagram=page.locator('dialog .diagram')
    const before=await diagram.locator('svg').innerHTML()
    await diagram.locator('button').last().press('Enter')
    assert.notEqual(await diagram.locator('svg').innerHTML(),before)
    assert.equal(await diagram.locator('[aria-pressed=true]').count(),1)
    assert.equal(await page.locator('dialog [data-use], dialog .photo-link').count(),0)
    await page.keyboard.press('Escape')
   }
   await page.click(`[data-save="${uiIds[0]}"]`)
   await page.reload()
   await page.selectOption('#domain','ui-ux')
   assert.equal(await page.getAttribute(`[data-save="${uiIds[0]}"]`,'aria-pressed'),'true')
   await page.click('#saved')
   assert.equal(await page.locator('article').count(),1)
   await page.click('#saved')
   await page.fill('#search input','watercolor')
   assert.equal(await page.locator('article').count(),0)
   await page.fill('#search input','')
   await page.goto(url+'#explore/ui-ux')
   assert.equal(await page.inputValue('#domain'),'ui-ux')
   assert.equal(await page.locator('article').count(),2)
   await page.selectOption('#domain','image-composition')
   assert.equal(await page.locator('article').count(),21)
   for (const id of ['headroom','speaking-room','negative-space','leading-lines']) {
    await click(`article [data-open="${id}"]`)
    const state=page.locator('dialog .diagram')
    const before=await state.locator('svg').innerHTML()
    await state.locator('button').last().press('Enter')
    assert.notEqual(await state.locator('svg').innerHTML(),before)
    if(id === 'negative-space'){
      // Keep each bird plus its stroke outside the tower's x extent and above the sea.
      const clear = await state.locator('.bird').evaluateAll(birds => birds.length > 0 && birds.every(bird => {
        const {x,y,width,height} = bird.getBBox()
        return (x + width + 2 < 196 || x - 2 > 241) && y + height + 2 < 125
      }))
      assert(clear, 'The additional detail must stay in the sky')
    }
    assert.equal(await state.locator('[aria-pressed=true]').count(),1)
    assert.equal(await page.locator('dialog [data-use]').count(),0)
    assert(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth))
    await page.keyboard.press('Escape')
   }
   await click('[data-cat="camera-angle"]')
   assert.equal(await page.locator('article').count(),3)
   await click('[data-open="low-angle"]')
   await click('dialog summary')
   await click('dialog [data-open="eye-level"]')
   await click('dialog [data-compare]')
   assert.equal(await page.locator('.pairs button').count(),3)
   await page.keyboard.press('Escape')
   await click('[data-save="low-angle"]')
   await click('[data-save="low-angle"]')
   await page.reload()
   await click('#saved')
   assert.equal(await page.locator('article').count(),1)
   await click('#saved')
   await page.fill('#search input','watercolor')
   assert.equal(await page.locator('article').count(),1)
   await click('[data-open="watercolor"]')
   await click('[data-use]')
   await page.waitForSelector('#compose canvas[data-ready]')
   assert.match(await page.innerText('#description'),/watercolor/)
   await click('#clear')
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   const initialPrompt=await page.innerText('#description')
   for(const i of ['wide-shot','high-angle','golden-hour','pixel-art'])await click('[data-choice="'+i+'"]')
   const prompt=await page.innerText('#description')
   for(const part of ['wide shot','high angle','golden hour','pixel art'])assert(prompt.includes(part))
   await click('#copy')
   await page.waitForSelector('#copy:has-text("Copied")')
   assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),prompt)
   await click('#clear')
   assert.equal(await page.innerText('#description'),initialPrompt)
   if(width>900){
    const result=await page.evaluate(()=>{
     const terms=['close-up','medium shot','full shot','wide shot','low angle','eye level','high angle','soft daylight','golden hour','backlighting','photorealism','watercolor','pixel art','low-poly 3D']
     const ids=['close-up','medium-shot','full-shot','wide-shot','low-angle','eye-level','high-angle','soft-daylight','golden-hour','backlighting','photorealism','watercolor','pixel-art','low-poly-3d']
     const pixels=new Set(),texts=new Set(),times=[]
     for(let a=0;a<4;a++)for(let b=4;b<7;b++)for(let c=7;c<10;c++)for(let d=10;d<14;d++){
      const indices=[a,b,c,d]
      for(const i of indices){
       const el=document.querySelector('[data-choice="'+ids[i]+'"]')
       if(el.getAttribute('aria-pressed')==='true')continue
       const start=performance.now()
       el.click()
       times.push(performance.now()-start)
      }
      const prompt=document.querySelector('#description').textContent
      const actual=[...document.querySelectorAll('[data-choice][aria-pressed=true]')].map(el=>el.dataset.choice)
      if(String(actual)!==String(indices.map(i=>ids[i]))||indices.some(i=>!prompt.includes(terms[i])))throw Error(indices)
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

   await click('[data-choice="wide-shot"]')
   await click('[data-choice="high-angle"]')
   await click('#transfer')
   await page.waitForSelector('.live')
   assert.equal(await page.inputValue('#angle'),'30')
   assert.equal(await page.innerText('#shots [aria-pressed=true]'),'Wide')
   await click('#reset')

   const canvas=page.locator('#studio canvas')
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
     assert.equal(await page.innerText('#shots [aria-pressed=true]'),name)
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
   await click('#reset')
   let previous=initial
   for(const [id,n] of [['horizontal',.55],['depth',-.75],['rotation',65]]){
    await slider(id,n)
    const next=await capture()
    assert.ok(next!==previous,id)
    previous=next
    assert.equal(await page.inputValue('#angle'),'0')
    assert.equal(await page.innerText('#shots [aria-pressed=true]'),'Full')
   }
   await slider('angle',20)
   await click('#shots button:last-child')
   assert.deepEqual(await page.locator('#studio section:last-child input').evaluateAll(els=>els.map(el=>el.valueAsNumber)),[.55,-.75,65])
   await click('#grid')
   assert(await page.isVisible('#thirds'))
   await click('header nav a[href="#compose"]')
   assert.match(await page.innerText('#description'),/wide shot/)
   await click('header nav a[href="#studio"]')
   assert.equal(await page.inputValue('#rotation'),'65')
   await click('#reset')
   assert(await page.isHidden('#thirds'))
   assert.ok(initial===await capture(),'robot reset')
   await slider('rotation',35)
   for(const [id,control,values] of [['rule-of-thirds','horizontal',[0,.8]],['side-lighting','bearing',[0,90,180]],['relative-size','depth',[-1,.5]]]){
    await click('header nav a[href="#explore"]')
    if(id==='rule-of-thirds')assert.equal(await page.inputValue('#search input'),'watercolor')
    await page.fill('#search input','')
    await click('article a[href="#studio/'+id+'"]')
    await page.waitForSelector('.lesson-panel:not([hidden])')
    assert(await page.isEnabled('#'+control))
    assert(await page.isDisabled('#angle'))
    const settings=()=>page.locator('#studio input[type=range]').evaluateAll(els=>els.map(el=>[el.id,el.value,el.disabled]))
    const base=await settings()
    assert.deepEqual(base.filter(row=>!row[2]).map(row=>row[0]),[control])
    const before=await capture()
    await page.locator('.lesson-options button').nth(1).click()
    assert.equal(Number(await page.inputValue('#'+control)),values[1])
    assert.ok(await capture()!==before,id)
    assert.deepEqual((await settings()).filter(row=>row[0]!==control),base.filter(row=>row[0]!==control))
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(id==='side-lighting'){
     await page.locator('.lesson-options button').last().click()
     assert.equal(await page.inputValue('#bearing'),'180')
    }
    await click('#reset')
    assert.equal(Number(await page.inputValue('#'+control)),values[0])
    await click('.lesson-panel a[href="#studio"]')
    await page.waitForSelector('.lesson-panel[hidden]',{state:'attached'})
    assert.equal(await page.inputValue('#rotation'),'35')
   }
   await click('header nav a[href="#explore"]')
   assert.equal(await page.inputValue('#search input'),'')
   await page.fill('#search input','')
   for(const id of ['rule-of-thirds','side-lighting','relative-size'])assert.equal(await page.locator('article a[href="#studio/'+id+'"]').count(),1)
   for(const id of ['rule-of-thirds','side-lighting','relative-size']){
    await click('[data-open="'+id+'"]')
    assert(await page.locator('dialog dl').count())
    assert(await page.locator('dialog a[target="_blank"]').count())
    assert.equal(await page.locator('dialog [data-use]').count(),0)
    await page.keyboard.press('Escape')
   }
   await click('[data-save="relative-size"]')
   await page.reload()
   await click('#saved')
   assert.equal(await page.locator('article').count(),2)
   assert.equal(await page.getAttribute('[data-save="relative-size"]','aria-pressed'),'true')
   await click('#saved')
   await click('[data-open="full-shot"]')
   await click('dialog [data-open="rule-of-thirds"]')
   await click('dialog a[href="#studio/rule-of-thirds"]')
   await page.waitForSelector('.lesson-panel:not([hidden])')
   assert(await page.isVisible('#thirds'))
   await click('header nav a[href="#explore"]')
   await click('[data-open="full-shot"]')
   await click('.photo-link')
   await page.waitForFunction(()=>[...document.querySelectorAll('#reference img')].every(img=>img.naturalWidth>0))
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   assert.deepEqual(errors,[])
   console.log(width,'passed camera, lighting, reset, local requests and layout')
   await page.close()
  }
  try{
   for(const width of [1360,390])await exercise(width)
   const page=await browser.newPage()
   await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
   await page.goto(url+'#studio/side-lighting')
   await page.waitForSelector('.lesson-options button:disabled')
   assert.match(await page.innerText('#status'),/WebGL 2/)
   assert(await page.isVisible('.lesson-panel'))
   await page.click('.lesson-panel a[href="#studio"]')
   await page.click('header nav a[href="#explore"]')
   await page.click('[data-cat="camera-angle"]')
   assert.match(await page.innerText('#status'),/WebGL 2/)
   assert(await page.isDisabled('#angle'))
   console.log('Unavailable graphics message passed')
  }finally{await browser.close()}
}
