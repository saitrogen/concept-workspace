import {studies,tools} from './shared/presentation.js'
import {tabs} from './shared/gallery-ui.js'
import {openExplorer} from './features/explorer/explorer.js'

const pages=['explore','compose','studio']
const titles=new Map([...tools.values()].flat().map(({id,title})=>[id,title]))
for(const [area,list] of tools)for(const {id} of list){
 document.querySelector('#'+id+' .tabs').innerHTML=tabs(area,id)
}
let transfer, current, followed=false
// Back and Forward return to the earlier scroll position. Links open at the top.
const positions=new Map()
history.scrollRestoration='manual'
window.addEventListener('scroll',()=>{if(current!==undefined)positions.set(current,scrollY)},{passive:true})
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]')
 // A link to the current address starts no navigation.
 if(link)followed=link.hash!==location.hash&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey
},true)
document.querySelector('#explore').addEventListener('compose',event=>{
 transfer={page:'compose',choice:event.detail}
 location.hash='compose'
})
document.querySelector('#compose').addEventListener('studio',event=>{
 transfer={page:'studio',choice:event.detail}
 location.hash='studio'
})

async function navigate(){
 const [hash,id,category,entry]=location.hash.slice(1).split('/')
 const page=pages.includes(hash)?hash:'explore'
 const request=transfer
 transfer=null
 document.querySelector('dialog').close()
 for(const id of pages)document.getElementById(id).hidden=id!==page
 if(page==='explore')openExplorer(id,category,entry)
 else{
  document.title=titles.get(page)+' · Concept Workspace'
  document.querySelector('#search input').value=''
 }
 // An entry opens over its page, which keeps its place.
 const over=page==='explore'&&!!entry
 if(!over)window.scrollTo(0,followed||request?0:positions.get(location.hash)||0)
 // A replaced or hidden link loses focus. Move it to the new heading so keyboard and screen reader users continue there.
 const focused=document.activeElement
 if(current!==undefined&&!over&&(!focused||focused===document.body||focused.closest('[hidden]'))){
  const title=document.querySelector('#'+page+' h1')
  title.tabIndex=-1
  title.focus({preventScroll:true})
 }
 if(!over)current=location.hash
 followed=false
 if(page==='compose'){
  const composer=await import('./features/composer/composer.js')
  if(request?.page===page)composer.choose(request.choice)
 }
 if(page==='studio'){
  const studio=await import('./features/studio/study.js')
  if(location.hash.slice(1).split('/')[0]!=='studio')return
  studio.setLesson(studies.has(id)?id:undefined)
  if(request?.page===page)studio.setCamera(...request.choice)
 }
}
window.addEventListener('hashchange',navigate)
navigate()
