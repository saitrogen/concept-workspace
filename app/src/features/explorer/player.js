// Plays moving pictures. A picture plays once when it comes into view, again on hover, focus or tap, then rests.
// Nothing loops, and only pictures on the screen are drawn.
import {scenes} from '../../scenes/registry.js'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const loading = new Map(), ready = new Map(), running = new Map(), waiting = new Map()
let stopped = false
try { stopped = localStorage.getItem('explorer-motion') === 'stopped' } catch {}
export const calm = () => stopped || reduced.matches
// Cards rest while the page scrolls, so that scrolling stays smooth.
let scrolledAt = -1e4
addEventListener('scroll', () => { scrolledAt = performance.now() }, {capture:true, passive:true})
const scrolling = () => performance.now() - scrolledAt < 150

export function load(id) {
  if (!loading.has(id)) loading.set(id, scenes.get(id)().then(module => {
    ready.set(id, module.default)
    return module.default
  }).catch(error => {
    console.warn(id, error)
    loading.delete(id)
  }))
  return loading.get(id)
}
const paint = (el, t) => {
  const svg = el.firstElementChild, scene = ready.get(el.dataset.scene)
  if (svg && scene) svg.innerHTML = scene.draw(t)
}
// Some pictures hold thousands of shapes. They are drawn one for each screen refresh, never many at once.
let turn = Promise.resolve()
const nextTurn = () => turn = turn.then(() => new Promise(done => requestAnimationFrame(() => setTimeout(done))))
// Draws the resting picture, loading the scene first when needed.
async function mount(el, urgent) {
  if (el.firstElementChild) return
  const scene = ready.get(el.dataset.scene) || await load(el.dataset.scene)
  if (!scene || el.firstElementChild) return
  // A picture that a person asks for does not wait behind the cards.
  if (!urgent) await nextTurn()
  if (el.firstElementChild || !el.isConnected) return
  el.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true">${scene.draw(null)}</svg>`
  el.setAttribute('aria-label', scene.label)
}
export function still(el) {
  clearTimeout(waiting.get(el))
  waiting.delete(el)
  if (!running.has(el)) return
  cancelAnimationFrame(running.get(el))
  running.delete(el)
  delete el.dataset.playing
  paint(el, null)
}
export const stillAll = () => [...running.keys(), ...waiting.keys()].forEach(still)

export const show = el => mount(el, true)
export async function play(el, rate = 1) {
  if (calm()) return
  await mount(el, true)
  const scene = ready.get(el.dataset.scene)
  if (!scene || calm() || !el.isConnected) return
  still(el)
  const card = !!el.closest('article')
  let start, last, due = 0
  const tick = now => {
    if (!el.isConnected) return running.delete(el)
    start ??= now
    if (card && scrolling()) start += now - (last ?? now)
    last = now
    const t = (now - start) * rate
    if (now >= due && !(card && scrolling())) {
      const before = performance.now()
      paint(el, Math.min(t, scene.end))
      // A heavy picture is drawn less often, so that the page still answers.
      const cost = performance.now() - before
      due = cost > 5 ? now + cost * 4 : 0
    }
    // The last moment stays a little before the resting picture returns.
    if (t < scene.end + 400 * rate) running.set(el, requestAnimationFrame(tick))
    else still(el)
  }
  el.dataset.playing = ''
  running.set(el, requestAnimationFrame(tick))
}
// At most one row of cards moves at a time. The next ones wait their turn.
const together = 3
function autoplay(target, delay) {
  waiting.set(target, setTimeout(() => {
    if (scrolling() || [...running.keys()].filter(el => el.closest('article')).length >= together) return autoplay(target, 250)
    waiting.delete(target)
    seen.add(target)
    play(target)
  }, delay))
}

// Neighbors that arrive together start a little apart.
let queued = 0
const seen = new WeakSet()
const near = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) if (isIntersecting) {
    near.unobserve(target)
    mount(target)
  }
}, {rootMargin:'300px'})
const view = new IntersectionObserver(entries => {
  for (const {target, isIntersecting, intersectionRatio} of entries) {
    if (!isIntersecting) still(target)
    else if (intersectionRatio >= .6 && !seen.has(target) && !waiting.has(target) && !calm() && !document.querySelector('dialog[open]')) {
      autoplay(target, 250 + queued++ * 300)
      setTimeout(() => queued--, 400)
    }
  }
}, {threshold:[0, .6]})

// Watches the pictures of a new list and forgets the old one.
export function watch(container) {
  near.disconnect()
  view.disconnect()
  stillAll()
  for (const el of container.querySelectorAll('[data-scene]')) {
    if (ready.has(el.dataset.scene)) mount(el)
    near.observe(el)
    view.observe(el)
  }
}

// The header holds one control that stops all movement. It is remembered.
const control = document.querySelector('#motion')
function apply() {
  control.hidden = reduced.matches
  control.textContent = stopped ? 'Motion stopped' : 'Stop motion'
  control.setAttribute('aria-pressed', stopped)
  document.documentElement.classList.toggle('calm', calm())
  if (calm()) stillAll()
}
control.addEventListener('click', () => {
  stopped = !stopped
  try { localStorage.setItem('explorer-motion', stopped ? 'stopped' : 'on') } catch {}
  apply()
})
reduced.addEventListener('change', apply)
apply()
