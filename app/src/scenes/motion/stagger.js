import {PU, INK, SUB, rect, text, prog, out} from '../kit.js'
import {bold, mid, back, BG} from './_shared.js'
const GAP = 80, ONE = 300, names = ['Inbox','Drafts','Sent','Archive','Trash']
const X = 200, W = 188, SPAN = GAP*4+ONE, px = ms => X + W*ms/SPAN
export default {
  end: 1100,
  draw: t => {
    const rest = t === null, at = rest ? SPAN : t; let s = back(BG.stagger)
    for (let i=0;i<5;i++){
      const p = out(prog(at, i*GAP, ONE)), y = 12+i*40
      s += `<g data-row="${i}" opacity="${p.toFixed(3)}" transform="translate(0 ${((1-p)*24).toFixed(2)})">${rect(14,y,164,34,9,'#fff','stroke="#d9dae4"')}${rect(23,y+9,16,16,5,i%2?'#8f73f0':PU)}${text(48,y+23,names[i],17,INK,'font-weight="650"')}</g>`
      s += rect(px(i*GAP),y+9,W*ONE/SPAN,16,8,'#fff') + rect(px(i*GAP),y+9,W*ONE/SPAN*prog(at,i*GAP,ONE),16,8,PU)
      if (i) s += `<line x1="${X}" x2="${px(i*GAP)}" y1="${y+17}" y2="${y+17}" stroke="#7d8294" stroke-width="1.5" stroke-dasharray="3 3"/>`
    }
    s += `<line x1="${X}" x2="${X}" y1="10" y2="212" stroke="${INK}" stroke-width="2"/>`
    if (!rest) s += `<line x1="${px(Math.min(at,SPAN))}" x2="${px(Math.min(at,SPAN))}" y1="10" y2="212" stroke="${INK}" stroke-width="2"/>`
    return s + text(388,236,`each starts ${GAP} ms later`,17,INK,`${bold} text-anchor="end"`) + text(14,236,'one by one',17,SUB)
  },
  frames: [[0, 'Empty list'], [120, 'First ones rise'], [330, 'Others follow'], [620, 'All in place']],
  label: 'Five list rows fade and rise into place one after another, each starting a little after the one above.'
}
