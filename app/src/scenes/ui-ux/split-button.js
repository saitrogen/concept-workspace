import {PU,INK,SOFT,rect,prog,out,stage,bold,mid,line,hand,arrow,dot,n} from './_shared.js'
// Press only the arrow end: that part darkens, the arrow turns and other ways to send drop down.
const PRESS=900, OPEN=PRESS+60, D=200, DEEP='#35198f'
function view(t){
  const rest=t===null
  const on=rest||t>=PRESS, p=rest?1:out(prog(t,OPEN,D))
  let s=stage('#f9e3c4')
  s+=rect(40,38,320,68,14,PU)
  s+=`<path data-arrow-part d="M264 38h82q14 0 14 14v40q0 14-14 14h-82Z" fill="${on?DEEP:PU}"/>`
  s+=line('M264 38v68','#fff',5,'stroke-linecap="butt"')
  s+=bold(152,84,'Send',34,'#fff',mid)
  s+=`<g transform="translate(312 72) rotate(${n(180*p)})">${line('M-15-7L0 9 15-7','#fff',6)}</g>`
  if(p>0){
    s+=`<g data-menu opacity="${n(p)}" transform="translate(0 ${n(114*(1-p))}) scale(1 ${n(p)})">`
      +rect(148,114,212,108,13,'#fff',`stroke="${INK}" stroke-width="3"`)
      +rect(156,122,196,44,9,SOFT)
      +bold(170,152,'Send later',23)+bold(170,201,'Send quietly',23)+'</g>'
  }
  return s
}
export default {
  end: 3200,
  draw: t => view(t)+(t===null
    ?arrow(86,160,86,114,PU,5)+bold(86,190,'sends now',20,PU,mid)+hand(0,[[0,330,78]])
    :hand(t,[[0,190,205],[750,330,78],[1700,330,78],[2500,372,190]],[PRESS])),
  frames: [[450,'One button, two parts'],[960,'Press only the arrow'],[1600,'Other ways drop down'],[3200,'Nothing sent yet']],
  label: 'On a wide Send button, pressing only the small arrow end darkens that part, turns the arrow and drops down Send later and Send quietly, while nothing is sent.'
}
