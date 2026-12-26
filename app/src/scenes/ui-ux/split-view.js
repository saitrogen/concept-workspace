import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bar,bold,line,hand,arrow,dot,lerp,n} from './_shared.js'
// Press the second sender: it stays highlighted and only the right pane changes.
const PRESS=900, D=200
const people=[['Mia','#e58a6c'],['Sam','#4d9c78'],['Ana','#5b86d6']]
const row=(i,on)=>{const y=40+i*62,[name,c]=people[i]
  return (on>0?`<g opacity="${n(on)}">${rect(22,y,124,54,10,PU)}</g>`:'')
    +dot(45,y+27,13,c,'stroke="#fff" stroke-width="2"')+bold(66,y+34,name,20,on>.5?'#fff':INK)}
const mia=()=>bold(172,66,'Mia',26)+bar(172,82,170,10)+bar(172,102,140,10)
  +rect(172,124,192,96,10,'#cde8f8')+dot(268,166,26,'#ffc83d')+`<path d="M172 210q96-40 192 0v4q0 6-10 6H182q-10 0-10-6Z" fill="#7fb77e"/>`
const sam=()=>bold(172,66,'Sam',26)+bar(172,82,150,10)+bar(172,102,185,10)
  +rect(172,124,192,96,10,'#bfe0c8')+rect(192,144,152,56,8,'#fff',`stroke="${INK}" stroke-width="3"`)
  +line('M304 146v52','#80869a',3,'stroke-dasharray="6 6"')+bar(206,159,80,10,'#4d9c78')+bar(206,178,56,9)+dot(324,172,9,'#4d9c78')
function view(t){
  const rest=t===null
  const p=rest?1:out(prog(t,PRESS+100,D))
  let s=stage('#dbe8f7')+rect(16,32,140,186,0,'#f1f1f7')
  s+=row(0,1-p)+row(1,p)+row(2,0)
  s+=line('M156 14V236',INK,4)
  if(p<1)s+=`<g opacity="${n(1-p)}">${mia()}</g>`
  if(p>0)s+=`<g opacity="${n(p)}">${sam()}</g>`
  return s
}
export default {
  end: 2600,
  draw: t => view(t)+(t===null?arrow(136,129,188,129,INK,6)+hand(0,[[0,102,137]]):hand(t,[[0,250,215],[700,104,129],[1500,104,129],[2400,128,215]],[PRESS])),
  frames: [[500,'List and letter'],[960,'Press another name'],[1700,'Right side changes'],[2600,'List stays put']],
  label: 'On a mail screen, pressing the second sender highlights that row and changes the letter on the right while the list of senders stays beside it.'
}
