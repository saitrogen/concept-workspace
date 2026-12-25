import {PU, INK, SUB, rect, text, prog, inout} from '../kit.js'
import {n, bold, mid, back, BG} from './_shared.js'
const day = `<rect width="200" height="130" fill="#cfe3fb"/><circle cx="58" cy="44" r="27" fill="#f4b73f"/><path d="M0 130V98q50-44 100-10t100-22v64z" fill="#4f9a6a"/>`
const night = `<rect width="200" height="130" fill="#211d52"/><circle cx="148" cy="34" r="19" fill="#fff"/><path d="M14 130V66h34v64zM58 130V88h30v42zM98 130V52h36v78zM146 130V78h40v52z" fill="#7b68d8"/><path d="M22 76h8v8h-8zM34 76h8v8h-8zM106 64h8v8h-8zM118 64h8v8h-8zM106 82h8v8h-8zM156 90h8v8h-8z" fill="#ffd36a"/>`
const pic = (x, y, k, art, a='') => `<g ${a} transform="translate(${x} ${y}) scale(${k})">${art}</g>`
export default {
  end: 1000,
  draw: t => {
    const p = t === null ? .5 : inout(prog(t, 0, 400))
    return back(BG.fade) + pic(96,52,1.04,day,`data-old`) + pic(96,52,1.04,night,`data-new opacity="${n(p)}"`)
      + rect(96,52,208,135.2,0,'none',`stroke="${INK}" stroke-width="2"`)
      + pic(10,96,.35,day) + pic(320,96,.35,night)
      + text(45,162,'before',15,INK,mid) + text(355,162,'after',15,INK,mid)
      + `<path d="M82 119h9m-4-4l5 4-5 4M309 119h8m-4-4l5 4-5 4" stroke="${INK}" stroke-width="2.5" fill="none"/>`
      + text(200,34,'same spot',20,INK,`${bold} ${mid}`)
      + text(200,218,t === null || (p > .05 && p < .95) ? 'both show through' : p < .5 ? 'old picture' : 'new picture',17,INK,`${bold} ${mid}`)
  },
  frames: [[0, 'Old picture'], [130, 'Both faintly mixed'], [270, 'New takes over'], [400, 'Only the new']],
  label: 'A daytime picture fades out while a night city fades in on the same spot, without anything moving.'
}
