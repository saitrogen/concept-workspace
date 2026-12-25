import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,ln,path,pop,prog,ramp,move,dot,bubble,WHITE,LINE,RED,GREEN,SUN,GREY,n} from './_shared.js'
const END=4600
const shop=(x,y,open)=>move(x,y,rect(-33,0,66,52,4,open?WHITE:'#d9dae4',`stroke="${open?INK:'#6b6f82'}" stroke-width="2.5"`)
  +path('M-39 0L-32 -16H32L39 0z',open?PU:'#8b8fa0',open?INK:'#6b6f82',2.5)
  +(open?rect(-11,26,22,26,2,'#ffd978'):path('M-18 24L18 48M18 24L-18 48','none','#6b6f82',5))
  +rect(-25,4,50,20,6,SUN,`stroke="${INK}" stroke-width="2"`)+say(0,19,'6 am',15))
export default tinted('#dcefd9',{
  end:END,
  draw(t){
    if(t===null)t=END
    const gone=pop(t,2400,900)
    let s=say(196,21,'You see these',19,PU)
    ;[118,196,274].forEach((x,i)=>s+=show(pop(t,i*200),shop(x,44,true)))
    s+=person(38,128,{look:4,s:.8,dir:1,mood:t>900?'happy':'flat',right:t>900?[30,-58]:null})
    s+=show(pop(t,1100)*(1-prog(t,2400,300)),bubble(96,126,220,56,58,100,say(206,149,'Open at 6 am and',17)+say(206,170,'you will make it!',17)))
    s+=show(gone,say(14,154,'Missing',19,RED,'start')+[48,124,200,276,352].map(x=>shop(x,180,false)).join(''))
    s+=show(pop(t,3500),rect(188,132,206,28,14,RED)+say(291,151,'opened at 6 too',17,WHITE))
    return s
  },
  frames:[[800,'Three winners'],[1900,'Copy their habit?'],[3200,'The missing appear'],[END,'Same habit, closed']],
  label:'A person sees three open shops that all open at 6 am. Then five closed shops fade in, and they opened at 6 am too.'
})
