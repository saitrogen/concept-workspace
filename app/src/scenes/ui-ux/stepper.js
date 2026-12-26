import {PU,INK,GRAY,SOFT,EDGE,rect,prog,out,stage,bold,mid,line,hand,cursor,pressed,dot,n} from './_shared.js'
// Each press on plus adds exactly one pizza to the order.
const ONE=900, TWO=1900
const Y=146, H=70
function pizza(x,scale){
  if(scale<=0)return ''
  let s=`<g data-pizza transform="translate(${x} 80) scale(${n(scale)})">`+dot(0,0,44,'#d9923f')+dot(0,0,36,'#ffd166')
  for(const [a,b] of [[-16,-15],[15,-10],[-9,15],[18,17]])s+=dot(a,b,8,'#d1493f')
  return s+line('M-36 0H36M0-36V36','#d9923f',2.5)+'</g>'
}
const tag=(x,o)=>o>0?`<g opacity="${n(o)}">`+rect(x+14,24,46,30,15,PU)+bold(x+37,46,'+1',21,'#fff',mid)+'</g>':''
const button=(x,on,down,sign)=>rect(x,Y,88,H,16,on?(down?'#35198f':PU):GRAY,`data-${sign}`)
  +line(`M${x+28} ${Y+35}h32`+(sign==='plus'?`M${x+44} ${Y+19}v32`:''),on?'#fff':'#9a9fb0',8)
function view(count,minusOn,plusDown){
  let s=stage('#f9d9c4')
  s+=button(40,minusOn,false,'minus')+button(272,true,plusDown,'plus')
  s+=rect(144,Y,112,H,14,'#fff',`stroke="${EDGE}" stroke-width="3"`)+bold(200,Y+52,count,48,INK,mid)
  return s
}
const ring=(o=1,r=26)=>dot(316,Y+35,r,'none',`stroke="#fff" stroke-width="4" opacity="${n(o)}"`)
export default {
  end: 3400,
  draw(t){
    if(t===null)return view(2,true,true)+pizza(94,1)+pizza(200,1)+tag(200,1)+ring()+cursor(318,Y+37,true)
    const count=t>=TWO?3:t>=ONE?2:1
    let s=view(count,t>=ONE,pressed(t,ONE)||pressed(t,TWO))+pizza(94,1)
    for(const [x,c] of [[200,ONE],[306,TWO]]){
      const p=prog(t,c,260)
      if(t>=c)s+=pizza(x,.4+.6*out(p)+.12*Math.sin(Math.PI*p))
      s+=tag(x,t>=c&&t<c+800?1:0)
    }
    // The pointer leaves after the second press, so it is never cut off.
    return s+(t<2600?hand(t,[[0,350,196],[700,318,Y+37]],[ONE,TWO]):'')
  },
  frames: [[500,'One pizza ordered'],[1000,'Press plus once'],[2000,'Press plus again'],[3400,'Exactly three now']],
  label: 'With one pizza and the number 1 between minus and plus, a pointer presses plus twice, the number goes to 2 and then 3, one pizza is added each time and minus stops being faded.'
}
