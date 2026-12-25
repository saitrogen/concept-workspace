import {PU, INK, SUB, LAV, rect, text, prog, lerp} from '../kit.js'
import {n, bold, mid, back, BG} from './_shared.js'
const R = 26, FLOOR = 196, LOW = FLOOR - R, HIT = FLOOR - R*.7
// The path: fall, squash on the floor, rise, fall again, small squash, rest. Width times height never changes.
function ball(t){
  if (t <= 400){ const u=t/400; return {x:lerp(48,158,u), y:lerp(52,LOW,u*u), s:1+.3*u, a:Math.atan2(2*u*(LOW-52),110)} }
  if (t <= 560){ const u=(t-400)/160, w=Math.sin(Math.PI*u); const sq = u < .25 || u > .75 ? (u<.5?u/.25:(1-u)/.25) : 1
    const k = 1 + .43*sq; return {x:lerp(158,190,u), y:FLOOR - R/k, s:k, a:0} }
  if (t <= 900){ const u=(t-560)/340; return {x:lerp(190,276,u), y:lerp(LOW,96,1-(1-u)**2), s:1+.3*(1-u), a:-Math.atan2(2*(1-u)*(LOW-96),86)} }
  if (t <= 1200){ const u=(t-900)/300; return {x:lerp(276,344,u), y:lerp(96,LOW,u*u), s:1+.2*u, a:Math.atan2(2*u*(LOW-96),68)} }
  const u=prog(t,1200,200), k=1+.18*Math.sin(Math.PI*u); return {x:lerp(344,356,u), y:FLOOR-R/k, s:k, a:0}
}
const draw1 = (b, a='') => `<g ${a} transform="translate(${n(b.x)} ${n(b.y)}) rotate(${n(b.a*180/Math.PI)}) scale(${n(b.s)} ${n(1/b.s)})"><circle r="${R}" fill="${PU}"/></g>`
const path = () => { let d=''; for (let t=0;t<=1400;t+=20){ const b=ball(t); d+=(t?'L':'M')+n(b.x)+' '+n(b.y) } return d }
export default {
  end: 1400,
  draw: t => {
    const rest = t === null
    let s = back(BG.squash) + rect(0,FLOOR,400,250-FLOOR,0,'#c6e2bf') + `<line x1="0" x2="400" y1="${FLOOR}" y2="${FLOOR}" stroke="${INK}" stroke-width="3"/>`
      + `<path d="${path()}" fill="none" stroke="#b5a5f3" stroke-width="2.5" stroke-dasharray="5 6"/>`
    if (rest){
      s += draw1(ball(0),'data-ball') + draw1(ball(340),'data-ball') + draw1(ball(480),'data-ball') + draw1(ball(900),'opacity=".35"')
        + text(84,44,'1. round',20,INK,bold)
        + text(24,124,'2. stretch',20,INK,bold)
        + text(174,229,'3. squash',20,INK,`${bold} ${mid}`)
    } else s += draw1(ball(t),'data-ball') + text(200,234,t>400&&t<560 ? 'squash' : t===0||t>=1400 ? 'round' : ball(t).s>1.12 ? 'stretch' : 'round',22,INK,`${bold} ${mid}`)
    return s
  },
  frames: [[0, 'Round at rest'], [340, 'Stretches falling'], [480, 'Squashes on landing'], [900, 'Round again']],
  label: 'A bouncing ball grows long while it falls fast and flattens wide when it hits the floor, keeping the same size overall.'
}
