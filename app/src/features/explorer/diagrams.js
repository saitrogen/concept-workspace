import {uiColor} from './ui-color.js'
import {attention} from './attention.js'
import {margins} from './margins.js'
import {uiParts} from './ui-parts.js'

// Each module supplies two labeled states. State zero is also the gallery artwork.
export const diagrams = new Map(Object.entries({...margins,...attention,...uiColor,...uiParts}))

export function diagram(id, index = 0) {
  const {svg, description} = diagrams.get(id)[index]
  return `<svg class="pic" viewBox="0 0 360 240" role="img" aria-label="${description}">${svg}</svg>`
}

// The opened entry shows both states side by side, so that one screenshot holds the difference.
export function comparison(id) {
  return `<div class="diagram">${diagrams.get(id).map(({label, description}, index) =>
    `<figure>${diagram(id, index)}<figcaption><strong>${label}</strong>${description}</figcaption></figure>`).join('')}</div>`
}
