import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,say,show,person,walkTo,ln,path,pop,prog,ramp,move,arrow,dot,WHITE,LINE,RED,GREEN,n,cross} from './_shared.js'
const END=4600
const door=(x,y,w,h,open,color)=>rect(x,y,w,h,4,'#3a3d52')+path(`M${x} ${y}L${n(x+w*(1-open*.8))} ${n(y+open*8)}V${n(y+h-open*8)}L${x} ${y+h}z`,color,INK,2.5)+dot(x+w*(1-open*.8)-6,y+h/2,3,INK)
export default tinted('#d0e2fa',{
  end:END,
  draw(t){
    const rest=t===null; if(rest)t=END
    let s=say(14,28,'Join: 1 tap',19,GREEN,'start')
    const j=walkTo(t,100,800,70,220)
    s+=door(176,36,52,76,ramp(t,0,300),'#8fd1ae')+ln(12,112,388,112,LINE,3)
    s+=person(j.x,111,{look:5,s:.72,color:PU,walk:j.walk,dir:1,mood:'happy'})
    s+=ln(12,234,388,234,LINE,3)+say(14,138,'Cancel:',19,RED,'start')
    const names=['why?','offer','sure?','call us']
    names.forEach((w,i)=>{const x=96+i*74, p=pop(t,1300+i*600,300)
      s+=show(p,door(x,156,46,77,0,'#f3b5b1')+say(x+23,150,w,16,INK))})
    // walk to each door and stop
    let x=32,walk=null
    if(t>=1000){const i=Math.min(3,Math.floor((t-1000)/600)), from=i===0?32:96+(i-1)*74+62, to=78+i*74
      const w=walkTo(t,1000+i*600,400,i===0?32:4+i*74,to);x=w.x;walk=w.walk}
    s+=person(x,233,{look:5,s:.72,color:PU,walk,dir:1,mood:t>2800?'sad':'flat'})
    return s
  },
  frames:[[500,'Walks right in'],[1400,'Wants to leave'],[2600,'Door after door'],[END,'Still not out']],
  label:'Joining is one open door. To cancel, the same person meets closed doors one after another.'
})
