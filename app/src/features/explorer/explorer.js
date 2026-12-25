import {demo,entryHtml,startScene,top,closeButton} from './entry.js'
import {watch,play,stillAll} from './player.js'
import {copy,choose} from './words.js'
import {mark} from './marks.js'
import {domains,byId,groupOf,domainOf,usesOf,savedIds} from '../../shared/library.js'
import {icon,picture,tabs} from '../../shared/gallery-ui.js'
import {panels,studies} from '../../shared/presentation.js'
import {search} from '../../shared/search.js'
import {loadMeaning} from '../../shared/meaning.js'
import {scenes} from '../../scenes/registry.js'
const root=document.querySelector('#explore')
const $=s=>root.querySelector(s)
const gallery=$('#gallery'), intro=$('#intro'), status=$('#result-status'), sidebar=$('#areas')
const dialog=$('dialog'), panel=$('#panel')
const input=document.querySelector('#search input'), savedLink=document.querySelector('#saved')
const live=domains.filter(area=>area.groups.length), planned=domains.filter(area=>!area.groups.length)
const count=groups=>groups.reduce((total,group)=>total+group.concepts.length,0)
let saved=new Set(), focusId, focusButton, area, category, savedPage=false, route, keepQuery=false, covered=false, drawn, meaning, refined, listed

function persist(){
 try{localStorage.setItem('explorer-saved',JSON.stringify([...saved]))}catch{}
}
try {
 const raw=JSON.parse(localStorage.getItem('explorer-saved')||'[]')
 saved=savedIds(raw)
 if(Array.isArray(raw)&&raw.some(Number.isInteger))persist()
} catch {}
document.querySelector('#search').insertAdjacentHTML('afterbegin',icon('search'))

// Unknown areas open the map. Unknown categories open their area.
// An entry has its own address and opens over the page it came from.
export function openExplorer(areaId,categoryId,entryId){
 const uses=usesOf.get(entryId), use=uses?.find(item=>item.area.id===areaId)||uses?.[0]
 const next=use?history.state?.base??[use.area.id,use.group.id].join('/'):[areaId,categoryId].join('/')
 // An entry opens over its page. Back from it finds that page as it was, with the same search and scroll position.
 // A tool clears the search box. The page must then be drawn again.
 const kept=next===route&&(!!use||covered)&&drawn===input.value.trim()
 covered=!!use
 if(!kept){
  if(next!==route&&route!==undefined&&!keepQuery)input.value=''
  route=next
  const [id,group]=next.split('/')
  savedPage=id==='saved'
  area=domains.find(item=>item.id===id)
  category=area?.groups.find(item=>item.id===group)
  render()
 }else if(savedPage)render()
 keepQuery=false
 if(use)show(use)
 else title()
}

const entryAddress=()=>location.hash.startsWith('#explore/')&&location.hash.split('/').length>3
// Each step into an entry is one step in history, so Back returns and Close goes all the way back.
function openEntry(id,areaId){
 const uses=usesOf.get(id), use=uses.find(item=>item.area.id===areaId)||uses[0]
 const address=`#explore/${use.area.id}/${use.group.id}/${id}`
 covered=true
 if(location.hash!==address){
  const {depth=0,direct=entryAddress()}=history.state||{}
  history.pushState({base:route,depth:depth+1,direct},'',address)
 }
 show(use)
}
function leaveEntry(){
 const {depth,direct}=history.state||{}
 // The first entry was opened from its address, so its category is the page behind it.
 // Wait for popstate: a step between two equal addresses fires no hashchange.
 if(depth&&direct)window.addEventListener('popstate',toCategory,{once:true})
 if(depth)return history.go(-depth)
 toCategory()
}
function toCategory(){
 history.replaceState(null,'','#explore/'+location.hash.split('/').slice(1,3).join('/'))
 covered=false
 title()
}

