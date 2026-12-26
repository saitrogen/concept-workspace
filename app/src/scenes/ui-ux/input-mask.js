import {PU,INK,SOFT,EDGE,GRAY,rect,prog,stage,bar,bold,mid,line,dot,arrow,n} from './_shared.js'
// Sixteen digits typed without pause, a space opens by itself after every fourth, a letter key does nothing.
const FIRST=300, STEP=190, LAST=FIRST+15*STEP, LETTER=LAST+650, CODE='4111111111111111'
const W=17, GAP=14, X0=43
const xAt=i=>X0+i*W+Math.floor(i/4)*GAP
function key(x,y,w,label,down,size=28,a=''){
  const d=down?6:0
  return rect(x,y+8,w,48,11,INK)+rect(x,y+d,w,48,11,down?PU:'#fff',`data-key="${label}" data-down="${down?1:0}" stroke="${INK}" stroke-width="3" ${a}`)
    +bold(x+w/2,y+d+34,label,size,down?'#fff':INK,mid)
}
function view(t){
  const rest=t===null
  const count=rest?16:t<FIRST?0:Math.min(16,Math.floor((t-FIRST)/STEP)+1)
  let s=stage('#dbe6fb')+bold(32,54,'Card number',24)
  s+=rect(28,68,344,66,12,'#fff',`stroke="${PU}" stroke-width="3.5"`)
  for(let i=0;i<count;i++)s+=bold(xAt(i)+W/2,112,CODE[i],30,INK,mid)
  // the space opens the moment the fourth digit lands
  for(let g=1;g<4;g++){
    if(count<g*4)continue
    const c=xAt(g*4)-GAP/2, fresh=!rest&&t-(FIRST+(g*4-1)*STEP)<380
    s+=rect(c-GAP/2+1,118,GAP-2,8,3,PU,'data-gap')
    if(fresh||rest)s+=line(`M${c} 152V134M${c-6} 141l6-7 6 7`,PU,4)
  }
  if(count<16){
    const x=count?xAt(count-1)+W+(count%4?1:GAP+1):X0
    s+=rect(x,88,3,30,1,PU)
  }
  const typing=!rest&&count>0&&t<LAST+150
  const hit=typing&&(t-FIRST)%STEP<120
  s+=key(32,164,58,typing?CODE[count-1]:'1',hit)
  s+=rect(108,172,164,48,11,'none',`stroke="${EDGE}" stroke-width="2.5" stroke-dasharray="7 5"`)+bold(190,203,'space',22,EDGE,mid)
  const bad=rest||(t>=LETTER&&t<LETTER+500)
  s+=key(310,164,58,'A',!rest&&t>=LETTER&&t<LETTER+300)
  if(bad)s+=dot(366,166,15,'#d6453d','data-refused stroke="#fff" stroke-width="3"')+line('M360 160l12 12M372 160l-12 12','#fff',3.5)
  return s
}
export default {
  end: LETTER+900,
  draw: view,
  frames: [[FIRST+2*STEP,'You type digits'],[FIRST+7*STEP+60,'Spaces add themselves'],[LETTER+200,'Letter is refused'],[LETTER+900,'Neatly grouped']],
  label: 'Sixteen digits are typed into the card number field, a space appears by itself after every fourth one, the space key is never pressed, and a letter key has no effect.'
}
