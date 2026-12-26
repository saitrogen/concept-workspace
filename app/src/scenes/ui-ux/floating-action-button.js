import {PU,INK,SOFT,rect,prog,out,inout,lerp,path,pressed,stage,bar,bold,line,arrow,dot,raised,n} from './_shared.js'
// A finger scrolls the list under a fixed round plus button, then presses it: an empty note grows out of it.
const PRESS=2500, GROW=PRESS+100, BX=256, BY=196
const SKIN='#f2b48c'
const finger=(x,y,down)=>`<g data-finger transform="translate(${n(x)} ${n(y)}) rotate(-32) scale(${down?.92:1})">${rect(-13,-12,26,66,13,SKIN,`stroke="${INK}" stroke-width="2.5"`)}${rect(-7,-7,14,16,7,'#fbe0cf')}</g>`
const colors=['#f4c96b','#7fb77e','#e58a6c','#5b86d6','#c58ad6']
const card=(i,y)=>rect(104,y,192,40,10,'#f0f1f6')+rect(114,y+9,22,22,6,colors[i%5])+bar(146,y+11,100+(i%3)*14,8,'#9298ac')+bar(146,y+25,80+(i%2)*30,7)
function view(t){
  const rest=t===null
  const s2=rest?58:120*inout(prog(t,200,1800))
  const g=rest?0:out(prog(t,GROW,300))
  let s=stage('#f9e3c4','#f9e3c4')+rect(90,6,220,240,28,INK)+rect(96,12,208,228,22,'#fff')
  s+=`<svg x="96" y="56" width="208" height="172" viewBox="96 56 208 172"><g data-list transform="translate(0 ${n(-s2)})">`
  for(let i=0;i<8;i++)s+=card(i,62+i*48)
  s+='</g></svg>'+bold(112,43,'Notes',22)+line('M104 54h192','#d6d8e1',2)
  const held=!rest&&pressed(t,PRESS)
  s+=dot(BX,BY+8,33,INK,'opacity=".2"')+dot(BX,BY,31,held?'#3b1d9e':PU,'data-fab stroke="#fff" stroke-width="3"')+line(`M${BX-13} ${BY}h26M${BX} ${BY-13}v26`,'#fff',5.5)
  if(g>0){
    const x=lerp(BX-31,96,g),y=lerp(BY-31,12,g),w=lerp(62,208,g),h=lerp(62,228,g)
    s+=rect(n(x),n(y),n(w),n(h),n(lerp(31,22,g)),'#fff',`data-sheet stroke="${PU}" stroke-width="4"`)
    if(g===1)s+=bold(114,52,'New note',22)+rect(114,72,3.5,28,1,PU)+line('M114 114h172M114 146h172M114 178h172M114 210h172','#d6d8e1',2)
  }
  return s
}
export default {
  end: 4200,
  draw(t){
    if(t===null)return view(t)+arrow(62,190,62,70,INK,7)+line('M256 162C262 120 300 100 320 96',PU,4,'stroke-dasharray="7 6"')
      +raised(318,44,62,78,'#fff',9)+line('M330 66h38M330 82h38M330 98h24','#9298ac',4)+line('M352 112l3-10 24-24 7 7-24 24Z',PU,3.5)
    let s=view(t)
    const [x,y]=path(t,[[0,150,205],[200,150,205],[2000,150,85],[2450,BX+4,BY+4],[2750,BX+4,BY+4],[3400,350,240]])
    const down=(t>=200&&t<2000)||pressed(t,PRESS)
    if(down)s+=dot(x,y,19,'none',`stroke="${PU}" stroke-width="4"`)
    const p=prog(t,PRESS,320)
    if(t>=PRESS&&p<1)s+=dot(BX,BY,32+24*out(p),'none',`stroke="${PU}" stroke-width="4" opacity="${n(1-p)}"`)
    return s+(t<3400?finger(x,y,down):'')
  },
  frames: [[1100,'List scrolls under'],[2520,'Press the plus'],[2700,'Note grows out'],[4200,'Empty new note']],
  label: 'A finger scrolls a list of notes while a round plus button stays in the bottom right corner, then presses it and an empty new note grows out of the button.'
}
