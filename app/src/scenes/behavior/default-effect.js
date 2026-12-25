import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,SKIN,say,show,hand,tick,ramp,pop,prog,WHITE,LINE,SUN,arrow,dot,move,path,person} from './_shared.js'
const popcorn=(x,y,s=1)=>move(x,y,[[-11,-20],[0,-25],[11,-20],[-4,-17],[6,-16]].map(([a,b])=>dot(a,b,8,'#fff2c4',`stroke="${INK}" stroke-width="1.5"`)).join('')+path('M-17 -14H17L12 20H-12z','#d6453d',INK,2)+path('M-6 -14L-4 20M6 -14L4 20','none','#fff',4),s)
const END=3200
export default tinted('#ddd6fb',{
  end:END,
  draw(t){
    if(t===null)t=END
    const go=ramp(t,500,1100), press=t>1600&&t<1850, paid=pop(t,1900,500)
    const hx=330-104*go, hy=40+164*go
    let s=rect(20,10,250,230,16,WHITE,`stroke="${LINE}" stroke-width="2"`)
      +say(40,42,'Cinema ticket',18,INK,'start')+say(250,42,'$9',18,INK,'end')
      +rect(30,60,230,96,14,'#fff4cf',`stroke="${SUN}" stroke-width="3"`)
      +rect(44,74,44,44,9,PU)+tick(66,96,1.7,WHITE,5)+popcorn(128,100,1.05)+say(250,104,'+$4',26,INK,'end')
      +say(145,145,'ticked for you',17,INK)
      +rect(40,176,210,50,12,PU,press?'opacity=".75"':'')+say(145,209,'Pay $13',23,WHITE)
    s+=show(paid,move(0,(1-paid)*24,person(322,232,{look:1,s:1.15,mood:'o',right:[30,-42]})+popcorn(362,172,1.25)+say(334,58,'never',20)+say(334,82,'chose it',20)))
    s+=show(1-prog(t,1900,250),hand(hx,hy,press,1,SKIN[1]))
    if(t>=END) s+=''
    return s
  },
  frames:[[0,'Already ticked'],[1050,'Goes to Pay'],[1700,'Pays'],[END,'Got the extra']],
  label:'A popcorn extra is ticked in advance. A hand goes straight to Pay, and the person leaves with popcorn they did not choose.'
})
