import {PU,INK,SOFT,rect,prog,out,inout,lerp,stage,bar,bold,mid,line,hand,arrow,text,EDGE,QUIET,GRAY,n} from './_shared.js'
// One long list in pages: click 3, then Next.
const A=700, B=2000
const lists={2:['4','5','6'],3:['7','8','9'],4:['10','11','12']}
const X=i=>40+i*55
function view(t){
  const rest=t===null
  const page=rest?2:t<A+80?2:t<B+80?3:4
  const p=page===2?1:out(prog(t,page===3?A+80:B+80,220))
  let s=stage('#d8e9d2')+`<g opacity="${n(.15+.85*p)}" transform="translate(${n(24*(1-p))} 0)">`
  lists[page].forEach((num,i)=>{const y=28+i*42
    s+=rect(36,y,328,34,8,'#f0f1f6')+bold(50,y+23,num,17,QUIET)+bar(90,y+12,[170,120,145][(i+page)%3],10)})
  s+='</g>'
  const box=(i,label,on)=>rect(X(i),170,46,50,11,on?PU:'#fff',on?'':`stroke="${EDGE}" stroke-width="2"`)+label
  s+=box(0,line(`M${X(0)+28} 186l-9 9 9 9`),false)
  for(let k=1;k<=4;k++)s+=box(k,bold(X(k)+23,203,k,23,k===page?'#fff':INK,mid),k===page)
  s+=box(5,line(`M${X(5)+19} 186l9 9-9 9`),false)
  return s
}
export default {
  end: 2900,
  draw: t => view(t)+(t===null?line('M133 165Q160 140 188 162',PU,5)+line('M175 159l13 3 1-14',PU,5):hand(t,[[0,260,120],[600,210,198],[1400,210,198],[1900,335,198],[2400,335,198],[2900,360,130]],[A,B])),
  frames: [[0,'Page 2 marked'],[750,'Click 3'],[1500,'Next three items'],[2900,'Next goes to 4']],
  label: 'A numbered bar under a short list; clicking a number or the next arrow swaps in the next items and moves the mark.'
}
