import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,walkTo,move,path,ramp,pop,prog,ORANGE,GREY,WHITE,LINE,bubble,ln,floor} from './_shared.js'
const END=3800
const mug=(x,y,c,s=1,line=INK)=>move(x,y,path('M11 -8Q24 -8 22 2Q20 10 11 9','none',line,3.5)+path('M-13 -15H13V11Q13 16 8 16H-8Q-13 16 -13 11z',c,line,2.5),s)
export default tinted('#d0ecea',{
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const gone=rest?0:ramp(t,1900,400), mem=pop(t,2500,500)
    let s=ln(16,62,384,62,INK,5)
    for(let i=0;i<8;i++) s+=mug(36+i*46,43,i===5?ORANGE:GREY)
    const door=rect(10,8,380,62,10,'#4a4d63')+say(200,45,'later',20,WHITE)
    s+=show(gone,door)
    const w=walkTo(t,100,1600,40,120)
    s+=floor(236)+person(w.x,234,{look:4,walk:w.walk,dir:1,mood:'flat'})
    s+=show(mem,bubble(170,84,216,118,w.x+24,176,
      [[196,112],[196,172],[360,112],[360,172],[228,142],[328,142]].map(([x,y])=>show(.22,mug(x,y,'#d9dae4',.8,GREY))).join('')
      +mug(276,138,ORANGE,2.1)+say(278,194,'remembers',18)))
    return s
  },
  frames:[[800,'Walks past mugs'],[1700,'One is different'],[2300,'Shelf out of sight'],[END,'Recalls that one']],
  label:'A person walks past a shelf of grey mugs with one orange mug. Later the shelf is hidden and the person remembers mainly the orange one.'
})
