import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bar,bold,line,hand,text,dot,lerp,n} from './_shared.js'
// Press the second sender: it stays highlighted and only the right pane changes.
const PRESS=900, D=200
const people=[['Mia','#e58a6c'],['Sam','#4d9c78'],['Ana','#5b86d6']]
const envelope=(x,y,fill)=>rect(x,y,30,21,3,fill,`stroke="${INK}" stroke-width="2"`)+line(`M${x+2} ${y+3}l13 9 13-9`,INK,2)
const row=(i,on)=>{const y=40+i*62,[name,c]=people[i]
  return (on>0?`<g opacity="${n(on)}">${rect(22,y,128,54,10,PU)}</g>`:'')
    +envelope(32,y+17,c)+bold(72,y+34,name,20,on>.5?'#fff':INK)}
// An open letter standing in its envelope, under the sender and the subject.
function letter(name,subject,color,widths){
  const edge=`stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`
  return bold(172,50,name,24)+text(172,80,subject,20,INK,'font-weight="650"')
    +`<path d="M178 156L270 94 362 156Z" fill="${color}" ${edge}/>`
    +rect(194,110,152,100,5,'#fff',edge)+widths.map((w,i)=>bar(208,124+i*17,w,8)).join('')
    +`<path d="M178 156L270 204 362 156V224H178Z" fill="${color}" ${edge}/>`
}
const mia=()=>letter('Mia','Your photos','#f2b8a2',[124,96,112])
const sam=()=>letter('Sam','Picnic plan','#a9d8bd',[90,124,70])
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
  draw: t => view(t)+(t===null?hand(0,[[0,112,137]]):hand(t,[[0,250,215],[700,104,129],[1500,104,129],[2400,128,215]],[PRESS])),
  frames: [[500,'List and letter'],[960,'Press another name'],[1700,'Right side changes'],[2600,'List stays put']],
  label: 'On a mail screen, pressing the second sender highlights that row and changes the letter on the right while the list of senders stays beside it.'
}
