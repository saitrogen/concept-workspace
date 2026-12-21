import {studies} from './shared/presentation.js'
import {selectDomain} from './features/explorer/explorer.js'

const pages=['explore','compose','studio']
let transfer
document.querySelector('#explore').addEventListener('compose',event=>{
 transfer={page:'compose',choice:event.detail}
 location.hash='compose'
})
document.querySelector('#compose').addEventListener('studio',event=>{
 transfer={page:'studio',choice:event.detail}
 location.hash='studio'
})

async function navigate(){
 const [hash,id]=location.hash.slice(1).split('/')
 const page=pages.includes(hash)?hash:'explore'
 const request=transfer
 transfer=null
 document.querySelector('dialog').close()
 for(const id of pages){
  document.getElementById(id).hidden=id!==page
  const link=document.querySelector('header nav a[href="#'+id+'"]')
  if(id===page){
   link.setAttribute('aria-current','page')
   document.title=link.textContent+' · Concept Workspace'
  }else link.removeAttribute('aria-current')
 }
 window.scrollTo(0,0)
 if(page==='explore')selectDomain(id)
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
