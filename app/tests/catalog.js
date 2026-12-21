import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {domains,groups,byId,savedIds} from '../src/shared/library.js'
import {panels,studies,symbols} from '../src/shared/presentation.js'
import {options,slot} from '../src/features/composer/options.js'

import {diagrams} from '../src/features/explorer/diagrams.js'
import {uiColor} from '../src/features/explorer/ui-color.js'

assert.deepEqual(domains.map(domain => domain.id), ['image-composition','ui-ux'])
assert.deepEqual(groups, domains.flatMap(domain => domain.groups))
assert.equal(domains[0].groups.flatMap(group => group.concepts).length, 21)
assert.equal(domains[1].groups.flatMap(group => group.concepts).length, 2)
const concepts = groups.flatMap(group => group.concepts)
const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/
const plain = value => typeof value === 'string' && value.trim() && !/[<>]/.test(value)
assert.equal(byId.size, concepts.length, 'Duplicate concept ID')
assert.equal(new Set(groups.map(group => group.id)).size, groups.length)
assert.equal(slot.size,14)
assert.equal(studies.size,3)
assert.deepEqual([...savedIds([0,13,0,99,null,'relative-size'])],['close-up','low-poly-3d','relative-size'])
for (const {id,title,concepts,comparison} of groups) {
  assert(slug.test(id) && id !== 'all' && plain(title) && concepts.length, id)
  if (comparison) assert(plain(comparison) && concepts.every(x => panels.has(x.id)))
}
for (const {group,choices} of options) {
  const members = groups.find(g => g.id === group).concepts
  for (const id of Object.keys(choices)) assert(members.some(x => x.id === id && plain(x.phrase)))
}
for (const id of [...panels.keys(), ...studies.keys(), ...diagrams.keys()]) assert(byId.has(id), id)
for (const {id,name,related,attributes,sources,short,detail,note} of concepts) {
  assert.match(id,slug)
  assert([name,short,detail,note].every(plain),id)
  assert(related.length && new Set(related).size === related.length &&
    related.every(target => target !== id && byId.has(target)),id)
  assert.equal([panels,studies,diagrams].filter(map => map.has(id)).length,1,id)
  if (panels.has(id)) {
    const {sheet,panel} = panels.get(id)
    assert(panel < 4 && existsSync('public/images/'+sheet+'.png'))
    continue
  }
  assert(Object.keys(attributes).length && Object.entries(attributes).flat().every(plain),id)
  assert(sources.length,id)
  for (const {title,publisher,url,accessed} of sources) {
    assert(plain(title) && plain(publisher) && plain(url) && !/["\s]/.test(url),id)
    const link = new URL(url)
    assert(link.protocol === 'https:' && !link.username && !link.password,id)
    assert.equal(new Date(accessed).toISOString().slice(0,10),accessed,id)
  }
  if (studies.has(id)) assert(existsSync('public/images/'+id+'.png'))
  if (diagrams.has(id)) {
    const states = diagrams.get(id)
    assert.equal(states.length,2)
    for (const key of ['label','description','svg']) assert.notEqual(states[0][key],states[1][key],id)
    for (const state of states) assert(plain(state.label) && plain(state.description) && state.svg,id)
  }
}
console.log('Checked', concepts.length, 'concepts and their representations')

// Independently calculate WCAG contrast for the demo's opaque neutral grays.
const ratio = gray => {
  const v=gray/255
  const linear=v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4
  return 1.05/(linear+0.05)
}
for(const [index,gray,hex] of [[0,153,'#999999'],[1,51,'#333333']]) {
  const state=uiColor['text-contrast'][index]
  assert(state.svg.includes(`fill="${hex}"`))
  assert(state.svg.includes('fill="white"'))
  assert(state.description.includes(`${ratio(gray).toFixed(2)}:1`))
}
const [dots,labels]=uiColor['use-of-color']
for(const word of ['Ready','Failed']) {
  assert(!dots.svg.includes(`>${word}</text>`))
  assert(labels.svg.includes(`>${word}</text>`))
}
for(const color of ['#167653','#c53444']) {
  assert(dots.svg.includes(color) && labels.svg.includes(color))
}
