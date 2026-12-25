import {overshootCurve, pct} from '../kit.js'
import {past} from './_shared.js'
const curve = overshootCurve(.1, 500)
export default {
  end: curve.end,
  draw: t => past(curve, t),
  frames: [[0, 'Starts'], [curve.tCross, 'Reaches the line'], [curve.tPeak, `${pct(curve.peak)}% past it`], [curve.end, 'Back on the line']],
  label: 'A card drops past its end line once, then comes back to it.'
}
