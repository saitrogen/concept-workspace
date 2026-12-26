// The entries that must be there: the earlier ones and every published contract.
// Read from the records, never from the generated library, so that a lost or moved entry shows.
import assert from 'node:assert/strict'
import {existsSync, readFileSync, readdirSync} from 'node:fs'

const root = new URL('../../', import.meta.url)
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'))
const there = path => existsSync(new URL(path, root))

export const originalAreas = ['motion','film','behavior','image-composition','ui-ux','game-development','software-engineering','business','reasoning']
export const areaRecords = read('knowledge/areas.json')
export const legacy = read('app/tests/legacy-entries.json')
const contracts = !there('knowledge/contracts/') ? [] : readdirSync(new URL('knowledge/contracts/', root))
  .filter(name => name.endsWith('.json')).map(name => read('knowledge/contracts/' + name))
const stage = id => there(`knowledge/concepts/${id}.json`) ? read(`knowledge/concepts/${id}.json`).stage : undefined
const added = contracts.filter(({id}) => !Object.hasOwn(legacy, id))
export const published = added.filter(({id}) => stage(id) === 'published')
export const unfinished = new Set(added.filter(({id}) => stage(id) !== 'published').map(({id}) => id))
export const expected = new Map([...Object.entries(legacy), ...published.map(({id, area}) => [id, area])])
export const idsIn = area => [...expected].filter(([, of]) => of === area).map(([id]) => id)
// The contract names a category by its ID, or a planned one by its slugged title.
export const addedTo = category => published.filter(contract => contract.category === category).map(({id}) => id)

export function checkExpected(domains) {
  const found = new Map(domains.flatMap(area => area.groups.flatMap(group => group.concepts.map(x => [x.id, {area:area.id, category:group.id}]))))
  const faults = []
  for (const [id, area] of expected) {
    if (!found.has(id)) faults.push(id + ' is gone')
    else if (found.get(id).area !== area) faults.push(`${id} moved from ${area} to ${found.get(id).area}`)
  }
  for (const id of found.keys()) if (!expected.has(id)) faults.push(id + ' is published without a contract and is not in legacy-entries.json')
  for (const {id, category, area} of published) {
    if (found.has(id) && found.get(id).category !== category) faults.push(`${id}: the contract says category ${category}, the library ${found.get(id).category}`)
    for (const path of [`app/src/scenes/${area}/${id}.js`, `knowledge/checks/${id}.json`, `knowledge/verdicts/${id}.json`])
      if (!there(path)) faults.push(`${id} is published without ${path}`)
    if (there(`knowledge/verdicts/${id}.json`) && read(`knowledge/verdicts/${id}.json`).review?.verdict !== 'pass')
      faults.push(id + ' is published without a passed review')
  }
  // A verdict is written for a record, so this entry has lost its record.
  for (const {id} of added) if (stage(id) === undefined && there(`knowledge/verdicts/${id}.json`)) faults.push(id + ' has a verdict and no record')
  assert.deepEqual(faults, [], 'Expected entries')
}
