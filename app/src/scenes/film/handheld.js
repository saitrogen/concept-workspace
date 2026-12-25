import {world,cam,map,tag,clamp,rect,INK} from './_shared.js'
const w=(t,a,b,c)=>Math.sin(t/a+c)*.65+Math.sin(t/b+c*2.3)*.35
// Small uneven drift and shake of a camera held by a person.
const at=t=>{const s=t/1;return cam({x:.06*w(s,210,83,1),y:1.55+.045*w(s,160,71,2),yaw:1.9*w(s,190,67,.4),pitch:1.5*w(s,140,59,3),roll:2.1*w(s,260,97,5),z:.3})}
const still=cam({z:.3})
export default {
  end:3000,
  draw(t){
    if(t!==null)return world(t>2850?at(2850):at(t))+map(still,t>2850?at(2850):at(t),{label:'hand held'})
    let s=world(still)
    // Ghost frames and the path of the view centre, both computed from the same shake.
    const corner=(c,x,y)=>{const a=c.roll*Math.PI/180, k=4, dx=x*Math.cos(a)-y*Math.sin(a), dy=x*Math.sin(a)+y*Math.cos(a);return [200+dx+c.yaw*5.2*k, 128+dy-c.pitch*5.2*k]}
    for(const [ms,o] of [[330,.9],[1210,.7],[2350,.8]]){
      const c=at(ms), p=[[-160,-92],[160,-92],[160,92],[-160,92]].map(([x,y])=>corner(c,x,y))
      s+=`<path d="M${p.map(v=>v.map(n=>n.toFixed(1)).join(' ')).join('L')}Z" fill="none" stroke="#fff" stroke-width="2" opacity="${o}"/>`
    }
    let d=''
    for(let ms=0;ms<=2850;ms+=40){const c=at(ms);d+=(d?'L':'M')+(200+c.yaw*5.2*4.5).toFixed(1)+' '+(62-c.pitch*5.2*3.5).toFixed(1)}
    s+=`<path d="${d}" fill="none" stroke="#191b28" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ffd99a" stroke-width="2.2" stroke-linejoin="round"/>`
    return s+tag(10,238,'shaky, by hand','start')+map(still,at(330),{label:'hand held'})
  },
  frames:[[0,'Held by hand'],[640,'Drifts and tips'],[1480,'Never quite still'],[3000,'Stays on person']],
  label:'The camera is held by a person, so the picture drifts, tips and shakes a little in an uneven way while the subject stays in view.'
}
