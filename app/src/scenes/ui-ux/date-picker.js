import {PU,INK,SOFT,EDGE,rect,prog,out,stage,bold,mid,line,hand,cursor,pressed,dot,n} from './_shared.js'
// Press the calendar icon, press day 12, the field reads 12 March.
const ICON=700, OPEN=ICON+60, D=200, DAY=1900, CLOSE=DAY+250
const GX=104, GY=108, CW=37, RH=25
const cell=d=>[GX+((d-1)%7)*CW+CW/2, GY+Math.floor((d-1)/7)*RH+RH/2]
const [PX,PY]=cell(12)
function field(filled,down,fresh){
  let s=bold(36,53,'Trip date',21)
  s+=rect(144,24,224,44,10,fresh?SOFT:'#fff',`stroke="${fresh?PU:EDGE}" stroke-width="3"`)
  if(filled)s+=bold(158,54,'12 March',23,INK,'data-value')
  s+=rect(318,28,46,36,8,down?'#35198f':PU,'data-icon')
  s+=rect(329,35,24,22,4,'#fff')+rect(329,35,24,7,3,'#ffd166')
  for(const x of [333,340,347])for(const y of [45,51])s+=rect(x,y,4,4,1,INK)
  return s
}
function calendar(p,chosen){
  if(p<=0)return ''
  let s=`<g data-calendar opacity="${n(p)}" transform="translate(0 ${n(-10*(1-p))})">`
  s+=rect(96,75,275,163,12,INK,'opacity=".14"')+rect(96,72,275,162,12,'#fff',`stroke="${INK}" stroke-width="2.5"`)
  s+=rect(GX,77,7*CW,27,7,SOFT)+bold(GX+3.5*CW,97,'March',20,INK,mid)
  if(chosen)s+=rect(n(PX-17),n(PY-12.5),34,25,8,PU,'data-chosen')
  for(let d=1;d<=31;d++){const [x,y]=cell(d);s+=bold(n(x),n(y+6.5),d,18,d===12&&chosen?'#fff':INK,mid)}
  return s+'</g>'
}
export default {
  end: 3800,
  draw(t){
    const back=stage('#cfe3f7')
    if(t===null)return back+field(true,false,true)+calendar(1,true)
      +dot(PX,PY,19,'none',`stroke="${PU}" stroke-width="3.5"`)+cursor(PX+8,PY+5,true)
    const p=out(prog(t,OPEN,D))*(1-prog(t,CLOSE,150))
    let s=back+field(t>=CLOSE,pressed(t,ICON),t>=CLOSE)+calendar(p,t>=DAY)
    return s+hand(t,[[0,250,200],[550,343,48],[1100,343,48],[1750,PX+8,PY+5],[2300,PX+8,PY+5],[2900,66,190]],[ICON,DAY])
  },
  frames: [[760,'Press the icon'],[1200,'A month opens'],[2000,'Press day 12'],[3800,'Date is written']],
  label: 'A pointer presses the calendar icon of a Trip date field, a month grid drops below, the pointer presses 12, the grid closes and the field reads 12 March.'
}
