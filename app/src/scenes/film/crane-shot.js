import {world,cam,map,arrow,tag,lerp,ease,trail,before,END,PERSON} from './_shared.js'
const at=p=>cam({y:lerp(1.1,4.6,p),pitch:lerp(0,-19,p)})
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null)s+=before(world(at(0)))+arrow([160,200],[160,70])+tag(10,236,'rises up','start')
    return s+map(at(0),c,{side:true,path:trail(at)})
  },
  frames:[[0,'Low, by person'],[900,'Camera rises'],[1600,'Ground opens up'],[3000,'High, looking down']],
  label:'The whole camera rises high above the person while tipping down to keep them in view, so the ground and the layout open up.'
}
