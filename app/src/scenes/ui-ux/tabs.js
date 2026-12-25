import {PU,INK,SOFT,rect,prog,out,inout,lerp,stage,bar,bold,mid,line,hand,text,QUIET,EDGE,arrow,dot,n} from './_shared.js'
// Click Reviews, then Photos: the marker moves and only the panel below changes.
const A=700, B=2100
const names=['Details','Reviews','Photos'], X=i=>36+i*110
const star=(x,y)=>`<path transform="translate(${x} ${y}) scale(1.7)" d="M10 0l3 6.500 7 .8-5 5 1.500 7-6.500-3.500-6.500 3.500 1.500-7-5-5 7-.8Z" fill="${INK}"/>`
const panels=[
  ()=>bold(46,146,'Length 6 km',21)+bold(46,182,'Climb 320 m',21)+line('M220 196l40-58 28 36 22-24 42 46Z',EDGE,4),
  ()=>[0,1,2,3,4].map(i=>star(91+i*46,130)).join('')+bar(70,188,260,12)+bar(110,210,180,12),
  ()=>[0,1,2].map(i=>rect(46+i*106,130,94,88,8,['#cfe2fa','#d8e9d2','#f8e5cc'][i])+`<path d="M${52+i*106} 210l26-38 18 22 12-12 26 28Z" fill="#7fa08a"/>`+dot(118+i*106,148,8,'#f4c96b')).join('')
]
function view(t){
  const rest=t===null
  const k=rest?1:t<A+60?0:t<B+60?1:2
  const x=rest?X(1):lerp(lerp(X(0),X(1),inout(prog(t,A+60,200))),X(2),inout(prog(t,B+60,200)))
  const fade=rest?1:out(prog(t,k===1?A+60:k===2?B+60:-200,200))
  let s=stage('#e1dcfb')+rect(36,36,328,58,0,'#e4e5ed')
  s+=`<path d="M${n(x)} 94V44q0-12 12-12h84q12 0 12 12v50" fill="#fff" stroke="${PU}" stroke-width="4"/>`+rect(n(x+22),80,64,6,3,PU)
  names.forEach((w,i)=>{const on=i===k;s+=bold(X(i)+54,68,w,on?21:18,on?PU:QUIET,mid)})
  s+=line(`M36 94H${n(x)}M${n(x+108)} 94H364`,PU,4)
  s+=`<g opacity="${n(.15+.85*fade)}">${panels[k]()}</g>`
  return s
}
export default {
  end: 3000,
  draw: t => view(t)+(t===null?arrow(88,18,184,18,PU,5)+hand(0,[[0,218,72]]):hand(t,[[0,140,190],[600,200,68],[1500,200,68],[2000,312,68],[2500,312,68],[3000,340,100]],[A,B])),
  frames: [[0,'Details is open'],[1200,'Reviews, same spot'],[2150,'Marker moves over'],[3000,'Only panel changed']],
  label: 'A row of three tabs where clicking another tab moves the marker and swaps the content below in the same place.'
}
