import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFileSync,rmSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {build,preview} from 'vite'
import {copyProject} from './copy.js'
import {search} from '../src/shared/search.js'
import {matcher} from '../src/shared/meaning.js'
import {embedder} from '../scripts/model.js'
import {checkMoving} from './moving.js'
import {areaRecords,idsIn,addedTo,originalAreas} from './expected.js'

// What the pages must show comes from legacy-entries.json, the contracts and areas.json, not from the generated library.
const image='image-composition'
const areas=areaRecords.map(area=>area.id)
const full=areas.filter(id=>idsIn(id).length), later=areas.filter(id=>!idsIn(id).length)
const total=id=>idsIn(id).length
// Entries of each image category that came before contracts, and how many of them a comparison shows.
const legacyImage={'shot-size':4,'camera-angle':3,arrangement:5,depth:1,lighting:4,'rendering-style':4}
const comparedImage={'shot-size':4,'camera-angle':3,lighting:3,'rendering-style':4}
const imageTotal=category=>(legacyImage[category]||0)+addedTo(category).length
const sorted=list=>[...list].sort()
// Defects found by soft checks are collected, so that one does not hide the checks after it.
const defects=[]
async function soft(label,fn){
  try{await fn()}catch(error){
    defects.push(label+' :: '+error.message.split('\n')[0])
    console.log('DEFECT',defects.at(-1))
  }
}

