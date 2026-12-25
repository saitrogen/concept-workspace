import {lane} from './_shared.js'
export default {
  ...lane([0.32, 0, 0.67, 0], 'slow start', 'fast finish'),
  label: 'A photo tile starts slowly and speeds up until it arrives, so its time marks bunch up at the start.'
}
