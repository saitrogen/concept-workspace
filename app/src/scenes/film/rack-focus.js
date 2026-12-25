import {world,cam,map,before,tag,lerp,prog,inout,rect,INK,view,END} from './_shared.js'
// Lantern 1.5 m from the lens, person 3.9 m. Blur grows with the difference in 1/distance.
const C=cam({x:-.66,z:2.1,y:1.82,pitch:-5,f:300})
const NEARD=1.5, FARD=3.9
const shot=d=>world(C,{lite:true,blur:z=>Math.min(7,24*Math.abs(1/z-1/d))})
// Focus travels evenly in 1/distance, as blur does.
const at=t=>t===null?FARD:1/lerp(1/NEARD,1/FARD,inout(prog(t,100,1300)))
export default {
  end:2000,
  draw(t){
    if(t!==null)return shot(at(t))+map(C,C,{focus:at(t),label:'focus'})
    return shot(FARD).replace(/(\d\d+)\.\d/g,'$1')+before(world(C,{lite:true,blur:z=>z>3.5&&z<4.5?3.5:0,crop:[0,400]}),'lamp first',282,122,106)+tag(10,236,'then the person','start')+map(C,C,{focus:FARD,label:'focus moves'})
  },
  frames:[[0,'Lamp is sharp'],[650,'Focus starts moving'],[850,'Between the two'],[2000,'Person is sharp']],
  label:'Nothing moves. The sharp focus shifts from the lamp close to the lens to the person further away.'
}
