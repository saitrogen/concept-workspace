import {springCurve, pct} from '../kit.js'
import {past} from './_shared.js'
const curve = springCurve(.3, 1000)
export default {
  end: curve.end,
  draw: t => past(curve, t),
  frames: [[0, 'Starts'], [curve.tPeak, `${pct(curve.peak)}% past it`], [curve.tBack, `Back, ${pct(curve.short)}% short`], [curve.settle, 'As good as still']],
  label: 'A card swings past its end line and back several times, less each time, until it rests on the line.'
}
