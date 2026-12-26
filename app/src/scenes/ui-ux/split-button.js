import {PU,INK,rect,prog,out,lerp,stage,bold,mid,line,hand,dot,n} from './_shared.js'
// Press Send and one message goes at once. Then press only the arrow end: other ways to send drop down.
const SEND=700, FLY=SEND+60, PRESS=2500, GONE=1750, OPEN=PRESS+60, D=200, DEEP='#35198f'
// The sent message leaves the Send part and is gone before the arrow is pressed: opening the menu sends nothing.
function sent(p){
  const x=lerp(152,82,p), y=lerp(72,158,p), k=lerp(.6,1,p)
  return `<g data-sent transform="translate(${n(x)} ${n(y)}) scale(${n(k)})">`
    +rect(-30,-20,60,40,6,'#fff',`stroke="${INK}" stroke-width="3"`)+line('M-27-16L0 4 27-16',INK,3)
    +dot(29,18,12,'#2e7d46')+line('M23 18l4 4 8-9','#fff',3)+'</g>'
    +(p===1?bold(82,208,'Sent',22,INK,mid):'')
}
const clock=(x,y)=>dot(x,y,11,'none',`stroke="${INK}" stroke-width="2.5"`)+line(`M${x} ${y-6}v6h5`,INK,2.5)
const hush=(x,y)=>line(`M${x-9} ${y+6}h18q-3-3-3-9 0-8-6-8t-6 8q0 6-3 9ZM${x-3} ${y+10}h6`,INK,2.5)+line(`M${x-11} ${y-11}l22 22`,INK,2.5)
function view(t){
  const rest=t===null
  const on=rest||t>=PRESS, p=rest?1:out(prog(t,OPEN,D)), f=out(prog(t,FLY,350)), away=rest?1:prog(t,GONE,250)
  let s=stage('#f9e3c4')
  s+=rect(40,38,320,68,14,PU)
  if(!rest&&t>=SEND&&t<SEND+300)s+=`<path data-main-pressed d="M264 38H54q-14 0-14 14v40q0 14 14 14h210Z" fill="${DEEP}"/>`
  s+=`<path data-arrow-part d="M264 38h82q14 0 14 14v40q0 14-14 14h-82Z" fill="${on?DEEP:PU}"/>`
  s+=line('M264 38v68','#fff',5,'stroke-linecap="butt"')
  s+=bold(152,84,'Send',34,'#fff',mid)
  s+=`<g transform="translate(312 72) rotate(${n(180*p)})">${line('M-15-7L0 9 15-7','#fff',6)}</g>`
  if(!rest&&t>=FLY&&away<1)s+=`<g opacity="${n(1-away)}">${sent(f)}</g>`
  if(p>0){
    s+=`<g data-menu opacity="${n(p)}" transform="translate(0 ${n(114*(1-p))}) scale(1 ${n(p)})">`
      +rect(148,114,212,108,13,'#fff',`stroke="${INK}" stroke-width="3"`)
      +clock(176,144)+bold(196,152,'Send later',22)+hush(176,193)+bold(196,201,'Send quietly',22)+'</g>'
  }
  return s
}
export default {
  end: 4600,
  draw: t => view(t)+(t===null
    ?hand(0,[[0,330,78]])
    :hand(t,[[0,190,205],[600,170,80],[1800,170,80],[2350,330,78],[3300,330,78],[4100,366,196]],[SEND,PRESS])),
  frames: [[350,'One button, two parts'],[1300,'Send goes at once'],[2540,'Press only the arrow'],[4600,'Other ways drop down']],
  label: 'On a wide Send button, pressing the main part sends one message at once. Then pressing only the small arrow end darkens that part, turns the arrow and drops down Send later and Send quietly.'
}
