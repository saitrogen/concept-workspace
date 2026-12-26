import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bold,line,hand,dot,n} from './_shared.js'
// No buttons on screen. Right-click low in a corner of the middle photo: its menu opens at that very point, and a mark stays there.
const PRESS=1100, D=100, X=226, Y=92
const photo=(x,sky,hill,sun)=>rect(x,34,94,78,8,sky)+dot(x+sun,54,10,'#ffc83d')+`<path d="M${x} 104l30-30 24 20 14-11 26 23v-2q0 8-8 8H${x+8}q-8 0-8-8Z" fill="${hill}"/>`
function mouse(lit){
  return line('M76 140q0-14 14-18',INK,3)
    +rect(42,138,68,88,34,'#fff',`stroke="${INK}" stroke-width="3.5"`)
    +`<path data-right-button d="M76 140q32 0 32 36v4H76Z" fill="${lit?PU:'#fff'}"/>`
    +line('M76 139v41M44 180h64',INK,3.5)
    +(lit?line('M112 144l12-9M118 162l15-3',PU,5):'')
}
function view(t){
  const rest=t===null
  const on=rest||t>=PRESS, p=rest?1:out(prog(t,PRESS,D))
  let s=stage('#d9eede')
  s+=photo(34,'#cde8f8','#7fa08a',22)+photo(151,'#fbdcc8','#b5654d',70)+photo(268,'#dcd6fa','#6f6bb0',26)
  if(on)s+=rect(146,29,104,88,11,'none',`data-outline stroke="${PU}" stroke-width="5"`)
  s+=mouse(rest||(t>=PRESS&&t<PRESS+500))
  if(p>0){
    s+=`<g data-menu opacity="${n(p)}">`
      +rect(X,Y,150,128,12,'#fff',`stroke="${INK}" stroke-width="3"`)
      +(t>=2600?rect(X+7,Y+47,136,36,8,SOFT):'')
      +bold(X+22,Y+34,'Copy',22)+bold(X+22,Y+73,'Rename',22)+bold(X+22,Y+112,'Delete',22,'#b3261e')+'</g>'
    s+=dot(X,Y,8,PU,'data-click stroke="#fff" stroke-width="3"')
  }
  return s
}
export default {
  end: 3200,
  draw: t => view(t)+(t===null?hand(0,[[0,X,Y]]):hand(t,[[0,300,200],[850,X,Y],[2100,X,Y],[2700,330,150]],[PRESS])),
  frames: [[450,'No buttons anywhere'],[1150,'Right-click a photo'],[1900,'Menu at pointer'],[3200,'It opened right there']],
  label: 'On a screen with three photos and no buttons, a right-click on the middle photo outlines it and opens Copy, Rename and Delete exactly where the pointer is. A mark stays at that point.'
}
