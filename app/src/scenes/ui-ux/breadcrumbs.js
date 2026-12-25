import {PU,INK,SOFT,rect,prog,out,stage,bar,bold,mid,line,hand,pressed,text,EDGE,QUIET,n} from './_shared.js'
// On the Boots page, click Shoes in the trail: one level up.
const GO=900
const shapes=['M27 160h17v17l16 6q6 3 4 10H27Z','M20 172q7 5 14 0l17 10q14 2 15 11H20Z','M18 187h50v6H18ZM30 187q12-20 24 0h-6q-6-10-12 0Z']
const chev=x=>line(`M${x} 49l10 10-10 10`,QUIET,4)
const link=(x,w,wd)=>bold(x,68,w,25,PU)+line(`M${x} 77h${wd}`,PU,3)
function view(t){
  const rest=t===null, up=!rest&&t>=GO+100
  const p=up?out(prog(t,GO+100,250)):1
  const hot=rest||t>=700&&!up
  let s=stage('#f7dde7')+rect(28,30,344,58,13,SOFT)
  s+=link(40,'Home',66)+chev(118)
  if(!up){
    if(hot)s+=rect(138,38,90,44,9,'#d9d0fb')
    s+=link(148,'Shoes',70)+chev(236)+bold(262,68,'Boots',25,INK)
  }else s+=bold(148,68,'Shoes',25,INK)
  s+=`<g opacity="${n(.2+.8*p)}">`+bold(36,126,up?'All shoes':'Boots',21)
  for(let i=0;i<3;i++)s+=rect(36+i*112,142,104,80,10,'#e9eaf0')+`<path transform="translate(${36+i*112-10} -75) scale(1.45)" d="${shapes[up?i:0]}" fill="${EDGE}" opacity="1"/>`
  return s+'</g>'
}
export default {
  end: 2400,
  draw: t => view(t)+(t===null?line('M300 96Q250 138 188 100',PU,6)+line('M187 117L186 98L205 99',PU,6)+hand(0,[[0,194,70]]):hand(t,[[0,310,190],[750,188,64],[1300,188,64],[2400,300,100]],[GO])),
  frames: [[0,'On Boots page'],[850,'Point at Shoes'],[1150,'Click goes up'],[2400,'One level up']],
  label: 'A trail reading Home, Shoes, Boots, where clicking Shoes goes back up one level.'
}
