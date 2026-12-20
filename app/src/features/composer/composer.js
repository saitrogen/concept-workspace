import {groups,byId} from '../../shared/library.js'
import {icon,picture} from '../../shared/gallery-ui.js'
import {createPreview} from './preview.js'
import {options,slot} from './options.js'
import {symbols} from '../../shared/presentation.js'
const $=s=>document.querySelector('#compose').querySelector(s)
const {drawPreview,loaded}=createPreview($('canvas'))
const defaults=['medium-shot','eye-level','soft-daylight','photorealism']
let selected=[...defaults]
$('#controls').innerHTML=options.map(({group,choices})=>{
 const {title}=groups.find(x=>x.id===group)
 return `<div role="group" aria-label="${title}"><h2>${icon(symbols[group])}${title}</h2>
 <div class="options">${Object.keys(choices).map(id=>byId.get(id)).map(x=>
 `<button data-choice="${x.id}" title="${x.short}" aria-label="${x.name}">${picture(x)}${x.name}</button>`).join('')}</div></div>`
}).join('')
const codes=()=>selected.map((id,i)=>options[i].choices[id])
const copyButton=$('#copy')
const description=$('#description')
const copyLabel='<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>Copy prompt'
let ready=false
function update(){
 for(const button of document.querySelectorAll('#compose [data-choice]'))
  button.setAttribute('aria-pressed',selected.includes(button.dataset.choice))
 const [shot,angle,light,style]=selected.map(i=>byId.get(i).phrase)
 description.textContent=`Show a woman in a mustard-yellow jacket on a coastal path above the sea. Use ${shot}. View her from ${angle}. Use ${light}. Render the scene in ${style}.`
 copyButton.innerHTML=copyLabel
 copyButton.disabled=false
 $('canvas').setAttribute('aria-label','Illustrative preview. '+selected.map(i=>byId.get(i).name).join(', '))
 if(ready) drawPreview(...codes())
}
$('#controls').onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 choose(button.dataset.choice)
}
export function choose(id){
 if(!slot.has(id))return
 selected[slot.get(id)]=id
 update()
}
$('#clear').onclick=()=>{selected=[...defaults];update()}
copyButton.onclick=async()=>{
 const text=description.textContent
 try{
  await navigator.clipboard.writeText(text)
  if(description.textContent===text)copyButton.textContent='Copied ✓'
 }catch{
  window.getSelection().selectAllChildren(description)
  copyButton.textContent='Copy manually'
 }
}
update()
loaded.then(()=>{
 $('canvas').dataset.ready='true'
 ready=true
 update()
}).catch(()=>{$('canvas').after('Preview unavailable. Reload to try again.')})

$('#transfer').onclick=()=>{
 document.querySelector('#compose').dispatchEvent(new CustomEvent('studio',{detail:codes().slice(0,2)}))
}
