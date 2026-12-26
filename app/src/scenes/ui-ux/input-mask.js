import {PU,INK,SOFT,GRAY,rect,prog,stage,bar,bold,mid,line,dot,arrow,n} from './_shared.js'
// Digits are typed and a space opens by itself after every fourth. A letter pressed halfway, with room left, does nothing.
const FIRST=300, STEP=170, HALF=10, PAUSE=1200, LETTER=FIRST+HALF*STEP+250, AGAIN=FIRST+HALF*STEP+PAUSE, LAST=AGAIN+(15-HALF)*STEP, CODE='4111111111111111'
const W=17, GAP=14, X0=43
const xAt=i=>X0+i*W+Math.floor(i/4)*GAP
function key(x,y,w,label,down,size=28,a=''){
  const d=down?6:0
  return rect(x,y+8,w,48,11,INK)+rect(x,y+d,w,48,11,down?PU:'#fff',`data-key="${label}" data-down="${down?1:0}" stroke="${INK}" stroke-width="3" ${a}`)
    +bold(x+w/2,y+d+34,label,size,down?'#fff':INK,mid)
}
function view(t){
  const rest=t===null
  const typed=(from,max)=>Math.max(0,Math.min(max,Math.floor((t-from)/STEP)+1))
  const count=rest?HALF:typed(FIRST,HALF)+typed(AGAIN,16-HALF)
  let s=stage('#dbe6fb')+bold(32,54,'Card number',24)
  s+=rect(28,68,344,66,12,'#fff',`stroke="${PU}" stroke-width="3.5"`)
  for(let i=0;i<count;i++)s+=bold(xAt(i)+W/2,112,CODE[i],30,INK,mid)
  // the space opens the moment the fourth digit lands
  for(let g=1;g<4;g++){
    if(count<g*4)continue
    // an arrow under the box marks the new gap: nothing in the gap can pass for a character
    const c=xAt(g*4)-GAP/2
    s+=line(`M${c} 158V139M${c-6} 146l6-7 6 7`,PU,4,'data-gap')
  }
  if(count<16){
    const x=count?xAt(count-1)+W+(count%4?1:GAP+1):X0
    s+=rect(x,88,3,30,1,PU)
  }
  const first=t<AGAIN, typing=!rest&&count>0&&(first?t<FIRST+HALF*STEP:t<LAST+150)
  const hit=typing&&(t-(first?FIRST:AGAIN))%STEP<110
  s+=key(32,164,58,typing?CODE[count-1]:'1',hit)
  const bad=rest||(t>=LETTER&&t<LETTER+700)
  s+=key(310,164,58,'A',!rest&&t>=LETTER&&t<LETTER+450)
  if(bad)s+=dot(366,166,15,'#d6453d','data-refused stroke="#fff" stroke-width="3"')+line('M360 160l12 12M372 160l-12 12','#fff',3.5)
  return s
}
export default {
  end: LAST+900,
  draw: view,
  frames: [[FIRST+2*STEP,'You type digits'],[FIRST+7*STEP+60,'Spaces add themselves'],[LETTER+200,'Letter is refused'],[LAST+900,'Neatly grouped']],
  label: 'Sixteen digits are typed into the card number field, a space appears by itself after every fourth one without the person typing it. A letter pressed halfway has no effect.'
}