// Independent groups, so that each can run in its own browser at the same time.
export const suites={explore:checkExplore,search:checkLoading,entries:checkEntries}
export async function runSuite(name,url){
  const browser=await chromium.launch({channel:'chrome',args:process.env.CI ? ['--enable-unsafe-swiftshader'] : []})
  try{await suites[name](browser,url)}finally{await browser.close()}
}
export {defects}
async function part(label,fn){
  const started=Date.now()
  try{await fn()}catch(error){
    defects.push(label+' stopped :: '+error.stack.split('\n').filter(line=>!/node_modules/.test(line)).slice(0,12).join('\n'))
    console.log('STOPPED',defects.at(-1))
  }
  console.log('part',label,Math.round((Date.now()-started)/1000),'s')
}
async function checkLoading(browser,url){
  await part('search',()=>checkSearch(browser,url))
  await part('shared records',()=>checkSharedRecords(browser))
}
async function checkEntries(browser,url){
  await part('screen parts',()=>checkParts(browser,url))
  await checkMoving(browser,url,part,soft,closeEntry,reload)
}
async function checkExplore(browser,url){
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
   const articles=()=>page.locator('article').count()
   const hash=()=>page.evaluate(()=>location.hash)
   const query=()=>page.inputValue('#search input')
   const title=()=>page.innerText('#explore #intro h1')
   const fits=async label=>{
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sideways scroll '+label)
    if(await page.locator('dialog[open]').count())
     assert(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth),'dialog scroll '+label)
   }
   const at=async(route,heading)=>{
    await page.waitForFunction(([route,heading])=>location.hash===route&&document.querySelector('#intro h1')?.textContent===heading,[route,heading])
    await fits(route)
   }
   const go=async(route,heading)=>{await page.goto(url+route);await at(route,heading)}
   // Closing an entry steps back in history, which happens after the key. Wait for the address.
   const escape=()=>closeEntry(page)
   const frames=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
   const scrollTo=async selector=>{
    await page.locator(selector).evaluate(el=>el.scrollIntoView({block:'center'}))
    await frames()
    return page.evaluate(()=>scrollY)
   }
   const scrolled=async y=>{await frames();await page.waitForFunction(y=>Math.abs(scrollY-y)<2,y,{timeout:3000})}
   // Fills the search box and waits until the list has stopped changing.
   const find=async text=>{
    await page.fill('#search input',text)
    await page.evaluate(()=>new Promise(done=>{
     let timer
     const finish=()=>{observer.disconnect();done()}
     const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(finish,700)})
     observer.observe(document.querySelector('#gallery'),{childList:true})
     timer=setTimeout(finish,700)
    }))
    await page.waitForFunction(()=>document.querySelector('#intro h1').textContent==='Search results')
   }
   const headingFocused=(view='explore')=>page.waitForFunction(view=>document.activeElement.matches('#'+view+' h1'),view,{timeout:3000})
   // Fresh start, without a fragment. Leaving a search by a link to the start page must work here too.
   await page.waitForSelector('#intro h1')
   assert.equal(await hash(),'')
   await find('watercolor')
   assert.equal(await title(),'Search results')
   await click('.brand')
   await soft(width+' px: first visit, search, then the brand link keeps the search results',async()=>{
    await page.waitForFunction(()=>!document.querySelector('#search input').value&&
     document.querySelector('#intro h1').textContent!=='Search results',null,{timeout:3000})
   })
   await page.fill('#search input','')

   // Start page: all areas, planned ones marked.
   await go('#explore','Find the word for what you mean')
   assert.deepEqual(originalAreas.filter(id=>!areas.includes(id)),[])
   for(const id of areas)assert(await page.locator('#gallery a[href="#explore/'+id+'"]').first().isVisible(),id)
   assert.equal(await page.locator('#gallery .area').count(),full.length)
   assert.equal(await page.locator('#gallery .later li').count(),later.length)
   if(later.length)assert.match(await page.innerText('#gallery .later'),/Planned areas[\s\S]*no concepts yet/)
   assert.equal(await page.locator('#areas > ul > li').count(),full.length)
   assert.deepEqual(await page.locator('#areas > ul > li > a .count').allTextContents(),full.map(id=>String(total(id))))
   assert.equal(await page.locator('#areas .planned li').count(),later.length)
   if(later.length)assert.equal(await page.locator('#areas .planned').isVisible(),width>820)
   assert.equal(await page.locator('a[href="#compose"]:visible, a[href="#studio"]:visible').count(),0)

   for(const id of later){
    const name=await page.locator('#gallery .later a[href="#explore/'+id+'"]').innerText()
    await go('#explore/'+id,name)
    assert.equal(await articles(),0)
    assert.equal(await page.locator('#intro .tabs').count(),0)
    assert.match(await page.innerText('#gallery'),/Draft categories[\s\S]*no concepts yet/)
    assert(await page.locator('#gallery .outline li').count()>0)
    await reload(page)
    await at('#explore/'+id,name)
    await go('#explore','Find the word for what you mean')
   }

   // Area and category addresses, Back and reload.
   await click('#areas a[href="#explore/ui-ux"]')
   await at('#explore/ui-ux','UI/UX')
   assert.equal(await articles(),total('ui-ux'))
   assert.equal(await page.locator('#intro .tabs, #gallery a[href="#compose"], #gallery a[href^="#studio"]').count(),0)
   const uiIds=await page.locator('article [data-open]').evaluateAll(els=>els.map(el=>el.dataset.open))
   assert.deepEqual(sorted(uiIds),sorted(idsIn('ui-ux')))
   for(const id of uiIds){
    await page.click(`article [data-open="${id}"]`)
    await page.locator('dialog .frames li').nth(3).waitFor()
    assert.equal(await page.locator('dialog .stage .pic.scene svg').count(),1,id)
    assert.equal(await page.locator('dialog [data-use], dialog .photo-link').count(),0)
    await fits(id)
    await escape()
   }
   await click('#gallery h2 a[href="#explore/ui-ux/accessible-color"]')
   await at('#explore/ui-ux/accessible-color','Accessible color')
   assert.equal(await articles(),2+addedTo('accessible-color').length)
   await reload(page)
   await at('#explore/ui-ux/accessible-color','Accessible color')
   await page.goBack()
   await at('#explore/ui-ux','UI/UX')
   await page.goBack()
   await at('#explore','Find the word for what you mean')
   await page.goForward()
   await at('#explore/ui-ux','UI/UX')
   await page.click(`[data-save="${uiIds[0]}"]`)
   await reload(page)
   await at('#explore/ui-ux','UI/UX')
   assert.equal(await page.getAttribute(`[data-save="${uiIds[0]}"]`,'aria-pressed'),'true')

   // One saved page for all areas.
   await click('#saved')
   await at('#explore/saved','Saved concepts')
   assert.equal(await articles(),2)
   assert.deepEqual(await page.locator('#gallery h2').allInnerTexts(),['Image composition','UI/UX'])
   assert.equal(await page.locator('article .place').count(),2)
   assert.equal(await page.getAttribute('#saved','aria-current'),'page')
   await reload(page)
   await at('#explore/saved','Saved concepts')
   assert.equal(await articles(),2)
   await page.goBack()
   await at('#explore/ui-ux','UI/UX')

   // Search covers all areas from any page.
   await find('watercolor')
   assert.equal(await articles(),1)
   assert.equal(await page.innerText('article .place'),'Image composition, Rendering style')
   await find('only the color tells you the status')
   assert.equal(await page.locator('article [data-open]').first().getAttribute('data-open'),'use-of-color')
   await find('whole body in the picture')
   assert.equal(await page.locator('article [data-open]').first().getAttribute('data-open'),'full-shot')
   assert.match(await page.innerText('#result-status'),/in all areas/)
   await fits('search')
   await find('watercolor spaceship')
   assert.match(await page.innerText('#result-status'),/closest concepts/)
   assert.equal(await page.locator('article [data-open]').first().getAttribute('data-open'),'watercolor')
   await find('qzxv blorf')
   assert.equal(await articles(),0)
   assert.match(await page.innerText('#result-status'),/No concept matches/)
   await click('[data-clear]')
   assert.equal(await query(),'')
   assert.equal(await title(),'UI/UX')
   // A link to the current address fires no hashchange, but must still leave the search.
   for(const link of ['#areas a[href="#explore/ui-ux"]','#areas > a[href="#explore"]']){
    if(link.endsWith('"#explore"]'))await go('#explore','Find the word for what you mean')
    const heading=await title(),route=await hash()
    await find('watercolor')
    await click(link)
    await at(route,heading)
    assert.equal(await query(),'')
   }
   await click('#saved')
   await at('#explore/saved','Saved concepts')
   await find('watercolor')
   await click('#saved')
   await at('#explore/saved','Saved concepts')
   assert.equal(await query(),'')
   // A link to another address also leaves it.
   await find('watercolor')
   await click('#areas a[href="#explore/'+image+'"]')
   await at('#explore/'+image,'Image composition')
   assert.equal(await query(),'')
   assert.equal(await articles(),total(image))
   assert.deepEqual(await page.locator('#intro .tabs a').allInnerTexts(),['Concepts','Composer','3D studio'])

   // Keyboard: slash, links, cards, dialog focus and bookmarks.
   await page.keyboard.press('/')
   assert(await page.evaluate(()=>document.activeElement.matches('#search input')))
   await page.keyboard.press('Tab')
   assert(await page.evaluate(()=>document.activeElement.matches('#saved')))
   await page.keyboard.press('Tab')
   assert(await page.evaluate(()=>document.activeElement.matches('#motion')))
   await page.keyboard.press('Tab')
   assert(await page.evaluate(()=>document.activeElement.matches('#areas > a')))
   await page.focus('#areas a[href="#explore/'+image+'/depth"]')
   await page.keyboard.press('Enter')
   await at('#explore/'+image+'/depth','Depth')
   assert(await page.evaluate(()=>document.activeElement.matches('#areas a[aria-current]')),'focus stays on the chosen category')
   await page.focus('article [data-open]')
   await page.keyboard.press('Enter')
   assert(await page.evaluate(()=>document.activeElement.matches('dialog [data-close]')))
   await escape()
   await page.waitForFunction(()=>document.activeElement.matches('article [data-open="relative-size"]'))
   // The dialog close event is queued. Let it run before the next key.
   await frames()
   await page.keyboard.press('Tab')
   assert(await page.evaluate(()=>document.activeElement.matches('[data-copy="relative-size"]')))
   await page.keyboard.press('Tab')
   assert(await page.evaluate(()=>document.activeElement.matches('[data-save="relative-size"]')))
   for(const pressed of ['true','false']){
    await page.keyboard.press('Enter')
    assert.equal(await page.getAttribute('[data-save="relative-size"]','aria-pressed'),pressed)
    assert(await page.evaluate(()=>document.activeElement.matches('[data-save="relative-size"]')))
   }
   // On a narrow screen the chosen category must be inside the visible part of its row.
   for(const [category,name] of [['rendering-style','Rendering style'],['shot-size','Shot size']]){
    await go('#explore/'+image+'/'+category,name)
    assert(await page.evaluate(()=>{
     const link=document.querySelector('#areas .categories a[aria-current]').getBoundingClientRect()
     return link.left>=0&&link.right<=innerWidth
    }),category+' is out of view')
   }

   // Back closes a dialog. Dialog breadcrumbs work, also when they point to the current page.
   await click('[data-open="close-up"]')
   await page.goBack()
   await at('#explore/'+image+'/shot-size','Shot size')
   assert.equal(await page.locator('dialog[open]').count(),0)
   await go('#explore/'+image+'/rendering-style','Rendering style')
   await click('[data-open="watercolor"]')
   await click('dialog .top a[href="#explore/'+image+'/rendering-style"]')
   assert.equal(await page.locator('dialog[open]').count(),0)
   await click('[data-open="watercolor"]')
   await click('dialog .top a[href="#explore/'+image+'"]')
   await at('#explore/'+image,'Image composition')
   assert.equal(await page.locator('dialog[open]').count(),0)

   // A dialog link leaves a search too.
   await find('watercolor')
   await click('[data-open="watercolor"]')
   await click('dialog .top a[href="#explore/'+image+'/rendering-style"]')
   await at('#explore/'+image+'/rendering-style','Rendering style')
   assert.equal(await query(),'')

   // Links open at the top and move focus to the heading. Back and Forward restore the scroll position.
   const depthLink='#gallery h2 a[href="#explore/'+image+'/depth"]'
   await go('#explore/'+image,'Image composition')
   let y=await scrollTo(depthLink)
   assert(y>0)
   await page.focus(depthLink)
   await page.keyboard.press('Enter')
   await at('#explore/'+image+'/depth','Depth')
   await scrolled(0)
   await headingFocused()
   await page.goBack()
   await at('#explore/'+image,'Image composition')
   await scrolled(y)
   await page.goForward()
   await at('#explore/'+image+'/depth','Depth')
   await scrolled(0)
   await page.goBack()
   await scrolled(y)
   await page.locator('.brand').evaluate(el=>el.click())
   await at('#explore','Find the word for what you mean')
   await scrolled(0)
   const homeY=await scrollTo('#gallery .later')
   assert(homeY>0)
   await page.goBack()
   await at('#explore/'+image,'Image composition')
   await scrolled(y)
   await page.goForward()
   await at('#explore','Find the word for what you mean')
   await scrolled(homeY)
   // A link to the current address must not change what the next Back does.
   await go('#explore/'+image,'Image composition')
   y=await scrollTo(depthLink)
   await click(depthLink)
   await at('#explore/'+image+'/depth','Depth')
   await click('#areas a[href="#explore/'+image+'/depth"]')
   await page.goBack()
   await at('#explore/'+image,'Image composition')
   await soft(width+' px: after a link to the current address, Back does not restore the scroll position',()=>scrolled(y))

   // Every category page holds its concepts once. Comparisons use only matching artwork.
   const seen=[]
   for(const {id:category,title:name} of areaRecords.find(area=>area.id===image).categories){
    const count=imageTotal(category), compared=comparedImage[category]||0
    await go('#explore/'+image+'/'+category,name)
    assert.equal(await articles(),count,category)
    seen.push(...await page.locator('article [data-open]').evaluateAll(els=>els.map(el=>el.dataset.open)))
    assert.equal(await page.locator('#gallery [data-compare]').count(),compared?1:0,category)
    assert.equal(await page.locator('#gallery .photo-link').count(),category==='shot-size'?1:0)
    if(compared){
     await click('#gallery [data-compare]')
     assert.equal(await page.locator('.pairs button').count(),compared,category)
     // A member without sheet artwork is offered as a link.
     assert.equal(await page.locator('dialog .links button').count(),count-compared,category)
     if(category==='lighting'){
      assert.deepEqual(await page.locator('.pairs button').allInnerTexts(),['Soft daylight','Golden hour','Backlighting'])
      assert(await page.locator('.pairs .pic').evaluateAll(pics=>pics.length===3&&pics.every(pic=>pic.style.backgroundImage.includes('/light.png'))))
      await page.locator('dialog .links button:text-is("Side lighting")').press('Enter')
      assert.equal(await page.innerText('dialog h2'),'Side lighting')
     }
     await fits(category+' comparison')
     await escape()
    }
   }
   assert.deepEqual(sorted(seen),sorted(idsIn(image)))
   await go('#explore/'+image+'/lighting','Lighting')
   await click('[data-open="side-lighting"]')
   assert.equal(await page.locator('dialog [data-compare]').count(),0)
   await escape()
   const photo=async()=>{
    await page.waitForFunction(()=>{const all=[...document.querySelectorAll('dialog[open] .pairs img')];return all.length===2&&all.every(img=>img.naturalWidth>0)})
    await fits('photo comparison')
    await escape()
   }
   await go('#explore/'+image+'/shot-size','Shot size')
   await click('#gallery .photo-link')
   await photo()
   for(const id of ['close-up','full-shot']){
    await click('[data-open="'+id+'"]')
    await click('dialog .photo-link')
    await photo()
   }
   await go('#explore/'+image,'Image composition')
   for (const id of ['rule-of-thirds','headroom','speaking-room','negative-space','leading-lines','relative-size','side-lighting']) {
    await click(`article [data-open="${id}"]`)
    await page.locator('dialog .frames li').nth(3).waitFor()
    assert.equal(await page.locator('dialog .stage .pic.scene svg').count(),1,id)
    assert.equal(await page.locator('dialog [data-use]').count(),0)
    await fits(id)
    await escape()
   }
   await click('#areas a[href="#explore/image-composition/camera-angle"]')
   await at('#explore/image-composition/camera-angle','Camera angle')
   assert.equal(await articles(),imageTotal('camera-angle'))
   await click('[data-open="low-angle"]')
   await click('dialog summary')
   await click('dialog [data-open="eye-level"]')
   await click('dialog [data-compare]')
   assert.equal(await page.locator('.pairs button').count(),3)
   await escape()
   await click('[data-save="low-angle"]')
   assert.equal(await page.getAttribute('[data-save="low-angle"]','aria-pressed'),'false')
   await click('[data-save="low-angle"]')
   await reload(page)
   await click('#saved')
   await at('#explore/saved','Saved concepts')
   assert.equal(await articles(),2)
   await go('#explore','Find the word for what you mean')
   await find('watercolor')
   assert.equal(await articles(),1)
   await click('[data-open="watercolor"]')
   await click('[data-use]')
   await page.waitForSelector('#compose canvas[data-ready]')
   assert.equal(await query(),'','opening Composer clears the search')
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
   assert.equal(await page.getAttribute('#studio .tabs a[href="#studio"]','aria-current'),'page')
   await fits('studio')
   await click('#studio .tabs a[href="#compose"]')
   assert.match(await page.innerText('#description'),/wide shot/)
   assert.equal(await page.getAttribute('#compose .tabs a[href="#compose"]','aria-current'),'page')
   await fits('composer')
   await click('#compose .tabs a[href="#studio"]')
   assert.equal(await page.inputValue('#rotation'),'65')
   await click('#reset')
   assert(await page.isHidden('#thirds'))
   assert.ok(initial===await capture(),'robot reset')
   await slider('rotation',35)
   for(const [id,control,values] of [['rule-of-thirds','horizontal',[0,.8]],['side-lighting','bearing',[0,90,180]],['relative-size','depth',[-1,.5]]]){
    if(id==='rule-of-thirds'){
     await click('.brand')
     await at('#explore','Find the word for what you mean')
     assert.equal(await query(),'')
     await headingFocused()
     await click('#areas a[href="#explore/image-composition"]')
    }else await click('#studio .tabs a[href="#explore/image-composition"]')
    await at('#explore/image-composition','Image composition')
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
   await click('#studio .back')
   await at('#explore/image-composition','Image composition')
   assert.equal(await query(),'')
   for(const id of ['rule-of-thirds','side-lighting','relative-size'])assert.equal(await page.locator('article a[href="#studio/'+id+'"]').count(),1)
   for(const id of ['rule-of-thirds','side-lighting','relative-size']){
    await click('[data-open="'+id+'"]')
    assert(await page.locator('dialog dl').count())
    assert(await page.locator('dialog a[target="_blank"]').count())
    assert.equal(await page.locator('dialog [data-use]').count(),0)
    await escape()
   }
   await click('[data-save="relative-size"]')
   await reload(page)
   await click('#saved')
   await at('#explore/saved','Saved concepts')
   assert.equal(await articles(),3)
   assert.equal(await page.getAttribute('[data-save="relative-size"]','aria-pressed'),'true')
   await click('[data-save="relative-size"]')
   assert.equal(await articles(),2)
   await go('#explore/image-composition','Image composition')
   await click('[data-open="full-shot"]')
   await click('dialog [data-open="rule-of-thirds"]')
   await click('dialog a[href="#studio/rule-of-thirds"]')
   await page.waitForSelector('.lesson-panel:not([hidden])')
   assert(await page.isVisible('#thirds'))
   await click('#studio .back')
   await click('[data-open="full-shot"]')
   await click('.photo-link')
   await photo()

   // Typing in the search box from a tool opens the results, keeps focus, and Back returns to the tool.
   for(const tool of ['compose','studio']){
    await go('#explore/image-composition','Image composition')
    await click('#intro .tabs a[href="#'+tool+'"]')
    await page.waitForSelector('#'+tool+':not([hidden])')
    assert.equal(await query(),'')
    await click('#search input')
    await page.keyboard.type('golden hour')
    await at('#explore','Search results')
    await soft(width+' px: typing a search from '+tool+' loses focus after the first letter',async()=>{
     assert.equal(await query(),'golden hour')
     assert(await page.evaluate(()=>document.activeElement.matches('#search input')),'search box lost focus')
    })
    await find('golden hour')
    assert.equal(await page.locator('article [data-open]').first().getAttribute('data-open'),'golden-hour')
    await page.goBack()
    await page.waitForSelector('#'+tool+':not([hidden])')
    assert.equal(await hash(),'#'+tool)
    assert.equal(await query(),'','opening a tool clears the search box')
    await page.focus('#'+tool+' .back')
    await page.keyboard.press('Enter')
    await at('#explore/image-composition','Image composition')
    assert.equal(await query(),'')
    await soft(width+' px: following the back link on '+tool+' does not move focus to the heading',()=>headingFocused())
   }
   // Results of a search typed in a tool start at the top, whatever the start page was scrolled to.
   await go('#explore','Find the word for what you mean')
   assert(await scrollTo('#gallery .later')>0)
   await page.locator('#gallery').evaluate(()=>{location.hash='compose'})
   await page.waitForSelector('#compose:not([hidden])')
   await click('#search input')
   await page.keyboard.type('camera')
   await at('#explore','Search results')
   await soft(width+' px: a search typed in Composer opens the results scrolled down',()=>scrolled(0))

   // The Saved link is complete when the app opens directly on a tool.
   for(const tool of ['compose','studio']){
    await page.goto(url+'#'+tool)
    await reload(page)
    await page.waitForSelector('#'+tool+':not([hidden])')
    const total=await page.evaluate(()=>JSON.parse(localStorage.getItem('explorer-saved')).length)
    assert(total>0)
    assert.match(await page.innerText('#saved'),new RegExp('^\\s*Saved\\s+'+total+'$'))
    assert.equal(await page.getAttribute('#saved','aria-label'),'Saved concepts, '+total)
   }
   assert.deepEqual(errors,[])
   console.log(width,'passed camera, lighting, reset, local requests and layout')
   await page.close()
  }
  for(const width of [1360,390])await part('explore '+width,()=>exercise(width))
  await part('without WebGL',async()=>{
   const page=await browser.newPage()
   page.setDefaultTimeout(15000)
   await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
   await page.goto(url+'#studio/side-lighting')
   await page.waitForSelector('.lesson-options button:disabled')
   assert.match(await page.innerText('#status'),/WebGL 2/)
   assert(await page.isVisible('.lesson-panel'))
   await page.click('.lesson-panel a[href="#studio"]')
   await page.click('#studio .tabs a[href="#explore/image-composition"]')
   await page.click('#areas a[href="#explore/image-composition/camera-angle"]')
   await page.waitForSelector('#intro h1:text-is("Camera angle")')
   assert.equal(await page.locator('article').count(),imageTotal('camera-angle'))
   assert.match(await page.innerText('#status'),/WebGL 2/)
   assert(await page.isDisabled('#angle'))
   await page.close()
  })
}

