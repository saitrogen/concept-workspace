import {INK,rect,ramp,lerp,n,path,stroke,dot,oval,show,at,say,edge} from './_shared.js'
const END=3000
const boat=path('M-30 0H30L20 13H-20z','#d6362f')+stroke('M-2 0V-40','#8f1f1b',3.500)+path('M2 -38L25 -7H2z','#d6362f')+path('M-6 -30L-22 -7H-6z','#d6362f')+stroke('M-30 0H30','#8f1f1b',2.500)+stroke('M-22 19h44M-10 25h20','#4d8f93',2.500)
const gull=(x,y,s=1)=>at(x,y,stroke('M-16 0Q-8 -10 0 0Q8 -10 16 0',INK,4),s)
const buoy=(x,y)=>at(x,y,path('M-11 8L-5 -18H5L11 8z','#f08a24')+oval(0,9,17,5,INK))
const cloud=(x,y)=>at(x,y,path('M-34 10Q-44 -8 -22 -8Q-16 -28 6 -18Q28 -26 30 -6Q48 -2 36 10z','#fff'))
export default {
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const gone=ramp(t,0,1500), on=ramp(t,1700,500)
    let s=rect(10,10,380,230,0,'#bfe3e1')+rect(10,168,380,72,0,'#a9d6d6')
    s+=show(1-gone,cloud(80,50)+cloud(270,42)+gull(170,66)+gull(214,92,.8)+gull(340,100)+gull(64,112,.7)
      +buoy(180,190)+buoy(52,166)+at(250,160,path('M-34 0H34L24 14H-24z','#31506e')+stroke('M0 0V-48','#31506e',4)+path('M3 -46L30 -8H3z','#fff'))
      +at(348,210,rect(-30,0,66,9,2,'#7a5a3a')+stroke('M-20 8v18M22 8v18','#7a5a3a',6)))
    s+=at(104,200,boat)
    s+=show(on,rect(24,24,352,132,18,'#fff','fill-opacity=".45" stroke="#14595c" stroke-width="3.500" stroke-dasharray="11 8"')
      +say(200,98,'empty on purpose',28,'#0f4649'))
    return s+edge('#f4fbfa','#14595c')
  },
  frames:[[0,'A busy picture'],[800,'Clutter fades'],[1600,'Calm and empty'],[END,'Empty on purpose']],
  label:'Birds, clouds and other objects fade from a picture of water until one small red boat remains in a large calm area.'
}
