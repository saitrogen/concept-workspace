import {PU,INK,SOFT,rect,prog,out,stage,bar,bold,mid,line,hand,text,EDGE,QUIET,dot,arrow,n} from './_shared.js'
// Type an email, leave the field, the message appears right under it; fix it, it turns into a tick.
const TYPE=300, LEAVE=1550, BACK=2850, FIX=3200, AGAIN=4200
const bad='maya@example'
const RED='#b3261e', GREEN='#126c43'
function view(t){
  const rest=t===null
  let value=bad, state=1, focus=0, p=1, next=rest
  if(!rest){
    value=bad.slice(0,Math.floor(prog(t,TYPE,1000)*bad.length))+'.com'.slice(0,Math.floor(prog(t,FIX,600)*4.001))
    state=t<LEAVE?0:t<AGAIN?1:2
    focus=t<LEAVE?1:(t>=BACK&&t<AGAIN)?1:0
    next=(t>=LEAVE&&t<BACK)||t>=AGAIN
    p=state===1?out(prog(t,LEAVE+80,200)):state===2?out(prog(t,AGAIN+80,200)):0
  }
  const color=state===1?RED:state===2?GREEN:focus?PU:EDGE
  let s=stage('#f5dcda')+bold(36,42,'Email',18)
  const caret=focus?`<tspan fill="${PU}" font-weight="400">|</tspan>`:''
  s+=rect(36,52,328,54,11,'#fff',`stroke="${color}" stroke-width="4"`)+bold(52,87,value+caret,23)
  if(state===1)s+=`<g opacity="${n(p)}" transform="translate(0 ${n(-8*(1-p))})"><path d="M50 116l14 24H36Z" fill="${RED}"/>`+line('M50 124v7M50 135.500v.1','#fff',2.8)+bold(72,135,'Add the ending, like .com',20,RED)+'</g>'
  if(state===2)s+=`<g opacity="${n(p)}">`+dot(50,128,13,GREEN)+line('M44 128l4 4 8-9','#fff',3)+bold(72,135,'Looks right',20,GREEN)+'</g>'
  s+=bold(36,170,'Name',18)+rect(36,180,328,42,11,'#fff',`stroke="${next?PU:EDGE}" stroke-width="${next?4:2}"`)
  if(next)s+=line('M52 189v24',INK,2.5)
  return s
}
export default {
  end: 4800,
  draw: t => view(t)+(t===null?hand(0,[[0,160,204]]):hand(t,[[0,210,82],[1150,210,82],[LEAVE,150,204],[2400,150,204],[BACK,318,80],[3100,344,104],[3900,344,104],[AGAIN,150,204]],[LEAVE,BACK,AGAIN])),
  frames: [[900,'Typing: no error'],[2200,'Leave field: told'],[3450,'Fix it'],[4800,'Error gone']],
  label: 'After leaving an email field with a missing ending, an error appears right under it, and turns into a tick once fixed.'
}