// The address changes a moment before the app hears of it. A test that acts in between is faster than any person,
// and then meets the known double step back. So wait for the history step to arrive. Between two equal
// addresses there is popstate only, so that is the event to wait for.
async function closeEntry(page){
  await page.evaluate(()=>{window.left=history.state?.depth&&location.hash.split('/').length>3
    ?new Promise(done=>addEventListener('popstate',()=>setTimeout(done,50),{once:true})):null})
  await page.keyboard.press('Escape')
  await page.evaluate(()=>window.left)
  await page.waitForFunction(()=>!document.querySelector('dialog[open]')&&!(location.hash.startsWith('#explore/')&&location.hash.split('/').length>3))
}

// A person cannot click before the page has painted. Chrome was seen to drop a click that came earlier.
async function reload(page){
  await page.reload()
  await page.evaluate(()=>new Promise(done=>new PerformanceObserver((list,observer)=>{
    if(list.getEntriesByName('first-contentful-paint').length){observer.disconnect();done()}
  }).observe({type:'paint',buffered:true})))
}

const modelFiles=/\/search\/(model\/|vectors\.json)|\.onnx|\.wasm/
const idsOf=result=>result.concepts.map(x=>x.id).join()

async function checkSearch(browser,url){
  const match=matcher(JSON.parse(readFileSync(new URL('../public/search/vectors.json',import.meta.url))),await embedder())
  const open=async(width=1360,setup)=>{
    const context=await browser.newContext({viewport:{width,height:844}})
    const page=await context.newPage()
    page.setDefaultTimeout(15000)
    const log={requests:[],errors:[]}
    page.on('request',r=>{log.requests.push(r.url());if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'+new URL(url).origin))log.errors.push('left the site: '+r.url())})
    page.on('pageerror',e=>log.errors.push(e.message))
    await setup?.(page)
    await page.goto(url+'#explore')
    await page.waitForSelector('#intro h1')
    return {page,log,close:async()=>{assert.deepEqual(log.errors,[]);await context.close()}}
  }
  // Holds the model back until release() is called.
  const gated=async()=>{
    let release
    const gate=new Promise(done=>release=done)
    const session=await open(1360,page=>page.route('**/search/model/model_quantized.onnx',async route=>{await gate;await route.continue()}))
    return {...session,release}
  }
  const shown=page=>page.locator('article [data-open]').evaluateAll(els=>els.map(el=>el.dataset.open).join())
  const showing=(page,ids)=>page.waitForFunction(ids=>[...document.querySelectorAll('article [data-open]')].map(el=>el.dataset.open).join()===ids,ids)
  const focused=(page,selector)=>page.evaluate(selector=>document.activeElement.matches(selector),selector)
  const refined=async query=>idsOf(await match(query,search(query)))

  for(const width of [1360,390]){
    const {page,log,release,close}=await (async()=>{
      let release
      const gate=new Promise(done=>release=done)
      return {...await open(width,page=>page.route('**/search/model/model_quantized.onnx',async route=>{await gate;await route.continue()})),release}
    })()
    // Nothing for the model is requested until search is used.
    for(const route of ['#explore/image-composition','#explore/saved','#compose','#studio','#explore/ui-ux']){
      await page.evaluate(route=>location.hash=route,route)
      await page.waitForTimeout(300)
    }
    await page.click('article [data-open]')
    await page.keyboard.press('Escape')
    await page.waitForLoadState('networkidle')
    assert.deepEqual(log.requests.filter(r=>modelFiles.test(r)),[],'model requested before search')

    // Word results first, better results when the model arrives. Typing position stays.
    const query='polygonal models'
    await page.click('#search input')
    await page.keyboard.type(query)
    assert.equal(await shown(page),'')
    await page.evaluate(()=>{
      window.changes=0
      new MutationObserver(()=>window.changes++).observe(document.querySelector('#gallery'),{childList:true})
    })
    release()
    await showing(page,await refined(query))
    await page.waitForTimeout(1500)
    assert.equal(await page.evaluate(()=>window.changes),1,'the list must improve once')
    assert.equal((await shown(page)).split(',')[0],'low-poly-3d')
    assert.match(await page.innerText('#result-status'),/closest concepts/)
    assert(await focused(page,'#search input'))
    assert.equal(await page.inputValue('#search input'),query)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert(log.requests.some(r=>/model_quantized\.onnx/.test(r)))

    // Bookmarking a refined result keeps the order and the focus.
    const before=await shown(page)
    await page.evaluate(()=>window.kept=[...document.querySelectorAll('#gallery article, #gallery button, #intro h1')])
    await page.focus('[data-save="low-poly-3d"]')
    for(const pressed of ['true','false']){
      await page.keyboard.press('Enter')
      assert.equal(await page.getAttribute('[data-save="low-poly-3d"]','aria-pressed'),pressed)
      assert(await focused(page,'[data-save="low-poly-3d"]'))
      assert.equal(await shown(page),before)
      assert(await page.evaluate(()=>window.kept.every(el=>el.isConnected)),'saving rebuilt the results')
      const total=await page.evaluate(()=>JSON.parse(localStorage.getItem('explorer-saved')).length)
      assert.equal(await page.getAttribute('#saved','aria-label'),'Saved concepts, '+total)
    }

    // With the model ready, each key changes the list at most once, always to the results of the typed text.
    await page.evaluate(()=>{
      window.seen=[];window.keys=0;window.longest=0
      new PerformanceObserver(list=>{for(const e of list.getEntries())window.longest=Math.max(window.longest,e.duration)}).observe({type:'longtask'})
      document.addEventListener('input',()=>window.keys++,true)
      new MutationObserver(()=>{
        const value=document.querySelector('#search input').value.trim()
        if(value)window.seen.push([window.keys,value,[...document.querySelectorAll('#gallery article [data-open]')].map(el=>el.dataset.open).join()])
      }).observe(document.querySelector('#gallery'),{childList:true})
    })
    const queries=['warm orange evening','aquarelle artwork','crimson versus emerald indicators','vast panorama, tiny hiker']
    for(const [i,text] of queries.entries()){
      await page.fill('#search input','')
      await page.focus('#search input')
      await page.keyboard.type(text,{delay:[0,10,30,60][i]})
      await showing(page,await refined(text))
    }
    const last=queries.at(-1)
    await page.waitForTimeout(1500)
    assert.equal(await shown(page),await refined(last))
    assert(await focused(page,'#search input'))
    const seen=await page.evaluate(()=>window.seen),stale=[]
    for(const [,value,ids] of seen)if(ids!==await refined(value))stale.push([value,ids])
    assert.deepEqual(stale,[],'results that do not belong to the typed text')
    assert.equal(new Set(seen.map(([key])=>key)).size,seen.length,'the list changed twice for one key')
    console.log(width,'fast typing:',seen.length,'renders checked, longest main thread task ms',Math.round(await page.evaluate(()=>window.longest)))
    await close()
  }

  // Results that arrive late must not replace the page the person went to.
  {
    const {page,release,close}=await gated()
    await page.click('#search input')
    await page.keyboard.type('polygonal models')
    await page.click('#areas a[href="#explore/ui-ux"]')
    release()
    await page.waitForTimeout(3000)
    assert.equal(await page.innerText('#intro h1'),'UI/UX')
    assert.equal(await page.locator('article').count(),total('ui-ux'))
    await close()
  }

  // A person who has moved into the list, or opened a dialog, keeps both the focus and the list.
  const query='overcast, gentle illumination'
  const words=idsOf(search(query))
  assert.notEqual(await refined(query),words,'this query must change when the model arrives')
  for(const [name,selector] of [['bookmark button','[data-save="soft-daylight"]'],['card','article [data-open="soft-daylight"]'],['dialog','article [data-open="soft-daylight"]']]){
    const {page,release,close}=await gated()
    await page.click('#search input')
    await page.keyboard.type(query)
    await page.focus(selector)
    if(name==='dialog')await page.keyboard.press('Enter')
    const loaded=page.waitForResponse(/model_quantized\.onnx/)
    release()
    await loaded
    await page.waitForTimeout(4000)
    if(name==='dialog'){
      assert(await focused(page,'dialog [data-close]'))
      await page.keyboard.press('Escape')
      await page.waitForTimeout(100)
    }
    await soft('search: focus is lost from the '+name+' when the model arrives',async()=>assert(await focused(page,selector)))
    await soft('search: the list changes although the person is using the '+name,async()=>assert.equal(await shown(page),words))
    // The next query uses the model.
    await page.fill('#search input','')
    await page.fill('#search input',query)
    await showing(page,await refined(query))
    await close()
  }

  // Scrolling also keeps the list of the current query still. A new query shows its own results.
  {
    let release
    const gate=new Promise(done=>release=done)
    const {page,close}=await open(1360,page=>page.route('**/search/model/model_quantized.onnx',async route=>{await gate;await route.continue()}))
    await page.setViewportSize({width:1360,height:260})
    await page.click('#search input')
    await page.keyboard.type(query)
    await page.mouse.move(600,200)
    await page.mouse.wheel(0,120)
    await page.waitForFunction(()=>scrollY>0)
    const loaded=page.waitForResponse(/model_quantized\.onnx/)
    release()
    await loaded
    await page.waitForTimeout(4000)
    await soft('search: the list changes after the person scrolls',async()=>{
      assert.equal(await shown(page),words)
      assert(await page.evaluate(()=>scrollY>0))
    })
    for(const next of ['aquarelle artwork','polygonal models',query]){
      await page.mouse.wheel(0,120)
      await page.fill('#search input',next)
      await showing(page,await refined(next))
      await page.mouse.wheel(0,120)
      await page.waitForTimeout(500)
      assert.equal(await shown(page),await refined(next))
    }
    await close()
  }

  // Word search keeps working without the model.
  const html={status:200,contentType:'text/html',body:'<!doctype html><title>Not found</title>'}
  const missing={status:404,contentType:'text/plain',body:'Not found'}
  for(const [name,pattern,answer] of [
    ['model files aborted','**/search/model/**',null],['model files 404','**/search/model/**',missing],['model files HTML','**/search/model/**',html],
    ['only the model HTML','**/model_quantized.onnx',html],['only the model aborted','**/model_quantized.onnx',null],
    ['vectors 404','**/search/vectors.json',missing],['runtime aborted',/\.wasm(\?|$)/,null]]){
    // The runtime is asked for only after the whole model has arrived, so wait for events, not for a set time.
    let hits=0,seen,gaveUp,started=Date.now()
    const blocked=new Promise(done=>seen=done),unavailable=new Promise(done=>gaveUp=done),progress=[]
    const {page,log,close}=await open(1360,page=>page.route(pattern,route=>{
      if(route.request().resourceType()==='script')return route.continue()
      hits++
      seen()
      return answer?route.fulfill(answer):route.abort()
    }))
    for(const [event,word] of [['request','requested'],['requestfinished','finished'],['requestfailed','failed']])
      page.on(event,r=>{if(modelFiles.test(r.url()))progress.push(word+' '+r.url().slice(url.length)+' at '+(Date.now()-started)+' ms')})
    page.on('console',m=>{if(m.text().startsWith('Search by meaning is unavailable.'))gaveUp()})
    const within=async(event,failure)=>{
      let timer
      const late=new Promise((done,fail)=>timer=setTimeout(()=>fail(new assert.AssertionError({message:name+failure+
        ' within 20 s. Search files: '+(progress.join('; ')||'none requested')})),20000))
      try{await Promise.race([event,late])}finally{clearTimeout(timer)}
    }
    const wordsOnly=async text=>{
      await page.fill('#search input',text)
      await page.waitForTimeout(500)
      assert.equal(await shown(page),idsOf(search(text)),name+': '+text)
    }
    started=Date.now()
    await page.click('#search input')
    await wordsOnly('golden hour')
    await within(blocked,' was not exercised')
    await within(unavailable,': the app did not give up on search by meaning')
    for(const text of ['golden hour','whole body in the picture','polygonal models','watercolor'])await wordsOnly(text)
    assert(hits>0,name+' was not exercised')
    await page.click('[data-open="watercolor"]')
    await page.keyboard.press('Escape')
    assert.deepEqual(log.errors,[],name)
    await close()
  }

  // A person who asks to save data gets word search only.
  {
    const {page,log,close}=await open(1360,page=>page.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}})))
    await page.click('#search input')
    await page.keyboard.type('golden hour')
    await page.waitForTimeout(1500)
    assert.equal(await shown(page),idsOf(search('golden hour')))
    assert.deepEqual(log.requests.filter(r=>modelFiles.test(r)),[])
    await close()
  }
  console.log('Search by meaning, loading and fallback checks finished')
}

