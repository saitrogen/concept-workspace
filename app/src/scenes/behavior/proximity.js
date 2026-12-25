import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,SKIN,say,show,hand,ramp,pop,prog,RED,WHITE,LINE,GREEN,cross,tick,dot} from './_shared.js'
const END=3400
const form=(x,p,title,color)=>{
  let s=rect(x,6,190,238,14,WHITE,`stroke="${color}" stroke-width="3"`)+say(x+95,27,title,16,color)
  // three label and field pairs; p moves each label from halfway to next to its own field
  ;['Name','Email','City'].forEach((l,i)=>{const fy=84+i*64, ly=fy-12+p*7
    s+=say(x+22,ly,l,18,INK,'start')+rect(x+20,fy,150,28,7,'#f1f1f6',`stroke="${INK}" stroke-width="2"`)})
  return s
}
export default tinted('#d0e2fa',{
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    const p=ramp(t,1900,600)
    const wrong=ramp(t,300,700)
    // left stays crowded in the middle, right slides into pairs
    let s=form(6,0,'Which box?','#d6453d')+form(204,p,p>.5?'Grouped':'Which box?',p>.5?GREEN:'#d6453d')
    // hand on the left: between two boxes, takes the one above the label
    s+=show(pop(t,900),rect(26,84,150,28,7,'none','stroke="#d6453d" stroke-width="4"')+say(120,104,'Email?',15,'#d6453d'))
    s+=hand(152,166-68*wrong,t>1100&&t<1300,.75,SKIN[5])
    s+=show(pop(t,2600),rect(224,148,150,28,7,'#dff3e8',`stroke="${GREEN}" stroke-width="4"`)+tick(350,162,1.1,GREEN,5))
    s+=hand(338,200-38*ramp(t,2400,500),t>2900&&t<3100,.75,SKIN[5])
    return s
  },
  frames:[[0,'Evenly spaced'],[1200,'Wrong box'],[2300,'Labels move closer'],[END,'Right box']],
  label:'In a form with even gaps a label could belong to the box above or below. When each label sits close to its own box, the pairs are clear.'
})
