import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,walkTo,pop,move,path,bubble,floor,WHITE,LAV,dot,ramp} from './_shared.js'
const END=3800
const stall=x=>move(x,0,rect(-48,70,96,76,6,WHITE,`stroke="${INK}" stroke-width="2.5"`)
  +path('M-58 70L-46 42H46L58 70z','#ffc233',INK,2.5)+say(0,63,'NOODLES',15)
  +path('M-22 108Q-22 134 0 134Q22 134 22 108z',PU,INK,2)+path('M-10 100q-6 -8 0 -15M6 100q-6 -8 0 -15','none',INK,2))
export default tinted('#fbe3d0',{
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=2300
    let s=floor(232)+stall(72)+stall(328)
    // the line in front of the left stall
    s+=[[62,'#2f7fc1'],[100,'#1f8a5b'],[138,'#f08a24'],[176,'#8f73f0']].map(([x,c],i)=>person(x,230,{look:i+1,s:.78,color:c,dir:-1,walk:null,mood:'happy'})).join('')
    // the newcomer looks right, then left, then joins the long line
    const a=walkTo(t,100,800,430,278), b=walkTo(t,1900,1300,278,216)
    const looking=t>900&&t<1900, dir=looking?(t<1400?1:-1):-1
    const x=t<1900?a.x:b.x, w=t<1900?a.walk:b.walk
    s+=person(x,230,{look:0,color:INK,walk:w,dir,mood:t>=3200?'happy':'flat'})
    s+=show(pop(t,1600),bubble(188,92,164,42,x,146,say(270,119,'must be good!',18)))
    s+=show(pop(t,rest?0:600),say(104,28,'long line',18,PU)+say(328,28,'same food',18,SUB))
    return s
  },
  frames:[[500,'Two same stalls'],[1200,'Which one?'],[2400,'Follows the crowd'],[END,'Line grows longer']],
  label:'Two identical noodle stalls. One has a long line. A newcomer looks at both and joins the long line.'
})
