import {world,cam,map,arrow,tag,lerp,ease,trail,before,END} from './_shared.js'
const at=p=>cam({z:lerp(3,-3,p)})
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null)s+=before(world(at(0)))+tag(10,236,'backs away','start')
    return s+map(at(0),c,{path:trail(at)})
  },
  frames:[[0,'Close on person'],[900,'Backs away'],[1600,'More appears'],[3000,'Small in place']],
  label:'The camera moves backward away from the person, who becomes smaller while the lamp, the path and the town come into view.'
}