// Records that the project does not hold yet: two areas, typed links, no artwork, sources without attributes.
async function checkSharedRecords(browser){
  const copy=copyProject()
  let server,context
  try{
    const file=name=>join(copy,'knowledge/concepts',name+'.json')
    const use=(area,category,word)=>({area,category,place:90,detail:word+' detail.',note:word+' note.'})
    writeFileSync(file('shared-idea'),JSON.stringify({
      id:'shared-idea',name:'Shared idea',aliases:[],meaning:'One meaning used in two places.',
      everyday:['zebra lantern wording','second lantern phrase'],
      uses:[use('image-composition','depth','Picture'),use('ui-ux','accessible-color','Screen')],
      links:[{type:'confused-with',to:'text-contrast',why:'Confusion reason.'},{type:'helps',to:'use-of-color',why:'Helping reason.'}],
      sources:[{source:'wcag-22',cited:'Cited page',accessed:'2026-12-23'}],stage:'published'
    }))
    const root=join(copy,'app')
    execFileSync(process.execPath,[join(root,'scripts/knowledge.js')],{stdio:'pipe',timeout:120000})
    await build({root,base:'./',configFile:false,logLevel:'error'})
    server=await preview({root,base:'./',configFile:false,logLevel:'error',preview:{host:'127.0.0.1',port:process.argv.includes('--static')?4197:4192,strictPort:true}})
    const url=server.resolvedUrls.local[0]
    for(const width of [1360,390]){
      context=await browser.newContext({viewport:{width,height:844}})
      const page=await context.newPage()
      page.setDefaultTimeout(15000)
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      const card='article [data-open="shared-idea"]'
      const dialog=()=>page.innerText('#panel')
      const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
        (!document.querySelector('dialog').open||document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth))
      const shows=async(area,word,other)=>{
        assert.equal(await page.locator('#panel .top a').first().innerText(),area)
        // The note sits in a closed section, so read the text content.
        const text=await page.textContent('#panel')
        assert(text.includes(word+' detail.')&&text.includes(word+' note.'),area+' text')
        assert.match(text,/Also used in/)
        assert.equal(await page.locator('#panel .links button:text-is("'+other+'")').count(),1)
      }
      for(const [route,area,word,other] of [['ui-ux','UI/UX','Screen','Image composition'],['ui-ux/accessible-color','UI/UX','Screen','Image composition'],
        ['image-composition','Image composition','Picture','UI/UX'],['image-composition/depth','Image composition','Picture','UI/UX']]){
        await page.goto(url+'#explore/'+route)
        await page.waitForSelector(card)
        assert.equal(await page.innerText(card+' .pic'),'“zebra lantern wording”')
        assert(await fits())
        await page.click(card)
        await shows(area,word,other)
        assert(await fits())
        await closeEntry(page)
      }
      await page.click(card)
      await page.click('#panel .links button:text-is("UI/UX")')
      await shows('UI/UX','Screen','Image composition')
      const text=await dialog()
      assert.match(text,/No picture yet/)
      assert.match(text,/Not the same as[\s\S]*Confusion reason\./)
      assert.match(await page.textContent('#panel .more'),/Helps with[\s\S]*Helping reason\./)
      assert(!/Related concepts/.test(text))
      assert.equal(await page.locator('#panel dl').count(),0)
      await page.click('#panel .more summary')
      assert.equal(await page.locator('#panel a[target="_blank"]').innerText(),'Cited page')
      for(const [id,name] of [['text-contrast','Text contrast'],['use-of-color','Use of color']]){
        // A helping link sits in the folded part of the entry.
        if(!await page.locator('#panel .reason [data-open="'+id+'"]').isVisible())await page.click('#panel .more summary')
        await page.click('#panel .reason [data-open="'+id+'"]')
        assert.equal(await page.innerText('#panel h2'),name)
        await closeEntry(page)
        await page.click(card)
        await page.click('#panel .links button:text-is("UI/UX")')
      }
      await closeEntry(page)
      // One result and one saved entry, both naming the two places.
      await page.fill('#search input','zebra lantern wording')
      await page.waitForSelector(card)
      assert.equal(await page.locator(card).count(),1)
      const places=await page.innerText(card+' .place')
      assert.match(places,/Image composition, Depth[\s\S]*UI\/UX, Accessible color/)
      await page.click('[data-save="shared-idea"]')
      await page.click('#saved')
      await page.waitForFunction(()=>document.querySelector('#intro h1').textContent==='Saved concepts')
      assert.equal(await page.locator(card).count(),1)
      assert.equal(await page.locator('article').count(),1)
      assert(await fits())
      await page.click('[data-save="shared-idea"]')
      assert.equal(await page.locator('article').count(),0)
      assert.deepEqual(errors,[])
      await context.close()
    }
    console.log('Shared concept, typed links and missing artwork checks passed')
  }finally{
    await context?.close()
    await server?.close()
    rmSync(copy,{recursive:true,force:true})
  }
}

