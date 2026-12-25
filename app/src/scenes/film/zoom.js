import {sunTag,world,cam,map,before,sunRing,tag,lerp,ease,trail,END} from './_shared.js'
const at=p=>cam({f:300*2**p})
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null){
      s+=sunRing(c)+before(world(at(0))+sunRing(at(0)),'before',282,122,106)
      s+=tag(10,236,'only the lens','start')+tag(...sunTag(c),'sun grows too')
    }
    return s+map(at(0),c,{label:'lens zooms'})
  },
  frames:[[0,'Wide view'],[900,'Lens magnifies'],[1600,'All grows alike'],[3000,'Twice as big']],
  label:'The camera stays still while the lens magnifies the middle of the picture, so near and far things grow by the same amount.'
}
