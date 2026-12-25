import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,path,dot,ramp,pop,prog,clamp,lerp,WHITE,LINE,RED,SUN,bubble,n,arrow} from './_shared.js'
const END=4200
const PTS=[[152,18],[372,18],[152,30],[142,52],[142,152],[370,152],[370,172],[156,172],[160,194],[356,194],[356,214],[180,214]]
const len=PTS.slice(1).map((p,i)=>Math.hypot(p[0]-PTS[i][0],p[1]-PTS[i][1])), total=len.reduce((a,b)=>a+b,0)
function trail(u){let left=u*total,d=`M${PTS[0]}`,at=PTS[0];for(let i=0;i<len.length;i++){const k=clamp(left/len[i]);at=[lerp(PTS[i][0],PTS[i+1][0],k),lerp(PTS[i][1],PTS[i+1][1],k)];d+=`L${n(at[0])} ${n(at[1])}`;left-=len[i];if(left<=0)break}return {d,at}}
export default tinted('#ddd6fb',{
  end:END,
  draw(t){
    if(t===null)t=END
    const u=prog(t,300,2700), {d,at}=trail(u), found=pop(t,3300,400)
    let s=rect(136,6,256,238,12,WHITE,`stroke="${LINE}" stroke-width="2"`)
    for(const [x,y,w] of [[152,14,190],[152,148,224],[152,168,200],[152,190,218],[152,210,120]]) s+=rect(x,y,w,8,4,'#d5d6e0')
    s+=rect(148,60,232,76,8,SUN,`stroke="${found>0?RED:INK}" stroke-width="${found>0?6:2}"`)+say(264,88,'SUPER DEAL!!',18,RED)+say(264,122,'CLOSES 6 PM',26,INK)
    s+=show(found,rect(204,30,124,25,12,RED)+say(266,48,'eyes skip it',16,WHITE))
    s+=path(d,'none',PU,4,'stroke-dasharray="2 8"')+dot(at[0],at[1],11,'none',`stroke="${PU}" stroke-width="4"`)
    s+=person(58,240,{look:5,mood:t>3100?'sad':'flat',dir:1,right:[24,-44]})+rect(76,184,18,30,4,INK)
    s+=bubble(6,40,118,78,66,148,say(65,72,'When do',17)+say(65,94,'they close?',17))
    s+=show(found,arrow(98,142,144,118,RED,6))
    return s
  },
  frames:[[0,'Looking for hours'],[1400,'Skips the box'],[2900,'Reads all else'],[END,'It was there']],
  label:'A person looks for closing time. Their gaze goes around a bright box that looks like an advert, although the answer is written in it.'
})
