import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,ln,path,pop,prog,ramp,move,dot,arrow,cross,WHITE,LINE,RED,SUN,n} from './_shared.js'
const END=4400
const cone=(x,y,s=1)=>move(x,y,path('M-8 0L0 20L8 0z','#c58b52',INK,2)+dot(0,-4,9,'#ff9ec0',`stroke="${INK}" stroke-width="2"`),s)
export default tinted('#cfe8fb',{
  end:END,
  draw(t){
    if(t===null)t=END
    const rise=ramp(t,300,1300), sun=pop(t,2500,600)
    let s=ln(12,234,388,234,LINE,3)
    s+=say(72,120,'ice cream up',17)+say(328,120,'sunburn up',17,RED)
    ;[[72,0],[36,500],[108,900]].forEach(([x,at],i)=>{s+=show(i?pop(t,at):1,person(x,232,{look:[0,3,4][i],s:i?.7:.95,color:'#2f7fc1',dir:1,mood:'happy',right:[24,-52]})+cone(x+(i?17:23),i?188:172,i?.75:1))})
    ;[[328,0],[292,600],[364,1000]].forEach(([x,at],i)=>{const burn=`<g>${person(x,232,{look:[5,1,2][i],skin:'#ef8d78',s:i?.7:.95,color:'#c9362f',dir:-1,mood:'sad'})}</g>`;s+=show(i?pop(t,at):1,burn)})
    const link=pop(t,1500,300), broke=prog(t,3300,200)
    s+=show(link,ln(128,178,272,178,INK,5,'stroke-dasharray="10 9"')+show(1-broke,say(200,164,'causes it?',18)))
    s+=show(broke,cross(200,178,17,RED,8)+say(200,214,'no',20,RED))
    s+=show(sun,move(0,(1-sun)*-30,dot(200,42,30,SUN)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return ln(200+36*Math.cos(a),42+36*Math.sin(a),200+43*Math.cos(a),42+43*Math.sin(a),SUN,5)}).join('')+say(200,48,'heat',17))+arrow(152,58,92,98,'#d98b00',7)+arrow(248,58,308,98,'#d98b00',7))
    return s
  },
  frames:[[200,'One of each'],[2100,'Both rise together'],[3100,'The sun behind'],[END,'It drives both']],
  label:'More people eat ice cream and more get sunburn. A hot sun then appears and drives both, so ice cream does not cause sunburn.'
})
