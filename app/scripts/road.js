// The road for adding one entry (specs/015-road.md). Usage, in app/: npm run road -- <command>
// next | start <id> | source <source-id> <publisher> <url> | source --remove <source-id> | brief <role> <id...>
// check <id> | look <id> | record <packet> [file] | publish <id> | scope <role> <base>
// No list of states is kept. Every step comes from the files.
import {createHash, randomBytes} from 'node:crypto'
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs'
import {execFile, execFileSync, spawnSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
import {build, checkScenes, fingerprint, libraryFile, limits, plain, promote, root, save, searchTexts, slug, slugged, vectorsFile, vectorsOf, web} from './knowledge.js'
import {copyText} from '../src/features/explorer/words.js'

const top = fileURLToPath(root), app = join(top, 'app'), script = fileURLToPath(import.meta.url)
const steps = ['start', 'build', 'test', 'newcomer', 'worker', 'review', 'publish', 'done']
const roles = ['builder', 'tester', 'newcomer', 'worker', 'reviewer']
class Refusal extends Error {}
const fail = message => { throw new Refusal(message) }

const at = path => join(top, path)
const text = path => readFileSync(at(path), 'utf8')
const json = path => {
  try { return JSON.parse(text(path)) }
  catch (error) { fail(`${path}: ${error.code === 'ENOENT' ? 'the file is missing. Write it' : error.message + '. Make it valid JSON'}`) }
}
const write = (path, data) => {
  mkdirSync(join(at(path), '..'), {recursive:true})
  save(at(path), typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n')
}
const files = (id, area) => ({
  contract:`knowledge/contracts/${id}.json`, record:`knowledge/concepts/${id}.json`, scene:`app/src/scenes/${area}/${id}.js`,
  checks:`knowledge/checks/${id}.json`, verdict:`knowledge/verdicts/${id}.json`
})
const records = () => readdirSync(at('knowledge/concepts')).filter(name => name.endsWith('.json')).flatMap(name => {
  try { return [JSON.parse(text('knowledge/concepts/' + name))] } catch { return [] }
})
const contractIds = () => existsSync(at('knowledge/contracts'))
  ? readdirSync(at('knowledge/contracts')).filter(name => name.endsWith('.json')).map(name => name.slice(0, -5)).sort() : []
// Lower case words between spaces, so that a whole word or phrase can be looked for.
const flat = value => ' ' + String(value).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' '
// Also finds a term of several words that is written as one.
const holds = (value, term) => [flat(term).trimEnd(), ' ' + flat(term).replaceAll(' ', '')]
  .some(word => ['', 's', 'es'].some(end => flat(value).includes(word + end + ' ')))

// --- Contract and checks ---

const object = value => !!value && typeof value === 'object' && !Array.isArray(value)
const listOf = (valid, least = 0, most = Infinity) => value => Array.isArray(value) && value.length >= least && value.length <= most && value.every(valid)
function shape(value, fields, path, problems, prefix = '') {
  if (!object(value)) return problems.push(`${path}: ${prefix || 'the file'} must be an object`)
  for (const name of Object.keys(value)) if (!(name in fields)) problems.push(`${path}: remove the unknown field ${prefix}${name}`)
  for (const [name, [valid, need]] of Object.entries(fields)) if (!valid(value[name])) problems.push(`${path}: ${prefix}${name} ${need}`)
}
const one = [plain, 'needs plain text: no < > or straight double quote, no spaces at the ends']
const contractFields = {
  id:[slug, 'needs lowercase words joined by hyphens'], name:one, area:one, category:[slug, 'needs the ID of a category'],
  place:[value => Number.isInteger(value) && value > 0, 'needs a whole number above 0'],
  meaning:one, shows:one, moves:one, fixed:one, facts:[listOf(plain), 'needs a list of plain texts, or an empty list'],
  confusedWith:[listOf(slug), 'needs a list of concept IDs, or an empty list'], worker:one,
  sources:[listOf(web, 1), 'needs a list with at least one https address']
}

function loadContract(id) {
  const path = `knowledge/contracts/${id}.json`
  if (!slug(id)) fail(`${path}: "${id}" is not an ID. Use lowercase words joined by hyphens`)
  const contract = json(path), problems = []
  shape(contract, contractFields, path, problems)
  if (!problems.length) {
    const say = message => problems.push(`${path}: ${message}`)
    if (contract.id !== id) say(`id must be ${id}, the file name`)
    const area = json('knowledge/areas.json').find(area => area.id === contract.area)
    if (!area) say(`area ${contract.area} is not in knowledge/areas.json. Use an area from that file`)
    else if (!area.categories.some(category => category.id === contract.category) && !area.planned.some(entry => slugged(entry.title) === contract.category))
      say(`category ${contract.category} is not in ${area.id}. Use a category ID, or add it to "planned" in knowledge/areas.json`)
    const others = records().filter(record => record.id !== id)
    // A published concept can be named as it is. An unfinished entry must name this one in its contract too.
    for (const other of contract.confusedWith) {
      const concept = others.find(record => record.id === other), theirs = `knowledge/contracts/${other}.json`
      if (other === id) say('confusedWith names this entry itself. Remove it')
      else if (concept?.stage === 'published') continue
      else if (existsSync(at(theirs))) {
        if (![json(theirs)?.confusedWith].flat().includes(id))
          say(`confusedWith names ${other}, which is not published. Add ${id} to confusedWith in ${theirs} too, or remove ${other} here`)
      } else if (!concept) say(`confusedWith names ${other}, which has no record in knowledge/concepts/ and no contract in knowledge/contracts/`)
    }
    // An unreadable contract has its own line in next.
    for (const other of contractIds()) {
      if (other === id) continue
      const path = `knowledge/contracts/${other}.json`
      let theirs
      try { theirs = JSON.parse(text(path)) } catch { continue }
      if (flat(theirs?.name) === flat(contract.name)) say(`name is also in ${path}. Give one of the two another name`)
      if (theirs?.area === contract.area && theirs.category === contract.category && theirs.place === contract.place)
        say(`place ${contract.place} is also in ${path}. Give one of the two a free place`)
    }
    for (const record of others) {
      if (record.stage !== 'published' || held.has(record.id)) continue
      if (flat(record.meaning) === flat(contract.meaning)) say(`meaning repeats knowledge/concepts/${record.id}.json. Say what makes this one different`)
      if ([record.name, ...record.aliases || []].some(name => flat(name) === flat(contract.name))) say(`name is already used by ${record.id}. Choose another`)
      for (const use of record.uses || []) if (use.area === contract.area && use.category === contract.category && use.place === contract.place)
        say(`place ${contract.place} is taken by ${record.id}. Choose a free place`)
    }
  }
  if (problems.length) fail(problems.join('\n'))
  return contract
}

function checkProblems(contract) {
  const {checks:path, record:recordPath} = files(contract.id, contract.area), problems = []
  if (!existsSync(at(path))) return [`${path}: the file is missing. Write it`]
  let checks
  // A parse error quotes the file, and the builder must not see it.
  try { checks = JSON.parse(text(path)) } catch { return [`${path}: it is not valid JSON. Make it valid JSON`] }
  const items = (least, most) => [listOf(plain, least, most), `needs ${least} to ${most} plain texts`]
  const part = [object, 'needs must and mustNot']
  shape(checks, {id:[value => value === contract.id, `must be ${contract.id}`], finds:items(3, 6), newcomer:part, worker:part}, path, problems)
  if (problems.length) return problems
  for (const name of ['newcomer', 'worker'])
    shape(checks[name], {must:items(1, 5), mustNot:[listOf(plain), 'needs a list of plain texts, or an empty list']}, path, problems, name + '.')
  let record = {}
  try { record = JSON.parse(text(recordPath)) } catch {}
  const names = [contract.name, contract.id.replaceAll('-', ' ')]
  checks.finds.forEach((find, i) => {
    if (names.some(name => holds(find, name))) problems.push(`${path}: finds[${i}] holds the name. Describe it as a visitor who does not know it`)
    // The tester must not learn the record's words from the message.
    else if ((record.aliases || []).some(name => holds(find, name)) || (record.everyday || []).some(phrase => flat(phrase).trim() && flat(find).includes(flat(phrase))))
      problems.push(`${path}: finds[${i}] is too close to the words of the entry. Describe it in other words`)
  })
  if (new Set(checks.finds.map(flat)).size !== checks.finds.length) problems.push(`${path}: finds repeats a description. Write different ones`)
  return problems
}

// --- The check of one entry ---

// The client code reads the library from a file. This gives it the library in memory instead.
async function searchOver(library) {
  registerHooks({load:(url, context, next) => url.endsWith('/src/generated/library.json')
    ? {format:'json', source:JSON.stringify(library), shortCircuit:true} : next(url, context)})
  const [{search}, {matcher}] = await Promise.all([import('../src/shared/search.js'), import('../src/shared/meaning.js')])
  return {search, matcher}
}

// Says which file a message of the knowledge build is about.
function located(line, contract) {
  if (/^(knowledge|app)\//.test(line)) return line
  if (line.includes('repeated place')) return `knowledge/contracts/${contract.id}.json: ${line}. Choose a free place`
  const id = line.match(/^([a-z0-9-]+)(?:\.json)?:/)?.[1]
  if (id) return `knowledge/concepts/${id}.json: ${line.slice(line.indexOf(':') + 2)}. Fix this file`
  return `knowledge/areas.json: ${line}`
}
const lines = error => error.message.split('\n').filter(line => !/^(Knowledge|Scene) problems:$/.test(line))

function libraryWith(contract) {
  try { return build({publish:contract.id, held}) }
  catch (error) { fail(lines(error).map(line => located(line, contract)).join('\n')) }
}
const entryIn = (library, id) => library.flatMap(area => area.groups).flatMap(group => group.concepts).find(concept => concept.id === id)
const sceneOf = async path => (await import(new URL(path, root))).default
// The resting picture, 61 moments from start to end and the frames.
const drawings = scene => [null, ...Array.from({length:61}, (_, i) => scene.end * i / 60), ...scene.frames.map(([t]) => t)].map(t => scene.draw(t))

// Everything that must hold without the checks file.
async function entryProblems(contract, library, warnings, search) {
  const {id} = contract, {record:recordPath, scene:scenePath} = files(id, contract.area)
  const record = json(recordPath), problems = []
  const say = (ok, path, message) => { if (!ok) problems.push(`${path}: ${message}`) }
  const inRecord = (ok, message) => say(ok, recordPath, message)
  const entry = entryIn(library, id)
  for (const warning of warnings) if (warning.startsWith(id + ':')) inRecord(false, warning.slice(id.length + 2))
  try { await checkScenes([{groups:[{concepts:[entry]}]}]) }
  catch (error) { problems.push(...lines(error)) }

  for (const field of ['name', 'meaning']) inRecord(record[field] === contract[field], `${field} must equal the contract: ${contract[field]}`)
  const use = record.uses.find(use => use.area === contract.area)
  inRecord(use && use.category === contract.category && use.place === contract.place,
    `uses needs area ${contract.area}, category ${contract.category}, place ${contract.place}, as in the contract`)
  for (const fact of contract.facts)
    inRecord(record.words?.text.toLowerCase().includes(fact.toLowerCase()), `words.text must hold the fact "${fact}" exactly`)
  for (const other of contract.confusedWith) {
    const linked = (from, to) => from?.links?.some(link => link.type === 'confused-with' && link.to === to && link.why)
    inRecord(linked(record, other), `add a confused-with link to ${other} with a reason in why`)
    const theirs = records().find(item => item.id === other)
    if (theirs?.stage === 'published' && !held.has(other)) say(linked(theirs, id), `knowledge/concepts/${other}.json`, `add a confused-with link back to ${id} with a reason in why`)
  }
  inRecord(record.words, 'words is missing. Add the words to copy')
  inRecord(record.glance || contract.area === 'image-composition', `glance is missing. Add one line of at most ${limits.glance} characters`)
  inRecord(record.evidence || contract.area !== 'behavior', 'evidence is missing. A behavior entry says how solid it is')
  inRecord(record.sources.length, 'sources is empty. Cite at least one source from knowledge/sources.json')
  inRecord(!record.links.some(link => link.type === 'related'), 'do not add related links. Use confused-with or helps with a reason')

  const concepts = library.flatMap(area => area.groups).flatMap(group => group.concepts)
  const names = [record.name, ...record.aliases]
  for (const other of concepts) if (other.id !== id) for (const name of names)
    inRecord(![other.name, ...other.aliases].some(term => flat(term) === flat(name)), `the name "${name}" is already used by ${other.id}. Remove or change it`)
  for (const phrase of record.everyday) for (const name of names)
    inRecord(!holds(phrase, name), `the everyday phrase "${phrase}" holds "${name}". Say it without the name`)

  // Every phrase must still lead to its own concept, the new ones and the older ones.
  for (const concept of concepts) for (const query of concept.id === id ? [concept.name, ...concept.everyday] : concept.everyday) {
    const result = search(query), first = result.concepts[0]?.id
    if (result.exact && first === concept.id) continue
    if (concept.id === id) inRecord(false, `a search for "${query}" finds ${first || 'nothing'} first. Use words that only this idea has`)
    else inRecord(false, `"${query}" no longer finds ${concept.id} first. Change the name, aliases or everyday phrases here`)
  }

  const source = text(scenePath)
  for (const [, from] of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g))
    say(from === '../kit.js' || /^\.\/_[\w-]+\.js$/.test(from), scenePath, `remove the import of ${from}. Import only ../kit.js and ./_ helpers`)
  if (!problems.some(problem => problem.startsWith(scenePath))) {
    const scene = await sceneOf(scenePath)
    const drawn = drawings(scene)
    say(drawn.every(svg => svg.length <= 60000), scenePath, 'one drawing is over 60 KB. Draw fewer shapes')
    // Tags may split a name inside a word or between two words, so both readings count.
    const shown = [...new Set(drawn.flatMap(svg => [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)]
      .flatMap(([, inner]) => ['', ' '].map(gap => inner.replace(/<[^>]*>/g, gap)))))].join(' | ')
    const captions = scene.frames.map(([, caption]) => caption).join(' | ')
    for (const name of names) {
      say(!holds(shown, name), scenePath, `the picture writes "${name}". A newcomer must get the idea without the name`)
      say(!holds(captions, name), scenePath, `a frame caption writes "${name}". Say what happens without the name`)
      inRecord(!holds(record.glance || '', name), `glance holds "${name}". Say the idea without the name`)
    }
  }
  return [...new Set(problems)]
}

async function findProblems(contract, library, {search, matcher}) {
  const {finds} = json(files(contract.id, contract.area).checks)
  const {concepts} = await vectorsOf(library)
  const {embedder} = await import('./model.js')
  // The texts of the library already have vectors, so only new descriptions need the model.
  const size = 384, saved = new Map(), embed = await embedder()
  for (const [id, texts] of searchTexts(library)) {
    const bytes = new Int8Array(Buffer.from(concepts[id].data, 'base64'))
    texts.forEach((text, i) => saved.set(text, Float32Array.from(bytes.subarray(i * size, (i + 1) * size), value => value / 127)))
  }
  const match = matcher({size, concepts}, async text => saved.get(text) || embed(text))
  // Names and everyday phrases of every concept must stay exact matches, as the catalog check asks.
  const lost = []
  for (const concept of library.flatMap(area => area.groups).flatMap(group => group.concepts)) for (const query of [concept.name, ...concept.everyday]) {
    const result = await match(query, search(query))
    if (result.exact && result.concepts[0]?.id === concept.id) continue
    lost.push(`knowledge/concepts/${contract.id}.json: with this entry, "${query}" is no longer a sure match for ${concept.id}. Change the name, aliases, everyday or glance here`)
  }
  if (lost.length) return [...new Set(lost)]
  const missed = []
  for (const find of finds) {
    const first = (await match(find, search(find))).concepts[0]?.id
    if (first !== contract.id) missed.push(first || 'nothing')
  }
  const need = Math.ceil(finds.length * 2 / 3)
  return finds.length - missed.length >= need ? [] : [
    `knowledge/concepts/${contract.id}.json: search finds this entry for ${finds.length - missed.length} of ${finds.length} descriptions and needs ${need}. ` +
    `${missed.length} failed, and these came first: ${[...new Set(missed)].join(', ')}. Add the plain words that people use to everyday or glance. The descriptions stay hidden`]
}

// Runs in its own process: the client code can read only one library in each.
// stage says where a problem lies: the entry (build), the checks file (test) or search (finds).
async function examine(id) {
  const contract = loadContract(id)
  const {record, scene} = files(id, contract.area)
  const missing = [record, scene].filter(path => !existsSync(at(path)))
  if (missing.length) return {stage:'start', problems:missing.map(path => `${path}: the file is missing. Run npm run road -- start ${id}`)}
  let library, warnings, search
  try {
    ({library, warnings} = libraryWith(contract))
    search = await searchOver(library)
    const problems = await entryProblems(contract, library, warnings, search.search)
    if (problems.length) return {stage:'build', problems}
  } catch (error) {
    if (error instanceof Refusal) return {stage:'build', problems:error.message.split('\n')}
    return {stage:'build', problems:[`${existsSync(at(scene)) ? scene + ' or ' : ''}${record}: ${error.message}. Fix this file`]}
  }
  const wrong = checkProblems(contract)
  if (wrong.length) return {stage:'test', problems:wrong}
  const unfound = await findProblems(contract, library, search)
  return unfound.length ? {stage:'finds', problems:unfound} : {stage:'ok', problems:[]}
}

// --- Verdicts and steps ---

// What the scene draws, so that a changed helper counts only when a picture changes.
async function drawn(path) {
  const rounded = svg => svg.replace(/<[^>]*>/g, tag => tag.replace(/-?\d*\.\d+(e-?\d+)?|-?\d+e-\d+/g, value => Math.round(value * 10) / 10))
  try {
    const scene = await sceneOf(path)
    return JSON.stringify([drawings(scene).map(rounded), scene.frames, scene.label])
  } catch (error) { return 'broken: ' + error.message }
}
async function fingerprintOf(id, area) {
  const paths = files(id, area), hash = createHash('sha256')
  const bytes = path => existsSync(at(path)) ? text(path) : ''
  const named = path => { try { return [JSON.parse(bytes(path)).confusedWith].flat() } catch { return [] } }
  // Left out: the stage, which publishing changes, and the link back that a later entry's contract asks for.
  let record = bytes(paths.record)
  try {
    const {stage, links, ...rest} = JSON.parse(record), mine = named(paths.contract)
    const linkBack = ({type, to}) => type === 'confused-with' && !mine.includes(to) && named(`knowledge/contracts/${to}.json`).includes(id)
    record = JSON.stringify({...rest, links:links.filter(link => !linkBack(link))})
  } catch {}
  for (const part of [bytes(paths.contract), record, await drawn(paths.scene), bytes(paths.checks)]) hash.update(part + '\0')
  return hash.digest('hex').slice(0, 16)
}
// The verdicts that still count, or none.
async function verdictOf(id, area) {
  let verdict
  try { verdict = JSON.parse(text(files(id, area).verdict)) } catch { return undefined }
  return verdict?.fingerprint === await fingerprintOf(id, area) ? verdict : undefined
}
const passed = verdict => !!(verdict?.newcomer && verdict.worker && verdict.review?.verdict === 'pass')

// Entries with a contract that are published without a passed review of their present files.
// publish refuses while there is one. Every other check leaves them out, as if they were not published.
let held = new Set()
async function holdUnreviewed() {
  const found = new Set()
  for (const id of contractIds()) {
    const {contract, record} = files(id)
    if (!existsSync(at(record))) continue
    let published, area
    // A broken record still says its stage.
    try { published = JSON.parse(text(record))?.stage === 'published' } catch { published = /"stage"\s*:\s*"published"/.test(text(record)) }
    try { area = JSON.parse(text(contract)).area } catch {}
    if (published && !passed(await verdictOf(id, area))) found.add(id)
  }
  held = found
}

// Why the generated files do not hold the present record of a published entry, or nothing.
function unbuilt(id) {
  // Links to held entries are not compared: the generated files may still hold them.
  const present = library => JSON.stringify(library.flatMap(area => area.groups.flatMap(group =>
    group.concepts.filter(concept => concept.id === id).map(({related, links = [], ...concept}) =>
      [area.id, group.id, concept, related.filter(to => !held.has(to)), links.filter(link => !held.has(link.to))]))))
  try {
    const {library} = build({held})
    const generated = JSON.parse(readFileSync(libraryFile, 'utf8')), vectors = JSON.parse(readFileSync(vectorsFile, 'utf8')).concepts
    const same = present(library) === present(generated) && vectors[id]?.fingerprint === fingerprint(searchTexts(library).get(id))
    return same ? '' : 'the generated files do not hold the present record'
  } catch (error) { return 'the knowledge build fails: ' + lines(error)[0] }
}

async function inspect(id) {
  // A failed process rejects with its output, which is read in the same way.
  const run = await promisify(execFile)(process.execPath, [script, '_examine', id], {cwd:app, maxBuffer:1e8, timeout:300000}).catch(error => error)
  const out = run.stdout.split('\n@result ')[1]
  if (!out) fail(`knowledge/concepts/${id}.json: the check stopped.\n${run.stderr || run.stdout}`)
  return JSON.parse(out)
}

async function stepOf(id) {
  let contract
  try { contract = loadContract(id) }
  catch (error) {
    if (!(error instanceof Refusal)) throw error
    return {step:'contract', contract:{id}, problems:error.message.split('\n'), note:error.message.split('\n').join('; ')}
  }
  const paths = files(id, contract.area)
  if (!existsSync(at(paths.record)) || !existsSync(at(paths.scene))) return {step:'start', contract, problems:[]}
  const verdict = await verdictOf(id, contract.area)
  if (verdict?.review?.verdict === 'fail') return {step:'build', contract, verdict, problems:[`${paths.verdict}: review failed. Fix what it says: ${verdict.review.why}`], note:'review failed: ' + verdict.review.why}
  let published = false
  try { published = json(paths.record).stage === 'published' } catch {}
  if (published && passed(verdict)) {
    const why = unbuilt(id)
    return why ? {step:'publish', contract, verdict, problems:[`${paths.record}: ${why}. Run npm run road -- publish ${id}`], note:why}
      : {step:'done', contract, verdict, problems:[]}
  }
  const {stage, problems} = await inspect(id)
  if (stage === 'start') return {step:'start', contract, problems}
  if (stage === 'build') return {step:'build', contract, problems}
  if (stage === 'finds') return {step:'build', contract, problems, note:`search does not find ${paths.record} yet, see check`}
  if (stage === 'test') return {step:'test', contract, problems, note:existsSync(at(paths.checks)) ? problems[0] : undefined}
  const step = !verdict?.newcomer ? 'newcomer' : !verdict.worker ? 'worker' : !verdict.review ? 'review' : 'publish'
  return {step, contract, verdict, problems:[]}
}

// An entry whose check stops is one to build.
const stateOf = id => stepOf(id).catch(error => {
  if (!(error instanceof Refusal)) throw error
  return {step:'build', note:error.message}
})

const command = (step, id) => 'npm run road -- ' + {
  contract:`check ${id}`, start:`start ${id}`, build:`brief builder ${id}`, test:`brief tester ${id}`, newcomer:`brief newcomer ${id}`,
  worker:`brief worker ${id}`, review:`brief reviewer ${id}`, publish:`publish ${id}`
}[step]

// Why a command cannot run yet, with what to do first.
const blocked = (id, {step, problems, note}) => (step === 'done' ? 'it is published' : `it is at the step ${step}. Run ${command(step, id)}`) +
  (problems.length ? '\n' + problems.join('\n') : note ? '\n' + note : '')

// Each inspection is a process of its own. A few run at the same time, in the order of the IDs.
async function next() {
  const ids = contractIds(), rows = []
  let taken = 0
  const row = async id => {
    const {step, note} = await stateOf(id)
    return step === 'done' ? '' : `${id}  ${step}  ${command(step, id)}${note ? '  # ' + note.replace(/\s+/g, ' ') : ''}`
  }
  await Promise.all(Array.from({length:5}, async () => {
    while (taken < ids.length) { const i = taken++; rows[i] = await row(ids[i]) }
  }))
  const open = rows.filter(Boolean)
  console.log(open.join('\n') || 'Nothing to do')
  if (open.length) console.error('Each brief is for one fresh agent of its own. Give it the printed text and nothing else, then run next again.')
}

// --- Commands that write ---

// One writer at a time for the files that entries share. A lock whose owner is gone is taken over.
async function locked(work) {
  const lock = at('tmp/road.lock'), steal = lock + '.steal', owner = join(lock, 'owner')
  mkdirSync(at('tmp'), {recursive:true})
  const age = path => { try { return Date.now() - statSync(path).mtimeMs } catch { return 0 } }
  const alive = () => {
    let pid
    try { pid = Number(readFileSync(owner, 'utf8')) } catch { return age(lock) < 5000 }
    try { process.kill(pid, 0); return age(lock) < 600000 } catch (error) { return error.code === 'EPERM' }
  }
  for (const start = Date.now();; await new Promise(done => setTimeout(done, 20 + Math.random() * 60))) {
    try { mkdirSync(lock); break } catch (error) { if (error.code !== 'EEXIST') throw error }
    if (!alive()) {
      // Only one command may remove a dead lock, and it looks again first.
      try {
        mkdirSync(steal)
        if (!alive()) rmSync(lock, {recursive:true, force:true})
        rmSync(steal, {recursive:true, force:true})
      } catch { if (age(steal) > 10000) rmSync(steal, {recursive:true, force:true}) }
    }
    if (Date.now() - start > 120000) fail(`tmp/road.lock: another command holds it for too long. Remove this folder if no road command runs`)
  }
  try {
    writeFileSync(owner, String(process.pid))
    return await work()
  } finally {
    rmSync(lock, {recursive:true, force:true})
  }
}

function start(id) {
  const contract = loadContract(id), paths = files(id, contract.area)
  const record = {
    id, name:contract.name, aliases:[], glance:'', meaning:contract.meaning, words:{text:'', choices:{}}, everyday:[],
    uses:[{area:contract.area, category:contract.category, place:contract.place, detail:'', note:''}],
    links:contract.confusedWith.map(to => ({type:'confused-with', to, why:''})), sources:[],
    ...(contract.area === 'behavior' && {evidence:''}), stage:'candidate'
  }
  const scene = `import {PU, INK, rect, text, prog, out} from '../kit.js'
// viewBox 0 0 400 250. draw(t) is a pure function of the time in ms. draw(null) is the resting picture.
function view(t) {
  return ''
}
export default {
  end: 0,
  draw: view,
  frames: [], // four [ms, 'at most four words']
  label: ''
}
`
  for (const [path, content] of [[paths.record, record], [paths.scene, scene]]) {
    if (existsSync(at(path))) console.log('Kept', path)
    else { write(path, content); console.log('Created', path) }
  }
  console.log(`Next: npm run road -- brief builder ${id}`)
}

// Read as text, so that a half written record still counts.
const citing = id => {
  const cites = new RegExp(`"source"\\s*:\\s*"${id}"`)
  return readdirSync(at('knowledge/concepts')).filter(name => name.endsWith('.json') && cites.test(text('knowledge/concepts/' + name)))
}

async function unsource(id, rest) {
  const path = 'knowledge/sources.json'
  if (!slug(id) || rest.length) fail(`${path}: usage: npm run road -- source --remove <source-id>`)
  await locked(() => {
    const list = json(path)
    if (!list.some(item => item.id === id)) return console.log(`${path} does not hold ${id}`)
    const cited = citing(id)
    if (cited.length) fail(cited.map(name => `knowledge/concepts/${name}: cites ${id}, so it stays. Remove the citation first`).join('\n'))
    write(path, list.filter(item => item.id !== id))
    console.log(`Removed ${id} from ${path}`)
  })
}

async function source([id, publisher, url, ...rest]) {
  const path = 'knowledge/sources.json'
  if (id === '--remove') return unsource(publisher, [url, ...rest].filter(Boolean))
  if (!url || rest.length) fail(`${path}: usage: npm run road -- source <source-id> "<publisher>" <url>`)
  if (!slug(id)) fail(`${path}: the source ID "${id}" must use lowercase words joined by hyphens`)
  if (!plain(publisher)) fail(`${path}: the publisher needs plain text without < > or straight double quotes`)
  if (!web(url)) fail(`${path}: the address must start with https`)
  await locked(() => {
    const list = json(path), same = list.find(item => item.url === url)
    if (same) return console.log(`${path} already holds this address. Cite the source ID ${same.id}`)
    if (list.some(item => item.id === id)) fail(`${path}: the ID ${id} is taken by another address. Choose another ID`)
    write(path, [...list, {id, publisher, url}])
    console.log(`Added ${id} to ${path}`)
  })
}

async function check(id) {
  if (!id) fail('knowledge/contracts/: give one ID: npm run road -- check <id>')
  const contract = loadContract(id)
  const {stage, problems} = await inspect(id)
  // Without a checks file there is nothing more to check. A wrong one fails the check.
  const without = stage === 'test' && !existsSync(at(files(id, contract.area).checks))
  if (stage !== 'ok' && !without) fail(problems.join('\n'))
  console.log(`${id} passes${without ? '. There is no checks file yet' : ', with its checks'}`)
}

// One section for each number of the packet, or nothing at all.
function sections(content, path, count) {
  const found = new Map(), problems = []
  let number
  for (const line of content.split('\n')) {
    const heading = line.match(/^[\s#*_]*Item (\d+)[\s:*_]*$/i)
    if (heading) {
      number = Number(heading[1])
      if (number < 1 || number > count) problems.push(`${path}: Item ${number} is not in the packet. Remove it`)
      if (found.has(number)) problems.push(`${path}: Item ${number} appears twice. Keep one section`)
      found.set(number, [])
    } else found.get(number)?.push(line)
  }
  if (count === 1 && !found.size) found.set(1, content.split('\n'))
  const list = Array.from({length:count}, (_, i) => (found.get(i + 1) || []).join('\n').trim())
  list.forEach((section, i) => { if (!section) problems.push(`${path}: the section Item ${i + 1} is missing or empty. Add it`) })
  if (problems.length) fail(problems.join('\n'))
  return list
}

function reviewOf(section, path, number) {
  const [first, ...why] = section.split('\n')
  if (!['PASS', 'FAIL'].includes(first.trim())) fail(`${path}: the first line of Item ${number} must be PASS or FAIL`)
  const review = {verdict:first.trim().toLowerCase(), why:why.join('\n').trim()}
  if (review.verdict === 'fail' && !review.why) fail(`${path}: the FAIL of Item ${number} needs the reason on the lines after it`)
  return review
}

async function store({id, fingerprint:seen}, role, value) {
  const kind = role === 'reviewer' ? 'review' : role, contract = loadContract(id), path = files(id, contract.area).verdict
  const now = await fingerprintOf(id, contract.area)
  if (now !== seen) fail(`${path}: ${id} changed since the packet was made, so this answer is not stored. Make a new one: npm run road -- brief ${role} ${id}`)
  const stored = await verdictOf(id, contract.area)
  if (stored && JSON.stringify(stored[kind]) === JSON.stringify(value)) return console.log(`${path} already holds this ${kind}`)
  const state = await stepOf(id)
  if (state.step !== kind) fail(`${path}: the ${kind} of ${id} is not stored, because ${blocked(id, state)}`)
  write(path, {id, ...stored, fingerprint:now, [kind]:value})
  console.log(`Stored ${kind} in ${path}`)
}

async function record([name, file, ...rest]) {
  if (!name || rest.length) fail('tmp/packets/: usage: npm run road -- record <packet> [file]')
  const key = `tmp/packets/${name}.key.json`
  if (!/^\w+$/.test(name) || !existsSync(at(key))) fail(`${key}: there is no such packet. Use the name that brief printed`)
  const {role, items} = json(key)
  const path = file ? resolve(file) : join(packetFolder(name), 'reply.md')
  if (!existsSync(path)) fail(`${path}: the file is missing. Save the whole reply there first`)
  const values = sections(readFileSync(path, 'utf8').trim(), path, items.length)
    .map((section, i) => role === 'reviewer' ? reviewOf(section, path, i + 1) : section)
  const refused = []
  for (const [i, item] of items.entries()) {
    try { await locked(() => store(item, role, values[i])) }
    catch (error) {
      if (!(error instanceof Refusal)) throw error
      refused.push(error.message)
    }
  }
  if (refused.length) fail(refused.join('\n'))
}

const knowledgeBuild = () => spawnSync(process.execPath, [join(app, 'scripts/knowledge.js')], {cwd:app, encoding:'utf8', timeout:300000})

async function publish(id) {
  if (!id) fail('knowledge/contracts/: give one ID: npm run road -- publish <id>')
  await locked(async () => {
    await holdUnreviewed()
    const state = await stepOf(id), {step, contract} = state, paths = files(id, contract.area)
    if (step !== 'publish' && step !== 'done') fail(`${paths.verdict}: ${id} cannot be published, because ${blocked(id, state)}`)
    const others = []
    for (const other of held) if (other !== id)
      others.push(`${files(other).record}: ${other} is published but unreviewed, so ${id} cannot be published. Run ${command((await stateOf(other)).step, other)}`)
    if (others.length) fail(others.join('\n'))
    const before = [paths.record, 'knowledge/areas.json'].map(path => [path, text(path)])
    if (step === 'publish') {
      const areas = json('knowledge/areas.json')
      if (promote(areas, contract)) write('knowledge/areas.json', areas)
      const record = json(paths.record)
      if (record.stage !== 'published') write(paths.record, {...record, stage:'published'})
    }
    const run = knowledgeBuild()
    if (run.status !== 0) {
      for (const [path, content] of before) write(path, content)
      fail(`${paths.record}: the knowledge build failed, so nothing was published. Fix this and publish again.\n${run.stderr.trim()}`)
    }
    console.log(step === 'done' ? `${id} is already published` : `${id} is published`)
    console.log(run.stdout.trim())
    if (run.stderr.trim()) console.warn(run.stderr.trim())
  })
}

// --- Pictures ---

const pageFont = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif"
const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const svg = (scene, t, width) => `<svg viewBox="0 0 400 250" width="${width}" height="${width * .625}" style="background:#fff;border:1px solid #ccc">${scene.draw(t)}</svg>`
// The resting picture and the four frames. Captions are left out for a newcomer.
const sheet = (scene, captions) => `<div style="display:grid;grid-template-columns:repeat(3,400px);gap:12px">${[[null, 'At rest'], ...scene.frames].map(([t, caption], i) =>
  `<figure style="margin:0">${svg(scene, t, 400)}<figcaption>${i ? i + (captions ? '. ' + escape(caption) : '') : captions ? caption : 'At rest'}</figcaption></figure>`).join('')}</div>`
const sheetPage = body => `<body style="margin:0;padding:12px;width:max-content;background:#eee;font:15px ${pageFont}">${body}</body>`

async function withBrowser(work) {
  const {chromium} = await import('playwright-core')
  const browser = await chromium.launch({channel:'chrome'})
  try { return await work(browser) } finally { await browser.close() }
}
async function shoot(browser, html, path) {
  const page = await browser.newPage({viewport:{width:800, height:600}})
  await page.setContent(sheetPage(html))
  await page.screenshot({path, fullPage:true})
  await page.close()
}

async function loadScene(id, path) {
  if (!existsSync(at(path))) fail(`${path}: the file is missing. Run npm run road -- start ${id}`)
  const scene = await sceneOf(path).catch(error => fail(`${path}: ${error.message}. Fix this file`))
  if (!(scene?.end > 0 && scene.frames?.length === 4)) fail(`${path}: end and four frames are needed before a picture. Fill in the scene`)
  return scene
}

// The sheet and the open entry, in one PNG.
async function look(id) {
  if (!id) fail('knowledge/contracts/: give one ID: npm run road -- look <id>')
  const contract = loadContract(id), paths = files(id, contract.area)
  const scene = await loadScene(id, paths.scene)
  const {library} = libraryWith(contract)
  const {createServer} = await import('vite')
  const cache = mkdtempSync(join(tmpdir(), 'road-vite-'))
  // The app runs with the draft in its library. No generated file is written.
  const draft = {name:'draft-library', enforce:'pre', load:file => file.split('?')[0].endsWith('/src/generated/library.json') ? JSON.stringify(library) : undefined}
  const server = await createServer({root:app, configFile:false, cacheDir:cache, logLevel:'error', plugins:[draft], server:{host:'127.0.0.1', port:0, hmr:false, watch:null}})
  const out = at(`tmp/look/${id}.png`), errors = []
  mkdirSync(at('tmp/look'), {recursive:true})
  try {
    await server.listen()
    await withBrowser(async browser => {
      const entry = []
      for (const [width, height] of [[1440, 900], [375, 812]]) {
        const page = await browser.newPage({viewport:{width, height}})
        page.on('pageerror', error => errors.push(error.message))
        await page.goto(`${server.resolvedUrls.local[0]}#explore/${contract.area}/${contract.category}/${id}`)
        await page.locator('dialog[open] .frames li').nth(3).waitFor({timeout:30000})
        await page.waitForTimeout(500)
        await page.waitForFunction(() => !document.querySelector('dialog [data-playing]'), null, {timeout:30000})
        entry.push(`data:image/png;base64,${(await page.screenshot()).toString('base64')}`)
        await page.close()
      }
      await shoot(browser, `${sheet(scene, true)}<p>The open entry at 1440 px and 375 px</p>
        <div style="display:flex;gap:12px;align-items:flex-start"><img src="${entry[0]}" width="890"><img src="${entry[1]}" width="322"></div>`, out)
    })
  } finally {
    await server.close()
    rmSync(cache, {recursive:true, force:true})
  }
  if (errors.length) fail(`${paths.scene}: the open entry reports errors: ${errors.join('; ')}`)
  console.log('Saved', out)
}

// --- Briefs ---

// The key says which entry each number is and what it looked like. Judges never see it.
// Outside the repository: tools show an agent the guides of the repository that it reads in.
const packetFolder = name => join(tmpdir(), 'road-packets', name)
const reply = folder => `Save your whole reply in ${join(folder, 'reply.md')} and write no other file. Then answer only: done.`
function keep(name, role, items) {
  const key = `tmp/packets/${name}.key.json`
  write(key, {role, items})
  console.error(`Packet: ${name}\nKey: ${at(key)} (keep it from the reader)\nGive the brief to a fresh agent, which saves its reply in the packet. Then run: npm run road -- record ${name}`)
}
const packetName = () => randomBytes(5).toString('hex')

// A blind packet: numbered files only.
async function packet(role, ids) {
  const items = []
  for (const id of ids) {
    const path = `knowledge/concepts/${id}.json`
    if (!slug(id) || !existsSync(at(path))) fail(`${path}: the file is missing. Run npm run road -- start ${id}`)
    const {area} = loadContract(id), record = json(path), seen = await fingerprintOf(id, area)
    if (role === 'worker') {
      if (!record.words?.text) fail(`${path}: words.text is empty. Write the words to copy first`)
      items.push({id, fingerprint:seen, text:copyText({id, words:record.words})})
    } else {
      if (!record.glance && area !== 'image-composition') fail(`${path}: glance is empty. Write it first`)
      items.push({id, fingerprint:seen, text:record.glance || '', scene:await loadScene(id, files(id, area).scene)})
    }
  }
  const name = packetName(), folder = packetFolder(name)
  mkdirSync(folder, {recursive:true})
  items.forEach((item, i) => writeFileSync(join(folder, `${i + 1}.txt`), item.text + '\n'))
  if (role === 'newcomer') await withBrowser(async browser => {
    for (const [i, item] of items.entries()) await shoot(browser, sheet(item.scene, false), join(folder, `${i + 1}.png`))
  })
  keep(name, role, items.map(({id, fingerprint}) => ({id, fingerprint})))
  return {folder, count:items.length}
}

function newcomerBrief({folder, count}) {
  return `You are new to this subject. We test whether a picture alone gets an idea across.
Read only the folder ${folder}
It holds ${count} item(s). Item N is N.png and N.txt. N.png shows one picture at rest, then four moments of its movement, numbered 1 to 4. N.txt is the one line shown under it.
Open each PNG with your file viewer. Open nothing else: no other folder, no search, no web.

For each item, answer from what you see, in your own words:
1. What happens, step by step?
2. What is the one idea a person should take from it?
3. What changes, and what stays the same?
4. When would someone use this, or meet it?
5. What is unclear or could be read another way? Say "unsure" instead of guessing.

Reply with one section for each number, each under a line that holds only "Item N". Plain words. Under 150 words for each item.
${reply(folder)}`
}
function workerBrief({folder, count}) {
  return `Read only the folder ${folder}
It holds ${count} text file(s), N.txt. Each is a request that a person pasted to you with no other context.
Open nothing else: no other folder, no search, no web.

For each request, do the job it asks as well as you can:
- If it asks you to make something, give the actual result: short code, markup or a concrete description precise enough to build from.
- If it asks about the person's own work and none is given, say what you would look for and how you would answer.
- Say what you assumed, and what you could not tell from the text.

Reply with one section for each number, each under a line that holds only "Item N". Under 250 words for each item.
${reply(folder)}`
}

const mission = 'The mission: a person recognizes the idea from a moving picture in seconds, and takes the exact professional words, which must make an AI agent do the right thing. The picture must be clear to a newcomer. The words stay precise and professional. Never simplify a term away.'

// A published entry with a scene, from the same area if it has one.
function example(contract) {
  const usable = area => records().filter(record => record.id !== contract.id && !held.has(record.id) && record.stage === 'published' && record.words && record.glance &&
    record.uses.some(use => use.area === area && existsSync(at(files(record.id, area).scene))))
  const own = usable(contract.area)
  const found = own.find(record => record.uses.some(use => use.area === contract.area && use.category === contract.category))
    || own.find(record => record.id === 'toast') || own[0]
  return found ? {...files(found.id, contract.area), own:true} : files('toast', 'ui-ux')
}

async function builderBrief(contract) {
  const {id, area} = contract, paths = files(id, area), sample = example(contract)
  const helper = `app/src/scenes/${area}/_shared.js`
  // The last review also counts after the contract was corrected because of it.
  const review = existsSync(at(paths.record)) && existsSync(at(paths.verdict)) ? json(paths.verdict).review : undefined
  const sources = json('knowledge/sources.json').filter(source => contract.sources.includes(source.url))
  // Only a published concept needs its link back from this builder. An unfinished entry has its own builder.
  const published = contract.confusedWith.filter(other => records().some(record => record.id === other && record.stage === 'published'))
  const unfinished = contract.confusedWith.filter(other => !published.includes(other))
  return `You build one dictionary entry: ${contract.name}. You are done when \`npm run road -- check ${id}\` passes and you have looked at the picture.
${mission}
${review?.verdict === 'fail' ? `\nA REVIEW FAILED. The files exist: repair them, do not start over. Fix each point, also the minor ones, or say why not. If the contract says otherwise, the contract wins:\n${review.why}\n` : ''}
Repository root: ${top}
Run commands in app/. Paths below are from the root.

Write only:
- ${paths.record} and ${paths.scene} (start made them as empty forms to fill in)
- ${published.length ? published.map(other => `knowledge/concepts/${other}.json: only add a confused-with link back to ${id}, with why. The check of ${id} covers it`).join('\n- ') : 'no other record'}
- knowledge/sources.json, only through the source command
Never edit the contract, knowledge/checks/, app/tests/, app/scripts/, kit.js or generated files. Do not read knowledge/checks/ (check reports what fails). Do not set the stage; publish does that. Do not commit.

Read these first:
- ${sample.record} (a good record)
- ${sample.scene} (a good scene${sample.own ? '' : ' from another area: do not import its helpers'})
- app/src/scenes/kit.js${existsSync(at(helper)) ? ` and ${helper}` : `. You may make ${helper} for this area's helpers`}

Sources: open every address in the contract and check each claim against it. Keep claims to what they say.
Add each one: npm run road -- source <source-id> "<publisher>" <url> (one that you added and do not cite: source --remove <source-id>)${sources.length ? `\nAlready listed: ${sources.map(source => source.id).join(', ')}` : ''}
Cite in the record: {"source":"<source-id>","cited":"<page or section title>","accessed":"YYYY-MM-DD"}, with "url" when the part has its own address.

Record fields. Plain text: no < > or straight double quotes, no spaces at the ends.
- id, name, meaning, uses area, category and place: as in the contract.
- aliases: other names a source uses, or [].
- glance: one line, at most ${limits.glance} characters, without the name. It sits under the picture.
- words: {"text", "choices"}. One to three natural sentences an AI can act on with no other context. Name the term, and one other name if a source has it. Use the same numbers as the picture. A {slot} has 2 to 5 choices, the last in [brackets]; with no slot, leave choices out. Every contract fact appears in text exactly.
  - They are a request, so a size, a time or a behavior may be our own design choice without a source. Never call it a standard, and never go against a source.
  - The agent must not have to guess: say the limits, units, unknown background, alternatives and dangerous actions that the job needs, in the text or as a slot. The first choice of each slot fits the job in the contract's worker. Each choice must work with the whole text.
  - Moving interface part: say what happens under reduced motion, for every part that moves (a turning arrow too).
  - Behavior: ask about the person's own work and end with an honest limit.
  - A trick that pushes people unfairly: ask to find and remove it.
- everyday: two to five phrases a person says before knowing the name. Say what the idea is, never what it is not. No name or alias, no sourced claim. Search uses them, and each must find this entry first.
- uses[0]: detail (when and how to use it), note (a limit, exception or distinction); optional attributes {"label":"value"}.
- links: confused-with or helps, each with why. No related links. A confused-with goes both ways between published entries.${unfinished.length ? ` Not published yet: ${unfinished.join(', ')}. Link to each in your record and leave their files alone. Their builders write the links back.` : ''}
- ${area === 'behavior' ? `evidence: how solid the finding is, at most ${limits.evidence} characters, honest.` : 'evidence: leave out unless a claim needs a note on how solid it is.'}

Scene:
- One file, imports only ../kit.js and _ helpers in its folder. viewBox 0 0 400 250, under 60 KB for each drawing, no id attributes.
- draw(t) is pure. draw(null) is the resting picture and must explain the idea alone, for people with motion off. It is one moment of the same story, with the same names and values as the frames. A cue for movement must not look like a button, a link or something being dragged.
- end: at most 6000 ms. frames: four [ms, caption], each caption at most four words. label: one sentence that says what happens.
- When a person presses, drags or types, show it in the scene and in a frame, for example with a ring or a pressed state. A pointer that only rests there reads as hover. Keep the pointer whole inside the drawing or take it away, and never over what matters.
- Show the thing moving: what changes is obvious, what stays fixed is visibly fixed. Large shapes and type, little text, readable on a small card. Never write the name in the picture.

Commands:
- npm run road -- check ${id}
- npm run road -- look ${id} (then open tmp/look/${id}.png and fix what is unclear, clipped or small)

Done: check passes, the picture shows "shows", "moves" and "fixed" to someone who has never heard of this, and the words would make an AI do "worker". Reply with what you changed and any doubt.

Contract:
${text(paths.contract).trim()}`
}

function testerBrief(contract) {
  const {id} = contract, paths = files(id, contract.area)
  const wrong = existsSync(at(paths.checks)) ? checkProblems(contract) : []
  return `You write the checks for one dictionary entry, from its contract alone. Someone else builds it. Fresh judges are measured against your checks, so write what a correct entry must achieve, not how it was made.
${mission}
${existsSync(at(paths.checks)) ? wrong.length ? `\nYOUR FILE HAS PROBLEMS:\n${wrong.join('\n')}\n` : '\nYour file is valid.\n' : ''}
Repository root: ${top}
Run commands in app/. Paths are from the root.
Write only ${paths.checks}. Make the folder if it is missing.
Never open knowledge/concepts/${id}.json, app/src/scenes/, tmp/ or knowledge/verdicts/, and do not run check or look: they show the build. Do not commit.

Format:
{
  "id": "${id}",
  "finds": [three to six descriptions],
  "newcomer": {"must": [...], "mustNot": [...]},
  "worker": {"must": [...], "mustNot": [...]}
}
All texts are plain: no < > or straight double quotes.

- finds: what a visitor types who has seen the thing but does not know its name. Their own everyday words, different angles, never the name or another name for it, no jargon. Search must put this entry first for two of three, so describe this idea and not a neighbor (see confusedWith).
- newcomer.must: one to three ideas, without which the person has not understood the concept. Each one is a single testable idea in plain words. Details of the drawing, such as what stays still, do not belong here.
- newcomer.mustNot: wrong readings that would mean the picture misleads, such as reading it as a neighbor. May be empty.
- worker.must: one to five things that the result of an AI has to do when it gets only the copied words. Draw them from worker and facts. Each one can be judged yes or no.
- worker.mustNot: what that result may not do. May be empty.
Open the sources if a claim is unclear. Do not ask for more than the contract and sources support.

Done: save the file, then run \`npm run road -- brief tester ${id}\` again. It says near the top whether the file is valid. Fix until it is.

Contract:
${text(paths.contract).trim()}`
}

async function reviewerBrief(ids) {
  const items = [], sections = []
  for (const id of ids) {
    const state = await stepOf(id)
    if (steps.indexOf(state.step) < steps.indexOf('review')) fail(`${files(id, state.contract.area).verdict}: ${id} cannot be reviewed, because ${blocked(id, state)}`)
    const {contract, verdict} = state, paths = files(id, contract.area)
    items.push({id, fingerprint:await fingerprintOf(id, contract.area)})
    // Keep the brief alone on stdout.
    const say = console.log
    console.log = console.error
    try { await look(id) } finally { console.log = say }
    const record = json(paths.record), list = json('knowledge/sources.json')
    const sources = record.sources.map(citation => `- ${citation.url || list.find(source => source.id === citation.source)?.url} (${citation.cited})`)
    sections.push(`## Item ${items.length}: ${contract.name}
Pictures: ${at(`tmp/look/${id}.png`)}

Sources:
${sources.join('\n')}

Contract:
${text(paths.contract).trim()}

Checks:
${text(paths.checks).trim()}

Record (${paths.record}):
${text(paths.record).trim()}

Newcomer answer:
${verdict?.newcomer}

Worker answer:
${verdict?.worker}`)
  }
  const name = packetName()
  mkdirSync(packetFolder(name), {recursive:true})
  keep(name, 'reviewer', items)
  return `You review ${ids.length} dictionary ${ids.length > 1 ? 'entries' : 'entry'} that others made. Try to prove each wrong. Pass one only if you cannot.
${mission}

Change nothing in the repository. For each item:
1. Open every source and the addresses in the contract. Check each claim of meaning, aliases, detail, note, evidence and links, and each number in them. One that no source supports fails. The words are a request: a size, a time or a behavior in them may be a design choice without a source. It fails if it is false, harmful, called a standard or against a source.
2. Open its pictures with your file viewer: the resting picture, four frames and the open entry at 1440 and 375 px. Fail it if the idea is unclear to a newcomer, text is clipped or too small, or something changes that should stay fixed.
3. Judge the newcomer answer against checks.newcomer and the worker answer against checks.worker: every must is met, no mustNot happens. The newcomer answers open questions: a must counts as met if the answer shows it in any words, or if nothing in the answer goes against it and the picture shows it plainly. A wrong idea, or a guess about the main idea, fails. A doubt about a side matter is a weak point, not a fail. A worker who had to guess counts against the entry.
4. Attack it: a counterexample to the meaning; a confusedWith idea that the picture or words fit just as well; words that would lead an AI to the wrong thing; a moving part whose words say nothing of reduced motion; a behavior claim stated more strongly than the evidence; a trick whose words do not ask to remove it.

Reply with one section for each item, each under a line that holds only "Item N". The first line under it is exactly PASS or FAIL. Then for a FAIL, each defect: the file, what is wrong, and the fix. For a PASS, the weakest point you found. Under 300 words for each item. The builder reads your reply and must not learn the checks, so in a FAIL reason never quote or describe them. Say what is wrong in the entry.
${reply(packetFolder(name))}

${sections.join('\n\n')}`
}

async function brief([role, ...ids]) {
  if (!roles.includes(role) || !ids.length) fail(`knowledge/contracts/: usage: npm run road -- brief <${roles.join('|')}> <id...>`)
  if (new Set(ids).size !== ids.length) fail('knowledge/contracts/: give each ID once')
  if (role === 'newcomer') return console.log(newcomerBrief(await packet(role, ids)))
  if (role === 'worker') return console.log(workerBrief(await packet(role, ids)))
  if (role === 'reviewer') {
    if (ids.length > 4) fail('knowledge/contracts/: the reviewer brief takes at most four IDs')
    return console.log(await reviewerBrief(ids))
  }
  if (ids.length > 1) fail(`knowledge/contracts/: the ${role} brief takes one ID`)
  console.log(await (role === 'builder' ? builderBrief : testerBrief)(loadContract(ids[0])))
}

// --- Scope ---

const writable = {
  contract:[/^knowledge\/contracts\//, /^knowledge\/areas\.json$/],
  builder:[/^knowledge\/concepts\//, /^knowledge\/sources\.json$/, /^app\/src\/scenes\/[^/]+\//, /^app\/src\/generated\//, /^app\/public\/search\/vectors\.json$/],
  tester:[/^knowledge\/checks\//, /^app\/tests\//],
  newcomer:[], worker:[], reviewer:[]
}
function scope([role, base]) {
  if (!Object.hasOwn(writable, role) || !base) fail(`app/scripts/road.js: usage: npm run road -- scope <${Object.keys(writable).join('|')}> <base>`)
  const git = (...args) => {
    try { return execFileSync('git', ['-c', 'core.quotePath=false', ...args], {cwd:top, encoding:'utf8', stdio:'pipe'}).split('\0').filter(Boolean) }
    catch (error) { fail(`${top}: Git failed. Give a commit that exists as the base. ${String(error.stderr).trim()}`) }
  }
  const changed = new Set([
    ...git('diff', '--name-only', '--no-renames', '--relative', '-z', base, '--'),
    ...git('ls-files', '--others', '--exclude-standard', '-z')
  ])
  const outside = [...changed].filter(path => !writable[role].some(rule => rule.test(path)))
  if (outside.length) fail(outside.map(path => `${path}: the ${role} may not write this file. Undo the change: git checkout ${base} -- :/${path}, or remove it if it is new`).join('\n'))
  console.log(`${changed.size} changed file(s), all inside the scope of the ${role}`)
}

// --- Audit for verify ---

// Every published entry that is newer than the road has all four files and passing verdicts, and every source is cited.
export async function audit() {
  const problems = [], notes = []
  const path = 'app/tests/legacy-entries.json'
  let legacy
  if (existsSync(at(path))) {
    const data = json(path)
    legacy = new Map(Array.isArray(data) ? data.map(item => [item.id, item.area])
      : Object.entries(data).flatMap(([key, value]) => Array.isArray(value) ? value.map(id => [id, key]) : [[key, value]]))
  } else notes.push(`${path} is missing, so only entries with a contract are audited`)
  const contracted = new Set(contractIds())
  const all = records()
  for (const [id, area] of legacy || []) {
    const record = all.find(record => record.id === id)
    if (!record?.uses.some(use => use.area === area)) problems.push(`knowledge/concepts/${id}.json: ${id} must stay in the area ${area}`)
  }
  try {
    for (const {id} of json('knowledge/sources.json')) if (!citing(id).length)
      problems.push(`knowledge/sources.json: Unused source ${id}. Cite it in a record or run npm run road -- source --remove ${id}`)
  } catch (error) { problems.push(error.message) }
  await holdUnreviewed()
  for (const id of held) problems.push(`${files(id).record}: ${id} is published but unreviewed. No passing verdicts for its present files. Run npm run road -- next`)
  for (const record of all) {
    const {id} = record
    if (record.stage !== 'published' || (!contracted.has(id) && (!legacy || legacy.has(id)))) continue
    if (!contracted.has(id)) { problems.push(`knowledge/contracts/${id}.json: the file is missing. A new published entry needs a contract, checks and verdicts`); continue }
    try {
      const contract = loadContract(id), paths = files(id, contract.area)
      for (const file of [paths.scene, paths.checks, paths.verdict]) if (!existsSync(at(file))) problems.push(`${file}: the file is missing. Run npm run road -- next`)
      // An unreviewed entry is not to be published as it is, so no advice to do that.
      const why = !held.has(id) && unbuilt(id)
      if (why) problems.push(`app/src/generated/library.json: ${why} of ${id}. Run npm run road -- publish ${id}`)
    } catch (error) { problems.push(error.message) }
  }
  return {problems, notes}
}

const commands = {
  next, start:([id]) => id ? start(id) : fail('knowledge/contracts/: give one ID: npm run road -- start <id>'),
  source, brief, check:([id]) => check(id), look:([id]) => look(id), record, publish:([id]) => publish(id), scope,
  _examine:async ([id]) => {
    const result = await examine(id).catch(error => {
      if (!(error instanceof Refusal)) throw error
      return {stage:'build', problems:error.message.split('\n')}
    })
    process.stdout.write('\n@result ' + JSON.stringify(result))
  }
}

if (import.meta.main) {
  const [name, ...args] = process.argv.slice(2)
  try {
    if (!Object.hasOwn(commands, name)) fail(`app/scripts/road.js: unknown command. Use one of: ${Object.keys(commands).filter(key => !key.startsWith('_')).join(', ')}`)
    await holdUnreviewed()
    await commands[name](args)
  } catch (error) {
    console.error(error instanceof Refusal ? error.message : error.stack)
    process.exitCode = 1
  }
}
