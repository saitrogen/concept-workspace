import {PU, INK, SUB, rect, text, prog, out, inout} from '../kit.js'
import {n, bold, mid, back, BG} from './_shared.js'
const EDGE = 188, H = 70, RISE = 24, FADE = 400, TRAVEL = 172
const scroll = t => TRAVEL*inout(prog(t, 0, 1800))
// Each card starts its own 400 ms animation when 20% of it is on screen.
const starts = [200, 292].map(y => { for (let t=0;t<3000;t++) if (y - scroll(t) <= EDGE - .2*H) return t })
const card = (y, k, a='') => `<g ${a} opacity="${n(k)}" transform="translate(0 ${n(y + RISE*(1-k))})">${rect(56,0,240,H,12,'#fff',`stroke="${INK}" stroke-width="2"`)}${rect(68,12,46,46,8,PU)}${rect(128,20,140,11,5,INK)}${rect(128,42,108,9,4,'#b5a5f3')}</g>`
const ghost = y => rect(56,n(y),240,H,12,'none','stroke="#7d8294" stroke-width="2" stroke-dasharray="6 5"')
const frame = () => rect(36,EDGE,280,250-EDGE,0,'#d9dae4','opacity=".55"') + `<line x1="20" x2="384" y1="${EDGE}" y2="${EDGE}" stroke="${INK}" stroke-width="3.5"/>` + text(384,EDGE+18,'screen edge',13,INK,`${bold} text-anchor="end"`)
export default {
  end: starts[1] + FADE + 300,
  draw: t => {
    const rest = t === null
    let s = back(BG.reveal) + rect(36,0,280,250,0,'#f1effe')
    if (rest){
      s += card(10,1) + card(98,.45,'data-half') + ghost(EDGE+16) + frame()
      s += `<path d="M340 166v-54m-9 11l9-12 9 12" stroke="${PU}" stroke-width="5" fill="none"/>`
      s += text(388,42,'shown',15,INK,`${bold} text-anchor="end"`) + text(388,92,'appearing',15,PU,`${bold} text-anchor="end"`)
      s += text(176,230,'not there yet',15,INK,`${bold} ${mid}`)
    } else {
      const y = scroll(t)
      s += card(10-y,1)
      ;[200,292].forEach((at,i) => { const k = out(prog(t, starts[i], FADE)); s += ghost(at-y) + card(at-y,k,`data-card="${i}"`) })
      s += frame() + rect(390,20,6,150,3,'#c9cad6') + rect(390,n(20+100*y/TRAVEL),6,50,3,INK)
    }
    return s
  },
  frames: [[0, 'Next is hidden'], [starts[0]+150, 'Fades and rises'], [starts[1]+150, 'The next one too'], [starts[1]+FADE+300, 'They stay shown']],
  label: 'As a page scrolls, each new card fades in and rises into place once it comes onto the screen.'
}
