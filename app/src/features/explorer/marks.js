// Small marks that show which part of a photo is the idea.
// Coordinates are pixels of one 768 by 512 panel of the photo sheet.
import {panels} from '../../shared/presentation.js'

let lenses = 0
const line = (d, extra = '') => `<path d="${d}" ${extra}/>`
const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
// A white label, centered on x and y. A new line in the text makes a second row.
function tag(x, y, text) {
  const rows = text.split('\n'), width = Math.max(...rows.map(row => row.length)) * 16 + 32, height = rows.length * 34 + 14
  return `<g transform="translate(${x} ${y})"><g class="tag"><rect x="${-width / 2}" y="${-height / 2}" width="${width}" height="${height}" rx="14"/>${
    rows.map((row, i) => `<text y="${(i - (rows.length - 1) / 2) * 34 + 10}" textLength="${row.length * 16}" lengthAdjust="spacingAndGlyphs">${row}</text>`).join('')}</g></g>`
}
const bracket = (x, top, bottom) => line(`M${x - 16} ${top}H${x}V${bottom}H${x - 16}`)
// A camera at x and y that looks at the end of its dashed line of sight.
function camera(x, y, toX, toY) {
  const angle = Math.atan2(toY - y, toX - x) * 180 / Math.PI
  return line(`M${x} ${y}L${toX} ${toY}`, 'class="sight"') +
    `<g class="camera" transform="translate(${x} ${y}) rotate(${angle})"><rect x="-28" y="-18" width="42" height="36" rx="7"/><path d="M14 -6L32 -17V17L14 6Z"/></g>`
}
// A round magnifier that enlarges one spot of the same photo.
function magnifier(panel, fromX, fromY, x, y, zoom) {
  const id = 'lens' + lenses++, left = panel % 2 * 768 + fromX, up = (panel > 1) * 512 + fromY
  return `<clipPath id="${id}">${ring(x, y, 92)}</clipPath><g clip-path="url(#${id})"><image href="./images/styles.png" width="1536" height="1024" transform="translate(${x} ${y}) scale(${zoom}) translate(${-left} ${-up})"/></g>${ring(x, y, 92)}`
}

const marks = {
  'close-up': bracket(632, 70, 445) + tag(632, 456, 'face only'),
  'medium-shot': bracket(640, 24, 488) + tag(645, 130, 'waist up'),
  'full-shot': bracket(478, 22, 452) + tag(590, 236, 'head to toe'),
  'wide-shot': bracket(434, 270, 392) + tag(570, 331, 'small in the place'),
  'low-angle': camera(105, 390, 325, 225) + tag(150, 461, 'camera below'),
  'eye-level': line('M118 97H372M486 97H736', 'class="sight"') + camera(92, 97, 140, 97) + tag(122, 164, 'camera at\neye height'),
  'high-angle': camera(612, 50, 474, 122) + tag(645, 130, 'camera above'),
  'soft-daylight': ring(394, 214, 30) + line('M364 214H142') + tag(142, 214, 'soft shadow\nedges'),
  'golden-hour': `<circle class="sun" cx="706" cy="86" r="24"/>` + line('M670 90L522 108M544 93L522 108L547 120') + tag(636, 149, 'low, warm sun'),
  'backlighting': line('M256 91L114 122') + `<circle class="dot" cx="256" cy="91" r="8"/>` + tag(114, 122, 'bright\noutline'),
  'photorealism': magnifier(0, 420, 130, 648, 328, 2.6) + tag(645, 449, 'like a photo'),
  'watercolor': magnifier(1, 150, 330, 648, 328, 2.4) + tag(631, 449, 'washes of paint'),
  'pixel-art': magnifier(2, 435, 140, 648, 328, 2.7) + tag(645, 449, 'square pixels'),
  'low-poly-3d': magnifier(3, 330, 390, 648, 328, 2.5) + tag(645, 449, 'flat faces')
}

// The visible part of a panel matches the crop that .pic makes from its sheet.
export const mark = id => marks[id]
  ? `<svg class="marks" viewBox="${panels.get(id).panel % 2 ? 4.5 : 3} ${panels.get(id).panel > 1 ? 3 : 2} 760 507" aria-hidden="true">${marks[id]}</svg>` : ''
