import {PU, INK, SUB, rect, text, prog} from '../kit.js'
import {n, bold, mid, back, BG} from './_shared.js'
const AMP = 12, DUR = 400, RED = '#b3261e'
const dx = t => t<=0 || t>=DUR ? 0 : -AMP*Math.sin(2*Math.PI*3*t/DUR)
const field = (x, a, inner='') => `<g ${a} transform="translate(${n(x)} 0)">${rect(70,92,260,52,12,inner?'#fff':'none',`stroke="${inner?RED:PU}" stroke-width="${inner?3:2}" ${inner?'':'stroke-dasharray="6 4"'}`)}${inner}</g>`
const dots = [0,1,2,3,4,5].map(i=>`<circle cx="${96+i*22}" cy="118" r="6.5" fill="${INK}"/>`).join('')
export default {
  end: 1000,
  draw: t => {
    const rest = t === null, wrong = rest || t > 0
    let s = back(BG.shake) + rect(44,8,312,234,20,'#fff','stroke="#d9dae4"') + text(70,48,'Sign in',22,INK,bold) + text(70,80,'Password',15,SUB)
    if (rest) s += field(-AMP,'opacity=".55"') + field(AMP,'opacity=".55"')
    s += `<g data-field transform="translate(${n(rest?0:dx(t))} 0)">${rect(70,92,260,52,12,'#fff',`stroke="${wrong?RED:'#7d8294'}" stroke-width="${wrong?3:1.5}"`)}${dots}</g>`
    s += rect(70,188,260,38,10,PU) + text(200,213,'Sign in',16,'#fff',`${bold} ${mid}`)
    if (wrong) s += text(70,174,'Wrong password. Try again.',16,RED,bold)
    if (rest) s += `<path d="M30 118H6m8-8l-8 8 8 8M370 118h24m-8-8l8 8-8 8" stroke="${PU}" stroke-width="4" fill="none"/>` + text(330,80,'side to side, 3 times',15,PU,`${bold} text-anchor="end"`)
    return s
  },
  frames: [[0, 'Wrong entry sent'], [33, 'Jerks left'], [100, 'Jerks right'], [400, 'Still, with message']],
  label: 'A password box jerks left and right three times to say no, and an error message appears.'
}
