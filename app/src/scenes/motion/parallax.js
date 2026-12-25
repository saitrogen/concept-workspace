import {PU, INK, SUB, rect, text, prog, inout} from '../kit.js'
import {n, bold, mid, back, BG} from './_shared.js'
const SCROLL = 120
const far = (dy, a) => `<g ${a} transform="translate(0 ${n(dy)})"><path d="M-10 300V166L70 70l52 58 30-28 100 108 48-58 40 35 44-45 56 50v110z"/></g>`
const house = (dy, a) => `<g ${a} transform="translate(0 ${n(dy)})"><path d="M128 184l40-36 40 36h-10v34h-60v-34zM84 300q84-168 172 0z"/><path d="M160 218v-22h16v22zM146 188h10v10h-10zM180 188h10v10h-10z" fill="#ffd36a"/></g>`
const card = (y, a) => `<g ${a} transform="translate(0 ${n(y-170)})">${rect(268,170,120,72,12,'#fff',`stroke="${INK}" stroke-width="2.5"`)}${text(280,196,'Our trip',17,INK,bold)}${rect(280,208,94,8,4,'#d9dae4')}${rect(280,224,70,8,4,'#d9dae4')}</g>`
// The arrow is as long as the distance that the layer moved.
const arrow = (x, y, len, label) => `<path d="M${x} ${y}v${-len+2}m-8 9l8-10 8 10" fill="none" stroke="${INK}" stroke-width="4"/>${rect(x-27,y+5,54,26,7,'#fff',`stroke="${INK}"`)}${text(x,y+24,label,17,INK,`${bold} ${mid}`)}`
export default {
  end: 2000,
  draw: t => {
    const rest = t === null, u = rest ? 1 : inout(prog(t, 0, 1600)), s = SCROLL*u
    let o = back(BG.far)
    o += far(-s*.25,'data-far fill="#c4bdee"')
    if (rest) o += `<path d="M-10 166L70 70l52 58 30-28 40 43" fill="none" stroke="#4a3aa0" stroke-width="2" stroke-dasharray="6 5"/>`
    o += house(-s*.5,'data-mid fill="#4a3aa0"')
    if (rest) o += `<path d="M128 184l40-36 40 36" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5"/>`
      + rect(268,170,120,72,12,'none',`stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"`)
    o += card(170-s,'data-near')
    if (rest) o += arrow(36,150,30,'25%') + arrow(232,148,60,'50%') + arrow(328,210,88,'').replace(/<rect.*$/,'') + rect(297,216,62,26,7,'#fff',`stroke="${INK}"`) + text(328,235,'100%',17,INK,`${bold} ${mid}`)
      + text(12,26,'far moves less, near moves more',17,INK,bold)
    else o += text(12,26,'page scrolls',17,INK,bold) + rect(390,40,6,200,3,'#c9cad6') + rect(390,n(40+140*u),6,60,3,INK)
    return o
  },
  frames: [[0, 'Before scrolling'], [600, 'Near pulls ahead'], [900, 'Far lags behind'], [1600, 'Three different distances']],
  label: 'While a page scrolls, distant mountains move a quarter as far as the card in front, and a house moves half as far.'
}
