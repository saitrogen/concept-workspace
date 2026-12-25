import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,ramp,pop,prog,move,path,ln,WHITE,RED,LINE,GREEN} from './_shared.js'
const END=3600
const jacket=(x,y)=>move(x,y,path('M-12 -26L-30 -16L-36 14L-25 18L-21 2V28H21V2L25 18L36 14L30 -16L12 -26Q0 -16 -12 -26z','#8f73f0',INK,2.5)+ln(0,-19,0,28,INK,2))
const tag=(x,y)=>rect(x-42,y-22,84,40,9,WHITE,`stroke="${INK}" stroke-width="2.5"`)+say(x,y+7,'$80',24)
export default tinted('#f8e9c8',{
  end:END,
  draw(t){
    if(t===null)t=END
    const a=pop(t,0,250), b=pop(t,1700,300), big=pop(t,1500,300), cut=prog(t,2000,250), low=pop(t,2300,300), joy=t>2650
    // left: the price alone
    let s=rect(6,8,190,234,14,WHITE,`stroke="${LINE}" stroke-width="2"`)+say(101,33,'Price alone',16,SUB)
      +jacket(101,105)+show(t>300?1:a,tag(101,160))
      +person(52,236,{look:3,s:.72,mood:t>600?'sad':'flat',dir:1})+show(pop(t,700),say(130,205,'too much',17,RED))
    let r=rect(204,8,190,234,14,WHITE,`stroke="${PU}" stroke-width="3"`)+say(299,33,'After $200',16,PU)
      +jacket(299,116)
    r+=show(big,say(299,68,'$200',30,INK))+(cut>0?ln(261,58,261+76*cut,58,RED,5):'')
    r+=show(low,move(0,(1-low)*-14,tag(299,172)))
    const hop=joy?-Math.abs(Math.sin(prog(t,2650,700)*Math.PI*2))*10:0
    r+=person(250,236+hop,{look:3,s:.72,mood:joy?'happy':'flat',dir:1,right:joy?[34,-60]:null,left:joy?[-24,-62]:null})+show(pop(t,2700),say(336,212,'a bargain!',17,GREEN))
    return s+show(t<1350?.25:1,r)
  },
  frames:[[1000,'Alone: too much'],[1800,'First: $200'],[2500,'Then: $80'],[END,'Same $80, bargain']],
  label:'The same 80 dollar jacket looks too expensive alone, and looks like a bargain after a crossed out 200 dollars is shown first.'
})
