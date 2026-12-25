import {world,cam,map,before,ghost,arrow,tag,lerp,ease,END} from './_shared.js'
const at=p=>cam({pitch:lerp(-11,19,p)})
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null)s+=before(world(at(0)))+arrow([160,205],[160,70])+tag(10,236,'tips up','start')
    return s+map(at(0),c,{side:true})
  },
  frames:[[0,'Looks low'],[900,'Tips up'],[1600,'Tower appears'],[3000,'Top revealed']],
  label:'The camera stays in one spot and tips upward, from the ground and the person up to the top of a tower.'
}
