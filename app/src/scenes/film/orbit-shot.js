import {world,cam,map,arrow,tag,lerp,ease,trail,view,before,END,PERSON} from './_shared.js'
const at=p=>{const a=lerp(0,60,p)*Math.PI/180;return cam({x:-6*Math.sin(a),z:6-6*Math.cos(a),yaw:lerp(0,60,p)})}
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null){
      // part of a circle on the ground around the person, on the camera side
      const V=view(c), pts=[]
      for(let a=-75;a<=80;a+=5){const r=a*Math.PI/180;pts.push(V.pt([-.9*Math.sin(r),0,6-.9*Math.cos(r)]))}
      const d='M'+pts.slice(0,-1).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')
      s+=`<path d="${d}" fill="none" stroke="#191b28" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`+arrow(pts.at(-4),pts.at(-1))+before(world(at(0)))+tag(10,240,'circles around','start')
    }
    return s+map(at(0),c,{path:trail(at)})
  },
  frames:[[0,'In front'],[900,'Starts to circle'],[1600,'Background sweeps by'],[3000,'Now at side']],
  label:'The camera travels a curve around the person while facing them. The person stays centred at the same size and the background sweeps past.'
}
