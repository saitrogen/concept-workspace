import {PU,INK,rect,prog,inout,stage,bold,mid,line,hand,dot,n} from './_shared.js'
// The scenery drifts behind two buttons: hidden by the solid one, visible through the outline one.
const OVER=3600
function view(t){
  const rest=t===null
  const dx=rest?30:60*prog(t,0,3000)
  const hover=rest?1:inout(prog(t,OVER,150))
  let s=stage('#f9e3c4','#27406b')
  s+=`<svg x="16" y="14" width="368" height="222" viewBox="16 14 368 222"><rect x="16" y="14" width="368" height="222" fill="#27406b"/><g data-land transform="translate(${n(-dx)} 0)">`
  s+=dot(120,62,26,'#ffd166')+`<path d="M0 200L70 92l60 80 70-104 80 108 60-70 100 110v40H0Z" fill="#3f6f8f"/>`
  s+=`<path d="M0 196q60-40 130-6t140-4 190-6v70H0Z" fill="#2f7d5b"/>`
  for(const x of [62,146,230,314,398])s+=rect(x-5,160,10,44,3,'#6b3f2a')+dot(x,148,29,'#e4572e')
  s+='</g></svg>'
  s+=rect(40,120,142,62,14,PU,'data-solid')+bold(111,160,'Book',25,'#fff',mid)
  s+=rect(204,120,160,62,14,'#fff',`data-fill opacity="${n(.28*hover)}"`)
  s+=rect(204,120,160,62,14,'none','data-ghost stroke="#fff" stroke-width="4"')
  s+=bold(284,159,'Learn more',23,'#fff',`${mid} stroke="${INK}" stroke-width="4" paint-order="stroke"`)
  return s
}
export default {
  end: 4600,
  draw: t => view(t)+(t===null
    ?line('M284 82v26M274 98l10 11 10-11','#fff',5)+bold(284,70,'see-through',22,'#fff',`${mid} stroke="${INK}" stroke-width="4" paint-order="stroke"`)+hand(0,[[0,336,170]])
    :hand(t,[[0,350,200],[3000,350,200],[3600,330,166]])),
  frames: [[500,'Two buttons'],[2200,'Scenery shows through'],[3500,'Pointer moves over'],[4600,'It fills faintly']],
  label: 'Scenery drifts behind a solid Book button and an outline Learn more button, showing only through the outline one, which then fills faintly under the pointer.'
}
