import {PU, INK, SUB, LAV, rect, text, prog, inout} from '../kit.js'
import {n, bold, mid, back, BG} from './_shared.js'
const icon = (cx, cy, k, p, a='') => {
  const bar = (dy, turn, fill, w=88, o=1) => `<g transform="translate(${cx} ${n(cy+dy*k)}) rotate(${n(turn)}) scale(${k})" opacity="${n(o)}" ${a}><rect x="${n(-w/2)}" y="-6" width="${n(w)}" height="12" rx="6" fill="${fill}"/></g>`
  return bar(0,0,LAV,88*(1-p),1-p) + bar(-28*(1-p),45*p,PU) + bar(28*(1-p),-45*p,INK)
}
const button = (cx, r) => `<circle cx="${cx}" cy="112" r="${r}" fill="#fff" stroke="#d9dae4" stroke-width="2"/>`
export default {
  end: 900,
  draw: t => {
    const rest = t === null, p = rest ? .4 : inout(prog(t, 0, 300))
    return back(BG.morph) + button(200,74) + icon(200,112,1,p,'data-big')
      + button(52,36) + icon(52,112,.5,0) + button(348,36) + icon(348,112,.5,1)
      + `<path d="M96 112h20m-6-6l7 6-7 6M284 112h20m-6-6l7 6-7 6" stroke="${INK}" stroke-width="3" fill="none"/>`
      + text(52,172,'menu',17,INK,mid) + text(348,172,'close',17,INK,mid)
      + text(200,222,'same three lines',20,INK,`${bold} ${mid}`)
  },
  frames: [[0, 'Three lines'], [120, 'Lines start turning'], [180, 'Nearly crossed'], [300, 'Now an X']],
  label: 'The three lines of a menu icon turn and move until the same lines form a close icon.'
}
