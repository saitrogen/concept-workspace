import {PU, INK, rect, text, prog, out} from '../kit.js'
// viewBox 0 0 400 250. draw(t) is a pure function of the time in ms. draw(null) is the resting picture.
function view(t) {
  return ''
}
export default {
  end: 0,
  draw: view,
  frames: [], // four [ms, 'at most four words']
  label: ''
}
