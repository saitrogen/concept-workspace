// Reads knowledge/, checks it and joins it into the library that the client loads.
// Run directly to write the generated files. The catalog check calls build() to find stale ones.
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, readdirSync, renameSync, writeFileSync, mkdirSync} from 'node:fs'
import {options, slot} from '../src/features/composer/options.js'
import {diagrams} from '../src/features/explorer/diagrams.js'
import {panels, studies, tools} from '../src/shared/presentation.js'
import {scenes, sceneFiles} from '../src/scenes/registry.js'

export const root = new URL('../../', import.meta.url)
export const libraryFile = new URL('app/src/generated/library.json', root)
export const vectorsFile = new URL('app/public/search/vectors.json', root)
const read = path => {
  try { return JSON.parse(readFileSync(new URL(path, root), 'utf8')) }
  catch (error) { throw new Error(`${path}: ${error.message}`) }
}
export const slug = value => typeof value === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)
export const web = value => typeof value === 'string' && /^https:\/\/[^\s"<>]+$/.test(value)
// Rejects impossible days, such as 2026-02-30.
const date = value => /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
// The client places this text in HTML, so markup and straight double quotes never pass. Outer spaces would hide a repeat.
export const plain = value => typeof value === 'string' && !!value && value === value.trim() && !/[<>"]/.test(value)
const plainMap = value => !!value && typeof value === 'object' && !Array.isArray(value) && Object.entries(value).length > 0 && Object.entries(value).flat().every(plain)
export const limits = {glance:60, evidence:120}
const limited = field => [value => plain(value) && value.length <= limits[field], `needs plain text of at most ${limits[field]} characters`]
// A {slot} in the words to copy. The person picks one of its choices.
const slots = /\{([a-z0-9-]+)\}/gi
// Evidence without a space names a research note, which must exist. Words with spaces are shown to people.
const notePath = value => !/\s/.test(value)
const object = value => !!value && typeof value === 'object' && !Array.isArray(value)
const stages = ['candidate', 'sourced', 'shown', 'reviewed', 'published']
export const linkTypes = ['confused-with', 'helps', 'related']
const largest = 12

// Every field that a file may hold. A name ending in ? is optional.
const text = [plain, 'needs plain text, with no spaces at the ends'], id = [slug, 'must use lowercase words joined by hyphens', 'the ID']
const many = [Array.isArray, 'must be a list'], address = [web, 'must start with https']
const shapes = {
  area:{id, title:text, lead:text, 'media?':text, categories:many, planned:many},
  category:{id, title:text, question:text, 'comparison?':text},
  planned:{title:text, question:text},
  source:{id, publisher:text, url:address},
  record:{id, name:text, aliases:many, meaning:text, everyday:many, uses:many, links:many, sources:many, stage:[() => true],
    'glance?':limited('glance'), 'words?':[object, 'needs text and choices'], 'evidence?':limited('evidence')},
  words:{text, 'choices?':[object, 'needs a list for each slot']},
  use:{area:[() => true], category:[() => true], place:[value => Number.isInteger(value) && value > 0, 'needs a whole number, its order in the category'],
    detail:text, note:text, 'attributes?':[plainMap, 'needs names with plain text'], 'phrase?':text},
  link:{type:[() => true], to:[() => true], 'why?':text},
  citation:{source:[() => true], cited:text, 'url?':[web, 'must start with https', 'a cited address'], accessed:[date, 'needs a date such as 2026-12-23']}
}

// Entries that are on the road (specs/015-road.md). One that is not published yet is a draft.
const contracts = () => {
  const folder = new URL('knowledge/contracts/', root)
  return new Set(existsSync(folder) ? readdirSync(folder).filter(name => name.endsWith('.json')).map(name => name.slice(0, -5)) : [])
}
export const slugged = title => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// The first concept of a planned category moves it into the categories.
export function promote(areas, {area:areaId, category}) {
  const area = areas.find(area => area.id === areaId)
  if (!area || area.categories.some(({id}) => id === category)) return false
  const at = area.planned.findIndex(({title}) => slugged(title) === category)
  if (at < 0) return false
  area.categories.push({id:category, ...area.planned.splice(at, 1)[0]})
  return true
}
// A file is complete or absent for other commands that run at the same time.
export function save(file, content) {
  const path = file instanceof URL ? file.pathname : file
  const part = `${decodeURIComponent(path)}.${process.pid}.tmp`
  writeFileSync(part, content)
  renameSync(part, decodeURIComponent(path))
}

// Drafts stay out, so that one unfinished entry never stops the others.
// publish names one entry to treat as published, which the check of a draft needs.
// held names unreviewed entries. They are left out, so that their faults are not those of another entry.
export function build({publish, held = new Set()} = {}) {
  const problems = [], warnings = []
  const expect = (ok, message) => { if (!ok) problems.push(message) }
  // Each group of checks relies on the one before it.
  const stop = () => { if (problems.length) throw new Error('Knowledge problems:\n' + problems.join('\n')) }
  const check = (value, shape, at) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return expect(false, `${at} must be an object`)
    const fields = new Map(Object.entries(shapes[shape]).map(([name, rule]) => [name.replace('?', ''), {rule, optional:name.endsWith('?')}]))
    for (const name of Object.keys(value)) expect(fields.has(name), `${at} has an unknown field ${name}`)
    for (const [name, {rule:[valid, message, label = name], optional}] of fields) {
      if (!(optional && value[name] === undefined)) expect(valid(value[name]), `${at} ${label} ${message}`)
    }
  }
  const unique = (values, message) => {
    for (const value of new Set(values.filter((value, i) => values.indexOf(value) !== i))) expect(false, message(value))
  }
  const table = (path, shape, at) => {
    const rows = read(path)
    if (!Array.isArray(rows)) throw new Error(`${path}: must be a list`)
    rows.forEach((row, i) => check(row, shape, `${path}: ${at} ${row?.id || i + 1}:`))
    return rows
  }

  const areas = table('knowledge/areas.json', 'area', 'Area')
  const sourceList = table('knowledge/sources.json', 'source', 'Source')
  const onRoad = contracts()
  const drafts = new Set([...onRoad].filter(id => id !== publish && !existsSync(new URL(`knowledge/concepts/${id}.json`, root))))
  const draftSources = []
  const records = readdirSync(new URL('knowledge/concepts/', root)).filter(name => name.endsWith('.json')).flatMap(name => {
    const id = name.slice(0, -5), path = 'knowledge/concepts/' + name, at = name + ':'
    let record
    try { record = read(path) }
    catch (error) {
      // A draft may be half written. A published record must always be readable.
      if (!onRoad.has(id) || id === publish || (!held.has(id) && /"stage"\s*:\s*"published"/.test(readFileSync(new URL(path, root), 'utf8')))) throw error
    }
    if (onRoad.has(id) && id !== publish && (held.has(id) || record?.stage !== 'published')) {
      drafts.add(id)
      if (Array.isArray(record?.sources)) draftSources.push(...record.sources.map(citation => citation?.source))
      return []
    }
    if (id === publish && object(record)) record = {...record, stage:'published'}
    check(record, 'record', at)
    expect(record?.id + '.json' === name, `${at} the file name must match the ID`)
    return [{name, record}]
  })
  stop()
  for (const area of areas) {
    const at = `knowledge/areas.json: Area ${area.id}:`
    area.categories.forEach((category, i) => check(category, 'category', `${at} Category ${category?.id || i + 1}:`))
    area.planned.forEach((category, i) => check(category, 'planned', `${at} planned category ${i + 1}:`))
    expect(area.id !== 'saved', `${at} this ID is the address of the saved page`)
  }
  for (const {name, record} of records) {
    const at = name + ':'
    record.uses.forEach(use => check(use, 'use', at))
    record.links.forEach((link, i) => check(link, 'link', `${at} link ${i + 1}:`))
    record.sources.forEach(citation => check(citation, 'citation', at))
    expect(record.everyday.length >= 2 && record.everyday.length <= 5, `${at} everyday needs two to five phrases`)
    expect([...record.everyday, ...record.aliases].every(plain), `${at} phrases and aliases need plain text, with no spaces at the ends`)
  }
  for (const {name, record} of records) if (record.words) {
    const at = name + ': words', {text, choices = {}} = record.words
    check(record.words, 'words', at)
    if (!plain(text) || !object(choices)) continue
    const used = [...new Set([...text.matchAll(slots)].map(([, slot]) => slot))]
    expect(!/[{}]/.test(text.replace(slots, '')), `${at}: a slot is a name of letters, digits and hyphens in braces`)
    for (const slot of used) {
      const list = Object.hasOwn(choices, slot) ? choices[slot] : undefined
      const good = Array.isArray(list) && list.length >= 2 && list.length <= 5 && list.every(plain) && new Set(list).size === list.length
      expect(good, `${at}: {${slot}} needs 2 to 5 different choices in plain text`)
      if (good && !/^\[.+\]$/.test(list.at(-1))) warnings.push(`${record.id}: the last choice for {${slot}} is meant to be in [brackets]`)
    }
    for (const slot of Object.keys(choices)) expect(used.includes(slot), `${at}: choices for ${slot} have no {${slot}} in the text`)
  }
  stop()

  if (publish && onRoad.has(publish)) promote(areas, read(`knowledge/contracts/${publish}.json`))

  unique(areas.map(area => area.id), id => `knowledge/areas.json: Area ${id}: the ID must be unique`)
  unique(areas.flatMap(area => area.categories.map(category => category.id)), id => `knowledge/areas.json: Category ${id}: the ID must be a unique one in all areas`)
  unique(sourceList.map(source => source.id), id => `knowledge/sources.json: Source ${id}: the ID must be unique`)
  unique(sourceList.map(source => source.url), url => `knowledge/sources.json: two sources have the address ${url}`)
  unique(records.map(({record}) => record.meaning.toLowerCase()), meaning => `knowledge/concepts: two concepts have the same meaning: ${meaning}. Keep one file and add a use`)
  const sources = new Map(sourceList.map(source => [source.id, source]))
  const ids = new Set(records.map(({record}) => record.id))
  const published = new Set(records.filter(({record}) => record.stage === 'published').map(({record}) => record.id))
  const places = new Map(areas.flatMap(area => area.categories.map(category => [area.id + '/' + category.id, []])))
  for (const area of areas) unique([...area.categories, ...area.planned].map(({title}) => title.toLowerCase()), title => `knowledge/areas.json: Area ${area.id}: two categories are named ${title}`)
  // The client names these areas, categories and concepts in its code.
  for (const id of tools.keys()) expect(areas.some(area => area.id === id), `knowledge/areas.json: Area ${id} is missing. Composer and the 3D studio belong to it, so its ID must stay`)
  for (const {group} of options) expect(areas.some(area => area.categories.some(category => category.id === group)), `knowledge/areas.json: Category ${group} is missing. Composer needs it, so its ID must stay`)
  for (const id of new Set([...panels.keys(), ...studies.keys(), ...diagrams.keys()])) expect(ids.has(id), `${id}: the client has a picture for this concept, so its ID must stay`)
  for (const id of new Set([...slot.keys(), ...studies.keys()])) expect(published.has(id), `${id}: Composer or the 3D studio needs this concept, so its stage must stay published`)

  for (const {record} of records) {
    const at = record.id
    expect(stages.includes(record.stage), `${at}: unknown stage ${record.stage}`)
    for (const {type, to, why} of record.links) {
      expect(linkTypes.includes(type), `${at}: unknown link type ${type}`)
      expect(to !== at && (ids.has(to) || drafts.has(to)), `${at}: link to missing concept ${to}`)
      expect(type === 'related' || why, `${at}: a ${type} link needs a reason in why`)
      expect(!published.has(at) || !ids.has(to) || published.has(to), `${at}: links to unpublished concept ${to}`)
    }
    unique(record.links.map(link => link.to), to => `${at}: two links to ${to}`)
    for (const {source} of record.sources) expect(sources.has(source), `${at}: unknown source ${source}`)
    const [note, part] = record.evidence && notePath(record.evidence) ? record.evidence.split('#') : []
    if (note) {
      const file = new URL(note, root)
      const headings = note.endsWith('.md') && existsSync(file) &&
        [...readFileSync(file, 'utf8').matchAll(/^#+ (.+)$/gm)].map(([, title]) => title.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-'))
      expect(headings && (!part || headings.includes(part)), `${at}: evidence note ${record.evidence} does not exist`)
    }
    expect(record.stage === 'candidate' || record.sources.length || note, `${at}: needs a source or an evidence note`)
    expect(!published.has(at) || record.uses.length, `${at}: a published concept needs a use`)
    unique(record.uses.map(use => use.area), area => `${at}: two uses in ${area}`)
    for (const use of record.uses) {
      const place = [use.area, use.category].every(value => typeof value === 'string') ? places.get(use.area + '/' + use.category) : undefined
      expect(place, `${at}: unknown category ${use.area}/${use.category}`)
      if (published.has(at)) place?.push({record, use})
    }
  }
  const cited = new Set([...records.flatMap(({record}) => record.sources.map(({source}) => source)), ...draftSources])
  // A new source may not be cited yet, so this never stops a build. The audit of the road fails for it.
  for (const id of sources.keys()) if (!cited.has(id)) warnings.push(`Unused source ${id}`)
  const shownLinks = record => record.links.filter(link => !drafts.has(link.to))

  // A category whose only entries are held is left out too.
  const waiting = new Set([...held].map(id => { try { return read(`knowledge/contracts/${id}.json`).category } catch {} }))
  const library = areas.map(({categories, ...area}) => ({...area, groups:categories.flatMap(category => {
    const members = places.get(area.id + '/' + category.id).sort((a, b) => a.use.place - b.use.place)
    if (!members.length && waiting.has(category.id)) return []
    expect(members.length, `${area.id}/${category.id}: no published concept. List it as planned`)
    expect(new Set(members.map(({use}) => use.place)).size === members.length, `${area.id}/${category.id}: repeated place`)
    if (members.length > largest) warnings.push(`${area.id}/${category.id} has ${members.length} concepts. Split it into narrower questions`)
    return {...category, concepts:members.map(({record, use}) => ({
      id:record.id, name:record.name, aliases:record.aliases, short:record.meaning, everyday:record.everyday,
      ...(record.glance && {glance:record.glance}),
      ...(record.words && {words:{text:record.words.text, ...(record.words.choices && {choices:record.words.choices})}}),
      ...(record.evidence && !notePath(record.evidence) && {evidence:record.evidence}),
      detail:use.detail, note:use.note, related:shownLinks(record).filter(link => link.type === 'related').map(link => link.to),
      ...(shownLinks(record).some(link => link.type !== 'related') && {links:shownLinks(record).filter(link => link.type !== 'related')}),
      ...(use.attributes && {attributes:use.attributes}), ...(use.phrase && {phrase:use.phrase}),
      ...(record.sources.length && {sources:record.sources.map(({source, cited, url, accessed}) =>
        ({title:cited, publisher:sources.get(source)?.publisher, url:url || sources.get(source)?.url, accessed}))})
    }))}
  })}))
  // Composer reads the first use of a concept, in the order of the areas.
  const shown = library.flatMap(area => area.groups).flatMap(group => group.concepts)
  for (const id of slot.keys()) {
    const first = shown.find(concept => concept.id === id)
    expect(!first || first.phrase, `${id}: Composer needs a phrase in the first use of this concept`)
  }
  for (const {id, groups} of library) {
    const names = groups.flatMap(group => group.concepts.map(({name}) => name.toLowerCase()))
    unique(names, name => `knowledge/concepts, ${id}: two concepts are named ${name}`)
  }
  stop()
  return {library, warnings, text:JSON.stringify(library, null, 1) + '\n'}
}

// Checks the moving picture of each published concept against the contract in specs/014-moving-entries.md.
export async function checkScenes(library) {
  const problems = [], warnings = []
  const published = new Set(library.flatMap(area => area.groups).flatMap(group => group.concepts).map(({id}) => id))
  const names = sceneFiles.map(path => path.split('/').pop())
  for (const name of new Set(names.filter((name, i) => names.indexOf(name) !== i)))
    problems.push(`app/src/scenes: two files are named ${name}. A concept has one scene`)
  for (const [id, load] of scenes) {
    const at = `app/src/scenes/${sceneFiles.find(path => path.endsWith('/' + id + '.js'))}:`
    if (!published.has(id)) { warnings.push(`${at} no published concept has this ID, so it is not used`); continue }
    const expect = (ok, message) => { if (!ok) problems.push(`${at} ${message}`); return ok }
    try {
      const {end, draw, frames, label} = (await load()).default
      if (!expect(end > 0 && end <= 6000, 'end needs a length in ms, 6000 at most') || !expect(typeof draw === 'function', 'draw must be a function')) continue
      expect(plain(label), 'label needs one sentence of plain text')
      const framed = Array.isArray(frames) && frames.length === 4 && frames.every(frame => Array.isArray(frame) && frame.length === 2 &&
        frame[0] >= 0 && frame[0] <= end && plain(frame[1]) && frame[1].split(/\s+/).length <= 4)
      expect(framed, 'frames needs four [ms, caption] pairs, each within end and with at most four words')
      // The resting picture, sixty moments and the frames.
      for (const t of [null, ...Array.from({length:61}, (_, i) => end * i / 60), ...(framed ? frames.map(([t]) => t) : [])]) {
        const svg = draw(t)
        const fault = typeof svg !== 'string' || !svg ? 'nothing' : svg.match(/NaN|undefined|Infinity|\sid=|<script|<foreignObject|\son\w+=/)?.[0]
        if (!expect(!fault && draw(t) === svg, `draw(${t === null ? 'null' : Math.round(t)}) ${fault ? 'holds ' + fault.trim() : 'changes between two calls'}`)) break
      }
    } catch (error) {
      problems.push(`${at} ${error.message}`)
    }
  }
  if (problems.length) throw new Error('Scene problems:\n' + problems.join('\n'))
  return warnings
}

// Each concept is found through several short texts. The closest one counts. A shared concept adds the text of each use.
export function searchTexts(library) {
  const texts = new Map()
  for (const {id, name, aliases, everyday, short, glance, detail} of library.flatMap(area => area.groups).flatMap(group => group.concepts)) {
    if (!texts.has(id)) texts.set(id, [name, ...aliases, ...everyday, short, ...glance ? [glance] : []])
    texts.get(id).push(`${name}. ${short} ${detail}`)
  }
  return new Map([...texts].sort(([a], [b]) => a < b ? -1 : 1))
}
export const fingerprint = texts => createHash('sha256').update(JSON.stringify(texts)).digest('hex').slice(0, 16)

// The search vectors of a library. Only new or changed concepts need the model.
export async function vectorsOf(library, known = existsSync(vectorsFile) ? JSON.parse(readFileSync(vectorsFile, 'utf8')).concepts || {} : {}) {
  const {embedder} = await import('./model.js')
  const concepts = {}
  let embed, changed = 0
  for (const [id, texts] of searchTexts(library)) {
    const mark = fingerprint(texts)
    if (known[id]?.fingerprint === mark) { concepts[id] = known[id]; continue }
    embed ??= await embedder()
    const rows = []
    for (const text of texts) rows.push(...Array.from(await embed(text), value => Math.round(value * 127)))
    concepts[id] = {fingerprint:mark, data:Buffer.from(Int8Array.from(rows).buffer).toString('base64')}
    changed++
  }
  return {concepts, changed}
}

if (import.meta.main) {
  const {library, warnings, text} = build()
  for (const warning of [...warnings, ...await checkScenes(library)]) console.warn('Warning:', warning)
  const {concepts, changed} = await vectorsOf(library)
  // Write only when every step has worked, so a bad record never reaches the client.
  for (const file of [libraryFile, vectorsFile]) mkdirSync(new URL('./', file), {recursive:true})
  save(libraryFile, text)
  // One line for each concept keeps changes small in Git.
  save(vectorsFile, '{"size":384,"concepts":{\n' +
    Object.entries(concepts).map(([id, entry]) => JSON.stringify(id) + ':' + JSON.stringify(entry)).join(',\n') + '\n}}\n')
  console.log(`Library ready with ${Object.keys(concepts).length} concepts. Search updated for ${changed}`)
}
