import {uiColor} from './ui-color.js'
import {attention} from './attention.js'
import {margins} from './margins.js'

// Each module supplies two labeled states. State zero is also the gallery artwork.
export const diagrams = new Map(Object.entries({...margins,...attention,...uiColor}))

export function diagram(id, index = 0) {
  const {svg, description} = diagrams.get(id)[index]
  return `<svg class="pic" viewBox="0 0 360 240" role="img" aria-label="${description}">${svg}</svg>`
}

export function comparison(id) {
  const states = diagrams.get(id)
  const buttons = states.map(({label}, index) =>
    `<button data-state="${index}" aria-pressed="${index === 0}">${label}</button>`)
  return `<div class="diagram" data-diagram="${id}">
    ${diagram(id)}
    <div class="links" role="group" aria-label="Compare examples">${buttons.join('')}</div>
    <small aria-live="polite">${states[0].description}</small>
  </div>`
}

export function selectState(button) {
  const container = button.closest('[data-diagram]')
  const id = container.dataset.diagram
  const index = Number(button.dataset.state)
  container.querySelector('svg').outerHTML = diagram(id, index)
  container.querySelector('small').textContent = diagrams.get(id)[index].description
  for (const option of container.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', option === button)
  }
}
