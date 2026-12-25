import {lane} from './_shared.js'
export default {
  ...lane([0.65, 0, 0.35, 1], 'slow start', 'slow stop'),
  label: 'A photo tile starts slowly, is fastest in the middle and slows to a stop, so its time marks bunch up at both ends.'
}
