import {INK,rect,ramp,lerp,n,path,stroke,dot,oval,show,at,say,edge,prog} from './_shared.js'
const END=3200, L=72, R=288, TOP=10, BOT=240
const SKIN='#b9774f', HAIR='#241a1f', TOPC='#f2c14e'
// Drawn from the top of the hair at y=0. The body runs down to the frame edge.
function woman(top){
  const h=BOT-top
  return at(180,top,
    path('M-46 66Q-50 0 0 0Q50 0 46 66L50 118Q30 128 20 112H-20Q-30 128 -50 118z',HAIR)
    +rect(-13,82,26,34,8,'#a5653f')
    +path(`M-74 ${n(Math.max(150,h))}V144Q-70 114 -30 108L-13 104Q0 122 13 104L30 108Q70 114 74 144V${n(Math.max(150,h))}z`,TOPC)
    +oval(0,56,32,40,SKIN)
    +path('M-34 52Q-36 8 2 9Q36 8 34 52Q22 40 14 24Q-4 44 -34 52z',HAIR)
    +stroke('M-20 49q7-4 13 0M7 49q7-4 13 0',HAIR,2.500)+dot(-13,57,3,INK)+dot(13,57,3,INK)
    +stroke('M0 58l-3 14h6','#8c4f30',2.200)+stroke('M-10 80q10 8 20 0','#7a2f2f',3)
    +dot(-32,70,3.500,'#fff')+dot(32,70,3.500,'#fff'))
}
export default {
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const gap=t<900?lerp(48,8,ramp(t,0,800)):t<2200?lerp(8,86,ramp(t,1000,900)):lerp(86,62,ramp(t,2300,700))
    const y=TOP+gap
    let s=rect(L,TOP,R-L,230,0,'#a9d3bd')+woman(y)
    s+=rect(L,TOP,R-L,n(gap),0,'#fff23d','opacity=".55"')
      +stroke(`M${L} ${n(y)}H${R}`,INK,2,'stroke-dasharray="7 5"')
      +edge('#1f4d40','#fff',L,TOP,R-L,230)
    // bracket beside the frame: top edge to top of head
    s+=stroke(`M${R+8} ${TOP+1}h14M${R+8} ${n(y)}h14M${R+15} ${TOP+1}V${n(y)}`,'#fff23d',4)
    s+=say(36,30,'top',19,'#fff')+say(36,52,'edge',19,'#fff')+stroke(`M56 24Q66 18 ${L+2} ${TOP+2}`,'#fff',2.500)
    s+=say(345,n(Math.max(100,y+34)),'headroom',20,'#fff23d')
    return s
  },
  frames:[[0,'Some headroom'],[850,'A little'],[1900,'A lot'],[END,'The gap above']],
  label:'A woman faces the camera and slides up and down in the frame while a bracket marks the gap between her head and the top edge.'
}
