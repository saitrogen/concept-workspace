import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,walkTo,ln,dot,path,pop,prog,ramp,move,bubble,WHITE,LINE,SUN,GREEN,n} from './_shared.js'
const END=4400
const ticket=(x,y)=>move(x,y,path('M-40 -20H40V-7Q32 0 40 7V20H-40V7Q-32 0 -40 -7z',SUN,INK,2.5)+say(0,7,'$30',22))
export default tinted('#f5dcda',{
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    // boring show, gets up to leave, remembers the price, sits down again
    const up=walkTo(t,900,900,112,224), back=walkTo(t,2600,900,224,112)
    let s=rect(8,8,150,86,8,'#3a3d52')+say(83,46,'boring film',17,'#c9cbd8')+say(83,72,'zzz',17,'#c9cbd8')
    s+=rect(296,48,92,180,6,'#cdeaff',`stroke="${INK}" stroke-width="3"`)+dot(342,88,20,SUN)+path('M298 226Q342 176 386 226z','#7fc58f','none',0)+say(342,38,'sunny day',16)
    s+=ln(12,228,388,228,LINE,3)+path('M66 140V206H128M70 206V228M124 206V228','none',INK,8)
    const sit=t<900||t>=3500
    if(sit) s+=person(98,226,{look:1,sit:true,mood:t>=3500?'sad':'flat',dir:-1})
    else s+=person(t<2600?up.x:back.x,226,{look:1,walk:t<2600?up.walk:back.walk,dir:t<2600?1:-1,mood:t<1900?'happy':'sad'})
    const think=pop(t,1900,300)
    s+=show(think,bubble(150,44,136,90,(t<2600?up.x:sit?98:back.x)+16,148,ticket(218,74)+say(218,118,'I paid!',20)))
    s+=show(pop(t,3600),say(178,214,'stays',20,PU))
    return s
  },
  frames:[[500,'Film is boring'],[1700,'About to leave'],[2400,'But I paid'],[END,'Sits it out']],
  label:'A person bored by a film gets up to go out into a sunny day, thinks of the money paid for the ticket, and sits down again.'
})
