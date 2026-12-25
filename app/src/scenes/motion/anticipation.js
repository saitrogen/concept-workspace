import {PU, INK, SUB, LAV, rect, text, prog, lerp, out, inout} from '../kit.js'
import {n, bold, mid, back, BG} from './_shared.js'
const START = 112, BACK = 76, END = 352, Y = 122 // pulls back 36 of a 240 trip: 15%
const x = t => {
  if (t < 300) return lerp(START, BACK, out(prog(t, 0, 200)))
  return lerp(BACK, END, inout(prog(t, 300, 300)))
}
const plane = (cx, a) => `<g ${a} transform="translate(${n(cx)} ${Y}) scale(.9)"><path d="M38 0L-30-32l13 32-13 32z"/><path d="M-17 0h30" stroke="#fff" stroke-width="3" fill="none"/></g>`
export default {
  end: 1100,
  draw: t => {
    const rest = t === null
    let s = back(BG.windup) + rect(12,192,376,46,23,'#fff','stroke="#d9dae4"') + text(34,221,'On my way!',17,INK)
      + rect(306,199,74,32,16,PU) + text(343,221,'Send',16,'#fff',`${bold} ${mid}`)
    if (rest){
      s += plane(BACK,`fill="none" stroke="${PU}" stroke-width="2.5" stroke-dasharray="6 4"`)
        + plane(END,`fill="${PU}" opacity=".22"`)
        + plane(START,`data-plane fill="${PU}"`)
        + `<path d="M122 76C106 62 86 62 72 76" stroke="${INK}" stroke-width="4" fill="none"/><path d="M65 68l4 17 15-8z" fill="${INK}"/>`
        + `<path d="M160 ${Y}H292" stroke="${INK}" stroke-width="4" fill="none"/><path d="M288 ${Y-10}l18 10-18 10z" fill="${INK}"/>`
        + text(20,40,'1. pulls back',20,INK,bold) + text(380,40,'2. then goes',20,INK,`${bold} text-anchor="end"`)
    } else {
      s += rect(BACK-30,Y+40,END-BACK+68,3,1.5,'#d9d3f5') + `<line x1="${START}" x2="${START}" y1="${Y-42}" y2="${Y+50}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 4"/>`
        + text(START,Y+68,'start',13,SUB,mid)
        + plane(x(t),`data-plane fill="${PU}"`)
        + text(200,40,t===0 ? 'ready' : t<200 ? 'winding up' : t<300 ? 'a short hold' : 'go',20,INK,`${bold} ${mid}`)
    }
    return s
  },
  frames: [[0, 'Ready'], [200, 'Pulls back first'], [450, 'Shoots forward'], [600, 'Arrives']],
  label: 'A paper plane first pulls back a little to the left, pauses, then shoots off to the right.'
}
