import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bar,bold,mid,line,hand,arrow,dot,n} from './_shared.js'
// A file row with two buttons and three dots: press the dots and the other actions open from them.
const PRESS=900, D=200, DOTX=330, DOTY=68
const button=(x,label)=>rect(x,46,80,44,10,'#fff',`stroke="${EDGE}" stroke-width="2.5"`)+bold(x+40,76,label,21,INK,mid)
function view(t){
  const rest=t===null
  const on=rest||t>=PRESS, p=rest?1:out(prog(t,PRESS+60,D))
  let s=stage('#dbe8f7')+rect(26,34,348,68,12,'#f1f1f7')
  s+=`<path d="M40 48h22l10 10v32H40Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`+bar(46,66,19,5,EDGE)+bar(46,77,19,5,EDGE)
  s+=bar(82,63,36,10,'#b9bdcb')
  s+=button(128,'Open')+button(216,'Share')
  s+=rect(304,46,52,44,10,on?PU:'#fff',`data-dots stroke="${on?PU:EDGE}" stroke-width="2.5"`)
  for(const dx of [-14,0,14])s+=dot(DOTX+dx,DOTY,5,on?'#fff':INK)
  if(p>0){
    s+=`<g data-menu opacity="${n(p)}" transform="translate(${n(356*(1-p))} ${n(90*(1-p))}) scale(${n(p)})">`
      +`<path d="M316 108l14-17 14 17Z" fill="${INK}"/>`
      +rect(186,106,170,120,13,'#fff',`stroke="${INK}" stroke-width="3"`)
      +bold(204,134,'Rename',22)+bold(204,170,'Move',22)
      +line('M188 185h166',EDGE,2)+bold(204,213,'Delete',22,'#b3261e')+'</g>'
  }
  return s
}
export default {
  end: 3200,
  draw: t => view(t)+(t===null
    ?arrow(124,164,176,164,PU,5)+bold(76,171,'the rest',22,PU,mid)+hand(0,[[0,DOTX+4,DOTY+6]])
    :hand(t,[[0,110,200],[750,DOTX+4,DOTY+6],[1800,DOTX+4,DOTY+6],[2600,130,190]],[PRESS])),
  frames: [[500,'Two buttons, then dots'],[960,'Press three dots'],[1700,'The rest opens'],[3200,'Row stays put']],
  label: 'A file row shows Open, Share and three dots, and pressing the dots opens a small list from them with Rename, Move and Delete.'
}
