import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,ln,dot,path,pop,prog,tick,move,WHITE,LINE,SUN,GREY,n} from './_shared.js'
const END=4300
// Made-up days with a modest change, because the study found a modest one.
const DAYS=[4,4,4,3,3,3], AT=[0]; DAYS.forEach(d=>AT.push(AT.at(-1)+d))
const X=i=>30+i*49, MS=170, when=i=>200+AT[i]*MS
const cup=(x,y,s=1)=>move(x,y,path('M-20 -22H20L15 26H-15z',WHITE,INK,3)+rect(-23,-30,46,9,3,INK)+rect(-17,-8,34,16,2,'#c58b52'),s)
export default tinted('#dcefd9',{
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=when(5)+130
    let i=0;while(i<6&&t>=when(i+1))i++
    const k=i<6?prog(t,when(i),DAYS[i]*MS):0, x=i<6?X(i)+49*k:X(6)
    const speed=i<6?4/DAYS[i]:0, px=30+(x-30)*.84
    let s=say(14,28,'Days between coffees',17,INK,'start')+ln(X(0),96,X(6),96,LINE,6)
    for(let j=0;j<7;j++){const done=t>=when(j)||rest
      s+=dot(X(j),96,15,done&&j<6?PU:WHITE,`stroke="${PU}" stroke-width="3"`)+(done&&j<6?tick(X(j),96,.9):'')
      if(j<6)s+=show((t>=when(j+1)||rest)?1:.0,say(X(j)+24.5,68,DAYS[j],22,INK))}
    s+=cup(356,190,1.5)+say(356,138,'FREE',21,PU)
    s+=ln(12,228,388,228,LINE,3)
    const run=speed>1
    s+=show(pop(t,when(4)),say(112,146,'a bit faster near free',19,PU))
    if(run)for(let m=0;m<3;m++)s+=ln(px-30-m*4,170+m*17,px-30-m*4-14*Math.min(speed,3),170+m*17,PU,5)
    const stop=i>=6
    s+=person(px,226,{look:2,color:INK,dir:1,mood:run||stop?'happy':'flat',walk:stop?null:t/(run?120:190),lean:run?8:stop?0:3})
    return s
  },
  frames:[[300,'Starts slowly'],[when(2),'Every four days'],[when(5)+130,'Now every three'],[END,'Free one']],
  label:'On a coffee card the days between visits shrink from four to three as the free cup gets close, and the person walks a little faster.'
})
