import {world,cam,map,tag,lerp,ease,trail,before,END} from './_shared.js'
// Distance to the person d, focal length 50 x d: the person keeps one size on screen.
const at=p=>{const d=lerp(6,18,p);return cam({z:6-d,f:50*d})}
export default {
  end:END,
  draw(t){
    const c=at(ease(t))
    let s=world(c)
    if(t===null){
      s+=before(world(at(0)))
      s+=`<path d="M164 102h-9m4.5 0V214m-4.5 0h9" stroke="#fff" stroke-width="2.5" fill="none"/>`+tag(150,164,'same size','end')+tag(390,236,'far things grow','end')
    }
    return s+map(at(0),c,{path:trail(at),label:'back + zoom'})
  },
  frames:[[0,'Wide, close camera'],[900,'Backs, zooms in'],[1600,'Person same size'],[3000,'Background looms']],
  label:'The camera moves back while the lens zooms in. The person keeps the same size and the mountains and tower behind grow and seem to close in.'
}
