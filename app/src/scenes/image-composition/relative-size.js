import {INK,rect,ramp,lerp,n,path,stroke,dot,show,at,say,edge} from './_shared.js'
const END=3000, XS=[70,140,208,272,334], H=[180,126,86,58,38]
// One street lamp, 180 units tall with the foot at (0,0). Every lamp is this same shape.
const lamp=dot(8,-160,30,'#ffd75e','opacity=".22"')+rect(-20,-9,26,9,2,'#e9e6ff')+stroke('M-7 -6V-162Q-7 -178 8 -178Q22 -178 22 -166','#e9e6ff',8)
  +path('M11 -166H33L29 -146H15z','#ffd75e','stroke="#e9e6ff" stroke-width="4" stroke-linejoin="round"')
export default {
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    let s=rect(10,10,380,230,0,'#3b2d78')
    XS.forEach((x,i)=>{
      const h=i?lerp(180,H[i],ramp(t,(i-1)*420,700)):180
      s+=at(x,124+h*.5,lamp,h/180)
    })
    s+=show(ramp(t,2100,500),
      stroke('M34 35h-10V213h10','#fff23d',4)
      +stroke('M350 105h9V143h-9','#fff23d',4)
      +say(100,214,'near',24,'#fff23d','start')+say(342,180,'far',24,'#fff23d'))
    return s+edge('#171233','#fff')
  },
  frames:[[0,'All the same'],[700,'Shrinking'],[1500,'One by one'],[END,'Near to far']],
  label:'Five copies of one street lamp shrink one after another, so the small ones look far away behind the large near one.'
}
