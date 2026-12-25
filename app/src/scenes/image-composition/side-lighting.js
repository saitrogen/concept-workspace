import {INK,rect,ramp,lerp,n,path,stroke,dot,oval,show,at,say,edge} from './_shared.js'
const END=2600, CX=218
const SKIN='#e9ad80', HAIR='#8a4a24', COAT='#3f8f86'
// A short-haired man with a moustache, centered on x=0.
const man=path('M-86 240Q-82 190 -40 182L-20 176H20L40 182Q82 190 86 240z',COAT)
  +rect(-22,140,44,46,12,SKIN)+path('M-24 180L0 204L24 180','none',`stroke="#fff" stroke-width="7" stroke-linejoin="round"`)
  +dot(-52,108,10,SKIN)+dot(52,108,10,SKIN)
  +path('M-52 88Q-52 40 0 40Q52 40 52 88Q52 130 30 152Q14 168 0 168Q-14 168 -30 152Q-52 130 -52 88z',SKIN)
  +path('M-55 100Q-66 28 0 26Q68 24 55 100L47 98Q48 72 38 60Q10 76 -44 66Q-50 80 -47 98z',HAIR)
  +stroke('M-33 90q11-7 23-1M10 89q12-6 23 1',HAIR,5)+dot(-21,101,4.500,INK)+dot(21,101,4.500,INK)
  +stroke('M0 98L-7 126H6','#a86b45',3)+path('M-22 137Q-8 128 0 135Q8 128 22 137Q8 143 0 139Q-8 143 -22 137z',HAIR)+stroke('M-12 150q12 5 24 0','#8a3b35',3.500)
// The right half of the head and body, as the viewer sees it.
const shade='M0 26C68 24 62 80 55 100Q62 98 62 108Q62 118 49 118Q44 136 30 152Q26 156 22 160V178L40 182Q82 190 86 240H0V168Q9 150 4 138Q12 126 2 118Q-4 108 1 96Q-3 70 0 26z'
// The lamp turns to face the man.
const lampAt=(x,y,a)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${dot(8,0,30,'#ffe27a','opacity=".28"')}${path('M-20 -10L6 -22V22L-20 10z','#d9d4cc',`stroke="#fff" stroke-width="2.500" stroke-linejoin="round"`)}${oval(8,0,7,20,'#ffe27a')}</g>`
export default {
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const p=ramp(t,0,2000), a=lerp(0,1,p)*Math.PI/2
    const lx=lerp(150,56,p), ly=lerp(212,112,p), ang=lerp(-62,0,p)
    let s=rect(10,10,380,230,0,'#2a2025')
    s+=path(`M${n(lx+14)} ${n(ly-14)}L${CX-48} 58V176L${n(lx+14)} ${n(ly+14)}z`,'#ffe27a','opacity=".13"')
    s+=at(CX,0,man+show(p,path(shade,'#160d1c','opacity=".72"')))
    s+=stroke(`M${n(lx-8)} ${n(ly+12)}L${n(lx-10)} 240`,'#d9d4cc',4)+lampAt(lx,ly,ang)
    // top view: the lamp goes from the front to the side
    s+=rect(296,18,86,96,8,'#fff')+say(339,38,'top view',17)
    const hx=348, hy=68
    s+=stroke(`M${hx} ${hy+28}Q${hx-28} ${hy+28} ${hx-28} ${hy}`,'#a4a8b8',2,'stroke-dasharray="3 4"')
      +dot(hx,hy,11,SKIN,`stroke="${INK}" stroke-width="2"`)+path(`M${hx-4} ${hy+10}L${hx} ${hy+17}L${hx+4} ${hy+10}z`,INK)
      +dot(hx-28*Math.sin(a),hy+28*Math.cos(a),8,'#ffc233',`stroke="${INK}" stroke-width="2"`)
    s+=show(ramp(t,1800,500),say(56,48,'light',24,'#ffe27a')+say(56,74,'from left',19,'#ffe27a')+say(340,160,'shade',24,'#cfc3e6'))
    return s+edge('#c9bfb2','#fff')
  },
  frames:[[0,'Flat front light'],[800,'Lamp swings'],[1400,'Shade grows'],[END,'Lit from side']],
  label:'A lamp swings from in front of a man to the left side, so the left half of his face stays bright and the right half falls into shade.'
}
