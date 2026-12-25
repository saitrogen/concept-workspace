import {world,cam,map,tag,lerp,clamp,arrow,rect,INK} from './_shared.js'
const FRIEND={x:4.2*Math.sin(68*Math.PI/180),z:4.2*Math.cos(68*Math.PI/180),turn:-70,coat:'#ffc978',coat2:'#f0a44c',scarf:'#fff',hair:'#3a1f3f',wave:true}
const YAW=68, T0=150, LEN=400
const q=t=>clamp((t-T0)/LEN), sm=p=>p<.5?8*p**4:1-(-2*p+2)**4/2
const yaw=t=>YAW*sm(q(t)), at=y=>cam({yaw:y})
const sharp=(y,crop,lite)=>world(at(y),{friend:FRIEND,crop,lite})
// Streaks: a soft copy of the view smeared sideways. k is 0 to 1.
const LINES=[[18,'#c58aa9',5],[52,'#8f73c4',9],[74,'#f3a78a',4],[96,'#ffd99a',3],[112,'#7a62b8',10],[131,'#ffb454',3],[150,'#58449f',12],[168,'#cbbaff',5],[190,'#9d88d2',11],[214,'#4f3c94',9],[236,'#b39ee6',7]]
function smear(y,k,crop=[0,400]){
  const [x0,x1]=crop, view=sharp(y,[x0-40,x1+40],true)
  let s=view+[[-34,.45],[34,.34]].map(([dx,o])=>`<g transform="translate(${(dx*k).toFixed(1)} 0)" opacity="${o}">${view}</g>`).join('')
  for(const [i,[h,fill,w]] of LINES.entries()){
    const a=x0-30+(i*73)%90, b=x1+30-(i*41)%80
    s+=`<path d="M${a} ${h}H${b}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" opacity="${(.55*k).toFixed(2)}"/>`
  }
  return s
}
const panel=(x,svg,from)=>`<svg x="${x}" y="0" width="130" height="250" viewBox="${from} 0 130 250" overflow="hidden">${svg}</svg>`
export default {
  end:1200,
  draw(t){
    if(t===null){
      const s=rect(0,0,400,250,0,INK)+panel(0,sharp(0,[135,265]),135)+panel(135,smear(34,1,[135,265]),135)+panel(270,sharp(YAW,[135,265]),135)
      return s+arrow([96,200],[304,200],'#fff',5)+tag(200,238,'fast blur turn')+map(at(0),at(YAW),{h:98})
    }
    const y=yaw(t), speed=clamp((y-yaw(t-40))/14)
    return (speed<.08?sharp(y):smear(y,speed))+map(at(0),at(y))
  },
  frames:[[0,'Holds on one'],[310,'Snaps right'],[370,'Picture streaks'],[1200,'Lands on another']],
  label:'The camera turns so fast that the picture smears into streaks, then stops sharply on a second person who waves.'
}
