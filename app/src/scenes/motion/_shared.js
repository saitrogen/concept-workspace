// Helpers for the motion scenes.
import {PU, INK, SUB, PALE, clamp, prog, rect, text, pct, mover} from '../kit.js'

// Soft backgrounds. The four easings share one, and the three that go past or hop share another.
export const BG = {ease:'#d7e4fb', past:'#f7e0e8', fade:'#d5edeb', morph:'#e0dbfb', shared:'#f8e5d4', stagger:'#d5edeb', windup:'#f8e5d4', squash:'#dff0da', shake:'#f6e0de', far:'#d7e4fb', reveal:'#e0dbfb'}
export const back = c => rect(0,0,400,250,0,c)
// The kit movement scene on the pink background, with a deeper pink below the end line.
export const past = (curve, t) => back(BG.past) + mover(curve, t).replace(`fill="${PALE}"`, 'fill="#efd0dc"')

// The value of a CSS cubic-bezier(x1, y1, x2, y2) at time share p.
export function bezier(x1, y1, x2, y2){
  const at = (a, b, s) => 3*(1-s)**2*s*a + 3*(1-s)*s*s*b + s**3
  return p => {
    if (p <= 0) return 0
    if (p >= 1) return 1
    let lo = 0, hi = 1
    for (let i = 0; i < 40; i++){ const m = (lo+hi)/2; at(x1, x2, m) < p ? lo = m : hi = m }
    return at(y1, y2, lo)
  }
}
export const n = v => +v.toFixed(2)
export const bold = 'font-weight="750"', mid = 'text-anchor="middle"', right = 'text-anchor="end"'

// The photo tile: the same object in all four easing scenes.
const tile = (x, a='') => `<g ${a} transform="translate(${n(x-27)} 66)">${rect(0,0,54,54,13,PU)}<circle cx="37" cy="17" r="5" fill="#fff"/><path d="M8 43l13-18 9 12 6-7 11 13z" fill="#fff"/></g>`

// Same object, same distance, same 500 ms. A mark every 50 ms shows the speed.
export const MOVE = 500, FROM = 43, TO = 357
export function lane(points, startWord, endWord){
  const f = bezier(...points), x = p => FROM + (TO-FROM)*f(p)
  const curve = () => { let d=''; for (let i=0;i<=40;i++){ const p=i/40; d+=(i?'L':'M')+n(326+52*p)+' '+n(46-36*f(p)) } return d }
  const draw = t => {
    const rest = t === null, p = rest ? 1 : prog(t, 0, MOVE)
    let s = back(BG.ease) + text(16, 30, 'same trip, same 500 ms', 15, SUB)
      + rect(316,4,72,48,9,'#fff','stroke="#d9dae4"')
      + `<path d="M326 10v36h52" fill="none" stroke="#a4a8b8" stroke-width="1.5"/><path d="${curve()}" fill="none" stroke="${PU}" stroke-width="3.5" stroke-linecap="round"/>`
      + `<line x1="${FROM}" x2="${TO}" y1="93" y2="93" stroke="#c9cad6" stroke-width="2" stroke-dasharray="4 4"/>`
      + rect(8,142,384,52,11,'#fff','stroke="#d9dae4"')
    for (let i=0;i<=10;i++){
      if (!rest && (t < i*MOVE/10 - .5)) break
      const cx = x(i/10)
      s += `<g data-ghost>${rect(n(cx-27),66,54,54,13,PU,`fill-opacity=".07" stroke="${PU}" stroke-opacity=".5" stroke-width="1.5"`)}</g>`
      s += rect(n(cx-3),150,6,36,3,INK,'data-mark')
    }
    s += tile(x(p), 'data-card')
    return s + text(12, 232, startWord, 22, INK, bold) + text(388, 232, endWord, 22, INK, `${bold} ${right}`)
      + text(200, 212, 'a mark every 50 ms', 13, SUB, mid)
  }
  const share = ms => `${pct(f(ms/MOVE))}% of the way`
  return {
    end: 1000, draw,
    frames: [[0, 'Starts'], [125, share(125)], [250, share(250)], [MOVE, 'Arrives']]
  }
}

// A landscape picture drawn in a w by h box, without ids or nested svg.
export function sunset(x, y, w, h, a=''){
  return `<g ${a} transform="translate(${n(x)} ${n(y)}) scale(${n(w/100)} ${n(h/60)})"><rect width="100" height="60" fill="#f7c9a8"/><circle cx="72" cy="30" r="13" fill="#f29b38"/><rect y="38" width="100" height="22" fill="#4a3aa0"/><path d="M30 12v30h-18z" fill="#fff"/><path d="M33 20v22h13z" fill="#fff"/><path d="M10 45h38l-7 7h-24z" fill="${INK}"/></g>`
}
