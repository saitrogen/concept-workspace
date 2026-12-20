const paths={
 search:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 frame:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5 M7 9h10v6H7z',
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 brush:'M9 14 19 3q3-1 2 2L12 17z M9 14Q5 13 5 17q0 2-3 3 9 3 10-3',
 compare:'M3 5h7v14H3zM14 5h7v14h-7z',
 arrow:'M5 12h14m-6-6 6 6-6 6', close:'M5 5l14 14M5 19 19 5'
}
const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const $=s=>document.querySelector(s)
const gallery=$('#gallery'), dialog=$('dialog'), panel=$('#panel'), search=$('input')
let category=-1, savedOnly=false, saved=new Set(), focusCard
try {saved=new Set(JSON.parse(localStorage.getItem('explorer-saved')||'[]').filter(i=>items[i]))} catch {}
$('#search').insertAdjacentHTML('afterbegin',icon('search'))
const picture=({i,g,name,short})=>{
 const pos=i-[0,4,7,10][g]
 return `<span role="img" aria-label="AI illustration of ${name}. ${short}" class="pic" style="background-image:url(images/${groups[g][1]}.png);background-position:${pos%2?'99.6':'0.4'}% ${pos>1?'99.6':'0.4'}%"></span>`
}
function render(){
 $('#saved').innerHTML=icon('save')+'<span>Saved</span> '+saved.size
 $('#saved').setAttribute('aria-label','Saved concepts, '+saved.size)
 $('#saved').setAttribute('aria-pressed',savedOnly)
 $('nav').innerHTML=[['All concepts','','grid'],...groups].map(([label,,symbol],n)=>`<button data-cat="${n-1}" aria-pressed="${category===n-1}">${icon(symbol)}${label}</button>`).join('')
 const q=search.value.trim().toLowerCase()
 gallery.innerHTML=groups.map(([title,,symbol],g)=>{
  const visible=items.filter(x=>x.g===g&&(category===-1||category===g)&&(!savedOnly||saved.has(x.i))&&[title,x.name,x.short].join(' ').toLowerCase().includes(q))
  if(!visible.length)return ''
  return `<section><div class="heading"><h2>${title}</h2><span class="count">${visible.length}</span><button class="compare" data-compare="${visible[0].i}" aria-label="Compare ${title}">${icon('compare')}Compare</button></div><div class="cards" style="--cols:${g===1||g===2?3:4}">${visible.map(x=>`
    <article><button class="open" data-open="${x.i}">${picture(x)}<span class="copy"><strong>${x.name}${icon('arrow')}</strong><span>${x.short}</span></span></button>
    <button class="mark" data-save="${x.i}" aria-label="Save ${x.name}" aria-pressed="${saved.has(x.i)}">${icon('save')}</button></article>`).join('')}</div></section>`
 }).join('')||'<div class="empty"><h2>No concepts here yet</h2><p>Try another search or save a card with the bookmark button.</p><button data-reset>Show all concepts</button></div>'
}
function show(i,compare=false){
 const x=items[i], group=groups[x.g]
 const choices=items.filter(y=>y.g===x.g)
 const tabs=choices.map(y=>`<button data-open="${y.i}">${y.name}</button>`)
 panel.innerHTML=`<div class="top">${icon(group[2])}${group[0]}<button data-close aria-label="Close">${icon('close')}</button></div>`+
 (compare?`<h2>Compare ${group[0].toLowerCase()}</h2><p>${group[3]}</p><div class="pairs">${choices.map((y,j)=>`<div>${picture(y)}${tabs[j]}<p>${y.short}</p></div>`).join('')}</div>`:
 `<div class="detail"><div>${picture(x)}<small>AI-generated illustration</small></div><div><h2>${x.name}</h2><p>${x.short} ${x.detail}</p><details><summary>Look closer</summary><p>${x.note}</p></details><h3>Related concepts</h3><div class="links">${x.related.map(j=>`<button data-open="${j}">${items[j].name}${icon('arrow')}</button>`).join('')}</div><button class="primary" data-compare="${i}">${icon('compare')}Compare ${group[0].toLowerCase()}</button></div></div>`)
 if(compare)panel.innerHTML+='<small>AI-generated illustrations · Select a name to explore it.</small>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('[data-close]').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(e.target===dialog){dialog.close();return}
 if(!button)return
 const d=button.dataset
 if('close' in d)return dialog.close()
 if('open' in d||'compare' in d){
  if(!dialog.open)focusCard=button
  return show(Number(d.open??d.compare),'compare' in d)
 }
 if('save' in d){
  const i=Number(d.save)
  if(saved.has(i))saved.delete(i);else saved.add(i)
  try{localStorage.setItem('explorer-saved',JSON.stringify([...saved]))}catch{}
 }else if('cat' in d)category=Number(d.cat)
 else if(button.id==='saved'){savedOnly=!savedOnly;category=-1;search.value=''}
 else if('reset' in d){savedOnly=false;category=-1;search.value=''}
 else return
 render()
 if('cat' in d)$(`[data-cat="${category}"]`).focus({preventScroll:true})
 if('save' in d)$(`[data-save="${d.save}"]`)?.focus({preventScroll:true})
})
dialog.onclose=()=>focusCard?.focus({preventScroll:true})
search.oninput=render
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!dialog.open&&e.target!==search){e.preventDefault();search.focus()}
})
render()
