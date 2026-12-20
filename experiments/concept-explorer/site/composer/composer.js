const defaults=[1,5,7,10]
let selected=[...defaults]
const phrases=[
 'a close-up that fills the frame with her face',
 'a medium shot that frames her from the waist up',
 'a full shot that includes her from head to toe',
 'a wide shot that gives the coastal landscape most of the frame',
 'a low angle looking up at her',
 'her eye level',
 'a high angle looking down at her',
 'soft daylight with gradual transitions into shadow',
 'golden hour light with warm, low sunlight',
 'backlighting with a bright rim around her silhouette',
 'photorealism with natural skin and fabric textures',
 'watercolor with flowing washes and delicate edges',
 'pixel art with a limited palette and crisp stepped edges',
 'low-poly 3D with angular forms and flat shading'
]
$('#controls').innerHTML=groups.map(([title,,symbol],g)=>
 `<div role="group" aria-label="${title}"><h2>${icon(symbol)}${title}</h2>
 <div class="options">${items.filter(x=>x.g===g).map(x=>
 `<button data-choice="${x.i}" title="${x.short}" aria-label="${x.name}">${picture(x)}${x.name}</button>`).join('')}</div></div>`
).join('')
const copyButton=$('#copy')
const description=$('#description')
const copyLabel='<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>Copy prompt'
let ready=false
function update(){
 for(const button of document.querySelectorAll('[data-choice]'))
  button.setAttribute('aria-pressed',selected.includes(+button.dataset.choice))
 const [shot,angle,light,style]=selected.map(i=>phrases[i])
 description.textContent=`Show a woman in a mustard-yellow jacket on a coastal path above the sea. Use ${shot}. View her from ${angle}. Use ${light}. Render the scene in ${style}.`
 copyButton.innerHTML=copyLabel
 copyButton.disabled=false
 $('canvas').setAttribute('aria-label','Illustrative preview. '+selected.map(i=>items[i].name).join(', '))
 if(ready) drawPreview(...selected)
}
$('#controls').onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 const item=items[button.dataset.choice]
 selected[item.g]=item.i
 update()
}
$('#reset').onclick=()=>{selected=[...defaults];update()}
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
Promise.all(sheets.map(img=>img.decode())).then(()=>{
 ready=true
 update()
}).catch(()=>{$('canvas').replaceWith('Preview unavailable. Reload to try again.')})
