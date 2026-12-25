import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,ln,path,pop,prog,move,arrow,WHITE,LINE,RED,n} from './_shared.js'
const END=3800
const FEES=[['service +$4',1000],['booking +$3',1700],['handling +$2',2400]]
export default tinted('#d0ecea',{
  end:END,
  draw(t){
    if(t===null)t=END
    let s=ln(12,234,388,234,LINE,3)
    s+=rect(130,178,170,54,8,PU)+say(215,212,'Ticket $10',21,WHITE)
    FEES.forEach(([name,at],i)=>{const p=pop(t,at,350), y=130-i*44
      s+=show(p,move(0,(1-p)*-40,rect(130,y,170,44,8,'#fbe0de',`stroke="${RED}" stroke-width="3"`)+say(215,y+29,name,18,INK)))})
    const k=FEES.filter(f=>t>=f[1]+200).length, total=[10,14,17,19][k]
    const mood=k===0?'happy':k<3?'flat':'o'
    s+=person(58,232,{look:3,mood,dir:1})
    s+=say(58,72,k?'now':'price',17,SUB)+say(58,108,'$'+total,36,k?RED:INK)
    s+=show(pop(t,2900),path('M306 46H318V176H306','none',RED,4)+say(355,100,'only',17,RED)+say(355,121,'shown',17,RED)+say(355,142,'late',17,RED))
    return s
  },
  frames:[[300,'Looks like $10'],[1400,'A fee'],[2100,'Another fee'],[END,'Now $19']],
  label:'A ticket is offered at 10 dollars. Fees are stacked on one at a time near the end until the price is 19 dollars.'
})
