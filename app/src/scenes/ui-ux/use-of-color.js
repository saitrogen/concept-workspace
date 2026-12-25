import {PU,INK,rect,prog,out,inout,lerp,stage,bar,bold,mid,line,text,dot,QUIET,n} from './_shared.js'
// Colored dots, then the color drains away, then words bring the meaning back.
const rows=[['Sketch',[22,118,83],'Ready'],['Cover',[197,52,68],'Failed']]
const GRAY=[118,118,118]
const mix=(c,p)=>`rgb(${c.map((v,i)=>Math.round(lerp(v,GRAY[i],p))).join(' ')})`
const file=(y)=>`<path d="M44 ${y-20}h19l10 10v30h-29Z" fill="#e5e2ff" stroke="#7766cd" stroke-width="2.5" stroke-linejoin="round"/>`
function still(){
  let s=stage('#dcdee4')+bold(200,44,'Seen without color',20,INK,mid)+rect(28,58,150,166,12,'#eceef2')+rect(188,58,184,166,12,'#fafafb')
  s+=bold(103,84,'Dot only',17,QUIET,mid)+bold(280,84,'Plus words',17,INK,mid)
  rows.forEach(([,,status],i)=>{const y=126+i*62
    s+=dot(78,y,22,'#767676')+bold(132,y+13,'?',38,QUIET,mid)+dot(224,y,22,'#3f4352')
    s+=(i?line(`M216 ${y-8}l16 16M232 ${y-8}l-16 16`,'#fff',4.5):line(`M213 ${y}l7 7 13-15`,'#fff',4.5))+bold(256,y+9,status,27)})
  return s
}
function view(t){
  if(t===null)return still()
  const rest=false
  const drain=rest?1:inout(prog(t,700,600))
  const words=rest?1:out(prog(t,2200,350))
  let s=stage('#c9e8e2')+bold(200,45,drain>.5?'Without color':'With color',20,INK,mid)+line('M36 60H364M36 146H364','#d8dce8',2)
  rows.forEach(([name,c,status],i)=>{
    const y=103+i*86
    s+=file(y)+bold(90,y+8,name,23)+dot(218,y,19,mix(c,drain))
    if(drain>.5&&words<1)s+=bold(264,y+10,'?',30,QUIET,`opacity="${n((drain-.5)*2*(1-words))}"`)
    if(words>0){
      s+=`<g opacity="${n(words)}" transform="translate(${n(14*(1-words))} 0)">`+dot(218,y,19,'#3f4352')
      s+=i?line(`M211 ${y-7}l14 14M225 ${y-7}l-14 14`,'#fff',4):line(`M209 ${y}l6 6 11-13`,'#fff',4)
      s+=bold(250,y+8,status,23)+'</g>'
    }
  })
  return s
}
export default {
  end: 3400,
  draw: view,
  frames: [[0,'Green and red'],[1600,'No color: which?'],[2400,'Add words'],[3400,'Clear without color']],
  label: 'Two status dots lose their color and can no longer be told apart, until words and shapes are added.'
}
