// The opened entry. Its first screen explains the concept in one screenshot: picture, frames, name and words.
import {byId, usesOf} from '../../shared/library.js'
import {icon, picture} from '../../shared/gallery-ui.js'
import {panels, studies} from '../../shared/presentation.js'
import {scenes} from '../../scenes/registry.js'
import {slot} from '../composer/options.js'
import {comparison, diagrams} from './diagrams.js'
import {mark} from './marks.js'
import {load, play, show} from './player.js'
import {sentence} from './words.js'

export const top = (area, group) => `<div class="top"><a href="#explore/${area.id}">${area.title}</a><span aria-hidden="true">/</span><a href="#explore/${area.id}/${group.id}">${group.title}</a></div>`
export const closeButton = `<button class="close" data-close aria-label="Close">${icon('close')}</button>`
export const demo = x => `<a class="demo" href="#studio/${x.id}" aria-label="Try ${x.name} in 3D">Try in 3D</a>`

const attributes = x => Object.entries(x.attributes || {}).map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join('')
const sources = x => x.sources ? `<h3>Sources</h3>${x.sources.map(s =>
  `<p><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title}</a><small>${s.publisher}, accessed ${s.accessed}</small></p>`).join('')}` : ''

function visual(x) {
  if (scenes.has(x.id)) return `<div class="stage">${picture(x)}</div>
    <div class="controls"><button class="primary" data-replay>Replay</button><label><input type="checkbox" data-slow> Slow motion</label></div>
    <p class="calm-note">Motion is off. The four pictures show the steps.</p>
    <ol class="frames" aria-label="Four still frames"></ol>`
  if (diagrams.has(x.id)) return comparison(x.id)
  const kind = studies.has(x.id) ? 'Still from the 3D studio' : panels.has(x.id) ? 'AI-generated illustration' : 'No picture yet'
  return `<div class="stage">${picture(x, mark(x.id))}</div><small>${kind}</small>
    ${['close-up', 'full-shot'].includes(x.id) ? '<button class="photo-link">See it in a real photo</button>' : ''}`
}

export function entryHtml({area, group, concept:x}, {comparable}) {
  const uses = usesOf.get(x.id), others = uses.filter(use => use.area !== area)
  const link = target => `<button data-open="${target}" data-area="${area.id}">${byId.get(target).name}</button>`
  const linked = type => (x.links || []).filter(entry => entry.type === type)
  const reasons = (type, title) => linked(type).length
    ? `<div class="reasons"><h3>${title}</h3>${linked(type).map(({to, why}) => `<div class="reason">${link(to)}<p>${why}</p></div>`).join('')}</div>` : ''
  const everyday = `<h3>You might describe it as</h3><ul class="everyday">${x.everyday.map(text => `<li>“${text}”</li>`).join('')}</ul>`
  const detail = `<p class="detail-text">${x.detail}</p>`
  const actions = (slot.has(x.id) ? `<button class="primary" data-use="${x.id}">Use in Composer</button>` : '') +
    (studies.has(x.id) ? demo(x) : '') +
    (comparable ? `<button class="compare" data-compare="${group.id}">${icon('compare')}Compare ${group.title.toLowerCase()}</button>` : '')
  return `${closeButton}<div class="entry-view" data-id="${x.id}">
  <div class="media">${visual(x)}</div>
  <div class="text">
   <div class="head">${top(area, group)}<h2>${x.name}</h2>
    ${x.aliases.length ? `<p class="aka">Also called: ${x.aliases.join(', ')}</p>` : ''}
    <p class="mean">${x.short}</p>
    ${x.evidence ? `<p class="fact">Evidence: ${x.evidence}</p>` : ''}</div>
   ${x.words ? `<div class="words"><h3>Words for your AI</h3><p class="request">${sentence(x)}</p><button class="primary" data-copy="${x.id}">Copy words</button></div>`
     : `<div class="plain">${detail}${everyday}</div>`}
   ${reasons('confused-with', 'Not the same as')}
   ${x.related.length ? `<div class="related"><h3>Related</h3><div class="links">${x.related.map(link).join('')}</div></div>` : ''}
   ${others.length ? `<div class="related"><h3>Also used in</h3><div class="links">${others.map(use => `<button data-open="${x.id}" data-area="${use.area.id}">${use.area.title}</button>`).join('')}</div></div>` : ''}
   ${actions ? `<div class="actions">${actions}</div>` : ''}
  </div></div>
  <details class="more"><summary>More about ${x.name}</summary><div>
   <section>${x.words ? detail + everyday : ''}<h3>Look closer</h3><p>${x.note}</p>${reasons('helps', 'Helps with')}
    </section>
   <section>${attributes(x) ? `<dl>${attributes(x)}</dl>` : ''}${sources(x)}</section>
  </div></details>`
}

// Draws the four frames and starts the large picture.
export async function startScene(dialog, x, areaId) {
  const scene = scenes.has(x.id) && await load(x.id)
  const view = dialog.querySelector(`.entry-view[data-id="${x.id}"]`)
  if (!scene || !view) return
  // Times help where timing is the point. A story about people has no real milliseconds.
  const timed = areaId !== 'behavior'
  view.querySelector('.frames').innerHTML = scene.frames.map(([t, caption], i) =>
    `<li><svg viewBox="0 0 400 250" role="img" aria-label="Frame ${i + 1}: ${caption}">${scene.draw(t)}</svg>
    <p><b>${i + 1}</b>${timed ? ` <span>${Math.round(t)} ms</span><br>` : ' '}${caption}</p></li>`).join('')
  const big = view.querySelector('.stage .pic')
  show(big)
  const run = () => play(big, view.querySelector('[data-slow]').checked ? .25 : 1)
  view.querySelector('[data-replay]').onclick = view.querySelector('[data-slow]').onchange = big.onclick = run
  big.onpointerenter = e => { if (e.pointerType === 'mouse' && !('playing' in big.dataset)) run() }
  run()
}
