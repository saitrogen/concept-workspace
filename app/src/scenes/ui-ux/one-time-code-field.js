import {PU,INK,SOFT,EDGE,GRAY,QUIET,rect,prog,out,lerp,pressed,stage,bar,bold,mid,line,arrow,dot,raised,n,touch,finger} from './_shared.js'
// A text message brings a code, one tap on the suggestion fills all six slots at once.
const IN=500, TAP=2000, FILL=TAP+100, CODE='482913'
function view(t){
  const rest=t===null
  const inP=rest?1:out(prog(t,IN,300)), full=rest||t>=FILL, held=!rest&&pressed(t,TAP)
  let s=rect(0,0,400,250,0,'#d8ecdf')+rect(62,6,276,260,30,INK)+rect(68,12,264,250,24,'#fff')
  s+=bold(83,89,'Code',20)
  for(let i=0;i<6;i++){
    const x=83+i*40
    s+=rect(x,96,34,48,8,full?SOFT:'#fff',`data-slot stroke="${full?PU:EDGE}" stroke-width="2.5"`)
    if(full)s+=bold(x+17,130,CODE[i],30,INK,mid)
    else if(i===0)s+=rect(x+15.5,106,3,28,1,PU)
  }
  s+=rect(68,156,264,94,0,'#e8e9f1')
  for(let r=0;r<2;r++)for(let i=0;i<7;i++)s+=rect(76+i*36,206+r*26,32,21,5,'#fff')
  if(rest||t>=IN+300){
    s+=rect(112,162,176,38,10,held?PU:'#fff',`data-suggestion stroke="${PU}" stroke-width="3"`)+bold(200,190,CODE,26,held?'#fff':INK,mid)
  }
  if(inP>0){
    s+=`<g data-banner transform="translate(0 ${n((inP-1)*80)})">`+raised(74,18,252,48,INK,14)
    s+=rect(84,27,32,30,8,'#35a86b')+line('M91 36h18v11h-10l-5 5v-5h-3Z','#fff',2.5)+bold(126,51,'Code '+CODE,26,'#fff')+'</g>'
  }
  return s
}
export default {
  end: 4000,
  draw(t){
    // At rest: message, then suggestion (tapped), then slots.
    if(t===null)return view(t)+line('M77 66V181',PU,5)+arrow(77,181,108,181,PU,5)+arrow(200,161,200,146,PU,6)+finger(266,196,true)
    return view(t)+(t>=1300&&t<2900?touch(t,[[1300,370,250],[1900,266,196],[2400,266,196],[2900,390,260]],[TAP]):'')
  },
  frames: [[400,'Screen wants code'],[1200,'Text message arrives'],[2050,'Tap the code'],[4000,'All six fill']],
  label: 'A text message with the code 482913 slides in, the person taps that number above the keyboard, and all six empty slots fill at once.'
}
