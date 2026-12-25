import {PU,INK,SOFT,rect,prog,out,stage,raised,bar,bold,mid,line,hand,text,QUIET,dot,n} from './_shared.js'
// The pointer rests on an icon, half a second passes, the name appears.
const ARRIVE=600, SHOW=1100, LEAVE=2600
const icons=['M16 1l4.500 10 10.500 1-8 7 2.500 11-9.500-6-9.500 6 2.500-11-8-7 10.500-1Z','M2 3h28v8H2zM4 11v17h24V11M11 18h10','M3 7h26M11 7V2h10v5M6 7l2 22h16l2-22M13 13v11M19 13v11']
function view(t){
  const rest=t===null
  const over=rest||(t>=ARRIVE-80&&t<LEAVE+120)
  const p=rest?1:out(prog(t,SHOW,150))*(1-prog(t,LEAVE+150,150))
  let s=stage('#f8e5cc')+bar(36,34,140,12)
  icons.forEach((d,i)=>{const x=60+i*102,on=i===1&&over
    s+=rect(x,130,76,76,18,on?SOFT:'#eceef4',on?`stroke="${PU}" stroke-width="3.5"`:'')+`<g transform="translate(${x+22} 152)">${line(d,INK,3)}</g>`})
  // The wait ring fills while the pointer rests.
  if(!rest&&t>=ARRIVE&&t<SHOW){const q=prog(t,ARRIVE,SHOW-ARRIVE),C=2*Math.PI*15
    s+=`<circle cx="262" cy="112" r="15" fill="#fff" stroke="#d6d8e1" stroke-width="6"/><circle cx="262" cy="112" r="15" fill="none" stroke="${PU}" stroke-width="6" stroke-dasharray="${n(C*q)} ${n(C)}" transform="rotate(-90 262 112)"/>`}
  if(p>0)s+=`<g opacity="${n(p)}" transform="translate(0 ${n(6*(1-p))})">${raised(118,50,164,56,INK,12)}<path d="M186 104l14 16 14-16Z" fill="${INK}"/>${bold(200,87,'Archive',26,'#fff',mid)}</g>`
  return s
}
export default {
  end: 3200,
  draw: t => view(t)+(t===null?hand(0,[[0,216,180]]):hand(t,[[0,350,222],[ARRIVE,216,180],[2300,216,180],[2900,340,224]])),
  frames: [[0,'Three bare icons'],[900,'Rest and wait'],[1700,'Name appears'],[3200,'Move away, gone']],
  label: 'The pointer rests on a box icon, and after a short wait a small dark label above it says Archive.'
}
