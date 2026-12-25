import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,walkTo,ln,path,pop,prog,ramp,move,arrow,dot,WHITE,LINE,RED,n} from './_shared.js'
const END=4400
export default tinted('#f8e9c8',{
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const reset=t>=2400
    // the clock runs out, then the seller winds it back for the next shopper
    const left=t<2000?Math.max(0,3-Math.floor(t/500)):t<2400?0:10*60
    const shown=reset?'10:00':'00:0'+left
    let s=ln(12,234,388,234,LINE,3)
    s+=rect(104,8,192,86,12,INK)+say(200,34,'SALE ENDS IN',16,WHITE)+say(200,78,shown,42,reset?'#ffc233':'#ff8a80')
    const a=walkTo(t,100,1100,20,120)
    {const g=walkTo(t,1400,900,120,52)
      s+=person(t<1400?a.x:g.x,232,{look:2,color:'#2f7fc1',walk:t<1400?a.walk:g.walk,dir:t<1400?1:-1,mood:'o',right:t>1200?[24,-30]:null,lean:t<1200?12:0})
      if(t>1200){const x=(t<1400?a.x:g.x)+24;s+=rect(x-11,202,24,24,3,'#ffc233',`stroke="${INK}" stroke-width="2"`)}
      s+=show(pop(t,300)*(t<1400?1:0),say(70,126,'hurry!',20,RED))+show(pop(t,2400),say(62,126,'bought',17,SUB))}
    const reach=ramp(t,1900,500)*(1-ramp(t,3200,500)*(rest?0:0))
    s+=show(prog(t,1900,150),path(`M420 ${n(122)}L${n(432-104*reach)} ${n(70)}`,'none','#4a4d63',24)+move(410-108*reach,58,`<path d="M22 4Q8 -12 -8 -8Q-14 -2 -6 0L4 2L-12 6Q-16 14 -6 14L6 13Q4 22 14 21Q26 22 30 14z" fill="#e0a576" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`))
    s+=show(pop(t,2500),path('M122 108Q200 136 276 108','none',PU,5)+path('M122 108l3 17M122 108l17 1','none',PU,5)+say(200,150,'wound back',21,PU))
    if(t>=2900){const b=walkTo(t,2900,1100,440,318)
      s+=person(b.x,232,{look:1,color:'#1f8a5b',walk:b.walk,dir:-1,mood:'o',lean:b.walk===null?0:-12})+show(pop(t,3700),say(250,210,'hurry!',20,RED))}
    return s
  },
  frames:[[800,'Clock running out'],[1600,'Buys in a rush'],[2600,'Clock wound back'],[END,'Next one rushes']],
  label:'A shopper rushes to buy before a sale clock runs out. A hidden hand then winds the clock back to ten minutes, and the next shopper rushes too.'
})