function card(x,located=false,from=!located&&area){
 const place=located?`<span class="place">${usesOf.get(x.id).map(use=>use.area.title+', '+use.group.title).join('<br>')}</span>`:''
 const aliases=x.aliases.slice(0,2).join(', ')
 return `<article><button class="open" data-open="${x.id}"${from?` data-area="${from.id}"`:''}><span class="frame">${picture(x,mark(x.id))}</span><span class="copy"><strong>${x.name}</strong>${aliases?`<span class="aka">${aliases}</span>`:''}<span class="gist">${x.glance||x.short}</span>${place}</span></button>
 <div class="acts">${x.words?`<button class="primary" data-copy="${x.id}" aria-label="Copy words for ${x.name}">Copy words</button>`:''}<button class="mark" data-save="${x.id}" aria-label="Save ${x.name}" aria-pressed="${saved.has(x.id)}">${icon('save')}</button>${studies.has(x.id)?demo(x):''}</div></article>`
}
const cards=(list,located)=>`<div class="cards">${list.map(x=>card(x,located)).join('')}</div>`
// A comparison needs artwork that keeps the same subject and scene.
const comparable=group=>group.comparison?group.concepts.filter(x=>panels.has(x.id)):[]
const compareButton=group=>comparable(group).length>1
 ?`<button class="compare" data-compare="${group.id}" aria-label="Compare ${group.title}">${icon('compare')}Compare</button>`:''
const photoButton=group=>group.id==='shot-size'?'<button class="photo-link">See it in a real photo</button>':''
const outline=list=>`<ul class="outline">${list.map(({title,question})=>`<li><strong>${title}</strong><span>${question}</span></li>`).join('')}</ul>`

