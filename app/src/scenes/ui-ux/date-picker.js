import {PU,INK,SOFT,EDGE,QUIET,rect,prog,out,stage,bold,mid,line,hand,cursor,pressed,dot,n} from './_shared.js'
// Press the calendar icon, press day 12, the field reads 12 March.
const ICON=700, OPEN=ICON+60, D=200, DAY=1900, CLOSE=DAY+250
// March 2027 starts on a Monday.
const GX=39, GY=114, CW=46, RH=24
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
  s+=rect(30,71,340,169,12,INK,'opacity=".14"')+rect(30,68,340,169,12,'#fff',`stroke="${INK}" stroke-width="2.5"`)
  s+=bold(200,91,'March 2027',19,INK,mid)
  for(const [x,d,key] of [[GX+CW/2,'l-7 7 7 7','prev'],[GX+6.5*CW,'l7 7-7 7','next']])
    s+=rect(x-17,73,34,23,7,SOFT,`data-${key}`)+line(`M${x+(key==='prev'?3.5:-3.5)} 77.5${d}`,INK,3)
  for(let i=0;i<7;i++)s+=bold(GX+i*CW+CW/2,110,'MTWTFSS'[i],13,QUIET,mid)
  if(chosen)s+=rect(n(PX-17),n(PY-11.5),34,23,7,PU,'data-chosen')
  for(let d=1;d<=31;d++){const [x,y]=cell(d);s+=bold(n(x),n(y+6.5),d,18,d===12&&chosen?'#fff':INK,mid)}
  return s+'</g>'
}
export default {
  end: 3800,
  draw(t){
    const back=stage('#cfe3f7')
    // At rest: the calendar is open, day 12 is being pressed and the field is still empty.
    if(t===null)return back+field(false,false,false)+calendar(1,true)+cursor(PX+13,PY+3,true)
    const p=out(prog(t,OPEN,D))*(1-prog(t,CLOSE,150))
    let s=back+field(t>=CLOSE,pressed(t,ICON),t>=CLOSE)+calendar(p,t>=DAY)
    return s+hand(t,[[0,250,200],[550,343,48],[1100,343,48],[1750,PX+13,PY+3],[2300,PX+13,PY+3],[2900,66,190]],[ICON,DAY])
  },
  frames: [[760,'Press the icon'],[1200,'A month opens'],[2000,'Press day 12'],[3800,'Date is written']],
  label: 'A pointer presses the calendar icon of a Trip date field, a month grid drops below, the pointer presses 12, the grid closes and the field reads 12 March.'
}