// Specification 011: the twelve screen parts, at each required width.
async function checkParts(browser,url){
  const parts=[['overlays','What opens on top of the page?',['modal-dialog','drawer','popover','tooltip']],
    ['navigation','How do people move between places?',['tabs','breadcrumbs','pagination']],
    ['choices','How do people pick from options?',['switch','combobox']],
    ['feedback','How does the screen show what just happened?',['toast','skeleton-screen','inline-validation']]]
  const pairs=[['modal-dialog','drawer'],['modal-dialog','popover'],['popover','tooltip'],['toast','inline-validation'],
    ['tabs','breadcrumbs'],['tabs','pagination']]
  for(const width of [1440,768,375,320]){
    const context=await browser.newContext({viewport:{width,height:844}})
    const page=await context.newPage()
    page.setDefaultTimeout(15000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{window.clickLog=[]
      for(const type of ['pointerdown','pointerup','click'])addEventListener(type,e=>window.clickLog.push(
        [type,Math.round(performance.now()),e.target.closest('[data-open],[data-save],[data-close]')?.outerHTML.slice(0,60)||e.target.nodeName].join(' ')),true)})
    const fits=async label=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
      (!document.querySelector('dialog').open||document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth)),
      width+' px: sideways scroll, '+label)
    await page.goto(url+'#explore/ui-ux')
    await page.waitForSelector('article [data-open="inline-validation"]')
    await fits('UI/UX')
    for(const [category,question,ids] of parts){
      await page.goto(url+'#explore/ui-ux/'+category)
      await reload(page)
      await page.waitForSelector('article [data-open="'+ids[0]+'"]')
      assert.equal(await page.innerText('#intro .lead'),question)
      const shownIds=await page.locator('article [data-open]').evaluateAll(els=>els.map(el=>el.dataset.open))
      assert.deepEqual(shownIds.filter(id=>ids.includes(id)),ids)
      assert.deepEqual(sorted(shownIds),sorted([...ids,...addedTo(category)]))
      await fits(category)
      for(const id of ids){
        const card='article [data-open="'+id+'"]'
        // By card.
        await page.click(card)
        await page.locator('#panel .frames li').nth(3).waitFor({timeout:5000}).catch(async()=>assert.fail(width+' px: no four frames in '+id+': '+
          (await page.evaluate(()=>[location.hash,document.querySelector('dialog').open,document.querySelector('#panel h2')?.textContent,document.querySelectorAll('#panel .frames li').length].join(' ')))+'; click log: '+
          (await page.evaluate(()=>'first paint '+Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime)+', '+window.clickLog.join(' | ')))))
        assert.equal(await page.locator('#panel .stage .pic.scene svg').count(),1,id)
        await fits(id)
        await closeEntry(page)
        // By keyboard: open, close, and return to the card.
        await page.focus(card)
        await page.keyboard.press('Enter')
        await page.waitForSelector('#panel h2')
        await closeEntry(page)
        await page.waitForFunction(card=>document.activeElement.matches(card),card,{timeout:5000}).catch(async()=>assert.fail(width+' px: focus does not return to '+id+' after closing, it is on '+
          (await page.evaluate(()=>document.activeElement.outerHTML.slice(0,120)))))
        // The dialog close event is queued and focuses the card again. Let it run before the next key.
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
        // Save, and keep it after a reload.
        const mark='[data-save="'+id+'"]'
        await page.focus(mark)
        await page.keyboard.press('Enter')
        await reload(page)
        await page.waitForSelector(mark)
        assert.equal(await page.getAttribute(mark,'aria-pressed'),'true',id+' was not kept')
      }
    }
    await page.goto(url+'#explore/saved')
    await page.waitForFunction(()=>document.querySelectorAll('article').length===12)
    await fits('saved')
    // Each confusion link opens the other concept, in both directions.
    await page.goto(url+'#explore/ui-ux')
    await page.waitForSelector('article [data-open="tabs"]')
    for(const [a,b] of pairs)for(const [from,to] of [[a,b],[b,a]]){
      await page.click('article [data-open="'+from+'"]')
      const name=await page.innerText('article [data-open="'+to+'"] strong')
      await page.click('#panel h3:text-is("Not the same as") ~ .reason [data-open="'+to+'"]')
      assert.equal(await page.innerText('#panel h2'),name,from+' to '+to)
      await fits(from+' to '+to)
      await closeEntry(page)
    }
    assert.deepEqual(errors,[])
    await context.close()
  }
  console.log('Screen part checks passed at 1440, 768, 375 and 320 px')
}
