import {PU, INK, SUB, LAV, rect, text, prog, lerp, inout} from '../kit.js'
import {n, bold, mid, sunset, back, BG} from './_shared.js'
const SMALL = [30, 164, 90, 54], BIG = [20, 14, 210, 126]
const box = p => SMALL.map((v,i) => lerp(v, BIG[i], p))
const phone = (x, w=170) => rect(x,30,w,212,18,'#fff',`stroke="${INK}" stroke-width="2"`)
const line = (x,y,w) => rect(x,y,w,8,4,'#d9dae4')
const framed = (b, a) => sunset(...b, a) + rect(...b.map(n),2,'none',`stroke="${PU}" stroke-width="3"`)
// Resting picture: the list before, the detail screen after, and the one picture that links them.
function still(){
  return back(BG.shared) + phone(8) + phone(222)
    + [48,104].map(y=>rect(20,y,70,44,8,'#d9d3f5')+line(102,y+10,62)+line(102,y+26,44)).join('') + line(102,183,62) + line(102,199,44)
    + framed([20,168,70,46],'data-small')
    + framed([230,40,154,96],'data-shared') + text(236,166,'Boat trip',19,INK,bold) + line(236,180,138) + line(236,196,110)
    + `<path d="M90 168L230 40M90 214L230 136" stroke="${PU}" stroke-width="2" stroke-dasharray="6 5" fill="none"/>`
    + `<path d="M96 188C150 188 172 140 216 100" stroke="${INK}" stroke-width="4" fill="none"/><path d="M203 101l18-6-3 19z" fill="${INK}"/>`
}
export default {
  end: 1000,
  draw: t => {
    if (t === null) return still()
    const p = inout(prog(t, 0, 375)), other = 1-p
    let s = rect(10,4,230,242,18,'#fff',`stroke="${INK}" stroke-width="2"`)
    // the list fades away and the detail text fades in
    s += `<g opacity="${n(other)}">${text(30,38,'Trips',18,INK,bold)}${[52,108].map(y=>rect(30,y,90,44,8,'#d9d3f5')+line(132,y+10,86)+line(132,y+26,60)).join('')}${line(132,177,86)}${line(132,193,60)}</g>`
    s += `<g opacity="${n(p)}">${text(30,170,'Boat trip',20,INK,bold)}${line(30,184,190)}${line(30,201,160)}</g>`
    return back(BG.shared) + `<g transform="translate(75 0)">${s + framed(box(p),'data-shared')}</g>`
  },
  frames: [[0, 'Small in a list'], [150, 'It travels'], [230, 'And keeps growing'], [375, 'Now the header']],
  label: 'A small picture in a list travels and grows until it is the large header of the next screen.'
}
