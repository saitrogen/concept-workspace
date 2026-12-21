import {comparison,diagrams,selectState} from './diagrams.js'
import {domains,byId,groupOf,savedIds} from '../../shared/library.js'
import {icon,picture} from '../../shared/gallery-ui.js'
import {symbols,studies} from '../../shared/presentation.js'
import {slot} from '../composer/options.js'
const root=document.querySelector('#explore')
const $=s=>root.querySelector(s)
const gallery=$('#gallery'), dialog=$('dialog'), panel=$('#panel'), search=$('input')
let category='all', savedOnly=false, saved=new Set(), focusCard
function persist(){
 try{localStorage.setItem('explorer-saved',JSON.stringify([...saved]))}catch{}
}
try {
 const raw=JSON.parse(localStorage.getItem('explorer-saved')||'[]')
 saved=savedIds(raw)
 if(Array.isArray(raw)&&raw.some(Number.isInteger))persist()
} catch {}
$('#search').insertAdjacentHTML('afterbegin',icon('search'))

const demo=x=>`<a class="demo" href="#studio/${x.id}" aria-label="Try ${x.name} in 3D">Try in 3D ${icon('arrow')}</a>`
function card(x){
 return `<article><button class="open" data-open="${x.id}">${picture(x)}<span class="copy"><strong>${x.name}${icon('arrow')}</strong><span>${x.short}</span>${diagrams.has(x.id)?'<small>Compare examples →</small>':''}</span></button>
 <button class="mark" data-save="${x.id}" aria-label="Save ${x.name}" aria-pressed="${saved.has(x.id)}">${icon('save')}</button>
 ${studies.has(x.id)?demo(x):''}</article>`
}
const picker = $('#domain')
for(const domain of domains)picker.add(new Option(domain.title,domain.id))
picker.onchange = () => {
  location.hash = picker.value === domains[0].id ? 'explore' : 'explore/' + picker.value
}
let current
export function selectDomain(id) {
  const domain = domains.find(item => item.id === id) || domains[0]
  if (domain === current) return
  current = domain
  picker.value = domain.id
  $('h1').textContent = domain.title
  $('.lead').textContent = domain.lead
  const image = domain.id === 'image-composition'
  $('#reference').hidden = !image
  $('footer').textContent = image
    ? 'Coastal scenes are AI illustrations. Studio studies use the 3D robot scene. Other comparisons use original diagrams.'
    : 'These diagrams illustrate two WCAG criteria. Composer and 3D studio are image composition tools.'
  category = 'all'
  savedOnly = false
  search.value = ''
  render()
}
function render(){
 const {groups} = current
 const savedCount = groups.flatMap(group => group.concepts).filter(x => saved.has(x.id)).length
 $('#saved').innerHTML=icon('save')+'<span>Saved</span> '+savedCount
 $('#saved').setAttribute('aria-label','Saved concepts, '+savedCount)
 $('#saved').setAttribute('aria-pressed',savedOnly)
 $('nav').innerHTML=[{id:'all',title:'All concepts'},...groups].map(({id,title})=>
  `<button data-cat="${id}" aria-pressed="${category===id}">${icon(symbols[id]||'grid')}${title}</button>`).join('')
 const q=search.value.trim().toLowerCase()
 gallery.innerHTML=groups.map(({title,id,concepts,comparison})=>{
  if(category!=='all'&&category!==id)return ''
  const visible=concepts.filter(x=>(!savedOnly||saved.has(x.id))&&[title,x.name,x.short].join(' ').toLowerCase().includes(q))
  if(!visible.length)return ''
  const compare=comparison?`<button class="compare" data-compare="${visible[0].id}" aria-label="Compare ${title}">${icon('compare')}Compare</button>`:''
  return `<section><div class="heading"><h2>${title}</h2><span class="count">${visible.length}</span>${compare}</div><div class="cards" style="--cols:${Math.min(4,concepts.length)}">${visible.map(card).join('')}</div></section>`
 }).join('')||'<div class="empty"><h2>No concepts here yet</h2><p>Try another search or save a card with the bookmark button.</p><button data-reset>Show all concepts</button></div>'
}
function evidence(x){
 if(!x.sources)return ''
 const attributes=Object.entries(x.attributes).map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('')
 const sources=x.sources.map(s=>`<p><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title} ↗</a><small>${s.publisher} · Accessed ${s.accessed}</small></p>`).join('')
 return `<dl>${attributes}</dl><details><summary>Sources</summary>${sources}</details>`
}
function show(id,compare=false){
 const x=byId.get(id), group=groupOf.get(id)
 const top=`<div class="top">${icon(symbols[group.id])}${group.title}<button data-close aria-label="Close">${icon('close')}</button></div>`
 if(compare){
  panel.innerHTML=top+`<h2>Compare ${group.title.toLowerCase()}</h2><p>${group.comparison}</p><div class="pairs">${group.concepts.map(y=>`<div>${picture(y)}<button data-open="${y.id}">${y.name}</button><p>${y.short}</p></div>`).join('')}</div><small>AI-generated illustrations · Select a name to explore it.</small>`
 }else{
  const action=slot.has(id)?`<button class="primary" data-use="${id}">Use in Composer ${icon('arrow')}</button>`:''
  const related=x.related.map(target=>`<button data-open="${target}">${byId.get(target).name}${icon('arrow')}</button>`).join('')
  panel.innerHTML=top+`<div class="detail"><div>${diagrams.has(id)?comparison(id):picture(x)}
   <small>${diagrams.has(id)?'Interactive diagram':studies.has(id)?'Procedural render · 3D studio':'AI-generated illustration'}</small>
   ${studies.has(id)?demo(x):''}${action}</div>
   <div><h2>${x.name}</h2><p>${x.short} ${x.detail}</p>
   <details><summary>Look closer</summary><p>${x.note}</p></details>${evidence(x)}
   <h3>Related concepts</h3><div class="links">${related}</div>
   ${group.comparison?`<button class="primary" data-compare="${id}">${icon('compare')}Compare ${group.title.toLowerCase()}</button>`:''}</div></div>`
  if(['close-up','full-shot'].includes(id)) $('.detail small').insertAdjacentHTML('afterend','<button class="photo-link">Compare Apollo 11 photos →</button>')
 }
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('[data-close]').focus({preventScroll:true})
}
root.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(e.target===dialog){dialog.close();return}
 if(!button)return
 const d=button.dataset
 if('state' in d)return selectState(button)
 if(button.classList.contains('photo-link')){
  dialog.close()
  $('#reference').open=true
  $('#reference').scrollIntoView()
  return
 }
 if('use' in d){
  dialog.close()
  root.dispatchEvent(new CustomEvent('compose',{detail:d.use}))
  return
 }
 if('close' in d)return dialog.close()
 if('open' in d||'compare' in d){
  if(!dialog.open)focusCard=button
  return show(d.open??d.compare,'compare' in d)
 }
 if('save' in d){
  const i=d.save
  if(saved.has(i))saved.delete(i);else saved.add(i)
  persist()
 }else if('cat' in d)category=d.cat
 else if(button.id==='saved'){savedOnly=!savedOnly;category='all';search.value=''}
 else if('reset' in d){savedOnly=false;category='all';search.value=''}
 else return
 render()
 if('cat' in d)$(`[data-cat="${category}"]`).focus({preventScroll:true})
 if('save' in d)$(`[data-save="${d.save}"]`)?.focus({preventScroll:true})
})
dialog.onclose=()=>focusCard?.focus({preventScroll:true})
search.oninput=render
document.addEventListener('keydown',e=>{
 if(!root.hidden&&e.key==='/'&&!dialog.open&&e.target!==search){e.preventDefault();search.focus()}
})
