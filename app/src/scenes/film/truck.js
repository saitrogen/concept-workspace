import {world,cam,map,ghost,arrow,tag,where,lerp,ease,trail,END,PERSON,LAMP,TOWER} from './_shared.js'
const at=p=>cam({x:lerp(-.9,.9,p)})
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null){
      const a=at(0)
      s+=ghost(a)
      for(const p of [[LAMP.x,.7,LAMP.z],[PERSON.x,1.05,PERSON.z],[TOWER.x,8,TOWER.z]]){const q=where(a,p),r=where(c,p);s+=arrow([q[0]-3,q[1]],[r[0]+3,r[1]])}
      s+=tag(10,236,'slides right: near moves most','start')
    }
    return s+map(at(0),c,{path:trail(at)})
  },
  frames:[[0,'Starts on left'],[900,'Slides sideways'],[1600,'Lamp passes fast'],[3000,'Far barely moved']],
  label:'The whole camera slides to the right while facing forward. The near lamp crosses the picture fast and the far tower hardly moves.'
}
