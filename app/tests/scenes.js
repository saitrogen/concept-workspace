// Specification 014: the scene of each moving entry and the record of every entry.
// Written from the specification, apart from the check in scripts/knowledge.js.
import assert from 'node:assert/strict'
import {scenes} from '../src/scenes/registry.js'
import {panels} from '../src/shared/presentation.js'
import {copyText} from '../src/features/explorer/words.js'
import {expected, unfinished} from './expected.js'

export async function checkMovingContract(domains) {
  const problems = []
  const concepts = new Map(domains.flatMap(area => area.groups.flatMap(group => group.concepts.map(x => [x.id, {area:area.id, ...x}]))))
  const expect = (ok, message) => { if (!ok) problems.push(message) }
  // An entry on its way has a contract and a scene before it is published.
  for (const id of scenes.keys()) expect(concepts.has(id) || unfinished.has(id), id + ': a scene without a published concept')
  // Every entry moves, apart from the fourteen that are shown by a photo.
  for (const x of concepts.values()) expect(scenes.has(x.id) !== panels.has(x.id), x.id + (panels.has(x.id) ? ': a photo entry with a scene' : ': no scene'))
  for (const id of expected.keys()) expect(scenes.has(id) || panels.has(id), id + ': no picture')
  for (const [id, load] of scenes) {
    const {end, draw, frames, label} = (await load()).default
    expect(end > 0 && end <= 6000, `${id}: end is ${end}`)
    expect(typeof label === 'string' && label.trim(), id + ': no label')
    expect(frames?.length === 4, id + ': needs four frames')
    for (const [t, caption] of frames || []) expect(t >= 0 && t <= end && caption.trim().split(/\s+/).length <= 4, `${id}: frame ${t} "${caption}"`)
    const times = [null, ...[0, .1, .25, .37, .5, .63, .75, .9, 1].map(share => share * end), ...(frames || []).map(([t]) => t)]
    const first = times.map(t => draw(t))
    // Drawn again in the opposite order, so that a picture which depends on earlier calls shows itself.
    for (let i = times.length - 1; i >= 0; i--) expect(draw(times[i]) === first[i], `${id}: draw(${times[i]}) is not pure`)
    first.forEach((svg, i) => expect(typeof svg === 'string' && /<[a-z]/.test(svg) && !/\bid=|NaN|undefined|Infinity/.test(svg), `${id}: bad SVG at ${times[i]}`))
  }
  for (const x of concepts.values()) {
    expect(x.words?.text, x.id + ': no words to copy')
    if (x.words) expect(!/[{}]|undefined/.test(copyText(x)), x.id + ': left-over slot in the copied text')
    for (const [name, list] of Object.entries(x.words?.choices || {}))
      expect(list.length >= 2 && list.length <= 5 && /^\[.+\]$/.test(list.at(-1)), `${x.id}: choices for ${name} need 2 to 5 options, the last in brackets`)
    expect(!x.glance || x.glance.length <= 60, x.id + ': glance is too long')
    // Image composition gained words only in this round, so a missing glance is allowed there.
    if (x.area !== 'image-composition') expect(x.glance, x.id + ': no glance')
    if (x.area === 'behavior') expect(x.evidence?.trim(), x.id + ': no evidence')
  }
  assert.deepEqual(problems, [], 'Specification 014 contract')
  console.log('Checked', scenes.size, 'scenes and the words of', concepts.size, 'records')
}
