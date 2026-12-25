import {world,cam,map,ghost,arrow,tag,where,lerp,ease,END,PERSON,LAMP,TOWER} from './_shared.js'
const at=p=>cam({yaw:lerp(-12.5,12.5,p)})
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null){
      const a=at(0)
      s+=ghost(a)
      for(const p of [[LAMP.x,.7,LAMP.z],[PERSON.x,1.05,PERSON.z],[TOWER.x,8,TOWER.z]]){const q=where(a,p),r=where(c,p);s+=arrow([q[0]-4,q[1]],[r[0]+4,r[1]])}
      s+=tag(10,236,'turns right: view slides left','start')
    }
    return s+map(at(0),c)
  },
  frames:[[0,'Looks left'],[900,'Turns right'],[1600,'All slide together'],[3000,'Camera never moved']],
  label:'The camera stays in one spot and turns to the right, so the whole view slides left together.'
}
