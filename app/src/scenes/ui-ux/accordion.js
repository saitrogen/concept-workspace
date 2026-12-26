import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bold,mid,line,hand,arrow,text,dot,n} from './_shared.js'
// Press the middle question: its answer unfolds under it and the third moves down. Press again to close.
const A=700, B=2700, LAG=150, D=200, H=70
// The press shows first, then the row moves. The ink ring stays readable on white and on purple.
const down=t=>[A,B].some(at=>t>=at&&t<at+250)
const ring=dot(258,98,24,'none','stroke="#fff" stroke-width="8"')+dot(258,98,24,'none',`stroke="${INK}" stroke-width="4"`)
const chevron=(y,turn,color)=>`<g transform="translate(322 ${y}) rotate(${n(180*turn)})">${line('M-8-4L0 4 8-4',color,3.5)}</g>`
function row(y,label,p=0,held=false){
  const on=p>0
  return rect(32,y,316,38,9,held?'#3b1d9e':on?PU:'#fff',`stroke="${held?INK:on?PU:EDGE}" stroke-width="${held?4:2}"`)
    +bold(48,y+25,label,18,on||held?'#fff':INK)+chevron(y+19,p,on||held?'#fff':INK)
}
function view(t){
  const rest=t===null
  const p=rest?1:out(prog(t,A+LAG,D))-out(prog(t,B+LAG,D))
  const h=n(H*p)
  let s=stage('#dbe8f7')+rect(16,14,368,18,9,'#e4e5ed')+dot(30,23,3.5,EDGE)+dot(42,23,3.5,EDGE)+dot(54,23,3.5,EDGE)
  if(h>0)s+=`<svg data-answer x="32" y="112" width="316" height="${n(h+6)}" viewBox="0 0 316 ${n(h+6)}">`
    +rect(1,-10,314,n(h+15),9,SOFT,`stroke="${PU}" stroke-width="2"`)
    +text(16,34,'Yes. You have 30 days',17,INK,'font-weight="600"')+text(16,58,'to send it back.',17,INK,'font-weight="600"')+'</svg>'
  s+=row(38,'Is it free?')+row(80,'Can I return it?',n(p),!rest&&down(t))+row(n(122+h),'When will it ship?')
  if(rest||down(t))s+=ring
  return s
}
export default {
  end: 3600,
  draw: t => view(t)+(t===null?arrow(367,126,367,208,PU,5)+hand(0,[[0,258,98]]):hand(t,[[0,250,215],[550,258,98],[A+500,258,98],[1700,330,150],[2200,330,150],[2600,258,98],[3000,258,98],[3600,300,190]],[A,B])),
  frames: [[800,'Press a question'],[1600,'Opens right below'],[2800,'Press it again'],[3600,'Folds away again']],
  label: 'Pressing the middle of three questions unfolds its answer right below and pushes the third question down, and pressing it again folds the answer away.'
}
