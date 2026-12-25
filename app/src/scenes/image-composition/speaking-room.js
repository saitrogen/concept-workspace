import {INK,rect,ramp,lerp,n,path,stroke,dot,show,at,say,edge,prog} from './_shared.js'
const END=2600
// An old fisherman in side view, facing right. The nose tip is at x=50.
const man=x=>at(x,0,
  path('M-58 240Q-56 172 -20 160L14 158Q48 170 52 240z','#2d4f6c')
  +stroke('M-18 162Q-4 174 16 160','#1d3850',9)
  +rect(-18,124,32,40,10,'#d99a75')
  +path('M-30 92Q-30 62 2 60Q30 60 32 86Q33 92 36 96L50 112Q52 117 45 118L36 119Q38 130 32 140Q20 156 -4 148Q-30 134 -30 92z','#eab08a')
  +path('M-32 90Q-34 130 -20 134L-14 104z','#dfe3e6')
  +path('M-12 108Q-2 122 14 122Q28 112 40 122Q34 126 30 128L38 132Q46 160 18 174Q-14 180 -20 148Q-24 122 -12 108z','#f2f4f5',`stroke="#8d949c" stroke-width="2"`)
  +path('M22 124Q36 112 48 124Q36 128 22 124z','#f2f4f5',`stroke="#8d949c" stroke-width="2"`)
  +path('M28 128L39 127Q37 138 29 134z','#5a1f22')
  +dot(20,94,3.200,INK)+stroke('M11 85q9-6 19 0','#e8ebee',5)
  +dot(-10,104,8,'#eab08a',`stroke="#b9774f" stroke-width="2"`)
  +path('M-34 82Q-38 42 0 40Q32 40 34 76z','#8c3b2e',`stroke="${INK}" stroke-width="2"`)
  +path('M-34 74Q2 66 34 70L58 80Q56 87 44 84L30 80Q0 78 -33 85z',INK))
export default {
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const x=lerp(318,82,ramp(t,0,1800)), on=ramp(t,1800,400)
    let s=rect(10,10,380,230,0,'#f3d58a')+rect(10,196,380,44,0,'#d9ad55')+man(x)
    // voice lines leave the mouth and stay inside the frame
    const room=390-(x+52)
    ;[14,30,46].forEach((d,i)=>{const r=10+i*9;if(d+8<room)s+=stroke(`M${n(x+44+d)} ${n(130-r)}Q${n(x+56+d)} 130 ${n(x+44+d)} ${n(130+r)}`,'#7a4a12',5)})
    s+=show(on,rect(n(x+112),30,n(378-x-112),150,14,'#fff8e1',`stroke="${INK}" stroke-width="2.500" stroke-dasharray="9 7"`)
      +say((x+112+378)/2,94,'open space',26)+say((x+112+378)/2,126,'in front',26))
    return s+edge('#4a3418','#fff')
  },
  frames:[[0,'Face near edge'],[900,'Moves back'],[1800,'Space opens'],[END,'Room to speak']],
  label:'An old fisherman in side view talks to the right while he moves to the left side of the picture, which opens space in front of his face.'
}
