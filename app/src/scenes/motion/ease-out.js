import {lane} from './_shared.js'
export default {
  ...lane([0.33, 1, 0.68, 1], 'fast start', 'soft stop'),
  label: 'A photo tile starts fast and slows gently to a stop, so its time marks bunch up at the end.'
}
