import {INK,rect,ramp,prog,lerp,n,path,stroke,dot,show,at,say,edge} from './_shared.js'
const END=3200, LIT='#fff23d'
// The house stands at the end of the road, up and to the right.
const HX=276, HY=92
const house=at(HX,HY,rect(-28,-30,56,32,1,'#fff6e8',`stroke="${INK}" stroke-width="2.500"`)+rect(14,-56,9,18,1,'#7a3b2c')
  +path('M-36 -28L0 -58L36 -28z','#c8452f',`stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"`)+rect(-7,-19,14,21,1,'#7a3b2c')+rect(-22,-22,10,10,1,'#4a7fb0')+rect(12,-22,10,10,1,'#4a7fb0'))
// Lines from the bottom edge to the house.
const road1=[[70,240],[150,170],[262,96]], road2=[[290,240],[262,170],[284,96]], rail=[[14,240],[96,158],[244,92]]
const d=p=>`M${p[0]}Q${p[1]} ${p[2]}`
const q=(p,u)=>[0,1].map(i=>(1-u)**2*p[0][i]+2*(1-u)*u*p[1][i]+u*u*p[2][i])
function fence(){
  let s=''
  for(const u of [.17,.33,.48,.62,.75,.87]){const [x,y]=q(rail,u),h=lerp(40,10,u);s+=stroke(`M${n(x)} ${n(y+h*.65)}v${n(-h)}`,'#5b3a22',lerp(8,2.500,u))}
  return s
}
export default {
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const lit=ramp(t,0,900), go=ramp(t,900,1600), seen=ramp(t,2500,400)
    let s=rect(10,10,380,230,0,'#bfe0fb')+path('M10 96Q120 74 220 92Q320 80 390 94V240H10z','#6fae4e')
      +path(`M70 240Q150 170 262 96H284Q262 170 290 240z`,'#8b8790')+stroke('M180 232Q198 172 270 100','#fff',3,'stroke-dasharray="12 10"')
      +fence()+house
    for(const p of [road1,road2,rail]){
      s+=stroke(d(p),'#fff',5,'opacity=".8"')
      // the part of the line that has lit up, from the bottom edge
      let lp='';for(let i=0;i<=24;i++){const [x,y]=q(p,lit*i/24);lp+=(i?'L':'M')+n(x)+' '+n(y)}
      if(lit>0)s+=stroke(lp,INK,9)+stroke(lp,LIT,5)
    }
    const [x,y]=q(road1,go*.97)
    s+=show(seen,dot(HX,HY-24,48,'none',`stroke="${INK}" stroke-width="7"`)+dot(HX,HY-24,48,'none',`stroke="${LIT}" stroke-width="3.500"`))
    s+=dot(x,y,lerp(12,8,go),'#6741e7','stroke="#fff" stroke-width="3.500"')
    s+=rect(20,20,166,58,10,'#fff')+say(103,44,'lines lead',21)+say(103,68,'your eye',21)
    return s+edge('#2f5a2a','#fff')
  },
  frames:[[0,'Eye starts low'],[900,'Lines light up'],[1750,'Eye follows'],[END,'Reaches the house']],
  label:'The edges of a road and a fence run from the bottom of the picture to a distant house, and a dot that stands for the eye follows them there.'
}