function renderSidebar(){
 const hadFocus=sidebar.contains(document.activeElement)
 const searching=!!input.value.trim()
 const link=(href,label,total,current)=>`<a href="#explore${href}"${current&&!searching?' aria-current="page"':''}>${label}${total?`<span class="count" aria-label="${total} concept${total===1?'':'s'}">${total}</span>`:''}</a>`
 sidebar.innerHTML=link('','All areas',0,!area&&!savedPage)+
 `<ul>${live.map(item=>`<li>${link('/'+item.id,item.title,count(item.groups),item===area&&!category)}${item===area
  ?`<ul class="categories">${item.groups.map(group=>`<li>${link('/'+item.id+'/'+group.id,group.title,group.concepts.length,group===category)}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul>
 <div class="planned"><h2>Planned areas</h2><ul>${planned.map(item=>`<li>${link('/'+item.id,item.title,0,item===area)}</li>`).join('')}</ul></div>`
 const current=sidebar.querySelector('[aria-current]')
 if(hadFocus)current?.focus({preventScroll:true})
 // On a narrow screen the category row scrolls sideways.
 const row=sidebar.querySelector('.categories')
 if(row&&category&&current)row.scrollLeft=current.offsetLeft-row.offsetLeft-16
}
const heading=(title,lead,extra='')=>`${extra}<h1>${title}</h1><p class="lead">${lead}</p>`
const toolTabs=()=>{
 const links=tabs(area.id,'explore/'+area.id)
 return links?`<nav class="tabs" aria-label="${area.title} tools">${links}</nav>`:''
}

// The first screen mixes areas, and moving entries come first.
function picks(total){
 const lists=live.map(item=>{
  // One from each question before a second from any.
  const rows=item.groups.flatMap((group,i)=>group.concepts.map((x,n)=>({x,item,order:n*100+i})))
  return rows.sort((a,b)=>scenes.has(b.x.id)-scenes.has(a.x.id)||a.order-b.order)
 }).sort((a,b)=>scenes.has(b[0].x.id)-scenes.has(a[0].x.id))
 // While enough entries move, the still ones wait in their areas.
 const moving=lists.map(list=>list.filter(row=>scenes.has(row.x.id))).filter(list=>list.length)
 const from=moving.flat().length>=total?moving:lists
 const chosen=new Map()
 for(let i=0;chosen.size<total&&from.some(list=>i<list.length);i++)
  for(const list of from)if(list[i]&&chosen.size<total&&!chosen.has(list[i].x.id))chosen.set(list[i].x.id,list[i])
 return [...chosen.values()]
}
function renderHome(){
 intro.innerHTML=heading('Find the word for what you mean','A dictionary that moves. Spot what you mean, copy the words and give them to your AI.')
 gallery.innerHTML=`<div class="cards">${picks(12).map(({x,item})=>card(x,false,item)).join('')}</div>
 <div class="areas">${live.map(item=>`<section class="area"><h2><a href="#explore/${item.id}">${item.title}</a></h2><p>${item.lead}</p>
  <ul class="questions">${item.groups.map(group=>`<li><a href="#explore/${item.id}/${group.id}"><span>${group.question}</span><small>${group.title}</small></a></li>`).join('')}</ul></section>`).join('')}</div>`+
 `<section class="later"><h2>Planned areas</h2><p>These areas have draft categories and no concepts yet.</p>
 <ul class="outline">${planned.map(item=>`<li><strong><a href="#explore/${item.id}">${item.title}</a></strong><span>${item.planned.map(entry=>entry.title).join(', ')}</span></li>`).join('')}</ul></section>`
}
function renderArea(){
 if(category){
  intro.innerHTML=heading(category.title,category.question,toolTabs())
  gallery.innerHTML=`<section><div class="actions">${compareButton(category)}${photoButton(category)}</div>${cards(category.concepts)}</section>`
  return
 }
 intro.innerHTML=heading(area.title,area.lead,toolTabs())
 gallery.innerHTML=area.groups.map(group=>`<section><div class="heading"><h2><a href="#explore/${area.id}/${group.id}">${group.title}</a> <span>${group.question}</span></h2>${compareButton(group)}</div>${cards(group.concepts)}</section>`).join('')+
 (area.planned.length?`<section class="later"><h2>${area.groups.length?'Planned categories':'Draft categories'}</h2><p>${area.groups.length
  ?'These questions belong here. They have no concepts yet.'
  :'This area has no concepts yet. These are the questions it will answer.'}</p>${outline(area.planned)}</section>`:'')
}
function renderSaved(){
 intro.innerHTML=heading('Saved concepts','Everything you bookmarked, sorted by area.')
 gallery.innerHTML=live.map(item=>{
  const list=item.groups.flatMap(group=>group.concepts).filter(x=>saved.has(x.id)&&domainOf.get(x.id)===item)
  return list.length?`<section><div class="heading"><h2>${item.title}</h2></div>${cards(list,true)}</section>`:''
 }).join('')||'<div class="empty"><h2>Nothing saved yet</h2><p>Use the bookmark on a concept to keep it here.</p><a class="primary" href="#explore">Browse all areas</a></div>'
}
// Word matches appear until the model is ready. After that each query changes the list once.
function renderSearch(query){
 if(refined?.query===query)return showResults(query,refined.result)
 const words=search(query)
 if(meaning)refine(query,words)
 else showResults(query,words)
}
// While one query runs, only the newest one waits.
let busy=false, waiting
async function refine(query,words){
 if(busy){waiting=[query,words];return}
 busy=true
 let result
 try{result=await meaning(query,words)}catch{meaning=null}
 busy=false
 if(waiting){
  const next=waiting
  waiting=null
  return meaning?refine(...next):showResults(...next)
 }
 if(input.value.trim()!==query||root.hidden)return
 // Results for this query stay still once a person has moved into them.
 if(listed===query&&(dialog.open||window.scrollY>0||gallery.contains(document.activeElement)))return
 if(result)refined={query,result}
 showResults(query,result||words)
}
function showResults(query,{exact,concepts}){
 listed=query
 intro.innerHTML='<h1>Search results</h1>'
 status.textContent=concepts.length
  ?exact?`${concepts.length} concept${concepts.length===1?'':'s'} in all areas`:'These are the closest concepts.'
  :'No concept matches. Try fewer words, or describe what you can see.'
 gallery.innerHTML=concepts.length?`<section>${cards(concepts,true)}</section>`
  :'<div class="empty"><button class="primary" data-clear>Clear search</button></div>'
 watch(gallery)
}
function renderSavedLink(query=''){
 savedLink.innerHTML=icon('save')+'<span>Saved</span> '+saved.size
 savedLink.setAttribute('aria-label','Saved concepts, '+saved.size)
 savedLink.toggleAttribute('data-any',saved.size>0)
 if(savedPage&&!query)savedLink.setAttribute('aria-current','page')
 else savedLink.removeAttribute('aria-current')
}
renderSavedLink()
function render(){
 const query=input.value.trim()
 drawn=query
 listed=null
 renderSavedLink(query)
 status.textContent=''
 renderSidebar()
 if(query)renderSearch(query)
 else if(savedPage)renderSaved()
 else if(area)renderArea()
 else renderHome()
 $('footer').textContent=!query&&area?.media||''
 root.classList.toggle('home',!query&&!area&&!savedPage)
 // Search results watch their own pictures, because they can arrive later.
 if(!query)watch(gallery)
 title()
}
function title(){
 const query=input.value.trim()
 document.title=[query?'Search':savedPage?'Saved concepts':category?.title,!query&&area?.title,'Concept Workspace'].filter(Boolean).join(' · ')
}

function open(html){
 stillAll()
 panel.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('[data-close]').focus({preventScroll:true})
}
function showComparison(id){
 const item=live.find(entry=>entry.groups.some(group=>group.id===id))
 const group=item.groups.find(entry=>entry.id===id)
 const others=group.concepts.filter(x=>!panels.has(x.id))
 open(`${closeButton}<div class="sheet">${top(item,group)}<h2>Compare ${group.title.toLowerCase()}</h2><p>${group.comparison}</p><div class="pairs">${comparable(group).map(y=>`<div>${picture(y)}<button data-open="${y.id}">${y.name}</button><p>${y.short}</p></div>`).join('')}</div><small>AI-generated illustrations. Select a name to explore it.</small>${others.length?`<h3>Also in ${group.title.toLowerCase()}, shown with a different scene</h3><div class="links">${others.map(y=>`<button data-open="${y.id}">${y.name}</button>`).join('')}</div>`:''}</div>`)
}
function showPhoto(){
 const item=domainOf.get('full-shot')
 open(`${closeButton}<div class="sheet">${top(item,groupOf.get('full-shot'))}${$('#reference').innerHTML}</div>`)
}
function show(use){
 const x=use.concept
 open(entryHtml(use,{comparable:comparable(use.group).includes(x)}))
 document.title=[x.name,use.area.title,'Concept Workspace'].join(' · ')
 startScene(dialog,x,use.area.id)
}
root.addEventListener('click',e=>{
 if(e.target===dialog){dialog.close();return}
 const button=e.target.closest('button')
 if(!button)return
 const d=button.dataset
 if('close' in d)return dialog.close()
 if('copy' in d)return copy(byId.get(d.copy),button,button.parentElement)
 if('use' in d){
  dialog.close()
  root.dispatchEvent(new CustomEvent('compose',{detail:d.use}))
  return
 }
 const photo=button.classList.contains('photo-link')
 if(photo||'open' in d||'compare' in d){
  if(!dialog.open){focusId=d.open;focusButton=button}
  return photo?showPhoto():'compare' in d?showComparison(d.compare):openEntry(d.open,d.area)
 }
 if('clear' in d){
  input.value=''
  render()
  return input.focus()
 }
 if('save' in d){
  const id=d.save
  if(saved.has(id))saved.delete(id);else saved.add(id)
  persist()
  const query=input.value.trim()
  if(savedPage&&!query){
   render()
   return ($(`[data-save="${id}"]`)||savedLink).focus({preventScroll:true})
  }
  renderSavedLink(query)
  for(const mark of root.querySelectorAll(`[data-save="${id}"]`))mark.setAttribute('aria-pressed',saved.has(id))
 }
})
// Following a link always leaves the search. A link to the current address fires no hashchange, so render here.
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#explore"]')
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey)return
 if(dialog.open)dialog.close()
 if(!input.value)return
 input.value=''
 if(link.hash===location.hash)render()
})
dialog.onclose=()=>{
 // The close event arrives late. The next view may be open by then.
 if(dialog.open)return
 stillAll()
 panel.innerHTML=''
 if(root.hidden)return
 if(entryAddress())leaveEntry()
 const back=focusButton?.isConnected?focusButton:focusId&&gallery.querySelector(`[data-open="${focusId}"]`)
 back?.focus({preventScroll:true})
}
// A choice inside the words changes what Copy takes.
root.addEventListener('change',e=>{
 const select=e.target.closest('select[data-slot]')
 if(select)choose(byId.get(select.closest('.entry-view').dataset.id),select,panel)
})
// A card plays again when the pointer or the keyboard reaches it.
const replayCard=e=>{
 const picture=e.target.closest('article .open')?.querySelector('[data-scene]')
 if(picture&&!('playing' in picture.dataset))play(picture)
}
gallery.addEventListener('pointerover',e=>{
 // Moving between the parts of one card is not a new visit.
 if(e.pointerType==='mouse'&&!e.target.closest('article')?.contains(e.relatedTarget))replayCard(e)
})
gallery.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))replayCard(e)})
function prepareMeaning(){
 loadMeaning().then(match=>{
  if(!match||meaning)return
  meaning=match
  const query=input.value.trim()
  if(query&&!root.hidden)refine(query,search(query))
 })
}
input.addEventListener('focus',prepareMeaning,{once:true})
input.oninput=()=>{
 prepareMeaning()
 if(!root.hidden){
  render()
  return window.scrollTo(0,0)
 }
 // pushState keeps the cursor in the search box. Setting the hash would move focus to the page.
 keepQuery=true
 history.pushState(null,'','#explore')
 window.dispatchEvent(new HashChangeEvent('hashchange'))
 window.scrollTo(0,0)
}
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!dialog.open&&!e.target.matches('input:not([type=range],[type=checkbox])')){e.preventDefault();input.focus()}
})
