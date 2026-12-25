import {bounceCurve, pct} from '../kit.js'
import {past} from './_shared.js'
const curve = bounceCurve(.25, 800)
export default {
  end: curve.end,
  draw: t => past(curve, t),
  frames: [[0, 'Starts'], [curve.tHit, 'Hits the line'], [curve.tTop, `Hops back ${pct(curve.hops[0])}%`], [curve.end, 'Rests on the line']],
  label: 'A card falls to its end line, hops back up three times, lower each time, and never goes past the line.'
}
