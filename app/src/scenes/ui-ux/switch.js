import {PU,INK,rect,prog,out,inout,lerp,stage,bar,bold,mid,line,hand,arrow,text,dot,n} from './_shared.js'
// Flip it: the page turns dark at once, with no Save button.
const ON=800, OFF=2400
function view(t){
  const rest=t===null
  const p=rest?1:inout(prog(t,ON+40,200))*(1-inout(prog(t,OFF+40,200)))
  const dark=p>.5
  let s=stage('#d5e4f7',dark?'#202231':'#fff')+rect(36,32,328,70,12,dark?'#34374a':'#e9eaf0')+bar(52,50,150,12,dark?'#565a73':'#cfd1dc')+bar(52,76,270,10,dark?'#4a4d63':'#d6d8e1')
  const fg=dark?'#fff':INK
  s+=bold(36,158,'Dark mode',24,fg)+bold(36,192,dark?'On':'Off',21,fg)
  s+=rect(204,130,156,82,41,dark?'#8b6cf6':'#737888')
  const x=lerp(245,319,p)
  s+=dot(x,171,33,'#fff')+(dark?line(`M${n(x-14)} 171l10 10 18-20`,PU,5.5):line(`M${n(x-11)} 160l22 22M${n(x+11)} 160l-22 22`,'#737888',5))
  return s
}
export default {
  end: 3200,
  draw: t => view(t)+(t===null?dot(245,171,31,'none','stroke="#fff" stroke-width="3" stroke-dasharray="6 6"')+arrow(236,118,330,118,'#b5a5f3',6):hand(t,[[0,150,220],[650,250,176],[1500,250,176],[2200,318,176],[2700,318,176],[3200,300,225]],[ON,OFF])),
  frames: [[0,'Off'],[950,'One press'],[1600,'Dark at once'],[3200,'Press again: off']],
  label: 'A switch slides to On and the page turns dark at once, then slides back to Off.'
}
