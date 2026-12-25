import {sunTag,world,cam,map,before,sunRing,tag,lerp,ease,trail,END} from './_shared.js'
const at=p=>cam({z:lerp(0,3,p)})
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null){
      s+=sunRing(c)+before(world(at(0))+sunRing(at(0)),'before',282,122,106)
      s+=tag(10,236,'camera moves in','start')+tag(...sunTag(c),'sun: same size')
    }
    return s+map(at(0),c,{path:trail(at)})
  },
  frames:[[0,'Six metres away'],[900,'Camera moves closer'],[1600,'Lamp rushes past'],[3000,'Person twice as big']],
  label:'The camera moves forward toward the person. The person doubles in size, the near lamp grows much more and the far tower hardly changes.'
}
